// cards_boot.js -- the shared start of tests/cards_orbit.js and tests/cards_travel.js (1.24.54): Lantern's classic
// script in jsdom, and the guard both keep: every bench question of sets A and B held against the cards
// Lantern.assist.match gave it on the untouched 1.24.53 (tests/fixtures/cards_match_1.24.53.json).
//   node tests/cards_boot.js --record [inner html]   writes that fixture from the tree given (done once, on 1.24.53)
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var BASE = path.join(__dirname, "fixtures", "cards_match_1.24.53.json");
exports.boot = function (src) {
  var inner = fs.readFileSync(src || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
  var js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
  var vc = new VirtualConsole(); vc.on("jsdomError", function () {});
  var dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window; w.HTMLCanvasElement.prototype.getContext = function () { return null; }; w.fetch = function () { return Promise.reject(new Error("no network")); };
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {};
  w.eval(js);
  return w;
};
exports.ids = function (L, q) { try { return L.assist.match(q).map(function (c) { return c.id; }); } catch (e) { return ["THROW " + e.message]; } };
exports.questions = function (L) {
  return L.aiBench.questions("a").concat(L.aiBench.questions("b")).filter(function (it) { return it && typeof it.q === "string" && (it.cat === "tool" || it.cat === "multi" || it.cat === "fact" || it.cat === "unknown"); });
};
// the guard: [id, was, is] for every question whose cards differ by more than the cards named as allowed
exports.guard = function (L, allowed) {
  var base = JSON.parse(fs.readFileSync(BASE, "utf8")), bad = [], n = 0, moved = [];
  function free(id) { return allowed.some(function (a) { return typeof a === "string" ? a === id : a.test(id); }); }
  exports.questions(L).forEach(function (it) {
    if (!(it.id in base)) return;
    n++;
    var was = base[it.id], is = exports.ids(L, it.q);
    if (JSON.stringify(was) === JSON.stringify(is)) return;
    moved.push(it.id);
    // (mended by the lead, 1.24.61) an electricity-bill question that had total-cost alone is given the electricity-bill card alone
    // (AI_ENERGY_COST, meant: tests/energy_bill_card.js holds which questions get it); no other move is let through by this.
    if (was.length === 1 && was[0] === "total-cost" && is.length === 1 && /^energy-cost(-two)?$/.test(is[0])) return;
    if (was.length === 0 && is.length === 1 && is[0] === "supply-days") return;
    // (mended by the lead, 1.24.63) a question of some dozens of one thing that had total-cost alone is given the dozen card alone
    // (AI_DOZENS, meant: tests/dozen_grammar.js holds which questions get it).
    if (was.length === 1 && was[0] === "total-cost" && is.length === 1 && is[0] === "dozen-cost") return;
    var a = was.filter(function (x) { return !free(x); }), b = is.filter(function (x) { return !free(x); });
    if (JSON.stringify(a) !== JSON.stringify(b)) bad.push([it.id, was, is]);
  });
  return { n: n, bad: bad, moved: moved };
};
if (require.main === module && process.argv.indexOf("--record") >= 0) {
  var src = process.argv.filter(function (a, i) { return i > 1 && a !== "--record"; })[0];
  var w = exports.boot(src);
  setTimeout(function () {
    var L = w.Lantern, out = {};
    exports.questions(L).forEach(function (it) { out[it.id] = exports.ids(L, it.q); });
    fs.writeFileSync(BASE, JSON.stringify(out, null, 0).replace(/\],"/g, "],\n\"") + "\n");
    console.log("recorded " + Object.keys(out).length + " questions of Lantern " + L.version + " in " + BASE);
    process.exit(0);
  }, 300);
}
