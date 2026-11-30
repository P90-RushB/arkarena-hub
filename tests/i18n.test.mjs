import { test } from 'node:test';
import assert from 'node:assert/strict';
import { messages, translator } from '../src/i18n.js';
import { createBoard, place, chooseMove, winningCells } from '../src/game.js';

test('English and Chinese cover the same interactive keys and parameters',()=>{
  assert.deepEqual(Object.keys(messages.en).sort(),Object.keys(messages['zh-CN']).sort());
  const parameters=text=>[...text.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort();
  for(const key of Object.keys(messages.en)){
    assert.deepEqual(parameters(messages.en[key]),parameters(messages['zh-CN'][key]),key);
    for(const locale of ['en','zh-CN']){
      const values=Object.fromEntries(parameters(messages[locale][key]).map(name=>[name,'test']));
      const text=translator(locale)(key,values);
      assert.ok(text.trim(),`${locale}: ${key}`);
      assert.ok(!/\{\w+\}/.test(text),`${locale}: ${key}`);
    }
    assert.ok(!/\p{Script=Han}/u.test(messages.en[key]),key);
  }
});
test('locale fallback is English and missing strings fail visibly',()=>{
  assert.equal(translator('fr')('play'),messages.en.play);
  assert.throws(()=>translator('en')('missing'),/Unknown translation key/);
  assert.throws(()=>translator('en')('turn'),/Missing translation parameter/);
});
test('every live bot explanation resolves in both languages',()=>{
  const board=createBoard();
  for(let turn=0;turn<81;turn++){
    const player=turn%2+1;
    const move=chooseMove(board,player,turn);
    if(!move)break;
    for(const locale of ['en','zh-CN']) assert.ok(translator(locale)(move.reason));
    place(board,move.row,move.column,player);
    if(winningCells(board,player).length)break;
  }
});
