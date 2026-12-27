# Review "floor" of 1.24.68: Lantern's own voice, what it refuses

Page reviewed: the merged inner source of 2026-12-26 (it still says 1.24.67). Page before: `src/lantern.inner.html`, 1.24.67.
Node and jsdom only: what reaches the synthesiser was kept as words. **Nobody listened, and no browser was run.** PDF, Video's
button and the microphone were not looked at. Chat's Read aloud: eight replies, by what it hands to the voice.

**MAY SHIP.** Inside the rule one leak was found (C, rare, and it was there before). The worst leak outside it is D.

## Counts

| | RIGHT | LEAK | OVER | CHANGED | SILENT | all |
|---|---|---|---|---|---|---|
| set 1, before the code was opened | 593 | 47 | 62 | 0 | 0 | 702 |
| set 2, aimed at its seams | 138 | 54 | 68 | 1 | 0 | 261 |

- All 101 LEAK rows and the CHANGED row did the same in 1.24.67; none is new. Of the 130 OVER, 126 are new tonight and 4 are not.
- I had written 34 of the rows as "refused" and thought better of it ("Take xx tablets"): they are marked `second` in inputs.json.
- Ways in: `speak`, `play`, a list, a cue, an .srt, `script`, `voice.clip` for every row; `voice.say`, the voice lent to a page
  with none, the Voice tile's Save WAV and Writer's Read aloud for five rows in six. The refused rows are told on the page each time.
- Mixed strings: 40,000 by ten ways (400,000 calls), a figure, a lost letter, one of the new signs or a doubled picture put in two of
  three. **No leak and nothing half-heard**, but for 3 strings that my generator made into a true `*` keycap. Before: about 15,300 of
  the same strings leaked. What is read is word for word what 1.24.67 read.
- Old against new, texts that 1.24.67 read:
  - the kept texts of all the voice reviews, 4,482 (I found no list of 601, so I took all): 32 are refused now. 28 are the review
    7 rows this was made for or controls; the others are "Take your [pill]. Rest [bed].", "Wash. / three stars / Dry.",
    "He won [gold medal] today", and a test string with U+0008 in it.
  - 13,574 sentences of Lantern's own page: **none** is refused now.
  - 38,249 texts in the other fixtures and docs/: 13, all test strings (rows of U+0000, rows of one emoji).
- Long texts (200,000 circles, a million letters of prose, 60,000 joined pictures): none took over 0.2 s.

## Ordinary punctuation and list marks

Read as before: `- - -`, `---`, `***`, `* * *`, `___`, `...`, `. . .`, a dash twice, `!!`, `?!`, bullets U+2022 side by side or between
words ("(bullet) item (bullet) item"), a mark on every line whatever it is, a drawn line, a checklist. That is right.
Refused: three stars, diamonds, squares, circles, florets or heavy bars on one line as a divider, stars as a rating, boxes in a row.

## Findings, worst first

**D. Two kinds of circle side by side, or a mark between two.** LEAK, SAFETY, 26 rows, **nothing told**. As before tonight.
"Take ●○● a day" is read "take a day"; "Morning, noon, night: ● ○ ●" and the same in a table are read "morning noon night".
This is the ordinary way to draw one, none, one. "●●○" is refused only because two alike touch. With coloured circles it is told.
**Cut (tried on a copy):** in `twice`, first
`if (/[\u25cb\u25cf\u25ef\u26aa\u26ab\u2b24][^A-Za-z\u00c0-\u024f]{0,8}[\u25cb\u25cf\u25ef\u26aa\u26ab\u2b24]/.test(t)) return true;`
It mends N and most of G too. Cost: "Circle ⚫⚪" and a list of empty circles are refused; none of the page's 13,574 sentences,
one line of docs/. Squares (■□■) and coloured circles stay as they are.

**C. A control character written as a reference in a subtitle.** LEAK, 3 rows, inside the rule. "Give the child &#5; mL now" as a cue or
.srt is read "give the child mL now": RES_CUES makes a space of it before the floor is asked. Rare.
**Cut (tried):** in RES_CUES `letter`, give U+0001 instead of a space when n is under 32 and is not 9, 10 or 13.

**G, N. The same circle twice with something thin between, or one under the other.** LEAK, 18 rows, nothing told for ● and ○. U+200B, U+2009, U+202F,
U+3000, U+2060, U+00AD, U+200D, nine spaces; or a new line. New lines are left on purpose. **Cut (tried):** add `\u00ad\u2000-\u200f\u202f\u205f\u2060\u3000\ufeff`
to the gap in `twice`.

**H. Half signs not in the list.** LEAK, 30 rows, each told at the foot. Half squares ◧ ◨ ◩ ◪ ◫ ⬒ to ⬙, quarter squares ◰ to ◳, half triangles ◭ ◮, half
stars, the quarter moons with a face 🌛 🌜, and the moons more or less than half. ◨ on a pill chart is as likely as ◗.
**Cut (tried):** `\u25e7-\u25ea\u25ed\u25ee\u25f0-\u25f3\u2b12-\u2b19\u2be8\u2be9` and `\udf1b\udf1c` into FIG.

**W. OVER, 126 rows, new tonight, and as the rule says.** By kind: 99 of a picture or shape
repeated ("Thank you 🙏🙏", "😂😂", hearts, thumbs, flowers; stars and shapes as dividers, ratings, empty boxes); 12 of one pill, drop, spoon,
syringe, medal or 8-ball in a message ("Save water 💧"); 15 of signs that say nothing of how many ("Stop ❗❗", "❓❓", "➡️➡️", "⬇️⬇️", "▶▶", "❯❯", "➖➖➖", "▬▬▬", 🎵🎵). For no letter, story, recipe, instruction, accent, flag, family, skin
tone or list was it refused, unless a picture was doubled. Safe. But the person is told "This text has figures" of "Well done 👏👏", which is not so: the sentence is the lead's or Adam's.
The last kind can be let through (tried on a copy, 13 rows come right), but the order's own test asks that ▶▶ and ❗❗ be refused. For Adam.

**B. A box or a blank where a letter was lost.** LEAK, 7 rows. "Give the child □ mL now" is read without it and nothing is told (▯ ▢ ⬚ are told). □ is a list
mark too, so I have no sure cut.

**P, X. Outside the rule, by its words.** 6 rows of small dots ("Take ••": nothing told), 10 of other pictures that hold an amount (🥛 🥤 🍼 🧪 🫗 █ 💦; all told).

**O. An object that is no text, handed to `play`.** 1 row. `play(["Boil it.", new Error("... 5 mL")])` says "boil it" and passes the other over. `speak`, a cue and `script` are mended. Nothing in Lantern does this.

**R. A lone carriage return.** CHANGED, 1 row, as before. "ten\rmilliliters. Do not\rrun" is read "tenmilliliters do notrun" by `speak`. A page's own box makes it a new line, so no person was seen to meet it.

## Room

RES_FLOOR is 9,907 characters of the 10,000 allowed. The cuts D, G and H together bring it to 10,186, so a comment must be shortened. With D, G, H and C on a
copy: 62 rows of this review come right, 2 become OVER; reviews 5, 6 and 7 and the subtitle test pass; the order's test and the floor's test fail on that length only.
