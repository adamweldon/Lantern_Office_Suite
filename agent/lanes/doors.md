# Lane: doors

The AI's way into what a person has open in a tile (`agent/DOORS.md` has the
audit of all 48 tiles and what a door keeps; `CLAUDE.md`, "Doors").

How a session of this lane begins and ends: `agent/LANES.md`, "A lane
session". The first line under this heading that starts `IN PROGRESS since`
is the claim (none now).

IN PROGRESS since 2026-12-01 03:16 UTC

## Next

1. **Read the doors' first runs.** No model had answered a door question when
   1.24.44 was published. Read the 17 `door-...` rows of each model in the
   Lantern Bench run of `lantern-1.24.44` (`CLAUDE.md`, "The bench with the
   small models": the log's `=== FAILED ROWS` and `=== PASSED ROWS`). Are the
   lines written as shown; are the names Lantern lists kept; is LOOK asked
   for when the answer is not shown; what does the open thing in the prompt
   cost in minutes? Save the failed rows as
   `tests/fixtures/bench_run_1.24.44_<model>.json` with a test that replays
   them, then change what Lantern shows or reads to what the rows say (rule
   1), tried by a reviewer. If a model's job has not ended, take the models
   that have; if none has, take item 3 and come back.
2. **The reader tried again, aimed at what the small models wrote.** The
   mends after the fifth review were not tried by a sixth reviewer. Give the
   reviewer the rows of item 1 as its starting point: wordings near what the
   models write, not a sixth guess at them. The lines that go back today are
   listed in `agent/QUEUE.md` ("Lines a model may well write that go back
   today"): mend the ones the rows show.
3. **Writer's door:** look (headings, a section's words) and change (replace
   a paragraph, add a section, a heading's level), the paragraph named by
   Lantern. Tried by a reviewer, then in the real tile in Chromium, then
   again after the mends. Its bench questions in a data module of its own.
4. Planner and Flashcards: small things changed a line at a time.
5. Ledger: questions about one's own money answered as exact sums over the
   entries; a change is money, so Apply always.
6. Slides, then Draw (a drawing's parts by name).
7. Photo: crop, turn, resize, brightness by a line.
8. Code Lab: the program and its last error shown with the question.
9. Left open in the first three doors: `agent/QUEUE.md`, "Left open in the
   first three doors".

## Unfinished

(nothing)

## Ready

(nothing: entries here are what the integrator publishes. For each: what a
person or a small model can do now; tested and not tested; the paragraph for
the changelog; "Outside my modules"; "For Adam".)

## Done

(nothing yet)
