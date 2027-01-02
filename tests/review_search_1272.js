// review_search_1272.js -- the review of 1.24.72's Search tile (SEARCH rewritten, SEARCH_FIND new), by one who wrote
// neither. Inputs: tests/fixtures/review_1272_search/inputs.json; FINDINGS.md there says what each letter is.
// Every input is typed into the tile and Enter pressed. A row with "known" is wrong, by its findings' letters; the test
// passes while it is wrong in that way and fails when it changes (mended: take the letter out of the row).
// A row with "mended" was known wrong by those letters and is right on the final page: it is held.
// "now" is the count and what Find offline gave when reviewed; it is a record and is not compared.
// Usage: node tests/review_search_1272.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js"), fs = require("fs"), path = require("path");
var JS = T.JS, all = T.all, n = 0, bad = 0, LABEL = "REVIEW SEARCH", C = {}, lostA = [];
var ROWS = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_1272_search", "inputs.json"), "utf8"));
var DOSE = "Lantern gives no dose of any medicine", TOLD = "No title has these words.";
function ok(name, cond, info) { n++; if (!cond) { bad++; console.log("FAIL " + name + (info === undefined ? "" : "  " + JSON.stringify(info).slice(0, 400))); } }
function words(r) { return r.gen === "word20k" ? new Array(20001).join("x") : r.gen === "fox" ? new Array(1501).join("the goat is ill ") : r.q; }
function texts(x, sel) { return all(x, sel).map(function (e) { return e.textContent; }); }
function add(k) { C[k] = (C[k] || 0) + 1; }
// a claim that is right, or wrong as its finding says
function claim(r, letter, right, name, info) {
  var known = (r.known || "").indexOf(letter) >= 0;
  if (!right) add(letter);
  ok(r.id + " " + name + (known ? " (known wrong, " + letter + "; it changed)" : "") + ": " + words(r).slice(0, 60), known ? !right : right, info);
}
// what the Search tile of 1.24.71 found, with no end at 40: the words as one piece, in the title and its hint
function before(L) {
  var list = [];
  L.order.forEach(function (id) { var a = L.apps[id]; if (id !== "search") list.push([L.t("app." + id + ".name", a.name), a.desc]); });
  (L.cardDecks || []).forEach(function (d) { list.push([d.title, "Flashcards deck \u00b7 " + d.cat]); });
  L.mathLessons.list().forEach(function (l) { list.push([l.title, "Lesson"]); });
  return list;
}
function plain(t) { return t.replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&sup2;/g, "\u00b2"); }

async function open(source) {
  var p = await T.boot(source);
  await T.go(p, "search");
  p.$ = function (id) { return p.d.getElementById(id); };
  p.box = p.d.querySelector("input[aria-label='Search']");
  p.ask = function (q) { T.type(p, p.box, q); return p.key(p.box, "Enter"); };
  p.key = function (e, k) { var ev = new p.w.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }); e.dispatchEvent(ev); return ev; };
  p.pick = function (k) { p.$("se-kind").value = k; var e = p.d.createEvent("Event"); e.initEvent("change", true, false); p.$("se-kind").dispatchEvent(e); };
  p.titles = function () { while (!p.$("se-more").hidden) p.$("se-more").click(); return texts(p.$("se-list"), ".t"); };
  return p;
}

