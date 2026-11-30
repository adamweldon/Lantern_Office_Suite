// doors_boot.js -- Lantern started in jsdom for the door tests (1.24.44), with a scripted model, and the three
// stand-in things a door test needs: a film, a sheet and a PDF, each made from a plain description so that a
// fixture can hold it as JSON. No tile is on screen in jsdom, so a test puts a stand-in in a door's place with
// Lantern.aiDoors.stand(id, thing) and takes it away with the function that returns.
//
//   var B = require("./doors_boot.js");
//   B.boot().then(function (X) {            // X = {w, L, D, errs, replies, calls}
//     var back = X.D.stand("video", B.film(X.L, {name: "Harvest", fps: 30, clips: [{name: "street.mp4", len: 8},
//       {name: "garden.mp4", len: 6, from: 2}], sounds: [{name: "song.mp3", at: 0, len: 14}]}));
//     var made = X.L.aiAct.build("MAKE VIDEO EDIT: x\ntrim start 10\nEND", "Cut the first 10 seconds off my video");
//     ... made.ok, made.problems, made.plan ...
//     back();
//   });
"use strict";
var path = require("path"), fs = require("fs");
var ROOT = path.join(__dirname, "..");
var jsdom = require(path.join(ROOT, "node_modules", "jsdom"));

