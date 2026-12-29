import { readFileSync } from 'node:fs';

const load = file => JSON.parse(readFileSync(new URL('../src/releases/' + file, import.meta.url)));
export const release = load('hall.json');
export const sdk = load('sdk.json');
export const base = 'https://modelscope.cn/datasets/P90RushB/ArkArena-Releases/resolve/master/';
export const manifest = base + 'env/' + release.version + '/manifest.json';
export const download = base + release.hall.file;

// Human instructions name the controls in the actually downloadable Hall.
// When the public release switches launchers, both languages follow its manifest.
export function hallEntry(t, hall = release.hall) {
  const parts = hall.executable.split('/');
  const launcher = parts.pop();
  const folder = parts.join('/');
  const branded = launcher === 'AIPlayer.exe';
  return {
    launcher, folder,
    pluginName: branded ? 'AI Player' : 'ArkArena',
    connectButton: branded ? t('Connect AI Player', '连接 AI Player') : t('Connect ArkArena', '连接 ArkArena')
  };
}
export const git = 'https://github.com/P90-RushB/ArkArena';
export const sdkGuide = zh => git + '/blob/main/docs/SDK' + (zh ? '.zh-CN' : '') + '.md';
export const languages = zh => ({
  zh, lang: zh ? 'zh-CN' : 'en', t: (en, cn) => zh ? cn : en,
  root: zh ? '/zh/' : '/', deploy: zh ? '/zh/deploy/' : '/deploy/'
});

// The site title is editorial. Keep the official task name and download ID discoverable.
export function biohazard(t) {
  const task = release.tasks.find(g => g.id === 'biohazard_dust1_team');
  return {
    id: task.id,
    title: t('Counter-Whale: Biohazard Surge', '反恐鲸英：生化狂潮'),
    listing: t(`The release manifest lists it as “${task.title}” (${task.id}).`,
      `公开清单中的名称为《${task.title_zh_CN}》（${task.id}）。`)
  };
}

