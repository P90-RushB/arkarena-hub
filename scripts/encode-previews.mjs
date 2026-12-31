// Optional authoring step after changing a large image. Deployment uses the
// committed WebP files and needs only Node.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { previews } from './card-image.mjs';

const src = fileURLToPath(new URL('../src/', import.meta.url));
mkdirSync(new URL('../src/thumbs/', import.meta.url), {recursive: true});
for (const [original, {card, tiny}] of previews) {
  const width = original.startsWith('/media/') ? 848 : 640;
  for (const [target, pixels, quality, filter] of [[card, width, 80, 'lanczos'], [tiny, 112, 30, 'area']]) {
    if (existsSync(new URL('../src/' + target, import.meta.url))) continue;
    execFileSync(process.env.FFMPEG || 'ffmpeg', [
      '-nostdin', '-v', 'error', '-n', '-i', original.slice(1), '-an', '-map_metadata', '-1',
      '-frames:v', '1', '-vf', `scale=${pixels}:-2:flags=${filter}`,
      '-c:v', 'libwebp', '-q:v', String(quality), '-compression_level', '6', target
    ], {cwd: src, stdio: 'inherit', windowsHide: true});
  }
}
