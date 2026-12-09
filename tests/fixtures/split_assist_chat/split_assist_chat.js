// split_assist_chat.js -- the proof that splitting ASSIST_CHAT (1.24.50, order s1) changed nothing Chat does.
//
// Loads a Lantern inner.html in jsdom and, for every conversation in the bench replay fixtures
// (tests/fixtures/bench_run_*.json: each row's chat turns, or its question, with the model's replies as written), runs
// Lantern.CHAT.converse with a scripted call that hands back those replies in order. It records every messages array the
// call receives (with historyBudget() and prevQuestion() at that moment) and every record converse returns; then
// buildSystem in the three prompt modes, kindOf, trimHistory and historyBudget on fixed questions and histories.
//
//   node split_assist_chat.js record <inner.html> <out.json>   write what a page does (each item as its sha256)
//   node split_assist_chat.js <inner.html> [old.json]          compare a page with the stored 1.24.49 outputs
//   node split_assist_chat.js <inner.html> <old inner.html>    run both pages and compare in full (shows the first difference)
//
// old_1.24.49.json beside this file is what 1.24.49 did (recorded from git show origin/lantern-1.24.49:src/lantern.inner.html),
// each item kept as the sha256 of its JSON (the whole record is 15 MB). Later versions (the turn's own split) replay
// against it; where one differs, run it against the old page itself for the first difference in words.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var HERE = __dirname, FIX = path.join(HERE, "..");
var mode = process.argv[2] === "record" ? "record" : "compare";
var innerPath = mode === "record" ? process.argv[3] : process.argv[2];
var outPath = mode === "record" ? process.argv[4] : null;
var oldPath = mode === "record" ? null : (process.argv[3] || path.join(HERE, "old_1.24.49.json"));
var LIMIT = +(process.env.SPLIT_LIMIT || 0);
var crypto = require("crypto");
function sha(v) { return crypto.createHash("sha256").update(JSON.stringify(v)).digest("hex").slice(0, 32); }
// the stored form: every item of every part as its hash
function hashed(res) {
  var o = {};
  Object.keys(res).forEach(function (p) {
    var v = res[p];
    if (p === "after") o[p] = v;
    else if (p === "system") { o[p] = {}; Object.keys(v).forEach(function (m) { o[p][m] = Array.isArray(v[m]) ? v[m].map(sha) : sha(v[m]); }); }
    else o[p] = Array.isArray(v) ? v.map(function (x) { return p === "conv" ? { from: x.from, calls: x.calls.length, h: sha(x) } : sha(x); }) : sha(v);
  });
  o.hashed = true;
  return o;
}

