// foreman — runs many workers on one Project Context Studio monolith.
//   The Studio's own engine splits, merges and gates. The foreman adds what several
//   simultaneous writers need: one owner per module, contracts that hold still,
//   a link check, a merge queue, and a browser run of the result.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { findBrowser, openBrowser } from '../../visual/browser.mjs';
import { runVisual, visualFingerprint, validateChanges } from '../../visual/index.mjs';
import { loadEngine, findStudio, sha } from './engine.mjs';
import { analyzeText, describeModules, contractBreaks, parseAlone } from './link.mjs';
import { buildBundleHtml } from './pack.mjs';

const VERSION = '0.4.0';
const SELF = fileURLToPath(new URL('../../foreman.mjs',import.meta.url));
const argv = process.argv.slice(2);
const cmd = argv[0];
const flags = {}, pos = [];
const switches=new Set(['--record','--replace','--self-test','--require-browser','--visual','--no-smoke','--no-bisect','--accept-probe','--force','--kit']);
for (let i = 1; i < argv.length; i++) {
  const a = argv[i];
  if (switches.has(a)) { flags[a.slice(2)] = true; continue; }
  if (a.startsWith('--')) { const n = argv[i + 1]; if (n !== undefined && !n.startsWith('--')) { flags[a.slice(2)] = n; i++; } else flags[a.slice(2)] = true; }
  else pos.push(a);
}

const die = (msg) => { console.error('foreman: ' + msg); process.exit(2); };
const readJ = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const writeF = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const writeJ = (p, o) => writeF(p, JSON.stringify(o, null, 2));
const today = () => new Date().toISOString().slice(0, 10).replace(/-/g, '');
const num = (n) => Number(n).toLocaleString('en-US');
const keyOf = (v) => [v.rule, v.module, v.symbol, v.other].join('|');
const noBlank = (s) => s.split('\n').filter((l) => l.trim() !== '').join('\n');
const HARD = new Set(['syntax', 'unresolved', 'undeclared-dep', 'unexported-use', 'export-missing', 'load-order', 'dom-id', 'orphan-dep',
  'cycle', 'balance', 'contract-closure', 'size', 'ghost', 'ghost-guarded', 'orphan-depends', 'contract-check-error']);

function findProject() {
  let d = path.resolve(flags.project || process.cwd());
  for (let i = 0; i < 6; i++) {
    if (fs.existsSync(path.join(d, '.foreman', 'state.json'))) return d;
    const up = path.dirname(d); if (up === d) break; d = up;
  }
  die('no .foreman/ workspace here. Run: foreman init <monolith> first, or pass --project <dir>.');
}

function loadCfg(dir) {
  const p = path.join(dir, 'foreman.config.json');
  const c = fs.existsSync(p) ? readJ(p) : {};
  const smoke = c.smoke || {};
  if (smoke.probeFile && !smoke.probe) smoke.probe = fs.readFileSync(path.join(dir, smoke.probeFile), 'utf8');
  return { lantern: c.lantern, sizeLimit: c.sizeLimit || 2500, ownedTokenBudget: c.ownedTokenBudget || 12000, domIdFns: c.domIdFns || [], globals: c.globals || [], smoke, visual:c.visual };
}

// ---------------------------------------------------------------- context
function openCtx(dir) {
  const fdir = path.join(dir, '.foreman');
  const state = readJ(path.join(fdir, 'state.json'));
  if (cmd==='relocate' || !path.isAbsolute(state.studio) || !fs.existsSync(state.studio)) state.studio = findStudio(flags.studio, [dir, path.dirname(SELF), path.join(path.dirname(SELF), '..'), process.cwd()]) || state.studio;
  const { E, engineSha } = loadEngine(state.studio);
  if (engineSha !== state.engineSha) console.error('foreman: note — the Studio engine changed since init (' + state.engineSha + ' -> ' + engineSha + ').');
  const cfg = loadCfg(dir);
  const baseText = fs.readFileSync(path.join(dir, state.baseFile), 'utf8');
  const built = E.buildSession(baseText, state.baseFile);
  if (!built) die('no modules detected in ' + state.baseFile);
  const baseFiles = new Map(built.files.map((f) => [f.name, f.content]));
  return { dir, fdir, state, E, cfg, baseText, skeleton: built.skeleton, baseFiles, ext: built.skeleton.extension };
}
const saveState = (ctx) => writeJ(path.join(ctx.fdir, 'state.json'), ctx.state);

function mergeWith(ctx, overlay) {
  const files = new Map(ctx.baseFiles);
  for (const [k, v] of overlay) files.set(k, v);
  const r = ctx.E.mergeSession({ skeleton: ctx.skeleton, sessionFiles: files, originalContent: ctx.baseText, cleanup: null }, { sizeLimit: ctx.cfg.sizeLimit });
  if (r.fatal) die('merge aborted: ' + r.fatal);
  return r;
}

function inspect(ctx, r) {
  const analysis = analyzeText(ctx.E, r.merged, ctx.ext, ctx.cfg);
  const list = [];
  for (const v of r.verdict.violations) list.push({ rule: v.rule, module: v.where, symbol: '', other: '', line: 0, detail: v.detail, severity: v.severity, from: 'studio gate' });
  for (const v of analysis.violations) list.push({ ...v, from: 'link check' });
  return { list, analysis };
}

function manifestOf(ctx, analysis, merged) {
  const mods = analysis.modules;
  const mlines = merged.split('\n');
  const byName = new Map(mods.map((m) => [m.name, m]));
  const layer = {};
  const depth = (n, trail) => {
    if (layer[n] !== undefined) return layer[n];
    if (trail.has(n)) return 0;
    trail.add(n);
    let d = 0;
    for (const x of byName.get(n).deps) if (byName.has(x)) d = Math.max(d, depth(x, trail) + 1);
    trail.delete(n);
    return (layer[n] = d);
  };
  const usedBy = {};
  for (const [A, tos] of Object.entries(analysis.uses)) for (const B of Object.keys(tos)) if (byName.has(A) && byName.has(B)) (usedBy[B] ||= []).push(A);
  const declaredBy = {};
  for (const m of mods) for (const d of m.deps) (declaredBy[d] ||= []).push(m.name);
  return {
    version: VERSION, base: ctx.state.baseFile, ext: ctx.ext, jsAnalyzed: analysis.jsAnalyzed,
    order: mods.map((m) => m.name),
    modules: mods.map((m) => ({
      name: m.name, file: m.name + ctx.ext, zone: m.zone, lines: [m.startLine, m.endLine], tokens: m.tokens,
      alone: m.zone === 'js' ? !parseAlone(mlines.slice(m.startLine - 1, m.endLine).join('\n')) : null,
      layer: depth(m.name, new Set()), deps: m.deps, exports: m.exports, boundary: m.boundary, summary: m.summary,
      ...(m.surface ? {api:m.surface.api, dependencyNotes:m.surface.note} : {}),
      usedBy: [...new Set([...(usedBy[m.name] || []), ...(declaredBy[m.name] || [])])].sort(),
      contracts: Object.fromEntries(m.exports.filter((n) => analysis.symbols[n] && analysis.symbols[n].module === m.name).map((n) => [n, { sig: analysis.symbols[n].sig, fp: analysis.symbols[n].fp }])),
    })),
    consumers: Object.fromEntries(Object.entries(analysis.consumers).map(([k, v]) => [k, [...v].sort()])),
    names: Object.fromEntries(Object.entries(analysis.symbols).map(([k, v]) => [k, v.module])),
  };
}

function card(m) {
  let s = '### ' + m.name + ' · ' + m.zone + ' · L' + m.lines[0] + '–' + m.lines[1] + ' · ~' + num(m.tokens) + ' tok · layer ' + m.layer + ' · used by ' + m.usedBy.length + '\n';
  s += 'Depends: ' + (m.deps.join(', ') || 'none') + '\n';
  if (m.boundary) s += 'Boundary: ' + m.boundary + '\n';
  if (m.api && !/^(?:\(none\)|none)$/i.test(m.api)) s += 'Interface: '+m.api+'\n';
  const sigs = m.exports.map((n) => (m.contracts[n] ? m.contracts[n].sig : n));
  if (sigs.length || !m.api) s += 'Exports:' + (sigs.length ? '\n' + sigs.map((x) => '  ' + x).join('\n') : ' none') + '\n';
  if (m.summary) s += 'About: ' + m.summary + '\n';
  return s;
}

function graphReport(man) {
  const byLayer = {};
  for (const m of man.modules) (byLayer[m.layer] ||= []).push(m.name);
  const layers = Object.keys(byLayer).map(Number).sort((a, b) => a - b);
  const hubs = man.modules.slice().sort((a, b) => b.usedBy.length - a.usedBy.length).slice(0, 8);
  const fam = {};
  for (const m of man.modules) { const p = m.name.includes('_') ? m.name.slice(0, m.name.indexOf('_')) : null; if (p) (fam[p] ||= []).push(m.name); }
  const families = Object.entries(fam).filter(([, v]) => v.length >= 3).sort((a, b) => b[1].length - a[1].length);
  let s = 'Dependency layers: ' + layers.length + ' (widest ' + Math.max(...layers.map((l) => byLayer[l].length)) + ' modules)\n';
  for (const l of layers) s += '  layer ' + String(l).padStart(2) + ' · ' + String(byLayer[l].length).padStart(2) + ' · ' + byLayer[l].join(' ') + '\n';
  s += 'Hubs (most consumers): ' + hubs.map((h) => h.name + ' ' + h.usedBy.length).join(', ') + '\n';
  if (families.length) s += 'Plug-in families: ' + families.map(([p, v]) => p + '_* ×' + v.length).join(', ') + '\n';
  return s;
}

