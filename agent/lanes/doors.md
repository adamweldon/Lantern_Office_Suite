# Lane: doors

The AI's way into what a person has open in a tile (`agent/DOORS.md` has the
audit of all 48 tiles and what a door keeps; `CLAUDE.md`, "Doors").

How a session of this lane begins and ends: `agent/LANES.md`, "A lane
session". The first line under this heading that starts `IN PROGRESS since`
is the claim.

IN PROGRESS since 2026-12-03 03:17 UTC

## Next

1. **A reply that ends on a LOOK line** (new, from the second runs). Asked
   which page has the wiring diagram, with the page already said, the 2B
   and the 0.8B (library) wrote `LOOK: find diagram` and `LOOK: find
   wiring`. Tried in the session with a stand-in: Chat looks, sends "The
   word wiring is on page 9", is sent the LOOK line again, says "That is
   already above" twice, and then shows the person `LOOK: find wiring` as
   the answer. Lantern knows what it found. So: when the last reply is
   still a LOOK line, the person is shown what Lantern found, said as
   Lantern's (design rule 2), and never the line. Where Chat's loop ends is
   not a door module: a hook, and "Outside my modules". Then the same for
   a change question that ends on LOOK.
   Also from those rows, each seen once and so not acted on: a block whose
   first line is empty and whose name stands under it in < > (the 2B:
   `MAKE SHEET EDIT:` / `<change price of Rice from 0.8 to 0.95>` / `C3
   0.95`); a LOOK line under a block's lines with no END before it; "Move
   page 12 to page 1" as the block's name and then `number pages` (the
   pages numbered and not moved, as review 7 left it); the 4B's "keep pages
   1 3 4" then "rotate pages 2 right", twice.
