// review_12456.js -- the five reviews of 1.24.56's two messages, replayed (agent/orders/2026-12-12-messages/spec.md).
// By the project's rule a reviewer's cases stay in tests/fixtures/ with a test that replays them. The reviewers did not
// see the writing; their "expect" values were for the round they reviewed, and two of the rules changed after them, so
// each fixture's "expect" is what the FINAL specification requires, written by the replay's author from it.
//
//   q1 (review_question_say_1256.json, review2_question_say_1256.json): Lantern.aiQuestionSay(doubts, opts) gives the
//      lab's wording B for doubts that are all "a number not in the question", else null (and null with opts.sources).
//      Lantern.assist.solve sends wording B then (no passages), else exactly what 1.24.55 sent. Chat sends wording B
//      only when, besides that, Chat's record holds no passages or catalog and Lantern has sent the model nothing else
//      in this turn after the person's question; else what 1.24.55 sent.
//   v1 (review_, review2_, review3_dissolve_say_1256.json): the Video door's "dissolve X S" with no clip right before
//      X says "<X> has no clip right before it to blend from: dissolve names the clip that is blended into, from the
//      clip before it (the clips that have one: <list>); the line is: dissolve <clip> <seconds>", or without a list
//      "<X> has no clip right before it to blend from". No "fade in", no line with a clip number or seconds filled
//      in. Every block that does not hit this refusal is as in 1.24.55 (ok, problems, plan); a line a reviewer was
//      handed in an earlier round and that was then carried out is still carried out (1.24.55's behaviour).
//
// Usage: node tests/review_12456.js [inner.html]
"use strict";
var path = require("path"), fs = require("fs"), crypto = require("crypto");
var B = require("./doors_boot.js");
var FXD = path.join(__dirname, "fixtures");

// ---- the final wording, from the specification -------------------------------------------------------------------------
var NEED = "If the question does not give a number you need, reply NEED: <what is missing>.";
var OLD_LAST = "Otherwise reply again with corrected = lines and the ANSWER line only.";
var NEW_LAST = "Otherwise reply again with = lines and the ANSWER line only.";
var NUM = "-?\\d+(?:\\.\\d+)?(?:e[+-]?\\d+)?";
var TAIL_RE = /^([\s\S]+), which (is|are) not in the question; if the person did not give (it|them), ask with NEED$/;
var USES_RE = new RegExp("^the formula uses (" + NUM + "(?:, " + NUM + ")*)$");
var GIVEN_RE = new RegExp("^[A-Za-z_][A-Za-z0-9_.]* is given (" + NUM + ") for [^,;]+$");
// one doubt -> its numbers, or null when it is not one of AI_CHECKS's two reasons for a number not in the question
function numbersOf(d) {
  if (typeof d !== "string") return null;
  var m = TAIL_RE.exec(d), out = [], parts, i, g, u, many;
  if (!m) return null;
  many = m[2] === "are";
  if ((m[3] === "them") !== many) return null;
  u = USES_RE.exec(m[1]);
  if (u) out = u[1].split(", ");
  else { parts = m[1].split(", and "); for (i = 0; i < parts.length; i++) { g = GIVEN_RE.exec(parts[i]); if (!g) return null; out.push(g[1]); } }
  if ((out.length > 1) !== many) return null;
  return out;
}
// wording B for a list of doubts (null when not every one is a number not in the question); needLine as the model gets it
function wordingB(doubts, needLine) {
  if (Object.prototype.toString.call(doubts) !== "[object Array]" || !doubts.length) return null;
  var nums = [], i, n;
  for (i = 0; i < doubts.length; i++) { n = numbersOf(doubts[i]); if (!n) return null; n.forEach(function (x) { if (nums.indexOf(x) < 0) nums.push(x); }); }
  var many = nums.length > 1;
  return "Lantern asks: the formula uses " + nums.join(", ") + ", which " + (many ? "are" : "is") + " not in the question. How do we know " +
    (many ? "they are" : "it is") + " right? Work it out with Lantern's functions if you can.\n" + (needLine || NEED) + "\n" + NEW_LAST;
}
// 1.24.55's questioning message -> wording B for its doubts (with its own NEED line), or null
var OLDQ_RE = /^Lantern questioned that: ([\s\S]*)\.\n([^\n]*)\nOtherwise reply again with corrected = lines and the ANSWER line only\.$/;
function splitDoubts(j) {
  var out = [];
  String(j).split("; ").forEach(function (p) { if (/^if the person did not give/.test(p) && out.length) out[out.length - 1] += "; " + p; else out.push(p); });
  return out;
}
function bForOld(old) { var m = typeof old === "string" ? OLDQ_RE.exec(old) : null; return m ? wordingB(splitDoubts(m[1]), m[2]) : null; }

