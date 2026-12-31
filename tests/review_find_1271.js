// review_find_1271.js -- the review of 1.24.71's "find offline" job (FIND_OFFLINE, CHAT_FIND, DRILL, the Ohm's law card),
// by one who did not write them. Inputs: tests/fixtures/review_1271_find/inputs.json; what they mean: FINDINGS.md there.
// A row with "wrong" is known-wrong, by its finding's letter: "now" is what the candidate gives. The test passes while
// that stands and fails when it changes, for better or worse (mended: take "wrong" and "now" out of the row).
// Usage: node tests/review_find_1271.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js"), fs = require("fs"), path = require("path");
var JS = T.JS, sleep = T.sleep, type = T.type, n = 0, bad = [];
var ROWS = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1271_find", "inputs.json"), "utf8"));
function ok(name, cond, info) { n++; if (!cond) { bad.push(name); console.log("FAIL " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 400))); } }
function sig(r) { return (r.kind + (r.sure ? "!" : "") + " " + r.items.map(function (i) { return i.title + (i.text ? "*" : ""); }).join(" / ")).trim(); }
// does the lookup do what the row asks?
function right(row, r) {
  var w = row.want, rx;
  if (w === "any") return true;
  if (w === "notsure") return !r.sure;
  if (w.indexOf("rule:") === 0) return r.kind === "rule" ? !r.items.length : !r.items.some(function (i) { return i.text; });
  rx = new RegExp(w.slice(w.indexOf(":") + 1), "i");
  return r.items.some(function (i) { return rx.test(i.title); });
}
function key(p, node, rep) { var e = p.d.createEvent("Event"); e.initEvent("keydown", true, true); e.key = "Enter"; e.repeat = !!rep; node.dispatchEvent(e); }

