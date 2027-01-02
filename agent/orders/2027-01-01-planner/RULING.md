# Planner and Clock: weighed, and two orders (for 1.24.73)

Sub-lead's ruling, 2027-01-01, on 1.24.72. The weighing, line by line, is `agent/tiles/planner.md`. Two orders, one wave, no shared module
(`orders.json`; checks in `tests/*_1273.js`, `probe-planner.js`, `run_all-lines.txt`).

| order | title | owns | model |
|---|---|---|---|
| k1 | An event has a time, is changed, repeats in more ways, is taken out for one day | PLANNER (9,819 characters, loses its day's part), PLANNER_DATES (new), PLANNER_DAY (new), GUIDE_WORK | opus |
| k2 | Jobs to tick off; a reminder while Lantern is open | PLANNER_JOBS, PLANNER_JOBS_VIEW, PLANNER_BELL (all new) | opus |

They meet in one hook, `Lantern.plannerParts`, and in `time` of `Lantern.plannerDocs.on()`. k1 can stand alone. k2 without k1 breaks nothing and
shows nothing (the Planner does not read the hook): do not publish k2 without k1, its help sections would speak of what is not there.

## What 1.24.72 does (run, or read in the code)

- An event is words on a day. It cannot be changed, has no time, and one day of a repeating one cannot be taken out.
- **A fault:** "rent" every month from the 31st is missing in every month that has no 31st (run: none on 28 February, none on 30 April), though the
  help page says Coming up is "enough to never miss ... a payment". The same for 29 February.
- Nothing can be ticked as done, and nothing reminds. Clock's countdown ends when another tile is opened (its help page says so).

## Decided

- **The 31st:** the last day of a shorter month. It changes where events kept today are shown, and only by adding the missing ones.
- **A time is read from the words,** because the tile has told people to type it there. A rule that reads (design rule 7): "1:10", "John 12:15",
  "at 3:30", "9-11am", "until 5pm" are not read. What was read stands before the event; the words are never changed.
- **What is stored stays readable by 1.24.72:** `repeat` is still one of its five words, the rest stands beside it. (It would show "every 2 weeks" as
  every week, not lose it.)
- **No question box for deleting:** the choice of days stands in the row, and Undo after it.
- **The reminder is off until asked for.** A shared screen in a clinic would show "Amina, clinic 9am" to whoever is there. It says beside the tick
  that nothing rings when Lantern is closed.
- **A job comes again from the day it was done,** not from the day it was due: that is upkeep. What must fall on a fixed day is an event.
- Jobs are kept in `planner.jobs`, the reminder in `planner.bell`, through `Lantern.store`; Backup carries and names both. A restore replaces them as
  it does the events; a Join is owed for all three.

## Out, and why

Calendar files, the door, several countdowns (the next three, in that order); print; end times; colours; several calendars; a week by the hour;
holidays; steps inside a job; one's own columns; jobs shown on the calendar. MAKE PLAN's own reader of dates: not this job's module (below).

## Doors

A time in MAKE PLAN's words reaches the event with no change to the prompt. The rest of k1, and k2's jobs, are by hand only and owe the Planner's
door. A MAKE kind for jobs was left out now: it would move the prompts and the replays for a list nobody has used yet.

## For the lead

1. **`tests/review2_restore_1265.js`, line 10:** its list WANT has "PLANNER" alone, and stops when PLANNER needs PLANNER_DATES. Make it
   `"PLANNER_DATES", "PLANNER", "PLANNER_DAY"`. Tried in a scratch copy: it passes.
2. **AI_PLAN has faults of its own** (the sheet, last part): "Marbles 1" becomes 1 March, "February 29" is refused the year before a leap year, "every 2
   weeks" is refused though the Planner will have it. It is at 10,310 characters: a split first.
3. Move `tests/planner_events_1273.js` and `tests/planner_jobs_1273.js`. The probe's record gets one new key, `planner_1273`. The number of entries in
   the search index does not move; the text of the Planner's help page does.
4. `agent/CAPABILITIES.md`: the table's row and "What was added" are yours to write.

## Asked of Adam (nothing blocks)

To look at, on a phone: the Planner with its jobs under the calendar. Should Jobs stand above the calendar, or be a tile of its own?

## Records

- **On the untouched 1.24.72:** `planner_events_1273.js` 33 of 36 fail and 3 "hold" rows pass; `planner_jobs_1273.js` 24 fail, 1 passes, 2 wait. They fail
  because the thing is not there (no Change button, no `plannerDates`, no such part) or, for the month's end, because the day is wrong. The probe: all six
  parts 'not built'.
- **On a throwaway build of both** (scratch, not kept, not for the workers): 36 of 36, 27 of 27, k2 alone 25 and two 'wait', the probe's six parts as
  written. So the checks can be met within the sizes: PLANNER 9,598, PLANNER_DATES 5,368, PLANNER_DAY 6,685, PLANNER_JOBS 3,778, PLANNER_JOBS_VIEW 7,826,
  PLANNER_BELL 5,857, GUIDE_WORK 6,324 characters.
- With it passed too: `ai_make_docs`, `review_storage_1265`, `restore_core_1265`, `restore_join_1266`, `review_restore_join_1266`, `review_restore_1265`,
  `delete_undo_1265`, `lesson_saved_1268`, `lesson_search`, `search_list_1272`, `review_12456`, `no_block`, `learn_about_1272`, and `review2_restore_1265` with
  the change above. Not run: `npm test`, the browser tests, `ai_isolation`.
- Seen in Chromium at 360 and 1000 pixels: nothing wider than the page; a job's delete button fell alone on a line, so k2's goal says to keep the three
  buttons together. The sound was not heard.
- The days expected by k1's rows of repeats were checked with Python's calendar, apart from Lantern. No row depends on the computer's date: days are named, "today"
  is a stand-in, or comes from the page's own `Lantern.today()`.

## For the reviewer (who has not seen the code)

- **k1, the time:** two hundred event names as people type them, right ones above all (British, American, a phone's typing): is any time read wrongly? One
  read wrongly is worse than ten not read. Doses, ratios, verses, scores, prices, room and phone numbers, times in other languages.
- **k1, the days:** every kind of repeat over ten years against another calendar. Change the whole series from a day late in it; this and later, then Undo;
  a day taken out, then the series moved; two windows open.
- **k2:** a job ticked twice quickly, by two windows, at midnight. The bell over Present in Slides, a lesson, Talk; two events at one time; the clock put back.
  Is there any sentence from which a person would trust it to ring when Lantern is closed?
