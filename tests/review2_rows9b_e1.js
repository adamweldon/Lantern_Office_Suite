// review2_rows9b_e1.js -- the second review of ELEMENT_FACTS (Lantern.elementFact and its wrap of
// Lantern.assistLookup), 2026-12-10, by a reviewer who did not write the rule. Replays
// tests/fixtures/review2_rows9b_e1.json against src/lantern.inner.html, or the page source named by
// LANTERN_SRC. WRITE_GOT=1 writes each case's "got" and "ok" back into the fixture.
"use strict";
var path = require("path"), fs = require("fs");
var ROOT = path.join(__dirname, "..");
var jsdom = require(path.join(ROOT, "node_modules", "jsdom"));
var FIX = path.join(__dirname, "fixtures", "review2_rows9b_e1.json");
var SRC = process.env.LANTERN_SRC || path.join(ROOT, "src", "lantern.inner.html");

function boot(file) {
  var inner = fs.readFileSync(file, "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
  var vc = new jsdom.VirtualConsole();
  var dom = new jsdom.JSDOM("<!DOCTYPE html><html><body></body></html>",
    { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window;
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("no network")); };
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {}; w.alert = function () {};
  w.eval(js);
  return new Promise(function (res) { setTimeout(function () { res({ w: w, L: w.Lantern }); }, 50); });
}

var LIBSRC = [
  { n: 1, title: "Iron", book: "wiki", bookTitle: "Wikipedia", path: "A/Iron", url: "x", text: "Iron is a chemical element; it has symbol Fe (from Latin ferrum) and atomic number 26. It is a metal." },
  { n: 2, title: "Iron Age", book: "wiki", bookTitle: "Wikipedia", path: "A/Iron_Age", url: "x", text: "The Iron Age is the final epoch of the three historical metal ages." },
  { n: 3, title: "Steel", book: "wiki", bookTitle: "Wikipedia", path: "A/Steel", url: "x", text: "Steel is an alloy of iron and carbon." }];
var LIBMORE = [{ n: 4, title: "Ferrum", book: "wiki", bookTitle: "Wikipedia", path: "A/Ferrum", url: "x", text: "Ferrum is the Latin word for iron." }];

function syms(f) { return f ? f.elements.map(function (e) { return e.sym; }).join(",") : "null"; }

boot(SRC).then(async function (X) {
  var L = X.L, w = X.w, fx = JSON.parse(fs.readFileSync(FIX, "utf8")), bad = 0, n = 0, opens = 0;
  var LIB = L.library || {}, calls = [];
  // the library, stubbed under the original assistLookup (it calls LIB.ready() and LIB.lookup at call time)
  function stub(mode) {
    calls = [];
    LIB.ready = function () { return mode !== "none"; };
    LIB.lookup = function (q, query, opts) {
      calls.push({ q: q, query: query, opts: opts });
      if (mode === "null") return Promise.resolve(null);
      if (mode === "throw") throw new Error("library broke");
      if (mode === "reject") return Promise.reject(new Error("library broke"));
      if (mode === "empty") return Promise.resolve({ query: query || q, sources: [], more: [], prompt: "", morePrompt: "" });
      var s = LIBSRC.map(function (x) { var c = {}, k; for (k in x) c[k] = x[k]; return c; });
      var m = mode === "more" ? LIBMORE.map(function (x) { var c = {}, k; for (k in x) c[k] = x[k]; return c; }) : [];
      var out = { query: query || q, sources: s, detail: !!(opts && opts.detail), book: "Wikipedia", more: m,
        prompt: LIB.prompt ? LIB.prompt(q, s, query || q, opts && opts.detail) : "P", morePrompt: m.length && LIB.morePrompt ? LIB.morePrompt(q, s, m, false) : "" };
      stub.last = out;
      return Promise.resolve(out);
    };
  }
  function item(id) {
    var all = L.aiBench.questions("a").concat(L.aiBench.questions("b"));
    return all.filter(function (x) { return x.id === id; })[0];
  }
  function ownOnly(lk, q, name) {
    return lk && lk.sources && lk.sources.length === 1 && lk.sources[0].n === 1 && new RegExp("^" + name + " is a chemical element").test(lk.sources[0].text) &&
      /\[1\] /.test(lk.prompt) && lk.prompt.indexOf("QUESTION: " + q) >= 0;
  }
  async function scenario(c) {
    var q = c.question, inp = c.input, lk, g, it;
    if (typeof L.elementFact !== "function") return "no Lantern.elementFact";
    if (/^library stub returns 3 passages: result/.test(inp)) {
      stub("three"); var p = L.assistLookup(q, "", {}); lk = await p;
      return lk === stub.last ? "same" : "changed";
    }
    if (/^library stub returns 3 passages \+ 1 more/.test(inp)) {
      stub("more"); lk = await L.assistLookup(q, "", {});
      var t = lk && lk.sources ? lk.sources.map(function (s) { return s.n + ":" + s.title; }).join("|") : "none";
      var mt = lk && lk.more ? lk.more.map(function (s) { return s.n + ":" + s.title; }).join("|") : "none";
      var okk = /^1:Iron \(/.test(t) && /\|2:Iron\|3:Iron Age\|4:Steel$/.test(t) && mt === "5:Ferrum" &&
        lk.prompt.indexOf("[2] Iron\n") >= 0 && lk.prompt.indexOf("[4] Steel") >= 0 && /\[1\] to \[5\]/.test(lk.morePrompt) && lk.morePrompt.indexOf("[5] Ferrum") >= 0;
      return okk ? "ok" : "sources " + t + "; more " + mt;
    }
    if (c.kind === "grade") {
      it = item(/gold/.test(q) ? "gold-symbol" : "iron-symbol-b");
      stub(/no library/.test(inp) ? "none" : "three"); lk = await L.assistLookup(q, "", {});
      var reply = /quoting \[1\]/.test(inp) && /gold/.test(q) ? "ANSWER: The chemical symbol for gold is Au [1].\nQUOTE [1]: Gold is a chemical element with the symbol Au and atomic number 79." :
        /quoting \[1\]/.test(inp) ? "ANSWER: The chemical symbol for iron is Fe [1].\nQUOTE [1]: Iron is a chemical element with the symbol Fe and atomic number 26." :
        /passage \[2\]/.test(inp) ? "ANSWER: The chemical symbol for iron is Fe [2].\nQUOTE [2]: Iron is a chemical element; it has symbol Fe (from Latin ferrum) and atomic number 26." :
        "ANSWER: The chemical symbol for iron is Ir [1].\nQUOTE [1]: Iron is a chemical element with the symbol Fe and atomic number 26.";
      g = L.aiBench.grade(it, reply, { sources: lk && lk.sources });
      return g.pass ? "pass" : "fail";
    }
    if (/^no library \(ready false\)/.test(inp)) { stub("none"); lk = await L.assistLookup(q, "", {}); return ownOnly(lk, q, "Iron") ? "ok" : JSON.stringify(lk).slice(0, 120); }
    if (/^no library: null/.test(inp)) { stub("none"); lk = await L.assistLookup(q, "", {}); return lk === null ? "null" : JSON.stringify(lk).slice(0, 120); }
    if (/^library returns null/.test(inp)) { stub("null"); lk = await L.assistLookup(q, "", {}); return ownOnly(lk, q, "Iron") ? "ok" : JSON.stringify(lk).slice(0, 120); }
    if (/^library returns sources: \[\]/.test(inp)) { stub("empty"); lk = await L.assistLookup(q, "", {}); return ownOnly(lk, q, "Iron") ? "ok" : JSON.stringify(lk).slice(0, 120); }
    if (/^library throws: the table/.test(inp)) { stub("throw"); try { lk = await L.assistLookup(q, "", {}); } catch (e) { return "threw"; } return ownOnly(lk, q, "Iron") ? "ok" : JSON.stringify(lk).slice(0, 120); }
    if (/^library throws: it still/.test(inp)) { stub("throw"); try { lk = L.assistLookup(q, "", {}); } catch (e) { return "throws"; } try { await lk; } catch (e) { return "rejects"; } return "returned"; }
    if (/^library rejects: the table/.test(inp)) { stub("reject"); try { lk = await L.assistLookup(q, "", {}); } catch (e) { return "rejected"; } return ownOnly(lk, q, "Iron") ? "ok" : JSON.stringify(lk).slice(0, 120); }
    if (/^library rejects: still/.test(inp)) { stub("reject"); try { lk = await L.assistLookup(q, "", {}); } catch (e) { return "rejects"; } return "resolved"; }
    if (/^second call/.test(inp)) {
      stub("three"); await L.assistLookup(q, "", {}); lk = await L.assistLookup(q, "iron element Fe", { detail: true });
      var last = calls[calls.length - 1];
      var good = last && last.query === "iron element Fe" && last.opts && last.opts.detail === true && last.q === q &&
        lk && lk.sources && lk.sources[0].n === 1 && /^Iron is a chemical element/.test(lk.sources[0].text) && lk.sources.length === 4 && lk.sources[3].title === "Steel";
      return good ? "ok" : "call " + JSON.stringify(last && { query: last.query, opts: last.opts }) + " sources " + (lk && lk.sources ? lk.sources.length : 0);
    }
    if (c.kind === "figures") {
      var wrong = [];
      L.chem.elements.forEach(function (e) {
        var f = L.elementFact("What is the atomic weight of " + e.name + "?");
        if (!f) { wrong.push(e.sym + ":none"); return; }
        var tx = f.text;
        // final form, 2026-12-10: a whole-number mass in Lantern.chem is no stable isotope: the sentence says so and gives no mass figure
        var whole = Math.round(e.mass) === e.mass;
        if (f.elements.length !== 1 || f.elements[0].sym !== e.sym || tx.indexOf(e.name + " is a chemical element with the symbol " + e.sym + " and atomic number " + e.z + ".") !== 0 ||
          (whole ? tx.indexOf("It has no stable isotope, so it has no standard atomic weight.") < 0 : tx.indexOf(" " + String(e.mass) + ".") < 0)) wrong.push(e.sym);
        (tx.match(/\d+(?:\.\d+)?/g) || []).forEach(function (num) { if (num !== String(e.z) && (whole || num !== String(e.mass))) wrong.push(e.sym + ":" + num); });
      });
      return wrong.length ? wrong.join(" ") : "ok";
    }
    if (c.kind === "bench") {
      var hits = [];
      ["a", "b"].forEach(function (s) { L.aiBench.questions(s).forEach(function (x) { var f = L.elementFact(x.q); if (f) hits.push(x.id + ":" + syms(f)); }); });
      return hits.join(",");
    }
    return "unknown scenario";
  }
  for (var i = 0; i < fx.cases.length; i++) {
    var c = fx.cases[i], got;
    try {
      if (c.input === "Lantern.elementFact(question)") got = typeof L.elementFact === "function" ? syms(L.elementFact(c.question)) : "no Lantern.elementFact";
      else got = await scenario(c);
    } catch (e) { got = "threw: " + ((e && e.message) || e); }
    var ok = got === c.want, head = ok ? "ok   " : "FAIL ", note = "";
    // an open case (accepted as open by the lead after round 3, 2026-12-10: "open": true, "open_why") is printed "open" and
    // counted, not failed; an open case that passes is a FAIL, so the flag cannot hide a change.
    if (c.open && ok) { head = "FAIL "; note = "  -- open case passes: remove the flag"; }
    else if (c.open) { head = "open "; note = "  -- " + (c.open_why || ""); }
    n++; if (head === "FAIL ") bad++; else if (head === "open ") opens++;
    console.log(head + c.n + " [" + c.kind + "] " + c.question + " -> " + got + (ok && !c.open ? "" : " (want " + c.want + ")") + note);
    if (process.env.WRITE_GOT) {
      c.got = got; c.ok = ok;
      if (!ok) c.why = c.note || (c.kind === "miss" ? "a plain wording it does not act on" : "got " + got + ", want " + c.want);
      else delete c.why;
    }
  }
  if (process.env.WRITE_GOT) fs.writeFileSync(FIX, JSON.stringify(fx, null, 1) + "\n");
  if (bad) { console.log(bad + " of " + n + " REVIEW2 ROWS9B E1 CHECKS FAIL"); process.exit(1); }
  console.log("ALL REVIEW2 ROWS9B E1 CHECKS PASS (" + n + ", " + opens + " open)"); process.exit(0);
}).catch(function (e) { console.log("FAIL boot: " + e); process.exit(1); });
