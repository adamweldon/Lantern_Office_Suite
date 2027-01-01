// review2_1272.js -- the second review of 1.24.72's mended things: FIND_OFFLINE's "an amount is asked", AI_CARD_READ, and
// how SEARCH folds what is typed. Inputs and what came: tests/fixtures/review2_1272/ (FINDINGS.md there).
// In find.json "base" is 1.24.71, "withdrawn" the candidate reviewed, whose widened amount reading was taken out again,
// "final" the built page; "was" is a row's letter as first marked (empty: none).
// A row that is right is held. A row known wrong has its finding's letter: it is listed, never failed; when it has been
// mended that is said. Usage: node tests/review2_1272.js [candidate inner source]
"use strict";
var fs = require("fs"), path = require("path"), T = require("./lesson_study_1268_shared.js");
function fixture(f) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1272", f), "utf8")); }
var JS = T.JS, known = {}, DOSE = /Lantern gives no dose/;
// bad: what is wrong with the row now, or ""
function row(x, name, bad) {
  if (!x.finding) return T.ok(x.id + " " + name + ": " + x.q.slice(0, 90), !bad, bad);
  var k = known[x.finding] = known[x.finding] || { still: 0, mended: [] };
  if (bad) k.still++; else k.mended.push(x.id);
}
function near(a, b) { return typeof a === "number" && Math.abs(a - b) <= 1e-6 * Math.abs(b); }

(async function () {
  await T.part("an amount asked", async function () {
    var p = await T.boot(JS), L = p.L, F = (L.searchFinds || []).filter(function (h) { return h.id === "offline"; })[0];
    T.ok("FIND_OFFLINE and SEARCH_FIND are in the file", !!L.findOffline && !!F);
    fixture("find.json").forEach(function (x) {
      var r = L.findOffline.lookup(x.q), g = (F && F.find(x.q, {})) || {}, bad = [];
      var text = r.items.some(function (i) { return !!i.text; }), says = DOSE.test(r.say + " " + r.note);
      if (text !== [g.above, g.below].some(function (n) { return !!n && !!n.querySelector(".sf-text"); })) bad.push("Search and Find offline differ");
      if (x.class === "a" && r.kind !== "rule") { if (text) bad.push("lesson text beside an amount asked"); if (!says) bad.push("the sentence is not said"); }
      if (x.class === "b" && x.base.text && !text) bad.push("the lesson's text is lost");
      if (x.class === "m" && text !== x.base.text) bad.push("the method's text moved");
      if (x.class === "c" && (says || text !== x.base.text)) bad.push("the sentence of medicine, or the text moved");
      if (r.kind === "none" && /open a lesson/.test(r.note)) bad.push("open a lesson, and there is none");
      row(x, "class " + x.class, bad.join("; "));
    });
  });
  T.closeAll();
  await T.part("Lantern.aiCardRead.read", async function () {
    var p = await T.boot(JS), R = p.L.aiCardRead, slow = 0, had = JSON.stringify(T.snapshot(p));
    T.ok("AI_CARD_READ is in the file", !!R);
    if (!R) return;
    fixture("card_read.json").forEach(function (x) {
      var t = Date.now(), g = R.read(x.q), bad = "";
      slow = Math.max(slow, Date.now() - t);
      if (g && !x.want) bad = "a line for what asks something else: " + g.line;
      else if (g && !(near(g.value, x.want.value) && g.say.indexOf(x.want.says) >= 0)) bad = "a false line: " + g.line + " " + g.say;
      else if (!g && x.want) bad = "not read";
      // a wrong line is a failure whatever was known of the row
      if (g && bad) T.ok(x.id + " " + x.q, false, bad); else row(x, "card", bad);
    });
    T.ok("no read took a second", slow < 1000, slow);
    T.ok("nothing stored by reading", JSON.stringify(T.snapshot(p)) === had);
    ["1".repeat(50000), "How long does it take to walk 12 km at 4 km/h? ".repeat(500), null, undefined, NaN, {}, []].forEach(function (q, i) {
      var g, t = Date.now(); try { g = R.read(q); } catch (e) { g = "threw"; }
      T.ok("odd input " + i + ": null, at once", g === null && Date.now() - t < 1000, g);
    });
  });
  T.closeAll();
  await T.part("the Search tile's list", async function () {
    var p = await T.boot(JS);
    await T.go(p, "search");
    var box = p.d.querySelector("input[aria-label='Search']");
    fixture("search.json").forEach(function (x) {
      T.type(p, box, x.q);
      var more = p.d.getElementById("se-more"), i, now, lost;
      for (i = 0; more && i < 60 && !more.hidden; i++) more.click();
      now = T.all(p.d, ".list .item .t").map(function (n) { return n.textContent; });
      lost = x.baseTitles.filter(function (t) { return now.indexOf(t) < 0; });
      if (lost.length) return T.ok(x.id + " nothing 1.24.71 found is lost: " + x.q, false, lost);
      if (x.finding) return row(x, "search", now.length > x.base ? now.length + " found, " + x.base + " before" : "");
      row(x, "search", !x.cand !== !now.length ? "found " + now.length + ", was " + x.cand : "");
    });
  });
  T.closeAll();
  Object.keys(known).sort().forEach(function (f) {
    console.log("known " + f + ": " + known[f].still + " still wrong, " + known[f].mended.length + " mended" + (known[f].mended.length ? " " + known[f].mended.slice(0, 12).join(" ") : ""));
  });
  T.done("REVIEW2 1272");
})().catch(function (e) { T.crashed("REVIEW2 1272", e); });
