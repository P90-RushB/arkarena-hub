// Use the real src without JavaScript. With scripting enabled the browser
// reserves the same space without queuing the entire grid of illustrations.
export function cardImage(src, width, height) {
  return `<picture class="hub-art"><source media="(scripting: enabled)" srcset="data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'/%3E"><img src="${src}" width="${width}" height="${height}" loading="lazy" alt=""></picture>`;
}
