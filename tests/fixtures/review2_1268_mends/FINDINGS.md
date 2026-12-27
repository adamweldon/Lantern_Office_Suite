# Second review of two mends of 1.24.68: the voice's floor (round 2: D, G/N, H, C) and Talk with Back and forth

By a reviewer who did not write them. Page: the merged inner source of 2026-12-27 (`review_inner.html`), beside 1.24.67 and the page after
the first round. Set 1 was written from the goal and run before the changed code or the first reviews were opened; set 2 at the seams after.

**MAY SHIP.** The four floor mends and the two Talk mends do what they say. One sentence can be untrue (finding 1); the rest is small.

## Counts, as in the replay

| | right | LEAK | OVER | CHANGED | SILENT | FALSE | other |
|---|---|---|---|---|---|---|---|
| floor, set 1 (841 rows; 300 of them made up) | 822 | 19 | 0 | 0 | 0 | | |
| floor, set 2 (269 rows; 200 of them made up) | 209 | 20 | 40 | 0 | 0 | | |
| talk, set 1 (39 orders by hand) | 39 | | | | 0 | 0 | |
| talk, set 2 (15 by hand) | 9 | | | | 0 | 4 | 1 other words, 1 tick left on |
| talk, at random (90 kept) | 90 | | | | 0 | 0 | |

By six ways in: speak, play, voice.say, a list of cues, an .srt, script. A row is wrong if any way is. No HOT and no SENT anywhere.

Outside the replay:
- 20,000 mixed strings for each of the six ways, an amount in two of three: 0 LEAK, 0 half-heard.
- 4,000 everyday texts (circle bullets one a line and several on a line, nested, ticks in tables, status dots, o and O and degree signs,
  speech, French spaces), by five or six ways: every one read, word for word as 1.24.67. None newly refused.
- 1,500 made at the risky shapes of finding 2: 230 newly refused (191 different texts), all of that finding; 35 more were refused by the first round.
- 62,033 strings of the page itself, with their digits and with the digits made a word: nothing newly refused against the first round;
  against 1.24.67 one, the name of a button with a half circle in it.
- Talk: 4,000 random orders with typing, 2 marked, both finding 9. 400 with no typing in 1.24.67 and now: 396 the same step by step; the
  other 4 differ in which step the ear opened (timers under load), and run again with room between the steps they end the same.
- Chromium with its fake microphone, through the lock, the ear and the voice stood in for: 5 of 5 right, and finding 1 seen there too.

## Findings, worst first

**1. FALSE, talk, 4 rows, new. "You are typing" said of words that were spoken.** A person meets it so: press Talk, speak; the heard words wait
in the box. Tick Back and forth: it listens. Now press Read aloud under an earlier reply. When the reading ends the page says "Back and forth
is off: you are typing. Tick it to go on." Nobody typed. The tick going off and the ear staying shut are right.
I found no other way there: Talk refuses while the AI answers, and Send empties the box.
**Cut (tried on a copy, Chat at 9,709 characters with cut 6):** in `over`, `": there are words in the box" + GO` in place of `": you are typing" + GO`. It is
true of both kinds. The listener's own "you are typing" stays: there somebody is. The replay takes either wording for typed words;
the order's test and the first review's rows that name the old wording must follow.

**2. OVER, floor, 40 rows. A circle that ends one line and a circle bullet that begins the next.** "● Door ○ / ● Window ○" (each a line),
"Off is ○." above a list with ● bullets, an empty bullet in a list, a list of blanks to fill in. A list that has only bullets is read. The refusal is safe, and "Take ● / ● tablets" on two lines, which the first review asked for, has the same
shape, so I have no sure cut. Making a new line a break mends 32 of the 40 and brings back 3 leaks of the first review. **Leave it.** One row of the 40 is a list
of single Vietnamese letters (U+1E00 to U+1EFF are not counted as letters): mended by cut 3.

**3. LEAK, floor, 4 rows. "Take ●×○ a day", "● ÷ ○".** U+00D7 and U+00F7 lie inside `\u00c0-\u024f`, so they count as a letter between. **Cut (tried):**
`[^A-Za-z\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u024f\u1e00-\u1eff]{0,8}`.

**4. LEAK, floor, 7 rows. The half stars ⯪ ⯫ (U+2BEA, U+2BEB), a star with one half black.** Only U+2BE8 and U+2BE9 are in FIG; these two are the ones drawn in a rating.
**Cut (tried):** `\u2be8-\u2beb`.

**5. LEAK, floor, 22 rows, rare. The same picture twice with U+2061 to U+2064 or a direction mark (U+202A to U+202E, U+2066 to U+2069) between.** **Cut (tried):** in the gap
`\u202a-\u202f\u205f-\u206f` for `\u202f\u205f\u2060`. Four rows stay: U+200D between two of the same picture, which is how a family is written.

**6. Talk, 1 row. Stop, then the tick put on again while the words are worked out, then typing:** "you pressed Stop" is said of a Back and forth that
typing ended. **Cut (tried):** `var off = now.off && !both;`.

**7. LEAK, floor, 5 rows, as before tonight. A subtitle's `&#xD800;` or `&#1114112;`** (no letter has that number) becomes a space: "take a day". **Cut (tried):** U+0001 for these too.

**8. LEAK, floor, 1 row.** "Take <b>○</b>● a day" handed to `speak` as raw mark-up: the b is a letter between. A cue is right. Leave it.

**9. Talk, 1 row, as in 1.24.67.** Back and forth on, a word unsure, the heard words wait in the box; the person clears the box and does not send. The tick stays
on, the microphone is off, nothing listens and nothing says so until Talk is pressed. For a later version.

With cuts 3, 4 and 5 and one comment shortened RES_FLOOR is 9,993 characters, and the first review's replay passes on that copy; the order's test (seams_k1)
passed on it with a new line also made a break. With 1 and 6 the talk rows above come right.

## For Adam or the lead

"Good night 🌛" is refused now and "Good night 🌙" is read. The moon with a face is a quarter moon by its name, but people send it as a good night. ☽ and ☾ are
named quarter moons too and are read. "Take ● in the morning and ● at night" and "Take ● and ○ a day" are read without the circles: letters stand between, as
the rule says. Two coloured circles (🔴🔵, or 🟡⚪) and □■, ☆★ side by side are read as before. Windows' own numbers in old subtitles (`It&#146;s`) are refused as letters, as before tonight.

## Not run

No one listened. No real microphone, ear, model, phone, Safari or Firefox; a hidden tab was made in jsdom. The floor in a browser; the PDF, Video, Writer and Voice tiles.
