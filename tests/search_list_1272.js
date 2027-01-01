// search_list_1272.js -- order d1 of 2026-12-31 (SEARCH: the Search tile's list: every kind, any order of words, buttons
// a keyboard reaches, no silent end at 40, and the hook Lantern.searchFinds), written before it was built.
// agent/orders/2026-12-31-discovery/. "hold" rows are right today and must stay so.
// Usage: node tests/search_list_1272.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js");
var JS = T.JS, check = T.check, all = T.all, sleep = T.sleep;
var LABEL = "SEARCH LIST";

async function search(source, o) {
  var p = await T.boot(source, o);
  await T.go(p, "search");
  p.box = p.d.querySelector("input[aria-label='Search']");
  p.kind = p.d.getElementById("se-kind"); p.list = p.d.getElementById("se-list");
  p.count = function () { var c = p.d.getElementById("se-count"); return c ? c.textContent : "no #se-count"; };
  p.rows = function () { return all(p.d, ".list .item"); };
  p.titles = function () { return p.rows().map(function (r) { return r.querySelector(".t").textContent; }); };
  p.hints = function () { return p.rows().map(function (r) { return r.querySelector(".s").textContent; }); };
  p.ask = function (q) { T.type(p, p.box, q); return p.titles(); };
  p.pick = function (k) { p.kind.value = k; var e = p.d.createEvent("Event"); e.initEvent("change", true, false); p.kind.dispatchEvent(e); };
  p.key = function (n, key) { var e = new p.w.KeyboardEvent("keydown", { key: key, bubbles: true, cancelable: true }); n.dispatchEvent(e); return e; };
  p.more = function () { return p.d.getElementById("se-more"); };
  return p;
}

