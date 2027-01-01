// dialog_keys_1272.js -- order d3 of 2026-12-31 (DIALOG_KEYS: a lesson and a help page used with the keyboard alone),
// written before it was built. agent/orders/2026-12-31-discovery/. "hold" rows are right today and must stay so.
// jsdom moves no focus on Tab by itself: a Tab the module leaves alone is seen as a key not prevented.
// Usage: node tests/dialog_keys_1272.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js");
var JS = T.JS, ok = T.ok, check = T.check, all = T.all, sleep = T.sleep;
var LABEL = "DIALOG KEYS", A = "geo_perim";

async function page(app, source) {
  var p = await T.boot(source || JS); await T.go(p, app || "health"); var ML = p.L.mathLessons;
  // two lessons of the test's own, one with a link to the other (a span, as Lantern's are)
  ML.add("zz_one", "Probe one", "<p>One <span class='lessonlink' data-lesson='zz_two'>to two</span></p>"); ML.add("zz_two", "Probe two", "<p>Two</p>");
  p.from = p.d.createElement("button"); p.from.textContent = "from here"; p.d.querySelector("main").appendChild(p.from); p.from.focus();
  p.ovs = function () { return all(p.d, ".guide-overlay"); };
  p.key = function (key, o) { var n = p.d.activeElement || p.d.body, x = { key: key, bubbles: true, cancelable: true }; for (var k in o || {}) x[k] = o[k]; var e = new p.w.KeyboardEvent("keydown", x); n.dispatchEvent(e); return e; };
  p.open = async function (k) { ML.open(k); await sleep(40); return p.ovs()[p.ovs().length - 1]; };
  p.at = function () { var a = p.d.activeElement; return a ? a.getAttribute("aria-label") || a.textContent.slice(0, 30) || a.tagName : ""; };
  return p;
}

