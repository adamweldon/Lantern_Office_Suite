# Review "turtle" of orders k1 and k2 (1.24.66): Turtle Code's language, Step/Stop/Speed, My programs

Candidate: /tmp/lj/review/repo, 2026-12-22. Compared with 1.24.65. Inputs: `inputs.json`; replay: `tests/review_turtle_1266.js`.

## What was run

- Node, line by line drawn, old interpreter against new: 6,000 random well-formed programs (comments, CRLF, no spaces round brackets, small letters, signs, decimals): 0 differ. 18,368 programs made by one wrong character in five ordinary ones: those that ran before and read differently now are all of the kinds under "Old programs that changed".
- Chromium, 296 programs (house, windmill, stars, the seven examples, the lesson's programs, 260 random) in the page of 1.24.65, the candidate, and the candidate without TURTLE_LANG, TURTLE_PLAY, TURTLE_KEEP: every program that ran gives the same picture, pixel for pixel, in all five. Without either new language module the messages are 1.24.65's word for word.
- 60,000 heaps of words and 33 huge or endless programs: never throws, always ends, the line is always one of the program's. Slowest 1.6 s (19,000 rounds of a sum of 3,000 terms).
- 119 hand-made programs, right and wrong, read by eye.
- Chromium: 25 drawings finished by random Step, Stop, waiting, fast and slow: 25 end as the picture drawn at once.
- Chromium, My programs: markup, `__proto__`, emoji and over-long names, two tabs, storage filled to the last character, six damaged stores, storage blocked, 100,000 characters, Back, Escape, opened while drawing. Save picture. Three phone sizes (320 to 393 wide): all fits across.
- Not run: any browser but Chromium, a real phone, Backup and restore of `code.kept`, a screen reader.

## Findings

1. **T1. A program that is only stepped through is lost when the tile is left.** Run FD 11; type a new program; press Step to its end; Home; open the tile: the box holds FD 11. Only Run saves (`code.last`); Step does not. In 1.24.65 there was no Step: a program could not be seen drawn without being saved, and the guide says "Your program is saved automatically". Right: Step saves as Run does. Bad for a child who works by Step: the work is gone, with nothing said. Not in 1.24.65. MEND FIRST.
2. **T2. The mend a message gives is wrong for a unit or a slip after a number.** `RT 90deg`, `REPEAT 4x [ ... ]`, `FD 50px` drew right on 1.24.65; now they stop with "I can't read "90deg" as a number. Put a space after the number." Doing so gives `RT 90 deg` ("I don't know the word DEG") or `REPEAT 4 x [` ("REPEAT 4 needs [ brackets ]", which are there). The same for `FD 1OO` (letter O; the old one drew 1, so stopping is better, the advice is not), and for `RT 360/3,` and `RT 360/5` with a degree sign, where the thing after is not even letters (after a plain `90` both are accepted). The advice is right only when a word the turtle knows follows (`80RT`). Right: say "Put a space" only then; else say to take away what stands after the number; and let `,` and the degree sign pass after a sum as after a number. That such a program stops is the plan's ruling (A2); the wrong advice is not. MEND FIRST.
3. **T3. "FD needs a number after it" when a number is there.** `FD 80 - go forward`, `FD 80 // go`, `FD 50-`. The sum is unfinished; the message names the wrong thing. 1.24.65 named the "-" or the "//" (true), and drew the last. Right: name the sign with nothing after it. Mild: the line is right. KNOWN-OK.
4. **T4. END forgotten, then another TO:** "Line 3: TO can only stand on its own, not inside REPEAT or another TO." True, but END, the thing left out, is not named, nor the TO that lacks it. KNOWN-OK.
5. **T5.** `COLOR GREY` is refused though COLOUR is taken (the list in the message shows GRAY); `COLOR RED,` is refused with a list that has RED in it; `FD :N,` is refused where `FD 50,` is taken. Each says so at its line. KNOWN-OK.
6. **T6. `FD :N -5`** is two numbers, and the message is that the word "-5" is not known. As ruled in the plan. A child who learnt `FD :N - 5` will meet it. JUDGEMENT.
7. **On a phone** the row of buttons is four lines high (184 px; it was two, 88). On 393 by 727 the whole picture was on the screen; now its last 50 px are under the edge. On 320 by 568 it begins at 520 (it began at 424), so nearly all of it is. JUDGEMENT (by eye, Adam's).
8. **Load example and Clear** still throw away the program in the box unasked, where Open now asks. 1.24.65 did the same. JUDGEMENT.
9. A `code.kept` that is not a map (a list, a word, broken JSON) shows as empty and is written over by the next Keep. Lantern never writes one. KNOWN-OK.

## Old programs that changed (every kind found)

- Letters after a number (`80RT`, `90deg`, `4x`, `50px`, `50(note)`, `1OO`): was the number, now a mistake (finding 2).
- A sum with no spaces (`50-10`, `360/5`, `50*2`, `5+5`, `10--5`): was the first number, now the sum. What the writer meant.
- A `+ - * /` left after a number (`FD 50-`): was the number, now a mistake (finding 3). Not named in the plan.
- A comma or a degree sign after such a sum (finding 2). Not named in the plan.
- `REPEAT` of nothing over 20,000 times, and numbers that are not finite (`1e999`, `Infinity`): drew nothing or a line to nowhere, now a mistake. Harmless.
- A program stopped at 20,000 steps now shows the turtle where it stopped; it had none. The lines are the same.
- Messages: "Line N: " in front, the list of known words longer, and the line selected with the focus there. Else the same.

## Held

Lines named by mistakes; names as text; a rename onto another's name; a full store (nothing changed, nothing left waiting); two tabs each keeping; an entry deleted in the other tab; Step after an edit, after Stop, after Clear; leaving in mid-drawing.