function writeWorkspace(ctx, opts = {}) {
  const r = mergeWith(ctx, new Map());
  if (ctx.cfg.lantern ? r.merged !== ctx.baseText : noBlank(r.merged) !== noBlank(ctx.baseText)) die(ctx.state.baseFile + ' does not survive a split-and-merge unchanged, so workers cannot be trusted on it. Open it in the Studio and fix the markers first.');
  const { list, analysis } = inspect(ctx, r);
  const man = manifestOf(ctx, analysis, r.merged);
  writeJ(path.join(ctx.fdir, 'manifest.json'), man);
  writeJ(path.join(ctx.fdir, 'baseline.json'), { base: ctx.state.baseFile, violations: list, keys: list.map(keyOf) });
  writeF(path.join(ctx.fdir, 'CONTRACTS.md'), '# Contracts — ' + ctx.state.baseFile + '\n\nModule order in the file (a module may only depend on modules before it):\n' + man.order.join(' › ') + '\n\n' + man.modules.map(card).join('\n'));
  writeF(path.join(ctx.fdir, 'NAMES.txt'), Object.entries(man.names).sort().map(([n, m]) => n + '\t' + m).join('\n') + '\n');
  if (!opts.keepSession) writeSession(ctx, []);
  return { man, list, r };
}

// _session/ is kept in the Studio's own format, so the dashboard can open the
// project folder at any time and show (or redo) the same merge.
function writeSession(ctx, accepted) {
  const sdir = path.join(ctx.dir, '_session');
  fs.rmSync(sdir, { recursive: true, force: true });
  const files = new Map(ctx.baseFiles);
  for (const [k, v] of overlayOf(ctx, accepted)) files.set(k, v);
  for (const [k, v] of files) writeF(path.join(sdir, k), v);
  writeJ(path.join(sdir, '_skeleton.json'), ctx.skeleton);
}

const orderSha = (ctx, id) => { const d = path.join(ctx.fdir, 'work', id, 'owned'); return sha(fs.existsSync(d) ? fs.readdirSync(d).sort().map((f) => f + '\n' + fs.readFileSync(path.join(d, f), 'utf8')).join('\n') : ''); };

function overlayOf(ctx, ids) {
  const o = new Map();
  for (const id of ids) {
    const d = path.join(ctx.fdir, 'work', id, 'accepted');
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) o.set(f, fs.readFileSync(path.join(d, f), 'utf8'));
  }
  return o;
}

// ---------------------------------------------------------------- init
async function cmdInit() {
  const src = pos[0] ? path.resolve(pos[0]) : die('usage: foreman init <monolith> [--studio <Project_Context_Studio.html>]');
  if (!fs.existsSync(src)) die('not found: ' + src);
  const dir = path.dirname(src), fdir = path.join(dir, '.foreman');
  const oldWorkspace=fs.existsSync(fdir)&&fs.readdirSync(fdir).some(n=>n!=='visual');
  if (oldWorkspace && !flags.force) die('.foreman/ already exists in ' + dir + '. Use --force to start over.');
  if (fs.existsSync(path.join(dir, '_session')) && !oldWorkspace && !flags.force) die('a _session/ folder already exists here (a Studio session in progress?). Finish it in the Studio or use --force.');
  const visualContract=visualFingerprint(dir,loadCfg(dir).visual);
  const studio = findStudio(flags.studio, [dir, path.dirname(SELF), path.join(path.dirname(SELF), '..'), process.cwd()]);
  const { E, engineSha } = loadEngine(studio);
  const text = fs.readFileSync(src, 'utf8');
  if (E.isBundledArtifact(text)) die(path.basename(src) + ' is a compiled standalone bundle. Load it in the Studio to unwrap the source, then init on that.');
  if (oldWorkspace) fs.rmSync(fdir, { recursive: true, force: true });
  const ext = E.extOf(path.basename(src));
  const state = { version: VERSION, visualContract, visualSource:visualContract?sha(text):null, source: path.basename(src), baseFile: path.basename(src), origBase: path.basename(src).slice(0, -ext.length), ext, studio, engineSha, wave: 0, waves: [], accepted: [], done: false };
  writeJ(path.join(fdir, 'state.json'), state);
  const ctx = openCtx(dir);
  const { man, list } = writeWorkspace(ctx);
  console.log('foreman ' + VERSION + ' · engine ' + ctx.skeleton.version + ' (' + engineSha + ') from ' + path.basename(studio));
  console.log(state.source + ': ' + man.modules.length + ' modules, ~' + num(E.estimateTokens(text)) + ' tokens. Split-and-merge round trip: identical.');
  const zones = {}; for (const m of man.modules) zones[m.zone] = (zones[m.zone] || 0) + 1;
  console.log('Zones: ' + Object.entries(zones).map(([k, v]) => v + ' ' + k).join(', ') + (man.jsAnalyzed ? ' · ' + Object.keys(man.names).length + ' names resolved' : ' · no JavaScript link check for this file type'));
  const by = {}; for (const v of list) by[v.rule] = (by[v.rule] || 0) + 1;
  console.log('Existing findings (accepted as the baseline; only new ones fail a worker): ' + (list.length ? Object.entries(by).map(([k, v]) => k + ' ' + v).join(', ') : 'none'));
  for (const v of list.slice(0, 12)) console.log('   · ' + v.rule + ': ' + v.detail);
  console.log(graphReport(man));
  if (!flags['no-smoke']) {
    const s = await smoke(path.join(dir, state.source), ctx.cfg, dir, path.join(fdir, 'baseline.png'));
    writeJ(path.join(fdir, 'smoke-baseline.json'), s);
    console.log(s.ran ? 'Browser run of the source: ' + (s.ready ? 'ready' : 'NOT ready') + ', ' + s.errors.length + ' console error(s)' + (s.probe ? ', behaviour probe recorded (' + Object.keys(s.probe).join(', ') + ')' : ', no probe configured') + ' · ' + s.ms + ' ms'
      : 'Browser run NOT done: ' + s.reason);
  }
  const visual=await visualGate(ctx,'baseline',src,{}, {repeat:true,requireChange:false});
  if(visual.status==='FAIL')die('Visual baseline failed. Resolve the scene before starting work.');
  console.log('Workspace: ' + fdir + '\nNext: read .foreman/CONTRACTS.md, write orders.json, run: foreman plan orders.json');
}

// ---------------------------------------------------------------- plan
function validatePlan(ctx, plan) {
  const man = readJ(path.join(ctx.fdir, 'manifest.json'));
  const errs = [], warns = [];
  const existing = new Map(man.modules.map((m) => [m.name, m]));
  const creates = plan.create || [];
  const createNames = new Set();
  for (const c of creates) {
    if (!/^[A-Z_][A-Z0-9_]*$/.test(c.name || '')) errs.push('create: "' + c.name + '" is not a valid module name (A–Z, 0–9, _)');
    if (existing.has(c.name) || createNames.has(c.name)) errs.push('create: ' + c.name + ' already exists');
    if (!existing.has(c.after) && !createNames.has(c.after)) errs.push('create ' + c.name + ': "after" must name an existing module (got ' + c.after + ')');
    for (const d of c.depends || []) if (!existing.has(d) && !createNames.has(d)) errs.push('create ' + c.name + ': depends on unknown module ' + d);
    if (typeof c.stub !== 'string') errs.push('create ' + c.name + ': needs a "stub" (code that defines every export, doing nothing yet)');
    createNames.add(c.name);
  }
  // "after" chains decide waves; everything else runs side by side.
  const wave = {};
  const orders = plan.orders || [];
  const byId = new Map(orders.map((o) => [o.id, o]));
  const waveOf = (id, trail) => {
    if (wave[id]) return wave[id];
    if (trail.has(id)) { errs.push('orders chained in a circle through ' + id); return 1; }
    trail.add(id);
    let w = 1;
    for (const a of byId.get(id).after || []) { if (!byId.has(a)) errs.push('order ' + id + ': after unknown order ' + a); else w = Math.max(w, waveOf(a, trail) + 1); }
    trail.delete(id);
    return (wave[id] = w);
  };
  for (const o of orders) waveOf(o.id, new Set());
  const owner = new Map(), owned = new Set();
  const ids = new Set();
  for (const o of plan.orders || []) {
    if (!/^[A-Za-z0-9_-]+$/.test(o.id || '')) errs.push('order id "' + o.id + '" must be letters, digits, - or _');
    if (ids.has(o.id)) errs.push('duplicate order id ' + o.id);
    ids.add(o.id);
    if (!o.goal) errs.push('order ' + o.id + ': needs a goal');
    if (!(o.owns || []).length) errs.push('order ' + o.id + ': owns nothing');
    let tok = 0;
    for (const n of o.owns || []) {
      if (!existing.has(n) && !createNames.has(n)) { errs.push('order ' + o.id + ': owns unknown module ' + n); continue; }
      const slot = wave[o.id] + '|' + n;
      if (owner.has(slot)) errs.push('RULE 1 (one writer per module): ' + n + ' is owned by both ' + owner.get(slot) + ' and ' + o.id + ' in the same wave. Give it to one order, or chain them with "after" so one works on the other\'s result.');
      else owner.set(slot, o.id);
      owned.add(n);
      const m = existing.get(n);
      if (m) { tok += m.tokens; if (m.usedBy.length >= 10) warns.push('order ' + o.id + ' edits hub ' + n + ' (' + m.usedBy.length + ' consumers): its exports must stay as they are'); }
    }
    if (tok > ctx.cfg.ownedTokenBudget) warns.push('order ' + o.id + ' owns ~' + num(tok) + ' tokens of code (budget ' + num(ctx.cfg.ownedTokenBudget) + '): consider splitting it');
    for (const b of o.breaking || []) {
      const cons = (man.consumers[b] || []).filter((m) => !(o.owns || []).includes(m));
      if (!man.names[b]) errs.push('order ' + o.id + ': breaking "' + b + '" is not a known top-level name');
      else if (!(o.owns || []).includes(man.names[b])) errs.push('order ' + o.id + ': breaking "' + b + '" lives in ' + man.names[b] + ', which this order does not own');
      else if (cons.length) errs.push('RULE 3 (contracts hold still): order ' + o.id + ' wants to break ' + b + ' but does not own its consumers: ' + cons.join(', ') + '. Add them to this order.');
    }
  }
  for (const c of creates) if (!owned.has(c.name)) errs.push('create ' + c.name + ': no order owns it');
  const n = Math.max(0, ...Object.values(wave));
  const waves = Array.from({ length: n }, (_, i) => orders.filter((o) => wave[o.id] === i + 1).map((o) => o.id));
  return { errs, warns, waves, man };
}

