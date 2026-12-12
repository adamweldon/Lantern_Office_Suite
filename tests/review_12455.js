// review_12455.js -- the five reviews of the 1.24.55 candidate, replayed against src/lantern.inner.html (no browser, no model).
// Five reviewers (none saw the writing) tried the first wave with inputs of their own; their cases, whole, are kept in
//   tests/fixtures/review_prompt_cache_1255.json  (PROMPT_CACHE: a harness and seeds; it found nothing broken)
//   tests/fixtures/review_video_end_1255.json     (AI_DOOR_VIDEO_ABOUT)
//   tests/fixtures/review_sort_way_1255.json      (AI_DOOR_SHEET_SORT)
//   tests/fixtures/review_add_row_1255.json       (AI_DOOR_SHEET_ADD)
//   tests/fixtures/review_sci_numbers_1255.json   (AI_SCI_NUMBERS)
//   tests/fixtures/review_number_from_1255.json   (AI_NUMBER_FROM)
// Round 2 (agent/orders/2026-12-11-cache-edit-rows/round2-after-review.md) made each rule narrower. This test holds, for
// each fixture:
//   (i)   every case its reviewer marked WRONG (any verdict beginning "WRONG", except WRONG-formula-let-through in the
//         number fixture and the two minus-sign cases of the sci fixture, which were the same on 1.24.54) comes out as
//         the fixture says the untouched 1.24.54 did (for the video fixture: no line is shown);
//   (ii)  every case marked right gives what the fixture recorded for the candidate, or what 1.24.54 gave (a miss:
//         counted and printed, not a failure); anything else is a failure;
//   (iii) one line of counts per fixture.
// For the prompt cache: the reviewer's own harness, generator and hand-made cases (kept as source in its fixture) are
// run on the real module cut out of the page (as tests/prompt_cache_rule.js does): every hand-made case at five
// budgets, two runners and three marks, its small cases, and 300 seeded sequences, checking its properties (the
// runner's state equals a full feed; saved states never above the budget; nothing leaked after clear).
// Round 3 (agent/orders/2026-12-11-cache-edit-rows/round3-taken-out.md): the video, sort and add-row rules are taken
// out (their modules are 1.24.54's again but for the shown lines), AI_SCI_NUMBERS and AI_NUMBER_FROM are cut down. The
// second reviewers' fixtures (none saw the writing or the first reviewers' cases) are held too:
//   tests/fixtures/review2_video_end_1255.json    no "The film's last ..." line for any question
//   tests/fixtures/review2_sort_way_1255.json     every case, right or wrong, as 1.24.54 did it (the shown line's new
//   tests/fixtures/review2_add_row_1255.json      text where a send-back quotes it)
//   tests/fixtures/review2_sci_numbers_1255.json  every WRONG case as 1.24.54, but the labels before a unit (t1 rule 5,
//                                                 a known limit, listed below by name); a right case kept or a miss
//   tests/fixtures/review2_number_from_1255.json  every WRONG let-through questioned by the same checks as 1.24.54
//                                                 (naming fewer only where the number left out is a card's fact typed in
//                                                 that card's own function); a right case kept or a miss
// and in round 3 the first number fixture's WRONG cases are held the same way (pair 80: 5.79e10 is the Mercury card's
// fact, typed in PERIPREC, which that card's line names).
// A case that cannot be replayed from what its fixture holds is counted and printed as "not replayable".
// Usage: node tests/review_12455.js [inner.html]
"use strict";
var path = require("path"), fs = require("fs");
var B = require("./doors_boot.js");
var SRC = process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html");
function fixture(name) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", name), "utf8")); }
function S(x) { return JSON.stringify(x); }
var failures = [], lines = [];
function fail(fx, what) { failures.push(fx + ": " + what); }
function counts(fx, c) {
  lines.push(fx + ": wrong mended " + c.wrongMended + " of " + c.wrong + ", right kept " + c.rightKept + (c.rightReworded ? " (" + c.rightReworded + " of them in round 2's words)" : "") +
    ", right now a miss " + c.rightMiss + (c.rightPart ? " (" + c.rightPart + " of them in part)" : "") + " (of " + c.right + " right)" +
    (c.notReplayable ? ", not replayable " + c.notReplayable : "") + (c.other ? ", " + c.other : ""));
}
function blank() { return { wrong: 0, wrongMended: 0, right: 0, rightKept: 0, rightReworded: 0, rightMiss: 0, rightPart: 0, notReplayable: 0 }; }

