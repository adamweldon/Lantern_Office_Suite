// library_readon.js -- acceptance test for order R11 (module LIBRARY_LOCAL_READON, 1.24.59, contract C9): Chat's
// model may read on in an article the library's own reader found: ARTICLE: <title> or ARTICLE: <title> / <section>
// (agent/orders/2026-12-15-reader/spec.md, C9). Written by a check-writer before any module code; it fails on the
// untouched 1.24.58 source with one plain line.
//
// The module runs ALONE in JSDOM: the test takes the text between "// MODULE: LIBRARY_LOCAL_READON - START" and
// "- END" out of the source and evaluates it in a window that has CORE's Lantern.el and Lantern.esc (copied out of the
// same source). It installs these fakes on window.Lantern BEFORE the module's text runs (assistLookup must be there
// then, to be wrapped; the others are read at call time and the test changes them between checks):
//   Lantern.assistLookup(question, query, opts) -> what the test chooses (the unwrapped lookup)
//   Lantern.library      = {endpoint() -> the test's address, prompt: LIBRARY_ENGINE's own LIB.prompt, copied out of the source}
//   Lantern.libraryLocal = {endpoint: "lantern-library:/", books() -> [{id, title, articleCount, language, archive}]}
//   Lantern.zimTitles    = {exact(archive, phrase) -> Promise<[{ns, path, title}]> (case-folded equal),
//                           suggest(archive, term, count) -> Promise<[{ns, path, title}]> (case-folded prefix; it
//                           IGNORES count and gives up to 7, so the module must keep 5)}
//   Lantern.libraryDoc   = {get(book, path) -> Promise<doc> (C7's shape), resolve}
//   Lantern.chatCommands = absent in one window (the module creates it), [READ's entry] in another;
//   Lantern.chatSystem   = absent in one window, [] in another.
//
// Decisions this test fixes where the contract was silent, or that change it (the lead copies them into spec.md):
//  A1 C9 is fixed to read the archive from the books: Lantern.libraryLocal.books() rows are {id, title, articleCount,
//     language, archive}; the module calls Lantern.zimTitles.exact(row.archive, title) book by book in that order.
//     The source row's book is row.id and bookTitle is row.title.
//  A2 The verb is read case-insensitively, as READ and LOOK read theirs (TEXT_READER_READ: /^[ \t*]*READ\s*:/im):
//     "Article: x" and "article: x" give "x". "ARTICLES:" is not the verb. Only a line that BEGINS with the verb
//     (after spaces or asterisks) counts, anywhere in the reply; what follows the colon is trimmed and otherwise kept as
//     written. Nothing after the colon, or only a placeholder in angle brackets ("<title>"), gives null.
//  A3 The section rule: the argument is split at its LAST " / " when the part before it is an exact title of an open
//     book (then the part after is the section); otherwise the whole argument is the title. ("Either / Or" is a title;
//     "Either / Or / Reception" is that title's section Reception.) This replaces "only if a section of that name
//     exists": a named section that is not there is said, with the names, which helps the model more than "no such
//     article".
//  A4 Section matching: case-folded exact name first; else the only section whose name begins with the given words
//     (word by word); none, or two or more, is said with the article's section names, and no section's text is sent.
//  A5 The Lantern.chatSystem entry returns a FALSY value ("" or nothing) when not active: ASSIST_CHAT pushes
//     String(t) for any truthy t, and an empty array is truthy (it would add an empty line to the instructions). When
//     active it returns one line (a string without a line break, or an array of exactly one such string).
//  A6 "ARTICLE:" in anything the module writes for the model (the instructions' line, the line under a lookup, every
//     prompt of run) is never followed by a word that begins with a capital, a digit or a quote: in words, never a
//     filled example. The fixed wording (the module's sentences, seen on articles whose every name is lower case)
//     holds no two capitalised words in a row.
//  A7 Every prompt of run ends with the line "QUESTION: " + the question. The outline's headings are the words
//     "Its sections:" and "It links to these articles:"; an article without sections or links has no such heading.
//  A8 sources is [{n: 1, title, book, bookTitle, path, url, text}] when an article was read (text: the passage sent,
//     non-empty, and in the prompt), with url = "lantern-library:/content/" + book + "/" + P, P = the path's segments
//     each encodeURIComponent-encoded, "/" kept.
//  A9 The line under a lookup goes in only when the lookup has a prompt string and at least one source.
// Usage: node tests/library_readon.js [source]   (or LANTERN_SRC=<an inner source>)
"use strict";
var fs = require("fs"), path = require("path"), jsdom = require("jsdom");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var SOURCE = fs.readFileSync(SRC, "utf8");
var NAME = "LIBRARY_LOCAL_READON";
function moduleText(name) {
  var a = SOURCE.indexOf("// MODULE: " + name + " - START"), b = SOURCE.indexOf("// MODULE: " + name + " - END");
  return a < 0 || b < a ? null : SOURCE.slice(a, b);
}
var MOD = moduleText(NAME);
if (!MOD) { console.log(NAME + " is missing from " + SRC + ": LIBRARY READON CHECKS FAILED"); process.exit(1); }
// round2.md m9: LIBRARY_LOCAL_READON_SAY (before LIBRARY_LOCAL_READON) holds the texts and the other forms of the line.
var SAYMOD = moduleText("LIBRARY_LOCAL_READON_SAY");
// round3.md n9: LIBRARY_LOCAL_READON_LINE (between SAY and READON) reads the line; loaded when the source has it.
var LINEMOD = moduleText("LIBRARY_LOCAL_READON_LINE") || "";
if (!SAYMOD) { console.log("LIBRARY_LOCAL_READON_SAY is missing from " + SRC + ": LIBRARY READON CHECKS FAILED"); process.exit(1); }
var CORE = (function () { var a = SOURCE.indexOf("Lantern.el = function"), b = SOURCE.indexOf("// download(name", a); return a < 0 || b < 0 ? "" : SOURCE.slice(a, b); })();
var LIBPROMPT = (function () {
  var a = SOURCE.indexOf("LIB.prompt = function"), b = SOURCE.indexOf("// morePrompt(question", a);
  if (a < 0 || b < 0) throw new Error("LIB.prompt not found in the source");
  return eval("(" + SOURCE.slice(a + "LIB.prompt = ".length, b).replace(/;\s*$/, "") + ")");
})();
var ES6 = /=>|\blet\s+[A-Za-z_$][\w$]*\s*[=;,]|\bconst\s+[A-Za-z_$][\w$]*\s*=|`|\basync\s+function|\bawait\s|\bclass\s+[A-Z]/;

var fails = 0, checks = 0, unhandled = [];
process.on("unhandledRejection", function (r) { unhandled.push(String((r && r.message) || r)); });
function ok(name, cond, info) {
  checks++;
  if (cond) console.log("ok   " + name);
  else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function within(p, ms) { return Promise.race([Promise.resolve(p).then(function (v) { return { v: v }; }, function (e) { return { threw: e }; }), sleep(ms).then(function () { return { hung: true }; })]); }
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
var rnd = (function (s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })(20261215);
function pick(a) { return a[Math.floor(rnd() * a.length)]; }

// ---------------------------------------------------------------- the articles
function sentences(prefix, n) { var out = []; for (var i = 1; i <= n; i++) out.push(prefix + " " + i + " tells one more plain thing about the subject at hand."); return out.join(" "); }
function art(book, p, title, lead, sections, links) { return { book: book, path: p, title: title, html: "<p>" + lead + "</p>", lead: lead, sections: sections || [], links: links || [] }; }
var B1 = "wikipedia_en_all_mini_2026-09", B2 = "wikipedia_en_other_2026-09";
var ART = {};   // book + "\n" + path -> doc
function put(d) { ART[d.book + "\n" + d.path] = d; return d; }
var LONG_LEAD = sentences("Lead sentence", 60), LONG_SECTION = sentences("Rock sentence", 90);
var LINKS50 = []; for (var i = 1; i <= 50; i++) LINKS50.push({ title: "Linked Page " + (i < 10 ? "0" : "") + i, path: "Linked_Page_" + i });
put(art(B1, "Mount_Everest", "Mount Everest", LONG_LEAD, [
  { level: 2, name: "Geology", text: LONG_SECTION }, { level: 2, name: "Climbing history", text: "Climbing history text one." },
  { level: 3, name: "Early attempts", text: "Early attempts text two." }, { level: 4, name: "Rock layers", text: "Rock layers text three." },
  { level: 2, name: "Climate", text: "Climate text four." }, { level: 2, name: "Climate change on the mountain", text: "Change text five." },
  { level: 2, name: "Climbing routes", text: "Climbing routes text six." }], LINKS50));
var SEC70 = []; for (i = 1; i <= 70; i++) SEC70.push({ level: i % 5 === 0 ? 4 : (i % 2 ? 2 : 3), name: "Chapter " + (i < 10 ? "0" : "") + i, text: "Text of chapter " + i + "." });
var SEC70_23 = SEC70.filter(function (s) { return s.level <= 3; }).map(function (s) { return s.name; });
put(art(B1, "Big_Outline", "Big Outline", "A big outline has many parts.", SEC70, []));
put(art(B1, "Either_/_Or", "Either / Or", "Either / Or is a book in two parts.", [{ level: 2, name: "Reception", text: "Reception text seven." }], []));
put(art(B1, "Plain_Note", "Plain Note", "A plain note has neither sections nor links.", [], []));
put(art(B1, "Café/Menu & prices", "Café menu", "A menu lists what a café sells.", [], []));
put(art(B1, "Shared_Title", "Shared Title", "The first book holds this one.", [], []));
put(art(B2, "Shared_Title", "Shared Title", "The second book holds this one too.", [], []));
put(art(B2, "Only_Second", "Only Second", "Only the second book holds this.", [], []));
["Kenya", "Fuji", "Etna", "Hood", "Rainier", "Elbrus"].forEach(function (n) { put(art(B1, "Mount_" + n, "Mount " + n, "Mount " + n + " is a mountain.", [], [])); });
put(art(B1, "Broken_Article", "Broken Article", "never read", [], []));
// forty more, made up, for the batch that checks no name comes from anywhere but the article read
var SYL = ["vor", "lak", "tes", "sin", "brun", "da", "ka", "le", "mo", "rath", "quel", "ith", "zan", "por", "el", "dun", "fa", "rie", "gol", "tam", "nis", "ber", "ul", "ven"];
function word() { var w = pick(SYL) + pick(SYL) + (rnd() < 0.5 ? pick(SYL) : ""); return w.charAt(0).toUpperCase() + w.slice(1); }
function name(n) { var a = []; for (var k = 0; k < n; k++) a.push(word()); return a.join(" "); }
var BATCH = [], usedTitles = {};
while (BATCH.length < 40) {
  var t = name(1 + Math.floor(rnd() * 3)); if (usedTitles[t.toLowerCase()]) continue; usedTitles[t.toLowerCase()] = 1;
  BATCH.push({ title: t, path: t.replace(/ /g, "_") });
}
BATCH.forEach(function (b, k) {
  var lead = [], secs = [], links = [], ns = Math.floor(rnd() * 9), nl = Math.floor(rnd() * 11);
  for (var s = 0; s < 3 + Math.floor(rnd() * 5); s++) lead.push(name(2) + " met " + name(2) + " near the " + word().toLowerCase() + " in " + (1800 + Math.floor(rnd() * 200)) + ".");
  var seenS = {};
  for (s = 0; s < ns; s++) { var sn = name(1 + Math.floor(rnd() * 2)); if (seenS[sn.toLowerCase()]) continue; seenS[sn.toLowerCase()] = 1; secs.push({ level: 2 + Math.floor(rnd() * 3), name: sn, text: name(2) + " wrote of " + name(2) + " here. It is a short section." }); }
  for (s = 0; s < nl; s++) { var o = BATCH[Math.floor(rnd() * BATCH.length)]; if (o !== b) links.push({ title: o.title, path: o.path }); }
  b.doc = put(art(B1, b.path, b.title, lead.join(" "), secs, links));
});
// the fixed wording: articles whose every name is lower case
put(art(B1, "zq", "zq", "", [], []));
put(art(B1, "zf", "zf", "zf is a thing. it has parts.", [{ level: 2, name: "zs one", text: "the first part. it is short." }, { level: 2, name: "zs two", text: "the second part." }, { level: 3, name: "zt", text: "a third part." }], [{ title: "zl", path: "zl" }, { title: "zm", path: "zm" }]));
put(art(B1, "zzbroken", "zzbroken", "", [], []));
var FIXEDSUGG = ["zza", "zzb"].map(function (x) { return put(art(B1, x, x, "", [], [])); });

function titlesOf(book) { return Object.keys(ART).filter(function (k) { return ART[k].book === book; }).map(function (k) { return ART[k]; }); }
var ARCH1 = { id: B1, tag: "archive 1" }, ARCH2 = { id: B2, tag: "archive 2" };
function arch(a) { return a === ARCH1 ? B1 : a === ARCH2 ? B2 : null; }
var BOOKS = [{ id: B1, title: "Wikipedia (English, mini)", articleCount: 6543210, language: "eng", archive: ARCH1 },
  { id: B2, title: "Another book", articleCount: 12, language: "eng", archive: ARCH2 }];

function page(o) {
  o = o || {};
  var vc = new jsdom.VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 300)); });
  var w = new jsdom.JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", virtualConsole: vc }).window;
  w.eval("window.Lantern = { version: \x22test\x22, apps: {}, order: [] }; var Lantern = window.Lantern;");
  w.eval(CORE);
  var L = w.Lantern, P = { w: w, errs: errs, endpoint: "lantern-library:/", books: BOOKS.slice(), prevCalls: [], prevAnswer: null, exact: [], suggest: [], gets: [] };
  if (o.commands) L.chatCommands = o.commands.slice();
  if (o.system) L.chatSystem = [];
  L.assistLookup = function (question, query, opts) { P.prevCalls.push({ self: this, args: [question, query, opts] }); return typeof P.prevAnswer === "function" ? P.prevAnswer() : P.prevAnswer; };
  P.prev = L.assistLookup;
  L.library = { endpoint: function () { return P.endpoint; }, prompt: LIBPROMPT, ready: function () { return true; } };
  L.libraryLocal = { endpoint: "lantern-library:/", books: function () { return P.books.slice(); }, answers: function () { return false; }, onChange: function () {} };
  L.zimTitles = {
    exact: function (a, phrase) { P.exact.push(phrase); var b = arch(a); return Promise.resolve(titlesOf(b).filter(function (d) { return d.title.toLowerCase() === String(phrase).toLowerCase(); }).map(function (d) { return { ns: "C", path: d.path, title: d.title }; })); },
    suggest: function (a, term, count) { P.suggest.push(term); var b = arch(a); return Promise.resolve(titlesOf(b).filter(function (d) { return d.title.toLowerCase().indexOf(String(term).toLowerCase()) === 0 && d.title.toLowerCase() !== String(term).toLowerCase(); }).slice(0, 7).map(function (d) { return { ns: "C", path: d.path, title: d.title }; })); },
    words: function () { return Promise.resolve([]); } };
  L.libraryDoc = { get: function (book, p) { P.gets.push([book, p]); if (p === "Broken_Article" || p === "zzbroken") return Promise.reject(new Error("library answered 404")); var d = ART[book + "\n" + p]; return d ? Promise.resolve(JSON.parse(JSON.stringify(d))) : Promise.reject(new Error("library answered 404")); },
    resolve: function () { return null; } };
  try { w.eval(SAYMOD); if (LINEMOD) w.eval(LINEMOD); } catch (e) { errs.push("LIBRARY_LOCAL_READON_SAY or _LINE threw at load: " + e.message); }   // round2.md m9: SAY before READON
  try { w.eval(MOD); } catch (e) { errs.push("module threw at load: " + e.message); }
  P.R = L.libraryReadOn;
  return P;
}
var READ_ENTRY = { id: "read", verb: "READ", usage: "READ: page <n>", desc: "read", test: function () { return null; }, run: function () { return Promise.resolve({}); } };
function lines(s) { return String(s).split("\n"); }
function lastLine(s) { var l = String(s).replace(/\s+$/, "").split("\n"); return l[l.length - 1]; }
// A6: what follows ARTICLE: is never a capital, a digit or a quote
function filled(s) { var m, re = /ARTICLE:[ \t]*(\S)/gi, out = []; while ((m = re.exec(String(s)))) if (/[A-Z0-9\x22\x27“‘]/.test(m[1])) out.push(String(s).slice(m.index, m.index + 40)); return out; }
var PHRASE = /\b[A-Z][a-z][\w\x27’-]*(?: [A-Z][a-z][\w\x27’-]*)+/g;
var EXAMPLES = ["Mount Everest", "Kenya", "Malaria", "Insulin", "Silver", "Paris", "Albert Einstein", "World War", "Geology", "Climbing history", "Linked Page"];

(async function main() {
  // ---- 0. there, registered, not a stub
  var A = page({ system: true, commands: [READ_ENTRY] });
  var R = A.R;
  if (!R || typeof R.active !== "function") { console.log(NAME + " does not set Lantern.libraryReadOn: LIBRARY READON CHECKS FAILED"); process.exit(1); }
  if (R.active() !== true) { console.log(NAME + " is still a stub (active() is not true with books open and the reader's address in use): LIBRARY READON CHECKS FAILED"); process.exit(1); }
  ok("0a. Lantern.libraryReadOn has active, command, outlineText and run", typeof R.run === "function" && typeof R.outlineText === "function" && !!R.command);
  var C = R.command, cmds = A.w.Lantern.chatCommands;
  ok("0b. one chatCommands entry is added after READ's: {id, verb \x22ARTICLE\x22, usage, desc, test, run}, and it is Lantern.libraryReadOn.command",
    Array.isArray(cmds) && cmds.length === 2 && cmds[0] === READ_ENTRY && cmds[1] === C && typeof C.id === "string" && C.id && C.verb === "ARTICLE" &&
    typeof C.usage === "string" && C.usage && typeof C.desc === "string" && C.desc && typeof C.test === "function" && typeof C.run === "function", cmds && cmds.map(function (c) { return c.verb; }));
  var A0 = page({});
  ok("0c. with no chatCommands or chatSystem yet, the module makes them: one entry each", Array.isArray(A0.w.Lantern.chatCommands) && A0.w.Lantern.chatCommands.length === 1 && A0.w.Lantern.chatCommands[0] === A0.R.command &&
    Array.isArray(A0.w.Lantern.chatSystem) && A0.w.Lantern.chatSystem.length === 1 && typeof A0.w.Lantern.chatSystem[0] === "function");
  var SYS = A.w.Lantern.chatSystem;
  ok("0d. one Lantern.chatSystem entry, a function", SYS.length === 1 && typeof SYS[0] === "function", SYS.length);
  ok("0e. the module's text is ASCII only (escapes for anything else) and has no arrow function, let, const or template literal",
    !/[^\x00-\x7e]/.test(MOD) && !ES6.test(MOD.replace(/\/\/[^\n]*/g, "")), (MOD.match(/[^\x00-\x7e]/) || MOD.replace(/\/\/[^\n]*/g, "").match(ES6) || [""])[0]);
  ok("0f. under 10,000 characters", MOD.length < 10000, MOD.length);
  // round2.md (head): the new sibling LIBRARY_LOCAL_READON_SAY is held to the same: ASCII, ES5, under 10,000 characters
  ok("0e2. LIBRARY_LOCAL_READON_SAY is ASCII only and has no arrow function, let, const or template literal",
    !/[^\x00-\x7e]/.test(SAYMOD) && !ES6.test(SAYMOD.replace(/\/\/[^\n]*/g, "")), (SAYMOD.match(/[^\x00-\x7e]/) || SAYMOD.replace(/\/\/[^\n]*/g, "").match(ES6) || [""])[0]);
  ok("0f2. LIBRARY_LOCAL_READON_SAY under 10,000 characters", SAYMOD.length < 10000, SAYMOD.length);
  ok("0f3. LIBRARY_LOCAL_READON_LINE (round3.md n9) under 10,000 characters, ASCII only, ES5", LINEMOD.length < 10000 && !/[^\x00-\x7e]/.test(LINEMOD) && !ES6.test(LINEMOD.replace(/\/\/[^\n]*/g, "")), LINEMOD.length);
  ok("0g. outlineText(doc, max) gives a string", typeof R.outlineText(ART[B1 + "\nMount_Everest"], 2000) === "string");

  // ---- 1. active()
  A.books = []; var a1 = R.active();
  A.books = BOOKS.slice(); A.endpoint = "http://127.0.0.1:8081/"; var a2 = R.active();
  A.endpoint = "lantern-library:/"; var a3 = R.active();
  var L = A.w.Lantern, keepLocal = L.libraryLocal, keepLib = L.library, a4, a5;
  delete L.libraryLocal; try { a4 = R.active(); } catch (e) { a4 = "threw " + e.message; } L.libraryLocal = keepLocal;
  delete L.library; try { a5 = R.active(); } catch (e) { a5 = "threw " + e.message; } L.library = keepLib;
  ok("1. active(): false with no book open, false when the library's address is the Kiwix server's, true with books and the reader's address, false (not a throw) with either module absent",
    a1 === false && a2 === false && a3 === true && a4 === false && a5 === false, [a1, a2, a3, a4, a5]);

  // ---- 2. not active: nothing changes
  var QS = []; for (i = 0; i < 30; i++) QS.push(["What is the height of", "Who discovered", "Explain in detail how", "When did", "Tell me about"][i % 5] + " thing number " + i + "?");
  var REPLIES = ["ARTICLE: Kenya", "ARTICLE: Mount Everest / Geology", "  ARTICLE: Kenya", "I will read on.\nARTICLE: Kenya", "article: Kenya"];
  var bad2 = [];
  [["no books", function () { A.books = []; A.endpoint = "lantern-library:/"; }], ["the Kiwix server", function () { A.books = BOOKS.slice(); A.endpoint = "http://127.0.0.1:8081/"; }]].forEach(function (c) {
    c[1]();
    REPLIES.forEach(function (r) { var t; try { t = C.test(r); } catch (e) { t = "threw " + e.message; } if (t !== null) bad2.push(c[0] + ": test(" + JSON.stringify(r) + ") gave " + JSON.stringify(t)); });
    QS.forEach(function (q) { var t; try { t = SYS[0](q); } catch (e) { t = "threw"; } if (t) bad2.push(c[0] + ": chatSystem gave " + JSON.stringify(t)); });
  });
  ok("2a. not active: test() is null for every ARTICLE line, and the chatSystem entry gives nothing (a falsy value: an empty array would add an empty line)", !bad2.length, bad2.slice(0, 5));
  function lk(q, prompt, n, extra) {
    var srcs = []; for (var k = 1; k <= (n === undefined ? 2 : n); k++) srcs.push({ n: k, title: "Passage title " + k, book: B1, bookTitle: "Wikipedia (English, mini)", path: "P_" + k, url: "lantern-library:/content/" + B1 + "/P_" + k, text: "Passage text " + k + "." });
    var r = { query: "words", sources: srcs, detail: false, book: "", more: [], morePrompt: "" };
    if (prompt !== false) r.prompt = prompt === undefined ? LIBPROMPT(q, srcs, "words", false) : prompt;
    for (var f in (extra || {})) r[f] = extra[f];
    return r;
  }
  var CASES = [];
  for (i = 0; i < 20; i++) {
    (function (i) {
      var q = QS[i];
      var kinds = [
        function () { return null; }, function () { return undefined; }, function () { return lk(q, false); }, function () { return lk(q, undefined, 0); },
        function () { return lk(q); }, function () { var s = lk(q); s.prompt = LIBPROMPT(q, s.sources, "words", true); s.detail = true; return s; },
        function () { return lk(q, "LIBRARY: a passage\n\n[1] x\ny\n\nAnswer it.\n\nQUESTION: " + q); }, function () { return lk(q, "no question line here"); },
        function () { return "REJECT"; }, function () { return lk(q, LIBPROMPT(q, [{ n: 1, title: "T", text: "x" }], "", false) + "\n"); }
      ];
      CASES.push({ q: q, make: kinds[i % kinds.length] });
    })(i);
  }
  async function viaPrev(make, q, wrapped, P) {
    var v = make();
    P.prevAnswer = v === "REJECT" ? function () { return Promise.reject(P.err = new Error("lookup failed " + q)); } : function () { return Promise.resolve(v === undefined ? undefined : JSON.parse(JSON.stringify(v === null ? null : v))); };
    var fn = wrapped ? P.w.Lantern.assistLookup : P.prev;
    var out; try { out = await within(fn.call(P.w.Lantern, q, "words", { detail: false }), 2000); } catch (e) { out = { syncThrew: e }; }
    if (out.threw) out.threw = out.threw === P.err ? "the same error" : String(out.threw && out.threw.message || out.threw);
    return out;
  }
  ok("2b. the lookup is wrapped (Lantern.assistLookup is no longer the test's own function)", A.w.Lantern.assistLookup !== A.prev);
  var bad2c = [];
  for (var mode of [["no books", [], "lantern-library:/"], ["the Kiwix server", BOOKS.slice(), "http://127.0.0.1:8081/"]]) {
    A.books = mode[1]; A.endpoint = mode[2];
    for (var c = 0; c < CASES.length; c++) {
      var u = await viaPrev(CASES[c].make, CASES[c].q, false, A), wr = await viaPrev(CASES[c].make, CASES[c].q, true, A);
      if (!same(u, wr) || (u.v && wr.v && u.v.prompt !== wr.v.prompt)) bad2c.push({ mode: mode[0], k: c, unwrapped: JSON.stringify(u).slice(0, 120), wrapped: JSON.stringify(wr).slice(0, 120) });
    }
  }
  A.prevCalls.length = 0; A.prevAnswer = function () { return Promise.resolve(null); };
  var ctxObj = { me: 1 }; await A.w.Lantern.assistLookup.call(ctxObj, "q?", "the words", { detail: true });
  ok("2c. not active: the wrapped lookup gives exactly what the unwrapped one gave, for 20 results (null, no prompt, no sources, a detail prompt, no QUESTION line, a rejection) with no book and with the Kiwix server", !bad2c.length, bad2c.slice(0, 3));
  ok("2d. its arguments and this are passed on as given", A.prevCalls.length === 1 && A.prevCalls[0].self === ctxObj && same(A.prevCalls[0].args, ["q?", "the words", { detail: true }]), A.prevCalls.length);

  // ---- 3. active: the instructions' line and the line under a lookup
  A.books = BOOKS.slice(); A.endpoint = "lantern-library:/";
  var outs = QS.map(function (q) { var t; try { t = SYS[0](q); } catch (e) { t = "threw " + e.message; } return Array.isArray(t) && t.length === 1 ? t[0] : t; });
  var line = outs[0], ALLNAMES = Object.keys(ART).map(function (k) { return ART[k].title; }).concat([].concat.apply([], Object.keys(ART).map(function (k) { return ART[k].sections.map(function (s) { return s.name; }).concat(ART[k].links.map(function (l) { return l.title; })); })));
  ok("3a. active: the chatSystem entry gives one line under 160 characters with \x22ARTICLE:\x22, the same for 30 questions",
    typeof line === "string" && line.length > 10 && line.length < 160 && line.indexOf("\n") < 0 && /ARTICLE:/.test(line) && outs.every(function (x) { return x === line; }), outs.slice(0, 2));
  ok("3b. ... with no title or section name in it (none of the table's, no example) and ARTICLE: never followed by a filled-in name",
    typeof line === "string" && !filled(line).length && !EXAMPLES.concat(ALLNAMES.filter(function (n) { return n.length > 3 && /[A-Z]/.test(n); })).some(function (n) { return line.indexOf(n) >= 0; }), line);
  var bad3 = [], under = null;
  for (c = 0; c < CASES.length; c++) {
    var before = CASES[c].make(); if (before === "REJECT") continue;
    var w1 = await viaPrev(CASES[c].make, CASES[c].q, true, A), v = w1.v;
    var found = before && before.sources && before.sources.length && typeof before.prompt === "string";
    if (!found) { if (!same(w1, { v: before === undefined ? undefined : before })) bad3.push({ k: c, why: "changed a lookup that found nothing", got: JSON.stringify(w1).slice(0, 160) }); continue; }
    var ol = lines(before.prompt), nl = lines(v && v.prompt);
    if (nl.length !== ol.length + 1) { bad3.push({ k: c, why: "not exactly one line added", added: nl.length - ol.length }); continue; }
    var at = -1; for (var x = 0; x < nl.length; x++) if (nl[x] !== ol[x]) { at = x; break; } if (at < 0) at = ol.length;
    var rest = ol.slice(at), restOk = rest.every(function (s, ix) { return s === "" || (ix === rest.length - 1 || rest.slice(ix + 1).every(function (z) { return z === ""; })) && /^QUESTION: /.test(s); });
    var hasQ = ol.some(function (s) { return /^QUESTION: /.test(s); });
    if (!same(nl.slice(0, at).concat(nl.slice(at + 1)), ol)) bad3.push({ k: c, why: "the rest of the prompt changed" });
    else if (!restOk || (hasQ && !rest.some(function (s) { return /^QUESTION: /.test(s); }))) bad3.push({ k: c, why: "the line is not just before the QUESTION line (or at the end)", after: rest });
    under = under || nl[at];
    if (!/ARTICLE:/.test(nl[at]) || filled(nl[at]).length || nl[at].length > 240) bad3.push({ k: c, why: "the added line", line: nl[at] });
    var restFields = {}, f; for (f in v) if (f !== "prompt") restFields[f] = v[f];
    var beforeFields = {}; for (f in before) if (f !== "prompt") beforeFields[f] = before[f];
    if (!same(restFields, beforeFields)) bad3.push({ k: c, why: "other fields changed" });
  }
  ok("3c. active: a lookup that found passages gains exactly one line (with ARTICLE:, in words) just before its QUESTION line, else at its end; everything else as it was", !bad3.length && !!under, bad3.slice(0, 3));
  var cached = lk("Same question?"), r3 = [];
  A.prevAnswer = function () { return Promise.resolve(cached); };
  for (x = 0; x < 3; x++) { var g3 = await within(A.w.Lantern.assistLookup("Same question?", "words", {}), 2000); r3.push(g3.v ? lines(g3.v.prompt).filter(function (s) { return s === under; }).length : -1); }
  var already = lk("Again?"); already.prompt = already.prompt.replace(/\nQUESTION: /, "\n" + under + "\nQUESTION: ");
  A.prevAnswer = function () { return Promise.resolve(JSON.parse(JSON.stringify(already))); };
  var g3b = await within(A.w.Lantern.assistLookup("Again?", "words", {}), 2000);
  ok("3d. the line goes in once, however many times the wrapper runs over the same result or one that has it already",
    same(r3, [1, 1, 1]) && g3b.v && lines(g3b.v.prompt).filter(function (s) { return s === under; }).length === 1 && g3b.v.prompt === already.prompt, { r3: r3 });

  // ---- 4. test(reply), active
  var T = [
    ["ARTICLE: Mount Everest", "Mount Everest"], ["ARTICLE: Mount Everest / Geology", "Mount Everest / Geology"], ["   ARTICLE: Kenya", "Kenya"],
    ["I need more of the article.\nARTICLE: Kenya\nThen I can answer.", "Kenya"], ["ARTICLE:  O\x27Brien & Sons (1952)", "O\x27Brien & Sons (1952)"],
    ["ARTICLE: Kenya   ", "Kenya"], ["ARTICLE: AC/DC", "AC/DC"], ["ARTICLE: Either / Or / Reception", "Either / Or / Reception"],
    ["Article: Kenya", "Kenya"], ["article: Kenya", "Kenya"], ["* ARTICLE: Kenya", "Kenya"],
    ["ARTICLES: Kenya", null], ["Use the ARTICLE: line to read more.", null], ["The ARTICLE: Kenya would help.", null], ["ARTICLE:", null], ["ARTICLE:   ", null],
    ["ARTICLE: <title>", null], ["ANSWER: Nairobi [1]", null], ["", null]
  ];
  var bad4 = T.map(function (t) { var g; try { g = C.test(t[0]); } catch (e) { g = "threw " + e.message; } if (g === undefined) g = null; return g === t[1] ? null : { reply: t[0], want: t[1], got: g }; }).filter(Boolean);
  ok("4. active: test() reads the ARTICLE line as written (spaces around it taken off, the verb in any case, anywhere in the reply) and nothing else", !bad4.length, bad4);

  // ---- 5. run, found
  var Q = "How high is it?";
  async function run(arg, q, P) { P = P || A; var r = await within(P.R.run(arg, q || Q), 3000); return r.v || { prompt: "", threw: r.threw ? String(r.threw.message || r.threw) : undefined, hung: r.hung }; }
  function cutAt(text, max) { var best = -1; for (var k = 0; k < text.length && k < max; k++) if (/[.!?]/.test(text[k]) && (k + 1 === text.length || text[k + 1] === " ")) best = k; return text.slice(0, best + 1); }
  var r5 = await run("Mount Everest"), p5 = r5.prompt || "";
  var lead5 = cutAt(LONG_LEAD, 1200), names5 = ["Geology", "Climbing history", "Early attempts", "Climate", "Climate change on the mountain", "Climbing routes"];
  var si = p5.indexOf("Its sections:"), li = p5.indexOf("It links to these articles:");
  ok("5a. found, no section: the title, and the lead cut at the last sentence end within 1,200 characters",
    p5.indexOf("Mount Everest") >= 0 && lead5.length > 1000 && p5.indexOf(lead5) >= 0 && p5.indexOf(LONG_LEAD.slice(0, lead5.length + 12)) < 0, { len: p5.length, start: p5.slice(0, 200) });
  var order5 = true, pos = si; names5.forEach(function (n) { var k = p5.indexOf(n, pos + 1); if (k < 0) order5 = false; else pos = k; });
  ok("5b. \x22Its sections:\x22 then the level 2 and 3 names in order (not level 4)", si >= 0 && order5 && p5.indexOf("Rock layers") < 0, { si: si, has4: p5.indexOf("Rock layers") >= 0 });
  // round2.md m9 change 9: links are listed by their TARGET's title (the whole path, "_" as spaces), not by the link's words
  function tgt(l) { return l.path.replace(/_/g, " "); }
  function at5(t, from) { var m = new RegExp("(^|[^\\w])" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\w])").exec(p5.slice(from)); return m ? from + m.index + m[1].length : -1; }
  var order5c = true; pos = li; LINKS50.slice(0, 30).forEach(function (l) { var k = at5(tgt(l), pos + 1); if (k < 0) order5c = false; else pos = k; });
  ok("5c. \x22It links to these articles:\x22 then the first 30 links by their target's title, in order, no more, and not by the link's words", li >= 0 && order5c &&
    LINKS50.slice(30).every(function (l) { return at5(tgt(l), 0) < 0; }) && LINKS50.every(function (l) { return l.title === tgt(l) || p5.indexOf(l.title) < 0; }), { li: li, order: order5c, tail: p5.slice(li, li + 200) });
  ok("5d. a line saying how to go on, with ARTICLE: in words, and the question as the last line", /ARTICLE:/.test(p5) && !filled(p5).length && lastLine(p5) === "QUESTION: " + Q, { filled: filled(p5), last: lastLine(p5) });
  var s5 = (r5.sources || [])[0] || {};
  ok("5e. sources: one row {n: 1, title, book, bookTitle, path, url, text} with the reader's link", r5.sources && r5.sources.length === 1 && s5.n === 1 && s5.title === "Mount Everest" && s5.book === B1 &&
    s5.bookTitle === "Wikipedia (English, mini)" && s5.path === "Mount_Everest" && s5.url === "lantern-library:/content/" + B1 + "/Mount_Everest" &&
    typeof s5.text === "string" && s5.text.length > 20 && p5.indexOf(s5.text.slice(0, 60)) >= 0, s5);
  var r5f = await run("Big Outline"), p5f = r5f.prompt || "";
  ok("5f. an article of 70 sections: the first 40 of levels 2 and 3, in order, and no more",
    SEC70_23.slice(0, 40).every(function (n) { return new RegExp("\\b" + n + "\\b").test(p5f); }) && SEC70_23.slice(40).every(function (n) { return !new RegExp("\\b" + n + "\\b").test(p5f); }) &&
    SEC70.filter(function (s) { return s.level === 4; }).every(function (s) { return !new RegExp("\\b" + s.name + "\\b").test(p5f); }), { shown: SEC70.filter(function (s) { return new RegExp("\\b" + s.name + "\\b").test(p5f); }).length });
  var r5g = await run("Plain Note"), p5g = r5g.prompt || "";
  ok("5g. an article without sections or links: no empty heading", p5g.indexOf("A plain note has neither sections nor links.") >= 0 && p5g.indexOf("Its sections:") < 0 && p5g.indexOf("It links to these articles:") < 0 && lastLine(p5g) === "QUESTION: " + Q, p5g.slice(0, 300));
  var r5h = await run("Café menu"), s5h = (r5h.sources || [])[0] || {};
  ok("5h. the source's url encodes each part of the path (an accent, a space, an ampersand; the slash kept)", s5h.url === "lantern-library:/content/" + B1 + "/Caf%C3%A9/Menu%20%26%20prices" && s5h.path === "Café/Menu & prices", s5h.url);
  var r5i = await run("mount everest");
  ok("5i. the title is found whatever its case (zimTitles.exact is asked)", (r5i.prompt || "").indexOf(lead5) >= 0, (r5i.prompt || "").slice(0, 120));
  var r5j = await run("Shared Title"), r5k = await run("Only Second");
  ok("5j. the first open book that has the title, in the books' order", ((r5j.sources || [])[0] || {}).book === B1 && (r5j.prompt || "").indexOf("The first book holds this one.") >= 0 &&
    ((r5k.sources || [])[0] || {}).book === B2 && ((r5k.sources || [])[0] || {}).bookTitle === "Another book", [r5j.sources, r5k.sources]);
  var viaCmd = await within(C.run("Plain Note", Q, { msgs: [], sources: null, status: function () {} }), 3000);
  ok("5k. command.run(arg, question, ctx) gives the same", !!viaCmd.v && viaCmd.v.prompt === p5g, viaCmd.v && viaCmd.v.prompt && viaCmd.v.prompt.slice(0, 100));

  // ---- 6. run, a section
  var r6 = await run("Mount Everest / geology"), p6 = r6.prompt || "", cut6 = cutAt(LONG_SECTION, 2400);
  ok("6a. a section, its name in any case: its text cut at the last sentence end within 2,400 characters, the question last",
    cut6.length > 2200 && p6.indexOf(cut6) >= 0 && p6.indexOf(LONG_SECTION.slice(0, cut6.length + 12)) < 0 && lastLine(p6) === "QUESTION: " + Q && /ARTICLE:/.test(p6) && !filled(p6).length, { len: p6.length });
  var r6b = await run("Mount Everest / Early"), r6c = await run("Mount Everest / Climate"), r6d = await run("Mount Everest / Climbing"), r6e = await run("Mount Everest / Volcanoes");
  ok("6b. the only section that begins with the words given", (r6b.prompt || "").indexOf("Early attempts text two.") >= 0, (r6b.prompt || "").slice(0, 200));
  ok("6c. an exact name first, though another begins with it", (r6c.prompt || "").indexOf("Climate text four.") >= 0 && (r6c.prompt || "").indexOf("Change text five.") < 0);
  ok("6d. two sections begin with the words: said, with the names, and neither text sent", (r6d.prompt || "").indexOf("Climbing history") >= 0 && (r6d.prompt || "").indexOf("Climbing routes") >= 0 &&
    (r6d.prompt || "").indexOf("Climbing history text one.") < 0 && (r6d.prompt || "").indexOf("Climbing routes text six.") < 0 && lastLine(r6d.prompt) === "QUESTION: " + Q, (r6d.prompt || "").slice(0, 300));
  ok("6e. no such section: said, with the names, and no section's text", names5.every(function (n) { return (r6e.prompt || "").indexOf(n) >= 0; }) && (r6e.prompt || "").indexOf("text four.") < 0 && (r6e.prompt || "").indexOf("Rock sentence") < 0 && lastLine(r6e.prompt) === "QUESTION: " + Q, (r6e.prompt || "").slice(0, 300));
  var r6f = await run("Either / Or"), r6g = await run("Either / Or / Reception");
  ok("6f. a title holding \x22 / \x22 is a title (\x22Either / Or\x22); its section after the last \x22 / \x22 (\x22Either / Or / Reception\x22)",
    (r6f.prompt || "").indexOf("Either / Or is a book in two parts.") >= 0 && (r6f.prompt || "").indexOf("Its sections:") >= 0 && (r6g.prompt || "").indexOf("Reception text seven.") >= 0, [(r6f.prompt || "").slice(0, 120), (r6g.prompt || "").slice(0, 120)]);

  // ---- 7. not found, not read
  var r7 = await run("Mount"), p7 = r7.prompt || "", sugg = ["Mount Everest", "Mount Kenya", "Mount Fuji", "Mount Etna", "Mount Hood", "Mount Rainier", "Mount Elbrus"];
  var shown7 = sugg.filter(function (t) { return p7.indexOf(t) >= 0; });
  ok("7a. a title not found: up to 5 titles that begin with those words (Lantern.zimTitles.suggest), the question last", shown7.length === 5 && A.suggest.indexOf("Mount") >= 0 && lastLine(p7) === "QUESTION: " + Q && !filled(p7).length && (r7.sources || []).length === 0, { shown: shown7, p: p7.slice(0, 300) });
  var r7b = await run("Qwzx Vbnm"), p7b = r7b.prompt || "";
  ok("7b. none found and none suggested: a plain sentence, the question last", p7b.length > 20 && p7b.length < 600 && lastLine(p7b) === "QUESTION: " + Q && (r7b.sources || []).length === 0, p7b);
  var r7c = await run("Broken Article"), p7c = r7c.prompt || "";
  ok("7c. an article that cannot be read: a plain prompt that says so, the question last, nothing thrown", !r7c.threw && !r7c.hung && p7c.length > 20 && lastLine(p7c) === "QUESTION: " + Q && (r7c.sources || []).length === 0, r7c);

  // ---- 8. nothing but the article read: the fixed wording, then forty made-up articles
  var Z = "what is it?", fixed = [];
  for (var za of ["zq", "zf", "zf / zs one", "zf / zs", "zf / nothing here", "zz", "qqqq", "zzbroken"]) fixed.push((await run(za, Z)).prompt || "");
  var fixedPhrases = [].concat.apply([], fixed.map(function (s) { return s.match(PHRASE) || []; }));
  ok("8a. the fixed wording (seen on articles named in lower case) has no two capitalised words in a row, and ARTICLE: is never filled in", !fixedPhrases.length && fixed.every(function (s) { return !filled(s).length; }), { phrases: fixedPhrases.slice(0, 6), filled: [].concat.apply([], fixed.map(filled)).slice(0, 3) });
  var fixedWords = {}; fixed.join(" ").split(/[^A-Za-z\x27]+/).forEach(function (wd) { if (/^[A-Z][a-z]/.test(wd)) fixedWords[wd] = 1; });
  var bad8 = [], nPrompts = 0, nPhr = 0;
  function allowed(doc, extra) { var s = [doc ? [doc.title, doc.lead].concat(doc.sections.map(function (x) { return x.name + " " + x.text; }), doc.links.map(function (l) { return l.title; })).join("\n") : ""].concat(extra || []); return s.join("\n"); }
  function check(prompt, corpus, label) {
    nPrompts++;
    (prompt.match(PHRASE) || []).forEach(function (ph) {
      nPhr++;
      var ws = ph.split(" ");
      while (ws.length > 1 && corpus.indexOf(ws.join(" ")) < 0 && fixedWords[ws[0]]) ws.shift();
      while (ws.length > 1 && corpus.indexOf(ws.join(" ")) < 0 && fixedWords[ws[ws.length - 1]]) ws.pop();
      if (corpus.indexOf(ws.join(" ")) < 0 && !(ws.length === 1 && fixedWords[ws[0]])) bad8.push({ at: label, phrase: ph });
    });
    if (filled(prompt).length) bad8.push({ at: label, filled: filled(prompt) });
  }
  for (var bk = 0; bk < BATCH.length; bk++) {
    var b8 = BATCH[bk], q8 = "Tell me about the subject " + bk + "?";
    check((await run(b8.title, q8)).prompt || "", allowed(b8.doc, [q8]), b8.title);
    if (b8.doc.sections.length) check((await run(b8.title + " / " + b8.doc.sections[bk % b8.doc.sections.length].name, q8)).prompt || "", allowed(b8.doc, [q8]), b8.title + " / section");
    var first = b8.title.split(" ")[0];
    if (b8.title.indexOf(" ") > 0 && !BATCH.some(function (o) { return o.title.toLowerCase() === first.toLowerCase(); })) {
      var sg = BATCH.filter(function (o) { return o.title.toLowerCase().indexOf(first.toLowerCase()) === 0; }).map(function (o) { return o.title; });
      check((await run(first, q8)).prompt || "", allowed(null, [q8].concat(sg)), first + " (suggestions)");
    }
  }
  ok("8b. " + BATCH.length + " made-up articles: every capitalised name in every prompt comes from the article read, its suggestions or the question (" + nPrompts + " prompts, " + nPhr + " names)", !bad8.length && nPrompts >= 60, bad8.slice(0, 5));

  ok("9. no error was thrown in the pages", !A.errs.length && !A0.errs.length, A.errs.concat(A0.errs).slice(0, 4));
  await sleep(30);
  ok("10. no promise was left rejected and unhandled", !unhandled.length, unhandled.slice(0, 4));
  console.log(checks + " checks, " + fails + " failed");
  console.log(fails ? "LIBRARY READON CHECKS FAILED: " + fails : "ALL LIBRARY READON CHECKS PASS");
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("FAIL the test itself threw: " + (e && e.stack || e)); console.log("LIBRARY READON CHECKS FAILED: 1"); process.exit(1); });
