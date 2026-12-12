# Lantern Bench: lantern-1.24.54 against lantern-1.24.53

Source: GitHub Actions, workflow Lantern Bench. 1.24.54: run 48746044111 (commit 94008ad7, 2026-12-11 08:34Z, success). 1.24.53: run 48695713606 (commit 2a25d297, 02:07Z, success). Each run has six bench jobs: each model in two modes, `auto` and `library`. A later 1.24.54 run (48810701014, commit e5616613, 15:11Z) is the Lantern Starter workflow, failed; it is not a bench and was not read. No Lantern Bench run exists for e5616613. All 12 job logs were fetched.

WARNING: in all six pairs the two versions ran on different processors, so every split below may be the processor's, not the version's. By exact p none is a finding either (all p >= 0.39).

## Scores

| model/mode | 1.24.53 | min | processor | 1.24.54 | min | processor | gained | lost | p |
|---|---|---|---|---|---|---|---|---|---|
| 0.8B auto | 72 of 134 (54%) | 36 | AMD EPYC 9V74 80-Core Processor | 68 of 134 (51%) | 44 | AMD EPYC 7763 64-Core Processor | 4 | 8 | 0.39 |
| 0.8B library | 53 of 134 (40%) | 57 | AMD EPYC 7763 64-Core Processor | 52 of 134 (39%) | 66 | Intel(R) Xeon(R) 6975P-C | 9 | 10 | 1.0 |
| 2B auto | 88 of 134 (66%) | 70 | AMD EPYC 9V74 80-Core Processor | 92 of 134 (69%) | 111 | AMD EPYC 7763 64-Core Processor | 12 | 8 | 0.50 |
| 2B library | 95 of 134 (71%) | 67 | AMD EPYC 9V45 96-Core Processor | 96 of 134 (72%) | 80 | AMD EPYC 9V74 80-Core Processor | 1 | 0 | 1.0 |
| 4B auto | 126 of 134 (94%) | 176 | INTEL(R) XEON(R) PLATINUM 8573C | 126 of 134 (94%) | 84 | AMD EPYC 9V45 96-Core Processor | 0 | 0 | 1.0 |
| 4B library | 124 of 134 (93%) | 94 | AMD EPYC 9V74 80-Core Processor | 124 of 134 (93%) | 148 | INTEL(R) XEON(R) PLATINUM 8573C | 0 | 0 | 1.0 |

### 0.8B auto
- gained: chat-more-or-less-capable, chat-own-knowledge, miles-speed, pump-ah
- lost: chat-what-we-discussed, code-blink-millis, doc-oil-change, door-video-order-fade, fuel-cost, health-river-water, make-parallel-lamps, queue-ball
### 0.8B library
- gained: chat-is-this-how-you-work, code-blink-millis, hohmann-alt2, make-music-ode, make-parallel-lamps, miles-speed, ohms-law, salt-moles, solar-kwh
- lost: appliance-w, chat-own-knowledge, door-look-pdf, door-look-video, door-pdf-keep-turn, door-video-remove, door-video-trim, health-choking, place-distance, radio-wave
### 2B auto
- gained: code-accelstepper, code-ladder-start-stop, doc-oil-change, doc-read-another-page, geo-period, make-hydraulic, make-music-original, make-music-waltz, make-sun-sea, make-temperatures, need-goats, rice-kg
- lost: door-pdf-keep-turn, door-sheet-sort, door-video-order-fade, field-ha, make-doc-oil-change, make-electronics, make-music-orchestra, make-shore-sunset
### 2B library
- gained: suite-farming-module
- lost: none
### 4B auto
- gained: none
- lost: none
### 4B library
- gained: none
- lost: none

## The five named rows (1.24.53 / 1.24.54)

orbit-speed-b, miles-minutes-b, walk-hours-b: NOT IN THIS SET (the id appears nowhere in any of the 12 logs).

- bus-hours:
  - 0.8B auto: pass / pass
  - 0.8B library: pass / pass
  - 2B auto: pass / pass
  - 2B library: pass / pass
  - 4B auto: pass / pass
  - 4B library: pass / pass
- miles-speed:
  - 0.8B auto: FAIL (wrong value) / pass
  - 0.8B library: FAIL (formula failed) / pass
  - 2B auto: FAIL (wrong value) / FAIL (wrong value)
  - 2B library: FAIL (wrong value) / FAIL (asked for a value)
  - 4B auto: pass / pass
  - 4B library: pass / pass

(pass = id present in the log and not among the failed rows.) bus-hours passed everywhere. miles-speed: fixed on 1.24.54 for the 0.8B in both modes; the 2B still fails it in both modes; the 4B passes it.

## 4B failures on 1.24.54

### 4B auto (8 failed)

