# Tasker 本地开发指南

初始化新的本地数据库时，运行一次 `npm run db:init`。该命令只会操作本地 D1。
对于已有数据库，只应用 `migrations/` 中尚未执行的 SQL 迁移；
`schema.sql` 不会升级已有数据表。对于已按当前结构初始化的数据库，不要重复执行迁移。

在此目录的两个终端中分别运行 `npm run dev:api` 和 `npm run dev`。
打开 Vite 提供的地址（通常为 http://localhost:5173）。Vite 会将 `/api` 请求转发至
127.0.0.1:8788 上的本地 Pages Functions 服务。导入和保存笔记需要同时运行这两个服务。
此开发流程无需构建前端。

运行 `npm test`、`npm run lint` 和 `npm run build` 来检查更改。

### 检查计划功能更改

以下命令已在 Node 26.13 下验证。构建过程会对 React 应用和 Pages Functions 进行类型检查。在此目录运行以下命令，可执行桌面浏览器和触屏浏览器测试：

```bash
npm ci
npx playwright install chromium
npm test
npm run lint
npm run test:browser
```

浏览器测试命令会构建生产包，并在可用的本地回环端口启动 Pages 服务。它会在系统临时目录中创建并清理专用 D1 数据库。测试覆盖保存失败、重试与撤销、过期编辑、笔记库恢复、键盘导航、触屏布局、重复规则和本地时钟。

### 升级计划数据库

对于已经应用到 0005 版本结构的数据库，执行一次 0006 迁移。升级线上实例前，请先在副本上演练并导出数据库备份。升级完成后，使用新版应用。

```bash
npx wrangler d1 execute tasker-db --local --file=./migrations/0006_planner_integrity.sql
npx wrangler d1 execute tasker-db --local --command="PRAGMA foreign_key_check"
```

通过 `npm run db:init` 初始化的新安装已包含所需数据表。迁移 0006 会保留任务和笔记 ID、标签关联、重复任务父项以及完成时间。旧版安装可能保留指向已删除对象的引用。升级过程会将原始引用记录到 `migration_0006_unresolved`，并确保现存记录仍可使用。整理旧数据时请检查该表。

导入的 Markdown 文件会显示在笔记库中。历史混合导入的条目会保留原有计划记录，并等待归类。打开条目后选择“保留为任务”或“保留为笔记”。“从笔记创建任务”会新建一个链接回源文件的计划任务。删除文件夹时，其中的文件会移至“未归档笔记”。

发布前可进行以下基本检查：创建并撤销一个任务、完成一项重复任务、导入两个 Markdown 文件，并在笔记未保存时离开页面。发布前确认任务 ID 未变、下一项任务日期正确、笔记库文件数量正确且草稿可以恢复。

### 升级 Obsidian 路径键

对于缺少 `tasks.source_path_key` 的数据库，请应用修正版
`migrations/0004_obsidian_path_key.sql`。迁移会保留现有笔记（包括重复项），并将派生键留空，以便 API 导入时进行 Unicode 感知匹配。重复笔记仍可通过 ID 查看和编辑；导入时会复用最早匹配的笔记，而不会再创建副本。

如果已应用 0004 的旧版本（或已添加列但未能创建唯一索引），只需执行修复迁移：

```bash
npx wrangler d1 execute tasker-db --local --file=./migrations/0005_repair_obsidian_path_keys.sql
```

该迁移只会重置派生键，并在缺少索引时创建索引；不会删除或合并笔记、修改路径或内容，可以安全重复执行。生产环境部署新版 API 前，使用 `--remote` 执行相同修复。迁移和部署期间请暂停导入操作。如果数据库中已存在该列，不要重新执行 0004。

后端回归测试使用 Node 内置 SQLite 模块（Node 22.13 或更高版本）。

## 原始 Vite 模板说明

此模板提供了在 Vite 中运行 React 的基础配置，包含 HMR 和部分 ESLint 规则。

目前提供两个官方插件：

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React 编译器

此模板未启用 React 编译器，因为它会影响开发和构建性能。如需启用，请参阅[相关文档](https://react.dev/learn/react-compiler/installation)。

## 扩展 ESLint 配置

如果用于开发生产应用，建议更新配置以启用类型感知的 lint 规则：

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