function cmdPlan() {
  const dir = findProject();
  let ctx = openCtx(dir);
  const file = pos[0] ? path.resolve(pos[0]) : die('usage: foreman plan <orders.json>');
  const plan = readJ(file);
  checkVisualContract(ctx);validateChanges(ctx.cfg.visual,plan.expect?.visualChanges);
  if (ctx.state.wave > 0 && !ctx.state.done && !flags.force) die('a job is in progress (wave ' + ctx.state.wave + '). Finish it with integrate, or plan again with --force to drop it.');
  if (ctx.state.baseFile !== ctx.state.source || ctx.state.wave > 0) {   // always plan against the untouched source
    ctx.state.baseFile = ctx.state.source; ctx.state.wave = 0; ctx.state.accepted = []; ctx.state.done = false; saveState(ctx);
    ctx = openCtx(dir); writeWorkspace(ctx);
  }
  const { errs, warns, waves, man } = validatePlan(ctx, plan);
  console.log('Request: ' + (plan.request || '(none given)'));
  for (const w of warns) console.log('  note: ' + w);
  if (errs.length) { for (const e of errs) console.log('  ERROR: ' + e); console.log('Plan rejected.'); process.exit(1); }
  const tokens = Object.fromEntries(man.modules.map((m) => [m.name, m.tokens]));
  waves.forEach((w, i) => {
    console.log('Wave ' + (i + 1) + ' — ' + w.length + ' worker(s) at once');
    for (const id of w) { const o = plan.orders.find((x) => x.id === id); const isNew = o.owns.filter((n) => tokens[n] === undefined).length; console.log('  ' + id.padEnd(8) + ' ' + o.owns.join(', ') + '  (~' + num(o.owns.reduce((s, n) => s + (tokens[n] || 0), 0)) + ' tok existing' + (isNew ? ', ' + isNew + ' new' : '') + ')  ' + (o.title || '')); }
  });
  if ((plan.create || []).length) console.log('New modules (added as stubs before anyone starts): ' + plan.create.map((c) => c.name + ' after ' + c.after).join(', '));
  writeJ(path.join(ctx.fdir, 'plan.json'), plan);
  ctx.state.waves = waves; ctx.state.wave = 0; ctx.state.accepted = []; ctx.state.done = false; saveState(ctx);
  console.log('Plan accepted. Next: foreman start');
}

// ---------------------------------------------------------------- start
function applyCreates(E, text, ext, creates) {
  for (const c of creates) {
    const mods = describeModules(E, text, ext);
    const after = mods.find((m) => m.name === c.after);
    const lines = text.split('\n');
    const startLine = lines[after.startLine - 1], endLine = lines[after.endLine - 1];
    const rename = (l) => l.replace(new RegExp('(:\\s*)' + after.name + '\\b'), '$1' + c.name);
    const wrap = after.zone === 'css' ? (s) => '/* ' + s + ' */' : after.zone === 'html' ? (s) => '<!-- ' + s + ' -->' : (s) => '// ' + s;
    const block = ['', rename(startLine), wrap('Depends: ' + ((c.depends || []).join(', ') || 'NONE')), wrap('Exports: ' + ((c.exports || []).join(', ') || 'NONE'))];
    if (c.boundary) block.push(wrap('Boundary: ' + c.boundary));
    block.push(c.stub.replace(/\s+$/, ''), rename(endLine));
    if (after.surface && /^\/\/ ={10,}$/.test(lines[after.endLine]||'')) {
      const bar=lines[after.endLine];
      block[0]=bar; block.push(bar);
      lines.splice(after.endLine+1,0,...block);
    } else lines.splice(after.endLine, 0, ...block);
    text = lines.join('\n');
  }
  return text;
}

async function cmdStart() {
  const dir = findProject();
  let ctx = openCtx(dir);
  const planPath = path.join(ctx.fdir, 'plan.json');
  if (!fs.existsSync(planPath)) die('no plan yet. Run: foreman plan <orders.json>');
  const plan = readJ(planPath);
  checkVisualContract(ctx);validateChanges(ctx.cfg.visual,plan.expect?.visualChanges);
  if (ctx.state.wave > 0 && !flags.force) die('a job is already running (wave ' + ctx.state.wave + '). Use foreman status, or --force to restart from the source.');
  // Always begin from the untouched source, and re-read the waves from the plan itself.
  ctx.state.baseFile = ctx.state.source; ctx.state.wave = 0; saveState(ctx);
  ctx = openCtx(dir);
  const before = writeWorkspace(ctx);
  const sourceBaseline = new Set(before.list.map(keyOf));
  const v = validatePlan(ctx, plan);
  if (v.errs.length) die('the saved plan no longer fits the source: ' + v.errs[0] + ' Run foreman plan again.');
  ctx.state.waves = v.waves;
  if ((plan.create || []).length) {
    const src = fs.readFileSync(path.join(dir, ctx.state.source), 'utf8');
    const baseName = ctx.state.origBase + '_base' + ctx.state.ext;
    writeF(path.join(dir, baseName), applyCreates(ctx.E, src, ctx.state.ext, plan.create));
    ctx.state.baseFile = baseName;
  }
  saveState(ctx);
  if (plan.create?.length) ctx = openCtx(dir);
  const { list } = plan.create?.length ? writeWorkspace(ctx) : before;
  const fresh = list.filter((v) => !sourceBaseline.has(keyOf(v)));
  if (fresh.length) {
    console.log('The stubs do not fit the file yet. Fix the plan\'s "create" entries:');
    for (const v of fresh) console.log('  ' + v.rule + ' · ' + v.detail);
    process.exit(1);
  }
  if ((plan.create || []).length && !flags['no-smoke']) {
    const base0 = path.join(ctx.fdir, 'smoke-baseline.json');
    const s = await smoke(path.join(dir, ctx.state.baseFile), ctx.cfg, dir, null);
    if (s.ran && fs.existsSync(base0) && readJ(base0).ran) {
      const cmp = compareSmoke(readJ(base0), s, []);
      if (!cmp.ok) { console.log('The file with stubs added no longer behaves like the source:'); for (const p of cmp.problems) console.log('  ' + p); console.log('Stubs must do nothing until their owner fills them in.'); process.exit(1); }
      console.log('File with stubs behaves exactly like the source in the browser.');
    }
  }
  const visual=await visualGate(ctx,'stubs',path.join(dir,ctx.state.baseFile),{}, {requireChange:false,repeat:ctx.state.baseFile===ctx.state.source});
  if(visual.status==='FAIL')die('The starting file fails visual verification. Check the source and stubs.');
  ctx.state.wave = 1; ctx.state.accepted = []; ctx.state.done = false; ctx.state.sentBack = {}; ctx.state.browserTripped = false; saveState(ctx);
  fs.rmSync(path.join(ctx.fdir, 'work'), { recursive: true, force: true });
  cutPackets(ctx, plan);
}

function cutPackets(ctx, plan) {
  const man = readJ(path.join(ctx.fdir, 'manifest.json'));
  const byName = new Map(man.modules.map((m) => [m.name, m]));
  const ids = ctx.state.waves[ctx.state.wave - 1] || [];
  const created = new Set((plan.create || []).map((c) => c.name));
  const rel = (p) => path.relative(ctx.dir, p).split(path.sep).join('/');
  console.log('Wave ' + ctx.state.wave + ' of ' + ctx.state.waves.length + ' — ' + ids.length + ' packet(s) ready:');
  for (const id of ids) {
    const o = plan.orders.find((x) => x.id === id);
    const wdir = path.join(ctx.fdir, 'work', id);
    fs.rmSync(wdir, { recursive: true, force: true });
    for (const n of o.owns) writeF(path.join(wdir, 'owned', n + ctx.ext), ctx.baseFiles.get(n + ctx.ext));
    writeOrderPapers(ctx, plan, o, man, byName, created);
    console.log('  ' + id + ' → ' + rel(path.join(wdir, 'ORDER.md')) + '  (' + o.owns.join(', ') + ')');
  }
  console.log('Give each worker its ORDER.md. When they report, run: foreman integrate');
}

