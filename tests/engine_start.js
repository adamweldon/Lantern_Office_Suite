// engine_start.js -- (1.24.52, order m1) the model the starter chose is loaded at start, or one tap away.
// Adam, 2026-12-09, on 1.24.51: "Start Lantern (Windows).bat" chose the built-in engine and opened Chrome on
// the file page, "but I had to go into the AI tile and load the AI by clicking check and load the best".
// The page is run in Chromium (WebGPU on a software GPU, foreman.config.json's args) with a stand-in for the
// File System Access API (a models folder holding the foreman probe's tiny model twice, as tiny-a.gguf and
// tiny-b.gguf; its read permission "granted" or "prompt"; requestPermission and showDirectoryPicker work only
// with a user gesture, as in Chrome) and for the folder rows SYS_FOLDERS keeps in IndexedDB
// ("llm-workbench" / "folders"), and a saved GPU memory measurement (so no memory probe runs on the software GPU).
//   granted: ?engine=builtin&model=tiny-b.gguf -> tiny-b.gguf is loaded and read with nobody clicking;
//   tap:     the permission not given -> at once a card #lantern-ai-start with the button
//            "Load the AI: tiny-b.gguf (the starter chose it)", nothing asked or loaded without a gesture;
//            one click on it loads tiny-b.gguf and the card goes;
//   folder:  no folder remembered -> the same button; one click opens the folder picker, the folder is
//            remembered and tiny-b.gguf loaded;
//   server:  ?engine=server, a folder remembered -> no card, nothing asked, nothing loaded (as before);
//   unsafe:  ?engine=builtin&model=<b>x</b>.gguf, permission not given -> the button
//            "Load the AI (the best model for this computer)"; the name is never shown as markup.
// Lantern.llm.startup() -> { state, asked, why } is checked in each. About 2 to 3 minutes here.
// Usage: node tests/engine_start.js [page.html]   SKIP (and pass) only where there is no Playwright.
"use strict";
var fs = require("fs"), path = require("path"), cp = require("child_process"), url = require("url");
var ROOT = path.join(__dirname, "..");
var PAGE = path.resolve(process.argv[2] || path.join(ROOT, "Lantern_Office_Suite.html"));
function getPlaywright() {
  var roots = [path.join(ROOT, "node_modules")];
  try { roots.push(cp.execSync("npm root -g", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim()); } catch (e) {}
  for (var i = 0; i < roots.length; i++) { try { return require(path.join(roots[i], "playwright")); } catch (e) {} }
  try { return require("playwright"); } catch (e) { return null; }
}
var pw = getPlaywright();
if (!pw) { console.log("SKIP  no Playwright on this machine: the page was not run"); console.log("ALL ENGINE START CHECKS PASS (skipped)"); process.exit(0); }
var cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "foreman.config.json"), "utf8"));
var TINY = (/const TINY_B64 = '([^']*)'/.exec(fs.readFileSync(path.join(ROOT, "foreman.probe.js"), "utf8")) || [])[1];
if (!TINY) { console.log("FAIL  the probe's tiny model was not found in foreman.probe.js"); console.log("1 ENGINE START CHECK(S) FAILED"); process.exit(1); }

