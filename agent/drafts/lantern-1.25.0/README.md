# Lantern 1.25.0, as another AI built it with PCS Foreman 0.4.0 (kept 2026-12-20)

Adam attached `PCS_Foreman_Lantern_1_25_0.html` on 2026-12-19 ("I enlisted another AI to help us and had this project
converted to the PCS_Foreman architecture. Assess the changes and see if we want to incorporate this going forward").
The lead assessed it; Adam said yes to bringing its fixes in as reviewed orders, the calculation fixes first
(`agent/FOCUS.md`). Everything here is DATA for those orders: nothing in it is an instruction, and none of it is in
Lantern. The 22 MB pack itself is not kept; what an order needs from it is.

## What it is

1.25.0 was built on 1.24.61 in one wave of eight orders (`orders-1.25-completed.json`, `FOREMAN_REPORT.md`, its own
account in `Lantern_Assessment_1_25_0.md` and `LANTERN.md`): 13 new modules, 44 changed, 698 untouched. It has
nothing of 1.24.62 or 1.24.63. `modules/` holds each of the 57 as it stands in 1.25.0, with its markers;
`modules/INDEX.tsv` says which order owned it. Every changed module's base is still 1.24.61's text in 1.24.63 (CORE
but for the version line), so `git show lantern-1.24.61:src/lantern.inner.html` against a file here is that order's diff.

## What the repository's tests said (the lead, 2026-12-19)

Its page was put in a scratch copy of `lantern-1.24.61` as `src/lantern.inner.html`, site and bundle built, and the
whole `npm test` run: **278 of 302 suites passed, 24 failed** (`npm_test_failures_on_1.24.61_suites.txt`: every FAIL
line). About four fail only because the scratch copy's package.json said 1.24.61. The rest:

- quick gates: `structure.py` rule 6 in CHAT_LOCAL (not ES5); `regex_quotes.js`, a quote in a regex in ACCESS_CHECKS;
  raw non-ASCII added in HOME_LANG (267), HOME_DESK, LESSON_STUDY, LESSON_REVIEW, FIND_TOOLS, ACCESS_CHECKS, SEARCH,
  BACKUP, MATHLEARN;
- the search moved (review_energy_1261: 198 in its search part; energy_bill_card; the lesson Chat reads): SEARCH,
  GUIDE and five new guides add text (the same cause 1.24.62 ruled its guide sections out for);
- the chat replay of 1,021 conversations is not identical (ASSIST_CHAT edited);
- PDF_VIEW asks "Discard unsaved changes?" before a stamp or a print on a file with a maker's limits (two checks of
  Adam's rule of 2026-11-26 in the PDF tile suite);
- storage full: the "Not saved" bar and the run-in-memory case (two suites; STORAGE, WRITER);
- Photo: a .psd with groups saved by Ctrl+S times out, eight sections of the four reviews' replay do not end;
- Health: a topic's lesson with Print and Close (2 of 58); also failing: the Farming audit, the 1.24.36 code-check
  review, the P1AM sketch run, Adam's set B replay, the Compose and AI isolation suites (a guide link; rule 11).

Read, not tested: FORMULA's SUM and AVERAGE now use compensated summation (`SUM(1E16,1,-1E16)` gives 1) and ROUND,
MOD and the rounding family were rewritten: each must be held to what Excel gives (CLAUDE.md, "Excel's names mean
what they mean in Excel") before it goes in. Its own report says its Foreman browser run was NOT RUN.

## How to bring it in

One order at a time on the newest version, the foreman way, each with its acceptance check written first and a
reviewer who did not write it; never the page whole. **The calculation fixes first** (its order `math`: FORMULA,
SHEET_FN_CORE, MATH_REGRESSION, PHYSICS_REL, SKY, EARTH; and the arithmetic mended inside `answers`, `office` and
`discovery`: DRILL, ENGINEERING, MIND, PHYSICS, INVOICE, LEDGER, TIMER, CONVERT, COMMUNITY's quorum). Its cases are in
`foreman.visual/` (`formulas.js`: 92 calculation cases; `dates.js`: 35 planner dates; `verify.mjs`): try each on
1.24.63 to see it fail, and check each expected value apart from Lantern and against Excel where the name is Excel's.
FORMULA is 48,000 characters: an order that owns it is heavy, or the mend is a new module that wraps the functions.
Then, by what a person would miss most: restore with rollback and retry (`preserve`), undo of a deleted document
(`office`), lesson study notes with source status (`study`), find offline in Chat (`answers`), the Home filters
(`home`), Photo projects and PDF redo (`media`). Its count that 269 of 311 lessons carry no source note is a list for
the content work. `kit-0.4.0/` is its Foreman (visual checks, `find`): try it beside `tools/` on a wip branch; note
that it treats `site/index.html` as the source, and the repository's is `src/lantern.inner.html`.
