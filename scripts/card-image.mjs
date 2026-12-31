import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// Only the seven large images above the catalogue need an extra size. Include
// the original's digest so that replacing a match cannot leave a stale preview.
const files = [
  'covers/kart.webp', 'covers/skydeck.webp', 'covers/biohazard.webp', 'covers/werewolf.webp',
  'media/kart.jpg', 'media/showcase.jpg', 'media/skydeck.jpg'
];
const source = new URL('../src/', import.meta.url);
export const previews = new Map(files.map(file => {
  const image = readFileSync(new URL(file, source));
  const hash = createHash('sha256').update(image).digest('hex').slice(0, 10);
  const stem = 'thumbs/' + file.split('.')[0].replace('/', '-') + '-' + hash;
  return ['/' + file, {card: stem + '.webp', tiny: stem + '-small.webp'}];
}));

// The featured row and gallery paint immediately, even on a slow connection.
// Other rows reserve space until scrolled into view. Without JS the card loads directly.
export function cardImage(src, width, height, inline = false) {
  const preview = previews.get(src);
  const base = inline && preview
    ? 'data:image/webp;base64,' + readFileSync(new URL(preview.tiny, source)).toString('base64')
    : "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'/%3E";
  const asset = preview ? '/' + preview.card : src;
  const full = preview ? ` data-full="${src}"` : '';
  return `<picture class="hub-art"><source media="(scripting: enabled)" srcset="${base}"><img src="${asset}"${full} width="${width}" height="${height}" loading="lazy" alt=""></picture>`;
}
