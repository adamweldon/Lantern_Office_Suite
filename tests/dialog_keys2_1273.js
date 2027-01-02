// dialog_keys2_1273.js -- order m1 of 2027-01-01 (DIALOG_KEYS: a key pressed in a lesson or a help page is not for the tile
// behind; the ? by a key in every tile; Esc in an input method's word; Shift in a held key; the caret when the opener was drawn
// again), written before it was built. agent/orders/2027-01-01-mends/. "hold" rows are right today and must stay so.
// jsdom moves no focus on Tab and presses no button by a key: a key the browser would act on is seen as one not prevented.
// Usage: node tests/dialog_keys2_1273.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js");
var JS = T.JS, check = T.check, all = T.all, sleep = T.sleep;
var LABEL = "DIALOG KEYS 2", A = "geo_perim";

async function page(app, source) {
  var p = await T.boot(source || JS); await T.go(p, app || "health");
  p.ovs = function () { return all(p.d, ".guide-overlay"); };
  p.ev = function (type, key, o) {
    var n = p.d.activeElement || p.d.body, x = { key: key, bubbles: true, cancelable: true }, k, e;
    for (k in o || {}) x[k] = o[k];
    e = new p.w.KeyboardEvent(type, x); n.dispatchEvent(e); return e;
  };
  p.key = function (key, o) { var e = p.ev("keydown", key, o); p.ev("keyup", key, o); return e; };
  p.open = async function (k) { p.L.mathLessons.open(k || A); await sleep(40); return p.ovs()[p.ovs().length - 1]; };
  // the tile behind: a listener on the document, as Deckplate, Video, Photo and the Calculator have
  p.heard = []; p.d.addEventListener("keydown", function (e) { p.heard.push(e.key); });
  p.q = function () { return p.d.querySelector(".helpbtn"); };
  p.press = function () { var e = p.d.createEvent("Event"); e.initEvent("mousedown", true, true); p.q().dispatchEvent(e); p.q().focus(); };
  p.main = p.d.querySelector("main");
  p.add = function (n, into) { (into || p.main).appendChild(n); return n; };
  p.el = function (tag, text) { var n = p.d.createElement(tag); n.textContent = text || ""; return n; };
  return p;
}
function none(e) { return !e.defaultPrevented; }

