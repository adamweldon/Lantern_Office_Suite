# Planned, not built in this version (the sub-leads' orders kept for the next job)
## O2. Recipe cards for one orbit that fit the question
Rows: **orbit-speed-b** (prompt side), **escape** (prompt side)

### Root cause (prompt)
`A.match` (ASSIST_CORE) gives cards from `Lantern.assistCards`. Checked with `t5.js`:

- **"How fast does a satellite travel in a circular orbit 400 km above the Earth, in m/s?"** is given only `hohmann-dv-alt`:
  ```
  =HOHMANN(CONVERT({alt_km}+6371,"km","m"),CONVERT({r2_km},"km","m"))   -> m/s total
  ```
  That is a transfer card for a question about one orbit. Its `when` in AI_RECIPES (line 26231) is `DV.test(q) && heightsIn(q) === 1`. `DV = /delta[- ]?v|\bdv\b|velocity|\bspeed\b|\bburns?\b|m\/s/` matches any speed in m/s, and the card does not test `TRANSFER` (`hohmann-dv-alts` likewise).
  - No card has `ORBITV` at a height, so the model invented `CONVERT(400,"km","m")+6371`.
- **"What is the escape velocity from the surface of the Earth?"** is given `planet-escape` and `escape-v`.
  - escape-v's blank (alt_km) is a number the question does not have. Its "(0 for the ground)" was blended into PLANET (see O1).
  - The reverse holds too: **"...from Earth at 500 km altitude, in m/s?"** is given `planet-escape`, the surface value, beside `escape-v`.
- This is the 1.24.5 lesson: give the card whose blanks are what the question has.

### owns
- **AI_RECIPES** (about 15,500 characters): change the `when` of `hohmann-dv-alt` and `hohmann-dv-alts`; add an `orbit-speed` card beside `hohmann-alt`.
- **ASSIST_CARDS** (about 14,100 characters): change the `when` of `escape-v`.
- **PLANET_DATA** (about 7,300 characters): change the `when` of `planet-escape`.

Alternative: the new card could be pushed from a new tiny module instead, but the three `when` edits still need these modules. All three are small edits. By your rule that is **hard** (modules over 10k), though the change is a few lines in each.

### Behaviour
- `hohmann-dv-alt` and `hohmann-dv-alts`: add `&& (TRANSFER.test(q) || /delta[- ]?v|\bdv\b|\bburns?\b|\braise\b|\bfrom\b[\s\S]*\bto\b/.test(q))`.
- A new card `orbit-speed`:
  - ask: "How fast does a satellite go in a circular orbit at a given height above Earth?"
  - kw: `["orbit","satellite","speed","fast","velocity","altitude","iss"]`
  - when: `/how fast|\bspeed\b|velocity/` AND `/orbit|satellite|\biss\b|space station/` AND `heightsIn(q) === 1` AND NOT `TRANSFER`, NOT `/escape/`, NOT `OTHER_BODY` (as orbit-period uses it), NOT `/km\s*\/\s*[hs]|\bkph\b|\bmph\b|miles|km per/` (its line is in m/s, and a card that nearly fits is copied as it stands)
  - pre: "Circular orbit around Earth: the recipe adds Earth's radius, 6371 km, to the height."
  - slot: `alt_km` (km)
  - compose: `=ORBITV(CONVERT({alt_km}+6371,"km","m"))`
  - out: "m/s"
- `escape-v`: add a test that the question has a number (`/\d/`). With no height it is not shown, and `planet-escape` alone is.
- `planet-escape`: add a test that the question has no height or altitude, `/\d\s*(km|kilomet|miles?|m)\b/` (for example by adding `(?![\s\S]*\d\s*(?:km|kilomet\w*|miles?)\b)` to its regex).

### Must NOT change
- `orbit-period`, `geo-altitude` and the Hohmann transfer-time cards.
- `planet-orbit` (other bodies).
- "How much delta-v does a Hohmann transfer from a 300 km orbit to geostationary radius 42164 km need?", which still gets `hohmann-dv-alt`.

