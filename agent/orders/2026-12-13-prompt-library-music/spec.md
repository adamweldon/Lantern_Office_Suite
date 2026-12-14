# The lead's specification: three orders, 2026-12-13 (from lantern-1.24.56)

One order for each open line of Adam's focus list that can be worked with no laptop. No two orders own the same
module. Each sub-lead's findings are beside this file (s1, s2, s3): read your own whole before you start. The
acceptance test of each order is already in `tests/` and fails today; it was written by the lead and is not yours
to change. If you believe a test is wrong, say so in your report with the case; do not edit it.

For every order:
- Classic script rules: ES5 only (no arrow functions, let/const, template literals, async/await in new code), no
  quote character inside a regex literal (write \x27 and \x22), every non-ASCII character in code written as a
  \uXXXX escape (patch with a script that emits the backslash, then count the characters), every hook
  feature-detected, the module droppable (the page behaves as 1.24.56 with your new module's lines removed).
- Never write a bench answer into Lantern. Start no agents. Edit only your `owned/` files.
- To run the repository's tests on your work: make a scratch copy
  (`rsync -a --exclude .git --exclude .foreman --exclude _session /home/claude/lantern_office_suite/ <scratch>/repo/`),
  put your candidate's inner source over `<scratch>/repo/src/lantern.inner.html` (`node tools/foreman.mjs check <id>
  --out <file>` writes the candidate; if it is a bundle, `node tools/bundle.js decode` gives the inner source; ask
  `node tools/foreman.mjs` for its usage if unsure), and run the suites named below there with `node tests/<name>.js`.
  Do NOT run the whole `npm test` (two hours on this machine; the lead runs it once for all).
- An older test that must change because of your order: do not change it in the repository. Change it in your
  scratch copy, and give the lead the change as a patch file (`diff -u`) with one line of reason for each hunk.

## p1. The full prompt's fixed start (the model lab's L2) -- owns ASSIST_CORE

In `A.buildPrompt` only. Move the block `if (nums.length < 2) { ... }` that pushes the two lines "Q: How long will
it take to fill my water tank?" and "NEED: How many litres ..." (with the comment above it), from EXAMPLES to just
after `out.push(A.toolCard(question, cards));` and before the `if (cards && cards.length) {` that opens RECIPES,
with `out.push("");` as the first line inside the moved `if`. The `var nums` line stays where it is. Not one
character of any pushed line changes; nothing else in ASSIST_CORE changes; the arrow after a card's line stays
(s1 found no reply that copied it on a full-prompt model). Exactly as s1-prompt-order.md, section 3, gives it.

Test: `tests/prompt_order.js` (all pass). Then, in the scratch copy: `tests/given_numbers.js`,
`tests/question_say.js`, `tests/chat_routing.js`, `tests/library_timing.js` and any other suite in
`tests/run_all.js` that compares a whole prompt (s1 lists the twelve it ran). `tests/library_timing.js` compares
three recorded messages in `tests/fixtures/library_timing_baseline.json` word for word: bring those three to the
new order by moving the same pair the same way (do not re-record the file), and give that as your patch.
Probe key: `prompt_order` ({starts: 2} today; 1 wanted).

## l1. The library asks ahead (Adam, 2026-12-09) -- owns LIBRARY_PREFETCH (new) and LIBRARY_ENGINE (one hook)

As s2-library.md, section 5, "Order L1", with these fixed by the lead:
- The hook, in LIBRARY_ENGINE's `get(url, ms)` and nowhere else: when `window.Lantern.libraryFetch` is a function
  (looked up at EVERY call, not once at load: the test wraps it after the page has loaded), `get` returns
  `Lantern.libraryFetch(url, ms, raw)` where `raw(url, ms)` is today's `get` body; else today's body. LIBRARY_ENGINE
  may grow by no more than 300 characters (`tests/library_timing.js` holds its size). No other change there.
- LIBRARY_PREFETCH (ES5, Promises, no async/await; under 10,000 characters, smaller is better): within one lookup
  a repeated address gets the first one's promise (a failure too, within that lookup only; nothing is kept from one
  lookup to the next); at most 4 requests in flight; requests may be sent ahead of the engine only within the
  window s2 gives (at most 3 ahead of where the engine is); a request's timeout starts when it is really sent;
  every promise sent ahead has a catch; a wrong guess only wastes a request. The engine's loops, the order it asks
  and handles answers, and its clock are untouched: what a lookup returns is byte for byte 1.24.56's.
- What was sent ahead and never asked for must not leak into the next lookup's results or its clock.
Test: `tests/library_prefetch.js` (all pass; about two minutes). Then in the scratch copy `tests/library_timing.js`:
two of its checks fail by design ("the same order (15 requests)", "suggests = requests made"); rewrite those two as
s2 section 4 says (what the engine asks, in order, is unchanged; the network's requests are those without repeats,
within the window) and give that as your patch; and every other suite in `tests/run_all.js` whose name or file
holds "library" or "kiwix". The foreman's probe has the key `library`: it must not move.

## m1. An example as long as the question asks for -- owns AI_MUSIC_BARS (new)

As s3-music.md, section 4 (a), "Order M1", with these fixed by the lead:
- AI_MUSIC_BARS wraps the music action's `promptFor`, `build` and `fixHint` (the action with id "music" in
  `Lantern.aiActions`), feature-detected, as AI_PNEUMATIC wraps the schematic action. It edits no other module.
- **It reads no bar count from the question itself.** The count N is the one AI_MUSIC's own sentence in the
  prompt states ("The question asks for N bars (the example has 4): ..."). No such sentence: the prompt, the
  problems and the hint are AI_MUSIC's, untouched.
- Only for N of 8, 12 or 16: the example's chords line and melody line are the example's own four bars written
  N/4 times (8: `F | Bb | C7 | F | F | Bb | C7 | F` and `F G A C | D - C B | A G F G | F - - r | F G A C | D - C B
  | A G F G | F - - r`); AI_MUSIC's sentence is taken out from after the example and this one stands on a line of
  its own right above "For example:": "The question asks for N bars: the example below has N in its chords line
  and N in its melody line; end the tune on a note of its last chord." Every other N (4, 6, 32, ...): AI_MUSIC's
  prompt byte for byte.
- `build`: only where the question's count N (as above, any N the sentence states) equals the bars of chords the
  song has, and AI_MUSIC's problems hold its line "the chords go on T bars past the melody ... or end the chords
  at bar M": that one line is replaced by "the question asks for N bars and the melody stops at bar M: write bars
  A to B of the melody too, over the chords X | Y | ... you wrote for them (...)" where A to B, the chords and the
  bracket about the last bar's notes are taken from AI_MUSIC's own line and the song as written. Every other
  problem line, their order, and `plan` are untouched. A song whose chords are not N bars keeps AI_MUSIC's line.
- `fixHint`: only for a song that got the replaced line: the hint's two lines that show `chords Em | Am | B7 | Em`
  and `melody B A G E | A - G F# | E - - r` keep what they explain and lose those example values (four bars of
  chords over three of melody is the shape being questioned). Every other hint is AI_MUSIC's.
- Not in this order: cutting the chords, repeating the melody, the grader, the word list of `asks()` (march),
  the brass row, two chord lines that contradict each other for a clash.
Test: `tests/music_bars.js` (all pass). Then in the scratch copy every suite in `tests/run_all.js` whose name or
file holds "music" or "song", and `tests/ai_doors.js`. Probe key: `music_bars` ({chords: 4, melody: 4} today; 8
and 8 wanted).
