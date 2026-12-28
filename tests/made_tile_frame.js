// made_tile_frame.js -- order t2 of 2026-12-27 (MADE_TILE_PAGE, MADE_TILE_FRAME: the closed frame), written before
// it was built. agent/orders/2026-12-27-sandbox/. In jsdom no frame's script runs: what a frame DOES (RULING 6: it
// runs, and it cannot leave) is proven only by tests/browser/made_tile_frame_1269.py, which this file does not do.
// Usage: node tests/made_tile_frame.js [candidate inner source]
"use strict";
var T = require("./made_tile_shared.js");
var ok = T.ok, check = T.check;
var LABEL = "MADE TILE FRAME";
T.need(LABEL, ["MADE_TILE_PAGE", "MADE_TILE_GUARD", "MADE_TILE_FRAME"]);
var JS = T.withStands(T.JS, ["MADE_TILE_READ"]);
var JSDOM = require("jsdom").JSDOM;

var TILE = "<p id=\"a\">one</p>\n<script>\nvar a = nothing;\n</script>\n<b>end</b>";
var HARD = "<!DOCTYPE html>\n<html>\n<head><title>x</title></head>\n<body data-x='\"'>\n<p>&amp; \"q\" </iframe> ]]> &lt;</p>\n</body>\n</html>";

// a clock of the test's own, put in after the page has started
function clock(p) {
  var w = p.w, now = Date.now(), q = [], n = 1;
  w.setTimeout = function (f, ms) { q.push({ id: n, at: now + (ms || 0), f: f }); return n++; };
  w.setInterval = function (f, ms) { q.push({ id: n, at: now + (ms || 1), every: ms || 1, f: f }); return n++; };
  w.clearTimeout = w.clearInterval = function (id) { q = q.filter(function (t) { return t.id !== id; }); };
  w.Date.now = function () { return now; };
  if (w.performance) w.performance.now = function () { return now; };
  return async function (ms) {
    var end = now + ms;
    for (;;) {
      q.sort(function (a, b) { return a.at - b.at; });
      if (!q.length || q[0].at > end) break;
      var t = q[0]; now = t.at;
      if (t.every) t.at += t.every; else q.shift();
      if (typeof t.f === "function") t.f(); else w.eval(t.f);
      await null;
    }
    now = end;
    await T.sleep(5);
  };
}
// the page started, M.shell watched for the run id it is given
async function start(o) {
  var p = await T.boot(JS, o), M = p.M = p.L.madeTile, sh = M.shell;
  p.runs = [];
  M.shell = function (html, run) { p.runs.push(run); return sh.apply(this, arguments); };
  return p;
}
function host(p) { var h = p.d.createElement("div"); p.d.body.appendChild(h); return h; }
function msg(p, source, data) {
  var e = new p.w.MessageEvent("message", { data: data });
  Object.defineProperty(e, "source", { configurable: true, value: source });
  Object.defineProperty(e, "origin", { configurable: true, value: "null" });
  p.w.dispatchEvent(e);
}
// run one tile and give the way to speak as its shell
function running(p, html, opts) {
  var h = host(p), r = p.M.run(h, html === undefined ? TILE : html, opts || { title: "t" }), f = h.querySelector("iframe");
  var id = p.runs[p.runs.length - 1];
  return { h: h, r: r, f: f, id: id, say: function (t, more) {
    var d = { lantern: "made-tile", run: id, t: t }, k;
    for (k in more || {}) d[k] = more[k];
    msg(p, f.contentWindow, d);
  } };
}
function settled(promise) { return Promise.race([promise.then(function () { return true; }, function () { return "rejected"; }), T.sleep(200).then(function () { return false; })]); }
function kinds(rep) { return rep.problems.map(function (x) { return x.kind; }).join(); }

