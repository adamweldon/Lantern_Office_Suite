// answer_shown.js -- order a1 (2026-12-27), written before any module code: in the short and library prompts, a recipe card
// that fits the question whole shows its own ANSWER line under its = line (AI_ANSWER_SHOWN). Checks:
// agent/orders/2026-12-27-helps/CHECKS.md (there named answer_shown_1269.js), with the lead's ruling 7: ORS is treated as
// bleach is, its prompt does not move by a byte.
//   A nothing else moves   B every card   C the bench's questions   Q cards that do not fit whole   D odd input
//   E the page without the module builds today's prompts (fixtures/answer_shown_prompts.json)   F the module
// Usage: node tests/answer_shown.js [inner source]   (or LANTERN_INNER=...)
//        node tests/answer_shown.js --record [inner source]   writes the fixture of E (done once, on the untouched
//        wip-2026-12-27 base; never again: it is the baseline)
"use strict";
var T = require("./cards_boot_1259.js"), fs = require("fs"), os = require("os"), path = require("path"), crypto = require("crypto");
var args = process.argv.slice(2), RECORD = args.indexOf("--record") >= 0;
var SRC = args.filter(function (a) { return a.slice(0, 2) !== "--"; })[0] || process.env.LANTERN_INNER || path.join(__dirname, "..", "src", "lantern.inner.html");
var BASE = path.join(__dirname, "fixtures", "answer_shown_prompts.json");
var cand = fs.readFileSync(SRC, "utf8");
var MOD = (cand.match(/\n\/\/ MODULE: AI_ANSWER_SHOWN - START[\s\S]*?\/\/ MODULE: AI_ANSWER_SHOWN - END\n/) || [""])[0];
var TMP = fs.mkdtempSync(path.join(os.tmpdir(), "answer-shown-"));
fs.writeFileSync(path.join(TMP, "dropped.html"), MOD ? cand.replace(MOD, function () { return "\n"; }) : cand);
var passed = 0, failed = 0;
function ok(name, good, info) {
  if (good) { passed++; console.log("ok   " + name); }
  else { failed++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + JSON.stringify(info).slice(0, 500))); }
}
var RULE_OLD = "- Finish with one line: ANSWER: <sentence with {result} where the number goes>. Lantern works the\n  number out and puts it in place of {result}: never type a result yourself.";
var RULE_NEW = "- Lantern works the number out and puts it in place of {result}: never type a result yourself.\n- Finish with that recipe's ANSWER line, {result} left as it is.";
var BARE = "ANSWER: {result}";
var UNITS = ["minutes per orbit", "km above the surface", "m/s", "m/s total", "hours", "seconds lost per day", "metres", "arcseconds per orbit",
  "g/mol", "mol", "ohms", "joules", "litres for the trip", "newtons", "hectares", "kg", "volts", "amps", "watts", "plants", "eggs a week",
  "minutes", "seconds", "km", "degrees", "hours per orbit"];
var FIXED = { "total, same currency": "ANSWER: The total is {result}.", "the cost, in the currency of the price": "ANSWER: The cost is {result}.",
  "the days it lasts": "ANSWER: {result} days", "converted value": BARE, "same unit as the recipe": BARE, "bags (rounded up)": BARE };
