// A browser-free check for trusted Lantern sources. Collect registrations before
// DOMContentLoaded. The DOM doubles do not render a UI or start any timers.
// The AI module is loaded in its own strict function. No GPU or model is used.
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

export async function render({file, scene}) {
  const html = await readFile(file, 'utf8');
  const scripts = Array.from(html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi),
    ([, attrs, text]) => ({text, module: /\btype\s*=\s*["']module["']/i.test(attrs)}));
  if (!scripts.length) throw Error('No source scripts in ' + file);
  const noop = () => {};
  const document = {
    scripts, readyState: 'loading', addEventListener: noop,
    createTextNode: String, getElementById: () => null, querySelector: () => null,
    createElement: () => ({style: {}, appendChild: noop, setAttribute: noop, addEventListener: noop}),
    head: {appendChild: noop}, body: {appendChild: noop}
  };
  const env = {
    document, navigator: {language: 'en'}, location: new URL('file:///Lantern.html'),
    TextEncoder, TextDecoder, Blob, URL, URLSearchParams, atob, btoa, Event,
    setTimeout: noop, setInterval: noop, addEventListener: noop, dispatchEvent: noop
  };
  env.window = env;
  const code = scripts.map(s => s.module ? '(function(){\n"use strict";\n' + s.text + '\n})();' : s.text);
  runInNewContext(code.join('\n;\n'), env, {filename: file, timeout: 30000});

  const L = env.Lantern, tests = L.selftest.run();
  const errors = tests.fail.map(t => t.name + ': ' + t.err);
  if (!tests.pass) errors.push('No Lantern self-tests passed.');
  if (!L.llm?.ready) errors.push('The built-in AI engine did not register.');
  if (!L.forge.read('CORE') || !L.forge.read('CALC')) errors.push('Forge cannot read the original module delimiters.');
  const csv = [['City','Note'],['Tulsa','Comma, "quote"\nnew line']];
  if (JSON.stringify(L.csv.parse(L.csv.stringify(csv))) !== JSON.stringify(csv)) errors.push('CSV round trip failed.');
  const apps = L.order;
  if (new Set(apps).size !== apps.length) errors.push('Duplicate app registration.');
  for (const id of apps) if (typeof L.apps[id]?.mount !== 'function') errors.push('Cannot open ' + id);
  for (const id of ['writer','compose','ai','sheet','slides','calc','draw','forge']) {
    if (!apps.includes(id)) errors.push('Missing app ' + id);
  }

  // Rasterize the actual Lantern QR encoder result with the same four-cell
  // quiet zone and integer pixel scale as SHARE_CARD. No server is contacted.
  const matrix = L.qr.matrix('Lantern');
  if (!matrix?.length || matrix.some(row => row.length !== matrix.length)) throw Error('Invalid QR matrix.');
  const side = matrix.length + 8, scale = Math.ceil(160 / side);
  const {width, height} = scene;
  if (width !== side * scale || height !== width) throw Error('Unexpected QR dimensions.');
  const data = new Uint8Array(width * height * 4).fill(255);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (!matrix[Math.floor(y / scale) - 4]?.[Math.floor(x / scale) - 4]) continue;
    const p = 4 * (y * width + x);
    data[p] = data[p + 1] = data[p + 2] = 0;
  }
  const facts = {version: L.version, apps: apps.length, selfTests: tests.pass, formulaNames: L.formula.all().length,
    forgeModules: L.forge.list().length, engineRegistered: !!L.llm?.ready, qrWidth: matrix.length, __fail: errors};
  return {width, height, data, facts};
}
