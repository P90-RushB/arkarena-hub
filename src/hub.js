const zh = document.documentElement.lang === 'zh-CN';
const t = (en, cn) => zh ? cn : en;
const $ = selector => document.querySelector(selector);

const samples = $('[data-samples]');
if (samples && typeof Audio === 'function') {
  const status = samples.querySelector('[role=status]');
  let current;
  function stopSample() {
    if (!current) return;
    current.audio.pause();
    current.button.setAttribute('aria-pressed','false');
    current = undefined;
  }
  samples.addEventListener('click', event => {
    const button = event.target.closest('button[data-sound]');
    if (!button) return;
    const stop = current?.button === button;
    stopSample();
    status.textContent = '';
    if (stop) return;
    const audio = new Audio(button.dataset.sound);
    audio.volume = .55;
    current = {audio,button};
    button.setAttribute('aria-pressed','true');
    function failed() {
      if (current?.audio !== audio) return;
      stopSample();
      status.textContent = t('Unable to play this sample. Try again.', '暂时无法播放这段声音，请重试。');
    }
    audio.addEventListener('error',failed,{once:true});
    audio.addEventListener('ended',()=>{ if (current?.audio === audio) stopSample(); },{once:true});
    audio.play().catch(failed);
  });
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) stopSample(); });
  document.addEventListener('keydown',event=>{ if (event.key === 'Escape') stopSample(); });
  document.addEventListener('click',event=>{ if (!samples.contains(event.target)) stopSample(); });
  window.addEventListener('pagehide',stopSample);
  samples.hidden = false;
}

