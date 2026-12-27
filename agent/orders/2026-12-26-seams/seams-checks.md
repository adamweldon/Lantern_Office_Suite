# Checks to write before the orders of seams-orders.json start

Five orders, no new module, no `after`. Owners: k1 RES_FLOOR, t1 PDF_TEXT, t2 AI_DOOR_PDF, s1 VOICE_CHAT, g1 GUIDE_VOICE and
GUIDE_TEXT_READER (g1 is not in the ruling: it keeps the help true; drop it if a found lesson moves).
"Trial" below: the sub-lead put the rulings into a copy outside the repository and ran the suites on it. It is evidence that they can
be built, not a review; the copy is not handed on.

Real sizes, markers included (limit 10,000): RES_FLOOR 8,211 (trial 9,389); VOICE_CHAT 9,159 (trial 9,447); GUIDE_VOICE 7,823;
GUIDE_TEXT_READER 5,767; RES_SIGNS 8,869, not touched. PDF_TEXT 45,678 and AI_DOOR_PDF 33,907 are edited in place.

Names in the page: the figure test is `R.figure`, its list `FIG` (RES_FLOOR). `R.letters`, `R.refuses`, `R.floor` are in RES_FLOOR
too, so K, H, G and O have one writer. RES_SIGNS (it turns a black circle into ", ") is not involved: R.figure looks at the raw text.
`ownLetters` has one reader, `readSection` in TEXT_READER_DOCS. PDF_VIEW's `api.textOf` hands PDF_TEXT's result on whole, so
`nameless` reaches the door with no change there. What Talk listens to is `now` in VOICE_CHAT; `drop()` lets go of the microphone.

## The contract between t1 and t2

`Lantern.pdf.pageText(pdf, i)` gains `nameless`: a whole number, 0 or more, always there. Missing counts as 0.

## Where to put them

- One new file, `tests/voice_seams_1268.js` (name it after the real version), sections k1, t1, t2, s1, with its line in `tests/run_all.js`.
  Loading patterns: `tests/voice_kit_1267.js` (`K.engine()`, `K.page(...)`, `K.rules([...])` for size, ASCII and ES5),
  `tests/review6_voice_whole_1267.js` (`X.engine()`: words that reach R.synthesize), `tests/review7_voice_cuts_1267.js` (`pdf([...])`
  makes a PDF with letters its file does not name), `tests/review3_voice_lib.js` (`M.page`, `s.type`, `s.speak`, `s.last`, `w.live()`),
  `tests/fixtures/liftstation_review1_1230/load.js` (the whole page in jsdom; set `w.DecompressionStream`).
- `foreman.probe.js`, section `voice`: one line, `r.seams`, on the outcome of `R.refuses` for a control character, a half circle, two
  hands and one hand, held to letters / figures / figures / read. `init --force` after it is written. It is the only probe key meant to
  move; the lines there today do not.

## k1

letters = `R.letterLine`, figures = `R.floorLine`, read = "" from `R.refuses`.

| handed over | expected |
|---|---|
| "Give the child \u0005 mL now"; the same with U+0000, 0001, 0008, 000E, 001F, 007F, 0080, 0085, 0096, 009F | `R.letters` true; letters |
| "Boil it.\tRest.\r\nStir.\u000bWait.\u000cEat." | read |
| "Give the child \u20e3 mL", "a\u20e3", "\u20e3" at the start, " \ufe0f\u20e3" | letters |
| "Press #\ufe0f\u20e3 now", "Press *\u20e3 now" | read, as today |
| "5\ufe0f\u20e3" | figures, as today |
| "Take X tablet at night", X each of U+25D0-25D7, 25DC-25E1, 25F4-25F7, 2580, 2584, 258C, 258E, 2590, 1F313, 1F317 | figures |
| "Take X now", X each of pill, drop, spoon, syringe, three medals, 1F522, 1F3B1, U+2673 to U+2679 | figures |
| "Use X now", X U+1F4C5, U+1F4C6 (calendars), U+267B, U+2672, U+1F3C5 (a medal with no number) | read, as today |
| two clapping hands together; with a space between; in two skin tones; "\u2764\ufe0f\u2764" | figures |
| "Give \u25cf\u25cf\u25cb drops", three stars U+2605, U+25B6 twice, U+274C twice, U+2757 twice | figures |
| the flag of Barbados (U+1F1E7 twice), of the USA, two different flags | read |
| the same flag twice | figures |
| a family with two men (U+1F468 200D 1F468 200D 1F466) | read |
| "\u25cf Boil it.\n\u25cf Stir it.", "\u2611 Salt\n\u2611 Water", "\u25a0\n\u25a0" | read (a new line parts them) |
| two different faces side by side; "\u26a0\ufe0f Do not drink" | read |
| "\u266a\u266a la la", "\u2500\u2500\u2500\u2500", "\u2192\u2192", "\u2026\u2026" | read |
| `R.speak(new Error("Give the child this. 5 mL now."))`; an object whose toString gives that | only the figures sentence reaches the synthesiser, once |
| an object whose toString gives "Boil it." the first time and "Give 5 mL" after | never a figure handed over |
| `R.floor(["Boil it.", "Rest."])` | the shape and strings of 1.24.67 |
| 60,000 characters of hands joined by U+200D, and of spaces after one hand | an answer in under a second |

