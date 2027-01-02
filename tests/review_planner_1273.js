// review_planner_1273.js -- the review of 1.24.73's Planner (orders k1 and k2): on which days an event falls, the time its
// words give, Change / take out / Undo of a series, and what 1.24.72 kept. The modules are run apart from the page.
// dates.json was worked with Python's datetime and calendar, not with Lantern. What came: tests/fixtures/review_1273_planner/.
// A row known wrong has its finding's letter: listed, never failed; when it has come right that is said.
// R (the lead's ruling, 1.24.73): ruled unread, a wrong time is worse than none. A title with a second number beside its
// time is left with no time on purpose (no time when a second thing in the title could be a time). Such a row is never
// counted as passing a time: it is listed, it says so if the time is ever read, and it fails if another time is read.
// Usage: node tests/review_planner_1273.js [page, inner source or repository root]
"use strict";
var fs = require("fs"), path = require("path"), crypto = require("crypto"), cp = require("child_process");
var at = process.argv[2] || path.join(__dirname, ".."), fails = 0, passes = 0, known = {}, right = {};
if (fs.statSync(at).isDirectory()) at = path.join(at, "src", "lantern.inner.html");
var src = fs.readFileSync(at, "utf8");
function fixture(f) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1273_planner", f), "utf8")); }
function module_(n) { var a = src.indexOf("// MODULE: " + n + " - START\n"); if (a < 0) throw new Error(n + " is not in " + at); return src.slice(a, src.indexOf("// MODULE: " + n + " - END", a)); }
var box = {}, ids = 0, Lantern = { store: { get: function (k, d) { return k in box ? JSON.parse(box[k]) : d; }, set: function (k, v) { box[k] = JSON.stringify(v); } },
  el: function () {}, uid: function () { return "u" + (++ids); }, today: function () { return "2027-01-01"; }, register: function () {} };
new Function("Lantern", "window", module_("PLANNER_DATES") + "\n" + module_("PLANNER"))(Lantern, { Lantern: Lantern });
var D = Lantern.plannerDates, P = Lantern.plannerDocs;
// row(name, good, finding letter or "", what was seen)
function row(name, good, letter, seen) {
  if (good && letter) { right[letter] = (right[letter] || 0) + 1; console.log("mended: make this row a check (" + letter + ") " + name); }
  else if (letter) known[letter] = (known[letter] || 0) + 1;
  else if (good) passes++;
  else { fails++; console.log("FAIL " + name + "  " + JSON.stringify(seen)); }
}
function days(from, n, id) { var o = []; for (var i = 0; i < n; i++, from = D.add(from, 1, "day")) P.on(from).forEach(function (r) { if (!id || r.id === id) o.push(from); }); return o; }
function datesWrong() {
  return fixture("dates.json").filter(function (c) {
    var ev = D.fields(c.code), out = [], d = c.frm, i;
    if (c.until) ev.until = c.until;
    if (c.skip.length) ev.skip = c.skip;
    for (i = 0; i < c.n; i++, d = D.add(d, 1, "day")) if (D.occurs(ev, c.start, d)) out.push(d);
    return crypto.createHash("sha256").update(out.join(",")).digest("hex").slice(0, 16) !== c.sha || D.iso(D.parse(c.start)) !== c.start;
  }).map(function (c) { return c.code + " " + c.start; });
}
if (process.env.REVIEW_ZONE) { console.log(JSON.stringify(datesWrong())); process.exit(0); }

