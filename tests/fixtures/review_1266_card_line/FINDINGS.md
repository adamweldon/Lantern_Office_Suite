# Review of AI_CARD_LINE (order h1, 1.24.66)

8,267 replies to 1,588 made-up questions (`inputs.json`), each put through `Lantern.assist.solve` with the module and with
it cut out. 753 rows (396 questions) are wrong on the candidate. No model ran: the replies are made up, a line and a
number typed under it. Chat was not driven; it reads the same checks and the same words hook.

On 1.24.65 the replies of findings 1 to 8 were already sent back, with the old words ("worked out but never used ...").
So no right reply is NEWLY sent back. What is new is that Lantern now says the wrong line is "your recipe line", gives
its value, tells the model to leave its own number out, and hands the wrong line over to copy. Copied, it is no longer
questioned, so the person sees a wrong answer with no doubt beside it.

The cause of 1 to 8 is one thing: `wordsRead` asks whether every word is known to the card, not what the sentence says.
A known word in another order is another question.

1. **Two things bought.** "A radio costs 60 dollars and a lamp costs 45 dollars. How much do I pay?", `=60*45`, `=105`.
   Handed back: `=60*45`, 2700. Right: 105. The same for money left ("I have 100 pesos and spend 12 pesos"), what is still
   needed, and the price of one ("5 items cost 60 pesos. What is the price of one item?": 300 for 12). 262 rows, total-cost.
2. **Two kinds of animal.** "How much feed do 20 goats and 25 sheep need per day at 800 g each, in kg?",
   `=FEEDKG(20,25,800)`, `=36`. Handed back: 400 kg. Right: 36. The sheep are read as days. 68 rows handed; in 30 more the
   model typed 400 itself, and that is now accepted where 1.24.65 questioned it.
3. **The missing resistor.** "What resistance do I need in parallel to a 12 ohm resistor to get a combined resistance of
   8 ohm?" Handed back: 4.8. Right: 24. In series, 100 to make 1160: 1260 for 1060. 142 rows handed, 5 accepted.
4. **An antenna.** "How long an antenna do I need for a 100 MHz radio?" Handed back: the whole wave, 2.998 m. A half-wave
   dipole is about 1.43 m. 45 rows. A person cuts wire to this.
5. **Eggs.** "12 hens lay 60 eggs a week. How many eggs per hen per week?" Handed back: 720. Right: 5. Also "My hens lay 60
   eggs a week and I take 15": 900 for 45. 66 rows.
6. **Feed for one animal.** "How much feed per goat do 12 goats need for 35 days at 800 g per day, in kg?" 336 for 28.
   16 rows handed, 14 newly accepted.
7. **The length of an orbit.** "How long is an orbit at 400 km altitude?" may ask for the path; minutes are handed back
   over a typed 42,544 km. 25 rows. Mild: the question can be read both ways.
8. **"How many 5 km are in a mile?"** Handed back: 3.1. Right: 0.32. 14 rows. Rare.
9. **NEED is still offered** beside the recipe's line for wavelength and orbit-period: AI_CHECKS has a doubt of its own
   there, so the old words go out with both. Same rounds as 1.24.65, and the line in them is right. Mild.
10. **A question that can be read two ways:** "20 goats need 800 g of feed per day. How much feed do the goats need for 25
   days?" 20 kg if the 800 g is for all, 400 kg if for each. The card's line is handed back as the right one. For a ruling.

The 66 rows of the family "by hand" are more of the same, and are not in the counts above.

What held:
- travel, supply, dozens, energy (the closed grammars): 1,989 plain replies, every line handed back right; 888 replies to
  questions that only look like theirs (a round trip, a stop, minutes for hours, whole days, a part off, a fee): all as with
  the module cut out.
- battery-runtime, field-area, kinetic, the Ohm's law cards: no wrong line found. unit-convert: only finding 8.
- ORS and bleach: a right number is no longer questioned; no line handed back; no wrong line accepted.
- No round added in 8,267 replies. 1,610 right lines handed back, all copied by the stand-in to the right end with no doubt
  left. The two lines stand last with nothing after them. Cut out, all 8,267 are word for word as on 1.24.65.
