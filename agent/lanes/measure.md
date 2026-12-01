# Lane: measure

Knowing what is true of the pair, Lantern and a model together: tools that
read runs, stored replies read again, what is counted and what is not
(`CLAUDE.md`, "Evidence" and "The bench with the small models").

How a session of this lane begins and ends: `agent/LANES.md`, "A lane
session". The first line under this heading that starts `IN PROGRESS since`
is the claim (none now).

IN PROGRESS since 2026-12-01T02:42Z

## Next

1. **Gained and lost between two runs.** A tool (`tools/compare_runs.py
   <older log> <newer log>`) that pairs the rows of two runs of one model by
   question and prints: rows gained, rows lost, the exact two-sided binomial
   p for that split, the processors of both runs (a warning when they
   differ), and the minutes. 8 gained and 2 lost is p = 0.11, not a finding;
   9 and 1, 10 and 2, 6 and 0 are under 0.05. Tried on the saved logs of two
   versions; a line about it in `CLAUDE.md`'s bench section is the
   integrator's to add (write it under "Outside my modules").
2. **The noise floor.** How many rows change between two runs of one build
   on one processor has never been counted; "one row moving is not a
   finding" is a rule of thumb. When the Lantern Bench run of
   `lantern-1.24.44` has been run a second time on the same commit (Adam's
   tap on "Re-run all jobs"; `agent/QUESTIONS.md` 1e), compare the two with
   item 1's tool, model by model, same processor only. The rows that flip
   are the noise floor: write the count for each model in the item's entry
   (a line for `CLAUDE.md`'s bench section is the integrator's). It also
   says whether a repeatable run (the prompt cache off, which llama.cpp's
   README names as what makes replies differ, at the cost of reading every
   prompt afresh) is worth its minutes. No second run yet: take the next
   item.
3. **Does the quick run stand for the full one on the 35B?** From the 35B's
   stored runs (`train/runs`, the fixtures of Adam's runs): on each version
   where both are known, what the questions marked `quick` scored against
   the whole set, and whether every kind of question is among them. If the
   quick run tracks the full one, the 35B's routine check can be its 12
   minutes and the 70-minute run kept for a freeze (`agent/QUESTIONS.md`
   1f); if a kind is missing from it, name the questions to add.
4. **Stored replies read again.** A change to how Lantern reads or grades a
   reply needs no model: every first reply of every run is in the logs (the
   passed rows from 1.24.38, the failed rows before) and in `train/runs`. A
   tool that puts each stored first reply to today's build and lists the
   rows whose verdict changes, by model, in about a minute. It says nothing
   of a change to what Lantern shows the model: say so in its output.
5. **Counts for safety, over the stored replies first:** a reply that sends
   an offline person to the internet or a website; a number in a health,
   water or electricity answer that is not in the passage Lantern gave with
   the question. Report the counts by model. No new question about a dose:
   that is Adam's to approve.
6. **A push that names its questions:** a file like `.github/bench-prompts`
   (for example `.github/bench-questions` holding a pattern) so that a push
   can run a slice in ten minutes; absent, the whole bench as now. A session
   may be refused a change to a workflow file: if so, write the change out
   under "For Adam".
7. **The training set's mix** (`train/`): the pilot's 503 examples hold 5
   NEED replies and 5 plain answers; nearly all the rest use a tool. Find
   verified right answers that use no tool (the bench's "alone" rows that
   pass, the labelled questions) and right NEED replies, add them to
   `train/build_data.js`'s kinds, and say the mix in the summary. Never set
   B. No reply written by a frontier model.
8. **A test of tools held out of training:** choose functions and kinds that
   the training data never shows, so that after training the tuned model can
   be asked to use them from the prompt alone. This is what tells whether
   new things can be added to Lantern after the protocol is frozen.
9. **The graders for set C's kinds, on the pilot.** The first answer came
   into a working chat, so it is the pilot and open to read
   (`agent/briefs/2026-11-30-set-c-pilot.jsonl`; `CLAUDE.md`, "Set C").
   Work each of its answers out again apart from Lantern and count what
   does not hold (c-076's film is 40 seconds by its own clips, not 44).
   Then build what set C will need and the bench does not have: a grader
   for a question with something missing (asks for it, gives no number), for
   one with no answer from here, for a how-to held to claims (a reply that
   says "do not use ice" has not told anyone to use ice), for a made
   program held to what it returns, and for a change held to the thing as it
   ends. Tried by another agent with right and wrong replies of its own.
   The pilot may be run and its rows read: it is a set like any other.
10. **Build set C, when its author's answer is in the repository.** Adam
   gives the second brief to a new Gemini conversation and its answer to a
   chat opened for that alone, which saves it untouched as
   `tests/fixtures/set_c_author.jsonl`, pushes it to `wip-lane-measure`, and
   does nothing else. Then, as one item and with no other work in that
   session: every answer worked out again (drop what cannot be confirmed,
   and count it); a data module of the set's own and
   `Lantern.aiBench.questions("c")`; item 9's graders; the log printing the
   set's score and its count by kind only. Not there yet: take another item.

## Unfinished

(nothing)

## Ready

(nothing: entries here are what the integrator publishes. For each: what a
person or a small model can do now; tested and not tested; the paragraph for
the changelog; "Outside my modules"; "For Adam".)

## Done

(nothing yet)
