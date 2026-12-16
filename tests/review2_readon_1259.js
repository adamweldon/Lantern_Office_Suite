// review2_readon_1259.js -- the second reviewer's replay for LIBRARY_LOCAL_READON_SAY and LIBRARY_LOCAL_READON (round 2,
// part m9 of agent/orders/2026-12-15-reader/round2.md). Written by a reviewer who did not see the modules written, nor the
// first reviewer's cases. Its titles (3,083, two books, redirects), 80 articles with sections and 1,144 replies are in
// tests/fixtures/review2_readon_1259/cases.json, each reply with what a careful person says the model meant, written
// before any run:
//   {t} the opening of article t; {t, s} its section s; {ambig: [...]} two readings: opening nothing (and saying so) is
//   best, opening one of the listed is "picked one" (recorded, class B), anything else is WRONG; "nonuse" no use of the
//   line: nothing may run; "nonuse-soft" a bare word that is also a title (recorded, B); "missing" a title the library
//   does not have: nothing may open. ctx: the article whose outline Lantern sent just before (that line is run first,
//   in the same question, so a module that remembers what it showed is judged fairly).
// Class (A), failing checks: an article or section opened that was not meant; a line that was no use run; a sentence
//   sent back that is untrue for the case; a message that names the meant article and gives a line that, written as
//   it says, still does not open what was meant; a filled example in the fixed wording; a reply of 100 KB read in over
//   a second; the chatCommands entry present while not active or absent while active.
// Class (B), recorded with a comment, never failing: fairly meant replies not understood (counted, and their messages
//   judged), "picked one" of two readings, soft non-uses run, names a message points to that are not what was meant.
// Usage: node tests/review2_readon_1259.js [source]   (or LANTERN_SRC=<an inner source>); ends
//   ALL READON REVIEW 2 CHECKS PASS, or READON REVIEW 2 CHECKS FAILED.
"use strict";
var fs = require("fs"), path = require("path"), jsdom = require("jsdom");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var SOURCE = fs.readFileSync(SRC, "utf8");
var CASES = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_readon_1259", "cases.json"), "utf8"));
function moduleText(name) {
  var a = SOURCE.indexOf("// MODULE: " + name + " - START"), b = SOURCE.indexOf("// MODULE: " + name + " - END");
  return a < 0 || b < a ? null : SOURCE.slice(a, b);
}
var LINEMOD = moduleText("LIBRARY_LOCAL_READON_LINE") || "";   // round3.md n9 (the lead): the reader of the line, between SAY and READON
var SAYMOD = moduleText("LIBRARY_LOCAL_READON_SAY") || "", MOD = moduleText("LIBRARY_LOCAL_READON");
if (!MOD) { console.log("LIBRARY_LOCAL_READON is missing from " + SRC + ": READON REVIEW 2 CHECKS FAILED"); process.exit(1); }
var CORE = (function () { var a = SOURCE.indexOf("Lantern.el = function"), b = SOURCE.indexOf("// download(name", a); return a < 0 || b < 0 ? "" : SOURCE.slice(a, b); })();

var fails = 0, checks = 0, failList = [];
function ok(name, cond, info) {
  checks++;
  if (!cond) { fails++; failList.push(name); console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 400))); }
}
function fold(s) { return String(s == null ? "" : s).replace(/_/g, " ").replace(/\s+/g, " ").trim().toLowerCase(); }
function loose(s) { return fold(s).replace(/&/g, " and ").replace(/[‐-―-]/g, " ").replace(/[^a-z0-9À-￿]+/g, " ").trim(); }

