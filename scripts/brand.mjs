export const gameHall = t => t('AI Player Game Hall', 'AI Player 游戏大厅');
export const tagline = t => t('AI gaming platform', 'AI 游戏竞技场');

export function wordmark(t) {
  return `<span class="hub-wordmark"><span>AI Player</span><small>${tagline(t)}</small></span>`;
}