// the stand-in: c = { perm: "granted" | "prompt", folder: true | false }
function standIn(c) {
  var log = window.__fsLog = { query: 0, request: [], pick: [] };
  var b64 = window.__tinyB64, bytes = null;
  var tiny = function () { if (!bytes) { var s = atob(b64); bytes = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i); } return bytes; };
  var gesture = function () { return !!(navigator.userActivation && navigator.userActivation.isActive); };
  function folder(perm) {
    return { kind: "directory", name: "models", perm: perm,
      queryPermission: function () { log.query++; return Promise.resolve(this.perm); },
      requestPermission: function () { var g = gesture(); log.request.push(g); if (g) this.perm = "granted"; return Promise.resolve(this.perm); },
      values: async function* () { for (var n of ["tiny-a.gguf", "tiny-b.gguf"]) yield { kind: "file", name: n, getFile: function (nm) { return function () { return Promise.resolve(new File([tiny()], nm)); }; }(n) }; },
      isSameEntry: function (o) { return Promise.resolve(o === this); } };
  }
  var rows = c.folder ? [{ id: 1, name: "models", handle: folder(c.perm) }] : [];
  window.__fsRows = rows;
  window.showDirectoryPicker = function () {
    var g = gesture(); log.pick.push(g);
    if (!g) return Promise.reject(new DOMException("Must be handling a user gesture to show a file picker.", "SecurityError"));
    return Promise.resolve(folder("granted"));
  };
  var mine = function (st) { try { return st.name === "folders" && st.transaction.db.name === "llm-workbench"; } catch (e) { return false; } };
  var ga = IDBObjectStore.prototype.getAll, add = IDBObjectStore.prototype.add, clr = IDBObjectStore.prototype.clear;
  IDBObjectStore.prototype.getAll = function () { var rq = ga.apply(this, arguments); if (mine(this)) Object.defineProperty(rq, "result", { get: function () { return rows.slice(); } }); return rq; };
  IDBObjectStore.prototype.add = function (v) { if (mine(this)) { rows.push({ id: rows.length + 1, name: v.name, handle: v.handle }); return add.call(this, { name: v.name }); } return add.apply(this, arguments); };
  IDBObjectStore.prototype.clear = function () { if (mine(this)) rows.length = 0; return clr.apply(this, arguments); };
  // a saved GPU memory measurement for this adapter: 8 GB at full speed, so the start check runs no probe here
  var name = "";
  var rd = GPUAdapter.prototype.requestDevice;
  GPUAdapter.prototype.requestDevice = function () { var i = this.info || {}; name = [i.vendor, i.architecture, i.description].filter(Boolean).join(" · ") || "GPU"; return rd.apply(this, arguments); };
  var gi = Storage.prototype.getItem;
  Storage.prototype.getItem = function (k) {
    if (k === "llm-workbench.gpu-memory.v2" && name) return JSON.stringify({ usable: 8 * 1073741824, readGBs: 100, stop: "reached", reached: true, target: 4 * 1073741824, adapter: name, at: Date.now() });
    return gi.apply(this, arguments);
  };
}

var fails = 0;
function ok(name, cond, info) {
  if (cond) console.log("PASS  " + name);
  else { fails++; console.log("FAIL  " + name + (info === undefined ? "" : "  -- got: " + JSON.stringify(info).slice(0, 600))); }
}
var LOOK = "(" + function () {
  var M = window.Lantern && window.Lantern.llm, card = document.getElementById("lantern-ai-start"), s = M && M.state ? M.state() : {};
  var vis = !!card && !!(card.offsetWidth || card.offsetHeight || card.getClientRects().length);
  var su = null; try { su = M && typeof M.startup === "function" ? M.startup() : "absent"; } catch (e) { su = "threw: " + e.message; }
  return { model: s.model || "", weights: !!s.weights, busy: !!s.busy, card: vis, buttons: card ? [].slice.call(card.querySelectorAll("button")).map(function (b) { return b.textContent.trim(); }) : [],
    markup: card ? card.querySelectorAll("b").length : 0, startup: su, fs: window.__fsLog, rows: (window.__fsRows || []).length };
} + ")()";

async function open(browser, c, qs) {
  var ctx = await browser.newContext(), page = await ctx.newPage(), errs = [];
  page.on("pageerror", function (e) { errs.push(String(e.message).slice(0, 160)); });
  await page.addInitScript("window.__tinyB64 = " + JSON.stringify(TINY) + ";");
  await page.addInitScript("(" + standIn.toString() + ")(" + JSON.stringify(c) + ");");
  var t = Date.now();
  await page.goto(url.pathToFileURL(PAGE).href + qs, { waitUntil: "load", timeout: 120000 });
  await page.waitForFunction(function () { return !!(window.Lantern && window.Lantern.llm && window.Lantern.ai && window.Lantern.ai.engines.webgpu); }, null, { timeout: 120000 });
  return { ctx: ctx, page: page, errs: errs, t: t };
}
async function until(page, fn, ms) {
  try { await page.waitForFunction(fn, null, { timeout: ms, polling: 250 }); return true; } catch (e) { return false; }
}
var loadedB = "(() => { const s = window.Lantern.llm.state(); return s.model === 'tiny-b.gguf' && s.weights === true && !s.busy; })()";

