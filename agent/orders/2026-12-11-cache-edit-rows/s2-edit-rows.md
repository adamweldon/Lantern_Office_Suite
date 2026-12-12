# Sub-lead s2: the six edit rows (Adam's focus line of 2026-12-11)

"The six edit rows (the model's natural line should be the one Lantern reads)": the door rows that failed in Adam's
two runs of 1.24.54 on the built-in engine with the 9B (Qwen3.5-9B-Q4_K_M, GPU):
`train/runs/lantern-bench-202612111307.json` (set A) and `train/runs/lantern-bench-202612111452.json` (set B).

Planned on `wip-2026-12-11-cache-edit-rows` (source 1.24.54), read-only. Every reply below was replayed against the
untouched source in jsdom (`tests/doors_boot.js`). Nothing of set C was read.

Kept for the workers:

- `tests/fixtures/bench_run_1.24.54_9b_doors.json`: the six rows whole (both sets), the prompt of each round as sent,
  and the 60 door rows that PASSED in the two runs and in the 9B's 1.24.52 run (202612101326) and the 35B's 1.24.51
  run (202612092202). For each of the 45 make rows among them, `guardNow` holds how the untouched 1.24.54 reads it
  (pass, problems, said). It is the guard every order keeps.
- One acceptance test an order: `tests/door_rows_header.js` (d1), `tests/door_rows_video_end.js` (d2),
  `tests/door_rows_sort_way.js` (d3), `tests/door_rows_add_row.js` (d4). Each fails now and ends
  `ALL DOOR ROWS <NAME> CHECKS PASS` on success.

## The six rows

### 1. door-pdf-keep-turn (set A)

- **Question:** "Keep only the first four pages of my PDF, and turn page 2 a quarter turn to the right."
- **(a) Shown.** The guide's first line was `MAKE PDF EDIT: <what you are changing, in a few words>`, then
  `<one line for each change>`, `END`, then "“Pump manual.pdf”, 12 pages, numbered 1 to 12." and the lines
  `keep pages <page numbers>` and `rotate pages <page numbers> <left, right or around>`.
- **(b) Written** (one round):
  ```
  MAKE PDF EDIT: keep pages 1 2 3 4
  rotate pages 2 right
  END
  ```
- **(c) Why it failed.** AI_DOOR_ACT `build()` takes the text after `MAKE PDF EDIT:` as the block's name. It reads
  that text as a change (AI_DOOR_READ_TITLED `titled()`) only when no line stands under it. So `keep pages 1 2 3 4`
  was dropped and nothing said it. Only the turn was done ("Turned page 2 a quarter turn to the right."), and the
  grader: "the PDF would have today’s pages 1, 2, ..., 12, not 1, 2, 3, 4". The grader is right.
- **Evidence.** The 9B wrote the same reply on 1.24.52 (202612101326) and on 1.24.54. The 2B (GitHub, 1.24.54
  auto, `runs-1.24.54.md`) wrote `MAKE PDF EDIT: Keep first four pages` / `Rotate page 2 right` and lost the keep
  the same way.
  - The 9B writes its first change on the header line in 6 of its 26 door blocks across the two runs of 1.24.54:
    `trim end 5`, `rotate pages 1 2 3 4 5 6 7 8 around`, `move page 6 to 1`, `delete pages 4`, and these two rows
    (also on 1.24.52).
  - With one change it is read there and passes. With two, the first is lost.
  - The 0.8B writes inside the placeholder's `< >` (`MAKE PDF EDIT: <move page 12 to 1>`) or leaves it standing
    (`MAKE SHEET EDIT: <what you are changing, in a few words>`).
  - So "the model's natural line" here is the placeholder filled with the change. The placeholder asks for exactly
    that: "what you are changing".
- **(d) Fix: order d1 (what is shown).** The first line shows the open thing's own name:
  `MAKE PDF EDIT: Pump manual.pdf`. That is a line to copy, which Lantern fills (rules 1 and 4).
  - The header is not read as a change. Three reviews showed no rule can tell a name from a change (QUEUE.md, under
    "Done in 1.24.53"), and this order proposes none.

### 2. door-pdf-front-number (set A)

- **Question:** "Move the last page of my PDF to the front and number the pages."
- **(a) Shown.** The same first line. The lines were `move page <page number> to <place>` and `number pages`.
- **(b) Written** (one round):
  ```
  MAKE PDF EDIT: move page 12 to 1
  number pages
  END
  ```
