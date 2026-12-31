import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { previewPackages } from './preview-packages.mjs';
const directory = process.env.AI_PLAYER_PACKAGE_DIR;
const root = resolve(fileURLToPath(new URL(directory ? '../.qa/packages/' : '../.qa/review/', import.meta.url)));
const port = Number(process.env.PORT || 4321);
const packages = directory ? await previewPackages(directory,
  JSON.parse(await readFile(resolve(root, 'releases/hall.json'), 'utf8')).hall) : new Map();
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.json':'application/json; charset=utf-8', '.txt':'text/plain; charset=utf-8', '.md':'text/plain; charset=utf-8', '.wav':'audio/wav', '.jpg':'image/jpeg', '.png':'image/png', '.webp':'image/webp' };
createServer(async (req, res) => {
  try {
    if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405, {Allow:'GET, HEAD'}); return res.end(); }
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const zip = packages.get(pathname);
    if (zip) {
      res.writeHead(200, {
        'Content-Type': 'application/zip', 'Content-Length': zip.data.length,
        'Content-Disposition': 'attachment; filename="' + zip.filename + '"',
        'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
      });
      return res.end(req.method === 'HEAD' ? undefined : zip.data);
    }
    let target = resolve(root, '.' + pathname);
    if (target !== root && !target.startsWith(root + sep)) { res.writeHead(403); return res.end('Forbidden'); }
    if ((await stat(target)).isDirectory()) {
      if (!pathname.endsWith('/')) {
        const url = new URL(req.url, 'http://localhost');
        res.writeHead(308, { Location: url.pathname + '/' + url.search });
        return res.end();
      }
      target = resolve(target, 'index.html');
    }
    const meta = await stat(target);
    if (!meta.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const size = meta.size;
    const headers = {'Content-Type': types[extname(target)] || 'application/octet-stream','Cache-Control':'no-store','Accept-Ranges':'bytes'};
    let start = 0, end = size-1, status = 200;
    if (req.headers.range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (m && (m[1] || m[2]) && size > 0) {
        start = m[1] ? Number(m[1]) : Math.max(0,size-Number(m[2]));
        end = m[1] && m[2] ? Math.min(end,Number(m[2])) : end;
        if (Number.isSafeInteger(start) && Number.isSafeInteger(end) && start <= end && start < size) {
          status = 206;
          headers['Content-Range'] = 'bytes '+start+'-'+end+'/'+size;
        }
      }
      if (status !== 206) { res.writeHead(416, {'Content-Range':'bytes */'+size}); return res.end(); }
    }
    headers['Content-Length'] = end-start+1;
    res.writeHead(status,headers);
    if (req.method === 'HEAD' || size === 0) return res.end();
    const stream = createReadStream(target,{start,end});
    res.on('close',()=>stream.destroy());
    stream.on('error',()=>res.destroy());
    stream.pipe(res);
  } catch { if (!res.headersSent) { res.writeHead(404); res.end('Not found'); } else res.destroy(); }
}).listen(port, '127.0.0.1', () => console.log('Local: http://127.0.0.1:'+port));