// --- the conversations: every fixture row, once per (questions, replies) ---
function convs() {
  var seen = {}, out = [];
  fs.readdirSync(FIX).filter(function (f) { return /^bench_run_.*\.json$/.test(f); }).sort().forEach(function (f) {
    var j; try { j = JSON.parse(fs.readFileSync(path.join(FIX, f), "utf8")); } catch (e) { return; }
    [].concat(j.rows || [], j.passed || []).forEach(function (r) {
      if (!r || typeof r !== "object") return;
      var qs, rs;
      if (r.chat && r.chat.length && r.chat.every(function (t) { return t && typeof t.q === "string"; })) {
        qs = r.chat.map(function (t) { return t.q; });
        rs = r.chat.map(function (t) { return typeof t.reply === "string" ? t.reply : ""; });
      } else if (typeof r.q === "string" && typeof r.reply === "string") {
        qs = [r.q];
        rs = typeof r.first === "string" && r.first && r.first !== r.reply ? [r.first, r.reply] : [r.reply];
      } else return;
      var k = JSON.stringify([qs, rs]);
      if (seen[k]) return;
      seen[k] = 1;
      out.push({ from: f + "#" + r.id, qs: qs, rs: rs });
    });
  });
  // and a few of the harness's own, so that what the fixtures seldom reach is run: a command asked over and over in a
  // long reply (once), a LOOKUP with no library, and a long conversation whose history must be cut
  var long = new Array(40).join("The chain slips because the cable has stretched and the gear does not line up. ");
  out.push({ from: "own#lesson-repeat", qs: ["How do I fix a bike chain that slips?"], rs: [new Array(25).join("LESSON: bike chain\n") + long + "\nLESS",
    "LESSON: bike chain\n" + long, "ANSWER: Adjust the cable tension."] });
  out.push({ from: "own#commands", qs: ["How do goats need to be fed in winter?", "And the kids?"], rs: ["MODULES\nLOOKUP: goat feeding winter\n" + long,
    "LOOKUP: goat kids\nREAD: page 3\nEXAMPLES: blink\nEXAMPLE: blink\n" + long, "ANSWER: Hay and water.", "LESSONS: goats\nLESSONS: goats", "ANSWER: Milk first."] });
  var lq = [], lr = [];
  for (var n = 0; n < 12; n++) { lq.push("Tell me more about part " + (n + 1) + " of the water filter, with its sizes " + n + " cm."); lr.push("=" + (n + 2) + "*3\nANSWER: " + long + " {result}"); lr.push("ANSWER: " + long); }
  out.push({ from: "own#long", qs: lq, rs: lr });
  out.push({ from: "own#make", qs: ["Draw a house with a red roof", "Make it bigger"], rs: ["MAKE PICTURE: House\nrect 10 10 80 60\nEND\nANSWER: done", "Make sure the soil stays moist\nMAKE PICTURE: House\nrect 0 0 100 90\nEND"] });
  return out;
}
// --- plain values only: functions, nodes and cycles are named, not followed ---
function plain(v, stack) {
  stack = stack || [];
  if (v === null || typeof v === "number" || typeof v === "boolean" || typeof v === "string") return v;
  if (v === undefined) return "[undefined]";
  if (typeof v === "function") return "[function]";
  if (typeof v !== "object") return "[" + typeof v + "]";
  if (typeof v.nodeType === "number") return "[node " + (v.nodeName || "") + "]";
  if (stack.indexOf(v) >= 0) return "[cycle]";
  stack.push(v);
  var o;
  if (Object.prototype.toString.call(v) === "[object Array]") {
    o = v.map(function (x) { return plain(x, stack); });
    // the list's own marks (turnStart, asked, askedFrom, keepPicture) are part of what is sent
    Object.keys(v).forEach(function (k) { if (!/^\d+$/.test(k)) o.push({ "@mark": k, v: k === "asked" || k === "keepPicture" ? "[ref]" : plain(v[k], stack) }); });
  } else {
    o = {};
    Object.keys(v).sort().forEach(function (k) { if (k !== "ms" && k !== "tps") o[k] = plain(v[k], stack); });
  }
  stack.pop();
  return o;
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

async function runPage(file) {
  var inner = fs.readFileSync(file, "utf8");
  var JS = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  // (mended by the lead, 1.24.50) The page's clock is held at one instant: four of the conversations say the day, and the
  // stored outputs were recorded on 2026-12-08; with the real clock the replay failed the day after it was made.
  dom.window.eval("(function(){var R=Date,T=R.UTC(2026,11,8,18,0,0);function D(a,b,c,d,e,f,g){var n=arguments.length;if(!(this instanceof D))return new R(T).toString();return n===0?new R(T):n===1?new R(a):new R(a,b,c===undefined?1:c,d||0,e||0,f||0,g||0);}D.prototype=R.prototype;D.now=function(){return T;};D.UTC=R.UTC;D.parse=R.parse;window.Date=D;})();");
  var w = dom.window;
  w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new Error("no network")); };
  // a fixed clock and a fixed random, so two pages see the same
  var seed = 12345;
  w.Math.random = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  w.eval(JS);
  var ev = w.document.createEvent("Event"); ev.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(ev);
  await sleep(400);
  var L = w.Lantern, C = L.CHAT, res = { boot: errs.slice(), conv: [], system: {}, kind: [], trim: [], budget: [] };
  var CV = convs();
  if (LIMIT) CV = CV.slice(0, LIMIT);
  // --- the conversations ---
  for (var i = 0; i < CV.length; i++) {
    var cv = CV[i], queue = cv.rs.slice(), calls = [];
    var call = function (messages, o) {
      calls.push({ messages: plain(messages), opts: plain(o || null), budget: C.historyBudget(), prev: C.prevQuestion ? C.prevQuestion() : null });
      return Promise.resolve(queue.length ? queue.shift() : "ANSWER: I do not know.");
    };
    var got, err = null;
    try { got = await C.converse(cv.qs, { call: call, noPuzzle: i % 5 === 4, max_tokens: 1024 }); }
    catch (e) { err = String(e && e.message || e).slice(0, 300); }
    res.conv.push({ from: cv.from, calls: calls, err: err, out: err ? null : plain(got) });
    if (i % 100 === 99) process.stderr.write("  " + (i + 1) + " of " + CV.length + " conversations\n");
  }
  // --- fixed questions: about 200, spread over every fixture's questions ---
  var qs = {};
  CV.forEach(function (cv) { cv.qs.forEach(function (q) { qs[q] = 1; }); });
  var all = Object.keys(qs).sort(), step = Math.max(1, Math.floor(all.length / 200)), fixed = [];
  for (var k = 0; k < all.length; k += step) fixed.push(all[k]);
  fixed = fixed.concat(["", "What is a module?", "Propose a module to improve Lantern", "How many legs do three spiders have?",
    "Seven letters, twice as many", "My brother is having a fit", "What are your capabilities?"]);
  ["full", "short", "library"].forEach(function (m) {
    if (L.aiPrompt && L.aiPrompt.setMode) L.aiPrompt.setMode(m);
    res.system[m] = fixed.map(function (q) { var s; try { s = C.buildSystem(q); } catch (e) { s = "[threw " + e.message + "]"; } return s; });
    res.budget.push({ mode: m, budget: C.historyBudget() });
  });
  if (L.aiPrompt && L.aiPrompt.setMode) L.aiPrompt.setMode("auto");
  res.system.none = (function () { try { return C.buildSystem(); } catch (e) { return "[threw]"; } })();
  res.kind = all.map(function (q) { try { return C.kindOf(q); } catch (e) { return "[threw]"; } });
  res.parse = fixed.concat(["PROPOSE MODULE: FOO\nx\nEND PROPOSAL", "PROPOSE MODULE: A_1 \r\nline\nline2\nEND PROPOSAL\nPROPOSE MODULE: B\n\nEND PROPOSAL"]).map(function (t) { return C.parseProposals(t); });
  res.tool = [L.assist.run("=65*35\n=ANS/2"), L.assist.run("=LEN(\x22word\x22)"), L.assist.run("=NOPE(1)")].map(function (r) { return C.toolText(r); });
  // --- histories: each conversation's own, cut to several budgets, with the marks C.turn sets and a picture ---
  CV.forEach(function (cv, n) {
    if (n % 3) return;
    var h = [];
    cv.qs.forEach(function (q, j) { h.push({ role: "user", content: q + (j === 0 ? "\n\nLIBRARY: passages from the offline encyclopedia (searched for: x)\n\n[1] " + q : "") }); h.push({ role: "assistant", content: cv.rs[j] || "" }); });
    h.push({ role: "user", content: "And then?" });
    var h2 = h.slice(); h2.turnStart = Math.max(0, h2.length - 3);
    var h3 = h.slice(); h3.splice(1, 0, { role: "user", content: [{ type: "text", text: "Look at this" }, { type: "image_url", image_url: { url: "data:x" } }] }); h3.keepPicture = h3[1];
    var h4 = h.slice(); h4.asked = [h4[0]]; h4.askedText = ["short words"]; h4.askedFrom = 0;
    [h, h2, h3, h4].forEach(function (x) {
      [undefined, 400, 2000, 9000].forEach(function (mx) {
        var t; try { t = C.trimHistory(x, mx); } catch (e) { t = "[threw " + e.message + "]"; }
        res.trim.push(plain(t));
      });
    });
  });
  var forin = []; for (var fk in C) forin.push(fk);
  res.after = { errs: errs.length, keys: Object.keys(C).sort(), forin: forin.sort().join(","), lantern: Object.keys(L).sort().join(","), prev: C.prevQuestion() };
  w.close();
  return res;
}

