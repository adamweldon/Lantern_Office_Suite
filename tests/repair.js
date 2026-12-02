// repair.js -- the Repair tile after its audit (content lane, 2026-12-02).
//  - the tile: three groups, eleven topics, each a lesson that is loaded (a
//    topic whose lesson module is dropped is not shown, rule 11); the
//    fault-finder's seven steps as two makers' tables give them (no spark
//    test with the plug out, the low-oil cut-out, no compression by hand);
//  - the lessons: the figures a person will act on are the ones read on the
//    sources' pages (a change to one must be a decision, not a slip), and
//    what the audit found wrong or unsafe is gone;
//  - a figure that is one country's advice says so where it is given;
//  - the fault-finder is a lesson too, made from the tile's own steps, so
//    Chat and the AI can read it;
//  - Chat: a repair how-to gets the lesson that answers, a list with the
//    heading that says what it is a list of; the reviewer's questions
//    replayed, each miss kept with its reason; questions of other tiles
//    that the drafts pulled toward Repair are given no repair lesson.
"use strict";
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var fs = require("fs"), path = require("path");
var inner = fs.readFileSync(process.argv[2] || path.join(__dirname, "..", "src", "lantern.inner.html"), "utf8");
var JS = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
function load(strip) {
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
  w.eval(js);
  return { w: w, L: w.Lantern, d: w.document, errs: errs };
}
var fails = 0, passes = 0;
function ok(name, cond, info) { if (cond) passes++; else { fails++; console.log("FAIL", name, info === undefined ? "" : JSON.stringify(info).slice(0, 900)); } }
function plain(html) { return String(html).replace(/<[^>]*>/g, " ").replace(/&deg;/g, " deg ").replace(/&amp;/g, "&").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " "); }
function all(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
function mount(o) { var ws = o.d.createElement("div"); o.d.body.appendChild(ws); o.L.apps.repair.mount(ws); return ws; }
function fixture(name) { return JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", name), "utf8")); }

var o = load(), L = o.L, d = o.d, ML = L.mathLessons, S = L.suite;
function lesson(k) { var g = ML.get(k); return g ? plain(g.html) : ""; }
var KEYS = ML.list().map(function (l) { return l.key; }).filter(function (k) { return /^rep_/.test(k); });
ok("boot clean", o.errs.length === 0, o.errs);

// --- the tile ---------------------------------------------------------------------------------
var ws = mount(o);
var heads = all(ws, "h2").map(function (h) { return h.textContent; });
ok("the tile: three groups of topics, then the fault-finder", heads.join("|") === "Start here|Bicycle|Engines|Fault-finder: the engine won't start", heads);
var topics = all(ws, "button.tile");
ok("eleven topics; with the fault-finder's lesson that is every repair lesson", topics.length === 11 && KEYS.length === 12 && KEYS.indexOf("rep_nostart") >= 0, [topics.length, KEYS]);
ok("...safety is in the first group, and the tile says to read it first", topics.slice(0, 3).map(function (b) { return b.textContent; }).join("|") === "The repair mindset|A basic toolkit|Fuel, oil & safety" &&
  /Read 'Fuel, oil & safety' before you work on an engine/.test(ws.textContent), topics.slice(0, 3).map(function (b) { return b.textContent; }));
var opened = 0;
topics.forEach(function (b) {
  var before = d.body.textContent.length;
  b.click();
  if (d.body.textContent.length > before + 250) opened++;
  var x = d.createEvent("Event"); x.initEvent("keydown", true, true); x.key = "Escape"; d.dispatchEvent(x);
  all(d, ".lesson-overlay").forEach(function (n) { n.parentNode.removeChild(n); });
});
ok("every topic opens its lesson", opened === 11, opened);
var steps = all(ws, "button[aria-expanded]");
ok("the fault-finder: seven steps, closed", steps.length === 7 && steps.every(function (b) { return b.getAttribute("aria-expanded") === "false" && b.nextSibling.style.display === "none"; }), steps.length);
steps[3].click();
ok("...a step opens and says so, and closes again", steps[3].getAttribute("aria-expanded") === "true" && steps[3].nextSibling.style.display === "block" && /Check:/.test(steps[3].nextSibling.textContent) && /What to do:/.test(steps[3].nextSibling.textContent) &&
  (steps[3].click(), steps[3].getAttribute("aria-expanded") === "false" && steps[3].nextSibling.style.display === "none"));
ok("...in the makers' order: fuel, controls, oil, spark plug, flooding, air, then a workshop", steps.map(function (b) { return b.textContent; }).join("|") ===
  "1. Is there fuel, and is it fresh?|2. Are the controls set for starting?|3. Is there enough oil?|4. Is the spark plug sound?|5. Is the plug wet with petrol?|6. Is air getting in?|7. Still dead?", steps.map(function (b) { return b.textContent; }));
var LT = L.repairLadder.map(function (s) { return s.join(" "); }).join(" ");
ok("...no spark test with the plug out (the maker forbids it), no gap as one figure, no compression test by hand, and the low-oil cut-out is there",
  /Do not crank the engine with the plug out to look for a spark/.test(LT) && !/hold its metal body|insulated pliers|bright blue spark|paper-thin/.test(LT) && /figure in your engine.s manual: it differs between engines/.test(LT) && /as a suggested guideline, here are two makers. spark plug gap figures: Briggs & Stratton, 0\.76 mm \(0\.030 inch\) for most of its engines and 0\.51 mm \(0\.020 inch\) for some; Honda GX240 to GX390, 0\.7 to 0\.8 mm/.test(LT) &&
  !/Crank slowly by hand/.test(LT) && /low-oil cut-out that will not let them start/.test(LT) && /Top up with the right oil to the upper mark, and no higher/.test(LT), LT.slice(0, 300));
ok("...a flooded engine: the plug dried and put back, choke off, throttle to fast (it said to crank with the plug out)", /Dry the plug and put it back\. Choke off \(OPEN or RUN\), throttle to fast/.test(LT) && !/plug out, crank a few times/.test(LT));
ok("...stale fuel goes into a fuel container, outdoors, engine cool", /into a proper fuel container: outdoors, engine cool, no flame near/.test(LT));

// --- the lessons: the figures read on the sources' pages ----------------------------------------------
var PINS = [
  ["rep_mindset", /pull the lead \(the thick cable\) off the spark plug and keep it away from the plug/, "plug lead off"], ["rep_mindset", /take the negative cable off the battery as well/, "negative wire"],
  ["rep_mindset", /Never get under a load that is held up only by a jack/, "never under a jack"], ["rep_mindset", /once the load is up, block it up at once on something solid/, "block it up"],
  ["rep_mindset", /Keep loose clothing and jewellery away from anything that turns/, "loose clothing"],
  ["rep_tools", /the left pedal , and the bottom-bracket cup on the chain side, have left-hand threads and loosen clockwise/, "left-hand threads"], ["rep_tools", /On some French and Italian frames that cup has an ordinary thread: if it will not move one way, do not force it/, "not every frame"],
  ["rep_tools", /A spanner whose jaws have spread will slip: do not use it/, "sprung spanner"],
  ["rep_check", /Squeeze each hand lever hard: it must not reach the handlebar/, "lever"], ["rep_check", /try to rock them from side to side: nothing should move/, "cranks"],
  ["rep_check", /one or two finger-widths above the eyebrow/, "helmet position"], ["rep_check", /no more than one or two fingers fit under it/, "chin strap"], ["rep_check", /A helmet that has been in a crash is replaced/, "after a crash"],
  ["rep_flat", /Never use a screwdriver or a knife/, "no screwdriver"], ["rep_flat", /Pump the tube up to about twice its width/, "twice its width"], ["rep_flat", /feel carefully with your fingers/, "feel carefully"],
  ["rep_flat", /until it is no longer shiny/, "no longer shiny"], ["rep_flat", /Let the glue dry\. This takes several minutes/, "several minutes"], ["rep_flat", /for more than a minute\. Leave the clear film on top of the patch/, "over a minute; the film stays"],
  ["rep_flat", /printed or moulded on its side wall/, "pressure on the side wall"], ["rep_flat", /A pinch leaves two small holes side by side/, "pinch: two holes"], ["rep_flat", /no tube may show under the edge of the tyre/, "tube not trapped"],
  ["rep_drivetrain", /one small drop of oil on each link pin/, "a drop a pin"], ["rep_drivetrain", /Wipe off all the oil you can with a clean, dry rag/, "wipe the excess"],
  ["rep_drivetrain", /Count 24 more pins, not counting the one at zero\. On a new chain that pin is exactly at 12 inches \(304\.8 mm\)/, "24 pins, 12 inches"],
  ["rep_drivetrain", /more than about 1\.5 mm \(1\/16 inch\) past that, fit a new chain now/, "1/16 inch"], ["rep_drivetrain", /about 3 mm \(1\/8 inch\) past, it was left too long/, "1/8 inch"],
  ["rep_drivetrain", /it takes a small chain tool/, "a chain tool"], ["rep_drivetrain", /it must stay held in the far outer plate, never pushed right out/, "the pin stays in the plate"], ["rep_drivetrain", /A pin pushed back is much weaker than before/, "weaker"],
  ["rep_drivetrain", /keep off the largest sprocket and the largest chainring, and fit a new chain at home/, "a repair to get home on"],
  ["rep_drivetrain", /will not climb to a larger sprocket \(an easier gear\): turn the adjuster anticlockwise/, "anticlockwise to climb"], ["rep_drivetrain", /will not drop to a smaller sprocket \(a harder gear\): turn the adjuster clockwise/, "clockwise to drop"],
  ["rep_drivetrain", /H at the smallest sprocket, L at the largest/, "H and L"], ["rep_drivetrain", /the chain can go past the largest sprocket and into the spokes/, "into the spokes"],
  ["rep_brakes", /at least a finger's width must be left \(the US road safety agency's guide says an inch, 25 mm\)/, "an inch at the lever, and whose"], ["rep_brakes", /not to be ridden until the brake is tightened/, "not ridden"],
  ["rep_brakes", /Set too high, it rubs the tyre and soon destroys it\. Set too low, it can slip under the rim into the spokes and lock the wheel/, "too high, too low"],
  ["rep_brakes", /about 6 mm \(a quarter of an inch\) of rubber is left, and before they wear a groove in the rim/, "a quarter inch"], ["rep_brakes", /Wet rims brake less well - much less if the rims are steel/, "wet rims"],
  ["rep_engine", /about an eighth or a ninth of its volume/, "compression"], ["rep_engine", /about 3,600 times a minute, so it does all four strokes thirty times a second/, "thirty a second"],
  ["rep_engine", /50 \(or 40\) parts of petrol to 1 part of two-stroke oil\. Use the figure for your own engine/, "50 and 40 to 1"], ["rep_engine", /20 ml of oil for every 1000 ml\. For 40 to 1 it is 25 ml/, "20 and 25 ml (derived)"],
  ["rep_engine", /A four-stroke is the other way round: never put oil in its petrol/, "no oil in a four-stroke's petrol"],
  ["rep_maintain", /this is the schedule one maker \(Briggs & Stratton\) gives for its small engines/, "whose schedule"], ["rep_maintain", /after the first 5 hours of a new engine: change the oil/, "5 hours"],
  ["rep_maintain", /every 8 hours of running, or every day it is used: check the oil level/, "8 hours"], ["rep_maintain", /every 25 hours, or once a year: clean the air filter - more often in dust/, "25 hours"], ["rep_maintain", /every 50 hours, or once a year: change the oil/, "50 hours"],
  ["rep_maintain", /Stop the engine and stand it level/, "stopped and level"], ["rep_maintain", /Do not overfill/, "not overfilled"], ["rep_maintain", /Dip it in clean engine oil, then squeeze out all the oil you can/, "foam filter"],
  ["rep_maintain", /Never brush it/, "paper filter"], ["rep_maintain", /Petrol can begin to go stale in as little as 30 days/, "30 days"],
  ["rep_maintain", /White or blue smoke: the engine is burning oil/, "white or blue"], ["rep_maintain", /Black smoke: a dirty air filter, stale fuel, too much oil, or a flooded carburettor/, "black"],
  ["rep_safety", /one maker's manual says at least 2 minutes/, "2 minutes, and whose"], ["rep_safety", /Never in a food or drink bottle, and never in glass/, "containers"], ["rep_safety", /Stand the can on the ground to fill it, never inside a vehicle/, "on the ground"],
  ["rep_safety", /Never suck petrol through a hose by mouth/, "never by mouth"], ["rep_safety", /On the skin, or splashed in the eyes: flush with plenty of water for at least 15 minutes/, "skin and eyes 15 minutes"], ["rep_safety", /do NOT make the person vomit \(throw up\) \. Get medical help at once/, "no vomiting"],
  ["rep_safety", /not even with the doors and windows open/, "doors open"], ["rep_safety", /headache, dizziness, weakness, feeling sick or vomiting, sleepiness, confusion/, "the signs"], ["rep_safety", /everybody out into fresh air at once, then call for emergency help/, "out, then help"],
  ["rep_safety", /The US Environmental Protection Agency says the used oil from one oil change can spoil as much fresh water as 50 people use in a year/, "EPA, and whose"], ["rep_safety", /long contact with used engine oil gave mice skin cancer/, "ATSDR"],
  ["rep_generator", /In the United States, the health and product-safety agencies \(CDC, CPSC\) say: at least 20 feet \(about 6 metres\) from the house, and that far from any window, door or vent/, "20 feet, and whose, where it is given"],
  ["rep_generator", /not on a porch or under a carport - not even with doors and windows open, or a fan running/, "never indoors"], ["rep_generator", /about a metre \(3 to 4 feet\) of clear space on every side and above it/, "clear space"],
  ["rep_generator", /Test it every month/, "alarm monthly"], ["rep_generator", /Never plug a generator into a wall socket/, "no backfeed"], ["rep_generator", /only through a transfer switch that a qualified electrician has fitted/, "transfer switch"],
  ["rep_generator", /Each lead must be rated for more watts than everything plugged into it together/, "leads"], ["rep_generator", /Stop it and let it cool first/, "cool before fuel"],
  ["rep_generator", /The 20 feet is the United States agencies' advice, used here as the cautious measure: US CDC, Carbon Monoxide Poisoning Basics, and US CPSC/, "the source at the end"]
];
var missed = PINS.filter(function (p) { return !p[1].test(lesson(p[0])); }).map(function (p) { return p[0] + ": " + p[2]; });
ok("the " + PINS.length + " figures and cautions read on the sources' pages are in the lessons, word for word", missed.length === 0, missed);
var allText = KEYS.map(lesson).join(" ") + " " + ws.textContent + " " + plain(JSON.stringify(L.guide.get("repair"))) + " " + JSON.stringify(L.cardDecks.filter(function (c) { return c.title === "Repair Essentials"; }));
var GONE = [/wood preservation|rust-proofing tools/, /fifty times a second/, /white steam|water where it shouldn/i, /1:25/, /knot tied in the tube/, /3\S5 minutes/, /halves your stopping/, /ten times the frame/,
  /a finger's width from the bar/, /just sleepiness then death/, /hold its metal body|insulated pliers/, /Crank slowly by hand/, /three worn spoons/, /~0\.7 mm/];
var back = GONE.filter(function (g) { return g.test(allText); }).map(String);
ok("what the audit found wrong, unsafe or on no page is gone from the tile, the lessons, the guide and the cards", back.length === 0, back);
// Adam, 2026-12-02: "It should state MedlinePlus states give water or milk with the citation dated at the bottom";
// the gap figures "as a suggested guideline"; the numbers of countries in a lesson of their own, a person's own on the Health tile.
ok("water or milk is said as MedlinePlus\u2019s statement, with its condition, cited and dated where it is given (and under the lesson), and beside it that the NHS says to give nothing",
  /MedlinePlus \(the United States National Library of Medicine, Gasoline poisoning, reviewed 14 October 2025\) states: give the person water or milk at once, unless a poison centre or a health worker tells you otherwise; do NOT give water or milk to a person who is unconscious\. The UK NHS \(Poisoning, reviewed 12 June 2025\) says of every poisoning to give nothing to eat or drink: the lesson Poisoning sets the published advice side by side/.test(lesson("rep_safety")) &&
  (allText.match(/water or milk/g) || []).length === 2 && /MedlinePlus \(United States National Library of Medicine\), Gasoline poisoning, Home Care, review date 14 October 2025, read on 2 December 2026/.test(ML.get("rep_safety").sources), ML.get("rep_safety").sources);
ok("no country\u2019s telephone number in a repair lesson: they point to the lesson that has them, and the generator and the ladder name their sources", !/\b911\b|1-800|\b999\b/.test(allText) && /the lesson Emergency telephone numbers has some countries. numbers, and the Health tile keeps your own/.test(lesson("rep_safety")) &&
  /fact sheet 3286/.test(ML.get("rep_generator").sources) && /0\.030 and 0\.020 inch/.test(ML.get("rep_nostart").sources));
ok("every lesson with a list has a heading over it (a list reaches the AI with its heading)", KEYS.every(function (k) {
  var h = ML.get(k).html, re = /<[ou]l>/g, m, good = true;
  while ((m = re.exec(h))) if (!/<\/h3>(<p>((?!<\/p>)[\s\S])*<\/p>)?$/.test(h.slice(0, m.index))) good = false;
  return good;
}) && KEYS.filter(function (k) { return /<h3>/.test(ML.get(k).html); }).length === 11, KEYS.filter(function (k) { return /<h3>/.test(ML.get(k).html); }));

// Adam, 2026-12-02, of Health's Poisoning lesson, which said nothing of a drink: "recheck against its sources". They
// differ (the NHS: nothing to eat or drink; US Poison Control: a little water or milk for what burns; MedlinePlus:
// water or milk for petrol and kerosene), so each is given with whose it is and its date, where it is given.
var HP = lesson("health_poison");
ok("Health\u2019s Poisoning lesson sets the published advice on a drink side by side, each cited and dated, and still says not to make them vomit",
  /Giving a drink: the published advice differs, so each is given here with whose it is\. The UK NHS \(Poisoning, reviewed 12 June 2025\): do not give the person anything to eat or drink\./.test(HP) &&
  /US Poison Control \(First Aid for Poisonings, read on 2 December 2026\): a small amount of water or milk at once, only if what was swallowed burns, irritates or is caustic, and only if the person is awake, not having a fit and able to swallow\./.test(HP) &&
  /MedlinePlus, the US National Library of Medicine \(Gasoline poisoning and Kerosene poisoning, reviewed 14 October 2025\): water or milk at once for petrol and for kerosene, never to a person who is unconscious\./.test(HP) &&
  /No page read says to give a drink after pills, a plant or a pesticide\. If you can reach a poison centre or a health worker, do what they say\./.test(HP) && /do not make them vomit/.test(HP), HP.slice(0, 900));
ok("...and it reaches the AI whole with the kerosene question", (function () { var t = passage("My friend swallowed kerosene", "health_poison"); return /Giving a drink:/.test(t) && /do not make them vomit/.test(t) && /Kerosene poisoning, reviewed 14 October 2025/.test(t); })(), passage("My friend swallowed kerosene", "health_poison").slice(0, 300));

// --- the fault-finder as a lesson -----------------------------------------------------------------------
var NS = lesson("rep_nostart");
ok("rep_nostart: the tile's own seven steps, each said once and in order", L.repairLadder.length === 7 && (function () { var at = -1; return L.repairLadder.every(function (s) { var i = NS.indexOf(plain(s[0]) + " " + plain(s[1])); var good = i > at && NS.indexOf(plain(s[2])) > i; at = i; return good; }); })(), NS.slice(0, 300));

// --- the guide and the cards ------------------------------------------------------------------------------
var G = L.guide.get("repair"), GT = G ? plain(JSON.stringify(G)) : "";
ok("the guide: the three groups, safety first, where it comes from", /Start here: the repair mindset, a toolkit, and fuel, oil and safety/.test(GT) && /Read Fuel, oil & safety before you work on an engine/.test(GT) && /Chat can read the same ladder/.test(GT) &&
  /A figure that is one country's advice says so/.test(GT), GT.slice(0, 300));
var deck = L.cardDecks.filter(function (c) { return c.title === "Repair Essentials"; });
ok("the cards: one deck of fourteen, the smoke card as the maker says it", deck.length === 1 && deck[0].cards.length === 14 && deck[0].cards.some(function (c) { return /White or blue = burning oil/.test(c[1]); }), deck.length && deck[0].cards.length);

// --- the words people ask with, and what Chat finds ---------------------------------------------------------
function keys(q) { return S.passages(q, q, { detail: true, max: 3, strong: true }).map(function (p) { return p.key; }); }
function passage(q, k) { var p = S.passages(q, q, { detail: true, max: 3, strong: true }).filter(function (x) { return x.key === k; })[0]; return p ? p.text : ""; }
ok("every repair lesson has its words", KEYS.every(function (k) { return ML.about(k).length > 10; }), KEYS.map(function (k) { return k + ":" + ML.about(k).length; }));
var TWENTY = [
  ["How do I fix a flat bicycle tyre?", "rep_flat"], ["How do I patch an inner tube?", "rep_flat"], ["How do I oil a bicycle chain?", "rep_drivetrain"], ["How do I know when my bicycle chain is worn out?", "rep_drivetrain"],
  ["My bicycle chain broke on the road. How do I join it?", "rep_drivetrain"], ["How do I adjust the brakes on a bicycle?", "rep_brakes"], ["How do I replace a bicycle brake cable?", "rep_brakes"],
  ["What should I check on a bicycle before a ride?", "rep_check"], ["How do I fit a bicycle helmet?", "rep_check"], ["Which way does a bicycle pedal unscrew?", "rep_tools"],
  ["How does a four-stroke engine work?", "rep_engine"], ["How much oil do I mix with petrol for a two-stroke engine?", "rep_engine"], ["How often should I change the oil in my lawnmower?", "rep_maintain"],
  ["How do I clean the air filter of a small engine?", "rep_maintain"], ["Why is my engine blowing white smoke?", "rep_maintain"], ["My generator will not start. What do I check?", "rep_nostart"],
  ["How do I start a flooded engine?", "rep_nostart"], ["How far from the house should a generator be?", "rep_generator"], ["Can I plug my generator into a wall socket?", "rep_generator"],
  ["How do I store petrol safely?", "rep_safety"]
];
// Two are kept as they are (not mended by knowing the question): a generator that will not start is given
// Running a generator safely first and the ladder second (the title has the word), and the pedal's thread is
// not given at all (the toolkit's title has none of its words; "pedal" is in five lessons).
var SECOND = { "My generator will not start. What do I check?": 1 }, ABSENT = { "Which way does a bicycle pedal unscrew?": 1 };
var notFirst = TWENTY.filter(function (t) { var k = keys(t[0]); return ABSENT[t[0]] ? k.indexOf(t[1]) >= 0 : SECOND[t[0]] ? k.indexOf(t[1]) !== 1 : k[0] !== t[1]; }).map(function (t) { return t[0] + " -> " + keys(t[0]).join(); });
ok("twenty questions a person would ask: eighteen are given the lesson that answers first, one second, one not (each as kept)", notFirst.length === 0, notFirst);
ok("my child drank some petrol: the lesson that says not to make them vomit is given, with that line and MedlinePlus\u2019s statement whole", keys("my child drank some petrol what do I do").indexOf("rep_safety") >= 0 && /do NOT make the person vomit/.test(passage("my child drank some petrol what do I do", "rep_safety")) &&
  /MedlinePlus [^\n]* states: give the person water or milk at once[^\n]*unconscious/.test(passage("my child drank some petrol what do I do", "rep_safety")),
  [keys("my child drank some petrol what do I do"), passage("my child drank some petrol what do I do", "rep_safety").slice(0, 400)]);
// A guard that is not this tile's own: questions of other tiles (the catalog's labelled set, the bench, the
// reviewer's "none") that the drafts of these lessons pulled toward Repair -- by "choke" in the words (someone
// choking), by "straight" (the goat's milk lost Milk and eggs), by "a quarter to half a turn" (half of three
// quarters), by "bad fuel" and "put it back" (a mole on my back), by a million gallons and four million litres
// (unit sums), by "fill the tank" (how long to fill a tank), by "low-oil switch" and "pump" (a float switch).
var NOT_REPAIR = ["what do I do if someone is choking", "half of three quarters", "there is a mole on my back that has changed colour, is that bad", "how long to fill a 2000 litre tank at 25 litres a minute",
  "float switch should turn the pump on when the tank is low", "the petrol pump price is 1.85 a litre, what do 40 litres cost", "Convert 5 US gallons to litres.", "I feel dizzy when I stand up fast",
  "why is it cold in winter when the sun is still up there", "what is HELLO in morse code", "How do I keep flies off food at the market?", "3 feet 6 inches in cm", "Lantern, 12 inches to cm"];
var pulled = NOT_REPAIR.filter(function (q) { return keys(q).some(function (k) { return /^rep_/.test(k); }); });
ok("thirteen questions of other tiles that the drafts pulled toward Repair are given no repair lesson", pulled.length === 0, pulled.map(function (q) { return q + " -> " + keys(q).join(); }));
ok("...choking is still given the emergency lesson first, and the goat’s milk Milk and eggs", keys("what do I do if someone is choking")[0] === "health_emergency" &&
  keys("Is it safe to drink milk straight from our goat, and how do I make it safe?").indexOf("food_milk") >= 0, [keys("what do I do if someone is choking"), keys("Is it safe to drink milk straight from our goat, and how do I make it safe?")]);
ok("a list reaches the AI under the heading that says what it is a list of: where to put a generator (all five, with the distance and whose it is), the nine steps of a patch, the chain's wear",
  (function () { var t = passage("How far from the house should a generator be?", "rep_generator"); return /Where to put a generator:\n• Outdoors only/.test(t) && (t.split("Where to put a generator:\n")[1] || "").split("\n").filter(function (x) { return x.charAt(0) === "•"; }).length >= 5 && /In the United States, the health and product-safety agencies \(CDC, CPSC\) say: at least 20 feet/.test(t); })() &&
  (function () { var t = passage("How do I patch an inner tube?", "rep_flat"); return /To mend a punctured inner tube:\n/.test(t) && (t.match(/•/g) || []).length >= 9 && /several minutes/.test(t); })() &&
  /Telling when a chain is worn out:\n[^\n]*\n[^\n]*24 more pins[^\n]*\n[^\n]*1\/16 inch[^\n]*\n[^\n]*1\/8 inch/.test(passage("How do I know when my bicycle chain is worn out?", "rep_drivetrain")),
  [passage("How far from the house should a generator be?", "rep_generator").slice(0, 500), passage("How do I know when my bicycle chain is worn out?", "rep_drivetrain").slice(0, 500)]);
ok("the ladder comes whole when an engine will not start: all seven steps", (function () { var t = passage("My generator will not start. What do I check?", "rep_nostart"); return (t.match(/•/g) || []).length === 7 && /low-oil cut-out/.test(t) && /Do not crank the engine with the plug out/.test(t); })(),
  passage("My generator will not start. What do I check?", "rep_nostart").slice(0, 600));
// The reviewer's questions, replayed (written by an agent that had seen the lessons and not the search). What is
// second or not given is kept as it is in tests/fixtures/repair_kept.json: a change to any of it must be a
// decision. Not mended by knowing the question: the names people use (mower, bike, tire, genset) went into the
// lessons; the rest is the search's (a question said as a story has too few of a lesson's words by weight).
var KEPT = fixture("repair_kept.json"), Q = fixture("repair_review_questions.json"), first = 0, given = 0, moved = [];
Q.answers.forEach(function (a) {
  var k = keys(a.q), okk = [a.want].concat(a.also || []), at = -1;
  k.forEach(function (x, i) { if (at < 0 && okk.indexOf(x) >= 0) at = i; });
  var was = KEPT.second.indexOf(a.q) >= 0 ? "second" : KEPT.absent.indexOf(a.q) >= 0 ? "absent" : "first", now = at === 0 ? "first" : at > 0 ? "second" : "absent";
  if (now === "first") first++; if (now !== "absent") given++;
  if (now !== was) moved.push(a.q + ": " + was + " -> " + now + " (" + k.join() + ")");
});
ok("repair_review_questions.json: of the reviewer’s " + Q.answers.length + " questions " + first + " are given the lesson that answers first and " + given + " are given it; each as it is kept", Q.answers.length === 72 && moved.length === 0 && first >= 43, moved);
var stray = Q.none.filter(function (n) { return keys(n.q).some(function (k) { return /^rep_/.test(k); }); }).map(function (n) { return n.q; }).sort();
ok("...of its " + Q.none.length + " questions no repair lesson answers, those given one are the ones kept (the search’s, said in the lane’s list)", Q.none.length === 40 && JSON.stringify(stray) === JSON.stringify(KEPT.stray.slice().sort()), stray);

// --- droppable (rule 11) ------------------------------------------------------------------------------------
var o2 = load(["REPAIR_LESSONS"]), ws2 = mount(o2);
ok("without REPAIR_LESSONS the tile still opens: only the topics whose lessons are there, the ladder as it is", o2.errs.length === 0 && all(ws2, "button.tile").length === 4 && all(ws2, "button[aria-expanded]").length === 7 &&
  all(ws2, "h2").map(function (h) { return h.textContent; }).join("|") === "Start here|Engines|Fault-finder: the engine won't start", [o2.errs, all(ws2, "button.tile").length, all(ws2, "h2").map(function (h) { return h.textContent; })]);
var o3 = load(["REPAIR_LESSONS_ENGINE"]), ws3 = mount(o3);
ok("without REPAIR_LESSONS_ENGINE: the bicycle and the first group, no engine topic that would open nothing", o3.errs.length === 0 && all(ws3, "button.tile").length === 7 && !o3.L.mathLessons.get("rep_nostart") && all(ws3, "button[aria-expanded]").length === 7, [o3.errs, all(ws3, "button.tile").length]);
var o4 = load(["REPAIR"]);
ok("without REPAIR the lessons load, and there is no ladder lesson made of nothing", o4.errs.length === 0 && !!o4.L.mathLessons.get("rep_generator") && !o4.L.mathLessons.get("rep_nostart") && !o4.L.apps.repair, o4.errs);
var o5 = load(["REPAIR_EXTRAS"]);
ok("without REPAIR_EXTRAS nothing else minds", o5.errs.length === 0 && !!o5.L.apps.repair && mount(o5).querySelectorAll("button.tile").length === 11, o5.errs);
ok("the modules are plain ASCII (escapes are written, never the character)", ["REPAIR", "REPAIR_LESSONS", "REPAIR_LESSONS_ENGINE", "REPAIR_EXTRAS"].every(function (n) {
  var a = JS.indexOf("// MODULE: " + n + " - START"), b = JS.indexOf("// MODULE: " + n + " - END", a); return a > 0 && b > a && !/[^\x00-\x7f]/.test(JS.slice(a, b));
}));

console.log(fails ? fails + " REPAIR FAILURES (" + passes + " passed)" : "ALL REPAIR TESTS PASS (" + passes + ")");
process.exit(fails ? 1 : 0);
