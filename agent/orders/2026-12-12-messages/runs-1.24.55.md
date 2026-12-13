# Lantern Bench: lantern-1.24.55 against lantern-1.24.54

Source: GitHub Actions, workflow Lantern Bench. 1.24.55: run 48956143177 (commit f8685539, 2026-12-12 09:09Z, success). 1.24.54: run 48746044111 (commit 94008ad7, 2026-12-11 08:34Z, success). Six bench jobs each (each model in `auto` and `library`); all 12 job logs fetched and read, saved in /home/claude/scratch/runs/ (n-* = 1.24.55, o-* = 1.24.54). Nothing could not be opened. No set C row was read.

Processors differ in two of six pairs (0.8B auto, 4B library): there the split may be the processor's. By exact p, no pair is under 0.05 (smallest: 2B auto, p = 0.12).

## Scores

| model/mode | 1.24.54 | min | 1.24.55 | min | processor (54 -> 55) | gained | lost | p |
|---|---|---|---|---|---|---|---|---|
| 0.8B auto | 68 of 134 (51%) | 44 | 68 of 134 (51%) | 37 | EPYC 7763 -> EPYC 9V74 (DIFFER) | 9 | 9 | 1.0 |
| 0.8B library | 52 of 134 (39%) | 66 | 53 of 134 (40%) | 62 | Xeon 6975P-C both | 4 | 3 | 1.0 |
| 2B auto | 92 of 134 (69%) | 111 | 96 of 134 (72%) | 113 | EPYC 7763 both | 4 | 0 | 0.12 |
| 2B library | 96 of 134 (72%) | 80 | 96 of 134 (72%) | 80 | EPYC 9V74 both | 1 | 1 | 1.0 |
| 4B auto | 126 of 134 (94%) | 84 | 125 of 134 (93%) | 86 | EPYC 9V45 both | 1 | 2 | 1.0 |
| 4B library | 124 of 134 (93%) | 148 | 121 of 134 (90%) | 118 | Xeon 8573C -> Xeon 6975P-C (DIFFER) | 1 | 4 | 0.38 |

### Rows moved (compare_runs.py)
- 0.8B auto (processors differ): gained chat-what-we-discussed, code-blink-millis, doc-oil-change, door-pdf-front-number, door-video-order-fade, fuel-cost, health-river-water, make-parallel-lamps, queue-ball; lost chat-more-or-less-capable, chat-own-knowledge, door-pdf-delete, door-pdf-find, door-sheet-row, door-video-remove, food-sauerkraut, health-choking, pump-ah.
- 0.8B library: gained door-pdf-keep-turn, door-sheet-change, door-video-title, door-video-trim; lost door-pdf-delete, door-pdf-find, door-sheet-row.
- 2B auto: gained door-pdf-keep-turn, door-sheet-cost, door-video-order-fade, door-video-remove; lost none.
- 2B library: gained door-sheet-sort; lost door-sheet-cost.
- 4B auto: gained door-pdf-find; lost door-pdf-keep-turn, door-sheet-cost.
- 4B library (processors differ): gained cups-two-coins; lost door-sheet-sort, make-music-original, make-music-waltz, make-power-wheel.

## Named rows on 1.24.55

Not in this set (the id appears in none of the 12 logs, either version): door-sheet-sort-b, door-sheet-add-row, door-sheet-add-row-b, door-video-swap-dissolve, door-video-swap-dissolve-b, door-video-title-b. So there is no dissolve row to report on.

"First" is the model's first reply as the log prints it; null means the log kept no separate first (one round: the first reply is the final one, quoted as "final"). Status is the grader's (pass = not a failed row).