function writeOrderPapers(ctx, plan, o, man, byName, created) {
  const id = o.id, wdir = path.join(ctx.fdir, 'work', id);
  const rel = (p) => path.relative(ctx.dir, p).split(path.sep).join('/');
  const stillStub = (n) => { const c = (plan.create || []).find((x) => x.name === n); return !!c && (ctx.baseFiles.get(n + ctx.ext) || '').includes(c.stub.replace(/\s+$/, '')); };
  {
    const cards = new Set(o.owns);
    for (const n of o.owns) for (const d of byName.get(n).deps) cards.add(d);
    for (const n of created) cards.add(n);
    for (const n of o.reads || []) if (byName.has(n)) cards.add(n);
    const cardList = man.order.filter((n) => cards.has(n)).map((n) => byName.get(n));
    writeF(path.join(wdir, 'CONTRACTS.md'), '# Contracts for order ' + id + '\n\nModule order in the file (a module may only depend on modules before it):\n' + (ctx.cfg.lantern ? cardList.map(m=>m.name) : man.order).join(' › ') + '\n\n' + cardList.map(card).join('\n'));
    const fwd = (p) => '"' + p.split(path.sep).join('/') + '"';
    const check = 'node ' + fwd(SELF) + ' check ' + id + ' --project ' + fwd(ctx.dir);
    const breaking = (o.breaking || []).length ? ' Exception granted for this order: ' + o.breaking.join(', ') + ' (you own every caller).' : '';
    let md = '# Work order ' + id + (o.title ? ' — ' + o.title : '') + '\n\n';
    md += 'Whole request: ' + (plan.request || '(not given)') + '\n\nYour part: ' + o.goal + '\n';
    if (o.notes) md += '\nNotes from the lead: ' + o.notes + '\n';
    md += '\n## Your files (edit these, nothing else)\n';
    for (const n of o.owns) md += '- ' + rel(path.join(wdir, 'owned', n + ctx.ext)) + '  — ' + n + ', ~' + num(byName.get(n).tokens) + ' tokens' + (created.has(n) && stillStub(n) ? ' — NEW: currently a stub, fill it in' : '') + '\n';
    md += '\nRead-only reference: ' + rel(path.join(wdir, 'CONTRACTS.md')) + ' (your modules and what they may call). Every other module is in ' + rel(path.join(ctx.dir, '_session')) + '/ if you need to read its code, and all top-level names in the file are listed in ' + rel(path.join(ctx.fdir, 'NAMES.txt')) + '.\n';
    md += '\n## Rules\n';
    md += '1. Edit only the files listed above, in place. Do not create, rename or delete files.\n';
    md += '2. Keep each file\'s MODULE … START / END lines and its Depends: and Exports: lines. Keep the header comment at the very top.\n';
    md += '3. What your modules export today stays exported with the same call shape: no removed or renamed exports, no changed or newly required parameters. Adding is fine; list additions under Exports:.' + breaking + '\n';
    md += '4. Call other modules only through the Exports in CONTRACTS.md. When you start using another module, add it to Depends:; it must sit earlier in the module order.\n';
    md += '5. Never edit a module you do not own. If you need something it does not offer, stop and report: BLOCKED: need <what> from <MODULE>.\n';
    md += '6. All modules share one scope, so every top-level name must be unique in the whole file. Prefix new helpers with your module\'s name.\n';
    md += '7. Each module stays under ' + num(ctx.cfg.sizeLimit) + ' tokens (characters ÷ 4). If it cannot, report: BLOCKED: <MODULE> needs a split.\n';
    md += '8. Finish by running this until it prints PASS:\n\n       ' + check + '\n';
    if(ctx.cfg.visual) md += '\nRun the visual check before handoff. Keep the scene definitions and approved references unchanged. Inspect the changed pixels in .foreman/visual/worker-' + id + '/report.html and report skipped checks.\n\n       ' + check + ' --visual\n';
    md += '\nTo run your work: add  --out /tmp/' + id + '/candidate' + ctx.ext + '  to that command to get the whole file with your modules merged in, then\n\n       node ' + fwd(SELF) + ' try /tmp/' + id + '/candidate' + ctx.ext + ' --eval /tmp/' + id + '/try.js --shot /tmp/' + id + '/shot.png --project ' + fwd(ctx.dir) + '\n\nloads it in a headless browser, evaluates the JavaScript expression in try.js inside the page (the game exposes its internals on window.__lab) and prints the result and any console errors. Keep scratch files under /tmp/' + id + '/, never in owned/.\n';
    md += '\n## Report back (10 lines at most)\nPASS or the failing check output; what you changed in each module; any BLOCKED items; anything the lead must know.\n';
    if (ctx.cfg.lantern) {
      md = md.replace('the game exposes its internals on window.__lab', 'the suite exposes its APIs on window.Lantern')
        .replace('6. All modules share one scope, so every top-level name must be unique in the whole file.', '6. Keep the two script scopes intact. Use the existing Lantern namespace and guard optional hooks.')
        .replace(/7\. Each module stays[^\n]*/, '7. Keep new modules under '+num(ctx.cfg.sizeLimit)+' tokens. Preserve the boundaries of existing oversized modules. Put substantial extensions into new modules planned by the lead.');
    }
    writeF(path.join(wdir, 'ORDER.md'), md);
  }
}

// Mid-wave changes to the plan: hand an order one more module, or abandon an order.
function cmdGrant() {
  const dir = findProject(), ctx = openCtx(dir);
  const [id, name] = pos;
  if (!id || !name) die('usage: foreman grant <order-id> <MODULE>');
  const plan = readJ(path.join(ctx.fdir, 'plan.json')), man = readJ(path.join(ctx.fdir, 'manifest.json'));
  const byName = new Map(man.modules.map((m) => [m.name, m]));
  const o = plan.orders.find((x) => x.id === id) || die('no such order: ' + id);
  if (!byName.has(name)) die('no such module: ' + name);
  if (!(ctx.state.waves[ctx.state.wave - 1] || []).includes(id)) die('order ' + id + ' is not in the current wave.');
  const peers = (ctx.state.waves[ctx.state.wave - 1] || []).filter((x) => x !== id);
  const holder = plan.orders.find((x) => peers.includes(x.id) && x.owns.includes(name));
  if (holder) die('RULE 1: ' + name + ' belongs to order ' + holder.id + ' in this wave. Relay the request to that worker instead.');
  if (!o.owns.includes(name)) o.owns.push(name);
  writeJ(path.join(ctx.fdir, 'plan.json'), plan);
  const f = path.join(ctx.fdir, 'work', id, 'owned', name + ctx.ext);
  if (!fs.existsSync(f)) writeF(f, ctx.baseFiles.get(name + ctx.ext));
  writeOrderPapers(ctx, plan, o, man, byName, new Set((plan.create || []).map((c) => c.name)));
  ctx.state.accepted = ctx.state.accepted.filter((x) => x !== id); saveState(ctx);
  console.log('Order ' + id + ' now also owns ' + name + '. Its ORDER.md and CONTRACTS.md are updated; tell the worker to read them again.');
}
function cmdReopen() {
  const dir = findProject(), ctx = openCtx(dir);
  const id = pos[0] || die('usage: foreman reopen <order-id>');
  if (!ctx.state.accepted.includes(id) && !(ctx.state.sentBack || {})[id]) die('order ' + id + ' is not accepted in this wave.');
  ctx.state.accepted = ctx.state.accepted.filter((x) => x !== id);
  if (ctx.state.sentBack) delete ctx.state.sentBack[id];
  saveState(ctx); writeSession(ctx, ctx.state.accepted);
  console.log('Order ' + id + ' is open again: its worker may edit its files; integrate will re-check it against the others.');
}
function cmdDrop() {
  const dir = findProject(), ctx = openCtx(dir);
  const id = pos[0] || die('usage: foreman drop <order-id>');
  const plan = readJ(path.join(ctx.fdir, 'plan.json'));
  const o = plan.orders.find((x) => x.id === id) || die('no such order: ' + id);
  ctx.state.waves = ctx.state.waves.map((w) => w.filter((x) => x !== id));
  ctx.state.accepted = ctx.state.accepted.filter((x) => x !== id); saveState(ctx);
  const stubs = (plan.create || []).filter((c) => o.owns.includes(c.name)).map((c) => c.name);
  console.log('Order ' + id + ' dropped; its modules stay as they are in the base.' + (stubs.length ? ' Left as empty stubs in the output: ' + stubs.join(', ') + '.' : ''));
}

