package com.shortverse.controller;

import com.shortverse.common.Result;
import com.shortverse.dto.DramaDtos.DramaDetailVo;
import com.shortverse.entity.Drama;
import com.shortverse.security.JwtUtils;
import com.shortverse.service.DramaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dramas")
@RequiredArgsConstructor
public class DramaController {

    private final DramaService dramaService;
    private final JwtUtils jwtUtils;

    @GetMapping("/categories")
    public Result<List<String>> categories() {
        return Result.ok(dramaService.categories());
    }

    @GetMapping
    public Result<List<Drama>> list(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return Result.ok(dramaService.list(category, keyword, page, size));
    }

    @GetMapping("/{dramaId}")
    public Result<DramaDetailVo> detail(
            @PathVariable Long dramaId,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader
    ) {
        Long optionalUserId = parseOptionalUserId(authHeader);
        return Result.ok(dramaService.detail(dramaId, optionalUserId));
    }

    private Long parseOptionalUserId(String authHeader) {
        if (!StringUtils.hasText(authHeader) || !authHeader.startsWith("Bearer ")) {
            return null;
        }
        String token = authHeader.substring(7).trim();
        try {
            return jwtUtils.parseUserId(token);
        } catch (Exception ignored) {
            return null;
        }
    }
}
