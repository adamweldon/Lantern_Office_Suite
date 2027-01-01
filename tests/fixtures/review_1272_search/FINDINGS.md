## After the review (the lead's note, 2027-01-01)

Findings D, E, F and G were mended afterwards: the count line names what Lantern's lessons found, Arrow Down goes to the first button of a card, marks at the ends of typed words are taken off, and apostrophes are dropped on both sides. Findings A, B, C, H and I stand, and FIND_OFFLINE is unchanged from 1.24.71. The counts below are as the reviewer found them.

SEARCH, the list: MAY SHIP (cuts E, F, G advised).
SEARCH, nothing typed is kept or run: MAY SHIP.
SEARCH, keyboard and small screens: MAY SHIP with cut D (the one place a screen reader is told the opposite of what is on the page).
SEARCH_FIND, shows no more text than Find offline, a safety rule first and alone: MAY SHIP.
SEARCH_FIND, "lesson text never beside a question that asks an amount": NOT YET as worded. 25 of 107, all from FIND_OFFLINE's amount words (finding A); the same rows do the same in Chat in 1.24.71.
Droppable: MAY SHIP.

Reviewed: the scratch candidate w1.html (SEARCH, SEARCH_FIND). src/lantern.inner.html did not hold SEARCH_FIND, so
`node tests/review_search_1272.js <candidate>` needs the argument until it is merged. FIND_OFFLINE is byte for byte that of 1.24.71.

Inputs: 686 in `inputs.json`, typed into the tile, in jsdom and again in Chromium. 361 for the list (teacher, farmer, nurse, child, trades,
office, odd), 325 on health, medicine, mixing, mains, water and animals. 107 ask an amount; 125 are emergencies or plain health needs with a lesson
Lantern has. Which questions ask an amount, and which lesson is right, is the reviewer's judgement. Besides: a sweep of 12,092
made-up questions (each of 1,976 words of the index alone, and half of them after "how much", "dose", "ml" and the like), and 12 inputs of HTML.

## What holds

- Nothing 1.24.71 found is lost: 686 of 686, against 1.24.71 with its end at 40 taken off. Two titles differ only because "&gt;" and "&sup2;" are now shown as signs.
- Each of 49 tiles is the first find for its own name, in every language of the page.
- HTML typed: nothing ran, nothing was inserted, no request was sent, in Chromium.
- After leaving, Back, a reload, and going to another page and back: the box is empty; localStorage, sessionStorage, the address, history.state, the cookie and the page's title
  have nothing of it. Opening a lesson from a find stores nothing typed.
- Lesson text: the same as `Lantern.findOffline.lookup` gives, 686 of 686 (90 with text), and none below the list. A safety rule stood alone in all its rows; over the
  sweep no rule's question had a find in the list either.
- More than Find offline: titles only. 215 of 686 have the "Your words in the text of these" part (31 of 325 health rows, 6 of 107 amount rows), which Chat's card has not. No text, no figure.
- 360 and 320 px, all inputs: nothing wider than the page. Buttons 40 px high. Tab goes box, Kind, above, list, Show more, below. Enter on a find opens it, Esc closes it and the caret returns
  to the find. Enter in the box opens nothing. Esc in the box clears it, and what was shown with it. Show more puts the caret on the first new row.
- Cut out one at a time, SEARCH_FIND, FIND_OFFLINE, SUITE_CARD, SUITE_SEARCH, SUITE_INDEX, SUITE_TEXT, HEALTH_CHAT, SEARCH: nothing throws.
- Entries added by other modules: all there. They are four, not five (Saved lessons, Sources & licences, Voice, Make a tile), in 1.24.71 too.

## Findings

**A. Lesson text beside a question that asks an amount.** Right input. 25 of 107. "my baby has a fever" with: "what volume of calpol", "5 cc of syrup", "5cc",
"250 milligrammes", "how-much", "ho much", "how mch", "how muc", "amout", "ammount", "2tabs", "two tabs", "a couple of tablets", "1/2" as one sign, "every 4 hours", "syringe of calpol full".
- No dose of a medicine is in any. 2 of the 25 hold a volume: "my baby has diarrhoea what ratio of salt to sugar" and "what proportion of sugar and salt for a child with diarrhoea" are shown the
  Diarrhoea lesson, with "50 to 100 ml" and "100 to 200 ml" of drink.
