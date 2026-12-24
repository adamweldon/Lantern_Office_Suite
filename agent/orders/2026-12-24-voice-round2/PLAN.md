# The voice, round two (for 1.24.67): mends after the two second reviews

Sub-lead's plan, 2026-12-24. Source: `wip-2026-12-23-voice` with round one merged. Four orders, one wave, no shared module. The
lead's rulings are kept; where this file fixes what he left open, or departs from his words, it says **[sub-lead]** and why.
Round one's PLAN.md (`agent/orders/2026-12-23-voice`) still holds where this file is silent; its 1.7, 1.8 and the `C`, `F`, `t` of 1.3 are replaced.

| order | title | owns (new in capitals) | model |
|---|---|---|---|
| r1 | What the voice says: no meaning guessed, no sign silent | RES_SIGNS, RES_NUMBERS, RES_UNREAD, RES_TEXT, new: **RES_FIGURES, RES_UNITS, RES_MARKS, RES_BETWEEN** | Opus, then an Opus reviewer |
| r2 | Read aloud and Back and forth in Chat | VOICE_REPLY, RES_REPLY, VOICE_CHAT, new: **VOICE_REPLY_SUMS, VOICE_HEARD** | Opus, then an Opus reviewer |
| r3 | Sound that never starts, one voice to a tap, the line at the foot | RES_PLAY, VOICE_STANDIN, VOICE_NOTE, VOICE, WRITER_SPEAK | Opus |
| r4 | A warning in capitals is a word | RES_SPELL | Sonnet |

r3 is Opus: it stands in the place of the browser's own voice on every device, and its rules are about time. r4 is the fourth order the
lead allowed: finding 25 of the reading review is marked SAFETY and sits in RES_SPELL, which no other order owns.

## Names shared between orders (nobody changes these)

| name | gives | made by | used by |
|---|---|---|---|
| `R.figures` | `{say, whole, plain, year, nth, power, part, cash}` exactly as today | r1: moves from RES_TEXT to RES_FIGURES | r1 |
| `R.units` | the table: `{unit(name) -> {one, many, k, f} or undefined, word(name) -> the same or undefined, names: [name]}`; `k` and `f` as in today's `U` and `W` | r1: RES_UNITS | r1 |
| `R.marks(text)` | text with every sign that is not between two amounts and must be said put as its name in words | r1: RES_MARKS | r1 |
| `R.between(list, text)`, `R.isUnit(x, name, gap, rest)` | as today | r1: move from RES_UNREAD to RES_BETWEEN | r1 |
| `R.readText`, `R.sentences`, `R.unread`, `R.sayable`, `R.signs`, `R.numbers` | as today; never throw for text | r1 | all |
| `R.reply(text)`, through `V.plain(text)` | as today, but no `[n]` is taken out (it sees no page), and only fences that hold a program become `A block of code, not read.` | r2 | VOICE, r2 |
| `Lantern.voiceReply.text(rec, button)` | what is read | r2 | r2 |
| `Lantern.voiceReplySums` | `{fill(text, before, values) -> text}`; the worker may add names, none leaves | r2: VOICE_REPLY_SUMS | r2 |
| `Lantern.voiceHeard` | `{row(heard, input) -> element, likely(texts) -> [word], look()}`; `Lantern.voiceChat.heardRow` and `.likely` stay and point at them | r2: VOICE_HEARD | r2 |
| the handle of `R.play` | as in round one: done false and `error` when sound did not start | r3 | VOICE, r2 (shows `h.error.message`) |
| `Lantern.voiceNote` | `{show(text), hide()}` | r3 | r3 |

A module RES_X hangs what it makes on R inside `L.resonance.part("RES_X", function (R) {...})`, or the second thread lacks it.
Every name is tested for before it is used: each of the new modules cut out alone must leave a voice that speaks.

## Part 1. The reading (r1)

**Two principles.** (A) No meaning is made from words that stand near. (B) No sign is silent: it is read by a rule that is surely right, or
said by its name. A plain true reading is right; a smooth guess is wrong.

