# Sub-lead s3: where a number came from (LAB.md L6, (a) to (c))

Request: `agent/LAB.md` item L6, (a) to (c) only (Adam's focus line of 2026-12-11, evening). (d), what Lantern
says to the model when it cannot tell, waits: **the wording of both messages stays exactly as it is.**

Acceptance test: `tests/given_numbers.js` (131 checks; ends `ALL GIVEN NUMBERS CHECKS PASS`). Its baseline,
`tests/fixtures/given_numbers_baseline.json`, was made from the untouched 1.24.54 source by
`tests/given_numbers_make_baseline.js` (it refuses to run on a changed source). Do not remake the baseline.

On the untouched source: **91 of 131 fail**. With all three orders in place it must pass whole. A scratch
prototype of the rules below (the sub-lead's, kept out of the repository, not to be copied) passed all 131 and
changed the result of no other node test in `tests/run_all.js` that runs in a copy of the repository.

---

## 1. What was found

### The two checks (AI_CHECKS, about 11,992 tokens, L29161-29857)

| check | line | what it reads |
|---|---|---|
| `invented-input` | 29545 | `inputs(question, expr, given)` (29521): a bare number in a required input of a catalog function, not one of `questionNumbers(given)` or a factor/combination of them |
| `number-not-in-question` | 29847 | `unexplained(given, expr)` (29222): a literal of the formula not in `questionNumbers(given)`, `FIXED`, `cardNumbers()` (numbers in every card's **compose**), or one step from the question's numbers |

`given` = the question + the passages (`ctx.sources`) + `alsoGiven(question)` (29544: `Lantern.assistGiven`, the
cells of an open sheet, filled by AI_DOORS at 70647). That is the hook that "counts as given" today; it gives
text, read by `questionNumbers`. A shown card's `pre` and slot `hint` are never read; nor is `run.steps`; nor
PLANET's table.

How a check learns the cards: it does not. Checks are called `fn(question, exprText, run, ctx)` with
`ctx = {text, parsed, sources}` (ASSIST_CORE `solve` 20905; ASSIST_CHAT 22562-22683 with `sources: null`).
`solve` shows `A.match(question)` (20913); the short prompt (AI_PROMPT `P.assist`) shows at most two of them.
So the look below calls `Lantern.assist.match(question)` itself: the same cards the full prompt shows, a
superset of the short prompt's. Accepted: a fact from a card the question matched is about that question's
subject.

### The readers of the question's numbers

| module | function, line | today | in this version |
|---|---|---|---|
| AI_NEED_GIVEN (~1,803 tok) | `numbers(q)` 89242, exported as `Lantern.aiQuestionNumbers` 89258 | "2e30 kg" -> "2 e"; "6 x 10^24 kg" -> "6 x", "10", "24 kg" | **n1**: one number |
| ASSIST_CORE (~9,229 tok) | `buildPrompt` 20689 and 20712: "The question gives these numbers" and the NEED example (`nums.length < 2`) | calls `Lantern.aiQuestionNumbers` | follows n1; **not owned**, no edit |
| AI_PROMPT (~3,087 tok) | `P.assist` 28314 and 28356: the same line, and the NEED rule (`nums.length < blanks`) | calls `Lantern.aiQuestionNumbers` | follows n1; **not owned**, no edit |
| AI_NEED_GIVEN | `answer` 89304: "Lantern: the question gives these numbers: ..." after a NEED | `numbers(q)` | follows n1 |
| AI_NO_FORMULA | `numbers` 30033 (counts, and `filled()` 30111) | calls `Lantern.aiQuestionNumbers` | follows n1 (a span such as "2e30 kg" never fills a card: `filled()` reads `^(-?\d+(\.\d+)?)\s*(.*)$`, unit "e30 kg" is no card's unit) |
| AI_CHECKS | `questionNumbers(q)` 29205, used by `unexplained`, `inputs`, `unusedSteps`, `extraTimeStep`, `ampHoursOff` | "2e30" -> 2, 30 | **n3**: the span's value added |

Seen, not changed in this version (each reads numbers for its own narrow purpose; none sends "ask with NEED"):
AI_RESULT_CHECKS `numbers` 89426 (`rechainNumbers`, `repair`), AI_UNITS 29907 and 29984, AI_PROPORTION_CHECK
91713, AI_CHECKS `heights` 29244 and `unitNums` 29559, LIBRARY_CHECKS `numbers` 31851 (a passage that writes
"5.97 x 10^24 kg" is read there as 5.97, 10, 24: worth a later item).

Consequence to know (not a fault): for a question that writes a number so, the count of numbers changes, and
with it ASSIST_CORE's NEED example and AI_PROMPT's NEED rule (e.g. "...of 6 x 10^24 kg?" alone: 3 numbers
today, 1 now, so the example appears and the line does not). No bench question of sets a and b writes a number
so: the test holds every one of their numbers lines, short and full, and NEED examples as on 1.24.54.

### What today does with L6's cases (measured, untouched source)

- `=WEIGHT(70,1.625)` (Moon): number-not-in-question, 1.625.
- `=ESCV(6371000)` (Earth's surface): invented-input, 6371000 for r (FIXED has 6371000, but `inputs` does not read FIXED).
- `=2*1.5*1.2` / `=CONVERT(3.6,...)`: 3.6. `=35786000+6371000` / `=ORBITT(42157000)/3600`: both checks, 42157000.
- `=CONVERT(SMAXIS(86164),"m","km")-6371` (geostationary): both checks, 86164.
- `=SCHWARZ(2e30)`, `6e24`, `6.0E24` under such a question: number-not-in-question.
- `=RUNTIME(10,60)`, `=FEEDKG(2,30,800)`, the slip `=5*40`/`=2000/800`: sent back (must stay so, word for word).
- Kept runs: 388 distinct (question, reply) pairs with an = line; 133 questioned by some check; 59 by the two.

---

## 2. The rules

### (a) One number: `Lantern.aiSciNumbers(text) -> [{at, len, text, value}]`

Spans of `text` that are one number written in scientific notation, sorted by `at`, never overlapping.
Forms, tried in this order; a character taken by one span is not read again:

1. **times ten**: `[sign]` mantissa, spaces or tabs, one of `x X \u00d7 * \u00b7 \u22c5`, spaces or tabs, `10`, then
   either `^` or `**` with an exponent (spaces, an optional `(`, `[+-]?\d{1,3}`, an optional `)` allowed), or a
   superscript exponent (an optional `\u207b` or `\u207a`, then 1 to 3 of `\u2070 \u00b9 \u00b2 \u00b3 \u2074`-`\u2079`).
   Not followed by a digit or a `.`.
2. **e**: `[sign]` mantissa, `e` or `E`, `[+-]?\d{1,3}`. Not followed by a letter, a digit, `_`, or `.` and a digit.
3. **bare power of ten**: `10` with an exponent as in 1, not preceded by a digit. Its mantissa is `1`.

- mantissa: `\d+(\.\d+)?` (no thousands commas).
- sign: a `-` directly before the mantissa belongs to the span only at the start of the text or after
  whitespace or `(`. Otherwise it is not part of the span.
- before the span's first character: the start, or any character except a letter, a digit, `_`, `.`, `#`, `^`;
  and not a `,` that follows a digit ("1,5e3" is a decimal comma or a list: not read).
- `text`: sign + mantissa as written + `e` + exponent, the exponent without `+` and without leading zeros
  (`-` kept): "6.0E24" -> "6.0e24", "2E+30" -> "2e30", "6 x 10^24" -> "6e24", "10^6" -> "1e6",
  "1.6 x 10^-19" -> "1.6e-19". The formula engine reads every such text.
- `value`: `parseFloat(text)`; a span whose value is not finite is dropped.

Why each form, by rule 7 (what else can it be?): "a 2 x 4 board", "cut 3 x 10 m lengths", "a 2 x 3 m rug" have no
`^`, `**` or superscript after the 10, so they are not read. A power of ten written with `^`, `**` or a
superscript is a number whatever else is around it. "2e30" glued to a letter (`#2e30ff`, `0x1e10`, `B12e5`,
`2e30kg`, `4e30x`) is a colour, an address, a part number, or not sure: not read. `2e30kg` stays unread
(a limit, said). Every row is in the test's table, with what `aiQuestionNumbers` shows.

`Lantern.aiQuestionNumbers` (AI_NEED_GIVEN `numbers`): each span becomes one item, `n` = the span's `text`,
`unit` = the word after it read exactly as today (the same pattern after optional spaces, the same `NOT_UNIT`
rule, "A" allowed), `text` = n + " " + unit (no space before %). The span's characters are blanked (each to
`#`) in the copy the existing pattern reads, so no digit of a span is read again. All items in order of
position, then the dedupe by `text` as today. Nothing else changes: for a text with no span the output is
the same array as today, word for word (the test holds it for all 322 questions of sets a and b).

In AI_CHECKS `questionNumbers(q)` the spans' values are **added** to what it reads today; nothing is taken
out. (Taken out, "6 x 10^24" would no longer give 6, and a model that writes it back as `=6*10^24` would be
newly questioned for the 6.)

### (b) and (c): `Lantern.aiNumberFrom(x, question, expr, run) -> {kind, what} | null`

`x` a number from the formula; `expr` the reply's = lines (`exprText`); `run` = `Lantern.assist.run(expr)`
(`run.steps`). Not a finite number: null. The looks, in this order; the first that finds it answers.

1. **card** (b). The cards: `Lantern.assist.match(question)` (feature-detected; a throw is no cards). Read in
   each card its `pre` and each slot's `hint`. First take out every example: from `e.g.`, `eg.`, `for example`,
   `for instance`, `such as`, or `like` followed by a number, to the end of its clause (the next `;` or `)`,
   or a `.` followed by whitespace or the end, or the end of the text). Then a number is a fact when:
   - it follows `=` and the clause before the `=` (from the last `;` `:` `,` `(` or `. `, or the start) has a
     letter and no digit: "Earth; sidereal day = 86164 s." -> 86164; "Mass in kg; on Earth g = 9.80665." ->
     9.80665. Not "(1 tonne = 1000 kg)", "(20 mA = 0.02)", "(7100 kHz = 7.1)", "2 tonnes = 2000", "0 = north";
   - in a slot's `hint` only: it is followed by `for <word>` or `for the <word>`, or by a word with a capital
     letter, and the question has that word (whole word, any case): "86164 for geostationary",
     "42164 for geostationary", "1.989e30 for the Sun", "5.972e24 Earth, 1.989e30 Sun", "5.79e10 Mercury",
     "0.2056 Mercury", "1.32712e20 Sun". With the slot's unit "km" the fact x 1000 counts too; with "m", / 1000.
   - numbers in card text: `\d[\d,]*(\.\d+)?([eE][+-]?\d+)?`, thousands commas taken out, not one glued to a
     letter before it (H2O, Ca(OH)2).
   Match: |x - v| <= 1e-6 |v|. Answer `{kind: "card", what: <card id>}`.
   NOT a fact: "e.g. 800" (the feed card's `pre`, FEEDKG's catalog line): the 4B's `=FEEDKG(2,30,800)` goes back.
2. **default** (b). For each function the reply calls (`NAME(`), its line in `Lantern.assistCatalog` (`d`),
   examples taken out as in 1: a number after `default` or `defaults` (an optional `is` or `to` between):
   "g defaults 9.80665", "z0 (default 50)". Match 1e-6. `{kind: "default", what: NAME}`.
3. **line** (c): the value of an earlier line of the same reply, typed out in place of ANS.
   - The = lines of `expr` (split at newlines, trimmed, those starting with `=`); their count must equal
     `run.steps.length`, else this look finds nothing.
   - Literals of a line are read as AI_CHECKS's `numbersIn` reads them (quoted strings skipped, a number right
     after `^` skipped, one glued to a letter or `_` before it skipped, e-forms read). x is "in" line k when a
     literal equals it to 1e-6 (1e-9 absolute).
   - x must be in at least one line, and for **every** line k it is in: some line j < k has `ok`, a numeric
     value v != 0, and |x - v| <= 0.001 |v| (0.1 percent: 3.6 for 3.5999999999999996, 42157000, a value
     rounded to three figures). `what` = "ANS" + (j + 1) for the lowest such j of the first line x is in.
   - Not when the line is a loop (rule 7: a step done twice is not a value carried forward), for any line k
     x is in:
     - a **circle**: line k's own value equals (1e-6) the value of a line before it ("=3600/1000" then
       "=3.6*1000": the 0.8B's eggs, 1.24.5);
     - a **repeat**: k > 0 and norm(k) = norm(k-1), where norm(i) is line i without `=` and whitespace, each
       literal (outside quotes) within 0.1 percent of a line before i written as `ANS` ("=50*2.5" then
       "=125*2.5": the 0.8B's room-air, 1.24.5).
   `{kind: "line", what: "ANS1"}`.
4. **planet** (c). Only when x has **4 or more significant figures** (the digits of `String(Math.abs(x))`'s
   mantissa, the point, leading and trailing zeros taken out): 1.625, 6371000 (6371), 384400, 86164 do;
   11.2, 12, 60, 800, 1000, 16 do not. Bodies: the keys of `Lantern.planetData` the question names (whole words,
   any case: sun, mercury, venus, earth, moon or lunar, mars, jupiter, saturn, uranus, neptune, pluto; not
   "solar"); plus the Sun when a body other than Earth, the Moon or the Sun is named; plus Earth when no body
   is named and the question has orbit, orbits, orbiting, satellite, satellites, geostationary, escape,
   altitude, launch or rocket. For a row `[mass, gm, r, eqr, a, days]`: mass; gm; gm / 1e9; r; r / 1000;
   eqr; eqr / 1000; gm / r^2; sqrt(2 gm / r); that / 1000; a and a / 1000 when there is one; days x 86400 and
   days when there are. Match: |x - v| <= 0.005 |v| (0.5 percent). `{kind: "planet", what: <body key>}`.
5. **element** (c). `Lantern.chem` (feature-detected). Elements the question names: every symbol of a
   formula token (a run of letters, digits and parentheses made only of symbols `Lantern.chem.bySym` knows,
   digits and parentheses, that has a digit or a `(`, or two symbols or more and a lowercase letter: H2O, O2,
   CO2, NaCl, Ca(OH)2; not "NO", "CO", "In", "He"); and, only when the question has such a token or one of
   molar, mole, moles, mol, atomic, atom, atoms, molecule, molecules, compound, compounds, element, elements,
   chemical, formula, g/mol, each element whose name stands in it as a whole word (also aluminum, sulphur,
   caesium). Match its `mass` to 0.5 percent; no rule on figures here (16 for O). `{kind: "element", what: <symbol>}`.
   Not molar masses of whole formulas: `=SUM(2,16,18)` for water stays questioned for 18.

Not explained, by design (and in the test): 2 and 800 in `=FEEDKG(2,30,800)`; 10 in `=RUNTIME(10,60)`; 12 in
`=60*12` for bricks (accepted today through FIXED, as L6 notes; the look makes it no wider); 11.2 for a
satellite's battery (3 figures); 56 for "iron fencing" (no chemistry); 1.62 for Mars; 0.02 in the ohm card's
example; 1.989e30 for "a star"; Mercury's 5.79e10 and 0.2056 for Venus; 800 where the line before gives 200.

What the two checks do with it (n3): a number for which `aiNumberFrom` answers is dropped from the list the
message names; when nothing is left the check says nothing; otherwise the message is built exactly as today
from what is left (so `=ESCV(69911000,1.2e17)` for Jupiter goes back naming 1.2e17 only).

---

## 3. The stubs (the lead creates them before the orders start)

```json
[
 {"name": "AI_SCI_NUMBERS", "after": "AI_NEED_GIVEN", "depends": [], "exports": [],
  "boundary": "Lantern.aiSciNumbers(text) -> [{at, len, text, value}]: the spans of text that are one number in scientific notation (2e30, 6.0E24, 1.5e-3, 6 x 10^24, 6\u00d710\u00b2\u2074, 10^6), sorted, text normalised to the form the formula engine reads (6e24). Reads nothing.",
  "stub": "(function () {\n  \"use strict\";\n  if (!window.Lantern) return;\n  window.Lantern.aiSciNumbers = function (text) { return []; };\n})();\n"},
 {"name": "AI_NUMBER_FROM", "after": "AI_SCI_NUMBERS", "depends": [], "exports": [],
  "boundary": "Lantern.aiNumberFrom(x, question, expr, run) -> {kind: card|default|line|planet|element, what} | null: where a number of a model's formula came from, when Lantern can tell. Reads Lantern.assist.match, Lantern.assistCatalog, Lantern.planetData, Lantern.chem, all feature-detected. Changes nothing.",
  "stub": "(function () {\n  \"use strict\";\n  if (!window.Lantern) return;\n  window.Lantern.aiNumberFrom = function (x, question, expr, run) { return null; };\n})();\n"}
]
```

Headers the modules carry when done:
- AI_SCI_NUMBERS: `Depends: none` / `Exports: Lantern.aiSciNumbers(text) -> [{at, len, text, value}]`.
- AI_NUMBER_FROM: `Depends: ASSIST_CORE (Lantern.assist.match), ASSIST_CATALOG, PLANET_DATA (Lantern.planetData), CHEM_DATA (Lantern.chem) -- feature-detected, read at call time` / `Exports: Lantern.aiNumberFrom(x, question, expr, run) -> {kind, what} | null`. It must NOT read `Lantern.aiChecks` (AI_CHECKS will depend on it: no circle). Write its own literal reader.
- AI_NEED_GIVEN: add `AI_SCI_NUMBERS (Lantern.aiSciNumbers)` to its Depends.
- AI_CHECKS: add `AI_SCI_NUMBERS (Lantern.aiSciNumbers), AI_NUMBER_FROM (Lantern.aiNumberFrom) -- feature-detected` to its Depends.

With the stubs in place every order's change keeps today's behaviour until the other's body is written.

---

## 4. The orders

All three may run at once (no two own a module). Classic script rules for all: ES5; no quote character in a
regex literal (`\x22`, `\x27`); every non-ASCII character as `\uXXXX` (the superscripts and the times signs:
patch with a script that emits the backslash, then count); every hook feature-detected and wrapped in
try/catch (a throw = nothing found); the module droppable (`node tests/ai_isolation.js`). Work in a scratch
copy of the repository with your candidate over `src/lantern.inner.html`; run
`LANTERN_SRC=<candidate> node tests/given_numbers.js`. Do not edit `tests/`.

### n1. One number for 2e30 and 6 x 10^24 (opus, reviewer)
- owns: AI_SCI_NUMBERS (fill the stub), AI_NEED_GIVEN (~1,803 tokens).
- Write `Lantern.aiSciNumbers` exactly as section 2 (a). Then in AI_NEED_GIVEN's `numbers(q)` read the spans
  first (feature-detected), as section 2 (a) says; nothing else in the module changes.
- Alone (with the AI_NUMBER_FROM stub and today's AI_CHECKS), these lines of the test pass: the two hooks'
  first line, every `aiSciNumbers(...)` and `aiQuestionNumbers(...)` row, "all 322 questions", "the prompt's
  numbers line", "full prompt", "short prompt", the two NEED answers, and the not-questioned rows
  "...read as one number" only after n3 is in.
- Must not change: any output for a text with no span (322 questions held word for word); the prompt text of
  ASSIST_CORE and AI_PROMPT other than the numbers on the line.

### n2. Where a number came from (opus, reviewer)
- owns: AI_NUMBER_FROM (fill the stub; about 1,500 to 2,000 tokens; keep it under 2,500).
- Write `Lantern.aiNumberFrom` exactly as section 2 (b), (c): the five looks, their order, tolerances, the
  4-figure rule, the loop rules, the `kind` and `what` values.
- Alone: every `aiNumberFrom(...)` row of the test passes (19).
- Must not: read `Lantern.aiChecks`; explain any number the test lists as not explained.

### n3. The two checks ask where a number came from (sonnet)
- owns: AI_CHECKS (~11,992 tokens: a heavy module; touch only these four places).
- (1) `questionNumbers` (29205): before `return out;`, add the `value` of each span of
  `window.Lantern.aiSciNumbers(q)` when it is a function (try/catch). Add only.
- (2) Next to `alsoGiven` (29544), a helper `fromSomewhere(x, question, expr, run)`: true when
  `window.Lantern.aiNumberFrom` is a function and returns something for `(x, question, expr, run)`; false on a
  throw or without it.
- (3) `invented-input` (29545): `u = inputs(question, expr, given)` then keep only the items with
  `!fromSomewhere(parseFloat(item.arg), question, expr, run)`.
- (4) `number-not-in-question` (29847): `u = unexplained(given, expr)` then keep only the numbers with
  `!fromSomewhere(x, question, expr, run)`.
- Pass `question` (not `given`) to the look. The messages are built from the kept list by the code as it
  stands: not one word of either message changes. `unexplained` and `inputs` stay as they are (the selftest
  at 30972 calls `unexplained`).
- Update the Depends line (section 3).
- Alone it changes nothing (stubs). To try the wiring, in your scratch copy only, put a throwaway body in
  AI_NUMBER_FROM that answers `{kind: "card"}` for 86164 and check that the geostationary row of the test
  then passes and `=FEEDKG(2,30,800)` is unchanged; then throw that body away.

### After all three
The whole of `tests/given_numbers.js` passes, then the lead's gates (`npm test`). The guard in it: none of the
388 kept replies newly sent back by any check; every reply the two checks questioned on 1.24.54 questioned word
for word but three (named in the test: geo-period's right first reply of 2026-10-28, freed; water-molar's
`SUM(2,16,18)`, now naming 18; rice-kg's first reply, now naming 8640); the 24 formula replies of Adam's two runs
of 1.24.54 questioned by nothing; the bench's ideal lines questioned by neither check.

### What a reviewer who did not see the writing should try (n1 and n2, then the three together)
Right replies above all: questions of its own writing with numbers in every form above (and forms not above:
`6.02 X 10^23`, `3 x 10^8 m/s`, `1e-9 F`, a number in brackets, at the end of a sentence, before a `%`), each with
a right formula; right replies that type out PLANET's figures (to 4 figures or more), a card's fact, an earlier
line's value rounded to 3 or 4 figures; chemistry with element names and formulas. Then numbers that must
still go back: a made-up input that is close to a constant of a body the question names, a card example in
another card's question, a fact of one body used for another, a loop of lines, a slip; and texts where `x` or
`e` between digits is not a power of ten. What it writes goes in `tests/fixtures/` and stays.

---

## 5. Not verified

- The lab's 880 and 344 first replies are not in the repository: L6's 49 of 54 is the lab's; here the cases are
  rewritten from LAB.md's description (the questions are this sub-lead's wording).
- No model was run. What this changes on the bench is nothing by construction (no bench question writes such a
  number; no kept right reply is newly questioned); what it changes for L6's wordings is the lab's measure.
- Chat (ASSIST_CHAT) calls the same checks with the same arguments; it is covered by the check-level rows,
  not by a Chat replay.
- The look takes every card `A.match` returns; the short prompt shows at most two. Accepted (section 1).