// ---------------------------------------------------------------- the prompt cache: the reviewer's harness
function promptCache() {
  var FX = fixture("review_prompt_cache_1255.json"), src = fs.readFileSync(SRC, "utf8"), c = { hand: 0, small: 0, seeded: 0, notReplayable: 0 };
  // the reviewer's sources, run as it wrote them; its fs reads the page under test for any file (both NEW and OLD are
  // the candidate here: only NEW is used)
  var fakeFs = { readFileSync: function () { return src; } };
  function mod(code, req) { var m = { exports: {} }; new Function("require", "module", "exports", code)(function (n) { return req[n]; }, m, m.exports); return m.exports; }
  var H, G, T;
  try { H = mod(FX.sources["harness.js"], { fs: fakeFs }); } catch (e) { fail("prompt cache", "the harness could not be run: " + e.message); return Promise.resolve(); }
  try { G = mod(FX.sources["gen.js"], { "./harness": H }); } catch (e) { G = null; c.notReplayable++; console.log("not replayable: prompt cache gen.js: " + e.message); }
  try { T = mod(FX.sources["targeted.js"], { "./harness": H }); } catch (e) { T = null; c.notReplayable++; console.log("not replayable: prompt cache targeted.js: " + e.message); }
  if (!H.NEW || typeof H.NEW.promptCacheFor !== "function") { fail("prompt cache", "PROMPT_CACHE not cut out of the page"); return Promise.resolve(); }
  var want = FX.extra && FX.extra.plan3 && FX.extra.plan3.exports;
  if (want && Object.keys(H.NEW).join() !== want[1]) fail("prompt cache", "the module's exports are " + Object.keys(H.NEW).join() + ", the reviewer saw " + want[1]);
  function bad(r) { return r.bad.concat(r.errors); }
  var jobs = [];
  // the hand-made cases: every case at budgets 1, 2, 3, 5, 12, forward and prefill, mark 1 / -1 / 999999
  if (T) Object.keys(T).forEach(function (name) {
    [1, 2, 3, 5, 12].forEach(function (max) { ["forward", "prefill"].forEach(function (mode) { [H.MARK, -1, 999999].forEach(function (mark) {
      jobs.push(function () {
        return H.runSeq(H.NEW, T[name], { max: max, prefill: mode === "prefill", mark: mark }).then(function (r) {
          c.hand++;
          var key = name + " max" + max + " " + mode + " mark" + mark, b = bad(r);
          if (b.length) fail("prompt cache", key + ": " + S(b.slice(0, 3)));
        });
      });
    }); }); });
  });
  // the small cases, as small.js writes them (its source made to hand back its run), checked against its printed output
  var small = FX.sources["small.js"], smallOut = String(FX.small_cases && FX.small_cases.output || "").trim().split("\n");
  jobs.push(function () {
    var code = small.replace("\n(async () => {", "\nmodule.exports = (async () => {"), printed = [], p;
    if (code === small) { c.notReplayable++; console.log("not replayable: prompt cache small.js (its source did not take the hand-back)"); return Promise.resolve(); }
    try { p = new Function("require", "module", "exports", "console", code); } catch (e) { c.notReplayable++; console.log("not replayable: prompt cache small.js: " + e.message); return Promise.resolve(); }
    var m = { exports: {} };
    p(function (n) { return n === "./harness" ? { NEW: H.NEW, OLD: H.NEW, runSeq: H.runSeq } : null; }, m, m.exports, { log: function () { printed.push([].slice.call(arguments).join(" ")); } });
    return Promise.resolve(m.exports).then(function () {
      printed.forEach(function (line, i) {
        c.small++;
        var got = line.split(" "), was = String(smallOut[i] || "").split(" ");
        // "<case> mark <m> old <n> new <n> <problems>": here old is the candidate too, so problems count twice
        if (got[got.length - 1] !== "0") fail("prompt cache", "small case " + got.slice(0, 3).join(" ") + ": " + got[got.length - 1] + " problems");
        if (got[0] !== was[0] || got[2] !== was[2] || got[6] !== was[6]) fail("prompt cache", "small case " + got.slice(0, 3).join(" ") + " fed " + got[6] + " tokens; the reviewer saw the candidate feed " + was[6]);
      });
      if (printed.length !== smallOut.length) fail("prompt cache", "small.js printed " + printed.length + " lines, the fixture holds " + smallOut.length);
    });
  });
  // 300 seeded sequences of the reviewer's generator: seeds 1..100 for each family count 1, 3, 8, budget and runner by seed
  if (G) [1, 3, 8].forEach(function (families) {
    for (var seed = 1; seed <= 100; seed++) (function (seed) {
      var max = [1, 2, 3, 5, 12][seed % 5], mode = ["forward", "prefill", "nosave"][Math.floor(seed / 5) % 3];
      jobs.push(function () {
        var ops = G.gen(seed, { families: families, sysMin: 20, sysMax: 1400, qMax: 80, repMax: 120, steps: 30 });
        return H.runSeq(H.NEW, ops, { max: max, prefill: mode === "prefill", save: mode !== "nosave" }).then(function (r) {
          c.seeded++;
          var b = bad(r);
          if (b.length) fail("prompt cache", "seed " + seed + " families " + families + " max " + max + " " + mode + ": " + S(b.slice(0, 3)));
        });
      });
    })(seed);
  });
  return jobs.reduce(function (p, j) { return p.then(j); }, Promise.resolve()).then(function () {
    lines.push("prompt cache: hand-made runs " + c.hand + ", small cases " + c.small + ", seeded sequences " + c.seeded + " (each: state equals a full feed, never above the budget, nothing left after clear)" +
      (c.notReplayable ? ", not replayable " + c.notReplayable : ""));
  });
}

