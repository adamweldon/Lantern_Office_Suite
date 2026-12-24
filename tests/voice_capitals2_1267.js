// voice_capitals2_1267.js -- order r4 (1.24.67, round two): a warning in capitals is said as the word it is, not letter by letter.
// RES_SPELL. The ruling: agent/orders/2026-12-24-voice-round2/PLAN.md, part 4: a fixed list of warning words that are nobody's
// initials; every other run of capitals as before. Usage: node tests/voice_capitals2_1267.js [inner source] [own|all]
"use strict";
var K = require("./voice_kit_1267.js"), R = K.engine().resonance.wake();
function ph(w) { return R.pronounce(w).map(function (x) { return x.p + (x.stress || ""); }).join(" "); }
K.run("CAPITALS2", async function () {
  "DEATH TOXIC FATAL FUMES BLAST CRUSH DYING BLEED VENOM RABID RADON ASHES LYE MOLD FUNGI GLOVE LEAKS INERT GRIP".split(" ").forEach(function (w) { K.check("own", w + " is said as the word", ph(w) === ph(w.toLowerCase()), K.said(R, w)); });
  [["WARNING: DANGER OF DEATH", "warning danger of death"], ["TOXIC FUMES. KEEP OUT.", "toxic fumes keep out"], ["FATAL IF SWALLOWED", "fatal if swallowed"]].forEach(function (r) { var s = K.said(R, r[0]); K.check("own", "says " + JSON.stringify(r[0]), K.right(r[1], s), s); });
  // held: initials are still said by their letters, words the table knows as words, and small letters as they were
  [["COVID", "c o v i d"], ["AIDS", "a i d s"], ["SODIS", "s o d i s"], ["IV", "i v"], ["ORS", "o r s"], ["PVC", "p v c"], ["POISON", "poison"], ["DO NOT DRINK", "do not drink"], ["Toxic", "toxic"], ["ABS", "a b s"]].forEach(function (r) { var s = K.said(R, r[0]); K.check("own", "held: " + r[0], K.right(r[1], s), s); });
  R.addWord("TOXIC", "T AA1"); K.check("own", "held: a person's own correction comes first", ph("TOXIC") === "T AA1", ph("TOXIC")); R.addWord("TOXIC", ""); K.check("own", "  and when it is taken out the word is back", ph("TOXIC") === ph("toxic"), ph("TOXIC"));
  K.rules(["RES_SPELL"]);
});
