# Review of PDF_TEXT's `nameless` and AI_DOOR_PDF's sentence, 2026-12-26 (reviewer pdf_nameless)

Page reviewed: sha256 b9accd69adc857e9 (review_inner.html; still says 1.24.67). Before: src/lantern.inner.html.

**Verdict: NOT YET.** The count and the door are right. What Text Reader does with the count loses more than it saves (R1, R2).

252 inputs in inputs.json, 212 right, 40 wrong (known.json). Set A was written before the changed code was opened, set B after.

| | right | MISSED | OVER | MOVED | other |
|---|---|---|---|---|---|
| set A, 115 pages | 95 | 11 | 9 | 0 | |
| set B, 39 pages | 27 | 8 | 4 | 0 | |
| set B, 85 wordings of LOOK | 85 | | | | 0 |
| set B, 2 of `find` | 0 | | | | 2 UNSAID |
| set B, 11 pages in Text Reader | 5 | | | | 6 LOST (1.24.67: 2 LOST) |

Real files, old against new, not in inputs.json: 486 pages of the 406 PDFs under tests/ (Chrome, LibreOffice, reportlab,
matplotlib, qpdf, pypdf; 91 files did not open in either) and 174 pages of the TeX manuals on the machine. **Text, lines, items,
notes and boxes moved on none, `ownLetters` on none with nameless 0.** Nameless above 0 on 2 and on 21. By pdftotext, 20 of the 23 lack a
shown letter; the other 3 lack one sign of a font table. On the pages with nameless 0, what pdftotext has more of was not run down
file by file: most are forms and notes drawn on the page, two were turned text.

## Findings, worst first

**R1. A page with any picture on it (a logo, a photo) and one nameless letter: Text Reader shows nothing at all.** LOST, SAFETY, 3 rows. Certain
(Chromium). `picture()` in TEXT_READER_DOCS gives the page's *pictures* without its letters when it has one (`if (pi && !on.length) return pi;`).
That is right for a scan and wrong for a typed page, which until now never came there. Six lines about a dose and a blue square in the
corner: 1.24.67 shows all six, less the 5; the new page shows an empty box and "Done: 1 of 1 page read". A page of pdfLaTeX's
with a list and a figure is the same, and there the text lacked only the bullets.
**Cut (tried, Chromium: all six lines, "5 mL"):** in readSection keep `pg.nameless = (own && own.nameless) || 0;`, and in `picture`
`if (pi && !on.length && !doc.pages[i].nameless) return pi;`. The page is then drawn whole.

**R2. Right words are changed for a worse reading of the picture.** LOST, SAFETY, 2 rows. Certain (Chromium). The page pdfLaTeX makes with TeX Live
of Debian from an ordinary list (its bullet has no name; everything else has) was read exactly by 1.24.67. Now: "give 1.5 1nL, at 1nost, 4 ti1nes",
"give 5 111L (160 111g)", "Do not 11se a kitcl1en s poon". A Russian page with one unnamed bullet: "&ΩTe pe60HKy 5 Mn". Lantern's picture reader
reads Helvetica well, Computer Modern badly and Cyrillic not at all.
**Cut (tried, Chromium):** when the page has words of its own and fewer than 9 in 10 of them are among those read from the picture, keep the
page's own, with the door's sentence before them. Both pages then come back whole, with the sentence; finding T's page still gives "5 mL" from
its picture. The 9 in 10 is my number, tried on 11 pages. The code is at the end.

**M1. A 5 the file names U+FFFD, U+FFFF, U+FEFF, U+200B or half a letter is not counted.** MISSED, 5 rows. U+FFFD is the file saying outright that the letter is not
known; the door then shows "Give the child \uFFFD mL" with no sentence. **Cut (tried; no real page moved):** the test becomes
`/[\x00-\x08\x0e-\x1f\x7f-\x9f\ufffd\uffff]|^[\ufeff\u200b]+$|^[\ud800-\udfff]$/`.

**O1. A tab, CR, LF or NUL left in a string of an ordinary font is counted.** OVER, 9 rows. It shows nothing and nothing is missing. I judge this the commonest OVER: programs
that write a PDF from Windows text and split it at LF leave a CR at each line's end (my judgement; none of the files here has it). The
page is then read from its picture: "Give the child 5 mL, no more." lost its comma. **Cut (tried):** a code 0, 9, 10 or 13 with no name, in a font that is not
Type 0 or Type 3 and has Windows', Mac's or the standard encoding, is not counted. It mends all but one row (code 3).