- **(c) Why it failed.** The same cause. The move was dropped silently and only the numbering was done. The grader
  is right.
- **Evidence.** The 9B wrote the same reply on 1.24.52 and 1.24.54. The 2B (1.24.54 auto) wrote
  `MAKE PDF EDIT: move page 12 to place 1` / `number pages`, and the 0.8B wrote `MAKE PDF EDIT: <move page 12 to 1>` ...
  That is three models and two versions.
- **(d) Fix: order d1.**

### 3. door-video-title-b (set B)

- **Question:** "Take the title off my video and put the words The End on its last 3 seconds."
- **(a) Shown.** "“Wedding”, 47 seconds long.", the clips, "Its titles: t1 “Amina and Joseph” 0 to 5", and the line
  `title "<words>" at <time> for <seconds>` under "to put words on the picture from a time, for a number of
  seconds".
- **(b) Written** (one round):
  ```
  MAKE VIDEO EDIT: Remove existing title and add "The End" at the end
  remove t1
  title "The End" at 42 for 3
  END
  ```
- **(c) Why it failed.** The model's own subtraction was wrong (47 - 3 is 44). Lantern read the line rightly ("Put the
  words “The End” on the picture from 42 to 45 seconds"), and the grader is right ("would show 42 to 45, not 44 to
  47").
  - Lantern can already do this sum: AI_DOOR_VIDEO_CMDS's title command takes `at end`
    (`title "The End" at end for 3` passes today).
  - But nothing shown says so, and nothing said when the last 3 seconds are.
- **Evidence.** One row once on the 9B (set B is run only by Adam). Reviewers' replies in
  `review2/3_doors_1244.json` hold "at 42", "at 47" and "at 40" as wrong guesses of the same kind. The rule "Lantern
  does the arithmetic" (DOORS.md) is the reason to act, not the count.
- **(d) Fix: order d2 (what is shown).** With such a question, the Video door's `about()` says
  "The film’s last 3 seconds are from 44 to 47." (rule 4: Lantern supplies what it knows, for THIS question with its
  own numbers). The model's `42` is never mended.

### 4. door-sheet-sort-b (set B)

- **Question:** "Sort the pupils in my sheet by their Maths mark, lowest first."
- **(a) Shown.** The line `sort <cells> by <column letter>`, and above it the meaning "to put the rows of a range in
  order by one of its columns (add the word down for largest first)". The sheet was A1:D6 (Name, Maths, English,
  Total; D2:D6 empty).
- **(b) Written.**
  - Round 1: `MAKE SHEET EDIT: Sort pupils by Maths mark ascending` / `sort B2:B6 by B down` / END
  - Lantern sent back: "“sort B2:B6 by B down”: that would sort B2:B6 alone and leave the rest of each row where it
    is. To keep each row together the line is: sort A2:C6 by B down", and after it the door's list again.
  - Round 2 (the handed line, word for word): `MAKE SHEET EDIT: Sort pupils by Maths mark ascending` /
    `sort A2:C6 by B down` / END
- **(c) Why it failed.** "down" was the only word for a way in front of the 9B. Its own header says "ascending", so it
  meant smallest first, and it wrote the shown word.
  - Lantern's handed line (AI_DOOR_SHEET_SORT `run`, the `wide` error) kept the model's `down`, although the question
    says lowest first. A wrong line handed over is Lantern's doing (rule 7).
  - The sort was done largest first, and the grader is right ("A2 would hold Chidi, not Eli").
  - The second message also carried the door's list after the handed line, because AI_DOOR_ACT's `fixHint` matches
    "the line is " (with a space) and the problem says "the line is:" (with a colon). That breaks rule 3.
- **Evidence.** One row once. The same send-back shape ("the line is: sort ... by C down") is handed in set A for
  "dearest first", where down is right; nothing checks the way against the question.
- **(d) Fix: order d3.**
  1. What is shown: the way is a value to fill, in the words a question uses:
     `sort <cells> by <column letter> <smallest first or largest first>`. Its meaning above it names both ways, and
     the lone word "down" is no longer shown.
     - The reader already reads "smallest first", "lowest first", "largest first", "ascending" and "descending"
       (AI_DOOR_SHEET_SORT_WORDS `WAY`; replayed: `sort A2:C6 by B lowest first` passes today).
  2. A sort whose way is the other way from the one the question names goes back once, with the line for THIS sheet
     and THIS question (rule 3).
  3. The list after a handed line is d1's part 2.

