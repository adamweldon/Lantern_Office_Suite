// resources_chip.js -- the line while the AI is set aside, and every sentence true (1.24.52, order p1), written
// before the code. Adam's try of 1.24.51 (Windows, Chrome, the built-in engine, a 35B on an NVIDIA card): "the popup
// never goes away that says bring the ai back" -- a large card in the lower right lay over the Program monitor and the
// Project panel for as long as Video was open -- and Task Manager still showed 15.3 of 16 GB of the card's memory held
// after the AI was set aside, so "so the graphics card is free for it" was not true.
// The contract (the lead's rulings, plan52/card.json "spec"):
//   - While set aside: one short line (a chip), id "lantern-resource-bar" kept, class "lr-aside", role "status", in the
//     shell's header bar (header.bar) when there is one, never fixed or absolutely placed over the tile; its words
//     "The AI is set aside while <Tile> is open." and, only when Lantern.llm.state().held is the number 0,
//     " Its model is off the graphics card."; two buttons: "Bring the AI back" and a close button (text "\u00d7",
//     aria-label "Close this note"). Closing it brings nothing back and it does not come again for that tile until
//     the setting aside ends; Escape inside it closes it; it never takes the focus; closed by keyboard, the focus
//     goes to a button of the header that is still there. Made by the module RESOURCE_CHIP
//     (Lantern.resourceChip = {show(app), hide()}), which RESOURCE_PROMPT calls (feature-detected).
//   - The first card stays (role "dialog", three buttons, Escape is "Keep both running"), and goes when answered.
//   - No sentence of RESOURCE_NEEDS, RESOURCE_PROMPT or RESOURCE_CHIP says the card is free; the held sentence is
//     "The AI is set aside while Video is open. Choose Bring the AI back, or leave Video, to use the AI again."
// jsdom runs Lantern's classic script with a stand-in Lantern.llm (as tests/resources.js does), and the real
// RESOURCE_NEEDS and ENGINE_ONE.
// Usage: node tests/resources_chip.js [inner html]     (CHIP_VERBOSE=1 prints every check)
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var SRC = process.argv[2] || path.join(ROOT, "src", "lantern.inner.html");
var inner = fs.readFileSync(SRC, "utf8");
var JSM = inner.match(/<script>\n([\s\S]*?)\n<\/script>/);
if (!JSM) { console.log("FAIL the candidate has no classic <script> block: " + SRC); console.log("1 RESOURCES CHIP CHECK(S) FAILED"); process.exit(1); }
var JS = JSM[1];
var fails = 0, passes = 0, part = "", t0 = Date.now();
function J(x) { try { return JSON.stringify(x); } catch (e) { return String(x); } }
function ok(name, cond, info) {
  if (cond) { passes++; if (process.env.CHIP_VERBOSE) console.log("pass [" + part + "] " + name); }
  else { fails++; console.log("FAIL [" + part + "] " + name + (info === undefined ? "" : "  -- got: " + String(typeof info === "string" ? JSON.stringify(info) : J(info)).slice(0, 600))); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var UNHANDLED = [];
process.on("unhandledRejection", function (r) { UNHANDLED.push(String((r && r.message) || r)); });

var WEB = "https://lantern.example.org/app/", MODEL = "Qwen3.5-35B-A3B-Q4_K_M.gguf";
var LINE = "The AI is set aside while Video is open.", OFF = " Its model is off the graphics card.";
var HELD_VIDEO = "The AI is set aside while Video is open. Choose Bring the AI back, or leave Video, to use the AI again.";
var CARD_BUTTONS = ["Set the AI aside while I use this", "Keep both running", "Open the AI tile"];

function makeLlm(st) {
  var counts = { unload: 0, warm: 0 }, fns = [];
  var state = { gpu: true, adapter: "Stand-in GPU", error: "", model: MODEL, bytes: 0, chat: true, context: 4096, vision: "", engine: "gpu",
    busy: false, msg: "", mem: null, weights: true, reading: null, list: [] };
  for (var k in (st || {})) state[k] = st[k];
  var llm = {
    ready: true,
    state: function () { return JSON.parse(JSON.stringify(state)); },
    onChange: function (fn) { fns.push(fn); },
    folders: { supported: function () { return false; }, list: function () { return Promise.resolve([]); }, add: function () { return Promise.resolve(0); }, forget: function () { return Promise.resolve(); } },
    check: function () { return Promise.resolve(null); }, use: function () { return Promise.resolve(); }, loadFiles: function () { return Promise.resolve(); },
    contexts: function () { return []; }, setContext: function () { return Promise.resolve(); },
    warm: function () { counts.warm++; return Promise.resolve(); },
    unload: function () { counts.unload++; return Promise.resolve(); },
    chat: function () { return Promise.resolve("answer"); }
  };
  var spec = { ready: function () { return !!state.model; }, label: function () { return state.model; }, canSee: function () { return false; },
    complete: function () { return Promise.resolve("answer"); } };
  return { llm: llm, spec: spec, counts: counts, state: state, fire: function () { fns.slice().forEach(function (f) { try { f(); } catch (e) { } }); } };
}
function boot(o) {
  o = o || {};
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 300)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: WEB, runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window;
  w.fetch = function () { return Promise.reject(new TypeError("Failed to fetch")); };
  var S = makeLlm(o.llmState), evalErr = null;
  try { w.eval(o.js || JS); } catch (e) { evalErr = String((e && e.message) || e); }
  var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
  if (w.Lantern) {
    w.Lantern.llm = S.llm;
    if (w.Lantern.ai && w.Lantern.ai.register) w.Lantern.ai.register("webgpu", S.spec);
    w.dispatchEvent(new w.Event("lantern:llm"));
  }
  return { w: w, d: w.document, L: w.Lantern, S: S, errs: errs, evalErr: evalErr, close: function () { try { w.close(); } catch (e) { } } };
}
function withoutModule(js, name) {
  var a = js.indexOf("// MODULE: " + name + " - START"), b = js.indexOf("// MODULE: " + name + " - END");
  if (a < 0 || b < 0 || b < a) return null;
  var e = js.indexOf("\n", b);
  return js.slice(0, js.lastIndexOf("\n", a) + 1) + js.slice(e < 0 ? js.length : e + 1);
}
function moduleText(name) {
  var a = inner.indexOf("// MODULE: " + name + " - START"), b = inner.indexOf("// MODULE: " + name + " - END");
  return a >= 0 && b > a ? inner.slice(a, inner.indexOf("\n", b) + 1) : null;
}
function card(B) { return B.d.getElementById("lantern-resource-card"); }
function chips(B) { return B.d.querySelectorAll("[id=\"lantern-resource-bar\"]"); }
function chip(B) { return chips(B)[0] || null; }
function trim(s) { return String(s).replace(/\s+/g, " ").replace(/^\s+|\s+$/g, ""); }
function words(n) {   // the chip's words without its buttons
  if (!n) return null;
  var c = n.cloneNode(true), bs = c.querySelectorAll("button");
  for (var i = 0; i < bs.length; i++) bs[i].parentNode.removeChild(bs[i]);
  return trim(c.textContent);
}
function btns(n) { return n ? Array.prototype.slice.call(n.querySelectorAll("button")) : []; }
function btn(n, t) { return btns(n).filter(function (b) { return trim(b.textContent) === t; })[0] || null; }
function closer(n) { return btns(n).filter(function (b) { return /^Close/.test(b.getAttribute("aria-label") || ""); })[0] || null; }
function key(B, target, k, code) {
  var e = new B.w.KeyboardEvent("keydown", { key: k, keyCode: code, bubbles: true, cancelable: true });
  target.dispatchEvent(e);
}
function held(B) { try { return B.L.engineOne.held(); } catch (e) { return null; } }
function asideFor(B) { try { return B.L.resources.asideFor(); } catch (e) { return null; } }
async function go(B, h) { B.w.location.hash = h; await sleep(200); }
async function setAside(B) {   // open Video, take the card's first choice
  await go(B, "#video");
  var c = card(B);
  if (c && btn(c, CARD_BUTTONS[0])) btn(c, CARD_BUTTONS[0]).click();
  await sleep(150);
  return !!c;
}

async function main() {
  // ------------------------------------------------------------------------------------------- T: the words
  part = "T";
  ["RESOURCE_NEEDS", "RESOURCE_PROMPT"].forEach(function (m) { ok("the candidate has the module " + m, !!moduleText(m), "markers not found"); });
  ok("the candidate has the new module RESOURCE_CHIP (its \"// MODULE: RESOURCE_CHIP - START\" and \"- END\" lines)", !!moduleText("RESOURCE_CHIP"), "markers not found");
  ["RESOURCE_NEEDS", "RESOURCE_PROMPT", "RESOURCE_CHIP"].forEach(function (m) {
    var t = moduleText(m) || "", bad = t.match(/[^.\x22]*\b(card is free|is free for|free for the tiles|graphics card is free)[^.\x22]*/);
    ok(m + " has no sentence that says the graphics card is free", !!t && !bad, bad ? bad[0].slice(0, 200) : "module missing");
    ok(m + " is under 10,000 characters (" + t.length + ")", !!t && t.length < 10000, t.length);
  });
  var tp = moduleText("RESOURCE_PROMPT") || "";
  ok("RESOURCE_PROMPT no longer builds the set-aside line itself (no \"lr-bar\" and no \"lantern-resource-bar\" in it): RESOURCE_CHIP does",
    !!tp && tp.indexOf("lantern-resource-bar") < 0 && tp.indexOf("lr-bar") < 0, "still there");
  var tc = moduleText("RESOURCE_CHIP") || "";
  ok("RESOURCE_CHIP is ES5 (no =>, let, const, template literals) and has no non-ASCII character", !!tc && !/=>|\blet\s|\bconst\s|`/.test(tc) && !/[^\x00-\x7f]/.test(tc), "module missing or not ES5");

  // ------------------------------------------------------------------------------------------- C: the chip
  part = "C";
  var B = boot();
  await sleep(40);
  ok("boot clean", !B.evalErr && B.errs.length === 0, [B.evalErr, B.errs]);
  var RC = B.L && B.L.resourceChip;
  ok("Lantern.resourceChip has show and hide (functions)", !!RC && typeof RC.show === "function" && typeof RC.hide === "function", RC ? Object.keys(RC) : "missing");
  ok("at the home screen: no chip", chips(B).length === 0, chips(B).length);
  var hadCard = await setAside(B);
  ok("#video with the model on the card: the card came, and its first choice set the AI aside (asideFor \"video\")", hadCard && asideFor(B) === "video", [hadCard, asideFor(B)]);
  ok("the held sentence is word for word " + J(HELD_VIDEO), (function () { try { return B.L.engineOne.why(); } catch (e) { return null; } })() === HELD_VIDEO,
    (function () { try { return B.L.engineOne.why(); } catch (e) { return String(e); } })());
  var c = chip(B);
  ok("while set aside: exactly one chip (id \"lantern-resource-bar\")", chips(B).length === 1, chips(B).length);
  ok("the chip has class \"lr-aside\" and role \"status\" (not a dialog)", !!c && c.classList.contains("lr-aside") && c.getAttribute("role") === "status", c && [c.className, c.getAttribute("role")]);
  ok("the chip sits in the shell's header bar (header.bar)", !!c && !!c.closest && !!c.closest("header.bar"), c && c.parentNode && (c.parentNode.tagName + "." + c.parentNode.className));
  ok("the chip is not inside the tile (<main>)", !!c && !c.closest("main"), "");
  var cs = c ? B.w.getComputedStyle(c) : null;
  ok("the chip is not placed over the page (its position is neither fixed nor absolute)", !!cs && cs.position !== "fixed" && cs.position !== "absolute", cs && cs.position);
  ok("the chip's words, with Lantern.llm.state() telling no held: " + J(LINE), words(c) === LINE, words(c));
  ok("the chip has exactly two buttons: \"Bring the AI back\" and a close button (text \"\\u00d7\", aria-label \"Close this note\")",
    btns(c).length === 2 && !!btn(c, "Bring the AI back") && !!closer(c) && trim(closer(c).textContent) === "\u00d7" && closer(c).getAttribute("aria-label") === "Close this note",
    btns(c).map(function (b) { return [trim(b.textContent), b.getAttribute("aria-label")]; }));
  ok("both buttons are type=\"button\"", btns(c).length === 2 && btns(c).every(function (b) { return b.getAttribute("type") === "button"; }), btns(c).map(function (b) { return b.getAttribute("type"); }));
  ok("the chip did not take the focus", !!c && !c.contains(B.d.activeElement), B.d.activeElement && B.d.activeElement.outerHTML.slice(0, 120));
  ok("the card went when it was answered", !card(B), "still there");
  // held: what the engine says it still holds on the card
  B.S.state.weights = false; B.S.state.held = 0; B.S.fire(); await sleep(80);
  ok("state().held 0 (a clean unload): the words become " + J(LINE + OFF), words(chip(B)) === LINE + OFF, words(chip(B)));
  ok("...still one chip", chips(B).length === 1, chips(B).length);
  B.S.state.held = 15300000000; B.S.fire(); await sleep(80);
  ok("state().held above 0 (15.3 GB still held, Adam's Task Manager): no claim about the card, the words are " + J(LINE), words(chip(B)) === LINE, words(chip(B)));
  B.S.state.held = "0"; B.S.fire(); await sleep(80);
  ok("state().held the string \"0\" (not a number): no claim", words(chip(B)) === LINE, words(chip(B)));
  delete B.S.state.held; B.S.fire(); await sleep(80);
  ok("state().held absent again: no claim", words(chip(B)) === LINE, words(chip(B)));
  B.S.state.held = 0; B.S.fire(); await sleep(60);
  var st0 = B.L.llm.state; B.L.llm.state = function () { throw new Error("state broken"); }; B.S.fire(); await sleep(60);
  ok("state() that throws: no claim, no error", words(chip(B)) === LINE && B.errs.length === 0, [words(chip(B)), B.errs]);
  B.L.llm.state = st0; B.S.fire(); await sleep(60);
  // close
  var x = closer(chip(B)), wb = B.S.counts.warm;
  if (x) x.click();
  await sleep(80);
  ok("the close button takes the chip away", chips(B).length === 0, chips(B).length);
  ok("...and brings nothing back (asideFor still \"video\", the engine still held, warm not called)", asideFor(B) === "video" && held(B) === true && B.S.counts.warm === wb, [asideFor(B), held(B), B.S.counts.warm - wb]);
  B.S.fire(); B.w.dispatchEvent(new B.w.Event("lantern:llm")); B.w.dispatchEvent(new B.w.HashChangeEvent("hashchange")); B.S.state.held = 7; B.S.fire(); await sleep(120);
  ok("...and it does not come back for Video while the AI stays set aside (engine changes, lantern:llm, hashchange)", chips(B).length === 0 && !card(B), [chips(B).length, !!card(B)]);
  // leaving: the AI comes back (as before); then Video again, set aside again: the chip comes again
  await go(B, "#writer");
  ok("leaving Video brings the AI back (asideFor \"\", not held) and no chip", asideFor(B) === "" && held(B) === false && chips(B).length === 0, [asideFor(B), held(B), chips(B).length]);
  B.S.state.weights = true; delete B.S.state.held;
  var again = await setAside(B);
  ok("Video again, set aside again: the chip comes again (closing it held only for that setting aside)", again && chips(B).length === 1 && words(chip(B)) === LINE, [again, chips(B).length, words(chip(B))]);
  // Bring the AI back
  var bb = btn(chip(B), "Bring the AI back");
  if (bb) bb.click();
  await sleep(100);
  ok("\"Bring the AI back\": the AI is back (asideFor \"\", not held), the chip is gone", !!bb && asideFor(B) === "" && held(B) === false && chips(B).length === 0, [asideFor(B), held(B), chips(B).length]);
  B.S.fire(); await sleep(80);
  ok("...and the card does not come straight back for Video", !card(B), "card back");
  ok("no error in the page (chip)", B.errs.length === 0, B.errs);
  B.close();

  // ------------------------------------------------------------------------------------------- K: keyboard
  part = "K";
  var K = boot();
  await sleep(40);
  await go(K, "#video");
  var kc = card(K);
  ok("the card: role \"dialog\", an aria-label, the three buttons in order, the first one focused", !!kc && kc.getAttribute("role") === "dialog" && !!kc.getAttribute("aria-label") &&
    J(btns(kc).map(function (b) { return trim(b.textContent); })) === J(CARD_BUTTONS) && K.d.activeElement === btns(kc)[0], kc && { role: kc.getAttribute("role"), label: kc.getAttribute("aria-label"), focus: K.d.activeElement && K.d.activeElement.textContent });
  var dsc = kc && kc.getAttribute("aria-describedby"), dn = dsc ? K.d.getElementById(dsc) : null;
  ok("the card has aria-describedby naming the element that holds its sentence (read with the dialog)", !!dn && kc.contains(dn) && trim(dn.textContent).length > 20, dsc);
  if (kc && btn(kc, CARD_BUTTONS[0])) btn(kc, CARD_BUTTONS[0]).click();
  await sleep(150);
  var kchip = chip(K), kx = closer(kchip);
  if (kx) { kx.focus(); key(K, kx, "Escape", 27); }
  await sleep(80);
  ok("Escape with the focus in the chip closes it (and brings nothing back)", !!kx && chips(K).length === 0 && asideFor(K) === "video", [chips(K).length, asideFor(K)]);
  var ae = K.d.activeElement;
  ok("...and the focus goes to a button of the header that is still there (not lost to the body)", !!ae && ae !== K.d.body && ae.isConnected && ae.tagName === "BUTTON" && !!ae.closest("header.bar"),
    ae && ae.outerHTML.slice(0, 120));
  await go(K, "");
  ok("no error in the page (keyboard)", K.errs.length === 0, K.errs);
  K.close();

  // ------------------------------------------------------------------------------------------- S: the AI tile's section
  part = "S";
  var P = boot({ llmState: { weights: false } });
  await sleep(40);
  try { P.L.ai.setChoice("webgpu"); } catch (e) { }
  await go(P, "#ai"); await sleep(150);
  var sec = (function () { var hs = P.d.querySelectorAll(".la-sec > h3"); for (var i = 0; i < hs.length; i++) if (/^This computer and the AI/.test(hs[i].textContent)) return hs[i].parentNode; return null; })();
  ok("the AI tile's section \"This computer and the AI\" is there", !!sec, "");
  ok("...it says the tile whose need Lantern sees no clash for in those words: \"Video: ... Lantern sees no clash now.\"", !!sec && /Lantern sees no clash now\./.test(sec.textContent), sec && sec.textContent.slice(0, 600));
  ok("...and says nothing of the card being free", !!sec && !/\bfree\b/i.test(sec.textContent), sec && (sec.textContent.match(/[^.]*\bfree\b[^.]*/i) || [""])[0]);
  ok("...nor that no model is on the graphics card (the engine says it unloaded; what the card still holds it may not say)", !!sec && !/no model is on the graphics card/i.test(sec.textContent), sec && sec.textContent.slice(0, 400));
  P.close();
  var Q = boot();
  await sleep(40);
  try { Q.L.ai.setChoice("server"); } catch (e) { }
  Q.S.state.weights = false;
  await go(Q, "#ai"); await sleep(150);
  var sq = (function () { var hs = Q.d.querySelectorAll(".la-sec > h3"); for (var i = 0; i < hs.length; i++) if (/^This computer and the AI/.test(hs[i].textContent)) return hs[i].parentNode; return null; })();
  ok("the AI on the kit's server: the section says so and nothing of the card being free", !!sq && /kit\u2019?'?s server/.test(sq.textContent) && !/\bfree\b/i.test(sq.textContent), sq && sq.textContent.slice(0, 300));
  Q.close();

  // ------------------------------------------------------------------------------------------- D: droppable
  part = "D";
  var noChip = withoutModule(JS, "RESOURCE_CHIP");
  ok("RESOURCE_CHIP can be taken out of the candidate", !!noChip, "markers not found");
  if (noChip) {
    var D1 = boot({ js: noChip });
    await sleep(40);
    var d1 = await setAside(D1);
    ok("without RESOURCE_CHIP: the card still works and sets the AI aside, no chip, no error", d1 && asideFor(D1) === "video" && chips(D1).length === 0 && !D1.evalErr && D1.errs.length === 0, [d1, asideFor(D1), chips(D1).length, D1.evalErr, D1.errs]);
    await go(D1, "#writer");
    ok("without RESOURCE_CHIP: leaving Video still brings the AI back", asideFor(D1) === "" && held(D1) === false, [asideFor(D1), held(D1)]);
    D1.close();
  }
  var noPrompt = withoutModule(JS, "RESOURCE_PROMPT");
  if (noPrompt) {
    var D2 = boot({ js: noPrompt });
    await sleep(40); await go(D2, "#video"); D2.S.fire(); await sleep(60);
    ok("without RESOURCE_PROMPT: no card, no chip, no error", !card(D2) && chips(D2).length === 0 && !D2.evalErr && D2.errs.length === 0, [!!card(D2), chips(D2).length, D2.evalErr, D2.errs]);
    D2.close();
  }
  var noNeeds = withoutModule(JS, "RESOURCE_NEEDS");
  if (noNeeds) {
    var D3 = boot({ js: noNeeds });
    await sleep(40);
    try { delete D3.L.resources; } catch (e) { }
    await go(D3, "#video"); D3.S.fire(); await sleep(60);
    var shown = null; try { if (D3.L.resourceChip) { D3.L.resourceChip.show("video"); shown = chips(D3).length; } } catch (e) { shown = "threw: " + e.message; }
    ok("without Lantern.resources: no card, and resourceChip.show(\"video\") does not throw", !card(D3) && typeof shown !== "string" && !D3.evalErr && D3.errs.length === 0, [!!card(D3), shown, D3.evalErr, D3.errs]);
    D3.close();
  }
  ok("no unhandled promise rejection", UNHANDLED.length === 0, UNHANDLED.slice(0, 4));
}
main().then(function () {
  console.log("(" + passes + " passed, " + fails + " failed; " + Math.round((Date.now() - t0) / 1000) + " s; " + path.relative(ROOT, SRC) + ")");
  console.log(fails ? fails + " RESOURCES CHIP CHECK(S) FAILED" : "ALL RESOURCES CHIP CHECKS PASS");
  process.exit(fails ? 1 : 0);
}, function (e) {
  console.log("FAIL [" + part + "] the test itself stopped: " + (e && e.stack ? e.stack.split("\n").slice(0, 4).join(" / ") : e));
  console.log((fails + 1) + " RESOURCES CHIP CHECK(S) FAILED");
  process.exit(1);
});
