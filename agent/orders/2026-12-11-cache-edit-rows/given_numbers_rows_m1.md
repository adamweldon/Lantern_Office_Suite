# tests/given_numbers.js: rows for m1 (AI_SCI_NUMBERS, round 2)

Run: `LANTERN_SRC=<candidate inner> node tests/given_numbers.js` on the m1 candidate: 129 pass, 2 fail.
Both failures are the `**` rows, which round 2 (m1, rule 1: `**` is Markdown bold, never a power) makes untrue.
No other row of the test is changed by round 2: every whole-number e-form in it has a unit after one space
("2e30 kg", "6e24 kg", "2E+30 kg"), and no bare power in it stands beside a times sign ("10^6 cells", "size 10^2").

## Rows that are now untrue (word for word as the test names them) and what they must say

1. `aiSciNumbers("a mass of 6 x 10**24 kg") -> [[10,11,"6e24",6e+24]]` (SPANS, line 54)
   now: `["a mass of 6 x 10**24 kg", []]` (move it to the NOT-read list).
2. `aiQuestionNumbers("a mass of 6 x 10**24 kg") -> ["6e24 kg"]` (QN, line 75)
   now: `["a mass of 6 x 10**24 kg", ["6 x", "10", "24 kg"]]` (as 1.24.54 read it).

The RIGHT row "6 x 10^24 written back as 6*10^24" is a reply, not the reader's text, and still passes.

## Rows to add (each output read from the candidate; the aiQuestionNumbers lists are 1.24.54's, from tests/fixtures/review_sci_numbers_1255.json where it has the text)

To SPANS, not read (`[]`):

    ["Buy **10** 25 kg bags", []], ["**10**2 apples", []],
    ["Room 4E12, 2nd floor", []], ["Seat 12E4 on row 3", []], ["Apt 12E-3.", []], ["Bus route 2E30 runs at 9.", []],
    ["Fuse 2E10 slow-blow", []], ["The answer is in section 2e3.", []],
    ["Earth is 6 times 10^24 kg.", []], ["The mass is 2,5 x 10^3 kg.", []], ["6 x (10^24) kg", []],
    ["Mass 6 x 1e24 kg.", []], ["Mass 6.0 x 10E24 kg.", []],
    ["About 1 000 x 10^3 kg.", []], ["Avogadro is 6.022 140 76 x 10^23.", []]

To SPANS, read (whole mantissa with a unit after one space; the first wave's reading kept):

    ["a speed of 3e8 m/s", [[11, 3, "3e8", 3e8]]], ["a span of 5e3 light-years", [[10, 3, "5e3", 5e3]]]

To QN (as 1.24.54):

    ["Buy **10** 25 kg bags", ["10", "25 kg"]], ["**10**2 apples", ["10", "2 apples"]],
    ["Room 4E12, 2nd floor", ["4 E", "2 nd"]], ["Seat 12E4 on row 3", ["12 E", "3"]], ["Apt 12E-3.", ["12 E-", "3"]],
    ["Bus route 2E30 runs at 9.", ["2 E", "9"]], ["Fuse 2E10 slow-blow", ["2 E"]], ["The answer is in section 2e3.", ["2 e"]],
    ["Earth is 6 times 10^24 kg.", ["6", "10", "24 kg"]], ["The mass is 2,5 x 10^3 kg.", ["2,5 x", "10", "3 kg"]],
    ["6 x (10^24) kg", ["6 x", "10", "24"]], ["Mass 6 x 1e24 kg.", ["6 x", "1 e"]], ["Mass 6.0 x 10E24 kg.", ["6.0 x", "10 E"]],
    ["About 1 000 x 10^3 kg.", ["1", "000 x", "10", "3 kg"]], ["Avogadro is 6.022 140 76 x 10^23.", ["6.022", "140", "76 x", "10", "23"]],
    ["a speed of 3e8 m/s", ["3e8 m/s"]]

## Right before, a miss now (round 2's rules 1, 2 and 5; 47 of the reviewer's right texts)

Rule 5 (whole mantissa, no unit after one space), 42, e.g. "Is 1E6 a million?", "What is 1e3 + 1e4?", "2e30",
"A loan of 1e5 dollars ...", "1e3 and 1e3 and 1e3", "Mass 6e24, radius 6.4e6: ..." (6.4e6 still read),
"1e3-1e4 Hz" (1e4 Hz still read), "2.0e3 and 2e3" (2.0e3 still read). Rule 1 (`**`), 3: "Use 6.02*10**23 ...",
"5*10**3", "5*10**-3". Rule 2 (a bare power after a times sign), 2: "6 x 10^24 x 10^3 g", "10^3 x 10^3"
(the first factor still read). Each reads as 1.24.54 read that part.
