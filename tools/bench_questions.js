// bench_questions.js -- the bench's questions as today's build has them, as JSON: which set, which kind, which are
// in the quick run. Read by tools/quick_vs_full.py.
//
//   node tools/bench_questions.js [src/lantern.inner.html] > questions.json
//
// {"lantern": "1.24.45", "sets": {"a": [{"id", "cat", "kind", "quick"}], "b": [...]},
//  "quick_sets": {"a": {"2": [ids], "3": [ids]}, "b": {...}}}   the further quick sets, when the build names any
//                                                               (Lantern.aiBenchQuickSets), as it names them
// "kind" is the question's kind in plain words, finer than its category: a thing made is named by what is made
// ("make schematic", "make video edit"), a conversation by what it is about ("chat about a document", "chat look
// (sheet)", "chat with the library"), a fact from a shelf of its own is "fact (shelf)".
// It reads the build and changes nothing.
"use strict";
var path = require("path");
var ROOT = path.join(__dirname, "..");
var load = require(path.join(ROOT, "tests", "fixtures", "liftstation_review1_1230", "load.js"));
var o = load(process.argv[2] || path.join(ROOT, "src", "lantern.inner.html"));
var B = o.L.aiBench, out = { lantern: o.L.version, sets: {} };
function kindOf(q) {
  if (q.cat === "make") return "make " + String(q.kind || "?").toLowerCase();
  if (q.cat === "chat") return q.open ? "chat look (" + q.open.door + ")" : q.doc ? "chat about a document" : q.needsLibrary ? "chat with the library" : "chat";
  if (q.cat === "fact") return q.shelf ? "fact (shelf)" : "fact";
  return String(q.cat);
}
["a", "b"].forEach(function (s) {
  out.sets[s] = B.questions(s).map(function (q) { return { id: q.id, cat: q.cat, kind: kindOf(q), quick: !!q.quick }; });
});
if (o.L.aiBenchQuickSets) out.quick_sets = o.L.aiBenchQuickSets;
process.stdout.write(JSON.stringify(out) + "\n");
process.exit(0);
