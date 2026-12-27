# Review: typing in Chat's box ends Talk (1.24.68, VOICE_CHAT)

Page: the merged inner source of 2026-12-26 (`review_inner.html`), against `src/lantern.inner.html` (1.24.67) of that day. Set 1 (67 orders of events)
was written from the goal before the code was opened; set 2 (34) at its seams. Stand-ins for the microphone, the ear, the voice and the model.
In three rows of set 1 my own first form was wrong; it is kept as `first`.

## Counts

| | right | HOT | FALSE | SENT | SILENT | all |
|---|---|---|---|---|---|---|
| set 1, blind | 67 | 0 | 0 | 0 | 0 | 67 |
| set 2, seams | 32 | 0 | 0 | 1 | 1 | 34 |
| at random, outside the test (6,200) | 6,200 | 0 | 0 | 0 | 0 | 6,200 |
| old against new, no typing while Talk is on | 900 the same | | | | | 900 |
| Chromium, its fake microphone | 22 | 0 | 0 | 0 | 0 | 22 |

The first 2,000 random orders and one of the 900 flagged 15 rows as FALSE ("Listening" with the microphone off). They were my
checker's: it looked in the same breath as the last block of sound, before the page could write "Working out". It now waits 1 ms; all 15, run again, were
right. The checker was tried on four planted faults (microphone not let go, not while the words are worked out, any box, nothing said)
and on the old page: each was caught.

## 1. SENT, and the same before tonight: Back and forth opens the ear by itself over words already typed. s12

Back and forth on. While the AI answers, type "how long" and press Enter: Enter does nothing while it answers, so the words stay in the box. The
answer comes, is read, and the ear opens by itself. If it hears words, they land after the typed ones ("Heard. Tap a word to change it, then
Send.") and the next Enter sends "how long can i drink this". Nothing is sent by itself, the words can be seen, and one more letter ends
it. Outside the goal's letter: the typing came before the ear opened.
**Smallest cut (tried on a copy; s12 no longer sends both, and by hand only the rows about this moment moved):** in `over`, before `listen()`:
`if (/\S/.test(C.input.value)) tell("", ": you are typing" + GO); else ...`

## 2. SILENT, small: Stop, then typing while the words are worked out, with Back and forth. s01

Said: "Talk was stopped: you are typing." only. True: the words are dropped for the typing. But Back and forth went off at Stop, and the line that always
told of it ("Back and forth is off: you pressed Stop. Tick it to go on.") waits for the words and now never comes. The tick does show it off.
**Smallest cut (tried on a copy; only s01 and s04 by hand moved, to that line):** `var off = now.off; drop(); if (off) stopped(); else tell(...)`. Its cost: the line
does not say that typing dropped the words. Leaving it as it is is right enough too.

## Right

White space of any kind, an emptied box, Shift, arrows, Tab, a click, another box and a tapped heard word end nothing. A key, paste, cut that leaves
something, undo and an IME's first sign end Talk in the same breath, said once. No code of Lantern fires `input` on Chat's box; text it puts there by itself ends nothing.
A word left unfinished in an input method when Talk is pressed: Chromium closes the composition before the click, so it is not taken for typing
(mouse and touch).

## Not run

Safari, Firefox, a phone, a real microphone, ear or permission prompt; a really hidden tab (the state was made in jsdom). If a browser closes an unfinished word only
after the button is pressed, Talk would end at once and say so: not seen, not ruled out for Safari.
