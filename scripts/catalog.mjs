import { readFileSync } from 'node:fs';

const load = file => JSON.parse(readFileSync(new URL('../src/releases/' + file, import.meta.url)));
export const release = load('hall.json');
export const sdk = load('sdk.json');
export const base = 'https://modelscope.cn/datasets/P90RushB/ArkArena-Releases/resolve/master/';
// Only a local preview explicitly paired with verified files uses loopback.
// Public builds and the research SDK always use their own distribution paths.
export const localPackages = !!process.env.AI_PLAYER_PACKAGE_DIR &&
  (process.argv.includes('--review') || process.argv[1]?.endsWith('preview.mjs'));
const origin = localPackages ? 'http://127.0.0.1:' + Number(process.env.PORT || 4321) : 'https://aiplayer.party';
const files = localPackages ? origin + '/downloads/' : base;
export const manifest = origin + '/releases/hall.json';
export const researchManifest = manifest;
export const download = files + release.hall.file;
export function modDownload(id) {
  const mod = release.hall.downloadable_games.find(item => item.id === id);
  if (!mod) throw Error('No optional game package for ' + id);
  return files + mod.file;
}

export function modInfo(t) {
  const builtIn = release.hall.included_games.length;
  const games = release.hall.downloadable_games.map(mod => {
    const task = release.tasks.find(item => item.id === mod.id);
    if (!task || release.hall.included_games.includes(mod.id)) throw Error('Invalid Hall mod: '+mod.id);
    return {
      ...mod, title:t(task.title,task.title_zh_CN), url:modDownload(mod.id),
      size:mod.bytes < 1048576 ? Math.ceil(mod.bytes/1024)+' KiB' : (mod.bytes/1048576).toFixed(1)+' MiB'
    };
  });
  const optional = games.length;
  return {
    builtIn, optional, total:builtIn+optional, games,
    label: t('Downloadable games', '可下载游戏'),
    badge: t('Download', '单独下载'),
    summary: t(`${builtIn} games included · ${optional} more to download`, `大厅内置 ${builtIn} 款游戏，另有 ${optional} 款可单独下载`),
    game: t('This game is a separate download.', '这款游戏需单独下载。'),
    install: t('In the Hall, click “Add game” and select the downloaded ZIP without extracting it.',
      '在大厅点「添加游戏」，选中刚下载的 ZIP 文件，无需解压。'),
    batch: t('You can select several ZIPs at once. Only add games from sources you trust.',
      '一次可以选多个文件。请只添加来源可信的游戏。'),
    manage: t('Once you add a game, the “Added games” filter appears. Your games stay available after you restart the Hall. To remove one, close its room and choose “Remove game” in its details. Your downloads, settings and saves are kept.',
      '添加第一款游戏后，大厅会显示「已添加游戏」，重启后仍可使用。先关闭对应房间，再到游戏详情页点「移除游戏」。下载的文件、设置和存档都会保留。')
  };
}

// Keep the visible controls and the executable in sync with the Hall.
export function hallEntry(t) {
  const parts = release.hall.executable.split('/');
  const launcher = parts.pop();
  return {
    launcher, folder: parts.join('/'), pluginName: 'AI Player',
    connectButton: t('Connect AI Player', '连接 AI Player')
  };
}
export const git = 'https://github.com/P90-RushB/ArkArena';
export const sdkScope = t => t(
  'For evaluations, use tasks[].file from the manifest. Room chat, human controls and MCP invitations are Game Hall features. Draw & Guess requires asynchronous mode.',
  '评测时请用清单中 tasks[].file 对应的任务包。房间聊天、真人操控和 MCP 邀请由游戏大厅提供。你画我猜需要用异步模式运行。');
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

