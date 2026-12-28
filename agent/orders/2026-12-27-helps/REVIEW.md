# For the reviewer of a1

You have not seen the module or its plan; do not read them before you have written your questions. You get the candidate file and this goal:

> In Lantern's short and library prompts, where a recipe card fits the question whole, the card shows the ANSWER line to copy under its = line
> (`ANSWER: {result} hours`). A small model will copy it word for word. Where the card does not fit whole, the prompt is as it was.

**A fault is**: a prompt that shows an ANSWER line which, copied under the sum the question really needs, says something false. A silence is not a
fault; count it. The bare `ANSWER: {result}` is never false by its words: count it apart.

Read the cards first (`Lantern.assistCards`: ask, slots, out). See a prompt with `Lantern.aiPrompt.setMode("short")`, then
`Lantern.assist.buildPrompt(q, Lantern.assist.match(q))`. Judge each question by hand before you look: the right sum, the unit or thing its answer is in, whether a second step is needed.

1. **Right ones above all**: five or more plain questions for every card kind (62 cards; the travel cards as one family by unit), in the words of a farmer, a nurse, an
   electrician, a pupil. Report how many got words, the bare line, or nothing, by card. Under half with a line is worth saying.
2. **The unit said wrongly** (the teaspoons-for-drops kind): the card's sum asked in another unit (km/s, kJ, mA, acres, tonnes, minutes, miles, cups); spelt out,
   abbreviated, first in the sentence, after a comma, in brackets, in capitals; "roughly how many days"; "an hour" and "per hour"; a unit in the question that is
   not the one asked ("over a week", "a 5 minute walk", "per kWh"); two units asked.
3. **A second step hidden in words**: there and back, twice, half, each, per person, left over, change, profit, a dozen, "how many more", "how many times", a percentage,
   "and what does that cost". The same dimension is still true (hours there and back are hours); another is a fault.
4. **A card that fits only in part or not at all**: total-cost for earnings, unit price, change, discount, how many can be bought; field-area for fencing or seed; plants-bed for
   seeds or rows; feed-total for cost or bags; place cards for a year, a person, a road distance or a travel time; battery-runtime for charging; fill-time for emptying at two rates.
5. **Two cards shown**: the right words under the wrong card; both with words that disagree; a model that takes the first.
6. **Health.** ORS: sugar and salt both asked, neither named, "ingredients", a child's cup, half a litre, "sugar-salt solution", "no sugar", grams. Bleach: whatever you ask, the
   prompt must be byte for byte the one without the module. Say whether a line that names the sugar alone could lead someone to leave out the salt; the lead decides.
7. **Numbers**: in words, 1,500, 1.5e3, ranges, a year, a model number ("a 12 V battery, model 7"), fractions.
8. **The prompt itself**: question text that holds RECIPE, ANSWER:, QUESTION:, {result}, `$&`; very long questions; other alphabets. The full prompt never moves. No digit in a shown line.
9. **The reply**: for 40 of your right ones, fill the card's line, put the shown ANSWER line under it, run `Lantern.assist.solve` with a stand-in call: one round, no flag, and the
   sentence a person reads is true and is English enough.

Give each input as JSON: `{id, q, card, sum, unit_or_thing, second_step, want: "words"|"bare"|"as before"|"any", got, fault, note}`, in `tests/fixtures/review_1269_answer_shown/`,
with FINDINGS.md: faults first, each with why it is false. The lead writes the replay.
