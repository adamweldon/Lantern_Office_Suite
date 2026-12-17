// review2_resistor_1260.js -- reviewer "resistor2" (2026-12-16), the second review of the base-resistor sentence
// ("resistor R1: Lantern adds Q1's base resistor itself -- leave it out"), replayed. Written by someone who did not
// write the change. 564 inputs of the reviewer's own (tests/fixtures/review2_1260_resistor/inputs.json, made by gen.js
// beside it; findings on the candidate in FINDINGS.md there), run on src/lantern.inner.html and on the untouched
// 1.24.59 (git lantern-1.24.59 or origin/lantern-1.24.59). Not in npm test: the sentence was taken out after its
// second review (2026-12-17, agent/orders/2026-12-16-rows-join/taken-out/); a new try must pass this first.
// Usage, from the repository root: node tests/review2_resistor_1260.js
// Wrong = (1) the base-resistor sentence sent for a resistor whose truth is "not"; (2) sent where deleting the line
// leaves a resistor problem, changes another problem, or builds no base resistor on that transistor; (3) any
// difference from 1.24.59 other than that one sentence in place of the old one for the same resistor.
// Ends "ALL RESISTOR2 REVIEW CHECKS PASS" only when none is wrong (exit 1 otherwise).
"use strict";
var path = require("path"), fs = require("fs"), os = require("os"), cp = require("child_process");
var repo = path.join(__dirname, "..");
var T = require("./cards_boot.js");
var cases = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1260_resistor", "inputs.json"), "utf8"));
// the page of 1.24.59 from git, as the newest replays take it
function oldSrc() {
  var refs = ["lantern-1.24.59", "origin/lantern-1.24.59"];
  for (var i = 0; i < refs.length; i++) {
    try { var s = cp.execFileSync("git", ["-C", repo, "show", refs[i] + ":src/lantern.inner.html"], { maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }).toString(); if (s) return s; } catch (e) { }
  }
  return "";
}
var OLD = oldSrc();
if (!OLD) { console.log("WRONG 1.24.59 is not in git here (lantern-1.24.59 or origin/lantern-1.24.59): fetch it (git fetch origin lantern-1.24.59) to compare with it"); console.log("1 WRONG"); process.exit(1); }
var OLDF = path.join(os.tmpdir(), "review2_resistor_1260_" + process.pid + ".html");
fs.writeFileSync(OLDF, OLD);
var wc = T.boot(path.join(repo, "src", "lantern.inner.html")), wb = T.boot(OLDF);
try { fs.unlinkSync(OLDF); } catch (e) { }
var SENT = /^resistor (\S+): Lantern adds (\S+)\u2019s base resistor itself -- leave it out$/;
setTimeout(function () {
  function run(w, q, lines) {
    var L = w.Lantern, E = L.aiElectronics;
    try {
      var b = L.aiAct.find("MAKE ELECTRONICS: Test\n" + lines.join("\n") + "\nEND")[0], pr = E.parse(b); pr.question = q;
      var c = E.circuit(pr);
      return { p: c.problems.map(String), added: c.added.map(String), changed: c.changed.map(String), br: c.branches.map(function (x) { return { q: x.q && x.q.id, rb: !!x.rb }; }) };
    } catch (e) { return { p: ["THROW " + e.message], added: [], changed: [], br: [] }; }
  }
  var wrong = 0, stats = { sent: 0, sentBase: 0, sentAmbig: 0, missBase: 0, notOk: 0, harmful: 0, diff: 0 }, amb = [];
  cases.forEach(function (k) {
    var c = run(wc, k.q, k.lines), b = run(wb, k.q, k.lines), bad = [];
    if (JSON.stringify(c.added) !== JSON.stringify(b.added) || JSON.stringify(c.changed) !== JSON.stringify(b.changed)) bad.push("added/changed differ from 1.24.59");
    if (c.p.length !== b.p.length) bad.push("problem count differs from 1.24.59: " + JSON.stringify([c.p, b.p]));
    else c.p.forEach(function (x, i) {
      if (x === b.p[i]) return;
      var m = SENT.exec(x);
      if (!m || b.p[i].indexOf("resistor " + m[1] + ": name the part it is in series with") !== 0) bad.push("differs from 1.24.59: " + JSON.stringify([x, b.p[i]]));
    });
    if (bad.length) stats.diff++;
    var mine = false;
    c.p.forEach(function (x) {
      var m = SENT.exec(x); if (!m) return;
      stats.sent++;
      var rid = m[1], qid = m[2];
      if (rid === k.rid) { mine = true; if (k.truth === "not") bad.push("HARMFUL (a): the sentence for a resistor that is not " + qid + "\u2019s base resistor"); if (k.truth === "base") stats.sentBase++; if (k.truth === "ambig") { stats.sentAmbig++; amb.push(k.name); } }
      // (b): delete that resistor's line(s), nothing else
      var re = new RegExp("(^|\\s)" + rid + "(\\s|$)", "i");
      var kept = k.lines.filter(function (l) { return !(/resistor|^\s*res\s/i.test(l) && re.test(l)); });
      var d = run(wc, k.q, kept);
      if (d.p.some(function (y) { return /resistor/i.test(y) && y.indexOf(rid) >= 0; })) bad.push("HARMFUL (b): without " + rid + " a resistor problem remains: " + JSON.stringify(d.p));
      var rest = c.p.filter(function (y) { return y !== x; });
      if (JSON.stringify(rest) !== JSON.stringify(d.p)) bad.push("HARMFUL (b): without " + rid + " the other problems change: " + JSON.stringify([rest, d.p]));
      if (!d.br.some(function (z) { return z.q === qid && z.rb; })) bad.push("HARMFUL (b): without " + rid + " no base resistor on " + qid);
    });
    if (k.truth === "base" && !mine) stats.missBase++;
    if (k.truth === "not" && !mine) stats.notOk++;
    if (bad.some(function (s) { return /HARMFUL/.test(s); })) stats.harmful++;
    if (bad.length) { wrong++; console.log("WRONG " + k.name + "\n   " + k.lines.join(" / ") + "\n   " + bad.join("\n   ") + "\n   sent: " + JSON.stringify(c.p.filter(function (x) { return SENT.test(x); }))); }
  });
  console.log(cases.length + " inputs; " + JSON.stringify(stats));
  if (amb.length) console.log("sentence on ambiguous inputs (not counted wrong): " + amb.join(" ; "));
  console.log(wrong ? wrong + " WRONG" : "ALL RESISTOR2 REVIEW CHECKS PASS");
  process.exit(wrong ? 1 : 0);
}, 400);
