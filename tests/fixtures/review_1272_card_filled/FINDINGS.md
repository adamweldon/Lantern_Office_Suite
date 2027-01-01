Claim 1 (the lines are right): MAY SHIP. Claim 2 (no line where no grammar read the question whole): NOT YET (A, one cut). Claim 3 (other prompts do not move): MAY SHIP. Claim 4 (two lines to copy, read as the right answer): NOT YET (B, one cut). Claim 5 (droppable): MAY SHIP.

Review of order h1 of 2026-12-31: AI_CARD_READ and AI_CARD_FILLED, on the candidate w1.html, against src/lantern.inner.html
(1.24.71). Run in node with a stand-in that copies; no model was run. Replay: `node tests/review_card_filled_1272.js <inner source>`.

## Counts

- `inputs.json`: 670 questions. 380 plain ones (150 trips, 80 stores, 70 dozens, 80 bills), 48 with an odd number or writing
  (thousands marks, decimal commas, number words, 05, 1.500, very large and very small), 242 that are near a grammar and ask or
  say something else. The plain and odd answers were worked by the generator from the numbers it put in.
  (Two of the odd ones, 1.500 and 05, have no single answer: no line may be given, and none is.)
- Lines given: 410. To the plain 380 of 380; to the odd 22 of 48 (the other 26 get none, which is safe); to the near 8 of 242.
- Wrong number or unit in a line for a question of the grammar's own: 0 of 402. A second sweep of 2,400 generated questions
  (made of 1, 2, 12, 24, 60, 365, 1000, 3600, 9.81 ...; not kept here): 0 wrong.
- Lines that should not be there: 8 (finding A).
- Prompts compared with 1.24.71: 670 x 3 modes, and the 70 questions of `others.json` x 3. Moved that should not: 0. The full
  prompt never moved.
- Cut out AI_CARD_FILLED, or AI_CARD_READ: the page loads; 224 of the questions x 3 modes, 0 differ from 1.24.71.

## A. The time asked is somebody else's (8 of the 8 tried; false lines)

- Input: "He walks 6 km at 4 km/h. How long does it take her?" Came: `=6/4`, `{result} hours`. Right: no line; her speed is not given.
  Also I ... you, You ... me, They ... us, We ... them, I ... him, She ... him, He ... you.
- Traced to: AI_TRAVEL_CHECK's second sentence takes any of me, us, you, him, her, them after any of I, we, you, he, she, they.
  The card was offered before too, but now the sum is handed over as the answer.
- A cut that needs no guess: a line only where the two agree (I/me, we/us, you/you, he/him, she/her, they/them) or no such word
  is there; else null. In the grammar itself, or in AI_CARD_READ.

## B. Lantern doubts its own line when a number in it is 1 (32 of 402; in the sweep 429 of the 499 lines with a bare 1)

- Input: "A 75W fan runs for 1 hours per day. Electricity costs 2 rupees per kWh. What does that cost over 31 days, in rupees?"
  The two lines copied word for word: `=75*1*31/1000*2`. Came: a second round, "Lantern questioned that: the formula multiplies or divides by 1, which
  changes nothing; it usually stands in for a number the question does not give (ask with NEED) ... If the question does not give
  a number you need, reply NEED: <what is missing>." A model that copies again keeps the right number with the warning beside it;
  a stand-in that answers NEED, as it was invited to, leaves the person with no answer.
- Right: one round, nothing questioned. One hour a day, one day, 1 km, a price of 1, one goat are all plain questions.
- The check is older and the base does the same to a model that fills the card itself. But here Lantern wrote the line.
- A cut that needs no guess: give no line when Lantern.assistChecks question it (then the prompt is the base's). Better, and also
  no guess: a reply whose = line is the one aiCardRead wrote is not asked about a 1 that the question gives.

## C. A cost is shown to five figures (older; not these modules')

- "Bricks cost 1234 naira each. How much do 7 dozen bricks cost?" The line gives 103656, the person reads "The cost is 103660."
  Likewise 173097 naira as 173100 and 13657.8 rupees as 13658. Seven cost rows are out by 0.01 or more. From A.fmtResult in
  ASSIST_CORE, the same in 1.24.71. No cut in these modules; money wants all its figures.

## D. The cost has no currency (all cost lines; 52 questions asked for it by name)

- "... How much for 144 dozen tickets, in cents?" gives "The cost is 13824." Not false, but the unit asked for is not said.
  The grammar has read the currency and could pass it on. The base's ANSWER line says the same. Does not hold anything up.

## E. One of a thing is "1 hours", "1 days" (2 rows; wording only)

- "How many hours does it take to cycle 30 km at 30 km/h?" gives "1 hours". A cut: the singular when the value is 1.
  In the same way 0.0001 km at 900 km/h reads "1.1111e-7 hours": right, and of no use to a person.

## F. What a model may write that is not the two lines (four questions, one of each kind; the readers are older)

- Read right, in one round: the two lines in a code fence, the other way round, twice, with the line above them, the last five
  lines, the whole prompt, the right number typed for {result}. A wrong number typed there is questioned.
- Not read: a dash or "1." before each line, the = line in backticks, both on one line, the ANSWER line alone ("? hours"). With
  the = line alone, or the ANSWER line in bold, the number is worked out but the sentence is empty. None gives a wrong answer.
- WRONG, and nothing said: `=27/4.5 = 6` then the ANSWER line. The second = is read as "is it equal?", and the person reads
  "1 hours" for 6. Lantern.aiRead does not mend it. The four kinds all came to 1; the bill's went back once for its 1 and
  came to 1 again. Nothing in this prompt shows that form and 1.24.71 reads it the same way, so it is not held against h1;
  order h2 (a reply whose sum gives another number than the line) is where it would be caught.

## The prompt's end

Nothing stands after the ANSWER line; there is no blank but {result}, no NEED, no arrow. {result} also stands once in the
sentence above the question, which does no harm: the whole prompt sent back is read right.

## Not tried

A real model (whether the 0.8B or 2B copies the two lines is for the bench), the page in a browser, a conversation in Chat.
