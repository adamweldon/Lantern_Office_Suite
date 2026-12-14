# s1: the order of ASSIST_CORE's full prompt (LAB L2), and the arrow

Sub-lead s1, 2026-12-13, branch `wip-2026-12-13-prompt-library-music` (src = `lantern-1.24.56`, last src commit 4817726).
Planning only: no file in `src/`, `tests/`, `tools/` was touched. Every figure below was measured by the scratch
scripts in `/tmp/claude-0/-home-claude/391d6dbc-e7e0-5495-b6dd-2ac05025342e/scratchpad/s1/` (`prompts.js` builds the
prompts in jsdom, `analyze.py` and `kept.py` read them; `patched.inner.html` is a scratch copy with the move made,
used only to measure and to see which tests notice).

## 0. Who gets the full prompt

`A.buildPrompt(question, cards)` (ASSIST_CORE) returns AI_PROMPT's short prompt when `Lantern.assistPromptFor`
gives one (prompt mode `short` or `library`, and the question is a sum Lantern can see); otherwise it builds the full
prompt. In mode `auto` the full prompt goes to the kit's server with a model of 3B or more, and to the built-in
engine with a model of 3B or more (AI_WEBGPU_ROUTE overrides `P.active`). So: the 4B on GitHub, Adam's 4B/9B/35B on
the built-in engine. The 2B and 0.8B do not see it (unless forced to "full").

The bench sends every item that is not `make`, `chat`, `reason` or `alone` through `A.solve`, which calls
`A.buildPrompt(q, A.match(q))`. Offline that is 76 questions in set a and 76 in set b (tool, multi, need, fact,
unknown, safety); all 152 begin "You are a careful calculation assistant". In the kept runs 68 (a) / 69 (b) first
rounds are full formula prompts (some safety rows are answered before the model by a guard).

## 1. Structure today, and what varies before the end of FUNCTIONS

