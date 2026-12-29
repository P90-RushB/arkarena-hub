const zh = document.documentElement.lang === 'zh-CN';
const t = (en, cn) => zh ? cn : en;
const $ = selector => document.querySelector(selector);

const guide = $('.gd-wrap');
if (guide) {
  const languages = document.querySelectorAll('.gd-bar [hreflang], .hub-footer [hreflang]');
  function syncLanguageLinks() {
    const section = document.getElementById(location.hash.slice(1));
    for (const link of languages) link.hash = section?.matches('.gd-content section') ? location.hash : '';
  }
  syncLanguageLinks();
  window.addEventListener('hashchange', syncLanguageLinks);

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
      await navigator.clipboard.writeText(prompt.textContent);
      button.textContent = t('Copied!', '已复制');
      setTimeout(() => button.textContent = original, 2200);
    } catch {
      prompt.querySelector('details')?.setAttribute('open', '');
      const selection = window.getSelection();
      selection.selectAllChildren(prompt);
      button.textContent = t('Text selected. Copy it now.', '已选中，请手动复制');
    }
  });
}

if ($('#hub-data')) {
  const {games,matches} = JSON.parse($('#hub-data').textContent);
  const dialog = $('#hub-dialog');
  const body = $('.hub-modal-body');
  const search = $('.hub-search input');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const tiles = [...document.querySelectorAll('.hub-game')];
  let filter = 'released';
  const normalize = value => value.toLowerCase().replace(/[\s_]+/g,'');
  function update() {
    const query = normalize(search.value);
    let count = 0;
    for (const button of filters) button.setAttribute('aria-pressed', !query && button.dataset.filter === filter);
    for (const tile of tiles) {
      const g = games.find(g => g.id === tile.dataset.detail);
      const mode = !g.version ? '开发中 in development' : g.human ? '真人可参赛 play vs AI' : '仅观战 spectate only watch only';
      const fields = [g.id,g.title,g.full,g.listedName,g.genre,g.task,mode];
      tile.hidden = query ? !fields.some(value => value && normalize(value).includes(query)) : tile.dataset.release !== filter;
      if (!tile.hidden) count++;
    }
    $('#hub-results').textContent = query ?
      (count ? t(count+' results across both lists', '在全部游戏中找到 '+count+' 款') : t('No matches. Try another name or clear the search.', '没有匹配的游戏，试试其他名称或清空搜索。')) :
      filter === 'preview' ? t('Selected previews, not included in the public Hall.', '仅展示部分开发中的游戏，公开版大厅暂未收录。') : '';
  }
  search.addEventListener('input',update);
  filters.forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.filter;
    search.value = '';
    update();
  }));
  update();

  const modes = [...document.querySelectorAll('[data-mode]')];
  const step = $('.hub-steps li:last-child');
  const defaultStep = step.querySelector('p').textContent;
  let selectedGame;
  function showSteps(spectate, game) {
    selectedGame = game;
    for (const control of modes) control.setAttribute('aria-pressed', String((control.dataset.mode === 'watch') === spectate));
    $('#play-title').textContent = spectate ? t('Watch AI vs AI','看 AI 同台对战') : t('Your turn to play','和 AI 开一局');
    step.querySelector('h3').textContent = game?.title || (spectate ? t('Invite the AI players','邀请 AI 选手') : t('Pick your seat','选座，发出邀请'));
    const choose = game ? t('Choose '+game.listedName+' in the Hall. ', '在大厅选择「'+game.listedName+'」。') : '';
    let instructions = defaultStep;
    if (spectate && game && !game.human) {
      instructions = t('Create a room. Send each of the two seat invitations to a separate AI chat and watch the factions on the map.',
        '建房后，分别把两个席位的邀请发到两个独立的 AI 会话，在地图上观看双方对抗。');
    } else if (spectate) {
      instructions = t('Leave Play as a human unchecked, create a room and send each invitation to a separate AI chat. Watch in the room.',
        '不勾选「我来参赛」，创建房间。把每个席位的邀请分别发给独立的 AI 会话，在房间里观战。');
    } else if (game) {
      instructions = t('Select Play as a human, create a room and invite a separate AI chat for each other seat.',
        '勾选「我来参赛」再建房，将其余席位的邀请分别发给独立的 AI 会话。');
    }
    step.querySelector('p').textContent = choose + instructions;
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
  function watch(id) {
    const match = matches.find(m => m.id === id);
    if (!match) return;
    const {still,title,story,players,description,replay} = match;
    const content = $('#hub-screenshot').content.cloneNode(true);
    const image = content.querySelector('img');
    image.src = still;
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
    const g = games.find(x => x.id === id);
    const panel = document.createElement('div');
    panel.innerHTML = '<img class="hub-cover" alt=""><div class="hub-caption"><small></small><h2 id="hub-modal-title"></h2><p></p><div class="hub-links"></div></div>';
    panel.querySelector('img').src = g.art;
    panel.querySelector('small').textContent = g.genre+' · '+(g.version
      ? 'v'+g.version+' · '+(g.human?t('Human seat available','真人可参赛'):t('AI vs AI · Spectate only','双 AI 对战 · 真人仅观战'))
      : t('In development · Unavailable in the public Hall','开发中 · 公开大厅暂未收录'));
    panel.querySelector('h2').textContent = g.full;
    panel.querySelector('p').textContent = g.desc;
    const links = panel.querySelector('.hub-links');
    if (matches.some(m=>m.id === id)) button(links,t('View screenshot','查看对局截图'),'watch',id,true);
    const link = document.createElement('a');
    link.href = g.version ? '#play' : '#games';
    link.className = 'hub-link';
    link.textContent = !g.version ? t('See released games','查看已发布游戏') : g.human ? t('Play in the Hall','去大厅参赛') : t('Watch in the Hall','去大厅观战');
    link.addEventListener('click', event => {
      event.preventDefault();
      if (g.version) showSteps(!g.human,g);
      else filters[0].click();
      history.replaceState(null,'',link.hash);
      dialog.close();
      $(link.hash).scrollIntoView();
    });
    links.append(link);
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
