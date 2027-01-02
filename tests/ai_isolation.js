// Rule 11 proof for the AI layer: remove each AI module in turn, boot the
// suite (bundle timing), open the AI app (every section), Assist in AI-model
// mode, Chat, Text Reader and Music, and run every selftest. Any exception fails the test.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var inner = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var MODS = ["PLANET_DATA", "AI_RECIPES", "AI_ENGINE", "AI_GUARD", "AI_CHECKS", "AI_DEVICE", "AI_BENCH_DATA", "AI_BENCH", "AI_PROMPT", "AI_ANSWER_SHOWN", "AI_APP", "AI_PANEL_DEVICE", "AI_PANEL_SERVER",
  "AI_PANEL_BENCH", "PWA_SITE", "GUIDE_AI_SETUP", "AI_SELFTEST", "ASSIST_CHAT", "ASSIST_CHAT_STATE", "ASSIST_CHAT_KIND", "ASSIST_CHAT_SYSTEM", "ASSIST_CHAT_HISTORY", "ASSIST_CHAT_VIEW",
  "LIBRARY_ENGINE", "LIBRARY_CHECKS", "LIBRARY_PANEL", "LIBRARY_BENCH_DATA", "AI_ACTIONS", "AI_SCHEMATIC", "AI_DRAW", "AI_SHEET", "AI_MAKE_BENCH_DATA", "AI_CHAT_BENCH_DATA",
  "TEXT_FUNCS", "AI_PUZZLE", "AI_PUZZLE_TRACK", "AI_PUZZLE_TURN", "AI_PUZZLE_SOLVE", "AI_PUZZLE_BENCH_DATA",
  "TEXT_READER_IMAGE", "TEXT_READER_LAYOUT", "TEXT_READER_GLYPHS", "TEXT_READER_WORDS", "TEXT_READER", "PDF_PARSE", "PDF_CCITT", "PDF_PAGES", "PDF_TEXT", "PDF_TOLD",
  // 1.24.39: locked PDFs, what lies on a page, layers, bookmarks and links
  "PDF_CRYPT_CORE", "PDF_CRYPT_AES", "PDF_CRYPT_SHA", "PDF_CRYPT", "PDF_ANNOTS", "PDF_NAV", "PDF_ANNOT_DRAW",
  // 1.24.40: the PDF tile and its tools
  "PDF_VIEW", "PDF_VIEW_PANELS", "PDF_MEASURE", "GUIDE_PDF", "PDF_EDIT_CORE", "PDF_EDIT_PAGES", "PDF_EDIT_STAMP", "PDF_EDIT_FORMS", "PDF_EDIT_ANNOT",
  "PDF_PROTECT", "PDF_REDACT", "PDF_EXPORT", "PDF_COMPARE", "PDF_EDIT_TEXT", "PDF_COMPRESS", "PDF_FORM_MAKE", "PDF_EDIT_MARKS",
  "PDF_WRITE", "HANDWRITING_READER", "TEXT_READER_DOCS", "TEXT_READER_VIEW", "TEXT_READER_APP", "TEXT_READER_CHAT", "SHEET_MUSIC_ENGINE", "SHEET_MUSIC_APP",
  "GUIDE_TEXT_READER", "TEXT_READER_BENCH_DATA", "SUITE_TEXT", "SUITE_COMMAND_LIST", "SUITE_INDEX", "SUITE_LIST", "SUITE_SEARCH", "SUITE_PASSAGES",
  "SUITE_CATALOG", "SUITE_CARD", "SUITE_CHAT", "SUITE_COMMANDS", "IMAGE_SHRINK", "CHAT_PICTURES", "SUITE_PANEL", "GUIDE_SUITE", "SUITE_BENCH_DATA",
  "TEXT_READER_PROMPT", "AI_DOC", "AI_SLIDES", "AI_CARDS", "AI_PLAN", "TEXT_READER_READ", "AI_MAKE_DOCS_BENCH_DATA", "GUIDE_MAKE_DOCS",
  "TEXT_READER_CHECK", "TEXT_READER_MISREAD", "PDF_DOC_LAYOUT", "PDF_DOC", "AI_MAKE_ASK", "AI_SCHEMATIC_MORE",
  "AI_DRAW_CHECK", "AI_WHEEL_COLOURS", "AI_WHEEL_LAYOUT", "AI_WHEEL", "AI_WHEEL_CHECK",
  "AI_SERVER_WAIT", "AI_SERVER_WAIT_VIEW", "CHAT_OWN_KNOWLEDGE",
  "CODELAB_LANGS", "CODELAB_HIGHLIGHT", "CODELAB_EDITOR", "CODELAB_FILES", "CODELAB_CHECK", "CODELAB_CHECK_C", "CODELAB_CHECK_PLC", "CODELAB_LADDER",
  "CODELAB_LADDER_ST", "CODELAB_LADDER_VIEW", "CODELAB_RUN", "CODELAB_APP", "CODELAB_PANELS", "CODELAB_EXAMPLES_1", "CODELAB_EXAMPLES_7",
  "AI_CODE_PARSE", "AI_CODE_LADDER_RULES", "AI_CODE_ST_RULES", "AI_CODE_STOP_RULE", "AI_CODE_SW_READ", "AI_CODE_SW_BASE", "AI_CODE_SW_CHAIN", "AI_CODE_STARTWINS", "AI_CODE_STOPSCAN", "AI_CODE_FLOATSCAN", "AI_CODE_MATCH", "AI_CODE", "AI_CODE_EXAMPLES", "CHAT_CODE_BLOCKS", "GUIDE_CODELAB", "GUIDE_CODELAB_REF", "AI_CODE_BENCH_DATA",
  "AI_NEED_ANSWERS", "AI_RESULT_CHECKS", "AI_PUZZLE_CHECK", "AI_MAKE_LAYOUT", "AI_PROPORTION_CHECK",
  "PLACES_DATA", "PLACES", "CODES_CELLS", "SOURCES", "CHAT_DOC_DECLINE",
  "MUSIC_THEORY", "MUSIC_SONG_READ", "MUSIC_SONG", "MUSIC_BAND", "MUSIC_SYNTH", "MUSIC_MIDI", "MUSIC_SCORE", "MUSIC_PARTS", "MUSIC_GMS", "MUSIC_SONG_APP", "AI_MUSIC", "AI_MUSIC_BENCH_DATA",
  "MUSIC_INST", "MUSIC_INST_BASE", "MUSIC_INST_KEYS", "MUSIC_INST_PLUCKED", "MUSIC_INST_BOWED", "MUSIC_INST_BRASS", "MUSIC_INST_FLUTE", "MUSIC_INST_REEDS",
  "MUSIC_INST_STRUCK", "MUSIC_INST_VOICE", "MUSIC_DRUMS", "MUSIC_SAMPLER", "SHEET_MUSIC_SONG", "SHEET_MUSIC_CHAT", "MUSIC_TUNES", "MUSIC_ARRANGE", "MUSIC_CHAT",
  // 1.24.4 and 1.24.5: Health and Food for the AI, and the small models
  "HEALTH_CHAT", "HEALTH_RECIPES", "HEALTH_BENCH_DATA", "LESSON_PRINT", "LESSON_WORDS", "FOOD_LESSONS_SAFE", "GUIDE_FOOD", "FOOD_BENCH_DATA",
  "AI_NO_BLOCK", "AI_NEED_GIVEN", "AI_READ", "AI_FIT", "AI_ACT_SENSE", "AI_UNITS", "AI_NO_FORMULA", "AI_NEED_RECIPE", "CHAT_LESSON_SHOWN", "AI_SCHEMATIC_TOTAL", "AI_PUZZLE_ASK",
  // 1.24.7
  "AI_SCENE",
  // 1.24.36: the givens and the code checks
  "GIVENS", "GIVENS_CONTROL", "CODE_CHECKS", "CODE_CHECKS_CONTROL",
  "AI_CONTROL_WORDS", "AI_CONTROL_READ", "AI_CONTROL_PARSE", "AI_CONTROL_STEPS", "AI_CONTROL_VERIFY", "AI_CONTROL_PROMPT", "AI_CONTROL_HOOK",
  // 1.24.70: the Tile Maker, and the AI's reading of made tiles and Forge
  "MADE_TILE_READ", "MADE_TILE_PAGE", "MADE_TILE_GUARD", "MADE_TILE_FRAME", "MADE_TILE_KEYS", "MADE_TILE_KEEP", "AI_MADE_TILE", "MADE_TILE_CHAT",
  "MADE_TILE_ASK", "MADE_TILE_APP", "GUIDE_MADE_TILE", "MADE_TILE_NAMED", "MADE_TILE_LOOK", "MADE_TILE_MENDS", "FORGE_LOOK", "FORGE_STAGE_ASK", "FIND_OFFLINE", "CHAT_FIND",
  // 1.24.72: the Search tile's question, a lesson by the keyboard, a question read whole
  "SEARCH_FIND", "DIALOG_KEYS", "AI_CARD_READ", "AI_CARD_FILLED",
  // 1.24.73: a Photo project and a changed picture kept; event times, jobs and the reminder; whole figures; an amount asked
  "ANSWER_FIGURES", "FIND_AMOUNT", "PHOTO_PROJECT", "PHOTO_KEPT", "PLANNER_DATES", "PLANNER_DAY", "PLANNER_JOBS", "PLANNER_JOBS_VIEW", "PLANNER_BELL"];
