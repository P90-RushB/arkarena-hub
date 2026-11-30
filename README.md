# ArkArena Hub

A Chinese-first static public entry point for watching and playing with AI, with public SDK and research links. The original browser Gomoku illustration uses fixed local rules and is explicitly separate from published ArkArena tasks or model broadcasts.

## Build and preview

Requires Node.js 20 or newer. There are no dependencies to install.

```sh
npm test
npm run build
npm run preview
```

The preview binds to loopback port 4321. Set `PORT` to change it. Deploy `dist/` to any static host; the site uses relative assets and works at a project subpath. Build output is tracked for simple static deployment. Site hosting configuration is maintained separately from application code.

## Content boundaries

- Public task catalog: Gomoku 0.1.1, Bomberman 0.1.0, Chinese Checkers 0.1.1. Each links to a pinned Godot 4.6.3 task ZIP on ModelScope.
- The in-browser 9×9 freestyle Gomoku example is not a packaged task, benchmark, live model service, or evaluation result.
- The primary newcomer flow links to the Windows x64 Hall 0.1.0 ZIP, then explains the verified `ArkArenaHall/ArkArenaHall.exe` launcher, AI connection and local participation. The Hall already includes all three games; separate task ZIPs are for SDK or independent installation. A version manifest provides published SHA-256 checksums. SDK and getting-started skill links point to the canonical public repository. The release owner verifies anonymous artifact availability before deployment.
- No accounts, analytics, model APIs, credentials, persistence, or remote assets are used.
- Copy and public links live in `src/index.html`; interaction is in `src/app.js`; the local demo rules are in `src/game.js`.
- Original CSS/SVG presentation and all example code are authored for this site. The previous AgentArk Hub was consulted only for product structure and static-hosting precedent.

## Verification

`npm test` covers illegal moves, four winning directions, immediate attack/defense, complete deterministic rule-bot games, local asset/fragment resolution, exact three-game catalog membership, and pinned Hall/task download destinations. It checks link structure, not remote availability. Browser UI checks remain a separate visual and interaction check.
