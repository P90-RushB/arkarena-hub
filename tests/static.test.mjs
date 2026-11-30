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
const releaseOrigin='https://modelscope.cn/datasets/P90RushB/ArkArena-Releases/resolve/master/';
const taskReleases=[
  ['gomoku','0.1.1'],
  ['bomberman_ffa','0.1.0'],
  ['chinese_checkers','0.1.1'],
].map(([task,version])=>[task,releaseOrigin+`tasks/${task}/${version}/ArkArena-Task-${task}-${version}-godot4.6.3.zip`]);
const hallRelease=releaseOrigin+'env/0.1.0/windows-x64/ArkArena-Hall-0.1.0-Windows-x64.zip';
test('external links use only approved SDK, skill and versioned releases',()=>{
  const allowed=new Set([
    'https://github.com/P90-RushB/ArkArena',
    'https://github.com/P90-RushB/ArkArena#readme',
    'https://github.com/P90-RushB/ArkArena/blob/main/skills/arkarena-get-started/SKILL.md',
    releaseOrigin+'env/0.1.0/manifest.json',
    hallRelease,...taskReleases.map(([,url])=>url),
  ]);
  for(const [,href]of html.matchAll(/href="(https:[^"]+)"/g)) assert.ok(allowed.has(href),href);
  assert.ok(html.includes('/blob/main/skills/arkarena-get-started/SKILL.md'));
  assert.ok(html.includes('非模型直播'));
  assert.ok(!html.includes('当前暂无可下载任务包'));
});
test('catalog has exactly the three released games and their pinned downloads',()=>{
  assert.equal((html.match(/class="catalog-game"/g)||[]).length,3);
  assert.deepEqual([...html.matchAll(/data-task="([^"]+)"/g)].map(m=>m[1]),taskReleases.map(([task])=>task));
  for(const [task,url] of taskReleases) assert.ok(html.includes(`data-task="${task}" href="${url}"`));
  assert.ok(html.includes(`id="hall-download" href="${hallRelease}"`));
  assert.ok(html.includes('真实比赛在你自己的电脑上运行'));
  assert.ok(html.includes('普通游玩无需另外下载或导入任务包'));
  assert.ok(html.includes('<code>ArkArenaHall.exe</code>'));
  assert.ok(html.includes('id="release-manifest"'));
  assert.ok(!html.includes('id="task-import-instructions"'));
  assert.ok(html.includes('浏览器五子棋是独立规则演示'));
});
