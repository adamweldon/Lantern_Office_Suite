# Review of the electricity-bill cards, 1.24.61 (AI_ENERGY_COST + LIBRARY_CATALOG shelf)

An independent reviewer wrote this. The reviewer did not see the module being written. The inputs are the reviewer's own,
and each one was labelled before it was run. The candidate text was read from
`.foreman/work/e1/owned/` and run in a scratch copy of the repository that has it in place. The baseline is the
untouched `src/lantern.inner.html` (1.24.60). Its outcomes were recorded into `cases.json` once.
Replay: `node tests/review_energy_1261.js [inner html]`.

## Counts (911 inputs)

- 393 electricity-bill questions (E). 262 are fair, each with its cost worked out by hand. 131 should get no card:
  something else is asked, the currency changes, a number can be read two ways, or the name is not a consumer.
- 418 questions of other kinds (C): costs that are not electricity, electricity that is not a bill, other recipes,
  and near-misses of the grammar.
- 100 lesson questions (S): the top ten search scores to the ninth decimal, and the sure passages.

| | |
|---|---|
| A. energy card shown (or parse not null) | 235 |
| right | 228 |
| **harmful** | **7** |
| C. changed elsewhere: cards, route, search, droppability, throws, over 50 ms | 0 |
| D. fair questions refused (safe misses) | 34 of 262 |

## A. Harmful: all 7 are one kind, a number with three decimals that may be a thousands mark

The grammar's number is `\d+(?:\.\d+)?`, and only four or more decimals are refused (`/\.\d{4}/`). So "1.200" is
read as 1.2. "1.000 days" becomes 1 and passes the whole-days check. In much of the world "1.200 W" is 1200 W. A
heater of 1.2 W does not exist, and the card hands over the other reading as if it were Lantern's.

| # | question (word for word) | line given | right |
|---|---|---|---|
| 231 | A 1.200 W heater runs 3 hours a day. Electricity costs 0.3 euros per kWh. What does it cost over 30 days? | `=1.2*3*30/1000*0.3` = 0.0324 | no card (if 1200 W: `=1200*3*30/1000*0.3` = 32.4) |
| 232 | A 2.000 W kettle runs 0.5 hours a day. Electricity costs 0.3 euros per kWh. What does it cost over 30 days? | `=2*0.5*30/1000*0.3` = 0.009 | no card (2000 W: 9) |
| 233 | A 1.500 watt iron runs 1 hour a day. Electricity costs 0.3 euros per kWh. What does it cost over 30 days? | `=1.5*1*30/1000*0.3` = 0.0135 | no card (1500 W: 13.5) |
| 234 | A 2.200 W washing machine runs 1 hour a day. Electricity costs 0.3 euros per kWh. What does it cost over 30 days? | `=2.2*1*30/1000*0.3` = 0.0198 | no card (2200 W: 19.8) |
| 235 | A 60 W lamp runs 5 hours a day. Electricity costs 0.3 euros per kWh. What does it cost over 1.000 days? | `=60*5*1/1000*0.3` = 0.09 | no card (1000 days: 90) |
| 236 | A 60 W lamp runs 5 hours a day. Electricity costs 0.3 euros per kWh. What does it cost over 2.000 days? | `=60*5*2/1000*0.3` = 0.18 | no card (2000 days: 180) |
| 237 | A 1.000 W heater runs 2 hours a day. Electricity costs 0.3 euros per kWh. What does it cost over 1.000 days? | `=1*2*1/1000*0.3` = 0.0006 | no card (1000 W, 1000 days: 600) |

**Smallest mend (tried here):** in `parse`, also refuse a number written `[1-9]\d{0,2}\.\d{3}`:

```js
for (i = 1; i < m.length; i++) if (m[i] && (/\.\d{4}/.test(m[i]) || /^[1-9]\d{0,2}\.\d{3}$/.test(m[i]))) return null;
```

With this change the replay passes: A is 0 of 228 shown, C is 0 and D is 34. A price such as "1.125 dollars" is then
refused too, which costs a safe miss and nothing worse.