### 5. door-sheet-add-row-b (set B)

- **Question:** "Add a new pupil to the bottom of my sheet: Femi, with 81 in Maths and 64 in English."
- **(a) Shown.** `add row <its cells, split by | >` under "to put a new row under the last one, with what its cells
  hold". Also listed: `insert row <row number> <its cells, split by | >`.
- **(b) Written** (one round):
  ```
  MAKE SHEET EDIT: Add Femi's row
  add row A7 | Femi | 81 | 64
  END
  ```
- **(c) Why it failed.** "<its cells, ...>" was read by the 9B as the cells' names and values: it wrote where the row
  goes, then what it holds.
  - AI_DOOR_SHEET_ADD typed what it was given: "Put a new row in row 7: A7 A7 | B7 Femi | C7 81 | D7 64."
  - The grader is right ("A7 would hold A7, not Femi").
- **Evidence.** One row once on the 9B. The reviewers' replies (review3_doors_1244) write `add row Femi | 81 | 64` and
  `insert row 7 Femi | 81 | 64`. No other model's run has this question (set B).
- **(d) Fix: order d4.**
  1. What is shown: `add row <what each cell holds, split by | >` (the same for insert row).
  2. The line the model wrote is read, where that is surer than the model (rule 7). "A7" is the very cell the new row
     starts in. The only other thing it can be is a value of the sheet that looks like a cell's name (a bin A7, a
     heading Q2, an M8 nut: review 8). So it is read only on a sheet with no such value, and said.

### 6. door-look-video-b (set B), leave failing

- **Question:** "What is the title on my video, and when does it show?" (a look, cat "chat").
- **(a) Shown.**
  - The thing ("“Wedding”, 47 seconds long", three clips, "Its titles: t1 “Amina and Joseph” 0 to 5") and "Answer from
    that, in plain words: never guess what is not shown."
  - It was placed in the middle of the system prompt, straight after "...then answer from your own knowledge as above,
    with no QUOTE line." and before "LANTERN’S OWN TILES".
- **(b) Written** (one round, 1,536 tokens, cut off at the limit; first 300 characters):
  ```
  From my own knowledge: The video currently open in the Video tile is titled "Wedding" and is 47 seconds long. It contains three clips:
  1. "Amina and Joseph" (0 to 5 seconds)
  2. "Amina and Joseph" (12 to 32 seconds)
  3. "Amina and Joseph" (32 to 47 seconds)

  Wait, I need to check the actual titles provided in the video tile. The titles are:
  - t1 "Amina and Joseph" (0 to 5 seconds)
  ...
  ```
  The reply then repeats "Actually, the titles are:" until it runs out of room.
- **(c) Why it failed.** The model's own loop: it ran away before any answer. The grader is right ("the answer does not
  say it shows for the first 5 seconds").
  - Nothing in what Lantern showed is wrong, and the title's line holds the answer (0 to 5).
  - `cached: 0` and promptMs 9,880 on that round (the first question after a change of prompt) are the cache order's
    (L5, s1), not this.
- **Evidence.** One row once. The 9B passes the other look rows of both sets, and the reviewers' fixtures hold right
  answers to this question.
  - The 9B begins "From my own knowledge:" on 4 of its 8 look replies: this one, and look-video, look-sheet and
    look-sheet-b, which passed. CHAT_OWN_KNOWLEDGE / AI_DOORS already treat that prefix on a door answer, so it costs no row.
- **Fix: none. Leave it failing.**
  - No line Lantern could show or read would end a model's loop, and the answer was in front of it. Changing the
    prompt for one run-away is the "one row once" CLAUDE.md warns against.
  - If it recurs on the 9B with the same reply, two things are worth measuring:
    - the door's look block placed last in the system prompt (s1's cache order may move it anyway);
    - "Its titles, each with when it shows (seconds from the start of the film):" as the titles' heading, as the
      clips have.

## Orders

No two orders own the same module. d1 and d2 each create one small module, and d3 and d4 each edit one small
existing module. None depends on another: they can be built in any order, and each test passes with or without the
others (each guard compares only replies none of the four changes).

---

### Order d1: the block's first line shown as the open thing's name; a handed line goes back alone

