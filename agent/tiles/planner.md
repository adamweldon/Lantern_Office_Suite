# Planner and Clock: the sheet

Weighed against a calendar with reminders (Outlook, Google Calendar), a task board (Microsoft Planner, Trello) and, for Clock, the clock of Windows and of a phone. Written 2027-01-01 from the code of 1.24.72 (modules PLANNER, TIMER, AI_PLAN, GUIDE_WORK), and brought up to date when 1.24.73 was built. Nothing is taken from a product: no text, icon or picture; a feature is an idea and only the idea is weighed.

**Where the products' claims come from.** Help pages opened on 2027-01-01 through a tool that answers questions about a page (some from a stored copy of the last two months), not read word for word:

- **G1** Google Calendar Help, "Create a recurring event"; **G2** "Delete an event"; **G3** "Print your calendar"; **G4** "Import events to Google Calendar"; **G5** "Export events from your Google Calendar"; **G6** "Manage repeating tasks in Google Tasks & Google Calendar"; **G7** Google Workspace Learning Center, "Manage events"
- **O1** Outlook, "Change an appointment, meeting, or event in Outlook"; **O2** "Add or delete notifications or reminders in Outlook"; **O3** "Create or schedule an appointment"; **O4** "Change how you view your Outlook calendar"
- **P1** Microsoft Planner, "Manage your tasks in Microsoft Planner"; **T1** Trello, "Add and customize cards and lists"
- **W1** Windows, "How to use alarms and timers in the Clock app in Windows"

