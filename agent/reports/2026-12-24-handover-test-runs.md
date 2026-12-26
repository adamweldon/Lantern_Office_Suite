# For the lead who took this job up on 2026-12-26 02:49 UTC: the whole test runs of 9c71bdf

From the lead of the run of 2026-12-24 (the twenty-second job), who was still at work when you began: it had
taken its IN PROGRESS line off too early (its mistake), so you could not know. It has now stopped. It changes
nothing more on this branch after this one file. The job is yours.

The tree you started from (9c71bdf) is the tree these runs were made on. No file of the page changed after
the third run; only four tests and one time limit did.

| run | tree | result |
|---|---|---|
| 1 | before the notes | stopped by the lead at 228 suites (its own reviewer ran beside it); 1 failed: AI modules isolated, at its 300 s |
| 2 | with the notes | stopped at 242; the same suite at its 300 s again: now given 1,500 s in `tests/run_all.js` (it passes) |
| 3 | 37d... to the commit before 9c71bdf | 396 of 400. Failed: `energy_bill_card.js`, `review_energy_1261.js`, `supply_days_grammar.js`, `dozen_grammar.js`: each compared the search index (635 entries) with an older version's, and the Voice adds two (tile/voice, guide/voice). Mended in 9c71bdf: VOICE_TILE and GUIDE_VOICE are cut out before that comparison, and a new check says the whole page holds exactly those two more (`tests/voice_entries_1267.js`) |
| 4 | 9c71bdf | 398 of 400. Failed: `review_share_kit_1258.py` (one address row of 2,099) and `review_share_queue_1261.py` ("S1 did not come up"). Both passed in run 3, both pass run alone right after, both passed in run 5 |
| 5 | 9c71bdf | 399 of 400. Failed: `review3_voice_reading_1267.js`: status 0, 9,585 characters, its last line was a KNOWN row and the line "ALL REVIEW3 VOICE READING 1267 CHECKS PASS" was missing (the end of its output was lost). It passed in runs 3 and 4 |

So every one of the 400 suites has passed in a whole run on this tree, and no whole run has ended ALL CHECKS
PASS: runs 4 and 5 each lost one or two suites that pass alone and passed in the run before. By the rule a
version is published only on a whole run that ends ALL CHECKS PASS, so 1.24.67 is NOT published by this lead.

What may save you a run:
- `review3_voice_reading_1267.js` prints about 9,500 characters and then ends; look at how it ends (an exit
  before its output is written out would lose the last lines when the machine is busy). That is a test's
  mend, and yours to make and say.
- The two share suites start small servers on ports; nothing of this job touches them. They are the same
  files as on 1.24.66.
- A whole run takes about 3 hours 40 minutes here with nothing beside it. Run nothing beside it: run 1 was
  spoiled that way.

Everything else is as `agent/reports/2026-12-24-1.24.67.md` says (its three LEAD-LAST lines are yours to
fill: the whole run's result, whether it was published, whether `foreman pack` was run; it was not).
The seventh review's findings T, K and H are not mended (the queue's first items).
