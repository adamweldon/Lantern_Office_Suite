// review3_voice_chat_1267.js -- the third review of Chat's Read aloud, Talk, Back and forth (VOICE_REPLY, VOICE_REPLY_SUMS, RES_REPLY,
// VOICE_CHAT, VOICE_HEARD), of sound that never starts (RES_PLAY, VOICE_STANDIN) and of Writer's Read aloud (WRITER_SPEAK), by a
// reviewer who did not write them. 241 replies as a model writes them, each worked on by the page: what a person can see of it is
// held against the words handed to the voice, line by line. No model, no network, no live microphone or loudspeaker: stand-ins.
// KNOWN rows were wrong when written: counted, not failing; the number is the finding's in
// tests/fixtures/review3_1267_voice_chat/FINDINGS.md. What needs a real browser: tests/browser/review3_voice_chat_1267.py.
// Since the floor (agent/orders/2026-12-24-voice-floor/RULING.md) a line is read as it stands on the page, or a fixed sentence stands for
// it: what that changed in the reviewer's rows is ruled.json, beside them; the rows it put right are off known.json.
// Usage: node tests/review3_voice_chat_1267.js [inner source]
"use strict";
var fs = require("fs"), path = require("path"), M = require("./review3_voice_lib.js"), K = M.K, wait = K.wait, until = M.until;
var DIR = path.join(__dirname, "fixtures", "review3_1267_voice_chat"), json = function (f) { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); };
var IN = json("replies.json"), DOCS = json("documents.json"), OLD = json("writer_4675fc5.json"), KNOWN = json("known.json"), RULED = json("ruled.json").rows, PANEL = json("ruled.json").panel;
IN.forEach(function (r) { Object.assign(r, RULED[r.id]); });
var NONE = "Nothing of this reply can be read aloud: see the screen.", FIGURES = "This text has figures: read it on the screen.", LETTERS = "This text has letters Lantern\u2019s voice cannot say: read it on the screen.";
var n = 0, known = 0, now = 0, fail = 0, seen = {}, loose = [], ONLY = process.env.ONLY;
var CHAT = ["VOICE_REPLY_SUMS", "VOICE_REPLY", "VOICE_HEARD", "VOICE_CHAT"];
function row(name, right, info) {
  var f = KNOWN[name]; n++; info = String(typeof info === "string" ? info : JSON.stringify(info));
  if (seen[name]) { fail++; console.log("FAIL two rows named " + name); } seen[name] = 1;
  if (right && f) { now++; console.log("KNOWN NOW RIGHT (" + f + ") " + name); }
  else if (!right && f) { known++; console.log("KNOWN (" + f + ") " + name + "  " + info.slice(0, 170)); }
  else if (!right) { fail++; console.log("FAIL " + name + "  " + info.slice(0, 500)); }
}
process.on("unhandledRejection", function (e) { loose.push("rejected: " + (e && e.message || e)); });
process.on("uncaughtException", function (e) { loose.push("thrown: " + (e && e.message || e)); });

// 1 and 2: what is shown, what is read, what is sent
async function replies() {
  var s = await M.page(null, { mute: true }), c = await M.page(M.cut(CHAT), { mute: true }), i, r, a, b, words, bad, x, sent = [], shown = [], asked = 0, count = {};
  var html = function (ns) { return ns.filter(function (y) { return !/vc-/.test(y.className); }).map(function (y) { return y.outerHTML; }).join("\n"); };
  for (i = 0; i < IN.length; i++) {
    r = IN[i]; if (!r.follows) { await s.fresh(); await c.fresh(); }
    if (r.open) { M.open(s.w, r.open); M.open(c.w, r.open); }
    a = await s.ask(r.q, r.a); b = await c.ask(r.q, r.a); asked += a.asked.length;
    if (JSON.stringify(a.asked) !== JSON.stringify(b.asked) || a.asked.length !== b.asked.length) sent.push(r.id);
    if (html(a.nodes) !== html(b.nodes)) shown.push(r.id);
    words = await s.read(a.nodes); bad = [];
    (r.must || []).forEach(function (m) { if (!m.split("|").some(function (z) { return words.indexOf(z) >= 0; })) bad.push("not read: " + m); });
    (r.never || []).forEach(function (m) { if (words.indexOf(m) >= 0) bad.push("read: " + m); });
    row("reply " + r.id, !bad.length, bad.join("; ") + "   VOICE: " + words.replace(/\n+/g, " / "));
    x = M.silent(a.nodes, words); x.forEach(function (y) { count[y[0]] = (count[y[0]] || 0) + 1; });
    row("  every visible line of it is read, or said to be left out: " + r.id, !x.length, x);
    x = M.strange(a.nodes, words); row("  no number is read that the page does not show: " + r.id, !x.length, x);
  }
  row(asked + " requests: byte for byte what is sent without the four modules, address and headers too", !sent.length && asked > 240, sent);
  row("  and the page shows the same under every question", !shown.length, shown);
  row("  and no error on either page", !s.errs.length && !c.errs.length, [s.errs, c.errs]);
  console.log("visible lines neither read nor said to be left out, by kind: " + JSON.stringify(count)); s.close(); c.close();
}

