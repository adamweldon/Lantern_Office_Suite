// made_tile_shared.js -- what tests/made_tile_{read,frame,keep,ai,app}.js share (orders t1 to t5 of 2026-12-27,
// agent/orders/2026-12-27-sandbox/). Not a suite of its own. Written before the modules were.
// The page: the file named as the one argument, else LANTERN_INNER, else src/lantern.inner.html.
// Where a module of ANOTHER order is still its stub (or is missing), a small stand-in of its contract takes its
// place, so each order can be checked alone.
"use strict";
var jsdom = require("jsdom"), JSDOM = jsdom.JSDOM, VirtualConsole = jsdom.VirtualConsole;
var fs = require("fs"), path = require("path");
var file = process.argv[2] || process.env.LANTERN_INNER || path.join(__dirname, "..", "src", "lantern.inner.html");
var JS = fs.readFileSync(file, "utf8").match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var T = exports;
T.JS = JS;
var fails = 0, passes = 0, open = [];
var ALL = ["MADE_TILE_READ", "MADE_TILE_PAGE", "MADE_TILE_FRAME", "MADE_TILE_KEEP", "AI_MADE_TILE", "MADE_TILE_CHAT",
  "MADE_TILE_ASK", "MADE_TILE_APP", "GUIDE_MADE_TILE"];

// the words that are fixed (SPEC sections 7 and 8, RULING 2)
T.LABEL = "A made tile, not part of Lantern. It runs in a closed frame. Do not type a password into it.";
T.RULED = "A made tile is not part of Lantern. Only the people who publish Lantern can put a tile into it; save it as a file to send to them.";
T.NAMES = /\bAdam\b|Weldon|adamweldon/i;
T.CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; frame-src 'none'; child-src 'none'; worker-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
T.PROMPT = [
  "MAKE TILE: <a short title>",
  "<the whole page: html with its style and script inside>",
  "END",
  "Lantern runs it in a closed frame, tells you what went wrong, and shows it to the person.",
  "One page of at most 90 lines. No internet, no storage, no alert or prompt: keep what it needs in variables and write",
  "results into the page. Load nothing from an address. Give every input a label. When a number is missing or makes no",
  "sense, say so in the page. If it works numbers out, a function window.tileTest may return a list of",
  "[what was tried, true or false]. A made tile is not part of Lantern: never PROPOSE MODULE for one."];

