# compare_runs.py, review 2: findings

Reviewer 2: an agent that did not write `tools/compare_runs.py` and read review 1 only after making its own first
batch. 2026-11-30. The tool was not changed. Run it all again with

    python3 check.py . ../../../tools/compare_runs.py          # prints every disagreement; "-v" prints the agreements too
    python3 gen.py <new folder> [<folder of the real job logs>] # makes the inputs and cases.json again

## Counts

- **202 cases**, 247 input files.
- **124 plain right inputs where no warning is due** (of them 2 real-shaped), and 13 more real-shaped pairs where
  a warning IS due (other processors, or given the wrong way round). 22 cases must be refused. 177 cases say which
  listed rows must carry `same_first_reply` (38 were written for that mark alone).
- **The tool disagrees with 21 cases: 15 are findings (5 causes), 6 are debatable.** It agrees with the other 181:
  every split (p to 1e-9), the spec's four (8 and 2: 0.109375, "p = 0.11", "NOT a finding"; 9 and 1, 10 and 2,
  6 and 0 under 0.05), 22 and 10 ("0.0501", not under), 13 and 4 ("0.049"), 1030 gained and none lost
  (p = 1.7e-310, no overflow), every byte-order-mark and UTF-16 case, the `gh run view --log` shape, 1.24.9 then
  1.24.10, more than one processor, and all 15 real-shaped pairs.
- Besides the kept cases: all 18 real logs (0.8B, 2B, 4B; auto and library; 1.24.42, .43, .44) were compared in
  36 ordered pairs against my own reader of the full logs: gained, lost, failed in both, the counts, p, minutes,
  processors, the two warnings due and no others, and the same-first-reply mark on every listed row. 36 of 36 agree.
  (The full logs are too large to keep here; `real_*.log` are cuts of them, see gen.py.)

## How p was computed

`p = (the number of ways, among the 2^n ways n = gained + lost questions can fall, that are at least as uneven as
the split seen) / 2^n`: `sum(comb(n, i) for i in 0..n if |2i - n| >= |gained - lost|)` over `2 ** n`, as a
`fractions.Fraction`, made a float once at the end; 1 when nothing moved. Not the tool's formula (it doubles one
tail and caps at 1) and the tool was not imported.

## What was fixed in my own inputs (no expectation was changed to fit the tool)

- `x_drawings_block_not_rows`: my added drawing row had the id of a row already in the run (my mistake: a question
  written twice, which the tool rightly reported). Given an id of its own.
- `proc_extra_spaces` held two things; it is now `proc_spaces_at_line_end` (agrees) and `proc_spaces_after_colon`
  (debatable, below).
- After the first run the row counts of the synthetic pairs were made smaller, mirrors were made from the same two
  files, and the real cuts were made smaller, all to fit the size limit. Expectations are worked out by gen.py from
  the rows of each case by the same rules as before.

## Findings, most serious first

`T` is `python3 ../../../tools/compare_runs.py`, run in this folder.

### 1. A kept file of FAILED rows only is compared as if it were a whole run: a one-sided split, by construction

Cases `x_fixture_of_failed_rows_as_older`, `x_fixture_of_failed_rows_as_newer`, `x_two_fixtures_of_failed_rows`,
and (the same missing check) `x_save_json_rows_fewer_than_summary`.

CLAUDE.md, Evidence: "A bench run's failed rows go in `tests/fixtures/bench_run_<version>_<model>.json`". Many of
those files are an object with `rows`, each row `"pass": false`, and a `summary` with the run's true `n` and
`pass`. The tool refuses a LOG that holds only failed rows; the same thing as JSON it compares, with no warning.
With the repository's own files:

    cd tests/fixtures; python3 ../../tools/compare_runs.py bench_run_1256_35b_setb.json bench_run_1262_35b_setb.json
    OLDER: Lantern 1.24.16, Qwen3.5-35B-A3B-UD-IQ4_XS, ...; 0 of 18 scored passed; ...
    NEWER: Lantern 1.24.22, ...; 139 of 140 scored passed; ...
    Questions in both runs: 18. Passed: 0, then 18.
    Only in the newer run, left out of the split: 122 (121 passed, 1 failed).
    GAINED 18, LOST 0: exact two-sided binomial p = 7.6e-06
    Under 0.05: a split this uneven is not what chance alone usually gives ...

The older file's summary says 122 of 140 passed; the tool says "0 of 18". Nothing can be LOST from a file that
holds no passed row (the one question failing in the newer run is put under "only in the newer run"), so any such
pair comes out one-sided and "under 0.05". And two such files:

    python3 ../../tools/compare_runs.py bench_run_1257_35b_setb.json bench_run_1258_35b_setb.json
    Questions in both runs: 7. Passed: 0, then 0.
    Only in the older run, left out of the split: 4 (0 passed, 4 failed).
    Only in the newer run, left out of the split: 3 (0 passed, 3 failed).
    GAINED 0, LOST 0: exact two-sided binomial p = 1.0      No question moved.

when four questions stopped failing and three began to. Right: refuse (as for the log), or at least warn. The
file says it itself: every row is failed, and `summary.n` (140) is not the number of rows (20). The same check
would catch a Save JSON pasted in part (`x_save_json_rows_fewer_than_summary`: summary n = 8, rows 5, no warning;
for a log the tool does say "its summary says ... its rows are ...").

### 2. The model's name: three more things AI.describe() and log_to_runs.py write that are not names

Cases `model_address_then_named`, `model_two_addresses`, `model_device_none`, `model_l2r_still_loading` (refused
as "different models": a refusal on an ordinary input) and `model_address_both`, `model_device_none_both` (no
warning: two models can both say it).

