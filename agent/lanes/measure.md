# Lane: measure

Knowing what is true of the pair, Lantern and a model together: tools that
read runs, stored replies read again, what is counted and what is not
(`CLAUDE.md`, "Evidence" and "The bench with the small models").

How a session of this lane begins and ends: `agent/LANES.md`, "A lane
session". The first line under this heading that starts `IN PROGRESS since`
is the claim.

IN PROGRESS since 2026-12-03 02:45 UTC (item 1a, further quick sets)

## Next

1b. **Kept runs of the further quick sets, read.** When a run of quick set
   2 or 3 has been kept (its report says `quickSet`), teach
   `tools/quick_vs_full.py` to print it beside the full runs before and
   after it, as it does a kept quick run: until then it leaves such a run
   out as "a run of chosen questions". That is also the first true reading
   of what the sets see (the figures of 2026-12-03 flatter them). None kept
   yet: take the next item.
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
   item. (Looked 2026-12-02: the run of `lantern-1.24.44` is still its first
   attempt. The second attempt of `lantern-1.24.45`'s run was "Re-run failed
   jobs" for the two jobs GitHub's network killed: no job of it ran twice.)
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

### Further quick sets: `{ quick: 2 }`, `{ quick: 3 }` (item 1a, 2026-12-03)

**What can be done now.** The quick run is as it was (19 questions a set,
here called quick set 1). Beside it stand quick sets 2 and 3 of each bench
set: other questions, each about as short on the 35B. A session linked to
the laptop, or Adam, starts one where it started the quick run:

```js
lanternBench.start({ quick: 2 })              // or 3; with set: "b" for set B
```
```sh
python3 tools/bench_headless.py --quick-set 2     # 1 is --quick
python3 tools/quick_vs_full.py --model 35B train/runs tests/fixtures   # prints THE FURTHER QUICK SETS
```

A run of one says "quick 2" in its status and `quickSet: "2"` in its report.
The three together hold a question of every one of the 28 kinds the bench
scores; the quick run alone holds 11.

| | Questions | Kinds | The 35B's time (medians, summed) | A question of it failed, in the kept full runs of its set that had a failure | Failed rows on it |
|---|---|---|---|---|---|
| Set A, quick set 1 (the quick run) | 19 | 11 | 12.7 minutes | 5 of 19 | 7 |
| Set A, quick set 2 | 15 | 12 | 11.7 for the 12 timed | 16 of 19 | 34 |
| Set A, quick set 3 | 16 | 14 | 11.9 for the 12 timed | 13 of 19 | 26 |
| Set B, quick set 1 | 19 | 11 | 12.7 minutes | 2 of 6 | 2 |
| Set B, quick set 2 | 16 | 12 | 11.3 for the 13 timed | 6 of 6 | 21 |
| Set B, quick set 3 | 18 | 14 | 11.8 for the 15 timed | 5 of 6 | 27 |
| All of both sets together | 103 | 28 of 28 in each | | 22 of 25 (the quick run alone: 7) | 117 of 130 |

**Those figures flatter the new sets, and must not be read as what they
will see:** the sets were chosen from the questions these same runs failed.
What they see is known only from runs made after 2026-12-03. The tool says
so each time it prints them.

**How they were chosen** (the module's header says the same):
- for each of the 17 kinds with no quick question, the question of it that
  failed in the most of the 35B's 27 kept full runs (where none failed, the
  kind's first), as named in the item before this one. Split in two: the
  longest first, each to the set with fewer seconds; the untimed ones to the
  set with fewer of them;
- then the other questions that failed in a kept run, the most often failed
  first, each to the set with fewer seconds, while a set's timed questions
  stay under 12 minutes. In set A ten questions that failed once or twice
  found no room (`code-accelstepper`, `code-p1am-seal-in`,
  `make-music-original`, `make-parallel-lamps`, `make-sunset-house`,
  `robot-walk`, `doc-fault-code`, `suite-asks-for-lesson`,
  `code-st-tank-fill`, `make-music-orchestra`); in set B every one fitted.
- No question is in two quick sets; none is marked quick; no `quick: 1`
  mark in another module changed.

**What the times leave out.** The six door questions of each set (three in
each further set) have never been asked of the 35B, and set A's
`make-liftstation` was never timed: each further set is its timed minutes
and three or four questions more. And a run made in the desktop app's
browser pane leaves the encyclopedia questions out (`CLAUDE.md`): there
quick set 2 of set A loses three (two shelf facts and the library chat) and
is shorter by about 6 minutes, quick set 3 one.

**Tested.**
- `tests/quick_sets.js` (210 checks): the build's sets (every name a scored
  question of its own set, once, not marked quick, in the bench's order; 19
  marks a set as before; the three together a question of every kind);
  `{ quick: 2 }` from the pane for both bench sets, as number and as text;
  the quick run and the full run as before; a set that is not there; a set
  naming a question the bench does not have; a set run to its report; the
  module cut out (Lantern loads, the quick run starts, `{ quick: 2 }` says
  there is no such set); and two reviewers' 153 cases.
- `tests/quick_sets.py` (44 checks): seven runs made by hand with every
  figure worked by hand, the forms refused, and the 35B's figures above
  with the questions and sets kept as a fixture
  (`tests/fixtures/quick_sets/questions_1.24.46.json`).
- `tests/quick_vs_full.py` (960 checks) replays the two reviews of the tool
  beside the three before (`tests/fixtures/quick_vs_full_review4`, `5`).

Each reviewer was an agent given the tools' words and none of their code,
which worked every answer out with its own code before running anything;
the second had seen neither the first's cases nor the mends.

| | Cases | Disagreed | Mended | Kept, with the reason in the test |
|---|---|---|---|---|
| Review 1 | tool 174 (88 plain, all agreeing), pane 67 (33 plain) | 19 and 1 | a kind was called scored if either bench set scored it (set B's count of kinds was one short); the kinds with no question came in set A's order; the sets were sorted, not as named; a set named "1" and sets for a bench set that is not there stopped the whole report; `"b": null` refused; **`{ quick: 0 }` started the full run** | 12: an unscored puzzle named in a set is left out with a note (4); a kept quick run's times are not read (1); forms that cannot be read are refused whole (7). The words now say each |
| Review 2 | tool 170 (70 plain, all agreeing), pane 86 (44 plain, all agreeing) | 6 and 4 | **`{ quick: [] }` started the quick run** and `[2]` quick set 2 (a list or an object is now no set); an empty id refused the whole report; `" 1"` taken for "1"; a bench set written "A" called "set A" in its note; an empty set named among the sets there are | 2: a puzzle marked quick is not in quick set 1 and gets no note; ids given with a quick set that is not there are run (the words now say ids win) |

The whole `npm test`: NOT YET FINISHED when this was pushed (the claim above still stands; the last commit says how it ended).

**Not tested.**
- **No quick set was run on any model**: no laptop. Whether each takes the
  35B 12 to 15 minutes is a sum of medians from full runs, with the door
  questions unknown. The first run of each will say.
- `tools/bench_headless.py --quick-set` was read and its option parsed; it
  was not run against a model server.
- The mends after review 2 have not been tried by a third reviewer.
- A kept run of a further quick set is not yet read by
  `tools/quick_vs_full.py`: it leaves it out as "a run of chosen questions"
  and says so. Reading them beside the full runs is the next step once one
  has been kept (it is under "Next").
- The 4B, 2B and 0.8B were not looked at: the sets were chosen for the 35B,
  the reference (Adam, 2026-12-02).

**The paragraph for the changelog.** Seen: the quick run is a check that the
pair is alive and has no question for 17 of the 28 kinds (1.24.46); Adam,
asked whether to widen it: "It should be varied with additional sets that
widen it if all are run". Changed: a data module, AI_BENCH_QUICK_SETS
(`Lantern.aiBenchQuickSets`), names quick sets 2 and 3 of each bench set by
question id: 15 and 16 questions of set A, 16 and 18 of set B, none of them
marked quick, each set's timed questions under 12 minutes on the 35B's
median times; the quick run itself is unchanged. They were chosen from the
35B's 27 kept full runs: for each kind with no quick question the one that
failed most often, then the other questions those runs failed. With the
quick run they hold a question of every scored kind.
`lanternBench.start({ quick: 2 })` and `tools/bench_headless.py --quick-set
2` start one; `tools/quick_vs_full.py` prints each set's questions, kinds,
minutes, and in how many kept full runs a question of it failed (all
together 22 of the 25 runs that had a failure, against the quick run's 7: a
figure that flatters sets chosen from those same runs, and is said to).
Tested: 210, 44 and 960 checks, among them two reviewers' 497 cases of their
own (the first found `{ quick: 0 }` starting the full run and a kind counted
as scored across both sets; the second `{ quick: [] }` starting the quick
run), all agreeing but 14 kept with reasons. Not tested: any quick set on a
model; the mends after the second review by a third.

**Outside my modules.**
- `src/lantern.inner.html`: one new module, AI_BENCH_QUICK_SETS, directly
  after AI_PANEL_BENCH (the lane's first module in the source; data only,
  no other module reads it). No other module changed. The built files
  (`site/index.html`, `site/lantern-sw.js`, `Lantern_Office_Suite.html`)
  are built from it.
- `tools/bench_pane.js`: `start` reads `opts.quick` as a set's name when it
  is not true, 1 or "1" (about ten lines), and a finished run of a further
  set has `quickSet` in its report. `tools/bench_headless.py`: the option
  `--quick-set`. `tools/bench_questions.js`: prints `quick_sets`.
- `tests/run_all.js`: two lines, directly after the lane's last
  (`tests/quick_vs_full.py`).
- A line for `CLAUDE.md`, "The bench on Adam's laptop", step 5 (the
  integrator's to add), for example: "`{ quick: 2 }` and `{ quick: 3 }`
  for the further quick sets: other questions, about as long;
  the three together ask every kind. Run a different one each time."
- Not touched: `.github/workflows/lantern-bench.yml`. Its "quick" choice
  by hand is still the quick run only (item 6 is where a workflow change
  belongs).
- Seen and left alone: `node tests/ai_isolation.js` once ended with a
  native stack (out of memory, it seems, while other things ran) and
  passed when run again by itself.

**For Adam.**
- Read here as: the quick run stays, and two further sets stand beside it,
  to be run in turn. If he meant one wider run, or more sets than three,
  his word decides.
- Which quick set a session with the laptop runs when: in turn (1, 2, 3,
  1, ...) is what the lane would do. His to say if otherwise.

## Done

- **Does the quick run stand for the full one on the 35B? No: `tools/quick_vs_full.py`**
  (2026-12-02). Published in 1.24.46: its entry is in `CHANGELOG.md` there,
  its line in `CLAUDE.md` ("The bench on Adam's laptop", step 6), its test
  `tests/quick_vs_full.py`. Adam's answer (2026-12-02) made the further
  quick sets. Still open from it: the mends after its third review have not
  been tried by another reviewer of that part.

- **Gained and lost between two runs: `tools/compare_runs.py`** (item 1,
  2026-12-01). Published in 1.24.45: its entry is in `CHANGELOG.md` there,
  its line in `CLAUDE.md` ("The bench with the small models, on GitHub"),
  its test `tests/compare_runs.py`. Still open from it: the mends after its
  third review have not been tried by a fourth reviewer.
