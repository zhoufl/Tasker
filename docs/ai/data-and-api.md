# 数据模型与接口契约

## 数据表

权威的新库定义：`tasker-web/schema.sql`；已有数据库升级看 `tasker-web/migrations/`。不要用基线 schema 替代升级迁移。

| 表 | 用途与重要约束 |
| --- | --- |
| `sections` | 分类/笔记库容器；`slug` 唯一，`is_vault` 标记笔记库，`create_key` 支持创建幂等。 |
| `tasks` | 任务、笔记和历史 review 共用；`kind` 为 `task/note/review`，含计划字段、重复字段、源路径、关联、`revision`、软删除和变更 token。 |
| `tags`, `task_tags` | 标签及任务关联，关联对为复合主键并带外键。 |
| `task_changes` | 撤销收据：保存目标任务、变更前 JSON、生成的重复子任务和撤销尝试状态。 |
| `migration_0006_unresolved` | 迁移 0006 留存旧库无法解析的 section/parent/tag 引用，供人工清理。 |

关键字段约束：日期为 `YYYY-MM-DD`；时间为 `HH:mm`；优先级 `low/normal/high/urgent`；状态 `pending/in_progress/done/cancelled/postponed`；类型 `task/event/time_block`；时段 `morning/afternoon/night`；重复周期 `daily/weekly/monthly`。`time_block` 必须有开始和结束时间且结束晚于开始。`postponed` 必须设置未来日期。`due_date` 与 `date` 在写入中保持镜像语义。

## 类型定义位置

- 前端记录和输入：`tasker-web/src/features/tasks/types.ts`（`Task`、`TaskInput`、状态/类型联合）。
- 后端规范化和校验：`tasker-web/functions/_shared/taskModel.ts`、`validation.ts`。
- D1 绑定类型：`tasker-web/functions/_shared/db.ts`。
- 前后端共享计划规则：`tasker-web/shared/planner.ts`。
- 表及索引：`tasker-web/schema.sql`；升级顺序：`migrations/0001_core_planner.sql` 至 `0006_planner_integrity.sql`。

## API 通用约定

- 路由处理器位于 `tasker-web/functions/api/`，前端请求经 `src/lib/api.ts`。
- 成功响应：`{ "data": <payload> }`。错误响应：`{ "error": "..." }`，HTTP status 表达错误类别；部分冲突使用 409、未找到使用 404。
- JSON 请求。客户端自动附带 `Content-Type: application/json` 与 `X-Tasker-Time-Zone`（浏览器 IANA 时区）。后端 `requestDay()` 接受该头或 `timeZone` 查询参数；无效时区会报错，缺省为 UTC。
- 日期、时间、枚举与 ID 均由 `_shared/validation.ts` 等入口校验；保持 SQL 参数绑定，不要拼接用户值到 SQL。
- 有修改的 API 按需返回 `undoToken`。任务更新/删除应携带已读 `revision`（请求字段 `expectedRevision`）；并发变更返回 409。创建任务可用 `Idempotency-Key`，分类创建使用 body 的 `requestKey`。

## 路由目录

| 方法 | 路径 | 契约概要 |
| --- | --- | --- |
| GET, POST | `/api/tasks` | 列表/创建。筛选包括 `sectionId`, `status`, `priority`, `date`, `from`, `to`, `inbox`, `unscheduled`, `includeDone`, `kind=planner\|vault`, `summary`, `q`。创建通过 `Idempotency-Key` 幂等。 |
| POST | `/api/tasks/import` | multipart/form-data 的 `file` 字段上传 CSV、XLSX 或 XLS；需要 `Idempotency-Key`。首个工作表/首行表头作为数据源，支持 title（必需）及 date、start_time、end_time、notes、priority、status、type、is_all_day、section_id 列，也支持常用中文列名。最多 5 MB、500 条；响应逐行返回 id/undoToken 或错误，不回滚其他成功行。 |
| GET, PATCH, DELETE | `/api/tasks/:id` | 读取/修改/软删除任务。PATCH 输入包含编辑字段及 `expectedRevision`；写操作可能返回撤销 token。 |
| PATCH | `/api/tasks/:id/toggle` | 切换完成状态；检查修订版本并可能生成重复任务后续项。 |
| POST | `/api/undo/:token` | 撤销对应变更；收据缺失 404，若当前记录/后续项已变化则 409。 |
| GET, POST | `/api/sections` | 列出分类计数/创建分类；创建可带 `requestKey`。 |
| PATCH, DELETE | `/api/sections/:id` | 更新或删除分类。删除分类时任务的 section 外键按 schema 置空。 |
| GET | `/api/stats/overview?days=180` | 汇总热力图、分类及总计；`days` 合法范围 1–365，非法值回退 180。 |
| GET | `/api/dashboard/today` | Dashboard 今日数据（路由在 `functions/api/dashboard/today.ts`）。 |

任务列表成功结果为数组（由 `data` 包裹）。`summary=true` 返回截短 notes 和 `truncated` 标记；详情/完整查询才适合编辑。筛选与排序细节以 `functions/api/tasks/index.ts` 为准。

批量导入调用方以 `FormData` 上传，不要手动设置 multipart 的 `Content-Type`（需由运行时填写 boundary）。Web 界面入口位于「日历」页筛选栏下方。每个数据行沿用任务创建校验，并由批次幂等键加原始行号构造行级 `create_key`；重传同一批次可安全重试。返回 `imported`、`failed` 和按原始行号排列的 `results`；部分失败时成功记录保留。Excel 读取首个工作表，表头和值采用任务 API 约定的字段名及枚举值。

## 修改接口/模型时

同时核对前端类型、后端校验/写入、响应使用方、测试、`schema.sql` 及必要迁移。更新本文件与 `architecture.md`；如涉及环境或升级风险，再更新 `gotchas.md`。