// ---------------------------------------------------------------- the video door: the film's last N seconds
// The fixture describes each film in words; these are the same films, as tests/doors_boot.js makes them.
var FILMS = {
  "Picnic: lake.mp4 10 s + kids.mp4 12.4 s (own sound), title “Our Day” 0-3; 22.4 s":
    { name: "Picnic", clips: [{ name: "lake.mp4", len: 10 }, { name: "kids.mp4", len: 12.4 }], titles: [{ text: "Our Day", at: 0, len: 3 }] },
  "Vows: clips church.mp4 20 s, vows.mp4 15 s, party.mp4 12.5 s, titles “Anna and Tom” 0-4 and “The End” 44-47.5; 47.5 s":
    { name: "Vows", clips: [{ name: "church.mp4", len: 20 }, { name: "vows.mp4", len: 15 }, { name: "party.mp4", len: 12.5 }], titles: [{ text: "Anna and Tom", at: 0, len: 4 }, { text: "The End", at: 44, len: 3.5 }] },
  "Farm (25 fps): one clip barn.mp4 31 s, own sound; 31 s": { name: "Farm", fps: 25, clips: [{ name: "barn.mp4", len: 31 }] },
  "Recital (25 fps): piano.mp4 8.24 s + dance.mp4 11.6 s, music.mp3 0-15 under them; 19.84 s":
    { name: "Recital", fps: 25, clips: [{ name: "piano.mp4", len: 8.24 }, { name: "dance.mp4", len: 11.6 }], sounds: [{ name: "music.mp3", at: 0, len: 15 }] },
  "Trip: clips end.mp4 5, last.mp4 6, title.mp4 7, words.mp4 8 (named with ordinary words); 26 s":
    { name: "Trip", clips: [{ name: "end.mp4", len: 5 }, { name: "last.mp4", len: 6 }, { name: "title.mp4", len: 7 }, { name: "words.mp4", len: 8 }] },
  "Garden (24 fps): street.mp4 8 s + garden.mp4 6 s (from 2 s), song.mp3 0-14; 14 s":
    { name: "Garden", fps: 24, clips: [{ name: "street.mp4", len: 8 }, { name: "garden.mp4", len: 6, from: 2 }], sounds: [{ name: "song.mp3", at: 0, len: 14 }] },
  "Short: one silent clip hen.mp4 4 s; 4 s": { name: "Short", clips: [{ name: "hen.mp4", len: 4, sound: false }] },
  "Tail: one clip a.mp4 10 s, sound tune.mp3 0-14 runs 4 s past the picture; 14 s": { name: "Tail", clips: [{ name: "a.mp4", len: 10 }], sounds: [{ name: "tune.mp3", at: 0, len: 14 }] }
};
function video(X) {
  var FX = fixture("review_video_end_1255.json"), L = X.L, D = X.D, dv = D.get("video"), c = blank(), other = 0;
  FX.cases.forEach(function (k, i) {
    var spec = FILMS[k.film];
    if (!spec) { c.notReplayable++; console.log("not replayable: video " + i + " (" + k.film + "): no film for its description"); return; }
    var back = D.stand("video", B.film(L, JSON.parse(JSON.stringify(spec)))), seen = [];
    try { seen = D.seen(dv, D.thing(dv), k.question); } finally { back(); }
    var m = /The film’s last [^\n]*/.exec((seen || []).join("\n")), got = m ? m[0] : null;
    if (/^WRONG/.test(k.verdict)) {
      c.wrong++;
      if (got === null) c.wrongMended++; else fail("video", "case " + i + " (" + k.verdict + ") " + S(k.question) + " still shows " + S(got));
    } else if (k.verdict === "right") {
      c.right++;
      if (got === k.gave) c.rightKept++; else if (got === null) c.rightMiss++; else fail("video", "case " + i + " (right) " + S(k.question) + " shows " + S(got) + "; the candidate showed " + S(k.gave));
    } else other++;
  });
  c.other = other + " of other verdicts not held";
  counts("video", c);
}

// ---------------------------------------------------------------- the Sheets door: the question's way in a sort
function sortWay(X) {
  var FX = fixture("review_sort_way_1255.json"), L = X.L, D = X.D, c = blank(), other = 0;
  FX.cases.forEach(function (k) {
    if (!k.sheet || !k.block || !k.untouched || !k.candidate) { c.notReplayable++; console.log("not replayable: sort case " + k.n); return; }
    var back = D.stand("sheet", B.sheet(k.sheet)), m;
    try { m = L.aiAct.build(k.block, k.question); } finally { back(); }
    var got = { said: (m && m.plan && m.plan.said) || [], sentBack: (m && m.problems) || [] };
    var asU = S(got) === S({ said: k.untouched.said, sentBack: k.untouched.sentBack }), asC = S(got) === S({ said: k.candidate.said, sentBack: k.candidate.sentBack });
    // round 2 (e3, rule 4): the sentence names the way as the model wrote it; where the model's word was not up or down
    // itself, "smallest first" for up and "largest first" for down, and the bracket only with the word up or down
    var line = String(k.block.split("\n")[1] || ""), reworded = false;
    if (!asC && !/\b(up|down)\b/i.test(line)) {
      var r2 = { said: k.candidate.said, sentBack: (k.candidate.sentBack || []).map(function (t) {
        return t.replace(/which (up|down) does not give \((?:up|down) puts the (smallest|largest) first\)/, function (all, w, x) { return "which " + x + " first does not give"; });
      }) };
      if (S(got) === S(r2) && S(r2) !== S({ said: k.candidate.said, sentBack: k.candidate.sentBack })) reworded = asC = true;
    }
    if (/^WRONG/.test(k.verdict)) {
      c.wrong++;
      if (asU) c.wrongMended++; else fail("sort", "case " + k.n + " (" + k.verdict + ") " + S(k.question) + " " + S(k.block.split("\n")[1]) + " gives " + S(got) + "; 1.24.54 gave " + S({ said: k.untouched.said, sentBack: k.untouched.sentBack }));
    } else if (k.verdict === "right") {
      c.right++;
      if (asC) { c.rightKept++; if (reworded) c.rightReworded++; } else if (asU) c.rightMiss++;
      else fail("sort", "case " + k.n + " (right) " + S(k.question) + " " + S(k.block.split("\n")[1]) + " gives " + S(got) + "; the candidate gave " + S({ said: k.candidate.said, sentBack: k.candidate.sentBack }) + ", 1.24.54 " + S({ said: k.untouched.said, sentBack: k.untouched.sentBack }));
    } else other++;
  });
  c.other = other + " of other verdicts not held";
  counts("sort way", c);
}

