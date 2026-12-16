// Review e1 (2026-12-10) of ELEMENT_FACTS: Lantern.elementFact(question) and its wrap of Lantern.assistLookup.
// Replays tests/fixtures/review_rows9b_e1.json against src/lantern.inner.html (or LANTERN_SRC) and compares with
// each case's "want". A missing module is a FAIL. REVIEW_OUT=<file> writes what was got, case by case.
"use strict";
var R = require("path").resolve(__dirname, "..") + "/";
var fs = require("fs");
var jsdom = require(R + "node_modules/jsdom");
var SRC = process.env.LANTERN_SRC || (R + "src/lantern.inner.html");
var BASE = R + "src/lantern.inner.html";
var FIX = JSON.parse(fs.readFileSync(R + "tests/fixtures/review_rows9b_e1.json", "utf8"));

function boot(path) {
  var inner = fs.readFileSync(path, "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
  var vc = new jsdom.VirtualConsole();
  var dom = new jsdom.JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window;
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("no network")); };
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {};
  w.eval(js);
  return new Promise(function (res) { setTimeout(function () { res(w); }, 50); });
}

// A stand-in library: three passages and two "more", built with Lantern's own prompt builders.
var PASS = [
  { title: "Chemical symbol", text: "A chemical symbol is a notation of one or two letters. The chemical symbol for iron is Fe, from the Latin ferrum." },
  { title: "Substance", text: "A chemical substance is a form of matter with constant chemical composition." },
  { title: "Symbol", text: "A symbol is a mark, sign or word that indicates an idea." }
];
var MORE = [{ title: "Iron", text: "Iron is a chemical element; it has symbol Fe and atomic number 26." }, { title: "Ferrum", text: "Ferrum is Latin for iron." }];
function stub(w, mode, log) {
  var LIB = w.Lantern.library;
  LIB.ready = function () { return mode !== "nolib"; };
  LIB.lookup = function (question, query, opts) {
    if (log) log.push([question, query, opts]);
    if (mode === "throws") throw new Error("library broke");
    if (mode === "null") return Promise.resolve(null);
    if (mode === "reject") return Promise.reject(new Error("rejected"));
    if (mode === "nolib") return Promise.resolve(null);
    var detail = !!(opts && opts.detail), q = query && /\w/.test(query) ? query : question;
    var src = mode === "empty" ? [] : PASS.map(function (p, i) { return { n: i + 1, title: p.title, book: "wiki", bookTitle: "Wikipedia", path: "A/" + p.title, url: "http://x/" + i, text: p.text }; });
    var more = mode === "empty" ? [] : MORE.map(function (p, i) { return { n: src.length + i + 1, title: p.title, book: "wiki", bookTitle: "Wikipedia", path: "A/" + p.title, url: "http://y/" + i, text: p.text }; });
    return Promise.resolve({ query: q, sources: src, detail: detail, book: src.length ? "Wikipedia" : "",
      prompt: src.length ? LIB.prompt(question, src, q, detail) : "", more: more, morePrompt: more.length ? LIB.morePrompt(question, src, more, detail) : "" });
  };
}
function syms(r) { return r ? r.elements.map(function (e) { return e.sym; }).join(",") : "null"; }
function sameSet(a, b) { return a.split(",").sort().join(",") === b.split(",").sort().join(","); }
function wantOK(want, got) { return want.split("|").some(function (w) { return w === got || (w !== "null" && got !== "null" && sameSet(w, got)); }); }
// every figure the sentence states, read back against Lantern.chem
function figuresOK(w, r) {
  if (!r) return "";
  var bad = [];
  r.elements.forEach(function (e) {
    var t = w.Lantern.chem.bySym[e.sym];
    if (!t || t.z !== e.z || t.name !== e.name || t.mass !== e.mass) bad.push(e.sym + " not as Lantern.chem");
    if (r.text.indexOf(t.name + " is a chemical element with the symbol " + t.sym + " and atomic number " + t.z + ".") < 0) bad.push(e.sym + " sentence");
    // final form, 2026-12-10: a whole-number mass in Lantern.chem is no stable isotope: no mass figure, the no-stable-isotope sentence instead
    if (Math.round(t.mass) === t.mass) { if (r.text.indexOf(String(t.mass)) >= 0 || r.text.indexOf("It has no stable isotope, so it has no standard atomic weight.") < 0) bad.push(e.sym + " no-isotope sentence"); }
    else if (r.text.indexOf(String(t.mass)) < 0) bad.push(e.sym + " weight");
  });
  return bad.join("; ");
}

