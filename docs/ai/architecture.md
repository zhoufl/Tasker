# 系统架构与模块地图

## 关键目录

```text
tasker-web/
├── src/
│   ├── app/                 # 根应用装配、导航与 URL 路由
│   ├── features/            # tasks、sections、stats、notebooks、import 等领域代码
│   ├── views/               # 顶层页面视图
│   ├── components/          # 跨视图 UI 组件
│   ├── lib/                 # API 请求、日期、资源加载等基础设施
│   └── styles/              # 全局设计 token 和布局/组件样式
├── functions/
│   ├── api/                 # Cloudflare Pages API 路由
│   └── _shared/             # D1、HTTP、校验、任务写入、计划和笔记路径逻辑
├── shared/                  # 前后端共用的计划逻辑/类型辅助
├── migrations/              # 有序的既有数据库升级脚本 0001–0006
├── tests/                   # Node 单元/接口测试及 Playwright 浏览器测试
├── schema.sql               # 新库基线结构与初始分类
├── vite.config.ts           # React 插件与本地 /api 代理
└── wrangler.toml            # Pages 输出目录及 D1 绑定（当前被 gitignore 忽略）
```

入口：`src/main.tsx` 挂载 `src/App.tsx`；`src/App.tsx` 转出到 `src/app/App.tsx`。Vite 构建到 `dist/`，Pages Functions 从 `functions/api/` 映射 `/api/*` 路由。

## 请求与数据流

```mermaid
flowchart LR
  V[Views / Components] --> F[features API clients]
  F --> H[src/lib/api.ts]
  H -->|JSON + timezone header| R[Pages Functions: functions/api]
  R --> S[functions/_shared validation and domain writes]
  S --> D[(Cloudflare D1: DB)]
  D --> S -->|{ data: ... } or { error: ... }| H
  H --> F --> V
  I[Markdown / ZIP import] --> N[features/notebooks + features/import]
  N -->|sections and note/task APIs| H
  U[CSV / Excel upload] -->|multipart/form-data| R
```

开发时 Vite 将 `/api` 代理到 `http://127.0.0.1:8788`（`vite.config.ts`）；Pages Functions 服务由 `npm run dev:api` 启动。笔记导入通过浏览器处理 Markdown/ZIP，再调用 API 持久化；日程 CSV/Excel 通过 `/api/tasks/import` 在 Pages Function 中解析并逐行复用任务创建契约。

主要 API 域：任务（列表/增改删/切换/撤销）、分类、统计、Dashboard 今日数据。统计使用 D1 查询并按请求时区汇总完成时间。

通知设置位于「系统 → 通知设置」，保存在当前浏览器 localStorage。每日任务提醒在当天首次打开应用、任务数据加载完成时触发一次；可显示浏览器系统通知，或向用户配置的飞书自定义机器人 Webhook 提交文本消息。飞书 Webhook 不上传至后端。Pages 当前没有 Cron Trigger，因此浏览器关闭时不会准点推送；如需离线定时通知，应另行部署定时 Worker/服务，并在服务端安全保存凭据。

## 需保留的设计约束

- **D1 写入保护：** `functions/_shared/taskWrites.ts` 将写操作和 `task_changes` 撤销快照配合处理。任务版本号用于乐观并发；更新过的记录或重复任务后续项变化时撤销返回冲突，避免抹掉较新更改。
- **重复任务：** 完成重复任务时在同一 D1 batch 中创建下一项，并记录父项/触发项关联。周重复日使用 JS 星期值（周日 `0`）；月重复使用 `anchor_day` 处理月底截断。勿以简单日期加法替换。
- **计划/笔记共用记录表：** `tasks.kind` 区分 `task`、`note`、`review`。笔记源路径及规范化键用于导入去重；笔记创建的任务可用 `linked_note_id` 关联源笔记。
- **软删除及迁移兼容：** `deleted`、`revision`、关系字段及部分唯一索引共同维持历史记录/撤销语义。迁移 0006 重建表以统一外键约束并保存无法解析的旧引用。
- **摘要查询：** `taskColumns(summary)` 限制笔记正文预览到 140 字符；搜索命中时 API 可返回命中附近片段。不要将摘要误认为完整记录。
- **模块边界：** 视图通过领域 API 客户端操作数据；后端路由负责 HTTP，领域写逻辑放共享模块；跨端纯逻辑放 `shared/`。

## 配置与运行时

- `tasker-web/package.json` 定义 Vite、TypeScript、ESLint、Node 测试、Playwright 和 Wrangler 命令。
- `tasker-web/wrangler.toml` 定义 Pages 构建目录 `dist`、compatibility date `2024-11-01` 和 D1 绑定 `DB`。文件当前在 gitignore 中，具体数据库 ID 属于部署环境配置。
- 根 `Dockerfile` 使用 `node:22-bookworm-slim` 构建并运行 `wrangler pages dev`；根 `compose.yaml` 将容器 8788 映射为宿主机 28788，并挂载环境专属 D1 持久化目录。
