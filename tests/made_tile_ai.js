// made_tile_ai.js -- order t4 (AI_MADE_TILE, MADE_TILE_CHAT, MADE_TILE_ASK: the AI writes a tile, Lantern tries it and
// sends it back once; and, 2026-12-28, changes a kept one and warns), written before it was built.
// agent/orders/2026-12-28-tile-maker/ (wins) and agent/orders/2026-12-27-sandbox/.
// Mended 2026-12-28: "MAKE: tile is answered with the block's format" goes through Chat's MAKE: command (AI_MAKE_ASK);
// aiAct.build gives null for a heading with no kind, so it could not pass through that.
// A scripted model behind fetch; M.trial and M.run are stood in (in jsdom no frame runs).
// Usage: node tests/made_tile_ai.js [candidate inner source]
"use strict";
var T = require("./made_tile_shared.js");
var ok = T.ok, check = T.check;
var LABEL = "MADE TILE AI";
var MINE = ["AI_MADE_TILE", "MADE_TILE_CHAT", "MADE_TILE_ASK"];
T.need(LABEL, MINE);
var JS = T.withStands(T.JS, ["MADE_TILE_READ"]);

var PAGE = "<label>Miles <input id=\"m\"></label>\n<p id=\"o\">0</p>\n<script>\ndocument.getElementById('m').oninput = function () { document.getElementById('o').textContent = this.value * 1.609344; };\n</script>";
var BADPAGE = "<p>Miles</p>\n<script>\nvar saved = localStorage.getItem('m');\n</script>";
var ODD = "<p>Log</p>\n<pre>\nEnd time: 4\nANSWER: 3\n= x\n</pre>";
function blk(title, html) { return "MAKE TILE: " + title + "\n" + html + "\nEND"; }
var ASK = "Make me a tile that converts miles to km";
var CLOSING = "Type the miles and the kilometres are shown under the box.";
var STORE_DO = "There is no storage here: keep it in a variable.";
var RAN = { state: "ran", ok: true, problems: [], tests: [], more: false };
function failed() { return { state: "failed", ok: false, tests: [], more: false, problems: [{ kind: "error", line: 3, said: "SecurityError: the page is sandboxed: var saved = localStorage.getItem('m');", "do": STORE_DO }] }; }

var YES = [
  "Make me a tile that converts miles to km", "build a small tile for counting eggs", "Create an app that times my rest breaks",
  "write a new tile called Feed log", "Make a new tile to split a bill", "Can you make a tile that adds up my hours?",
  "Please build me a tile to track water used", "create a tile which counts laps", "design a mini app for scoring darts",
  "Make a mini-app that rolls two dice", "Code a tiny app to convert cups to millilitres", "Give me a custom tile for my seed dates",
  "generate a little tile for a shopping total", "Program a tile that shows a countdown", "make an app that picks a random name",
  "I want you to make a Lantern tile for tallying votes", "write me a simple web app that works out tips", "build a tile with two boxes that multiplies them",
  "Could you create a small app for a chore list?", "make another tile that counts down from ten", "produce a tile to work out fuel cost per kilometre",
  "Make a tile for Lantern that keeps score", "create a new mini app where I tap to count people", "build me a tile named Egg count", "write a tile that checks if a year is a leap year"];
var NO = [
  "how do I lay floor tiles?", "make a list of floor tiles I need", "Make a tile roof for the shed", "how many roof tiles for 20 square metres",
  "make a ceramic tile from clay", "how to make clay roof tiles", "design a bathroom tile pattern", "write a plan to tile my kitchen floor",
  "how do I make a tile", "make a table of tile sizes", "what tiles do you have?", "open the Draw tile", "which tile writes letters?",
  "write an app store listing", "make an Android app", "a business plan for an app", "write a business plan to sell tiles",
  "build an iPhone app that tracks sleep", "create an iOS app for my shop", "how do I publish an app on the Play Store",
  "make grout for tiles", "what mortar should I use to make a tile stick", "create a mosaic tile design for a patio", "make tile adhesive",
  "how to glaze a tile in a kiln", "make a mah-jong tile set", "write the rules of a domino tile game", "make a Scrabble tile holder",
  "how do I build a tile drain in a field", "design a shower niche with marble tiles", "cut a porcelain tile without breaking it",
  "replace a cracked slate on the roof", "how to lay carpet tiles", "what is a tile cutter", "make a shopping list",
  "make a spreadsheet of my eggs", "write a letter to my landlord", "draw a circuit with a lamp and a battery",
  "what is 3 miles in km", "Is there an app for reading?"];
