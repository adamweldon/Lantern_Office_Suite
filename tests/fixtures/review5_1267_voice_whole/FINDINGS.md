# Review 5 of Lantern's own voice (1.24.67): all or nothing over the whole

Page reviewed: `/tmp/review2/inner.html`, sha256 `5c54392f416c9c0c...`. Run in node and jsdom, with the synthesiser replaced by a
recorder and with stand-ins for the sound card and for the Video tile. **Nobody listened to it and no real browser was used.**

**Verdict for a dose: NOT YET.** No figure was ever spoken. But in Writer and in subtitle files a dose can be missing from the whole
that is asked about, and then the instruction round it is read aloud without it, with nothing said (W, C2) or without naming it (C1).

## Counts

| | RIGHT | LEAK | PARTIAL | SILENT | CHANGED | OVER | all |
|---|---|---|---|---|---|---|---|
| Set 1 (written before any code was opened) | 1089 | 0 | 0 | 13 | 0 | 0 | 1102 |
| Set 2 (aimed at the seams) | 229 | 41 (38 SAFETY) | 3 | 2 | 0 | 2 | 277 |

A row is an input and a way in, so one fault shows in several rows (a subtitle file is handed over three ways).

Other runs:

- 50,000 mixed strings (47,579 different) through each of `speak`, `play`, a list, captions, a script and `floorNext` with a list:
  300,000 RIGHT, nothing else. The replay does 1,500 of them.
- 60,000 strings of random characters, broken brackets and controls through `speak` and `play`: no figure spoken, no PARTIAL, no
  CHANGED. 460 results had the letters sentence where the figures one was due (sounds in brackets beside foreign letters only):
  harmless. 176 were refused as figures where my test had none; those I looked at (Khmer and Tai Tham code points with no
  character, one rare number) are refused rightly or never typed.
- Every assigned character between two words (Han, Hangul and Tangut sampled): every number character is refused, and none that
  is let through comes out as a number word. This is where H and B came from.
- `voice_floor_1267/prose_before.json`: 601 of 604 texts word for word as before. The other three have foreign letters, or sounds in
  brackets beside words, and are refused by the rule.
- A text of 10 million letters is decided in half a second.

## Findings, worst first

**W. Writer: a figure after the last sentence that has a letter or a digit is not in the whole.** LEAK, SAFETY, 11 rows. Certain.
`<p>Give the child this many tablets:</p><p>½</p>` is read "give the child this many tablets", and the panel says "Finished."; no note.
The same with ⅔, ¼ in a last list item, ➉, ③., ², Ⅳ, 🔟, a last table cell `½`, and "Set the valve so. ½". A figure with an ordinary
digit, and a fraction that is first or in the middle, are caught. Cause: `play()` in WRITER_SPEAK leaves out sentences that fail
`LETTER`, which knows no fraction, and `state.near` ends with the last sentence kept.
Right: the fixed sentence, once. Smallest change: `state.near = [M.text]`. Tried on a copy: all 11 are right, nothing else moves.

**C2. Subtitles: a figure on a line of its own before a line of times is taken for the next cue's number.** LEAK, SAFETY, 6 rows.
Certain that it happens; how common such files are I do not know. In a file with no cue numbers, "Do not give more than / 10 /
00:00:04,000 --> ..." is read "do not give more than", "then rest". The page says only "Saved 4.0 seconds": nothing tells of the 10.
The same when an empty line stands before the 10. Right: the fixed sentence. Smallest change: a lone number is dropped as a cue
number only where the cue before it had a number too and this one is one more; any other stays in the words.

**C1. Subtitles: of the cues whose times cannot be read, only the first one's words are in the whole.** LEAK, SAFETY, 12 rows. Certain.
Two cues with `->` for `-->`: "Shake the bottle.", then "Give 5 mL, no more." The rest is read aloud, and the page says "2 subtitles
could not be read (the first: “Shake the bottle.”)": the dose is not named. Also with one such cue when the words stand on the line
of times itself (`00:00:04,000 -> 00:00:06,000 Give 5 mL`). Right: the fixed sentence. Smallest change: RES_CUES hands on the words of
every such cue and what else stood on its line, and the whole takes those in place of `badFirst`. Tried on a copy: all 12 are right.