// ---- stand-ins the reviewers' replays put in front of the model ---------------------------------------------------------
function src(n, title, text) { return { n: n, title: title, text: text, url: "", book: "stand-in" }; }
var PUMP = "The pump draws 40 watts at 12 volts. Run it for no more than 6 hours at a time. Clean the intake filter every month.";
var GOAT = "A dairy goat drinks about 4 to 15 litres of water a day, more in hot weather and when giving milk.";
function libPrompt(q, list, query) {
  var out = ["LIBRARY: passages from the offline encyclopedia (searched for: " + query + ")", ""];
  list.forEach(function (s) { out.push("[" + s.n + "] " + s.title); out.push(s.text); out.push(""); });
  out.push("Answer the QUESTION using only these passages. Reply with:", "ANSWER: <short answer, with [n] after each fact>", "QUOTE [n]: <one sentence copied exactly from passage n>",
    "If the passages do not answer it, reply exactly: ANSWER: Not in my library.", "", "QUESTION: " + q);
  return out.join("\n");
}
var SETUPS = {
  none: function () {},
  // review 1: Lantern.assistLookup answers a LOOKUP with one passage about sheep and goats
  sheepLookup: function (X) { X.L.assistLookup = function (q, w) { return Promise.resolve({ query: w || q, sources: [{ n: 1, title: "Sheep", text: "A sheep eats about 2.5 kg of hay a day; a goat about 1.5 kg." }], prompt: "Passages:\n[1] Sheep: A sheep eats about 2.5 kg of hay a day; a goat about 1.5 kg.\nAnswer with them." }); }; },
  // review 2's stand-ins (its replay.js)
  lookup: function (X) { X.L.assistLookup = function (q, words) { var s = [src(1, "Goat", GOAT)]; return Promise.resolve({ sources: s, query: words || "goats water", prompt: libPrompt(q, s, words || "goats water"), more: [] }); }; },
  lookupNumberless: function (X) { X.L.assistLookup = function (q, words) { var s = [src(1, "Goat", "Goats are hardy animals that need clean water every day.")]; return Promise.resolve({ sources: s, query: words, prompt: libPrompt(q, s, words), more: [] }); }; },
  doc: function (X) { X.L.textReader.attached = { id: "d1", title: "Pump manual", kind: "text", per: 10, pages: [{ n: 1, text: PUMP, conf: 1, own: true, done: true }] }; },
  ctxStub: function (X) { X.L.chatContext.unshift({ id: "stub", provide: function (q) { var s = [src(1, "Notes", "Our well pump is 750 W and runs about 3 hours a day.")];
    return { sources: s, label: "notes.txt", how: "document", prompt: "DOCUMENT: passages from \u201cnotes.txt\u201d\n\n[1] Notes\n" + s[0].text + "\n\nQUESTION: " + q }; } }); },
  ctxStubNoNumber: function (X) { X.L.chatContext.unshift({ id: "stub2", provide: function (q) { var s = [src(1, "Notes", "Our well pump runs every morning.")];
    return { sources: s, label: "notes.txt", how: "document", prompt: "From the person's notes: Our well pump runs every morning." }; } }); },
  readFirst: function (X) { X.L.CHAT._.libReady = function () { return true; }; X.L.library = X.L.library || {}; X.L.library.wantsDetail = function () { return true; };
    X.L.chatReadFirst = function (q) { var s = [src(1, "Lead-acid battery", "A car battery stores energy chemically."), src(2, "Refrigerator", "A refrigerator moves heat out of a box.")];
      return Promise.resolve({ sources: s, query: "battery fridge", book: "stand-in", prompt: libPrompt(q, s, "battery fridge") }); }; },
  pdfDoor: function (X) { X.D.stand("pdf", B.pdf({ name: "Pump manual.pdf", pages: ["The pump draws 40 watts at 12 volts. Run it for no more than 6 hours."] })); },
  sheetDoor: function (X) { X.D.stand("sheet", B.sheet({ title: "Shop", rows: [["Item", "Qty", "Price"], ["Bread", 2, 3], ["Milk", 4, 1.5]] })); },
  pictures: function (X) { X.L.chatPictures = [{ take: function () { return Promise.resolve([{ url: "data:image/png;base64,iVBORw0KGgo=", name: "meter.png" }]); } }]; },
  picturesBracket: function (X) { X.L.chatPictures = [{ take: function () { return Promise.resolve([{ url: "data:image/png;base64,iVBORw0KGgo=", name: "photo[1].png" }]); } }]; }
};

