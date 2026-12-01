# 新生入学引导系统

新生入学引导平台（比赛演示版）。以「入学任务清单 + 三态进度」为核心，打通一条完整闭环：

> 学生用学号登录 → 查看/完成入学任务 → 需审核任务提交后待审核 → 管理端审核确认 → 学生端进度实时同步

## 技术栈

- **Nuxt 3.21.11**：Nitro 内置 server API，前后端同源、无需单独起后端
- **SQLite + Drizzle ORM**（`better-sqlite3` 驱动）
- **Tailwind CSS 3.4**
- **zod**：校验规则前后端共用一份

## 快速开始

```bash
npm install
npm run dev      # 自动迁移 + 重置演示数据 + 启动，访问 http://localhost:3010
```

- 启动入口即登录页：输入学号（演示学号 `20261001` ~ `20261005`）进入学生端。
- 管理端：`/admin`，演示口令 `2468`（可用环境变量 `ADMIN_PIN` 覆盖）。
- `npm run dev` / `npm run start` 启动前都会 **migrate + seed 重置**，即每次重启恢复为干净的初始演示数据（所有任务均为未完成）。

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 重置演示数据并启动开发服务器（`http://localhost:3010`） |
| `npm run demo` | 等价于 `npm run dev` |
| `npm run build` | 生产构建，产物在 `.output` |
| `npm run start` | 生产运行：先迁移 + 重置数据，再启动服务 |
| `npm run db:migrate` | 执行迁移，建表 / 升级数据库 |
| `npm run db:seed` | 清空并重建一套初始演示数据（每次都会重置） |
| `npm run db:generate -- --name xxx` | 修改表结构后生成新的迁移 SQL |

## 功能

### 学生端（学号登录，浏览器会话级）

- **登录与首页**：输入学号进入；首页显示欢迎信息、整体完成率、下一步待完成任务。
- **任务清单 `/tasks`**：按「到校前 / 报到日 / 入学第一周 / 学期内」分组；显示状态徽标与截止日期，过期未完成的任务标红「已逾期」。
- **任务详情 `/tasks/[id]`**：查看截止时间、是否需审核；普通任务「标记完成」直接完成，需审核任务提交后进入「待审核」。
- **我的档案 `/profile`、入学指南 `/guide`**：查看个人信息与引导说明。

### 管理端（口令登录，`/admin`）

- **概览**：学生总数、待审核、整体完成率、逾期任务四项统计；「学生总数」「待审核」卡片可点击直达学生进度（待审核卡片自动筛选）。
- **学生进度 `/admin/students`**：列表展示完成度、待审核数、逾期数；支持学院筛选、「只看待审核」；支持批量导入（CSV 粘贴/上传，含可下载模板与示例）。
- **学生详情 `/admin/students/[studentNo]`**：学生资料 + 各任务状态；对待审核任务点「确认」完成审核。
- **任务管理 `/admin/tasks`**：新增 / 编辑 / 删除任务；截止日期使用日期选择器，格式校验 `YYYY-MM-DD`。

## 目录结构

```
├─ app.vue                       # 全局布局；按身份/授权切换导航（未登录仅显示「管理端」）
├─ pages/
│  ├─ index.vue                  # 登录 + 学生首页
│  ├─ tasks/index.vue            # 任务清单
│  ├─ tasks/[id].vue             # 任务详情
│  ├─ profile.vue / guide.vue    # 我的档案 / 入学指南
│  └─ admin/
│     ├─ index.vue               # 管理概览（统计卡片）
│     ├─ students/index.vue      # 学生进度（筛选 / 批量导入 / 逾期）
│     ├─ students/[studentNo].vue# 学生详情与审核
│     └─ tasks/index.vue         # 任务管理（增删改）
├─ components/                   # TaskStatusBadge / StudentImportPanel
├─ composables/                  # useStudentSession / useStudentData / useAdminSession
├─ shared/
│  ├─ schema.ts                  # zod 校验 + 共享类型
│  ├─ csv.ts                     # CSV 解析 + 导入模板
│  └─ date.ts                    # 截止日期 / 逾期判断
├─ server/
│  ├─ api/admin/{verify,students,students/[studentNo],students/import,tasks,tasks/[id]}
│  ├─ api/{students/[studentNo],student-tasks/[id],health}
│  ├─ database/{schema.ts,client.ts,migrate.mjs,seed.ts}
│  └─ utils/auth.ts              # 管理口令校验
├─ drizzle/                      # 迁移 SQL
└─ data/app.db                   # 本地 SQLite（已 gitignore）
```

## API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/api/admin/verify` | 校验管理口令，body `{ pin }` |
| `GET` | `/api/admin/students` | 学生进度列表（含完成度、待审核、逾期）；需 `x-admin-pin` |
| `GET` | `/api/admin/students/:studentNo` | 学生资料 + 任务状态；需 `x-admin-pin` |
| `POST` | `/api/admin/students/import` | 批量导入学生，body `{ students: [...] }`；需 `x-admin-pin` |
| `GET` | `/api/admin/tasks` | 任务列表；需 `x-admin-pin` |
| `POST` | `/api/admin/tasks` | 新增任务；需 `x-admin-pin` |
| `PATCH` / `DELETE` | `/api/admin/tasks/:id` | 修改 / 删除任务；需 `x-admin-pin` |
| `GET` | `/api/students/:studentNo` | 学生端登录/数据（学生 + 任务进度） |
| `PATCH` | `/api/student-tasks/:id` | 学生提交完成（`complete`）/ 管理端审核（`confirm`） |
| `GET` | `/api/health` | 数据库连通性探针 |

## 数据库

- `students`：学号、姓名、学院、专业、手机号、宿舍、辅导员。
- `tasks`：标题、说明、阶段、截止日期、链接、是否需审核、排序。
- `student_tasks`：学生与任务的状态记录（`pending` / `submitted` / `confirmed`）。
- 旧 `checkins` 表保留但已无界面与接口使用。
- 连接串由 `DATABASE_URL` 控制，默认 `file:./data/app.db`。

## 环境变量

| 变量 | 说明 |
| --- | --- |
| `DATABASE_URL` | SQLite 连接串，如 `file:./data/app.db`（本地）、`file:/data/app.db`（Railway 持久卷） |
| `ADMIN_PIN` | 管理端口令，默认 `2468` |

## 部署

### Railway（推荐）

1. 代码推送到 Git 仓库，在 Railway 新建项目并连接仓库。
2. 添加 **Volume**，挂载路径设为 `/data`（SQLite 文件必须落在持久卷，否则重启丢数据）。
3. 配置环境变量：`DATABASE_URL=file:/data/app.db`、`ADMIN_PIN=你的口令`。
4. 部署自动执行 `npm run build` → `npm run start`，健康检查命中 `/api/health`。

### 自有服务器 / Docker

```bash
npm ci
npm run build
DATABASE_URL=file:./data/app.db ADMIN_PIN=你的口令 npm run start
```

## 演示提示

- 演示数据：5 名学生（`20261001`~`20261005`）、8 个任务（其中「完成报到确认」需审核），初始全部未完成。
- 每次启动自动重置为干净演示数据；如需保留某次操作数据，可临时直接用 `nuxt dev --port 3010` 启动跳过 seed。