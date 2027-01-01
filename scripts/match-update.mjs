// Small previews of the actual Hall samples. Load on a deliberate click only.
export const sounds = [
  ['boost', 'Kart boost', '赛车加速'],
  ['chips', 'Poker chips', '德扑筹码'],
  ['goal', 'Goal', '进球欢呼'],
  ['shot', 'Gunshot', '开火'],
];

export function matchUpdate(t, total) {
  const play = '<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path d="M5 3.6q0-1.1 1.1-.5l10.5 6.1q1.15.8 0 1.6L6.1 17q-1.1.6-1.1-.5z"/><rect x="4" y="4" width="12" height="12" rx="2"/></svg>';
  const wave = '<svg aria-hidden="true" viewBox="0 0 28 24" width="23" height="21" stroke="currentColor" stroke-linecap="round" stroke-width="2.5"><path d="M2 10v4m5-9v14m5-17v20m5-15v10m5-12v14m4-9v4"/></svg>';
  return `<section class="hub-update" aria-labelledby="update-title">
    <div class="hub-update-text">
      <h3 id="update-title"><span>${t(total+' games',total+' 款游戏')}</span>${t('Follow the faces. Hear the action.', '认头像，听动静')}</h3>
      <p>${t(
        `In AI Kart, Skydeck Clash and Football, portraits follow players on screen. Five more games show them on player panels. Every game has sound effects. Press F8 in the game window to adjust the volume.`,
        `卡丁车、云台乱斗和足球里，头像跟着选手走。另有 5 款游戏在角色面板显示头像。所有游戏都有动作音效，在游戏窗口按 F8 就能调音量。`)}</p>
    </div>
    <div class="hub-samples" data-samples hidden role="group" aria-labelledby="listen-title">
      <strong id="listen-title">${wave}${t('Try the game sounds', '试听游戏原声')}</strong>
      <div class="hub-sample-keys">${sounds.map(([key,en,cn]) =>
        `<button type="button" data-sound="/media/${key}.wav" aria-pressed="false">${play}${t(en,cn)}</button>`).join('')}</div>
      <span role="status"></span>
    </div>
  </section>`;
}
