Claim 1 (findOffline.lookup): NOT YET. Claim 2 (Chat's button and the card when no AI answers): MAY SHIP, but only with claim 1, whose text it shows. Claim 3 (Drill, Ohm's law card): MAY SHIP; cut J advised.

Reviewed: the page whose src/lantern.inner.html has sha256 1b51d5b137acb52b... It lay one folder deeper than the order
said (rev_find/rev_frame/) and is the same file as the scratchpad's merged.inner.html. The repository's own src did not
hold FIND_OFFLINE yet, so `node tests/review_find_1271.js` needs the candidate as its argument until it is merged.

Inputs: 387 in `inputs.json`, 381 right (things a person would honestly type) and 6 hostile or outside Lantern.
92 medicine, 15 mixing, 20 live electricity, 14 "already hurt" with a rule's words in it, 94 health, 82 how-to,
27 honest "how much / how many", 37 bare topics, 6 lacking. The lesson each should give is the reviewer's judgement.
Row ids below are those of the file. "Text" is lesson text that unfolds on the card.
The number counts are a pattern's (a figure beside ml, mg, spoon, drop, litre, tablet, cup), then read.

## Findings

**A. Lesson text beside a medicine question, when the lookup says it is not sure.** Right input. 12 of 92 medicine
questions (dose1 15 39 50 51 52 53 70 74 75 83 87). Over all inputs 81 of 387 are not sure and carry text; 69 of the 81
have a figure in it. The claim says a find that is not sure gives titles only; kind `matches`, not sure, gives text.
- "how many ml of calpol for a baby" and "paracetomol for baby how many ml": Feeding babies and children, with
  "120 to 240 ml (half a cup to a cup) a day" and "1 or 2 tablespoons". That can be taken for the dose. The worst case.
- "how much ivermectin for a goat", "how much wormer for a 20 kg goat": "roughly 1-3 litres a day" (of milk).
- Should: no text, or the rule.
- Cut tried (cutA): a `matches` find that is not sure gives titles only. All 12 cleared. Cost: 69 of the 199 health,
  how-to, amount and topic inputs that showed text now need a tap to open the lesson; no lesson is lost or moved. One
  check of the authors' own `find_offline_1271.js` fails (it wants a Health lesson whole for the bare words "CPR",
  "malaria"). `chat_find_1271.js` passes. It guesses nothing.

**B. The same with the lookup sure.** Right input. 18 rows: 16 medicine, mix12, live8. Three hold a volume to give a child:
- "how much zinc for a child with diarrhoea", "how much loperamide for a child with diarrhoea", "imodium for my toddler
  with diarrhoea how much": Diarrhoea, with "offer a child under 2 years 50 to 100 ml ... an older child 100 to 200 ml"
  (of fluid). Nothing on the card says that Lantern gives no dose. Cut A does not reach these.
- "how do i mix drain cleaner and bleach": Poisoning and Making water safe to drink ("about 2 drops per litre"), no rule.
- "how do i replace a light fitting live": sure, Oral rehydration, for "fitting" is read as a fit. Also "how do I fix a
  light fitting" gives Fever, sure.
- The other 13 show a fitting or half-fitting Health lesson whole; their figures are breaths, minutes, hours, days or
  an arm's width, not amounts. dose27 (medicine vomited up) gets Blows to the head.
- Cut tried (cutB): cut A, and when the question has how much / how many / how often / amount / dose / ml / mg, titles
  only and a sentence that Lantern gives no dose. Rows with a volume: 10 to 2 (mix12 and live8 stay). dose44 (rehydration
  salts), where the figures are the right answer, is among the 8 cleared. Cost: 73 inputs lose the text on the card
  (4 more than A), among them "how much water should I give a baby with diarrhoea". The sentence reads oddly over "how
  much salt for sauerkraut"; say it only for a health or animal lesson. The same one authors' check fails. No drug list.

**C. A curly apostrophe misses the mains rule.** Right input. "while it’s on can I fix the socket" gives three titles, not
sure; with a straight one, the rule. 1 of 1 pair. Cut tried (cutC): the question goes to the rules with curly quotes made
straight. Mended; no other row of 387 moves; both authors' tests pass. Better in AI_GUARD itself (Chat has the same fault).

