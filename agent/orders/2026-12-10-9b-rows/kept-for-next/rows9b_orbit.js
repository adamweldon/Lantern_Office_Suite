// rows9b_orbit.js -- acceptance for order O3 (agent/orders/2026-12-10-9b-rows/o3-orbit-units.md):
// Lantern.aiOrbitUnits.mixed(question, expr) -> {h, line} | null: a height in metres plus Earth's radius in km
// is mended to one unit, as a reject hint and as a check. Row orbit-speed-b of the 9B's run on 1.24.52.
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
function lastText(msgs) { var c = msgs[msgs.length - 1].content; return typeof c === "string" ? c : (c || []).map(function (x) { return x.text || ""; }).join("\n"); }
function row(id) { return F.filter(function (r) { return r.id === id; })[0]; }
(async function () {
  w.eval(js);
  var e = d.createEvent("Event"); e.initEvent("DOMContentLoaded", true, true); d.dispatchEvent(e);
  await new Promise(function (r) { setTimeout(r, 80); });
  var L = w.Lantern, A = L.assist;
  ok("boot clean", errs.length === 0, errs);
  var orb = row("orbit-speed-b"), Q = orb && orb.q;
  ok("fixture: orbit-speed-b first is =ORBITV(CONVERT(400,\"km\",\"m\")+6371)", !!orb && /^=ORBITV\(CONVERT\(400,"km","m"\)\+6371\)/.test(orb.first), orb && orb.first);
  var QH = "How many hours does a satellite at 35786 km altitude take to orbit Earth once?", QE = "What is the escape velocity 500 km above Earth, in m/s?";
  var QM = "How fast does a probe orbit 400 km above Mars, in m/s?";
  function mx(q, x) { try { var r = L.aiOrbitUnits.mixed(q, x); return r === undefined ? undefined : r; } catch (e) { return undefined; } }
  function val(line) { try { var r = A.run(line); return r && r.value; } catch (x) { return undefined; } }
  function near(v, x) { return typeof v === "number" && Math.abs(v - x) <= Math.abs(x) * 5e-5; }
  var T = [
    [QH, "=ORBITT(CONVERT(35786,\"km\",\"m\")+6371)/3600", "=ORBITT(CONVERT(35786+6371,\"km\",\"m\"))/3600", 23.928, 35786],
    [QE, "=ESCV(CONVERT(500,\"km\",\"m\")+6371)", "=ESCV(CONVERT(500+6371,\"km\",\"m\"))", 10771.44, 500],
    [Q, "=ORBITV(400*1000+6371)", "=ORBITV((400+6371)*1000)", 7672.60, 400]];
  T.forEach(function (t) {
    var r = mx(t[0], t[1]);
    // form changed in round 3, 2026-12-10: mixed(...).line is kept for tests: the whole line with the part replaced
    ok("mixed: " + t[1] + " -> " + t[2], !!r && r.line === t[2] && Number(r.h) === t[4], r);
    ok("...and " + t[2] + " gives " + t[3], !!r && near(val(r.line), t[3]), r && val(r.line));
  });
  // must NOT change: null
  [[Q, "=ORBITV(CONVERT(400,\"km\",\"m\")+6371000)", "metres plus metres"],
   [Q, "=ORBITV(CONVERT(400+6371,\"km\",\"m\"))", "already one unit"],
   [Q, "=ORBITV(CONVERT(400,\"km\",\"m\")+PLANET(\"Earth\",\"radius\"))", "PLANET's radius"],
   [Q, "=ORBITV(400000+6.371e6)", "plain metres"],
   [QM, "=ORBITV(PLANET(\"Mars\",\"radius\")+CONVERT(400,\"km\",\"m\"),PLANET(\"Mars\",\"gm\"))", "Mars with its GM"],
   [Q, "=400\n=ORBITV(CONVERT(400,\"km\",\"m\")+6371)", "two = lines"]].forEach(function (c) {
    var r; try { r = L.aiOrbitUnits ? L.aiOrbitUnits.mixed(c[0], c[1]) : null; } catch (x) { r = "threw " + x; }
    ok("null: " + c[2] + " " + c[1].replace(/\n/g, " / "), r === null, r);
  });
  // form changed in round 3, 2026-12-10: the rule no longer reads the question beyond the height, so with another body
  // named the part is still given: the unit fact (metres plus km) is true of the line as written
  (function () {
    var r; try { r = L.aiOrbitUnits ? L.aiOrbitUnits.mixed(QM, "=ORBITV(CONVERT(400,\"km\",\"m\")+6371)") : null; } catch (x) { r = "threw " + x; }
    ok("another body named: the part is still given (In place of CONVERT(400,\"km\",\"m\")+6371 write CONVERT(400+6371,\"km\",\"m\"))", !!r && typeof r.say === "string" && r.say.indexOf("In place of CONVERT(400,\"km\",\"m\")+6371 write CONVERT(400+6371,\"km\",\"m\")") >= 0, r);
  })();
  // the reject hint and the check, through A.solve
  var asked = [];
  function mk(list) { return function (m) { asked.push(lastText(m)); return Promise.resolve(list[Math.min(asked.length - 1, list.length - 1)]); }; }
  var fixed = "=ORBITV(CONVERT(400+6371,\"km\",\"m\"))\nANSWER: {result} m/s";
  var out = null;
  try { asked = []; out = await A.solve(Q, { call: mk([orb.first, fixed]) }); } catch (x) { out = { err: String(x) }; }
  // form changed in round 3, 2026-12-10: the send-back states the unit fact of the model's own sum and hands back that part, not the whole line
  var PART = "In place of CONVERT(400,\"km\",\"m\")+6371 write CONVERT(400+6371,\"km\",\"m\")";
  ok("orbit-speed-b: the send-back says " + PART, asked.length > 1 && asked[1].indexOf(PART) >= 0, asked[1]);
  // form changed in round 3, 2026-12-10: the reason is the unit fact of the sum, not the old "once CONVERT has changed it" wording
  ok("...and says why: CONVERT(400,\"km\",\"m\") is in metres and 6371 is in km", asked.length > 1 && asked[1].indexOf("CONVERT(400,\"km\",\"m\") is in metres and 6371 is in km, so the sum adds two different units") >= 0, asked[1]);
  ok("...and the scripted second reply gives 7672.60", asked.length > 1 && asked[1].indexOf(PART) >= 0 && !!out && !!out.run && Math.abs(out.run.value - 7672.60) < 0.005, out && out.run && out.run.value);
  var fixedH = "=ORBITT(CONVERT(35786+6371,\"km\",\"m\"))/3600\nANSWER: {result} hours";
  try { asked = []; out = await A.solve(QH, { call: mk(["=ORBITT(CONVERT(35786,\"km\",\"m\")+6371)/3600\nANSWER: {result} hours", fixedH]) }); } catch (x) { out = { err: String(x) }; }
  // form changed in round 3, 2026-12-10: the part is handed back, not the whole line
  ok("a formula that runs (ORBITT, 18.72 h) is sent back once with the part to write", asked.length > 1 && asked[1].indexOf("In place of CONVERT(35786,\"km\",\"m\")+6371 write CONVERT(35786+6371,\"km\",\"m\")") >= 0, asked[1]);
  ok("...and the final answer is 23.928 hours", !!out && !!out.run && near(out.run.value, 23.928), out && out.run && out.run.value);
  var chk = null;
  try { chk = (L.assistChecks || []).filter(function (f) { return f && f.id === "orbit-mixed-units"; })[0]; } catch (x) {}
  ok("a check with id orbit-mixed-units is registered in Lantern.assistChecks", !!chk, (L.assistChecks || []).length);
  var said = null;
  try { var xp = "=ORBITT(CONVERT(35786,\"km\",\"m\")+6371)/3600"; said = chk ? chk(QH, xp, A.run(xp), {}) : null; } catch (x) { said = "threw " + x; }
  // form changed in round 3, 2026-12-10: the check says the part to write, not the whole line
  ok("the check, given the ORBITT formula, says the part to write", typeof said === "string" && said.indexOf("In place of CONVERT(35786,\"km\",\"m\")+6371 write CONVERT(35786+6371,\"km\",\"m\")") >= 0, said);
  var noSay = [];
  try { noSay = chk ? [["=ORBITV(CONVERT(400+6371,\"km\",\"m\"))", Q], ["=ORBITV(CONVERT(400,\"km\",\"m\")+PLANET(\"Earth\",\"radius\"))", Q]].map(function (c) { return chk(c[1], c[0], A.run(c[0]), {}); }) : [null, null]; } catch (x) { noSay = ["threw"]; }
  ok("the check says nothing of a right formula", noSay.every(function (s) { return !s; }), noSay);
  // the whole of tests/other_body_gm.js still passes
  var cp = require("child_process").spawnSync(process.execPath, [path.join(__dirname, "other_body_gm.js")], { encoding: "utf8", timeout: 240000 });
  ok("tests/other_body_gm.js still passes", cp.status === 0, (cp.stdout || "").slice(-300));
  console.log(fails ? fails + " FAILED, " + passes + " passed" : "ALL ROWS9B ORBIT CHECKS PASS");
  process.exit(fails ? 1 : 0);
})().catch(function (x) { console.log("FAIL crashed", String(x && x.stack || x).slice(0, 600)); process.exit(1); });
