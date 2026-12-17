# Reviewer "cards" -- energy-cost(-two), total-cost's dozen line, supply-days (2026-12-16)

Inputs: 935 of my own (gen.py writes inputs.json; seed 1216). energy 339 (140 fit / 199 no card), dozen 278 (110 / 168),
supply 318 (115 / 203). 570 of 935 are questions where the right outcome is NO new card.
Replay: `node replay.js <repo> [base.inner.html]` (base = 1.24.59 from origin/lantern-1.24.59). Output of the candidate: run2.txt.

Result on the candidate: shown and right 324; rightly quiet 437 (+2 shown where the answer happens to agree: group of 1);
safe misses 43; WRONG 131; other card moves 18 (benign, below).

## Harmful A -- answerable question, the card's filled line gives a wrong number (60)
- energy, currency of the price is not the currency asked (28): "Electricity costs 25 cents per kWh ... What does it cost
  over 7 days, in dollars?" -> =1800*16*7/1000*25 = 5040 (right 50.4). Also dollars price asked "in cents" (8: 0.6048 for
  60.48) and pence price asked "in pounds" (6). ASK accepts ", in <any word>" without comparing it with the price's word.
- dozen, same thing (14): "Eggs cost 50 cents each. How much do 1 dozen eggs cost in dollars?" -> =50*1*12 = 600 (right 6);
  dollars each asked in cents (6).
- dozen, a price for a pair (6): "A pair costs 4 cedis. What do 4 dozen socks cost?" -> =4*4*12 = 192 (right 96). PB takes
  "A <anything> costs N x." as the price of ONE of the things asked.
- supply, template "a <group> of N ... per <word> per day" takes any word (12): "A household of 8 drinks 2 litres of water
  per household per day. How many days will a 120 litre cistern last?" -> =120/(8*2) = 7.5 (right 60).

## Harmful B -- no right number in the question, the card hands one anyway (71)
- dozen: price of one thing, dozens of another (12) "Eggs cost 3 rupees each. What do 1 dozen nails cost?" -> 36;
  price of a box/pack/crate/bag/tray/bundle (8) "A box costs 25 euros. What do 1 dozen nails cost?" -> 300;
  weight asked (6) "Cups cost 2 dollars each. How much do 5 dozen cups weigh?" -> 120 ("how much" passes the cost test);
  saving (6), profit (6), an old price "used to cost ... now" (6). (1.24.59 showed total-cost ={price}*{qty} on all of
  these too; the dozen line is new and says "Price for one".)
- supply: rice eaten, maize stored (8) -> filled; "per tank per day" (6); "per adult" in a family of N (5).
- energy: price word not the currency asked, no rate (4); "A 2200 W generator runs ... What does it cost" (4).

## Other card moves vs 1.24.59 (18, benign)
Every energy question whose price is in "pounds" (or "pence ... pounds") had unit-convert,total-cost on 1.24.59 and now has
the energy card ALONE: unit-convert went too (it read pounds as mass). Not as the goal states ("only total-cost
replaced"), harmless here. No fair total-cost question lost its card: total-cost left only where an energy card came.

## Safe misses (43)
energy: "N watt" never parses (APP needs "w " -- 26 of 70 one-appliance inputs used "watt"); "is on", days first, price
first, "each day", "per day", "a kWh", "Power costs", "$0.20", "My", "will it cost" (1 each). dozen: "How much for 3
dozen?" with "sell for" (2). supply: "300 litres of water", "daily", store first, "a full", "Each of 5" (1 each).

## Rightly quiet
kW, kW glued, minutes, hours a week, kWh asked/given, counts, a pair, three appliances, standing charge, two prices,
conditions, saving, days/price asked, weeks, months, V and A, Wh, solar "save", half speed, two questions, MWh, per day;
dozen per-dozen prices, words, dozens+some, price asked, count asked, boxes of dozens, plain counts, 3 sentences,
discounts, gross, per kilo, "dozens of"; supply leak, total a day, rain, m3, g/kg both ways, gallons, two tanks, half
full (both), size, feed, second use, per week, weeks/months asked, fuel, people AND animals (both), partly used, two
questions, people asked, a trailing sentence.

Not tried: the solve() round with a model (only match + parse + run); the 2B/4B; bench texts (not used by rule).
