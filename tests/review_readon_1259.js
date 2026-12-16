// review_readon_1259.js -- a reviewer's replay of MODULE LIBRARY_LOCAL_READON (contract C9,
// agent/orders/2026-12-15-reader/spec.md). Written by a reviewer who did not write the module and did not see it
// written. Its cases are its own (tests/fixtures/review_readon_1259/cases.json: 78 made-up articles, 417 replies a
// model might write with what a careful person would say each meant, and the texts the module sent on the day).
//
// Usage: node tests/review_readon_1259.js [source]   (or LANTERN_SRC=<an inner source>; default src/lantern.inner.html)
//        add --write-texts to store the texts the module sends now into cases.json (the record of the review day).
//
// Class (A) -- the module does not do what C9 or CLAUDE.md's rules say -- are checks that FAIL ("FAIL A ...").
// Class (B) -- follows them, but a person would call it wrong -- are printed as "B today: ..." and never fail.
// Class (C) -- worth knowing -- are printed as "C: ...". The test ends ALL READON REVIEW CHECKS PASS only when no
// (A) check fails; on the source of 2026-12-15 it fails, and that is wanted.
//
// Parts: 1 the line's reader (the module alone, with fakes); 2 what the model is shown; 3 the whole page with the
// module and without it, not active (Kiwix answering with no file; no library; Kiwix answering with files open),
// 40 questions through Chat's turn with a scripted model, messages compared byte for byte; 4 the whole page, active,
// with the real ZIM fixtures (tests/fixtures/zim) and the real ZIM_TITLES / LIBRARY_LOCAL_DOC.
"use strict";
var fs = require("fs"), path = require("path"), zlib = require("zlib"), jsdom = require("jsdom");
var ARGS = process.argv.slice(2).filter(function (a) { return !/^--/.test(a); }), WRITE = process.argv.indexOf("--write-texts") >= 0;
var SRC = ARGS[0] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var SOURCE = fs.readFileSync(SRC, "utf8");
var CASEFILE = path.join(__dirname, "fixtures", "review_readon_1259", "cases.json"), CASES = JSON.parse(fs.readFileSync(CASEFILE, "utf8"));
var NAME = "LIBRARY_LOCAL_READON";
function moduleText(name) { var a = SOURCE.indexOf("// MODULE: " + name + " - START"), b = SOURCE.indexOf("// MODULE: " + name + " - END"); return a < 0 || b < a ? null : SOURCE.slice(a, b); }
var MOD = moduleText(NAME);
if (!MOD) { console.log(NAME + " is missing from " + SRC + ": READON REVIEW CHECKS FAILED"); process.exit(1); }
// round2.md m9: LIBRARY_LOCAL_READON_SAY (before LIBRARY_LOCAL_READON) holds the texts and the other forms of the line.
var SAYNAME = "LIBRARY_LOCAL_READON_SAY", SAYMOD = moduleText(SAYNAME);
// round3.md n9: LIBRARY_LOCAL_READON_LINE (between SAY and READON) reads the line; loaded when the source has it.
var LINENAME = "LIBRARY_LOCAL_READON_LINE", LINEMOD = moduleText(LINENAME) || "";
if (!SAYMOD) { console.log(SAYNAME + " is missing from " + SRC + ": READON REVIEW CHECKS FAILED"); process.exit(1); }
var LIBPROMPT = (function () { var a = SOURCE.indexOf("LIB.prompt = function"), b = SOURCE.indexOf("// morePrompt(question", a); return eval("(" + SOURCE.slice(a + "LIB.prompt = ".length, b).replace(/;\s*$/, "") + ")"); })();
var fails = 0, checks = 0, T0 = Date.now();
function A(name, cond, info) { checks++; if (cond) console.log("ok   " + name); else { fails++; console.log("FAIL A " + name + (info === undefined ? "" : "\n       got " + JSON.stringify(info).slice(0, 900))); } }
function B(text) { console.log("B today: " + text); }
function C(text) { console.log("C: " + text); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function poll(fn, ms) { var t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (fn()) return true; } catch (e) { } await sleep(20); } try { return !!fn(); } catch (e) { return false; } }

