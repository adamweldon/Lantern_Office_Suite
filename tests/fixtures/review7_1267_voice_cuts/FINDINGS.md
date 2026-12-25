# Review 7 of Lantern's voice (1.24.67): the last cuts

Page reviewed: `/tmp/review4/inner.html`, sha256 `50e5a432e4a23fed...` (the same bytes as `src/lantern.inner.html` when the review began).
Run in node and jsdom, and in Chromium 159 with no window (Playwright, its made-up microphone). What reaches the synthesiser was kept as
words. **Nobody listened to it.** A page was "hidden" by giving `document.visibilityState` that value and sending the event, not by
switching a real tab. The model in Chat was a stand-in. No Safari, Firefox or phone was tried.

**(a) Can a dose be heard wrongly or half-heard from Lantern's own voice in ordinary use? YES IT CAN**, by one way that says nothing (T):
the taps are ordinary, the PDF it needs is rare. **(b) May the microphone ship? YES.**

## Counts

| | RIGHT | LEAK | SILENT | CHANGED | HOT | SENT | OVER | all |
|---|---|---|---|---|---|---|---|---|
| 1 PDF | 26 | 5 (all SAFETY) | 0 | 0 | 0 | 0 | 0 | 31 |
| 2 Video | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 9 |
| 3 Engine | 181 | 34 (22 SAFETY) | 0 | 0 | 0 | 0 | 6 | 221 |
| 4 Microphone | 26 | 0 | 0 | 0 | 0 | 0 | 0 | 26 |
| 5 Read aloud, Talk | 20 | 0 | 0 | 0 | 0 | 1 | 0 | 21 |

275 rows are replayed by `tests/review7_voice_cuts_1267.js`; 33 were seen in Chromium only (`"run": "browser"` in inputs.json).
50,000 mixed strings (a number of any script, a figure, any character of Unicode to U+1FFFF, or none) through each of nine entries (`speak`,
`play`, a cue, an .srt, `script`, `voice.say`, `clip`, `script`, `play` with a list in it): 450,000 calls, no figure and no foreign
letter let through. About 3 in 100 strings were refused for a character that is neither (old scripts' marks, control pictures): safe.
A first run of the same size, on another seed, showed 105 strings as LEAK and 1 as stopped; I looked at them and they were faults of my own test
(mathematical letters such as a bold E, which are rightly read as letters, and the word "stop"). The second run is with that put right.

## Findings, worst first

**T. A PDF's text still reaches Lantern's voice through Text Reader and Writer, its dose lost.** LEAK, SAFETY, 5 rows. Certain (Chromium).
Steps, in a browser with no voices: open a PDF of one page that shows "Shake the bottle well before use. Give the child 5 mL, no more. Keep it
cool.", its 5 in an embedded font whose letters the file does not name; press "Read in Text Reader" (the button beside Read aloud); "Open in
Writer"; Read aloud; Read. Heard: "shake the bottle well before use, give the child mL, no more, keep it cool". The panel says "Finished." and nothing
else. With "Do [not] open the lid" it says "do open the lid". Writer shows the text without the 5 as well, so nobody is warned there. The same when
the file names the 5 as a control character.
How likely: the steps are ordinary, and the PDF tile's own refusal sends a person to look for another way. The PDF is rare: one font not
named beside others that are, and no other figure on the page. I do not know how rare. A PDF of two pages is saved by Text Reader's
heading "Page 1", and a page with under 30 letters is read from its picture; neither was made for this.
By Chat too: a model that looks at "last page" and repeats it gives the same words to Read aloud (stand-in model). The page then says that
the AI's reading was not checked. With "page 1" the 1 holds it back.
Right: refused, or the 5 is there. **Smallest cut (tried on a copy, in Chromium):** PDF_TEXT counts the codes that have no letter, or a control character, and
gives `ownLetters: 0` when there is one. Text Reader then reads the page's picture, as it does for a scan. All four broken PDFs came right ("5 mL",
"Do not open"), and a well-made one is read as before; the text a device's voice is handed does not move. It does not close Chat's way: there
AI_DOOR_PDF would say that the page has letters Lantern cannot read. Not tried.
A cut I tried and **do not** advise: a U+FFFD for such a letter in PDF_TEXT. It closes Chat's way too, but a device's voice is then handed other text than by 1.24.66.

**K. A control character is left out and nothing is told.** LEAK, SAFETY, 10 rows. Certain. "Give the child \u0005 mL now", in the Voice tile, Writer
or a subtitle file, is read "give the child mL now"; Writer says "Finished.". U+0000 to U+0008, U+000E to U+001F and U+007F tell nothing; U+0080 to
U+009F are counted in the line at the foot. A bare keycap (U+20E3 with its digit gone) is the same.
How likely: rare. Some PDF programs copy a letter they cannot name as such a character, and it is pasted. The screen shows nothing or a small box.
**Smallest cut (tried on a copy):** in `R.letters`, before its last line: `if (/[\x00-\x08\x0e-\x1f\x7f-\x9f]/.test(s)) return true;`. Nine of the ten
rows come right and nothing else moves; tab, new line, U+000B and form feed stay. For the keycap, U+20E3 after anything but a digit, # or *: not tried.

