// voice_ear_1267.js -- order v7 (1.24.67): an ear file is checked whole before it is kept. RES_UNPACK, RES_EAR. The file
// carries no length of its own; the packed text does: read to the end it uses up exactly its bytes (measured on the ear that
// came: 129,370 of 129,372), and one cut short or changed in one letter does not. PLAN.md, part 7 (agent/orders/2026-12-23-voice).
// Usage: node tests/voice_ear_1267.js [inner source] [own|all]
"use strict";
var K = require("./voice_kit_1267.js");
K.run("EAR", async function () {
  var L = K.engine(), R = L.resonance.wake(), good = R.dataEar, HEAD = "Resonance ear 1\nt-test. A test.\n", c = R.speak("stop", { hz: 16000 }), before = R.hear(c.samples, 16000, { words: "yes no stop go", only: true });
  function put(t) { var s = Date.now(); try { return { about: L.voice.ear(t), ms: Date.now() - s }; } catch (e) { return { no: e.message, ms: Date.now() - s }; } }
  function same() { var h = R.hear(c.samples, 16000, { words: "yes no stop go", only: true }); return R.dataEar === good && h.text === before.text && JSON.stringify(h.words) === JSON.stringify(before.words); }
  function refused(name, t) { var r = put(t); K.check("own", name + ": refused", !!r.no && /damaged or made for another version/.test(r.no), r.no || "taken"); K.check("own", name + ": the ear in use stays", same()); K.check("own", name + ": in under a second and a half (the page does not freeze)", r.ms < 1500, r.ms + " ms"); if (!r.no) { R.dataEar = good; put(HEAD + good); } }
  // ---- cut short, at many places, and by the least there is
  [0.02, 0.1, 0.25, 0.5, 0.75, 0.9, 0.99, 0.999].forEach(function (f) { refused("cut at " + f * 100 + " in a hundred", HEAD + good.slice(0, Math.floor(good.length * f))); });
  refused("the last five letters gone", HEAD + good.slice(0, -5)); refused("the last letter gone", HEAD + good.slice(0, -1)); refused("the first five letters gone", HEAD + good.slice(5));
  // ---- changed on the way, and with more on the end
  [100, 1000, 50000, 80000, 120000, 160000].forEach(function (i) { var x = good.split(""); x[i] = x[i] === "a" ? "b" : "a"; refused("letter " + i + " changed", HEAD + x.join("")); });
  refused("fifty letters more", HEAD + good + good.slice(0, 50)); refused("another part of itself", HEAD + good.slice(80000) + good.slice(0, 80000)); refused("five letters", HEAD + "abcde"); refused("letters that no ear has", HEAD + good.slice(0, 5000) + "\"\"\"\"\"" + good.slice(5005));
  refused("the ear of another part of Lantern (the spelling)", HEAD + R.dataSpell);
  var r = put("Dear Sam,\nhello\nthere"); K.check("own", "held: not an ear file at all", /not an ear file/.test(r.no || "") && same(), r); r = put(HEAD); K.check("own", "held: a heading only", !!r.no && same(), r);
  // ---- a whole one is taken, however its lines end
  [["as it was made", HEAD + good + "\n"], ["with Windows line ends", HEAD.replace(/\n/g, "\r\n") + good + "\r\n"], ["with no line end", HEAD + good], ["with spaces after it", HEAD + good + "  \n\n"]].forEach(function (x) { r = put(x[1]); var h = R.hear(c.samples, 16000, { words: "yes no stop go", only: true }); K.check("own", "a whole ear, " + x[0] + ": taken, named, and hears", r.about === "t-test. A test." && h.text === "stop", r); });
  // ---- a damaged one kept by an earlier version is passed over when Lantern opens
  var p = K.page(K.res.concat(["VOICE"]), { store: { "voice.ear": HEAD + good.slice(0, good.length >> 1) } }); p.L.voice.names(); var Q = p.L.resonance, h = Q.hear(c.samples, 16000, { words: "yes no stop go", only: true }); K.check("own", "a half ear kept by an earlier version: Lantern's own is used", h.text === "stop" && Q.dataEar === good, h.text);
  // ---- what else is read by the same reader still is
  L = K.engine(); R = L.resonance.wake(); R.lexicon(); if (R.lexicon().order) R.lexicon().order(); K.check("own", "held: the 5,596 words and their order open", R.lexicon().words.length === 5596 && Object.keys(R.lexicon().pairs).length > 3000, R.lexicon().words.length); K.check("own", "held: a word it was never given is spelled out in sounds", R.pronounce("zorbification").length > 8);
  K.rules(["RES_UNPACK", "RES_EAR"]);
});
