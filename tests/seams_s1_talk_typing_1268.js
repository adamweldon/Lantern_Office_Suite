// seams_s1_talk_typing_1268.js -- order s1 (agent/orders/2026-12-26-seams): typing in Chat's box while Talk listens ends
// Talk. VOICE_CHAT. The whole page in jsdom, with a stand-in microphone, sound card and ear.
// Usage: node tests/seams_s1_talk_typing_1268.js [inner source]
"use strict";
var M = require("./review3_voice_lib.js"), K = M.K, wait = K.wait, pass = 0, fail = 0;
function check(name, ok, info) { if (ok) { pass++; console.log("ok   " + name); } else { fail++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + JSON.stringify(info).slice(0, 400))); } }
K.check = function (part, name, ok, info) { check(name, ok, info); };
var TYPED = "Talk was stopped: you are typing.", BOTH = "Back and forth is off: you are typing. Tick it to go on.", SENT = "Talk was stopped: your question was sent.";
var s, w, d, gate = null;
function box() { return s.input().value; }
function talk() { return s.buttons(/^Talk$/)[0]; }
function stop() { return s.buttons(/^Stop$/)[0]; }
function line() { return s.log().nextSibling.textContent; }
function added(had) { return s.notes().slice(had); }
function count(list, t) { return list.filter(function (x) { return x === t; }).length; }
async function fresh() {
  gate = null; s.queue = ["ANSWER: ok"];
  if (s.log()) { if (s.tick() && s.tick().checked) s.tick().click(); if (stop()) stop().click(); await wait(20); }
  await s.fresh(); s.input().value = "";
  await K.until(function () { return talk() && s.tick(); }, 4000);
}
async function listening() { talk().click(); await K.until(function () { return s.live() && w.boxes.length && w.boxes[w.boxes.length - 1].onaudioprocess; }, 6000); w.hearing(0.3, true); await wait(5); }
async function soundOn() { w.hearing(1, true); w.hearing(1.5, false); await wait(120); }
// what must be so the moment typing has ended Talk, and after any sound that comes late
async function ended(name, typed, had, asked, note) {
  check(name + ": the microphone is off at once", w.live() === 0, w.live());
  check(name + ": the button says Talk", !!talk() && !stop());
  check(name + ": Chat's line is empty", line() === "", line());
  await soundOn(); if (gate) { gate(); await wait(150); }
  check(name + ": nothing heard lands in the box, which holds what was typed", box() === typed, box());
  check(name + ": nothing is sent", s.asked.length === asked, s.asked.length - asked);
  check(name + ": said once, and last: \u201c" + note + "\u201d", s.last() === note && count(added(had), TYPED) + count(added(had), BOTH) === 1, added(had));
}
async function main() {
  s = await M.page(null, { mute: true }); w = s.w; d = s.d;
  // the words are held back, once recording has ended, until gate() is called
  var hear = s.V.listen;
  s.V.listen = function (q) { var h = hear(q), done = h.done; if (gate === "hold") { var open, held = new Promise(function (ok) { open = ok; }); gate = open; h.done = held.then(function () { return done; }); } return h; };
  await s.chat(); K.rules(["VOICE_CHAT"]);
  var had, asked, adds, i;
  await fresh(); await listening(); had = s.notes().length; asked = s.asked.length; s.type("h"); await ended("typed while it listens", "h", had, asked, TYPED);
  await fresh(); s.input().value = "how long"; await listening(); had = s.notes().length; asked = s.asked.length; s.type("how long h"); await ended("typed more after words typed before Talk", "how long h", had, asked, TYPED);
  // while the browser asks
  await fresh();
  var md = w.navigator.mediaDevices, ask = md.getUserMedia, pending = [];
  md.getUserMedia = function () { return new Promise(function (ok, no) { pending.push(function () { ask.call(md).then(ok, no); }); }); };
  had = s.notes().length; asked = s.asked.length; talk().click(); await wait(30); s.type("h");
  check("typed while the browser asks: the button says Talk at once", !!talk() && !stop());
  md.getUserMedia = ask; pending.splice(0).forEach(function (f) { f(); }); await wait(150);
  await ended("typed while the browser asks, yes given later", "h", had, asked, TYPED);
  // while the words are worked out
  await fresh(); gate = "hold"; await listening(); had = s.notes().length; asked = s.asked.length; w.hearing(1, true); w.hearing(1.5, false);
  await K.until(function () { return /Working out the words/.test(line()); }, 4000);
  check("the stand-in holds \u201cWorking out the words\u201d", /Working out the words/.test(line()), line());
  s.type("h"); await ended("typed while the words are worked out", "h", had, asked, TYPED);
  // Back and forth
  await fresh(); had = s.notes().length; asked = s.asked.length; s.tick().click(); await K.until(function () { return s.live() && w.boxes[w.boxes.length - 1].onaudioprocess; }, 6000); w.hearing(0.3, true); s.type("h");
  check("Back and forth: the tick goes off", s.tick().checked === false);
  await ended("Back and forth", "h", had, asked, BOTH);
  check("Back and forth: only the one note", added(had).join("|") === BOTH, added(had));
  // ---- still listening
  var other = d.createElement("textarea"); d.body.appendChild(other);
  var KEEP = [
    ["Shift", function () { s.input().dispatchEvent(new w.KeyboardEvent("keydown", { key: "Shift", bubbles: true })); }],
    ["an arrow", function () { s.input().dispatchEvent(new w.KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })); }],
    ["a click in the box", function () { s.input().click(); }],
    ["the box emptied", function () { s.type(""); }],
    ["the box set to spaces", function () { s.type("   "); }],
    ["typing in another box", function () { other.value = "h"; other.dispatchEvent(new w.Event("input", { bubbles: true })); }]
  ];
  for (i = 0; i < KEEP.length; i++) {
    await fresh(); await listening(); had = s.notes().length; KEEP[i][1](); await wait(30);
    check("not moving: still listening after " + KEEP[i][0], w.live() === 1 && !!stop() && !added(had).length, [w.live(), added(had)]);
  }
  other.remove();
  // ---- must not move
  await fresh(); s.type("please say"); await listening(); had = s.notes().length; await soundOn(); await K.until(function () { return /drink/.test(box()); }, 4000);
  check("not moving: words typed before Talk stay and the heard ones join them", box() === "please say can i drink this", box());
  s.type(box() + " now"); await wait(30);
  check("not moving: typing after the words came says nothing", box() === "please say can i drink this now" && count(added(had), TYPED) + count(added(had), BOTH) === 0, added(had));
  // a tap on a heard word, while Talk listens again: the row puts the word in and ends nothing
  await fresh(); s.ear.sure = 0.3; await listening(); await soundOn(); await K.until(function () { return /drink/.test(box()); }, 4000); s.ear.sure = 0.95;
  await listening(); had = s.notes().length;
  var row = d.querySelector(".vc-heard"), before = box();
  [].filter.call(row.querySelectorAll("button"), function (b) { return /^drink/.test(b.textContent); })[0].click(); await wait(10);
  await wait(40);
  check("not moving: a tap on a heard word changes the box and Talk still listens", box() === "can i other this" && w.live() === 1 && !added(had).length, [before, box(), w.live(), added(had)]);
  await fresh(); s.input().value = "how long"; await listening(); had = s.notes().length; asked = s.asked.length; s.press(/^Send$/); await wait(80);
  check("not moving: a question sent while Talk listens ends it, and says so", w.live() === 0 && count(added(had), SENT) === 1 && count(added(had), TYPED) === 0 && s.asked.length === asked + 1, [w.live(), added(had), s.asked.length - asked]);
  await s.idle();
  await fresh(); await s.home(); await s.chat(); await wait(30); adds = s.adds;
  for (i = 0; i < 20; i++) { await s.home(); await s.chat(); }
  await wait(30);
  check("not moving: opening Chat 20 times adds no listener", s.adds === adds, s.adds - adds);
  check("not moving: no error on the page", !s.errs.length, s.errs.slice(0, 3));
}
main().catch(function (e) { check("the test ran to its end", false, String(e && e.stack)); }).then(function () {
  process.exitCode = fail ? 1 : 0;
  if (s) s.close();
  process.stdout.write(pass + " pass, " + fail + " fail\n" + (fail ? "" : "ALL SEAMS S1 TALK TYPING 1268 CHECKS PASS\n"), function () { process.exit(process.exitCode); });
});
