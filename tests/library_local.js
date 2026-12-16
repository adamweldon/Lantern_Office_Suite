// library_local.js -- LIBRARY_LOCAL (contracts C1, C2, C3 of agent/orders/2026-12-15-reader/PLAN.md, section 6):
// Lantern answers the library from ZIM files the page reads itself, at the address "lantern-library:/", in the shapes
// kiwix-serve answers in. The page is loaded in JSDOM as tests/library.js loads it; the two new-format fixture ZIMs of
// tests/fixtures/zim/ are opened through the real modules (Lantern.zimSource.fromBytes -> Lantern.libraryLocal.open);
// NO server answers on port 8081 (a fetch to it rejects) except in the parts that say they stand one in.
//
// Usage: node tests/library_local.js [src/lantern.inner.html]   (or LANTERN_SRC=...)
//
// Decoders: when the page's Lantern.zstd / Lantern.xz cannot decode a small sample (missing, or the stub's "not
// built"), Node's zlib.zstdDecompressSync and Python's lzma stand in for them, and the test says so
// ("decoders: stand-in ..."). The new-format fixtures need zstd only (the climate file); the stand-ins are there so
// this test is about LIBRARY_LOCAL, not about the decoders (tests/zstd_decode.js and tests/xz_decode.js are).
//
// HOW THIS TEST READS THE CONTRACTS where they leave a choice (the worker builds to these readings):
//  C2 "the earlier default did not answer": the wrap cannot ask the network synchronously, so it reads what the
//     engine already knows: LIB.state says the last detect() at the earlier default (LIBRARY_STARTER's or the
//     engine's own) failed or found no books, or the earlier default is "" (a public page, a file page with no
//     library address). Then, with books open, LIB.defaultEndpoint() (and so LIB.endpoint()) is "lantern-library:/".
//     While a Kiwix server answers at the earlier default, it stays the endpoint. When it stops answering, at most
//     two LIB.detect() calls bring the reader in (the first finds Kiwix gone, the second asks the reader).
//     A typed address (store "library.endpoint") always wins; taken away again (setEndpoint("")), at most two
//     detect() calls bring the reader back. open() and close() each lead to a LIB.detect(); this
//     test waits up to 3 s for it to settle and does not require open()'s promise to wait for it.
//  C3 a missing BOOK in any of suggest/search/raw is 404 (C3 says so; kiwix-serve itself gives 400 for search). An
//     entry of another namespace (M/Counter) is not content: raw/<id>/content/Counter is 404. A suggest or search
//     answer gives at most count / pageLength items. Query values are percent-decoded (encodeURIComponent's form).
//     The result of open(): { books: [...] (one per book opened), errors: [...] (one per file that failed, each
//     naming the file and saying why: any shape whose JSON holds the file name and words beyond it) }.
//  Lookups: "named by its own words" means the article's title is a run of the words the lookup is given (the
//     question and the search words the test's model wrote in tests/library.js). Those must come first, with
//     url "lantern-library:/content/<book>/<P>" (P of the article, or of a redirect to it: "Carbon Dioxide"). The rest are printed as NOT BY TITLE lines (full text needed) or
//     NOT HERE lines (tests/library.js's third, full-text book has no fixture), never as failures.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path"), zlib = require("zlib"), crypto = require("crypto"), cp = require("child_process");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var inner = fs.readFileSync(SRC, "utf8");
var JS = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
function hasModule(src, name) { return src.indexOf("// MODULE: " + name + " - START") >= 0 && src.indexOf("// MODULE: " + name + " - END") >= 0; }
if (!hasModule(JS, "LIBRARY_LOCAL")) { console.log("LIBRARY_LOCAL is missing from " + SRC + ": Lantern.libraryLocal cannot be tested"); process.exit(1); }

var ZDIR = path.join(__dirname, "fixtures", "zim"), KX = path.join(__dirname, "fixtures", "kiwix");
var BOOK = "wikipedia_en_climate_change_mini_2024-06", BOOK2 = "wikipedia_en_all_mini_2026-09", EP = "lantern-library:/", KIWIX = "http://127.0.0.1:8081/";
[BOOK, BOOK2].forEach(function (b) {
  if (!fs.existsSync(path.join(ZDIR, b + ".zim")) || !fs.existsSync(path.join(ZDIR, b + ".json"))) {
    console.log("fixture missing: tests/fixtures/zim/" + b + ".zim (and .json); see tests/fixtures/zim/README.md"); process.exit(1);
  }
});
var REF = {}; REF[BOOK] = JSON.parse(fs.readFileSync(path.join(ZDIR, BOOK + ".json"), "utf8")); REF[BOOK2] = JSON.parse(fs.readFileSync(path.join(ZDIR, BOOK2 + ".json"), "utf8"));
var BYTES = {}; BYTES[BOOK] = fs.readFileSync(path.join(ZDIR, BOOK + ".zim")); BYTES[BOOK2] = fs.readFileSync(path.join(ZDIR, BOOK2 + ".zim"));
function P(p) { return String(p).split("/").map(encodeURIComponent).join("/"); }   // C3's P
function sha(s) { return crypto.createHash("sha256").update(Buffer.from(s, "utf8")).digest("hex"); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function within(p, ms, what) {
  return new Promise(function (res, rej) {
    var t = setTimeout(function () { rej(new Error(what + " did not settle in " + ms + " ms")); }, ms);
    Promise.resolve(p).then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
  });
}
function settle(p) { return Promise.resolve(p).then(function (v) { return { v: v }; }, function (e) { return { e: e || new Error("rejected with nothing") }; }); }
async function poll(fn, ms) { var t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (fn()) return true; } catch (e) { } await sleep(20); } try { return !!fn(); } catch (e) { return false; } }

var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 900)); } }
function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

