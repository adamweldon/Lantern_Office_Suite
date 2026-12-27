// seams_g1_guide_1268.js -- order g1 (agent/orders/2026-12-26-seams), cut to GUIDE_VOICE: the Voice help page says which
// signs refuse a text and that typing turns Talk off. Nothing else on the page moves.
// Usage: node tests/seams_g1_guide_1268.js [inner source]
"use strict";
var K = require("./voice_kit_1267.js"), crypto = require("crypto"), pass = 0, fail = 0;
function check(name, ok, info) { if (ok) { pass++; console.log("ok   " + name); } else { fail++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + JSON.stringify(info).slice(0, 700))); } }
K.check = function (part, name, ok, info) { check(name, ok, info); };
function sha(s) { return crypto.createHash("sha256").update(s).digest("hex").slice(0, 16); }
var THEN = "window.__g={};window.Lantern.guide={add:function(i,n,s){window.__g[i]=[n,s];}};window.Lantern.search={add:function(){}};window.Lantern.selftest={add:function(){}};";
var p = K.page(K.res.concat(["VOICE", "RESTORE_GROUPS", "GUIDE_VOICE"]), { then: THEN, before: function (w) { K.sound(w); } }), g = p.w.__g.voice || ["", []], S = {};
g[1].forEach(function (s) { S[s[0]] = s[1].replace(/\u2019/g, "'"); });
var SAY_OLD = "(a digit, or a sign such as \u00bd)";
var SAY_NEW = "(a digit, a sign such as \u00bd or \u25d0, a picture of a pill, a drop, a spoon or a syringe, or the same picture twice in a row)";
var TALK_BEFORE = "So does hiding the page, as when you turn to another tab or app.";
var TALK_NEW = "Typing in the box while Lantern listens turns it off too, so that nothing heard lands in what you type.";
var say = S["Say it"] || "", talk = S["Talk to the AI"] || "";
K.rules(["GUIDE_VOICE"]);
check("Say it names what refuses a text, word for word", say.indexOf("only when the whole text has no figure in it " + SAY_NEW + " and no letters it has no sounds for.") >= 0, say);
check("Say it no longer says the old bracket", say.indexOf(SAY_OLD) < 0);
check("Talk to the AI says typing turns it off, after the sentence on hiding the page", talk.indexOf(TALK_BEFORE + " " + TALK_NEW) >= 0, talk);
check("not moving: seven sections, their names", g[1].map(function (s) { return s[0]; }).join("|") === "What it does|Say it|A voice for a film|A cast for a game|How Lantern reads|Talk to the AI|Where it comes from", g[1].map(function (s) { return s[0]; }));
// each section as 1.24.67 has it, once the new words are put back as they were (hashes taken from the untouched page)
var WAS = {"What it does":"dc8ba69a4503336d","Say it":"62f7665e3ab07581","A voice for a film":"727ce89b34673811","A cast for a game":"3117b51bd5fc01f6","How Lantern reads":"4305c2d51ccfa45d","Talk to the AI":"b9fed318ace9563e","Where it comes from":"1a49e03dccd48ba8"};
Object.keys(WAS).forEach(function (h) {
  var t = (S[h] || "").replace(SAY_NEW, SAY_OLD).replace(" " + TALK_NEW, ""), got = sha(t);
  check("not moving: the rest of \u201c" + h + "\u201d", got === WAS[h], got);
});
process.exitCode = fail ? 1 : 0;
process.stdout.write(pass + " pass, " + fail + " fail\n" + (fail ? "" : "ALL SEAMS G1 GUIDE 1268 CHECKS PASS\n"), function () { process.exit(process.exitCode); });
