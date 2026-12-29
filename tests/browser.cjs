// Optional smoke test. Run with Playwright and Chrome available locally.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

const base = 'http://127.0.0.1:'+(process.env.PORT || 4321);
const illustratedReview = require('node:fs').existsSync(require('node:path').resolve(__dirname,'../designs/cast/gallery.mjs'));
const variants = illustratedReview ? ['', 'broadcast/', 'arcade/'] : [''];
const stills = ['kart', 'showcase', 'skydeck'];
const widths = [320, 360, 390, 768, 951, 1024, 1440];

async function copySetup(page) {
  const {hall} = require('../src/releases/hall.json');
  await page.locator('.hub-prompt [data-copy]').click();
  const text = await page.evaluate(()=>window.lastCopy);
  assert.match(text, /AI Player/);
  assert.doesNotMatch(text, /localhost|127\.0\.0\.1|SKILL\.md|file:\/\//i);
  for (const value of [hall.file, hall.sha256, hall.executable, 'MCP']) assert.ok(text.includes(value),value);
}

async function screenshot(page, expected) {
  const image=page.locator('dialog .hub-screenshot');
  await image.evaluate(el=>el.decode());
  assert.equal(await image.getAttribute('src'), '/media/'+expected+'.jpg');
  assert.equal(await page.locator('video').count(),0);
  const card=page.locator('.hub-film').filter({has:page.locator('img[src="/media/'+expected+'.jpg"]')});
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
  if (!path.startsWith('/review/')) {
    const mark = page.locator('header .hub-wordmark');
    assert.equal(await mark.locator('span').innerText(),'AI Player');
    assert.equal(await mark.locator('small').innerText(),path.startsWith('/zh/')?'AI 游戏竞技场':'AI gaming platform');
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
  assert.match(await page.locator('.hub-steps li:last-child').textContent(), /生化模式|Faction Survival/);
  await page.locator('[data-mode="play"]').click();
  assert.doesNotMatch(await page.locator('.hub-steps li:last-child').textContent(), /生化模式|Faction Survival/);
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
  for (const [key,count] of Object.entries({human:21,watch:10,chat:18})) {
    await page.locator('[data-filter="'+key+'"]').click();
    assert.equal(await visibleGames.count(),count,key);
  }
  for (const [term,count] of [['football',1],['mahjong',1],['contract_bridge',0],['draw_guess',0]]) {
    await search.fill(term);
    assert.equal(await visibleGames.count(),count,term);
  }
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
  for (const [game,mode] of [['football','watch'],['mahjong','play']]) {
    await page.goto(base+lang);
    await page.locator('.hub-game[data-game="'+game+'"]').click();
    const choices = page.locator('dialog a[href="#play"]');
    assert.equal(await choices.count(),mode === 'watch' ? 1 : 2);
    await choices.first().click();
    const plan = await page.locator('[data-plan]').innerText();
    assert.match(plan,game === 'football' ? /足球|Football/ : /麻将|Mahjong/);
    await page.locator('#play a[href*="/deploy/"]').first().click();
    assert.equal(new URL(page.url()).searchParams.get('mode'),mode);
    assert.equal(await page.locator('[data-plan]').innerText(),plan);
    await copySetup(page);
    assert.ok((await page.evaluate(()=>window.lastCopy)).includes(plan));
    await page.locator('header a[hreflang]').click();
    assert.equal(new URL(page.url()).searchParams.get('game'),game);
    assert.match(await page.locator('[data-plan]').innerText(),game === 'football' ? /足球|Football/ : /麻将|Mahjong/);
  }
  await page.goto(base+lang+'deploy/?game=football&mode=play');
  assert.doesNotMatch(await page.locator('[data-plan]').innerText(),/足球|Football|卡丁车|AI Kart/);
  await page.goto(base+lang+'deploy/?game=untrusted&mode=watch');
  assert.doesNotMatch(await page.locator('[data-plan]').innerText(),/untrusted/);
}

async function check(browser) {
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
    await checkSetupChoice(page,lang);
    for (const path of [...variants,'deploy/']) {
      for (const w of widths) {
        await layout(page, lang+path, w);
        if (![390,1440].includes(w)) continue;
        if (path === 'deploy/') {
          assert.ok(await page.locator('a[href*="SKILL.md"]').count());
          assert.equal(await page.locator('#sdk .hub-files[open]').count(),0);
          const zh = lang === '/zh/';
          const {hall} = require('../src/releases/hall.json');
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