(async function () {
  await check("A: Enter and Space on Close, in a lesson and in a help page, are the browser's alone: the tile behind does not hear them", async function () {
    var p = await page("sheet"), o = await p.open(), out = [];
    T.button(o, "Close").focus(); out.push(none(p.key(" ")), none(p.key("Enter"))); o = null;
    p.ovs().forEach(function (x) { T.button(x, "Close").click(); }); await sleep(40); p.L.guide.open("sheet"); await sleep(40);
    T.button(p.ovs()[0], "Close").focus(); out.push(none(p.key(" ")), none(p.key("Enter")));
    return [out.join() === "true,true,true,true" && !p.heard.length, [out, p.heard]];
  });
  await check("A: nor the letters, the arrows, Page Down and Space pressed in the text of a help page, which scroll it", async function () {
    var p = await page("sheet"); p.L.guide.open("sheet"); await sleep(40); p.ovs()[0].querySelector(".guide-body").focus();
    var out = ["b", "7", "+", " ", "ArrowDown", "PageDown", "Home", "End", "Delete", "Backspace"].map(function (k) { return none(p.key(k)); });
    return [out.every(Boolean) && !p.heard.length, [out, p.heard]];
  });
  await check("hold: Esc, Tab, F1 and keys with Ctrl pressed in the dialog are heard as before", async function () {
    var p = await page("sheet"), o = await p.open(); o.querySelector(".guide-body").focus();
    p.key("F1"); p.key("c", { ctrlKey: true }); p.key("Tab"); p.L.guide.open("sheet"); await sleep(40); p.L.mathLessons.list(); T.button(p.ovs()[1], "Close").click(); await sleep(40);
    o.querySelector(".guide-body").focus(); p.key("Escape"); await sleep(40);
    return [p.heard.slice(0, 3).join() === "F1,c,Tab" && !p.ovs().length, [p.heard, p.ovs().length]];
  });
  await check("hold: a key with the caret outside the dialog, or with none open, is the tile's", async function () {
    var p = await page("sheet"), b = p.add(p.el("button", "x")); b.focus(); p.key(" "); p.key("b"); await p.open(); b.focus(); p.key("b");
    return [p.heard.join() === " ,b,b", p.heard];
  });
  await check("hold: a dialog that is not ours keeps its keys", async function () {
    var p = await page(), d = p.el("div"); d.className = "guide-overlay"; d.setAttribute("role", "dialog"); d.innerHTML = "<div class='guide-body'><button>x</button></div>"; p.d.body.appendChild(d); await sleep(40); d.querySelector("button").focus(); p.key("b"); p.key(" ");
    return [p.heard.join() === "b, ", p.heard];
  });
  await check("B: Esc in the middle of an input method's word leaves the lesson, alone and over a help page, and is not taken from the input method", async function () {
    var p = await page("sheet"), o = await p.open(), i, e, out = []; i = p.add(p.el("textarea"), o.querySelector(".guide-body")); i.focus();
    e = p.key("Escape", { isComposing: true }); await sleep(40); out.push(p.ovs().length, none(e)); T.button(o, "Close").click(); await sleep(40);
    p.L.guide.open("sheet"); await sleep(40); o = await p.open(); i = p.add(p.el("textarea"), o.querySelector(".guide-body")); i.focus(); e = p.key("Escape", { isComposing: true }); await sleep(40); out.push(p.ovs().length, none(e));
    p.key("Escape"); await sleep(40); out.push(p.ovs().length);
    return [out.join() === "1,true,2,true,1", out];
  });
  await check("D: Shift, Ctrl, Alt, AltGr, Meta or Caps Lock tapped while Enter is held on ?: the next repeat is still the same press", async function () {
    var out = [], ks = ["Shift", "Control", "Alt", "AltGraph", "Meta", "CapsLock"], i, p, e;
    for (i = 0; i < ks.length; i++) {
      p = await page("sheet"); p.q().focus(); p.ev("keydown", "Enter"); p.q().click(); await sleep(40); p.ev("keydown", ks[i]); p.ev("keyup", ks[i]);
      e = p.ev("keydown", "Enter", { repeat: true }); out.push(e.defaultPrevented && p.ovs().length === 1); p.ev("keyup", "Enter");
    }
    return [out.every(Boolean), out];
  });
  await check("C: the list behind was drawn again: the caret is on what is left around the opener, short of main, and no mark stays when it goes on", async function () {
    var p = await page(), box = p.add(p.el("div")), list = p.add(p.el("div"), box), b = p.add(p.el("button", "open"), list), on, i; b.focus(); await p.open();
    box.textContent = ""; i = p.add(p.el("button", "open"), p.add(p.el("div"), box)); p.key("Escape"); await sleep(40); on = p.d.activeElement === box; i.focus();
    return [on && !box.hasAttribute("tabindex") && !p.errs.length, [on, box.outerHTML.slice(0, 80), p.errs]];
  });
  await check("C, hold: an opener that stood in main itself, or a tile changed: the caret is left on nothing, main is not touched", async function () {
    var p = await page(), b = p.add(p.el("button", "open")), had = p.main.getAttribute("tabindex"), out = []; b.focus(); var o = await p.open(); b.remove(); p.key("Escape"); await sleep(40); out.push(p.d.activeElement === p.d.body, p.main.getAttribute("tabindex") === had);
    b = p.add(p.el("button", "x"), p.add(p.el("div"))); b.focus(); o = await p.open(); await T.go(p, "farming"); if (o.parentNode) T.button(o, "Close").click(); await sleep(40); out.push(p.d.activeElement === p.d.body, !p.errs.length);
    return [out.every(Boolean), out];
  });
  await check("E: the Calculator's ? reached by Tab answers Enter and Space, and works no sum", async function () {
    var p = await page("calc"), out = [], res = function () { return p.d.querySelector(".cdisp").textContent; }, was, e, how = ["Enter", " "], i;
    p.d.activeElement.blur(); p.key("7"); p.key("+"); p.key("1"); was = res();
    for (i = 0; i < 2; i++) { p.key("Tab"); p.q().focus(); p.heard = []; e = p.ev("keydown", how[i]); out.push(none(e)); e = p.ev("keydown", how[i], { repeat: true }); out.push(none(e)); e = p.ev("keyup", how[i]); out.push(none(e)); }
    return [out.every(Boolean) && res() === was && !p.heard.length, [out, was, res(), p.heard]];
  });
  await check("E, hold: the ? pressed by the pointer and its page closed, or something typed since Tab: Enter is the sum's", async function () {
    var p = await page("calc"), out = [], res = function () { return p.d.querySelector(".res").textContent; }, e;
    p.key("Tab"); p.press(); p.q().click(); await sleep(40); T.button(p.ovs()[0], "Close").click(); await sleep(40); p.key("7"); p.key("+"); p.key("1"); p.press(); e = p.key("Enter"); out.push(e.defaultPrevented, res());
    p.key("Escape"); p.key("Tab"); p.q().focus(); p.key("2"); p.key("*"); p.key("3"); e = p.key("Enter"); out.push(e.defaultPrevented, res());
    return [out.join() === "true,8,true,6", out];
  });
  await check("E, hold: a tile that plays on Space plays on the first Space after its help page was closed", async function () {
    var p = await page("sheet"); p.key("Tab"); p.q().focus(); p.key("Enter"); p.q().click(); await sleep(40); p.ev("keydown", "Enter"); T.button(p.ovs()[0], "Close").click(); await sleep(40); p.ev("keyup", "Enter");
    p.heard = []; p.key(" "); return [p.heard.join() === " " && p.d.activeElement === p.q(), p.heard];
  });
  await check("hold: with the module cut out the page loads and a lesson opens, with no error", async function () {
    var p = await page("health", T.cut(JS, ["DIALOG_KEYS"])); await p.open(); return [!p.errs.length && p.ovs().length === 1, p.errs];
  });
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
