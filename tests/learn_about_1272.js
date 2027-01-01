// learn_about_1272.js -- order d4 of 2026-12-31 (MATHLEARN by the keyboard, and the caret kept when a lesson is ticked; HELP:
// the About page says truly where work is and what can leave), written before it was built.
// agent/orders/2026-12-31-discovery/. "hold" rows are right today and must stay so.
// Usage: node tests/learn_about_1272.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js");
var JS = T.JS, check = T.check, all = T.all, sleep = T.sleep;
var LABEL = "LEARN ABOUT";

async function math(prefill) {
  var p = await T.boot(JS, { prefill: prefill || {} }); await T.go(p, "mathlearn");
  p.main = p.d.querySelector("main"); p.sel = p.d.querySelector("[aria-label='Math level']");
  p.rows = function () { return all(p.main, ".list .item"); };
  p.ticks = function () { return all(p.main, ".list .item input[type=checkbox]"); };
  p.names = function () { return all(p.main, ".list .item button.ml-open"); };
  p.keys = function () { return p.L.mathPath.levels[Number(p.sel.value)].keys; };
  return p;
}

(async function () {
  await check("hold: every level lists its lessons in order, with a tick for each", async function () {
    var p = await math(), bad = p.L.mathPath.levels.filter(function (lv, i) { p.sel.value = String(i); var e = p.d.createEvent("Event"); e.initEvent("change", true, false); p.sel.dispatchEvent(e);
      return p.rows().length !== lv.keys.length || p.ticks().length !== lv.keys.length || !p.rows().every(function (r, k) { return r.textContent.indexOf((k + 1) + ". " + p.L.mathLessons.get(lv.keys[k]).title) >= 0 || /&/.test(p.L.mathLessons.get(lv.keys[k]).title); }); });
    return [!bad.length && p.L.mathPath.levels.length > 3, bad.map(function (l) { return l.title; })];
  });
  await check("a lesson's title is a button (a keyboard reaches it) and opens the lesson", async function () {
    var p = await math(), b = p.names(); if (b.length !== p.keys().length) return [false, [b.length, p.keys().length]]; b[1].click(); var o = p.d.querySelector(".lesson-overlay");
    return [b.every(function (x) { return x.tagName === "BUTTON" && x.type === "button"; }) && o.getAttribute("aria-label") === p.L.mathLessons.get(p.keys()[1]).title, o && o.getAttribute("aria-label")];
  });
  await check("a title kept with signs written as in a page (&gt;, &lt;) is shown with the signs themselves", async function () {
    var p = await math(), k = p.keys(), i = k.findIndex(function (x) { return /&gt;/.test(p.L.mathLessons.get(x).title); });
    return [i >= 0 && !/&(gt|lt|amp);/.test(p.main.textContent) && p.rows()[i].textContent.indexOf((i + 1) + ". " + p.L.suite.decode(p.L.mathLessons.get(k[i]).title)) >= 0, [i, p.rows()[i] && p.rows()[i].textContent]];
  });
  await check("each tick says which lesson it is for", async function () {
    var p = await math(), t = p.ticks().map(function (x) { return x.getAttribute("aria-label"); }); return [t[0] === "Done: " + p.L.mathLessons.get(p.keys()[0]).title && t.every(function (x, i) { return t.indexOf(x) === i; }), t.slice(0, 2)];
  });
  await check("a tick: counted and saved, and the caret and the list stay where they are", async function () {
    var p = await math(), c = p.ticks()[2], row = p.rows()[2], n = p.keys().length; c.focus(); c.click(); var st = p.main.querySelector("#ml-count");
    return [!!st && st.textContent === "1 of " + n + " done in this level" && st.getAttribute("role") === "status" && p.rows()[2] === row && p.d.activeElement === c && T.disk(p, "mathdone")[p.keys()[2]] === 1 && /done/.test(row.textContent), [st && st.textContent, p.d.activeElement.tagName]];
  });
  await check("...and unticked: taken back, and only that one", async function () {
    var k = (await math()).keys(), pre = {}; pre[k[0]] = 1; pre[k[2]] = 1; var p = await math({ mathdone: pre }), c = p.ticks()[2], on = c.checked; c.focus(); c.click(); var d = T.disk(p, "mathdone");
    return [on && !(k[2] in d) && d[k[0]] === 1 && p.d.activeElement === c && p.main.querySelector("#ml-count").textContent.indexOf("1 of ") === 0, [on, d]];
  });
  await check("the next level's button: the new level is shown and the caret is not lost", async function () {
    var p = await math(), b = all(p.main, "button").filter(function (x) { return /\u2192$/.test(x.textContent); })[0]; b.focus(); b.click();
    return [p.sel.value === "1" && p.d.activeElement === p.sel && T.disk(p, "mathlevel") === 1, [p.sel.value, p.d.activeElement.tagName]];
  });
  await check("what was stored and is not as it should be (a list, a level of 1.5) does not break the page", async function () {
    var p = await math({ mathdone: [1, 2], mathlevel: 1.5 }); var n = p.rows().length; if (p.ticks()[0]) p.ticks()[0].click(); var d = T.disk(p, "mathdone");
    return [!p.errs.length && n > 0 && p.sel.value === "0" && !Array.isArray(d) && d[p.keys()[0]] === 1, [p.errs, n, p.sel.value, d]];
  });
  await check("hold: what is stored is as before: mathdone {key: 1}, mathlevel a number", async function () {
    var k = (await math()).keys(), pre = {}; pre[k[0]] = 1; var p = await math({ mathdone: pre, mathlevel: 2 }); return [p.sel.value === "2" && JSON.stringify(T.disk(p, "mathdone")) === JSON.stringify(pre), [p.sel.value, T.disk(p, "mathdone")]];
  });

  // --- the About page ----------------------------------------------------------------------------------------------------
  async function about() { var p = await T.boot(JS); await T.go(p, "help"); p.main = p.d.querySelector("main"); p.text = p.main.textContent.replace(/\s+/g, " "); return p; }
  await check("About does not say that nothing is ever sent (an AI or a library on another computer is sent what it is asked)", async function () {
    var p = await about(); return [p.text.indexOf("nothing is sent anywhere") < 0 && p.text.indexOf("An AI or a library that runs on another computer is sent what you ask it, and what you attach.") >= 0, p.text.slice(0, 200)];
  });
  await check("...says what loses work, and that a backup is the way to keep it, with a button to the Backup tile", async function () {
    var p = await about(), b = p.main.querySelector("a[href='#backup']"); return [/Clearing the browser.s data, another browser, a private window, or moving the Lantern file can leave you without it\./.test(p.text) && /Export backup file/.test(p.text) && !!b, p.text.slice(0, 400)];
  });
  await check("...says that the copy of Lantern you give away does not carry your documents", async function () { var p = await about(); return [p.text.indexOf("The copy does not carry your documents.") >= 0, ""]; });
  await check("...says which version it is", async function () { var p = await about(); return [p.text.indexOf("This is Lantern " + p.L.version + ".") >= 0, p.L.version]; });
  await check("hold: the licence is said as before, and the page loads with no error", async function () {
    var p = await about(); return [!p.errs.length && p.text.indexOf("Lantern is dedicated to the public domain (CC0); you may also use it under the Zero-Clause BSD licence (0BSD), if you prefer.") >= 0 && p.text.indexOf("Either way it comes as it is, with no warranty.") >= 0, p.errs];
  });
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
