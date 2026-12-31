// review_lesson_notes_1268.js -- a reviewer's inputs on notes on a lesson, Saved lessons and the page to give away
// (LESSON_NOTES, LESSON_SAVED, LESSON_PACK, CARDS), 2026-12-26. Replays tests/fixtures/review_1268_lesson_notes/inputs.json;
// known.json holds the rows that are wrong today. Usage: node tests/review_lesson_notes_1268.js [inner source]
// [--write file: each row's result as JSON]
"use strict";
var T = require("./lesson_study_1268_shared.js"), fs = require("fs"), path = require("path"), crypto = require("crypto");
var DIR = path.join(__dirname, "fixtures", "review_1268_lesson_notes");
var rows = JSON.parse(fs.readFileSync(path.join(DIR, "inputs.json"), "utf8"));
var known = {}; JSON.parse(fs.readFileSync(path.join(DIR, "known.json"), "utf8")).forEach(function (k) { known[k.id] = k; });
var JS = T.JS, K = "study.lessons", all = T.all, boot = T.boot, sleep = T.sleep, results = {};
var before = JSON.parse(fs.readFileSync(path.join(DIR, "before.json"), "utf8")); // recorded on 1.24.67
function sha(v) { return crypto.createHash("sha256").update(typeof v === "string" ? v : JSON.stringify(v)).digest("hex"); }
function hits(p) { return p.w.HIT === undefined ? "" : "RAN "; }
function text(r) { return r.text === "LONG200000" ? T.big(199990) + " end." : r.text; }
function top(p) { var o = all(p.d, ".lesson-overlay"); return o[o.length - 1]; }
function open(p, key) {
  p.L.mathLessons.open(key);
  var ov = top(p); ov.querySelector("[data-tool=notes]").click();
  return { ov: ov, panel: ov.querySelector(".ln-panel"), note: ov.querySelector(".ln-note"), q: ov.querySelector(".ln-q"),
    a: ov.querySelector(".ln-a"), state: ov.querySelector(".ln-state"), close: function () { T.button(ov, "Close").click(); } };
}
function fire(p, el, name) { var e = p.d.createEvent("Event"); e.initEvent(name, true, false); el.dispatchEvent(e); }
function note(key, n, q, a) { return { key: key, title: "t", note: n || "", question: q || "", answer: a || "", day: "2026-12-26", kept: false }; }
// what window a holds on the disk is what window b holds (jsdom does not share it)
function share(from, to) {
  var v = T.raw(from, K); if (v === null) to.w.localStorage.removeItem("lantern." + K); else to.w.localStorage.setItem("lantern." + K, v);
  to.w.dispatchEvent(new to.w.StorageEvent("storage", { key: "lantern." + K, newValue: v }));
}
async function cards(o) { var p = await boot(JS, o); await T.go(p, "cards"); return p; }
async function restore(p, text) {
  var said = []; p.w.alert = function (m) { said.push(m); };
  await T.go(p, "backup");
  var f = p.d.querySelector("main input[type=file], input[type=file][accept*=json]");
  Object.defineProperty(f, "files", { configurable: true, get: function () { return [new p.w.File([text], "b.json")]; } });
  Object.defineProperty(f, "value", { configurable: true, writable: true, value: "" });
  fire(p, f, "change");
  for (var i = 0; i < 100 && !p.d.querySelector("#bk-apply") && !said.length; i++) await sleep(20);
  var g = p.d.querySelector('.bk-group[data-key="' + K + '"]');
  return { said: said, g: g, box: g && g.querySelector("input"), line: g ? g.textContent : "", apply: function () { p.d.querySelector("#bk-apply").click(); } };
}
function backup(list) { var b = { __lantern__: "1.24.68" }; b[K] = list; return JSON.stringify(b); }

