# The floor, part C: Chat's Read aloud, the microphone, and the rest of the third review (1.24.67)

Sub-lead's plan, 2026-12-24, to rulings C and M of `RULING.md`. Three orders, one wave, no module shared. Part F (what Lantern's
own voice does with a figure) is another plan; what this one needs from it is at the end.

| order | title | owns (new in capitals) | model |
|---|---|---|---|
| c1 | Read aloud says what the page shows | VOICE_REPLY | Opus |
| m1 | The microphone says what is so, and is let go by itself | RES_MIC, VOICE_CHAT, VOICE_TILE_EAR, new: **RES_LENT** | Opus |
| m2 | What Writer did not read; the line at the foot | WRITER_SPEAK, VOICE_NOTE | Sonnet |

c1 and m1 meet at one name, fixed here: **`Lantern.voiceReply.text(rec, button) -> text`**. The lines to be said, as ONE text: **one new line** between two lines
that follow each other in the same block of the page, **an empty line** (`\n\n`) where the page has an empty line, a rule or another block between them, and before and after every fixed sentence. (PLAN-F asks for this: a line that runs on into a
figure is then held back with it.) `""` when the page shows no line at all. `rec` is taken and not looked at. It never throws for a page. VOICE_CHAT hands the text whole to `Lantern.voice.say`.

## 1. What is a line

`text` starts at the button (no button: at the end of the element labelled `Conversation`), goes back to the person's own bubble, and from there forward to their next bubble or the
end: so what Lantern puts UNDER the button is read too. The person's bubble: `style.marginLeft === "auto"`, or `margin-left:auto` in the text of its `style` attribute (jsdom keeps only that).
Elements with a class that begins `vc-` are Talk's own and are no part of a reply. Then, element by element:

| what stands there | how it is known | its lines |
|---|---|---|
| a reply | `style.maxWidth` is `92%`, its first child not in a monospaced font | the `textContent` of its first child, split at line ends |
| the sums Lantern ran | the same, first child monospaced | none: WORK |
| the answer line | class `physresult` | its text |
| a note | `P` | its text; a `muted` one that ends in an ellipsis and does not begin with the warning sign is a note on the way ("Lantern gave the AI 2 passages…"): WORK |
| anything else (what was made, the check, a lesson, a proposal, a tile's own box) | | each block of text in it (P, DIV, LI, UL, OL, TR, H1 to H6, BR and the like begin a new line) is a line, a warning too |

In a box these are no lines, and BOX stands at their place: TABLE, PRE, CANVAS, svg, IMG, VIDEO, AUDIO, DETAILS, class `la-song` or `suite-chips`, an element with its own monospaced font. In
`la-sources` the first child is a line, each other child is BOX, and after it every `.danger` in it is a line (a quote that was not found). A hidden element is nothing. Buttons, inputs and selects are controls, not lines.

A line is handed over **as it stands**, spaces drawn together, nothing taken off or put in: `NEED: the child's weight in kg`, `=5 mL`, `Take [3] tablets`, `LOOKUP: poisoning`. No line at all: an
empty one, and a drawn rule (three or more of `- = _ * ~ | + : . # >`, dashes and dots, nothing else). A single `+` is a line.

## 2. What is told and not read, and by what sure test

When a test does not hold, the line is read. In this order for a line of a reply:

1. **WORK, a block for Lantern**: from a line `MAKE <KIND>:` to the first line after it that is only `END`, in the same reply. KIND: the list `KINDS` in RES_REPLY (copy it) or a kind of `Lantern.aiActions`.
   No END, or another MAKE line first: no block, all is read. What follows the first END is read, a second `END` too. `MAKE SURE:` is a sentence.
2. **CODE**: a run of lines each of which is wholly one `<code>` element, does not begin with `=` and is not told by 1, in which `Lantern.chatCode.blocks` (given the run between two fences without a label) finds a program. This
   is the page's own check of the page's own lines; a label (`dose`, `python`) is not shown and is not asked. A short program (one or two lines) is read out.
3. **WORK, a sum**: the line begins with `=`, and in the sums shown before the next reply the same line stands with a result that is no `error:`.
4. **ANSWER**: the line is `ANSWER: x`, and the first `physresult` before the next reply is x, whole; or, where x has marks in braces, the text round the marks stands there in the same order, from its first letter to its last. Compared without
   spaces, stars, backticks, hash signs. `The answer follows.` is then true, and nothing of the line is lost.
5. **GAP**: a mark in braces with `result` or `ans` in it (`{result mL}`, `{ANS1}`, `{ROUND(result,1)}`). The answer line too, if it holds such a mark, or if a `?` stands alone in it and the reply had a mark. No word of the line is said: half
   a dose is worse than none.

For a whole reply, before any of its lines: **SENT**, when a muted note that begins `Lantern ` and ends `again…` stands before the next reply; **SAME**, when its text is the text of the reply just before it and that one was not SENT.
The notes and sums between go on as in part 1.

## 3. The fixed sentences (they stand once, in VOICE_REPLY; NONE in VOICE_CHAT)

| name | words |
|---|---|
| WORK | `Some lines here are Lantern’s working: see the screen.` |
| ANSWER | `The answer follows.` |
| GAP | `A number is missing in a line here: see the screen.` |
| CODE | `A program is here: see the screen.` |
| SENT | `An earlier reply that Lantern sent back is here: see the screen.` |
| SAME | `The same reply is here again.` |
| BOX | `More is shown here: see the screen.` |
| NONE | `Nothing of this reply can be read aloud: see the screen.` |

For each run of lines told and not read: each of its sentences once, in the order they first come. No figure stands in any of them, so part F leaves them all spoken.

**What a person hears.** `=15*12` / `ANSWER: That is {result} mg for one dose.`: "Some lines here are Lantern's working: see the screen. The answer follows. That is 180 mg for one dose." With Lantern's own voice the last is F's sentence.
`The dose is {result} mg.` between two sums is no more read as "The dose is 180 mg": the page shows no number there, and the person is told so.

## 4. Decisions

- **No second parse.** VOICE_REPLY uses neither `rec.final`, `rec.answerText`, `rec.value`, `Lantern.voice.plain` nor `Lantern.voiceReplySums`; the test looks for the names. VOICE_CHAT's own `bare` goes: without VOICE_REPLY it says NONE.
- **VOICE_REPLY_SUMS is then reached by nothing, and `R.reply` in RES_REPLY by `Lantern.voice.plain` only**, which nothing calls. Both are left as they are tonight: seven tests name them, the rest of RES_REPLY is in use, and
  what is not reached does no harm. The lead may take VOICE_REPLY_SUMS and `R.reply` out in a round of its own.
- **Protocol lines (NEED, LOOKUP, LESSON, SOURCE, QUOTE) are read**, not told: any test for them can be a sentence for the person (finding 5), and "LOOKUP: poisoning" does no harm.
- **`[1]` is read.** A mark and a figure cannot be told apart (the review says so). The cost: with Lantern's own voice a sentence with its source mark holds a figure and is not spoken. Taking `[n]` off is a new rule and is not for tonight.
- **An earlier reply that was sent back is told, not read**, as the review says: a dose Lantern had put right is not spoken first. One that ended in LOOKUP, LESSON or a NEED Lantern answered is read.
- **A lesson shown under a reply, a document that was made and the check of the sentences are read whole**: they are on the page. Stop reading is there.

## 5. The microphone and the rest

**m1, in RES_MIC.** `R.record`'s handle gets `open` (false until the browser has given the microphone and the box is joined).
- *Watch.* From then on it looks once a second. When 5 looks in a row saw no block of sound, the microphone is let go and `done` rejects with
  `The microphone was turned off: no sound came from it on this device. Look at this device’s sound, then try again.` Counted by looks, as RES_PLAY does, so a machine that slept is not taken for silent. Sound that stops half way ends the same: what was heard is not kept. `hold` is watched too.
  Every way out clears the timer.
- *Stop while the browser asks.* `R.attend(...).stop()` with `open` false is over at once, as when nothing was said (`none(false)`); a microphone given later is let go at once, as today.
- *Room.* `R.lent` and `R.voiceFor` move, unchanged, to the new module **RES_LENT** (part `RES_LENT`, straight after RES_MIC): do that first and see the same tests pass.

**m1, in RES_LENT.** `R.lent` waits for a sign of life (`start`, `boundary`, `end`, `error`) after each `speak`: none in 8 looks of one second, a pause not counted: `synth.cancel()`, and it ends with
`This device’s voice did not begin: nothing was read aloud. Tap again, or choose one of Lantern’s voices in the Voice tile.`; after something was heard, `This device’s voice did not begin again: the rest was not read aloud.` Once a sentence has
ended with no `start` told, this device tells none, and the watch is off for as long as the page is open. The words, the voice, the rate and the order handed to the device do not change.

**m1, in VOICE_CHAT.**
- The line says `Waiting for the microphone. Allow it if the browser asks.` until the first `onlevel`; then `Listening… speak, then pause.`. Stop before that: `Nothing was heard: the microphone was not on yet.` (Back and forth: as today, `you pressed Stop`).
- A question sent while Talk listens: after a click or a key (the capture listeners are there), when Chat is busy and it listens, the microphone is let go at once and `Talk was stopped: your question was sent.` is noted. Nothing heard is put in the box. The tick stays.
- Every reply gets its button. The words are fetched at the press, not when the reply comes. `""` is said as NONE. In Back and forth `""` is as today: off, `there was nothing to read aloud in the reply`.
- Back and forth is not widened: off by default, five turns, the same words.

**m1, in VOICE_TILE_EAR.** The same: `Waiting for the microphone. Allow it if the browser asks.` until the first level, then `Speak, then pause.`.

**m2, in WRITER_SPEAK.** An error other than `language-unavailable`, `interrupted` or `canceled` is counted with the sentences not read: `Finished. 3 sentences could not be read aloud.`. The line at the foot, on English only, stays for `language-unavailable` alone.
A sentence with no Latin letter and no figure, given to a voice of the device whose language is written in Latin letters (en es fr pt de it nl sw id ms fil tl pl ro sv da no nb fi tr vi; any other: nothing is said), is handed over as now, and the end says:
`Finished. 1 sentence is in other letters than this voice’s language: it may not have been read.` (2: `2 sentences are ..: they may ..`). Both, when both are so.
For part F (PLAN-F.md, its needs, 1): Writer cuts "Give approx. 5 mg" in two and the voice cannot see that it is one. After `var u = new Utter(s.text)`: `u.near = { list: state.near, at: state.i };`, `state.near` made in `play()` as
`sents.map(function (s, k) { return M.text.slice(k ? sents[k - 1].end : 0, s.end); })`, and where a sentence has no `end`, `s.text + "\n"`. What was held back for its figures is no refusal and is not counted here: the line at the foot tells of it (F6).

**m2, in VOICE_NOTE.** The line lies over no warning: `.danger`, `.la-own`, `.physresult`, and a paragraph that begins with the warning sign, count with the controls when it looks for a free strip.

## 6. The findings, and the fate of each

| finding | fate |
|---|---|
| 1 `=5 mL` dropped | **floor** (c1): a line with `=` is told only when the page shows it worked out with no error; else read whole |
| 2 a wrong number after two sums | **floor** (c1): nothing is filled in; GAP. No number is said that does not stand there |
| 3 sentences of an earlier reply | **floor** (c1): read; one that was sent back is told (SENT), as the review says |
| 4 a line between END and END | **floor** (c1): a block ends at its first END; the line is read |
| 5 NEED, SOURCE, QUOTE in bold; no button | **floor** (c1: read as shown) and **mended** (m1: a button always; NONE) |
| 6 "Listening" while the browser asks; Stop does nothing | **mended** (m1): by the first sound; Stop is over at once |
| 7 the microphone stays on with a dead sound card | **mended** (m1): the watch of RES_PLAY, 5 seconds |
| 8 a typed question empties the line | **switched off and said** (m1): sending ends Talk; no microphone on without a line that says so |
| 9 a device's voice that never begins | **mended** (m1) in `Lantern.voice`, so in Chat and the Voice tile. The lent path of Writer, PDF and Learn to Read hands to the device as 1.24.66 did and is left |
| 10 a number no sentence says | **floor** (c1): told at its place (WORK), not said; the review's "Lantern worked out" is a sentence that is not on the page |
| 11 more in the braces | **floor** (c1): GAP |
| 12 a dose in a fence with a label | **floor** (c1): the label is not shown and not asked; read |
| 13 Writer, another script | **mended** (m2): still handed over, and said that it may not have been read. Lantern's voices at the end of the list: meant, left |
| 14 stars left over | **floor** (c1): the page takes the pair off, and what is shown is read; the answer once |
| 15 "Finished." with no sound | **mended** (m2) |
| 16 the line at the foot over a warning | **mended** (m2) |
| not counted: `[1]`; a program with no fence | read as shown |

Closed by the floor: 1, 2, 3, 4, 10, 11, 12, 14 and most of 5 (9). Mended: 6, 7, 9, 13, 15, 16 (6), and the button of 5. Switched off: 8 (1).

## 7. Tests that change with the ruling

Found by running the suites on a scratch page in which the acceptance test's own reading of the page stood in for VOICE_REPLY. **Never bend the code to these: the lead changes them.**

- **`tests/review3_voice_chat_1267.js`** (part `replies`: 92 rows fail, 44 known are now right, 6 stay). All 92 want a filled number or the old words. The `must` of a sentence whose page text has a mark in braces ("The child takes 210 mg") becomes GAP; `The answer is ..`,
  `A block of code, not read.`, `The sources are on the page, not read.` become part 3's sentences; `Warning: ` before a note goes. In `tests/review3_voice_lib.js` `M.silent` must take a line with a mark as told where GAP stands, and an earlier reply where SENT stands. Fixture
  `replies.json`: s2 s9 s12 s14 s15 m1 m2 m3 m5 m6 m8 to m13 m16 m17 k1 to k8 k20 k21 l1 l12 f1 f2 f6 f9 g2 g3 g4 u1 u2 u4 o1 x16 to x20 x29 x30 x31 x33 x34 x43 x46 x48 x61. Simplest and surest: leave its `sent` and `shown` rows (byte for byte) as they
  are and hand "what is read" to `tests/voice_floor_chat_1267.js`, which holds the same 241 to the floor.
  `known.json`: out go findings 1, 2, 4, 5, 12, the rows l2 l6 x22 x23 of 3, s7 s21 s24 x8 of 11, n3 of 14, and 6, 7, 8, 9, 15 with m1 and m2. x21, x33 (told, by SENT), x1 (told), x9 and s13 (GAP) are right by the ruling and wrong by the old row. The Russian and Hindi rows of 13 stay: the panel says more now.
  Part `talking`: the row after "a typed question .. while Talk listens" waits a minute for a microphone that is off; take its `s.speak()` out. The microphone's rows need no change.
- **`tests/browser/review3_voice_chat_1267.py`**: the same `must` rows for its 30, `words30.json` written anew; `known_browser.json` empties but for s-rows that want the old words.
- **`tests/review2_voice_chat_1267.js`** (18 rows): bold answer, answer lower, error, unknown fn, empty (it has a button now), fmt spec, mid text result, steps in prose, percent ans, two sums prose, result word, step1 prose, ans across, eq pct, fence problems, two exprs same line, result step order, step in an earlier reply: GAP for the number. Its browser
  twin `tests/browser/review2_voice_chat_1267.py`: the same rows.
- **`tests/voice_reply2_1267.js`** (13 rows): two sums; a dose, then the most in a day; three sums; named by its place; a number before any of two sums; one sum; a source mark (`[1]` is read now); a program, a sketch (`A program is here: see the screen.`); a shell command of one line (read out). Those are 10. Three more, "a question typed while it reads" and "VOICE_REPLY_SUMS
  / VOICE_HEARD cut out alone", use a stand-in of Chat that shows no reply: its `s.reply` must put the reply on its page first (a `div` with `max-width:92%` and the text in a `div` inside). "Without VOICE_REPLY the answer is read as a number" becomes NONE.
- **`tests/voice_chat_1267.js`** (5 rows): `The answer is ..` twice becomes `The answer follows. ..`; a program of two lines is read out; `not read` under a table becomes BOX; "a reply with nothing to read" (`=12/470` over the stand-in): `""`, off, as today. Its `s.reply` needs the bubble too.
- **`tests/review_voice_tiles_1267.js`** (1 row): "none under a reply with nothing to say": there is a button now.
- **`tests/browser/voice_e2e.py`**: "its reply is read aloud" looks for `14.4 volts` in what the device was given: it stays right with a device's voice, and with Lantern's own is F's to change.

## 8. Not sure, and left

- How a real browser times the first block of sound after the microphone is allowed; 5 seconds is RES_PLAY's figure, not a measured one. No live microphone was used.
- A device whose voice tells no `start` and whose very first sentence is longer than 8 seconds would be cut once. No such device is known here.
- The number of an ordered list (`1.`) is drawn by the browser and is in no text: a plan that was made is read without its numbers.
- `Could not reach the model: ..` is shown by Chat without its views: no button there. That is Chat's own module (ASSIST_CHAT), not opened tonight.
- A block with no END, and a program with no fence, are read out line by line. Long, and nothing is lost.

## NEEDS FROM THE OTHER SUBSYSTEM

PLAN-F.md was read after this was drafted; what it gives covers this, and its two needs are met above (one text; `u.near`). What it must keep to:

1. **An empty line before a fixed sentence of part 3 is a sure end of a sentence** (each begins with a capital letter): else a sentence of Chat's is held back with the figure above it. After a line that ends in a colon F joins them; then F's own sentence stands there, which is right.
2. **A text in which every sentence holds a figure is no error**: F's `leftOut(...).all` is false then, so `Lantern.voice.say` speaks the fixed sentence and ends with done true.
3. **RES_MIC is m1's this round, with the new RES_LENT** (`R.lent`, `R.voiceFor`, moved out of it), and **WRITER_SPEAK is m2's**. No order of F owns them. f2 (VOICE) must call `R.lent` with the same parameters as today.
4. The order of merging does not matter; the last row of `tests/voice_floor_reading_1267.js` (Writer, "approx.") needs m2.
