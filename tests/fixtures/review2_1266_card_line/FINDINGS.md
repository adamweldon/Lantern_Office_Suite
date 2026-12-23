# Second review of AI_CARD_LINE (order h1b, 1.24.66)

30,445 made-up replies (trips, stores, dozens, running costs, ORS, bleach, and questions that only look like them). Every
reply the module reads, and one in eight of the rest, went through `Lantern.assist.solve` with the module and with it cut
out. 4,817 of them are kept in `inputs.json`: all that differed or were read in part, and a sample of the rest. Then 33,617 questions
made from 14 plain ones by putting in, taking out, changing or exchanging one word, put to `Lantern.aiCardLine.read`.
No model ran. Four replies were also driven through Chat (`CHAT.converse`): it does as Assist does.

| counted | |
|---|---|
| wrong lines handed back | 0 of 759 |
| wrong replies no longer questioned | 1,110 (findings 1 to 4) |
| right replies newly sent back | 0 |

1.24.65 questioned all 1,110 once, and in Chat warned the person if the reply stayed the same. It did so because of the
typed number, not because it saw the fault, and the same wrong unit with no number typed under the line passes on both
versions. What is new is the silence.

1. **ORS: the other substance is wrong, and nothing is said.** 393 rows.
   "How much sugar do I need for 3 litres of ORS?", `=6*3`, `=2*3`, `=18`, "{result} level teaspoons of sugar and {ANS2}
   level teaspoons of salt": 18 and 6. Right: 18 and 1.5. Four times the salt, for a child with diarrhoea. The same with no
   middle line ("18 level teaspoons of sugar and 9 level teaspoons of salt"). Cause: when the last number agrees, `given`
   is asked only of the text up to the recipe's line and `unused` is not asked at all, so the lines between are never
   looked at; and the ANSWER is not read. 1.24.65 named the 2, or the unused step.
2. **ORS: the right number of the wrong thing.** 648 rows. "How much salt do I need for 3 litres of ORS?", `=0.5*3`,
   `=1.5`, "{result} tablespoons of salt" (three times too much); also cups, grams, kg, ml, "teaspoons of sugar" for salt,
   and "teaspoons per litre" of the whole amount. `ctx.parsed.answer` is there to be read.
3. **A line between, on the other cards.** 16 rows. Bleach: `=2*5`, `=8*5`, `=10`, "{result} drops, or {ANS2} drops if it is
   cloudy": 40 for 20. A trip: `=150/60`, `=150*0.08`, `=2.5`, "{result} hours and burns {ANS2} litres". Same cause as 1.
4. **The wrong unit on the other cards.** 53 rows. `=5/4*60`, `=75`, "{result} hours"; 1728 cents said as dollars; a cost said
   as kWh. Milder: a person is likely to notice.
5. **Bleach is only ever changed for the worse or by chance.** With no line between, 1.24.65 already does not question a
   right number of drops, and no such reply differs. The branch acts only on replies with a line between (finding 3).
6. **The unit is lost in the line handed back** for stores, dozens and running costs: "ANSWER: {result}", so a price asked
   in cents is shown as "180". The number is right. Mild.
7. **"go into" is not read.** "How many level teaspoons of salt go into 3 litres of ... (ORS)?" is left as 1.24.65. Safe.
8. **Hours and minutes.** `=7/3`, `=20`, "2 hours and {result} minutes" is right, and is handed `=7/3` (5 rows). 1.24.65 sent
   it back too, and the line is right. Mild.

What held: the four grammars and the ORS and bleach sentences. Of the 33,617 changed questions 38 were still read, and in
all 38 the line is still right (numbers changed places, "per day" for "a day"). Other volumes, ml, gallons, cups, quarts,
"per litre", a child, half strength, sugar and salt together, other strengths of bleach, cloudy, river and cold water,
teaspoons and ml of bleach: none is read. A wrong amount typed under an ORS or bleach line is never taken as agreeing,
and no health line is ever handed back.

A mend that would answer 1 to 4: agree only when the typed number stands directly under the line, and the ANSWER has no
other number and no unit but the card's own (for ORS: teaspoons, of the substance asked, not "per litre"); else as 1.24.65.
