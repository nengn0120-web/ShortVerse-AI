package com.shortverse.controller;

import com.shortverse.common.Result;
import com.shortverse.dto.AiDtos.AiSearchRequest;
import com.shortverse.dto.AiDtos.AiSearchResponse;
import com.shortverse.dto.AiDtos.LocalizeRequest;
import com.shortverse.dto.AiDtos.QuotaResponse;
import com.shortverse.security.AuthContext;
import com.shortverse.security.JwtUtils;
import com.shortverse.service.ai.AiRateLimiter;
import com.shortverse.service.ai.DramaSearchStrategy;
import com.shortverse.service.ai.LocalizeService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final DramaSearchStrategy dramaSearchStrategy;
    private final LocalizeService localizeService;
    private final AiRateLimiter aiRateLimiter;
    private final JwtUtils jwtUtils;

    @PostMapping("/search")
    public Result<AiSearchResponse> search(
            @Valid @RequestBody AiSearchRequest req,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader,
            HttpServletRequest request
    ) {
        Long optionalUserId = parseOptionalUserId(authHeader);
        String clientIp = extractClientIp(request);
        aiRateLimiter.checkAndConsume(optionalUserId, clientIp);
        return Result.ok(dramaSearchStrategy.search(req.query().trim()));
    }

    @PostMapping(value = "/stream/localize", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamLocalize(
            @Valid @RequestBody LocalizeRequest req,
            HttpServletRequest request
    ) {
        return localizeService.streamLocalize(
                AuthContext.getUserId(),
                extractClientIp(request),
                req
        );
    }

    @GetMapping("/quota")
    public Result<QuotaResponse> quota(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader,
            HttpServletRequest request
    ) {
        Long optionalUserId = parseOptionalUserId(authHeader);
        return Result.ok(aiRateLimiter.getQuota(optionalUserId, extractClientIp(request)));
    }

    private Long parseOptionalUserId(String authHeader) {
        if (!StringUtils.hasText(authHeader) || !authHeader.startsWith("Bearer ")) {
            return null;
        }
        try {
            return jwtUtils.parseUserId(authHeader.substring(7).trim());
        } catch (Exception ignored) {
            return null;
        }
    }

    private String extractClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (StringUtils.hasText(forwarded)) {
            return forwarded.split(",")[0].trim();
        }
        String realIp = request.getHeader("X-Real-IP");
        if (StringUtils.hasText(realIp)) {
            return realIp.trim();
        }
        return request.getRemoteAddr();
    }
}
