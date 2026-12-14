# 官方 Harness 课程运行时

本目录封装官方 `deepseek-harness-runtime-bin==0.2.2rc2` 的 Web 应用，保留原版聊天、历史和工具交互。品牌扩展将用户可见名称统一为“Agent EDU 智能助教 / Agent EDU Tutor”；Go 代理仅对 HTML/JS 中固化的产品标题短语做展示适配。`0.2.3` 源码只用于参考；镜像、CLI 和启动验收均以 wheel 的 `0.2.2rc2` 为准。Go 服务负责授权、独立实例生命周期、登录桥接、前缀剥离代理和模型网关。

## 平台品牌

完整上游参考源码已随仓库提交在 `third_party/deepseek-harness/`；固定提交、许可证和线上运行时版本差异见 `third_party/DEEPSEEK-HARNESS.md`。

- `brand/` 使用原版 `sidebar.brand.mark`、`sidebar.brand.name`、`conversation.hero.brand.mark` 插槽，复用运行时 React，不另造聊天页面。
- Host 的 `webServer.tapIndex` 设置初始标题、EDU 图标及启动文字。客户端只监听 `<title>` 的产品后缀，确保切换会话与语言后仍保留平台名称；不扫描页面正文。
- 平台统一管理模型、账号及插件。课程配置关闭对应上游设置、欢迎弹窗和日志上传设置，保持通用设置与课程预设可用。
- Go 的 `branding.go` 仅处理应用 HTML/JS，不修改课程文件、用户历史、模型 ID、包名、许可证与源码归属。内容变更后重新生成缓存校验标识。
- 当前品牌镜像：`registry.cn-beijing.aliyuncs.com/svinsight/course@sha256:531af4f7a167371f19b576b8acae65c22c41e1dbae8eaa244ce6655ad4422522`。
- `brand/assets/platform-logo.gif` 与平台导航栏的 `EDU_Frontend/src/images/AI logo Foriday.gif` 字节一致；侧栏、首页及favicon共用该资源，通过已鉴权的只读GIF路由提供。
- 品牌样式隐藏固定版本客户端首页的 `_previewBadge`，中英文均不显示版本徽标，不替换“文件预览”等业务文案。升级上游客户端时必须重新验证该CSS类与Logo渲染。
- 发布新镜像后，旧实例在用户下次打开课程时替换，沿用原用户、课时、语言下的持久化历史目录。
- 本地验证可给 `smoke.py` 传入 `--image`、`--name`、`--port`；仅报告实际运行镜像，不展示启动令牌。

## 构建

在仓库根目录执行：

```sh
docker build --platform linux/amd64 \
  -t registry.cn-beijing.aliyuncs.com/svinsight/course:harness-web-0.2.2rc2-20261126 \
  services/course-harness
```

基础镜像固定摘要；运行时固定版本。已推送并部署42的摘要为
`sha256:2f0862658947e26e9f82f8cbb939edb86bbae9c0fe4ebc1fe7e091b7fe3dece9`。

## 容器契约

| 项目 | 值 |
| --- | --- |
| 用户 | `1000:1000` |
| 应用根目录 | `/opt/course-harness` |
| Python / dsh | `/opt/venv/bin/python`、`/opt/venv/bin/dsh` |
| `HOME` / `DSH_HOME` | `/home/harness`，按用户、课时、语言独立持久化 |
| 课程快照 | `/workspace`，后端提供只读挂载 |
| 临时目录 | `/tmp`，可写、可执行 tmpfs |
| Web 监听 | 容器具体 IPv4，`3080`；不使用 `0.0.0.0` |
| 根文件系统 | `--read-only` |

必需环境变量：

```text
EDU_PUBLIC_URL=http://42.240.132.79:8080/api/course-harness/proxy/{randomid}/
EDU_TRUSTED_HOST=42.240.132.79:8080
EDU_MODEL_BASE_URL=http://gateway:4000/api/course-harness/model/{id}/v1
EDU_MODEL_TOKEN=<后端颁发的短期、实例范围令牌>
EDU_LOCALE=zh-CN 或 en-US
EDU_COURSE_TITLE=<课程名称>
```

