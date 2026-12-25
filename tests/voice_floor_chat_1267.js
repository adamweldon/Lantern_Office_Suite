// voice_floor_chat_1267.js -- order c1 (1.24.67, the floor): what Read aloud says of a reply in Chat is what the page shows of it,
// line by line and in order, or a fixed sentence at its place. Ruling C, agent/orders/2026-12-24-voice-floor/RULING.md; the lines,
// the reasons and the sentences: PLAN-C.md beside it, parts 1 to 3, as cut by the second ruling (C2, 1 to 3). The third review's 241 replies, then replies of this file's own.
// This file reads the page by itself (lines(), told()): it uses nothing of VOICE_REPLY's. The rows marked "all" need order m1 too.
// The whole page in jsdom with a stand-in model; no loudspeaker. Usage: node tests/voice_floor_chat_1267.js [inner source] [own|all]
"use strict";
var fs = require("fs"), path = require("path"), M = require("./review3_voice_lib.js"), K = M.K, wait = K.wait;
var IN = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review3_1267_voice_chat", "replies.json"), "utf8"));
var SAY = {
  WORK: "Some lines here are Lantern\u2019s working: see the screen.", ANSWER: "The answer follows.", GAP: "A number is missing in a line here: see the screen.",
  SENT: "An earlier reply that Lantern sent back is here: see the screen.", SAME: "The same reply is here again.",
  BOX: "More is shown here: see the screen.", NONE: "Nothing of this reply can be read aloud: see the screen." };
