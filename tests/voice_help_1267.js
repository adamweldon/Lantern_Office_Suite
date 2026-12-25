// voice_help_1267.js -- order v8 (1.24.67): the Voice help page says only what is true, its selftest does not lean on a person's
// corrections, Search finds the tile by the words people use, and a backup names what the voice keeps. GUIDE_VOICE,
// RESTORE_GROUPS. PLAN.md, part 8 (agent/orders/2026-12-23-voice). Usage: node tests/voice_help_1267.js [inner source] [own|all]
"use strict";
var K = require("./voice_kit_1267.js");
var THEN = "window.__g={};window.__s=[];window.Lantern.guide={add:function(i,n,s){window.__g[i]=[n,s];}};window.Lantern.search={add:function(l,h,r){window.__s.push([l,h,r]);}};window.Lantern.selftest={tests:[],add:function(n,f){this.tests.push([n,f]);}};";
function open(o) { return K.page(K.res.concat(["VOICE", "RESTORE_GROUPS", "GUIDE_VOICE"]), { then: THEN, before: function (w) { K.sound(w); }, store: (o || {}).store }); }
K.run("HELP", async function () {
  var p = open(), g = p.w.__g.voice || ["", []], all = g[1].map(function (s) { return s[0] + ": " + s[1]; }).join("\n").replace(/<[^>]*>/g, "").replace(/\u2019/g, "'"), t;
  function part(h) { var s = g[1].filter(function (x) { return x[0] === h; })[0]; return s ? s[1].replace(/<[^>]*>/g, "").replace(/\u2019/g, "'") : ""; }
  function has(name, where, re) { K.check("own", "says " + name, re.test(where), where.slice(0, 300)); } function not(name, re) { K.check("own", "no longer says " + name, !re.test(all) && all.length > 500, (re.exec(all) || [""])[0]); }
  K.check("own", "held: seven sections, their names", g[1].map(function (s) { return s[0]; }).join("|") === "What it does|Say it|A voice for a film|A cast for a game|How Lantern reads|Talk to the AI|Where it comes from", g[1].map(function (s) { return s[0]; }));
  not("that it reads anything", /reads anything/i); has("English only", part("What it does"), /English only|only English/i); has("what it does with letters it cannot read", part("What it does"), /could not be read|cannot read/i);
  has("that a text with a figure is not read", part("Say it"), /one figure anywhere means.{0,90}reads none of the text/i); has("  and to write a number in words", part("Say it"), /To have a number said, write it in words/i);
  has("that a voice track counts what it could not read", part("A voice for a film"), /could not be read|could not read/i); has("that pressing it again takes the place of the first", part("A voice for a film"), /again/i);
  not("that Writer, PDF and Learn to Read all use the voice chosen, whatever it is", /Choose either under Read to me with/i); has("what Writer does", part("How Lantern reads"), /Writer has (its|a) (own )?list/i); has("what a device voice chosen there does", part("How Lantern reads"), /device's (own )?voice/i); has("how a correction is taken out", part("How Lantern reads"), /empty/i);
  t = part("Talk to the AI"); has("that Back and forth sends by itself", t, /sends (what it hears|it|what it heard)[^.]*by itself/i); has("  when", t, /sure/i); has("  that it stops after 5 turns", t, /5 turns|five turns/i); has("  and that leaving Chat turns the microphone off", t, /leaving/i);
  has("to check every number and unit it heard", t, /check every number and (every )?unit/i); has("  with what it is known to mistake", t, /milligrams/i); has("  and teens for tens", t, /fifteen/i); has("that it takes 20 seconds at a time", t, /20 seconds/);
  t = part("Where it comes from"); has("held: whose dictionary", t, /CMU Pronouncing Dictionary, copyright 1993.2015 Carnegie Mellon University/); has("held: whose speech", t, /LibriSpeech \(CC BY 4\.0, Vassil Panayotov and others\)/); has("held: whose words", t, /Google Speech Commands \(CC BY 4\.0, Google\)/); has("held: Flite", t, /CMU Flite/);
  K.check("own", "no markup but what the guide had", !/<(?!\/?(p|b|i|br|code|a|ul|li|ol)\b)/.test(g[1].map(function (s) { return s[1]; }).join("")));
  // the page's own example is true: what it says is read is what is read
  t = /Example: ([^.]*(?:\.\d[^.]*)*)\. is read as ([^.]*)\./.exec(part("Say it")); K.check("own", "the example is there still, in the words \u201cExample: ... is read as ...\u201d", !!t, part("Say it").slice(-250));
  K.check("all", "the example is read as the page says", !!t && K.norm(K.said(p.L.resonance.wake(), t[1])) === K.norm(t[2]), t && K.said(p.L.resonance.wake(), t[1]));
  // ---- search
  var s = p.w.__s.filter(function (x) { return /Voice/.test(x[0]); }); K.check("own", "one entry for Search, with the tile's own line", s.length === 1 && /^Speech for videos, games and reading aloud/.test(s[0][1]), s.map(function (x) { return x.slice(0, 2); }));
  ["text to speech", "subtitles", "microphone", "read aloud", "speak", "dictation", "speech to text"].forEach(function (q) { K.check("own", "Search finds it by \u201c" + q + "\u201d", s.some(function (x) { return (x[0] + " " + x[1]).toLowerCase().indexOf(q) >= 0; })); });
  if (s[0]) s[0][2](); K.check("own", "  and opens the tile", p.w.location.hash === "#voice", p.w.location.hash);
  // ---- the selftest
  t = p.w.Lantern.selftest.tests[0]; K.check("own", "held: the selftest passes", t && t[1]() === true); ["warm", "water", "the", "is"].forEach(function (w) { var q = open({ store: { "voice.words": (function () { var o = {}; o[w] = "K OW1 L D"; return o; })() } }); q.L.voice.names(); K.check("own", "the selftest passes with a person's own correction to \u201c" + w + "\u201d", q.L.selftest.tests[0][1]() === true); });
  p = open(); p.L.voice.names(); ["warm", "water", "the", "is", "fire", "cold", "stop", "yes", "no", "go"].forEach(function (w) { p.L.voice.fix(w, "K OW1 L D"); }); K.check("own", "  and with ten of them", p.L.selftest.tests[0][1]() === true); var k = p.L.resonance.hear; p.L.resonance.hear = function () { return { text: "", words: [] }; }; K.check("own", "  a deaf ear still fails it", open().L && p.L.selftest.tests[0][1]() !== true); p.L.resonance.hear = k;
  // ---- a backup
  [["voice.id", "The voice Lantern reads with"], ["voice.words", "Corrections to how words are said"], ["voice.ear", "The ear Lantern listens with"]].forEach(function (x) { var l = p.L.backupGroups.label(x[0]); K.check("own", "a backup calls " + x[0] + " \u201c" + x[1] + "\u201d", l === x[1], l); }); K.check("own", "held: the other names", p.L.backupGroups.label("writer.docs") === "Writer documents" && p.L.backupGroups.label("nobody.knows") === "nobody.knows");
  K.check("own", "without VOICE there is no help page, no entry and no error", (function () { var q = K.page(["RESTORE_GROUPS", "GUIDE_VOICE"], { then: THEN }); return !q.w.__g.voice && !q.w.__s.length && !q.errs.length; })());
  K.rules(["GUIDE_VOICE", "RESTORE_GROUPS"]);
});
