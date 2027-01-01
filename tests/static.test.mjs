import { test } from 'node:test';
import { home, watchList } from '../scripts/home.mjs';
import { previews } from '../scripts/card-image.mjs';
import { costCny, example } from '../scripts/match-cost.mjs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, stat, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { base, download, manifest, release, sdk, languages, hallEntry, modDownload } from '../scripts/catalog.mjs';

const root = new URL('../.qa/review/', import.meta.url);
const preview = 'http://127.0.0.1:'+Number(process.env.PORT || 4321);
const read = file => readFile(new URL(file,root), 'utf8');
const langs = ['','zh/'];
const index = await read('llms.txt');
const illustratedReview = existsSync(new URL('../designs/cast/gallery.mjs',import.meta.url));
const routes = illustratedReview ? ['','broadcast/','arcade/','deploy/'] : ['','deploy/'];
const pages = langs.flatMap(dir => routes.map(path=>dir+path+'index.html'));

test('shared cache keys use the exact published CSS and script bytes on any checkout', async () => {
  const files = ['hub.css','hub.js','guide.css'];
  const hash = createHash('sha256');
  for (const file of files) hash.update(await read(file));
  const id = hash.digest('hex').slice(0,12);
  const guide = String(await read('zh/deploy/index.html'));
  for (const file of files) assert.ok(guide.includes('/'+file+'?v='+id+'"'));
  for (const file of [...files,'CNAME','favicon.svg','designs/arena/style.css','designs/arena/script.js']) {
    assert.ok(!String(await read(file)).includes('\r'),file);
  }
});

test('cost example accounts for both players, cached requests and the legal final move', () => {
  assert.equal(example.prompt + example.completion, 12672);
  assert.equal(costCny(example).toFixed(8), '0.01414556');
  assert.equal(costCny(example,true).toFixed(8), '0.02829112');
  assert.equal(example.moves.length,29);
  assert.equal(example.requests - example.moves.length,24);
  const board = new Map();
  for (const [n,[x,y]] of example.moves.entries()) {
    assert.ok(x>=0 && x<15 && y>=0 && y<15 && !board.has(15*y+x));
    board.set(15*y+x,n%2);
    let longest = 0;
    for (const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]) {
      let run = 1;
      for (const sign of [-1,1]) {
        let i=x+sign*dx, j=y+sign*dy;
        while (i>=0 && i<15 && j>=0 && j<15 && board.get(j*15+i)===n%2) {
          ++run;
          i+=sign*dx;
          j+=sign*dy;
        }
      }
      longest = Math.max(longest,run);
    }
    assert.equal(longest>=5, n===28);
  }
  for (const y of [4,5,6,7,8]) assert.equal(board.get(y*15+8),0);
});

