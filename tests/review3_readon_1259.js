// review3_readon_1259.js -- third review of the ARTICLE: line (round3.md n9, R1 to R7), by a reviewer who did not
// write the reader. Loads LIBRARY_LOCAL_READON_SAY, _LINE and LIBRARY_LOCAL_READON out of the source (argv[2], env
// LANTERN_SRC, or src/lantern.inner.html) into a bare vm window with fakes of libraryLocal.books(), zimTitles.exact/
// suggest and libraryDoc.get, built from tests/fixtures/review3_readon_1259/cases.json (two books, 1,520 titles, docs
// with sections). Every case's expectation was written before the reader was run:
//   o: the only thing it may open (opening nothing is "not understood", counted, not failed);
//   a: the things it may open; n: it must open nothing; f: free (only what it says is checked).
// FAILING: a WRONG opening; a NON-USE that opened something; an UNTRUE sentence (says no article / no section / a
// name that is not so); a STATE case (a title seen in an earlier question changes whether a later line is read);
// and R7 (a reply read in over 2 s, or more than 600 exact() calls at 5 ms each).
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var SOURCE = fs.readFileSync(SRC, "utf8");
var FIX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review3_readon_1259", "cases.json"), "utf8"));
function mod(name) { var a = SOURCE.indexOf("// MODULE: " + name + " - START"), b = SOURCE.indexOf("// MODULE: " + name + " - END"); return a < 0 || b < a ? null : SOURCE.slice(a, b); }
var MODS = ["LIBRARY_LOCAL_READON_SAY", "LIBRARY_LOCAL_READON_LINE", "LIBRARY_LOCAL_READON"].map(function (n) { var t = mod(n); if (!t) { console.log(n + " missing: READON REVIEW 3 CHECKS FAILED"); process.exit(1); } return t; });
function fold(s) { return String(s).replace(/_/g, " ").replace(/\s+/g, " ").trim().toLowerCase(); }
var BYB = {}, ALL = [];
FIX.books.forEach(function (b) { BYB[b.id] = b; b.titles.forEach(function (x) { ALL.push({ book: b.id, title: x[0], path: x[1] }); }); });
function isTitle(s) { var f = fold(s); return ALL.some(function (x) { return fold(x.title) === f; }); }
function docOf(book, p) { var d = FIX.docs[book + "|" + p], t = (ALL.filter(function (x) { return x.book === book && x.path === p; })[0] || {}).title || p.replace(/_/g, " ");
  d = d || { lead: "Lead of " + p + ".", sections: [], links: [] }; return { title: t, path: p, lead: d.lead, sections: d.sections, links: d.links }; }
