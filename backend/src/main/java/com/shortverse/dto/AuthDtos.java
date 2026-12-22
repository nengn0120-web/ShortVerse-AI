package com.shortverse.dto;

import com.shortverse.entity.UserAccount;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {

    private AuthDtos() {}

    public record RegisterRequest(
            @NotBlank(message = "用户名不能为空")
            @Size(min = 3, max = 32, message = "用户名长度需为 3~32 位")
            String username,
            @NotBlank(message = "密码不能为空")
            @Size(min = 6, max = 64, message = "密码长度需为 6~64 位")
            String password,
            @Size(max = 32, message = "昵称不能超过 32 位")
            String nickname
    ) {}

    public record LoginRequest(
            @NotBlank(message = "用户名不能为空")
            String username,
            @NotBlank(message = "密码不能为空")
            String password
    ) {}

    public record UserVo(
            Long id,
            String username,
            String nickname,
            Boolean isGuest,
            Integer coinBalance
    ) {
        public static UserVo from(UserAccount u) {
            return new UserVo(u.getId(), u.getUsername(), u.getNickname(), u.getIsGuest(), u.getCoinBalance());
        }
    }

    public record AuthResponse(String token, UserVo user) {}
}
