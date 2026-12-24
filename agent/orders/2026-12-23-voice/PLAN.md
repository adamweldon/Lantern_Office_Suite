# The voice, mended after three reviews (for 1.24.67)

Sub-lead's plan, 2026-12-23. Source: `wip-2026-12-23-voice` (e6ce1be). Eight orders, one wave, no shared module. The lead's
thirteen rulings are kept; where this file goes past them, or says one cannot be done as written, it is marked **[sub-lead]**.

| order | title | owns (new in capitals first) | model |
|---|---|---|---|
| v1 | What the voice says for what is written | RES_SIGNS, RES_NUMBERS, RES_UNREAD (new), RES_TEXT | Opus, then an Opus reviewer |
| v2 | Subtitles, scripts, the narrator in Video | RES_CUES (new), RES_SPEAK, VOICE_VIDEO | Opus |
| v3 | Lantern.voice, microphone, corrections | RES_REPLY (new), VOICE, RES_MIC, RES_SPELL | Opus |
| v4 | The voice lent to a browser with none | VOICE_NOTE (new), VOICE_STANDIN, RES_PLAY | Opus |
| v5 | Talk and Read aloud in Chat | VOICE_REPLY (new), VOICE_CHAT | Opus, then an Opus reviewer |
| v6 | The Voice tile, split in three | VOICE_TILE_CAST, VOICE_TILE_EAR (new), VOICE_TILE | Opus (Sonnet can) |
| v7 | An ear file checked whole | RES_UNPACK, RES_EAR | Sonnet |
| v8 | Help page, Search, a backup's names | GUIDE_VOICE, RESTORE_GROUPS | Sonnet |

New engine modules are named RES_ because the replays and the second thread (`R.source()`) take the engine by that name.
**A module RES_X must hang what it makes on R inside `L.resonance.part("RES_X", function (R) {...})`**, or the worker lacks it.

**Integrate when all eight have reported PASS.** Each passes its own checks alone; the few that need two are marked `all`.

## The contract between the orders

Nobody changes these. Each user tests for the name first and does what it does today when it is missing.

| name | gives | made by | used by |
|---|---|---|---|
| `R.unread(text)` | `{count, first, say, all}`; nothing left out: `{0, "", "", false}` | v1 (stub now) | v3, v4 |
| `R.readText`, `R.sentences`, `R.pronounce` | as today; never throw for text (pronounce still does for `[..]` that is no sound) | v1, v3 | all |
| `[=SH]` in a text | sounds said to be sounds, whatever the rule for brackets | v1 | v3 (`V.sound` of one with no vowel) |
| `R.ownWords()` | the corrected words as kept, folded: small letters, no accents, straight apostrophe (`["cafe", "3m"]`) | v3 | v1 |
| `R.reply(text)` | a reply's text made into what is read | v3 | V.plain |
| `R.cues(text or list)` | `{list: [{start, end, text}], bad, badFirst}` | v2 | v2 |
| `R.captions(text or [{start, end, text}], o)` | clip with `late: [{text, start, over}]`, `bad`, `badFirst` | v2 | v3 passes it on, v6 and VOICE_VIDEO say it |
| `R.who(line)` | `{who, text}`; no name: `{who: "", text: line}` | v2 | v6 |
| `R.play(text or clips, o)` | `{done, error, stop(), pause(), resume()}` always; done never rejects: true read whole, false stopped (error null) or failed (error an Error) | v4 | v3 |
| `V.say(text, o)`, `V.play(clips, o)`, `V.sound(letters)` | the same handle and `unread`; never throw. New in o: `lang` | v3 | v5, v6 |
| `V.clip`, `V.captions`, each clip of `V.script` | carry `.unread`; may throw an Error with words for a person: the caller catches | v3 | v2, v6 |
| `V.silent()` | `""` or `There is no sound on this device: Lantern cannot read aloud here.` (no AudioContext and no device voice) | v3 | v6 |
| `V.picked()` | the voice stored under Read to me with, `""` when none; does not wake the engine | v3 | v4 |
| `V.hush` | `[fn]`, called each in a try before Lantern speaks or listens; never by `V.stop()` | v3 (`V.hush = V.hush or []`) | v4 pushes its stop |
| `V.stop()` | stops Lantern.voice's own speech only (today's) | v3 | v4 before it speaks |
| `V.listen(o).done` | `{text, words, sounds, note, spoke, cut, cancelled, clip}`; rejects with a person's words, `name` kept | v3 | v5, v6 |
| `V.fix(word, sounds)` | `""` kept or taken out, else the sentence why not; still throws `Unknown sound ..` | v3 | v6 |
| `Lantern.voiceNote` | `{show(text), hide()}` | v4 | v4 |
| `Lantern.voiceReply.text(rec, button)` | what is read | v5 | v5 |
| `Lantern.voiceCards` | `{cast, reads, ear}`, each `fn(kit)` -> element | v6 | v6 |

