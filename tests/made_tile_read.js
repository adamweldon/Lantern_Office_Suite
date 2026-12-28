// made_tile_read.js -- order t1 of 2026-12-27 (MADE_TILE_READ: a made tile read out of a text as written, and what
// is surely wrong with it before it runs), written before it was built. agent/orders/2026-12-27-sandbox/.
// Usage: node tests/made_tile_read.js [candidate inner source]
"use strict";
var T = require("./made_tile_shared.js");
var ok = T.ok, check = T.check;
var LABEL = "MADE TILE READ";
T.need(LABEL, ["MADE_TILE_READ"]);

var PAGE = [
  "<!DOCTYPE html>", "<html>", "<head><title>Miles</title></head>", "<body>", "",
  "  <label>Miles <input id=\"m\"></label>", "    <p id=\"o\"></p>", "  <script>",
  "    document.getElementById('m').oninput = function () { document.getElementById('o').textContent = this.value * 1.609344; };",
  "  </script>", "</body>", "</html>"].join("\n");
var DO = {
  empty: "Write the whole page between MAKE TILE: and END.",
  cut: "Write the whole tile again, shorter: at most 90 lines, and end with END.",
  big: "Write it shorter: at most 60,000 characters. Leave pictures out.",
  outside: "Take this line out and write what it brings into the page itself.",
  loop: "Use setInterval(function () { ... }, 50) in place of the loop."
};
function S(body) { return "<p>x</p>\n<script>\n" + body + "\n</script>"; }
function pad(n) { return new Array(n + 1).join("x"); }

