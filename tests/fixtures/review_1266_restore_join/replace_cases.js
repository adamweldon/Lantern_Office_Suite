// The cases of "Replace is as on 1.24.65": every pair with Replace ticked (or left), over devices with and without room.
// 1.24.65's answers are in replace_1.24.65.json, recorded from its page. (required by tests/review_restore_join_1266.js)
"use strict";
var J = JSON.stringify;
function hash(t) { for (var i = 0, n = 5381; i < t.length; i++) n = (n * 33 + t.charCodeAt(i)) % 4294967296; return n; }
exports.count = 200;
exports.one = async function (i, H) {
  var c = H.pairs[(i * 7 + (i % 5)) % H.pairs.length], c2 = H.pairs[(i * 11 + 3) % H.pairs.length], seed = {}, f = {}, d, o, log = [], how = i % 4;
  seed[c.key] = c.here; seed["ledger.entries"] = [{ id: "1", amount: i }]; seed["timer.mins"] = 3; seed["library.endpoint"] = "http://a/";
  if (i % 3) seed["invoice.nextnum"] = 1 + i % 20;
  f[c.key] = c.file; f[c2.key] = c2.file; f["ledger.entries"] = [{ id: "2", amount: 1 }]; f["timer.mins"] = 3 + i % 2; f["library.endpoint"] = "http://b/"; f["draw.scene"] = i % 5 ? [{ t: "x" }] : null; f["cards.decks"] = i % 6 ? f["cards.decks"] || {} : { a: { id: "a" } };
  if (i % 2) f["invoice.nextnum"] = 1 + i % 30;
  d = H.device(seed, how === 3 ? J(seed).length + 200 + (i * 37) % 900 : 0); o = H.open(d, "backup");
  await H.choose(o, "{\"__lantern__\":\"1.24.65\"" + Object.keys(f).map(function (k) { return "," + J(k) + ":" + J(f[k]); }).join("") + "}");
  [].forEach.call(o.w.document.querySelectorAll(".bk-join input"), function (b) { b.checked = false; });
  var lines = H.rows(o).map(function (r) { return r.text + (r.on ? " [x]" : ""); }), left = H.text(o, "bk-left"), same = H.text(o, "bk-same");
  H.tick(o, function (k) { return how !== 1 || k !== "ledger.entries"; });
  d.n = 0; d.refuse = function (k, v, n) { log.push(k + ":" + v.length); return how === 2 && n >= 1 + i % 8; };
  H.apply(o); d.refuse = null;
  var r = { what: c.key + ["", ", the ledger left", ", a write refused", ", little room"][how], lines: hash(J(lines)), first: lines[0], left: left, same: same, asked: o.asked.slice(), said: o.said.concat([H.text(o, "bk-say")]), writes: hash(J(log)), disk: hash(H.snap(d)), reloads: o.reloads };
  H.press(o, "Export backup file"); var dn = JSON.parse(o.down); if (dn && dn.__lantern__) dn.__lantern__ = "1.24.65"; /* the lead, 2026-12-23: the export carries the page's version; the record is of 1.24.65 */ r.out = hash(J(dn));
  return r;
};
