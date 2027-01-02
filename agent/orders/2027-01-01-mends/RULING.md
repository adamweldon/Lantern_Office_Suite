# Mends for 1.24.73: the keyboard, and a large cost (sub-lead "mends", 2027-01-01)

Items (5) and (6) of the queue. Two orders, one wave, neither needs the other. Both were tried first as throwaway prototypes in
scratch (not handed on; the worker should not ask for them).

| order | owns | model | review |
|---|---|---|---|
| m1, the keys | DIALOG_KEYS (7,237 characters; about 9,250 after) | opus | yes |
| m2, the figures | ANSWER_FIGURES (new, under 1,500) | sonnet | yes |

## (5) The keyboard: all of it can be mended inside DIALOG_KEYS

| finding | ruling |
|---|---|
| second review A: Space on Close plays the music behind (Deckplate, Video, Photo) | IN. These tiles hear keys on `document`, as they bubble. A listener on the dialog's own box stops a plain key there; the browser still presses Close. Surer than the reviewer's cut, and no tile is touched. |
| second review B: Esc in an input method's word shuts the lesson | IN, the reviewer's cut. |
| second review C: a held Enter reaches the tile | Done already in 1.24.72 (the replay says "mended"). |
| second review D: Shift tapped while Enter is held | IN, the reviewer's cut. |
| first review C: the caret lost when the list behind was drawn again | IN, narrowly: to what is left around the opener, never main itself and never a guess at "the same" new button. The next Tab is then the first control of that list. An opener that stood in main itself: as today. |
| first review D: Photo's keys under its help page | IN, by the same listener as A. PHOTO_* is not touched. |
| first review E: the Calculator's ? does not answer Enter or Space | IN, from DIALOG_KEYS and not CALC. |

**A fault found here:** Space on the ? does nothing of its own in Video and Photo either (the film plays, the hand tool comes):
2 of 2 with real keys. The same rule as E mends it.

**Why E asks for Tab.** After the ? was pressed with the mouse and its page closed, the caret is on the ?, and Enter must still be the
Calculator's = (uses held by the second review). So the ? takes the key only when Tab brought the caret there and nothing else
was pressed since. The Calculator's own buttons (M+, History) and the links of the top bar still do not answer Enter there: that is
CALC (10,672 characters), and what Enter should do on its pad after a click is a choice. Left.

Prototype, in Chromium with real keys: `review2_keys_1272.py` ALL PASS (231), its A, B, C and D rows "mended"; `review_keys_1272.py`
ALL PASS (42), 246 tile keys as on 1.24.71, its C and D "mended"; the ? by Tab and Enter or Space in five tiles, 10 of 10. Its row E
puts the caret on the ? by a call, so it goes on saying 0: the lead may make it press Tab. `frame_keys_1271.py` was not run.

## (6) The large cost

**What depends on it.** `fmtResult` is two lines in ASSIST_CORE (37,267 characters, heavy: not to be owned for this). It is called
as `A.fmtResult` at the time of use, in `finalAnswer` ({result}, {ANS1}: Ask, Chat, the bench) and in AI_CARD_LINE's message, so a small
module can wrap it from outside. This wave's `helps` order writes its number with it too, and follows by itself.

**What is right.** The worked line beside the sentence already shows 103656, and Chat's voice already says whole figures from
10,000 up (VOICE_REPLY_SUMS, reviewed six times): the sentence is the odd one out. The rule looks at the number and never at the question:

- from 1,000 to 1e12, a number that ends within two decimals is written as it is (103656, 13657.8, 1234.56);
- one that does not end is the nearest whole number from 100,000 up (142857, not 142860), and five figures below that, as today;
- everything else is as today.

Trying Voice's own rule for all would give 11186.04 for a speed: more than it earns. Left: 1628.894 (interest) is still 1628.9, for
Lantern does not know it is money.

**What moves** (prototype; about 40 suites that read answers, and the replay):

| record | what | mend, the lead's |
|---|---|---|
| the Chat replay, `old_1.24.70.json` | 1 of 1,021 conversations, conv[266] (the 2B's `geo-period`, a wrong sum): "1756500 hours" becomes "1756542 hours" | record again, and say so |
| `tests/fixtures/review3_1267_voice_chat/replies.json`, "s4 large number" | the screen said 9259300 while the voice said 9259252.5; now both say the second | `9259300` becomes `9259252.5` (tried: passes) |
| `tests/ai_isolation.js` | one module more | add "ANSWER_FIGURES" |
| `foreman_probe.json` | the new key | `--keep` |

Not finished here: `ai_isolation.js` (stopped at my limit of 200 seconds). Not run: `npm test`, the foreman's own probe.
`card_line_1266.js`, `review_card_filled_1272.js`, `voice_reply2_1267.js` and the bench replays tried do not move.
`dozen_card.js` and `times_one_given.js` fail (45 and 10) on the untouched page as well, run by themselves. `bench_1253.js` had one
row over its time limit (6.2 s for 5) on a busy machine; not run on the untouched page.

## Left, and why

- **D, no currency named.** Lantern may not name one it was not told. Where the question names it ("in cents") the grammar has read it
  and could say it; that is the grammars' and AI_CARD_READ's words (AI_CARD_* is another sub-lead's). Never a guessed one.
- **"1 hours", "1 days":** the same words, the same place.
- **`=27/4.5 = 6` read as a comparison** (the person reads 1). The worst of the three, but it is a rule that reads replies: 1.24.7 took
  several reviews over its readers, and the fixtures hold dozens of such lines with units, chains and roundings. An order of its own.

## Asked of Adam

Nothing.

## For the reviewers (they get the goal and the candidate, not this file)

**m1.** Real keys. Right uses first: every tile's own keys after a help page or a lesson was shut; typing in Notes, in Chat and
in a made tile with a page over it; Ctrl+C, Ctrl+A, F1 in a help page; Chemistry's card; a lesson over a running show in Slides; the ? by Tab,
then other keys, then Enter; Tab to the ?, then the mouse; a list drawn again in Flashcards, Writer and Planner.
**m2.** Right numbers first: money with and without cents, sums of cents (0.1 + 0.2, a hundred times), counts of people, physics (speeds,
distances in metres, energies), 999.995, 99999.5, 999999.5, 1e12 and either side, negatives, percentages; the sentence held against the
worked line above it.

## The tests, as they fail on the untouched 1.24.72

- `tests/dialog_keys2_1273.js`: 7 passed, 6 failed, each for its finding (A twice, B, C, D, E). What passes are the "hold" rows. Prototype: 13 of 13.
- `tests/answer_figures_1273.js`: 2 passed, 6 failed (103660 for 103656; no module). Prototype: 8 of 8.
- `probe-mends.js`, run in Chromium with stand-ins for the probe's helpers: both parts "not built" there; no failure on the prototype.