// ============================================================ the module alone, with fakes
var EP = "lantern-library:/";
function fold(s) { return String(s).replace(/_/g, " ").replace(/\s+/g, " ").trim().toLowerCase(); }
function alone() {
  var w = new jsdom.JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only" }).window;
  w.eval("window.Lantern = {}; var Lantern = window.Lantern;");
  var L = w.Lantern, arts = CASES.articles, st = { active: true, broken: {} };
  var books = CASES.book.map(function (id, i) { return { id: id, title: "Book " + (i + 1), articleCount: 1000, language: "eng", archive: { id: id } }; });
  L.library = { endpoint: function () { return st.active ? EP : "http://127.0.0.1:8081/"; }, wantsDetail: function (q) { return /in detail/i.test(q); }, prompt: LIBPROMPT };
  L.libraryLocal = { endpoint: EP, books: function () { return books; } };
  // as ZIM_TITLES: case-folded equality, every match, in the file's title order (UTF-8 bytes: "PARIS" before "Paris")
  L.zimTitles = {
    exact: function (a, t) {
      var f = fold(t);
      return Promise.resolve(arts.filter(function (d) { return d.book === a.id && f && fold(d.title) === f; })
        .sort(function (x, y) { return x.title < y.title ? -1 : x.title > y.title ? 1 : 0; }).map(function (d) { return { ns: "C", path: d.path, title: d.title }; }));
    },
    suggest: function (a, t) {
      var f = fold(t);
      return Promise.resolve(arts.filter(function (d) { return d.book === a.id && f && fold(d.title).indexOf(f) === 0; })
        .sort(function (x, y) { return x.title < y.title ? -1 : 1; }).slice(0, 7).map(function (d) { return { ns: "C", path: d.path, title: d.title }; }));
    }
  };
  L.libraryDoc = { get: function (book, p) {
    if (st.broken[p]) return Promise.reject(new Error("library answered 500"));
    var d = arts.filter(function (x) { return x.book === book && x.path === p; })[0];
    if (d && d.redirect) { var t = arts.filter(function (x) { return x.book === book && x.path === d.redirect; })[0]; d = JSON.parse(JSON.stringify(t)); d.path = p; }
    return d ? Promise.resolve(JSON.parse(JSON.stringify(d))) : Promise.reject(new Error("library answered 404"));
  } };
  L.assistLookup = function (q, words) {
    var srcs = [{ n: 1, title: "Mount Everest", text: "Mount Everest is Earth's highest mountain above sea level." }];
    return Promise.resolve({ prompt: LIBPROMPT(q, srcs, words, false), sources: srcs, query: words });
  };
  w.eval(SAYMOD); if (LINEMOD) w.eval(LINEMOD);   // round2.md m9: SAY before READON; round3.md n9: LINE between
  w.eval(MOD);
  return { w: w, L: L, st: st };
}

// The styles whose only fault stands around the line, or that the module's own words invite (class A when not read)
var A_STYLES = { "bold line": "the asterisks around the line (C9: only what stands around the line is taken off)", "bold arg": "the asterisks around the title and section",
  "angle brackets": "a real title in angle brackets (spec A2: only a PLACEHOLDER in angle brackets gives null)",
  "slash no spaces": "the instruction says “a slash”: the model writes one (design rule 1)", "slash space after": "the instruction says “a slash” (design rule 1)" };
var A_TRAIL = { "trailing period": 1, "section trailing period": 1 };   // a full stop after the line: taken off for a title, not after a section
var B_WRONG = { "link words that are also another title": 1, "Thermometer's link words; a title Mercury exists": 1 };
// Ruled by the lead (round2.md m9, faults 3 and change 9): links are listed by their target's title and the memory of link words is gone, so
// "ARTICLE: Sherpas" (only the LINK WORDS of Mount Everest's link to Sherpa_people) opens no article: the model is told there is no article with that title.
function RULED_LINKWORDS(c) { return !!c.expect && c.expect.title === "Sherpa people" && /Sherpas/.test(c.reply); }

