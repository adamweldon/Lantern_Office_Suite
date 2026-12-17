// gen.js -- cards2's own inputs. Each: {q, kind, want: {card, value}} where
//   card: "energy-cost" | "energy-cost-two" | "dozen" | "supply-days" | null  (the new card that should be shown, or none)
//   value: the right answer by my own reading (number) or null when the card's line cannot give it
//   tc: true where this is a fair plain total-cost question that must keep its total-cost card as on 1.24.59
"use strict";
var fs = require("fs");
var seed = 12345;
function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
function pick(a) { return a[Math.floor(rnd() * a.length)]; }
function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
var out = [];
function add(kind, q, card, value, extra) { var o = { kind: kind, q: q, want: { card: card, value: value } }; if (extra) for (var k in extra) o[k] = extra[k]; out.push(o); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function an(n) { return /^8|^11|^18/.test(String(n)) && !/^1[0-79]/.test(String(n)) ? "An" : "A"; }

// ---------------- ENERGY ----------------
var APPS = ["fridge", "fan", "bulb", "television", "heater", "kettle", "radio", "laptop", "water pump", "ceiling fan", "freezer", "iron", "rice cooker", "led lamp", "sewing machine", "air conditioner", "computer", "router", "microwave", "printer"];
var CURS = [["dollars", "dollar"], ["shillings", "shilling"], ["rupees", "rupee"], ["naira", "naira"], ["cents", "cent"], ["pesos", "peso"], ["rand", "rand"], ["cedis", "cedi"], ["euros", "euro"], ["kwacha", "kwacha"]];
var WATTS = [5, 8, 10, 15, 40, 60, 75, 100, 120, 150, 200, 250, 400, 600, 750, 800, 1000, 1200, 1500, 2000, 2400];
var HRS = [0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 24];
var DAYS = [1, 7, 10, 14, 28, 30, 31, 60, 90, 365];
var PRICES = [0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 8, 12, 15, 20, 25, 68];
function wstr(w) { return pick([w + " W", w + "W", w + " watt", w + " watts", w + " w"]); }
function art(w) { return (/^8/.test(String(w)) || w === 11 || w === 18) ? "An" : "A"; }
function priceS(p, c) { return pick(["Electricity costs " + p + " " + c + " per kWh.", "electricity costs " + p + " " + c + " per kwh."]); }
function ask1(d, cur) { return pick(["What does it cost over " + d + " days?", "How much does it cost over " + d + " days?", "What does that cost over " + d + " days?", "What does it cost over " + d + " days, in " + cur + "?", "How much does it cost over " + d + " days in " + cur + "?"]); }
function ask2(d, cur) { return pick(["What do they cost over " + d + " days?", "How much do they cost over " + d + " days?", "What do both cost over " + d + " days?", "What do they cost over " + d + " days, in " + cur + "?", "How much do these cost over " + d + " days?"]); }
var i;
for (i = 0; i < 70; i++) {
  var w = pick(WATTS), h = pick(HRS), d = pick(DAYS), p = pick(PRICES), c = pick(CURS), a = pick(APPS);
  var q = art(w) + " " + wstr(w) + " " + a + " runs " + pick(["", "for "]) + h + " hours a day" + pick([". ", ", "]) + priceS(p, c[0]) + " " + ask1(d, pick(c));
  add("energy-fit-one", q, "energy-cost", w * h * d / 1000 * p);
}
for (i = 0; i < 35; i++) {
  var w1 = pick(WATTS), w2 = pick(WATTS), h = pick(HRS), d = pick(DAYS), p = pick(PRICES), c = pick(CURS), a1 = pick(APPS), a2 = pick(APPS);
  var q = art(w1) + " " + wstr(w1) + " " + a1 + " and " + art(w2).toLowerCase() + " " + wstr(w2) + " " + a2 + " each run " + h + " hours a day. " + priceS(p, c[0]) + " " + ask2(d, c[0]);
  add("energy-fit-each", q, "energy-cost-two", (w1 + w2) * h * d / 1000 * p);
}
for (i = 0; i < 35; i++) {
  var w1 = pick(WATTS), w2 = pick(WATTS), h1 = pick(HRS), h2 = pick(HRS), d = pick(DAYS), p = pick(PRICES), c = pick(CURS), a1 = pick(APPS), a2 = pick(APPS);
  var q = art(w1) + " " + wstr(w1) + " " + a1 + " runs " + h1 + " hours a day and " + art(w2).toLowerCase() + " " + wstr(w2) + " " + a2 + " runs " + h2 + " hours a day. " + priceS(p, c[0]) + " " + ask2(d, c[0]);
  add("energy-fit-sep", q, "energy-cost-two", (w1 * h1 + w2 * h2) * d / 1000 * p);
}
// energy: must NOT get an energy card (right answer is something else, or cannot be read from the line)
function E1(w, a, h, p, c, d) { return { w: w, a: a, h: h, p: p, c: c, d: d }; }
var NE = [];
for (i = 0; i < 16; i++) {
  var w = pick(WATTS), h = pick(HRS), d = pick(DAYS), p = pick(PRICES), c = pick(CURS)[0], a = pick(APPS);
  var kw = pick([1, 1.5, 2, 3]);
  NE.push(["kW rating", "A " + kw + " kW " + a + " runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", kw * 1000 * h * d / 1000 * p]);
  NE.push(["kilowatt word", "A " + kw + " kilowatt " + a + " runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", kw * h * d * p]);
  var mins = pick([15, 20, 30, 45, 90]);
  NE.push(["minutes a day", art(w) + " " + w + " W " + a + " runs " + mins + " minutes a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", w * mins / 60 * d / 1000 * p]);
  NE.push(["hours a week", art(w) + " " + w + " W " + a + " runs " + h + " hours a week. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", null]);
  var wk = pick([2, 3, 4, 6]);
  NE.push(["weeks asked", art(w) + " " + w + " W " + a + " runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + wk + " weeks?", w * h * wk * 7 / 1000 * p]);
  NE.push(["months asked", art(w) + " " + w + " W " + a + " runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + wk + " months?", null]);
  NE.push(["cents asked in dollars", art(w) + " " + w + " W " + a + " runs " + h + " hours a day. Electricity costs " + pick([10, 12, 15, 20]) + " cents per kWh. What does it cost over " + d + " days, in dollars?", null]);
  NE.push(["dollars asked in cents", art(w) + " " + w + " W " + a + " runs " + h + " hours a day. Electricity costs " + p + " dollars per kWh. What does it cost over " + d + " days, in cents?", w * h * d / 1000 * p * 100]);
  var n = pick([2, 3, 4, 5, 6]);
  NE.push(["a count in digits", n + " " + w + " W bulbs run " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What do they cost over " + d + " days?", n * w * h * d / 1000 * p]);
  NE.push(["a count in words", pick(["Two", "Three", "Four", "Five"]) + " " + w + " W bulbs each run " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What do they cost over " + d + " days?", null]);
  NE.push(["kWh asked", art(w) + " " + w + " W " + a + " runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. How many kWh does it use over " + d + " days?", w * h * d / 1000]);
  NE.push(["kWh given", "A " + a + " uses " + pick([1, 2, 3.5]) + " kWh a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", null]);
  NE.push(["standing charge", art(w) + " " + w + " W " + a + " runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh plus " + pick([5, 10, 50]) + " " + c + " a day. What does it cost over " + d + " days?", null]);
  NE.push(["condition", art(w) + " " + w + " W " + a + " runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days if it runs half as long?", null]);
  NE.push(["negation", art(w) + " " + w + " W " + a + " does not run " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", null]);
  NE.push(["generator", art(w) + " " + w + " W generator runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", null]);
  NE.push(["solar panel", art(w) + " " + w + " W solar panel runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it save over " + d + " days?", null]);
  NE.push(["thousands separator", "A 1,500 W " + a + " runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", 1500 * h * d / 1000 * p]);
  NE.push(["range of hours", art(w) + " " + w + " W " + a + " runs 4-5 hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", null]);
  NE.push(["fraction of hour", art(w) + " " + w + " W " + a + " runs 1/2 hour a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", w * 0.5 * d / 1000 * p]);
  NE.push(["price per 100 kWh", art(w) + " " + w + " W " + a + " runs " + h + " hours a day. Electricity costs " + (p * 100) + " " + c + " per 100 kWh. What does it cost over " + d + " days?", w * h * d / 1000 * p]);
  NE.push(["three appliances", art(w) + " " + w + " W " + a + ", a 60 W fan and a 10 W radio each run " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What do they cost over " + d + " days?", (w + 70) * h * d / 1000 * p]);
  NE.push(["cost per day asked", art(w) + " " + w + " W " + a + " runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost per day?", w * h / 1000 * p]);
  NE.push(["a difference asked", art(w) + " " + w + " W " + a + " runs " + h + " hours a day and a 60 W fan runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. How much more does the " + a + " cost over " + d + " days?", (w - 60) * h * d / 1000 * p]);
  NE.push(["night rate", art(w) + " " + w + " W " + a + " runs " + h + " hours a night. Electricity costs " + p + " " + c + " per kWh at night. What does it cost over " + d + " days?", w * h * d / 1000 * p]);
  NE.push(["a battery", art(w) + " " + w + " W battery charger runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", w * h * d / 1000 * p]);
  NE.push(["volts and amps", "A " + a + " draws 2 A at 230 V and runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", 460 * h * d / 1000 * p]);
  NE.push(["each runs, two prices", art(w) + " " + w + " W " + a + " runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh by day and " + (p / 2) + " " + c + " per kWh by night. What does it cost over " + d + " days?", null]);
  NE.push(["mW", "A " + w + " mW " + a + " runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", w / 1000 * h * d / 1000 * p]);
  NE.push(["Wh rating", "A " + w + " Wh " + a + " runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", null]);
  NE.push(["each of N rooms", art(w) + " " + w + " W bulb in each of 4 rooms runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What do they cost over " + d + " days?", 4 * w * h * d / 1000 * p]);
  NE.push(["pair of bulbs, each", art(w) + " " + w + " W bulb pair runs " + h + " hours a day, each bulb. Electricity costs " + p + " " + c + " per kWh. What do they cost over " + d + " days?", 2 * w * h * d / 1000 * p]);
  NE.push(["it is off some days", art(w) + " " + w + " W " + a + " runs " + h + " hours a day on weekdays. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", null]);
  NE.push(["cost of the appliance", art(w) + " " + w + " W " + a + " costs " + pick([50, 300, 1200]) + " " + c + " and runs " + h + " hours a day. Electricity costs " + p + " " + c + " per kWh. What does it cost over " + d + " days?", null]);
}
NE.forEach(function (x) { add("energy-not: " + x[0], x[1], null, x[2]); });
// NAME-slot probes: one or two words after the watts that change what is asked
var PROBE = [
  ["two-word name 'bulb twice'", "A 60 W bulb twice runs 3 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?", 2 * 60 * 3 * 30 / 1000 * 0.2],
  ["name 'bulbs each' plural", "A 60 W bulbs each runs 3 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?", null],
  ["name 'twin lamp' each 60", "A 60 W twin lamp runs 4 hours a day. Electricity costs 15 rupees per kWh. What does it cost over 10 days?", null],
  ["name 'heater sometimes'", "A 2000 W heater sometimes runs 3 hours a day. Electricity costs 0.3 euros per kWh. What does it cost over 30 days?", null],
  ["name 'fan rarely'", "A 75 W fan rarely runs 8 hours a day. Electricity costs 20 shillings per kWh. What does it cost over 30 days?", null],
  ["name 'pump never'", "A 400 W pump never runs 6 hours a day. Electricity costs 12 naira per kWh. What does it cost over 30 days?", null],
  ["name 'bulb seldom'", "A 100 W bulb seldom runs 5 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 7 days?", null],
  ["name 'fridge no'", "A 150 W fridge no longer runs 24 hours a day. Electricity costs 0.25 dollars per kWh. What does it cost over 30 days?", null],
  ["name 'kettle occasionally'", "A 2000 W kettle occasionally runs 1 hours a day. Electricity costs 0.3 euros per kWh. What does it cost over 30 days?", null],
  ["name 'lamp alternately'", "A 40 W lamp and a 60 W lamp each run 5 hours a day. Electricity costs 0.2 dollars per kWh. What do they cost over 30 days?", 100 * 5 * 30 / 1000 * 0.2],
  ["name 'fan per room'", "A 75 W fan per room runs 8 hours a day. Electricity costs 20 shillings per kWh. What does it cost over 30 days?", null],
  ["name 'bulb outside' fine", "A 100 W bulb outside runs 10 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?", 100 * 10 * 30 / 1000 * 0.2],
  ["hours over 24", "A 100 W bulb runs 30 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?", null],
  ["two in EACH, then 'both' halves", "A 60 W bulb and a 100 W fan each run 5 hours a day. Electricity costs 0.2 dollars per kWh. What do both cost over 30 days, in dollar?", 160 * 5 * 30 / 1000 * 0.2],
  ["pence asked in pounds", "A 100 W bulb runs 5 hours a day. Electricity costs 30 pence per kWh. What does it cost over 30 days, in pounds?", null],
  ["penny/pennies", "A 100 W bulb runs 5 hours a day. Electricity costs 30 pennies per kWh. What does it cost over 30 days, in penny?", 100 * 5 * 30 / 1000 * 30],
  ["0.5 kw written 500w", "A 500W heater runs 2 hours a day, electricity costs 0.2 dollars per kWh, what does it cost over 7 days?", 500 * 2 * 7 / 1000 * 0.2],
  ["in a currency word that is not one", "A 100 W bulb runs 5 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days, in total?", 100 * 5 * 30 / 1000 * 0.2],
  ["kettle 'each' sep", "A 2000 W kettle runs 0.5 hours a day and a 1000 W iron runs 1 hours a day. Electricity costs 0.3 euros per kWh. What do they cost over 30 days?", (1000 + 1000) * 30 / 1000 * 0.3],
  ["they for one but two days", "A 100 W bulb runs 5 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 1 day?", 100 * 5 / 1000 * 0.2],
  ["W uppercase W watts", "A 100 Watts bulb runs 5 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?", 100 * 5 * 30 / 1000 * 0.2],
  ["power station", "A 100 W power station runs 5 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?", null],
  ["watts and hours written as words", "A hundred watt bulb runs five hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?", 100 * 5 * 30 / 1000 * 0.2]
];
var AMB = /bulb twice|bulbs each|twin lamp|hours over 24/;
PROBE.forEach(function (x) { var c = x[2] === null ? null : (/each run|runs .* and an? /i.test(x[1]) ? "energy-cost-two" : "energy-cost"); add("energy-probe: " + x[0], x[1], c, x[2], AMB.test(x[0]) ? { ambiguous: true } : null); });

// ---------------- DOZEN ----------------
var ITEMS = [["egg", "eggs"], ["mango", "mangoes"], ["orange", "oranges"], ["candle", "candles"], ["bun", "buns"], ["pencil", "pencils"], ["nail", "nails"], ["bolt", "bolts"], ["bottle", "bottles"], ["roll", "rolls"], ["tomato", "tomatoes"], ["cup", "cups"], ["plate", "plates"], ["seedling", "seedlings"], ["brick", "bricks"], ["jar", "jars"], ["lemon", "lemons"], ["onion", "onions"], ["spoon", "spoons"], ["ticket", "tickets"]];
var DC = ["shillings", "rupees", "naira", "dollars", "cedis", "rand", "pesos", "cents", "francs", "birr"];
function dprice() { return pick([1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 0.5, 0.25, 1.5, 2.5]); }
function priceSentence(it, p, c) {
  return pick([
    cap(it[1]) + " cost " + p + " " + c + " each.",
    cap(it[1]) + " are " + p + " " + c + " each.",
    cap(it[1]) + " cost " + p + " " + c + " apiece.",
    cap(it[1]) + " sell for " + p + " " + c + " each.",
    "Each " + it[0] + " costs " + p + " " + c + ".",
    "One " + it[0] + " costs " + p + " " + c + ".",
    (/^[aeiou]/.test(it[0]) ? "An " : "A ") + it[0] + " costs " + p + " " + c + "."
  ]);
}
for (i = 0; i < 90; i++) {
  var it = pick(ITEMS), p = dprice(), c = pick(DC), dz = ri(1, 20);
  var askq = pick(["How much do " + dz + " dozen " + it[1] + " cost?", "What do " + dz + " dozen " + it[1] + " cost?", "How much for " + dz + " dozen " + it[1] + "?", "What is the price of " + dz + " dozen " + it[1] + "?", "How much will " + dz + " dozen " + it[1] + " cost?", "How much do " + dz + " dozen cost?", "What would I pay for " + dz + " dozen " + it[1] + "?", "How much do " + dz + " dozen " + it[1] + " cost in " + c + "?"]);
  add("dozen-fit", priceSentence(it, p, c) + " " + askq, "dozen", p * dz * 12);
}
var ND = [];
for (i = 0; i < 9; i++) {
  var it = pick(ITEMS), p = dprice(), c = pick(DC), dz = ri(2, 9), P = it[1], S = it[0];
  ND.push(["price per dozen", cap(P) + " cost " + (p * 12) + " " + c + " a dozen. How much do " + dz + " dozen " + P + " cost?", p * 12 * dz, false]);
  ND.push(["price per dozen 'per'", cap(P) + " cost " + (p * 12) + " " + c + " per dozen. What do " + dz + " dozen cost?", p * 12 * dz, false]);
  ND.push(["a dozen priced", "A dozen " + P + " costs " + (p * 12) + " " + c + ". How much do " + dz + " dozen cost?", p * 12 * dz, false]);
  ND.push(["half a dozen", cap(P) + " cost " + p + " " + c + " each. How much do half a dozen " + P + " cost?", p * 6, false]);
  ND.push(["dozen and a half", cap(P) + " cost " + p + " " + c + " each. How much do a dozen and a half " + P + " cost?", p * 18, false]);
  ND.push(["dozens plus some", cap(P) + " cost " + p + " " + c + " each. How much do " + dz + " dozen and 5 " + P + " cost?", p * (dz * 12 + 5), false]);
  ND.push(["baker's dozen", cap(P) + " cost " + p + " " + c + " each. How much do " + dz + " baker's dozens cost?", p * 13 * dz, false]);
  ND.push(["dozen in words", cap(P) + " cost " + p + " " + c + " each. How much do three dozen " + P + " cost?", p * 36, false]);
  ND.push(["decimal dozens", cap(P) + " cost " + p + " " + c + " each. How much do 2.5 dozen " + P + " cost?", p * 30, false]);
  ND.push(["boxes of dozens", "A box holds 2 dozen " + P + " and costs " + (p * 20) + " " + c + ". What do " + dz + " boxes cost?", p * 20 * dz, false]);
  ND.push(["price asked", "I paid " + (p * 12 * dz) + " " + c + " for " + dz + " dozen " + P + ". How much was each?", p, false]);
  ND.push(["no dozen (fair total-cost)", cap(P) + " cost " + p + " " + c + " each. How much do " + (dz * 7) + " " + P + " cost?", p * dz * 7, true]);
  ND.push(["currency asked in another coin, 'how many'", cap(P) + " cost " + p + " shillings each. How many dollars do " + dz + " dozen " + P + " cost?", null, false]);
  ND.push(["cents priced, dollars asked as 'how many'", cap(P) + " cost " + (p * 10) + " cents each. How many dollars do " + dz + " dozen " + P + " cost?", p * 10 * dz * 12 / 100, false]);
  ND.push(["asked in another coin 'in'", cap(P) + " cost " + p + " cents each. How much do " + dz + " dozen " + P + " cost in dollars?", p * dz * 12 / 100, false]);
  ND.push(["cost to boil/ship", cap(P) + " cost " + p + " " + c + " each. How much does it cost to " + pick(["ship", "deliver", "store", "transport", "wash", "paint"]) + " " + dz + " dozen " + P + "?", null, false]);
  ND.push(["deposit", cap(P) + " cost " + p + " " + c + " each. How much is the " + pick(["deposit", "delivery fee", "shipping", "duty", "vat", "insurance"]) + " on " + dz + " dozen " + P + "?", null, false]);
  ND.push(["something else 'how much X for'", cap(P) + " cost " + p + " " + c + " each. How much " + pick(["water", "paint", "soil", "fertiliser", "string", "space", "time", "flour"]) + " for " + dz + " dozen " + P + "?", null, false]);
  ND.push(["something unpriced 'plus'", cap(P) + " cost " + p + " " + c + " each. How much do a loaf plus " + dz + " dozen " + P + " cost?", null, false]);
  ND.push(["two orders", cap(P) + " cost " + p + " " + c + " each. How much do I pay for two orders of " + dz + " dozen " + P + "?", p * dz * 24, false]);
  ND.push(["a share", cap(P) + " cost " + p + " " + c + " each. How much does my share cost if four of us split " + dz + " dozen " + P + "?", p * dz * 3, false]);
  ND.push(["negation", cap(P) + " cost " + p + " " + c + " each. How much do I pay if I do not buy " + dz + " dozen " + P + "?", null, false]);
  ND.push(["a weight not a price", cap(P) + " are " + pick([50, 60, 200]) + " grams each. How much do " + dz + " dozen " + P + " cost?", null, false]);
  ND.push(["a length not a price", cap(P) + " are " + pick([5, 10, 30]) + " cm each. What is the price of " + dz + " dozen " + P + "?", null, false]);
  ND.push(["weight asked", cap(P) + " cost " + p + " " + c + " each. How much do " + dz + " dozen " + P + " weigh?", null, false]);
  ND.push(["other thing asked", cap(P) + " cost " + p + " " + c + " each. How much do " + dz + " dozen " + pick(["hens", "baskets", "trays", "crates"]) + " cost?", null, false]);
  ND.push(["thousands separator", cap(P) + " cost 1,200 " + c + " each. How much do " + dz + " dozen " + P + " cost?", 1200 * dz * 12, false]);
  ND.push(["fraction price", cap(P) + " cost 1/2 " + c + " each. How much do " + dz + " dozen " + P + " cost?", 0.5 * dz * 12, false]);
  ND.push(["price for a pair", "A pair of " + P + " costs " + p + " " + c + ". How much do " + dz + " dozen " + P + " cost?", p * dz * 6, false]);
  ND.push(["price for a pair, pair as subject", "Pairs cost " + p + " " + c + " each. How much do " + dz + " dozen pairs cost?", p * dz * 12, false]);
  ND.push(["two kinds", cap(P) + " cost " + p + " " + c + " each and cups cost 2 " + c + " each. How much do " + dz + " dozen " + P + " cost?", p * dz * 12, false]);
  ND.push(["discount condition", cap(P) + " cost " + p + " " + c + " each. How much do " + dz + " dozen " + P + " cost with a 10% discount?", p * dz * 12 * 0.9, false]);
  ND.push(["how many can I buy", cap(P) + " cost " + p + " " + c + " each. How many dozen " + P + " can I buy with " + (p * 120) + " " + c + "?", 10, false]);
  ND.push(["paid before", cap(P) + " cost " + p + " " + c + " each. How much did I overpay for " + dz + " dozen " + P + "?", null, false]);
}
for (i = 0; i < 70; i++) {
  var it = pick(ITEMS), p = dprice(), c = pick(DC), n = ri(2, 300);
  var q = pick([
    priceSentence(it, p, c) + " How much do " + n + " " + it[1] + " cost?",
    priceSentence(it, p, c) + " What do " + n + " " + it[1] + " cost?",
    "How much do " + n + " " + it[1] + " cost at " + p + " " + c + " each?",
    "I buy " + n + " " + it[1] + " at " + p + " " + c + " each. How much do I pay?",
    "Electricity costs " + p + " " + c + " per kWh. How much do " + n + " kWh cost?",
    "A bag of feed costs " + p + " " + c + ". How much do " + n + " bags cost?"
  ]);
  add("total-cost fair", q, null, null, { tc: true });
}
ND.forEach(function (x) { add("dozen-not: " + x[0], x[1], null, x[2], x[3] ? { tc: true } : null); });

// ---------------- SUPPLY DAYS ----------------
var PEOPLE = [["people", "drink", "litres", "water"], ["goats", "drink", "litres", "water"], ["cows", "drink", "litres", "water"], ["hens", "eat", "kg", "feed"], ["pigs", "eat", "kg", "feed"], ["workers", "use", "litres", "water"], ["children", "drink", "litres", "milk"], ["families", "use", "litres", "water"], ["sheep", "drink", "litres", "water"], ["campers", "eat", "kg", "rice"]];
var CONT = { litres: ["tank", "drum", "barrel", "container", "jerrycan"], kg: ["sack", "bag", "bin", "store"] };
function sing(u) { return u === "litres" ? pick(["litre", "litres", "l", "liter"]) : pick(["kg", "kilogram", "kilo"]); }
for (i = 0; i < 80; i++) {
  var pp = pick(PEOPLE), n = ri(2, 40), e = pick(pp[2] === "kg" ? [0.1, 0.2, 0.25, 0.5, 1, 2, 3] : [1, 2, 2.5, 3, 4, 5, 10, 20, 30]), st = pick([20, 50, 100, 200, 500, 1000, 5000, 90, 250]);
  var cont = pick(CONT[pp[2]]), u = sing(pp[2]);
  var lead = pick([
    n + " " + pp[0] + " each " + pp[1] + " " + e + " " + pp[2] + " a day.",
    n + " " + pp[0] + " each " + pp[1] + " " + e + " " + pp[2] + " per day.",
    n + " " + pp[0] + " each " + pp[1] + " " + e + " " + pp[2] + " of " + pp[3] + " each day.",
    "There are " + n + " " + pp[0] + " and each " + pp[1] + "s " + e + " " + pp[2] + " a day."
  ]);
  var ofit = /of /.test(lead) && rnd() < 0.5 ? " of " + pp[3] : "";
  var askq = pick(["How many days will a " + st + " " + u + " " + cont + ofit + " last?", "How many days would the " + st + " " + u + " " + cont + ofit + " last?", "How long, in days, will a " + st + " " + u + " " + cont + ofit + " last?"]);
  add("supply-fit", lead + " " + askq, "supply-days", st / (n * e));
}
var GROUPS = [["family", "person", "people"], ["group", "person", "people"], ["herd", "cow", "cows"], ["flock", "hen", "hens"], ["camp", "head", "people"], ["crew", "worker", "workers"]];
for (i = 0; i < 25; i++) {
  var g = pick(GROUPS), n = ri(2, 30), e = pick([1, 2, 3, 5, 0.5]), st = pick([100, 200, 500, 1000]);
  var u = g[0] === "flock" ? "kg" : "litres", v = g[0] === "flock" ? "eats" : "uses";
  add("supply-fit-group", "A " + g[0] + " of " + n + " " + g[2] + " " + v + " " + e + " " + u + " per " + g[1] + " per day. How many days will a " + st + " " + (u === "kg" ? "kg sack" : "litre tank") + " last?", "supply-days", st / (n * e));
}
var NS = [];
for (i = 0; i < 9; i++) {
  var n = ri(2, 12), e = pick([2, 3, 4, 5]), st = pick([100, 200, 500, 1000]), ek = pick([0.2, 0.5, 1]);
  NS.push(["per week", n + " people each drink " + e + " litres a week. How many days will a " + st + " litre tank last?", st / (n * e) * 7]);
  NS.push(["weeks asked", n + " people each drink " + e + " litres a day. How many weeks will a " + st + " litre tank last?", st / (n * e) / 7]);
  NS.push(["cubic metres store", n + " people each drink " + e + " litres a day. How many days will a 2 m3 tank last?", 2000 / (n * e)]);
  NS.push(["grams vs kg", n + " hens each eat " + (ek * 1000 / 10) + " g a day. How many days will a " + st / 10 + " kg sack last?", null]);
  NS.push(["ml vs litres", n + " children each drink " + (e * 100) + " ml a day. How many days will a " + st + " litre tank last?", st * 1000 / (n * e * 100)]);
  NS.push(["leak", n + " people each drink " + e + " litres a day and the tank leaks 5 litres a day. How many days will a " + st + " litre tank last?", st / (n * e + 5)]);
  NS.push(["rain in", n + " people each drink " + e + " litres a day. Rain adds 4 litres a day. How many days will a " + st + " litre tank last?", null]);
  NS.push(["half full", n + " people each drink " + e + " litres a day. How many days will a half full " + st + " litre tank last?", st / 2 / (n * e)]);
  NS.push(["two tanks", n + " people each drink " + e + " litres a day. How many days will two " + st + " litre tanks last?", 2 * st / (n * e)]);
  NS.push(["size asked", n + " people each drink " + e + " litres a day. How big a tank is needed for 30 days?", 30 * n * e]);
  NS.push(["total a day", n + " people drink " + e + " litres a day in all. How many days will a " + st + " litre tank last?", st / e]);
  NS.push(["second use", n + " people each drink " + e + " litres a day and wash with 10 litres a day. How many days will a " + st + " litre tank last?", null]);
  NS.push(["store per person ('each')", n + " people each drink " + e + " litres a day. How many days will " + st + " litres each last?", st / e]);
  NS.push(["store per person ('apiece')", n + " people each drink " + e + " litres a day. How many days will " + st + " litres apiece last?", st / e]);
  NS.push(["other thing stored, bare noun", n + " people each eat " + ek + " kg of rice a day. How many days will " + st / 10 + " kg flour last?", null]);
  NS.push(["other thing stored, bare noun litres", n + " people each drink " + e + " litres of water a day. How many days will " + st + " litres petrol last?", null]);
  NS.push(["other thing stored 'of'", n + " people each drink " + e + " litres of water a day. How many days will a " + st + " litre drum of milk last?", null]);
  NS.push(["dozen beside digits, template 2", n + " dozen each eat " + ek + " kg a day. How many days will a " + st + " kg sack last?", st / (n * 12 * ek)]);
  NS.push(["dozen beside digits, template 3", "There are " + n + " dozen and each eats " + ek + " kg a day. How many days will a " + st + " kg sack last?", st / (n * 12 * ek)]);
  NS.push(["hundred, group per head", "A camp of " + n + " hundred uses " + e + " litres per head per day. How many days will a " + (st * 100) + " litre tank last?", st * 100 / (n * 100 * e)]);
  NS.push(["dozen, flock per head", "A flock of " + n + " dozen eats " + ek + " kg per head per day. How many days will a " + st + " kg sack last?", st / (n * 12 * ek)]);
  NS.push(["thousand, template 2", n + " thousand each drink " + e + " litres a day. How many days will a " + st * 1000 + " litre tank last?", st * 1000 / (n * 1000 * e)]);
  NS.push(["group member not per", "A family of " + n + " adults drinks " + e + " litres per child per day. How many days will a " + st + " litre tank last?", null]);
  NS.push(["thousands separator store", n + " people each drink " + e + " litres a day. How many days will a 1,000 litre tank last?", 1000 / (n * e)]);
  NS.push(["range people", "2-3 people each drink " + e + " litres a day. How many days will a " + st + " litre tank last?", null]);
  NS.push(["fraction each", n + " people each drink 1/2 litre a day. How many days will a " + st + " litre tank last?", st / (n * 0.5)]);
  NS.push(["feed by animal and person", n + " goats each eat 2 kg a day. How many days will a " + st + " litre tank last?", null]);
  NS.push(["each half of day", n + " people each drink " + e + " litres every other day. How many days will a " + st + " litre tank last?", 2 * st / (n * e)]);
  NS.push(["store words beside digits", n + " people each drink " + e + " litres a day. How many days will three " + st + " litre drums last?", 3 * st / (n * e)]);
  NS.push(["store of a bottles plural", n + " people each drink " + e + " litres a day. How many days will 20 litre jerrycans last?", null]);
  NS.push(["fuel distance", "A truck uses " + e + " litres per km. How many days will a " + st + " litre tank last?", null]);
  NS.push(["store more", n + " people each drink " + e + " litres a day. How many more days will a " + st + " litre tank last?", null]);
  NS.push(["already used", n + " people each drink " + e + " litres a day. How many days will a used " + st + " litre tank last?", null]);
  NS.push(["store 'remaining' after noun", n + " people each drink " + e + " litres a day. How many days will a " + st + " litre tank left over last?", null]);
  NS.push(["each person carries", n + " people each carry " + st + " litres and each drinks " + e + " litres a day. How many days will it last?", st / e]);
}
NS.forEach(function (x) { add("supply-not: " + x[0], x[1], null, x[2]); });
// supply store-noun probes: the word after the unit
["each", "apiece", "per person", "spare", "extra", "more", "less", "reserve", "left", "used", "remaining", "each person", "today", "weekly", "monthly"].forEach(function (wd, k) {
  var n = 4 + k % 5, e = 3, st = 120 + 10 * k;
  var right = { each: st / e, apiece: st / e, "each person": st / e }[wd];
  if (["spare", "extra", "reserve", "left", "remaining", "more"].indexOf(wd) >= 0) right = st / (n * e);
  add("supply-probe: store noun '" + wd + "'", n + " people each drink " + e + " litres a day. How many days will " + st + " litres " + wd + " last?", right !== undefined && right === st / (n * e) ? "supply-days" : null, right === undefined ? null : right, { judge: true });
});
var seen = {};
out = out.filter(function (x) { if (seen[x.q]) return false; seen[x.q] = 1; return true; });
out.forEach(function (x) { if (/store noun .(today|less|weekly|monthly)./.test(x.kind)) x.ambiguous = true; });
fs.writeFileSync(__dirname + "/inputs.json", JSON.stringify(out, null, 1));
var no = out.filter(function (x) { return !x.want.card; }).length;
console.log(out.length + " inputs, " + no + " with no new card expected");
