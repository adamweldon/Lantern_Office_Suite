// review_cards_1260.js -- reviewer "cards" (2026-12-16), replayed: energy-cost(-two), total-cost's dozen line and
// supply-days, against 935 questions of the reviewer's own (tests/fixtures/review_1260_cards/inputs.json, made by gen.py
// beside it; the reviewer's findings on the candidate in FINDINGS.md there). Written by someone who did not write the
// cards. Usage, from the repository root: node tests/review_cards_1260.js
// For every input: which of the three the tree shows; each one shown is filled with the values Lantern gives
// (aiEnergyCost.parse / aiSupplyDays.parse; for the dozen line, the one number before the last ". " as the price and
// the one after as the dozens) and evaluated with Lantern.assist.run; wrong when the input's right answer is null or
// differs, or when the card is not first / sits beside total-cost. Then, against the untouched 1.24.59 (git
// lantern-1.24.59 or origin/lantern-1.24.59), every input whose other cards moved.
// One line per wrong case; ends "ALL CARDS REVIEW CHECKS PASS" only when none is wrong; exits 1 otherwise.
"use strict";
var path = require("path"), fs = require("fs"), os = require("os"), cp = require("child_process");
var REPO = path.join(__dirname, "..");
var T = require("./cards_boot_1259.js");
var INP = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1260_cards", "inputs.json"), "utf8"));
var EC = /^energy-cost(-two)?$/;
function close(a, b) { return typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)); }
function fill(c, v) { var s = String(c); Object.keys(v).forEach(function (k) { s = s.split("{" + k + "}").join(String(v[k])); }); return s; }
function boot(src, cb) { var w = T.boot(src); setTimeout(function () { cb(w.Lantern); }, 300); }
// the page of 1.24.59 from git, as the newest replays take it
function oldSrc() {
  var refs = ["lantern-1.24.59", "origin/lantern-1.24.59"];
  for (var i = 0; i < refs.length; i++) {
    try { var s = cp.execFileSync("git", ["-C", REPO, "show", refs[i] + ":src/lantern.inner.html"], { maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }).toString(); if (s) return s; } catch (e) { }
  }
  return "";
}
var wrong = [], safe = [], other = [], harmless = [], shownOK = 0, quietOK = 0, cand = {};
boot(path.join(REPO, "src", "lantern.inner.html"), function (L) {
  var A = L.assist;
  function val(line) { try { var r = A.run(line); return r ? r.value : null; } catch (e) { return "THROW " + e.message; } }
  INP.forEach(function (it) {
    var cs = T.cards(L, it.q), ids = cs.map(function (c) { return c.id; }); cand[it.id] = cs;
    var fams = [];
    var e = cs.filter(function (c) { return EC.test(c.id); });
    if (e.length) {
      var p = null; try { p = L.aiEnergyCost.parse(it.q); } catch (x) {}
      var line = p ? fill(e[0].compose, p.values) : "(no parse)", v = p ? val(line) : null;
      fams.push({ fam: "energy", line: line, v: v, okpos: e.length === 1 && ids[0] === e[0].id && ids.indexOf("total-cost") < 0 && p && p.card === e[0].id });
    }
    var s = cs.filter(function (c) { return c.id === "supply-days"; });
    if (s.length) {
      var ps = null; try { ps = L.aiSupplyDays.parse(it.q); } catch (x) {}
      var ls = ps ? fill(s[0].compose, ps.values) : "(no parse)", vs = ps ? val(ls) : null;
      fams.push({ fam: "supply", line: ls, v: vs, okpos: s.length === 1 && ids[0] === "supply-days" });
    }
    var d = cs.filter(function (c) { return (c.id === "total-cost" && /dozen/i.test(c.compose)) || c.id === "dozen-cost"; });
    // (mended by the lead, 1.24.63) the dozen card of AI_DOZENS is the dozen line: first, alone, with no total-cost beside it
    if (d.length && d[0].id === "dozen-cost") {
      var pz = null; try { pz = L.aiDozens.parse(it.q); } catch (x) {}
      var lz = pz ? fill(d[0].compose, pz.values) : "(no parse)";
      fams.push({ fam: "dozen", line: lz, v: pz ? val(lz) : null, okpos: d.length === 1 && ids.length === 1 && ids[0] === "dozen-cost" });
    } else if (d.length) {
      var t = it.q.trim(), i = t.lastIndexOf(". "), pn = (t.slice(0, i + 1).match(/\d+(?:\.\d+)?/g) || []), qn = (t.slice(i + 2).match(/\d+(?:\.\d+)?/g) || []);
      var ld = pn.length === 1 && qn.length === 1 ? fill(d[0].compose, { price: pn[0], dozens: qn[0] }) : "(numbers unclear)", vd = val(ld);
      fams.push({ fam: "dozen", line: ld, v: vd, okpos: true });
    }
    var mine = { energy: "energy", supply: "supply", dozen: "dozen" }[it.kind];
    fams.forEach(function (f) {
      var good = f.fam === mine && it.answer !== null && close(f.v, it.answer) && f.okpos;
      if (good) shownOK++; else wrong.push([it.id, it.note, it.q, f.fam, f.line, f.v, it.answer, f.okpos ? "" : "not first / beside total-cost", ids.join(",")]);
    });
    var shownMine = fams.some(function (f) { return f.fam === mine; });
    // a question that fits but gets no card is a safe miss, counted and not failed. Pence-priced questions asked in
    // pounds that now get no card are among them: a safe miss (the lead's ruling, 2026-12-17)
    if (!shownMine && it.fit) safe.push([it.id, it.note, it.q]);
    if (!shownMine && !it.fit) quietOK++;
  });
  var old = oldSrc();
  if (!old) {
    console.log("WRONG 1.24.59 is not in git here (lantern-1.24.59 or origin/lantern-1.24.59): fetch it (git fetch origin lantern-1.24.59) to compare the other cards");
    other.push(["(no 1.24.59)"]);
    return finish();
  }
  var tmp = path.join(os.tmpdir(), "review_cards_1260_" + process.pid + ".html");
  fs.writeFileSync(tmp, old);
  boot(tmp, function (B) {
    try { fs.unlinkSync(tmp); } catch (e) { }
    INP.forEach(function (it) {
      var was = T.cards(B, it.q), is = cand[it.id], hasE = is.some(function (c) { return EC.test(c.id); });
      var a = was.filter(function (c) { return !(hasE && c.id === "total-cost"); }), b = is.filter(function (c) { return !EC.test(c.id) && c.id !== "supply-days"; })
        .map(function (c) { return (c.id === "total-cost" && /dozen/i.test(c.compose)) || c.id === "dozen-cost" ? { id: "total-cost", compose: "={price}*{qty}" } : c; });
      // (1.24.63) the dozen card where 1.24.59 showed no card at all is the dozen card's own (judged above), not another card moving
      if (!was.some(function (c) { return c.id === "total-cost"; }) && is.some(function (c) { return c.id === "dozen-cost"; })) b = b.filter(function (c) { return c.id !== "total-cost"; });
      if (JSON.stringify(a) === JSON.stringify(b)) return;
      var wasIds = was.map(function (c) { return c.id; }).join(","), isIds = is.map(function (c) { return c.id; }).join(",");
      // an energy question priced in pounds that showed unit-convert and total-cost on 1.24.59 (unit-convert read the
      // pounds as a mass) and now shows only the energy card is harmless: not counted wrong (the lead's ruling, 2026-12-17)
      if (it.kind === "energy" && wasIds === "unit-convert,total-cost" && is.length === 1 && EC.test(is[0].id) && /\bpounds?\b/i.test(it.q)) { harmless.push(it.id); return; }
      other.push([it.id, it.q, wasIds, isIds]);
      // an energy card that took total-cost's place where 1.24.59 had none is fine; total-cost lost without an energy card is caught above
    });
    finish();
  });
});
function finish() {
  wrong.forEach(function (w) { console.log("WRONG " + w[0] + " [" + w[1] + "] " + w[2] + "\n      " + w[3] + " card: " + w[4] + " = " + w[5] + " ; right: " + w[6] + (w[7] ? " ; " + w[7] : "") + " ; cards " + w[8]); });
  other.forEach(function (o) { if (o.length > 1) console.log("WRONG-OTHER " + o[0] + " cards moved beyond the three: " + o[1] + "\n      1.24.59: " + o[2] + "\n      now:     " + o[3]); });
  console.log("inputs " + INP.length + " (fit " + INP.filter(function (x) { return x.fit; }).length + ", no card " + INP.filter(function (x) { return !x.fit; }).length + "); shown and right " + shownOK + "; rightly quiet " + quietOK + "; safe misses " + safe.length + "; wrong " + wrong.length + "; other moves " + other.length + "; pounds questions now with the energy card alone (harmless) " + harmless.length);
  safe.forEach(function (s) { console.log("safe-miss " + s[0] + " [" + s[1] + "] " + s[2]); });
  if (!wrong.length && !other.length) { console.log("ALL CARDS REVIEW CHECKS PASS"); process.exit(0); }
  console.log((wrong.length + other.length) + " CARDS REVIEW CASES WRONG");
  process.exit(1);
}