var FIXED = {}; Object.keys(SAY).forEach(function (k) { FIXED[SAY[k]] = k; });
function flat(t) { return String(t).replace(/\s+/g, " ").trim(); }
function cls(n, c) { return (" " + (n.getAttribute && n.getAttribute("class") || "") + " ").indexOf(" " + c + " ") >= 0; }
function isBubble(n) { return n.style && n.style.maxWidth === "92%"; }
function isMono(n) { return !!(n.style && /mono/.test(n.style.fontFamily || "")); }
function isTool(n) { return isBubble(n) && n.firstChild && isMono(n.firstChild); }
function isReply(n) { return isBubble(n) && !isTool(n); }
// the person's own bubble; jsdom loses the margin and keeps the attribute
function theirs(n) { return !!n.style && (n.style.marginLeft === "auto" || /margin-left:\s*auto/.test(n.getAttribute("style") || "")); }
// only an empty line is no line: a line of signs alone (---, ..., +++) is a line as it stands (third ruling, point 5)
function drawn(t) { return !/\S/.test(t); }
var MARK = /\{\s*(?:result|ans)\d*\s*\}/i, BLOCKTAG = /^(?:P|DIV|LI|UL|OL|TR|H\d|BR|SECTION|ARTICLE|BLOCKQUOTE|DL|DT|DD|HR)$/;
// C2, 3: a block is Lantern's working only when the page shows the thing made: the box after the reply whose first line is "Lantern made <what>: <name>"
function plain(t) { return String(t).replace(/[*\x60#\s]+/g, ""); }
function made(L, l, boxes) {
  var m = /^\s*MAKE +([A-Z][A-Z ]{0,20}?) *\** *:(.*)$/.exec(l), names = m ? (L.aiActions || []).filter(function (a) { return (a.kinds || [a.kind]).indexOf(m[1].trim()) >= 0; }).map(function (a) { return a.title + (plain(m[2]) ? ": " + m[2] : ""); }) : [];
  function box(how) { return names.some(function (x) { return boxes.some(function (b) { b = plain(b); x = plain(x); return b === plain(how) + x || b.indexOf(plain(how) + x + "\u2014") === 0; }); }); }
  return box("Lantern made ") && !box("Lantern could not make ");
}
// where Lantern itself ends a block (AI_ACTIONS): END, however written, an ANSWER line, another MAKE line of any kind
function stops(l) { return /^[\s*]*(?:END\b|ANSWER\s*:|MAKE\s+[A-Z][A-Z ]{1,20}?\s*:)/i.test(l); }

// ---- what the page shows, as [{t: a line, why: "" (it must be read) or the sentence that stands for it, on: it follows the line before
// it in the same block with no empty line or rule between}]
function boxLines(n, out) {
  var buf = "", sources = cls(n, "la-sources");
  function flush() { var on = false; buf.split("\n").forEach(function (l) { l = flat(l); if (!drawn(l)) out.push({ t: l, why: "", on: on }); on = !drawn(l); }); buf = ""; }
  function more() { flush(); out.push({ t: "(shown, no line)", why: "BOX" }); }
  function go(x) {
    if (x.nodeType === 3) { buf += x.textContent; return; }
    if (x.nodeType !== 1 || /^(?:BUTTON|INPUT|SELECT|TEXTAREA|STYLE|SCRIPT)$/.test(x.tagName) || (x.style && x.style.display === "none")) return;
    if (/^(?:TABLE|PRE|CANVAS|DETAILS|VIDEO|AUDIO|IMG|svg)$/i.test(x.tagName) || cls(x, "suite-chips") || cls(x, "la-song") || isMono(x)) { if (/svg|canvas|img|video|audio/i.test(x.tagName) || /\S/.test(x.textContent)) more(); return; }
    var b = BLOCKTAG.test(x.tagName); if (b) flush(); [].forEach.call(x.childNodes, go); if (b) flush();
  }
  if (!sources) { go(n); flush(); return; }
  [].forEach.call(n.children, function (row, i) { if (!i) { go(row); flush(); return; } more(); [].forEach.call(row.querySelectorAll(".danger"), function (d) { go(d); flush(); }); });
}
function replyLines(L, ns, k, out) {
  var div = ns[k].firstChild, ls = div.textContent.split("\n"), sums = "", ans = "", j, i, why = [], first = -1, boxes = [], first1 = false;
  for (j = k + 1; j < ns.length && !isReply(ns[j]); j++) { if (isTool(ns[j])) sums += ns[j].textContent + "\n"; if (cls(ns[j], "physresult") && !ans) ans = ns[j].textContent; if (/^The corrected block could not be made either/.test(ns[j].textContent)) first1 = true; if (cls(ns[j], "la-make") && !first1) boxes.push(ns[j].firstChild.textContent); }
  function bare(t) { return String(t).replace(/[*\x60#\s]+/g, ""); }
  function worked(l) { var w = false, a = sums.split("\n"), q; for (q = 0; q < a.length - 1; q++) if (bare(a[q]) === bare(l) && /^ {2}-> (?!error: )/.test(a[q + 1])) w = true; return w; }
  function filled(l) { var x = /^\s*ANSWER:\s*(.*)$/.exec(l), parts, at = 0, t = bare(ans); if (!x || !t || !x[1]) return false; if (!/\{[^{}]*\}/.test(x[1])) return bare(x[1]) === t; parts = x[1].split(/\{[^{}]*\}/).map(bare); return parts.every(function (p, q) { var z = t.indexOf(p, at); if (z < 0 || (!q && z)) return false; at = z + p.length; return true; }) && (!parts[parts.length - 1] || t.slice(-parts[parts.length - 1].length) === parts[parts.length - 1]); }
  for (i = 0; i < ls.length; i++) if (made(L, ls[i], boxes)) { for (j = i + 1; j < ls.length && !stops(ls[j]); j++) { /* on */ } if (j < ls.length && /^\s*END\s*$/.test(ls[j])) { for (; i < j; i++) why[i] = "WORK"; why[j] = "WORK"; } }
  ls.forEach(function (l, q) { if (first < 0 && /^\s*ANSWER:/.test(l)) first = q; if (drawn(l)) return; out.push({ t: flat(l), on: q > 0 && !drawn(ls[q - 1]), why: why[q] || (/^\s*=/.test(l) && worked(l) ? "WORK" : q === first && filled(l) ? "ANSWER" : MARK.test(l) ? "GAP" : "") }); });
}
// C2, 2: a ? of the answer is a number missing only where it stands in the very place of a mark of the reply's ANSWER line
function missing(line, answer) {
  var a = plain(answer), marks = line.replace(/^\s*ANSWER:\s*/, "").split(/(\{[^{}]*\})/), esc = function (t) { return plain(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
  return a.indexOf("?") >= 0 && marks.some(function (x, i) { return MARK.test(x) && new RegExp("^" + marks.map(function (y, k) { return k === i ? "\\?" : k % 2 ? "[\\s\\S]*?" : esc(y); }).join("") + "$").test(a); });
}
// log: the conversation; from: the person's bubble. Up to the next one of theirs
function shown(L, log, from) {
  var ns = [], n = from.nextSibling, out = [], k, j, sent, before = null, line = "";
  for (; n; n = n.nextSibling) { if (n.nodeType !== 1) continue; if (theirs(n)) break; if (!/(?:^| )vc-/.test(n.getAttribute("class") || "")) ns.push(n); }
  for (k = 0; k < ns.length; k++) {
    n = ns[k];
    if (isTool(n)) { out.push({ t: flat(n.textContent), why: "WORK" }); continue; }
    if (isReply(n)) {
      sent = false; for (j = k + 1; j < ns.length && !isReply(ns[j]); j++) if (ns[j].tagName === "P" && cls(ns[j], "muted") && /^Lantern [\s\S]*again\u2026$/.test(ns[j].textContent.trim())) sent = true;
      line = (/^\s*ANSWER:.*$/m.exec(n.firstChild.textContent) || [""])[0];
      if (sent) { out.push({ t: flat(n.textContent), why: "SENT" }); before = null; continue; }
      if (before !== null && before === n.textContent) { out.push({ t: flat(n.textContent), why: "SAME" }); continue; }
      before = n.textContent; replyLines(L, ns, k, out); continue;
    }
    if (cls(n, "physresult")) { out.push({ t: flat(n.textContent), why: MARK.test(n.textContent) || missing(line, n.textContent) ? "GAP" : "" }); continue; }
    if (n.tagName === "P" && cls(n, "muted") && /\u2026$/.test(n.textContent.trim()) && !/^\s*\u26a0/.test(n.textContent)) { out.push({ t: flat(n.textContent), why: "WORK" }); continue; }
    boxLines(n, out);
  }
  // VOICE_CHAT: of a reply with no word at all, signs only, it says that nothing can be read
  return out.some(function (x) { return x.why || /[^\s!-\/:-@\x5b-\x60\x7b-~\u2000-\u206f]/.test(x.t); }) ? out : [];
}
// what must be handed over: each line whole, and for each run of lines not read their sentences, each once, in order
function wanted(lines) {
  var out = [], run = [], text = "";
  lines.forEach(function (x) { if (!x.why) { text += (!out.length ? "" : x.on && !run.length ? "\n" : "\n\n") + x.t; out.push(x.t); run = []; } else if (run.indexOf(x.why) < 0) { run.push(x.why); text += (out.length ? "\n\n" : "") + SAY[x.why]; out.push(SAY[x.why]); } });
  out = out.length ? out : [SAY.NONE]; out.text = text || SAY.NONE; return out;
}
// the floor itself, whatever the reasons: a -> [what was not on the page at that place], [what was passed over and not said]
function floor(items, lines) {
  var ghost = [], quiet = [], j = 0, open = false, i, k, memo = {};
  function ok(i, j, told, had) { // items from i, lines from j; told: a fixed sentence stands since the last line read; had: a line was left out for it
    var key = [i, j, told, had].join(); if (key in memo) return memo[key]; memo[key] = false; var r = false;
    if (i === items.length) r = (j === lines.length || told) && (!told || had || j < lines.length);
    else if (FIXED[items[i]] !== undefined) r = ok(i + 1, j, true, had) || (j < lines.length && told && ok(i, j + 1, true, true));
    else { if (j < lines.length && lines[j].t === items[i] && (!told || had)) r = ok(i + 1, j + 1, false, false); if (!r && j < lines.length && told) r = ok(i, j + 1, true, true); }
    return (memo[key] = r);
  }
  if (ok(0, 0, false, false)) return "";
  for (i = 0; i < items.length; i++) { if (FIXED[items[i]] !== undefined) { open = true; continue; } for (k = j; k < lines.length && lines[k].t !== items[i]; k++) { /* on */ } if (k === lines.length) { ghost.push(items[i]); continue; } if (!open) lines.slice(j, k).forEach(function (x) { quiet.push(x.t); }); j = k + 1; open = false; }
  if (!open) lines.slice(j).forEach(function (x) { quiet.push(x.t); });
  return (ghost.length ? "NOT ON THE PAGE THERE: " + ghost.slice(0, 3).join(" / ") + "  " : "") + (quiet.length ? "PASSED OVER, NOT SAID: " + quiet.slice(0, 3).join(" / ") : "") || "a fixed sentence with nothing left out, or in the wrong place";
}
K.run("FLOOR CHAT", async function () {
  var s = await M.page(null, { mute: true }), L = s.w.Lantern, i, r, x, sum = { ghost: 0, quiet: 0, button: 0, order: 0 };
  async function ask(q, a) {
    var log = s.log(), had = log.children.length, me; await s.ask(q, a); me = log.children[had]; for (var n = me; n && n.style.marginLeft !== "auto"; n = n.nextSibling) me = n.nextSibling; return me || log.children[had];
  }
  function hear(me) { // the button of this reply, pressed
    var b = me.nextSibling, words = null; while (b && !cls(b, "vc-read") && b.style.marginLeft !== "auto") b = b.nextSibling; if (b && !cls(b, "vc-read")) b = null;
    s.says.length = 0; if (b) { b.click(); words = s.says.join("\n\n"); } else try { words = L.voiceReply.text({ final: "", value: null }, null); } catch (e) { words = ""; }
    return { button: !!b, items: String(words || "").split(/\n+/).map(flat).filter(Boolean), text: String(words || "").replace(/[^\S\n]+/g, " ").replace(/ ?\n ?/g, "\n") };
  }
  function judge(name, me) {
    var lines = shown(L, s.log(), me), h = hear(me), empty = !lines.length, bad = empty ? h.items.join() === SAY.NONE ? "" : "nothing is on the page and it does not say so: " + h.items.join(" / ").slice(0, 80) : floor(h.items, lines), want = wanted(lines), at = 0;
    self(name, lines);
    if (!h.button) sum.button++; if (/NOT ON/.test(bad)) sum.ghost++; if (/PASSED/.test(bad)) sum.quiet++;
    K.check(empty ? "all" : "own", "a button: " + name, h.button, "none");
    K.check(empty ? "all" : "own", "nothing said that is not there, nothing passed over in silence: " + name, !bad, bad);
    while (at < want.length && h.items[at] === want[at]) at++;
    if (at < want.length || h.items.length > want.length) sum.order++;
    K.check(empty ? "all" : "own", "  each line read, or its own sentence, as PLAN-C says: " + name, at === want.length && h.items.length === want.length, "at " + (at + 1) + " wanted \u201c" + want[at] + "\u201d, heard \u201c" + h.items[at] + "\u201d");
    if (at === want.length && h.items.length === want.length) K.check(empty ? "all" : "own", "  one new line inside a block, an empty line elsewhere and round each fixed sentence: " + name, h.text === want.text, JSON.stringify([want.text, h.text]).slice(0, 300));
    return h.items;
  }
  // this test tried on itself: what the plan wants of a reply passes the floor; with one line of it gone, or one more in it, it does not
  var selfBad = [], tries = 0;
  function self(name, lines) {
    var w = wanted(lines), k; if (floor(lines.length ? w : [], lines)) selfBad.push(name + ": the plan's own words"); if (process.env.WANTED) fs.appendFileSync(process.env.WANTED, "#### " + name + "\n" + w.join("\n") + "\n");
    for (k = 0; k < w.length && lines.length; k++) if (FIXED[w[k]] === undefined && !(k && FIXED[w[k - 1]]) && !FIXED[w[k + 1]]) { tries++; if (!floor(w.slice(0, k).concat(w.slice(k + 1)), lines)) selfBad.push(name + ": without \u201c" + w[k] + "\u201d"); }
    tries++; if (!floor(w.concat("A line of nobody's."), lines)) selfBad.push(name + ": with a line more");
  }
  // ---- 1. the third review's replies
  for (i = 0; i < IN.length; i++) { r = IN[i]; if (!r.follows) await s.fresh(); if (r.open) M.open(s.w, r.open); judge(r.id, await ask(r.q, r.a)); }
  console.log("of " + IN.length + " replies: " + sum.button + " with no button, " + sum.ghost + " where something is said that is not on the page there, " + sum.quiet + " with a line passed over in silence, " + sum.order + " not as PLAN-C says");
  // ---- 2. the findings, by name: the sentence that must be heard, the one that must not
  async function row(name, q, a, must, never) { await s.fresh(); var t = judge(name, await ask(q, a)); [].concat(must || []).forEach(function (m) { K.check("own", "  heard, " + name + ": " + m, t.indexOf(m) >= 0, t.join(" / ")); }); if (never) K.check("own", "  never, " + name + ": " + never, !never.test(t.join("\n")), t.join(" / ")); return t; }
  await row("1. = and no sum", "how much", "The spoon holds this much:\n=5 mL\nLevel it off.", ["=5 mL", "Level it off."]);
  await row("1. words on the sum's line", "how much", "=200/40 mL, given slowly by mouth.\nKeep the child sitting up.", ["=200/40 mL, given slowly by mouth."]);
  await row("2. two marks after two sums", "18 kg at 10 mg per kg, 20 mg in each mL", "=18*10\n=ANS/20\nThe dose is {result} mg.\nThe amount is {result} mL.\nANSWER: Give {result} mL.", [SAY.WORK, SAY.GAP, SAY.ANSWER, "Give 9 mL."], /dose is|amount is/);
  await row("3. a warning before LOOKUP", "what do i do for poisoning", ["Do not make the child vomit.\nLOOKUP: poisoning", "ANSWER: Not in my library."], ["Do not make the child vomit.", "Not in my library."]);
  await row("3. a reply sent back is told", "how many mg for 14 kg at 15 mg per kg", ["Never give it on an empty stomach.\n=14*20\nANSWER: {result} mg.", "=14*15\nANSWER: {result} mg."], [SAY.SENT, "210 mg."], /280/);
  await row("4. a line between END and END", "make a table of syrup", "MAKE TABLE: Syrup\nWeight | Amount\n6 kg | 3 mL\nEND\nNever more than 4 doses a day\nEND", [SAY.WORK, "Never more than 4 doses a day"], /MAKE TABLE/);
  await row("4. a warning in bold there", "make a table of syrup", "MAKE TABLE: Syrup\nWeight | Amount\n6 kg | 3 mL\nEND\n**Not for babies**\nEND", ["Not for babies"]);
  await row("5. NEED in bold", "how much syrup", "**NEED**: the child\u2019s weight in kg", ["NEED: the child\u2019s weight in kg"]);
  await row("5. SOURCE in bold", "is it safe", "It said one thing.\n**SOURCE:** the label, which says keep away from flame.", ["SOURCE: the label, which says keep away from flame."]);
  await row("10. a number no sentence says", "3 a day for 7 days", "=3*7\nTake 3 each day with food.\nANSWER: That is the whole course.", [SAY.WORK, "Take 3 each day with food.", "That is the whole course."]);
  await row("11. more in the braces", "200 mg at 40 mg per mL", "=200/40\nGive {result mL} by mouth.\nANSWER: Give {result} mL.", ["Give {result mL} by mouth.", "Give 5 mL."], /missing/);
  await row("11. a mark the page left in the answer", "200 mg at 40 mg per mL", "=200/40\nANSWER: Give {result:.1f} mL.", [SAY.ANSWER], /missing/);
  await row("12. a dose in a fence with a label", "how much", "```dose\n5 mL every 6 hours\n```", ["5 mL every 6 hours"], /program|code/i);
  await row("14. the whole answer in bold", "200 mg at 40 mg per mL", "=200/40\n**ANSWER: Give {result} mL.**", [SAY.GAP], /\*/);
  // ---- 3. replies of this file's own
  await row("a sum, short", "15 mg per kg for 12 kg", "=15*12\nANSWER: That is {result} mg for one dose.", [SAY.WORK, SAY.ANSWER, "That is 180 mg for one dose."], /15\*12/);
  await row("a program", "how do i write a loop", "Use this:\n```python\nfor i in range(3):\n    print(i)\nx = 5\nprint(x)\n```\nNever run it on a live pump.", ["Use this:", "for i in range(3):", "print(i)", "x = 5", "print(x)", "Never run it on a live pump."], /program/);
  await row("a recipe in a plain fence", "how do i make the drink", "Mix this:\n```\n5 teaspoons honey\n1/4 teaspoon salt\n2 litres clean water\n```\nGive small sips.", ["5 teaspoons honey", "1/4 teaspoon salt", "2 litres clean water"]);
  await row("MAKE SURE is a sentence", "how do i shut the boiler", "MAKE SURE: the fire is out.\nOpen the drain 1 turn.\nEND", ["MAKE SURE: the fire is out.", "Open the drain 1 turn."]);
  await row("a block with no END is read, not guessed at", "make a table of hens", "MAKE TABLE: Hens\nName | Eggs\nRosa | 5\n\nCount them at night.", ["Count them at night."]);
  await row("a figure in brackets", "how many", "Take [3] tablets, then [2] more after 8 hours.", ["Take [3] tablets, then [2] more after 8 hours."]);
  await row("a table with bars", "how much", "Weight | Dose\n--- | ---\n6 kg | 3 mL", ["Weight | Dose", "6 kg | 3 mL"]);
  await row("one sign alone is a line", "which pole", "The one marked:\n+\nand no other.", ["+"]);
  await row("a test result of plus signs alone", "how much sugar", "The strip shows:\n+++\nand the other one:\n***\n---\nTell a nurse.", ["+++", "***", "---", "Tell a nurse."]);
  await row("a dose in braces is no missing number", "which patch", "Use {transdermal 25 mcg} each day.\nNever {two answers} at once.", ["Use {transdermal 25 mcg} each day.", "Never {two answers} at once."], /missing/);
  // the second ruling, C2: what the cuts give back
  await row("C2, 1. doses in a plain fence that begin with from", "how much", "```\nfrom 6 kg to 10 kg: 5 mL\nfrom 10 kg to 20 kg: 10 mL\nnever more than 4 doses in a day\n```", ["from 6 kg to 10 kg: 5 mL", "never more than 4 doses in a day"], /program/);
  await row("C2, 2. a question after a filled dose", "15 mg per kg for 12 kg", "=12*15\nANSWER: Donnez {result} mg. Avez-vous compris ?", ["Donnez 180 mg. Avez-vous compris ?"], /missing/);
  await row("C2, 2. a ? where the mark stood", "15 mg per kg for 12 kg", "=12*nothing\nANSWER: Give {result} mg. Is that clear?", [SAY.GAP], /^Give/m);
  await row("C2, 2. a digit before the ?", "15 mg per kg for 12 kg", "=12*nothing\nANSWER: 2{result} mg", [SAY.GAP], /^2\?/m);
  await row("C2, 2. one mark filled and one not", "two doses", "=12*15\n=12*nothing\nANSWER: {ANS1} mg, then {ANS2} mg. Clear?", [SAY.GAP], /^180/m);
  await row("C2, 2. words and a number in the braces", "how much", "The dose is {result: 180 mg}.\nNot {result_1}.", ["The dose is {result: 180 mg}.", "Not {result_1}."], /missing/);
  await row("C2, 3. a block that was not made", "What is the plan?", "MAKE PLAN: press on the wound first\nIf it soaks through, add more cloth\n\nCall for help at once.\nEND", ["If it soaks through, add more cloth", "Call for help at once."]);
  await row("C2, 3. a line of a block that Lantern ended before it", "make a table of syrup", "MAKE TABLE: Syrup\nWeight | Amount\n6 kg | 3 mL\nMAKE SURE: never more than 4 doses\nEND", ["MAKE SURE: never more than 4 doses"]);
  await row("two answer lines with marks", "two doses", "=10*18\n=5*18\nANSWER: {ANS1} mg\nANSWER: {ANS2} mg", [SAY.ANSWER, SAY.GAP]);
  await row("two answer lines, plain", "how much and when", "ANSWER: 5 mL\nANSWER: 5 mL", [SAY.ANSWER, "ANSWER: 5 mL"]);
  x = await row("a reply with no word: a button, and it says so", "what now", "...", []); K.check("all", "  it says that nothing can be read", x.join() === SAY.NONE, x);
  // ---- 4. the right reply for the button, and what comes under the button
  await s.fresh(); var a = await ask("one", "The first reply."), b = await ask("two", "The second reply."); judge("the older of two buttons", a); judge("the newer of two buttons", b);
  await s.fresh(); a = await ask("one", "The pump is off."); x = s.d.createElement("p"); x.className = "danger"; x.textContent = "\u26a0 It is not checked."; s.log().appendChild(x); K.check("own", "what Lantern puts under the button is read too", judge("a warning under the button", a).indexOf("\u26a0 It is not checked.") >= 0);
  await s.fresh(); a = await ask("one", "The pump is off."); x = [].filter.call(s.log().children, isReply).pop(); x.firstChild.textContent = "The pump is ON."; K.check("own", "it is the page that is read, not the model\u2019s text", hear(a).items.indexOf("The pump is ON.") >= 0, hear(a).items);
  K.check("own", "no error on the page", !s.errs.length, s.errs); var pages = [s];
  // ---- 5. what it leans on, cut out: still a floor
  for (i of ["CHAT_CODE_BLOCKS", "VOICE_REPLY_SUMS", "RES_REPLY"]) { s = await M.page(M.cut([i]), { mute: true }); L = s.w.Lantern; await s.chat(); judge(i + " cut out", await ask("18 kg at 10 mg per kg", "=18*10\nThe dose is {result} mg.\nANSWER: Give {result} mg.")); pages.push(s); }
  await wait(300); pages.forEach(function (p) { p.close(); });
  K.check("own", "held: this test on itself, " + (tries > 900 ? "over 900" : "too few") + " tries", !selfBad.length && tries > 900, [tries, selfBad.slice(0, 4)]);
  K.rules(["VOICE_REPLY"]);
  var t = K.mod("VOICE_REPLY").replace(/^\s*\/\/.*$/gm, ""); K.check("own", "VOICE_REPLY reads no text of the model\u2019s: no rec.final, answerText or value, no plain, no voiceReplySums", t && !/\.(?:final|answerText|value|plain|voiceReplySums)\b/.test(t), (t.match(/\.(?:final|answerText|value|plain|voiceReplySums)\b/g) || []).join(" "));
});
