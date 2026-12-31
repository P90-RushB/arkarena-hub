// Optional smoke test. Run with Playwright and Chrome available locally.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const {hall} = require('../src/releases/hall.json');

const base = 'http://127.0.0.1:'+(process.env.PORT || 4321);
const illustratedReview = require('node:fs').existsSync(require('node:path').resolve(__dirname,'../designs/cast/gallery.mjs'));
const variants = illustratedReview ? ['', 'broadcast/', 'arcade/'] : [''];
const stills = ['kart', 'showcase', 'skydeck'];
const widths = [320, 360, 390, 681, 768, 801, 951, 1024, 1221, 1281, 1440];

async function copySetup(page) {
  await page.locator('.hub-prompt [data-copy]').click();
  const text = await page.evaluate(()=>window.lastCopy);
  assert.match(text, /AI Player/);
  assert.doesNotMatch(text, /SKILL\.md|file:\/\//i);
  if (!process.env.AI_PLAYER_PACKAGE_DIR) assert.doesNotMatch(text, /localhost|127\.0\.0\.1/i);
  else assert.match(text, /only on the PC running the preview|预览下载链接仅在/);
  for (const value of [hall.file, hall.sha256, hall.executable, 'MCP']) assert.ok(text.includes(value),value);
}
async function checkModLink(link,mod,downloadFile=false) {
  const url = new URL(await link.getAttribute('href'));
  assert.equal(await link.getAttribute('download'),mod.id+'.zip');
  assert.ok(url.pathname.endsWith('/'+mod.file),url.href);
  if (!process.env.AI_PLAYER_PACKAGE_DIR) {
    assert.equal(url.protocol,'https:');
    return;
  }
  assert.equal(url.href,base+'/downloads/'+mod.file);
  if (!downloadFile) return;
  const waiting = link.page().waitForEvent('download');
  await link.click();
  const download = await waiting;
  assert.equal(download.suggestedFilename(),mod.id+'.zip');
  const bytes = await require('node:fs/promises').readFile(await download.path());
  assert.equal(bytes.length,mod.bytes);
  assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),mod.sha256);
  await download.delete();
}