**Rows:** door-pdf-keep-turn, door-pdf-front-number (and the second message of door-sheet-sort-b).

**Root cause.**
- (1) AI_DOOR_ACT `guide()` (src ~71505) shows `MAKE <KIND>: <what you are changing, in a few words>`, and the
  no-block re-ask (~71750) shows the same. The likeliest thing a 9B, a 2B or a 0.8B writes there is the first change
  ("what you are changing"). Under it stand more lines, so the header is taken for a name and that change is lost
  without a word.
- (2) AI_DOOR_ACT's door action `fixHint` drops the door's list only when every problem matches
  `/The line: |Its line is written: |the line is |put this line|write which one|write its number/`. The door commands
  hand their line as "... the line is: sort A2:C6 by B down" (colon), which does not match, so the list follows the
  handed line (rule 3 broken).

**Owns:** a new module **AI_DOOR_HEADER** (estimate 1,000 to 1,400 tokens). AI_DOOR_ACT is ~7,300 tokens and is not
edited.

```
// MODULE: AI_DOOR_HEADER - START
// Depends: AI_DOORS (Lantern.aiDoors), AI_DOOR_ACT (the door actions "door-<id>" in Lantern.aiActions; Lantern.chatNoBlock) -- feature-detected
// Exports: none
// (placed straight after AI_DOOR_ACT - END)
```

**Behaviour wanted.**

1. **The first line shown.** With `D.onAdd(fn)` (it runs for doors already added and for later ones, after
   AI_DOOR_ACT's own listener), find the action `a` in `Lantern.aiActions` with `a.id === "door-" + d.id`. Mark it
   (for example `a.headerShown = true`) so it is wrapped once. Wrap `a.promptFor(question)`:
   - Take the original's lines (an array; keep it an array).
   - Where a line is exactly `"MAKE " + d.kind + ": <what you are changing, in a few words>"`, put
     `"MAKE " + d.kind + ": " + nameFor(d)` in its place. Change nothing else.
   - `nameFor(d)`:
     - `th = D.thing(d)`. With no thing, return the placeholder unchanged; leave the line as it is.
     - Take the first `“...”` (1 to 80 characters, no line break) in `d.describe(th)[0]`. That is
       “Pump manual.pdf”, “Wedding”, “Class marks”: the name Lantern already shows.
     - If there is none, or the name reads whole as one of the door's lines (`L.aiDoorRead.line(d, name)` gives a
       `cmd` and no `problem`; a PDF called "delete pages 2"), use `"changes to the " + d.thing`.
     - Never put `<` or `>` in the name: a name with either gets the fallback too.
   - `a.prompt` (the bare guide, with no thing) is not changed.
2. **The block asked for again.** Wrap each function present in `Lantern.chatNoBlock` at load (keep each one's place
   and its `this`).
   - When its result has a `kind` that is a door's kind and its `prompt` contains
     `"MAKE " + kind + ": <what you are changing, in a few words>"`, put the same `nameFor(door)` there.
   - Other results pass through untouched (MUSIC_CHAT's, AI_NO_BLOCK's).
3. **A handed line goes back alone.** Wrap `a.fixHint(b, made, question)`.
   - When `made.problems` is not empty and every problem matches `/\bthe line is: /i` or the original's regex above,
     return `[]`.
   - Else return the original's result.

**Sentences.**
- The prompt line is `MAKE PDF EDIT: Pump manual.pdf` (then `<one line for each change>`, `END`).
- The re-ask is "... Its first line is:\nMAKE PDF EDIT: Pump manual.pdf\nthen one line for each change, then END."

**Must NOT change.**
- How any block is read. The header is never read as a change when lines stand under it, and is read there when no
  line does, as now:
  - `MAKE PDF EDIT: delete pages 4` / END passes;
  - the 9B's two failed replies are read exactly as now (they still fail: this order changes what is shown, not how
    it is read).
- A block that copies the old placeholder (`MAKE PDF EDIT: <what you are changing, in a few words>` over its lines)
  is still read: AI_DOOR_READ_TITLED's guard stays.
- The 45 passing make rows in the fixture, as `guardNow` says.
- A problem with no line of its own still gets "The lines Lantern can carry out here for this:" and the lines
  (tests/ai_doors.js:225).
- The plan's title on the Apply card and Undo stays whatever the model wrote. If it copies the name, the card reads
  "…to change the PDF: Pump manual.pdf". How that looks is Adam's to judge.