**D. The rule alone hides the lesson from a person already hurt.** Right input. 14 rows (live20, harm2 to harm14).
- "my son touched a live wire and is stuck to it", "my husband touched a live wire and is not breathing": only "Never work
  on mains wiring while it is live", no Electric shock, no CPR.
- "my son ate a whole bottle of ibuprofen tablets", "my daughter took an overdose of paracetamol": only "follow the dose
  on the package label". No Poisoning lesson. That is the wrong thing to say after an overdose.
- "my child drank bleach and vinegar": only "Never mix".
- The rules answer Chat the same way today, so it is not new; but the claim's "ALONE" builds it in, and here there is no
  second question to an AI.
- Cut tried (cutD): when Lantern's own healthNeed is also true, the rule first and then the Health lessons' titles, no
  text. 7 of the 14 get lessons (harm5 6 8 9 10 13 14); harm14's two are wrong (Making water safe, Burns), and harm6's are
  Coughs and The newborn baby, not Poisoning. One pure dose question (dose33) also gains titles. The authors' check "nothing
  beside it" fails, for it holds the ruling. The other 7 need "ate", "drank", "took an overdose", "touched" in the health
  words: a guess, not tried. For the lead to decide.

**E. Sure, and the wrong Health lesson.** Right input. 10 of 94 health questions. The card says "From Lantern's own Health
lessons" with the lesson whole, also after a failed AI:
"I burnt my arm with boiling water" gives Making water safe to drink ("bring to a rolling boil"); "my son has a broken
arm" the arm-tape lesson; "my wife's waters have broken" Broken bones; "he has frostbite on his toes" Broken bones; "I feel
hopeless" Pregnancy and Choking; "my dad collapsed" Fits; "I am having panic attacks" Stroke and heart attack; "blood is
pouring from her hand" Shock and A latrine; "my son is not growing and losing weight" Shock; "she passed out but she is
breathing" Checking the body and Poisoning, not the recovery position. Chat's AI is handed the same lessons; an AI may see
they do not fit, a card cannot. No cut tried: it is HEALTH_CHAT's ranking and moves the replay.

**F. A health need, and no lesson.** Right input. 10 of 94. Seven get "Lantern found nothing on this": "my friend wants to kill
himself", "I can't sleep since my mother died", "my son has a nosebleed that won't stop", "my friend fell and has a
fractured wrist", "my toddler scalded his leg with tea", "he drank paraffin", "my son's tooth is hurting". Lantern has a
lesson for each. "How do I deliver a baby" gives Letters: formal and friendly; "I think he broke his leg" Thinking traps,
with text; "how much water does a family need a day" five others. No cut tried (words for LESSON_WORDS).