function load(delay, counter) {
  var ctx = vm.createContext({ console: console }); ctx.window = ctx;
  function later(v) { return delay ? new Promise(function (r) { setTimeout(function () { r(v); }, delay); }) : Promise.resolve(v); }
  ctx.Lantern = {
    library: { endpoint: function () { return "lantern-library:/"; } },
    libraryLocal: { endpoint: "lantern-library:/", books: function () { return FIX.books.map(function (b) { return { id: b.id, title: b.title, archive: b.archive, articleCount: b.titles.length }; }); } },
    zimTitles: {
      exact: function (arc, ph) { counter.exact++; var b = FIX.books.filter(function (x) { return x.archive === arc; })[0], f = fold(String(ph).replace(/_/g, "\u0001"));
        return later(b.titles.filter(function (x) { return x[0].toLowerCase().replace(/\s+/g, " ").trim() === String(ph).toLowerCase().replace(/\s+/g, " ").trim(); }).map(function (x) { return { ns: "A", path: x[1], title: x[0] }; })); },
      suggest: function (arc, term) { var b = FIX.books.filter(function (x) { return x.archive === arc; })[0], f = String(term).toLowerCase();
        return later(b.titles.filter(function (x) { return x[0].toLowerCase().indexOf(f) === 0; }).slice(0, 7).map(function (x) { return { ns: "A", path: x[1], title: x[0] }; })); }
    },
    libraryDoc: { get: function (book, p) { return later(docOf(book, p)); } }
  };
  MODS.forEach(function (m) { vm.runInContext(m, ctx); });
  return ctx.Lantern;
}
function go(L, reply, q) {
  var a = L.libraryReadOn.command.test(reply);
  if (a == null) return Promise.resolve({ use: false });
  return L.libraryReadOn.run(a, q).then(function (r) {
    var s = r.sources && r.sources[0], key = null;
    if (s) { var m = /^Text of ([\s\S]*)\.$/.exec(s.text); key = s.book + "|" + s.path + (/ \/ /.test(s.title) && m && s.title.indexOf(docOf(s.book, s.path).title + " / ") === 0 ? "|" + m[1] : ""); }
    return { use: true, arg: a, open: key, prompt: r.prompt };
  });
}
function untrue(c, r) {
  var p = r.prompt || "", m, out = [], arg = String(r.arg || "").trim();
  if ((m = /The offline library has no article titled “([\s\S]*?)”(\.|, and no title)/.exec(p))) {
    if (isTitle(m[1])) out.push("says no article titled " + m[1] + " but there is one");
    if (m[2] !== "." && ALL.some(function (x) { return fold(x.title).indexOf(fold(m[1])) === 0; })) out.push("says no title begins with " + m[1] + " but one does");
  }
  if ((m = /The article “([^”]*)” has no section named “([^”]*)”/.exec(p)) && !/\.\.\.$/.test(m[2])) {
    var t = ALL.filter(function (x) { return x.title === m[1]; })[0] || ALL.filter(function (x) { return fold(x.title) === fold(m[1]); })[0];
    if (t && docOf(t.book, t.path).sections.some(function (s) { return fold(s.name) === fold(m[2]); })) out.push("says " + m[1] + " has no section " + m[2] + " but it has");
  }
  if ((m = /Two things in the library have that name: the article “([^”]*)”, and the section “([^”]*)”/.exec(p))) {
    var g = fold(arg.replace(/^- /, "").replace(/[.?]$/, ""));
    if (fold(m[1]) !== g && !isTitle(m[1])) out.push("both: no article " + m[1]);
    if (fold(m[2]) !== g) out.push("both: says the section “" + m[2] + "” has the name “" + arg + "”");
  }
  if ((m = /The library has the article “([^”]*)”/.exec(p)) && !isTitle(m[1])) out.push("near: no article " + m[1]);
  return out;
}
var fails = 0, checks = 0, stats = { right: 0, notUnderstood: 0, wrong: 0, nonuseOpen: 0, untrue: 0, state: 0, nonuseRight: 0 };
function bad(msg) { fails++; console.log("FAIL " + msg); }
var cases = FIX.cases, i = 0;
function one(c) {
  var cnt = { exact: 0 }, L = load(0, cnt);
  return c.pre.reduce(function (p, s) { return p.then(function () {
    if (s.saw) { L.libraryReadOnLine.saw(s.saw[0], s.saw[1]); return; }
    return go(L, s.reply, s.q); }); }, Promise.resolve()).then(function () { return go(L, c.reply, c.q); }).then(function (r) {
    var e = c.exp, tag = c.id + " " + JSON.stringify(c.reply.slice(0, 160)) + " (" + c.why + ")";
    checks++;
    var allowed = e.o ? [e.o] : e.a || null;
    if (e.n) { if (r.open) { stats.nonuseOpen++; bad("NON-USE OPENED " + tag + ": opened " + r.open); } else stats.nonuseRight++; }
    else if (allowed) {
      if (r.open && allowed.indexOf(r.open) < 0) { stats.wrong++; bad("WRONG OPENING " + tag + ": opened " + r.open + ", meant " + allowed.join(" or ")); }
      else if (r.open) stats.right++;
      else { stats.notUnderstood++; if (e.state && /^fresh$/.test(c.why) === false) c._nu = 1; }
    }
    untrue(c, r).forEach(function (u) { stats.untrue++; bad("UNTRUE " + tag + ": " + u); });
    c._r = r;
  });
}
function all() { return cases.reduce(function (p, c) { return p.then(function () { return one(c); }); }, Promise.resolve()); }
var t0 = Date.now();
all().then(function () {
  // STATE: the same line, read in a fresh window and after an earlier question, must be read alike
  var groups = {};
  cases.forEach(function (c) { if (c.exp.state) (groups[c.reply] = groups[c.reply] || []).push(c); });
  Object.keys(groups).forEach(function (k) { var g = groups[k], u = g.map(function (c) { return c._r.use + ":" + c._r.open; });
    checks++; if (u.some(function (x) { return x !== u[0]; })) { stats.state++; bad("STATE " + JSON.stringify(k) + ": read differently after an earlier question: " + g.map(function (c, j) { return c.why + " -> " + u[j]; }).join("; ")); } });
  // R7
  var big = [["200 KB reply, the line at its end", "Some text, words / and more: words - here.\n".repeat(4800) + "ARTICLE: Paris / History"],
    ["200 KB one line of slashes", "ARTICLE: " + "a/".repeat(100000)],
    ["300 characters of bare slashes", "ARTICLE: " + "a/".repeat(150)], ["300 characters of spaced slashes", "ARTICLE: " + "a / ".repeat(75)],
    ["300 characters of title slashes", "ARTICLE: " + "Paris/".repeat(50)], ["300 characters of colons and dashes", "ARTICLE: " + "Paris: - , # > ".repeat(20)]];
  return big.reduce(function (p, x) { return p.then(function () {
    var cnt = { exact: 0 }, L = load(5, cnt), s = Date.now();
    return go(L, x[1], "qBig").then(function (r) { var ms = Date.now() - s; checks++;
      console.log("R7 " + x[0] + ": " + ms + " ms, " + cnt.exact + " exact calls, opened " + r.open);
      if (ms > 2000 || cnt.exact > 600) bad("R7 " + x[0] + " took " + ms + " ms and " + cnt.exact + " exact calls"); }); }); }, Promise.resolve());
}).then(function () {
  console.log(JSON.stringify(stats) + " over " + cases.length + " replies, " + ((Date.now() - t0) / 1000).toFixed(1) + " s");
  console.log(fails ? fails + " of " + checks + " checks failed: READON REVIEW 3 CHECKS FAILED" : "ALL READON REVIEW 3 CHECKS PASS");
  process.exit(fails ? 1 : 0);
}, function (e) { console.log("threw: " + (e && e.stack) + "\nREADON REVIEW 3 CHECKS FAILED"); process.exit(1); });
