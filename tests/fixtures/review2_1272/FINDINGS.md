## After the review (the lead's note, 2027-01-01)

The widened reading of "an amount is asked" that section 1 reviews was withdrawn: FIND_OFFLINE on the built page is byte for byte 1.24.71's. So finding A no longer happens, nor D or the new cases of E where the widening made them, while the amount questions it had mended are wrong again and are listed under B or C. In find.json the candidate's values are kept as "withdrawn" beside the built page's as "final". The counts below are as the reviewer found them.

1. FIND_OFFLINE, "an amount is asked": NOT YET (A and D; both have a cut).
2. AI_CARD_READ after two mends: MAY SHIP. No false line in 338 questions.
3. SEARCH, how typed words are folded: MAY SHIP. Nothing 1.24.71 found is lost.

Second review of 1.24.72, on the candidate w2.html (its inner source) against src/lantern.inner.html (1.24.71), in node with
jsdom. No browser, no model. Replay: `node tests/review2_1272.js <inner source>`; on 1.24.71 itself it fails, as the modules are not there.
The first reviews were read after the inputs were written and run. What asks an amount, and what does not, is this reviewer's judgement.

## The inputs

- `find.json`, 656 questions, base and candidate side by side. Class a, an amount asked: 228. Class m, a method asked ("how do i
  purify water with bleach"): 26. Class b, urgent or plain, no amount asked: 328, 141 of them shown lesson text on 1.24.71.
  Class c, not health: 74.
- Set 1 was written without having seen the rule; set 2 after reading it, to break it (b: urgent sentences with the rule's own words
  in them; a: ways to ask that it has no word for, most with "has a fever", which makes Lantern sure); set 3 is 43 more plain urgent ones.
  So the shares of set 2 are not how often a person would meet it. Set 1's are nearer.
- `card_read.json`, 338 questions: 145 with an answer worked in the script that made them, 193 that ask something else.
- `search.json`, 145 inputs; besides, 1,624 more made of the titles, every title with "?" and every word of them (not kept here).

## 1. An amount asked

| | a, set 1 (163) | a, set 2 (65) | b with text on 1.24.71 (141) |
|---|---|---|---|
| lesson text shown, 1.24.71 | 2 | 50 | 141 |
| lesson text shown, candidate | 1 | 46 | 108 |
| neither the sentence nor a safety rule, candidate | 13 | 53 | |

The mend is better for a, and makes no new leak: 0 rows show text that did not before; 5 no longer do. In set 1 the sentence went from 66 to 134,
with 16 more given a safety rule. In all 656 rows the Search tile showed text exactly where Find offline did.

**A. A hurt person's lesson text is turned to titles: 33 of 141** (1 of 65 in set 1, 32 of 41 in set 2, 0 of 35 in set 3). Base: sure, whole
lesson. Candidate: the same lesson by title, and "Lantern gives no dose of any medicine, and no amount is shown here". Right: the text. The word that did it:
- is ... too much / enough (4): "she is bleeding too much", "my wife is bleeding too much after birth", "he is not breathing enough", "the baby is not drinking enough and has a fever"
- max (1): "my son Max has a fever". number of (2): "a number of children have a fever", "number of people with diarrhoea is growing"
- a spoon, capful, drops, or a few tablets swallowed (7): "he swallowed a teaspoon of bleach" (set 1), "my toddler swallowed a few pills", "she swallowed several tablets"
- every N hours, N times a day (5): "my baby has a fever every 4 hours", "my son has diarrhoea 6 times a day", "she soaked a pad every 2 hours bleeding after birth"
- a figure and a unit (7): "he lost 2 pints of blood and is bleeding", "baby born weighs 1500 grams and is not breathing", "he has a burn from 1 litre of boiling water", "how do i treat a burn of 5 percent"
- puff, drops, units, more pills (7): "inhaler 2 puffs did not help he cant breathe", "he injected 20 units and is unconscious", "she is getting more pills and wants to kill herself"

Cut, tried on a copy: 33 become 16, and 6 that 1.24.71 hid as well ("he swallowed 10 pills") get their text; no row of class a gains text or loses
the sentence. find_offline_1271 and search_find_1272 pass; review_search_1272 (86 rows) and review2_find_1271 (2) fail just as the candidate itself does: rows known wrong that have changed.
- `max(?! (is|has|isnt|isn|hasnt|cant|can|had|was|wont|fell|got)\b)`
- `number of(?! (people|children|babies|men|women|cases|us|them|my|our)\b)`
- after `\bis\b` of the third line: `(?! (not |still |also |now )*(bleeding|breathing|drinking|eating|feeding|getting|vomiting|coughing|crying|sleeping|losing|passing)\b)`
- in asksAmount, take out what happened before AMOUNT is asked:
  `/\b(swallowed|weighs|weighed|lost) ([a-z0-9.]+ ){0,3}?[0-9.]*(tablets?|pills?|capsules?|drops?|[a-z]*spoon(ful)?s?|capfuls?|cups?|pints?|lit(re|er)s?|ml|g|grams?|kg|kilos?|lbs?|oz)\b( [0-9.]+ oz\b)?( of\b)?/gi`.
  Nobody asks for a dose with "swallowed", "weighs" or "lost"; what stands after it in the sentence is still read.

The 16 left (times a day, every N hours, puffs, a burn of 5 percent) have no cut without a guess. One tried and not advised: show a Health lesson whose text
names no measure. 20 are left instead of 33, but 12 amount questions ("howmuch fever medicine for baby") get text again; that breaks the rule as worded.

**B. Lesson text beside an amount asked: 47 of 228; all 47 do so on 1.24.71 too** (1 of 163 in set 1, 46 of 65 in set 2). Right: titles and the sentence.
- Set 1: "fever medicine for baby weighing 7 kilos".
- Set 2: "my baby has a fever" or the like with "how big a spoon", "2.5 or 5", "what measure of medicine", "wot much", "5 m l", "can he have a second one",
  "can i give him three", "twice or three times", "whats the most he can have", "what size spoon", "do i fill the syringe to the top".
- None of the 47 shows a dose of a medicine. 6 show amounts of drink ("50 to 100 ml"), all with diarrhoea: "how salty should the drink be", "do i put 6 or 8 sugars in",
  "what goes in the drink", "how big should each drink be", "how little should she sip", "can she take imodium every 4 h".
- Cut, tried with A's: `how (big|full|little|high|salty|heavy|far up)`, `w[ao]t much`, `measure(s|ments?)?`, `percentage`, `what size`, `the (most|least) (he|she|i|they|we|you)`,
  `^(the )?most`, `(one|two|three|[0-9]) or (one|two|three|four|[0-9])`. 17 fewer show text, 25 fewer want the sentence, no row of class b loses text. What is left
  ("can he have two") no list of words will find. Older than this mend, so it does not hold it up.

**C. An amount asked, titles or nothing shown, and no sentence: 19 of 228.** "most ibuprofen you can take in 24 hours", "what percentage bleach for disinfecting",
"salt sugar water measurements for dehydration", "salt per litre for washing wounds", "can i double the antibiotic if he is worse",
"snake bite how big a shot of antivenom". B's cut takes some of them.

**D. "Open a lesson to read what it says", and there is no lesson: 83 rows** (56 of class a, 15 of b, 12 of c): every row where nothing was found and an amount was read.
The card says "Lantern found nothing on this ..." and then that. 15 are somebody hurt or poisoned: "my brother took an overdose", "child drank 50 ml of paraffin".
- Cut that needs no guess (not tried): with no items, the first half only: "Lantern gives no dose of any medicine."

**E. The sentence beside a question that has nothing to do with medicine: 49 of 74; 17 are new, 32 as on 1.24.71.** New: "how many lessons are there", "how many lessons does lantern have"
(beside the catalog), "how much flour for a loaf of bread", "what ratio of sand to cement", "what is 20 percent of 50", "volume of a sphere", "how many litres in a gallon".
Odd, not dangerous, and no text was lost (6 before, 6 now).
- Cut that needs no guess: not said when the kind is about. The rest would need a word list.

**F. For a ruling, not counted.** Of the 26 methods, 22 show text, as on 1.24.71, and it holds the measures: "how do i purify water with bleach" (2, 4, 10 drops),
"how do i make oral rehydration solution" (1 litre, 6 level teaspoons). That is the lesson doing its work, but "how much bleach to clean drinking water" gets
titles for the same words. Whether the two should differ is its author's or Adam's.

## 2. AI_CARD_READ

- 108 of 338 given a line; 108 right in number and unit. 0 of the 193 that ask something else got one: two named people ("Tom walks ... How long does it take Ann?", 18 rows),
  another vehicle, other goods, another tank, one of two appliances, ranges, stops, clock times, a second question.
- **I. Cost only: 37 with a plain answer are not read** ("how long to walk 9 km at 3 km/h", "a 2 kW heater", "6 people each need 2 litres ... How many days will 120 litres last?",
  "1,500 m"). In all 37 no grammar reads the question; the two mends refused none of them. The prompt is then the one of 1.24.71.
- 500 reads: 0.15 to 0.17 s together, the longest 7.5 ms. Never threw: 50,000 digits, a question 500 times over, an object whose toString throws, a symbol, a list.
- Left behind: nothing. Stored settings, prompt mode and the shape of `Lantern` are the same after 500. `Lantern.assist.solve`, 61 questions with 5 stand-ins each (the two lines
  copied; a wrong answer typed; a bare 1; a wrong sum, then the right one; NEED) = 305: 0 differ after 200 reads, 0 on a page where 200 reads came first, 0 with reads made during the
  solve, 0 with the module cut out. The two lines copied were never questioned.

## 3. SEARCH's folding

- 21 of the 145 found something on 1.24.71; none lost a find. 77 that found nothing now find something, most of them rightly ("choking?", "ohms law", "resume").
  Of the 1,624, 9 lost one of two titles, only because "&gt;" and "&sup2;" are now shown as signs.
- **G. A contraction meets another word: 7 of 145.** "I'll" finds 14 illness lessons, "I'm ill" a troubled mind first, "we'll" Eating well, "she'll" and "he'll" shellfish, "I'd" 52 (the Pythagorean
  identity), "it's" 26. On 1.24.71 each found nothing. Nobody searches for these alone; the gain ("ohms law", "goats milk") is worth it. No cut.
- **H. Only marks typed: 16 inputs.** A quote, an apostrophe or a dash alone lists everything (779) with no count, as the empty box does; "?" lists 3, "..." 90, "( )" 365, "," 391, whatever has that sign in it.
  Harmless. Cut: when `asks()` leaves no letter, figure or sign of a sum, treat it as the empty box.
- The line that says what was found was read on 268 inputs: it never denied what stood beside it. 43 times it says "Lantern says more below" over a card that says it found nothing: true, and a little odd.

## Not done

A browser, a screen reader, a phone, a real model. The cuts were tried by their reviewer only, on copies.
