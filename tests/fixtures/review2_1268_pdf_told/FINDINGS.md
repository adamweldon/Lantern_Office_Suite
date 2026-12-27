# Second review of what Lantern tells of PDF letters it cannot read, 2026-12-27 (reviewer pdf_told)

Page: review_inner.html of 2026-12-27 (still says 1.24.67). Before: v1267_inner.html.

**Verdict: NOT YET, for three small cuts (F1, F2, F3), each tried on a copy.** The line, its k and n, the door and Lantern's own voice do what the goal says.

311 inputs: 220 right, 91 wrong (known.json). Set a was written before the changed code was opened, set b after.

| | right | MISSED | OVER | other |
|---|---|---|---|---|
| set a, 223 pages | 155 | 58 | 10 | |
| set a, 3 documents in Text Reader | 3 | | | |
| set b, 34 pages | 16 | 7 | 11 | |
| set b, 46 LOOK and find | 46 | | | |
| set b, 3 questions in Chat | 0 | | | 3 UNSAID |
| set b, 2 pages with many forms | 0 | | | 2 SLOW |

Most MISSED (38, M6) are one input with another code put in it: the file says something false of the 5. They are not 38 finds.

Real files, old against new: 1,169 PDFs (the repository's, the machine's TeX files, 15 made here with Chromium, LibreOffice,
wkhtmltopdf, matplotlib, reportlab and four TeX programs), 93 did not open in either, 1,994 pages. **Text, lines, items, notes, boxes and
ownLetters moved on none.** 956 pages have words of their own, 175 of them get the line; nearly all of those are TeX's font tables.
Only two inputs moved, both two forms sharing a font's name, and both are mended.

## Findings, worst first

**F1. A web page in the font Inter, saved as a PDF by Chromium, loses signs and figures, and nameless is 0.** MISSED, 4 rows (b024, b025, b029, a146).
The page shows "Keep at -5 C" and "5-10 mL" (with the long signs); Lantern's text is "Keep at (U+E09E)5 C" and "5(U+E089)10 mL". With table figures
"Dose 5 mL" is "Dose (U+E076) mL". On the screen a box or nothing; a device's voice or a model gets a wrong number and no warning. The file names those
letters in the private area. docs/Lantern_v1_6_Review.pdf (5 pages) and one test file have it too: "(1,504)", "+", "->". The first review left private letters uncounted for the
sake of Word's bullets; those are U+F0xx, these are not. Lantern's own voice does refuse such a text ("letters Lantern's voice cannot say").
**Cut (tried):** count `/[\ue000-\uefff\uf100-\uf8ff]/` too. No text moved; of the 956 pages 86 more get the line, 6 of them these Chromium pages, 80 font tables. An
icon font's icons would count as well. The whole mend, for another night: the file gives the right letters beside them (/ActualText); pdftotext reads them there.

**F2. A page that draws many forms can stand still.** SLOW, 2 rows (s1, s2). The font and its map are read again for each form drawn. Node on this machine, old -> new -> cut:
- one form 1,000 times, a map of 1,500 letters: 33 -> 724 -> 30 ms
- 200 fields, each a form: 18 -> 153 -> 18 ms; 60 fields: 5 -> 15 -> 6 ms
- 300 labels, each a form, a Chinese font's map of 8,000: 18 -> 1,120 -> 16 ms
- a map with 40 signs drawn 3,000 times, map of 1,500: 115 -> 2,093 -> 126 ms
- the same, map of 8,000: 77 -> 10,624 -> 78 ms, in one piece: nothing on the page answers meanwhile. A phone is slower.
A paper form is fine; a map or a drawing can seem stuck. **Cut (tried):** keep `fcache` by form as now, and under it one list for the page, by the font's own object number:

    async function fontOf(v) { var k = v && v.r !== undefined ? v.r : v; for (var b = 0; b < fontsBy.length; b++) if (fontsBy[b][0] === k) return fontsBy[b][1]; var f = await font(pdf, v); fontsBy.push([k, f]); return f; }

