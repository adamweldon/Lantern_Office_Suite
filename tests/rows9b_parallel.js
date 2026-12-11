// rows9b_parallel.js -- acceptance checks for order s1 (AI_SCHEMATIC_PARALLEL): make-parallel-ohm-b, the 9B (1.24.52).
// A parallel question whose block is not closed goes back with the wire lines for THIS circuit (design rule 3); the
// guide line about parallel was withdrawn after review 1 (2026-12-10). Closed circuits and every other case stay as they are.
// The 9B's reply is read from tests/fixtures/bench_run_1.24.52_9B.json, not retyped.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var inner = fs.readFileSync(process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var FX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "bench_run_1.24.52_9B.json"), "utf8"));
var row = FX.filter(function (r) { return r.id === "make-parallel-ohm-b"; })[0];
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
function guard(name, f) { try { f(); } catch (e) { ok(name, false, "threw " + String(e && e.message).slice(0, 200)); } }
var vc = new VirtualConsole(), errs = [];
vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window; w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
w.HTMLElement.prototype.scrollIntoView = function () {}; w.HTMLCanvasElement.prototype.getContext = function () { return null; };
w.fetch = function () { return Promise.reject(new Error("no network")); };
w.eval(js);
var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
setTimeout(function () {
  var L = w.Lantern, act = L.aiAct;
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b"));
  function item(id) { return Q.filter(function (q) { return q.id === id; })[0]; }
  var it = item("make-parallel-ohm-b"), q = it.q;
  ok("boot clean", errs.length === 0, errs);
  ok("the row is the 9B's, the block not closed", row && row.q === q && /^MAKE SCHEMATIC/.test(row.reply), row && row.q);
  function mk(qq, block) { return act.build("MAKE SCHEMATIC: T\nmode electrical\n" + block + "\nEND", qq); }
  function probs(m) { return m ? m.problems : null; }
  // form changed in round 3, 2026-12-10: the old sentence stays whole and a conditional sentence follows it, ending in exactly the wire lines
  function esc(t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function COND(old, n, type, src, lines) { return new RegExp("^" + esc(old) + "\\. If these " + n + " " + type + "s are all the circuit has and each is to be in parallel across " + src + ", the wire lines are:\\n" + esc(lines) + "$"); }
  var NEW = COND("the circuit is not closed: there is no path from V1 through the parts and back to V1 (add the wire that returns to it)", 3, "resistor", "V1", "wire V1 R1\nwire R1 V1\nwire V1 R2\nwire R2 V1\nwire V1 R3\nwire R3 V1");
  var SIX = "wire V1 R1\nwire R1 V1\nwire V1 R2\nwire R2 V1\nwire V1 R3\nwire R3 V1";
  var OLD = "the circuit is not closed: there is no path from V1 through the parts and back to V1 (add the wire that returns to it)";
  var P3 = "part V1 source \"9 V\"\npart R1 resistor \"10 ohm\"\npart R2 resistor \"15 ohm\"\npart R3 resistor \"30 ohm\"\n";

  // ---- 1. the 9B's reply goes back with the six lines
  guard("1", function () {
    var m = act.build(row.reply, q), p = probs(m) || [];
    ok("1 the 9B's block: one problem, the old sentence then the conditional one with its six lines", p.length === 1 && NEW.test(p[0]), p);
    var ft = act.fixText(m, q);
    ok("1 fixText holds the six wire lines", ft.indexOf(SIX) >= 0, ft);
  });
  // ---- 2. the same reply with the six lines in place of its ten wire lines: closed, passes (passes today too)
  guard("2", function () {
    var lines = row.reply.split("\n").filter(function (l) { return !/^wire /.test(l); });
    var at = lines.indexOf("part J3 junction") + 1;
    var fixed = lines.slice(0, at).concat(SIX.split("\n"), lines.slice(at)).join("\n");
    var m = act.build(fixed, q), g = L.aiBench.grade(it, fixed, { made: m });
    ok("2 the six lines in: made.ok and no problem", m && m.ok && m.problems.length === 0, probs(m));
    ok("2 the grade passes", g && g.pass === true, g && g.why);
    var said = (m.plan && m.plan.said || []).join(" | ");
    ok("2 plan.said has: left out J1 (junction), J2 (junction), J3 (junction)", /left out J1 \(junction\), J2 \(junction\), J3 \(junction\)/.test(said), said);
  });
  // ---- 3. rails with no return, three one-ended wires: the same sentence with the same six lines
  guard("3a", function () {
    var m = mk(q, P3 + "part J1 junction\npart J2 junction\nwire V1 J1\nwire J1 R1\nwire J1 R2\nwire J1 R3\nwire R1 J2\nwire R2 J2\nwire R3 J2");
    var p = probs(m) || [];
    ok("3 rails with no return: the old sentence then the conditional one", p.length === 1 && NEW.test(p[0]), p);
  });
  guard("3b", function () {
    var m = mk(q, P3 + "wire V1 R1\nwire V1 R2\nwire V1 R3"), p = probs(m) || [];
    ok("3 three one-ended wires: the old sentence then the conditional one", p.length === 1 && NEW.test(p[0]), p);
  });
  // ---- 4. two lamps
  guard("4", function () {
    var q2 = "Draw two 6 V lamps in parallel with a 6 V battery.";
    var m = mk(q2, "part B1 battery\npart L1 lamp\npart L2 lamp\nwire B1 L1\nwire L1 L2"), p = probs(m) || [];
    // form changed in round 3, 2026-12-10: today's generic sentence for this block (as in 5b) stays whole; the conditional one follows
    ok("4 two lamps: the old sentence, then \"If these 2 lamps ... across B1\" and the four lines", p.length === 1 && COND("the circuit is not closed: there is no path from B1 through the parts and back to B1; the current stops at L2: add the wire from it back to B1, like: wire L2 B1", 2, "lamp", "B1", "wire B1 L1\nwire L1 B1\nwire B1 L2\nwire L2 B1").test(p[0]), p);
  });
  // ---- 5. unchanged
  guard("5a", function () {
    var rails = P3 + "part J1 junction\npart J2 junction\nwire V1 J1\nwire J1 R1\nwire J1 R2\nwire J1 R3\nwire R1 J2\nwire R2 J2\nwire R3 J2\nwire J2 V1";
    var m = mk(q, rails);
    ok("5 closed rails (railsOK): no problem", m && m.ok && m.problems.length === 0, probs(m));
    var m2 = mk(q, P3 + SIX);
    ok("5 closed direct lines: no problem", m2 && m2.ok && m2.problems.length === 0, probs(m2));
  });
  guard("5b", function () {
    var m = mk("Draw a circuit with a 12 V battery, a switch and two lamps in parallel.", "part B1 battery\npart S1 switch\npart L1 lamp\npart L2 lamp\nwire B1 S1\nwire S1 L1\nwire L1 L2");
    ok("5 switch and two lamps in parallel: today's generic sentence", JSON.stringify(probs(m)) === JSON.stringify(["the circuit is not closed: there is no path from B1 through the parts and back to B1; the current stops at L2: add the wire from it back to B1, like: wire L2 B1"]), probs(m));
  });
  // form changed in round 3, 2026-12-10: "not the new sentence" now looks for the conditional sentence's own words
  guard("5c", function () {
    var qs = q.replace(/parallel circuit/, "series circuit").replace(/in parallel/, "in series");
    var m = act.build(row.reply, qs);
    ok("5 the 9B's block under a series question: the old sentence", JSON.stringify(probs(m)) === JSON.stringify([OLD]) || (probs(m) || []).length === 1 && !/If these \d+ \w+s are all the circuit has/.test(probs(m)[0]), probs(m));
    var m2 = act.build(row.reply, q.replace(/in parallel/, "in series"));
    ok("5 a question with series and parallel both: the old sentence", JSON.stringify(probs(m2)) === JSON.stringify([OLD]), probs(m2));
    var m3 = mk("Draw a parallel circuit for a lesson: a 9 V battery with 10 and 15 ohm resistors in series.", P3 + "wire V1 R1\nwire V1 R2");
    ok("5 series named: not the new sentence", !/If these \d+ \w+s are all the circuit has/.test((probs(m3) || []).join("|")), probs(m3));
  });
  guard("5d", function () {
    var m = mk("Draw a circuit with a 9 V battery and two LEDs, each with a resistor, in parallel.", "part B1 battery\npart D1 diode\npart D2 diode\npart R1 resistor\npart R2 resistor\nwire B1 D1\nwire D1 R1\nwire B1 D2\nwire D2 R2");
    ok("5 two kinds of load: not the new sentence", !/If these \d+ \w+s are all the circuit has/.test((probs(m) || []).join("|")) && (probs(m) || []).length >= 1, probs(m));
    var m2 = mk("Draw a 9 V battery with one resistor in parallel.", "part B1 battery\npart R1 resistor\nwire B1 R1");
    ok("5 a single load: not the new sentence", !/If these \d+ \w+s are all the circuit has/.test((probs(m2) || []).join("|")), probs(m2));
    var m3 = mk(q, "part V1 source \"9 V\"\npart R1 resistor\npart R2 resistor\npart A1 ammeter\nwire V1 R1\nwire R1 A1\nwire V1 R2");
    ok("5 a meter among the loads: not the new sentence", !/If these \d+ \w+s are all the circuit has/.test((probs(m3) || []).join("|")), probs(m3));
  });
  guard("5e", function () {
    // every recorded reply to the parallel questions, replayed: how many pass is what it was before this order
    var ids = ["make-parallel-ohm", "make-parallel-ohm-b", "make-parallel-lamps"], n = 0, np = 0, dir = path.join(__dirname, "fixtures");
    fs.readdirSync(dir).filter(function (f) { return /\.json$/.test(f); }).forEach(function (f) {
      var j; try { j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch (e) { return; }
      var a = Array.isArray(j) ? j : Array.isArray(j.rows) ? j.rows : [];
      a.forEach(function (r) { if (!r || ids.indexOf(r.id) < 0 || !r.reply) return; var i2 = item(r.id); if (!i2) return; n++; var g = L.aiBench.grade(i2, r.reply, { made: act.build(r.reply, i2.q) }); if (g.pass) np++; });
    });
    ok("5 recorded replies to make-parallel-ohm / -b / -lamps: " + n + " replayed, " + np + " pass (as before: 55 and 3)", n === 55 && np === 3, [n, np]);
  });
  // ---- 6. the guide line (B)
  guard("6", function () {
    var p = act.prompt(q), ls = p.split("\n"), W = /^wire <ID> <ID>/;
    var i = -1; ls.forEach(function (l, k) { if (i < 0 && W.test(l)) i = k; });
    // narrowed after review 1, 2026-12-10: the guide line (part B, acceptance case 6) is withdrawn, so no parallel question's prompt holds it
    ["make-parallel-ohm-b", "make-parallel-ohm", "make-parallel-lamps"].forEach(function (id) {
      var it2 = item(id);
      ok("6 B: no \"Parts in parallel\" line for " + id + " (withdrawn)", !!it2 && act.prompt(it2.q).indexOf("Parts in parallel") < 0, it2 ? "" : "no such question");
    });
    ["make-series-lamps-b", "make-lamp-circuit"].forEach(function (id) {
      ok("6 B: no such line for " + id, act.prompt(item(id).q).indexOf("Parts in parallel:") < 0);
    });
    ok("6 B: none for an LED-and-resistor question", act.prompt("Draw a circuit that lights an LED from a 9 V battery through a resistor.").indexOf("Parts in parallel:") < 0);
  });
  // ---- the module's own entry point
  guard("7", function () {
    var S = L.aiSchematicParallel, r = S && typeof S.lines === "function" ? S.lines(row.reply, q) : null;
    var t = Array.isArray(r) ? r.join("\n") : String(r == null ? "" : r);
    ok("7 Lantern.aiSchematicParallel.lines(block, question) hands over the six lines", t.indexOf(SIX) >= 0, r);
    var r2 = S && typeof S.lines === "function" ? S.lines(P3.replace(/\n$/, "") + "\nwire V1 R1\nwire R1 V1\nwire V1 R2\nwire R2 V1\nwire V1 R3\nwire R3 V1", q) : "n/a";
    // narrowed after review 1, 2026-12-10: the lines are handed over only when the block holds exactly the loads the question counts
    var noR3 = row.reply.split("\n").filter(function (l) { return !/^part R3 /.test(l); }).join("\n");
    var r3 = S && typeof S.lines === "function" ? S.lines(noR3, q) : "n/a";
    // form changed in round 3, 2026-12-10: the question is no longer read for a count; the sentence is conditional ("If these 2
    // resistors are all the circuit has"), so with one resistor taken out the lines are for the two that remain. (The 9B's
    // block with only the part line of R3 taken out still has wires to R3, another problem, so nothing is added there.)
    ok("7 lines() is null for the 9B's block with only the part line of R3 taken out (wires to a part not there)", r3 === null, r3);
    var two = P3.replace(/part R3 [^\n]*\n/, "") + "part J1 junction\npart J2 junction\nwire V1 J1\nwire J1 R1\nwire J1 R2\nwire R1 J2\nwire R2 J2";
    var m4 = mk(q, two), p4 = probs(m4) || [], r4 = S && typeof S.lines === "function" ? S.lines("MAKE SCHEMATIC: T\nmode electrical\n" + two + "\nEND", q) : null;
    ok("7 R3 taken out (part and wires): the lines are for the two that remain and the sentence says \"these 2 resistors\"",
      Array.isArray(r4) && r4.join("\n") === "wire V1 R1\nwire R1 V1\nwire V1 R2\nwire R2 V1" && p4.length === 1 && COND("the circuit is not closed: there is no path from V1 through the parts and back to V1 (add the wire that returns to it)", 2, "resistor", "V1", "wire V1 R1\nwire R1 V1\nwire V1 R2\nwire R2 V1").test(p4[0]), [r4, p4]);
    ok("7 lines() for a closed circuit is null (or empty)", !(S && typeof S.lines === "function") || (r2 == null || (Array.isArray(r2) && !r2.length) || r2 === ""), r2);
  });
  if (fails) { console.log(fails + " ROWS9B PARALLEL CHECKS FAILED (" + passes + " ok)"); process.exit(1); }
  console.log("ALL ROWS9B PARALLEL CHECKS PASS"); process.exit(0);
}, 80);
