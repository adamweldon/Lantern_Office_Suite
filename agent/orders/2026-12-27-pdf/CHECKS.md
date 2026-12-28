# Checks: `tests/pdf_told_1269.js` (to be written before work starts)

Usage: `node tests/pdf_told_1269.js [inner source] [told|tile|reader|find|whole ...]`; with no part named, all of them (that is
what `tests/run_all.js` runs, ending `ALL PDF TOLD 1269 CHECKS PASS`). `LANTERN_INNER` also names the source, as elsewhere.
No check here has been written. A row marked `hold:` passes today; every other row must be seen to fail on 1.24.68.

**Loading.** Copy `tests/doors_boot.js`'s use in `tests/review2_pdf_told_1268.js` (`B.boot(FILE)`, `DecompressionStream`, `bytes`).
The PDFs are `docs` in `tests/fixtures/review2_1268_pdf_told/inputs.json`. nameless by page (seen): `three` 0,1,0; `whole` 0,0; `pic` 1;
`kg` 1,0,0,0,1,0; `long` 1. The page text is what `Lantern.pdf.pageText` gives, white space run together and trimmed.
LINE(k, n) is written out in the test, not taken from the page.

For `tile`: jsdom has no speechSynthesis, so define on the window a `SpeechSynthesisUtterance` that keeps `text` and a
`speechSynthesis` with `getVoices` (one voice, no `lantern` field), `speak` (kept in a list) and `cancel` (counted).
`Lantern.pdf.pageDraw` returns a canvas element. Put `{bytes, name}` in `Lantern.pdfView.pending`, then `Lantern.apps.pdf.mount(div)`
(this was tried: it works). jsdom has no layout, so a timer (60 ms) puts the tile back on page 1:
call `Lantern.pdfView.api.go(i)` and press the button in the same step.

## told (v1)
1. `line(2, 3)` is LINE(2, 3); `line(1, 1)`, `line(12, 200)` likewise; no line break in it.
2. `on`: true for LINE(1,1), for LINE(2,3) + "\n" + words, for LINE(2,3) + " " + words. False for "", undefined, null, 5, {}, the words alone,
   words + "\n" + LINE, the line without its last full stop, "Page two of 3 has ...", LINE + "x".
3. The three places agree: for page 2 of `three`, `line(2, 3)` equals the first line of Text Reader's page text
   (`textReader.docs.open` + `readSection`) and the first line of the door's LOOK "page 2".

## tile (v1)
4. `three`, page 2: one utterance, LINE(2, 3) + " " + the page's text. The button reads "Stop reading".
5. `hold:` `three` pages 1 and 3, `whole` pages 1 and 2: one utterance, the page's text alone, letter for letter.
6. `pic`: LINE(1, 1) + " Dose mL". `kg` pages 1 and 5: the line with 1 of 6 and 5 of 6; `hold:` its other four without.
7. The line is in the utterance once (split on "has letters Lantern cannot read" gives 2 parts).
8. The page is the one asked for: `pageText` made to answer after 200 ms, `go(1)`, press, then `go(2)` at 50 ms:
   the words and the number in the line are both page 2's.
9. Stop: a second press calls `cancel` once, hands over nothing, and the button reads "Read aloud"; a third press hands the line and the words over again.
   `onend` puts the button back.
10. `pageText` stood in for with nameless undefined, null, -1, NaN, "3", true and 0: the words alone (`hold:`).
11. `hold:` a voice with a `lantern` field first in the list: nothing handed over; the status is "Lantern's own voice does not read PDF pages: ...", for `three` page 2 too.
12. `hold:` a page with no text and nameless 4: nothing handed over; "This page has no words to read ...".
13. `hold:` `api.textOf(1)` of `three` holds the page's own text with no line; the tile's find for "Lantern" in `three` says "Not found." first.
14. `Lantern.pdf.told` deleted: page 2 is read as today, no error.

## reader (v2): `Lantern.pdf.told` replaced by the test's own `{line, on}` before each row
15. `three` read by `textReader.docs`: headings (`textReader.view.page(doc, i, {})`, its `h3`): "Page 1 \u00b7 its own words (exact)",
    "Page 2 \u00b7 its own words", "Page 3 \u00b7 its own words (exact)". `pic` is read from its picture: heading unchanged (`hold:`).
16. `docs.correct(doc, 1, <the words without the line>)`: page 2 is still "its own words"; `docs.correct(doc, 0, ...)`: page 1 becomes "its own words".
17. `hold:` headings of an empty page, a page with an error, a page from a picture, a turned page, an italic page: as on 1.24.68.
18. Chat's card (`textReader.chatAttach(api, [file])`, `api` = {status, note, node}): `three` "(3 with their own words; 1 of them has letters Lantern cannot read)";
    `kg` "(6 with their own words; 2 of them have letters Lantern cannot read)"; `hold:` `whole` "(2 with their own words, exact)".
    `whole` after a correction, the card made again through the Chat tool's `init`: "(2 with their own words)".
19. `hold:` what Chat sends for a question about `three` (`Lantern.chatContext`'s provider `textReader`) is the same text as on 1.24.68.
20. `told` deleted: no error; page 2 reads "(exact)", as today.

## find (v3): the stand-in `thing(pages)` of `tests/seams_t2_pdf_door_1268.js`
NO is the sentence "No page has the word ..." as in that test.
21. `hold:` 1, 2, 3 and 8 pages with nameless above 0: today's sentences, letter for letter (8: "Pages 1, 2, 3, 4, 5, 6, 7 and 8 have ...").
22. 9 pages: NO + " Pages 1, 2, 3 and 6 more have letters Lantern cannot read, so it may be on one of them."
23. 200 pages: "... Pages 1, 2, 3 and 197 more have ..."; the whole reply under 300 letters.
24. Pages 4, 9, 17, 20, 21, 30, 31, 40, 55 and 60 of 60: " Pages 4, 9, 17 and 7 more have ...".
25. 301 pages, all nameless: "297 more", and then "(only the first 300 pages were read)" as today.
26. `hold:` a word that IS on a page, with 200 nameless pages: today's reply, no added sentence.

## whole (the lead, after the merge)
27. Rows 15 and 18 with the page's own PDF_TOLD, no stand-in.
28. With VOICE_STANDIN between: the lead's change to row 13 of `tests/review7_voice_cuts_1267.js` (PLAN.md, "Existing tests that move").

A worker cannot pass 27 alone (PDF_TOLD is a stub in v2's candidate): packets name their parts.

## Probe key `pdf_told` in `foreman.probe.js` (none exists for PDF)
Facts, each caught and null on 1.24.68: `line`: `Lantern.pdf.told.line(2, 3)`; `on`: `told.on(line + "\nx") + " " + told.on("x")`, "true false";
`find`: the end, from " Pages", of the door's `look(thing, "find zebra")` over a stand-in of 12 pages with nameless 1: " Pages 1, 2, 3 and 9 more have ...";
`speak`: absent on purpose, the node test has it. Then `tests/fixtures/foreman_probe.json` gets the key.