// ---------------------------------------------------------------- the Sheets door: add row / insert row
function grid(sc) {
  if (Array.isArray(sc)) return sc;
  var out = [], k, m, r, cc;
  for (k in sc) { m = /^([A-Z])(\d+)$/.exec(k); if (!m) return null; r = +m[2] - 1; cc = m[1].charCodeAt(0) - 65; while (out.length <= r) out.push([]); while (out[r].length <= cc) out[r].push(""); out[r][cc] = sc[k]; }
  return out;
}
function addRow(X) {
  var FX = fixture("review_add_row_1255.json"), L = X.L, D = X.D, ds = D.get("sheet"), c = blank(), other = 0;
  FX.cases.forEach(function (k) {
    var rows = k.sheetCells ? grid(k.sheetCells) : null;
    if (!rows || !k.block || !k.untouched || !k.candidate) { c.notReplayable++; console.log("not replayable: add-row case " + k.n); return; }
    var back = D.stand("sheet", ds.fromSpec({ title: "Mine", rows: rows })), m;
    try { m = L.aiAct.build(k.block, k.question); } finally { back(); }
    var got = { problems: (m && m.problems) || [], said: (m && m.plan && m.plan.said) || [] };
    var U = { problems: k.untouched.problems, said: k.untouched.said }, C = { problems: k.candidate.problems, said: k.candidate.said };
    if (/^WRONG/.test(k.verdict)) {
      c.wrong++;
      if (S(got) === S(U)) c.wrongMended++; else fail("add row", "case " + k.n + " (" + k.verdict + ") " + S(k.question) + " " + S(k.block.split("\n")[1]) + " gives " + S(got) + "; 1.24.54 gave " + S(U));
    } else if (k.verdict === "right") {
      c.right++;
      if (S(got) === S(C)) c.rightKept++; else if (S(got) === S(U)) c.rightMiss++;
      else fail("add row", "case " + k.n + " (right) " + S(k.question) + " " + S(k.block.split("\n")[1]) + " gives " + S(got) + "; the candidate gave " + S(C) + ", 1.24.54 " + S(U));
    } else other++;
  });
  c.other = other + " of other verdicts not held";
  counts("add row", c);
}

// ---------------------------------------------------------------- the numbers a question gives: scientific notation
function sciNumbers(X) {
  var FX = fixture("review_sci_numbers_1255.json"), L = X.L, c = blank(), other = 0, minus = 0;
  function spans(list) { return (list || []).map(function (x) { return S([x.at, x.len, x.text, x.value]); }); }
  function one(where, text, verdict, untouched, candidate, candSpans, expected) {
    if (typeof text !== "string" || !Array.isArray(untouched) || !Array.isArray(candidate)) { c.notReplayable++; console.log("not replayable: sci " + where); return; }
    var got = L.aiQuestionNumbers(text);
    if (/^WRONG/.test(verdict)) {
      // the minus-sign cases: the sign was lost on 1.24.54 as well (round 2, m1 rule 6: not this order's)
      if (Array.isArray(expected) && expected.some(function (e) { return /^-/.test(String(e)); })) { minus++; return; }
      c.wrong++;
      if (S(got) === S(untouched)) c.wrongMended++; else fail("sci numbers", where + " (" + verdict + ") " + S(text) + " reads " + S(got) + "; 1.24.54 read " + S(untouched));
    } else if (verdict === "right") {
      c.right++;
      if (S(got) === S(candidate)) { c.rightKept++; return; }
      if (S(got) === S(untouched)) { c.rightMiss++; return; }
      // a miss in part (round 2, m1 rules 1, 2 and 5): some of the candidate's spans no longer read, each such part as
      // 1.24.54 read it: the spans now are some of those the candidate read, and every item shown is the candidate's or 1.24.54's
      var now = spans(L.aiSciNumbers ? L.aiSciNumbers(text) : []), cand = Array.isArray(candSpans) ? spans(candSpans) : null;
      if (cand && now.length < cand.length && now.every(function (x) { return cand.indexOf(x) >= 0; }) &&
          got.every(function (g) { return candidate.indexOf(g) >= 0 || untouched.indexOf(g) >= 0; })) { c.rightMiss++; c.rightPart++; return; }
      fail("sci numbers", where + " (right) " + S(text) + " reads " + S(got) + "; the candidate read " + S(candidate) + ", 1.24.54 " + S(untouched));
    } else other++;
  }
  FX.rows.forEach(function (r, i) { one("row " + i + " (" + r.set + ")", r.text, r.verdict, r.untouched_aiQuestionNumbers, r.candidate_aiQuestionNumbers, r.candidate_aiSciNumbers, r.expected); });
  FX.generated.forEach(function (r, i) { one("generated " + i, r.text, r.verdict, r.untouched, r.candidate, r.sci, null); });
  c.other = minus + " minus-sign cases left as 1.24.54, " + other + " of other verdicts not held";
  if (minus !== 2) fail("sci numbers", "the fixture was to hold two minus-sign cases; it holds " + minus);
  counts("sci numbers", c);
}

