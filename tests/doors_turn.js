// doors_turn.js -- one question asked in Chat with a thing open in a tile and a scripted model, and everything a person
// would then be shown. For the reviews of what Chat does with a door's replies (doors lane, 2026-12-03), and their replay.
//
//   node tests/doors_turn.js cases.json [inner.html]      prints a JSON list, one result for each case
//
// A case: { "id": "...", "open": {"door": "pdf"|"sheet"|"video", "spec": {...}} or null (nothing open),
//           "question": "what the person asks", "replies": ["the model's first reply", "its second", ...],
//           "before": [{"question": "...", "replies": [...]}] (earlier questions of the same conversation, optional) }
// The model's replies are given in order; when they run out the last one is written again (a small model at temperature 0
// does that). The specs are those of tests/doors_boot.js: a PDF {name, pages: ["the words of page 1", ...]}, a sheet
// {title, rows: [["Item", "Qty"], ["Bread", 2]]}, a film {name, clips: [{name, len}], sounds: [{name, at, len}]}.
// A result: { id, final (what the turn ends on), byLantern (true when those words are Lantern's and not the model's),
//   aiLast (the model's own last reply, when Lantern's words stand in its place), rounds, kept (what stays in the
//   conversation as the assistant's last message), shown: [["ai"|"note"|"view"|"answer", text], ...] in the order a person
//   sees them, sent: [what Lantern sent the model after each reply] }
"use strict";
var fs = require("fs");
var B = require("./doors_boot.js");
function run(X, cases) {
  var L = X.L, D = X.D, out = [];
  function one(c) {
    var back = c.open ? D.stand(c.open.door, B.thing(L, c.open.door, c.open.spec)) : null, hist = [];
    function ask(question, replies) {
      var k = 0, shown = [], sent = [];
      var ui = { note: function (t) { shown.push(["note", String(t)]); }, reply: function (t) { shown.push(["ai", String(t)]); }, answer: function (t) { shown.push(["answer", String(t)]); },
        node: function (fn) { var n = fn(); if (n) shown.push(["view", String(n.textContent)]); }, tool: function () {}, status: function () {} };
      return L.CHAT.turn(hist, question, ui, { call: function (m) { if (k) { var last = m[m.length - 1]; sent.push(typeof last.content === "string" ? last.content : JSON.stringify(last.content)); } var r = replies[Math.min(k++, replies.length - 1)]; return Promise.resolve(String(r)); } })
        .then(function (rec) { var a = hist[hist.length - 1]; return { final: rec.final, byLantern: !!rec.byLantern, aiLast: rec.aiLast === undefined ? null : rec.aiLast, rounds: rec.rounds, kept: a && a.role === "assistant" ? a.content : null, shown: shown, sent: sent }; });
    }
    var chain = Promise.resolve();
    (c.before || []).forEach(function (b) { chain = chain.then(function () { return ask(b.question, b.replies); }); });
    return chain.then(function () { return ask(c.question, c.replies); }).then(function (r) { r.id = c.id; if (back) back(); return r; }, function (e) { if (back) back(); return { id: c.id, error: String(e && e.message || e) }; });
  }
  var p = Promise.resolve();
  cases.forEach(function (c) { p = p.then(function () { return one(c); }).then(function (r) { out.push(r); }); });
  return p.then(function () { return out; });
}
module.exports = { run: run };
if (require.main === module) {
  var cases = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  B.boot(process.argv[3]).then(function (X) { return run(X, cases.cases || cases); }).then(function (out) { console.log(JSON.stringify(out, null, 1)); process.exit(0); }, function (e) { console.error(e); process.exit(1); });
}