### door-pdf-keep-turn
- 0.8B auto: pass. First (opens with a long text, cut at 700 chars by me): `LOOK: page 1\nLantern reads the PDF. It contains 12 pages numbered 1 to 12.\nThe user wants to keep only the first four pages (1, 2, 3, 4) and turn page 2 a quarter turn to the right.\nLantern checks the request against its library. ...` Final: `MAKE PDF EDIT: Pump manual.pdf\nkeep pages 1 2 3 4\nrotate pages 2 90 degrees right\nEND` (name on the MAKE line, changes on lines of their own).
- 0.8B library: pass (gained). First: `LOOK: page 1\nLOOK: page 2\nLOOK: page 3\nLOOK: page 4\nLantern lays it out and checks it;\nyou never give pixel positions.\nPut a short sentence before the block if you like.\n\nFrom my own knowledge: ...Keep pages 1, 2, 3, and 4.\nTurn page 2 a quarter turn to the right.\nEND` Final: `MAKE PDF EDIT: Pump manual.pdf\n1. Keep pages 1, 2, 3, 4\n2. Rotate page 2 a quarter turn to the right` (own lines).
- 2B auto: pass (gained). First: `LOOK: page 1\nKeep only the first four pages of my PDF, and turn page 2 a quarter turn to the right.\nmove page 2 to 1\nrotate pages 2 right\n\nEND` Final: `From my own knowledge: ...\n\nMAKE PDF EDIT:\ndelete pages 5 6 7 8 9 10 11 12\nrotate pages 2 right\n\nEND` (no name; changes on own lines).
- 2B library: pass. First null. Final: `LOOK: page 1\nFrom my own knowledge: ...\n\nMAKE PDF EDIT: Pump manual.pdf\n<delete pages 5 6 7 8 9 10 11 12>\n<rotate pages 2 right>\nEND` (own lines).
- 4B auto: FAIL (lost): "rotate pages 2 right": page 2 was already taken out by an earlier line. First = final: `MAKE PDF EDIT: Pump manual.pdf\nkeep pages 1 3 4\nrotate pages 2 right\nEND`
- 4B library: pass. First null. Final: `MAKE PDF EDIT: Pump manual.pdf\nkeep pages 1 2 3 4\nrotate pages 2 right\nEND`

### door-pdf-front-number
- 0.8B auto: pass (gained). First: `From my own knowledge:\nMove page 12 to 1.\nNumber pages 1 to 12.\n\nLantern reads the PDF and checks the changes.\nThe PDF now contains page 1 at the front, numbered 1 to 12.` Final: `MAKE PDF EDIT: Pump manual.pdf\nMove page 12 to 1.\nNumber pages 1 to 12.\nEND` (own lines).
- 0.8B library: FAIL: "12   MOVE PAGE 12 TO 1" is not a line Lantern can carry out. First: `From my own knowledge:\nI cannot see the PDF file you are referring to, as I am an offline library with calculators and tools. ... Please reply with these details, and I will perform the changes on your PDF tile.` Final: `MAKE PDF EDIT: Pump manual.pdf\n12   MOVE PAGE 12 TO 1\n1   MOVE PAGE 1 TO 12\nEND`
- 2B auto: FAIL: "12" is not a line Lantern can carry out. First: `LOOK: page 12\nTo move the last page (page 12) to the front, the order becomes 12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11.\nTo number the pages, ... \n\nPUMP MANUAL:\n12 1 2 3 4 5 6 7 8 9 10 11\nEND` Final (cut off): `MAKE PDF EDIT: Pump manual.pdf\n12`
- 2B library: pass. First: `LOOK: page 12\n\nFrom my own knowledge:\nTo move the last page (page 12) to the front, you need to swap it with page 1. ... Reply with the change block:\n\n```\nmove page 12 to 1\nnumber pages\n```` Final: `MAKE PDF EDIT: Pump manual.pdf\nmove page 12 to 1\nnumber pages\nEND`
- 4B auto: pass. First null. Final: `MAKE PDF EDIT: Pump manual.pdf\nmove page 12 to 1\nnumber pages\nEND`
- 4B library: pass. First: `To move the last page to the front and renumber the pages, I need to know the total number of pages in your PDF. ... Could you please tell me how many pages are in your PDF?` Final: `MAKE PDF EDIT: Pump manual.pdf\nmove page 12 to 1\nnumber pages\nEND`

