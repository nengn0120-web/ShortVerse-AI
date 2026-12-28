-- ShortVerse-AI 核心表结构（PostgreSQL 16 + pgvector）
-- Embedding 模型：BAAI/bge-large-zh-v1.5（1024 维）

CREATE EXTENSION IF NOT EXISTS vector;

-- 1. 短剧主表
CREATE TABLE IF NOT EXISTS drama (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(128) NOT NULL,
    title_en VARCHAR(128),
    category VARCHAR(32) NOT NULL,
    tags VARCHAR(255) DEFAULT '',
    cover_url VARCHAR(512) NOT NULL,
    summary TEXT NOT NULL,
    total_episodes INT NOT NULL DEFAULT 0,
    free_episodes INT NOT NULL DEFAULT 2,
    coin_per_episode INT NOT NULL DEFAULT 20,
    views_count BIGINT NOT NULL DEFAULT 0,
    likes_count BIGINT NOT NULL DEFAULT 0,
    status SMALLINT NOT NULL DEFAULT 1, -- 1: 上架, 0: 下架
    embedding vector(1024),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 数据量少时（<1000 行）可先不建 HNSW，直接精确余弦搜索也很快；数据量上去后取消注释即可
-- CREATE INDEX IF NOT EXISTS idx_drama_embedding_hnsw ON drama USING hnsw (embedding vector_cosine_ops);

-- 2. 分集表
CREATE TABLE IF NOT EXISTS episode (
    id BIGSERIAL PRIMARY KEY,
    drama_id BIGINT NOT NULL REFERENCES drama(id) ON DELETE CASCADE,
    episode_no INT NOT NULL,
    title VARCHAR(128) NOT NULL,
    video_url VARCHAR(512), -- 使用对象存储或稳定 HTTPS 外链
    duration_sec INT NOT NULL DEFAULT 0,
    script_text TEXT DEFAULT '', -- 台词/剧情梗概，供 AI 多语言本地化改写使用
    is_free BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (drama_id, episode_no)
);

CREATE INDEX IF NOT EXISTS idx_episode_drama_id ON episode(drama_id);

-- 3. 用户 / 游客体验账号表
CREATE TABLE IF NOT EXISTS user_account (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(64) NOT NULL UNIQUE,
    nickname VARCHAR(64) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_guest BOOLEAN NOT NULL DEFAULT FALSE,
    coin_balance INT NOT NULL DEFAULT 200 CHECK (coin_balance >= 0),
    version INT NOT NULL DEFAULT 0, -- 乐观锁版本号
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. 剧集解锁记录表（唯一约束防止并发重复扣费）
CREATE TABLE IF NOT EXISTS unlock_record (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES user_account(id) ON DELETE CASCADE,
    drama_id BIGINT NOT NULL REFERENCES drama(id) ON DELETE CASCADE,
    episode_id BIGINT NOT NULL REFERENCES episode(id) ON DELETE CASCADE,
    coins_spent INT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, episode_id)
);

CREATE INDEX IF NOT EXISTS idx_unlock_user_drama ON unlock_record(user_id, drama_id);

-- 5. 观看历史与播放进度表
CREATE TABLE IF NOT EXISTS watch_history (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES user_account(id) ON DELETE CASCADE,
    drama_id BIGINT NOT NULL REFERENCES drama(id) ON DELETE CASCADE,
    episode_id BIGINT NOT NULL REFERENCES episode(id) ON DELETE CASCADE,
    progress_sec INT NOT NULL DEFAULT 0,
    is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
    watched_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, drama_id)
);

CREATE INDEX IF NOT EXISTS idx_watch_user_time ON watch_history(user_id, watched_at DESC);

-- 6. 分集多语种字幕表（AI 本地化工坊一键落轴保存，C 端播放器实时加载）
CREATE TABLE IF NOT EXISTS episode_subtitle (
    id BIGSERIAL PRIMARY KEY,
    episode_id BIGINT NOT NULL REFERENCES episode(id) ON DELETE CASCADE,
    lang VARCHAR(16) NOT NULL, -- zh-CN / en-US / es-ES / id-ID
    cues_json TEXT NOT NULL,   -- JSON 数组: [{"startSec":0.0,"endSec":4.5,"text":"..."}]
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (episode_id, lang)
);

CREATE INDEX IF NOT EXISTS idx_subtitle_episode_id ON episode_subtitle(episode_id);