async function screenshot(page, expected) {
  const image=page.locator('dialog .hub-screenshot');
  await image.evaluate(el=>el.decode());
  assert.equal(await image.getAttribute('src'), '/media/'+expected+'.jpg');
  assert.equal(await page.locator('video').count(),0);
  const card=page.locator('.hub-film').filter({has:page.locator('img[data-full="/media/'+expected+'.jpg"]')});
  assert.equal(await card.count(),1);
  assert.ok(await image.evaluate(img => img.naturalWidth >= 1280));
  const url=await card.locator('.hub-replay-link').count() ? await card.locator('a').getAttribute('href') : null;
  const link=page.locator('dialog a[target="_blank"]');
  assert.equal(await link.count(),url?1:0);
  if (url) assert.equal(await link.getAttribute('href'),url);
}
async function layout(page, path, width) {
  await page.setViewportSize({width, height: width < 500 ? 844 : 960});
  const response = await page.goto(base+path);
  assert.equal(response.status(), 200);
  const size = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(size <= width + 1, path+' is wider than '+width);
  assert.doesNotMatch(await page.locator('body').innerText(),/\bmods?\b/i);
  if (await page.locator('#games').count()) {
    assert.ok(await page.locator('.hub-library').evaluate(row =>
      row.scrollWidth <= row.clientWidth + 1 &&
      [...row.querySelectorAll('button')].every(b => b.scrollWidth <= b.clientWidth + 1)
    ),path+' library controls overflow at '+width);
    const badges=page.locator('.hub-game .hub-mod-badge');
    assert.equal(await badges.count(),7);
    assert.ok(await badges.evaluateAll(items=>items.every(badge=>
      badge.getBoundingClientRect().right+4 <= badge.parentElement.querySelector('.hub-chat').getBoundingClientRect().left
    )),path+' mod and chat badges collide at '+width);
  }
  if (!path.startsWith('/review/')) {
    assert.doesNotMatch(await page.locator('meta[name="description"]').getAttribute('content'),/\bmods?\b/i);
    const mark = page.locator('header .hub-wordmark');
    const zh = path.startsWith('/zh/');
    assert.equal(await mark.locator('span').innerText(),zh?'AI玩家网':'AI Player');
    assert.equal(await mark.locator('small').innerText(),zh?'AI Player':'AI gaming platform');
    assert.equal(await mark.locator('..').getAttribute('aria-label'),zh?'AI玩家网首页':'AI Player home');
    assert.ok(await mark.evaluate(el => {
      const box = el.getBoundingClientRect();
      const nav = el.closest('header').getBoundingClientRect();
      return box.x >= 0 && box.right <= innerWidth && box.y >= nav.top && box.bottom <= nav.bottom &&
        [...el.children].every(child=>child.offsetHeight<parseFloat(getComputedStyle(child).lineHeight)*1.5);
    }),path+' brand wraps at '+width);
  }
}
async function interact(page, id, next) {
  const zh = await page.locator('html').getAttribute('lang') === 'zh-CN';
  const name = zh ? '反恐鲸英：生化狂潮' : 'Counter-Whale: Biohazard Surge';
  const menu = page.locator('.ar-mobile');
  if (await menu.isVisible()) await menu.locator('summary').click();
  await page.locator('header nav a[href="#watch"]:visible').first().click();
  assert.equal(new URL(page.url()).hash, '#watch');
  if (await menu.isVisible()) assert.equal(await menu.getAttribute('open'), null);
  const first = page.locator('[data-watch]').first();
  await first.click();
  await screenshot(page, stills[id]);
  await page.keyboard.press('Escape');
  const art = page.locator('dialog .cast-art');
  await page.locator('.hub-footer [data-cast]').click();
  await art.evaluate(img => img.decode());
  await page.locator('dialog [data-cast]:enabled').first().click();
  await art.evaluate(img => img.decode());
  await page.locator('dialog .hub-close').click();
  const featured = page.locator('[data-detail="biohazard"]').first();
  assert.ok((await featured.innerText()).includes(name));
  await featured.click();
  assert.match(await page.locator('dialog').innerText(), /仅观战|Watch only/i);
  assert.equal(await page.locator('dialog h2').textContent(),name);
  await page.locator('dialog [data-cast="biohazard"]').click();
  await art.evaluate(img=>img.decode());
  assert.equal(await art.getAttribute('src'),'/covers/biohazard-poster.webp');
  await page.locator('dialog [data-poster]').click();
  await art.evaluate(img=>img.decode());
  assert.equal(await art.getAttribute('src'),'/covers/biohazard.webp');
  assert.equal(await page.locator('dialog [data-watch]').count(),0);
  await page.locator('dialog [data-cast="skydeck"]').click();
  assert.equal(await art.getAttribute('src'),'/covers/skydeck.webp');
  await page.locator('dialog [data-cast="biohazard"]').click();
  await page.locator('dialog [data-detail="biohazard"]').click();
  await page.locator('dialog a[href="#play"]').click();
  assert.equal(new URL(page.url()).hash, '#play');
  assert.equal(await page.locator('[data-mode="watch"]').getAttribute('aria-pressed'), 'true');
  assert.match(await page.locator('.hub-steps li:last-child').textContent(), /反恐鲸英|Counter-Whale/);
  await page.locator('[data-mode="play"]').click();
  assert.doesNotMatch(await page.locator('.hub-steps li:last-child').textContent(), /反恐鲸英|Counter-Whale/);
  for (const q of [name,zh?'生化模式':'Faction Survival','biohazard_dust1_team']) {
    await page.locator('input[type=search]').fill(q);
    assert.equal(await page.locator('.hub-game:visible').count(),1);
    assert.equal(await page.locator('.hub-game:visible strong').textContent(),name);
  }
  const search=page.locator('input[type=search]');
  const visibleGames=page.locator('.hub-game:visible');
  await search.fill(zh?'仅观战':'spectate only');
  assert.equal(await visibleGames.count(),10);
  await search.fill('');
  for (const [key,count] of Object.entries({builtin:24,human:21,watch:10,chat:26})) {
    await page.locator('[data-filter="'+key+'"]').click();
    assert.equal(await visibleGames.count(),count,key);
    if(key==='builtin') assert.equal(await visibleGames.locator('.hub-mod-badge').count(),0);
  }
  for (const [term,count] of [['football',1],['mahjong',1],['contract_bridge',0],['draw_guess',0]]) {
    await search.fill(term);
    assert.equal(await visibleGames.count(),count,term);
  }
  await page.locator('#hub-reset').click();
  assert.equal(await visibleGames.count(),31);
  await search.fill(zh?'内置':'built-in');
  assert.equal(await visibleGames.count(),24);
  for (const term of zh ? ['可下载游戏','单独下载','非内置游戏'] : ['downloadable','separate download']) {
    await search.fill(term);
    assert.equal(await visibleGames.count(),7,term);
  }
  await search.fill('');
  const modFilter=page.locator('[data-filter="mods"]');
  await modFilter.click();
  assert.equal(await modFilter.getAttribute('aria-pressed'),'true');
  assert.equal(await visibleGames.count(),7);
  assert.equal(await visibleGames.locator('.hub-mod-badge').count(),7);
  await page.locator('#hub-genre').selectOption('action');
  assert.equal(await visibleGames.count(),2);
  await search.fill('modular_duel');
  assert.equal(await visibleGames.count(),1);
  await visibleGames.click();
  const modNote=await page.locator('dialog .hub-mod-note').innerText();
  assert.match(modNote,zh?/单独下载[\s\S]*添加游戏.*ZIP.*无需解压/:/separate download[\s\S]*Add game.*ZIP without extracting/);
  const mod=hall.downloadable_games.find(m=>m.id==='modular_duel');
  await checkModLink(page.locator('dialog [data-mod="modular_duel"]'),mod);
  assert.equal(await page.locator('dialog a[href="#play"]').count(),1);
  await page.locator('dialog a[href="#play"]').click();
  assert.match(await page.locator('.hub-steps li:last-child').textContent(),/Modular Duel|模块战车/);
  await checkModLink(page.locator('#play [data-mod="modular_duel"]'),mod);
  assert.equal(await page.locator('[data-mode="watch"]').getAttribute('aria-pressed'),'true');
  await page.locator('#hub-reset').click();
  assert.equal(await visibleGames.count(),31);
  const genre=page.locator('#hub-genre');
  const options=await genre.locator('option').evaluateAll(items=>items.map(e=>e.value).filter(Boolean));
  assert.equal(options.length,6);
  let total=0;
  for (const category of options) {
    await genre.selectOption(category);
    const count=await visibleGames.count();
    assert.ok(count>0,category);
    total+=count;
  }
  assert.equal(total,31);
  await page.locator('#hub-reset').click();
  await page.locator('input[type=search]').fill(zh?'AI卡丁车':'AIKart');
  assert.equal(await page.locator('.hub-game:visible').count(), 1);
  await page.locator('.hub-game:visible').click();
  assert.equal(await page.locator('dialog .hub-mod-note').count(),0);
  await page.locator('dialog [data-watch]').click();
  await screenshot(page, 'kart');
  await page.locator('dialog [data-watch="skydeck"]').click();
  await screenshot(page, 'skydeck');
  await page.locator('dialog .hub-close').click();
  await page.locator('#hub-reset').click();
  assert.equal(await page.locator('.hub-game:visible').count(), 31);
  await page.locator('#task-downloads summary').click();
  assert.equal(await page.locator('[data-task]:visible').count(), 31);
  await copySetup(page);
  await page.locator('header a[hreflang]').first().click();
  assert.equal(page.url(), base+next);
}
async function checkSetupChoice(page,lang) {
  await page.goto(base+lang+'#games');
  await page.locator('[data-filter="mods"]').click();
  for (const mod of hall.downloadable_games) {
    await page.locator('.hub-game[data-game="'+mod.id+'"]').click();
    const link = page.locator('dialog [data-mod="'+mod.id+'"]');
    assert.match(await link.innerText(),lang==='/'?/Download game/:/下载游戏/);
    assert.doesNotMatch(await page.locator('dialog').innerText(),/\bmods?\b/i);
    await checkModLink(link,mod,lang==='/');
    await page.keyboard.press('Escape');
    await page.locator('dialog').waitFor({state:'hidden'});
  }
  await page.locator('#games .hub-mod-note a').click();
  await page.waitForLoadState('domcontentloaded');
  assert.equal(page.url(),base+lang+'deploy/#downloads');
  assert.equal(await page.locator('#downloads li').count(),7);
  for (const mod of hall.downloadable_games) {
    await checkModLink(page.locator('#downloads [data-mod="'+mod.id+'"]'),mod,lang==='/zh/');
    assert.ok((await page.locator('#downloads').textContent()).includes(mod.sha256));
  }
  await page.locator('header a[hreflang]').click();
  assert.equal(page.url(),base+(lang==='/'?'/zh/':'/')+'deploy/#downloads');
  for (const [game,mode,name] of [['football','watch',/足球|Football/],['mahjong','play',/麻将|Mahjong/],['artillery_duel','watch',/炮战|Artillery Duel/]]) {
    await page.goto(base+lang);
    await page.locator('.hub-game[data-game="'+game+'"]').click();
    const choices = page.locator('dialog a[href="#play"]');
    assert.equal(await choices.count(),mode === 'watch' ? 1 : 2);
    await choices.first().click();
    const plan = await page.locator('[data-plan]').innerText();
    assert.match(plan,name);
    assert.doesNotMatch(await page.locator('.hub-prompt').innerText(),/\bmods?\b|SHA-256 [0-9a-f]{64}/i);
    await copySetup(page);
    const copied = await page.evaluate(()=>window.lastCopy);
    for (const mod of hall.downloadable_games) {
      assert.equal(copied.includes(mod.sha256),mod.id===game);
      assert.equal(copied.includes(mod.file),mod.id===game);
    }
    await page.locator('#play .hub-steps+.hub-link').click();
    // The deferred script applies the selected game and mode before DOMContentLoaded.
    await page.waitForLoadState('domcontentloaded');
    assert.equal(new URL(page.url()).searchParams.get('mode'),mode);
    assert.equal(await page.locator('[data-plan]').innerText(),plan);
    await copySetup(page);
    assert.equal(await page.evaluate(()=>window.lastCopy),copied);
    await page.locator('header a[hreflang]').click();
    await page.waitForLoadState('domcontentloaded');
    assert.equal(new URL(page.url()).searchParams.get('game'),game);
    assert.match(await page.locator('[data-plan]').innerText(),name);
  }
  await page.goto(base+lang+'deploy/?game=football&mode=play');
  assert.doesNotMatch(await page.locator('[data-plan]').innerText(),/足球|Football|卡丁车|AI Kart/);
  await page.goto(base+lang+'deploy/?game=untrusted&mode=watch');
  assert.doesNotMatch(await page.locator('[data-plan]').innerText(),/untrusted/);
}

