package com.shortverse.dto;

import com.shortverse.entity.Drama;
import com.shortverse.entity.Episode;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.List;

public final class DramaDtos {

    private DramaDtos() {}

    public record EpisodeVo(
            Long id,
            Long dramaId,
            Integer episodeNo,
            String title,
            String videoUrl,
            Integer durationSec,
            String scriptText,
            Boolean isFree,
            Boolean unlocked
    ) {
        public static EpisodeVo from(Episode ep, boolean unlocked) {
            return new EpisodeVo(
                    ep.getId(),
                    ep.getDramaId(),
                    ep.getEpisodeNo(),
                    ep.getTitle(),
                    unlocked ? ep.getVideoUrl() : "",
                    ep.getDurationSec(),
                    ep.getScriptText(),
                    Boolean.TRUE.equals(ep.getIsFree()),
                    unlocked
            );
        }
    }

    public record DramaDetailVo(
            Drama drama,
            List<EpisodeVo> episodes,
            Boolean isFavorite
    ) {}

    public record UnlockResponse(
            Long episodeId,
            Boolean unlocked,
            Integer coinBalance,
            String videoUrl
    ) {}

    public record WatchProgressRequest(
            @NotNull(message = "dramaId 不能为空") Long dramaId,
            @NotNull(message = "episodeId 不能为空") Long episodeId,
            @NotNull(message = "progressSec 不能为空")
            @Min(value = 0, message = "播放进度不能为负数") Integer progressSec
    ) {}

    public record FavoriteResponse(
            Long dramaId,
            Boolean isFavorite
    ) {}

    public record WatchHistoryItemVo(
            Long dramaId,
            String dramaTitle,
            String coverUrl,
            String category,
            Long episodeId,
            Integer episodeNo,
            String episodeTitle,
            Integer progressSec,
            Boolean isFavorite,
            LocalDateTime watchedAt
    ) {}

    public record UnlockRecordVo(
            Long id,
            Long dramaId,
            String dramaTitle,
            String coverUrl,
            Long episodeId,
            Integer episodeNo,
            String episodeTitle,
            Integer coinsSpent,
            LocalDateTime createdAt
    ) {}
}