Leaving a tile: VOICE, VOICE_STANDIN, VOICE_CHAT and VOICE_TILE_EAR each hear `hashchange` for what is their own.

**`R.unread(..).say`**, word for word: `1 word or sign could not be read aloud: “X”.` and
`N words or signs could not be read aloud (the first: “X”).` Nobody else words it.

## Part 1. The reading (v1)

The steps: markup and links; `R.signs`; corrected words with a digit (`R.ownWords()`, whole words only, said by
`R.pronounce(key)`); short forms; `R.numbers`; tokens. What passes between them: plain letters, digits, ASCII signs, and
U+00B0, U+00B5, U+03A9 (degree, micro, ohm), U+2212 (a sure minus), U+2013 (a sure range or pause).

**1.1 Brackets [sub-lead].** `[...]` is sounds when every item is one of the engine's 39 sounds (and AH, ER as they are), a
digit stands only on a vowel and is 0, 1 or 2, **and at least one item carries a digit**. Or when it begins `[=` and every item
is a sound. Else the brackets are taken off and the words read. Tried over the brackets in Lantern's source: the rule takes
only `[HH AH0 L OW1]`, the notation's own example. The other rules read more text as sounds and gain nothing there: "or two or more
items" takes `[L R]` and `[P T]`, "all are sounds" takes `[k]`, `[K]`, `[AH]`. `[A0]` is text (A is no sound). A sound list is
set aside before any other step: today `[HH AH0 L OW1]` itself breaks in a sentence, because `0 L` is read as "zero liters".
**1.2 Fractions.** A fraction character becomes a/b, with a space before it after a digit. 1/2, 1/4, 3/4 and thirds, fifths,
sixths, eighths are "one half", "three quarters", "three eighths"; other a/b stay "a over b" (120/80). A whole number then a
fraction: "two and one half". `1-1/2` is that only before a unit or a measure (inches, cups, tablets); else 1.6.
**1.3 Units.** Looked up by the letters as written. m is milli and M is mega, always. K and k are kilo. MG, ML, KG, KM, CM, MM,
LB, OZ in capitals are the small ones. Any other case (`mhz`, `mpa`) is spelled. c, f, a, T, t after a number: `C`, `F`, `A`
units; `c`, `f`, `a`, `T` letters; `t` tonnes. New: µg, ug, mcg, µL, µA, µm, µV, µSv; mΩ, MV, mPa, mM (millimolar),
tsp, tbsp, dL, mmol, mEq (milliequivalents). A letter straight after a year is no unit: `1990s` "nineteen nineties".
**1.4 Per.** `/` after an amount and before a unit, a number with a unit, or a word (day, dose, night, person ...) is "per", each
time (`mg/kg/day`). Between two bare numbers it is a fraction or "over". Between two words it stays as today.
**1.5 Minus.** U+2212 is minus everywhere. A hyphen or an en dash straight before a number is minus at the start, after a space,
an opening bracket, `=`, `:`, or a sign (`≤-18`, `<-5`), and after a range dash. A number with `e-3` keeps its minus.
**1.6 A dash between two amounts** (an amount may carry its unit, `5 mg-10 mg`; U+2011 is a hyphen). An `=` after the second:
minus. No spaces round it, or an en dash: "to" when the second is the larger (every step of a chain), else "dash". A hyphen
with a space on each side: "dash".
**1.7 A spaced hyphen after a word, before an amount.** "dash", but a pause when the amount is of a thing that cannot be below
nought (mass, volume, length, time, tablets, drops, times) and the word before is not an amount in the same unit. So
`Paracetamol - 500 mg` pauses, `Temperature - 5 °C` and `2 hours - 1 hour` say "dash". An en or em dash there: a pause, as now.
**1.8 A colon between two numbers.** A time when am, pm, o'clock, noon, h or UTC follows, or at, by, from, until, till, before,
after, since, around, about, between stands before (and "to" with a time on its other side), or a part begins with 0, or the
second is 00, or the hour is 13 to 23, or there are seconds. "to" when it cannot be a time (the second part is one digit, or
three, or over 59; the first over 23; spaces round it) or ratio, dilute, dilution, scale, mix, mixture, parts, solution, bleach,
compressions, gear or reduction is in the sentence. Both kinds of sign, or neither: "colon". A name or a hyphen straight before
it (`John 3:5`, `60204-1:2016`): never "to".
**1.9 Powers.** "to the power six", "to the power minus three"; squared and cubed stay. `1e-3`: "one e minus three".
**1.10 Marks.** Cross mark (U+274C, 2717, 2718, 2716), check mark (2705, 2713, 2714, 2611), warning (26A0), prohibited (1F6AB),
skull and crossbones (2620, 1F480), up, down, left arrow; the right arrow stays "to" between two things and is "right arrow" at
the start; infinity; is not equal to (also `!=`, and = with U+0338); less than or equal to and more than or equal to for `<=`, `>=`
(≤, ≥ stay "at most", "at least"); about for `~` before a number; pounds, euros, cents, yen, rupees after the amount; feet and
inches for `6'`, `6"` where no quote is open. Greek letters alone by name.
**1.11 Not read.** Letters of any other script: each run with no space in it counts one, and is passed over. A sentence with more
such runs than words it can say is not read at all, all of it counted. Digits of other scripts are digits. A picture or sign with
no name counts one; bullets, music signs, quotation marks, dashes, joiners and skin tones count nothing.
**1.12 The rest.** A number with a unit is never a year. `50 %` is percent. `2 x 500 mg`, `5 * 3` "times"; `2 x 4` stays "by"; `2x daily`
"two times". `1,5` alone "one comma five"; `1,2,3` stays a list. `No. 4` "number four". am and pm after a time: one word whose
sounds are the letters' names. A full stop between a letter and a digit ends a sentence. U+00B4 and U+02BC between letters are
apostrophes. œ, ø, ß, ł, đ are folded; a soft hyphen goes.

