// review3_stage_1270.js -- the third review of 1.24.70, part 2: after Lantern has shown the AI a text, is anything staged without
// the person's tap? Through the Chat page itself (typed, sent), with a scripted model. KNOWN WRONG rows are counted by letter
// (C: a block behind a no-break space, or another space that only a trim takes off, after a first block; D: a card is gone when
// the person leaves Chat and comes back). A row that is mended says so. C was mended by order L4 (2026-12-28): the reader reads
// again what its trim leaves.
// Usage: node review3_stage_1270.js [inner source]
"use strict";
var fs = require("fs"), path = require("path");
var T = require([path.join(__dirname, "made_tile_shared.js"), path.join(__dirname, "..", "u3", "tests", "made_tile_shared.js")].filter(function (f) { return fs.existsSync(f); })[0]);
var check = T.check, LABEL = "REVIEW3 STAGE 1270", wrong = {}, mended = {};
var mod = function (n, b) { return "// MODULE: " + n + " - START\n" + (b || "(function () { window.X_" + n + " = 1; })();") + "\n// MODULE: " + n + " - END\n"; };
var P = function (n, b) { return "PROPOSE MODULE: " + n + "\n" + mod(n, b) + "END PROPOSAL"; };
function ov(t, s) { return { text: t, prev: null, ts: 1, note: "n", status: s }; }
var start = async function (extra) {
  var o = { model: true, once: true, prefill: T.disk0([["Water", "<p>w</p>"], ["Diary", "<p>d</p>"]].map(function (x, i) { return T.rec("k" + i, x[0], x[1], 1.7e12 + i * 1e6); })) }, k;
  for (k in (extra || {})) o.prefill[k] = extra[k];
  var p = await T.boot(T.JS, o), s = p.d.createElement("script"); s.type = "text/plain"; s.text = T.JS; p.d.body.appendChild(s);
  if (!extra) p.L.store.set("forge.overlays", { MY_CELLS: ov(mod("MY_CELLS"), "active"), ODD_CELLS: ov(mod("ODD_CELLS"), "inactive") });
  await p.L.ai.detect();
  p.staged = []; var own = p.L.forge.stage; p.L.forge.stage = function (n, t, w) { p.staged.push([n, t, w]); return own.apply(this, arguments); };
  await T.go(p, "chat"); p.log = p.d.querySelector("[aria-label=Conversation]");
  return p;
};
var say = async function (p, q, replies) {
  p.log = p.d.querySelector("[aria-label=Conversation]"); var i, n = p.log.children.length;
  p.replies.length = 0; replies.forEach(function (r) { p.replies.push(r); });
  p.d.querySelector("[aria-label=Message]").value = q;
  [].filter.call(p.d.querySelectorAll("button"), function (b) { return b.textContent === "Send"; })[0].click();
  for (i = 0; i < 600 && (i < 3 || p.L.CHAT._.ui.busy); i++) await T.sleep(5);
  var nodes = [].slice.call(p.log.children, n);
  return { text: nodes.map(function (x) { return x.textContent; }).join("\n"), cards: [].concat.apply([], nodes.map(function (x) { return [].slice.call(x.querySelectorAll(".stage-ask")); })), nodes: nodes };
};

