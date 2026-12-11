# k2. A card for the time a trip takes, from its distance and its speed

The lead's order of 2026-12-10. Rows: **miles-minutes-b** (the 9B on 1.24.52, and twice in Adam's screenshots).

## What was seen

"How many minutes does it take to cycle 10 miles at 20 km/h?" The 9B wrote `=CONVERT(10,"mile","km")` and then
`=20*60/ANS`: speed over distance, upside down (74.56 for 48.28). The prompt gave it only the `unit-convert` card
and "The question gives these numbers: 10 miles; 20 km/h." No card says time = distance / speed.

The job before (1.24.53) tried a CHECK of the reply for this (order t4) and dropped it after three reviews: it
questioned right answers (pace questions among them). Its module, test and three reviewers' fixtures are in
`agent/orders/2026-12-10-9b-rows/kept-for-next/` (t4-candidate-module.html, rows9b_travel.js, review*_rows9b_t4.js):
read them for the wordings that caught it out. What held in that job was Lantern supplying what it knows (design
rule 4): a card, offered only where Lantern is sure. AI_POWER_AMPS (the amps card, in its final form) is the pattern
to follow: read it first.

## owns

**AI_TRAVEL_CHECK** (an empty stub today, after AI_ORBIT_UNITS). It becomes the home of the card. Bring its
`Boundary:` line up to date (a card, no check). Nothing else is yours.

## Behaviour

- The module pushes its card or cards onto `Lantern.assistCards` (as AI_POWER_AMPS does: feature-detected, never
  twice). Every id starts with `travel-time`.
- A card is offered (`when` true) only for a question that, WHOLE, is a plain question of this one kind: one
  distance with its unit (km, miles, metres), one speed with its unit (km/h, mph, m/s), no other number and no
  number word, and it asks how long it takes (the time). Match whole questions against plain templates; do not write
  a loose pattern with a list of words to stay silent on (that form failed three reviews). Where you are not sure,
  no card: a question left without a card is as it was before; a card that nearly fits is copied as it stands
  (CLAUDE.md, the rows of 1.24.5).
- The card a question gets has blanks for the question's two numbers only: slots `distance` and `speed`, each a
  number, with the unit the question used as the slot's unit. No blank for a unit's name.
- Its `compose` gives the time **in the unit the question asks for** (minutes, hours or seconds), from the
  question's own units. When the question names no unit of time ("How long does it take to ...?") the card gives
  hours when the speed is by the hour and seconds when it is by the second. `out` names that unit in a word
  ("minutes", "hours", "seconds").
- So the line a model copies needs only its two numbers put in. For the row above the filled line is
  `=CONVERT(10,"mile","km")/20*60`; for "walk 18 km at 4.5 km/h, how many hours" it is `=18/4.5`. Use as few cards
  as give every fitting question such a line (one for each shape of line is enough; ids like
  `travel-time-<something short>`).
- Where a `travel-time` card fits, it comes FIRST in `Lantern.assist.match(q)`.
- No check of a reply: nothing of this module in `Lantern.assistChecks`, `Lantern.assistRejectHints` or
  `Lantern.aiReplyReaders`. `Lantern.aiTravel = { parse(question), check() }` may stay as the module's handle;
  `check` returns null always.
- Kilometres and miles: the mile is the international mile (CONVERT's "mile"/"mi": 1.609344 km). Knots, nautical
  miles, feet, yards, paces, "per minute": no card.

## Must NOT change

- Every bench question of sets A and B keeps the cards `Lantern.assist.match` gave it on 1.24.53
  (`tests/fixtures/cards_match_1.24.53.json`), except that a `travel-time` card may be added in front.
- A question that asks the distance or the speed, gives two legs, a stop, a round trip, a pace (minutes a km), a
  rate that is not a speed (litres a minute), or a second number of any kind: no `travel-time` card.

## Acceptance check

The lead's test is `tests/cards_travel.js` (`LANTERN_SRC=<your candidate> node tests/cards_travel.js` from a scratch
copy of the repository). It works the expected time out by itself (metres over metres a second) and holds the
card's filled line to it.

The catalog (`tests/catalog_1238.js`, "every recipe card is on a shelf") will fail on your candidate until another
order (k4, LIBRARY_CATALOG, not yours) has put your cards on a shelf: say in your report the exact ids you added,
one a line, so that k4 can.

## In your report

The ids and compose lines of your cards; the templates a question must match, in words; and
`Lantern.assist.match` (ids only) for the test's questions as you measured them.

## Rules of the classic script

ES5 only (no arrow functions, let/const, template literals); no quote character inside a regex literal (write
\x27 and \x22); non-ASCII characters as \uXXXX escapes; every hook feature-detected; the module droppable. Never
write a bench answer into Lantern: the card must serve every question of its kind.
