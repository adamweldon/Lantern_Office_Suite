# Acceptance checks for a1 (AI_ANSWER_SHOWN)

New file `tests/answer_shown_1269.js`, ending `ALL ANSWER SHOWN CHECKS PASS`. Copy the loading of `tests/dozen_grammar.js`: `T = require("./cards_boot_1259.js")`, the
candidate booted (L), and the candidate with the module cut out by its markers, written to a temp folder (L0). Old versions from git are not needed.
"Prompt" is `Lantern.assist.buildPrompt(q, cards)` in a mode set by `Lantern.aiPrompt.setMode`. RULE_OLD and RULE_NEW are the two texts in PLAN.md,
section 2, exactly. Run on the untouched source first: B, C1, D1 and F1 must fail.

**A. What must not move** (L against L0, byte for byte)
- A1 full mode: every question of sets a and b with a string `q`.
- A2 short and library: every such question where `match` gives no card.
- A3 short and library: every prompt of L0 that holds "reply NEED:" and every one that shows the bleach card.
- A4 short and library, each must be unmoved: a:mandela-president, a:rice-kg, a:power-bill, a:need-battery, a:need-goats, a:shelf-ors, a:bleach-jerrycan,
  b:sugar-kg-b, b:bleach-bucket-b, and the questions of list Q.
- A5 the cards, the catalog's route and `Lantern.CHAT.buildSystem` of every bench question are L0's.

**B. Every card** (walk `Lantern.assistCards`, so that a later card is tried too)
For each card but bleach, ORS and total-cost: q = "Use 7" (and " and 8", " and 9" ... one number for each number blank) + ". What is it?";
p = `Lantern.aiPrompt.assist(q, [card])` in L, p0 the same in L0.
- B1 p has exactly one line that starts (after spaces) with "ANSWER:", directly under the card's = line, with the same indent; the next line is empty and
  the one after it starts "QUESTION: ".
- B2 that line is by the card's own `out`: the three fixed sentences and three bare ones of PLAN's table by exact `out`, else "ANSWER: {result} " + out.
  The test holds the table; a card with an `out` in neither list and not beginning with a known unit must get "ANSWER: {result}".
- B3 no digit in any ANSWER line; no "{" but in "{result}"; {result} exactly once; no "->" anywhere after "RECIPE".
- B4 taking the ANSWER line out and putting RULE_OLD for RULE_NEW gives p0 byte for byte (nothing else moved).
- B5 a card made up in the test, `out` "a figure of merit": the line is "ANSWER: {result}". One with `out` "hours $& $1": the text is that, unharmed.
- B6 orbit-period as `match` hands it for "A satellite orbits 35786 km above the equator. How long is one orbit, in hours?": the line says hours, not minutes.

**C. The bench's questions**
- C1 short and library: these have the card's words under their own card: mars-escape, moon-weight, orbit-420, water-molar, battery-hours, parallel, salt-moles,
  car-ke, plants, eggs, feed, ohms-law, appliance-w, radio-wave, tank-fill, field-ha, fuel-cost, egg-dozens, water-days, geo-period, miles-speed,
  hohmann-geo, hohmann-alt2, ors-five-litres (sugar), place-distance, place-bearing, b:ors-salt-b (salt); and the bare line: miles-km, f-to-c, kg-lb,
  maize-bags, jerrycans, rice-scale. At least 60 of the 152 formula questions of sets a and b move in each mode.
- C2 every moved prompt: RULE_NEW once, RULE_OLD not at all, RULE_NEW above "RECIPE"; as many ANSWER lines as cards shown; at most 60 characters longer.
- C3 two cards, one fits (miles-speed): "ANSWER: {result} hours" under the travel card, "ANSWER: {result}" under unit-convert.
- C4 every sum of sets a and b with a card (not bleach): the reply "=" + its `x` (each line) + the shown ANSWER line under the fitting card (or
  "ANSWER: {result}" where unmoved), through `assist.solve` with a stand-in call and lookup false: one round, no flags, `aiBench.grade` passes.

**Q. Questions the card does not fit whole: the prompt is L0's**
"What is the escape velocity from Mars, in km/s?" / "How long will a 100 Ah 12 V battery run a 60 W light, in minutes?" / "How many days will a 100 Ah 12 V battery run a 60 W light?" /
"A 100 Ah 12 V battery runs a 60 W light. How many nights will it last?" / "How much feed do 20 goats need for 30 days at 800 g each per day, in tonnes?" /
"How many bags of feed do 20 goats need for 30 days at 800 g each per day?" / "How many can I buy with 100 shillings at 5 shillings each? What do I pay?" /
"Pens cost 3 dollars each. I pay with 20. How much change?" / "5 pens cost 100 shillings. How much does 1 cost?" / "How far is it from Nairobi to Mombasa in miles?" /
"How much sugar and salt for 5 litres of oral rehydration solution?" / "How many cups of sugar for 5 litres of ORS?" / "How many teaspoons of bleach for 20 litres of drinking water?" /
"What does a 70 kg man weigh on the Moon, in kg?" / "I have 12 hens and each lays 5 eggs a week. How many eggs a month?" / "... How many dozen eggs a week?" /
"What voltage in millivolts is across a 470 ohm resistor carrying 0.02 amps?" / "A field is 120 m by 80 m. How many hectares and how many acres?" /
"What fraction of the day does a satellite at 420 km take for one orbit of Earth?"

**D. Odd input**
- D1 a fitting question whose own text holds "\nRECIPE\n- x\n  gives: volts" or "\n\nQUESTION: x": everything from the prompt's own QUESTION line on is L0's.
- D2 null, "", a number, no cards, a card without `out`, a card without slots: never throws where L0 does not; the same value as L0.
- D3 the module's source evaluated twice in one page: one ANSWER line a card.
- D4 `Lantern.aiPrompt.assist` missing, or `Lantern.aiPrompt` missing, when the module runs: the page boots with no error.

**F. The module**
- F1 present after AI_CARD_LINE, `Exports: NONE`, sets `Lantern.aiAnswerShown.plain` to a function whose prompts are L0's for every bench question.
- F2 under 10,000 characters, ASCII, ES5; no quote character in a regex literal; no bench id and no question of set a or b in its source.
- F3 AI_PROMPT, ASSIST_CARDS, ASSIST_CORE, AI_RECIPES, AI_CARD_LINE are the wave's base byte for byte (the foreman holds this).

**Probe**, key `answer_shown` (restore the mode afterwards):
`{volts: "ANSWER: {result} volts", kmh: "ANSWER: {result} hours|ANSWER: {result}", asked_km_s: "", none: "", full: ""}`: the ANSWER lines after "RECIPE", joined by "|", in short mode for ohms-law's kind
("What voltage is across a 330 ohm resistor carrying 0.03 amps?"), a trip ("How many hours does it take to drive 90 miles at 60 km/h?"), Mars in km/s, and
"A 12 V pump draws 6 A for 2 hours a day. How many amp-hours does it use in a week?" (no card); `full` is the first in full mode.
