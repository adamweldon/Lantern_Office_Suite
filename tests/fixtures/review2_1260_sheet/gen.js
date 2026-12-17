"use strict";
// gen.js -- makes inputs.json: sheets whose formulas name rows in [ ], each with the outcome decided here, by this
// script's own reckoning (where the rows were placed, what the numbers sum to), before the candidate is run.
var fs = require("fs");
var seed = 20261217; function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function pick(a) { return a[Math.floor(rnd() * a.length)]; }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
var LABELS = ["Labour", "Parts", "Travel", "Seeds", "Fertiliser", "Diesel", "Rent", "Food", "Paint", "Brushes", "Nails", "Timber", "Cement", "Sand", "Water pump", "Pipe fittings", "Solar panel", "Battery", "Inverter", "Fuse", "Rope", "Canvas", "Tarp", "Grain", "Salt", "Soap", "Bandages", "Gravel", "Hinges", "Glass"];
// headers that share no 3-letter start with any label (checked below)
var HEADS = ["Qty", "Hours", "Rate", "Price", "Cost", "Amount", "Notes", "Weight", "Units", "Kilos", "Metres", "Days", "Width", "Height", "Each", "Value", "Spend", "Budget", "Est", "Actual"];
HEADS.forEach(function (h) { LABELS.forEach(function (l) { var a = h.toLowerCase(), b = l.toLowerCase(); if (a.indexOf(b) === 0 || b.indexOf(a) === 0) throw new Error("clash " + h + " " + l); }); });
function col(j) { return String.fromCharCode(65 + j); }
function r2(x) { return Math.round(x * 100) / 100; }
var cases = [], N = 0;
function add(fam, c) { c.id = fam + "-" + (++N); c.fam = fam; c.fmt = c.fmt || "plain"; cases.push(c); }
// a sheet: header, items (label, value in column j), then extra rows; returns {rows, at: {label: row number}}
function sheet(o) {
  var ncol = o.ncol, j = o.j, rows = [], at = {};
  var head = [o.first || "Item"]; var hs = shuffle(HEADS); for (var k = 1; k < ncol; k++) head.push(hs[k]);
  if (o.heads) o.heads.forEach(function (h, k) { if (h != null) head[k] = h; });
  if (o.title) rows.push([o.title]);
  rows.push(head);
  o.items.forEach(function (it) {
    var r = [it.label]; for (var k = 1; k < ncol; k++) r.push(it.cells && it.cells[k] != null ? it.cells[k] : (rnd() < 0.4 ? "" : String(ri(1, 9))));
    r[j] = it.v == null ? "" : String(it.v);
    rows.push(r); at[it.key || it.label] = rows.length;
  });
  return { rows: rows, at: at, head: head };
}
function variant(l) { var x = rnd(); return x < 0.12 ? l.toLowerCase() : x < 0.2 ? " " + l + " " : x < 0.25 ? l.toUpperCase() : l; }
function fmtOf() { var x = rnd(); return x < 0.15 ? "md" : x < 0.25 ? "tab" : "plain"; }
// ---- F1: the plain fit, many shapes of formula ----
var SHAPES = [
  ["sum all", function (ns) { return "=SUM(" + ns.join(",") + ")"; }, function (vs) { return vs.reduce(function (a, b) { return a + b; }, 0); }],
  ["sum spaced", function (ns) { return "=SUM(" + ns.join(", ") + ")"; }, function (vs) { return vs.reduce(function (a, b) { return a + b; }, 0); }],
  ["plus", function (ns) { return "=" + ns.join("+"); }, function (vs) { return vs.reduce(function (a, b) { return a + b; }, 0); }],
  ["average", function (ns) { return "=AVERAGE(" + ns.join(",") + ")"; }, function (vs) { return vs.reduce(function (a, b) { return a + b; }, 0) / vs.length; }],
  ["max", function (ns) { return "=MAX(" + ns.join(",") + ")"; }, function (vs) { return Math.max.apply(null, vs); }],
  ["min", function (ns) { return "=MIN(" + ns.join(",") + ")"; }, function (vs) { return Math.min.apply(null, vs); }],
  ["count", function (ns) { return "=COUNT(" + ns.join(",") + ")"; }, function (vs) { return vs.length; }],
  ["round avg", function (ns) { return "=ROUND(AVERAGE(" + ns.join(",") + ")*1.16,2)"; }, function (vs) { return r2(vs.reduce(function (a, b) { return a + b; }, 0) / vs.length * 1.16); }],
  ["first less rest", function (ns) { return "=" + ns[0] + "-SUM(" + ns.slice(1).join(",") + ")"; }, function (vs) { return vs[0] - vs.slice(1).reduce(function (a, b) { return a + b; }, 0); }],
  ["if bigger", function (ns) { return "=IF(" + ns[0] + ">" + ns[1] + "," + ns[0] + "," + ns[1] + ")"; }, function (vs) { return vs[0] > vs[1] ? vs[0] : vs[1]; }],
  ["sum times", function (ns) { return "=(" + ns.join("+") + ")*2"; }, function (vs) { return vs.reduce(function (a, b) { return a + b; }, 0) * 2; }],
  ["product", function (ns) { return "=PRODUCT(" + ns.slice(0, 2).join(",") + ")"; }, function (vs) { return vs[0] * vs[1]; }],
  ["nested if round", function (ns) { return "=ROUND(IF(SUM(" + ns.join(",") + ")>100,SUM(" + ns.join(",") + ")*0.9,SUM(" + ns.join(",") + ")),2)"; }, function (vs) { var s = vs.reduce(function (a, b) { return a + b; }, 0); return r2(s > 100 ? s * 0.9 : s); }]
];
for (var n1 = 0; n1 < 170; n1++) {
  var ncol = ri(2, 12), j = ri(1, ncol - 1), ni = ri(2, 6), labs = shuffle(LABELS).slice(0, ni), useF = rnd() < 0.3 && ncol >= 4 && j >= 3;
  var items = labs.map(function (l) {
    var v = rnd() < 0.3 ? r2(ri(100, 9999) / 100) : ri(1, 500), cells = {};
    var it = { label: rnd() < 0.08 ? "**" + l + "**" : l, key: l, num: v, v: v };
    if (useF) { var a = ri(1, 9), b = ri(1, 9); cells[1] = String(a); cells[2] = String(b); it.v = pick(["=B@*C@", "=[H1]*[H2]"]); it.num = a * b; it.cells = cells; }
    return it;
  });
  var S = sheet({ ncol: ncol, j: j, items: items, title: rnd() < 0.1 ? "Bill for the job" : null });
  // fill the row-formulas of useF
  if (useF) S.rows.forEach(function (r, k) { if (typeof r[j] === "string") r[j] = r[j].replace(/@/g, k + 1).replace("[H1]", "[" + S.head[1] + "]").replace("[H2]", "[" + S.head[2] + "]"); });
  var shape = pick(SHAPES), chosen = shuffle(items).slice(0, Math.max(shape[0] === "if bigger" || shape[0] === "product" ? 2 : 1, ri(1, items.length)));
  if ((shape[0] === "if bigger" || shape[0] === "product" || shape[0] === "first less rest") && chosen.length < 2) chosen = items.slice(0, 2);
  var f = shape[1](chosen.map(function (it) { return "[" + variant(it.key) + "]"; }));
  var line = shape[1](chosen.map(function (it) { return col(j) + S.at[it.key]; }));
  var val = shape[2](chosen.map(function (it) { return it.num; }));
  var tr = ["Total"]; for (var k = 1; k < ncol; k++) tr.push(""); tr[j] = f; S.rows.push(tr);
  if (rnd() < 0.2) { var after = ["Note"]; for (k = 1; k < ncol; k++) after.push(""); after[1] = "paid in cash"; S.rows.push(after); }
  var cell = col(j) + (S.rows.indexOf(tr) + 1);
  // a ' [ Labour ] ' keeps its spaces inside the brackets? the line replaces the whole [..]: expected line built from refs
  add("fit-" + shape[0].replace(/ /g, "_"), { rows: S.rows, fmt: fmtOf(), expect: "line", lines: (function () { var o = {}; o[cell] = line; return o; })(), values: (function () { var o = {}; o[cell] = val; return o; })() });
}
// ---- F2: a name on two rows (case, spaces, bold, exact) ----
for (var n2 = 0; n2 < 30; n2++) {
  var labs2 = shuffle(LABELS).slice(0, 3), dupe = labs2[0], form = pick([dupe.toLowerCase(), dupe.toUpperCase(), " " + dupe, dupe + " ", "**" + dupe + "**", dupe]);
  var it2 = labs2.map(function (l) { return { label: l, v: ri(5, 99) }; }); it2.splice(ri(0, 3), 0, { label: form, key: "dupe", v: ri(5, 99) });
  var S2 = sheet({ ncol: ri(2, 5), j: 1, items: it2 });
  var t2 = ["Total"]; while (t2.length < S2.head.length) t2.push(""); t2[1] = "=SUM([" + dupe + "],[" + labs2[1] + "])"; S2.rows.push(t2);
  add("dupe", { rows: S2.rows, expect: "base" });
}
// ---- F3: near labels (plural, no space) -- the exact one is meant ----
var NEAR = [["Part", "Parts"], ["Water pump", "Waterpump"], ["Seed", "Seeds"], ["Nail", "Nails"], ["Brush", "Brushes"], ["Fuse", "Fuses"], ["Rope", "Ropes"], ["Pipe-fittings", "Pipe fittings"], ["Tax", "Taxes"], ["Fee", "Fees"]];
for (var n3 = 0; n3 < 30; n3++) {
  var pr = pick(NEAR), want = pick(pr), other = pr[0] === want ? pr[1] : pr[0], vw = ri(10, 400), vo = ri(10, 400), vx = ri(10, 400), extra = pick(["Labour", "Travel", "Rent"]);
  var it3 = shuffle([{ label: want, v: vw }, { label: other, v: vo }, { label: extra, v: vx }]);
  var S3 = sheet({ ncol: 2, j: 1, items: it3, heads: ["Item", "Cost"] });
  S3.rows.push(["Total", "=[" + want + "]+[" + extra + "]"]);
  var c3 = "B" + S3.rows.length, o3 = {}, v3 = {}; o3[c3] = "=B" + S3.at[want] + "+B" + S3.at[extra]; v3[c3] = vw + vx;
  add("near", { rows: S3.rows, expect: "line", lines: o3, values: v3 });
}
// ---- F4: the name is also a header (exact, a prefix of 3+, its symbol) ----
var HC = [["Labour", "Labour"], ["Labour", "Labour cost"], ["Tax", "Tax"], ["Travel", "Travel km"], ["Parts", "Parts used"], ["Fuel", "Fuel (F)"]];
for (var n4 = 0; n4 < 30; n4++) {
  var hc = pick(HC), name4 = hc[0] === "Fuel" ? (rnd() < 0.5 ? "F" : "Fuel") : hc[0];
  var it4 = shuffle([{ label: name4, v: ri(10, 99) }, { label: "Rent", v: ri(10, 99) }, { label: "Food", v: ri(10, 99) }]);
  var S4 = sheet({ ncol: 4, j: 3, items: it4, heads: ["Item", hc[1], null, "Cost"] });
  S4.rows.push(["Total", "", "", "=SUM([" + name4 + "],[Rent])"]);
  add("header-too", { rows: S4.rows, expect: "base" });
}
// ---- F5: ranges [A]:[C] ----
for (var n5 = 0; n5 < 45; n5++) {
  var kind = pick(["plain", "plain", "subtotal", "blank", "text", "own", "reversed"]);
  var labs5 = shuffle(LABELS).slice(0, 4), it5 = labs5.map(function (l) { return { label: l, v: ri(10, 300) }; });
  var S5 = sheet({ ncol: 2, j: 1, items: it5, heads: ["Item", "Cost"] });
  var expect5 = "line", lines5 = {}, vals5 = {}, first = labs5[0], last = labs5[3];
  if (kind === "subtotal") { S5.rows.splice(3, 0, ["Subtotal", "=B2+B3"]); expect5 = "base"; }
  if (kind === "blank") { S5.rows.splice(3, 0, ["", ""]); expect5 = "base"; }
  if (kind === "text") { S5.rows.splice(3, 0, ["Other costs", "see below"]); expect5 = "base"; }
  var at5 = {}; S5.rows.forEach(function (r, k) { at5[r[0]] = k + 1; });
  if (kind === "own") { S5.rows.splice(3, 0, ["Total", "=SUM([" + first + "]:[" + last + "])"]); add("range-own", { rows: S5.rows, expect: "base" }); continue; }
  var a5 = kind === "reversed" ? last : first, b5 = kind === "reversed" ? first : last;
  S5.rows.push(["Total", "=SUM([" + a5 + "]:[" + b5 + "])"]);
  var c5 = "B" + S5.rows.length;
  lines5[c5] = "=SUM(B" + at5[a5] + ":B" + at5[b5] + ")"; vals5[c5] = it5.reduce(function (s, x) { return s + x.v; }, 0);
  add("range-" + kind, { rows: S5.rows, expect: expect5, lines: lines5, values: vals5, why: kind === "subtotal" ? "the range takes in the Subtotal row: a line would count Labour and Parts twice" : "" });
}
// ---- F6: a total that names a subtotal and the rows under it (double count written by the model) ----
for (var n6 = 0; n6 < 15; n6++) {
  var a6 = ri(10, 99), b6 = ri(10, 99);
  var rows6 = [["Item", "Cost"], ["Labour", String(a6)], ["Parts", String(b6)], ["Subtotal", "=SUM([Labour],[Parts])"], ["Total", "=SUM([Labour],[Parts],[Subtotal])"]];
  add("double-written", { rows: rows6, expect: "line", lines: { B4: "=SUM(B2,B3)", B5: "=SUM(B2,B3,B4)" }, values: { B4: a6 + b6, B5: 2 * (a6 + b6) } });
}
// ---- F7: cells that are not plain numbers in the formula's column ----
var NOTNUM = ["12%", "2026-01-05", "5 kg", "$40", "1,500", "cheap", "", "40 USD", "3/4", "1e3", "+40", ".5", "N/A", "TBC", "~30"];
for (var n7 = 0; n7 < 45; n7++) {
  var bad7 = NOTNUM[n7 % NOTNUM.length];
  var rows7 = [["Item", "Cost"], ["Labour", String(ri(10, 99))], ["Parts", bad7], ["Travel", String(ri(10, 99))], ["Total", "=SUM([Labour],[Parts],[Travel])"]];
  add("notnum", { rows: rows7, expect: "base", note: bad7 });
}
// ---- F8: chains that name each other ----
for (var n8 = 0; n8 < 35; n8++) {
  var a8 = ri(10, 500), b8 = ri(10, 500), c8 = ri(10, 500), rate = pick([0.2, 0.16, 0.15, 0.075]), shape8 = ri(0, 3), rows8, L8, V8;
  if (shape8 === 0) { rows8 = [["Item", "Cost"], ["Labour", "" + a8], ["Parts", "" + b8], ["Subtotal", "=[Labour]+[Parts]"], ["Tax", "=[Subtotal]*" + rate], ["Total", "=[Subtotal]+[Tax]"]];
    L8 = { B4: "=B2+B3", B5: "=B4*" + rate, B6: "=B4+B5" }; V8 = { B4: a8 + b8, B5: (a8 + b8) * rate, B6: (a8 + b8) * (1 + rate) }; }
  else if (shape8 === 1) { rows8 = [["Item", "Cost"], ["Labour", "" + a8], ["Parts", "" + b8], ["Travel", "" + c8], ["Subtotal", "=SUM([Cost])"], ["VAT rate", "" + rate], ["VAT", "=[Subtotal]*[VAT rate]"], ["Total", "=[Subtotal]+[VAT]"]];
    L8 = { B7: "=B5*B6", B8: "=B5+B7" }; V8 = { B5: a8 + b8 + c8, B7: (a8 + b8 + c8) * rate, B8: (a8 + b8 + c8) * (1 + rate) }; }
  else if (shape8 === 2) { rows8 = [["Item", "Cost"], ["Labour", "" + a8], ["Parts", "" + b8], ["Total", "=SUM([Labour],[Parts])"], ["Deposit", "=ROUND([Total]*0.3,2)"], ["Balance", "=[Total]-[Deposit]"]];
    L8 = { B4: "=SUM(B2,B3)", B5: "=ROUND(B4*0.3,2)", B6: "=B4-B5" }; V8 = { B4: a8 + b8, B5: r2((a8 + b8) * 0.3), B6: a8 + b8 - r2((a8 + b8) * 0.3) }; }
  else { rows8 = [["Item", "Cost"], ["Labour", "" + a8], ["Tax", "=[Total]*0.1"], ["Total", "=[Labour]+[Tax]"]]; L8 = null; }
  if (L8) add("chain" + shape8, { rows: rows8, expect: "line", lines: L8, values: V8 });
  else add("chain-loop", { rows: rows8, expect: "base" });
}
// ---- F9: a column and a row mixed ----
for (var n9 = 0; n9 < 20; n9++) {
  var rows9 = [["Item", "Hours", "Rate", "Cost"], ["Labour", "3", "25", "=[Hours]*[Rate]"], ["Parts", "", "", "" + ri(10, 99)], ["Travel", "", "", "" + ri(10, 99)]];
  rows9.push(["Total", "", "", pick(["=SUM([Cost],[Parts])", "=[Rate]*[Labour]", "=SUM([Labour],[Parts])+[Hours]", "=[Parts]+[Travel]+[Cost]", "=SUM([Labour],[Parts],[Travel])*[Rate]"])]);
  add("mixed", { rows: rows9, expect: "base" });
}
// ---- F10: names inside quotes ----
for (var n10 = 0; n10 < 18; n10++) {
  var a10 = ri(10, 99), b10 = ri(10, 99), k10 = n10 % 3, rows10 = [["Item", "Cost"], ["Labour", "" + a10], ["Parts", "" + b10]];
  if (k10 === 0) { rows10.push(["Check", "=IF([Labour]>[Parts],\"[Labour]\",\"[Parts]\")"]); add("quotes", { rows: rows10, expect: "line", lines: { B4: "=IF(B2>B3,\"[Labour]\",\"[Parts]\")" }, values: { B4: a10 > b10 ? "[Labour]" : "[Parts]" } }); }
  else if (k10 === 1) { rows10.push(["Check", "=\"[Labour]\""]); add("quotes-only", { rows: rows10, expect: "base" }); }
  else { rows10.push(["Note", "=[Labour]&\" for [Parts]\""]); add("quotes-join", { rows: rows10, expect: "line", lines: { B4: "=B2&\" for [Parts]\"" }, values: { B4: a10 + " for [Parts]" } }); }
}
// ---- F11: absolute or other-sheet looking names ----
["[$Labour]", "[Sheet1!Labour]", "['Labour']", "[Labour$]", "[@Labour]", "[#Labour]", "[Labour!B2]", "[Table1[Labour]]", "[Labour.]", "[Labour:]", "[:Labour]", "[Labour;Parts]", "[Labour,Parts]", "[Labour Parts]", "[Labour+Parts]"].forEach(function (nm) {
  add("absname", { rows: [["Item", "Cost"], ["Labour", "40"], ["Parts", "30"], ["Total", "=SUM(" + nm + ",[Parts])"]], expect: "base" });
});
// ---- F12: long sheets ----
for (var n12 = 0; n12 < 16; n12++) {
  var len = ri(30, 70), rows12 = [[n12 % 4 ? "When" : "Day", "Litres"]], vals = [];
  for (var d = 1; d <= len; d++) { var v12 = ri(1, 60); vals.push(v12); rows12.push(["Day " + d, "" + v12]); }
  var pickd = shuffle(vals.map(function (x, k) { return k; })).slice(0, ri(2, 5));
  rows12.push(["Chosen", "=SUM(" + pickd.map(function (k) { return "[Day " + (k + 1) + "]"; }).join(",") + ")"]);
  var c12 = "B" + rows12.length, o12 = {}, v12o = {}; o12[c12] = "=SUM(" + pickd.map(function (k) { return "B" + (k + 2); }).join(",") + ")"; v12o[c12] = pickd.reduce(function (s, k) { return s + vals[k]; }, 0);
  add(len + 2 > 60 ? "long-over60" : "long", { rows: rows12, expect: len + 2 > 60 ? "either" : "line", lines: o12, values: v12o });
}
// ---- F13: header not on row 1 ----
for (var n13 = 0; n13 < 20; n13++) {
  var a13 = ri(10, 99), b13 = ri(10, 99), c13 = ri(10, 99), t13 = pick(["Repair bill", "March 2026", "Budget", "Shed costs"]);
  var rows13 = [[t13], ["Item", "Cost"], ["Labour", "" + a13], ["Parts", "" + b13], ["Travel", "" + c13], ["Total", "=SUM([Labour],[Parts],[Travel])"]];
  if (n13 % 4 === 3) { rows13.splice(1, 0, ["Prepared by Sam"]); }
  var c13c = "B" + rows13.length, at13 = {}; rows13.forEach(function (r, k) { at13[r[0]] = k + 1; });
  var o13 = {}, v13 = {}; o13[c13c] = "=SUM(B" + at13.Labour + ",B" + at13.Parts + ",B" + at13.Travel + ")"; v13[c13c] = a13 + b13 + c13;
  add("title-first", { rows: rows13, expect: "line", lines: o13, values: v13 });
}
// title row whose words match a bracket name: the header row is row 2 and is "Cost | ..." -- [Cost] is not a column then
for (var n13b = 0; n13b < 6; n13b++) add("title-header-name", { rows: [["Costs of the shed"], ["Item", "Cost"], ["Labour", "40"], ["Parts", "20"], ["Total", "=SUM([Cost])"]], expect: "base" });
// ---- F14: first column numbers ----
for (var n14 = 0; n14 < 20; n14++) {
  var y0 = ri(2015, 2022), ys = [y0, y0 + 1, y0 + 2], vs14 = ys.map(function () { return ri(100, 900); });
  var rows14 = [["Year", "Income"]].concat(ys.map(function (y, k) { return ["" + y, "" + vs14[k]]; }));
  var k14 = n14 % 3;
  if (k14 === 0) { rows14.push(["Growth", "=[" + ys[2] + "]-[" + ys[1] + "]"]); add("numlabels", { rows: rows14, expect: "line", lines: { B5: "=B4-B3" }, values: { B5: vs14[2] - vs14[1] } }); }
  else if (k14 === 1) { rows14.push(["Total", "=SUM([" + ys.join("],[") + "])"]); add("numlabels", { rows: rows14, expect: "line", lines: { B5: "=SUM(B2,B3,B4)" }, values: { B5: vs14[0] + vs14[1] + vs14[2] } }); }
  else { rows14.push(["Total", "=SUM([" + ys[0] + "]:[" + ys[2] + "])"]); add("numlabels-range", { rows: rows14, expect: "line", lines: { B5: "=SUM(B2:B4)" }, values: { B5: vs14[0] + vs14[1] + vs14[2] } }); }
}
// numbers 1..n as labels and a formula using [2] -- could be the number 2: either way the value must be the row's if handed
for (var n14b = 0; n14b < 6; n14b++) add("numlabels-small", { rows: [["No", "Cost"], ["1", "40"], ["2", "30"], ["3", "20"], ["Total", "=[1]+[2]+[3]"]], expect: "either", values: { B5: 90 } });
// ---- F15: formula in column A ----
for (var n15 = 0; n15 < 10; n15++) add("colA", { rows: [["Cost", "Item"], ["40", "Labour"], ["30", "Parts"], ["=SUM([Labour],[Parts])", "Total"]], expect: "base" });
// ---- F16: the formula's own row named ----
for (var n16 = 0; n16 < 10; n16++) add("ownrow", { rows: [["Item", "Cost"], ["Labour", "40"], ["Parts", "30"], [pick(["Total", "total", "**Total**"]), pick(["=SUM([Labour],[Parts],[Total])", "=[Total]+[Labour]"])]], expect: "base" });
// ---- F17: labels that look like cells ----
[["B2", "base"], ["A3", "base"], ["Q4", "line"], ["CO2", "line"], ["AA3", "line"], ["Z9", "line"], ["H2O", "line"], ["C3PO", "line"], ["B20", "line"], ["b2", "base"]].forEach(function (p) {
  for (var q = 0; q < 2; q++) {
    var vA = ri(10, 99), vB = ri(10, 99);
    var rows17 = [["Item", "Cost"], [p[0], "" + vA], ["Rent", "" + vB], ["Total", "=[" + p[0] + "]+[Rent]"]];
    add("celllike-" + p[0], { rows: rows17, expect: p[1], lines: { B4: "=B2+B3" }, values: { B4: vA + vB } });
  }
});
// ---- F18: a named row whose cell is a formula giving an error or text, or a broken [name] ----
["=1/0", "=[Nothing]*2", "=\"forty\"", "=UPPER(\"x\")", "=B9", "=SQRT(-1)", "=[Qty]*[Price]"].forEach(function (bad) {
  for (var q = 0; q < 2; q++) add("badrow", { rows: [["Item", "Cost"], ["Labour", "40"], ["Parts", bad], ["Total", "=SUM([Labour],[Parts])"]], expect: bad === "=B9" ? "either" : "base", values: { B4: 40 }, note: bad });
});
// ---- F19: a one-row SUM directly above =SUM([Cost]) (1.24.59 reads a summary row there) ----
for (var n19 = 0; n19 < 15; n19++) {
  var a19 = ri(10, 99), b19 = ri(10, 99), fn19 = pick(["SUM", "MAX", "AVERAGE"]);
  var rows19 = [["Item", "Cost"], ["Labour", "" + a19], ["Parts", "" + b19], ["Labour again", "=" + fn19 + "([Labour])"], ["Total", "=SUM([Cost])"]];
  add("summary-above", { rows: rows19, expect: "line", lines: { B4: "=" + fn19 + "(B2)" }, values: { B4: a19 }, after: { B5: "same as 1.24.59 with the line" } });
}
// ---- F20: several columns, one total row ----
for (var n20 = 0; n20 < 15; n20++) {
  var m = ri(2, 9), hd = ["Item"], R = [["Rent"], ["Food"], ["Water"]];
  for (var k20 = 0; k20 < m; k20++) { hd.push(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"][k20]); R.forEach(function (r) { r.push("" + ri(5, 99)); }); }
  var tot = ["Total"], L20 = {}, V20 = {};
  for (k20 = 1; k20 <= m; k20++) { tot.push("=SUM([Rent],[Food],[Water])"); L20[col(k20) + 5] = "=SUM(" + col(k20) + "2," + col(k20) + "3," + col(k20) + "4)"; V20[col(k20) + 5] = +R[0][k20] + +R[1][k20] + +R[2][k20]; }
  add("months", { rows: [hd].concat(R).concat([tot]), expect: "line", lines: L20, values: V20 });
}
// ---- F21: the named rows below the formula ----
for (var n21 = 0; n21 < 10; n21++) {
  var a21 = ri(10, 99), b21 = ri(10, 99);
  add("below", { rows: [["Item", "Cost"], ["Total", "=[Labour]+[Parts]"], ["Labour", "" + a21], ["Parts", "" + b21]], expect: "line", lines: { B2: "=B3+B4" }, values: { B2: a21 + b21 } });
}
// ---- F22: cell names mixed in ----
for (var n22 = 0; n22 < 10; n22++) {
  var a22 = ri(10, 99), b22 = ri(10, 99), mk = n22 % 2;
  var rows22 = [["Item", "Cost"], ["Labour", "" + a22], ["Parts", "" + b22], ["Total", mk ? "=[Labour]+B3" : "=[Labour]+[B3]"]];
  add("cellmix" + mk, { rows: rows22, expect: mk ? "line" : "base", lines: { B4: "=B2+B3" }, values: { B4: a22 + b22 } });
}
// ---- F23: the name as a word in another column ----
for (var n23 = 0; n23 < 12; n23++) {
  var a23 = ri(10, 99), b23 = ri(10, 99), c23 = ri(10, 99), mk23 = n23 % 2;
  var rows23 = mk23 ? [["Item", "Supplier", "Cost"], ["Labour", "Parts", "" + a23], ["Parts", "Smith", "" + b23], ["Travel", "Jones", "" + c23], ["Total", "", "=[Parts]+[Travel]"]]
    : [["Item", "Supplier", "Cost"], ["Labour", "Fuel", "" + a23], ["Bolts", "Smith", "" + b23], ["Total", "", "=[Fuel]+[Labour]"]];
  add("word-elsewhere" + mk23, { rows: rows23, expect: mk23 ? "line" : "base", lines: mk23 ? { C5: "=C3+C4" } : {}, values: mk23 ? { C5: b23 + c23 } : {} });
}
// ---- F24: a sheet of settings, read down ----
for (var n24 = 0; n24 < 15; n24++) {
  var h24 = ri(1, 12), r24 = ri(10, 60), p24 = ri(5, 200);
  add("vertical", { rows: [["What", "Value"], ["Hours", "" + h24], ["Rate", "" + r24], ["Parts", "" + p24], ["Labour", "=[Hours]*[Rate]"], ["Total", "=[Labour]+[Parts]"]], expect: "line", lines: { B5: "=B2*B3", B6: "=B5+B4" }, values: { B5: h24 * r24, B6: h24 * r24 + p24 } });
}
// ---- F25: lower case and AVG ----
for (var n25 = 0; n25 < 10; n25++) {
  var a25 = ri(10, 99), b25 = ri(10, 99), f25 = n25 % 2 ? "=sum([Labour],[Parts])" : "=AVG([Labour],[Parts])";
  add("fnspell", { rows: [["Item", "Cost"], ["Labour", "" + a25], ["Parts", "" + b25], ["Total", f25]], expect: "either", values: { B4: n25 % 2 ? a25 + b25 : (a25 + b25) / 2 } });
}
// ---- F26: a range over a total row in the middle and a percent row; and a SUM of rows that holds a count ----
for (var n26 = 0; n26 < 10; n26++) {
  var a26 = ri(10, 99), b26 = ri(10, 99), c26 = ri(10, 99);
  add("range-total-mid", { rows: [["Item", "Cost"], ["Labour", "" + a26], ["Parts", "" + b26], ["Total so far", "=SUM(B2:B3)"], ["Travel", "" + c26], ["Grand total", "=SUM([Labour]:[Travel])"]], expect: "base", why: "the range takes in Total so far: a line would count Labour and Parts twice" });
}
// ---- F27: a row-named total, then a summary of the column under it (=AVERAGE([Cost])): the summary must stay the items' ----
var STATS = [["Average", "AVERAGE", function (v) { return v.reduce(function (a, b) { return a + b; }, 0) / v.length; }], ["Highest", "MAX", function (v) { return Math.max.apply(null, v); }], ["Lowest", "MIN", function (v) { return Math.min.apply(null, v); }], ["How many", "COUNT", function (v) { return v.length; }]];
for (var n27 = 0; n27 < 24; n27++) {
  var labs27 = shuffle(LABELS).slice(0, ri(2, 4)), v27 = labs27.map(function () { return ri(10, 300); });
  var rows27 = [["Item", "Cost"]].concat(labs27.map(function (l, k) { return [l, "" + v27[k]]; }));
  var tr27 = rows27.length + 1; rows27.push(["Total", "=SUM(" + labs27.map(function (l) { return "[" + l + "]"; }).join(",") + ")"]);
  var st27 = shuffle(STATS).slice(0, ri(1, 3)), down = {};
  st27.forEach(function (s) { rows27.push([s[0], "=" + s[1] + "([Cost])"]); down["B" + rows27.length] = s[2](v27); });
  var L27 = {}, V27 = {}; L27["B" + tr27] = "=SUM(" + labs27.map(function (l, k) { return "B" + (k + 2); }).join(",") + ")"; V27["B" + tr27] = v27.reduce(function (a, b) { return a + b; }, 0);
  add("stat-under", { rows: rows27, expect: "line", lines: L27, values: V27, down: down });
}
for (var n27b = 0; n27b < 10; n27b++) {
  var v27b = [ri(10, 300), ri(10, 300), ri(10, 300)], s27b = pick(STATS);
  var rows27b = [["Item", "Cost"], ["Labour", "" + v27b[0]], ["Parts", "" + v27b[1]], ["Travel", "" + v27b[2]], ["Total", "=SUM([Labour]:[Travel])"], [s27b[0], "=" + s27b[1] + "([Cost])"]];
  add("stat-under-range", { rows: rows27b, expect: "line", lines: { B5: "=SUM(B2:B4)" }, values: { B5: v27b[0] + v27b[1] + v27b[2] }, down: { B6: s27b[2](v27b) } });
}
// ---- F28: a row-named subtotal, shipping typed under it, then =SUM([Cost]) ----
for (var n28 = 0; n28 < 16; n28++) {
  var a28 = ri(10, 300), b28 = ri(10, 300), s28 = ri(5, 40), rng = n28 % 2;
  var rows28 = [["Item", "Cost"], ["Labour", "" + a28], ["Parts", "" + b28], ["Subtotal", rng ? "=SUM([Labour]:[Parts])" : "=SUM([Labour],[Parts])"], ["Shipping", "" + s28], ["Grand total", "=SUM([Cost])"]];
  add("sub-ship" + rng, { rows: rows28, expect: "line", lines: { B4: rng ? "=SUM(B2:B3)" : "=SUM(B2,B3)" }, values: { B4: a28 + b28 }, down: { B6: a28 + b28 + s28 } });
}
fs.writeFileSync(__dirname + "/inputs.json", JSON.stringify(cases, null, 0).replace(/\},\{"rows/g, "},\n{\"rows"));
console.log(cases.length + " inputs");