var OTHER = ["What is 12 times 8?", "How do I treat a small burn?", "Draw a circuit with a 9 V battery and a lamp", "Make a shopping list as a sheet",
  "Write a letter asking for a repair", "how do I lay floor tiles?", "Convert 5 miles to km", "Make a slide deck about bees", "write a program in Python that adds two numbers", "Who are you?"];

async function start(o) {
  o = o || {};
  var p = await T.boot(o.source || JS, { model: true, noFrames: o.noFrames });
  p.M = p.L.madeTile || {};
  if (p.L.ai && p.L.ai.detect) await p.L.ai.detect();
  p.trials = []; p.shown = [];
  p.reports = o.reports || [];
  p.M.can = function () { return true; };
  p.M.trial = function (html) { p.trials.push(html); return Promise.resolve(p.reports.length ? p.reports.shift() : RAN); };
  p.M.run = function (host, html) { var f = p.d.createElement("iframe"); host.appendChild(f); p.shown.push(html); return { stop: function () {}, report: function () { return RAN; }, done: Promise.resolve(RAN) }; };
  if (!p.M.say) p.M.say = function (r) { return (r.ok ? "It ran." : "It did not run as it should.") + " " + r.problems.map(function (x) { return x.said; }).join(" "); };
  p.M.open = p.M.open || function () {};
  if (!o.bare) T.stand(p);
  return p;
}
async function turn(p, q, replies) {
  p.replies.length = 0; replies.forEach(function (r) { p.replies.push(r); });
  var n0 = p.calls.length, out = { notes: [], nodes: [], cards: [], answer: [] };
  out.rec = await p.L.CHAT.turn([], q, { note: function (t) { out.notes.push(String(t)); }, answer: function (t) { out.answer.push(t); }, reply: function (t) { out.answer.push(t); }, tool: function () {}, status: function () {},
    node: function (fn) { try { var nd = fn(); if (nd) { out.nodes.push(nd); if (nd.textContent.indexOf(T.LABEL) >= 0) out.cards.push(nd); } } catch (e) { out.notes.push("node threw " + e.message); } } }, {});
  out.sent = p.calls.slice(n0); out.calls = out.sent.length;
  return out;
}
function textOf(m) { return typeof m.content === "string" ? m.content : (m.content || []).map(function (x) { return x.text || ""; }).join(""); }
function lastUser(req) { var m = req.messages.filter(function (x) { return x.role === "user"; }); return textOf(m[m.length - 1]); }
function asked(req) { return /Lantern checked your MAKE TILE block/.test(lastUser(req)); }

