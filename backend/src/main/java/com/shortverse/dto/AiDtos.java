package com.shortverse.dto;

import com.shortverse.entity.Drama;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class AiDtos {

    private AiDtos() {}

    public record AiSearchRequest(
            @NotBlank(message = "搜索描述不能为空")
            @Size(max = 200, message = "搜索描述不能超过 200 字")
            String query
    ) {}

    public record AiSearchItemVo(
            Drama drama,
            String reason
    ) {}

    public record AiSearchResponse(
            String mode,
            List<AiSearchItemVo> items
    ) {}

    public record LocalizeRequest(
            @NotNull(message = "episodeId 不能为空")
            Long episodeId,
            @NotBlank(message = "targetLang 不能为空")
            String targetLang,
            String style
    ) {}

    public record QuotaResponse(
            int remaining,
            int dailyLimit
    ) {}
}