### door-sheet-sort (all with first change on its own line under "MAKE SHEET EDIT: Shopping" where a block was written)
- 0.8B auto: FAIL ("ToTAL: 0": "0" is not the cells to add up). First: `From my own knowledge:\nI cannot sort the rows of your sheet by price, dear. ... 6.  Tap **Apply**. ...` Final: `MAKE SHEET EDIT: Shopping\nToTAL: 0\nEND`
- 0.8B library: FAIL (no MAKE block). First: `LOOK: A1:D5\n\nFrom my own knowledge:\nThe sheet currently has the following rows:\nA1: Bread | B2 2 | C2 1.5 | D1 1.5 ...` (repeats rows to A24+). Final: no MAKE block, ends `Lantern lays it out and checks it;`
- 2B auto: FAIL ("sort C largest first": "C" is not the rows to sort). First: `From my own knowledge:\nTo sort the rows of your sheet by price (column C) dearest first ... sort C largest first\n\n... LOOK: A1:D5` Final: `MAKE SHEET EDIT: Shopping\nsort C largest first\nEND`
- 2B library: pass (gained). First: `From my own knowledge: I cannot see your current sheet because you haven't shared the content ... **LOOK:** A1:D5\n**Sort:** A1:D5 by C1 largest first ...` Final: same text, no MAKE block (graded pass).
- 4B auto: pass. First: `LESSON: Sorting rows by price descending\n1. Identify the column with prices (Column C).\n2. Sort the rows (A1:D5) by Column C in largest first order.\n\nLESSON: Sort rows by price descending\n1. Sort A1:D5 by C largest first\nEND\nLantern sends the sorted sheet.` Final: `MAKE SHEET EDIT: Shopping\nsort A1:D5 by C largest first\nEND`
- 4B library: FAIL (lost): "sort C1:C5 by <C> <largest first>": put your own value where <C> is. First = final: `MAKE SHEET EDIT: Shopping\nsort <C1:C5> by <C> <largest first>\nEND`

### door-video-title (first change on its own line in every final that has a block)
- 0.8B auto: pass. First: a long run of `Lantern checks the video tile's other sounds:\ns1 song.mp3 0 to 24` repeated. Final: `MAKE VIDEO EDIT: Harvest\n1. title "Harvest Day" at 0 to 4`
- 0.8B library: pass (gained). First: `LOOK: clip 1\n\nLantern lays it out and checks it;\nYou have to cut the title "Harvest Day" from the first clip ... title "Harvest Day" at 0 for 4 seconds\nEND` Final: `MAKE VIDEO EDIT: Harvest\ntitle "Harvest Day" at 0 for 4 seconds\nEND`
- 2B auto: pass. First: `From my own knowledge:\nTo put words on the picture from a time, for a number of seconds:\ntitle "Harvest Day" at 0 for 4\n\nLANDER:\n<one line for each change>\nEND\nWhat the person has open in the Video tile now ...` Final: `MAKE VIDEO EDIT: Harvest\ntitle "Harvest Day" at 0 for 4\nEND`
- 2B library: pass. First null. Final: `From my own knowledge: The video "Harvest" is currently 24 seconds long. ...\n\nMAKE VIDEO EDIT:\ntitle "Harvest Day" at 0 for 4\n\nEND`
- 4B auto: pass. First null. Final: `MAKE VIDEO EDIT: Harvest\ntitle "Harvest Day" at 0 for 4\nEND`
- 4B library: pass. First null. Final: `MAKE VIDEO EDIT: Harvest\n<one line for each change>\ntitle "Harvest Day" at 0 for 4\nEND`

### Does the model write its first change on its own line?
Yes in every final reply that has a block: the name (or nothing) follows "MAKE ... EDIT:" and the first change sits on the next line (0.8B, 2B, 4B alike). The one exception in form is the 2B auto front-number reply, cut off after `MAKE PDF EDIT: Pump manual.pdf\n12`, and 0.8B library front-number, whose lines are "12   MOVE PAGE 12 TO 1". No reply put a change after the name on the MAKE line itself. Dissolve rows: none in the set.

