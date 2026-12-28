// made_tile_keep.js -- order t3 of 2026-12-27 (MADE_TILE_KEEP: the made tiles a person keeps, and the file of one),
// written before it was built. agent/orders/2026-12-27-sandbox/ and agent/orders/2026-12-27/RULING.md (2, 4, 5).
// Usage: node tests/made_tile_keep.js [candidate inner source]
"use strict";
var T = require("./made_tile_shared.js");
var ok = T.ok, check = T.check;
var LABEL = "MADE TILE KEEP";
T.need(LABEL, ["MADE_TILE_KEEP"]);
var JS = T.withStands(T.JS, ["MADE_TILE_READ"]);
var K = "madetiles.docs";
var H1 = "<p>one</p>\n\n  <b>x</b>", H2 = "<p>two</p>", H3 = "<p>three</p>";
var FIELDS = ["asked", "from", "html", "id", "made", "prev", "ran", "title", "updated"];
function big(n) { return new Array(n + 1).join("x"); }
function rec(id, title, html) { return { id: id, title: title, html: html, prev: null, asked: [], from: "hand", made: 1, updated: 1, ran: null }; }
async function start(o) { var p = await T.boot(JS, o); p.K = p.L.madeTile.keep; return p; }
function raw(p) { return p.w.localStorage.getItem("lantern." + K); }
async function later() { await T.sleep(5); }