2. **Lantern writes the block's first line itself** (Adam, 2026-12-01, of
   the 2B's commonest slip, the right lines and END with no `MAKE ... EDIT:`
   over them: "Could Lantern just provide a first line for the 2B model if
   that is the cause of it's slip in such a way as the correct answer
   becomes the least action path for token generation?"). Yes, where
   Lantern is sure: it already decides that a question asks for a change to
   the thing that is open, and which thing. Then the model's reply can
   begin after a first line Lantern has written (`MAKE SHEET EDIT:`), so
   the model writes only the lines and END, fewer tokens and no first line
   to forget. To find out first, in this order:
   - whether the kit's server lets a reply be begun for the model (a
     started assistant turn through the chat endpoint, or the plain
     completion endpoint with the model's own template), and what a
     thinking model does with it. Read the engine's own documentation; do
     not write this from memory;
   - where Lantern is not sure (a question about the thing, which wants an
     answer or LOOK and no block; a question that is not the door's), no
     line is begun: a begun block forces a change where none was asked
     (design rule 7). Count, on the stored door rows, how often Lantern's
     reading of "a change is asked" was right;
   - if a reply cannot be begun: the cheaper half, which needs no engine.
     A reply to a change question that holds only the door's own lines and
     END is read as the block, and the plan says where it was read from.
     Which lines of a reply are the block has to be decided (the 2B also
     wrote two ways to do one change, one under the other);
   - either way a reviewer who did not write it, with right replies above
     all, then the bench: the 2B's 9 of 26 and the 0.8B's 6 of 26 first
     replies are the rows to move, and the 4B's must not get worse.
3. **Left open by reviews 6 and 7** (each in the two `_keep.js` files with
   its reason, each as on 1.24.44):
   - (reviews 8 and 9, each in `tests/review8_doors_1285.js` with its
     reason) a first row of the cells to sort that holds the characters
     written for the column ("by A3" over a bin called A3) is taken for a
     heading, as on 1.24.45; "sort A1:D4 by D" over headings 2024 to 2026
     sorts them in and says nothing (the cell form "by D1" now says it);
     a handed line takes in a last row that is a mode, a pass mark or last
     term's figures when the model's own rows did;
   - a clip written as listed whose name begins with a number, has a little
     word or brackets in it, or is written without its ending ("mute 2 2024
     trip.mp4", "move 3 market to 1"); the list's line copied with its times
     ("mute 1 street.mp4 0 to 8");
   - a page list that passes over what follows it: "delete page 3 and number
     pages" and "stamp Paid on all pages; number pages" drop the numbering
     unsaid (the page reader's);
   - the guide's own `<words>` inside quotes is stamped or shown as a title;
   - "set Z0 5" is accepted (row 0); "dissolve clip 2 into 3" is a dissolve
     of 3 seconds;
   - the model's own value in marks with no number in it ("rotate pages <2>
     <right>", "mute <street>") still goes back;
   - "Delete 3 pages" goes back with a reason that is not true ("a page
     number in this line is not one of them").
4. **Lost to being sure** (reviews 6 and 7 wanted more, and the surer rule
   gives less): a handed sort line on a sheet with a title row, a second
   table, or a total after a gap; the empty-cells sentence in a table of
   two columns; a first line that names a clip by a word ("Remove garden
   clip") or is a sentence ("Cut the first 3 seconds off the video"); a
   question's word found only without its plural s; (reviews 8 and 9) the
   empty-cells sentence for a heading in the plural ("the costs"), for a
   heading that is a little word (In, Out, To), for one word of a two-word
   heading, and for a question that means those cells without naming them
   ("multiply qty by price for each row"); a handed sort line on a table
   with a gap in a column of numbers. Take one up only with rows that show
   a model needs it.
5. **The reader tried again, aimed at what the small models wrote** (was
   item 2): the mends after review 5 and the mends after review 7 have each
   been tried by nobody else. The lines that go back today are in
   `agent/QUEUE.md` ("Lines a model may well write that go back today") and
   in item 3 here: mend the ones the rows show.
6. **Writer's door:** look (headings, a section's words) and change (replace
   a paragraph, add a section, a heading's level), the paragraph named by
   Lantern. Tried by a reviewer, then in the real tile in Chromium, then
   again after the mends. Its bench questions in a data module of its own.
7. Planner and Flashcards: small things changed a line at a time.
8. Ledger: questions about one's own money answered as exact sums over the
   entries; a change is money, so Apply always.
9. Slides, then Draw (a drawing's parts by name).
10. Photo: crop, turn, resize, brightness by a line.
11. Code Lab: the program and its last error shown with the question.
12. Left open in the first three doors: `agent/QUEUE.md`, "Left open in the
    first three doors".

## Unfinished

(nothing)

## Ready

### The doors' second runs read, and four things changed for what they showed (2026-12-02)

**The runs.** Lantern Bench run 46665465118 on `lantern-1.24.45`: the first
replies any model gave to what 1.24.45 changed in the doors' instructions.
Two jobs (4B auto, 2B library) are the run's second attempt: their first
ended after five minutes, before any question ("Installation process
exited with code: 100", the kit's installer), and somebody ran them again.

| Job | All questions | Door questions passed (1.24.44) | Minutes | Processor (1.24.44's) |
|---|---|---|---|---|
| 4B auto | 125 of 134 | 14 (14) | 199 | Xeon 8370C (EPYC 9V74) |
| 4B library | 122 of 134 | 16 (13) | 154 | EPYC 7763 (the same) |
| 2B auto | 85 of 134 | 12 (10) | 71 | EPYC 9V74 (the same) |
| 2B library | 96 of 134 | 14 (10) | 111 | Xeon 8370C (Xeon 8573C) |
| 0.8B auto | 74 of 134 | 12 (6) | 59 | Xeon 8573C (EPYC 9V45) |
| 0.8B library | 51 of 134 | 6 (2) | 63 | EPYC 7763 (EPYC 9V45) |

Door questions: 74 of 102, from 55. Only two jobs ran on the processor they
had before, so most of this is two runs side by side and not a measure.

What the list asked of the rows:

- *Did the PDF questions pass with the page said?* "Take the page about
  the warranty out": five jobs of six (none before); the 4B (auto) asked the
  person for the page number, nearly word for word its 1.24.44 reply.
  "Which page has the wiring diagram": four of six (none before). The other
  two wrote the line 1.24.45 began to show, `LOOK: find`, though the page
  was said, and their row ends on that line (Next, item 1).
- *Did the 2B and the 0.8B fill D2:D5 once the empty cells were named?* One
  job of four (the 2B, library). The 2B (auto) wrote `fill A1:D5 =B1*C1`
  again; the 0.8B set A2 to A5, and headings over them.
- *Did "sort C by C down" come back as the handed line?* No model wrote it
  again, so the handed line was never sent. The sort passed in no job (one
  before). **The 4B wrote `sort D1:D5 by C1 down` in both jobs**: the cells
  the new sentence about the empty Cost column had just named. On 1.24.44
  it wrote A1:D5 and C; the library job ran on the same processor both
  times. What stands last in front of a model is copied, here too.
- *What did the two more lines cost in minutes?* Nothing that shows. On the
  same processor the 17 door rows took the 2B (auto) 5.5 minutes and then
  5.7, the 4B (library) 8.4 and then 8.2. The 0.8B's jobs took twice as long
  as before in every kind of question alike: another processor.

**What a person or a small model can do now** (each from two jobs, or the
same row on two versions):

1. Asked to sort, to change a price or to take a row out, the model is no
   longer told about the empty cells under Cost. The sentence goes with a
   question that says the heading's words ("the Cost column"), the
   column's letter, or speaks of filling in or of what is empty or missing.
2. `sort A1:D5 by C5 down` (the 2B) is read: a cell where the column's
   letter goes is that column, and the plan says so. Its reply passes now.
3. `sort D1:D5 by C1 down` (the 4B, twice) and `sort A2:A5 by C1` (the
   0.8B, on both versions) go back with this sheet's own line ("For those
   rows, each kept whole under their headings, the line is: sort A2:D5 by
   C down") where the sheet is one plain table. They went back with "no
   heading of the range says C1" and came again wrong.
4. `C3 0.95` (the 2B, three jobs of four on two versions; each was sent
   back and came again as `copy C3 to C3`) is `set C3 0.95`.
5. Nothing stands after a line handed back: the note "(the lines after it
   were not tried)" comes before the reason.

Of the 122 replies to a change question in the six jobs, 55 passed as
1.24.45 read them and 56 pass as this reads them (53 of 1.24.44's 128, from
52). The changes are to what a model is shown and sent back: only a run
can try them.

**Tested.**
- `tests/bench_1285.js` (30 checks): the six jobs' door rows replayed, each
  finding with the rows that showed it, and every reply that passed in the
  run still passing. Fixtures `tests/fixtures/door_rows_1285_*.json` (the
  failed rows of each job and all 17 door rows, passed or not).
- Review 8: an agent that had not seen the rules written, 865 inputs of its
  own on the build before and after: 41 wrong, 54 debatable. Worst: `Q2 45`
  typed into cell Q2 under a heading Q2, and `M8 40` beside an "M8 nut";
  `C3 0.95.` typed with its full stop and `C3 12.05.2026` typed as a
  number; the sentence brought by a heading "In" for "sort the rows in my
  sheet"; headings 2024 to 2026 sorted in by `by D1` and nothing said.
  Mended. Its 166 unchanged lines read the same on both builds.
- Review 9: a second agent, on the mended build, 1,087 inputs: 41 wrong, 23
  debatable. Worst: 31 handed lines that sorted a last row in which was a
  figure about the others under a word no list has ("Av. | 3.3 | 23.8",
  "Dearest | | 45", "Top mark"). Mended as far as it can be worked out
  (a gap among a row's numbers; an average as far as it is written; the
  largest or smallest of every column); nine are kept, with the reason: the
  line is the rows the model itself wrote, made whole. Its 264 unchanged
  lines read the same on both builds. **The mends after review 9 have been
  tried by nobody else**, which is the weaker test.
- `tests/review8_doors_1285.js` (12 checks): both reviews replayed; every
  input as its fixture says; every one called wrong changed since or kept
  with its reason (8 and 9 kept); every right one that changed listed with
  its reason (12 and 3).
- `tests/ai_doors.js` (243), `tests/bench_1284.js` (45),
  `tests/review6_doors_1284.js` and `tests/review_doors_1244.js` pass: no
  input of the seven earlier reviews reads otherwise.
- `npm test`: ALL CHECKS PASS, 196 suites (2026-12-02, about 80 minutes on
  2 processors, with `psd-tools` and `lantern-1.24.39` fetched first), the
  doors in Chromium (`tests/browser/ai_doors_e2e.py`) among them.

**Not tested.**
- **No model has answered any of this.** Whether the 4B sorts A1:D5 again
  once the sentence is gone, and whether a small model copies the handed
  line, are for the next run.
- The mends after review 9, by anyone but their writer.
- The 35B: no laptop in this session.

**For the changelog.**

> *Doors: the small models' second runs.* On lantern-1.24.45 the models
> answered the door instructions as changed for their first runs. Of 17
> door questions the 4B passed 14 and 16 (14 and 13 before), the 2B 12 and
> 14 (10 and 10), the 0.8B 12 and 6 (6 and 2); only two of the six jobs ran
> on the processor they had before. With the page said, "take the page
> about the warranty out" passed in five jobs of six and "which page has
> the wiring diagram" in four (none before). The sentence that names the
> empty cells under a heading got one job of four to fill D2:D5, and cost
> the sort: asked to sort by price, the 4B wrote `sort D1:D5 by C1 down` in
> both its jobs, the cells the sentence had just named. The sentence now
> goes only with a question about those cells. A cell written for the
> column to sort by ("by C5") is that column, and said. A sort whose column
> is not among its cells goes back with this sheet's own line where the
> sheet is one plain table. "C3 0.95", which the 2B wrote in three jobs of
> four and was sent back each time, is `set C3 0.95`. Two reviewers who had
> not seen the rules written tried them with 865 and 1,087 inputs; 41 and
> 41 were wrong and were mended or kept with a reason (a handed line
> cannot know a pass-mark row from a pupil's); the mends after the second
> were tried by nobody else. On the same processor the door rows took no
> longer than before. Tested by replaying the six jobs' rows (55 of 122
> replies passed as written, 56 pass now); no model has answered the
> changes.

**Outside my modules.** Nothing in another module's code. Changed:
AI_DOOR_SHEET (the four rules; `door.about` and `door.gaps` are new) and
one line of AI_DOOR_ACT (where the note about untried lines stands).
`tests/run_all.js` has two new lines after the doors' own.
`tests/ai_doors.js`: one check follows the prompt (a question about the
highest price no longer carries the sentence). `tests/bench_1284.js`: two
checks (52 replies pass became 53; the sentence is read from `door.gaps`).
`tests/review6_doors_1284.js`: the sentence is read from `door.gaps` as
well as the description, so its kept cases stand as they were.

**For Adam.**
1. The two PDF questions now pass because Lantern says the page; the two
   jobs that failed one did so by using LOOK when they need not have. Your
   earlier question stands (QUESTIONS 1q): keep a bench question that only
   LOOK can answer, or not?
2. A handed sort line cannot tell a last row that is a pass mark, a target
   or last term's figures from a row of the table. Hand the line anyway
   (the model wrote those rows itself, and the person sees the plan before
   Apply), as now, or hand no line whenever the last row's first cell is
   unlike the others in some way Lantern can name?

## Done

Published in lantern-1.24.45 (2026-12-01):

### The doors' first runs read, and six things changed for what they showed (2026-12-01)

**The runs.** Lantern Bench run 46484583124 on `lantern-1.24.44`: six jobs,
each model with the prompt setting "auto" and "library". The first replies
any model gave to a door question. Of the 17 door questions:

| Job | All questions | Door questions passed | Minutes | Processor |
|---|---|---|---|---|
| 4B auto | 125 of 134 | 14 | 118 | EPYC 9V74 |
| 4B library | 119 of 134 | 13 | 149 | EPYC 7763 |
| 2B auto | 84 of 134 | 10 | 67 | EPYC 9V74 |
| 2B library | 91 of 134 | 10 | 143 | Xeon 8573C |
| 0.8B auto | 66 of 134 | 6 | 29 | EPYC 9V45 |
| 0.8B library | 47 of 134 | 2 | 27 | EPYC 9V45 |

What the queue asked of the rows:

- *Are the lines written as shown?* By the 4B, yes, but for the clip, which
  it wrote as the list shows it ("mute 1 street.mp4"). The 2B and the 0.8B
  write the right line in the wrong place: on the block's first line, inside
  the guide's < >, or with no first line at all.
- *Are the names Lantern lists kept?* Yes. No model made up a clip, a cell
  or a page that was not listed; the wrong ones were listed ones (the Item
  column filled for the Cost column, whose cells no line showed).
- *Is LOOK asked for when the answer is not shown?* A LOOK line stands in
  33 of the 102 door rows, and no row holds `LOOK: find`, which the
  instructions never showed. What stands there: `LOOK: page 1` for a page
  to be found by its words; the guide's own LOOK line copied under an
  answer; and, from the 0.8B, a LOOK line first whatever was asked. Both
  questions that need a page found failed in all six jobs.
- *What does the open thing in the prompt cost in minutes?* Not answered: a
  job's minutes are for all 134 questions, and the two settings ran on
  different processors. A door row took the 4B 8 to 89 seconds, the 2B 7 to
  85, the 0.8B 2 to 23; the 4B's longest were the three questions about the
  thing (39 to 89), whose prompt carries Chat's own instructions as well.

**What a person or a small model can do now** (each from rows of two models
or two jobs):

1. With a PDF open, "take the page about the warranty out" and "which page
   has the wiring diagram" come with the page said: Lantern looks in the
   pages for the words that say which page and tells the model ("warranty"
   is on page 4). A real PDF's pages are read when Chat is opened. The
   instructions also show `LOOK: find <the word>` now.
2. "mute 1 street.mp4" and "volume s1 song.mp3 -12" are read (the 4B, both
   jobs, both replies: four replies that failed now pass).
3. "MAKE VIDEO EDIT: trim start 3" with nothing under it is read as the
   change, and the plan says where it was read from (eight rows of the 2B
   and the 0.8B; five were the right change and pass now).
4. "delete rows <4>" and "<fade out 2>" are read.
5. "sort C by C down" goes back with this sheet's own line ("sort A2:D5 by C
   down"), not another sheet's cells.
6. The sheet's description names the empty cells under a heading (D2:D5
   under Cost), which no line showed before.

Of the 128 replies to a change question in the six jobs (first replies and
last), 39 passed as 1.24.44 read them and 52 pass as this reads them. The
PDF and Cost questions are changes to what the model is shown: whether they
pass is for the next run to say.

**Tested.**
- `tests/bench_1284.js` (45 checks): the six jobs' door rows replayed, each
  finding with the rows that showed it, and every reply that passed in the
  run still passing. Fixtures `tests/fixtures/door_rows_1284_*.json` (the
  failed rows of each job and all 17 door rows, passed or not).
- Review 6: an agent that had not seen the rules written, 724 inputs of its
  own started from the models' rows: 78 wrong, 16 debatable. Worst: a right
  line refused ("speed 2 x1.25" taken for a clip's name); a handed sort
  line that pulled a table apart on six kinds of sheet; "tap" said of a
  page that says tapes; a title in A1 called a heading. Mended.
- Review 7: a second agent, on the mended build, 478 inputs: 31 wrong, 8
  debatable. No line 1.24.44 read was read otherwise; but a block's name was
  taken for a line ("Delete 1 page" took out page 1, "Split in two" split at
  2 seconds), and a Count row was sorted in. Mended: a first line is now
  held to more than a line under it. **These last mends have been tried by
  nobody else**, which is the weaker test.
- `tests/review6_doors_1284.js` (11 checks): both reviews replayed; every
  input as its reviewer said, changed since with its reason, or kept with
  its reason (24 kept, each as on 1.24.44; 58 changed).
- `tests/ai_doors.js` (243) and `tests/review_doors_1244.js` (the five
  earlier reviews) pass; three of review 1's blocks, which it wanted
  refused, are now read from their first line and kept with that reason.
- `tests/browser/ai_doors_e2e.py`: 43 checks in Chromium, one new: a real
  PDF's pages read, and the word's page said with the question.
- `npm test`: ALL CHECKS PASS, 192 suites (2026-12-01, about 95 minutes). The
  whole run before it failed three suites, none of them the doors': this
  session's computer had no `psd_tools` (the Photo reviews), and its clone
  had no `lantern-1.24.39` to read the old page from (the second and third
  PDF reviews waited for a page that was empty). Both were put right in the
  session (`pip install psd-tools`; `git fetch origin lantern-1.24.39`) and
  nothing in Lantern changed. A lane session will meet both again.

**Not tested.**
- **No model has answered the new instructions.** Every reply in every test
  was written to 1.24.44's. The page said with a PDF question, the empty
  cells named, the second LOOK line and the handed sort line are each a
  guess at what a small model will do with them.
- A PDF of hundreds of pages in the real tile (how long the reading takes on
  a slow laptop); a question asked before the pages are read gets no page
  said, only the LOOK line.
- The 35B: no laptop in this session.

**For the changelog.**

> *Doors: the small models' first runs.* No model had answered a door
> question before lantern-1.24.44's bench: of 17, the 4B passed 14 and 13
> in its two jobs, the 2B 10 and 10, the 0.8B 6 and 2. Both questions that
> name a PDF's page by what it is about failed in all six jobs: the
> instructions showed `LOOK: page <its number>` and never `LOOK: find`, so
> the models looked at page 1, took out the last page, or asked the person.
> Lantern now looks in the pages itself for the words that say which page
> and says where they are with the question (`door.about`), and shows the
> second LOOK line. The 4B wrote a clip as the list shows it ("mute 1
> street.mp4") and was sent back twice; it is read, the name held to the
> number. The 2B and the 0.8B wrote the change on the block's first line or
> inside the guide's < >; both are read, a first line only when it is
> written as a line. "sort C by C down" goes back with this sheet's own
> line where the sheet is one plain table. The empty cells under a heading
> are named (asked to fill the Cost column, four jobs filled the Item
> column). Two reviewers who had not seen the rules written tried them with
> 724 and 478 inputs; 78 and 31 were wrong and were mended; the mends after
> the second were tried by nobody else. Tested by replaying the six jobs'
> rows (39 of 128 replies passed as written, 52 pass now); no model has
> answered the new instructions.

**The fixtures' name.** The queue asked for `bench_run_1.24.44_<model>.json`.
They are `door_rows_1284_<model>_<job>.json` instead: three suites and
`train/build_data.js` take up every file named `bench_run_*`, and
`tests/review3_1236.py` holds each such reply to what 1.24.35 built from it,
which a door's reply cannot be (it failed on all six files). Whether the
six jobs' rows should also be kept under the usual name, with that review's
list of kept cases added to, is the integrator's or the measure lane's.

**Outside my modules.** Nothing in another module's code. `tests/run_all.js`
has two new lines after the doors' own. `tests/ai_doors.js` (the doors'):
two checks changed (the sheet's description has a line more; the PDF
question's prompt now names the page, where the check held that it did
not). `tests/fixtures/review_doors_1244_keep.js`: three entries added.
The bench's note in AI_DOOR_BENCH_DATA no longer says the PDF question
"has to be found with LOOK"; its questions and graders are unchanged.
One thing read from another module without changing it: a block's first
line written in < > reaches a door with no name (AI_ACTIONS takes it for
the guide's own), so the door reads it again from the reply (`ctx.text`,
`block.from`).

**For Adam.**
1. The two PDF questions were in the bench to see whether a model would use
   LOOK. Lantern now answers that part itself, so they no longer test LOOK.
   Should a question be added that can only be answered with LOOK (a word
   that is not in the question), or is LOOK's use not worth a question?
2. A block with no first line (item 2 under Next) is the 2B's commonest
   slip. Read such a reply as the block, or go on asking for the block once
   (a round each time, as now)?
