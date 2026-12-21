// review2_money_1264.js -- the second reviewer's replay of the Invoice tile's money (1.25.0, 2026-12-20), written by
// a reviewer who did not write the change nor see the first review at work. Every invoice in
// tests/fixtures/review2_1264_money/invoices.json (made by gen_money.py beside it, seed in the file; expected from
// Python's decimal on the typed strings) is put in the store and read as a person sees it: the library's list, the
// editor (each line, TOTAL), the printout (which lines, each line, each unit price, TOTAL, nothing typed as markup).
// Then: an invoice saved by 1.24.63 (tests/fixtures/review_1264_money/old_saved.json) and numbers saved as numbers;
// lines edited by their inputs and one removed; the business name, customer and date escaped; 500 lines timed.
// A case marked "owed" is wrong the same way on 1.24.63 and outside tonight's goal: counted, never failing.
// A case marked "fault" was wrong on the source reviewed and stays in until mended.
// A check listed in review2_1264_money/owed_1264.json (invoice id and check) was compared with 1.24.63 on 2026-12-21
// (stored, never worked out here): "owed" shows 1.24.63's own text, counted as owed; "known" is decision (c) of
// 2026-12-20 (an amount from 1e13 up, or a unit price of more than about 10 significant digits, shown through fmtNum,
// worse than or otherwise than 1.24.63): run, counted in "known and left in 1.24.64", never failing.
//   node tests/review2_money_1264.js [inner html] [--json F]   (--json writes every failed check to F)
// Ends "ALL REVIEW2 MONEY 1264 CHECKS PASS" (exit 0), else "<n> REVIEW2 MONEY 1264 FAILURES" (exit 1).
"use strict";
var path = require("path"), fs = require("fs");
var T = require("./cards_boot.js");
var args = process.argv.slice(2), ja = args.indexOf("--json"), JOUT = null;
if (ja >= 0) { JOUT = args[ja + 1]; args.splice(ja, 2); }
var SRC = args[0] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var FIX = path.join(__dirname, "fixtures", "review2_1264_money");
var CASES = JSON.parse(fs.readFileSync(path.join(FIX, "invoices.json"), "utf8")).cases;
var OLD = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1264_money", "old_saved.json"), "utf8"));
var w = T.boot(SRC), d = w.document;
w.print = function () {}; w.confirm = function () { return true; };
var MARKS = JSON.parse(fs.readFileSync(path.join(FIX, "owed_1264.json"), "utf8")), OWEDK = {}, KNOWNK = {};
MARKS.owed.forEach(function (x) { OWEDK[x.id + "|" + x.check] = x; });
MARKS.known.forEach(function (x) { KNOWNK[x.id + "|" + x.check] = x; });
var ocStill = 0, ocRight = [], knStill = 0, knWasRight = 0, knRight = [], marksSeen = {};
var fails = 0, passes = 0, faultFails = 0, owedStill = 0, owedRight = {}, owedSeen = {}, failed = [], shownFor = {};
function check(c, what, ok, info) {
  var mk = c.id + "|" + what;
  if (OWEDK[mk]) { marksSeen[mk] = 1; if (ok) ocRight.push(mk); else ocStill++; return; }
  if (KNOWNK[mk]) { marksSeen[mk] = 1; if (ok) knRight.push(mk); else { knStill++; if (KNOWNK[mk].on_1_24_63 === "right on 1.24.63") knWasRight++; } return; }
  if (c.owed) { owedSeen[c.id] = 1; if (ok) { if (!(c.id in owedRight)) owedRight[c.id] = true; } else { owedStill++; owedRight[c.id] = false; } return; }
  if (ok) { passes++; return; }
  fails++; if (c.kind === "fault") faultFails++;
  failed.push({ id: c.id, what: what, info: info });
  shownFor[c.id] = (shownFor[c.id] || 0) + 1;
  if (shownFor[c.id] <= 2) console.log("FAIL [" + c.kind + "] " + c.id + " " + what + "  " + info);
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function fire(el, t) { var e = d.createEvent("Event"); e.initEvent(t, true, true); el.dispatchEvent(e); }
function $$(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }
function go(h) { w.location.hash = h; fire(w, "hashchange"); }
function back() { var b = $$("button").filter(function (x) { return /Invoices/.test(x.textContent); })[0]; if (b) b.click(); else go("invoice"); }
function item(cust) { return $$(".item").filter(function (x) { var t = x.querySelector(".t"); return t && t.textContent.slice(-(cust.length + 2)) === "\u2014 " + cust; })[0]; }
function closePrint() { $$(".guide-overlay").forEach(function (o) { if (o.parentNode) o.parentNode.removeChild(o); }); }
// an amount as shown: a plain decimal, no -0, no NaN, no exponent, no float noise past the cent
function plainAmt(s) { return /^-?(0|[1-9]\d*)(\.\d?[1-9])?$/.test(s) && s !== "-0"; }
function htmlBad(area) {
  if (!area) return "no print area";
  var bad = $$("img,script,iframe,svg,object,embed,a,style", area).map(function (e) { return e.tagName; });
  $$("*", area).forEach(function (e) { Array.prototype.slice.call(e.attributes).forEach(function (a) { if (/^on/i.test(a.name)) bad.push(e.tagName + "@" + a.name); }); });
  if ($$("b", area).length > 3) bad.push($$("b", area).length + " <b>");
  if ($$("td", area).length % 4) bad.push("cells " + $$("td", area).length);
  return bad.join(",");
}
function printed(c) {
  var pb = $$("button").filter(function (x) { return /Print/.test(x.textContent); })[0];
  if (!pb) return null;
  pb.click();
  var area = d.querySelector(".print-area"), rows = area ? $$("tbody tr", area) : [];
  var p = { area: area, desc: [], price: [], line: [] };
  rows.forEach(function (tr) { var q = tr.querySelectorAll("td"); p.desc.push(q[0] ? q[0].textContent : null); p.price.push(q[2] ? q[2].textContent : null); p.line.push(q[3] ? q[3].textContent : null); });
  var tp = area ? $$("p", area).filter(function (x) { return /^\s*TOTAL:/.test(x.textContent); })[0] : null;
  p.total = tp ? tp.textContent.replace(/^\s*TOTAL:\s*/, "").trim() : null;
  return p;
}
// exact sum of decimal strings of at most two places (no float): BigInt cents
function cents(s) { var m = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(String(s)); if (!m) return null; var v = BigInt(m[2] + ((m[3] || "") + "00").slice(0, 2)); return m[1] ? -v : v; }

setTimeout(async function () {
  var L = w.Lantern, t0 = Date.now();
  if (!L || !L.store || !L.apps || !L.apps.invoice) { console.log("FAIL no invoice app"); console.log("1 REVIEW2 MONEY 1264 FAILURES"); process.exit(1); }
  var col = L.store.collection("invoice.docs"), BATCH = 40;
  L.store.set("invoice.settings", { biz: "<img src=x onerror=1>Biz & Co", details: "\"><b>x</b> &amp;" });
  go("invoice"); await sleep(30);
  for (var b0 = 0; b0 < CASES.length; b0 += BATCH) {
    col.all().forEach(function (x) { col.del(x.id); });
    var batch = CASES.slice(b0, b0 + BATCH);
    batch.forEach(function (c, i) { col.put({ id: "r2" + (b0 + i), num: 7000 + b0 + i, date: "2026-12-20", customer: "Q" + c.id, cdetails: "<svg onload=1>", items: JSON.parse(JSON.stringify(c.input)) }); });
    back(); await sleep(0);
    if (!$$(".item").length) { go("invoice"); await sleep(10); }
    for (var i = 0; i < batch.length; i++) {
      var c = batch[i], e = c.expected, it = item("Q" + c.id);
      if (!it) { check(c, "listed", false, "not in the list"); continue; }
      var st = it.querySelector(".s").textContent, m = st.match(/total\s+(\S+)\s*$/), lt = m ? m[1] : st;
      check(c, "list total " + e.totalText, lt === e.totalText, "shown " + JSON.stringify(lt));
      it.querySelector(".grow").click();
      var lines = $$("table.data tbody tr").map(function (tr) { var q = tr.querySelectorAll("td"); return q[3] ? q[3].textContent : null; });
      for (var k = 0; k < e.linesText.length; k++) check(c, "editor line " + k + " " + e.linesText[k], lines[k] === e.linesText[k], "shown " + JSON.stringify(lines[k]) + " for " + JSON.stringify(c.input[k].q) + " x " + JSON.stringify(c.input[k].p));
      check(c, "editor line count", lines.length === e.linesText.length, lines.length + "");
      var tt = ($$(".totals").filter(function (x) { return /TOTAL/.test(x.textContent); })[0] || { textContent: "" }).textContent.replace(/^TOTAL:\s*/, "");
      check(c, "editor TOTAL " + e.totalText, tt === e.totalText, "shown " + JSON.stringify(tt));
      // below 1e15 every amount is a plain decimal of at most two places (from 1e15 fmtNum's 12-digit form, checked above)
      lines.concat([tt, lt]).forEach(function (s, k) { var ex = k < lines.length ? e.linesText[k] : e.totalText; if (!/e|^-?\d{16}/.test(ex)) check(c, "a plain amount, no -0/NaN/noise", plainAmt(s), JSON.stringify(s)); });
      var p = printed(c);
      if (!p) { check(c, "print button", false, "none"); continue; }
      // which lines print: every line with an amount (a credit with no words too), and Lantern's own rule beside it
      // (a line with words, or a unit price above 0, prints though its amount is 0)
      var want = [];
      c.input.forEach(function (l, k) { if (e.lines[k] !== "0" || l.d || parseFloat(l.p) > 0) want.push(k); });
      check(c, "printed line count " + want.length, p.line.length === want.length, "printed " + p.line.length);
      want.forEach(function (k, j) {
        check(c, "printed line " + k + " " + e.linesText[k], p.line[j] === e.linesText[k], "printed " + JSON.stringify(p.line[j]));
        check(c, "printed unit price " + k + " as entered " + e.priceText[k], p.price[j] === e.priceText[k] || (e.priceAlt[k] !== null && p.price[j] === e.priceAlt[k]), "printed " + JSON.stringify(p.price[j]) + " typed " + JSON.stringify(c.input[k].p));
        check(c, "printed description " + k, p.desc[j] === String(c.input[k].d), "printed " + JSON.stringify(p.desc[j]));
      });
      check(c, "printed TOTAL " + e.totalText, p.total === e.totalText, "printed " + JSON.stringify(p.total));
      // (from 1e15 the lines are shown to 12 digits, as before, and cannot add up to the TOTAL's 12 digits: not checked there)
      if (!e.huge) {
      var sum = p.line.reduce(function (a, s) { var v = cents(s); return a === null || v === null ? null : a + v; }, 0n), pt = cents(p.total);
      check(c, "printed TOTAL is the sum of the printed lines", sum !== null && pt !== null && sum === pt, "lines " + JSON.stringify(p.line) + " TOTAL " + p.total);
      }
      var hb = htmlBad(p.area);
      check(c, "printout HTML holds nothing typed as markup", hb === "", hb);
      check(c, "printed business name as typed", /<img src=x onerror=1>Biz & Co/.test(p.area.textContent) && /<svg onload=1>/.test(p.area.textContent), p.area.textContent.slice(0, 80));
      closePrint(); back(); await sleep(0);
    }
  }
  var tCases = Date.now() - t0;
  // an invoice saved by 1.24.63, and lines saved as numbers
  var oc = { id: "old-saved", kind: "check" };
  col.all().forEach(function (x) { col.del(x.id); });
  OLD.docs.forEach(function (x) { col.put(JSON.parse(JSON.stringify(x))); });
  col.put({ id: "num1", num: 90, date: "2026-12-20", customer: "Numbers", cdetails: "", items: [{ d: "", q: 1, p: 0 }, { d: "a", q: 3, p: 0.335 }, { d: "b", q: 2, p: 2.675 }, { d: "", q: 1e-7, p: 1e9 }] });
  back(); await sleep(5);
  OLD.docs.forEach(function (x, k) {
    var it = item(x.customer), m = it && it.querySelector(".s").textContent.match(/total\s+(\S+)\s*$/);
    check(oc, "old invoice " + k + " total " + OLD.expectedTotals[k] / 100, !!m && cents(m[1]) === BigInt(OLD.expectedTotals[k]), "shown " + (m && m[1]));
  });
  var ni = item("Numbers"), nm = ni && ni.querySelector(".s").textContent.match(/total\s+(\S+)\s*$/);
  // 3 x 0.335 = 1.005 -> 1.01; 2 x 2.675 = 5.35; 0.0000001 x 1000000000 = 100: 106.36
  check(oc, "numbers saved as numbers: total 106.36", !!nm && nm[1] === "106.36", "shown " + (nm && nm[1]));
  // edit lines by their inputs, then remove one
  var ec = { id: "edit-remove", kind: "check" };
  col.put({ id: "ed1", num: 91, date: "2026-12-20", customer: "Edit", cdetails: "", items: [{ d: "a", q: 1, p: 0 }, { d: "b", q: 1, p: 0 }, { d: "c", q: 1, p: 0 }] });
  back(); await sleep(5);
  var ei = item("Edit");
  if (ei) {
    ei.querySelector(".grow").click();
    function setLine(n, q, p) { var Q = $$("input[aria-label=Quantity]"), P = $$("input[aria-label=\x22Unit price\x22]"); Q[n].value = q; fire(Q[n], "input"); P[n].value = p; fire(P[n], "input"); }
    function shown() { return { lines: $$("table.data tbody tr").map(function (tr) { return tr.querySelectorAll("td")[3].textContent; }), total: ($$(".totals")[0] || { textContent: "" }).textContent.replace(/^TOTAL:\s*/, "") }; }
    setLine(0, "3", "0.335"); setLine(1, "-1", "1.005"); setLine(2, "1.999", "400458516.0005");
    var s1 = shown();
    check(ec, "three typed lines 1.01, -1.01, 800516573.48; TOTAL 800516573.48", JSON.stringify(s1) === JSON.stringify({ lines: ["1.01", "-1.01", "800516573.48"], total: "800516573.48" }), JSON.stringify(s1));
    $$("table.data tbody tr")[1].querySelector("button").click();
    var s2 = shown();
    check(ec, "the middle line removed: 1.01, 800516573.48; TOTAL 800516574.49", JSON.stringify(s2) === JSON.stringify({ lines: ["1.01", "800516573.48"], total: "800516574.49" }), JSON.stringify(s2));
    setLine(1, "0.5", "0.01");
    var s3 = shown();
    check(ec, "after the removal the second row edits the second line: 0.01; TOTAL 1.02", JSON.stringify(s3) === JSON.stringify({ lines: ["1.01", "0.01"], total: "1.02" }), JSON.stringify(s3));
    var sv = col.get("ed1");
    check(ec, "stored after the removal: two lines, typed strings", sv.items.length === 2 && sv.items[1].q === "0.5" && sv.items[1].p === "0.01" && sv.items[0].p === "0.335", JSON.stringify(sv.items));
    back(); await sleep(0);
    var li = item("Edit"), lm = li && li.querySelector(".s").textContent.match(/total\s+(\S+)\s*$/);
    check(ec, "the list shows the edited TOTAL 1.02", !!lm && lm[1] === "1.02", "shown " + (lm && lm[1]));
  }
  // 500 lines: open, edit one, print
  var tc = { id: "time-500", kind: "check" }, big = [], k2;
  for (k2 = 0; k2 < 500; k2++) big.push({ d: "Item " + k2, q: String((k2 % 17) + 0.333), p: String(1234567.005 + k2) });
  col.put({ id: "big", num: 92, date: "2026-12-20", customer: "Big", cdetails: "", items: big });
  back(); await sleep(5);
  var t1 = Date.now(), bi = item("Big");
  bi.querySelector(".grow").click();
  var Q = $$("input[aria-label=Quantity]"); Q[250].value = "2"; fire(Q[250], "input");
  var pr = printed(tc); closePrint();
  var dt = Date.now() - t1;
  console.log("500 lines: open, one edit and the printout in " + dt + " ms; " + (pr ? pr.line.length : 0) + " lines printed, TOTAL " + (pr && pr.total));
  check(tc, "500 lines open, edit and print in under 3 s", dt < 3000, dt + " ms");
  var nf = {}; failed.forEach(function (f) { nf[f.id] = 1; });
  var owedR = Object.keys(owedRight).filter(function (k) { return owedRight[k]; });
  console.log("\n" + CASES.length + " invoices (" + tCases + " ms), " + passes + " checks passed, " + fails + " failed (" + faultFails + " in fault cases) in " + Object.keys(nf).length + " invoices or groups");
  console.log("owed: " + Object.keys(owedSeen).length + " cases, " + owedStill + " checks still wrong, " + owedR.length + " cases now right");
  owedR.forEach(function (s) { console.log("OWED NOW RIGHT, take out its \x22owed\x22 note in the fixture: " + s); });
  console.log("owed checks (owed_1264.json, 1.24.63's own text): " + ocStill + " still wrong, " + ocRight.length + " now right");
  ocRight.forEach(function (s) { console.log("OWED NOW RIGHT, take it out of owed_1264.json: " + s); });
  console.log("known and left in 1.24.64 (worse than 1.24.63): " + knStill + " (" + knWasRight + " of them right on 1.24.63, " + (knStill - knWasRight) + " wrong otherwise on it; decision (c)); " + knRight.length + " now right");
  knRight.forEach(function (s) { console.log("KNOWN NOW RIGHT, take it out of owed_1264.json: " + s); });
  var unseen = Object.keys(OWEDK).concat(Object.keys(KNOWNK)).filter(function (k) { return !marksSeen[k]; });
  if (unseen.length) { fails += unseen.length; console.log("FAIL owed_1264.json lists " + unseen.length + " checks this replay no longer makes, first: " + unseen[0]); }
  if (JOUT) fs.writeFileSync(JOUT, JSON.stringify(failed));
  if (fails) { console.log(fails + " REVIEW2 MONEY 1264 FAILURES"); process.exit(1); }
  console.log("ALL REVIEW2 MONEY 1264 CHECKS PASS"); process.exit(0);
}, 300);
