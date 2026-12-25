# Fifth review: Read aloud in Chat, the microphone, Writer (1.24.67)

Page reviewed: `/tmp/review2/inner.html`, sha256 5c54392f..., the same bytes as `src/lantern.inner.html` that day.
Set 1 (278 replies: ids S, T, U; documents D01 to D12) was written and hashed before any module, plan, test or earlier
review was opened. Set 2 (99 replies: V; documents E01 to E16; the microphone orders) was written from the code.
What a person sees was read by a walk of the page of this review's own, and the judge was tried on planted faults
(a line gone, a line more): none missed. What must be heard was rewritten after the first run in 13 rows of set 1 (they
misread the page: a heading's `#`, a link, `{ans}` alone, a second reply that Lantern never asks for; T022 was made stricter)
and in 18 of set 2 (most made stricter: the amount after `=`, the program's line).

## Counts

| set | RIGHT | UNSEEN | SILENT | FALSE | ORDER | NOBUTTON | OVER |
|---|---|---|---|---|---|---|---|
| 1, by hand, blind (278) | 271 | 0 | 0 | 0 | 0 | 0 | 7 |
| 2, by hand, at the seams (99) | 72 | 0 | 3 | 9 | 0 | 0 | 15 |
| at random, in the test (150) | 150 | 0 | 0 | 0 | 0 | 0 | not judged |
| at random, once, outside it (1,400) | 1,400 | 0 | 0 | 0 | 0 | 0 | not judged |

| microphone | RIGHT | HOT | LIE | SENT | TWO |
|---|---|---|---|---|---|
| by hand (35) | 32 | 3 | 0 | 0 | 0 |
| at random, in the test (60) | 60 | 0 | 0 | 0 | 0 |
| at random, once, outside it (404) | 403 | 1 | 0 | 0 | 0 |

Writer: 28 documents, 24 RIGHT, 4 FALSE (set 1: 0 of 12; set 2: 4 of 16).

The 377 replies by hand were also run in Chromium, judged on the displayed page: the same faults, no other. Finding 1
and finding 5 (a second Read) were seen in Chromium too. The other microphone orders were run in jsdom only.

## 1. HOT: the microphone stays on after Send, for a question Lantern answers itself. SAFETY. Sure (jsdom and Chromium)

Talk; it listens; type "how much paracetamol can i give my child"; Send or Enter. The answer stands on the page, and the
microphone is still on: the line is empty for a moment, then "Listening...". In Chromium it was still on 4 seconds later and
off some time in the 9 after that, by its own wait. A voice in the room is then written into the box; with Back and forth on
it is sent. Why: `sent()` looks, one timer after the click, whether Chat is busy. A question of AI_GUARD (medicine doses, bleach
mixtures, live mains, weapons) is answered without the model, before that timer: Chat is no longer busy. Any answer as quick
does the same.

Right: off at once, "Talk was stopped: your question was sent."
Smallest change: in VOICE_CHAT's chatReplyViews `view`, before anything else, `if (now) { drop(); note("Talk was stopped: your
question was sent."); }`. No guess: listening never begins while Chat is busy, so a reply that ends while it listens is the
reply to a question sent meanwhile. Tried on a copy: the 3 rows are right and no other row moved.

## 2. SILENT: a line of dots or of dashes is dropped with no sentence at its place. V008, V009 (SAFETY), V012. Sure

- V009 "The strip shows:" / "---" / "That means no sugar.": heard, "The strip shows: That means no sugar." `+++` is read, `---` is not.
- V008 "SOS with a lamp:" / "..." / "---" / "...": none of the three is heard or told.
- V012 ". . ." / "- - -" / ". . .": only the middle line is read, so another signal is heard.

Smallest change: in VOICE_REPLY's `empty()`, only an empty line and a rule that has a `|` in it (a table's) are no line. Tried on
a copy: the 3 rows are right and no other row moved. The cost: a Markdown `---` between two parts is handed over too.

## 3. FALSE: "Some lines here are Lantern's working" over a block that Lantern never read. V040, V042. SAFETY. Sure; rare

"> MAKE TABLE: Doses" / "> Never on an empty stomach" / "END", then a real "MAKE TABLE: Doses" that is made. The quoted one is
told as the working too, and its warning is in no box. The same with "(MAKE TABLE: Doses". Lantern's own reader (AI_ACTIONS,
`find`) takes only `*` and spaces before MAKE; VOICE_REPLY's HEAD also takes `>`, `(` and the backtick.
Smallest change: take those three out of HEAD. Tried on a copy: right, and no other row moved.

## 4. FALSE: "A number is missing in a line here" of a program's line. V001 to V007. Sure; no dose is changed by it

`print(f"Give {result} mg")` in Python, `${result}` in JavaScript, `<p>{result}</p>`, `\frac{result}{2}`: no number is missing, and
the line is not read, though programs are to be read as shown. V007: "Do not leave {result} in the text: write the number."
Smallest change: a line of a fence (the page shows it as `code`) is read as it stands. That mends V001 to V003; not tried. For
the others: leave them, or read every line of the reply with a mark as it stands and keep the sentence for the answer line.

## 5. FALSE: Writer says "Finished." alone. Documents E06, E14, E03, E07

- E06, sure (jsdom and Chromium): Read, to the end, then Read again. The last sentence is still marked, reading begins at the mark,
  so only "Call me." is read, of three, and "Finished." stands alone. Smallest change: take the mark away when it has finished.
- E14, sure of what happens; the panel does say "Reads from the cursor": a cursor in the second sentence, the first is not read
  and not counted. Smallest change: when it does not begin at the first sentence, say how many stood before.
- E03, sure: a line that holds only a poison sign, a cross or a plus is left out before the count. Smallest change: count what
  the filter takes out, stops and quotes apart.
- E07, not sure that it matters: a device that tells an end for each sentence and never a beginning. By the letter none was seen
  to begin. The code cannot tell this from a device that never tells beginnings.

## 6. OVER, 22 rows: told, not read. True sentences; a cost, not a fault by the rule

| kind | rows | SAFETY |
|---|---|---|
| a warning that stands only in the reply Lantern sent back | U018, V025, V026, V027, V028, V099 | yes |
| words beside a missing number ("max 4 doses", "Never all at once") | S026, S091, S092, S103, V055 | yes |
| an amount after `=` that Lantern can work out (`= 10-15`, `= 1/2`, `= 4`) | T022, V016, V017, V018, V021, V022, V023 | yes |
| a warning inside a block that was made (it stands in the table) | T052, V038, V039, V096 | yes |

The first kind is the one to weigh. When Lantern sends a reply back it asks for "the corrected block only" or "the ANSWER line
only", so a warning beside the first block or sum is not written again. V027: "Do not use on burns." / `= 15*12`, sent back, then
"60 mg" is read; the warning is told only as "An earlier reply that Lantern sent back is here: see the screen."
V028: the second request fails, and nothing of the only reply is read. By the rule this is right; whether it is enough for a person
who cannot see the screen is Adam's to say.

## Not judged

Leaving Chat by another tab or a locked phone: nothing in the code listens for it (`visibilitychange`), so the microphone is
let go by its own waits, up to 8 seconds with no word and 20 after the first. Headless Chromium does not hide a page, so this
was read, not seen. No real microphone, loudspeaker, phone or screen reader was used, and nothing was heard by ear.