// ---------------------------------------------------------------- where a number came from (the two checks that ask with NEED)
function numberFrom(X) {
  var FX = fixture("review_number_from_1255.json"), L = X.L, A = L.assist, c = blank(), other = 0, formula = 0;
  function checks(q, text) {
    var p = A.parseReply(text), run = A.run(p.exprText), out = [];
    if (!(run.value != null && p.exprText)) return null;
    (L.assistChecks || []).forEach(function (f) { var r = null; try { r = f(q, p.exprText, run, { text: text, parsed: p, sources: null }); } catch (e) { r = "THROW " + e.message; } if (r) out.push([f.id, String(r)]); });
    return out;
  }
  // every check now was there on 1.24.54, and every number it names now it named then
  function nums(t) { return String(t).match(/\d[\d.]*(?:e[+-]?\d+)?/g) || []; }
  function fewer(now, was) {
    return now.length > 0 && now.every(function (x) {
      var w = was.filter(function (y) { return y[0] === x[0]; })[0];
      return w && nums(x[1]).every(function (n) { return nums(w[1]).indexOf(n) >= 0; });
    });
  }
  FX.pairs.forEach(function (k) {
    if (!k.untouched || !k.candidate || !Array.isArray(k.untouched.checks) || !Array.isArray(k.candidate.checks)) { c.notReplayable++; console.log("not replayable: number pair " + k.n); return; }
    var got = checks(k.question, k.reply) || [];
    if (k.verdict === "WRONG-formula-let-through") { formula++; return; }
    if (/^WRONG/.test(k.verdict)) {
      c.wrong++;
      // round 3: as 1.24.54, or naming fewer where the number left out is a card's fact in that card's own function
      if (S(got) === S(k.untouched.checks) || byCard(L, k.question, k.reply, got, k.untouched.checks)) c.wrongMended++;
      else fail("number from", "pair " + k.n + " (" + k.verdict + ") " + S(k.question) + " " + S(k.reply) + " gives " + S(got) + "; 1.24.54 gave " + S(k.untouched.checks) + (fewer(got, k.untouched.checks) ? " (still sent back, naming fewer)" : ""));
    } else if (k.verdict === "right") {
      c.right++;
      if (S(got) === S(k.candidate.checks)) c.rightKept++; else if (S(got) === S(k.untouched.checks)) c.rightMiss++;
      // a miss in part: still questioned as 1.24.54 questioned it, by fewer checks or naming fewer of its numbers
      else if (fewer(got, k.untouched.checks)) { c.rightMiss++; c.rightPart++; }
      else fail("number from", "pair " + k.n + " (right) " + S(k.question) + " " + S(k.reply) + " gives " + S(got) + "; the candidate gave " + S(k.candidate.checks) + ", 1.24.54 " + S(k.untouched.checks));
    } else other++;
  });
  c.other = formula + " WRONG-formula-let-through not held (the same on 1.24.54), " + other + " of other verdicts not held";
  counts("number from", c);
}

// round 3: got is the same checks as was, but naming fewer numbers, and every number no longer named is a fact of a
// matched card typed in a function that card's own line names (Lantern.aiNumberFrom answers "card" for it)
function msgNums(t) { return (String(t).match(/\d[\d.]*(?:e[+-]?\d+)?/g) || []).map(parseFloat); }
function byCard(L, q, reply, got, was) {
  if (!got.length || typeof L.aiNumberFrom !== "function") return false;
  var A = L.assist, p = A.parseReply(reply), run = A.run(p.exprText), dropped = [], okk = true;
  var ids = function (l) { return l.map(function (x) { return x[0]; }); };
  if (S(ids(got)) !== S(ids(was))) return false;
  was.forEach(function (w, i) {
    var gn = msgNums(got[i][1] || ""), wn = msgNums(w[1] || "");
    if (!gn.every(function (n) { return wn.indexOf(n) >= 0; })) okk = false;
    wn.forEach(function (n) { if (gn.indexOf(n) < 0) dropped.push(n); });
  });
  return okk && dropped.length > 0 && dropped.every(function (n) { var r = L.aiNumberFrom(n, q, p.exprText, run); return !!(r && r.kind === "card"); });
}