(async function () {
  await check("put with no id: a record with every field, on the disk under lantern.madetiles.docs, saved true", async function () {
    var p = await start(), r = p.K.put({ title: "A", html: H1, asked: ["make a"], from: "ai" });
    var x = r.rec, d = T.disk(p, K) || {};
    var good = r.saved === true && !!x.id && Object.keys(x).sort().join() === FIELDS.join() && x.title === "A" && x.html === H1 && x.prev === null && x.from === "ai" && x.asked.join() === "make a" && !!x.made && !!x.updated && x.ran === null;
    return [good && !!d[x.id] && d[x.id].html === H1 && p.K.get(x.id).html === H1 && p.K.list().length === 1, [r, d]];
  });
  await check("put with a report: ran is {ok, at, said}", async function () {
    var p = await start(), r = p.K.put({ title: "A", html: H1, from: "hand", report: { state: "ran", ok: true, problems: [], tests: [], more: false } });
    var x = r.rec.ran;
    return [!!x && x.ok === true && !!x.at && typeof x.said === "string", x];
  });
  await check("a new html moves the old one to prev; updated moves, made does not; the same html again leaves prev", async function () {
    var p = await start(), a = p.K.put({ title: "A", html: H1 }).rec, made = a.made, up = a.updated;
    await later();
    var b = p.K.put({ id: a.id, html: H2 }).rec;
    var s1 = !!b.prev && b.prev.html === H1 && b.prev.title === "A" && b.html === H2 && b.title === "A" && b.made === made && b.updated > up;
    var c = p.K.put({ id: a.id, html: H2 }).rec;
    return [s1 && c.prev.html === H1 && p.K.list().length === 1, [b, c, made, up]];
  });
  await check("back changes the two over, twice gives the first", async function () {
    var p = await start(), a = p.K.put({ title: "A", html: H1 }).rec;
    p.K.put({ id: a.id, title: "B", html: H2 });
    p.K.back(a.id);
    var one = p.K.get(a.id), s1 = one.html === H1 && one.title === "A" && one.prev.html === H2 && T.disk(p, K)[a.id].html === H1;
    p.K.back(a.id);
    return [s1 && p.K.get(a.id).html === H2 && p.K.get(a.id).title === "B", [one, p.K.get(a.id)]];
  });
  await check("remove takes that one only", async function () {
    var p = await start(), a = p.K.put({ title: "A", html: H1 }).rec, b = p.K.put({ title: "B", html: H2 }).rec;
    p.K.remove(a.id);
    return [a.id !== b.id && !p.K.get(a.id) && p.K.list().length === 1 && p.K.get(b.id).html === H2 && !T.disk(p, K)[a.id], p.K.list()];
  });
  await check("asked holds the last 20, each at most 300 characters", async function () {
    var p = await start(), a = p.K.put({ title: "A", html: H1 }).rec, i;
    for (i = 0; i < 25; i++) p.K.put({ id: a.id, asked: ["q" + i + " " + big(400)] });
    var q = p.K.get(a.id).asked;
    return [q.length === 20 && q.every(function (s) { return s.length <= 300; }) && /^q24 /.test(q[19]) && /^q5 /.test(q[0]), [q.length, q[0] && q[0].slice(0, 10)]];
  });
  await check("a page over M.MAX is refused: saved false, nothing changed", async function () {
    var p = await start(), a = p.K.put({ title: "A", html: H1 }).rec, was = raw(p);
    var r = p.K.put({ id: a.id, html: big(60001) }), n = p.K.put({ title: "B", html: big(60001) });
    return [r.saved === false && n.saved === false && raw(p) === was && p.K.list().length === 1, [r.saved, n.saved]];
  });
  await check("a full disk: saved false", async function () {
    var p = await start({ quota: 30000 }), r = p.K.put({ title: "A", html: big(50000) });
    return [r.saved === false && raw(p) === null, [r.saved, (raw(p) || "").length]];
  });

  await check("a group with one broken record among two good: list() gives the good ones", async function () {
    var p = await start({ prefill: { "madetiles.docs": { a: rec("a", "A", H1), b: { id: "b", title: 7 }, c: rec("c", "C", H3) } } });
    return [p.K.readable() === true && p.K.list().map(function (r) { return r.id; }).sort().join() === "a,c", p.K.list()];
  });
  var bad = [["a list", [rec("a", "A", H1)]], ["a string", "words"], ["a number", 7]], i;
  for (i = 0; i < bad.length; i++) {
    await check("the group is " + bad[i][0] + ": readable() false, the disk the same byte for byte after every call", async function () {
      var p = await start({ prefill: { "madetiles.docs": bad[i][1] } }), was = raw(p), out = [];
      var r = p.K.readable(), l = p.K.list().length, put = p.K.put({ title: "B", html: H2 });
      [function () { p.K.get("a"); }, function () { p.K.back("a"); }, function () { p.K.remove("a"); }, function () { p.K.file("a"); }, function () { p.K.save("a"); }].forEach(function (f) { try { f(); } catch (e) { out.push(e.message); } });
      return [r === false && l === 0 && put.saved === false && raw(p) === was && !out.length, [r, l, put.saved, raw(p), out]];
    });
  }

  async function filed(title, o) {
    var p = await start(), r = p.K.put({ title: title, html: H1, asked: ["SECRET WORDS"], from: (o && o.from) || "ai", report: o && o.report });
    p.f = p.K.file(r.rec.id); p.id = r.rec.id;
    return p;
  }
  await check("file(): the name", async function () {
    var a = await filed("Tip & split!"), b = await filed("\u043f\u0440\u0438\u0432\u0435\u0442"), c = await filed("../a.b/c");
    var good = a.f.name === "tip-split.made-tile.txt" && b.f.name === "made-tile.made-tile.txt" && /^[a-z0-9-]+\.made-tile\.txt$/.test(c.f.name);
    return [good, [a.f.name, b.f.name, c.f.name]];
  });
  await check("file(): five lines word for word (RULING 2), a blank line, then the block; nothing of asked", async function () {
    var p = await filed("A"), l = p.f.text.split("\n"), v = p.L.version.replace(/\./g, "\\.");
    var good = l[0] === "A TILE MADE IN LANTERN. IT IS NOT PART OF LANTERN." &&
      new RegExp("^Written by the AI in Lantern " + v + ", [^.]*\\d[^.]*\\. In the closed frame: Not tried\\.$").test(l[1]) &&
      l[2] === T.RULED &&
      l[3] === "Nothing in this file runs when it is opened: it is text. The Tile Maker opens it again." &&
      l[4] === "What was typed to the AI is not in this file." && l[5] === "" &&
      l.slice(6).join("\n").replace(/\n+$/, "") === p.L.madeTile.write("A", H1).replace(/\n+$/, "");
    return [good && p.f.text.indexOf("SECRET WORDS") < 0, l.slice(0, 7)];
  });
  await check("file(): a person's tile, and what the closed frame saw", async function () {
    var a = await filed("A", { from: "hand", report: { state: "ran", ok: true, problems: [], tests: [] } });
    var b = await filed("B", { report: { state: "failed", ok: false, problems: [{ kind: "error", line: 1, said: "x", "do": "" }], tests: [] } });
    var x = a.f.text.split("\n")[1], y = b.f.text.split("\n")[1];
    return [/^Written by a person in Lantern /.test(x) && / In the closed frame: It ran\.$/.test(x) && / In the closed frame: It did not run as it should\.$/.test(y), [x, y]];
  });
  await check("file(): M.read on the text gives title and page back; no person's name anywhere in it or on the disk (RULING 2)", async function () {
    var p = await filed("Tip split"), r = p.L.madeTile.read(p.f.text);
    return [!!r && r.title === "Tip split" && r.html === H1 && !T.NAMES.test(p.f.text) && !T.NAMES.test(raw(p)), [r, p.f.text.slice(0, 300)]];
  });
  await check("save(id) gives the file's name and text to Lantern.download", async function () {
    var p = await filed("A");
    p.K.save(p.id);
    return [p.files.length === 1 && p.files[0].name === p.f.name && p.files[0].text === p.f.text, p.files];
  });

  await check("the backup's names for the two groups", async function () {
    var p = await start(), G = p.L.backupGroups;
    return [G.label(K) === "Made tiles" && G.label("madetiles.trying") === "The made tile that was running", [G.label(K), G.label("madetiles.trying")]];
  });
  function exportNow(p) { T.all(p.d, "button").filter(function (b) { return b.textContent === "Export backup file"; })[0].click(); return p.files.pop().text; }
  async function restore(p, body) {
    var inp = p.d.querySelector("input[type=file]"), e = p.d.createEvent("Event");
    Object.defineProperty(inp, "files", { configurable: true, value: [new p.w.File([body], "b.json", { type: "application/json" })] });
    e.initEvent("change", true, true); inp.dispatchEvent(e);
    await T.sleep(80);
    var row = p.d.querySelector("#bk-review .bk-group[data-key='" + K + "']"), text = row ? row.textContent : "";
    T.all(p.d, "#bk-review .bk-group input[type=checkbox]").forEach(function (b) { b.checked = true; });
    var go = p.d.querySelector("#bk-apply");
    if (go) go.click();
    await T.sleep(40);
    return text;
  }
  await check("Export in Backup, erase, restore: the tiles are back, the review says Made tiles, nothing runs (RULING 4)", async function () {
    var p = await start(), a = p.K.put({ title: "A", html: H1 }).rec;
    await T.go(p, "backup");
    var body = exportNow(p);
    var q = await start();
    await T.go(q, "backup");
    var said = await restore(q, body);
    var d = T.disk(q, K) || {};
    return [/Made tiles/.test(said) && !!d[a.id] && d[a.id].html === H1 && q.K.get(a.id).html === H1 && T.frames(q) === 0, [said, d, T.frames(q)]];
  });
  await check("RULING 5: a restore over other made tiles replaces them whole, it does not join them", async function () {
    var p = await start({ prefill: { "madetiles.docs": { n: rec("n", "New", H2) } } });
    await T.go(p, "backup");
    var body = exportNow(p);
    var q = await start({ prefill: { "madetiles.docs": { o: rec("o", "Old", H1) } } });
    await T.go(q, "backup");
    await restore(q, body);
    var d = Object.keys(T.disk(q, K) || {}).sort().join();
    return [d === "n" || d === "o", d];
  });

  await check("nothing here makes an iframe, calls eval or Function, or adds a tile or a Forge overlay", async function () {
    var p = await start(), apps = Object.keys(p.L.apps).join(), order = p.L.order.join(), forge = p.w.localStorage.getItem("lantern.forge.overlays"), called = [];
    p.w.eval = function () { called.push("eval"); };
    p.w.Function = function () { called.push("Function"); return function () {}; };
    var a = p.K.put({ title: "A", html: "<script>window.RAN = 1</script><p>x</p>" }).rec;
    p.K.put({ id: a.id, html: H2 }); p.K.back(a.id); p.K.list(); p.K.file(a.id); p.K.save(a.id); p.K.remove(a.id);
    await T.sleep(30);
    return [!called.length && T.frames(p) === 0 && !p.w.RAN && Object.keys(p.L.apps).join() === apps && p.L.order.join() === order && p.w.localStorage.getItem("lantern.forge.overlays") === forge, [called, T.frames(p)]];
  });
  await check("(SPEC2 W3) the old ruled sentence is nowhere in the module; a file with the old third line still gives its title and page", async function () {
    var old = "Only the people who publish Lantern can put a tile into it;";
    var p = await start();
    var text = ["A TILE MADE IN LANTERN. IT IS NOT PART OF LANTERN.", "Written by a person in Lantern 1.24.69, 2026-12-27. In the closed frame: It ran.",
      "A made tile is not part of Lantern. " + old + " save it as a file to send to them.", "Nothing in this file runs when it is opened: it is text. The Tile Maker opens it again.",
      "What was typed to the AI is not in this file.", "", "MAKE TILE: Old one", H1, "END"].join("\n");
    var r = p.L.madeTile.read(text);
    return [T.code(T.JS, "MADE_TILE_KEEP").indexOf(old) < 0 && !!r && r.title === "Old one" && r.html === H1, r];
  });
  var code = T.code(T.JS, "MADE_TILE_KEEP"), m = /\beval\b|\bFunction\s*\(|\.register\(|forge|iframe|RESTORE_/.exec(code);
  ok("its code names no eval, Function, register, forge or iframe", !m, m && m[0]);
  T.noNames(["MADE_TILE_KEEP"]);
  await T.cutEach(["MADE_TILE_KEEP"], JS);
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
