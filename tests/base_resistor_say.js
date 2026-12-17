// base_resistor_say.js -- order t1 (2026-12-16), written by the lead's check-writer before the code: a resistor a
// model writes on a transistor's line (resistor R1 "100 ohm" Q1, or P1 Q1) is the base resistor Lantern adds and sizes
// itself; what goes back says so and to leave the line out, as it already does for a diode across a coil. Before, it
// said "name the part it is in series with, like: resistor R1 "100 ohm" K1": the relay coil, wrong for a base
// resistor. Seen: make-electronics on GitHub's 4B (auto and library) on 1.24.58 and 1.24.59, and on Adam's 4B on
// 1.24.56 and 1.24.57, each time the same reply written again after the message.
//   Contract (agent plan t1): for an unused resistor whose line names a transistor that the block declares, the one
//   problem about that resistor names the transistor, says Lantern adds (and sizes) its base resistor itself, and
//   says to leave the resistor's line out ("leave ... out"); it does not say "in series with" nor offer "like:
//   resistor". Every other problem, and every other resistor's message, is as on 1.24.59.
"use strict";
var T = require("./cards_boot_1259.js");
var fs = require("fs"), path = require("path");
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
// [what, lines, the resistor, the transistor it names]
var FIT = [
  ["a solenoid, the resistor on Q1 alone", ['pin P1 "Arduino D4"', 'solenoid Y1 "12 V"', "transistor Q1 Y1 P1", 'resistor R1 "1k ohm" Q1'], "R1", "Q1"],
  ["a relay, the pin then the transistor", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R1 "470 ohm" P1 Q1'], "R1", "Q1"],
  ["a motor on a 3.3 V pin, the transistor then the pin", ['pin P2 "ESP32 GPIO5 3.3V"', 'motor M1 "6 V"', "transistor Q1 M1 P2", 'resistor R1 "220 ohm" Q1 P2'], "R1", "Q1"],
  ["a 24 V lamp, R2", ['supply "24 V"', 'pin P1 "Arduino D9"', 'lamp L1 "24 V 5 W"', "transistor Q1 L1 P1", 'resistor R2 "2.2k ohm" Q1'], "R2", "Q1"],
  ["a buzzer", ['pin P1 "Arduino D3"', 'buzzer BZ1 "12 V"', "transistor Q1 BZ1 P1", 'resistor R1 "10k ohm" Q1'], "R1", "Q1"],
  ["two transistors, the resistor on the second", ['pin P1 "Arduino D5"', 'pin P2 "Arduino D6"', 'relay K1 "12 V coil"', 'motor M1 "12 V"', "transistor Q1 K1 P1", "transistor Q2 M1 P2", 'resistor R1 "1k ohm" Q2'], "R1", "Q2"],
  ["R3 on a relay's transistor", ['pin P1 "Arduino D8"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R3 "330 ohm" Q1'], "R3", "Q1"],
  ["a 9 V relay", ['supply "9 V"', 'pin P1 "Arduino D2"', 'relay K1 "9 V coil"', "transistor Q1 K1 P1", 'resistor R1 "1 kohm" Q1'], "R1", "Q1"],
  ["no value", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", "resistor R1 Q1"], "R1", "Q1"],
  ["a Pi pin and a 5 V relay", ['supply "5 V"', 'pin P1 "Pi GPIO17 3.3V"', 'relay K1 "5 V coil"', "transistor Q1 K1 P1", 'resistor R1 "1k" Q1'], "R1", "Q1"],
  ["a motor with its own diode line", ['pin P1 "Arduino D10"', 'motor M1 "12 V"', "transistor Q1 M1 P1", "diode D1 M1", 'resistor R1 "1k ohm" Q1'], "R1", "Q1"],
  ["an LED beside the relay driver", ['pin P1 "Arduino D13"', "led D1 P1 red", 'pin P2 "Arduino D8"', 'relay K1 "12 V coil"', "transistor Q1 K1 P2", 'resistor R1 "1k ohm" Q1'], "R1", "Q1"],
  ["a solenoid, resistor written before the transistor", ['pin P1 "Arduino D4"', 'solenoid Y1 "24 V"', 'supply "24 V"', 'resistor R1 "680 ohm" Q1', "transistor Q1 Y1 P1"], "R1", "Q1"],
  // the two replies the 4B wrote, word for word (GitHub 1.24.59, auto and library)
  ["the 4B's reply (auto)", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R1 "100 ohm" P1 Q1', "diode D1 K1 GND"], "R1", "Q1"],
  ["the 4B's reply (library)", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R1 "100 ohm" Q1', "diode D1 K1", 'supply "12 V"'], "R1", "Q1"]
];
// near-misses: every problem as on the untouched 1.24.59 (recorded), and none saying "base resistor ... itself"
var NOT = [
  ["an LED's series resistor", ['pin P1 "Arduino D13"', "led D1 P1 red", 'resistor R1 "330 ohm" D1']],
  ["a resistor on the relay, not the transistor", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R1 "1k ohm" K1']],
  ["a resistor naming nothing", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R1 "1k ohm"']],
  ["a resistor naming only the pin", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R1 "1k ohm" P1']],
  ["a resistor naming a push button", ['pin P1 "Arduino D2"', "switch S1 P1", 'pin P2 "Arduino D13"', "led D1 P2 green", 'resistor R1 "10k ohm" S1']],
  ["a transistor the block does not declare", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R1 "1k ohm" Q5']],
  ["a resistor naming a capacitor", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'capacitor C1 "100 uF"', 'resistor R1 "1k ohm" C1']],
  ["a resistor on the motor a transistor switches", ['pin P1 "Arduino D9"', 'motor M1 "12 V"', "transistor Q1 M1 P1", 'resistor R1 "10 ohm" M1']],
  ["a lamp with no transistor", ['lamp L1 "12 V 5 W"', 'resistor R1 "10 ohm" L1']],
  ["a light sensor's resistor", ['pin P3 "Arduino A0"', "sensor LDR1 P3", 'resistor R1 "10k ohm" LDR1']],
  ["an LED's resistor too small", ['pin P1 "Arduino D13"', "led D1 P1 red", 'resistor R1 "10 ohm" D1']],
  ["the ideal relay driver, no resistor", ['supply "12 V"', 'pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1"]],
  ["a diode not on a coil", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", "diode D2 P1"]]
];
var REC = path.join(__dirname, "fixtures", "base_resistor_say_1.24.59.json");
var w = T.boot(process.argv.filter(function (a, i) { return i > 1 && a !== "--record"; })[0]);
setTimeout(function () {
  var L = w.Lantern, E = L.aiElectronics, act = L.aiAct;
  function probs(lines) {
    try { var b = act.find("MAKE ELECTRONICS: Test\n" + lines.join("\n") + "\nEND")[0]; return E.circuit(E.parse(b)).problems.map(String); }
    catch (e) { return ["THROW " + e.message]; }
  }
  if (process.argv.indexOf("--record") >= 0) {
    var r0 = {};
    NOT.forEach(function (n) { r0[n[0]] = probs(n[1]); });
    FIT.forEach(function (f) { r0["without " + f[2] + ": " + f[0]] = probs(f[1].filter(function (l) { return l.indexOf("resistor " + f[2]) !== 0; })); });
    T.questions(L).forEach(function (it) { if (/^MAKE ELECTRONICS/.test(String(it.ideal || ""))) r0["bench ideal " + it.id] = probs(String(it.ideal).split("\n").slice(1, -1)); });
    fs.writeFileSync(REC, JSON.stringify(r0, null, 1) + "\n"); console.log("recorded " + Object.keys(r0).length + " cases to " + REC); process.exit(0);
  }
  var rec = null; try { rec = JSON.parse(fs.readFileSync(REC, "utf8")); } catch (e) { rec = null; }
  ok("the record of the untouched 1.24.59 is there", !!rec);
  ok("Lantern.aiElectronics and Lantern.aiAct.find are there", !!(E && E.parse && E.circuit && act && act.find));
  FIT.forEach(function (f) {
    var p = probs(f[1]), mine = p.filter(function (x) { return x.indexOf("resistor " + f[2] + ":") === 0 || x.indexOf(f[2] + " ") === 0; });
    var rest = p.filter(function (x) { return mine.indexOf(x) < 0; }), without = rec ? rec["without " + f[2] + ": " + f[0]] : null;
    ok("base resistor: " + f[0] + " -> one problem about " + f[2] + " that names " + f[3] + ", says Lantern adds its base resistor itself and to leave the line out",
      mine.length === 1 && new RegExp("\\b" + f[3] + "\\b").test(mine[0]) && /base resistor/i.test(mine[0]) && /\bitself\b/.test(mine[0]) && /\bleave\b[^.;]*\bout\b/i.test(mine[0]), p);
    ok("  it does not say \u201cin series with\u201d nor offer \u201clike: resistor\u201d", mine.length === 1 && !/in series with/i.test(mine[0]) && !/like: resistor/i.test(mine[0]), mine);
    ok("  the block's other problems are those of the same block without the resistor's line", !!without && JSON.stringify(rest) === JSON.stringify(without), [rest, without]);
    ok("  the block without that line has no problem about a resistor", !!without && !without.some(function (x) { return /resistor/i.test(x) && x.indexOf(f[2]) >= 0; }), without);
  });
  NOT.forEach(function (n) {
    var p = probs(n[1]);
    ok("as on 1.24.59: " + n[0], !!rec && JSON.stringify(rec[n[0]]) === JSON.stringify(p) && !p.some(function (x) { return /base resistor[^.;]*itself[^.;]*leave/i.test(x); }), [p, rec && rec[n[0]]]);
  });
  var bench = 0, moved = [];
  T.questions(L).forEach(function (it) {
    if (!/^MAKE ELECTRONICS/.test(String(it.ideal || ""))) return;
    bench++;
    var p = probs(String(it.ideal).split("\n").slice(1, -1));
    if (!rec || JSON.stringify(rec["bench ideal " + it.id]) !== JSON.stringify(p)) moved.push([it.id, p]);
  });
  ok("the " + bench + " bench model answers written as MAKE ELECTRONICS have the problems they had on 1.24.59", bench >= 1 && !moved.length, moved);
  ok("the guide's resistor line is unchanged (resistor R1 \x22330 ohm\x22 D1, in series with D1)", (E.HINT || []).some(function (l) { return /^resistor R1 \x22330 ohm\x22 D1\s+a resistor you size yourself, in series with D1/.test(l); }), E.HINT);
  console.log(fails ? fails + " BASE RESISTOR SAY FAILURES (" + passes + " passed)" : "ALL BASE RESISTOR SAY CHECKS PASS (" + passes + ")");
  process.exit(fails ? 1 : 0);
}, 300);