**1.0 The split first.** Move, run the first round's test and the two replays, see the same words, then mend. RES_FIGURES: `ONES` to the end of
`R.figures` (RES_TEXT). RES_BETWEEN: `var YEAR` to the end of `R.between`, with `R.isUnit` (RES_UNREAD). RES_UNITS: the tables `U`, `W`, `LOW`
(RES_NUMBERS). RES_MARKS **[sub-lead: the fourth]**: rules 1.2 to 1.4 for signs beside words and letters; there is no room for them in RES_SIGNS (9,954) or
RES_NUMBERS (9,930). With RES_FIGURES alone cut, RES_TEXT says the figures one by one (its fallback asks for `R.figures` as well as `R.numbers`).

**1.1 A colon between figures.** One rule, whole:

- It is **clock-shaped** when it is H:MM: hour 0 to 23 in one or two digits, minutes 00 to 59 in two, no spaces round the colon.
- It is a **time** when it is clock-shaped and straight after it (one space of any kind or none) stands `am`, `pm`, `a.m.`, `p.m.`, `o'clock`, `h`,
  `hrs`, `UTC` or `GMT` (the last two in capitals), as a whole word. Nothing before it, and no other word, counts.
- **A list shares the mark of its last item**: clock-shaped figures joined to the marked one by `and`, `or`, `to`, `-` or an en dash, and before such a
  join by commas (`6:15, 14:15 and 22:15 hrs`).
- Everything else is said "colon", each part as its figure: `at 6:30` "at six colon thirty", `1:20` "one colon twenty", `07:05` "zero seven colon zero five", `1:2:4`
  "one colon two colon four", `1 : 10` "one colon ten". It is **never "to"**. A dash between two that are no times is "dash".
- A time is said as today: "eight fifteen a m", "seven oh five a m", "eight o clock a m", "twenty one forty hours".

**[sub-lead] Two departures from the ruling's words.** *A seconds part is no mark.* `10:26:26` and `20:20:20` are fertilisers, `1:10:10` a mortar; read as a time
the colons go silent. `1:23:45` is "one colon twenty three colon forty five", which the reviewer allowed. *A mark is not shared forward, nor over
a bare comma.* `Bleach 1:10, 8:30 am` is a log line with a ratio in it, and `8:15 am and 1:20 bleach` another; both would become times by the ruling.
Time zones are held to UTC and GMT: `EST`, `MST`, `CAT`, `BST` are other things too (MST is morphine).

**1.2 Dashes.** (hyphen U+002D, U+2010, U+2011; figure dash U+2012; en, em, bar U+2013 to U+2015; minus U+2212.) In this order:

1. **U+2212 is "minus"** wherever it stands before a figure, a space between them or not; elsewhere it is "minus" too.
2. **"minus"** for a hyphen or an en dash with **nothing between it and the figure after it**, when what stands before it is one of: the start of the text or line; a
   `^` or the e of `1e-3`; an opening bracket; `= < > ≤ ≥ + * /` or their words; a colon or comma; or a space with a word before that. **Not** when a figure, a unit, an amount, or `am`/`pm`
   (with points or without) stands before it, space or no space (`10 -15 mg`, `9 a.m.-5 p.m.`: 3), and **not** when the amount is of a kind that is never below
   nought (mass, volume, length, time, things counted) unless an opening bracket or one of `= < > ≤ ≥` stands before the sign (with a space or not): those are "dash".
   What else it could be, tried: a dash that lost its space (`Paracetamol -500 mg`, `Boil -1 minute`: caught by the kind, "dash"); a sloppy range (`2 -3 tablets`:
   caught, "dash"); a list mark with no space (`-2 eggs`: a thing counted where the table knows it, else "minus two", as today); an option of a command
   (`-5`: "minus five", which is how it is said). The cost: `Weight change –5 kg` is "dash five kilograms", true and plain.
3. **Between two amounts** (round one, 1.6) stays: "to" when it goes up with no spaces, or with a spaced en dash; `10 - 3 = 7` is "minus"; else "dash". A spaced em dash, `--` and
   the dash of `10-<15 kg` are "dash" ("dash dash" for `--`). After am or pm: "to" or "dash".
4. **A dash with a space after it and an amount next is "dash", whatever stands before it**: `at – 20 °C`, `Weight change: - 5 kg`, `Paracetamol – 500 mg`, `Morning - 2 tablets`. The pause of
   round one's 1.7 goes: no figure says whether a change of weight or a dose is meant. An em dash glued before a figure is "dash" too.
