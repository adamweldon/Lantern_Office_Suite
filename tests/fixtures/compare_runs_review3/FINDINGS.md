# compare_runs.py, review 3: findings

Reviewer 3: an agent that did not write `tools/compare_runs.py`, did not import it, and read review 2's findings
first so as not to repeat its cases. 2026-11-30. Target: what was mended after review 2. The tool was not changed.

    python3 check.py . ../../../tools/compare_runs.py     # every disagreement; -v prints the agreements too
    python3 gen.py <new folder> [<repository>] [<folder of the real job logs>]   # makes the inputs and cases.json again

## Counts

- **159 cases**, 212 input files. 139 are to be compared, 20 refused.
- **125 plain right inputs** (compared, and not marked FINDING, MINOR or DEBATABLE in their name), every answer
  worked out before the tool was run: 39 where no warning at all is due (`no_warning`), the rest with only the
  warnings their form makes due (a Save JSON names no processor; rows.json names neither that nor a model).
  124 cases say which listed rows must carry `same_first_reply`.
- **33 real cases** (25 compared, 8 refused) from `tests/fixtures/bench_run_*.json`, `train/runs/*.json`, the 4B's
  job logs of 1.24.43 and 1.24.44, and what the real `train/log_to_runs.py` wrote from one of them. Cut down; the
  answers were worked out from the WHOLE files and asserted to be the same for the cut ones (gen.py).
- **The tool disagrees with 15 cases: 6 are findings (3 causes), 1 is minor, 8 are debatable.** It agrees with the
  other 144, among them every real case.
- Besides the kept cases: all 18 real logs were turned into run files by the real `train/log_to_runs.py` and
  compared in 90 ordered pairs (log_to_runs file then log, log then log_to_runs file, two log_to_runs files; five
  orders of the three versions; 0.8B, 2B, 4B; auto and library) against my own reader of the logs: gained, lost,
  failed in both, paired, p, the model, the warnings due (other processors, wrong way round) and no others, the
  same-first-reply mark. 90 of 90 agree. (No real moved row has a failed reply 700 characters long, so finding 2
  does not show in them.)

## How p was computed

The number of ways, among the 2^n ways n = gained + lost questions can fall, at least as uneven as the split seen,
over 2^n: `sum(comb(n, i) for i in 0..n if |2i - n| >= |gained - lost|) / 2 ** n` as a `fractions.Fraction`, made
a float once at the end; 1 for nothing moved. Not the tool's formula (one tail doubled, capped at 1).

## Mistakes in my own inputs, mended (no expectation was changed to fit the tool)

- `sum_says_0_passed_all_rows_failed`, `passed_list_and_empty_rows`: my row maker gave both runs the same reply,
  and I had written "no row marked". The replies were made different, as the cases meant.
- `quick_json_then_quick_json`: I had left the failed rows named "gain" out of my list of rows failed in both.
- `sum_subset_...`: I had counted an unscored puzzle among the paired. `hdr_two_processors`: I had expected one
  processor from a log I wrote with two. `rows_json_indented_with_bom`: my writer emptied the file before reading it.
- The pair of 215 moved: my first two lists gave 140 and 170, not what the case said. Made again.
- Report wording I had guessed ("p = 0.016") was taken out: the report prints two decimals ("0.02"), which is its
  choice. Only the wording the task names is asked for ("less than 1e-300", "NOT a finding", "Under 0.05").
- To fit the size limit the cases went from 191 to 159 (fewer real families, shallower nesting, shorter rows).

## Findings, most serious first

`T` is `python3 ../../../tools/compare_runs.py`, run in this folder.

### 1. failed.json (a bare list of the failed rows) is compared as a whole run: one-sided by construction

Cases `FINDING_failed_json_then_rows_json`, `FINDING_two_failed_json`.

