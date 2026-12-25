// voice_reply2_1267.js -- order r2 (1.24.67, round two): what Read aloud says of a reply, and Talk with Back and forth, after the
// second review. VOICE_REPLY, RES_REPLY, VOICE_CHAT and the two taken out of them: VOICE_REPLY_SUMS, VOICE_HEARD. The rulings:
// agent/orders/2026-12-24-voice-round2/PLAN.md, part 2: a number is read in the sentence it belongs to, or said to be missing;
// what the page shows is read or said to be left out; Stop sends nothing; a reason given is the true one.
// Since the floor (2026-12-24, RULING.md C and C2, PLAN-C.md part 7) the rows of part 1, of a source's mark and of a program want the new
// ruling: a line is read as it stands on the page, and where the page shows a mark with no number a fixed sentence stands for the line.
// The whole page in jsdom with a stand-in model, then VOICE_CHAT over a stand-in of Chat. No model, no microphone, no loudspeaker.
// Usage: node tests/voice_reply2_1267.js [inner source] [own|all]
"use strict";
var K = require("./voice_kit_1267.js"), J = require("jsdom"), LONG = 20000, FIVE = ["VOICE_REPLY", "RES_REPLY", "VOICE_CHAT", "VOICE_REPLY_SUMS", "VOICE_HEARD"];
var GAP = "A number is missing in a line here: see the screen.", NONE = "Nothing of this reply can be read aloud: see the screen.";
function until(f) { return K.until(f, LONG); }
function flat(t) { return String(t).replace(/\s+/g, " ").trim(); }
async function page(src) {
  var s = { errs: [], queue: [], says: [] }, vc = new J.VirtualConsole();
  vc.on("jsdomError", function (e) { var m = String(e.detail && e.detail.message || e.message); if (!/Not implemented/.test(m)) s.errs.push(m.slice(0, 160)); });
  var w = s.w = new J.JSDOM(src, { url: "https://example.org/", runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc, beforeParse: function (x) {
    x.scrollTo = function () {}; K.sound(x);
    // jsdom loses "margin-left:auto" after "margin:6px 0", by which the page knows the person's own bubble: put back, as a browser has it
    var attr = x.Element.prototype.setAttribute; x.Element.prototype.setAttribute = function (k, v) { attr.apply(this, arguments); if (k === "style" && /margin-left:auto/.test(v)) this.style.marginLeft = "auto"; };
    x.fetch = function (u, o) { var b = null; try { b = JSON.parse(o.body); } catch (e) { /* not a question */ } if (!b || !b.messages) return Promise.reject(new Error("no network")); var r = s.queue.length > 1 ? s.queue.shift() : s.queue[0]; return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({ choices: [{ message: { content: r } }] }); } }); };
  } }).window, d = w.document;
  await K.until(function () { return d.querySelectorAll(".tile").length > 20; }, 90000);
  w.Lantern.store.set("assist.endpoint", "http://127.0.0.1:11434/v1/chat/completions"); w.Lantern.store.set("ai.mode", "server");
  if (w.Lantern.voice) w.Lantern.voice.say = function (t) { s.says.push(t); return { done: Promise.resolve(true), error: null, unread: { count: 0, first: "", say: "", all: false }, stop: function () {} }; };
  s.log = function () { return d.querySelector("[aria-label=\"Conversation\"]"); };
  // a new chat for each question; -> {words: what is read, seen: what the page shows}
  s.ask = async function (q, a) {
    w.location.hash = "home"; await until(function () { return !s.log(); }); w.location.hash = "chat"; await until(s.log); await K.wait(20);
    var log = s.log(), had = log.children.length, calm = 0, ns, b; s.queue = [].concat(a); d.querySelector("[aria-label=\"Message\"]").value = q;
    [].filter.call(d.querySelectorAll("button"), function (x) { return x.textContent === "Send"; })[0].click(); await K.wait(5);
    await until(function () { calm = log.nextSibling.textContent === "" ? calm + 1 : 0; return calm > 4; }); await K.wait(15);
    ns = [].slice.call(log.children, had + 1); b = ns.filter(function (x) { return /vc-read/.test(x.className); })[0]; s.says = []; if (b) b.click(); await K.wait(5);
    return { words: flat(s.says.join(" ")), seen: flat(ns.filter(function (x) { return !/vc-/.test(x.className); }).map(function (x) { return x.textContent; }).join(" ")) };
  };
  return s;
}
function H(t, sure) { return { spoke: true, cut: false, text: t, words: t ? t.split(" ").map(function (w) { return { word: w, sure: sure, others: ["other"] }; }) : [], sounds: "" }; }
function chat(cut) {   // VOICE_CHAT over a stand-in of Chat, the ear and the voice stood in for
  var p = K.page(K.res.concat(["VOICE", "VOICE_REPLY_SUMS", "VOICE_REPLY", "VOICE_HEARD", "VOICE_CHAT"]).filter(function (n) { return n !== cut; }), { before: function (w) { K.sound(w); } }), s = { p: p, sent: [], notes: [], status: [], live: 0, read: [], isBusy: false }, d = p.w.document, V = p.L.voice;
  p.w.location.hash = "chat";
  var box = d.createElement("div"), r = d.createElement("div"), input = s.input = d.createElement("input"), tool = p.L.chatTools.filter(function (t) { return t.id === "talk"; })[0], b = s.btn = d.createElement("button");
  // the conversation: the person's bubble, the reply as the page shows it, then its button (Read aloud reads the page, not rec)
  var log = d.createElement("div"); log.setAttribute("aria-label", "Conversation");
  function bubble(t, mine) { var o = d.createElement("div"), i = d.createElement("div"); if (mine) o.style.marginLeft = "auto"; else o.style.maxWidth = "92%"; i.textContent = t; o.appendChild(i); log.appendChild(o); }
  r.appendChild(input); box.appendChild(log); box.appendChild(r); d.body.appendChild(box);
  s.capi = { input: input, send: function () { s.sent.push(input.value); input.value = ""; }, note: function (t) { s.notes.push(t); }, node: function (e) { log.appendChild(e); }, status: function (t) { if (t) s.status.push(t); }, busy: function () { return s.isBusy; } };
  // stop() ends the listening with what was heard so far, as the ear does; cancel() with nothing
  V.listen = function () { s.live++; var off = false, ok, h = { done: new Promise(function (y) { ok = y; }), stop: function () { s.ok(s.heard || H("", 0)); }, cancel: function () { s.ok({ spoke: false, cancelled: true, text: "", words: [], sounds: "", note: "" }); } }; s.ok = function (x) { if (!off) { off = true; s.live--; } ok(x); }; return h; };
  V.say = function (t) { s.read.push(t); var end, h = { error: null, unread: { count: 0, first: "", say: "", all: false }, stop: function () { end(false); } }; h.done = new Promise(function (y) { end = s.finish = y; }); if (s.reading) s.reading.stop(); s.reading = h; return h; };
  V.stop = function () { if (s.reading) s.reading.stop(); };
  b.textContent = tool.label; b.setAttribute("aria-label", tool.title); r.appendChild(b); s.talk = function () { tool.run(s.capi); }; tool.init(s.capi);
  s.tick = function () { return box.querySelector("input[type=checkbox]"); };
  s.reply = function (rec) { bubble("a question", true); bubble(rec.final); var v = p.L.chatReplyViews.filter(function (x) { return x.id === "read aloud"; })[0].view(rec, "a question"); if (v) log.appendChild(v); return v; };
  s.last = function () { return s.notes[s.notes.length - 1] || ""; };
  return s;
}
K.run("REPLY2", async function () {
  var s = await page(K.src), r;
  async function row(name, q, a, want, not) { var r = await s.ask(q, a), bad = [].concat(want).filter(function (x) { return x instanceof RegExp ? !x.test(r.words) : r.words.indexOf(x) < 0; }).concat([].concat(not || []).filter(function (x) { return x.test(r.words); }).map(function (x) { return "not " + x; })); K.check("own", name, !bad.length, bad.map(String).join(" ") + "   heard: " + r.words); return r; }
  // ---- 1. a sentence about a sum has its own number
  await row("two sums, the first sentence", "how much seed for 3 beds of 40 g", ["=40*3\nThe beds need {result} g.\n=ANS1*2\nTwo sowings need {result} g.\nANSWER: {result} g in all"], [GAP, "240 g in all"], /beds need|sowings need|120/);
  await row("a dose, then the most in a day", "how many mg for 10 kg at 15 mg per kg, 4 times", ["=10*15\nGive {result} mg at a time.\n=ANS1*4\nANSWER: at most {result} mg a day"], [GAP, /at most 600 mg a day/], /Give|150/);
  await row("three sums, each sentence its own", "beds", ["=2*3\nBed A: {result} m2.\n=4*5\nBed B: {result} m2.\n=ANS1+ANS2\nBoth: {result} m2.\nANSWER: {result} m2"], [GAP, "26 m2"], /Bed|Both/);
  await row("the first sum in an earlier reply of the turn", "how many bags", ["=30/2\nOne row needs {result} bags.", "=30/2*4\nANSWER: {result} bags for four rows"], [/60 bags for four rows/], /One row needs 60/);
  await row("named by its place", "how many", ["=6*7\n=6*8\nFirst {ANS1}, then {ANS2}.\nANSWER: {ANS2} in all"], [GAP, "48 in all"], /First|then/);
  r = await row("a number before any of two sums: said to be missing, never the last one", "how many", ["You need {result} posts.\n=6*7\n=ANS1+1\nANSWER: {result} posts"], [GAP, /43 posts/], /You need/);
  await row("held: one sum, its sentence before it or after it", "how many eggs", ["=6*7\nThere are {result} eggs.\nANSWER: {result} eggs"], [GAP, /42 eggs/], /There are|result/);
  // ---- 2. lines that are not Lantern's own are read
  await row("MAKE SURE in the middle: what comes after it is read", "how do i shut the boiler", ["Turn the feed off.\nMAKE SURE: the fire is out.\nOpen the drain 1 turn.\nWait 20 minutes."], [/fire is out/, "Open the drain 1 turn.", "Wait 20 minutes."]);
  await row("MAKE SURE in bold, first", "how do i mend it", ["**MAKE SURE:** the mains are off.\n\nWait 10 minutes."], [/mains are off/, "Wait 10 minutes."]);
  await row("MAKE HASTE, in small letters after", "n", ["MAKE HASTE: the dam is failing.\nleave by the north road\nTake 3 blankets."], [/dam is failing/, "leave by the north road", "Take 3 blankets."]);
  await row("END in a sentence ends nothing", "n", ["MAKE CERTAIN: gate 2 is shut.\nEND the shift by 6 pm."], [/gate 2 is shut/, /END the shift by 6 pm/]);
  await row("held: Lantern's own block is not read, what follows it is", "make a table of seed", ["Here it is.\nMAKE SHEET: Seed\nBed | Bags\nA | 77\nEND\nKeep it dry."], [/Lantern made a table/, "Keep it dry."], /77|MAKE SHEET/);
  // ---- 3. a figure in square brackets
  await row("a dose in brackets, no sources", "how many", ["Take [3] tablets, then [2] more after 8 hours."], [/Take \[?3\]? tablets/, /then \[?2\]? more/]);
  await row("a range and a list in brackets", "n", ["Keep the pH in [6, 7]. The steps are [1, 2, 4]."], [/6, 7/, /1, 2, 4/]);
  await row("at the end of a sentence, no sources", "n", ["Set the dial to [4]."], [/dial to \[?4/]);
  r = await row("with a source shown: its mark is read as it stands, and so is another figure", "how do i treat a burn", ["Cool the burn under running water for 20 minutes [1]. Then take [2] clean cloths, and keep it [15] minutes."], ["for 20 minutes [1].", "take [2] clean cloths", "keep it [15] minutes."]); K.check("own", "  (the page shows a source 1)", /\[1\] /.test(r.seen) && /Sources \(/.test(r.seen), r.seen.slice(0, 200));
  await row("with source 1 shown: [1] in the middle of a sentence is an amount", "how do i treat a burn", ["Cool the burn under running water for 20 minutes [1]. Take [1] tablet now."], [/Take \[?1\]? tablet now/]);
  // ---- 4. fences
  await row("a recipe in a plain fence is read", "how do i make the drink", ["Mix this:\n```\n5 teaspoons honey\n1/4 teaspoon salt\n2 litres clean water\n```\nGive small sips."], ["5 teaspoons honey", "1/4 teaspoon salt", "2 litres clean water", "Give small sips."], /code, not read/);
  await row("a dose in a text fence is read", "n", ["```text\nTake 3 tablets now.\nTake 2 more after 8 hours.\n```"], ["Take 3 tablets now.", "Take 2 more after 8 hours."], /code, not read/);
  await row("a dose between wavy lines is read", "n", ["~~~\n8 mg at night\n~~~\nFor a week."], ["8 mg at night", "For a week."], /code, not read/);
  await row("a table in a fence is read", "n", ["```\nBed A  12 bags\nBed B  15 bags\n```"], [/12 bags/, /15 bags/], /code, not read/);
  await row("a program is read as the page shows it", "how do i write a loop", ["Use this:\n```python\nfor i in range(3):\n    print(i)\nx = 5\n```\nNever run it on a live pump."], ["for i in range(3): print(i) x = 5", "Never run it on a live pump."], /not read|A program is here/);
  await row("a sketch in a plain fence is read as the page shows it", "blink", ["```\nvoid setup() {\n  pinMode(13, OUTPUT);\n}\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(500);\n}\n```\nUse pin 13."], ["void setup() { pinMode(13, OUTPUT); } void loop() { digitalWrite(13, HIGH); delay(500); }", "Use pin 13."], /not read|A program is here/);
  await row("a shell command is read as the page shows it", "n", ["Type:\n```bash\nsystemctl stop pump\n```\nThen wait 5 minutes."], ["systemctl stop pump", "Then wait 5 minutes."], /not read|A program is here/);
  // ---- 5. what Lantern says under the reply; an amount after an equals sign
  await row("Lantern's words on the AI's own reasoning are read", "how do i make water safe to drink", ["Add a spoon of salt and drink it."], [/own reasoning, not from the passages/, /weigh them yourself/]);
  await row("that the answer uses nothing from its sources is read", "how do i make water safe to drink", ["Just add salt and drink it."], [/uses nothing from them/]);
  await row("= about 5 mL is read", "n", ["Dose:\n= about 5 mL"], [/about 5 mL/]);
  await row("= roughly, = up to", "n", ["Dose:\n= roughly 2 cups\n= up to 10 mL a day"], [/roughly 2 cups/, /up to 10 mL a day/]);
  await row("held: a sum's own line is not read", "how much", ["=SUM(4,5)\nANSWER: {result} m"], [/9 m/], /SUM/);
  K.check("own", "no error on the page", !s.errs.length, s.errs); s.w.close();
  // ---- 6. Talk, and Back and forth
  s = chat(); await K.wait(10); var k = s.tick(); k.checked = true; k.onchange(); s.heard = H("can i drink", 0.95); s.talk(); await K.wait(20);
  K.check("own", "Stop in Back and forth sends nothing", !s.sent.length && !s.live, s.sent); K.check("own", "  what was heard so far is in the box", s.input.value === "can i drink", s.input.value); K.check("own", "  the tick goes, and the reason is that Stop was pressed", !k.checked && /Back and forth is off/.test(s.last()) && /[Ss]top/.test(s.last()), [k.checked, s.last()]);
  s = chat(); await K.wait(10); k = s.tick(); k.checked = true; k.onchange(); s.talk(); await K.wait(20); K.check("own", "Stop before a word was said: nothing sent, off, and not \u201cNothing was heard. Check the microphone\u201d", !s.sent.length && !s.live && !k.checked && !/Check the microphone/.test(s.notes.join()), [s.sent, s.notes]);
  s = chat(); await K.wait(10); s.talk(); s.heard = H("can i drink this", 0.95); s.talk(); await K.wait(20); K.check("own", "held: Stop in plain Talk puts the words in the box", s.input.value === "can i drink this" && !s.sent.length, [s.input.value, s.sent]);
  s = chat(); await K.wait(10); k = s.tick(); k.checked = true; k.onchange(); s.ok(H("can i drink this", 0.95)); await K.wait(5); s.reply({ final: "Yes, after boiling." }); await until(function () { return s.read.length === 1; }); s.input.value = "how long"; s.capi.send(); s.reply({ final: "For one minute." }); await until(function () { return s.read.length === 2; }); await K.wait(30);
  K.check("own", "a question typed while it reads: the new reply is read, the tick stays, no \u201cthe reading was stopped\u201d", /one minute/.test(s.read[1]) && k.checked && !/reading was stopped/.test(s.notes.join()), [s.read, k.checked, s.notes]); if (s.finish) s.finish(true); await K.wait(30); K.check("own", "  and when that is read, it listens again", s.live === 1 && k.checked, [s.live, k.checked]);
  s = chat(); await K.wait(10); k = s.tick(); k.checked = true; k.onchange(); s.ok(H("can i drink this", 0.95)); await K.wait(5); var b = s.reply({ final: "Yes, after boiling." }); await until(function () { return s.read.length === 1; }); b.click(); await K.wait(30); K.check("own", "held: Stop reading ends it, and says so", !k.checked && /reading was stopped/.test(s.last()), [k.checked, s.last()]);
  s = chat(); await K.wait(10); s.isBusy = true; s.talk(); await K.wait(10); K.check("own", "Talk while the AI thinks: it is said, and nothing listens", !s.live && /still (?:thinking|answering)/i.test(s.last() + s.status.join()), [s.live, s.notes, s.status]);
  // ---- 7. cut out alone
  if (K.mod("VOICE_REPLY")) { s = chat("VOICE_REPLY"); await K.wait(10); b = s.reply({ final: "=5*10\nANSWER: {result} volts", value: 50, answerText: "50 volts" }); if (b) b.click(); await K.wait(10); K.check("own", "without VOICE_REPLY it is said that nothing can be read", s.read.join() === NONE, s.read); }
  ["VOICE_REPLY_SUMS", "VOICE_HEARD"].forEach(function (m) { var ok = false, e = ""; try { var c = chat(m), v = c.reply({ final: "Boil it." }); if (v) v.click(); ok = /Boil it/.test(c.read.join()); } catch (x) { e = x.message; } K.check("own", m + " cut out alone: a reply is still read", K.mod(m) && ok, K.mod(m) ? e : "not in the file"); });
  K.rules(FIVE);
});