// round 3: a let-through that AI_NUMBER_FROM did not make: the question holds a number in scientific notation (read
// whole by AI_CHECKS since 1.24.55, where 1.24.54 read its pieces), and Lantern.aiNumberFrom answers nothing for any
// number 1.24.54 named that is no longer named. Not this order's (round 3, t1): counted and printed word for word.
function byChecks(L, q, reply, got, was) {
  if (typeof L.aiSciNumbers !== "function" || !L.aiSciNumbers(q).length || typeof L.aiNumberFrom !== "function") return false;
  var A = L.assist, p = A.parseReply(reply), run = A.run(p.exprText), gn = [], wn = [];
  got.forEach(function (g) { gn = gn.concat(msgNums(g[1] || "")); });
  was.forEach(function (w) { wn = wn.concat(msgNums(w[1] || "")); });
  var dropped = wn.filter(function (n) { return gn.indexOf(n) < 0; });
  return dropped.length > 0 && dropped.every(function (n) { return !L.aiNumberFrom(n, q, p.exprText, run); });
}

// ---------------------------------------------------------------- round 3: the second reviewers' fixtures
// The shown lines' text as round 3 has it, where a 1.24.54 send-back quotes the old one.
function shownNow(t) {
  return String(t).replace(/sort <cells> by <column letter>(?! <smallest)/g, "sort <cells> by <column letter> <smallest first or largest first>")
    .replace(/add row <its cells, split by \| >/g, "add row <what each cell holds, split by | >")
    .replace(/insert row <row number> <its cells, split by \| >/g, "insert row <row number> <what each cell holds, split by | >");
}
function video2(X) {
  var FX = fixture("review2_video_end_1255.json"), L = X.L, D = X.D, dv = D.get("video"), c = blank(), shown = 0;
  FX.cases.forEach(function (k, i) {
    if (!k.filmSpec) { c.notReplayable++; console.log("not replayable: video2 " + i); return; }
    var back = D.stand("video", B.film(L, JSON.parse(JSON.stringify(k.filmSpec)))), seen = [];
    try { seen = D.seen(dv, D.thing(dv), k.question); } finally { back(); }
    var m = /The film’s last [^\n]*/.exec((seen || []).join("\n")), got = m ? m[0] : null;
    if (/^WRONG/.test(k.verdict)) c.wrong++; else if (k.verdict === "right") c.right++;
    // round 3 (t2): the module is a stub again: nothing is said for any question, right or wrong
    if (got === null) { if (/^WRONG/.test(k.verdict)) c.wrongMended++; else if (k.verdict === "right") { if (k.given == null) c.rightKept++; else c.rightMiss++; } }
    else { shown++; fail("video2", "case " + i + " (" + k.verdict + ") " + S(k.question) + " shows " + S(got)); }
  });
  c.other = (FX.cases.length - c.wrong - c.right) + " of other verdicts (each held: nothing said)";
  counts("video (second review)", c);
}
// every case, right or wrong, as 1.24.54 did it (round 3, t3 and t4)
function asBefore(name, cases, build, untouched, c) {
  cases.forEach(function (k, i) {
    var u = untouched(k);
    if (!u || !k.block) { c.notReplayable++; console.log("not replayable: " + name + " " + (k.id || i)); return; }
    var got = build(k), want = JSON.parse(shownNow(S(u)));
    var right = k.verdict === "right" || k.verdict === "same-as-before" || k.verdict === "miss";
    if (/^WRONG/.test(k.verdict)) c.wrong++; else if (right) c.right++;
    if (S(got) === S(want)) { if (/^WRONG/.test(k.verdict)) c.wrongMended++; else if (right) { if (k.verdict === "same-as-before") c.rightKept++; else c.rightMiss++; } }
    else fail(name, (k.id || i) + " (" + k.verdict + ") " + S(k.question) + " " + S(k.block.split("\n")[1]) + " gives " + S(got) + "; 1.24.54 gave " + S(want));
  });
}
function sortWay2(X) {
  var FX = fixture("review2_sort_way_1255.json"), L = X.L, D = X.D, c = blank();
  asBefore("sort way 2", FX.cases, function (k) {
    var sh = FX.sheets[k.sheet], back = D.stand("sheet", B.sheet(sh)), m;
    try { m = L.aiAct.build(k.block, k.question); } finally { back(); }
    var o = { ok: !!(m && m.ok) };
    if (k.untouched && "said" in k.untouched) o.said = (m && m.plan && m.plan.said) || [];
    if (k.untouched && "problems" in k.untouched) o.problems = (m && m.problems) || [];
    return o;
  }, function (k) { return k.untouched && FX.sheets[k.sheet] ? k.untouched : null; }, c);
  c.other = "right = same-as-before kept; right and miss counted as now as 1.24.54";
  counts("sort way (second review)", c);
}
function addRow2(X) {
  var FX = fixture("review2_add_row_1255.json"), L = X.L, D = X.D, c = blank();
  asBefore("add row 2", FX.rows, function (k) {
    var back = D.stand("sheet", B.sheet(k.sheet)), m;
    try { m = L.aiAct.build(k.block, k.question); } finally { back(); }
    return { ok: !!(m && m.ok), said: (m && m.plan && m.plan.said) || [], problems: (m && m.problems) || [] };
  }, function (k) { return k.untouched && k.sheet ? { ok: k.untouched.ok, said: k.untouched.said || [], problems: k.untouched.problems || [] } : null; }, c);
  c.other = "right = same-as-before kept; right and miss counted as now as 1.24.54";
  counts("add row (second review)", c);
}
// round 3, t1 rule 5: a whole-number e-form with a unit of measure after it is read, labels too (a known limit)
var LABELS_BEFORE_A_UNIT = ["Seat 4E12 m row", "flat 2E3 A", "Fuse 2E10 A slow-blow", "Model 5E3 W heater", "Bin 7E2 kg limit", "road 1E4 km marker",
  "Type 3E8 m/s", "Vitamin 2E3 mg", "E-number 1E3 g pack", "course 2E1 s", "Plot 5E3 W of the river", "Grid square 4E2 N of the farm", "Lot 3E4 N",
  "Ward 3E2 C block", "Gate 2E3 A or B?", "Row 4E1 J seat", "Room 2E3 F floor", "Bed 2E4 K ward", "Pylon 3E5 V line", "Cabin 8E12 m deck",
  "Section 4E1 T junction", "Seat 12E4 h", "Gate 3E2 C", "Apt 12E-3 m", "Shelf 5e2 l bottles", "Box 1e3 g net", "Stand 6E1 H hall",
  "Plate 3E2 kg rated", "Bridge 12E3 m span"];