// ---- running a q1 case ---------------------------------------------------------------------------------------------------
function textOf(c) { return typeof c === "string" ? c : Array.isArray(c) ? c.map(function (x) { return x && x.type === "text" ? x.text : "[" + (x && x.type) + "]"; }).join("") : String(c); }
function sha1(s) { return crypto.createHash("sha1").update(String(s)).digest("hex"); }
function isQuestioning(t) { return /^(Lantern questioned that: |Lantern asks: the formula uses )/.test(t); }
// a request with the questioning message put aside (the one thing allowed to change), as a hash
function callSha(ms, back) { return sha1(JSON.stringify(ms.map(function (m) { var t = textOf(m.content); if (back) t = voiceBack(t); return [m.role, m.role === "user" && isQuestioning(t) ? "<Q>" : back ? back(t) : t]; }))); }
// (1.24.57, order p1, the model lab's L2) The full formula prompt for a question with fewer than two numbers has its NEED example
// pair (Q: How long will it take to fill my water tank? / NEED: ...) right after the FUNCTIONS block, after one added blank line,
// where 1.24.55 had it among the examples (before the Mona Lisa pair, or before the blank line and FUNCTIONS). A request that
// differs from 1.24.55's ONLY by that move is kept: callsBack is the hash of each request with the pair put back where it stood,
// and it must then be 1.24.55's byte for byte (a request that differs in any other way, or in anything else of that prompt, fails).
var TANK_PAIR = "Q: How long will it take to fill my water tank?\nNEED: How many litres does the tank hold, and how many litres a minute flow in?";
function pairBack(s) {
  var f = s.indexOf("\nFUNCTIONS\n"), at, out, ml, fn, ins;
  if (f < 0) return s;
  at = s.indexOf("\n\n" + TANK_PAIR + "\n", f);
  if (at < 0) return s;
  out = s.slice(0, at) + s.slice(at + 2 + TANK_PAIR.length);
  ml = out.indexOf("\nQ: Who painted the Mona Lisa?\nLOOKUP: Mona Lisa painter\n"); fn = out.indexOf("\n\nFUNCTIONS\n");
  ins = ml >= 0 && ml < fn ? ml : fn;
  return out.slice(0, ins) + "\n" + TANK_PAIR + out.slice(ins);
}
// (1.24.67) The Voice tile and its help page joined the page's lists: the full prompt's line of tiles ends on Voice and counts one
// help guide more, and LANTERN CATALOG counts 49 tiles and 44 help guides (48 and 43) and lists Voice. A message that differs from
// 1.24.55's ONLY by those words is kept: they are taken back, and it must then be 1.24.55's byte for byte.
// (1.24.70) The Tile Maker the same: it ends the line of tiles, counts one tile and one help guide more (356, 50, 45), and adds its
// line, its MAKE TILE line and one chat command (32 for 31) to the catalog. Both are taken back here.
function voiceBack(s) {
  return String(s).split(", Text Reader, Voice, Tile Maker.").join(", Text Reader.").split("356 lessons and help guides").join("354 lessons and help guides")
    .split("50 tiles, 311 lessons, 45 help guides").join("48 tiles, 311 lessons, 43 help guides")
    .split("\n- Tile Maker -- Make a small tile of your own and try it in a closed frame").join("").split("\n- MAKE TILE: <title> ... END -- make a small tile of the person's own (opens in Tile Maker)").join("").split(", 32 chat commands)").join(", 31 chat commands)")
    .split("\n- Voice -- Speech for videos, games and reading aloud, and an ear that listens offline").join("");
}
var LONG = 600;
// a message as kept in a fixture: whole when it questions a formula or is short, else its length, hash and start
function keep(t) { return isQuestioning(t) || t.length <= LONG ? t : { chars: t.length, sha1: sha1(t), head: t.slice(0, 120) }; }
function sameMsg(k, t) { return typeof k === "string" ? k === t : !!k && k.chars === t.length && k.sha1 === sha1(t); }
function setupOf(X, c) { (c.setupIds || ["none"]).forEach(function (s) { SETUPS[s](X); }); }
async function runSolve(file, c) {
  var X = await B.boot(file), A = X.L.assist, asked = [], calls = [], callsBack = [], i = 0, res = null, err = null;
  setupOf(X, c);
  try {
    res = await A.solve(c.q, Object.assign({ call: function (msgs) { calls.push(callSha(msgs)); callsBack.push(callSha(msgs, pairBack)); asked.push(textOf(msgs[msgs.length - 1].content)); return Promise.resolve(c.replies[Math.min(i++, c.replies.length - 1)]); } }, c.opts || {}));
  } catch (e) { err = String(e && e.message || e); }
  var r = res ? JSON.parse(JSON.stringify({ kind: res.kind, rejected: res.rejected, flags: res.flags, fixed: res.fixed, rounds: res.rounds, text: res.text, value: res.run ? res.run.value : null, sources: !!res.sources })) : null;
  return { sent: asked.slice(1), calls: calls, callsBack: callsBack, end: r, err: err, errs: X.errs };
}
async function runChat(file, c) {
  var X = await B.boot(file), C = X.L.CHAT, recs = [], err = null, t, from = 0;
  setupOf(X, c);
  var msgs = c.rawHistory ? JSON.parse(JSON.stringify(c.rawHistory)) : [];
  var turns = (c.history || []).concat([{ q: c.q, replies: c.replies }]);
  for (t = 0; t < turns.length; t++) {
    X.replies.length = 0; turns[t].replies.forEach(function (r) { X.replies.push(r); });
    from = X.calls.length;
    try { recs.push(await C.turn(msgs, turns[t].q, {}, {})); } catch (e) { err = String(e && e.message || e); recs.push({}); }
  }
  var calls = X.calls.slice(from).filter(function (b) { return b && b.messages; });
  var rec = recs[recs.length - 1] || {};
  return { sent: calls.slice(1).map(function (b) { return textOf(b.messages[b.messages.length - 1].content); }), calls: calls.map(function (b) { return callSha(b.messages); }), callsBack: calls.map(function (b) { return callSha(b.messages, pairBack); }),
    end: JSON.parse(JSON.stringify({ notes: rec.notes || [], final: rec.final === undefined ? null : rec.final, rounds: rec.rounds === undefined ? null : rec.rounds, stillDoubt: rec.stillDoubt || null })), err: err, errs: X.errs };
}
function hookArgs(c) {
  /* jshint evil: true */
  return { d: c.doubtsJs !== undefined ? eval("(" + c.doubtsJs + ")") : c.doubts, o: c.optsJs !== undefined ? eval("(" + c.optsJs + ")") : c.opts };
}
// what the final specification requires of the hook, from the inputs alone
function hookExpect(c) {
  var a = hookArgs(c);
  try {
    if (a.o && a.o.sources) return null;
    if (Object.prototype.toString.call(a.d) !== "[object Array]") return null;
    return wordingB(Array.prototype.slice.call(a.d), NEED);
  } catch (e) { return null; }
}
function runHook(X, c) {
  var a = hookArgs(c), say = X.L.aiQuestionSay, before, out;
  try { before = JSON.stringify(a.d); } catch (e) { before = "(unreadable)"; }
  if (typeof say !== "function") return { out: "(no Lantern.aiQuestionSay)", threw: null, changed: false };
  try { out = say(a.d, a.o); } catch (e) { return { out: null, threw: String(e && e.message || e), changed: false }; }
  var after; try { after = JSON.stringify(a.d); } catch (e) { after = "(unreadable)"; }
  return { out: out, threw: null, changed: before !== after };
}