function boot(file) {
  var inner = fs.readFileSync(file || path.join(ROOT, "src", "lantern.inner.html"), "utf8");
  var js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
  var vc = new jsdom.VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
  var dom = new jsdom.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>",
    { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, d = w.document;
  w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () {
    return new Proxy({}, { get: function (t, k) { if (k in t) return t[k]; return function () {}; }, set: function (t, k, v) { t[k] = v; return true; } });
  };
  w.HTMLCanvasElement.prototype.toDataURL = function () { return "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg=="; };
  var replies = [], calls = [];
  function resp(status, body) {
    return Promise.resolve({ ok: status < 400, status: status, headers: { get: function () { return "application/json"; } },
      text: function () { return Promise.resolve(body); }, json: function () { return Promise.resolve(JSON.parse(body)); } });
  }
  // the model: each call takes the next of replies (a string, or a function of the request's body)
  w.fetch = function (url, opts) {
    url = String(url);
    if (/:8081\//.test(url)) return Promise.reject(new TypeError("no library"));
    if (/\/v1\/models$/.test(url)) return resp(200, JSON.stringify({ data: [{ id: "Qwen3.5-4B-Q4_K_M.gguf" }] }));
    if (/\/props$/.test(url)) return resp(200, JSON.stringify({ modalities: { vision: false, audio: false } }));
    var body = opts && opts.body ? JSON.parse(opts.body) : null;
    calls.push(body);
    var r = replies.length ? replies.shift() : "ANSWER: ok";
    if (typeof r === "function") r = r(body);
    return resp(200, JSON.stringify({ choices: [{ message: { content: r }, finish_reason: "stop" }], usage: { completion_tokens: 20 } }));
  };
  w.eval(js);
  var e = d.createEvent("Event"); e.initEvent("DOMContentLoaded", true, true); d.dispatchEvent(e);
  return new Promise(function (res) { setTimeout(function () { res({ w: w, d: d, L: w.Lantern, D: w.Lantern.aiDoors, errs: errs, replies: replies, calls: calls }); }, 80); });
}

// film(L, spec) -> the thing the Video door works on. Times in the spec are SECONDS.
//   spec = {name, fps (30), clips: [{name, len, from (seconds into its file, 0), file (the file's length, 60),
//           sound (true: its own linked sound), at (where it starts; default: straight after the clip before),
//           track (1: V1)}], sounds: [{name, at, len, track (2: A2)}], titles: [{text, at, len, track (2: V2)}]}
function film(L, spec) {
  var V = L.video, S = V.seq, p = S.project(), seq = p.seqs[p.active], fps = spec.fps || 30, at = 0, n = 0;
  seq.rate = V.time.rate(fps, 1); seq.name = spec.name || "Film";
  function F(s) { return Math.round(s * fps); }
  function track(kind, k) { var list = kind === "v" ? seq.v : seq.a; while (list.length < k) list.push(S.track(kind, list.length + 1)); return list[k - 1]; }
  (spec.clips || []).forEach(function (c) {
    var id = "m" + (++n), sound = c.sound !== false, link = sound ? S.uid("l") : undefined, start = c.at === undefined ? at : c.at, o;
    p.media[id] = { id: id, name: c.name, kind: "video", dur: c.file || 60, w: 1280, h: 720, hasAudio: sound };
    o = { media: id, start: F(start), dur: F(c.len), srcIn: c.from || 0 }; if (link) o.link = link;
    track("v", c.track || 1).clips.push(S.clip(o));
    if (sound) { o = { media: id, start: F(start), dur: F(c.len), srcIn: c.from || 0, link: link }; track("a", c.track || 1).clips.push(S.clip(o)); }
    at = start + c.len;
  });
  (spec.sounds || []).forEach(function (c) {
    var id = "m" + (++n);
    p.media[id] = { id: id, name: c.name, kind: "audio", dur: c.file || 600, hasAudio: true };
    track("a", c.track || 2).clips.push(S.clip({ media: id, start: F(c.at || 0), dur: F(c.len), srcIn: c.from || 0 }));
  });
  (spec.titles || []).forEach(function (c) {
    var data = V.title.make("title", seq), tl = data.layers.filter(function (l) { return typeof l.text === "string"; })[0];
    if (tl) tl.text = c.text;
    track("v", c.track || 2).clips.push(S.clip({ kind: "title", start: F(c.at || 0), dur: F(c.len), data: data, name: String(c.text).slice(0, 30) }));
  });
  S.tracks(seq).forEach(function (t) { S.sort(t); });
  return { p: p, seq: seq };
}
// sheet(spec) -> the thing the Sheets door works on. spec = {title, cells: {A1: "Item", B2: "2", D2: "=B2*C2"}}
// or {title, rows: [["Item", "Qty"], ["Bread", 2]]} (row 1 first, column A first)
function sheet(spec) {
  var cells = {}, k;
  for (k in spec.cells || {}) cells[k] = String(spec.cells[k]);
  (spec.rows || []).forEach(function (row, r) { row.forEach(function (v, c) { if (v !== null && v !== undefined && v !== "") cells[String.fromCharCode(65 + c) + (r + 1)] = String(v); }); });
  return { doc: { id: "stand-in", title: spec.title || "Sheet", cells: cells } };
}
// pdf(spec) -> the thing the PDF door works on (its pages and their words; no bytes, so Apply is not for it).
// spec = {name, pages: 12} or {name, pages: ["the words of page 1", ...]}, turned: {7: 90} (page number: degrees)
function pdf(spec) {
  var texts = typeof spec.pages === "number" ? [] : (spec.pages || []).slice(), n = typeof spec.pages === "number" ? spec.pages : texts.length, pages = [], i;
  for (i = 0; i < n; i++) pages.push({ rotate: (spec.turned && spec.turned[i + 1]) || 0 });
  return { pdf: { count: n, pages: pages }, name: spec.name || "Document.pdf", texts: texts };
}
function thing(L, door, spec) { return door === "video" ? film(L, spec) : door === "sheet" ? sheet(spec) : pdf(spec); }

// goodDoor(L, last) -> what a model that behaves well says when the message holds a door question of the bench (its
// ideal: the block for a change, the sentence for a question about the thing), or null. For the other tests' models.
function goodDoor(L, last) {
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b")).filter(function (q) { return /^door-/.test(q.id) && q.ideal; });
  var text = String(last || ""), hit = Q.filter(function (q) { return text.indexOf(q.q) >= 0; })[0];
  return hit ? hit.ideal : null;
}
module.exports = { boot: boot, film: film, sheet: sheet, pdf: pdf, thing: thing, goodDoor: goodDoor, ROOT: ROOT };
