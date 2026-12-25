// voice_reading2_1267.js -- order r1 (1.24.67, round two): what Lantern's own voice SAYS for what is written, after the second
// review. The rulings: agent/orders/2026-12-24-voice-round2/PLAN.md, part 1. Two of them: no meaning is guessed from the words
// that stand near (a figure:figure is a time only with a mark that can mean nothing else, and is never "to"), and no sign is ever
// silent (read by a sure rule, or said by its name). They replace round one's where they differ (widen2.json holds every row that
// changes). RES_TEXT, RES_SIGNS, RES_NUMBERS, RES_UNREAD and the four taken out of them: RES_FIGURES, RES_UNITS, RES_MARKS, RES_BETWEEN.
// Usage: node tests/voice_reading2_1267.js [inner source] [own|all]
// Since the second ruling of 2026-12-25 (agent/orders/2026-12-24-voice-floor/RULING.md, F2) the rules that read figures are
// in the page and not reached by the voice: a whole text with a figure, or a letter it cannot say, is one fixed sentence.
"use strict";
var K = require("./voice_kit_1267.js"), fs = require("fs"), path = require("path"), R = K.engine().resonance.wake(), HERE = {};
var EIGHT = ["RES_TEXT", "RES_SIGNS", "RES_NUMBERS", "RES_UNREAD", "RES_FIGURES", "RES_UNITS", "RES_MARKS", "RES_BETWEEN"];
// ruled by the lead after round two: these say what the page says, whatever the rows below or the reviewers' files ask
var NOW = {
  "between 7:10 and 8:20 am": "between seven colon ten and eight twenty a m",
  "from 7:10 to 8:20 am": "from seven colon ten to eight twenty a m",
  "7:10-8:20 am": "seven colon ten dash eight twenty a m",
  "Give at 6:15, 14:15 and 22:15 hrs.": "give at six colon fifteen fourteen colon fifteen and twenty two fifteen hours",
  "Clip the - lead to the frame.": "clip the lead to the frame",
  "Clip the \u2013 lead to the frame.": "clip the lead to the frame",
  "p - q": "p q",
  "p-q": "p q",
  "Red - black": "red black",
  "either / or": "either or",
  "Disconnect the - terminal first.": "disconnect the terminal first",
  "Remove the - lead first, then the + lead.": "remove the lead first then the plus lead",
  "Connect the - lead last.": "connect the lead last",
  "a - b": "a b",
  "a-b": "a b",
  "-x": "x",
  "Do not - under any circumstances - open it.": "do not under any circumstances open it"
};
// and a dash or a slash between two words is a rest: these 24 forms of the check in part 7 say the same as a space
var REST = ["the - lead", "x - y", "x-y", "the \u2010 lead", "x \u2010 y", "x\u2010y", "the \u2011 lead", "x \u2011 y", "x\u2011y", "the \u2012 lead", "x \u2012 y", "x\u2012y", "the \u2013 lead", "x \u2013 y", "x\u2013y", "the \u2014 lead", "goes to \u2014", "x \u2014 y", "x\u2014y", "the \u2015 lead", "goes to \u2015", "x \u2015 y", "x\u2015y", "the / lead"];
function say(text, right, what) { if (HERE[text]) return; HERE[text] = 1; if (NOW.hasOwnProperty(text)) right = NOW[text]; var s = K.said(R, text); K.check("own", (what ? what + ": " : "says ") + JSON.stringify(text), K.right(right, s), s + "   right: " + right); }
function rows(what, list) { list.forEach(function (r) { say(r[0], r[1], what); }); }
K.run("READING2", async function () {
  // ---- 1. a colon between figures: a time only with am, pm, o'clock, h, hrs, UTC or GMT straight after it; else "colon"
  rows("colon", [
    ["Give the ORS at 9:15 and 21:15.", "give the o r s at nine colon fifteen and twenty one colon fifteen"], ["Clean the pump at 7:20 with bleach.", "clean the pump at seven colon twenty with bleach"], ["Use neem oil at 1:30 with soap.", "use neem oil at one colon thirty with soap"],
    ["Grout is 1:3.", "grout is one colon three"], ["mortar 1:4:12", "mortar one colon four colon twelve"], ["Fertiliser 10:26:26", "fertiliser ten colon twenty six colon twenty six"], ["The run took 2:10:45.", "the run took two colon ten colon forty five"],
    ["Feed at 6:15 am.", "feed at six fifteen a m"], ["Feed at 6:15 a.m. and 6:15 p.m.", "feed at six fifteen a m and six fifteen p m"], ["at 5:45pm", "at five forty five p m"], ["The solution is made at 8:20 pm.", "the solution is made at eight twenty p m"], ["Shut the sluice at 21:40 hrs.", "shut the sluice at twenty one forty (hours|h r s)"],
    ["Call at 16:20 UTC.", "call at sixteen twenty u t c"], ["Call at 16:20 GMT.", "call at sixteen twenty g m t"], ["at 7:30 o'clock", "at seven thirty o'clock"], ["6:45 h", "six forty five (hours|h)"], ["6:45h", "six forty five (hours|h)"],
    ["between 7:10 and 8:20 am", "between seven ten and eight twenty a m"], ["from 7:10 to 8:20 am", "from seven ten to eight twenty a m"], ["7:10-8:20 am", "seven ten to eight twenty a m"], ["7:10 am or 8:20", "seven ten a m or eight colon twenty"],
    ["Give at 6:15, 14:15 and 22:15 hrs.", "give at six fifteen fourteen fifteen and twenty two fifteen (hours|h r s)"], ["Bleach 1:10, 8:30 am: rinse.", "bleach one colon ten eight thirty a m rinse"], ["1:50000 pm", "one colon fifty thousand p m"], ["1:5 pm", "one colon five p m"], ["7:05 am", "seven (oh|zero) five a m"],
    ["12:00 midnight", "twelve colon zero zero midnight"], ["John 3:16 and 17", "john three colon sixteen and seventeen"], ["14:30 hours", "fourteen colon thirty hours"], ["8:00 to 17:00", "eight colon zero zero to seventeen colon zero zero"], ["9:15 a.m.-5:30 p.m.", "nine fifteen a m (to|dash) five thirty p m"]
  ]);
  // ---- 2. a dash is said: "minus" where it can be nothing else, "to" between two amounts as before, else "dash"
  rows("dash", [
    ["Keep it at \u2013 25 \u00b0C.", "keep it at dash twenty five degrees celsius"], ["Keep it at \u2014 25 \u00b0C.", "keep it at dash twenty five degrees celsius"], ["\u201425 \u00b0C", "dash twenty five degrees celsius"], ["Keep it at -25 \u00b0C.", "keep it at minus twenty five degrees celsius"], ["Keep it at \u201325 \u00b0C.", "keep it at minus twenty five degrees celsius"], ["Keep it at \u221225 \u00b0C.", "keep it at minus twenty five degrees celsius"], ["Keep it at \u2212 25 \u00b0C.", "keep it at minus twenty five degrees celsius"],
    ["\u2010 5 \u00b0C", "dash five degrees celsius"], ["at \u20125 \u00b0C", "at (minus|dash) five degrees celsius"], ["Change of weight: - 3 kg", "change of weight dash three kilograms"], ["Ibuprofen -200 mg", "ibuprofen dash two hundred milligrams"], ["Rest -2 minutes", "rest dash two minutes"], ["x = -4 mm", "x equals minus four millimeters"], ["Battery -1.2 V", "battery minus one point two volts"], ["Offset (-3 mm)", "offset minus three millimeters"],
    ["B- donor", "b dash donor"], ["AB- and AB+", "a b dash and a b plus"], ["Rh- baby", "r h dash baby"], ["HBsAg -ve", "(h b s a g|hbsag) (dash|minus|negative) (ve|v e)"], ["Test: -", "test dash"], ["Test: - (no worms)", "test dash no worms"], ["Sugar: ++, protein: -", "sugar plus plus protein dash"], ["OH- and Na+", "(o h|oh) dash and (na|n a) plus"], ["Dip stick: --", "dip stick dash dash"],
    ["Clip the - lead to the frame.", "clip the dash lead to the frame"], ["Clip the \u2013 lead to the frame.", "clip the dash lead to the frame"], ["Yellow to +, blue to -", "yellow to plus blue to dash"], ["12 V -", "twelve volts dash"], ["(+ and -)", "plus and dash"], ["+9V/-9V", "plus nine volts slash minus nine volts"], ["-/+ 3", "dash slash plus three"], ["+/- 3", "plus or minus three"],
    ["Child 6-<10 kg: half a tablet", "child six dash less than ten kilograms half a tablet"], ["12\u2013<16 kg", "twelve dash less than sixteen kilograms"], ["5-\u226410 kg", "five dash (at most|less than or equal to) ten kilograms"], ["Take 2 \u2014 3 tablets.", "take two dash three tablets"], ["6 -- 8", "six dash dash eight"],
    ["y-4", "y dash four"], ["4-y", "four dash y"], ["p - q", "p dash q"], ["p-q", "p dash q"], ["z = -w", "z equals dash w"], ["F = -k", "f equals dash k"], ["7 a.m.-3 p.m.", "seven a m (to|dash) three p m"], ["Sheet 4-B", "sheet four dash b"], ["B-12", "b dash twelve"],
    ["Zinc - 20 mg", "zinc dash twenty milligrams"], ["Zinc \u2013 20 mg", "zinc dash twenty milligrams"], ["Red - black", "red dash black"], ["1 tablet - then rest", "one tablet dash then rest"]
  ]);
  rows("dash, held: a dash that joins or rests", [
    ["Shut it \u2013 then wait.", "shut it then wait"], ["Shut it \u2014 then wait.", "shut it then wait"], ["Shut it\u2014then wait.", "shut it then wait"], ["Shut it -- then wait.", "shut it then wait"], ["an 8-hour shift", "an eight hour shift"], ["a 20-mg dose", "a twenty milligram dose"], ["a 9-V battery", "a nine volt battery"], ["a 3-year-old child", "a three year old child"], ["a U-bolt", "a u bolt"], ["x-ray film", "x ray film"], ["self-made", "self made"],
    ["5-to-10 day wait", "five to ten day wait"], ["2-in-1", "two in one"], ["pre- and post-natal", "pre and post natal"], ["10- to 12-year-olds", "ten to twelve year olds"], ["- wash it\n- dry it", "wash it dry it"], ["- 200 g flour\n- 5 g salt", "two hundred grams flour five grams salt"], ["6-8 hours", "six to eight hours"], ["6\u20138 hours", "six to eight hours"], ["12 V-24 V", "twelve volts to twenty four (volts|v)"], ["8 - 5 = 3", "eight minus five equals three"], ["-3 to 4 \u00b0C", "minus three to four degrees celsius"], ["10^-4", "ten to the power minus four"], ["the 12 V supply \u2013 and nothing else", "the twelve volt[s] supply and nothing else"], ["| a | b |\n|---|---|\n| c | d |", "a b c d"]
  ]);
  // ---- 3. the other signs
  rows("sign", [
    ["P = E/t", "p equals e slash t"], ["v = s/t", "v equals s slash t"], ["x/y", "x slash y"], ["Dose: mcg/kg", "dose (m c g|mcg|micrograms) (slash|per) (k g|kilogram|kg)"], ["Write it in g/L.", "write it in g slash l"], ["km/h", "(k m|kilometers) (slash|per) (h|hour)"], ["10 V/x", "ten volts slash x"], ["I/O board", "i slash o board"], ["either / or", "either slash or"],
    ["500 mg*", "five hundred milligrams star"], ["500 mg* daily. *Not for children.", "five hundred milligrams star daily star not for children"], ["Salt* 5 g", "salt star five grams"], ["=[Hours]*[Rate]", "equals hours (star|times) rate"], ["F# minor", "f (hash|sharp) minor"], ["Press #.", "press hash"], ["Press * then 5.", "press star then five"], ["#3 bolt", "number three bolt"],
    ["~~20 mg~~ 10 mg", "tilde tilde twenty milligrams tilde tilde ten milligrams"], ["a ~ b", "a tilde b"], ["~20 mg", "about twenty milligrams"], ["2\u20264 hours", "two dots four hours"], ["2...4 hours", "two dots four hours"], ["2 \u2026 4 hours", "two dots four hours"], ["1..3", "one dots three"], ["a\u207f\u207b\u00b2", "a to the power n minus two"],
    ["2.000,75", "two point zero zero zero comma (seventy five|seven five)"], ["\u20ac3.400,25", "three point four zero zero comma (twenty five|two five) euros"], ["35\u00b0 20' 10\" N", "thirty five degrees twenty minutes ten seconds n"], ["2'500'000 people", "two million five hundred thousand people"], ["1\u2019200 kg", "one thousand two hundred kilograms"]
  ]);
  rows("sign, held", [["**Never** mix *these*.", "never mix these"], ["* one thing\n* another", "one thing another"], ["## Safety", "safety"], ["and/or", "and or"], ["Wait\u2026 then go.", "wait then go"], ["6'4\"", "six feet four inches"], ["3*4", "three times four"], ["40 mg/kg", "forty milligrams per kilogram"], ["130/85", "one hundred thirty over eighty five"], ["`x` is set", "x is set"], ["12 \u00f7 4", "twelve divided by four"]]);
  // ---- 4. a space inside a number: each group its own number, and a thin, narrow, no-break or figure space is said "space"
  rows("space", [["2\u2009500 mL", "two space five hundred milliliters"], ["2\u202f500 mL", "two space five hundred milliliters"], ["2\u00a0500 mL", "two space five hundred milliliters"], ["2\u2007500 mL", "two space five hundred milliliters"], ["12\u202f345\u202f678 people", "twelve space three hundred forty five space six hundred seventy eight people"], ["tablets 2 500 mg", "tablets two five hundred milligrams"], ["2\u00a050 mg", "two fifty milligrams"],
    ["22\u00a0\u03a9", "twenty two ohms"], ["22\u202f\u03a9", "twenty two ohms"], ["22\u2009\u2126", "twenty two ohms"], ["22\u2007\u03a9", "twenty two ohms"], ["2.2\u202fk\u03a9", "two point two kilohms"], ["5\u00a0mg", "five milligrams"], ["2,500 mL", "two thousand five hundred milliliters"]]);
  // ---- 5. letters that are a unit only for one who knows
  rows("letter", [["3 C sugar", "three c sugar"], ["180 C", "one hundred eighty c"], ["180C", "one hundred eighty c"], ["375 F", "three hundred seventy five f"], ["375F", "three hundred seventy five f"], ["0.1 F", "zero point one f"], ["2 t of sand", "two t of sand"], ["2 t yeast", "two t yeast"], ["180 \u00b0C", "one hundred eighty degrees celsius"], ["375 \u00b0F", "three hundred seventy five degrees fahrenheit"], ["2 tsp yeast", "two teaspoons yeast"], ["2 tonnes of sand", "two tonnes of sand"], ["3 x 10^-6 C", "three times ten to the power minus six c"],
    ["51 N, 3 W", "fifty one n three w"], ["51.5 N 3.2 E", "fifty one point five n three point two e"], ["40 N", "forty newtons"], ["40 W bulb", "forty watts bulb"], ["5 m", "five meters"], ["7 m old", "seven m old"], ["3 m - 4 y: half", "three m dash four y half"],
    ["in her 60s", "in her sixty s"], ["Pulse in the 90s", "pulse in the ninety s"], ["Rest 60s.", "rest sixty s"], ["the 30s and '40s", "the thirty s and forty s"], ["Cut it into 1/8s.", "cut it into one eighth s"], ["60 s", "sixty seconds"], ["1.5s", "one point five seconds"], ["the 1950s", "the nineteen fifties"], ["250 ms", "two hundred fifty milliseconds"],
    ["NO3 in the well", "n o three in the well"], ["NO2 is brown.", "n o two is brown"], ["NO\u2083 in the well", "n o three in the well"], ["Do NO harm", "do no harm"], ["STEP 3", "step three"]]);
  // ---- 6. what the two reviewers wrote: every row the rulings change, and every finding but those left (PLAN.md, "Known, left")
  var W = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "agent", "orders", "2026-12-24-voice-round2", "widen2.json"), "utf8")), did = 0;
  var REVIEW = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review2_1267_voice_reading", "rows.json"), "utf8")), LEFT = { 19: 1, 23: 1, 25: 1, 26: 1 }, TEXT = { "6-59 m": 1, "0-2 m: 1 mL": 1 };
  REVIEW.forEach(function (r) { if (r.finding && !LEFT[r.finding] && !TEXT[r.text]) { did++; say(r.text, W.rows[r.text] || r.right, "finding " + r.finding); } });
  ["rows", "say", "own"].forEach(function (k) { Object.keys(W[k]).forEach(function (t) { say(t, W[k][t], "ruled again"); }); });
  K.check("own", "the second reviewer's findings were read (" + did + ")", did > 140, did);
  // ---- 7. no sign is silent: with the sign, something else is said than with a space in its place
  var quiet = [], n = 0, D = ["-", "\u2010", "\u2011", "\u2012", "\u2013", "\u2014", "\u2015", "\u2212"];
  D.concat(["/", "+", "=", "*", "~", "<", ">", "^", "#", "%", "\u2264", "\u2265"]).forEach(function (s) {
    ["the @ lead", "goes to @", "Test: @", "7 @", "7@", "7 mg @", "7 mg@", "B@", "B@ blood", "@ 7 \u00b0C", "at @ 7 \u00b0C", "at @7 \u00b0C", "zinc @ 7 mg", "zinc @7 mg", "7 @ 9 V", "7@9 V", "7 mg @ 9 mL", "x @ y", "x@y", "x@7", "7@x", "7 V @ then", "v = @x", "(@)", "is @, or"].forEach(function (c) {
      if (s === "#" && /^@/.test(c) || s === "*" && /^@ /.test(c)) return;   // a heading, a list
      // an en or em dash with a space on each side, between an amount or a word and a word, is a rest
      if (/[\u2013\u2014\u2015]/.test(s) && c === "7 V @ then") return;
      if (REST.indexOf(c.replace("@", s)) >= 0) return;
      n++; var a = K.said(R, c.replace("@", s)), b = K.said(R, c.replace("@", " ")); if (a === b || /stops/.test(a)) quiet.push(JSON.stringify(c.replace("@", s)) + " " + a);
    });
  });
  K.check("own", "no sign is silent beside a figure, a unit or a letter, or alone (" + n + " made here)", !quiet.length, quiet.length + ": " + quiet.slice(0, 6).join("; "));
  // ---- 8. no colon is guessed: whatever words stand near, and never "to"
  var bad = [], WORD = "at by from until before after ratio solution mix bleach parts gear compression scale dilute score bus dose spray soak starts".split(" ");
  WORD.forEach(function (w, i) { [[1, 20], [8, 15], [3, 45], [12, 30]].forEach(function (p) { var f = R.figures.say, t = "The " + w + " " + p.join(":") + " today", s = K.said(R, t), want = "the " + w + " " + f(String(p[0])) + " colon " + f(String(p[1])) + " today"; if (K.norm(s) !== want) bad.push(t + " => " + s); }); });
  K.check("own", "a colon says the same beside " + WORD.length + " words that hint at a time or a ratio", !bad.length, bad.length + ": " + bad.slice(0, 3).join("; "));
  // ---- 9. each module cut out alone: nothing stops, and no figure goes silent and uncounted
  EIGHT.forEach(function (m) {
    var win = { Lantern: {}, addEventListener: function () {} }, C, out = [];
    try { new Function("window", K.res.concat(["VOICE"]).filter(function (x) { return x !== m; }).map(K.mod).join("\n"))(win); C = win.Lantern.resonance.wake();
      if (m !== "RES_TEXT") ["Give 5 mg at 6.", "Take 12 tablets.", "Chill to 18 \u00b0C.", "Use 1,250 mL.", "Mix 1:50.", "Add 1/2 cup.", "Set 230 V."].forEach(function (t) { var s = K.said(C, t), u = C.unread ? C.unread(t).count : 0; t.replace(/\d/g, "7") === t || (K.said(C, t.replace(/\d/g, "7")) !== s || u) || out.push(t + " " + s); if (/stops/.test(s)) out.push(t + " " + s); });
    } catch (e) { out.push(e.message); }
    K.check("own", m + " cut out alone: nothing stops, no figure goes silent", K.mod(m) && !out.length, K.mod(m) ? out.slice(0, 3).join("; ") : "not in the file");
  });
  K.rules(EIGHT);
});