// ---------------------------------------------------------------- check
function checkOrder(ctx, plan, id, acceptedIds) {
  const o = (plan.orders || []).find((x) => x.id === id);
  if (!o) die('no such order: ' + id);
  const man = readJ(path.join(ctx.fdir, 'manifest.json'));
  const baseline = new Set(readJ(path.join(ctx.fdir, 'baseline.json')).keys);
  const byName = new Map(man.modules.map((m) => [m.name, m]));
  const odir = path.join(ctx.fdir, 'work', id, 'owned');
  const problems = [];
  const P = (rule, where, detail) => problems.push({ rule, where, detail });
  const overlay = overlayOf(ctx, acceptedIds.filter((x) => x !== id));
  const ownedFiles = new Set(o.owns.map((n) => n + ctx.ext));
  let changed = 0;
  const present = fs.existsSync(odir) ? fs.readdirSync(odir) : [];
  for (const f of present) {
    if (!ownedFiles.has(f)) { P('ownership', f, f + ' is not one of this order\'s files. Rule 1: one writer per module. Remove it; if another module must change, report BLOCKED.'); continue; }
    let content = fs.readFileSync(path.join(odir, f), 'utf8');
    const name = f.slice(0, -ctx.ext.length);
    // Put the header back if the worker dropped it, so the engine never mistakes a body comment for one.
    const lead = content.trimStart(), leadEnd = lead.indexOf('*/');
    if (!(lead.startsWith('/**') && leadEnd > 0 && /@module\s/.test(lead.slice(0, leadEnd)))) content = ctx.E.generateModuleHeader({ name, tokens: ctx.E.estimateTokens(content), depends: byName.get(name).deps }, ctx.state.origBase) + content;
    const body = ctx.E.stripModuleHeader(content);
    const found = ctx.E.detectEmbeddedModules(body);
    const bl = body.split('\n');
    let first = 0; while (first < bl.length && !bl[first].trim()) first++;
    let last = bl.length - 1; while (last > 0 && !bl[last].trim()) last--;
    if (found.length !== 1 || found[0].name !== name) P('markers', name, 'the file must hold exactly one module, ' + name + ', between its own START and END lines (found: ' + (found.map((m) => m.name).join(', ') || 'none') + ')');
    else if (found[0].startLine !== first + 1 || found[0].endLine !== last + 1) P('markers', name, 'there is code or text outside the MODULE ' + name + ' START / END lines; everything must sit between them');
    const zone = byName.get(name).zone;
    if (zone === 'js') { const e = byName.get(name).alone ? parseAlone(body) : null; if (e) P('syntax', name, e.message + ' (line ' + e.line + ' of ' + f + ')'); }
    else {
      const bal = (s) => { const t = ctx.E.stripCodeLiterals(s); let n = 0; for (const ch of t) { if (ch === '{') n++; else if (ch === '}') n--; } return n; };
      if (bal(body) !== bal(ctx.E.stripModuleHeader(ctx.baseFiles.get(f)))) P('balance', name, 'the { } count in ' + f + ' no longer matches');
    }
    if (noBlank(body) !== noBlank(ctx.E.stripModuleHeader(ctx.baseFiles.get(f)))) changed++;
    overlay.set(f, content);
  }
  const r = mergeWith(ctx, overlay);
  const { list, analysis } = inspect(ctx, r);
  for (const v of list) {
    if (baseline.has(keyOf(v))) continue;
    const studioError = v.from === 'studio gate' && v.severity === 'error';   // the Studio would quarantine this merge
    const ghost = v.rule === 'ghost' || v.rule === 'ghost-guarded';
    if (ghost && ((plan.expect && plan.expect.studioWarnings) || []).includes(v.module)) continue;   // the lead accepted this name
    if (!studioError && !HARD.has(v.rule)) continue;
    let detail = v.detail;
    if (ghost && analysis.jsAnalyzed && !analysis.violations.some((x) => x.rule === 'unresolved' && x.symbol === v.module)) detail = 'the Studio dashboard will warn that "' + v.module + '" is referenced but defined nowhere. It is defined, but the Studio only sees a name that directly follows const, let, var, function or class. Give ' + v.module + ' a declaration statement of its own (not after a comma in a longer one), or reach a browser global through window.';
    if (v.rule === 'balance' && analysis.jsAnalyzed && !problems.some((q) => q.rule === 'balance')) detail += ' The JavaScript itself parses, so the Studio\'s bracket counter is being thrown by a literal it cannot read (a quote inside a /regex/ is the usual cause). Rewrite that literal: the Studio would quarantine this merge.';
    const clash = v.rule === 'syntax' && /Identifier '([^']+)' has already been declared/.exec(detail);
    if (clash) detail += '. ' + clash[1] + ' is already a top-level name' + (man.names[clash[1]] ? ' in ' + man.names[clash[1]] : ' added by another order in this wave') + '; all modules share one scope (rule 6), so pick a name prefixed with your module.';
    P(v.rule, v.module + (v.other ? ' → ' + v.other : ''), detail + ' [' + v.from + ']');
  }
  // Rule 3: exported call shapes of owned modules hold still unless the plan says otherwise.
  if (analysis.jsAnalyzed) {
    for (const n of o.owns) {
      const m = byName.get(n);
      const now = analysis.modules.find((x) => x.name === n);
      for (const [sym, c] of Object.entries(m.contracts)) {
        if ((o.breaking || []).includes(sym)) continue;
        const s = analysis.symbols[sym];
        const still = s && s.module === n && now && now.exports.includes(sym);
        const br = still ? contractBreaks(c.fp, s.fp) : ['no longer exported by ' + n];
        if (br.length) P('contract', n + '.' + sym, sym + ': ' + br.join('; ') + '. ' + ((man.consumers[sym] || []).filter((x) => x !== n).length) + ' other module(s) call it as  ' + c.sig + '  (rule 3). Keep that shape, or report BLOCKED so the lead can plan the change.');
      }
    }
  }
  return { id, ok: problems.length === 0, problems, changed, merged: r.merged, files: present.filter((f) => ownedFiles.has(f)) };
}

function printCheck(res) {
  if (res.ok) { console.log('PASS  ' + res.id + ' — ' + res.changed + ' module(s) changed, nothing new broken.' + (res.changed === 0 ? ' (No changes found: did you edit the files in owned/?)' : '')); return; }
  console.log('FAIL  ' + res.id + ' — ' + res.problems.length + ' problem(s):');
  for (const p of res.problems) console.log('  [' + p.rule + '] ' + p.where + ': ' + p.detail);
}

async function cmdCheck() {
  const dir = findProject(), ctx = openCtx(dir);
  const plan = readJ(path.join(ctx.fdir, 'plan.json'));
  const id = pos[0] || die('usage: foreman check <order-id>');
  const res = checkOrder(ctx, plan, id, ctx.state.accepted);
  let visual;
  if(res.ok && (flags.visual || flags['require-browser'] || ctx.cfg.visual?.checkWorkers)){
    const file=path.join(ctx.fdir,'worker-'+id+ctx.ext);
    writeF(file,res.merged);
    try{
      const r=await visualGate(ctx,'worker-'+id,file,plan,{requireChange:false});
      visual=r.summary;
      if(r.status==='FAIL'){
        res.ok=false;res.problems.push({rule:'visual',where:id,detail:r.summary+' · see .foreman/visual/worker-'+id+'/report.html'});
      }
    }finally{fs.rmSync(file,{force:true});}
  }
  writeJ(path.join(ctx.fdir, 'work', id, 'CHECK.json'), { visual, ok: res.ok, problems: res.problems, changed: res.changed, at: new Date().toISOString() });
  if (flags.out) { writeF(path.resolve(flags.out), res.merged); console.log('candidate written: ' + path.resolve(flags.out)); }
  printCheck(res);
  process.exit(res.ok ? 0 : 1);
}

