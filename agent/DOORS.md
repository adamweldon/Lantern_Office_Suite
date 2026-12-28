# Doors: what the AI can reach in each tile

Started 2026-11-29 (1.24.44). Adam, 2026-11-29: "I do not really see the
separation between the ai using it or the people besides the ability of each
and the ways they may access it", and "we need to add what is necessary for
the ai human and lantern to work together to be successful for and with each
other". So each tile has one capability and two ways in: a person's hands
(buttons, keys) and the AI's lines. This file says, tile by tile, which ways
in the AI has, and what is next. Update it in the same commit as a door.

## The five ways in

| Way in | What the AI writes | What Lantern does | Since |
|---|---|---|---|
| Compute | a line starting with `=` | works it out with its functions, puts the result in the answer | 1.9 |
| Read | `LESSON:`, `LOOKUP:`, `MODULES:`, `OPEN:`, `READ:`, `EXAMPLE:` | sends passages of its lessons, library, catalog, an attached document | 1.9 to 1.24.38 |
| Make | `MAKE <KIND>: title` ... `END` | checks the block, lays it out, shows it, opens it in its tile | 1.11 |
| Look | `LOOK: <what>` | says what is in the thing the person has open (a clip, cells, a page's words; a formula worked out over the open sheet) | 1.24.44 |
| Change | `MAKE <THING> EDIT: title`, one command line per change, `END` | tries the lines on a copy, says what each did, and changes the real thing only when the person taps Apply | 1.24.44 |

A door is a tile's Look and Change. It is data, not new protocol: a door gives
Lantern its commands (the words of each line, what the line means, how to
carry it out with the tile's own code), and Lantern shows the model, with the
question, what is open and the lines that fit. So a tile added later needs no
new reply shape, and a model trained to the frame should be able to use a
door it never saw (to be measured: set B has other things and other lines).

Rules every door keeps (CLAUDE.md, "How Lantern and the AI share the work"):

- Lantern says what is open; the model is never asked to guess or retype it.
- A name in a line is the name Lantern showed: a clip's number, a cell's
  name, a page's number today. The model chooses from the list.
- **Every name and number in a block means the thing as Lantern showed it,**
  whatever the lines before did (review 1): clip 2 after a move, 10 seconds
  after a cut, row 5 after a row above went, page 7 after a delete. The
  model works nothing out; Lantern follows the changes (a sort too: it
  knows where each row went). A line that directly repeats the one before
  is done once, and its sentence says so; a line that takes out what an
  earlier line took out has nothing left to do, and says that (review 3).
- What is to be typed (a cell's words, a title, a stamp) is typed as it was
  written: only what stands around a line is taken off.
- A fade is the film's, at its start or its end: when a later line moves,
  cuts or takes out the clip it was on, the fade stays where the film
  starts or ends (and must still fit the clip it lands on).
- A sort moves the cells of its columns and no others. A cell in those
  columns is followed to where its row went, and a formula typed there
  names cells as they were shown; a cell beside them did not move, and a
  formula typed there reads its own row as written (review 4).
- A line that can do no more the second time (take out, cut, turn as
  shown, number) is its own echo anywhere in a block; a part an earlier
  line took out leaves a later line nothing to do, which is said.
- A title after a clip that is taken out moves up with the clips it stands
  over; one that stood only over that clip stays, named with the line that
  takes it out (review 4).
- A line is read whole or not at all: words Lantern cannot place make it a
  problem, never a guess.
- Each line is one change, in words a person would use; its meaning stands
  above it in the prompt, nothing after it, no example values.
- Lantern does the arithmetic (frames, formulas, page order) and says what
  each line did, in a sentence with the numbers.
- Nothing real changes without the person's tap, and the tile's own Undo
  takes it back (for a sheet, the copy kept beside it as well).
- **A plan is for the thing as it was when the plan was made** (review 2):
  changed since, by hand or by another plan, or another thing open, the tap
  changes nothing and says why. A door gives `mark(thing)` where what it
  plans from changes by itself (a sheet's formulas). Lines that change
  nothing have no Apply. A plan not yet applied is shown again when the
  person comes back to Chat.
- A sentence about a clip, a cell or a page names it and what it held, so
  that it cannot be read of another one.
- What the tile would refuse by hand, the door refuses: a locked track
  (`door.stops(thing)`, said by rule). What a file's maker asked is said,
  and done as the person asks in a new copy.
- A reply that says the change is made and holds no block is asked for the
  block once; if none comes, Lantern says under it that nothing changed.
- A line that cannot be done goes back once, with why and what is there.
- With nothing open, Lantern answers by rule; the model is not asked.

What the small models' first runs added (lantern-1.24.44, six jobs, read
2026-12-01; `tests/bench_1284.js`, and two reviews, `tests/review6_doors_1284.js`):

- **Lantern looks up what the question's own words can find** (`door.about`):
  with a PDF open, the pages that hold the words that say which page ("the
  page about the warranty", "the timetable page") are said with the question.
  Only a fact, found as a whole word; never a word of what to do, a word to
  be stamped, or a word on more than three pages. No model found a page by
  LOOK in six jobs: `LOOK: find` had never been shown. It is shown now.
- **A thing written as the list shows it is that thing**: "mute 1 street.mp4"
  is clip 1, and the name is held to the number (they disagree: back it goes).
- **A block whose only line stands where its name should be is read there**
  ("MAKE VIDEO EDIT: trim start 3" and END), and the plan says so. Only when
  that first line is written as a line: the command's own words, then values
  and nothing else. The reader that forgives what a model puts round a
  line's values forgives a name too ("Delete 1 page" took out page 1,
  "Split in two" split at 2 seconds: review 7), so the first line is held to
  more than a line under it.
- **The model's own value left inside the guide's < > loses the marks** when
  it has a number in it and the marks stand alone ("delete rows <4>",
  "<fade out 2>"). Words to type keep theirs.
- **A line handed back is this thing's own line, or none.** "sort C by C
  down" goes back with "sort A2:D5 by C down" only where the sheet is one
  plain table and nothing else; anywhere Lantern is not sure (a second
  table, a title row, a total, words among the numbers) the line goes back
  as before. Review 6 found the first draft's handed line pulling a table
  apart on six kinds of sheet, and review 7 a Count row sorted in.
- **What a row does not show is said, with the question that is about it**:
  a heading with nothing under it has its empty cells named ("under the
  heading Cost (D1) ... D2:D5 are empty"), in a plain table only, and only
  when the question says the heading's words, the column's letter, or
  speaks of filling in or of what is empty. Shown with every question
  (1.24.45), it was the last thing in front of the 4B when it was asked to
  sort by price, and both its jobs sorted D1:D5.
- **A cell written where a column's letter goes is that column** ("sort
  A1:D5 by C5 down"), and said; not where a cell of the sheet says those
  characters itself. **A cell and a bare number is set** ("C3 0.95"), under
  the same care (a heading Q2, an M8 nut: review 8).
- **The line handed back for a sort whose column is outside its cells is
  for the rows the model wrote,** made whole and put under their headings,
  where the sheet is one plain table. A last row among them that is a
  figure about the others is caught when it can be worked out (a sum, an
  average as far as it is written, the largest of every column) or has a
  gap among its numbers; a pass mark or last term's figures cannot be told
  from a row (review 9: open).
- Where Lantern is not sure the question is about the open thing, the door
  stays shut: a new thing asked for, the thing sent somewhere else, a
  how-to, another meaning of the word.

## The 48 tiles (1.24.44)

Read: L = its lessons reach the AI through `LESSON:` (count), G = its help
guide does. Make: the block kinds that open in it.

| Tile | Compute | Read | Make | Look | Change | Next for this tile |
|---|---|---|---|---|---|---|
| Video | | G | | **door** | **door**: 14 lines | effects, captions, export by a line; a still's length; a clip's picture described (needs a model that sees) |
| Sheets | 74 functions | G | SHEET | **door** (cells; a formula worked out) | **door**: 9 lines | format, widths, a chart; a workbook's other sheets; `=` lines over the open sheet's cells |
| PDF | | G | (a DOC saved as PDF) | **door** (a page's words, find; the pages of the question's words said with it) | **door**: 6 lines | combine, fill a form, redact, which way up a page's words run, old page numbers taken off |
| Writer | | G | DOC | | | door: look (headings, a section's words), change (replace a paragraph, add a section, a heading's level) |
| Slides | | G | SLIDES | | | door: look (slide titles), change (a slide's bullets, order, add, remove) |
| Flashcards | | G, 23 decks | CARDS | | | door: look (a deck's cards), change (add, correct, remove a card) |
| Planner | | G | PLAN | | | door: look (what is due), change (add, move, tick a task) |
| Draw | | G | DRAWING, SCHEMATIC, PIPING, LEVELS, WHEEL, STATION | | | door: look (the parts of a drawing), change (add, move, relabel a part) |
| Code Lab | | G | CODE | | | door: look (the program, its last error), change (replace a function) |
| Music | | G, L 6 | MUSIC | (the song so far, given with a question) | (a new block) | door: change (transpose, tempo, a bar) by line |
| Photo | | G | | | | door: look (size, layers), change (crop, turn, resize, brightness, a filter) |
| Ledger | | G | | | | door: look (totals by month and kind), change (add an entry); money, so Apply always |
| Invoice | | G | | | | door: make from a few lines, look (unpaid) |
| Text Reader | | G; `READ:` an attached document | | | | (it is a way in already: Read) |
| Chat | | G, 31 commands | | | | |
| Assist | recipes 44 | G | | | | |
| Calculator | (through `=`) | G | | | | |
| Convert | (CONVERT) | G | | | | |
| Clock | | G | | | | an action: start a timer by a line (asked, then started on a tap) |
| Search | | G | | | | (`MODULES:` is its way in) |
| Compose | | G, L 18 | | | | |
| Physics | functions | G, L 24 | | | | |
| Chemistry | functions | G, L 6 | | | | |
| Biology | | G, L 7 | | | | |
| Farming | functions | G, L 6 | | | | |
| Health | | G, L 42 | | | | (doses stay Adam's to approve) |
| Learn to Read | | G, L 16 | | | | |
| Animals | | G, L 9 | | | | |
| Engineering | functions | G, L 9 | | | | |
| Learn Math | | L 65 | | | | |
| Sky | functions | L 8 | | | | |
| Earth | DISTKM, PLACE | L 8 | | | | |
| Community | | L 8 | | | | |
| Food | | G, L 10 | | | | |
| Weather | | L 8 | | | | |
| Clear Thinking | | G, L 8 | | | | |
| Turtle Code | | G, L 6 | | | | |
| Connections | | G, L 10 | | | | |
| Repair | | G, L 8 | | | | |
| RF Bench | functions | G | | | | look: the values on the bench now |
| Deckplate | | G | | | | look: the drawing set open |
| Charter | | G | | | | |
| Typing | | G | | | | look: progress (a teacher's question) |
| Math Drill | | G | | | | look: progress |
| Backup | | G | | | | an action only a person starts |
| Forge | | G | | `LOOK: forge`, `LOOK: forge <MODULE>` (what is kept there; a module's text, as data) | a whole `PROPOSE MODULE` block, through its gate; once the AI has been shown a text, staged only by a tap | (1.24.70; a chat command, not `aiDoors.add`) |
| Tile Maker | | G | TILE | `LOOK: made tiles`, `LOOK: made tile <name>`; `TRY TILE: <name>` runs a kept one in the closed frame when the person asks for a test | (a whole new TILE block) | a real model's rows read; a line that changes a part and not the whole (1.24.70; chat commands, not `aiDoors.add`) |
| AI | | G | | | | |
| About | | G | | | | |

## Order of the next doors

By how often a person with no one to ask would want it, and how sure a line
can be made:

1. Writer (look and change): the most used tile; "make this paragraph
   shorter" needs the paragraph named by Lantern, not retyped whole.
2. Planner and Flashcards: small things, changed a line at a time.
3. Ledger: questions about one's own money ("what did I spend on feed in
   March?") are sums Lantern can do exactly from the entries.
4. Slides, then Draw (a drawing's parts by name).
5. Photo: crop, turn, resize, brightness by a line.
6. Code Lab: the program and its last error shown with the question.

Each door: its commands written with the tile's own code, tried by a
reviewer who did not write it (right inputs above all), then by another in
the real tile, then by a third after the mends; fixtures kept; a stand-in
from a plain description for the bench (`door.fromSpec`), questions in both
sets (in `Lantern.aiBenchAdded`, beside the 300), a section in the tile's
guide.

What the first three doors' reviews taught, for the next ones:

- write the classifier (which question is the door's) from what must NOT
  be taken first: 115 of review 1's 348 questions were read wrongly, most
  of them ordinary requests about something else the person owns;
- a check that a plan still fits must compare the thing, not the sentences
  about it ("The sound of clip 1 is silenced" reads the same of any clip);
- the tile's own rules (locks, undo steps, a maker's limits, what counts as
  a heading) are part of the door: read them before writing the commands;
- a grader holds the whole result, and what an answer says of the thing
  asked about: every one of the first 34 graders passed a wrong reply.

## Before the protocol is frozen

The frame (the two new shapes above) is what a frozen protocol has to hold.
Still to learn from the small models' runs before freezing it:

- do they write the command lines as shown, or need other words read;
- do they keep to the names Lantern lists (clip 2, D2:D5, pages 3-5);
- is one LOOK enough, and do they ask for it when the answer is not shown;
- does the short prompt with the open thing in it cost too many minutes.

The door questions in Lantern Bench (17 in each set, `door-...`) measure
these on every push. Set B has other things and other lines (trim end,
keep, speed, dissolve, an average, a stamp) than the first set. Neither set
yet asks for a cut of a middle part, split, fade in, clear or insert row,
nor for a LOOK into a film or a sheet (review 2): to add once the first
runs are read.

No model had answered a door question when 1.24.44 was published: the
doors' block is not part of the protocol to freeze until the 0.8B, 2B, 4B
and 35B rows have been read and the lines changed to what they show.