// 1. the days of 701 series, here and under other clocks
var w = datesWrong(); row("701 series against Python", !w.length, "", w.slice(0, 5));
["America/New_York", "Australia/Lord_Howe", "Pacific/Apia", "Africa/Cairo"].forEach(function (z) {
  var r = cp.spawnSync(process.execPath, [__filename, at], { env: Object.assign({}, process.env, { TZ: z, REVIEW_ZONE: "1" }), encoding: "utf8" });
  row("the same in " + z, r.stdout.trim() === "[]", "", (r.stdout + r.stderr).slice(0, 300));
});
// 2. the time in the words: right ones may also be read as none where the class is hostile
fixture("times.json").forEach(function (r) {
  var g = D.readTime(r.t);
  if (r.finding === "R" && (g === "" || g === r.want)) return row("time of " + JSON.stringify(r.t) + ", R: ruled unread, a wrong time is worse than none", g === r.want, "R", g);
  var good = r.finding || r.cls !== "hostile" ? g === r.want || r.cls === "hostile" && g === "" : g === r.got || g === r.want || g === "";
  row("time of " + JSON.stringify(r.t), good, r.finding === "R" ? "" : r.finding || "", { want: r.want, got: g });
});
// 3. series changed, taken out, put back
D.CYCLES.slice(1).forEach(function (c) {
  c = c[0];
  ["2026-01-31", "2024-02-29", "2027-05-30", "2026-08-31", "2027-01-12"].forEach(function (s) {
    var W = c === "yearly" ? 1500 : c === "monthly6" ? 800 : 420, id, b, was, day, last;
    s = D.first(c, s);
    function make() { box = {}; id = P.add(s, "Clinic", c, {}); P.skip(s, id, b && b[1] || "x"); P.add(s, "other"); P.add(s, "third"); }
    make(); b = days(s, W, id); make(); was = days(s, W, id); day = was[2]; last = box["planner.events"];
    ["one", "later", "all"].forEach(function (k) {
      make(); last = box["planner.events"];
      var ev = P.get(s, id), got, want = was.filter(function (x) { return k === "one" ? x !== day : k === "later" && x < day; });
      if (k === "one") P.skip(s, id, day); else if (k === "later") P.end(s, id, day); else P.remove(s, id);
      got = days(s, W, id);
      row("take out " + k + ": " + c + " " + s, got.join() === want.join(), "", [got.length, want.length]);
      P.back(s, ev); row("undo " + k + ": " + c + " " + s, box["planner.events"] === last, "", box);
      make(); box["planner.events"] = JSON.stringify({}); id = P.add(s, "Clinic", c, {});
      var all = days(s, W); P.change(s, id, all[2], k, { text: "Clinic b", date: all[2], cycle: k === "one" ? "none" : c, until: "" });
      row("words changed, the same days, " + k + ": " + c + " " + s, days(s, W).join() === all.join(), "", "");
    });
    if (c === "weekdays") return;
    box = {}; id = P.add(s, "Clinic", c, {}); day = days(s, W)[1]; P.change(s, id, day, "later", { date: D.add(day, 1, "day"), cycle: c, until: "" });
    row("moved a day, later: " + c + " " + s, P.on(D.add(day, 1, "day")).length > 0, "", "");
    // D (mended, a check): made to happen once from a later day of it, it goes to the first day, not to the day in the form's box
    box = {}; id = P.add(s, "Clinic", c, {}); P.change(s, id, day, "all", { date: day, cycle: "none", until: "" });
    row("whole series to once stands on the day chosen: " + c + " " + s, P.on(day).length === 1, "", "");
  });
});
// C (mended, a check): a whole series moved a day stands on the day chosen, or Change says why not and nothing changes
["monthlyday", "monthly", "monthly3", "monthly6"].forEach(function (c) {
  var n = 0, bad = 0, s = "2027-01-01", id, day, to, had, said;
  for (; s < "2028-01-01"; s = D.add(s, 1, "day")) {
    box = {}; id = P.add(s, "Clinic", c, {}); had = box["planner.events"]; day = s;
    do day = D.add(day, 1, "day"); while (!P.on(day).length);
    to = D.add(day, 1, "day"); said = P.change(s, id, day, "all", { date: to, cycle: c, until: "" }); n++;
    if (!(said ? box["planner.events"] === had : P.on(to).length)) bad++;
  }
  row("whole series of " + c + " moved a day: " + bad + " of " + n + " not on the day chosen", bad === 0, "", "");
  console.log("  (C) " + c + ": " + bad + " of " + n + " not on the day chosen");
});
// 4. what 1.24.72 kept shows on every day it showed on 1.24.72, once, and is not rewritten
var kept = fixture("kept_1272.json"), shown = {}, d0 = "2027-03-01", i;
box = { "planner.events": JSON.stringify(kept.events) };
for (i = 0; i < 400; i++, d0 = D.add(d0, 1, "day")) P.on(d0).forEach(function (r) { var k = [d0, r.text, r.repeat, r.start].join("|"); shown[k] = (shown[k] || 0) + 1; });
row("nothing 1.24.72 showed is lost or shown twice", kept.on.every(function (k) { return shown[k] === 1; }), "", "");
row("what is more is only the end of shorter months", Object.keys(shown).every(function (k) { return shown[k] === 1 && (kept.on.indexOf(k) >= 0 || /rent 31|leap/.test(k)); }), "", "");
row("the store is as it was", box["planner.events"] === JSON.stringify(kept.events), "", "");

Object.keys(known).sort().forEach(function (k) { console.log("known, " + (k === "R" ? "R (ruled unread, a wrong time is worse than none)" : "finding " + k) + ": " + known[k] + " rows"); });
console.log(fails ? fails + " REVIEW PLANNER 1273 FAILURES (" + passes + " passed)" : "ALL REVIEW PLANNER 1273 CHECKS PASS (" + passes + ")");
process.exitCode = fails ? 1 : 0;
