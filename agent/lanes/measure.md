# Lane: measure

Knowing what is true of the pair, Lantern and a model together: tools that
read runs, stored replies read again, what is counted and what is not
(`CLAUDE.md`, "Evidence" and "The bench with the small models").

How a session of this lane begins and ends: `agent/LANES.md`, "A lane
session". The first line under this heading that starts `IN PROGRESS since`
is the claim (none now).

IN PROGRESS since 2026-12-02 02:42 UTC

## Next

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

(Entries here are what the integrator publishes. For each: what a person or a
small model can do now; tested and not tested; the paragraph for the
changelog; "Outside my modules"; "For Adam".)

### Gained and lost between two runs: `tools/compare_runs.py` (2026-12-01)

**The gates, said first: the whole `npm test` did not end ALL CHECKS PASS
in this session.** 189 of its 191 steps passed (this item's own among them;
the Photo tile's replay passed once `psd-tools` was installed and it was
run again by itself). Two did not, in the session that made this and on an
untouched copy of `lantern-1.24.44` alike: the second and the third review
of the PDF tools (`tests/review2_pdf_1240.py`, `tests/review3_pdf_1240.py`)
each stop at a `wait_for_function` that runs out of time (90 and 120
seconds), three times out of three for the second. The session's machine
had 2 processors and 7 GB. This item changes no file those two read (no
module, no built file: `git diff origin/lantern-1.24.44 -- src site
Lantern_Office_Suite.html` is empty). Decided, with nobody to ask: the item
is written here as Ready, because what is left is not this item's and not
this lane's to mend, and the integrator runs the whole test before any
version; if the two replays fail there too, they are the PDF tile's (a
wait too short for a slow machine, or a fault), not a reason to leave this
tool out.

**What can be done now.** A session, or Adam, can say of two runs of one
model whether the difference is more than chance, in one command:

```sh
python3 tools/compare_runs.py <older log> <newer log>
```

It pairs the rows by question and prints the questions gained (wrong, then
right) and lost (right, then wrong), the exact two-sided binomial p for that
split, both processors with a warning when they differ, both runs' minutes,
and the questions that are in one run only (counted apart, left out of the
split). 8 gained and 2 lost is p = 0.11 and "NOT a finding"; 9 and 1, 10
and 2, 6 and 0 are under 0.05. It reads a job log, the log as `gh run view
--log` prints it, the AI tile's Save JSON, a file of `train/runs`, what
`train/log_to_runs.py` writes, a fixture with its passed rows in a list of
their own, and `bench_headless.py`'s `rows.json`. It marks a row "[same
first reply]" when the model wrote the same first reply in both runs: such
a row, gained or lost, moved by what Lantern did with the reply; failed in
both, it is about the question. It changes nothing in Lantern: no module,
no prompt, no grader.

**What it refuses or warns of** (each found by a reviewer): two different
models (refused unless `--other-model`); a log from before 1.24.38, or a
kept file holding only a run's failed rows (refused: nothing could be lost
from it; the first draft read two such fixtures of the 35B as "18 gained,
0 lost, p = 0.0000076"); a file whose every row failed and that has no
summary (warned); rows that do not add up to the file's own summary; a run
that did not finish; the newer file given first; a model or a processor
not named; a quick run against a full one; different prompts or sets.

**Tried on the saved logs** (the three models, both prompt modes, 1.24.42
to 1.24.43 and 1.24.43 to 1.24.44; 117 questions in both runs each time):

| Model, prompt | 1.24.42 to 1.24.43 | 1.24.43 to 1.24.44 |
|---|---|---|
| 0.8B short | 1 gained, 4 lost, p = 0.38 (other processor) | 5 and 1, p = 0.22 (other processor) |
| 0.8B library | 7 and 8, p = 1.0 (other processor) | 5 and 5, p = 1.0 (other processor) |
| 2B short | 0 and 1, p = 1.0 (other processor) | 0 and 0 (other processor) |
| 2B library | 3 and 1, p = 0.62 (same processor) | 9 and 8, p = 1.0 (other processor) |
| 4B full | 7 and 1, p = 0.07 (same processor) | 1 and 4, p = 0.38 (other processor) |
| 4B library | 4 and 2, p = 0.69 (other processor) | 2 and 3, p = 1.0 (other processor) |

So none of the twelve is under 0.05: neither 1.24.43 nor 1.24.44 can be
said, from these runs, to have moved any model on the questions both
versions ask. Only two of the twelve pairs ran on one processor. The 17
door questions 1.24.44 added are apart from this (the 4B passed 14 of
them, the 2B 10, the 0.8B 6 with its usual prompt). Up to 17 questions
changed sides between two versions of the library runs with the score
barely moving: a first sight of the noise item 2 is to count.

