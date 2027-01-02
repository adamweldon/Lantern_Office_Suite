# The review of the Planner of 1.24.73 (orders k1 and k2), 2027-01-01

Verdicts
1. k1 (PLANNER, PLANNER_DATES, PLANNER_DAY, GUIDE_WORK): MAY SHIP WITH THIS CUT: A, B, C and D below, each one line.
2. k2 (PLANNER_JOBS, PLANNER_JOBS_VIEW, PLANNER_BELL): MAY SHIP. H and J are small and can follow.

On the merged candidate, against 1.24.72's page, in node and in Chromium 360, 320 and 1,000 to 1,280 pixels wide. The cuts
of A to D were tried in scratch copies: A 18 of 18 mended, B 14 of 14, C and D all, and no right title lost its time.
Replay: `node tests/review_planner_1273.js [root]`, `python3 tests/browser/review_planner_1273.py [root]`.

## The inputs
- times.json, 673 titles. should 171 (one right time), none 295 (no time), hostile 207 (no time, or the one meant). Set 1 (528)
  was written before the rule was read; set 2 (145), after reading it, to break it, so its share of wrong ones is not life's.
  What is right is this reviewer's judgement. `got` is what the candidate read.
- dates.json, 701 series, worked with Python's datetime and calendar. edits.json, 23 changes of words in the form.
- kept_1272.json: 48 MAKE PLAN replies (45 from tests/fixtures, 3 new) and a store of events, with the days 1.24.72 showed.

## Findings

**A. The words get another time and the old one stays: 18 of 18.** In Change, the Time box follows the words only where the
new words can be read. Where they cannot, the old time is saved as if it had been chosen, stands in front, and is what the
reminder rings for. 1.24.72 showed no time, so this is worse than before.
- "Clinic 9am" changed to "Clinic at 3:30": `09:00 Clinic at 3:30`
- to "Clinic 10:30": `09:00 Clinic 10:30`
- to "Clinic moved to 10am": `09:00 Clinic moved to 10am`
How bad: a wrong time on a clinic visit, made by an ordinary act. Cut, in PLANNER_DAY's form:
`if (read !== null && time.value === read && t)` becomes `if (read !== null && time.value === read)`.

**B. Hour and minutes with a space are read as the minutes: 14 of 14** (one of them, "10 12 pm", may mean either).
- "Clinic 9 05am": 05:00. "Clinic at 9 10 am": 10:00. "Scan 2 10 pm": 22:00.
How bad: wrong by hours; typed seldom, but on a phone it happens. Cut, in readTime before the MOVED line:
`if (a[4] && !a[2] && a[1].length === 2 && /(?:^|\D)(?:1[0-2]|0?\d)[\s:;.]+$/.test(pre)) return "";`

**B2. Another hour stands there with no am or pm: 12.** "Clinic at 9, bus 8am": 08:00. "Bus 8am, clinic at 9.30": 08:00.
"Clinic between nine and 11am": 11:00. How bad: the time shown is in the words, but may be the bus's. A line that returns ""
where a bare `at N` ends the words or stands before a comma mends 4. Not needed to ship.

**C. A whole series moved by a day is not on the day chosen.** The worker's report is confirmed, and it is not only the
nth weekday. Every start day of 2027, Change on its second date, moved one day on: monthly by weekday 88 of 365, by date 12,
every 3 months 7, every 6 months 11. On its second to fourth dates: by weekday 271 of 1,095 a day on, 272 a day back.
By date and moved a week: 108 of 730. Weekly, every 2 or 4 weeks: 0.
- second Thursday from 2027-01-14, 11 February moved to Friday 12 February: now the third Friday. Nothing on the 12th, an
  event on the 19th, and the page goes to 15 January with no word said.
- 31st from 2026-01-31, 28 February moved to the 27th: still on the 28th.
- every 3 months from 2026-12-02, 2 September moved to 30 August: on the 29th.
A person expects it on the day put in the box, and the same place in the month from there. Cause: the start moves by as many days.
"This and later days" is right: 0 of 330. Cut, in changed() before setTime:
`if (scope === "all" && code === cycleOf(ev) && move && code !== "weekdays" && !occurs(n, to, date)) return "Choose This and later days to move it there.";`

