# 常见坑点与排查指南

## 本地前置条件与启动

- 需要 Node.js/npm；项目依赖中包含 Wrangler。根 Dockerfile 固定 Node 22 镜像；`tasker-web/README.md` 记录 Node 22.13+ 的后端测试要求，且本地开发指南注明曾在 Node 26.13 验证完整浏览器测试。
- 在 `tasker-web/` 运行 `npm ci`。Vite 模式需两个终端分别运行 `npm run dev:api` 和 `npm run dev`，Vite 代理 `/api` 至 `127.0.0.1:8788`。
- `npm run dev:api` 使用本地 Pages Functions 服务。要访问 D1，须有有效 `wrangler.toml` 且绑定名为 `DB`，并准备本地 D1 schema。
- 新的本地 D1 库可运行 `npm run db:init`（执行 `schema.sql`）；已有库只执行尚未应用的迁移。`schema.sql` 不负责升级旧表。
- 完整 Pages 本地预览：先 `npm run build`，再 `npx wrangler pages dev dist`。不要与另一服务争用 8788 端口。
- `npm run test:browser` 会先构建并启动测试 Pages 服务；测试使用专用临时 D1 数据库。浏览器测试所需 Chromium 安装方式见 `tasker-web/README.md`。

## D1 与配置

- D1 绑定名固定在当前代码契约中为 `DB`（见 `functions/_shared/db.ts` 和 Wrangler 配置）。绑定缺失常见表现为 API 失败或数据库访问异常。
- 仓库中的 `tasker-web/wrangler.toml` 被忽略，工作区中的配置包含账户特定数据库 ID。不要覆盖个人配置、提交该文件或把 ID 当作所有环境通用值。Docker Compose 中 `/vol1/docker/...` 是宿主机专属持久化路径。
- 远程迁移会修改真实数据库。升级前按 `tasker-web/README.md` 备份并在副本演练；`0006_planner_integrity.sql` 会重建 tasks 表并记录未解析的旧引用。
- Obsidian 路径键修复：迁移 0004 与 0005 不是可互换步骤；已存在 `source_path_key` 时不要重跑 0004。按 README 判断旧库状态，再执行相应修复迁移。

## 业务与边界条件

- **时区：** 客户端发送 `X-Tasker-Time-Zone`。服务端的“今天”、延期判断和统计日界线按该时区计算；请求头/`timeZone` 参数无效会导致 `Invalid time zone`。缺失时后端默认 UTC。
- **任务时间：** 结束时间必须晚于开始时间；两者都设置时 duration 会按时间差推导/更新。`time_block` 必须同时有开始和结束时间。
- **延期状态：** `postponed` 需设定未来返回日；到达该日期后活动查询会将它视为 pending。筛选和查询使用共享 SQL 规则，勿只改 UI 状态显示。
- **重复规则：** 支持日、周、月；周日编码为 `0`，排序按周一到周日规范化；月重复保留 anchor day 并将短月日期截断。完成时自动生成下一项，超出 `recurrence_until` 不生成。
- **并发/撤销：** 更新使用 revision 乐观锁；创建幂等键防重；撤销仅在目标及重复子项仍由同一变更持有时执行。409 表示应刷新后让用户重新操作，不能静默重试覆盖。
- **笔记导入：** 任务与笔记共用 `tasks` 表。源路径身份键按 section 作用域唯一；旧记录可能暂时没有派生 key。导入重复时应通过 note path helper 复用既有笔记，不要用标题去重或直接改路径唯一索引。
- **摘要不是完整记录：** 列表摘要的 notes 截取至 140 字符，搜索摘要可能是命中附近片段。保存前应读完整记录，避免把截断文本写回。
- **错误定位：** `src/lib/api.ts` 会在错误中包含方法、路径、状态码和服务端消息。先检查该消息、D1 绑定/schema，再检查 API 路由与 Vite 代理。

## 代码暂未明确的事项

- 每日任务提醒依赖用户当天打开 Tasker；开关及飞书 Webhook 存在浏览器 localStorage，清除站点数据或换浏览器后需要重新设置。浏览器系统通知需用户授权。当前 Pages Functions 未配置 Cron Trigger，无法在应用关闭期间定时发送。

- `[待确认]` 部署实例是否由 Cloudflare Access 或其他网关强制鉴权。代码中 API 的 `Env` 仅声明 D1，没有应用层用户/会话鉴权；部署保护依赖外部配置。
- `[待确认]` Docker Compose 生产环境的 D1 本地持久化目录是否与实际宿主机挂载一致；当前绝对路径只适用于特定 NAS/主机。
- `[待确认]` 对迁移 `0001` 至 `0005` 的所有历史版本组合，当前仓库没有单一自动迁移 runner；以目标库已应用迁移记录和 `tasker-web/README.md` 的逐版本说明为准。
