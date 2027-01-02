// review2_amount_1273.js -- the second review of order a1 (FIND_AMOUNT in FIND_OFFLINE), by a reviewer who had read
// neither the modules nor the first review when the inputs were written. Inputs and what came on 1.24.72 ("base") and on
// the candidate ("cand"): tests/fixtures/review2_1273_amount/find.json (FINDINGS.md there).
// Hurt or ill people's rows are held to the lessons whose text 1.24.72 showed, each word for word Lantern's own. A row
// known wrong has its finding's letter: it is listed, never failed; when it is mended that is said.
// Usage: node tests/review2_amount_1273.js [candidate inner source, page, or repository root]
"use strict";
var fs = require("fs"), path = require("path"), arg = process.argv[2];
if (arg && fs.statSync(arg).isDirectory()) process.argv[2] = path.join(arg, "src", "lantern.inner.html");
var T = require("./lesson_study_1268_shared.js"), LABEL = "REVIEW2 AMOUNT 1273", DOSE = /Lantern gives no dose/, known = {};
var ROWS = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1273_amount", "find.json"), "utf8"));

(async function () {
  await T.part("the rows", async function () {
    var p = await T.boot(T.JS), L = p.L, F = (L.searchFinds || []).filter(function (h) { return h.id === "offline"; })[0];
    var n = { given: 0, lost: 0 }, bad = { hurt: [], amount: [], other: [], tile: [] };
    T.ok("FIND_AMOUNT, FIND_OFFLINE and SEARCH_FIND are in the file", T.has(T.JS, "FIND_AMOUNT") && !!L.findOffline && !!F);
    ROWS.forEach(function (x) {
      var r = L.findOffline.lookup(x.q), g = (F && F.find(x.q, {})) || {}, why = "";
      var shown = r.items.filter(function (i) { return !!i.text; }), keys = shown.map(function (i) { return i.key; });
      var says = DOSE.test(r.say + " " + r.note);
      if (!!keys.length !== [g.above, g.below].some(function (e) { return !!e && !!e.querySelector(".sf-text"); })) bad.tile.push(x.q);
      if (x.class === "hurt") {
        if (x.base.text.length) { n.given++; if (!keys.length) n.lost++; }
        if (!x.base.text.every(function (k) { return keys.indexOf(k) >= 0; })) why = "text lost: " + x.base.text;
      } else if (x.class === "amount") {
        if (keys.length) why = "lesson text beside an amount asked";
        else if (r.kind !== "rule" && !says) why = "the dose sentence is not said";
      } else {
        if (x.base.text.join() !== keys.join()) why = "the text moved";
        else if (says) why = "the dose sentence beside what is not of health";
      }
      if (!x.finding || /text/.test(why)) { if (why) bad[x.class].push([x.id, x.q, why]); return; }
      var k = known[x.finding] = known[x.finding] || { still: 0, mended: [] };
      if (why) k.still++; else k.mended.push(x.id);
    });
    T.ok("hurt or ill: every lesson text 1.24.72 gave is still given (" + n.given + " rows given text, " + n.lost + " lost it)", n.given >= 300 && !bad.hurt.length, bad.hurt);
    T.ok("an amount asked: no lesson text, and told that Lantern gives no dose", !bad.amount.length, bad.amount);
    T.ok("not of health: the same text, and no sentence about doses", !bad.other.length, bad.other);
    T.ok("the Search tile shows text where Find offline does, and nowhere else (" + ROWS.length + ")", !bad.tile.length, bad.tile);
  });
  Object.keys(known).sort().forEach(function (f) {
    console.log("known wrong, finding " + f + ": " + known[f].still + " still" + (known[f].mended.length ? "; mended: make this row a check: " + known[f].mended.join(", ") : ""));
  });
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