var flows = {
  "refused/quota": async function () {
    var p = await boot(JS), x; p.w.localStorage.setItem("fill", ""); var n = 4990000;
    while (n > 10) { try { p.w.localStorage.setItem("fill", (p.w.localStorage.getItem("fill") || "") + T.big(n)); } catch (e) { n = Math.floor(n / 2); } }
    x = open(p, "farm_soil"); T.type(p, x.note, T.big(400));
    return [x.note.value.length === 400 && /Not saved on this device/.test(x.state.textContent) && p.L.lessonNotes.get("farm_soil").note.length === 400, x.state.textContent];
  },
  "refused/blocked": async function () {
    var p = await boot(JS, { blocked: true }), x = open(p, "farm_soil"); T.type(p, x.note, "hello");
    return [/Not saved/.test(x.state.textContent) && x.note.value === "hello", x.state.textContent];
  },
  "refused/throws": async function () {
    var p = await boot(JS), x = open(p, "farm_soil");
    p.w.Storage.prototype.setItem = function () { throw new p.w.Error("no"); };
    T.type(p, x.note, "hello");
    return [/Not saved/.test(x.state.textContent) && x.note.value === "hello" && !p.errs.length, [x.state.textContent, p.errs]];
  },
  "refused/recovers": async function () {
    var p = await boot(JS), x = open(p, "farm_soil"), real = p.w.Storage.prototype.setItem;
    p.w.Storage.prototype.setItem = function () { throw new p.w.Error("no"); };
    T.type(p, x.note, "hello"); var a = x.state.textContent;
    p.w.Storage.prototype.setItem = real; p.L.store.retry();
    return [/Not saved/.test(a) && x.state.textContent === "Saved." && T.disk(p, K)[0].note === "hello", [a, x.state.textContent, T.raw(p, K)]];
  },
  "reload/same": async function () {
    var p = await boot(JS), x = open(p, "health_cpr"); T.type(p, x.note, "one"); T.type(p, x.q, "q?"); T.type(p, x.a, "a");
    var s = T.snapshot(p); T.closeAll(); p = await boot(JS, { raw: s }); x = open(p, "health_cpr");
    return [x.note.value === "one" && x.q.value === "q?" && x.a.value === "a", [x.note.value, x.q.value, x.a.value]];
  },
  "reload/type-again": async function () {
    var p = await boot(JS), x = open(p, "health_cpr"), s; T.type(p, x.note, "one");
    s = T.snapshot(p); T.closeAll(); p = await boot(JS, { raw: s }); x = open(p, "health_cpr"); T.type(p, x.note, "one two");
    s = T.snapshot(p); T.closeAll(); p = await boot(JS, { raw: s }); x = open(p, "health_cpr");
    return [x.note.value === "one two" && T.disk(p, K).length === 1, T.raw(p, K)];
  },
  "reload/close-at-once": async function () {
    var p = await boot(JS), x = open(p, "sum"); T.type(p, x.note, "z"); x.close();
    return [T.disk(p, K)[0].note === "z", T.raw(p, K)];
  },
  "windows/two-lessons": async function () {
    var a = await boot(JS), b = await boot(JS), x = open(a, "sum"), y = open(b, "farm_soil");
    T.type(a, x.note, "A"); share(a, b); T.type(b, y.note, "B"); share(b, a); T.type(a, x.note, "AA");
    var d = T.disk(a, K); return [d.length === 2 && JSON.stringify(d).indexOf('"AA"') > 0 && JSON.stringify(d).indexOf('"B"') > 0, d];
  },
  // the second window's field already has the caret: no focusin comes between
  "windows/one-lesson": async function () {
    var a = await boot(JS), b = await boot(JS), x = open(a, "sum"), y = open(b, "sum");
    T.type(a, x.note, "long note of window A"); share(a, b);
    var seen = y.note.value; T.type(b, y.note, seen + "B"); // a person types on after what the field shows
    var kept = /window A/.test(T.raw(b, K) + y.note.value), said = !/^Saved\.$/.test(y.state.textContent);
    return [kept || said, [T.raw(b, K), y.state.textContent]];
  },
  "windows/one-lesson-two-fields": async function () {
    var a = await boot(JS), b = await boot(JS), x = open(a, "sum"), y = open(b, "sum");
    T.type(a, x.note, "note of A"); share(a, b); T.type(b, y.q, "question of B");
    var d = T.disk(b, K)[0]; return [d.note === "note of A" && d.question === "question of B" && y.note.value === "note of A", d];
  },
  "windows/remove-here-type-there": async function () {
    var a = await boot(JS), b = await boot(JS, { prefill: { "study.lessons": [note("sum", "old words")] } }), y = open(b, "sum");
    share(a, b); T.type(b, y.note, "old words and more");
    return [T.disk(b, K)[0].note === "old words and more", T.raw(b, K)];
  },
  "remove/asks": async function () {
    var p = await cards({ prefill: { "study.lessons": [note("sum", "n")] } });
    p.d.querySelector(".ln-remove").click();
    return [p.asked.length === 1 && T.disk(p, K).length === 0, p.asked];
  },
  "remove/no": async function () {
    var p = await cards({ prefill: { "study.lessons": [note("sum", "n")] } }); p.yes = false;
    p.d.querySelector(".ln-remove").click();
    return [p.asked.length === 1 && T.disk(p, K).length === 1, p.asked];
  },
  "backup/has": async function () {
    var p = await boot(JS, { prefill: { "study.lessons": [note("sum", "kept words")] } }), got = "";
    p.L.download = function (n, d) { got += d; }; p.w.Blob = function (a) { got += a.join(""); }; p.w.URL.createObjectURL = function () { return "blob:x"; }; p.w.URL.revokeObjectURL = function () {};
    await T.go(p, "backup"); var b = all(p.d, "main button").filter(function (e) { return /Export/.test(e.textContent); })[0]; b.click(); await sleep(50);
    return [/kept words/.test(got) && JSON.parse(got)[K].length === 1, got.slice(0, 200)];
  },
  "backup/replace-asks": async function () {
    var p = await boot(JS, { prefill: { "study.lessons": [note("sum", "here"), note("farm_soil", "here 2")] } });
    var r = await restore(p, backup([note("health_cpr", "there")]));
    return [!!r.g && !r.box.checked && /Lesson notes and practice questions: replaces the 2 here with the 1 in the backup/.test(r.line), [r.line, r.said]];
  },
  "backup/left": async function () {
    var p = await boot(JS, { prefill: { "study.lessons": [note("sum", "here")] } });
    var r = await restore(p, backup([note("health_cpr", "there")])); r.apply();
    return [T.disk(p, K)[0].note === "here" && T.disk(p, K).length === 1, T.raw(p, K)];
  },
  "backup/replace": async function () {
    var p = await boot(JS, { prefill: { "study.lessons": [note("sum", "here")] } });
    var r = await restore(p, backup([note("health_cpr", "there")])); r.box.checked = true; r.apply();
    return [T.disk(p, K).length === 1 && T.disk(p, K)[0].note === "there" && p.asked.length === 1, [T.raw(p, K), p.asked]];
  },
  "backup/empty": async function () {
    var l = [note("health_cpr", "<b>&\u201c\ud83d\udc10", "q", "a"), null, { key: "gone", extra: 1, note: "x" }], p = await boot(JS), r = await restore(p, backup(l));
    if (r.box) { r.box.checked = true; r.apply(); }
    // by the ruling of 2026-12-26, round 3 (the notes' group is in LISTS of RESTORE_GROUPS): a group with a row that is no
    // note (null) is damaged and is not offered; the same group without it, its odd row kept, is put back character for character
    var odd = !r.box && T.raw(p, K) === null, m = [l[0], l[2]], q = await boot(JS), s = await restore(q, backup(m));
    if (s.box) { s.box.checked = true; s.apply(); }
    return [odd && T.raw(q, K) === JSON.stringify(m), [r.line, T.raw(p, K), s.line, T.raw(q, K)]];
  },
  "backup/open-panel": async function () {
    var p = await boot(JS), x = open(p, "sum"); T.type(p, x.note, "a");
    p.w.localStorage.setItem("lantern." + K, JSON.stringify([note("farm_soil", "restored")])); T.type(p, x.note, "ab");
    return [/restored/.test(T.raw(p, K)) && /"ab"/.test(T.raw(p, K)), T.raw(p, K)];
  },
  "corrupt/broken": async function () {
    var p = await boot(JS, { raw: { "study.lessons": "[{\"key\":\"sum\"" } }), x = open(p, "sum"); T.type(p, x.note, "a");
    return [T.raw(p, K) === "[{\"key\":\"sum\"" && x.note.readOnly && /cannot be read/.test(x.state.textContent), x.state.textContent];
  },
  "corrupt/object": async function () {
    var p = await boot(JS, { raw: { "study.lessons": "{\"a\":1}" } }), r = p.L.lessonNotes.put("sum", { note: "x" });
    return [r === "unreadable" && T.raw(p, K) === "{\"a\":1}" && p.L.lessonNotes.remove("sum") === "unreadable" && T.raw(p, K) === "{\"a\":1}", r];
  },
  "moved/search": async function () { var p = await boot(JS), h = entryHash(p); return [h === before.search, h]; },
  "moved/lessons": async function () { var h = lessonHash(await boot(JS)); return [h === before.lessons, h]; },
  "moved/tiles": async function () { var p = await boot(JS), h = sha([p.L.order, Object.keys(p.L.apps).sort()]); return [h === before.tiles, h]; },
  "moved/cards": async function () { var h = await cardsHash(); return [h === before.cards, h]; },
  "moved/cards-study": async function () { var h = await studyHash(); return [h === before.study, h]; },
  "say/checked": async function () {
    var p = await boot(JS), bad = [];
    p.L.mathLessons.list().forEach(function (l) {
      var x = open(p, l.key), g = p.L.mathLessons.get(l.key), t = x.panel.textContent.replace(g.sources || "\u0000", "").replace(NONE, "")   /* by the ruling of 2026-12-26, round 2 */;
      if (/checked|verified|reviewed|approved|trusted/i.test(t)) bad.push(l.key); x.close();
    });
    return [!bad.length, bad];
  },
  "due/false": async function () {
    var out = [], when = [600000, 5 * 86400000], i, p;
    for (i = 0; i < 2; i++) {
      var due = Date.now() + when[i];
      p = await cards({ prefill: { "cards.decks": { d1: { id: "d1", title: "D", updated: 1, cards: [{ id: "c", f: "f", b: "b", box: 1, due: due + 86400000 }, { id: "e", f: "f", b: "b", box: 1, due: due }] } } } });
      p.L.cardDocs.open("d1"); all(p.d, "main button").filter(function (b) { return /^Study/.test(b.textContent); })[0].click();
      var t = p.d.querySelector("main").textContent, D = new p.w.Date(Math.ceil(due / 60000) * 60000) /* by the ruling of 2026-12-26, round 3: up to the minute, never early */, today = D.toDateString() === new p.w.Date().toDateString();
      out.push([t.indexOf(today ? "due today at " + D.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "due on " + D.toLocaleDateString()) >= 0, t]);
    }
    return [out.every(function (o) { return o[0]; }), out];
  },
  // --- aimed at the code's seams ---
  "seam/print-hides": async function () {
    var css = T.moduleText(JS, "LESSON_NOTES"), at = css.indexOf("@media print{.ln-panel{display:none !important;}}");
    return [at > 0, at];
  },
  "seam/duplicate-key-rows": async function () {
    var p = await boot(JS, { prefill: { "study.lessons": [note("sum", "first"), note("sum", "second")] } }), x = open(p, "sum");
    T.type(p, x.note, "first!");
    return [/second/.test(T.raw(p, K)), T.raw(p, K)];
  },
  "seam/odd-row-same-key": async function () {
    var p = await boot(JS, { prefill: { "study.lessons": [{ key: "sum", note: ["words", "in a list"] }] } }), x = open(p, "sum");
    T.type(p, x.note, "new"); return [/in a list/.test(T.raw(p, K)) && /"new"/.test(T.raw(p, K)), T.raw(p, K)];
  },
  "seam/two-panels-one-window": async function () {
    var p = await boot(JS), x = open(p, "mind_evidence"); T.type(p, x.note, "1"); var y = open(p, "mind_evidence"); T.type(p, y.note, "1 2"); y.close();
    fire(p, x.q, "focusin"); T.type(p, x.q, "Q"); var d = T.disk(p, K)[0];
    return [d.note === "1 2" && d.question === "Q", d];
  },
  "seam/unsaved-then-other-window": async function () {
    var p = await boot(JS), x = open(p, "sum"), real = p.w.Storage.prototype.setItem;
    p.w.Storage.prototype.setItem = function () { throw new p.w.Error("no"); }; T.type(p, x.note, "mine unsaved");
    p.w.Storage.prototype.setItem = real; p.w.localStorage.setItem("lantern." + K, JSON.stringify([note("sum", "theirs")]));
    p.w.dispatchEvent(new p.w.StorageEvent("storage", { key: "lantern." + K, newValue: "x" }));
    fire(p, x.note, "focusin"); return [x.note.value === "mine unsaved", x.note.value];
  },
  "seam/saved-list-stale-remove": async function () {
    var p = await cards({ prefill: { "study.lessons": [note("sum", "old")] } });
    p.w.localStorage.setItem("lantern." + K, JSON.stringify([note("sum", "old"), note("farm_soil", "from the other window")]));
    p.d.querySelector(".ln-remove").click();
    return [/from the other window/.test(T.raw(p, K)), T.raw(p, K)];
  },
  "seam/answer-only": async function () {
    var p = await cards({ prefill: { "study.lessons": [note("sum", "", "", "an answer alone")] } }), r = p.d.querySelector(".ln-row");
    return [/an answer alone/.test(r.textContent), r.textContent];
  },
  "seam/cut-notes": async function () {
    var p = await boot(T.cut(JS, ["LESSON_NOTES"])); await T.go(p, "cards");
    var h = p.L.lessonPack.html(["farm_manure", "rep_generator", "health_cpr"]);
    return [!p.errs.length && !p.d.querySelector(".ln-saved") && !/no list of sources/i.test(h) /* by the ruling of 2026-12-26, round 2 */ && /Resuscitation Council UK, Adult Basic/.test(h), p.errs];
  },
  "seam/cut-saved-pack": async function () {
    var p = await boot(T.cut(JS, ["LESSON_SAVED", "LESSON_PACK"])), x = open(p, "sum"); T.type(p, x.note, "a"); await T.go(p, "cards");
    return [!p.errs.length && T.disk(p, K)[0].note === "a", p.errs];
  },
  "seam/foot-true-when-refused": async function () {
    var p = await boot(JS, { blocked: true }), x = open(p, "sum"); T.type(p, x.note, "a");
    return [!/Saved as you type, on this device/.test(x.panel.textContent) && x.panel.textContent.indexOf("Kept only until Lantern is closed. Find your notes in Flashcards, under Saved lessons. Anyone who uses Lantern in this browser can read them.") >= 0 /* by the ruling of 2026-12-26, round 3 */, x.panel.textContent.slice(-330)];
  },
  "seam/erase-all": async function () {
    var p = await boot(JS), x = open(p, "sum"); T.type(p, x.note, "a"); T.type(p, x.note, "");
    return [T.disk(p, K).length === 0 && p.L.lessonNotes.list().length === 0, T.raw(p, K)];
  },
  "seam/many": async function () {
    var ks, p = await boot(JS), l; ks = p.L.mathLessons.list().map(function (g) { return g.key; }); l = ks.map(function (k, i) { return note(k, "n" + i, "q" + i, "a" + i); });
    p = await cards({ prefill: { "study.lessons": l } });
    var a = all(p.d, ".ln-row").length, got = null; p.L.lessonPack.save = function (k) { got = k; }; p.d.querySelector(".ln-pack").click(); p.d.querySelector(".ln-deck").click();
    return [a === 20 && got.length === 311 && p.L.cardDocs.list()[0].cards === 311, [a, got && got.length, p.L.cardDocs.list()]];
  },
  "seam/pack-hides-notes": async function () {
    var p = await boot(JS, { prefill: { "study.lessons": [note("sum", "PRIVATE1", "PRIVATE2", "PRIVATE3")] } });
    return [!/PRIVATE/.test(p.L.lessonPack.html(["sum"])), ""];
  }
};
// the guide of Voice is another order of that night, and moved by it
// (1.24.70) and the Tile Maker's three (its tile, its help page, the AI's MAKE TILE command)
var LATER = ["guide/voice", "tile/madetiles", "guide/madetiles", "command/MAKE TILE"];
// (1.24.71) health_mind was given LESSON_WORDS, which the index shows as its description: taken back here, so the kept search hash holds
function entryHash(p) {
  return sha(p.L.suite.entries().filter(function (e) { return LATER.indexOf(e.kind + "/" + e.id) < 0; })
    .map(function (e) { return e.kind === "lesson" && e.id === "health_mind" ? Object.assign({}, e, { desc: "" }) : e; }));
}
function lessonHash(p) { var M = p.L.mathLessons; return sha(M.list().map(function (l) { return M.get(l.key); })); }
async function cardsHash() {
  var p = await cards({}), m = p.d.querySelector("main").cloneNode(true), b = m.querySelector("details.ln-saved");
  if (b) b.parentNode.parentNode.removeChild(b.parentNode);
  return sha(m.innerHTML);
}
async function studyHash() {
  var p = await cards({ prefill: { "cards.decks": { d1: { id: "d1", title: "D", updated: 1, cards: [{ id: "c", f: "front", b: "back", box: 1, due: 0 }] } } } }), out = "", m = function () { out += p.d.querySelector("main").innerHTML; };
  function b(re) { all(p.d, "main button").filter(function (e) { return re.test(e.textContent); })[0].click(); m(); }
  p.L.cardDocs.open("d1"); m(); b(/^Study/); b(/^Show/); b(/^Got/);
  return sha(out.replace(/Nothing due right now\.[^<]*/g, "DUE"));
}
exports.record = async function () { var p = await boot(JS); return { search: entryHash(p), lessons: lessonHash(p), tiles: sha([p.L.order, Object.keys(p.L.apps).sort()]), cards: await cardsHash(), study: await studyHash() }; };

