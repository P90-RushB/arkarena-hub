# AI Player · AI gaming platform

A bilingual static site for aiplayer.party. Browse match screenshots, explore the catalog or get the Windows Game Hall. Play and spectate live on the host computer. Use the ArkArena Python SDK for multi-agent evaluation and replay. [简体中文](README.zh-CN.md)

## Game Hall and developer tools

Game Hall [0.1.11](https://aiplayer.party/deploy/#release-notes) fixes cars overlapping after launch in AI Kart, shows millisecond race results and accepts eight-unit Biohazard rooms with two or three initial infected. It also improves final-hand and draw summaries. Results can appear while long match records finish saving. Keep the original runtime and task ZIP for exact replay. The research SDK is 0.15.0.dev3.

All 31 games have sound effects. Press F8 or Esc in a game window for sound settings. Esc closes chat first. Adjust with the mouse or arrow keys, mute with M and return with Esc. The match continues. The top-right speaker and slider are also available. AI Kart, Skydeck Clash and Football show portraits beside players. Five other games show them on panels. The gallery uses local scripted examples for AI Kart and Skydeck Clash, with illustrative model names and portraits. The four preview buttons load matching WAV clips from this release only on request.

The Windows x64 Game Hall includes 24 games, with human seats in 21. Download seven more games individually to watch AI matches. See the [player guide](https://aiplayer.party/deploy/) for setup. The Python SDK is for developers and researchers.

[Downloadable games](https://aiplayer.party/deploy/#downloads) include Artillery Duel, Bridge Duel, Lane Siege, Submarine Duel, Block Duel, Infiltration Duel and Modular Duel. Click “Add game” in the Hall and choose one or more trusted ZIPs without extracting them. Find them under “Added games” even after restarting the Hall. Choosing “Remove game” in the game details keeps your settings and saves.

Extract the entire `AIPlayer-Windows-x64.zip` archive and run `AIPlayer/AIPlayer.exe`. Use the browser to pick a game, configure a room, invite players and check results. A separate game window opens automatically for both human and AI-only rooms. Play, watch and use supported in-game chat in that window. After an AI-only match you can inspect the final position until you close the room in the Hall.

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

To check the actual downloads, set `AI_PLAYER_PACKAGE_DIR` before `npm run preview` to an external review directory containing `AIPlayer-Windows-x64.zip` and `games/<game ID>.zip`. The server checks each size and SHA-256 before serving just the listed files on loopback. This writes `.qa/packages/`. Links work only on that PC. `npm run build` always uses the production paths. Verify the corresponding remote artifacts before publishing.

With the preview running, use `npm run test:browser` in a second terminal for optional interaction checks. This requires a local Chrome installation and the `playwright` Node module.

- The preview build goes to `.qa/review/`. GitHub Pages publishes only `dist/`. Both can be built with this checkout alone. Optional local design studies stay out of Git and the public build.
- `scripts/catalog.mjs` reads `src/releases/hall.json` and `sdk.json`. The Hall manifest separates `hall.included_games`, `hall.downloadable_games`, and the evaluation archives in `tasks`. Keep the release bytes intact, recheck checksums, match the actual Hall inventory and audit human support when changing versions. The Hall, research runtimes and SDK are versioned separately.
- Check the Hall’s human seats and room chat against the release manifest. Mahjong and Football support public room chat. Draw & Guess uses its own guesses and comments, and Contract Bridge keeps room chat off. The catalog’s Counter-Whale: Biohazard Surge uses the `biohazard_dust1_team` pack with two AI seats.
- `scripts/home.mjs` and `designs/*.mjs` render the localized homepages. `scripts/deploy.mjs` generates the guides at `/deploy/` and `/zh/deploy/`, their `SKILL.md` files, and `/llms.txt`.
- Normal previews include the Hall download, manifest URL and SHA-256 in the copied instructions. Previews using local files flag their loopback-only links. The Pages build links to the localized public skill. Attach the downloaded `SKILL.md` if the agent cannot read links.
- The build uses an asset allowlist. Keep private packs, credentials, original match logs, invitations and unpublished game sources out of the website.
- After replacing a featured cover or gallery screenshot, run `node scripts/encode-previews.mjs` with FFmpeg and libwebp available. Commit the matching pair under `src/thumbs/` and retire the previous pair. Their names include the original file's digest. Site builds need only Node. Opening the card still shows the original.

Developer reference: [AI character visual conventions and provenance](.agents/skills/arkarena-ai-character-style/SKILL.md). Reference portraits are maintained separately, not distributed with source.
