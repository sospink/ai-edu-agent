# GitHub CI/CD 与 42 增量发布

## 发布范围

仓库 `sospink/ai-edu-agent`，工作流 `.github/workflows/edu-backend-go-ci.yml`。

- 任意分支 push 都执行测试与构建，不再按改动目录过滤；标签 push 不触发。
- PR 涉及前端、Go 后端、发布脚本或工作流时执行测试与构建。
- 仅 `main` 的非 PR 构建允许部署到 `production-42`。
- GitHub 环境分支策略只允许 `main`；仓库变量 `DEPLOY_42_ENABLED=true` 才执行发布。
- 支持 Actions 页面手动运行；手动选择其他分支只构建，不部署。
- 35 不在自动部署范围。不会执行数据库迁移、内容入库、镜像构建或 K8S 资源操作。

因此 Git 拉取只更新代码；课程、项目和手册数据并不会随 push 自动迁移。独立 Harness 服务和实训镜像也不在此发布包内；这些目录的 push 会触发平台构建，但不会自动部署对应独立服务。

## 流程

1. 固定提交 SHA 的 checkout、Go/Node setup 和 artifact Actions。
2. Go 版本读取 `EDU_Backend_Go/go.mod`，执行全量测试；Node 22 用 `npm ci` 安装锁定依赖，执行 TypeScript 和前端构建。
3. 发布脚本执行独立 Python 测试，覆盖路径穿越、链接、重复路径、成功切换和健康检查失败回滚。
4. 打包 Linux amd64 后端、前端静态文件和当前提交号，保存 artifact 7 天。
5. 部署任务串行运行，不中断正在发布的任务；开始部署前再次核对 main，跳过已被更新提交取代的旧任务。
6. 上传同一构建产物到 42。服务器备份后端和前端，原子切换后端、重启并检查 API/数据库；前端保留旧哈希资源，最后原子切换 `index.html`。
7. 从 Nginx 回读前端入口核对内容，写入 `/release.json`；再次验证版本和后端健康。
8. 失败恢复原后端和前端，重新检查健康，并使 Actions 失败。不会以回滚成功掩盖发布失败。

发布二进制使用 `-ldflags="-s -w"` 去除调试符号，减小传输体积；不影响数据库和业务配置。部署作业超时为 35 分钟，并启用 SSH 保活，以容忍 GitHub 托管执行器到 42 的慢速链路。保活不代表提速，实际发布成功仍以版本标记和健康检查为准。
服务器上传入口在连续 120 秒没有数据或总上传超过 30 分钟时失败退出，清理未完成临时文件并释放发布锁，不覆盖此前已完整上传的发布包。更新入口脚本后需通过运维身份安装到服务器；仅推送仓库文件不会替换受保护的入口。

## 远程配置

| 项目 | 位置 |
| --- | --- |
| SSH | `ubuntu@42.240.132.79:22` |
| 后端 | `/var/www/edu-backend-go/current/edu-backend-go` |
| systemd | `edu-backend-go` |
| 前端 | `/var/www/edu` |
| 后端健康 | `http://127.0.0.1:4000/api/health` |
| Nginx | `http://42.240.132.79:8080` |
| 版本标记 | `http://42.240.132.79:8080/release.json` |
| 受限发布入口 | `/usr/local/sbin/edu-release-42` |
| 临时发布包与锁 | `/var/lib/edu-release42` |
| 备份 | `/var/www/edu-backups/actions-<UTC时间>-<提交号>` |

`.env`、`.kube`、上传文件、加密模型设置和数据库保持原位置，发布不覆盖它们。新代码若依赖数据库变更，应先按迁移流程处理；生产启动检查拒绝不兼容结构时会回滚应用。

## GitHub 凭据

环境 `production-42` 下有两个 Secret：

- `EDU42_SSH_KEY`：本仓库专用 Ed25519 部署私钥。
- `EDU42_KNOWN_HOSTS`：通过既有可信 SSH 连接读取的服务器主机公钥。

私钥不进入代码、artifact 或日志。服务器 authorized_keys 将此 key 限制为固定发布入口，禁止端口转发和任意 Shell；只接受 `upload/deploy/status` 加 40 位提交号。普通运维 key 保持不变。

首次安装或更新入口，用已有运维身份上传 `scripts/ci/release42.py`、`scripts/ci/install42.sh` 和专用公钥 `deploy-key.pub` 到服务器临时目录，再运行：

```bash
bash /home/ubuntu/edu-actions-setup/install42.sh /home/ubuntu/edu-actions-setup
```

受限 key 无权自行修改发布入口。修改 `release42.py` 后需通过运维身份同步安装，再启用使用新行为的工作流。不要把本机个人 SSH 私钥放进 Actions。

## 日常操作

正常开发提交 PR，合并 main 或直接 push main 后自动更新 42，无需再手动点击发布。推送其他分支只执行检查。在 GitHub Actions 查看 `Agent EDU CI and Deploy 42`；build 成功但 deploy 跳过时，检查分支、变量和是否已有更新提交。

