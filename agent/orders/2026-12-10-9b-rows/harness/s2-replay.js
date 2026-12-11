"use strict";
var B = require("/home/claude/lantern_office_suite/tests/doors_boot.js");
B.boot(process.argv[2]).then(function (X) {
  var L = X.L, act = L.aiAct;
  function setup(item) { var us = (L.aiBenchSetup || []).map(function (f) { return f(item); }).filter(function (u) { return typeof u === "function"; }); return function () { us.forEach(function (u) { u(); }); }; }
  var all = L.aiBench.questions("a").concat(L.aiBench.questions("b"));
  function get(id) { return all.filter(function (x) { return x.id === id; })[0]; }
  function show(id, reply, label) {
    var it = get(id), u = setup(it), m = act.build(reply, it.q), g = L.aiBench.grade(it, reply, { made: m });
    console.log("=== " + (label || id) + "\n" + reply.replace(/\n/g, " | "));
    console.log(" ok:", m && m.ok, " problems:", JSON.stringify(m && m.problems));
    console.log(" said:", JSON.stringify(m && m.plan && m.plan.said));
    console.log(" steps:", JSON.stringify(m && m.plan && m.plan.steps));
    var p = m && m.plan || {}; var o = {}; for (var k in p) if (["said","steps","door","after","notes"].indexOf(k) < 0) o[k] = p[k];
    console.log(" plan:", JSON.stringify(o).slice(0, 400));
    console.log(" grade:", g.pass, g.why);
    u();
  }
  var extra = process.argv.slice(2);
  show("door-pdf-keep-turn", "MAKE PDF EDIT: keep pages 1,2,3,4\nrotate pages 2 right\nEND");
  show("door-pdf-front-number", "MAKE PDF EDIT: move page 12 to 1\nnumber pages\nEND");
  show("door-pdf-keep-turn", "MAKE PDF EDIT: First four\nkeep pages 1,2,3,4\nrotate pages 2 right\nEND", "keep-turn header fixed");
  show("door-pdf-front-number", "MAKE PDF EDIT: Last first\nmove page 12 to 1\nnumber pages\nEND", "front-number header fixed");
  show("door-pdf-keep-turn", "MAKE PDF EDIT: keep pages 1,2,3,4\nkeep pages 1,2,3,4\nrotate pages 2 right\nEND", "repeat header+line2");
  show("door-sheet-cost", "MAKE SHEET EDIT: fill D2:D5 =B2*C2\ntotal D2:D5 in D6\nEND", "sheet header cmd");
  show("door-sheet-cost", "MAKE SHEET EDIT: Cost and total\nfill D2:D5 =B2*C2\ntotal D2:D5 in D6\nEND", "sheet ideal");
  show("door-video-order-fade", "MAKE VIDEO EDIT: move 3 to 1\nfade out 2\nEND", "video header cmd");
  show("door-video-order-fade", "MAKE VIDEO EDIT: Market first\nmove 3 to 1\nfade out 2\nEND", "video ideal");
  show("door-video-swap-dissolve-b", "MAKE VIDEO EDIT: move 1 to 3\ndissolve 3 2\nEND", "video b header cmd");
  show("door-sheet-average-b", "MAKE SHEET EDIT: set A7 Femi\nset B7 81\nEND", "sheet set header");
  // prompt
  var it = get("door-pdf-keep-turn"), u = setup(it); console.log("\n=== PROMPT pdf\n" + act.prompt(it.q)); u();
  it = get("door-sheet-cost"); u = setup(it); var p = act.prompt(it.q); console.log("\n=== PROMPT sheet (MAKE lines)\n" + p.split("\n").filter(function(l){return /MAKE|END|<one line/.test(l);}).join("\n")); u();
  it = get("door-video-trim"); u = setup(it); p = act.prompt(it.q); console.log("\n=== PROMPT video (MAKE lines)\n" + p.split("\n").filter(function(l){return /MAKE|END|<one line/.test(l);}).join("\n")); u();
  process.exit(0);
});
