# Lane: measure

Knowing what is true of the pair, Lantern and a model together: tools that
read runs, stored replies read again, what is counted and what is not
(`CLAUDE.md`, "Evidence" and "The bench with the small models").

How a session of this lane begins and ends: `agent/LANES.md`, "A lane
session". The first line under this heading that starts `IN PROGRESS since`
is the claim.

IN PROGRESS since 2026-12-03 02:45 UTC (item 1a, further quick sets)

## Next

1a. **Further quick sets** (Adam, 2026-12-02, asked whether the quick run
   should be widened: "It should be varied with additional sets that widen
   it if all are run"). Read here as: the quick run of 19 a set stays as it
   is; beside it stand further quick sets of other questions, each about as
   short (12 to 15 minutes on the 35B), so that a session can run a
   different one each time and all of them together give every one of the
   28 kinds a question. Start from the 17 a set named under "Does the
   quick run stand for the full one" (Done), split by the 35B's times;
   prefer questions that failed in kept runs, and say that they were
   chosen from those runs. The sets are named in a data module of this
   lane's own, by question id (`{ quick: 2 }` or a name for
   `lanternBench.start` and `tools/bench_headless.py` is "Outside my
   modules", kept small); no `quick: 1` mark in another module changes.
   `tools/quick_vs_full.py` then says, for each set and for all together,
   in how many of the 35B's kept runs a question of it failed. If Adam
   meant otherwise (one wider run), his word decides: ask in "For Adam".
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

### Does the quick run stand for the full one on the 35B? `tools/quick_vs_full.py` (2026-12-02)

**The answer: no.** On the 35B the quick run is a check that Lantern and the
model are alive (a sum, a refusal, a circuit, a sheet), not a stand-in for the
full run. It has not seen what the full run saw, and it has no question for
17 of the 28 kinds of question the bench scores.

**What it was read from.** No quick run of the 35B was ever kept: the two
kept quick runs (1.24.21, sets A and B) are a 9B's. So "each version where
both are known" is no version. But a full run asks the quick questions too,
so each kept full run holds what a quick run of that day would have seen.
27 full runs of the 35B are kept, 1.12.9 to 1.24.36: 19 whole (`train/runs`)
and 8 by their failed rows (the fixtures of Adam's runs whose summary's
failures are the rows in them). Which questions are quick is today's marking
(19 in each set).

| | The 35B's 27 kept full runs |
|---|---|
| Runs in which something failed | 25 |
| ... and a quick question failed | 7 (three of them 1.12.9 to 1.13.2; since then 1.24.11, 1.24.13, 1.24.16, 1.24.17) |
| ... and every quick question passed | 18 |
| Failed rows | 130, of them 9 on a quick question (`cups-two-coins` 5, `make-doc-oil-change` 2, `ghana-capital-b` 2) |
| A quick question failed, in the whole runs | 8 of 357 askings (2.2%); another question 92 of 2,073 (4.4%); Fisher's p 0.06 |
| Two runs running that differ by more than chance (p under 0.05) | 3 of 17 pairs: 1.12.9 to 1.13.2 (8 gained, 1 lost), 1.24.16 to 1.24.17 on set B (7 and 0), 1.24.23 to 1.24.36 on set B (0 and 6) |
| ... what the quick questions showed of those three | one question gained in the first; nothing moved in the other two |
| Time of the quick questions inside a full run | 10 to 15 minutes of 62 to 123 |

So the last drop Adam's runs showed (six questions lost on 1.24.36) would
have been a clean quick run, 19 of 19. The quick questions are also the easy
ones: they fail half as often as the others.

**Is every kind among them? No: 17 of 28 are not.** With a quick question:
tool, multi, unknown, safety, fact, make schematic, make sheet, make doc,
make code, chat, reason. With none, in either set: need, a fact from a shelf,
make wheel, station, drawing, music, slides, cards, plan, the three door
changes (video, sheet, PDF), the three door looks, chat about a document,
chat with the library. 65 of the 130 failed rows are of those kinds (shelves
20, drawings 18, music 15, documents 6, wheel 3, need 2, library chat 1).

**The questions to add, if the quick run is to be widened** (for each kind
with none, the one that failed in the most kept runs; where none failed, the
kind's first; then the 35B's median time over it):

| Kind | Set A | Set B |
|---|---|---|
| need | need-battery (6 s) | need-chickens-b (32 s) |
| fact from a shelf | shelf-iphone-battery (99 s) | shelf-galaxy-battery-b (49 s) |
| make wheel | make-power-wheel (107 s) | make-colour-wheel-b (50 s) |
| make station | make-liftstation (not timed) | make-liftstation-b (53 s) |
| make drawing | make-road-horizon (163 s) | make-path-field-b (127 s) |
| make music | make-music-waltz (31 s) | make-music-minor-b (38 s) |
| make slides, cards, plan | make-slides-ladder, make-cards-si-units, make-plan-compressor (35, 30, 12 s) | make-slides-extinguisher-b, make-cards-planets-b, make-plan-goats-b (29, 19, 11 s) |
| chat about a document | doc-not-covered (17 s) | doc-b-not-covered (38 s) |
| chat with the library | chat-follow-up-search (188 s) | chat-b-follow-up-search (203 s) |
| door changes | door-video-trim, door-sheet-cost, door-pdf-delete | door-video-trim-b, door-sheet-total-b, door-pdf-delete-b |
| door looks | door-look-video, door-look-sheet, door-look-pdf | door-look-video-b, door-look-sheet-b, door-look-pdf-b |

That is 17 more a set: about 11 minutes for the eleven the 35B has been
timed on, and six door questions it has never been asked (the doors came in
1.24.44; no 35B run since). Call it 25 to 30 minutes against the 12 now.
With them a question of the quick run failed in 15 of the 25 runs, not 7:
and that figure flatters them, because they were chosen from those same
runs. **They are named, not marked:** the `quick: 1` marks sit in
AI_BENCH_DATA and the doors' data module, which are not this lane's, and
whether to widen the quick run is Adam's (below).

**What can be done now.** A session, or Adam, can ask the same of any
model's kept runs, and again when the quick marks change:

```sh
python3 tools/quick_vs_full.py --model 35B train/runs tests/fixtures
python3 tools/quick_vs_full.py job-4b-a.log job-4b-b.log     # job logs are named one by one
```

It prints each full run with its quick questions' score beside it, the
counts above, the pairs (with `compare_runs.py`'s p), the kinds, the
questions to add with their times, any kept quick run beside the full runs
before and after it, and every file it left out with the reason.
`tools/bench_questions.js` gives it today's questions (id, category, kind,
quick) from the build. On the three saved 4B logs (1.24.42 to 1.24.44) it
says the same of the 4B: 21 failed rows, none on a quick question. It
changes nothing in Lantern: no module, no prompt, no grader.

**Tested.** `tests/quick_vs_full.py` (in `tests/run_all.js`, directly after
the line for `tests/compare_runs.py`), 616 checks: Fisher's p against a sum
worked another way for every table up to 14 askings; runs made by hand with
the answers worked by hand; the 35B's figures above, with the questions as
1.24.45 marks them kept as a fixture so that a later change of the marks
does not move them; the build's questions; and three reviews replayed. Each
reviewer was an agent that had read the tool's own words and none of its
code, made its inputs, and worked each answer out with its own code before
running the tool; the second and third came after the mends for the one
before, and had seen neither the earlier cases nor the mends.

| | Cases | Disagreed | Mended | After the mends |
|---|---|---|---|---|
| Review 1 | 200 (129 plain right inputs) | 20, all but three about job logs: a log was given no time and put after every kept JSON, so an improvement was printed as "gained 0, lost 7, FINDING"; a set B log taken for set A; a log copied under two names counted twice; a log's row times not read; an old log of failed rows refused; `--model 2B` took the 12B too; unscored puzzles counted among the quick | all but one | 199 agree, 1 kept |
| Review 2 | 180 (97 plain) | 9: a row whose pass was the text "false" dropped and the run printed as 60 of 60; times compared as text (23:30+02:00 after 22:00Z; "yesterday" taken for a time); two timed runs folded into an untimed copy; of a log and the JSON made from it the untimed one kept; "1 times" | all but two | 177 agree, 3 kept |
| Review 3 | 150 (80 plain, all agreeing) | 6: a full run dropped for a quick run of the same model and instant (the figures then followed the order the files were named in); an unscored row without a verdict made a whole run unusable; `when: true` not noted | all but one | 149 agree, 1 kept |

The five kept, each with its reason in the test (`KEPT`): a file with every
row and no summary is used, with a note (review 1 read the words as leaving
it out); a model's line in a form no Lantern writes makes a section of its
own; review 2 allowed either answer for the text "false" and recorded the
other; review 2 held "one model and time is one run" where review 3 showed
that dropping a run, and review 3's reading is now the tool's; a log stamped
-03:00 is left out and said (GitHub's end in Z).

The whole `npm test`: ALL CHECKS PASS, 195 steps, about 85 minutes on
the session's 2 processors (with `psd-tools` installed and `lantern-1.24.39`
fetched first, as `agent/LANES.md` step 7 says). It was started when the
tool was first written and ran while the three reviews were made and
mended, so its own step for this item passed on an earlier state of the
tool; this item touches no file another step reads but `tests/run_all.js`.
On the final tree these were run again and pass: `tests/quick_vs_full.py`,
`tests/compare_runs.py`, `tests/structure.py`, `tests/lantern_zip.py`,
`tests/bench_pane.js`. No browser test: nothing a browser shows changed.

**Not tested.** The mends after review 3 have not been tried by a fourth
reviewer (two files of one instant that differ are two runs; an unscored row
that cannot be read takes nothing from a run). No quick run was made: no
laptop. So whether the 19 quick questions asked by themselves pass and fail
as they do inside a full run is not known for the 35B (the 9B's two kept
quick runs have no full run beside them). The 4B's logs were read for the
count above and nothing more; the 2B and the 0.8B were not looked at. The
figures use today's quick marks on runs back to 1.12.9, when not all of
the 19 were yet asked (18 of them on 1.12.9, 17 on 1.13.2). Fisher's p treats one question's failures in several runs as
independent, which they are not.

**The paragraph for the changelog.** Seen: `agent/QUESTIONS.md` 1f proposed
the 35B's 12-minute quick run as its routine check, with the full run kept
for a freeze, if the quick run stands for the full one; nobody had looked.
Traced to: no quick run of the 35B was ever kept, but each of its 27 kept
full runs (1.12.9 to 1.24.36) holds the quick questions' rows.
`tools/quick_vs_full.py` reads them (with `tools/bench_questions.js` for
today's marks): something failed in 25 of the 27 and a quick question in 7;
9 of the 130 failed rows were on a quick question; of the three times two
runs running differed by more than chance the quick questions showed one
question moving, and nothing of the six lost on 1.24.36; 17 of the 28
scored kinds have no quick question (a need, a shelf's fact, drawings,
music, documents, every door), and half the failed rows are of those kinds.
So the quick run does not stand for the full one. Changed: the tool and its
test; nothing in Lantern; the questions that would widen the quick run are
named in the measure lane's list and not marked. Tested: 616 checks, among
them 530 cases of three reviewers who had not seen it written, all agreeing
but five kept with reasons. Not tested: the mends after the third review by
a fourth; a quick run by itself on the 35B.

**Outside my modules.**
- Nothing in `src/lantern.inner.html`; the built files are unchanged.
- `tests/run_all.js`: one line, directly after the lane's last
  (`tests/compare_runs.py`).
- A line for `CLAUDE.md`, "The bench on Adam's laptop", step 6 (the
  integrator's to add), for example: "The quick run is a check that the
  pair is alive, not a short full run: in the 35B's 27 kept full runs a
  quick question failed in 7 of the 25 that had a failure, and 17 of 28
  kinds have no quick question (`python3 tools/quick_vs_full.py --model 35B
  train/runs tests/fixtures`)."
- `agent/QUESTIONS.md` 1f says "the measure lane is checking that the quick
  run stands for the full one": it has, and it does not (the integrator's to
  write).
- Seen and left alone: `train/log_to_runs.py` writes no `when`, so a log
  turned into a kept run says no time (the tool then knows it for the log's
  copy by its verdicts and replies, and keeps the log's time).

**For Adam.** (1f) The quick run cannot be the 35B's routine check as it
is. Three ways, and the choice is his: (a) leave it as the 12-minute "is it
alive" check and keep judging a version by the full run only; (b) widen it
with the 17 questions a set named above, about 25 to 30 minutes on his
laptop, which gives every kind a question (it would still have missed 10 of
the 25 runs that had a failure); (c) both: the quick run as it is, and a
"middle run" of the 36 as a second button. If (b) or (c), say so and a lane
marks them.

## Done

- **Gained and lost between two runs: `tools/compare_runs.py`** (item 1,
  2026-12-01). Published in 1.24.45: its entry is in `CHANGELOG.md` there,
  its line in `CLAUDE.md` ("The bench with the small models, on GitHub"),
  its test `tests/compare_runs.py`. Still open from it: the mends after its
  third review have not been tried by a fourth reviewer.