**H. Signs that stand for a half or a quarter, or that count.** LEAK by point 3 S of the fourth ruling, SAFETY, 12 rows. Certain. "Take ◐ tablet at night" is
read "take tablet at night". Could a dose be written with it? Yes: ◐ ◑ ◔ ◕ ◖ ◗ on a hand-made pill chart (half, quarter), 🌓 🌗 and ▌ hardly.
💊💊, 💧💧💧 and ●●○ give an amount by how many there are, as people write in messages. The page says "1 word or sign could not be read aloud: “◐”"; for ● and ○
it says nothing. How likely: seldom (pictures of pills and drops the most). **Smallest cut (not tried):** the half and quarter circles, half moons and
half blocks into FIG; the same picture twice or more in a row, and 💊 💧 🥄 💉 at all, refused. "👏👏" would then be refused too: for Adam.

**G. Other signs with a number in them.** LEAK by the letter, 10 rows, no dose. 🥇 🥈 🥉 (a place), 🔢 (1234), 🎱 (8), 📅 📆 (17 on most devices), ♳ to ♹ (the
kind of plastic, which matters for a bottle to drink from). All told at the foot. Could a dose or measure be written with them? No. Likely to be met:
📅 and 🥇, as ornaments. Leave the calendars; the rest may go into FIG if a list is wanted.

**S. Words heard while a person types are sent by the Enter meant for what was typed.** SENT, 1 row. Certain. Press Talk, put the cursor in the box, type "how
long"; something is heard and lands after it; Enter: "how long how do i charge battery" goes. How likely: seldom, and the words stand in the box to be seen.
**Smallest cut (not tried):** a letter typed in the box while Talk listens ends Talk, as a question sent does.

**O. An object with a toString of its own handed to `speak`.** LEAK, 2 rows, and no person meets it: nothing in Lantern does this. `R.speak(new Error("Give
the child this. 5 mL now."))` says the first sentence, then the fixed one. The whole is asked about as `JSON.stringify` ("{}") and read as `String`. Cut:
ask `R.refuses` once more of the joined text in `R.floor`, after `clear` is made. Not tried.

**V. OVER, 6 rows, six kinds, all subtitles:** `position:0%` after the times (every cue YouTube's own .vtt files have), `line:90%`, a REGION block, SubRip's
X1: Y1: places, a cue number that jumps (known, review 6 N), `{\k20}`. They say "This text has figures" of a file whose words have none. Safe. The first is common.

## Smaller things, not graded

- After the words arrive, a Space or Enter meant for Stop presses Talk again: the microphone is on, the button and the line say so, nothing is sent, and
  it ends after 8 seconds of silence. With Space held down across the arrival, the same.
- Hidden while the words are being worked out: the words are lost and only "The microphone was turned off" is said. The same words are said when
  it was never on (the browser still asked).
- The microphone listens for `visibilitychange` only, not `pagehide`. Leaving the page in Chromium gave both. A `pagehide` alone would leave it on; I know of no browser of today that does that.
- `setSelectionRange` in VOICE_HEARD is said to move the cursor into the box in some versions of Safari. That would bring SENT back there. From memory, not tried.
- A "?" or a blank that a model or a person wrote ("Take ? mL", "Give ____ mL") is left out with nothing told: "take, mL". As the rulings have it (C2, 2).
- PDF: "Lantern's own voice does not read PDF pages" stays on the page after a device's voice has come and is reading.

## What is right

PDF's button: no voices, an empty list, late voices, a Lantern voice or a number chosen, voices that go and come, a list that flickers inside one press, three presses, a
page turned: never Lantern's voice, and the line is shown. A device is handed the same strings as by 1.24.66. Video: the function with five kinds of argument, before the
tile was ever opened too; the button by mouse and keys; no command or line of its door speaks; an old spoken track plays as sound after save and
open. Engine: accents with no letter before them, in five entries; words above the first time; times that cannot be read; per mille, roots, dice, clock
faces, 18, 100, keycaps, tally marks, counting rods, Roman numerals; cards, dominoes, mahjong and braille refused as letters; the apothecary's signs too.
Microphone: off in the same breath in Chat, in Back and forth and in the Voice tile, and one allowed after hiding is off within 20 ms. Read
aloud: "A number is missing" for the five replies with a mark not filled in, and for none of the seven with a "?" of their own.
