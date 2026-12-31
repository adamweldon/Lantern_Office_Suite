// voice_entries_1267.js -- shared by the tests that hold the search index and its scores against an older version's
// (energy_bill_card.js, review_energy_1261.js, supply_days_grammar.js, dozen_grammar.js). Not a suite of its own.
// 1.24.67 adds two entries to the index: the Voice tile (tile/voice, by VOICE_TILE) and its help page (guide/voice, by
// GUIDE_VOICE). Their words change how rare a word is, so every question's scores move a little. Those tests ask what
// one CARD did to the index, so they compare a page with these two modules, and no others, cut out. Each also checks,
// with only() below, that the whole page holds these entries more and nothing else: any other new entry, or any
// other move of a score, still fails.
"use strict";
// 1.24.70 adds three more the same way: the Tile Maker tile (tile/madetiles, by MADE_TILE_APP), its help page (guide/madetiles,
// by GUIDE_MADE_TILE) and the AI’s command (command/MAKE TILE, by AI_MADE_TILE).
var MODS = ["VOICE_TILE", "GUIDE_VOICE", "MADE_TILE_APP", "GUIDE_MADE_TILE", "AI_MADE_TILE"], ENTRIES = ["tile/voice", "guide/voice", "tile/madetiles", "guide/madetiles", "command/MAKE TILE"];
var WORDS = /\n    health_mind: "suicide, [^"\n]*hopeless",\n/;
exports.said = MODS.join(" and ") + " cut out, and health_mind\u2019s words (nothing else), and the whole page holds exactly " + ENTRIES.join(" and ") + " more, no other entry";
// the page with the two modules cut out; a marker missing or there twice is an error, not a page left whole
exports.cut = function (src) {
  MODS.forEach(function (name) {
    var a = "// MODULE: " + name + " - START\n", b = "// MODULE: " + name + " - END\n", p = src.split(a), q = src.split(b);
    if (p.length !== 2 || q.length !== 2 || src.indexOf(a) > src.indexOf(b)) throw new Error("the markers of " + name + " are not there once each");
    src = p[0] + q[1];
  });
  // 1.24.71 gave the lesson health_mind its words (LESSON_WORDS), which the index reads: they move how rare a word is in the
  // same way, so that one line is taken out too. Not there exactly once is an error, as with a marker.
  var w = src.split(WORDS);
  if (w.length !== 2) throw new Error("the words of health_mind are not there once");
  return w.join("\n");
};
exports.ents = function (S) { return S.entries().map(function (e) { return e.kind + "/" + e.id; }); };
// the whole page's entries are the cut page's, in their order, and the ones named, once each
exports.only = function (whole, cut) {
  return whole.length === cut.length + ENTRIES.length && ENTRIES.every(function (x) { return whole.indexOf(x) >= 0 && cut.indexOf(x) < 0; }) &&
    JSON.stringify(whole.filter(function (x) { return ENTRIES.indexOf(x) < 0; })) === JSON.stringify(cut);
};
// what differs, for the line of a check that fails: [only in the whole page, only in the cut one]
exports.differ = function (whole, cut) {
  return [whole.filter(function (x) { return cut.indexOf(x) < 0; }), cut.filter(function (x) { return whole.indexOf(x) < 0; })];
};