(async function () {
  ok("DIALOG_KEYS is in the file", T.has(JS, "DIALOG_KEYS"));
  await check("a lesson opened: the caret is in it, on Close, and it is told to be a dialog over the page", async function () {
    var p = await page(), o = await p.open(A); return [o.contains(p.d.activeElement) && p.at() === "Close lesson" && o.getAttribute("aria-modal") === "true", [p.at(), o.getAttribute("aria-modal")]];
  });
  await check("a help page opened by the ? button: the same", async function () {
    var p = await page("calc"); p.d.querySelector(".helpbtn").focus(); p.d.querySelector(".helpbtn").click(); await sleep(40); var o = p.ovs()[0];
    return [!!o && p.at() === "Close help" && o.getAttribute("aria-modal") === "true", p.at()];
  });
  await check("closed by Close, by Esc or by a press beside it: the caret is back where it was", async function () {
    var p = await page(), out = [], o = await p.open(A);
    T.button(o, "Close").click(); await sleep(40); out.push(p.d.activeElement === p.from);
    await p.open(A); p.key("Escape"); await sleep(40); out.push(p.d.activeElement === p.from && !p.ovs().length);
    o = await p.open(A); o.click(); await sleep(40); out.push(p.d.activeElement === p.from && !p.ovs().length);
    return [out.join() === "true,true,true", out];
  });
  await check("a lesson over a help page: Esc closes the lesson alone, and the caret is back on the word that opened it", async function () {
    var p = await page("sheet"); p.L.guide.open("sheet"); await sleep(40); var g = p.ovs()[0], w = g.querySelector("[data-lesson]"); w.focus(); var on = p.d.activeElement === w;
    w.click(); await sleep(40); var n = p.ovs().length; p.key("Escape"); await sleep(40);
    return [on && n === 2 && p.ovs().length === 1 && p.ovs()[0] === g && p.d.activeElement === w, [on, n, p.ovs().length, p.at()]];
  });
  await check("a lesson opened from a lesson: one Esc closes the one on top only, the next the other, the third nothing", async function () {
    var p = await page(), a = await p.open("zz_one"); all(a, "[data-lesson]")[0].click(); await sleep(40); var n = [p.ovs().length]; p.key("Escape"); await sleep(40); n.push(p.ovs().length);
    var left = p.ovs()[0] === a; p.key("Escape"); await sleep(40); n.push(p.ovs().length); var e = p.key("Escape");
    return [n.join() === "2,1,0" && left && !e.defaultPrevented && !p.errs.length, [n, left, e.defaultPrevented]];
  });
  await check("a word that opens a lesson is reached by Tab and opens by Enter and by Space, in a lesson and in a tile", async function () {
    var p = await page(), o = await p.open("zz_one"), w = o.querySelector("[data-lesson]"), out = [w.tabIndex === 0 && w.getAttribute("role") === "button"];
    w.focus(); var e = p.key("Enter"); await sleep(40); out.push(p.ovs().length === 2 && e.defaultPrevented); p.ovs().forEach(function (x) { T.button(x, "Close").click(); }); await sleep(40);
    p.key("Tab"); var t = all(p.d, "main [data-lesson]").filter(function (x) { return x.tagName === "SPAN"; }); out.push(t.length > 0 && t.every(function (x) { return x.tabIndex === 0 && x.getAttribute("role") === "button"; }));
    if (t[0]) { t[0].focus(); e = p.key(" "); await sleep(40); out.push(p.ovs().length === 1 && e.defaultPrevented); }
    return [out.join() === "true,true,true,true", out];
  });
  await check("...a button that carries a lesson opens it once, not twice", async function () {
    var p = await page(), b = p.d.createElement("button"); b.setAttribute("data-lesson", "zz_two"); b.textContent = "b"; p.d.querySelector("main").appendChild(b); b.focus(); p.key("Tab"); var e = p.key("Enter"); await sleep(40); var n = p.ovs().length; b.click(); await sleep(40);
    return [n === 0 && !e.defaultPrevented && p.ovs().length === 1 && !b.hasAttribute("role") && T.has(JS, "DIALOG_KEYS"), [n, e.defaultPrevented, p.ovs().length]];
  });
  await check("Tab stays in the dialog on top: from the last control to the first, and Shift+Tab back; in between it is left alone", async function () {
    var p = await page(), o = await p.open("zz_one"), w = o.querySelector("[data-lesson]"), first = o.querySelector("button"), out = [];
    w.focus(); var e = p.key("Tab"); out.push(p.d.activeElement === first && e.defaultPrevented); e = p.key("Tab", { shiftKey: true }); out.push(p.d.activeElement === w && e.defaultPrevented);
    T.button(o, "Close").focus(); e = p.key("Tab", { shiftKey: true }); out.push(!e.defaultPrevented); p.from.focus(); e = p.key("Tab"); out.push(o.contains(p.d.activeElement) && e.defaultPrevented);
    return [out.join() === "true,true,true,true", [out, p.at()]];
  });
  await check("the text of a long lesson can be scrolled with the keys: its body takes the caret", async function () {
    var p = await page(), o = await p.open(A); return [o.querySelector(".guide-body").tabIndex === 0, o.querySelector(".guide-body").tabIndex];
  });
  await check("the caret a lesson's own tool has taken is not moved (Notes), and a dialog closed for another tile gives no error", async function () {
    var p = await page(); p.L.mathLessons.open(A); var o = p.ovs()[0]; T.button(o, "Notes").click(); await sleep(60); var kept = p.d.activeElement === o.querySelector(".ln-panel");
    p.from.remove(); o.remove(); await T.go(p, "calc"); await sleep(40); return [kept && !p.errs.length && T.has(JS, "DIALOG_KEYS"), [kept, p.errs]];
  });
  await check("a dialog that is not a lesson or a help page is left as it is", async function () {
    var p = await page(), d = p.d.createElement("div"); d.className = "guide-overlay"; d.setAttribute("role", "dialog"); d.innerHTML = "<div class='guide-body'><button>x</button></div>"; p.d.body.appendChild(d); await sleep(40); var e = p.key("Tab");
    return [!d.hasAttribute("aria-modal") && p.d.activeElement === p.from && !e.defaultPrevented && T.has(JS, "DIALOG_KEYS"), [p.at(), e.defaultPrevented]];
  });
  await check("hold: Enter and Space in a box, and a key held for another program, are left alone", async function () {
    var p = await page(), i = p.d.createElement("textarea"); p.d.querySelector("main").appendChild(i); i.focus(); var a = p.key("Enter"), b = p.key(" "), c = p.key("Enter", { ctrlKey: true }); return [!a.defaultPrevented && !b.defaultPrevented && !c.defaultPrevented, ""];
  });
  await check("hold: the lessons, the help pages and the index are the same, with no error, with the module cut out", async function () {
    var a = await T.boot(JS), b = await T.boot(T.cut(JS, ["DIALOG_KEYS"])); return [!a.errs.length && !b.errs.length && JSON.stringify(a.L.suite.entries()) === JSON.stringify(b.L.suite.entries()), [a.errs, b.errs]];
  });
  await check("a browser without MutationObserver loads and opens a lesson as before", async function () {
    var p = await T.boot(JS, { before: "window.MutationObserver = undefined;" }); p.L.mathLessons.open(A); await sleep(40); return [!p.errs.length && all(p.d, ".lesson-overlay").length === 1 && T.has(JS, "DIALOG_KEYS"), p.errs];
  });
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
