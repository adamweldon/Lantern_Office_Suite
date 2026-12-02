# Lane: doors

The AI's way into what a person has open in a tile (`agent/DOORS.md` has the
audit of all 48 tiles and what a door keeps; `CLAUDE.md`, "Doors").

How a session of this lane begins and ends: `agent/LANES.md`, "A lane
session". The first line under this heading that starts `IN PROGRESS since`
is the claim.

IN PROGRESS since 2026-12-02 03:15 UTC

## Next

1. **Read the second runs.** The next version's Lantern Bench is the first
   time a model answers the instructions changed below. Read its 17 `door-`
   rows per job against `tests/fixtures/door_rows_1284_*.json` (same
   processor first: CLAUDE.md). Did the PDF questions pass with the page
   said; did the 2B and the 0.8B fill D2:D5 once the empty cells were named;
   did "sort C by C down" come back as the handed line; what did the two
   more lines in a PDF's prompt cost in minutes?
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
   question's word found only without its plural s. Take one up only with
   rows that show a model needs it.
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

## Done

(nothing yet)
