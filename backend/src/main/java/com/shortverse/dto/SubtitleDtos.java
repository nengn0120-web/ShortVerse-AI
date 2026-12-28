package com.shortverse.dto;

import jakarta.validation.constraints.NotBlank;

import java.util.List;

public final class SubtitleDtos {

    private SubtitleDtos() {}

    public record SubtitleCue(
            double startSec,
            double endSec,
            String text
    ) {}

    public record SubtitleTrackVo(
            String lang,
            String label,
            List<SubtitleCue> cues
    ) {}

    public record SaveSubtitleRequest(
            @NotBlank(message = "lang 不能为空")
            String lang,
            String rawText,
            List<SubtitleCue> cues,
            Integer durationSec
    ) {}
}
