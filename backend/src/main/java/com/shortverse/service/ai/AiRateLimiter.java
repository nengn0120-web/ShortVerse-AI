package com.shortverse.service.ai;

import com.shortverse.common.BusinessException;
import com.shortverse.common.ErrorCode;
import com.shortverse.dto.AiDtos.QuotaResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.time.Duration;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Slf4j
@Component
@RequiredArgsConstructor
public class AiRateLimiter {

    private static final String USER_KEY_PREFIX = "sv:ai:limit:user:";
    private static final String IP_KEY_PREFIX = "sv:ai:limit:ip:";
    private static final Duration KEY_TTL = Duration.ofHours(24);

    private final StringRedisTemplate redisTemplate;

    @Value("${shortverse.ai.limit.daily-per-user:20}")
    private int dailyPerUser;

    @Value("${shortverse.ai.limit.daily-per-ip:50}")
    private int dailyPerIp;

    public void checkAndConsume(Long userId, String clientIp) {
        String day = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String safeIp = StringUtils.hasText(clientIp) ? clientIp : "unknown";
        String ipKey = IP_KEY_PREFIX + safeIp + ":" + day;

        long ipCount = incrementWithTtl(ipKey);
        if (ipCount > dailyPerIp) {
            throw new BusinessException(ErrorCode.AI_RATE_LIMITED.getCode(), "当前网络今日 AI 调用次数已达上限，请明天再来");
        }

        if (userId != null) {
            String userKey = USER_KEY_PREFIX + userId + ":" + day;
            long userCount = incrementWithTtl(userKey);
            if (userCount > dailyPerUser) {
                throw new BusinessException(ErrorCode.AI_RATE_LIMITED.getCode(), "今日 AI 体验次数已达上限（" + dailyPerUser + " 次/天），请明天再来");
            }
        }
    }

    public QuotaResponse getQuota(Long userId, String clientIp) {
        String day = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        int limit = userId != null ? dailyPerUser : dailyPerIp;
        String key = userId != null
                ? USER_KEY_PREFIX + userId + ":" + day
                : IP_KEY_PREFIX + (StringUtils.hasText(clientIp) ? clientIp : "unknown") + ":" + day;

        int used = readCount(key);
        return new QuotaResponse(Math.max(0, limit - used), limit);
    }

    private long incrementWithTtl(String key) {
        try {
            Long count = redisTemplate.opsForValue().increment(key);
            if (count != null && count == 1L) {
                redisTemplate.expire(key, KEY_TTL);
            }
            return count == null ? 0L : count;
        } catch (Exception e) {
            log.warn("Redis AI 限流计数失败 key={}: {}", key, e.getMessage());
            return 0L;
        }
    }

    private int readCount(String key) {
        try {
            String val = redisTemplate.opsForValue().get(key);
            return StringUtils.hasText(val) ? Integer.parseInt(val) : 0;
        } catch (Exception e) {
            log.warn("Redis AI 配额读取失败 key={}: {}", key, e.getMessage());
            return 0;
        }
    }
}
