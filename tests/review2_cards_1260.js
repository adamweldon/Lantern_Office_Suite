// review2_cards_1260.js -- reviewer "cards2" (2026-12-16), the second review of energy-cost(-two), total-cost's dozen
// line and supply-days, replayed. Written by someone who did not write the cards. 1,575 questions of the reviewer's own
// (tests/fixtures/review2_1260_cards/inputs.json, made by gen.js beside it; findings on the candidate in FINDINGS.md
// there), against src/lantern.inner.html and the untouched 1.24.59 (git lantern-1.24.59 or origin/lantern-1.24.59).
// Usage, from the repository root: node tests/review2_cards_1260.js
// Prints one line per WRONG case (a card shown whose filled line is not the right answer, an energy card beside
// total-cost, a fair total-cost question that lost its card against 1.24.59) and ends with
// "ALL CARDS2 REVIEW CHECKS PASS" only when none is wrong (exit 1 otherwise). Safe misses are counted, not failed.
"use strict";
var path = require("path"), fs = require("fs"), os = require("os"), cp = require("child_process");
var repo = path.join(__dirname, "..");
var T = require("./cards_boot.js");
var inputs = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1260_cards", "inputs.json"), "utf8"));
function oldSrc() {
  var refs = ["lantern-1.24.59", "origin/lantern-1.24.59"];
  for (var i = 0; i < refs.length; i++) {
    try { var s = cp.execFileSync("git", ["-C", repo, "show", refs[i] + ":src/lantern.inner.html"], { maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }).toString(); if (s) return s; } catch (e) { }
  }
  return "";
}
var OLD = oldSrc();
if (!OLD) { console.log("WRONG 1.24.59 is not in git here (lantern-1.24.59 or origin/lantern-1.24.59): fetch it (git fetch origin lantern-1.24.59) to compare with it"); console.log("1 wrong"); process.exit(1); }
var baseSrc = path.join(os.tmpdir(), "review2_cards_1260_" + process.pid + ".html");
fs.writeFileSync(baseSrc, OLD);
var NEW = ["energy-cost", "energy-cost-two", "supply-days"];
function near(a, b) { return typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)); }
function run(L, quiet) {
  var A = L.assist, res = [];
  inputs.forEach(function (it) {
    var cs = []; try { cs = A.match(it.q) || []; } catch (e) { cs = [{ id: "THROW " + e.message }]; }
    res.push(cs);
  });
  return res;
}
var wc = T.boot(path.join(repo, "src", "lantern.inner.html"));
setTimeout(function () {
  var L = wc.Lantern, A = L.assist, cand = run(L);
  var base = null;
  var wb = T.boot(baseSrc); base = run(wb.Lantern); try { fs.unlinkSync(baseSrc); } catch (e) { }
  var misses = [], amb = [], wrong = 0, miss = 0, right = 0, quietNo = 0, notFirst = 0, lostOther = [];
  var held = 0;
  inputs.forEach(function (it, n) {
    var cs = cand[n], ids = cs.map(function (c) { return c.id; });
    // (the lead's ruling, 2026-12-17): the dozen line and supply-days were taken out; their inputs are held to 'as on
    // 1.24.59': the same cards, each with the same line, as 1.24.59 showed
    // (1.24.63) with AI_DOZENS in, the dozen inputs are judged by the reviewer's own rule like the others
    if ((/^dozen/.test(it.kind) && !L.aiDozens) || (/^supply/.test(it.kind) && !L.aiSupplyDays)) {
      var was = base[n].map(function (c) { return c.id + " " + (c.compose || ""); }).join(" | "), is = cs.map(function (c) { return c.id + " " + (c.compose || ""); }).join(" | ");
      if (was !== is) { wrong++; console.log("WRONG [" + it.kind + "] " + it.q + " -> not as on 1.24.59 (the dozen line and supply-days were taken out): " + was + " -> " + is); }
      else held++;
      return;
    }
    var shown = cs.filter(function (c) { return NEW.indexOf(c.id) >= 0 || c.id === "dozen-cost" || (c.id === "total-cost" && /\{dozens\}/.test(c.compose)); });
    var bad = [];
    shown.forEach(function (c) {
      var vals = null, tag = c.id === "total-cost" || c.id === "dozen-cost" ? "dozen" : c.id;
      if (c.id === "supply-days") { var p = L.aiSupplyDays.parse(it.q); vals = p && p.values; }
      else if (c.id === "dozen-cost") { var pz = L.aiDozens.parse(it.q); vals = pz && pz.values; }
      else if (c.id === "total-cost") { var nums = it.q.match(/\d+(?:\.\d+)?/g) || []; vals = { price: nums[0], dozens: nums[1] }; }
      else { var pe = L.aiEnergyCost.parse(it.q); vals = pe && pe.card === c.id ? pe.values : null; }
      var line = "", v = null;
      try { line = A.fill(c, vals || {}); v = A.run(line).value; } catch (e) { line = "FILL " + e.message; }
      if (!near(v, it.want.value)) bad.push(tag + " " + line + " = " + v + " (right: " + (it.want.value === null ? "not this line" : it.want.value) + ")");
      else right++;
      if (ids[0] !== c.id) notFirst++;
    });
    if (ids.indexOf("total-cost") >= 0 && (ids.indexOf("energy-cost") >= 0 || ids.indexOf("energy-cost-two") >= 0)) bad.push("total-cost shown beside an energy card");
    if (ids.indexOf("dozen-cost") >= 0 && ids.length !== 1) bad.push("the dozen card not alone: " + ids.join(","));
    var wantShown = it.want.card && !shown.some(function (c) { return (c.id === "total-cost" || c.id === "dozen-cost" ? "dozen" : c.id) === it.want.card; });
    if (wantShown && !bad.length) { miss++; misses.push(it.q); }
    if (!it.want.card && !shown.length) quietNo++;
    if (base) {
      var bids = base[n].map(function (c) { return c.id; });
      var energy = ids.indexOf("energy-cost") >= 0 || ids.indexOf("energy-cost-two") >= 0 || ids.indexOf("dozen-cost") >= 0;
      bids.forEach(function (b) {
        if (ids.indexOf(b) >= 0) return;
        if (energy && (b === "total-cost" || b === "unit-convert")) return;
        if (b === "total-cost") bad.push("total-cost lost against 1.24.59 (" + bids.join(",") + " -> " + ids.join(",") + ")");
        else lostOther.push(b + " lost: " + it.q);
      });
    }
    if (it.tc && ids.indexOf("total-cost") < 0 && base && base[n].some(function (c) { return c.id === "total-cost"; }) && bad.join().indexOf("total-cost lost") < 0) bad.push("fair total-cost question without total-cost");
    if (bad.length && it.ambiguous) { amb.push(it.q + " -> " + bad.join("; ")); return; }
    if (bad.length) { wrong++; console.log("WRONG [" + it.kind + "] " + it.q + " -> " + bad.join("; ")); }
  });
  console.log("inputs " + inputs.length + ", no new card expected " + inputs.filter(function (x) { return !x.want.card; }).length);
  console.log("dozen and supply inputs as on 1.24.59 (the lead's ruling): " + held);
  console.log("wrong " + wrong + ", safe misses " + miss + ", new cards right " + right + ", correctly quiet " + quietNo + ", new card not first " + notFirst);
  misses.forEach(function (x) { console.log("  safe miss: " + x); });
  if (amb.length) { console.log("ambiguous wordings where a card was shown (info, not counted): " + amb.length); amb.forEach(function (x) { console.log("  " + x); }); }
  if (lostOther.length) { console.log("other cards lost against 1.24.59 (info): " + lostOther.length); lostOther.slice(0, 40).forEach(function (x) { console.log("  " + x); }); }
  if (!wrong) { console.log("ALL CARDS2 REVIEW CHECKS PASS"); process.exit(0); }
  console.log(wrong + " CARDS2 REVIEW CASES WRONG");
  process.exit(1);
}, 300);