`tools/bench_headless.py` keeps two bare lists side by side in `bench-out`: `rows.json` (every row) and
`failed.json` (`[r for r in rows if not r.get("pass") and r.get("cat") != "alone"]`). Each failed row has
`"pass": false`. Since review 2 a bare list is read as a whole run, so review 2's first finding (a file of failed
rows only) is open again through this door: there is no summary to give it away.

    T failed_json_old.json rows_json_new.json
    OLDER: Lantern ?, model not named, ...; 0 of 6 scored passed
    GAINED 4, LOST 0: exact two-sided binomial p = 0.12        (the whole runs: 4 gained, 1 lost, p = 0.375)
    T failed_json_old.json failed_json_new.json
    GAINED 0, LOST 0 ... No question moved.                    (4 stopped failing, 1 began to)

Nothing can be LOST from a file with no passed row. With the real 0.8B logs of 1.24.43 and 1.24.44 written out as
bench-out would hold them: failed.json then rows.json says "GAINED 5, LOST 0, p = 0.06"; rows.json then rows.json
says "GAINED 5, LOST 1, p = 0.22". The only warnings are the two every bare list gets. Right: a kept JSON (a list,
or an object without a summary: `DEBATABLE_object_no_summary_all_failed`) in which not one scored row passed gets
at least a warning of its own ("holds no passed row: if this is failed.json or a fixture of failed rows, nothing
can be lost from it"), or is refused unless its summary says 0 passed (`sum_says_0_passed_all_rows_failed` is that
right input, and agrees today).

### 2. A file written by train/log_to_runs.py has its failed replies cut at 700, and the tool says a JSON cuts nothing

Cases `FINDING_same_l2r_failed700_then_log_passed900`, `FINDING_same_log_passed900_then_l2r_failed700`,
`FINDING_same_l2r_failed700_then_l2r_passed900`.

The docstring names "what train/log_to_runs.py writes" as an input. That script copies the rows of a LOG, so a
failed reply that is not a made thing is the log's 700 characters. The mend for review 2's finding 3 made the
prefix comparison "from a log only" (`_add_row(..., cuts=True)` in `read_log` alone), so the same reply, failed and
cut in the log_to_runs file and passed and whole in the other file, is no longer marked:

    T same_l2r_failed700_then_log_passed900_old.json same_l2r_failed700_then_log_passed900_new.log
    Gained (2; why it failed before):
      q-under-test                 tool    wrong: q-under-test          <- no [same first reply]

The two logs themselves are marked (`same_log_failed700_then_log_passed900` agrees). A missing mark sends the reader
to the model ("it wrote something else") when the change was Lantern's. Right: such a file says what it is
(`"bench": "lantern"`, `"source": "<the log>"`): read its failed rows with `cuts=True`. A made thing in such a file
stays whole (`same_l2r_make_failed700whole_then_passed1500` agrees).

### 3. A traceback on a log with a deeply nested row line

Case `FINDING_deep_row_in_a_log`. Review 2's finding 5 was mended where a JSON FILE is read; a row line of a log
goes through `json.loads` in `read_log`, which catches `ValueError` only:

    T deep_row_in_log.log hdr_plain_new.log
    RecursionError: maximum recursion depth exceeded while decoding a JSON array from a unicode string   (exit 1)

Right: that line "is not whole JSON" to the tool: left out and said, like any broken row line; the other rows
compared. Only a damaged or hostile log does this.

Also seen, not cases (the form of cases.json cannot say them): `T <a file it refuses> x | head -0` (the reader of the
pipe gone before "Cannot compare" is printed) ends in a `BrokenPipeError` traceback, exit 1: the mend covers the
report's print, not the refusal's. `T a b >&-` (no standard output) ends in `AttributeError: 'NoneType' object has
no attribute 'flush'`. `T a b | head -1` and the JSON-file nesting (25,000 deep) are mended as said.

### Minor

