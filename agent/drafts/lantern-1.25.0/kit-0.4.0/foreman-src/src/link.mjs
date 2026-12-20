// The link check: what a linker would tell you about a monolith whose modules
// share one scope. It parses the JavaScript for real (acorn + eslint-scope),
// maps every top-level name to the module that defines it, and reports the
// cross-module mistakes that parallel workers make to each other.
import { acorn, scopeAnalyze, globals } from './vendor.mjs';

const KNOWN_GLOBALS = new Set([
  ...Object.keys(globals.browser || {}), ...Object.keys(globals.es2025 || globals.es2021 || {}),
  ...Object.keys(globals.builtin || {}), 'globalThis', 'undefined', 'NaN', 'Infinity', 'arguments',
]);
const JS_TYPES = new Set(['', 'module', 'text/javascript', 'application/javascript', 'text/ecmascript', 'application/ecmascript']);
const blank = (s) => s.replace(/[^\n]/g, ' ');
const norm = (s) => String(s).replace(/_/g, '').toUpperCase();

export function zonesOf(text, ext) {
  ext = (ext || '').toLowerCase();
  if (['.js', '.mjs', '.cjs', '.jsx'].includes(ext)) {
    return { js: [{ start: 0, end: text.length, isModule: ext === '.mjs' || /^\s*(import|export)\s/m.test(text) }], css: [] };
  }
  if (ext === '.css') return { js: [], css: [{ start: 0, end: text.length }] };
  if (ext !== '.html' && ext !== '.htm') return { js: [], css: [] };
  const js = [], css = [];
  const lower = text.toLowerCase();
  const re = /<(script|style)\b([^>]*)>/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    const tag = m[1].toLowerCase(), attrs = m[2] || '';
    const start = re.lastIndex;
    const close = lower.indexOf('</' + tag, start);
    if (close < 0) break;
    if (tag === 'style') css.push({ start, end: close });
    else {
      const t = ((attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1] || '').toLowerCase();
      if (JS_TYPES.has(t) && !/\bsrc\s*=/i.test(attrs)) js.push({ start, end: close, isModule: t === 'module' });
    }
    re.lastIndex = close;
  }
  return { js, css };
}

function lineStarts(text) {
  const a = [0];
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) a.push(i + 1);
  return a;
}

