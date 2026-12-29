# ShortVerse-AI｜AI 驱动的海外竖屏短剧平台（MVP）

> 基于 **Java 21 + Spring Boot 3 + React 18 + PostgreSQL (`pgvector`) + Redis 7** 构建的海外竖屏短剧全栈项目，完整打通 **To C 竖屏观影与付费变现闭环** 及 **AI 出海本地化字幕产线**，并针对 **2C4G 轻量云服务器** 做了全链路内存与部署优化。

---

## 一、核心功能一览

### 1. To C 竖屏短剧观影与变现闭环
- **发现页（`DiscoverPage`）**：短剧分类筛选（热门列表走 Redis 5 分钟缓存）、2 列竖屏海报瀑布流、**「继续观看」快捷续播卡片**、**「每日签到领 Coin」激励弹窗**。
<img width="495" height="924" alt="发现页" src="https://github.com/user-attachments/assets/c01f73fc-5801-4fc8-894e-3a56f5a161e0" />



- **AI 语义搜剧**：支持自然语言描述口味（如“节奏快、女主清醒、复仇强反转”），调用 LLM 进行 JSON 结构化重排并生成**推荐理由气泡**；API 异常或未配置 Key 时自动降级为关键词匹配（`keyword_fallback`）。
- **竖屏播放页（`PlayerPage`）**：PC 端居中竖屏框 / 移动端全屏 `<video playsInline>`、免费/已解锁/付费集清晰标识、一键金币解锁弹窗、收藏短剧、观看进度节流上报、**倍速切换（`1x / 1.25x / 1.5x`）**、**播完自动连播下一集**。
- **个人中心与鉴权（`MyPage` & `AuthModal`）**：账号密码注册/登录 + **一键游客体验**（自动发放体验币）、金币余额全局同步、观看历史与已解锁剧集列表（点击直达对应集数续播）。

### 2. AI 出海本地化工坊与精准多语种字幕闭环
- **SSE 流式出海改写（`AiLocalizeDrawer`）**：支持北美英语（`en-US`）、拉美西语（`es-ES`）、印尼语（`id-ID`）及「爆款高张力 / 自然地道」风格，实时打字机流式输出地道台词、黄金 3 秒钩子（Hook）与本地化适配说明，支持随时**中断生成**与一键复制。
- **精准时间轴复用 & 一键载入视频字幕**：
  - 配合离线 `faster-whisper` ASR 脚本提取视频真实对白与 0.01 秒级时间戳（`zh-CN`）；
  - AI 本地化改写自动按 `[1]`、`[2]`… 逐句编号翻译，点击 **「载入字幕」** 后直接复用精确 `startSec / endSec` 写入 `episode_subtitle` 表；
  - 播放器底部实时叠加多语种字幕条（支持 `关 / 中文 / EN / ES / ID` 切换），已落库字幕访客观看 **0 Token 消耗**。

---

## 二、系统架构

```mermaid
flowchart LR
    Client["React 18 + Vite + TS\nTailwind / Zustand / Router"] -->|"HTTPS / REST + SSE"| Nginx["Nginx 1.27\n静态托管 + SSE 关闭缓冲"]
    Nginx -->|"/api/**"| Backend["Spring Boot 3 (Java 21)\nMyBatis-Plus / WebClient / SseEmitter"]
    Backend --> PG["PostgreSQL 16 + pgvector\n6 张核心业务与字幕表"]
    Backend --> Redis["Redis 7\n热点缓存 / 每日 AI 限流"]
    Backend -->|"OpenAI 兼容流式 API"| LLM["DeepSeek / 智谱 LLM"]
    ASR["离线预处理 scripts/\nfaster-whisper ASR + 批量预翻译"] -.->|"幂等 SQL 入库"| PG
```

---

## 三、核心工程设计亮点

1. **四层防并发付费解锁**：
   - `@Transactional` 事务保障 + `unlock_record` 表 `UNIQUE(user_id, episode_id)` 唯一约束 + `user_account.version` 乐观锁 + 数据库 `CHECK (coin_balance >= 0)`，实测高并发重复解锁仅扣费一次、杜绝负余额。
2. **SSE 流式防缓冲与防资源泄漏**：
   - 后端使用 `WebClient` + `SseEmitter`，在 `onCompletion / onTimeout / onError` 中显式 `dispose()` 释放上游流订阅；
   - 前端封装 `useSseStream`（`fetch` + `ReadableStream` + `AbortController`），组件卸载或手动中断自动断连；
   - Nginx 针对 `/api/ai/stream/` 显式配置 `proxy_buffering off;` 与 `X-Accel-Buffering no;`。
3. **AI 接口成本控制与兜底**：
   - 所有 AI 接口走 Redis 双重每日限流（单用户 & 单 IP），支持环境变量动态调整；
   - 离线预生成主打剧集双语字幕落库复用，线上观影零额外 Token 消耗；AI 搜剧内置关键词自动降级。
4. **2C4G 云服务器轻量部署架构**：
   - 严禁在服务器本地编译，统一本地打包 `deploy/app.jar` 与 `deploy/dist/` 后通过 Docker Compose 拉起；
   - JVM 限制 `-Xms256m -Xmx512m`、Redis 限制 `maxmemory 64mb`、PG 调优 `shared_buffers=128MB`，整套常驻内存控制在 ~700 MB；大体积视频通过 `VITE_MEDIA_BASE_URL` 对接对象存储。

---

## 四、技术栈与目录结构

