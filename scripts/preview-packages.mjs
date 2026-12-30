import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';

// Only the exact, verified delivery files are served. Never expose a directory
// tree, an extracted install, a player profile, or a developer's build output.
export async function previewPackages(directory, hall) {
  const downloads = new Map();
  if (!/^\d+\.\d+\.\d+(?:-[a-z0-9.]+)?$/.test(hall.release_version)) {
    throw Error('Invalid package release version');
  }
  for (const item of [hall, ...hall.downloadable_games]) {
    const filename = basename(item.file);
    const expected = item === hall ? 'windows-x64/AIPlayer-Windows-x64.zip' : 'games/' + item.id + '.zip';
    if (item.file !== 'env/' + hall.release_version + '/' + expected ||
        (item !== hall && !/^[a-z][a-z0-9_]*$/.test(item.id))) {
      throw Error('Invalid game package name');
    }
    const file = item === hall ? join(directory, 'AIPlayer-Windows-x64.zip')
      : join(directory, 'games', filename);
    const data = await readFile(file);
    if (data.length !== item.bytes || createHash('sha256').update(data).digest('hex') !== item.sha256) {
      throw Error('Wrong package for this preview: ' + filename);
    }
    const route = '/downloads/' + item.file;
    if (downloads.has(route)) throw Error('Duplicate game package');
    downloads.set(route, { filename, data });
  }
  return downloads;
}
