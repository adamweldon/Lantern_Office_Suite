# The second review of the Planner of 1.24.73 (order k1 after two mends), 2027-01-02

Verdict, k1: MAY SHIP WITH THIS CUT (finding A). B to E do not stop it in this reviewer's judgement; B is the one to mend first.

The cut, in PLANNER_DATES, two lists of words made longer, so that only readings are turned off:
- in COUNTED, `|bay|bus|shift|` becomes `|bay|bus|shift|session|lesson|period|team|pen|barn|paddock|field|lane|theat(?:re|er)|list|bench|machine|line|cohort|block|form|set|stage|section|unit|zone|station|stall|phase|round|table|`
- in DENY, `|skip|avoid|` becomes `|skip|scrap\w*|forget|avoid|`

Tried in a scratch copy: 22 wrong readings gone, none of the titles here or the 673 of the first review reads otherwise;
tests/planner_events_1273.js still passes (36).

## The inputs
- titles.json, 417 titles: plain 158, numbers 158, odd 101. Written and frozen before the code was read. `right` is this
  reviewer's judgement; "" means that no time is right. Not altered after the run.
- probes.json, 54 titles written AFTER reading the rule, to break it. Their share of wrong ones is not life's.
- moves.json, 480 moves of a whole series by make_moves.py (Python's datetime and calendar): 360 of the same repeat (34 of each of the ten
  kinds, and 2 of each with a last day before the new first day), 80 made another repeat, 40 "Does not repeat". After the
  first run one mistake of its own was mended: it took out days after the last day (rows m36, m69, m169).
- Every move through the real form in jsdom. Every title added as MAKE PLAN adds one, each tenth also by hand in the add
  row: the same time each way. No AI reply was replayed, and no real browser was needed.

## The number that decides
Titles given a WRONG time: plain 0 of 158, numbers 1 of 158 (limit: none). Odd: 0 of 101.
Left unread, the accepted price: plain 56 of 158 (49 are a bare "Dentist 14:30" without "at"), numbers 18 of the 29 that hold a real time.

## Findings
**A. A counted thing, then am or pm after a space, is read as the hour: 1 of the 316, and 20 probes.** "Session 2 pm group"
14:00, "Period 4 pm cover" 16:00, "Pen 4 am feed" 04:00. Room, ward, bay, group and year are in the rule's list; these words
are not. "Session 2 pm" can also mean two o'clock, so the one row is a matter of judgement; by the rule that is no time. The list stays open to other words.
Turning the whole form off (any "word 3 pm" without "at") closes it, but loses "meeting 2 pm" and "Vet 10 a.m.", which
planner_events_1273.js holds as right.

**B. A chosen day after the last day: nothing stands on it, and no word: 6 of the 27 such moves.** (The other 21 are refused in words.)
m170: every 4 weeks until 2031-04-13, the meeting of 13 April moved to the 14th: nothing on the 14th, and the page goes to
the series' first day, 2030-09-29. Also m85 (weekly) and m260 (every 3 months). The series is kept and its last day is shown,
so it can be put right. Mend, in changed(), after "The last day is before the first.":
`if (until && scope === "all" && until < date) return "The last day is before the day chosen.";` (tried: refused, 6 of 6).

**C. A day taken out is back, and no word: 49 of the 283 moved series that had one.** 30 with the same repeat (Monday to
Friday 11, monthly by weekday 11, monthly 3, every 3 months 4, every 6 months 1): the day taken out moves by as many days, and the series
is not there. m200: monthly on the 15th, 15 February taken out, moved 14 days: 28 February is shown. 19 made another repeat:
m347, daily to weekly, 19 April taken out, 19 April shown. Mend: say "Days taken out may be back."

**D. Monday to Friday moved to a Saturday or Sunday from the series' first day: it starts on the Monday and no word: 2** (m55,
m62). From a later day the sentence is said (5 of 5). The page does go to the Monday.

**E. Other probes given a time: 20, of which the cut mends 2.** "Forget the 3pm vet" 15:00, "9am meeting is off" 09:00, "Hymn from 11:20" 11:20. The words
stand beside the time; none was among the 417.

## What held
- The days of 480 moves: as Python's calendar has them, none shown twice, earlier days kept, in all ten kinds.
- "The series now starts on <day>." said in 66 of the 68 made anew; the other 2 are D. "Does not repeat": on the form's Day, 40 of 40.
- A last day before the new first day: refused in words and nothing changed, 21 of 21.
- Taking a day out after the move, then Undo: the same days again, 459 of 459.

## The line for tests/run_all.js
`["(1.24.73, second review of k1) Planner: 417 titles and 480 moves of a whole series, by another hand", "node", ["tests/review2_planner_1273.js"], /ALL SECOND PLANNER REVIEW CHECKS PASS/, 300000],`
It takes about 30 seconds. After the cut, take the mended rows out of known.json.
