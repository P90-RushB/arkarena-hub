// Standalone 9x9 free-style Gomoku illustration; no SDK, model, or network calls.
export const ROWS = 9;
export const COLS = 9;
export const createBoard = () => Array.from({ length: ROWS }, () => Array(COLS).fill(0));
export const legalMoves = board => board.flatMap((line, row) => line.flatMap((value, column) => value === 0 ? [{ row, column }] : []));
export function place(board, row, column, player) {
  if (!Number.isInteger(row) || !Number.isInteger(column) || row < 0 || row >= ROWS || column < 0 || column >= COLS || ![1, 2].includes(player) || board[row][column] !== 0) return null;
  board[row][column] = player;
  return { row, column };
}
export function winningCells(board, player) {
  for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
    if (board[row][col] !== player) continue;
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const cells = Array.from({ length: 5 }, (_, i) => [row + dr * i, col + dc * i]);
      if (cells.every(([r, c]) => r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player)) return cells;
    }
  }
  return [];
}
function strength(board, row, column, player) {
  let best = 0, total = 0;
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    let count = 1, opens = 0;
    for (const sign of [-1, 1]) {
      let r = row + dr * sign, c = column + dc * sign;
      while (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) { count++; r += dr * sign; c += dc * sign; }
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === 0) opens++;
    }
    const score = count >= 5 ? 100000 : opens ? [0, 1, 10, 100, 1600][count] * (opens === 2 ? 3 : 1) : 0;
    best = Math.max(best, score); total += score;
  }
  return { best, total };
}
export function chooseMove(board, player, turn = 0) {
  const legal = legalMoves(board);
  if (!legal.length) return null;
  if (legal.length === ROWS * COLS) return { row: 4, column: 4, reason: '从中央出发，保留多个延伸方向。' };
  const scores = legal.map(({ row, column }) => {
    const attack = strength(board, row, column, player);
    const defense = strength(board, row, column, 3 - player);
    const score = attack.best >= 100000 ? 1e9 : defense.best >= 100000 ? 1e8 : attack.total + defense.total * (player === 2 ? 1.15 : .9) + (8 - Math.abs(4 - row) - Math.abs(4 - column)) * .15 + ((turn * 7 + row * 3 + column * 11) % 13) / 100;
    return { row, column, score, attack, defense };
  }).sort((a, b) => b.score - a.score);
  const best = scores[0];
  return { row: best.row, column: best.column, reason: best.attack.best >= 100000 ? '抓住机会，连成五子。' : best.defense.best >= 100000 ? '挡住对手即将连成的五子。' : best.defense.total > best.attack.total ? '拦住一条有威胁的线路。' : '延伸自己的棋形，寻找连线机会。' };
}