async function lookupCase(w, c, base) {
  var L = w.Lantern, q = c.question, log = [];
  if (!L.elementFact && !/^same-as-src/.test(c.scenario)) return "no ELEMENT_FACTS";
  async function call(mode, query, opts, ww) { ww = ww || w; stub(ww, mode, log); try { return await ww.Lantern.assistLookup(q, query, opts); } catch (e) { return { threw: String(e.message || e) }; } }
  function titles(r) { return r && r.sources ? r.sources.map(function (s) { return s.title; }).join("|") : "none"; }
  function ns(list) { return (list || []).map(function (s) { return s.n; }).join(","); }
  var r, own = "’s periodic table";
  switch (c.scenario) {
    case "nolib": case "throws": case "null": case "reject": case "empty":
      r = await call(c.scenario, "", undefined);
      if (!r || !r.sources) return "got " + JSON.stringify(r);
      return r.sources.length === 1 && /^Iron \(Lantern/.test(r.sources[0].title) && r.sources[0].n === 1 && /\[1\] Iron/.test(r.prompt) &&
        /QUESTION: What is the chemical symbol for iron\?/.test(r.prompt) && /QUOTE \[1\]/.test(r.prompt) && /symbol Fe and atomic number 26/.test(r.prompt) ? "OK" : "got " + titles(r) + " / " + r.prompt;
    case "nolib-detail":
      r = await call("nolib", "", { detail: true });
      return r && r.sources && r.sources.length === 1 && r.detail === true && !/<short answer/.test(r.prompt) ? "OK" : "got " + JSON.stringify(r && r.prompt);
    case "lib3more2": case "lib3more2-detail":
      var det = c.scenario === "lib3more2-detail";
      r = await call("lib", "", det ? { detail: true } : undefined);
      if (!r || !r.sources) return "got " + JSON.stringify(r);
      var msg = [];
      if (titles(r) !== "Iron (Lantern" + own + ")|Chemical symbol|Substance|Symbol") msg.push("titles " + titles(r));
      if (ns(r.sources) !== "1,2,3,4") msg.push("n " + ns(r.sources));
      if (ns(r.more) !== "5,6") msg.push("more n " + ns(r.more));
      if (!/\[1\] Iron \(Lantern/.test(r.prompt) || !/\[2\] Chemical symbol/.test(r.prompt) || !/\[4\] Symbol/.test(r.prompt)) msg.push("prompt numbering");
      if (!/\[5\] Iron\n/.test(r.morePrompt) || !/passages \[1\] to \[6\]/.test(r.morePrompt)) msg.push("morePrompt " + r.morePrompt.slice(0, 80));
      if (det !== /in detail/.test(r.prompt)) msg.push("detail lost");
      if (PASS.some(function (p, i) { return r.sources[i + 1].text !== p.text || r.sources[i + 1].url !== "http://x/" + i; })) msg.push("library passage changed");
      return msg.length ? msg.join("; ") : "OK";
    case "twice":
      var r1 = await call("lib", "", undefined), r2 = await call("lib", "iron element Fe symbol", undefined);
      if (!r1 || !r2 || !r2.sources) return "got null";
      return titles(r2) === titles(r1) && ns(r2.sources) === "1,2,3,4" && r2.query === "iron element Fe symbol" && /searched for: iron element Fe symbol/.test(r2.prompt) ? "OK" : "round2 " + titles(r2) + " q=" + r2.query;
    case "args":
      var o = { detail: true, x: 1 };
      await call("lib", "my words", o);
      var a = log[log.length - 1];
      return a && a[0] === q && a[1] === "my words" && a[2] === o ? "OK" : "library got " + JSON.stringify(a);
    case "same-as-src": case "same-as-src-nolib":
      var mode = c.scenario === "same-as-src" ? "lib" : "nolib";
      var x = JSON.stringify(await call(mode, "", undefined)), y = JSON.stringify(await call(mode, "", undefined, base));
      var f = L.elementFact ? syms(L.elementFact(q)) : "null";
      return x === y && f === "null" ? "OK" : "differs: fact=" + f + " " + x.slice(0, 120) + " vs " + y.slice(0, 120);
  }
  return "unknown scenario";
}
async function verifyCase(w, c) {
  var L = w.Lantern;
  stub(w, "lib");
  var lk = await L.assistLookup(c.question, "", undefined);
  if (!lk || !lk.sources) return { got: "no sources", ok: false };
  if (c.scenario === "verify") {
    var v = L.libraryVerify(c.input, lk.sources, c.question);
    var got = v.ok ? "ok" : "not ok: " + (v.problems[0] || "");
    return { got: got, ok: c.want === "ok" ? v.ok : !v.ok };
  }
  var item = L.aiBench.questions("b").filter(function (x) { return x.id === "iron-symbol-b"; })[0];
  var g = L.aiBench.grade(item, c.input, { sources: lk.sources });
  return { got: g.pass ? "pass" : "fail: " + g.why, ok: c.want === "pass" ? g.pass : !g.pass };
}

// an open case (accepted as open by the lead after review 1, 2026-12-10: "open": true, "open_why") is printed "open" and
// counted, not failed; an open case that passes is a FAIL, so the flag cannot hide a change.
(async function () {
  var w = await boot(SRC), base = SRC === BASE ? w : await boot(BASE), out = [], fails = 0, opens = 0;
  for (var i = 0; i < FIX.cases.length; i++) {
    var c = FIX.cases[i], got = "", ok = false;
    try {
      if (c.type === "fact") {
        if (typeof w.Lantern.elementFact !== "function") { got = "no ELEMENT_FACTS"; }
        else { var r = w.Lantern.elementFact(c.question); got = syms(r); ok = wantOK(c.want, got); var fb = figuresOK(w, r); if (fb) { ok = false; got += " (" + fb + ")"; } }
      } else if (c.type === "memory") {
        if (typeof w.Lantern.elementFact !== "function") { got = "no ELEMENT_FACTS"; }
        else {
          var m = w.Lantern.elementFact(c.question);
          if (!m) got = "null";
          else {
            var e = m.elements[0], none = / no standard atomic weight; the mass number of its most stable isotope is (\d+)/.exec(m.text), sw = / standard atomic weight is ([\d.]+)\./.exec(m.text);
            got = e.sym + " " + e.z + " " + (none ? "none " + none[1] : sw ? sw[1] : "?");
          }
          var wp = c.want.split(" "), gp = got.split(" ");
          ok = gp[0] === wp[0] && gp[1] === wp[1] && (wp[2] === "none" ? gp[2] === "none" && gp[3] === wp[3] : Math.abs(Number(gp[2]) - Number(wp[2])) < 1e-9);
        }
      } else if (c.type === "lookup") {
        got = await lookupCase(w, c, base); ok = got === "OK";
      } else if (c.type === "verify") {
        if (typeof w.Lantern.elementFact !== "function") got = "no ELEMENT_FACTS";
        else { var vr = await verifyCase(w, c); got = vr.got; ok = vr.ok; }
      }
    } catch (e) { got = "threw: " + (e && e.message); ok = false; }
    var head = ok ? "ok   " : "FAIL ", note = "";
    if (c.open && ok) { head = "FAIL "; note = "  -- open case passes: remove the flag"; }
    else if (c.open) { head = "open "; note = "  -- " + (c.open_why || ""); }
    if (head === "FAIL ") fails++; else if (head === "open ") opens++;
    console.log(head + c.n + " [" + c.kind + "] " + c.question + (c.type !== "fact" ? " :: " + String(c.input).split("\n")[0] : "") + " -> " + got + (ok && !c.open ? "" : "  (want " + c.want + ")") + note);
    out.push({ n: c.n, got: got, ok: ok });
  }
  if (process.env.REVIEW_OUT) fs.writeFileSync(process.env.REVIEW_OUT, JSON.stringify(out, null, 1));
  if (fails) { console.log(fails + " of " + FIX.cases.length + " REVIEW ROWS9B E1 CHECKS FAIL"); process.exit(1); }
  // (1.24.59, the lead) process.exit() does not wait for a pipe: in one whole run of npm test 14,247 of this suite's 22,832
  // characters arrived and the PASS line was not among them (status 0). The line is written, and the exit waits for it.
  process.stdout.write("ALL REVIEW ROWS9B E1 CHECKS PASS (" + FIX.cases.length + ", " + opens + " open)\n", function () { process.exit(0); });
})();