// 2: Talk, Back and forth
async function talking() {
  var s = await M.page(), w = s.w, i, j, k, q, x, adds, bad; await s.chat(); s.queue = ["The pump is on. The tap is shut."];
  var talk = function () { s.press(/^(?:Talk|Stop)$/); }, face = function () { return s.buttons(/^(?:Talk|Stop)$/)[0].textContent; }, status = function () { return s.log().nextSibling.textContent; };
  // typed words and Talk
  s.type("my goat weighs 40 kg now"); s.input().setSelectionRange(7, 7); talk(); await until(s.live); await s.speak(); await until(function () { return /can i drink this/.test(s.input().value); }); await wait(400);
  row("Talk with words in the box: they stay, the heard ones go in, nothing is sent", !s.asked.length && s.input().value.replace(/can i drink this/, "").replace(/\s+/g, " ").trim() === "my goat weighs 40 kg now", s.input().value);
  row("  the microphone is off and the button says Talk", !w.live() && face() === "Talk", [w.live(), face()]);
  s.type(""); talk(); await until(s.live); s.type("my goat"); await wait(40); row("typed while Talk listens: Talk ends, the microphone off, what was typed stays", !w.live() && face() === "Talk" && s.input().value === "my goat" && /you are typing/.test(s.last()), [w.live(), face(), s.input().value, s.last()]);
  s.type(""); for (i = 0; i < 9; i++) talk(); await wait(60); x = w.live(); if (face() === "Stop") talk(); await until(function () { return face() === "Talk"; }); await wait(40); row("Talk tapped nine times at once: one microphone at most, then none", x <= 1 && !w.live(), [x, w.live()]);
  bad = []; for (i = 0; i < 24; i++) { talk(); await wait(i % 5 * 3); if (w.live() > 1) bad.push(i); if (w.live() === 1 && face() !== "Stop") bad.push("on, and it says " + face()); } if (face() === "Stop") talk(); await until(function () { return face() === "Talk"; }); await wait(30); row("Talk tapped 24 times with gaps: never two microphones, never on while the button says Talk", !bad.length && !w.live(), bad);
  row("  and nothing was sent by all that", !s.asked.length, s.asked.length);
  // while it listens, a typed question is sent
  s.type(""); talk(); await until(s.live); s.delay = 60; await s.ask("typed while it listens", "It is 5."); row("a typed question sent while Talk listens: the page still says that it listens", !w.live() || (face() === "Stop" && /Listening/.test(status())), "microphone on: " + w.live() + ", button: " + face() + ", line: \u201c" + status() + "\u201d");
  i = s.asked.length; if (w.live()) { await s.speak(); await until(function () { return !w.live() && /can i/.test(s.input().value); }); } await wait(200);   /* since the floor the question ends Talk (order m1): nothing hears */ row("  and what it then hears is not sent", s.asked.length === i, s.asked.length - i); s.type(""); s.V.stop(); s.delay = 0;
  // the browser has not answered yet: may this page use the microphone?
  var own = w.navigator.mediaDevices, pend = [], ask = own.getUserMedia; own.getUserMedia = function () { return new Promise(function (ok) { pend.push(function () { ask.call(own).then(ok); }); }); };
  talk(); await wait(120); row("the browser still asks whether the microphone is allowed: the page does not say that it listens", !/Listening/.test(status()), status());
  talk(); await wait(1500); row("  Stop pressed then: Talk is over at once", face() === "Talk", "the button still says " + face() + ", the line " + status()); pend.splice(0).forEach(function (f) { f(); }); await wait(60); row("  and a microphone allowed after Stop is off again", !w.live(), w.live()); await until(function () { return face() === "Talk"; });
  talk(); await wait(20); await s.home(); pend.splice(0).forEach(function (f) { f(); }); await wait(60); row("Chat left while the browser asks: a microphone allowed later is off at once", !w.live(), w.live()); await s.chat();
  s.tick().click(); await wait(20); s.tick().click(); pend.splice(0).forEach(function (f) { f(); }); await wait(60); row("unticked while the browser asks: the same", !w.live() && !s.tick().checked && face() === "Talk", [w.live(), face()]); own.getUserMedia = ask;
  // Back and forth, stopped at each moment
  i = s.asked.length; s.tick().click(); await until(s.live); x = s.tick().checked; s.tick().click(); row("unticked while it listens: the microphone is off in the same moment", x && w.live() === 0, w.live()); await wait(100);
  s.tick().click(); await until(s.live); w.hearing(1, true); w.hearing(1.5, false); s.tick().click(); await wait(300); row("unticked while the words are worked out: nothing is sent", s.asked.length === i && !w.live(), s.asked.length - i);
  s.type(""); s.tick().click(); await until(s.live); w.hearing(1, true); w.hearing(1.5, false); talk(); await wait(400); row("Stop pressed while the words are worked out: nothing is sent, and it is said to be off", s.asked.length === i && !s.tick().checked && /you pressed Stop/.test(s.last()), [s.asked.length - i, s.last()]);
  s.type(""); s.delay = 250; s.tick().click(); await s.speak(); await until(function () { return s.asked.length > i; }); s.tick().click(); x = s.says.length; await s.idle(); await wait(200); row("unticked while the AI thinks: the reply is shown, not read, and nothing listens", s.says.length === x && !w.live(), [s.says.length - x, w.live()]); s.delay = 0;
  s.queue = ["The pump is on. ".repeat(30)]; s.tick().click(); await s.speak(); await until(function () { return s.V.speaking(); }); s.tick().click(); await wait(20); row("unticked while it reads: the reading stops and nothing listens", !s.V.speaking() && !w.live(), [s.V.speaking(), w.live()]); await wait(150); row("  and it stays so", !s.V.speaking() && !w.live());
  s.queue = ["The pump is on. ".repeat(30)]; s.type(""); s.tick().click(); await s.speak(); await until(function () { return s.V.speaking(); }); s.press(/^Stop reading$/); await wait(60); row("the reading stopped by its button: the tick goes, and that is the reason given", !s.tick().checked && /reading was stopped/.test(s.last()) && !w.live(), s.last());
  // the reasons
  s.queue = ["..."]; s.tick().click(); await s.speak(); await until(function () { return !s.tick().checked; }); row("a reply with no word in it: off, and that is said", /nothing to read aloud/.test(s.last()) && !w.live(), s.last());
  s.queue = ["**NEED**: the number of hens you have"]; s.tick().click(); await s.speak(); await until(function () { return !s.tick().checked || s.says.length && /hens/.test(s.says[s.says.length - 1]); }, 4000); row("a reply that asks for something in bold: it is not called \u201cnothing to read aloud\u201d", !/nothing to read aloud in the reply/.test(s.last()) || s.tick().checked, s.last()); if (s.tick().checked) s.tick().click(); s.V.stop();
  for (x of [["NotAllowedError", /not allowed/], ["NotFoundError", /No microphone/], ["NotReadableError", /could not be started/]]) { w.micMode = x[0]; s.tick().click(); await until(function () { return !s.tick().checked; }); row("Back and forth, the microphone answers " + x[0] + ": off, with that reason", x[1].test(s.last()) && /Back and forth is off/.test(s.last()) && face() === "Talk", s.last()); } w.micMode = "ok";
  s.tick().click(); await until(s.live); w.hearing(9, false); await until(function () { return !s.tick().checked; }); row("nobody speaks: off after a stated wait, and it says that nothing was heard", /Nothing was heard/.test(s.last()) && !w.live(), s.last());
  s.ear.sure = 0.3; i = s.asked.length; s.type(""); s.tick().click(); await s.speak(); await until(function () { return /can i/.test(s.input().value); }); await wait(300); row("a word it is not sure of: not sent, and it is said", s.asked.length === i && /not clear/.test(s.last()) && !w.live(), s.last()); s.ear.sure = 0.95; if (s.tick().checked) s.tick().click(); s.type("");
  // five turns
  s.queue = ["Yes it is."]; i = s.asked.length; s.tick().click(); for (q = 0; q < 9 && s.tick().checked; q++) { await until(function () { return s.live() || !s.tick().checked; }); if (s.live()) await s.speak(); await wait(20); } await until(function () { return !s.tick().checked; }); row("five turns with no tap: then off, the microphone too, and it says so", s.asked.length - i === 5 && /5 turns/.test(s.last()) && !w.live(), [s.asked.length - i, s.last()]);
  i = s.asked.length; s.tick().click(); for (q = 0; q < 7 && s.tick().checked; q++) { await until(function () { return s.live() || !s.tick().checked; }); if (q === 3) s.input().dispatchEvent(new w.KeyboardEvent("keydown", { key: "Shift", bubbles: true })); if (s.live()) await s.speak(); await wait(20); } row("  a key pressed in the fourth turn starts the count again", s.tick().checked && s.asked.length - i > 5, s.asked.length - i); if (s.tick().checked) s.tick().click(); s.V.stop();
  // a late reply, and going in and out
  s.delay = 400; s.queue = ["A late reply."]; s.type(""); s.tick().click(); await s.speak(); await until(function () { return s.input().value === "" && status(); }); x = s.says.length; await s.home(); await s.chat(); await wait(700); row("left and opened again before the reply came: it is not read, nothing listens, the tick is off", s.says.length === x && !w.live() && !s.tick().checked, [s.says.length - x, w.live()]); s.delay = 0;
  s.delay = 400; s.press(/^Talk$/); s.input().value = "slow"; if (face() === "Stop") talk(); await until(function () { return face() === "Talk"; }); s.press(/^Send$/); await wait(10); s.tick().click(); await wait(100); row("ticked while the AI thinks: no microphone yet", !w.live() && s.tick().checked, [w.live(), s.tick().checked]); await until(s.live); row("  its reply is read, then it listens", /late reply/i.test(s.says[s.says.length - 1]) && w.live() === 1); s.delay = 0;
  await s.home(); await wait(20); row("Chat left while it listens: the microphone is off", !w.live(), w.live()); i = s.asked.length; j = s.says.length; await wait(300); row("  and nothing more is sent or read", s.asked.length === i && s.says.length === j);
  await s.chat(); await s.home(); adds = s.adds; bad = []; for (i = 0; i < 20; i++) { await s.chat(); if (i % 3 === 0) talk(); else if (i % 3 === 1) s.tick().click(); if (i % 2) await until(function () { return s.live() || i % 3 === 2; }, 3000); if (w.live() > 1) bad.push(i + ": " + w.live()); await s.home(); await wait(5); if (w.live()) bad.push(i + ": on after leaving"); }
  row("Chat opened and left 20 times with Talk or Back and forth on: no listener on the page or window is added, no microphone stays", s.adds === adds && !bad.length, [adds, s.adds, bad]);
  await wait(100); row("  and only one box of the sound card is left with work to do at most", w.boxes.filter(function (b) { return b.onaudioprocess; }).length === 0, w.boxes.filter(function (b) { return b.onaudioprocess; }).length);
  row("Talk and Back and forth: no error on the page", !s.errs.length, s.errs); s.close();
}

