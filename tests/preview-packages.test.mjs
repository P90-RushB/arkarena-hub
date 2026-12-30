import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { previewPackages } from '../scripts/preview-packages.mjs';

test('serve only the exact Hall and MOD bytes pinned by the local manifest', async t => {
  const root = await mkdtemp(join(tmpdir(), 'aiplayer-preview-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  await mkdir(join(root,'MODs'));
  const item = (file,data) => ({
    file:'env/1.2.3-preview.1/'+file, bytes:data.length,
    sha256:createHash('sha256').update(data).digest('hex')
  });
  const mod = {...item('mods/duel.zip','demo'),id:'duel'};
  const hall = {...item('windows-x64/AIPlayer-Windows-x64.zip','test'),
    release_version:'1.2.3-preview.1',mods:[mod]};
  const modPath = join(root,'MODs','duel.zip');
  await writeFile(join(root,'AIPlayer-Windows-x64-Preview.zip'),'test');
  await writeFile(join(root,'MODs','other.zip'),'hidden');
  await assert.rejects(previewPackages(root,hall),{code:'ENOENT'});
  await writeFile(modPath,'demo');
  const files = await previewPackages(root,hall);
  assert.deepEqual([...files.keys()],[hall,mod].map(i=>'/downloads/'+i.file));
  const response = files.get('/downloads/'+mod.file);
  assert.equal(response.filename,'duel.zip');
  await writeFile(modPath,'edit');
  assert.equal(response.data.toString(),'demo');
  await assert.rejects(previewPackages(root,hall),/Wrong package/);
  await writeFile(modPath,'demo');
  await assert.rejects(previewPackages(root,{...hall,bytes:0}),/Wrong package/);
  await assert.rejects(previewPackages(root,{...hall,mods:[mod,mod]}),/Duplicate/);
  for(const file of ['mods/duel.zip','env/1.2.3-preview.1/mods/../duel.zip',mod.file+'?key']) {
    await assert.rejects(previewPackages(root,{...hall,mods:[{...mod,file}]}),/Invalid game package/);
  }
});
