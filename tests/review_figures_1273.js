// review_figures_1273.js -- the review of orders m2 (ANSWER_FIGURES) and h1 (AI_CARD_FILLED) of 2027-01-01, replayed: a
// reviewer's own inputs, each answer worked in Python apart from Lantern (tests/fixtures/review_1273_figures/; FINDINGS.md
// says what each letter is). Right rows are held; a row known wrong is listed by its letter and does not fail.
//   M  numbers through Lantern.assist.fmtResult     Q  questions of the four grammars: the ANSWER line, and the two lines copied
//   N  near misses get no line     P  prompts that must not move     B  the bench's kept rows: no verdict moves     D  droppable
// "without" is the same page with a module cut out. Usage: node tests/review_figures_1273.js [inner source, or a repository's root]
"use strict";
var fs = require("fs"), os = require("os"), path = require("path"), T = require("./cards_boot_1259.js");
var SRC = path.resolve(process.argv[2] || path.join(__dirname, "..")), DIR = path.join(__dirname, "fixtures", "review_1273_figures");
if (fs.statSync(SRC).isDirectory()) SRC = path.join(SRC, "src", "lantern.inner.html");
var page = fs.readFileSync(SRC, "utf8"), TMP = fs.mkdtempSync(path.join(os.tmpdir(), "rev-figures-")), held = 0, fails = 0, known = {};
function J(f) { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); }
function ok(good, name, info) { if (good) { held++; return; } if (++fails <= 40) console.log("FAIL " + name + "   " + JSON.stringify(info === undefined ? null : info).slice(0, 400)); }
function cut(names) {
  var s = page, f = path.join(TMP, names.join("_") + ".html");
  names.forEach(function (n) {
    var a = s.indexOf("// MODULE: " + n + " - START\n"), e = "// MODULE: " + n + " - END", b = s.indexOf(e, a);
    ok(a > 0 && b > a, "the module is there: " + n, SRC);
    if (a > 0 && b > a) s = s.slice(0, a) + s.slice(b + e.length);
  });
  fs.writeFileSync(f, s);
  return f;
}
function prompt(L, q, mode) { L.aiPrompt.setMode(mode); return L.assist.buildPrompt(q, L.assist.match(q)); }
function two(t) { return t.split("\n").slice(-2); }
var w = T.boot(SRC), w0 = T.boot(cut(["ANSWER_FIGURES", "AI_CARD_FILLED"]));
setTimeout(async function () {
  var L = w.Lantern, O = w0.Lantern, A = L.assist, lines = 0, i, x, g, t, m, num, sc, o, f, old, v, q;
  if (!L.aiCardRead || !L.aiCardFilled) { console.log("FAIL AI_CARD_READ or AI_CARD_FILLED is not in " + SRC); process.exit(1); }

  // M: [the number, what 1.24.72 showed]
  var moved = 0;
  J("numbers.json").forEach(function (r) {
    var y = A.fmtResult(r[0]), a = Math.abs(r[0]);
    ok(O.assist.fmtResult(r[0]) === r[1], "M the old writer is still under it: " + r[0], O.assist.fmtResult(r[0]));
    if (y === r[1]) { held++; return; }
    moved++;
    ok(a >= 999 && a < 1.001e12 && Math.abs(+y - r[0]) <= Math.abs(+r[1] - r[0]) && /^-?\d+(\.\d{1,2})?$/.test(y) && (+y < 0) === (r[0] < 0),
      "M nearer, the same sign, no exponent, at most two decimals: " + r[0], [r[1], y]);
  });
  ok(moved > 1000, "M the writer shows whole figures", moved);
  [NaN, Infinity, -Infinity, null, undefined, "103656", "abc", "", "1234.56"].forEach(function (z) { ok(A.fmtResult(z) === O.assist.fmtResult(z), "M not a number: " + z); });
  ok(A.fmtResult(1234.5) === "1234.5" && A.fmtResult(1234.56) === "1234.56" && A.fmtResult(-103656) === "-103656" && A.fmtResult(11186.0437) === "11186", "M money and a measure");
  J("physical.json").forEach(function (r) { var z = A.run(r.line).value; ok(Math.abs(A.fmtResult(z) - z) <= Math.abs(r.was - z), "M a card's figure: " + r.line, A.fmtResult(z)); });

  // Q
  var qs = J("questions.json");
  for (i = 0; i < qs.length; i++) {
    x = qs[i]; g = L.aiCardRead.read(x.q);
    ok(!!g || !x.read, "Q no longer read: " + x.q);
    ok(prompt(L, x.q, "full") === prompt(O, x.q, "full"), "P full: " + x.q);
    t = prompt(L, x.q, "short"); old = prompt(O, x.q, "short");
    if (!g) { ok(t === old && prompt(L, x.q, "library") === prompt(O, x.q, "library"), "P not read, not moved: " + x.q); continue; }
    lines++;
    m = /^ANSWER: (?:(\d+(?:\.\d+)?) (hours|minutes|seconds|days)|The cost is (\d+(?:\.\d+)?)\.)$/.exec(two(t)[1]);
    ok(!!m, "Q the line holds a plain number: " + x.q, two(t));
    if (!m) continue;
    num = +(m[1] || m[3]); sc = x.unit === "any" ? { hours: 3600, minutes: 60, seconds: 1 }[m[2]] : 1;
    ok(Math.abs(num * sc - x.answer) <= 5.1e-5 * x.answer, "Q the number: " + x.q, [num, x.answer]);
    ok(x.unit === "any" || (x.unit === "money" ? !m[2] : m[2] === x.unit), "Q the unit: " + x.q, [m[2], x.unit]);
    ok(two(t)[1] === "ANSWER: " + A.finalAnswer(g.say, g.value).text && two(t)[0] === g.line, "Q the sentence is the one Lantern fills: " + x.q, two(t));
    ok(two(prompt(L, x.q, "library")).join("\n") === two(t).join("\n"), "Q the library prompt ends the same: " + x.q);
    L.aiPrompt.setMode("short");
    o = await A.solve(x.q, { lookup: false, call: async function (ms) { return two(String(ms[ms.length - 1].content)).join("\n"); } });
    f = A.finalAnswer(o.parsed.answer, o.run.value, o.run.steps);
    ok(o.rounds === 1 && !(o.flags || []).length && !f.mismatch && !f.otherUnit, "Q copied, taken in one round: " + x.q, [o.rounds, o.flags, f]);
    // the ANSWER line alone is no sum: Lantern must go on saying that it computed nothing
    f = A.finalAnswer(two(t)[1].slice(8), null);
    ok(f.unchecked === true, "Q the ANSWER alone is marked unchecked: " + x.q);
    if (x.unit === "money" || x.finding) {
      v = Math.abs(num - x.answer) >= 0.00501;
      if (x.finding) { known[x.finding] = known[x.finding] || [0, 0, x.q]; known[x.finding][v ? 0 : 1]++; } else ok(!v, "Q a cost to the cent: " + x.q, [num, x.answer]);
    }
  }
  ok(lines >= 1050, "Q read", lines);

  // N, P
  J("near.json").forEach(function (r) { ok(L.aiCardRead.read(r.q) === null, "N a line for what is not the grammar's question (" + r.why + "): " + r.q); });
  var other = J("near.json").map(function (r) { return r.q; }).concat(J("others.json"), T.questions(L).map(function (b) { return b.q; }));
  other.forEach(function (z) {
    var is = !!L.aiCardRead.read(z);
    ["full", "short", "library"].forEach(function (k) {
      if (!is || k === "full") ok(prompt(L, z, k) === prompt(O, z, k), "P " + k + ": " + z);
      if (k !== "library") ok(L.CHAT.buildSystem(z) === O.CHAT.buildSystem(z), "P Chat, " + k + ": " + z);
    });
  });

  // B: every kept row of sets A and B, passed and failed, as the model wrote it
  var byId = {}, seen = {}, n = 0, rows = [];
  T.questions(L).forEach(function (b) { byId[b.id] = b; });
  function rowsOf(d) { if (!d || typeof d !== "object") return; if (typeof d.reply === "string" && d.id) { rows.push(d); return; } Object.keys(d).forEach(function (k) { rowsOf(d[k]); }); }
  [[path.join(__dirname, "fixtures"), /^bench_run_.*json$/], [path.join(__dirname, "..", "train", "runs"), /json$/]].forEach(function (z) {
    (fs.existsSync(z[0]) ? fs.readdirSync(z[0]) : []).forEach(function (name) {
      if (!z[1].test(name)) return;
      var d = JSON.parse(fs.readFileSync(path.join(z[0], name), "utf8"));
      if (!d.set || /^[ab]$/.test(d.set)) rowsOf(d);   // never set C
    });
  });
  function verdict(Lx, it, reply) {
    var z = Lx.aiBench.grade(it, reply, {}), p = Lx.assist.parseReply(reply), r = Lx.assist.run(p.exprText), a = Lx.assist.finalAnswer(p.answer, r.value, r.steps);
    return JSON.stringify([z.pass, z.why, z.claim, !!a.mismatch, !!a.otherUnit, !!a.unchecked, (Lx.assistChecks || []).map(function (c) { try { return !!c(it.q, p.exprText, r, { text: reply, parsed: p, sources: null }); } catch (e) { return "threw"; } })]);
  }
  rows.forEach(function (r) {
    var it = byId[r.id], k = r.id + "|" + r.reply;
    if (!it || !/^(tool|multi|need|unknown|fact)$/.test(it.cat) || seen[k]) return;
    seen[k] = 1; n++;
    ok(verdict(L, it, r.reply) === verdict(O, it, r.reply), "B the verdict moved: " + k.slice(0, 200));
  });
  ok(n > 450, "B rows replayed", n);

  // D: no writer, one that throws, one that gives no plain digits: {result} stays, and nothing is thrown
  q = qs.filter(function (r) { return r.read; })[0].q; f = A.fmtResult;
  [undefined, function () { throw new Error("x"); }, function () { return "1.1e-7"; }, function () { return ""; }, function () { return "-5"; }, function () { return "1,046"; }].forEach(function (fn, k) {
    A.fmtResult = fn;
    var s = prompt(L, q, "short");
    ok(two(s)[1] === "ANSWER: " + L.aiCardRead.read(q).say && / \x7Bresult\x7D\.\n/.test(s), "D writer " + k, two(s));
  });
  A.fmtResult = f;
  fs.rmSync(TMP, { recursive: true, force: true });
  Object.keys(known).sort().forEach(function (k) {
    console.log("known wrong, finding " + k + ": " + known[k][0] + " still, e.g. " + JSON.stringify(known[k][2]) + (known[k][1] ? "; " + known[k][1] + " mended: make this row a check" : ""));
  });
  console.log(qs.length + " questions, " + lines + " given a line; " + J("near.json").length + " near misses; " + moved + " numbers shown otherwise; " + n + " bench replies");
  if (!fails) console.log("ALL REVIEW FIGURES CHECKS PASS (" + held + ")"); else console.log(fails + " REVIEW FIGURES FAILURES (" + held + " held)");
  process.exit(fails ? 1 : 0);
}, 400);