Typical question `mars-escape` ("What is the escape velocity from Mars, in m/s?", 0 numbers, 1 card), offsets in
characters (offset of the section's heading line):

| section | no library | library ready |
|---|---|---|
| "You are ..." | 0 | 0 |
| Rules: | 80 | 80 |
| (library rule lines: LOOKUP rule + its decline, else the plain decline) | inside Rules | inside Rules |
| EXAMPLES | 1,207 | 1,417 |
| conditional NEED pair "Q: How long will it take to fill my water tank?" / "NEED: How many litres ..." (127 chars) | 1,369 | 1,579 |
| LOOKUP example pair (only when library ready) | - | after the NEED pair |
| FUNCTIONS heading | 1,498 | 1,764 |
| end of FUNCTIONS block (5,499 chars, the same for all 152) | 6,997 | 7,263 |
| RECIPES (only when cards) | 6,999 | 7,265 |
| QUESTION: | 7,237 | 7,503 |
| "The question gives these numbers: ..." (only when 2+ numbers) | after QUESTION | after QUESTION |
| unit note (`Lantern.aiUnitNote`, only when no card) | last | last |
| length | 7,293 | 7,559 |

Everything that can vary before the end of FUNCTIONS, by source:

1. **The NEED pair** (ASSIST_CORE, `A.buildPrompt`, lines 20689-20694 of `src/lantern.inner.html`): shown when
   `Lantern.aiQuestionNumbers(question).length < 2` (AI_NEED_GIVEN's reader). Varies per question. **This is the only
   per-question difference before the end of FUNCTIONS in mode `full`** (measured: 2 distinct prefixes in each set,
   with and without the library, differing only by these two lines).
2. **The library lines** (`lib = Lantern.library.ready()`): the LOOKUP rule or the plain decline in Rules, and the
   LOOKUP example in EXAMPLES. Varies per session (library attached or not), not per question. Constant through a run.
3. **The FUNCTIONS list** (`A.toolCard(question, cards)`): filtered by `Lantern.assistToolFilter` (AI_PROMPT) only in
   modes `short`/`library`; in `full` it returns null and the whole catalog is printed. Measured: 1 distinct
   FUNCTIONS block (5,499 chars) over all 152 questions. `Lantern.assistToolFamilies` (TEXT_FUNCS) acts only inside
   the filter, so not in `full`.
4. **`Lantern.assistPromptWrap`** (LIBRARY_CATALOG, line 83849): returns null unless prompt mode is `library`. Not in
   `full`. In mode `library`, the full body is wrapped for questions the short prompt does not take (27 of 76 in a,
   30 of 76 in b, all with fewer than 2 numbers, so the NEED pair is constant there); the wrap puts a fixed 552-char
   start before Rules, plus, for 1 question of set b, a shelf header ("This question is most likely on shelf 7.2 ...")
   before Rules. That header is LAB L3's business, not L2's.
5. **`Lantern.assistPromptFor`** (AI_PROMPT): replaces the whole prompt in `short`/`library`; not in `full`.
6. Nothing else: `Lantern.assistBuiltins` and `Lantern.assistCatalog` are constants; `Lantern.assistCardFits`
   changes only cards (RECIPES), which already come after FUNCTIONS.

Checked against the real thing: the first-round prompts kept in the 8 runs of `train/runs/lantern-bench-2026121*.json`
that keep prompts (1.24.54 and 1.24.55; 9B, 35B, 4B; library attached; mode full) are **byte-identical** to the
prompts 1.24.56 builds offline with `Lantern.library.ready` returning true: 137 of 137 (68 + 69). So the offline
build is a faithful stand-in for the bench's full prompts, library lines included.

## 2. Consecutive formula prompts: common prefix today

Offline, 1.24.56, consecutive formula questions in set order (75 pairs per set):

| | set a | set b |
|---|---|---|
| pairs first differing before the end of FUNCTIONS | 12 (all at 1,369; 1,582 with library) | 12 (same offsets) |
| ... first differing in RECIPES | 29 | 26 |
| ... first differing in QUESTION | 34 | 37 |
| common prefix min / median / max (no library) | 1,369 / 6,999 / 7,245 | 1,369 / 7,009 / 7,245 |
| questions with fewer than 2 numbers (pair shown) | 49 of 76 | 49 of 76 |

(1,582 with the library = 1,579 + "Q: ", shared with the LOOKUP example's "Q: Who painted ...".)

Kept runs (8 runs, consecutive formula first rounds in run order): 67 (a) / 68 (b) pairs, **12 in every run** first
differ before the end of FUNCTIONS, all at 1,582; strictly adjacent requests (no chat/make request between) that are
both formula prompts: 88-94 per run, of which the same 12. This matches LAB L2 (12 of 64).

With the move made (scratch copy, section 3): **0** pairs differ before the end of FUNCTIONS; every full formula prompt
shares its first 7,135 characters (library) / 6,869 (no library) with every other; min common prefix 7,137 / 6,871.

## 3. What changes: one module, one function

- **ASSIST_CORE** only: 37,222 characters, 547 lines (lines 20513-21060). The function `A.buildPrompt`: 5,029
  characters, 76 lines (20643-20718). No other module has to change.
- AI_PROMPT's short prompt (`P.assist`), LIBRARY_CATALOG's wrap, PROMPT_CACHE (token-based, reads no section),
  AI_NEED_GIVEN (finds the example by its text, `EXAMPLE = /tank hold, and how many litres a minute flow in/`, line
  89397, not by position) are unaffected.

The smallest exact change, every line's text unchanged (the one I measured in the scratch copy):

today (in EXAMPLES, after "ANSWER: Not in my library." and before the LOOKUP example):

```
    var nums = window.Lantern.aiQuestionNumbers ? window.Lantern.aiQuestionNumbers(question) : [];
    if (nums.length < 2) {
      out.push("Q: How long will it take to fill my water tank?");
      out.push("NEED: How many litres does the tank hold, and how many litres a minute flow in?");
    }
    if (lib) { out.push("Q: Who painted the Mona Lisa?"); out.push("LOOKUP: Mona Lisa painter"); }
    out.push("");
    out.push("FUNCTIONS");
    out.push(A.toolCard(question, cards));
```

after (the `nums` line stays where it is, because QUESTION still uses it; the `if` block moves to just after
`out.push(A.toolCard(question, cards));`, before `if (cards && cards.length) {` that opens RECIPES, with one blank
line in front of it):

```
    var nums = window.Lantern.aiQuestionNumbers ? window.Lantern.aiQuestionNumbers(question) : [];
    if (lib) { out.push("Q: Who painted the Mona Lisa?"); out.push("LOOKUP: Mona Lisa painter"); }
    out.push("");
    out.push("FUNCTIONS");
    out.push(A.toolCard(question, cards));
    if (nums.length < 2) {
      out.push("");
      out.push("Q: How long will it take to fill my water tank?");
      out.push("NEED: How many litres does the tank hold, and how many litres a minute flow in?");
    }
```

Resulting order for a question with fewer than 2 numbers: ... EXAMPLES (panel, election, [Mona Lisa]) / blank /
FUNCTIONS / blank / Q tank / NEED tank / blank / RECIPES ... / blank / QUESTION. With library, typical question:
FUNCTIONS 1,636, FUNCTIONS end 7,135, Q tank 7,137, RECIPES 7,266, QUESTION 7,504, length 7,560 (+1, the blank).

Measured on the scratch copy over all 152 questions, with and without library: non-blank lines are the same multiset
as today for 152 of 152; the 54 questions with 2+ numbers are byte-identical; the 98 others have exactly one more
blank line; the text from "\nQUESTION: " to the end is identical for 152 of 152; the comment block (1.24.5) above
the `if` should move with it.

Without the blank line the pair would run straight on from the last FUNCTIONS line and read as one of the functions.
Whether the pair then needs a heading of its own (e.g. a second "EXAMPLE" line) is a wording change, not a
re-order; it is not in this change and would break the "same lines" check.

### Tests and records that read the prompt by position or whole

Run on the scratch copy (rebuilt site and bundle) - these 12, the ones that call `buildPrompt` or read the full
prompt's sections: ai_layer, small_models, given_numbers, tools_fit, chat_routing, cards_orbit, jul20_assist_astro,
catalog_1238, bench_1245_small, library, bench_rounds, library_timing. **11 pass; 1 fails:**

- `tests/library_timing.js` - "what the model was asked is word for word what 1.24.51 asked it (3 calls)" compares
  against `tests/fixtures/library_timing_baseline.json`, whose 3 recorded messages are all full prompts with the NEED
  pair (grep: 3 "careful calculation assistant", 3 "fill my water tank"). First difference at 1,636. Its expectation
  must be brought to the new order: either rewrite the 3 recorded messages with the same move (keeps every other
  word as 1.24.51 asked it), or re-record with `--record` on the new tree (loses the 1.24.51 guard; its `about`
  says "untouched 1.24.51 tree").

Grep, the rest (no change needed, all by content not position):
- `tests/given_numbers.js` (line 140) and `tests/given_numbers_make_baseline.js` (32): `needExample` is a regex
  presence test; still the same 152 answers.
- `tests/small_models.js` 126: `/Q: How long will it take to fill my water tank\?\nNEED: .../` - the two lines stay
  adjacent; passes. 142: `/EXAMPLES\n/` and "Q: Who won" present; passes.
- `tests/jul20_assist_astro.js` 45 (`/RECIPES/`), `tests/catalog_1238.js` 128 (OPEN 7.3's own prompt), the
  `/FUNCTIONS/` absences in `tests/small_models.js` 157-162 and `tests/bench_1245_small.js` 325-326 (Chat prompts).
- `tests/fixtures/review8_1247.json` names "careful calculation assistant" once, not a prompt (no EXAMPLES).
- `tests/review3_rows9b_s1.js` hashes `aiAct.prompt` (MAKE), not Assist.
- `train/runs/*.json` keep the old prompts as records; nothing replays them as expectations
  (`tests/bench_rounds.js` declares `BASE_FILE` but never reads it).

The whole `npm test` on the scratch copy: see the note at the end.

## 4. The risk of the moved example

Today the NEED pair stands ~5,600 characters before the question. Moved to just after FUNCTIONS it stands **as far
from the question as anything after FUNCTIONS can**: the only question-dependent text between FUNCTIONS and QUESTION
is RECIPES, and the pair goes before it. But:

- For the questions that show the pair, 27 of 49 in set a and 30 of 49 in set b have **no recipe card**, so the
  pair would sit directly above "QUESTION:" (one blank line between). That is the place a small model copies from
  (CLAUDE.md, 1.24.5: a recipe card that nearly fits is copied as it stands; 1.24.4: "the instructions' own example
  of a NEED" written for four unrelated questions). 33 of 49 (a) / 36 of 49 (b) have no number at all.
- For the 22 (a) / 19 (b) with a card, the pair is 167 to 735 characters (median 236) above QUESTION, with the
  card between.
- The safety net is partial: AI_NEED_GIVEN's `given()` sends back a NEED that is the example word for word only when
  the question has at least one number (`if (!need || !nums.length) return ""`, then `EXAMPLE.test(need)`). For the
  33/36 zero-number questions a copied example would go to the person as Lantern's question.
- Evidence so far: copies of this exact NEED are only in `tests/fixtures/bench_run_1244_2b.json` (3),
  `bench_run_1244_08b.json` (2), `bench_run_1245_08b.json` (2) - 2B/0.8B, before they got the short prompt. In the 8
  kept full-prompt runs (4B, 9B, 35B; 639 formula rows) **0** replies copy it (7 hits on "tank hold" are the
  jerrycan/tank questions' own answers). No model has answered the reordered prompt (LAB L2, "Not run").
- Moving the whole EXAMPLES section after FUNCTIONS (another way to keep lines unchanged) would bring the
  "=300*5/1000" and "Not in my library" examples next to the question too: both have been copied before (1.24.4's
  /1000; 1.24.5's eleven declines). Do not do that.

There is no placement after FUNCTIONS that is farther from the question than "first thing after FUNCTIONS". If the
lead wants the pair never adjacent to QUESTION, that needs either RECIPES to come before it for carded questions
(nearer, not farther) or a wording/heading change (not a re-order). So: replay before and after on more than one
model, as LAB L2 says (the 4B's GitHub run is the full prompt on llama-server; Adam's 9B on the built-in engine).

## 5. The arrow

Where: ASSIST_CORE `A.buildPrompt`, RECIPES loop, line 20707: `out.push("  " + c.compose + "   -> " + c.out);` -
the line to copy, then three spaces, "-> ", what it gives. Shown in the full prompt of every question with a card:
85 of 152 prompts (a+b). The short prompt fixed this in 1.24.7 ("gives:" on its own line above).

Count of replies where a model wrote an arrow (->, =>, U+2192) on a line starting with "=":
- `train/runs/lantern-bench-2026121*.json`, 9 runs (9B x5, 35B x2, 4B x2; full prompt; built-in engine), 1,458
  replies (639 formula rows): **0**. No arrow anywhere in a formula row's reply or first reply.
- `tests/fixtures/bench_run_*_4b*.json`, 21 files (1.24.4 to 1.24.68 and 1.24.31-38), 394 replies: **0**.
- All `tests/fixtures/bench_run_*.json`: 68 such lines, every one in `bench_run_1246_2b.json` (the 2B on the short
  prompt, before 1.24.7).

So there is no evidence in a full-prompt run that the arrow is copied. `A.run` already sends an arrow back with the
line to write. By the lead's own rule: leave it.

## 6. Acceptance checks the lead can write before any worker starts (fail on 1.24.56)

Load the page as `tests/given_numbers.js` does (jsdom, `runScripts: "outside-only"`, `w.eval(js)`, `setTimeout`),
then:

```js
var L = w.Lantern, A = L.assist;
L.store.set("ai.prompt", "full");                       // never auto: pin the mode
function formulaItems(set) { return L.aiBench.questions(set).filter(function (it) { return !/^(make|chat|reason|alone)$/.test(it.cat); }); }
function prompt(q) { return A.buildPrompt(q, A.match(q)); }
function fnEnd(p) { var f = p.indexOf("\nFUNCTIONS\n"); return f < 0 ? -1 : p.indexOf("\n\n", f + 1); }   // the FUNCTIONS block has no blank line
function fixed(p) { return p.slice(0, fnEnd(p)); }
// library variant: var lr = L.library && L.library.ready; L.library = L.library || {}; L.library.ready = function () { return true; };  ... restore after
```

(76 items per set; all 152 prompts start "You are a careful calculation assistant" - assert that too, so a change in
routing cannot empty the check.)

(b) one fixed start: for lib off and lib on, `new Set(all.map(function (p) { return fixed(p); })).size === 1`, and
`fnEnd(p) > 5000` for every p. Today: 2 distinct (lengths 6,997 and 6,869 / 7,263 and 7,135). Also: for every
consecutive pair in each set, common prefix length >= fnEnd. Today 12 per set fail at 1,369 / 1,582.

(a) the same lines: needs today's prompts. Two ways:
1. A fixture recorded from the untouched source, as `tests/given_numbers_make_baseline.js` does:
   `git show lantern-1.24.56:src/lantern.inner.html > /tmp/x.html` and a maker script run with `LANTERN_SRC=/tmp/x.html`
   writing `tests/fixtures/prompt_order_baseline.json` = for lib false and true, for each set and item id: `{q, whole:
   sha256(prompt), lines: sha256(non-blank lines sorted, joined by "\n"), blanks: count of "" lines, tail:
   sha256(prompt.slice(prompt.indexOf("\nQUESTION: ")))}`, plus the FUNCTIONS block once in full (5,499 chars) for
   messages. About 40 KB. Then the check: `lines` equal for all 304; `tail` equal for all 304; `whole` equal for the
   54 x 2 with 2+ numbers; for the 98 x 2 others `whole` differs and `blanks` is today's + 1 (or exactly equal, if
   the worker is told to add no blank line - decide which in the order).
2. No new fixture: the `prompts` of `train/runs/lantern-bench-202612121642.json` (a) and `...1723.json` (b) are today's
   prompts byte for byte (verified 137 of 137, library on). Covers lib on only, and 137 not 152 questions; ties a
   test to `train/`. Option 1 is the better guard.

(c) placement: for every prompt with the pair, `p.indexOf("\nQ: How long will it take to fill my water tank?") ===
fnEnd(p) + 1` (first thing after FUNCTIONS, after one blank line), and it is before `"\nRECIPES"` when present and
before `"\nQUESTION: "`. Present exactly when `L.aiQuestionNumbers(q).length < 2` (given_numbers.js already holds the
presence per question against 1.24.54).

(d) untouched neighbours: `L.aiPrompt.assist(q, A.match(q))` (short prompt) byte-identical to today for all 152
(fixture hash), and `tests/library_timing.js` updated as in section 3.

## Note: the whole suite on the scratch copy

Not finished: on this 2-core sandbox `run_all.js` ran 53 of 260 steps in 9 minutes (all PASS), and a parallel
runner of the rest got 6 more (all PASS) before I stopped it (browser grid replays). So the whole suite was NOT run
on the moved prompt; the 12 prompt-reading tests above were run in full (11 pass, library_timing fails as said).
The worker's own `npm test` is the gate.