(async function () {
  await check("hold: the page loads with no error and the box is there, named Search", async function () {
    var p = await search(JS); return [!p.errs.length && !!p.box, p.errs];
  });
  await check("hold: what a title holds is still found: Choking, Fixing a flat tyre, Writer, Times Tables", async function () {
    var p = await search(JS), bad = [["choking", "Choking"], ["flat tyre", "Fixing a flat tyre"], ["writer", "Writer"], ["times tables", "Times Tables"]].filter(function (x) {
      return !p.ask(x[0]).some(function (t) { return t.indexOf(x[1]) === 0; }); });
    return [!bad.length, bad];
  });
  await check("hold: what other modules add is found, with its own words under it, and opens", async function () {
    var p = await search(JS), n = 0; p.L.search.add("Qq probe entry", "a hint of its own", function () { n++; });
    await T.go(p, "help"); await T.go(p, "search"); p.box = p.d.querySelector("input[aria-label='Search']");
    var t = p.ask("qq probe"), h = p.hints(); if (p.rows()[0]) p.rows()[0].click();
    return [t.join() === "Qq probe entry" && h.join() === "a hint of its own" && n === 1, [t, h, n]];
  });
  await check("the words in any order, with an accent, a hyphen or a curly apostrophe: the same title", async function () {
    var p = await search(JS), bad = [["tyre flat", "Fixing a flat tyre"], ["resume cv", "CV / Resume"], ["r\u00e9sum\u00e9", "CV / Resume"], ["tyre-flat", "Fixing a flat tyre"], ["ohm\u2019s law", null], ["ohm's law", null]].filter(function (x) {
      var t = p.ask(x[0]); return x[1] ? t.indexOf(x[1]) < 0 : !t.some(function (y) { return /ohm.s law/i.test(y); }); });
    return [!bad.length, bad];
  });
  await check("the words people ask with (LESSON_WORDS) find the lesson, and are not shown", async function () {
    var p = await search(JS), t = p.ask("suicidal"), i = t.indexOf("Fear, grief and a troubled mind");
    return [i >= 0 && !/suicid/i.test(p.list.textContent), [t, p.hints()]];
  });
  await check("a Sheets function is found by its name and by what it does, and says what it does; the exact name is first", async function () {
    var p = await search(JS), a = p.ask("sumif"), h = p.hints()[0], b = p.ask("average"), c = p.ask("convert");
    return [/^SUMIF\(/.test(a[0]) && /^Sheets function: adds the cells that pass the test/.test(h) && /^AVERAGE\(/.test(b[0]) && c.some(function (x) { return /^CONVERT\(/.test(x); }), [a.slice(0, 3), h, b, c.slice(0, 3)]];
  });
  await check("help pages, templates and Compose tasks are found, and say which tile they open", async function () {
    var p = await search(JS), out = [], bad = [["sheets help", "Sheets - Help & Tutorial", "Help page"], ["meeting minutes", "Meeting minutes", "Template, opens Writer"], ["request letter", "Request letter", "Compose task, opens Compose"]].filter(function (x) {
      var i = p.ask(x[0]).indexOf(x[1]), h = i < 0 ? "not found" : p.hints()[i]; out.push(h); return h !== x[2]; });
    return [!bad.length, out];
  });
  await check("a lesson says its tile; a tile its own line; a deck its subject", async function () {
    var p = await search(JS), a = p.ask("choking"), h = p.hints()[a.indexOf("Choking")], b = p.ask("writer"), i = p.hints()[b.indexOf("Writer")], c = p.ask("world capitals"), j = p.hints()[c.indexOf("World Capitals")];
    return [h === "Lesson \u00b7 Health" && i === p.L.apps.writer.desc && /^Flashcards deck \u00b7 Geography/.test(j || ""), [h, i, j]];
  });
  await check("the AI's own recipe cards and lines are not in the list (a person cannot use them from here)", async function () {
    var p = await search(JS), t = p.ask("geostationary").concat(p.ask("needed what is missing"), p.ask("answer:"));
    return [!t.some(function (x) { return /^(ANSWER|NEED|LOOKUP):|How high is a geostationary orbit\?/.test(x); }) && !!p.kind, t];
  });
  await check("best first: the title itself, then a title that begins so, then the rest in Lantern's order", async function () {
    var p = await search(JS), a = p.ask("health")[0], b = p.ask("choking")[0], c = p.ask("sum"), i = c.findIndex(function (x) { return /^SUM\(/.test(x); }), j = c.indexOf("Summaries and notes");
    return [a === "Health" && b === "Choking" && i === 0 && j > 0, [a, b, c.slice(0, 6)]];
  });
  await check("each find is a button (a keyboard reaches it), whose name is its title and its line", async function () {
    var p = await search(JS); p.ask("choking"); var r = p.rows();
    return [r.length > 0 && r.every(function (x) { return x.tagName === "BUTTON" && x.type === "button" && !x.querySelector("button, div"); }) && /Choking.*Lesson/.test(r[0].textContent), r[0] && r[0].tagName];
  });
  await check("a press opens it: the lesson over the page, the tile, the help page", async function () {
    var p = await search(JS), r = [];
    p.ask("choking"); p.rows()[0].click(); r.push((p.d.querySelector(".lesson-overlay") || p.d.createElement("i")).getAttribute("aria-label")); all(p.d, ".guide-overlay").forEach(function (x) { x.remove(); });
    var i = p.ask("sheets help").indexOf("Sheets - Help & Tutorial"); if (i >= 0) p.rows()[i].click(); r.push((p.d.querySelector(".guide-overlay") || p.d.createElement("i")).getAttribute("aria-label")); all(p.d, ".guide-overlay").forEach(function (x) { x.remove(); });
    p.ask("sumif"); if (p.rows()[0]) p.rows()[0].click(); await sleep(40); r.push(p.w.location.hash);
    return [r.join("|") === "Choking|Sheets - Help & Tutorial|#sheet", r];
  });
  await check("how many were found is said (role status), and none is said", async function () {
    var p = await search(JS), c = p.d.getElementById("se-count"), out = [];
    p.ask("choking"); out.push(p.count() === p.rows().length + " found"); p.ask("zxqv"); out.push(p.count() === "No title has these words." && !p.rows().length); p.ask(""); out.push(p.count() === "");
    return [out.join() === "true,true,true" && c.getAttribute("role") === "status", [out, p.count()]];
  });
  await check("more than 40: the count is the whole count, 40 are shown, and Show more gives the next, with the caret on the first of them", async function () {
    var p = await search(JS); p.ask("e"); var n = parseInt(p.count(), 10), a = p.rows().length, m = p.more(); if (!m) return [false, "no #se-more"];
    var shown = !m.hidden && m.textContent === "Show more"; m.click(); var b = p.rows().length, at = p.rows().indexOf(p.d.activeElement);
    for (var i = 0; i < 40 && !m.hidden; i++) m.click();
    return [n > 80 && a === 40 && shown && b === 80 && at === 40 && p.rows().length === n && m.hidden, [n, a, shown, b, at, p.rows().length, m.hidden]];
  });
  await check("one kind at a time: Lessons gives every lesson, and the words still narrow it", async function () {
    var p = await search(JS); if (!p.kind) return [false, "no #se-kind"];
    var names = all(p.kind, "option").map(function (o) { return o.value + "=" + o.textContent; }); p.pick("lesson"); var n = p.count(); p.ask("goat"); var h = p.hints(); p.pick("");
    return [names.join() === "=All kinds,tile=Tiles,lesson=Lessons,guide=Help pages,function=Sheets functions,deck=Flashcard decks,template=Templates,task=Compose tasks,other=Other" && p.kind.getAttribute("aria-label") === "Kind" &&
      n === p.L.mathLessons.list().length + " found" && h.length > 0 && h.every(function (x) { return /^Lesson/.test(x); }), [names, n, h]];
  });
  await check("the empty box shows the tiles first, as today, and not Search itself", async function () {
    var p = await search(JS), t = p.titles(); return [t.length === 40 && t[0] === "Writer" && t.indexOf("Search") < 0 && !!p.kind, t.slice(0, 5)];
  });
  await check("Arrow Down in the box goes to the first find; words typed are text, never HTML", async function () {
    var p = await search(JS); p.ask("choking"); var e = p.key(p.box, "ArrowDown"), on = p.d.activeElement === p.rows()[0]; p.L.search.add("Qq <b>bold</b>", "<i>x</i>", function () {});
    await T.go(p, "help"); await T.go(p, "search"); p.box = p.d.querySelector("input[aria-label='Search']"); var t = p.ask("qq <b>bold");
    return [on && e.defaultPrevented && t.join() === "Qq <b>bold</b>" && !p.d.querySelector(".list b, .list i"), [on, t]];
  });
  await check("words in the box are not kept: gone on coming back, and nothing is stored (a shared computer)", async function () {
    var p = await search(JS), had = JSON.stringify(T.snapshot(p)); p.ask("suicidal"); await T.go(p, "help"); await T.go(p, "search");
    return [p.d.querySelector("input[aria-label='Search']").value === "" && JSON.stringify(T.snapshot(p)) === had && !!p.kind, ""];
  });

  // --- the hook: Lantern.searchFinds = [{id, find(q, shown) -> {above, below} or null}] --------------------------------
  function hook(p, give) {
    p.calls = []; var h = { id: "test", find: function (q, shown) { p.calls.push([q, shown]); return give ? give(q) : { above: node(p, "A:" + q), below: node(p, "B:" + q) }; } };
    p.L.searchFinds = p.L.searchFinds || []; p.L.searchFinds.length = 0; p.L.searchFinds.push(h);
  }
  function node(p, t) { var n = p.d.createElement("p"); n.textContent = t; return n; }
  function text(p, id) { var n = p.d.getElementById(id); return n ? n.textContent : "no #" + id; }
  await check("the hook: asked once after a pause in the typing, with the words and what the list has; its parts stand above and below the list", async function () {
    var p = await search(JS); hook(p); p.ask("chok"); p.ask(" choking "); var early = p.calls.length; await sleep(600);
    var A = p.d.getElementById("se-above"), B = p.d.getElementById("se-below"); if (!A || !B) return [false, "no #se-above or #se-below"];
    return [early === 0 && p.calls.length === 1 && p.calls[0][0] === "choking" && p.calls[0][1]["lesson:health_emergency"] && Object.keys(p.calls[0][1]).length === p.rows().length &&
      A.textContent === "A:choking" && B.textContent === "B:choking" && !!(A.compareDocumentPosition(p.list) & 4) && !!(p.list.compareDocumentPosition(B) & 4), [early, p.calls, A.textContent, B.textContent]];
  });
  await check("...at once on Enter, and Enter opens nothing", async function () {
    var p = await search(JS); hook(p); p.ask("choking"); p.key(p.box, "Enter"); var n = p.calls.length; await sleep(600);
    return [n === 1 && p.calls.length === 1 && !p.d.querySelector(".guide-overlay") && p.w.location.hash === "#search", [n, p.calls.length]];
  });
  await check("...what it showed is taken away as soon as the words change, and an empty box asks nothing", async function () {
    var p = await search(JS); hook(p); p.ask("choking"); p.key(p.box, "Enter"); var a = text(p, "se-above"); p.ask("chokin"); var b = text(p, "se-above") + text(p, "se-below"); p.ask("  "); p.key(p.box, "Enter"); await sleep(600);
    return [a === "A:choking" && b === "" && p.calls.length === 1, [a, b, p.calls.length]];
  });
  await check("...asked under All kinds and Lessons, not under another kind", async function () {
    var p = await search(JS); hook(p); if (!p.kind) return [false, "no #se-kind"]; p.ask("sum"); p.pick("function"); p.key(p.box, "Enter"); await sleep(600); var a = p.calls.length; p.pick("lesson"); p.key(p.box, "Enter");
    return [a === 0 && p.calls.length === 1, [a, p.calls.length]];
  });
  await check("...one that throws, gives nothing, or only one part: the list stands and the next is asked", async function () {
    var p = await search(JS); hook(p, function () { throw new Error("broken"); }); p.L.searchFinds.push({ id: "b", find: function () { return null; } }, {}, { id: "c", find: function () { return { below: node(p, "C") }; } });
    p.ask("choking"); p.key(p.box, "Enter"); return [p.rows().length > 0 && text(p, "se-above") === "" && text(p, "se-below") === "C" && !p.errs.length, [text(p, "se-below"), p.errs]];
  });
  await check("...left before the pause is over: nothing is asked and nothing throws", async function () {
    var p = await search(JS); hook(p); p.ask("choking"); await T.go(p, "help"); await sleep(600); return [!p.calls.length && !p.errs.length && !!p.kind, [p.calls.length, p.errs]];
  });
  await check("without the suite's index the list is as before: tiles, lessons, decks and what was added", async function () {
    var p = await search(T.cut(JS, ["SUITE_INDEX"])), t = p.ask("choking"), d = p.ask("world capitals"), w = p.ask("writer");
    return [t.indexOf("Choking") >= 0 && d.indexOf("World Capitals") >= 0 && w.indexOf("Writer") >= 0 && !!p.kind, [t, d, w]];
  });
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
