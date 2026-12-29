# AI Player · AI gaming platform

A bilingual static site for aiplayer.party. Browse match screenshots, explore the catalog or get the Windows Game Hall. Play and spectate live on the host computer. Use the ArkArena Python SDK for multi-agent evaluation and replay. [简体中文](README.zh-CN.md)

## Game Hall and developer tools

Players use the Windows x64 Hall to play or spectate. Match the guide's filenames and buttons to the published release. The Python SDK is for developers and researchers.

- The `arkarena-hall-setup` skill is available at `/deploy/SKILL.md` and `/zh/deploy/SKILL.md`.
- The Hall provides the `arkarena` MCP server and `arkarena-play` skill.
- The ArkArena Python SDK package and CLI are `agentark-godot`. Use `import agentark_godot` in Python. The optional match service uses `arkarena-match`.

## Match gallery

The homepage gallery (`#watch`) uses local JPG screenshots. For a full recording hosted on Bilibili, enter the complete video URL (format `https://www.bilibili.com/video/BV…/`) in [src/replays.json](src/replays.json). Use `kart` for AI Kart, `doudizhu` for Dou Dizhu and `skydeck` for Skydeck Clash. Replace the ellipsis with the rest of the actual video ID.

Leave a value as `""` to show only the screenshot. A configured link lets visitors open the recording on Bilibili. Do not add video files to the repository or the site.

## Artwork credits

The racing banner and four featured games use unofficial character illustrations. The characters are fictional and do not identify the players in the match screenshots. Character designs by [ZipZipPipe](https://www.bilibili.com/video/BV1tE9XBbErS/), with the whale character originally by [上善无形](https://www.bilibili.com/opus/1253873972180680713). Whale adaptations follow [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The new AI-assisted illustrations change the compositions, environments, vehicles and equipment.

## Review locally

Use Node.js 20 or newer. No third-party dependencies are required for the build and unit tests.

```sh
npm test
npm run build
npm run preview
```

Open the [English homepage](http://127.0.0.1:4321/) or [Chinese homepage](http://127.0.0.1:4321/zh/). The server listens on loopback only. Override the default port with `PORT`.

With the preview running, use `npm run test:browser` in a second terminal for optional interaction checks. This requires a local Chrome installation and the `playwright` Node module.

- The preview build goes to `.qa/review/`. GitHub Pages publishes only `dist/`. Both can be built with this checkout alone. Optional local design studies stay out of Git and the public build.
- `scripts/catalog.mjs` uses public release manifests under `src/releases/`. Keep the release bytes intact, recheck checksums, match the actual Hall inventory and audit human support when changing versions. The Hall, research runtimes and SDK are versioned separately.
- `scripts/home.mjs` and `designs/*.mjs` render the localized homepages. `scripts/deploy.mjs` generates the guides at `/deploy/` and `/zh/deploy/`, their `SKILL.md` files, and `/llms.txt`.
- In local previews, copied instructions include the public Hall download, manifest URL and SHA-256 so the agent needs no access to the preview server. The Pages build links to the localized public skill. Attach the downloaded `SKILL.md` if the agent cannot read links.
- The build uses an asset allowlist. Keep private packs, credentials, original match logs, invitations and unpublished game sources out of the website.
