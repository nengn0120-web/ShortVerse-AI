package com.shortverse.common;

import lombok.Getter;

@Getter
public enum ErrorCode {
    BAD_REQUEST(40001, "参数校验失败"),
    UNAUTHORIZED(40100, "未登录或登录已过期"),
    INVALID_CREDENTIALS(40101, "用户名或密码错误"),
    NOT_FOUND(40400, "资源不存在"),
    USERNAME_EXISTS(40901, "用户名已存在"),
    INSUFFICIENT_COINS(40902, "金币余额不足"),
    ALREADY_UNLOCKED(40903, "该剧集已解锁"),
    CONFLICT_RETRY(40904, "操作过于频繁，请重试"),
    AI_RATE_LIMITED(42901, "今日 AI 调用次数已达上限"),
    AI_UNAVAILABLE(50001, "AI 服务暂时不可用"),
    INTERNAL_ERROR(50000, "服务器内部错误");

    private final int code;
    private final String message;

    ErrorCode(int code, String message) {
        this.code = code;
        this.message = message;
    }
}
