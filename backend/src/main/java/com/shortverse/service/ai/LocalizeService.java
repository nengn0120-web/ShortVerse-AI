package com.shortverse.service.ai;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shortverse.common.BusinessException;
import com.shortverse.common.ErrorCode;
import com.shortverse.dto.AiDtos.LocalizeRequest;
import com.shortverse.dto.SubtitleDtos.SubtitleCue;
import com.shortverse.entity.Drama;
import com.shortverse.entity.Episode;
import com.shortverse.entity.EpisodeSubtitle;
import com.shortverse.mapper.DramaMapper;
import com.shortverse.mapper.EpisodeMapper;
import com.shortverse.mapper.EpisodeSubtitleMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import reactor.core.Disposable;
import reactor.core.publisher.Flux;

import java.io.IOException;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class LocalizeService {

    private static final long SSE_TIMEOUT_MS = 120_000L;

    private static final String DEFAULT_SYSTEM_PROMPT = """
            你是资深海外竖屏短剧本地化编剧，擅长把中文短剧台词改写成符合目标市场（北美英语/拉美西语/印尼语）受众习惯的高情绪钩子（Hook）文案。
            请严格按以下 Markdown 结构输出：
            ### 1. 地道改写台词
            （口语化、有张力、适合前 3 秒留存）
            ### 2. 黄金 3 秒钩子（Hook）
            （一句话制造悬念或反转）
            ### 3. 本地化适配说明
            （用 2 条简短要点说明你替换了哪些中式表达或文化梗）
            """;

    private static final String ALIGNED_SYSTEM_PROMPT = """
            你是资深海外竖屏短剧本地化编剧。用户会提供带序号 [1]、[2]... 的原始中文视频对白（对应精确视频时间轴）。
            请严格按以下 Markdown 结构输出：
            ### 1. 地道改写台词
            严格保留每一条序号 [1]、[2]...，逐行一一对应改写为地道目标语言口语，不要合并、不要漏行、不要输出中文解释。
            ### 2. 黄金 3 秒钩子（Hook）
            （用目标语言写一句强悬念投流钩子）
            ### 3. 本地化适配说明
            （用 2 条简短中文要点说明你替换了哪些中式表达或文化梗）
            """;

    private static final Map<String, String> LANG_LABELS = Map.of(
            "en-US", "北美英语（en-US）",
            "es-ES", "拉美西语（es-ES）",
            "id-ID", "印尼语（id-ID）"
    );

    private final EpisodeMapper episodeMapper;
    private final DramaMapper dramaMapper;
    private final EpisodeSubtitleMapper subtitleMapper;
    private final AiRateLimiter aiRateLimiter;
    private final LlmClient llmClient;
    private final ObjectMapper objectMapper;

    @Value("${shortverse.ai.mock-fallback:false}")
    private boolean mockFallback;

    public SseEmitter streamLocalize(Long userId, String clientIp, LocalizeRequest req) {
        if (!LANG_LABELS.containsKey(req.targetLang())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST.getCode(), "不支持的目标语言，仅支持 en-US / es-ES / id-ID");
        }
        Episode episode = episodeMapper.selectById(req.episodeId());
        if (episode == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND.getCode(), "剧集不存在");
        }
        Drama drama = dramaMapper.selectById(episode.getDramaId());

        // 在建立 SSE 连接前完成限流校验，超限时直接返回 JSON 42901
        aiRateLimiter.checkAndConsume(userId, clientIp);

        String style = "natural".equalsIgnoreCase(req.style()) ? "natural" : "viral";
        List<SubtitleCue> zhCues = loadZhCues(episode.getId());
        boolean hasAlignedCues = !zhCues.isEmpty();

        String systemPrompt = hasAlignedCues ? ALIGNED_SYSTEM_PROMPT : DEFAULT_SYSTEM_PROMPT;
        String userPrompt = buildUserPrompt(drama, episode, req.targetLang(), style, zhCues);

        SseEmitter emitter = new SseEmitter(SSE_TIMEOUT_MS);
        Flux<String> tokenFlux = resolveTokenStream(req.targetLang(), systemPrompt, userPrompt);

        Disposable subscription = tokenFlux.subscribe(
                delta -> sendDelta(emitter, delta),
                err -> handleStreamError(emitter, err),
                () -> completeStream(emitter)
        );

        emitter.onCompletion(subscription::dispose);
        emitter.onTimeout(() -> {
            subscription.dispose();
            emitter.complete();
        });
        emitter.onError(ex -> subscription.dispose());

        return emitter;
    }

    private List<SubtitleCue> loadZhCues(Long episodeId) {
        EpisodeSubtitle row = subtitleMapper.selectOne(
                new LambdaQueryWrapper<EpisodeSubtitle>()
                        .eq(EpisodeSubtitle::getEpisodeId, episodeId)
                        .eq(EpisodeSubtitle::getLang, "zh-CN")
        );
        if (row == null || !StringUtils.hasText(row.getCuesJson())) {
            return List.of();
        }
        try {
            return objectMapper.readValue(row.getCuesJson(), new TypeReference<>() {});
        } catch (Exception e) {
            log.warn("读取 zh-CN 字幕时间轴失败 episodeId={}: {}", episodeId, e.getMessage());
            return List.of();
        }
    }

    private Flux<String> resolveTokenStream(String targetLang, String systemPrompt, String userPrompt) {
        if (!llmClient.isConfigured() && mockFallback) {
            log.info("未配置 LLM_API_KEY 且已开启 mock-fallback，返回模拟本地化流");
            return buildMockFlux(targetLang);
        }
        return llmClient.streamChat(systemPrompt, userPrompt, 0.5);
    }

    private String buildUserPrompt(
            Drama drama,
            Episode episode,
            String targetLang,
            String style,
            List<SubtitleCue> zhCues
    ) {
        String styleDesc = "viral".equals(style)
                ? "爆款高张力（情绪拉满、适合投流前 3 秒抓眼球）"
                : "自然地道（口语流畅、贴近母语者日常对白）";

        StringBuilder sb = new StringBuilder();
        sb.append("剧名：").append(drama != null ? drama.getTitle() : "未命名短剧").append("\n")
                .append("集数：第 ").append(episode.getEpisodeNo()).append(" 集《").append(episode.getTitle()).append("》\n")
                .append("目标语言：").append(LANG_LABELS.get(targetLang)).append("\n")
                .append("改写风格：").append(styleDesc).append("\n");

        if (!zhCues.isEmpty()) {
            sb.append("带编号的原始中文对白（共 ").append(zhCues.size()).append(" 句，请严格按 [编号] 逐行输出译文）：\n");
            for (int i = 0; i < zhCues.size(); i++) {
                sb.append("[").append(i + 1).append("] ").append(zhCues.get(i).text()).append("\n");
            }
        } else {
            String script = StringUtils.hasText(episode.getScriptText())
                    ? episode.getScriptText()
                    : episode.getTitle();
            sb.append("原始中文台词/剧情：\n").append(script);
        }
        return sb.toString();
    }

    private void sendDelta(SseEmitter emitter, String delta) {
        try {
            String json = objectMapper.writeValueAsString(Map.of("delta", delta));
            emitter.send(SseEmitter.event().data(json));
        } catch (IOException e) {
            log.debug("客户端已断开 SSE 连接");
            emitter.completeWithError(e);
        }
    }

    private void handleStreamError(SseEmitter emitter, Throwable err) {
        log.warn("AI 流式本地化中断: {}", err.getMessage());
        sendDelta(emitter, "\n\n[提示：AI 服务暂时不可用，请检查 LLM_API_KEY 或稍后重试]");
        completeStream(emitter);
    }

    private void completeStream(SseEmitter emitter) {
        try {
            emitter.send(SseEmitter.event().data("[DONE]"));
        } catch (IOException ignored) {
            // 客户端提前断开连接，忽略
        } finally {
            emitter.complete();
        }
    }

    private Flux<String> buildMockFlux(String targetLang) {
        String text = switch (targetLang) {
            case "es-ES" -> "### 1. 地道改写台词\n—¿Creíste que ya ganaste? Mañana a las nueve toda la junta sabrá quién controla el código.\n### 2. 黄金 3 秒钩子（Hook）\nFirmó el divorcio… sin saber que ella acababa de comprar su empresa.\n### 3. 本地化适配说明\n- 将书面语“净身出户”改写为更具冲突感的直接反问。\n- 强化会议室反转节奏，更贴合拉美观众偏好。";
            case "id-ID" -> "### 1. 地道改写台词\n\"Kamu pikir kamu sudah menang? Besok jam sembilan, seluruh dewan akan tahu siapa pemilik aslinya.\"\n### 2. 黄金 3 秒钩子（Hook）\nDia menandatangani surat cerai… tanpa tahu istrinya baru saja membeli perusahaannya.\n### 3. 本地化适配说明\n- 把中式职场长句拆成口语化短句，适合印尼竖屏快节奏配音。\n- 增强“明天九点揭晓”的悬念感，提高前 3 秒留存。";
            default -> "### 1. 地道改写台词\n\"You really think you won? Tomorrow at nine, the whole board finds out who owns the core tech.\"\n### 2. 黄金 3 秒钩子（Hook）\nHe handed her divorce papers—having no idea she just bought out his biggest investor.\n### 3. 本地化适配说明\n- Replaced formal phrasing with punchy, conversational English built for vertical TikTok/Reels hooks.\n- Tightened the cliffhanger around \"tomorrow at nine\" to maximize 3-second retention.";
        };
        return Flux.fromArray(text.split("(?<=\\G.{8})"))
                .delayElements(Duration.ofMillis(40));
    }
}
