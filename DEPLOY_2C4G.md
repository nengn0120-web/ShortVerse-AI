# ShortVerse-AI｜2C4G 云服务器部署指南

> 部署原则：**严禁在 2C4G 服务器本地执行 `mvn package` 或 `npm run build`**，统一在本地打好产物后通过 `Docker Compose + Nginx` 拉起。
> 预计常驻内存：`PG (~200MB) + Redis (~30MB) + Backend (~450MB) + Nginx (~25MB) ≈ 700MB`。

---

## 一、本地打包产物（Windows PowerShell）

每次更新代码准备重新上云时，在本机执行：

```powershell
cd C:\Users\Test\Desktop\ShortVerse-AI

# 1. 打包后端可执行 JAR（输出 deploy/app.jar）
Set-Location backend
mvn -q clean package -DskipTests
Copy-Item target\shortverse-backend-0.0.1-SNAPSHOT.jar ..\deploy\app.jar -Force

# 2. 打包前端静态产物（输出 deploy/dist，自动剔除本地大体积剧集视频）
Set-Location ..\frontend
npm run typecheck
npm run build
if (Test-Path ..\deploy\dist) { Remove-Item ..\deploy\dist -Recurse -Force }
New-Item -ItemType Directory -Force -Path ..\deploy\dist | Out-Null
robocopy dist ..\deploy\dist /E /XD drama-9 drama-10 /NFL /NDL /NJH /NJS /NC /NS
```

> **如果已将视频/封面上传到对象存储（OSS / COS / Cloudflare R2）**：
> 在执行 `npm run build` 前设置环境变量：
> ```powershell
> $env:VITE_MEDIA_BASE_URL="https://你的对象存储域名"
> npm run build
> ```
> 前端 `resolveMediaUrl()` 会自动拼接对象存储域名，无需修改任何业务代码或数据库路径。

---

## 二、上传文件到云服务器 `/opt/shortverse`

将 `<用户>` 和 `<服务器IP>` 替换为你的云服务器登录信息：

```powershell
cd C:\Users\Test\Desktop\ShortVerse-AI

# 1. 创建目标目录
ssh <用户>@<服务器IP> "mkdir -p /opt/shortverse/deploy"

# 2. 上传编排、Nginx 配置与 SQL 脚本
scp docker-compose.yml nginx.conf init.sql seed.sql seed_custom_dramas.sql seed_asr_subtitles.sql seed_en_subtitles.sql <用户>@<服务器IP>:/opt/shortverse/

# 3. 上传本地打包产物与云端 .env 模板
scp -r deploy/app.jar deploy/dist deploy/.env.prod.example <用户>@<服务器IP>:/opt/shortverse/deploy/
```

---

## 三、云服务器配置与启动（SSH 登录后执行）

```bash
cd /opt/shortverse

# 1. 生成生产环境 .env 并填入真实数据库密码、JWT_SECRET、DeepSeek API Key
#    注意：云上容器内网必须保持 BACKEND_PORT=8080、DB_HOST=postgres、REDIS_HOST=redis
cp deploy/.env.prod.example .env
nano .env

# 2. 启动 4 个容器（PostgreSQL 16 + Redis 7 + Spring Boot + Nginx）
docker compose up -d

# 3. 检查容器状态（确认全部 Up / healthy）
docker compose ps
```

---

## 四、导入初始化数据与清理缓存

```bash
cd /opt/shortverse

# 1. 导入 6 部基础模拟短剧（init.sql 在首次启动时已自动建表）
docker exec -i shortverse-pg psql -U vector_user -d vector_db < seed.sql

# 2. 导入 2 部新增短剧（10集 + 20集）与前 6 集真实中/英精准同步字幕
docker exec -i shortverse-pg psql -U vector_user -d vector_db < seed_custom_dramas.sql
docker exec -i shortverse-pg psql -U vector_user -d vector_db < seed_asr_subtitles.sql
docker exec -i shortverse-pg psql -U vector_user -d vector_db < seed_en_subtitles.sql

# 3. 清理 Redis 热门列表缓存，立刻生效
docker exec -i shortverse-redis redis-cli DEL sv:drama:list:hot
```

> 若未配置对象存储、仅想演示《这次，婚约不让了》第 1 集，可单独上传该集视频：
> `scp frontend/public/videos/drama-10/ep01.mp4 <用户>@<服务器IP>:/opt/shortverse/deploy/dist/videos/drama-10/ep01.mp4`

---

## 五、手机 4G/5G 真机验收清单

确保云服务器安全组已放行 **80 端口**，手机切流量访问 `http://<服务器IP>`：

- [ ] 首页：分类筛选、AI 语义搜剧（展示推荐理由气泡）、每日签到领 Coin、继续观看卡片正常
- [ ] 播放页：`<video playsInline>` 竖屏正常播放、倍速切换（1x/1.25x/1.5x）、自动连播下一集
- [ ] 付费解锁：一键游客体验 → 解锁付费集 → 金币扣减正确、刷新页面仍为已解锁
- [ ] AI 本地化工坊：SSE **逐字打字机**流畅输出（非卡住后整段弹出）→ 点击「载入字幕」→ 播放器实时显示外语字幕
- [ ] 个人中心：金币余额、观看历史、已解锁列表点击可续播
- [ ] 内存体检：`free -h && docker stats --no-stream` 总内存占用低于 1.8 GB

---

## 六、常用线上排查命令

```bash
# 查看后端启动与报错日志
docker logs -f --tail 100 shortverse-backend

# 查看 Nginx 代理日志
docker logs -f --tail 100 shortverse-nginx

# 仅更新 jar 或 dist 后快速重启
docker compose restart backend nginx

# 查看内存与容器资源占用
free -h && docker stats --no-stream
```