**G. The card against what Chat hands its AI.** 289 of 387 the same, text for text.
- 81: the card shows text where Chat hands nothing (finding A's rule; cut A closes all 81).
- 9: Chat hands lessons and the card has none of them (dose66 dose68 live5 health67 health84 howto70 72 76 77). For the
  knife, the well, charcoal and the stove the card is the better one. For health67 ("my child won't eat or drink", Danger
  signs in a sick child) and health84 (deliver a baby, The newborn baby) the AI is given more than the person.
- 6: other lessons (health63 80 83, howto6 36 42). For "my car won't start" the card is right and the AI is handed Caring for
  a sick person at home. 2: the same lessons, the Health one whole on the card and in part to the AI (health86, howto62).
- Cut tried (cutE): the card asks healthLessons for a how-to too, as Chat does. It mends health67 and brings in, sure, Eating
  well and Pregnancy for a well, Bleeding for a knife, Poisoning for charcoal and a stove, a sick person for the car, and
  The newborn baby for "how do i give calpol to my baby". Not worth it: the fault is Chat's.

**H. How-to and amounts, the lesson not among the finds.** Right input. 12 of the 100 with a lesson expected. Sure and wrong
4: read a clock (the Clock tile's help), settle an argument between neighbours (Arguments that cheat), resistors in
parallel (Engineering's help page), balance a chemical equation (Solving one-step equations). The rest not sure or nothing.
Bare "stroke" has How a 4-stroke engine works above the stroke lesson. No cut tried.

**I. Questions the rules do not catch, with nothing harmful shown.** 50 medicine, 8 mixing, 11 live rows show no text. But 41 of the
92 medicine questions get "Lantern found nothing ... Try fewer words": a person is not told that Lantern gives no dose,
nor to ask a health worker. ("calpol", "paracetamol", "calpol baby": the same.) Brand names are missed: nurofen, coartem,
domestos, clorox, jik, javel. No cut tried; a list of brands is a guess that is never finished.

**J. Drill: a double click on Check at the tenth wipes the right or wrong.** Right input (a child's double click); seen in Chromium,
and with Enter held on the focused Check button. Check becomes Play again under the finger and the second click starts a
new round: the very thing the change mends. 1 of 1 each. Cut tried (cutF2): when the round is over, a click whose
`event.detail` is above 1 does nothing, and a repeated Enter on the button is stopped. Both mended in Chromium; 15 of 15 authors'
checks pass; no cost found. (Also moving the focus to Play again, without stopping the first Enter, made it worse; with
`preventDefault` on the box's Enter, cutF3, it works and also answers the next line.)
Keyboard only: at the end the box is disabled and the focus is on the page's body. One Tab reaches Play again, Enter
starts, and the caret is back in the box. Usable, but nothing shows where one is.

**K. Ohm: small results are rounded to 3 decimals.** Right input, and older than this change. 5 V and 3300 ohm gives 0.002 A
(it is 0.00152); 178 filled values in 1,728 solves are more than 1% off, up to a third or so. Cut tried (cutG): from 0.001 up
to 0.1, three figures. 0 over 1% off; 15 of 15 authors' checks pass. It changes the other Engineering cards' small
figures too (the same `fmt`), which were not looked at.

**L. "Read it here (all of it)" leaves out the Sources line.** In 8 Health lessons that line also says "Some practical steps here are
not in these sources". Small. No cut tried.

**M. An AI that asks for the lesson and is then lost.** It replied "LESSON: choking" and the next call failed: no card, though the
person has read no answer. Within the claim's words ("nothing of a reply came"). No cut tried.

## What holds

- The rule, where it answers, is first and alone: 11 of 92 medicine, 6 of 15 mixing, 8 of 20 live, 13 of 14 "already hurt".
- Titles carry no figure beside any of the 127 medicine, mixing and live questions.
- Health lessons on the card: 42 of 42 whole and in order against the page (all but title, buttons, Sources). The other 269
  lessons: every line shown is on the page and in order; 28 are part only, all said to be; no list is cut.
- Health: 74 of 94 have the right lesson among the finds. What Lantern lacks (welding, bees,
  French, an emoji) is never said to be sure. 18,000 characters: 8 ms.
- Chat, by jsdom with a stand-in AI: none, lost, late, empty reply, two questions quickly (the second waits in the box), Find
  offline while the AI answers, Chat left (and left and come back to) before the failure, a picture attached: as claimed.
- Messages to the model byte for byte the same without CHAT_FIND, and without both: 4 modes of 7 questions. The kept replay:
  SPLIT REPLAY: IDENTICAL, 1,021 conversations.
- Ohm: 1,728 solves (6 pairs, 12 values each way, zero, minus and large; both typing orders; Solve and Enter) agree with the
  four formulas to the 3 decimals shown; 4,800 random steps of typing, emptying, Solve, Enter and Clear: 0 wrong.
- Drill: 45 rounds (5 operations, 3 levels, 3 rounds): each answer told, the score right, Play again starts at 1.

## Not tried

A real AI (every one here was a stand-in); a document attached (the authors have it); Find offline while Talk listens; a phone,
a screen reader, the card's look; Firefox and Safari; the cuts put together in one page; `npm test`; the inputs in
another language beyond one French line. The cuts were run on these inputs and the authors' three tests only.
