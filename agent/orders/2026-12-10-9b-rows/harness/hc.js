"use strict";
var R="/home/claude/lantern_office_suite/";
var JSDOM = require(R+"node_modules/jsdom").JSDOM, VirtualConsole = require(R+"node_modules/jsdom").VirtualConsole;
var fs = require("fs");
var inner = fs.readFileSync(R+"src/lantern.inner.html", "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var vc = new VirtualConsole(), errs = [];
vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window, d = w.document;
w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
w.HTMLElement.prototype.scrollIntoView = function () {}; w.HTMLCanvasElement.prototype.getContext = function () { return null; };
var replies = JSON.parse(process.argv[3]), turns = JSON.parse(process.argv[2]), i = 0, log = [];
function resp(status, body, type) { return Promise.resolve({ ok: status < 400, status: status, headers: { get: function () { return type; } }, text: function () { return Promise.resolve(body); }, json: function () { return Promise.resolve(JSON.parse(body)); } }); }
function textOf(c) { return typeof c === "string" ? c : (c || []).filter(function (x) { return x.type === "text"; }).map(function (x) { return x.text; }).join("\n"); }
w.fetch = function (url, opts) {
  url = String(url);
  if (/:8081\//.test(url)) return Promise.reject(new Error("no library"));
  if (/places\.txt$/.test(url)) return resp(404, "nf", "text/plain");
  if (/\/v1\/models$/.test(url)) return resp(200, JSON.stringify({ data: [{ id: "Qwen3.5-9B-Q4_K_M.gguf" }] }), "application/json");
  if (/\/props$/.test(url)) return resp(200, JSON.stringify({ modalities: { vision: false } }), "application/json");
  var body = JSON.parse(opts.body); log.push(body.messages);
  var r = replies[Math.min(i++, replies.length - 1)];
  return resp(200, JSON.stringify({ choices: [{ message: { content: r }, finish_reason: "stop" }], usage: { completion_tokens: 20 } }), "application/json");
};
(async function () {
  w.eval(js); var e = d.createEvent("Event"); e.initEvent("DOMContentLoaded", true, true); d.dispatchEvent(e);
  await new Promise(function (r) { setTimeout(r, 80); });
  var L = w.Lantern; await L.ai.detect();
  var conv = await L.CHAT.converse(turns, {});
  var show = process.argv[4] === "all";
  log.forEach(function (m, k) { console.log("=== CALL " + k); m.forEach(function (x, j) { var t = textOf(x.content); if (show || j > 0 || k === 0 && false) console.log("--[" + x.role + "]--\n" + (j === 0 && !show ? t.slice(0, 300) : t)); }); });
  console.log("=== TURNS", JSON.stringify(conv.turns.map(function (t) { var o = {}; ["value","answerText","answer","repaired","rechained","stillDoubt","final"].forEach(function (k) { o[k] = t[k]; }); return o; }), null, 1));
  if (process.argv[5]) { var it = L.aiBench.questions("a").filter(function (x) { return x.id === process.argv[5]; })[0]; console.log("GRADE", JSON.stringify(L.aiBench.grade(it, "", { turns: conv.turns }))); }
  process.exit(0);
})();