5. **Joined, and silent, because it can be nothing else:** a hyphen with no space between two words of two letters or more (`well-known`, `HIV-positive`); between one letter and a
   word of three or more (`X-ray`, `T-shirt`, `O-positive`); between a figure, or a figure with its unit, and a word of three or more (`10-day`, `6-week-old`); between a
   figure and a unit that a word follows (`5-mg tablet`, `2-A fuse`); round `to`, `by`, `in`, `or`, `on` between two figures (`5-to-10`, `2-in-1`); a mixed number (`1-1/2 cups`); a word of three or
   more small letters that hangs (`pre- and post-`), and `10- to 12-year-olds`.
6. **A rest, and silent:** an en or em dash (or `--`) between two words of two letters or more, glued or spaced, and a spaced one between an amount and such a word. Not after `the`,
   `a`, `an`, `to`, `is`, `at`, `of`: nobody rests there (`the – terminal`), so it is "dash".
7. **A list mark, and silent:** a hyphen at the start of a line with a space after it, unless degrees, percent or a volt or amp unit makes it a value (`- 5 °C`).
   A line of dashes, and the second line of a table.
8. **All else is "dash"**: `O-`, `Rh-`, `-ve`, `Cl-`, `NO3-`, `2-`, `Test: -`, `the - terminal`, `5 V -`, `x-3`, `n-1`, `a-b`, `= -y`, a spaced hyphen between two words, and a hyphen between a word and a
   figure (`WD-40`, `COVID-19`, `Temp-5 °C`: a minus there cannot be told from a name).

**1.3 The other signs.**

- **Slash.** After an amount: "per", as today. Between two bare figures: "over", as today. Beside a one-letter symbol, a figure, or between two units with no figure (`mg/kg`), or alone: "slash".
  Between two words of two letters or more (`and/or`, `AC/DC`): silent, as today. `+/-` is "plus or minus"; `-/+` is "dash slash plus".
- **Star.** A list mark at a line's start, and a pair round words with no space inside (`*so*`, `**so**`), are markup. Between two figures or two one-letter symbols: "times". Else "star".
- **Hash.** Heading marks at a line's start are markup; before a figure "number"; else "hash". **Tilde.** Before an amount "about"; else "tilde", each one (`~~5 mg~~`: the page shows them).
- **Ellipsis** (`…`, two points or more) between two figures, spaced or not: "dots". Elsewhere a pause.
- `+ = % ^ < > ≤ ≥`: as today, everywhere. A raised minus (`ⁿ⁻¹`) is "minus".
- **Minutes and seconds of arc**: after degrees and minutes `"` is "seconds". **An apostrophe between a figure of one to three digits and exactly three digits** (`1'000'000`) parts thousands:
  sure, since feet and inches never have three digits after the sign; one number.
- A comma after a point that has three digits before it (`1.000,50`): "comma".

**1.4 A space inside a number [sub-lead].** No joining rule was found that is never wrong, so **each group is its own number, always**. Against joining: `Take 2 500 mg tablets`; the
no-break space is put there by hand to keep a count with its strength, and by programs for any space; a PDF's text comes with thin spaces where the setter only
stretched a line. Joined wrongly, two tablets of 500 are heard as 2,500 mg. But the space is a mark, so between one to three digits and exactly three (and on) a **no-break, thin, narrow or figure space is
said: "one space five hundred milliliters"**. An ordinary space is not said. Before a unit, the ohm sign too, any space is a space: `10 Ω` is ohms.

**1.5 Letters.** `C`, `F` with no degree sign, and `t`, are said as the letter: "two c flour", "five t slash ha". `°C`, `°F` and written-out names stay. `N` and `S`, `E` and `W` are letters when an amount in N or S is
followed, over a space or a comma, by one in E or W; alone N is newtons and W watts, as today. `m` is the letter before `old`, and beside an amount in `y`; else meters.
**`60s` [sub-lead]:** an `s` glued to a whole number or a fraction is the letter: "sixty s". It can be a decade, a pulse, a size, an age or seconds; "sixty s" is all of them. With a space (`60 s`), or
after a decimal (`1.5s`), it is seconds. `1990s` stays "nineteen nineties".
**Formulas.** `NO` with a figure straight after it is its letters ("n o three"). Other runs as today.

**1.6 Not worse.** 1,482 rows of the second review, the first review's replay and `tests/voice_reading_1267.js` are the guard, with the rows of `widen2.json` changed. Count nothing new in `R.unread`: a sign said is a sign read.

