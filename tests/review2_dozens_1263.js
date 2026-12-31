// review2_dozens_1263.js -- the second review of AI_DOZENS (the dozen-cost card, 1.24.63), by a reviewer who did not
// write it and had not read the first review's cases. Inputs: tests/fixtures/review2_dozens_1263/cases.json, each with
// the reviewer's own verdict: fit true (the card may be shown, and if shown its filled line must give the reviewer's
// worked value; not shown is a safe miss), fit false (a look-alike: parse null, no dozen-cost, and the cards as with
// AI_DOZENS cut out), fit "either" (a fair question the grammar need not read: if a card is shown its value is right).
// Also: a shown dozen card stands alone; parse's values are the reviewer's; no input (and no long made-up input) takes
// over 50 ms. Run: node tests/review2_dozens_1263.js [inner html]   (default src/lantern.inner.html)
// Ends "ALL REVIEW2 DOZENS 1263 CHECKS PASS" (exit 0), else "<n> REVIEW2 DOZENS 1263 FAILURES" (exit 1).
"use strict";
var path = require("path"), fs = require("fs"), os = require("os");
var T = require("./cards_boot_1259.js");
var SRC = process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html");
var CASES = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_dozens_1263", "cases.json"), "utf8"));
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 1500))); } }
var cand = fs.readFileSync(SRC, "utf8");
var MOD = (cand.match(/\n\/\/ MODULE: AI_DOZENS - START[\s\S]*?\/\/ MODULE: AI_DOZENS - END\n/) || [""])[0];
var TMP = fs.mkdtempSync(path.join(os.tmpdir(), "review2_dozens_"));
fs.writeFileSync(path.join(TMP, "dropped.html"), MOD ? cand.replace(MOD, "\n") : cand);
var w = T.boot(SRC), wd = T.boot(path.join(TMP, "dropped.html"));
setTimeout(function () {
  var L = w.Lantern, LD = wd.Lantern, A = L.assist;
  function J(x) { return JSON.stringify(x); }
  function close(a, b) { return typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)); }
  function parse(q) { try { return L.aiDozens.parse(q); } catch (e) { return { err: e.message }; } }
  var card = (L.assistCards || []).filter(function (c) { return c && c.id === "dozen-cost"; })[0];
  ok("module present: AI_DOZENS, Lantern.aiDozens.parse, card dozen-cost ={price}*{dozens}*12", !!MOD && !!L.aiDozens && !!card && card.compose === "={price}*{dozens}*12", card && card.compose);
  function fill(v) { var s = String(card.compose); Object.keys(v).forEach(function (k) { s = s.split("{" + k + "}").join(String(v[k])); }); return s; }
  function val(line) { try { var r = A.run(line); return r ? r.value : null; } catch (e) { return null; } }
  var wrong = [], lookCard = [], moved = [], slow = [], notAlone = [], read = 0, fairN = 0, missed = [], eitherShown = 0;
  CASES.forEach(function (c) {
    var t0 = Date.now(), p = parse(c.q), ids = T.ids(L, c.q), ms = Date.now() - t0;
    // (1.24.71) timed a second time before it is called slow: in the whole run on a two-core machine one input took 51 ms once (a stall of the machine, not of the rule)
    if (ms > 50) { t0 = Date.now(); parse(c.q); T.ids(L, c.q); ms = Date.now() - t0; }
    if (ms > 50) slow.push([c.q.slice(0, 60), ms]);
    var shown = ids.indexOf("dozen-cost") >= 0;
    var v = shown && p && p.values ? val(fill(p.values)) : null;
    if (c.fit === false) {
      if (shown || p !== null) lookCard.push([c.tag, c.q, ids, p, v]);
      else if (J(T.cards(L, c.q)) !== J(T.cards(LD, c.q))) moved.push([c.tag, c.q, T.ids(LD, c.q), ids]);
      return;
    }
    if (c.fit === true) fairN++;
    if (!shown) { if (p) wrong.push([c.tag, c.q, "parse read it but no card", p]); else if (c.fit === true) missed.push(c.q); return; }
    if (c.fit === true) read++; else eitherShown++;
    if (!p || !p.values || !close(v, c.want) || !close(p.expected, c.want) || !close(p.values.price, c.price) || !close(p.values.dozens, c.dozens)) wrong.push([c.tag, c.q, p, v, c.want]);
    if (!(ids.length === 1 && ids[0] === "dozen-cost")) notAlone.push([c.q, ids]);
  });
  console.log("cases " + CASES.length + ": fair " + fairN + ", read and shown " + read + ", safe misses " + missed.length + "; either-kind shown " + eitherShown);
  missed.slice(0, 400).forEach(function (q) { console.log("  miss: " + JSON.stringify(q)); });
  ok("R1 every card shown gives the reviewer's worked value (and parse's values are the question's)", !wrong.length, wrong);
  ok("R2 no look-alike gets parse or the dozen card", !lookCard.length, lookCard);
  ok("R3 a look-alike's cards are as with AI_DOZENS cut out", !moved.length, moved);
  ok("R4 a dozen card shown stands alone", !notAlone.length, notAlone);
  // long and odd inputs, for time
  var big = [
    "Eggs cost " + new Array(20001).join("9") + " dollars each. How much do 3 dozen eggs cost?",
    "Eggs cost 5 dollars each. How much do " + new Array(20001).join("1") + " dozen eggs cost?",
    new Array(5001).join("eggs ") + "cost 5 dollars each. How much do 3 dozen eggs cost?",
    new Array(5001).join("Eggs cost 5 dollars each. "),
    "Eggs cost 5" + new Array(5001).join(".5") + " dollars each. How much do 3 dozen eggs cost?",
    "Eggs cost 5 dollars each. How much do 3 dozen eggs" + new Array(5001).join(" of milk") + " cost?",
    new Array(50001).join(" ") + "x"
  ];
  big.forEach(function (q) { var t0 = Date.now(); var p = parse(q); var ms = Date.now() - t0; if (ms > 50 || (p && !p.err)) slow.push([q.slice(0, 40), ms, p]); });
  [null, undefined, 5, {}, [], true].forEach(function (q) { var p = parse(q); if (p !== null) slow.push(["non-string", String(q), p]); });
  ok("R5 nothing is slow (50 ms an input, long ones too) and nothing odd is read", !slow.length, slow);
  if (fails) { console.log(fails + " REVIEW2 DOZENS 1263 FAILURES (" + passes + " passed)"); process.exit(1); }
  console.log("ALL REVIEW2 DOZENS 1263 CHECKS PASS (" + passes + " checks)"); process.exit(0);
}, 400);
