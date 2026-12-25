// voice_reading_1267.js -- order v1 (1.24.67): what Lantern's own voice SAYS for what is written. RES_TEXT, RES_SIGNS,
// RES_NUMBERS, RES_UNREAD. The rulings are in agent/orders/2026-12-23-voice/PLAN.md, part 1: nothing that carries meaning is
// dropped or changed in silence; where the text does not settle it, the neutral word is said; what cannot be said is counted.
// Every row the engine's reviewer graded S (somebody would act on it) is here, read as the lead ruled.
// Usage: node tests/voice_reading_1267.js [inner source] [own|all]
// Since the second ruling of 2026-12-25 (agent/orders/2026-12-24-voice-floor/RULING.md, F2) the rules that read figures are
// in the page and not reached by the voice: a whole text with a figure, or a letter it cannot say, is one fixed sentence.
"use strict";
var K = require("./voice_kit_1267.js"), L = K.engine(), R = L.resonance.wake();
function say(text, right, part) { var s = K.said(R, text); K.check(part || "own", "says " + JSON.stringify(text), K.right(right, s), s + "   right: " + right); }
function U(t) { try { return R.unread(t) || {}; } catch (e) { return { threw: e.message }; }  }
K.run("READING", async function () {
  // ---- 1. the reviewer's SAFETY rows; RULED: those the lead's rulings read otherwise than the reviewer wrote
  var RULED = {
    "1/2 - 1 tablet": "(one|a) half dash one tablet", "5 - 10 minutes": "five dash ten minutes", "every 4 - 6 hours": "every four dash six hours", "1 - 2 tablets": "one dash two tablets",
    "30 \u00b0C - 40 \u00b0C": "thirty degrees celsius dash forty degrees celsius",
    "Never left out for more than 2 hours - 1 hour when it is hotter than 32 \u00b0C.": "never left out for more than two hours dash one hour when it is hotter than thirty two degrees celsius",
    "1:10": "one colon ten", "1:50": "one colon fifty", "is 1:25": "is one colon twenty five",
    "\u2191 dose": "up arrow dose", "\u2193 dose": "down arrow dose"
  }, did = 0;
  K.fixture("engine", "say.json").forEach(function (r) {
    if (r.grade !== "S" || r.finding === "25" || did[r.text]) return;
    did++; say(r.text, RULED[r.text] || r.right);
  });
  K.check("own", "every S row was read (" + did + ")", did > 85, did);
  // ---- 2. inputs of the sub-lead's own
  [ // fractions
    ["Take 2 \u00bd tablets twice a day.", "take two and (a|one) half tablets twice a day"], ["3\u00bd L of water", "three and (a|one) half liters of water"], ["\u00bc to \u00bd cup", "(a|one) quarter to (a|one) half cup"], ["\u00bc\u2013\u00bd tsp", "(a|one) quarter to (a|one) half (teaspoon|teaspoons)"],
    ["1/2-3/4 cup", "(a|one) half to three quarters cup"], ["Cut it 1-1/2 inches long.", "cut it one and (a|one) half inches long"], ["0.5-1.5 mg", "zero point five to one point five milligrams"], ["\u215c inch", "three (eighths|over eight) [of an] inch"],
    // micro, milli and mega, ohm: by the letter's case
    ["20 \u00b5g/kg", "twenty micrograms per kilogram"], ["2.5 \u03bcg per dose", "two point five micrograms per dose"], ["10 ug", "ten micrograms"], ["1 \u00b5g", "one microgram"], ["200 mW", "two hundred milliwatts"], ["2 MW", "two megawatts"], ["3 m\u03a9", "three milliohms"], ["3 M\u03a9", "three megohms"], ["10 k\u2126", "ten (kilohms|kiloohms)"], ["10 mV", "ten millivolts"],
    ["10 MV", "ten (megavolts|m v)"], ["5 mw", "five (milliwatts|m w)"], ["22 \u00b5F", "twenty two microfarads"], ["250 mcg", "two hundred fifty micrograms"], ["1 tsp of salt", "one teaspoon of salt"], ["2 tbsp sugar", "two tablespoons sugar"],
    // per
    ["10 mg/5 mL", "ten milligrams (per|in) five milliliters"], ["3 puffs/day", "three puffs (per|a) day"], ["1 tablet/12 h", "one tablet per twelve hours"], ["15 mg/kg/dose", "fifteen milligrams per kilogram per dose"], ["200 mg/8 h", "two hundred milligrams per eight hours"],
    // not equal, at most
    ["2 \u2260 3", "two (is not equal to|does not equal|not equal to) three"], ["x <= 5 mg", "x (at most|less than or equal to|is at most) five milligrams"], ["\u22645 mg", "(at most|less than or equal to) five milligrams"],
    // minus
    ["Chill to \u201320 \u00b0C.", "chill to minus twenty degrees celsius"], ["8\u22123 = 5", "eight minus three equals five"], ["10 - 3 = 7", "ten minus three equals seven"], ["Keep it <\u221220 \u00b0C", "keep it less than minus twenty degrees celsius"],
    // a dash between two amounts, and after a word
    ["10 - 15 mL/kg", "ten dash fifteen milliliters per kilogram"], ["8 - 3", "eight dash three"], ["20 mg-40 mg", "twenty milligrams to forty milligrams"], ["100\u201350 mg", "one hundred dash fifty milligrams"], ["Salt - 6 g", "salt dash six grams"], ["Water - 1 litre", "water dash one litre"], ["Temperature - 5 \u00b0C", "temperature dash five degrees celsius"],
    // a colon between two numbers
    ["Dilute it 1:50.", "dilute it one colon fifty"], ["Bleach solution 1:10", "bleach solution one colon ten"], ["at 1:50", "at one colon fifty"], ["1:50 pm", "one fifty p m"], ["from 9:40 to 10:15", "from nine colon forty to ten colon fifteen"], ["scale 1:50000", "scale one colon fifty thousand"], ["A 3:1 reduction.", "a three colon one reduction"],
    ["10:15 divides by 5 to give 2:3.", "ten colon fifteen divides by five to give two colon three"], ["Mixing fuel 1 part oil to 25 parts petrol is 1:25.", "mixing fuel one part oil to twenty five parts petrol is one colon twenty five"], ["07:30", "zero seven colon thirty"], ["Dose at 14:30.", "dose at fourteen colon thirty"],
    // powers
    ["2 \u00d7 10\u2075", "two times ten to the (power [of ]|)(five|fifth)"], ["10\u207b\u2079 m", "ten to the (power [of ]|)minus nine meters"], ["5e-4", "(five e minus four|five times ten to the [power ]minus four)"], ["10^-6", "ten to the (power [of ]|)minus six"],
    // the help page's own example (order v8 keeps these words)
    ["Set it to 25\u00b0C for 1/2 h, then add 3 kg.", "set it to twenty five degrees celsius for one half hour then add three kilograms"],
    // per cent
    ["0.05 % bleach", "zero point zero five percent bleach"], ["5 % to 10 %", "five percent to ten percent"],
    // a number with a unit is never read as a year
    ["a dose of 1250 mg", "a dose of one thousand two hundred fifty milligrams"], ["up to 2050 ml", "up to two thousand fifty milliliters"], ["in 1984", "in nineteen eighty four"],
    // marks with a name
    ["\u274c Use petrol", "cross mark use petrol"], ["\u2714 Boil it", "check mark boil it"], ["\u2718 Wrong", "cross mark wrong"], ["\u2b06 dose", "up arrow dose"], ["\ud83d\udeab Drink it", "prohibited drink it"], ["\u26a0 Danger", "warning danger"], ["\u2620 Bleach", "skull and crossbones bleach"], ["to \u221e", "to infinity"],
    // square brackets
    ["Boil it for one minute [WHO].", "boil it for one minute (w h o|who)"], ["Set pin [A0] high.", "set pin a zero high"], ["Open the valve [see figure 3] slowly.", "open the valve see figure three slowly"], ["They was [sic] late.", "they was sic late"], ["The value a[i] is the first.", "the value a i is the first"], ["Press [B2] now.", "press b two now"], ["Press [K] to stop.", "press k to stop"], ["Tie [AH] here.", "tie a h here"], ["[[draft]] Do not use.", "draft do not use"],
    ["See [the guide](https://who.int/a) now.", "see the guide now"], ["[an open bracket", "an open bracket"],
    // letters of the Latin family, digits of other scripts, one Greek letter
    ["c\u0153ur", "coeur"], ["\u00d8re", "ore"], ["\u03b1 particles", "alpha particles"], ["\u0665 mg", "five milligrams"], ["Don\u02bct drink", "don't drink"], ["Do not\u00a0drink", "do not drink"]
  ].forEach(function (r) { say(r[0], r[1]); });
  // ---- 3. held: right today, and in the way of a careless mend
  [["-5 \u00b0C", "minus five degrees celsius"], ["5\u201310 minutes", "five to ten minutes"], ["every 4-6 hours", "every four to six hours"], ["-20 to -10", "minus twenty to minus ten"], ["a 10-day course", "a ten day course"], ["5 mg/kg", "five milligrams per kilogram"], ["12:05 pm", "twelve oh five p m"], ["2 x 4", "two by four"], ["50/50", "fifty over fifty"], ["120/80", "one hundred twenty over eighty"], ["5 a day", "five a day"], ["do NOT mix", "do not mix"], ["\u22485", "about five"], ["Paracetamol \u2013 500 mg", "paracetamol dash five hundred milligrams"], ["4.7 k\u03a9", "four point seven kilohms"], ["x \u2192 y", "x to y"], ["$5.50", "five dollars and fifty cents"], ["twenty-five", "twenty five"], ["5 MG", "five milligrams"], ["100 C", "one hundred c"], ["\u00b112 V", "plus or minus twelve volts"], ["See [1]", "see one"]].forEach(function (r) { say(r[0], r[1]); });
  // ---- 4. brackets that ARE sounds: every item a sound, digits on vowels only, and a stress digit in it; or [= ...], said to be sounds
  function ph(t) { try { return R.readText(t).filter(function (x) { return x.word; }).map(function (x) { return x.p; }).join(" "); } catch (e) { return "(stops) " + e.message; } }
  K.check("own", "[HH AH0 L OW1] is still sounds", ph("[HH AH0 L OW1]") === "HH AH L OW", ph("[HH AH0 L OW1]"));
  K.check("own", "[ER1] is a sound", ph("[ER1]") === "ER", ph("[ER1]"));
  K.check("own", "[K] is the letter, said by its name", / K EY /.test(ph("Press [K] to stop.")), ph("Press [K] to stop."));
  K.check("own", "[=SH] is a sound said to be one", ph("[=SH]") === "SH", ph("[=SH]"));
  K.check("own", "[=WHO] is no sound: its letters or word are read, nothing stops", !/stops/.test(ph("[=WHO]")) && ph("[=WHO]").length > 0, ph("[=WHO]"));
  // ---- 5. what could not be read is counted: R.unread(text) -> {count, first, say, all}
  [["The sign says \u041e\u043f\u0430\u0441\u043d\u043e here.", 1, false, "\u041e\u043f\u0430\u0441\u043d\u043e", "the sign says here"], ["\u041d\u0435 \u043f\u0438\u0442\u044c 5 \u043c\u0433", 3, true, "\u041d\u0435", ""], ["\u4e0d\u8981\u559d", 1, true, "\u4e0d\u8981\u559d", ""], ["\u0644\u0627 \u062a\u0634\u0631\u0628", 2, true, "\u0644\u0627", ""], ["\u0928 \u092a\u093f\u090f\u0902", 2, true, "\u0928", ""]].forEach(function (r) {
    var u = U(r[0]); K.check("own", "not passed over: " + r[0], u.count === r[1] && u.all === r[2] && u.first === r[3], u);
    K.check("own", "  what is said of it: " + r[0], K.said(R, r[0]) === r[4], K.said(R, r[0]));
  });
  K.check("own", "the sentence for one", U("The sign says \u041e\u043f\u0430\u0441\u043d\u043e here.").say === "1 word or sign could not be read aloud: \u201c\u041e\u043f\u0430\u0441\u043d\u043e\u201d.", U("The sign says \u041e\u043f\u0430\u0441\u043d\u043e here.").say);
  K.check("own", "the sentence for more", U("\u0644\u0627 \u062a\u0634\u0631\u0628").say === "2 words or signs could not be read aloud (the first: \u201c\u0644\u0627\u201d).", U("\u0644\u0627 \u062a\u0634\u0631\u0628").say);
  K.check("own", "a picture with no name is counted", U("\ud83e\udea3 Fill it").count === 1, U("\ud83e\udea3 Fill it"));
  ["Boil it for 1 minute.", "El ni\u00f1o no debe tomar agua.", "25 \u00b0C \u00b1 2, 4.7 k\u03a9, 5 \u00b5g, \u00bd cup, 10\u2076", "\u274c Drink this \u2191", "\u266a la la \u266a", "\u2014 \u2026 \u2022 \u201cquoted\u201d", "\u03b1 particles", "1\n00:00:01,000 --> 00:00:03,000\nHello.", "", null].forEach(function (t) { var u = U(t); K.check("own", "nothing left out of " + JSON.stringify(t), u.count === 0 && u.say === "" && u.all === false, u); });
  // ---- 6. nothing of Lantern's own stops the reading: every string of the source that is a sentence
  var stop = [], n = 0, seen = {};
  K.src.replace(/"((?:[^"\\\n]|\\.){25,400})"/g, function (m, t) {
    if (!/[a-z]{3,} [a-z]{2,} [a-z]{2,}/.test(t) || /[{};]|function|=>/.test(t) || seen[t]) return m; seen[t] = 1;
    var s; try { s = JSON.parse("\"" + t.replace(/\\x([0-9a-f]{2})/gi, "\\u00$1").replace(/\\'/g, "'") + "\"").replace(/<[^>]*>/g, " "); } catch (e) { return m; }
    if (!/\[/.test(s)) return m;   // the brackets are what stopped it: 156 of 7,984
    n++; if (/^\(stops\)/.test(K.said(R, s))) stop.push(s.slice(0, 60)); return m;
  });
  K.check("own", "Lantern's own sentences with a bracket in them (" + n + ") are all read", n > 60 && !stop.length, stop.length + " stop: " + stop.slice(0, 3).join(" / "));
  // ---- 7. with others' work
  L.voice.fix("3M", "TH R IY1 AA1 M"); K.check("all", "a correction to 3M is used in a sentence", /TH R IY AA M/.test(ph("Use 3M tape.")), ph("Use 3M tape."));
  L.voice.fix("caf\u00e9", "K AE0 F EY1"); K.check("all", "a correction to caf\u00e9 is used in a sentence", ph("caf\u00e9") === "K AE F EY", ph("caf\u00e9"));
  K.rules(["RES_TEXT", "RES_SIGNS", "RES_NUMBERS", "RES_UNREAD"]);
});
