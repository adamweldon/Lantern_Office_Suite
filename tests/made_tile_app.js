// made_tile_app.js -- order t5 (MADE_TILE_APP and GUIDE_MADE_TILE: the Tile Maker, its warning and its help page),
// written before it was built. agent/orders/2026-12-28-tile-maker/ (wins), 2026-12-27-sandbox/, 2026-12-27/RULING.md.
// Mended 2026-12-28: "with no AI, no store and no frame support" presses Make it, as the missing AI is told there on the
// whole page; and it takes W1 out of the text before it looks for its own words.
// M.run, M.ask, M.can and M.left are stood in (in jsdom no frame runs). The screen as a person sees it, at 360
// pixels, is not tried here.
// Usage: node tests/made_tile_app.js [candidate inner source]
"use strict";
var T = require("./made_tile_shared.js");
var ok = T.ok, check = T.check;
var LABEL = "MADE TILE APP";
var MINE = ["MADE_TILE_APP", "GUIDE_MADE_TILE"];
T.need(LABEL, MINE);
var JS = T.withStands(T.JS, ["MADE_TILE_READ", "MADE_TILE_KEEP"]);

var PAGE = "<p>Miles</p>\n<input aria-label=\"miles\">";
var PAGE2 = "<p>Kilometres</p>";
var IDS = "mt-words mt-make mt-title mt-src mt-try mt-stop mt-frame mt-out mt-keep mt-change mt-back mt-list mt-file mt-left".split(" ");
var RAN = { state: "ran", ok: true, problems: [], tests: [], more: false };
var XSS = "<img src=x onerror=alert(1)>";

function stand(p, o) {
  var M = p.L.madeTile = p.L.madeTile || {};
  p.M = M; p.ran = []; p.stops = 0; p.asks = []; p.forge = []; p.left = o.left || null;
  M.can = function () { return !o.noFrames; };
  M.run = function (host, html, opts) {
    p.ran.push(html);
    T.all(p.d, "iframe").forEach(function (f) { f.parentNode.removeChild(f); });
    var f = p.d.createElement("iframe"), rep = o.report || RAN;
    host.appendChild(f);
    if (opts && opts.onChange) opts.onChange(rep);
    return { stop: function () { p.stops++; if (f.parentNode) f.parentNode.removeChild(f); }, report: function () { return rep; }, done: Promise.resolve(rep) };
  };
  M.say = function (r) { return (r.ok ? "It ran." : "It did not run as it should.") + " " + r.problems.map(function (x) { return x.said; }).join(" "); };
  M.left = function (clear) { var v = p.left; if (clear) p.left = null; return v; };
  M.ask = function (what) { p.asks.push(what); return Promise.resolve({ ok: true, title: "Changed", html: PAGE2, report: RAN, tries: 1 }); };
}
async function start(o) {
  o = o || {};
  var p = await T.boot(o.source || JS, o);
  stand(p, o);
  if (p.L.forge) Object.keys(p.L.forge).forEach(function (k) { var f = p.L.forge[k]; if (typeof f === "function") p.L.forge[k] = function () { p.forge.push(k); return f.apply(this, arguments); }; });
  if (o.go !== false) await T.go(p, "madetiles");
  return p;
}
function main(p) { return p.d.querySelector("main"); }
function $(p, id) { var e = p.d.getElementById(id); if (!e) throw new Error("no #" + id); return e; }
function src(p) { return $(p, "mt-src"); }
function out(p) { return $(p, "mt-out").textContent; }
function named(p, re) { var b = T.all(main(p), "button").filter(function (b) { return re.test(b.textContent); })[0]; if (!b) throw new Error("no button " + re); return b; }
async function press(el) { el.click(); await T.sleep(60); }
async function tryText(p, text) { T.type(p, src(p), text); await press($(p, "mt-try")); }
async function keepOne(p, title, html) { T.type(p, $(p, "mt-title"), title); T.type(p, src(p), html); await press($(p, "mt-keep")); return p.M.keep.list().filter(function (r) { return r.html === html; })[0]; }
// Open in the list: the button named Open there (not Open a tile file)
function openInList(p, title) {
  var rows = T.all($(p, "mt-list"), "button").filter(function (b) { return b.textContent === "Open"; }), i, n;
  for (i = 0; i < rows.length; i++) { for (n = rows[i].parentNode; n && n.id !== "mt-list"; n = n.parentNode) if (!title || n.textContent.indexOf(title) >= 0) return rows[i]; }
  if (rows.length) return rows[0];
  throw new Error("no Open in #mt-list");
}