## Part 2. Subtitles and scripts (v2)

2.1 Tags taken off: those of VIDEO_CAPTIONS, u, s and `{\\...}`. Every other `<` `>` is text and reaches the reading. 2.2 References
(`&lt; &gt; &amp; &nbsp; &quot; &apos;`, numbers) are decoded after that, in both kinds of file. 2.3 Sorted by start; equal starts
keep their order. 2.4 A line of times begins a cue wherever it stands; a bare number just before it is its number. 2.5 A block with
no times: it goes on the cue before it, unless its first line is a bare number or it holds something shaped like a time: then it
is `bad`, and `badFirst` its words. WEBVTT, NOTE, STYLE and REGION blocks are neither. 2.6 An end not after its start: ordinary
speed, never "late". 2.7 A line too long: up to 1.6 times faster as now, whole, in `late`. 2.8 Over 200,000,000 samples:
`The subtitle at 99:59:05 is too far on: a voice track here can be 2 hours long at most.` (the hours worked out from the rate).
2.9 Who speaks: a name of 1 to 30 letters (with accents), figures, spaces, `.` `'` `-`, that begins with a letter, may be
followed by (words), then a colon that does not stand between two figures. 2.10 VOICE_VIDEO's words: `Could not speak the captions: ` + the error;
`These captions have no words to speak`; `The old voice track is taken out.` A cast for captions in Video is not built: the module's
header stops promising it.

