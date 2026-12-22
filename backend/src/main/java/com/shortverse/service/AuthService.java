package com.shortverse.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.shortverse.common.BusinessException;
import com.shortverse.common.ErrorCode;
import com.shortverse.dto.AuthDtos.AuthResponse;
import com.shortverse.dto.AuthDtos.LoginRequest;
import com.shortverse.dto.AuthDtos.RegisterRequest;
import com.shortverse.dto.AuthDtos.UserVo;
import com.shortverse.entity.UserAccount;
import com.shortverse.mapper.UserAccountMapper;
import com.shortverse.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final int INITIAL_COINS = 200;
    private static final int DEMO_TOPUP_COINS = 100;
    private static final BCryptPasswordEncoder PASSWORD_ENCODER = new BCryptPasswordEncoder();

    private final UserAccountMapper userAccountMapper;
    private final StringRedisTemplate redisTemplate;
    private final JwtUtils jwtUtils;

    @Transactional(rollbackFor = Exception.class)
    public AuthResponse register(RegisterRequest req) {
        String username = req.username().trim();
        Long exists = userAccountMapper.selectCount(
                new LambdaQueryWrapper<UserAccount>().eq(UserAccount::getUsername, username)
        );
        if (exists != null && exists > 0) {
            throw new BusinessException(ErrorCode.USERNAME_EXISTS);
        }

        UserAccount user = new UserAccount();
        user.setUsername(username);
        user.setNickname(StringUtils.hasText(req.nickname()) ? req.nickname().trim() : username);
        user.setPasswordHash(PASSWORD_ENCODER.encode(req.password()));
        user.setIsGuest(false);
        user.setCoinBalance(INITIAL_COINS);
        user.setVersion(0);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        userAccountMapper.insert(user);

        return new AuthResponse(jwtUtils.generateToken(user.getId()), UserVo.from(user));
    }

    public AuthResponse login(LoginRequest req) {
        String username = req.username().trim();
        UserAccount user = userAccountMapper.selectOne(
                new LambdaQueryWrapper<UserAccount>().eq(UserAccount::getUsername, username)
        );
        if (user == null || !PASSWORD_ENCODER.matches(req.password(), user.getPasswordHash())) {
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS);
        }
        return new AuthResponse(jwtUtils.generateToken(user.getId()), UserVo.from(user));
    }

    @Transactional(rollbackFor = Exception.class)
    public AuthResponse guestLogin() {
        String shortId = UUID.randomUUID().toString().replace("-", "").substring(0, 8);
        String username = "guest_" + shortId;

        UserAccount user = new UserAccount();
        user.setUsername(username);
        user.setNickname("体验官_" + shortId.substring(0, 4).toUpperCase());
        user.setPasswordHash(PASSWORD_ENCODER.encode(UUID.randomUUID().toString()));
        user.setIsGuest(true);
        user.setCoinBalance(INITIAL_COINS);
        user.setVersion(0);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        userAccountMapper.insert(user);

        return new AuthResponse(jwtUtils.generateToken(user.getId()), UserVo.from(user));
    }

    public UserVo getCurrentUser(Long userId) {
        UserAccount user = userAccountMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException(ErrorCode.UNAUTHORIZED);
        }
        return UserVo.from(user);
    }

    @Transactional(rollbackFor = Exception.class)
    public int demoTopup(Long userId) {
        String day = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String lockKey = "sv:topup:user:" + userId + ":" + day;

        Boolean acquired = redisTemplate.opsForValue().setIfAbsent(lockKey, "1", Duration.ofHours(24));
        if (!Boolean.TRUE.equals(acquired)) {
            throw new BusinessException(ErrorCode.CONFLICT_RETRY.getCode(), "今日已领取过体验币，请明天再来");
        }

        try {
            int updated = userAccountMapper.update(
                    null,
                    new LambdaUpdateWrapper<UserAccount>()
                            .eq(UserAccount::getId, userId)
                            .setSql("coin_balance = coin_balance + " + DEMO_TOPUP_COINS)
                            .setSql("version = version + 1")
                            .set(UserAccount::getUpdatedAt, LocalDateTime.now())
            );
            if (updated == 0) {
                redisTemplate.delete(lockKey);
                throw new BusinessException(ErrorCode.NOT_FOUND.getCode(), "用户不存在");
            }
        } catch (RuntimeException e) {
            redisTemplate.delete(lockKey);
            throw e;
        }

        UserAccount refreshed = userAccountMapper.selectById(userId);
        return refreshed.getCoinBalance();
    }
}
