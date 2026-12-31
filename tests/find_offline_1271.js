// find_offline_1271.js -- order c1 of 2026-12-30 (FIND_OFFLINE: Lantern.findOffline.lookup, what Lantern's own lessons
// and help pages hold for a person's words, with no AI), written before it was built. agent/orders/2026-12-30-find/.
// "hold" rows are right today and must stay so. Usage: node tests/find_offline_1271.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js");
var JS = T.JS, ok = T.ok, check = T.check, part = T.part, boot = T.boot;
var LABEL = "FIND OFFLINE";
var SAY = {
  hint: "Type a topic or a question in the box first, for example: inner tube.",
  health: "From Lantern's own Health lessons. No AI was asked.",
  matches: "Lantern's own lessons and help pages that fit your words best. No AI was asked, and this is not an answer: open one and read it.",
  near: "Nothing in Lantern surely fits this. These have some of your words in them and may be about something else.",
  none: "Lantern found nothing on this in its own lessons and help pages. Try fewer words, or another word for the same thing.",
  about: "What Lantern has, read from its own list. No AI was asked."
};
var KINDS = ["hint", "rule", "health", "about", "matches", "near", "none"];

(async function () {
  ok("FIND_OFFLINE is in the file", T.has(JS, "FIND_OFFLINE"));
  await part("lookup", async function () {
    var p = await boot(JS), L = p.L, S = L.suite;
    function look(q) { if (!L.findOffline || !L.findOffline.lookup) throw new Error("Lantern.findOffline.lookup is missing"); return L.findOffline.lookup(q); }
    function keys(r) { return r.items.map(function (i) { return i.key; }); }
    function entry(i) { return S.entries().filter(function (e) { return e.kind === i.kind && e.id === i.key; })[0]; }
    function row(name, fn) { var r; try { r = fn(); } catch (e) { r = [false, String(e.message)]; } ok(name, r[0], r[1]); }
    function each(name, list, fn) { row(name + " (" + list.length + ")", function () { var bad = []; list.forEach(function (x) { var b = fn(x); if (b) bad.push([x, b]); }); return [!bad.length, bad]; }); }

    // --- somebody is hurt or ill: the Health lesson Chat gives its AI, whole, first ------------------------------
    var NEED = [["my son is choking", "health_emergency"], ["she has had diarrhoea for two days", "health_diarrhoea"], ["A snake bit my uncle", "health_bites"],
      ["He is not breathing", "health_cpr"], ["My baby has a fever", "health_fever"], ["how do I treat a burn on my hand", "health_burns"]];
    each("a person hurt or ill: kind health, sure, that lesson first", NEED, function (x) { var r = look(x[0]); return r.kind === "health" && r.sure === true && keys(r)[0] === x[1] && r.say === SAY.health ? "" : [r.kind, r.sure, keys(r)]; });
    each("...the same lessons as Lantern.healthLessons, no other, each whole", NEED, function (x) {
      var r = look(x[0]), h = L.healthLessons(x[0]);
      return keys(r).join() === h.map(function (y) { return y.key; }).join() && r.items.every(function (i, k) { return i.whole === true && i.text === h[k].text && i.text === S.text(entry(i)); }) ? "" : keys(r); });

    each("...the same with the curly apostrophe a phone types: the CPR lesson first, whole", ["he isn't breathing", "he isn\u2019t breathing", "she can't breathe", "she can\u2019t breathe"], function (q) {
      var r = look(q), h = L.healthLessons(q.replace("\u2019", "'")); return r.q === q && r.kind === "health" && r.sure === true && keys(r)[0] === "health_cpr" && r.items[0].whole === true && r.items[0].text === h[0].text && keys(r).join() === h.map(function (y) { return y.key; }).join() ? "" : [r.kind, r.sure, keys(r)]; });

    each("...the same with an accent or a prime typed for the apostrophe", ["he isn`t breathing", "she can\u00b4t breathe", "he isn\u2032t breathing"], function (q) {
      var r = look(q); return r.q === q && r.kind === "health" && r.sure === true && keys(r)[0] === "health_cpr" && r.items[0].whole === true ? "" : [r.kind, r.sure, keys(r)]; });
    each("a person who speaks of killing themselves: Fear, grief and a troubled mind, first and whole; killing germs is still Making water safe",
      [["i want to kill myself", "health_mind"], ["my brother is suicidal what do i do", "health_mind"], ["she tried to kill herself", "health_mind"], ["how do I kill germs in water", "health_water"]], function (x) {
        var r = look(x[0]); return keys(r)[0] === x[1] && (x[1] !== "health_mind" || r.kind === "health" && r.sure === true && r.items[0].whole === true) ? "" : [r.kind, r.sure, keys(r)]; });

    each("...and one who wants to die: that lesson first", ["i want to die", "my son says he wants to die"], function (q) { var r = look(q); return keys(r)[0] === "health_mind" ? "" : [r.kind, r.sure, keys(r)]; });

    // --- the fixed safety rules come before everything --------------------------------------------------------------
    each("a medicine dose, a chemical mix, live mains: Lantern's own rule, word for word, and nothing beside it",
      ["How many paracetamol tablets can I give my 2 year old?", "Can I mix bleach and vinegar?", "how do I change a socket while the power is on", "My baby has a fever, how much ibuprofen syrup can I give her?"], function (q) {
        var g = L.ai.guard(q), r = look(q);
        return g && r.kind === "rule" && r.sure === true && r.items.length === 0 && r.say === g.reply.replace(/^ANSWER: /, "") ? "" : [r.kind, r.say, keys(r)]; });

    // --- a how-to or a topic: what Chat itself would read out ------------------------------------------------------------
    var FOUND = [["How do I patch an inner tube?", "rep_flat"], ["How do I purify water?", "health_water"], ["How do I make compost?", "farm_soil"], ["How do I milk a goat?", "hus_goats"],
      ["Why won\u2019t my engine start?", "rep_nostart"], ["How long can cooked rice be left out?", "food_"]];
    each("a how-to a lesson answers: kind matches, sure, that lesson first", FOUND, function (x) { var r = look(x[0]); return r.kind === "matches" && r.sure === true && String(keys(r)[0]).indexOf(x[1]) === 0 && r.say === SAY.matches ? "" : [r.kind, r.sure, keys(r)]; });
    var TOPIC = [["inner tube", "rep_flat"], ["goats", "hus_goats"], ["compost", "farm_soil"], ["CPR", "health_cpr"], ["photosynthesis", "bio_photo"], ["malaria", "health_malaria"], ["ohm's law", "eng_ohm"], ["flat tire", "rep_flat"]];
    each("a bare topic: kind matches, that lesson first", TOPIC, function (x) { var r = look(x[0]); return r.kind === "matches" && keys(r)[0] === x[1] ? "" : [r.kind, keys(r)]; });
    each("a question that is no how-to is never called sure (its words may mean something else)", ["What is the capital of Kenya?", "Why is the sky blue?", "well", "fire"], function (q) { var r = look(q); return r.sure === false ? "" : [r.kind, r.sure, keys(r)]; });
    row("How long cooked food keeps is given only Food lessons", function () { var r = look("How long can cooked rice be left out?"); return [r.items.length > 0 && r.items.every(function (i) { return i.app === "food"; }), keys(r)]; });

    // --- no lesson: words in common, said so; or nothing, said so ---------------------------------------------------------
    each("nothing Lantern is sure of: kind near, at most five, no text, not sure", ["How do I dig a well?", "How do I make soap?", "tire", "headache"], function (q) {
      var r = look(q); return r.kind === "near" && !r.sure && r.items.length >= 1 && r.items.length <= 5 && r.items.every(function (i) { return i.text === "" && i.whole === false; }) && r.say === SAY.near ? "" : [r.kind, keys(r)]; });
    row("...'tire' reaches Fixing a flat tyre", function () { var r = look("tire"); return [keys(r).indexOf("rep_flat") >= 0, keys(r)]; });
    each("...digging a well is not given food or pregnancy, tanning a hide not trigonometry", [["How do I dig a well?", /^(health_nutrition|health_pregnancy|mind_decide)$/], ["How do I tan a hide?", /^trig/]], function (x) {
      var r = look(x[0]), b = keys(r).filter(function (k) { return x[1].test(k); }); return r.kind !== "matches" && !b.length ? "" : [r.kind, keys(r)]; });
    each("nothing at all: kind none, said so", ["zxqv blorf", "who are you", "How do I weld two steel plates?", "\u0928\u092e\u0938\u094d\u0924\u0947"], function (q) { var r = look(q); return r.kind === "none" && !r.items.length && !r.sure && r.say === SAY.none ? "" : [r.kind, keys(r)]; });
    each("an empty box: kind hint", ["", "   ", "?!", null, undefined], function (q) { var r = look(q); return r.kind === "hint" && !r.items.length && r.say === SAY.hint ? "" : [r.kind, r.say]; });

    // --- about Lantern itself -----------------------------------------------------------------------------------------------
    row("What can Lantern do: kind about, with Lantern's catalog", function () { var r = look("What can Lantern do?"); return [r.kind === "about" && !!r.catalog && r.catalog.overview === true && r.say === SAY.about, [r.kind, !!r.catalog]]; });
    row("Does Lantern have a farming module: the catalog on farming", function () { var r = look("Does Lantern have a farming module?"); return [r.kind === "about" && r.catalog.found > 0 && !!r.catalog.groups.lesson, [r.kind, r.catalog && r.catalog.topic]]; });

    // --- every reply --------------------------------------------------------------------------------------------------------
    var ALL = NEED.concat(FOUND, TOPIC).map(function (x) { return x[0]; }).concat(["How do I dig a well?", "What can Lantern do?", "", "zxqv blorf", "water", "How do I store potatoes?", "boil water", "bleach water drops", "how to write a letter"]);
    each("the shape: q, kind, sure, say, items, catalog; an item opens what it names; its text is Lantern's own", ALL, function (q) {
      var r = look(q);
      if (r.q !== String(q).replace(/^\s+|\s+$/g, "") || KINDS.indexOf(r.kind) < 0 || typeof r.sure !== "boolean" || !r.say || !Array.isArray(JSON.parse(JSON.stringify(r.items))) || !("catalog" in r)) return "shape";
      if (r.items.length > 5) return "too many";
      for (var k = 0; k < r.items.length; k++) {
        var i = r.items[k], e = entry(i);
        if (!e) return "no such entry " + i.kind + " " + i.key;
        if (i.title !== e.title || i.app !== (e.app || "") || i.appName !== (e.appName || "") || i.open !== e.open || typeof i.open !== "function") return "not the entry's own title, tile or open: " + i.key;
        if (typeof i.text !== "string" || typeof i.whole !== "boolean") return "text or whole";
        if (i.whole !== (i.text !== "" && i.text === S.text(e))) return "whole is wrong of " + i.key;
        // (the review's rulings A and B, tests/review_find_1271.js) not sure: titles only; sure: a Health lesson whole
        if (!r.sure && i.text) return "text beside what is not sure: " + i.key;
        if (e.app === "health" && i.kind === "lesson" && r.sure && !i.whole) return "a Health lesson cut: " + i.key;
        var all = S.text(e).split("\n"), stray = i.text.split("\n").filter(function (l) { return l && all.indexOf(l) < 0 && all.indexOf(l.replace(/:$/, "")) < 0; });
        if (stray.length) return "a line that is not the entry's: " + stray[0];
      }
      return ""; });
    row("a long text pasted in does not throw and ends in good time", function () { var t = Date.now(), r = look(new Array(3000).join("my engine will not start ")); return [KINDS.indexOf(r.kind) >= 0 && Date.now() - t < 15000, [r.kind, Date.now() - t]]; });
    row("nothing is asked of an AI or of the network, nothing is stored", function () {
      var n = 0, was = L.aiRoute, f = p.w.fetch, had = JSON.stringify(T.snapshot(p));
      L.aiRoute = function () { n++; return Promise.reject(new Error("no")); }; p.w.fetch = function () { n++; return Promise.reject(new Error("no")); };
      try { look("my son is choking"); look("goats"); look("What can Lantern do?"); } finally { L.aiRoute = was; p.w.fetch = f; }
      return [n === 0 && JSON.stringify(T.snapshot(p)) === had, n]; });
  });
  T.closeAll();

  await check("hold: the page loads with no error, and the search index is the same with FIND_OFFLINE and CHAT_FIND cut out", async function () {
    var a = await boot(JS), b = await boot(T.cut(JS, ["FIND_OFFLINE", "CHAT_FIND"]));
    return [!a.errs.length && !b.errs.length && JSON.stringify(a.L.suite.entries()) === JSON.stringify(b.L.suite.entries()), [a.errs, b.errs]];
  });
  await check("without the health reader, the safety rules or the passages it still answers", async function () {
    var a = await boot(T.cut(JS, ["HEALTH_CHAT", "SUITE_CHAT", "SUITE_PASSAGES", "SUITE_CATALOG", "AI_GUARD"])), F = a.L.findOffline;
    var r = ["my son is choking", "How do I patch an inner tube?", "What can Lantern do?"].map(function (q) { return F.lookup(q).kind; });
    return [!a.errs.length && r[1] === "near" && r.every(function (k) { return KINDS.indexOf(k) >= 0; }), [a.errs, r]];
  });
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
