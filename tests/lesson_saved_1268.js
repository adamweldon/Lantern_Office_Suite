// lesson_saved_1268.js -- order u2 of 2026-12-26 (CARDS' hook and its "nothing due" sentence; LESSON_SAVED: saved
// lessons in Flashcards), written before it was built. agent/orders/2026-12-26-study/. "hold" rows are right today
// and must stay so. Where LESSON_NOTES is not yet the real one (missing, or its stub that writes nothing), a stand-in
// of u1's contract takes its place, so this order can be checked alone.
// Usage: node tests/lesson_saved_1268.js [candidate inner source]   (or LANTERN_INNER=...)
"use strict";
var T = require("./lesson_study_1268_shared.js");
var ok = T.ok, check = T.check, boot = T.boot, go = T.go, disk = T.disk, raw = T.raw, all = T.all, sleep = T.sleep, type = T.type;
var LABEL = "LESSON SAVED";
var K = "study.lessons", DECKS = "cards.decks";
var EMPTY = "Open any lesson and press Notes. The lessons you write about or keep are listed here.";
var UNREAD = "Your saved lessons cannot be read on this device. Nothing was changed there.";
var COPY = "A deck is a copy: changing or removing a note later leaves it as it is.";
var PACKBTN = "Save these lessons as a page (.html)";
var PACKSAY = "The page opens in any browser, without Lantern. Your notes and questions are not in it.";
var NOTSAVED = "The change is not saved on this device. Export a backup now.";

