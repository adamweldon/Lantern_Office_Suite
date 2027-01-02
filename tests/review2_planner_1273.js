// review2_planner_1273.js -- the second review of 1.24.73's Planner (order k1 after two mends): the time read from an event's title, and
// Change > "The whole series" with the Day changed, through the real form. Inputs: tests/fixtures/review2_1273_planner/ (FINDINGS.md there).
// titles.json and moves.json were written before the code was read; probes.json after. moves.json is Python's calendar (make_moves.py).
// A time that is wrong fails, unless its row is known by a finding's letter (known.json); a right time left unread is only counted.
// Usage: node tests/review2_planner_1273.js [page, inner source or repository root]
"use strict";
var fs = require("fs"), path = require("path"), crypto = require("crypto");
var at = process.argv[2] || path.join(__dirname, "..");
if (fs.statSync(at).isDirectory()) at = path.join(at, "src", "lantern.inner.html");
process.argv[2] = at;
var T = require("./lesson_study_1268_shared.js"), DIR = path.join(__dirname, "fixtures", "review2_1273_planner");
function fixture(f) { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); }
var KNOWN = fixture("known.json"), still = {};
function letter(key) { return Object.keys(KNOWN).filter(function (k) { return KNOWN[k].indexOf(key) >= 0; })[0] || ""; }
// bad: what is wrong with the row now, or ""
function row(key, bad) {
  var k = letter(key);
  if (!k) { if (bad) T.ok(key, false, bad); return !bad; }
  if (bad) still[k] = (still[k] || 0) + 1; else console.log("mended: make this row a check (" + k + ") " + key);
  return true;
}
function days(p) {
  var out = [], D = p.L.plannerDates, d = "2028-10-01", m = p.L.store.get("planner.events", {}), n;
  for (out.twice = 0; d < "2034-01-01"; d = D.add(d, 1, "day")) {
    n = 0;
    Object.keys(m).forEach(function (s) { m[s].forEach(function (e) { if (D.occurs(e, s, d)) n++; }); });
    if (n) out.push(d);
    if (n > 1) out.twice++;
  }
  return out;
}
function set(p, n, v) {
  n.value = v;
  if (n.value !== v) throw new Error("the box does not take " + v);
  ["input", "change"].forEach(function (k) { var e = p.d.createEvent("Event"); e.initEvent(k, true, false); n.dispatchEvent(e); });
}
function main(p) { return p.d.querySelector("main"); }

(async function () {
  var p = await T.boot(T.JS), P = p.L.plannerDocs, D = p.L.plannerDates, titles = fixture("titles.json");
  T.ok("the Planner's date helper is in the file", !!(D && D.readTime && P && P.change));
  if (!D || !D.readTime || !P.change) return;
  titles.probes = fixture("probes.json");
  P.open("2030-05-07"); await T.sleep(60);
  Object.keys(titles).forEach(function (g) {
    var c = { rows: titles[g].length, right: 0, unread: 0, quiet: 0, wrong: 0 }, good = true;
    p.L.store.set("planner.events", {});
    P.open("2030-05-07");
    titles[g].forEach(function (x, i) {
      var d = D.add("2030-05-07", i, "day"), t, hand;
      P.add(d, x.title, "none");                                   // as MAKE PLAN adds one
      t = P.on(d)[0].time;
      if (t !== D.readTime(x.title)) good = row(x.title, "two readings: " + t) && good;
      if (i % 10 === 0) {                                          // and by hand, no time chosen
        p.L.store.set("planner.events", {});
        P.open(d); T.type(p, main(p).querySelector("[aria-label='New event']"), x.title); T.button(main(p), "Add").click();
        hand = P.on(d)[0];
        if (!hand || hand.time !== t) good = row(x.title, "by hand: " + (hand && hand.time)) && good;
      }
      p.L.store.set("planner.events", {});
      if (!t) c[x.right.indexOf("") >= 0 ? "quiet" : "unread"]++; else if (x.right.indexOf(t) >= 0) c.right++; else c.wrong++;
      good = row(x.title, t && x.right.indexOf(t) < 0 ? "read as " + t : "") && good;
    });
    T.ok("titles, " + g + ": no wrong time but the known ones " + JSON.stringify(c), good);
  });

  var moves = fixture("moves.json"), i, x, id, f, say, now, t, del, u, n, good = {};
  for (i = 0; i < moves.length; i++) {
    x = moves[i]; f = [];
    p.L.store.set("planner.events", {});
    id = P.add(x.start, "Rota", x.kind, { until: x.until || undefined });
    x.skip.forEach(function (d) { P.skip(x.start, id, d); });
    P.open(x.day); await T.sleep(0);
    T.button(main(p), "Change").click();
    n = p.d.getElementById("pl-form");
    set(p, p.d.getElementById("pl-scope"), "all"); set(p, n.querySelector("[aria-label='Day']"), x.chosen);
    if (x.to !== x.kind) set(p, n.querySelector("[aria-label='Repeat']"), x.to);
    T.button(n, "Save").click();
    say = p.d.getElementById("pl-say").textContent; now = days(p);
    if (now.twice) f.push("a day shown twice");
    if (x.way === "refused") { if (!/^The last day is before/.test(say)) f.push("not refused: " + say); }
    else {
      if (now.indexOf(x.chosen) < 0 && !say) f.push("nothing on the chosen day, and no word");
      if ((x.lostOut || []).concat(x.backByKind || []).length && !say) f.push("a day taken out is back, and no word");
      if (say !== x.said && !f.length) f.push("said " + say);
      t = now[Math.min(2, now.length - 1)];
      P.open(t); await T.sleep(0);
      del = main(p).querySelector("button[aria-label='Delete Rota']");
      if (!del) f.push("no x on " + t);
      else {
        del.click(); n = T.button(main(p), "Only this day"); if (n) n.click();
        if (days(p).length !== now.length - 1) f.push("the day is not taken out");
        u = p.d.getElementById("pl-undo"); if (u) u.click();
        if (!u || days(p).join() !== now.join()) f.push("Undo does not bring " + t + " back");
      }
    }
    if (crypto.createHash("sha1").update(now.join("|")).digest("hex").slice(0, 12) !== x.sha && !f.length) f.push("other days than the calendar's");
    good[x.kind] = row(x.id, f.join("; ")) && good[x.kind] !== false;
  }
  Object.keys(good).forEach(function (k) { T.ok("the whole series moved, " + k + ": the days are the calendar's, once each, and Undo works", good[k]); });
  T.ok("no error in the page", !p.errs.length, p.errs);
  console.log("known, by finding: " + JSON.stringify(still));
})().then(function () { T.done("SECOND PLANNER REVIEW"); }, function (e) { T.crashed("SECOND PLANNER REVIEW", e); });