## Part 3. Lantern.voice (v3)

3.1 The handle as in the contract; `error` is set before done resolves. 3.2 With `silent()`, say gives a handle that has
failed; nothing is thrown. 3.3 `lang` not English: a device voice of that language, else error `Lantern’s voice reads English only: this was not read.`
3.4 A stored voice: text, or a number (412 or "412" is the person 412); all else is "none chosen". 3.5 A corrected word is letters
(with accents), figures and apostrophes, at least one letter: else `One word at a time: ...`, or `A correction needs a word in English letters.` Kept in
small letters with its accents; the engine's own table is by the folded word. 3.6 `V.sound`: checks by `R.pronounce("[..]")`, gives vowels their
digit, and uses `[=..]` for sounds with no vowel. 3.7 `R.reply`: a line of `NEED`, `LOOKUP`, `SOURCE(S)`, `QUOTE` goes only with a colon or `[n]` right
after the word; a line that begins `=` goes unless it is `=`, a space and an amount; a MAKE block goes to its last END before the next
MAKE or to the end of its own indented or listed lines when it has none; a fence, closed or not, becomes a sentence of its own: `A block of code, not read.`; a
markdown table stays (it is read row by row today, rightly); marks and pictures stay. 3.8 `cut`; 20 seconds from the first word; `wait` as now.
3.9 No microphone: `No microphone was found on this device.` 3.10 On hashchange: speech stopped, listening cancelled.

## Part 4. The stand-in and the player (v4)

4.1 to 4.10 are the goal of v4 in `plan.json`, sentence by sentence. The choices in it that are mine: **the device is waited for until 3
seconds after the page opened**, and Lantern's voice reads the first tap only when that has passed with no voice (a list that fills later still loses that one tap: ruling 4 cannot be kept to the letter, as nothing tells a slow list from an empty one); **cancel tells
an utterance with no onerror handler `onend`** (Firefox does; PDF hears nothing else); **these modules do not stop a device voice when a tile is
left** (ruling 4 over ruling 5; by reading, WRITER_SPEAK cancels on every change of tile already), while they stop Lantern's own; a device voice chosen under Read to me with is Chat's alone.
Learn to Read and PDF obeying a chosen Lantern voice, and Writer opening on it, come free here (ruling 13).

## Part 5. Chat (v5)

5.1 to 5.9 are v5's goal. The count of 5 is of questions sent by themselves; any click or key on the page starts it again. The five are
read out; then `Back and forth is off: it stopped after 5 turns with no tap. Tick it to go on.` After a send with no reply when Chat is
no longer busy: `Back and forth is off: no reply came.` Sure enough to send stays .6: finding 7 (it seldom goes by itself) is left, the
label says "when it is sure". Sources and the passage box are not read; if they are on the page, once: `The sources are on the page, not read.`

## Part 6. The tile (v6)

6.1 to 6.9 are v6's goal. Words: `There is nothing to say yet.`; `Working: a long text takes a moment.` (over 3,000 characters, painted before the work by a
timer); `2 subtitles could not be read (the first: “..”).`; `1 line runs 2.4 seconds past its slot: “..”. Shorten it or give it more time.`; `There are no lines
yet.`; `To take a correction out, keep the word with its sounds left empty.`; `Taken out: gauge.`; `Chat reads with the voice chosen here. Learn to Read and PDF do when it is one of
Lantern’s. Writer has a list of its own.`; `That was cut at 20 seconds: the end is missing.`; `Check every number and unit it heard.`

## Part 7. The ear file (v7)

**Ruling 9 cannot be done as written: an ear file has no length in its header** (a name line, a line about it, the packed text). What works,
measured: the reader's count of bytes used. All 22 damaged files tried (cut at 11 places, one letter changed at 6, five others) are refused,
each in under 1.5 s, and whole ones taken, on a scratch copy. A good ear takes 60 ms to open, so no second thread is needed.