// ---------------------------------------------------------------- the stand-in kiwix-serve (as tests/library.js)
var ARTICLES = {};
fs.readdirSync(KX).filter(function (f) { return /\.html$/.test(f); }).forEach(function (f) {
  var html = fs.readFileSync(path.join(KX, f), "utf8"), p = f.replace(/\.html$/, "");
  ARTICLES[p] = { book: BOOK, path: p, title: p.replace(/_/g, " "), html: html, text: html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").toLowerCase() };
});
(function () {
  var lj = fs.readFileSync(path.join(__dirname, "library.js"), "utf8");
  var blk = /var BOOK2 = "wikipedia_en_all_mini_2026-09", SYN = \{\n([\s\S]*?)\n\};/.exec(lj);
  if (!blk) { console.log("tests/library.js no longer holds its SYN articles where this test reads them"); process.exit(1); }
  blk[1].split("\n").forEach(function (line) {
    var m = /^\s*("(?:[^"\\]|\\.)*"):\s*("(?:[^"\\]|\\.)*"),?\s*$/.exec(line);
    if (!m) return;
    var k = JSON.parse(m[1]), v = JSON.parse(m[2]), t = k.replace(/_/g, " ");
    ARTICLES[BOOK2 + "/" + k] = { book: BOOK2, path: k, title: t, text: (t + " " + v).toLowerCase(),
      html: "<html><head><title>" + t + "</title></head><body><div id=\"mw-content-text\"><p>" + v + "</p></div></body></html>" };
  });
  ARTICLES[BOOK2 + "/Everest"] = { book: BOOK2, path: "Everest", title: "Everest", text: ARTICLES[BOOK2 + "/Mount_Everest"].text, html: ARTICLES[BOOK2 + "/Mount_Everest"].html };
})();
function resp(status, body, type) {
  return Promise.resolve({ ok: status < 400, status: status, headers: { get: function () { return type; } },
    text: function () { return Promise.resolve(body); }, json: function () { return Promise.resolve(JSON.parse(body)); } });
}
function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function kiwix(u, K) {   // K = { up, two }
  if (!K.up) return Promise.reject(new TypeError("Failed to fetch"));
  var ok2 = function (b) { return b === BOOK || (K.two && b === BOOK2); };
  if (u.pathname === "/catalog/v2/entries") {
    var cat = fs.readFileSync(path.join(KX, "catalog.xml"), "utf8");
    if (K.two) cat = cat.replace("</feed>", "<entry><title>Wikipedia</title><language>eng</language><name>wikipedia_en_all</name>" +
      "<tags>_ftindex:yes</tags><articleCount>6900000</articleCount><link type=\"text/html\" href=\"/content/" + BOOK2 + "\" /></entry></feed>");
    return resp(200, cat, "application/atom+xml");
  }
  if (u.pathname === "/search") {
    var bn = u.searchParams.get("books.name");
    if (!ok2(bn)) return resp(400, "<error>No such book</error>", "application/xml");
    var words = (u.searchParams.get("pattern") || "").toLowerCase().split(/\s+/).filter(Boolean);
    var hits = Object.keys(ARTICLES).filter(function (k) { return ARTICLES[k].book === bn && words.every(function (wd) { return ARTICLES[k].text.indexOf(wd) >= 0; }); });
    var items = hits.slice(0, +u.searchParams.get("pageLength") || 25).map(function (k) {
      return "<item><title>" + esc(ARTICLES[k].title) + "</title><link>/content/" + bn + "/" + ARTICLES[k].path + "</link><description>..." +
        esc(ARTICLES[k].text.slice(0, 120)) + "...</description><book><title>Climate change by Wikipedia</title></book><wordCount>300</wordCount></item>";
    }).join("");
    return resp(200, "<?xml version=\"1.0\" encoding=\"UTF-8\"?><rss version=\"2.0\"><channel><title>Search</title>" + items + "</channel></rss>", "application/rss+xml");
  }
  if (u.pathname === "/suggest") {
    var term = (u.searchParams.get("term") || "").toLowerCase(), sb = u.searchParams.get("content");
    var sug = Object.keys(ARTICLES).filter(function (k) { return ARTICLES[k].book === sb && ok2(sb) && ARTICLES[k].title.toLowerCase().indexOf(term) === 0; })
      .map(function (k) { return { value: ARTICLES[k].title, label: ARTICLES[k].title, kind: "path", path: ARTICLES[k].path }; });
    return resp(200, JSON.stringify(sug), "application/json");
  }
  var m = /^\/raw\/([^\/]+)\/content\/(.+)$/.exec(u.pathname);
  if (m && m[1] === BOOK && ARTICLES[m[2]]) return resp(200, ARTICLES[m[2]].html, "text/html");
  if (m && K.two && m[1] === BOOK2 && ARTICLES[BOOK2 + "/" + m[2]]) return resp(200, ARTICLES[BOOK2 + "/" + m[2]].html, "text/html");
  return resp(404, "not found", "text/html");
}

// ---------------------------------------------------------------- a page
// boot(js, {url, kiwix}) -> {w, L, log}: log.all = every fetch, in order; log.kiwix = those to :8081; log.lib = any
// fetch of a lantern-library: address (there must never be one); model replies are scripted as in tests/library.js.
async function boot(js, o) {
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>",
    { url: o.url || "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, log = { all: [], kiwix: [], lib: [], errs: errs, replies: [], calls: [] };
  w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function (url, opts) {
    url = String(url && url.url || url);
    log.all.push(url);
    if (/^lantern-library:/i.test(url)) { log.lib.push(url); return Promise.reject(new TypeError("Failed to fetch")); }
    var u; try { u = new w.URL(url); } catch (e) { return Promise.reject(new TypeError("Failed to fetch")); }
    if (u.port === "8081") { log.kiwix.push(url); return o.kiwix ? kiwix(u, o.kiwix) : Promise.reject(new TypeError("Failed to fetch")); }
    if (u.origin === new w.URL(o.url || "http://127.0.0.1:8080/").origin && /^https?:/.test(u.protocol)) {
      if (/\/v1\/models$/.test(url)) return resp(200, JSON.stringify({ data: [{ id: "scripted" }] }), "application/json");
      if (/chat\/completions/.test(url)) {
        var body = opts && opts.body ? JSON.parse(opts.body) : null;
        log.calls.push(body);
        var r = log.replies.length ? log.replies.shift() : "ANSWER: Not in my library.";
        if (typeof r === "function") r = r(body);
        return resp(200, JSON.stringify({ choices: [{ message: { content: r }, finish_reason: "stop" }], usage: { completion_tokens: 10 } }), "application/json");
      }
    }
    return Promise.reject(new TypeError("Failed to fetch"));
  };
  await sleep(10);
  w.eval(js);
  await sleep(80);
  var L = w.Lantern;
  await poll(function () { return L.library && L.library.state && L.library.state.checked; }, 3000);
  return { w: w, L: L, log: log, dom: dom };
}

// ---------------------------------------------------------------- decoders
var decoderNote = [];
function decoders(pg) {
  var w = pg.w, L = pg.L, U8 = w.eval("Uint8Array"), used = [];
  function nodeBuf(x) { try { return Buffer.from(x.buffer, x.byteOffset, x.byteLength); } catch (e) { return Buffer.from(Array.prototype.slice.call(x)); } }
  var sample = Buffer.from(new Array(40).join("Lantern reads its library. "));
  var zok = false;
  try { var zo = L.zstd && L.zstd.decode(new U8(zlib.zstdCompressSync(sample))); zok = !!zo && nodeBuf(zo).equals(sample); } catch (e) { zok = false; }
  if (!zok) {
    L.zstd = L.zstd || {};
    L.zstd.decode = function (input) { return new U8(zlib.zstdDecompressSync(nodeBuf(input))); };
    used.push("zstd (Node zlib.zstdDecompressSync)");
  }
  var xok = false, xz = cp.spawnSync("python3", ["-c", "import sys,lzma;sys.stdout.buffer.write(lzma.compress(sys.stdin.buffer.read(),format=lzma.FORMAT_XZ))"], { input: sample });
  try { var xo = L.xz && L.xz.decode(new U8(xz.stdout)); xok = !!xo && nodeBuf(xo).equals(sample); } catch (e) { xok = false; }
  if (!xok) {
    L.xz = L.xz || {};
    L.xz.decode = function (input) {
      var r = cp.spawnSync("python3", ["-c", "import sys,lzma;sys.stdout.buffer.write(lzma.decompress(sys.stdin.buffer.read()))"], { input: nodeBuf(input) });
      if (r.status !== 0) throw new Error("xz (stand-in): " + String(r.stderr).slice(0, 200));
      return new U8(r.stdout);
    };
    used.push("xz (Python lzma)");
  }
  var line = used.length ? "decoders: stand-in for " + used.join(", ") : "decoders: the page's own";
  if (decoderNote.indexOf(line) < 0) { decoderNote.push(line); console.log(line); }
}
function source(pg, name, buf) {
  var U8 = pg.w.eval("Uint8Array");
  return pg.L.zimSource && typeof pg.L.zimSource.fromBytes === "function" ? pg.L.zimSource.fromBytes(name, new U8(buf)) : null;
}

// ---------------------------------------------------------------- lookups (tests/library.js's questions)
// [question, the search words its model wrote ("" = the question alone), book, the article, how: "lookup" | "readFirst"]
var BY_TITLE = [
  ["What is ocean acidification?", "ocean acidification", BOOK, "Ocean acidification"],
  ["Why are methane emissions rising?", "", BOOK, "Methane emissions"],
  ["How many kilograms of methane did human activities release in 2019?", "methane emissions", BOOK, "Methane emissions"],
  ["What makes coral turn white?", "coral bleaching", BOOK, "Coral bleaching"],
  ["Explain in detail why coral bleaching happens", "", BOOK, "Coral bleaching", "readFirst"],
  ["What is the molar mass of carbon dioxide?", "", BOOK, "Carbon dioxide"],
  ["methane emissions", "methane emissions", BOOK, "Methane emissions"],
  ["How tall is Mount Everest?", "Mount Everest height", BOOK2, "Mount Everest"],
  ["Who is the ohm, the unit of resistance, named after?", "ohm unit named after", BOOK2, "Ohm"],
  ["Which organ produces insulin?", "organ produces insulin", BOOK2, "Insulin"],
  ["In what year did people first land on the Moon?", "Moon landing year", BOOK2, "Moon landing"],
  ["What causes the seasons on Earth?", "cause of seasons Earth", BOOK2, "Season"]
];
var NOT_BY_TITLE = [
  ["Which metal has the highest electrical conductivity?", "metal highest electrical conductivity", "Silver",
    "no word of it is the title Silver: only the article's text says silver conducts best"],
  ["What makes coral turn white again?", "", "Coral bleaching",
    "Lantern searches with the question's own words (its model wrote quotes with no LOOKUP): \"coral\" and \"white\" name no article; a title that starts with \"coral\" may still be found"]
];
var NOT_HERE = [
  ["Explain how Mount Everest was first climbed", "a detail question reads the full (nopic) Wikipedia, tests/library.js's third book, which has no ZIM fixture"],
  ["(three books) mini and full Wikipedia as one family", "needs a nopic ZIM fixture"]
];
async function lookupOf(L, c) {
  if (c[4] === "readFirst") return L.chatReadFirst(c[0]);
  return L.library.lookup(c[0], c[1] || undefined);
}

// ---------------------------------------------------------------- the droppable builds
function strip(js, test) {
  var re = /\/\/ MODULE: ([A-Z0-9_]+) - START\n[\s\S]*?\/\/ MODULE: \1 - END\n?/g;
  return js.replace(re, function (all, name) { return test(name) ? "" : all; });
}
var READER = function (n) { return /^(ZSTD_|LZMA_|XZ_|ZIM_|LIBRARY_LOCAL)/.test(n); };
var C1RE = /(function LIBRARY_ENGINE_raw\(url, ms\) \{\n)([^\n]*libraryLocal[^\n]*\n)/;
var DROP_Q = [["What is ocean acidification?", "ocean acidification"], ["Why are methane emissions rising?", ""], ["How tall is Mount Everest?", "Mount Everest height"],
  ["Which organ produces insulin?", "organ produces insulin"], ["Which metal has the highest electrical conductivity?", "metal highest electrical conductivity"],
  ["What makes coral turn white?", "coral bleaching"]];
async function dropRun(js) {
  var pg = await boot(js, { kiwix: { up: true, two: true } });
  await pg.L.library.detect();
  var out = [];
  for (var i = 0; i < DROP_Q.length; i++) {
    var r = await pg.L.library.lookup(DROP_Q[i][0], DROP_Q[i][1] || undefined);
    out.push((r && r.sources || []).map(function (s) { return [s.title, s.url, s.text]; }));
  }
  return { sources: out, requests: pg.log.all.filter(function (u) { return /:8081\//.test(u); }), errs: pg.log.errs, ready: pg.L.library.ready() };
}

(async function () {
  // ============================================================ the main page: no Kiwix
  var pg = await boot(JS, {}), w = pg.w, L = pg.L, LIB = L.library, A = L.assist, ll = L.libraryLocal;
  if (!ll) { console.log("LIBRARY_LOCAL is in the source but Lantern.libraryLocal is not set"); process.exit(1); }
  var stubProbe = false;
  try { stubProbe = ll.answers("lantern-library:/suggest?content=x&term=y&count=5"); } catch (e) { stubProbe = false; }
  if (stubProbe !== true) { console.log("LIBRARY_LOCAL is still a stub: Lantern.libraryLocal.answers(\"lantern-library:/suggest?...\") is not true"); process.exit(1); }
  if (!L.zimSource || !source(pg, BOOK2 + ".zim", BYTES[BOOK2])) { console.log("ZIM_SOURCE is missing or a stub: Lantern.zimSource.fromBytes gave no source; LIBRARY_LOCAL cannot open a file"); process.exit(1); }
  if (!L.zim || typeof L.zim.open !== "function") { console.log("ZIM_ARCHIVE is missing: no Lantern.zim.open"); process.exit(1); }
  var zprobe = await settle(within(L.zim.open(source(pg, BOOK2 + ".zim", BYTES[BOOK2])), 5000, "Lantern.zim.open"));
  if (zprobe.e) { console.log("ZIM_ARCHIVE cannot open the fixture (" + String(zprobe.e.message || zprobe.e) + "): LIBRARY_LOCAL cannot be tested yet"); process.exit(1); }
  decoders(pg);
  ok("boot clean", pg.log.errs.length === 0, pg.log.errs);
  ok("C1: the one line is the first line of LIBRARY_ENGINE_raw", C1RE.test(JS) && /if \(z && typeof z\.answers === "function" && z\.answers\(url\)\) return z\.fetchText\(url, ms\);/.test(C1RE.exec(JS)[2]),
    (/function LIBRARY_ENGINE_raw\(url, ms\) \{\n[^\n]*/.exec(JS) || [""])[0]);
  ok("C2: before any book is open the engine looked for Kiwix at its default and found none", !LIB.ready() && LIB.state.endpoint === KIWIX, LIB.state);
  ok("C2: libraryLocal.endpoint is lantern-library:/", ll.endpoint === EP, ll.endpoint);

  // answers(url)
  [["lantern-library:/suggest?content=x&term=y&count=5", true], ["lantern-library:/raw/x/content/Y", true], ["lantern-library:/catalog/v2/entries?count=200", true],
   ["lantern-library:/search?books.name=x&pattern=y&format=xml&pageLength=3", true], ["http://127.0.0.1:8081/suggest?content=x&term=y&count=5", false],
   ["https://lantern-library/raw/x", false], ["lantern-libraryx:/raw/x", false], ["", false], [undefined, false], [null, false]].forEach(function (c) {
    var got; try { got = ll.answers(c[0]); } catch (e) { got = "threw " + e.message; }
    ok("answers(" + JSON.stringify(c[0]) + ") is " + c[1], got === c[1], got);
  });

  // count what goes through the reader
  var realFT = ll.fetchText, ftCalls = [];
  ll.fetchText = function (url, ms) { ftCalls.push(String(url)); return realFT.apply(this, arguments); };

  // ------------------------------------------------------------ open
  var srcA = source(pg, BOOK + ".zim", BYTES[BOOK]), srcB = source(pg, BOOK2 + ".zim", BYTES[BOOK2]);
  var op = await settle(within(ll.open([srcA, srcB]), 15000, "libraryLocal.open([two books])"));
  ok("open() of the two fixture books resolves", !op.e, op.e && String(op.e.message));
  var res = op.v || {};
  ok("open() gives {books, errors}: two books, no errors", res.books && res.books.length === 2 && res.errors && res.errors.length === 0, { books: res.books && res.books.length, errors: res.errors });
  ok("books() lists the two", typeof ll.books === "function" && ll.books().length === 2, ll.books && ll.books().length);
  var readyNow = await poll(function () { return LIB.ready(); }, 3000);
  ok("C2: after open the library is ready, at lantern-library:/ (nothing else answers)", readyNow && LIB.endpoint() === EP && LIB.state.endpoint === EP,
    { ready: LIB.ready(), endpoint: LIB.endpoint(), state: LIB.state.endpoint, error: LIB.state.error });
  if (!readyNow) { console.log("the library never became ready over the reader: the rest cannot be checked"); return finish(); }

  // ------------------------------------------------------------ C3: catalog
  var books = LIB.state.books;
  [[BOOK, "Climate change by Wikipedia", "wikipedia_en_climate_change"], [BOOK2, "Wikipedia", "wikipedia_en_all"]].forEach(function (x) {
    var b = books.filter(function (y) { return y.id === x[0]; })[0] || {}, want = (REF[x[0]].titleListV1 || []).length;
    ok("catalog -> state.books: " + x[0] + ": id, title, language, name, flavour mini, fulltext false",
      b.id === x[0] && b.title === x[1] && b.lang === "eng" && b.name === x[2] && b.flavour === "mini" && b.fulltext === false, b);
    ok("catalog: " + x[0] + "'s articleCount is the v1 listing's length (" + want + ")", b.articles === want && want > 0, b.articles);
  });
  ok("catalog: two books, each once", books.length === 2, books.map(function (b) { return b.id; }));
  var cat = await settle(ll.fetchText(EP + "catalog/v2/entries?count=200", 5000));
  var catDoc = cat.v ? new w.DOMParser().parseFromString(cat.v, "application/xml") : null;
  ok("catalog: an Atom feed whose entries link /content/<id> as text/html, with no _ftindex:yes", catDoc && catDoc.getElementsByTagName("entry").length === 2 &&
    Array.prototype.every.call(catDoc.getElementsByTagName("entry"), function (e) {
      return Array.prototype.some.call(e.getElementsByTagName("link"), function (l) { return l.getAttribute("type") === "text/html" && /^\/content\/(wikipedia_en_climate_change_mini_2024-06|wikipedia_en_all_mini_2026-09)$/.test(l.getAttribute("href")); }) &&
        !/_ftindex:yes/.test((e.getElementsByTagName("tags")[0] || {}).textContent || "");
    }), cat.e ? String(cat.e.message) : String(cat.v).slice(0, 400));

  // ------------------------------------------------------------ C3: suggest
  async function suggest(book, term, n) {
    var r = await settle(ll.fetchText(EP + "suggest?content=" + encodeURIComponent(book) + "&term=" + encodeURIComponent(term) + "&count=" + (n || 5), 6000));
    if (r.e) return { e: r.e };
    try { return { v: JSON.parse(r.v) }; } catch (e) { return { e: new Error("not JSON: " + String(r.v).slice(0, 100)) }; }
  }
  var sg = await suggest(BOOK2, "mount everest", 5);
  ok("suggest: a JSON array of {value, label, kind:\"path\", path}", sg.v && sg.v.length >= 1 && sg.v.every(function (s) {
    return typeof s.value === "string" && s.label === s.value && s.kind === "path" && typeof s.path === "string"; }), sg.e ? String(sg.e.message) : sg.v);
  ok("suggest: the exact title first (Mount Everest, path Mount_Everest)", sg.v && sg.v[0] && sg.v[0].value === "Mount Everest" && sg.v[0].path === "Mount_Everest", sg.v);
  var sg2 = await suggest(BOOK, "carbon", 2);
  ok("suggest: at most count items, each starting with the term", sg2.v && sg2.v.length >= 1 && sg2.v.length <= 2 &&
    sg2.v.every(function (s) { return s.value.toLowerCase().indexOf("carbon") === 0; }), sg2.v);
  var sg3 = await suggest(BOOK2, "everest", 5);
  ok("suggest: a redirect keeps its own title and path (Everest)", sg3.v && sg3.v.some(function (s) { return s.value === "Everest" && s.path === "Everest"; }), sg3.v);
  var sg4 = await suggest(BOOK, "carbon dioxide", 5);
  ok("suggest: exact (case-folded) titles come before longer ones", sg4.v && sg4.v.length >= 1 && sg4.v[0].value.toLowerCase() === "carbon dioxide", sg4.v);

  // ------------------------------------------------------------ C3: search
  async function search(book, pattern, n) {
    var r = await settle(ll.fetchText(EP + "search?books.name=" + encodeURIComponent(book) + "&pattern=" + encodeURIComponent(pattern) + "&format=xml&pageLength=" + (n || 8), 10000));
    if (r.e) return { e: r.e };
    var d = new w.DOMParser().parseFromString(r.v, "application/xml"), items = d.getElementsByTagName("item"), out = [];
    for (var i = 0; i < items.length; i++) {
      var link = (items[i].getElementsByTagName("link")[0] || {}).textContent || "", m = /\/content\/([^\/]+)\/(.+)$/.exec(link);
      out.push({ title: (items[i].getElementsByTagName("title")[0] || {}).textContent, link: link, book: m && m[1], path: m && m[2],
        bookTitle: ((items[i].getElementsByTagName("book")[0] || { getElementsByTagName: function () { return []; } }).getElementsByTagName("title")[0] || {}).textContent });
    }
    return { v: out, raw: r.v, rss: d.getElementsByTagName("rss").length === 1 && d.getElementsByTagName("channel").length === 1 };
  }
  var se = await search(BOOK2, "mount everest", 8);
  ok("search: <rss><channel> with <item>s; <link>/content/<id>/P</link>, <title>, <book><title>", se.v && se.rss && se.v.length >= 1 &&
    se.v.every(function (it) { return it.book === BOOK2 && it.path && /^\/content\//.test(it.link) && it.bookTitle; }), se.e ? String(se.e.message) : se.raw && se.raw.slice(0, 500));
  ok("search: Mount Everest is found by its title's words", se.v && se.v.some(function (it) { return it.title === "Mount Everest" && it.path === "Mount_Everest"; }), se.v);
  var se2 = await search(BOOK2, "insulin", 1);
  ok("search: at most pageLength items", se2.v && se2.v.length === 1, se2.v);
  var se3 = await search(BOOK, "ocean acidification", 8);
  ok("search: Ocean acidification in the climate book", se3.v && se3.v.some(function (it) { return it.path === "Ocean_acidification" && it.book === BOOK; }), se3.v);

  // ------------------------------------------------------------ C3: raw, every entry against the reference
  var rawBad = [], rawN = 0;
  for (var bk in REF) {
    var ents = REF[bk].entries.filter(function (e) { return e.ns === "C" && e.sha256 && (e.mimetype === "text/html" || (e.mime === -1 && e.final)); });
    for (var i = 0; i < ents.length; i++) {
      var e = ents[i];
      if (e.mime === -1) { var fin = REF[bk].entries.filter(function (x) { return x.ns === "C" && x.path === e.final; })[0]; if (!fin || fin.mimetype !== "text/html") continue; }
      rawN++;
      var rr = await settle(ll.fetchText(EP + "raw/" + bk + "/content/" + P(e.path), 10000));
      if (rr.e || sha(rr.v) !== e.sha256) rawBad.push({ book: bk, path: e.path, e: rr.e && String(rr.e.message), len: rr.v && rr.v.length });
    }
  }
  ok("raw: every article and redirect of both books gives the stored HTML, redirects followed (" + rawN + " entries)", rawBad.length === 0 && rawN >= 45, { bad: rawBad.length, first: rawBad.slice(0, 5) });
  var kxOcean = fs.readFileSync(path.join(KX, "Ocean_acidification.html"), "utf8");
  var ro = await settle(ll.fetchText(EP + "raw/" + BOOK + "/content/Ocean_acidification", 10000));
  ok("raw: the article's HTML exactly (Ocean_acidification against tests/fixtures/kiwix)", ro.v === kxOcean, ro.e ? String(ro.e.message) : ro.v && ro.v.length);
  var rc = await settle(ll.fetchText(EP + "raw/" + BOOK + "/content/GHG", 10000));
  ok("raw: a chain of three redirects gives the target's HTML (GHG -> Greenhouse gas)", rc.v && rc.v === fs.readFileSync(path.join(KX, "Greenhouse_gas.html"), "utf8"), rc.e && String(rc.e.message));

  // ------------------------------------------------------------ C3: P round trip for odd titles
  var odd = REF[BOOK].entries.filter(function (e) { return e.ns === "C" && e.mimetype === "text/html" && /[^\x00-\x7f]|\/|\x27/.test(e.path); });
  ok("fixture: odd titles to try (accent, apostrophe, slash, CJK, emoji, Greek, fullwidth)", odd.length >= 6, odd.map(function (e) { return e.path; }));
  for (var oi = 0; oi < odd.length; oi++) {
    var oe = odd[oi], s1 = await suggest(BOOK, oe.title.toLowerCase(), 10);
    var it = s1.v && s1.v.filter(function (s) { return s.value === oe.title; })[0];
    ok("P: suggest gives " + JSON.stringify(oe.title) + " with P = each segment encoded, \"/\" kept", it && it.path === P(oe.path), { want: P(oe.path), got: s1.e ? String(s1.e.message) : s1.v });
    var r1 = it ? await settle(ll.fetchText(EP + "raw/" + BOOK + "/content/" + it.path, 10000)) : { e: new Error("no suggestion") };
    ok("P: suggest's path fed to raw gives that article (" + JSON.stringify(oe.title) + ")", r1.v !== undefined && sha(r1.v) === oe.sha256, r1.e && String(r1.e.message));
    var s2 = await search(BOOK, oe.title, 25);
    var hit = s2.v && s2.v.filter(function (x) { return x.title === oe.title; })[0];
    ok("P: search gives the same P as suggest for " + JSON.stringify(oe.title), hit && it && hit.path === it.path && hit.book === BOOK, { search: s2.e ? String(s2.e.message) : s2.v, suggest: it });
  }

  // ------------------------------------------------------------ C3: errors
  async function failsWith(url, msg, name) { var r = await settle(ll.fetchText(url, 5000)); return r.e && typeof r.e === "object" && (msg ? r.e.message === msg : true) && (name ? r.e.name === name : true) ? true : (r.e ? { name: r.e.name, message: r.e.message } : { resolved: String(r.v).slice(0, 80) }); }
  var E404 = [[EP + "raw/" + BOOK + "/content/No_such_article", "a missing entry"], [EP + "raw/no_such_book_mini_2026-01/content/Ohm", "a missing book (raw)"],
    [EP + "suggest?content=no_such_book_mini_2026-01&term=ohm&count=5", "a missing book (suggest)"],
    [EP + "search?books.name=no_such_book_mini_2026-01&pattern=ohm&format=xml&pageLength=5", "a missing book (search)"],
    [EP + "raw/" + BOOK + "/content/Counter", "an M entry is not content"]];
  for (var ei = 0; ei < E404.length; ei++) { var f4 = await failsWith(E404[ei][0], "library answered 404"); ok("404: " + E404[ei][1] + " rejects Error(\"library answered 404\")", f4 === true, f4); }
  var E400 = [[EP + "frobnicate?x=1", "an unknown kind"], [EP + "suggest?content=" + BOOK + "&count=5", "suggest without a term"],
    [EP + "search?books.name=" + BOOK + "&format=xml&pageLength=5", "search without a pattern"], [EP + "suggest?term=ohm&count=5", "suggest without a book"]];
  for (var bi = 0; bi < E400.length; bi++) { var f0 = await failsWith(E400[bi][0], "library answered 400"); ok("400: " + E400[bi][1] + " rejects Error(\"library answered 400\")", f0 === true, f0); }
  var neverThrows = null;
  try { var pz = ll.fetchText("http://127.0.0.1:8081/raw/x/content/y", 1000); await settle(pz); } catch (e2) { neverThrows = e2; }
  ok("fetchText never throws synchronously, even for an address that is not its own", neverThrows === null, neverThrows && String(neverThrows));

  // ------------------------------------------------------------ the engine over the reader
  var fetchesBefore = pg.log.all.length, ft0 = ftCalls.length, clk0 = LIB.clock();
  for (var ci = 0; ci < BY_TITLE.length; ci++) {
    var c = BY_TITLE[ci], lk = await settle(within(lookupOf(L, c), 20000, "lookup"));
    var s0 = lk.v && lk.v.sources && lk.v.sources[0];
    var wantPath = (REF[c[2]].byTitle || {})[c[3]];
    // the article's own path, or a redirect's that ends at it (two titles equal but for case: "Carbon Dioxide" -> Carbon_dioxide)
    var okUrls = REF[c[2]].entries.filter(function (x) { return x.ns === "C" && (x.path === wantPath || (x.mime === -1 && x.final === wantPath)); })
      .map(function (x) { return EP + "content/" + c[2] + "/" + P(x.path); });
    ok("BY TITLE: " + JSON.stringify(c[0]) + (c[1] ? " (searched: " + c[1] + ")" : "") + " -> " + c[3] + " first, at lantern-library:/content/",
      s0 && s0.title === c[3] && s0.book === c[2] && okUrls.indexOf(s0.url) >= 0,
      lk.e ? String(lk.e.message) : lk.v && lk.v.sources && lk.v.sources.map(function (s) { return s.title + " " + s.url; }));
  }
  for (var ni = 0; ni < NOT_BY_TITLE.length; ni++) {
    var nb = NOT_BY_TITLE[ni], nl = await settle(within(L.library.lookup(nb[0], nb[1] || undefined), 20000, "lookup"));
    console.log("NOT BY TITLE: " + JSON.stringify(nb[0]) + " -> " + nb[2] + ": " + nb[3] + ". The reader gave: " +
      JSON.stringify(nl.v && nl.v.sources ? nl.v.sources.map(function (s) { return s.title; }) : (nl.e ? String(nl.e.message) : null)));
  }
  NOT_HERE.forEach(function (x) { console.log("NOT HERE: " + x[0] + ": " + x[1]); });
  var ev = await LIB.lookup("How tall is Mount Everest?", "Mount Everest height");
  ok("one article reached by two names (the redirect Everest) is given once", ev && ev.sources.filter(function (s) { return s.title === "Mount Everest"; }).length === 1 &&
    /8,849 metres/.test(ev.sources[0].text), ev && ev.sources.map(function (s) { return s.title + " " + s.path; }));
  ok("disambiguation pages are never passages", !(await LIB.lookup("Tell me about the Moon", "Moon")).sources.some(function (s) { return /disambiguation/.test(s.title); }));
  var co2 = await settle(LIB.read({ book: BOOK, path: "Carbon_dioxide", title: "Carbon dioxide" }));
  ok("LIB.read over the reader: infobox rows are facts (Molar mass: 44.009)", co2.v && co2.v.facts.some(function (f) { return /^Molar mass: 44\.009/.test(f); }), co2.e ? String(co2.e.message) : co2.v && co2.v.facts);
  var lkSearch = (await LIB.search("What is ocean acidification?", 3))[0] || {};
  ok("LIB.search over the reader: the article titled like the question first", lkSearch.path === "Ocean_acidification" && lkSearch.book === BOOK, lkSearch);
  var fewer = await LIB.search("methane emissions zzzunknownword", 3);
  ok("LIB.search over the reader: words dropped until something is found", fewer.some(function (h) { return h.path === "Methane_emissions"; }), fewer.map(function (h) { return h.path; }));
  ok("LIB.search over the reader: nothing for nonsense", (await LIB.search("qqqxxyy", 3)).length === 0);
  var libFetches = pg.log.all.slice(fetchesBefore).filter(function (u) { return /^lantern-library:|\/(suggest|search)\?|\/raw\//.test(u); });
  ok("no library address went to fetch: the engine and LIBRARY_PREFETCH asked the reader", libFetches.length === 0 && pg.log.lib.length === 0 && ftCalls.length > ft0,
    { fetched: libFetches.slice(0, 5), lib: pg.log.lib.slice(0, 5), reader: ftCalls.length - ft0 });
  ok("LIBRARY_PREFETCH is in place (Lantern.libraryFetch), so its path was the one answered", typeof L.libraryFetch === "function");
  var clk1 = LIB.clock();
  ok("Lantern.library.clock() still counts lookups, suggestions, searches and pages", clk1.lookups > clk0.lookups && clk1.suggests > clk0.suggests && clk1.pages > clk0.pages &&
    clk1.searches > clk0.searches, { before: clk0, after: clk1 });

  // the scripted model, as tests/library.js
  function firstSentence(body, n) { var u = body.messages[body.messages.length - 1].content, m = new RegExp("\\[" + n + "\\] [^\\n]*\\n([^\\n]+)").exec(u); return m ? m[1].split(/(?<=\.)\s/)[0] : ""; }
  var replies = [];
  function call(m) { return Promise.resolve(replies.shift()(m)); }
  replies = [function () { return "LOOKUP: ocean acidification"; },
    function (m) { return "ANSWER: It is the ongoing decrease in the pH of the oceans [1].\nQUOTE [1]: " + firstSentence({ messages: m }, 1); }];
  var r1 = await A.solve("What is ocean acidification?", { call: call });
  ok("solve: LOOKUP leads to a reading turn and a verified answer, from the reader", r1.sources && r1.sources.length >= 1 && r1.rounds === 2 && !r1.kind && !r1.flags.length &&
    r1.sources[0].url.indexOf(EP + "content/") === 0, { rounds: r1.rounds, kind: r1.kind, flags: r1.flags, s: r1.sources && r1.sources.map(function (s) { return s.url; }) });
  replies = [function () { return "ANSWER: Not in my library."; }, function (m) { return /LIBRARY:/.test(m[m.length - 1].content) ? "ANSWER: Not in my library." : "?"; }];
  var r2 = await A.solve("Why are methane emissions rising?", { call: call });
  ok("solve: a decline triggers one lookup with the question's words, answered by the reader", r2.sources && r2.sources.some(function (s) { return s.title === "Methane emissions"; }) && r2.rounds === 2,
    r2.sources && r2.sources.map(function (s) { return s.title; }));
  replies = [function () { return "LOOKUP: Mount Everest height"; }, function () { return "ANSWER: Not in my library."; },
    function (m) { var last = m[m.length - 1].content; return /^Passage \[1\] says: \u201cIts elevation of 8,849 metres/.test(last) ?
      "ANSWER: Mount Everest is 8,849 metres tall [1].\nQUOTE [1]: Its elevation of 8,849 metres was set in 2020 by the Chinese and Nepali authorities." : "?"; }];
  var rp = await A.solve("How tall is Mount Everest?", { call: call });
  ok("solve: a decline with the answer in front of it gets one pointer turn (reader's passage)", rp.pointed === 1 && rp.rounds === 3 && /8,849 metres/.test(rp.parsed.answer) && !rp.flags.length,
    { pointed: rp.pointed, rounds: rp.rounds, a: rp.parsed && rp.parsed.answer, flags: rp.flags });
  // Chat, through the page's own model route
  await L.ai.detect();
  if (L.ai.setChoice) L.ai.setChoice("server");
  w.location.hash = "chat"; var he = w.document.createEvent("Event"); he.initEvent("hashchange", true, true); w.dispatchEvent(he); await sleep(40);
  var cin = w.document.querySelector("input[aria-label=\"Message\"]"), send = Array.prototype.filter.call(w.document.querySelectorAll("button"), function (b) { return b.textContent.indexOf("Send") === 0; })[0];
  if (cin && send) {
    cin.value = "What makes coral turn white?";
    pg.log.replies = ["LOOKUP: coral bleaching", function (body) { return "ANSWER: Corals turn white when they lose their symbiotic algae [1].\nQUOTE [1]: " + firstSentence(body, 1); }];
    pg.log.calls = [];
    send.click();
    await poll(function () { return /\u2713 quote found/.test(w.document.body.textContent); }, 4000);
    var conv = w.document.querySelector("[aria-label=\"Conversation\"]") || w.document.body;
    ok("Chat looks it up in the reader and shows checked sources, linked at lantern-library:/content/", pg.log.calls.length === 2 && /\u2713 quote found/.test(conv.textContent) &&
      !!conv.querySelector("a[href^=\"lantern-library:/content/" + BOOK + "/Coral_bleaching\"]"), { calls: pg.log.calls.length, t: conv.textContent.slice(-400) });
  } else ok("Chat's message box and Send button are there", false);
  // the AI app's library panel over the reader
  w.location.hash = "ai"; he = w.document.createEvent("Event"); he.initEvent("hashchange", true, true); w.dispatchEvent(he); await sleep(60);
  var t = w.document.body.textContent;
  ok("AI app: the library panel lists the reader's books, titles only", /Climate change by Wikipedia/.test(t) && /titles only/.test(t) && /lantern-library:\//.test(t), t.slice(0, 600));
  var sq = w.document.querySelector("input[aria-label=\"Library search\"]");
  if (sq) {
    sq.value = "methane emissions";
    var sb = Array.prototype.filter.call(sq.parentNode.querySelectorAll("button"), function (b) { return b.textContent.indexOf("Search") === 0; })[0];
    sb.click();
    await poll(function () { return /\[1\] Methane emissions/.test(w.document.body.textContent); }, 4000);
    ok("AI app: the library panel's search finds it through the reader and links lantern-library:/content/", /\[1\] Methane emissions/.test(w.document.body.textContent) &&
      !!w.document.querySelector("a[href=\"" + EP + "content/" + BOOK + "/Methane_emissions\"]"));
  } else ok("AI app: the library panel's search box is there", false);

  // ------------------------------------------------------------ C2: a typed address wins
  await LIB.setEndpoint("http://192.168.1.20:8081/");
  ok("C2: a typed address in library.endpoint wins over the reader", LIB.endpoint() === "http://192.168.1.20:8081/" && !LIB.ready(), { ep: LIB.endpoint(), ready: LIB.ready() });
  await LIB.setEndpoint("");
  if (!(LIB.ready() && LIB.endpoint() === EP)) await LIB.detect();
  var back = await poll(function () { return LIB.ready() && LIB.endpoint() === EP; }, 3000);
  ok("C2: the typed address taken away, within two detect() calls the reader answers again", back, { ep: LIB.endpoint(), ready: LIB.ready() });

  // ------------------------------------------------------------ C3: past ms -> AbortError
  var slowSrc = source(pg, "slow_copy_mini_2026-09.zim", BYTES[BOOK2]), delay = 0, slowReads = 0;
  var slow = { name: slowSrc.name, size: slowSrc.size, read: function (o, n) { slowReads++; var d = delay; return new Promise(function (r) { setTimeout(r, d); }).then(function () { return slowSrc.read(o, n); }); } };
  var so = await settle(within(ll.open([slow]), 15000, "open([a slow copy])"));
  ok("a third book (a slow copy) opens", so.v && so.v.books && so.v.books.length === 1, so.e ? String(so.e.message) : so.v);
  await poll(function () { return LIB.state.books.length === 3; }, 3000);
  delay = 400; slowReads = 0;
  var t0 = Date.now(), ab = await settle(ll.fetchText(EP + "raw/slow_copy_mini_2026-09/content/Silver", 1)), took = Date.now() - t0;
  ok("past ms (1 ms on a slow source) rejects with an Error named AbortError, without waiting for the source", ab.e && ab.e.name === "AbortError" && took < 350,
    { e: ab.e && { name: ab.e.name, m: ab.e.message }, resolved: ab.v !== undefined, took: took, reads: slowReads });
  delay = 0;

  // ------------------------------------------------------------ close
  ll.close();
  var closed = await poll(function () { return !LIB.ready(); }, 3000);
  ok("close(): the library is not ready, books() is empty, the endpoint is the earlier default again", closed && ll.books().length === 0 && LIB.endpoint() === KIWIX,
    { ready: LIB.ready(), books: ll.books().length, ep: LIB.endpoint() });
  var ac = await settle(ll.fetchText(EP + "raw/" + BOOK2 + "/content/Ohm", 5000));
  ok("close(): a closed book's article is 404", ac.e && ac.e.message === "library answered 404", ac.e ? ac.e.message : "resolved");

  // ------------------------------------------------------------ open: a good file and a bad one; the same book twice
  var junk = Buffer.alloc(400, 0x20); Buffer.from("<html><body>This is not a ZIM file.</body></html>").copy(junk);
  var ob = await settle(within(ll.open([source(pg, BOOK2 + ".zim", BYTES[BOOK2]), source(pg, "not_a_zim.zim", junk)]), 15000, "open([good, bad])"));
  var obv = ob.v || {}, errJ = JSON.stringify(obv.errors || []);
  ok("open([good, not a ZIM]): resolves with the good book and one error naming the bad file and why", obv.books && obv.books.length === 1 && obv.errors && obv.errors.length === 1 &&
    /not_a_zim/.test(errJ) && errJ.replace(/not_a_zim(\.zim)?/g, "").replace(/[^A-Za-z]/g, "").length >= 8, ob.e ? String(ob.e.message) : obv);
  await poll(function () { return LIB.ready(); }, 3000);
  await settle(within(ll.open([source(pg, BOOK2 + ".zim", BYTES[BOOK2])]), 15000, "open([the same book again])"));
  await sleep(100); await poll(function () { return LIB.ready(); }, 3000);
  var ids = LIB.state.books.map(function (b) { return b.id; });
  ok("the same book opened twice is listed once (books() and the catalog)", ll.books().length === 1 && eq(ids, [BOOK2]), { books: ll.books().length, ids: ids });
  ll.close();
  await poll(function () { return !LIB.ready(); }, 3000);
  ok("main page: no error in the window", pg.log.errs.length === 0, pg.log.errs);

  // ============================================================ C2 with Kiwix answering at the default
  var K = { up: true, two: false }, pk = await boot(JS, { kiwix: K });
  decoders(pk);
  ok("Kiwix page: Kiwix found at its default first", pk.L.library.ready() && pk.L.library.state.endpoint === KIWIX, pk.L.library.state);
  var ok1 = await settle(within(pk.L.libraryLocal.open([source(pk, BOOK + ".zim", BYTES[BOOK]), source(pk, BOOK2 + ".zim", BYTES[BOOK2])]), 15000, "open"));
  await sleep(300); await poll(function () { return pk.L.library.state.checked && pk.L.library.ready(); }, 3000);
  ok("C2: while Kiwix answers at the default, it stays the library (full text), books open or not", !ok1.e && pk.L.library.endpoint() === KIWIX &&
    pk.L.library.state.endpoint === KIWIX && pk.L.library.state.books.length === 1 && pk.L.library.state.books[0].fulltext === true,
    { e: ok1.e && String(ok1.e.message), ep: pk.L.library.endpoint(), books: pk.L.library.state.books });
  var kl = await pk.L.library.lookup("What is ocean acidification?", "ocean acidification");
  ok("C2: ... and its sources link to Kiwix", kl && kl.sources[0] && kl.sources[0].url.indexOf(KIWIX + "content/") === 0, kl && kl.sources.map(function (s) { return s.url; }));
  K.up = false;
  await pk.L.library.detect();
  if (!(pk.L.library.ready() && pk.L.library.endpoint() === EP)) await pk.L.library.detect();
  ok("C2: Kiwix stops answering: within two detect() calls the reader is the library", pk.L.library.ready() && pk.L.library.endpoint() === EP,
    { ready: pk.L.library.ready(), ep: pk.L.library.endpoint(), err: pk.L.library.state.error });
  ok("Kiwix page: no error in the window", pk.log.errs.length === 0, pk.log.errs);

  // ============================================================ C2 on a public page (no default address at all)
  var pp = await boot(JS, { url: "https://example.org/lantern/" });
  ok("public page: no library guessed", pp.L.library.defaultEndpoint() === "" && !pp.L.library.ready() && pp.log.kiwix.length === 0);
  var opp = await settle(within(pp.L.libraryLocal.open([source(pp, BOOK2 + ".zim", BYTES[BOOK2])]), 15000, "open"));
  await poll(function () { return pp.L.library.ready(); }, 3000);
  var plk = pp.L.library.ready() ? await pp.L.library.lookup("How tall is Mount Everest?", "Mount Everest height") : null;
  ok("C2: on a public page the reader is the library once a book is open", !opp.e && pp.L.library.endpoint() === EP && plk && plk.sources[0] &&
    plk.sources[0].url === EP + "content/" + BOOK2 + "/Mount_Everest", { e: opp.e && String(opp.e.message), ep: pp.L.library.endpoint(), s: plk && plk.sources.map(function (s) { return s.url; }) });
  ok("public page: nothing was fetched for the library", pp.log.lib.length === 0 && pp.log.kiwix.length === 0, pp.log.all.slice(0, 5));

  // ============================================================ droppable
  var full = await dropRun(JS), noLocal = await dropRun(strip(JS, function (n) { return n === "LIBRARY_LOCAL"; }));
  var noReader = await dropRun(strip(JS, READER)), untouched = await dropRun(strip(JS, READER).replace(C1RE, "$1"));
  ok("droppable: the stand-in Kiwix answers all 6 questions on the full page", full.ready && full.sources.every(function (s) { return s.length > 0 && s[0][1].indexOf(KIWIX + "content/") === 0; }),
    full.sources.map(function (s) { return s.map(function (x) { return x[0]; }); }));
  ok("droppable: LIBRARY_LOCAL taken out, the same sources", eq(noLocal.sources, full.sources), noLocal.sources.map(function (s) { return s.map(function (x) { return x[0]; }); }));
  ok("droppable: every module of the reader taken out, the same sources", eq(noReader.sources, full.sources), noReader.sources.map(function (s) { return s.map(function (x) { return x[0]; }); }));
  ok("droppable: the pages without the reader boot clean", noLocal.errs.length === 0 && noReader.errs.length === 0, noLocal.errs.concat(noReader.errs));
  var diffAt = -1;
  for (var di = 0; di < Math.max(full.requests.length, untouched.requests.length); di++) if (full.requests[di] !== untouched.requests[di]) { diffAt = di; break; }
  ok("C1 changes nothing with no book open: the requests to Kiwix for 6 questions are those of the untouched engine, address for address, in order (" + full.requests.length + ")",
    diffAt < 0 && full.requests.length > 20 && eq(full.sources, untouched.sources), diffAt < 0 ? { n: full.requests.length } : { at: diffAt, full: full.requests[diffAt], untouched: untouched.requests[diffAt] });
  finish();
})().catch(function (e) { console.log("CRASH", e && e.stack || e); process.exit(1); });
function finish() {
  console.log("library_local: " + (passes + fails) + " checks, " + passes + " passed");
  console.log(fails ? fails + " LIBRARY LOCAL FAILURES (" + passes + " passed)" : "ALL LIBRARY LOCAL CHECKS PASS");
  process.exit(fails ? 1 : 0);
}
