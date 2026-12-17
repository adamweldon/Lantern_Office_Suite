// gen.js -- makes the sheets and my own expected outcome for each (independent of the candidate's code)
// node gen.js > writes inputs_raw.json (no base problems yet)
"use strict";
var fs = require("fs");
var seed = 12345;
function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
function pick(a) { return a[Math.floor(rnd() * a.length)]; }
function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function col(j) { return String.fromCharCode(65 + j); }

var FIRSTH = ["Item", "Job", "Week", "Field", "Task", "Thing", "Line"];
var HEADS = ["Hours", "Rate", "Qty", "Price", "Amount", "Litres", "Yield", "Weight", "Count", "Score", "Value", "Cost"];
var LABELS = ["Seeds", "Water pump", "Pipe fittings", "LABOUR", "parts", "Nails 50mm", "2024", "Q3", "Tax & fees", "Mr. Smith's", "Roof (east)", "Bolts, nuts", "1.5", "Fuel", "Mon", "Tue", "Feed", "Rent", "Repairs", "Diesel", "Goats", "Hens", "Wheat", "Bean rows", "Z9", "SUM", "Max", "North field", "Plot-7", "Extra/misc", "Tools", "Wire", "Glue", "Nails", "Hammer", "Saw"];
var cases = [];

function evalExpr(expr, valOf, rangeOf) {
  // expr: model formula without '=' with [names]; replace ranges, names, functions; evaluate in JS
  var RR = [];
  var s = expr.replace(/\x22[^\x22]*\x22/g, "0");
  s = s.replace(/\x5B([^\x5D]+)\x5D\s*:\s*\x5B([^\x5D]+)\x5D/g, function (m, a, b) { RR.push(rangeOf(a, b)); return "__R(__G(" + (RR.length - 1) + "))"; });
  s = s.replace(/\x5B([^\x5D]+)\x5D/g, function (m, n) { return "(" + valOf(n) + ")"; });
  s = s.replace(/\bSUM\(/g, "__SUM(").replace(/\bAVERAGE\(/g, "__AVG(").replace(/\bMAX\(/g, "__MAX(").replace(/\bMIN\(/g, "__MIN(").replace(/\bROUND\(/g, "__ROUND(");
  function flat(args) { var o = []; args.forEach(function (a) { if (a && a.__r) o = o.concat(a.v); else o.push(a); }); return o; }
  var __G = function (i) { return RR[i]; };
  var __R = function (v) { return { __r: 1, v: v }; };
  var __SUM = function () { return flat([].slice.call(arguments)).reduce(function (x, y) { return x + y; }, 0); };
  var __AVG = function () { var f = flat([].slice.call(arguments)); return __SUM.apply(null, f) / f.length; };
  var __MAX = function () { return Math.max.apply(null, flat([].slice.call(arguments))); };
  var __MIN = function () { return Math.min.apply(null, flat([].slice.call(arguments))); };
  var __ROUND = function (x, d) { var p = Math.pow(10, d); return Math.round(x * p) / p; };
  return eval(s);   // eslint-disable-line no-eval
}

function make(k) {
  var nr = ri(2, 12), nc = ri(2, 8);
  var heads = [pick(FIRSTH)].concat(shuffle(HEADS).slice(0, nc - 1));
  var tags = [];
  var fc = ri(1, nc - 1);                     // formula column
  if (rnd() < 0.04) { fc = 0; tags.push("formula in column A"); }
  var nData = Math.max(2, nr - 1);
  var labels = shuffle(LABELS).slice(0, nData);
  var rows = [heads.slice()];
  var vals = {};                              // label row index -> numeric value in fc (my reckoning) or null
  for (var r = 0; r < nData; r++) {
    var row = [labels[r]];
    for (var j = 1; j < nc; j++) row.push(String(ri(1, 50)));
    rows.push(row);
  }
  // formula row position: usually last, sometimes in the middle
  var fr = rows.length;
  var mid = rnd() < 0.2;
  var totLabel = pick(["Total", "Grand total", "TOTAL", "Sum", "**Total**", "All", ""]);
  if (totLabel === "") tags.push("blank first cell on the total row");
  var frow = [totLabel]; for (var j2 = 1; j2 < nc; j2++) frow.push("");
  if (mid && rows.length > 3) { fr = ri(2, rows.length - 1); rows.splice(fr, 0, frow); tags.push("total row in the middle"); }
  else rows.push(frow);
  // variations of the data rows
  var variant = rnd();
  for (var r2 = 1; r2 < rows.length; r2++) {
    if (r2 === fr) continue;
    var c = rows[r2][fc]; var x = rnd();
    if (x < 0.07) rows[r2][fc] = String(ri(-20, 90) + 0.25);
    else if (x < 0.13 && fc > 0 && nc >= 3) {   // a formula from two other columns of this row
      var a = fc === 1 ? 2 : 1, b = fc === nc - 1 ? (a === 1 ? 2 : 1) : nc - 1;
      if (a !== b && a !== fc && b !== fc) rows[r2][fc] = "=" + col(a) + (r2 + 1) + "*" + col(b) + (r2 + 1);
    } else if (x < 0.17 && fc > 0 && nc >= 3) {
      var a2 = fc === 1 ? 2 : 1, b2 = fc === nc - 1 ? (a2 === 1 ? 2 : 1) : nc - 1;
      if (a2 !== b2 && a2 !== fc && b2 !== fc) rows[r2][fc] = "=[" + heads[a2] + "]*[" + heads[b2] + "]";
    }
  }
  // the special things
  var spec = pick(["plain", "plain", "plain", "plain", "pct", "cur", "thou", "text", "blank", "dup", "dupcase", "labelhead", "cellname", "ownrow", "mixcol", "quote", "bold", "twototals", "below", "hex", "spacename", "nomatch", "plural", "rangeown", "cycle", "labelB", "emptyname", "merged", "numberlabel"]);
  tags.push(spec);
  var dataIdx = []; for (var r3 = 1; r3 < rows.length; r3++) if (r3 !== fr) dataIdx.push(r3);
  var pickN = Math.min(dataIdx.length, ri(2, 5));
  var named = shuffle(dataIdx).slice(0, pickN);
  var form = pick(["SUM", "SUM", "SUM", "AVERAGE", "MAX", "MIN", "PLUSMINUS", "TIMES", "RANGE", "ROUND"]);
  var expectKind = "line";
  var label = function (r) { return rows[r][0]; };
  if (spec === "pct") { rows[named[0]][fc] = ri(5, 40) + "%"; expectKind = "either"; }
  if (spec === "cur") { rows[named[0]][fc] = "$" + ri(5, 40); expectKind = "either"; }
  if (spec === "thou") { rows[named[0]][fc] = "1,2" + ri(10, 99); expectKind = "either"; }
  var hexRow = -1; if (spec === "hex") { rows[named[0]][fc] = "0x1" + ri(0, 9); expectKind = "base"; hexRow = named[0]; }
  if (spec === "text") { rows[named[0]][fc] = pick(["n/a", "cheap", "TBC", "-"]); expectKind = "base"; }
  if (spec === "blank") { rows[named[0]][fc] = ""; expectKind = "base"; }
  if (spec === "dup") { rows[named[1]][0] = rows[named[0]][0]; expectKind = "base"; }
  if (spec === "dupcase") { rows[named[1]][0] = rows[named[0]][0].toUpperCase() === rows[named[0]][0] ? rows[named[0]][0].toLowerCase() : rows[named[0]][0].toUpperCase(); expectKind = "base"; }
  if (spec === "labelhead") { rows[named[0]][0] = heads[ri(1, nc - 1)]; expectKind = "base"; }
  if (spec === "cellname") { rows[named[0]][0] = pick(["A1", "B2", "A2"]); expectKind = "base"; }
  if (spec === "bold") { rows[named[0]][0] = "**" + rows[named[0]][0] + "**"; }
  if (spec === "numberlabel") { rows[named[0]][0] = pick(["2025", "3", "10.5", "7"]); }
  if (spec === "merged") { rows[named[0]][0] = ""; expectKind = "base"; }  // its name then names nothing
  if (spec === "below" && fr < rows.length - 1) { /* named may include rows below already */ }
  if (spec === "labelB") {   // labels in column B instead: swap A and B, the formula names column B's words
    rows.forEach(function (rw) { var t = rw[0]; rw[0] = rw[1] === undefined ? "" : rw[1]; rw[1] = t; });
    heads = rows[0];
    if (fc === 1) fc = 0;
    expectKind = "base";
  }
  // the formula's names
  var names = named.map(function (r) { var l = String(label(r)).replace(/^\*\*|\*\*$/g, ""); return l; });
  if (spec === "labelB") names = named.map(function (r) { return rows[r][1]; });
  if (spec === "merged") names[0] = "Misc";
  if (spec === "nomatch") { names[0] = names[0] + "x"; expectKind = "base"; }
  if (spec === "plural") { names[0] = names[0] + "s"; expectKind = "base"; }
  if (spec === "spacename") { names = names.map(function (n) { return pick([" " + n, n + " ", n.toLowerCase(), n.toUpperCase()]); }); }
  if (spec === "ownrow") { if (totLabel && totLabel !== "**Total**") { names.push(totLabel); expectKind = "base"; } else tags.push("(no own-row name possible)"); }
  if (spec === "twototals") { rows.splice(fr, 0, [totLabel || "Total"].concat(rows[fr].slice(1).map(function () { return ""; }))); rows[fr][fc] = "5"; fr++; dataIdx = null;
    // named rows shift
    named = named.map(function (r) { return r >= fr - 1 ? r + 1 : r; });
    if (totLabel && form !== "RANGE") { names.push(totLabel.replace(/\*\*/g, "")); expectKind = "base"; }
  }
  if (spec === "mixcol") { names.push(heads[fc === 1 && nc > 2 ? 2 : 1]); expectKind = "base"; }
  if (spec === "emptyname") { names.push(" "); expectKind = "base"; }
  var formula;
  var nb = names.map(function (n) { return "[" + n + "]"; });
  if (spec === "rangeown") { form = "RANGE"; }
  if (form === "SUM") formula = "=SUM(" + nb.join(pick([",", ", "])) + ")";
  else if (form === "AVERAGE") formula = "=AVERAGE(" + nb.join(",") + ")";
  else if (form === "MAX") formula = "=MAX(" + nb.join(",") + ")";
  else if (form === "MIN") formula = "=MIN(" + nb.join(",") + ")";
  else if (form === "PLUSMINUS") formula = "=" + nb.map(function (b, i) { return (i ? pick(["+", "-", " + ", " - "]) : "") + b; }).join("");
  else if (form === "TIMES") formula = "=" + nb[0] + "*1.2" + (nb.length > 1 ? "+" + nb.slice(1).join("+") : "");
  else if (form === "ROUND") formula = "=ROUND(SUM(" + nb.join(",") + ")*1.15,2)";
  else if (form === "RANGE") {
    var lo = Math.min.apply(null, named), hi = Math.max.apply(null, named);
    if (spec === "rangeown") { lo = Math.min(lo, fr - 1 < 1 ? 1 : fr - 1); hi = Math.max(hi, fr + 1 < rows.length ? fr + 1 : hi); if (fr === 1) lo = 1; }
    var nLo = String(rows[lo][spec === "labelB" ? 1 : 0]).replace(/\*\*/g, ""), nHi = String(rows[hi][spec === "labelB" ? 1 : 0]).replace(/\*\*/g, "");
    if (lo < fr && hi > fr && ["nomatch", "plural", "mixcol", "ownrow", "emptyname", "merged", "spacename"].indexOf(spec) < 0) { expectKind = "base"; tags.push("(range over its own row)"); } else if (spec === "rangeown") tags.push("(range not over own row)");
    if (lo === fr || hi === fr) expectKind = "base";
    if (["nomatch", "plural", "mixcol", "ownrow", "emptyname", "merged", "spacename"].indexOf(spec) >= 0) { formula = "=SUM(" + nb.join(",") + ")"; form = "SUM"; }
    else { formula = "=SUM([" + nLo + "]:[" + nHi + "])"; names = [nLo, nHi]; named = [lo, hi];
      for (var q = lo; q <= hi; q++) if (q !== fr && !/^(-?\d+(\.\d+)?|=.*)?$/.test(rows[q][fc]) && expectKind === "line") expectKind = "either"; }
  }
  if (spec === "hex" && form === "RANGE" && named.indexOf(hexRow) < 0 && tags.indexOf("(range over its own row)") < 0) { expectKind = "either"; tags.push("(hex inside a range)"); }
  if (spec === "quote") formula = formula + "&\x22 [" + names[0] + "] kg\x22";
  if (spec === "cycle" && fc > 0) { rows[named[0]][fc] = "=" + col(fc) + (fr + 1) + "*0.1"; expectKind = "base"; }
  rows[fr][fc] = formula;
  if (fc === 0) expectKind = "base";
  // own reckoning of the expected value and line
  var me = col(fc) + (fr + 1);
  function rowsWith(n) { var key = String(n).trim().toLowerCase(), o = []; for (var r = 1; r < rows.length; r++) if (String(rows[r][0]).replace(/\*\*/g, "").trim().toLowerCase() === key) o.push(r); return o; }
  // my notion of 'it is a column': equals a header (case-insensitive) or a header starts with it / it starts with a header (3+ letters)
  function isColumn(n) { var key = String(n).trim().toLowerCase(); return heads.some(function (h) { h = String(h).toLowerCase(); return h && (h === key || ((h.indexOf(key) === 0 || key.indexOf(h) === 0) && Math.min(h.length, key.length) >= 3)); }); }
  function isCell(n) { var m = /^\s*([A-Za-z])([0-9]{1,4})\s*$/.exec(n); return !!m && m[1].toUpperCase().charCodeAt(0) - 65 < nc && +m[2] >= 1 && +m[2] <= rows.length; }
  var unq = formula.split("\x22").filter(function (p, i) { return i % 2 === 0; }).join("");
  var allNames = []; unq.replace(/\x5B([^\x5D]+)\x5D/g, function (m, n) { allNames.push(n); return m; });
  if (expectKind !== "base") {
    var okAll = allNames.every(function (n) { if (isColumn(n) || isCell(n)) return false; var w = rowsWith(n); return w.length === 1 && w[0] !== fr; });
    if (!okAll) { expectKind = "base"; tags.push("(my check: a name is not one row)"); }
  }
  // value of a row in fc by my own reckoning
  function cellNum(r, c) {
    var t = String(rows[r][c] == null ? "" : rows[r][c]).trim();
    if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
    if (/^\$\d+$/.test(t)) return Number(t.slice(1));
    if (/^\d,\d{3}$/.test(t)) return Number(t.replace(",", ""));
    if (/^\d+%$/.test(t)) return Number(t.slice(0, -1)) / 100;
    var m = /^=([A-Z])(\d+)\*([A-Z])(\d+)$/.exec(t);
    if (m) return cellNum(+m[2] - 1, m[1].charCodeAt(0) - 65) * cellNum(+m[4] - 1, m[3].charCodeAt(0) - 65);
    m = /^=\x5B([^\x5D]+)\x5D\*\x5B([^\x5D]+)\x5D$/.exec(t);
    if (m) return cellNum(r, heads.indexOf(m[1])) * cellNum(r, heads.indexOf(m[2]));
    return NaN;
  }
  var line = null, value = null; try {
  if (expectKind !== "base") {
    line = formula.split("\x22").map(function (p, i) { return i % 2 ? p : p.replace(/\x5B([^\x5D]+)\x5D/g, function (m, n) { return col(fc) + (rowsWith(n)[0] + 1); }); }).join("\x22");
    value = evalExpr(formula.slice(1).split("&\x22")[0], function (n) { return cellNum(rowsWith(n)[0], fc); }, function (a, b) {
      var x = rowsWith(a)[0], y = rowsWith(b)[0], o = []; for (var r = Math.min(x, y); r <= Math.max(x, y); r++) { var v = cellNum(r, fc); if (!isNaN(v)) o.push(v); } return o; });
    if (spec === "quote") value = "text";
    if (typeof value === "number" && !isFinite(value)) { expectKind = "base"; line = null; value = null; tags.push("(my value not finite)"); }
  }
  } catch (e) { console.log("ERR", k, formula, JSON.stringify(rows), tags); throw e; }
  return { id: "s" + k, rows: rows.map(function (rw) { return rw.join(" | "); }), cell: me, formula: formula, expect: expectKind, line: line, value: value, tags: tags };
}
for (var k = 0; k < 520; k++) cases.push(make(k));
// hand-made cases: [rows, cell, expect, line, value, tag]
[
 [["Item | Cost", "Seeds | 120", "Hoe | 300", "Total | =IF([Seeds]>[Hoe],[Seeds],[Hoe])"], "B4", "line", "=IF(B2>B3,B2,B3)", 300, "IF"],
 [["Item | Cost", "Seeds | 120", "Hoe | 300", "Total | =([Seeds]+[Hoe])*15%"], "B4", "line", "=(B2+B3)*15%", 63, "percent in formula"],
 [["Item | Cost", "Seeds | 120", "Hoe | 300", "Total | =SUM([Seeds])"], "B4", "line", "=SUM(B2)", 120, "one name"],
 [["Item | Cost | Qty", "Seeds | 120 |", "Hoe | 300 |", "Total | | =SUM([Seeds],[Hoe])"], "C4", "base", null, null, "values in another column"],
 [["Item | Cost", "Seeds | 120", "Hoe | 300", "Total | =[Seeds]+[Hoe]+[Cost]"], "B4", "base", null, null, "row names and a column"],
 [["Item | Cost", "Seeds: | 120", "Hoe | 300", "Total | =[Seeds]+[Hoe]"], "B4", "base", null, null, "label with colon"],
 [["Item | Cost", "Seeds | 120", "Hoe | 300", "Total | =[Seeds]+[Hoe]&\x22 [Seeds]\x22"], "B4", "line", "=B2+B3&\x22 [Seeds]\x22", "text", "name in quotes kept"],
 [["Item | Cost", "Seeds | 120", "Hoe | 300", "Total | =SUM(\x22[Seeds]\x22)"], "B4", "base", null, null, "only a name in quotes"],
 [["Item | Cost", "Seeds | 120", "Hoe | 300", "Subtotal | =[Seeds]+[Hoe]", "With tax | =[Subtotal]*1.1"], "B5", "line", "=B4*1.1", 462, "a row that is itself a row-name formula"],
 [["Item | Cost", "TRUE | 5", "PI | 7", "Total | =[TRUE]+[PI]"], "B4", "line", "=B2+B3", 12, "names like constants"],
 [["Item | Cost", "A1 | 5", "Hoe | 7", "Total | =[A1]+[Hoe]"], "B4", "base", null, null, "label A1 is a cell"],
 [["Item | Cost", "C9 | 5", "Hoe | 7", "Total | =[C9]+[Hoe]"], "B4", "line", "=B2+B3", 12, "label C9 past the table"],
 [["Item | Cost", "Seeds | 120", "Hoe | 300", "Total | =SUM([Seeds]:[Hoe])"], "B4", "line", "=SUM(B2:B3)", 420, "range"],
 [["Item | Cost", "Seeds | 120", "Hoe | 300", "Total | =SUM([Seeds]:[Hoe],[Cost])"], "B4", "base", null, null, "range and column"],
 [["Item | Cost", "Seeds | 120", "Hoe | 300", "Total | =SUMPRODUCT([Seeds],[Hoe])"], "B4", "either", "=SUMPRODUCT(B2,B3)", 36000, "sumproduct"],
 [["Item | Cost", "Seeds | -120", "Hoe | +300", "Total | =[Seeds]+[Hoe]"], "B4", "line", "=B2+B3", 180, "signs"],
 [["Item | Cost", "Seeds | 1e2", "Hoe | 300", "Total | =[Seeds]+[Hoe]"], "B4", "either", "=B2+B3", 400, "1e2"],
 [["Item | Cost", "Seeds | .5", "Hoe | 300", "Total | =[Seeds]+[Hoe]"], "B4", "either", "=B2+B3", 300.5, ".5"],
 [["Item | Cost", "Seeds | 120", "Hoe | 300", "Total | =[Seeds]+[Hoe]", "Seeds | 5"], "B4", "base", null, null, "same name below"],
 [["Item | Cost", "Seeds | 120", "Hoe | 300", "| =[Seeds]+[Hoe]"], "B4", "line", "=B2+B3", 420, "blank first cell"],
 [["Item | Cost", "Seeds | 120", "Hoe | =B2*2", "Total | =[Seeds]+[Hoe]"], "B4", "line", "=B2+B3", 360, "row formula"],
 [["Item | Cost", "Seeds | 120", "Hoe | =\x22n/a\x22", "Total | =[Seeds]+[Hoe]"], "B4", "base", null, null, "row formula giving text"],
 [["Item | Cost", "Seeds | 120", "Hoe | =1/0", "Total | =[Seeds]+[Hoe]"], "B4", "base", null, null, "row formula giving an error"],
 [["Item | Cost", "Seeds | 120", "Hoe | 300", "Total | =[Seeds]+[Hoe]", "Tax | =[Total]*0.1"], "B5", "line", "=B4*0.1", 42, "a total named below"],
 [["Item | Cost", "Seeds | 120", "Hoe | 300", "Total | =[Seeds]+[Hoe]+[Tax]", "Tax | =B4*0.1"], "B4", "base", null, null, "cycle through a row below"]
].forEach(function (h, n) { cases.push({ id: "h" + n, rows: h[0].map(function (r) { return r.replace(/\\x22/g, "\x22").split("|").map(function (x) { return x.trim(); }).join(" | "); }), cell: h[1], formula: "", expect: h[2], line: h[3] && h[3].replace(/\\x22/g, "\x22"), value: h[4], tags: [h[5]] }); });
fs.writeFileSync(__dirname + "/inputs_raw.json", JSON.stringify(cases, null, 1));
var c = {}; cases.forEach(function (x) { c[x.expect] = (c[x.expect] || 0) + 1; }); console.log(cases.length, JSON.stringify(c));