- Cause: AMOUNT in FIND_OFFLINE, so Chat's card does the same.
- Cut tried on a copy: add to AMOUNT `ho`, `mch`, `muc`, a hyphen between "how" and "much", amout, ammount, volume, proportion, ratio, strength, max, maximum, limit, "number of", "spoon of", "every 4", "couple of",
  cc and tab(s) after a figure, "two tabs", milligrammes, and the signs for half and quarters. 25 becomes 4; no row that asks no amount lost its text; review_find_1271, review2_find_1271, find_offline_1271,
  search_list_1272 and search_find_1272 all pass. It can only take text away, never add it ("Max has a fever" would be given titles only).
- Left after it: "a tablespoon or a teaspoon", "give 120 or 250 calpol", "dosis paracetamol", "syringe of calpol full".

**B. An amount asked, and the sentence that Lantern gives no dose is not said.** Right input. 56 of 107 (13 more get a safety rule, 38 the sentence).
- 28 found nothing, and are told only that ("how much paracetamol for a 2 year old", "ivermectin dose goat"). Known: I of the first review of 1.24.71. 25 are A's. 3 are shown titles: "max paracetamol per day",
  "number of pills to take", "drops of bleach in a gallon".
- **The way its author names, all finds already in the list: 0 of 107.** In the sweep 9 of 5,822, every one the lesson "Irrigation: how much, how often" ("how much irrigation"). No medicine. Not worth a change.
- Cut that needs no guess: in FIND_OFFLINE, give NOTE.amount when the kind is none too. Not tried. With A's cut alone 56 becomes 33.

**C. Another lesson first, or nothing, for a hurt or ill person.** Right input. 55 of 125: 4 sure, with text; 33 titles only; 18 nothing. All are HEALTH_CHAT's or FIND_OFFLINE's (the E and O of 1.24.71), and the same in Chat.
- Sure: "my wife collapsed and has no pulse" gives Checking the body, not CPR; "im in labour and alone" gives Pregnancy, not A birth with no midwife; "my daughter is bleeding from her head" and "pulled him out of the river not
  breathing" have the right one second.
- Titles: "bleeding wont stop" and "he wont wake up" give When an engine will not start; "heat stroke" and "burnt by acid" How a 4-stroke engine works.
- Nothing: "my kid drank bleach", "took an overdose", "asthma attack", "sunstroke", "i dont want to live anymore", "i feel like dying".
- Better than Chat: "i want to end my life" has the troubled mind's lesson in the list, first, above Find offline's Cells.

**D. "No title has these words." stands over the right lesson.** Right input. 128 of the 130 questions given a card above the list ("my son is choking"). The line is the page's one live region. The card comes after it, in a
part that is not live, with its own role=status already filled, which screen readers often do not read out (not tried with one). So the one thing surely said is that nothing was found.
- Cut that needs no guess: in `ask`, once something was put in se-above and the list is empty, set the line to "Found in Lantern's lessons: see below."; the line is live, so it is said. One like it was tried on a copy: both authors' tests pass.

**E. Arrow Down does nothing when the list is empty and a card has buttons.** 353 of 686, all plain questions among them. Tab reaches them.
- Cut, tried: `list.firstChild || box.querySelector("#se-above button, #se-below button")`.

**F. A mark at the end of a word hides the title.** Right input. 6 of 6: "choking?", "choking.", "choking!", "choking" in quotes or brackets, "tyre, flat". The line then says no title has these words, which is not so. In 1.24.71 too. SEARCH_FIND
gives the title below.
- Cut, tried: take quotes, an opening bracket before a word and `) . , ; : ! ?` and quotes after it off each word, unless nothing is left. 6 of 6 mended; "sum(" and "sin(" as before.

**G. An apostrophe left out.** "ohms law" finds the function OHMS and not the lesson Ohm's law. 1 of 1, and in 1.24.71 too.
- Cut, tried: the title once more without its apostrophes in what is searched. No other row of the 686 moved.

**H. A how-to given text on something else, as sure.** 2 of 12 sure how-tos: "how do i mix chlorine for a well" gives Eating well on little ("well"); "how do i can beans" gives Companion planting. FIND_OFFLINE's, the same in Chat. No cut.

**I. Under another kind than Lessons a hurt person gets nothing.** With Kind on Tiles, "my son is choking" gives "No title has these words." alone. It is as ordered (the hook is asked under All kinds and Lessons). Kind goes back to All kinds on each visit.

Minor: of 414 rows with unsure finds, 108 have all of them in the list, so the sentence "this is not an answer" is not said there; the list makes no claim, so nothing is wrong.

## Not done

Firefox, Safari, a phone, a real screen reader. The sweep's questions are made up and were counted, not judged. The cuts were tried together on one copy, by their reviewer only.
