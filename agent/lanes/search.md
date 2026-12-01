# Lane: search

Chat finding the lesson that answers a question, and handing the AI no
lesson that does not (`CLAUDE.md`, "So the AI finds it"; design rules 4, 5
and 7). Made a lane on 2026-12-01 (Adam: "A lane should take each topic so
they can be split and worked on by individual AI's"), after the Farming
audit found that lessons had to be written round the search.

How a session of this lane begins and ends: `agent/LANES.md`, "A lane
session". The first line under this heading that starts `IN PROGRESS since`
is the claim (none now).

**Its own modules:** SUITE_INDEX, SUITE_SEARCH, SUITE_PASSAGES. A change to
how a question is put on a shelf (LIBRARY_CATALOG's router) is "Outside my
modules" and kept small. After any change, run
`node tools/calibrate_catalog.js --write` (its test asks for it); the
content lane writes that table too, so the integrator runs the tool again
after merging. Its line in `tests/run_all.js` goes after the line that runs
`tests/lesson_search.js`.

## Next

1. **A long lesson is sure of too much.** What the content lane saw
   (1.24.45's changelog and `agent/lanes/content.md`, the Farming entry;
   read both first): Chat is sure of a lesson by one rare word and by its
   title's words. So "My brother was bitten by a dog" lost Bites and stings
   to two farming lessons that said whose manure never to use; "3 feet 6
   inches in cm" was given Knowing your soil for "(3 feet)"; a family's
   water was given Crop rotation for "family"; "how deep" in a title took a
   well and the ocean; "15% off 80" was taken by a title with "off". The
   lessons were then written round it: metric only, "pets" for dogs and
   cats, a title "Irrigation" for watering.
   - First measure, before changing anything: what Chat hands the AI for
     every question of the catalog's labelled set and the bench (the
     content lane compared 1,039 before and after; keep that comparison as
     a tool of this lane's, since every later item needs it).
   - Then one rule at a time, each tried by an agent that did not write it,
     with right pairs above all (a question and the lesson that does answer
     it must not be lost): a rare word counts by what share of the lesson
     it is, not by standing in it once; a title's little words ("off",
     "how", "out") and its measures count for nothing; a word in brackets
     after a figure is a unit, not a subject.
   - A rule here changes what the model is handed, so it must be surer
     than what it replaces (design rule 7): the 32 questions of the 1,039
     that Farming still moved, the 13 of a reviewer's 50 that find no
     farming lesson (`tests/fixtures/farming_kept.json`) and the eight
     that find one wrongly (pruning a linked list, clay under a foundation)
     are the first cases. Every review's kept questions of every tile are
     the guard.
   - Done when the Farming lessons could say "dog", "(3 feet)" and
     "Watering" again without another tile losing its answer. Putting those
     words back is the content lane's, afterwards; write it under "For the
     content lane" in the item's entry.
2. **A lesson asked for by its title comes in part.** Each list whole, but
   Pruning's warning about wires and seed-keeping's crossing distances can
   fall outside the passage's length. Decide what is never left out (a
   warning; a list's heading) and say in the passage when more of the
   lesson exists.
3. **Questions no lesson answers** that are given one for a shared word
   ("how much will maize sell for next month", "how do plants eat if they
   have no mouth"): when is the search unsure enough to hand over nothing?
4. **The words people ask with.** `LESSON_WORDS` and
   `Lantern.mathLessons.about` are filled by hand, tile by tile. Count, over
   every review's questions, which lessons are found second or not at all,
   and say what kind of word would have found them.

## Unfinished

(nothing)

## Ready

(Entries here are what the integrator publishes. For each: what a person or a
small model can do now; tested and not tested; the paragraph for the
changelog; "Outside my modules"; "For Adam".)

## Done

(nothing yet)
