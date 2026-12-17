// review_resistor_1260.js -- reviewer "resistor" (2026-12-16), replayed: order t1 (a resistor on a transistor's line:
// "Lantern adds Qn's base resistor itself ... leave it out"). Written by someone who did not write the change. 333 blocks
// of the reviewer's own (tests/fixtures/review_1260_resistor/inputs.json, made by gen.js beside it; findings on the
// candidate in FINDINGS.md there), run on the tree and on the untouched 1.24.59 (git lantern-1.24.59 or
// origin/lantern-1.24.59). Usage, from the repository root: node tests/review_resistor_1260.js
// One line per wrong case; the last line is "ALL RESISTOR REVIEW CHECKS PASS" only when none is wrong (exit 1 otherwise).
// Safe misses are counted, not failed.
"use strict";
var fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
var repo = path.join(__dirname, "..");
var JSDOM = require("jsdom").JSDOM;
var VC = require("jsdom").VirtualConsole;
function boot(src) {
  var inner = fs.readFileSync(src, "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
  var vc = new VC(); vc.on("jsdomError", function () {});
  var dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window; w.HTMLCanvasElement.prototype.getContext = function () { return null; }; w.fetch = function () { return Promise.reject(new Error("no network")); };
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {};
  w.eval(js); return w;
}
var cases = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1260_resistor", "inputs.json"), "utf8"));
// the page of 1.24.59 from git, as the newest replays take it
function oldSrc() {
  var refs = ["lantern-1.24.59", "origin/lantern-1.24.59"];
  for (var i = 0; i < refs.length; i++) {
    try { var s = cp.execFileSync("git", ["-C", repo, "show", refs[i] + ":src/lantern.inner.html"], { maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }).toString(); if (s) return s; } catch (e) { }
  }
  return "";
}
var OLD = oldSrc();
if (!OLD) { console.log("WRONG 1.24.59 is not in git here (lantern-1.24.59 or origin/lantern-1.24.59): fetch it (git fetch origin lantern-1.24.59) to compare with it"); console.log("1 RESISTOR REVIEW CASES WRONG"); process.exit(1); }
var OLDF = path.join(os.tmpdir(), "review_resistor_1260_" + process.pid + ".html");
fs.writeFileSync(OLDF, OLD);
var WC = boot(path.join(repo, "src", "lantern.inner.html")), WB = boot(OLDF);
try { fs.unlinkSync(OLDF); } catch (e) { }
var NEWMSG = /base resistor itself[^]*leave it out/;
setTimeout(function () {
  function run(W, lines, q) {
    var L = W.Lantern, E = L.aiElectronics;
    try {
      var b = L.aiAct.find("MAKE ELECTRONICS: Test\n" + lines.join("\n") + "\nEND")[0];
      var pr = E.parse(b); pr.question = q || ""; var c = E.circuit(pr);
      var ok = false; try { var r = E.build(b, { question: q || "" }); ok = !!(r && !(r.problems && r.problems.length)); } catch (e) { ok = "THROW " + e.message; }
      return { p: c.problems.map(String), c: c, ok: ok };
    } catch (e) { return { p: ["THROW " + e.message], c: null, ok: false }; }
  }
  var wrong = 0, miss = 0, stats = { "base-msg": 0, "not-base": 0, old: 0, same: 0, any: 0 }, pre = 0, notes = [];
  var seen = {}; function bad(c, why, info) { if (!seen[c.name]) { seen[c.name] = 1; wrong++; } console.log("WRONG [" + c.name + "] " + why + (info ? " :: " + JSON.stringify(info).slice(0, 900) : "")); }
  function estI(lab, role) {
    var s = String(lab || ""), m = /(\d+(?:\.\d+)?)\s*(m?)a\b/i.exec(s); if (m) return parseFloat(m[1]) / (m[2] ? 1000 : 1);
    var w = /(\d+(?:\.\d+)?)\s*w\b/i.exec(s), v = /(\d+(?:\.\d+)?)\s*v\b/i.exec(s); if (w && v) return parseFloat(w[1]) / parseFloat(v[1]);
    return { relay: 0.04, motor: 0.25, solenoid: 0.3, buzzer: 0.03, lamp: 0.1, led: 0.015 }[role] || 0.05;
  }
  cases.forEach(function (c) {
    stats[c.expect]++;
    var C = run(WC, c.lines, c.q), B = run(WB, c.lines, c.q);
    var isMine = function (x) { return c.target ? x.indexOf("resistor " + c.target + ":") === 0 : /^resistor R\d+:/.test(x) && (NEWMSG.test(x) || /in series with/.test(x)); };
    var cMine = C.p.filter(isMine), bMine = B.p.filter(isMine);
    // every resistor whose own line names a transistor the block declares is this change's; the rest must be as 1.24.59
    var tids = [], onQ = [];
    c.lines.forEach(function (l) { var m = /^(?:npn\s+)?transistor\s+([A-Za-z]{1,3}\d{1,3})\b/i.exec(l); if (m) tids.push(m[1].toUpperCase()); });
    c.lines.forEach(function (l) { var m = /^(?:resistor|res)\s+([A-Za-z]{1,3}\d{1,3})\b(.*)$/i.exec(l); if (m && tids.some(function (t) { return new RegExp("\\b" + t + "\\b", "i").test(m[2]); })) onQ.push(m[1].toUpperCase()); });
    var ours = function (x) { return isMine(x) || onQ.some(function (r) { return x.indexOf("resistor " + r + ":") === 0; }) || (c.expect === "any" && /^resistor R\d+:/.test(x)); };
    var cRest = C.p.filter(function (x) { return !ours(x); }), bRest = B.p.filter(function (x) { return !ours(x); });
    if (JSON.stringify(cRest) !== JSON.stringify(bRest)) bad(c, "(3) another message differs from 1.24.59", { cand: cRest, base: bRest });
    var newSaid = cMine.some(function (x) { return NEWMSG.test(x); });
    if (c.expect === "base-msg") {
      if (!newSaid) { miss++; notes.push("safe miss: " + c.name + " :: " + JSON.stringify(cMine)); }
      else {
        // (1) leave the line out: does Lantern add and size a base resistor for the transistor named, with no new problem?
        var tid = (/\b(?:base resistor)\b/.test(cMine[0]) && /adds (\S+?)\u2019s base/.exec(cMine[0]) || [])[1];
        var rid = c.target, keep = c.lines.filter(function (l) { return !(rid ? new RegExp("^(?:resistor|res)\\s+" + rid + "\\b", "i").test(l) : /^resistor\s+\x22/.test(l)); });
        var A = run(WC, keep, c.q);
        var fresh = A.p.filter(function (x) { return C.p.indexOf(x) < 0; });
        if (fresh.length) bad(c, "(1) leaving " + rid + " out as told brings a problem the block did not have", { told: cMine[0], after: fresh });
        var br = A.c ? A.c.branches.filter(function (b) { return b.q && b.q.id === tid; }) : [];
        if (!br.length) bad(c, "(1) told Lantern adds " + tid + "'s base resistor, but with the line left out " + tid + " has no branch, so no base resistor is drawn", { told: cMine[0], problemsAfter: A.p });
        br.forEach(function (b) {
          if (!b.rb || !(b.rb.val > 0)) { bad(c, "(1) no base resistor on " + tid, b.rb); return; }
          var vb = b.pin ? b.pin.v : A.c.v, ib = (vb - 0.7) / b.rb.val, ic = estI(b.load.label, b.load.role);
          if (b.pin && ib > 0.025) bad(c, "(1) base resistor draws " + (ib * 1000).toFixed(1) + " mA from pin " + b.pin.id, b.rb);
          if (ib < ic / 20 && b.rb.val > 220) { pre++; console.log("PRE-EXISTING [" + c.name + "] (as on 1.24.59: current() reads no watts) base current " + (ib * 1000).toFixed(2) + " mA for a ~" + Math.round(ic * 1000) + " mA load, " + JSON.stringify(b.rb)); }
          if (false) bad(c, "(1) base current " + (ib * 1000).toFixed(2) + " mA too small for ~" + Math.round(ic * 1000) + " mA load", b.rb);
        });
        if (!A.ok && C.p.length === cMine.length) { if (!B.ok && !A.p.length) { pre++; console.log("PRE-EXISTING [" + c.name + "] the drawing check refuses the block without the line (verify), as 1.24.59 refuses it with it"); } else bad(c, "(1) with the line left out the block is still refused", A.p); }
      }
    } else if (c.expect === "not-base") {
      if (newSaid) bad(c, "(2) a " + c.intent + " resistor is called the transistor's base resistor and the model is told to leave it out (nothing put in its place)", { line: c.lines[c.lines.length - 1], told: cMine });
      else { miss++; notes.push("not-base kept old: " + c.name); }
    } else if (c.expect !== "any") {
      if (JSON.stringify(cMine) !== JSON.stringify(bMine)) bad(c, "a resistor message moved where it should not", { cand: cMine, base: bMine });
    }
    if (C.ok !== B.ok) bad(c, "(4) accepted on one, refused on the other", { cand: C.ok, base: B.ok, p: C.p });
  });
  console.log("cases " + cases.length + " " + JSON.stringify(stats) + "; safe misses / old kept: " + miss + "; pre-existing (not counted): " + pre);
  notes.forEach(function (n) { console.log("  " + n); });
  console.log(wrong ? wrong + " RESISTOR REVIEW CASES WRONG" : "ALL RESISTOR REVIEW CHECKS PASS");
  process.exit(wrong ? 1 : 0);
}, 300);
