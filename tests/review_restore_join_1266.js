// review_restore_join_1266.js -- the review of orders j1 and j2 of 2026-12-22 (a restore that JOINS documents, and the
// split of RESTORE_CORE and BACKUP), by a reviewer who did not write them. 320 pairs of a device and a backup, made by a
// generator and kept as data, and hard cases made by hand, are chosen on the Backup screen over a stand-in for the
// browser's storage (a quota, writes refused one by one, two windows on one disk). What is on the disk afterwards is
// counted here, not by the module, and the review's sentences are held to it.
// Rows wrong today are KNOWN by name: see tests/fixtures/review_1266_restore_join/FINDINGS.md.
// Usage: node tests/review_restore_join_1266.js [inner source] (default src/lantern.inner.html)
"use strict";
var J = require("jsdom"), fs = require("fs"), path = require("path");
var WANT = ["CORE", "STORAGE", "LOCALE", "SHELL", "WRITER", "INVOICE", "CARDS", "RESTORE_GROUPS", "RESTORE_JOIN", "RESTORE_CORE", "BACKUP_WORDS", "BACKUP", "WRITER_HISTORY"];
var html = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
function page(t, but) { // but: modules cut out
  return WANT.filter(function (n) { return (but || []).indexOf(n) < 0; }).map(function (n) {
    var a = t.indexOf("// MODULE: " + n + " - START\n"), b = t.indexOf("// MODULE: " + n + " - END\n");
    return a < 0 ? "" : t.slice(a, b);
  }).join("\n") + "\nLantern.injectStyles = Lantern.injectStyles || function () {}; Lantern.shell.start();\n";
}
function size(d) { return Object.keys(d).reduce(function (n, k) { return n + k.length + d[k].length; }, 0); }
// a device: what the browser's disk holds; quota in characters; refuse(key, raw, nth write) -> true to refuse
function device(groups, quota) {
  var d = { disk: {}, quota: quota || 5200000, refuse: null, n: 0, wins: [] };
  Object.keys(groups || {}).forEach(function (k) { d.disk["lantern." + k] = JSON.stringify(groups[k]); });
  return d;
}
function open(js, dev, hash) {
  var vc = new J.VirtualConsole(), o = { said: [], asked: [], errs: [], reloads: 0, yes: true, down: null, dev: dev };
  vc.on("jsdomError", function (e) { if (/navigation/.test(e.message)) o.reloads++; else if (!/Not implemented/.test(e.message)) o.errs.push(String(e.message).slice(0, 200)); });
  var dom = new J.JSDOM("<!DOCTYPE html><body></body>", { url: "https://example.org/#" + (hash || ""), runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = o.w = dom.window, P = w.Storage.prototype, had;
  function tell(k, v) { dev.wins.forEach(function (x) { if (x !== o) { var e = new x.w.Event("storage"); e.key = k; e.newValue = v; x.w.dispatchEvent(e); } }); }
  P.getItem = function (k) { return Object.prototype.hasOwnProperty.call(dev.disk, k) ? dev.disk[k] : null; };
  P.key = function (i) { return Object.keys(dev.disk)[i] || null; };
  Object.defineProperty(P, "length", { get: function () { return Object.keys(dev.disk).length; } });
  P.removeItem = function (k) { if (k in dev.disk) { delete dev.disk[k]; tell(k, null); } };
  P.setItem = function (k, v) {
    v = String(v); had = dev.disk[k];
    var next = size(dev.disk) - (had === undefined ? 0 : k.length + had.length) + k.length + v.length, no = next > dev.quota;
    if (k.indexOf("lantern.") === 0) { dev.n++; if (dev.refuse && dev.refuse(k.slice(8), v, dev.n)) no = true; }
    if (no) { var e = new w.Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; }
    dev.disk[k] = v; if (had !== v) tell(k, v);
  };
  w.alert = function (s) { o.said.push(String(s)); }; w.confirm = function (s) { o.asked.push(String(s)); return o.yes; };
  w.scrollTo = function () {};
  w.eval(js); o.L = w.Lantern; dev.wins.push(o);
  o.L.download = function (n, t) { o.down = t; };
  return o;
}
function close(o) { o.dev.wins = o.dev.wins.filter(function (x) { return x !== o; }); o.w.dispatchEvent(new o.w.Event("pagehide")); o.w.close(); }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function choose(o, data, quick) {
  var t = typeof data === "string" ? data : JSON.stringify(data), i = o.w.document.querySelector("input[type=file]");
  Object.defineProperty(i, "files", { configurable: true, value: [new o.w.File([t], "b.json")] });
  i.dispatchEvent(new o.w.Event("change")); if (!quick) { for (var n = 0; n < 400 && !o.w.document.querySelector("#bk-apply") && !o.said.length && !o.reloads; n++) await wait(5); }
}
function rows(o) { return [].map.call(o.w.document.querySelectorAll(".bk-group"), function (r) { return { key: r.getAttribute("data-key"), text: r.textContent, on: r.querySelector("input").checked, box: r.querySelector("input") }; }); }
function row(o, k) { return rows(o).filter(function (r) { return r.key === k; })[0]; }
function tick(o, f) { rows(o).forEach(function (r) { r.box.checked = typeof f === "function" ? !!f(r.key, r) : f; }); }
function apply(o) { var b = o.w.document.getElementById("bk-apply"); if (b) b.click(); return !!b; }
function text(o, id) { var e = o.w.document.getElementById(id); return e ? e.textContent : ""; }
function press(o, t) { var b = [].filter.call(o.w.document.querySelectorAll("button"), function (x) { return x.textContent === t; })[0]; if (b) b.click(); return !!b; }
function got(dev, k) { var r = dev.disk["lantern." + k]; try { return r === undefined ? undefined : JSON.parse(r); } catch (e) { return r; } }
function snap(dev) { var o = {}; Object.keys(dev.disk).sort().forEach(function (k) { if (k.indexOf("lantern.") === 0) o[k] = dev.disk[k]; }); return JSON.stringify(o); }
function say(o) { return o.said.concat([text(o, "bk-say")]).join(" | "); }

var js = page(html), DIR = path.join(__dirname, "fixtures", "review_1266_restore_join");
var PAIRS = JSON.parse(fs.readFileSync(path.join(DIR, "pairs.json"), "utf8"));
var KNOWN = { // the number is the finding's in FINDINGS.md
  "a letter in the backup that holds a program, on a device with work: said, or not ticked": "(2)",
  "Writer history joined with Writer documents left: the 3 added are there when History is opened, or the review says not": "(3)",
  "invoices, nothing to join, the backup's number higher (its invoices 3 to 8 were made and deleted): the next has a number not used (over 8)": "(4)"
};
var pass = 0, fail = 0, still = 0, seen = {}, has = Object.prototype.hasOwnProperty, Q = "(copy from backup)";
function ok(name, cond, info) {
  var k = has.call(KNOWN, name), rest = info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 420);
  if (k) seen[name] = true;
  if (cond) { pass++; if (k) console.log("KNOWN NOW RIGHT, take it out of KNOWN: " + name); }
  else if (k) { still++; console.log("known  " + KNOWN[name] + " " + name + rest); }
  else { fail++; console.log("FAIL  " + name + rest); }
}
function F(o) { return "{\"__lantern__\":\"1.24.65\"" + Object.keys(o).map(function (k) { return "," + JSON.stringify(k) + ":" + JSON.stringify(o[k]); }).join("") + "}"; }
function own(o, k) { return (Object.getOwnPropertyDescriptor(o, k) || {}).value; }
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function big(n) { return new Array(n + 1).join("x"); }
function copy(x) { return JSON.parse(JSON.stringify(x)); }
// a value as text, its fields in one order; without: fields left out at the top
function flat(v, without) {
  if (!v || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(function (x) { return flat(x); }).join() + "]";
  return "{" + Object.keys(v).filter(function (k) { return (without || []).indexOf(k) < 0; }).sort().map(function (k) { return JSON.stringify(k) + ":" + flat(own(v, k)); }).join() + "}";
}
function joinRow(o, k) { var e = [].filter.call(o.w.document.querySelectorAll(".bk-join"), function (r) { return r.getAttribute("data-key") === k; })[0]; return e ? { text: e.textContent, box: e.querySelector("input") } : { text: "", box: null }; }
function num(t, re) { var m = re.exec(t); return m ? +m[1] : 0; }
function nameOf(key) { return key === "invoice.docs" ? "customer" : key === "writer.snaps" ? "label" : "title"; }
function doc(id, html, u, title) { return { id: id, title: title === undefined ? "Doc " + id : title, html: html, words: 1, updated: u || 5 }; }
function docs(o, u) { var r = {}; Object.keys(o).forEach(function (k) { r[k] = doc(k, o[k], u); }); return r; }
function ids(m) { return Object.keys(m || {}).join(); }

// one pair, as a person presses it: what is wrong with it, in words
async function pair(c) {
  var key = c.key, seed = {}, f = {}, bad = [], o, d, r, t, v, H = Object.keys(c.here), FF = Object.keys(c.file), field = nameOf(key), add = 0, cp = 0, eq = 0, ren = 0, tw = 0, nums = {}, disk1, max = 0;
  seed[key] = c.here; if (c.herenum) seed["invoice.nextnum"] = c.herenum;
  f[key] = c.file; if (c.filenum) f["invoice.nextnum"] = c.filenum;
  d = device(seed); o = open(js, d, "backup"); var was = snap(d);
  await choose(o, F(f)); r = joinRow(o, key); t = r.text;
  if (snap(d) !== was) bad.push("looking at the file changed the disk");
  if (!t) { // no Join: only where the two are the same, or nothing is here
    if (H.length && row(o, key)) bad.push("no Join offered");
    close(o); return { bad: bad, skipped: true };
  }
  if (r.box) { apply(o); if (!o.reloads) bad.push("not joined: " + say(o)); }
  v = got(d, key);
  H.forEach(function (id) { if (!has.call(v, id) || JSON.stringify(own(v, id)) !== JSON.stringify(own(c.here, id))) bad.push("changed or lost here: " + id); var n = own(c.here, id).num; if (n) nums[String(n)] = 1; });
  var order = Object.keys(v).filter(function (id) { return H.indexOf(id) >= 0; }); if (!same(order, H)) bad.push("the order here changed");
  FF.forEach(function (id) {
    var b = own(c.file, id), a, others;
    if (!has.call(c.here, id)) {
      add++; if (b.num && nums[String(b.num)]) tw++;
      if (!has.call(v, id)) { bad.push("not brought: " + id); return; }
      a = own(v, id);
      if (flat(a) !== flat(b)) { ren++; if (key !== "draw.kept" || flat(a, [field]) !== flat(b, [field])) bad.push("brought but not as it was: " + id); }
      return;
    }
    a = own(c.here, id);
    if (flat(a, ["updated"]) === flat(b, ["updated"])) { eq++; return; }
    others = Object.keys(v).filter(function (i) { return i.indexOf(id + "bk") === 0 && /\(copy from backup( \d+)?\)$/.test(own(v, i)[field]) && flat(own(v, i), ["id", "updated", field]) === flat(b, ["id", "updated", field]); });
    if (!others.length) bad.push("the backup's other version is nowhere: " + id);
    if (others.some(function (i) { return H.indexOf(i) < 0; })) { cp++; if (b.num && nums[String(b.num)]) tw++; } else eq++;
  });
  if (Object.keys(v).length !== H.length + add + cp) bad.push("documents in all: " + Object.keys(v).length + ", not " + (H.length + add + cp));
  Object.keys(v).forEach(function (id) { if (String(own(v, id).id) !== id) bad.push("a document under another's id: " + id); });
  if (key === "draw.kept") Object.keys(v).forEach(function (id) { if (H.indexOf(id) < 0 && (!same(own(v, id).title, (own(c.file, id) || {}).title) && String(own(v, id).title).length > 80 || Object.keys(v).some(function (i) { return i !== id && own(v, id).title && String(own(v, i).title).toLowerCase() === String(own(v, id).title).toLowerCase(); }))) bad.push("two kept drawings of one name, or too long: " + own(v, id).title); });
  // the sentences
  if (add + cp) {
    var said = [num(t, /keeps the (\d+) here/), num(t, /adds (\d+) that/), num(t, /(\d+) (?:is|are) in both but/), num(t, /(\d+) (?:is|are) here already/), num(t, /(\d+) (?:has|have) a name already/), num(t, /(\d+) of those coming in/)];
    if (!same(said, [H.length, add, cp, eq, ren, tw])) bad.push("the review said " + said + ", it was " + [H.length, add, cp, eq, ren, tw]);
  } else if (r.box || !/nothing to join/.test(t)) bad.push("nothing to join, not said: " + t);
  if (key === "invoice.docs") {
    disk1 = got(d, "invoice.nextnum"); var nx = num(t, /number then becomes (\d+)/);
    if (nx ? disk1 !== nx : disk1 !== c.herenum) bad.push("next number " + disk1 + ", said " + nx + ", was " + c.herenum);
    Object.keys(v).forEach(function (id) { if (+own(v, id).num > max) max = +own(v, id).num; });
    if (r.box && !(disk1 > max)) bad.push("the next number is used: " + disk1);
  }
  if (r.box && (!/Nothing here is replaced/.test(o.asked[0]) || !/Joined, with everything here kept/.test(o.asked[0]) || !/^Joined: /.test(o.said[0]))) bad.push("asked or told wrong: " + o.asked + o.said);
  if (o.errs.length || o.w.PWN) bad.push("page error " + o.errs);
  press(o, "Export backup file"); var ex = o.down; close(o);
  // the same file again
  was = snap(d); o = open(js, d, "backup"); await choose(o, F(f)); t = joinRow(o, key);
  if (t.box) bad.push("the same file again offers: " + t.text);
  apply(o); if (snap(d) !== was) bad.push("the same file again changed the disk"); close(o);
  // the export onto an empty device
  d = device({}); o = open(js, d, "backup"); await choose(o, ex); apply(o); if (!same(got(d, key), v)) bad.push("the export does not come back whole"); close(o);
  return { bad: bad, skipped: false };
}
(async function () {
  var o, p, d, k, f, was, i, n = 0, a, b, v, t, bad, m;
  for (i = 0; i < PAIRS.length; i++) { a = await pair(PAIRS[i]); if (!a.skipped) n++; ok("pair " + i + " (" + PAIRS[i].key + ")" + (a.skipped ? ": nothing to do" : ": joined, counted by hand, joined again, exported"), !a.bad.length, a.bad); }
  ok("the pairs were tried: " + n + " of them had a Join line", n > 280, n);
  // --- a Join, a Replace and new groups together; each write refused; no room; work waiting in another group
  var L = ["writer.docs", "sheet.docs", "invoice.docs", "draw.kept"];
  var here = { "writer.docs": docs({ a: big(900), b: "mine", c: "edited here" }), "sheet.docs": { s: { id: "s", title: "S", cells: { A1: big(700) }, updated: 3 } }, "invoice.docs": { i: { id: "i", num: 4, customer: "Ann", items: [], updated: 1 } }, "invoice.nextnum": 5,
    "draw.kept": { p: { id: "p", title: "Plan", shapes: [{ t: "x" }], updated: 1 } }, "timer.mins": 3 };
  var file = { "writer.docs": docs({ a: big(900), c: "before", d: big(1200) }, 2), "sheet.docs": { s: { id: "s", title: "S", cells: { A1: "1" }, updated: 1 } }, "invoice.docs": { j: { id: "j", num: 9, customer: "Bo", items: [], updated: 1 } }, "invoice.nextnum": 7,
    "draw.kept": { q: { id: "q", title: "plan", shapes: [{ t: big(300) }], updated: 1 } }, "cards.decks": { k: { id: "k", title: "K", cards: [{ f: big(400), b: "" }], updated: 1 } } };
  var WAYS = { "as it stands": null, "Sheets replaced, the rest joined": ["sheet.docs"], "Writer and Drawings replaced, the rest joined": ["writer.docs", "draw.kept"] };
  async function mixed(label, way, quota, arm, waits, fits) {
    var d = device(here, quota), o = open(js, d, "backup"), before = {}, x, st, e, v, over = WAYS[way] || [];
    if (waits) { x = d.quota; d.quota = size(d.disk); for (var g in waits) o.L.store.set(g, waits[g]); d.quota = x; }
    o.L.store.keys().forEach(function (g) { before[g] = JSON.stringify(o.L.store.get(g)); });
    var was = snap(d); await choose(o, F(file));
    over.forEach(function (g) { row(o, g).box.click(); });
    var text1 = L.map(function (g) { return joinRow(o, g).text; }), took = L.every(function (g) { var j = joinRow(o, g); return !j.box || j.box.checked !== row(o, g).on; });
    d.n = 0; if (arm) d.refuse = arm; apply(o); d.refuse = null;
    var whole = Object.keys(file).every(function (g) {
      if (g === "invoice.nextnum") return got(d, g) === 10;
      v = got(d, g) || {};
      if (here[g] === undefined || over.indexOf(g) >= 0) return same(v, file[g]);
      return Object.keys(here[g]).every(function (id) { return same(v[id], here[g][id]); }) && Object.keys(file[g]).every(function (id) { return v[id] && (has.call(here[g], id) ? flat(here[g][id], ["updated"]) === flat(file[g][id], ["updated"]) || (v[id + "bk1"] && flat(v[id + "bk1"], ["id", "title"]) === flat(file[g][id], ["id", "title"])) : flat(v[id], ["title"]) === flat(file[g][id], ["title"])); });
    }) && same(got(d, "timer.mins"), 3) && Object.keys(waits || {}).every(function (g) { return same(got(d, g), waits[g]); });
    st = whole && o.reloads ? "new" : snap(d) === was ? "old" : "half";
    press(o, "Export backup file"); e = JSON.parse(o.down);
    var words = say(o);
    ok("[" + way + "] " + label + ": all of it and said, or everything as it was and said, and the export has all there was", took && (st === "new" ? /Joined: /.test(words) :
      !o.reloads && !/Joined: |Restored/.test(words) && (st === "old" ? /Nothing was changed/.test(words) : /could not be put back/.test(words)) && Object.keys(before).every(function (g) { return JSON.stringify(e[g]) === before[g]; })), [st, words]);
    if (fits !== undefined) ok("[" + way + "] " + label + ": " + (fits ? "it fits and comes in" : "it does not fit and does not"), (st === "new") === fits, [st, words]);
    var full = size(d.disk); close(o); return full;
  }
  for (var way in WAYS) {
    var full = await mixed("room enough", way, 5200000, null, null, true), low = size(device(here).disk);
    for (var q = low; q < full + 500; q += 173) await mixed("room for " + (q - low) + " more", way, q, null, null, q >= full);
    await mixed("room to the character", way, full, null, null, true); await mixed("one character short", way, full - 1, null, null, false);
    for (m = 1; m <= 12; m++) {
      await mixed("write " + m + " refused once", way, 0, function (m) { return function (k, v, i) { return i === m; }; }(m));
      await mixed("write " + m + " refused from then on", way, 0, function (m) { return function (k, v, i) { return i >= m; }; }(m));
      await mixed("write " + m + " refused from then on, work waiting", way, 0, function (m) { return function (k, v, i) { return i >= m; }; }(m), { "ledger.entries": [{ id: "w", d: big(600) }] });
    }
    await mixed("work waiting in another group, room for both", way, 0, null, { "ledger.entries": [{ id: "w", d: big(600) }] }, true);
    await mixed("work waiting in another group, no room for both", way, full + 300, null, { "ledger.entries": [{ id: "w", d: big(600) }] }, false);
  }

  // --- never a Replace
  d = device(here); o = open(js, d, "backup"); await choose(o, F(file)); p = open(js, d, "backup"); v = got(d, "writer.docs"); v.t = doc("t", "typed there"); p.L.store.set("writer.docs", v); was = snap(d); apply(o);
  ok("another window wrote after the review: a Join is refused, nothing written, and it says choose again", snap(d) === was && !o.reloads && /changed since you opened this file/.test(say(o)), say(o));
  await choose(o, F(file)); apply(o); ok("...chosen again: joined, with what the other window wrote", o.reloads === 1 && got(d, "writer.docs").t && got(d, "writer.docs").d, ids(got(d, "writer.docs")));
  d = device(here); o = open(js, d, "backup"); await choose(o, F(file)); p = open(js, d, "backup"); delete (v = got(d, "writer.docs")).b; p.L.store.set("writer.docs", v); apply(o);
  ok("a letter deleted in another window after the review is not brought back by a Join from before", !o.reloads && !got(d, "writer.docs").b);
  d = device(here); o = open(js, d, "backup"); a = o.L.backupRestore; b = a.read(F(file)); was = snap(d);
  b.groups.forEach(function (g) { g.how = "join"; }); v = a.apply(b.groups); ok("every group asked to be joined, one that is new too: refused whole", v.ok === false && snap(d) === was, v);
  d = device(here, size(device(here).disk)); o = open(js, d, "backup"); v = copy(here["writer.docs"]); v.n = doc("n", big(500)); o.L.store.set("writer.docs", v); d.quota = 5200000; was = snap(d); await choose(o, F(file));
  ok("work in Writer not saved yet: no Join there, and it says what to do", !joinRow(o, "writer.docs").text && /Cannot be joined until what is here is saved: Writer documents\. Make room, press Try saving again/.test(text(o, "bk-nojoin")), text(o, "bk-nojoin"));
  press(o, "Try saving again"); await choose(o, F(file)); apply(o); ok("...which works: saved, chosen again, joined with it", o.reloads === 1 && got(d, "writer.docs").n && got(d, "writer.docs").d, ids(got(d, "writer.docs")));
  // no Join for these, ever
  a = { "ledger.entries": [{ id: "1", amount: 1 }], "codelab.files": [{ id: "f", name: "a", text: "x" }], "planner.events": { "2026-12-22": [{ id: "e", text: "x" }] }, "draw.scene": [{ t: "x" }], "music.song": { title: "s", text: "t" }, "compose.drafts": { letter: "a" }, "timer.mins": 3, "forge.overlays": { X: "1" }, "assist.endpoint": "http://a/", "library.endpoint": "http://a/", "invoice.settings": { biz: "A" }, "invoice.nextnum": 3, "sheet.docs.old": { a: { id: "a" } } };
  b = copy(a); Object.keys(b).forEach(function (k) { b[k] = Array.isArray(b[k]) ? [{ id: "z", t: "z", name: "z", text: "z" }] : typeof b[k] === "object" ? { z: k === "planner.events" ? [] : "z" } : typeof b[k] === "number" ? 9 : "http://z/"; });
  o = open(js, device(a), "backup"); await choose(o, F(b)); was = snap(o.dev); apply(o);
  ok("settings, lists, the song, the drawing in Draw, addresses: no Join, none ticked, nothing changed as it stands", !o.w.document.querySelector(".bk-join") && rows(o).length === 13 && !rows(o).some(function (r) { return r.on; }) && snap(o.dev) === was, rows(o).map(function (r) { return r.key + r.on; }));

  // --- odd documents here
  for (b of [["a number in an id's place", { "7": { id: 7, title: "x", html: "x" } }], ["no id in it", { a: { title: "x", html: "x" } }], ["another's id in it", { a: doc("zz", "x") }], ["an empty document", { a: {}, b: doc("b", "1") }], ["a list in it", { a: { id: "a", title: ["t"], html: { x: 1 } } }]]) {
    d = device({ "writer.docs": b[1] }); o = open(js, d, "backup"); await choose(o, F({ "writer.docs": docs({ a: "file", q: "new", "7": "seven" }) })); apply(o); v = got(d, "writer.docs");
    ok("a document here with " + b[0] + ": kept as it is, and the backup's come in", Object.keys(b[1]).every(function (i) { return same(v[i], b[1][i]); }) && v.q && JSON.stringify(v).indexOf("\"file\"") > 0 && JSON.stringify(v).indexOf("\"seven\"") > 0, v);
  }
  for (b of ["{\"a\":{\"id\":\"a\"},\"b\":null}", "{\"a\":\"text\"}", "[{\"id\":\"a\"}]", "\"x\"", "{\"a\":{\"id\":\"a\",\"ht", "7"]) {
    d = device({}); d.disk["lantern.writer.docs"] = b; was = snap(d); o = open(js, d, "backup"); await choose(o, F({ "writer.docs": docs({ q: "new" }) })); t = text(o, "bk-nojoin"); apply(o);
    ok("what is here is " + b + ": no Join, said, and nothing written as it stands", /what is here cannot be read: Writer documents/.test(t) && snap(d) === was && !o.reloads, [t, say(o)]);
  }
  d = device({ "writer.docs": docs({ a: "1" }) }); o = open(js, d, "backup"); await choose(o, "{\"__lantern__\":\"1\",\"writer.docs\":{\"a\":{\"id\":\"a\",\"title\":\"A\",\"html\":\"first\"},\"a\":{\"id\":\"a\",\"title\":\"A\",\"html\":\"second\"}}}"); apply(o); v = got(d, "writer.docs");
  ok("an id twice in the file: the later one comes in, as a file is read, and the one here stays", v.a.html === "1" && v.abk1 && v.abk1.html === "second", v);
  o = open(js, device({ "writer.docs": docs({ a: "1" }) }), "backup"); await choose(o, F({ "writer.docs": { a: { id: "b", title: "", html: "" } } })); ok("a document in the file under another's id: the group is left out and named, no Join", !joinRow(o, "writer.docs").text && /Writer documents/.test(text(o, "bk-left")));

  // --- very large groups
  function many(n, t, name) { var r = {}; for (var i = 0; i < n; i++) r["m" + i] = doc("m" + i, t + i, 1, name); return r; }
  for (b of [undefined, ""]) {
    d = device({ "writer.docs": many(3000, "here", b) }, 9e9); o = open(js, d, "backup"); a = Date.now(); await choose(o, F({ "writer.docs": many(4000, "file", b) })); apply(o); a = Date.now() - a; v = got(d, "writer.docs");
    ok("3000 here, 4000 in the backup" + (b === "" ? ", none with a title" : "") + ": 3000 copies, 1000 added, in under 20 seconds", Object.keys(v).length === 7000 && a < 20000, [Object.keys(v).length, a]);
  }

  // --- two computers that trade backups, one flashcard deck (or letter) on both
  async function trade(weeks, edited, turn) {
    var A = device({ "cards.decks": { k: { id: "k", title: "Words", cards: [{ f: "a", b: "b", box: 1, due: 1 }], updated: 1 } } }), B = device({ "cards.decks": { k: { id: "k", title: "Words", cards: [{ f: "a", b: "b", box: 2, due: 2 }], updated: 1 } } }), w, x, y, o;
    async function out(d) { var o = open(js, d, "backup"), t; press(o, "Export backup file"); t = o.down; close(o); return t; }
    async function into(d, t) { var o = open(js, d, "backup"); await choose(o, t); apply(o); close(o); }
    for (w = 1; w <= weeks; w++) {
      if (edited) [A, B].forEach(function (d, i) { var m = got(d, "cards.decks"); m.k.cards[0].due = w * 10 + i; d.disk["lantern.cards.decks"] = JSON.stringify(m); });
      x = await out(A); if (!turn) y = await out(B);
      await into(B, x); await into(A, turn ? await out(B) : y);
    }
    function distinct(d) { var s = {}; Object.keys(got(d, "cards.decks")).forEach(function (i) { s[flat(got(d, "cards.decks")[i], ["id", "title", "updated"])] = 1; }); return Object.keys(s).length; }
    return [Object.keys(got(A, "cards.decks")).length, distinct(A), Object.keys(got(B, "cards.decks")).length, distinct(B)];
  }
  a = await trade(6, false, true); ok("two computers trade backups in turn, 6 weeks, nobody works: it settles", a[0] <= 3 && a[2] <= 3, a);
  a = await trade(6, false, false); ok("two computers swap backups, 6 weeks, nobody works: the two decks do not go on growing", a[0] <= 3 && a[2] <= 3, a);
  a = await trade(6, true, false); ok("two computers swap backups, one deck studied on both, 6 weeks: no version stands there more than twice", a[0] <= 2 * a[1] && a[2] <= 2 * a[3] && a[0] <= 13, a);

  // --- Writer history: what History does with what was joined
  function hist(n, u) { var r = {}; for (var i = 0; i < n; i++) r["h" + u + i] = { id: "h" + u + i, docId: "a", label: "Manual", title: "T", html: "h" + u + i, words: 1, taken: u + i, updated: u + i }; return r; }
  async function history(o, d, take) { o.w.location.hash = "writer"; await wait(40); var e = [].filter.call(o.w.document.querySelectorAll("main .list .item .t"), function (x) { return x.textContent === "Doc a"; })[0]; if (e) { e.click(); (e.parentNode).click(); } await wait(20); var t = press(o, "History"); if (take) press(o, "Take snapshot"); return t; }
  a = { "writer.docs": docs({ a: "1" }), "writer.snaps": hist(3, 100) };
  b = { "writer.docs": docs({ a: "1", d: "back" }), "writer.snaps": Object.assign(hist(2, 50), { hd: { id: "hd", docId: "d", label: "Manual", title: "T", html: "old d", words: 1, taken: 1, updated: 1 } }) };
  d = device(a); o = open(js, d, "backup"); await choose(o, F(b)); apply(o); close(o); o = open(js, d, ""); t = await history(o, d);
  ok("history and documents joined, then History opened: all 6 snapshots there", t && Object.keys(got(d, "writer.snaps")).length === 6, [t, ids(got(d, "writer.snaps"))]);
  d = device(a); o = open(js, d, "backup"); await choose(o, F(b)); joinRow(o, "writer.docs").box.click(); t = joinRow(o, "writer.snaps").text; apply(o); close(o); o = open(js, d, ""); v = await history(o, d);
  ok("Writer history joined with Writer documents left: the 3 added are there when History is opened, or the review says not", v && (Object.keys(got(d, "writer.snaps")).length === 6 || /document/.test(t.replace("for each document", ""))), [t, ids(got(d, "writer.snaps"))]);
  d = device({ "writer.docs": docs({ a: "1" }), "writer.snaps": hist(8, 100) }); o = open(js, d, "backup"); await choose(o, F({ "writer.docs": docs({ a: "1" }), "writer.snaps": hist(8, 500) })); t = joinRow(o, "writer.snaps").text; apply(o);
  ok("8 here and 8 newer in the backup: 16 after the Join, and the line says Writer keeps the newest 8", Object.keys(got(d, "writer.snaps")).length === 16 && /keeps the newest 8 for each document/.test(t), t);

  // --- invoices: the next one made in the tile has a number of its own
  function bill(id, n, who, p) { return { id: id, num: n, date: "2026-12-01", customer: who, cdetails: "", items: [{ d: "", q: 1, p: p || 1 }], updated: 1 }; }
  function map() { var r = {}; [].forEach.call(arguments, function (x) { r[x.id] = x; }); return r; }
  async function next(name, h, hn, f, fn, used) {
    var s = { "invoice.docs": h }, g = { "invoice.docs": f }, d, o, was, m; if (hn !== undefined) s["invoice.nextnum"] = hn; if (fn !== undefined) g["invoice.nextnum"] = fn;
    d = device(s); o = open(js, d, "backup"); await choose(o, F(g)); var t = joinRow(o, "invoice.docs").text; apply(o); was = ids(got(d, "invoice.docs")).split(","); close(o); o = open(js, d, "invoice"); press(o, "+ New invoice"); m = got(d, "invoice.docs");
    m = Object.keys(m).filter(function (k) { return was.indexOf(k) < 0; }).map(function (k) { return m[k].num; })[0]; close(o); ok("invoices, " + name + ": the next has a number not used (over " + used + ")", m > used, [m, t]);
  }
  await next("two devices that both reached 3", map(bill("a", 1, "A"), bill("b", 2, "B")), 3, map(bill("c", 1, "C"), bill("d", 2, "D")), 3, 2);
  await next("the backup further on, its last ones deleted", map(bill("a", 1, "A")), 2, map(bill("c", 1, "C")), 9, 8);
  await next("no number in either", map(bill("a", 6, "A")), undefined, map(bill("c", 4, "C")), undefined, 6);
  await next("the number here behind", map(bill("a", 8, "A")), 4, map(bill("c", 2, "C")), 3, 8);
  await next("numbers kept as words", map(bill("a", "8", "A")), 4, map(bill("c", "12", "C")), 3, 12);
  await next("nothing to join, the backup's number higher (its invoices 3 to 8 were made and deleted)", map(bill("a", 1, "A"), bill("b", 2, "B")), 3, map(bill("a", 1, "A")), 9, 8);

  // --- the split: Replace as on 1.24.65 (recorded from its page)
  var REC = JSON.parse(fs.readFileSync(path.join(DIR, "replace_1.24.65.json"), "utf8")), RUN = require(path.join(DIR, "replace_cases.js"));
  for (i = 0; i < REC.length; i++) { a = await RUN.one(i, { open: function (x, h) { return open(js, x, h); }, device: device, choose: choose, rows: rows, tick: tick, apply: apply, text: text, snap: snap, pairs: PAIRS, press: press }); ok("Replace " + i + " (" + REC[i].what + "): lines, ticks, question, words, disk and each write as on 1.24.65", same(a, REC[i]), diff(a, REC[i])); }
  function diff(a, b) { var k; for (k in b) if (!same(a[k], b[k])) return [k, a[k], b[k]]; return Object.keys(a); }

  // --- a module cut out
  for (b of [["RESTORE_JOIN"], ["RESTORE_GROUPS"], ["RESTORE_CORE"], ["BACKUP_WORDS"], ["RESTORE_GROUPS", "RESTORE_JOIN", "RESTORE_CORE", "BACKUP_WORDS"]]) {
    o = open(page(html, b), device(here), "backup"); was = snap(o.dev); await choose(o, F(file)); press(o, "Export backup file"); a = JSON.parse(o.down); delete a.__lantern__;
    ok("without " + b.join(", ") + ": " + (b[0] === "RESTORE_JOIN" ? "the review without a Join, nothing with work ticked" : "it says it cannot restore") + "; the export is whole", !o.errs.length && flat(a) === flat(here) && snap(o.dev) === was && (b[0] === "RESTORE_JOIN" ? !o.w.document.querySelector(".bk-join") && !text(o, "bk-nojoin") && rows(o).filter(function (r) { return r.on; }).length === 1 : /cannot restore a backup/.test(o.said[0]) && !rows(o).length), [o.said, o.errs]);
  }
  // --- the screen
  o = open(js, device(here), "backup"); await choose(o, F(file)); k = o.w.document.getElementById("bk-apply"); joinRow(o, "writer.docs").box.checked = true; row(o, "writer.docs").box.checked = true; o.yes = false; k.click();
  ok("a program ticks both: a Replace, and the question names what would be gone; No does nothing", /1 here is not in the backup and would be gone\. This replaces what is here: Writer documents/.test(o.asked[0]) && snap(o.dev) === snap(device(here)), o.asked);
  joinRow(o, "writer.docs").box.checked = false; joinRow(o, "writer.docs").box.click(); o.yes = true; k.click(); k.click(); ok("...then Join by hand and Yes, pressed twice: joined once", got(o.dev, "writer.docs").b && ids(got(o.dev, "writer.docs")) === "a,b,c,d,cbk1" && o.said.length === 1, [ids(got(o.dev, "writer.docs")), o.said]);
  o = open(js, device({ "writer.docs": docs({ a: "<p>hi</p>" }) }), "backup"); await choose(o, F({ "writer.docs": docs({ x: "<p>hi</p><img src=x onerror=\"window.PWN=1\">" }) }));
  ok("a letter in the backup that holds a program, on a device with work: said, or not ticked", !joinRow(o, "writer.docs").box.checked || /program/.test(joinRow(o, "writer.docs").text), joinRow(o, "writer.docs").text);
  Object.keys(KNOWN).forEach(function (n) { if (!seen[n]) { fail++; console.log("FAIL  the known row is no longer made: " + n); } });
  console.log("known rows, wrong today: " + still);
  console.log(fail ? fail + " REVIEW RESTORE_JOIN 1266 FAILURES (" + pass + " right)" : "ALL REVIEW RESTORE_JOIN 1266 CHECKS PASS (" + (pass + still) + ")");
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FAIL  the test stopped: " + (e && e.stack)); process.exit(1); });
