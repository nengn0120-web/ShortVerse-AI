package com.shortverse.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.shortverse.common.BusinessException;
import com.shortverse.common.ErrorCode;
import com.shortverse.dto.DramaDtos.UnlockResponse;
import com.shortverse.entity.Drama;
import com.shortverse.entity.Episode;
import com.shortverse.entity.UnlockRecord;
import com.shortverse.entity.UserAccount;
import com.shortverse.mapper.DramaMapper;
import com.shortverse.mapper.EpisodeMapper;
import com.shortverse.mapper.UnlockRecordMapper;
import com.shortverse.mapper.UserAccountMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Duration;
import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class EpisodeUnlockService {

    private static final String UNLOCK_RATE_LIMIT_PREFIX = "sv:ratelimit:unlock:";
    private static final Duration RATE_LIMIT_TTL = Duration.ofSeconds(2);

    private final DramaMapper dramaMapper;
    private final EpisodeMapper episodeMapper;
    private final UserAccountMapper userAccountMapper;
    private final UnlockRecordMapper unlockRecordMapper;
    private final StringRedisTemplate redisTemplate;
    private final TransactionTemplate transactionTemplate;

    public UnlockResponse unlock(Long userId, Long episodeId) {
        // 1. Redis 短时防连点（2s TTL，兜底仍是 DB 事务 + 乐观锁 + 唯一约束）
        String lockKey = UNLOCK_RATE_LIMIT_PREFIX + userId;
        Boolean acquired = redisTemplate.opsForValue().setIfAbsent(lockKey, "1", RATE_LIMIT_TTL);
        if (!Boolean.TRUE.equals(acquired)) {
            throw new BusinessException(ErrorCode.CONFLICT_RETRY.getCode(), "操作处理中，请稍后再试");
        }

        try {
            // 2. 在编程式事务内执行解锁状态机，避免外层捕获 DuplicateKeyException 时 PostgreSQL 事务进入 aborted 状态
            UnlockResponse result = transactionTemplate.execute(status -> doUnlockTransactional(userId, episodeId));
            if (result == null) {
                throw new BusinessException(ErrorCode.INTERNAL_ERROR);
            }
            return result;
        } catch (DuplicateKeyException e) {
            log.info("并发解锁命中唯一约束兜底 userId={}, episodeId={}", userId, episodeId);
            Episode episode = episodeMapper.selectById(episodeId);
            UserAccount user = userAccountMapper.selectById(userId);
            if (episode == null || user == null) {
                throw new BusinessException(ErrorCode.CONFLICT_RETRY);
            }
            return new UnlockResponse(episode.getId(), true, user.getCoinBalance(), episode.getVideoUrl());
        }
    }

    private UnlockResponse doUnlockTransactional(Long userId, Long episodeId) {
        Episode episode = episodeMapper.selectById(episodeId);
        if (episode == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND.getCode(), "剧集不存在");
        }

        UserAccount user = userAccountMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException(ErrorCode.UNAUTHORIZED);
        }

        // 免费集直接返回成功，不扣费
        if (Boolean.TRUE.equals(episode.getIsFree())) {
            return new UnlockResponse(episode.getId(), true, user.getCoinBalance(), episode.getVideoUrl());
        }

        // 已解锁则幂等返回，不重复扣费
        UnlockRecord existing = unlockRecordMapper.selectOne(
                new LambdaQueryWrapper<UnlockRecord>()
                        .eq(UnlockRecord::getUserId, userId)
                        .eq(UnlockRecord::getEpisodeId, episodeId)
        );
        if (existing != null) {
            return new UnlockResponse(episode.getId(), true, user.getCoinBalance(), episode.getVideoUrl());
        }

        Drama drama = dramaMapper.selectById(episode.getDramaId());
        if (drama == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND.getCode(), "短剧不存在");
        }
        int price = drama.getCoinPerEpisode() == null ? 0 : drama.getCoinPerEpisode();

        if (user.getCoinBalance() < price) {
            throw new BusinessException(ErrorCode.INSUFFICIENT_COINS);
        }

        // 乐观锁扣减金币（同时校验余额 >= price）
        int updated = userAccountMapper.update(
                null,
                new LambdaUpdateWrapper<UserAccount>()
                        .eq(UserAccount::getId, userId)
                        .eq(UserAccount::getVersion, user.getVersion())
                        .ge(UserAccount::getCoinBalance, price)
                        .setSql("coin_balance = coin_balance - " + price)
                        .setSql("version = version + 1")
                        .set(UserAccount::getUpdatedAt, LocalDateTime.now())
        );
        if (updated == 0) {
            throw new BusinessException(ErrorCode.CONFLICT_RETRY.getCode(), "并发扣费冲突，请重试");
        }

        // 插入解锁记录（UNIQUE(user_id, episode_id) 做最后一道硬兜底）
        UnlockRecord record = new UnlockRecord();
        record.setUserId(userId);
        record.setDramaId(episode.getDramaId());
        record.setEpisodeId(episode.getId());
        record.setCoinsSpent(price);
        record.setCreatedAt(LocalDateTime.now());
        unlockRecordMapper.insert(record);

        return new UnlockResponse(episode.getId(), true, user.getCoinBalance() - price, episode.getVideoUrl());
    }
}