// ---- running a v1 case ---------------------------------------------------------------------------------------------------
var REFUSE = "has no clip right before it to blend from";
var LIST_RE = /^\u201c[^\n]*?\u201d(?: \(the lines after it were not tried\))?: (.+?) has no clip right before it to blend from(?:: dissolve names the clip that is blended into, from the clip before it \(the clips that have one: ([^()]+)\); the line is: dissolve <clip> <seconds>)?( \(the lines after it were not tried\))?$/;
function v1Builder(X) {
  var L = X.L;
  return function (c, lines, raw) {
    var fm = B.film(L, c.film), back, m, sent = null;
    if (c.ntsc) fm.seq.rate = { num: 24000, den: 1001 };   // review 2 stood 23.976 films at 24000/1001
    back = X.D.stand("video", fm);
    var text = raw !== undefined && raw !== null ? raw : "MAKE VIDEO EDIT: " + (c.film.name || "Film") + "\n" + lines.join("\n") + "\nEND";
    try { m = L.aiAct.build(text, c.q); if (m && !m.ok && m.problems && m.problems.length && c.kind === "sent") { try { sent = L.aiAct.fixText(m, c.q); } catch (e1) { sent = "fixText threw " + e1.message; } } }
    catch (e) { m = { ok: false, problems: ["threw " + e.message] }; } finally { back(); }
    var plan = null; if (m && m.plan) { try { plan = sha1(JSON.stringify(m.plan)); } catch (e2) { plan = "(unreadable)"; } }
    return { ok: !!(m && m.ok), problems: ((m && m.problems) || []).map(String), plan: plan, sent: sent };
  };
}
// the refusal as the final specification has it, or the reason it is not
function formFault(p) {
  var m = LIST_RE.exec(p);
  if (!m) return "not one of the two forms";
  // "(the lines after it were not tried)" goes before a message that ends on a line's form (AI_DOOR_ACT, round 2), after one that does not
  if (m[3] !== undefined && (m[2] !== undefined || /^\u201c[^\n]*?\u201d \(the lines after it were not tried\): /.test(p))) return "says (the lines after it were not tried) twice or after the line";
  if (/fade in/i.test(p)) return "says fade in";
  if (/the line is: dissolve \d/.test(p)) return "hands a line with a clip number";
  if (m[2] !== undefined) { var l = m[2].split(", "), u = l.filter(function (x, i) { return l.indexOf(x) === i; }); if (u.length !== l.length) return "the list names a clip twice: " + m[2]; }
  return null;
}