示例地址仅描述契约，本地验收不连接这些服务器。宿主机供应商 API Key 不得传入容器。

后端应使用 `--cap-drop=ALL --security-opt=no-new-privileges:true`，以及
`--tmpfs /tmp:rw,exec,nosuid,size=128m,mode=1777 --cpus=0.75 --memory=768m --pids-limit=160`。
Docker 新命名卷可从镜像继承 home 的 UID 1000 所有权；已有目录或挂载卷须由后端预先准备权限，容器不以 root 修复权限。
不要把多个用户、课时或语言挂载到同一 home；恢复会话必须使用相同独立卷。课程快照应由后端整理为文本/Markdown，供读文件工具使用。

实际启动参数：

```text
/opt/venv/bin/dsh web --patch /opt/course-harness/course.patch.yml
  --host <容器IPv4> --port 3080 --no-open
  --public-url <EDU_PUBLIC_URL> --trusted-host <EDU_TRUSTED_HOST>
```

## 配置边界

- 保留官方 Web profile，仅通过 overlay 修改宿主配置。
- `preset-standard`、`preset-ptc`、`preset-minimal`、`preset-cordis` 禁用；默认且唯一启用的 preset 是 `course`。
- `edu` 通过 `llm-pi-ai` 的 `openai-completions` 请求网关，模型别名为 `course-assistant`，凭据引用为 `apiKeyEnv: EDU_MODEL_TOKEN`。别名不表示实际底层供应商。
- 课程 persona 固定回答语言，要求基于课程文件、引用相对文件名和行号，不足时明确说明。
- 官方 `locale` 插件的 `config.preference` 按 `EDU_LOCALE` 设为 `zh` 或 `en`，不注入或修改客户端资源。
- 模型只注册 `read`、`glob`、`grep`；禁止写入、编辑、shell、MCP、网络搜索及工作目录切换。执行守卫要求显式 `/workspace` 绝对路径并校验真实路径，拒绝快照外符号链接。
- `git` 供官方启动过程使用，不向模型提供 shell 工具。官方 UI 的功能入口由原始应用渲染；禁用宿主能力不等于重新设计客户端。
- 宿主插件通过 `workspaceRegistry.initializeDefault()` 注册 `/workspace`，使用课程名称作为工作区标题。自带工作区身份和会话持久化沿用官方实现。
- 插件管理、HMR、遥测关闭。官方设置服务依赖 `config-editor`，保留该宿主依赖；只读镜像中的最后一层 overlay 固定课程配置。此封装限制模型工具，不是面向恶意已登录用户的完整多租户安全边界；实例、卷、快照和网络隔离由后端承担。

## 启动令牌与代理

官方进程输出带 `dsh web` 标签的入口 URL，其查询参数 `token` 是该进程的启动令牌。后端通过 Docker 日志 API **在内存中**解析 URL 和 `token`，不能把原始日志、Cookie 或令牌转发给前端日志系统。

本目录 `smoke.py` 展示解析流程，终端输出一律脱敏。不要直接把 `docker logs` 的原始输出贴到工具或工单。

登录桥接对容器根路径请求 `GET /?token=<令牌>`，成功应返回 `303`、`Set-Cookie` 和相对跳转。Go 负责 Cookie Path 隔离与必要重写；转发 Host/Origin 的 authority 必须与可信主机一致。公开 `/api/course-harness/proxy/{id}/` 是**剥离前缀**的代理入口，静态资源、HTTP API 和 WebSocket 均须保留官方语义。`--public-url` 本身不授予来源信任。

## 本机验收

```sh
python3 services/course-harness/smoke.py
```

默认创建独立容器 `course-harness-smoke-20261126`、卷 `course-harness-smoke-20261126-home`，端口仅发布为 `127.0.0.1:13080`。脚本生成本目录 `.artifacts/snapshot`，验证原始 Web HTML、登录交换、非 root、只读根和只读课程挂载，报告保存于 `.artifacts/smoke-result.json`，不保存启动令牌。

