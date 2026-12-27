// lesson_notes_1268.js -- order u1 of 2026-12-26 (LESSON_NOTES: a note and a practice question on a lesson, and what
// sources it lists), written before it was built. agent/orders/2026-12-26-study/. "hold" rows are right today and
// must stay so. Usage: node tests/lesson_notes_1268.js [candidate inner source]   (or LANTERN_INNER=...)
"use strict";
var T = require("./lesson_study_1268_shared.js");
var JS = T.JS, ok = T.ok, check = T.check, part = T.part, boot = T.boot, disk = T.disk, raw = T.raw, all = T.all, sleep = T.sleep, type = T.type, big = T.big;
var LABEL = "LESSON NOTES";

var NONE = "This lesson has no list of sources that Lantern can show here. That does not mean it is wrong. Look in its own words: some lessons say there what they were taken from.";   // by the ruling of 2026-12-26, round 2
var NOLIST = /no list of sources/;
var LISTED = "This lesson lists its sources:", INTEXT = "This lesson names its source in its own text:";
var MANURE = "Source: United States federal regulations, 7 CFR 205.203(c); USDA (AMS), Soil Building - Manures and Composts.";
var SAVED = "Saved.";
var NOTSAVED = "Not saved on this device: kept only until Lantern is closed. Export a backup now.";
var UNREAD = "Your saved lessons cannot be read on this device, so nothing was changed there and this is not saved.";
var PAIR = "A practice question needs its answer too.";
var FOOT = "Saved as you type, on this device only. Find your notes in Flashcards, under Saved lessons. Anyone who uses Lantern in this browser can read them.";
var PRACTISE = "To practise from memory, write one question and its answer in your own words.";
var TOOLTIP = "Your own note on this lesson, a question to practise, and the sources it lists";
var K = "study.lessons";

function N(p) { if (!p.L.lessonNotes) throw new Error("Lantern.lessonNotes is missing"); return p.L.lessonNotes; }
function overlays(p) { return all(p.d, ".lesson-overlay"); }
function top(p) { var o = overlays(p); return o[o.length - 1] || null; }
function head(ov) { return all(ov, ".guide-head button").map(function (b) { return b.textContent; }); }
function tool(ov) { return T.button(ov.querySelector(".guide-head"), "Notes"); }
function openPanel(p, key) {
  p.L.mathLessons.open(key);
  var ov = top(p), b = ov && tool(ov);
  if (!b) throw new Error("no Notes button in the head of " + key);
  b.click();
  var panel = ov.querySelector(".ln-panel");
  if (!panel) throw new Error("no .ln-panel after Notes");
  return { ov: ov, b: b, panel: panel, body: ov.querySelector(".lesson-body"),
    note: panel.querySelector("textarea.ln-note"), q: panel.querySelector("textarea.ln-q"), a: panel.querySelector("textarea.ln-a"),
    keep: panel.querySelector("button.ln-keep"), state: panel.querySelector("p.ln-state") };
}
function close(ov) { T.button(ov, "Close").click(); }
function shut(p) { overlays(p).forEach(close); }
function rows(p) { return disk(p, K) || []; }
function fields(x) { return [x.note.value, x.q.value, x.a.value]; }
function focusin(p, el) { var e = p.d.createEvent("Event"); e.initEvent("focusin", true, false); el.dispatchEvent(e); }
function kinds(p, keys) {
  var out = { listed: [], text: [], none: [], other: [] };
  keys.forEach(function (k) { var s = N(p).source(k); (out[s.kind] || out.other).push(k); });
  return out;
}
function keysOf(p) { return p.L.mathLessons.list().map(function (l) { return l.key; }); }

