# ShortVerse-AI 开发协作规范（AGENTS.md）

本文件用于指导 Cursor / Claude Code / Codex / Gemini CLI 等 AI 编程工具在本仓库内生成、修改与审查代码。

## 1. 技术栈与目录结构
- `backend/`：Java 17/21 + Spring Boot 3 + MyBatis-Plus + PostgreSQL 16 (`pgvector`) + Redis 7 + WebClient + SseEmitter
- `frontend/`：React 18 + Vite + TypeScript + Tailwind CSS + Zustand + React Router + Axios
- 部署目标：**2C4G 云服务器**（严禁在服务器本地执行 `npm run build` 或 `mvn package`，统一在本地打包产物后通过 Docker Compose + Nginx 运行）

## 2. 后端开发规范
- **统一响应体**：普通 REST 接口统一返回 `Result<T>`（`code`, `message`, `data`）；全局异常处理使用 `@RestControllerAdvice`。
- **事务与并发**：涉及金币扣减和剧集解锁（`unlock_record`）必须在 `@Transactional` 内完成，结合数据库 `UNIQUE(user_id, episode_id)` 约束与 `user_account.version` 乐观锁防重复扣费与负余额。
- **AI 接口安全与兜底**：
  - 严禁硬编码 API Key，统一从环境变量（`LLM_API_KEY`、`EMBED_API_KEY`）读取。
  - 所有 AI 接口必须走 Redis 限流（按用户 & IP 限制每日调用次数）。
  - 流式接口统一放在 `/api/ai/stream/**` 路径下，便于 Nginx 配置 `proxy_buffering off;`。
  - 智谱 `glm-4.7-flash` 为混合思考模型，流式解析时默认只向前端推送 `choices[0].delta.content`（避免思考过程混入正式文案）。

## 3. 前端 React 开发规范
- **状态管理**：优先使用 `useState` / 派生变量处理组件局部状态，跨页面共享状态（登录态、金币余额、当前播放剧集）统一放 `Zustand` store。
- **严禁违反 Hooks 原则**：
  - `useState` 必须使用不可变更新（返回新对象/新数组）。
  - `useEffect` 依赖数组必须完整，禁止在 effect 中无条件 `setState`；定时器与 SSE `AbortController` 必须在 cleanup 函数中清理。
  - `.map()` 渲染列表必须使用业务稳定 `id` 作为 `key`。
- **UI 风格**：移动端优先（竖屏短剧沉浸感），PC 端居中模拟竖屏展示；单 `.tsx` 文件超过 250 行时主动拆分组件或自定义 Hook。
- **SSE 流式请求**：使用 `fetch` + `ReadableStream` + `AbortController` 处理打字机流式展示、停止生成与错误重试。

## 4. 代码质量与提交检查
- 每次改动完成前，必须核查：
  1. 无硬编码密钥、无 `.env` 文件被加入 Git；
  2. 后端编译与关键单测通过（解锁防并发、游客登录、限流逻辑）；
  3. 前端 `tsc --noEmit` 与 `vite build` 通过，无控制台报错；
  4. 新增 API 同步更新接口文档与 README。