Where a line says "from memory, not read", no page was opened for it (Apple's page on timers opened without its text). Lantern's column is from the code, and what was run is said.

**What is stored.** `planner.events` ({start day: [{id, text, repeat}]}); `timer.mins`. Since 1.24.73 an event may also hold `time`, `every`, `only`, `nth`, `until` and `skip`, and there are `planner.jobs` and `planner.bell`. Backup carries the events, the jobs and the minutes; a restore replaces the Planner's events, it does not join them. Whether the reminder is on is never brought by a restore.

Status: has it / partly / does not / cannot (in a page). "**k1**", "**k2**": **built in 1.24.73** (`agent/orders/2027-01-01-planner/`; the reviews `tests/fixtures/review_1273_planner/` and `review2_1273_planner/`). The third column says what 1.24.72 had, then what k1 or k2 added. Nobody has looked at it on a phone yet.

## Events

| Feature | Products | Lantern: 1.24.72, and what 1.24.73 added | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| An event on a day | both calendars | has it | MAKE PLAN | O3 |
| A start time, the day in the order of its times | both | does not: the time is typed in the words and not read. **k1**: a Time box, and the time read from the words where it is sure. Less is read than was planned: in the second review 1 of 316 titles had a wrong time (then cut) and 56 of 158 plain ones a right time left unread ("Dentist 14:30" without "at", "Bus 22 at 9am") | **k1**: a time in MAKE PLAN's words ("Clinic at 9am") is read the same way | O3 |
| An end time, how long it lasts | both | does not; written in the words ("9am-4pm"). Left | in the words | O3 |
| An event changed or moved to another day | both | does not: delete and type again. **k1** | by hand only (door owed) | O1 |
| Repeats every day, week, month, year | both | has it | MAKE PLAN's third part | G1, O3 |
| Repeats every 2 weeks, 3 months, on week days, on the second Tuesday | both | does not. **k1**: ten kinds | MAKE PLAN refuses them and asks for dated lines (owed: AI_PLAN) | O3 ("further frequency options"); the exact kinds from memory, not read |
| A month without the 31st | both | wrong for rent: an event of the 31st is missing in five months of the year, and 29 February in three years of four (run). **k1**: the last day of the month | the same | what the products do: from memory, not read |
| A last day for what repeats | both | does not. **k1** | by hand only (door owed) | G1 |
| One day of a series changed or taken out; this and later; all | both | does not: only the whole series, deleted. **k1**; after some moves of a whole series a day taken out is back, without a word (49 of 283) | by hand only (door owed) | O1, G1, G2 |
| A deleted event brought back | Google: 30 days in a bin | does not. **k1**: Undo until something else is done there; a Change has no Undo | by hand only | G2, G7 |
| Notes, a place, a file with an event | both | partly: in the words | in the words | O3 (place); notes from memory, not read |
| Something that lasts days (school holidays) | both | **k1**: every day with a last day, as one series | MAKE PLAN, every day (no last day) | from memory, not read |
| Colours or kinds | both | does not. Left | none | O4 names colour categories |
| Several calendars, shown or hidden | both | does not: one. Left | none | G3 |
| Found by its words | both | does not: neither the tile nor Search looks in events. Left | none | G7 |
| Typed as a sentence ("clinic Tuesday 9am") | Outlook reads words for dates in the date box | partly: in Chat | MAKE PLAN reads today, tomorrow, in 3 weeks, next Monday | O3 |

## Seeing it

| Feature | Products | Lantern: 1.24.72, and what 1.24.73 added | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| A month | both | has it: a dot on a day that has something | none (no LOOK) | O4, G3 |
| A week or a day by the hour | both | partly: the day's list, and Coming up (7 days). Left | none | O4, G3 |
| A list of what is ahead | Google (Schedule) | partly: 7 days | none | G3 |
| On paper | both | does not. Left; among the next | none | G3 |
| The week beginning on another day | Outlook | does not: Monday. Left | none | O4 |
| Week numbers, holidays | Outlook | does not. Left: a country's holidays need a source each | none | O4 |
| Another time zone | both | does not; one place is the usual case | none | O4 |

## Reminders

| Feature | Products | Lantern: 1.24.72, and what 1.24.73 added | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| A reminder before an event | both | does not. **k2**: a bar over any tile, and a sound where the browser allows one, **while Lantern is open and the device awake**; off until asked for | an event MAKE PLAN made with a time in its words rings too | O2, O3 |
| A reminder when the program is closed | phones; Windows' clock when closed or locked, if the device is awake | **cannot**: a page that is closed does not run, and a page opened as a file has no helper that does. Nearest: Coming up when it is opened; **k2** says so beside the tick and tells the person to set a phone's alarm too; a calendar file for the phone's own calendar (next) | not reachable | W1 |
| Put off, answered | both | does not. **k2**: Again in 10 minutes, OK | not needed | O2, W1 |
| What was missed while away | Outlook can show or clear it | does not. **k2**: up to an hour late, with how late | not needed | O2 |

## Jobs (a task board)

| Feature | Products | Lantern: 1.24.72, and what 1.24.73 added | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| A job ticked when done | all | does not: a calendar cannot say what was done. **k2** | owed: a MAKE kind or the Planner's door | P1, T1, G6 |
| A due day; what is late stands out | all | does not. **k2**: soonest first, "4 days late" | owed | P1, T1 (lateness from memory, not read) |
| Who does it; one person's jobs | Planner | does not. **k2**: a name typed, no account; a choice of whose | owed | P1 |
| Columns | both boards | does not. **k2**: To do, Started, Done; no columns of one's own | owed | P1, T1 |
| A job that comes again | Google Tasks | does not. **k2**: counted **from the day it was done**, as upkeep is, and the line says when it was last done. Google Tasks' next stands on its scheduled date | owed | G6 |
| Steps inside a job | Trello | does not. Left | none | T1 |
| Labels, a priority | both boards | does not. Left: the order is the due day | none | P1, T1 |
| Pictures, files, comments on a job | Trello | does not. Left | none | T1 |
| Charts of the work | Planner | partly: the counts in the head (**k2**) | none | P1 |
| Dragged from column to column | both boards | does not; **k2** has buttons, which a keyboard and a small phone can use | none | P1 |
| Jobs on the calendar | Planner | does not, nor after k2. Left | none | P1 |

## Getting it in and out

| Feature | Products | Lantern: 1.24.72, and what 1.24.73 added | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Calendar files (.ics) out and in | both | does not. Left; first of the next | none | G4, G5 |
| Shared with others, invitations | both | cannot: no server and no accounts. Nearest: one shared device, Backup's file | not reachable | G7 |
| Kept with no internet and no account | partly: both are made for an account | has it | not needed | from memory, not read |

## Clock

| Feature | Products | Lantern: 1.24.72, and what 1.24.73 added | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| The time and the day, large | all | has it: 24 hours | | from memory, not read |
| Stopwatch with laps | all | has it; whole seconds only; gone when the tile is left | by hand only | from memory, not read |
| Countdown with a sound | all | has it: one; **gone when another tile is opened**, and its help page says so | by hand only | W1 |
| Several countdowns, each with a name | Windows | does not. Left; among the next | none | W1 |
| Alarms | all | does not. **k2**'s reminder is the nearest: an event with a time, while Lantern is open | through MAKE PLAN | W1 |
| The time in other places | Windows | does not in Clock. Left | none | from memory, not read |

## Chosen for 1.24.73: two orders, both built

1. **k1, an event one can use:** a time, Change, repeats in more ways with a last day, one day of a series changed or taken out, Undo; and the 31st no longer missing. Anyone who has used a calendar misses a time and Change on the first day. Easier than the products: the time may simply be typed in the words, as Lantern's own example has always said.
2. **k2, jobs to tick, and a reminder while Lantern is open.** A calendar says what should happen and never whether it did. On a shared device that is switched on once a day, a list with "4 days late" helps more than a bell. Easier: no account, no project to set up; upkeep counted from the day it was done.

What the build settled that the plan had not:

- **A wrong time is worse than none.** The reading of a time was found wrong in new wordings by each review, and each time it was cut to read less. What is not read is chosen in the Time box; with no time there is no reminder.
- **A whole series moved** keeps its first day, shifted, where that lands on the day chosen. Where it would not (the second Thursday moved to a Friday), the series is made anew from the day chosen, and the tile says from when.
- **The reminder is turned on only by a tap on this device,** never by a Backup.
- Held: 0 of 701 series wrong against Python's calendar; what 1.24.72 kept is all there, and 1.24.72 still opens what 1.24.73 keeps (it shows every 2 weeks as every week).

- **The help for events and jobs stands in the tile,** under "How events and jobs work". Its "?" page is still 1.24.72's, for new words there move what the search hands the AI; one sentence of it is no longer so (that deleting a repeating event "removes the whole series"). Rewriting it is owed first.

Left by the reviews: a day taken out that comes back; Monday to Friday moved to a weekend from its first day starts on the Monday without a word; the last day is not moved with its series. Not tried: a phone, Firefox, Safari, a screen reader, a tab really hidden; nobody has heard the sound. Asked of Adam (`agent/QUESTIONS.md`, 0y): where Jobs should stand, and whether an unsure time should be asked about.

## Left, and the three to build next

1. **A calendar file (.ics) out and in.** The one honest way to be rung when Lantern is closed: the phone's own calendar. A file format of its own, with repeats to read, so an order of its own and a reviewer.
2. **The Planner's door:** LOOK at a day, a week, the jobs; PLANNER EDIT lines to add, move, tick. With it AI_PLAN reads "every 2 weeks", "until" and a time apart from the words. Asked for since 2026-11-30 (`agent/QUESTIONS.md`, 1j). Everything k1 and k2 add by hand owes this door but the time in an event's words. `Lantern.plannerDocs` and `Lantern.plannerJobs` are made for it.
3. **Clock: named countdowns that go on in other tiles,** with the bar k2 makes. Today a 40-minute exam is lost by opening Writer.

Then: a month, a week and the jobs on paper; finding an event; a Join of the Planner's events when a backup is restored (in the queue already).

## What the cases of 1.25.0 showed (`agent/drafts/lantern-1.25.0/foreman.visual/dates.js`)

35 cases another AI wrote, for MAKE PLAN's reader of dates (AI_PLAN), run on 1.24.72. 19 pass, 16 do not. The expected days that follow are calendar facts, looked at apart from Lantern:

- **Faults:** "February 29" asked in December 2027 is refused, when 2028 has one; "in one year" from 29 February gives 1 March where "in one month" keeps to the month's end; "in seven days" is not read (words stop at six); "Marbles 1", "Februaty 4" and "Juniper 7" are read as dates, the first as 1 March; a number of days too large gives "NaN-NaN-NaN" as a date.
- **Not worth an order:** the year 9999, 10000 years, the year 0. Three of the 16 only repeat the faults above inside a plan or a question.

AI_PLAN was not changed in 1.24.73, and at 10,310 characters it has to be split first. These go with the door.