function setupRequest(html) {
  const prompt = html.match(/<div data-prompt>([\s\S]*?)<\/div>/)?.[1];
  assert.ok(prompt);
  assert.doesNotMatch(prompt,/localhost|127\.0\.0\.1|file:\/\//i);
  for(const text of ['AI Player', release.version, 'MCP']) assert.ok(prompt.includes(text),text);
  return prompt;
}

for (const path of pages) {
  const html = await read(path);
  const dir = path.startsWith('zh/') ? 'zh/' : '';
  test(path+' identifies the game platform and distinguishes the public release',()=>{
    const name=dir?'AI玩家网':'AI Player';
    const subtitle=dir?'AI Player':'AI gaming platform';
    assert.ok(html.includes('<meta property="og:site_name" content="'+name+'">'));
    assert.match(html,/<title>[^<]*AI Player[^<]+<\/title>/);
    assert.equal(html.match(/<title>([^<]+)<\/title>/)[1].includes('AI玩家网'), !!dir);
    assert.ok(html.includes('<span>'+name+'</span><small>'+subtitle+'</small>'));
    assert.ok(html.includes(dir?'aria-label="AI玩家网首页"':'aria-label="AI Player home"'));
    if (!dir) assert.doesNotMatch(html,/AI玩家网/);
    assert.match(html,/DeepSeek V4\.1 Flash/);
    assert.ok(html.includes(dir?'约 1.4 分钱':'About ¥0.014'));
    assert.ok(html.includes(dir?'2.8 分钱':'¥0.028'));
    assert.ok(html.includes('0.001478') && html.includes('12,139'));
    assert.ok(html.includes(dir?'AI Player 游戏大厅':'AI Player Game Hall'));
    assert.ok(html.includes('v'+release.version));
    assert.doesNotMatch(html,/公开版以 ArkArena|仍使用 ArkArena|品牌|ArkArenaHall\.exe|Published as ArkArena|still say ArkArena/);
    assert.ok(html.includes(dir?'开发者与研究人员':'For developers and researchers'));
    const developerTools = html.match(/<details class="hub-files"[^>]*>[\s\S]*?<\/details>/)?.[0];
    assert.ok(developerTools?.includes('ArkArena Python SDK'));
    assert.ok(!html.replace(developerTools,'').includes('agentark-godot'));
    if (path.includes('deploy')) {
      assert.ok(html.includes('data-size="'+release.hall.bytes+'" data-sha256="'+release.hall.sha256+'"'));
      assert.doesNotMatch(html,/check_connection|arkarena-get-started|MCP server ID/);
      const {launcher,folder,connectButton} = hallEntry(languages(!!dir).t);
      const install = html.match(/<section id="install">([\s\S]*?)<\/section>/)[1];
      assert.ok(install.includes(launcher));
      assert.ok(install.includes(folder));
      assert.ok(install.includes('Godot.exe'));
      assert.doesNotMatch(install,/verify|checksum|sha-256|校验|PowerShell/i);
      const connect = html.match(/<section id="connect">([\s\S]*?)<\/section>/)[1];
      assert.ok(connect.includes(connectButton));
      assert.ok(connect.includes(dir?'右上角':'top right'));
      assert.ok(connect.includes(dir?'你使用的软件':'Your AI app'));
      assert.ok(connect.includes(dir?'复制连接测试':'Copy connection test'));
      assert.ok(connect.includes(dir?'本次连接测试已通过':'This connection test passed'));
      assert.ok(connect.includes(dir?'连接 WorkBuddy':'Connect WorkBuddy'));
      const agent = html.match(/<section id="agent">([\s\S]*?)<\/section>/)[1];
      assert.ok(agent.includes('<details class="gd-verification">'));
      assert.ok(agent.includes('Get-FileHash'));
    } else {
      const steps = html.match(/<ol class="hub-steps">([\s\S]*?)<\/ol>/)[1];
      assert.doesNotMatch(steps,/MCP|SDK|PowerShell|API|verify|checksum|sha-256|校验/i);
      const {launcher,folder,connectButton} = hallEntry(languages(!!dir).t);
      assert.ok(steps.includes(launcher));
      assert.ok(steps.includes(folder));
      assert.ok(steps.includes('Godot.exe'));
      assert.ok(steps.includes(connectButton));
      assert.ok(steps.includes(dir?'右上角':'top right'));
      assert.ok(steps.includes(dir?'复制连接测试':'Copy connection test'));
      const human = html.match(/<section class="hub-block" id="play"([\s\S]*?)<\/section>/)[1];
      assert.doesNotMatch(human,/verify|checksum|sha-256|校验/i);
    }
    for (const label of ['ArkArena Python SDK','agentark-godot','import agentark_godot']) {
      assert.ok(html.includes(label),label);
    }
    assert.doesNotMatch(html,/(?:href|src)="[^"]*(?:\.exe|ArkArena-Hall-Portable-x64\.zip)/i);
  });
  test(path+' links, language, IDs, fragments and local assets', async()=>{
    assert.ok(html.includes('<html lang="'+(dir?'zh-CN':'en')+'">'));
    assert.doesNotMatch(html,/undefined|\[object Object\]|\$\{/);
    const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size);
    assert.ok(html.includes('href="/'+dir+'deploy/SKILL.md"'));
    for(const [,link] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)){
      const u=new URL(link,'https://aiplayer.party/'+path);
      assert.equal(u.protocol,'https:');
      if(u.host!=='aiplayer.party') continue;
      const file=u.pathname.slice(1)+(u.pathname.endsWith('/')?'index.html':'');
      assert.ok((await stat(new URL(file,root))).isFile(),link);
      if(u.hash) assert.ok((await read(file)).includes('id="'+u.hash.slice(1)+'"'),link);
    }
    assert.ok(html.includes(download));
    assert.ok(html.includes(manifest));
    const prompt = setupRequest(html);
    assert.doesNotMatch(prompt,/SKILL\.md/);
    for(const text of [download,manifest,release.hall.sha256,release.hall.executable]) assert.ok(prompt.includes(text),text);
    assert.doesNotMatch(html,/\/env\/0\.1\.[34]\/windows-x64\/ArkArena-Hall/);
  });
  if(path.includes('deploy')) continue;
  test(path+' catalog and match screenshots',async()=>{
    assert.match(html,/<img class="hub-screenshot"/);
    assert.doesNotMatch(html,/<video|<iframe|\.(mp4|webm)\b|id="board"|gomoku-board/i);
    for(const id of ['watch','play','games','deploy','research'])assert.ok(html.includes('id="'+id+'"'));
    const {games,matches}=JSON.parse(html.match(/<script type="application\/json" id="hub-data">([^<]+)<\/script>/)[1]);
    assert.deepEqual(matches.map(m=>m.id),['kart','doudizhu','skydeck']);
    assert.equal((html.match(/class="hub-replay-link hub-link"/g)||[]).length,matches.filter(m=>m.replay).length);
    for(const {still,replay} of matches) {
      const jpg=await readFile(new URL(still.slice(1),root));
      assert.equal(jpg.readUInt16BE(0),0xffd8);
      if (replay) assert.ok(html.includes('href="'+replay+'" target="_blank" rel="noopener noreferrer"'));
    }
    const published=games.filter(g=>g.version);
    assert.equal(published.length,31);
    assert.equal(games.length,31);
    assert.equal(games.filter(g=>g.human).length,21);
    assert.equal(games.filter(g=>g.chat).length,26);
    assert.doesNotMatch(html,/data-(?:filter|release)="preview"|aiplayer\.preview/);
    assert.deepEqual(published.filter(g=>!g.optionalMod).map(g=>g.task).sort(),[...release.hall.included_games].sort());
    const poker = games.find(g=>g.task==='texas_holdem');
    assert.equal(poker.seats,'2–9');
    assert.match(poker.desc,dir ? /默认 6 人/ : /6 by default/);
    const mahjong = games.find(g=>g.task==='mahjong');
    assert.equal(mahjong.seats,'4');
    assert.match(mahjong.desc,dir ? /四川玩法默认开启「换三张」/ : /By default, Sichuan.*three tiles/);
    assert.match(mahjong.desc,dir ? /可关闭换牌/ : /disable the exchange/);
    const bio = published.find(g=>g.id==='biohazard');
    assert.equal(bio.human,false);
    assert.equal(bio.task,'biohazard_dust1_team');
    assert.equal(bio.title,dir ? '反恐鲸英：生化狂潮' : 'Counter-Whale: Biohazard Surge');
    assert.equal(bio.full,bio.title);
    assert.ok(bio.listedName && !bio.desc.includes(bio.task));
    assert.ok((await read(dir+'deploy/SKILL.md')).includes(bio.title));
    assert.ok(index.includes(bio.title));
    for(const g of games) {
      assert.ok(html.includes('data-game="'+(g.task||g.id)+'" data-release="'+(g.version?'released':'preview')+'"'));
      const task = release.tasks.find(t => t.id===g.task);
      assert.equal(g.human,task.human);
      assert.equal(g.chat,task.chat);
      assert.equal(g.version,(task.hall_version||task.version).split('+')[0]);
    }
    assert.equal((html.match(/data-task=/g)||[]).length,31);
    for(const row of [...release.research_runtimes,...release.tasks,sdk.files[0]])assert.ok(html.includes(base+row.file),row.file);
    for(const row of release.tasks.filter(t=>t.hall_file)) assert.ok(!html.includes(base+row.hall_file));
  });
}

