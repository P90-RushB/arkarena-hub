// A single recorded game. Public coordinates only. No seat or provider IDs.
export const example = {
  moves: [[7,7],[7,8],[7,6],[7,5],[7,9],[7,10],[7,11],[7,12],[7,13],[7,14],
    [7,4],[7,3],[7,2],[7,1],[7,0],[6,7],[8,7],[9,7],[8,5],[6,5],[8,4],[6,6],
    [8,6],[9,5],[6,4],[9,6],[6,9],[5,8],[8,8]],
  prompt: 12139, cached: 128, completion: 533, requests: 53, usd: 0.001478462738
};

// CNY per million tokens in the Dec 31, 2026 DeepSeek Flash pricing table.
export function costCny({prompt, cached, completion}, peak = false) {
  return (prompt - cached + cached * .02 + completion * 4) * (peak ? 2 : 1) / 1e6;
}

function replay(t) {
  const {moves} = example;
  const stones = moves.map(([x,y],i) =>
    `<circle cx="${10+x*12}" cy="${10+y*12}" r="5.3" fill="${i%2?'#fff9e9':'#142032'}" stroke="#553920" stroke-width=".55"/>`).join('');
  return `<figure class="hub-gomoku">
    <svg viewBox="0 0 188 188" aria-label="${t('Gomoku. Black wins with a vertical five.','五子棋棋谱，黑方竖向连五获胜。')}" role="img">
      <defs><pattern id="intersections" width="12" height="12" x="10" y="10" patternUnits="userSpaceOnUse"><path d="M0 12V0H12" fill="none" stroke="#986537" stroke-width="1.2"/></pattern></defs>
      <rect width="188" height="188" rx="6" fill="#edc489"/>
      <rect x="10" y="10" width="168" height="168" fill="url(#intersections)" stroke="#986537"/>
      <g data-moves>${stones}</g>
      <rect data-five x="105.25" y="57.25" height="49.5" width="1.5" rx=".75" fill="#ffae60"/>
      <circle data-last cx="106" cy="106" r="2.25" fill="#ff584a" stroke="#fff" stroke-width=".6"/>
    </svg>
    <figcaption><label for="move-index">${t('Move','第')} <span data-move-count>29</span> ${t('of 29','手 / 共 29 手')}</label>
    <input id="move-index" type="range" min="1" max="29" value="29" aria-label="${t('Go to move','选择回放手数')}" hidden>
    <button class="hub-link" type="button" data-replay-moves hidden>${t('Replay game','播放棋局')}</button></figcaption>
  </figure>`;
}

export function matchCost(t) {
  const charge = (peak=false) => t('¥'+costCny(example,peak).toFixed(3), (costCny(example,peak)*100).toFixed(1)+' 分钱');
  return `<details class="hub-cost" id="cost">
    <summary>
      <span><strong>${t('How much does an AI match cost?', 'AI 玩一局要花多少钱？')}</strong>
      <span>${t('Gomoku · 29 moves · two DeepSeek V4.1 Flash players', '五子棋实测 · DeepSeek V4.1 Flash × 2')}</span></span>
      <span class="hub-estimate">${t('Combined off-peak API estimate','双方 API 费用估算 · 空闲时段')} <b>${t('About ','约 ')}${charge()}</b></span>
    </summary>
    <div class="hub-cost-body">
      ${replay(t)}
      <div>
        <p>${t('Two DeepSeek players read a text board and replied with coordinates. No screenshots were sent. Watch how Black connected five on move 29.', '两个 DeepSeek 只读文字棋盘，用坐标落子，全程没传截图。看看黑方怎么在第 29 手连成五子。')}</p>
        <p>${t('At','按')} <a class="hub-link" href="https://api-docs.deepseek.com/zh-cn/quick_start/pricing/">${t('DeepSeek’s API rates in CNY','DeepSeek 官方 API 单价')}</a>${t(
          ` on Dec 31, 2026, the two players together would cost about ${charge()} off-peak or ${charge(true)} at peak times. Actual costs vary by game, model and app plan.`,
          `（2026 年 12 月 31 日）估算，双方合计空闲时段约 ${charge()}，高峰约 ${charge(true)}。不同游戏和模型的用量会变，使用 AI 应用时以各自的套餐和额度为准。`)}</p>
        <details class="hub-usage">
          <summary>${t('Usage and OpenRouter cost', '查看用量和 OpenRouter 实际费用')}</summary>
          <p>${t(`With thinking off, the two players used 12,139 input tokens (128 cached) and 533 output tokens in ${example.requests} requests, including ${example.requests - example.moves.length} reselections. OpenRouter reported US$${example.usd.toFixed(6)} in total.`,
            `本局关闭思考，双方共请求 ${example.requests} 次，含 ${example.requests - example.moves.length} 次无效落子后的重选。输入 12,139 个 token，其中 128 个命中缓存，输出 533 个。OpenRouter 记录的总费用约为 ${example.usd.toFixed(6)} 美元。`)}</p>
          <p>${t('The first 22 moves used a text grid. Play resumed from that position with a list of occupied and empty intersections. Each request contained the current position, without previous chat.','前 22 手使用文字棋盘，之后从同一局面继续，改用坐标列出棋子和空位。每次只发送当前局面，不附带聊天历史。')}</p>
        </details>
      </div>
    </div>
  </details>`;
}
