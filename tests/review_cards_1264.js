// review_cards_1264.js -- the reviewer's replay of five small calculators changed in 1.24.64 (review of 2026-12-20, by an
// agent that did not write the changes): SKY day length, EARTH map scale and coordinates, COMMUNITY quorum and votes,
// MIND test-result card, ENGINEERING resistors. The inputs and the values expected of them were worked apart from
// Lantern (Python, tests/fixtures/review_1264_cards/gen.py) and sit beside it as JSON; this file drives each card as a
// person does (jsdom, tests/cards_boot.js) and judges what it shows.
//   kinds: ok (right), fault (wrong today: the replay FAILS until mended), note (shown but not judged: a question, or an
//   input with no single right reading), unsure (a value at a rounding half where float noise may tip it; either is let
//   through).
//   node tests/review_cards_1264.js [inner html]        replays the current source (or the file given)
//   node tests/review_cards_1264.js --old               also runs 1.24.63 (git show 4cacfe6) and writes, beside the
//                                                        fixtures, oldnew_<card>.json: every input whose shown text moved
// Ends "ALL REVIEW CARDS 1264 CHECKS PASS" (exit 0), else "<n> REVIEW CARDS 1264 FAULTS" (exit 1).
"use strict";
var path = require("path"), fs = require("fs");
var T = require("./cards_boot.js");
var FIX = path.join(__dirname, "fixtures", "review_1264_cards");
var args = process.argv.slice(2), OLD = args.indexOf("--old") >= 0;
var SRC = args.filter(function (a) { return a !== "--old"; })[0] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
function load(n) { return JSON.parse(fs.readFileSync(path.join(FIX, n), "utf8")).cases; }

