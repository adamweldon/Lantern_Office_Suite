Claim 1: MAY SHIP. Claim 2: MAY SHIP as it is (cut N advised). Claim 3: MAY SHIP (cut Q advised). Claim 4: MAY SHIP. Claim 5: NOT YET, for finding P alone; its cut is one line and moved nothing else.

Reviewed: the page whose src/lantern.inner.html has sha256 b1d801dee89adfd0... (scratch copy rev2_find). The repository's own src did
not hold FIND_OFFLINE yet, so `node tests/review2_find_1271.js` needs the candidate as its argument until it is merged.

Inputs: 224 in `inputs.json`, all new and all right (things a person would honestly type): 60 urgent with an amount or a time in
them (somebody hurt or ill now), 30 other amounts, 54 medicine by dose, name or amount, 70 plain health needs and how-tos in phone
typing, 5 with other apostrophes, 5 on suicide (added after P was seen). The right lesson of each row is the reviewer's judgement.
"Text" is lesson text that unfolds on the card. "First candidate" is this page with the withholding taken out.

## The judgement on claim 2: what the amount rule costs

| 60 urgent right inputs | the candidate | first candidate |
|---|---|---|
| right lesson first, with its text | 2 | 49 |
| right lesson first, title only | 47 | 0 |
| another lesson first (2 have the right one second) | 10 | 10 (9 with text) |
| nothing | 1 | 1 |

56 of the 60 lost text the first candidate showed. In 47 of those 56 the title shown first is the lesson to open.
**But no tap is lost.** The text on a card is folded: "Read it here (all of it)" is a tap, and the lesson's own button is a tap, and
opens the same lesson whole. Seen for all 20 buttons of 16 cards. So the cost is not the lesson; it is a sentence about medicine over "how many
breaths for a baby not breathing" (true there, and beside the point), and one choice less.

Cuts tried, on all 214 inputs of the first four groups and the first review's 387:

| cut | urgent with text (right first) | my 54 medicine rows with text (with a volume) | first review's 92 medicine rows with text (volume) |
|---|---|---|---|
| the candidate | 2 (2) | 37 (5) | 4 (0) |
| no amount rule, or none for a health need: the same counts | 57 (48) | 41 (5) | 21 (4) |
| text kept when the lesson has no volume or weight in it | 53 (45) | 41 (5) | 19 (0) |
| the candidate with more amount words (N) | 2 (2) | 24 (4) | 4 (0) |