### Acceptance check (`L.assist.match(q).map(c => c.id)`)

| question | expected ids |
|---|---|
| orbit-speed-b | `["orbit-speed"]` |
| "What is the escape velocity from the surface of the Earth?" | `["planet-escape"]` |
| "What is the escape velocity from Earth at 500 km altitude, in m/s?" | `["escape-v"]` |
| "How much delta-v does a Hohmann transfer from a 300 km orbit to geostationary radius 42164 km need?" | contains `hohmann-dv-alt` |
| "How fast does the ISS travel at 420 km altitude, in km/h?" | not `orbit-speed`, not `hohmann-dv-alt` |
| "How fast does a satellite orbit 400 km above Mars?" | not `orbit-speed` |
| "What is the escape velocity from Mars, in m/s?" | still `planet-escape` |

- `A.buildPrompt(q, A.match(q))` for orbit-speed-b contains `=ORBITV(CONVERT({alt_km}+6371,"km","m"))`.
- Run the existing `tests/other_body_gm.js`, `tests/jul20_assist_astro.js` and `tests/small_models.js` unchanged.

Does this add a rule that reads, mends or fills? No: these are cards' `when`s. It is still worth one reviewer pass on wordings: "orbital velocity", "how quickly", "a 400 km orbit".

---

## O6. The amp-hours line, written as the reply to write (optional)
Rows: **chat-calc-follow-up**

### Root cause
Lantern already questioned this row with the right line, and the 9B wrote its reply again word for word. This is the replay with `hc.js`; the second-turn send-back was:
> Lantern questioned that: the ANSWER gives amp-hours, but 5 is not amps × hours: 5 A × 3 h = 15 amp-hours (=5*3); the ANSWER says 15, but Lantern’s lines give 60, 5: put {result} (the last line) or {ANS1}, {ANS2} ... where the numbers go.
> If the question does not give a number you need: when only the person knows it ... reply NEED ...; when it is a general fact you know ...

- The first reason comes from AI_CHECKS `amp-hours-from-watts` (`ampHoursOff`, line 29525). The second comes from AI_RESULT_CHECKS `check` (line 89167).
- The line is in brackets in the middle of a sentence.
- The second reason tells a model whose sentence is *right* (15) to put {result}, which is the wrong 5.

### owns
**AI_CHECKS** (about 47,900 characters): the reason strings of `amp-hours-from-watts` only.

