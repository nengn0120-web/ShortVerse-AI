package com.shortverse.service.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shortverse.common.BusinessException;
import com.shortverse.common.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;

import java.time.Duration;
import java.util.List;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class LlmClient {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    @Value("${shortverse.ai.llm.base-url:https://open.bigmodel.cn/api/paas/v4}")
    private String baseUrl;

    @Value("${shortverse.ai.llm.model:glm-4.7-flash}")
    private String model;

    @Value("${shortverse.ai.llm.api-key:}")
    private String apiKey;

    public boolean isConfigured() {
        return StringUtils.hasText(apiKey) && !apiKey.startsWith("your_");
    }

    public String chat(String systemPrompt, String userPrompt, double temperature) {
        if (!isConfigured()) {
            throw new BusinessException(ErrorCode.AI_UNAVAILABLE.getCode(), "未配置 LLM_API_KEY");
        }

        Map<String, Object> body = Map.of(
                "model", model,
                "temperature", temperature,
                "stream", false,
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", userPrompt)
                )
        );

        try {
            String raw = webClient.post()
                    .uri(resolveChatUrl())
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey.trim())
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(String.class)
                    .timeout(Duration.ofSeconds(30))
                    .block();

            if (!StringUtils.hasText(raw)) {
                throw new BusinessException(ErrorCode.AI_UNAVAILABLE);
            }
            JsonNode root = objectMapper.readTree(raw);
            JsonNode content = root.path("choices").path(0).path("message").path("content");
            if (content.isMissingNode() || content.isNull()) {
                throw new BusinessException(ErrorCode.AI_UNAVAILABLE);
            }
            return content.asText("");
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.warn("LLM 同步调用失败 model={}: {}", model, e.getMessage());
            throw new BusinessException(ErrorCode.AI_UNAVAILABLE);
        }
    }

    /**
     * 流式调用 OpenAI 兼容接口（适配智谱 glm-4.7-flash 混合思考模型）：
     * 仅提取 choices[0].delta.content，忽略 delta.reasoning_content 与空帧。
     */
    public Flux<String> streamChat(String systemPrompt, String userPrompt, double temperature) {
        if (!isConfigured()) {
            return Flux.error(new BusinessException(ErrorCode.AI_UNAVAILABLE.getCode(), "未配置 LLM_API_KEY"));
        }

        Map<String, Object> body = Map.of(
                "model", model,
                "temperature", temperature,
                "stream", true,
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", userPrompt)
                )
        );

        return webClient.post()
                .uri(resolveChatUrl())
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey.trim())
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.TEXT_EVENT_STREAM)
                .bodyValue(body)
                .retrieve()
                .bodyToFlux(String.class)
                .timeout(Duration.ofSeconds(90))
                .concatMap(this::extractContentDelta);
    }

    private Flux<String> extractContentDelta(String rawLine) {
        if (!StringUtils.hasText(rawLine)) {
            return Flux.empty();
        }
        String payload = rawLine.trim();
        if (payload.startsWith("data:")) {
            payload = payload.substring(5).trim();
        }
        if (!StringUtils.hasText(payload) || "[DONE]".equals(payload)) {
            return Flux.empty();
        }
        try {
            JsonNode root = objectMapper.readTree(payload);
            JsonNode contentNode = root.path("choices").path(0).path("delta").path("content");
            if (contentNode.isMissingNode() || contentNode.isNull()) {
                return Flux.empty();
            }
            String text = contentNode.asText();
            return text.isEmpty() ? Flux.empty() : Flux.just(text);
        } catch (Exception e) {
            log.debug("跳过非 JSON SSE 帧: {}", payload);
            return Flux.empty();
        }
    }

    private String resolveChatUrl() {
        String base = baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
        return base + "/chat/completions";
    }
}