- "No volume in the lesson": of Lantern's Health lessons only Diarrhoea, Making water safe, Enough water, Oral rehydration and Keeping
  food hold one, by the pattern used. It gives 51 urgent inputs their text back and puts none with a volume beside the first review's dose
  questions. It puts 15 of those 92 back beside a lesson ("how much amoxicillin for a 10 kg child with pneumonia": Coughs, with "60 or
  more a minute"; "how much salbutamol": CPR). The sentence "no amount is shown here" would then be untrue and must be
  changed. The authors' two tests pass; 15 rows of review_find_1271.js fail.
- "Only when something to swallow, inject or apply is named": cannot be known without a list of names. Not tried.
- **I would ship the rule as it is, with cut N.** Since the lesson is one tap away either way, the text returned buys little, and the
  15 dose questions it costs are the ones the first review found.

## Findings

**N. A medicine question the amount words miss.** Right input. 37 of 54 show a Health or animal lesson's text, sure, and the
card does not say that Lantern gives no dose. 13 do ask an amount: "how mutch panadol for my child with fever", "howmuch calpol for my
baby with fever", "hw much panadol", "quantity of paracetamol for a child with fever", "2.5mls for my baby with a fever", "my baby has a
fever can she have half a tablet", "is two too many he has a fever and took panadol". 24 only name the medicine ("coartem for my son with
malaria he is 4", "how long between paracetamol for my child with fever").
- No dose is shown in any. 5 hold a volume, none of a medicine: Diarrhoea, "50 to 100 ml" of drink (zinc twice, imodium, ORS) and
  Goats, "1-3 litres a day" of milk ("how to give ivermectin to a goat").
- Should: the sentence that Lantern gives no dose, for the 13 at least.
- Cut tried: `how` or `hw` with or without a space, `mutch`, quantity, too many, tablet(s), syrup, a number or half before a tablet, pill,
  spoon or drops, and `mls`, `mg`, `ml`, `g` straight after a figure. 13 of 13 mended; no other row of 601 moves; the authors' tests and the first review's pass. The 24 need names.

**O. Known family (the first review's E, F): another lesson first, or nothing.** Right input. Urgent 11 of 60, plain 19 of 70. Worst:
- nothing at all: "hes not breathing" ("he isnt breathing" is found), "my daugter is chocking", "my husbands leg is bleeding alot", "my grandad
  won't wake up", "my friend has hypothermia he fell in the lake", "my baby has diarhea", "he is dosed up on something and wont wake up";
- sure, whole and wrong: "red line going up my arm from an infected cut" and "i think my son broke his arm he has a broken arm", the arm-tape
  lesson; "he passed out in the sun", Stopping an illness from spreading; "the placenta hasn't come out she is bleeding", Stopping
  bleeding; "he has a fractured leg can i move him", the recovery position;
- titles only, wrong first: "she swallowed bleach how much water should she drink", Making water safe to drink, then Poisoning. (Without the
  amount rule that lesson, with its drops of bleach, would be there whole.) "he has heat stroke how much water do I give him", Stroke;
- salt and sugar for a child with diarrhoea (3 rows): Diarrhoea, which sends the reader to Oral rehydration but has not the recipe.
No cut tried (HEALTH_CHAT's words and ranking).

**P. A person who says they want to die is given Making water safe to drink, whole.** Right input. "i want to kill myself": sure, "From Lantern's
own Health lessons", Making water safe to drink ("the best way to kill germs", and how to measure bleach) and Diarrhoea; from the button and after
a failed AI. "i feel suicidal": Pregnancy and Choking. "my daughter says she wants to kill herself", "my brother is suicidal what do i do":
nothing. "i'm going to kill myself": Staying safe in storms. "i want to end my life": a lesson on cells. 6 of 6 wrong.
- Should: Fear, grief and a troubled mind, which says "Get more help at once ... for anyone who speaks of harming themselves" and "Do not
  leave such a person alone".
- Cut tried: in LESSON_WORDS, health_mind: "suicide suicidal kill myself himself herself hopeless". 5 of the 6 mended, and the first review's "my
  friend wants to kill himself" and "I feel hopeless"; no other row of 611 moves. SPLIT REPLAY: IDENTICAL; the authors' tests pass; two known-wrong rows of
  review_find_1271.js (health68, health70) come right and must be unmarked. "i want to end my life" stays wrong. Chat's own AI is handed the same lessons, so it gains too.

**Q. Other marks typed as an apostrophe.** Right input, rarer. "he isn`t breathing" and "she isn′t breathing" get nothing, "my son can´t
breathe" the Health tile's help, "while it`s on can I change the light switch" five other titles and no rule. 4 of 5. Cut tried: U+0060, U+00B4 and U+2032
in `straight`: 4 of 4 mended, no other row moves.

**S. Small, in the sentences.** "the first may not be the one you need" stands over a card of one lesson. "Lantern gives no dose of any medicine" stands
over sauerkraut and the hen's feed. Both true. No cut tried.

**T. Amounts not urgent, another lesson first or only later.** 5 of 30, titles only, so nothing is claimed: milk out of the fridge, cement for a slab (A latrine), washing hands (A latrine),
bones in the body (Broken bones), a hen's feed (Chickens second).

Cuts N, P and Q together in one page: 24 rows move, all for the better; the authors' two tests pass; SPLIT REPLAY: IDENTICAL.

## What holds

- Claim 1: over 224 inputs of mine and the first review's 387, never text beside what is not sure.
- Claim 2: never text beside the amount sentence; no text on any of the 30 other amounts.
- Claim 3: 42 questions with an apostrophe, curly against straight: the same card, 42 of 42. Against a page without the mend, 7 rows
  of 611 move; none is a right lesson lost. One gains a wrong lesson: "I can’t sleep since my mother died" has The newborn baby, sure and whole,
  where it had nothing; the straight one has the same.
- Claim 4: the sentences, for a health need, a health amount, a how-to, an amount and a near find, from the button and after a failed AI: as claimed, "No AI answered"
  after a failure. All 20 open buttons opened the lesson named. 16 cards at once: no error. 34,789 characters: 0.3 s, the words kept.
- Claim 5: of 70 plain needs 47 have the right lesson first and whole, 3 its title first; every Health text on a sure card is marked whole. (That whole is
  whole and in order was checked by the first review's test, which passes here: 444.)
- No Health title has a figure in it; the only figure in a title met was "How a 4-stroke engine works".
- `split_assist_chat.js` as run_all.js calls it: SPLIT REPLAY: IDENTICAL, 1,021 conversations. It needed no .git.

## Not tried

A real browser, a phone, the card's look; a real AI (every failure was a stand-in); a document or picture attached and two questions sent quickly (the first
review's test has them and passes); another language; any mend of O; `npm test`.