**Tested.** `tests/compare_runs.py` (in `tests/run_all.js`, after
`tests/bench_pane.js`), 605 checks: the p against its own exact sum for
every split up to 40 and 40, and 520 and 510; the saved 4B logs of the three
versions (`tests/fixtures/compare_runs/`, cut down to the processor lines,
the summary and the rows); and three reviews replayed. Each reviewer was an
agent that had not seen the tool written, made its own inputs and worked the
results out beforehand, and the second and third came after the mends for
the one before:

| | Cases | Disagreed | After the mends |
|---|---|---|---|
| Review 1 | 207 (91 plain right inputs) | 16: a byte order mark hid a whole block of failed rows; the model's name read from the wrong brackets (two models compared as one); no warning for files the wrong way round; UTF-16 logs; an overflow from 1,024 moved questions | 204 agree, 3 kept |
| Review 2 | 202 (137 right inputs; and all 18 whole logs in 36 pairs, agreeing) | 21: a fixture of failed rows compared as a whole run; three more things taken for model names; "[same first reply]" given to different replies of exactly 700 characters; a false warning for set B; a traceback on deep JSON | 200 agree, 2 kept |
| Review 3 | 159 (125 right inputs; and 90 pairs of whole logs through `log_to_runs.py`, agreeing) | 15: `failed.json` compared as a whole run; the mark lost on `log_to_runs.py` files; tracebacks on a deep row and a closed pipe | 158 agree, 1 kept |

The six kept, each with its reason in `tests/compare_runs.py` (`KEPT`): a
`pass` written as the word "true" is not read (review 1 allowed the
refusal); a second "Processor:" line in a log is warned of, not guessed
away; `rows.json` is compared (review 1 asked for a refusal, review 2 for
the comparison); review 2's 1,030 failed rows with no summary now carry
the warning review 3 asked for (two cases); "AMD EPYC 7763" and "AMD EPYC
7763 64-Core Processor" are warned of as two processors.

**Not tested.** The mends made after review 3 have not been tried by a
fourth reviewer (a file whose every row failed is warned of; `"quick":
false` no longer read as "full"; a bare list with a stray item; passed
questions kept as names). No 35B run was compared as a finding: Adam's
runs in `train/runs` are read by the tool (review 3 used them), but they
name no processor. The p treats questions as independent and says nothing
of which change moved a question.

**The paragraph for the changelog.** Seen: every version's bench runs were
read by eye, by score ("the 4B 97%, then 93%"), with "one row moving is not
a finding" as the only rule. Traced to: no tool paired two runs' rows.
Changed: `tools/compare_runs.py <older log> <newer log>` pairs the rows of
two runs of one model by question and prints what was gained and lost, the
exact two-sided binomial p for that split (8 and 2 is 0.11, no finding; 9
and 1 is 0.02), both processors with a warning when they differ, and the
minutes; it refuses or warns where a comparison would mislead (two models,
a file of failed rows only, a cut log, the files the wrong way round). On
the saved logs of 1.24.42 to 1.24.44 none of the twelve comparisons is
under 0.05. Tested: 605 checks, among them 568 cases of three reviewers who
had not seen it written, all agreeing but six kept with reasons. Not
tested: the mends after the third review by a fourth; no module of Lantern
changed.

**Outside my modules.**
- Nothing in `src/lantern.inner.html`; the built files are unchanged.
- `tests/run_all.js`: one line, directly after the line that runs
  `tests/bench_pane.js`.
- A line for `CLAUDE.md`, "The bench with the small models, on GitHub"
  (the integrator's to add), for example: "Before reading a change of score
  as a version's, run `python3 tools/compare_runs.py <older log> <newer
  log>` for each model: it pairs the rows and gives the exact p for gained
  against lost (8 and 2 is 0.11: not a finding) and warns when the
  processors differ. From 1.24.42 to 1.24.44 no model's split was under
  0.05."
- Seen and left alone (`train/` is not this item's): `train/log_to_runs.py`
  writes `"set": "a"` for a set B log that names its set only in the
  summary line ("set B full run"), and keeps "the model is still loading"
  as a model's name.
- This session's machine had no `psd_tools` for Python, which the Photo
  tile's replay imports: `pip install psd-tools` before `npm test` in a new
  session (a line for `agent/LANES.md` step 7, the integrator's).
- The two PDF replays that ran out of time (above): for the doors or the
  content lane, or the integrator, to look at on a machine of this size.
- The whole `npm test` took about three hours here, not six minutes.

**For Adam.** Nothing new. Item 2 (the noise floor) still waits for his
tap on "Re-run all jobs" on the Lantern Bench run of `lantern-1.24.44`
(`agent/QUESTIONS.md` 1e).

## Done

(nothing yet)
