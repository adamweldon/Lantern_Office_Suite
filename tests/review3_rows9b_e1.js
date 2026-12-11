// Review 3 of ELEMENT_FACTS (Lantern.elementFact and its wrapper of Lantern.assistLookup), 2026-12-10.
// Replays tests/fixtures/review3_rows9b_e1.json against src/lantern.inner.html (or LANTERN_SRC).
// acts-right: the sentence names each wanted element with its symbol and atomic number, and states its standard
// atomic weight, or (no standard weight; final form, 2026-12-10) says it has no stable isotope and gives no mass figure; silent: null;
// wrapper-unchanged: the page's assistLookup with a stubbed library gives the same result as a page with the
// wrapper (src/lantern.inner.html) -- and errors pass through; wrapper-numbering: own passage [1], the
// library's after it renumbered; grade: the item's want pattern as tests/bench_set_b.js uses it, and L.aiBench.grade identical to src. WRITE_GOT=1 writes "got".
"use strict";
var R = __dirname + "/../";
var fs = require("fs");
var JSDOM = require(R + "node_modules/jsdom").JSDOM, VirtualConsole = require(R + "node_modules/jsdom").VirtualConsole;
var SRC = process.env.LANTERN_SRC || (R + "src/lantern.inner.html");
var FX = R + "tests/fixtures/review3_rows9b_e1.json";
var fx = JSON.parse(fs.readFileSync(FX, "utf8"));
function boot(path) {
  var JS = fs.readFileSync(path, "utf8").match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
  var w = dom.window;
  w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("no network")); };
  w.eval(JS);
  var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
  return w;
}
var SOURCES = [{ n: 1, title: "Iron", book: "wp", bookTitle: "Wikipedia", path: "A/Iron", url: "u1", text: "Iron is a chemical element." },
  { n: 2, title: "Steel", book: "wp", bookTitle: "Wikipedia", path: "A/Steel", url: "u2", text: "Steel is an alloy." },
  { n: 3, title: "Rust", book: "wp", bookTitle: "Wikipedia", path: "A/Rust", url: "u3", text: "Rust is iron oxide." }];
