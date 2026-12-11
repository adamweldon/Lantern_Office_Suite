// rows9b_element.js -- acceptance checks for order e1 (ELEMENT_FACTS): iron-symbol-b, the 9B (1.24.52).
// A question that asks an element's symbol, name, atomic number or atomic weight is given Lantern's own periodic table
// (Lantern.chem) as passage [1], before the library's passages (+1). Every other question is left alone.
// The 9B's row is read from tests/fixtures/bench_run_1.24.52_9B.json; a stand-in Kiwix holds only "Chemical symbol",
// "Symbol" and "Substance (chemistry)" (no "Iron"), as the row's own run found.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var inner = fs.readFileSync(process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var FX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "bench_run_1.24.52_9B.json"), "utf8"));
var row = FX.filter(function (r) { return r.id === "iron-symbol-b"; })[0];
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
var BOOK = "wikipedia_en_all_mini_2026-09";
var ART = { Chemical_symbol: "Chemical symbols are the abbreviations used in chemistry, mainly for chemical elements. Element symbols normally consist of one or two letters.",
  Symbol: "A symbol is a mark, sign, or word that indicates, signifies, or is understood as representing an idea, object, or relationship.",
  Substance_chemistry: "In chemistry, a substance is a unique form of matter with constant chemical composition and characteristic properties." };
