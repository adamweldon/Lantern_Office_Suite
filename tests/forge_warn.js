// forge_warn.js -- order f1 (FORGE_APP, ASSIST_CHAT_VIEW: Forge says what an active module can do; only words are added),
// written before it was built. agent/orders/2026-12-28-tile-maker/ (SPEC2 section 2, F1 and F2; CHECKS2.md 28 to 31).
// What Forge and Chat's card did in 1.24.69 is kept in tests/fixtures/forge_warn_1269.json, made from that page with
//   RECORD=1 node tests/forge_warn.js
// Never record it again from a page that holds the new words: it is the "before".
// The record was made on 1.24.69; by the lead's ruling of 2026-12-28 the status string of two of its taps,
// "Deactivate" and "Remove overlay", was then corrected by hand (the old words were false).
// Usage: node tests/forge_warn.js [candidate inner source]
"use strict";
var fs = require("fs"), path = require("path");
var T = require("./made_tile_shared.js");
var check = T.check;
var LABEL = "FORGE WARN";
var MINE = ["FORGE_APP", "ASSIST_CHAT_VIEW"];
var FIX = path.join(__dirname, "fixtures", "forge_warn_1269.json");
T.need(LABEL, MINE);

function mod(name, fn) {
  return "// ===========================================================================\n// MODULE: " + name + " - START\n// Depends: FORMULA\n" +
    "// ===========================================================================\n(function () {\n  Lantern.formula.register(\"" + fn + "\", function (a) { return 2 * parseFloat(a[0]); });\n})();\n" +
    "// ===========================================================================\n// MODULE: " + name + " - END\n// ===========================================================================\n";
}
var PROOF = mod("PROOF_CELLS", "PROOFTWICE");
var REPLY = "Here it is.\nPROPOSE MODULE: PROOF_CELLS\n" + PROOF + "END PROPOSAL";
var BADREPLY = "PROPOSE MODULE: BAD_CELLS\n// MODULE: BAD_CELLS - START\n(function () { var a = [; })();\n// MODULE: BAD_CELLS - END\nEND PROPOSAL";
var ASK = "Propose a module that doubles a number";