// ---- the replay ------------------------------------------------------------------------------------------------------------
function load(name) { return JSON.parse(fs.readFileSync(path.join(FXD, name), "utf8")); }
var Q1 = ["review_question_say_1256.json", "review2_question_say_1256.json"];
var V1 = ["review_dissolve_say_1256.json", "review2_dissolve_say_1256.json", "review3_dissolve_say_1256.json"];
function cut(s) { s = String(s); return s.length > 600 ? s.slice(0, 597) + "..." : s; }

async function main(file) {
  var fails = 0, t0 = Date.now(), notReplayed = [], keptPair = 0;
  function fail(fx, id, why) { fails++; console.log(cut("FAIL " + fx + " " + id + " " + why)); }
  var X = await B.boot(file);
  if (X.errs.length) fail("boot", "-", "page errors: " + X.errs.join(" | "));
  for (var f = 0; f < Q1.length; f++) {
    var J = load(Q1[f]), n = 0, bad0 = fails;
    for (var i = 0; i < J.cases.length; i++) {
      var c = J.cases[i];
      if (c.notReplayed) { notReplayed.push(Q1[f] + " " + c.id + ": " + c.notReplayed); continue; }
      n++;
      if (c.kind === "hook") {
        var h = runHook(X, c), want = c.expect;
        if (h.threw) fail(Q1[f], c.id, "threw: " + h.threw);
        else if (h.changed) fail(Q1[f], c.id, "changed the doubts it was given");
        else if (h.out !== null && typeof h.out !== "string") fail(Q1[f], c.id, "returned " + typeof h.out);
        else if (h.out !== want) fail(Q1[f], c.id, "gave " + JSON.stringify(h.out) + " expected " + JSON.stringify(want));
        else if (want !== hookExpect(c)) fail(Q1[f], c.id, "the fixture's expect is not the specification's: " + JSON.stringify(hookExpect(c)));
        continue;
      }
      var g = c.kind === "solve" ? await runSolve(file, c) : await runChat(file, c), why = [];
      if (g.err || g.errs.length) why.push("threw or page errors: " + (g.err || g.errs.join(" | ")));
      if (g.sent.length !== c.old_sent.length) why.push("sent " + g.sent.length + " messages, 1.24.55 sent " + c.old_sent.length + ": " + JSON.stringify(g.sent));
      for (var k = 0; k < Math.min(g.sent.length, c.old_sent.length); k++) {
        var e = c.expect[k];
        if (e === "old" ? !sameMsg(c.old_sent[k], g.sent[k]) && !sameMsg(c.old_sent[k], voiceBack(g.sent[k])) : g.sent[k] !== e) why.push("message " + (k + 1) + " sent " + JSON.stringify(g.sent[k]) + " expected " + (e === "old" ? "1.24.55's " + JSON.stringify(c.old_sent[k]) : JSON.stringify(e)));
      }
      if (c.old_calls && JSON.stringify(g.calls) !== JSON.stringify(c.old_calls)) {
        if (JSON.stringify(g.callsBack) === JSON.stringify(c.old_calls)) keptPair++;   // (1.24.57, p1) the NEED pair's place, or (1.24.67) the Voice tile's words
        else why.push("a request other than the questioning message differs from 1.24.55's");
      }
      if (c.old_end && JSON.stringify(g.end) !== JSON.stringify(c.old_end)) why.push("the result differs from 1.24.55's: " + JSON.stringify(g.end) + " vs " + JSON.stringify(c.old_end));
      if (why.length) fail(Q1[f], c.id, why.join("; "));
    }
    console.log(Q1[f] + ": " + n + " replayed, " + (J.cases.length - n) + " kept but not replayed, " + (fails - bad0) + " failed");
  }
  var build = v1Builder(X);
  for (f = 0; f < V1.length; f++) {
    var V = load(V1[f]), bad1 = fails, nh = 0;
    for (i = 0; i < V.cases.length; i++) {
      c = V.cases[i];
      if (typeof c.film === "number") c.film = V.films[c.film];
      var r = build(c, c.lines, c.raw), w = [], E = c.expect;
      r.problems.forEach(function (p) { if (p.indexOf(REFUSE) >= 0) { var ff = formFault(p); if (ff) w.push("refusal " + ff + ": " + JSON.stringify(p)); } });
      if (r.ok !== E.ok) w.push("ok " + r.ok + ", expected " + E.ok);
      if (JSON.stringify(r.problems) !== JSON.stringify(E.problems)) w.push("problems " + JSON.stringify(r.problems) + " expected " + JSON.stringify(E.problems));
      if (r.plan !== (E.plan === undefined ? null : E.plan)) w.push("the plan differs from 1.24.55's");
      if (c.kind === "sent") {
        if (!E.refusal && r.sent !== E.sent) w.push("message sent differs from 1.24.55's: " + JSON.stringify(r.sent));
        if (E.refusal && (r.sent === null || r.problems.some(function (p) { return r.sent.indexOf(p) < 0; }))) w.push("the message sent does not carry the problems: " + JSON.stringify(r.sent));
        if (r.sent && /the line is: dissolve \d/.test(r.sent)) w.push("the message sent hands a dissolve line: " + JSON.stringify(r.sent));
      }
      if (c.handed) {
        nh++;
        var hr = build(c, c.handed.lines, c.handed.raw);
        if (!hr.ok || hr.problems.length) w.push("the line handed in an earlier round (" + c.handed.line + "), put in the block, is no longer carried out: " + JSON.stringify(hr.problems));
      }
      if (w.length) fail(V1[f], c.id, w.join("; "));
    }
    console.log(V1[f] + ": " + V.cases.length + " replayed (" + nh + " with a handed line built again), " + (fails - bad1) + " failed");
  }
  if (notReplayed.length) { console.log(notReplayed.length + " cases kept but not replayed:"); notReplayed.forEach(function (x) { console.log("  " + x); }); }
  console.log(keptPair + " cases differ from 1.24.55's only by the NEED pair's place (1.24.57, p1) or the Voice (1.24.67) and Tile Maker (1.24.70) tiles' words, kept");
  if (!keptPair && /^1\.24\.(5[7-9]|[6-9]\d)$/.test(String(X.L.version))) { fails++; console.log("FAIL the allowance for the NEED pair's place kept nothing: take it out"); }
  console.log("time " + Math.round((Date.now() - t0) / 1000) + " s");
  console.log(fails ? "REVIEW 1.24.56 CHECKS FAILED" : "ALL REVIEW 1.24.56 CHECKS PASS");
  return fails;
}

module.exports = { runSolve: runSolve, runChat: runChat, runHook: runHook, hookExpect: hookExpect, bForOld: bForOld, wordingB: wordingB, keep: keep,
  v1Builder: v1Builder, formFault: formFault, REFUSE: REFUSE, SETUPS: SETUPS, boot: B.boot };
if (require.main === module) {
  main(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html")).then(function (n) { process.exit(n ? 1 : 0); })
    .catch(function (e) { console.log("FAIL threw " + (e && e.stack || e)); console.log("REVIEW 1.24.56 CHECKS FAILED"); process.exit(1); });
}