同名容器已存在时脚本拒绝覆盖。可以指定 `--name` 和 `--port` 创建另一个独立实例。模型网关在这个基础冒烟中不执行真实推理；跨代理登录和真实模型问答仍由 Go 联调验收。

已存在的本轮测试容器可通过 `python3 services/course-harness/smoke.py --existing` 再次验证。

2026-11-26 本机验收结果：

- 官方 0.2.2rc2 wheel 启动无插件激活警告，工作区初始化成功。
- 原始登录交换返回 303，原始 Web HTML 返回 200。
- Chromium 实际渲染原始 Web：标题 `DeepSeek Harness`，`html.lang=zh-CN`，浏览器运行错误为 0。
- 原始 preset 菜单只有 `Course Tutor`，模型选择为 `Course Assistant`，权限显示“仅可查看”。
- 首次预览版说明保留官方行为，需要用户点“继续”；未绕过官方界面流程。
- 已核对 UID 1000、根只读、快照只读、0.75 CPU / 768 MiB / 160 PID。
- 重建容器复用 home 卷后，已注册的课程工作区仍存在。
- 主冒烟使用 Docker 默认 bridge 与命名 home 卷；持久 bind 权限、Kimi 网关推理和完整前缀代理尚未在此脚本中验收。
- 截图位于 `.artifacts/original-web.png` 和 `.artifacts/original-web-course.png`，报告中包含本地镜像 ID。后续主流程已推送镜像并在42完成真实中英文问答、历史恢复、停止生成与跨用户拒绝验收，见平台交付记录。

额外隔离冷启动验证：`course-harness-offline-20261126` 使用全新 home 卷、独立 `--internal` 网络及 `enable_icc=false`，在相同资源限制下成功初始化工作区；容器内部官方登录交换为 303，原始 HTML 为 200，无插件激活警告，不依赖外部下载。

**网络差异及已采用方案：** internal网络不提供有效宿主发布端口。42上的Go后端直接访问容器私网地址3080，保持internal与ICC-off，不发布额外端口；完整前缀代理已实测通过。另须显式挂载`/tmp:...exec...`，否则官方原生绑定无法加载。

只在不再需要本轮测试容器时执行：

```sh
docker rm -f course-harness-smoke-20261126
docker volume rm course-harness-smoke-20261126-home
```
## 范围与实现

2026-11-26，仅更新42（`42.240.132.79:8080`）的Agent EDU。课程学习页右侧直接嵌入**官方 DeepSeek Harness Web 原版页面**；没有自写聊天、历史、模型选择或消息渲染界面。平台仅提供加载/重试外壳、授权代理、运行时隔离、课程快照和模型网关。35及K8S运行环境不在此次发布范围。

本次按L3交付试用闭环：登录进入、课程资料读取、中英文、真实模型回答、历史恢复、停止生成、隔离与回收。不是通用多租户Harness管理产品；高级运维UI、整班容量验收、PDF/OCR统一解析不在本轮完成范围。

## 固定版本

- 官方运行时：`deepseek-harness-runtime-bin==0.2.2rc2`，CLI版本`0.2.2-rc.2`。
- 镜像：`registry.cn-beijing.aliyuncs.com/svinsight/course@sha256:2f0862658947e26e9f82f8cbb939edb86bbae9c0fe4ebc1fe7e091b7fe3dece9`。
- 镜像封装与插件：`services/course-harness/`；官方客户端资源未修改。
- 官方框架仍为预览版；此处固定版本，不运行无人值守的latest升级。

## 访问与隔离

1. `POST /api/course-harness/lessons/:lessonId/session`使用平台Bearer认证和`X-Locale`。
2. 用户必须启用、课程必须发布。服务按用户、课时、语言准备独立home与只读课程快照。
3. 返回一分钟有效的一次性票据。票据与登录代次绑定，兑换后设置HttpOnly、SameSite及工作区路径范围的Cookie。
4. Go代理剥离路径前缀，转发原始插件批量查询、WebSocket、流式内容和官方Cookie。供应商凭证不转发到浏览器或容器。
5. 现有连接每15秒复核平台登录；源JWT过期、退出登录或账号禁用后关闭连接。普通请求立即校验；失效容器由分钟级回收器清理。