(async function () {
  await check("on the home screen last, named Tile Maker", async function () {
    var p = await start({ go: false }), tiles = T.all(p.d, ".tile .name").map(function (x) { return x.textContent; });
    return [p.L.order[p.L.order.length - 1] === "madetiles" && p.L.apps.madetiles.name === "Tile Maker" && tiles[tiles.length - 1] === "Tile Maker", tiles.slice(-3)];
  });
  await check("it mounts and unmounts with no error; ? opens its guide, with numbered lists and no person's name", async function () {
    var p = await start(), help = p.d.querySelector(".helpbtn");
    var shown = help && help.style.display !== "none";
    help.click();
    var g = p.d.querySelector(".guide-overlay"), text = g ? g.textContent : "";
    var lists = g ? g.querySelectorAll("ol").length : 0;
    await T.go(p, "search"); await T.go(p, "madetiles"); await T.go(p, "search");
    return [shown && !!g && lists >= 1 && /closed frame/.test(text) && text.indexOf(T.RULED) >= 0 && !T.NAMES.test(text) && !p.errs.length, [shown, lists, text.slice(0, 200), p.errs]];
  });
  await check("with no AI, no store and no frame support it mounts, and says which is missing", async function () {
    var p = await T.boot(JS, { blocked: true, noFrames: true });
    await T.go(p, "madetiles"); await T.sleep(100);
    function said() { return main(p).textContent.split(T.LABEL).join("").split(T.RULED).join("").split(T.WARN).join(""); }
    var t = said();
    T.type(p, $(p, "mt-words"), "a mile converter");
    await press($(p, "mt-make"));
    t += " " + said();
    return [!p.errs.length && !!p.d.getElementById("mt-src") && /\bAI\b/.test(t) && /(sav|keep|kept|stor)/i.test(t) && /frame/i.test(t), [t.slice(0, 400), p.errs]];
  });
  await check("the ids of the spec are there; mt-out is aria-live polite", async function () {
    var p = await start(), missing = IDS.filter(function (i) { return !p.d.getElementById(i); });
    return [!missing.length && $(p, "mt-out").getAttribute("aria-live") === "polite", missing];
  });
  await check("every control has a name of its own", async function () {
    var p = await start(), bad = [];
    T.all(main(p), "button, input, textarea, select").forEach(function (e) {
      var label = e.getAttribute("aria-label") || (e.tagName === "BUTTON" ? e.textContent : "") || (e.id && main(p).querySelector("label[for='" + e.id + "']") ? "l" : "") || (e.closest("label") ? e.closest("label").textContent : "") || e.getAttribute("title") || "";
      if (!label.trim() && !(e.type === "file" && e.style.display === "none")) bad.push(e.outerHTML.slice(0, 80));
    });
    return [!bad.length, bad];
  });
  await check("the words and buttons; RULING 2: the ruled sentence, no person's name; nothing offers to put a tile into Lantern", async function () {
    var p = await start(), t = main(p).textContent, b = T.all(main(p), "button").map(function (x) { return x.textContent; });
    var want = ["Make it", "Try it", "Stop", "Keep", "Change it", "Back one version", "Open a tile file"];
    var missing = want.filter(function (w) { return b.indexOf(w) < 0; });
    if (!b.some(function (x) { return /^Save as a file\b/.test(x); })) missing.push("Save as a file ...");
    var attrs = T.all(main(p), "*").map(function (e) { return (e.getAttribute("aria-label") || "") + " " + (e.getAttribute("title") || "") + " " + (e.getAttribute("placeholder") || ""); }).join(" ");
    var offers = b.filter(function (x) { return /\b(add|install|put|merge|make it part)\b.*\bLantern\b/i.test(x); });
    return [!missing.length && t.indexOf(T.RULED) >= 0 && !T.NAMES.test(t + attrs + b.join(" ")) && !offers.length, [missing, offers, T.NAMES.exec(t + attrs + b.join(" ")), t.indexOf(T.RULED) >= 0]];
  });

  await check("Try with an empty box, then prose: a sentence each time, nothing run", async function () {
    var p = await start();
    await tryText(p, "");
    var a = out(p).trim();
    await tryText(p, "I would like a tile about miles.");
    var b = out(p).trim();
    return [a.length > 5 && b.length > 5 && !p.ran.length, [a, b, p.ran.length]];
  });
  await check("Try with a page, then a block: run once a tap, the label over the frame and not inside it", async function () {
    var p = await start();
    await tryText(p, PAGE);
    var n1 = p.ran.length;
    await tryText(p, "MAKE TILE: Miles\n" + PAGE2 + "\nEND");
    var f = p.d.querySelector("iframe");
    var labels = T.all(main(p), "*").filter(function (e) { return e.textContent.trim() === T.LABEL; });
    var over = !!f && labels.some(function (l) { return !l.contains(f) && !!(l.compareDocumentPosition(f) & 4); });
    return [n1 === 1 && p.ran.length === 2 && p.ran[0] === PAGE && p.ran[1] === PAGE2 && over && /It ran\./.test(out(p)), [p.ran, over, out(p)]];
  });
  await check("what check() finds is said and it is still tried", async function () {
    var p = await start();
    await tryText(p, "<p>x</p>\n<img src=\"http://example.com/a.png\">");
    var want = p.M.check("<p>x</p>\n<img src=\"http://example.com/a.png\">", {})[0];
    return [p.ran.length === 1 && !!want && out(p).indexOf(want["do"]) >= 0, [p.ran.length, out(p)]];
  });
  var no = [["big", "<p>" + new Array(60010).join("x") + "</p>"], ["loop", "<p>x</p>\n<script>\nwhile (true) { }\n</script>"], ["empty", "MAKE TILE: e\n<div></div>\nEND"]], i;
  for (i = 0; i < no.length; i++) {
    await check("a tile that check() calls " + no[i][0] + " is said and not run", async function () {
      var p = await start();
      if (no[i][0] === "empty") p.M.check = function () { return [{ kind: "empty", line: 1, said: "Nothing in it.", "do": "Write the whole page between MAKE TILE: and END." }]; };
      await tryText(p, no[i][1]);
      return [!p.ran.length && out(p).trim().length > 5, [p.ran.length, out(p).slice(0, 200)]];
    });
  }

  await check("Keep: in the list; Open puts it in the box and runs nothing (RULING 4)", async function () {
    var p = await start(), r = await keepOne(p, "Miles", PAGE);
    var listed = $(p, "mt-list").textContent.indexOf("Miles") >= 0, n = p.ran.length;
    T.type(p, src(p), "");
    await press(openInList(p, "Miles"));
    return [!!r && listed && src(p).value === PAGE && p.ran.length === n && n === 0, [listed, src(p).value, p.ran.length]];
  });
  await check("with tiles kept, neither a start nor opening the Tile Maker runs one (RULING 4)", async function () {
    var p = await start({ prefill: { "madetiles.docs": { a: { id: "a", title: "A", html: PAGE, prev: null, asked: [], from: "ai", made: 1, updated: 1, ran: { ok: true, at: 1, said: "It ran." } } } } });
    return [!p.ran.length && T.frames(p) === 0 && $(p, "mt-list").textContent.indexOf("A") >= 0, [p.ran.length, T.frames(p)]];
  });
  await check("Change it: ask gets the present text and the words; the answer goes in the box, not kept until Keep; Back one version", async function () {
    var p = await start(), r = await keepOne(p, "Miles", PAGE);
    T.type(p, $(p, "mt-words"), "in kilometres");
    await press($(p, "mt-change"));
    var a = p.asks[0] || {}, box = src(p).value, before = p.M.keep.get(r.id).html;
    await press($(p, "mt-keep"));
    var after = p.M.keep.get(r.id);
    await press($(p, "mt-back"));
    var back = p.M.keep.get(r.id);
    return [a.words === "in kilometres" && a.html === PAGE && box === PAGE2 && before === PAGE && after.html === PAGE2 && back.html === PAGE && src(p).value === PAGE && p.ran.length <= 2, [a, box, before, after.html, back.html, src(p).value]];
  });
  await check("Make it: ask with the words; the answer in the box, nothing kept", async function () {
    var p = await start();
    T.type(p, $(p, "mt-words"), "a mile converter");
    await press($(p, "mt-make"));
    return [p.asks.length === 1 && p.asks[0].words === "a mile converter" && !p.asks[0].html && src(p).value === PAGE2 && !p.M.keep.list().length, [p.asks, src(p).value]];
  });
  await check("Delete asks first", async function () {
    var p = await start(), r = await keepOne(p, "Miles", PAGE);
    var del = function () { return T.all($(p, "mt-list"), "button").filter(function (b) { return b.textContent === "Delete"; })[0] || named(p, /^Delete$/); };
    p.yes = false;
    await press(del());
    var kept = !!p.M.keep.get(r.id), asked = p.asked.length;
    p.yes = true;
    await press(del());
    return [kept && asked === 1 && !p.M.keep.get(r.id), [kept, asked, p.M.keep.list().length]];
  });
  await check("a title and a report holding html stand on the screen as letters", async function () {
    var p = await start({ report: { state: "failed", ok: false, problems: [{ kind: "error", line: 1, said: XSS, "do": "" }], tests: [], more: false } });
    await keepOne(p, XSS, PAGE);
    await tryText(p, PAGE);
    return [!main(p).querySelector("img[src='x']") && $(p, "mt-list").textContent.indexOf(XSS) >= 0 && out(p).indexOf(XSS) >= 0, [$(p, "mt-list").textContent.slice(0, 100), out(p)]];
  });
  await check("Save gives keep.file's name and text to Lantern.download; no person's name in it (RULING 2)", async function () {
    var p = await start(), r = await keepOne(p, "Miles", PAGE), f = p.M.keep.file(r.id);
    await press(named(p, /^Save as a file\b/));
    var g = p.files[0] || {};
    return [g.name === f.name && g.text === f.text && !T.NAMES.test(g.text), [g, f.name]];
  });
  async function openFile(p, body) {
    var inp = main(p).querySelector("input[type=file]");
    if (!inp) throw new Error("no file input");
    Object.defineProperty(inp, "files", { configurable: true, value: [new p.w.File([body], "a.made-tile.txt", { type: "text/plain" })] });
    var e = p.d.createEvent("Event"); e.initEvent("change", true, true); inp.dispatchEvent(e);
    await T.sleep(120);
  }
  await check("Open a tile file reads it back, not run", async function () {
    var p = await start();
    await openFile(p, "A TILE MADE IN LANTERN. IT IS NOT PART OF LANTERN.\nx\n\nMAKE TILE: Miles\n" + PAGE + "\nEND\n");
    return [src(p).value.indexOf(PAGE) >= 0 && /Miles/.test($(p, "mt-title").value + src(p).value) && !p.ran.length, [src(p).value, $(p, "mt-title").value]];
  });
  await check("a file with no tile in it is told", async function () {
    var p = await start(), was = out(p);
    await openFile(p, "a shopping list\nbread");
    return [out(p) !== was && out(p).trim().length > 5 && !p.ran.length, out(p)];
  });
  await check("leaving the tile stops the frame", async function () {
    var p = await start();
    await tryText(p, PAGE);
    var was = T.frames(p);
    await T.go(p, "search");
    return [was === 1 && p.stops >= 1 && T.frames(p) === 0, [was, p.stops, T.frames(p)]];
  });
  await check("left(): the sentence, a button to open it (not run) and one to let it go", async function () {
    var p = await start({ left: { title: "Froze", html: PAGE, at: 1 } });
    var box = $(p, "mt-left"), text = box.textContent, b = T.all(box, "button");
    if (b.length !== 2) return [false, [text, b.length]];
    await press(b.filter(function (x) { return /open/i.test(x.textContent); })[0]);
    var opened = src(p).value === PAGE && !p.ran.length;
    var q = await start({ left: { title: "Froze", html: PAGE, at: 1 } });
    await press(T.all($(q, "mt-left"), "button").filter(function (x) { return !/open/i.test(x.textContent); })[0]);
    return [/Froze/.test(text) && text.trim().length > 20 && opened && !q.left && !q.ran.length, [text, opened, q.left]];
  });
  await check("M.open({title, html}) from another tile: in the box, not run", async function () {
    var p = await start({ go: false });
    await T.go(p, "search");
    p.M.open({ title: "Miles", html: PAGE });
    await T.sleep(120);
    return [p.w.location.hash === "#madetiles" && src(p).value === PAGE && $(p, "mt-title").value === "Miles" && !p.ran.length && T.frames(p) === 0, [p.w.location.hash, p.d.getElementById("mt-src") && src(p).value, p.ran.length]];
  });
  await check("nothing calls forge, registers a tile after the start or uses eval, through keep, try and change", async function () {
    var p = await start(), apps = p.L.order.length, called = [], reg = p.L.register;
    p.L.register = function () { called.push("register"); return reg.apply(this, arguments); };
    p.w.eval = function () { called.push("eval"); };
    p.w.Function = function () { called.push("Function"); return function () {}; };
    await keepOne(p, "Miles", PAGE);
    await tryText(p, PAGE);
    T.type(p, $(p, "mt-words"), "x");
    await press($(p, "mt-change"));
    return [!called.length && !p.forge.length && p.L.order.length === apps && !T.disk(p, "forge.overlays"), [called, p.forge]];
  });
  await check("Search: ten questions on floor tiles and tile drainage get no Tile Maker passage; make a tile finds it", async function () {
    var p = await start({ go: false }), S = p.L.suite;
    var qs = ["how do I lay floor tiles", "what mortar for floor tiles", "how many roof tiles do I need", "how to fix a cracked roof tile", "how does tile drainage work",
      "tile drain depth in a wet field", "how to cut a ceramic tile", "grout between bathroom tiles", "how are clay tiles fired", "how much tile for a kitchen floor"];
    var bad = qs.filter(function (q) { var r = S.passages ? S.passages(q) : []; return /madetiles|Tile Maker/.test(JSON.stringify(r || [], function (k, v) { return k === "d" ? undefined : v; })); });
    var found = S.search("make a tile").some(function (r) { return r.e.id === "madetiles" || /Tile Maker/.test(r.e.title); });
    return [!bad.length && found, [bad, found]];
  });
  // --- 2026-12-28: CHECKS2.md, 12 to 16 -----------------------------------------------------------------------
  function seen(p) {
    var w = p.d.getElementById("mt-warn"), e;
    if (!w || w.textContent.trim() !== T.WARN || !/\bdanger\b/.test(w.className)) return false;
    for (e = w; e && e.nodeType === 1; e = e.parentNode) if (e.hidden || e.style.display === "none" || e.style.visibility === "hidden") return false;
    return !!(w.compareDocumentPosition($(p, "mt-words")) & 4);
  }
  await check("W1 is shown in #mt-warn on the first mount, before the first box, and stays after Try, Stop, Keep and coming back", async function () {
    var p = await start(), a = seen(p) && !src(p).value && !p.ran.length;
    await tryText(p, PAGE); var b = seen(p);
    await press($(p, "mt-stop")); var c = seen(p);
    T.type(p, $(p, "mt-title"), "Miles"); await press($(p, "mt-keep")); var d = seen(p);
    await T.go(p, "search"); await T.go(p, "madetiles"); var e = seen(p);
    return [a && b && c && d && e, [a, b, c, d, e]];
  });
  await check("W1 is shown with no AI, no store and no frame support", async function () {
    var p = await T.boot(JS, { blocked: true, noFrames: true });
    await T.go(p, "madetiles"); await T.sleep(100);
    return [seen(p), main(p).textContent.slice(0, 400)];
  });
  await check("the label over a running tile is W2, W3 is on the screen, and last night's three sentences are in neither module", async function () {
    var p = await start();
    await tryText(p, PAGE);
    var f = p.d.querySelector("iframe"), l = T.all(main(p), "*").filter(function (e) { return e.textContent.trim() === T.LABEL; })[0];
    var code = T.code(T.JS, "MADE_TILE_APP") + T.code(T.JS, "GUIDE_MADE_TILE");
    var old = ["cannot reach your documents, the rest of Lantern or the network", "It runs in a closed frame. Do not type a password into it.", "can put a tile into it;"]
      .filter(function (s) { return code.indexOf(s) >= 0; });
    return [!!f && !!l && !l.contains(f) && !!(l.compareDocumentPosition(f) & 4) && main(p).textContent.indexOf(T.RULED) >= 0 && !old.length, [old, !!l]];
  });
  await check("the guide: W1, W3 and W4 word for word, what goes out offline, and no sentence that says a made tile cannot send anything out", async function () {
    var p = await start(), screen = main(p).textContent;
    p.d.querySelector(".helpbtn").click();
    var g = p.d.querySelector(".guide-overlay"), t = g ? g.textContent : "";
    var want = [T.WARN, T.RULED, T.FRAME, T.OFFLINE].filter(function (s) { return t.indexOf(s) < 0; });
    // W4 says, truly, what a made tile "cannot fetch or open ... on the network": that sentence alone is taken out
    var bad = T.NOSEND.exec((t + " " + screen).split(T.FRAME).join(""));
    return [!want.length && !bad && t.indexOf("Do not type a password into it") >= 0, [want, bad && bad[0]]];
  });
  var SEEN = { state: "ran", ok: true, problems: [], tests: [], more: false };
  await check("Change it after a run of the same page: ask gets said as M.say gave it; after a hand edit: an empty string", async function () {
    var p = await start({ report: SEEN });
    await tryText(p, PAGE);
    T.type(p, $(p, "mt-words"), "x");
    await press($(p, "mt-change"));
    var a = (p.asks[0] || {}).said;
    await tryText(p, PAGE);
    T.type(p, src(p), PAGE + "\n<p>by hand</p>");
    await press($(p, "mt-change"));
    var b = (p.asks[1] || {}).said;
    return [a === p.M.say(SEEN) && b === "", [a, b]];
  });
  await check("Change it on a kept tile opened and not run: ask gets the record's ran.said", async function () {
    var p = await start({ prefill: T.disk0([T.rec("a", "Miles", PAGE, 1000, { ran: { ok: true, at: 1, said: "KEPT SAID" } })]) });
    await press(openInList(p, "Miles"));
    T.type(p, $(p, "mt-words"), "x");
    await press($(p, "mt-change"));
    return [!p.ran.length && (p.asks[0] || {}).said === "KEPT SAID", p.asks[0]];
  });
  await check("M.open with a kept id and another page: in the box, not run; Keep puts the kept page one version back and marks it ai", async function () {
    var p = await start({ prefill: T.disk0([T.rec("a", "Miles", PAGE, 1000, { from: "hand" })]), go: false });
    await T.go(p, "search");
    p.M.open({ id: "a", title: "Miles", html: PAGE2 });
    await T.sleep(120);
    var box = src(p).value === PAGE2 && !p.ran.length;
    await press($(p, "mt-keep"));
    var r = p.M.keep.get("a");
    return [box && !!r && r.html === PAGE2 && !!r.prev && r.prev.html === PAGE && r.from === "ai" && p.M.keep.list().length === 1, [box, r]];
  });
  await check("M.open with a kept id and another title: Keep makes a second tile, the first as it was", async function () {
    var p = await start({ prefill: T.disk0([T.rec("a", "Miles", PAGE, 1000)]), go: false });
    await T.go(p, "search");
    p.M.open({ id: "a", title: "Kilometres", html: PAGE2 });
    await T.sleep(120);
    await press($(p, "mt-keep"));
    var l = p.M.keep.list();
    return [l.length === 2 && p.M.keep.get("a").html === PAGE && p.M.keep.get("a").title === "Miles", l];
  });
  T.noNames(MINE);
  await T.cutEach(MINE, JS);
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