(async function () {
  var t0 = Date.now(), browser = await pw.chromium.launch({ args: (cfg.smoke && cfg.smoke.args) || [] });
  try {
    var o, r, btn;
    // granted
    o = await open(browser, { perm: "granted", folder: true }, "?engine=builtin&model=tiny-b.gguf");
    await until(o.page, loadedB, 40000);
    r = await o.page.evaluate(LOOK);
    ok("granted: the starter's model is loaded and read with nobody clicking", r.model === "tiny-b.gguf" && r.weights, r);
    ok("granted: startup() says loaded, the model asked for named", r.startup && r.startup.state === "loaded" && r.startup.asked === "tiny-b.gguf", r.startup);
    ok("granted: no start card is left showing", !r.card, r.buttons);
    ok("granted: no permission asked, no picker opened", r.fs.request.length === 0 && r.fs.pick.length === 0, r.fs);
    await o.ctx.close();
    // tap
    o = await open(browser, { perm: "prompt", folder: true }, "?engine=builtin&model=tiny-b.gguf");
    var shown = await until(o.page, "!!document.getElementById('lantern-ai-start')", 8000);
    await o.page.waitForTimeout(1500);
    r = await o.page.evaluate(LOOK);
    ok("tap: the start card is shown at once (within 8 s of the engine's handle)", shown && r.card, r);
    ok("tap: its button is \"Load the AI: tiny-b.gguf (the starter chose it)\"", r.buttons.indexOf("Load the AI: tiny-b.gguf (the starter chose it)") >= 0, r.buttons);
    ok("tap: nothing loaded and nothing asked before the tap", r.model === "" && r.fs.request.filter(function (g) { return !g; }).length === 0 && r.fs.pick.length === 0, r);
    ok("tap: startup() says tap, the model asked for named", r.startup && r.startup.state === "tap" && r.startup.asked === "tiny-b.gguf" && typeof r.startup.why === "string" && r.startup.why.length > 0, r.startup);
    btn = o.page.locator("#lantern-ai-start button", { hasText: "Load the AI: tiny-b.gguf" });
    if (await btn.count()) await btn.first().click();
    await until(o.page, loadedB, 40000);
    await until(o.page, "!document.getElementById('lantern-ai-start') || !document.getElementById('lantern-ai-start').getClientRects().length", 5000);
    r = await o.page.evaluate(LOOK);
    ok("tap: one click loads tiny-b.gguf, its permission asked in the click", r.model === "tiny-b.gguf" && r.weights && r.fs.request.length >= 1 && r.fs.request[0] === true, r);
    ok("tap: the card goes once it is loaded", !r.card, r.buttons);
    await o.ctx.close();
    // folder
    o = await open(browser, { perm: "granted", folder: false }, "?engine=builtin&model=tiny-b.gguf");
    shown = await until(o.page, "!!document.getElementById('lantern-ai-start')", 8000);
    r = await o.page.evaluate(LOOK);
    ok("folder: the start card is shown with the same button", shown && r.buttons.indexOf("Load the AI: tiny-b.gguf (the starter chose it)") >= 0, r);
    ok("folder: startup() says folder, no picker opened without a tap", r.startup && r.startup.state === "folder" && r.fs.pick.length === 0, r);
    btn = o.page.locator("#lantern-ai-start button", { hasText: "Load the AI: tiny-b.gguf" });
    if (await btn.count()) await btn.first().click();
    await until(o.page, loadedB, 40000);
    r = await o.page.evaluate(LOOK);
    ok("folder: one click opens the picker, remembers the folder and loads tiny-b.gguf", r.fs.pick.length === 1 && r.fs.pick[0] === true && r.rows === 1 && r.model === "tiny-b.gguf" && r.weights, r);
    await o.ctx.close();
    // server
    o = await open(browser, { perm: "prompt", folder: true }, "?engine=server");
    await o.page.waitForTimeout(6000);
    r = await o.page.evaluate(LOOK);
    ok("server: no start card, nothing asked, nothing loaded", !r.card && r.model === "" && r.fs.request.length === 0 && r.fs.pick.length === 0, r);
    ok("server: startup() says off", r.startup && r.startup.state === "off", r.startup);
    await o.ctx.close();
    // unsafe
    o = await open(browser, { perm: "prompt", folder: true }, "?engine=builtin&model=%3Cb%3Ex%3C%2Fb%3E.gguf");
    shown = await until(o.page, "!!document.getElementById('lantern-ai-start')", 8000);
    r = await o.page.evaluate(LOOK);
    ok("unsafe name: the card offers the best model instead, no markup from the address", shown && r.buttons.indexOf("Load the AI (the best model for this computer)") >= 0 && r.markup === 0 && r.startup && r.startup.asked === "", r);
    await o.ctx.close();
  } catch (e) {
    ok("the run finished", false, String((e && e.stack) || e).slice(0, 500));
  } finally { await browser.close(); }
  console.log("ran in " + Math.round((Date.now() - t0) / 1000) + " s");
  if (fails) { console.log(fails + " ENGINE START CHECK(S) FAILED"); process.exit(1); }
  console.log("ALL ENGINE START CHECKS PASS");
})();