// ---------------------------------------------------------------- integrate
async function cmdIntegrate() {
  const dir = findProject();
  let ctx = openCtx(dir);
  const plan = readJ(path.join(ctx.fdir, 'plan.json'));
  if (!ctx.state.wave) die('nothing started. Run: foreman start');
  if (ctx.state.done) die('this job is finished. Output: ' + ctx.state.output);
  checkVisualContract(ctx);
  if (flags['require-browser'] && !ctx.cfg.visual?.scenes?.some(s=>(s.driver||'browser')==='browser')) die('Define a browser scene for --require-browser.');
  if (flags['require-browser']) {ctx.state.visualBrowserRequired=true;saveState(ctx);}
  const ids = ctx.state.waves[ctx.state.wave - 1];
  if (flags['no-smoke'] && ctx.state.browserTripped) die('the browser run has already rejected work in this job, so it cannot be skipped now.');
  const rejected = [], waiting = [];
  ctx.state.sentBack = ctx.state.sentBack || {};
  // Merge queue: orders go in one at a time, each checked against everything accepted so far.
  for (const id of ids) {
    if (ctx.state.accepted.includes(id)) continue;
    if (ctx.state.sentBack[id]) {
      if (ctx.state.sentBack[id] === orderSha(ctx, id)) { waiting.push(id); console.log('waiting   ' + id + ' — unchanged since the browser run rejected it'); continue; }
      delete ctx.state.sentBack[id];
    }
    const res = checkOrder(ctx, plan, id, ctx.state.accepted);
    if (res.ok && res.changed === 0) { waiting.push(id); console.log('waiting   ' + id + ' — no changes in its files yet (foreman drop ' + id + ' to abandon it)'); continue; }
    if (res.ok) {
      const adir = path.join(ctx.fdir, 'work', id, 'accepted');
      fs.rmSync(adir, { recursive: true, force: true });
      for (const f of res.files) writeF(path.join(adir, f), fs.readFileSync(path.join(ctx.fdir, 'work', id, 'owned', f), 'utf8'));
      ctx.state.accepted.push(id); saveState(ctx);
      console.log('accepted  ' + id + ' (' + res.changed + ' module(s) changed)');
    } else { rejected.push(res); printCheck(res); }
  }
  writeSession(ctx, ctx.state.accepted);
  saveState(ctx);
  if (rejected.length || waiting.length) {
    console.log('\nWave ' + ctx.state.wave + ': ' + ctx.state.accepted.length + ' accepted, ' + (rejected.length + waiting.length) + ' sent back (' + rejected.map((r) => r.id).concat(waiting).join(', ') + '). Return each failure text to its worker, then run integrate again.');
    process.exit(1);
  }
  const merged = mergeWith(ctx, overlayOf(ctx, ctx.state.accepted)).merged;
  const last = ctx.state.wave === ctx.state.waves.length;
  const outName = ctx.state.origBase + '_merged_' + today() + ctx.state.ext;
  const candPath = path.join(ctx.fdir, 'candidate' + ctx.state.ext);
  writeF(candPath, merged);
  // Browser run. If it fails, find the order whose arrival first breaks it.
  let smokeNote = 'not run (--no-smoke)';
  if (!flags['no-smoke']) {
    const base0 = path.join(ctx.fdir, 'smoke-baseline.json');
    const allowed = (plan.expect && plan.expect.probeChanges) || [];
    const stage = { wave: ctx.state.wave, waves: ctx.state.waves.length };   // a probe may hold a check back until its wave: window.__foreman
    const s = await smoke(candPath, ctx.cfg, dir, path.join(ctx.fdir, 'candidate.png'), stage);
    writeJ(path.join(ctx.fdir, 'smoke-candidate.json'), s);
    if (!s.ran) {
      if(ctx.state.browserTripped)die('Restore the browser that previously rejected this job.');
      smokeNote = 'NOT RUN — ' + s.reason;
    }
    else if (!fs.existsSync(base0)||!readJ(base0).ran) {
      const cmp=compareSmoke({},s,[]);
      if(!cmp.ok&&!flags['accept-probe']){ctx.state.browserTripped=true;saveState(ctx);die('Browser run failed. '+cmp.problems.join(' | '));}
      smokeNote=cmp.ok?'loads clean (no source browser run)':'probe override · '+cmp.problems.join(' | ');
    }
    else {
      const cmp = compareSmoke(readJ(base0), s, allowed);
      if (!cmp.ok && !flags['accept-probe']) {
        console.log('\nThe merged file fails in the browser:'); for (const p of cmp.problems) console.log('  ' + p);
        if (flags['no-bisect'] || (plan.expect && plan.expect.bisect === false)) {
          console.log('Nothing was taken out (this plan builds one feature from all its orders, so the lead decides whose it is).');
          console.log('Full browser result: .foreman/smoke-candidate.json. Send the fault to its owner with: foreman reopen <order-id>, then integrate again.');
          process.exit(1);
        }
        let lo = 1, hi = ctx.state.accepted.length, culprit = null;
        while (lo <= hi && ctx.state.accepted.length > 1) {
          const mid = (lo + hi) >> 1, tmp = path.join(ctx.fdir, 'bisect' + ctx.state.ext);
          writeF(tmp, mergeWith(ctx, overlayOf(ctx, ctx.state.accepted.slice(0, mid))).merged);
          const c = compareSmoke(readJ(base0), await smoke(tmp, ctx.cfg, dir, null, stage), allowed);
          if (c.ok) lo = mid + 1; else { culprit = ctx.state.accepted[mid - 1]; hi = mid - 1; }
          fs.rmSync(tmp, { force: true });
        }
        culprit = culprit || ctx.state.accepted[0];
        console.log('First order whose work makes it fail: ' + culprit + '. It has been taken back out; return this report to that worker, then run integrate again.');
        console.log('(If the change in behaviour is what the request asked for, list the probe keys under expect.probeChanges in the plan and re-run.)');
        ctx.state.accepted = ctx.state.accepted.slice(0, ctx.state.accepted.indexOf(culprit)); ctx.state.sentBack[culprit] = orderSha(ctx, culprit); ctx.state.browserTripped = true; saveState(ctx); writeSession(ctx, ctx.state.accepted);
        process.exit(1);
      }
      smokeNote = 'loads, ' + (s.errors.length ? s.errors.length + ' console error(s), all present in the source too' : 'no console errors') + (s.probe ? ', probe ' + (cmp.changed.length ? 'changed only where expected (' + cmp.changed.join(', ') + ')' : 'identical to the source') : '');
    }
  }
  const label='wave-'+ctx.state.wave;
  let visual;
  try {
    visual=await visualGate(ctx,label,candPath,plan,{requireChange:last});
  } finally {
    if(!visual || visual.status==='FAIL'){
      // No wave may publish on a visual failure. Re-read owned files on retry.
      ctx.state.accepted=[];ctx.state.visualTripped=true;saveState(ctx);writeSession(ctx,[]);
    }
  }
  if(visual.status==='FAIL'){
    console.error('Output withheld. Inspect .foreman/visual/'+label+'/report.html. Correct owned files and integrate again.');
    process.exit(1);
  }
  ctx.state.visualTripped=false;
  ctx.state.visualResult=visual.summary;
  let report = '# Foreman report — wave ' + ctx.state.wave + ' of ' + ctx.state.waves.length + '\n\nRequest: ' + (plan.request || '') + '\nAccepted: ' + ctx.state.accepted.join(', ') + '\nGates: Studio merge gate + link check, no new findings\nBrowser: ' + smokeNote + '\n';
  report+='Visual verification — '+visual.summary+(ctx.cfg.visual?' · .foreman/visual/'+label+'/report.html':'')+'\n';
  if (last) {
    writeF(path.join(dir, outName), merged);
    ctx.state.done = true; ctx.state.output = outName; saveState(ctx);
    report += 'Output: ' + outName + ' (the source file was not touched)\n';
    writeF(path.join(ctx.fdir, 'REPORT.md'), report);
    console.log('\nDONE  ' + outName + ' written. Browser: ' + smokeNote + '.');
    console.log('The source ' + ctx.state.source + ' is untouched. _session/ holds the accepted modules in Studio format.');
    return;
  }
  // More waves: this result becomes the next base.
  const baseName = ctx.state.origBase + '_base' + ctx.state.ext;
  writeF(path.join(dir, baseName), merged);
  ctx.state.baseFile = baseName; ctx.state.wave += 1; ctx.state.accepted = []; saveState(ctx);
  writeF(path.join(ctx.fdir, 'REPORT-wave' + (ctx.state.wave - 1) + '.md'), report);
  ctx = openCtx(dir);
  writeWorkspace(ctx);
  console.log('\nWave ' + (ctx.state.wave - 1) + ' integrated (browser: ' + smokeNote + ').');
  cutPackets(ctx, plan);
}

// ---------------------------------------------------------------- smoke
async function smoke(file,cfg,dir,shot,stage) {
  const executable=findBrowser();
  if(!executable)return {ran:false,reason:'No local Chrome, Chromium or Edge executable. Set PCS_BROWSER to its path.'};
  const s=cfg.smoke||{},timeoutMs=s.timeoutMs||45000,t0=Date.now();
  const clean=t=>String(t).split('\n')[0].replace(/file:\/\/\S+/g,'<file>').replace(/:\d+:\d+/g,'').trim().slice(0,300);
  const browser=await openBrowser({executable,timeoutMs});
  try{
    const result=await browser.capture(path.resolve(file),{id:'smoke',width:1280,height:800,seed:1,ready:s.ready||undefined,
      init:stage?'window.__foreman='+JSON.stringify(stage)+';':'',setup:s.probe?.trim().replace(/;\s*$/,'')||'null',
      waitMs:s.ready?0:s.settleMs??1500,settleMs:400,timeoutMs});
    if(shot)writeF(shot,result.png);
    return {ran:true,ready:true,errors:[...new Set(result.errors.map(clean))].sort(),probe:result.facts,probeError:null,ms:Date.now()-t0};
  }catch(e){
    return {ran:true,ready:false,errors:[clean(e.message)],probe:null,probeError:clean(e.message),ms:Date.now()-t0};
  }finally{await browser.close();}
}

// ---------------------------------------------------------------- visual checks
function printVisual(result,label){
  const {passed,failed,skipped}=result.counts;
  const summary=result.status+' · '+passed+' passed, '+failed+' failed, '+skipped+' skipped';
  console.log('Visual verification '+summary);
  for (const row of result.scenes) {
    const where=row.owner?' · owners '+row.owner:'';
    const stats=row.stats?' · '+row.stats.changedPixels+'/'+row.stats.samples+' changed, MAE '+row.stats.mae.toFixed(4):'';
    console.log('  '+row.status.padEnd(5)+' '+row.id+' ('+row.driver+', '+row.reference+')'+stats+where);
    for(const problem of row.problems) console.log('        '+problem);
  }
  for(const problem of result.problems) console.log('  '+problem);
  if(result.recorded)console.log('Recorded '+result.recorded+' reference(s) under foreman.visual/baselines/');
  console.log('Review .foreman/visual/'+label+'/report.html or report.json');
  return summary;
}
function checkVisualContract(ctx){
  const expected=ctx.state.visualContract;
  if(expected!==undefined && expected!==visualFingerprint(ctx.dir,ctx.cfg.visual))
    die('The scene list, renderer, limits or approved references changed since init. Restore the job contract. Make intentional pixel changes through expect.visualChanges in the plan.');
  if(ctx.state.visualTripped && !ctx.cfg.visual) die('Restore the visual checks that rejected this job.');
}
async function visualGate(ctx,label,candidate,plan={},opts={}){
  checkVisualContract(ctx);
  if(!ctx.cfg.visual){
    if(flags['require-browser']||flags.visual)die('Define visual.scenes in foreman.config.json. See tools/VISUAL.md.');
    console.log('Visual verification UNCONFIGURED · see tools/VISUAL.md');
    return {status:'OFF',summary:'unconfigured'};
  }
  const source=path.join(ctx.dir,ctx.state.source);
  if(ctx.state.visualSource && sha(fs.readFileSync(source))!==ctx.state.visualSource) die('Visual reference source changed since init. Restore the original.');
  const r=await runVisual({dir:ctx.dir,source,candidate,config:ctx.cfg.visual,label,plan,
    requireBrowser:!!flags['require-browser']||!!ctx.state.visualBrowserRequired,...opts});
  r.summary=printVisual(r,label);
  return r;
}
async function cmdVisual(){
  if(flags['self-test']){
    const folder=path.join(path.dirname(SELF),'visual');
    const files=fs.readdirSync(folder).filter(f=>f.endsWith('.test.mjs')).sort().map(f=>path.join(folder,f));
    if(!files.length)die('Missing visual tests');
    const r=spawnSync(process.execPath,['--test',...files],{stdio:'inherit'});
    process.exitCode=r.status??2;
    if(!process.exitCode&&flags['require-browser']){
      const file=path.join(path.dirname(SELF),'examples','visual-demo','ridge.html');
      const config={scenes:[{id:'canvas',driver:'browser',width:640,height:360,ready:"!!document.getElementById('ridge')",settleMs:80,compare:{minStdDev:3}}]};
      const label='browser-test';
      const result=await runVisual({dir:path.resolve(flags.project||process.cwd()),source:file,candidate:file,config,label,repeat:true,requireBrowser:true,usePins:false});
      printVisual(result,label);process.exitCode=result.status==='PASS'?0:1;
    }
    return;
  }
  if(pos.length>1)die('Use visual [candidate] --base <reference>');
  const supplied=pos[0]&&path.resolve(pos[0]);
  const dir=flags.project?path.resolve(flags.project):supplied?path.dirname(supplied):findProject();
  const statePath=path.join(dir,'.foreman','state.json');
  const state=fs.existsSync(statePath)?readJ(statePath):null;
  const active=state&&path.join(dir,state.done?state.output:state.baseFile);
  const candidate=supplied||active||die('Give a file or run visual from a project.');
  const record=!!flags.record;
  if(record&&flags.base)die('Record a reviewed file without --base.');
  if(record&&state&&!state.done&&state.wave)die('Record approved references between jobs.');
  const source=record?candidate:flags.base?path.resolve(flags.base):state?path.join(dir,state.done?state.output:state.source):candidate;
  const png=/\.png$/i.test(candidate);
  if(png&&!flags.base)die('Supply two images with visual after.png --base before.png');
  const cfg=png?{}:loadCfg(dir);
  if(!cfg.visual&&!png&&!/\.html?$/i.test(candidate))die('Provide visual.scenes for this file type. See tools/VISUAL.md');
  const config=cfg.visual??{scenes:[png?{id:'image',driver:'png',compare:{minStdDev:0}}:
    {id:'page',driver:'browser',ready:cfg.smoke.ready,settleMs:cfg.smoke.settleMs??500,timeoutMs:cfg.smoke.timeoutMs??30000}]};
  const label=record?'record':png?'image':'manual';
  const pp=path.join(dir,'.foreman','plan.json');
  const plan=state&&fs.existsSync(pp)?readJ(pp):{};
  if(record||flags.base||state?.done) delete plan.expect;
  const r=await runVisual({dir,source,candidate,config,label,selection:flags.scene,record,replace:!!flags.replace,
    usePins:!flags.base,requireBrowser:!!flags['require-browser'],plan,repeat:source===candidate});
  printVisual(r,label);
  process.exitCode=r.status==='PASS'?0:r.status==='FAIL'?1:2;
}

