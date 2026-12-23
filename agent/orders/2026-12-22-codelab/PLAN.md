# Code Lab and Turtle Code against the Arduino IDE, VS Code and Scratch, 2026-12-22: the sub-lead's plan (for 1.24.66)

Four orders, one wave, five new small modules. Three existing modules are edited: CODE (by k1), CODELAB_APP and
CODELAB_PANELS (by k3). No two orders own the same module. The sheet is `agent/tiles/codelab.md`.

## Shared details

- **Two new lists for other modules**, read when the tile is opened, so load order does not matter:
  - `Lantern.turtleTools` (made by CODE, k1): `{label, title, run(api)}`; api `{get(), set(text), canvas, say(words, bad)}`.
    k2 pushes My programs and Save picture.
  - `Lantern.codeTools` (made by CODELAB_PANELS' `kit`, k3): `{label, title, run(api)}` or `{build(api), show(api)}`; api
    `{ed, lang(), save(), say(words, bad)}`. k3 pushes its own entry, k4 pushes Tidy.
- **k2 and k4 stand without k1 and k3**: their modules push onto a list nobody reads, and nothing shows. Their checks
  then lay a plain row with the same api (`tests/browser/code_harness_1266.py`, ROWS); with k1 and k3 in the page the
  checks use the tile's own row. If k1 or k3 is taken out, take k2 or k4 out too, or a person has no button.
- Ids: `tc-speed, tc-step, tc-stop, tc-more` (k1), `tc-keep*` (k2), `cl-kit, cl-kit-say, cl-goto, cl-parts, cl-smaller,
  cl-larger, cl-where` (k3), none for k4. Store keys: `code.kept` (k2), `codelab.size` (k3). On `Lantern`: `turtle`,
  `turtleStage` (k1), `codeOutline`, `codeBracket` (k3), `codeTidy` (k4).
- **Backup's words**: k2 and k3 name their keys through `Lantern.backupRestore.words(...)`, tested for first. The restore
  job of the same night must keep `backupRestore.words` and `.label` (two check rows read `.label`), or say so.
  `code.kept` is not in RESTORE_CORE's list of document groups: it is restored as one group, whole. Joining it like
  `draw.kept` is that job's to add if there is room.
- Button order: Turtle Code: Run, examples, Load example, Clear, Speed, Step, Stop, My programs, Save picture. Code Lab's
  new row, between the editor and Check: Go to line, Parts, A-, A+, the cursor's place, Tidy.
- Every `create` stub is an empty comment with `exports: []`.

## The orders

The goals in full are in `plan.json` (every sentence, id and limit). In short:

- **k1** (opus) CODE, TURTLE_LANG, TURTLE_PLAY. `tests/browser/turtle_play_1266.py`.
- **k2** (sonnet) TURTLE_KEEP. `tests/browser/turtle_keep_1266.py`.
- **k3** (opus) CODELAB_APP, CODELAB_PANELS, CODELAB_TOOLS. `tests/browser/codelab_tools_1266.py`.
- **k4** (opus) CODELAB_TIDY. `tests/browser/codelab_tidy_1266.py`.

## The checks, and what was run

| Check | On 1.24.65 | On its own order's stand-in | On the four together |
|---|---|---|---|
| turtle_play_1266.py | 43 fail, 2 pass | 55 of 55 | 55 of 55 |
| turtle_keep_1266.py | 25 fail, 1 pass | 26 of 26 | 26 of 26 |
| codelab_tools_1266.py | 29 fail, 4 pass | 33 of 33 | 33 of 33 |
| codelab_tidy_1266.py | 40 fail, 2 pass | 42 of 42 | 42 of 42 |

What passes on 1.24.65 is what holds today: no page error, the seven examples, Run, Check, saving, and in k4's the cursor
staying where it was (nothing had moved). A check stops counting rows it cannot reach, so the totals differ.

The stand-ins were throw-away modules in the sub-lead's scratch folder, to prove the checks can pass; nobody is given
them. On the four together, in a scratch copy: structure, regex_quotes (0), pc_compat, code_lab (112), codelab_audit (56),
ai_actions (105), boot_tour and browser/code_lab_e2e passed, before the last small additions to the stand-ins of k2 and
k3 (Backup's words, damaged entries). The probe section `codelabTools` ran twice on 1.24.65 (every fact empty; every
`held` line fails when `__foreman` is set) and twice on the four together (the facts it expects), the same each time, and
left no `code*` key behind in an empty store.

Not run: the foreman on this plan (the lead's workspace was being made), so `plan` may still object to a name or a
`depends`; the whole `npm test`; any browser but Chromium; any phone in the hand; anything with a model.

Things the checks found in the stand-ins, which a worker may meet too: a condition over two lines, then its `{` (measured
from the statement, not from the line); a bracket inside a JavaScript regular expression (the highlighter does not know
them); a list `[` inside an object; an IF on the line of a CASE label, and a FUNCTION whose body stands one in where a
PROGRAM's does not (both in Lantern's own examples); CODE is 449 characters from its limit, and its stand-in was 19 over.

## What a reviewer should try to break

k4 changes what a person wrote and k1 and k3 read it, so these three want a reviewer (opus) before they land.

- **k4**, right programs above all, in the style of someone else: braces on their own lines, `else if` ladders, nested
  switch, lambdas, initialiser lists, `#if` around half a block, templates (`<` and `>`), PROGMEM tables, a comment
  between `if` and its body, chained calls, JSX-like text, `` `${a}` ``, a label for goto, CRLF line ends, Structured
  Text with (* *) over lines and with END_IF on the same line. For each: is the text the same but for the ends of lines;
  is a second Tidy still; does a program that was tidy by its own style move, and should it?
- **k1**: every program 1.24.65 could run, made at random, against 1.24.65's own picture; `-` in every place; names such
  as `constructor`; TO inside [ ]; 20,000 steps exactly; two Runs pressed quickly; Step after Stop after Clear; leaving in
  the middle of a drawing.
- **k3**: methods written outside their class (`void Pump::on() {`), functions that return a pointer, arrow functions in
  an object, a decorator, a 5,000-line file typed into (is it slow), Go to line on the last empty line.
- **k2** by the same hand if there is time: `__proto__` as a name, two pages open, a store already full.

## Known, and left

- Turtle Code's guide says "the whole language is seven words", and neither guide names the new tools: a guide section
  moves the AI's search. Owed.
- A program of 1.24.65 with `FD 80RT` or `FD 50-10` in it reads differently (goal k1, A2).
- Both tiles owe their door; `codeTidy` is not run on the AI's programs.

## For Adam to look at

Turtle Code's row (nine controls, two rows on a laptop) and whether a child finds Step; the eleven colours; the table of
new words under the old one; My programs; Code Lab's new row under the editor and the words that say which bracket closes
which; whether Tidy's style (the brace style is left as it is, two spaces) is the one he wants.