- `server 192.168.1.20:8080`: what `AI.describe()` returns for a server that is not the page's own (its last
  line). It is an address. `T model_old_addr.log model_new_m2.log` says "Cannot compare: the two runs are of
  different models (server 192.168.1.20:8080; Qwen3.5-2B-Q4_K_M)"; two runs that both say the address are
  compared with no warning though the model behind an address can be any.
- `on this device: no model loaded yet`: the tool's name is "no model loaded yet".
- `train/log_to_runs.py` keeps what stands in the model line's brackets, so a log that said "(the model is still
  loading)" becomes a file with `"model": "the model is still loading"`; `model_name` only knows that phrase
  inside the whole server line. `T model_l2r_loading_old.json model_new_m2.log` refuses as different models.

Right in all six: no name (`model: null`), the warning "The model is not named ...", exit 0.

### 3. [same first reply] is given to two different replies when one is exactly 700 characters long and neither was cut

Cases `same_make_700_vs_longer_failed_both`, `same_make_passed700_vs_failed_longer`,
`same_make_failed_longer_vs_passed700`; `same_save_700_vs_save_900` is the same in Save JSON (debatable, below).

`_same_first` compares the first 700 characters whenever the shorter reply is exactly 700 long. It does not ask
whether that reply was cut. A row of kind "make" is printed whole even when it failed, and a passed row is always
whole: so a made thing whose reply is 700 characters long, against a longer one that begins the same, is two
different replies, both in full view, and the tool marks them the same:

    T same_make_passed700_vs_failed_longer_old.log same_make_700_vs_longer_failed_both_new.log
    Lost (1; why it fails now):
      make-power-wheel   make   [same first reply] Lantern still questions it: ...

(700 characters passed, 1500 failed.) The legend then tells the reader "the change is in what Lantern did with
the reply ... not in what the model first wrote", which is false here. Right: a reply is "cut" only if its row
failed, its kind is not make, and it is exactly 700 long; compare prefixes only against such a row. It needs a
reply exactly 700 long, so it is rare; but a block that ends on a length limit of Lantern's own is how it would
happen. Every other case of the mark agrees (equal, one character, capitals, a trailing newline, cut against
whole on either side, the 700th and the 701st character, `first` against `reply` four ways, empty, unicode,
U+2028 in a reply, make rows of 1200 differing after 1000).

### 4. A set B log against a set B Save JSON: a false warning

Case `x_set_b_log_then_set_b_json`. `tools/bench_pane.js` names a set B run's kind "set B full", and the log says
"set B full run"; the Save JSON of a set B run says `"set": "b", "quick": false`, which the tool reads as kind
"full". So: "WARNING: One is a set B full run and the other a full run: only the questions in both are paired."
Both are full runs of set B. Right: no warning (take "set B " off the kind and compare the set as the set).
Two set B logs agree (`x_set_b_both_logs`).

### 5. A traceback on deeply nested JSON

Case `x_json_nested_12000_deep`: `{"rows":[[[[ ...` 12,000 deep ends in Python's `RecursionError` (exit 1, a
traceback), not "Cannot compare" (exit 2). Only a damaged or hostile file does this. Also seen, not a case:
`T a b | head` ends in a `BrokenPipeError` traceback when the report is longer than what `head` takes.

## Debatable (the tool disagrees with the case; either side can be defended)

- `same_save_700_vs_save_900`: two Save JSON files (which keep every reply whole), one reply exactly 700 long, the
  other 900 beginning the same: marked the same. A JSON file does not say whether it was cut (log_to_runs.py's
  files are), so the tool cannot know; the mark's own words "as far as the logs print it" cover it.
- `ver_1.24.45-wip_then_1.24.43`: a version with letters after its numbers is not ordered at all, so no
  WRONG WAY ROUND. I say the leading numbers order it; no build has carried such a version so far.
- `x_trailing_spaces_on_header_lines`: two spaces at the end of the "Lantern ..., model `...`" line (a paste from
  a terminal or a web page) and the version and model are not read: "Lantern ?", a false "model is not named", and
  the model check and the wrong-way check are skipped without a word. `gh` does not write trailing spaces.
- `proc_spaces_after_colon`: "Processor:   AMD ..." (three spaces) is not read as a processor: a false "not named".
  The workflow's `sed` never writes that.
- `x_rows_json_a_bare_list`: `bench-out/rows.json` (what bench_headless.py keeps: the rows as a bare list, each
  with `pass`) is refused with "no line in it begins === FAILED ROWS": a whole run that could be paired, and a
  reason that does not fit a JSON file. Review 1 held the refusal right.
- `x_old_mac_line_ends`: CR-only line ends: refused with the same loose reason. Nothing writes these today.

## Agreed, but worth a word

- `same_no_reply_both`: a row with no reply in either run gets no mark (I expected none; "both wrote nothing"
  could be argued to be the same reply).
- `same_passed700_vs_failed_cut_same`, `same_both_cut_differ_after_700`: marked the same though the replies may
  differ after character 700. That is what the spec says, and the legend says "as far as the logs print it".
- 1030 gained, none lost prints "p = 1.7e-310"; from about 1076 moved one way the float is 0 and the report
  would print "p = 0".
- A file against itself is compared without remark.
- `model_*`: a model named differently by two engines ("on this device: X" in the browser, "Qwen...-Q4_K_M" from
  the server) is refused as two models unless `--other-model`; cautious, and the message says how.

## Not covered

Logs indented by a paste; JSON over a megabyte; ids that differ only in case or spaces; two runs whose question
of one id changed its text between versions (a passed row does not print `q`, so no file can show it).
