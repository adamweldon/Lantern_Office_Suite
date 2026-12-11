// rows9b_convert.js -- acceptance for order C1 (agent/orders/2026-12-10-9b-rows/c1-convert-read.md):
// Lantern.aiConvertRead.read(text) -> {text, said[]}: a CONVERT of a unit into itself is the number; a CONVERT
// from a unit PLANET is not in gets PLANET's own unit. Rows egg-dozens and escape of the 9B's run on 1.24.52.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var inner = fs.readFileSync(process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var F = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "bench_run_1.24.52_9B.json"), "utf8"));
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) { passes++; console.log("ok   " + name); } else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 600))); } }
var vc = new VirtualConsole(), errs = [];
vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window, d = w.document;
w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
w.HTMLElement.prototype.scrollIntoView = function () {}; w.HTMLCanvasElement.prototype.getContext = function () { return null; };
var script = [], sent = [];
function resp(status, body, type) { return Promise.resolve({ ok: status < 400, status: status, headers: { get: function () { return type; } }, text: function () { return Promise.resolve(body); }, json: function () { return Promise.resolve(JSON.parse(body)); } }); }
w.fetch = function (url, opts) {
  url = String(url);
  if (/:8081\//.test(url)) return Promise.reject(new Error("no library"));
  if (/places\.txt$/.test(url)) return resp(404, "nf", "text/plain");
  if (/\/v1\/models$/.test(url)) return resp(200, JSON.stringify({ data: [{ id: "Qwen3.5-9B-Q4_K_M.gguf" }] }), "application/json");
  if (/\/props$/.test(url)) return resp(200, JSON.stringify({ modalities: { vision: false } }), "application/json");
  var body = JSON.parse(opts.body); sent.push(body.messages);
  var r = script[Math.min(sent.length - 1, script.length - 1)];
  return resp(200, JSON.stringify({ choices: [{ message: { content: r }, finish_reason: "stop" }], usage: { completion_tokens: 20 } }), "application/json");
};
function lastText(msgs) { var c = msgs[msgs.length - 1].content; return typeof c === "string" ? c : (c || []).map(function (x) { return x.text || ""; }).join("\n"); }
function row(id) { return F.filter(function (r) { return r.id === id; })[0]; }
(async function () {
  w.eval(js);
  var e = d.createEvent("Event"); e.initEvent("DOMContentLoaded", true, true); d.dispatchEvent(e);
  await new Promise(function (r) { setTimeout(r, 80); });
  var L = w.Lantern, A = L.assist;
  try { await L.ai.detect(); } catch (x) {}
  ok("boot clean", errs.length === 0, errs);
  function rd(text, messages) { try { var r = messages === undefined ? L.aiConvertRead.read(text) : L.aiConvertRead.read(text, messages); return r && typeof r.text === "string" && Array.isArray(r.said) ? r : null; } catch (x) { return null; } }
  // a "must not change" check passes with the module absent (nothing changed), fails if it throws or changes the text
  function same(text) { if (!L.aiConvertRead) return { text: text, said: [] }; return rd(text); }
  function val(line) { try { var r = A.run(line); return r && r.value; } catch (x) { return undefined; } }
  function near(v, x) { return typeof v === "number" && Math.abs(v - x) <= Math.abs(x) * 5e-5; }
  // narrowed after review 1, 2026-12-10: a unit CONVERT does not know, into itself, is read as the number only when the question is seen and asks for nothing else, so read(text, messages)
  var EGGQ = (row("egg-dozens") || {}).q, PESOQ = "Mangoes cost 5 pesos each. How much do 4 mangoes cost?", NAIRAQ = "A loaf costs 250 naira. How much do 6 loaves cost?";
  function um(q) { return [{ role: "user", content: q }]; }
  // acceptance table
  // form changed in round 3, 2026-12-10: a unit CONVERT does not know, into itself, is no longer mended by read() (final form, 2026-12-10: and given no hint)
  var T = [
    ["=CONVERT(3,\"km\",\"km\")+2", "=3+2"],
    ["=ESCV(CONVERT(PLANET(\"Earth\",\"radius\"),\"km\",\"m\"))", "=ESCV(PLANET(\"Earth\",\"radius\"))", 11186.14],
    ["=CONVERT(PLANET(\"Mars\",\"radius\"),\"km\",\"mile\")", "=CONVERT(PLANET(\"Mars\",\"radius\"),\"m\",\"mile\")", 2106.14],
    ["=CONVERT(PLANET(\"Earth\",\"distance\"),\"km\",\"m\")", "=PLANET(\"Earth\",\"distance\")"],
    ["=CONVERT(PLANET(\"Mars\",\"period\"),\"day\",\"h\")", "=CONVERT(PLANET(\"Mars\",\"period\"),\"s\",\"h\")", 16487.52]];
  T.forEach(function (t) {
    var r = t[3] ? rd(t[0], um(t[3])) : rd(t[0]);
    ok("reads " + t[0] + " as " + t[1] + (t[3] ? " under: " + t[3] : ""), !!r && r.text === t[1] && r.said.length > 0, r);
    if (t[2] !== undefined) ok("...and " + t[1] + " gives " + t[2], r && near(val(r.text), t[2]), r && val(r.text));
  });
  // form changed in round 3, 2026-12-10: an unknown unit into itself is left for the refusal; hint() says the line as a condition
  [["=CONVERT(12,\"shilling\",\"shilling\")*3*12", EGGQ, "=12*3*12"],
   ["=CONVERT(5,\"peso\",\"peso\")*4", PESOQ, "=5*4"],
   ["=CONVERT(250,\"naira\",\"Naira\")*6", NAIRAQ, "=250*6"]].forEach(function (t) {
    var r = L.aiConvertRead ? rd(t[0], um(t[1])) : null;
    ok("read() leaves " + t[0] + " unchanged, said empty", !!r && r.text === t[0] && r.said.length === 0, r);
  });
  // final form, 2026-12-10: the hint was taken out; Lantern.aiConvertRead has read() only
  ok("no hint function: Lantern.aiConvertRead has no hint", !!L.aiConvertRead && typeof L.aiConvertRead.read === "function" && L.aiConvertRead.hint === undefined, L.aiConvertRead && Object.keys(L.aiConvertRead));
  var r2 = rd("=ESCV(CONVERT(PLANET(\"Earth\",\"radius\"),\"km\",\"m\"))");
  ok("said (rule 2): CONVERT(PLANET(\"Earth\",\"radius\"),\"km\",\"m\") read as PLANET(\"Earth\",\"radius\"): PLANET gives metres already", !!r2 && r2.said.join(" ").indexOf("CONVERT(PLANET(\"Earth\",\"radius\"),\"km\",\"m\") read as PLANET(\"Earth\",\"radius\"): PLANET gives metres already") >= 0, r2 && r2.said);
  var r3 = rd("=CONVERT(12,\"shilling\",\"shilling\")*3*12\nANSWER: The eggs cost {result} shillings.", um(EGGQ));
  // narrowed after review 1, 2026-12-10: without the question (one argument) an unknown unit into itself is left as written
  T.filter(function (t) { return !!t[3]; }).forEach(function (t) {
    var r = L.aiConvertRead ? rd(t[0]) : { text: t[0], said: [] };
    ok("one argument (no question seen): " + t[0] + " unchanged, said nothing", !!r && r.text === t[0] && r.said.length === 0, r);
  });
  // narrowed after review 1, 2026-12-10: a question that asks for a conversion (pence, eggs in dozens) is not the price question; the line is left
  [["=CONVERT(3,\"shilling\",\"shilling\")", "How many pence are in 3 shillings?"],
   ["=CONVERT(5,\"dozen\",\"dozen\")", "How many eggs are in 5 dozen?"]].forEach(function (c) {
    var r = L.aiConvertRead ? rd(c[0], um(c[1])) : { text: c[0], said: [] };
    ok("unchanged under \"" + c[1] + "\": " + c[0], !!r && r.text === c[0] && r.said.length === 0, r);
  });
  // form changed in round 3, 2026-12-10: the shilling line is no longer mended, so the line and its ANSWER are left as written
  ok("the shilling line and its ANSWER line are left unchanged", !!r3 && r3.text === "=CONVERT(12,\"shilling\",\"shilling\")*3*12\nANSWER: The eggs cost {result} shillings." && r3.said.length === 0, r3);
  // must NOT change
  [["=CONVERT(12,\"shilling\",\"dollar\")", "different unknown units"],
   ["=CONVERT(5,\"mile\",\"km\")", "two different known units"],
   ["=CONVERT(PLANET(\"Earth\",\"radius\")+400,\"km\",\"m\")", "PLANET inside arithmetic"],
   ["=PLANET(\"Earth\",\"radius\")/1000", "PLANET divided"],
   ["=CONVERT(PLANET(\"Mars\",\"radius\"),\"m\",\"km\")", "PLANET's own unit already"],
   ["=CONVERT(PLANET(\"Mars\",\"period\"),\"s\",\"day\")", "PLANET's period in s"],
   ["MAKE SHEET: Eggs\nA1 =CONVERT(12,\"shilling\",\"shilling\")*3\nEND", "inside a MAKE block"],
   ["```\n=CONVERT(12,\"shilling\",\"shilling\")*3*12\n```", "inside a code block"],
   ["Write CONVERT(12,\"shilling\",\"shilling\")*3*12 for it.", "a line that does not start with ="],
   ["ANSWER: CONVERT(PLANET(\"Earth\",\"radius\"),\"km\",\"m\") is wrong"," an ANSWER line"]].forEach(function (c) {
    var r = same(c[0]);
    ok("unchanged, said nothing: " + c[1], !!r && r.text === c[0] && r.said.length === 0, r);
  });
  // row replays through Lantern.ai.complete (the reader runs there)
  var call = function (m) { return L.ai.complete(m, {}); };
  var egg = row("egg-dozens");
  ok("fixture: egg-dozens first is the shilling line", !!egg && /^=CONVERT\(12,"shilling","shilling"\)\*3\*12/.test(egg.first), egg && egg.first);
  var out = null;
  // form changed in round 3, 2026-12-10: the first reply is refused and the send-back holds the conditional line; the second reply gives 432
  try { sent.length = 0; script = [egg.first, "=12*3*12\nANSWER: The eggs cost {result} shillings."]; out = await A.solve(egg.q, { call: call }); } catch (x) { out = { err: String(x) }; }
  var back = sent.length > 1 ? lastText(sent[1]) : "";
  // final form, 2026-12-10: no hint; the message sent back is the plain refusal that names the unit, with no line written for it
  ok("egg-dozens: the message sent back is the plain refusal naming the unit \u201cshilling\u201d, no line to write", back.indexOf("Lantern could not run =CONVERT(12,\"shilling\",\"shilling\")*3*12") === 0 && back.indexOf("does not know the unit \u201cshilling\u201d") >= 0 && back.indexOf("write =") < 0 && back.indexOf("If the answer is wanted in") < 0, back);
  ok("egg-dozens: ends at 432", !!out && !!out.run && out.run.value === 432, [out && out.run && out.run.value, sent.length, out && out.rounds, out && out.err]);
  var esc = row("escape"), item = L.aiBench.questions("a").filter(function (x) { return x.id === "escape"; })[0];
  ok("fixture: escape reply is the CONVERT-around-PLANET line", !!esc && !!item && /^=ESCV\(CONVERT\(PLANET\("Earth","radius"\),"km","m"\)\)/.test(esc.reply), esc && esc.reply);
  try { sent.length = 0; script = [esc.reply, esc.reply]; out = await A.solve(esc.q, { call: call }); } catch (x) { out = { err: String(x) }; }
  var g = null; try { g = L.aiBench.grade(item, out.text, out); } catch (x) { g = { pass: false, why: String(x) }; }
  ok("escape: the reply gives 11186.14 and passes grade (tol 0.02) in one round", !!out && !!out.run && near(out.run.value, 11186.14) && g.pass && sent.length === 1, [out && out.run && out.run.value, g, sent.length]);
  console.log(fails ? fails + " FAILED, " + passes + " passed" : "ALL ROWS9B CONVERT CHECKS PASS");
  process.exit(fails ? 1 : 0);
})().catch(function (x) { console.log("FAIL crashed", String(x && x.stack || x).slice(0, 600)); process.exit(1); });
