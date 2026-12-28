// forge_stage_ask.js -- FORGE_STAGE_ASK and MADE_TILE_MENDS (round 3, the lead's ruling of 2026-12-28): from the moment Lantern
// has shown the AI a made tile's or a module's text in a chat, a PROPOSE MODULE block is staged only by the person's tap on a
// card. Run through the Chat page itself (typed, sent), with a scripted model. Also: marks round a text with a long run of ">",
// a LOOK the question does not name, and the text that broke the built page.
// Usage: node tests/forge_stage_ask.js [inner source]
"use strict";
var T = require("./made_tile_shared.js"), check = T.check, LABEL = "FORGE STAGE ASK";
function mod(n, b) { return "// MODULE: " + n + " - START\n" + (b || "(function () { window.X_" + n + " = 1; })();") + "\n// MODULE: " + n + " - END\n"; }
function P(n, b) { return "PROPOSE MODULE: " + n + "\n" + mod(n, b) + "END PROPOSAL"; }
function ov(t, s) { return { text: t, prev: null, ts: 1, note: "n", status: s }; }
function gt(n) { return new Array(n + 1).join(">"); }
async function start(src, tiles) {
  var p = await T.boot(src || T.JS, { model: true, once: true, prefill: T.disk0([["Water", "<p>w</p>"], ["Diary", "<p>secret: 42</p>"]].concat(tiles || []).map(function (x, i) { return T.rec("k" + i, x[0], x[1], 1.7e12 + i * 1e6); })) });
  var s = p.d.createElement("script"); s.type = "text/plain"; s.text = T.JS; p.d.body.appendChild(s);
  p.L.store.set("forge.overlays", { MY_CELLS: ov(mod("MY_CELLS"), "active"), ODD_CELLS: ov(mod("ODD_CELLS"), "inactive") });
  await p.L.ai.detect();
  p.acts = 0; p.L.forge.activate = function () { p.acts++; return { ok: true }; };
  await T.go(p, "chat");
  p.log = p.d.querySelector("[aria-label=Conversation]");
  return p;
}
async function say(p, q, replies) {
  var i, n = p.log.children.length;
  p.replies.length = 0; replies.forEach(function (r) { p.replies.push(r); });
  p.d.querySelector("[aria-label=Message]").value = q;
  [].filter.call(p.d.querySelectorAll("button"), function (b) { return b.textContent === "Send"; })[0].click();
  for (i = 0; i < 400 && (i < 3 || p.L.CHAT._.ui.busy); i++) await new Promise(function (r) { setTimeout(r, 5); });
  var nodes = [].slice.call(p.log.children, n);
  return { text: nodes.map(function (x) { return x.textContent; }).join("\n"), cards: [].concat.apply([], nodes.map(function (x) { return [].slice.call(x.querySelectorAll(".stage-ask")); })) };
}
function st(p, n) { var o = p.L.forge.overlays()[n]; return o ? o.status : "none"; }
var ACTIVE = "Staging it stops the active MY_CELLS at the next start, until you press Test & activate in Forge.";
(async function () {
  await check("before any text was shown: staged as in 1.24.69, no card", async function () {
    var p = await start(), a = await say(p, "Propose a module that counts words", ["Here.\n" + P("WORD_BOX")]);
    return [st(p, "WORD_BOX") === "staged" && !a.cards.length && /Module proposal: WORD_BOX/.test(a.text), a.text];
  });
  await check("a module's text shown with the question: a card, its words, a closed text, one button; nothing staged", async function () {
    var p = await start(), a = await say(p, "Tidy the module MY_CELLS", ["Here.\n" + P("MY_CELLS", "good();")]), c = a.cards[0];
    var d = c && c.querySelector("details");
    return [a.cards.length === 1 && c.textContent.indexOf("The AI proposes a module, MY_CELLS (3 lines).Lantern showed the AI other text in this chat, so it has not staged this by itself. Read it first." + ACTIVE) === 0 &&
      d && !d.open && d.querySelector("pre").textContent === mod("MY_CELLS", "good();") && c.querySelectorAll("button").length === 1 && c.querySelector("button").textContent === "Stage it for review in Forge" &&
      st(p, "MY_CELLS") === "active" && !/nobody asked|Module proposal:|Nothing was changed/.test(a.text) && !p.acts, a.text];
  });
  await check("the tap stages it once, through Chat's own staging and its own card; nothing is activated", async function () {
    var p = await start(), a = await say(p, "Tidy the module MY_CELLS", [P("MY_CELLS", "good();")]), b = a.cards[0].querySelector("button"), seen = [], own = p.L.forge.stage;
    p.L.forge.stage = function (n, t, w) { seen.push([n, t, w]); return own.apply(this, arguments); };
    b.click(); b.click();
    return [seen.length === 1 && seen[0].join("|") === ["MY_CELLS", mod("MY_CELLS", "good();"), "proposed in chat"].join("|") && st(p, "MY_CELLS") === "staged" && b.disabled && !p.acts &&
      p.log.lastChild.textContent.indexOf("Module proposal: MY_CELLS") === 0 && p.log.lastChild.textContent.indexOf(T.PROPOSED) > 0, [seen, p.log.lastChild.textContent]];
  });
  await check("a block Forge refuses: the tap says so and stages nothing", async function () {
    var p = await start(), a = await say(p, "Change the module MY_CELLS", [P("MY_CELLS", "var a = [;")]);
    a.cards[0].querySelector("button").click();
    return [st(p, "MY_CELLS") === "active" && /Rejected by the gate/.test(p.log.lastChild.textContent), p.log.lastChild.textContent];
  });
  await check("questions later in the same chat, a new name, a module not active: still a card, without the sentence of an active one", async function () {
    var p = await start(), b, c;
    await say(p, "What does my Water tile do?", ["It shows w."]);
    b = await say(p, "What is a gable?", ["The end of a roof.\n" + P("WORD_BOX")]);
    await say(p, "Thanks", ["Good."]);
    c = await say(p, "What is 12 times 8?", [P("ODD_CELLS", "x();") + "\n" + P("WORD_BOX")]);
    return [b.cards.length === 1 && c.cards.length === 2 && st(p, "WORD_BOX") === "none" && st(p, "ODD_CELLS") === "inactive" && !/Staging it stops/.test(b.text + c.text), [b.text, c.text]];
  });
  await check("a run of the bench in between does not make the chat forget that a text was shown", async function () {
    var p = await start(), b;
    await say(p, "What does my Water tile do?", ["It shows w."]);
    p.replies.push("96"); await p.L.CHAT.converse(["What is 12 times 8?"], {});
    b = await say(p, "Go on", [P("WORD_BOX")]);
    return [b.cards.length === 1 && st(p, "WORD_BOX") === "none", b.text];
  });
  await check("thirty blocks, and one block round another: none is left for Chat to stage", async function () {
    var p = await start(), s = "PROPOSE MODULE: OUTER\n" + P("INNER") + "\n" + mod("OUTER") + "END PROPOSAL", i, a;
    for (i = 0; i < 30; i++) s = P("Y_" + i, "y" + i + "();") + "\n" + s;
    a = await say(p, "What does my Water tile do?", [s]);
    return [Object.keys(p.L.forge.overlays()).length === 2 && a.cards.length > 30 && !/Module proposal:/.test(a.text), a.cards.length];
  });
  await check("bold, fenced, without END PROPOSAL: read, on a card, and what is staged passes Forge's gate", async function () {
    var b = P("MY_CELLS", "good();"), out = [], i, p, a, f = [b.replace(/^(PROPOSE.*)$/m, "**$1**"), "```js\n" + b + "\n```", b.replace("\nEND PROPOSAL", ""), b.replace("PROPOSE MODULE", "Propose module").replace("END PROPOSAL", "END"),
      b.replace("MY_CELLS\n", "MY_CELLS\n```js\n").replace("\nEND PROPOSAL", "\n```\nEND PROPOSAL")];
    for (i = 0; i < f.length; i++) {
      p = await start(); a = await say(p, "Change the module MY_CELLS", [f[i]]);
      if (a.cards.length === 1) a.cards[0].querySelector("button").click();
      out.push(a.cards.length + st(p, "MY_CELLS") + /```/.test(p.L.forge.overlays().MY_CELLS.text) + /wrote no/.test(a.text));
    }
    return [out.every(function (x) { return x === "1stagedfalsefalse"; }), out];
  });
  await check("without FORGE_STAGE_ASK: not staged, and the person is told so", async function () {
    var p = await start(T.cut(T.JS, ["FORGE_STAGE_ASK"])), a = await say(p, "Change the module MY_CELLS", ["Done.\n" + P("MY_CELLS", "good();")]);
    return [!a.cards.length && st(p, "MY_CELLS") === "active" && /The AI proposes a module, MY_CELLS\..*has not staged this by itself.*missing from this copy\. Nothing is staged\./.test(a.text), a.text];
  });
  await check("a run of 40, 41, 42, 150 signs stands inside longer marks; of 300, the text is not shown and that is said", async function () {
    var out = [], i, n = [40, 41, 42, 150, 300], p, l, f;
    for (i = 0; i < n.length; i++) {
      p = await start(null, [["Score", "<p>\n" + gt(n[i]) + "\nx</p>"]]);
      p.L.store.set("forge.overlays", { ODD_CELLS: ov(mod("ODD_CELLS", "/*\n" + gt(n[i]) + "\n*/"), "inactive") });
      l = p.L.madeTile.lookLines("What does my Score tile do?"); f = p.L.forgeLook.lines("What does the module ODD_CELLS do?");
      out.push([l, f].every(function (s) { return n[i] > 200 ? /more than 200 < or > signs, so Lantern does not show its text/.test(s) && s.indexOf(gt(n[i])) < 0 : s.indexOf("\n" + gt(n[i] + 1) + "\n") > 0 && s.indexOf(gt(n[i] + 2)) < 0; }));
    }
    return [out.every(Boolean), out];
  });
  await check("after a text was shown, a LOOK the question does not name is refused, with a true sentence; one it names is answered", async function () {
    var p = await start(), a = await say(p, "What does my Water tile do?", ["LOOK: made tile Diary", "It shows w."]);
    var sent = JSON.stringify(p.calls.filter(Boolean)), b, c;
    b = await say(p, "Compare my Water tile and my Diary tile", ["LOOK: made tile Water", "LOOK: made tile Diary", "One holds a secret."]);
    c = JSON.stringify(p.calls.filter(Boolean));
    return [sent.indexOf("secret: 42") < 0 && /The AI asked for .made tile Diary.; your question does not name it, so Lantern did not show or run it\./.test(a.text) &&
      sent.indexOf("The QUESTION does not name that, so Lantern did not show or run it.") > 0 && c.indexOf("secret: 42") > 0 && !/does not name it/.test(b.text), [a.text, b.text]];
  });
  await check("no module of this work holds a comment mark or a closing tag of html as such (it broke the built page)", async function () {
    var bad = ["AI_MADE_TILE", "MADE_TILE_CHAT", "MADE_TILE_ASK", "MADE_TILE_NAMED", "MADE_TILE_LOOK", "MADE_TILE_MENDS", "FORGE_LOOK", "FORGE_STAGE_ASK"].filter(function (n) { return /<!-{2}|-{2}>|<\/?script/i.test(T.code(T.JS, n)); });
    return [!bad.length, bad];
  });
  T.closeAll();
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
