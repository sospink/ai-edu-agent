<p align="center">
  <img src="EDU_Frontend/public/home/platform-mark.png" width="64" height="64" alt="Agent EDU Lab 平台标识">
</p>

<h1 align="center">Agent EDU Lab</h1>
<p align="center">面向高校与职业教育的 AI 智能体教学与云端实训平台</p>
<p align="center">
  <a href="https://github.com/sospink/ai-edu-agent/actions/workflows/edu-backend-go-ci.yml"><img src="https://github.com/sospink/ai-edu-agent/actions/workflows/edu-backend-go-ci.yml/badge.svg?branch=main" alt="main 分支构建与发布状态"></a>
</p>
<p align="center">
  <a href="#quick-start">快速启动</a> · <a href="#workspaces">教学工作区</a> · <a href="#architecture">系统架构</a> · <a href="#documentation">文档导航</a>
</p>

学生可以在浏览器中阅读实训手册、编辑源码、运行项目，并将源码与验证记录提交给教师。教师依据步骤验证结果批改作业，管理员通过运行工作台查看实验会话、集群状态与资源配额。平台支持中英文界面，以及课程、项目和实训手册的双语内容管理。

<a id="quick-start"></a>
## 快速启动

在装有 Git、Bash、OpenSSL 和 Docker Compose v2 的开发机上执行以下命令。

```bash
git clone https://github.com/sospink/ai-edu-agent.git
cd ai-edu-agent
bash scripts/local-dev.sh init
bash scripts/local-dev.sh up
bash scripts/local-dev.sh check
```

打开 [本地平台](http://localhost:3000)。首次初始化的管理员账号为 `admin`，随机密码保存在本机 `.runtime/local-dev.env` 的 `LOCAL_ADMIN_PASSWORD`。`check` 会检查首页、API 健康状态和课程列表。

Compose 启动前端、Go API 和 MySQL。要创建真实实验会话，还需配置 Kubernetes 集群及运行时命名空间。课程页的嵌入式助教需要单独运行 Harness 服务。配置步骤见[本地开发指南](docs/DEVELOPMENT.md)。

<a id="workspaces"></a>
## 教学工作区

| 角色 | 工作流程 | 入口 |
| --- | --- | --- |
| 学生 | 选择课程或项目，在 WebIDE 中编辑源码，通过终端运行命令，在云桌面预览应用，提交成果并查看反馈 | `/study`、`/projects`、`/lab` |
| 教师 | 编排课程与实训手册，向班级发布作业，查看提交附件与验证记录，评分并发布成绩 | `/teacher/dashboard` |
| 管理员 | 监控实验会话与集群健康状态，设置并发配额，管理用户权限、内容发布和 AI 服务配置 | `/admin/dashboard` |

![Agent EDU Lab 首页：机械手视频首屏与学习中心入口](docs/assets/readme/home-hero.jpg)

<a id="architecture"></a>
## 系统架构

![平台架构：三端通过 Go API 访问教学数据、Kubernetes 实训环境与模型服务，课程工作区嵌入 Harness 助教](docs/assets/readme/platform-architecture.png)

- **Web 客户端**使用 React、TypeScript 和 Vite。三端共享 HeroUI 组件与 i18next 语言资源。
- **Go API** 处理课程、项目、作业和权限。课程内容按语言读取，学习进度关联到同一课程、课时或手册步骤。
- **Classic Lab** 通过 Kubernetes Pod 与 Service 提供实训环境，通过 WebSocket 桥接终端，通过 noVNC 提供桌面访问。运行时支持主动停止、到期回收和孤儿资源清理。
- **AI 助教与步骤验证**为学生提供课程问答、代码解释和实训反馈。手册可配置验证规则，在实验环境中执行，结果可用于排错与教师复核。

## 开发与发布

在仓库根目录运行 Go 测试和前端生产构建。

```bash
(cd EDU_Backend_Go && go test ./...)
(cd EDU_Frontend && npm ci && npm run build)
```

GitHub Actions 在分支推送时执行检查。启用部署后，`main` 通过检查会自动发布前端与 Go API，执行备份、版本校验和健康检查。数据库迁移、实训镜像和独立 Harness 服务分别维护。详见[发布与回滚指南](docs/OPERATIONS.md)。

<a id="documentation"></a>
## 文档导航

| 任务 | 文档 |
| --- | --- |
| 首次参与项目 | [文档索引](docs/README.md) · [工程约定](AGENTS.md) |
| 本地运行与联调 | [本地开发指南](docs/DEVELOPMENT.md) · [Go 后端配置](EDU_Backend_Go/README.md) |
| 开发与验收 | [前端设计规范](EDU_Frontend/DESIGN.md) · [工程约定](AGENTS.md) |
| 使用项目 Skill | [Agent EDU 平台开发与验证指南](.agents/skills/agent-edu-platform/SKILL.md) |
| 查找更多资料 | [文档索引](docs/README.md) |

应用源码分别位于 `EDU_Frontend/` 和 `EDU_Backend_Go/`。`courses/` 集中管理案例工程、教学素材（`materials/`）和课程手册（`manuals/`）。镜像构建资源位于 `环境开发/`。`services/` 下的 `course-harness/` 和 `ai-square-harness/` 分别服务于课程助教和 AI 广场，`deepseek-harness/` 保存上游参考源码。
