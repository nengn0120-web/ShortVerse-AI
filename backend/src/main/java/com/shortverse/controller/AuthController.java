package com.shortverse.controller;

import com.shortverse.common.Result;
import com.shortverse.dto.AuthDtos.AuthResponse;
import com.shortverse.dto.AuthDtos.LoginRequest;
import com.shortverse.dto.AuthDtos.RegisterRequest;
import com.shortverse.dto.AuthDtos.UserVo;
import com.shortverse.security.AuthContext;
import com.shortverse.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public Result<AuthResponse> register(@Valid @RequestBody RegisterRequest req) {
        return Result.ok(authService.register(req));
    }

    @PostMapping("/login")
    public Result<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        return Result.ok(authService.login(req));
    }

    @PostMapping("/guest")
    public Result<AuthResponse> guest() {
        return Result.ok(authService.guestLogin());
    }

    @GetMapping("/me")
    public Result<UserVo> me() {
        return Result.ok(authService.getCurrentUser(AuthContext.getUserId()));
    }
}
