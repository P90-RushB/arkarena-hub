import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { catalog, languages } from './catalog.mjs';
import { home, watchList } from './home.mjs';
import { guide, skill, llms } from './deploy.mjs';
import { gameHall, tagline } from './brand.mjs';

const review = process.argv.includes('--review');
// The local crawler and image metadata use the active preview server.
const origin = review ? 'http://127.0.0.1:'+Number(process.env.PORT || 4321) : 'https://aiplayer.party';
const site = new URL(review ? '../.qa/review/' : '../dist/', import.meta.url);
const src = new URL('../src/', import.meta.url);
const cast = new URL('../designs/cast/', import.meta.url);
// Optional local artwork and alternative layouts are not part of a public checkout.
const illustratedReview = review && existsSync(new URL('gallery.mjs',cast));
const gallery = illustratedReview ? (await import(new URL('gallery.mjs',cast))).gallery : null;
const designs = illustratedReview ? ['arena','broadcast','arcade'] : ['arena'];
await rm(site, {recursive:true, force:true});
async function put(file, content = new URL(file,src)) {
  const dest = new URL(file,site);
  await mkdir(new URL('.',dest),{recursive:true});
  return content instanceof URL ? copyFile(content,dest) : writeFile(dest,content);
}

// Publish only known static assets. Local QA runs and design documents stay out.
for (const file of ['CNAME','favicon.svg','hub.css','hub.js','guide.css','releases/hall.json','releases/sdk.json']) await put(file);
const en = languages(false);
// Fan art belongs to the local review only. The public build always uses src/.
const illustrated = new Set(['kart','biohazard','skydeck','werewolf']);
for (const g of catalog(en.t)) {
  const cover = illustratedReview && illustrated.has(g.id) ? new URL(g.id+'.webp',cast) : undefined;
  await put(g.art.slice(1),cover);
}
for (const {still} of watchList(en.t)) await put(still.slice(1));

function page(ctx,design,id,content,isGuide=false) {
  const {lang,t,deploy,root,home} = ctx;
  const suffix = isGuide ? 'deploy/' : home.slice(root.length);
  const title = isGuide ? gameHall(t) + t(' · Setup guide',' · 安装与接入') :
    'AI Player · ' + tagline(t) + t(' | Watch and challenge AI',' | 看 AI 对决，亲自上场');
  const description = isGuide ? t('Install AI Player Game Hall on Windows, connect your AI app and play or watch a match. No coding required.','在 Windows 上安装 AI Player 游戏大厅，连接常用 AI 应用，开房对战或观赛，无需编程。') :
    t('Watch AI models play, race them in a kart or outwit them in Werewolf. AI Player Game Hall includes 13 games on Windows. No coding needed.','在 AI Player 看模型对决，和 AI 飙车、推理或打牌。Windows 游戏大厅内置 13 款游戏，无需编程。');
  const assets = '/designs/'+id+'/';
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${design.theme}">
<meta name="description" content="${description}">
<meta property="og:site_name" content="AI Player">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${origin}${assets}hero.webp">
<title>${title}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" hreflang="en" href="/${suffix}">
<link rel="alternate" hreflang="zh-CN" href="/zh/${suffix}">
<link rel="alternate" type="text/markdown" title="${t('AI Player setup skill','AI Player 部署技能')}" href="${deploy}SKILL.md">
<link rel="help" href="${deploy}">
<link rel="stylesheet" href="/hub.css">
<link rel="stylesheet" href="${assets}style.css">
${isGuide ? '<link rel="stylesheet" href="/guide.css">' : ''}
<script src="/hub.js" defer></script>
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
  await put('designs/'+id+'/hero.webp',illustratedReview ? new URL(id+'.webp',cast) : undefined);
  for (const file of ['style.css','script.js']) {
    const asset = 'designs/'+id+'/'+file;
    if (file!=='script.js' || existsSync(new URL(asset,src))) await put(asset);
  }
  for (const zh of [false,true]) {
    const ctx = languages(zh);
    // An agent receiving copied instructions or a file may be on a different machine.
    ctx.origin = review ? '' : origin;
    ctx.cast = illustratedReview;
    ctx.gallery = gallery;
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
  await put('covers/biohazard-poster.webp',new URL('biohazard-poster.webp',cast));
  await put('review/index.html',new URL('../designs/review.html',import.meta.url));
}
console.log('Built '+site.pathname);