42未开启Redis，原退出接口会跳过撤销。本次补充单实例持久化撤销兜底：
`current/public/.settings/auth-revocations.json`仅保存Token摘要与到期时间，文件0600，重启后继续生效；开启Redis的部署继续使用原Redis实现。多实例部署必须使用Redis，不能共用这份单机缓存。工作区实例登记也包含敏感会话凭证，应保持私有目录权限，不复制到前端或公开备份。

容器使用UID1000、只读根、cap-drop、no-new-privileges，限0.75 CPU、768MiB、160进程。`/tmp`为128MiB tmpfs，必须显式带`exec`，官方原生模块需从此加载。内部网络`edu-course-harness`关闭外网出口和容器间通信，不发布宿主或公网端口；Go从宿主机直接访问容器私网3080端口。

当前最多两个同时运行的工作区，最长两小时；无活动连接并空闲十分钟时回收。回收容器保留历史，重新打开同一用户/课时/语言可恢复。不同课时不会强制终止用户另一个仍在使用的工作区；满额返回可重试提示。模型限制为每实例串行、每分钟15次、每实例200次，计数为内存实现，重启会重置，并非账单级配额。

## 模型与资料

- 模型沿用后台现有配置，本轮实测为Kimi；Harness是执行框架，不代表已经改成DeepSeek模型。管理员更换兼容供应商后，下一次模型请求读取新配置。
- 容器仅有当前实例的受限网关凭证，网关强制模型别名与输出上限，并遵守平台AI总开关。
- 课程preset仅开放`read/glob/grep`，执行守卫限制在`/workspace`内，不开放终端、写文件、外部网络工具和插件安装。
- 本次从历史Agent开发、学习路径、技术栈三个教学知识库只读迁移六份资料。智慧家居等其他知识库不迁移。
- 迁移资料保存在私有目录，随后复制到授权工作区；不新增公开知识库下载入口。当前课时译文优先，旧参考资料明确标为可能较旧。
- Markdown、文本和JSON可直接读取。PDF/Word原件保留，但尚未统一做文本提取/OCR；优先使用同课时的Markdown版本。

## 目录与部署

- 前端：`/var/www/edu`。
- Go：`/var/www/edu-backend-go/current/edu-backend-go`，systemd服务`edu-backend-go`。
- 状态与历史：`current/public/.settings/course-harness/`，包含私有实例登记、`users/<用户>/<课时>/<语言>/home`和课程快照。
- 迁移知识资料：上述私有目录的`reference/`。
- Nginx片段：`/etc/nginx/snippets/edu-course-harness.conf`。
- `.env`仅增加`COURSE_HARNESS_IMAGE`与`COURSE_HARNESS_PUBLIC_ORIGIN`；未覆盖模型配置、K8S凭证或原有环境变量。
- 不增加数据库表、不执行生产AutoMigrate。

增量部署脚本：`scripts/deploy-course-harness-42.sh`。先构建/测试并推送不可变镜像，在42拉取，再发布backend；真实运行验证通过后发布frontend。脚本固定42目标，不接受35地址。前端保留旧哈希资源，最后原子替换index，避免正在访问的用户加载旧资源失败。

后端备份起点：`/var/www/edu-backend-go/backups/harness-20261126T041140`（切换前版本）。
前端备份：`/var/www/edu-backups/harness-20261126T043115/frontend.tar.gz`。
后续修复批次分别保留时间戳备份，可在同目录查询。

功能回滚优先先停止本模块容器、恢复前端备份并清空`COURSE_HARNESS_IMAGE`，保留新的Go认证撤销修复及私有撤销文件，再检查`/api/health`。不能直接用未支持本地撤销的旧Go程序忽略已有撤销记录。不清理K8S，不覆盖上传文件，不恢复整库备份。

运维主动停止接口：`POST /api/course-harness/sessions/:id/stop`，仅工作区本人或管理员可操作；已不存在视为已释放。容器标签`edu.course-harness=true`只用于本模块识别，不能执行全机Docker清理。启动失败的脱敏诊断保存在私有目录`startup-<id>.log`。