(async function () {
  ok("SEARCH_FIND is in the page", T.has(JS, "SEARCH_FIND"));
  if (!T.has(JS, "SEARCH_FIND")) throw new Error("this page has no SEARCH_FIND: give the candidate's inner source as the argument");
  var p = await open(JS), L = p.L, old = before(L), had = JSON.stringify(T.snapshot(p));
  ROWS.forEach(function (r) {
    var q = words(r), low = q.trim().toLowerCase(), A, B, k, ids, shown, prose, first, all1;
    p.ask(q);
    A = p.$("se-above"); B = p.$("se-below"); all1 = p.titles();
    // the list
    var gone = old.filter(function (o) { return (o[0] + " " + (o[1] || "")).toLowerCase().indexOf(low) >= 0 && all1.indexOf(plain(o[0])) < 0; });
    if (low !== "&") ok(r.id + " nothing 1.24.71 found is lost: " + q.slice(0, 60), !gone.length || gone.every(function (o) { return /&\w+;/.test(o[0]); }), gone);
    ok(r.id + " what was typed is never markup", !all(p.d, "main img, main script, main svg, main iframe, main .convbox b").length && !p.w.__pwn);
    ok(r.id + " the count is the list's", !/^\d+ found$/.test(p.$("se-count").textContent) || parseInt(p.$("se-count").textContent, 10) === all1.length);
    // Search beside Find offline: the same card, no more text
    k = L.findOffline.lookup(q);
    shown = texts(A, ".sf-text").concat(texts(B, ".sf-text"));
    ok(r.id + " the text shown is what Find offline gives, and only above", JSON.stringify(shown) === JSON.stringify(k.items.filter(function (i) { return i.text; }).map(function (i) { return i.text; })) && !texts(B, ".sf-text").length, [k.kind, shown.length]);
    ok(r.id + " a safety rule stands first, in its own words, with no lesson", k.kind !== "rule" || A.textContent === k.say && !B.textContent, A.textContent.slice(0, 80));
    prose = A.textContent + B.textContent;
    if (r.amount) {
      claim(r, "A", !shown.length, "no lesson text where an amount is asked");
      claim(r, "B", k.kind === "rule" || prose.indexOf(DOSE) >= 0, "an amount is asked: the sentence that Lantern gives no dose", k.kind);
      if (k.note.indexOf(DOSE) >= 0 && prose.indexOf(DOSE) < 0) lostA.push(q);
    }
    if (r.lesson) {
      first = k.items[0] ? k.items[0].key : "";
      ids = L.mathLessons.list().filter(function (l) { return r.lesson.indexOf(l.key) >= 0; }).map(function (l) { return plain(l.title); });
      if (k.kind !== "rule") claim(r, "C", r.lesson.indexOf(first) >= 0 || all1.some(function (t) { return ids.indexOf(t) >= 0; }), "the right lesson first, or in the list", first);
      if (k.sure && r.lesson.indexOf(first) < 0) add("C sure");
    }
    if (k.sure && p.$("se-count").textContent === TOLD) add("D");
    if (!all1.length && all(p.d, "#se-above button, #se-below button").length) { p.key(p.box, "ArrowDown"); add(p.d.activeElement === p.box || p.d.activeElement === p.d.body ? "E" : "E mended"); }
    if (/F|G/.test(r.known || r.mended || "") || /^chok(ing)?$|^CHOKING$/.test(q)) {
      first = (r.known || r.mended) === "G" ? /^Ohm's law/ : /flat|,/.test(q) ? /^Fixing a flat tyre/ : /^Choking/;
      claim(r, r.known || r.mended || "F", all1.some(function (t) { return first.test(t); }), "the title with these words is in the list");
    }
    if ((r.known || "").indexOf("H") >= 0) claim(r, "H", !/^(health_nutrition|farm_)/.test(k.items[0] ? k.items[0].key : ""), "a how-to is not answered by a lesson on something else");
  });
  ok("the sentence that Lantern gives no dose is lost to the list for none of these amount questions", !lostA.length, lostA);
  // as reviewed: A 25, B 56, C 55 (4 sure), D 128, E 353, F 6, G 1, H 2. D, E, F and G were mended afterwards and are held at none;
  // 1.24.73 (FIND_AMOUNT) mended A and 46 of B
  ok("as counted on the final page", !C.A && C.B === 10 && C.C === 55 && C["C sure"] === 4 && C.H === 2 && !C.D && !C.E && C["E mended"] === 346 && !C.F && !C.G, C);
  console.log("counted: " + JSON.stringify(C));
  ok("nothing typed is stored, in the address or thrown", JSON.stringify(T.snapshot(p)) === had && !p.w.sessionStorage.length && p.w.location.hash === "#search" && !p.errs.length, p.errs);
  p.ask("zebrasecret"); await T.go(p, "help"); await T.go(p, "search"); p.box = p.d.querySelector("input[aria-label='Search']");
  ok("the box is empty on coming back", p.box.value === "" && !p.$("se-above").textContent);

  // every tile by its name, in every language of the page
  var langs = L.i18n.langs(), t, x;
  for (x = 0; x < langs.length; x++) {
    t = await T.boot(JS); t.L.i18n.set(langs[x]); await T.go(t, "search");
    t.box = t.d.querySelector("input[aria-label='Search']");
    var wrong = t.L.order.filter(function (id) {
      if (id === "search") return false;
      var name = t.L.t("app." + id + ".name", t.L.apps[id].name); T.type(t, t.box, name);
      return texts(t.d.getElementById("se-list"), ".t")[0] !== name;
    });
    ok("each of the 49 tiles is first for its own name, in " + langs[x], !wrong.length && t.L.order.length === 50 && !t.errs.length, [wrong, t.errs]);
    t.w.close();
  }
  // the one loss of the amount sentence found in a sweep of 5,822 amount questions: a lesson on watering
  p.ask("how much irrigation"); ok("B: 'how much irrigation' (the lesson is in the list, so the sentence is not said)", p.$("se-below").textContent.indexOf(DOSE) < 0 && texts(p.$("se-list"), ".t")[0] === "Irrigation: how much, how often");
  // I: under another kind a hurt person is told only that no title has the words
  p.ask("my son is choking"); p.pick("tile"); p.key(p.box, "Enter");
  ok("I (known): under the kind Tiles 'my son is choking' gives no lesson and does not say why", !p.$("se-above").textContent && p.$("se-count").textContent === TOLD);

  // droppable
  var cuts = [["SEARCH_FIND"], ["FIND_OFFLINE"], ["SUITE_CARD"], ["SUITE_SEARCH"], ["SUITE_INDEX"], ["HEALTH_CHAT"], ["SUITE_TEXT"], ["SEARCH_FIND", "FIND_OFFLINE", "CHAT_FIND"]], i, o, other;
  for (i = 0; i < cuts.length; i++) {
    o = await open(T.cut(JS, cuts[i])); o.ask("goat"); ok("without " + cuts[i] + " the list stands and nothing throws", !o.errs.length && texts(o.$("se-list"), ".t").indexOf("Goats & milk") >= 0, o.errs);
    o.ask("my son is choking"); ok("without " + cuts[i] + " a question throws nothing", !o.errs.length && (!/FIND/.test(cuts[i].join()) || !o.$("se-above").textContent && !o.$("se-below").textContent), o.errs);
    o.ask(""); o.pick("other"); other = texts(o.$("se-list"), ".t").map(function (t) { return t.split(":")[0]; }).join("|");
    ok("without " + cuts[i] + " what other modules add is there", other === "Saved lessons|Sources & licences|Voice|Make a tile", other); T.closeAll();
  }
  o = await T.boot(T.cut(JS, ["SEARCH"])); ok("without SEARCH the page loads", !o.errs.length && !!o.d.querySelector("main"), o.errs);
  T.closeAll();
  console.log(bad ? bad + " " + LABEL + " FAILURES (" + (n - bad) + " passed)" : "ALL " + LABEL + " CHECKS PASS (" + n + ")");
  process.exitCode = bad ? 1 : 0;
})().catch(function (e) { T.crashed(LABEL, e); });
