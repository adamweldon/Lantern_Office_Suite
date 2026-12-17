// gen.js -- the resistor reviewer's own blocks (written before running the candidate). Each case:
// {name, lines, q, target, intent, expect}
//  target: the resistor id the case is about (or null)
//  intent: what the resistor is for, by my reading: base | pulldown | emitter | collector | between | gate | sense | led | other | none
//  expect: "base-msg"  the new message is right (a base resistor, Lantern adds one)
//          "not-base"  the line is NOT a base resistor: telling it "Lantern adds the base resistor -- leave it out" is untrue
//          "old"       the resistor names no declared transistor: message as 1.24.59
//          "any"       an id clash: the resistor message is not judged, the rest must be as 1.24.59
//          "same"      no resistor naming a transistor: every problem as 1.24.59
"use strict";
var fs = require("fs");
var out = [];
function add(name, lines, target, intent, expect, q) { out.push({ name: name, lines: lines, q: q || "", target: target, intent: intent, expect: expect }); }
var DRV = [
  ['pin P1 "Arduino D7"', "P1", 5], ['pin P1 "ESP32 GPIO4 3.3V"', "P1", 3.3], ['pin P1 "Pi GPIO18"', "P1", 3.3], ['pin P1 "Arduino Nano D3"', "P1", 5], ['pin P1 "Pico GP15"', "P1", 3.3]
];
var LOADS = [
  ['relay K1 "12 V coil"', "K1", 'supply "12 V"'], ['relay K1 "5 V coil"', "K1", 'supply "5 V"'], ['motor M1 "6 V"', "M1", 'supply "6 V"'], ['motor M1 "12 V 1 A"', "M1", 'supply "12 V"'],
  ['solenoid Y1 "12 V"', "Y1", 'supply "12 V"'], ['lamp L1 "12 V 5 W"', "L1", 'supply "12 V"'], ['buzzer BZ1 "12 V"', "BZ1", 'supply "12 V"'], ['motor M1 "9 V 200 mA"', "M1", 'battery B1 "9 V"'],
  ['lamp L1 "24 V 10 W"', "L1", 'supply "24 V"'], ['relay K1 "24 V coil"', "K1", 'supply "24 V"']
];
var VALS = ['"1k ohm"', '"470 ohm"', '"220 ohm"', '"10k"', '"2.2 kohm"', '"100 ohm"', '"4.7k ohm"', ""];
var BASEFORMS = [
  function (r, v) { return "resistor " + r + " " + v + " Q1"; },
  function (r, v) { return "resistor " + r + " " + v + " P1 Q1"; },
  function (r, v) { return "resistor " + r + " " + v + " Q1 P1"; },
  function (r, v) { return "res " + r + " " + v + " Q1"; },
  function (r, v) { return "resistor " + r + " " + v + " Q1 base"; },
  function (r, v) { return "resistor " + r + " " + v + " q1"; }
];
var k = 0;
// (A) base resistors, many shapes: the new message is right if Lantern then adds one
DRV.forEach(function (d, di) {
  LOADS.forEach(function (ld, li) {
    var v = VALS[(di + li) % VALS.length], f = BASEFORMS[(di * 3 + li) % BASEFORMS.length], rid = ["R1", "R2", "R3", "R7"][(li + di) % 4];
    var lines = [ld[2], d[0], ld[0], "transistor Q1 " + ld[1] + " " + d[1], f(rid, v.replace(/""/, ""))].filter(String);
    if ((di + li) % 3 === 0) lines.push(lines.splice(4, 1)[0]); // keep order
    if ((di + li) % 4 === 1) lines.unshift(lines.splice(4, 1)[0]); // resistor first
    add("base A" + (k++) + " " + ld[1] + " on " + d[0], lines.map(function (s) { return s.replace(/\s+/g, " ").trim(); }), rid, "base", "base-msg");
  });
});
// (B) base resistor where the transistor line lacks its pin, or switches nothing, or has no driver
add("base, transistor line has no pin, one pin", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1", 'resistor R1 "1k ohm" P1 Q1'], "R1", "base", "base-msg");
add("base, no pin line at all, the resistor names P1", ['relay K1 "12 V coil"', "transistor Q1 K1", 'resistor R1 "1k ohm" P1 Q1'], "R1", "base", "base-msg");
add("base, no pin line, resistor names P2 then Q1", ['motor M1 "12 V"', "transistor Q1 M1", 'resistor R1 "1k" P2 Q1'], "R1", "base", "base-msg");
add("base, two pins, transistor names none", ['pin P1 "Arduino D7"', 'pin P2 "Arduino D8"', "led D1 P2", 'relay K1 "12 V coil"', "transistor Q1 K1", 'resistor R1 "1k ohm" P1 Q1'], "R1", "base", "base-msg");
add("base, two free pins, transistor names none", ['pin P1 "Arduino D7"', 'pin P2 "Arduino D8"', 'relay K1 "12 V coil"', "transistor Q1 K1", 'resistor R1 "1k ohm" P2 Q1'], "R1", "base", "base-msg");
add("base, transistor switches nothing", ['pin P1 "Arduino D7"', "transistor Q1 P1", 'resistor R1 "1k ohm" Q1'], "R1", "base", "base-msg");
add("base, transistor names an unknown load", ['pin P1 "Arduino D7"', "transistor Q1 X9 P1", 'resistor R1 "1k ohm" Q1'], "R1", "base", "base-msg");
add("base, question names a motor, load missing", ['pin P1 "Arduino D7"', "transistor Q1 M1 P1", 'resistor R1 "1k ohm" Q1'], "R1", "base", "base-msg", "an arduino pin drives a 12 V motor through an npn transistor");
add("base, driven by a switch", ['supply "12 V"', 'relay K1 "12 V coil"', "switch S1", "transistor Q1 K1 S1", 'resistor R1 "10k ohm" Q1'], "R1", "base", "base-msg");
add("base, driven by a switch, resistor names S1 Q1", ['supply "12 V"', 'lamp L1 "12 V 5 W"', "switch S1", "transistor Q1 L1 S1", 'resistor R1 "4.7k ohm" S1 Q1'], "R1", "base", "base-msg");
add("base, LED switched by transistor, resistor on Q1", ['pin P1 "Arduino D7"', "led D1 red", "transistor Q1 D1 P1", 'resistor R1 "1k ohm" Q1'], "R1", "base", "base-msg");
add("base, load names transistor (relay K1 Q1)", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil" Q1', "transistor Q1 P1", 'resistor R1 "1k ohm" Q1'], "R1", "base", "base-msg");
add("base, two transistors one resistor each", ['pin P1 "Arduino D5"', 'pin P2 "Arduino D6"', 'relay K1 "12 V coil"', 'motor M1 "12 V"', "transistor Q1 K1 P1", "transistor Q2 M1 P2", 'resistor R1 "1k ohm" Q1', 'resistor R2 "1k ohm" Q2'], "R1", "base", "base-msg");
add("base, two transistors, R names Q2 P2", ['pin P1 "Arduino D5"', 'pin P2 "Arduino D6"', 'lamp L1 "12 V 5 W"', 'motor M1 "12 V"', "transistor Q1 L1 P1", "transistor Q2 M1 P2", 'resistor R5 "680 ohm" P2 Q2'], "R5", "base", "base-msg");
add("base, transistor written twice", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1", "transistor Q1 P1", 'resistor R1 "1k ohm" Q1'], "R1", "base", "base-msg");
add("base, one transistor two loads", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', 'lamp L1 "12 V 5 W"', "transistor Q1 K1 P1", "transistor Q1 L1", 'resistor R1 "1k ohm" Q1'], "R1", "base", "base-msg");
add("base, NPN transistor wording", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "npn transistor Q1 K1 P1", 'resistor R1 "1k ohm" Q1'], "R1", "base", "base-msg");
add("base, transistor labelled 2N2222", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', 'transistor Q1 "2N2222" K1 P1', 'resistor R1 "1k ohm" Q1'], "R1", "base", "base-msg");
add("base, transistor labelled BC547, resistor 0 label", ['pin P1 "Arduino D7"', 'buzzer BZ1 "5 V"', 'transistor Q1 "BC547" BZ1 P1', "resistor R1 Q1"], "R1", "base", "base-msg");
add("base, plus an LED with its own resistor", ['pin P1 "Arduino D7"', 'pin P2 "Arduino D13"', "led D2 P2", 'resistor R2 "330 ohm" D2', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R1 "1k ohm" Q1'], "R1", "base", "base-msg");
add("base, plus a button and an LDR", ['pin P1 "Arduino D7"', 'pin P2 "Arduino D2"', 'pin P3 "Arduino A0"', "switch S1 P2", "sensor LDR1 P3", 'motor M1 "12 V"', "transistor Q1 M1 P1", 'resistor R1 "1k ohm" Q1'], "R1", "base", "base-msg");
add("base, resistor id R10", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R10 "1k ohm" Q1'], "R10", "base", "base-msg");
add("base, resistor with no id", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor "1k ohm" Q1'], null, "base", "base-msg");
add("base, transistor id T1", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor T1 K1 P1", 'resistor R1 "1k ohm" T1'], "R1", "base", "base-msg");
add("base, transistor id Q12", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q12 K1 P1", 'resistor R1 "1k ohm" Q12'], "R1", "base", "base-msg");
add("base, 3.3V pin heavy motor", ['supply "12 V"', 'pin P1 "ESP32 GPIO2 3.3V"', 'motor M1 "12 V 2 A"', "transistor Q1 M1 P1", 'resistor R1 "100 ohm" Q1'], "R1", "base", "base-msg");
add("base, with a capacitor", ['supply "12 V"', 'pin P1 "Arduino D7"', 'capacitor C1 "100 uF"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R1 "1k ohm" Q1'], "R1", "base", "base-msg");
add("base, transistor line names the resistor", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 R1", 'resistor R1 "1k ohm" P1 Q1'], "R1", "base", "base-msg");
add("base, resistor named twice", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor R1 "1k ohm" Q1', 'resistor R1 "1k ohm" P1'], "R1", "base", "base-msg");
// (C) not base resistors, but naming the transistor
var NB = [
  ["pulldown", "base pull-down to GND", 'resistor R2 "10k ohm" Q1 GND'],
  ["pulldown", "base pull-down, word pulldown", 'resistor R2 "10k ohm" Q1 pulldown'],
  ["pulldown", "base pull-down, words pull-down", 'resistor R2 "100k" pull-down Q1'],
  ["pulldown", "base pull-down 0V", 'resistor R2 "47k ohm" Q1 0V'],
  ["emitter", "emitter resistor", 'resistor R2 "10 ohm" Q1 emitter'],
  ["emitter", "emitter resistor to GND", 'resistor R2 "1 ohm" Q1 GND emitter'],
  ["sense", "sense resistor", 'resistor R2 "0.1 ohm" Q1 sense'],
  ["sense", "sense resistor 0.5 ohm", 'resistor R2 "0.5 ohm" Q1 GND'],
  ["collector", "collector resistor naming the load", 'resistor R2 "10 ohm" Q1 LOADID'],
  ["collector", "collector resistor naming load first", 'resistor R2 "22 ohm" LOADID Q1'],
  ["gate", "gate pull-down on a MOSFET-labelled transistor", 'resistor R2 "10k ohm" Q1 GND gate'],
  ["other", "pull-up to + on the collector", 'resistor R2 "1k ohm" Q1 pullup']
];
LOADS.slice(0, 6).forEach(function (ld, li) {
  NB.forEach(function (nb, ni) {
    var d = DRV[(li + ni) % DRV.length];
    var withBase = (li + ni) % 2 === 0;
    var tr = nb[0] === "gate" ? 'transistor Q1 "IRLZ44N MOSFET" ' + ld[1] + " " + d[1] : "transistor Q1 " + ld[1] + " " + d[1];
    var lines = [ld[2], d[0], ld[0], tr].concat(withBase ? ['resistor R1 "1k ohm" Q1'] : []).concat([nb[2].replace("LOADID", ld[1])]);
    add("not-base " + nb[0] + " (" + nb[1] + ") " + ld[1] + (withBase ? " beside a base resistor" : ""), lines, "R2", nb[0], "not-base");
  });
});
// between two transistors (a Darlington / two-stage driver)
add("between two transistors", ['pin P1 "Arduino D7"', 'motor M1 "12 V 2 A"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", "transistor Q2 M1 P1", 'resistor R3 "1k ohm" Q1 Q2'], "R3", "between", "not-base");
add("between two transistors, second order", ['pin P1 "Arduino D7"', 'motor M1 "12 V 2 A"', "transistor Q1 M1 P1", "transistor Q2 M1", 'resistor R3 "470 ohm" Q2 Q1'], "R3", "between", "not-base");
// (D) old message stays: naming no declared transistor
var OLD = [
  ["the relay", 'resistor R1 "1k ohm" K1'], ["the pin", 'resistor R1 "1k ohm" P1'], ["nothing", 'resistor R1 "1k ohm"'], ["Q5 undeclared", 'resistor R1 "1k ohm" Q5'],
  ["the diode", 'resistor R1 "1k ohm" D1'], ["a capacitor", 'resistor R1 "1k ohm" C1'], ["GND only", 'resistor R1 "10k ohm" GND'], ["the supply", 'resistor R1 "10 ohm" supply'],
  ["Q1 in a quoted label only", 'resistor R1 "base of Q1"'], ["a lower-case word q", 'resistor R1 "1k" base']
];
LOADS.forEach(function (ld, li) {
  OLD.forEach(function (o, oi) {
    if ((li + oi) % 2) return;
    var d = DRV[(li + oi) % DRV.length];
    add("old " + o[0] + " " + ld[1], [ld[2], d[0], ld[0], "transistor Q1 " + ld[1] + " " + d[1], o[1].replace("K1", ld[1])], "R1", "other", "old");
  });
});
add("old: added transistor Q1 (pin drives motor, no transistor line)", ['pin P1 "Arduino D7"', 'motor M1 "12 V" P1', 'resistor R1 "1k ohm" Q1'], "R1", "base", "old");
add("old: LED resistor naming LED and Q1", ['pin P1 "Arduino D7"', "led D1", "transistor Q1 D1 P1", 'resistor R1 "330 ohm" D1 Q1'], "R1", "led", "same");
add("old: LED resistor", ['pin P1 "Arduino D13"', "led D1 P1 red", 'resistor R1 "330 ohm" D1'], "R1", "led", "same");
add("old: a pot R1 Q1 (pot role)", ['pin P1 "Arduino A0"', "pot RV1 P1", 'pin P2 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P2"], null, "none", "same");
add("old: diode on Q1", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", "diode D1 Q1"], null, "none", "same");
add("old: R1 is a transistor id clash", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor R1 K1 P1", 'resistor R1 "1k ohm" R1'], null, "other", "any");
add("old: resistor id Q1 clash", ['pin P1 "Arduino D7"', 'relay K1 "12 V coil"', "transistor Q1 K1 P1", 'resistor Q1 "1k ohm" P1'], null, "other", "any");
// (E) blocks with no resistor-on-transistor at all (every message as 1.24.59)
LOADS.forEach(function (ld, li) {
  DRV.forEach(function (d, di) {
    if ((li + di) % 2) return;
    add("plain " + ld[1] + " " + d[0], [ld[2], d[0], ld[0], "transistor Q1 " + ld[1] + " " + d[1]], null, "none", "same");
    add("plain with diode " + ld[1] + " " + d[0], [ld[2], d[0], ld[0], "transistor Q1 " + ld[1] + " " + d[1], "diode D1 " + ld[1]], null, "none", "same");
    add("plain without transistor " + ld[1] + " " + d[0], [ld[2], d[0], ld[0] + " P1"], null, "none", "same");
  });
});
// (F) every base form with every value, on a 5 V relay and on a motor from an ESP32
VALS.forEach(function (v, vi) {
  BASEFORMS.forEach(function (f, fi) {
    var m = (vi + fi) % 2, d = m ? DRV[1] : DRV[0], ld = m ? LOADS[2] : LOADS[1];
    add("base F" + vi + "." + fi, [ld[2], d[0], ld[0], "transistor Q1 " + ld[1] + " P1", f("R1", v).replace(/\s+/g, " ").trim()], "R1", "base", "base-msg");
  });
});
fs.writeFileSync(__dirname + "/inputs.json", JSON.stringify(out, null, 1));
console.log(out.length + " inputs");
