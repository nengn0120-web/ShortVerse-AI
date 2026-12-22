package com.shortverse.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.shortverse.common.BusinessException;
import com.shortverse.common.ErrorCode;
import com.shortverse.dto.DramaDtos.FavoriteResponse;
import com.shortverse.dto.DramaDtos.UnlockRecordVo;
import com.shortverse.dto.DramaDtos.WatchHistoryItemVo;
import com.shortverse.dto.DramaDtos.WatchProgressRequest;
import com.shortverse.entity.Drama;
import com.shortverse.entity.Episode;
import com.shortverse.entity.UnlockRecord;
import com.shortverse.entity.WatchHistory;
import com.shortverse.mapper.DramaMapper;
import com.shortverse.mapper.EpisodeMapper;
import com.shortverse.mapper.UnlockRecordMapper;
import com.shortverse.mapper.WatchHistoryMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WatchService {

    private final DramaMapper dramaMapper;
    private final EpisodeMapper episodeMapper;
    private final WatchHistoryMapper watchHistoryMapper;
    private final UnlockRecordMapper unlockRecordMapper;

    public void reportProgress(Long userId, WatchProgressRequest req) {
        Episode episode = episodeMapper.selectById(req.episodeId());
        if (episode == null || !episode.getDramaId().equals(req.dramaId())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST.getCode(), "剧集与短剧不匹配");
        }

        WatchHistory existing = findHistory(userId, req.dramaId());
        LocalDateTime now = LocalDateTime.now();
        if (existing != null) {
            existing.setEpisodeId(req.episodeId());
            existing.setProgressSec(req.progressSec());
            existing.setWatchedAt(now);
            watchHistoryMapper.updateById(existing);
            return;
        }

        WatchHistory record = new WatchHistory();
        record.setUserId(userId);
        record.setDramaId(req.dramaId());
        record.setEpisodeId(req.episodeId());
        record.setProgressSec(req.progressSec());
        record.setIsFavorite(false);
        record.setWatchedAt(now);
        try {
            watchHistoryMapper.insert(record);
        } catch (DuplicateKeyException e) {
            WatchHistory retry = findHistory(userId, req.dramaId());
            if (retry != null) {
                retry.setEpisodeId(req.episodeId());
                retry.setProgressSec(req.progressSec());
                retry.setWatchedAt(now);
                watchHistoryMapper.updateById(retry);
            }
        }
    }

    public FavoriteResponse toggleFavorite(Long userId, Long dramaId) {
        Drama drama = dramaMapper.selectById(dramaId);
        if (drama == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND.getCode(), "短剧不存在");
        }

        WatchHistory existing = findHistory(userId, dramaId);
        LocalDateTime now = LocalDateTime.now();
        if (existing != null) {
            boolean newFav = !Boolean.TRUE.equals(existing.getIsFavorite());
            existing.setIsFavorite(newFav);
            existing.setWatchedAt(now);
            watchHistoryMapper.updateById(existing);
            return new FavoriteResponse(dramaId, newFav);
        }

        Episode firstEpisode = episodeMapper.selectOne(
                new LambdaQueryWrapper<Episode>()
                        .eq(Episode::getDramaId, dramaId)
                        .orderByAsc(Episode::getEpisodeNo)
                        .last("LIMIT 1")
        );
        if (firstEpisode == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND.getCode(), "该短剧暂无分集");
        }

        WatchHistory record = new WatchHistory();
        record.setUserId(userId);
        record.setDramaId(dramaId);
        record.setEpisodeId(firstEpisode.getId());
        record.setProgressSec(0);
        record.setIsFavorite(true);
        record.setWatchedAt(now);
        try {
            watchHistoryMapper.insert(record);
            return new FavoriteResponse(dramaId, true);
        } catch (DuplicateKeyException e) {
            WatchHistory retry = findHistory(userId, dramaId);
            if (retry != null) {
                boolean newFav = !Boolean.TRUE.equals(retry.getIsFavorite());
                retry.setIsFavorite(newFav);
                retry.setWatchedAt(now);
                watchHistoryMapper.updateById(retry);
                return new FavoriteResponse(dramaId, newFav);
            }
            return new FavoriteResponse(dramaId, true);
        }
    }

    public List<WatchHistoryItemVo> getHistory(Long userId) {
        List<WatchHistory> histories = watchHistoryMapper.selectList(
                new LambdaQueryWrapper<WatchHistory>()
                        .eq(WatchHistory::getUserId, userId)
                        .orderByDesc(WatchHistory::getWatchedAt)
                        .last("LIMIT 50")
        );
        if (histories.isEmpty()) {
            return Collections.emptyList();
        }

        Set<Long> dramaIds = histories.stream().map(WatchHistory::getDramaId).collect(Collectors.toSet());
        Set<Long> episodeIds = histories.stream().map(WatchHistory::getEpisodeId).collect(Collectors.toSet());
        Map<Long, Drama> dramaMap = dramaMapper.selectBatchIds(dramaIds).stream()
                .collect(Collectors.toMap(Drama::getId, Function.identity()));
        Map<Long, Episode> episodeMap = episodeMapper.selectBatchIds(episodeIds).stream()
                .collect(Collectors.toMap(Episode::getId, Function.identity()));

        return histories.stream()
                .filter(h -> dramaMap.containsKey(h.getDramaId()) && episodeMap.containsKey(h.getEpisodeId()))
                .map(h -> {
                    Drama d = dramaMap.get(h.getDramaId());
                    Episode ep = episodeMap.get(h.getEpisodeId());
                    return new WatchHistoryItemVo(
                            d.getId(),
                            d.getTitle(),
                            d.getCoverUrl(),
                            d.getCategory(),
                            ep.getId(),
                            ep.getEpisodeNo(),
                            ep.getTitle(),
                            h.getProgressSec(),
                            Boolean.TRUE.equals(h.getIsFavorite()),
                            h.getWatchedAt()
                    );
                })
                .toList();
    }

    public List<UnlockRecordVo> getUnlocks(Long userId) {
        List<UnlockRecord> records = unlockRecordMapper.selectList(
                new LambdaQueryWrapper<UnlockRecord>()
                        .eq(UnlockRecord::getUserId, userId)
                        .orderByDesc(UnlockRecord::getCreatedAt)
                        .last("LIMIT 100")
        );
        if (records.isEmpty()) {
            return Collections.emptyList();
        }

        Set<Long> dramaIds = records.stream().map(UnlockRecord::getDramaId).collect(Collectors.toSet());
        Set<Long> episodeIds = records.stream().map(UnlockRecord::getEpisodeId).collect(Collectors.toSet());
        Map<Long, Drama> dramaMap = dramaMapper.selectBatchIds(dramaIds).stream()
                .collect(Collectors.toMap(Drama::getId, Function.identity()));
        Map<Long, Episode> episodeMap = episodeMapper.selectBatchIds(episodeIds).stream()
                .collect(Collectors.toMap(Episode::getId, Function.identity()));

        return records.stream()
                .filter(r -> dramaMap.containsKey(r.getDramaId()) && episodeMap.containsKey(r.getEpisodeId()))
                .map(r -> {
                    Drama d = dramaMap.get(r.getDramaId());
                    Episode ep = episodeMap.get(r.getEpisodeId());
                    return new UnlockRecordVo(
                            r.getId(),
                            d.getId(),
                            d.getTitle(),
                            d.getCoverUrl(),
                            ep.getId(),
                            ep.getEpisodeNo(),
                            ep.getTitle(),
                            r.getCoinsSpent(),
                            r.getCreatedAt()
                    );
                })
                .toList();
    }

    private WatchHistory findHistory(Long userId, Long dramaId) {
        return watchHistoryMapper.selectOne(
                new LambdaQueryWrapper<WatchHistory>()
                        .eq(WatchHistory::getUserId, userId)
                        .eq(WatchHistory::getDramaId, dramaId)
        );
    }
}
