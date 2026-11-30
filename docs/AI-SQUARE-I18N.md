# AI 广场双语页面

## 范围

AI 广场首页、Agent Hub 目录与详情、能力地图、Harness 工作台外层、模型配置弹层和工具抽屉均读取当前平台语言。

- UI 文案：`EDU_Frontend/src/i18n/square.zh-CN.json` 与 `square.en-US.json`，由 i18next `square` namespace 管理。
- 中文教学目录：原 `agentHubSkills.ts`、`aiSquareEcosystem.ts` 保留。
- 英文静态目录：`EDU_Frontend/src/data/squareCatalog.en-US.json`。
- 响应式接入：`squareLocale.ts` 的 `useSquareCatalog()`，切换时重新计算依赖目录的列表和详情，不使用 DOM 翻译或运行时翻译 API。

目录包含 30 个 Skill、14 个生态工具、4 个模型示例、5 层能力地图。英文版本覆盖介绍、表单标签、示例、Prompt 原理块、教学指引和导出内容。英文目录为静态翻译资产，开发阶段辅助翻译后进行文案校对、结构检查与页面验证；客户端不持有翻译凭据。

## 状态与内容边界

切换语言保留当前路由、Tab、分类、模型筛选、选中的能力节点和用户输入。仅未改动的默认示例字段跟随语言更新；用户自己的文字、代码和日志不翻译。播放中的离线示例会停止并清空，以免旧语言输出继续追加。

Skill slug、分类 ID、模型 ID、输入 key、选项 value、URL、课程查询标识和样式值保持不变。下拉选项的 label 翻译，value 维持契约；组装 Prompt 时把枚举值映射为当前语言标签。搜索同时覆盖中英文标题和说明。

SKILL.md、Python/cURL 预览使用当前语言目录和当前用户输入。嵌入式 Harness 已有 locale 传递及独立语言工作区机制，本次不修改镜像、后端或会话存储；已产生的真实对话历史不会自动翻译。左侧模型配置仍是独立部署示例，不会更改平台实际供应商。

## 检查

```bash
cd EDU_Frontend
npm exec tsc --noEmit
npm run build
npm run i18n:check:square
```

专项检查覆盖：

- UI key 和插值参数一致，无英文资源中文泄漏。
- 目录结构、数组数量、占位符及稳定标识一致。
- 全部 Skill 的 Prompt 组装及 SKILL.md/Python 导出。
- AI 广场 TSX 中新增中文展示字符串必须进入资源文件。

GitHub CI 已加入专项检查。全局检查对两个中文教学资产文件的豁免依赖专项检查先通过，不把这些有完整英文对应的资产算作 UI 漏翻译。

2026-11-30 浏览器验证了首页、目录、详情、示例、导出预览、地图、模型弹层和 Harness 外层；英文页面未发现未豁免中文文本，390px 窄屏无横向溢出。验证了切换保留用户输入与当前 Tab、地图选择、双语搜索、刷新后语言保持。

全局严格扫描仍有其他模块 21 处既有项（语言名称、类型字面量、历史内容映射等），不以本次 AI 广场专项通过宣称全平台门禁通过。此轮未重新执行真实大模型对话或 K8S 实训测试。