// Writer, open on a page of its own with Read aloud shown
async function openWriter(s, html) {
  var D = s.w.Lantern.writerDocs; D.open(D.create("A page", html)); await until(function () { return s.d.querySelector(".page.print-area") && s.buttons(/^Read aloud$/).length; }); s.press(/^Read aloud$/); s.w.getSelection().removeAllRanges();
  return { read: function () { s.press(/^\u25b6 Read$/); }, now: function () { return s.d.querySelector(".lc-saynow").textContent; } };
}
// 3: sound that never starts
async function sound() {
  var MUTE = { "it stays suspended": function (c) { c.state = "suspended"; c.currentTime = 0; c.resume = function () { return new Promise(function () {}); }; }, "it refuses": function (c) { c.state = "suspended"; c.currentTime = 0; c.resume = function () { return Promise.reject(new Error("no")); }; },
    "it says that it runs and its clock stands still": function (c) { c.currentTime = 0; c.createBufferSource = function () { return { connect: function () {}, start: function () {}, stop: function () {} }; }; } }, k, all = [];
  function broken(change) { return function (x) { var A = x.AudioContext; x.AudioContext = function () { A.call(this); if (/suspended/.test(change)) this.createBufferSource = function () { return { connect: function () {}, start: function () {}, stop: function () {} }; }; change(this); }; }; }
  async function over(h) { var t = Date.now(), r = await Promise.race([h.done.then(String, function (e) { return "rejected " + e; }), wait(11000).then(function () { return "nothing"; })]); return { r: r, t: Date.now() - t, e: h.error && h.error.message || "" }; }
  for (k in MUTE) all.push([k, MUTE[k]]);
  for (k of all) {
    var s = await M.page(null, { before: broken(k[1]) }), V = s.V, a = await over(V.say("Give 5 mL.")), b = await over(V.play([V.clip("Give 5 mL.")]));
    row("the sound card: " + k[0] + ": say gives up after five seconds or so, with the reason", a.r === "false" && a.t > 3500 && a.t < 9500 && /sound did not start/.test(a.e), a);
    row("  play gives up too, sooner the second time: " + k[0], b.r === "false" && b.t < 4000 && /sound did not start/.test(b.e), b);
    if (k !== all[1]) { await s.chat(); await s.ask("How much?", "Give 5 mL."); s.press(/^Read aloud$/); await until(function () { return /sound did not start/.test(s.last()); }, 15000); row("  Read aloud in Chat: the button comes back and the reason is shown: " + k[0], s.buttons(/^Read aloud$/).length === 1 && /sound did not start/.test(s.last()), s.last());
    s.tick().click(); await s.speak(); await until(function () { return !s.tick().checked; }, 15000); row("  Back and forth ends with that reason: " + k[0], /Back and forth is off/.test(s.last()) && /sound did not start/.test(s.last()) && !s.w.live(), s.last()); }
    var u = new s.w.SpeechSynthesisUtterance("Give 5 mL."), log = []; ["start", "end", "error"].forEach(function (t) { u["on" + t] = function (e) { log.push(t + (e.error || "")); }; }); s.w.speechSynthesis.speak(u); await until(function () { return /end|error/.test(log.join()); }, 15000); x = s.d.querySelector(".lv-note");
    var x; row("  the lent voice: an error comes, not an end, and the line at the foot says why: " + k[0], /^(?:start,)?errorsynthesis-failed$/.test(log.join()) && x && /sound did not start/.test(x.textContent), [log, x && x.textContent]);
    s.w.speechSynthesis.cancel(); if (k === all[0]) { var W = await openWriter(s, "<p>Give 5 mL. Then rest. Call me.</p>"); W.read(); await until(function () { return /^Finished/.test(W.now()); }, 25000); row("Writer when the sound never starts: it does not say only \u201cFinished.\u201d", W.now() !== "Finished.", W.now() + "   at the foot: " + ((s.d.querySelector(".lv-note") || {}).textContent || "")); }
    row("  and no error on the page: " + k[0], !s.errs.length, s.errs); s.close();
  }
  // a device whose own voice takes the words and never answers (a voice of the network with no network)
  var d = await M.page(null, { device: M.VOICES, before: function (x) { x.speechSynthesis.speak = function () {}; } }), h = d.V.say("Give 5 mL. Then rest."), r = await Promise.race([h.done.then(String), wait(10000).then(function () { return "nothing for 10 seconds"; })]);
  row("a device voice that never begins: say gives up and says why", r === "false" && h.error, r); if (d.V.speaking()) d.V.stop();
  // the microphone is on and the sound card stands still
  await d.chat(); d.press(/^Talk$/); await until(d.live); await wait(10000); row("Talk when the sound card gives no sound: the microphone is let go after the 8 seconds it waits for a word", !d.w.live(), "on for 10 seconds, the button says " + d.buttons(/^(?:Talk|Stop)$/)[0].textContent); d.press(/^Stop$/); await wait(30); row("  Stop lets it go", !d.w.live(), d.w.live()); d.close();
}

