package com.shortverse.controller;

import com.shortverse.common.Result;
import com.shortverse.dto.DramaDtos.UnlockRecordVo;
import com.shortverse.dto.DramaDtos.WatchHistoryItemVo;
import com.shortverse.security.AuthContext;
import com.shortverse.service.AuthService;
import com.shortverse.service.WatchService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final AuthService authService;
    private final WatchService watchService;

    @PostMapping("/demo-topup")
    public Result<Map<String, Integer>> demoTopup() {
        int coinBalance = authService.demoTopup(AuthContext.getUserId());
        return Result.ok(Map.of("coinBalance", coinBalance));
    }

    @GetMapping("/history")
    public Result<List<WatchHistoryItemVo>> history() {
        return Result.ok(watchService.getHistory(AuthContext.getUserId()));
    }

    @GetMapping("/unlocks")
    public Result<List<UnlockRecordVo>> unlocks() {
        return Result.ok(watchService.getUnlocks(AuthContext.getUserId()));
    }
}