function firstDiff(a, b, p) {
  p = p || "";
  if (JSON.stringify(a) === JSON.stringify(b)) return null;
  if (a && b && typeof a === "object" && typeof b === "object") {
    var ks = Object.keys(a).concat(Object.keys(b)).filter(function (k, i, s) { return s.indexOf(k) === i; });
    for (var i = 0; i < ks.length; i++) { var d = firstDiff(a[ks[i]], b[ks[i]], p + "." + ks[i]); if (d) return d; }
  }
  return p + ": " + JSON.stringify(a).slice(0, 300) + "  !==  " + JSON.stringify(b).slice(0, 300);
}

(async function () {
  var t = Date.now(), res = await runPage(innerPath);
  var nCalls = res.conv.reduce(function (s, c) { return s + c.calls.length; }, 0);
  var summary = res.conv.length + " conversations, " + nCalls + " calls recorded, " + res.system.full.length + " questions x 3 prompts, " +
    res.kind.length + " kinds, " + res.trim.length + " trimmed histories (" + Math.round((Date.now() - t) / 1000) + " s)";
  if (mode === "record") {
    fs.writeFileSync(outPath, JSON.stringify(hashed(res)));
    console.log("recorded: " + summary);
    return;
  }
  var old = /\.html$/.test(oldPath) ? await runPage(oldPath) : JSON.parse(fs.readFileSync(oldPath, "utf8"));
  if (old.hashed) res = hashed(res);
  // the keys of Lantern.CHAT (Object.keys, and so a for-in): exactly as they were, none lost and none added (the family's
  // private Lantern.CHAT._ is not enumerable)
  var lost = old.after.keys.join(",") === res.after.keys.join(",") ? [] : [old.after.keys.join(",") + " became " + res.after.keys.join(",")];
  var oa = old.after, na = res.after;
  delete old.after; delete res.after;
  var parts = ["boot", "conv", "system", "kind", "parse", "tool", "trim", "budget"], bad = 0;
  parts.forEach(function (p) {
    if (p === "conv") {
      var nd = 0, first = null;
      for (var i = 0; i < Math.max(old.conv.length, res.conv.length); i++) {
        var d = firstDiff(old.conv[i], res.conv[i], "conv[" + i + "]");
        if (d) { nd++; if (!first) first = d; }
      }
      console.log((nd ? "FAIL" : "ok  ") + " conversations: " + (old.conv.length - nd) + " of " + old.conv.length + " identical" + (first ? "\n     first: " + first : ""));
      bad += nd;
      return;
    }
    var d = firstDiff(old[p], res[p], p);
    console.log((d ? "FAIL " : "ok   ") + p + (d ? "\n     " + d : ""));
    if (d) bad++;
  });
  if (lost.length) { console.log("FAIL Lantern.CHAT keys: " + lost.join(", ")); bad++; }
  // (mended by the lead, 1.24.50) Lantern's own keys: none of 1.24.49's may be lost; a key added (another module's
  // split adds its private object) is said, not failed.
  var oldL = (oa.lantern || "").split(","), newL = (na.lantern || "").split(",");
  var lostL = oa.lantern ? oldL.filter(function (k) { return newL.indexOf(k) < 0; }) : [];
  var addedL = oa.lantern ? newL.filter(function (k) { return oldL.indexOf(k) < 0; }) : [];
  if (lostL.length) console.log("FAIL Lantern keys lost: " + lostL.join(", "));
  if (addedL.length) console.log("     Lantern keys added since 1.24.49: " + addedL.join(", "));
  if (oa.prev !== na.prev || oa.errs !== na.errs || (oa.forin && oa.forin !== na.forin) || lostL.length) { console.log("FAIL after: " + JSON.stringify([oa.prev, na.prev, oa.errs, na.errs])); bad++; }
  console.log(summary);
  console.log(bad ? "SPLIT REPLAY: DIFFERENT" : "SPLIT REPLAY: IDENTICAL");
  process.exit(bad ? 1 : 0);
})();