**D. The whole series made to happen once goes to its first day, not to the Day in the form: every one (330 of 330).**
Weekly from 14 January, Change on 11 March, "The whole series", "Does not repeat": Day says 11 March, the event is kept on 14
January, and the page goes there. Three more: daily from 2026-01-31 on 10 February, Monday to Friday from 2029-03-20 on 3 April,
weekly from 2028-12-08 on 16 March. Cut: `scope === "all" ? add(start, move)` becomes `scope === "all" && code !== "none" ? add(start, move)`.
(Made another repeat, 179 of 299 are not on the day chosen: the series starts from its first day. Left.)

**E. A right time is not read: 15 of 171.** "Room 7, 9am", "Clinic ward 4, 9am", "Clinic [9am]". No time is shown: harmless.

**F. A time that is said not to be: 16.** "No clinic at 9am", "Clinic will not open at 9am", "Leave well before the clinic at
9am": 09:00. The words stand beside it. Not needed to ship.

**G. Not a time: 14, 4 of them of the 295 plain ones.** "9 am I late" 09:00, "SKU 10PM-44" 22:00, "10:10 fertiliser on the
beans" 10:10. Rare.

**H. Half a due date typed in Jobs is dropped and not said.** "Filter", with only the month in Due: `Added: “Filter”.`, no due
day. By the code Change does the same (not run). The Planner's own boxes say "Choose a day.". Cut: the same `validity.badInput` test in go() and save().

**I. A series with a last day, moved on as a whole, loses its last time: 1,095 of 1,095 where the last day is its last date.**
The Last day box stands in the form and shows it. As ordered; a word in the help would do.

**J. A Backup made with the reminder on turns it on where it is restored.** "Planner reminders" is a line of its own there and
can be left out. On a shared screen that is the one way it comes on without its own tick.

Small, no letter: an entry of the day's list that is a number or a text is shown as an empty row and "Today — undefined" (null is
passed over as ordered); Enter in the Time box adds nothing; Cancel stands alone on a line in a job's form at 360 pixels; there is no
Undo of a Change (not ordered).

## What held
- Days: 0 of 701 series wrong in 11 time zones; 0 of 23,044 "due again" days in 3; 648 months of the calendar drawn in 6;
  Coming up on 5 nights of a clock change. Nothing depends on the computer's year.
- 330 series: words changed with each scope, the same days; one day, or this and later, moved; each way of taking out, and Undo: 0 wrong.
- 1.24.72's events: nothing lost, nothing twice, not rewritten; more only at the end of short months, as ordered. New events in
  1.24.72: nothing lost in the store, and a Backup goes both ways unchanged, jobs and reminders too. There, as must be, Monday to
  Friday shows each day, every 2 weeks each week, and a last day or a day taken out is not kept to.
- MAKE PLAN: 48 of 48 the same plans and the same days.
- Jobs: done late, twice, in two windows, after midnight, the clock put back, 400 jobs; each Undo tried.
- Reminder: off and nothing written until ticked; one timer while on, none while off; the minutes right over midnight and on
  clock-change days; over the full-screen show, where OK does not turn the slide; answered in one window, gone in the other; markup stays text.
- Adding, taking out and Undo with the keyboard alone; nothing past the edge at 360 or 320 pixels; no error with any one of the
  six modules cut out; the help word for word as ordered; readTime under 10 ms on 19,000 characters.

Not tried: a tab really hidden (headless Chromium does not hide one; browsers slow its timer, and the bar cannot be seen there),
a loudspeaker, a screen reader, Firefox, Safari, a phone.

## Lines for tests/run_all.js
```js
  ["(1.24.73, review of orders k1 and k2) The Planner's days against Python on 701 series in five time zones, 673 titles and the time read, Change, take out and Undo of a series, 1.24.72's events; the known-wrong rows counted by finding", "node", ["tests/review_planner_1273.js"], /ALL REVIEW PLANNER 1273 CHECKS PASS/, 900000],
  ["(1.24.73, review of orders k1 and k2) The Planner in Chromium: real keys, jobs, the reminder over a full-screen show, 360 pixels, 48 MAKE PLAN replies held against 1.24.72; the known-wrong rows counted by finding", "python3", ["tests/browser/review_planner_1273.py"], /ALL REVIEW PLANNER KEYS 1273 CHECKS PASS/, 900000],
```