(async function () {
  ok("LESSON_NOTES is in the file", T.has(JS, "LESSON_NOTES"));

  // --- what sources a lesson lists ----------------------------------------------------------------------------
  await check("source: of 311 lessons 42 are listed, 1 names it in its text, 268 none", async function () {
    var p = await boot(JS), k = kinds(p, keysOf(p));
    return [k.listed.length === 42 && k.text.length === 1 && k.none.length === 268 && !k.other.length,
      [k.listed.length, k.text.length, k.none.length, k.other.length]];
  });
  await check("source: every Health lesson is listed, and no other", async function () {
    var p = await boot(JS), keys = keysOf(p), k = kinds(p, keys), h = keys.filter(function (x) { return /^health_/.test(x); });
    return [h.length === 42 && h.slice().sort().join() === k.listed.slice().sort().join(), [h.length, k.listed.length]];
  });
  await check("source: a listed lesson's text is its sources field, character for character, all 42", async function () {
    var p = await boot(JS), ML = p.L.mathLessons, bad = [], n = 0;
    keysOf(p).forEach(function (key) {
      var f = ML.get(key).sources; if (!f) return;
      n++; var s = N(p).source(key);
      if (s.kind !== "listed" || s.text !== f) bad.push(key);
    });
    return [n === 42 && !bad.length, [n, bad.slice(0, 5)]];
  });
  await check("source: farm_manure names its source in its own text, and is not said to have none", async function () {
    var p = await boot(JS), s = N(p).source("farm_manure");
    return [s.kind === "text" && s.text === MANURE, s];
  });
  // a lesson with no list and no "Source:" line carries the sentence as its text, by the ruling of 2026-12-26, round 2; an unknown key still ""
  var TRAPS = [
    ["\"Near its source: a spring\" (a small s) is none", "<p>Near its source: a spring.</p>", null, "none", NONE],
    ["\"Sources of light are many\" is none", "<p>Sources of light are many.</p><ul><li>Source of the Nile</li></ul>", null, "none", NONE],
    ["two paragraphs with a source are joined by a line break", "<p>Source: A, 1.</p><p>more</p><p>Source: B, 2.</p>", null, "text", "Source: A, 1.\nSource: B, 2."],
    ["the words run from Source to the end of its paragraph", "<p>Figures from two places. Sources: C and D.</p>", null, "text", "Sources: C and D."],
    ["\"Source: X\" in a list item gives that item alone", "<ul><li>one</li><li>Source: X</li><li>three</li></ul>", null, "text", "Source: X"],
    ["a paragraph inside a list item is said once", "<ul><li><p>Source: Y</p></li></ul>", null, "text", "Source: Y"],
    ["a sources field of blanks only is none", "<p>nothing</p>", "   \n ", "none", NONE],
    ["a sources field comes before words in the text, trimmed and whole", "<p>Source: in the text</p>", "  Sources: the field.  ", "listed", "Sources: the field."]
  ];
  for (var i = 0; i < TRAPS.length; i++) await (async function (t) {
    await check("source trap: " + t[0], async function () {
      var p = await boot(JS);
      p.L.mathLessons.add("zz_trap", "Trap", t[1], t[2] === null ? undefined : { sources: t[2] });
      var s = N(p).source("zz_trap");
      return [s.kind === t[3] && s.text === t[4], s];
    });
  })(TRAPS[i]);
  await check("source trap: an unknown key is none, with no text", async function () {
    var p = await boot(JS), s = N(p).source("no_such_lesson");
    return [s.kind === "none" && s.text === "", s];
  });

  // --- what every lesson's panel says -------------------------------------------------------------------------
  await part("the panels of all 311", async function () {
    var p = await boot(JS), ML = p.L.mathLessons, wrong = [], claims = [], n = { listed: 0, text: 0, none: 0 }, seen = 0;
    var threw = null;
    try {
      keysOf(p).forEach(function (key) {
        var x = openPanel(p, key), s = x.panel.querySelector("p.ln-source"), g = ML.get(key);
        var kind = s && s.getAttribute("data-kind"), all_ = x.panel.textContent, want = g.sources ? "listed" : key === "farm_manure" ? "text" : "none";
        seen++;
        if (kind in n) n[kind]++;
        if (kind !== want) wrong.push([key, kind]);
        var block = s ? s.parentNode === x.panel ? all_ : all_ : "";
        if (want === "listed" && !(block.indexOf(LISTED) >= 0 && block.indexOf(g.sources) >= 0 && !NOLIST.test(block))) wrong.push([key, "words"]);
        if (want === "text" && !(block.indexOf(INTEXT) >= 0 && block.indexOf(MANURE) >= 0 && !NOLIST.test(block))) wrong.push([key, "words"]);
        if (want === "none" && block.indexOf(NONE) < 0) wrong.push([key, "words"]);
        // Lantern's own words, the lesson's own sources taken away: nothing says it was checked
        var own = all_.split(g.sources || "\u0000").join(" ").split(MANURE).join(" ").split(NONE).join(" ")   /* by the ruling of 2026-12-26, round 2 */;
        if (/verified|reviewed|hecked/i.test(own)) claims.push([key, own.match(/.{0,30}(verified|reviewed|hecked).{0,30}/i)[0]]);
        close(x.ov);
      });
    } catch (e) { threw = String(e.message).slice(0, 160); }
    ok("panel: each of the 311 says its kind (42 listed with the sources whole, 1 in its text, 268 none, each in the fixed words)",
      !threw && !wrong.length && n.listed === 42 && n.text === 1 && n.none === 268, threw || [n, wrong.slice(0, 4)]);
    ok("panel: nothing Lantern adds says that a lesson was checked, verified or reviewed", !threw && seen === 311 && !claims.length, threw || claims.slice(0, 4));
    ok("panel: all of them with no page error", !threw && !p.errs.length, threw || p.errs.slice(0, 3));
    T.closeAll();
  });

  // --- the button and the panel --------------------------------------------------------------------------------
  await check("head: health_cpr reads Print, Notes, Close, with the button's title", async function () {
    var p = await boot(JS); p.L.mathLessons.open("health_cpr");
    var ov = top(p), b = tool(ov);
    return [head(ov).join("|") === "Print|Notes|Close" && !!b && b.getAttribute("title") === TOOLTIP, [head(ov), b && b.title]];
  });
  await check("Notes: the panel is the body's first child, a named section with the focus; the lesson's own nodes are as they were", async function () {
    var p = await boot(JS); p.L.mathLessons.open("health_cpr");
    var ov = top(p), body = ov.querySelector(".lesson-body"), before = body.innerHTML, first = body.firstChild, b = tool(ov);
    if (!b) return [false, "no Notes button"];
    b.click();
    var panel = body.firstElementChild;
    var rest = all(body, ".ln-panel").length === 1 && body.childNodes[1] === first;
    var copy = body.cloneNode(true); copy.removeChild(copy.querySelector(".ln-panel"));
    var good = panel.tagName === "SECTION" && panel.className.split(/\s+/).indexOf("ln-panel") >= 0 && panel.getAttribute("aria-label") === "Your notes on this lesson" &&
      panel.getAttribute("tabindex") === "-1" && p.d.activeElement === panel && panel.querySelector("p.ln-source").getAttribute("data-kind") === "listed";
    return [good && rest && copy.innerHTML === before, [panel.tagName, panel.className, p.d.activeElement && p.d.activeElement.tagName, rest, copy.innerHTML === before]];
  });
  await check("Notes pressed again hides the panel, a third time shows it; aria-expanded true, false, true; only one panel", async function () {
    var p = await boot(JS), x = openPanel(p, "health_cpr"), seen = [];
    function now() { var e = x.panel, hidden = e.hidden || e.style.display === "none"; seen.push((hidden ? "hidden" : "shown") + " " + x.b.getAttribute("aria-expanded")); }
    now(); x.b.click(); now(); x.b.click(); now();
    return [seen.join() === "shown true,hidden false,shown true" && all(x.ov, ".ln-panel").length === 1, seen];
  });
  await check("the panel holds, in order: the source, the note (4 rows), the practice words, question (1 row), answer (2), Keep, the state, the foot", async function () {
    var p = await boot(JS), x = openPanel(p, "farm_soil");
    var els = [x.panel.querySelector("p.ln-source"), x.note, x.q, x.a, x.keep, x.state];
    var order = els.every(function (e, i) { return e && (!i || (els[i - 1].compareDocumentPosition(e) & 4)); });
    var labels = [x.note, x.q, x.a].map(function (e) { return e.labels && e.labels[0] ? e.labels[0].textContent.trim() : null; });
    var t = x.panel.textContent;
    var good = order && labels.join() === "My note,Question,Answer" && x.note.rows === 4 && x.q.rows === 1 && x.a.rows === 2 && x.keep.textContent === "Keep this lesson in my list" &&
      !x.keep.disabled && x.state.getAttribute("role") === "status" && x.state.textContent === "" && t.indexOf(PRACTISE) >= 0 && t.indexOf(FOOT) > t.indexOf(PRACTISE);
    return [good, [order, labels, x.state && x.state.textContent]];
  });
  await check("LOOK: the printer does not get the panel; the fields' text is 16 px and the buttons at least 40 px high", async function () {
    var p = await boot(JS), x = openPanel(p, "farm_soil");
    var css = all(p.d, "style").map(function (s) { return s.textContent; }).filter(function (s) { return s.indexOf(".ln-") >= 0; }).join("\n");
    return [!!x && /@media\s+print[\s\S]*\.ln-panel[^{}]*\{[^{}]*display\s*:\s*none\s*!important/.test(css) && /16px/.test(css) && /min-height\s*:\s*4\dpx/.test(css), css.slice(0, 200)];
  });
  await check("links: a lesson with no source offers Weighing evidence and The scientific loop", async function () {
    var p = await boot(JS), x = openPanel(p, "farm_soil");
    var l = all(x.panel, "button[data-lesson]").map(function (b) { return b.getAttribute("data-lesson") + "=" + b.textContent; });
    return [x.panel.textContent.indexOf("How to weigh a claim:") >= 0 && l.join() === "mind_evidence=Weighing evidence,mind_method=The scientific loop", l];
  });
  await check("links: in mind_evidence the link to itself is not there; a tap on the other opens that lesson", async function () {
    var p = await boot(JS), x = openPanel(p, "mind_evidence");
    var l = all(x.panel, "button[data-lesson]");
    if (l.length !== 1 || l[0].getAttribute("data-lesson") !== "mind_method") return [false, l.map(function (b) { return b.getAttribute("data-lesson"); })];
    l[0].click();
    var o = overlays(p);
    return [o.length === 2 && o[1].getAttribute("aria-label") === "The scientific loop", o.map(function (v) { return v.getAttribute("aria-label"); })];
  });
  await check("links: with neither lesson in the copy, the words How to weigh a claim are not there either", async function () {
    var p = await boot(JS), ML = p.L.mathLessons, get = ML.get, has = ML.has, list = ML.list, no = /^mind_(evidence|method)$/;
    ML.get = function (k) { return no.test(k) ? null : get(k); };
    ML.has = function (k) { return !no.test(k) && has(k); };
    ML.list = function () { return list().filter(function (l) { return !no.test(l.key); }); };
    var x = openPanel(p, "farm_soil");
    return [!x.panel.querySelector("button[data-lesson]") && x.panel.textContent.indexOf("How to weigh a claim") < 0, x.panel.textContent.slice(0, 200)];
  });

  // --- a note is a person's work -------------------------------------------------------------------------------
  var WAYS = {
    "Close": function (p, ov) { close(ov); },
    "Escape": function (p) { var e = p.d.createEvent("Event"); e.initEvent("keydown", true, true); e.key = "Escape"; p.d.dispatchEvent(e); },
    "a tap beside the lesson": function (p, ov) { ov.click(); }
  };
  for (var way in WAYS) await (async function (way) {
    await check("saving: typed, then " + way + " at once: on the disk as one whole row, and nothing was asked", async function () {
      var p = await boot(JS), x = openPanel(p, "farm_soil");
      type(p, x.note, "Goats: 2");
      var at = JSON.stringify(rows(p));
      WAYS[way](p, x.ov);
      var r = rows(p), row = r[0] || {};
      var want = { key: "farm_soil", title: p.L.mathLessons.get("farm_soil").title, day: p.L.today(), note: "Goats: 2", question: "", answer: "", kept: false };
      var good = r.length === 1 && Object.keys(row).sort().join() === Object.keys(want).sort().join() && Object.keys(want).every(function (k) { return row[k] === want[k]; });
      return [good && at === JSON.stringify(r) && !overlays(p).length && !p.asked.length, [r, p.asked, overlays(p).length]];
    });
  })(way);
  await check("saving: every key of the note, the question and the answer reaches the disk", async function () {
    var p = await boot(JS), x = openPanel(p, "farm_soil"), seen = [];
    ["G", "Go", "Goa"].forEach(function (v) { type(p, x.note, v); seen.push((rows(p)[0] || {}).note); });
    type(p, x.q, "How many?"); seen.push((rows(p)[0] || {}).question);
    type(p, x.a, "Two"); seen.push((rows(p)[0] || {}).answer);
    return [seen.join("|") === "G|Go|Goa|How many?|Two" && x.state.textContent === SAVED && rows(p).length === 1, [seen, x.state.textContent]];
  });
  await check("saving: with only a question the line says that a practice question needs its answer too", async function () {
    var p = await boot(JS), x = openPanel(p, "farm_soil"), seen = [];
    type(p, x.q, "How many?"); seen.push(x.state.textContent);
    type(p, x.a, "Two"); seen.push(x.state.textContent);
    type(p, x.q, ""); seen.push(x.state.textContent);
    return [seen.join("|") === SAVED + " " + PAIR + "|" + SAVED + "|" + SAVED + " " + PAIR, seen];
  });
  await check("saved: opened again and after the page is loaded again from the same storage, the three fields hold what was typed", async function () {
    var note = "line one\nline two \"q\" 'r' <b>x</b> \ud83d\udc10 " + big(5000), q = "  <i>Q</i>\n\"two\"  ", a = "a\u2019s\nanswer";
    var p = await boot(JS), x = openPanel(p, "farm_soil");
    type(p, x.note, note); type(p, x.q, q); type(p, x.a, a);
    close(x.ov);
    var again = fields(openPanel(p, "farm_soil"));
    var p2 = await boot(JS, { raw: T.snapshot(p) }), reload = fields(openPanel(p2, "farm_soil"));
    var want = JSON.stringify([note, q, a]);
    return [JSON.stringify(again) === want && JSON.stringify(reload) === want, [JSON.stringify(again) === want, JSON.stringify(reload) === want]];
  });
  await check("saving: a note typed and then emptied leaves no row", async function () {
    var p = await boot(JS), x = openPanel(p, "farm_soil");
    type(p, x.note, "a"); var n = rows(p).length; type(p, x.note, "  ");
    return [n === 1 && rows(p).length === 0, [n, rows(p)]];
  });
  await check("Keep: the row is made with kept true, the button reads In your list and is off; emptying a note leaves the row", async function () {
    var p = await boot(JS), x = openPanel(p, "farm_soil");
    x.keep.click();
    var r = rows(p), first = r.length === 1 && r[0].kept === true && x.keep.disabled && x.keep.textContent === "In your list";
    type(p, x.note, "a"); type(p, x.note, "");
    close(x.ov);
    var y = openPanel(p, "farm_soil");
    return [first && rows(p).length === 1 && rows(p)[0].kept === true && rows(p)[0].note === "" && y.keep.disabled, [rows(p), y.keep.textContent]];
  });
  var OLD = [{ key: "farm_soil", day: "2026-12-19", note: "n", question: "q", answer: "a" }, { key: "ratio_intro", day: "2026-12-19", note: "", question: "", answer: "" }];
  await check("1.25.0's rows open: both are listed, the one with three blank texts as kept", async function () {
    var p = await boot(JS, { prefill: { "study.lessons": OLD } }), l = N(p).list(), g = N(p).get("farm_soil");
    var good = l.map(function (r) { return r.key; }).join() === "farm_soil,ratio_intro" && l[1].kept === true && l[0].here === true && g.note === "n" && g.question === "q" && g.answer === "a" && g.day === "2026-12-19";
    var x = openPanel(p, "farm_soil"), y = openPanel(p, "ratio_intro");
    return [good && fields(x).join() === "n,q,a" && y.keep.disabled && raw(p, K) === JSON.stringify(OLD), [l, fields(x)]];
  });
  var ODD = [{ key: "gone_lesson", title: "A lesson of another copy", day: "2026-01-02", note: "keep me", question: "", answer: "", kept: false }, null,
    { key: "ratio_intro", day: "2026-12-19", note: "x", question: "", answer: "", extra: { a: [1] } }, "a stray string"];
  await check("another's rows: after a put, a row of an unknown lesson, a null, a stray and a row with a field more are all unchanged", async function () {
    var p = await boot(JS, { prefill: { "study.lessons": ODD } }), r = N(p).put("farm_soil", { note: "new" }), d = rows(p);
    var texts = d.map(function (v) { return JSON.stringify(v); });
    var good = r === "saved" && d.length === 5 && d[0] && d[0].key === "farm_soil" && ODD.every(function (v, i) { return texts[i + 1] === JSON.stringify(v); });
    var l = N(p).list(), gone = l.filter(function (v) { return v.key === "gone_lesson"; })[0];
    return [good && !!gone && gone.here === false && gone.title === "A lesson of another copy" && l.length === 3, [r, d, l]];
  });
  await check("put: what it does not hold stays, texts are not trimmed or cut, the row goes to the front with today's day and the title", async function () {
    var p = await boot(JS, { prefill: { "study.lessons": OLD } }), note = "  " + big(3000) + "  ";
    N(p).put("ratio_intro", { note: note }); N(p).put("ratio_intro", { question: "Q" });
    var d = rows(p), r = d[0];
    return [r.key === "ratio_intro" && r.note === note && r.question === "Q" && r.day === p.L.today() && r.title === p.L.mathLessons.get("ratio_intro").title && d.length === 2 && JSON.stringify(d[1]) === JSON.stringify(OLD[0]), [r.note.length, r.question, r.day, d.length]];
  });
  await check("put and remove: 'saved'; three blank texts not kept take the row out; remove takes that row and no other; get of none is null", async function () {
    var p = await boot(JS, { prefill: { "study.lessons": OLD } }), n = N(p);
    var a = n.put("farm_soil", { note: "", question: " ", answer: "" }), one = rows(p).map(function (r) { return r.key; }).join();
    n.put("farm_soil", { note: "z" });
    var b = n.remove("farm_soil"), two = rows(p).map(function (r) { return r.key; }).join();
    return [a === "saved" && b === "saved" && one === "ratio_intro" && two === "ratio_intro" && n.get("farm_soil") === null, [a, one, b, two]];
  });
  await check("two rows with one key: the first counts, and a put leaves one", async function () {
    var p = await boot(JS, { prefill: { "study.lessons": [{ key: "farm_soil", day: "2026-12-02", note: "first", question: "", answer: "", kept: false }, { key: "farm_soil", day: "2026-12-01", note: "second", question: "", answer: "", kept: false }] } });
    var g = N(p).get("farm_soil").note;
    N(p).put("farm_soil", { answer: "a" });
    var d = rows(p);
    return [g === "first" && d.length === 1 && d[0].note === "first" && d[0].answer === "a", [g, d]];
  });
  await check("rows are copies; onChange hears every put and remove; a listener that throws harms neither the write nor the others", async function () {
    var p = await boot(JS), n = N(p), heard = 0;
    n.onChange(function () { throw new Error("listener"); }); n.onChange(function () { heard++; });
    var a = n.put("farm_soil", { note: "n" });
    var g = n.get("farm_soil"); g.note = "changed by the caller";
    var l = n.list(); l[0].note = "too";
    var still = n.get("farm_soil").note === "n";
    n.remove("farm_soil");
    return [a === "saved" && still && heard === 2 && rows(p).length === 0, [a, still, heard]];
  });
  await check("titles with an entity are decoded in the rows", async function () {
    var p = await boot(JS), ML = p.L.mathLessons;
    var keys = ML.list().filter(function (l) { return /&[a-z0-9#]+;/i.test(l.title); }).map(function (l) { return l.key; });
    keys.forEach(function (k) { N(p).put(k, { note: "n" }); });
    var bad = N(p).list().filter(function (r) { return /&[a-z0-9#]+;/i.test(r.title); }).map(function (r) { return r.title; });
    var g = N(p).get("geo_pythag");
    return [keys.length > 0 && N(p).list().length === keys.length && !bad.length && g.title.indexOf("a\u00b2") >= 0, [keys, bad, g && g.title]];
  });
  var BROKEN = { "broken text": "{broken", "an object and not a list": "{\"a\":1}" };
  for (var name in BROKEN) await (async function (name) {
    var text = BROKEN[name];
    await check("unreadable (" + name + "): readable false, list empty, put and remove 'unreadable', the disk byte for byte", async function () {
      var p = await boot(JS, { raw: { "study.lessons": text } }), n = N(p);
      var got = [n.readable(), n.list().length, n.put("farm_soil", { note: "x" }), n.remove("farm_soil")];
      return [got.join() === "false,0,unreadable,unreadable" && raw(p, K) === text, [got, raw(p, K)]];
    });
    await check("unreadable (" + name + "): the panel says it at opening, the fields are read-only, Keep is off, typing writes nothing", async function () {
      var p = await boot(JS, { raw: { "study.lessons": text } }), x = openPanel(p, "farm_soil");
      var at = x.state.textContent, ro = x.note.readOnly && x.q.readOnly && x.a.readOnly && x.keep.disabled;
      type(p, x.note, "x"); x.keep.click();
      return [at === UNREAD && ro && raw(p, K) === text, [at, ro, raw(p, K)]];
    });
  })(name);
  await check("readable() is true where there is no group yet", async function () {
    var p = await boot(JS);
    return [N(p).readable() === true && N(p).list().length === 0 && raw(p, K) === null, raw(p, K)];
  });
  await check("another window: its row for another lesson is still there after typing here", async function () {
    var p = await boot(JS), x = openPanel(p, "farm_soil"), other = { key: "ratio_intro", title: "r", day: "2026-12-26", note: "from the other window", question: "", answer: "", kept: false };
    type(p, x.note, "a");
    p.w.localStorage.setItem("lantern." + K, JSON.stringify([other].concat(rows(p))));
    type(p, x.note, "ab");
    var d = rows(p), there = d.filter(function (r) { return r.key === "ratio_intro"; })[0], mine = d.filter(function (r) { return r.key === "farm_soil"; })[0];
    return [d.length === 2 && JSON.stringify(there) === JSON.stringify(other) && mine.note === "ab", d];
  });
  await check("another window wrote this lesson: on coming back to the panel the field shows its text, not to be written over", async function () {
    var p = await boot(JS), x = openPanel(p, "farm_soil");
    type(p, x.note, "mine");
    var d = rows(p); d[0].note = "theirs"; d[0].question = "tq";
    p.w.localStorage.setItem("lantern." + K, JSON.stringify(d));
    focusin(p, x.note);
    var seen = fields(x);
    type(p, x.note, seen[0] + "!");
    return [seen.join() === "theirs,tq," && rows(p)[0].note === "theirs!" && rows(p)[0].question === "tq", [seen, rows(p)]];
  });
  await check("storage full: put says 'memory' and the panel says it is not saved", async function () {
    var p = await boot(JS, { quota: 60000 });
    p.w.localStorage.setItem("lantern.other", big(55000));
    var x = openPanel(p, "farm_soil");
    type(p, x.note, big(8000));
    var line = x.state.textContent, r = N(p).put("farm_soil", { answer: "a" });
    return [line === NOTSAVED && r === "memory", [line, r]];
  });
  await check("...then room is made: the line says Saved and the disk has the note", async function () {
    var p = await boot(JS, { quota: 60000 });
    p.w.localStorage.setItem("lantern.other", big(55000));
    var x = openPanel(p, "farm_soil");
    type(p, x.note, big(8000));
    var first = x.state.textContent;
    p.L.store.remove("other");
    await sleep(30);
    var d = rows(p);
    return [first === NOTSAVED && x.state.textContent === SAVED && d.length === 1 && d[0].note === big(8000), [first, x.state.textContent, d.length]];
  });
  await check("storage blocked: put says 'memory', the panel says it is not saved, and the note is there while Lantern is open", async function () {
    var p = await boot(JS, { blocked: true });
    var r = N(p).put("farm_soil", { note: "n" }), x = openPanel(p, "farm_soil");
    type(p, x.note, "nn");
    var line = x.state.textContent; close(x.ov);
    return [r === "memory" && line === NOTSAVED && openPanel(p, "farm_soil").note.value === "nn", [r, line]];
  });

  // --- Backup ---------------------------------------------------------------------------------------------------
  var TWO = [{ key: "farm_soil", title: "t", day: "2026-12-26", note: "a", question: "", answer: "", kept: false }, { key: "ratio_intro", title: "r", day: "2026-12-26", note: "b\nc", question: "q", answer: "x", kept: true }];
  await check("backup: the group is named Lesson notes and practice questions", async function () {
    var p = await boot(JS);
    return [p.L.backupRestore.label(K) === "Lesson notes and practice questions", p.L.backupRestore.label(K)];
  });
  await check("backup: the review says replaces the 2 here with the 1 in the backup", async function () {
    var p = await boot(JS, { prefill: { "study.lessons": TWO } });
    var g = p.L.backupRestore.read(JSON.stringify({ __lantern__: "1", "study.lessons": [TWO[0]] })).groups[0];
    var line = p.L.backupWords.line(g);
    return [line === "Lesson notes and practice questions: replaces the 2 here with the 1 in the backup.", line];
  });
  await check("hold: backup: a group with rows here is not ticked by itself, and is counted", async function () {
    var p = await boot(JS, { prefill: { "study.lessons": TWO } });
    var g = p.L.backupRestore.read(JSON.stringify({ __lantern__: "1", "study.lessons": [TWO[0]] })).groups[0];
    return [g.state === "replace" && g.tick === false && g.count === 1 && g.here === 2, [g.state, g.tick, g.count, g.here]];
  });
  await check("hold: backup: a whole export, erase and restore gives the group back byte for byte", async function () {
    var p = await boot(JS, { prefill: { "study.lessons": TWO } }), S = p.L.store, data = { __lantern__: p.L.version };
    var before = raw(p, K);
    S.keys().forEach(function (k) { var v = S.get(k, null); if (v !== null) data[k] = v; });
    S.keys().forEach(function (k) { S.remove(k); });
    var gone = raw(p, K) === null, a = p.L.backupRestore.apply(p.L.backupRestore.read(JSON.stringify(data)).groups);
    return [gone && a.ok && raw(p, K) === before, [gone, a, raw(p, K) === before]];
  });

  // --- a module dropped -----------------------------------------------------------------------------------------
  await check("hold: with LESSON_NOTES cut out there is no Notes button, no page error, and the lesson opens", async function () {
    var p = await boot(T.cut(JS, ["LESSON_NOTES"]));
    p.L.mathLessons.open("farm_soil");
    return [!!top(p) && !tool(top(p)) && !top(p).querySelector(".ln-panel") && !p.errs.length, [head(top(p)), p.errs]];
  });
  await check("with RESTORE_CORE cut out a note is still saved, with no page error", async function () {
    var p = await boot(T.cut(JS, ["RESTORE_CORE"])), x = openPanel(p, "farm_soil");
    type(p, x.note, "still");
    return [rows(p).length === 1 && rows(p)[0].note === "still" && !p.errs.length, [rows(p), p.errs]];
  });

  await T.notMoved();
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