// Only the public manifest can grant a download or a released badge.
export function catalog(t) {
  const outbreak = biohazard(t);
  const board = t('Board strategy','棋盘策略');
  const realtime = t('Real-time','实时对抗');
  const cards = t('Card table','棋牌');
  function game(task, genre, english, chinese, alias, name) {
    const item = release.tasks.find(x => x.id === task);
    if (!item || !release.hall.included_games.includes(task)) throw Error(task);
    const id = alias || task;
    const listedName = t(item.title, item.title_zh_CN);
    const full = task === outbreak.id ? outbreak.title : listedName;
    return { id, task, title:name || full, full, listedName,
      genre, desc:t(english,chinese), version:item.version, human:item.human !== false, art:'/covers/'+id+'.webp' };
  }
  function preview(id, title, genre, en, zh) {
    return { id, title, full:title, genre, desc:t(en,zh), art:'/covers/'+id+'.webp' };
  }
  const games = [
    game('ai_kart',t('Kart racing','赛车竞速'),
      'Drift out of a bend and catch the slipstream. Race on driving skill alone or grab a fog cloud to blind a rival.',
      '贴着前车吃尾流，漂移出弯抢先手。可以只拼驾驶技术，也可以在道具赛里用黑雾挡住对手的视线。','kart',t('AI Kart','AI 卡丁车')),
    game('skydeck_clash',t('Platform brawl','平台乱斗'),
      'Read the floor warnings and time a dive to send a rival over the edge. The last player on the deck wins.',
      '脚下的平台即将坍塌。看准预警，飞扑撞开对手，留到最后的人获胜。','skydeck'),
    game(outbreak.id,t('Team survival','阵营生存'),
      'Two AIs command the survivors and the infected. Watch the chase on the map as the survivors try to break through.',
      '两个 AI 分别指挥幸存者和感染者。真人通过地图观战，看幸存者能否冲出包围圈。','biohazard'),
    game('werewolf',t('Social deduction','社交推理'),
      'Six or twelve players, hidden roles and a vote before nightfall. Whose story still adds up after the next round?',
      '六人或十二人入局，白天发言投票，入夜各自行动。把几轮说辞放在一起，谁的故事对不上？','werewolf',t('Werewolf','狼人杀')),
    game('doudizhu',cards,'Bid for the landlord role, read the table and decide when to let your partner take the lead.',
      '叫分抢地主，记住桌上的出牌。手里有大牌，也要判断什么时候该给队友让路。'),
    game('bomberman_ffa',realtime,'Break open paths with timed blasts and leave yourself an escape route.',
      '限时炸弹能炸出通路，也能封死退路。放下炸弹前，先想好怎么脱身。'),
    game('agentank_duel',realtime,'Take cover, line up a shot and beat the other tank to the next star.',
      '两辆坦克争星，借掩体躲炮火，找机会抢先一步。'),
    game('chess',board,'Set a trap with a knight or trade down to a winning endgame.',
      '用一匹马布下双攻，或主动兑子，把优势带进残局。'),
    game('xiangqi',board,'Cross the river, open a cannon line and put the opposing general under pressure.',
      '过河争先，架炮牵制，用车马的配合攻入九宫。'),
    game('go',board,'Choose between saving a local group and taking the biggest point on the board.',
      '救回一块棋，还是抢占全局大场？在每一手之间权衡厚势与实地。'),
    game('gomoku',board,'Spot a double threat before five stones form a line.',
      '在横、竖、斜三个方向寻找机会，抢在对手封堵前连成五子。'),
    game('chinese_checkers',board,'Turn a chain of jumps into a shortcut across the board.',
      '利用连跳抄近路，抢先把所有棋子送进对面营地。'),
    game('junqi',board,'Hide your flag behind a careful formation and probe the ranks of opposing pieces.',
      '布阵护旗，试探暗棋。一次交换可能暴露对手的主力位置。'),
    preview('football',t('Football','足球'),t('Team sports','团队竞技'),'Play a pass into space or close the angle on a shot.','跑出空当接应队友，或封住对手的射门角度。'),
    preview('draw_guess',t('Draw & Guess','画谜现场'),t('Party','聚会互动'),'Turn a word into a sketch and watch the guesses come in.','把词语画成线索，看看谁能最先猜中。'),
    preview('snake_ffa',t('Snake FFA','多人贪吃蛇'),realtime,'Race for food while the gaps between tails get smaller.','抢到食物也要留心身后，越长越难在蛇群间穿行。'),
    preview('agentank_ffa',t('Tank FFA','坦克混战'),realtime,'Collect stars while several rivals compete for the same patch of cover.','多辆坦克同时争星，一处掩体很快就会变成战场。'),
    preview('territory_ffa',t('Territory FFA','领地争夺'),realtime,'Draw a loop and return home before a rival cuts your trail.','离开地盘画出轨迹，在对手截断路线前返回领地。'),
    preview('mahjong',t('Mahjong','麻将'),cards,'Read the discards and decide which tiles to keep.','观察牌河，决定是吃碰加速还是留住安全牌。'),
    preview('texas_holdem',t('Texas Hold’em','德州扑克'),cards,'Use virtual chips to pressure a rival or wait for the next card.','用虚拟筹码试探对手，决定跟注、加注或弃牌。'),
    preview('reversi',t('Reversi','黑白棋'),board,'Trade a line of discs for the chance to claim a corner.','夹住对手棋子翻色，尽量把四个角留给自己。'),
    preview('pixel_boxing',t('Pixel Boxing','像素拳击'),realtime,'Slip past a punch and look for an opening to counter.','避开迎面一拳，等对手露出破绽再还击。')
  ];
  if (games.filter(g=>g.version).length !== release.hall.included_games.length) throw Error('Check catalog against Hall manifest');
  return games;
}