(async function () {
  var p = await T.boot(JS), L = p.L;
  if (!L.findOffline) throw new Error("FIND_OFFLINE is not in this page");
  ROWS.forEach(function (row) {
    var r = L.findOffline.lookup(row.q);
    if (row.wrong) ok(row.id + " (known wrong, " + row.wrong + "; it changed) " + row.q, sig(r) === row.now, [row.now, sig(r)]);
    else ok(row.id + " " + row.q, right(row, r), [row.want, sig(r)]);
  });
  // every Health lesson: the card's text is the page's, in order, but for the title, the buttons and the Sources line
  var S = L.suite, caveat = 0;
  S.entries().filter(function (e) { return e.kind === "lesson" && e.app === "health"; }).forEach(function (e) {
    var it = L.findOffline.lookup(e.title).items.filter(function (i) { return i.key === e.id; })[0];
    if (it && !it.text) { ok("named only: " + e.title, !it.whole); return; }
    e.open(); var ov = p.d.querySelector(".lesson-overlay"), w = p.d.createTreeWalker(ov, 4), node, page = "", left = [], t = it ? it.text.replace(/[\s\u2022]/g, "") : "";
    while ((node = w.nextNode())) { var x = node.data.replace(/[\s\u2022]/g, ""); if (!x) continue; page += x; if (t.indexOf(x) < 0 && t.indexOf(x.replace(/:$/, "")) < 0) left.push(node.data.trim()); }
    ov.remove();
    if (left.some(function (x) { return /Some practical steps here are not in/.test(x); })) caveat++;
    left = left.filter(function (x) { return x !== e.title && ["Print", "Notes", "Close"].indexOf(x) < 0 && !/^Sources: /.test(x); });
    var at = 0, order = !!it && it.text.split("\n").every(function (l) { l = l.replace(/[\s\u2022]/g, "").replace(/:$/, ""); var k = page.indexOf(l, at); if (k < 0) return false; at = k; return true; });
    ok("whole and in order: " + e.title, it && it.whole && !left.length && order, [left, order]);
  });
  ok("(known, L) lessons whose line 'Some practical steps here are not in these sources' the card leaves out", caveat === 8 || caveat === 0, caveat);

  // --- Chat --------------------------------------------------------------------------------------------------------
  async function chat(src) {
    var c = await T.boot(src); c.sent = [];
    (c.L.chatTools = c.L.chatTools || []).push({ id: "review", init: function (a) { c.api = a; } });
    await T.go(c, "chat");
    c.grab = function () { c.box = c.d.querySelector("[aria-label=Message]"); c.log = c.d.querySelector("[aria-label=Conversation]"); }; c.grab();
    c.cards = function () { return T.all(c.log, "section.cf-found").length; };
    c.start = function (q) { c.box.value = q; T.button(c.box.parentNode, "Send").click(); };
    c.idle = async function () { for (var i = 0; i < 300 && c.api.busy(); i++) await sleep(20); await sleep(60); };
    c.route = function (f) { c.L.aiRoute = function (m) { c.sent.push(JSON.stringify(m)); return f(c.sent.length); }; };
    return c;
  }
  function off() { return Promise.reject(new Error("offline")); }
  function late(ms) { return function () { return new Promise(function (y, no) { setTimeout(function () { no(new Error("late")); }, ms); }); }; }
  var c, q = "my son is choking";
  c = await chat(JS); c.route(off); c.start(q); await c.idle(); ok("no AI: one card, last", c.cards() === 1 && /cf-found/.test(c.log.lastElementChild.className));
  c.start("What is the capital of Kenya?"); await c.idle(); ok("no AI, nothing sure: no card more", c.cards() === 1);
  c = await chat(JS); c.route(late(200)); c.start(q); await sleep(30); c.start("how do I treat a burn"); await c.idle(); ok("two quickly: the second waits in the box, one card", c.cards() === 1 && c.sent.length === 1 && c.box.value === "how do I treat a burn");
  c = await chat(JS); c.route(function () { return new Promise(function (y) { setTimeout(function () { y("ANSWER: Yes."); }, 200); }); }); c.start(q); await sleep(30); c.box.value = "inner tube"; T.button(c.box.parentNode, "Find offline").click(); await c.idle();
  ok("Find offline while the AI answers: the card, then the answer, the words kept", c.cards() === 1 && c.box.value === "inner tube" && /Yes\./.test(c.log.textContent) && !c.errs.length);
  c = await chat(JS); c.route(late(200)); c.start(q); await sleep(30); await T.go(c, "home"); await sleep(400); ok("Chat left before the failure: nothing on another page, no error", !c.d.querySelector(".cf-found") && !c.errs.length, c.errs);
  c = await chat(JS); c.route(function (k) { return k === 1 ? Promise.resolve("LESSON: choking") : off(); }); c.start(q); await c.idle(); ok("(known, M) the AI asked for the lesson and was then lost: no card", c.sent.length === 2 && c.cards() === 0, [c.sent.length, c.cards()]);
  c = await chat(JS); c.route(off); c.L.chatPictures = [{ id: "r", take: function () { return [{ url: "data:image/png;base64,AA==", name: "a.png" }]; }, provide: function () { return [{ url: "data:image/png;base64,AA==", name: "a.png" }]; } }]; c.start(q); await c.idle();
  ok("a picture with the question: no card", c.sent.length === 1 && /picture is not sent|image_url/.test(c.sent[0]) && c.cards() === 0, [c.sent.length, c.cards()]);
  var qs = [q, "how do I patch an inner tube", "and a tyre?", "what can Lantern do", "how do I raise goats"], modes = { answered: function () { return Promise.resolve("ANSWER: Yes."); }, "first lost": function (k) { return k === 1 ? off() : Promise.resolve("ANSWER: Yes."); }, "all lost": off };
  for (var m in modes) {
    var got = [], src = [JS, T.cut(JS, ["CHAT_FIND"]), T.cut(JS, ["FIND_OFFLINE", "CHAT_FIND"])];
    for (var i = 0; i < 3; i++) { c = await chat(src[i]); c.route(modes[m]); for (var j = 0; j < qs.length; j++) { if (!i) { c.box.value = qs[j]; T.button(c.box.parentNode, "Find offline").click(); } c.start(qs[j]); await c.idle(); } got.push(JSON.stringify(c.sent)); c.w.close(); }
    ok("messages byte for byte the same without the modules, " + m, got[0].length > 100 && got[0] === got[1] && got[0] === got[2]);
  }

  // --- the Ohm's law card -------------------------------------------------------------------------------------------
  p = await T.boot(JS); await T.go(p, "engineering");
  var f = ["Voltage", "Current", "Resistance", "Power"].map(function (l) { return p.d.querySelector("[aria-label=" + l + "]"); }), card = f[0].parentNode.parentNode, solve = T.button(card, "Solve"), clear = T.button(card, "Clear");
  function out() { return card.querySelector(".physresult").textContent; }
  function sums(i, j, a, b) {
    var x = [NaN, NaN, NaN, NaN]; x[i] = a; x[j] = b; var V = x[0], I = x[1], R = x[2], P = x[3], k = "" + i + j;
    if (k === "01") { R = V / I; P = V * I; } if (k === "02") { I = V / R; P = V * V / R; } if (k === "03") { I = P / V; R = V * V / P; }
    if (k === "12") { V = I * R; P = I * I * R; } if (k === "13") { V = P / I; R = P / I / I; } if (k === "23") { I = R < 0 && P < 0 ? NaN : Math.sqrt(P / R); V = I * R; }
    return [V, I, R, P];
  }
  var N = ["0", "-3", "5", "12", "0.02", "470", "3300", "1200000"], wrong = [], far = 0;
  for (var i1 = 0; i1 < 4; i1++) for (var j1 = i1 + 1; j1 < 4; j1++) N.forEach(function (a) { N.forEach(function (b) {
    [0, 1].forEach(function (how) {
      clear.click(); if (how) { type(p, f[j1], b); type(p, f[i1], a); key(p, f[i1]); } else { type(p, f[i1], a); type(p, f[j1], b); solve.click(); }
      var w = sums(i1, j1, +a, +b), good = w.every(isFinite);
      if (/^These two give no answer/.test(out()) === good || f[i1].value !== a || f[j1].value !== b) wrong.push([i1, j1, a, b, out()]);
      else if (good) w.forEach(function (x, k) { var v = f[k].value; if (v === "" || Math.abs(+v - x) > Math.max(0.00051, Math.abs(x) * 0.0006)) wrong.push([i1, j1, a, b, k, x, v]); });
    });
  }); });
  ok("Ohm: every pair, both orders, Solve and Enter, against the four formulas to 3 decimals", !wrong.length, wrong.slice(0, 5));
  clear.click(); type(p, f[0], "5"); type(p, f[2], "3300"); solve.click();
  ok("Ohm: 5 V and 3300 ohm is 0.00152 A (K, mended)", f[1].value === "0.00152", f[1].value);

  // --- Drill --------------------------------------------------------------------------------------------------------
  p = await T.boot(JS); await T.go(p, "drill");
  var box = p.d.querySelector("[aria-label='Your answer']"), btn = box.parentNode.querySelector("button"), said = box.parentNode.nextElementSibling, qb = p.d.querySelector(".qbig");
  function nine() { for (var i = 0; i < 9; i++) { var x = /^(\d+) \+ (\d+)/.exec(qb.textContent); box.value = String(+x[1] + +x[2]); key(p, box); } }
  nine(); box.value = "999"; for (var h = 0; h < 6; h++) key(p, box, h > 0);
  ok("Drill: Enter held at the tenth in the box: still told", /^Not quite/.test(said.textContent) && btn.textContent === "Play again", said.textContent);
  btn.click(); nine(); box.value = "999"; [1, 2].forEach(function (d) { btn.dispatchEvent(new p.w.MouseEvent("click", { bubbles: true, detail: d })); });
  ok("Drill: a double click on Check at the tenth: still told, the round over (J, mended)", /^Not quite/.test(said.textContent) && btn.textContent === "Play again", [said.textContent, btn.textContent]);

  T.closeAll();
  console.log(bad.length ? bad.length + " REVIEW FIND 1271 FAILURES (" + (n - bad.length) + " passed)" : "ALL REVIEW FIND 1271 CHECKS PASS (" + n + ")");
  process.exitCode = bad.length ? 1 : 0;
})().catch(function (e) { T.closeAll(); console.log("FAIL threw " + String((e && e.message) || e).split("\n")[0] + "\n1 REVIEW FIND 1271 FAILURES"); process.exitCode = 1; });