// Module list with what each one declares about itself, read line by line.
export function describeModules(E, text, ext) {
  const found = E.detectEmbeddedModules(text).slice().sort((a, b) => a.startLine - b.startLine);
  const lines = text.split('\n');
  const starts = lineStarts(text);
  const zones = zonesOf(text, ext);
  const isHtml = /\.html?$/i.test(ext || '');
  const mods = found.map((m) => {
    const off = starts[m.startLine - 1];
    const zone = zones.js.some((z) => off >= z.start && off < z.end) ? 'js'
      : zones.css.some((z) => off >= z.start && off < z.end) ? 'css' : (isHtml ? 'html' : 'other');
    const headEnd = Math.min(m.startLine + 7, m.endLine - 1);
    let lastLabel = m.startLine;
    const pick = (label) => {
      for (let ln = m.startLine + 1; ln <= headEnd; ln++) {
        const k = lines[ln - 1].match(new RegExp('\\b' + label + ':\\s*(.*)$', 'i'));
        if (k) { lastLabel = Math.max(lastLabel, ln); return k[1].replace(/\*\/\s*$|-->\s*$/g, '').trim(); }
      }
      return null;
    };
    const list = (s) => (s === null ? [] : s.split(',').map((x) => x.trim()).filter((x) => x && x.toUpperCase() !== 'NONE'));
    const depsRaw = m.surface ? m.depends : list(pick('Depend(?:s|encies)?'));
    const exportsList = m.surface ? [...m.exports] : list(pick('Exports'));
    const boundary = m.surface ? m.surface.boundary : pick('Boundary');
    if (m.surface) lastLabel=m.surface.last;
    // First comment after the declaration lines is the module's own description.
    let summary = '';
    for (let ln = lastLabel + 1; ln < m.endLine && ln <= lastLabel + 40; ln++) {
      const t = lines[ln - 1].trim();
      if (!summary && (!t || /^\/\/\s*[=-]{6,}$/.test(t))) continue;
      if (!summary && !/^(\/\*|\/\/|<!--|\*)/.test(t)) break;
      summary += ' ' + t.replace(/^\/\*+|\*+\/$|^\/\/+|^<!--|-->$|^\*+/g, '').trim();
      if (/\*\/\s*$|-->\s*$/.test(t) || summary.length > 420) break;
      if (/^\/\//.test(t) && !/^\/\//.test((lines[ln] || '').trim())) break;
    }
    summary = summary.replace(/\s+/g, ' ').trim();
    if (summary.length > 400) summary = summary.slice(0, 397).replace(/\s+\S*$/, '') + ' …';
    return {
      name: m.name, startLine: m.startLine, endLine: m.endLine, zone,
      tokens: E.estimateTokens(lines.slice(m.startLine - 1, m.endLine).join('\n')),
      depsRaw, exports: exportsList, boundary, summary, surface: m.surface, 
    };
  });
  const byNorm = new Map(mods.map((m) => [norm(m.name), m.name]));
  for (const m of mods) {
    m.deps = []; m.depsOrphan = [];
    for (const d of m.depsRaw) (byNorm.has(norm(d)) ? m.deps : m.depsOrphan).push(byNorm.get(norm(d)) || d);
  }
  return mods;
}

function walk(node, fn) {
  if (!node || typeof node.type !== 'string') return;
  fn(node);
  for (const k in node) {
    if (k === 'loc' || k === 'range' || k === 'type' || k === 'start' || k === 'end') continue;
    const c = node[k];
    if (Array.isArray(c)) { for (const x of c) if (x && typeof x.type === 'string') walk(x, fn); }
    else if (c && typeof c.type === 'string') walk(c, fn);
  }
}

function paramInfo(p, src) {
  if (p.type === 'Identifier') return { name: p.name, optional: false };
  if (p.type === 'AssignmentPattern') return { name: p.left.type === 'Identifier' ? p.left.name : src.slice(p.left.start, p.left.end).replace(/\s+/g, ' '), optional: true };
  if (p.type === 'RestElement') return { name: '...' + (p.argument.name || 'rest'), optional: true };
  return { name: src.slice(p.start, p.end).replace(/\s+/g, ' '), optional: false };
}
function fnShape(fn, src) {
  const ps = fn.params.map((p) => paramInfo(p, src));
  const text = fn.params.length ? src.slice(fn.params[0].start, fn.params[fn.params.length - 1].end).replace(/\s+/g, ' ') : '';
  let required = 0;
  for (const p of ps) { if (p.optional) break; required++; }
  return { params: ps.map((p) => p.name), required, text, async: !!fn.async };
}
const keyName = (k) => (k.type === 'Identifier' ? k.name : k.type === 'Literal' ? String(k.value) : '?');
const shortList = (a, n = 28) => (a.length > n ? a.slice(0, n).join(', ') + ', … +' + (a.length - n) : a.join(', '));

// A readable signature for the contract card and a fingerprint for the freeze check.
function signature(def, kind, name, src) {
  if (kind === 'function') {
    const f = fnShape(def.node, src);
    return { sig: (f.async ? 'async ' : '') + 'function ' + name + '(' + f.text + ')', fp: { kind: 'function', params: f.params, required: f.required } };
  }
  if (kind === 'class') {
    let ctor = null;
    const methods = [];
    for (const d of def.node.body.body) {
      if (d.type !== 'MethodDefinition' || d.computed || d.key.type === 'PrivateIdentifier') continue;
      if (d.kind === 'constructor') ctor = fnShape(d.value, src);
      else methods.push((d.static ? 'static ' : '') + keyName(d.key));
    }
    const sup = def.node.superClass ? ' extends ' + src.slice(def.node.superClass.start, def.node.superClass.end) : '';
    return {
      sig: 'class ' + name + sup + '(' + (ctor ? ctor.text : '') + ') { ' + shortList(methods) + ' }',
      fp: { kind: 'class', params: ctor ? ctor.params : [], required: ctor ? ctor.required : 0, keys: methods },
    };
  }
  if (def.type === 'Variable') {
    const init = def.node.init;
    if (!init) return { sig: kind + ' ' + name, fp: { kind: 'value' } };
    if (init.type === 'ArrowFunctionExpression' || init.type === 'FunctionExpression') {
      const f = fnShape(init, src);
      return { sig: kind + ' ' + name + ' = ' + (f.async ? 'async ' : '') + '(' + f.text + ') => …', fp: { kind: 'function', params: f.params, required: f.required } };
    }
    if (init.type === 'ObjectExpression') {
      const keys = init.properties.map((p) => (p.type === 'SpreadElement' ? '…spread' : keyName(p.key)));
      return { sig: kind + ' ' + name + ' = { ' + shortList(keys) + ' }', fp: { kind: 'object', keys: keys.filter((k) => k !== '…spread') } };
    }
    if (init.type === 'ArrayExpression') return { sig: kind + ' ' + name + ' = [' + init.elements.length + ' items]', fp: { kind: 'value' } };
    if (init.type === 'Literal') return { sig: kind + ' ' + name + ' = ' + String(init.raw).slice(0, 40), fp: { kind: 'value' } };
    if (init.type === 'NewExpression' || init.type === 'CallExpression') {
      const callee = src.slice(init.callee.start, init.callee.end).replace(/\s+/g, ' ').slice(0, 40);
      return { sig: kind + ' ' + name + ' = ' + (init.type === 'NewExpression' ? 'new ' : '') + callee + '(…)', fp: { kind: 'value' } };
    }
    return { sig: kind + ' ' + name, fp: { kind: 'value' } };
  }
  return { sig: kind + ' ' + name, fp: { kind: 'value' } };
}

// What changed in an exported name's call shape, as sentences. Empty = compatible.
export function contractBreaks(baseFp, nextFp) {
  const out = [];
  if (!nextFp) return ['no longer defined'];
  if (baseFp.kind !== nextFp.kind && !(baseFp.kind === 'value')) out.push('was a ' + baseFp.kind + ', now a ' + nextFp.kind);
  if (baseFp.params && nextFp.params) {
    for (let i = 0; i < baseFp.params.length; i++) {
      if (nextFp.params[i] !== baseFp.params[i]) { out.push('parameter ' + (i + 1) + ' was "' + baseFp.params[i] + '", now "' + (nextFp.params[i] ?? '(removed)') + '"'); break; }
    }
    if (nextFp.required > baseFp.required) out.push('now requires ' + nextFp.required + ' arguments, callers pass ' + baseFp.required);
  }
  if (baseFp.keys && nextFp.keys) {
    const gone = baseFp.keys.filter((k) => !nextFp.keys.includes(k));
    if (gone.length) out.push('members removed: ' + gone.join(', '));
  }
  return out;
}

function loadTime(ref, top, globalScope) {
  for (let s = ref.from; s && s !== top && s !== globalScope; s = s.upper) {
    if (s.type === 'function' || s.type === 'class-field-initializer') return false;
  }
  return true;
}

export function analyzeText(E, text, ext, cfg = {}) {
  const mods = describeModules(E, text, ext);
  const res = { modules: mods, symbols: {}, uses: {}, consumers: {}, violations: [], jsAnalyzed: false };
  const V = (rule, module, symbol, other, line, detail) => res.violations.push({ rule, module: module || '', symbol: symbol || '', other: other || '', line: line || 0, detail });
  const moduleAt = (line) => {
    let lo = 0, hi = mods.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1, m = mods[mid];
      if (line < m.startLine) hi = mid - 1; else if (line > m.endLine) lo = mid + 1; else return m.name;
    }
    return '(outside)';
  };
  for (const m of mods) for (const d of m.depsOrphan) V('orphan-dep', m.name, d, '', m.startLine, 'declares Depends: ' + d + ', but no module has that name');

  const zones = zonesOf(text, ext);
  if (!zones.js.length) return res;
  let masked = '', pos = 0;
  for (const z of zones.js) {
    masked += blank(text.slice(pos, z.start)) + text.slice(z.start, z.end);
    pos = z.end;
    if (pos < text.length && text[pos] !== '\n') { masked += ';'; pos += 1; }   // keeps two scripts from running together
  }
  masked += blank(text.slice(pos));

  const wantModule = zones.js.some((z) => z.isModule);
  let ast = null, sourceType = 'script', firstErr = null;
  for (const st of wantModule ? ['module'] : ['script', 'module']) {
    try { ast = acorn.parse(masked, { ecmaVersion: 'latest', sourceType: st, locations: true, ranges: true, allowHashBang: true }); sourceType = st; break; }
    catch (e) { if (!firstErr) firstErr = e; }
  }
  if (!ast) {
    const line = firstErr.loc ? firstErr.loc.line : 0;
    const msg = String(firstErr.message).replace(/\s*\(\d+:\d+\)\s*$/, '');
    V('syntax', moduleAt(line), msg, '', line, msg + ' at line ' + line + ' of the merged file');
    return res;
  }
  res.jsAnalyzed = true;

  const sm = scopeAnalyze(ast, { ecmaVersion: 2022, sourceType, ignoreEval: true });
  const g = sm.globalScope;
  const top = g.childScopes.find((s) => s.type === 'module') || g;
  const typeofIds = new Set(), domRefs = [];
  const declared = new Map(mods.filter(m=>m.surface).map(m=>[m.name,m]));
  const publicPaths = new Map();
  function pathOf(node) {
    if (node.type==="Identifier") return node.name;
    if (node.type!=="MemberExpression" || node.computed || node.property.type!=="Identifier") return "";
    return pathOf(node.object)+"."+node.property.name;
  }
  const namespaceReaders = new Map();
  const createdIds = new Set();
  const domFns = new Set(cfg.domIdFns || []);
  walk(ast, (n) => {
    if (declared.size && n.type==="MemberExpression" && !n.computed) {
      const key=pathOf(n).replace(/^(?:window\.)?Lantern\.|^L\./,"Lantern.");
      if (key.startsWith("Lantern.")) {
        if (!namespaceReaders.has(key)) namespaceReaders.set(key,new Set());
        namespaceReaders.get(key).add(moduleAt(n.loc.start.line));
      }
    }
    if (declared.size && n.type==="AssignmentExpression" && n.operator==="=" && n.left.type==="MemberExpression") {
      const line=n.loc.start.line, mod=moduleAt(line), m=declared.get(mod);
      const name=pathOf(n.left).replace(/^window\.Lantern\./,"Lantern.");
      if (m && m.surface.properties.includes(name)) {
        if (!publicPaths.has(name)) publicPaths.set(name,[]);
        publicPaths.get(name).push({node:n, mod, line});
      }
    }
    if (declared.size && n.type==="CallExpression" && n.arguments[1]?.type==="ObjectExpression" &&
        (n.callee.name==="el" || n.callee.property?.name==="el")) {
      for (const prop of n.arguments[1].properties) if (prop.key && keyName(prop.key)==="id" && prop.value?.type==="Literal") createdIds.add(prop.value.value);
    }
    if (n.type === 'UnaryExpression'  && n.operator === 'typeof' && n.argument.type === 'Identifier') typeofIds.add(n.argument.start);
    if (n.type === 'CallExpression' && n.arguments.length && n.arguments[0].type === 'Literal' && typeof n.arguments[0].value === 'string') {
      const c = n.callee;
      const fn = c.type === 'Identifier' ? c.name : (c.type === 'MemberExpression' && !c.computed && c.property.type === 'Identifier' ? c.property.name : '');
      const v = n.arguments[0].value;
      if (fn === 'getElementById' || domFns.has(fn)) domRefs.push({ id: v, line: n.loc.start.line });
      else if ((fn === 'querySelector' || fn === 'querySelectorAll') && /^#[A-Za-z][\w-]*$/.test(v)) domRefs.push({ id: v.slice(1), line: n.loc.start.line });
    }
  });

  // In a classic script, references to top-level functions and vars are left for
  // run time; collect them here so both script kinds get the same treatment.
  const late = new Map();
  if (top === g) for (const r of g.through) if (g.set.has(r.identifier.name)) { if (!late.has(r.identifier.name)) late.set(r.identifier.name, []); late.get(r.identifier.name).push(r); }

  for (const v of top.variables) {
    if (!v.defs.length) continue;
    const d = v.defs[0];
    const line = d.name.loc.start.line, mod = moduleAt(line);
    const kind = d.type === 'FunctionName' ? 'function' : d.type === 'ClassName' ? 'class' : d.type === 'ImportBinding' ? 'import' : d.type === 'Variable' ? d.parent.kind : d.type.toLowerCase();
    const s = signature(d, kind, v.name, masked);
    res.symbols[v.name] = { module: mod, kind, line, sig: s.sig, fp: s.fp };
    const tdz = kind === 'const' || kind === 'let' || kind === 'class';
    const seenOrder = new Set();
    for (const r of v.references.concat(late.get(v.name) || [])) {
      const rl = r.identifier.loc.start.line, rm = moduleAt(rl);
      if (rm !== mod) {
        ((res.uses[rm] ||= {})[mod] ||= new Set()).add(v.name);
        (res.consumers[v.name] ||= new Set()).add(rm);
      }
      if (tdz && r.identifier.start < d.name.start && loadTime(r, top, g) && !seenOrder.has(rm)) {
        seenOrder.add(rm);
        V('load-order', rm, v.name, mod, rl, rm + ' uses ' + v.name + ' while the file is loading, but ' + mod + ' defines it further down (line ' + line + '). It will throw before the page starts.');
      }
    }
  }

  const extra = new Set(cfg.globals || []);
  const seenUnres = new Set();
  for (const r of g.through) {
    const name = r.identifier.name;
    if (KNOWN_GLOBALS.has(name) || extra.has(name) || typeofIds.has(r.identifier.start)) continue;
    if (top === g && g.set.has(name)) continue;
    const rl = r.identifier.loc.start.line, rm = moduleAt(rl);
    if (seenUnres.has(rm + '|' + name)) continue;
    seenUnres.add(rm + '|' + name);
    V('unresolved', rm, name, '', rl, '"' + name + '" is used at line ' + rl + ' but nothing in the file defines it');
  }

  const byName = new Map(mods.map((m) => [m.name, m]));
  // Only freeze unambiguous, directly assigned and documented members.
  // Registration hooks and aliased or dynamic names retain their prose cards.
  for (const [name,hits] of publicPaths) {
    if (hits.length!==1) continue;
    const {node,mod,line}=hits[0], o=byName.get(mod);
    o.exports.push(name);
    const info=signature({type:"Variable",node:{init:node.right}},"member",name,masked);
    if (node.right.type==="CallExpression" && node.right.callee.type==="FunctionExpression")
      info.sig="member "+name+" (initialized by function)";
    res.symbols[name]={module:mod,line,kind:"member",sig:info.sig,fp:info.fp};
    const readers=namespaceReaders.get(name);
    if (readers) { readers.delete(mod); res.consumers[name]=readers; }
  }
  for (const [A, tos] of Object.entries(res.uses)) {
    const a = byName.get(A);
    if (!a) continue;
    for (const [B, syms] of Object.entries(tos)) {
      const b = byName.get(B);
      if (!b) continue;
      const names = [...syms].sort();
      if (!a.deps.includes(B)) V('undeclared-dep', A, '', B, a.startLine, A + ' uses ' + shortList(names, 6) + ' from ' + B + ' but does not list ' + B + ' under Depends:');
      for (const n of names) if (!b.exports.includes(n)) V('unexported-use', A, n, B, a.startLine, A + ' uses ' + n + ', which ' + B + ' defines but does not list under Exports:');
    }
  }
  for (const m of mods) {
    if (m.zone !== 'js') continue;
    for (const n of m.exports) {
      const s = res.symbols[n];
      if (!s || s.module !== m.name) V('export-missing', m.name, n, '', m.startLine, m.name + ' lists ' + n + ' under Exports: but does not define it at the top level');
    }
  }

  const defined = createdIds;
  for (const m of text.matchAll(/\bid\s*=\s*\\?["']([A-Za-z][\w-]*)\\?["']/g)) defined.add(m[1]);
  for (const m of text.matchAll(/\.id\s*=\s*["']([A-Za-z][\w-]*)["']/g)) defined.add(m[1]);
  for (const m of text.matchAll(/setAttribute\(\s*["']id["']\s*,\s*["']([A-Za-z][\w-]*)["']/g)) defined.add(m[1]);
  const seenDom = new Set();
  for (const d of domRefs) {
    const rm = moduleAt(d.line);
    if (defined.has(d.id) || seenDom.has(rm + '|' + d.id)) continue;
    seenDom.add(rm + '|' + d.id);
    V('dom-id', rm, d.id, '', d.line, rm + ' looks up element id "' + d.id + '" but no markup or script in the file creates it');
  }
  return res;
}

// Does this one module parse on its own as a run of complete statements?
export function parseAlone(body) {
  try { acorn.parse(body, { ecmaVersion: 'latest', sourceType: 'module', locations: true, allowHashBang: true }); return null; }
  catch (e) { return { line: e.loc ? e.loc.line : 0, message: String(e.message).replace(/\s*\(\d+:\d+\)\s*$/, '') }; }
}