(async function () {
  var p = await T.boot(T.JS), M = p.L.madeTile;
  function read(t, o) { return M.read(t, o); }
  function is(r, title, html, closed) {
    return [!!r && r.title === title && r.html === html && (closed === undefined || r.closed === closed), r && [r.title, r.closed, r.html.slice(0, 80), r.html.slice(-60)]];
  }
  // check() keeps the page open for all rows of this file
  function row(name, fn) {
    var r;
    try { r = fn(); if (!Array.isArray(r)) r = [!!r]; }
    catch (e) { r = [false, "threw: " + e.message]; }
    ok(name, r[0], r[1]);
  }
  var block = "MAKE TILE: Miles to km\n" + PAGE + "\nEND";
  row("MAX is 60000", function () { return M.MAX === 60000; });
  row("a plain block: title and page exact, indents and blank lines kept, closed", function () { return is(read(block), "Miles to km", PAGE, true); });
  [["the block in a fence", "```\n" + block + "\n```\nThat is it."],
    ["the page in a fence inside the block", "MAKE TILE: Miles to km\n```html\n" + PAGE + "\n```\nEND"],
    ["bold header", "**MAKE TILE: Miles to km**\n" + PAGE + "\nEND"],
    ["= before the header", "= MAKE TILE: Miles to km\n" + PAGE + "\nEND"],
    ["lower case", "make tile: Miles to km\n" + PAGE + "\nEND"],
    ["MAKE APP:", "MAKE APP: Miles to km\n" + PAGE + "\nEND"],
    ["MAKE MINI APP:", "MAKE MINI APP: Miles to km\n" + PAGE + "\nEND"],
    ["MAKE LANTERN TILE:", "## MAKE LANTERN TILE: Miles to km\n" + PAGE + "\nEND"],
    ["\\r\\n lines", block.replace(/\n/g, "\r\n")],
    ["words before and after", "Here is your tile.\n\n" + block + "\n\nOpen it and type a number."]
  ].forEach(function (c) { row("the same page from: " + c[0], function () { return is(read(c[1]), "Miles to km", PAGE, true); }); });
  row("the prompt's placeholder line copied word for word is taken off", function () {
    return is(read("MAKE TILE: Miles to km\n" + T.PROMPT[1] + "\n" + PAGE + "\nEND"), "Miles to km", PAGE);
  });
  var odd = "<body>\nEnd time: <input>\n<pre>\nANSWER: 3\nEND\n</pre>\nnote x\n= x\n</body>";
  row("lines End time:, ANSWER:, END inside a pre, note x, = x: every line kept", function () { return is(read("MAKE TILE: Odd\n" + odd + "\nEND"), "Odd", odd, true); });
  row("two blocks: the first only, whole", function () { return is(read(block + "\n\nMAKE TILE: Other\n<p>two</p>\nEND"), "Miles to km", PAGE); });
  row("a tile then MAKE SHEET: the sheet is not in it", function () { return is(read(block + "\nMAKE SHEET: y\nA | B\n1 | 2\nEND"), "Miles to km", PAGE); });
  row("no END: to </html>, the prose after cut off, closed", function () { return is(read("MAKE TILE: Miles to km\n" + PAGE + "\nThat does it."), "Miles to km", PAGE, true); });
  row("no END and no </html>: to the end, not closed", function () { return is(read("MAKE TILE: Half\n<p>a</p>\n<script>\nvar a = 1;"), "Half", "<p>a</p>\n<script>\nvar a = 1;", false); });
  row("title <a short title> gives the page's <title>", function () { var r = read("MAKE TILE: <a short title>\n" + PAGE + "\nEND"); return [r && r.title === "Miles", r && r.title]; });
  row("an empty title with no <title> gives Untitled tile", function () { var r = read("MAKE TILE:\n<p>x</p>\nEND"); return [r && r.title === "Untitled tile", r && r.title]; });
  row("tags are taken off a title", function () { var r = read("MAKE TILE: <b>x</b>\n<p>x</p>\nEND"); return [r && r.title === "x", r && r.title]; });
  row("a title of 200 characters gives 60", function () { var r = read("MAKE TILE: " + pad(200) + "\n<p>x</p>\nEND"); return [r && r.title === pad(60), r && r.title.length]; });
  ["Tiles are small squares of fired clay.", "Make a tile: it is easy", "<p>bare</p>", ""].forEach(function (t) {
    row("null for " + JSON.stringify(t), function () { return [read(t) === null, read(t)]; });
  });
  row("with opts.bare a text whose first sign is < is the page", function () { var r = read(PAGE, { bare: true }); return [r && r.html === PAGE && r.title === "Miles", r && [r.title, r.html.length]]; });
  row("with opts.bare prose is still null", function () { return read("It is a page", { bare: true }) === null; });
  row("read(write(t, h)) is t and h for 30 pages", function () {
    var pages = [PAGE, odd, "<p>x</p>\nEND\nEND\n<p>y</p>", "<script>\nvar s = '```';\n</script>", "<pre>\n```\ncode\n```\n</pre>", "  <p>indent</p>", "<p>a</p>\n\n\n<p>b</p>"], i, bad = [];
    for (i = pages.length; i < 30; i++) pages.push("<p>page " + i + "</p>\n" + new Array((i % 5) + 2).join("  <i>" + i + "</i>\n") + "<b>end</b>");
    pages.forEach(function (h, k) { var r = read(M.write("Title " + k, h)); if (!r || r.title !== "Title " + k || r.html !== h) bad.push(k); });
    return [!bad.length, bad];
  });
  row("line(html, n): trimmed, at most 160, empty when there is none", function () {
    return [M.line("a\n   b  \n" + pad(300), 2) === "b" && M.line("a\nb\n" + pad(300), 3).length === 160 && M.line("a", 9) === "", [M.line("a\n   b  ", 2), M.line("a", 9)]];
  });

  // --- check: each kind once, with its line and the line to write ------------------------------------------------
  function one(name, html, opts, kind, line) {
    row("check: " + name, function () {
      var r = M.check(html, opts);
      var good = Array.isArray(r) && r.length === 1 && r[0].kind === kind && r[0]["do"] === DO[kind] && typeof r[0].said === "string" && r[0].said.length > 0 && (line === null || r[0].line === line);
      return [good, r];
    });
  }
  one("empty", "\n  \n", {}, "empty", null);
  one("cut", "<p>x</p>", { closed: false }, "cut", null);
  one("big", "<p>" + pad(60001) + "</p>", {}, "big", null);
  one("outside: a script from https", "<p>x</p>\n<script src=\"https://cdn.example.com/a.js\"></script>", {}, "outside", 2);
  one("outside: a picture from //", "<p>x</p>\n<p>y</p>\n<img src=\"//example.com/a.png\">", {}, "outside", 3);
  one("outside: a stylesheet", "<link rel=\"stylesheet\" href=\"http://example.com/a.css\">\n<p>x</p>", {}, "outside", 1);
  one("outside: @import", "<style>\n@import \"https://example.com/a.css\";\n</style>\n<p>x</p>", {}, "outside", 2);
  one("outside: url() in a style", "<style>\np { background: url(https://example.com/a.png); }\n</style>\n<p>x</p>", {}, "outside", 2);
  one("outside: import in a script", "<p>x</p>\n<script type=\"module\">\nimport a from \"https://example.com/a.js\";\n</script>", {}, "outside", 3);
  one("loop: while (true) with no way out", S("var n = 0;\nwhile (true) {\n  n++;\n}"), {}, "loop", 4);
  one("loop: for (;;)", S("for (;;) { }"), {}, "loop", 3);
  one("loop: while (1)", S("while (1) { window.a = 1; }"), {}, "loop", 3);

  var right = [
    "<a href=\"https://example.com/page\">a link</a>",
    "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"10\" height=\"10\"><rect width=\"10\" height=\"10\"/></svg>",
    "<p>Read https://example.com at home.</p>",
    S("// see https://example.com/a\nvar a = 1;"),
    S("/* src=\"https://example.com/a\" */\nvar a = 1;"),
    S("var u = \"https://example.com/a\";"),
    S("var u = 'ws://example.com/a';"),
    "<style>p { background: url(data:image/png;base64,iVBOR); }</style><p>x</p>",
    "<img src=\"data:image/png;base64,iVBOR\">",
    S("var n = 0;\nwhile (true) { n++; if (n > 3) break; }"),
    S("function f(x) { for (;;) { if (x) return 1; x = 1; } }"),
    S("function* g() { var i = 0; while (true) { yield i++; } }"),
    S("function f() { while (true) { throw new Error('no'); } }"),
    S("async function f() { while (true) { await new Promise(function (r) { setTimeout(r, 50); }); } }"),
    S("var r = /[{]/; var n = 0; while (true) { if (r.test('{') && n++) break; }"),
    S("var r = /\\/\\//; var x = 'a//b'.split(r);"),
    S("var t = `while (true) {}`;"),
    S("var t = \"for (;;) { }\";"),
    S("// while (true) { }"),
    "<body><p>no closing html</p>",
    "<p>no script at all</p>",
    S("for (var i = 0; i < 10; i++) { }"),
    S("var n = 0; while (n < 5) { n++; }"),
    "<p>Load it from <code>src=\"https://example.com\"</code> at home.</p>",
    PAGE];
  row("there are 25 right pages", function () { return right.length === 25; });
  right.forEach(function (h, i) {
    row("check is empty for right page " + (i + 1) + ": " + h.replace(/\n/g, " ").slice(0, 70), function () { var r = M.check(h, { closed: true }); return [Array.isArray(r) && !r.length, r]; });
  });
  row("an unclosed string: no loop, no throw", function () {
    var r = M.check(S("var s = 'abc;\nwhile (true) { }"), {});
    return [r.every(function (x) { return x.kind !== "loop"; }), r];
  });
  row("60,000 characters are checked in under 200 ms", function () {
    var line = "<p title=\"a\">words // and /* more */ words</p>\n", h = new Array(Math.floor(59000 / line.length)).join(line) + S("var a = /x/; var b = 'y';");
    var t = Date.now(); M.check(h.slice(0, 60000), {}); var ms = Date.now() - t;
    return [ms < 200, ms];
  });
  row("check mends nothing and runs nothing: no frame in the page", function () { return T.frames(p) === 0; });
  T.closeAll();
  T.noNames(["MADE_TILE_READ"]);
  await T.cutEach(["MADE_TILE_READ"]);
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
