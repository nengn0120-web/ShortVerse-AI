package com.shortverse.controller;

import com.shortverse.common.Result;
import com.shortverse.dto.DramaDtos.UnlockResponse;
import com.shortverse.security.AuthContext;
import com.shortverse.service.EpisodeUnlockService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/episodes")
@RequiredArgsConstructor
public class EpisodeController {

    private final EpisodeUnlockService episodeUnlockService;

    @PostMapping("/{episodeId}/unlock")
    public Result<UnlockResponse> unlock(@PathVariable Long episodeId) {
        return Result.ok(episodeUnlockService.unlock(AuthContext.getUserId(), episodeId));
    }
}
