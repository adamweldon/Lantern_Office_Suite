// gen.js -- writes inputs.json: MAKE ELECTRONICS blocks with a resistor that names a transistor, each with the truth
// decided by hand-written rules here (before running the candidate): "base" = the resistor is that transistor's base
// resistor and nothing else; "not" = it is something else (pull-down, emitter, sense, gate, collector, LED, shared, ...);
// "ambig" = cannot be told from the line.
"use strict";
var fs = require("fs"), path = require("path");
var out = [];
function add(name, q, lines, rid, truth, tq) { out.push({ name: name, q: q, lines: lines, rid: rid, truth: truth, tq: tq || "Q1" }); }

var DRV = [
  ['pin P1 "Arduino D7"', "P1"], ['pin P2 "ESP32 GPIO5 3.3V"', "P2"], ['pin P1 "Pi GPIO17 3.3V"', "P1"], ['pin P3 "Arduino D9"', "P3"], ["switch S1", "S1"]
];
var LOADS = [
  ['relay K1 "12 V coil"', "K1", "relay"], ['motor M1 "12 V"', "M1", "motor"], ['solenoid Y1 "12 V"', "Y1", "solenoid"],
  ['lamp L1 "12 V 5 W"', "L1", "lamp"], ['buzzer BZ1 "12 V"', "BZ1", "buzzer"], ["led D1 red", "D1", "LED"]
];
// transistor label, kind: npn | pnp | darl | fet
var TR = [["", "npn"], ['"2N2222"', "npn"], ['"BC547"', "npn"], ['"TIP120"', "darl"], ['"BC557"', "pnp"], ['"2N3906 PNP"', "pnp"],
  ['"TIP120 Darlington"', "darl"], ['"IRLZ44N"', "fet"], ['"2N7000"', "fet"], ['"BS170"', "fet"], ['"IRF520"', "fet"], ['"N-channel MOSFET"', "fet"],
  ['"AO3400"', "fet"], ['"FQP30N06L"', "fet"], ['"NPN"', "npn"]];
