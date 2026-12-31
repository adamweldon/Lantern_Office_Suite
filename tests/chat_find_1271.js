// chat_find_1271.js -- order c2 of 2026-12-30 (CHAT_FIND: the button "Find offline" beside Chat's Send, and Lantern's own
// lesson to open when no AI answered), written before it was built. agent/orders/2026-12-30-find/. The lookup is a
// scripted one (the contract of Lantern.findOffline, order c1), and at the end the page's own when it is built.
// Usage: node tests/chat_find_1271.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js");
var JS = T.JS, ok = T.ok, check = T.check, boot = T.boot, all = T.all, sleep = T.sleep;
var LABEL = "CHAT FIND";
var TITLE = "Look in Lantern's own lessons and help pages, with no AI";
var FAILED = "No AI answered. Lantern looked in its own lessons for your question:";
var WHOLE = "Read it here (all of it)", PARTLY = "Read the part that fits (there is more in it)";

function item(p, key, title, text, whole) { return { kind: "lesson", key: key, app: "repair", appName: "Repair", title: title, text: text, whole: whole, open: function () { p.opened.push(key); } }; }
// the page in Chat, with a scripted lookup: p.asked2 = what it was asked, p.opened = what was opened
async function chat(source, reply) {
  var p = await boot(source); p.looked = []; p.opened = [];
  p.reply = reply || { kind: "matches", sure: true, say: "THE SAY", catalog: null, items: [item(p, "a1", "First <b>lesson</b>", "line one\nline <i>two</i>", true), item(p, "a2", "Second", "some of it", false), item(p, "a3", "Third", "", false)] };
  p.real = p.L.findOffline;
  p.L.findOffline = { lookup: function (q) { p.looked.push(q); if (p.reply === "throw") throw new Error("broken"); var r = {}; for (var k in p.reply) r[k] = p.reply[k]; r.q = String(q || "").trim(); return r; } };
  p.L.chatTools.push({ id: "test", init: function (c) { p.api = c; } });
  await T.go(p, "chat");
  p.box = p.d.querySelector("[aria-label=Message]"); p.log = p.d.querySelector("[aria-label=Conversation]");
  p.cards = function () { return all(p.log, "section.cf-found"); };
  p.find = T.button(p.box.parentNode, "Find offline");
  p.press = function () { if (!p.find) throw new Error("no button Find offline beside Send"); p.find.click(); };
  p.send = async function (q) { p.box.value = q; T.button(p.box.parentNode, "Send").click(); for (var i = 0; i < 400 && p.api.busy(); i++) await sleep(25); await sleep(80); };
  return p;
}