function rig(src) {
  var w = T.boot(src), d = w.document;
  function fire(el, t) { var e = d.createEvent("Event"); e.initEvent(t, true, true); el.dispatchEvent(e); }
  return {
    w: w,
    go: function (h) { w.location.hash = h; fire(w, "hashchange"); },
    q: function (label) { return d.querySelector("[aria-label=\x22" + label + "\x22]"); },
    card: function (el) { while (el && !(el.classList && el.classList.contains("convbox"))) el = el.parentNode; return el; },
    set: function (el, v) { el.value = v; fire(el, "input"); fire(el, "change"); },
    setQuiet: function (el, v) { el.value = v; },
    fire: fire
  };
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var owedStill = 0, owedRight = [];
function res(kind, why) { return { kind: kind, why: why || "" }; }
function sig(s) { return s.replace(/^0+\.?0*/, "").replace(/\./, "").replace(/^0+/, "").replace(/0+$/, "").length; }
function near(a, b, rel) { return Math.abs(a - b) <= rel * Math.abs(b) + 1e-12; }

// ---------- the five drivers: each returns the shown text for an input ----------
var DRIVE = {
  sky: function (R, c) {
    var lat = R.q("Latitude in degrees"), date = R.q("Date for day length");
    date.value = c.input.date; R.set(lat, String(c.input.lat));
    return R.card(lat).querySelector(".physresult").textContent;
  },
  earth_scale: function (R, c) {
    var sc = R.q("Map scale denominator"), md = R.q("Distance on map in cm");
    sc.value = c.input.scale; R.set(md, c.input.map);
    return R.card(sc).querySelector(".physresult").textContent;
  },
  earth_dist: function (R, c) {
    var b = ["Latitude 1", "Longitude 1", "Latitude 2", "Longitude 2"].map(R.q);
    for (var i = 0; i < 3; i++) b[i].value = String(c.input[i]);
    R.set(b[3], String(c.input[3]));
    return R.card(b[0]).querySelector(".physresult").textContent;
  },
  community: function (R, c) {
    var mem = R.q("Total members"), pres = R.q("Members present"), quo = R.q("Quorum"), pass = R.q("To pass");
    quo.value = { half: "0.5", third: "0.3334", two3: "0.6667" }[c.input.quorum]; pass.value = c.input.pass;
    pres.value = c.input.present; R.set(mem, c.input.members);
    var o = R.card(mem).lastChild; return o.textContent;
  },
  mind: function (R, c) {
    var p = R.q("How many out of 1000 truly have it"), s = R.q("Percent of true cases the test catches"), f = R.q("Percent of healthy people wrongly flagged");
    p.value = c.input.prev; s.value = c.input.sens; R.set(f, c.input.fpr);
    var card = R.card(p), out = card.lastChild;
    return { t: out.textContent, bold: Array.prototype.map.call(out.querySelectorAll("b"), function (x) { return x.textContent; }) };
  },
  resistors: function (R, c) {
    var inp = R.q("Resistor values"); R.set(inp, c.input);
    return R.card(inp).querySelector(".physresult").textContent;
  }
};
var TILE = { sky: "astronomy", earth_scale: "geography", earth_dist: "geography", community: "civics", mind: "mind", resistors: "engineering" };

// ---------- the judges ----------
var JUDGE = {
  sky: function (c, t) {
    var e = c.expected;
    if (e.kind === "night") return /polar night/.test(t) && /^0 hours/.test(t) && !/sunrise/.test(t) ? res("ok") : res("fault", "want polar night");
    if (e.kind === "day") return /midnight sun/.test(t) && /^24 hours/.test(t) && !/sunrise/.test(t) ? res("ok") : res("fault", "want midnight sun");
    var m = t.match(/sunrise ~(\d\d):(\d\d), sunset ~(\d\d):(\d\d)/), h = t.match(/^([\d.]+) hours of daylight/);
    if (!m || !h) return res("fault", "no sunrise and sunset");
    var rh = +m[1], rm = +m[2], sh = +m[3], sm = +m[4];
    if (rm > 59 || sm > 59) return res("fault", "a minute of 60 or more");
    if (rh * 60 + rm > sh * 60 + sm) return res("fault", "sunrise after sunset");
    var got = m[1] + ":" + m[2] + "/" + m[3] + ":" + m[4], want = e.rise + "/" + e.set;
    if (got !== want || +h[1] !== e.hours) return e.unsure ? res("unsure", got + " for " + want) : res("fault", "shown " + got + " " + h[1] + " h, want " + want + " " + e.hours + " h");
    if (sh === 24 || rh === 24) return res("note", "a clock of 24:00 (" + got + "), the rounding stated, midnight");
    return res("ok");
  },
  earth_scale: function (c, t) {
    var e = c.expected;
    if (e.prompt) return /Enter the scale/.test(t) && !/\d\s*(cm|m|km)\b/.test(t) ? res("ok") : res("fault", "want the prompt");
    var a = t.match(/^\s*([\d.e+-]+)\s*(km|cm|m)(?![a-z])/), b = t.match(/1 cm on this map = ([\d.e+-]+)\s*(km|cm|m) on the ground/);
    if (!a || !b) return res("fault", "no distance");
    var k = { cm: 1, m: 100, km: 100000 }, got = +a[1] * k[a[2]], got2 = +b[1] * k[b[2]];
    if (!near(got, e.cm, 0.005)) return res("fault", "distance off by more than 0.5%");
    if (!near(got2, e.per_cm, 0.005)) return res("fault", "1 cm line off by more than 0.5%");
    if (sig(a[1]) > 4 || sig(b[1]) > 4) return res("fault", "more than 4 significant digits");
    if (a[2] !== e.unit || b[2] !== e.per_unit) {
      var top = (a[2] === "cm" && +a[1] === 100) || (a[2] === "m" && +a[1] === 1000);
      return top ? res("note", "rounded to the top of its unit (" + a[1] + " " + a[2] + ")") : res("fault", "unit " + a[2] + ", want " + e.unit);
    }
    if (e.boundary && ((a[2] === "cm" && +a[1] >= 100) || (a[2] === "m" && +a[1] >= 1000))) return res("note", "shown as " + a[1] + " " + a[2]);
    return res("ok");
  },
  earth_dist: function (c, t) {
    var e = c.expected;
    if (e.refuse) return /Latitude must be/.test(t) && !/\d\s*km/.test(t) ? res("ok") : res("fault", "want a refusal");
    var a = t.match(/^\s*(-?[\d.]+) km/), mi = t.match(/\u2248 ([\d.]+) miles/);
    if (!a) return res("fault", "no km");
    if (Math.abs(+a[1] - e.km) > 0.06) return res("fault", "km off");
    if (Math.abs(e.km - e.km_vector) > 0.01) return res("unsure", "the two ways disagree");
    if (!mi || Math.abs(+mi[1] - e.km / 1.609344) > 0.001 * e.km / 1.609344 + 0.06) return res("fault", "miles off by more than 0.1%");
    return res("ok");
  },
  community: function (c, t) {
    var e = c.expected;
    if (e.note_only) return res("note", e.note_only);
    if (e.prompt) return /Enter how many members/.test(t) && !/Quorum:/.test(t) ? res("ok") : res("fault", "want the prompt");
    var q = t.match(/Quorum:\s*(\d+)\s+of\s+(\d+)/);
    if (!q || +q[1] !== e.q || +q[2] !== +c.input.members) return res("fault", "quorum " + (q && q[1]) + ", want " + e.q);
    if (e.over) return /more than the/.test(t) && !/quorum met|no quorum|yes vote/.test(t) ? res("ok") : res("fault", "want 'more than the members' alone");
    if ("met" in e) {
      var said = /quorum met/.test(t) ? true : /no quorum/.test(t) ? false : null;
      if (said !== e.met) return res("fault", "quorum met said " + said + ", want " + e.met);
    } else if (/quorum met|no quorum/.test(t)) return res("fault", "a quorum line with nobody counted");
    var v = t.match(/(\d+) yes votes?\b/);
    if (!v || +v[1] !== e.need) return res("fault", "yes votes " + (v && v[1]) + ", want " + e.need);
    if ((+v[1] === 1) !== /\b1 yes vote\b/.test(t)) return res("fault", "vote or votes");
    var wv = t.match(/with (\d+) voting/);
    if (+c.input.present > 0 ? !(wv && +wv[1] === e.base) : !!wv) return res("fault", "voting count");
    return res("ok");
  },
  mind: function (c, o) {
    var e = c.expected, t = o.t, r = function (x) { return String(x); };
    if (e.prompt) return /Fill all three boxes/.test(t) && !/%/.test(t) ? res("ok") : res("fault", "want the prompt");
    if (e.none) {
      if (/%|chance a positive/.test(t) || !/No positive results/.test(t)) return res("fault", "a percentage with nobody positive");
      var nb = o.bold.map(parseFloat), want0 = [1000, e.r_p, e.r_tp, e.r_neg, e.r_fp];
      return JSON.stringify(nb) === JSON.stringify(want0) ? res("ok") : res("fault", "picture " + o.bold.join("|") + " want " + want0.join("|"));
    }
    var m = t.match(/^(\d+(?:\.\d+)?)% chance a positive result is real/);
    if (!m) return res("fault", "no percentage");
    if (+m[1] !== e.r_chance) return e.unsure ? res("unsure", m[1]) : res("fault", "shown " + m[1] + "%, want " + e.r_chance + "% (exact " + e.chance + ")");
    var b = o.bold.map(parseFloat), want = [1000, e.r_p, e.r_tp, e.r_neg, e.r_fp, e.r_total, e.r_tp];
    if (JSON.stringify(b) !== JSON.stringify(want)) return res("fault", "picture " + o.bold.join("|") + " want " + want.join("|"));
    // what is shown, read as a person reads it
    if (+m[1] === 0 && e.tp > 0) return res("note", "0% shown while " + e.tp + " in 1000 are real positives (the very small chance: the director's question)");
    if (e.r_total === 0) return res("note", "the picture says 0 positive results while the headline gives " + m[1] + "%");
    if (e.r_tp > 0 && Math.abs(e.r_tp / e.r_total * 100 - e.r_chance) > 5) return res("note", "the picture's " + e.r_tp + " of " + e.r_total + " is not near " + e.r_chance + "% (rounded counts)");
    if (e.fp === 0 && e.tp > 0) return res("note", "'only " + e.r_tp + " are real' when all of them are");
    return res("ok");
  },
  resistors: function (c, t) {
    var e = c.expected;
    if (e.note_only) return res("note", e.note_only + ": shown " + JSON.stringify(t.slice(0, 80)));
    if (e.ambiguous) return res("note", c.note + ": shown " + JSON.stringify(t.slice(0, 90)));
    if (e.dash) return t === "\u2014" ? res("ok") : res("fault", "want a dash");
    if (e.refuse) {
      if (/Series|Parallel/.test(t) || !/^Cannot read /.test(t)) return res("fault", "a figure, or no refusal");
      var named = (t.match(/\x22[^\x22]*\x22/g) || []).map(function (x) { return x.slice(1, -1); });
      return JSON.stringify(named) === JSON.stringify(e.refuse) ? res("ok") : res("fault", "named " + named.join("|") + ", want " + e.refuse.join("|"));
    }
    var s = t.match(/Series:\s*([^\s\u03a9]+)\s*\u03a9/), p = t.match(/Parallel:\s*([^\s\u03a9]+)\s*\u03a9/);
    if (!s || !p) return res("fault", "no figure");
    function okv(shown, x) {
      var v = Number(shown); if (!isFinite(v)) return false;
      var ex = x !== 0 && (Math.abs(x) < 1e-3 || Math.abs(x) >= 1e6);
      return ex ? /e/.test(shown) && near(v, x, 5.01e-4) : Math.abs(v - x) <= 5.0001e-4 + 1e-12 * Math.abs(x);
    }
    if (!okv(s[1], e.series)) return res("fault", "series " + s[1] + ", want " + e.series);
    if (!okv(p[1], e.parallel)) return res("fault", "parallel " + p[1] + ", want " + e.parallel);
    return res("ok");
  }
};

async function runAll(R, oldR) {
  var counts = {}, fails = [], notes = {}, diffs = {};
  owedStill = 0; owedRight = [];
  var order = ["sky", "earth_scale", "earth_dist", "community", "mind", "resistors"];
  for (var k = 0; k < order.length; k++) {
    var name = order[k], cases = load(name + ".json");
    R.go(TILE[name]); if (oldR) oldR.go(TILE[name]); await sleep(60);
    var C = counts[name] = { inputs: cases.length, ok: 0, fault: 0, note: 0, unsure: 0, changed: 0, changed_right: 0, changed_wrong: 0, changed_both_ok: 0, changed_note: 0 };
    diffs[name] = [];
    for (var i = 0; i < cases.length; i++) {
      var c = cases[i], shown = DRIVE[name](R, c), v = JUDGE[name](c, shown);
      C[v.kind]++;
      var st = typeof shown === "string" ? shown : shown.t;
      if (c.owed && (v.kind === "fault" || v.kind === "ok")) { if (v.kind === "ok") owedRight.push(name + " " + JSON.stringify(c.input).slice(0, 100)); else owedStill++; } // owed: wrong on 1.24.63 too, not mended tonight: counted, never failing
      else if (v.kind === "fault") fails.push(name + " " + JSON.stringify(c.input).slice(0, 120) + ": " + v.why + "  shown " + JSON.stringify(st.slice(0, 160)));
      if (v.kind === "note") { var key = name + ": " + v.why.replace(/[\d.]+/g, "#").slice(0, 90); (notes[key] = notes[key] || []).push(JSON.stringify(c.input).slice(0, 80) + " -> " + st.slice(0, 140)); }
      if (oldR) {
        var os = DRIVE[name](oldR, c), ost = typeof os === "string" ? os : os.t;
        if (ost !== st) {
          var ov = JUDGE[name](c, os); C.changed++;
          var cls = v.kind === "note" ? "changed_note" : v.kind !== "ok" && v.kind !== "unsure" ? "changed_wrong" : ov.kind === "ok" || ov.kind === "unsure" ? "changed_both_ok" : "changed_right";
          C[cls]++;
          diffs[name].push({ input: c.input, expected: c.expected, old: ost.slice(0, 300), "new": st.slice(0, 300), "class": cls, old_verdict: ov.kind + (ov.why ? ": " + ov.why : ""), new_verdict: v.kind + (v.why ? ": " + v.why : "") });
        }
      }
    }
  }
  return { counts: counts, fails: fails, notes: notes, diffs: diffs };
}

setTimeout(async function () {
  var R = rig(SRC), oldR = null;
  if (OLD) {
    var tmp = path.join(require("os").tmpdir(), "lantern_1.24.63_inner.html");
    fs.writeFileSync(tmp, require("child_process").execSync("git show 4cacfe6:src/lantern.inner.html", { cwd: path.join(__dirname, ".."), maxBuffer: 1 << 28 }));
    oldR = rig(tmp);
  }
  await sleep(300);
  var out = await runAll(R, oldR);
  Object.keys(out.counts).forEach(function (n) { console.log(n + ": " + JSON.stringify(out.counts[n])); });
  console.log("\nnotes (shown, not judged), by kind:");
  Object.keys(out.notes).forEach(function (k) { console.log("  " + out.notes[k].length + "x " + k + "\n      e.g. " + out.notes[k][0]); });
  if (OLD) Object.keys(out.diffs).forEach(function (n) {
    var all = out.diffs[n], keep = all.length > 600 ? all.filter(function (x, i) { return x["class"] !== "changed_right" || i % Math.ceil(all.length / 500) === 0; }) : all;
    fs.writeFileSync(path.join(FIX, "oldnew_" + n + ".json"), JSON.stringify({ how_derived: "1.24.63 (4cacfe6) and the source under review, each driven with the same input; the inputs whose shown text differs, each judged against gen.py's expected value" + (keep.length < all.length ? " (" + all.length + " differ; every one not changed_right is kept, and an even sample of the changed_right)" : ""), counts: out.counts[n], cases: keep }) .replace(/\},\{\x22input/g, "},\n{\x22input") + "\n");
  });
  out.fails.slice(0, 80).forEach(function (f) { console.log("FAULT " + f); });
  if (out.fails.length > 80) console.log("... and " + (out.fails.length - 80) + " more");
  console.log("owed: " + owedStill + " still wrong, " + owedRight.length + " now right (an owed case is already wrong on 1.24.63, not mended tonight; it does not fail the replay)");
  owedRight.forEach(function (s) { console.log("OWED NOW RIGHT, take out its \"owed\" note in the fixture: " + s); });
  if (out.fails.length) { console.log(out.fails.length + " REVIEW CARDS 1264 FAULTS"); process.exit(1); }
  console.log("ALL REVIEW CARDS 1264 CHECKS PASS");
  process.exit(0);
}, 10);
