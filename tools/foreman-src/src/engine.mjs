// Loads PCEngine straight out of a Project Context Studio bundle, so the foreman
// splits, merges and gates with exactly the code the dashboard runs.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import crypto from 'node:crypto';

export const sha = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 12);

export function findStudio(explicit, dirs) {
  if (explicit) return path.resolve(explicit);
  for (const d of dirs) {
    if (!d || !fs.existsSync(d)) continue;
    const hit = fs.readdirSync(d).filter((f) => /project[_ -]?context[_ -]?studio.*\.html?$/i.test(f)).sort().pop();
    if (hit) return path.join(d, hit);
  }
  return null;
}

export function loadEngine(studioPath) {
  if (!studioPath || !fs.existsSync(studioPath)) {
    throw new Error('Project Context Studio bundle not found. Put Project_Context_Studio*.html next to foreman.mjs or pass --studio <path>.');
  }
  const html = fs.readFileSync(studioPath, 'utf8');
  const m = html.match(/<script[^>]*type=["']__bundler\/manifest["'][^>]*>\s*([\s\S]*?)\s*<\/script>/i);
  if (!m) throw new Error(studioPath + ' is not a Project Context Studio bundle (no asset manifest).');
  const manifest = JSON.parse(m[1]);
  for (const entry of Object.values(manifest)) {
    let buf = Buffer.from(entry.data, 'base64');
    if (entry.compressed) buf = zlib.gunzipSync(buf);
    const src = buf.toString('utf8');
    if (!/window\.PCEngine\s*=/.test(src)) continue;
    const window = {};
    vm.runInContext(src, vm.createContext({ window, console }), { filename: 'PCEngine.js' });
    if (window.PCEngine && typeof window.PCEngine.mergeSession === 'function') {
      return { E: window.PCEngine, engineSha: sha(src), studio: studioPath };
    }
  }
  throw new Error('PCEngine was not found inside ' + studioPath);
}
