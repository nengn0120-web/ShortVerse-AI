package com.shortverse.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shortverse.common.BusinessException;
import com.shortverse.common.ErrorCode;
import com.shortverse.dto.DramaDtos.DramaDetailVo;
import com.shortverse.dto.DramaDtos.EpisodeVo;
import com.shortverse.entity.Drama;
import com.shortverse.entity.Episode;
import com.shortverse.entity.UnlockRecord;
import com.shortverse.entity.WatchHistory;
import com.shortverse.mapper.DramaMapper;
import com.shortverse.mapper.EpisodeMapper;
import com.shortverse.mapper.UnlockRecordMapper;
import com.shortverse.mapper.WatchHistoryMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.Duration;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class DramaService {

    private static final String HOT_LIST_CACHE_KEY = "sv:drama:list:hot";
    private static final String DETAIL_CACHE_PREFIX = "sv:drama:detail:";
    private static final Duration CACHE_TTL = Duration.ofMinutes(5);

    private final DramaMapper dramaMapper;
    private final EpisodeMapper episodeMapper;
    private final UnlockRecordMapper unlockRecordMapper;
    private final WatchHistoryMapper watchHistoryMapper;
    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    public List<String> categories() {
        return List.of("全部", "逆袭", "甜宠", "悬疑", "奇幻");
    }

    public List<Drama> list(String category, String keyword, int page, int size) {
        int safePage = Math.max(page, 1);
        int safeSize = Math.min(Math.max(size, 1), 50);
        boolean isDefaultHotQuery = (!StringUtils.hasText(category) || "全部".equals(category))
                && !StringUtils.hasText(keyword)
                && safePage == 1
                && safeSize == 12;

        if (isDefaultHotQuery) {
            List<Drama> cached = readCache(HOT_LIST_CACHE_KEY, new TypeReference<>() {});
            if (cached != null) {
                return cached;
            }
        }

        LambdaQueryWrapper<Drama> wrapper = new LambdaQueryWrapper<Drama>()
                .eq(Drama::getStatus, (short) 1)
                .orderByDesc(Drama::getViewsCount);

        if (StringUtils.hasText(category) && !"全部".equals(category)) {
            wrapper.eq(Drama::getCategory, category.trim());
        }
        if (StringUtils.hasText(keyword)) {
            String kw = keyword.trim();
            wrapper.and(w -> w.like(Drama::getTitle, kw)
                    .or().like(Drama::getTags, kw)
                    .or().like(Drama::getSummary, kw));
        }

        int offset = (safePage - 1) * safeSize;
        wrapper.last("LIMIT " + safeSize + " OFFSET " + offset);

        List<Drama> dramas = dramaMapper.selectList(wrapper);
        if (isDefaultHotQuery) {
            writeCache(HOT_LIST_CACHE_KEY, dramas);
        }
        return dramas;
    }

    public DramaDetailVo detail(Long dramaId, Long optionalUserId) {
        CachedDramaDetail baseDetail = getBaseDetail(dramaId);

        Set<Long> unlockedEpisodeIds = Collections.emptySet();
        boolean isFavorite = false;
        if (optionalUserId != null) {
            List<UnlockRecord> unlocks = unlockRecordMapper.selectList(
                    new LambdaQueryWrapper<UnlockRecord>()
                            .eq(UnlockRecord::getUserId, optionalUserId)
                            .eq(UnlockRecord::getDramaId, dramaId)
            );
            unlockedEpisodeIds = unlocks.stream()
                    .map(UnlockRecord::getEpisodeId)
                    .collect(Collectors.toSet());

            WatchHistory history = watchHistoryMapper.selectOne(
                    new LambdaQueryWrapper<WatchHistory>()
                            .eq(WatchHistory::getUserId, optionalUserId)
                            .eq(WatchHistory::getDramaId, dramaId)
            );
            isFavorite = history != null && Boolean.TRUE.equals(history.getIsFavorite());
        }

        Set<Long> finalUnlockedIds = unlockedEpisodeIds;
        List<EpisodeVo> episodeVos = baseDetail.episodes().stream()
                .map(ep -> {
                    boolean unlocked = Boolean.TRUE.equals(ep.getIsFree()) || finalUnlockedIds.contains(ep.getId());
                    return EpisodeVo.from(ep, unlocked);
                })
                .toList();

        return new DramaDetailVo(baseDetail.drama(), episodeVos, isFavorite);
    }

    private CachedDramaDetail getBaseDetail(Long dramaId) {
        String cacheKey = DETAIL_CACHE_PREFIX + dramaId;
        CachedDramaDetail cached = readCache(cacheKey, new TypeReference<>() {});
        if (cached != null) {
            return cached;
        }

        Drama drama = dramaMapper.selectById(dramaId);
        if (drama == null || !Short.valueOf((short) 1).equals(drama.getStatus())) {
            throw new BusinessException(ErrorCode.NOT_FOUND.getCode(), "短剧不存在");
        }
        List<Episode> episodes = episodeMapper.selectList(
                new LambdaQueryWrapper<Episode>()
                        .eq(Episode::getDramaId, dramaId)
                        .orderByAsc(Episode::getEpisodeNo)
        );
        CachedDramaDetail baseDetail = new CachedDramaDetail(drama, episodes);
        writeCache(cacheKey, baseDetail);
        return baseDetail;
    }

    private <T> T readCache(String key, TypeReference<T> typeRef) {
        try {
            String json = redisTemplate.opsForValue().get(key);
            if (StringUtils.hasText(json)) {
                return objectMapper.readValue(json, typeRef);
            }
        } catch (Exception e) {
            log.warn("Redis 缓存读取失败 key={}: {}", key, e.getMessage());
        }
        return null;
    }

    private void writeCache(String key, Object value) {
        try {
            redisTemplate.opsForValue().set(key, objectMapper.writeValueAsString(value), CACHE_TTL);
        } catch (Exception e) {
            log.warn("Redis 缓存写入失败 key={}: {}", key, e.getMessage());
        }
    }

    private record CachedDramaDetail(Drama drama, List<Episode> episodes) {}
}