(async function () {
  // ============================================================ part 1: the line's reader
  console.log("== part 1: " + CASES.replies.length + " replies");
  var P = alone(), R = P.L.libraryReadOn;
  A("Lantern.libraryReadOn is there with active, command, outlineText, run", !!(R && R.active && R.command && R.outlineText && R.run));
  if (!R) { console.log("READON REVIEW CHECKS FAILED"); process.exit(1); }
  var Q = "How tall is Mount Everest?", tally = {}, rows = [];
  for (var i = 0; i < CASES.replies.length; i++) {
    var c = CASES.replies[i];
    await R.run(c.before || "Mount Everest", "an earlier question");   // the outline the model read before (the link-words memory)
    var arg = R.command.test(c.reply), r = arg == null ? null : await R.run(arg, Q), opened = r && r.sources && r.sources[0] ? r.sources[0].title : null;
    var want = c.expect ? c.expect.title + (c.expect.section ? " / " + c.expect.section : "") : null, out;
    if (!c.expect) out = arg == null ? "right" : opened ? "WRONG" : /^not a use/.test(c.style) ? "taken as a use" : "right";
    else if (RULED_LINKWORDS(c)) out = opened ? "WRONG" : "ruled: no such title";   // round2.md m9, 3 and 9
    else if (B_WRONG[c.style]) out = opened && fold(opened) === fold(arg) ? "ruled: the title written" : opened === want ? "right" : opened ? "WRONG" : "not understood";   // round2.md m9, 9
    else out = opened === want ? "right" : opened ? "WRONG" : "not understood";
    tally[out] = (tally[out] || 0) + 1;
    rows.push({ i: i, out: out, style: c.style, reply: c.reply, arg: arg, want: want, opened: opened, said: r ? r.prompt : null });
  }
  console.log("part 1 outcomes: " + JSON.stringify(tally));
  var wrongA = rows.filter(function (x) { return x.out === "WRONG" && !B_WRONG[x.style]; });
  A("no reply opens a wrong article or section (design rule 7). Seen: “ARTICLE: Paris” opens PARIS (exact() is case-folded and the module takes its first hit, in title order); " +
    "“ARTICLE: capital” opens Kathmandu from an outline read for an EARLIER question", wrongA.length === 0,
    wrongA.map(function (x) { return x.reply.slice(0, 50) + " => " + x.opened; }).slice(0, 12).concat(wrongA.length > 12 ? ["... " + wrongA.length + " in all"] : []));
  var paris = rows.filter(function (x) { return x.reply === "ARTICLE: Paris"; })[0];
  A("smallest case: “ARTICLE: Paris” opens Paris, not PARIS (mend: among exact()'s hits prefer the one whose title is the argument as written, then cap1)", paris && paris.opened === "Paris", paris && paris.opened);
  var io = rows.filter(function (x) { return x.reply === "ARTICLE: Input / output"; })[0];
  A("smallest case: “ARTICLE: Input / output” opens the article of that title (mend: try the whole argument as a title first, then split)", io && io.opened === "Input / output", io && io.said && io.said.split("\n")[0]);
  var cap = rows.filter(function (x) { return x.reply === "ARTICLE: capital"; })[0];
  A("smallest case: link words remembered from an outline sent for an earlier question are not used for a new question (mend: keep `last` with the question it was sent for)", cap && cap.opened !== "Kathmandu", cap && cap.opened);
  Object.keys(A_STYLES).forEach(function (s) {
    var miss = rows.filter(function (x) { return x.style === s && x.out === "not understood" && !/Input \/ output|Paris/.test(x.reply); });
    A("read: " + s + " -- " + A_STYLES[s], miss.length === 0, miss.map(function (x) { return x.reply + " => " + (x.arg == null ? "test() gave null" : x.said.split("\n")[0]); }).slice(0, 4));
  });
  var trail = rows.filter(function (x) { return A_TRAIL[x.style] && x.out === "not understood" && /\//.test(x.reply) && !/Input \/ output|Paris/.test(x.reply); });
  A("read: a full stop after a section (“ARTICLE: Mount Everest / Geology.”) -- it is taken off after a title alone", trail.length === 0, trail.map(function (x) { return x.reply + " => " + x.said.split("\n")[0]; }).slice(0, 3));
  // round2.md m9, 3 and 9 (ruled by the lead): the link words of an earlier outline open nothing; the model is told there is no article with that title
  var sherpa = rows.filter(function (x) { return RULED_LINKWORDS(CASES.replies[x.i]); }), sherpaBad = sherpa.filter(function (x) { return x.opened || (x.arg != null && !/no article titled/i.test(String(x.said).split("\n")[0])); });
  A("ruled (round2.md m9, 3 and 9): " + sherpa.length + " replies naming only the link words “Sherpas” open no article and the model is told there is no article with that title", sherpa.length >= 3 && !sherpaBad.length,
    sherpaBad.map(function (x) { return x.reply + " => " + (x.opened || String(x.said).split("\n")[0]); }).slice(0, 4));
  // round2.md m9 change 9 (was a B record): links are listed by their TARGET's title (the whole path, "_" as spaces), each once
  var outE = (await R.run("Mount Everest", "q")).prompt || "", outT = (await R.run("Thermometer", "q")).prompt || "";
  function listed(p, t) { return p.split("\n").some(function (l) { return l.replace(/^ *- /, "") === t && /^ *- /.test(l); }); }
  A("round2.md m9, 9: the outline lists each link by its target's title (Edmund Hillary, Sherpa people, Effects of high altitude on humans, Mercury (element)), not by its words (Hillary, Sherpas, death zone, mercury)",
    listed(outE, "Edmund Hillary") && listed(outE, "Sherpa people") && listed(outE, "Effects of high altitude on humans") && listed(outT, "Mercury (element)") &&
    !listed(outE, "Hillary") && !listed(outE, "Sherpas") && !listed(outE, "death zone") && !listed(outT, "mercury"), [outE.slice(outE.indexOf("It links to")), outT.slice(outT.indexOf("It links to"))]);
  rows.filter(function (x) { return B_WRONG[x.style]; }).forEach(function (x) {
    C("ruled (round2.md m9, 9): “" + x.reply + "” names a title the file has and opens it (“" + x.opened + "”); the outline now shows the model " + x.want + ", not the link words");
  });
  var byStyle = {};
  rows.filter(function (x) { return x.out === "not understood" && !A_STYLES[x.style] && !A_TRAIL[x.style]; }).forEach(function (x) { byStyle[x.style] = (byStyle[x.style] || 0) + 1; });
  B("fairly-meant lines not understood, by style (not counting the A styles above): " + JSON.stringify(byStyle));
  // round2.md m9 change 11 (was a B record): a title that IS there with a section marked otherwise: say the article is there, the line in words, and its sections
  var NEAR = { "hyphen": 1, "en dash": 1, "colon": 1, "section of": 1 }, nearBad = [];
  rows.filter(function (x) { return NEAR[x.style] && CASES.replies[x.i].expect; }).forEach(function (x) {
    var t = CASES.replies[x.i].expect.title, d = CASES.articles.filter(function (a) { return a.title === t && !a.redirect; })[0], said = String(x.said || ""), first = said.split("\n")[0];
    var want = new RegExp("^The library has the article [\u201c\x22]?" + t.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&") + "[\u201d\x22]?\\. To read one of its sections, reply with ARTICLE:, the title, a space, a slash, a space and the section\x27s name as listed\\.$");
    if (x.opened || !want.test(first) || !d || !d.sections.every(function (sc) { return sc.level > 3 || said.indexOf(sc.name.replace(/\s+/g, " ").slice(0, 60)) >= 0; })) nearBad.push(x.reply + " => " + (x.opened || first));
  });
  A("round2.md m9, 11: a title that is there and a section marked with a dash, a colon or “section X of T”: nothing opened, “The library has the article <title>. To read one of its sections, reply with ARTICLE:, the title, a space, a slash, a space and the section's name as listed.” and the section names",
    !nearBad.length, nearBad.slice(0, 4));
  var taken = rows.filter(function (x) { return x.out === "taken as a use"; });
  B(taken.length + " lines that were not uses were run (a wasted command run each): " + taken.map(function (x) { return JSON.stringify(x.reply.split("\n")[0].slice(0, 40)); }).join(", "));

  // ============================================================ part 2: what the model is shown
  console.log("== part 2: texts");
  var texts = [], Q2 = "How tall is Mount Everest?";
  for (i = 0; i < CASES.articles.length; i++) {
    var d = CASES.articles[i];
    if (d.redirect) continue;
    texts.push({ kind: "opening", arg: d.title, r: await R.run(d.title, Q2) });
    if (d.sections.length) texts.push({ kind: "section", arg: d.title + " / " + d.sections[d.sections.length - 1].name, r: await R.run(d.title + " / " + d.sections[d.sections.length - 1].name, Q2) });
    texts.push({ kind: "no such section", arg: d.title + " / Zzz", r: await R.run(d.title + " / Zzz", Q2) });
  }
  texts.push({ kind: "suggestions", arg: "Mount", r: await R.run("Mount", Q2) }, { kind: "none", arg: "Qqqq", r: await R.run("Qqqq", Q2) });
  P.st.broken["Nepal"] = 1; texts.push({ kind: "could not read", arg: "Nepal", r: await R.run("Nepal", Q2) }); P.st.broken = {};
  var sysLines = P.L.chatSystem.map(function (f) { return f("q"); }), lk = await P.L.assistLookup(Q2, "mount everest height");
  A("every text of run ends with the QUESTION line", texts.every(function (t) { return /\nQUESTION: [^\n]*$/.test(t.r.prompt); }), texts.filter(function (t) { return !/\nQUESTION: [^\n]*$/.test(t.r.prompt); }).map(function (t) { return t.arg; }));
  A("the line under a lookup stands just before the QUESTION line", /\nTo read more of one of these articles[^\n]*\nQUESTION: [^\n]*$/.test(lk.prompt), lk.prompt.slice(-300));
  A("the chatSystem entry is one line, the same for every question", sysLines.length === 1 && sysLines[0].indexOf("\n") < 0 && P.L.chatSystem[0]("another question entirely") === sysLines[0], sysLines);
  var fixed = [sysLines[0], lk.prompt.split("\n").filter(function (l) { return /ARTICLE:/.test(l); })[0]].concat(texts.map(function (t) { return t.r.prompt.split("\n").filter(function (l) { return /^(To read|Answer the|If none|Reply LOOKUP|To read one)/.test(l); }).join("\n"); }));
  A("no fixed wording puts a filled example after “ARTICLE:” (C9)", fixed.every(function (t) { return !/ARTICLE:\s*[A-Z0-9\x22\x27“]/.test(t); }), fixed.filter(function (t) { return /ARTICLE:\s*[A-Z0-9\x22\x27“]/.test(t); }));
  var op = texts.filter(function (t) { return t.kind === "opening"; }).map(function (t) {
    var p = t.r.prompt, s = p.indexOf("\nIts sections:") >= 0 ? p.indexOf("\nIts sections:") : p.indexOf("\nIt links to"), e = p.indexOf("\nAnswer the QUESTION");
    return { arg: t.arg, chars: p.length, outline: s >= 0 ? e - s : 0, lines: (p.match(/^ *- /mg) || []).length };
  }).sort(function (x, y) { return y.chars - x.chars; });
  var mx = op.reduce(function (m, x) { return x.outline > m.outline ? x : m; }, op[0]);
  C("an opening's prompt: longest " + op[0].chars + " characters (~" + Math.round(op[0].chars / 3.8) + " tokens, " + op[0].arg + "); the largest outline block (40 sections + 30 links, " + mx.arg + ") " + mx.outline +
    " characters in " + mx.lines + " list lines, ~" + Math.round(mx.outline / 3.8) + " tokens; three ARTICLE runs and a lookup stay near 2,500 tokens, inside the kit's 8,192 context");
  B("70 list lines between the passage and the instructions for a 0.8B: list at most 15 sections and 15 links, and say “and N more” when there are more");
  var fake = texts.filter(function (t) { var ls = t.r.prompt.split("\n"); return ls.slice(0, -1).some(function (l) { return /^(QUESTION|ANSWER|ARTICLE|LOOKUP|QUOTE \[\d+\]):/.test(l) && !/^ANSWER: <|^QUOTE \[1\]: </.test(l); }); });
  C("texts with a line from the article that begins as an instruction (QUESTION:, ANSWER:, ARTICLE:, LOOKUP:, QUOTE [n]:): " + fake.map(function (t) { return t.arg.replace(/\n/g, "\\n"); }).join("; ") +
    ". Lantern acts only on the model's reply, so nothing runs by itself; names with a line break come only from fakes (LIBRARY_LOCAL_DOC folds a heading's spaces), a paragraph that begins “QUESTION:” can come from a real file, as with LIB.prompt");
  // round2.md m9 change 13 (was a B record): a listed name is cut at 80 characters with three dots, and is one line
  var longName = texts.filter(function (t) { return t.arg === "Injected sections" && t.kind === "opening"; })[0], names13 = [];
  texts.forEach(function (t) { String(t.r.prompt).split("\n").forEach(function (l) { var m = /^ *- (.*)$/.exec(l); if (m) names13.push(m[1]); }); });
  var long13 = names13.filter(function (n) { return n.length > 83 || (n.length > 80 && !/\.\.\.$/.test(n)); });
  var lp13 = longName ? longName.r.prompt.split("\n") : [];
  A("round2.md m9, 13: every listed section or link name is at most 80 characters (a longer one cut, with three dots) and on one line (“Injected sections” holds one of 451 characters and one with a newline)",
    !!longName && !long13.length && names13.some(function (n) { return /\.\.\.$/.test(n); }) && lp13.indexOf("QUESTION: injected on its own line") < 0 && lp13.some(function (l) { return /^ *- Line one QUESTION: injected on its own line/.test(l); }),
    { long: long13.slice(0, 3), lines: lp13.filter(function (l) { return /Line one|injected/.test(l); }) });
  // round2.md m9 change 10 (was a B record): the cut at a sentence end does not stop after an initial or a known short form
  var SHORT = /(?:^|[\s(])(?:[A-Z]|e\.g|i\.e|etc|vs|Mt|St|Dr|Mr|Mrs|Ms|No|U\.S|U\.K)\.$/;
  var cuts = texts.filter(function (t) { return /^Cut /.test(t.arg) && t.kind === "opening"; }), cutBad = cuts.filter(function (t) { return !t.r.sources[0] || SHORT.test(t.r.sources[0].text.replace(/\s+$/, "")); });
  A("round2.md m9, 10: the cut “at a sentence end” never stops after an initial or a short form (U.S., e.g., Mt., J. R. R.)", cuts.length === 4 && !cutBad.length,
    cutBad.map(function (t) { return t.arg + ": “..." + (t.r.sources[0] ? t.r.sources[0].text.slice(-28) : "nothing") + "”"; }));
  var ab = texts.filter(function (t) { return t.arg === "Abbrev" && t.kind === "opening"; })[0];
  C("a lead whose second sentence is longer than 1,200 characters is cut to its first sentence: “Abbrev” sends " + (ab ? ab.r.sources[0].text.length : "?") + " characters of its lead");
  var cnr = texts.filter(function (t) { return t.kind === "could not read"; })[0];
  C("a link whose target is not in the file is said as “" + (rows.filter(function (x) { return x.reply === "ARTICLE: death zone"; })[0] || {}).said.split("\n")[0] + "”: Lantern did not find it; say “The library file has no article at that link.”");
  if (WRITE) {
    var keep = ["Mount Everest", "Injected sections", "Bracket", "Sec70", "Shaped 7", "Cut US", "Abbrev", "Title with\nQUESTION: newline"];
    CASES.texts = { measured: op, chatSystem: sysLines, lookup: lk.prompt, samples: texts.filter(function (t) { return keep.indexOf(t.arg.split(" / ")[0]) >= 0 || /suggestions|none|could not read/.test(t.kind); })
      .map(function (t) { return { kind: t.kind, arg: t.arg, prompt: t.r.prompt, sources: t.r.sources }; }) };
    fs.writeFileSync(CASEFILE, JSON.stringify(CASES));
    console.log("texts written to " + CASEFILE);
  }

  // ============================================================ the whole page
  var RP = path.join(__dirname, ".."), ZDIR = path.join(RP, "tests", "fixtures", "zim"), KX = path.join(RP, "tests", "fixtures", "kiwix");
  var BOOK = "wikipedia_en_climate_change_mini_2024-06", BOOK2 = "wikipedia_en_all_mini_2026-09", KIWIX = "http://127.0.0.1:8081/";
  var BYTES = {}; BYTES[BOOK] = fs.readFileSync(path.join(ZDIR, BOOK + ".zim")); BYTES[BOOK2] = fs.readFileSync(path.join(ZDIR, BOOK2 + ".zim"));
  var KART = {};
  fs.readdirSync(KX).filter(function (f) { return /\.html$/.test(f); }).forEach(function (f) {
    var html = fs.readFileSync(path.join(KX, f), "utf8"), p = f.replace(/\.html$/, "");
    KART[p] = { path: p, title: p.replace(/_/g, " "), html: html, text: html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").toLowerCase() };
  });
  function resp(status, body, type) { return Promise.resolve({ ok: status < 400, status: status, headers: { get: function () { return type; } }, text: function () { return Promise.resolve(body); }, json: function () { return Promise.resolve(JSON.parse(body)); } }); }
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function kiwix(u, K) {   // a stand-in kiwix-serve with tests/fixtures/kiwix (as tests/library_local.js stands one in)
    if (!K.up) return Promise.reject(new TypeError("Failed to fetch"));
    if (u.pathname === "/catalog/v2/entries") return resp(200, fs.readFileSync(path.join(KX, "catalog.xml"), "utf8"), "application/atom+xml");
    if (u.pathname === "/search") {
      if (u.searchParams.get("books.name") !== BOOK) return resp(400, "<error>No such book</error>", "application/xml");
      var words = (u.searchParams.get("pattern") || "").toLowerCase().split(/\s+/).filter(Boolean);
      var items = Object.keys(KART).filter(function (k) { return words.every(function (wd) { return KART[k].text.indexOf(wd) >= 0; }); }).slice(0, +u.searchParams.get("pageLength") || 25).map(function (k) {
        return "<item><title>" + esc(KART[k].title) + "</title><link>/content/" + BOOK + "/" + KART[k].path + "</link><description>..." + esc(KART[k].text.slice(0, 120)) + "...</description><book><title>Climate change by Wikipedia</title></book><wordCount>300</wordCount></item>";
      }).join("");
      return resp(200, "<?xml version=\"1.0\" encoding=\"UTF-8\"?><rss version=\"2.0\"><channel><title>Search</title>" + items + "</channel></rss>", "application/rss+xml");
    }
    if (u.pathname === "/suggest") { var term = (u.searchParams.get("term") || "").toLowerCase(); return resp(200, JSON.stringify(Object.keys(KART).filter(function (k) { return KART[k].title.toLowerCase().indexOf(term) === 0; }).map(function (k) { return { value: KART[k].title, label: KART[k].title, kind: "path", path: KART[k].path }; })), "application/json"); }
    var m = /^\/raw\/([^\/]+)\/content\/(.+)$/.exec(u.pathname);
    if (m && m[1] === BOOK && KART[m[2]]) return resp(200, KART[m[2]].html, "text/html");
    return resp(404, "not found", "text/html");
  }
  async function boot(js, K) {
    var vc = new jsdom.VirtualConsole(), errs = [];
    vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
    var w = new jsdom.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc }).window;
    var log = { replies: [], calls: [], errs: errs };
    w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
    w.HTMLElement.prototype.scrollIntoView = function () {}; w.HTMLCanvasElement.prototype.getContext = function () { return null; };
    w.fetch = function (url, opts) {
      url = String(url && url.url || url);
      var u; try { u = new w.URL(url); } catch (e) { return Promise.reject(new TypeError("Failed to fetch")); }
      if (/^lantern-library:/i.test(url)) return Promise.reject(new TypeError("Failed to fetch"));
      if (u.port === "8081") return kiwix(u, K);
      if (u.origin === "http://127.0.0.1:8080") {
        if (/\/v1\/models$/.test(url)) return resp(200, JSON.stringify({ data: [{ id: "scripted" }] }), "application/json");
        if (/chat\/completions/.test(url)) {
          var body = opts && opts.body ? JSON.parse(opts.body) : null;
          log.calls.push(body);
          var r = log.replies.length ? log.replies.shift() : "ANSWER: Not in my library.";
          return resp(200, JSON.stringify({ choices: [{ message: { content: r }, finish_reason: "stop" }], usage: { completion_tokens: 10 } }), "application/json");
        }
      }
      return Promise.reject(new TypeError("Failed to fetch"));
    };
    await sleep(10); w.eval(js); await sleep(80);
    var L = w.Lantern;
    await poll(function () { return L.library && L.library.state && L.library.state.checked; }, 3000);
    await L.ai.detect();
    return { w: w, L: L, log: log, K: K };
  }
  async function openBooks(pg) {
    var L = pg.L, U8 = pg.w.eval("Uint8Array"), sample = Buffer.from(new Array(40).join("Lantern reads its library. ")), zok = false;
    function nb(x) { return Buffer.from(x.buffer, x.byteOffset, x.byteLength); }
    try { var zo = L.zstd && L.zstd.decode(new U8(zlib.zstdCompressSync(sample))); zok = !!zo && nb(zo).equals(sample); } catch (e) { zok = false; }
    if (!zok) { L.zstd = L.zstd || {}; L.zstd.decode = function (input) { return new U8(zlib.zstdDecompressSync(nb(input))); }; }
    await L.libraryLocal.open([BOOK, BOOK2].map(function (b) { return L.zimSource.fromBytes(b + ".zim", new U8(BYTES[b])); }));
    await sleep(150);
  }
  async function turn(pg, q, replies) {
    pg.log.replies.length = 0; replies.forEach(function (r) { pg.log.replies.push(r); });
    var n0 = pg.log.calls.length, notes = [];
    var rec = await pg.L.CHAT.turn([], q, { note: function (t) { notes.push(String(t)); }, answer: function () {}, reply: function () {}, tool: function () {}, status: function () {}, node: function () {} }, {});
    return { rec: rec, notes: notes, sent: pg.log.calls.slice(n0).map(function (b) { return b && b.messages; }) };
  }
  var JS = SOURCE.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
  var NOMOD = JS.replace(/\/\/ MODULE: ([A-Z0-9_]+) - START\n[\s\S]*?\/\/ MODULE: \1 - END\n?/g, function (all, n) { return n === NAME || n === SAYNAME || n === LINENAME ? "" : all; });   // round2.md m9: "without the module" is without READON and its SAY sibling
  A("the page without the module is the page less exactly the module's text (and LIBRARY_LOCAL_READON_SAY's)", NOMOD.length === JS.length - (MOD + "// MODULE: " + NAME + " - END\n").length - (SAYMOD + "// MODULE: " + SAYNAME + " - END\n").length - (LINEMOD ? (LINEMOD + "// MODULE: " + LINENAME + " - END\n").length : 0) && NOMOD.indexOf(NAME + " - START") < 0 && NOMOD.indexOf(SAYNAME + " - START") < 0, [JS.length, NOMOD.length]);

  // ============================================================ part 3: not active, nothing
  console.log("== part 3: not active");
  var QS = ["How tall is Mount Everest?", "What is ocean acidification?", "Why are methane emissions rising?", "What makes coral turn white?", "What is the molar mass of carbon dioxide?",
    "Who is the ohm named after?", "Which organ produces insulin?", "When did people first land on the Moon?", "What causes the seasons?", "What is albedo?",
    "Explain in detail why coral bleaching happens", "Tell me about glaciers", "What is permafrost?", "Where is Mount Tambora?", "What is a greenhouse gas?",
    "What is 12 times 7?", "Convert 26 miles to kilometres.", "How many watts is 12 volts at 3 amps?", "A field is 120 m by 80 m. How many hectares?", "What is 15% of 240?",
    "What can you do?", "List your commands", "Which modules does Lantern have for the library?", "How do you work?", "Can you read whole articles?",
    "hello", "What tiles does Lantern have?", "Thank you", "Write a short poem about rain", "What is the best way to learn?",
    "Tell me more about Mount Everest", "Read the article on Albedo", "What does the encyclopedia say about Silver?", "What sections does the Glacier article have?", "Open the article about Kelvin",
    "Article about Insulin please", "What links from Mount Everest?", "Who first climbed Everest?", "What is El Nino?", "ARTICLE: Mount Everest"];
  var FIRST = function (q, i) { return ["LOOKUP: " + q.replace(/\?$/, "").split(" ").slice(-3).join(" "), "ARTICLE: Mount Everest", "ANSWER: I do not know.", "ARTICLE: Albedo / Snow and ice", "MODULES: library", "=2+2\nANSWER: {result}"][i % 6]; };
  async function session(js, cfg) {
    var pg = await boot(js, { up: !!cfg.kiwix });
    if (cfg.books) await openBooks(pg);
    var out = { active: pg.L.libraryReadOn ? pg.L.libraryReadOn.active() : false, ep: pg.L.library.endpoint(), turns: [] };
    for (var k = 0; k < QS.length; k++) {
      var t = await turn(pg, QS[k], [FIRST(QS[k], k), "ARTICLE: Mount Everest / History", "Article: Coral bleaching", "ANSWER: done [1]\nQUOTE [1]: It is.", "ANSWER: done"]);
      out.turns.push({ q: QS[k], sent: JSON.stringify(t.sent), final: t.rec.final });
    }
    out.cmds = JSON.stringify(pg.L.suite.entries().filter(function (e) { return e.kind === "command"; }).map(function (e) { return e.title; }));
    return out;
  }
  for (var cfg of [{ name: "Kiwix answering, no file open", kiwix: true }, { name: "no library at all", kiwix: false }, { name: "Kiwix answering, two files open", kiwix: true, books: true }]) {
    var a = await session(JS, cfg), b = await session(NOMOD, cfg);
    var diff = a.turns.filter(function (t, k) { return t.sent !== b.turns[k].sent || t.final !== b.turns[k].final; });
    A("not active (" + cfg.name + "; endpoint " + a.ep + "): 40 questions, every message to the model and every final reply byte for byte as without the module", !a.active && diff.length === 0,
      { active: a.active, differing: diff.map(function (t) { return t.q; }) });
    A("not active (" + cfg.name + "): the suite's command list as without the module", a.cmds === b.cmds, [a.cmds.length, b.cmds.length]);
  }

  // SUITE_INDEX keeps its entries while its signature holds; the signature counts L.library.ready(), not who answers
  function listsArticle(L) { return L.suite.entries().some(function (e) { return e.kind === "command" && /^ARTICLE/.test(e.title); }); }
  var s1 = await boot(JS, { up: false });
  await openBooks(s1);
  var s1a = s1.L.libraryReadOn.active() && listsArticle(s1.L);
  s1.K.up = true; await s1.L.library.setEndpoint(KIWIX); await sleep(100);
  var t1 = await turn(s1, "What commands do you have?", ["MODULES: commands", "ANSWER: ok"]);
  var leaks = t1.sent.some(function (m) { return /ARTICLE/.test(JSON.stringify(m)); });
  A("after a typed Kiwix address takes over from the reader (not active), MODULES does not offer ARTICLE (C9: not active, nothing changes). Mend: SUITE_INDEX's signature " +
    "also holds Lantern.library.endpoint() (or the module adds and takes out its chatCommands entry as active() changes, so the count changes)",
    s1a && !s1.L.libraryReadOn.active() && !listsArticle(s1.L) && !leaks, { wasListedWhileActive: s1a, activeNow: s1.L.libraryReadOn.active(), listedNow: listsArticle(s1.L), modulesReplyHoldsARTICLE: leaks });
  var s2 = await boot(JS, { up: true });
  await openBooks(s2); listsArticle(s2.L);
  s2.K.up = false; await s2.L.library.detect(); await s2.L.library.detect(); await sleep(100);
  if (s2.L.libraryReadOn.active()) B("Kiwix answering with files open, then Kiwix gone: the reader answers (active) and the suite's list " + (listsArticle(s2.L) ? "offers" : "still does NOT offer") + " ARTICLE (the same stale cache)");
  else C("the Kiwix-gone case did not bring the reader in within two detect() calls here");

  // ============================================================ part 4: active, with the real fixtures
  console.log("== part 4: active");
  var p4 = await boot(JS, { up: false });
  await openBooks(p4);
  var L4 = p4.L, R4 = L4.libraryReadOn;
  A("active with two files open and no Kiwix", R4.active() && L4.library.endpoint() === EP, { active: R4.active(), ep: L4.library.endpoint() });
  var pos = ["What can you do?", "Tell me a joke", "How do you work?", "What is albedo?"].map(function (q) { var s = L4.CHAT.buildSystem(q).split("\n"); return [s.findIndex(function (l) { return /^To read on in an article/.test(l); }), s.indexOf("FUNCTIONS")]; });
  A("the instructions' line stands at the same place for every question, before the function list", pos.every(function (p) { return p[0] > 0 && p[0] === pos[0][0] && p[0] < p[1]; }), pos);
  var ice = await R4.run("Ice age", "What is an ice age?");
  A("real ZIM fixture: “ARTICLE: Ice age” opens “Ice age”, not “Ice Age” (both are in the climate file)", ice.sources[0] && ice.sources[0].path === "Ice_age", ice.sources[0] && ice.sources[0].path);
  var red = await R4.run("CO2", "q"), sec = await R4.run("Everest", "q");
  A("a redirect opens its target, and the source names the target's title with a link the view can open", red.sources[0] && red.sources[0].title === "Carbon dioxide" && /^lantern-library:\/content\/wikipedia_en_climate_change_mini_2024-06\//.test(red.sources[0].url) &&
    sec.sources[0] && sec.sources[0].book === BOOK2, [red.sources[0], sec.sources[0] && sec.sources[0].book]);
  var al = await R4.run("Albedo / snow", "q");
  A("a section by its first words, from the second-listed outline (“Albedo / snow” is Snow and ice)", al.sources[0] && al.sources[0].title === "Albedo / Snow and ice", al.sources[0] && al.sources[0].title);
  var lp = await turn(p4, "What is albedo?", ["ARTICLE: Albedo", "ARTICLE: Albedo", "ARTICLE: Albedo", "ARTICLE: Albedo", "ANSWER: reflectivity [1]"]);
  A("Chat's limit holds: the same ARTICLE four times makes four calls and runs the module once", lp.sent.length === 4 && lp.notes.filter(function (n) { return /ARTICLE/.test(n); }).length === 1, { calls: lp.sent.length, notes: lp.notes });
  C("that loop ends with the person shown “" + lp.rec.final + "” as the reply (Chat's own limit, as for READ and LESSON): Chat could ask once for the ANSWER line instead");
  var lt = await turn(p4, "How tall is Mount Everest?", ["LOOKUP: Mount Everest height", "ARTICLE: Mount Everest", "ANSWER: 8,849 m [1]\nQUOTE [1]: Its elevation of 8,849 metres was set in 2020 by the Chinese and Nepali authorities."]);
  var underSent = lt.sent[1] && /To read more of one of these articles[^\n]*\nQUESTION: How tall is Mount Everest\?$/.test(lt.sent[1][lt.sent[1].length - 1].content);
  A("after a LOOKUP the passages carry the line before the QUESTION, and the person's sources are the article the AI read, linked", underSent && lt.rec.sources && lt.rec.sources[0].title === "Mount Everest" && /^lantern-library:\/content\//.test(lt.rec.sources[0].url),
    { under: underSent, sources: lt.rec.sources && lt.rec.sources.map(function (s) { return [s.title, s.url]; }) });
  var pi = await turn(p4, "What was the last ice age?", ["ARTICLE: Ice age", "ANSWER: x [1]\nQUOTE [1]: x"]);
  // round2.md m9 change 12 (was a B record): Chat's note names what Lantern opened (its title, and section if any), not what the model wrote
  var pis = await turn(p4, "What makes albedo change?", ["ARTICLE: albedo / snow", "ANSWER: x [1]\nQUOTE [1]: x"]), alS = await R4.run("albedo / snow", "q"), alT = alS.sources[0] && alS.sources[0].title;
  var n12 = pi.notes.filter(function (n) { return /ARTICLE/.test(n); })[0] || "", n12s = pis.notes.filter(function (n) { return /ARTICLE/.test(n); })[0] || "";
  A("round2.md m9, 12: the note to the person names what Lantern opened (“Ice age” as opened; “albedo / snow” named as the article and section Lantern read)",
    ice.sources[0] && n12.indexOf("\u201c" + ice.sources[0].title + "\u201d") >= 0 && !!alT && /Albedo/.test(n12s) && /Snow and ice/.test(n12s) && n12s.indexOf("albedo / snow") < 0,
    { notes: [n12, n12s], opened: [ice.sources[0] && ice.sources[0].title, alT], turnSources: pi.rec.sources && pi.rec.sources.map(function (x) { return x.title; }) });
  console.log("\nseconds: " + Math.round((Date.now() - T0) / 1000));
  console.log(fails ? fails + " of " + checks + " checks FAILED (class A): READON REVIEW CHECKS FAILED" : "ALL READON REVIEW CHECKS PASS");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("the test itself broke: " + (e && e.stack || e)); console.log("READON REVIEW CHECKS FAILED"); process.exit(1); });
