# energy3: third review of energy-cost / energy-cost-two (AI_ENERGY_COST, candidate 1.24.60)

Inputs: 667 made by gen.py (none from a test or the bench); 444 judged traps, 223 fair. replay.js boots the candidate and 1.24.59 (base.inner.html) side by side.

Result: 253 WRONG, all "energy card shown where the filled line is not the answer or there is no single answer". 0 fair wrong (203 fair inputs got the right card first, total-cost hidden, filled line = my own sum). 0 differences from 1.24.59 on the 211 inputs with no energy card. Safe misses: 20 (all of kind fair-missable: $0.15, 1,500 W, 2 kW, "a kWh", "for 30 days" placed early, price first, energy-saving, 4-decimal price, "five", "in 30 days", "each day", "is on", "hrs", "running it", "The", ";", 30 minutes, half an hour, cents asked in dollars, 2 weeks).

Harmful by kind (count shown / made):
- state words that contradict "runs" or lower the draw (unplugged, disconnected, off, dead, dimmed, dim, halved, broken, faulty, stored, ...): 69/69
- counts after the watts (two, three, dozen, pair, twin, dual, set, string, number words eight..million): 59/61
- plural name with "a" ("A 60 W bulbs run", "lamps combined"): 28/28
- rating that is not the draw (equivalent, replacement, peak, output, surge, starting, rms, pmpo, incandescent, halogen, boost): 17/17
- the same inside two-appliance questions: 16/16
- "currency" that is not money ("15 units/percent/kwh/watts/hours/volts/tax/net per kWh"): 39/45 (stopped only: less, extra, maybe, about, roughly, approximately -- words on NOTNAME or -ly)
- more than 24 hours a day (25 to 1000): 20/20, one and two appliances
- "both/these/those" for one appliance: 3/3
- oft, ofttimes (= often): 2/2

Root cause: NAME and CUR are free [a-z]+ words checked only against a deny-list (NOTNAME); any word not on it passes. Hours a day are not bounded by 24.

Worst three:
1. "A 60 W equivalent led runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?" -> =60*4*30/1000*0.2 (a 60 W-equivalent LED draws about 8-10 W; the card bills it at 60 W, 6-7 times too much; common real wording).
2. "A 60 W twin bulbs run 4 hours a day. ..." / "A 60 W two lamp and a 100 W fan each run ..." -> 60 W once; the count is dropped.
3. "A 60 W lamp runs 30 hours a day. ..." -> =60*30*30/1000*0.2 (impossible input handed over as a value).
Also: "Electricity costs 15 units per kWh" -> =60*4*30/1000*15, "the cost, in the currency of the price" with no currency.

Reclassified before the second run (judged fair, line right): idle, standby, sleeping, light, heat, and tense/linking adverbs (later, yesterday, however, ...): 24 inputs, all right.
Weakest of my harmful calls (a reader may differ): broken/faulty, both/these/those, pmpo/rms on a lamp.
Not tried: real model replies; the bench; anything in a browser.