## Part 2. Chat (r2)

The words for the voice are taken from what the page shows wherever that can be done; what is on the page and not read is said to be left out.

**2.1 Sums.** In a sentence that is not the ANSWER line, `{result}` is the value of **the last `=` line above it in the same reply**. With none above it: the value, when the reply has one sum only; else "a missing
number". `{ANS2}` as today. An earlier reply of the turn is filled from its own sums, never from `rec.value`. The ANSWER line is as the page filled it.
**2.2 Blocks.** Taken out is only a block that Lantern makes (its kinds: `KINDS` in RES_REPLY, and what `Lantern.aiAct` made). `MAKE SURE:`, `MAKE TEA:` and any other are sentences, and so is all after them. The box the page shows for one stays read.
**2.3 `[n]`** is left out only when the page shows a list of sources (`la-sources`) with a passage n, **and** the mark stands where a mark stands: before a point, comma or other stop, before another mark, or at the end of a line. `Take [1] tablet` is
read even then. `[2, 3]`: when both are shown. The brackets themselves need no word.
**2.4 Fences.** A fence is `A block of code, not read.` when its label names a language or a shell (every label but none, `text`, `txt`, `plain`, `plaintext`, `md`, `markdown`, `output`), or `Lantern.chatCode.blocks` finds a program in it.
Else its lines are read, each a sentence.
**2.5 Under the reply.** Read as well: from `la-ground` the line on the AI's own reasoning and what it cites wrongly; from `la-sources` ` — the answer uses nothing from them`. Not the list of passages: `The sources are on the page, not read.` stays.
**2.6 An amount after an equals sign** may have `about`, `roughly`, `around`, `nearly`, `up to`, `at least`, `at most`, `less than`, `more than` or `~` before its figure.
**2.7 Stop** while Back and forth listens: what was heard goes in the box, nothing is sent, the tick goes: `Back and forth is off: you pressed Stop. Tick it to go on.` **2.8** A reading cut off by a new question is no stop: the tick stays, and after the new reply it
listens. **2.9** Talk while the AI works: `The AI is still answering. Press Talk when its answer is here.` **2.10** With VOICE_REPLY cut, VOICE_CHAT puts `rec.answerText` and `rec.value` in for `{result}` itself.

## Part 3. Sound (r3)

**3.1 Given up after 5 seconds.** After a clip is begun R.play looks once a second. It gives up when for 5 seconds (not counting a pause) the card's `state` is not `running`, or its `currentTime` is a number and has not moved. A long clip on a card with no
`currentTime` that says it runs is left alone. Then done is false and the error `The sound did not start on this device: nothing was read aloud. Tap again; if it stays silent, look at this device’s sound.`; if some was heard before: `The sound stopped on this
device: the rest was not read aloud.` After one giving up the next wait is 1 second, until something has been heard. A refused `resume()` is caught in every place that calls it.
**3.2** The lent voice shows that sentence at the foot, and tells each utterance its error; its queue goes on as before.
**3.3 One voice to a tap.** A run begins when something is asked for with nothing under way, and ends at `cancel()`, when the tile is left, or when the last utterance has ended and its own handlers, run to their end, have asked for no more (Writer asks for
the next sentence in `onend`; it is one run). Whichever voice read its first utterance reads the run. A voice named by an utterance is obeyed, except in a run that Lantern's voice began and in which the device's list has filled since (Writer picks a new
voice by itself then). What Lantern cannot read (another language) still goes to a device that can.
**3.4 Writer.** WRITER_SPEAK drops sentences with no Latin letter before any voice sees them. It keeps every sentence with a letter or figure of any script, counts those told `language-unavailable`, and ends with `Finished. 2 sentences could not be read aloud.`; the
foot says `2 sentences could not be read aloud: Lantern’s voice reads English only.` (1: `1 sentence could not ..`). All read: `Finished.` and nothing at the foot. On a device with voices the device is handed them.
**3.5 The line at the foot** goes after 12 seconds, at a tap on it, when a **later run** is read whole, and when the tile is left. A new sentence starts the 12 seconds again. **It covers no control at 360 pixels wide, wherever the person stands**: at each show, scroll and change of size it looks at what
lies under it (button, link, input, select, textarea) and stands where nothing does, or in the flow of the page where the person is. The way is the worker's; the browser replay looks.
**3.6 VOICE** (70 characters of room; shorten its header first): only this, that a part of the engine that is missing is said in words for a person, not `play is not a function`; and its header says that `fix` throws for an unknown sound.
**3.7 `voice_e2e.py`, "Learn to Read speaks"**: looked at by the sub-lead in Chromium. **The test is at fault.** The browser has `speechSynthesis` with an empty list, so the letter waits until 3 seconds after the page opened, as ruled in round one; `R.play` is still what is called, at
3.7 s; the test looks after 0.6 s. The diff is in `widen2.json`, `other`. The worker looks that it passes on his page.