const moveIndex = $('#move-index');
if (moveIndex) {
  const cost = $('#cost');
  const button = $('[data-replay-moves]');
  const stones = Array.from($('[data-moves]').children);
  const last = $('[data-last]');
  const caption = $('[data-move-count]');
  let timer;
  function stop() {
    clearTimeout(timer);
    timer = undefined;
    button.textContent = moveIndex.valueAsNumber === stones.length
      ? t('Replay game','播放棋局') : t('Resume','继续播放');
  }
  function showMove(count) {
    moveIndex.value = String(count);
    caption.textContent = String(count);
    moveIndex.setAttribute('aria-valuetext', t(`Move ${count} of ${stones.length}`,`第 ${count} 手，共 ${stones.length} 手`));
    stones.forEach((stone, i) => stone.style.display = i < count ? '' : 'none');
    for (const axis of ['cx','cy']) last.setAttribute(axis, stones[count-1].getAttribute(axis));
    $('[data-five]').style.display = count === stones.length ? '' : 'none';
  }
  function tick() {
    const count = Math.min(moveIndex.valueAsNumber + 1, stones.length);
    showMove(count);
    if (count === stones.length) stop();
    else timer = setTimeout(tick,count < stones.length - 4 ? 230 : 560);
  }
  function reveal() {
    if (location.hash === '#cost') cost.open = true;
  }
  reveal();
  window.addEventListener('hashchange',reveal);
  button.addEventListener('click', () => {
    if (timer !== undefined) return stop();
    if (moveIndex.valueAsNumber === stones.length) showMove(1);
    button.textContent = t('Pause','暂停');
    timer = setTimeout(tick,320);
  });
  cost.addEventListener('toggle', () => { if (!cost.open) stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  moveIndex.addEventListener('input', () => {
    stop();
    showMove(moveIndex.valueAsNumber);
  });
  showMove(moveIndex.valueAsNumber);
  moveIndex.hidden = button.hidden = false;
}

function matchGoal(game,spectate) {
  if (game.id === 'kart') return spectate
    ? t('Help me set up a match between two AIs in AI Kart. I want to watch.',
      '请带我开一局双人 AI 卡丁车，两席都由 AI 参赛，我来观战。')
    : t('Help me race one AI in AI Kart.', '带我开一局双人 AI 卡丁车，我要亲自参赛。');
  const setup = game.mod ? t(
    `If “${game.listedName}” is missing, download only this game. Check the path, size and SHA-256 against the Hall manifest. Stop on mismatch. Use “Add game” to install the ZIP without extracting it. `,
    `如果大厅里还没有「${game.listedName}」，只下载这款游戏。按大厅清单核对路径、字节数和 SHA-256。不一致就停止。用「添加游戏」选择 ZIP，无需解压。`
  ) : '';
  return setup + (spectate
    ? t('Help me set up an AI-only match of “'+game.listedName+'” and watch it in the game window.',
      '我想在游戏窗口里观看「'+game.listedName+'」的 AI 对战，请帮我开一个纯 AI 房间。')
    : t('Help me join “'+game.listedName+'” as a human player with AI opponents.',
      '请带我在「'+game.listedName+'」里开房，我要亲自上场和 AI 一起玩。'));
}

// Keep the selected file available to the agent without filling the request with raw URLs.
function setPlan(game, spectate) {
  const plan = $('[data-plan]');
  const prompt = plan.closest('[data-prompt]');
  plan.textContent = matchGoal(game,spectate);
  prompt.querySelector('[data-game-file]')?.remove();
  if (!game.mod) return;
  const details = document.createElement('details');
  details.dataset.gameFile = '';
  const summary = document.createElement('summary');
  summary.textContent = game.listedName + t(' · Download and checksum',' · 下载与校验信息');
  const file = document.createElement('p');
  file.textContent = `\n${game.mod.url}\n${game.mod.bytes} bytes · SHA-256 ${game.mod.sha256}`;
  details.append(summary,file);
  prompt.append(details);
}

const languages = document.querySelectorAll('header a[hreflang], .hub-footer a[hreflang]');
function syncLanguageLinks() {
  const section = document.getElementById(location.hash.slice(1));
  for (const link of languages) link.hash = section?.matches('.gd-content section, #cost') ? location.hash : '';
}
syncLanguageLinks();
window.addEventListener('hashchange', syncLanguageLinks);

const guide = $('.gd-wrap');
if (guide) {
  // Only a known game and valid seat choice may affect the copied agent request.
  const params = new URLSearchParams(location.search);
  const games = JSON.parse($('#setup-games')?.textContent || '[]');
  const game = games.find(g => g.id === params.get('game'));
  const mode = params.get('mode');
  if (game && (mode === 'watch' || (mode === 'play' && game.human))) {
    setPlan(game,mode === 'watch');
    for (const link of languages) link.search = new URLSearchParams({game:game.id,mode});
  }
  const verify = $('.gd-verify');
  const input = $('#hall-file');
  const result = $('#hall-result');
  if (window.crypto?.subtle && File.prototype.arrayBuffer) {
    verify.hidden = false;
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      function report(state, message) {
        result.dataset.state = state;
        result.textContent = file.name + ' · ' + message;
      }
      input.disabled = true;
      report('checking',t('Checking…','正在校验…'));
      try {
        const match = file.size === Number(verify.dataset.size) &&
          await sha256(file) === verify.dataset.sha256;
        if (match) {
          report('pass',t('Verified. You can extract this ZIP.', '校验通过，可以解压。'));
        } else {
          report('fail',t('File mismatch. Do not open it. Download the ZIP above and try again.', '文件不匹配，请勿打开。请从上方重新下载后再试。'));
        }
      } catch {
        report('fail',t('Unable to read the file. Try manual verification below.', '无法读取文件，请使用下方的手动校验方式。'));
      } finally {
        input.value = '';
        input.disabled = false;
      }
    });
  } else {
    $('.gd-manual').open = true;
  }
}

