# Sixth review: the microphone, and Read aloud in Chat (1.24.67)

Page reviewed: `/tmp/review3/inner.html`, sha256 4584b1ac..., the same bytes as `src/lantern.inner.html` that day.
Set 1 (86 orders of microphone events, 150 replies) was written and hashed before any module, plan, test or earlier review was
opened. Set 2 (33 orders, 40 replies) was written from the code.

What I changed in my own sets after the first run:

- 17 orders of set 1 misread the page. Ticking Back and forth starts listening by itself; a room with sound and no word is let go
  after 8 seconds, not 5; Shift and Enter sends; Chat has no "new conversation" and no editing of a question. Their first form is
  kept in `events.json` as `first`.
- Two orders were taken out: a made-up `pagehide` event, and a tool that empties Chat's line, which only my harness did.
- Two orders (e78, f109) no longer ask that a Play button in the Voice tile turns its ear off: see "Not counted".

## Counts

| microphone | RIGHT | HOT | LIE | SENT | TWO |
|---|---|---|---|---|---|
| set 1, by hand (85) | 82 | 3 | 0 | 0 | 0 |
| set 2, at the seams (32) | 29 | 2 | 0 | 1 | 0 |
| at random, in the test (100) | 100 | 0 | 0 | 0 | 0 |
| at random, once, outside it (1,000) | 1,000 | 0 | 0 | 0 | 0 |

| replies | RIGHT | UNSEEN | SILENT | FALSE | ORDER | NOBUTTON |
|---|---|---|---|---|---|---|
| set 1, blind (150) | 150 | 0 | 0 | 0 | 0 | 0 |
| set 2, at the seams (40) | 39 | 0 | 0 | 1 | 0 | 0 |
| at random, in the test (300) | 299 | 0 | 0 | 1 | 0 | 0 |
| at random, once, outside it (1,500) | 1,479 | 0 | 0 | 21 | 0 | 0 |

The random orders hide no page: hiding is finding 1, and every hidden order shows it. All FALSE rows are finding 3: with its cut on a
copy the 40 of set 2 and the same 1,500 are all RIGHT. The judge of replies was tried on planted faults (a line gone, a line more):
none missed.

In Chromium, with its fake microphone: Talk, then a typed question by Enter and by the button, answered by the model, by rule, and
failing; the same before the microphone was given; leaving by the browser's back, by a link in Chat, by the address; Send and Talk
in one turn; the Voice tile's ear, left; 60 random orders on the real clock. The microphone was off each time within 60 ms of a
question or a leave, or as soon as it was given if it came later. (Two of the 60 were flagged by an error in the script: it
"sent" while the Voice tile was open, where there is no Chat.)

**The HOT case of the last review is mended.** I found no other way for a question to get past: button, Enter, a tool's own send, a send with no
click, a rule's answer, a failing server, a call that throws. Every one puts the question in the conversation, and that is what lets go.

## 1. HOT: the page is hidden and the microphone stays on. e32, e33, e75, f107, f108. Sure of the code; not seen in a real hidden tab

Steps: Talk (or Listen in the Voice tile, or Back and forth); go to another browser tab, another app, or lock the phone.
Seen: the microphone stays on. It is let go by its own waits: 8 seconds with no word, 20 after the first. In a headed Chromium
with another tab in front it was on for 20 seconds, with the fake device's beeps; the driver keeps the page "visible" there,
so the hidden state itself was only made in jsdom. The page still says "Listening", truly, but nobody is looking at it. If the browser is
answered while the page is hidden, the microphone starts then. With Back and forth on, what is said near it can be sent.
Whether this is "left Chat" is a reading. By the letter of "left Chat or the tile" as the address changes, there is no fault.
Smallest change, one line in VOICE beside its `hashchange` line:
`document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden" && ear) ear.cancel(); });`
Tried on a copy: the 5 rows are right, no other row by hand moved. Its cost: Chat then says "Nothing was heard. Check the microphone...".

## 2. SENT: Enter, meant for Stop, sends what was just heard. f91. Sure of what happens (jsdom and Chromium); less sure that it is a fault

Steps, by keyboard, Back and forth off: focus on Talk, Enter; speak; stop; press Enter to end the listening. If the words were
worked out a moment before, the focus has jumped from the button to the box, and that Enter sends them unread. In Chromium
"how do i charge a battery" was heard as "how do i charge battery" and sent. Lantern did not send by itself; the key moved under
the finger. A mouse or a touch does not meet it.
Smallest change: take out `C.input.focus();` in VOICE_CHAT's `listen`. Its cost: one Tab more before Enter sends. Not tried.

## 3. FALSE: the answer stands on the page and "A number is missing" is said for it. s31, y138. SAFETY. Sure (jsdom)

Reply: `=15*12` / `ANSWER: {{result}} mg`. The page shows `{180} mg`; heard: "The answer follows." and "A number is missing in a line here:
see the screen." No wrong number is said, but the dose is not. It needs doubled braces, which I did not see in a bench row (I
did not search them).
Why: `unfilled()` puts "?" in the mark's place, so the line has `{?}`, and `answered()` takes any braces as a mark that fits anything.
Smallest change: in `unfilled`, `return answer.indexOf("?") >= 0 && l.split(MARK)...`: with no ? in the answer no number is missing.
Tried on a copy: right, and no other reply moved.

## Not counted

- In the Voice tile, Play or Hear it while the ear listens: Lantern speaks with the microphone on, and the ear can write down Lantern's own
  words. The page says that it listens, and these are not Read aloud. e78 and f109 only ask that a leave ends it.
- OVER, true sentences where words are told and not read, as earlier reviews found: words beside a missing number ("? mg, every 6
  hours. At most 4 doses a day.": SAFETY), and a warning that stands only in a reply Lantern sent back (SAFETY). By hand 31 and 56
  lines; at random 581 and 1,256 in a thousand replies.
- Not used: a real microphone, loudspeaker, phone or screen reader; two browser tabs with Lantern in each (each would have its own
  microphone).
