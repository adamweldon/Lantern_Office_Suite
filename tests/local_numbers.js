// local_numbers.js -- a person's own emergency telephone numbers (content lane, 2026-12-02; Adam: "a space to enter
// local numbers that could be stored on the local usb stick or device").
//  - Lantern.localNumbers: what is typed is kept as typed (the spaces at the ends taken off), at most 12 rows of 80
//    characters a side, a row with nothing in it dropped; kept through Lantern.store, so Backup's file holds it;
//    save() says truly whether the browser kept it;
//  - the card on the Health tile: rows typed into are saved at each keystroke and are there when the tile is opened
//    again; Add and Remove; a name or a number is text, never markup; it says where the numbers are kept;
//  - the lesson sos_numbers: the five countries' numbers as read on their own pages, the place said with each, the
//    sources dated under it; Chat is given it for the question a person asks; sums with those numbers are not;
//  - droppable: without LOCAL_NUMBERS the Health tile opens as before; without HEALTH the lesson and the store work.
// A reviewer's cases (tests/fixtures/local_numbers_review.json), when the file is there, are replayed.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var inner = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var JS = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
function load(strip, before) {
  var js = JS;
  (strip || []).forEach(function (name) {
    var a = js.indexOf("// MODULE: " + name + " - START"), e = "// MODULE: " + name + " - END", b = js.indexOf(e, a);
    if (a < 0 || b < 0) throw new Error("no module " + name);
    js = js.slice(0, a) + js.slice(b + e.length);
  });
  var vc = new VirtualConsole(), errs = [];
  vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
  var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  var w = dom.window;
  w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLCanvasElement.prototype.getContext = function () { return null; };
  w.fetch = function () { return Promise.reject(new TypeError("no model in this test")); };
  if (before) before(w);
  w.eval(js);
  return { w: w, L: w.Lantern, d: w.document, errs: errs };
}
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 900)); } }
function plain(html) { return String(html).replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " "); }
function all(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
function fire(w, el, t) { var e = w.document.createEvent("Event"); e.initEvent(t, true, true); el.dispatchEvent(e); }
function J(x) { return JSON.stringify(x); }

var o = load(), L = o.L, d = o.d, N = L.localNumbers, ML = L.mathLessons, S = L.suite;
ok("boot clean, and Lantern.localNumbers is there", o.errs.length === 0 && !!N && N.max === 12 && N.len === 80, o.errs);

// --- the store -----------------------------------------------------------------------------------
ok("nothing saved: an empty list", J(N.list()) === "[]");
var r = N.save([{ who: "  Clinic at Mto wa Mbu ", number: " +255 27 253 9000 " }, { who: "", number: "" }, { who: "Neighbour (Juma, has a truck)", number: "0754 000 111" }]);
ok("save: kept as typed, the spaces at the ends taken off, an empty row dropped; and it says it was kept", r.ok === true && J(r.rows) === J([{ who: "Clinic at Mto wa Mbu", number: "+255 27 253 9000" }, { who: "Neighbour (Juma, has a truck)", number: "0754 000 111" }]) && J(N.list()) === J(r.rows), r);
ok("...through Lantern.store, under one key, so that Backup’s file holds it", J(L.store.get("localNumbers")) === J(r.rows) && L.store.keys().indexOf("localNumbers") >= 0, L.store.keys());
ok("a number is text: digits are not tidied, a leading zero and a star stay, a number given as a number is said as written", J(N.save([{ who: "Police", number: "007-1*2#" }, { who: 112, number: 999 }]).rows) === J([{ who: "Police", number: "007-1*2#" }, { who: "112", number: "999" }]));
ok("a row with only one side filled is kept", J(N.save([{ who: "", number: "112" }, { who: "Midwife", number: "" }]).rows) === J([{ who: "", number: "112" }, { who: "Midwife", number: "" }]));
var long = new Array(200).join("9"), many = [];
for (var i = 0; i < 30; i++) many.push({ who: "n" + i, number: String(i) });
ok("at most 12 rows of 80 characters a side", N.save(many).rows.length === 12 && N.save([{ who: long, number: long }]).rows[0].who.length === 80 && N.list()[0].number.length === 80);
N.save([{ who: "Clinic", number: "114" }]);
ok("what is not a list is not saved, says so, and leaves what was kept (a caller\u2019s slip does not wipe a person\u2019s numbers); an object with a length is not a list (it was read as one, and a long one hung the page)",
  [null, undefined, "112", 112, {}, { length: 1, 0: { who: "a", number: "1" } }, { length: 1e15, 5: { who: "a", number: "1" } }].every(function (x) { var q = N.save(x); return q.ok === false && J(q.rows) === "[]" && J(N.list()) === J([{ who: "Clinic", number: "114" }]); }));
ok("a list of things that are not rows keeps nothing and breaks nothing", J(N.save([null, 5, "x", [], { who: {}, number: [] }, { who: null }]).rows) === "[]" && J(N.list()) === "[]");
var EMO = "\ud83d\ude00", a79 = new Array(80).join("a");
ok("the cut is at 80 whole characters: an emoji at the end is kept whole or not at all, never half (79 a\u2019s and one came back with half of it)", N.save([{ who: a79 + EMO, number: a79 + "b" + EMO }]).rows[0].who === a79 + EMO && N.list()[0].number === a79 + "b" &&
  N.save([{ who: new Array(101).join(EMO), number: "1" }]).rows[0].who === new Array(81).join(EMO));
ok("what save() says it kept is what list() gives, also when the cut falls after a space", (function () { var q = N.save([{ who: a79 + " b", number: "1" }]); return q.rows[0].who === a79 && J(N.list()) === J(q.rows); })());
L.store.set("localNumbers", "<script>");
ok("...nor does something else found under the key", J(N.list()) === "[]");
L.store.set("localNumbers", [{ who: "Fire", number: "114", extra: "x" }, 7]);
ok("...and a restored backup’s rows are read as rows (nothing beside who and number)", J(N.list()) === J([{ who: "Fire", number: "114" }]));

// --- the card on the Health tile -----------------------------------------------------------------------
N.save([]);
function mountHealth(oo) { var ws = oo.d.createElement("div"); oo.d.body.appendChild(ws); oo.L.apps.health.mount(ws); return ws; }
var ws = mountHealth(o), card = all(ws, ".convbox").filter(function (b) { return /Your emergency numbers/.test(b.textContent); })[0];
ok("the Health tile has the card, after the notice and before the topics, with one empty row", !!card && all(card, "input").length === 2 && ws.textContent.indexOf("Your emergency numbers") < ws.textContent.indexOf("Tap a topic") &&
  ws.textContent.indexOf("It never replaces trained care") < ws.textContent.indexOf("Your emergency numbers"), ws.textContent.slice(0, 300));
ok("...its boxes have names, the number box is a telephone box, and neither takes more than 80", all(card, "input").map(function (x) { return x.getAttribute("aria-label") + "/" + x.type + "/" + x.getAttribute("maxlength"); }).join() === "Who to call/text/80,Telephone number/tel/80");
var ins = all(card, "input"), note = card.querySelector("[role=status]");
ins[0].value = "Ambulance"; fire(o.w, ins[0], "input");
ins[1].value = "114"; fire(o.w, ins[1], "input");
ok("typed into: saved at each keystroke, and the card says where", J(N.list()) === J([{ who: "Ambulance", number: "114" }]) && /Saved in this browser on this device; clearing the browser.s data removes them, so write them on paper as well\. To carry them on the stick or to another device, make a file with the Backup tile\./.test(note.textContent), [N.list(), note.textContent]);
var addB = all(card, "button").filter(function (b) { return b.textContent === "Add a number"; })[0];
addB.click();
ins = all(card, "input");
ins[2].value = "<b>Dr. O'Brien</b> & \"son\""; fire(o.w, ins[2], "input"); ins[3].value = "<img src=x onerror=alert(1)>"; fire(o.w, ins[3], "input");
ok("Add a number: a second row; a name with marks in it is kept as typed", ins.length === 4 && J(N.list()[1]) === J({ who: "<b>Dr. O'Brien</b> & \"son\"", number: "<img src=x onerror=alert(1)>" }), N.list());
var ws2 = mountHealth(o), card2 = all(ws2, ".convbox").filter(function (b) { return /Your emergency numbers/.test(b.textContent); })[0], ins2 = all(card2, "input");
ok("the tile opened again: the rows are there as typed, as text (no element is made of them)", ins2.length === 4 && ins2[0].value === "Ambulance" && ins2[1].value === "114" && ins2[2].value === "<b>Dr. O'Brien</b> & \"son\"" && all(card2, "img, b:not(p b), script").length === 0, ins2.map(function (x) { return x.value; }));
all(card2, "button").filter(function (b) { return b.textContent === "Remove"; })[0].click();
ok("Remove: that row is gone and the rest saved", all(card2, "input").length === 2 && J(N.list()) === J([{ who: "<b>Dr. O'Brien</b> & \"son\"", number: "<img src=x onerror=alert(1)>" }]), N.list());
all(card2, "button").filter(function (b) { return b.textContent === "Remove"; })[0].click();
ok("...the last row removed leaves one empty row, nothing saved, and the card does not say \u201cSaved\u201d of nothing", all(card2, "input").length === 2 && all(card2, "input")[0].value === "" && J(N.list()) === "[]" && card2.querySelector("[role=status]").textContent === "");
(function () {
  var box = all(card2, "input")[1], e = d.createEvent("Event"), stopped = false;
  e.initEvent("paste", true, true); e.clipboardData = { getData: function () { return "112\r\n999\n"; } }; e.preventDefault = function () { stopped = true; };
  box.value = ""; box.dispatchEvent(e);
  ok("two numbers pasted on two lines stay two numbers (a box drops the line break: 112 and 999 would be 112999)", stopped && box.value === "112 / 999" && N.list()[0].number === "112 / 999", [stopped, box.value]);
  var e2 = d.createEvent("Event"), stopped2 = false;
  e2.initEvent("paste", true, true); e2.clipboardData = { getData: function () { return "0754 000 111"; } }; e2.preventDefault = function () { stopped2 = true; };
  box.dispatchEvent(e2);
  ok("...and a paste of one line is left to the browser", !stopped2);
  N.save([]);
})();
var add2 = all(card2, "button").filter(function (b) { return b.textContent === "Add a number"; })[0];
for (i = 0; i < 20; i++) add2.click();
ok("no more than twelve rows can be added, and the button says so by being off", all(card2, "input").length === 24 && add2.disabled === true);
ok("the card links to the lesson with countries’ numbers", !!card.querySelector(".lessonlink[data-lesson=sos_numbers]"));

// --- a browser that keeps nothing -------------------------------------------------------------------------
var o6 = load(null, function (w) { Object.defineProperty(w, "localStorage", { get: function () { throw new Error("blocked"); } }); });
var ws6 = mountHealth(o6), c6 = all(ws6, ".convbox").filter(function (b) { return /Your emergency numbers/.test(b.textContent); })[0], i6 = all(c6, "input");
i6[1].value = "112"; fire(o6.w, i6[1], "input");
ok("where the browser lets Lantern save nothing, the card says the number lasts only until Lantern is closed, and to write it on paper", o6.L.store.persistent === false && J(o6.L.localNumbers.list()) === J([{ who: "", number: "112" }]) &&
  /Kept until Lantern is closed: this browser does not let Lantern save\. Write the numbers on paper as well\./.test(c6.querySelector("[role=status]").textContent), c6.querySelector("[role=status]").textContent);

// --- the lesson ----------------------------------------------------------------------------------------------
var g = ML.get("sos_numbers"), T = g ? plain(g.html) : "";
var ROWS = ["India: 112, for police, fire and rescue, and health. Also 100 police, 101 fire, 102 ambulance.", "China: 110 for any emergency (the police), 119 fire, 120 medical, 122 a traffic accident. Free.", "United States: 911.",
  "Indonesia: 110 police (112 from a mobile telephone), 118 or 119 ambulance, 113 fire.", "Nigeria: 112, free. It was being brought in state by state: in 17 states and the capital territory when the regulator's page was written (2020).",
  "Brazil: 190 police, 192 ambulance, 193 fire. Free.", "Bangladesh: 999, for police, fire and ambulance. Free.", "Russia: 112 for all services; 101 fire and rescue, 102 police, 103 ambulance. Free.", "Mexico: 911. Free.",
  "Japan: 110 police, 119 fire and ambulance.", "Philippines: 911.", "Egypt: 123 ambulance, 180 fire.", "Turkiye (Turkey): 112, free, in the whole country.",
  "European Union (Germany, France, Italy, Spain and the other members): 112, in every country of the Union, free, from a fixed or a mobile telephone. Some keep their own numbers as well: Germany 110 police; France 15 medical, 17 police, 18 fire.",
  "Thailand: 191 for anything urgent, 1669 for a medical emergency.", "United Kingdom: 999 or 112.", "South Africa: 10111 police (112 from a mobile telephone), 10177 ambulance and fire.", "Kenya: 999 or 112 (the police).",
  "Colombia: 123, for all services. Free.", "South Korea: 112 police, 119 fire and medical.", "Australia: 000 (Triple Zero), free. From a mobile telephone 112 also works there; from a fixed line it does not.",
  "New Zealand: 111, for the police, the fire service or an ambulance."];
var LIS = g ? (g.html.match(/<li>[\s\S]*?<\/li>/g) || []).map(function (x) { return plain(x).replace(/^ | $/g, ""); }) : [];
ok("sos_numbers: twenty-two rows, the countries with the most people first (Adam, 2026-12-02), each number as read on that country\u2019s official page; a change to one is a decision", !!g && g.app === "health" && J(LIS) === J(ROWS) &&
  /In the United States, the Poison Help line is 1-800-222-1222/.test(T), LIS.filter(function (x, n) { return x !== ROWS[n]; }));
ok("...that numbers change, which of the largest countries are not listed and why, where a person\u2019s own are kept, and to say where you are first", /Numbers change, and many countries are not in this list - among the largest, Pakistan, Ethiopia, the Democratic Republic of the Congo, Vietnam, Iran and Tanzania, for which no such page of their own could be read: ask locally/.test(T) && /the Health tile keeps it under Your emergency numbers/.test(T) && /Say first where you are/.test(T));
ok("...its sources are named and dated under it", /india\.gov\.in, Helpline directory \(updated 1 December 2026\)/.test(g.sources) && /Anatel \(modified 22 June 2023\)/.test(g.sources) && /911\.gov/.test(g.sources) && /page checked 22\/06\/2026/.test(g.sources) && /updated 1 April 2025/.test(g.sources) && /updated 21 October 2024/.test(g.sources) && /Read on 2 December 2026/.test(g.sources), g.sources);
ok("...its lists stand under headings", (function () { var h = g.html, re = /<[ou]l>/g, m, good = true; while ((m = re.exec(h))) if (!/<\/h3>(<p>((?!<\/p>)[\s\S])*<\/p>)?$/.test(h.slice(0, m.index))) good = false; return good; })());
function keys(q) { return S.passages(q, q, { detail: true, max: 3, strong: true }).map(function (p) { return p.key; }); }
var ASK = ["What is the emergency number in India?", "What is the emergency number in Australia?", "What number do I call for an ambulance?", "What is the emergency telephone number in the United Kingdom?"];
ok("Chat is given the lesson first for the question a person asks", ASK.every(function (q) { return keys(q)[0] === "sos_numbers"; }), ASK.map(function (q) { return q + " -> " + keys(q).join(); }));
var NOT = ["what is 100 plus 101", "110 times 119", "what is 15 percent of 180", "How many people live in India?", "What is the official language of Brazil?", "What is the capital of Kenya?", "what is 911 plus 112", "999 divided by 3", "what is 112 times 000", "How many numbers are there between 111 and 999?", "what do I do if someone is choking", "How do I phone my sister in Australia cheaply?"];
ok("sums with those numbers, and choking, are not given it", NOT.every(function (q) { return keys(q).indexOf("sos_numbers") < 0; }) && keys("what do I do if someone is choking")[0] === "health_emergency", NOT.map(function (q) { return q + " -> " + keys(q).join(); }));

// Kept as it is, and said in the lane's list: a question that names two of the listed countries and is about
// something else is given this lesson (the countries' names are what the lesson is made of). The search's.
ok("kept: a question naming two listed countries is given the lesson, though it does not answer it", keys("How far is it from Japan to Australia?").indexOf("sos_numbers") >= 0, keys("How far is it from Japan to Australia?"));

// --- a reviewer's cases --------------------------------------------------------------------------------------
var RF = path.join(__dirname, "fixtures", "local_numbers_review.json");
// "kept" in the file is the reviewer's own working from the promise as it was given to it. Five of its 240 are
// kept as Lantern does them, each a decision: the ends are trimmed as JavaScript counts whitespace (118: U+0085 is
// left on; 120: the byte order mark is taken off), and trimmed again after the cut (139, 140, 239), so that what
// save() says is what list() gives. The other 235 are as the reviewer said, the fifteen it found wrong among them
// (an object with a length read as a list; an emoji or a rare Chinese character cut in half).
if (fs.existsSync(RF)) {
  var RV = JSON.parse(fs.readFileSync(RF, "utf8")), bad = [], OURS = { 118: 1, 120: 1, 139: 1, 140: 1, 239: 1 };
  function ends(rows) { return rows.map(function (x) { return { who: x.who.replace(/^[\s\u0085\ufeff]+|[\s\u0085\ufeff]+$/g, ""), number: x.number.replace(/^[\s\u0085\ufeff]+|[\s\u0085\ufeff]+$/g, "") }; }); }
  RV.cases.forEach(function (c, k) {
    N.save([]);
    var got = N.save(c.rows).rows, same = J(got) === J(c.kept) && J(N.list()) === J(c.kept);
    if (OURS[k] ? same || J(ends(got)) !== J(ends(c.kept)) || J(N.list()) !== J(got) : !same) bad.push([k, c.why, got]);
  });
  ok("local_numbers_review.json: of the reviewer\u2019s " + RV.cases.length + " cases 235 are kept as it said, and five as decided (the ends as JavaScript trims them; trimmed again after the cut)", RV.cases.length === 240 && bad.length === 0, bad.slice(0, 5));
  N.save([]);
} else ok("the reviewer\u2019s cases are there", false);
// The second reviewer, after the mends, with a model of its own: 409 lists. Five differed, all one cause (half a
// pair with no second half was counted together with the character after it, so 81 were kept and an emoji after
// it was cut in half); mended, and all 409 are kept as it said.
var RF2 = path.join(__dirname, "fixtures", "local_numbers_review2.json");
if (fs.existsSync(RF2)) {
  var RV2 = JSON.parse(fs.readFileSync(RF2, "utf8")), bad2 = [];
  RV2.cases.forEach(function (c, k) { N.save([]); var got = N.save(c.rows); if (J(got.rows) !== J(c.kept) || J(N.list()) !== J(c.kept) || J(N.save(got.rows).rows) !== J(c.kept)) bad2.push([k, c.why, got.rows]); });
  ok("local_numbers_review2.json: every one of the second reviewer\u2019s " + RV2.cases.length + " lists kept as it said, and kept the same when saved again", RV2.cases.length === 409 && bad2.length === 0, bad2.slice(0, 5));
  N.save([]);
} else ok("the second reviewer\u2019s cases are there", false);

// --- droppable (rule 11) ------------------------------------------------------------------------------------
var o2 = load(["LOCAL_NUMBERS"]), wsb = mountHealth(o2);
ok("without LOCAL_NUMBERS the Health tile opens as before: no card, no lesson, and the repair lessons still load", o2.errs.length === 0 && !/Your emergency numbers/.test(wsb.textContent) && !o2.L.localNumbers && !o2.L.mathLessons.get("sos_numbers") && !!o2.L.mathLessons.get("rep_safety"), o2.errs);
var o3 = load(["HEALTH"]);
ok("without HEALTH the lesson and the store are there", o3.errs.length === 0 && !!o3.L.mathLessons.get("sos_numbers") && o3.L.localNumbers.save([{ who: "a", number: "1" }]).ok === true, o3.errs);
ok("the module is plain ASCII", (function () { var a = JS.indexOf("// MODULE: LOCAL_NUMBERS - START"), b = JS.indexOf("// MODULE: LOCAL_NUMBERS - END", a); return a > 0 && b > a && !/[^\x00-\x7f]/.test(JS.slice(a, b)); })());

console.log(fails ? fails + " LOCAL NUMBERS FAILURES (" + passes + " passed)" : "ALL LOCAL NUMBERS TESTS PASS (" + passes + ")");
process.exit(fails ? 1 : 0);
