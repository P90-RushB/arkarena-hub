import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catalog, languages } from '../scripts/catalog.mjs';
import { watchList, startSteps } from '../scripts/home.mjs';

const en = languages(false).t;
const zh = languages(true).t;
test('all game entries, match galleries and setup steps have matching translations',()=>{
  const a=catalog(en), b=catalog(zh);
  assert.equal(a.length,b.length);
  assert.equal(new Set(a.map(g=>g.id)).size,a.length);
  a.forEach((g,i)=>{
    for(const key of ['id','task','art','version','human','chat','category','optionalMod'])assert.equal(g[key],b[i][key]);
    assert.deepEqual(g.mod,b[i].mod);
    assert.equal(Boolean(g.mod),g.optionalMod);
    assert.deepEqual(g.seats.match(/\d+/g),b[i].seats.match(/\d+/g));
    for(const key of ['title','genre','desc','full','categoryName']) {
      assert.doesNotMatch(g[key],/\p{Script=Han}/u);
      assert.match(b[i][key],/\p{Script=Han}/u);
    }
  });
  const matches=watchList(en), localized=watchList(zh);
  assert.equal(matches.length,localized.length);
  matches.forEach((item,i)=>{
    for(const key of ['id','still','replay']) assert.equal(item[key],localized[i][key]);
    for(const key of ['title','story','players','description']) {
      assert.doesNotMatch(item[key],/\p{Script=Han}/u);
      assert.match(localized[i][key],/\p{Script=Han}/u);
    }
  });
  const steps=startSteps(en), translations=startSteps(zh);
  assert.equal(steps.length,translations.length);
  steps.forEach((row,i)=>{
    assert.doesNotMatch(row.join(''),/\p{Script=Han}/u);
    assert.match(translations[i].join(''),/\p{Script=Han}/u);
    assert.equal(row.length,translations[i].length);
  });
});
