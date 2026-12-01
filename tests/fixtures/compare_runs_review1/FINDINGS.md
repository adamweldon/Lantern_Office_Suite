# compare_runs.py, review 1: findings

Reviewer: an agent that did not write `tools/compare_runs.py`, 2026-11-30. The tool was not changed.

## What was made

- **207 cases** in `cases.json`, 281 input files (1.47 MB of bytes).
- **91 are plain right inputs** with answers known beforehand: 50 synthetic pairs of logs covering 50 splits
  (built from a list of fates: these ids fail then pass, these pass then fail ...), 7 checks of the printed p, 4 real
  pairs on one processor, 14 more small synthetic pairs (8 logs, 6 a log against the JSON `train/log_to_runs.py`
  wrote), and 16 pairs in other right forms (JSON on both sides, BOM, no timestamps, unicode ids, all passed, the
  unscored puzzles, big counts). The other 116 are awkward inputs.
- **The tool disagrees with 16 cases**: 9 are findings (5 causes), 7 are debatable. The other 191 agree, among them
  every real pair (12 pairs of the 1.24.42/43/44 logs of the 0.8B, 2B and 4B, checked against the reviewer's own
  reader of the full logs, and 5 pairs with rows moved between the blocks) and all the splits of the spec
  (8 and 2: p = 0.109375, "p = 0.11", "NOT a finding"; 9 and 1, 10 and 2, 6 and 0 under 0.05).