function sciNumbers2(X) {
  var FX = fixture("review2_sci_numbers_1255.json"), L = X.L, c = blank(), limit = 0, limitSeen = {}, other = 0, gen = 0, g2 = 0;
  function spans(list) { return (list || []).map(function (x) { return S([x.at, x.len, x.text, x.value]); }); }
  function wrong(where, text, old, cand) {
    var got = L.aiQuestionNumbers(text);
    c.wrong++;
    if (S(got) === S(old)) { c.wrongMended++; return; }
    if (LABELS_BEFORE_A_UNIT.indexOf(text) >= 0 && S(got) === S(cand)) { limit++; limitSeen[text] = 1; return; }
    fail("sci numbers 2", where + " " + S(text) + " reads " + S(got) + "; 1.24.54 read " + S(old));
  }
  FX.hand.forEach(function (h, i) {
    if (typeof h.text !== "string" || !Array.isArray(h.old) || !Array.isArray(h.candidate)) { c.notReplayable++; console.log("not replayable: sci2 hand " + i); return; }
    if (/^WRONG/.test(h.verdict)) return wrong("hand " + i + " (" + h.verdict + ")", h.text, h.old, h.candidate);
    if (h.verdict !== "right" && h.verdict !== "miss") { other++; return; }
    var got = L.aiQuestionNumbers(h.text);
    c.right++;
    if (S(got) === S(h.candidate)) { c.rightKept++; return; }
    if (S(got) === S(h.old)) { c.rightMiss++; return; }
    var now = spans(L.aiSciNumbers ? L.aiSciNumbers(h.text) : []), cand = spans(h.sci);
    if (now.length < cand.length && now.every(function (x) { return cand.indexOf(x) >= 0; }) && got.every(function (g) { return h.candidate.indexOf(g) >= 0 || h.old.indexOf(g) >= 0; })) { c.rightMiss++; c.rightPart++; return; }
    fail("sci numbers 2", "hand " + i + " (" + h.verdict + ") " + S(h.text) + " reads " + S(got) + "; the candidate read " + S(h.candidate) + ", 1.24.54 " + S(h.old));
  });
  var G = FX.generated;
  // G4 (a line break in the times-ten form), G5 (towers), G6 (a label before a bare power): each WRONG, as 1.24.54
  [["g4", G.g4.wrongValue], ["g5", G.g5.wrongValue], ["g6", G.g6.read]].forEach(function (g) {
    (g[1] || []).forEach(function (r, i) { gen++; wrong(g[0] + " " + i, r.text, r.old, r.candidate); });
  });
  // G2 (a code before a unit-like word): the same group as LABELS_BEFORE_A_UNIT (rule 5's known limit): as 1.24.54 or
  // as the candidate read it, nothing else
  (G.g2.examples || []).forEach(function (r, i) {
    var got = L.aiQuestionNumbers(r.text);
    g2++;
    if (S(got) !== S(r.old) && S(got) !== S(r.candidate)) fail("sci numbers 2", "g2 " + i + " " + S(r.text) + " reads " + S(got) + "; 1.24.54 read " + S(r.old) + ", the candidate " + S(r.candidate));
  });
  var missing = LABELS_BEFORE_A_UNIT.filter(function (t) { return !limitSeen[t]; });
  if (missing.length) fail("sci numbers 2", "labels before a unit named but not met as the known limit: " + S(missing));
  c.other = "of them " + limit + " labels before a unit read as numbers (t1 rule 5, a known limit: " + LABELS_BEFORE_A_UNIT.length + " named), " +
    gen + " generated cases of G4, G5 and G6 among the wrong, " + g2 + " G2 examples held as 1.24.54 or the known limit; G1 (" + G.g1.count + " texts, " +
    (G.g1.differ || []).length + " kept) and G3 (" + G.g3.count + ", texts not kept) not replayable, " + other + " of other verdicts not held";
  c.wrongMended += 0;
  counts("sci numbers (second review)", c);
}
function numberFrom2(X) {
  var FX = fixture("review2_number_from_1255.json"), L = X.L, A = L.assist, c = blank(), other = 0;
  function checks(q, text) {
    var p = A.parseReply(text), run = A.run(p.exprText), out = [];
    if (!(run.value != null && p.exprText)) return null;
    (L.assistChecks || []).forEach(function (f) { var r = null; try { r = f(q, p.exprText, run, { text: text, parsed: p, sources: null }); } catch (e) { r = "THROW " + e.message; } if (r) out.push([f.id, String(r)]); });
    return out;
  }
  // this fixture holds each version's checks as ids, and the messages of the two checks that ask with NEED as
  // "id: message": every list is compared so, [id, message] for those two and [id] for the others
  var TWO = { "invented-input": 1, "number-not-in-question": 1 };
  function proj(list) { return list.map(function (x) { return TWO[x[0]] ? x : [x[0]]; }); }
  function pairsOf(v) {
    if (!v || !Array.isArray(v.messages) || !Array.isArray(v.checks)) return null;
    return v.checks.map(function (id) {
      if (!TWO[id]) return [id];
      var m = v.messages.filter(function (t) { return t.indexOf(id + ": ") === 0; });
      return m.length === 1 ? [id, m[0].slice(id.length + 2)] : null;
    });
  }
  var whole = [];
  FX.pairs.forEach(function (k0) {
    var u = pairsOf(k0.untouched), cd = pairsOf(k0.candidate);
    if (!u || !cd || u.concat(cd).some(function (x) { return !x; })) { c.notReplayable++; console.log("not replayable: number2 pair " + k0.n); return; }
    var k = { n: k0.n, family: k0.family, verdict: k0.verdict, question: k0.question, reply: k0.reply, untouched: { checks: u }, candidate: { checks: cd } };
    var got = proj(checks(k.question, k.reply) || []);
    if (/^WRONG/.test(k.verdict)) {
      c.wrong++;
      if (S(got) === S(k.untouched.checks) || byCard(L, k.question, k.reply, got, k.untouched.checks)) c.wrongMended++;
      else if (byChecks(L, k.question, k.reply, got, k.untouched.checks)) {
        whole.push(k.n);
        console.log("through AI_CHECKS (not this order's): number2 pair " + k.n + " (" + k.verdict + ") " + S(k.question) + " " + S(k.reply) + " gives " + S(got) + "; 1.24.54 gave " + S(k.untouched.checks));
      }
      else fail("number from 2", "pair " + k.n + " (" + k.verdict + ", " + k.family + ") " + S(k.question) + " " + S(k.reply) + " gives " + S(got) + "; 1.24.54 gave " + S(k.untouched.checks));
    } else if (/^right/.test(k.verdict) || k.verdict === "miss" || /^same-as-before/.test(k.verdict)) {
      c.right++;
      if (S(got) === S(k.candidate.checks)) c.rightKept++; else if (S(got) === S(k.untouched.checks)) c.rightMiss++;
      else if (byCard(L, k.question, k.reply, got, k.untouched.checks)) { c.rightMiss++; c.rightPart++; }
      else fail("number from 2", "pair " + k.n + " (" + k.verdict + ") " + S(k.question) + " " + S(k.reply) + " gives " + S(got) + "; the candidate gave " + S(k.candidate.checks) + ", 1.24.54 " + S(k.untouched.checks));
    } else other++;
  });
  c.other = "of the wrong " + whole.length + " let through by AI_CHECKS reading the question's scientific number whole, not by AI_NUMBER_FROM (pairs " + whole.join(", ") +
    ": printed above, not this order's), " + other + " of other verdicts not held";
  counts("number from (second review)", c);
}

var t0 = Date.now();
B.boot(SRC).then(function (X) {
  [video, sortWay, addRow, sciNumbers, numberFrom, video2, sortWay2, addRow2, sciNumbers2, numberFrom2].forEach(function (f) {
    try { f(X); } catch (e) { fail(f.name, "threw " + (e && e.stack || e)); }
  });
  if (X.D.list().some(function (d) { return X.D.thing(d); })) fail("doors", "a door is left with a stand-in");
  if (X.errs.length) fail("page", "Lantern made errors: " + S(X.errs.slice(0, 3)));
  return promptCache();
}).then(function () {
  lines.forEach(function (l) { console.log(l); });
  console.log("(" + Math.round((Date.now() - t0) / 1000) + " s)");
  if (failures.length) {
    failures.forEach(function (f) { console.log("FAIL " + f); });
    console.log(failures.length + " REVIEW 1.24.55 FAILURES");
    process.exit(1);
  }
  console.log("ALL REVIEW 1.24.55 CHECKS PASS");
  process.exit(0);
}).catch(function (e) { console.log("FAIL threw " + (e && e.stack || e)); process.exit(1); });