## Part 8. The help page (v8)

8.1 What it does: for "and it reads anything": `It sounds like a machine. It speaks English only: words in other letters could not be read, and Lantern says how many.` 8.2 Say it: the example
becomes `Example: Set it to 25°C for 1/2 h, then add 3 kg. is read as set it to twenty five degrees Celsius for one half hour, then add three kilograms.` and after it: `Where the writing can
mean two things the sign itself is said: 4 - 6 is four dash six, 1:50 is one colon fifty.` 8.3 A voice for a film: add `Lantern counts the subtitles it could not read.` and `Press it again after
a change: the new voice takes the place of the old one.` 8.4 How Lantern reads: `Chat uses the voice chosen under Read to me with. Learn to Read and PDF use it when it is one of Lantern’s; else they use this
device’s own voice, or Lantern’s when it has none. Writer has its own list, and opens on yours when it is one of Lantern’s.` and `To take a correction out, keep the word with its sounds left empty.` 8.5 Talk to
the AI: `With Back and forth ticked, Lantern sends what it hears by itself when it is sure of every word, reads the reply aloud and listens again. It stops after 5 turns with no tap. Leaving Chat turns the
microphone off.` 8.6 The same: `It listens for 20 seconds at a time. Check every number and unit it heard: it takes milligrams for kilograms and fifteen for fifty, and sounds sure of it.` 8.7 Nothing else changes; the cast's section
stays. 8.8 Credits word for word.

## The checks, on today's page

| command (`node tests/...`) | checks | fail today | alone (`own`) |
|---|---|---|---|
| `voice_reading_1267.js` | 248 | 200 | 199 of 246 |
| `voice_subtitles_1267.js` | 41 | 31 | 30 of 40 |
| `voice_core_1267.js` | 67 | 52 | 50 of 65 |
| `voice_standin_1267.js` | 52 | 38 | 37 of 51 |
| `voice_chat_1267.js` | 44 | 31 | 31 of 44 |
| `voice_tile_1267.js` | 40 | 34 | 34 of 40 |
| `voice_ear_1267.js` | 77 | 39 | 39 of 77 |
| `voice_help_1267.js` | 50 | 32 | 31 of 49 |
| probe key `voice` (`probe_lines.txt`), Chromium, twice the same | 21 facts | 18 | |

What passes today is `held` rows, or cannot be told from right yet. Each took under 35 seconds. **Only v7's check was seen to pass** (on a
scratch copy of v7 alone). The other seven were not tried against a stand-in: they may ask for something two of these rules forbid
each other. A worker who finds that reports it, and the check is mine to have got wrong. With the nine stubs in, the engine and tile replays read as before.

`run_all_lines.txt`: 14 lines (these eight, the five replays, `voice_e2e.py`).

## Old rows the lead changes before the wave: `widen.json`

13 rows of `say.json` that the rulings read otherwise; `café` and `3M` kept, not refused; `[sighs] Fine` is "sighs fine"; three questions becomes five; the lists of
modules cut or opened get the new names. "5 - 3" and "6:30" are right today and would FAIL otherwise. The README of the voice names four suites whose
record of the tiles and of the lesson search moves: the lead's.

## The findings, and where each went

**Engine review.** 0, 1, 2, 3, 4, 5, 5b, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 22 (S), 23, 24, 25, 27, 28, 29, 31: v1. 21 (`1,5`): v1. A32: v2. A33: v3. As a machine:
no AudioContext v3 and v4, long sentence v4.
**Stand-in review.** 1: v1, and v3, v4 for the error. 2: v3, v4. 3, 5, 7, 8, 10, 15, 16: v4. 4: v4 (v8 the words). 6: v3, v4. 9, 13, 14: v3. 11: the speed v2; the letter A left. 12: v8.
**Tiles review.** 1: v5. 2: v1. 3: v3 (microphone), v5, v6. 4, 14: v3 and v5. 5, 13, 15, 16: v2. 6: v5, v8. 8: v3, v5, v6. 9: v2. 10: v6. 11: v7. 12, 19: v5. 17, 18: v3. 20: v5, v6. 21: v6 (long and empty). 22: v3. 23: v8. 24: v2 (track), v5 (likely), v8 (selftest). 25: v1, v8.

