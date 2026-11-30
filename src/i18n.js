// Both static pages share this complete set of interactive strings.
export const messages = {
  en: {
    cell: 'Row {row}, column {column}: {stone}', coral: 'coral', mint: 'mint', empty: 'empty',
    finished: '{turn} moves · finished', turn: 'Move {turn}', you: 'YOU',
    yourColor: 'Coral · you play first', attacker: 'Attacking rule bot',
    playAgain: 'Play again', opponentTurn: 'Bot’s turn', yourTurn: 'Your turn',
    watchAgain: 'Watch again', pause: 'Pause demo', resume: 'Resume demo', play: 'Play demo',
    clickEmpty: 'Choose an empty point', local: 'Runs in your browser',
    youWin: 'You win! Five in a row. Nicely played.',
    youLose: 'MINT made five in a row. Try a different opening?',
    botWin: '{name} made five in a row and won this local demo.',
    draw: 'The board is full. This game is a draw.',
    humanMove: 'You played row {row}, column {column}. MINT is choosing a move…',
    botMove: '{name} → row {row}, column {column}. {reason}{next}',
    nextTurn: ' Your turn.',
    readyPlay: 'Your turn. Choose an empty point for your coral stone.',
    readyWatch: 'Press play to watch two rule bots compete.',
    choosing: 'The rule bot is choosing a move. You can pause at any time.',
    paused: 'Paused after {turn} moves. Resume the demo or start again.',
    background: 'The page moved to the background, so the demo paused. Press resume to continue.',
    reasonCenter: 'Start in the center to keep several directions open.',
    reasonWin: 'Take the chance to make five in a row.',
    reasonBlock: 'Block the opponent’s immediate five-in-a-row threat.',
    reasonDefend: 'Block a threatening line.',
    reasonExtend: 'Extend a line and look for a connection.',
  },
  'zh-CN': {
    cell: '第 {row} 行，第 {column} 列：{stone}', coral: '珊瑚色', mint: '薄荷色', empty: '空位',
    finished: '{turn} 手 · 已结束', turn: '第 {turn} 手', you: '你',
    yourColor: '珊瑚色 · 你先手', attacker: '进攻型规则机器人',
    playAgain: '再来一局', opponentTurn: '对手回合', yourTurn: '你的回合',
    watchAgain: '再看一局', pause: '暂停演示', resume: '继续演示', play: '播放演示',
    clickEmpty: '点击棋盘空位', local: '浏览器内运行',
    youWin: '你赢了！五子相连，漂亮的一局。',
    youLose: 'MINT 连成五子。换个开局，再挑战一次？',
    botWin: '{name} 连成五子，赢下这场本地演示。',
    draw: '棋盘已满，这局平手。双方都守住了阵地。',
    humanMove: '你落在第 {row} 行 {column} 列。MINT 正在选择落点…',
    botMove: '{name} → 第 {row} 行 {column} 列。{reason}{next}',
    nextTurn: ' 轮到你了。',
    readyPlay: '轮到你了。点击空位，放下你的珊瑚色棋子。',
    readyWatch: '点击播放，观看两位规则机器人交锋。',
    choosing: '规则机器人正在选择落点。你可以随时暂停。',
    paused: '演示已暂停。当前共 {turn} 手，可继续播放或重新开始。',
    background: '页面已切到后台，演示暂停。点击继续演示。',
    reasonCenter: '从中央出发，保留多个延伸方向。',
    reasonWin: '抓住机会，连成五子。',
    reasonBlock: '挡住对手即将连成的五子。',
    reasonDefend: '拦住一条有威胁的线路。',
    reasonExtend: '延伸自己的棋形，寻找连线机会。',
  },
};
export function translator(language) {
  const strings = messages[language] || messages.en;
  return (key, values = {}) => {
    if (!(key in strings)) throw new Error(`Unknown translation key: ${key}`);
    return strings[key].replace(/\{(\w+)\}/g, (_, name) => {
      if (!(name in values)) throw new Error(`Missing translation parameter: ${name}`);
      return String(values[name]);
    });
  };
}
