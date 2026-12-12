# Round 4: a third review, and the last look is taken out

A third reviewer (Opus; saw neither the writing nor the first two reviewers' cases; its cases are
`tests/fixtures/review3_numbers_1255.json`) tried the two rules that round 3 left in.

- Scientific notation: none of 6,000 generated ordinary texts and none of 203 everyday texts of its own changed.
  Two wrong values: a fraction before the times sign ("Half of it: 1/2 x 10^3 kg" read as "1" and "2e3 kg").
- Where a number came from (a matched card's fact in the card's own function): 58 of its 120 made-up or wrong
  replies were no longer questioned. 86164 for "a satellite in a low orbit, far below geostationary", for
  Mars, in the wrong slot (`SMAXIS(86164,86164)`); the Sun's mass for "a neutron star of 1.4 Sun masses";
  42164 for a 12-hour orbit. The card is matched by the question's words; whether its fact belongs to THIS
  question is what the look cannot tell.

Three reviews, three failures: the plan for this look was wrong, and it is taken out. What is left of L6 in
1.24.55 is (a): the question's own number read whole.

## u1 (AI_NUMBER_FROM and AI_SCI_NUMBERS, one worker)

1. AI_NUMBER_FROM: `Lantern.aiNumberFrom(x, question, expr, run)` returns null, always. The module keeps its
   markers and header (Depends: none), `"use strict"`, `if (!window.Lantern) return;`, the one function, and an
   ASCII comment: what 1.24.55 tried (five looks, then one), what three reviewers found (61, 106 and 58
   made-up numbers let through), where their cases are kept (tests/fixtures/review_number_from_1255.json,
   review2_number_from_1255.json, review3_numbers_1255.json), and that AI_CHECKS still asks this hook, so a look
   that passes those cases can be put here without touching AI_CHECKS.
2. AI_SCI_NUMBERS: a times-ten form or an e-form is not read when the character directly before its mantissa
   (or before its sign) is `/` ("1/2 x 10^3 kg", "3/4 x 10^2 litres" read as 1.24.54 read them). Nothing else
   changes.
3. `tests/given_numbers.js` (yours): every row that expects a card's fact to be explained becomes "questioned as
   1.24.54, word for word" (take the message from a run of the untouched source, `git show
   lantern-1.24.54:src/lantern.inner.html`, never from memory), each with a comment "round 4: <reason>"; the
   aiNumberFrom rows all expect null; add the two fraction rows. Never remake the baseline fixture. It ends
   `ALL GIVEN NUMBERS CHECKS PASS (...)`.
4. `tests/review_12455.js` (yours): the two number-from fixtures are now held so: EVERY pair, right or wrong,
   is questioned exactly as its fixture says 1.24.54 questioned it, except where the difference is only that a
   number the QUESTION writes in scientific notation is now given (those pairs are counted and printed, as the
   six of the second review are now). Add `tests/fixtures/review3_numbers_1255.json`: its rule 2 pairs held the
   same way; its rule 1 texts: every WRONG case reads as 1.24.54 except the two it calls contrived ("7 x 10^3 x
   10^2 kg", "Footnote: yields rose 3 x 10¹ in 2020"), which are named in the test with that reason; its
   known-limit cases are named too. It ends `ALL REVIEW 1.24.55 CHECKS PASS`. Anything else that fails: do not
   bend the test; report it word for word.