function compareSmoke(base, cand, allowed) {
  const problems = [];
  if (!cand.ran) return { ok: true, problems, changed: [] };
  if (!cand.ready) problems.push('the page never reached its ready state');
  const fresh = cand.errors.filter((e) => !(base.errors || []).includes(e));
  if (fresh.length) problems.push('new console errors: ' + fresh.join(' | '));
  if (cand.probeError) problems.push('the behaviour probe threw: ' + cand.probeError);
  // A probe can declare outright failures under __fail; any that the source did not have is a problem.
  const fails = ((cand.probe && cand.probe.__fail) || []).filter((f) => !(((base.probe && base.probe.__fail) || []).includes(f)));
  if (fails.length) problems.push('the behaviour probe reports: ' + fails.join(' | '));
  const changed = [];
  if (base.probe && cand.probe && typeof base.probe === 'object') {
    for (const k of new Set([...Object.keys(base.probe), ...Object.keys(cand.probe)])) if (k !== '__fail' && JSON.stringify(base.probe[k]) !== JSON.stringify(cand.probe[k])) changed.push(k);
  }
  const unexpected = changed.filter((k) => !allowed.includes(k));
  if (unexpected.length) problems.push('behaviour changed where the plan did not say it would: ' + unexpected.join(', '));
  return { ok: problems.length === 0, problems, changed };
}

async function cmdTry() {
  const file = pos[0] ? path.resolve(pos[0]) : die('usage: foreman try <file.html> --eval <script.js> [--shot out.png]');
  const dir = flags.project ? path.resolve(flags.project) : findProject();
  const cfg = loadCfg(dir);
  cfg.smoke = { ...cfg.smoke, probe: flags.eval ? fs.readFileSync(path.resolve(flags.eval), 'utf8') : 'null' };
  const s = await smoke(file, cfg, dir, flags.shot ? path.resolve(flags.shot) : null);
  console.log(JSON.stringify({ reason: s.reason, ready: s.ready, errors: s.errors, threw: s.probeError, result: s.probe, ms: s.ms }, null, 2));
  process.exit(s.ran && s.ready && !s.probeError && !(s.errors || []).some((e) => e.startsWith('uncaught')) ? 0 : 1);
}

async function cmdSmoke() {
  const file = pos[0] ? path.resolve(pos[0]) : die('usage: foreman smoke <file>');
  const dir = flags.project ? path.resolve(flags.project) : path.dirname(file);
  const s = await smoke(file, loadCfg(dir), dir, flags.shot || null);
  console.log(JSON.stringify(s, null, 2));
  process.exit(s.ran && s.ready && !s.probeError ? 0 : 1);
}

// ---------------------------------------------------------------- small commands
function statusContext(dir){
  const fdir=path.join(dir,'.foreman');
  return {dir,fdir,cfg:loadCfg(dir),state:readJ(path.join(fdir,'state.json'))};
}
function cmdStatus(ctx=statusContext(findProject())) {
  const s = ctx.state;
  if(s.visualResult)console.log('Last integrated visual result · '+s.visualResult);
  if(s.visualTripped)console.log('Visual gate failed · output withheld');
  if(ctx.cfg.visual)console.log('Visual checks · '+ctx.cfg.visual.scenes.length+' scenes · node tools/foreman.mjs visual');
  console.log('Source ' + s.source + ' · base ' + s.baseFile + ' · wave ' + s.wave + '/' + s.waves.length + (s.done ? ' · DONE → ' + s.output : ''));
  (s.waves[s.wave - 1] || []).forEach((id) => {
    const c = path.join(ctx.fdir, 'work', id, 'CHECK.json');
    console.log('  ' + id.padEnd(Math.max(8, ...(s.waves[s.wave - 1] || []).map((x) => x.length + 2))) + (s.accepted.includes(id) ? 'accepted' : fs.existsSync(c) ? (readJ(c).ok ? 'self-check PASS' : 'self-check FAIL') : 'out with worker'));
  });
}
function cmdContracts() {
  const dir = findProject(), man = readJ(path.join(dir, '.foreman', 'manifest.json'));
  const want = new Set(pos.map((p) => p.toUpperCase()));
  console.log(man.modules.filter((m) => !want.size || want.has(m.name)).map(card).join('\n'));
}
function cmdFind() {
  const dir=findProject(), man=readJ(path.join(dir,'.foreman','manifest.json'));
  if (!pos.length) die('Usage: node tools/foreman.mjs find <name, phrase or hook> [--limit 12]');
  const query=pos.join(' ').toLowerCase(), parts=query.split(/\s+/);
  const limit=Math.max(1,Math.min(1000,parseInt(flags.limit,10)||12)), hits=[];
  for (const m of man.modules) {
    const name=m.name.toLowerCase(), info=[name,m.api,m.boundary,m.summary,m.exports.join(" ")].join(" ").toLowerCase();
    const rank=name===query ? 0 : name.startsWith(query) ? 1 : name.includes(query) ? 2 :
      m.exports.some(x=>x.toLowerCase()===query) ? 3 : parts.every(p=>info.includes(p)) ? 4 : 5;
    const file=path.join(dir,'_session',m.file);
    let line=m.summary||m.boundary||m.api||m.exports.join(", ");
    if(rank===5){
      if(!fs.existsSync(file)) continue;
      const code=fs.readFileSync(file,'utf8').split('*/').slice(1).join('*/'), lower=code.toLowerCase();
      if(!parts.every(p=>lower.includes(p))) continue;
      const at=lower.indexOf(query)>=0 ? lower.indexOf(query) : lower.indexOf(parts[0]);
      line=code.slice(Math.max(code.lastIndexOf('\n',at)+1,at-35),at+130).split('\n')[0].trim();
    }
    hits.push({m,line,rank});
  }
  hits.sort((a,b)=>a.rank-b.rank);
  for (const {m,line} of hits.slice(0,limit)) console.log(m.name+'  ~'+num(m.tokens)+' tok  '+(line||'').slice(0,140));
  console.log(hits.length+' match(es). '+(hits.length>limit?'Showing '+limit+'. ':'')+'Inspect with node tools/foreman.mjs contracts NAME or read _session/NAME.html.');
}
function cmdGraph() { console.log(graphReport(readJ(path.join(findProject(), '.foreman', 'manifest.json')))); }
function cmdClean() {
  const dir = findProject(), st = readJ(path.join(dir, '.foreman', 'state.json'));
  fs.rmSync(path.join(dir, '.foreman'), { recursive: true, force: true });
  fs.rmSync(path.join(dir, '_session'), { recursive: true, force: true });
  if (st.baseFile !== st.source) fs.rmSync(path.join(dir, st.baseFile), { force: true });
  console.log('Workspace removed. Source and merged outputs kept.');
}

// A project that has moved (unpacked in another chat, another machine): work orders carry absolute paths, so write them again.
function cmdRelocate() {
  const dir=findProject(), info=statusContext(dir);
  // A completed archive has no live packets to rebuild. Avoid reparsing a large game.
  const ctx=info.state.done?info:openCtx(dir), s=ctx.state;
  if(s.done)s.studio=findStudio(flags.studio,[path.dirname(SELF),dir])||s.studio;
  saveState(ctx);
  const planPath = path.join(ctx.fdir, 'plan.json');
  let n = 0;
  if (!s.done && s.wave > 0 && fs.existsSync(planPath)) {
    const plan = readJ(planPath), man = readJ(path.join(ctx.fdir, 'manifest.json'));
    const byName = new Map(man.modules.map((m) => [m.name, m])), created = new Set((plan.create || []).map((c) => c.name));
    for (const id of s.waves[s.wave - 1] || []) {
      const o = plan.orders.find((x) => x.id === id);
      if (!o || !fs.existsSync(path.join(ctx.fdir, 'work', id, 'owned'))) continue;
      writeOrderPapers(ctx, plan, o, man, byName, created); n++;
    }
  }
  console.log('Project folder: ' + dir + (n ? '  (' + n + ' work order(s) re-addressed to this folder; workers\' files untouched)' : ''));
  cmdStatus(ctx);
  if(ctx.cfg.lantern)console.log('Read LANTERN.md. Find code with node tools/foreman.mjs find <words>. Build both editions with node lantern/lantern-release.mjs.');
  if (s.done) console.log('Next: a new request is a new job. Run: foreman init ' + (s.output || s.source) + ' --force');
  else if (!s.wave) console.log('Next: ' + (fs.existsSync(planPath) ? 'foreman start' : 'write orders.json, then: foreman plan orders.json'));
  else console.log('Next: finish the orders not yet accepted (each ORDER.md is in .foreman/work/<id>/), then: foreman integrate');
}