var TT = { Chemical_symbol: "Chemical symbol", Symbol: "Symbol", Substance_chemistry: "Substance (chemistry)" };
function resp(s, b, t) { return Promise.resolve({ ok: s < 400, status: s, headers: { get: function () { return t; } }, text: function () { return Promise.resolve(b); }, json: function () { return Promise.resolve(JSON.parse(b)); } }); }
function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function stub(withLibrary) {
  return function (w) { return function (url, opts) {
    url = String(url); var u = new w.URL(url, "http://127.0.0.1:8080/");
    if (u.port === "8080" && !/^\/(v1\/|props)/.test(u.pathname)) return Promise.reject(new Error("no such file here"));
    if (u.port === "8081") {
      if (!withLibrary) return Promise.reject(new Error("no library"));
      if (u.pathname === "/catalog/v2/entries") return resp(200, "<feed><entry><title>Wikipedia</title><name>wikipedia_en_all</name><flavour>mini</flavour><tags>_ftindex:yes</tags><articleCount>6900000</articleCount><link type=\"text/html\" href=\"/content/" + BOOK + "\" /></entry></feed>", "application/atom+xml");
      if (u.pathname === "/search") {
        var ws = (u.searchParams.get("pattern") || "").toLowerCase().split(/\s+/).filter(Boolean);
        var hits = Object.keys(ART).filter(function (k) { var t = (TT[k] + " " + ART[k]).toLowerCase(); return ws.some(function (x) { return t.indexOf(x) >= 0; }); });
        return resp(200, "<rss><channel>" + hits.map(function (k) { return "<item><title>" + esc(TT[k]) + "</title><link>/content/" + BOOK + "/" + k + "</link><description>x</description></item>"; }).join("") + "</channel></rss>", "application/rss+xml");
      }
      if (u.pathname === "/suggest") return resp(200, "[]", "application/json");
      var m = /^\/raw\/[^\/]+\/content\/(.+)$/.exec(decodeURIComponent(u.pathname));
      if (m && ART[m[1]]) return resp(200, "<html><head><title>" + TT[m[1]] + "</title></head><body><div id=\"mw-content-text\"><p>" + ART[m[1]] + "</p></div></body></html>", "text/html");
      return resp(404, "nf", "text/html");
    }
    if (/\/v1\/models$/.test(url)) return resp(200, JSON.stringify({ data: [{ id: "Qwen3.5-9B-Q4_K_M.gguf" }] }), "application/json");
    if (/\/props$/.test(url)) return resp(200, JSON.stringify({ modalities: { vision: false } }), "application/json");
    return Promise.reject(new Error("unexpected " + url));
  }; };
}
function boot(withLibrary) {
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window; w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = stub(withLibrary)(w); w.eval(js);
  var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
  return new Promise(function (res) { setTimeout(function () { res({ L: w.Lantern, w: w, errs: errs }); }, 80); });
}
async function safe(name, f) { try { await f(); } catch (e) { ok(name, false, "threw " + String(e && e.stack || e).slice(0, 300)); } }
(async function () {
  var X = await boot(true), L = X.L, A = L.assist;
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b"));
  function item(id) { return Q.filter(function (q) { return q.id === id; })[0]; }
  var it = item("iron-symbol-b"), q = it.q;
  var E = L.chem && L.chem.elements || [];
  function el(sym) { return E.filter(function (e) { return e.sym === sym; })[0]; }
  function EF(qq) { return typeof L.elementFact === "function" ? L.elementFact(qq) : null; }
  function textOf(r) { return r && typeof r.text === "string" ? r.text : ""; }
  function figs(e) { return "the symbol " + e.sym + " and atomic number " + e.z; }
  ok("boot clean", X.errs.length === 0, X.errs);
  ok("the row is the 9B's: both turns declined", row && row.q === q && row.why === "declined", row && row.why);
  ok("Lantern.chem holds the table", E.length === 118 && !!el("Fe"));

  // ---- which of sets a and b it acts on
  await safe("sets", async function () {
    var acted = [], bad = [], ASK = /symbol|atomic (number|weight|mass)|element/i;
    Q.forEach(function (x) { var r = EF(x.q); if (r) { acted.push(x.id); if (!ASK.test(x.q)) bad.push(x.id); } });
    console.log("   elementFact acts on (" + acted.length + "): " + acted.join(", "));
    ok("sets a and b: null except for a question that asks an element's symbol, name, atomic number or weight", bad.length === 0, bad);
    ok("sets a and b: it acts on iron-symbol-b and gold-symbol", acted.indexOf("iron-symbol-b") >= 0 && acted.indexOf("gold-symbol") >= 0, acted);
    var allGood = true, why = [];
    Q.forEach(function (x) { var r = EF(x.q); if (!r) return; var t = textOf(r);
      (r.elements || []).forEach(function (e) { var c = el(e.sym); if (!c || c.z !== e.z || c.name !== e.name || c.mass !== e.mass || t.indexOf(c.name) < 0 || t.indexOf(figs(c)) < 0 || (Math.round(c.mass) === c.mass ? t.indexOf(String(c.mass)) >= 0 : t.indexOf(String(c.mass)) < 0)) { allGood = false; why.push([x.id, e.sym]); } });
      if (!(r.elements || []).length) { allGood = false; why.push([x.id, "no elements"]); } });
    // final form, 2026-12-10: an element whose mass Lantern.chem holds as a whole number (no stable isotope) is given no mass figure
    ok("every figure in a returned text is what Lantern.chem holds (symbol, number, String(mass))", allGood && acted.length > 0, why);
  });

  // ---- 1. the iron question
  await safe("iron", async function () {
    var r = EF(q), e = el("Fe");
    ok("iron: elements[0].sym is Fe", !!r && r.elements && r.elements[0] && r.elements[0].sym === "Fe", r);
    ok("iron: text is the one sentence pair, figures from Lantern.chem", !!r && r.text === e.name + " is a chemical element with the symbol " + e.sym + " and atomic number " + e.z + ". Its standard atomic weight is " + String(e.mass) + ".", r && r.text);
    ok("iron: text is exactly the spec's wording", !!r && r.text === "Iron is a chemical element with the symbol Fe and atomic number 26. Its standard atomic weight is 55.845.", r && r.text);
    var lk = await L.assistLookup(q, "");
    var s = lk && lk.sources || [];
    ok("iron: assistLookup source [1] is the table (n 1, title starts Iron, text as above)", s[0] && s[0].n === 1 && /^Iron/.test(s[0].title) && s[0].text === (r && r.text), s[0]);
    ok("iron: the table source is Lantern's own: own true, no url, its bookTitle", s[0] && s[0].own === true && !s[0].url && s[0].bookTitle === "Lantern’s periodic table (IUPAC standard atomic weights)", s[0]);
    ok("iron: its title is 'Iron (Lantern’s periodic table)'", s[0] && s[0].title === "Iron (Lantern’s periodic table)", s[0] && s[0].title);
    ok("iron: source [2] is the library's first stand-in article, n 2", s[1] && s[1].n === 2 && s[1].title === "Chemical symbol", s[1]);
    ok("iron: the library's passages only moved by one", s.length === 4 && s[2].n === 3 && s[2].title === "Symbol" && s[3].n === 4, s.map(function (x) { return x.n + x.title; }));
    ok("iron: prompt has [1] Iron and ends with the QUESTION line", lk && /\[1\] Iron/.test(lk.prompt) && lk.prompt.slice(-("QUESTION: " + q).length) === "QUESTION: " + q, lk && lk.prompt && lk.prompt.slice(-120));
    ok("iron: prompt's [2] is the library's first article", lk && /\[2\] Chemical symbol/.test(lk.prompt), lk && lk.prompt);
  });
  // ---- the model's LOOKUP words are not read
  await safe("lookup words", async function () {
    var lk = await L.assistLookup("How do I get iron stains out of a shirt?", "chemical symbol for iron");
    ok("the model's LOOKUP words are not acted on (no table passage)", !lk || !(lk.sources || []).some(function (x) { return x.own === true; }), lk && lk.sources);
  });

  // ---- replay of the row through Assist
  await safe("replay", async function () {
    var asked = [];
    var res = await A.solve(q, { call: function (msgs) { var last = msgs[msgs.length - 1], c = typeof last.content === "string" ? last.content : JSON.stringify(last.content), all = JSON.stringify(msgs); asked.push(c);
      return Promise.resolve(asked.length > 1 && /symbol Fe/.test(all) ? "ANSWER: The chemical symbol for iron is Fe [1].\nQUOTE [1]: Iron is a chemical element with the symbol Fe and atomic number 26." : "ANSWER: Not in my library."); } });
    var g = L.aiBench.grade(it, res.text, res);
    ok("replay: declines first, then answers from the table passage: the grade passes", g.pass === true, [res.text, g.why]);
    var res2 = await A.solve(q, { call: function () { return Promise.resolve("ANSWER: Not in my library."); } });
    var g2 = L.aiBench.grade(it, res2.text, res2);
    ok("replay: the row as written (declined twice) still fails 'declined'", g2.pass === false && g2.why === "declined", [res2.text, g2.why]);
  });

  // ---- other wordings
  await safe("wordings", async function () {
    function chk(name, qq, f) { var r = EF(qq); ok(name, !!r && !!f(r, textOf(r)), r); }
    var au = el("Au"), o = el("O"), na = el("Na"), cl = el("Cl"), al = el("Al"), tc = el("Tc"), hg = el("Hg"), fe = el("Fe");
    chk("Au: Gold, 79, its weight", "Which element has the symbol Au?", function (r, t) { return r.elements[0].sym === "Au" && r.elements[0].name === "Gold" && t.indexOf("Gold") >= 0 && t.indexOf("atomic number " + au.z) >= 0 && t.indexOf(String(au.mass)) >= 0; });
    chk("atomic number of oxygen: O and 8", "What is the atomic number of oxygen?", function (r, t) { return r.elements[0].sym === "O" && t.indexOf("atomic number " + o.z) >= 0; });
    chk("element with atomic number 79: Gold", "What element has atomic number 79?", function (r, t) { return r.elements[0].name === "Gold" && t.indexOf("Gold") >= 0; });
    chk("atomic weight of sodium: the table's figure", "What is the atomic weight of sodium?", function (r, t) { return r.elements[0].sym === "Na" && t.indexOf(String(na.mass)) >= 0 && /^22\.99/.test(String(na.mass)); });
    chk("symbols for sodium and chlorine: Na and Cl", "What are the chemical symbols for sodium and chlorine?", function (r, t) { var s = r.elements.map(function (e) { return e.sym; }); return s.indexOf("Na") >= 0 && s.indexOf("Cl") >= 0 && t.indexOf("symbol Na") >= 0 && t.indexOf("symbol Cl") >= 0; });
    chk("symbol for aluminum: Al", "What is the symbol for aluminum?", function (r) { return r.elements[0].sym === "Al"; });
    chk("symbol for aluminium: Al", "What is the symbol for aluminium?", function (r) { return r.elements[0].sym === "Al"; });
    // final form, 2026-12-10: for an element with no stable isotope the sentence gives name, symbol and number and no mass figure
    chk("atomic mass of technetium: name, symbol, number, no stable isotope, no mass figure", "What is the atomic mass of technetium?", function (r, t) { return r.elements[0].sym === "Tc" && t === "Technetium is a chemical element with the symbol Tc and atomic number 43. It has no stable isotope, so it has no standard atomic weight." && t.indexOf(String(tc.mass)) < 0; });
    // final form, 2026-12-10: no mass figure for any element whose mass Lantern.chem holds as a whole number
    var whole = E.filter(function (e) { return Math.round(e.mass) === e.mass; }), wbad = [], wn = 0;
    whole.forEach(function (e) { var r = EF("What is the atomic mass of " + e.name.toLowerCase() + "?"), t = textOf(r);
      if (r) wn++; if (r && (t.indexOf(String(e.mass)) >= 0 || t !== e.name + " is a chemical element with the symbol " + e.sym + " and atomic number " + e.z + ". It has no stable isotope, so it has no standard atomic weight.")) wbad.push([e.sym, t]); });
    ok("the " + whole.length + " elements Lantern.chem holds with a whole-number mass: no mass figure, the no-stable-isotope sentence", whole.length > 10 && wn > 10 && wbad.length === 0, [wn, wbad.slice(0, 4)]);
    chk("chemical symbol for mercury: Hg", "What is the chemical symbol for mercury?", function (r) { return r.elements[0].sym === "Hg"; });
    chk("lower-case name: symbol of iron", "what is the symbol of iron", function (r) { return r.elements[0].sym === "Fe"; });
    // form changed in round 3, 2026-12-10: the rule acts only when the whole question matches a plain template; a list of five
    // names is outside them and is silent, while two names joined by "and" are given
    var many = EF("What are the chemical symbols for sodium, chlorine, iron, gold and silver?");
    ok("five names in a list: silent", many == null, many && many.elements);
    chk("two joined by and: iron and gold, Fe and Au", "What are the chemical symbols for iron and gold?", function (r) { var s = r.elements.map(function (e) { return e.sym; }); return r.elements.length === 2 && s.indexOf("Fe") >= 0 && s.indexOf("Au") >= 0; });
  });

  // ---- left alone: null, and nothing of the table in assistLookup
  var LEFT = ["How do I get iron stains out of a shirt?", "Is lead paint dangerous for children?", "What is the melting point of iron?", "What does the symbol on my iron mean?",
    "What is the symbol for Mercury?", "What is the molar mass of carbon dioxide, CO2?", "What is the symbol of carbon monoxide?", "Which metal has the highest electrical conductivity?",
    "What is the symbol for the ohm?", "Who discovered oxygen?", "What is the chemical symbol for table salt?", "How much iron does a pregnant woman need?"];
  for (var i = 0; i < LEFT.length; i++) {
    var qq = LEFT[i];
    await safe("left", async function () {
      ok("left alone, elementFact null: " + qq, EF(qq) == null, EF(qq));
      var lk = await L.assistLookup(qq, "");
      ok("left alone, assistLookup has no table passage: " + qq, !lk || (!(lk.sources || []).some(function (x) { return x.own === true || /periodic table/.test(x.title || ""); }) && !/Lantern.s own periodic table/.test(lk.prompt || "")), lk && lk.sources && lk.sources.map(function (x) { return x.title; }));
    });
  }

  // ---- no library: the table alone
  var Y = await boot(false);
  await safe("no library", async function () {
    var lk = await Y.L.assistLookup(q, "");
    var s = lk && lk.sources || [];
    ok("no library: [1] is the table alone, no more, query empty", !!lk && s.length === 1 && s[0].n === 1 && /^Iron/.test(s[0].title) && lk.query === "" && (!lk.more || lk.more.length === 0), lk);
    var first = lk && String(lk.prompt || "").split("\n")[0];
    ok("no library: the prompt's first line says Lantern's own periodic table, not the offline encyclopedia", !!first && /periodic table/i.test(first) && !/offline encyclopedia/.test(first), first);
    ok("no library: the prompt holds [1] Iron and ends with the QUESTION line", !!lk && /\[1\] Iron/.test(lk.prompt) && lk.prompt.slice(-("QUESTION: " + q).length) === "QUESTION: " + q, lk && lk.prompt);
    var none = await Y.L.assistLookup("How do I get iron stains out of a shirt?", "");
    ok("no library, a question left alone: no table passage", !none || !(none.sources || []).some(function (x) { return x.own === true; }), none);
  });
  if (fails) { console.log(fails + " ROWS9B ELEMENT CHECKS FAILED (" + passes + " ok)"); process.exit(1); }
  console.log("ALL ROWS9B ELEMENT CHECKS PASS"); process.exit(0);
})();