async function checkLibraryArt(browser) {
  for (const mode of ['interactive','disabled','blocked']) {
    const page = await browser.newPage({javaScriptEnabled: mode!=='disabled', viewport:{width:390,height:844}, reducedMotion:'reduce'});
    page.setDefaultTimeout(6500);
    try {
      if (mode==='blocked') await page.route('**/hub.js?*',route=>route.abort('failed'));
      await page.goto(base+'/zh/#games', {waitUntil:'domcontentloaded'});
      if (mode==='interactive') {
        for (const key of ['mods','builtin','watch','mods']) {
          await page.locator('[data-filter="'+key+'"]').click();
        }
        assert.equal(await page.locator('.hub-game:visible').count(),7);
      }
      // A decoded placeholder is not a loaded cover. Check each exact source,
      // including cards that were off screen or hidden by another filter.
      async function reveal(selector) {
        for (const image of await page.locator(selector).all()) {
          await image.evaluate(img => img.scrollIntoView({block:'center',behavior:'instant'}));
          await page.waitForFunction(img => img.complete && img.naturalWidth>0 && img.currentSrc===img.src,
            await image.elementHandle());
        }
      }
      if (mode==='interactive') {
        await reveal('.hub-game:visible img');
        await page.locator('[data-filter="released"]').click();
      }
      assert.equal(await page.locator('.hub-game:visible').count(),31);
      await reveal('.hub-game img, .hub-still img, .ar-tile img');
      await reveal('.hub-game:first-child img');
    } finally {
      await page.close();
    }
  }
}