// One self-unpacking html: the kit, and (unless --kit) this project with its job exactly where it stands.
function cmdPack() {
  const here = path.dirname(SELF), files = [], seen = new Set();
  const add = (p, group, abs) => { if (seen.has(p) || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) return false; seen.add(p); files.push({ path: p, group, data: fs.readFileSync(abs) }); return true; };
  const addTree = (prefix, group, absDir, skip) => {
    if (!fs.existsSync(absDir) || !fs.statSync(absDir).isDirectory()) return;
    for (const name of fs.readdirSync(absDir).sort()) {
      const abs = path.join(absDir, name), rel = prefix + '/' + name;
      if ((skip && skip(rel)) || fs.lstatSync(abs).isSymbolicLink()) continue;
      if (fs.statSync(abs).isDirectory()) { if (name !== 'node_modules' && name !== 'dist') addTree(rel, group, abs, skip); } else add(rel, group, abs);
    }
  };
  let pdir = null;
  if (!flags.kit) { let d = path.resolve(flags.project || process.cwd()); for (let i = 0; i < 6 && !pdir; i++) { if (fs.existsSync(path.join(d, '.foreman', 'state.json'))) pdir = d; const up = path.dirname(d); if (up === d) break; d = up; } }
  // the kit: this foreman, the Studio it runs, the manuals, the examples, the source
  add('tools/foreman.mjs', 'kit', SELF);
  add('tools/VISUAL.md','kit',path.join(here,'VISUAL.md'));
  addTree('tools/visual','kit',path.join(here,'visual'));
  const studio = findStudio(flags.studio, [here, path.join(here, '..'), pdir, pdir && path.join(pdir, 'tools'), process.cwd()]);
  if (!studio) die('cannot find the Project Context Studio html to pack. Put it next to foreman.mjs or pass --studio <path>.');
  add('tools/' + path.basename(studio).replace(/^[0-9a-f]{8}-/, ''), 'kit', studio);
  for (const d of [here, path.join(here, '..')]) { add('tools/PLAYBOOK.md', 'kit', path.join(d, 'PLAYBOOK.md')); add('tools/README.txt', 'kit', path.join(d, 'README.txt')); addTree('tools/examples', 'kit', path.join(d, 'examples')); }
  if (fs.existsSync(path.join(here, 'foreman-src'))) addTree('tools/foreman-src', 'kit', path.join(here, 'foreman-src'));
  else if (fs.existsSync(path.join(here, '..', 'src', 'foreman.mjs'))) { add('tools/foreman-src/package.json', 'kit', path.join(here, '..', 'package.json')); addTree('tools/foreman-src/src', 'kit', path.join(here, '..', 'src')); }
  // the job: source, working base, output, plan, probe, shared specs, the workspace and the Studio session
  let job = null;
  if (pdir) {
    const st = readJ(path.join(pdir, '.foreman', 'state.json')), planPath = path.join(pdir, '.foreman', 'plan.json');
    const plan = fs.existsSync(planPath) ? readJ(planPath) : { orders: [] };
    for (const f of [st.source, st.baseFile, st.output, 'foreman.config.json']) if (f) add(f, 'job', path.join(pdir, f));
    const cfgPath = path.join(pdir, 'foreman.config.json'), probe = fs.existsSync(cfgPath) && (readJ(cfgPath).smoke || {}).probeFile;
    addTree('foreman.visual','job',path.join(pdir,'foreman.visual'),rel=>!/^foreman[.]visual\/(?:[\w.-]+[.]m?js|baselines(?:\/[A-Za-z0-9_-]+[.]json)?)$/.test(rel));
    if (probe) add(probe, 'job', path.join(pdir, probe));
    for (const name of fs.readdirSync(pdir).sort()) if (/^orders.*\.json$/i.test(name) || /\.md$/i.test(name)) add(name, 'job', path.join(pdir, name));
    addTree('.foreman', 'job', path.join(pdir, '.foreman'), (rel) => rel==='.foreman/visual' || /\.png$/i.test(rel) || /^\.foreman\/candidate\./.test(rel));
    addTree('_session', 'job', path.join(pdir, '_session'));
    const projectCfg=fs.existsSync(cfgPath)?readJ(cfgPath):{};
    if(projectCfg.lantern) {
      const included=projectCfg.lantern.files;
      if(!Array.isArray(included)||!included.length)die('Missing Lantern release file list in foreman.config.json');
      for(const f of included) {
        const parent=path.resolve(pdir,'lantern');
        if(!/^lantern\//.test(f)||f.includes('\\')||f.split('/').some(x=>!x||x==='..'||x==='.')||
            !fs.realpathSync(path.join(pdir,f)).startsWith(parent+path.sep)||
            !add(f,'job',path.join(pdir,f))) die('Missing or unsafe Lantern input: '+f);
      }
    }
    const waves = st.waves || [];
    const statusOf = (id, w) => {
      if (st.done || w < st.wave) return 'merged';
      if (w > st.wave || !st.wave) return 'not started';
      if ((st.accepted || []).includes(id)) return 'accepted';
      const c = path.join(pdir, '.foreman', 'work', id, 'CHECK.json');
      return fs.existsSync(c) ? (readJ(c).ok ? 'self-check passes' : 'self-check fails') : 'with its worker';
    };
    job = { name: st.origBase || st.source, source: st.source, wave: st.wave || 0, waves: waves.length, done: !!st.done, output: st.output || null, request: plan.request || '',
      orders: (plan.orders || []).map((o) => { const w = waves.findIndex((ids) => ids.includes(o.id)) + 1; return { id: o.id, title: o.title || '', wave: w || 1, status: statusOf(o.id, w || 1) }; }) };
    if(projectCfg.lantern) {
      job.lantern=true;
      job.ready=!st.done && !st.wave && !plan.orders.length;
      job.count=readJ(path.join(pdir,'_session','_skeleton.json')).modules.length;
      job.version=(fs.readFileSync(path.join(pdir,st.output||st.baseFile),'utf8').slice(0,40000).match(/\bversion:\s*"([^"]+)"/)||[])[1]||'';
    }
  } else if (!flags.kit) console.log('No .foreman/ workspace here: packing the kit only.');
  const html = buildBundleHtml({ title: 'PCS Foreman', version: VERSION, built: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC', job }, files);
  const out = path.resolve(flags.out || (job ? 'pcs-foreman_job_' + job.name + '.html' : 'pcs-foreman.html'));
  writeF(out, html);
  const raw = files.reduce((a, f) => a + f.data.length, 0);
  console.log('Packed ' + files.length + ' file(s), ' + num(raw) + ' bytes, into one file of ' + num(Buffer.byteLength(html)) + ' bytes:\n  ' + out);
  console.log(job ? 'It carries the kit and this project (' + (job.ready ? 'ready to plan' : job.done ? 'last job finished' : 'job at wave ' + job.wave + ' of ' + job.waves) + '). In another chat or on another machine:  node ' + path.basename(out) + '   in an empty folder.'
    : 'It carries the kit. In a project folder:  node ' + path.basename(out) + '   Open it in a browser for download buttons and the playbook.');
}

const HELP = `foreman ${VERSION} — many workers, one Project Context Studio monolith
  init <monolith> [--studio <Studio.html>]   map the file, record its baseline, write contracts
  find <words> [--limit 12]                  search module names, interface notes and source
  graph | contracts [MODULE…]                dependency layers and hubs | contract cards
  plan <orders.json>                         check the plan: one writer per module, waves
  start                                      add stubs for new modules, cut one packet per worker
  check <order-id>                           a worker's self-check (exit 0 = PASS)
  integrate                                  merge queue, gates, browser run, output file
  grant <order-id> <MODULE> | drop <order-id>   mid-wave: give an order one more module | abandon an order
  reopen <order-id>                          take an accepted order back out so its worker can fix it
  try <file> --eval <script.js> [--shot png]  load a file headless, run one expression in the page, print result and errors
  pack [--kit] [--out <file.html>]           one self-unpacking html: the kit, plus this project and its job where it stands
  relocate                                   after moving a project: re-address the open work orders, show status
  visual [file] [--base file] [--scene ID,...] [--require-browser]  compare scenes or two PNGs
  visual --record [--replace]                approve current renderings after review
  visual --self-test                         exercise the built-in test suite
  check <order-id> --visual                  render a worker's merged preview
  status | smoke <file> | clean
Options: --project <dir>  --no-smoke  --no-bisect  --accept-probe  --force`;

const table = { find:cmdFind, visual:cmdVisual, pack: cmdPack, relocate: cmdRelocate, init: cmdInit, plan: cmdPlan, start: cmdStart, check: cmdCheck, integrate: cmdIntegrate, grant: cmdGrant, drop: cmdDrop, reopen: cmdReopen, try: cmdTry, smoke: cmdSmoke, status: cmdStatus, contracts: cmdContracts, graph: cmdGraph, clean: cmdClean };
if (!table[cmd]) { console.log(HELP); process.exit(cmd ? 2 : 0); }
Promise.resolve(table[cmd]()).catch((e) => { console.error('foreman: ' + (e && e.stack ? e.stack : e)); process.exit(2); });