**M2. The wrong font is used.** MISSED, 4 rows; the reading itself is as in 1.24.67. (a) Two forms on a page that each call their font /F9: the first form's font reads
both ("!" for the 5). The cache is by name and depth. **Cut (tried; no real page moved):** `fcache` made anew inside `run`. (b) `Q` does not bring the font back, (c) a font
set by `gs` is not read, (d) a form that sets no font does not get the page's: its words are lost and not counted, since `tf` is false. Not tried.
For (c) and (d) the smallest: count the string when no font is chosen too (drop `tf &&`).

**D1. "LOOK: find 5 mL" says "No page has the words" of a page that shows them.** 2 rows. The sentence is said for a page's words, not for a search. The order asks for no
more. **Cut (not tried):** after "No page has ...", when a page read had nameless above 0: "Page 2 has letters Lantern cannot read: the words may be there."

**M3. A font with letters of its own and no names, at printable codes.** MISSED, 4 rows. An embedded subset with its 5 at code 21 gives "!"; LaTeX without
ToUnicode gives "x 2 A" for x \u2208 A, "1" for \u221e, and "\Do not open" with a backslash. As before; most older LaTeX papers. It is another letter, not a missing one.
Cut: none small. An embedded font with no Encoding and no ToUnicode could be counted whole, but that would count every plain page of old LaTeX.

**M4. The file names the 5 as a space, a tab, a soft hyphen or a private letter; /f_i gives "f".** MISSED, 6 rows. The file says something false and nothing in
it shows that. A private letter must stay uncounted: Word's bullets are that. Leave; `/f_i` could be split at "_".

**O2. A space with no name, a code with no glyph, unseen text.** OVER, 5 rows. Seldom, I think (Word, LibreOffice, Chrome and TeX files here all name theirs). Leave once R1 and R2 are in.

Beside the count: glyph names Lantern does not know (/eacute, /ntilde, /Euro, /onehalf, /lessequal, /alpha ...) with no ToUnicode are left out of the text, as before,
and rightly counted. Such pages (French, Spanish, German of older programs) now go to the picture reader. Adding those names to `GN`
would serve them better than any cut above. Not tried.

## The door

85 wordings (numbers, words, ranges, lists, first, last, even, all, find, and wordings it does not take): the sentence stands before each page with words and nameless above 0, with
the right k and n, nowhere else; every other reply is byte for byte that of 1.24.67. A page with no words and nameless above 0: "Page 3 of 5 has no words Lantern can
read (it may be a picture)." and no sentence. True, and enough. nameless of null, NaN, "3", -1 or true is taken as 0. In Chromium, through the PDF tile, it says the sentence of a real file too.

## Finding T's own steps (Chromium)

Open the PDF, "Read in Text Reader": "Give the child 5 mL no more." (the comma is lost), and in place of "Do open the lid." the page's letter (I drew a 5 there: "Do 5 open the lid."). Mended, for a page with no picture on it.
The further steps (Open in Writer, Read aloud) were not run.

## The cuts together, on a copy

231 right, 21 known wrong, none newly wrong; no page of the 660 moved. Text Reader, 11 of 11. In readSection, after `pg.unsure = rd.unsure;`:

    if (own && own.nameless && /\S/.test(own.text)) {
      var wo = own.text.toLowerCase().match(/[^\s.,;:()]+/g) || [], wr = {}, hit = 0;
      (rd.text.toLowerCase().match(/[^\s.,;:()]+/g) || []).forEach(function (w) { wr["w" + w] = 1; });
      wo.forEach(function (w) { if (wr["w" + w]) hit++; });
      if (hit < 0.9 * wo.length) { pg.text = SENTENCE + "\n\n" + own.text; pg.read = null; pg.unsure = null; pg.own = true; pg.conf = 1; }
    }

## Not run

Voice after Text Reader; a phone; a model's reply to the sentence; Quartz, Word or Acrobat files made for this (none could be made here).
The test replays Text Reader in jsdom with Chromium's readings kept in inputs.json; it does not read a picture itself.