(`fontsBy = []` in pageText; `fcache[nm + depth] = await fontOf(fr[nm]);`). The two mended rows stay mended.

**F3. Chat is given a later passage of such a page with no warning.** UNSAID, 3 rows. One page of 31 lines, "Paracetamol syrup. Give the child [5] mL every six hours, no more."
on the 26th: asked "How much paracetamol syrup for the child?", the one passage picked is the third. It says "Give the child mL every six hours, no more.", and nothing in the
whole prompt tells of a lost letter. Lantern then shows the person the same words as the source. SAFETY. **Cut (tried):** in `chunks`, where the page is its own words and its text
begins with the line, every later passage of the page begins with it as well:

    told = p.own ? /^Page \d+ of \d+ has letters Lantern cannot read: [^\n]*(?=\n)/.exec(p.text) : null, n0 = out.length
    if (told) out.slice(n0 + 1).forEach(function (c) { c.text = told[0] + " " + c.text; });

The line's own words and figures also count when passages are chosen: "a child of 5 kg" brings in page 5 as well as the right page. It put no right passage out here. Better scored without the line. Not tried.

**F4. The PDF tile's own Read aloud with a device's voice says the dose without its number.** Chromium, a stand-in voice: "Shake the bottle well before use. Give the child
mL, no more.", the page tells nothing. Outside the contract (B is Text Reader), the same harm. **Cut (not tried):** in `speak()` of PDF_VIEW, when the page's nameless is above 0, say the line first.

**F5. A break mark of no width is counted.** OVER, 6 rows. wkhtmltopdf puts U+200B in for each `<wbr>`, soft hyphen and zero-width space; reportlab keeps one that is typed; Khmer and
Thai pages have them between words. The text is whole. The cost: a false line, and Lantern's voice refuses the whole text. **Cut (tried, mends 3 of the 6; the other 3 are my inputs that give the mark a width):** count U+200B and U+FEFF only
where `F.width(c) > 0`. It lets go one made-up input, a 5 that Helvetica's own list calls /uni200B with no widths given (a026).

**F6. Text Reader's heading over such a page still says "its own words (exact)",** right above "may lack a word or a number". Seen in Chromium. Cut (not tried): "its own words" when the line is there.

**F7. find on a long file.** 200 such pages: the reply names all 200 numbers, 1,098 letters, to a small model. Cut (not tried): beyond eight, "Pages 1, 2, 3 and 197 more have letters ...".

Leave, seldom or not to be known: **M5** codes 0, 9, 10, 13 as letters in a subset that says WinAnsi, or that is not carried (12); **M6** a file that names its 5 a space, a tab, a soft hyphen, a mark
with no shape (38); **M7** stamps, typed notes, patterns, drawn shapes: not in 1.24.67's text either (5); **M8** a form that keeps the page's font (1); **M9** another letter instead of the right one (5); **O1** a stray CR, LF, tab or
NUL in a font with no Encoding (8); **O2** a space with no name, unseen or covered letters (7).

## What was asked

- The line: right k and n, once, on none of the whole files, there after reading again, with sections of another size, after a correction (it stays until the person deletes it), in Copy, Save and Writer.
- A device's voice in Writer (Chromium, stand-in): the line, then "Shake the bottle well before use.", then "Give the child mL, no more."
- Lantern's own voice: Text Reader to Writer to Read aloud: nothing of the text, "This text has figures: read it on the screen." The PDF tile: refuses. A person who deletes the line from Writer, or an AI's reply that
  repeats the page without the line: "Give the child mL, no more." is not refused and can be read. That way is still open, as was known. A reply about an attached
  document that keeps its "[1]" holds a figure and is refused; one after LOOK has none.
- The door: 46 replies, old against new: they differ only by the two sentences.

## Cuts together, on a copy

232 right, one new wrong (a026, above). seams_t1, t2, t3 and the first review's test pass. No page of the 1,994 moved.

## Not run

A phone; a real device's voice; a real model; Word, Quartz and Acrobat files; Chat's own Read aloud button in a browser.
