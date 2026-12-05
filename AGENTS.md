# Tasker AI 行动总纲

## 项目定位与技术栈

Tasker 是个人任务、日程和 Markdown 笔记管理 Web 应用；源码在 `tasker-web/`。前端为 React 19 + TypeScript + Vite，后端为 Cloudflare Pages Functions，数据存储为 D1，样式为 CSS。

## 命令

从 `tasker-web/` 目录运行：

| 目的 | 命令 |
| --- | --- |
| 安装依赖 | `npm ci` |
| lint | `npm run lint` |
| 类型检查与生产构建 | `npm run build` |
| Node 测试 | `npm test` |
| 浏览器测试（先构建） | `npm run test:browser` |
| 本地新库初始化 | `npm run db:init`（仅新本地库） |
| 启动 Pages Functions | `npm run dev:api` |
| 启动 Vite | `npm run dev` |
| 启动完整 Pages 预览 | `npx wrangler pages dev dist`（先 `npm run build`） |

本地 Vite 开发需同时启动 `dev:api` 与 `dev`；`/api` 代理至 `127.0.0.1:8788`。已有数据库只应用缺失迁移，不要用 `schema.sql` 覆盖升级。

## 约定与红线

- 以当前代码、测试和迁移为事实依据；README 中若有差异，核对实现后再修改文档。
- 前端按领域放入 `src/features/<domain>/`；页面放 `src/views/`；API 路由放 `functions/api/`；后端共享逻辑放 `functions/_shared/`；前后端共享逻辑放 `shared/`。
- API 成功响应 `{ data: ... }`、错误响应 `{ error: string }`。沿用 `functions/_shared/http.ts` 与 `src/lib/api.ts`；保留输入校验和 HTTP 状态码语义。
- 修改任务需遵循 `revision` 乐观并发、`Idempotency-Key` 创建幂等及 `undoToken` 撤销契约；有冲突时不可覆盖较新的用户数据。
- 数据库变更须新增/调整有序 `migrations/`，同步维护 `schema.sql`（新库基线）及本文档；先确认迁移兼容与数据保留要求。不要把 `schema.sql` 当成已有库升级脚本。
- 不要手工编辑 `package-lock.json`；通过 npm 命令更新依赖。不要提交密钥、`.dev.vars`、`.env`、`.wrangler` 状态、真实任务/笔记数据或本地数据库。
- `tasker-web/wrangler.toml` 当前被忽略且含环境专属 D1 配置；不要擅自覆盖或把本机/账户值复制进通用文档。Docker Compose 的宿主机数据卷路径也是部署环境专属值。
- 不要删除或重写迁移历史来简化升级。不要未经核实更改记录 ID、笔记源路径身份键、重复任务父子关系或撤销保护逻辑。
- 日期按请求时区处理，后端读取 `X-Tasker-Time-Zone`；无效时区会报错。保留现有 ISO 日期和 `HH:mm` 校验。

## 文档索引

- 系统边界、数据流、设计约束：[`docs/ai/architecture.md`](docs/ai/architecture.md)
- 表结构、类型、接口契约、迁移：[`docs/ai/data-and-api.md`](docs/ai/data-and-api.md)
- 环境启动、迁移及排错：[`docs/ai/gotchas.md`](docs/ai/gotchas.md)

按任务读取对应文档；涉及跨层改动时一并阅读以上三份。后续每次修改数据结构、新增接口或调整目录，都必须同步更新 `docs/ai/` 下对应文档。
