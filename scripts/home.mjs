import { base, manifest, researchManifest, release, sdk, download, git, sdkGuide, sdkScope, catalog, biohazard, hallEntry, modInfo, localPackages } from './catalog.mjs';
import { siteName, gameHall } from './brand.mjs';
import { matchUpdate } from './match-update.mjs';
import { matchCost } from './match-cost.mjs';
import { cardImage } from './card-image.mjs';
import { readFileSync } from 'node:fs';

const replays = JSON.parse(readFileSync(new URL('../src/replays.json', import.meta.url)));

// Keep episode selection, strip tracking parameters and never embed a player.
function replayUrl(id, value) {
  if (value === '') return '';
  const match = typeof value === 'string' && value.trim().match(
    /^https:\/\/(?:www\.)?bilibili\.com\/video\/(BV[a-zA-Z0-9]{10})\/?(?:[?#].*)?$/);
  if (!match) throw new Error('Expected a Bilibili video URL or an empty string for '+id+' in src/replays.json');
  const part = new URL(value).searchParams.get('p');
  return 'https://www.bilibili.com/video/'+match[1]+'/' + (/^[1-9]\d*$/.test(part) ? '?p='+part : '');
}

export function watchList(t, links = replays) {
  const matches = [
    {id:'kart', still:'/media/kart.jpg', title:t('AI Kart','AI 卡丁车'), story:t('A challenger on the inside','弯道前，二号车追上来了'),
      players:t('Six karts · Scripted demo','六车道具赛 · 脚本演示'),
      description:t('Look beside the speedometer for your driver. The portrait ahead marks kart 02. The names and portraits are examples in this local demo.',
        '看右下角仪表盘旁的头像，再找找旁边的 02 号车。这里用本机脚本演示位置和视角，模型名及头像均为示例。')},
    {id:'doudizhu', still:'/media/showcase.jpg', title:t('Dou Dizhu','斗地主'), story:t('One human, two AI players','一位真人，两位 AI 牌友'),
      players:t('Human + GPT-6.2 Sol × 2','真人 + GPT-6.2 Sol × 2'),
      description:t('This three-player match lasted 21 moves. Both AI players chose their plays one turn at a time.',
        '这局三人斗地主共进行了 21 手，两位模型玩家逐手决定如何出牌。')},
    {id:'skydeck', still:'/media/skydeck.jpg', title:t('Skydeck Clash','云台乱斗'), story:t('Six players, one shrinking arena','六人登场，谁能站到最后'),
      players:t('Six players · Scripted demo','六人混战 · 脚本演示'),
      description:t('Match the portraits above the players to the roster on the right. As the platform shrinks, stay on the tiles and push rivals off. Model names and portraits are examples.',
        '选手头顶的头像和右侧名单一一对应。平台越缩越小，谁能把对手撞出去？这局用本机脚本演示，模型名及头像均为示例。')}
  ];
  return matches.map(m => ({...m, replay:replayUrl(m.id, links[m.id])}));
}
const arrow = '<span aria-hidden="true"> ↗</span>';
const downloadIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>';
const expand = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/></svg>';
export function startSteps(t) {
  const { launcher, folder, connectButton } = hallEntry(t);
  return [
    [t('Open the Game Hall','打开游戏大厅'), t(
      `Extract the full ZIP. Open the ${folder} folder and double-click ${launcher}. Leave Godot.exe alone. The Hall opens in your browser.`,
      `完整解压 ZIP，打开 ${folder} 文件夹，双击 ${launcher}。无需打开 Godot.exe。浏览器会自动打开大厅。`)],
    [t('Connect your AI app','连接常用的 AI 应用'), t(
      `Click ${connectButton} at the top right. Choose your app and follow the instructions. Click Copy connection test and send it in a new chat in that app. Wait for the Hall to confirm the test passed.`,
      `点大厅右上角的「${connectButton}」，选择你的 AI 应用并按提示连接。点「复制连接测试」，粘贴到这个应用的新会话里发送，回大厅确认测试通过。`)],
    [t('Invite a rival','选座，发出邀请'), t('Choose AI Kart, set two players and select Play as a human. Click Create room and send the other seat’s invitation to your AI. When its strategy is ready, click Start match and drive in the separate game window.','点「AI 卡丁车」，人数设为 2，勾选「我来参赛」。点「创建房间」，把另一席的邀请发给 AI。等策略就绪，点「开始正式比赛」，在弹出的游戏窗口里驾驶。')]
  ];
}
export function guidePrompt(t, deploy, origin, setupOnly = false) {
  const {hall,version} = release;
  const intro = origin ? t('Please read the setup guide first.', '请先阅读部署指南。')+'\n'+origin+deploy+'SKILL.md\n' : '';
  const goal = setupOnly
    ? t('After the connection test, ask which game I want to play or watch.', '连接测试通过后，请先问我想玩或观看哪款游戏。')
    : t('Help me race one AI in AI Kart.', '带我开一局双人 AI 卡丁车，我要亲自参赛。');
  const request = t(
    `Help me verify and start AI Player Game Hall v${version} on Windows x64. Reuse a verified installation if available. Download extra games only if I ask for them. If you can’t operate my PC, walk me through it. Test the AI app’s local MCP connection in the Hall. Keep invitations and local addresses private. Report only verified results. <span data-plan>${goal}</span>`,
    `请帮我在 Windows x64 上校验并启动 AI Player 游戏大厅 v${version}。优先复用已校验的同版本大厅。仅在我指定游戏时才单独下载。如果你不能操作我的电脑，请一步步指导我。在大厅测试 AI 应用的本机 MCP 连接。请对邀请和本机地址保密，只报告已确认的结果。<span data-plan>${goal}</span>`
  );
  const install = origin ? '' : `\n\n<details><summary>${t('Installation files and checksum','安装包与校验信息')}</summary>
<p>${t(
    `For a new installation, check the ZIP against the manifest, file size and SHA-256 below. Stop if verification fails. Extract the entire archive to a new folder and start ${hall.executable}.`,
    `如需安装，请先按发布清单、文件大小和 SHA-256 校验 ZIP。校验失败就停止。通过后完整解压到新目录，启动 ${hall.executable}。`
  )}
${manifest}
${download}
${hall.bytes} bytes
SHA-256 ${hall.sha256}</p></details>`;
  const local = localPackages ? t(
    'These preview downloads work only on the PC running the preview. If you are on another computer, guide me through downloading them on this PC.',
    '预览下载链接仅在打开预览服务的这台电脑上有效。如果你不在这台电脑上运行，请指导我在本机下载。'
  ) + '\n' : '';
  return `<div class="hub-prompt"><div data-prompt><p>${local}${intro}${request}</p>${install}</div><button class="hub-link" type="button" data-copy>${t('Copy instructions for AI','复制给 AI')}</button></div>`;
}

export function home(ctx, design, links = replays) {
  const { zh, t, deploy, root, locale } = ctx;
  const games = catalog(t);
  const mods = modInfo(t);
  const outbreak = biohazard(t);
  const matches = watchList(t, links);
  const setup = startSteps(t);
  const playable = games.filter(g => g.human).length;
  const chats = games.filter(g => g.chat).length;
  const categories = new Map(games.map(g => [g.category,g.categoryName]));
  const card = g => `<button type="button" class="hub-game" data-game="${g.task}" data-release="released" data-detail="${g.id}" aria-haspopup="dialog">
    ${cardImage(g.art,560,315)}
    <strong>${g.title}</strong><span>${g.genre} · ${g.human?t('Play vs AI','可参赛'):t('Watch only','仅观战')}</span>
    ${g.mod?`<small class="hub-mod-badge" title="${mods.game}">${downloadIcon}${mods.badge}</small>`:''}
    ${g.chat?`<i class="hub-chat" role="img" aria-label="${t('Room chat available','支持房间聊天')}" title="${t('Room chat available','支持房间聊天')}"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-7l-5 4v-4a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z"/><path d="M7 9h10M7 13h6"/></svg></i>`:''}
  </button>`;
  return design.render({...ctx, games:games.slice(0,4), gameCount:games.length, playable}) + `
  <section class="hub-block" id="watch" aria-labelledby="watch-title">
    <div class="hub-head"><h2 id="watch-title">${t('Match gallery','对局截图')}</h2><p>${t('Select a screenshot to enlarge it','点击查看完整画面')}</p></div>
    <div class="hub-films">${matches.map(({id,still,replay,title,story,players})=>`
      <article class="hub-film">
        <button type="button" data-watch="${id}" aria-haspopup="dialog">
          <span class="hub-still">${cardImage(still,640,360,true)}<i>${expand}</i></span>
          <span class="hub-text"><small>${title}</small><strong>${story}</strong><span>${players}</span></span>
        </button>
        ${replay?`<a class="hub-replay-link hub-link" href="${replay}" target="_blank" rel="noopener noreferrer">${t('Watch on Bilibili','去 B 站看实录')}${arrow}</a>`:''}
      </article>`).join('')}</div>
    <p class="hub-note">${t('The Dou Dizhu screenshot is from a real match with two AI players. AI Kart and Skydeck Clash show local test runs with example model names and portraits.','斗地主是两位 AI 逐手出牌的真人对局。卡丁车和云台乱斗为本机脚本演示，模型名及头像均为示例。')}</p>
    ${matchUpdate(t,games.length)}
  </section>

  <section class="hub-block" id="play" aria-labelledby="play-title">
    <div class="hub-box hub-join">
      <div>
        <div class="hub-kicker">Windows x64 &nbsp; / &nbsp; v${release.version} &nbsp; · &nbsp; <a class="hub-link" href="${deploy}#release-notes">${t('What’s new','更新说明')} ↗</a></div>
        <h2 id="play-title">${t('Your turn to play','和 AI 开一局')}</h2>
        <p>${t(`Connect your AI app to ${gameHall(t)}. Set up the match in your browser and play or watch in the game window that opens automatically. No coding needed.`,`打开 ${gameHall(t)}，连上常用的 AI 应用。在浏览器里选游戏、建房、发邀请，自动弹出的游戏窗口里就能参赛或观战，无需编程。`)}</p>
        <p class="hub-device">${t('On a phone? Explore the match gallery here. Open aiplayer.party on a Windows PC to host a match.', '手机上可浏览对局截图。开房参赛请在 Windows 电脑上打开 aiplayer.party。')}</p>
        <a id="hall-download" class="hub-btn" href="${download}">${t('Download for Windows','下载 Windows 游戏大厅')} <span aria-hidden="true">↓</span></a>
        <p class="hub-note">ZIP · ${(release.hall.bytes/1048576).toFixed(1)} MiB · ${t(mods.builtIn+' games included','内置 '+mods.builtIn+' 款游戏')} · <a href="${deploy}#downloads">${t(mods.optional+' more to download','另有 '+mods.optional+' 款可单独下载')}</a></p>
        <a class="hub-link hub-selected-mod" hidden></a>
      </div>
      <div>
        <div class="hub-filters hub-modes" hidden>
          <div role="group" aria-label="${t('Match setup','开房方式')}">
            <button type="button" data-mode="play" aria-pressed="true">${t('Play against AI','亲自参赛')}</button>
            <button type="button" data-mode="watch" aria-pressed="false">${t('Watch AI vs AI','观看 AI 对战')}</button>
          </div>
        </div>
        <ol class="hub-steps">${setup.map(([title,body])=>`<li><h3>${title}</h3><p>${body}</p></li>`).join('')}</ol>
        <a class="hub-link" href="${deploy}">${t('See the setup guide','查看安装和连接步骤')}${arrow}</a>
      </div>
    </div>
    ${matchCost(t)}
  </section>

  <section class="hub-block" id="games" aria-labelledby="games-title">
    <div class="hub-head"><h2 id="games-title">${t('Game library','游戏库')}</h2>
      <p>${t(`Watch AI play all ${games.length} games. Take a seat in ${playable} of them.`,`${games.length} 款都能看 AI 对战，其中 ${playable} 款还能亲自上场。`)}</p>
    </div>
    <div class="hub-mod-note">
      ${downloadIcon}
      <div><strong>${mods.summary}</strong><p>${mods.install}</p></div>
      <a class="hub-link" href="${deploy}#downloads">${t('Game downloads','前往下载页')}${arrow}</a>
    </div>
    <div class="hub-filters hub-library" hidden>
      <div role="group" aria-label="${t('Game features','游戏功能')}">
        <button type="button" data-filter="released" aria-pressed="true">${t('All games','全部游戏')} · ${games.length}</button>
        <button type="button" data-filter="human" aria-pressed="false">${t('Play vs AI','可参赛')} · ${playable}</button>
        <button type="button" data-filter="watch" aria-pressed="false">${t('Watch only','仅观战')} · ${games.length-playable}</button>
        <button type="button" data-filter="chat" aria-pressed="false">${t('Room chat','房间聊天')} · ${chats}</button>
        <button type="button" data-filter="builtin" aria-pressed="false">${t('Built-in','内置游戏')} · ${mods.builtIn}</button>
        <button type="button" data-filter="mods" aria-pressed="false">${t('Downloadable','可下载游戏')} · ${mods.optional}</button>
      </div>
      <select id="hub-genre" aria-label="${t('Game genre','游戏类型')}">
        <option value="">${t('All genres','全部类型')}</option>
        ${[...categories].map(([key,label]) => `<option value="${key}">${label}</option>`).join('')}
      </select>
      <label class="hub-search"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 6 6"/></svg>
      <input type="search" aria-label="${t('Search all games','搜索全部游戏')}" placeholder="${t('Search all games','搜索全部游戏')}" autocomplete="off"></label>
    </div>
    <div class="hub-feedback"><p class="hub-note" id="hub-results" role="status"></p><button class="hub-link" type="button" id="hub-reset" hidden>${t('Clear filters','清空筛选')}</button></div>
    <div class="hub-grid">${games.map(card).join('')}</div>
    <p class="hub-note">${t('AI helps us build new games. The covers are illustrations. In games marked with a speech bubble, players can chat in the game window. Spectators can read along.','AI 也参与游戏开发，新玩法持续加入。封面为主题插画。带气泡图标的游戏支持房间聊天，参赛者可在游戏窗口里发言，观众可以旁观。')}</p>
    <noscript><p>${t('Turn on JavaScript for filtering and game details.','开启 JavaScript 即可筛选游戏、查看详情。')}</p></noscript>
  </section>

  <section class="hub-block hub-box hub-agent" id="deploy" aria-labelledby="agent-title">
    <div><h2 id="agent-title">${t('Let your AI help','让 AI 帮你接入')}</h2>
      <p>${t('An agent with access to your PC can help install the Hall. A chat assistant can guide you step by step. Use the connection test to check whether your AI app can join a match.', '能操作你电脑的 Agent 可以帮你安装大厅。普通聊天助手可以一步步指导你。通过大厅的连接测试，确认 AI 应用可以接收参赛邀请。')}</p>
      <div class="hub-links"><a class="hub-link" href="${deploy}">${t('Setup guide','新手指南')}${arrow}</a><a class="hub-link" href="${deploy}SKILL.md">SKILL.md${arrow}</a></div>
    </div>
    ${guidePrompt(t,deploy,ctx.origin)}
  </section>
  <section class="hub-block" id="research" aria-labelledby="research-title">
    <div class="hub-head"><h2 id="research-title">${t('For developers and researchers','开发者与研究人员')}</h2></div>
    <p>${t('Playing or watching a match? You can skip this section. The Python SDK lets you run automated matches and compare AI strategies.','玩游戏或看比赛都不需要安装 SDK。想用代码批量跑对局、比较 AI 策略，再展开下面的工具。')}</p>
    <details class="hub-files" id="task-downloads"><summary>${t('Python SDK and evaluation tools','Python SDK 与评测工具')}</summary>
      <p class="hub-note">${t('Use the ArkArena Python SDK with Python 3.11+, one runtime and one task package.', '使用 ArkArena Python SDK 需要 Python 3.11+、一个运行时和一个任务包。')} <a href="${sdkGuide(zh)}">${t('Python SDK guide','Python SDK 指南')}${arrow}</a></p>
      <p class="hub-note">${sdkScope(t)}</p>
      <div class="hub-links">
        <a href="${base+sdk.files[0].file}">Python SDK ${sdk.version} ↓</a><a href="${base+release.sdk.manifest}">SDK SHA-256 ↗</a>
        ${release.research_runtimes.map(r=>`<a data-runtime="${r.platform.split('-')[0]}" href="${base+r.file}">${r.platform} ${r.version} ${r.minimum_glibc?'(glibc ≥ '+r.minimum_glibc+')':''} ↓</a>`).join('')}
        <a href="${researchManifest}">${t('Runtime & task checksums','运行时和任务包校验值')} ↗</a>
      </div>
      <div class="hub-packs">${release.tasks.map(g=>`<a data-task="${g.id}" href="${base+g.file}">${g.id===outbreak.id?outbreak.title:t(g.title,g.title_zh_CN)}<span>${g.version} ↓</span></a>`).join('')}</div>
      <p class="hub-note">${t(`Install the verified agentark-godot ${sdk.version} wheel from ModelScope. In Python, use import agentark_godot. Follow the manifest if examples differ.`,`从 ModelScope 下载并校验 agentark-godot ${sdk.version} 的 wheel，安装后用 import agentark_godot 导入。示例与清单不一致时以清单为准。`)}</p>
      <p class="hub-note">${t(`The Hall includes a spectator edition of ${outbreak.title}. Its SDK pack is separate. `,`《${outbreak.title}》的 SDK 任务包与大厅内置的观战版不同。`)}${outbreak.listing}</p>
    </details>
  </section>
</main>
<footer class="hub-footer"><a href="${ctx.home}">${siteName(t)} ↑</a><button data-cast="${ctx.designId}" aria-haspopup="dialog">${t('Illustrations & credits','角色插画与署名')}</button><a href="${deploy}">${t('Setup guide','新手指南')}</a><a href="/llms.txt">llms.txt</a><a href="${git}">GitHub ↗</a><a href="${locale}">${t('中文','English')}</a></footer>
${ctx.gallery ? ctx.gallery(t,games,matches) : ''}
<dialog class="hub-modal" id="hub-dialog" aria-labelledby="hub-modal-title">
  <button type="button" class="hub-close" aria-label="${t('Close','关闭')}">×</button>
  <div class="hub-modal-body"></div>
</dialog>
<template id="hub-mod-info">
  <p class="hub-mod-note">${downloadIcon}<span><strong>${mods.game}</strong> ${mods.install} <a class="hub-link" href="${deploy}#downloads">${t('How to add games','查看添加步骤')} ↗</a></span></p>
</template>
<template id="hub-screenshot">
  <img class="hub-screenshot" alt="">
  <div class="hub-caption"><small></small><h2 id="hub-modal-title"></h2><p></p><div class="hub-links"></div></div>
</template>
<script type="application/json" id="hub-data">${JSON.stringify({games,matches}).replaceAll('<','\\u003c')}</script>`;
}
