package com.shortverse.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * 启动时幂等确保 episode_subtitle 表存在，避免已有数据卷环境漏建新表。
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class SubtitleSchemaInitializer implements ApplicationRunner {

    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(ApplicationArguments args) {
        try {
            jdbcTemplate.execute("""
                    CREATE TABLE IF NOT EXISTS episode_subtitle (
                        id BIGSERIAL PRIMARY KEY,
                        episode_id BIGINT NOT NULL REFERENCES episode(id) ON DELETE CASCADE,
                        lang VARCHAR(16) NOT NULL,
                        cues_json TEXT NOT NULL,
                        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                        UNIQUE (episode_id, lang)
                    )
                    """);
            jdbcTemplate.execute(
                    "CREATE INDEX IF NOT EXISTS idx_subtitle_episode_id ON episode_subtitle(episode_id)"
            );
        } catch (Exception e) {
            log.warn("自动检查 episode_subtitle 表结构失败: {}", e.getMessage());
        }
    }
}
