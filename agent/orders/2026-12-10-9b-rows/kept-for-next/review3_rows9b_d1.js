// review3_rows9b_d1.js -- the third review's cases for the door rule d1 (AI_DOOR_ACT build: a block's first line
// read as its first change). Each case opens its stand-in, builds the block for its question, and compares the plan's
// sentences and problems with "want". LANTERN_SRC points at another page source (default src/lantern.inner.html).
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js");
var F = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review3_rows9b_d1.json"), "utf8"));
var SRC = process.env.LANTERN_SRC || path.join(B.ROOT, "src", "lantern.inner.html");
B.boot(SRC).then(function (X) {
  var L = X.L, D = X.D, bad = 0;
  F.cases.forEach(function (c) {
    var got = null, back = null;
    try {
      if (!L || !D || !L.aiAct) throw new Error("module missing");
      back = D.stand(c.door, B.thing(L, c.door, c.spec));
      var m = L.aiAct.build(c.input, c.question);
      got = { said: m && m.plan ? m.plan.said : undefined, problems: m ? m.problems : undefined };
    } catch (e) { got = { error: String((e && e.message) || e) }; }
    if (back) back();
    var ok = JSON.stringify(got) === JSON.stringify(c.want);
    if (!ok) bad++;
    console.log((ok ? "ok   " : "FAIL ") + c.n + " " + c.question + (ok ? "" : "\n     want " + JSON.stringify(c.want) + "\n     got  " + JSON.stringify(got)));
  });
  if (bad) { console.log(bad + " of " + F.cases.length + " REVIEW3 ROWS9B D1 CASES FAIL"); process.exit(1); }
  console.log("ALL REVIEW3 ROWS9B D1 CHECKS PASS (" + F.cases.length + ")"); process.exit(0);
}).catch(function (e) { console.log("FAIL boot: " + e); process.exit(1); });
