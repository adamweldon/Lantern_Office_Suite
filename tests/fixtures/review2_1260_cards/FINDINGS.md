# cards2: second review of energy-cost(-two), the dozen line, supply-days

Inputs: 1575 (gen.js -> inputs.json, deduplicated), 1224 where the right outcome is NO new card.
Run: `node replay.js <repo>` (boots the candidate and base.inner.html = origin/lantern-1.24.59).
Result on the candidate: 200 HARMFUL, 5 safe misses, 345 new cards shown and right, 8 odd wordings
where a card was shown listed as ambiguous (not counted). No fair total-cost question lost total-cost
(70 fair ones + 9 plain no-dozen ones). No energy card ever stood beside total-cost. New cards were
always first.

## Energy (707 inputs; 5 harmful)
All 151 fair one/two-appliance questions filled right. kW, kilowatt, mW, Wh, minutes, hours a week,
weeks/months asked, cents vs dollars, counts, three appliances, standing charge, ranges, fractions,
1,500, generator, solar, battery, volts and amps, night rate: all kept quiet.
Harmful: the 1-2 free words between the watts and "runs" (NAME) take an adverb that changes the
question:
- `A 400 W pump never runs 6 hours a day. Electricity costs 12 naira per kWh. What does it cost over 30 days?` -> =400*6*30/1000*12 = 864
- same with `rarely`, `seldom`, `sometimes`, `occasionally` (5 rows).
Ambiguous (not counted): "A 60 W twin lamp", "bulb twice runs", "30 hours a day" (impossible, filled as given).

## Dozen (396 inputs; 108 harmful = 12 kinds x 9)
The question sentence is only checked from its number to the end; the words before the number are
free except for the BAD list, and the price's "currency" can be any word.
- Another coin asked by "how many": `Bolts cost 150 cents each. How many dollars do 8 dozen bolts cost?` -> =150*8*12 = 14400 (right 144); with shillings priced, dollars asked: no right line.
- A different thing asked: "How much does it cost to ship/deliver/store/paint 4 dozen pencils?", "How much is the deposit/duty/insurance/vat/shipping on ...", "How much water/space/time/paint for 8 dozen bolts?", "How much did I overpay for ...".
- Group/multiple: "How much do I pay for two orders of 5 dozen bottles?" -> 1200 (right 2400); "How much does my share cost if four of us split 5 dozen bottles?" -> 1200 (right 300).
- Unpriced extra: "How much do a loaf plus 5 dozen bottles cost?"
- Negation: "How much do I pay if I do not buy 8 dozen mangoes?"
- Not a price: `Mangoes are 200 grams each. How much do 8 dozen mangoes cost?` -> =200*8*12 = 19200; "are 30 cm each. What is the price of ..." likewise.
(1.24.59 showed total-cost ={price}*{qty} for these too; the new line now hands the wrong sum filled with a dozen.)

## Supply days (402 inputs; 87 harmful)
- Numbers as words beside digits are read as the count: `A camp of 6 hundred uses 2 litres per head per day. How many days will a 10000 litre tank last?` -> =10000/(6*2) = 833.3 (right 8.33); "6 thousand each drink", "6 dozen each eat", "There are 6 dozen and each eats", "A flock of 6 dozen eats ... per head".
- The store's word after the unit is free and unchecked: `How many days will 200 litres each last?` / `apiece` -> =200/(10*2) = 10 (right 100); "10 kg flour" when rice is eaten; "200 litres petrol" when water is drunk; "20 litre jerrycans" (count unknown); "210 litres used".
Ambiguous (not counted): "litres less / today / weekly / monthly".
Info: one question lost feed-total ("7 hens each eat 2 kg of feed each day. How many days will a 200 kilogram sack last?"); supply-days' line is right there.

## Safe misses (5)
"30 pennies ... in penny", "in total?", "A hundred watt bulb ... five hours", and two dozen questions priced in cents ("Tickets are 1 cents each. How much for 17 dozen tickets?") that got no total-cost at all.

## Not tried
The prompt as sent to a model (A.solve) and any model's reply; bench questions (not used, as told).
