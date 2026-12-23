// review_turtle_1266.js -- the review of Turtle Code's grown language, Step/Stop/Speed and My programs (orders k1 and k2
// of 1.24.66), by a reviewer who did not write them. Programs a child or a teacher would write are read by 1.24.65's own
// interpreter (tests/fixtures/review_1266_turtle/old_turtle_12465.js) and by Lantern.turtle.plan, and every line drawn is
// compared; mistakes are asked for their line; the tile is pressed in jsdom (no canvas there: pictures were compared in
// Chromium by hand, see FINDINGS.md). KNOWN rows are wrong today and said by name; one that comes right is said too.
// Usage: node tests/review_turtle_1266.js [inner source] (default src/lantern.inner.html)
"use strict";
var J = require("jsdom"), fs = require("fs"), path = require("path");
var FIX = path.join(__dirname, "fixtures", "review_1266_turtle"), D = JSON.parse(fs.readFileSync(path.join(FIX, "inputs.json"), "utf8"));
var OLD = require(path.join(FIX, "old_turtle_12465.js"));
var src = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var pass = 0, fail = 0, known = 0, knownRows = 0;
function ok(name, cond, info) { if (cond) pass++; else { fail++; console.log("FAIL " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 300))); } }
function row(name, right, info) { knownRows++; if (right) console.log("KNOWN NOW RIGHT " + name); else { known++; console.log("KNOWN " + name + "  " + JSON.stringify(info).slice(0, 160)); } }
function mods(names) {
  return names.map(function (n) {
    var a = src.indexOf("// MODULE: " + n + " - START\n"), b = src.indexOf("// MODULE: " + n + " - END\n");
    if (a < 0) { ok("module " + n + " is in the file", false); return ""; }
    return src.slice(a, b);
  }).join("\n");
}
var disk = {};
function open(names, before) {
  var vc = new J.VirtualConsole(), o = { errs: [], asked: [], answers: [] };
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(e.message)) o.errs.push(e.message); });
  var w = o.w = new J.JSDOM("<!DOCTYPE html><body></body>", { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc }).window;
  Object.keys(disk).forEach(function (k) { w.localStorage.setItem(k, disk[k]); });
  w.confirm = function (s) { o.asked.push(s); return !!o.answers.shift(); };
  w.prompt = function () { var a = o.answers.shift(); return a === undefined ? null : a; };
  w.scrollTo = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return { clearRect: function () {}, beginPath: function () {}, moveTo: function () {}, lineTo: function () {}, stroke: function () {}, closePath: function () {}, fill: function () {}, drawImage: function () {} }; };
  w.eval(mods(names) + "\n;" + (before || ""));
  o.L = w.Lantern;
  o.tile = function () { var ws = w.document.createElement("div"); w.document.body.textContent = ""; w.document.body.appendChild(ws); o.L.apps.code.mount(ws); };
  o.q = function (c) { return w.document.querySelector(c); };
  o.press = function (t, n) { var b = [].filter.call(w.document.querySelectorAll("button"), function (x) { return x.textContent === t; })[n || 0]; if (b) b.click(); return !!b; };
  o.box = function (t) { var b = o.q("textarea"); if (t !== undefined) b.value = t; return b.value; };
  o.said = function () { return o.q("canvas").nextSibling.textContent; };
  o.keep = function (name, text) { if (text !== undefined) o.box(text); if (!o.q("#tc-keep")) o.press("My programs"); o.q("#tc-keep-name").value = name; o.q("#tc-keep-add").click(); return o.q("#tc-keep-say").textContent; };
  o.kept = function () { var m = o.L.store.get("code.kept", {}); return Object.keys(m).map(function (k) { return m[k].title + "=" + m[k].text; }).join("|"); };
  o.names = function () { return [].map.call(w.document.querySelectorAll(".tc-keep-title"), function (e) { return e.textContent; }); };
  return o;
}
function old(s) {
  var seg = [], p, tri = null, r = { err: null }, prog;
  try { prog = OLD.parse(OLD.tokenize(s)); } catch (e) { return { err: e.message, seg: [] }; }
  try { OLD.run(prog, { clearRect: function () {}, beginPath: function () { p = []; }, moveTo: function (x, y) { p.push(x, y); }, lineTo: function (x, y) { p.push(x, y); }, stroke: function () { seg.push(p); }, closePath: function () {}, fill: function () { tri = p; } }, 480, 360); }
  catch (e) { r.err = e.message; }
  r.seg = seg; r.tri = tri;
  return r;
}
function near(a, b) { return a.length === b.length && a.every(function (v, i) { return Math.abs(v - b[i]) <= 1e-6 * Math.max(1, Math.abs(v)); }); }