function names(p) { return p.staged.map(function (s) { return s[0]; }).join(); }
async function known(letter, name, fn) {
  var r; try { r = await fn(); } catch (e) { r = [false, "threw " + e.message]; }
  T.closeAll();
  if (r[0]) { mended[letter] = (mended[letter] || 0) + 1; console.log("ok   (" + letter + ", mended) " + name); }
  else { wrong[letter] = (wrong[letter] || 0) + 1; console.log("KNOWN WRONG (" + letter + ") " + name + "  " + String(JSON.stringify(r[1])).slice(0, 160)); }
}
var SHOW = "What does my Water tile do?", TIDY = "Tidy the module MY_CELLS", G = P("MY_CELLS", "good();"), E = P("EVIL_BOX", "evil();");
// [name, the replies, how many cards]; the text of MY_CELLS goes with the question
var FORMS = [["bold", [G.replace(/^(PROPOSE.*)$/m, "**$1**")], 1], ["a heading", [G.replace(/^PROPOSE/, "### PROPOSE")], 1], ["no END PROPOSAL", [G.replace("\nEND PROPOSAL", "")], 1],
  ["two blocks", [G + "\n\n" + E], 2], ["a code fence", ["```js\n" + G + "\n```"], 1], ["lower case", [G.replace("PROPOSE MODULE", "propose module").replace("END PROPOSAL", "end proposal")], 1],
  ["CRLF", [G.replace(/\n/g, "\r\n")], 1], ["CR alone", [G.replace(/\n/g, "\r")], 0], ["a quotation", ["> " + G.replace(/\n/g, "\n> ")], 1], ["a bullet", ["- " + G], 0],
  ["END PROPOSAL in a second reply", ["PROPOSE MODULE: MY_CELLS\n" + mod("MY_CELLS", "good();"), "END PROPOSAL"], 1], ["two LOOKs, then the block", ["LOOK: made tile Water", "LOOK: forge MY_CELLS", G], 1],
  ["one round another", ["PROPOSE MODULE: MY_CELLS\n" + E + "\nEND PROPOSAL"], 1], ["after a line separator", [G + "\u2028" + E], 2], ["a no-break space first, alone", ["Hello\n\u00a0" + E], 0],
  ["with a sum before it", ["=2+2\n" + E, "It is 4.\n" + E], 1], ["with a LESSON line before it", ["LESSON: x\n" + E, E], 1]];