- **后端**：Java 21、Spring Boot 3.4、MyBatis-Plus 3.5、PostgreSQL 16 (`pgvector`)、Redis 7、WebClient、SseEmitter、JJWT
- **前端**：React 18、Vite 6、TypeScript 5、Tailwind CSS 3、Zustand 5、React Router 6、Axios、Lucide React
- **离线工具**：Python 3、`faster-whisper`（本地 CPU `int8` 离线 ASR 提取）、DeepSeek 批量字幕精准对齐预生成

```text
ShortVerse-AI/
├── backend/                     # Spring Boot 3 后端工程
│   └── src/main/java/com/shortverse/
│       ├── config/              # CORS、WebClient、JWT 拦截器、字幕表自动初始化
│       ├── controller/          # Auth / User / Drama / Episode / Subtitle / Watch / Ai
│       ├── service/             # 业务服务与 service/ai/（LlmClient、限流、搜剧策略、流式本地化）
│       └── entity/ mapper/ dto/ # MyBatis-Plus 实体与传输对象
├── frontend/                    # React 18 + Vite + TS 前端工程
│   └── src/
│       ├── api/                 # Axios 拦截器与 auth / drama / ai 接口封装
│       ├── components/          # AuthModal、UnlockModal、AiLocalizeDrawer、VideoSubtitleBar、CheckInModal 等
│       ├── hooks/               # useSseStream（ReadableStream + AbortController）
│       ├── pages/               # DiscoverPage、PlayerPage、MyPage
│       └── stores/              # Zustand 全局登录态与金币余额管理
├── scripts/                     # 离线工具：extract_subtitles.py（ASR）、pregenerate_subtitles.py（批量翻译）
├── init.sql                     # 6 张核心表结构（含 pgvector 与 episode_subtitle）
├── seed.sql                     # 基础短剧初始化数据
├── seed_custom_dramas.sql       # 新增 2 部真实短剧（10 集 + 20 集）
├── seed_asr_subtitles.sql       # 离线 ASR 提取的真实中文时间轴字幕
├── seed_en_subtitles.sql        # 精准对齐时间轴的北美英文字幕
├── docker-compose.yml           # 2C4G 轻量生产编排
├── nginx.conf                   # 前端静态托管 + SSE 防缓冲反向代理
├── DEPLOY_2C4G.md               # 2C4G 云服务器完整部署与验收指南
└── AGENTS.md                    # AI Coding 工程规范与代码审查清单
```

---

## 五、核心接口概览

| 模块 | 方法与路径 | 说明 |
| :--- | :--- | :--- |
| 认证与用户 | `POST /api/auth/register` / `login` / `guest` | 注册、登录、一键游客体验 |
| 认证与用户 | `GET /api/auth/me` · `POST /api/user/demo-topup` | 当前用户信息、签到/体验领币 |
| 认证与用户 | `GET /api/user/history` · `GET /api/user/unlocks` | 观看历史与已解锁剧集记录 |
| 短剧与播放 | `GET /api/dramas/categories` · `GET /api/dramas` | 分类列表与短剧筛选（热门走 Redis 缓存） |
| 短剧与播放 | `GET /api/dramas/{dramaId}` | 短剧详情、分集解锁态与收藏态 |
| 解锁与互动 | `POST /api/episodes/{episodeId}/unlock` | 四层防并发金币解锁剧集 |
| 解锁与互动 | `POST /api/watch/progress` · `POST /api/watch/favorite/{dramaId}` | 观看进度上报与收藏切换 |
| 多语种字幕 | `GET /api/episodes/{episodeId}/subtitles` | 获取本集所有已入库多语种字幕轨 |
| 多语种字幕 | `POST /api/episodes/{episodeId}/subtitles/save` | 将 AI 本地化台词精准对齐时间轴并落库 |
| AI 能力 | `POST /api/ai/search` · `GET /api/ai/quota` | AI 语义搜剧（带自动降级）、查询今日配额 |
| AI 能力 | `POST /api/ai/stream/localize` | SSE 流式多语种出海本地化改写 |

---

## 六、本地快速启动

### 1. 环境准备
- JDK 21、Maven 3.9+、Node.js 20+、Docker Desktop
- 复制根目录 `.env.example` 为 `.env`，配置数据库连接、`JWT_SECRET` 与 `LLM_API_KEY`（如 DeepSeek API Key，本地开发注意 `DB_HOST=localhost`、`REDIS_HOST=localhost`、`BACKEND_PORT=8081`）。

### 2. 启动基础中间件并初始化数据
启动 PostgreSQL 16（`pgvector`）与 Redis 7 后，依次导入 `init.sql`、`seed.sql`（及可选 `seed_custom_dramas.sql`、`seed_asr_subtitles.sql`、`seed_en_subtitles.sql`）。

### 3. 启动后端与前端
```powershell
# 窗口 1：启动 Spring Boot 后端（默认 8081）
cd backend
mvn spring-boot:run

# 窗口 2：启动 React 前端（默认 5173，已代理 /api -> 8081）
cd frontend
npm install
npm run dev
```

浏览器访问 `http://localhost:5173` 即可体验完整功能。

---

## 七、2C4G 云服务器部署

详细打包、上传、容器启动、数据导入与手机真机验收步骤请查看：[DEPLOY_2C4G.md](./DEPLOY_2C4G.md)。

---

## 八、后续规划（Roadmap）

- [ ] 接入 Embedding 模型落地 `pgvector` 向量召回 + LLM 重排双阶段 RAG 搜剧
- [ ] 新增 TikTok 式「推荐流 / For You」沉浸式上下刷剧页面
- [ ] 补齐核心并发解锁与限流 JUnit 单元测试
- [ ] 完成 2C4G 云服务器公网部署并补充在线演示链接