var BASE = ["CORE", "STORAGE", "LOCALE", "SHELL", "CODE", "TURTLE_LANG", "TURTLE_PLAY", "TURTLE_KEEP"];
var o = open(BASE), plan = o.L.turtle.plan;
function end(r) { var m = r.moves[r.moves.length - 1]; return m ? [m.x1, m.y1, m.h1] : null; }

D.ran.forEach(function (s) {
  var a = old(s), b = plan(s), seg = b.moves.filter(function (m) { return m.draw; }).map(function (m) { return [240 + m.x0, 180 + m.y0, 240 + m.x1, 180 + m.y1]; });
  ok("the same lines as 1.24.65: " + JSON.stringify(s), a.seg.length === seg.length && a.seg.every(function (x, i) { return near(x, seg[i]); }) && b.moves.every(function (m) { return m.c === "#1d4ed8" && m.w === 2; }));
  ok("the same mistake as 1.24.65: " + JSON.stringify(s), a.err ? !!b.error && b.error.msg.replace(/^Line \d+: /, "").split(". Words")[0] === a.err.split(". Words")[0] : !b.error, [a.err, b.error]);
});
D.changed.forEach(function (c) {
  var b = plan(c[0]);
  ok("1.24.65 ran it: " + c[0], !old(c[0]).err);
  if (c[1]) ok("reads as a sum: " + c[0], !b.error && near(end(b), c[1]), [b.error, end(b)]);
});
D.right.forEach(function (c) { var b = plan(c[0]); ok("right: " + c[0], !b.error && near(end(b), c[1]), [b.error, end(b)]); });
D.mistakes.forEach(function (c) { var e = plan(c[0]).error || {}; ok("mistake: " + c[0], e.line === c[1] && String(e.msg).indexOf(c[2]) > 0, e); });
D.known.forEach(function (c) {
  var e = plan(c[1]).error, m = e ? e.msg : "";
  row(c[0], (!e && !c[3]) || (!!e && (c[2] === null || e.line === c[2]) && (!c[3] || m.indexOf(c[3]) >= 0) && (!c[4] || m.indexOf(c[4]) < 0)), m);
});

// it always ends, whatever is typed
function rep(s, n) { return new Array(n + 1).join(s); }
[rep("REPEAT 1 [ ", 30000) + "FD 5" + rep(" ]", 30000), "FD " + rep("(", 20000) + "5" + rep(")", 20000), "FD 1" + rep("+1", 50000), rep("FD 1 RT 1\n", 60000), "FD " + rep("1,", 200000), rep("[", 100000), rep("TO ", 100000), "TO A\nA\nA\nEND\nA", "TO A\nREPEAT 100000 [ ]\nEND\nREPEAT 100 [ A ]", "REPEAT 19000 [ FD 1" + rep("+1", 1000) + " ]", "MAKE \"N 2\nREPEAT 5000 [ MAKE \"N :N * :N ]"].forEach(function (s) {
  var t = Date.now(), r;
  try { r = plan(s); } catch (e) { r = null; }
  ok("ends: " + s.slice(0, 40) + "... (" + s.length + ")", r && r.moves.length <= 20000 && Date.now() - t < 8000, Date.now() - t);
});
var seed = 7, TOK = "FD BK RT LT REPEAT [ ] ( ) + - * / :N :X \"N \"X MAKE TO END A B SQ COLOR RED WIDTH 5 0 1 -1 2.5 80RT 50, , : \" ; PU PD HOME constructor :constructor \"__proto__ :__proto__ 1e999 \u201cN\u201d".split(" ");
function R(n) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return Math.floor(seed / 0x7fffffff * n) % n; }
var bad = [];
for (var i = 0; i < 15000; i++) {
  var s = "", n = 1 + R(14), r;
  while (n--) s += TOK[R(TOK.length)] + (R(10) < 8 ? " " : R(2) ? "\n" : "");
  try { r = plan(s); if (r.error && (!(r.error.line >= 1 && r.error.line <= s.split("\n").length) || /undefined|NaN/.test(r.error.msg))) bad.push(s); } catch (e) { bad.push(s); }
}
ok("15,000 heaps of words: never throws, the line is in the program", !bad.length, bad[0]);

