---
name: agent-edu-platform
description: 在 Agent EDU Lab 仓库开发、排查或验证课程与项目、双语手册、三端教学工作台、Classic Lab 会话、AI 助教和发布流程时使用。按业务入口定位 React 调用方、Go 路由、权限、数据归属及运行时，选择对应的联调与验收路径。
---

# Agent EDU 平台开发

从仓库根目录执行下列命令。先读 `AGENTS.md` 中对应层级的验收要求，再按任务选择源码路径。以当前分支的注册路由、调用方和测试确认接口契约。

## 定位一条真实调用链

1. 在 `EDU_Frontend/src/App.tsx` 找到页面路由，在 `EDU_Frontend/src/components/` 找到操作入口。教师端和管理端复用内容编辑器时，同时检查两个入口。
2. 在 `EDU_Frontend/src/services/` 查调用参数、响应类型和错误处理。核对 `api.ts` 的认证及语言头。对上传、SSE、WebSocket 分别检查实际建立连接的位置。
3. 在 `EDU_Backend_Go/internal/router/router.go` 确认 HTTP 方法、路由组和中间件，再跟到 `internal/domain/<领域>/` 的 handler、service、repository。涉及权限时同时查 `EDU_Backend_Go/configs/` 的 Casbin 配置和角色路由测试。
4. 用已有记录验证读写。检查修改后的列表、详情、统计与权限失败反馈。数据库结构变更采用 `EDU_Backend_Go/deployments/sql/` 的显式迁移。

## 按任务选入口

| 任务 | 从哪里开始 | 需要验证的行为 |
| --- | --- | --- |
| 课程、项目、手册国际化 | `services/course.ts`、`project.ts`、`teacherManual.ts`，Go 的 `course`、`project`、`agent`、`publishing` | 切换语言后读取对应版本。单语言上传、修改或删除保留另一版本，进度仍绑定原实体及步骤 ID |
| 班级、作业、批改 | `services/classroom.ts`、`assignment.ts`，Go 的 `classroom`、`assignment`、`teacher` | 用同一任务依次验证教师发布、学生提交、教师批改、学生读取反馈。额外检查其他班级的访问边界 |
| Classic Lab | `services/lab.ts`、`internal/domain/lab/`、`internal/infra/k8s/`、`internal/transport/websocket/` | 依据用户与客户端会话定位资源，检查创建、续租、代理、终端、停止和回收。覆盖重复请求、配额用尽、资源已消失 |
| 实训手册步骤 | `services/agent.ts`、Go 的 `agent` 和 `lab` | 追踪 `POST /api/agent/verify` 的手册、步骤、容器与当前用户；检查成功后写入进度、失败后保留重试。环境命令入口为 `POST /api/lab/execute` |
| AI 助教与模型 | `internal/domain/courseharness/`、`llm/`、`agent/`、`third_party/deepseek-harness/` | 区分嵌入式 Harness、平台问答流与实训规则验证。核对模型设置、输出语言、流中断与错误兜底。凭证留在服务端 |
| 管理与运维 | `services/dashboard.ts`、`adminRbac.ts`、`adminSettings.ts`、Go 的 `operations` | 核对会话列表与 K8S 状态。执行管理操作后刷新对应详情和统计，验证权限不足与集成不可用状态 |

表内 `services/` 相对 `EDU_Frontend/src/`，`internal/` 相对 `EDU_Backend_Go/`。例如排查“终端可用但桌面失败”，分别追踪 `/ws/terminal` 的 exec 链路与 `/api/lab/proxy/` 的目标 Service、端口和就绪状态。需要真实集群的验证在具备相应配置的环境中执行。

## 开发与验收

- 初次本地运行先按 `docs/LOCAL-DEVELOPMENT.md` 执行 `bash scripts/local-dev.sh init`、`up` 和 `check`。`check` 检查首页、API 健康与课程列表。单独验收 Lab、模型或 Harness 时，继续验证对应集成。
- 页面弹窗复用 `PageDialog`，详情抽屉复用 `PageDrawer`。新增文案写入 `EDU_Frontend/src/i18n/` 的双语资源，验证切换后表单、路由和会话仍对应同一记录。
- Go 修改后格式化改动文件，在 `EDU_Backend_Go/` 运行 `go test ./...`。前端修改后在 `EDU_Frontend/` 运行 `npm exec -- tsc --noEmit` 与 `npm run build`，并实测受影响页面。AI 广场修改另跑 `npm run i18n:check:square`。
- 处理发布任务时先读 `docs/GITHUB-CICD.md`。推送分支会触发检查，推送 `main` 会按工作流配置部署到 42。发布完成后比对提交 SHA 与 `/release.json`，检查 `/api/health`。SQL、镜像和独立 Harness 各自有发布流程。