async function checkPreviewFallback(browser) {
  const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const originals = [];
  try {
    await page.route('**/thumbs/covers-kart-*.webp', route=>route.abort('failed'));
    await page.route('**/media/*.jpg', route=>{
      originals.push(new URL(route.request().url()).pathname);
      return route.abort('failed');
    });
    await page.goto(base+'/zh/');
    const tile = page.locator('.ar-tile[data-detail="kart"] img');
    await tile.scrollIntoViewIfNeeded();
    await page.waitForFunction(i=>i.src.startsWith('data:image/webp') && i.naturalWidth===112,await tile.elementHandle());
    const card = page.locator('.hub-film [data-watch="kart"]');
    await card.scrollIntoViewIfNeeded();
    await page.waitForFunction(i=>i.complete && i.naturalWidth===848, await card.locator('img').elementHandle());
    assert.deepEqual(originals,[]);
    await card.click();
    await page.waitForFunction(()=>document.querySelector('dialog .hub-screenshot')?.naturalWidth===848);
    assert.deepEqual(originals,['/media/kart.jpg']);
  } finally {
    await page.close();
  }
}
async function checkSounds(page, path) {
  const requests = [];
  const record = request => {
    const route = new URL(request.url()).pathname;
    if (route.endsWith('.wav')) requests.push(route);
  };
  page.on('request',record);
  try {
    await layout(page,path,path==='/zh/' ? 320 : 1440);
    const group = page.locator('[data-samples]');
    await group.scrollIntoViewIfNeeded();
    assert.deepEqual(requests,[]);
    assert.equal(await group.locator('button').count(),4);
    assert.ok(await group.evaluate(node=>node.scrollWidth<=node.clientWidth+1));
    await page.evaluate(()=>{
      window.heard=[];
      window.tracks=[];
      const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function() {
        window.tracks.push(this);
        this.addEventListener('playing',()=>window.heard.push(new URL(this.src).pathname),{once:true});
        return play.call(this);
      };
    });
    for (const name of ['boost','goal','shot','chips']) {
      const url = '/media/'+name+'.wav';
      const key = group.locator('[data-sound="'+url+'"]');
      await key.click();
      await page.waitForFunction(u=>window.heard.includes(u),url);
      assert.ok(requests.includes(url));
      assert.ok(await page.evaluate(()=>window.tracks.slice(0,-1).every(audio=>audio.paused)));
      assert.ok((await group.locator('[aria-pressed=true]').count())<=1);
    }
    await page.waitForFunction(()=>window.tracks.at(-1).ended);
    await page.waitForFunction(()=>!document.querySelector('[data-sound][aria-pressed=true]'));
    const first=group.locator('button').first();
    await first.press('Enter');
    await page.keyboard.press('Escape');
    assert.equal(await group.locator('[aria-pressed=true]').count(),0);
    assert.ok(await page.evaluate(()=>window.tracks.every(audio=>audio.paused)));
    assert.equal(await group.locator('[role=status]').textContent(),'');
  } finally {
    page.off('request',record);
  }
}

