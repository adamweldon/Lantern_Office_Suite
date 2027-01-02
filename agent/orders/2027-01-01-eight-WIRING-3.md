## Third wiring pass (records only; records.patch rewritten; no module touched)

- `tests/run_all.js`: eight replay lines as the FINDINGS.md files give them (amount 2, planner review 2 [node and browser] and second review 1,
  photo 1, keys 1, figures 1). Browser replays of earlier reviews are in run_all.js, so these are too.
- `fixtures/review_1273_amount/inputs.json`: 20 rows made checks (17 finding A, 3 finding C). Still known: A 1, B 4, C 4, D 54, E 29, F 23, G 56.
- `fixtures/review_1273_planner/times.json`: 62 mended titles made checks (finding and the old wrong `got` taken off);
  18 titles marked R (ruled unread, a wrong time is worse than none). E 9 stay known.
- `review_planner_1273.js`: R rows are listed, never counted as passing a time, and fail if another time is read; C and D rows are checks.
- `browser/review_planner_1273.py`: A and H rows are checks (43 rows, 0 known).
- `browser/review_photo_1273.py`, `review_1273_photo/saved.json`, `files.json`: 13 known rows made checks.
- `browser/review_keys_1273.py`: A and E taken out of KNOWN (4 rows now checks). B, C, D, F, G stay (D is not in the replay).
- Already in the patch and unchanged by the mends: ai_isolation.js (253), foreman_probe.json, Chat replay old_1.24.73.json, search and find marks.
- The second Planner review's files are already in the repository; its replay passes on the merged page (known A 21, B 6, C 49, D 2, E 20).
  Its cut A is not in the merged page; if it is cut later, take the rows that say "mended" out of known.json.
- review_keys_1273.py: one scene ("Writer, a page", 37 keys, a changed-text flag at End) failed once with other suites running;
  it passed 3 times alone and the whole file then passed (533). Read as load, not proven.
- Still printed as mended and left: review2_1272 (B 34, C 51, E 17; it prints no "make this row a check").
