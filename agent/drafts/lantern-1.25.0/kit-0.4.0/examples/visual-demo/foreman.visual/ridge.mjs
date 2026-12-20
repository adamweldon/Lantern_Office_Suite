import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

export async function render({ file, scene }) {
  const html = await readFile(file, 'utf8');
  const module = /^\/\/ MODULE: RIDGE START\r?\n([\s\S]*?)^\/\/ MODULE: RIDGE END\s*$/m.exec(html);
  if (!module) throw new Error('Missing RIDGE module');

  const { width, height } = scene;
  // Execute the checked-out project module, which the browser also calls.
  const data = runInNewContext(
    module[1] + '\nrenderRidge(width, height);',
    { Uint8Array, width, height },
    { filename: String(file), timeout: 1000 }
  );
  return { width, height, data, facts: { scene: 'ridge' } };
}
