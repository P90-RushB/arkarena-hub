import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
const root = new URL('../src/',import.meta.url);
const pages = await Promise.all(['index.html','zh/index.html'].map(async path => ({path, url:new URL(path,root),html:await readFile(new URL(path,root),'utf8')})));
const releaseOrigin='https://modelscope.cn/datasets/P90RushB/ArkArena-Releases/resolve/master/';
const taskReleases=[['gomoku','0.1.1'],['bomberman_ffa','0.1.0'],['chinese_checkers','0.1.1']].map(([task,version])=>[task,releaseOrigin+`tasks/${task}/${version}/ArkArena-Task-${task}-${version}-godot4.6.3.zip`]);
const hallRelease=releaseOrigin+'env/0.1.0/windows-x64/ArkArena-Hall-0.1.0-Windows-x64.zip';
const approved=new Set([
  'https://github.com/P90-RushB/ArkArena',
  'https://github.com/P90-RushB/ArkArena#readme',
  'https://github.com/P90-RushB/ArkArena/blob/main/README.zh-CN.md',
  'https://github.com/P90-RushB/ArkArena/blob/main/docs/SDK.md',
  'https://github.com/P90-RushB/ArkArena/blob/main/docs/SDK.zh-CN.md',
  'https://github.com/P90-RushB/ArkArena/blob/main/skills/arkarena-get-started/SKILL.md',
  'https://github.com/P90-RushB/ArkArena/blob/main/skills/arkarena-get-started/references/zh-CN.md',
  releaseOrigin+'env/0.1.1/manifest.json',
  releaseOrigin+'env/0.1.1/windows-x64/ArkArena-Runtime-0.1.1-Windows-x64.zip',
  releaseOrigin+'env/0.1.1/linux-x64/ArkArena-Runtime-0.1.1-Linux-x64.tar.gz',
  releaseOrigin+'env/0.1.0/manifest.json',hallRelease,...taskReleases.map(([,url])=>url),
]);
for(const {path,url,html} of pages){
  test(`${path}: local assets, fragments and language routes resolve`,async()=>{
    const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,'IDs must be unique');
    for(const [,href] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
      if(href.startsWith('#')) assert.ok(href==='#'||ids.includes(href.slice(1)),href);
      else if(!href.startsWith('https://')) await access(new URL(href,url));
    }
  });
  test(`${path}: external destinations are exactly approved releases and bilingual docs`,()=>{
    for(const [,href] of html.matchAll(/href="(https:[^"]+)"/g)) assert.ok(approved.has(href),href);
    for(const doc of ['docs/SDK.md','docs/SDK.zh-CN.md']) assert.ok(html.includes('/blob/main/'+doc));
    assert.ok(html.includes('id="release-manifest"'));
    assert.ok(html.includes('data-runtime="windows"'));
    assert.ok(html.includes('data-runtime="linux"'));
    assert.ok(html.includes('Linux x86-64 · glibc ≥ 2.38'));
  });
  test(`${path}: catalog contains exactly the three pinned game downloads`,()=>{
    assert.equal((html.match(/class="catalog-game"/g)||[]).length,3);
    assert.deepEqual([...html.matchAll(/data-task="([^"]+)"/g)].map(m=>m[1]),taskReleases.map(([task])=>task));
    for(const [task,link] of taskReleases) assert.ok(html.includes(`data-task="${task}" href="${link}"`));
    assert.ok(html.includes(`id="hall-download" href="${hallRelease}"`));
    assert.ok(html.includes('<code>ArkArenaHall.exe</code>'));
    assert.ok(!html.includes('id="task-import-instructions"'));
    const visibleText=html.replace(/<[^>]+>/g,'');
    assert.ok(!/Godot/i.test(visibleText),'Product prose stays engine-neutral');
  });
}
test('English is default and complete Chinese page has the same sections and controls',()=>{
  const [en,zh]=pages.map(page=>page.html);
  assert.ok(en.includes('<html lang="en">'));
  assert.ok(zh.includes('<html lang="zh-CN">'));
  assert.ok(en.includes('href="./zh/" lang="zh-CN"'));
  assert.ok(zh.includes('href="../" lang="en"'));
  const ids=html=>[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]).sort();
  assert.deepEqual(ids(en),ids(zh));
  assert.ok(!/\p{Script=Han}/u.test(en.replaceAll('中文','')),'No untranslated Chinese in English page');
  assert.ok(en.includes('not a model broadcast'));
  assert.ok(zh.includes('非模型直播'));
  assert.ok(en.includes('Normal play needs no separate pack download or import'));
  assert.ok(zh.includes('普通游玩无需另外下载或导入任务包'));
  assert.ok(en.includes('No Linux desktop Hall release'));
  assert.ok(en.includes('Load task packs, submit actions, run model evaluations and verify results from Python.'));
  assert.ok(zh.includes('尚未发布 Linux 桌面大厅'));
  assert.ok(zh.includes('通过 Python 加载任务包、提交动作、运行模型评测并验证结果。'));
  assert.ok(zh.includes('skills/arkarena-get-started/references/zh-CN.md'));
});
