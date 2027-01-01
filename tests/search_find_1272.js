// search_find_1272.js -- order d2 of 2026-12-31 (SEARCH_FIND: a plain question typed into the Search tile is given what
// Lantern.findOffline gives it, and nothing more), written before it was built. agent/orders/2026-12-31-discovery/.
// The first part asks the hook itself (the contract of order d1); the rows marked "together" need d1 as well and wait for it.
// Usage: node tests/search_find_1272.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js");
var JS = T.JS, ok = T.ok, check = T.check, all = T.all, sleep = T.sleep;
var LABEL = "SEARCH FIND", waits = 0;
var WHOLE = "Read it here (all of it)", PARTLY = "Read the part that fits (there is more in it)";
var ALSO = "These have your words somewhere in their text, and may be about something else. Open one and read it.";

async function page(source, reply) {
  var p = await T.boot(source), F = (p.L.searchFinds || []).filter(function (h) { return h && h.id === "offline"; });
  p.n = F.length; p.real = p.L.findOffline; p.opened = [];
  if (reply) p.L.findOffline = { lookup: function (q) { if (reply === "throw") throw new Error("broken"); var r = {}; for (var k in reply) r[k] = reply[k]; r.q = q; return r; } };
  p.find = function (q, shown) { if (!F.length) throw new Error("no find 'offline' in Lantern.searchFinds"); var r = F[0].find(q, shown || {}) || {}; return { above: r.above || null, below: r.below || null }; };
  return p;
}
function it(p, key, text, whole) { return { kind: "lesson", key: key, app: "repair", appName: "Repair", title: "T <b>" + key + "</b>", text: text, whole: whole, open: function () { p.opened.push(key); } }; }
function names(n) { return n ? all(n, "button.sf-open").map(function (b) { return b.textContent; }) : []; }
function texts(n) { return n ? all(n, ".sf-text").map(function (b) { return b.textContent; }) : []; }
function say(n) { var s = n && n.querySelector(".sf-say"); return s ? s.textContent : ""; }