- Expectations were fixed before the tool was run on a case. Three substrings of `warn_has` were set to the tool's
  wording after seeing that the warning was there ("not finish", "summary", "cut"); the first guesses for the printed
  p of 9 and 1, 10 and 2, 6 and 0 ("0.021", "0.039", "0.031") were loosened to "p = 0.02", "p = 0.0", "p = 0.03",
  since the number of figures printed is not a fault. One synthetic input was wrong and was mended (the Failed table of
  the reviewer's log writer did not turn line ends into spaces as `summary_md` does). No expectation about a result
  was changed.

## How p was computed

`p = min(1, 2 * sum(C(n, i) for i = 0..min(gained, lost)) / 2^n)`, n = gained + lost, with Python's
`fractions.Fraction` and `math.comb` (exact integers, turned into a float once at the end); 1.0 when nothing moved.
Checked against `scipy.stats.binomtest(gained, n, 0.5).pvalue` (scipy 1.18.1) for 12 splits, 1e-9 relative, among
them 300 and 250 (p = 0.0365787455491), 520 and 510 (0.779163968572), 0 and 200 (1.24e-60). The tool's function was not imported.

## Findings, most serious first

Commands are run in this directory; `T` is `python3 ../../../tools/compare_runs.py`.

### 1. A byte order mark before a first line with no timestamp hides that line: a whole FAILED block is dropped, silently

Cases `only_the_blocks_extracted_with_bom`, `summary_on_first_line_with_bom`.

    T blocks_only_older_bom.log blocks_only_newer_bom.log
    OLDER: Lantern ?, model not named, prompt ?; 7 of 7 scored passed; ...
    NEWER: Lantern ?, model not named, prompt ?; 9 of 9 scored passed; ...
    Questions in both runs: 6. Passed: 6, then 6.
    Only in the older run, left out of the split: 1 (1 passed, 0 failed).
    Only in the newer run, left out of the split: 3 (3 passed, 0 failed).
    GAINED 0, LOST 0: exact two-sided binomial p = 1.0

Right: 3 gained, 1 lost, 2 failed in both, 12 paired (what the same two files give without the BOM:
`only_the_blocks_extracted` agrees). The files are the lines from `=== FAILED ROWS` to `=== END PASSED ROWS ===`
saved as UTF-8 with a BOM. The BOM is taken off only where a timestamp follows it (`STAMP`), so line 1 reads
`﻿=== FAILED ROWS ...`, the block never opens, and every failed row is left out with nothing said about it. The
report then shows runs that passed everything. With the file starting at the summary line instead
(`summary_on_first_line_with_bom`) the version and the model are lost ("Lantern ?, model not named"), though they are
in the file: the model check is then skipped. Strip a leading BOM from the text before anything else.

### 2. The model's name is taken to be the last parenthesis of the model line, whatever the line says

Cases `on_device_models_differ`, `on_device_log_against_its_save_json`, `server_still_loading_in_both`,
`server_without_a_label_in_both`. The model line is `AI.describe()` of `src/lantern.inner.html`, which can be
`the Lantern server on this computer (<label>[, sees images])`, `the Lantern server on this computer (the model is
still loading)`, `the Lantern server on this computer`, `on this device: <label> (loads on first question)`,
`on this device: <label>`, or `server <host>`.

    T device_smol_older.log device_qwen_newer.log        # SmolLM2-360M-Q8, then Qwen3.5-0.8B-Q4_K_M
    OLDER: Lantern 1.24.43, loads on first question, prompt full, full run; 10 of 17 scored passed; ...
    NEWER: Lantern 1.24.44, loads on first question, prompt full, full run; 12 of 17 scored passed; ...
    GAINED 4, LOST 2: exact two-sided binomial p = 0.69          (exit 0, no warning)

Right: exit 2, different models. Two different models are compared as one, with no warning.

    T device_qwen_older.log save_json_device_b.json      # the same on-device model, a log and a Save JSON
    Cannot compare: the two runs are of different models (loads on first question; on this device:
    Qwen3.5-0.8B-Q4_K_M (loads on first question)) ...

Right: compared (one model). `read_json` keeps the whole line unless it starts with "the Lantern server";
`read_log` has no such guard.

    T loading_older.log loading_newer.log
    OLDER: Lantern 1.24.43, the model is still loading, ...      (exit 0, no warning)
    T nolabel_older.log nolabel_newer.log
    OLDER: Lantern 1.24.43, the Lantern server on this computer, ...   (exit 0, no warning)

Right: a warning that the model is not named. "the model is still loading" and "the Lantern server on this computer"
name no model, and two runs of two models both say them.

### 3. The files given in the wrong order: no warning

Case `versions_in_the_wrong_order`.

    T base_newer.log base_older.log
    OLDER: Lantern 1.24.44, ...      NEWER: Lantern 1.24.43, ...
    GAINED 1, LOST 3: ...            (no warning)

Right: the same, with a warning that the file given as older is the later version. The tool reads both versions;
gained and lost are the wrong way round for the reader, and with 9 and 1 it would read "the version lost 9".

### 4. A UTF-16 log is refused for a reason that is not so

Case `form_utf16` (what `gh api ... > job.log` writes in Windows PowerShell 5: UTF-16 LE with a BOM).

    T base_older_utf16.log base_newer_utf16.log
    Cannot compare: base_older_utf16.log has no rows of a bench run in it (no === FAILED ROWS or === PASSED ROWS).

Right: the comparison (3 gained, 1 lost), or at the least a refusal that names the encoding. The file has both
blocks; the message sends the reader to look for a different log. The same message is printed for a gzipped log, random
bytes, `null`, and bench-out/rows.json (those refusals are right; only the reason is loose).

### 5. A traceback from 1024 moved questions on

Case `huge_520_gained_510_lost`.

    T huge_520_510_older.log huge_520_510_newer.log
    ...  tail / float(2 ** n)   OverflowError: int too large to convert to float      (exit 1)

Right: p = 0.779163968572, exit 0. `float(2 ** n)` cannot be made for n >= 1024; divide the integers
(`Fraction`, or `tail * 2 / 2 ** n` with `/` on ints, which Python rounds correctly). No bench has that many questions
today (300 and 250, and 0 and 200, are right), so this is last.

## Debatable (the tool disagrees with the case; either reading can be defended)

- `report_says_22_10`: 22 gained and 10 lost is p = 0.050102. The tool prints "p = 0.050" and "NOT a finding ... about
  one time in 20". The verdict is right; the reviewer asked for a printed p that shows which side of 0.05 it is on
  (0.0501). 13 and 4 (0.049) and 16 and 6 (0.052) print well.
- `form_gh_run_view_log`: the log as `gh run view --log` prints it (job name, tab, step, tab, timestamp) is refused
  with "has no rows of a bench run in it". The docstring names `gh api .../logs`, so a refusal is fair; the reason
  given is not the true one.
- `model_sees_images_in_one_only`: "Qwen3.5-4B-Q4_K_M" against "Qwen3.5-4B-Q4_K_M, sees images" is refused as two
  models. The reviewer says one model file is one model; refusing is the cautious side.
- `json_pass_as_strings`: rows whose `pass` is the string "true"/"false" are all left out and the file refused ("no
  scored rows"). The reviewer's case asks for the words to be read, and its note allows a refusal: the tool's result
  is acceptable, and this expectation may be turned to exit 2.
- `model_is_a_question_mark_not_finished`: a summary line "model `?`" (what `summary_md` prints when no model name
  was given) is taken as a model called "?" and refused as different from the other. Not a shape seen in a real log.
- `both_logs_name_the_same_two_processors`: each log names two different processors; equal sets, so no warning.
  Not a shape seen in a real log.
- `progress_line_runs_over_a_line_end`: a line at the left edge before the summary that says "Processor: Fake CPU
  9000" is taken as a second processor (and a false DIFFERENT PROCESSORS warning follows). It errs to the safe side,
  and no line like it is in the 18 real logs.

## Agreed with the case, but worth a word

- `cut_before_passed_block`: a 1.24.44 log that ends at `=== END FAILED ROWS ===` is refused (right) as "a log from
  before 1.24.38" (not so: its summary says 1.24.44; it is cut short).
- `alone_rows_in_save_json`, `save_json_*`: a Save JSON names no processor, and the tool says so each time. Every
  comparison of two laptop runs will carry that warning.
- `same_file_twice`: compared without remark (0 gained, 0 lost, p = 1.0).

## Not covered

Old-Mac line ends (CR only), a log indented by a paste, JSON runs of more than one megabyte (the files of
`train/runs` were tried by hand and agree, but are too large to keep here), and the `same_first_reply` mark (not
among the keys of `expect`).