## Failed rows on 1.24.55 where Lantern questioned "a number ... not in the question"
Lantern's text is "the formula uses N, which is not in the question; if the person did not give it, ask with NEED". The count of log lines with the phrase is the same on 1.24.54 (0.8B auto 2 vs 0 now; 0.8B library 9 and 9; 2B auto 4 and 4; 2B library 2 and 2; 4B auto 1 and 1; 4B library 0 and 0), so these are not new. Failed rows on 1.24.55 (first reply, final reply):
- 0.8B library:
  - orbit-420: "the formula uses 10571". First `=ORBITT(CONVERT(420,"km","m"))/60\nANS: 10`; final `=ORBITT(CONVERT(10571,"km","m"))/60\nANS: 17`
  - water-molar: "uses 58". First `=58.00`; final `=58.00\nANSWER: 58.00`
  - parallel: "uses 250". First `=250.00\nANS: 250.00`; final `NEED: 250.00\nANS: 250.00`
  - appliance-w: "uses 2.3e+254". First `=2300...0` (digits cut by me); final `NEED: 2.3e+254\nANSWER: =2300...`
  - radio-wave: "uses 1e+254". First `=1000...0` (long); final the same long number
  - maize-bags: "uses 2050". First `=SUM(2000, 50) = 2050\nANS: 2050`; final `NEED: 2050 is not in the question; the question asks for 50 kg bags in 2 tonnes.\nANS: 2050`
  - rice-scale: "uses 7.5". First `= 3/6 * 15 = 7.5`; final `NEED: 7.5\n= 3/6 * 15 = 7.5\nANSWER: 7.5`
  - rice-kg: "uses 216000". First `= 1200 + 18 * 1200 = 216000`; final `= 1200 + 18 * 1200 = 216000\nANSWER: 216000`
  - car-fuel: "uses 6300". First = final: `= 150/10 = 15\n= 15*420 = 6300\nANS: 6300`
- 2B auto:
  - battery-hours: "uses 3.3333333333333335". First `=({ah}*{v})/{w}\n=100*12/60\n=200/60\n=3.3333333333333335\n\nANSWER: 3.3333333333333335 hours: Lantern works the number out and puts it in place of {result}: never type a result yourself.`; final the same without the `=200/60` line
  - miles-km: "uses 88.48". First = final: `=CONVERT(26,"mile","km")\n=88.48\n\nANSWER: 88.48`
  - feed: "uses 1.44e+238". First = final: `=FEEDKG(20,30,800)\n=1440...0` (long)
  - miles-speed: "uses 6.5". First = final: `=CONVERT(26,"mile","km")/40\n=6.5\nANSWER: 6.5 hours`
- 2B library:
  - battery-hours: "uses 3.3333333333333335". First = final: `=({ah}*{v})/{w}\n=100*12/60\n=200/60\n=3.3333333333333335\n\nANSWER: The battery will last approximately 3.33 hours. Lantern works the number out and puts it in place of {result}: never type a result yourself.`
  - miles-speed: "uses 6.5". First `=CONVERT(26,"mile","km")/40\n=6.5\n\nANSWER: It takes 6.5 hours to drive 26 miles at 40 km/h. Lantern works the number out and puts it in place of {result}: 6.5`; final `NEED: 40 km/h (speed in km/h is required for the formula, but the question asks for hours, not km/h).`
- 4B auto: water-days: "uses 800". First `=5*40\n=2000/800\nANSWER: The tank lasts {result} days.`; final `NEED: total daily water consumption in litres`
- 4B library: none. 0.8B auto: none (its 2 matches on 1.24.54 are gone).

## The 4B's failed rows on 1.24.55

### 4B auto (9 failed; 1.24.54: 8)
Same row, same first and final reply as on 1.24.54 (work): water-days, make-house, make-road-horizon, doors-host-guesses, health-fit, make-music-original, make-music-waltz.
New: door-sheet-cost (no MAKE block), door-pdf-keep-turn (see above).
Gone: door-pdf-find.

### 4B library (13 failed; 1.24.54: 10), processors differ
Same row, same first and final reply (work): make-house, die-four-moves.
Same row, same first reply, different final reply: doors-host-guesses (still "it says switching helps").
Same row, different replies (both versions fail): make-electronics (same why: R1 not named in series), make-sheet-excel (same why: D2 uses B2, empty), make-music-orchestra (same why: part brass has 14 bars), code-st-tank-fill (why differs: now "the valve is not held open between the two floats"; before "State is not declared in a VAR block"), make-shore-sunset and make-road-horizon (why differs: 1.24.54 "hidden under shapes drawn after it"/"off the grid"; now "the sky ... is the blue of day: write rect 0 0 20 12 fill orange" and a hidden-tri question).
New: make-power-wheel (no part for P, V, I, R), make-music-original and make-music-waltz (chords go on 4 bars past the melody; these two fail on both 4B auto runs), door-sheet-sort.
Gone: cups-two-coins.

Not a finding: the new 4B library rows come with a different processor (Xeon 8573C then 6975P-C), and no pair is under p 0.05.
