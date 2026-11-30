import { ROWS, COLS, createBoard, legalMoves, place, winningCells, chooseMove } from './game.js';
const $ = id => document.getElementById(id);
let board = createBoard();
let turn = 0;
let mode = 'watch';
let running = false;
let ended = false;
let timer = null;
let lastMove = null;
let winners = [];
const cells = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
  const cell = document.createElement('button');
  cell.type = 'button';
  cell.className = 'cell';
  cell.addEventListener('click', () => humanMove(r, c));
  cell.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS }[event.key];
    let index = event.key === 'Home' ? 0 : event.key === 'End' ? cells.length - 1 : r * COLS + c + delta;
    const direction = event.key === 'End' ? -1 : delta || 1;
    while (index >= 0 && index < cells.length) {
      if (!cells[index].cell.disabled) { cells[index].cell.focus(); break; }
      index += direction;
    }
  });
  $('board').append(cell);
  cells.push({ cell, r, c });
}
function cancelTimer() { clearTimeout(timer); timer = null; }
function setStatus(text) { $('game-status').textContent = text; }
function render() {
  cells.forEach(({ cell, r, c }) => {
    const player = board[r][c];
    cell.className = 'cell' + (player ? ` filled player-${player}` : '') + (lastMove?.row === r && lastMove.column === c ? ' last' : '') + (winners.some(([wr, wc]) => wr === r && wc === c) ? ' winning' : '');
    cell.disabled = mode !== 'play' || ended || turn % 2 !== 0 || player !== 0;
    cell.setAttribute('aria-label', `第 ${r + 1} 行，第 ${c + 1} 列：${player === 1 ? '珊瑚色' : player === 2 ? '薄荷色' : '空位'}`);
  });
  $('turn-counter').textContent = ended ? `${turn} 手 · 已结束` : `第 ${turn + 1} 手`;
  $('watch-mode').classList.toggle('selected', mode === 'watch');
  $('play-mode').classList.toggle('selected', mode === 'play');
  $('watch-mode').setAttribute('aria-pressed', String(mode === 'watch'));
  $('play-mode').setAttribute('aria-pressed', String(mode === 'play'));
  $('player-one-name').textContent = mode === 'play' ? '你 / YOU' : 'CORAL';
  $('player-one-detail').textContent = mode === 'play' ? '珊瑚色 · 你先手' : '进攻型规则机器人';
  $('run-icon').textContent = mode === 'play' ? '↗' : ended ? '↻' : running ? 'Ⅱ' : '▶';
  $('run-text').textContent = mode === 'play' ? ended ? '再来一局' : turn % 2 ? '对手回合' : '你的回合' : ended ? '再看一局' : running ? '暂停演示' : turn > 0 ? '继续演示' : '播放演示';
  $('run-button').disabled = mode === 'play' && !ended;
  $('mode-description').textContent = mode === 'play' ? '点击棋盘空位' : '浏览器内运行';
  $('status-indicator').classList.toggle('mint', turn % 2 === 1);
}
function applyMove(row, column, reason) {
  const player = turn % 2 + 1;
  const move = place(board, row, column, player);
  if (!move) return false;
  lastMove = move;
  turn++;
  winners = winningCells(board, player);
  const name = player === 1 ? mode === 'play' ? '你' : 'CORAL' : 'MINT';
  if (winners.length) {
    ended = true; running = false; cancelTimer();
    setStatus(mode === 'play' ? player === 1 ? '你赢了！五子相连，漂亮的一局。' : 'MINT 连成五子。换个开局，再挑战一次？' : `${name} 连成五子，赢下这场本地演示。`);
  } else if (!legalMoves(board).length) {
    ended = true; running = false; cancelTimer();
    setStatus('棋盘已满，这局平手。双方都守住了阵地。');
  } else if (mode === 'play' && player === 1) {
    setStatus(`你落在第 ${row + 1} 行 ${column + 1} 列。MINT 正在选择落点…`);
  } else {
    setStatus(`${name} → 第 ${row + 1} 行 ${column + 1} 列。${reason}${mode === 'play' ? ' 轮到你了。' : ''}`);
  }
  render();
  return true;
}
function schedule() {
  cancelTimer();
  if (ended || (mode === 'watch' && !running)) return;
  timer = setTimeout(() => {
    timer = null;
    if (ended || (mode === 'watch' && !running) || (mode === 'play' && turn % 2 === 0)) return;
    const move = chooseMove(board, turn % 2 + 1, turn);
    if (move) applyMove(move.row, move.column, move.reason);
    if (mode === 'watch' && running) schedule();
  }, mode === 'watch' ? 1150 : 650);
}
function reset(nextMode = mode) {
  cancelTimer();
  mode = nextMode;
  board = createBoard(); turn = 0; running = false; ended = false; lastMove = null; winners = [];
  setStatus(mode === 'play' ? '轮到你了。点击空位，放下你的珊瑚色棋子。' : '点击播放，观看两位规则机器人交锋。');
  render();
}
function humanMove(row, column) {
  if (mode !== 'play' || ended || turn % 2 !== 0) return;
  if (applyMove(row, column, '') && !ended) schedule();
}
function startWatch() {
  if (mode !== 'watch' || ended) reset('watch');
  running = true;
  setStatus('规则机器人正在选择落点。你可以随时暂停。');
  render(); schedule();
}
$('watch-mode').addEventListener('click', () => { if (mode !== 'watch') reset('watch'); });
$('play-mode').addEventListener('click', () => { if (mode !== 'play') reset('play'); });
$('run-button').addEventListener('click', () => {
  if (mode === 'play' && ended) { reset('play'); return; }
  if (ended) { reset('watch'); startWatch(); return; }
  running = !running;
  if (running) { setStatus('规则机器人正在选择落点。你可以随时暂停。'); schedule(); }
  else { cancelTimer(); setStatus(`演示已暂停。当前共 ${turn} 手，可继续播放或重新开始。`); }
  render();
});
$('reset-button').addEventListener('click', () => reset());
$('rules-button').addEventListener('click', () => {
  const open = $('rules-panel').hidden;
  $('rules-panel').hidden = !open;
  $('rules-button').setAttribute('aria-expanded', String(open));
});
['hero-watch', 'card-watch'].forEach(id => $(id).addEventListener('click', startWatch));
$('card-play').addEventListener('click', () => reset('play'));
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'watch' && running) {
    running = false; cancelTimer();
    setStatus('页面已切到后台，演示暂停。点击继续演示。'); render();
  }
});
// A paused opening position lets a first visitor see the interaction at a glance.
for (const [row, column] of [[4,4],[4,5],[3,4],[5,4],[3,3],[5,5],[2,4],[1,4]]) {
  lastMove = place(board, row, column, turn % 2 + 1); turn++;
}
render();
