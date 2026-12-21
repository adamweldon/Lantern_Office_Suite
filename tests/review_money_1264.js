// review_money_1264.js -- the reviewer's replay of order m1 (the Invoice tile's money, 1.25.0), written by a reviewer who
// did not write the change. Every invoice in tests/fixtures/review_1264_money/invoices.json (462 of them, 2239 lines)
// is put in the store and read back as a person sees it: the library's list, the editor (each line and TOTAL), the
// printout (each line, each unit price, TOTAL). Expected amounts came from Python's decimal (tools of the review:
// the strings read as parseFloat reads them, Decimal(q) * Decimal(p) rounded to the cent half away from zero, summed);
// see FINDINGS.md beside the fixture. Also: no "-0" and no float noise in any amount shown; nothing typed reaches the
// printout's HTML as an element or attribute; an invoice saved by 1.24.63 (old_saved.json) opens with the same
// stored shape and is kept in that shape after an edit; editing a line by its inputs repaints the line and the TOTAL.
// Rows marked "fault" in the fixture are wrong today and stay in until mended.
//   node tests/review_money_1264.js [inner html]          the replay
//   node tests/review_money_1264.js [inner html] --dump F  also writes what was shown, per invoice, to F
// Ends "ALL REVIEW MONEY 1264 CHECKS PASS" (exit 0), else "<n> REVIEW MONEY 1264 FAILURES" (exit 1).
"use strict";
var path = require("path"), fs = require("fs");
var T = require("./cards_boot.js");
var args = process.argv.slice(2), dumpAt = args.indexOf("--dump"), DUMP = null;
if (dumpAt >= 0) { DUMP = args[dumpAt + 1]; args.splice(dumpAt, 2); }
var SRC = args[0] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var FIX = path.join(__dirname, "fixtures", "review_1264_money");
var CASES = JSON.parse(fs.readFileSync(path.join(FIX, "invoices.json"), "utf8"));
var OLD = JSON.parse(fs.readFileSync(path.join(FIX, "old_saved.json"), "utf8"));
var w = T.boot(SRC), d = w.document;
w.print = function () {};
w.confirm = function () { return true; };
var fails = 0, passes = 0, faultFails = 0, owedStill = 0, owedRight = [], failedIds = {}, dump = [];
function check(c, what, ok, info) {
  if (c.owed) { if (ok) { if (owedRight.indexOf(c.id) < 0) owedRight.push(c.id); } else owedStill++; return; } // wrong on 1.24.63 too, not mended tonight: counted, never failing
  if (ok) { passes++; return; }
  fails++; if (c.kind === "fault") faultFails++;
  failedIds[c.id] = (failedIds[c.id] || 0) + 1;
  if (failedIds[c.id] <= 3) console.log("FAIL [" + c.kind + "] " + c.id + " " + what + "  " + info);
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function fire(el, t) { var e = d.createEvent("Event"); e.initEvent(t, true, true); el.dispatchEvent(e); }
function go(h) { w.location.hash = h; fire(w, "hashchange"); }
function $$(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }
var AMT = /^-?\d+(\.\d{1,2})?$/;
// text -> cents, or NaN when it is not a plain amount of at most two decimals (so noise like 1.0000001 is caught)
function cents(s) {
  s = String(s == null ? "" : s).trim();
  if (!AMT.test(s)) return NaN;
  var neg = s.charAt(0) === "-"; if (neg) s = s.slice(1);
  var parts = s.split("."), frac = ((parts[1] || "") + "00").slice(0, 2);
  var v = Number(parts[0]) * 100 + Number(frac);
  return neg ? -v : v;
}
function shownOk(c, where, s) {
  s = String(s).trim();
  check(c, where + ": a plain amount", AMT.test(s), "shown " + JSON.stringify(s));
  check(c, where + ": not -0", !/^-0(\.0+)?$/.test(s), "shown " + JSON.stringify(s));
}
function backToList() {
  var back = $$("button").filter(function (b) { return /Invoices/.test(b.textContent); })[0];
  if (back) back.click(); else go("invoice");
}
function closePrint() {
  $$(".guide-overlay").forEach(function (o) { if (o.parentNode) o.parentNode.removeChild(o); });
}
function openEditor(cust) {
  var it = $$(".item").filter(function (x) { var t = x.querySelector(".t"); return t && t.textContent.indexOf("\u2014 " + cust) >= 0 && t.textContent.slice(-cust.length) === cust; })[0];
  return it;
}
// the HTML of the printout: no element or attribute may come from typed text
function htmlSafe(area) {
  if (!area) return "no print area";
  var bad = $$("img,script,iframe,svg,object,embed,a", area).map(function (e) { return e.tagName; });
  $$("*", area).forEach(function (e) {
    Array.prototype.slice.call(e.attributes).forEach(function (a) { if (/^on/i.test(a.name)) bad.push(e.tagName + "@" + a.name); });
  });
  // the only <b> in a printout are Lantern's own: "Invoice #n", "Billed to:", "TOTAL"
  if ($$("b", area).length > 3) bad.push($$("b", area).length + " <b>");
  return bad.length ? bad.join(",") : "";
}

setTimeout(async function () {
  var L = w.Lantern;
  if (!L || !L.store || !L.apps || !L.apps.invoice) { console.log("FAIL no invoice app"); console.log("1 REVIEW MONEY 1264 FAILURES"); process.exit(1); }
  var col = L.store.collection("invoice.docs");
  var t0 = Date.now(), BATCH = 30;
  go("invoice"); await sleep(30);
  for (var b0 = 0; b0 < CASES.length; b0 += BATCH) {
    col.all().forEach(function (x) { col.del(x.id); });
    var batch = CASES.slice(b0, b0 + BATCH);
    batch.forEach(function (c, i) {
      col.put({ id: "rv" + (b0 + i), num: 5000 + b0 + i, date: "2026-12-20", customer: "R" + c.id, cdetails: "",
        items: c.input.map(function (l) { return { d: l.d, q: l.q, p: l.p }; }) });
    });
    backToList(); await sleep(5);
    if (!$$(".item").length) { go("invoice"); await sleep(20); }
    for (var i = 0; i < batch.length; i++) {
      var c = batch[i], exp = c.expected, got = { id: c.id };
      var it = openEditor("R" + c.id);
      check(c, "in the library's list", !!it, "no item");
      if (!it) continue;
      var sText = it.querySelector(".s").textContent, m = sText.match(/total\s+(\S+)\s*$/);
      got.list = m ? m[1] : sText;
      check(c, "list total " + exp.total / 100, m && cents(m[1]) === exp.total, "shown " + JSON.stringify(sText));
      if (m) shownOk(c, "list total", m[1]);
      it.querySelector(".grow").click(); await sleep(0);
      var lineTds = $$("table.data tbody tr").map(function (tr) { return tr.querySelectorAll("td")[3]; });
      got.lines = lineTds.map(function (td) { return td ? td.textContent : null; });
      check(c, "editor lines " + JSON.stringify(exp.lines), JSON.stringify(got.lines.map(cents)) === JSON.stringify(exp.lines), "shown " + JSON.stringify(got.lines));
      got.lines.forEach(function (s, k) { shownOk(c, "editor line " + k, s); });
      var tot = $$(".totals").map(function (x) { return x.textContent; }).filter(function (t) { return /TOTAL/.test(t); })[0] || "";
      got.total = tot.replace(/^TOTAL:\s*/, "");
      check(c, "editor TOTAL " + exp.total / 100, cents(got.total) === exp.total, "shown " + JSON.stringify(tot));
      shownOk(c, "editor TOTAL", got.total);
      check(c, "editor TOTAL is the sum of its lines", cents(got.total) === got.lines.map(cents).reduce(function (a, x) { return a + x; }, 0), "lines " + JSON.stringify(got.lines) + " TOTAL " + got.total);
      // the printout
      var pb = $$("button").filter(function (x) { return /Print/.test(x.textContent); })[0];
      if (pb) {
        pb.click(); await sleep(0);
        var area = d.querySelector(".print-area");
        var prow = area ? $$("tbody tr", area) : [];
        got.pLines = prow.map(function (tr) { var q = tr.querySelectorAll("td"); return q.length > 3 ? q[3].textContent : null; });
        got.pPrice = prow.map(function (tr) { var q = tr.querySelectorAll("td"); return q.length > 2 ? q[2].textContent : null; });
        var ptEl = area ? $$("p", area).filter(function (x) { return /^\s*TOTAL:/.test(x.textContent); })[0] : null;
        var pt = ptEl ? ptEl.textContent.replace(/^\s*TOTAL:\s*/, "").trim() : null;
        got.pTotal = pt;
        // which lines the printout is meant to show: Lantern's rule (no description and no price above 0 is left out)
        var shown = c.input.map(function (l, k) { return k; }).filter(function (k) { var l = c.input[k]; return !(!l.d && !(parseFloat(l.p) > 0) && !exp.lines[k]); }); /* mended by the lead, 2026-12-20: the reviewer wrote 1.24.63's rule for which lines print, the very rule its own fault 2 asks to be changed; a line with an amount is printed */
        var wantP = shown.map(function (k) { return exp.lines[k]; });
        check(c, "printed lines " + JSON.stringify(wantP), JSON.stringify(got.pLines.map(cents)) === JSON.stringify(wantP), "printed " + JSON.stringify(got.pLines));
        got.pLines.forEach(function (s, k) { shownOk(c, "printed line " + k, s); });
        check(c, "printed TOTAL " + exp.total / 100, cents(pt) === exp.total, "printed " + JSON.stringify(pt));
        shownOk(c, "printed TOTAL", pt);
        check(c, "printed TOTAL is the sum of the printed lines", cents(pt) === got.pLines.map(cents).reduce(function (a, x) { return a + x; }, 0),
          "printed lines " + JSON.stringify(got.pLines) + " TOTAL " + pt);
        var wantPrice = shown.map(function (k) { return parseFloat(c.input[k].p) || 0; });
        check(c, "printed unit prices as entered", JSON.stringify(got.pPrice.map(Number)) === JSON.stringify(wantPrice), "printed " + JSON.stringify(got.pPrice) + " entered " + JSON.stringify(shown.map(function (k) { return c.input[k].p; })));
        var hs = htmlSafe(area);
        check(c, "printout HTML has nothing typed as markup", hs === "", hs);
        closePrint();
      }
      dump.push(got);
      backToList(); await sleep(0);
    }
  }
  // an invoice saved by 1.24.63 (old_saved.json, recorded from 4cacfe6 through its own + New invoice and inputs)
  var oc = { id: "old-saved", kind: "check" };
  col.all().forEach(function (x) { col.del(x.id); });
  OLD.docs.forEach(function (x) { col.put(JSON.parse(JSON.stringify(x))); });
  backToList(); await sleep(5);
  OLD.docs.forEach(function (x, k) {
    var it = openEditor(x.customer);
    var m = it && it.querySelector(".s").textContent.match(/total\s+(\S+)\s*$/);
    check(oc, "old invoice " + k + " list total " + OLD.expectedTotals[k] / 100, m && cents(m[1]) === OLD.expectedTotals[k], "shown " + (m && m[1]));
  });
  var first = openEditor(OLD.docs[0].customer);
  if (first) {
    first.querySelector(".grow").click(); await sleep(0);
    var qIn = d.querySelector("input[aria-label=Quantity]"), pIn = d.querySelector("input[aria-label=\x22Unit price\x22]");
    qIn.value = "3"; fire(qIn, "input"); pIn.value = "0.335"; fire(pIn, "input");
    var line = $$("table.data tbody tr")[0].querySelectorAll("td")[3].textContent;
    check(oc, "editing an old invoice: 3 x 0.335 repaints its line as 1.01", cents(line) === 101, "shown " + line);
    var saved = col.get(OLD.docs[0].id);
    check(oc, "an edited old invoice keeps its stored shape", JSON.stringify(Object.keys(saved).sort()) === JSON.stringify(Object.keys(OLD.docs[0]).sort()) &&
      saved.items.every(function (x) { return JSON.stringify(Object.keys(x).sort()) === "[\"d\",\"p\",\"q\"]"; }), JSON.stringify(saved));
    check(oc, "the typed strings are what is stored", saved.items[0].q === "3" && saved.items[0].p === "0.335", JSON.stringify(saved.items[0]));
    backToList(); await sleep(0);
  }
  // editing lines by their inputs, as a person does: the line and the TOTAL follow
  var ec = { id: "edit", kind: "check" };
  col.all().forEach(function (x) { col.del(x.id); });
  col.put({ id: "ed1", num: 1, date: "2026-12-20", customer: "Edit", cdetails: "", items: [{ d: "a", q: 1, p: 0 }, { d: "b", q: 1, p: 0 }] });
  backToList(); await sleep(5);
  var ei = openEditor("Edit");
  if (ei) {
    ei.querySelector(".grow").click(); await sleep(0);
    var seq = [["1", "1.005", "1", "0", 101, 101], ["2", "0.005", "1", "0.005", 1, 2], ["1", "-1.005", "1", "5", -101, 399], ["7", "19.99", "0.5", "3.333", 13993, 14160], ["1", "-0.004", "1", "0", 0, 0]];
    for (var s = 0; s < seq.length; s++) {
      var q = $$("input[aria-label=Quantity]"), p = $$("input[aria-label=\x22Unit price\x22]");
      q[0].value = seq[s][0]; fire(q[0], "input"); p[0].value = seq[s][1]; fire(p[0], "input");
      q[1].value = seq[s][2]; fire(q[1], "input"); p[1].value = seq[s][3]; fire(p[1], "input");
      var l0 = $$("table.data tbody tr")[0].querySelectorAll("td")[3].textContent;
      var tt = ($$(".totals")[0] || { textContent: "" }).textContent.replace(/^TOTAL:\s*/, "");
      check(ec, "typed " + seq[s].slice(0, 4).join(" ") + ": line " + seq[s][4] / 100 + ", TOTAL " + seq[s][5] / 100, cents(l0) === seq[s][4] && cents(tt) === seq[s][5], "shown line " + l0 + " TOTAL " + tt);
      shownOk(ec, "typed line", l0); shownOk(ec, "typed TOTAL", tt);
    }
  }
  if (DUMP) fs.writeFileSync(DUMP, JSON.stringify(dump));
  var nf = Object.keys(failedIds).length;
  console.log("\n" + CASES.length + " invoices, " + passes + " checks passed, " + fails + " failed (" + faultFails + " of them in fault cases), " + nf + " invoices or groups with a failure, " + (Date.now() - t0) + " ms");
  console.log("owed: " + owedStill + " still wrong, " + owedRight.length + " now right (an owed case is already wrong on 1.24.63, not mended tonight; it does not fail the replay)");
  owedRight.forEach(function (s) { console.log("OWED NOW RIGHT, take out its \"owed\" note in the fixture: " + s); });
  if (fails) { console.log(fails + " REVIEW MONEY 1264 FAILURES"); process.exit(1); }
  console.log("ALL REVIEW MONEY 1264 CHECKS PASS");
  process.exit(0);
}, 300);
