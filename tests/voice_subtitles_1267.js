// voice_subtitles_1267.js -- order v2 (1.24.67): subtitles to a voice track, scripts to a cast, and the Video tile's
// narrator. RES_SPEAK, RES_CUES, VOICE_VIDEO. The rulings: agent/orders/2026-12-23-voice/PLAN.md, part 2. What needs the real
// Video tile (one voice after a second press, no empty picture track, Undo) is tests/browser/review_voice_tiles_1267.py.
// Usage: node tests/voice_subtitles_1267.js [inner source] [own|all]
// Since the second ruling of 2026-12-25 (agent/orders/2026-12-24-voice-floor/RULING.md, F2) the rules that read figures are
// in the page and not reached by the voice: a whole text with a figure, or a letter it cannot say, is one fixed sentence.
"use strict";
var K = require("./voice_kit_1267.js"), L = K.engine(), R = L.resonance.wake();
function cap(t, o) { try { var c = R.captions(t, Object.assign({ voice: "Warden", hz: 8000 }, o)); c.say = c.words.map(function (w) { return w.word.toLowerCase(); }).join(" "); return c; } catch (e) { return { err: e.message, say: "(stops) " + e.message, words: [], late: [] }; } }
function cue(a, b, t) { return a + " --> " + b + "\n" + t + "\n\n"; }
function at(c, w, s) { return c.words.some(function (x) { return x.word.toLowerCase() === w && Math.abs(x.start - s) < 0.35; }); }
var FIGS = "this text has figures read it on the screen";
function one(name, text, right, part) { var c = cap("1\n" + cue("00:00:01,000", "00:00:09,000", text)); K.check(part || "own", name, K.right(right, c.say), c.say); }
K.run("SUBTITLES", async function () {
  var c, d, i;
  // ---- < and > are text, the known tags are taken off
  one("less than and more than", "Keep it at <5 volts or >60 volts.", FIGS);
  one("less than, spaced", "Stop if it is < 3 volts and > 1 volt.", FIGS);
  one("letters beside < and >", "If a<b and c>d stop.", "if a less than b and c more than d stop");
  one("the known tags", "<i>Use</i> <b>only</b> <u>clean</u> <font color=\"#ff0000\">water</font>.", "use only clean water");
  one("the known tags in capitals", "<I>Use</I> <B>it</B>.", "use it");
  one("a position code", "{\\an8}Move up.", "move up");
  one("character references in an .srt", "Salt &lt; 3 grams &amp; water &gt; 1 cup.", FIGS);
  one("a number reference", "It&#39;s on.", "it's on");
  one("two lines are one sentence", "Do not\ndrink it.", "do not drink it");
  one("a word in brackets", "[door slams] Hello.", "door slams hello", "all");
  c = cap("WEBVTT\n\nNOTE made by hand\n\nintro\n00:01.000 --> 00:04.000 align:start\n<v Maya>Hello there.</v>\n\n");
  K.check("own", "a .vtt with a note, a name for the cue, settings and a voice tag", c.say === "hello there", c.say);
  // ---- shapes that are not perfect
  c = cap("1\n" + cue("00:00:10,000", "00:00:12,000", "Second.") + "2\n" + cue("00:00:01,000", "00:00:03,000", "First."));
  K.check("own", "out of order: each at its own time, none late", at(c, "first", 1) && at(c, "second", 10) && !c.late.length, c.words);
  c = cap("1\n00:00:01,000 --> 00:00:03,000\nThe river is rising.\n2\n00:00:05,000 --> 00:00:07,000\nMove up.\n");
  K.check("own", "no empty line between: both read, no number or time read out", c.say === "the river is rising move up" && at(c, "move", 5), c.say);
  c = cap("1\n00:00:01,000 --> 00:00:03,000\n\nHello.\n\n2\n00:00:05,000 --> 00:00:07,000\nMove up.\n");
  K.check("own", "an empty line after the time: read", c.say === "hello move up" && at(c, "hello", 1), c.say);
  c = cap("1\n00:00:01,000 --> 00:00:08,000\nFirst part.\n\nSecond part.\n\n2\n00:00:09,000 --> 00:00:10,000\nEnd.\n");
  K.check("own", "an empty line inside a cue: read whole", c.say === "first part second part end", c.say);
  c = cap("1\n" + cue("00:00:01,000", "00:00:03,000", "Hello.") + "2\n00:00:04 -> 00:00:06\nGoodbye.\n\n3\nno times here\n\n");
  K.check("own", "cues that could not be read are counted: clip.bad, and the track is refused whole", c.bad === 2 && c.say === FIGS, [c.bad, c.say]);
  K.check("own", "and the first of them is given: clip.badFirst", /Goodbye/.test(c.badFirst || ""), c.badFirst);
  c = cap("1\n" + cue("00:00:01,000", "00:00:03,000", "Hello.")); K.check("own", "none lost: clip.bad is 0", c.bad === 0 && !c.badFirst, [c.bad, c.badFirst]);
  c = cap("1\n" + cue("00:00:05,000", "00:00:03,000", "Hello there my friend.")); d = cap("1\n" + cue("00:00:05,000", "00:00:15,000", "Hello there my friend."));
  K.check("own", "an end before its start: said at the ordinary speed", c.words.length === 4 && d.words.length === 4 && Math.abs(c.words[3].start - d.words[3].start) < 0.05, [c.words[3], d.words[3]]);
  c = cap("1\n" + cue("99:59:05,000", "99:59:07,000", "Hello.")); K.check("own", "a cue at a hundred hours: refused in words that name its time", /99:59/.test(c.err || "") && /long|hours/i.test(c.err), c.err || c.say);
  c = cap("1\n" + cue("01:00:05,000", "01:00:07,000", "Hello there.")); K.check("own", "a cue an hour in", at(c, "hello", 3605), c.err || c.words);
  // ---- never cut in silence
  c = cap("1\n" + cue("00:00:01,000", "00:00:02,000", "This is a very long line that nobody at all can say in one second.") + "2\n" + cue("00:00:02,000", "00:00:06,000", "Go."));
  K.check("own", "a line too long for its slot: said whole, named, with how much", / in one second go$/.test(c.say) && c.late.length === 1 && /very long line/.test(c.late[0].text) && c.late[0].over > 0.5 && c.late[0].start === 1, c.late);
  // ---- a list in place of a text (the Video tile gives its captions so)
  c = cap([{ start: 1, end: 6, text: "First part.\n\nSecond part." }, { start: 7, end: 9, text: "Keep it < 5 volts." }]); K.check("own", "a list of {start, end, text}", c.say === FIGS && at(c, "this", 1), c.say);
  // ---- a cast
  function cast(name, t, want) { var g; try { g = R.script(t, { cast: {}, hz: 8000 }).map(function (x) { return [x.who, x.words.map(function (w) { return w.word.toLowerCase(); }).join(" ")]; }); } catch (e) { g = [["stops", e.message]]; } K.check("own", "cast: " + name, JSON.stringify(g) === JSON.stringify(want), g); }
  cast("a time of day is no name", "At 10:30 we leave the camp.", [["", FIGS]]);
  cast("an amount is no name", "Mix it at 1:10 in water.", [["", FIGS]]);
  cast("a name with an accent", "Jos\u00e9: Come here.\n\u00c9LODIE: Now.", [["Jos\u00e9", "come here"], ["\u00c9LODIE", "now"]]);
  cast("a stage direction after the name", "MAYA (whispering): Come here.", [["MAYA", "come here"]]);
  cast("Windows line ends", "MAYA: One.\r\nGUARD: Two.\r\n", [["MAYA", "one"], ["GUARD", "two"]]);
  cast("names a program knows", "constructor: Hello.\n__proto__: Go.", [["constructor", "hello"], ["__proto__", "go"]]);
  cast("held: a title and an apostrophe", "Dr. O'Neil: Sit down.", [["Dr. O'Neil", "sit down"]]);
  var two = []; try { two = R.script("constructor: Hello.\ntoString: Hello.\nMAYA: Hello.", { hz: 8000 }).map(function (x) { return typeof x.voice + x.voice; }); } catch (e) { two = [e.message]; }
  K.check("own", "each has a voice of its own", two.length === 3 && two[0] !== two[1] && two[1] !== two[2] && two.every(function (v) { return /^number/.test(v); }), two);
  var who = R.who ? [R.who("MAYA (whispering): Come here."), R.who("At 10:30 we leave."), R.who("Jos\u00e9: Yes: now.")] : null;
  K.check("own", "R.who(line) -> {who, text}", JSON.stringify(who) === JSON.stringify([{ who: "MAYA", text: "Come here." }, { who: "", text: "At 10:30 we leave." }, { who: "Jos\u00e9", text: "Yes: now." }]), who);
  // ---- Say it slowly
  var a = R.speak("cat", { speed: 0.45 }).seconds, b = R.speak("cat", { speed: 0.55 }).seconds; K.check("own", "a speed of 0.45 is slower than 0.55", a > b * 1.05, [a, b]);
  a = R.speak("cat", { speed: 0.1 }).seconds; b = R.speak("cat", { speed: 0.4 }).seconds; K.check("own", "and 0.4 is the slowest", a === b && b > R.speak("cat", { speed: 0.45 }).seconds, [a, b]);

  // ---- the Video tile's narrator, over a stand-in of the tile: switched off whole since the fourth ruling (2026-12-25): it asks for nothing to be spoken, brings nothing in and says why
  var OFF = "Speak the captions is switched off: an import can lose words, and Lantern cannot tell imported captions from typed ones. Check imported captions against their file.";
  function video(list, make) {
    var p = K.page(["VIDEO_TIME", "VIDEO_CAPTIONS", "VOICE_VIDEO"], { then: "Lantern.voice = { names: function () { return [{ id: 'Warden', about: '' }]; } }; Lantern.video = { panels: { captions: function () { return { el: document.createElement('div') }; } }, cmd: {}, app: {} };" });
    var A = p.L.video.app; A.msgs = []; A.seq = { rate: { num: 25, den: 1 }, cap: list.map(function (c, i) { return { id: "k" + i, start: c[0] * 25, end: c[1] * 25, text: c[2] }; }), a: [{ clips: [] }], v: [{ clips: [] }] }; A.p = { media: {} }; A.status = function (m) { A.msgs.push(m); }; A.took = 0; A.importFiles = function () { A.took++; return Promise.resolve(); };
    p.w.File = p.w.File || function () {}; p.asked = []; p.L.voice.captions = function (t, o) { p.asked.push([t, o]); return make(t, o); };
    return p.L.voice.narrate ? p.L.voice.narrate("Warden").then(function (ok) { p.ok = ok; return p; }, function (e) { p.ok = "rejected " + e.message; return p; }) : Promise.resolve(p);
  }
  function clip(o) { return Object.assign({ samples: { length: 100 }, late: [], bad: 0, words: [1], seconds: 1, wav: function () { return new Uint8Array(44); } }, o); }
  var p = await video([[1, 3, "[door slams]"]], function () { throw Error("Unknown sound DOOR."); }), last = (p.L.video.app.msgs || []).slice(-1)[0] || "";
  K.check("own", "narrator: captions that would be an error: switched off, and says why", p.ok === false && last === OFF && !p.asked.length, [p.ok, last]);
  p = await video([[1, 3, "\u266a"]], function () { return clip({ samples: { length: 0 }, words: [] }); }); last = p.L.video.app.msgs.slice(-1)[0];
  K.check("own", "narrator: captions with no words: switched off, says why, and no clip is brought in", p.ok === false && last === OFF && !p.asked.length && p.L.video.app.took === 0, [p.ok, last, p.L.video.app.took]);
  p = await video([[1, 6, "First part.\n\nSecond part."]], function () { return clip(); }); last = p.L.video.app.msgs.slice(-1)[0];
  K.check("own", "narrator: a caption with an empty line in it: nothing of it is asked for, and it says why", p.ok === false && last === OFF && !p.asked.length && p.L.video.app.took === 0, [p.ok, last, p.asked[0]]);
  K.check("own", "VOICE_VIDEO's header no longer promises a voice for each name", !/can have its own voice/.test(K.mod("VOICE_VIDEO")));
  K.rules(["RES_SPEAK", "RES_CUES", "VOICE_VIDEO"]);
});