// u1's contract, small: only what u2 calls
function standIn() {
  var L = window.Lantern, S = L.store, fns = [];
  function arr() { var v = S.get("study.lessons", []); return Array.isArray(v) ? v : []; }
  function readable() { return S.keys().indexOf("study.lessons") < 0 || Array.isArray(S.get("study.lessons", null)); }
  function row(r) {
    var g = L.mathLessons.get(r.key), e = document.createElement("textarea");
    e.innerHTML = (g && g.title) || r.title || r.key;
    return { key: r.key, title: e.value, note: r.note || "", question: r.question || "", answer: r.answer || "", day: r.day || "", kept: !!r.kept, here: !!g };
  }
  function write(a) {
    var saved = S.set("study.lessons", a);
    fns.forEach(function (f) { try { f(); } catch (e) {} });
    return saved && S.persistent ? "saved" : "memory";
  }
  function others(key) { return arr().filter(function (r) { return r.key !== key; }); }
  L.lessonNotes = {
    list: function () { return readable() ? arr().map(row) : []; },
    get: function (key) { var r = arr().filter(function (x) { return x.key === key; })[0]; return r ? row(r) : null; },
    put: function (key, c) {
      if (!readable()) return "unreadable";
      var r = arr().filter(function (x) { return x.key === key; })[0] || { key: key, note: "", question: "", answer: "", kept: false };
      for (var k in c) r[k] = c[k];
      r.day = L.today();
      return write([r].concat(others(key)));
    },
    remove: function (key) { return readable() ? write(others(key)) : "unreadable"; },
    source: function () { return { kind: "none", text: "" }; },
    readable: readable,
    onChange: function (f) { fns.push(f); }
  };
}
var STAND = "// MODULE: LESSON_NOTES - START\n(" + standIn.toString() + ")();\n// MODULE: LESSON_NOTES - END";
var JS = T.JS, real = /\.set\(/.test(T.moduleText(JS, "LESSON_NOTES").replace(/^\s*\/\/.*$/gm, ""));
if (!real) {
  var old = T.moduleText(JS, "LESSON_NOTES");
  if (old) JS = JS.replace(old, function () { return STAND; });
  else JS = JS.replace("// MODULE: DELETE_UNDO - END", function (m) { return m + "\n" + STAND; });
}

function N(p) { if (!p.L.lessonNotes) throw new Error("Lantern.lessonNotes is missing"); return p.L.lessonNotes; }
function main(p) { return p.d.querySelector("main"); }
function box(p) { var b = p.d.querySelector("details.ln-saved"); if (!b) throw new Error("no details.ln-saved in Flashcards"); return b; }
function opened(p) { var b = box(p); b.open = true; return b; }
function lrows(p) { return all(box(p), ".ln-row"); }
function count(p) { var c = box(p).querySelector("p.ln-count"); return c ? c.textContent.trim() : null; }
function find(p, v) { var i = box(p).querySelector("input.ln-find"); if (!i) throw new Error("no input.ln-find"); type(p, i, v); return i; }
function deckBtn(p) { return box(p).querySelector("button.ln-deck"); }
function packBtn(p) { return box(p).querySelector("button.ln-pack"); }
function row(key, o) {
  o = o || {};
  return { key: key, title: o.title || "stored title of " + key, day: "2026-12-26", note: o.note || "", question: o.q || "", answer: o.a || "", kept: o.kept !== false };
}
function sig(el) { return Array.prototype.map.call(el.children, function (c) { return c.tagName + "." + c.className; }).join(); }
async function cards(source, rows, o) {
  o = o || {};
  var pre = o.prefill || {};
  if (rows) pre[K] = rows;
  var p = await boot(source || JS, { prefill: pre, raw: o.raw, quota: o.quota, before: o.before });
  if (o.setup) o.setup(p);
  await go(p, "cards");
  return p;
}
// lesson keys whose titles hold none of the words the find checks type
function plainKeys(p, n) {
  return p.L.mathLessons.list().filter(function (l) { return !/goat|zebra|&/i.test(l.title); }).map(function (l) { return l.key; }).slice(0, n);
}
function titleOf(p, k) { return p.L.mathLessons.get(k).title; }
var TA = "farm_soil", TB = "ratio_intro", TC = "farm_manure";
var DECK = { a: { id: "a", title: "Swahili", cards: [{ id: "c1", f: "maji", b: "water", box: 1, due: 0 }], updated: 1000 } };

(async function () {
  console.log("     (LESSON_NOTES: " + (real ? "the page's own" : "the stand-in") + ")");
  ok("LESSON_SAVED is in the file", T.has(JS, "LESSON_SAVED"));

  // --- CARDS: the hook and the sentence -----------------------------------------------------------------------
  await check("hold: with Lantern.cardLibraryTools emptied, Flashcards' main has the children it has today", async function () {
    var p = await cards(null, null, { setup: function (p) { if (p.L.cardLibraryTools) p.L.cardLibraryTools.length = 0; } });
    var a = sig(main(p));
    var q = await cards(T.cut(JS, ["LESSON_SAVED"]), null, { setup: function (p) { delete p.L.cardLibraryTools; } });
    return [a === "DIV.toolbar,DIV.list,DIV.starterblock" && sig(main(q)) === a && !p.errs.length, [a, sig(main(q))]];
  });
  await check("hook: a function is given a new div of main, after the decks and before the ready-made ones; one that throws harms nothing", async function () {
    var given = null, p = await cards(null, null, { prefill: { "cards.decks": DECK }, setup: function (p) {
      var t = p.L.cardLibraryTools = p.L.cardLibraryTools || [];
      t.push(function () { throw new p.w.Error("a tool's own fault"); });
      t.push(function (d) { given = d; d.id = "hooked"; });
    } });
    if (!given) return [false, "the function was not called"];
    var m = main(p), list = m.querySelector(":scope > .list"), st = m.querySelector(":scope > .starterblock");
    var good = given.tagName === "DIV" && given.parentNode === m && !!(list.compareDocumentPosition(given) & 4) && !!st && !!(given.compareDocumentPosition(st) & 4) && /Swahili/.test(list.textContent);
    return [good && !p.errs.length, [sig(m), p.errs]];
  });
  var NOON = "(function () { var R = Date, AT = new R(2026, 11, 26, 12, 0, 0).getTime();" +
    "function D(a, b, c, d, e, f, g) { var n = arguments.length; if (!(this instanceof D)) return new R(AT).toString();" +
    "return n === 0 ? new R(AT) : n === 1 ? new R(a) : new R(a, b, c === undefined ? 1 : c, d || 0, e || 0, f || 0, g || 0); }" +
    "D.prototype = R.prototype; D.now = function () { return AT; }; D.parse = R.parse; D.UTC = R.UTC; window.Date = D; window.__AT = AT; })();";
  var MIN = 60000, DAY = 86400000;
  async function nothingDue(dues) {
    var at = new Date(2026, 11, 26, 12, 0, 0).getTime();
    var deck = { a: { id: "a", title: "Swahili", cards: dues.map(function (d, i) { return { id: "c" + i, f: "f" + i, b: "b", box: 2, due: at + d }; }), updated: 1000 } };
    var p = await cards(null, null, { prefill: { "cards.decks": deck }, before: NOON });
    main(p).querySelector(":scope > .list .item .grow").click();
    all(main(p), "button").filter(function (b) { return /^Study/.test(b.textContent); })[0].click();
    var due = p.w.eval("new Date(" + (at + Math.min.apply(null, dues.concat([9e12]))) + ")");
    return { p: p, text: main(p).textContent, time: dues.length ? due.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "", date: dues.length ? due.toLocaleDateString() : "" };
  }
  await check("nothing due: a card due in 10 minutes (another in 5 days) gives \"due today at\" and the time", async function () {
    var r = await nothingDue([5 * DAY, 10 * MIN]), want = "Nothing due right now. The next card is due today at " + r.time + ".";
    return [r.text.indexOf(want) >= 0 && r.text.indexOf("Come back tomorrow") < 0, [r.text, want]];
  });
  await check("nothing due: the next card in 5 days gives \"due on\" and that date", async function () {
    var r = await nothingDue([5 * DAY, 9 * DAY]), want = "Nothing due right now. The next card is due on " + r.date + ".";
    return [r.text.indexOf(want) >= 0 && r.text.indexOf("Come back tomorrow") < 0, [r.text, want]];
  });
  await check("a deck with no cards says: No cards yet. Go back and add some.", async function () {
    var r = await nothingDue([]);
    return [r.text.indexOf("No cards yet. Go back and add some.") >= 0 && r.text.indexOf("Come back tomorrow") < 0 && r.text.indexOf("Nothing due") < 0, r.text];
  });
  await check("hold: a card that is due is studied as before", async function () {
    var p = await cards(null, null, { prefill: { "cards.decks": DECK } });
    main(p).querySelector(":scope > .list .item .grow").click();
    all(main(p), "button").filter(function (b) { return /^Study/.test(b.textContent); })[0].click();
    return [!!T.button(main(p), "Show answer") && /maji/.test(main(p).textContent), main(p).textContent];
  });

  // --- the list ------------------------------------------------------------------------------------------------
  await check("no saved lesson: details, closed, summary Saved lessons (0), with how to begin; never the class list", async function () {
    var p = await cards(), b = box(p), m = main(p), sm = b.querySelector("summary");
    var list = m.querySelector(":scope > .list"), st = m.querySelector(":scope > .starterblock");
    var placed = !!(list.compareDocumentPosition(b) & 4) && !!(b.compareDocumentPosition(st) & 4) && !list.contains(b);
    var good = sm && sm.textContent === "Saved lessons (0)" && !b.open && b.textContent.indexOf(EMPTY) >= 0 && !/(^| )list( |$)/.test(b.className) && !b.querySelector(".list") && !lrows(p).length;
    return [good && placed && m.querySelector("main > .list, :scope > .list") === list, [sm && sm.textContent, b.open, placed, b.textContent]];
  });
  await check("a group that cannot be read: said, nothing else to press, and the disk as it was", async function () {
    var p = await cards(null, null, { raw: { "study.lessons": "{broken" } }), b = box(p);
    var rest = b.textContent.replace(b.querySelector("summary").textContent, "").trim();
    return [rest === UNREAD && !b.querySelector("input, button") && raw(p, K) === "{broken", [rest, raw(p, K)]];
  });
  async function many() {
    var probe = await boot(JS), keys = plainKeys(probe, 24);
    var rows = keys.map(function (k, i) { return row(k, { note: "note " + i }); });
    rows[3].note = "about GOATs"; rows[5].answer = "a goat"; rows[5].question = "what?"; rows[7].question = "a Goat?"; rows[7].answer = "yes";
    rows.push(row("gone_lesson", { title: "Goat keeping" }));
    return { rows: rows, keys: keys };
  }
  await check("25 rows: the count, 20 shown, Show more shows all 25", async function () {
    var m = await many(), p = await cards(null, m.rows);
    var b = opened(p), a = lrows(p).length, c = count(p), more = T.button(b, "Show more");
    var sum = b.querySelector("summary").textContent;
    if (more) more.click();
    return [sum === "Saved lessons (25)" && c === "25 lessons, 2 practice questions" && a === 20 && !!more && lrows(p).length === 25, [sum, c, a, lrows(p).length]];
  });
  await check("find: \"goat\" finds a row by its title, one by its note, one by its question, one by its answer, whatever the capitals", async function () {
    var m = await many(), p = await cards(null, m.rows);
    opened(p); find(p, "goat");
    var r = lrows(p), t = r.map(function (e) { return e.textContent; }).join("|");
    return [r.length === 4 && /Goat keeping/.test(t) && /about GOATs/.test(t) && /a Goat\?/.test(t) && /what\?/.test(t) && count(p) === "4 lessons, 2 practice questions", [r.length, count(p)]];
  });
  await check("find: what matches nothing shows no row; emptied, the first 20 are back", async function () {
    var m = await many(), p = await cards(null, m.rows);
    opened(p); find(p, "zebra"); var a = lrows(p).length, c = count(p); find(p, "");
    return [a === 0 && c === "0 lessons" && lrows(p).length === 20, [a, c, lrows(p).length]];
  });
  var BAD = "<img src=x onerror=\"window.hit=1\">\nsecond <b>line</b>";
  await check("a person's words are letters, never HTML: note, question and title; the note keeps its lines; the answer is not shown", async function () {
    var p = await cards(null, [row(TA, { note: BAD, q: "<img src=y>?", a: "SECRETANSWER" }), row("gone_lesson", { title: "<img src=z>", note: "n" })]);
    var b = opened(p), t = b.textContent;
    var wrap = all(b, ".ln-row *").some(function (e) { return e.textContent === BAD && (e.style.whiteSpace === "pre-wrap" || p.w.getComputedStyle(e).whiteSpace === "pre-wrap"); }) || /pre-wrap/.test(all(p.d, "style").map(function (s) { return /\.ln-/.test(s.textContent) ? s.textContent : ""; }).join());
    return [!b.querySelector("img, b") && t.indexOf(BAD) >= 0 && t.indexOf("Question: <img src=y>?") >= 0 && t.indexOf("<img src=z>") >= 0 && t.indexOf("SECRETANSWER") < 0 && wrap, [!b.querySelector("img"), wrap, t.slice(0, 200)]];
  });
  await check("a lesson that is not in this copy: its title, the words for it, its note and Remove, and no button to open it", async function () {
    var p = await cards(null, [row("gone_lesson", { title: "Old lesson", note: "my old note" })]);
    opened(p);
    var r = lrows(p)[0], t = r.textContent;
    return [t.indexOf("Old lesson (not in this copy of Lantern)") >= 0 && t.indexOf("my old note") >= 0 && !!r.querySelector("button.ln-remove") && !r.querySelector("button.ln-open"), t];
  });

  // --- the deck --------------------------------------------------------------------------------------------------
  var PAIRS = [row(TA, { q: "q", a: "a", note: "n1" }), row(TB, { q: "q", a: "a" }), row(TC, { q: "q2", a: "  " }), row("gone_lesson", { q: " q3 ", a: "a3" })];
  await check("deck: the same pair once, a question with no answer left out, trimmed: \"Make a deck (2 cards)\", made and opened", async function () {
    var p = await cards(null, PAIRS);
    opened(p);
    var btn = deckBtn(p);
    if (!btn) return [false, "no button.ln-deck"];
    var label = btn.textContent, said = box(p).textContent.indexOf(COPY) >= 0;
    btn.click(); await sleep(60);
    var d = disk(p, DECKS) || {}, ids = Object.keys(d), deck = d[ids[0]] || { cards: [] };
    var pairs = JSON.stringify(deck.cards.map(function (c) { return [c.f, c.b]; }));
    return [label === "Make a deck (2 cards)" && said && ids.length === 1 && deck.title === "Lesson practice " + p.L.today() && pairs === JSON.stringify([["q", "a"], ["q3", "a3"]]) && !!T.button(main(p), "\u2190 Decks"),
      [label, said, deck.title, pairs]];
  });
  await check("deck: changing and removing a note afterwards leaves the deck on the disk the same", async function () {
    var p = await cards(null, PAIRS);
    opened(p); deckBtn(p).click(); await sleep(60);
    var before = raw(p, DECKS);
    N(p).put(TA, { question: "new", answer: "new" }); N(p).remove(TB);
    return [!!before && raw(p, DECKS) === before, before && before.slice(0, 120)];
  });
  await check("deck: made of the rows the find box shows, \"(1 card)\"", async function () {
    var p = await cards(null, PAIRS);
    opened(p); find(p, "a3");
    var btn = deckBtn(p), label = btn.textContent;
    btn.click(); await sleep(60);
    var d = disk(p, DECKS), deck = d[Object.keys(d)[0]];
    return [label === "Make a deck (1 card)" && deck.cards.length === 1 && deck.cards[0].f === "q3", [label, deck.cards.length]];
  });
  await check("deck: no button where no row has both a question and an answer", async function () {
    var p = await cards(null, [row(TA, { q: "only", note: "n" })]);
    opened(p);
    return [!deckBtn(p) && lrows(p).length === 1, box(p).textContent];
  });

  // --- Remove ------------------------------------------------------------------------------------------------------
  var TWO = [row(TA, { note: "first" }), row(TB, { note: "second" })];
  await check("Remove asks, naming the lesson; refused, nothing goes", async function () {
    var p = await cards(null, TWO);
    opened(p);
    var btn = lrows(p)[0].querySelector("button.ln-remove"), before = raw(p, K);
    p.yes = false; btn.click(); await sleep(30);
    var t = titleOf(p, TA);
    return [p.asked.length === 1 && p.asked[0].indexOf("your note and practice question on \u201c" + t + "\u201d") >= 0 && btn.textContent === "Remove" && btn.getAttribute("aria-label") === "Remove " + t && raw(p, K) === before && lrows(p).length === 2,
      [p.asked, btn.getAttribute("aria-label")]];
  });
  await check("Remove accepted: that row goes and no other, the list is drawn again, the decks untouched", async function () {
    var p = await cards(null, TWO, { prefill: { "cards.decks": DECK } });
    opened(p);
    var decks = raw(p, DECKS);
    lrows(p)[0].querySelector("button.ln-remove").click(); await sleep(30);
    var d = disk(p, K);
    return [d.length === 1 && d[0].key === TB && lrows(p).length === 1 && box(p).querySelector("summary").textContent === "Saved lessons (1)" && box(p).open && raw(p, DECKS) === decks, [d, lrows(p).length]];
  });
  await check("Remove that is not saved on the device says so", async function () {
    var p = await cards(null, TWO);
    opened(p);
    var n = N(p), was = n.remove;
    n.remove = function (k) { was.call(n, k); return "memory"; };
    lrows(p)[0].querySelector("button.ln-remove").click(); await sleep(30);
    return [(count(p) || "").indexOf(NOTSAVED) >= 0, count(p)];
  });

  // --- open, and the list kept up to date ----------------------------------------------------------------------------
  await check("a lesson opened from the list, its note changed, closed: the list has the new note; the find words and the open box stay", async function () {
    var p = await cards(null, [row(TA, { note: "old goat" }), row(TB, { note: "other" })]);
    opened(p); find(p, "goat");
    var b = lrows(p)[0].querySelector("button.ln-open"), name = b && b.textContent;
    b.click();
    var ov = p.d.querySelector(".lesson-overlay");
    if (!ov) return [false, "no lesson opened"];
    var at = ov.getAttribute("aria-label");
    N(p).put(TA, { note: "new goat" });
    T.button(ov, "Close").click(); await sleep(30);
    var bx = box(p), i = bx.querySelector("input.ln-find"), t = lrows(p).map(function (e) { return e.textContent; }).join();
    return [name === titleOf(p, TA) && at === titleOf(p, TA) && /new goat/.test(t) && !/old goat/.test(t) && i.value === "goat" && bx.open && lrows(p).length === 1 && all(p.d, "details.ln-saved").length === 1,
      [name, at, t, i.value, bx.open]];
  });
  await check("Search: \"saved lessons\" finds one entry, which opens Flashcards with the box open, that one time", async function () {
    var p = await cards(null, TWO);
    await go(p, "search");
    var i = p.d.querySelector("input[aria-label='Search']");
    type(p, i, "saved lessons");
    var hits = all(p.d, ".list .item").filter(function (e) { return e.querySelector(".t").textContent === "Saved lessons"; });
    if (hits.length !== 1) return [false, ["entries named Saved lessons", hits.length]];
    var n = all(p.d, ".list .item").length, hint = hits[0].querySelector(".s").textContent;
    hits[0].click(); await sleep(60);
    var first = box(p).open, hash = p.w.location.hash;
    await go(p, "search"); await go(p, "cards");
    return [n === 1 && hint === "Your lesson notes and practice questions, in Flashcards" && hash === "#cards" && first && !box(p).open, [n, hint, hash, first, box(p).open]];
  });
  await check("hold: a word that is only in a note, a question or a saved title finds nothing in Search", async function () {
    var p = await cards(null, [row(TA, { note: "qqnoteword", q: "qqquestionword", a: "a" }), row("gone_lesson", { title: "qqtitleword" })]);
    await go(p, "search");
    var i = p.d.querySelector("input[aria-label='Search']"), n = ["qqnoteword", "qqquestionword", "qqtitleword"].map(function (w) { type(p, i, w); return all(p.d, ".list .item").length; });
    var idx = JSON.stringify(p.L.suite.entries());
    return [n.join() === "0,0,0" && idx.indexOf("qqnoteword") < 0 && idx.indexOf("qqtitleword") < 0, n];
  });

  // --- the page to give away ----------------------------------------------------------------------------------------
  var MIX = [row(TA, { note: "goat" }), row("gone_lesson", { title: "Gone", note: "goat" }), row(TB, { note: "x" }), row(TC, { note: "goat" })];
  await check("without lessonPack there is no button.ln-pack", async function () {
    var p = await cards(T.cut(JS, ["LESSON_PACK"]), MIX, { setup: function (p) { delete p.L.lessonPack; } });
    var b = opened(p);
    return [!packBtn(p) && b.textContent.indexOf(PACKSAY) < 0 && lrows(p).length === 4, b.textContent.slice(0, 200)];
  });
  await check("with lessonPack: the button and its words; save is given the keys shown, in order, those not here left out", async function () {
    var got = [], p = await cards(null, MIX, { setup: function (p) { p.L.lessonPack = p.L.lessonPack || {}; p.L.lessonPack.save = function (keys) { got.push(Array.prototype.slice.call(keys).join()); return true; }; } });
    var b = opened(p), btn = packBtn(p);
    if (!btn) return [false, "no button.ln-pack"];
    var label = btn.textContent, said = b.textContent.indexOf(PACKSAY) >= 0;
    btn.click(); find(p, "goat"); packBtn(p).click();
    return [label === PACKBTN && said && got.join("|") === [TA, TB, TC].join() + "|" + [TA, TC].join(), [label, said, got]];
  });
  await check("with no matching lesson that is here, there is no page button", async function () {
    var p = await cards(null, [row("gone_lesson", { title: "Gone", note: "n" })], { setup: function (p) { p.L.lessonPack = { save: function () { return true; }, html: function () { return ""; } }; } });
    opened(p);
    return [lrows(p).length === 1 && !packBtn(p), lrows(p).length];
  });

  // --- what was there stays -----------------------------------------------------------------------------------------
  await check("hold: a deck deleted: Undo delete stands before the list and puts it back", async function () {
    var p = await cards(null, TWO, { prefill: { "cards.decks": DECK } });
    var before = JSON.stringify(disk(p, DECKS).a);
    T.button(main(p).querySelector(":scope > .list"), "Delete").click(); await sleep(40);
    var u = p.d.querySelector("#del-undo"), b = p.d.querySelector("#del-undo-btn");
    var placed = !!u && !!(u.compareDocumentPosition(main(p).querySelector(":scope > .list")) & 4) && /Flashcards remember|cards/.test(main(p).querySelector(":scope > .list").textContent);
    if (b) b.click(); await sleep(60);
    return [placed && JSON.stringify((disk(p, DECKS) || {}).a) === before && /Swahili/.test(main(p).querySelector(":scope > .list").textContent) && !p.errs.length, [placed, p.errs]];
  });
  await check("after that Undo there is still one Saved lessons box", async function () {
    var p = await cards(null, TWO, { prefill: { "cards.decks": DECK } });
    T.button(main(p).querySelector(":scope > .list"), "Delete").click(); await sleep(40);
    p.d.querySelector("#del-undo-btn").click(); await sleep(60);
    return [all(p.d, "details.ln-saved").length === 1, all(p.d, "details.ln-saved").length];
  });
  await check("hold: with LESSON_NOTES cut out there is no box and no page error", async function () {
    var p = await cards(T.cut(T.JS, ["LESSON_NOTES", "LESSON_PACK"]), [row(TA, { note: "n" })]);
    return [!p.d.querySelector(".ln-saved") && !p.errs.length && sig(main(p)).indexOf("DIV.toolbar,DIV.list") === 0, [sig(main(p)), p.errs]];
  });
  await check("hold: with LESSON_SAVED cut out Flashcards opens with no page error", async function () {
    var p = await cards(T.cut(JS, ["LESSON_SAVED"]), [row(TA, { note: "n" })]);
    return [!p.d.querySelector(".ln-saved") && !p.errs.length, p.errs];
  });

  await T.notMoved();
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
