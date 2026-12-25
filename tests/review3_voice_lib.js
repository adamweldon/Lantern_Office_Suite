// what tests/review3_voice_chat_1267.js drives the page with: the whole page in jsdom, a stand-in model, sound card and microphone.
"use strict";
var J = require("jsdom"), K = require("./voice_kit_1267.js"), M = module.exports = {}, LONG = 30000, wait = K.wait;
M.K = K;
M.cut = function (names, src) { return names.reduce(function (t, m) { var a = t.indexOf("// MODULE: " + m + " - START\n"), e = "// MODULE: " + m + " - END\n", b = t.indexOf(e); if (a < 0 || b < 0) throw Error("no module " + m); return t.slice(0, a) + t.slice(b + e.length); }, src || K.src); };
M.until = function (f, ms) { return K.until(f, ms || LONG); };
// o: mute (the words are kept, nothing is spoken), device [[name, lang]], before(w)
M.page = async function (src, o) {
  o = o || {};
  var s = { errs: [], asked: [], bodies: [], queue: [], says: [], delay: 0, adds: 0 }, vc = new J.VirtualConsole();
  vc.on("jsdomError", function (e) { var m = String(e.detail && e.detail.message || e.message); if (!/Not implemented/.test(m)) s.errs.push(m.slice(0, 200)); });
  var w = s.w = new J.JSDOM(src || K.src, { url: "https://example.org/", runScripts: "dangerously", pretendToBeVisual: true, virtualConsole: vc, beforeParse: function (x) {
    x.scrollTo = function () {}; K.sound(x, o.ms); K.mic(x); if (o.device) K.device(x, o.device, o.how); if (o.before) o.before(x);
    var P = x.EventTarget.prototype, add = P.addEventListener, off = P.removeEventListener;
    P.addEventListener = function () { if (this === undefined || this === x || this === x.document) s.adds++; return add.apply(this, arguments); };
    P.removeEventListener = function () { if (this === undefined || this === x || this === x.document) s.adds--; return off.apply(this, arguments); };
    // jsdom loses margin-left:auto after margin: put back as a browser has it
    var attr = x.Element.prototype.setAttribute; x.Element.prototype.setAttribute = function (k, v) { attr.apply(this, arguments); if (k === "style" && /margin-left:auto/.test(v)) this.style.marginLeft = "auto"; };
    x.fetch = function (u, f) { var b = null; try { b = JSON.parse(f.body); } catch (e) { /* not a question */ } if (!b || !b.messages) return Promise.reject(new Error("no network"));
      s.asked.push(f.body); s.bodies.push([String(u), f.method, JSON.stringify(f.headers || {}), f.body].join("\n")); var r = s.queue.length > 1 ? s.queue.shift() : s.queue[0];
      return new Promise(function (ok, no) { setTimeout(function () { if (r && r.fail) no(new Error(r.fail)); else ok({ ok: true, status: 200, json: function () { return Promise.resolve({ choices: [{ message: { content: r && r.text || r }, finish_reason: r && r.finish || "stop" }] }); } }); }, s.delay); }); };
  } }).window, d = s.d = w.document;
  await M.until(function () { return d.querySelectorAll(".tile").length > 20; }, 90000);
  w.Lantern.store.set("assist.endpoint", "http://127.0.0.1:11434/v1/chat/completions"); w.Lantern.store.set("ai.mode", "server");
  var V = s.V = w.Lantern.voice;
  if (V) {
    var say = V.say, hear = V.listen; s.ear = { text: "can i drink this", sure: 0.95 };
    V.say = function (t, q) { s.says.push(t); return o.mute || s.mute ? { done: Promise.resolve(true), error: null, unread: { count: 0, first: "", say: "", all: false }, stop: function () {} } : say(t, q); };
    // the ear's answer is stood in for; the microphone's own part is the page's
    V.listen = function (q) { var h = hear(q); h.done = h.done.then(function (r) { if (r.spoke) { r.text = s.ear.text; r.words = s.ear.text.split(" ").map(function (x) { return { word: x, sure: s.ear.sure, others: ["other"] }; }); } return r; }); return h; };
  }
  s.log = function () { return d.querySelector("[aria-label=\"Conversation\"]"); }; s.input = function () { return d.querySelector("[aria-label=\"Message\"]"); }; s.tick = function () { return d.querySelector("[aria-label=\"Back and forth\"]"); };
  s.buttons = function (re) { return [].filter.call(d.querySelectorAll("button"), function (b) { return re.test(b.textContent); }); };
  s.press = function (re) { var b = s.buttons(re); if (b.length) b[b.length - 1].click(); return b.length; };
  s.notes = function () { return [].map.call(s.log().querySelectorAll("p.vc-note"), function (p) { return p.textContent; }); };
  s.last = function () { return s.notes().pop() || ""; };
  s.home = async function () { w.location.hash = "home"; await M.until(function () { return !s.log(); }); };
  s.chat = async function () { w.location.hash = "chat"; await M.until(s.log); await wait(15); };
  s.idle = async function () { var calm = 0; await M.until(function () { calm = s.log().nextSibling.textContent === "" ? calm + 1 : 0; return calm > 4; }, 60000); await wait(10); };
  s.type = function (t) { s.input().value = t; s.input().dispatchEvent(new w.Event("input", { bubbles: true })); };
  s.live = function () { return w.live() === 1; };
  s.speak = async function () { await M.until(function () { var b = w.boxes[w.boxes.length - 1]; return w.live() && b && b.onaudioprocess; }); w.hearing(1, true); w.hearing(1.5, false); };
  s.ask = async function (q, a) { var log = s.log(), had = log.children.length, k = s.asked.length; s.queue = [].concat(a); s.input().value = q; s.press(/^Send$/); await wait(4); await s.idle(); return { nodes: [].slice.call(log.children, had + 1), asked: s.bodies.slice(k) }; };
  s.read = async function (nodes) { s.says.length = 0; var x = nodes.filter(function (y) { return /vc-read/.test(y.className); })[0]; if (x) x.click(); await wait(2); return s.says.join("\n"); };
  // a conversation of its own: what the model was told before is forgotten, as when the page is loaded again
  s.fresh = async function () { await s.home(); try { w.Lantern.CHAT._.ui.msgs = []; w.Lantern.CHAT._.ui.busy = false; } catch (e) { /* as it is */ } await s.chat(); };
  s.close = function () { w.close(); };
  return s;
};
var SHEET = { title: "Shopping", rows: [["Item", "Qty", "Price", "Cost"], ["Bread", 2, 1.5], ["Rice", 5, 0.8], ["Beans", 3, 1.2], ["Oil", 1, 4]] }, FILM = { name: "Harvest", fps: 30, clips: [{ name: "street.mp4", len: 8 }, { name: "garden.mp4", len: 6, from: 2 }] };
M.open = function (w, what) { var D = w.Lantern.aiDoors; if (what === "sheet") D.stand("sheet", D.get("sheet").fromSpec(SHEET)); if (what === "film") D.stand("video", D.get("video").fromSpec(FILM)); };
// what a person sees of an element: no closed part, no picture, no button
M.sight = function sight(x) {
  if (x.nodeType === 3) return x.textContent; if (x.nodeType !== 1 || x.style && x.style.display === "none" || /^(STYLE|SCRIPT|svg|CANVAS|BUTTON)$/i.test(x.tagName) || /vc-(?:read|note|heard)/.test(x.getAttribute("class") || "")) return "";
  if (x.tagName === "DETAILS" && !x.open) return sight(x.firstChild) + "\n";
  return [].map.call(x.childNodes, sight).join("") + (/^(P|DIV|LI|TR|BR|PRE|H\d|TD|TH)$/.test(x.tagName) ? "\n" : "");
};
// ---- Writer's Read aloud on a device with voices, as a list of what the device is told and what the panel shows
M.VOICES = [["Anna", "de-DE"], ["Daniel", "en-GB"], ["Zira", "en-US"], ["Paulina", "es-MX"]];
M.writer = async function (src, docs) {
  var tape = [], sel = [], s = await M.page(src, { device: M.VOICES, how: { ms: 6 }, before: function (x) {
    var S = x.speechSynthesis; ["speak", "cancel", "pause", "resume"].forEach(function (k) { var f = S[k]; S[k] = function (u) { tape.push(k + (u ? "|" + [u.text, u.voice && u.voice.name, u.lang, u.rate, u.pitch, u.volume].join("|") : "")); return f.apply(S, arguments); }; });
    if (x.EventTarget) { /* the device is ready */ }
  } }), w = s.w, d = s.d, out = {}, i, seen;
  function b(t) { return [].filter.call(d.querySelectorAll(".lc-panel button"), function (x) { return x.textContent.indexOf(t) >= 0; })[0]; }
  function panel() { var p = d.querySelector(".lc-panel"); return p ? p.textContent : ""; }
  for (i = 0; i < docs.length; i++) {
    w.Lantern.writerDocs.open(w.Lantern.writerDocs.create(docs[i].id, docs[i].html)); await M.until(function () { return d.querySelector(".page.print-area") && s.buttons(/^Read aloud$/).length; });
    w.getSelection().removeAllRanges(); tape.length = 0; seen = [];
    s.press(/^Read aloud$/); seen.push(panel()); var v = d.querySelector(".lc-panel [aria-label=Voice]"), r = d.querySelector(".lc-panel [aria-label=Speed]");
    seen.push([].map.call(v.options, function (o) { return o.text; }).join(";") + " chosen " + (v.options[v.selectedIndex] || {}).text);
    var now = d.querySelector(".lc-saynow"), say = function () { var t = now.textContent; if (seen[seen.length - 1] !== t) seen.push(t); }, eye = new w.MutationObserver(say); eye.observe(now, { childList: true, characterData: true, subtree: true });
    var hold = async function (ms) { await K.wait(ms); };
    var ended = function () { return M.until(function () { return /^(?:Finished.*)?$/.test(now.textContent); }, 15000); };
    b("Read").click(); await hold(20); await ended(); seen.push(b("\u25b6").textContent, "tape: " + tape.length); tape.push("--- a second time, quick, the last voice; Pause, Resume, Restart, Stop");
    r.value = "1.2"; v.value = [].filter.call(v.options, function (o) { return /Paulina/.test(o.text); })[0].value; w.getSelection().removeAllRanges(); b("Read").click();
    b("Pause").click(); await hold(30); seen.push("paused: " + (b("Resume") ? "Resume" : "Pause") + "|" + now.textContent); if (b("Resume")) b("Resume").click();
    if (b("Restart")) { b("Restart").click(); seen.push("restarted: " + now.textContent); } await hold(20); await ended(); seen.push("then: " + now.textContent + "|" + b("\u25b6").textContent);
    w.getSelection().removeAllRanges(); b("Read").click(); b("Stop").click(); await hold(30); seen.push("stopped: " + now.textContent + "|" + b("\u25b6").textContent);
    eye.disconnect(); b("Close").click(); await hold(5); out[docs[i].id] = { told: tape.slice(), panel: seen }; w.location.hash = "home"; await hold(20);
  }
  out.errors = s.errs; s.close(); return out;
};
// ---- what a person who looks can see of a reply, and one who listens is not told. -> [[kind, line]]
var MAKE = /^\W*MAKE (?:CODE|DRAWING|MUSIC|DOC|CARDS|PLAN|SLIDES|SCHEMATIC|TURTLE|TABLE|QUILT|SHEET EDIT|SHEET|VIDEO EDIT)\W*:/, AGAIN = /again\u2026$/;
function plain(t) { return String(t).toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^a-z0-9\u0400-\u04ff.\/:-]+/g, " ").replace(/[.:](?= |$)/g, "").replace(/\s+/g, " ").trim(); }
// Since the floor (RULING.md, C and C2): a line in which the page shows a mark and no number is told by GAP, a reply sent back by SENT
var GAP = "A number is missing in a line here: see the screen.", SENT = "An earlier reply that Lantern sent back is here: see the screen.", MARK = /\{\s*(?:result|ans)\d*\s*\}/i;
M.silent = function (nodes, words) {
  var out = [], heard = " " + plain(words) + " ", ns = nodes.filter(function (x) { return !/vc-/.test(x.className || ""); }), bubble = function (x) { return x.style.maxWidth === "92%"; }, mono = function (x) { return bubble(x) && /mono/.test(x.firstChild.style.fontFamily); }, last = -1;
  function told(l) { l = plain(l.replace(/\{[^{}]*\}/g, "\n").split("\n").sort(function (a, b) { return b.length - a.length; })[0].replace(/\[\d+(?:, ?\d+)*\]/g, "")); return !l || heard.indexOf(" " + l + " ") >= 0 || plain(words.replace(/\[\d+(?:, ?\d+)*\]/g, "")).indexOf(l) >= 0; }
  ns.forEach(function (x, k) { if (bubble(x) && !mono(x)) last = k; });
  ns.forEach(function (x, k) {
    if (mono(x)) return;
    var early = bubble(x) && k < last, sent = "", inn = false, code, sums = "", j;
    if (early && words.indexOf(SENT) >= 0) { for (j = k + 1; j < ns.length && (mono(ns[j]) || !bubble(ns[j])); j++) if (ns[j].tagName === "P" && /^Lantern /.test(ns[j].textContent) && AGAIN.test(ns[j].textContent)) return; }
    if (bubble(x)) {
      for (j = k + 1; j < ns.length && (mono(ns[j]) || !bubble(ns[j])); j++) if (mono(ns[j])) sums += ns[j].textContent + "\n";
      code = [].map.call(x.querySelectorAll("code"), function (c) { return c.textContent; });
      x.firstChild.textContent.split("\n").forEach(function (l, i, all) {
        var kind = early ? "earlier reply" : "line";
        if (/^\W*ANSWER:/.test(l) && ns.some(function (y) { return /physresult/.test(y.className); })) return;   // it is shown filled in, below
        if (early && /^\W*NEED:/.test(l)) return;   // asked of Lantern, which answered
        l = l.replace(/^\W*(?:ANSWER|NEED) ?:\s*/, "");
        if (inn === 3 && !/\S/.test(l)) inn = false;
        if (MARK.test(l) && words.indexOf(GAP) >= 0) return;
        if (!/\w/.test(l) || told(l)) return;
        if (MAKE.test(l)) { inn = /\n\s*END\b/.test("\n" + all.slice(i).join("\n")) ? 1 : /DOC/.test(l) ? 2 : 3; if (!/Lantern (?:made|could not)/.test(words) && !early) out.push(["made", l]); return; }
        if (inn) { if (/^\s*END\s*$/.test(l)) inn = false; return; }
        if (/^\s*END\s*$/.test(l) || /^\u2193 /.test(l) || /^\W*(?:LESSON|LOOKUP|MODULES):/.test(l)) return;
        if (/^\W*TRACK:/.test(l)) inn = 1;
        if (/^\s*=LOOKUP/.test(l) || inn === 1) return;
        if (/^\s*=/.test(l)) { if (/a missing number/.test(words) && /^\s*=[\dA-Z*\/ .]+(?:mg)?$/.test(l)) return; j = sums.indexOf(l.replace(/^\s*=/, "= ") + "\n  -> "); if (j >= 0 && !/^\n {2}-> error/.test(sums.slice(j + l.replace(/^\s*=/, "= ").length))) return; if (!/[A-Za-z]{2}/.test(l)) return; if (!early) kind = "line with an equals sign"; }
        else if (code.indexOf(l) >= 0 && /not read/.test(words)) return;
        if (/^\W*(?:QUOTE|SOURCES?)\W/.test(l) && /sources are on the page/.test(words)) return;
        if (early && last >= 0 && [].some.call(ns.slice(k + 1, last + 1), function (y) { return bubble(y) && !mono(y) && ("\n" + y.firstChild.textContent + "\n").indexOf("\n" + l + "\n") >= 0; })) return;   // it stands in a later reply too
        out.push([kind, l]);
      });
    } else if (k > last) {
      if (x.tagName === "P" && !AGAIN.test(x.textContent)) sent = x.textContent; else sent = [].map.call(x.querySelectorAll("p.danger,div.danger,li.danger"), function (y) { return y.textContent; }).join("\n");
      if (/physresult/.test(x.className)) sent = words.indexOf(GAP) >= 0 && /(^|\s)\?/.test(x.textContent) && /-> error/.test(ns.slice(last).map(function (y) { return y.textContent; }).join("\n")) ? "" : x.textContent;
      if (/la-sources/.test(x.className)) sent = "";
      sent.split("\n").forEach(function (l) { if (!told(l.replace(/^\W+/, ""))) out.push([/physresult/.test(x.className) ? "the answer line" : "Lantern\u2019s own sentence", l]); });
    }
  });
  return out;
};
// numbers handed to the voice that stand nowhere on the page
M.strange = function (nodes, words) {
  var all = nodes.map(M.sight).join("\n").replace(/(\d),(?=\d{3})/g, "$1"), near = (all.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  return (words.replace(/(\d),(?=\d{3})/g, "$1").match(/\d+(?:\.\d+)?/g) || []).filter(function (x) { return !near.some(function (n) { return Math.abs(n - x) <= 0.00006 * Math.abs(n); }); });
};
