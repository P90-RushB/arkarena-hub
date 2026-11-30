import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
const root = new URL('../src/',import.meta.url);
const html=await readFile(new URL('index.html',root),'utf8');
test('local assets and fragment links exist',async()=>{
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,'IDs must be unique');
  for(const [,href] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    if(href.startsWith('#')) assert.ok(href==='#'||ids.includes(href.slice(1)),href);
    else if(!href.startsWith('https://')) await access(new URL(href,root));
  }
});
test('only approved external GitHub targets are linked',()=>{
  for(const [,href]of html.matchAll(/href="(https:[^"]+)"/g)) assert.ok(href.startsWith('https://github.com/P90-RushB/ArkArena'),href);
  assert.ok(html.includes('/blob/main/skills/arkarena-get-started/SKILL.md'));
  assert.ok(html.includes('非模型直播'));
  assert.ok(html.includes('当前暂无可下载任务包'));
  assert.equal((html.match(/class="catalog-game"/g)||[]).length,3);
});
