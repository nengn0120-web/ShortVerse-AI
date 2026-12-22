package com.shortverse.controller;

import com.shortverse.common.Result;
import com.shortverse.dto.DramaDtos.FavoriteResponse;
import com.shortverse.dto.DramaDtos.WatchProgressRequest;
import com.shortverse.security.AuthContext;
import com.shortverse.service.WatchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/watch")
@RequiredArgsConstructor
public class WatchController {

    private final WatchService watchService;

    @PostMapping("/progress")
    public Result<Void> progress(@Valid @RequestBody WatchProgressRequest req) {
        watchService.reportProgress(AuthContext.getUserId(), req);
        return Result.ok(null);
    }

    @PostMapping("/favorite/{dramaId}")
    public Result<FavoriteResponse> toggleFavorite(@PathVariable Long dramaId) {
        return Result.ok(watchService.toggleFavorite(AuthContext.getUserId(), dramaId));
    }
}