- `MINOR_failed_rows_without_pass_reason`: a fixture of failed rows that carry no `pass` key (the shape of
  `bench_run_1244_4b.json` and of the bare lists `bench_run_1.24.31_*.json`: 57 of the repository's fixtures) is
  rightly refused, but with "has no scored rows in it", of a file of 6 (or 93) rows with a summary beside them. The
  docstring says the tool "says so" for a fixture of failed rows. Right: the "holds only failed rows" reason.

## Debatable (the tool disagrees with the case; either side can be defended)

- `DEBATABLE_passed_list_of_ids`: `"passed": ["id", ...]` (strings) beside the failed rows is refused as "only
  failed rows ... none of them is in it". The ids are all pairing needs. No file of the repository has this shape.
- `DEBATABLE_passed_list_and_no_rows_key`: a fixture of a run in which nothing failed, with `passed` and no `rows`
  key, is refused ("no list of rows"). With `"rows": []` it is compared (`passed_list_and_empty_rows` agrees).
- `DEBATABLE_object_no_summary_all_failed`: see finding 1.
- `DEBATABLE_seta_log_then_setb_log`: a log that says "full run" is a set A run (bench_pane.js: `set` is "a"
  unless set B was asked for); against a "set B full run" log there is no DIFFERENT SETS warning, because the
  tool leaves the set unknown. Real set B ids are in no set A run, so a real pair ends in "no question in common".
- `DEBATABLE_chosen_log_then_its_save_json`: a Save JSON says `quick: false` for a run of chosen questions too;
  the tool reads that as "full" and warns "One is a chosen run and the other a full run" of one and the same run.
- `DEBATABLE_hdr_processor_spelled_two_ways`: "AMD EPYC 7763" (as `bench_run_1250_4b.json` spells it) against
  "AMD EPYC 7763 64-Core Processor": DIFFERENT PROCESSORS. One processor; the warning errs on the careful side.
- `DEBATABLE_rows_json_with_one_stray_item`: a bare list with one item that is not a row is refused; an object's
  `rows` with the same item is compared, the item left out and said.
- `DEBATABLE_seconds_nan`: `"seconds": NaN` (Python writes it; JSON.stringify writes null) prints "nan minutes",
  and `--json` prints the bare word NaN, which is not JSON. `1e999` gives "inf minutes" and `Infinity`.

## Agreed, but worth a word

- **The mends hold.** Summary and passed list: 20 real fixtures and Save JSON files in 21 pairs, every split, p and
  mark as my reader has them; one run as its fixture (passed list) and as its Save JSON gives "No question moved"
  with every failed row marked (`real_tr12416_then_fx1256`); the failed-only fixtures are refused in either place;
  a run that says "0 of 6 passed" is compared. Model lines: 19 cases, 13 of them pairs of `AI.describe()` lines. The mark: 23 cases,
  the 700th and 701st character, first against reply, astral characters. "set B full/quick run". Trailing spaces
  and tabs, CR alone, "Processor:" with spaces, a tab or nothing after it, "-wip" versions. rows.json. 1000 gained
  prints "less than 1e-300" and `--json` gives 1.866e-301 to 1e-9; 90 and 125 of 215 is p = 0.0201.
- `sum_subset_failed_rows_and_one_passed_row_warned`, `real_fx1180_then_tr1190`: a fixture of the failed rows and
  ONE passed row (bench_run_1180_35b.json, 1190, 1252_35b_code) is compared with "its summary says 4 of 10 passed,
  its rows are 1 of 7: the file may be cut short". As asked for, and I agree a warning is the least; but the split
  from such a file is as one-sided as finding 1's (nearly nothing can be lost), and "may be cut short" does not say
  so. When the rows are far fewer than the summary's n, the words should be the refusal's.
- `tests/fixtures/bench_run_1244_35b_sums.json` (45 passed rows, no summary: a guard of right replies) is the
  mirror: nothing can be GAINED from it. It is refused today only because its model is written by hand
  ("Qwen3.5-35B-A3B (the D: stick, Adam's laptop)"), as "different models".
- `train/log_to_runs.py` writes `"set": "a"` unless the log shows `--set b` in a command line; a set B log that
  says so only in its summary line becomes a file of set a, and the tool would then say DIFFERENT SETS against
  the log it came from. The fault is that script's, not the tool's.
- The report prints p to two decimals from 0.01 up (0.015625 as "0.02", 0.0352 as "0.04"); near 0.05 it gives four.
- `tests/compare_runs.py` replays every `compare_runs_review*` folder, so this one's 15 disagreements fail that
  test until each is mended or given a reason in its KEPT table.
