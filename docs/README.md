# Agent EDU Lab 文档中心

首次运行请从[本地开发指南](LOCAL-DEVELOPMENT.md)开始，了解平台能力可阅读[项目首页](../README.md)。

## 开发与运维

| 工作 | 指南 |
| --- | --- |
| 构建、自动发布与回滚 | [GitHub Actions](GITHUB-CICD.md) · [生产部署](PRODUCTION-DEPLOYMENT.md) |
| 课程助教与模型配置 | [Course Harness 部署](COURSE-HARNESS-DEPLOYMENT.md) · [模型服务设置](MODEL-SERVICE-CONFIGURATION.md) |
| AI 广场与项目展示 | [国际化](AI-SQUARE-I18N.md) · [项目封面](PROJECT-COVER-ASSETS.md) |
| 提示词工作台课程 | [课程设计](PROMPT-WORKBENCH-COURSE-DESIGN.md) · [实现](PROMPT-WORKBENCH-IMPLEMENTATION.md) · [验收记录](PROMPT-WORKBENCH-ACCEPTANCE-20261127.md) |

## 快速入口

- [START-HERE.md](START-HERE.md)：新会话 30 秒进入项目真实状态。
- [ARCHITECTURE.md](ARCHITECTURE.md)：当前 Go + K8S Classic Lab + 三端教学平台架构总览。
- [PROJECT-STATUS.md](PROJECT-STATUS.md)：已落地主链路、仍需收口项、事实来源。
- [REPO-MAP.md](REPO-MAP.md)：仓库目录职责、优先阅读路径、历史目录边界。
- [feature-delivery-checklist.md](feature-delivery-checklist.md)：L1 / L2 / L3 分层闭环交付标准。
- [OPENCLAW-RETIREMENT.md](OPENCLAW-RETIREMENT.md)：历史 OpenClaw 模块下架、迁移与专项验收记录。

## 历史里程碑

- [PHASE-2-TEACHING-PLATFORM-UPGRADE.md](archive/milestones/PHASE-2-TEACHING-PLATFORM-UPGRADE.md)：二阶段总方案，定义 M0-M7 的业务闭环。
- [M0-BASELINE-ACCEPTANCE.md](archive/milestones/M0-BASELINE-ACCEPTANCE.md)：一阶段 Go 主链路收口验收。
- [M1-CLASS-ORGANIZATION-DELIVERY.md](archive/milestones/M1-CLASS-ORGANIZATION-DELIVERY.md)：班级与教学组织首版主链路。
- [M2-CONTENT-PUBLISHING-DELIVERY.md](archive/milestones/M2-CONTENT-PUBLISHING-DELIVERY.md)：内容生产与发布门禁首版主链路。
- [M3-ASSIGNMENT-DELIVERY.md](archive/milestones/M3-ASSIGNMENT-DELIVERY.md)：作业发布与实训任务首版主链路。
- [M4-SUBMISSION-GRADING-DELIVERY.md](archive/milestones/M4-SUBMISSION-GRADING-DELIVERY.md)：提交评分与反馈发布首版主链路。
- [M5-TEACHING-WORKBENCH-DELIVERY.md](archive/milestones/M5-TEACHING-WORKBENCH-DELIVERY.md)：教学过程工作台首版主链路。
- [M6-OPERATIONS-GOVERNANCE-DELIVERY.md](archive/milestones/M6-OPERATIONS-GOVERNANCE-DELIVERY.md)：管理与运维首版主链路。
- [M7-AI-TEACHING-ASSISTANT-DELIVERY.md](archive/milestones/M7-AI-TEACHING-ASSISTANT-DELIVERY.md)：AI 助教辅助首版主链路。

## Go 后端深水区

- [../EDU_Backend_Go/README.md](../EDU_Backend_Go/README.md)：Go 后端启动、模块与配置边界。
- [../EDU_Backend_Go/docs/development-progress.md](../EDU_Backend_Go/docs/development-progress.md)：Go 后端开发进度。
- [../EDU_Backend_Go/docs/ts-go-parity-matrix.md](../EDU_Backend_Go/docs/ts-go-parity-matrix.md)：TS -> Go 主链路替代矩阵。
- [../EDU_Backend_Go/docs/teacher-admin-portal-rbac.md](../EDU_Backend_Go/docs/teacher-admin-portal-rbac.md)：三端权限与 Teacher Portal 说明。
- [../EDU_Backend_Go/docs/env-inventory.md](../EDU_Backend_Go/docs/env-inventory.md)：环境变量清单。

## 前端与部署参考

- [../EDU_Frontend/DESIGN.md](../EDU_Frontend/DESIGN.md)：HeroUI / Tailwind / Framer Motion 设计规范。
- [PRODUCTION-DEPLOYMENT.md](PRODUCTION-DEPLOYMENT.md)：35 / 42 双服务器连接、生产配置、增量部署、备份与回滚手册。
- [reference/Ubuntu24_K8S单节点部署教程.md](reference/Ubuntu24_K8S单节点部署教程.md)：K8S 单节点部署参考。

## 归档资料

- [archive/README.md](archive/README.md)：历史产品资料、旧升级计划、演示材料索引。