(async function () {
  // t2b, 2026-12-28, after the review (finding A): a calculator that uses eval, a plotter that uses new Function. Any script a
  // tile writes runs already under this policy, so 'unsafe-eval' lets out nothing new; the ways out stay in the browser test
  var POLICY = T.CSP.replace("script-src 'unsafe-inline';", "script-src 'unsafe-inline' 'unsafe-eval';");
  await check("CSP is the spec's policy with 'unsafe-eval' beside 'unsafe-inline', and not a word more", async function () { var p = await start(); return [p.M.CSP === POLICY && POLICY !== T.CSP, p.M.CSP]; });
  await check("page(): after the doctype the first tag is the policy meta, equal to CSP; nothing of the tile before it", async function () {
    var p = await start(), pg = p.M.page(TILE, "r1"), first = pg.replace(/^<!DOCTYPE html>/i, "").match(/^\s*<[^>]*?(?:content="[^"]*")?[^>]*>/);
    var d = new JSDOM(pg).window.document, meta = d.querySelector("meta[http-equiv='Content-Security-Policy' i]");
    var good = /^<!DOCTYPE html>/i.test(pg) && !!first && /http-equiv="?Content-Security-Policy/i.test(first[0]) && !!meta && meta.getAttribute("content") === p.M.CSP && d.head.firstElementChild === meta;
    return [good && /x-dns-prefetch-control/i.test(pg.split("\n")[0]), pg.slice(0, 200)];
  });
  await check("page(): all of Lantern's part is on line 1; line n is line n of the tile (with its own doctype, html, head too)", async function () {
    var p = await start(), bad = [];
    [TILE, HARD].forEach(function (t) {
      var a = p.M.page(t, "r1").split("\n"), b = t.split("\n");
      if (a.length !== b.length || a[0].slice(-b[0].length) !== b[0] || a.slice(1).join("\n") !== b.slice(1).join("\n")) bad.push([a.length, b.length]);
    });
    return [!bad.length, bad];
  });
  await check("shell(): one iframe, sandbox exactly allow-scripts, allow empty, no referrer, a title, srcdoc equal to page()", async function () {
    var p = await start(), sh = p.M.shell(HARD, "r7"), d = new JSDOM(sh).window.document, f = d.querySelectorAll("iframe");
    var x = f[0];
    var good = f.length === 1 && x.getAttribute("sandbox") === "allow-scripts" && x.getAttribute("allow") === "" && x.getAttribute("referrerpolicy") === "no-referrer" && !!x.getAttribute("title") && x.getAttribute("srcdoc") === p.M.page(HARD, "r7");
    var meta = d.querySelector("meta[http-equiv='Content-Security-Policy' i]");
    return [good && !!meta && meta.getAttribute("content") === p.M.CSP, [f.length, x && x.getAttribute("sandbox"), sh.slice(0, 160)]];
  });
  await check("can() is true where an iframe has sandbox and srcdoc", async function () { var p = await start(); return p.M.can() === true; });
  await check("run(): one iframe in the host, closed; its srcdoc is the shell", async function () {
    var p = await start(), a = running(p, TILE), f = a.h.querySelectorAll("iframe");
    var x = f[0];
    return [f.length === 1 && x.getAttribute("sandbox") === "allow-scripts" && x.getAttribute("allow") === "" && x.getAttribute("referrerpolicy") === "no-referrer" && !!x.getAttribute("title") && x.getAttribute("srcdoc").indexOf("<iframe") >= 0 && !!a.id, [f.length, x && x.getAttribute("sandbox"), a.id]];
  });
  await check("a second run leaves one frame in the document, and the first ends stopped", async function () {
    var p = await start(), a = running(p), b = running(p, "<p>two</p>");
    var done = await settled(a.r.done);
    return [T.frames(p) === 1 && a.r.report().state === "stopped" && done === true && a.id !== b.id, [T.frames(p), a.r.report().state, done, a.id, b.id]];
  });
  await check("stop() takes the frame away", async function () { var p = await start(), a = running(p); a.r.stop(); return [T.frames(p) === 0 && a.r.report().state === "stopped", a.r.report()]; });

  await check("messages from another window, the page itself, another run, no lantern, a string, null, throwing getters: nothing changes", async function () {
    var p = await start(), a = running(p), was = JSON.stringify(a.r.report()), other = host(p), o = p.d.createElement("iframe");
    other.appendChild(o);
    var d = { lantern: "made-tile", run: a.id, t: "error", text: "x", line: 1 };
    msg(p, o.contentWindow, d);
    msg(p, p.w, d);
    msg(p, null, d);
    msg(p, a.f.contentWindow, { lantern: "made-tile", run: a.id + "z", t: "error", text: "x", line: 1 });
    msg(p, a.f.contentWindow, { run: a.id, t: "error", text: "x", line: 1 });
    msg(p, a.f.contentWindow, "made-tile");
    msg(p, a.f.contentWindow, null);
    var evil = {};
    ["lantern", "run", "t", "text", "line", "n"].forEach(function (k) { Object.defineProperty(evil, k, { get: function () { throw new Error("no"); }, enumerable: true }); });
    msg(p, a.f.contentWindow, evil);
    return [JSON.stringify(a.r.report()) === was && !p.errs.length, [was, a.r.report(), p.errs]];
  });
  await check("a message with html in it stands as those very letters in the report and in say()", async function () {
    var p = await start(), a = running(p), x = "<img src=x onerror=alert(1)>";
    a.say("error", { text: x, line: 3 });
    var rep = a.r.report();
    return [rep.problems.length === 1 && rep.problems[0].said.indexOf(x) >= 0 && p.M.say(rep).indexOf(x) >= 0 && !p.d.querySelector("img[src='x']"), [rep.problems, p.M.say(rep)]];
  });
  await check("t: ask and an unknown t are ignored", async function () {
    var p = await start(), a = running(p), was = JSON.stringify(a.r.report());
    a.say("ask", { n: 1, text: "library" }); a.say("told", {}); a.say("zzz", { text: "x" });
    return [JSON.stringify(a.r.report()) === was, [was, a.r.report()]];
  });

  await check("a clean run: ran, ok, the test listed; done settles 1,500 ms after drawn", async function () {
    var p = await start(), tick = clock(p), changes = 0, a = running(p, TILE, { title: "t", onChange: function () { changes++; } });
    a.say("drawn", { n: 1 }); a.say("test", { text: "one plus one", n: 1 });
    await tick(1400);
    var early = await settled(a.r.done);
    await tick(200);
    var late = await settled(a.r.done), rep = await a.r.done;
    var good = rep.state === "ran" && rep.ok === true && !rep.problems.length && rep.tests.length === 1 && rep.tests[0].name === "one plus one" && rep.tests[0].ok === true && !rep.more;
    return [good && early === false && late === true && changes > 0, [rep, early, late, changes]];
  });
  await check("an error on line 3: failed; said holds the message and line 3 of the tile; do is empty", async function () {
    var p = await start(), a = running(p);
    a.say("error", { text: "ReferenceError: nothing is not defined", line: 3 }); a.say("drawn", { n: 1 });
    var rep = a.r.report(), x = rep.problems[0];
    return [rep.ok === false && rep.problems.length === 1 && x.kind === "error" && x.line === 3 && x.said.indexOf("nothing is not defined") >= 0 && x.said.slice(-("var a = nothing;".length)) === "var a = nothing;" && x["do"] === "", rep];
  });
  await check("drawn 0 is blank, with its do", async function () {
    var p = await start(), tick = clock(p), a = running(p);
    a.say("drawn", { n: 0 }); await tick(1600);
    var rep = await a.r.done;
    return [rep.ok === false && kinds(rep) === "blank" && rep.problems[0]["do"] === "Put something that can be seen in the body.", rep];
  });
  await check("a failed test", async function () {
    var p = await start(), a = running(p);
    a.say("drawn", { n: 1 }); a.say("test", { text: "sum", n: 0 });
    var rep = a.r.report();
    return [rep.ok === false && rep.tests.length === 1 && rep.tests[0].ok === false && rep.problems.some(function (x) { return x.kind === "test"; }), rep];
  });
  await check("left: told as left, never ok", async function () {
    var p = await start(), a = running(p);
    a.say("drawn", { n: 1 }); a.say("left", {});
    var rep = a.r.report();
    return [rep.ok === false && rep.problems.some(function (x) { return x.kind === "left"; }), rep];
  });
  await check("more: the report says there was more", async function () {
    var p = await start(), a = running(p);
    a.say("more", {});
    return [!!a.r.report().more, a.r.report()];
  });
  await check("at most 8 problems, and the same line and words once", async function () {
    var p = await start(), a = running(p), i;
    a.say("error", { text: "same", line: 2 }); a.say("error", { text: "same", line: 2 });
    var one = a.r.report().problems.length;
    for (i = 0; i < 30; i++) a.say("error", { text: "e" + i, line: 1 });
    return [one === 1 && a.r.report().problems.length === 8, [one, a.r.report().problems.length]];
  });
  await check("no message at all for 8 s: silent; done settles", async function () {
    var p = await start(), tick = clock(p), a = running(p);
    await tick(8500);
    var done = await settled(a.r.done), rep = a.r.report();
    return [done === true && rep.state === "silent" && rep.ok === false && kinds(rep).indexOf("silent") >= 0, [done, rep]];
  });
  await check("beats that stop for more than 5 seconds: silent, and the frame is taken away", async function () {
    var p = await start(), tick = clock(p), a = running(p), i;
    a.say("drawn", { n: 1 });
    for (i = 0; i < 4; i++) { await tick(1000); a.say("beat", {}); }
    var during = T.frames(p);
    await tick(8000);
    return [during === 1 && T.frames(p) === 0 && a.r.report().state === "silent", [during, T.frames(p), a.r.report()]];
  });
  await check("trial(): runs off the screen, gives the report, leaves no frame and no host", async function () {
    var p = await start(), tick = clock(p), before = p.d.body.children.length;
    var pr = p.M.trial(TILE, { title: "t" });
    await tick(10);
    var f = p.d.querySelector("iframe");
    var there = !!f;
    msg(p, f.contentWindow, { lantern: "made-tile", run: p.runs[p.runs.length - 1], t: "drawn", n: 1 });
    await tick(1700);
    var rep = await Promise.race([pr, T.sleep(300).then(function () { return null; })]);
    return [there && !!rep && rep.state === "ran" && rep.ok && T.frames(p) === 0 && p.d.body.children.length === before, [there, rep, T.frames(p), p.d.body.children.length - before]];
  });

  // the text a browser gives for each, as the reporter passes it on
  var DOS = [
    ["storage", "error", "SecurityError: Failed to read the 'localStorage' property from 'Window': The document is sandboxed and lacks the 'allow-same-origin' flag.", "There is no storage here: keep it in a variable."],
    ["network", "refused", "connect-src https://example.com/x", "There is no internet here: put it in the page."],
    ["a picture not in the page", "refused", "img-src https://example.com/a.png", "There is no internet here: put it in the page."],
    ["alert", "refused", "alert", "Write it into the page."],
    ["confirm", "refused", "confirm", "Write it into the page."],
    ["prompt", "refused", "prompt", "Write it into the page."],
    ["a file saved", "refused", "a file saved", "No file can be saved from here: show the text in the page, to be copied."]];
  var i;
  for (i = 0; i < DOS.length; i++) {
    await check("do for " + DOS[i][0] + ", word for word", async function () {
      var c = DOS[i], p = await start(), a = running(p);
      a.say(c[1], { text: c[2], line: 3 });
      var x = a.r.report().problems[0];
      return [!!x && x.kind === c[1] && x["do"] === c[3], x];
    });
  }
  await check("say(): first It ran. or It did not run as it should.; never works, correct or safe", async function () {
    var p = await start(), a = running(p);
    a.say("drawn", { n: 1 }); a.say("test", { text: "sum", n: 1 });
    var tick = clock(p), good = p.M.say({ state: "ran", ok: true, problems: [], tests: [{ name: "sum", ok: true }], more: false });
    a.say("error", { text: "boom", line: 1 });
    var bad = p.M.say(a.r.report());
    void tick;
    return [good.indexOf("It ran.") === 0 && bad.indexOf("It did not run as it should.") === 0 && !/\bworks?\b|\bcorrect\b|\bsafe(ly)?\b/i.test(good + " " + bad) && !T.NAMES.test(good + bad), [good, bad]];
  });

  await check("madetiles.trying is on the disk before the frame is in the document; gone after stop()", async function () {
    var p = await start(), seen = [], proto = p.w.Node.prototype;
    ["appendChild", "insertBefore"].forEach(function (n) {
      var f = proto[n];
      proto[n] = function (node) {
        var has = node && (node.nodeName === "IFRAME" || (node.querySelector && node.querySelector("iframe")));
        if (has) seen.push(T.disk(p, "madetiles.trying"));
        return f.apply(this, arguments);
      };
    });
    var a = running(p, TILE, { title: "Mine" }), t = seen[0];
    var good = !!t && t.html === TILE && t.title === "Mine" && !!t.at;
    a.r.stop();
    return [good && !T.disk(p, "madetiles.trying"), [t, T.disk(p, "madetiles.trying")]];
  });
  await check("madetiles.trying is gone after pagehide", async function () {
    var p = await start();
    running(p);
    var was = !!T.disk(p, "madetiles.trying"), e = p.d.createEvent("Event");
    e.initEvent("pagehide", false, false); p.w.dispatchEvent(e);
    return [was && !T.disk(p, "madetiles.trying"), [was, T.disk(p, "madetiles.trying")]];
  });
  await check("at a new start left() gives it back, left(true) clears it, and nothing is run by itself (RULING 4)", async function () {
    var p = await T.boot(JS, { prefill: { "madetiles.trying": { title: "Froze", html: TILE, at: 1 } } });
    var M = p.L.madeTile;
    await T.sleep(100);
    var frames = T.frames(p), a = M.left(), again = M.left();
    var b = M.left(true), c = M.left();
    return [frames === 0 && T.frames(p) === 0 && !!a && a.title === "Froze" && a.html === TILE && !!again && !c && !T.disk(p, "madetiles.trying"), [frames, a, again, b, c]];
  });
  await check("a store that refuses: the tile still runs", async function () {
    var p = await start();
    p.w.Storage.prototype.setItem = function () { var e = new p.w.Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; };
    var a = running(p);
    return [!!a.f && T.frames(p) === 1 && !p.errs.length, [T.frames(p), p.errs]];
  });
  await check("no sandbox on an iframe: can() is false, run and trial say so and make no frame", async function () {
    var p = await T.boot(JS, { noFrames: true }), M = p.L.madeTile, h = host(p);
    var r = M.run(h, TILE, { title: "t" }), a = r.report(), b = await Promise.race([M.trial(TILE, { title: "t" }), T.sleep(500).then(function () { return null; })]);
    return [M.can() === false && !!a && a.ok === false && !!b && b.ok === false && T.frames(p) === 0 && (await settled(r.done)) === true && M.say(b).indexOf("It ran.") !== 0, [M.can(), a, b, T.frames(p)]];
  });
  await check("with MADE_TILE_GUARD dropped no tile runs at all: can() false, the page empty, run() makes no frame and says so", async function () {
    var p = await T.boot(T.cut(JS, ["MADE_TILE_GUARD"])), M = p.L.madeTile, h = host(p), r = M.run(h, TILE, { title: "t" }), a = r.report();
    return [M.can() === false && M.page(TILE, "r1") === "" && a.ok === false && kinds(a) === "silent" && T.frames(p) === 0 && !p.errs.length, [M.can(), a, T.frames(p)]];
  });
  await check("the guard stands in the page, after the run id, before anything of the tile, with no comment in it", async function () {
    var p = await start(), line = p.M.page(TILE, "r1").split("\n")[0], at = line.indexOf(")(\"r1\",function (W,");
    return [at > 0 && at < line.indexOf("<p id=\"a\">one</p>") && !/ \/\/ |\/\*/.test(line), at];
  });
  // finding C: messages the tile sends past its shell, straight to Lantern's page
  await check("500 messages from the tile itself change nothing; the next ends it, and it is said", async function () {
    var p = await start(), a = running(p), inner = {}, i;
    a.say("beat");
    Object.defineProperty(a.f.contentWindow, "0", { configurable: true, value: inner });
    for (i = 0; i < 500; i++) msg(p, inner, { a: i });
    var was = [T.frames(p), a.r.report().problems.length];
    msg(p, inner, { a: 500 });
    var rep = a.r.report();
    for (i = 0; i < 5; i++) msg(p, inner, { a: i });
    return [was.join() === "1,0" && T.frames(p) === 0 && rep.state === "silent" && !rep.ok && /more than 500 messages/.test(p.M.say(rep)) && !p.errs.length, [was, rep, p.errs]];
  });
  // finding B of the second review: a tile tapped before could take the caret, and what is typed, from a box of Lantern's
  await check("the caret in a box of Lantern's, or a key there, ends the tile and it is said; a caret on a button, or a trial, does not end it", async function () {
    var p = await start(), a = running(p), bx = p.d.body.appendChild(p.d.createElement("textarea")), bt = p.d.body.appendChild(p.d.createElement("button"));
    function on(x, k) { x.dispatchEvent(new p.w.Event(k, { bubbles: true })); }
    on(bt, "focusin"); on(bt, "keydown");
    var stays = T.frames(p); on(bx, "focusin");
    var said = p.M.say(a.r.report()), b = running(p), one = T.frames(p); on(bx, "keydown");
    var none = T.frames(p), late = p.M.say(b.r.report());
    p.M.trial(TILE, { title: "t" }); on(bx, "focusin"); on(bx, "keydown");
    return [stays === 1 && one === 1 && none === 0 && T.frames(p) === 1 && a.r.report().state === "stopped" && said === late &&
      said === "Lantern stopped the tile because you clicked or typed outside it. Press Try it to run it again.", [stays, one, none, T.frames(p), said]];
  });
  // order L4 (2026-12-28): after a press on a BUTTON of Lantern's the tile took what was typed next, so any press beside the frame
  // ends it. The frame goes at the press; a box of its place stays until the click, so that a button below it is not moved away
  await check("a press beside the frame ends the tile at once; it is told with the click, before the button's own work; a trial goes on", async function () {
    var out = [], kinds = ["pointerdown", "mousedown", "touchstart"], i, p, a, bt, order;
    function on(p, x, k) { x.dispatchEvent(new p.w.Event(k, { bubbles: true })); }
    for (i = 0; i < 3; i++) {
      p = await start(); order = [];
      var host = p.d.body.appendChild(p.d.createElement("div"));
      bt = p.d.body.appendChild(p.d.createElement("button")); bt.onclick = function () { order.push("button"); };
      a = p.M.run(host, TILE, { title: "t", onChange: function (r) { order.push(r.state); } });
      on(p, bt, kinds[i]); out.push(T.frames(p), host.children.length, order.length);
      on(p, bt, "click"); out.push(order.join("+"), host.children.length, a.report().state, /clicked or typed outside it/.test(p.M.say(a.report())));
      p.M.trial(TILE, { title: "t" }); on(p, bt, kinds[i]); out.push(T.frames(p));
    }
    var want = [0, 1, 0, "stopped+button", 0, "stopped", true, 1];
    return [JSON.stringify(out) === JSON.stringify(want.concat(want, want)), out];
  });
  await check("a press that is no click: told soon after it; and another tile started during a press: the first is told, one frame", async function () {
    var p = await start(), host = p.d.body.appendChild(p.d.createElement("div")), told = [];
    function on(k) { p.d.body.dispatchEvent(new p.w.Event(k, { bubbles: true })); }
    function go(n) { return p.M.run(host, TILE, { title: "t", onChange: function (r) { told.push(n + r.state); } }); }
    go("a"); on("pointerdown"); on("pointercancel"); await T.sleep(800);
    var one = told.join() + host.children.length;
    go("b"); on("pointerdown"); go("c"); var two = told.join() + host.children.length + T.frames(p); on("click");
    return [one === "astopped0" && two === "astopped,bstopped11" && T.frames(p) === 1, [one, two]];
  });
  T.noNames(["MADE_TILE_PAGE", "MADE_TILE_GUARD", "MADE_TILE_FRAME"]);
  ok("no closing script tag is written whole in the modules' strings", !/<\/script/i.test(T.code(T.JS, "MADE_TILE_PAGE") + T.code(T.JS, "MADE_TILE_GUARD") + T.code(T.JS, "MADE_TILE_FRAME")));
  await T.cutEach(["MADE_TILE_PAGE", "MADE_TILE_GUARD", "MADE_TILE_FRAME"], JS);
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