function without(src, name) {
  var a = src.indexOf("// MODULE: " + name + " - START"), b = src.indexOf("// MODULE: " + name + " - END");
  if (a < 0 || b < 0) throw new Error("missing " + name);
  return src.slice(0, a) + "// (removed " + name + ")\n" + src.slice(b + ("// MODULE: " + name + " - END").length);
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

async function run(variant) {
  var js = variant.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 160)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>",
    { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window, d = w.document;
  w.alert = function () {}; w.confirm = function () { return true; }; w.print = function () {}; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {}; w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.addEventListener("error", function (e) { errs.push("window.error: " + e.message); });
  function fire(el, t) { var e = d.createEvent("Event"); e.initEvent(t, true, true); el.dispatchEvent(e); }
  function go(h) { w.location.hash = h; fire(w, "hashchange"); }
  try { w.eval(js); } catch (e) { errs.push("eval: " + e.message); }
  await sleep(30);
  var L = w.Lantern;
  w.fetch = function () { return Promise.resolve({ ok: true, json: function () {
    return Promise.resolve({ choices: [{ message: { content: "=2+2\nANSWER: 4" } }] }); } }); };
  ["ai", "assist", "chat", "reader", "music"].forEach(function (h) { if (L.apps[h]) { go(h); } });
  await sleep(10);
  if (L.apps.ai) {
    go("ai"); await sleep(10);
    Array.prototype.slice.call(d.querySelectorAll(".la-choice button")).forEach(function (b) { b.click(); });
    var q = Array.prototype.filter.call(d.querySelectorAll("button"), function (b) { return /^Quick run/.test(b.textContent); })[0];
    if (q) { q.click(); await sleep(60); }
  }
  if (L.apps.assist) {
    go("assist"); await sleep(10);
    var m = d.querySelector("select[aria-label=\"Mode\"]");
    if (m) { m.value = "server"; var ev = d.createEvent("Event"); ev.initEvent("change", true, true); m.dispatchEvent(ev); await sleep(5); }
  }
  if (L.selftest) { var r = L.selftest.run(); r.fail.forEach(function (f) { errs.push("selftest " + f.name); }); }
  w.close();
  return { errs: errs, apps: L.order.length };
}

(async function () {
  var fails = 0, base = await run(inner);
  if (base.errs.length) { console.log("FAIL baseline", base.errs); fails++; }
  for (var i = 0; i < MODS.length; i++) {
    var r = await run(without(inner, MODS[i]));
    if (r.errs.length) { fails++; console.log("FAIL without " + MODS[i] + ": " + r.errs.slice(0, 3).join(" | ")); }
  }
  console.log(fails ? fails + " ISOLATION FAILURES" : "ALL " + MODS.length + " AI MODULES ISOLATED");
  process.exit(fails ? 1 : 0);
})();
