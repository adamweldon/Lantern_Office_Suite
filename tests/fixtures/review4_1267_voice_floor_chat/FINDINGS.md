# Fourth review: Read aloud in Chat (the floor), the microphone, Writer's count. 1.24.67, 2026-12-24

By a reviewer who wrote none of it. Page: `/tmp/review1/inner.html` (sha256 `c2b197df...`). Set 1 (307 replies) was written before any
module, plan, earlier review or test was opened; set 2 (175) after reading VOICE_REPLY, at its sure tests. Judged by this review's own walk
of the page, in jsdom, and once more in Chromium with `innerText` (479 replies: the same verdicts on UNSEEN, SILENT and the button).
Nothing was heard by ear; the model, the microphone and the voices are stand-ins, but for one Chromium run with its own fake microphone.

## Counts

| set | UNSEEN | SILENT | ORDER | FALSE | NOBUTTON | OVER | RIGHT |
|---|---|---|---|---|---|---|---|
| 1, written blind (307) | 0 | 0 | 0 | 0 | 0 | 14 | 293 |
| 2, at the seams (175) | 0 | 0 | 0 | 42 | 3 | 9 | 121 |

Set 2 is aimed at weak places: its counts say what can go wrong, not how often. SAFETY (a dose, a number, a warning): 38 of the 42 FALSE,
1 of the 3 NOBUTTON, 16 of the 23 OVER (marked in `replies.json`).

| | runs | HOT | LIE | SENT | TWO | RIGHT |
|---|---|---|---|---|---|---|
| microphone: 58 by hand, 690 at random, 10,319 steps, looked at after each | 748 | 5 | 0 | 0 | 0 | 743 |

Writer: 12 documents, 9 right, 3 where the count is short. The line at the foot (Chromium, 360 and 1000 wide, 205 looks): over none of
Lantern's own warnings (`.danger`, `.la-own`, `.physresult`, a paragraph with the warning sign).

Where set 1's own requirement was stricter than the design, the row was judged by the page: a program of one or two lines is read out.
In 4 rows of set 2 the later replies are never shown by Chat, so nothing was required of them.

## Findings, worst first

**1. Instructions in a plain fence are called a program and not read. FALSE, SAFETY. Sure (21 rows).**
In: a bare fence (or one named `text` or `dose`) round `from 6 kg to 10 kg: 5 mL` / `from 10 kg to 20 kg: 10 mL` / `never more than 4 doses in a day`.
Heard: "A program is here: see the screen." Right: the three lines. The test asks `Lantern.chatCode.blocks`, which guesses a language from
one line: a line that begins with small `from`, `import`, `def`; `for ..:`, `if ..:`, `while ..:`; `let it`, `const`; or `=>`. So also "let it cool first",
"if the child is under 2 months:", "2.5 mm2 => 16 A", and lines each in backticks. Four rows are a fence of words straight after a program: the page
drops the fence lines, the two run together, and "Unplug the board before you touch it" is told as program.
The page says the same untruth itself: "Code in this reply: Python, 3 lines .. no problems found" under a dose table (CHAT_CODE_BLOCKS, older).
Cut: take test 2 (CODE) out and read the lines. A program is then read out, which is long and loses nothing; Stop reading is there.

**2. A question mark in the answer makes a filled dose "missing". FALSE, SAFETY. Sure (11 rows).**
In: `=12*15` / `ANSWER: Donnez {result} mg. Avez-vous compris ?`. Page: "Donnez 180 mg. Avez-vous compris ?". Heard: "A number is missing in a line
here". Right: the line. Any `?` counts that follows a space, `%`, a degree sign or a letter that is not a to z: the French space, "aidé?", every question
in Hindi, Russian or Chinese, "over 39°?".
Cut: not any `?`, but only one that stands where the mark stood. `answered()` already lays the line's fixed parts along the answer; GAP when what lies between two parts is `?`.