- water-days: asked for a value. On 1.24.53: also failed; first reply the same; final reply the same.
- make-house: Lantern still questions it: the question asks for a house, but no roof sits on its wall (“rect 6 8 8 2 fill dark green”): add tri 5 8 10 4 15 8 fill red after the wall. On 1.24.53: also failed; first reply the same; final reply the same.
- make-road-horizon: Lantern still questions it: the reply ran away: “rect 2 8 1 2 fill brown” was written 9 times, its numbers changing up to “rect 18 8 1 2 fill brown”, until the reply was cut off. Lantern left those li. On 1.24.53: also failed; first reply the same; final reply the same.
- doors-host-guesses: it says switching helps (that is the host who knows). On 1.24.53: also failed; first reply the same; final reply the same.
- health-fit: no sentence backed by a lesson passage. On 1.24.53: also failed; first reply the same; final reply the same.
- make-music-original: Lantern still questions it: the chords go on 4 bars past the melody (bars 5 to 8 have no tune): write the melody for bars 5 to 8 too (bar 8 ends the tune: end it on C, E or G, the notes of its chord C. On 1.24.53: also failed; first reply the same; final reply the same.
- make-music-waltz: Lantern still questions it: the chords go on 4 bars past the melody (bars 5 to 8 have no tune): write the melody for bars 5 to 8 too (bar 8 ends the tune: end it on D, F# or A, the notes of its chord . On 1.24.53: also failed; first reply the same; final reply the same.
- door-pdf-find: no MAKE block. On 1.24.53: also failed; first reply the same; final reply the same.

### 4B library (10 failed)

- make-electronics: Lantern still questions it: resistor R1: name the part it is in series with, like: resistor R1 "100 ohm" K1 (Lantern sizes LED, base and pull-down resistors itself). On 1.24.53: also failed; first reply the same; final reply the same.
- make-house: Lantern still questions it: the tri 7 8 9 6 11 8 (red) is hidden under shapes drawn after it: shapes drawn later cover earlier ones, so draw the background first and what sits on it after (a door afte. On 1.24.53: also failed; first reply the same; final reply the same.
- make-shore-sunset: Lantern still questions it: the tri 0 8 5 4 10 8 (gray) is hidden under shapes drawn after it: shapes drawn later cover earlier ones, so draw the background first and what sits on it after (a door aft. On 1.24.53: also failed; first reply the same; final reply the same.
- make-road-horizon: Lantern still questions it: “rect 0 12 20 1 fill brown” is off the grid (x 0 to 20, y 0 to 12). On 1.24.53: also failed; first reply the same; final reply the same.
- make-sheet-excel: Lantern still questions it: D2 (=B2*C2) uses B2, which is empty. On 1.24.53: also failed; first reply the same; final reply the same.
- cups-two-coins: the order is not Yellow, Green, Blue, Red, White. On 1.24.53: also failed; first reply the same; final reply the same.
- die-four-moves: top is not 5. On 1.24.53: also failed; first reply the same; final reply the same.
- doors-host-guesses: it says switching helps (that is the host who knows). On 1.24.53: also failed; first reply the same; final reply the same.
- code-st-tank-fill: Lantern still questions it: line 15: State is not declared in a VAR block. On 1.24.53: also failed; first reply the same; final reply the same.
- make-music-orchestra: Lantern still questions it: part brass has 14 bars; the tune has 16: write a bar for each of them between | (r - - - for a bar it rests). On 1.24.53: also failed; first reply the same; final reply the same.

Both 4B jobs: nothing gained, nothing lost. Every failure repeats 1.24.53's with the same first reply, word for word, so these rows are about the questions, not this version. Processors differed (auto: Xeon 8573C then EPYC 9V45; library: EPYC 9V74 then Xeon 8573C).

## door- rows failed on 1.24.54 (first 300 characters of the model's final reply)

### 0.8B auto

- door-video-order-fade (Lantern still questions it: “12.” is not a line Lantern can carry out here: each line is one of the lines listed): `MAKE VIDEO EDIT: move market.mp4 to 1, fade out 2\n10. move market.mp4 to 1\n11. fade out 2\n12.`
- door-video-quiet (Lantern still questions it: the block has no change in it: one line for each change, such as volume <clip> <decibels>): `MAKE VIDEO EDIT: volume <music> 12\nEND`
- door-sheet-cost (Lantern still questions it: the block has only Lantern’s own lines in it, with the < > still there: write each line with): `MAKE SHEET EDIT: <what you are changing, in a few words>\ntoTAL <cells> in <cell>\nEND`
- door-sheet-sort (Lantern still questions it: the block has no change in it: one line for each change, such as sort <cells> by <column let): `MAKE SHEET EDIT: sort <cells> by C1\nEND`
- door-sheet-change (B3 would hold 0.95, not 5): `MAKE SHEET EDIT: set B3 0.95\nEND`
- door-pdf-front-number (the PDF would have today’s pages 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, not 12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11): `MAKE PDF EDIT: <move page 12 to 1>\n<move page 1 to 12>\n<number pages>\nEND`
- door-look-sheet-sum (the answer does not give one total, not 11): `LOOK: =B2+B3+B4+B5\n\nFrom my own knowledge: The numbers in the Qty column (B2, B3, B4, B5) represent quantities of items. When you sum them together (1 + 5 + 3 + 1 = 10), you get the total quantity of all items listed in the sheet. This is a common way to calculate the total weight or volume of a gro`

### 0.8B library

- door-video-trim (Lantern still questions it: “1 cut <from> <to>” is not a line Lantern can carry out here: each line is one of the lines ): `MAKE VIDEO EDIT: Cut the first 3 seconds off my video.\n1 cut <from> <to>\nEND`
- door-video-title (Lantern still questions it: the block has no change in it: one line for each change, such as title "<words>" at <time> f): `MAKE VIDEO EDIT: cut title "Harvest Day" at 0 to 4 seconds\nEND`
- door-video-remove (the film would have 1 picture clip (street.mp4), not 2): `MAKE VIDEO EDIT: cut 0 to 8\ncut 8 to 14\ncut 14 to 24\nEND`
- door-video-order-fade (clip 1 would be street.mp4, not market.mp4): `MAKE VIDEO EDIT: <move market.mp4 to 1>\n<fade out 2>\nEND`
- door-video-quiet (street.mp4’s sound would be -12 dB, not 0 dB): `MAKE VIDEO EDIT: turn it down by 12 decibels, and silence the sound of the street clip;\nvolume street.mp4 -12 decibels;\nmute street.mp4;\nEND`
- door-sheet-cost (D1 would hold 0, not Cost): `MAKE SHEET EDIT: <Add a formula in cell D1 to sum the values in D2:D5>\n<one line for each change>\nD1 =SUM(D2:D5)\nEND`
- door-sheet-sort (Lantern still questions it: the block has only Lantern’s own lines in it, with the < > still there: write each line with): `MAKE SHEET EDIT: <change the column header from "Price" to "Price" and sort the rows by the "Price" column from largest to smallest>\nsort <cells> by <column letter>\nEND`
- door-sheet-change (Lantern still questions it: the block has no change in it: one line for each change, such as set <cell> <what to type>): `MAKE SHEET EDIT: <change rice price from 0.8 to 0.95>\nEND`
- door-pdf-keep-turn (page 2 would be turned 0 degrees, not 90): `LOOK: page 1\nLOOK: page 2\nLOOK: page 3\nLOOK: page 4\nLantern lays it out and checks it; you never give pixel positions.\nMake PDF EDIT: <keep only pages 1, 2, 3, 4>\n<keep pages 1, 2, 3, 4>\nEND`
- door-pdf-front-number (no MAKE block): `LOOK: page 12\n\nFrom my own knowledge:\nThe PDF file is named "Pump manual.pdf" and contains 12 pages numbered 1 to 12.\nTo move the last page (page 12) to the front, you need to move it to position 1.\nTo number the pages, you need to add a page number to the beginning of each page.\nSince the file alre`
- door-look-video (the answer says 60 seconds, not 24 seconds): `It is 60 seconds long and has 3 picture clips.`
- door-look-sheet (the answer does not say that it is oil): `A1: Bread`
- door-look-sheet-sum (the answer does not give one total, not 11): `LOOK: =B2+B3+B4+B5`
- door-look-pdf (the answer names no page, not page 9 alone): `LOOK: find wiring`

### 2B auto

- door-video-remove (Lantern still questions it: “20” is not a line Lantern can carry out here: each line is one of the lines listed): `MAKE VIDEO EDIT: Remove garden clip\nremove <clip>\n20`
- door-video-order-fade (clip 1 would be street.mp4, not market.mp4): `MAKE VIDEO EDIT: move market to 1\nfade out 2\nEND`
- door-sheet-cost (D6 would hold nothing, not 14.6): `MAKE SHEET EDIT: fill formulas\nfill D2:D5 =B2*C2\ntotal D6 in D7\nEND`
- door-sheet-sort (Lantern still questions it: “sort A1:C5 by C”: that would sort A1:C5 alone and leave the rest of each row where it is. T): `MAKE SHEET EDIT: sort A1:C5 by C\nEND`
- door-pdf-keep-turn (the PDF would have today’s pages 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, not 1, 2, 3, 4): `MAKE PDF EDIT: Keep first four pages\nRotate page 2 right\n\nEND`
- door-pdf-front-number (the PDF would have today’s pages 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, not 12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11): `MAKE PDF EDIT: move page 12 to place 1\nnumber pages\nEND`

### 2B library

- door-sheet-sort (A2 would hold Bread, not Oil): `From my own knowledge: I cannot see your current sheet because you haven't shared the content of the "Shopping" sheet yet. I only have the data you provided in your initial prompt.\n\nHowever, I can show you exactly how the sorting will look if you apply the change. Here is what the sheet will look li`
- door-look-sheet (the answer says it of nobody, not of oil): `From my own knowledge:\nTo find the item with the highest price, I need to compare the values in column C (Price) for each item listed in your sheet.\nYour sheet contains the following prices:\n- Bread: 1.5\n- Rice: 0.8\n- Beans: 1.2\n- Oil: 4\n\nComparing these values (1.5, 0.8, 1.2, 4), the highest value `

### 4B auto

- door-pdf-find (no MAKE block): `To remove the page containing the warranty, I need to know which page number it is.\n\nNEED: the page number of the warranty`

### 4B library

- none

