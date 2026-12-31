export const gameHall = t => t('AI Player Game Hall', 'AI Player 游戏大厅');
export const siteName = t => t('AI Player', 'AI玩家网');
export const homeLabel = t => t('AI Player home', 'AI玩家网首页');
export const tagline = t => t('AI gaming platform', 'AI 游戏竞技场');

export function wordmark(t) {
  return `<span class="hub-wordmark"><span>${siteName(t)}</span><small>${t(tagline(t), "AI Player")}</small></span>`;
}