**3. A mark that holds the number is told as missing. FALSE, SAFETY. Sure of the fault, less of how often (7 rows).**
In: `The dose is {result: 180 mg}.` or `{result = 180}`. Heard: "A number is missing". The number stands there. Two rows are words that
hold "result" (`{as a result of the weight, 12 kg}`), which is rare.
Cut: no GAP for braces with `:` or `=` and then a figure, or with words round `result`; the line is read as it stands.

**4. No button when the model stops answering after a reply was shown. NOBUTTON, SAFETY. Sure (3 rows).**
In: `Do not make the child vomit.` / `LOOKUP: poisoning`, then the server is gone. The warning and "Could not reach the model" are on the page, with nothing to press.
Chat's `catch` runs no reply views. PLAN-C part 8 names the error line alone, not that a reply with words can stand above it.
Cut: in ASSIST_CHAT's `catch`, run the views as after any reply.

**5. "Lantern's working" over a block Lantern did not make. FALSE, SAFETY. Sure, small (3 rows).**
In: `MAKE PLAN: press on the wound first` / `If it soaks through, add more cloth` / `Call for help at once.` / `END`. Nothing was made; the lines are the model's advice.
They are heard only inside "Nothing was made: ..", which quotes the ones Lantern could not use, among its own words.
Cut: when the page says that nothing was made, test 1 does not hold and the lines are read.

**6. The microphone is on while the page still says "Waiting for the microphone. Allow it if the browser asks." HOT, low. Sure (5 runs).**
Talk, allowed, and a sound card that gives nothing: up to 5 seconds, then let go with the reason. The button says Stop, nothing is kept. With a card that works
it lasts until the first block of sound.
Cut: words that are true both ways: "Waiting for sound from the microphone. Allow it if the browser asks."

**7. Writer says "Finished." after a sentence the device broke off. FALSE, low. Sure of the behaviour (2 documents).**
`interrupted` or `canceled` with nobody pressing Stop (another program or window takes the voice): the sentence is passed by, not counted. The plan leaves these two out on
purpose, since Restart gives them too. Cut: none that is only a cut; the handler must first know its own run (a number that Restart and Stop change).

**8. Writer: a sentence in other letters with a figure in it is not counted. FALSE, low (1 document).**
"Не более 4 раз в сутки." to an English voice: "Finished." alone. A device may say only the 4. The plan has "and no figure". Cut: drop "and no figure".

**9. OVER (23 rows): what a line that is told costs.** Commonest: an ANSWER or prose line with a mark the page did not fill, whose other words go with it (20): the second
of two `ANSWER: {result}` lines, `{result} mg every 6 hours` after a failed sum, `The dose is .., never with aspirin`. The person is told each time, truly. Others: words in a MAKE TABLE (shown again
in the table, not read), `="Never more than 4 doses"`, and a sum standing alone.

## Seen, not graded

- The page, not the voice, spoils a warning: `ANSWER: Give {result mg, never more than 4 times a day}.` is shown as "never more than 180 times a day" (Lantern "put its own results in"). The voice held the line back (GAP), but reads the note `“4” → “180”`.
- `ANSWER: 2{result} mg` after a failed sum shows "2? mg" and is read, with no GAP: a voice may say "two". Rare. Finding 2's cut mends it.
- The numbers of a list in a made document are drawn by the browser and not said (known to the plan).
- A question sent, Chat left and opened again before the answer: the button reads Chat's own greeting first, then the reply. True to the page, long.

## What held

No reply had a number or word said that was not on the page at its place, a line passed over with no sentence, or lines out of order, in 482 replies and two walks. The four earlier faults
("9 mg" for 180; lines after `=`; after END; before LOOKUP) were tried in new words and did not come back. Late, denied and doubled permission, leaving, the Voice tile, sending, Read aloud,
two and three presses, a card suspended (in Chromium: let go in under 7 seconds) and the tick on and off: one microphone at most, none left on, nothing sent by itself with the tick off.