// by the ruling of 2026-12-26, round 2: the three lessons of findings F1 to F3, and what their own words name
var NONE = "This lesson has no list of sources that Lantern can show here. That does not mean it is wrong. Look in its own words: some lessons say there what they were taken from.";
var RULED = { rep_generator: /Where these figures are from[\s\S]*(CPSC|OSHA)/, rep_check: /ABC Quick Check[\s\S]*NHTSA/, rep_maintain: /Briggs (&|and) Stratton/ };
function plainText(d, html) { var e = d.createElement("div"); e.innerHTML = html; return e.textContent; }
async function run() {
  var p = await boot(JS), i, r, x, res;
  if (!p.L.lessonNotes || !p.L.lessonPack) { T.closeAll(); throw new Error("the modules are not in this page"); }
  var ML = p.L.mathLessons, N = p.L.lessonNotes, whole = p.L.lessonPack.html(ML.list().map(function (l) { return l.key; }));
  var page = new p.w.DOMParser().parseFromString(whole, "text/html"), secs = all(page, "section"), order = ML.list().map(function (l) { return l.key; });
  // the rows that share the one page first: a flow closes every page
  var todo = rows.filter(function (q) { return q.kind !== "flow"; }).concat(rows.filter(function (q) { return q.kind === "flow"; }));
  for (i = 0; i < todo.length; i++) {
    r = todo[i]; res = null;
    try {
      if (r.kind === "source") {
        var s = N.source(r.lesson); x = open(p, r.lesson); var shown = x.panel.querySelector(".ln-source").textContent; x.close();
        res = r.right === "listed" ? [s.kind === "listed" && s.text === r.text && shown === "This lesson lists its sources: " + r.text, shown]
          : r.right === "none" ? [s.kind === "none" && s.text === NONE && shown === NONE, shown]   // by the ruling of 2026-12-26, round 2
          : r.ruled ? [s.kind === "none" && s.text === NONE && shown === NONE && RULED[r.lesson].test(plainText(p.d, ML.get(r.lesson).html)), shown]   // RIGHT BY THE RULING: true of them, their own words say it
          : [s.kind !== "none", shown];
      } else if (r.kind === "pack") {
        var sec = secs[order.indexOf(r.lesson)], g = ML.get(r.lesson), c = sec.cloneNode(true), src = c.querySelector("p.source:last-child"), one = p.L.lessonPack.html([r.lesson]);
        var st = src ? src.textContent : ""; if (src) src.parentNode.removeChild(src); var h2 = c.querySelector("h2"); c.removeChild(h2);
        var bad = all(sec, "*").filter(function (e) { return /^(script|iframe|object|embed|link|img|base|form|input|button|foreignObject)$/i.test(e.tagName) || [].some.call(e.attributes, function (a) { return /^on/i.test(a.name) || /(https?:|\/\/|javascript:|url\()/i.test(a.value) || a.name === "data-lesson"; }); }).length;
        var same = c.textContent.trim() === plainText(p.d, g.html).trim(), k = N.source(r.lesson).kind;
        var ok = k === "listed" ? st === g.sources : k === "text" ? st === "" : st === NONE;   // by the ruling of 2026-12-26, round 2
        // by the ruling of 2026-12-26, round 2: where the lesson's own words name a source, the page sends the reader to them, and they stand in it
        if (RULED[r.lesson] && !(st === NONE && RULED[r.lesson].test(c.textContent))) ok = false;
        res = [same && !bad && ok && one.indexOf(h2.textContent) !== 0 && !/<script|\son[a-z]+=|https?:/i.test(one), [same, bad, st.slice(0, 120)]];
      } else if (r.kind === "key") {
        var y; if (r.where === "source") { y = N.source(r.key); res = [y.kind === "none", y]; }
        else if (r.where === "get") { y = N.get(r.key); res = [y === null, y]; }
        else if (r.where === "pack") { y = p.L.lessonPack.html([r.key]); res = [y === "", y.slice(0, 80)]; }
        else { y = N.put(r.key, { note: "w" }); var l = N.list(), z = l.filter(function (q) { return q.key === r.key; })[0]; res = [y === "saved" ? !!z && !z.here && z.note === "w" : false, [y, l]]; N.remove(r.key); }
      } else if (r.kind === "typed") {
        var t = text(r), q2 = await boot(JS), w = open(q2, "farm_soil"), v;
        if (r.where === "panel") { T.type(q2, w.note, t); v = T.snapshot(q2); q2 = await boot(JS, { raw: v }); w = open(q2, "farm_soil"); res = [w.note.value === t && !hits(q2) && !w.panel.querySelector("b,img,script"), hits(q2) + w.note.value.slice(0, 80)]; }
        else {
          T.type(q2, w.note, t); T.type(q2, w.q, "Q " + t); T.type(q2, w.a, "A " + t); w.close(); await T.go(q2, "cards");
          var box = q2.d.querySelector(".ln-saved");
          if (r.where === "saved") { v = box.querySelectorAll(".ln-row > div"); res = [v[0].textContent === t && v[1].textContent === "Question: Q " + t && !box.querySelector("img,script,b,style") && !hits(q2), hits(q2) + v[0].textContent.slice(0, 80)]; }
          else if (r.where === "deck") {
            box.querySelector(".ln-deck").click(); v = q2.d.querySelector("main .list .item .t").textContent; var bk = q2.d.querySelector("main .list .item .s").textContent;
            res = [v === ("Q " + t).trim() && bk === ("A " + t).trim() + " \u00b7 box 1" && !q2.d.querySelector("main img,main script,main b") && !hits(q2), hits(q2) + v.slice(0, 80)];
          } else { v = q2.L.lessonPack.html(["farm_soil"]); res = [v.indexOf("Q " + t) < 0 && v === p.L.lessonPack.html(["farm_soil"]), "a note is in the pack"]; }
        }
        q2.w.close();
      } else res = await flows[r.id]();
    } catch (e) { res = [false, "threw: " + String(e && e.message || e).split("\n")[0]]; }
    results[r.id] = res;
  }
  T.closeAll();
}
async function main() {
  await run();
  var c = { right: 0, known: 0, wrong: 0, mended: 0 };
  rows.forEach(function (r) {
    var a = results[r.id];
    if (a[0]) { c.right++; if (known[r.id]) { c.mended++; console.log("mended (take it out of known.json): " + r.id); } }
    else if (known[r.id]) { c.known++; console.log("known  " + r.id + "  " + known[r.id].finding); }
    else { c.wrong++; console.log("FAIL " + r.id + "  " + JSON.stringify(a[1]).slice(0, 400)); }
  });
  console.log(rows.length + " inputs: " + c.right + " right, " + c.known + " known wrong, " + c.wrong + " wrong");
  if (c.wrong) process.exitCode = 1; else console.log("ALL REVIEW LESSON NOTES 1268 CHECKS PASS");
}
if (require.main === module) main().catch(function (e) { console.log("FAIL threw " + (e && e.stack || e)); process.exitCode = 1; });
