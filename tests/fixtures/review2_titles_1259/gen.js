// gen.js -- a title list with the SHAPE of English Wikipedia, made from a seed (review 2 of the title lookup,
// 2026-12-16). Nothing here is copied from Wikipedia: the vocabulary is common English words, common given names and
// surnames, country names, and made-up place names from syllables; the families and their proportions follow what
// English Wikipedia is known to hold (about 40% of entries redirects; "List of ..." the biggest family; years, seasons,
// people, disambiguation "X (y)"; other casings, accent-less and hyphen-for-dash redirects).
//
//   var G = require("./gen.js");
//   var w = G.make(seed, articles);   // -> { entries: [{ path, title, to (path of the target, redirects only) }], special: [...] }
//
// Paths are the title with spaces as "_" (as mwoffliner writes them); a DISPLAYTITLE article ("iPhone") has the path
// with a capital first letter and its own title, and a redirect at the lower-case path with the SAME title text.
"use strict";

function rng(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

var NOUNS = ("water fire earth air stone iron copper silver gold lead tin zinc salt sugar bread milk cheese butter wine beer " +
  "tea coffee rice wheat corn barley oat potato tomato onion garlic apple orange lemon grape olive bean pea nut seed root " +
  "leaf tree forest river lake sea ocean island mountain hill valley desert plain swamp glacier volcano cave cliff beach " +
  "bridge road canal railway tunnel harbour castle church cathedral temple mosque palace tower wall gate house farm mill " +
  "school college university library museum theatre hospital prison market bank court parliament senate army navy " +
  "battle war treaty revolution empire kingdom republic county district province state city town village parish " +
  "horse cow sheep goat pig dog cat wolf fox bear deer rabbit mouse rat bat eagle hawk owl crow swan duck goose hen " +
  "salmon trout cod shark whale dolphin seal frog snake lizard turtle bee ant wasp fly moth spider worm snail " +
  "heart lung liver kidney brain blood bone skin muscle nerve tooth eye ear nose hand foot " +
  "fever cough malaria cholera scurvy measles smallpox tetanus rabies typhoid influenza diabetes cancer asthma " +
  "insulin penicillin aspirin vaccine antibiotic soap bleach vinegar charcoal lime clay sand glass paper ink " +
  "wheel lever pulley screw wedge pump engine motor boiler turbine generator battery magnet wire lamp candle " +
  "clock compass telescope microscope camera radio telephone telegraph computer printer loom plough sickle " +
  "music song dance poetry novel drama painting sculpture pottery weaving knitting cooking baking brewing " +
  "physics chemistry biology geology astronomy mathematics algebra geometry calculus statistics logic ethics " +
  "energy force mass weight speed light sound heat pressure density voltage current resistance power work " +
  "sun moon star planet comet galaxy nebula atom molecule electron proton neutron photon cell gene protein").split(" ");
var ADJ = ("red green blue black white golden great little new old upper lower north south east west central " +
  "royal national international federal ancient modern early late first second third").split(" ");
var GIVEN = ("John James William George Charles Thomas Henry Robert Richard Edward Joseph David Michael Peter Paul " +
  "Mary Elizabeth Anne Margaret Sarah Jane Catherine Alice Emma Laura Maria Anna Helen Rose Ruth " +
  "Francis Arthur Albert Frederick Louis Walter Harry Jack Samuel Daniel Benjamin Hugh Patrick Andrew").split(" ");
var SUR = ("Smith Jones Williams Taylor Brown Davies Evans Wilson Thomas Johnson Roberts Robinson Thompson Wright " +
  "Walker White Edwards Hughes Green Hall Lewis Harris Clarke Patel Jackson Wood Turner Martin Cooper Hill Ward " +
  "Morris Moore Clark Lee King Baker Harrison Morgan Allen James Scott Phillips Watson Davis Parker Price Bennett " +
  "Young Griffiths Mitchell Kelly Cook Carter Richardson Bailey Collins Bell Shaw Murphy Miller Cox Richards Khan " +
  "Marshall Anderson Simpson Ellis Adams Singh Begum Wilkinson Foster Chapman Powell Webb Rogers Gray Mason Ali " +
  "Hunt Hussain Campbell Matthews Owen Palmer Holmes Mills Barnes Knight Lloyd Butler Russell Barker Fisher Stevens " +
  "Jenkins Murray Dixon Harvey Graham Pearson Ahmed Fletcher Walsh Kaur Gibson Howard Andrews Stewart Elliott " +
  "Reynolds Saunders Payne Fox Ford Pearce Day Brooks West Lawrence Cole Atkinson Bradley Spencer Gill Dawson Ball " +
  "Burton O’Brien O'Neill McDonald McKenzie MacLeod van Dyke DeVito LeBlanc Müller Schäfer Nuñez García " +
  "López Dvořák Wałęsa Öztürk André Brontë").split(" ").map(function (s) { return s.replace(/ /g, " "); });
var COUNTRY = ("Kenya Ghana Nigeria Egypt Morocco Ethiopia France Germany Spain Italy Portugal Poland Sweden Norway " +
  "Finland Denmark Ireland Scotland Wales England Canada Mexico Brazil Argentina Chile Peru Colombia India China " +
  "Japan Korea Vietnam Thailand Indonesia Australia Russia Ukraine Turkey Iran Iraq Greece Hungary Austria " +
  "Switzerland Belgium Netherlands Romania Bulgaria Serbia Croatia Iceland Cuba Jamaica Haiti Nepal Bhutan").split(" ");
var US_STATES = ("Alabama Alaska Arizona Arkansas California Colorado Connecticut Delaware Florida Georgia Hawaii Idaho " +
  "Illinois Indiana Iowa Kansas Kentucky Louisiana Maine Maryland Massachusetts Michigan Minnesota Mississippi " +
  "Missouri Montana Nebraska Nevada Ohio Oklahoma Oregon Pennsylvania Tennessee Texas Utah Vermont Virginia " +
  "Washington Wisconsin Wyoming").split(" ");
var SYL = "ka ri ve lo ma na ta be ro dun mor wick ham ton ley ford by stead bury field mouth al en or is el ar va zo qu ph ch th sh".split(" ");
var KINDS = ["film", "band", "album", "song", "novel", "river", "village", "ship", "surname", "given name", "horse", "play",
  "TV series", "video game", "magazine", "newspaper", "company", "mythology", "physics", "chemistry", "biology", "unit"];
var SPORTS = ["F.C.", "A.F.C.", "United F.C.", "City F.C.", "Rovers F.C.", "Athletic F.C.", "RFC", "Cricket Club"];

// special titles every list holds: the hard cases (lower case by convention, acronyms next to words, accents,
// punctuation, dashes, apostrophes, one- and two-letter titles, non-Latin scripts, long titles, symbols)
var SPECIAL = [
  // [article title, [redirect titles...]]
  ["iPhone", ["IPhone", "I phone", "IPHONE"]], ["eBay", ["EBay", "Ebay", "EBAY"]], ["pH", ["PH (chemistry)", "Ph value"]],
  ["k-means clustering", ["K-means clustering", "K-means", "k-means", "K means"]], ["iOS", ["IOS (Apple)", "Ios"]],
  ["World Health Organization", ["WHO (organization)", "World health organization", "World Health Organisation"]],
  ["WHO", []], ["Who", []], ["The Who", ["Who (band)", "The who", "THE WHO"]], ["Who?", []], ["Who's Who", ["Whos Who", "Who’s Who"]],
  ["IT", ["It (pronoun)"]], ["It", []], ["It (novel)", ["IT (novel)"]], ["Information technology", ["Information Technology", "IT (computing)"]],
  ["US", []], ["Us", []], ["United States", ["U.S.", "USA", "U.S.A.", "United States of America", "The United States", "united states"]],
  ["AT&T", ["At&t", "AT&amp;T", "AT and T", "ATT"]], ["H&M", ["H & M", "H and M"]],
  ["McDonald's", ["McDonalds", "Mcdonald's", "MCDONALD'S", "McDonald’s"]], ["Côte d'Ivoire", ["Cote d'Ivoire", "Ivory Coast", "Côte d’Ivoire", "Côte D'Ivoire"]],
  ["Zürich", ["Zurich", "Zuerich", "Zürich (city)"]], ["São Paulo", ["Sao Paulo", "São paulo", "SAO PAULO"]],
  ["Michelson–Morley experiment", ["Michelson-Morley experiment", "Michelson morley experiment", "Michelson—Morley experiment"]],
  ["Hyphen-minus", ["Hyphen minus"]], ["En dash", ["En-dash", "–"]], ["Washington, D.C.", ["Washington DC", "Washington, D.C", "Washington D.C.", "Washington, DC"]],
  ["A", ["A (letter)"]], ["B", []], ["Ab", []], ["AB", []], ["Ox", ["OX"]], ["Pi", ["PI", "π", "Π"]], ["I", ["I (letter)"]],
  ["1", ["One (number)"]], ["42 (number)", ["Forty-two"]], ["1984 (novel)", ["Nineteen Eighty-Four (novel)"]], ["Nineteen Eighty-Four", ["1984 book"]],
  ["Straße", ["Strasse", "STRASSE"]], ["Ångström", ["Angstrom", "Ångström", "Ångström (unit)"]], ["Kelvin", ["Kelvin", "KELVIN"]],
  ["Ohm", ["Ω", "Ohm (unit)", "OHM"]], ["Σίσυφος", ["ΣΙΣΥΦΟΣ"]], ["Москва", ["МОСКВА"]], ["東京", []], ["İzmir", ["Izmir"]],
  ["Dvořák", ["Dvorak", "DVOŘÁK"]], ["Đorđe", ["Djordje", "Dorde"]], ["Ǆemal", ["Džemal", "Dzemal"]], ["𐐀𐐨", ["𐐨𐐨"]],
  ["Łódź", ["Lodz", "Łodz"]], ["Øresund", ["Oresund", "ØRESUND"]], ["Œuvre", ["Oeuvre"]], ["Æsir", ["Aesir"]],
  ["C++", ["C plus plus"]], ["C#", ["C Sharp (programming language)"]], [".NET", ["Dot net", ".net"]], ["!Kung", ["Kung people"]], ["#hashtag", []],
  ["van Gogh", ["Van Gogh", "Vincent van Gogh"]], ["de Gaulle", ["De Gaulle"]], ["Ponte Vecchio", ["Ponte vecchio"]],
  ["St. Louis", ["St Louis", "Saint Louis", "St. louis", "ST. LOUIS"]], ["St. Paul's Cathedral", ["St Paul's Cathedral", "Saint Paul's Cathedral", "St. Paul’s Cathedral"]],
  ["Mount Everest", ["Mt. Everest", "Mount everest", "Everest", "Mt Everest", "MOUNT EVEREST"]],
  ["Water", ["WATER", "H2O"]], ["Water (disambiguation)", []], ["Water (Kelvara song)", []], ["Water polo", ["Water Polo", "Waterpolo"]],
  ["History", ["HISTORY"]], ["History of the world", ["World history", "History of the World"]], ["Malaria", ["MALARIA", "Malarial fever"]],
  ["Scurvy", []], ["Insulin", ["INS (gene)"]], ["Ohm's law", ["Ohms law", "Ohm’s law", "Ohm's Law", "OHM'S LAW"]],
  ["Trailing period.", []], ["Trailing period", []], ["Lone spaced  title", []],
  ["Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch", ["Llanfair PG", "Llanfairpwll"]],
  ["List of the most extraordinarily long titled articles which an encyclopedia could hold, kept here so that a reader of titles must cope with two hundred bytes and more in one title of one entry", []],
  ["Ὀδυσσεύς", ["Odysseus", "ὈΔΥΣΣΕΎΣ"]], ["ᾼ test", []], ["ﬀ ligature", ["Ff ligature"]],
];

function make(seed, articles) {
  var R = rng(seed);
  function pick(a) { return a[Math.floor(R() * a.length)]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function place() { var n = 2 + Math.floor(R() * 2), s = ""; for (var i = 0; i < n; i++) s += pick(SYL); return cap(s); }
  var places = [], i;
  for (i = 0; i < 4000; i++) places.push(place());
  var PL = places.concat(COUNTRY, US_STATES);
  var out = [], seenPath = {}, arts = [];
  function path(t) { return t.replace(/ /g, "_"); }
  function addArt(t, p) {
    p = p || path(t);
    if (seenPath[p] || !t || /^\s|\s$/.test(t)) return null;
    seenPath[p] = 1; var e = { path: p, title: t }; out.push(e); arts.push(e); return e;
  }
  function addRed(t, target) {
    var p = path(t);
    if (seenPath[p] || !t || !target) return null;
    seenPath[p] = 1; var e = { path: p, title: t, to: target.path }; out.push(e); return e;
  }
  SPECIAL.forEach(function (s) { var a = addArt(s[0], s[0] === "iPhone" || s[0] === "eBay" || s[0] === "pH" || s[0] === "iOS" ? cap(s[0]).replace(/ /g, "_") : null); if (a) s[1].forEach(function (r) { addRed(r, a); }); });
  // DISPLAYTITLE: the lower-case path is a redirect with the same title text as the article
  ["iPhone", "eBay", "pH", "iOS"].forEach(function (t) { var a = arts.filter(function (x) { return x.title === t; })[0]; if (a) addRed(t, a) || (function () { seenPath[t + "_"] = 1; out.push({ path: t.replace(/ /g, "_") + "_(lower)", title: t, to: a.path }); })(); });

  var families = [
    // [weight, maker]
    [20, function () { return "List of " + pick(["rivers", "lakes", "mountains", "people", "villages", "churches", "castles", "railway stations", "bridges", "schools", "songs", "films", "museums", "birds", "mammals", "members of the House of Representatives", "members of the Senate", "mayors", "governors", "ministers"]) + " " + pick(["of", "in", "from"]) + " " + pick(PL) + (R() < 0.35 ? " from district " + (1 + Math.floor(R() * 40)) : R() < 0.2 ? " (" + (1800 + Math.floor(R() * 225)) + "–" + (1800 + Math.floor(R() * 225)) + ")" : ""); }],
    [3, function () { return "List of " + pick(PL) + " " + pick(["episodes", "characters", "albums", "records", "awards and nominations", "football clubs"]); }],
    [4, function () { return "History of " + pick(R() < 0.5 ? PL : NOUNS.concat(NOUNS.map(function (n) { return "the " + n; }))); }],
    [3, function () { return "United States " + pick(["Senate election in", "House of Representatives elections in", "Census in", "Army in", "Navy ship"]) + " " + pick(US_STATES) + ", " + (1790 + 2 * Math.floor(R() * 117)); }],
    [5, function () { return (1700 + Math.floor(R() * 326)) + " in " + pick(PL.concat(["science", "music", "film", "literature", "sports", "rail transport", "aviation"])); }],
    [5, function () { var y = 1880 + Math.floor(R() * 145); return y + "–" + ("0" + ((y + 1) % 100)).slice(-2) + " " + pick(PL) + " " + pick(SPORTS) + " season"; }],
    [8, function () { return "John " + pick(SUR) + (R() < 0.5 ? " (" + pick(["footballer", "politician", "actor", "bishop", "cricketer", "painter", "born " + (1800 + Math.floor(R() * 200))]) + ")" : R() < 0.3 ? " " + pick(SUR) : ""); }],
    [14, function () { return pick(GIVEN) + " " + (R() < 0.3 ? pick(GIVEN) + " " : "") + pick(SUR) + (R() < 0.3 ? " (" + pick(["footballer", "politician", "actor", "singer", "writer", "priest"]) + ")" : ""); }],
    [2, function () { return pick(["St.", "St", "Saint"]) + " " + pick(GIVEN) + pick(["'s Church, ", "'s Cathedral, ", "’s School, ", " Island, ", " Parish, "]) + pick(PL); }],
    [5, function () { return "The " + cap(pick(ADJ)) + " " + cap(pick(NOUNS)) + (R() < 0.5 ? " (" + pick(KINDS) + ")" : R() < 0.3 ? " of " + pick(PL) : ""); }],
    [8, function () { return cap(pick(R() < 0.5 ? NOUNS : PL)) + " (" + pick(KINDS.concat(["disambiguation"])) + ")"; }],
    [3, function () { return "Mount " + pick(PL.concat(GIVEN)) + (R() < 0.3 ? " (" + pick(PL) + ")" : ""); }],
    [3, function () { return cap(pick(NOUNS)) + " " + pick(NOUNS) + (R() < 0.3 ? " " + pick(NOUNS) : ""); }],
    [2, function () { return "Water " + pick(NOUNS) + (R() < 0.3 ? " in " + pick(PL) : ""); }],
    [5, function () { return pick(PL) + (R() < 0.5 ? ", " + pick(PL) : " " + pick(["River", "Lake", "Castle", "Railway Station", "railway station", "Bridge", "High School", "Airport", "District", "County"])); }],
    [4, function () { return cap(pick(ADJ)) + " " + pick(NOUNS) + (R() < 0.4 ? " of " + pick(PL) : ""); }],
    [2, function () { var a = "", n = 2 + Math.floor(R() * 3); for (var k = 0; k < n; k++) a += String.fromCharCode(65 + Math.floor(R() * 26)); return a + (R() < 0.3 ? " (" + pick(["company", "band", "gene", "airport code", "organization"]) + ")" : ""); }],
    [2, function () { return cap(pick(NOUNS)) + "-" + pick(NOUNS) + (R() < 0.5 ? " " + pick(NOUNS) : ""); }],
    [2, function () { return pick(["Café", "Crème", "Façade", "Naïve", "École", "Émile", "Renée", "José", "Björk", "Søren"]) + " " + pick(PL); }],
  ];
  var total = 0; families.forEach(function (f) { total += f[0]; });
  var tries = 0;
  while (arts.length < articles && tries < articles * 4) {
    tries++;
    var r = R() * total, f = 0;
    while (r >= families[f][0]) { r -= families[f][0]; f++; }
    addArt(families[f][1]());
  }
  // redirects (~40% of all entries: about 0.67 a article), each of a kind real ones have
  function deacc(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/–|—/g, "-").replace(/’/g, "'"); }
  var n0 = arts.length;
  for (i = 0; i < n0; i++) {
    var a = arts[i], t = a.title, q = R();
    if (q < 0.18) addRed(t.charAt(0) + t.slice(1).toLowerCase(), a);                      // "List of rivers of kelvara"
    else if (q < 0.30) addRed(t.replace(/\b([a-z])/g, function (m) { return m.toUpperCase(); }), a);   // "History Of The Water"
    else if (q < 0.38) addRed(deacc(t), a);
    else if (q < 0.44) addRed(t.toLowerCase(), a);                                          // full lower case
    else if (q < 0.48) addRed(t.toUpperCase(), a);
    else if (q < 0.55) addRed(t.replace(/ \([^)]*\)$/, ""), a);                            // "X" for "X (film)"
    else if (q < 0.60) addRed(/^The /.test(t) ? t.slice(4) : "The " + t, a);
    else if (q < 0.64) addRed(t.replace(/^St\. /, "St ").replace(/'/g, "’"), a);
    if (R() < 0.08) addRed(cap(t.split(" ").reverse().join(" ")), a);
    if (R() < 0.25) addRed(R() < 0.5 ? t.toLowerCase() : t.charAt(0) + t.slice(1).toLowerCase(), a);                      // "Smith, John"-ish
  }
  return { entries: out, special: SPECIAL };
}

module.exports = { make: make, rng: rng, SPECIAL: SPECIAL, NOUNS: NOUNS, COUNTRY: COUNTRY, GIVEN: GIVEN, SUR: SUR };
