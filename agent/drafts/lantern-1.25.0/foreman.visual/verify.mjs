// Run the extra checks against a trusted Lantern site source, without a browser.
// Usage in the project root: node foreman.visual/verify.mjs [site-source.html]
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const file=process.argv[2]||'Lantern.html';
const path=name=>fileURLToPath(new URL(name,import.meta.url));
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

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


  const F=L.findTools, catalog=F.catalog(), kinds=Object.create(null);
  assert.equal(errors.length,0,errors.join(" | "));
  for (const entry of catalog) {
    const r=entry.e;
    if (r.app) assert.ok(L.apps[r.app],'Absent destination '+r.app);
    kinds[r.kind]=(kinds[r.kind]||0)+1;
  }
  assert.equal(kinds.tile,apps.length);
  assert.equal(kinds.guide,L.guide.list().length);
  assert.equal(kinds.lesson,L.mathLessons.list().length);
  assert.ok(kinds.function>=L.formula.all().length);
  const csvEdge=[['local','two\rlines'],['茶','comma, quote"']];
  assert.equal(JSON.stringify(L.csv.parse('\ufeff'+L.csv.stringify(csvEdge))),JSON.stringify(csvEdge));
  assert.equal(L.fmtNum(1000000000001),'1000000000001');
  console.log('Built-in checks',tests.pass,'| Public catalog',catalog.length,JSON.stringify(kinds));
  for(const name of ['formulas','dates']){
    const data=runInNewContext(await readFile(path(name+'.js'),'utf8'),env,{filename:name,timeout:10000});
    const failures=data.__fail||data.fail;
    assert.equal(failures.length,0,JSON.stringify(failures));
    console.log(name,data.checks,'checks passed');
  }
  execFileSync(process.execPath,[path('storage.mjs'),file],{stdio:'inherit'});
  console.log('PASS',file);
