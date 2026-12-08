// one_starter.js -- the page's side of "one starter, and one engine at a time" (1.24.48; ONE_STARTER_SPEC.md),
// in jsdom: Lantern's classic script only (the engine's module script is not loaded), a stand-in Lantern.llm with
// call counters and an order log announced by the window event "lantern:llm", a stand-in fetch.
//   A (order w1: STARTER_TEXT, LIBRARY_STARTER): Lantern.starter's Windows text, file name, os(), opened(),
//     download(); Lantern.libraryStarter as its alias; the library page side unchanged; the repository's
//     "Start Lantern (Windows).bat" equal to script("windows", "auto") byte for byte.
//   B (order w2: ENGINE_ONE): Lantern.engineOne; a file page with no server behaves exactly as without the module;
//     a page the kit's server serves never runs the built-in engine; hold() sets it aside in this tab.
//   C (order w3: ENGINE_SWITCH): the AI tile's "Switch engines" section and its switch, in order.
//   D (order w4: AI_PANEL_SERVER, GUIDE_AI_SETUP): the server hint and the guide name Start Lantern and the switch.
// Usage: node tests/one_starter.js [inner html] [letters, e.g. AB]
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var ARGV = process.argv.slice(2);
if (ARGV.length === 1 && /^[ABCD]+$/i.test(ARGV[0]) && !fs.existsSync(ARGV[0])) ARGV = [null, ARGV[0]];   // letters alone
var SRC = ARGV[0] || path.join(ROOT, "src", "lantern.inner.html");
var PARTS = String(ARGV[1] || "ABCD").toUpperCase().replace(/[^ABCD]/g, "") || "ABCD";
var inner = fs.readFileSync(SRC, "utf8");
var JSM = inner.match(/<script>\n([\s\S]*?)\n<\/script>/);
if (!JSM) { console.log("FAIL the candidate has no classic <script> block: " + SRC); console.log("1 ONE STARTER CHECK(S) FAILED"); process.exit(1); }
var JS = JSM[1];
var fails = 0, passes = 0, part = "";
function ok(name, cond, info) {
  if (cond) { passes++; if (process.env.ONE_STARTER_VERBOSE) console.log("pass [" + part + "] " + name); }
  else { fails++; console.log("FAIL [" + part + "] " + name + (info === undefined ? "" : "  -- got: " + String(typeof info === "string" ? JSON.stringify(info) : safeJson(info)).slice(0, 900))); }
}
function safeJson(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function tryv(fn) { try { return fn(); } catch (e) { return { __threw: String((e && e.message) || e) }; } }
function threw(v) { return v && typeof v === "object" && "__threw" in v; }
async function settle(p) {   // -> {ok, value} or {ok:false, message}
  try { var v = await p; return { ok: true, value: v }; } catch (e) { return { ok: false, message: String((e && e.message) || e) }; }
}

var UA = {
  windows: ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36", "Win32"],
  mac: ["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36", "MacIntel"],
  linux: ["Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36", "Linux x86_64"],
  other: ["Mozilla/5.0 (PlayStation; PlayStation 5/2.26) AppleWebKit/605.1.15 (KHTML, like Gecko)", ""]
};
var FILE = "file:///x/Lantern/Lantern_Office_Suite.html";
var SERVED = "http://127.0.0.1:8080/";
var STARTER_NAME = "Start Lantern (Windows).bat";
var DL_BUTTON = "Download Start Lantern (Windows).bat";

function resp(status, body) {
  return Promise.resolve({ ok: status < 400, status: status, statusText: "", headers: { get: function () { return "application/json"; } },
    text: function () { return Promise.resolve(body); }, json: function () { return Promise.resolve(JSON.parse(body)); } });
}

// The stand-in for the engine's handle (LLM_LANTERN): every method counted and logged, the engine "webgpu" spec too.
function makeLlm(st) {
  var counts = { check: 0, use: 0, loadFiles: 0, warm: 0, setContext: 0, unload: 0, chat: 0, complete: 0 }, log = [], fns = [];
  var state = { gpu: true, adapter: "Stand-in GPU", error: "", model: "", bytes: 0, chat: true, context: 4096, vision: "", engine: "gpu",
    busy: false, msg: "", mem: null, weights: false, reading: null, list: [] };
  for (var k in (st || {})) state[k] = st[k];
  function rec(name, val) { return function () { counts[name]++; log.push(name); return Promise.resolve(val); }; }
  var llm = {
    ready: true, state: function () { return JSON.parse(JSON.stringify(state)); }, onChange: function (fn) { fns.push(fn); },
    folders: { supported: function () { return false; }, list: function () { return Promise.resolve([]); }, add: function () { return Promise.resolve(0); }, forget: function () { return Promise.resolve(); } },
    check: rec("check", null), use: rec("use"), loadFiles: rec("loadFiles"), contexts: function () { return []; },
    setContext: rec("setContext"), warm: rec("warm"), unload: rec("unload"), chat: rec("chat", "Stand-in chat answer.")
  };
  var spec = { ready: function () { return !!state.model; }, label: function () { return state.model; }, canSee: function () { return false; },
    complete: function () { counts.complete++; log.push("complete"); return Promise.resolve("Stand-in answer."); } };
  return { llm: llm, spec: spec, counts: counts, log: log, state: state, orig: { warm: llm.warm, check: llm.check, unload: llm.unload } };
}
function snap(c) { return JSON.stringify(c); }

// boot({url, os, server: "ready"|"loading"|"none"|"down", llm: "event"|"before"|"none", llmState, js, preset})
function boot(o) {
  o = o || {};
  var url = o.url || FILE, ua = UA[o.os || "windows"];
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 300)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: url, runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, asked = [];
  Object.defineProperty(w.navigator, "userAgent", { get: function () { return ua[0]; }, configurable: true });
  Object.defineProperty(w.navigator, "platform", { get: function () { return ua[1]; }, configurable: true });
  if (o.preset) { try { for (var pk in o.preset) w.localStorage.setItem("lantern." + pk, JSON.stringify(o.preset[pk])); } catch (e) {} }
  w.fetch = function (u) {
    var x = new w.URL(String(u), url);
    asked.push(x.href);
    if (x.host === "127.0.0.1:8080" && /^http/.test(url)) {
      if (x.pathname === "/v1/models") {
        if (o.server === "ready") return resp(200, JSON.stringify({ data: [{ id: "Qwen3.5-9B-Q4_K_M.gguf" }] }));
        if (o.server === "loading") return resp(503, "{}");
        if (o.server === "down") return Promise.reject(new TypeError("Failed to fetch"));
        return resp(404, "{}");
      }
      if (x.pathname === "/props") return o.server === "ready" ? resp(200, "{}") : resp(404, "{}");
    }
    return resp(404, "{}");
  };
  // downloads: the blob and the anchor's file name
  var saved = [];
  w.URL.createObjectURL = function (b) { saved.push({ blob: b }); return "blob:stand-in/" + saved.length; };
  w.URL.revokeObjectURL = function () {};
  w.HTMLAnchorElement.prototype.click = function () { saved.push({ name: this.download || this.getAttribute("download") || "", href: this.getAttribute("href") || "" }); };
  var S = o.llm === "none" ? null : makeLlm(o.llmState);
  var js = o.js || JS;
  if (S && o.llm === "before") {
    // Lantern.llm already there when ENGINE_ONE runs: installed just before its START marker
    w.__oneStarterLlm = function () { w.Lantern.llm = S.llm; if (w.Lantern.ai && w.Lantern.ai.register) w.Lantern.ai.register("webgpu", S.spec); };
    js = js.replace("// MODULE: ENGINE_ONE - START", "window.__oneStarterLlm && window.__oneStarterLlm();\n// MODULE: ENGINE_ONE - START");
  }
  var evalErr = null;
  try { w.eval(js); } catch (e) { evalErr = String((e && e.message) || e); }
  var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
  function announce() {
    if (!S || !w.Lantern) return;
    w.Lantern.llm = S.llm;
    if (w.Lantern.ai && w.Lantern.ai.register) w.Lantern.ai.register("webgpu", S.spec);
    w.dispatchEvent(new w.Event("lantern:llm"));
  }
  if (S && (o.llm === undefined || o.llm === "event")) announce();
  return { w: w, L: w.Lantern, d: w.document, errs: errs, asked: asked, S: S, saved: saved, evalErr: evalErr, announce: announce, close: function () { try { w.close(); } catch (e) {} } };
}
function blobText(w, b) {
  if (!b) return Promise.resolve(null);
  if (typeof b.text === "function") return b.text();
  return new Promise(function (r) { var fr = new w.FileReader(); fr.onload = function () { r(String(fr.result)); }; fr.onerror = function () { r(null); }; fr.readAsText(b); });
}
// the last file the page saved: {name, text}
async function lastSaved(B) {
  var name = null, blob = null, href = null;
  for (var i = B.saved.length - 1; i >= 0; i--) {
    if (name === null && "name" in B.saved[i]) { name = B.saved[i].name; href = B.saved[i].href; }
    if (blob === null && B.saved[i].blob) blob = B.saved[i].blob;
  }
  var text = blob ? await blobText(B.w, blob) : null;
  if (text === null && href && /^data:/.test(href)) text = decodeURIComponent(href.replace(/^data:[^,]*,/, ""));
  return { name: name, text: text, count: B.saved.length };
}
function withoutModule(js, name) {
  var a = js.indexOf("// MODULE: " + name + " - START"), b = js.indexOf("// MODULE: " + name + " - END");
  if (a < 0 || b < 0 || b < a) return null;
  var e = js.indexOf("\n", b);
  return js.slice(0, js.lastIndexOf("\n", a) + 1) + js.slice(e < 0 ? js.length : e + 1);
}
function hasModule(js, name) { return js.indexOf("// MODULE: " + name + " - START") >= 0 && js.indexOf("// MODULE: " + name + " - END") >= 0; }
function lines(t) { return String(t).split("\r\n"); }