(async function () {
  ok("SEARCH_FIND is in the file", T.has(JS, "SEARCH_FIND"));
  await check("it adds one find, id offline, to Lantern.searchFinds", async function () { var p = await page(JS); return [p.n === 1, p.n]; });

  await check("sure: above the list, what the lookup says with its note, a button for each, its text folded", async function () {
    var r = { kind: "matches", sure: true, say: "SAY", note: "NOTE", catalog: null, items: [] }, p = await page(JS, r);
    r.items = [it(p, "a", "one\ntwo", true), it(p, "b", "part <i>x</i>", false), it(p, "c", "", false)];
    var g = p.find("q"), a = g.above, s = a ? all(a, "details > summary").map(function (x) { return x.textContent; }) : []; if (a) all(a, "button.sf-open")[1].click();
    return [!!a && !g.below && a.matches("section.sf-found") && say(a) === "SAY NOTE" && a.querySelector(".sf-say").getAttribute("role") === "status" && names(a).join("|") === "T <b>a</b> (Repair)|T <b>b</b> (Repair)|T <b>c</b> (Repair)" &&
      s.join("|") === WHOLE + "|" + PARTLY && texts(a).join("|") === "one\ntwo|part <i>x</i>" && !all(a, "b, i, details[open]").length && p.opened.join() === "b", [names(a), s, texts(a), p.opened]];
  });
  await check("not sure: below the list, titles only, and not one the list already has", async function () {
    var r = { kind: "near", sure: false, say: "SAY", note: "", catalog: null, items: [] }, p = await page(JS, r); r.items = [it(p, "a", "", false), it(p, "b", "", false)];
    var g = p.find("zxqv", { "lesson:a": 1 }), h = p.find("zxqv", { "lesson:a": 1, "lesson:b": 1 });
    return [!g.above && say(g.below) === "SAY" && names(g.below).join() === "T <b>b</b> (Repair)" && !texts(g.below).length && !h.above && !h.below, [names(g.below), !!h.below]];
  });
  await check("a text that came with what is not sure is not shown (a second lock on the cut of 1.24.71)", async function () {
    var r = { kind: "near", sure: false, say: "SAY", note: "", catalog: null, items: [] }, p = await page(JS, r); r.items = [it(p, "a", "120 to 240 ml", true)];
    var g = p.find("zxqv"); return [!!g.below && g.below.textContent.indexOf("240") < 0, g.below && g.below.textContent];
  });
  await check("a safety rule: above, its words alone, no lesson beside it and nothing below", async function () {
    var p = await page(JS), out = [], bad = ["How many paracetamol tablets can I give my 2 year old?", "Can I mix bleach and vinegar?", "how do I change a socket while the power is on"].filter(function (q) {
      var g = p.find(q), w = p.real.lookup(q); out.push(say(g.above)); return !(w.kind === "rule" && g.above && !g.below && say(g.above) === w.say && !names(g.above).length); });
    return [!bad.length, [bad, out]];
  });
  await check("somebody hurt or ill: the lessons Find offline gives in Chat, in its order, whole", async function () {
    var p = await page(JS), out = [], bad = ["my son is choking", "he isn\u2019t breathing", "I was bitten by a snake", "how do I treat a burn on my hand", "i want to kill myself"].filter(function (q) {
      var g = p.find(q), w = p.real.lookup(q); out.push(names(g.above)); return !(w.sure && w.items.length && g.above && !g.below && names(g.above).length === w.items.length &&
        w.items.every(function (i, k) { return names(g.above)[k].indexOf(i.title) === 0; }) && texts(g.above).join("\n\n") === w.items.map(function (i) { return i.text; }).join("\n\n")); });
    return [!bad.length, [bad, out]];
  });
  await check("an amount asked: no lesson text anywhere, above or below", async function () {
    var p = await page(JS), out = [], bad = ["how many ml of calpol for a baby", "how much water should I give a baby with diarrhoea", "my daughter has a fever how many tablets", "how much salt in ORS", "half a tablet for a dog"].filter(function (q) {
      var g = p.find(q); out.push([names(g.above), names(g.below)]); return texts(g.above).length || texts(g.below).length || !(g.above || g.below); });
    return [!bad.length, [bad, out]];
  });
  await check("nothing found: said below when the list is empty too, and not said over a list that has finds", async function () {
    var p = await page(JS), a = p.find("zxqv blorf"), b = p.find("zxqv blorf", { "lesson:x": 1 });
    return [!a.above && say(a.below) === p.real.lookup("zxqv blorf").say && !b.above && !b.below, [say(a.below), !!b.below]];
  });
  await check("What can Lantern do: Lantern's own catalog card, below", async function () {
    var p = await page(JS), g = p.find("What can Lantern do?"); return [!g.above && !!g.below && !!g.below.querySelector(".suite-card") && all(g.below, ".suite-card button").length > 20, !!g.below];
  });
  await check("words that are only in the text: the lessons and help pages that have all of them, titles only, once each, 20 at most", async function () {
    var p = await page(JS), S = p.L.suite, q = "perimeter", g = p.find(q, { "lesson:geo_perim": 1 }), box = g.below && g.below.querySelector(".sf-also"), n = names(box);
    var right = S.search(q, { max: 60, kinds: { lesson: 1, guide: 1 } }).filter(function (h) { return h.wcover > 0.99 && h.rare && h.e.id !== "geo_perim"; }).map(function (h) { return h.e.title; });
    return [!!box && box.textContent.indexOf(ALSO) === 0 && n.length > 1 && n.length <= 20 && n.every(function (x, i) { return n.indexOf(x) === i && right.some(function (t) { return x.indexOf(t) === 0; }); }) && !texts(box).length, [n, right.length]];
  });
  await check("...only when the list has ten finds or fewer", async function () {
    var p = await page(JS), a = {}, i; for (i = 0; i < 10; i++) a["x:" + i] = 1; var ten = p.find("perimeter", a); a["x:10"] = 1; var more = p.find("perimeter", a);
    return [!!ten.below && !!ten.below.querySelector(".sf-also") && !(more.below && more.below.querySelector(".sf-also")), [!!ten.below, !!more.below]];
  });
  await check("...not beside what is sure, nor beside a rule, and not one named above it", async function () {
    var p = await page(JS), bad = ["my son is choking", "How do I patch an inner tube?", "Can I mix bleach and vinegar?", "goats", "compost", "puncture"].filter(function (q) {
      var g = p.find(q), w = p.real.lookup(q), a = g.below && g.below.querySelector(".sf-also"), n = names(g.below); return w.sure && a || n.some(function (x, i) { return n.indexOf(x) !== i; }); });
    return [!bad.length && p.n === 1, bad];
  });
  await check("a broken lookup: nothing, and no error; an entry that throws when opened breaks nothing", async function () {
    var p = await page(JS, "throw"), g = p.find("goats"), r = { kind: "matches", sure: true, say: "S", note: "", catalog: null, items: [] }, o = await page(JS, r);
    r.items = [it(o, "a", "", false)]; r.items[0].open = function () { throw new Error("gone"); }; o.find("q").above.querySelector("button.sf-open").click();
    return [!g.above && !p.errs.length && !o.errs.length, [p.errs, o.errs]];
  });
  await check("nothing is asked of an AI or the network, nothing stored, the caret not moved", async function () {
    var p = await page(JS), n = 0, had = JSON.stringify(T.snapshot(p)), at = p.d.activeElement; p.L.aiRoute = p.w.fetch = function () { n++; return Promise.reject(new Error("no")); };
    ["my son is choking", "goats", "perimeter", "What can Lantern do?"].forEach(function (q) { p.find(q); }); return [!n && JSON.stringify(T.snapshot(p)) === had && p.d.activeElement === at, n];
  });
  await check("hold: the index and the page are the same with the module cut out; without FIND_OFFLINE it adds nothing", async function () {
    var a = await T.boot(JS), b = await T.boot(T.cut(JS, ["SEARCH_FIND"])), c = await T.boot(T.cut(JS, ["FIND_OFFLINE"]));
    return [!a.errs.length && !b.errs.length && !c.errs.length && JSON.stringify(a.L.suite.entries()) === JSON.stringify(b.L.suite.entries()) && !(c.L.searchFinds || []).some(function (h) { return h.id === "offline"; }), [a.errs, b.errs, c.errs]];
  });

  // --- together with order d1 ------------------------------------------------------------------------------------------
  async function together(name, q, fn) {
    if (T.moduleText(JS, "SEARCH").indexOf("se-above") < 0) { waits++; console.log("wait " + name + " (order d1 is not in this file)"); return; }
    await check("together: " + name, async function () {
      var p = await page(JS); await T.go(p, "search"); var b = p.d.querySelector("input[aria-label='Search']"); T.type(p, b, q); await sleep(700);
      return fn(p, p.d.getElementById("se-above"), p.d.getElementById("se-below"), b); });
  }
  await together("'my son is choking' in the Search tile: the Choking lesson, to open and to read, and the caret still in the box", "my son is choking", function (p, a) {
    var b = a.querySelector("button.sf-open"); if (!b) return [false, a.textContent]; var s = a.querySelector("summary").textContent; b.click(); var ov = p.d.querySelector(".lesson-overlay");
    return [b.textContent === "Choking (Health)" && s === WHOLE && !!ov && ov.getAttribute("aria-label") === "Choking", [b.textContent, s]]; });
  await together("a dose asked: the rule above, no lesson text on the page", "How many paracetamol tablets can I give my 2 year old?", function (p, a, b) { return [say(a) !== "" && !all(p.d, "main .sf-text").length && b.textContent === "", say(a)]; });
  await together("nothing at all: said once", "zxqv blorf", function (p, a, b) { return [a.textContent === "" && /^Lantern found nothing on this/.test(say(b)), b.textContent]; });
  if (waits) console.log(waits + " SEARCH FIND ROWS WAIT FOR ORDER d1");
  T.done(waits ? LABEL + " (d2 ALONE)" : LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
