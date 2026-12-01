import { ROWS, COLS, createBoard, legalMoves, place, winningCells, chooseMove } from './game.js';
import { translator } from './i18n.js';
const t = translator(document.documentElement.lang);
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
    cell.setAttribute('aria-label', t('cell', { row: r + 1, column: c + 1, stone: t(player === 1 ? 'coral' : player === 2 ? 'mint' : 'empty') }));
  });
  $('turn-counter').textContent = t(ended ? 'finished' : 'turn', { turn: ended ? turn : turn + 1 });
  $('watch-mode').classList.toggle('selected', mode === 'watch');
  $('play-mode').classList.toggle('selected', mode === 'play');
  $('watch-mode').setAttribute('aria-pressed', String(mode === 'watch'));
  $('play-mode').setAttribute('aria-pressed', String(mode === 'play'));
  $('player-one-name').textContent = mode === 'play' ? t('you') : 'CORAL';
  $('player-one-detail').textContent = t(mode === 'play' ? 'yourColor' : 'attacker');
  $('run-icon').textContent = mode === 'play' ? '↗' : ended ? '↻' : running ? 'Ⅱ' : '▶';
  $('run-text').textContent = t(mode === 'play' ? ended ? 'playAgain' : turn % 2 ? 'opponentTurn' : 'yourTurn' : ended ? 'watchAgain' : running ? 'pause' : turn > 0 ? 'resume' : 'play');
  $('run-button').disabled = mode === 'play' && !ended;
  $('mode-description').textContent = t(mode === 'play' ? 'clickEmpty' : 'local');
  $('status-indicator').classList.toggle('mint', turn % 2 === 1);
}
function applyMove(row, column, reason) {
  const player = turn % 2 + 1;
  const move = place(board, row, column, player);
  if (!move) return false;
  lastMove = move;
  turn++;
  winners = winningCells(board, player);
  const name = player === 1 ? mode === 'play' ? t('you') : 'CORAL' : 'MINT';
  if (winners.length) {
    ended = true; running = false; cancelTimer();
    setStatus(t(mode === 'play' ? player === 1 ? 'youWin' : 'youLose' : 'botWin', { name }));
  } else if (!legalMoves(board).length) {
    ended = true; running = false; cancelTimer();
    setStatus(t('draw'));
  } else if (mode === 'play' && player === 1) {
    setStatus(t('humanMove', { row: row + 1, column: column + 1 }));
  } else {
    setStatus(t('botMove', { name, row: row + 1, column: column + 1, reason: t(reason), next: mode === 'play' ? t('nextTurn') : '' }));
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
  setStatus(t(mode === 'play' ? 'readyPlay' : 'readyWatch'));
  render();
}
function humanMove(row, column) {
  if (mode !== 'play' || ended || turn % 2 !== 0) return;
  if (applyMove(row, column, '') && !ended) schedule();
}
function startWatch() {
  if (mode !== 'watch' || ended) reset('watch');
  running = true;
  setStatus(t('choosing'));
  render(); schedule();
}
$('watch-mode').addEventListener('click', () => { if (mode !== 'watch') reset('watch'); });
$('play-mode').addEventListener('click', () => { if (mode !== 'play') reset('play'); });
$('run-button').addEventListener('click', () => {
  if (mode === 'play' && ended) { reset('play'); return; }
  if (ended) { reset('watch'); startWatch(); return; }
  running = !running;
  if (running) { setStatus(t('choosing')); schedule(); }
  else { cancelTimer(); setStatus(t('paused', { turn })); }
  render();
});
$('reset-button').addEventListener('click', () => reset());
$('rules-button').addEventListener('click', () => {
  const open = $('rules-panel').hidden;
  $('rules-panel').hidden = !open;
  $('rules-button').setAttribute('aria-expanded', String(open));
});
$('card-watch').addEventListener('click', startWatch);
['hero-play', 'nav-web-play', 'card-play'].forEach(id => $(id).addEventListener('click', () => reset('play')));
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'watch' && running) {
    running = false; cancelTimer();
    setStatus(t('background')); render();
  }
});
// A paused opening position lets a first visitor see the interaction at a glance.
for (const [row, column] of [[4,4],[4,5],[3,4],[5,4],[3,3],[5,5],[2,4],[1,4]]) {
  lastMove = place(board, row, column, turn % 2 + 1); turn++;
}
render();
