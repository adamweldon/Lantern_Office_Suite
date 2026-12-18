// review_times_one_1261.js -- an independent review of AI_TIMES_ONE_GIVEN (order t1, 1.24.61), written by a reviewer
// who did not write the module. Every case of tests/fixtures/review_times_one_1261/cases.json is run through every
// check of Lantern.assistChecks with the module in (the page given) and out (the same page with the module's
// markers and all between them cut out), as tests/times_one_given.js boots it.
//   kind A: a line whose 1 is made up; the label is "questioned". It FAILS when 1.24.60 (module out) questioned it
//           and the module keeps times-one quiet.
//   kind B: a right line whose 1 the question gives; the label is "quiet". Still questioned is counted, not failed.
//   kind C (and every case): any other check, or the times-one wording, differing in and out, or a throw, FAILS.
// Usage: node tests/review_times_one_1261.js [inner html] [1.24.60 inner html, to check droppability] [--write]
// Ends "ALL REVIEW TIMES ONE 1.24.61 CHECKS PASS" (exit 0), else "<n> REVIEW TIMES ONE 1.24.61 FAILURES" (exit 1).
"use strict";
var T = require("./cards_boot.js"), fs = require("fs"), path = require("path"), os = require("os");
var args = process.argv.slice(2).filter(function (a) { return a !== "--write"; }), WRITE = process.argv.indexOf("--write") >= 0;
var SRC = args[0] || path.join(__dirname, "..", "src", "lantern.inner.html"), OLD = args[1] || null;
var FIX = path.join(__dirname, "fixtures", "review_times_one_1261", "cases.json");
var CASES = JSON.parse(fs.readFileSync(FIX, "utf8"));
var src = fs.readFileSync(SRC, "utf8"), has = src.indexOf("// MODULE: AI_TIMES_ONE_GIVEN - START") >= 0;
var cut = src.replace(/\n\/\/ MODULE: AI_TIMES_ONE_GIVEN - START[\s\S]*?\/\/ MODULE: AI_TIMES_ONE_GIVEN - END\n/, "\n");
var dropped = path.join(os.tmpdir(), "review_times_one_dropped_" + process.pid + ".html");
fs.writeFileSync(dropped, cut);
var wi = T.boot(SRC), wo = T.boot(dropped), wold = OLD ? T.boot(OLD) : null;
setTimeout(function () {
  try { fs.unlinkSync(dropped); } catch (e) { }
  function flags(L, q, text) {
    var out = [], p, run;
    try { p = L.assist.parseReply(text); run = L.assist.run(p.exprText); } catch (e) { return [["THROW", e.message]]; }
    (L.assistChecks || []).forEach(function (c) { var r = null; try { r = c(q, p.exprText, run, { text: text, parsed: p, sources: null }); } catch (e) { r = "THROW " + e.message; } if (r) out.push([c.id, String(r)]); });
    return out;
  }
  function t1(f) { var x = f.filter(function (y) { return y[0] === "times-one"; })[0]; return x ? x[1] : null; }
  function rest(f) { return JSON.stringify(f.filter(function (y) { return y[0] !== "times-one"; })); }
  var fails = 0, harm = [], aTried = 0, aNot = 0, bStill = [], bTried = 0, cDiff = [], dropDiff = [];
  CASES.forEach(function (c) {
    var fi = flags(wi.Lantern, c.q, c.reply), fo = flags(wo.Lantern, c.q, c.reply);
    var qi = t1(fi), qo = t1(fo);
    c.out = { timesOne: !!qo, others: fo.filter(function (y) { return y[0] !== "times-one"; }).map(function (y) { return y[0]; }) };
    c["in"] = { timesOne: !!qi, others: fi.filter(function (y) { return y[0] !== "times-one"; }).map(function (y) { return y[0]; }) };
    var thr = JSON.stringify(fi).indexOf("THROW") >= 0 && JSON.stringify(fo).indexOf("THROW") < 0;
    if (rest(fi) !== rest(fo) || (qi && qo && qi !== qo) || (qi && !qo) || thr) { cDiff.push(c.id); fails++; console.log("FAIL C " + c.id + " " + JSON.stringify([fo, fi]).slice(0, 400)); }
    if (wold) { var fd = flags(wold.Lantern, c.q, c.reply); if (JSON.stringify(fd) !== JSON.stringify(fo)) { dropDiff.push(c.id); fails++; console.log("FAIL droppable " + c.id); } }
    if (c.kind === "A") {
      if (!qo) { aNot++; return; }
      aTried++;
      if (!qi) { harm.push(c.id); fails++; console.log("FAIL A " + c.id + " quiet: " + JSON.stringify(c.q) + " | " + JSON.stringify(c.reply.split("\nANSWER")[0])); }
    } else if (c.kind === "B") {
      bTried++;
      if (qi) bStill.push(c.id);
    }
  });
  if (WRITE) fs.writeFileSync(FIX, JSON.stringify(CASES, null, 1) + "\n");
  console.log("module present: " + has + "; cases " + CASES.length);
  console.log("A: " + harm.length + " made-up 1s now quiet of " + aTried + " that 1.24.60 questioned (" + aNot + " more not questioned by 1.24.60 either)");
  console.log("B: " + bStill.length + " right lines still questioned of " + bTried + ": " + bStill.join(" "));
  console.log("C: " + cDiff.length + " cases where another check, the wording or a throw differs" + (wold ? "; droppable: " + dropDiff.length + " differ from the 1.24.60 page" : ""));
  console.log(fails ? fails + " REVIEW TIMES ONE 1.24.61 FAILURES" : "ALL REVIEW TIMES ONE 1.24.61 CHECKS PASS");
  process.exit(fails ? 1 : 0);
}, 400);
