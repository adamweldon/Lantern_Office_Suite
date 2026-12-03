// review10_doors_1286.js -- the reviews of "a turn that ends on LOOK lines ends on what Lantern found" replayed (doors
// lane, 2026-12-03). Each review was made by an agent that had not seen the rule written and did not read its code: it
// made cases of its own (a thing open, a question, a model's replies), ran them with tests/doors_turn.js, and judged
// what a person was shown: who the turn should end on (expect: the AI's reply, or Lantern's words), and right, wrong or
// debatable. Its fixture keeps every case with what the build it reviewed gave (final, byLantern). After the mends the
// lane wrote beside a case what the build gives now (now), where that differs, and for a case called wrong that reads
// as it did, why (kept).
// Held here: every case gives today what its fixture says; every case called wrong was changed since or is kept with
// its reason; no reply the reviewer wanted left to the AI is ended by Lantern; where the mends took Lantern's words away
// again (being surer), the count is said.
// Usage: node tests/review10_doors_1286.js [inner.html]
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js"), T = require("./doors_turn.js");
function fixture(name) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", name), "utf8")); }
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 1500)); } }
var REVIEWS = [
  // n: its cases; verdicts as the reviewer gave them; wrong: changed since, kept; spoiled: replies it wanted left to the
  // AI that Lantern ends today; lost: turns it wanted ended by Lantern, and rightly so then, that the mends leave to the AI
  { file: "review10_doors_1286.json", name: "review 10", n: 932, right: 723, wrong: 52, debatable: 157, changed: 22, asWanted: 20, kept: 30, spoiled: 0, lost: 66 },
  // review 11, of the build as mended after review 10: 111 wrong, some 85 of them an answer after the word taken for a
  // look and gainsaid ("LOOK: page 3 Building": "the words 3 building are on page 1"; "LOOK: =25": "=25 gives 25", as
  // Lantern\u2019s own reading). All 111 read otherwise now; 13 of them end on the AI\u2019s line again, without the false
  // sentence. Six replies it thought might be answers ("LOOK: clip 12", "LOOK: find out", "LOOK: =B2:B5"; it called each
  // debatable) are still ended by Lantern, with what Lantern found. THE MENDS AFTER THIS REVIEW WERE TRIED BY NOBODY ELSE.
  { file: "review11_doors_1286.json", name: "review 11", n: 1129, right: 806, wrong: 111, debatable: 212, changed: 111, asWanted: 98, kept: 0, spoiled: 6, lost: 68 }
];
B.boot(process.argv[2]).then(async function (X) {
  ok("boot clean", X.errs.length === 0, X.errs);
  for (var ri = 0; ri < REVIEWS.length; ri++) {
    var RV = REVIEWS[ri], F = fixture(RV.file), cases = F.cases, res = await T.run(X, cases), by = {};
    res.forEach(function (r) { by[r.id] = r; });
    function count(v) { return cases.filter(function (c) { return c.verdict === v; }).length; }
    ok(RV.name + ": " + RV.n + " cases, " + RV.right + " called right, " + RV.wrong + " wrong, " + RV.debatable + " debatable", cases.length === RV.n && count("right") === RV.right && count("wrong") === RV.wrong && count("debatable") === RV.debatable, [cases.length, count("right"), count("wrong"), count("debatable")]);
    var off = cases.filter(function (c) { var r = by[c.id], want = c.now || c; return !r || r.error || r.final !== want.final || r.byLantern !== want.byLantern; });
    ok(RV.name + ": every case gives today what the fixture says (as the reviewer saw it, or as written beside it after the mends)", off.length === 0, off.slice(0, 3).map(function (c) { return [c.id, by[c.id] && by[c.id].final]; }));
    var wrong = cases.filter(function (c) { return c.verdict === "wrong"; });
    ok(RV.name + ": of the " + RV.wrong + " called wrong, " + RV.changed + " read otherwise now and " + RV.kept + " are kept, each with its reason",
      wrong.filter(function (c) { return c.now; }).length === RV.changed && wrong.filter(function (c) { return !c.now && /^kept: /.test(c.kept || ""); }).length === RV.kept, [wrong.filter(function (c) { return c.now; }).length, wrong.filter(function (c) { return !c.now && c.kept; }).length]);
    ok(RV.name + ": of those " + RV.changed + ", " + RV.asWanted + " now end on whom the reviewer wanted (the others on the AI\u2019s line still: Lantern is not sure of them)",
      wrong.filter(function (c) { return c.now && (c.expect === "lantern") === by[c.id].byLantern; }).length === RV.asWanted, wrong.filter(function (c) { return c.now && (c.expect === "lantern") !== by[c.id].byLantern; }).map(function (c) { return c.id; }));
    var spoiled = cases.filter(function (c) { return c.expect === "ai" && by[c.id].byLantern && c.verdict !== "right"; });
    var spoiledRight = cases.filter(function (c) { return c.expect === "ai" && by[c.id].byLantern; });
    ok(RV.name + ": a reply the reviewer wanted left to the AI and Lantern ends today: " + RV.spoiled, spoiledRight.length === RV.spoiled, spoiledRight.slice(0, 5).map(function (c) { return [c.id, c.replies[c.replies.length - 1]]; }));
    var lost = cases.filter(function (c) { return c.verdict === "right" && c.byLantern && !by[c.id].byLantern; });
    ok(RV.name + ": turns it rightly saw ended by Lantern that the mends leave on the AI’s line again, to be sure (what stands after LOOK: is not plainly a part to look at): " + RV.lost, lost.length === RV.lost, [lost.length, lost.slice(0, 5).map(function (c) { return c.replies[c.replies.length - 1]; })]);
    ok(RV.name + ": no words of Lantern’s hold the line itself, but where the thing’s own words do", cases.filter(function (c) { return by[c.id].byLantern && /LOOK/.test(by[c.id].final) && !/LOOK/.test(JSON.stringify(c.open)); }).length === 0,
      cases.filter(function (c) { return by[c.id].byLantern && /LOOK/.test(by[c.id].final) && !/LOOK/.test(JSON.stringify(c.open)); }).slice(0, 3).map(function (c) { return [c.id, by[c.id].final]; }));
    ok(RV.name + ": ...and none of those was called wrong", spoiled.length === spoiledRight.length && spoiled.every(function (c) { return c.verdict === "debatable"; }), spoiled.map(function (c) { return c.id; }));
  }
  console.log(passes + " passed, " + fails + " failed");
  console.log(fails ? "DOOR REVIEW 10 CHECKS FAILED" : "ALL DOOR REVIEW 10 AND 11 CHECKS PASS");
  process.exit(fails ? 1 : 0);
}).catch(function (e) { console.log("ERROR", e && e.stack || e); process.exit(1); });
