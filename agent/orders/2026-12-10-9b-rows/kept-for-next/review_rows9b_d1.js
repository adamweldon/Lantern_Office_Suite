// review_rows9b_d1.js -- a reviewer's cases (d1, 2026-12-10) for the rule in AI_DOOR_ACT build(): a door block's first
// line ("MAKE PDF EDIT: keep pages 1,2,3,4") read as its first change when it reads whole as a command of that door
// and no line under it uses the same command; else a name, as before. The cases are in
// tests/fixtures/review_rows9b_d1.json; each has a check:
//   ok        -- the block is made (true) or refused (false)
//   planAs    -- the lines of a block whose plan the case's plan must equal (built in the same page, on the same thing)
//   header    -- "read": the first sentence says the change was read from the first line; "name": no sentence says so
//   saidNot   -- a pattern no sentence may hold (a sentence that is false when the block's last line is done)
//   problemHas -- a pattern the refusal must hold
// The thing: the bench question's own stand-in when the case has an id, else the stand-ins of tests/ai_doors.js.
// LANTERN_SRC=<page source> runs it against another page (default src/lantern.inner.html).
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js");
var FIX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_rows9b_d1.json"), "utf8"));
var SPEC = {
  video: { name: "Harvest", fps: 30, clips: [{ name: "street.mp4", len: 8 }, { name: "garden.mp4", len: 6, from: 2 }, { name: "market.mp4", len: 10 }], sounds: [{ name: "song.mp3", at: 0, len: 24 }] },
  sheet: { title: "Shopping", rows: [["Item", "Qty", "Price", "Cost"], ["Bread", 2, 1.5], ["Rice", 5, 0.8], ["Beans", 3, 1.2], ["Oil", 1, 4]] },
  pdf: { name: "Pump manual.pdf", pages: ["Contents", "Safety", "Parts", "Warranty terms", "Fitting", "Priming", "Starting", "Daily checks", "Wiring diagram for the motor", "Faults", "Spares", "Notes"], turned: { 7: 90 } }
};
var KIND = { video: "VIDEO EDIT", sheet: "SHEET EDIT", pdf: "PDF EDIT" };
function canon(v) {
  if (Array.isArray(v)) return v.map(canon);
  if (v && typeof v === "object") { var o = {}; Object.keys(v).sort().forEach(function (k) { o[k] = canon(v[k]); }); return o; }
  return v;
}
function planOf(m) {
  if (!m || !m.plan) return null;
  var o = {}, k; for (k in m.plan) if (["said", "steps", "door", "after", "notes"].indexOf(k) < 0) o[k] = m.plan[k];
  return JSON.stringify(canon(o));
}
// an open case (accepted as open by the lead after review 1, 2026-12-10: "open": true, "open_why") is printed "open" and
// counted, not failed; an open case that passes is a FAIL, so the flag cannot hide a change.
B.boot(process.env.LANTERN_SRC || process.argv[2]).then(function (X) {
  var L = X.L, D = X.D, fails = 0, opens = 0, n = 0, got = [];
  var all = L.aiBench && L.aiBench.questions ? L.aiBench.questions("a").concat(L.aiBench.questions("b")) : [];
  function within(c, fn) {
    var it = c.id ? all.filter(function (x) { return x.id === c.id; })[0] : null, undo;
    if (c.id && !it) throw new Error("no bench question " + c.id);
    if (it) { var us = (L.aiBenchSetup || []).map(function (f) { return f(it); }).filter(function (u) { return typeof u === "function"; }); undo = function () { us.forEach(function (u) { u(); }); }; }
    else undo = D.stand(c.door, D.get(c.door).fromSpec(SPEC[c.door]));
    try { return fn((it && it.q) || c.question || ""); } finally { undo(); }
  }
  FIX.cases.forEach(function (c) {
    n++;
    var why = [], m = null, ref = null, k = c.check || {};
    try {
      if (!L.aiAct || !L.aiAct.build || !D) throw new Error("AI_DOOR_ACT or AI_DOORS is missing");
      within(c, function (q) {
        m = L.aiAct.build(c.input, q);
        if (k.planAs) ref = L.aiAct.build("MAKE " + KIND[c.door] + ": reference\n" + k.planAs + "\nEND", q);
      });
      if (!m) why.push("no block was made");
      else {
        var said = (m.plan && m.plan.said) || [], probs = (m.problems || []).join(" | ");
        if (k.ok !== undefined && !!m.ok !== k.ok) why.push(k.ok ? "refused: " + probs : "made, and it should have been refused");
        if (k.ok && k.planAs && m.ok && planOf(m) !== planOf(ref)) why.push("the plan is not the plan of: " + k.planAs.replace(/\n/g, " / "));
        if (k.header === "read" && m.ok && !/from the block’s first line/.test(said[0] || "")) why.push("the first line was not read as a change (or not said)");
        if (k.header === "name" && said.some(function (s) { return /from the block’s first line/.test(s); })) why.push("the first line, a name, was read as a change");
        if (k.saidNot && said.some(function (s) { return new RegExp(k.saidNot).test(s); })) why.push("a sentence says " + k.saidNot);
        if (k.problemHas && !m.ok && !new RegExp(k.problemHas).test(probs)) why.push("the refusal does not say " + k.problemHas + ": " + probs);
      }
    } catch (e) { why.push("threw: " + ((e && e.message) || e)); }
    var good = !why.length, head = good ? "ok    " : "FAIL  ";
    if (c.open && good) { head = "FAIL  "; why = ["open case passes: remove the flag"]; }
    else if (c.open) { head = "open  "; why.push("(open: " + (c.open_why || "") + ")"); }
    if (head === "FAIL  ") fails++; else if (head === "open  ") opens++;
    got.push({ n: c.n, ok: good, got: m ? (m.ok ? "made: " + ((m.plan && m.plan.said) || []).join(" / ") : "refused: " + (m.problems || []).join(" | ")) : "no block", why: why.join("; ") });
    console.log(head + "#" + c.n + " [" + c.kind + "] " + c.input.replace(/\n/g, " | ") + (head === "ok    " ? "" : "\n      " + why.join("; ")));
  });
  if (process.env.REVIEW_GOT) fs.writeFileSync(process.env.REVIEW_GOT, JSON.stringify(got, null, 1));
  if (fails) { console.log(fails + " of " + n + " REVIEW ROWS9B D1 CHECKS FAIL"); process.exit(1); }
  console.log("ALL REVIEW ROWS9B D1 CHECKS PASS (" + n + ", " + opens + " open)");
  process.exit(0);
}).catch(function (e) { console.log("FAIL  boot: " + ((e && e.message) || e)); process.exit(1); });