function short(x) { var s; try { s = JSON.stringify(x); } catch (e) { s = String(x); } return String(s).slice(0, 300); }
T.ok = function (name, cond, info) {
  if (cond) { passes++; console.log("ok   " + name); }
  else { fails++; console.log("FAIL " + name + (info === undefined ? "" : "  " + short(info))); }
};
// check(name, fn): fn gives [passed, what was seen] (or a boolean); what it throws fails the check, no stack
T.check = async function (name, fn) {
  var r;
  try { r = await fn(); if (!Array.isArray(r)) r = [!!r]; }
  catch (e) { r = [false, "threw: " + String((e && e.message) || e).split("\n")[0].slice(0, 200)]; }
  T.ok(name, r[0], r[1]);
  T.closeAll();
};
T.done = function (label) {
  T.closeAll();
  console.log(fails ? fails + " " + label + " FAILURES (" + passes + " passed)" : "ALL " + label + " CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
};
T.crashed = function (label, e) {
  T.closeAll();
  console.log("FAIL threw " + String((e && e.message) || e).split("\n")[0]);
  console.log((fails + 1) + " " + label + " FAILURES (" + passes + " passed)");
  process.exit(1);
};
T.sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

function range(source, name) {
  var a = source.indexOf("// MODULE: " + name + " - START\n"), e = "// MODULE: " + name + " - END", b = source.indexOf(e, a);
  return a < 0 || b < 0 ? null : [a, b + e.length];
}
T.moduleText = function (source, name) { var r = range(source, name); return r ? source.slice(r[0], r[1]) : ""; };
T.code = function (source, name) { return T.moduleText(source, name).replace(/^\s*\/\/.*$/gm, ""); };
// built(name): the module is there and is more than its stub
T.built = function (name, source) { return /Lantern/.test(T.code(source || JS, name)); };
// the order's own modules must be in the page; else say so and stop
T.need = function (label, names) {
  var missing = names.filter(function (n) { return !T.built(n); });
  if (!missing.length) return;
  missing.forEach(function (n) { console.log("FAIL module " + n + " is not in the page"); });
  console.log(missing.length + " " + label + " FAILURES (0 passed)");
  process.exit(1);
};
T.cut = function (source, names) {
  names.forEach(function (n) { var r = range(source, n); if (r) source = source.slice(0, r[0]) + source.slice(r[1]); });
  return source;
};

// --- stand-ins: each runs inside the page, adds only what is not there -------------------------------------------
function standRead() {
  var L = window.Lantern, M = L.madeTile = L.madeTile || {};
  M.MAX = 60000;
  M.read = function (text, o) {
    var t = String(text || "").replace(/\r\n/g, "\n"), m = /^[ \t*#=]*MAKE (?:LANTERN )?(?:TILE|APP|MINI APP):[ \t]*(.*)$/im.exec(t), title, body, end, closed = false;
    if (!m) {
      if (!(o && o.bare && /^\s*</.test(t))) return null;
      title = ""; body = t;
    } else { title = m[1].replace(/\*/g, ""); body = t.slice(m.index + m[0].length + 1); }
    end = body.search(/^END[ \t]*$/m);
    if (end >= 0) { body = body.slice(0, end); closed = true; } else closed = /<\/html>/i.test(body);
    body = body.replace(/\n$/, "");
    if (!body) return null;
    if (!title) title = (/<title>([^<]*)/i.exec(body) || [0, "Untitled tile"])[1];
    return { title: title.slice(0, 60), html: body, closed: closed };
  };
  M.write = function (title, html) { return "MAKE TILE: " + title + "\n" + html + "\nEND"; };
  M.line = function (html, n) { return String(String(html).split("\n")[n - 1] || "").trim().slice(0, 160); };
  M.check = function (html, o) {
    var out = [];
    function add(kind, d) { out.push({ kind: kind, line: 1, said: kind, "do": d }); }
    if (!/\S/.test(html)) add("empty", "Write the whole page between MAKE TILE: and END.");
    if (o && o.closed === false) add("cut", "Write the whole tile again, shorter: at most 90 lines, and end with END.");
    if (html.length > M.MAX) add("big", "Write it shorter: at most 60,000 characters. Leave pictures out.");
    if (/src=["']https?:/i.test(html)) add("outside", "Take this line out and write what it brings into the page itself.");
    if (/while \(true\) \{\s*\}/.test(html)) add("loop", "Use setInterval(function () { ... }, 50) in place of the loop.");
    return out;
  };
}
function standKeep() {
  var L = window.Lantern, M = L.madeTile = L.madeTile || {}, K = "madetiles.docs", n = 0;
  function all() { return L.store.get(K, {}) || {}; }
  M.keep = {
    readable: function () { return true; },
    list: function () { var a = all(); return Object.keys(a).map(function (k) { return a[k]; }); },
    get: function (id) { return all()[id] || null; },
    put: function (c) {
      var a = all(), r = a[c.id] || { id: "m" + (++n), title: "", html: "", prev: null, asked: [], from: "hand", made: 1, updated: 1, ran: null };
      if (c.html !== undefined && r.html && r.html !== c.html) r.prev = { title: r.title, html: r.html };
      ["title", "html", "from"].forEach(function (k) { if (c[k] !== undefined) r[k] = c[k]; });
      a[r.id] = r;
      return { rec: r, saved: L.store.set(K, a) };
    },
    back: function (id) { var a = all(), r = a[id]; if (!r || !r.prev) return null; var p = r.prev; r.prev = { title: r.title, html: r.html }; r.title = p.title; r.html = p.html; L.store.set(K, a); return r; },
    remove: function (id) { var a = all(); delete a[id]; return L.store.set(K, a); },
    file: function (id) { var r = all()[id]; return r ? { name: "stand-in.made-tile.txt", text: M.write(r.title, r.html) } : null; },
    save: function (id) { var f = M.keep.file(id); if (f) L.download(f.name, f.text); return !!f; }
  };
}
var STANDS = { MADE_TILE_READ: standRead, MADE_TILE_KEEP: standKeep };
// the page with stand-ins where the named modules are not built
T.withStands = function (source, names) {
  names.forEach(function (n) {
    if (T.built(n, source)) return;
    var text = "// MODULE: " + n + " - START\n(" + STANDS[n].toString() + ")();\n// MODULE: " + n + " - END", r = range(source, n);
    if (r) source = source.slice(0, r[0]) + text + source.slice(r[1]);
    else {
      var after = "// MODULE: GUIDE_VOICE - END", i = source.indexOf(after) + after.length;
      source = source.slice(0, i) + "\n" + text + source.slice(i);
    }
  });
  return source;
};

// jsdom has neither sandbox nor srcdoc on an iframe: a browser has both
var FRAMES = "['sandbox', 'srcdoc'].forEach(function (n) { if (n in HTMLIFrameElement.prototype) return;" +
  "Object.defineProperty(HTMLIFrameElement.prototype, n, { configurable: true, get: function () { return this.getAttribute(n) || ''; }," +
  "set: function (v) { this.setAttribute(n, v); } }); });";

// boot(source, o): o.prefill {key: value}, o.raw {key: text}, o.quota, o.blocked, o.noFrames, o.hash, o.model (a
// scripted model behind fetch: p.replies, p.calls)
T.boot = async function (source, o) {
  o = o || {};
  var vc = new VirtualConsole(), p = { errs: [], asked: [], told: [], files: [], reloads: 0, yes: true, replies: [], calls: [] };
  vc.on("jsdomError", function (e) { var m = String(e.message); if (/Not implemented: navigation/.test(m)) p.reloads++; else if (!/Not implemented/.test(m)) p.errs.push(m.slice(0, 200)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>",
    { url: (o.model ? "http://127.0.0.1:8080/" : "https://example.org/") + (o.hash || ""), runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc, storageQuota: o.quota || 5000000 });
  var w = p.w = dom.window;
  open.push(w);
  w.alert = function (m) { p.told.push(String(m)); }; w.confirm = function (m) { p.asked.push(String(m)); return p.yes; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function (url, opts) {
    if (!o.model) return Promise.reject(new Error("offline"));
    url = String(url);
    function resp(body) { return Promise.resolve({ ok: true, status: 200, headers: { get: function () { return "application/json"; } }, text: function () { return Promise.resolve(body); }, json: function () { return Promise.resolve(JSON.parse(body)); } }); }
    if (/:8081\//.test(url)) return Promise.reject(new TypeError("no library"));
    if (/\/v1\/models$/.test(url)) return resp(JSON.stringify({ data: [{ id: "Qwen3.5-4B-Q4_K_M.gguf" }] }));
    if (/\/props$/.test(url)) return resp(JSON.stringify({ modalities: { vision: false, audio: false } }));
    p.calls.push(opts && opts.body ? JSON.parse(opts.body) : null);
    var r = p.replies.length ? p.replies.shift() : "ANSWER: ok";
    return resp(JSON.stringify({ choices: [{ message: { content: r }, finish_reason: "stop" }], usage: { completion_tokens: 20 } }));
  };
  w.document.execCommand = function () { return true; };
  if (!o.noFrames) w.eval(FRAMES);
  Object.keys(o.prefill || {}).forEach(function (k) { w.localStorage.setItem("lantern." + k, JSON.stringify(o.prefill[k])); });
  Object.keys(o.raw || {}).forEach(function (k) { w.localStorage.setItem("lantern." + k, o.raw[k]); });
  if (o.blocked) Object.defineProperty(w, "localStorage", { configurable: true, get: function () { throw new w.Error("blocked"); } });
  w.eval(source);
  if (o.model) { var e = w.document.createEvent("Event"); e.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(e); }
  p.L = w.Lantern; p.d = w.document;
  for (var i = 0; i < 100 && !p.d.querySelector("main"); i++) await T.sleep(20);
  if (p.L) p.L.download = function (name, text) { p.files.push({ name: name, text: String(text) }); };
  return p;
};
T.closeAll = function () { open.splice(0).forEach(function (w) { try { w.close(); } catch (e) { /* gone */ } }); };
T.go = async function (p, app) {
  if (p.w.location.hash !== "#" + app) { p.w.location.hash = app; await T.sleep(50); return; }
  var e = p.d.createEvent("Event"); e.initEvent("hashchange", true, false); p.w.dispatchEvent(e); await T.sleep(30);
};
T.disk = function (p, k) { var r = p.w.localStorage.getItem("lantern." + k); return r === null ? null : JSON.parse(r); };
T.snapshot = function (p) {
  var out = {}, i, k, s = p.w.localStorage;
  for (i = 0; i < s.length; i++) { k = s.key(i); if (k.indexOf("lantern.") === 0) out[k.slice(8)] = s.getItem(k); }
  return out;
};
T.all = function (root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };
T.frames = function (p) { return T.all(p.d, "iframe").length; };
T.type = function (p, el, value) {
  el.value = value;
  var e = p.d.createEvent("Event"); e.initEvent("input", true, false); el.dispatchEvent(e);
};
// every module of the set cut out, one at a time: the page still starts, with no error
T.cutEach = async function (names, source) {
  var i;
  for (i = 0; i < names.length; i++) {
    await T.check("with " + names[i] + " cut out the page starts with no error", async function () {
      var p = await T.boot(T.cut(source || JS, [names[i]]));
      return [!!p.d.querySelector(".tile") && !p.errs.length, p.errs.slice(0, 2)];
    });
  }
};
// no person's name in a module's code (comments aside): nothing it shows or saves can hold one (RULING 2)
T.noNames = function (names) {
  names.forEach(function (n) {
    var m = T.NAMES.exec(T.code(JS, n));
    T.ok("RULING 2: no person's name in the code of " + n, !m, m && m[0]);
  });
};
T.ALL = ALL;
