// review2_lessons_1268.js -- the second reviewer's own inputs for LESSON_NOTES, LESSON_SAVED, LESSON_PACK and the hook in
// CARDS, replayed from tests/fixtures/review2_1268_lessons/inputs.json. A row is a list of steps on one or more windows
// that share one storage (events are held until "hear" when the row says hold, else heard at once), then what must be true.
// Usage: node tests/review2_lessons_1268.js [lantern.inner.html] [--print]   (--print: a line for every row, with what was seen)
"use strict";
var fs = require("fs"), path = require("path"), J = require("jsdom");
var FIX = path.join(__dirname, "fixtures", "review2_1268_lessons");
var args = process.argv.slice(2).filter(function (a) { return a.indexOf("--") !== 0; });
var PRINT = process.argv.indexOf("--print") >= 0, ONLY = (process.argv.filter(function (a) { return a.indexOf("--only=") === 0; })[0] || "").slice(7);
var FILE = args[0] || process.env.LANTERN_INNER || path.join(__dirname, "..", "src", "lantern.inner.html");
var html = fs.readFileSync(FILE, "utf8"), js = html.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var I = JSON.parse(fs.readFileSync(path.join(FIX, "inputs.json"), "utf8"));
var KNOWN = fs.existsSync(path.join(FIX, "known.json")) ? JSON.parse(fs.readFileSync(path.join(FIX, "known.json"), "utf8")) : {};
var KEY = "lantern.study.lessons";
var script = new (require("vm").Script)(js, { filename: "lantern.js" });

// ---- one storage, many windows --------------------------------------------------------------------------------
function Disk(o) { this.m = new Map(); this.wins = []; this.q = []; this.hold = !!o.hold; this.quota = Infinity; this.mode = ""; }
Disk.prototype.used = function () { var n = 0; this.m.forEach(function (v, k) { n += k.length + v.length; }); return n; };
Disk.prototype.set = function (from, k, v) {
  k = String(k); v = String(v);
  if (this.mode === "refuse" || this.mode === "readonly") { var r = new Error("refused"); r.name = "SecurityError"; throw r; }
  var old = this.m.has(k) ? this.m.get(k) : null;
  if (v.length > (old || "").length && this.used() - (old === null ? 0 : k.length + old.length) + k.length + v.length > this.quota) { var e = new Error("full"); e.name = "QuotaExceededError"; throw e; }
  if (old === v) return;
  this.m.set(k, v); this.tell(from, k, old, v);
};
Disk.prototype.del = function (from, k) { k = String(k); if (this.mode === "refuse") throw new Error("refused"); if (!this.m.has(k)) return; var old = this.m.get(k); this.m.delete(k); this.tell(from, k, old, null); };
Disk.prototype.tell = function (from, k, o, v) { var me = this; this.wins.forEach(function (w) { if (w !== from) me.q.push([w, k, o, v]); }); if (!this.hold) this.pump(); };
Disk.prototype.pump = function () {
  if (this.busy) return; this.busy = true; var n = 0;
  while (this.q.length) {
    if (++n > 3000) { this.busy = false; this.endless = true; this.q = []; return; }
    var x = this.q.shift(); if (this.wins.indexOf(x[0]) < 0) continue;
    var ev = new x[0].Event("storage"); ev.key = x[1]; ev.oldValue = x[2]; ev.newValue = x[3]; ev.storageArea = x[0].localStorage; x[0].dispatchEvent(ev);
  }
  this.busy = false;
};
function open(disk, state) {
  var vc = new J.VirtualConsole(); vc.on("jsdomError", function (e) { if (!/Not implemented/.test(e.message)) state.errs.push(String(e.detail && e.detail.message || e.message).slice(0, 200)); });
  var dom = new J.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc }), w = dom.window;
  w.alert = function (t) { state.said.push(String(t)); }; w.confirm = function (t) { state.said.push(String(t)); return state.yes; }; w.scrollTo = function () {}; w.print = function () { state.printed = (state.printed || 0) + 1; };
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new TypeError("no network")); };
  w.ran = function (x) { state.ran = x || true; };
  var ls = { getItem: function (k) { if (disk.mode === "refuse" || disk.mode === "noread") throw new Error("SecurityError"); return disk.m.has(String(k)) ? disk.m.get(String(k)) : null; },
    setItem: function (k, v) { disk.set(w, k, v); }, removeItem: function (k) { disk.del(w, k); }, key: function (i) { return Array.from(disk.m.keys())[i] || null; }, clear: function () {} };
  Object.defineProperty(ls, "length", { get: function () { return disk.m.size; } });
  Object.defineProperty(w, "localStorage", { value: ls, configurable: true });
  if (state.clock) w.Date.now = function () { return state.clock; };
  disk.wins.push(w);
  script.runInContext(dom.getInternalVMContext());
  w.Lantern.download = function (n, t) { state.files.push({ name: n, text: String(t) }); };
  return w;
}
function click(w, el) { el.dispatchEvent(new w.MouseEvent("click", { bubbles: true, cancelable: true })); }
function btn(root, re) { return [].filter.call(root.querySelectorAll("button"), function (b) { return re.test(b.textContent); })[0]; }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var BOX = { note: ".ln-note", question: ".ln-q", answer: ".ln-a" };