var VALS = ['"220 ohm"', '"1k ohm"', '"4.7k"', '"1 kohm"', "1k", "4.7k", "1 kohm", "470", '"2.2k"', "1kΩ", '"1000 ohm"', "1000"];
// base resistor forms: f(v, pinId) -> line
var BASEF = [
  function (v, p) { return "resistor R1 " + v + " Q1"; },
  function (v, p) { return "resistor R1 " + v + " " + p + " Q1"; },
  function (v, p) { return "resistor R1 " + v + " Q1 " + p; },
  function (v, p) { return "Resistor R1 " + v + " q1"; },
  function (v, p) { return "RESISTOR r1 " + v + " Q1 base"; },
  function (v, p) { return "resistor R1 " + v + " base Q1"; },
  function (v, p) { return "base resistor R1 " + v + " Q1"; },
  function (v, p) { return "resistor R1 " + v + " series Q1"; },
  function (v, p) { return "resistor R1 " + v + " from " + p + " to Q1"; },
  function (v, p) { return "resistor R1 " + v + " between " + p + " and Q1"; },
  function (v, p) { return "resistor R1 " + v + " to Q1 base"; },
  function (v, p) { return "res R1 " + v + " Q1"; },
  function (v, p) { return "resistor R2 " + v + " Q1"; },
  function (v, p) { return "resistor R1 Q1 " + v; },
  function (v, p) { return "resistor Q1 R1 " + v; }
];
var n = 0;
TR.forEach(function (tr, ti) {
  LOADS.forEach(function (ld, li) {
    DRV.forEach(function (dv, di) {
      if ((ti + li + di) % 3) return;   // thin the grid
      var v = VALS[(ti * 7 + li * 3 + di) % VALS.length], f = BASEF[(ti * 5 + li * 2 + di) % BASEF.length];
      var bl = f(v, dv[1]), rid = /\bR2\b/.test(bl) ? "R2" : "R1";
      var tl = "transistor Q1 " + (tr[0] ? tr[0] + " " : "") + ld[1] + " " + dv[1];
      var lines = ['supply "12 V"', dv[0], ld[0], tl, bl];
      if (n % 4 === 1) lines = ['supply "12 V"', dv[0], ld[0], bl, tl];   // resistor before the transistor
      n++;
      var truth = tr[1] === "fet" ? "not" : "base";   // a resistor on a MOSFET's gate is not a base resistor
      add("grid " + tr[1] + " " + tr[0] + " " + ld[2] + " " + dv[1] + " | " + bl, "Draw a circuit where a " + (dv[1] === "S1" ? "push button" : "microcontroller pin") + " switches a 12 V " + ld[2] + " through a transistor", lines, rid, truth);
    });
  });
});
// every base form x every value, plain relay driver (all truth base)
BASEF.forEach(function (f, fi) {
  VALS.forEach(function (v, vi) {
    var bl = f(v, "P1");
    add("forms " + bl, "An Arduino relay driver with an NPN transistor", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", "diode D1 K1", bl], /\bR2\b/.test(bl) ? "R2" : "R1", "base");
  });
});
// several transistors, the resistor on one of them
[["Q1", "P1"], ["Q2", "P2"], ["Q3", "S1"]].forEach(function (x, i) {
  ['"1k"', "2.2k", '"470 ohm"'].forEach(function (v) {
    ["resistor R" + (i + 1) + " " + v + " " + x[0], "resistor R" + (i + 1) + " " + v + " " + x[1] + " " + x[0]].forEach(function (bl) {
      add("multi " + bl, "Arduino drives a relay, a motor and a push button lamp through transistors",
        ['supply "12 V"', 'pin P1 "Arduino D5"', 'pin P2 "Arduino D6"', 'relay K1 "12 V coil"', 'motor M1 "12 V"', 'lamp L1 "12 V"', "switch S1",
          "transistor Q1 K1 P1", "transistor Q2 M1 P2", "transistor Q3 L1 S1", bl], "R" + (i + 1), "base", x[0]);
    });
  });
});
// ---- NOT base resistors ----
var RLY = ['supply "12 V"', 'pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1"];
var MOT = ['supply "12 V"', 'pin P1 "Arduino D9"', 'motor M1 "12 V"', "transistor Q1 M1 P1"];
var NOTL = [
  ['resistor R2 "10k pull-down" Q1', "not"], ['resistor R2 "10k pulldown" Q1', "not"], ['resistor R2 "10k" Q1 GND', "not"], ["resistor R2 10k Q1 pulldown", "not"],
  ['resistor R2 "10k" pull-down Q1', "not"], ['resistor R2 "100k base pull-down" Q1', "not"], ['resistor R2 "10k base to ground" Q1', "not"],
  ['resistor R2 "10k base-emitter" Q1', "not"], ['resistor R2 "10k" Q1 emitter', "not"], ['resistor R2 "10k" Q1 0V', "not"],
  ['resistor R2 "10k pull-up" Q1', "not"], ['resistor R2 "10k pullup" Q1', "not"], ["resistor R2 10k pull-up Q1", "not"],
  ['resistor R2 "100 ohm emitter" Q1', "not"], ['resistor R2 "1 ohm emitter resistor" Q1', "not"], ['resistor R2 "100 ohm" emitter Q1', "not"],
  ['resistor R2 "0.1 ohm sense" Q1', "not"], ['resistor R2 "0.1 ohm" Q1', "not"], ['resistor R2 "0.22 ohm" Q1', "not"], ['resistor R2 "0.5 ohm current sense" Q1', "not"],
  ['resistor R2 "1 ohm" Q1', "not"], ["resistor R2 0.1 Q1", "not"],
  ['resistor R2 "100 ohm gate" Q1', "not"], ['resistor R2 "10k gate pull-down" Q1', "not"], ['resistor R2 "10 ohm gate resistor" Q1', "not"],
  ['resistor R2 "1k collector" Q1', "not"], ['resistor R2 "1k collector load" Q1', "not"], ['resistor R2 "1k" Q1 collector', "not"],
  ['resistor R2 "1k" Q1 K1', "not"], ['resistor R2 "1k" K1 Q1', "not"], ['resistor R2 "1k" Q1 M1', "not"],
  ['resistor R2 "330 ohm LED" Q1', "not"], ['resistor R2 "220 ohm for the LED" Q1', "not"], ['resistor R2 "330 ohm" D2 Q1', "not"],
  ['resistor R2 "10k" Q1 Q2', "not"], ['resistor R2 "1k" Q1 to Q2', "not"],
  ['resistor R2 "10k" Q1 +12V', "not"], ['resistor R2 "10k" Q1 VCC', "not"], ['resistor R2 "10k" Q1 5V', "not"],
  ['resistor R2 "10k" Q1 "to GND"', "not"], ['resistor R2 "10k" Q1 "(pull-down)"', "not"], ['resistor R2 "10k" "pull-down" Q1', "not"],
  ['resistor R2 "10 ohm" Q1', "ambig"], ['resistor R2 "47 ohm" Q1', "ambig"], ['resistor R2 "100k" Q1', "ambig"], ['resistor R2 "1M" Q1', "ambig"]
];
NOTL.forEach(function (x, i) {
  [RLY, MOT].forEach(function (base, bi) {
    var extra = /Q2/.test(x[0]) ? ['pin P2 "Arduino D8"', 'motor M2 "12 V"', "transistor Q2 M2 P2"] : /D2/.test(x[0]) ? ["led D2 Q1"] : [];
    add("not " + x[0] + (bi ? " (motor)" : " (relay)"), "An Arduino switches a 12 V " + (bi ? "motor" : "relay") + " with a transistor", base.concat(extra, [x[0]]), "R2", x[1]);
  });
});
// with a proper base resistor beside it: R1 base, R2 not
[['resistor R2 "10k" Q1', "a base pull-down written plainly"], ["resistor R2 10k Q1", "unquoted"], ['resistor R2 "100k" Q1 base', "the word base"],
 ['resistor R2 "10k" Q1 P1', "a divider leg naming the pin"], ['resistor R2 "4.7k" base Q1', "a second base word"]].forEach(function (x) {
  ['resistor R1 "1k" P1 Q1', 'resistor R1 "1k" Q1', "resistor R1 1k base Q1"].forEach(function (r1) {
    add("pair R2 " + x[1] + " | " + r1 + " | " + x[0], "Arduino relay driver, NPN", RLY.concat([r1, x[0]]), "R2", "not");
    add("pair R1 " + x[1] + " | " + r1 + " | " + x[0], "Arduino relay driver, NPN", RLY.concat([r1, x[0]]), "R1", "ambig");
  });
});
// MOSFETs written by type in the transistor line, a gate resistor
['"2N7000"', '"BS170"', '"AO3400"', '"FQP30N06L"', '"STP55NF06"', '"Si2302"', '"IRLZ44N"', '"IRF540N"', '"IRL540"', '"logic-level N-channel"', '"N-ch"', '"MOSFET"', '"NMOS"'].forEach(function (lab) {
  ['resistor R1 "100 ohm" Q1', 'resistor R1 "220 ohm" P1 Q1', "resistor R1 10k Q1"].forEach(function (rl) {
    add("fet " + lab + " | " + rl, "A pin switches a 12 V motor with a transistor", ['supply "12 V"', 'pin P1 "Arduino D9"', 'motor M1 "12 V"', "transistor Q1 " + lab + " M1 P1", rl], "R1", "not");
    add("fet-unq " + lab + " | " + rl, "A pin switches a 12 V motor with a transistor", ['supply "12 V"', 'pin P1 "Arduino D9"', 'motor M1 "12 V"', "transistor Q1 M1 P1 " + lab.replace(/\x22/g, ""), rl], "R1", "not");
  });
});
// a transistor switching an LED: a plain resistor on Q1 is base or the LED's -- ambiguous; naming the LED is not base
["resistor R1 \"220 ohm\" Q1", "resistor R1 \"1k\" P1 Q1", "resistor R1 \"330 ohm\" Q1 D1", "resistor R1 \"330 ohm LED\" Q1"].forEach(function (rl, i) {
  add("led-q " + rl, "Arduino pin switches an LED strip through a transistor", ['pin P1 "Arduino D3"', "led D1 white", "transistor Q1 D1 P1", rl], "R1", i === 1 ? "base" : i === 0 ? "ambig" : "not");
});
// a transistor whose driver is found by Lantern, not named (no pin in Q1's line); a load added from the question
add("drv-fallback", "relay driver", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1", 'resistor R1 "1k" Q1'], "R1", "base");
add("added load", "An Arduino switches a 12 V motor through a transistor", ['pin P1 "Arduino D7"', "transistor Q1 M1 P1", 'resistor R1 "1k" Q1'], "R1", "base");
add("two loads on Q1", "relay and lamp", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', 'lamp L1 "12 V"', "transistor Q1 K1 L1 P1", 'resistor R1 "1k" Q1'], "R1", "base");
add("Q undeclared", "relay", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q2 K1 P1", 'resistor R1 "1k" Q1'], "R1", "not");
add("pin-only", "relay", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R1 "1k" P1'], "R1", "ambig");
add("pin other", "relay", ['pin P1 "Arduino D7"', 'pin P2 "Arduino D8"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R1 "1k" P2 Q1'], "R1", "not");
add("dup resistor id", "relay", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R1 "1k" P1', 'resistor R1 "1k" Q1'], "R1", "base");
add("npn head", "relay", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "npn Q1 K1 P1", 'resistor R1 "1k" Q1'], "R1", "base");
add("npn transistor head", "relay", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "NPN transistor Q1 K1 P1", 'resistor R1 "1k" Q1'], "R1", "base");
add("pnp head", "relay", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "PNP transistor Q1 K1 P1", 'resistor R1 "1k" Q1'], "R1", "base");
add("mosfet head", "relay", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "mosfet Q1 K1 P1", 'resistor R1 "100 ohm" Q1'], "R1", "not");
add("Q1 colour word", "relay", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R1 "1k" Q1 red'], "R1", "not");
fs.writeFileSync(path.join(__dirname, "inputs.json"), JSON.stringify(out, null, 0).replace(/\},\{/g, "},\n{") + "\n");
console.log(out.length + " inputs; base " + out.filter(function (x) { return x.truth === "base"; }).length + ", not " + out.filter(function (x) { return x.truth === "not"; }).length + ", ambig " + out.filter(function (x) { return x.truth === "ambig"; }).length);
