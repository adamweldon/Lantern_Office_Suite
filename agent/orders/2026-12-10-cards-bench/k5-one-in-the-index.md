# k5. The travel cards are one entry in Lantern's own search, not twelve

The lead's order of 2026-12-10, after the first job's DONE (a second foreman job on its output).

## What was seen

Replaying Chat over 1,021 kept conversations, two (the compressor-oil question) got one passage where they had
two: Lantern's search index (SUITE_INDEX) takes in every recipe card (`kind: "recipe"`, its `ask` and `compose`),
and k2's twelve `travel-time` cards, alike in every word but their units, moved the index's counts and word
frequencies. Twelve entries of one sum also give twelve hits to one search, and "58 recipe cards" where a person
would count 47.

## owns

**SUITE_INDEX** and **AI_TRAVEL_CHECK**.

## Behaviour

- SUITE_INDEX: a recipe card that carries `index: false` is not added to the index (and so not counted). Every
  other card as now. One condition, nothing else changed.
- AI_TRAVEL_CHECK: eleven of the twelve cards carry `index: false`; the one that does not is
  `travel-time-km-kmh-h`, and its `ask` is worded for the whole family ("How long does a trip take, from its
  distance and its speed?" or as it is now if it already says that). Matching (`Lantern.assist.match`), the
  cards' lines, slots and `out`, and `Lantern.assistCards` itself do not change: all twelve are still there.

## Acceptance check

`tests/cards_travel.js` (the lead added: exactly one travel-time card without `index: false`; the index holds
exactly one recipe entry whose id starts with travel-time), `tests/review_cards.js`, `tests/cards_orbit.js`, and
every suite of `tests/run_all.js` whose file mentions SUITE_INDEX, `kind: "recipe"` or `Lantern.suite` (grep), each
run on your candidate in a scratch copy; `foreman check k5` PASS. Say in your report how the index is read
(the function that lists its entries) and the count of recipe entries before and after.

ES5 only; no quote character inside a regex literal; non-ASCII as \uXXXX escapes (patch with a script).