// 3: one run, one voice; and Writer on a device with voices
async function voices() {
  var s = await M.page(null, { device: M.VOICES, how: { late: true, ms: 5 } }), w = s.w, log = [], i, u, told = function () { return (w.deviceLog || []).length; };
  await wait(3300); for (i = 0; i < 6; i++) { u = new w.SpeechSynthesisUtterance("Line " + (i + 1) + "."); u.onend = function (k) { return function () { log.push(k); }; }(i); u.onerror = function () { log.push("error"); }; w.speechSynthesis.speak(u); }
  await until(function () { return log.length > 1; }); w.voicesCome(); await until(function () { return log.length === 6; }); row("voices that come in the middle of a run: Lantern reads it to its end, in order", log.join() === "0,1,2,3,4,5" && !told(), [log, w.deviceLog]);
  log = []; u = new w.SpeechSynthesisUtterance("The next."); u.onend = function () { log.push("end"); }; w.speechSynthesis.speak(u); await until(function () { return log.length; }); row("  the next run is the device's", told() === 1, w.deviceLog); s.close();
  var got = await M.writer(null, DOCS), clean = function (l) { return l.map(function (t) { return t.replace(/;?Lantern \w+ \(speaks English only\)/g, ""); }); };
  DOCS.forEach(function (x) { var a = OLD[x.id], b = got[x.id], c = PANEL[x.id] || {}; a.panel = a.panel.map(function (t) { return c[t] || t; }); row("Writer on a device with voices, " + x.id + ": the device is told the same, event for event", JSON.stringify(a.told) === JSON.stringify(b.told), b.told.filter(function (t) { return a.told.indexOf(t) < 0; })); row("  its panel says the same, but for Lantern's voices at the end of the list: " + x.id, JSON.stringify(clean(a.panel)) === JSON.stringify(clean(b.panel)), clean(b.panel).slice(2)); });
  row("  the device's voices come first and the same one is chosen", DOCS.every(function (x) { return got[x.id].panel[1].indexOf("Anna (de-DE);Daniel (en-GB);Zira (en-US);Paulina (es-MX);Lantern") === 0 && / chosen Daniel \(en-GB\)$/.test(got[x.id].panel[1]); })); row("  no error in Writer", !got.errors.length, got.errors);
  // Lantern's own voice (the floor, F2): a letter it cannot say, or a figure, anywhere in the page, and one fixed sentence is all that is spoken
  s = await M.page(); var foot = function () { return (s.d.querySelector(".lv-note") || {}).textContent; }, notes = [], show = s.w.Lantern.voiceNote.show; s.w.Lantern.voiceNote.show = function (t) { notes.push(t); return show(t); };
  var W = await openWriter(s, DOCS[3].html); W.read(); await until(function () { return /^Finished/.test(W.now()); }); row("Writer with Lantern's voice, one Russian sentence of three: nothing of the page is read, and the panel and the foot say why", W.now() === "Finished. " + LETTERS && notes.length === 1 && notes[0] === LETTERS && foot() === LETTERS && s.w.played.length === 1, [W.now(), notes, foot(), s.w.played.length]);
  s.w.location.hash = "home"; await wait(50); W = await openWriter(s, DOCS[0].html); i = s.w.played.length; W.read(); await until(function () { return /^Finished/.test(W.now()); }); row("  a page with a figure in it: one sentence is spoken, and the panel and the foot say why", W.now() === "Finished. " + FIGURES && s.w.played.length - i === 1 && foot() === FIGURES, [W.now(), s.w.played.length - i, foot()]);
  s.w.location.hash = "home"; await wait(50); W = await openWriter(s, DOCS[0].html.replace(/\d+/g, "some")); i = s.w.played.length; W.read(); await until(function () { return /^Finished/.test(W.now()); }); row("  a page it can read whole: \u201cFinished.\u201d, and nothing at the foot", W.now() === "Finished." && s.w.played.length - i >= 4 && !foot(), [W.now(), s.w.played.length - i, foot()]); s.close();
}

