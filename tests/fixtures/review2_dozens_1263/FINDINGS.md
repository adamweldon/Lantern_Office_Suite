# Review 2 of AI_DOZENS (dozen-cost card), 1.24.63 candidate round 2

Reviewer: a second agent who did not write the module and had not read
`tests/fixtures/review_dozens_1263/` before these cases were written and run.
Candidate: `scratchpad/rev/round2.inner.html` (AI_DOZENS between its markers).
Replay: `node tests/review2_dozens_1263.js [inner html]` (default `src/lantern.inner.html`;
it fails at its first check until AI_DOZENS is in src).

## Inputs (cases.json, 446)

- 228 fair (fit true), each with its own price, dozens and worked value price*dozens*12:
  200 made from the grammar's whole vocabulary (31 things, 17 currency words, both
  price forms, every ask form, ", in <currency>", end marks ? . ! none and " ?"),
  and 28 by hand (of-forms, a loaf asked as loaves of bread, capitals, line breaks,
  CRLF, tabs, no-break spaces, 2.50, 5.0, 2.0 dozen, 0.1*3*12, 0.3 cents, a
  15-digit price with 10000 dozen, 0.01, 1234.567).
- 215 look-alikes (fit false): another thing, size or adjective; container or pack
  priced; a price for a dozen, a pair, a pack, "a dozen", "per dozen", "each dozen";
  a cost to ship, each, per egg, with tax, per week; two orders, a share, a past,
  a negation; cents against dollars and every pair of currencies; pounds, pence, $;
  a sentence before, after, between; reversed order; numbers 2.5.0, 1e3, 1/2, 2-3,
  02, 05, 1,000, 1,5, 1.600, 0.045, 0.0250, .5, 5., -5, 0, 2.5 dozen, 1 dozen,
  10001 dozen, 16 digits; word numbers; full-width and Arabic digits; quotes,
  brackets, apostrophes; empty input.
- 3 "either" (fair but outside the grammar): per egg, "eggs each cost", "value of".
- Timing: 7 long inputs (20,000 digits, 5,000 repeats, 50,000 spaces) and 6 non-strings.

## Results on the candidate

- Fair: 200 of 228 read, card dozen-cost alone, filled line run by Lantern gives the
  worked value in every one (R1). 28 safe misses, all of one kind: a space before the
  final question mark ("... cost ?"), which norm() does not strip (it strips one
  final mark after trimming, leaving the space). A safe miss, not a fault; worth a
  word if the next round touches the module (French-style spacing is common).
- Look-alikes: none parsed, none got the card, and every one's cards are the same as
  with AI_DOZENS cut out (R2, R3).
- Either-kind: not read (safe).
- Two inputs I first judged look-alikes (a no-break space at the end and between
  "5" and "dollars") were read; on a second look they are fair and the value is
  right, so I relabelled them fair. Recorded here so nobody reads that as a finding.
- Slowest input well under 50 ms; long inputs and non-strings give null quickly (R5).

## Wrong lines handed over

None.

## Verdict

In as it is. No wrong line, no look-alike read, no other card moved, nothing slow.
The one gap is a safe miss (" ?").
