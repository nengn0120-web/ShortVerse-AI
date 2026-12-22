package com.shortverse.service.ai;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shortverse.dto.AiDtos.AiSearchItemVo;
import com.shortverse.dto.AiDtos.AiSearchResponse;
import com.shortverse.entity.Drama;
import com.shortverse.mapper.DramaMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "shortverse.ai.embed.enabled", havingValue = "false", matchIfMissing = true)
public class LlmRerankSearchStrategy implements DramaSearchStrategy {

    private static final int MAX_RESULTS = 5;
    private static final String SYSTEM_PROMPT = """
            你是海外短剧推荐编辑。请根据用户的自然语言需求，从候选短剧列表中挑选最匹配的 1 到 5 部短剧并按契合度降序排列。
            严格要求：
            1. 仅输出合法 JSON，不要输出任何 Markdown 代码块或额外解释文字。
            2. JSON 格式固定为：{"items":[{"id":1,"reason":"20字以内的推荐理由"}]}
            3. id 必须来自候选列表。
            """;

    private final DramaMapper dramaMapper;
    private final LlmClient llmClient;
    private final ObjectMapper objectMapper;

    @Override
    public AiSearchResponse search(String query) {
        List<Drama> allDramas = dramaMapper.selectList(
                new LambdaQueryWrapper<Drama>()
                        .eq(Drama::getStatus, (short) 1)
                        .orderByDesc(Drama::getViewsCount)
        );
        if (allDramas.isEmpty()) {
            return new AiSearchResponse("llm_rerank", List.of());
        }

        if (!llmClient.isConfigured()) {
            log.info("未配置 LLM_API_KEY，语义搜剧自动降级为关键词匹配");
            return keywordFallback(query, allDramas);
        }

        try {
            String userPrompt = buildUserPrompt(query, allDramas);
            String raw = llmClient.chat(SYSTEM_PROMPT, userPrompt, 0.2);
            List<AiSearchItemVo> reranked = parseRerankResult(raw, allDramas);
            if (!reranked.isEmpty()) {
                return new AiSearchResponse("llm_rerank", reranked);
            }
            log.warn("LLM 搜剧未返回有效剧集 ID，自动降级为关键词匹配");
        } catch (Exception e) {
            log.warn("LLM 搜剧失败，自动降级为关键词匹配: {}", e.getMessage());
        }

        return keywordFallback(query, allDramas);
    }

    private String buildUserPrompt(String query, List<Drama> dramas) {
        StringBuilder sb = new StringBuilder();
        sb.append("用户想看的短剧需求：").append(query).append("\n\n候选短剧列表：\n");
        for (Drama d : dramas) {
            sb.append("- id=").append(d.getId())
                    .append(" | 剧名=").append(d.getTitle())
                    .append(" | 分类=").append(d.getCategory())
                    .append(" | 标签=").append(d.getTags())
                    .append(" | 简介=").append(d.getSummary())
                    .append("\n");
        }
        return sb.toString();
    }

    private List<AiSearchItemVo> parseRerankResult(String raw, List<Drama> allDramas) throws Exception {
        String json = stripCodeFence(raw);
        JsonNode root = objectMapper.readTree(json);
        JsonNode itemsNode = root.path("items");
        if (!itemsNode.isArray()) {
            return List.of();
        }

        Map<Long, Drama> dramaMap = allDramas.stream()
                .collect(Collectors.toMap(Drama::getId, Function.identity()));
        Set<Long> seenIds = new LinkedHashSet<>();
        List<AiSearchItemVo> results = new ArrayList<>();

        for (JsonNode item : itemsNode) {
            long id = item.path("id").asLong(-1);
            Drama drama = dramaMap.get(id);
            if (drama == null || !seenIds.add(id)) {
                continue;
            }
            String reason = item.path("reason").asText("剧情节奏紧凑，符合你的口味偏好");
            results.add(new AiSearchItemVo(drama, reason));
            if (results.size() >= MAX_RESULTS) {
                break;
            }
        }
        return results;
    }

    private AiSearchResponse keywordFallback(String query, List<Drama> allDramas) {
        String normalized = query.trim().toLowerCase();
        String[] tokens = normalized.split("[\\s,，、。；;]+");

        List<ScoredDrama> scored = new ArrayList<>();
        for (Drama d : allDramas) {
            String haystack = (d.getTitle() + " " + d.getCategory() + " " + d.getTags() + " " + d.getSummary()).toLowerCase();
            int score = 0;
            for (String token : tokens) {
                if (StringUtils.hasText(token) && haystack.contains(token)) {
                    score += d.getTitle().toLowerCase().contains(token) ? 3 : 1;
                }
            }
            if (score > 0) {
                scored.add(new ScoredDrama(d, score));
            }
        }

        List<AiSearchItemVo> items;
        if (scored.isEmpty()) {
            items = allDramas.stream()
                    .limit(3)
                    .map(d -> new AiSearchItemVo(d, "站内高热度推荐：" + d.getCategory() + "题材"))
                    .toList();
        } else {
            items = scored.stream()
                    .sorted(Comparator.comparingInt(ScoredDrama::score).reversed()
                            .thenComparing(s -> s.drama().getViewsCount(), Comparator.reverseOrder()))
                    .limit(MAX_RESULTS)
                    .map(s -> new AiSearchItemVo(s.drama(), "命中「" + s.drama().getTags() + "」相关标签"))
                    .toList();
        }
        return new AiSearchResponse("keyword_fallback", items);
    }

    private String stripCodeFence(String raw) {
        if (!StringUtils.hasText(raw)) {
            return "";
        }
        String trimmed = raw.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            if (firstNewline > 0) {
                trimmed = trimmed.substring(firstNewline + 1);
            }
            int lastFence = trimmed.lastIndexOf("```");
            if (lastFence >= 0) {
                trimmed = trimmed.substring(0, lastFence);
            }
        }
        return trimmed.trim();
    }

    private record ScoredDrama(Drama drama, int score) {}
}