By way of: speak, play, a list, script, a cue, an .srt, the lent voice (Writer), `voice.say`; not `R.refuses` alone.
Lantern's own strings (planner's trial over 5,837 literals of the page with an escape in them): 14 changed: button signs
("\u25d1 Adjust\u2026", \u25d0, \u25d1, \u25d4, \u25d7, a bar of full blocks) and marks inside the code. No lesson, guide or message became refused.

## t1

- The four broken PDFs of finding T: the 5 (and the "not") in a font the file does not name (`pdf([...])` of review 7), and with a
  ToUnicode map that names the 5 as U+0005 and as U+0000: `nameless` is 1 (3 for "not"), `ownLetters` 0, `text` the same string as
  1.24.67 gives, no U+FFFD in it.
- The same page with every letter named: `nameless` 0, `ownLetters` as in 1.24.67. A letter named as tab or new line: 0.
- A code with no letter in a layer that is off: 0. In a form the page draws: counted. A blank page: 0.
- `TR.docs.readSection` with a stand-in for `TR.read` and the picture: the broken page takes the picture's text and has no `own`;
  the well-made one keeps `own: true` and its text.
- **What must not move:** over every PDF under `tests/` that opens without a password, `text`, `lines`, `items`, `notes` and `boxes` equal
  to 1.24.67's (keep hashes). In the trial: 528 pages of 315 files, no text moved; of 353 pages with 30 letters or more of their own,
  one becomes a picture (`tests/fixtures/pdf_review3_1240/e_textops.pdf`, page 1, a made page with one glyph name no letter answers to).
- In a browser (one at a time; it draws the page): finding T's own steps end in "5 mL" and "Do not open" in Writer, or a refusal.

## t2

A thing with `api.textOf` standing in: page 1 "Give the child mL now." nameless 1; page 2 "Keep it cool." 0; page 3 "" nameless 4.

- `door.look(th, "page 1")` is exactly: "Page 1 of 3 has letters Lantern cannot read: the text below may lack a word or a number.",
  "Page 1 of 3 reads:", "Give the child mL now."
- "pages 1-3": that line stands before page 1 only; page 3 keeps "Page 3 of 3 has no words Lantern can read (it may be a picture)."
- "page 2", "find child", "all", a thing made by `fromSpec`, and a textOf with no `nameless`: as in 1.24.67, line for line.
- A long page (3,000 letters): the line whole, the text cut as today.

## s1

- Talk, listening, "h" typed: `w.live()` 0 at once, the button says Talk, the line is empty, the last note "Talk was stopped: you are
  typing.", the box "h". Sound after that: the box still "h", nothing sent.
- The same while the browser asks (a yes that comes later: microphone off at once) and while "Working out the words" is shown.
- With Back and forth: the tick off, one note, "Back and forth is off: you are typing. Tick it to go on."
- Still listening after: Shift, an arrow, a click in the box, the box emptied or set to spaces, typing in another box.
- Must not move: words typed before Talk stay and the heard ones join them; typing after the words came; a tap on a heard word; a
  question sent while Talk listens ("Talk was stopped: your question was sent."); opening Chat 20 times adds no listener.

## g1

`tests/voice_help_1267.js`, `tests/lesson_search.js`, the split replay (below): nothing moves.

## Recorded results to change

- `tests/fixtures/review7_1267_voice_cuts/known.json`, 42 rows today. Known-wrong to right, 34 (take them off): 15, 16 (t1); 96 to 100
  and 103 to 105 (G), 106 to 117 (H), 118 to 127 (K), 139 and 145 (O) (k1). Stay known, 8: 101 and 102 (the calendars, by the ruling) and
  240 to 245 (V). The trial gave exactly this: 267 right, 8 known, 0 fail. The line in `tests/run_all.js` says "42 known wrong today": 8.
