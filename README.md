# ArkArena Hub

English | [简体中文](README.zh-CN.md)

A static public entry point for watching and playing with AI. English is the default at `/`; `/zh/` provides the complete Chinese equivalent, including the interactive demo. Both pages work without JavaScript for navigation, downloads and documentation.

## Two ways to get started

| Audience | Windows x64 | Linux |
| --- | --- | --- |
| Beginners using the desktop Hall | Hall 0.1.4 is released with all nine games included. Extract the full ZIP and launch `ArkArenaHall/ArkArenaHall.exe`. | No Linux desktop Hall release. |
| Researchers using the Python SDK / API directly | Standalone runtime 0.1.4 ZIP for Windows x64. This path needs neither MCP nor a desktop AI app. | Standalone runtime 0.1.4 tar.gz for Linux x86-64, requiring glibc ≥ 2.38. |

The Hall includes Gomoku 0.1.2, Bomberman 0.1.1, Chinese Checkers 0.1.4, Junqi 0.1.1, Chess 0.1.2, Xiangqi 0.1.2, Dou Dizhu 0.2.0, Go 0.1.2 and AgenTank Duel 0.1.1. Ordinary Hall users do not need to download or import the separate packs. Those packs are for direct SDK `load_pack` or independent installation; importing the same IDs into the Hall would conflict with its existing games.

The Hall opens in English and remembers your EN / 中文 choice. Choose a language before copying invitations: their instructions and default AI reply language follow it. Room chat defaults to Low unless you saved a different setting.

The site links to versioned releases on ModelScope and a release manifest containing SHA-256 checksums. The release owner verifies anonymous artifact availability before deployment. Technical artifact filenames retain their published compatibility identifiers; product names remain ArkArena.

The independent research runtimes are available for [Windows x64](https://modelscope.cn/datasets/P90RushB/ArkArena-Releases/resolve/master/env/0.1.4/windows-x64/ArkArena-Runtime-0.1.4-Windows-x64.zip) and [Linux x86-64](https://modelscope.cn/datasets/P90RushB/ArkArena-Releases/resolve/master/env/0.1.4/linux-x64/ArkArena-Runtime-0.1.4-Linux-x64.tar.gz), with a [release manifest and SHA-256 checksums](https://modelscope.cn/datasets/P90RushB/ArkArena-Releases/resolve/master/env/0.1.4/manifest.json). The Linux archive is a research runtime, not a desktop Hall. The release owner publishes these links only after platform validation and anonymous download verification.

For direct access, read the [English SDK/API guide](https://github.com/P90-RushB/ArkArena/blob/main/docs/SDK.md) or its [complete Chinese equivalent](https://github.com/P90-RushB/ArkArena/blob/main/docs/SDK.zh-CN.md). The public project also has an [English README](https://github.com/P90-RushB/ArkArena#readme) and [Chinese README](https://github.com/P90-RushB/ArkArena/blob/main/README.zh-CN.md).

## Build and preview

Requires Node.js 20 or newer. There are no dependencies to install.

```sh
npm test
npm run build
npm run preview
```

The preview binds to loopback port 4321. Set `PORT` to change it. Deploy `dist/` to a static host. Relative assets and language links support a project subpath. Build output is generated and ignored by Git; the Pages workflow tests and builds it from source. Hosting configuration is maintained separately from application code.

## Content and implementation

- `src/index.html` is the English default; `src/zh/index.html` is the full Chinese page. Keep their sections, release links and platform status equivalent.
- `src/i18n.js` contains both complete sets of interactive strings, including accessible board labels, moves, pauses and results. `src/app.js` selects the page language; `src/game.js` implements the independent local rules.
- The 9×9 freestyle Gomoku demo uses fixed rule bots. It is not a packaged ArkArena task, a live model broadcast, a benchmark or an evaluation result.
- The website has no accounts, analytics, model API calls, credentials, persistence or remote visual assets. Real matches run separately in the local Hall or through the SDK.
- Original CSS/SVG presentation and example code were authored for this site. The previous AgentArk Hub was consulted only for product structure and static-hosting precedent.

## Verification

`npm test` checks illegal moves, all four winning directions, immediate attack and defense, complete deterministic bot games, bilingual key/parameter completeness, both pages’ local assets and fragments, exact nine-game membership, and pinned Hall/task downloads. It checks link structure, not remote availability. Visual and interaction checks in a browser remain a separate verification step.
