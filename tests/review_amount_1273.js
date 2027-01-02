// review_amount_1273.js -- the review of order a1 of 2027-01-01 (FIND_AMOUNT, FIND_OFFLINE): an amount asked, or a hurt
// person's words with a number in them. Inputs and what came: tests/fixtures/review_1273_amount/ (FINDINGS.md there).
// In inputs.json "base" is 1.24.72, "cand" the candidate reviewed. A row that is right is held. A row known wrong has its
// finding's letter: it is listed, never failed; when it has been mended that is said, and it can be made a check.
// Usage: node tests/review_amount_1273.js [inner source, or a repository's root]
"use strict";
var fs = require("fs"), path = require("path");
var arg = process.argv[2];
if (arg && fs.statSync(arg).isDirectory()) process.argv[2] = path.join(arg, "src", "lantern.inner.html");
var T = require("./lesson_study_1268_shared.js");
var JS = T.JS, known = {}, DOSE = /Lantern gives no dose/;
var ROWS = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1273_amount", "inputs.json"), "utf8"));

// what Chat sends for these, with what its providers give beside them
async function sent(source) {
  var p = await T.boot(source), out = [], box, i, j, qs = ["my baby has a fever how much medicine", "she has a fever and is on tablets twice a day", "how do i treat a burn", "he swallowed 10 pills", "how often should i change engine oil"];
  p.w.fetch = function (u, o) { out.push(String(u) + " " + String((o && o.body) || "")); return Promise.reject(new Error("offline")); };
  await T.go(p, "chat");
  box = p.d.querySelector("[aria-label=Message]");
  for (i = 0; i < qs.length; i++) {
    box.value = qs[i]; T.button(box.parentNode, "Send").click();
    for (j = 0; j < 30; j++) await T.sleep(20);
  }
  T.closeAll();
  return out;
}

(async function () {
  await T.part("the questions", async function () {
    var p = await T.boot(JS), L = p.L, F = (L.searchFinds || []).filter(function (h) { return h.id === "offline"; })[0];
    T.ok("FIND_AMOUNT, FIND_OFFLINE and SEARCH_FIND are in the file", !!L.findAmount && !!L.findOffline && !!F);
    ROWS.forEach(function (x) {
      var r = L.findOffline.lookup(x.q), g = F.find(x.q, {}) || {}, bad = [], k;
      var text = r.items.some(function (i) { return !!i.text; }), says = DOSE.test(r.say + " " + r.note);
      if (text !== [g.above, g.below].some(function (n) { return !!n && !!n.querySelector(".sf-text"); })) T.ok(x.id + " Search and Find offline show the same", false, x.q);
      if (x["class"] === "h" && x.base.text && !text) bad.push("a hurt person's lesson text is taken away");
      if (x["class"] === "h" && x.base.kind === "health" && r.kind !== "health") bad.push("the Health lesson is lost");
      if (x["class"] === "a" && text) bad.push("lesson text beside an amount asked");
      if ((x["class"] === "a" || x["class"] === "x") && !says && r.kind !== "rule") bad.push("not told that Lantern gives no dose");
      if (x["class"] === "n" && says) bad.push("the sentence about doses, and it is not of health");
      if (!x.finding) return T.ok(x.id + " " + x.q.slice(0, 90), !bad.length, bad);
      k = known[x.finding] = known[x.finding] || { still: 0, mended: [] };
      if (bad.length) k.still++; else k.mended.push(x);
    });
  });
  T.closeAll();
  await T.part("long and odd input", async function () {
    var p = await T.boot(JS), L = p.L, seen = { kind: "health", sure: true, apps: ["health"], amount: false, asks: function () { return false; } };
    function many(s, n) { return new Array(n + 1).join(s); }
    [["tablet ", 280], ["no the ", 280], ["how big a a a a ", 115], ["give him her it ", 118], ["took a a a 5 ", 140], ["swallowed a a a ", 115], ["ratio of a a a a a a ", 90], ["can he give him her ", 95], ["1", 1900], ["1.1,", 480], [" ", 1900], ["\x27", 1900]].forEach(function (x) {
      var t = Date.now(); L.findAmount("my son has a fever " + many(x[0], x[1]), seen); t = Date.now() - t;
      T.ok("read at once: " + JSON.stringify(x[0]) + " " + x[1] + " times", t < 500, t);
    });
    T.ok("over 2000 characters it says nothing", L.findAmount(many("how much medicine ", 200), seen) === null);
    [null, undefined, NaN, {}, []].forEach(function (q, i) { var r; try { r = L.findOffline.lookup(q); } catch (e) { r = null; } T.ok("odd input " + i + " throws nothing", !!r && typeof r.note === "string", r); });
  });
  T.closeAll();
  await T.part("what Chat sends", async function () {
    var w = await sent(JS), o = await sent(T.cut(JS, ["FIND_AMOUNT"]));
    T.ok("what Chat sends to an AI is the same with FIND_AMOUNT cut out", w.length > 0 && JSON.stringify(w) === JSON.stringify(o), [w.length, o.length]);
  });
  Object.keys(known).sort().forEach(function (f) {
    console.log("known " + f + ": " + known[f].still + " still wrong, " + known[f].mended.length + " mended");
    known[f].mended.forEach(function (x) { console.log("  mended: make this row a check: " + x.id + " " + x.q); });
  });
  T.done("REVIEW AMOUNT 1273");
})().catch(function (e) { T.crashed("REVIEW AMOUNT 1273", e); });
