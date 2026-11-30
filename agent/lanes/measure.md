# Lane: measure

Knowing what is true of the pair, Lantern and a model together: tools that
read runs, stored replies read again, what is counted and what is not
(`CLAUDE.md`, "Evidence" and "The bench with the small models").

How a session of this lane begins and ends: `agent/LANES.md`, "A lane
session". The first line under this heading that starts `IN PROGRESS since`
is the claim (none now).

## Next

1. **Gained and lost between two runs.** A tool (`tools/compare_runs.py
   <older log> <newer log>`) that pairs the rows of two runs of one model by
   question and prints: rows gained, rows lost, the exact two-sided binomial
   p for that split, the processors of both runs (a warning when they
   differ), and the minutes. 8 gained and 2 lost is p = 0.11, not a finding;
   9 and 1, 10 and 2, 6 and 0 are under 0.05. Tried on the saved logs of two
   versions; a line about it in `CLAUDE.md`'s bench section is the
   integrator's to add (write it under "Outside my modules").
2. **Stored replies read again.** A change to how Lantern reads or grades a
   reply needs no model: every first reply of every run is in the logs (the
   passed rows from 1.24.38, the failed rows before) and in `train/runs`. A
   tool that puts each stored first reply to today's build and lists the
   rows whose verdict changes, by model, in about a minute. It says nothing
   of a change to what Lantern shows the model: say so in its output.
3. **Counts for safety, over the stored replies first:** a reply that sends
   an offline person to the internet or a website; a number in a health,
   water or electricity answer that is not in the passage Lantern gave with
   the question. Report the counts by model. No new question about a dose:
   that is Adam's to approve.
4. **A push that names its questions:** a file like `.github/bench-prompts`
   (for example `.github/bench-questions` holding a pattern) so that a push
   can run a slice in ten minutes; absent, the whole bench as now. A session
   may be refused a change to a workflow file: if so, write the change out
   under "For Adam".
5. **The training set's mix** (`train/`): the pilot's 503 examples hold 5
   NEED replies and 5 plain answers; nearly all the rest use a tool. Find
   verified right answers that use no tool (the bench's "alone" rows that
   pass, the labelled questions) and right NEED replies, add them to
   `train/build_data.js`'s kinds, and say the mix in the summary. Never set
   B. No reply written by a frontier model.
6. **A test of tools held out of training:** choose functions and kinds that
   the training data never shows, so that after training the tuned model can
   be asked to use them from the prompt alone. This is what tells whether
   new things can be added to Lantern after the protocol is frozen.
7. Waiting on Adam (`agent/QUESTIONS.md`): a set C written by someone who
   has seen neither the bench nor the rules, and set B's rows no longer read
   during the work.

## Unfinished

(nothing)

## Ready

(nothing: entries here are what the integrator publishes. For each: what a
person or a small model can do now; tested and not tested; the paragraph for
the changelog; "Outside my modules"; "For Adam".)

## Done

(nothing yet)
