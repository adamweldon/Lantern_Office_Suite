// review2_rows9b_d1.js -- the second review (d1, 2026-12-10) of a door block's first line done as its first change
// (AI_DOOR_ACT, build). Replays every case of tests/fixtures/review2_rows9b_d1.json on a page source (src/ by
// default; LANTERN_SRC=<path> for another) and compares with "want": the plan's steps, whether a problem went back,
// the sentences (without the note about the first line) and whether that note is there. One ok/FAIL line a case.
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js");
var FX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_rows9b_d1.json"), "utf8"));
var SPEC = {
  video: { name: "Harvest", fps: 30, clips: [{ name: "street.mp4", len: 8 }, { name: "garden.mp4", len: 6, from: 2 }, { name: "market.mp4", len: 10 }], sounds: [{ name: "song.mp3", at: 0, len: 24 }] },
  sheet: { title: "Shopping", rows: [["Item", "Qty", "Price", "Cost"], ["Bread", 2, 1.5], ["Rice", 5, 0.8], ["Beans", 3, 1.2], ["Oil", 1, 4]] },
  pdf: { name: "Pump manual.pdf", pages: ["Contents", "Safety", "Parts", "Warranty terms", "Fitting", "Priming", "Starting", "Daily checks", "Wiring diagram for the motor", "Faults", "Spares", "Notes"], turned: { 7: 90 } }
};
var NOTE = / \(Lantern read (?:this change|these changes) from the block’s first line, after MAKE [A-Z ]+:, where a name usually stands\.\)/;
B.boot(process.env.LANTERN_SRC || undefined).then(function (X) {
  var L = X.L, D = X.D, fails = 0, opens = 0;
  var all = L.aiBench && L.aiBench.questions ? L.aiBench.questions("a").concat(L.aiBench.questions("b")) : [];
  FX.cases.forEach(function (c) {
    var got, undo = function () {};
    try {
      if (!L.aiAct || !D) throw new Error("AI_ACTIONS or AI_DOORS missing");
      var q = c.question;
      if (c.bench) {
        var it = all.filter(function (x) { return x.id === c.bench; })[0]; if (!it) throw new Error("no bench question " + c.bench);
        var us = (L.aiBenchSetup || []).map(function (f) { return f(it); }).filter(function (u) { return typeof u === "function"; });
        undo = function () { us.forEach(function (u) { u(); }); }; q = it.q;
      } else undo = D.stand(c.door, D.get(c.door).fromSpec(SPEC[c.door]));
      var m = L.aiAct.build(c.input, q), p = m && m.plan, said = p && p.said ? p.said : [];
      got = { steps: p && p.steps ? p.steps.map(function (s) { return s.words + " " + JSON.stringify(s.args); }) : [], problem: !!(m && m.problems && m.problems.length),
        said: said.map(function (s) { return s.replace(NOTE, ""); }), note: said.some(function (s) { return NOTE.test(s); }) };
    } catch (e) { got = { error: String((e && e.message) || e) }; }
    try { undo(); } catch (e2) { /* nothing open */ }
    var ok = JSON.stringify(got) === JSON.stringify(c.want), head = ok ? "ok    " : "FAIL  ", note = "";
    // an open case (accepted as open by the lead after round 3, 2026-12-10: "open": true, "open_why") is printed "open" and
    // counted, not failed; an open case that passes is a FAIL, so the flag cannot hide a change.
    if (c.open && ok) { head = "FAIL  "; note = "\n      open case passes: remove the flag"; }
    else if (c.open) { head = "open  "; note = "\n      " + (c.open_why || ""); }
    if (head === "FAIL  ") fails++; else if (head === "open  ") opens++;
    console.log(head + c.n + " " + c.kind + "  " + String(c.input).replace(/\n/g, " | ").slice(0, 100) + (ok && !c.open ? "" : "\n      want " + JSON.stringify(c.want).slice(0, 400) + "\n      got  " + JSON.stringify(got).slice(0, 400)) + note);
  });
  if (X.errs.length) { fails++; console.log("FAIL  page errors: " + X.errs.slice(0, 3).join(" / ")); }
  if (fails) { console.log(fails + " OF " + FX.cases.length + " REVIEW2 ROWS9B D1 CHECKS FAILED"); process.exit(1); }
  console.log("ALL REVIEW2 ROWS9B D1 CHECKS PASS (" + FX.cases.length + ", " + opens + " open)"); process.exit(0);
}, function (e) { console.log("FAIL  the page did not start: " + e); console.log("1 OF " + FX.cases.length + " REVIEW2 ROWS9B D1 CHECKS FAILED"); process.exit(1); });
