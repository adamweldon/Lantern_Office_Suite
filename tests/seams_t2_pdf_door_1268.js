// seams_t2_pdf_door_1268.js -- order t2 (agent/orders/2026-12-26-seams): LOOK at a page whose result has nameless > 0 says,
// before that page's words, that it has letters Lantern cannot read. AI_DOOR_PDF. Nothing else in the door moves.
// Usage: node tests/seams_t2_pdf_door_1268.js [inner source]   (or LANTERN_INNER=...)
"use strict";
var B = require("./doors_boot.js"), pass = 0, fail = 0;
function check(name, ok, info) { if (ok) { pass++; console.log("ok   " + name); } else { fail++; console.log("FAIL " + name + (info === undefined ? "" : "   got: " + JSON.stringify(info).slice(0, 400))); } }
function warn(k, n) { return "Page " + k + " of " + n + " has letters Lantern cannot read: the text below may lack a word or a number."; }
var P1 = "Give the child mL now.", P2 = "Keep it cool.", NONE3 = "Page 3 of 3 has no words Lantern can read (it may be a picture).";
async function main() {
  var X = await B.boot(process.argv[2] || process.env.LANTERN_INNER), door = X.L.aiDoorPdf.door, calls = [];
  function thing(pages) { return { pdf: { count: pages.length, pages: pages.map(function () { return { rotate: 0 }; }) }, name: "a.pdf", api: { textOf: function (i) { calls.push(i); return Promise.resolve(pages[i]); } } }; }
  function look(th, what) { calls = []; return Promise.resolve(door.look(th, what)).then(function (v) { return [].slice.call(v); }); }
  function same(name, got, want) { check(name, JSON.stringify(got) === JSON.stringify(want), got); }
  var bad = thing([{ text: P1, nameless: 1 }, { text: P2, nameless: 0 }, { text: "", nameless: 4 }]);
  var zero = thing([{ text: P1, nameless: 0 }, { text: P2, nameless: 0 }, { text: "", nameless: 0 }]);
  var old = thing([{ text: P1 }, { text: P2 }, { text: "" }]);
  var page1 = ["Page 1 of 3 reads:", P1], page2 = ["Page 2 of 3 reads:", P2];
  same("page 1, nameless 1: the warning, then the page's words", await look(bad, "page 1"), [warn(1, 3)].concat(page1));
  check("not moving: page 1 is read once, not twice", calls.length === 1 && calls[0] === 0, calls);
  same("pages 1-3: the warning before page 1 only; page 3 keeps its own sentence", await look(bad, "pages 1-3"), [warn(1, 3)].concat(page1, page2, [NONE3]));
  same("first page: the warning too", await look(bad, "first page"), [warn(1, 3)].concat(page1));
  var two = thing([{ text: P2, nameless: 0 }, { text: P1, nameless: 2 }, { text: P1, nameless: 7 }]);
  same("last page: the warning names the page it stands before", await look(two, "last page"), [warn(3, 3), "Page 3 of 3 reads:", P1]);
  same("pages 2-3, both with nameless letters: one line each", await look(two, "pages 2-3"), [warn(2, 3), "Page 2 of 3 reads:", P1, warn(3, 3), "Page 3 of 3 reads:", P1]);
  var long = new Array(3001).join("a");
  same("a long page of 3,000 letters: the line whole, the text cut as before", await look(thing([{ text: long, nameless: 1 }]), "page 1"), [warn(1, 1), "Page 1 of 1 reads:", long.slice(0, 1200) + " \u2026"]);
  same("four long pages: each line whole, outside the 1,200 characters", await look(thing([{ text: long, nameless: 1 }, { text: long, nameless: 1 }, { text: long, nameless: 1 }, { text: long, nameless: 1 }]), "pages 1-4"),
    [1, 2, 3, 4].reduce(function (a, k) { return a.concat([warn(k, 4), "Page " + k + " of 4 reads:", long.slice(0, 300) + " \u2026"]); }, []));
  // ---- not moving: line for line as 1.24.67
  same("not moving: page 2 (nameless 0)", await look(bad, "page 2"), page2);
  same("not moving: a page with no words keeps its sentence, nameless 4 or not", await look(bad, "page 3"), [NONE3]);
  same("not moving: page 1 with nameless 0", await look(zero, "page 1"), page1);
  same("not moving: page 1 of a textOf with no nameless", await look(old, "page 1"), page1);
  same("not moving: pages 1-3 of a textOf with no nameless", await look(old, "pages 1-3"), page1.concat(page2, [NONE3]));
  same("not moving: find child", await look(bad, "find child"), ["The word \u201cchild\u201d is on page 1."]);
  same("not moving: all", await look(bad, "all"), ["\u201ca.pdf\u201d, 3 pages, numbered 1 to 3."]);
  // ---- find, when no page has the words asked for: by the ruling of 2026-12-26, round 2
  var NO = "No page has the word \u201czebra\u201d (a page that is a picture cannot be searched; for a page\u2019s own words the line is LOOK: page <its number>).";
  function cool(n) { return thing(n.map(function (k) { return { text: P2, nameless: k }; })); }
  same("find, no such word, one page with nameless letters: its number", await look(cool([1]), "find zebra"), [NO + " Page 1 has letters Lantern cannot read, so it may be there."]);
  same("find, no such word, pages 1 and 3 with nameless letters", await look(cool([1, 0, 2]), "find zebra"), [NO + " Pages 1 and 3 have letters Lantern cannot read, so it may be on one of them."]);
  same("find, no such word, three pages with nameless letters", await look(cool([1, 1, 1]), "find zebra"), [NO + " Pages 1, 2 and 3 have letters Lantern cannot read, so it may be on one of them."]);
  same("find, no such word, no nameless letters: the bare sentence", await look(cool([0, 0]), "find zebra"), [NO]);
  var spec = door.fromSpec({ name: "a.pdf", pages: [P1, P2, ""] });
  same("not moving: a thing made by fromSpec, pages 1-3", await look(spec, "pages 1-3"), page1.concat(page2, [NONE3]));
}
main().catch(function (e) { check("the test ran to its end", false, String(e && e.stack)); }).then(function () {
  process.exitCode = fail ? 1 : 0;
  process.stdout.write(pass + " pass, " + fail + " fail\n" + (fail ? "" : "ALL SEAMS T2 PDF DOOR 1268 CHECKS PASS\n"), function () { process.exit(process.exitCode); });
});