```bash
gh run list --workflow edu-backend-go-ci.yml
gh workflow run edu-backend-go-ci.yml --ref main
curl -fsS http://42.240.132.79:8080/release.json
```

临时暂停后续自动部署：

```bash
gh variable set DEPLOY_42_ENABLED --body false
```

该变量不取消已经开始的部署。恢复设置为 `true`，必要时手动运行。不要在正常发布中手动取消正在切换版本的任务。

备份保留在服务器，需结合磁盘空间定期维护；当前脚本不会自动删除历史备份。需要人工恢复时，先暂停自动部署，使用对应备份恢复后端及前端，重启 `edu-backend-go` 并验证健康；不要用应用备份替代数据库恢复。

<a id="model-settings"></a>

## 大模型服务配置

### 管理入口与生效范围

管理员进入 `/admin/settings` 的“大模型服务”，选择 OpenAI、DeepSeek、MiniMax、GLM、Qwen 或自定义兼容服务，填写 API 基础地址、模型 ID 和 API Key。供应商预设仅填写基础地址，模型 ID 按账户实际可用模型填写；MiniMax 中国站、GLM 国际站等可修改地址。

统一协议为 OpenAI 兼容的 `POST /chat/completions`，支持文本回答及 SSE 流式回答，不代表支持 Anthropic 原生 Messages 或 OpenAI Responses 协议。API 基础地址可以包含 `/v1`、`/api/paas/v4` 等路径；粘贴以 `/chat/completions` 结尾的完整地址时会自动规范化。

“测试连接”会实际请求一次模型，可能产生少量费用，不保存配置。“保存并生效”影响后续学生助手问答、流式辅导、代码解释、验证建议、Prompt Enhance 和教师反馈草稿、摘要、诊断。正在生成的回答使用开始时的配置快照，不会被中途切换打断。

已有密钥不回显；地址和供应商未变时留空可保留密钥，更换地址或供应商必须重新填写。清除密钥需要确认，清除后不会回退到旧环境变量。AI 功能总开关保持独立。

### 服务端持久化与运维

- 不需要新增环境变量或数据库迁移。
- 配置目录为上传目录的同级 `.settings/`。默认 `UPLOAD_ROOT=public/uploads` 时，文件为 `public/.settings/llm.json` 和 `public/.settings/llm.key`。
- `llm.json` 中密钥采用 AES-256-GCM 加密，`llm.key` 在首次保存时随机生成。目录权限 0700，文件权限 0600；只有 Go 服务账户应有访问权限。
- 该目录在 `/uploads` 静态服务范围之外，不应被 Nginx 直接映射。Git 已忽略 `.settings`，增量部署脚本保留 `public/.settings`。
- 完整备份和迁移必须同时保留上述两个文件；只迁移数据库不能迁移模型配置。加密主密钥丢失或配置损坏时失败关闭，不静默使用旧凭证。恢复时应由运维从完整备份恢复两个文件。
- 本实现面向当前每台服务器一个 Go 服务进程；35、42 各自保存独立配置。多实例共享同一个配置目录不属于支持的写入模式；扩容为多写实例时应迁移到集中配置存储和共享密钥管理。
- 尚未在管理端保存时兼容 `QWEN_API_KEY` / `DASHSCOPE_API_KEY`、`QWEN_BASE_URL`、`QWEN_MODEL`。第一次保存后管理端配置优先，可移除这些旧环境变量。
- 保存采用文件原子替换和版本检查；遇到 409 表示另一位管理员已更新，刷新后重新编辑。
- 新增网页配置要求公网 HTTPS 地址，连接时校验 DNS 解析结果，禁止内网和元数据地址、重定向。部署环境变量原有的内部服务地址保留兼容。
- 管理页面应通过 HTTPS 或可信 SSH 隧道使用；服务端加密存储不替代浏览器到平台的传输加密。

### 接口

全部接口要求管理员认证和既有 Casbin 权限，保持 `success/data/message/error/code` 格式及中英文响应。

- `GET /api/admin/model-settings`：返回供应商、基础地址、模型、是否有密钥、来源和版本，不含密钥或密文。
- `PUT /api/admin/model-settings`：提交 `provider/baseUrl/model/apiKey/version`；`clearKey=true` 明确清除密钥。
- `POST /api/admin/model-settings/test`：测试同样的表单字段，不写入；单实例同时只运行一次测试，30 秒超时。返回模型 ID 和耗时，不转发供应商原始错误内容。

### 兼容协议参考

- [OpenAI Chat Completions](https://developers.openai.com/api/reference/resources/chat)
- [DeepSeek API](https://api-docs.deepseek.com/en/)
- [MiniMax OpenAI SDK](https://platform.minimax.io/docs/api-reference/text-openai-api)
- [GLM OpenAI 兼容接口](https://docs.bigmodel.cn/cn/guide/develop/openai/introduction)