### Behaviour
- Keep the tested text: bench_run14.js matches `amp-hours are amps × hours: =5\*3`.
- Append: `. Write =5*3 and put {result} in the ANSWER where the amp-hours go`.
- When the ANSWER's own number already equals a × h (× days), say `the ANSWER's 15 amp-hours is right (5 A × 3 h), but the lines give 5`.

### Acceptance check
Replay chat-calc-follow-up with `hc.js` or bench_run14's `C.converse`, scripted: turn 1 reply, the row's turn 2 reply, then `=5*3\nANSWER: It uses {result} amp-hours.`
- The send-back matches `/Write =5\*3 and put \{result\}/` and `/the ANSWER.s 15 amp-hours is right/`, and grade passes.
- Two other questions:
  - "A 24 V fridge draws 3 A for 10 hours. How many amp-hours?" with `=24*3*10` gives `Write =3*10`.
  - "A 12 V light draws 2 A, 5 hours a day. How many amp-hours in a week?" with `=12*2*5*7` gives `Write =2*5*7`.
- `tests/bench_run14.js` passes unchanged.

Changes only a sentence, not a rule. It is **hard** by your size rule (AI_CHECKS is over 10k), though the edit is two strings. Expected gain is low, because the model ignored a line it was given. Leaving it failing is defensible.

---

## O7. A word given as "the result" that is none of the lines' words
Rows: **letters-refrigerator**

### Root cause
The 9B wrote:
```
=REVERSE("refrigerator")
=REMOVE(ANS,"r")
=LEN(ANS)
ANSWER: The result is "rotagerifre" with 11 letters.
```
This was in one reply, so it never saw TOOL RESULTS. The lines worked out "rotaregirfer", "otaegife" and 8.

The send-back was only `the ANSWER says 11, but Lantern’s lines give 8: put {result}...`. Then repair put in 8 ("11 -> 8"), and the final answer was "rotagerifre with 8 letters".

The word was never questioned (checked with t3.js):
- In AI_RESULT_CHECKS `best()`, "rotagerifre" is `sameLetters` with both line 1 and line 2, so `sl.length === 2` and it returns -1.
- In `madeWord()`, the word is skipped because it shares more letters with line 1 than with the last line ("a word of the way there").
- Yet the sentence gives it as *the result*, and the question asks what is left. The model typed line 1's word with slips, where the last line's word belongs.

### owns
**AI_RESULT_CHECKS** (about 29,900 characters). Do not touch `best()`'s existing tie-breaks. Add a narrow case.

### Behaviour
A quoted word gets this when all of these hold:
- it is no line's word;
- it is close to, or has the same letters as, two or more of the lines' text results;
- the chain's last text result is nowhere in the sentence (not itself, not its `{ANSn}`, not `{result}`);
- the 40 characters before the word name the end ("result", "left", "remain(s)", "final", "answer", "you get", "leaves", "what is left is"), not a step ("backwards", "reversed", "first").

The question is not ASKWORD or CHANGEWORD.

1. **The check** says: `the ANSWER gives “rotagerifre” as what is left, but Lantern worked out what is left as “otaegife” (line 2): put {ANS2} where it goes; Lantern fills it in`.
2. **`repair()`** (used by ASSIST_CHAT on stillDoubt) puts line 2's word in its place and lists the change, like "11 -> 8". So the final sentence reads `The result is "otaegife" with 8 letters.`

### Must NOT change
- "Backwards it is “rotaregirfer”, and without the r's “otaegife”, 8 letters."
- "Backwards it is “rotaregrifer” ..." (line 1's slip, which is handled as before).
- An anagram question ("what word can you make").
- Everything in the three withdrawn-check reviews: `tests/fixtures/review1_1260.json`, `review2_1260.json` and `review3_1260.json`, and the madeWord reviews in tests (`grep -l madeWord tests/*.js`).

### Acceptance check
`L.aiResultChecks.check(q, e, L.assist.run(e), {parsed:{answer:a}})`, with q and e from the row:

| answer a | expected |
|---|---|
| `The result is "rotagerifre" with 11 letters.` | contains `put {ANS2}` |
| `What is left is "rotagerifre", 8 letters.` | contains `put {ANS2}` |
| `Backwards it is "rotagerifre"; what is left is {ANS2}, {ANS3} letters.` | null |
| `What is left is "otaegife", which is 8 letters.` | null |

Also check "Spell "photosynthesis" backwards, then remove every s. What is left?" with `=REVERSE("photosynthesis")\n=REMOVE(ANS,"s")` and `The result is "sisehtnyotohp".` (line 1's exact word): not changed by this order.

Chat replay with `hc.js`, sending the row's reply twice: the final `answerText` is `The result is "otaegife" with 8 letters.`, `repaired` lists `rotagerifre -> otaegife`, and grade (`L.aiBench.grade(item, "", {turns})`) passes.

A rule that reads and mends: **yes, a reviewer tries it.** The module's own comments record three withdrawn attempts at nearby checks. **Hard.**

---

## Modules owned (no overlap)

| order | modules |
|---|---|
| O1 | AI_CONVERT_READ (new) |
| O2 | AI_RECIPES, ASSIST_CARDS, PLANET_DATA |
| O3 | AI_ORBIT_UNITS (new) |
| O4 | AI_TRAVEL_CHECK (new) |
| O5 | AI_POWER_AMPS (new) |
| O6 | AI_CHECKS |
| O7 | AI_RESULT_CHECKS |

## Order 2. Sunset sky: say which line to change, and keep the sky Lantern asked for

**Row.** make-shore-sunset (set A, the 9B). First reply: `rect 0 0 20 12 fill sky`, then
`rect 0 10 20 2 fill orange`, then the sea `rect 0 8 20 4 fill blue` over it. Lantern sent back two things:
1. "the question says sunset, and the sky (“rect 0 0 20 12 fill sky”) is the blue of day: write rect 0 0 20 12 fill orange"
2. "the rect 0 10 20 2 (orange) is hidden under shapes drawn after it: ... so draw the background first ..."

The 9B took out its orange strip and put `rect 0 0 20 12 fill orange` FIRST, as the background (2 told it to
draw the background first; 1 said "write", not "in place of"), and kept `rect 0 0 20 12 fill sky` straight after
it. The orange sky is hidden under the day sky, and Lantern said both things again. With the `fill sky` line
taken out the reply passes (t4.js: `shore w/o sky: true`).

Across every fixture and run with this send-back (9 replies): 6 models replaced the line, 2 (0.8B) did other
things, 1 (this 9B row) wrote both. So it is one row once: by CLAUDE.md that alone is not a finding; what makes
it worth an order is that what Lantern sent made the wrong reading likely (two sentences that together say "put
the orange first"), and that when it happens Lantern can be certain what was meant.

**Root cause.** AI_DRAW `asked(shapes, q)` (line ~34433):
`"... is the blue of day: write rect " + sky.nums.slice(0, 4).map(num).join(" ") + " fill orange"`.
"write" does not say "in place of that line".

**Owns.**
- **AI_DRAW** (22,701 characters): that one string only.
- A new module **AI_SUNSET_SKY** (about 2,500 characters), placed straight after AI_SCENE (it must wrap
  the drawing build outermost, so the line is gone before AI_SCENE's mend and AI_MAKE_LAYOUT's hidden-shape
  check see the block). `// Depends: AI_ACTIONS (the drawing action in Lantern.aiActions) -- feature-detected`.
  Registration as AI_SCENE does it (line ~91342): `var act = ACTS.filter(... a.id === "drawing")[0]; if (act &&
  !act.sunsetKept) { var build0 = act.build; act.build = function (block, ctx) { ... copy block, b2.lines =
  kept lines, r = build0.call(act, b2, ctx); r.plan.said += ...; r.summary += ". Lantern " + said ... } }`.

**Behaviour wanted.**
- AI_DRAW: the sentence becomes
  `the question says sunset, and the sky (“rect 0 0 20 12 fill sky”) is the blue of day: change that line to: rect 0 0 20 12 fill orange`
  (the line still last).
- AI_SUNSET_SKY: when the question says sunset, sunrise, sundown or dawn (NOT dusk or twilight: a deep blue sky
  is right there), and the block has two `rect` lines A then B with the same four numbers, both starting at
  y <= 1 and at least 10 wide (what AI_DRAW calls the sky), A filled with a sunset colour (orange, red, pink,
  gold, yellow, purple, or a pale/light/deep shade of one), B with `sky`, `cyan`, `light blue` or `pale blue`
  (not `blue`), and every line between A and B (if any) a shape that lies wholly inside B's box (so B hides
  all of them): B is left out, and said:
  `took out “rect 0 0 20 12 fill sky”: it covered the sunset sky “rect 0 0 20 12 fill orange” drawn before it, the same size`.
  Nothing else changes.

**Must NOT.**
- Touch a block with one sky; a sunset sky ABOVE a day sky of another size (a band of orange at the horizon
  over a blue upper sky: different boxes); a sky that is later covered by something else; a day picture (no
  sunset word); a dusk or twilight picture; a `fill blue` sky.
- The ideals of make-sunset-house, make-shore-sunset, make-cottage-tree-b, make-lake-dawn-b, and every passing
  drawing row in the fixtures, build as before (said and problems equal).

**Acceptance.**
1. The 9B's reply (make-shore-sunset `reply`): `made.ok`, grade passes, `plan.said` has the sentence above,
   and `plan.shapes.length === 8`.
2. Its first reply: problems[0] is exactly `the question says sunset, and the sky (“rect 0 0 20 12 fill sky”) is the blue of day: change that line to: rect 0 0 20 12 fill orange`.
3. Same two rects in "Draw a lake at dusk." -> unchanged (today's problems). Same two rects in a day question
   ("Draw a beach.") -> unchanged. `rect 0 0 20 4 fill orange` then `rect 0 0 20 12 fill sky` -> unchanged.
   `rect 0 0 20 12 fill orange`, `circle 15 3 2 fill yellow`, `rect 0 0 20 12 fill sky` -> the sky line out,
   the sun kept (the circle lies inside B).
4. Update the three asserts that quote "write rect 0 0 20 12 fill orange": tests/bench_1244_4b.js:189,
   tests/bench_1245_small.js:223 and :405 (the integrator's, not the worker's, as tests are not modules).

**Reads, mends or fills?** It mends (takes a line out): a reviewer tries it with skies of their own, right
ones above all. **Small.**

---

## Order 4 (optional). A roof drawn on its point

Not to pass make-sunset-house; it is what the row showed that Lantern lets through. In the 9B's reply the
house's "roof" is `tri 4 8 2 5 6 5` over the wall `rect 2 8 4 3`: its one point at y 8 on the wall's top, its
base at y 5 above: a triangle standing on its point. AI_DRAW `asked()`'s `roofed` test passes it (its lowest
point is within 1.5 of the wall's top and its highest above it), and so does the bench check: with only the
hidden white rect taken out the reply passes (t4.js: `house w/o hidden: true`), with that roof and no hill.

**Owns.** A new module **AI_ROOF_CHECK** (about 2,000 characters), after AI_DRAW_CHECK, registered as
AI_DRAW_CHECK registers its words check (wrap the drawing action's build, push a problem).
`// Depends: AI_ACTIONS (the drawing action) -- feature-detected`.

**Behaviour.** For a question with house / cottage / cabin / hut / barn / farmhouse, and no "butterfly",
"v-shaped" or "upside" in it: a tri with exactly one point within 1 of a wall's top (a rect 2 to 16 wide, 2 to
10 high, as `asked()` reads walls) and inside the wall's width, and both other points at least 1 above it, and
no other tri or rect roofing that wall the right way up: one problem,
`the tri “tri 4 8 2 5 6 5 fill brown” stands on its point on the wall “rect 2 8 4 3 fill brown”: a roof’s base lies along the wall’s top and its point is above it: change that line to: tri 1 8 4 5 7 8 fill brown`
(base on the wall's top from one cell left of the wall to one right, the point above the middle at the tri's
own height, the model's own fill).

**Must NOT.** Fire on a right roof, a roof on another wall, a sail, a flag, a tree, a mountain (no wall under
it), a kite. The ideals of every house question build as before.

**Acceptance.** The 9B's reply without `rect 18 10 4 1 fill white`: one problem, the sentence above. The ideal of
make-sunset-house and make-cottage-tree-b: no new problem. A butterfly-roof question: none.

**Reads?** Yes, a reviewer. **Small.** The director may well leave it for later.

---

## Left failing: make-sunset-house

- The first reply ran away: it painted a strip of 2-by-1 black and white rects along y 10 and then wrote
  `rect 10 10 2 1 fill black` ... `rect 18 10 2 1 fill black` over and over until it was cut off. Nothing Lantern
  showed has such a strip: the drawing guide's example (Hut by a tree) has no repeated shapes, and the guide
  says "Paint an area ... with ONE big shape, never rows of small squares". It is the model's own loop.
  Lantern's run-away send-back was right and gave the line (`rect 10 10 10 1 fill black`).
- The retry's remaining complaint is right: `rect 18 10 4 1 fill white` runs from x 18 to 22 (off the grid at
  20), and `rect 18 10 2 1 fill black` straight after it covers all of it that is on the grid. A small point,
  but true.
- The picture is wrong in ways no check names: the roof stands on its point (Order 4), the second house has no
  roof, and there is no hill (a flat tan strip). Passing it would be wrong. Leave it failing.

## Pre-existing things seen on the way (not orders)

- AI_DRAW's sunset rule counts `blue` (#2563eb) and `cyan` as "the blue of day" for dusk and twilight too
  (t4.js: "Draw a lake at dusk." with `fill blue` is sent back to orange). A deep blue sky at dusk or twilight
  is right. Order 2 keeps its mend away from those words; the complaint itself is AI_DRAW's, for a later order
  (it would share AI_DRAW with Order 2, so not this version).
- The 9B in set A first drew the parallel lesson as a series ring plus an `Rtot` resistor; AI_MAKE_LAYOUT's two
  sentences (total is a note; wired in series -> the wire lines) fixed it in one round. The same kind of
  sentence is what Order 1 gives the open circuit.
## Order 2: The sentence to quote, when an answer's word is a form of "be" (LIBRARY_CHECKS pointTo)

- **Rows:** seasons-cause (9B, set A). Kind: every library answer the citation check sends back with "no quote
  says ..." whose added words include "being" (or "having", "doing"), where a passage holds a sentence with all the
  rest.
- **Root cause:** LIBRARY_CHECKS `verify` -> `pointTo(miss, sources)` needs every missing word in one sentence;
  `unsupported()` lists "being" (not in `WEAK`, and `akin()` cannot match it to "be"), so no sentence is found and
  the line to write is not sent: "...: QUOTE the sentence from the passage that says it".
- **owns:** LIBRARY_CHECKS (42,416 chars; the change is in `pointTo` only, ~2 lines). No new module is possible:
  `pointTo` is private to LIBRARY_CHECKS and runs inside `verify`. If another order this day owns LIBRARY_CHECKS,
  fold this into it.
- **Behaviour wanted:** `pointTo` passes over the words `being`, `having`, `doing` when matching (it still needs every
  other word, by `akin`, in one sentence), and returns null when nothing else is left. `unsupported()`, `WEAK` and
  the half rule are untouched: what counts as unsupported does not change, only whether the sentence that supports
  it is named.
- **Must NOT:** add "being" to `WEAK` (replayed: the seasons reply then passes with its claim unquoted); point at a
  sentence that lacks any content word; change any problem other than the "no quote says" one.
- **Acceptance check (node, as `seasons_check.js` here does: cut LIBRARY_CHECKS out, run it with
  `window = {Lantern: {assistChecks: []}}`):**
  - seasons row (`train/runs/lantern-bench-202612101326.json`, id seasons-cause; its passages are whole, its
    reply is whole up to the cut QUOTE [3]): `Lantern.libraryVerify(reply, sources, q).problems[0]` contains
    `passage [1] says it in` and `the Sun to be higher in the sky during the summer months, which increases the
    solar flux` -> and the reply's ANSWER line plus `QUOTE [1]: It is Earth's axial tilt that causes the Sun to be
    higher in the sky during the summer months, which increases the solar flux.` verifies `ok: true`.
  - The same reply still has a problem (it is not passed by the change).
  - Three of the kind (write passages of your own): an answer "...is being replaced by solar power [1]" with a
    passage "Coal is replaced by solar power in many places." -> points at it; "...having eight legs [1]" with
    "Spiders have eight legs." -> points (`akin` does not join "having" to "have"; it points because "having" is
    passed over and "eight", "legs" are there); an answer whose missing words include "being" and "volcanic" with no sentence
    saying "volcanic" -> no pointer (problem ends "QUOTE the sentence from the passage that says it").
  - tests/library*.js, library_quote_1251.js, bench_set_b.js, the whole `npm test`.
- **Adds a rule that reads/points:** yes (which sentence is handed back as the line to quote). Reviewer.
- **Size:** small.

## Order 3: A fact row keeps its whole reply (AI_BENCH row recorder)

- **Rows:** none fails because of it; it misled the reading of seasons-cause (the "cut off mid sentence" QUOTE),
  and it cuts typhoid-cause-b and tb-cause (both PASSED) at exactly 600 characters, mid-word ("typhoi", "Facts from
  the inf"). Passed rows are read by `train/log_to_runs.py` as training examples: a right reply cut mid-quote is a
  broken example, and a cut fact row cannot be replayed through `libraryVerify`.
- **owns:** AI_BENCH (28,562 chars; the change is line ~28012-28013 only).
- **Behaviour wanted:** `reply` and `first` of a `fact` row kept to 1,500 characters (as a make row), the rest as now.
  Nothing else in the bench changes; grading is already on the whole text.
- **Must NOT:** change grading, the summary, the CSV, or another kind's limit.
- **Acceptance check:** `Lantern.aiBench.run` with a stub engine answering a fact question with a 1,200-character
  reply -> the row's `reply.length === 1200`; a tool row's reply still cut at 600. (Also note for the lead, not this
  order: `tools/bench_headless.py` prints failed rows' replies to `--reply-chars` 700; passed rows are printed
  whole. And training data built from earlier runs may hold fact replies of exactly 600 characters: worth a filter
  in train/, a separate order.)
- **Adds a rule:** no. **Size:** small.

## Left failing

- silver-conductor: the 9B's search words on one row once; the 35B passed it the day before on the same engine; no
  table of Lantern's could answer it without new figures. A conductivity/resistivity table for wire metals (silver,
  copper, gold, aluminium) would serve the Electrical tile too, but it is new figures: a lesson with a named source
  and a checker, for the queue, not today.

## Surprises

- The 9B declines BEFORE looking up on 8 of 20 set-B and 7 of 20 set-A fact rows (first reply "ANSWER: Not in my
  library."), each costing a turn (3 to 7.5 s); Lantern's decline-then-search rescued 14 of 15. The full prompt
  puts the decline rule and its example ("Who won the last election?") right after the LOOKUP rule. Worth a look by
  whoever owns ASSIST_CORE's prompt, measured as the pair on both sets; not part of these orders.
- LIBRARY_ENGINE's `more` rescue only reads capitalised names, so any question about a common noun (iron, salt,
  rice) whose own words rank a generic article first gets no second chance. Not proposed: order 1 covers the
  elements, and a general change there is a ranking rule that needs its own evidence.
## (Not an order; for the lead) the header's placeholder in the guide

`MAKE <KIND>: <what you are changing, in a few words>` is the likeliest thing a 9B fills with the change. Changing
it ("<a name for it, a few words>") would touch every door's prompt and the no-block re-ask, and `titled()`'s
guard `/^what you are changing\b/`; it changes the protocol that is to be frozen and can only be judged by a bench
run on every model. With Order 1 the likeliest thing written already comes out right (design rule 1), so I do not
propose it now.

## Open, not ordered (no row shows them)

- A header with the SAME command as a line but another target (`set A7 Femi` / `set B7 81` / `set C7 64`): a name
  today and after Order 1 (A7 lost, nothing said). If a run shows a model writing this, the rule would be "same
  command, a target no line below touches": not guessed now.
- Joined blocks (two MAKE blocks in one reply): the second block's header is dropped as a name; same rule could
  apply at each join point.
- `AI_DOOR_ACT` is ~7,300 tokens, over the 2,500 target; not split here.