test('24 built-in games and seven downloadable games in plain language',async()=>{
  const expected = ['artillery_duel','bridge_duel','lane_siege','submarine_duel',
    'block_duel','infiltration_duel','modular_duel'];
  const {included_games:builtIn,downloadable_games:mods} = release.hall;
  assert.deepEqual(mods.map(m=>m.id),expected);
  assert.equal(builtIn.length,24);
  assert.equal(new Set([...builtIn,...expected]).size,31);
  assert.throws(()=>modDownload(builtIn[0]));
  const published = file => readFile(new URL('../dist/'+file,import.meta.url),'utf8');
  const agents = await published('llms.txt');
  for (const dir of langs) {
    const html = await published(dir+'index.html');
    const guide = await published(dir+'deploy/index.html');
    const skill = await published(dir+'deploy/SKILL.md');
    const {games} = JSON.parse(html.match(/<script type="application\/json" id="hub-data">([^<]+)<\/script>/)[1]);
    assert.deepEqual(games.filter(g=>g.optionalMod).map(g=>g.task).sort(),[...expected].sort());
    assert.equal(games.filter(g=>!g.optionalMod&&g.mod===null).length,24);
    assert.equal(games.filter(g=>!g.optionalMod&&g.chat).length,19);
    assert.equal(games.filter(g=>g.optionalMod&&g.chat&&!g.human).length,7);
    const cards = [...html.matchAll(/<button [^>]*data-game="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)];
    assert.equal(cards.length,31);
    for(const [,id,card] of cards) {
      assert.equal(card.includes('class="hub-mod-badge"'),expected.includes(id),id);
      if (expected.includes(id)) assert.ok(card.includes(dir?'单独下载':'Download'),id);
    }
    assert.match(html,/data-filter="builtin" aria-pressed="false">(?:内置游戏|Built-in) · 24</);
    assert.match(html,/data-filter="mods" aria-pressed="false">(?:可下载游戏|Downloadable) · 7</);
    assert.ok(html.includes('href="/'+dir+'deploy/#downloads"'));
    const info = guide.match(/<section id="downloads">([\s\S]*?)<\/section>/)[1];
    assert.ok(info.includes(dir?'可下载游戏':'Downloadable games'));
    assert.ok(guide.includes(dir?'先清空搜索框':'Clear the search'));
    assert.ok(skill.includes(dir?'先在「全部游戏」中搜索':'Search All games first'));
    assert.deepEqual([...info.matchAll(/<a data-mod="([^"]+)"/g)].map(m=>m[1]),expected);
    for (const text of [guide,html,skill,agents]) {
      assert.doesNotMatch(text,/内置全部 31 款|尚未发布的新版|unreleased Hall|includes all 31 games|previewMod|0\.1\.7\b/);
      // Keep canonical package paths and manifest keys, never use them as player-facing labels.
      const prose = text.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<[^>]+>|https?:\/\/\S+/g,' ');
      assert.doesNotMatch(prose,/\bmods?\b|非内置游戏/i);
      assert.doesNotMatch(text,/\bMODs?\b|href="[^"]*#mods"/);
    }
    for (const text of [html,skill,agents]) {
      assert.ok(text.includes(dir?'大厅内置 24 款游戏，另有 7 款可单独下载':'24 games included · 7 more to download'));
    }
    for (const text of [info,skill]) {
      assert.match(text,dir ? /添加游戏.*ZIP.*无需解压.*多个文件.*可信/ : /Add game.*ZIP without extracting.*several ZIPs.*trust/);
      assert.ok(text.includes(dir?'「已添加游戏」':'“Added games”'));
      assert.ok(text.includes(dir?'「移除游戏」':'“Remove game”'));
    }
    for (const m of mods) {
      const g=games.find(g=>g.task===m.id);
      const url=modDownload(m.id);
      assert.equal(m.file,'env/'+release.version+'/games/'+m.id+'.zip');
      assert.equal(url,base+m.file);
      assert.equal(g.version,m.version);
      assert.equal(g.mod.url,url);
      assert.equal(g.mod.sha256,m.sha256);
      assert.equal(g.mod.bytes,m.bytes);
      assert.ok(info.includes('data-mod="'+m.id+'" href="'+url+'" download="'+m.id+'.zip"'));
      assert.notEqual(release.tasks.find(t=>t.id===m.id).file,m.file);
      for (const text of [info,skill,agents]) {
        for (const value of [url,m.bytes+'',m.sha256]) assert.ok(text.includes(value),value);
      }
    }
  }
});

test('Hall entry and connection instructions name the bundled launcher',()=>{
  for(const zh of [false,true]) {
    assert.deepEqual(hallEntry(languages(zh).t),{launcher:'AIPlayer.exe',folder:'AIPlayer',pluginName:'AI Player',
      connectButton:zh?'连接 AI Player':'Connect AI Player'});
  }
});

test('release files pinned to the reviewed checksums',async()=>{
  assert.equal(createHash('sha256').update(await read('releases/hall.json')).digest('hex'),'434b89b3786b91aca33fc509810482ad39f317481001643aedc9b68c23cf1ee7');
  assert.equal(createHash('sha256').update(await read('releases/sdk.json')).digest('hex'),'f7882208fde97d7127fbd10ce6821f0c87cd7d41f78c65900ffa50135870705d');
  assert.equal(release.version,'0.1.11');
  assert.equal(sdk.version,'0.15.0.dev3');
  const revisions = {"doudizhu":"0.2.2","ai_kart":"0.4.3","football":"0.1.2","mahjong":"0.2.3","texas_holdem":"0.2.1","pixel_boxing":"0.1.1","biohazard_dust1_team":"0.2.16"};
  for (const [id, version] of Object.entries(revisions)) {
    const task = release.tasks.find(row => row.id === id);
    assert.equal(task.hall_version,version,id);
    assert.equal(task.version,version,id);
    assert.equal(task.file,`tasks/${id}/${version}/ArkArena-Task-${id}-${version}-godot4.6.3.zip`);
  }
  assert.equal(release.sdk.version,sdk.version);
  assert.deepEqual(release.research_runtimes.map(r=>r.version),['0.1.4','0.1.4']);
  assert.equal(release.hall.bytes,86336063);
  assert.equal(release.hall.executable,'AIPlayer/AIPlayer.exe');
  assert.equal(release.hall.sha256,'35ae1dfb8589014c9e9a297a7d4b95375b52a0153f13f2574413ca560175d82b');
  assert.deepEqual(release.tasks.map(t=>t.id).sort(),[...release.hall.included_games,...release.hall.downloadable_games.map(m=>m.id)].sort());
  for(const [id,chat] of Object.entries({mahjong:true,football:true,draw_guess:false,contract_bridge:false})) {
    assert.equal(release.tasks.find(t=>t.id===id).chat,chat,id);
  }
  for(const row of release.tasks.filter(t=>t.hall_file)){
    assert.match(row.hall_sha256,/^[0-9a-f]{64}$/);
    assert.ok(row.hall_bytes>0);
  }
  for(const row of [release.hall,...release.hall.downloadable_games,...release.tasks,...release.research_runtimes,...sdk.files]) {
    assert.match(row.sha256,/^[0-9a-f]{64}$/);
    assert.ok(row.bytes>0);
  }
});
test('featured cards and gallery use compact previews with the original available on demand', async () => {
  const dist = new URL('../dist/',import.meta.url);
  const emitted = await readdir(new URL('thumbs/',dist));
  assert.equal(previews.size,7);
  assert.deepEqual(emitted.sort(),[...previews.values()].map(v=>v.card.slice('thumbs/'.length)).sort());
  const html = await Promise.all(langs.map(dir=>readFile(new URL(dir+'index.html',dist),'utf8')));
  let budget = 0;
  for (const [src,{card,tiny}] of previews) {
    const inline = (await readFile(new URL('../src/'+tiny,import.meta.url))).toString('base64');
    const size = (await stat(new URL(card,dist))).size;
    assert.ok(size > 0 && size < (await stat(new URL(src.slice(1),dist))).size);
    budget += inline.length + size;
    for (const page of html) {
      assert.equal(page.split('data:image/webp;base64,'+inline).length, 2);
      assert.ok(page.includes(`<img src="/${card}" data-full="${src}"`));
    }
  }
  assert.ok(budget < 420000);
});
test('Pages includes the selected illustrations, poster and credits without other review designs',async()=>{
  const dist = new URL('../dist/',import.meta.url);
  const list = (await readdir(dist,{recursive:true})).map(f=>f.replaceAll('\\','/'));
  assert.deepEqual(list.filter(f=>f.endsWith('.html')).sort(),
    ['deploy/index.html','index.html','zh/deploy/index.html','zh/index.html']);
  for(const f of list) {
    assert.doesNotMatch(f,/(^|\/)(cast|broadcast|arcade|review|references)(\/|$)/);
    if(f.endsWith('.html')) {
      const html = await readFile(new URL(f,dist),'utf8');
      assert.doesNotMatch(html,/data-cast="(?:broadcast|arcade)"|127\.0\.0\.1:|\/review\//);
      if(!f.includes('deploy/')) {
        for(const id of ['arena','kart','skydeck','biohazard','werewolf']) {
          assert.ok(html.includes('id="cast-'+id+'"'),id);
        }
        for(const credit of ['ZipZipPipe','上善无形','CC BY-NC-SA 4.0','/covers/biohazard-poster.webp']) assert.ok(html.includes(credit), credit);
      }
      assert.ok(html.includes(download) && html.includes('deploy/SKILL.md'));
      const dir = f.startsWith('zh/') ? 'zh/' : '';
      assert.ok(setupRequest(html).includes('https://aiplayer.party/'+dir+'deploy/SKILL.md\n'));
    }
    if(f.endsWith('.webp')) {
      const publicArt = await readFile(new URL(f,dist));
      const original = await readFile(new URL('../src/'+f,import.meta.url));
      assert.ok(publicArt.equals(original),f);
    }
  }
  assert.ok(list.includes('covers/biohazard-poster.webp'));
  for(const file of list.filter(f => f.endsWith('.webp'))) {
    assert.ok((await readFile(new URL(file,root))).equals(await readFile(new URL(file,dist))),file);
  }
});
test('both languages lead to the current release notes and connector instructions', async () => {
  for (const dir of langs) {
    const home = await read(dir+'index.html');
    const guide = await read(dir+'deploy/index.html');
    const instructions = await read(dir+'deploy/SKILL.md');
    assert.ok(home.includes('href="/'+dir+'deploy/#release-notes"'));
    assert.ok(guide.includes('id="release-notes"'));
    assert.ok(guide.includes(dir ? release.notes_zh_CN : release.notes_en));
    assert.ok(guide.includes('v'+release.version));
    assert.ok(instructions.includes('1.0.3'));
    assert.ok(index.includes('/'+dir+'deploy/#release-notes'));
    for (const html of [home, guide, instructions, index]) {
      assert.ok(html.includes(release.hall.file));
      assert.doesNotMatch(html,/\/env\/0\.1\.(?:9|10)\//);
    }
  }
});

test('seat invitations choose the protocol even for a single Gomoku or Bomberman game', async () => {
  for(const dir of langs) {
    const guide=await read(dir+'deploy/index.html');
    const skill=await read(dir+'deploy/SKILL.md');
    assert.ok(guide.includes(dir?'请保留邀请中的操作说明':'including the tool instructions'));
    assert.ok(skill.includes(dir?'协议以当前席位邀请为准':'current seat invitation determines the MCP tool family'));
    assert.ok(skill.includes(dir?'五子棋和炸弹超人':'Gomoku and Bomberman'));
    assert.ok(skill.includes(dir?'未经同意不要更换模型':'Do not silently switch models'));
    assert.doesNotMatch(skill,/^- \*\*(?:Gomoku|Bomberman|五子棋|炸弹超人)\*\*/m);
    const sections = skill.split(/^- \*\*(?=join_)/m).slice(1);
    assert.equal(sections.length,3);
    assert.ok(skill.includes('action_ready'));
    assert.ok(skill.includes(dir?'用新 decision_id':'the new decision_id'));
    const [task,match,bomberman] = sections;
    for(const field of ['join_task','get_task_observation','after_revision=0','wait_seconds','decision_id',
      'call_task_function','name','place','arguments','observation.state.size - 1','submit_task_action','submit_task_script']) {
      assert.ok(task.includes(field),field);
    }
    assert.doesNotMatch(task,/\b(turn_id|submit_action)\b/);
    assert.match(match,/^join_match\*\*.*get_observation.*your_turn/);
    assert.ok(match.includes('turn_id') && match.includes('submit_action'));
    assert.doesNotMatch(match,/decision_id|call_task_function/);
    assert.match(bomberman,/^join_bomberman\*\*.*submit_bomberman_script.*get_bomberman_result/);
  }
  assert.match(index,/join tool named in the current seat invitation/);
});
test('domain leads to setup, private seat flow, checksums and SDK',async()=>{
  const published = file => readFile(new URL('../dist/'+file,import.meta.url),'utf8');
  const production = 'https://aiplayer.party';
  assert.equal(await published('llms.txt'),index.replaceAll(preview,production));
  for(const dir of langs){
    const path=dir+'deploy/SKILL.md';
    assert.ok(index.includes(preview+'/'+path));
    const skill=await read(path);
    assert.doesNotMatch(skill,/localhost|127\.0\.0\.1/);
    assert.ok(skill.includes('](/'+dir+'deploy/)'));
    assert.equal(await published(path),skill.replaceAll('](/',']('+production+'/'));
    assert.match(skill,/^---\s+name: arkarena-hall-setup\n/);
    for (const text of ['AI Player','ArkArena Python SDK',
      'arkarena-play','arkarena-match','arkarena-hall-setup','agentark-godot','import agentark_godot']) {
      assert.ok(index.includes(text),text);
      assert.ok(skill.includes(text),text);
    }
    assert.doesNotMatch(skill+index,/Windows preview only|仅 Windows 预览版|ArkArenaHall\.exe|ArkArena-Hall-Portable|arkarena-get-started/);
    assert.match(skill,/check-eval-config evaluation\.json\npython -m agentark_godot doctor --config evaluation\.json/);
    assert.ok(skill.includes(dir?'MCP 服务 ID 为 arkarena':'MCP server ID arkarena'));
    const commands=[...skill.matchAll(/```(?:powershell|sh)\n([\s\S]*?)```/g)].map(m=>m[1]).join('\n');
    assert.ok(commands.includes(release.hall.executable));
    assert.ok(commands.includes(sdk.files[0].file.split('/').at(-1)));
    assert.ok(commands.includes('python -m agentark_godot doctor'));
    assert.doesNotMatch(commands,/ArkArenaHall\.exe|ArkArena-Hall-Portable-x64\.zip/i);
    for(const value of [download,manifest,release.hall.sha256,release.hall.bytes+'',base+release.sdk.manifest]) {
      assert.ok(index.includes(value),value);
      assert.ok(skill.includes(value),value);
    }
    for(const value of ['Get-FileHash','SHA256','Streamable HTTP','check_connection','join_task','submit_task_script','AIPlayer.exe','agentark_godot doctor'])assert.ok(skill.includes(value),value);
    assert.ok(skill.indexOf('Get-FileHash')<skill.indexOf('Start-Process'));
    assert.ok(skill.indexOf('Expand-Archive')<skill.indexOf('Start-Process'));
  }
});
const reviewedSounds = {
  'media/boost.wav': '8c3605fd1ac6a15e72c67346fbd453b0cba90b56aed9c5127eee5faad5197e81',
  'media/chips.wav': '1c07dc9c784b94fc137f4db8477c6837f319bf453f7723059544989539274493',
  'media/goal.wav': '2735a6bb327af1267dd41990d4d6b115b304d2c1dd9f3d1b2588d5f1a8a8ba35',
  'media/shot.wav': 'a4fa792910386211a336e730c5c25f9381d8b19af76cad0e902f2dc9046eb681',
};
test('the four on-demand sound previews match the Hall and only ship on explicit controls',async()=>{
  for (const tree of [root,new URL('../dist/',import.meta.url)]) {
    const wavs = (await readdir(tree,{recursive:true})).map(f=>f.replaceAll('\\','/')).filter(f=>f.endsWith('.wav'));
    assert.deepEqual(wavs.sort(),Object.keys(reviewedSounds));
    for(const file of wavs) {
      const data=await readFile(new URL(file,tree));
      assert.equal(createHash('sha256').update(data).digest('hex'),reviewedSounds[file]);
      assert.equal(data.toString('ascii',0,4),'RIFF');
    }
    for (const lang of langs) {
      const page=await readFile(new URL(lang+'index.html',tree),'utf8');
      assert.deepEqual(Array.from(page.matchAll(/data-sound="\/([^"]+)"/g),m=>m[1]).sort(),wavs);
      assert.doesNotMatch(page,/<audio\b|autoplay|<video\b|<iframe\b/i);
      assert.ok(page.includes('v'+release.version));
      for (const name of ['deploy/index.html','deploy/SKILL.md']) {
        const guide=await readFile(new URL(lang+name,tree),'utf8');
        assert.ok(guide.includes(lang?'调节音量':'adjust the volume'));
        for (const key of ['F8','Esc',lang?'比赛不会暂停':'Play continues',lang?'先关闭聊天':'closes chat first']) assert.ok(guide.includes(key),key);
        assert.ok(guide.includes(lang?'匹配头像':'to a portrait'));
      }
    }
  }
});

test('no package binaries, private resources or local paths in output',async()=>{
  const files=await readdir(root,{recursive:true,withFileTypes:true});
  for(const item of files.filter(i=>i.isFile())){
    if (Object.hasOwn(reviewedSounds,'media/'+item.name)) continue;
    assert.match(item.name,/^(?:CNAME|[a-zA-Z0-9_-]+\.(?:webp|jpg|svg|html|md|txt|css|js|json))$/);
  }
  for(const path of [...pages,'llms.txt','deploy/SKILL.md','zh/deploy/SKILL.md','hub.js','hub.css']){
    assert.doesNotMatch(await read(path),/csol|skydeck_dotc_preview|[a-z]:[\\/]Users[\\/]|\.pck\b|-----BEGIN .*PRIVATE KEY|sk-[a-zA-Z0-9]{24}|github_pat_/i);
  }
});

test('Bilibili links are optional, canonical and limited to video pages',()=>{
  const t=en=>en;
  const url='https://www.bilibili.com/video/BV'+'1'.repeat(10)+'/';
  const links={kart:url+'?p=2&spm_id_from=tracking#t=5',doudizhu:'',skydeck:''};
  assert.deepEqual(watchList(t,links).map(m=>m.replay),[url+'?p=2','','']);
  for (const zh of [true,false]) {
    const ctx={...languages(zh),origin:''};
    const html=home(ctx, {render:()=>''},links);
    assert.equal((html.match(/class="hub-replay-link hub-link"/g)||[]).length,1);
    assert.ok(html.includes('href="'+url+'?p=2" target="_blank" rel="noopener noreferrer"'));
    assert.ok(html.includes(zh?'去 B 站看实录':'Watch on Bilibili'));
    assert.doesNotMatch(html,/<video|<iframe|spm_id_from/);
  }
  for(const kart of ['javascript:alert(1)', 'http://bilibili.com/',url.replace('.com/', '.com.example/'), '/media/local.mp4']) {
    assert.throws(()=>watchList(t,{...links,kart}),/Bilibili/);
  }
});

test('source control and both output directories stay free of video files',async()=>{
  const list=execFileSync('git',['ls-files','-z'],{cwd:new URL('../',import.meta.url),encoding:'utf8'}).split('\0');
  for(const path of [root,new URL('../dist/',import.meta.url)]) list.push(...await readdir(path,{recursive:true}));
  assert.deepEqual(list.filter(name=>/\.(mp4|webm|mkv|mov|avi|m4v|flv)$/i.test(name)),[]);
});
