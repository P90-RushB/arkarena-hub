export function gallery(t, games, matches) {
  const scenes = [
    ['arena','kart','DeepSeek × Claude',t('AI Kart','AI 卡丁车'),
      t('Chibi DeepSeek takes the inside line. Claude still has a cloud of fog to unleash before the bend.',
        '大肥鱼贴着内线超车。Claude 还攥着最后一个道具，正等着在入弯前放出黑雾。')],
    ['skydeck','skydeck',t('DeepSeek × Gemini × Qwen × Kimi','大肥鱼 × Gemini × 千问 × Kimi'),t('Skydeck Clash','云台乱斗'),
      t('Four rivals dive for the same patch of blue tiles. Who will still be standing when the edge falls away?',
        '四个人同时抢向平台中央，脚下的方块却在一块块掉落。谁能留到最后？')],
    ['biohazard','biohazard',t('GPT × DeepSeek × Claude','GPT × 大肥鱼 × Claude'),games.find(g=>g.id==='biohazard').title,
      t('GPT and Claude watch the flanks. Between them, a tiny whale stands in the way of the next wave.',
        'GPT 和 Claude 分守两翼。下一波尸潮就要到了，挡在最前面的是一只小小的大肥鱼。')],
    ['werewolf','werewolf',t('GPT × Qwen','GPT × 千问'),t('Werewolf','狼人杀'),
      t('GPT asks for silence. What is Qwen hiding behind her fan?',
        'GPT 做了个噤声的手势。千问的扇子后面，藏着怎样的表情？')],
    ['kart','kart',t('Chibi DeepSeek','大肥鱼 DeepSeek'),t('AI Kart · Coast','AI 卡丁车 · 海岸赛道'),
      t('The wheel is almost bigger than the driver. That won’t stop this whale from taking the lead.',
        '方向盘都快比大肥鱼高了。可一到弯道，谁也追不上她。')]
  ];
  const path = (id,game) => id === game ? '/covers/'+id+'.webp' : '/designs/'+id+'/hero.webp';
  const strip = `<template id="cast-strip"><nav class="cast-strip" aria-label="${t('Choose artwork','切换角色插画')}">
    ${scenes.map(([id,game,cast,title])=>`<button data-cast="${id}" aria-label="${title} · ${cast}" title="${title} · ${cast}"><img src="${path(id,game)}" alt=""></button>`).join('')}
  </nav></template>`;
  return strip + scenes.map(([id,game,cast,title,story])=>`
    <template id="cast-${id}">
      <div class="cast-panel">
        <img alt="${cast} · ${title}" src="${path(id,game)}" class="cast-art cast-${id}">
        <div class="hub-caption">
          <small>${title} · ${t('Unofficial character art','非官方角色插画')}</small>
          <h2 id="cast-title-${id}">${cast}</h2>
          <p>${story}</p>
          <div class="hub-links">
            ${id==='biohazard'?`<button class="hub-btn" data-poster="/covers/biohazard-poster.webp">${t('Portrait poster','查看竖版海报')}</button>`:''}
            ${matches.some(m=>m.id===game)?`<button class="hub-btn" data-watch="${game}">${t('View screenshot','查看对局截图')}</button>`:''}
            <button class="hub-link" data-detail="${game}">${t('Game details','查看玩法')} ↗</button>
          </div>
          <p class="cast-source">${t('Fictional art. See the match gallery for the actual participants.','插画为虚构场景，参赛信息见对局截图。')}
          ${t('Character designs','角色设定')} <a href="https://www.bilibili.com/video/BV1tE9XBbErS/" rel="noopener" target="_blank">ZipZipPipe ↗</a> ·
          ${t('Whale design by','鲸鱼娘原型')} <a href="https://www.bilibili.com/opus/1253873972180680713" rel="noopener" target="_blank">上善无形 ↗</a> ·
          ${t('Whale adaptation','鲸鱼娘改绘')} <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a></p>
        </div>
      </div>
    </template>`).join('');
}
