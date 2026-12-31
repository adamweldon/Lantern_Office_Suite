// frame_keys_1271.js -- (1.24.71, orders f1 and f2) the closed frame of a made tile, two things left open by the reviews of
// 1.24.70, written before either was mended: a tile has no voice (some browsers' voices speak through a server), and a person
// with only a keyboard can always leave a tile, which ends it. agent/orders/2026-12-30-frame/.
// In jsdom no script of a frame runs, so the guard is run here in a window of its own, and what the frame sends is sent by
// hand. That real keys do it, against tiles that hold Tab, is tests/browser/frame_keys_1271.py.
// Usage: node tests/frame_keys_1271.js [candidate inner source] [guard|keys]
//   guard: only order f1's rows (MADE_TILE_GUARD); keys: only order f2's (MADE_TILE_KEYS); neither word: all of them
"use strict";
var part = process.argv.slice(2).filter(function (a) { return /^(guard|keys)$/.test(a); })[0] || "";
process.argv = process.argv.filter(function (a) { return !/^(guard|keys)$/.test(a); });
var T = require("./made_tile_shared.js"), check = T.check, ok = T.ok, LABEL = "FRAME KEYS 1271";
var JSDOM = require("jsdom").JSDOM;
var FIRE = require("jsdom/lib/jsdom/living/helpers/events"), IDL = require("jsdom/lib/generated/idl/utils"), KEYS = require("jsdom/lib/generated/idl/KeyboardEvent");
var TILE = "<p>one</p>";
// the fixed words
var LINE = "With the keyboard: press Esc twice to leave the tile. That stops it.";
var LEFT = "Lantern stopped the tile because you left it with the keyboard. Press Try it to run it again.";
var OUTSIDE = "Lantern stopped the tile because you clicked or typed outside it. Press Try it to run it again.";
var VOICE = "There is no voice here: write the words into the page.";
var SPEECH = ["speechSynthesis", "SpeechSynthesis", "SpeechSynthesisUtterance", "SpeechSynthesisVoice", "SpeechSynthesisEvent", "SpeechSynthesisErrorEvent",
  "SpeechRecognition", "webkitSpeechRecognition", "webkitSpeechGrammar", "webkitSpeechGrammarList", "webkitSpeechRecognitionEvent"];