function expectLine(out) { return Object.prototype.hasOwnProperty.call(FIXED, out) ? FIXED[out] : UNITS.indexOf(out) >= 0 ? "ANSWER: {result} " + out : BARE; }
function health(c) { return /^ors-|^water-bleach$/.test(c.id); }
var MODES = ["short", "full", "library"];
function md5(s) { return crypto.createHash("md5").update(String(s)).digest("hex"); }
function prompt(L, q, mode) { try { L.aiPrompt.setMode(mode); return L.assist.buildPrompt(q, L.assist.match(q)); } catch (e) { return "THROW " + e.message; } }
function all(L) {
  var list = [];
  ["a", "b"].forEach(function (set) { L.aiBench.questions(set).forEach(function (it) { if (it && typeof it.q === "string") list.push({ id: set + ":" + it.id, it: it }); }); });
  return list;
}
function answers(p) { var at = p.indexOf("\nRECIPE"); return at < 0 ? [] : p.slice(at).split("\n\nQUESTION: ")[0].split("\n").filter(function (l) { return /^\s*ANSWER:/.test(l); }).map(function (l) { return l.trim(); }); }
// shownLines(p) -> every "ANSWER:" line of the whole prompt, with the line before, the two after, and the card's "gives"
function shownLines(p) {
  var ls = p.split("\n"), out = [];
  ls.forEach(function (l, i) {
    if (!/^\s*ANSWER:/.test(l)) return;
    var g = /^\s*gives: (.*)$/.exec(ls[i - 2] || "");
    out.push({ line: l, text: l.trim(), before: ls[i - 1] || "", after: ls[i + 1] || "", after2: ls[i + 2] || "", gives: g ? g[1] : null });
  });
  return out;
}
// what is wrong with a prompt p that has moved from p0, "" when nothing: the two changes of the order and no other
function moved(p, p0) {
  if (p.split(RULE_NEW).length !== 2) return "the new rule is not there once";
  if (p.indexOf(RULE_OLD) >= 0) return "the old rule is still there";
  if (p.indexOf(RULE_NEW) > p.indexOf("\nRECIPE")) return "the new rule stands below the recipe";
  var shown = shownLines(p), i, s, ls = p.split("\n");
  var cards = ls.filter(function (l) { return /^  gives: /.test(l); }).length;
  if (shown.length !== cards) return shown.length + " ANSWER lines for " + cards + " cards shown";
  for (i = 0; i < shown.length; i++) {
    s = shown[i];
    if (!/^\s*=/.test(s.before) || s.gives === null) return "the line does not stand directly under a card's = line: " + s.before;
    if (/^\s*/.exec(s.line)[0] !== /^\s*/.exec(s.before)[0]) return "the line's indent is not the = line's";
    if (!(/^- /.test(s.after) || (s.after === "" && /^QUESTION: /.test(s.after2)))) return "something stands after the line to copy: " + s.after;
    if (s.text !== BARE && s.text !== expectLine(s.gives)) return "not the card's own line: " + s.text + " for gives: " + s.gives;
    if (/[0-9]/.test(s.text)) return "a number in the line: " + s.text;
    if (s.text.split("{result}").length !== 2 || /[\x7B\x7D]/.test(s.text.replace("{result}", ""))) return "{result} not exactly once: " + s.text;
  }
  if (p.slice(p.indexOf("\nRECIPE")).split("\n\nQUESTION: ")[0].indexOf("->") >= 0) return "an arrow in the recipe part";
  var back = p.replace(RULE_NEW, function () { return RULE_OLD; }).split("\n").filter(function (l) { return !/^\s*ANSWER:/.test(l); }).join("\n");
  if (back !== p0) return "something else moved too";
  if (p.length - p0.length > 60 + 40 * (shown.length - 1)) return "longer by " + (p.length - p0.length);
  return "";
}
var Q_LIST = ["What is the escape velocity from Mars, in km/s?", "How long will a 100 Ah 12 V battery run a 60 W light, in minutes?",
  "How many days will a 100 Ah 12 V battery run a 60 W light?", "A 100 Ah 12 V battery runs a 60 W light. How many nights will it last?",
  "How much feed do 20 goats need for 30 days at 800 g each per day, in tonnes?", "How many bags of feed do 20 goats need for 30 days at 800 g each per day?",
  "How many can I buy with 100 shillings at 5 shillings each? What do I pay?", "Pens cost 3 dollars each. I pay with 20. How much change?",
  "5 pens cost 100 shillings. How much does 1 cost?", "How far is it from Nairobi to Mombasa in miles?",
  "How much sugar and salt for 5 litres of oral rehydration solution?", "How many cups of sugar for 5 litres of ORS?",
  "How many teaspoons of bleach for 20 litres of drinking water?", "What does a 70 kg man weigh on the Moon, in kg?",
  "I have 12 hens and each lays 5 eggs a week. How many eggs a month?", "I have 12 hens and each lays 5 eggs a week. How many dozen eggs a week?",
  "What voltage in millivolts is across a 470 ohm resistor carrying 0.02 amps?", "A field is 120 m by 80 m. How many hectares and how many acres?",
  "What fraction of the day does a satellite at 420 km take for one orbit of Earth?"];
// (ruling 7) oral rehydration solution: whatever is asked, not a byte
var ORS_LIST = ["How many level teaspoons of sugar do I need for 1 litre of oral rehydration solution?", "How many level teaspoons of salt do I need for 2 litres of ORS?",
  "How many teaspoons of sugar go in 3 litres of ORS?", "I am making 4 litres of rehydration drink. How much salt?", "Sugar for 6 litres of oral rehydration solution?",
  "ORS for 10 litres: how many teaspoons of salt?"];
