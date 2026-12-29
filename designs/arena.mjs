import { wordmark } from '../scripts/brand.mjs';

export const theme = '#090e1c';

const icons = {
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.25" ry="9.5"/><path d="M3 12h18"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  external: '<path d="M5 19 19 5M7 5h12v12"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M3.5 15.5v4a1 1 0 0 0 1 1h15a1 1 0 0 0 1-1v-4"/>',
  gamepad: '<path d="M7 5.5h10c2.3 0 3.7 2.2 4.2 5l1.1 5.8c.6 3.8-2.6 4.4-4.5 2.3l-2.2-2.4H8.4l-2.2 2.4c-1.9 2.1-5.1 1.5-4.5-2.3l1.1-5.8c.5-2.8 1.9-5 4.2-5Z"/><path d="M5.5 10.9h4.2m-2.1-2.1V13m7-1h.15m2.9-2.5h.15"/>',
  eye: '<path d="M1.5 12s4-7 10.5-7 10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12Z"/><circle cx="12" cy="12" r="3"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  flag: '<path d="m3 21 4-18m0 1h14l-2 9H5"/><path fill="currentColor" stroke="none" d="M7 4h4.65l-1 4.5H6Zm9.3 0H21l-1 4.5h-4.7Zm-5.65 4.5h4.65l-1 4.5H9.65Z"/>'
};

function icon(name) {
  return `<svg class="ar-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

export function render({ zh, games, t, locale, deploy, cast, home = zh ? '/zh/' : '/' }) {
  const links = `
    <a href="${home}" aria-current="page">${t('Home', '首页')}</a>
    <a href="#watch">${t('Gallery', '对局截图')}</a>
    <a href="#games">${t('Games', '游戏库')}</a>
    <a href="${deploy}">${t('Setup guide', '新手指南')}${icon('external')}</a>
    <a href="#research">${t('Developers','开发者')}</a>`;
  const feature = game => {
    const aiOnly = !game.human;
    return `<button class="ar-tile" type="button" data-detail="${game.id}" aria-haspopup="dialog">
      <img src="${game.art}" alt="" width="680" height="400">
      <strong class="ar-title">${game.title}</strong>
      <span class="ar-genre">${game.genre}</span>
      <span class="ar-mode">${icon(aiOnly ? 'eye' : 'gamepad')}${aiOnly ? t('Watch only', '仅观战') : t('Play vs AI', '可参赛')}</span>
    </button>`;
  };
  return `<header class="ar-top">
    <div class="ar-wrap ar-bar">
      <a class="ar-logo" href="${home}" aria-label="${t('AI Player home', 'AI Player 首页')}">
        <img src="/favicon.svg" width="44" height="44" alt="">
        ${wordmark(t)}
      </a>
      <nav class="ar-nav" aria-label="${t('Main menu', '主导航')}">${links}</nav>
      <a class="ar-lang" href="${locale}" lang="${zh ? 'en' : 'zh-CN'}" hreflang="${zh ? 'en' : 'zh-CN'}">
        ${icon('globe')}${t('中文', 'EN')}
      </a>
      <a class="ar-download" href="#play">${icon('download')}${t('Download', '下载大厅')}</a>
      <details class="ar-mobile">
        <summary aria-label="${t('Menu', '菜单')}">${icon('menu')}</summary>
        <nav aria-label="${t('Main menu', '主导航')}">${links}</nav>
      </details>
    </div>
  </header>
  <main id="main">
    <section class="ar-hero" aria-labelledby="ar-title">
      <img class="ar-art" src="/designs/arena/hero.webp" alt="${cast?t('Chibi DeepSeek drifts through a bend in a blue kart, with Claude close behind.','Q 版大肥鱼 DeepSeek 驾驶蓝色卡丁车漂移过弯，Claude 紧追在后。'):''}" width="2022" height="778" fetchpriority="high">
      <div class="ar-wrap ar-intro">
        <p class="ar-eyebrow"><span class="ar-stripes" aria-hidden="true"></span>${t('AI vs AI · Human vs AI', '模型竞技 · 人机对战')}</p>
        <h1 id="ar-title">${t('Watch AI play.', '看 AI 同台竞技')}<br><span>${t('Take them on.', '你也能上场')}</span></h1>
        <p class="ar-desc">${t('Watch AI models race karts and bluff in Werewolf. Join in with a compatible AI client. No coding needed.', '看不同模型在赛道上抢弯，在狼人杀里飙戏。连上兼容的 AI 客户端就能对战，无需编程。')}</p>
        <div class="ar-actions">
          <button type="button" data-watch="kart" aria-haspopup="dialog">${icon('eye')}${t('Match screenshots', '看对局截图')}</button>
          <a href="#play">${icon('gamepad')}${t('Play against AI', '与 AI 对战')}</a>
        </div>
        ${cast ? `<button type="button" class="ar-caption" data-cast="arena" aria-haspopup="dialog">${icon('flag')}DeepSeek × Claude<span>${t('Fan art','角色插画')}</span>${icon('external')}</button>` :
          `<p class="ar-caption">${icon('flag')}${t('AI Kart', 'AI 卡丁车')}<span>${t('Concept art', '概念插画')}</span></p>`}
      </div>
    </section>
    <section class="ar-wrap ar-picks" aria-labelledby="ar-selection">
      <div class="ar-picks-top">
        <h2 id="ar-selection"><span class="ar-stripes" aria-hidden="true"></span>${t('Featured games', '精选游戏')}</h2>
        <a href="#games">${t('All games', '全部游戏')}${icon('arrow')}</a>
      </div>
      <div class="ar-grid">${games.map(feature).join('')}</div>
    </section>`;
}