// Forge reads the modules' text out of the page's own script: give the page one that holds it
async function start(o) {
  o = o || {};
  var src = o.source || T.JS;
  var p = await T.boot(src, { model: true, once: true, prefill: o.prefill, hash: o.hash });
  var s = p.d.createElement("script");
  s.type = "text/plain"; s.text = src;
  p.d.body.appendChild(s);
  if (p.L.ai && p.L.ai.detect) await p.L.ai.detect();
  return p;
}
function main(p) { return p.d.querySelector("main"); }
function buttons(p) { return T.all(p.d, "button"); }
function button(p, text) { return buttons(p).filter(function (b) { return b.textContent === text; })[0]; }
async function editor(p, name) {
  await T.go(p, "search");
  await T.go(p, "forge");
  var item = T.all(main(p), ".item").filter(function (i) { return i.querySelector(".t") && i.querySelector(".t").textContent === name; })[0];
  if (!item) throw new Error("no module " + name + " in Forge's list");
  item.querySelector("button").click();
}
async function propose(p, reply) {
  await T.go(p, "chat");
  p.replies.length = 0; p.replies.push(reply);
  var n = p.calls.length, q = p.d.querySelector("input[aria-label=\"Message\"]");
  q.value = ASK;
  button(p, "Send").click();
  for (var i = 0; i < 200 && !/Module proposal: /.test(main(p).textContent); i++) await T.sleep(20);
  await T.sleep(60);
  return p.calls.slice(n);
}
function card(p, name) {
  var b = T.all(main(p), "b").filter(function (x) { return x.textContent === "Module proposal: " + name; })[0];
  return b ? b.parentNode.parentNode : null;
}
// what stands there, the new warnings left out; numbers and times as #
function outline(root) {
  return T.all(root, "*").filter(function (e) { return e.id !== "forge-warn" && e.textContent !== T.PROPOSED; }).map(function (e) {
    var own = Array.prototype.filter.call(e.childNodes, function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join("");
    if (/^Overlay status:/.test(own)) own = own.split("\u00b7")[0];
    return e.tagName + "." + e.className + " " + own.replace(/\d+/g, "#");
  });
}
function states(p) {
  var o = p.L.forge.overlays();
  return Object.keys(o).sort().map(function (k) { return [k, o[k].status, o[k].note, o[k].prev === null ? "no prev" : "prev", o[k].text === PROOF ? "as proposed" : "other"].join(" "); });
}
// everything Forge and the card did for one proposal: staged, then every button of the editor in turn
async function trace(source) {
  var p = await start({ source: source }), out = {};
  out.requests = (await propose(p, REPLY)).map(function (r) { return r.messages; });
  out.card = card(p, "PROOF_CELLS") ? outline(card(p, "PROOF_CELLS")) : null;
  out.proposed = states(p);
  await editor(p, "PROOF_CELLS");
  out.editor = outline(main(p));
  var calls = [];
  Object.keys(p.L.forge).forEach(function (k) {
    var f = p.L.forge[k];
    if (typeof f === "function") p.L.forge[k] = function (a) { calls.push(k + (typeof a === "string" ? " " + a : "")); return f.apply(this, arguments); };
  });
  out.taps = ["Check", "Test & activate", "Save as staged", "Deactivate", "Roll back", "Remove overlay"].map(function (name) {
    calls.length = 0;
    var b = button(p, name), seen = [];
    if (!b) return [name, "no button"];
    b.click();
    T.all(main(p), "div").forEach(function (d) { if (/pre-wrap/.test(d.getAttribute("style") || "")) seen.push(d.textContent.replace(/\d+/g, "#")); });
    return [name, calls.slice(), states(p), seen];
  });
  return out;
}
function swapped(before) {
  var s = T.JS;
  MINE.forEach(function (n) {
    var now = T.moduleText(s, n);
    s = s.split(now).join(before.modules[n]);
  });
  return s;
}
function warnFor(p) {
  var w = p.d.getElementById("forge-warn"), ta = main(p).querySelector("textarea"), go = button(p, "Test & activate");
  return !!w && !!ta && !!go && w.textContent === T.FORGE && /\bdanger\b/.test(w.className) &&
    !!(ta.compareDocumentPosition(w) & 4) && !!(w.compareDocumentPosition(go) & 4) && !w.contains(go);
}

(async function () {
  if (process.env.RECORD) {
    var rec = { from: "1.24.69", modules: {} };
    MINE.forEach(function (n) { rec.modules[n] = T.moduleText(T.JS, n); });
    if (/forge-warn/.test(rec.modules.FORGE_APP)) throw new Error("this page holds the new words: it is no \"before\"");
    var tr = await trace(T.JS);
    delete tr.requests;
    rec.trace = tr;
    fs.writeFileSync(FIX, JSON.stringify(rec, null, 1) + "\n");
    T.closeAll();
    console.log("recorded " + FIX);
    return;
  }
  var before = JSON.parse(fs.readFileSync(FIX, "utf8"));

  // --- 28: the editor ---------------------------------------------------------------------------------------------
  await check("the editor of a built-in module holds F1 in #forge-warn, between the text box and Test & activate, before any tap", async function () {
    var p = await start();
    await editor(p, "WRITER_WORDS");
    return [warnFor(p), main(p).textContent.slice(0, 300)];
  });
  await check("the editor of a staged module holds it", async function () {
    var p = await start();
    p.L.forge.stage("PROOF_CELLS", PROOF, "x");
    await editor(p, "PROOF_CELLS");
    return [warnFor(p), p.d.getElementById("forge-warn") && p.d.getElementById("forge-warn").textContent];
  });
  await check("the editor of an active module holds it, once, and still after a tap", async function () {
    var p = await start();
    p.L.forge.stage("PROOF_CELLS", PROOF, "x"); p.L.forge.activate("PROOF_CELLS");
    await editor(p, "PROOF_CELLS");
    var a = warnFor(p);
    button(p, "Check").click();
    return [a && warnFor(p) && p.d.querySelectorAll("#forge-warn").length === 1, a];
  });

  // --- 29: the card -----------------------------------------------------------------------------------------------
  await check("the card of a staged proposal holds F2, after the muted line and before Review in Forge", async function () {
    var p = await start();
    await propose(p, REPLY);
    var c = card(p, "PROOF_CELLS");
    if (!c) return [false, "no card"];
    var w = T.all(c, "*").filter(function (e) { return e.textContent === T.PROPOSED; })[0], m = c.querySelector(".muted");
    var b = T.all(c, "button").filter(function (x) { return x.textContent === "Review in Forge"; })[0];
    return [!!w && !!m && !!b && /\bdanger\b/.test(w.className) && !!(m.compareDocumentPosition(w) & 4) && !!(w.compareDocumentPosition(b) & 4) &&
      p.L.forge.overlays().PROOF_CELLS.status === "staged", c.textContent];
  });
  await check("a proposal the gate rejected has no F2", async function () {
    var p = await start();
    await propose(p, BADREPLY);
    var c = card(p, "BAD_CELLS");
    return [!!c && /Rejected by the gate/.test(c.textContent) && c.textContent.indexOf(T.PROPOSED) < 0, c && c.textContent];
  });

  // --- 30: only words ----------------------------------------------------------------------------------------------
  MINE.forEach(function (n) {
    var old = before.modules[n].split("\n"), now = T.moduleText(T.JS, n).split("\n"), i = 0, added = [];
    now.forEach(function (l) { if (i < old.length && l === old[i]) i++; else added.push(l); });
    T.ok(n + ": without the added lines it is 1.24.69's, line for line", i === old.length && added.length <= 10, [old.length - i, old[i], added.length, added.slice(0, 3)]);
  });
  await check("staged, then each of the six buttons: the card, the editor, the calls of Lantern.forge and the overlays as recorded from 1.24.69", async function () {
    var got = await trace(T.JS), bad = ["card", "proposed", "editor", "taps"].filter(function (k) { return JSON.stringify(got[k]) !== JSON.stringify(before.trace[k]); });
    return [!bad.length, bad.map(function (k) { return [k, JSON.stringify(got[k]).slice(0, 300)]; })];
  });
  await check("no request to a model moves: the same as with 1.24.69's two modules in their place", async function () {
    var a = await start(), b = await start({ source: swapped(before) });
    var x = await propose(a, REPLY), y = await propose(b, REPLY);
    return [x.length === 1 && JSON.stringify(x.map(function (r) { return r.messages; })) === JSON.stringify(y.map(function (r) { return r.messages; })), [x.length, y.length]];
  });

  // --- 31: F1 is true -----------------------------------------------------------------------------------------------
  function works(p) { try { return p.L.formula.evaluate("PROOFTWICE(4)") === 8; } catch (e) { return false; } }
  await check("after activate it runs again at the next start; after deactivate it does not; with ?safe=1 none does", async function () {
    var p = await start();
    p.L.forge.stage("PROOF_CELLS", PROOF, "x");
    var staged = works(p);
    p.L.forge.activate("PROOF_CELLS");
    var on = T.disk(p, "forge.overlays"), a = await start({ prefill: { "forge.overlays": on } }), safe = await start({ prefill: { "forge.overlays": on }, hash: "?safe=1" });
    p.L.forge.deactivate("PROOF_CELLS");
    var b = await start({ prefill: { "forge.overlays": T.disk(p, "forge.overlays") } });
    return [!staged && works(a) && !works(safe) && safe.L.forge.safeMode === true && !works(b), [staged, works(a), works(safe), works(b)]];
  });
  await T.cutEach(MINE, T.JS);
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
