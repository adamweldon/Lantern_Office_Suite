// review_energy_1261.js -- an independent review of the electricity-bill cards of 1.24.61 (AI_ENERGY_COST and its shelf
// in LIBRARY_CATALOG), written by a reviewer who did not write them. Its inputs are its own: 911 questions, each labelled
// before it was run (tests/fixtures/review_energy_1261/cases.json):
//   kind "E": an electricity-bill question. "expect" is the cost by the reviewer's own arithmetic, or null where no line
//             of the card is the answer (another thing asked, a currency changed, a number that could be read two ways,
//             a name that is not a consumer): there the card must not be shown.
//   kind "C": a question of another kind (a cost that is not electricity, electricity that is not a bill, other recipes).
//   kind "S": a lesson question; its search scores (top ten, to the ninth decimal) and sure passages.
// Each case carries 1.24.60's outcome (cards with their lines, the catalog's route; search scores), recorded once from
// the untouched 1.24.60 source; this test never reads git.
//   A  harmful: an energy card shown (or parse not null) where expect is null, or its line, filled with parse()'s values,
//      does not give expect;
//   C  changed elsewhere: no energy card, and the cards or the route are not 1.24.60's; an energy card shown and the
//      route not shelf 2.1 by card-one; a search score or passage moved; with AI_ENERGY_COST cut out, anything not
//      1.24.60's; a throw; a question that takes over 50 ms (the best of three);
//   D  a fair question (expect a number) given no energy card: a safe miss, counted.
// (1.24.67) The Voice tile and its help page moved the search scores of 99 of the 100 lesson questions. What a card did to
// the search is asked with those two entries taken out (tests/voice_entries_1267.js), of the page and of the page with
// AI_ENERGY_COST cut out, and there every score is 1.24.60's again; the sure passages, and all else, on the whole page.
// node tests/review_energy_1261.js [inner html]  (default src/lantern.inner.html)
// Ends "ALL REVIEW ENERGY 1.24.61 CHECKS PASS" when A and C are 0, else "<n> REVIEW ENERGY 1.24.61 FAILURES".
"use strict";
var fs = require("fs"), path = require("path"), os = require("os");
var T = require("./cards_boot.js"), VE = require("./voice_entries_1267.js");
var SRC = path.resolve(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"));
var FIX = path.join(__dirname, "fixtures", "review_energy_1261", "cases.json");
var RECORD = process.argv.indexOf("--record-base") >= 0, WRITE = process.argv.indexOf("--write-outcomes") >= 0;
var cases = JSON.parse(fs.readFileSync(FIX, "utf8"));
var src = fs.readFileSync(SRC, "utf8");
var TMP = fs.mkdtempSync(path.join(os.tmpdir(), "review_energy_1261_"));
var dropped = src.replace(/\n\/\/ MODULE: AI_ENERGY_COST - START[\s\S]*?\/\/ MODULE: AI_ENERGY_COST - END\n/, "\n");
fs.writeFileSync(path.join(TMP, "dropped.html"), dropped);
var w = T.boot(SRC), wd = RECORD ? null : T.boot(path.join(TMP, "dropped.html")), wv = null, wdv = null;
if (!RECORD) {
  fs.writeFileSync(path.join(TMP, "novoice.html"), VE.cut(src)); fs.writeFileSync(path.join(TMP, "dropped_novoice.html"), VE.cut(dropped));
  wv = T.boot(path.join(TMP, "novoice.html")); wdv = T.boot(path.join(TMP, "dropped_novoice.html"));
}
function J(x) { return JSON.stringify(x); }
var EC = /^energy-cost(-two)?$/;
function cardsOf(L, q) { try { return L.assist.match(q).map(function (c) { return [String(c.id), String(c.compose || "")]; }); } catch (e) { return [["THROW " + e.message, ""]]; } }
function routeOf(L, q) { try { return L.catalog.route(q); } catch (e) { return { err: e.message }; } }
function top(L, q) { try { return (L.suite.search(q, { max: 10 }) || []).slice(0, 10).map(function (h) { return [h.e.kind, h.e.id, Math.round(h.s * 1e9) / 1e9, h.strong]; }); } catch (e) { return ["THROW " + e.message]; } }
function sure(L, q) { try { return (L.suite.passages(q, q, { detail: true, max: 3, strong: true }) || []).map(function (p) { return p.kind + "/" + p.key; }); } catch (e) { return ["THROW " + e.message]; } }
function outcome(L, c) {
  if (c.kind === "S") return { top: top(L, c.q), sure: sure(L, c.q) };
  return { cards: cardsOf(L, c.q), route: routeOf(L, c.q) };
}
setTimeout(function () {
  var L = w.Lantern;
  if (RECORD) {
    cases.forEach(function (c) { c.base = outcome(L, c); });
    fs.writeFileSync(FIX, "[\n" + cases.map(function (c) { return J(c); }).join(",\n") + "\n]\n");
    console.log("recorded 1.24.60's outcome of " + cases.length + " cases from " + SRC);
    process.exit(0);
  }
  var LD = wd.Lantern, A = L.assist, harm = [], changed = [], miss = [], shown = 0, fairShown = 0, n = { E: 0, C: 0, S: 0 }, slow = [];
  function fillLine(card, v) { var s = String(card.compose); Object.keys(v).forEach(function (k) { s = s.split("{" + k + "}").join(String(v[k])); }); return s; }
  var cardById = {}; (L.assistCards || []).forEach(function (c) { if (EC.test(String(c.id))) cardById[c.id] = c; });
  var LV = wv.Lantern, LDV = wdv.Lantern;
  [[L, LV, "the page"], [LD, LDV, "the page with AI_ENERGY_COST cut out"]].forEach(function (p) {
    var a = VE.ents(p[0].suite), b = VE.ents(p[1].suite), good = VE.only(a, b);
    console.log((good ? "ok   " : "FAIL ") + "for the search scores, of " + p[2] + ": " + VE.said);
    if (!good) changed.push([0, "entries", "not the Voice's two alone, " + p[2], VE.differ(a, b)]);
  });
  cases.forEach(function (c) {
    n[c.kind]++;
    var t0 = Date.now(), is = outcome(L, c), ms = Date.now() - t0;
    if (ms > 50) { var best = ms; for (var r = 0; r < 2; r++) { t0 = Date.now(); outcome(L, c); best = Math.min(best, Date.now() - t0); } ms = best; }
    var res = { ms: ms };
    if (ms > 50) { slow.push([c.n, ms]); changed.push([c.n, c.label, "slow " + ms + " ms"]); }
    if (c.kind === "S") {
      if (/^THROW/.test(String(is.top[0]))) changed.push([c.n, c.label, "throws", is.top]);   // the whole page
      var base = c.base; is.top = top(LV, c.q);
      if (J(is) !== J(base)) changed.push([c.n, c.label, "search moved", c.q]);
      var isd = { top: top(LDV, c.q), sure: sure(LD, c.q) }; if (J(isd) !== J(base)) changed.push([c.n, c.label, "dropped: search not 1.24.60's", c.q]);
      res.same = J(is) === J(base);
      c.outcome = res; return;
    }
    var p = null; try { p = L.aiEnergyCost ? L.aiEnergyCost.parse(c.q) : null; } catch (e) { p = { err: e.message }; }
    var ids = is.cards.map(function (x) { return x[0]; }), en = ids.filter(function (x) { return EC.test(x); });
    var line = "", val = null;
    if (p && p.card && cardById[p.card]) { line = fillLine(cardById[p.card], p.values); try { val = A.run(line).value; } catch (e) { val = "THROW"; } }
    res.cards = ids; res.parse = p ? (p.values || p) : null; res.line = line; res.value = val;
    if (ids.some(function (x) { return /^THROW/.test(x); }) || (p && p.err)) changed.push([c.n, c.label, "throws", ids, p]);
    if (en.length || p) {
      shown++;
      var right = c.kind === "E" && typeof c.expect === "number" && typeof val === "number" && Math.abs(val - c.expect) <= 1e-9 * Math.max(1, Math.abs(c.expect)) && en.length === 1 && p && en[0] === p.card;
      if (!right) harm.push([c.n, c.label, c.q, line, val, c.expect]);
      else fairShown++;
      var rt = is.route;
      if (!(rt.shelf === "2.1" && rt.ev === "card-one" && rt.band === "sure")) changed.push([c.n, c.label, "energy shown, route not 2.1 card-one sure", rt]);
      if (ids.indexOf("total-cost") >= 0) changed.push([c.n, c.label, "energy shown beside total-cost", ids]);
    } else {
      if (J(is.cards) !== J(c.base.cards)) changed.push([c.n, c.label, "cards not 1.24.60's", c.q, c.base.cards.map(function (x) { return x[0]; }), ids]);
      if (J(is.route) !== J(c.base.route)) changed.push([c.n, c.label, "route not 1.24.60's", c.q, c.base.route, is.route]);
      if (c.kind === "E" && typeof c.expect === "number") miss.push([c.n, c.label]);
    }
    var d = outcome(LD, c);
    if (J(d) !== J(c.base)) changed.push([c.n, c.label, "dropped: not 1.24.60's", c.q]);
    res.harmful = harm.length && harm[harm.length - 1][0] === c.n;
    res.missed = miss.length && miss[miss.length - 1][0] === c.n;
    c.outcome = res;
  });
  if (L.aiEnergyCost && LD.aiEnergyCost) changed.push([0, "droppable", "Lantern.aiEnergyCost still there with the module cut out"]);
  console.log("inputs: " + cases.length + " (" + n.E + " electricity-bill, " + n.C + " other kinds, " + n.S + " lesson searches)");
  console.log("A. energy card shown (or parse not null): " + shown + "; right: " + fairShown + "; HARMFUL: " + harm.length);
  harm.forEach(function (h) { console.log("HARM #" + h[0] + " [" + h[1] + "] " + J(h[2]) + "\n     line " + h[3] + " = " + h[4] + "; right: " + (h[5] === null ? "no card (no line of this card is the answer)" : h[5])); });
  console.log("C. changed elsewhere (cards, route, search, droppability, throws, over 50 ms): " + changed.length);
  changed.slice(0, 40).forEach(function (x) { console.log("CHANGED " + J(x).slice(0, 400)); });
  console.log("D. fair questions refused (safe misses): " + miss.length + " of " + (miss.length + fairShown));
  miss.forEach(function (x) { console.log("  miss #" + x[0] + " " + x[1]); });
  if (WRITE) fs.writeFileSync(FIX, "[\n" + cases.map(function (c) { return J(c); }).join(",\n") + "\n]\n");
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) { }
  var bad = harm.length + changed.length;
  console.log(bad ? bad + " REVIEW ENERGY 1.24.61 FAILURES (A " + harm.length + ", C " + changed.length + "; D " + miss.length + " counted)" : "ALL REVIEW ENERGY 1.24.61 CHECKS PASS (A 0 of " + shown + " shown, C 0, D " + miss.length + " counted)");
  process.exit(bad ? 1 : 0);
}, 500);
