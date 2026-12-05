![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL--3.0-blue.svg)
![Built with React](https://img.shields.io/badge/React-19-38BDF8)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-F38020)
[![Live Preview](https://img.shields.io/badge/Live%20Preview-Try%20Tasker-38BDF8?style=flat&logo=cloudflare&logoColor=white)](https://danielalves.xyz/tasker)

# Tasker

Tasker 是一款开源的个人效率与日程管理 Web 应用，可在一个私密面板中整理任务、分类、每日计划、日历和效率统计。

它是一款轻量级待办应用，集任务管理、每日计划、日历摘要、快速收集箱、未排期任务、重复任务和 GitHub 风格的效率热力图于一体。

> 应用源码位于 [`tasker-web/`](./tasker-web) 目录。

## 应用预览

### 主面板
<img width="2534" height="1281" alt="image" src="https://github.com/user-attachments/assets/02e39e47-1376-4fd1-a976-e082fe7c8b85" />

### 快速添加任务
<img width="549" height="360" alt="image" src="https://github.com/user-attachments/assets/4c942c5e-98ae-4fca-8231-2a31d38c6b02" />

### 可自定义快捷键
<img width="1330" height="767" alt="image" src="https://github.com/user-attachments/assets/d25f39c9-f21b-4bdb-afec-2cd5452a5d0b" />

## Markdown 笔记导入
<img width="1279" height="783" alt="image" src="https://github.com/user-attachments/assets/2c909a99-656d-4cff-859d-a40262d1ea5f" />

---
## 在线预览

Tasker 在线预览：

**[打开 Tasker](https://danielalves.xyz/tasker)**

无需本地部署，即可在浏览器中体验应用界面、效率面板、任务管理和计划流程。

在线预览用于了解应用功能和使用体验。若要私密且长期使用，请参照下文进行自托管和部署。

---

## 目录

- [项目概览](#overview)
- [当前功能](#current-features)
- [应用视图](#application-views)
- [技术栈](#tech-stack)
- [项目结构](#project-structure)
- [数据模型](#data-model)
- [API 概览](#api-overview)
- [键盘快捷键](#keyboard-shortcuts)
- [本地配置](#local-setup)
- [数据库配置](#database-setup)
- [本地运行](#running-locally)
- [部署](#deployment)
- [隐私与安全](#privacy-and-security)
- [开发流程](#development-workflow)
- [故障排查](#troubleshooting)
- [路线图](#roadmap)

---

<a id="overview"></a>
## 项目概览

Tasker 的设计目标很简单：任务应当便于快速记录，也应当方便之后按日期、分类、优先级和工作流程整理。

目前支持：

- 使用分类整理生活领域或项目；
- 为任务设置日期、时间、优先级和状态；
- 通过时间段安排工作时段；
- 使用收集箱快速记录事项；
- 将暂时没有日期的任务放入未排期列表；
- 通过“今日”和“规划今日”视图安排每日计划；
- 查看近期和逾期任务；
- 设置重复任务并自动生成下一项；
- 查看效率统计和 GitHub 风格热力图；
- 使用快捷键快速导航和操作。

Tasker 面向私有部署。源码可以公开，而部署后的应用可通过 Cloudflare Access 或其他身份验证方式进行保护。

---

<a id="current-features"></a>
## 当前功能

### 任务管理

- 创建、更新、删除并完成任务。
- 重新打开已完成的任务。
- 将任务分配到分类。
- 为任务添加备注。
- 设置可选日期。
- 设置可选的开始和结束时间。
- 设置可选时长。
- 创建全天任务。
- 按一天中的时段分类：上午、下午或晚上。
- 使用任务类型：`task`、`event` 和 `time_block`。
- 使用优先级：`low`、`normal`、`high` 和 `urgent`。
- 使用状态：`pending`、`in_progress`、`done`、`cancelled` 和 `postponed`。

### 分类

- 创建分类并设置名称、slug、颜色、图标和描述。
- 更新分类信息。
- 安全删除分类。
- 删除分类时不会删除其中的任务；这些任务会移回未分配状态。
- 分类会显示待处理任务数量和笔记库条目数量。

### 计划视图

- 总览。
- 今日指挥台。
- 规划今日。
- 日程列表。
- 日历。
- 未来 7 天。
- 已逾期。
- 收集箱。
- 未排期。
- 分类。
- 专注计时。
- Markdown 笔记库和 Obsidian 导入。
- 快捷键。

### 统计

- 根据已完成任务生成效率热力图。
- 今日已完成任务数。
- 近 7 天已完成任务数。
- 待办任务总数。
- 当前连续完成天数。
- 各分类已完成和待办数量。

### 重复任务

Tasker 支持以下基础重复周期：

- 每日；
- 每周；
- 每月。

完成重复任务后，后端会自动创建下一项待办；若设置了截止日期，则只会在截止日期前生成。

---

<a id="application-views"></a>
## 应用视图

前端导航分为四组：每日、计划、整理和系统。

### 总览

主入口页面，用于概览效率和任务进度。

面板通常包含任务摘要、效率热力图、分类动态、待办概览和重要流程快捷入口。

### 今日

“今日”视图聚焦当天安排。

可查看今日待办、标记任务完成，并快速进入每日计划。

### 规划今日

“规划今日”用于安排当天要处理的任务。

可将未定时任务分配到上午、下午或晚上，而无需设置具体时间。将定时任务移至其他时段时，可重新选择时间，也可保留预计时长并改为非定时任务。延期任务会在所选本地日期重新出现在计划中。

### 日程列表

日程列表按日期顺序分组显示任务。

它以易读的列表代替完整日历网格，方便查看接下来的安排。

### 日历

日历视图以更直观的方式汇总已安排的任务和事件。

任务会按日期和分类颜色显示。

### 未来 7 天

近期视图显示未来一周的任务，便于安排近期计划。

### 已逾期

逾期视图集中显示原定日期已过的任务。

### 收集箱

收集箱用于快速记录。

尚未整理的任务可先放入收集箱。新建时通常无需指定分类或最终日期。

### 未排期

未排期视图包含尚未设置日期的任务。

适合暂存重要但还不属于某个具体日期的事项。

### 分类

“分类”视图用于管理应用中的任务分类。

默认分类示例：

- 大学；
- 网络安全；
- 健身；
- 个人；
- 工作；
- 项目；
- 交换留学；
- 健康；
- 财务。

### 快捷键

快捷键视图用于查看和管理键盘快捷键。设置保存在浏览器本地的 `localStorage` 中。

## Markdown 笔记导入

可导入 Markdown 文件或包含笔记库的 ZIP 压缩包。中断的导入可在同一文件夹中继续。编辑器会为当前标签页保留草稿，并在离开前询问是否保存。使用“从笔记创建任务”可创建关联源文件的计划任务。

---

<a id="tech-stack"></a>
## 技术栈

Tasker 使用以下技术构建：

- **React**：构建用户界面；
- **TypeScript**：提供类型安全；
- **Vite**：用于开发和构建；
- **Cloudflare Pages Functions**：提供后端 API 路由；
- **Cloudflare D1**：作为数据库；
- **Wrangler**：用于本地 Cloudflare 工具和部署；
- **CSS 模块/样式文件**：实现自定义深色设计系统。

应用刻意保持轻量，部署到 Cloudflare Pages 后无需传统的常驻 Node.js 服务器。

---

<a id="project-structure"></a>
## 项目结构

```txt
.
├── README.md
└── tasker-web/
    ├── functions/
    │   ├── _shared/
    │   │   ├── db.ts
    │   │   ├── http.ts
    │   │   └── validation.ts
    │   └── api/
    │       ├── sections/
    │       ├── stats/
    │       └── tasks/
    ├── migrations/
    ├── public/
    ├── src/
    │   ├── app/
    │   ├── components/
    │   ├── features/
    │   ├── lib/
    │   ├── styles/
    │   └── views/
    ├── schema.sql
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    └── wrangler.toml
```

### 重要目录

#### `tasker-web/functions/`

包含 Cloudflare Pages Functions。

这些文件构成后端 API 层，负责接收前端 HTTP 请求、验证输入、查询 D1 并返回 JSON 响应。

#### `tasker-web/functions/_shared/`

后端共享工具：

- `db.ts`：D1 和请求上下文类型。
- `http.ts`：响应和请求解析辅助函数。
- `validation.ts`：输入验证和标准化辅助函数。

#### `tasker-web/functions/api/`

API 路由处理程序。

当前 API 包含以下模块：

- `sections`：分类的增删改查；
- `tasks`：任务列表、创建、更新、删除和状态切换；
- `stats`：效率统计和热力图数据。

#### `tasker-web/src/app/`

应用入口和导航定义。

`App.tsx` 负责：

- 当前视图状态；
- 从 API 加载数据；
- 更新任务和分类；
- 全局键盘快捷键；
- 撤销记录；
- 快速添加对话框；
- 重复规则对话框；
- 搜索对话框；
- 快捷键浮层。

#### `tasker-web/src/features/`

各领域的前端逻辑。

Examples:

- `tasks`：任务 API 客户端和类型；
- `sections`：分类 API 客户端和类型；
- `stats`：统计 API 客户端和类型；
- `shortcuts.ts`：快捷键定义、默认值和本地存储辅助函数。

#### `tasker-web/src/views/`

由应用框架渲染的顶层视图。

Examples:

- `DashboardView.tsx`；
- `TodayView.tsx`；
- `PlanMyDayView.tsx`；
- `StackedPlannerView.tsx`；
- `CalendarView.tsx`；
- `InboxView.tsx`；
- `UnscheduledView.tsx`；
- `SectionsView.tsx`；
- `ShortcutsView.tsx`。

#### `tasker-web/src/styles/`

全局 CSS 文件。

设计系统采用深色效率面板风格，并通过 CSS 变量定义背景、卡片、边框、字体、状态色和热力图颜色。

---

<a id="data-model"></a>
## 数据模型

当前数据库结构定义于 [`tasker-web/schema.sql`](./tasker-web/schema.sql)。

### `sections`

存储用于组织任务的分类。

| 列 | 说明 |
| --- | --- |
| `id` | 主键。 |
| `name` | 易读的分类名称。 |
| `slug` | 根据名称生成的唯一 URL 安全标识。 |
| `color` | 界面使用的分类颜色。 |
| `icon` | 可选图标标识。 |
| `description` | 可选描述。 |
| `created_at` | 创建时间。 |
| `updated_at` | 最后更新时间。 |

### `tasks`

存储计划任务、事件、时间段和笔记库条目。

| 列 | 说明 |
| --- | --- |
| `id` | 主键。 |
| `title` | 必填任务标题。 |
| `notes` | 可选 Markdown 正文。 |
| `kind` | 计划任务、笔记库笔记或待审核的历史条目。 |
| `revision` | 用于检测更新冲突的版本号。 |
| `linked_note_id` | 笔记库中创建的任务所关联的源笔记。 |
| `section_id` | 可选分类引用。 |
| `date` | 可选计划日期。 |
| `due_date` | 镜像计划日期，以保持兼容并支持查询。 |
| `start_time` | 可选开始时间。 |
| `end_time` | 可选结束时间。 |
| `duration_minutes` | 可选或计算得出的时长。 |
| `priority` | `low`, `normal`, `high` or `urgent`. |
| `status` | `pending`, `in_progress`, `done`, `cancelled` or `postponed`. |
| `type` | `task`, `event` or `time_block`. |
| `is_all_day` | 是否按全天任务处理。 |
| `day_period` | `morning`、`afternoon` 或 `night`。 |
| `recurrence_rule` | 预留的重复规则字段。 |
| `recurrence_type` | `daily`、`weekly` 或 `monthly`。 |
| `recurrence_interval` | 重复间隔。 |
| `recurrence_days` | 每周重复的星期几，其中周日用 0 表示。 |
| `recurrence_until` | 可选重复截止日期。 |
| `parent_task_id` | 自动生成的重复任务实例所对应的父任务。 |
| `created_at` | 创建时间。 |
| `updated_at` | 最后更新时间。 |
| `completed_at` | 完成时间。 |

### `tags` and `task_tags`

数据结构中包含标签表，供未来扩展使用。

标签可用于跨分类筛选，例如：

- `study`;
- `urgent-admin`;
- `deep-work`;
- `errand`.

---

<a id="api-overview"></a>
## API 概览

前端通过相对路径 `/api/...` 与后端通信。

所有成功的 API 响应均使用以下 JSON 格式：

```json
{
  "data": {}
}
```

前端辅助模块 `src/lib/api.ts` 会解析 `data` 字段，并在请求失败时抛出错误。

### 任务接口

| 方法 | 路由 | 说明 |
| --- | --- | --- |
| `GET` | `/api/tasks` | 列出任务，支持筛选。 |
| `GET` | `/api/tasks/:id` | 获取完整记录和版本号。 |
| `POST` | `/api/tasks` | 创建任务。使用相同的 `Idempotency-Key` 重试创建请求。 |
| `PATCH` | `/api/tasks/:id` | 更新任务。 |
| `DELETE` | `/api/tasks/:id` | 删除任务。 |
| `PATCH` | `/api/tasks/:id/toggle` | 完成或重新打开任务。 |

条件更新或删除时，请使用显示的版本号设置 `If-Match`。成功修改后可能会返回 `undoToken`，将它发送到 `POST /api/undo/:token` 可恢复之前的状态。版本冲突或重复任务后续项已被更改时，会返回 HTTP 409。

列表请求支持 `kind=planner` 和 `kind=vault`；使用 `summary=true` 获取简短摘要，使用 `q` 进行全文匹配。其他筛选参数包括：

- `sectionId`;
- `status`;
- `priority`;
- `date`;
- `from`;
- `to`;
- `inbox=true`;
- `unscheduled=true`;
- `includeDone=true`.

### 分类接口

| 方法 | 路由 | 说明 |
| --- | --- | --- |
| `GET` | `/api/sections` | 列出分类及其待办数量。 |
| `POST` | `/api/sections` | 创建分类。 |
| `PATCH` | `/api/sections/:id` | 更新分类。 |
| `DELETE` | `/api/sections/:id` | 删除分类并取消任务的分类分配。 |

### 统计接口

| 方法 | 路由 | 说明 |
| --- | --- | --- |
| `GET` | `/api/stats/overview?days=180` | 返回热力图数据、分类统计和汇总。 |

`days` 参数限制在安全范围内。统计接口会计算：

- 每日完成任务数；
- 今日完成任务数；
- 本地日历最近七天的已完成任务数；
- 待办任务总数；
- 当前连续完成天数；
- 任务最多的分类。

---

<a id="keyboard-shortcuts"></a>
## 键盘快捷键

Tasker 提供全局快捷键和任务快捷键。

### 导航

数字键可切换导航项：

| 快捷键 | 操作 |
| --- | --- |
| `1` | 第一个导航项。 |
| `2` | 第二个导航项。 |
| `3` | 第三个导航项。 |
| `...` | 依次切换侧边栏导航项。 |
| `0` | 第十个导航项。 |

### 全局快捷键

| 快捷键 | 操作 |
| --- | --- |
| `?` | 显示全部快捷键。 |
| `Ctrl + Shift + A` | 快速添加任务。 |
| `Ctrl + Shift + P` | 打开“规划今日”。 |
| `Ctrl + K` | 打开搜索。 |
| `Ctrl + R` | 为当前聚焦或悬停的任务设置重复规则。 |
| `Ctrl + Z` | 撤销上一个任务操作。 |
| `V` | 显示或隐藏已完成任务。 |

### 任务快捷键

这些快捷键作用于当前聚焦或鼠标悬停的任务。文本输入框和已打开的对话框保留各自的键盘操作。

| 快捷键 | 操作 |
| --- | --- |
| `Space` | 完成或重新打开悬停任务。 |
| `H` | 将悬停任务移至今天。 |
| `M` | 将悬停任务移至明天。 |
| `Delete` | 删除悬停任务。 |

可在“快捷键”视图中自定义快捷键，设置会保存在浏览器的 `localStorage` 中。

---

<a id="local-setup"></a>
## 本地配置

有关数据库结构升级和一次性 Chromium 测试套件，请参阅[本地开发指南](./tasker-web/README.md)。

### 环境要求

请安装：

- Node.js;
- npm;
- a Cloudflare account if you want to use D1/Pages locally or deploy;
- Wrangler, installed through the project dev dependencies.

项目使用 `tasker-web/package.json` 中定义的 Vite、TypeScript 和 Wrangler。

### 克隆仓库

```bash
git clone https://github.com/Dalvelac/Tasker.git
cd Tasker/tasker-web
```

### 安装依赖

```bash
npm install
```

### 构建项目

```bash
npm run build
```

该命令会先执行 TypeScript 构建检查，再将 Vite 应用构建到 `dist/`。

---

<a id="database-setup"></a>
## 数据库配置

Tasker 使用 Cloudflare D1。

应用需要名为以下名称的 D1 绑定：

```txt
DB
```

当前 Wrangler 配置如下：

```toml
[[d1_databases]]
binding = "DB"
database_name = "tasker-db"
```

### 创建 D1 数据库

如果要部署自己的副本，请创建 D1 数据库：

```bash
npx wrangler login
npx wrangler d1 create tasker-db
```

Wrangler 会返回 `database_id`。请将该值填入 `tasker-web/wrangler.toml`。

### 在本地应用数据库结构

```bash
npx wrangler d1 execute tasker-db --local --file=./schema.sql
```

### 在远程应用数据库结构

```bash
npx wrangler d1 execute tasker-db --remote --file=./schema.sql
```

首次使用生产部署前，请运行远程命令。

---

<a id="running-locally"></a>
## 本地运行

本地开发有两种常用模式。

### 1. Vite 配合本地 API

For a new local database, run `npm run db:init` once from `tasker-web/`.
For an existing database, apply only its missing migrations instead.

在一个终端中启动 API：

```bash
npm run dev:api
```

在另一个终端中启动 Vite：

```bash
npm run dev
```

打开 Vite 地址，通常为 http://localhost:5173。Vite 会将 `/api/...`
转发至 127.0.0.1:8788 上的 Pages Functions 服务。要导入和保存笔记，请保持两个终端运行；前端支持热更新。

### 2. 完整的 Cloudflare Pages 本地模式

先构建前端：

```bash
npm run build
```

然后在本地运行 Pages：

如果 `dev:api` 正在使用 8788 端口，请先停止该服务。

```bash
npx wrangler pages dev dist
```

测试以下内容时，建议使用此本地模式：

- Pages Functions;
- D1 access;
- API routes;
- frontend/backend integration.

如果本地无法使用 D1，请确认：

1. `wrangler.toml` exists in `tasker-web/`;
2. the D1 binding is named `DB`;
3. the local schema has been applied with `wrangler d1 execute --local`.

---

<a id="deployment"></a>
## 部署

部署到 Cloudflare Pages 后，Tasker 无需传统服务器。

如果没有全天候运行的自有服务器，建议使用此方案。

Cloudflare Pages 可托管：

- the static Vite frontend;
- the backend API through Pages Functions;
- the database through Cloudflare D1 bindings.

因此无需维护 VPS、反向代理、SSL 证书、系统服务或常驻 Node.js 进程，即可运行整个应用。

### 使用 Wrangler 直接上传部署

From `tasker-web/`:

```bash
npm run build
npx wrangler pages deploy dist --project-name tasker-web
```

部署完成后，Cloudflare 会提供一个 `*.pages.dev` 地址。

### 添加自定义域名

In Cloudflare:

```txt
Workers & Pages
→ tasker-web
→ Custom domains
→ Add custom domain
```

自定义域名示例：

```txt
tasker.m4cro.dev
```

如果域名托管在 Cloudflare，通常可以自动创建 DNS 记录。

如果需要手动创建，请添加 CNAME 记录：

```txt
Type: CNAME
Name: tasker
Target: tasker-web.pages.dev
Proxy: enabled
TTL: Auto
```

### 更新现有部署

代码更改后运行：

```bash
npm run build
npx wrangler pages deploy dist --project-name tasker-web
```

### 可选：通过 GitHub Actions 部署

如果未使用 Cloudflare 的 GitHub 集成，可通过 GitHub Actions 和 Wrangler 直接上传进行部署。

常见流程如下：

1. push to `main`;
2. install dependencies;
3. run `npm run build`;
4. run `wrangler pages deploy dist` using Cloudflare secrets.

通常需要配置以下 GitHub Actions 密钥：

- `CLOUDFLARE_API_TOKEN`;
- `CLOUDFLARE_ACCOUNT_ID`.

请勿将 Cloudflare API 令牌提交到仓库。

---

<a id="privacy-and-security"></a>
## 隐私与安全

仓库可以公开，但如果部署的应用包含个人任务或日历数据，应当启用访问保护。

### 生产环境保护建议

在部署的应用前启用 Cloudflare Access。

建议配置：

```txt
tasker.m4cro.dev
→ Cloudflare Access
→ allow only your email or identity provider account
→ Tasker app
```

个人私有部署可选择以下任一种方式：

- Cloudflare Access with email OTP allowlisted to your exact email;
- Cloudflare Access with GitHub/Google login;
- Cloudflare Access combined with strong 2FA/passkeys on the identity provider;
- Cloudflare WARP/device posture checks for stricter device-based access.

### 同时保护 Pages 域名

If the app is available at both:

```txt
tasker.m4cro.dev
tasker-web.pages.dev
```

请确保 `*.pages.dev` 域名也受到保护，或在可能时将其禁用。

否则，自定义域名可能受到了保护，而原始 Pages 地址仍可访问。

### 不要提交密钥或隐私数据

请勿提交：

- `.env`;
- `.dev.vars`;
- Cloudflare API tokens;
- session secrets;
- OAuth client secrets;
- production database dumps;
- local SQLite files;
- private notes or real exported task data.

建议在 `.gitignore` 中添加：

```gitignore
node_modules
dist
.env
.dev.vars
.wrangler
*.db
*.sqlite
*.sqlite3
```

Wrangler 配置中的 D1 `database_id` 本身不是密码，但 Cloudflare API 令牌和账户凭据必须保密。

---

<a id="development-workflow"></a>
## 开发流程

本地开发的基本流程：

```bash
cd tasker-web
npm install
npm run build
npx wrangler pages dev dist
```

部署的基本流程：

```bash
cd tasker-web
npm run build
npx wrangler pages deploy dist --project-name tasker-web
```

Git 基本流程：

```bash
git add .
git commit -m "describe your change"
git push origin main
```

---

<a id="design-system"></a>
## 设计系统

Tasker 使用深色效率面板主题。

主要设计变量如下：

| Token | Value |
| --- | --- |
| 背景 | `#0b0f14` |
| 次级背景 | `#111827` |
| 卡片 | `#161e2e` |
| 卡片悬停 | `#1e293b` |
| 边框 | `#2a3441` |
| 主文字 | `#e5e7eb` |
| 次级文字 | `#9ca3af` |
| 强调色 | `#38bdf8` |
| 成功 | `#22c55e` |
| 警告 | `#f59e0b` |
| 危险 | `#ef4444` |
| 紧急 | `#f43f5e` |

字体：

- 主界面使用 `Inter`；
- 技术元数据、日期、时间和统计数据使用 `JetBrains Mono`。

效率热力图使用 GitHub 风格的贡献颜色。

---

<a id="troubleshooting"></a>
## 故障排查

### `npm run build` fails

请检查：

```bash
npm install
npm run lint
npm run build
```

常见原因：

- missing dependencies;
- TypeScript errors;
- incorrect imports;
- files renamed without updating imports.

### 本地 API 请求失败

如果 Vite 模式下 `/api/...` 路由请求失败，请改用 Cloudflare Pages 本地模式：

```bash
npm run build
npx wrangler pages dev dist
```

### 缺少 D1 绑定

请确认：

- `wrangler.toml` is inside `tasker-web/`;
- the binding is named `DB`;
- the database exists in Cloudflare;
- the schema has been applied;
- you are running commands from `tasker-web/`.

### 数据表不存在

应用数据库结构：

```bash
npx wrangler d1 execute tasker-db --local --file=./schema.sql
```

生产环境请运行：

```bash
npx wrangler d1 execute tasker-db --remote --file=./schema.sql
```

### 自定义域名可访问但未启用私有保护

为自定义域名添加 Cloudflare Access 应用。

同时检查原始 Pages 域名：

```txt
tasker-web.pages.dev
```

如果该域名无需身份验证即可访问，也请为其启用保护。

### 部署后看不到更改

Run:

```bash
npm run build
npx wrangler pages deploy dist --project-name tasker-web
```

然后强制刷新浏览器；如有需要，请清除 Cloudflare 或浏览器缓存。

---

<a id="roadmap"></a>
## 路线图

未来可能的改进：

- 在不同日期间拖放任务；
- 更丰富的日历周视图和日视图；
- 支持自定义星期的重复规则；
- 标签界面和基于标签的筛选；
- JSON 导入/导出；
- 重复任务系列管理；
- 提醒和通知；
- 优化移动端体验；
- 在应用中显示 Cloudflare Access 身份；
- GitHub Actions 部署流程；
- 可选的 Google 日历集成；
- ESP32 桌面面板集成；
- AI 辅助计划。

---

## 许可证

AGPL-3.0 开源许可证

---

## 作者

Built by [Daniel Alves](https://github.com/Dalvelac).
