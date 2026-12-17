// sheet_total_line.js -- order h1 (2026-12-16), written by the lead's check-writer before the code: a formula that
// names ROWS in brackets as if they were columns (=SUM([Labour],[Parts],[Travel]) under a header Item | ... | Cost)
// goes back with the line to write for THIS sheet: each name replaced by the cell of that row in the formula's own
// column (write D5 as =SUM(D2,D3,D4)). Before, it went back as "names [Parts], which is not a column (the columns
// are ...)", with no line. Seen: make-sheet-excel failed on all six GitHub runs of 1.24.58 and 1.24.59; the 0.8B, the
// 2B and the 4B each summed row names in brackets.
//   Contract (agent plan h1): only when EVERY bracketed name in the formula is not a column, is the first cell of
//   exactly one row (not the formula's own row), and that row holds a number or a formula in the formula's column;
//   then the problems about that formula hold "write <cell> as <formula with the names replaced>" once (each
//   [name] replaced by the cell, everything else in the formula as the model wrote it), and no
//   "which is not a column" for it. Otherwise every problem is as on 1.24.59.
"use strict";
var T = require("./cards_boot_1259.js");
var fs = require("fs"), path = require("path");
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
// [what, rows, the cell, the line to write, the value it must give]
var FIT = [
  ["three rows summed", ["Item | Hours | Rate | Cost", "Welding | 2 | 30 | =[Hours]*[Rate]", "Paint | | | 15", "Transport | | | 8", "Total | | | =SUM([Welding],[Paint],[Transport])"], "D5", "=SUM(D2,D3,D4)", 83],
  ["two rows added with +", ["Item | Cost", "Seeds | 120", "Fertiliser | 300", "Total | =[Seeds]+[Fertiliser]"], "B4", "=B2+B3", 420],
  ["a total in column C", ["Job | Price | Amount", "Roof | | 900", "Gutter | | 150", "Total | | =SUM([Roof],[Gutter])"], "C4", "=SUM(C2,C3)", 1050],
  ["values that are formulas", ["Item | Qty | Price | Line", "Bolts | 20 | 0.5 | =B2*C2", "Nuts | 20 | 0.2 | =B3*C3", "Washers | 40 | 0.1 | =B4*C4", "Total | | | =SUM([Bolts],[Nuts],[Washers])"], "D5", "=SUM(D2,D3,D4)", 18],
  ["rows named in another order", ["Item | Cost", "Labour | 75", "Parts | 40", "Travel | 12", "Total | =SUM([Travel],[Labour],[Parts])"], "B5", "=SUM(B4,B2,B3)", 127],
  ["two words in a row's name", ["Item | Cost", "Water pump | 250", "Pipe fittings | 60", "Total | =SUM([Water pump],[Pipe fittings])"], "B4", "=SUM(B2,B3)", 310],
  ["a total under five rows", ["Week | Litres", "Mon | 20", "Tue | 25", "Wed | 30", "Thu | 20", "Fri | 15", "Total | =SUM([Mon],[Tue],[Wed],[Thu],[Fri])"], "B7", "=SUM(B2,B3,B4,B5,B6)", 110],
  ["an average of rows", ["Field | Yield", "North | 12", "South | 18", "Average | =AVERAGE([North],[South])"], "B4", "=AVERAGE(B2,B3)", 15],
  ["one row less another", ["Item | Amount", "Income | 500", "Costs | 320", "Left | =[Income]-[Costs]"], "B4", "=B2-B3", 180],
  ["a row times a number", ["Item | Cost", "Labour | 80", "With tax | =[Labour]*1.16"], "B3", "=B2*1.16", 92.8],
  ["four columns, the total in the last", ["Item | Hours | Rate | Cost", "Cutting | 1 | 20 | =B2*C2", "Sewing | 3 | 15 | =B3*C3", "Total | | | =SUM([Cutting],[Sewing])"], "D4", "=SUM(D2,D3)", 65],
  ["rows of the 0.8B's kind (numbers, not formulas, in the column)", ["Item | Qty | Price | Total", "Labour | 2 | 30 | 60", "Parts | 1 | 25 | 25", "Travel | 1 | 10 | 10", "Grand total | | | =SUM([Labour], [Parts], [Travel])"], "D5", "=SUM(D2, D3, D4)", 95]
];
// near-misses: every problem as on the untouched 1.24.59 (recorded), and none of them "write ... as ..."
var NOT = [
  ["a real column summed", ["Item | Cost", "Seeds | 120", "Fertiliser | 300", "Total | =SUM([Cost])"]],
  ["a column and rows mixed", ["Labour | Hours | Rate per hour | Labour Cost", "Total | 3 | 25 | =[Hours]*[Rate per hour]", "Parts | | | 40", "Travel | | | 12", "Total Cost | | | =SUM([Labour Cost],[Parts],[Travel])"]],
  ["a name on two rows", ["Item | Cost", "Paint | 30", "Paint | 45", "Brushes | 10", "Total | =SUM([Paint],[Brushes])"]],
  ["a row empty in the formula's column", ["Item | Hours | Cost", "Labour | 3 | 75", "Parts | 40 |", "Total | | =SUM([Labour],[Parts])"]],
  ["a name that is nothing", ["Item | Cost", "Seeds | 120", "Total | =SUM([Seeds],[Diesel])"]],
  ["the formula's own row named", ["Item | Cost", "Seeds | 120", "Total | =SUM([Seeds],[Total])"]],
  ["a name that is a column and a row", ["Item | Cost | Tax", "Cost | 10 | 1", "Tax | 20 | 2", "Total | =SUM([Cost]) | =SUM([Tax])"]],
  ["a row's formula", ["Item | Qty | Price | Cost", "Bolts | 20 | 0.5 | =[Qty]*[Price]", "Total | | | =SUM([Cost])"]],
  ["a label not in the first column", ["Qty | Item | Cost", "2 | Seeds | 120", "1 | Hoe | 300", "| Total | =SUM([Seeds],[Hoe])"]],
  ["text where the value should be", ["Item | Cost", "Seeds | cheap", "Hoe | 300", "Total | =SUM([Seeds],[Hoe])"]],
  ["cell names already", ["Item | Cost", "Seeds | 120", "Hoe | 300", "Total | =SUM(B2:B3)"]],
  ["a name in the header row only", ["Item | Cost", "Seeds | 120", "Total | =SUM([Item])"]]
];
var REC = path.join(__dirname, "fixtures", "sheet_total_line_1.24.59.json");
var w = T.boot(process.argv.filter(function (a, i) { return i > 1 && a !== "--record"; })[0]);
setTimeout(function () {
  var L = w.Lantern, act = L.aiAct, S = L.aiSheet;
  function made(rows) {
    try { var b = act.find("MAKE SHEET: Test\n" + rows.join("\n") + "\nEND")[0]; var r = S.table(b); return { problems: (r.problems || []).map(String), values: r.plan ? r.plan.values : null }; }
    catch (e) { return { problems: ["THROW " + e.message], values: null }; }
  }
  if (process.argv.indexOf("--record") >= 0) {
    var r0 = {};
    NOT.forEach(function (n) { r0[n[0]] = made(n[1]).problems; });
    T.questions(L).forEach(function (it) { if (/^MAKE SHEET/.test(String(it.ideal || ""))) r0["bench ideal " + it.id] = made(String(it.ideal).split("\n").slice(1, -1)).problems; });
    fs.writeFileSync(REC, JSON.stringify(r0, null, 1) + "\n"); console.log("recorded " + Object.keys(r0).length + " cases to " + REC); process.exit(0);
  }
  var rec = null; try { rec = JSON.parse(fs.readFileSync(REC, "utf8")); } catch (e) { rec = null; }
  ok("the record of the untouched 1.24.59 is there", !!rec);
  ok("Lantern.aiSheet.table and Lantern.aiAct.find are there", !!(S && S.table && act && act.find));
  FIT.forEach(function (f) {
    var r = made(f[1]), want = "write " + f[2] + " as " + f[3];
    var about = r.problems.filter(function (x) { return x.indexOf(f[2] + " ") === 0 || x.indexOf(f[2] + ":") === 0; });
    ok("rows named: " + f[0] + " -> \u201c" + want + "\u201d, once", r.problems.join("\n").split(want).length === 2, r.problems);
    ok("  and no \u201cwhich is not a column\u201d about " + f[2], !about.some(function (x) { return /which is not a column/.test(x); }) && !r.problems.some(function (x) { return x.indexOf(f[2] + " (") === 0 && /not a column/.test(x); }), about);
    // the line handed over, put in its cell: the sheet then has no problem and the cell its value
    var fixed = f[1].slice(), n = parseInt(f[2].slice(1), 10) - 1, cells = fixed[n].split("|"), col = f[2].charCodeAt(0) - 65;
    cells[col] = " " + f[3] + (col === cells.length - 1 ? "" : " "); fixed[n] = cells.join("|");
    var r2 = made(fixed), v = r2.values ? Number(r2.values[f[2]]) : NaN;
    ok("  the line written in " + f[2] + " (check of the case): no problem, and " + f[2] + " is " + f[4], !r2.problems.length && Math.abs(v - f[4]) <= 1e-9 * Math.max(1, f[4]), [r2.problems, v, fixed[n]]);
  });
  NOT.forEach(function (n) {
    var p = made(n[1]).problems;
    ok("as on 1.24.59: " + n[0], !!rec && JSON.stringify(rec[n[0]]) === JSON.stringify(p) && !p.some(function (x) { return /\bwrite [A-Z]+\d+ as =/.test(x); }), [p, rec && rec[n[0]]]);
  });
  var bench = 0, moved = [];
  T.questions(L).forEach(function (it) {
    if (!/^MAKE SHEET/.test(String(it.ideal || ""))) return;
    bench++;
    var p = made(String(it.ideal).split("\n").slice(1, -1)).problems;
    if (!rec || JSON.stringify(rec["bench ideal " + it.id]) !== JSON.stringify(p)) moved.push([it.id, p]);
  });
  ok("the " + bench + " bench model answers written as MAKE SHEET have the problems they had on 1.24.59", bench >= 1 && !moved.length, moved);
  console.log(fails ? fails + " SHEET TOTAL LINE FAILURES (" + passes + " passed)" : "ALL SHEET TOTAL LINE CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 300);