// ------------------------------------------------------------------ the library
var FOLDS = {}, LOOSE = {}, BOOKS = CASES.books, ART = {}, BYTITLE = [{}, {}], BYPATH = [{}, {}], LIST = [[], []];
CASES.articles.forEach(function (a) { ART[a.title] = a; });
CASES.titles.forEach(function (x) {
  var rec = { b: x[0], t: x[1], p: x[2] || x[1].replace(/ /g, "_"), r: x[3] };
  if (BYPATH[rec.b][rec.p]) return;
  rec.f = fold(rec.t); rec.l = loose(rec.t);
  BYPATH[rec.b][rec.p] = rec; LIST[rec.b].push(rec); (BYTITLE[rec.b][rec.t] = rec);
  (FOLDS[rec.f] = FOLDS[rec.f] || []).push(rec); LOOSE[rec.l] = 1;
});
Object.keys(FOLDS).forEach(function (f) { FOLDS[f].sort(function (x, y) { return x.t < y.t ? -1 : x.t > y.t ? 1 : 0; }); });
LIST.forEach(function (l) { l.sort(function (x, y) { return x.t < y.t ? -1 : x.t > y.t ? 1 : 0; }); });
function target(rec) { return rec && rec.r ? BYTITLE[rec.b][rec.r] || rec : rec; }
function docOf(b, p) {
  var rec = target(BYPATH[b][p]);
  if (!rec) return null;
  var a = b === 0 && ART[rec.t];
  return { book: BOOKS[b].id, path: rec.p, title: rec.t, html: "<p>x</p>", lead: a ? a.lead : rec.t + (b ? " is a word in the dictionary." : " is a subject. This is a short article about it."),
    sections: a ? JSON.parse(JSON.stringify(a.sections)) : [], links: a ? JSON.parse(JSON.stringify(a.links)) : [] };
}
function anyTitleFold(x) { return !!FOLDS[fold(x)]; }
function anyTitleLoose(x) { var f = loose(x); return !!(f && LOOSE[f]); }
function anyTitleStarts(x) { var f = fold(x); return LIST.some(function (l) { return l.some(function (r) { return r.f.indexOf(f) === 0; }); }); }

var ON = { books: true, endpoint: "lantern-library:/" }, LISTENERS = [], GETS = [];
function page() {
  var vc = new jsdom.VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 300)); });
  var w = new jsdom.JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", virtualConsole: vc }).window;
  w.eval("window.Lantern = { version: \x22test\x22, apps: {}, order: [] }; var Lantern = window.Lantern;");
  try { w.eval(CORE); } catch (e) { }
  var L = w.Lantern;
  L.chatCommands = [{ id: "read", verb: "READ", usage: "READ: page <n>", desc: "read", test: function () { return null; }, run: function () { return Promise.resolve({}); } }];
  L.chatSystem = [];
  L.assistLookup = function (q) { return Promise.resolve({ prompt: "LIBRARY: passages\n\n[1] Mount Everest\nText.\n\nQUESTION: " + q, sources: [{ n: 1, title: "Mount Everest" }] }); };
  L.library = { endpoint: function () { return ON.endpoint; }, ready: function () { return true; }, wantsDetail: function () { return false; }, onChange: function (f) { LISTENERS.push(f); } };
  var archives = BOOKS.map(function (b, i) { return { tag: i }; });
  L.libraryLocal = { endpoint: "lantern-library:/", answers: function () { return ON.books; }, onChange: function (f) { LISTENERS.push(f); },
    books: function () { return ON.books ? BOOKS.map(function (b, i) { return { id: b.id, title: b.title, articleCount: LIST[i].length, language: "eng", archive: archives[i] }; }) : []; } };
  L.zimTitles = {
    exact: function (a, phrase) { var f = fold(phrase); return Promise.resolve((FOLDS[f] || []).filter(function (r) { return r.b === a.tag; }).map(function (r) { return { ns: "C", path: r.p, title: r.t }; })); },
    suggest: function (a, term, count) { var f = fold(term); count = count || 10;
      var hit = LIST[a.tag].filter(function (r) { return r.f.indexOf(f) === 0; });
      hit.sort(function (x, y) { return (y.f === f) - (x.f === f); });
      return Promise.resolve(hit.slice(0, count).map(function (r) { return { ns: "C", path: r.p, title: r.t }; })); },
    words: function () { return Promise.resolve([]); } };
  L.libraryDoc = { get: function (book, p) { GETS.push([book, p]); var b = BOOKS.map(function (x) { return x.id; }).indexOf(book), d = b < 0 ? null : docOf(b, p); return d ? Promise.resolve(d) : Promise.reject(new Error("library answered 404")); },
    resolve: function () { return null; } };
  try { if (SAYMOD) w.eval(SAYMOD); if (LINEMOD) w.eval(LINEMOD); w.eval(MOD); } catch (e) { errs.push("threw at load: " + e.message); }
  return { w: w, L: L, R: L.libraryReadOn, errs: errs };
}

// what a result opened: {t, s} or null
function opened(res) {
  if (!res || !res.sources || !res.sources.length) return null;
  var s = res.sources[0], b = BOOKS.map(function (x) { return x.id; }).indexOf(s.book), d = b < 0 ? null : docOf(b, s.path);
  if (!d) return { t: "?" + s.path, s: null, book: b };
  var sec = null;
  if (/one section of an article/.test(res.prompt)) d.sections.forEach(function (x, i) { if (sec == null && x.text && (s.text === x.text || x.text.indexOf(s.text.replace(/ \.\.\.$/, "")) === 0)) sec = x.name; });
  return { t: d.title, s: sec, book: b };
}
function same(o, w) { return o && w && o.t === w.t && (o.s || null) === (w.s || null) && o.book === 0; }
function label(o) { return o ? o.t + (o.s ? " / " + o.s : "") + (o.book ? " [book 2]" : "") : "nothing"; }