function big(v) { // {"rep": ["x", 200000]} -> a long text
  if (v && v.rep) return new Array(v.rep[1] + 1).join(v.rep[0]);
  if (Array.isArray(v)) return v.map(big);
  if (v && typeof v === "object") { var o = {}; Object.keys(v).forEach(function (k) { Object.defineProperty(o, k, { value: big(v[k]), enumerable: true, configurable: true, writable: true }); }); return o; }
  return v;
}
async function run(row) {
  var st = { errs: [], said: [], files: [], yes: row.yes !== false, ran: null, clock: row.clock || 0 }, disk = new Disk(row), W = {}, seen = {}, i;
  Object.keys(row.disk || {}).forEach(function (k) { var v = big(row.disk[k]); disk.m.set(k, typeof v === "string" ? v : JSON.stringify(v)); });
  function panel(n) { var p = W[n].document.querySelectorAll(".ln-panel"); return p[p.length - 1] || null; }
  function need(x, what) { if (!x) throw new Error("not there: " + what); return x; }
  for (i = 0; i < row.steps.length; i++) {
    var s = row.steps[i], op = s[0], n = s[1], w = W[n];
    if (op === "open") W[n] = open(disk, st);
    else if (op === "lesson") { w.Lantern.mathLessons.open(s[2]); var all = w.document.querySelectorAll(".lesson-overlay"), nb = need(btn(all[all.length - 1], /^Notes/), "Notes"); if (!panel(n) || s[3]) click(w, nb); }
    else if (op === "close") { var o = w.document.querySelectorAll(".lesson-overlay"); click(w, btn(o[o.length - 1], /^Close/)); }
    else if (op === "type") { var e = need(panel(n), "panel").querySelector(BOX[s[2]]); e.focus(); e.value = big(s[3]); e.dispatchEvent(new w.Event("input", { bubbles: true })); }
    else if (op === "more") { var m = need(panel(n), "panel").querySelector(BOX[s[2]]); m.focus(); m.value += big(s[3]); m.dispatchEvent(new w.Event("input", { bubbles: true })); }
    else if (op === "keep") click(w, need(btn(panel(n), /Keep this lesson/), "Keep"));
    else if (op === "blur") { if (w.document.activeElement) w.document.activeElement.blur(); }
    else if (op === "shut") { disk.wins = disk.wins.filter(function (x) { return x !== w; }); w.close(); }
    else if (op === "hear") disk.pump();
    else if (op === "mode") disk.mode = s[1];
    else if (op === "room") disk.quota = disk.used() + s[1];
    else if (op === "clock") st.clock = s[1];
    else if (op === "raw") disk.m.set(s[1], typeof s[2] === "string" ? s[2] : JSON.stringify(big(s[2])));
    else if (op === "put") w.Lantern.lessonNotes.put(s[2], w.JSON.parse(JSON.stringify(big(s[3]))));
    else if (op === "drop") w.Lantern.lessonNotes.remove(s[2]);
    else if (op === "cards") { w.location.hash = ""; await sleep(15); w.location.hash = "cards"; await sleep(30); }
    else if (op === "find") { var f = need(w.document.querySelector(".ln-find"), "find"); f.value = s[2]; f.dispatchEvent(new w.Event("input", { bubbles: true })); await sleep(5); }
    else if (op === "removeRow") { var rows = w.document.querySelectorAll(".ln-row"); click(w, need(rows[s[2]], "row").querySelector(".ln-remove")); await sleep(5); }
    else if (op === "press") click(w, need(btn(w.document.body, new RegExp(s[2])), s[2]));
    else if (op === "tap") click(w, need(w.document.querySelector(s[2]), s[2]));
    else if (op === "wait") await sleep(n);
    else if (op === "backup") { w.location.hash = "backup"; await sleep(30); }
    else if (op === "import") { // a backup file is chosen; {"last": true} is the one exported last
      var fi = need(w.document.querySelector("input[type=file]"), "file"), t = s[2] && s[2].last ? st.files[st.files.length - 1].text : typeof s[2] === "string" ? s[2] : JSON.stringify(s[2]);
      Object.defineProperty(fi, "files", { value: [new w.File([t], "b.json", { type: "application/json" })], configurable: true });
      fi.dispatchEvent(new w.Event("change", { bubbles: true })); await sleep(60);
    }
    else if (op === "tickRow") { var g = need(w.document.querySelector(".bk-group[data-key=\"" + s[2] + "\"] input"), "group"); if (!g.checked) click(w, g); }
    else if (op === "eval") seen[s[3] || "eval"] = JSON.parse(JSON.stringify(w.eval("(" + s[2] + ")")) || "null");
    else throw new Error("no such step " + op);
  }
  // what is there now
  var raw = disk.m.get(KEY), list = null; try { list = JSON.parse(raw); } catch (e) { list = raw; }
  var fails = [], want = row.want || {};
  function same(name, a, b) { if (JSON.stringify(a) !== JSON.stringify(b)) fails.push(name + ": wanted " + JSON.stringify(a).slice(0, 160) + " saw " + String(JSON.stringify(b)).slice(0, 260)); }
  function cell(k, f) { var r = Array.isArray(list) && list.filter(function (x) { return x && x.key === k; })[0]; return r ? r[f] : undefined; }
  Object.keys(want.disk || {}).forEach(function (k) { if (want.disk[k] === null) return same("disk " + k, undefined, cell(k, "key")); Object.keys(want.disk[k]).forEach(function (f) { same("disk " + k + "." + f, big(want.disk[k][f]), cell(k, f)); }); });
  if ("raw" in want) same("raw", typeof want.raw === "string" ? want.raw : JSON.stringify(want.raw), raw);
  Object.keys(want.panel || {}).forEach(function (n) { Object.keys(want.panel[n]).forEach(function (f) { var p = panel(n); same("panel " + n + "." + f, big(want.panel[n][f]), p && p.querySelector(BOX[f]).value); }); });
  (want.holds || []).forEach(function (h) { var t = JSON.stringify(list) + Object.keys(W).map(function (n) { return [].map.call(W[n].document.querySelectorAll(".ln-panel textarea"), function (x) { return x.value; }).join("\n"); }).join("\n"); if (t.indexOf(h) < 0) fails.push("LOST: " + h); });
  (want.text || []).forEach(function (h) { var t = W[h[0]].document.body.textContent; if ((t.indexOf(h[1]) >= 0) === !!h[2]) fails.push((h[2] ? "says: " : "does not say: ") + h[1] + (h[2] ? "" : " | state: " + [].map.call(W[h[0]].document.querySelectorAll(".ln-state,.ln-count,.ln-saved .muted"), function (x) { return x.textContent; }).join(" / "))); });
  Object.keys(want.seen || {}).forEach(function (k) { same(k, want.seen[k], seen[k]); });
  (want.said || []).forEach(function (h) { if (!st.said.some(function (x) { return x.indexOf(h) >= 0; })) fails.push("never told: " + h + " (told: " + st.said.join(" | ").slice(0, 300) + ")"); });
  if (st.ran) fails.push("RAN as code: " + st.ran);
  if (st.errs.length && !row.errsOk) fails.push("errors: " + st.errs.join("; ").slice(0, 300));
  if (disk.endless) fails.push("storage events without end");
  Object.keys(W).forEach(function (n) { try { W[n].close(); } catch (e) {} });
  return { fails: fails, seen: seen, state: st, list: list };
}
// every lesson: the sentence its own text asks for, in the panel and in the page to give away, and its text unchanged in both
function sweep(old) {
  var st = { errs: [], said: [], files: [], yes: true }, w = open(new Disk({}), st), L = w.Lantern, N = [], d = w.document, n = 0, kinds = {};
  var NO = "This lesson has no list of sources that Lantern can show here. That does not mean it is wrong. Look in its own words: some lessons say there what they were taken from.";
  function flat(t) { return t.replace(/\s+/g, " ").trim(); }
  var keys = L.mathLessons.list().map(function (x) { return x.key; }), doc = new w.DOMParser().parseFromString(L.lessonPack.html(keys), "text/html"), secs = doc.querySelectorAll("section");
  if (secs.length !== keys.length) N.push("the page holds " + secs.length + " of " + keys.length);
  if (doc.querySelectorAll("script,iframe,img,link,object,embed,form,button,input").length) N.push("the page holds a script, a frame or a file");
  [].forEach.call(doc.querySelectorAll("*"), function (e) { [].forEach.call(e.attributes, function (a) { if (/^on/i.test(a.name) || /javascript:|https?:/i.test(a.value)) N.push("the page has " + a.name + "=" + a.value); }); });
  keys.forEach(function (k, i) {
    var g = L.mathLessons.get(k), box = d.createElement("div"), own, at, want, page, kind; n++;
    box.innerHTML = g.html; own = flat(box.textContent); at = own.search(/\bSources?:\s/);
    kind = g.sources ? "listed" : at >= 0 ? "text" : "none"; kinds[kind] = (kinds[kind] || 0) + 1;
    want = g.sources ? "This lesson lists its sources: " + g.sources : at >= 0 ? "This lesson names its source in its own text: " + own.slice(at) : NO;
    L.mathLessons.open(k); var ov = d.querySelectorAll(".lesson-overlay"); ov = ov[ov.length - 1]; var body = ov.querySelector(".lesson-body"), before = body.innerHTML;
    click(w, ov.querySelector("[data-tool=notes]")); var p = ov.querySelector(".ln-panel"), said = p.querySelector(".ln-source").textContent;
    if (said !== want) N.push(k + " panel says: " + said.slice(0, 200));
    if (/checked|verified/i.test(p.textContent.replace(g.sources || "", ""))) N.push(k + " panel says checked");
    p.parentNode.removeChild(p); if (body.innerHTML !== before) N.push(k + " lesson text moved by the panel");
    page = secs[i].querySelectorAll("p.source"); page = page[page.length - 1]; said = page ? page.textContent : ""; if (page) page.parentNode.removeChild(page);
    if (said !== (kind === "listed" ? g.sources : kind === "text" ? "" : NO)) N.push(k + " page says: " + said.slice(0, 200));
    secs[i].removeChild(secs[i].querySelector("h2")); if (flat(secs[i].textContent) !== own) N.push(k + " text moved in the page");
    ov.parentNode.removeChild(ov);
  });
  w.close(); if (st.errs.length) N.push("errors: " + st.errs[0]);
  return { n: n, kinds: kinds, bad: N };
}
// three windows, three lessons, each window with a field of its own in every lesson: nothing typed may be lost, however late the news
function fuzz(seed, steps) {
  var s = seed, st = { errs: [], said: [], files: [], yes: true }, disk = new Disk({ hold: true }), ws = [0, 1, 2].map(function () { return open(disk, st); }), KS = ["health_water", "sum", "farm_manure"], F = ["note", "question", "answer"], want = {}, cur = [0, 0, 0], i, x, f, bad = [];
  function r(n) { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor(s / 2147483648 * n); }
  function show(i) { [].forEach.call(ws[i].document.querySelectorAll(".lesson-overlay"), function (o) { o.parentNode.removeChild(o); }); ws[i].Lantern.mathLessons.open(KS[cur[i]]); click(ws[i], ws[i].document.querySelector("[data-tool=notes]")); }
  [0, 1, 2].forEach(show);
  for (x = 0; x < steps; x++) {
    i = r(3);
    if (r(12) === 0) { cur[i] = r(3); show(i); }
    f = ws[i].document.querySelector(".ln-panel " + BOX[F[i]]);
    var k = KS[cur[i]] + "." + F[i]; if (f.value !== (want[k] || "")) bad.push("step " + x + " " + k + " shows " + JSON.stringify(f.value.slice(-40)) + " for " + JSON.stringify((want[k] || "").slice(-40)));
    f.value = r(15) === 0 ? "" : f.value + String.fromCharCode(97 + r(26)); f.dispatchEvent(new ws[i].Event("input", { bubbles: true })); want[k] = f.value;
    if (r(4) === 0) disk.pump();
  }
  disk.pump();
  var l = JSON.parse(disk.m.get(KEY) || "[]");
  Object.keys(want).forEach(function (k) { var p = k.split("."), h = l.filter(function (q) { return q.key === p[0]; })[0]; if (((h && h[p[1]]) || "") !== want[k]) bad.push(k + " kept " + JSON.stringify(h && h[p[1]]) + " for " + JSON.stringify(want[k])); });
  ws.forEach(function (w, i) { F.forEach(function (n) { var v = w.document.querySelector(".ln-panel " + BOX[n]).value; if (v !== (want[KS[cur[i]] + "." + n] || "")) bad.push("window " + i + " shows an old " + n); }); w.close(); });
  return bad.concat(st.errs);
}
(async function () {
  var right = 0, known = 0, bad = 0, news = 0;
  for (var k = 0; k < I.rows.length; k++) {
    var row = I.rows[k], r;
    if (ONLY && row.id.indexOf(ONLY) !== 0) continue;
    try { r = await run(row); } catch (e) { r = { fails: ["THREW " + (e && e.message)], seen: {} }; }
    if (!r.fails.length) { right++; if (KNOWN[row.id]) { news++; console.log("KNOWN NOW RIGHT, take it out of known.json: " + row.id); } else if (PRINT) console.log("ok    " + row.id + " " + JSON.stringify(r.seen).slice(0, 700)); }
    else if (KNOWN[row.id]) { known++; console.log("known  " + row.id + "  " + r.fails.join(" ;; ").slice(0, 300)); }
    else { bad++; console.log("FAIL  " + row.id + (row.what ? " (" + row.what + ")" : "") + "\n      " + r.fails.join("\n      ")); }
  }
  if (!ONLY) {
    var sw = sweep(); console.log("sweep: " + sw.n + " lessons " + JSON.stringify(sw.kinds)); if (sw.bad.length) { bad++; console.log("FAIL  sweep: " + sw.bad.length + "\n      " + sw.bad.slice(0, 12).join("\n      ")); } else right++;
    for (k = 1; k <= I.fuzz.seeds; k++) { var fz = fuzz(k * 7919, I.fuzz.steps); if (fz.length) { bad++; console.log("FAIL  typing at random, seed " + k + "\n      " + fz.slice(0, 5).join("\n      ")); } else right++; }
  }
  console.log(right + " rows right, " + known + " known wrong, " + bad + " wrong");
  if (bad) { process.exitCode = 1; console.log("REVIEW2 LESSONS 1268: FAILED"); } else console.log("ALL REVIEW2 LESSONS 1268 CHECKS PASS");
})();
