import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBoard, place, winningCells, legalMoves, chooseMove } from '../src/game.js';

test('rejects invalid or occupied moves without changing the board', () => {
  const board = createBoard();
  assert.equal(place(board, -1, 0, 1), null);
  assert.equal(place(board, 0, 9, 1), null);
  assert.equal(place(board, 0, 0, 3), null);
  assert.equal(place(board, .5, 0, 1), null);
  assert.equal(legalMoves(board).length, 81);
  place(board, 4, 4, 1);
  assert.equal(place(board, 4, 4, 2), null);
  assert.equal(board[4][4], 1);
  assert.equal(legalMoves(board).length, 80);
});
test('recognizes horizontal, vertical and both diagonal five-in-a-row', () => {
  for (const [r,c,dr,dc] of [[0,0,0,1],[0,8,1,0],[0,0,1,1],[0,8,1,-1]]) {
    const board = createBoard();
    for (let i=0;i<4;i++) place(board,r+dr*i,c+dc*i,1);
    assert.deepEqual(winningCells(board,1),[]);
    place(board,r+dr*4,c+dc*4,1);
    assert.equal(winningCells(board,1).length,5);
    assert.deepEqual(winningCells(board,2),[]);
  }
});
test('bot wins immediately and blocks an immediate loss', () => {
  for (const player of [1,2]) {
    const board=createBoard();
    for(let i=0;i<4;i++) place(board,0,i,player);
    assert.deepEqual(chooseMove(board,player).column,4);
    const defense=chooseMove(board,3-player);
    assert.equal(defense.row,0);assert.equal(defense.column,4);
  }
});
test('bot does not mutate input and finishes complete legal matches', () => {
  for(let variation=0;variation<25;variation++) {
    const board=createBoard();
    if(variation) place(board,variation%9,Math.floor(variation/9),1);
    let turn=variation?1:0;
    for(;turn<81;turn++) {
      const player=turn%2+1;
      const before=JSON.stringify(board);
      const move=chooseMove(board,player,turn+variation);
      assert.equal(JSON.stringify(board),before);
      assert.ok(move);
      assert.ok(place(board,move.row,move.column,player));
      if(winningCells(board,player).length) break;
    }
    assert.ok(turn<=81);
  }
});
test('full board has no available move', () => {
  const board=Array.from({length:9},()=>Array(9).fill(1));
  assert.deepEqual(legalMoves(board),[]);
  assert.equal(chooseMove(board,2),null);
});
