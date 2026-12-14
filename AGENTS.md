# Agent EDU Lab 工程约定

适用于仓库及其子目录。新会话先读本页，再定位任务涉及的源码与测试。按需查阅[文档索引](docs/README.md)或[项目 Skill](.agents/skills/agent-edu-platform/SKILL.md)。

## 实现与验收

开工前判断层级，列出本次最小验收范围。交付时说明实际验证结果、遗漏项和限制。

- **L1 局部组件**：接通数据来源、交互、上下游回写，覆盖加载、空、错误、禁用和操作反馈。
- **L2 页面或工作区**：验证主读写链路、筛选与刷新、权限、详情和操作后状态同步。实体管理页按需求覆盖新增、编辑、删除或停止。完成一次页面级冒烟。
- **L3 业务子系统**：验证端到端流程、角色权限、跨模块状态、异常路径、资源回收与运维视角。涉及复杂交付时查[验收清单](docs/feature-delivery-checklist.md)。

## 源码边界

- 前端位于 `EDU_Frontend/`，采用 React、TypeScript、HeroUI、Tailwind 和 Framer Motion。页面入口见 `src/App.tsx`，API 调用方见 `src/services/`。
- Go 后端位于 `EDU_Backend_Go/`。路由在 `internal/router/router.go` 注册，业务逻辑放在对应 domain service 或 repository。配置使用进程环境、Go `.env` 与 `configs/app.yaml`。
- 课程和项目统一进入 `/lab`，由 K8S Classic Lab 管理 Pod、Service、noVNC、终端、租约和到期回收。停止与清理须幂等。管理端 Dashboard 面向 K8S 会话、配额和集成健康。
- 旧 TS 后端和 Docker 管理面仅供历史追溯。已下架 OpenClaw 的历史项目禁止重新发布、绑定作业或通过直链启动。迁移背景见 [OpenClaw 下架记录](docs/OPENCLAW-RETIREMENT.md)。

## 修改规范

- 修改限于项目目录与任务范围，保留用户已有改动。文件采用 UTF-8，日志、异常说明、注释和开发说明默认用中文。搜索优先 `rg`，编辑优先最小补丁。
- 密钥、Token、密码保存在服务端配置，禁止写入前端源码、示例和交付说明。涉及双语内容时检查同一实体的当前语言、另一语言版本和学习进度。
- 页面复用现有设计体系。面板默认用浅底或柔和阴影，操作边界与选中态可用描边。长文本优先单行截断，反馈使用内联说明、Toast 或状态组件。
- 弹窗复用 `PageDialog`，抽屉复用 `PageDrawer`。特殊弹层通过 `OverlayPortal` 渲染至 `document.body` 并说明原因。
- 管理聚合查询优先在后端完成。K8S 和外部集成错误返回可本地化的用户提示，内部细节写日志。

## 常用验证

- 前端变更在 `EDU_Frontend/` 运行 `npm exec -- tsc --noEmit`。
- Go 变更对修改文件执行 `gofmt`，在 `EDU_Backend_Go/` 运行 `go test ./...`。
- 本地联调检查前端 3000、Go API 4000、`/api/health` 与受影响的真实操作。启动步骤见[本地开发指南](docs/LOCAL-DEVELOPMENT.md)。