// The AI app, mounted; sections by their heading
function mountAi(B) {
  var ws = B.d.createElement("div"); B.d.body.appendChild(ws);
  var r = tryv(function () { B.L.apps.ai.mount(ws); });
  return { ws: ws, err: threw(r) ? r.__threw : null };
}
function sectionByHeading(root, re) {
  var hs = root.querySelectorAll(".la-sec > h3");
  for (var i = 0; i < hs.length; i++) if (re.test(hs[i].textContent)) return hs[i].parentNode;
  return null;
}
function switchSec(root) { return sectionByHeading(root, /^Switch engines/); }
function buttonIn(sec, text) {
  if (!sec) return null;
  var bs = sec.querySelectorAll("button");
  for (var i = 0; i < bs.length; i++) if (bs[i].textContent.replace(/^\s+|\s+$/g, "") === text) return bs[i];
  return null;
}
function buttonTexts(sec) { return sec ? Array.prototype.map.call(sec.querySelectorAll("button"), function (b) { return b.textContent.replace(/^\s+|\s+$/g, ""); }) : null; }
// recording wrappers over Lantern.engineOne.hold and Lantern.starter.download (they call through)
function recorders(B) {
  var L = B.L, rec = { hold: [], download: [] };
  if (L && L.engineOne && typeof L.engineOne.hold === "function") {
    var h0 = L.engineOne.hold;
    L.engineOne.hold = function (on) { rec.hold.push(on); if (B.S) B.S.log.push("hold:" + !!on); return h0.apply(this, arguments); };
  }
  if (L && L.starter && typeof L.starter.download === "function") {
    var d0 = L.starter.download;
    L.starter.download = function (os, e) { rec.download.push([os, e]); if (B.S) B.S.log.push("download:" + os + ":" + e); return d0.apply(this, arguments); };
  }
  return rec;
}
async function click(btn) { if (btn) btn.click(); await sleep(80); }

