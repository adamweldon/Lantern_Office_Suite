# Review of 2026-12-27: Read aloud says a page has lost letters (v1), and "exact" (v2)

After this review, orders v1b and v2b mended findings A, B, G and H: rows a034, b008, c021, c022, c034, c035 and c037 are now
asserted right (125 right). E, I and J stay known (6 rows). What follows is the review as written, before those orders.


Page: the candidate in rp/src. Before: 1.24.68. Not run: a browser, a phone, a real voice, a model.

**Verdict. v1: MAY SHIP. v2: NOT YET, for one small cut (A).** G, from round 3 of 1.24.68, is worth taking the same night.

131 inputs of mine: 118 right, 13 wrong under seven letters (inputs.json). Set a (81) was written before the changed code was opened,
set b (13) after; set c (37) is round 3's. One row of set a (a067) first expected all 40 pages in Chat's card: Chat reads ten at a time, my mistake, put right.
Every page (up to 60 a file) of the repository's PDFs through the tile, stand-in voice: 319 files, 629 pages, 7 with the line, 23 with no words;
each utterance is the page's words, with the line before them only on the 7. 91 files did not open in the tile (not looked into).

## In the change under review, worst first

**A. After "Keep my corrections" the heading still says "exact".** (b008) Text Reader's tile, a whole page: change a word in the box, tap Keep. "Kept." appears,
and the heading above still reads "Page 1 . its own words (exact)" until the page is drawn again (another section, or the tile reopened). The tile calls
`V.page(doc, i, {})` with no onChange, so nothing repaints. The author's test makes a new card after the correction, and so does not see it.
**Cut (tried on a copy)**, TEXT_READER_VIEW: keep the heading in `var h3 = el("h3", ...)`, and after `TR.docs.correct(...)`:
`if (p.own) h3.textContent = h3.textContent.replace(" (exact)", "");`

**B. The line twice.** (a034) A page that itself begins with this very line, same k and n, and lacks a letter: the voice says it twice. Seldom. **Cut (tried)**, PDF_VIEW:
`... && P.told && P.told.line && t.indexOf(P.told.line(i + 1, count)) !== 0`. A quoted line of another page is still read after the page's own, as it should be.

**E. A whole page whose own first words are the sentence is not called exact,** and Chat's card says it has letters Lantern cannot read. (a073) Seldom, and it errs to the
careful side: such a page was most likely copied from one that had lost a letter. Leave.

Changed in those modules beyond the goal: nothing. (PDF_VIEW: `speak` only; TEXT_READER_VIEW: the heading; TEXT_READER_CHAT: `summary`; the rest is header comments.)
AI_ANSWER_SHOWN is new in the candidate too; it is another order's and I did not try it.
Not a finding, seen: the Text Reader guide still says, of all pages with words of their own, "use those words: exact and instant".

Held: k and n in copies, after Undo, page 101 of 120, page turned or voices late while waiting; Stop and again; once a page of 5,000 letters; nameless of 11 kinds;
no speechSynthesis; Lantern's own voice silent; no PDF_TOLD; scanned, mixed and corrected documents; "1 of them has", "2 of them have"; Read the rest; D.text word for word.
Two taps while the words are fetched hand over two utterances: so it did in 1.24.68.

## Round 3 of 1.24.68 (already out), apart

**G. (t3c) The line's own words choose the passages Chat is given.** (c034, c035, c037) Three long pages with a lost letter, then a page "ring 5550 at the works": asked "What number
should I ring?", Chat gets three passages about bolts, chosen for "number" in the line, and never the right page. The same with "Where do letters go by post?" and "part number?".
The line stands on every passage now, so three such passages fill the three places. **Cut (tried: the three are mended, no other row moved)**, TEXT_READER_DOCS, `passages`: score without the line:
`var own = c.text.replace(/^Page \d+ of \d+ has letters Lantern cannot read: the text below may lack a word or a number\.\s*/, ""), ck = keys(own)` and `own.indexOf(t)` for the figures.

**H. (t1c) Private-use letters past U+FFFF are not counted.** (c021, c022: U+F0041, U+100005) LuaTeX and icon fonts can use them (from memory, not seen in a real file). **Cut (tried)**, PDF_TEXT: add `\udb80-\udbff` to the private range in the test of `u`.

**I. (t1c) The range let go for Word's bullets, U+F000 to U+F0FF, is the Symbol font's too.** (c024 to c027) A sign for "at most", a minus, a plus-minus or a degree sign written that way is
lost and nothing is said. The ruling chose this; whether Word writes these signs so I did not check in a real file. Cut (not tried): read U+F0xx through the Symbol table Lantern has when the font is Symbol; else count all but the bullets.

**J. (t1c) A font written out inside each form (not by reference) is still read once a form.** (c030) 400 forms, 400 readings, 30 to 60 ms with a small map. Leave.

Held: one form 400 times, and 400 forms naming one font: 1 reading; marks of no width; ligatures with a private letter; bold mathematical figures; the line on every passage of such a page, on none of a whole one.

## The cuts A, B, G, H together, on a copy

No right row turned wrong. pdf_told_speak, text_reader_exact, review2_pdf_told_1268, seams_t1, t2 and t3 pass.
Seven rows are mended (a034, b008, c021, c022, c034, c035, c037); E, I and J stay (six rows).

Replay: tests/review_pdf_told_1269.js with this folder's inputs.json in tests/fixtures/review_1269_pdf_told/ (about 20 s).
