import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { catalog, languages, release } from './catalog.mjs';
import { home, watchList } from './home.mjs';
import { guide, skill, llms } from './deploy.mjs';
import { sounds } from './match-update.mjs';
import { previews } from './card-image.mjs';
import { gallery } from '../designs/gallery.mjs';
import { gameHall, siteName, tagline } from './brand.mjs';

const review = process.argv.includes('--review');
// The local crawler and image metadata use the active preview server.
const origin = review ? 'http://127.0.0.1:'+Number(process.env.PORT || 4321) : 'https://aiplayer.party';
const site = new URL(review ? (process.env.AI_PLAYER_PACKAGE_DIR ? '../.qa/packages/' : '../.qa/review/') : '../dist/', import.meta.url);
const src = new URL('../src/', import.meta.url);
// Hash and emit identical text bytes on Windows and Linux. Release manifests
// and binary artwork keep their original bytes.
const webText = async file => (await readFile(new URL(file,src),'utf8')).replaceAll('\r\n','\n');
// Site features can change independently of the downloadable Hall version.
const assetsHash = createHash('sha256');
const shared = new Map();
for (const file of ['hub.css','hub.js','guide.css']) {
  shared.set(file, await webText(file));
  assetsHash.update(shared.get(file));
}
const assetsVersion = assetsHash.digest('hex').slice(0,12);
const cast = new URL('../designs/cast/', import.meta.url);
// Optional local artwork and alternative layouts are not part of a public checkout.
const illustratedReview = review && existsSync(new URL('gallery.mjs',cast));
const localGallery = illustratedReview ? (await import(new URL('gallery.mjs',cast))).gallery : null;
const designs = illustratedReview ? ['arena','broadcast','arcade'] : ['arena'];
await rm(site, {recursive:true, force:true});
async function put(file, content = new URL(file,src)) {
  const dest = new URL(file,site);
  await mkdir(new URL('.',dest),{recursive:true});
  return content instanceof URL ? copyFile(content,dest) : writeFile(dest,content);
}

// Publish only known static assets. Local QA runs and design documents stay out.
for (const [file,content] of shared) await put(file,content);
for (const file of ['CNAME','favicon.svg']) await put(file,await webText(file));
for (const file of ['releases/hall.json','releases/sdk.json']) await put(file);
const en = languages(false);
for (const g of catalog(en.t)) await put(g.art.slice(1));
await put('covers/biohazard-poster.webp');
for (const {still} of watchList(en.t)) await put(still.slice(1));
for (const {card} of previews.values()) await put(card);
for (const [name] of sounds) await put('media/'+name+'.wav');

function page(ctx,design,id,content,isGuide=false) {
  const {lang,t,deploy,root,home} = ctx;
  const suffix = isGuide ? 'deploy/' : home.slice(root.length);
  const title = isGuide ? gameHall(t) + t(' · Setup guide',' · 安装与接入 | AI玩家网') :
    siteName(t) + ' · ' + t(tagline(t), 'AI Player') + t(' | Watch and challenge AI',' | 看 AI 对决，亲自上场');
  const count = release.hall.included_games.length;
  const optional = release.hall.downloadable_games.length;
  const description = isGuide ? t('Install AI Player Game Hall on Windows, connect your AI app and play or watch a match. No coding required.','在 Windows 上安装 AI Player 游戏大厅，连接常用 AI 应用，开房对战或观赛，无需编程。') :
    t(`Watch AI models compete or take them on in AI Kart and Werewolf. The Windows Game Hall includes ${count} games, with ${optional} more to download. No coding needed.`,`来 AI玩家网，看模型对决，和 AI 飙车、推理或打牌。Windows 大厅内置 ${count} 款游戏，另有 ${optional} 款可单独下载，无需编程。`);
  const assets = '/designs/'+id+'/';
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${design.theme}">
<meta name="description" content="${description}">
<meta property="og:site_name" content="${siteName(t)}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${origin}${assets}hero.webp">
<title>${title}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" hreflang="en" href="/${suffix}">
<link rel="alternate" hreflang="zh-CN" href="/zh/${suffix}">
<link rel="alternate" type="text/markdown" title="${t('AI Player setup skill','AI Player 部署技能')}" href="${deploy}SKILL.md">
<link rel="help" href="${deploy}">
<link rel="stylesheet" href="/hub.css?v=${assetsVersion}">
<link rel="stylesheet" href="${assets}style.css">
${isGuide ? `<link rel="stylesheet" href="/guide.css?v=${assetsVersion}">` : ''}
<script src="/hub.js?v=${assetsVersion}" defer onerror="document.querySelectorAll('.hub-art source').forEach(s=>s.remove())"></script>
${!isGuide && existsSync(new URL('.'+assets+'script.js',src)) ? '<script src="'+assets+'script.js" defer></script>' : ''}
</head>
<body class="${id}${isGuide?' guide':''}">
<a class="hub-skip" href="#main">${t('Skip to content','跳到正文')}</a>
${content}
</body>
</html>
`;
}
for (const id of designs) {
  const design = await import('../designs/'+id+'.mjs');
  const path = id==='arena' ? '' : id+'/';
  await put('designs/'+id+'/hero.webp',id==='arena' ? undefined : new URL(id+'.webp',cast));
  for (const file of ['style.css','script.js']) {
    const asset = 'designs/'+id+'/'+file;
    if (file!=='script.js' || existsSync(new URL(asset,src))) await put(asset,await webText(asset));
  }
  for (const zh of [false,true]) {
    const ctx = languages(zh);
    // An agent receiving copied instructions or a file may be on a different machine.
    ctx.origin = review ? '' : origin;
    ctx.gallery = id==='arena' ? gallery : localGallery;
    ctx.designId = id;
    ctx.home = ctx.root+path;
    ctx.locale = languages(!zh).root+path;
    await put(ctx.home.slice(1)+'index.html',page(ctx,design,id,home(ctx,design)));
    if (!path) {
      const dir = ctx.deploy.slice(1);
      await put(dir+'index.html',page(ctx,design,id,guide(ctx),true));
      await put(dir+'SKILL.md',skill(ctx));
    }
  }
}
await put('llms.txt',llms(origin));
if (illustratedReview) {
  await put('review/index.html',new URL('../designs/review.html',import.meta.url));
}
console.log('Built '+site.pathname);