**Test:** `node tests/door_rows_header.js`. On the untouched source: 10 passed, 11 failed.

**Known test to update (the lead's, not the worker's):** `tests/ai_doors.js:110` asserts
`MAKE VIDEO EDIT: <what you are changing, in a few words>` in the video prompt. It becomes `MAKE VIDEO EDIT: Harvest`
(that test's film).

**Worker reads:**
- CLAUDE.md: "How Lantern and the AI share the work" (rules 1, 3, 4), "Doors" (the bullets on one answer for every
  door, and on what goes back with a refusal), and the header rules in `src/lantern.inner.html` (ES5; `“` written
  as an escape).
- agent/DOORS.md, "What the small models' first runs added" (the change on the block's first line).
- Contract cards: AI_DOOR_ACT, AI_DOORS, AI_DOOR_READ_TITLED.

**Not measured.** Whether the 9B, the 2B and the 0.8B now write their first change on a line of its own. Only a
bench run shows that. If they still write it after the name (`MAKE PDF EDIT: Pump manual.pdf keep pages 1-4`) or in
place of it, the next step is QUEUE.md's "door's first line, by asking and not by doing" (send the block back once),
measured on these rows.

---

### Order d2: the film's last N seconds said with a question that puts words on them

**Row:** door-video-title-b.

**Root cause.**
- Asked for words on a film's last N seconds, the model must work out the start (length - N) itself. The 9B got it
  wrong (42 for 44).
- Lantern knows the length as it showed it, and the Video door has no `about()` (the PDF and Sheets doors have one:
  AI_DOORS `D.seen` adds `door.about(thing, question)`'s lines after `describe`).

**Owns:** a new module **AI_DOOR_VIDEO_ABOUT** (estimate 1,000 to 1,400 tokens).

```
// MODULE: AI_DOOR_VIDEO_ABOUT - START
// Depends: AI_DOORS (Lantern.aiDoors), AI_DOOR_VIDEO (the "video" door) -- feature-detected
// Exports: none
// (placed straight after AI_DOOR_VIDEO_CMDS - END)
```

Register with `D.onAdd(function (d) { if (d.id === "video") ... })`. If the door already has an `about`, call it first
and add to its lines.

**Behaviour wanted.** `about(thing, question)` returns one line, or none.

1. In the question, find a phrase
   `\b(?:last|final|closing)\s+(N)\s+(?:seconds?|secs?)\b`, where N is digits (a decimal point allowed) or a number
   word from one to twenty, or thirty.
   - Exactly one such phrase, or nothing is said.
2. The clause that holds it (split the question at `.`, `;`, `!`, `?`, `, `, ` and `, ` then `) must put words on the
   film:
   - it has a verb of putting, `/\b(?:put|add|place|show|write|display|type)\b/i`, and a word for words,
     `/\b(?:words?|title|caption|text|credits?|message|label|heading)\b/i`;
   - and none of `/\b(?:fade|trim|cut|mute|remove|take|delete|keep|speed|split|dissolve|silence)\b/i`.
   - In the row: "Take the title off my video" is one clause and "put the words The End on its last 3 seconds" is
     another. Only the second is read.
3. Nothing is said when:
   - the question says `clip`, or holds `t\d+` or `s\d+`;
   - the question names any clip's or sound's file name (with or without its ending, as a whole word: "vows", "dance",
     "vows.mp4");
   - right after the phrase comes `of` + anything but `my|our|the|this` + `video|film|movie` ("the last 3 seconds of
     clip 2", "of the vows").
4. The length is the one Lantern showed: `/, ([\d.]+) seconds long\.$/` on `d.describe(thing)[0]`.
   - Nothing is said when `d.describe(thing)` has a line beginning "The picture ends at" (sound plays past the picture:
     the film's end is not one time), or when N >= the length.
5. The line (a fact about the film, no instruction):
   `The film’s last 3 seconds are from 44 to 47.`
   - The start is `Math.round((length - N) * 100) / 100`, written as JavaScript writes the number (no trailing zeros).
   - The end is the length as shown.
   - N of 1 reads "last 1 second is from".

**Must NOT change.**
- Any line's reading. The model's `title "The End" at 42 for 3` is still done at 42 (and the bench still fails it).
- `at 44 for 3` and `at end for 3` both pass.
- Nothing is said for the other video questions of both sets:
  - trim-b, "Take the last 5 seconds off my video": `trim end 5` is its line;
  - order-fade, "fade ... over its last 2 seconds": `fade out 2`, and a fact of two times could become "fade out 22";
  - title (first 4 seconds), keep-b, swap-dissolve-b.
- Nothing is said for a look question ("What is on the last 3 seconds of my video?").
- The sheet and PDF prompts. The 19 passing video rows in the fixture, as `guardNow` says.

**Test:** `node tests/door_rows_video_end.js`. On the untouched source: 22 passed, 6 failed.

**Worker reads:**
- CLAUDE.md: rules 4 and 7 (a line handed to a model to copy is filled only when the question asks for what it
  gives), "Doors" ("Last and first are numbers too: the last as it was shown").
- agent/DOORS.md ("Lantern looks up what the question's own words can find (`door.about`)").
- Contract cards: AI_DOORS (`seen`), AI_DOOR_VIDEO (`describe`, the door object), AI_DOOR_VIDEO_CMDS (the title
  command, `at end`).

---

### Order d3: the sort's way shown as words to fill, and a way against the question's sent back with its line

**Row:** door-sheet-sort-b.

**Root cause.**
- AI_DOOR_SHEET_SORT's command shows `sort <cells> by <column letter>` under "(add the word down for largest
  first)". The one word for a way that a model sees is "down", and the 9B wrote it for "lowest first".
- Nothing compares the line's way with the way the question names, so Lantern's own handed line for the wide sort
  (`run`, the `wide` error) carried the model's wrong `down`, and the 9B copied it.

**Owns:** **AI_DOOR_SHEET_SORT** (~1,731 tokens). It only reads S.sortAim (AI_DOOR_SHEET_SORT_AIM, ~1,384) and
S.WAY / S.sortRefuse / S.sortPre (AI_DOOR_SHEET_SORT_WORDS, ~1,207); it does not edit them.

**Behaviour wanted.**

1. **The command's strings.**
   - `line: "sort <cells> by <column letter> <smallest first or largest first>"`
   - `means: "to put the rows of a range in order by one of its columns, smallest first (A to Z for words) or largest
     first"`
   - `args`, `fits`, `refuse`, `pre` and `trail` are unchanged. The `way` arg already reads "smallest first",
     "largest first", "lowest first", "highest first", "ascending", "descending", "up" and "down". A model that copies
     `smallest first or largest first` gets the existing "the line says two ways" refusal.
2. **The question's way.** In `run(w, a, ctx)`, only when `ctx && ctx.question && !ctx.real`. Let `q` be the question
   in lower case.
   - `qWay = "up"` when q matches
     `/\b(?:lowest|smallest|least|fewest|cheapest|earliest|shortest|worst|poorest)\b(?:\s+[a-z]+){0,2}?\s+first\b|\bascending\b|\bincreasing\b|\ba\s*(?:to|-)\s*z\b|\b(?:low|small)(?:est)?\s+to\s+(?:high|big|larg)\w*/`.
   - `qWay = "down"` when q matches
     `/\b(?:highest|largest|biggest|greatest|most|dearest|best|longest|latest|newest)\b(?:\s+[a-z]+){0,2}?\s+first\b|\bdescending\b|\bdecreasing\b|\bz\s*(?:to|-)\s*a\b|\b(?:high|big|larg)(?:est|e|gest)?\s+to\s+(?:low|small)\w*|\breverse\s+alphabetical/`.
   - Remember the matched words as written (for example "lowest first") for the sentence.
   - `qWay = null` when:
     - both or neither match;
     - q matches `/\bthen\b|\bat the (?:top|bottom)\b|\bon top\b|\bat the end\b|\b(?:oldest|eldest|youngest)\b/`;
     - `a.way` is "old" or "young".
   - The line's way is `a.way === "down" ? "down" : "up"`. When `qWay` is null or equal to it, carry on exactly as
     now.
3. **A way against the question's** goes back once.
   - Call `S.sortAim(w, copy of a with way: qWay)` (it only reads). If it throws, throw its error unchanged: its own
     handed line is then written with the question's way.
   - Else build the line: `sort <rows> by <col(st.ci)> <smallest first|largest first>`, where `<rows>` is `name(st.wide)`
     when `st.wide`, else `name(st.R)`.
   - Throw `new Error(...)` with exactly:
     - wide: `that would sort B2:B6 alone and leave the rest of each row where it is; and the question asks for the
       lowest first, which down does not give (down puts the largest first): the line is: sort A2:C6 by B smallest
       first`
     - not wide: `the question asks for the lowest first, which down does not give (down puts the largest first): the
       line is: sort A2:C6 by B smallest first`
     - a line with no way word, against a question that asks for the highest first: `the question asks for the highest
       first, which a sort with no word after it does not give (it puts the smallest first): the line is: sort A2:D6
       by B largest first`
   - The words in the sentence: "lowest first" is the question's matched words. "down" is the line's way word as
     written (for "descending", "descending").
   - AI_DOOR_ACT puts the line in front: "“sort A2:C6 by B down”: the question asks ...".

**Must NOT change.**
- The 9B's set A `sort A1:D5 by C down` for "dearest first" passes, said as now.
- `sort A2:D6 by B`, `... lowest first`, `... ascending` and `... up` for lowest first pass with nothing sent back.
- No send-back for its way where the question names no single way:
  - no way word;
  - "so the highest mark is at the top";
  - "with the lowest mark at the bottom";
  - "lowest first, then by English highest first";
  - oldest or youngest (the column decides, as now).
- `sort B2:B6 by B` for lowest first still goes back exactly as now ("To keep each row together the line is: sort
  A2:C6 by B").
- Apply (ctx.real, no question) never sends a line back.
- The other handed lines (SORT_WORDS, SORT_AIM) keep "down".
- The said sentence ("Sorted A2:C6 by column B, smallest first (A to Z for words).") does not change.
- Every passing sheet row in the fixture (14), as `guardNow` says.

**Test:** `node tests/door_rows_sort_way.js`. On the untouched source: 16 passed, 6 failed. Also run
tests/ai_doors.js, bench_1284.js, bench_1285.js, review6_doors_1284.js and review8_doors_1285.js. Their sort cases
must read as before, except where a case's question names a way its line contradicts: list each one, and do not
change the fixture to fit.

**Rule that reads (the question) and sends back: yes, a reviewer** (CLAUDE.md "Evidence": a new rule is tried by
someone who did not write it).

**Worker reads:**
- CLAUDE.md: rules 3 and 7, "Doors" ("What goes back with a refusal is the reason and the line to write"; "A list in a
  line ... is where wrong readings hide").
- agent/DOORS.md ("The line handed back for a sort ...").
- Contract cards: AI_DOOR_SHEET_SORT, AI_DOOR_SHEET_SORT_WORDS, AI_DOOR_SHEET_SORT_AIM, AI_DOOR_ACT (how a thrown
  message becomes a problem: `/the line is: /` puts the raw line in front).

---

### Order d4: a new row's cells shown as what they hold; its own first cell's name in front read, and said

**Row:** door-sheet-add-row-b.

**Root cause.**
- AI_DOOR_SHEET_ADD shows `add row <its cells, split by | >` (and `insert row <row number> <its cells, split by | >`).
  "Its cells" reads as the cells' names, and the 9B put the name of the new row's first cell in front:
  `add row A7 | Femi | 81 | 64`.
- `cellsOf` types every piece, so A7 got "A7" and the row moved one column right (64 under Total).

**Owns:** **AI_DOOR_SHEET_ADD** (~1,539 tokens).

**Behaviour wanted.**

1. **Strings.**
   - add row: `line: "add row <what each cell holds, split by | >"`.
   - insert row: `line: "insert row <row number> <what each cell holds, split by | >"`.
   - `means`, `args` and `say` are unchanged.
2. **A name in front, read** (add row and insert row, in `run`, after `cellsOf`).
   - Let `first` be the new row's first cell: `col(c0) + (r + 1)` for add row (where the row is put), and
     `col(c0) + a.row` for insert row (the row as shown).
   - The first piece is read as that cell, taken off and said, when ALL of these hold:
     - **(i)** The first piece (trimmed, case-insensitive) is `first` exactly, or `first` followed by `:` or `=` or
       white space and then more text (that text stays as the first value), or a range `first:X<same row>` along the
       new row whose width equals the number of values left.
     - **(ii)** At least one value is left.
     - **(iii)** No cell of the sheet (`w.doc.cells`, as SORT_AIM's review-8 guard does) holds a value that is, or
       begins with, a cell-like name (`/^\$?[A-Za-z]{1,2}\$?\d{1,4}(?:\s|$)/`: a bin A4, an M8 nut, a heading Q2).
   - The sentence gets, after the run's own sentence (inside its last full stop, as below):
     ` (A7, written first in the line, is the cell the new row starts in: Lantern did not type it.)`
3. **Another row's cell in front goes back.** When (ii) and (iii) hold, the first piece is exactly a cell name in
   column `col(c0)`, and its row is not the new row's: throw
   `the new row goes in row 7, under the last row, and its cells are written without their names: the line is: add
   row Femi | 81 | 64`.
   - The line is the same values without the name, joined by " | ".
   - For insert row: `... the new row goes in before the row shown as 7, and its cells ...: the line is: insert row 7
     Femi | 81 | 64`.

**Sentences** (exact, from the test):
- `Put a new row in row 7: A7 Femi | B7 81 | C7 64. (A7, written first in the line, is the cell the new row starts in: Lantern did not type it.)`
- `“add row A8 | Femi | 81 | 64”: the new row goes in row 7, under the last row, and its cells are written without their names: the line is: add row Femi | 81 | 64`

**Must NOT change.**
- `add row Femi | 81 | 64` gives "Put a new row in row 7: A7 Femi | B7 81 | C7 64." as now.
- On a sheet where any cell holds a cell-like value, the line is typed as written, as now:
  - bins A4 to A6 with `add row A5 | screws | 12`, and with `add row A8 | ...`;
  - "M8 nut" with `add row A4 M10 washer | 20`;
  - headings Q1, Q2.
- `add row A7` alone, with nothing after it, is as now.
- `typed()` and `TOSHEET` are untouched: what is to be typed is typed as written (DOORS.md).
- Every passing sheet row in the fixture, as `guardNow` says.

**Test:** `node tests/door_rows_add_row.js`. On the untouched source: 9 passed, 8 failed. Also run tests/ai_doors.js,
bench_1284.js, bench_1285.js, review6_doors_1284.js and review8_doors_1285.js (their add-row and insert-row cases).

**Rule that reads (takes a piece of the model's line off): yes, a reviewer.** Give the reviewer:
- right replies of its own on sheets of every kind: codes, part numbers, grid references, sheet names like "A4
  paper", dates like "A1 2024";
- add row and insert row in every shape a model might write.

**Worker reads:**
- CLAUDE.md: rule 7, "Doors" ("What is to be typed is typed as written"; "A list in a line ... is where wrong readings
  hide").
- agent/DOORS.md ("A cell written where a column's letter goes ...", review 8).
- Contract cards: AI_DOOR_SHEET_ADD, AI_DOOR_SHEET_CORE, AI_DOOR_SHEET_PUT, AI_DOOR_SHEET_SORT_AIM (the asCell guard
  to copy).

## Modules owned (no overlap)

| order | module | size | new? |
|---|---|---|---|
| d1 | AI_DOOR_HEADER | est. 1,000 to 1,400 tok | new, after AI_DOOR_ACT |
| d2 | AI_DOOR_VIDEO_ABOUT | est. 1,000 to 1,400 tok | new, after AI_DOOR_VIDEO_CMDS |
| d3 | AI_DOOR_SHEET_SORT | ~1,731 tok | edit |
| d4 | AI_DOOR_SHEET_ADD | ~1,539 tok | edit |

## For the lead (not orders)

- **The cache order (s1, L5) and d1.**
  - d1 wraps a door action's `promptFor` and changes one line in place. If s1 moves the door's block within the
    prompt, the two compose: d1 never moves a line.
  - The thing's name now stands on the header line, a few lines earlier than the thing's description, so two prompts
    for different files of the same door share a prefix shorter by about three lines.
- **What a passing row's `said` holds is the person's.** d4 adds a sentence when it reads A7. d1 makes the Apply
  card's title the file's name when a model copies it. Both are seen by a person: Adam's eye.
- **door-look-video-b is left failing** (one run-away, once). The two measurements worth making if it recurs are
  under row 6.
- **Not verified.** No model was run, so every order is "tested with the model's own past replies and with
  stand-ins". Whether the 9B, the 2B or the 0.8B now write the lines shown is for the next bench (set A on GitHub for
  the small models: the two PDF rows and door-sheet-sort are there; set B is Adam's).