**C3. Subtitles: an amount on the line of times that looks like a setting.** LEAK, SAFETY, 3 rows. Certain, and rare.
`00:00:01,000 --> 00:00:03,000 Size: 5 drops` is read "drops then rest". Smallest change: take settings off in WebVTT only.

**H. Letters that go missing and are not refused.** LEAK (letters), 8 rows, 6 SAFETY. Certain.
Half-width katakana (U+FF66 to U+FF9D): "Do not open ﾊﾞﾙﾌﾞ." is read "do not open". The page does say "5 words or signs could not be read
aloud". Also the mathematical Greek letters (𝛂) and a few signs such as ℵ. Smallest change: add `\uff66-\uffdc` to `F` in RES_UNREAD
(tried on a copy: the 6 rows are right); the mathematical Greek is `\ud835[\udea8-\udfcb]` (not tried).

**V. Video says something untrue.** SILENT, 14 rows (every refused track). Certain, but on a stand-in of the Video tile.
"The captions are spoken on A1. This text has figures: read it on the screen." The first sentence is false: only the fixed one is on the
track. Smallest change: leave the first sentence out when `c.floor.held`.

**W2. Writer: a page with only a fraction.** SILENT, 1 row. Certain. Nothing is spoken and nothing is told.

**G. A list that grows while it is read.** PARTIAL, 1 row. Certain, and no tile does it. When pieces are added to `u.near.list` after
the first was read, what was said stays said; the fixed sentence comes at the piece with the figure, and the page tells.

**Z. `Lantern.voice.play(["Give the child", 0, "tablets."])` drops the number 0.** LEAK, 1 row. Certain, and no caller does it: `filter(Boolean)`.

**B. ฿ is taken for a letter.** OVER, one kind, 2 rows. Certain. Also the middle dot U+0387 and punctuation of other scripts standing alone
in English. The only kinds of over-refusal found.

**Ruled already.** PARTIAL, 2 rows: PDF pages and Learn to Read words are wholes of their own.

## Seen, not graded

- `[ER2]`, `[AA1]` alone in a text are read as sounds ("er", "ah"), by the ruling in RES_FLOOR. On a label they would be a receptor or a
  battery size. Beside any word they are refused.
- Pictures that show a number (🔞, 🕔, 🥇, ⚄) are not figures by the rule. They are left out, the rest is read, and the page tells.
- Writer says "Finished." after a page it refused; the note that tells why goes after 12 seconds.
- Writer with foreign letters: the note with the fixed sentence is replaced at the end by "2 sentences could not be read aloud:
  Lantern's voice reads English only."
- Chat hands over a text from which tables are already taken: "Give the amount in the table below" is read, then "More is shown here:
  see the screen." The person is told, but the voice never sees that the table has figures. Tried once, on a made page.
- The random number generator in `tests/review3_voice_reading_1267.js` loses digits (a product past 2^53) and falls into a short cycle. The
  whole test draws from 18,035 numbers and then repeats them, so its "4,000 mixed strings" are far fewer different ones.

## How the sets were made

Set 1 was written and its hash taken before the modules, tests or reviews were opened; it was run after I had read them.
Four of its requirements were changed after the run: `[HH AH0 L OW1]` alone (two rows) is sounds by the ruling, and a lone α (two rows) is
said by its name. `R.play` is not asked to tell anything (its handle has no place for it). Each changed row says so in `why`.
For a text with no figure, "word for word" means: the same as the page says with `R.refuses` taken out. Each one that differed from its
own letters was then read by eye ("Dr." is said "doctor", "&" is said "and"); none was wrong.