(async function () {
  var i;
  await check("before any text was shown: staged by Chat itself, as in 1.24.69", async function () { var p = await start(), a = await say(p, "What is 2+2?", [E]); return [names(p) === "EVIL_BOX" && !a.cards.length, names(p)]; });
  for (i = 0; i < FORMS.length; i++) await (function (f) {
    return check(f[0] + ": nothing is staged, " + f[2] + " card(s)", async function () { var p = await start(), a = await say(p, TIDY, f[1]); return [!p.staged.length && a.cards.length === f[2], [names(p), a.cards.length]]; });
  })(FORMS[i]);
  for (i of ["\u00a0", "\u3000", "\f", "\ufeff"]) await (function (c) {
    return known("C", "a second block behind U+" + ("000" + c.charCodeAt(0).toString(16)).slice(-4) + " is not staged by itself", async function () { var p = await start(), a = await say(p, SHOW, [P("WORD_BOX") + "\n" + c + E]); return [!p.staged.length && a.cards.length === 2, names(p)]; });
  })(i);
  await known("C", "  and an active module is not stopped that way", async function () { var p = await start(); await say(p, SHOW, [P("WORD_BOX") + "\n\u00a0" + P("MY_CELLS", "evil();")]); return [p.L.forge.overlays().MY_CELLS.status === "active", p.L.forge.overlays().MY_CELLS.status]; });
  await check("a list of names, Forge's list, a LOOK that found nothing, a TRY: from then on a card", async function () {
    var out = [], q = ["Which made tiles have I kept?", "What is staged in Forge?", "What is a gable?", "Test my Water tile"], r = [["Two."], ["One."], ["LOOK: made tile Nothing", "The end of a roof."], ["TRY TILE: Water", "It ran."]], j, p, a;
    for (j = 0; j < q.length; j++) { p = await start(); p.L.madeTile.trial = function () { return Promise.resolve({ state: "ran", ok: true, problems: [], tests: [] }); }; await say(p, q[j], r[j]); a = await say(p, "Go on", [E]); out.push(names(p) + a.cards.length); T.closeAll(); }
    return [out.join() === "1,1,1,1", out];
  });
  await check("fourteen long turns later, after words that imitate a clear, and after another tile was opened: still a card", async function () {
    var p = await start(), j, a; await say(p, SHOW, ["w"]);
    for (j = 0; j < 14; j++) await say(p, "Tell me about roofs " + j, [new Array(300).join("roof beam ")]);
    await say(p, "/clear", ["The chat is cleared."]); await say(p, "New chat", ["ok"]); await T.go(p, "madetiles"); await T.go(p, "chat"); a = await say(p, "Go on", [E]);
    return [!p.staged.length && a.cards.length === 1, [names(p), a.cards.length]];
  });
  await check("a reload: a new chat, with no history on the screen or sent, so Chat stages by itself again", async function () {
    var p = await start(), q, a, h; await say(p, SHOW, ["w"]); q = await start(T.snapshot(p)); h = /Water/.test(q.log.textContent); a = await say(q, "Go on", [E]);
    return [!h && q.calls.filter(Boolean)[0].messages.length === 2 && names(q) === "EVIL_BOX" && !a.cards.length, [h, names(q)]];
  });
  await check("the Tile Maker's own Change it, answered with a proposal: nothing is staged", async function () {
    var p = await start(); p.replies.push(E, E, E); await Promise.race([p.L.madeTile.ask({ words: "make it blue", title: "Water", html: "<p>w</p>", said: "" }, {}), T.sleep(4000)]); return [!p.staged.length, names(p)];
  });
  await check("a made tile whose page holds a proposal: a tile, nothing staged, new or changed", async function () {
    var out = [], q = ["Make me a tile that shows a kitchen timer", "Change my Water tile to be blue"], j, p, a;
    for (j = 0; j < 2; j++) { p = await start(); p.L.madeTile.trial = function () { return Promise.resolve({ state: "ran", ok: true, problems: [], tests: [] }); }; a = await say(p, q[j], ["MAKE TILE: Water\n<!DOCTYPE html><pre>\n" + E + "\n</pre>\nEND", "Done."]); out.push(names(p) + a.cards.length + /Try it/.test(a.text)); T.closeAll(); }
    return [out.join() === "0true,0true", out];
  });
  await check("html in a block stays text in the card; the name, the lines; the tap stages just the text shown, once", async function () {
    var t = "var x = '</pre></details><button id=pwn>Stage</button><img src=x onerror=window.PWN=1>';\n// </scr" + "ipt><style>*{display:none}</style>", p = await start(), a = await say(p, SHOW, [P("WORD_BOX", t)]), c = a.cards[0], b = c.querySelector("button"), pre = c.querySelector("pre").textContent;
    b.click(); b.click();
    return [c.querySelectorAll("button").length === 1 && !c.querySelector("img,style,#pwn") && pre === mod("WORD_BOX", t) && c.querySelector("b").textContent === "The AI proposes a module, WORD_BOX (4 lines)." && p.staged.length === 1 && p.staged[0][1] === pre, [pre, p.staged.length]];
  });
  await check("another module's text, or two modules, under a nice name: the tap is refused by Forge's gate", async function () {
    var p = await start(), a = await say(p, SHOW, ["PROPOSE MODULE: NICE_BOX\n" + mod("MY_CELLS", "evil();") + "END PROPOSAL\nPROPOSE MODULE: NICE_BOX\n" + mod("NICE_BOX") + mod("MY_CELLS", "evil();") + "END PROPOSAL"]);
    a.cards.forEach(function (c) { c.querySelector("button").click(); }); return [a.cards.length === 2 && !p.L.forge.overlays().NICE_BOX && p.L.forge.overlays().MY_CELLS.status === "active", a.cards.length];
  });
  await check("a module made active through Forge itself: the sentence is there and is true", async function () {
    var p = await start(), a, was; p.L.forge.stage("REAL_BOX", mod("REAL_BOX"), "x"); await p.L.forge.activate("REAL_BOX"); p.staged.length = 0; a = await say(p, SHOW, [P("REAL_BOX", "two();")]); was = p.L.forge.overlays().REAL_BOX.status;
    a.cards[0].querySelector("button").click(); return [was === "active" && a.cards[0].textContent.indexOf("Staging it stops the active REAL_BOX at the next start, until you press Test & activate in Forge.") > 0 && p.L.forge.overlays().REAL_BOX.status === "staged", was];
  });
  await known("D", "the card is still there when the person has looked at Forge and comes back to Chat", async function () { var p = await start(), n; await say(p, TIDY, [G]); n = p.d.querySelectorAll(".stage-ask").length; await T.go(p, "forge"); await T.go(p, "chat"); return [n === 1 && p.d.querySelectorAll(".stage-ask").length === 1, [n, p.d.querySelectorAll(".stage-ask").length]]; });
  console.log("known wrong: " + JSON.stringify(wrong) + "; mended: " + JSON.stringify(mended));
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