(async function () {
  await check("asks: true for 25 requests", async function () {
    var p = await start(), bad = YES.filter(function (q) { return p.M.asks(q) !== true; });
    return [YES.length === 25 && !bad.length, bad];
  });
  await check("asks: false for 40 others", async function () {
    var p = await start(), bad = NO.filter(function (q) { return p.M.asks(q) !== false; });
    return [NO.length === 40 && !bad.length, bad];
  });
  await check("asks: false for every bench question", async function () {
    var p = await start(), B = p.L.aiBench, all = B.questions("a").concat(B.questions("b"));
    var bad = all.filter(function (x) { return p.M.asks(x.q); }).map(function (x) { return x.id; });
    return [all.length >= 300 && !bad.length, [all.length, bad]];
  });
  await check("PROMPT is the spec's, word for word; the system message of a request holds it", async function () {
    var p = await start(), pr = [].concat(p.M.PROMPT).join("\n"), sys = p.L.CHAT.buildSystem(ASK);
    return [pr === T.PROMPT.join("\n") && sys.indexOf(T.PROMPT[0]) >= 0 && sys.indexOf(T.PROMPT[7]) >= 0, pr];
  });
  await check("ten questions of other kinds: the system message is the page's without the three modules, but for the count of commands", async function () {
    var a = await start(), b = await T.boot(T.cut(JS, MINE), { model: true });
    var bad = [];
    OTHER.forEach(function (q) {
      var x = a.L.CHAT.buildSystem(q).split("\n"), y = b.L.CHAT.buildSystem(q).split("\n"), i;
      if (x.length !== y.length) { bad.push([q, x.length, y.length]); return; }
      for (i = 0; i < x.length; i++) if (x[i] !== y[i] && !(/command/i.test(x[i]) && x[i].replace(/\d+/g, "#") === y[i].replace(/\d+/g, "#"))) { bad.push([q, x[i].slice(0, 120), y[i].slice(0, 120)]); break; }
    });
    return [!bad.length, bad.slice(0, 3)];
  });
  await check("the action: last, id tile, kind TILE, its four kinds, unlisted, whole, collapse; the command MAKE TILE with no usage", async function () {
    var p = await start(), a = p.L.aiActions[p.L.aiActions.length - 1], c = p.L.chatCommands.filter(function (x) { return x.id === "maketile"; })[0];
    var good = a.id === "tile" && a.kind === "TILE" && ["TILE", "LANTERN TILE", "MINI APP", "APP"].every(function (k) { return a.kinds.indexOf(k) >= 0; }) && a.opens === "Tile Maker" && a.unlisted === true && a.whole === true && a.collapse === true;
    return [good && !!c && c.verb === "MAKE TILE" && !c.usage, [a.id, a.kinds, c && c.verb]];
  });

  await check("a right tile in one reply: two calls, one card, the closing sentence, one command, the page held exact", async function () {
    var p = await start(), t = await turn(p, ASK, [blk("Miles to km", PAGE), CLOSING]);
    var held = Object.keys(p.M.held || {}).map(function (k) { return p.M.held[k]; }).some(function (h) { return h && h.html === PAGE; });
    var good = t.calls === 2 && t.cards.length === 1 && String(t.rec.final).indexOf(CLOSING) >= 0 && (t.rec.commands || []).length === 1 && t.rec.commands[0].verb === "MAKE TILE" && held && p.trials.length === 1 && p.trials[0] === PAGE;
    var second = lastUser(t.sent[1] || { messages: [] , });
    return [good && /^Lantern ran your tile/.test(second) && /not checked/i.test(second), [t.calls, t.cards.length, t.rec.final, t.rec.commands, held, second.slice(0, 200), t.notes]];
  });
  await check("the card: the label, what say() tells, a way to open it in the Tile Maker; no person's name; nothing kept", async function () {
    var p = await start(), t = await turn(p, ASK, [blk("Miles to km", PAGE), CLOSING]), c = t.cards[0];
    if (!c) return [false, "no card"];
    var btn = T.all(c, "button").map(function (b) { return b.textContent; });
    var all = c.textContent + t.notes.join(" ") + String(t.rec.final) + JSON.stringify(t.sent);
    return [c.textContent.indexOf("It ran.") >= 0 && btn.some(function (x) { return /Open in the Tile Maker/.test(x); }) && !T.NAMES.test(c.textContent + t.notes.join(" ")) && !T.disk(p, "madetiles.docs") && !/PROPOSE MODULE:\s/.test(String(t.rec.final)), [c.textContent.slice(0, 200), btn, all.length]];
  });
  await check("a wrong one, then a right one: three calls; what is sent back holds the line, its do, the whole text; one card", async function () {
    var p = await start({ reports: [failed(), RAN] }), t = await turn(p, ASK, [blk("Miles to km", BADPAGE), blk("Miles to km", PAGE), CLOSING]);
    if (t.calls !== 3) return [false, [t.calls, t.notes]];
    var s = lastUser(t.sent[1]);
    var good = s.indexOf("Lantern checked your MAKE TILE block") === 0 && s.indexOf("var saved = localStorage.getItem('m');") >= 0 && s.indexOf(STORE_DO) >= 0 && s.indexOf(BADPAGE) >= 0 && /MAKE TILE: Miles to km\s*$/.test(s);
    return [good && t.cards.length === 1 && p.trials.length === 2 && p.trials[1] === PAGE, [s, t.cards.length, p.trials.length]];
  });
  await check("wrong twice: a card with the problems, never a third try, the turn ends within 6 rounds", async function () {
    var p = await start({ reports: [failed(), failed(), failed(), failed()] });
    var t = await turn(p, ASK, [blk("A", BADPAGE), blk("A", BADPAGE), blk("A", BADPAGE), blk("A", BADPAGE), blk("A", BADPAGE), blk("A", BADPAGE), blk("A", BADPAGE)]);
    var corr = t.sent.filter(asked).length;
    return [p.trials.length === 2 && corr === 1 && t.calls <= 6 && t.cards.length === 1 && /sandboxed/.test(t.cards[0].textContent) && !T.disk(p, "madetiles.docs"), [p.trials.length, corr, t.calls, t.cards.length]];
  });
  await check("a tile with End time:, ANSWER: 3 and = x lines reaches trial exact", async function () {
    var p = await start(), t = await turn(p, ASK, [blk("Log", ODD), CLOSING]);
    return [p.trials[0] === ODD, [p.trials, t.notes]];
  });
  await check("a fenced tile leaves no lone fence in the reply shown", async function () {
    var p = await start(), t = await turn(p, ASK, ["Here it is.\n```\n" + blk("Miles", PAGE) + "\n```", CLOSING]);
    var shown = t.answer.join("\n") + "\n" + t.rec.final;
    return [p.trials[0] === PAGE && !/^\s*```/m.test(shown), [shown, p.trials.length]];
  });
  await check("MAKE TILE #9 with nothing set aside: told once how to write the block", async function () {
    var p = await start(), t = await turn(p, ASK, ["MAKE TILE #9 -- Miles", blk("Miles", PAGE), CLOSING]);
    var s = t.sent[1] ? lastUser(t.sent[1]) : "";
    return [p.trials.length === 1 && /MAKE TILE: /.test(s), [t.calls, s.slice(0, 300)]];
  });
  await check("a reply cut off (no END): sent back once with the cut line, not twice", async function () {
    var p = await start({ reports: [failed(), failed(), failed()] });
    var cut = "MAKE TILE: Long\n<p>a</p>\n<script>\nvar a = 1;";
    var t = await turn(p, ASK, [cut, cut, cut, cut, cut]);
    var s = t.sent.filter(asked);
    return [s.length === 1 && lastUser(s[0]).indexOf("Write the whole tile again, shorter: at most 90 lines, and end with END.") >= 0 && t.calls <= 6, [t.calls, s.length, t.notes]];
  });
  await check("the reader is first, and acts only where the system message holds the prompt", async function () {
    var p = await start(), rd = p.L.aiReplyReaders[0], reply = "Here.\n" + blk("Miles: to km", PAGE) + "\nBye.";
    function read(sys, q) { var r = rd(reply, [{ role: "system", content: sys }, { role: "user", content: q }]); return r && r.text !== reply ? r : null; }
    var yes = read("x\n" + T.PROMPT.join("\n"), ASK), none = read("x", ASK), maker = read("LANTERN TILE MAKER\n" + T.PROMPT.join("\n"), ASK);
    var good = !!yes && /^MAKE TILE #\d+ -- Miles[^:\n]*$/m.test(yes.text) && yes.text.indexOf("<label") < 0 && yes.text.indexOf("Bye.") < 0 && /Here\./.test(yes.text) && /a tile of 5 lines, to be tried in a closed frame/.test(String(yes.said));
    return [good && !none && !maker, [yes, !!none, !!maker]];
  });
  await check("a question of several things: the reader leaves it, the action's build makes the card", async function () {
    var p = await start(), q = "Make a tile that adds tips and a table of the tips", reply = blk("Tips", PAGE);
    var split = p.L.aiParts.split(q);
    var r = p.L.aiReplyReaders[0](reply, [{ role: "system", content: T.PROMPT.join("\n") }, { role: "user", content: q }]);
    var made = p.L.aiAct.build(reply, q), el = made && made.preview && made.preview();
    return [!!split && (!r || r.text === reply) && !!made && made.ok && !!el && el.textContent.indexOf(T.LABEL) >= 0, [!!split, r && r.text, made && made.problems, el && el.textContent.slice(0, 100)]];
  });
  await check("a change asked of a tile made in this session carries its text; with none made it is not offered", async function () {
    var p = await start(), q = "Make the button in the tile bigger";
    var without = p.M.asks(q), sys0 = p.L.CHAT.buildSystem(q);
    p.M.last = { title: "Miles", html: PAGE };
    var sys = p.L.CHAT.buildSystem(q);
    return [without === false && sys0.indexOf(T.PROMPT[0]) < 0 && p.M.asks(q) === true && sys.indexOf(T.PROMPT[0]) >= 0 && sys.indexOf(PAGE) >= 0, [without, sys.slice(-400)]];
  });
  await check("after a turn that made a tile, M.last is that tile", async function () {
    var p = await start();
    await turn(p, ASK, [blk("Miles", PAGE), CLOSING]);
    return [!!p.M.last && p.M.last.html === PAGE, p.M.last];
  });

  async function ask(p, what, replies) {
    p.replies.length = 0; replies.forEach(function (r) { p.replies.push(r); });
    var n0 = p.calls.length, r = await p.M.ask(what, {});
    return { r: r, sent: p.calls.slice(n0) };
  }
  await check("M.ask: made, with a LANTERN TILE MAKER system message, the prompt and max_tokens 3000; nothing kept", async function () {
    var p = await start(), a = await ask(p, { words: "convert miles" }, [blk("Miles", PAGE)]);
    var m = a.sent[0].messages, sys = textOf(m[0]);
    var good = a.r.ok === true && a.r.title === "Miles" && a.r.html === PAGE && !!a.r.report && a.r.tries === 1 && a.sent.length === 1 && a.sent[0].max_tokens === 3000;
    return [good && m[0].role === "system" && sys.indexOf("LANTERN TILE MAKER") === 0 && sys.indexOf(T.PROMPT[0]) >= 0 && /convert miles/.test(JSON.stringify(m)) && !T.disk(p, "madetiles.docs"), [a.r, sys.slice(0, 80)]];
  });
  await check("M.ask: a change carries the present text", async function () {
    var p = await start(), a = await ask(p, { words: "make the box bigger", title: "Miles", html: PAGE }, [blk("Miles", PAGE + "\n<p>big</p>")]);
    var all = a.sent[0].messages.map(textOf).join("\n");
    return [a.r.ok && all.indexOf(PAGE) >= 0 && /make the box bigger/.test(all), a.r];
  });
  await check("M.ask: one correction", async function () {
    var p = await start({ reports: [failed(), RAN] }), a = await ask(p, { words: "x" }, [blk("A", BADPAGE), blk("A", PAGE)]);
    var s = a.sent[1] ? lastUser(a.sent[1]) : "";
    return [a.r.ok && a.r.tries === 2 && a.sent.length === 2 && a.r.html === PAGE && /Lantern checked your MAKE TILE block/.test(s), [a.r, a.sent.length]];
  });
  await check("M.ask: wrong twice is not a third try", async function () {
    var p = await start({ reports: [failed(), failed(), failed()] }), a = await ask(p, { words: "x" }, [blk("A", BADPAGE), blk("A", BADPAGE), blk("A", BADPAGE)]);
    return [a.sent.length === 2 && p.trials.length === 2 && !T.disk(p, "madetiles.docs"), [a.r, a.sent.length]];
  });
  await check("M.ask: no block after two replies: ok false and why", async function () {
    var p = await start(), a = await ask(p, { words: "x" }, ["I cannot.", "Still no.", "No."]);
    return [a.r.ok === false && typeof a.r.why === "string" && a.r.why.length > 5 && a.sent.length === 2 && !T.NAMES.test(a.r.why), [a.r, a.sent.length]];
  });
  await check("M.ask: no AI, or an AI that throws: ok false and why, never a rejection", async function () {
    var p = await start();
    p.L.aiRoute = function () { return Promise.reject(new Error("no model")); };
    var a = await p.M.ask({ words: "x" }, {});
    p.L.aiRoute = function () { throw new Error("boom"); };
    var b = await p.M.ask({ words: "x" }, {});
    delete p.L.aiRoute;
    var c = await p.M.ask({ words: "x" }, {});
    return [a.ok === false && !!a.why && b.ok === false && !!b.why && c.ok === false && !!c.why, [a, b, c]];
  });
  await check("build: MAKE VIDEO lists the kinds, tile among them", async function () {
    var p = await start(), r = p.L.aiAct.build("MAKE VIDEO: x\nEND", "");
    return [!!r && /it can make: .*\btile\b/.test(r.problems.join(" ")), r && r.problems];
  });
  await check("Chat's MAKE: command: MAKE: tile is answered with the block's format", async function () {
    var p = await start(), c = p.L.chatCommands.filter(function (x) { return x.id === "make"; })[0];
    var arg = c.test("MAKE: tile"), r = arg && await c.run(arg, ASK);
    return [!!r && r.prompt.indexOf(T.PROMPT.slice(0, 3).join("\n")) >= 0, [arg, r && r.prompt]];
  });

  // --- 2026-12-28: CHECKS2.md, 5 to 11 ------------------------------------------------------------------------
  function before(a, b) { return !!a && !!b && !!(a.compareDocumentPosition(b) & 4); }
  function leaf(root, text) { return T.all(root, "*").filter(function (e) { return e.textContent.trim() === text; })[0]; }
  // W2 and W1 on the card, W1 before the first button and, once tapped, before the frame
  async function warned(p, card) {
    if (!card) return [false, "no card"];
    p.d.body.appendChild(card);
    var w = leaf(card, T.WARN), l = leaf(card, T.LABEL), btn = card.querySelector("button"), go = T.all(card, "button").filter(function (b) { return b.textContent === "Try it"; })[0];
    var good = !!w && !!l && /\bdanger\b/.test(w.className) && !card.querySelector("iframe") && (!btn || before(w, btn));
    if (good && go) { go.click(); await T.sleep(30); var f = card.querySelector("iframe"); good = !!f && before(w, f); }
    return [good, card.textContent.slice(0, 500)];
  }
  var CARDS = [
    ["a tile that ran", {}, PAGE, [RAN]],
    ["one that failed twice", {}, BADPAGE, [failed(), failed()]],
    ["one not run: an endless loop", {}, "<p>x</p>\n<script>\nwhile (true) { }\n</script>", []],
    ["one not run: too big", {}, "<p>" + new Array(60010).join("x") + "</p>", []],
    ["a browser with no frame", { noFrames: true }, PAGE, []]
  ], k;
  for (k = 0; k < CARDS.length; k++) {
    await check("W1 and W2 on the card before anything is tapped: " + CARDS[k][0], async function () {
      var c = CARDS[k], p = await start({ noFrames: c[1].noFrames, reports: c[3].slice() });
      if (c[1].noFrames) p.M.can = function () { return false; };
      var t = await turn(p, ASK, [blk("T", c[2]), blk("T", c[2]), CLOSING]);
      return warned(p, t.cards[0]);
    });
  }
  await check("W1 and W2 on the card made by the action's own build (no report)", async function () {
    var p = await start(), made = p.L.aiAct.build(blk("Tips", PAGE), "Make a tile that adds tips and a table of the tips");
    return warned(p, made && made.preview && made.preview());
  });

  var KEPT = { id: "k1", title: "Tip splitter", html: PAGE, said: "It ran.", change: true, test: false };
  function name(p, over) {
    p.M.named = function (q) { if (!/tip splitter/i.test(q)) return null; var r = {}, n; for (n in KEPT) r[n] = KEPT[n]; for (n in over || {}) r[n] = over[n]; return r; };
  }
  var CH = "Change my Tip splitter tile so that it rounds up";
  await check("M.of: null for a new tile; the kept one when named with change; null over 6,000 characters", async function () {
    var p = await start(); name(p);
    var a = p.M.of(ASK), b = p.M.of(CH);
    name(p, { html: new Array(6002).join("x") });
    var c = p.M.of(CH);
    return [a === null && !!b && b.id === "k1" && b.title === "Tip splitter" && b.html === PAGE && b.said === "It ran." && c === null, [a, b, c && c.title]];
  });
  await check("M.of: M.last for \"Make the button in the tile bigger\"; named wins over last; a new tile like a kept one is new", async function () {
    var p = await start(); name(p);
    p.M.last = { title: "Miles", html: PAGE };
    var a = p.M.of("Make the button in the tile bigger"), b = p.M.of(CH);
    name(p, { change: false });
    var q = "Make a new tile like my Tip splitter tile", c = p.M.of(q);
    return [!!a && a.title === "Miles" && !!b && b.id === "k1" && c === null && p.M.asks(q) === true, [a, b, c, p.M.asks(q)]];
  });
  await check("M.wants: a change with no tile named is asked for", async function () {
    var p = await start(), q = "Change my tile so that it rounds up";
    p.M.wants = function (x) { return x === q; };
    return [p.M.asks(q) === true && p.M.asks("What is 12 times 8?") === false, p.M.asks(q)];
  });
  await check("with M.named and M.wants missing: a new tile is asked for as before, none is changed", async function () {
    var p = await start({ bare: true });
    delete p.M.named; delete p.M.wants;
    return [p.M.asks(ASK) === true && p.M.of(CH) === null && p.L.CHAT.buildSystem(ASK).indexOf(T.PROMPT[0]) >= 0, [p.M.of(CH)]];
  });
  await check("the prompt for a change of a kept tile is M.PROMPT, an empty line and P3, word for word", async function () {
    var p = await start(); name(p);
    var sys = p.L.CHAT.buildSystem(CH), want = T.PROMPT.join("\n") + "\n\n" + T.P3("Tip splitter", PAGE, "It ran.");
    return [sys.indexOf(want) >= 0, sys.slice(-900)];
  });
  await check("P3: without said no \"What Lantern saw\" line; a said of three lines and 900 characters stands on one line of at most 300", async function () {
    var p = await start(); name(p, { said: "" });
    var a = p.L.CHAT.buildSystem(CH);
    name(p, { said: new Array(301).join("a") + "\n" + new Array(301).join("b") + "\n" + new Array(301).join("c") });
    var b = p.L.CHAT.buildSystem(CH), m = /^What Lantern saw when it last ran: \u201c([^\n]*)\u201d$/m.exec(b);
    return [a.indexOf(T.PROMPT.join("\n") + "\n\n" + T.P3("Tip splitter", PAGE, "")) >= 0 && a.indexOf("What Lantern saw") < 0 && !!m && m[1].length <= 300 && m[1].indexOf("aaaa") === 0, [m && m[1].length]];
  });
  await check("the prompt of a new tile is M.PROMPT and nothing more", async function () {
    var p = await start(), sys = p.L.CHAT.buildSystem(ASK);
    return [sys.indexOf(T.PROMPT.join("\n")) >= 0 && sys.indexOf("The tile as it is now") < 0 && sys.indexOf("What Lantern saw") < 0, sys.slice(-600)];
  });
  await check("a kept tile changed by its name: tried, the card opens it with its id, nothing on the disk changed", async function () {
    var p = await start(), opened = []; name(p);
    p.M.open = function (t) { opened.push(t); };
    var was = JSON.stringify(T.snapshot(p)["madetiles.docs"] || null), t = await turn(p, CH, [blk("Tip splitter", PAGE + "\n<p>up</p>"), CLOSING]);
    var btn = t.cards[0] && T.all(t.cards[0], "button").filter(function (b) { return /Open in the Tile Maker/.test(b.textContent); })[0];
    if (btn) btn.click();
    return [p.trials.length === 1 && !!opened[0] && opened[0].id === "k1" && opened[0].html === PAGE + "\n<p>up</p>" && JSON.stringify(T.snapshot(p)["madetiles.docs"] || null) === was, [p.trials.length, opened]];
  });
  async function looked(n) {
    var p = await start({ reports: [failed(), RAN] });
    p.L.chatCommands.unshift({ id: "stand-look", verb: "PEEK", test: function (r) { var m = /^PEEK: (\w+)$/.exec(r); return m ? m[1] : null; },
      run: function (a, q) { return Promise.resolve({ prompt: "LOOK RESULTS (stand-in " + a + "):\n\nit\n\nQUESTION: " + q }); } });
    var replies = [];
    for (var i = 0; i < n; i++) replies.push("PEEK: " + "ab"[i]);
    p.t = await turn(p, ASK, replies.concat([blk("A", BADPAGE), blk("A", PAGE), CLOSING, CLOSING]));
    return p;
  }
  await check("two messages that begin LOOK RESULTS in this turn: a wrong tile is not sent back, the card shows its problems, no MAKE TILE # is read", async function () {
    // the final record only: Chat shows each reply before it runs a command, the MAKE TILE # line too
    var p = await looked(2), t = p.t, shown = String(t.rec.final);
    return [t.sent.filter(asked).length === 0 && p.trials.length === 1 && t.cards.length === 1 && /sandboxed/.test(t.cards[0].textContent) && !/MAKE TILE #/.test(shown), [t.sent.filter(asked).length, p.trials.length, t.cards.length, shown]];
  });
  await check("one such message: the wrong tile is sent back once, as before", async function () {
    var p = await looked(1);
    return [p.t.sent.filter(asked).length === 1 && p.trials.length === 2, [p.t.sent.filter(asked).length, p.trials.length]];
  });
  await check("M.ask with said: P3's two lines are in the request; without it only the second; max_tokens 3000", async function () {
    var p = await start(), one = "What Lantern saw when it last ran: " + T.q("It ran. SEEN-MARK"), two = T.P3("Miles", PAGE, "").split("\n")[0];
    var a = await ask(p, { words: "bigger", title: "Miles", html: PAGE, said: "It ran. SEEN-MARK" }, [blk("Miles", PAGE)]);
    var b = await ask(p, { words: "bigger", title: "Miles", html: PAGE }, [blk("Miles", PAGE)]);
    var x = a.sent[0].messages.map(textOf).join("\n"), y = b.sent[0].messages.map(textOf).join("\n");
    return [x.indexOf(one + "\n" + two) >= 0 && y.indexOf(two) >= 0 && y.indexOf("What Lantern saw") < 0 && a.sent[0].max_tokens === 3000 && b.sent[0].max_tokens === 3000, [x.slice(-700), y.slice(-300)]];
  });
  T.noNames(MINE);
  await T.cutEach(MINE, JS);
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