// --- order f1: the guard, run as MADE_TILE_PAGE runs it, first in a window ---------------------------------------
async function guarded(before) {
  var p = await T.boot(T.JS), text = p.L.madeTile.guard.toString();
  var w = new JSDOM("<!DOCTYPE html><body><input id=i>", { runScripts: "outside-only", url: "http://localhost/" }).window;
  var out = { w: w, told: [], sent: [], now: 100000 };
  SPEECH.forEach(function (k) {
    var v = k === "speechSynthesis" ? { speak: function () {}, getVoices: function () { return []; } } : function () {};
    // as Web IDL has it: the voice itself is a getter of the window's own
    if (k === "speechSynthesis") Object.defineProperty(w, k, { configurable: true, enumerable: true, get: function () { return v; } });
    else Object.defineProperty(w, k, { configurable: true, writable: true, value: v });
  });
  w.AudioContext = function () {};
  out.had = SPEECH.filter(function (k) { return k in w; }).length;
  w.postMessage = function (d) { out.sent.push(d); };
  w.Date.now = function () { return out.now; };
  if (before) before(w);
  w.__tell = function (t, s) { out.told.push([t, s]); };
  w.eval("(function () { var call = Function.prototype.call, W = window;" +
    "function put(o, k, f) { Object.defineProperty(o, k, { configurable: true, writable: true, value: f }); }" +
    "function off(o, k) { delete o[k]; if (k in o) put(o, k, undefined); }" +
    "(" + text + ")(W, W.__tell, function () { return 0; }, put, off, call.bind(RegExp.prototype.exec), call.bind(String.prototype.slice)); })();");
  function init(k, o) {
    var i = { key: k, bubbles: true, cancelable: true }, n;
    for (n in o || {}) i[n] = o[n];
    return i;
  }
  // a key as the browser sends it (isTrusted true): jsdom's own maker of events, that no script of a page can reach
  out.key = function (k, o) { FIRE.fireAnEvent("keydown", IDL.implForWrapper(w.document.getElementById("i")), KEYS, init(k, o)); };
  // a key made up by the tile
  out.made = function (k) { w.document.getElementById("i").dispatchEvent(new w.KeyboardEvent("keydown", init(k))); };
  out.outs = function () { return out.sent.filter(function (d) { return d && d.lantern === "made-tile" && d.t === "out"; }).length; };
  return out;
}
async function guardRows() {
  await check("[f1] every way to a voice, and to a microphone that listens through a server, is gone from the tile's window; its sound is not", async function () {
    var g = await guarded(), still = SPEECH.filter(function (k) { return g.w[k] !== undefined; });
    return [g.had === SPEECH.length && !still.length && typeof g.w.AudioContext === "function", [g.had, still]];
  });
  await check("[f1] a tile that asks first whether there is a voice sees that there is none, and is told of nothing refused", async function () {
    var g = await guarded(), r = g.w.eval("('speechSynthesis' in window ? 'in ' : '') + (window.speechSynthesis ? 'voice' : 'no voice')");
    return [r === "no voice" && !g.told.length, [r, g.told]];
  });
  await check("[f1] what to write in place of a voice, for the two names that tell it, and for nothing else", async function () {
    var M = (await T.boot(T.JS)).L.madeTile;
    var a = ["speechSynthesis is not defined", "SpeechSynthesisUtterance is not defined", "window.SpeechSynthesisUtterance is not a constructor"].map(function (s) { return M.remedy("error", s); });
    var b = ["bird.speak is not a function", "Cannot read properties of undefined (reading 'speak')", "speech is not defined", "boom"].map(function (s) { return M.remedy("error", s); });
    var c = M.remedy("refused", "alert") + "|" + M.remedy("error", "Failed to read the 'localStorage' property from 'Window': The document is sandboxed");
    return [a.join("|") === [VOICE, VOICE, VOICE].join("|") && b.join("") === "" && c === "Write it into the page.|There is no storage here: keep it in a variable.", [a, b, c]];
  });
  await check("[f1] Esc twice within a second is told to Lantern's page, once; four times, twice", async function () {
    var g = await guarded(), n;
    g.key("Escape"); g.now += 300; n = g.outs(); g.key("Escape"); n += "," + g.outs();
    g.now += 5000; g.key("Escape"); g.now += 100; g.key("Escape"); n += "," + g.outs();
    return [n === "0,1,2", [n, g.sent]];
  });
  await check("[f1] not told: Esc once, a key between, more than a second between, Esc held down, other keys twice", async function () {
    // the time is the event's own, when the key was pressed; the clock, 5 s on at each question, is when a slow tile hears it
    var at = 5000, n = [], g = await guarded(function (w) {
      Object.defineProperty(w.Event.prototype, "timeStamp", { configurable: true, get: function () { return at; } });
    });
    g.w.Date.now = function () { return g.now += 5000; };
    function step(f) { f(); n.push(g.outs()); at += 9000; }
    step(function () { g.key("Escape"); });
    step(function () { g.key("Escape"); g.key("a"); g.key("Escape"); });
    step(function () { g.key("Escape"); at += 1200; g.key("Escape"); });
    step(function () { g.key("Escape"); g.key("Escape", { repeat: true }); g.key("Escape", { repeat: true }); });
    step(function () { ["Tab", "Tab", "Enter", "Enter", " ", " ", "ArrowUp", "ArrowUp"].forEach(function (k) { g.key(k); }); });
    // and after all these it still hears two
    g.key("Escape"); at += 900; g.key("Escape"); n.push(g.outs());
    return [n.join() === "0,0,0,0,0,1", n];
  });
  await check("[f1] keys the tile makes up count for nothing: two Escs of its own are not told, and none of its own comes between two real ones", async function () {
    var g = await guarded(), n = [], got = 0;
    g.w.document.addEventListener("keydown", function () { got++; });
    g.made("Escape"); g.made("Escape"); n.push(g.outs()); g.key("Escape"); g.made("Escape"); n.push(g.outs());
    g.made("a"); g.key("Escape"); n.push(g.outs());
    return [n.join() === "0,0,1" && got === 6, [n, got]];
  });
  await check("[f1] the tile still gets its own Esc and its own Tab", async function () {
    var g = await guarded(), got = [];
    g.w.document.addEventListener("keydown", function (e) { got.push(e.key + (e.defaultPrevented ? "!" : "")); });
    g.key("Escape"); g.key("Tab"); g.key("Tab", { shiftKey: true });
    return [got.join() === "Escape,Tab,Tab" && !g.outs(), got];
  });
  await check("[f1] a tile that holds every key, and has changed the clock, the key's name, Function.prototype and postMessage, cannot stop it", async function () {
    var g = await guarded();
    g.w.eval("['keydown', 'keyup'].forEach(function (n) { window.addEventListener(n, function (e) { e.preventDefault(); e.stopImmediatePropagation(); }, true); });" +
      "Date.now = function () { return Math.random() * 1e15; }; window.postMessage = function () {}; window.setTimeout = function () {};" +
      "Object.defineProperty(KeyboardEvent.prototype, 'key', { get: function () { return 'x'; } }); Object.defineProperty(KeyboardEvent.prototype, 'repeat', { get: function () { return true; } });" +
      "Object.defineProperty(Event.prototype, 'timeStamp', { get: function () { return Math.random() * 1e15; } });" +
      "Function.prototype.call = Function.prototype.apply = Function.prototype.bind = function () { throw 1; }; RegExp.prototype.test = function () { return false; };");
    g.key("Escape"); g.now += 200; g.key("Escape");
    return [g.outs() === 1, g.sent];
  });
  await check("[f1] the guard still stands on one line in the page, with no comment in it", async function () {
    var M = (await T.boot(T.JS)).L.madeTile, line = M.page(TILE, "r1").split("\n");
    return [line.length === 1 && line[0].indexOf(")(\"r1\",function (W,") > 0 && !/ \/\/ |\/\*/.test(line[0]) && /speech/i.test(line[0]), line.length];
  });
}

