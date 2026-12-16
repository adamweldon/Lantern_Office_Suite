// make_cases.js -- writes cases.json beside it (review 2 of the title lookup, 2026-12-16): the 300 questions of the
// reviewer's own (each with the article a person would expect), and the long suggest terms. Run once; the replay
// (tests/review2_titles_1259.js) reads cases.json and makes the title list again from gen.js with the same seed.
//   node tests/fixtures/review2_titles_1259/make_cases.js
"use strict";
var fs = require("fs"), path = require("path"), G = require("./gen.js");
var SEED = 1259, ARTICLES = 300000, w = G.make(SEED, ARTICLES), R = G.rng(5);
var arts = w.entries.filter(function (e) { return !e.to; });
function pick(l) { return l[Math.floor(R() * l.length)]; }
var T = [
  ["single word", /^(Malaria|Scurvy|Insulin|Water|History|Kelvin|Ohm|Pi)$/, function (t) { return "What is " + t.toLowerCase() + "?"; }],
  ["water X", /^Water [a-z]+$/, function (t) { return "What is " + t.toLowerCase() + " used for?"; }],
  ["mount X", /^Mount [A-Z][a-z]+$/, function (t) { return "How high is " + t + "?"; }],
  ["history of X", /^History of [A-Z][a-z]+$/, function (t) { return "Tell me the " + t.toLowerCase() + "."; }],
  ["john X (job)", /^John [A-Z][a-z]+ \((footballer|politician|actor|bishop|cricketer|painter)\)$/, function (t) { var q = /^John (\S+) \((.*)\)$/.exec(t); return "Who was John " + q[1] + " the " + q[2] + "?"; }],
  ["person", /^[A-Z][a-z]+ [A-Z][a-z]+$/, function (t) { return "Who is " + t + "?"; }],
  ["X River", /^[A-Z][a-z]+ River$/, function (t) { return "Where does the " + t + " flow?"; }],
  ["X (film)", /^[A-Z][a-z]+ \(film\)$/, function (t) { return "What is the film " + t.replace(/ \(film\)$/, "") + " about?"; }],
  ["The X Y", /^The [A-Z][a-z]+ [A-Z][a-z]+$/, function (t) { return "Who made " + t + "?"; }],
  ["year in X", /^1[89]\d\d in [A-Z][a-z]+$/, function (t) { var q = /^(\d+) in (.*)$/.exec(t); return "What happened in " + q[2] + " in " + q[1] + "?"; }],
  ["season", /^\d{4}–\d\d [A-Z][a-z]+ F\.C\. season$/, function (t) { return "How did the " + t + " go?"; }],
  ["united states X", /^United States Senate election in [A-Z][a-z]+, \d{4}$/, function (t) { return "Who won the " + t + "?"; }],
  ["list of", /^List of rivers of [A-Z][a-z]+$/, function (t) { return "Give me the " + t.toLowerCase() + "."; }],
  ["acronym", /^[A-Z]{3,4} \(company\)$/, function (t) { return "What does the company " + t.replace(/ \(.*/, "") + " make?"; }],
  ["noun noun", /^[A-Z][a-z]+ [a-z]{4,}$/, function (t) { return "How does a " + t.toLowerCase() + " work?"; }]
];
var questions = [];
T.forEach(function (k) {
  var pool = arts.filter(function (e) { return k[1].test(e.title); });
  for (var i = 0; i < 20 && pool.length; i++) { var e = pick(pool); questions.push([k[0], k[2](e.title), e.title]); }
});
// long terms of the "List of ..." family (suggest with a count above 60 loses them: finding A2), and others
var R2 = G.rng(91), longTerms = [], other = [];
while (longTerms.length < 24) { var e = pick(arts); if (/^List of [a-z]+ (of|in|from) [A-Z]/.test(e.title) && e.title.length > 28) longTerms.push(e.title.toLowerCase()); }
["water polo", "mount everest", "malaria", "history", "john smith", "the who", "united states", "list of rivers of kenya"].forEach(function (t) { other.push(t); });
fs.writeFileSync(path.join(__dirname, "cases.json"), JSON.stringify({ seed: SEED, articles: ARTICLES, questions: questions, suggestLong: longTerms, suggestOther: other }, null, 0).replace(/\],\[/g, "],\n["));
console.log("questions", questions.length, "long terms", longTerms.length);