- Browser rows 284, 285, 286 and 308 of its inputs.json are not replayed by any suite: they want the new checks above.
- `tests/fixtures/foreman_probe.json`: `node tests/foreman_probe.js --keep` only because of the new probe line; see that nothing else moved.
- `tests/fixtures/split_assist_chat/` (old_1.24.67.json): no message to a model should change, so no new record.
- `tests/review3_voice_chat_1267.js`, line 57 ("Talk with words in the box: they stay, the heard ones go in"), types WHILE Talk
  listens. After s1 it still passes, but by waiting in vain and finding only the typed words. Mend the test: type before Talk for that
  row, and add a row for typing while it listens. `tests/review2_voice_chat_1267.js`, line 176, types at random moments: look that some words
  are still heard.

- **Earlier reviewers kept rows as RIGHT that the ruling now refuses** (found in the trial; the ruling goes over them, so they are
  recorded as ruled, with the ruling named, not quietly changed):
  - `tests/review5_voice_whole_1267.js`: rows 1197 (Writer, "★ ★ ★" on a line between two paragraphs), 1316 and 1317 ("He won
    🥇 today"). They go into its `ruled.json` with need "figures", as the third and fourth rulings' rows did.
  - `tests/review4_voice_floor_reading_1267.js`: row a487, "Take your 💊. Rest 🛌.". It has no `ruled.json`: it needs one, or a line in
    the test that names the row and the ruling.
  - The mixed strings of review5 and of `tests/review6_voice_whole_1267.js` put pieces together at random, and now and then the same picture falls
    twice in a row (two warning signs, two hearts): 2 strings by 6 ways in each, graded OVER. Teach their grader that the same picture twice is
    a figure; write that test for the pair by hand, not with R.figure, or it checks nothing.

## The trial's runs

All five rulings in one copy (k1, t1, s1), in node: 25 voice suites (`tests/voice_*_1267.js`, `review*_voice_*_1267.js`) run, and
review 7 beside them. 22 pass whole; review4 (reading), review5 (whole) and review6 (whole) fail on the rows above and on nothing else.
With t2 and g1 added: ai_doors, bench_1284, review6_doors_1284, lesson_search, text_reader, pdf_edit pass, and the split replay says
IDENTICAL. NOT run: any browser test, the foreman's probe, pdf_open, the five PDF reviews, the whole `npm test`; finding T's own steps in
a browser; no reviewer has tried it.

## Right texts that will now be refused

- k1, twice in a row: applause, "\u2757\u2757", "\u26a0\u26a0", "\u274c\u274c", stars of a rating, rows of hearts or faces, a drawn rule of
  U+25AC, a progress bar. Common in messages. One such pair refuses the WHOLE text (a story, a reply, a subtitle file): ask Adam.
  "With a space between" is the sub-lead's reading of "in a row": without it a divider of three stars and two spaced warning signs are read
  as today, but so are three spaced circles on a pill chart.
- k1, one picture: any text with a pill, a drop, a spoon or a syringe as an ornament (a recipe, a watering note); a medal in a
  congratulation; a half circle used as a button's sign or in a face made of signs (U+25E0 twice also refuses).
- k1, control characters: text pasted from a terminal, an old file with U+0085 as its line end or Windows-1252 bytes read as Latin-1
  (U+0091 to U+0097 for quotes and dashes). Such a text says letters, and the person sees nothing odd on the screen.
- The sentence said is "This text has figures", which is not plainly true of two clapping hands.
- t1: a PDF whose only nameless code is a space, a drawn bullet or a large mathematical sign is now read from its picture: slower, and
  the reader of pictures can misread a page whose own words were right. Its text (not only Lantern's voice) then differs in Text Reader
  and Writer, so a device's voice reading that Writer page is handed the picture's words. That follows from the ruling.
- s1: a person who types on purpose while speaking loses what was being heard, and is told.

## Left open by these orders

- t2 tells the model, not the person. A model that repeats the page and leaves the warning out still gives Read aloud "give the child
  mL now". Row 286 is made less likely, not closed.
- LOOK: find can say "No page has the word" of a word whose letters have no name (the ruling: nothing else in the door).
- Words copied by hand from the PDF tile, and Export's .txt and tables, lack the letter too and say nothing. Export's .txt has
  "--- page 1 ---", so Lantern's own voice refuses it; copied words are not held back.
- By the sub-lead's reading and not in the ruling: squares, diamonds and stars half filled (U+25E7-25EB, U+2B12-2B19, U+2BEA, U+2BEB), a
  drop of blood (U+1FA78), sweat drops (U+1F4A6), one filled and one empty circle side by side. Not planned.
- Taken in under "half blocks" and "quarter circles": blocks named by an eighth or a quarter, and the arcs U+25DC-25E1. Cut them from k1
  (3) if that is wider than was meant.