// 5: each module cut out alone, and the rules of the script
async function cuts() {
  var m, s, a, words, x;
  for (m of ["VOICE_REPLY", "VOICE_REPLY_SUMS", "RES_REPLY", "VOICE_CHAT", "VOICE_HEARD", "RES_PLAY", "VOICE_STANDIN", "VOICE_NOTE", "WRITER_SPEAK"]) {
    s = await M.page(M.cut([m])); await s.chat(); a = await s.ask("A child of 18 kg takes 10 mg per kg, and the syrup has 20 mg in each mL. How many mL?", "=18*10\nThe dose is {result} mg.\n=ANS/20\nThat is {result} mL.\nANSWER: Give {result} mL."); words = await s.read(a.nodes); await wait(40);
    row(m + " cut out: the page loads and Chat answers with no error", !s.errs.length && /Give 9 mL/.test(s.log().textContent), s.errs);
    if (m === "VOICE_CHAT") row("  no Talk, no Read aloud, no tick", !s.buttons(/^(?:Talk|Read aloud)$/).length && !s.tick());
    else if (m === "VOICE_REPLY") row(m + " cut out: no wrong number is read, no \u201cresult\u201d", words === NONE, words);   // and it is said that nothing can be read
    else { x = words.match(/dose is ([\d.]+)|That is ([\d.]+) mL/g) || []; row(m + " cut out: no wrong number is read, no \u201cresult\u201d", x.every(function (y) { return /dose is 180|That is 9 mL/.test(y); }) && !/result/i.test(words) && /Give 9 mL/.test(words), words); }
    if (/^(?:VOICE_HEARD|VOICE_NOTE)$/.test(m)) { s.type("keep"); s.press(/^Talk$/); await s.speak(); await until(function () { return /drink/.test(s.input().value); }); row(m + " cut out: what Talk hears still goes in the box, after what was typed", /^keep .*can i drink this/.test(s.input().value), s.input().value); }
    if (m === "RES_PLAY") { s.V.stop(); var h = s.V.say("Five."); a = await Promise.race([h.done.then(String), wait(3000).then(function () { return "nothing"; })]); row("  say ends with a reason", a === "false" && h.error && !/is not a function/.test(h.error.message), [a, h.error && h.error.message]); }
    s.close();
  }
  // one sum, with the sums cut out: a number or a gap
  s = await M.page(M.cut(["VOICE_REPLY_SUMS"]), { mute: true }); await s.chat(); var wrong = []; for (m of IN.filter(function (r) { return /^sums?$/.test(r.k) && !r.follows; })) { await s.fresh(); a = await s.ask(m.q, m.a); words = await s.read(a.nodes); x = M.strange(a.nodes, words); if (x.length) wrong.push([m.id, x]); (m.must || []).forEach(function (y) { var h = y.replace(/\d[\d.]*.*$/, ""), z = /\d[\d.]*/.exec(y), at = h.length > 7 && z ? words.indexOf(h) : -1; if (at >= 0 && !/\|/.test(y)) { z = /^\s*(\d[\d.]*|a missing number)/.exec(words.slice(at + h.length)); if (z && /\d/.test(z[1]) && y.indexOf(z[1].replace(/\.$/, "")) < 0) wrong.push([m.id, y, z[1]]); } }); }
  row("VOICE_REPLY_SUMS cut out, every reply with a sum: never a wrong number", !wrong.length, wrong); s.close();
  CHAT.concat("RES_REPLY", "RES_PLAY", "VOICE_STANDIN", "VOICE_NOTE", "WRITER_SPEAK").forEach(function (q) { var t = K.mod(q), code = t.replace(/^\s*\/\/.*$/gm, ""), quoted = (code.replace(/"(?:[^"\\\n]|\\.)*"/g, "0").match(/(?:^|[=(,:!&|?\[;]|return)\s*\/(?![*\/])(?:[^\/\\\n\[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/[gimuy]*/gm) || []).filter(function (x) { return /["'\x60]/.test(x); });
    row(q + ": under 10,000 characters, ASCII, ES5, no quote character in a regex literal", t && t.length < 10000 && !/[^\x00-\x7f]/.test(t) && !/=>|\b(?:let|const)\s+\w+\s*=/.test(code.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, "0")) && !quoted.length, [t.length, (t.match(/[^\x00-\x7f]/) || [""])[0], quoted.slice(0, 2)]); });
}

(async function () {
  var t0 = Date.now(), f, parts = { replies: replies, talking: talking, sound: sound, voices: voices, cuts: cuts };
  for (f in parts) if (!ONLY || ONLY === f) { try { await parts[f](); } catch (e) { row("the part " + f + " ran to its end", false, e && e.stack); } console.log(f + ": " + Math.round((Date.now() - t0) / 1000) + " s"); }
  row("no rejection and no error went uncaught", !loose.length, loose);
  console.log(n + " rows: " + (n - known - fail) + " right (" + now + " known and now right), " + known + " known, " + fail + " fail");
  if (!fail) console.log("ALL REVIEW3 VOICE CHAT 1267 CHECKS PASS"); process.exit(fail ? 1 : 0);
})();
