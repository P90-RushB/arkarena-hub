---
name: arkarena-ai-character-style
description: Use the owner-approved ArkArena AI model fan-character visual convention when creating game covers, model avatars, promotional illustrations, videos or 3D character candidates. Preserve recognizable model-specific identities, provenance and distribution boundaries across the three Dots.
---

# ArkArena AI 同人形象规范 v1.1

适用于 ArkArena 官网、游戏封面、宣传图、观战/聊天头像，以及拟制作的角色和动画。它约定人物视觉身份与素材出处，不改变 task 游戏逻辑，也不授权自动发布或商业使用。

## 开始前

1. 读取 [references/characters.md](references/characters.md) 的角色辨识要点和公开来源，以及 [references/provenance.json](references/provenance.json) 的来源、文件摘要、已采用的官网路径和版本。优先使用已获视觉认可的参考，不要每次重新随意找一套 AI 娘。
2. 首先依据文字特征和所列公开出处选择一致的形象。需要精确参考图时，可在所有者已授权的私人素材库中查找八张历史头像及原始署名，并与 manifest 核对；这套原图和私有参考压缩包不随 Git 分发，也不是执行本 Skill 的必要条件。无私人访问权限时不要索取凭据或尝试绕过访问；使用列出的公开来源和现有已公开插画作参考。
3. 现有官网风格基准是 `arkarena-hub` commit `dc6aef2c87d893d9806f943c723c6772c0105b5c` 中的赛车主图、卡丁车、云台乱斗、生化、狼人杀封面。这里的 commit 用于定位已采用的图片，不是开发分支要求；不要为使用图像回退当前源码。

## 视觉约定

- 模型家族固定使用 `gpt`, `claude`, `gemini`, `deepseek`, `qwen`, `grok`, `kimi`, `doubao`，同家族不同版本不重新定义人设。未确认的模型或新形象先作为候选，不要将其冒充已认可版本。
- **官网 DeepSeek 一律使用 Q 版「大肥鱼」**。此约定优先于通用角色比例，适用于 `aiplayer.party` 中英文站的主视觉、游戏封面、海报、头像及其他角色插画。以官网赛车主图 `src/designs/arena/hero.webp` 和卡丁车封面 `src/covers/kart.webp` 为准，保留大头小身、蓝发、鲸鳍和鲸尾等辨识特征。
- 主线采用 B 站 ZipZipPipe《大AI和小AI们》的非官方同人设定。DeepSeek 鲸鱼娘溟月原案为上善无形，官网以外的场景默认采用正常比例。豆包采用短发红围巾全身设计方向。留存的官方短发头像没有红围巾，不能把两者混称为官方全身造型。
- 新场景可以改动作、服装功能、道具、构图与色彩光线，但优先保留角色辨识轮廓、发色、代表性配饰；不要仅换色或同一个脸模板。宣传用场景和角色为虚构，不暗示厂商官方、代言或对局中实际参与的模型。真实比赛录像/截图与原创插画清楚区分。
- 3D 候选须自然面部、精细模型、可用的骨骼和所需动作；先实机预览，不把只有静态模型/低多边形草模称为完整角色。之前的 DeepSeek VRM 可作为独立备选参考，不能将其认作当前游戏已接入的资源。

## 授权与交付

- 视觉认可不等于素材再分发授权。鲸鱼娘明确为 CC BY-NC-SA 4.0 非商业及同协议共享；其它视频帧及产品头像当前没有逐项明确再分发授权记录。查阅原作者最新说明；署名不能替代许可。若要商业使用或公开分发原图、头像、衍生模型等，先核实授权范围并让所有者决定；必要时使用具有清晰权利的独立原创替代。不要将现有官网的署名记录理解为所有用途许可。
- 公共 Hall/SDK 的 0.1.7 不内置这八张 PNG；私用源码 Hall 可通过 `local_save/model-avatars/` 或 `ARKARENA_AVATAR_DIR` 读取，`--avatar-dir` 才将可分发的头像纳入构建。公开发行默认不嵌入这套原始参考图。既有网站插画有独立署名，不自动扩大公开素材范围。
- 每次新制作记录：角色家族、原作者/二创作者、源链接与文件摘要、许可及用途、制作日期、输出路径/版本、是否公开和实际审核状态。新增角色或有授权变化时发新版本，旧清单和参考不覆盖。按当前仓库的开发和交接规范工作；本 Skill 不授予发布或上传权限。