(async function () {
  ok("CHAT_FIND is in the file", T.has(JS, "CHAT_FIND"));
  await check("a button Find offline stands beside Send, once, and says what it does", async function () {
    var p = await chat(JS), b = all(p.box.parentNode, "button").filter(function (x) { return x.textContent === "Find offline"; });
    return [b.length === 1 && b[0].title === TITLE, [b.length, b[0] && b[0].title]];
  });
  await check("pressed: what is in the box is looked up, shown in the conversation, and stays in the box; no AI is asked", async function () {
    var p = await chat(JS), n = 0; p.L.aiRoute = function () { n++; return Promise.reject(new Error("no")); };
    p.box.value = " inner tube "; p.press(); await sleep(50);
    var c = p.cards();
    return [p.looked.length === 1 && p.looked[0] === " inner tube " && c.length === 1 && c[0] === p.log.lastElementChild && p.box.value === " inner tube " && n === 0 && c[0].getAttribute("tabindex") === "-1" && p.d.activeElement === c[0], [p.looked, c.length, p.box.value, n]];
  });
  await check("the card: the words looked up, what Lantern says, a button for each entry with its tile, its text to unfold", async function () {
    var p = await chat(JS); p.box.value = "inner <u>tube</u>"; p.press();
    var c = p.cards()[0], b = all(c, "button.cf-open").map(function (x) { return x.textContent; }), s = all(c, "details > summary").map(function (x) { return x.textContent; }), t = all(c, "details .cf-text").map(function (x) { return x.textContent; });
    return [c.querySelector(".cf-q").textContent === "Find offline: inner <u>tube</u>" && c.querySelector(".cf-say").textContent === "THE SAY" && c.querySelector(".cf-say").getAttribute("role") === "status" &&
      JSON.stringify(b) === JSON.stringify(["First <b>lesson</b> (Repair)", "Second (Repair)", "Third (Repair)"]) && JSON.stringify(s) === JSON.stringify([WHOLE, PARTLY]) &&
      JSON.stringify(t) === JSON.stringify(["line one\nline <i>two</i>", "some of it"]) && !all(c, "u, i, details[open]").length, [b, s, t]];
  });
  await check("a tap on an entry opens it, and only then", async function () {
    var p = await chat(JS); p.press(); var none = p.opened.length; all(p.cards()[0], "button.cf-open")[1].click();
    return [none === 0 && p.opened.join() === "a2", [none, p.opened]];
  });
  await check("an entry with no tile of its own is named alone; an entry that throws when opened breaks nothing", async function () {
    var p = await chat(JS); p.reply.items = [item(p, "x", "Alone", "", false)]; p.reply.items[0].appName = ""; p.reply.items[0].open = function () { throw new Error("gone"); };
    p.press(); var b = p.cards()[0].querySelector("button.cf-open"); b.click();
    return [b.textContent === "Alone" && !p.errs.length, [b.textContent, p.errs]];
  });
  await check("a help page named after its tile does not say it twice", async function () {
    var p = await chat(JS); p.reply.items = [item(p, "x", "Repair", "", false)]; p.press();
    var t = p.cards()[0].querySelector("button.cf-open").textContent; return [t === "Repair", t];
  });
  await check("kind about: Lantern's own catalog card is in it, with its buttons", async function () {
    var p = await chat(JS); p.reply = { kind: "about", sure: false, say: "S", items: [], catalog: p.L.suite.catalog("what can Lantern do") }; p.press();
    var c = p.cards()[0]; return [!!c.querySelector(".suite-card") && all(c, ".suite-card button").length > 20, all(c, ".suite-card button").length];
  });
  await check("a lookup that throws: said, and the page goes on", async function () {
    var p = await chat(JS); p.reply = "throw"; p.press(); var t = p.log.lastElementChild.textContent;
    return [t === "Lantern could not read its own list. Open a tile from Home to see its lessons." && !p.errs.length, [t, p.errs]];
  });

  // --- no AI answered -----------------------------------------------------------------------------------------------
  await check("Send with no AI there: the failure as today, then Lantern's own lessons to open", async function () {
    var p = await chat(JS); await p.send("How do I patch an inner tube?");
    var c = p.cards(), k = all(p.log, "*").filter(function (n) { return n.parentNode === p.log; }), fail = k.filter(function (n) { return /^Could not reach the model: offline/.test(n.textContent); })[0], line = c[0] && c[0].previousElementSibling;
    return [p.looked.join() === "How do I patch an inner tube?" && c.length === 1 && !!fail && !!(fail.compareDocumentPosition(c[0]) & 4) && !!line && line.textContent === FAILED && c[0] === p.log.lastElementChild && p.d.activeElement !== c[0], [p.looked, c.length, line && line.textContent]];
  });
  await check("...not when Lantern is not sure the lesson is about it: the failure stands alone, as today", async function () {
    var p = await chat(JS); p.reply.sure = false; await p.send("What is the capital of Kenya?");
    return [p.looked.length === 1 && !p.cards().length && p.log.textContent.indexOf(FAILED) < 0 && /Could not reach the model/.test(p.log.textContent), [p.looked, p.cards().length]];
  });
  await check("...nor when the AI answered", async function () {
    var p = await chat(JS); p.L.aiRoute = function () { return Promise.resolve("ANSWER: Use a patch."); }; await p.send("How do I patch an inner tube?");
    return [!p.looked.length && !p.cards().length && /Use a patch/.test(p.log.textContent) && T.has(JS, "CHAT_FIND"), [p.looked, p.cards().length]];
  });
  await check("...nor when it had answered in part before it was lost", async function () {
    var p = await chat(JS), n = 0; p.L.aiRoute = function () { return ++n === 1 ? Promise.resolve("= 2+2") : Promise.reject(new Error("lost")); }; await p.send("How much is 2+2?");
    return [n === 2 && !p.cards().length && /Could not reach the model: lost/.test(p.log.textContent) && T.has(JS, "CHAT_FIND"), [n, p.cards().length]];
  });
  await check("...nor while a document is attached (the question is about that)", async function () {
    var p = await chat(JS); p.L.textReader = p.L.textReader || {}; p.L.textReader.attached = { title: "x" }; await p.send("How do I patch an inner tube?");
    return [!p.cards().length && T.has(JS, "CHAT_FIND"), p.cards().length];
  });
  await check("...and a broken lookup there changes nothing", async function () {
    var p = await chat(JS); p.reply = "throw"; await p.send("How do I patch an inner tube?");
    return [p.looked.length === 1 && !p.cards().length && /Could not reach the model/.test(p.log.lastElementChild.previousElementSibling.textContent + p.log.lastElementChild.textContent) && !p.errs.length, [p.looked, p.errs]];
  });
  await check("Chat's turn without a page (the bench): the same record or the same error, nothing looked up", async function () {
    var p = await chat(JS), a = await p.L.CHAT.converse(["How do I patch an inner tube?"], { call: function () { return Promise.resolve("ANSWER: x"); } }), err = "";
    var mine = new Error("mine"); try { await p.L.CHAT.turn([], "How do I patch an inner tube?", {}, { headless: true, call: function () { return Promise.reject(mine); } }); } catch (e) { err = e; }
    return [a.turns.length === 1 && a.turns[0].final === "ANSWER: x" && err === mine && !p.looked.length && T.has(JS, "CHAT_FIND"), [a.turns.length, String(err), p.looked]];
  });
  await check("hold: the messages sent and the history are the same with the module cut out", async function () {
    async function run(src) {
      var p = await chat(src), sent = []; p.L.aiRoute = function (m) { sent.push(JSON.stringify(m)); return sent.length === 1 ? Promise.reject(new Error("off")) : Promise.resolve("ANSWER: Use a patch."); };
      await p.send("How do I patch an inner tube?"); await p.send("And a tyre?"); return sent;
    }
    var a = await run(JS), b = await run(T.cut(JS, ["CHAT_FIND"]));
    return [a.length >= 2 && JSON.stringify(a) === JSON.stringify(b), [a.length, b.length]];
  });
  await check("hold: without FIND_OFFLINE there is no button and Chat works", async function () {
    var p = await boot(T.cut(JS, ["FIND_OFFLINE"])); await T.go(p, "chat");
    var b = p.d.querySelector("[aria-label=Message]"); return [!p.errs.length && !!b && !T.button(b.parentNode, "Find offline"), p.errs];
  });
  await check("both orders together: a choking child, no AI, Send: the Choking lesson is there to open and to read whole", async function () {
    var p = await chat(JS); p.L.findOffline = p.real; await p.send("my son is choking");
    var c = p.cards()[0]; if (!c) return [false, "no card"];
    var b = c.querySelector("button.cf-open"), sum = c.querySelector("summary").textContent; b.click();
    var ov = p.d.querySelector(".lesson-overlay");
    return [b.textContent === "Choking (Health)" && sum === WHOLE && !!ov && /Choking/.test(ov.textContent), [b.textContent, sum, !!ov]];
  });
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