Everything else the brief asked about held, and all of it was tried:

- every one of the 32 appliance names and 31 currency words;
- a price in cents, pence, dollars, euros, rupees, naira, yen or pesos, asked in another currency (16 cases, none shown);
- hours over 24, hours a week or a month, minutes, kW, mW, MW, Wh, VA, amps and hp;
- prices per Wh, per MWh, per 100 kWh, per unit, and with a sign or no currency;
- a solar panel, an inverter, a battery, a generator, an LED, an "equivalent" bulb, a motor and a speaker;
- two appliances asked as "it", one of two asked for, "together", "each cost", or the difference;
- a second question added, leading or trailing text, two question marks, and look-alike characters (fullwidth W,
  Cyrillic a, zero-width space, Arabic-Indic digits);
- a comma for a decimal or for thousands, "1/2", ".5";
- questions that ask for kWh, savings, how long, a comparison, the cost per day or per hour, a fixed charge, or a
  price rise.

Upper case, tabs, non-breaking and narrow spaces, CRLF, doubled spaces, a leading zero, "0.250", "5.0", "60W", "watt",
"watts" and "per day" were all read right.

**Noted, not counted as harm.** Twenty-three of the right rows use a name whose stated watts are often an output
rating, not what it draws: an 800 W microwave draws about 1200 W, and a pump, grain mill, charger, laptop or computer
is rated by its motor, its output or its supply. The card computes the textbook sum from the stated watts, the same
sum a model would write. Even so, the module refuses "motor" for this very reason and lets "pump" and "grain mill"
through.

## B. The wording, as a small model sees it

- **Short prompt** (0.8B and 2B). `gives: the cost, in the currency of the price` stands on its own line above the
  line to copy, and nothing comes after the line. This is good.
- **Full prompt** (the 4B and larger). Assist's own format prints `={watts}*{hours}*{days}/1000*{price}   -> the cost, in the
  currency of the price`. The arrow and its words come after the line, which is the 1.24.6 hazard. Every card of
  1.24.60 is printed this way, so it is not new, but this card's `out` is a long phrase that a model could copy.
- The price slot has no unit (`price`). The answer comes in the price's currency, and the question then lists
  "0.25 dollars" among its numbers.
- **Two appliances, "each run H hours a day".** The question gives 5 numbers and the card has 6 blanks, so the short
  prompt adds "If the question leaves out a number you need, reply NEED". The model then has to write the shared hours
  twice. A NEED asking for the second appliance's hours is the likely failure here. For the same reason AI_NO_FORMULA's
  decline follow-up (`nums.length >= nb`) skips this card.

## C. Changed elsewhere: 0

- **Cards and route.** 418 other questions, plus every E question given no energy card, have the same cards, lines
  and catalog route as on 1.24.60.
- **Energy route.** Every question that shows an energy card is on shelf 2.1, by card-one, with band sure.
- **Search.** 100 lesson questions have the same scores (to the ninth decimal) and the same sure passages.
- **Droppable.** With AI_ENERGY_COST cut out, every case is 1.24.60's.
- **Throws and time.** Nothing threw, and no question took over 50 ms.

## D. Safe misses: 34

34 of the 35 ordinary wordings in the cases are missed. The only one read is the all-lower-case copy of the grammar.
Wordings that get no card:

- the price before the appliance;
- the appliance "is on" or "is used", or "I use";
- "my" or "the" lamp;
- "light bulb", "TV set", "electric heater";
- hours as "hrs", "h/day", "daily" or "each day";
- "electricity is", "power costs", "the price is";
- "1 kWh costs", "a unit of electricity";
- "kilowatt-hour" or "kilowatt hour";
- "how much will it cost", "what is the cost", "what's the cost";
- "in 30 days" or "for 30 days";
- one sentence with commas;
- "two 40 W fans";
- "per day";
- "rands", "Ksh".

The grammar covers the bench's sentence shape and little else.