## Known, left

- **The ear** (engine B1 to B5, tiles 7 and hospital in 6): milligrams heard as kilograms, teens as tens, a word not on the list heard as one that is. Needs teaching
  again. The help page and the tile say to check. For Adam.
- **Words in two sounds** (H: wound, wind, live, lead, close, use, read, refuse) and vitamin A, the letter A in Learn to Read; **litre** and other words the net
  gets wrong (L): ruling 13. Sounds need a sentence read for its sense.
- 19 capitals not in the table spelled, formulas (NaCl, H2SO4), CO, WHO, US read as words; 20 `1 000 mg` (it may be 1 and 000, or `2 500 mg tablets`: not sure); 26 telephone numbers, 911,
  0x1F; 30 dates; `$5-10`; `w/o`; `Ca²⁺`; `SAE 10W-30`; 22's `page 9.5 mg`.
- The sound of other scripts (the reviewer's right was the words spoken): counted and said instead.
- Unmarked text in Spanish or French is read with English sounds: nothing says what language it is. The list says the voice speaks English only.
- Whether Back and forth should exist (Adam), and 7: it seldom sends by itself.
- Writer goes on to its next sentence when something else stops the voice (its onerror is its onend, as in Chrome today): WRITER_SPEAK is not owned.
- VIDEO_PANELS' old sentence "Lantern has no speech model". Save WAV of a very long text still holds the page (said first now).
- Three steps in History for the narrator, if two cannot be had. A cast for captions in Video.
- The licences of the pronunciations and the learned weights (engine review, C): for Adam; the credits stay.

## The KNOWN rows each order should turn right

| order | engine replay (252) | stand-in (46 and 5) | tiles (46 and 32) |
|---|---|---|---|
| v1 | about 164 of the 197 `say` rows (all but 19, 20, 26, 30, four of 25 and the seven odd ones above), `word "6 am"`, `reply` of a link and of the no-entry sign, `caption "[music]..."` | (1) all; browser: the letter, the PDF page | (2) all; (14) a sum with a star; (25) |
| v2 | the two captions with < and > | (11) Say it slowly | (5), (13) captions, (16); browser (5), (9), (15), (24) track, (2) in Video |
| v3 | `reply "NEED .."`, `reply "= 5 mg"`; no sound output with v4 | (9) two, (13) two, (14), (6) say twice; (2) two with v4 | (4), (14) two blocks, (17), (18), (22); browser (3) microphone, (8) with v5 |
| v4 | no sound output | (3), (4) three, (5) six, (6) two, (7) four, (8) two, (10), (15), (16), (2) three; browser (3), (6), (7) | none |
| v5 | none | none | (12), (19), (24) likely, (22); browser (1), (3), (6) without end, (12), (14), (19), (20), (22) |
| v6 | none | none | (13) tile, (20); browser (2) Save every line, (3) Listen, (10), (21) |
| v7 | none | none | (11) two |
| v8 | none | (12) three | (6) help page, (24) selftest; browser (23) |

Stay KNOWN: engine 20 `word` rows less one, 27 `ear` rows, about 33 `say` rows; stand-in (11) the letter A; tiles (1) in the node replay (it reads the raw line, with no
page), (6) three (61% sure, hospital, "confirmed by the person": as Adam had it built), (7).

## What a reviewer should try to break

- v1: right texts above all: leaflets, recipes, wiring tables, timetables, scores, verses, version numbers, maths with units, two dashes in one line, a quote after a figure, brackets in lists; then every sign beside every other.
- v5: what is on the page against what is heard, over ten kinds of reply; the box edited in every way between two taps; leaving at every step.
- v4 with v3: a queue, a cancel, a reply and a letter in every order; voices that come at 0, 1, 2.9 and 5 seconds.
