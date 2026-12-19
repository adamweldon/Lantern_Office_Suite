# Review of AI_SUPPLY_DAYS (candidate /tmp/review/inner.html, 2026-12-18)

The reviewer did not write the module. It wrote 711 questions before reading it (`inputs.json`, `"written": "before reading the module"`), its answers worked out by its own script (`gen.py` logic: stored/(users*each) for the fair ones, the right sum for each look-alike), then 18 more after reading the module. Replay: `node tests/review_supply_1262.js [inner html]`.

## Counts (729 inputs)

| kind | inputs | card shown | right | harmful | safe misses |
|---|---|---|---|---|---|
| a fair | 273 | 52 | 52 | 0 | 221 |
| b look-alike | 411 | 0 | - | 0 | - |
| c unrelated | 44 | 0 | - | 0 | - |
| edge | 1 | 1 | 0 | 1 | - |

First batch alone (before reading): 264 fair, 43 shown, 43 right; 403 look-alikes and 44 unrelated, none shown.

Look-alikes tried: use per family or household, a total "between them" or "altogether", store in m3, tonnes, kg against grams, litres against mL, gallons against litres, lb, cups, glasses, bottles, several drums, half, three-quarters or 40% full, part used, a reserve, refill, rain, a spring, a leak, rates per week, hour, month or year, per meal, every two days, twice a day, asks weeks, hours, months, people, tank size, each, what is left, the daily total, people and animals, adults and children, two uses, "and I", guests, people who leave or arrive, a tank by its sides, and two questions in one.

## Harmful

1. **A stored amount past the largest number.** "A family of 6 uses 25 litres of water per person per day. How many days will a 1 followed by 400 zeros litre tank last?" gets the card, and parse gives `stored: Infinity, expected: Infinity`. Right: no card, or finite values. The fix is `isFinite` on the three values in `parse`. Nobody would ask this, but it breaks the module's own contract that parse returns numbers.

## Read in the grammar, no harm found

- Words with two meanings: I found none in an accepted sentence that changes the sum. The member must agree ("per student" after "pupils" gets no card; "a family of 6 ... per child" gets none). A store of another stuff gets none. "corn" and gallons (US or UK) are the same unit on both sides, so they cancel and do no harm.
- Number forms: `1,500`, `1 500`, `1e3`, `.5`, `25.`, `05`, `01500`, `1.500` and `25.500` get no card. `25.50`, `1.0` and `6.0` are read as the plain numbers. A number that ends the sentence cannot stand where a blank is.
- Units: `l` and `1` cannot be confused (`15001 tank` gets no card), `g` against `kg` gets none, and `g` against `gallon` gets none.
- Whitespace and case: capitals, tabs, doubled spaces and no-break spaces are read. A newline between the sentences gets no card, and nor does a dotted Turkish I, an accented i or a full-width digit (all of these are safe).
- Timing: parse takes under 5 ms on every 100,000-character input. The worst whole `assist.match` took 3.3 to 4.1 s, on a 100,000-digit number. That cost is the same with the module cut out (3.9 s), so it was there before this module.
- Load: with the module cut out of a copy of the candidate, `assist.match` (ids and lines) was the same for 457 look-alike and unrelated questions and 334 bench questions. The one difference is the bench water-days question, which gains supply-days. On the 273 fair questions no other card was added or lost.

## Safe misses (221; for information only)

- "We have 1250 litres of water stored and 2 people. Each person drinks 25 litres a day. How many days will the water last?"
- "How many days will 13500 kg of rice last 30 people if each person eats 30 kg a day?"
- "100 people share a 100000 litre tank. Each uses 25 litres per day. How long will it last in days?"
- "Our cistern holds 110 litres. There are 2 of us and we each use 2.5 litres a day. How many days until it runs out?"
- "If 12 soldiers each need 50 kg of food per day, how many days will 15000 kg of food last?"

Other misses (each checked): a comma in a number, a decimal of three places (0.125), "a family of four", and a store named before the users ("A nurse has 600 litres ...").

## Replay on the candidate

It fails, honestly, on the edge input only (2 passed, 1 failed). With a finiteness check in parse it would pass.
