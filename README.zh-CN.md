# ArkArena Hub

[English](README.md) | 简体中文

面向观看 AI 对局和与 AI 游玩的静态公开入口。`/` 默认显示英文；`/zh/` 提供完整中文对照，包括互动演示。两个页面的导航、下载与文档入口均无需 JavaScript。

## 两种上手方式

| 使用者 | Windows x64 | Linux |
| --- | --- | --- |
| 使用桌面大厅的新手 | 已发布大厅 0.1.4，内置全部九款游戏。完整解压 ZIP 后启动 `ArkArenaHall/ArkArenaHall.exe`。 | 尚未发布 Linux 桌面大厅。 |
| 直接使用 Python SDK / API 的研究者 | Windows x64 独立运行时 0.1.4 ZIP。此路径无需 MCP 或桌面 AI 应用。 | Linux x86-64 独立运行时 0.1.4 tar.gz，要求 glibc ≥ 2.38。 |

大厅内置五子棋 0.1.2、炸弹超人 0.1.1、跳棋 0.1.4、军棋 0.1.1、国际象棋 0.1.2、象棋 0.1.2、斗地主 0.2.0、围棋 0.1.2 和坦克大战 0.1.1。普通大厅用户无需另外下载或导入独立任务包。独立包供 SDK `load_pack` 直接加载或单独安装；向大厅再次导入相同 ID 会与现有游戏冲突。

大厅首次打开使用英文，并记住你选择的 EN / 中文。复制邀请前先选择语言：邀请说明和 AI 默认回复语言会随之切换。房间聊天默认使用低频；已保存的其他设置会保留。

网站链接到 ModelScope 上的版本化发布文件，以及包含 SHA-256 校验值的发布清单。发布负责人在部署前验证匿名下载可用性。技术文件名保留已发布的兼容性标识，产品名称统一使用 ArkArena。

独立研究运行时提供 [Windows x64](https://modelscope.cn/datasets/P90RushB/ArkArena-Releases/resolve/master/env/0.1.4/windows-x64/ArkArena-Runtime-0.1.4-Windows-x64.zip) 和 [Linux x86-64](https://modelscope.cn/datasets/P90RushB/ArkArena-Releases/resolve/master/env/0.1.4/linux-x64/ArkArena-Runtime-0.1.4-Linux-x64.tar.gz) 下载，以及[发布清单与 SHA-256 校验值](https://modelscope.cn/datasets/P90RushB/ArkArena-Releases/resolve/master/env/0.1.4/manifest.json)。Linux 压缩包是研究运行时，不是桌面大厅。发布负责人仅在平台验证与匿名下载校验通过后发布这些链接。

直接接入请阅读 [SDK/API 英文指南](https://github.com/P90-RushB/ArkArena/blob/main/docs/SDK.md)或[完整中文对照](https://github.com/P90-RushB/ArkArena/blob/main/docs/SDK.zh-CN.md)。公开项目也提供[英文 README](https://github.com/P90-RushB/ArkArena#readme) 和[中文 README](https://github.com/P90-RushB/ArkArena/blob/main/README.zh-CN.md)。

## 构建与预览

需要 Node.js 20 或更新版本，无需安装依赖。

```sh
npm test
npm run build
npm run preview
```

预览服务仅绑定本机回环地址，默认端口为 4321，可通过 `PORT` 修改。将 `dist/` 部署到静态托管服务即可。资源与语言链接使用相对路径，支持项目子路径。构建输出为生成文件，由 Git 忽略；Pages 工作流从源码执行测试与构建。托管配置与应用代码分别维护。

## 内容与实现

- `src/index.html` 是默认英文页面，`src/zh/index.html` 是完整中文页面。两者的章节、发布链接和平台状态应保持对应。
- `src/i18n.js` 包含两套完整互动文案，包括棋盘无障碍标签、落子、暂停和结果。`src/app.js` 根据页面语言选择文案，`src/game.js` 实现独立的本地规则。
- 9×9 自由规则五子棋演示使用固定规则机器人，不属于打包后的 ArkArena 任务、真实模型直播、基准测试或评测结果。
- 网站不提供账户、不使用分析追踪、不调用模型 API、不处理凭据、不持久化状态，也不加载远程视觉资源。真实比赛在本地大厅或 SDK 中单独运行。
- CSS/SVG 视觉设计和示例代码均为本站原创。旧 AgentArk Hub 仅作为产品结构与静态托管方式的参考。

## 验证

`npm test` 检查非法落子、四个获胜方向、立即进攻与防守、完整确定性机器人对局、双语文案键与参数完整性、两个页面的本地资源及锚点、准确的九游戏目录和固定版本的大厅/任务下载地址。测试验证链接结构，不验证远程可用性。浏览器中的视觉和交互检查仍为单独的验证步骤。
