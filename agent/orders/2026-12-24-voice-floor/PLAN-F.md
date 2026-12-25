# The floor, part F: Lantern's own voice speaks no figure

Sub-lead's plan, 2026-12-24, on `wip-2026-12-23-voice` at a65b454. The ruling is RULING.md, F. Where this file fixes what the ruling left
open it says **[sub-lead]**. The design was tried in a scratch copy of the page before it was written down: the acceptance test
passes on it but for the help page (f3) and Writer (the other sub-lead's), so the test asks for nothing that cannot be done.

| order | title | owns (new in capitals) | after | model |
|---|---|---|---|---|
| f1 | The floor: no figure reaches Lantern's own voice | **RES_FLOOR**, RES_SPEAK, RES_PLAY | | Opus, then an Opus reviewer |
| f2 | What a person is told | VOICE, VOICE_STANDIN, VOICE_TILE, VOICE_TILE_CAST | f1 | Opus |
| f3 | The help page | GUIDE_VOICE | | Sonnet |

All of them stand in the page's first, classic script (ES5). f2 is after f1 because its rows need the real floor, not the stub.

## 1. The choke point

Every path ends in one place. `R.synthesize` (made in RES_SOURCE) is called once in the whole page, in RES_SPEAK's function
`one(text, o)`, and what it is handed comes from one call of `R.readText(text)` there. Chat, the Voice tile, the cast, the captions, the
Video tile, Learn to Read, PDF, Writer and the selftest all come to it, by `R.speak`, `R.play`, `R.captions` or `R.script`.

**Two gates, one module (RES_FLOOR).**

1. **The last gate, in `one()`**: a text in which `R.figure` finds a figure is not said; `R.floorLine` is said in its place. Nothing that
   comes later can bring a figure back, and a path nobody thought of still meets it. The test holds the page to one call of `synthesize`.
2. **The first gate, where a whole text comes in** (`speak`, `play`, `captions`, `script`). The last gate alone sees a sentence after it was
   cut: "The answer is no." and "5 mg is too much." would be two, and the player cuts a line of over 300 characters again. So
   `R.floor` works on the whole text first and decides what a sentence is by itself, never by `R.sentences`.

**Why not in `R.sentences` or `R.readText`.** A device's English voice is handed the output of `R.sentences` (VOICE, `read`), and F5 says that
does not change. `R.readText` alone is too late (above). Both stay as they are, so the tests of the reading rules go on testing them.

**1.1 Without RES_FLOOR there is no voice, not an unguarded one [sub-lead].** `one`, `speak` and `play` call `R.floor` and `R.figure` with no
fallback. With the module cut out the page opens as before, nothing is spoken, and the handle carries today's words: "a part of
Lantern's voice is missing." This is the one place where round one's "each module cut out leaves a voice that speaks" is not followed.

**1.2 What a figure is.** Every character of Unicode's N classes (Nd, Nl, No: this holds the ruling's whole list), every character whose compatibility
form (NFKD) holds an ASCII digit (a square metre sign in one character, the telegraph's hours), and the two pictures "ten" and
"hundred". 2,006 characters. No browser rule for classes can be used in ES5, so it is a table: made by a script in node from
`/\p{N}/u` and `normalize("NFKD")`, written with `\u` escapes and surrogate pairs (about 2,100 characters of source). Everything counts:
the number of a step in a list, a figure in an address, in code, in `&frac12;`, in H2SO4 and B12.

*The one exception:* sounds in square brackets (`[HH AH0 L OW1]`), whose figures are marks of stress. A bracket is taken for sounds only when
every item in it is a sound by RES_TEXT's own pattern AND there are two or more, or it begins with `=`, or the whole text is such brackets.
"Receptor [ER2]" is a figure.

## 2. Where a sentence ends (`R.floor`)

The text is cut only where an end is SURE; everything between two sure ends is one unit; a unit with a figure is not spoken at all.
A place is a sure end only as follows. In doubt: no end.

- **After `.`, `!` or `?`** (closing quotes may follow), then a space or a new line, then a capital letter A to Z (an opening quote, bracket or star may
  come first). Never before a figure, a small letter or another script. `...` is no end. For `.` the word before it must be one the voice
  knows: four letters or more, it or its stem in `R.lexicon()` and not on a list of short forms (temp, tabs, caps, prof, dept, conc, approx ...); under
  four letters, on a closed list of whole words (it, is, up, out, day, one, two, cup ...). `no.`, `max.`, `tab.`, `mg.`, `inj.` never end one.
- **A new line before a list mark** (`-`, `*`, `+`, a bullet, `#`) that is followed by a letter: when the line before is an item too, or ends as above.
- **An empty line**: before a capital letter or a list mark with a letter.
- None of the last two after `: , ; - / ( = |` or after a word that leans on the next (of, the, to, than, for, with, not, no ...).
- Never inside a pair: brackets, curly or straight double quotes, `**`; and a fence of three backticks is one unit to its end, or to the end of
  the text when it is not closed. (Not only for sense: a fence cut in two would make the reader drop the text after it in silence.)

So a table, and lines with no full stop, are held whole when one of them has a figure. "Give 5 mg. Wash it." is held whole too: `mg.` is no sure end.

**What is made of it.** Runs of clear units go to `R.sentences` as they stand in the text. A text with no figure at all goes to it whole: prose is
the same by construction (604 texts, words and sounds). A run of held units is `R.floorLine`, once; only something really said ends a run.

## 3. The names (nobody changes these)

| name | gives |
|---|---|
| `R.floorLine` | the fixed sentence: **"A line with figures: read it on the screen."** Written once in the page |
| `R.figure(text)` | true when it holds a figure (1.2) |
| `R.floor([text], apart)` | for each text `{say: [sentence], held, first, clear}`. The texts are ONE text cut in pieces, joined as they stand (the caller puts the new lines in). `held`: how many times the fixed sentence is in `say`; `first`: the words first held back; `clear`: what was not. A run that began in an earlier piece says nothing more; with `apart` true every piece says its own |
| `R.leftOut(x)` | x: a text, a clip, or a list of them. `{count, first, say, all, figures}`: the shape of `R.unread` and one more. `figures`: fixed sentences heard; `count`: that and `R.unread`'s of the clear part. With no figure it is `R.unread` word for word. `all` is false whenever a fixed sentence is heard |
| `R.floorNext(run, u)` | for VOICE_STANDIN: `{say, note, all}` for one request `u` (its `text`, and `near` where given) of the run; keeps in `run` what it needs so that a run of figures over several requests is told once and the note counts them all |
| `clip.floor` | `{held, first, clear}` on what `speak`, `captions` and `script` give |
| `u.near` | on a SpeechSynthesisUtterance: `{list: [text], at: n}`, the pieces one text was cut in, joined as they stand, and which one this is |

Words of `leftOut(...).say`: "Not read aloud, because of the figures in it: “...”. Read it on the screen." and "2 parts were not read aloud, because of the
figures in them (the first: “...”). Read them on the screen.", then what `R.unread` says. The first is cut at 60 characters.

**Subtitles.** All cues are one text, joined by one new line: "Give the child" and "5 mg" in the next cue are one sentence. The fixed sentence is said
at the first cue of a run, at that cue's time; the others of the run are silent and are in the count. `late` names a cue by its own words.
**A script.** Each line is a sound file of its own, so each with a figure says the fixed sentence (`apart`). A line with a name begins anew
(joined by an empty line); one with no name runs on (a new line).

## 4. What a person hears and is told (f2)

- **Heard:** the sentences with no figure as today, and "A line with figures: read it on the screen." where one or more were passed over.
- **Chat, Learn to Read, PDF, Writer** (with Lantern's voice): the same, and the line at the foot says how many parts and names the first.
- **The Voice tile's saved speech, and Video's Speak the captions [sub-lead].** The file IS made, and holds the fixed sentence in the place of the figure.
  Refusing a file for one figure would lose a page of good speech, and leaving a gap would be silence. The card then says: "Saved 12.4 seconds of
  speech. Not read aloud, because of the figures in it: “Set it to 25 degrees.”. Read it on the screen. **To have them said, write them in words.**"
  That last sentence is the way out, and a sure one: number words are read as written, so the person decides how the amount is said.
  It is VOICE_TILE's `say` that adds it, once, for all four cards. It is not added in Writer: there it would tell people to change their document.
- **VOICE.** `read`: for a device's voice `R.sentences` and `R.unread` as today; for Lantern's own `R.leftOut`. `clip`, `captions`, `script` and `play` always `leftOut`,
  given the clip and not its text, so that the count is of what was heard.
- **VOICE_STANDIN.** The note for a run replaces the one before it and counts from its first request.

## 5. The help page (f3)

"Say it" promises today that `Set it to 25°C for 1/2 h` is read in full. That is false after f1. It says instead what is passed over, what is heard in its
place, and to write a number in words to have it said; that a device's own voices read figures in their own way.

## 6. Tests and replays: what changes its row

Run on the scratch page with the design in it (jsdom and node suites; the four Chromium suites were not run).

| file | rows | how |
|---|---|---|
| `tests/voice_subtitles_1267.js` | 6 fail: "less than and more than", "less than, spaced", "character references in an .srt", "a list of {start, end, text}", "cast: a time of day is no name", "cast: an amount is no name" | they look at how cues are read, through the voice: look at `R.cues(...).list` and `R.who` for the words, and want the fixed sentence of the voice |
| `tests/review_voice_engine_1267.js` | 2 fail: caption "Keep it at <5 °C or >60 °C.", caption "Below <40 and above >30 is safe." | want the fixed sentence |
| `tests/review_voice_tiles_1267.js` | 3 fail: "captions: less than and more than", "captions: vtt character reference", "cast: a time of day" | want the fixed sentence |
| `tests/voice_reading_1267.js`, `voice_reading2_1267.js`, `voice_capitals2_1267.js`, `review2_voice_reading_1267.js`, `review3_voice_reading_1267.js` | **none** | they call `R.sentences` and `R.readText`, which stay. They now test rules that no voice of Lantern's reaches for a figure; their rows without one still count. The known rows (111 and 181) stay known and are no longer heard. Say so in their lines of `run_all.js` (lines-F.txt) |
| `voice_core`, `voice_standin`, `voice_help`, `voice_ear`, `voice_tile`, `voice_chat`, `voice_reply2`, `voice_sound2`, `review_voice_standin` (`_1267.js`) | none | |
| `tests/review2_voice_chat_1267.js` | none here (330 right); the other sub-lead's orders may change its rows | |
| `tests/review3_voice_chat_1267.js` | 1 fails: "a page it can read whole: Finished., and nothing at the foot" | that document (`DOCS[0]`) holds a figure: the line at the foot now tells of it. Want it there, and the old words for a document with no figure. All its rows of Writer on a device with voices pass |
| `tests/browser/*voice*.py`, `tests/browser/voice_e2e.py` | not run | a row that hears a figure in Lantern's own voice wants the fixed sentence; any other failure is a fault |
| `foreman.probe.js`, key `voice` | `r.cues` | "Keep it <5 volts." is now the fixed sentence: lines-F.txt. `r.says` stays: it reads the rules, not the voice |

New: `tests/voice_floor_reading_1267.js` and `tests/fixtures/voice_floor_1267/` (`prose_before.json`: 604 texts, words and a hash of their sounds;
`device_before.json`: 54 texts as a device's English and German voices were handed them). Both were recorded from the untouched page.

    node tests/voice_floor_reading_1267.js src/lantern.inner.html

On the untouched page: 7 pass, 33 fail. `f1`, `f2`, `f3` after the file's name run one order's rows (f2 holds f1's too); with nothing, all.

## 7. Cut, and what it costs

- **Numbered steps are not read.** "1. Wash your hands." holds a digit, and the ruling says any digit. Lantern's procedures are written as numbered lists,
  so a whole procedure can be one fixed sentence. This is the largest cost. A list number at the start of a line is the first thing the
  lead or Adam might let through; it is not done here because "1. 5 mg" and "2. 500 mg tablets" show that even that has to be decided.
- Of Lantern's own texts that hold a figure (194 looked at, 5,722 words) 1,737 words stand in sentences with none; the design says 1,176 of them. The
  other third is what "not sure" costs.
- All that says figures (RES_NUMBERS, RES_FIGURES, RES_UNITS, RES_BETWEEN) stays in the page, unreached. Taking it out would touch five modules and five
  suites to change nothing that is heard, and Adam's answer may widen the voice again.
- A correction of a word with a figure in it ("B12") is kept as before and not heard.

## 8. What could not be made sure

- **A short form of four letters or more that is also a word the voice knows, and is not on the list**, before a capital letter: it is taken for the end of a sentence. The list is closed and cannot be whole. What is then said is a clear piece with no figure in it; the figure's own unit stays unspoken.
- **A sentence that leans on the one before** ("Do not use this. Under 5 kg only.") is two sentences: the first is said.
- **Figures that are not characters**: a PDF whose text has lost them, or holds letters for them ("S mg", "lO mg"), gives nothing to find.
- **Letters used as numbers**: "Stage IV", "X tablets" in plain capitals are letters and are read as today.
- **Pieces cut by the caller** and handed over one by one, with no `near`: next part.

## NEEDS FROM THE OTHER SUBSYSTEM

1. **WRITER_SPEAK, one addition.** Writer cuts the document by `Lantern.compose.text.sentences`, which ends a sentence at "approx." before a figure and at every new line. It
   hands over "Give approx." and then "5 mg is enough.", one request each; the voice cannot see that they are one and says "give approximately". In
   `next()`, after `var u = new Utter(s.text)`:
   `u.near = { list: state.near, at: state.i };`, where `play()` made `state.near` as `sents.map(function (s, k) { return M.text.slice(k ? sents[k - 1].end : 0, s.end); })`
   (with the text between two sentences kept; in the branch with no `end`, `s.text + "\n"`). A device's voice is not handed it. Its count of refused sentences stays
   true as it is: a figure is no refusal, and the line at the foot tells of it. The last row of the test (`w`) looks for this.
2. **VOICE_REPLY / VOICE_CHAT: hand the reply over as ONE text**, not a call for each line, with the page's own lines: an empty line between two blocks, one new line
   inside a block. With one new line between them, a fixed sentence of Chat's own ("Some lines here ...") after a line that ends in "5 mg"
   would be held back with it. Nothing else is needed: `h.unread.say` already tells of the figures.
