// review_12457.js -- the two reviews of order m1 (1.24.57) replayed: 644 cases by two reviewers who did not see the
// writing (tests/fixtures/review_music_bars_1257.json; 57 of them were wrong on the candidates they tried: a
// send-back that claimed "the question asks for 8 bars" of "an 8-bar chord progression, no melody", "an 8-bar
// chorus", "a compressor that holds 8 bar"). The send-back was taken out, so: every reply is said, hinted and built
// exactly as 1.24.56 (tests/fixtures/review_music_bars_1257_baseline.json, made from the untouched source by
// `LANTERN_SRC=<1.24.56 source> node tests/review_12457.js --record`); a prompt differs from 1.24.56's only where
// AI_MUSIC's own sentence states 8, 12 or 16 bars, and then as the order says. A new try at the send-back must
// start from the 57: their `want` says what is right.
"use strict";
var fs = require("fs"), path = require("path"), crypto = require("crypto"), B = require("./doors_boot.js");
var RECORD = process.argv.indexOf("--record") >= 0, FIX = path.join(__dirname, "fixtures", "review_music_bars_1257_baseline.json");
var CASES = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_music_bars_1257.json"), "utf8")).filter(function (c) { return typeof c.question === "string"; });
function sha(s) { return crypto.createHash("sha256").update(String(s), "utf8").digest("hex").slice(0, 20); }
B.boot(process.env.LANTERN_SRC).then(function (X) {
  var L = X.L, act = L.aiActions.filter(function (a) { return a.id === "music"; })[0];
  function one(c) {
    var p = String(L.aiAct.prompt(c.question)), a = /The question asks for (\d+) bars/.exec(p), o = { prompt: sha(p), asks: a ? +a[1] : 0 };
    if (typeof c.reply === "string") { try { var m = L.aiAct.build(c.reply, c.question); o.said = sha(JSON.stringify(m.problems)); o.built = sha(m.plan ? m.plan.text : "");
      try { o.hint = sha((act.fixHint({ kind: "MUSIC", lines: [] }, m, c.question) || []).join("\n")); } catch (e) { o.hint = "ERR"; } } catch (e2) { o.said = "ERR " + e2.message; } }
    return o;
  }
  var now = CASES.map(one);
  if (RECORD) { fs.writeFileSync(FIX, JSON.stringify(now) + "\n"); console.log("recorded " + now.length); process.exit(0); }
  var BASE = JSON.parse(fs.readFileSync(FIX, "utf8")), bad = [], wide = 0;
  CASES.forEach(function (c, i) {
    var b = BASE[i], n = now[i];
    if (n.said !== b.said || n.built !== b.built || n.hint !== b.hint) bad.push(c.id + ": a reply is said, hinted or built otherwise than 1.24.56");
    if (b.asks === 8 || b.asks === 12 || b.asks === 16) {
      wide++;
      var p = String(L.aiAct.prompt(c.question)), i2 = p.lastIndexOf("For example:"), blk = p.slice(i2).split("\nEND")[0], ch = /\nchords ([^\n]*)/.exec(blk), me = /\nmelody ([^\n]*)/.exec(blk);
      if (!(ch && me && ch[1].split("|").length === b.asks && me[1].split("|").length === b.asks && p.indexOf("The question asks for " + b.asks + " bars: write " + b.asks + " bars") < i2 && p.indexOf("the example has 4") < 0)) bad.push(c.id + ": the " + b.asks + "-bar prompt");
    } else if (n.prompt !== b.prompt) bad.push(c.id + ": a prompt that is not 1.24.56's");
  });
  console.log(CASES.length + " cases (" + CASES.filter(function (c) { return typeof c.reply === "string"; }).length + " with a reply; " + wide + " with a longer example)");
  bad.slice(0, 10).forEach(function (x) { console.log("FAIL " + x); });
  if (X.errs.length) { console.log("FAIL errors in the page: " + X.errs.slice(0, 2).join("; ")); bad.push("errs"); }
  console.log(bad.length ? bad.length + " FAILED" : "ALL REVIEW 1.24.57 CHECKS PASS");
  process.exit(bad.length ? 1 : 0);
});
