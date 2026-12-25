# Review 6 of Lantern's own voice (1.24.67): all or nothing over the whole

Page reviewed: `/tmp/review3/inner.html`, sha256 `4584b1acdaf698b5...` (the same bytes as `src/lantern.inner.html` when the review ended).
Run in node and jsdom, with the synthesiser replaced by a recorder and stand-ins for the sound card and the Video tile.
**Nobody listened to it, and no real browser was used.** The PDF rows use Lantern's own PDF reader on files made in the test, not the PDF tile's button.

**Verdict for a dose: NOT YET.** No figure was ever spoken. From the Voice tile, Writer, Learn to Read, `voice.say` and saved WAVs no dose
was half-heard. But a dose can be lost before the voice is asked, and the instruction round it is then read without it, with nothing
said: from a PDF page (P) and from a subtitle file opened in Video (V).

## Counts

| | RIGHT | LEAK | PARTIAL | SILENT | CHANGED | OVER | all |
|---|---|---|---|---|---|---|---|
| Set 1 (written before any module, test or review was opened) | 652 | 10 (3 SAFETY) | 0 | 2 | 0 | 4 | 668 |
| Set 2 (aimed at the seams) | 431 | 35 (27 SAFETY) | 24 (24 SAFETY) | 2 | 9 (9 SAFETY) | 15 | 516 |

A row is an input and a way in, so one fault shows in several rows. `settled` in inputs.json marks each requirement of set 1 that I put
right after the run, with the reason (letters such as full-width "ｎｏｔ" are read rightly; Video does not show NOTE blocks).

- 50,000 mixed strings (48,743 different) through each of `speak`, `play`, a list, captions, a script and `floorNext` with a list: 299,976
  RIGHT. The other 24 were 4 strings with "αα", a Greek word that my generator took for lone letters: refused rightly.
- 6,000 made-up subtitle files (BOM, CRLF, lone CR, SRT and VTT, wrong times, a figure in five places): 6,000 RIGHT. A first run had 14
  CHANGED, all from my test's handling of a sentence said twice.
- 60,000 strings of random characters through `speak` and `play`: no figure spoken; 292 strings PARTIAL, which is how A was found.
- `prose_before.json`: 601 of 604 as before; the other three are refused by the rule (foreign letters, sounds in brackets beside words).

## Findings, worst first

**P. PDF: a figure in a font whose letters the file does not name is dropped from the page's text.** LEAK, SAFETY, 3 rows. Certain on
files made here; how often a real PDF has one such font beside good ones I do not know (rare, I think). "Give the child [5] mL, no more" is
read "give the child mL no more"; "Do [not] open the lid" is read "do open the lid". Nothing is told. Cause: PDF_TEXT's `uni()` gives "" for such a code
and `show()` adds it as nothing. Cut: `F.uni(c) || (c === 32 ? " " : "\ufffd")` in `show()`; the voice then refuses the page for its letters.
Tried on a copy: the 3 rows are right. Not tried: what Find, Copy and Edit text then do; if they mind, give the voice its own flag.

**V. Video: its own reader of subtitle files drops words, and what is left is spoken.** LEAK 13, CHANGED 3, SAFETY. Certain. "Speak the
captions" is handed the captions, so the voice cannot know. Dropped: all after an empty line inside a cue ("Give the child", then "5 mL, no
more."); a cue whose times have no thousandths (`00:00:04 --> 00:00:06`) or a bad arrow; words on the line of times; words before the first cue; `<5>`. The page
says "The captions are spoken on A1.", and the import says "Imported 2 captions". The words are not on the Captions panel either. Likely with
files written by hand, rare with files from a program. Cut: when the import leaves out anything but times, numbers, NOTE and STYLE, say so and bring in nothing; or read
the file with `R.cues`, which loses none of these. Not tried.

**A. An accent with no letter before it, at the head of a sentence.** PARTIAL (letters, no figure), 18 rows. Certain, very rare: broken text from a
PDF or an old file. "Shake the bottle. ◌́Etape one. Do not open it." is read "shake the bottle", then the letters sentence, then "do not open it".
Every way in, Writer too. Cause: in the whole the accent follows a space and is let through; in its own sentence nothing stands before it. Cut: in
RES_SIGNS `one()` and in RES_FLOOR's SIGN, let an accent go only after `[A-Za-z\u00c0-\u024f]`. Tried on a copy: all 18 are right, the 292 random
strings too, prose and the mixed strings do not move.

**C. Subtitles: words before the first cue, in a file with no cue numbers.** CHANGED, SAFETY, 6 rows. Certain, rare. "Do not do any of this:" above
`00:00:01,000 --> ...` / "Give aspirin." is read "give aspirin". With an empty line between, the Voice tile names the words as not read; with none,
nothing is told. A bad cue in a list from Video is refused already (`untimed`), but not one in a text. Cut: `cues.untimed` to `cues.bad` in R.captions,
and `i === 1 && (vtt || !cur)` to `i === 1 && vtt` in RES_CUES. Tried on a copy: the 6 are refused, nothing else moves.

**S. Signs left out that carry a number or a limit.** LEAK by the rule's last sentence ("not surely a sign which may be left out"), 24 rows, 16 SAFETY. "Salt water of
nine ‰" is read "of nine"; also 🔞, 🕔, ≰, ∛, ⚄. The page does say "1 word or sign could not be read aloud: “‰”"; a saved WAV from `R.speak` does not.
‰ is the only one a person is likely to meet, and seldom. Cut: ‰ and ‱ (U+2030, U+2031) out of SIGN (tried: right). The pictures are for Adam to rule on.

**L. A list handed to `speak`, `clip` or `script`, or a list in a list to `play`.** PARTIAL 6, SILENT 4, LEAK 1. Certain; no person meets it: nothing in
Lantern does this. `R.speak(["Shake the bottle. Give 5 mL."])` says the first sentence. Cause: `refuses` takes any object for a clip and finds no
words in it. Cut: an object with no text of its own is asked about as `JSON.stringify` of it (tried: the 6 PARTIAL are right).

**M. Figures in marks: `<font color="#00ff00">`, `<00:00:01.500>`.** LEAK by the letter of the rule, 4 rows; harmless. The words are whole, and no player
shows these figures. RES_CUES does it on purpose. I found no dose that fits the pattern. Leave it.

**N. OVER, 19 rows, one kind: cue numbers that do not go up by one.** One cue taken out (1, 3, 4), a number twice, two files joined, all ones: the
track is refused with "This text has figures". Safe, but it is common in edited files, and stricter than the ruling (a lone number directly above a time is a cue number). It is what
keeps "Do not give more than / 10 / time" from being read without its 10, so I would keep it. No other text without a figure was refused.

## What is right

Every script's digits, fractions, raised and circled figures, keycaps, entities with digits, `&#xBD;` in a cue; a figure in the last paragraph, a table cell, a
heading, over two marks (`<b>1</b><i>0</i>`), a footnote, a name in a script; Writer from any place, with a selection, pressed twice, paused; one
text after or over another in 15 pairings; the plain sentence in Writer's panel, the card's line, the note and Video's status; prose, dialogue, accents, quotes, emoji.

## Not looked at

Real browsers and sound; a device's own voices; Chat's `plain()`; Writer's title box (a figure there is not part of what Writer reads, and the title is never read:
from the code, not run); Word files opened in Writer; pictures of text.