// ---------------------------------------------------------------------------------------------------------------
async function partA() {
  part = "A";
  var WORDS = ["auto", "builtin", "server"];
  var B = boot({ url: FILE, os: "windows" }), L = B.L;
  await sleep(50);
  ok("boot clean (file page, Windows)", !B.evalErr && B.errs.length === 0, [B.evalErr, B.errs]);
  var S = L && L.starter;
  ok("Lantern.starter exists (module STARTER_TEXT) with engines, os, file, script, download, opened",
    !!S && ["os", "file", "script", "download", "opened"].every(function (k) { return typeof S[k] === "function"; }), S ? Object.keys(S) : "Lantern.starter is missing");
  var eng = tryv(function () { return S.engines; });
  ok("Lantern.starter.engines is exactly [\"auto\", \"builtin\", \"server\"]", safeJson(eng) === "[\"auto\",\"builtin\",\"server\"]", eng);
  ok("file(\"windows\") is \"Start Lantern (Windows).bat\"", tryv(function () { return S.file("windows"); }) === STARTER_NAME, tryv(function () { return S.file("windows"); }));
  ["mac", "linux", "", "plan9"].forEach(function (os) {
    ok("file(\"" + os + "\") is \"\" (the page offers a file on Windows only)", tryv(function () { return S.file(os); }) === "", tryv(function () { return S.file(os); }));
  });
  var texts = {};
  WORDS.forEach(function (w) {
    var t = tryv(function () { return S.script("windows", w); });
    texts[w] = typeof t === "string" ? t : "";
    var name = "script(\"windows\", \"" + w + "\")";
    ok(name + " is a non-empty text", typeof t === "string" && t.length > 200, t);
    t = texts[w];
    ok(name + ": CRLF line ends only (no LF without CR before it, no CR without LF after it)", t.length > 0 && !/[^\r]\n|^\n/.test(t) && !/\r(?!\n)/.test(t),
      (t.match(/[^\r]\n|\r(?!\n)/) || [""])[0]);
    ok(name + ": ASCII only (no character above 0x7F; no smart quotes or dashes)", t.length > 0 && !/[^\x00-\x7f]/.test(t), (t.match(/.{0,30}[^\x00-\x7f].{0,10}/) || [""])[0]);
    var ls = lines(t), setLines = ls.filter(function (l) { return /LANTERN_ENGINE=/i.test(l) && /^\s*set\b/i.test(l); });
    ok(name + ": exactly one line setting LANTERN_ENGINE, written set \"LANTERN_ENGINE=" + w + "\"",
      setLines.length === 1 && setLines[0].replace(/^\s+|\s+$/g, "") === "set \"LANTERN_ENGINE=" + w + "\"", setLines);
    var iSet = ls.findIndex(function (l) { return /^\s*set "LANTERN_ENGINE=/i.test(l); });
    var iCall = ls.findIndex(function (l) { return /\bcall\b/i.test(l) && /kit\\start-lantern\.bat/i.test(l) && /%LANTERN_ENGINE%\s+%\*/.test(l); });
    ok(name + ": a line that calls kit\\start-lantern.bat with %LANTERN_ENGINE% %*, after the set line", iCall >= 0 && iSet >= 0 && iCall > iSet, { set: iSet, call: iCall });
    ok(name + ": it calls the kit's starter only when %~dp0kit\\start-lantern.bat exists (an \"if exist\" naming it)",
      ls.some(function (l) { return /\bif\s+(not\s+)?exist\b/i.test(l) && /kit\\start-lantern\.bat/i.test(l); }) && /%~dp0/.test(t), "");
    ok(name + ": the fallback starts kiwix-serve.exe on --address=127.0.0.1 --port=8081 in its own minimized window (start ... /min)",
      /kiwix-serve\.exe/i.test(t) && /--address=127\.0\.0\.1 --port=8081/.test(t) && ls.some(function (l) { return /^\s*start\b/i.test(l) && /\/min\b/i.test(l); }), "");
    ok(name + ": the fallback opens Lantern_Office_Suite.html?engine=builtin, with &library=local when the library runs",
      /Lantern_Office_Suite\.html/.test(t) && /\?engine=builtin/.test(t) && /&library=local/.test(t), "");
    ok(name + ": in Chrome, else Edge, else the default browser (chrome and msedge both named)", /\bchrome\b/i.test(t) && /\bmsedge\b/i.test(t), "");
    ok(name + ": never says llama or ollama (say \"the kit's AI server\")", t.length > 0 && !/llama|ollama/i.test(t), (t.match(/.{0,30}llama.{0,10}/i) || [""])[0]);
  });
  ok("script(\"windows\", w) differs between the three words (the word is in the text)", texts.auto !== texts.builtin && texts.builtin !== texts.server && texts.auto !== texts.server, "");
  [["windows", "other"], ["windows", ""], ["windows", undefined], ["plan9", "auto"], ["mac", "auto"], ["linux", "auto"], ["", "auto"]].forEach(function (a) {
    var t = tryv(function () { return S.script(a[0], a[1]); });
    ok("script(" + safeJson(a[0]) + ", " + (a[1] === undefined ? "undefined" : safeJson(a[1])) + ") is \"\"", t === "", typeof t === "string" ? t.slice(0, 80) : t);
  });
  // os()
  ok("os() under a Windows user agent (platform Win32) is \"windows\"", tryv(function () { return S.os(); }) === "windows", tryv(function () { return S.os(); }));
  B.close();
  for (var osn in { mac: 1, linux: 1, other: 1 }) {
    var B2 = boot({ url: FILE, os: osn, llm: "none" }), want = osn === "other" ? "" : osn;
    var got = tryv(function () { return B2.L.starter.os(); });
    ok("os() under a " + (osn === "other" ? "PlayStation (no platform)" : osn === "mac" ? "Mac (platform MacIntel)" : "Linux (platform \"Linux x86_64\")") + " user agent is " + JSON.stringify(want), got === want, got);
    B2.close();
  }
  // opened(): the address word, read only; the stored choice is never changed by it
  var cases = [[FILE + "?engine=builtin", "builtin"], [FILE + "?engine=server", "server"], [FILE + "?engine=foo", ""], [FILE, ""],
    [FILE + "?library=local&engine=builtin", "builtin"], [FILE + "?engine=builtin&library=local", "builtin"],
    [SERVED + "?kit=1&model=Qwen3.5-9B-Q4_K_M.gguf&bytes=4004&vbytes=0&t=1&engine=server", "server"]];
  for (var ci = 0; ci < cases.length; ci++) {
    var B3 = boot({ url: cases[ci][0], os: "windows", llm: "none", server: "none" });
    var o3 = tryv(function () { return B3.L.starter.opened(); });
    ok("opened() on " + cases[ci][0].replace("file:///x/Lantern/", "file:///.../") + " is " + JSON.stringify(cases[ci][1]) +
      (/kit=1/.test(cases[ci][0]) ? " (note: AI_SERVER_WAIT tidies a ?kit=1 address with history.replaceState while the script loads, before STARTER_TEXT runs: read the word before that, or keep what it was)" : ""),
      o3 === cases[ci][1], o3);
    if (ci === 1) ok("a file page opened with ?engine=server keeps the stored choice (still \"auto\"): the word is never the choice", B3.L.ai.choice() === "auto", B3.L.ai.choice());
    B3.close();
  }
  var B4 = boot({ url: SERVED + "?kit=1&engine=builtin", os: "windows", llm: "none", server: "ready", preset: { "ai.engine": "server" } });
  await sleep(80);
  ok("a served page opened with &engine=builtin keeps the stored choice \"server\"", B4.L.ai.choice() === "server", B4.L.ai.choice());
  B4.close();
  // download()
  var B5 = boot({ url: FILE, os: "windows", llm: "none" });
  for (var wi = 0; wi < WORDS.length; wi++) {
    B5.saved.length = 0;
    var r = tryv(function () { return B5.L.starter.download("windows", WORDS[wi]); });
    var sv = await lastSaved(B5);
    ok("download(\"windows\", \"" + WORDS[wi] + "\") returns true", r === true, r);
    ok("download(\"windows\", \"" + WORDS[wi] + "\") saves a file named \"Start Lantern (Windows).bat\"", sv.name === STARTER_NAME, sv.name);
    ok("download(\"windows\", \"" + WORDS[wi] + "\") saves script(\"windows\", \"" + WORDS[wi] + "\") (its line set \"LANTERN_ENGINE=" + WORDS[wi] + "\")",
      typeof sv.text === "string" && sv.text === texts[WORDS[wi]] && sv.text.indexOf("set \"LANTERN_ENGINE=" + WORDS[wi] + "\"") >= 0, sv.text && sv.text.slice(0, 200));
  }
  [["mac", "auto"], ["linux", "server"], ["windows", "other"], ["", "auto"]].forEach(function (a) {
    B5.saved.length = 0;
    var r2 = tryv(function () { return B5.L.starter.download(a[0], a[1]); });
    ok("download(" + safeJson(a[0]) + ", " + safeJson(a[1]) + ") returns false and saves nothing", r2 === false && B5.saved.length === 0, { returned: r2, saved: B5.saved.length });
  });
  // Lantern.libraryStarter: the same starter, for ("windows", "auto")
  var LS = B5.L.libraryStarter;
  ok("Lantern.libraryStarter is still there with name, script(), download()", !!LS && typeof LS.script === "function" && typeof LS.download === "function", LS ? Object.keys(LS) : "missing");
  ok("Lantern.libraryStarter.name is \"Start Lantern (Windows).bat\" (no longer \"Start Lantern.bat\")", LS && LS.name === STARTER_NAME, LS && LS.name);
  ok("Lantern.libraryStarter.script() equals Lantern.starter.script(\"windows\", \"auto\")", LS && tryv(function () { return LS.script(); }) === texts.auto && texts.auto.length > 0, "");
  B5.saved.length = 0;
  tryv(function () { return LS.download(); });
  var sv2 = await lastSaved(B5);
  ok("Lantern.libraryStarter.download() saves \"Start Lantern (Windows).bat\" with the auto text", sv2.name === STARTER_NAME && sv2.text === texts.auto && texts.auto.length > 0, sv2.name);
  var P = (B5.L.aiPanels || []).map(function (p) { return p.id + ":" + p.title; });
  ok("LIBRARY_STARTER's AI tile section is gone (no panel id library-starter, no title \"Start the library with Lantern\")",
    !P.some(function (s) { return /^library-starter:/.test(s) || /:Start the library with Lantern/.test(s); }), P);
  B5.close();
  // the page side of LIBRARY_STARTER, unchanged (these pass today; they guard what must not change)
  var HERE = "http://127.0.0.1:8081/";
  var lib = [[FILE + "?library=local", true, "a file page with ?library=local looks for the library at 127.0.0.1:8081"],
    [FILE + "?engine=builtin&library=local", true, "a file page with ?engine=builtin&library=local looks there too"],
    [FILE, false, "a file page with no ?library=local and nothing remembered does not"]];
  for (var li = 0; li < lib.length; li++) {
    var B6 = boot({ url: lib[li][0], os: "windows", llm: "none", server: "none" });
    var ep = tryv(function () { return B6.L.library.defaultEndpoint(); });
    ok("library page side unchanged: " + lib[li][2], (ep === HERE) === lib[li][1], ep);
    if (li === 2) {
      tryv(function () { B6.L.store.set("library.local", true); });
      var ep2 = tryv(function () { return B6.L.library.defaultEndpoint(); });
      ok("library page side unchanged: ...and does once a library has answered there (store library.local)", ep2 === HERE, ep2);
    }
    B6.close();
  }
  // the repository's file (always the real one, whatever the candidate)
  var real = path.join(ROOT, STARTER_NAME), repoText = fs.existsSync(real) ? fs.readFileSync(real).toString("latin1") : null;
  ok("REPOSITORY FILE: \"Start Lantern (Windows).bat\" equals Lantern.starter.script(\"windows\", \"auto\") byte for byte",
    repoText !== null && texts.auto.length > 0 && repoText === texts.auto,
    repoText === null ? "no such file" : { repoBytes: repoText.length, scriptChars: texts.auto.length,
      firstDiffAt: (function () { for (var i = 0; i < Math.max(repoText.length, texts.auto.length); i++) if (repoText[i] !== texts.auto[i]) return i; return -1; })() });
}

// ---------------------------------------------------------------------------------------------------------------
var LLM_METHODS = ["check", "use", "loadFiles", "warm", "setContext"];
function callAll(L) {
  return {
    check: L.llm.check({}), use: L.llm.use("Qwen3.5-0.8B-Q4_K_M.gguf"), loadFiles: L.llm.loadFiles([]),
    warm: L.llm.warm(), setContext: L.llm.setContext(4096)
  };
}
async function fileRun(js) {   // a file page, no server, nothing held: what resolve() gives and what reaches the engine
  var B = boot({ url: FILE, os: "windows", js: js, llmState: { model: "Qwen3.5-0.8B-Q4_K_M.gguf", list: [{ name: "Qwen3.5-0.8B-Q4_K_M.gguf", bytes: 5e8, note: "", fits: true, wps: 40, best: true, runs: true, reader: false }] } });
  await sleep(60);
  var L = B.L, out = { resolve: {}, results: {}, complete: {} };
  ["auto", "webgpu", "server", "device"].forEach(function (c) { L.ai.setChoice(c); out.resolve[c] = L.ai.resolve(); });
  L.ai.setChoice("webgpu");
  var ps = callAll(L);
  for (var k in ps) { var r = await settle(ps[k]); out.results[k] = r.ok; }
  out.results.unload = (await settle(L.llm.unload())).ok;
  var c1 = await settle(L.ai.complete([{ role: "user", content: "hello there" }], {}));
  out.complete.webgpu = c1.ok ? c1.value : "rejected: " + c1.message;
  L.ai.setChoice("auto");
  var c2 = await settle(L.ai.complete([{ role: "user", content: "hello again" }], {}));
  out.complete.auto = c2.ok ? c2.value : "rejected: " + c2.message;
  out.counts = B.S.counts;
  out.errs = B.errs;
  B.close();
  return out;
}
async function partB() {
  part = "B";
  var present = hasModule(JS, "ENGINE_ONE");
  ok("the candidate has the module ENGINE_ONE (its \"// MODULE: ENGINE_ONE - START\" and \"- END\" marker lines)", present, "markers not found");
  // 1. a file page with no server and nothing held: exactly as without the module
  var withM = await fileRun(JS), without = present ? await fileRun(withoutModule(JS, "ENGINE_ONE")) : null;
  ok("file page, no server, nothing held: Lantern.ai.resolve() for auto, webgpu, server, device is the same with and without ENGINE_ONE",
    present && without && safeJson(withM.resolve) === safeJson(without.resolve), { with: withM.resolve, without: without && without.resolve });
  ok("file page, no server, nothing held: check, use, loadFiles, warm, setContext, unload all resolve, as without ENGINE_ONE",
    present && without && safeJson(withM.results) === safeJson(without.results) && LLM_METHODS.concat(["unload"]).every(function (k) { return withM.results[k] === true; }), { with: withM.results, without: without && without.results });
  ok("file page, no server, nothing held: the stand-in's call counts are the same with and without ENGINE_ONE",
    present && without && safeJson(withM.counts) === safeJson(without.counts), { with: withM.counts, without: without && without.counts });
  ok("file page, no server, nothing held: questions answer as without ENGINE_ONE (choice webgpu, then auto)",
    present && without && safeJson(withM.complete) === safeJson(without.complete) && withM.complete.webgpu === "Stand-in answer.", { with: withM.complete, without: without && without.complete });
  ok("file page: no error in the page", withM.errs.length === 0, withM.errs);
  // engineOne itself on that page
  var B = boot({ url: FILE, os: "windows", llmState: { model: "Qwen3.5-0.8B-Q4_K_M.gguf" } });
  await sleep(60);
  var E = B.L.engineOne;
  ok("Lantern.engineOne exists with serverHere, hold, held, why", !!E && ["serverHere", "hold", "held", "why"].every(function (k) { return typeof E[k] === "function"; }), E ? Object.keys(E) : "missing");
  ok("file page, no server: serverHere() is false, held() is false, why() is \"\"",
    tryv(function () { return E.serverHere(); }) === false && tryv(function () { return E.held(); }) === false && tryv(function () { return E.why(); }) === "",
    [tryv(function () { return E.serverHere(); }), tryv(function () { return E.held(); }), tryv(function () { return E.why(); })]);
  // 2. hold(true) on a file page with choice webgpu
  var L = B.L, Sx = B.S;
  L.ai.setChoice("webgpu");
  ok("file page, choice webgpu, a model ready on the stand-in: resolve() is \"webgpu\" before any hold", L.ai.resolve() === "webgpu", L.ai.resolve());
  tryv(function () { E.hold(true); });
  ok("hold(true): held() is true and why() is one non-empty sentence", tryv(function () { return E.held(); }) === true && typeof tryv(function () { return E.why(); }) === "string" && E.why().length > 10,
    [tryv(function () { return E.held(); }), tryv(function () { return E.why(); })]);
  var c0 = Sx.counts.complete, ch0 = Sx.counts.chat;
  var held = await settle(L.ai.complete([{ role: "user", content: "hello there" }], {}));
  var why1 = tryv(function () { return E.why(); });
  ok("hold(true): Lantern.ai.complete rejects with why() as its message", !held.ok && typeof why1 === "string" && why1.length > 0 && held.message === why1, [held, why1]);
  ok("hold(true): the stand-in engine's complete and Lantern.llm.chat are never called", Sx.counts.complete === c0 && Sx.counts.chat === ch0, Sx.counts);
  var before = snap(Sx.counts), rs = callAll(L), refused = {};
  for (var k in rs) { var rr = await settle(rs[k]); refused[k] = rr.ok ? "resolved" : rr.message; }
  ok("hold(true): check, use, loadFiles, warm, setContext each reject with why() and the engine is not called",
    LLM_METHODS.every(function (m) { return refused[m] === why1; }) && snap(Sx.counts) === before, { refused: refused, counts: Sx.counts });
  var u = await settle(L.llm.unload());
  ok("hold(true): unload is never blocked (called through once)", !!E && u.ok && Sx.counts.unload === 1, [u, Sx.counts.unload]);
  tryv(function () { E.hold(false); });
  var freed = await settle(L.ai.complete([{ role: "user", content: "hello again" }], {}));
  ok("hold(false): held() false, why() \"\", and a question answers through the engine again",
    tryv(function () { return E.held(); }) === false && tryv(function () { return E.why(); }) === "" && freed.ok && Sx.counts.complete === c0 + 1, [freed, Sx.counts.complete, tryv(function () { return E.why(); })]);
  var w2 = await settle(L.llm.warm());
  ok("hold(false): warm reaches the engine again", w2.ok && Sx.counts.warm === 1, [w2, Sx.counts.warm]);
  ok("the hold does not change the stored choice (ai.engine still \"webgpu\")", !!E && L.ai.choice() === "webgpu", L.ai.choice());
  ok("no error in the file page", B.errs.length === 0, B.errs);
  B.close();
  // 3. a page the kit's server serves (answering, and loading)
  var states = ["ready", "loading"];
  for (var si = 0; si < states.length; si++) {
    var st = states[si];
    var B2 = boot({ url: SERVED, os: "windows", server: st, llmState: { model: "Qwen3.5-0.8B-Q4_K_M.gguf" } });
    await sleep(120);
    var L2 = B2.L, E2 = L2.engineOne, S2 = B2.S;
    ok("served page, server " + st + ": Lantern.ai.server is sameOrigin with state " + st + " (the stand-in fetch worked)", L2.ai.server.sameOrigin === true && L2.ai.server.state === st, L2.ai.server);
    ok("served page, server " + st + ": serverHere() is true", !!E2 && tryv(function () { return E2.serverHere(); }) === true, E2 && tryv(function () { return E2.serverHere(); }));
    L2.ai.setChoice("webgpu");
    ok("served page, server " + st + ": stored choice \"webgpu\" resolves to \"server\"", L2.ai.resolve() === "server", L2.ai.resolve());
    L2.ai.setChoice("auto");
    ok("served page, server " + st + ": choice \"auto\" resolves to \"server\" (as today)", L2.ai.resolve() === "server", L2.ai.resolve());
    L2.ai.setChoice("webgpu");
    var why2 = tryv(function () { return E2.why(); });
    ok("served page, server " + st + ": why() is one non-empty sentence", typeof why2 === "string" && why2.length > 10, why2);
    var b4 = snap(S2.counts), ps2 = callAll(L2), res2 = {};
    for (var k2 in ps2) { var r2 = await settle(ps2[k2]); res2[k2] = r2.ok ? "resolved" : r2.message; }
    ok("served page, server " + st + ": check, use, loadFiles, warm, setContext each reject with why()", LLM_METHODS.every(function (m) { return res2[m] === why2 && typeof why2 === "string" && why2.length > 0; }), res2);
    ok("served page, server " + st + ": ...and the stand-in's check/use/loadFiles/warm/setContext are never called", snap(S2.counts) === b4, S2.counts);
    var u2 = await settle(L2.llm.unload());
    ok("served page, server " + st + ": unload is called through", u2.ok && S2.counts.unload === 1, [u2, S2.counts.unload]);
    if (si === 0) {
      var warm1 = L2.llm.warm;
      B2.w.dispatchEvent(new B2.w.Event("lantern:llm"));
      ok("each method is wrapped once: Lantern.llm.warm is wrapped, and a second lantern:llm event leaves it as it was", warm1 !== S2.orig.warm && L2.llm.warm === warm1,
        warm1 === S2.orig.warm ? "Lantern.llm.warm is not wrapped at all" : "re-wrapped by the second event");
    }
    ok("served page, server " + st + ": no error in the page", B2.errs.length === 0, B2.errs);
    B2.close();
  }
  // Lantern.llm already there before ENGINE_ONE runs (no event)
  if (present) {
    var B3 = boot({ url: SERVED, os: "windows", server: "ready", llm: "before", llmState: { model: "Qwen3.5-0.8B-Q4_K_M.gguf" } });
    await sleep(120);
    var w3 = await settle(B3.L.llm.warm());
    ok("Lantern.llm already there when ENGINE_ONE runs (no lantern:llm event): served page, warm rejects and the engine is not called",
      !w3.ok && B3.S.counts.warm === 0, [w3, B3.S.counts.warm]);
    B3.close();
  } else ok("Lantern.llm already there when ENGINE_ONE runs: not tried, ENGINE_ONE is missing", false);
  // 4. right states: an address with no Lantern server (the website; a server that is down) refuses nothing
  var others = [["none", "https://adamweldon.github.io/Lantern_Office_Suite/", "the website (no /v1/models)"], ["down", SERVED, "an address whose server does not answer"]];
  for (var oi = 0; oi < others.length; oi++) {
    var B4 = boot({ url: others[oi][1], os: "windows", server: others[oi][0], llmState: { model: "Qwen3.5-0.8B-Q4_K_M.gguf" } });
    await sleep(120);
    var E4 = B4.L.engineOne;
    ok(others[oi][2] + ": serverHere() is false and why() is \"\"", !!E4 && tryv(function () { return E4.serverHere(); }) === false && tryv(function () { return E4.why(); }) === "",
      E4 && [tryv(function () { return E4.serverHere(); }), tryv(function () { return E4.why(); })]);
    B4.L.ai.setChoice("webgpu");
    ok(others[oi][2] + ": choice webgpu resolves to \"webgpu\" (as today)", B4.L.ai.resolve() === "webgpu", B4.L.ai.resolve());
    var ps4 = callAll(B4.L), all4 = true;
    for (var k4 in ps4) { if (!(await settle(ps4[k4])).ok) all4 = false; }
    ok(others[oi][2] + ": nothing refused, every call reaches the engine once", all4 && LLM_METHODS.every(function (m) { return B4.S.counts[m] === 1; }), B4.S.counts);
    B4.close();
  }
}

// ---------------------------------------------------------------------------------------------------------------
var FITS = [{ name: "Qwen3.5-0.8B-Q4_K_M.gguf", bytes: 5.3e8, note: "fits", fits: true, wps: 40, best: true, runs: true, reader: false }];
var NOFIT = [{ name: "Qwen3.5-35B-A3B-UD-IQ4_XS.gguf", bytes: 1.8e10, note: "too big for this GPU", fits: false, wps: 0, best: false, runs: true, reader: false },
  { name: "Qwen3.5-9B-Q4_K_M.gguf", bytes: 5.6e9, note: "too big for this GPU", fits: false, wps: 0, best: false, runs: true, reader: false }];
async function partC() {
  part = "C";
  // the entry itself
  var B = boot({ url: FILE, os: "windows", llmState: { model: "Qwen3.5-0.8B-Q4_K_M.gguf", list: FITS, weights: true } });
  await sleep(60);
  var ent = (B.L.aiPanels || []).filter(function (p) { return p.id === "engine-switch"; });
  ok("Lantern.aiPanels has one entry id \"engine-switch\" with order 6 and a title starting \"Switch engines\"",
    ent.length === 1 && ent[0].order === 6 && /^Switch engines/.test(ent[0].title || ""), ent.map(function (p) { return { order: p.order, title: p.title }; }));
  ok("no AI tile section titled \"Start the library with Lantern\"", !(B.L.aiPanels || []).some(function (p) { return /^Start the library with Lantern/.test(p.title || ""); }),
    (B.L.aiPanels || []).map(function (p) { return p.title; }));
  var rec = recorders(B), m = mountAi(B), sec = switchSec(m.ws);
  ok("the AI app mounts and shows a section whose h3 starts \"Switch engines\"", !m.err && !!sec, m.err || "no such h3");
  var secs = Array.prototype.map.call(m.ws.querySelectorAll(".la-sec > h3"), function (h) { return h.textContent; });
  ok("...right after the built-in engine's section (the built-in section still first)", secs.length > 1 && /^Built-in engine/.test(secs[0]) && /^Switch engines/.test(secs[1]), secs);
  ok("...whose section did not fail (\"This section failed\")", !!sec && !/This section failed/.test(sec.textContent), sec && sec.textContent.slice(0, 300));
  var bt = buttonTexts(sec) || [];
  ok("buttons \"Use the built-in engine\" and \"Use the kit's server\", word for word",
    bt.indexOf("Use the built-in engine") >= 0 && bt.indexOf("Use the kit's server") >= 0, bt);
  ok("file page, a model that fits, no click: no download offered yet", !!sec && !buttonIn(sec, DL_BUTTON), sec ? bt : "no section");
  // to the server: hold(true), then unload, then the offer
  B.S.log.length = 0;
  var un0 = B.S.counts.unload;
  await click(buttonIn(sec, "Use the kit's server"));
  sec = switchSec(m.ws);
  var lg = B.S.log.slice(), iHold = lg.indexOf("hold:true"), iUn = lg.indexOf("unload");
  ok("\"Use the kit's server\" calls Lantern.engineOne.hold(true) BEFORE Lantern.llm.unload()", iHold >= 0 && iUn >= 0 && iHold < iUn, lg);
  ok("...and unload exactly once", B.S.counts.unload - un0 === 1, B.S.counts.unload - un0);
  var dl = buttonIn(sec, DL_BUTTON);
  ok("...then a button \"Download Start Lantern (Windows).bat\" appears (Windows)", !!dl, buttonTexts(sec));
  ok("...and the steps say to close this tab", !!sec && /close this tab/i.test(sec.textContent), sec && sec.textContent.slice(0, 600));
  B.saved.length = 0; rec.download.length = 0;
  await click(dl);
  ok("the download button calls Lantern.starter.download(\"windows\", \"server\")", rec.download.length === 1 && rec.download[0][0] === "windows" && rec.download[0][1] === "server", rec.download);
  var realServer = tryv(function () { return B.L.starter.script("windows", "server"); });
  if (typeof realServer === "string" && realServer.length > 0) {
    var sv = await lastSaved(B);
    ok("...and the file saved is \"Start Lantern (Windows).bat\" holding set \"LANTERN_ENGINE=server\"", sv.name === STARTER_NAME && typeof sv.text === "string" && sv.text.indexOf("set \"LANTERN_ENGINE=server\"") >= 0, sv.name);
  } else console.log("(C: Lantern.starter is a stub here, so the saved file's text is left to part A)");
  ok("no error in the page (file page, to the server)", B.errs.length === 0, B.errs);
  B.close();

  // served page: to the built-in engine is an offer only
  var B2 = boot({ url: SERVED, os: "windows", server: "ready" });
  await sleep(150);
  var rec2 = recorders(B2), m2 = mountAi(B2), sec2 = switchSec(m2.ws), c2 = snap(B2.S.counts), b2 = buttonIn(sec2, "Use the built-in engine");
  await click(b2);
  sec2 = switchSec(m2.ws);
  ok("served page: \"Use the built-in engine\" (there and clicked) makes no call to the stand-in engine", !!b2 && snap(B2.S.counts) === c2, b2 ? B2.S.counts : "no such button");
  var dl2 = buttonIn(sec2, DL_BUTTON);
  ok("served page: ...and offers the starter (button \"Download Start Lantern (Windows).bat\")", !!dl2, buttonTexts(sec2));
  await click(dl2);
  ok("served page: ...whose download is Lantern.starter.download(\"windows\", \"builtin\")", rec2.download.length === 1 && rec2.download[0][1] === "builtin" && rec2.download[0][0] === "windows", rec2.download);
  ok("served page: the stored choice is not changed by the offer", !!b2 && B2.L.ai.choice() === "auto", b2 ? B2.L.ai.choice() : "no such button");
  ok("no error in the page (served page)", B2.errs.length === 0, B2.errs);
  B2.close();

  // file page, no server: to the built-in engine sets the choice, no offer
  var B3 = boot({ url: FILE, os: "windows", llmState: { model: "Qwen3.5-0.8B-Q4_K_M.gguf", list: FITS } });
  await sleep(60);
  var rec3 = recorders(B3), m3 = mountAi(B3), sec3 = switchSec(m3.ws);
  await click(buttonIn(sec3, "Use the built-in engine"));
  sec3 = switchSec(m3.ws);
  ok("file page, no server: \"Use the built-in engine\" sets the stored choice to \"webgpu\"", B3.L.ai.choice() === "webgpu", B3.L.ai.choice());
  ok("file page, no server: ...calls Lantern.engineOne.hold(false)", rec3.hold.length >= 1 && rec3.hold[rec3.hold.length - 1] === false, rec3.hold);
  ok("file page, no server: ...and shows no download and saves nothing", !!sec3 && !buttonIn(sec3, DL_BUTTON) && rec3.download.length === 0 && B3.saved.length === 0, buttonTexts(sec3));
  B3.close();

  // a Mac: steps in words, no download
  var B4 = boot({ url: FILE, os: "mac", llmState: { model: "Qwen3.5-0.8B-Q4_K_M.gguf", list: FITS, weights: true } });
  await sleep(60);
  var rec4 = recorders(B4), m4 = mountAi(B4), sec4 = switchSec(m4.ws);
  B4.S.log.length = 0;
  await click(buttonIn(sec4, "Use the kit's server"));
  sec4 = switchSec(m4.ws);
  ok("Mac: \"Use the kit's server\" holds then unloads, as on Windows", B4.S.log.indexOf("hold:true") >= 0 && B4.S.log.indexOf("hold:true") < B4.S.log.indexOf("unload"), B4.S.log);
  ok("Mac: no download button, nothing saved", !!sec4 && !buttonIn(sec4, DL_BUTTON) && B4.saved.length === 0 && rec4.download.length === 0, buttonTexts(sec4));
  ok("Mac: the steps in words, with \"close this tab\"", !!sec4 && /close this tab/i.test(sec4.textContent), sec4 && sec4.textContent.slice(0, 600));
  B4.close();

  // said with no click: models found and none fits; no WebGPU
  var nofit = [["models found and none fits", { model: "", list: NOFIT }], ["no WebGPU", { gpu: false, model: "", list: [], error: "no adapter" }]];
  for (var ni = 0; ni < nofit.length; ni++) {
    var B5 = boot({ url: FILE, os: "windows", llmState: nofit[ni][1] });
    await sleep(60);
    var rec5 = recorders(B5), m5 = mountAi(B5), sec5 = switchSec(m5.ws), dl5 = buttonIn(sec5, DL_BUTTON);
    ok("file page, " + nofit[ni][0] + ": with no click the section offers the starter (button \"Download Start Lantern (Windows).bat\")", !!dl5, buttonTexts(sec5));
    await click(dl5);
    ok("file page, " + nofit[ni][0] + ": ...for the kit's server (download(\"windows\", \"server\"))", rec5.download.length === 1 && rec5.download[0][1] === "server", rec5.download);
    ok("file page, " + nofit[ni][0] + ": ...and no engine call was made by the section", !!sec5 && B5.S.counts.unload === 0 && B5.S.counts.check === 0 && B5.S.counts.warm === 0, B5.S.counts);
    B5.close();
  }

  // every hook missing: the section renders, nothing throws
  var B6 = boot({ url: FILE, os: "windows", llm: "none" });
  await sleep(60);
  delete B6.L.starter; delete B6.L.engineOne; delete B6.L.llm;
  var m6 = mountAi(B6), sec6 = switchSec(m6.ws);
  ok("with Lantern.starter, Lantern.engineOne and Lantern.llm missing: the section renders, not \"This section failed\"",
    !m6.err && !!sec6 && !/This section failed/.test(sec6.textContent), m6.err || (sec6 ? sec6.textContent.slice(0, 300) : "no section"));
  var b6a = buttonIn(sec6, "Use the kit's server");
  await click(b6a);
  var b6b = buttonIn(switchSec(m6.ws), "Use the built-in engine");
  await click(b6b);
  ok("...and its two buttons, there and clicked, throw nothing", !!b6a && !!b6b && B6.errs.length === 0, b6a && b6b ? B6.errs : "buttons missing");
  B6.close();
}

// ---------------------------------------------------------------------------------------------------------------
function plain(html) { return String(html).replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"); }
async function partD() {
  part = "D";
  var B = boot({ url: FILE, os: "windows" });
  await sleep(60);
  var srv = (B.L.aiPanels || []).filter(function (p) { return p.id === "server"; })[0], box = B.d.createElement("div");
  B.d.body.appendChild(box);
  var r = srv ? tryv(function () { srv.render(box); }) : { __threw: "no AI panel id server" };
  var hint = Array.prototype.map.call(box.querySelectorAll("p"), function (p) { return p.textContent; }).filter(function (t) { return /laptop kit|Start Lantern|start-lantern/i.test(t); }).join(" | ");
  ok("AI_PANEL_SERVER renders", !threw(r), r);
  ok("AI_PANEL_SERVER's hint names \"Start Lantern\"", /Start Lantern/.test(hint), hint);
  ok("AI_PANEL_SERVER's hint names the AI tile's \"Switch engines\" section", /Switch engines/.test(hint), hint);
  var g = tryv(function () { return B.L.guide.get("ai"); }), sec = g && g.sections ? g.sections.filter(function (s) { return s[0] === "On a laptop (USB kit)"; })[0] : null;
  var t = sec ? plain(sec[1]) : "";
  ok("GUIDE_AI_SETUP still has the paragraph \"On a laptop (USB kit)\"", !!sec, g && g.sections ? g.sections.map(function (s) { return s[0]; }) : g);
  ok("the guide's \"On a laptop (USB kit)\" names \"Start Lantern\"", /Start Lantern/.test(t), t.slice(0, 300));
  ok("the guide's \"On a laptop (USB kit)\" names the AI tile's \"Switch engines\" section", /Switch engines/.test(t), t.slice(0, 300));
  ok("the guide's \"On a laptop (USB kit)\" names the words auto, builtin and server", /\bauto\b/.test(t) && /\bbuiltin\b/.test(t) && /\bserver\b/.test(t), t.slice(0, 300));
  ok("the guide still gives start-lantern's own words for those who type them (9b, share)", /\b9b\b/.test(t) && /\bshare\b/.test(t), t.slice(0, 300));
  B.close();
}

(async function () {
  var ran = [];
  try {
    if (PARTS.indexOf("A") >= 0) { await partA(); ran.push("A"); }
    if (PARTS.indexOf("B") >= 0) { await partB(); ran.push("B"); }
    if (PARTS.indexOf("C") >= 0) { await partC(); ran.push("C"); }
    if (PARTS.indexOf("D") >= 0) { await partD(); ran.push("D"); }
  } catch (e) {
    fails++; console.log("FAIL [" + part + "] the test itself stopped: " + (e && e.stack ? e.stack.split("\n").slice(0, 4).join(" / ") : e));
  }
  console.log("Parts run: " + ran.join(" ") + " (" + passes + " passed, " + fails + " failed; " + path.relative(ROOT, SRC) + ")");
  console.log(fails ? fails + " ONE STARTER CHECK(S) FAILED" : "ALL ONE STARTER CHECKS PASS");
  process.exit(fails ? 1 : 0);
})();