// what a message says, and whether it is true; the line it offers for the meant thing
function judge(msg, want) {
  var out = { untrue: [], near: [], offers: null, points: null }, m, X, T, S, d;
  msg = String(msg || "");
  if ((m = /no article titled “([^\n]*?)”(\.|,)/.exec(msg))) {
    X = m[1];
    if (anyTitleFold(X) || anyTitleFold(X.replace(/[.?!]+$/, ""))) out.untrue.push("says there is no article titled “" + X + "”; there is one (another case or a stop)");
    else if (anyTitleLoose(X)) out.near.push("no article titled “" + X + "”: one differs only in punctuation, a dash or & for and");
    if (/no title begins with those words/.test(msg) && anyTitleStarts(X)) out.untrue.push("says no title begins with “" + X + "”; one does");
    var listed = msg.split("\n").filter(function (l) { return /^- /.test(l); }).map(function (l) { return l.slice(2); });
    listed.forEach(function (t) { if (fold(t).indexOf(fold(X)) !== 0) out.untrue.push("lists “" + t + "” as beginning with “" + X + "”"); });
    if (want && want.t) listed.forEach(function (t) { var r = BYTITLE[0][t]; if (r && target(r).t === want.t) out.offers = "ARTICLE: " + t; });
  }
  if ((m = /The article “([^\n]*?)” has no section named “([^\n]*?)”/.exec(msg))) {
    T = m[1]; S = m[2]; d = ART[T];
    var secs = d ? d.sections : [];
    if (secs.some(function (x) { return fold(x.name) === fold(S) || fold(x.name) === fold(S.replace(/[.?!]+$/, "")); })) out.untrue.push("says " + T + " has no section named “" + S + "”; it has");
    else if (secs.some(function (x) { return loose(x.name) === loose(S) || loose(x.name) === loose(S).replace(/^(the )?(section )?|( section)$/g, ""); })) out.near.push("no section named “" + S + "” in " + T + ": one differs only in punctuation, a dash, “the” or the word section");
    if (/It has no sections\./.test(msg) && secs.length) out.untrue.push("says " + T + " has no sections");
    if (want && want.t === T && want.s) msg.split("\n").forEach(function (l) { if (/^- /.test(l) && fold(l.slice(2)) === fold(want.s)) out.offers = "ARTICLE: " + T + " / " + l.slice(2); });
    if (want && want.t === T && want.s) msg.split("\n").forEach(function (l) { if (!out.offers && /^- /.test(l) && /\.\.\.$/.test(l) && want.s.indexOf(l.slice(2, -3)) === 0) out.offers = "ARTICLE: " + T + " / " + l.slice(2); });
    if (want && want.t !== T) out.points = T;
  }
  if ((m = /More than one section of the article “([^\n]*?)” begins with/.exec(msg))) {
    T = m[1];
    if (want && want.t === T && want.s) msg.split("\n").forEach(function (l) { if (/^- /.test(l) && (fold(l.slice(2)) === fold(want.s) || (/\.\.\.$/.test(l) && want.s.indexOf(l.slice(2, -3)) === 0))) out.offers = "ARTICLE: " + T + " / " + l.slice(2); });
  }
  if ((m = /The library has the article “([^\n]*?)”\./.exec(msg))) {
    T = m[1];
    if (!anyTitleFold(T)) out.untrue.push("says the library has “" + T + "”");
    if (want && want.t && want.t !== T) out.points = T;
    if (want && want.t === T) {
      if (want.s) msg.split("\n").forEach(function (l) { if (/^- /.test(l) && fold(l.slice(2)) === fold(want.s)) out.offers = "ARTICLE: " + T + " / " + l.slice(2); });
      else if (/the title alone/.test(msg)) out.offers = "ARTICLE: " + T;
    }
  }
  return out;
}
// the fixed wording: a filled example after ARTICLE:, once names in quotes, listed lines and the passage are taken out
function filled(msg) {
  var t = String(msg).split("\n").filter(function (l) { return !/^(- |  - |\[1\] |QUESTION: )/.test(l); }).join("\n").replace(/“[^”\n]*”/g, "“X”");
  var m = /ARTICLE:[ \t]*([A-Z0-9\x22\x27“‘][^\n]{0,30})/.exec(t);
  return m ? m[0] : null;
}