async function check(browser) {
  await checkLibraryArt(browser);
  await checkPreviewFallback(browser);
  const page = await browser.newPage({reducedMotion:'reduce'});
  page.setDefaultTimeout(6500);
  // Check the copied instructions without overwriting the reviewer's clipboard.
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.lastCopy=text;}}});
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  for (const lang of ['/', '/zh/']) {
    await checkSounds(page,lang);
    await checkSetupChoice(page,lang);
    for (const path of [...variants,'deploy/']) {
      for (const w of widths) {
        await layout(page, lang+path, w);
        if ([320,1440].includes(w)) {
          const cost = page.locator('#cost');
          await cost.locator(':scope > summary').click();
          assert.ok(await cost.locator('input').isVisible());
          await cost.locator('input').press('Home');
          assert.equal(await cost.locator('[data-moves] circle:visible').count(),1);
          assert.ok(!await cost.locator('[data-five]').isVisible());
          await cost.locator('input').press('End');
          assert.equal(await cost.locator('[data-moves] circle:visible').count(),29);
          assert.ok(await cost.locator('[data-five]').isVisible());
          await cost.locator('[data-replay-moves]').click();
          assert.equal(await cost.locator('[data-moves] circle:visible').count(),1);
          await cost.locator('[data-replay-moves]').click();
          await cost.locator('.hub-usage summary').click();
          assert.ok((await cost.locator('.hub-usage').innerText()).includes('12,139'));
          assert.ok(await cost.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
          await cost.locator(':scope > summary').click();
        }
        if (![390,1440].includes(w)) continue;
        if (path === 'deploy/') {
          assert.ok(await page.locator('a[href*="SKILL.md"]').count());
          assert.equal(await page.locator('#sdk .hub-files[open]').count(),0);
          const zh = lang === '/zh/';
          const launcher = hall.executable.split('/').at(-1);
          const label = launcher === 'AIPlayer.exe' ? 'AI Player' : 'ArkArena';
          const install = await page.locator('#install').innerText();
          assert.ok(install.includes(launcher));
          assert.ok(install.includes('Godot.exe'));
          assert.doesNotMatch(install,/verify|checksum|sha-256|校验/i);
          assert.ok((await page.locator('#connect').innerText()).includes((zh?'连接 ':'Connect ')+label));
          const workbuddy = page.locator('#connect details').filter({hasText:'WorkBuddy'});
          await workbuddy.locator('summary').click();
          assert.match(await workbuddy.innerText(),/Connect WorkBuddy|连接 WorkBuddy/);
          assert.match(await workbuddy.innerText(),/system tray|系统托盘/);
          assert.match(await workbuddy.innerText(),/Experts · Skills · Connectors → Connectors → Custom Connectors|专家·技能·连接器 → 连接器 → 自定义连接器/);
          assert.ok(!(await page.locator('.gd-verify label').isVisible()));
          assert.ok(!(await page.locator('.gd-manual summary').isVisible()));
          await page.locator('#agent .gd-verification>summary').click();
          assert.ok(await page.locator('.gd-verify label').isVisible());
          await page.locator('#hall-file').setInputFiles({name:'incomplete.zip',mimeType:'application/zip',buffer:Buffer.from('partial')});
          assert.equal(await page.locator('#hall-result').getAttribute('data-state'),'fail');
          // A tiny, local fixture exercises the same-length digest check without bundling a game.
          const fixture = bytes => ({name:'test.zip',mimeType:'application/zip',buffer:Buffer.from(bytes)});
          const sha = require('node:crypto').createHash('sha256').update('abc').digest('hex');
          await page.locator('.gd-verify').evaluate((box,digest) => {
            box.dataset.size = '3';
            box.dataset.sha256 = digest;
          },sha);
          await page.locator('#hall-file').setInputFiles(fixture('abc'));
          await page.locator('#hall-result[data-state="pass"]').waitFor();
          await page.locator('#hall-file').setInputFiles(fixture('abd'));
          await page.locator('#hall-result[data-state="fail"]').waitFor();
          await page.locator('.gd-manual summary').click();
          await page.locator('.gd-manual [data-copy]').click();
          assert.match(await page.evaluate(()=>window.lastCopy), /Get-FileHash/);
          await copySetup(page);
          await page.locator('#sdk .hub-files summary').click();
          assert.ok(await page.locator('#sdk .gd-tools').isVisible());
          await page.locator('nav a[href="#connect"]').click();
          await page.locator('header a[hreflang]').click();
          assert.equal(page.url(),base+(lang==='/'?'/zh/':'/')+'deploy/#connect');
          continue;
        }
        await page.evaluate(() => Promise.all(Array.from(document.images, img => {
          img.loading = 'eager';
          return img.decode();
        })));
        await interact(page, variants.indexOf(path), (lang==='/'?'/zh/':'/')+path);
      }
      console.log('Checked '+lang+path);
    }
  }
  await layout(page, '/zh/#games', 390);
  await page.locator('.hub-game[data-detail="doudizhu"]').click();
  await page.goBack();
  await page.locator('dialog').waitFor({state:'hidden'});
  assert.equal(page.url(),base+'/zh/#games');
  await page.setViewportSize({width:812,height:365});
  await page.locator('.hub-game[data-detail="biohazard"]').click();
  assert.ok(await page.locator('dialog a[href="#play"]').evaluate(link => link.getBoundingClientRect().bottom <= innerHeight));
  await page.locator('dialog .hub-close').click();
  await page.waitForFunction(() => !history.state?.hubDialog);

  await page.locator('.hub-game[data-game="artillery_duel"]').click();
  assert.ok(await page.locator('dialog a[href="#play"]').evaluate(link=>link.getBoundingClientRect().bottom<=innerHeight));
  await page.locator('dialog .hub-close').click();
  await page.waitForFunction(() => !history.state?.hubDialog);

  // Direct links from the cost example survive a language change. Play the last
  // two moves to check the timer stops and the winning line visibly returns.
  for (const route of ['', 'deploy/']) {
    console.log('Checking cost replay and language switch on /zh/'+route);
    await page.goto(base+'/zh/'+route+'#cost');
    await page.locator('#cost[open] input').waitFor();
    await page.locator('header a[hreflang]').click();
    await page.waitForURL(base+'/'+route+'#cost');
    const slider = page.locator('#cost[open] input');
    const play = page.locator('[data-replay-moves]');
    await slider.press('End');
    await slider.press('ArrowLeft');
    await slider.press('ArrowLeft');
    assert.equal(await slider.getAttribute('aria-valuetext'),'Move 27 of 29');
    assert.equal(await play.textContent(),'Resume');
    await play.click();
    await page.locator('[data-five]').waitFor();
    assert.equal(await play.textContent(),'Replay game');
    assert.equal(await slider.inputValue(),'29');
    assert.equal(await page.locator('[data-moves] circle:visible').count(),29);
  }
  if (illustratedReview) {
    await layout(page, '/review/?compare=1', 1440);
    assert.equal(await page.locator('iframe').count(), 3);
    await page.locator('#phone').click();
    await page.waitForFunction(() => [...document.querySelectorAll('iframe')].every(i=>i.contentWindow.innerWidth===390));
    await page.locator('#lang').click();
    await page.waitForFunction(() => [...document.querySelectorAll('iframe')].every(i=>i.contentDocument.documentElement.lang==='en'));
  }
  assert.deepEqual(errors, []);
}
(async()=>{
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try { await check(browser); }
  finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode=1; });