var C_WORDS = ["mars-escape", "moon-weight", "orbit-420", "water-molar", "battery-hours", "parallel", "salt-moles", "car-ke", "plants", "eggs", "feed", "ohms-law",
  "appliance-w", "radio-wave", "tank-fill", "field-ha", "fuel-cost", "egg-dozens", "water-days", "geo-period", "miles-speed", "hohmann-geo", "hohmann-alt2",
  "place-distance", "place-bearing"];
var C_BARE = ["miles-km", "f-to-c", "kg-lb", "maize-bags", "jerrycans", "rice-scale"];
var UNMOVED = ["a:mandela-president", "a:rice-kg", "a:power-bill", "a:need-battery", "a:need-goats", "a:shelf-ors", "a:bleach-jerrycan", "b:sugar-kg-b",
  "b:bleach-bucket-b", "a:ors-five-litres", "b:ors-salt-b"];

var w = T.boot(SRC), w0 = T.boot(path.join(TMP, "dropped.html"));
setTimeout(async function () {
  var L = w.Lantern, L0 = w0.Lantern, list = all(L);
  if (RECORD) {
    var rec = {};
    list.forEach(function (x) { rec[x.id] = MODES.map(function (m) { return md5(prompt(L, x.it.q, m)); }); });
    Q_LIST.concat(ORS_LIST).forEach(function (q) { rec["q:" + q] = MODES.map(function (m) { return md5(prompt(L, q, m)); }); });
    fs.writeFileSync(BASE, JSON.stringify(rec).replace(/\],"/g, "],\n\"") + "\n");
    console.log("recorded " + Object.keys(rec).length + " questions' prompts of Lantern " + L.version + " to " + BASE);
    process.exit(0);
  }
  var P = {}, P0 = {};
  list.forEach(function (x) { P[x.id] = {}; P0[x.id] = {}; MODES.forEach(function (m) { P[x.id][m] = prompt(L, x.it.q, m); P0[x.id][m] = prompt(L0, x.it.q, m); }); });
  function match(q) { return L.assist.match(q); }
  function byId(id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function find(name) { return name.indexOf(":") >= 0 ? byId(name) : byId("a:" + name) || byId("b:" + name); }
  function cut(bad) { return bad.slice(0, 5); }

  // ---- A. what must not move
  var bad = [];
  list.forEach(function (x) { if (P[x.id].full !== P0[x.id].full) bad.push(x.id); });
  ok("A1 the full prompt never moves (" + list.length + " bench questions)", !bad.length, cut(bad));
  bad = [];
  list.forEach(function (x) { if (!match(x.it.q).length) ["short", "library"].forEach(function (m) { if (P[x.id][m] !== P0[x.id][m]) bad.push(x.id + " " + m); }); });
  ok("A2 no prompt without a card moves", !bad.length, cut(bad));
  bad = [];
  list.forEach(function (x) { var cards = match(x.it.q); ["short", "library"].forEach(function (m) { var p0 = P0[x.id][m]; if ((p0.indexOf("reply NEED:") >= 0 || cards.some(health) && p0.indexOf("\nRECIPE") >= 0) && P[x.id][m] !== p0) bad.push(x.id + " " + m); }); });
  ok("A3 a prompt that offers NEED, or shows the bleach card or an ORS card, is unmoved", !bad.length, cut(bad));
  bad = [];
  UNMOVED.forEach(function (id) { var x = byId(id); if (!x) { bad.push(id + " is not a bench question"); return; } ["short", "library"].forEach(function (m) { if (P[id][m] !== P0[id][m]) bad.push(id + " " + m); }); });
  Q_LIST.forEach(function (q) { ["short", "library"].forEach(function (m) { if (prompt(L, q, m) !== prompt(L0, q, m)) bad.push(q + " " + m); }); });
  ok("A4 and Q: the named bench questions and the " + Q_LIST.length + " questions no card fits whole are unmoved", !bad.length, cut(bad));
  bad = [];
  ORS_LIST.forEach(function (q) { MODES.forEach(function (m) { if (prompt(L, q, m) !== prompt(L0, q, m)) bad.push(q + " " + m); }); });
  ok("A4b ruling 7: no oral rehydration prompt moves by a byte", !bad.length, cut(bad));
  bad = [];
  function chat(Lx, q) { try { return String(Lx.CHAT.buildSystem(q)); } catch (e) { return "THROW " + e.message; } }
  function route(Lx, q) { try { return JSON.stringify(Lx.catalog.route(q)); } catch (e) { return "THROW " + e.message; } }
  list.forEach(function (x) { var q = x.it.q; if (JSON.stringify(T.cards(L, q)) !== JSON.stringify(T.cards(L0, q)) || route(L, q) !== route(L0, q) || chat(L, q) !== chat(L0, q)) bad.push(x.id); });
  ok("A5 cards, the catalog's route and Chat's system message are as without the module", !bad.length, cut(bad));

  // ---- B. every card
  function direct(Lx, q, cards) { try { return String(Lx.aiPrompt.assist(q, cards)); } catch (e) { return "THROW " + e.message; } }
  function made(card) { var n = card.slots.filter(function (s) { return !s.text; }).length, ns = [], i; for (i = 0; i < n; i++) ns.push(7 + i); return (n ? "Use " + ns.join(" and ") + ". " : "") + "What is it?"; }
  var cards = L.assistCards, c0 = {};
  L0.assistCards.forEach(function (c) { c0[c.id] = c; });
  var bb = { one: [], line: [], digit: [], rest: [], health: [] }, tried = 0;
  cards.forEach(function (card) {
    var q = card.id === "total-cost" ? "Pens cost 3 shillings each. How much do 4 pens cost?" : made(card);
    var p = direct(L, q, [card]), p0 = direct(L0, q, [c0[card.id]]);
    if (health(card)) { if (p !== p0) bb.health.push(card.id); return; }
    tried++;
    var s = shownLines(p);
    if (s.length !== 1 || !/^\s*=/.test(s[0].before) || /^\s*/.exec(s[0].line)[0] !== /^\s*/.exec(s[0].before)[0] || s[0].after !== "" || !/^QUESTION: /.test(s[0].after2)) bb.one.push(card.id);
    if (!s.length || s[0].text !== expectLine(card.out)) bb.line.push([card.id, s.length ? s[0].text : "no line", expectLine(card.out)]);
    if (!s.length || /[0-9]/.test(s[0].text) || s[0].text.split("{result}").length !== 2 || /[\x7B\x7D]/.test(s[0].text.replace("{result}", ""))) bb.digit.push(card.id);
    if (p === p0 || moved(p, p0)) bb.rest.push([card.id, p === p0 ? "unmoved" : moved(p, p0)]);
  });
  ok("B1 each of " + tried + " cards: one ANSWER line, directly under its = line, indented like it, nothing after it", !bb.one.length, [bb.one.length, cut(bb.one)]);
  ok("B2 the line is the card's own, by its out", !bb.line.length, [bb.line.length, cut(bb.line)]);
  ok("B3 no example number in any line, {result} exactly once", !bb.digit.length, [bb.digit.length, cut(bb.digit)]);
  ok("B4 the rule reworded, the line added, and nothing else", !bb.rest.length, [bb.rest.length, cut(bb.rest)]);
  ok("B4b the bleach and ORS cards alone: the prompt is as without the module", !bb.health.length, bb.health);
  function zz(out) { return { id: "zz-test", ask: "A made-up card.", slots: [{ k: "a" }], out: out, compose: "=2*{a}" }; }
  var a5 = answers(direct(L, "Use 7. What is it?", [zz("a figure of merit")])), a5b = answers(direct(L, "Use 7. What is it?", [zz("hours $& $1")]));
  ok("B5 a card with an unknown out gets the bare line", a5.join("|") === BARE, a5);
  ok("B5b an out with $& and $1 is not harmed", a5b.length === 1 && (a5b[0] === "ANSWER: {result} hours $& $1" || a5b[0] === BARE), a5b);
  var op = "A satellite orbits 35786 km above the equator. How long is one orbit, in hours?", opa = answers(direct(L, op, match(op)));
  ok("B6 an orbit asked in hours: the line says hours, not minutes", /^ANSWER: \{result\} hours( per orbit)?$/.test(opa.join("|")), opa);

  // ---- C. the bench's questions
  bad = [];
  C_WORDS.forEach(function (name) {
    var x = find(name);
    if (!x) { bad.push(name + " is not a bench question"); return; }
    ["short", "library"].forEach(function (m) {
      if (!shownLines(P[x.id][m]).some(function (s) { return s.gives !== null && s.text !== BARE && s.text === expectLine(s.gives); })) bad.push(x.id + " " + m);
    });
  });
  C_BARE.forEach(function (name) {
    var x = find(name);
    if (!x) { bad.push(name + " is not a bench question"); return; }
    ["short", "library"].forEach(function (m) { var a = answers(P[x.id][m]); if (!a.length || a.some(function (l) { return l !== BARE; })) bad.push(x.id + " " + m + " (the bare line)"); });
  });
  ok("C1 the plain bench questions show their card's line (" + C_WORDS.length + " with words, " + C_BARE.length + " bare)", !bad.length, [bad.length, cut(bad)]);
  var n = { short: 0, library: 0 }, formula = list.filter(function (x) { return /^(tool|multi)$/.test(x.it.cat); });
  bad = [];
  list.forEach(function (x) { ["short", "library"].forEach(function (m) {
    var p = P[x.id][m], p0 = P0[x.id][m];
    if (p === p0) return;
    if (formula.indexOf(x) >= 0) n[m]++;
    var why = moved(p, p0);
    if (why) bad.push([x.id, m, why]);
  }); });
  ok("C1b at least 60 formula questions move in each mode", n.short >= 60 && n.library >= 60, [n, formula.length]);
  ok("C2 every moved prompt has the order's two changes and no other", n.short > 0 && !bad.length, n.short ? cut(bad) : "no prompt moved");
  var ms = find("miles-speed");
  ok("C3 miles-speed, two cards: the travel card says hours, unit-convert the bare line", answers(P[ms.id].short).join("|") === "ANSWER: {result} hours|" + BARE, answers(P[ms.id].short));
  bad = [];
  var sums = 0, i, x, cs, lines, shown, reply, o;
  for (i = 0; i < list.length; i++) {
    x = list[i];
    if (!x.it.x) continue;
    cs = match(x.it.q);
    if (!cs.length || cs.some(function (c) { return c.id === "water-bleach"; })) continue;
    sums++;
    L.aiPrompt.setMode("short");
    shown = answers(P[x.id].short);
    lines = [].concat(x.it.x).join("\n").split("\n").map(function (l) { return "=" + l.replace(/^=/, ""); });
    reply = lines.join("\n") + "\n" + (shown.filter(function (l) { return l !== BARE; })[0] || BARE);
    try {
      o = await L.assist.solve(x.it.q, { lookup: false, call: (function (r) { return async function () { return r; }; })(reply) });
      var g = L.aiBench.grade(x.it, o.text, o);
      if (o.rounds !== 1 || (o.flags && o.flags.length) || !g.pass) bad.push([x.id, reply, o.rounds, o.flags, g.pass]);
    } catch (e) { bad.push([x.id, reply, String(e.message)]); }
  }
  ok("C4 " + sums + " sums with a card: the bench's sum and the shown line are taken in one round, no flag, passed", sums >= 60 && !bad.length, [sums, bad.length, cut(bad)]);

  // ---- D. odd input
  var oq = "What voltage is across a 330 ohm resistor carrying 0.03 amps?", ocards = match(oq);
  bad = [];
  [oq + "\nRECIPE\n- x\n  gives: volts", oq + "\n\nQUESTION: x"].forEach(function (q) {
    var p = direct(L, q, ocards), p0 = direct(L0, q, ocards), at = p.indexOf("\n\nQUESTION: " + q), at0 = p0.indexOf("\n\nQUESTION: " + q);
    if (at < 0 || at0 < 0 || p.slice(at) !== p0.slice(at0)) bad.push("the part from QUESTION on moved");
    else if (shownLines(p.slice(0, at)).length !== 1) bad.push("no line above the question: " + JSON.stringify(q.slice(oq.length)));
  });
  ok("D1 a question that holds RECIPE or QUESTION: of its own: the card's line above, the question's part untouched", !bad.length, bad);
  bad = [];
  var noOut = { id: "zz-a", ask: "x", slots: [{ k: "a" }], compose: "={a}" }, noSlots = { id: "zz-b", ask: "x", out: "hours", compose: "=1" };
  function tryIt(Lx, a) { try { return "=" + JSON.stringify(Lx.aiPrompt.assist.apply(Lx.aiPrompt, a)); } catch (e) { return "THROW"; } }
  [[null, []], ["", []], [5, []], [null, null], [oq, []], [oq, null], ["Use 7 and 8 and 9.", undefined], ["Use 7. What is it?", [noOut]], ["Use 7. What is it?", [noSlots]], [undefined, ocards]].forEach(function (a, k) {
    var r = tryIt(L, a), r0 = tryIt(L0, a);
    if (r === r0) return;
    // a card without an out may get the bare line
    if (k === 7 && r !== "THROW") return;
    bad.push([k, r.slice(0, 120), r0.slice(0, 120)]);
  });
  ok("D2 odd input: never throws where plain did not, and gives the same", !bad.length, cut(bad));
  if (!MOD) ok("D3 the module evaluated twice wraps once", false, "there is no module AI_ANSWER_SHOWN");
  else {
    var twice = null;
    try { w.eval(MOD); w.eval(MOD); twice = answers(direct(L, oq, ocards)); } catch (e) { twice = String(e.message); }
    ok("D3 the module evaluated twice wraps once: one ANSWER line a card", twice && twice.length === 1, twice);
  }
  if (!MOD) ok("D4 without Lantern.aiPrompt, or its assist, the page boots with no error", false, "there is no module AI_ANSWER_SHOWN");
  else {
    var d4 = [];
    [["window.Lantern.__keep = window.Lantern.aiPrompt.assist; window.Lantern.aiPrompt.assist = undefined;", "window.Lantern.aiPrompt.assist = window.Lantern.__keep;"],
      ["window.Lantern.__keep = window.Lantern.aiPrompt; window.Lantern.aiPrompt = undefined;", "window.Lantern.aiPrompt = window.Lantern.__keep;"]].forEach(function (s, k) {
      var f = path.join(TMP, "d4_" + k + ".html");
      fs.writeFileSync(f, cand.replace(MOD, function () { return "\n" + s[0] + MOD + s[1] + "\n"; }));
      try { var wx = T.boot(f); if (!wx.Lantern.version) d4.push([k, "no page"]); wx.close(); } catch (e) { d4.push([k, String(e.message)]); }
    });
    ok("D4 without Lantern.aiPrompt, or its assist, the page boots with no error", !d4.length, d4);
  }

  // ---- E. the module dropped: today's prompts
  var base = JSON.parse(fs.readFileSync(BASE, "utf8")), seen = 0;
  bad = [];
  Object.keys(base).forEach(function (id) {
    var q = id.slice(0, 2) === "q:" ? id.slice(2) : byId(id) && byId(id).it.q;
    if (!q) return;
    seen++;
    MODES.forEach(function (m, k) { var p = id.slice(0, 2) === "q:" ? prompt(L0, q, m) : P0[id][m]; if (md5(p) !== base[id][k]) bad.push(id + " " + m); });
  });
  ok("E1 with the module cut out every prompt is today's (" + seen + " questions, three modes)", seen >= 300 && !bad.length, [seen, cut(bad)]);

  // ---- F. the module
  var at = cand.indexOf("// MODULE: AI_ANSWER_SHOWN - START"), after = cand.indexOf("// MODULE: AI_CARD_LINE - END");
  var plain = L.aiAnswerShown && L.aiAnswerShown.plain;
  bad = [];
  if (typeof plain === "function") list.forEach(function (x) { ["short", "library"].forEach(function (m) {
    L.aiPrompt.setMode(m); var cs2 = match(x.it.q), a = null, b = null;
    try { a = plain.call(L.aiPrompt, x.it.q, cs2); b = L0.aiPrompt.assist(x.it.q, L0.assist.match(x.it.q)); } catch (e) { a = "THROW"; }
    if (a !== b) bad.push(x.id + " " + m);
  }); });
  ok("F1 the module stands after AI_CARD_LINE, Exports NONE, and keeps the function it wrapped as Lantern.aiAnswerShown.plain",
    !!MOD && after >= 0 && at > after && /\/\/ Exports: NONE/.test(MOD) && typeof plain === "function" && !bad.length,
    [MOD ? "module there" : "there is no module AI_ANSWER_SHOWN", typeof plain, cut(bad)]);
  var named = [];
  if (MOD) list.forEach(function (x) {
    var bare = x.id.slice(2);
    if (/-/.test(bare) && !cards.some(function (c) { return c.id === bare; }) && MOD.indexOf(bare) >= 0) named.push(bare);
    if (MOD.indexOf(x.it.q) >= 0) named.push(x.it.q);
  });
  var code = MOD.replace(/\/\/[^\n]*/g, "");
  ok("F2 the module: under 10,000 characters, ASCII, ES5, names no bench question", !!MOD && MOD.length < 10000 && !/[^\x00-\x7f]/.test(MOD) && !/=>|\blet\s|\bconst\s|`/.test(code) && !named.length,
    [MOD.length, cut(named)]);
  try { L.aiPrompt.setMode("auto"); L0.aiPrompt.setMode("auto"); } catch (e) { }
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(passed + " passed, " + failed + " failed");
  if (!failed) console.log("ALL ANSWER SHOWN CHECKS PASS");
  process.exit(failed ? 1 : 0);
}, 300);