// the tile
o.tile();
o.box("FD 11"); o.press("\u25b6 Run");
o.box("COLOR RED\nFD 77\nRT 20");
for (i = 0; i < 3; i++) o.press("Step");
ok("Step says what it did", o.said().indexOf("Done.") < 0 && /^Step 3 of 3: RT 20 \(line 3\)/.test(o.said()), o.said());
o.tile();
ok("a program only stepped through is there when the tile is opened again", o.box() === "COLOR RED\nFD 77\nRT 20", o.box());

// My programs
var HARD = ["<img src=x onerror=window.X=1>", "__proto__", "constructor", "&amp; <b>b</b>"];
HARD.forEach(function (t, k) { ok("kept: " + t, o.keep(t, "FD " + (k + 1)) === "Kept \u201c" + t + "\u201d."); });
ok("names are text, never markup", o.names().length === 4 && HARD.every(function (t) { return o.names().indexOf(t) >= 0; }) && !o.q("#tc-keep img, #tc-keep b") && !o.w.X, o.names());
o.box("FD 5"); o.asked = [];
var was = o.kept();
ok("another program under a name in use is asked for", o.keep("CONSTRUCTOR") === "Not kept." && o.asked.length === 1 && o.kept() === was);
o.answers = ["Constructor"];
[].filter.call(o.w.document.querySelectorAll(".tc-keep-row"), function (x) { return x.querySelector(".tc-keep-title").textContent === "__proto__"; })[0].querySelectorAll("button")[1].click();
ok("a rename onto another's name is refused", o.q("#tc-keep-say").textContent === "Another kept program has that name." && o.kept() === was);
o.asked = []; o.press("Open");
ok("Open over work not kept asks first", o.asked.length === 1 && o.box() === "FD 5" && o.q("#tc-keep-say").textContent === "Not opened.");
o.w.localStorage.setItem("lantern.code.kept", JSON.stringify({ q: { id: "q", title: "Q", text: "FD 9", updated: 1 } }));
o.press("Open");
ok("one deleted in another tab meanwhile is said", o.q("#tc-keep-say").textContent === "That kept program is no longer there." && o.names().join() === "Q");
var set = o.w.Storage.prototype.setItem;
o.w.Storage.prototype.setItem = function (k, v) { if (k === "lantern.code.kept" && v.length > 80) { var e = new o.w.Error("full"); e.name = "QuotaExceededError"; throw e; } return set.call(this, k, v); };
ok("no room: nothing changed, and said", o.keep("Big", rep("FD 1\n", 50)) === "There is no room to keep it. Nothing was changed." && o.kept() === "Q=FD 9" && o.L.store.pending().length === 0, o.kept());
o.w.Storage.prototype.setItem = set;
["{\"x\":null,\"y\":5,\"z\":{\"title\":5,\"text\":\"a\"},\"w\":{\"title\":\"ok\",\"text\":\"FD 5\",\"updated\":1e30}}", "[1,2]", "\"s\"", "null", "not json"].forEach(function (v) {
  o.press("Done"); o.w.localStorage.setItem("lantern.code.kept", v); o.press("My programs");
  ok("damaged: " + v.slice(0, 20), !!o.q("#tc-keep") && o.names().join() === (v.charAt(0) === "{" ? "ok" : "") && o.keep("Added", "FD 8") === "Kept \u201cAdded\u201d.", o.names());
});
ok("no page error", !o.errs.length, o.errs);

// with either new module cut out
["TURTLE_LANG", "TURTLE_PLAY", "TURTLE_KEEP"].forEach(function (n) {
  var c = open(BASE.filter(function (m) { return m !== n; }));
  c.tile(); c.box("FD 5\nJUMP"); c.press("\u25b6 Run");
  ok(n + " cut out: runs, a mistake said" + (n === "TURTLE_KEEP" ? "" : " in 1.24.65's words"), c.said().indexOf(n === "TURTLE_KEEP" ? "Line 2: I don't know" : "I don't know the word \"JUMP\". Words I know: FD, BK, RT, LT, REPEAT n [ ... ], PU, PD, HOME.") === 0 && !c.errs.length, [c.said(), c.errs]);
  c.w.close();
});
o.w.close();
console.log(known + " of " + knownRows + " known rows still wrong (see tests/fixtures/review_1266_turtle/FINDINGS.md)");
console.log(fail ? fail + " FAILED, " + pass + " passed" : "ALL REVIEW TURTLE 1266 CHECKS PASS (" + pass + ")");
process.exit(fail ? 1 : 0);