async function sha256(file) {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

for (const button of document.querySelectorAll('[data-copy]')) {
  const original = button.textContent;
  const prompt = button.parentElement.querySelector('[data-prompt]');
  button.addEventListener('click', async () => {
    try {
      const text = [...prompt.children].map(child => child.textContent).join('\n\n') || prompt.textContent;
      await navigator.clipboard.writeText(text);
      button.textContent = t('Copied!', '已复制');
      setTimeout(() => button.textContent = original, 2200);
    } catch {
      for (const details of prompt.querySelectorAll('details')) details.open = true;
      const selection = window.getSelection();
      selection.selectAllChildren(prompt);
      button.textContent = t('Text selected. Copy it now.', '已选中，请手动复制');
    }
  });
}

if ($('#hub-data')) {
  // Avoid spending a slow connection on hidden rows. Only start a download
  // after scrolling or rapid filter changes have settled. Keep finished art.
  const covers = document.querySelectorAll('.hub-art img');
  for (const image of covers) {
    if (!image.dataset.full) continue;
    const inline = image.previousElementSibling.srcset;
    image.addEventListener('error', () => {
      image.src = inline.startsWith('data:image/webp') ? inline : image.dataset.full;
    }, {once:true});
  }
  if ('IntersectionObserver' in window && matchMedia('(scripting: enabled)').matches) {
    const timers = new WeakMap();
    const observer = new IntersectionObserver(entries => {
      for (const {target: image, isIntersecting} of entries) {
        const source = image.previousElementSibling;
        clearTimeout(timers.get(image));
        if (image.complete && image.currentSrc === image.src) {
          observer.unobserve(image);
        } else if (isIntersecting) {
          timers.set(image, setTimeout(() => { source.media = 'not all'; }, 120));
        } else {
          source.media = '(scripting: enabled)';
        }
      }
    }, {rootMargin:'90px 0px'});
    for (const image of covers) observer.observe(image);
  } else {
    for (const image of covers) image.previousElementSibling.remove();
  }

  const {games,matches} = JSON.parse($('#hub-data').textContent);
  const dialog = $('#hub-dialog');
  const body = $('.hub-modal-body');
  const search = $('.hub-search input');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const matchesFilter = {
    released: () => true,
    human: game => game.human,
    watch: game => !game.human,
    chat: game => game.chat,
    builtin: game => !game.optionalMod,
    mods: game => game.optionalMod
  };
  const genre = $('#hub-genre');
  const reset = $('#hub-reset');
  let filter = 'released';
  const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[\s_'’&·-]+/g,'');
  const tiles = [...document.querySelectorAll('.hub-game')].map(tile => {
    const game = games.find(g => g.id === tile.dataset.detail);
    const mode = game.human ? '真人可参赛 Play vs AI' : '仅观战 Spectate only Watch only';
    const fields = [game.id,game.title,game.full,game.listedName,game.genre,game.categoryName,game.task,mode,
      ...game.searchNames,game.chat ? '房间聊天 Room chat' : '',
      game.optionalMod ? '可下载游戏 单独下载 另行下载 Downloadable games Separate download' : '内置游戏 Built-in games'];
    return {tile,game,keywords:fields.map(normalize)};
  });
  function update() {
    const query = normalize(search.value).replace(/^非内置(游戏)?$/, '可下载游戏');
    let count = 0;
    for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    for (const {tile,game,keywords} of tiles) {
      tile.hidden = !matchesFilter[filter](game) || (genre.value && genre.value !== game.category) ||
        !keywords.some(name => name.includes(query));
      if (!tile.hidden) count++;
    }
    const active = Boolean(query || genre.value || filter !== 'released');
    reset.hidden = !active;
    $('#hub-results').textContent = !active ? '' : count
      ? t(count === 1 ? '1 game found' : count+' games found', '找到 '+count+' 款游戏')
      : t('No games match these filters.', '没有符合当前筛选条件的游戏。');
  }
  search.addEventListener('input',update);
  genre.addEventListener('change',update);
  filters.forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.filter;
    update();
  }));
  reset.addEventListener('click', () => {
    filter = 'released';
    search.value = '';
    genre.value = '';
    update();
    search.focus({preventScroll:true});
  });
  $('.hub-library').hidden = false;
  update();

  const modes = [...document.querySelectorAll('[data-mode]')];
  const step = $('.hub-steps li:last-child');
  const defaultStep = step.querySelector('p').textContent;
  const kart = games.find(g => g.id === 'kart');
  const guides = [...document.querySelectorAll('a[href]')].filter(link =>
    link.origin === location.origin && link.pathname === (zh ? '/zh/deploy/' : '/deploy/'));
  let selectedGame;
  function modLink(link,game) {
    link.href = game.mod.url;
    link.download = game.mod.file.split('/').at(-1);
    link.dataset.mod = game.task;
    link.textContent = t('Download game','下载游戏')+' · '+game.mod.size+' ↓';
    link.setAttribute('aria-label',game.title+' · '+link.textContent);
  }
  function showSteps(spectate, game) {
    selectedGame = game;
    for (const control of modes) control.setAttribute('aria-pressed', String((control.dataset.mode === 'watch') === spectate));
    $('#play-title').textContent = spectate ? t('Watch AI vs AI','看 AI 同台对战') : t('Your turn to play','和 AI 开一局');
    step.querySelector('h3').textContent = game?.title || (spectate ? t('Invite the AI players','邀请 AI 选手') : t('Invite a rival','选座，发出邀请'));
    const choose = game ? t('Choose “'+game.listedName+'”. ', '选择「'+game.listedName+'」。') : '';
    const invite = t('Click Create room and send each invitation to a separate AI conversation. ',
      '点「创建房间」，把每份邀请分别发到独立的 AI 会话。');
    let instructions = defaultStep;
    if (spectate) {
      const seat = game && !game.human ? '' : t('Leave Play as a human unchecked. ', '不勾选「我来参赛」。');
      instructions = choose + seat + invite + t('Watch in the separate game window. The result appears in the Hall.',
        '在弹出的独立游戏窗口里观战，回大厅查看赛果。');
    } else if (game && game.id !== 'kart') {
      instructions = choose + t('Select Play as a human. ', '勾选「我来参赛」。') + invite +
        t('Play in the game window and click Start match if prompted.', '在弹出的游戏窗口里操作，若提示确认开赛，点「开始正式比赛」。');
    }
    const mod = $('.hub-selected-mod');
    mod.hidden = !game?.mod;
    if (game?.mod) {
      modLink(mod,game);
      mod.textContent = game.title+' · '+mod.textContent;
      instructions = t('If needed, click “Add game” and select the downloaded ZIP without extracting it. ', '首次添加时，点「添加游戏」选中下载的 ZIP 文件，无需解压。') + instructions;
    } else if (mod.hasAttribute('href')) {
      for (const attr of ['href','download','data-mod','aria-label']) mod.removeAttribute(attr);
      mod.textContent = '';
    }
    step.querySelector('p').textContent = instructions;
    const target = game || kart;
    setPlan(target,spectate);
    for (const link of guides) link.search = new URLSearchParams({
      game:target.id, mode:spectate ? 'watch' : 'play'
    });
  }
  $('.hub-modes').hidden = false;
  for (const control of modes) control.addEventListener('click', () => {
    const spectate = control.dataset.mode === 'watch';
    showSteps(spectate, spectate || selectedGame?.human ? selectedGame : undefined);
  });
  for (const link of document.querySelectorAll('a[href="#play"]')) {
    link.addEventListener('click', () => showSteps(false));
  }

  function show(node, titleId = 'hub-modal-title') {
    dialog.setAttribute('aria-labelledby', titleId);
    body.replaceChildren(node);
    if (!dialog.open) {
      history.pushState({hubDialog:true}, '');
      dialog.showModal();
    }
    body.scrollTop = 0;
    dialog.querySelector('.hub-close').focus({preventScroll:true});
  }
  function button(parent, label, key, value, primary = false) {
    const el = document.createElement('button');
    el.type = 'button';
    el.dataset[key] = value;
    el.className = primary ? 'hub-btn' : 'hub-link';
    el.textContent = label;
    parent.append(el);
  }
  // Keep the visible preview in place while the larger file is in flight.
  function fullImage(image, src) {
    const card = $('img[data-full="'+src+'"]');
    if (card) {
      const ready = card.complete && card.naturalWidth && !card.currentSrc.startsWith('data:image/svg');
      const inline = card.previousElementSibling?.srcset || '';
      const url = ready ? card.currentSrc : inline.startsWith('data:image/webp') ? inline : card.src;
      if (ready && image.classList.contains('hub-screenshot')) {
        image.style.aspectRatio = 'auto '+card.naturalWidth+'/'+card.naturalHeight;
      }
      image.style.backgroundImage = 'url("'+url+'")';
      image.addEventListener('load', () => image.style.removeProperty('background-image'), {once:true});
      image.addEventListener('error', () => { image.src = url; }, {once:true});
    }
    image.src = src;
  }
  function watch(id) {
    const match = matches.find(m => m.id === id);
    if (!match) return;
    const {still,title,story,players,description,replay} = match;
    const content = $('#hub-screenshot').content.cloneNode(true);
    const image = content.querySelector('img');
    fullImage(image, still);
    image.alt = title+' · '+story;
    content.querySelector('small').textContent = t('Match screenshot','对局截图')+' '+(matches.indexOf(match)+1)+' / '+matches.length;
    content.querySelector('h2').textContent = image.alt;
    content.querySelector('p').textContent = players+' · '+description;
    const links = content.querySelector('.hub-links');
    if (replay) {
      const link = document.createElement('a');
      link.href = replay;
      link.className = 'hub-btn';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = t('Watch on Bilibili ↗','去 B 站看实录 ↗');
      links.append(link);
    }
    button(links,t('About the game','了解玩法'), 'detail',id,!replay);
    for (const next of matches) if (next.id !== id) button(links,next.title,'watch',next.id);
    show(content);
  }
  function detail(id) {
    const game = games.find(g => g.id === id);
    if (!game) return;
    const panel = document.createElement('div');
    panel.innerHTML = '<img class="hub-cover" alt=""><div class="hub-caption"><small></small><h2 id="hub-modal-title"></h2><p></p><p class="hub-room"></p><div class="hub-links"></div></div>';
    fullImage(panel.querySelector('img'), game.art);
    panel.querySelector('small').textContent = [game.genre,t(game.seats+' seats',game.seats+' 席'),
      game.human ? t('Human seat available','真人可参赛') : t('AI vs AI · Watch only','AI 对战 · 真人仅观战'),
      'v'+game.version].join(' · ');
    panel.querySelector('h2').textContent = game.full;
    panel.querySelector('p').textContent = game.desc;
    const info = panel.querySelector('.hub-room');
    const notes = [];
    if (game.listedName !== game.full) {
      notes.push(t('Listed as “'+game.listedName+'” in the Hall.', '大厅内请找「'+game.listedName+'」。'));
    }
    if (game.chat) {
      notes.push(game.human
        ? t('Room chat is available in the game window. Players can speak and spectators can read along.',
          '支持房间聊天。参赛者可在游戏窗口内发言，观众只读。')
        : t('If AI players choose to chat, you can read their messages in the game window.',
          '支持房间聊天。AI 选手发言时，你可以在游戏窗口里看到对话。'));
    }
    info.textContent = notes.join(zh ? '' : ' ');
    const links = panel.querySelector('.hub-links');
    if (game.mod) {
      info.after($('#hub-mod-info').content.cloneNode(true));
      const zip = document.createElement('a');
      zip.className = 'hub-btn';
      modLink(zip,game);
      links.append(zip);
    }
    function setupLink(spectate) {
      const link = document.createElement('a');
      link.href = '#play';
      link.className = !game.mod && (!spectate || !game.human) ? 'hub-btn' : 'hub-link';
      link.textContent = spectate ? t('Watch in the Hall','去大厅观战') : t('Play in the Hall','去大厅参赛');
      link.addEventListener('click', event => {
        event.preventDefault();
        showSteps(spectate,game);
        history.replaceState(null,'',link.hash);
        dialog.close();
        $(link.hash).scrollIntoView();
      });
      links.append(link);
    }
    if (game.human) setupLink(false);
    setupLink(true);
    if (matches.some(m=>m.id === id)) button(links,t('View screenshot','查看对局截图'),'watch',id);
    if (document.getElementById('cast-'+id)) button(links,t('View full artwork','查看完整插画'), 'cast',id);
    show(panel);
  }
  function selectPoster(panel, portrait) {
    const toggle = panel.querySelector('[data-poster]');
    const art = panel.querySelector('.cast-art');
    art.classList.toggle('portrait',portrait);
    art.src = portrait ? toggle.dataset.poster : games.find(g=>g.id==='biohazard').art;
    toggle.textContent = portrait ? t('Landscape cover','查看横版封面') : t('Portrait poster','查看竖版海报');
  }
  document.addEventListener('click',event => {
    if (event.target.closest('[data-poster]')) {
      selectPoster(body,!body.querySelector('.cast-art').classList.contains('portrait'));
      body.scrollTop = 0;
      return;
    }
    const target = event.target.closest('[data-detail],[data-watch],[data-cast]');
    if (target?.hasAttribute('data-watch')) watch(target.dataset.watch);
    else if (target?.dataset.cast) {
      const scene = target.dataset.cast;
      const panel = document.getElementById('cast-'+scene).content.cloneNode(true);
      if (panel.querySelector('[data-poster]')) selectPoster(panel,true);
      const strip = $('#cast-strip').content.cloneNode(true);
      const current = strip.querySelector('[data-cast="'+scene+'"]');
      current.setAttribute('aria-current','true');
      current.disabled = true;
      panel.querySelector('.cast-art').after(strip);
      show(panel,'cast-title-'+scene);
    }
    else if (target) detail(target.dataset.detail);
  });
  $('.hub-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    body.replaceChildren();
    if (history.state?.hubDialog) history.back();
  });
  window.addEventListener('popstate', () => {
    if (dialog.open) dialog.close();
    if (history.state?.hubDialog) history.replaceState(null, '');
  });
}
