package com.shortverse.controller;

import com.shortverse.common.Result;
import com.shortverse.dto.SubtitleDtos.SaveSubtitleRequest;
import com.shortverse.dto.SubtitleDtos.SubtitleTrackVo;
import com.shortverse.service.SubtitleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/episodes")
@RequiredArgsConstructor
public class SubtitleController {

    private final SubtitleService subtitleService;

    @GetMapping("/{episodeId}/subtitles")
    public Result<List<SubtitleTrackVo>> list(@PathVariable Long episodeId) {
        return Result.ok(subtitleService.listByEpisode(episodeId));
    }

    @PostMapping("/{episodeId}/subtitles/save")
    public Result<SubtitleTrackVo> save(
            @PathVariable Long episodeId,
            @Valid @RequestBody SaveSubtitleRequest req
    ) {
        return Result.ok(subtitleService.saveSubtitles(episodeId, req));
    }
}