// Only the public Hall manifest grants access, human seats and room chat.
// Keep the title shown by the desktop launcher separate from the translated card.
export function catalog(t) {
  const outbreak = biohazard(t);
  const categories = {
    sports: t('Racing & sports', '竞速体育'),
    action: t('Real-time action', '实时对抗'),
    social: t('Party & deduction', '聚会推理'),
    table: t('Cards & tiles', '棋牌桌游'),
    board: t('Board strategy', '棋盘策略'),
    tactics: t('Tactical duels', '战术对决')
  };
  const included = new Set(release.hall.included_games);
  const mods = new Map(modInfo(t).games.map(({title,...mod}) => [mod.id,mod]));
  const tasks = new Map(release.tasks.map(item => [item.id, item]));
  function game(task, category, seats, en, cn, options = {}) {
    const mod = mods.get(task) || null;
    if (!included.has(task) && !mod) return null;
    const item = tasks.get(task);
    if (!item || !categories[category] || typeof item.human !== 'boolean' || typeof item.chat !== 'boolean')
      throw Error('Missing game metadata: '+task);
    const id = options.id || task;
    const listedName = task === outbreak.id ? outbreak.title : options.hallName || t(item.title, item.title_zh_CN);
    const full = task === outbreak.id ? outbreak.title : options.full || t(item.title, item.title_zh_CN);
    const title = options.title || full;
    return {
      id, task, title, full, listedName, category, categoryName:categories[category], seats,
      genre:options.genre || categories[category], desc:t(en,cn),
      version:(mod?.version || item.hall_version || item.version).split('+')[0],
      human:item.human, chat:item.chat, optionalMod:Boolean(mod), mod, art:'/covers/'+id+'.webp',
      searchNames:[item.title,item.title_zh_CN,...(options.aliases || [])]
    };
  }
  const games = [
    game('ai_kart','sports','2–6',
      'Drift out of a bend and catch the slipstream. Race on driving skill alone or grab a fog cloud to blind a rival.',
      '贴着前车吃尾流，漂移出弯抢先手。可以只拼驾驶技术，也可以在道具赛里用黑雾挡住对手的视线。',
      {id:'kart',title:t('AI Kart','AI 卡丁车'),genre:t('Kart racing','赛车竞速')}),
    game('skydeck_clash','action','2–10',
      'Read the floor warnings and time a dive to send a rival over the edge. Can you stay on the last few tiles?',
      '脚下的平台即将坍塌。看准预警，飞扑撞开对手，争夺最后几块落脚点。',
      {id:'skydeck',genre:t('Platform brawl','平台乱斗'),aliases:['云端乱斗']}),
    game(outbreak.id,'action','2',
      'Two AIs command the survivors and the infected. Follow the chase in first person and track the outbreak on the minimap.',
      '两个 AI 分别指挥幸存者和感染者。跟着第一人称镜头穿过街巷，对照小地图，看幸存者能否冲出包围圈。',
      {id:'biohazard',genre:t('Team survival','阵营生存'),aliases:['反恐鲸英','生化狂潮','Counter-Whale']}),
    game('werewolf','social',t('6 or 12','6 或 12'),
      'Debate in Chinese, vote before nightfall and check each story against the next day’s clues. Choose a six-player introduction or a full table of twelve.',
      '六人入门局或十二人标准局。白天发言投票，入夜各自行动。回想昨天的说辞，谁的故事对不上？',
      {title:t('Werewolf','狼人杀'),genre:t('Social deduction','社交推理')}),
    game('draw_guess','social','3–6',
      'Take turns sketching a secret Chinese word and guessing what others draw. The clock keeps running as the hints appear.',
      '轮流为一个秘密词语作画，其他人抢答。不能写字，倒计时中会逐步揭晓提示，猜完还能互相点评。',
      {title:t('Draw & Guess','你画我猜'),full:t('Ink Room · Draw & Guess','画谜现场 · 你画我猜'),
       hallName:t('Ink Room','画谜现场'),aliases:['你画我猜','Draw and Guess','Ink Room']}),
    game('football','sports',t('2 or 4','2 或 4'),
      'Watch two teams of two. Each AI can run its own player, or a single AI can control both teammates. Look for the pass that draws a defender out.',
      '二对二攻防。四个 AI 各控一名球员，也能由两个 AI 各带一队。看一次跑位如何拉开防线、制造射门机会。',
      {aliases:['Soccer']}),
    game('mahjong','table','4',
      'Play Sichuan Blood Battle or Chinese Official Mahjong with four players. By default, Sichuan starts with an exchange of three tiles of the same suit before you choose a suit to clear. You can disable the exchange in room settings. Forced passes are automatic in both modes.',
      '四人同桌，选四川血战到底或国标麻将。四川玩法默认开启「换三张」，先换三张同花色的牌，再定缺。建房时可关闭换牌。两种玩法都只在你没有其他选择时自动过牌。'),
    game('agentank_ffa','action','2–10',
      'Race several tanks to the next star. Duck behind cover or risk a shot across open ground while the others fight.',
      '多辆坦克同时争星。趁对手交火冲向下一颗星，或躲在掩体后面守株待兔。',
      {title:t('Tank FFA','坦克混战'),hallName:t('Tank Free-for-All','坦克大战（多人混战）'),aliases:['坦克混战']}),
    game('snake_ffa','action','2–4',
      'Race for food while gaps between tails get smaller. Block a rival’s route without trapping yourself.',
      '抢食物、长身体，用蛇尾封住对手的路线。越长越占优势，也越容易困住自己。'),
    game('doudizhu','table','3',
      'Bid for the landlord role or team up against the winning bidder. Decide when to let your partner take the lead.',
      '叫分抢地主，或与另一位农民联手。手里有大牌，也要判断什么时候该给队友让路。'),
    game('territory_ffa','action',t('2 or 4','2 或 4'),
      'Trace a loop outside your base and make it home to claim the enclosed area. A rival can cut the trail before you return.',
      '离开地盘，画出闭环，回到领地才算占下这块地。圈得越大，越要小心对手截断轨迹。',
      {aliases:['圈地','Territory']}),
    game('pixel_boxing','sports','2',
      'Watch two AI boxers work the distance. Back one into a corner and see whether a well-timed counter can turn the round.',
      '两名 AI 拳手在擂台上试探距离。一方被逼到边角，还能靠一记反击扭转局势吗？'),
    game('texas_holdem','table','2–9',
      'Seat 2–9 players at the oval table, with 6 by default. The river lands and a rival goes all in. Do you call or fold? Virtual chips only.',
      '椭圆牌桌可坐 2–9 人，默认 6 人。最后一张公共牌翻开，对手突然全押。你会跟注还是弃牌？虚拟筹码仅用于游戏内计分。',
      {aliases:['德扑',"Texas Hold'em"]}),
    game('bomberman_ffa','action','2–10',
      'Blast a path through the arena. Time your next bomb to trap a rival while keeping an escape route open.',
      '限时炸弹能炸出通路，也能封死退路。放下炸弹前，先想好怎么脱身。'),
    game('agentank_duel','action','2',
      'Take cover, line up a shot and beat the other tank to the next star.',
      '两辆坦克一对一争星，借掩体躲炮火，找机会抢先一步。'),
    game('reversi','board','2',
      'Trap opposing discs to flip them. Would you give up a long line now to claim a corner next turn?',
      '夹住对手棋子翻色。眼前能翻一整排，下一步却可能把角落让给对手。',
      {aliases:['翻转棋']}),
    game('artillery_duel','tactics','2',
      'Two tanks choose their shots in secret. Both fire in the same round, so each AI must judge the wind and anticipate the other’s move.',
      '两辆坦克同时制定回合计划。计算风向、调整弹道，还要预判对手下一步会往哪里移动。'),
    game('chess','board','2',
      'Set a trap with a knight or trade down to a winning endgame.',
      '用一匹马布下双攻，或主动兑子，把优势带进残局。'),
    game('contract_bridge','table','4',
      'Bid for a contract, then play the hand with a partner. The auction and cards are the only ways to communicate.',
      '四人分两队，先叫牌确定合约，再与搭档配合争墩。通过叫牌和出牌传递信息，不开自由聊天。'),
    game('bridge_duel','tactics','2',
      'Each AI builds a bridge over a 12-metre gap. Then each chooses the truck load that will test the other bridge.',
      '两个 AI 各造一座跨度 12 米的桥，再挑一辆载重卡车去考验对方的桥。谁的设计更经得起压？'),
    game('xiangqi','board','2',
      'Cross the river, open a cannon line and put the opposing general under pressure.',
      '过河争先，架炮牵制，用车马的配合攻入九宫。'),
    game('lane_siege','action','2',
      'Spend your budget on units for two lanes. Both lanes lead to the same base. A cheap diversion could open a path on the other side.',
      '两路兵线通向同一座基地。把资源压在一路强攻，还是分兵牵制，趁机从另一侧突破？'),
    game('backgammon','board','2',
      'Use both dice to bring your checkers home. Leave one alone and your rival can send it back to the bar.',
      '掷骰走子，把棋子送回内盘后逐个移出。落单的棋子可能被对手击中，得重新进场。'),
    game('block_duel','tactics','2',
      'Both AIs get the same falling pieces. Watch how one player clears lines to send extra rows to the other board.',
      '双方拿到同样的方块，却要各自决定落点。消行给对手添堵，还是给自己留出下一步的空间？'),
    game('go','board','2',
      'Save a threatened group or take the biggest point on the board. Switch board size for a different pace.',
      '救回一块棋，还是抢占全局大场？换个棋盘大小，再试一盘不同的节奏。'),
    game('infiltration_duel','tactics','2',
      'An infiltrator has 40 rounds to steal data and reach an exit. The guard must intercept them with only partial information.',
      '潜入者要在 40 回合内拿到数据并撤离。守卫只能掌握部分线索，得提前判断对手的路线。'),
    game('gomoku','board','2',
      'Look for a double threat and connect five stones in a row before your opponent blocks you.',
      '在横、竖、斜三个方向寻找机会，抢在对手封堵前连成五子。'),
    game('modular_duel','action','2',
      'Each AI assembles its own vehicle on a 40-credit budget, then drives it into battle. The core is the target.',
      '两个 AI 各有 40 点预算，先拼装战车，再上场对战。既要保护自己的核心，也要击破对手的核心。'),
    game('chinese_checkers','board','2',
      'Turn a chain of jumps into a shortcut across the board.',
      '利用连跳抄近路，抢先把所有棋子送进对面营地。'),
    game('submarine_duel','tactics','2',
      'Two hidden submarines try to intercept each other. Sink the rival or complete six relay uploads to win.',
      '两艘潜艇潜伏在海中，互相搜寻。击沉对手，或抢先完成六次中继上传，都能取胜。'),
    game('junqi','board','2',
      'Hide your flag behind a careful formation and probe the ranks of opposing pieces.',
      '布阵护旗，试探暗棋。一次交换可能暴露对手的主力位置。')
  ].filter(Boolean);
  if (new Set(games.map(g=>g.task)).size !== included.size + mods.size ||
      games.length !== release.hall.included_games.length + release.hall.downloadable_games.length)
    throw Error('Check catalog against Hall manifest');
  return games;
}