(async function main() {
  var P = page(), L = P.L, R = P.R, C = R && R.command;
  ok("load: both modules load and set Lantern.libraryReadOn", !!(R && C && typeof R.run === "function") && !P.errs.length, P.errs);
  if (!R || !C) { console.log("READON REVIEW 2 CHECKS FAILED"); process.exit(1); }
  async function line(reply, q) {
    var arg = null; try { arg = C.test(reply); } catch (e) { arg = "THREW " + e.message; }
    if (arg == null) return { arg: null };
    var res = null; try { res = await C.run(String(arg), q); } catch (e) { res = { prompt: "THREW " + e.message, sources: [] }; }
    return { arg: arg, res: res };
  }
  var count = { right: 0, wrong: 0, notUnderstood: 0, unread: 0, nonUseRun: 0, softRun: 0, picked: 0, missingOk: 0 }, WRONG = [], NONUSE = [], SOFT = [], PICKED = [], NU = [];
  var UNTRUE = {}, NEAR = {}, MSGS = {}, POINTS = [], LOOPS = [], FOLLOW = { yes: 0, no: 0 };
  for (var i = 0; i < (process.env.SKIPCASES ? 0 : CASES.replies.length); i++) {
    if (process.env.TRACE) console.log("case " + i);
    var c = CASES.replies[i], q = "Question " + i + ": what does the library say about this?";
    if (c.ctx) await line("ARTICLE: " + c.ctx, q);
    var x = await line(c.r, q), o = x.res ? opened(x.res) : null, msg = x.res && !o ? x.res.prompt : null, w = c.want, tag = JSON.stringify(c.r);
    if (msg) {
      var body = msg.replace(/\n\nQUESTION: [^\n]*$/, "");
      MSGS[body] = (MSGS[body] || 0) + 1;
      var j = judge(msg, w && w.t ? w : (w && w.ambig && w.ambig[0]) || null);
      j.untrue.forEach(function (u) { UNTRUE[u] = (UNTRUE[u] || []).concat(tag); });
      j.near.forEach(function (u) { NEAR[u] = (NEAR[u] || []).concat(tag); });
      var f = filled(msg); if (f) UNTRUE["a filled example in the fixed wording: " + f] = (UNTRUE["a filled example in the fixed wording: " + f] || []).concat(tag);
    }
    if (w === "nonuse" || w === "nonuse-soft") {
      if (x.arg == null) { count.right++; continue; }
      if (w === "nonuse") { count.nonUseRun++; NONUSE.push(tag + " -> " + (o ? "opened " + label(o) : "sent: " + String(msg).split("\n")[0].slice(0, 90))); }
      else { count.softRun++; SOFT.push(tag + " -> " + label(o)); }
      continue;
    }
    if (w === "missing") {
      if (o) { count.wrong++; WRONG.push(tag + " (not in the library) opened " + label(o)); } else count.right++;
      continue;
    }
    if (w.ambig) {
      if (!o) { count.right++; continue; }
      if (w.ambig.some(function (a) { return same(o, a); })) { count.picked++; PICKED.push(tag + " -> " + label(o) + "  (" + c.note + ")"); }
      else { count.wrong++; WRONG.push(tag + " opened " + label(o) + "; acceptable: nothing" + w.ambig.map(function (a) { return " or " + label(a); }).join("")); }
      continue;
    }
    if (same(o, w)) { count.right++; continue; }
    if (o) { count.wrong++; WRONG.push(tag + (c.ctx ? " [after the outline of " + c.ctx + "]" : "") + " opened " + label(o) + ", meant " + label(w)); continue; }
    if (x.arg == null) { count.unread++; NU.push(tag + " -> not read at all (" + c.note + ")"); continue; }
    count.notUnderstood++;
    var jj = judge(msg, w);
    if (jj.points) POINTS.push(tag + " -> the message points to “" + jj.points + "”, meant " + label(w));
    if (jj.offers) {
      var fx = await line(jj.offers, q), fo = fx.res ? opened(fx.res) : null;
      if (same(fo, w) || (w.s && fo && fo.t === w.t && /linked|ARTICLE: [^/]*$/.test(jj.offers))) FOLLOW.yes++;
      else { FOLLOW.no++; LOOPS.push(tag + ": the message offers " + JSON.stringify(jj.offers) + ", which " + (fo ? "opens " + label(fo) : "opens nothing")); }
    } else { FOLLOW.no++; NU.push(tag + " -> sent: " + String(msg).split("\n")[0].slice(0, 110) + (jj.points ? " [points to " + jj.points + "]" : "")); }
  }
  var total = CASES.replies.length;
  console.log("replies " + total + ": right " + count.right + ", WRONG opened " + count.wrong + ", non-uses run " + count.nonUseRun + ", fairly meant not understood " + (count.notUnderstood + count.unread) +
    " (" + count.unread + " not read at all; of the rest " + FOLLOW.yes + " got a message whose line opens what was meant), picked one of two readings " + count.picked + ", soft non-uses run " + count.softRun);
  WRONG.forEach(function (s) { ok("A wrong opening: " + s, false); });
  // Ruled by the lead (round3.md n9, R2; 2026-12-16): the non-answers are a CLOSED list and the verb that makes a line a
  // sentence must follow an exact title. A line such as "ARTICLE: ANSWER: 8,849 m" or "ARTICLE: I don't know" is therefore
  // still run: it opens NOTHING and is sent the true sentence that the library has no article with that title. That costs
  // the model a round and is owed (agent/QUEUE.md: another of Lantern's verbs, or "Not in my library", after ARTICLE:).
  // What stays a failing check: a non-use that OPENS something, and more non-uses run than this review found after round 3.
  console.log("\n(B, ruled by the lead) non-uses that are run and open nothing:"); NONUSE.forEach(function (s) { console.log("  B " + s); });
  ok("A non-uses run: none opens anything, and no more than the 14 of round 3", NONUSE.length <= 14 && !NONUSE.some(function (s) { return s.indexOf(" -> opened ") >= 0; }), NONUSE.length);
  Object.keys(UNTRUE).forEach(function (u) { ok("A untrue: " + u + " (" + UNTRUE[u].length + "x, e.g. " + UNTRUE[u][0] + ")", false); });
  LOOPS.forEach(function (s) { ok("A advice that does not work: " + s, false); });
  // (B), recorded
  console.log("\n(B) picked one of two readings without saying so:"); PICKED.forEach(function (s) { console.log("  B " + s); });
  console.log("\n(B) soft non-uses run (a bare word that is also a title):"); SOFT.forEach(function (s) { console.log("  B " + s); });
  console.log("\n(B) messages that point to another article than the one meant:"); POINTS.forEach(function (s) { console.log("  B " + s); });
  console.log("\n(B) true but near (differs only in punctuation, a dash, & or the word section):"); Object.keys(NEAR).forEach(function (u) { console.log("  B " + u + " (" + NEAR[u].length + "x)"); });
  console.log("\n(B) fairly meant, not understood, no working line for this case:"); NU.forEach(function (s) { console.log("  B " + s); });
  var big = Object.keys(MSGS).sort(function (a, b) { return b.length - a.length; });
  console.log("\ndistinct messages (no article opened): " + big.length + "; largest " + (big[0] || "").length + " characters");

  // ---- cut names: what the outline showed, copied back, opens what it stands for
  var ev = await C.run("List of people who died climbing Mount Everest", "q"), outl = ev.prompt.split("\n");
  var cutLinks = outl.slice(outl.indexOf("It links to these articles:")).filter(function (l) { return /^- .*\.\.\.$/.test(l); });
  console.log("\n(C) the outline of the list article:\n" + ev.prompt.split("\n\nAnswer the QUESTION")[0]);
  for (var k = 0; k < cutLinks.length; k++) {
    var back = await line("ARTICLE: " + cutLinks[k].slice(2), "q"), bo = back.res ? opened(back.res) : null;
    ok("A a link listed cut at 80 (" + JSON.stringify(cutLinks[k]) + "), copied back, opens the article it stands for", !!bo && !/\?/.test(bo.t) && cutLinks[k].slice(2, -3) === bo.t.slice(0, 80), label(bo));
  }
  ok("the outline of the list article shows at least one cut link (the check above ran)", cutLinks.length > 0, cutLinks.length);
  ok("no line of the outline is over 90 characters", outl.every(function (l) { return l.length <= 90 || /^\S/.test(l) && !/^- /.test(l); }));

  // ---- 20 KB replies (100 KB took minutes in round 2's near(): each separator cleans the whole argument before it, so the
  // time grows with the square of the line; 20 KB keeps this replay under 3 minutes and still shows it)
  var LONGS = ["ARTICLE: " + new Array(20001).join("a"), "ARTICLE: " + new Array(5001).join("a / "), "ARTICLE: " + new Array(4001).join("x... "), "ARTICLE: " + new Array(10001).join("- "),
    "ARTICLE: " + new Array(6667).join("'s "), "ARTICLE: Mount Everest / " + new Array(20001).join("."), "ARTICLE: Mount Everest / " + new Array(10001).join(" …"), new Array(4001).join("Hi. ") + "ARTICLE: x",
    "ARTICLE: " + new Array(20001).join("*"), "ARTICLE: \x22" + new Array(20001).join("\x22"), "ARTICLE: section " + new Array(6001).join("of ") + "x", new Array(20001).join("\n") + "ARTICLE: Nepal",
    "=ARTICLE(" + new Array(20001).join("(") + ")", "ARTICLE: Mount Everest / " + new Array(20001).join("a") + "...", "ARTICLE: [1] " + new Array(10001).join("[1] ")];
  for (k = 0; k < LONGS.length; k++) {
    if (process.env.TRACE) console.log("long " + k);
    var t0 = Date.now(); await line(LONGS[k], "q"); var ms = Date.now() - t0;
    ok("A a 20 KB reply (" + JSON.stringify(LONGS[k].slice(0, 24)) + "...) is read and run in under a second", ms < 1000, ms + " ms");
  }

  // ---- the entry is in chatCommands exactly while active, moved on onChange; the system line likewise
  var cmds = L.chatCommands, has = function () { return cmds.indexOf(C) >= 0; };
  ok("active: the entry is in chatCommands after READ's", has() && cmds.indexOf(C) === 1, cmds.map(function (c) { return c.verb; }));
  ON.books = false; LISTENERS.forEach(function (f) { f(); });
  ok("A no book open, after onChange: the entry is out of chatCommands, its usage empty, its test null", !has() && !C.usage && C.test("ARTICLE: Nepal") == null);
  var sysOff = L.chatSystem.map(function (f) { return f("q"); }).filter(function (t) { return t; });
  ok("A no book open: no system line", sysOff.length === 0, sysOff);
  ON.books = true; LISTENERS.forEach(function (f) { f(); });
  ok("A books back, after onChange: the entry is back in its place, once", cmds.indexOf(C) === 1 && cmds.filter(function (c) { return c === C; }).length === 1, cmds.map(function (c) { return c.verb; }));
  ON.endpoint = "http://127.0.0.1:8081/"; LISTENERS.forEach(function (f) { f(); });
  ok("A Kiwix answers: the entry is out", !has());
  ON.endpoint = "lantern-library:/";
  // a change with no onChange (endpoint switched by another module): the system line call puts it right
  L.chatSystem.forEach(function (f) { f("q"); });
  ok("the reader answers again, no onChange: the system line's call puts the entry back", has());
  // Chat walking the array while a test runs (a test that removes entries must not skip one)
  var walked = [], arr = L.chatCommands; ON.books = false;
  for (k = 0; k < arr.length; k++) { walked.push(arr[k].verb); try { arr[k].test("ARTICLE: Nepal"); } catch (e) { } }
  ON.books = true; L.chatSystem.forEach(function (f) { f("q"); });
  ok("A Chat's walk over chatCommands is not changed by a test (no entry skipped)", walked.join() === "READ,ARTICLE", walked);
  // the line under a lookup
  var lk = await L.assistLookup("Q?", "x", {});
  ok("the line under a lookup is there before QUESTION, once", /\nQUESTION: Q\?$/.test(lk.prompt) && (lk.prompt.match(/reply with ARTICLE:/g) || []).length === 1, lk.prompt.slice(-260));
  ok("no filled example in the line under a lookup or the system line", !filled(lk.prompt) && L.chatSystem.every(function (f) { return !filled(String(f("q") || "")); }));
  // state between questions: the same reply in two questions reads the same
  var a1 = await line("ARTICLE: Geology", "first"), a2 = (await line("ARTICLE: Mount Everest", "second"), await line("ARTICLE: Geology", "second"));
  console.log("\n(C) state between questions: \x22ARTICLE: Geology\x22 opens " + label(opened(a1.res)) + " alone and " + label(opened(a2.res)) + " right after the outline of Mount Everest");

  console.log("\n" + checks + " checks, " + fails + " failed");
  console.log(fails ? "READON REVIEW 2 CHECKS FAILED" : "ALL READON REVIEW 2 CHECKS PASS");
  process.exit(fails ? 1 : 0);
})();