// --- order f2: Lantern's own side ----------------------------------------------------------------------------------
function el(p, tag) { return p.d.body.appendChild(p.d.createElement(tag)); }
function fire(p, x, k) { x.dispatchEvent(new p.w.Event(k, { bubbles: true })); }
async function started(o) {
  var p = await T.boot(T.JS, o), q = { p: p, M: p.L.madeTile, told: [] }, box = el(p, "div");
  q.host = box.appendChild(p.d.createElement("div")); q.button = el(p, "button"); q.area = el(p, "textarea");
  q.go = function () {
    q.r = q.M.run(q.host, TILE, { title: "t", onChange: function (r) { q.told.push(q.M.say(r)); } });
    q.f = q.host.querySelector("iframe"); q.inner = {};
    if (q.f) Object.defineProperty(q.f.contentWindow, "0", { configurable: true, value: q.inner });
    return q;
  };
  // the caret goes into the tile, as the browser shows it to Lantern's page
  q.enter = async function () { q.f.focus(); if (p.d.activeElement !== q.f) throw new Error("the stand-in for the caret does not hold"); p.w.dispatchEvent(new p.w.Event("blur")); await T.sleep(20); };
  q.msg = function (source, data) {
    var e = new p.w.MessageEvent("message", { data: data });
    Object.defineProperty(e, "source", { configurable: true, value: source }); p.w.dispatchEvent(e);
  };
  q.lines = function () { return T.all(p.d.body, "*").filter(function (x) { return !x.children.length && x.textContent.trim() === LINE; }); };
  q.running = function () { return !!q.host.querySelector("iframe"); };
  return q;
}
var OUT = { lantern: "made-tile", t: "out" };
async function keyRows() {
  await check("[f2] the caret was in the tile and comes to a button of Lantern's by the keyboard: the tile ends, told once, with the true sentence", async function () {
    var q = (await started()).go(); await q.enter();
    q.button.focus();
    return [!q.running() && q.told.length === 1 && q.told[0] === LEFT && q.M.say(q.r.report()) === LEFT && q.r.report().state === "stopped" && q.p.d.activeElement === q.button, [q.running(), q.told, q.r.report()]];
  });
  await check("[f2] the same on a link, on a check box and on any key there", async function () {
    var out = [], q, x, i, kinds = [["a", "focusin"], ["input", "focusin"], ["button", "keydown"]];
    for (i = 0; i < 3; i++) { q = (await started()).go(); await q.enter(); x = el(q.p, kinds[i][0]); if (i === 1) x.type = "checkbox"; fire(q.p, x, kinds[i][1]); out.push(q.running() + " " + q.told.join()); }
    return [out.every(function (s) { return s === "false " + LEFT; }), out];
  });
  await check("[f2] before the caret was ever in the tile, walking over Lantern's buttons to it ends nothing", async function () {
    var q = (await started()).go();
    q.button.focus(); fire(q.p, q.button, "keydown"); q.p.w.dispatchEvent(new q.p.w.Event("blur")); await T.sleep(20); fire(q.p, q.button, "focusin");
    var stays = q.running(); await q.enter(); fire(q.p, q.f, "focusin");
    // and it does end after that: a check that only ever sees "stays" proves nothing
    var inside = q.running(); fire(q.p, q.button, "focusin");
    return [stays && inside && !q.running(), [stays, inside, q.running()]];
  });
  await check("[f2] Esc twice, told by the tile's own page while the caret is in it: the tile ends, it is said, and the caret is where the tile was", async function () {
    var q = (await started()).go(); await q.enter();
    q.msg(q.inner, OUT);
    return [!q.running() && q.told.length === 1 && q.told[0] === LEFT && q.p.d.activeElement === q.host && !q.p.errs.length, [q.running(), q.told, q.p.d.activeElement.tagName, q.p.errs]];
  });
  await check("[f2] the same words from elsewhere, or while the caret is not in the tile: nothing; from the shell (the tile sent the caret there): the tile ends", async function () {
    var q = (await started()).go(), a, b;
    q.msg(q.inner, OUT); a = q.running() && q.p.d.activeElement !== q.host;
    await q.enter();
    q.msg(q.p.w, OUT); q.msg({}, OUT); q.msg(null, OUT); q.msg(q.inner, null); q.msg(q.inner, "out"); q.msg(q.inner, { lantern: "made-tile", t: "beat" });
    q.msg(q.inner, Object.defineProperty({}, "lantern", { get: function () { throw new Error("a trap"); } }));
    b = q.running(); q.msg(q.inner, OUT); var c = !q.running();
    q.go(); q.msg(q.f.contentWindow, OUT); var d = q.running(); await q.enter(); q.msg(q.f.contentWindow, OUT);
    return [a && b && c && d && !q.running() && q.told[q.told.length - 1] === LEFT && !q.p.errs.length, [a, b, c, d, q.running(), q.told, q.p.errs]];
  });
  await check("[f2] how to leave is written before the tile, not in its place, while it runs; the frame's name says it; both go with the tile", async function () {
    var q = (await started()).go(), l = q.lines(), one = l.length === 1 && !q.host.contains(l[0]) && !!(l[0].compareDocumentPosition(q.f) & 4) && q.host.children.length === 1;
    var t = q.f.title; q.r.stop();
    var none = q.lines().length; q.go(); q.go(); var again = q.lines().length; fire(q.p, q.p.d.body, "pointerdown"); fire(q.p, q.p.d.body, "click");
    return [one && /^A made tile, in a closed frame/.test(t) && /Esc twice/.test(t) && none === 0 && again === 1 && q.lines().length === 0, [l.length, t, none, again, q.lines().length]];
  });
  await check("[f2] a press beside the tile, or the caret in a box, is told as before", async function () {
    var q = (await started()).go(), a, b; await q.enter(); fire(q.p, q.button, "pointerdown"); fire(q.p, q.button, "click"); a = q.told.join();
    q.told = []; q.go(); fire(q.p, q.area, "focusin"); b = q.told.join();
    return [a === OUTSIDE && b === OUTSIDE && q.told.length === 1 && (T.JS.indexOf("MODULE: MADE_TILE_KEYS - START") > 0), [a, b]];
  });
  await check("[f2] the hidden trial has no line, takes no caret, and what is done beside it does not end it", async function () {
    var q = await started(), n; q.M.trial(TILE, { title: "t" });
    n = T.frames(q.p); fire(q.p, q.button, "focusin"); fire(q.p, q.area, "focusin");
    return [n === 1 && T.frames(q.p) === 1 && !q.lines().length && q.p.d.activeElement === q.p.d.body && (T.JS.indexOf("MODULE: MADE_TILE_KEYS - START") > 0), [n, T.frames(q.p), q.lines().length]];
  });
  await check("[f2] a tile told as run before it was left: It ran, and then the true sentence; done and report() agree", async function () {
    var q = (await started()).go(), run = /made-tile/.test(q.f.getAttribute("srcdoc")) && /(t\d+-[a-z0-9]+)/.exec(q.f.getAttribute("srcdoc"))[1];
    q.msg(q.f.contentWindow, { lantern: "made-tile", run: run, t: "drawn", n: 1 }); await T.sleep(1800); await q.enter(); q.button.focus();
    var s = q.M.say(q.r.report()), d = await q.r.done;
    q.go(); await q.enter(); q.button.focus(); var e = q.M.say(await q.r.done);
    return [/^It ran\./.test(s) && s.slice(-LEFT.length) === LEFT && d.state === "ran" && e === LEFT, [s, d, e]];
  });
  await check("[f2] another tile after it starts afresh: its buttons may be walked over again", async function () {
    var q = (await started()).go(); await q.enter(); q.button.focus(); q.button.blur(); q.go(); q.button.focus();
    var stays = q.running(); await q.enter(); q.button.focus();
    return [stays && !q.running() && q.told.length === 2, [stays, q.running(), q.told]];
  });
  await check("[f2] where no frame can be made it says so as before, with no line", async function () {
    var q = (await started({ noFrames: true })).go(), a = q.r.report();
    return [a.ok === false && !q.lines().length && !q.p.errs.length && (T.JS.indexOf("MODULE: MADE_TILE_KEYS - START") > 0), [a, q.p.errs]];
  });
  var code = T.code(T.JS, "MADE_TILE_KEYS") || "";
  ok("[f2] MADE_TILE_KEYS is in the page, under 10,000 characters, with no closing script tag", code.length > 400 && code.length < 10000 && !/<\/script/i.test(code), code.length);
  if (code) await T.cutEach(["MADE_TILE_KEYS"], T.JS);
}
(async function () {
  if (part !== "keys") await guardRows();
  if (part !== "guard") await keyRows();
  var g = T.code(T.JS, "MADE_TILE_GUARD") || "";
  ok("MADE_TILE_GUARD is under 10,000 characters", g.length > 0 && g.length < 10000, g.length);
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
