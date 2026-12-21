# Review of the five calculation cards of 1.24.64 (2026-12-20)

Reviewer: an agent that did not write the changes. Inputs and expected values are mine, worked in Python
(`gen.py`), apart from Lantern. `tests/review_cards_1264.js` replays them on the current source (about 20 s);
with `--old` it also runs 1.24.63 (4cacfe6) and writes `oldnew_<card>.json`. Run on source 05bc017.

| card | inputs | wrong now | changed, right | changed, wrong | notes |
|---|---|---|---|---|---|
| SKY day length | 12,905 | 0 | 506 | 0 | 0 |
| EARTH map scale | 786 | 0 | 584 (+2 both right, +5 note) | 0 | 5 |
| EARTH coordinates | 358 | 0 | 6 | 0 | 0 |
| COMMUNITY quorum | 11,418 | 0 | 4,312 | 0 | 3 |
| MIND test result | 543 | 0 | 23 | 0 | 133 |
| ENGINEERING resistors | 320 | 0 | 29 (+1 both right) | 0 | 7 |

No fault was found: the replay has no fault rows, and it ends ALL REVIEW CARDS 1264 CHECKS PASS.

## What was checked
- SKY: 23 latitudes from -89 to 89, plus 90, -90 and ±0.5, on every day of 2026, and the bands 64 to 70 N and S
  in steps of 0.25 through June and December. No minute of 60, no hour of 24, no sunrise after sunset, and the
  polar wording right. Every one of the 506 changed cases was an old ":60". No clock moved by a minute or more.
  No "24:00" came up in the sweep: to get one, the day has to be over 23.983 h without being polar.
- EARTH scale: 32 scales from 1:1 to 1:100,000,000, times 24 map lengths from 0.01 to 1000 cm, plus boundaries
  and bad input. Every shown distance and every "1 cm on this map" line is within 0.5%, in the fitting unit,
  with no more than 4 significant digits.
- EARTH coordinates: 300 random pairs, 40 antipodes (many within 10 degrees of a pole), the same point, the
  date line, longitudes of 200, 540 and -190, both poles, and latitudes of 90.0001, 100 and -90.5 (all refused).
  The expected values come from a haversine with R = 6371, checked against a second method (the angle between
  unit vectors).
- COMMUNITY: every member count from 0 to 30 with every quorum, every vote rule and every present count from
  empty to n+2. Every count from 31 to 500 with all three quorums, plus the present counts around the quorum and
  around n. Checked with integer arithmetic.
- MIND: 11 prevalences × 7 sensitivities × 7 false-alarm rates, each including 0 and its maximum, worked with
  exact fractions. The headline and every count in the picture match.
- RESISTORS: 260 random E12 lists with mixed separators, plus 20 forms of plain number, two lists of 500 and 1000
  entries, and 29 entries that must be refused (each one named exactly).

## Notes (not counted as faults)
1. MIND, the director's question: a very small chance is shown as "0% chance" while some positive results are
   real (14 cases, e.g. 0.5 in 1000, 1%, 9%). In 22 cases the picture says "of the 0 positive results, only 0
   are real" under a headline percentage (e.g. 0 in 1000 and 0.001%; or 5, 1%, 0.001% giving 83.4%). These
   are counts rounded to 0.1.
2. MIND wording: with no false alarms the card says "of the N positive results, only N are real", where every
   one of them is real (94 cases). "only" is wrong there. This is unchanged from 1.24.63.
3. RESISTORS: "1,500", "1 500" and "4,7" are worked silently as two resistors (501 Ω; 11 Ω). This is the same
   kind of silent misreading the change set out to stop, but each of these inputs can honestly be read both
   ways, so it is listed here and not counted as a fault. "1,000" is refused with `Cannot read "000"`. That
   names a piece the person never thought of as an entry, but the message ("split by commas") leads them to
   write 1000. It does not lead them to a wrong figure.
4. RESISTORS: a line break, set into the box, is removed by the box itself (HTML), so "470\n6800" is read as
   4706800 (as in 1.24.63). Chrome turns a pasted line break into a space, so a person pasting a list is
   probably safe. "1e308, 1e308" gives "Series: — Ω". "1e-320" gives "Parallel: 0 Ω".
5. EARTH: a distance just under a unit's top is shown as "100 cm" or "1000 m". The value is right, but "1 m"
   or "1 km" would read more naturally.
6. COMMUNITY (unchanged): "7.5" members is read as 7 without a word, "1e2" members as 1, and a present count of
   "-2" is printed as "-2 present — no quorum". The "half" quorum is held at floor(n/2)+1 (2 of 2, 6 of 10),
   awaiting the director.
7. EARTH miles use 0.621 (0.06% under 1/1.609344). This is within the 0.1% checked.
