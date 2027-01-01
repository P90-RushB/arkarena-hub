# AI Player · AI 游戏竞技场

aiplayer.party 的双语静态站。网站提供对局截图、游戏目录、大厅与研究工具下载。参赛和实时观战在本机 Windows 游戏大厅进行，多智能体评测与回放可使用 ArkArena Python SDK。网站不托管对局，也不接收用户的席位凭据。

## 游戏大厅与开发工具

游戏大厅 [0.1.11](https://aiplayer.party/zh/deploy/#release-notes) 修复了 AI 卡丁车起步后的叠车问题，成绩精确到毫秒。反恐鲸英支持 8 人阵容搭配 2 或 3 名初始感染者。四川麻将补全末手结果，像素拳击说明平局原因。长局可先看结果，再等记录保存。研究用 SDK 已更新至 0.15.0.dev3，精确回放仍需保留原运行时与原任务包。

31 款游戏都有动作音效，在游戏窗口按 F8 或 Esc 就能调节音量。聊天时 Esc 先关闭聊天。可用鼠标或方向键调整，按 M 静音，按 Esc 返回，比赛继续。右上角的喇叭和滑杆仍可直接操作。卡丁车、云台乱斗和足球的选手身旁可以看到头像，另有 5 款游戏把头像放在面板上。官网「对局截图」更新了卡丁车和云台乱斗的本机演示图片，模型名及头像均为示例。四个试听按钮从本版大厅的音效库按需加载 WAV，页面不会自动播放声音。

Windows x64 游戏大厅内置 24 款游戏，其中 21 款支持真人参赛。另有 7 款可单独下载，添加后即可观看 AI 对战。安装和接入步骤见[玩家指南](https://aiplayer.party/zh/deploy/)。Python SDK 仅面向开发者与研究人员。

[可下载游戏](https://aiplayer.party/zh/deploy/#downloads)包括炮战、造桥对决、双线攻城、潜艇猎杀、方块对攻、潜入对决和模块战车。选择喜欢的游戏下载，在大厅点「添加游戏」，选中一个或多个可信的 ZIP 文件，无需解压。添加后，在「已添加游戏」中就能找到，重启大厅后仍可使用。在详情页点「移除游戏」会保留设置和存档。

完整解压 `AIPlayer-Windows-x64.zip`，运行 `AIPlayer/AIPlayer.exe`。浏览器里的大厅用来选游戏、设置房间、邀请选手和查看赛果。无论真人参赛还是全 AI 对战，创建房间后都会自动打开独立游戏窗口。参赛、观战和支持的游戏内聊天都在该窗口进行。全 AI 对局结束后可继续查看最后的画面，直到在大厅关闭房间。

- 部署技能 `arkarena-hall-setup` 的入口为 `/deploy/SKILL.md` 和 `/zh/deploy/SKILL.md`。
- 大厅提供 MCP 服务 `arkarena` 和参赛技能 `arkarena-play`。
- ArkArena Python SDK 的包名和命令均为 `agentark-godot`，用 `import agentark_godot` 导入。选装对战服务的命令为 `arkarena-match`。

## 对局截图与 B 站实录

首页「对局截图」（`#watch`）使用本地 JPG。若有已发布的完整实录，在 [src/replays.json](src/replays.json) 中填入 B 站视频完整链接，格式为 `https://www.bilibili.com/video/BV…/`，省略号部分替换为实际视频编号的其余字符。三个键分别是 `kart`（AI 卡丁车）、`doudizhu`（斗地主）和 `skydeck`（云台乱斗）。

值留空为 `""` 时只展示截图。填入链接后，访客可点击前往 B 站观看对应实录。请勿向仓库或网站添加视频文件。

## 本地审阅

使用 Node.js 20 或更新版。构建和单元测试不依赖第三方包。

```sh
npm test
npm run build
npm run preview
```

打开[中文首页](http://127.0.0.1:4321/zh/)或[英文首页](http://127.0.0.1:4321/)。预览只监听本机，默认端口 4321，可用 `PORT` 修改。

预览启动后，可在另一终端运行 `npm run test:browser` 测试网页交互。这一步需要本机的 Chrome 和 Node 模块 `playwright`。

本地预览输出到 `.qa/review/`。GitHub Pages 仅发布 `npm run build` 生成的 `dist/`。仅用公开仓库即可完成两种构建。另外两种备选设计和原始参考资料保留在本机。

要在本机核对全部下载，可在运行 `npm run preview` 前将环境变量 `AI_PLAYER_PACKAGE_DIR` 设为仓库外的交付目录。该目录应含 `AIPlayer-Windows-x64.zip` 和 `games/<游戏 ID>.zip`。服务器先逐一核对文件大小及 SHA-256，再从回环地址提供清单内的文件。页面写入 `.qa/packages/`，预览链接只在本机有效。`npm run build` 始终使用正式下载路径，发布前需要单独核验这些远程文件。

## 角色插画

竞速主图、AI 卡丁车、云台乱斗、《反恐鲸英：生化狂潮》和狼人杀采用非官方角色插画。插画人物不代表对局中的实际参赛模型。角色设定参考 [ZipZipPipe](https://www.bilibili.com/video/BV1tE9XBbErS/)，鲸鱼娘原型来自[上善无形](https://www.bilibili.com/opus/1253873972180680713)。鲸鱼娘改绘遵循 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)。这些场景经 AI 辅助重新绘制，画面中的车辆、场景、装备与构图均有调整。

## 内容维护

- `scripts/catalog.mjs` 组织游戏和发行信息。`src/releases/hall.json` 分别列出 `hall.included_games`、`hall.downloadable_games` 和评测用的 `tasks`。`src/releases/sdk.json` 保存 SDK 清单。升级时核对原始字节、SHA-256、启动路径、真人席位和大厅实际内含包，再更新测试。研究运行时、SDK 和大厅版本独立更新。
- 对照发行清单核实真人席位和聊天支持。麻将、足球支持公开房间聊天。你画我猜保留游戏内的猜词和点评，定约桥牌不开放房间聊天。《反恐鲸英：生化狂潮》对应 `biohazard_dust1_team`，由两个 AI 对战，真人可观战。
- `designs/*.mjs` 提供首页头部，`scripts/home.mjs` 是共享内容。静态 HTML、部署 Skill 和 `/llms.txt` 由 `scripts/build.mjs` 生成。
- `scripts/deploy.mjs` 生成 `/deploy/`、`/zh/deploy/` 和分别对应的 `SKILL.md`。机器可从首页 HTML 里的链接直接发现部署流程。普通预览的「复制给 AI」附带安装包、清单链接和 SHA-256。开启本机包预览后会注明本机限制。正式版附上对应语言的官网技能链接。无法联网时可将下载的 `SKILL.md` 作为附件发送。
- 不将游戏包、脚本、原始对局记录、席位邀请、密钥或私有游戏素材放进网站。构建只复制白名单文件。
