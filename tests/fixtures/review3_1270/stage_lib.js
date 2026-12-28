"use strict";
var path = require("path"), U = process.env.U3 || path.join(__dirname, "..", "u3");
var T = require(path.join(U, "tests", "made_tile_shared.js"));
exports.T = T;
exports.mod = function (n, b) { return "// MODULE: " + n + " - START\n" + (b || "(function () { window.X_" + n + " = 1; })();") + "\n// MODULE: " + n + " - END\n"; };
exports.P = function (n, b) { return "PROPOSE MODULE: " + n + "\n" + exports.mod(n, b) + "END PROPOSAL"; };
function ov(t, s) { return { text: t, prev: null, ts: 1, note: "n", status: s }; }
exports.start = async function (extra) {
  var o = { model: true, once: true, prefill: T.disk0([["Water", "<p>w</p>"], ["Diary", "<p>d</p>"]].map(function (x, i) { return T.rec("k" + i, x[0], x[1], 1.7e12 + i * 1e6); })) }, k;
  for (k in (extra || {})) o.prefill[k] = extra[k];
  var p = await T.boot(T.JS, o), s = p.d.createElement("script"); s.type = "text/plain"; s.text = T.JS; p.d.body.appendChild(s);
  if (!extra) p.L.store.set("forge.overlays", { MY_CELLS: ov(exports.mod("MY_CELLS"), "active"), ODD_CELLS: ov(exports.mod("ODD_CELLS"), "inactive") });
  await p.L.ai.detect();
  p.staged = []; var own = p.L.forge.stage; p.L.forge.stage = function (n, t, w) { p.staged.push([n, t, w]); return own.apply(this, arguments); };
  await T.go(p, "chat"); p.log = p.d.querySelector("[aria-label=Conversation]");
  return p;
};
exports.say = async function (p, q, replies) {
  p.log = p.d.querySelector("[aria-label=Conversation]"); var i, n = p.log.children.length;
  p.replies.length = 0; replies.forEach(function (r) { p.replies.push(r); });
  p.d.querySelector("[aria-label=Message]").value = q;
  [].filter.call(p.d.querySelectorAll("button"), function (b) { return b.textContent === "Send"; })[0].click();
  for (i = 0; i < 600 && (i < 3 || p.L.CHAT._.ui.busy); i++) await T.sleep(5);
  var nodes = [].slice.call(p.log.children, n);
  return { text: nodes.map(function (x) { return x.textContent; }).join("\n"), cards: [].concat.apply([], nodes.map(function (x) { return [].slice.call(x.querySelectorAll(".stage-ask")); })), nodes: nodes };
};