## Part 4. Capitals (r4)

A run of up to five capitals that is not in the table of words is spelled. A fixed list is said as the word: DEATH TOXIC FATAL FUMES BLAST CRUSH DYING BLEED VENOM RABID RADON ASHES LYE MOLD FUNGI GLOVE LEAKS INERT GRIP. None is anybody's initials in a warning. No rule from the words
beside it, and no longer list: AIDS, COVID, SODIS stay spelled.

## The findings, and where each went

**The reading review.** 1: r1, by saying "colon" (1.1: the rows that want a time are NEUTRAL now). 2, 3, 4, 5, 7, 11, 17, 24: r1 (1.2). 6: r1, "space" (1.4). 8, 9, 13, 14, 15: r1 (1.5). 10: r1 (1.1). 12, 20, 21, 22: r1 (1.3). 16: r1 for `6 m old` and `2 m - 5 y`. 18: r1.
26: r1 (it falls out of 1.2, 2). 25: r4. 28: the figures with RES_FIGURES cut: r1.
**The chat review.** 1, 2, 3, 4, 7, 8, 9, 12, 14: r2. 5: r1. 6, 10, 11, 13: r3. 15: VOICE_REPLY r2, RES_PLAY r3.

## Known, left

- Reading 16: `6-59 m`, `0-2 m: 1 mL`: "meters". `m` alone is the meter in nearly every text; as a letter it would make each length worse, and nobody measures a dose by the meter.
- Reading 19 (`0,125 mg` "zero comma one hundred twenty five"), 23 (`a dose of 1250` "twelve fifty"), 27 (the poor rows): POOR, left by ruling. The comma is said; the figures are true.
- Reading 28: with RES_NUMBERS or RES_BETWEEN cut a minus is not said. Nobody ships the page so.
- `10 000 units` with an ordinary space: "ten zero zero zero units". True, plain.
- `12 V – terminal` with an en dash before a word: a rest.
- Chat: up to 3 seconds of silence at the first tap (11), the price of waiting for the device's own voices. A program with no fence and no sign Lantern knows is read line by line. `{ANS1}` of a sum in the reply before: "a missing number". Whether a screen reader tells a status put
  in with its words (13): no screen reader could be run.
- **What the rulings cost, for the lead:** `at 6:30`, `CPR 30:2`, `Paracetamol – 500 mg` were smooth and right and are plain now ("colon", "colon", "dash"): 112 rows right today in the three sets read
  otherwise (`widen2.json` has 138, with those that were wrong).

## The checks, on today's page

| command (`node tests/...`) | checks | fail today | seconds |
|---|---|---|---|
| `voice_reading2_1267.js` (r1) | 474 | 379 | 6 |
| `voice_reply2_1267.js` (r2) | 48 | 33 | 8 |
| `voice_sound2_1267.js` (r3) | 38 | 21 | 87 |
| `voice_capitals2_1267.js` (r4) | 35 | 23 | 1 |

What passes today is `held`. No check was tried against a finished module: a worker who finds one that two rules forbid each other reports it. No live loudspeaker, no device with real voices, no screen reader.
Where the line stands at 360 pixels only `python3 tests/browser/review2_voice_chat_1267.py` sees: its rows of 6, 10 and 13 are r3's.

## What a reviewer should try to break

- r1: right texts above all: prose with dashes, a timetable, a recipe, a wiring table, a leaflet, maths, part numbers; does it say a "dash" or a "star" where a person would laugh? Then any sign that is silent.
- r2: replies with three sums and sentences before, between and after; a source shown and a dose in brackets in one sentence; a fence of each kind.
- r3: voices that come at every moment of a run; a card that stops half way; Writer paused, restarted, closed.