var MORE = [{ n: 4, title: "Iron (element)", book: "wp", bookTitle: "Wikipedia", path: "A/I2", url: "u4", text: "Fe, 26." }];
function stub(L, mode) {
  var LIB = L.library;
  LIB.ready = function () { return mode !== "notready"; };
  LIB.lookup = function (q, qq, o) {
    if (mode === "reject") return Promise.reject(new Error("boom"));
    if (mode === "throw") throw new Error("sync");
    var s = JSON.parse(JSON.stringify(SOURCES)), m = JSON.parse(JSON.stringify(MORE)), d = !!(o && o.detail);
    return Promise.resolve({ query: qq || q, sources: s, detail: d, book: "Wikipedia", prompt: LIB.prompt(q, s, qq || q, d), more: m, morePrompt: LIB.morePrompt(q, s, m, d) });
  };
}
function call(L, q, d) {
  try { return Promise.resolve(L.assistLookup(q, "iron", { detail: d })).then(function (v) { return JSON.stringify({ v: v }); }, function (e) { return JSON.stringify({ err: e.message }); }); }
  catch (e) { return Promise.resolve(JSON.stringify({ sync: e.message })); }
}
var w = boot(SRC), wRef = boot(R + "src/lantern.inner.html");
setTimeout(async function () {
  var L = w.Lantern, LR = wRef.Lantern, fails = 0, opens = 0;
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b"));
  for (var i = 0; i < fx.cases.length; i++) {
    var c = fx.cases[i], ok = false, got = "";
    try {
      if (c.kind === "acts-right" || c.kind === "silent") {
        if (typeof L.elementFact !== "function") throw new Error("no Lantern.elementFact");
        var r = L.elementFact(c.question);
        got = r ? r.text : "null";
        if (!c.want) ok = r === null;
        else ok = !!r && r.elements.length === c.want.length && c.want.every(function (e) {
          var t = r.text;
          // final form, 2026-12-10: an element with no standard weight is given no mass figure and no isotope claim:
          // its sentence is "...symbol X and atomic number Z. It has no stable isotope, so it has no standard atomic weight." and no other number
          if (!e.w) return t.indexOf("symbol " + e.sym + " and atomic number " + e.z + ". It has no stable isotope, so it has no standard atomic weight.") >= 0 &&
            !/mass number|most stable isotope|longest-lived/.test(t) && (t.match(/\d+(?:\.\d+)?/g) || []).every(function (num) { return r.elements.some(function (x) { return num === String(x.z) || (x.mass !== Math.round(x.mass) && num === String(x.mass)); }); });
          var m = new RegExp("symbol " + e.sym + " and atomic number " + e.z + "\\.\\s*(It has no standard atomic weight; the mass number of its most stable isotope is (\\d+)|Its standard atomic weight is ([0-9.]+))\\.").exec(t);
          if (!m) return false;
          return e.w ? m[3] === e.w : String(e.iso) === m[2];
        });
      } else if (c.kind === "wrapper-unchanged") {
        if (typeof L.elementFact !== "function") throw new Error("no Lantern.elementFact");
        var bad = [];
        for (var mode of ["ok", "reject", "throw", "notready"]) for (var d of [false, true]) {
          stub(L, mode); stub(LR, mode);
          var a = await call(L, c.question, d), b = await call(LR, c.question, d);
          if (a !== b) bad.push(mode + (d ? "/detail" : ""));
        }
        ok = !bad.length; got = ok ? "identical" : "differs: " + bad.join(", ");
      } else if (c.kind === "wrapper-numbering") {
        if (typeof L.elementFact !== "function") throw new Error("no Lantern.elementFact");
        stub(L, "ok");
        var v = JSON.parse(await call(L, c.question, false)).v;
        var ns = v.sources.map(function (s) { return s.n; }).join(","), mn = v.more.map(function (s) { return s.n; }).join(",");
        var textsKept = v.sources.slice(1).map(function (s) { return s.text; }).join("|") === SOURCES.map(function (s) { return s.text; }).join("|");
        ok = v.sources[0].own === true && ns === "1,2,3,4" && mn === "5" && textsKept && /\[1\][^\n]*periodic table/.test(v.prompt) && /\[4\] Rust/.test(v.prompt) && /passages \[1\] to \[5\]/.test(v.morePrompt);
        got = "sources " + ns + "; more " + mn + "; texts kept " + textsKept;
      } else if (c.kind === "grade") {
        var it = Q.filter(function (x) { return x.id === c.question; })[0];
        var itR = LR.aiBench.questions("b").concat(LR.aiBench.questions("a")).filter(function (x) { return x.id === c.question; })[0];
        var same = ["", "ANSWER: "].every(function (pre) { return JSON.stringify(L.aiBench.grade(it, pre + c.input, {})) === JSON.stringify(LR.aiBench.grade(itR, pre + c.input, {})); });
        got = (new RegExp(it.want, "i").test(c.input) ? "pass" : "fail") + (same ? "" : " (grade differs from src)"); ok = got === c.want;
      }
    } catch (er) { ok = false; got = "ERROR " + er.message; }
    // an open case ("open": true, "open_why") is printed "open" and counted, not failed; an open case that passes is a FAIL,
    // so the flag cannot hide a change.
    var head = ok ? "ok   " : "FAIL ", note = ok ? "" : " -> " + String(got).slice(0, 220);
    if (c.open && ok) { head = "FAIL "; note = " -- open case passes: remove the flag"; }
    else if (c.open) { head = "open "; note += " -- " + (c.open_why || ""); }
    if (head === "FAIL ") fails++; else if (head === "open ") opens++;
    console.log(head + c.n + " " + c.kind + " " + c.question + note);
    c.got = got; c.ok = ok;
  }
  if (process.env.WRITE_GOT) fs.writeFileSync(FX, JSON.stringify(fx, null, 1));
  if (fails) { console.log(fails + " of " + fx.cases.length + " REVIEW3 ROWS9B E1 CHECKS FAIL"); process.exit(1); }
  console.log("ALL REVIEW3 ROWS9B E1 CHECKS PASS (" + fx.cases.length + ", " + opens + " open)"); process.exit(0);
}, 120);
