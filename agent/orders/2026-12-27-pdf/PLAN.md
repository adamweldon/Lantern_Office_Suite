# PDF: F4, F6 and F7 (sub-lead's plan, 2026-12-27)

Findings: `tests/fixtures/review2_1268_pdf_told/FINDINGS.md`. Orders: `ORDERS.json`. Checks: `CHECKS.md`. Review: `REVIEW.md`.
Nothing here is built. "Seen" = run in jsdom on 1.24.68 by the sub-lead; "read" = read in the code.

## What is so today

- `nameless` is made in PDF_TEXT (`pageText`'s result) and reaches PDF_VIEW through its own `textOf(i)`, which keeps the
  whole result. `speak()` takes only `.text`. Seen: page 2 of the fixture `three`, a device's voice is handed
  "Shake the bottle well before use. Give the child mL, no more." and nothing else.
- The line is "Page k of n has letters Lantern cannot read: the text below may lack a word or a number." It is written out
  twice, with no shared place: TEXT_READER_DOCS (`readSection`) and AI_DOOR_PDF (`look`, pages by number). `chunks` in
  TEXT_READER_DOCS has a third trace of it, a regular expression that finds it. Nothing exports it.
- Lantern's own voice never reaches the line in the PDF tile: `speak()` refuses first when the first voice in the list is
  Lantern's (read; rows 1 to 10 of review7_1267_voice_cuts pass, seen). The line holds TWO figures (k and n), so if it ever
  did reach that voice, the floor refuses the whole text. Both stay.
- A device's voice is handed the text as it is, no floor (read: VOICE_STANDIN `hand`), so it says the line with its
  numbers: "Page 2 of 3 has letters ...". "The text below" is then what is heard next. Same words as on the screen, as ruled.
- F6: the heading is in TEXT_READER_VIEW (`page`, the variable `how`). The SAME false word is in TEXT_READER_CHAT
  (`summary`): the card in Chat says "Lantern read 3 of 3 pages of "three" (3 with their own words, exact)." (seen). The
  finding does not name it; it is the same telling to the same person, so v2 takes both.
- F7: `aiDoorPdfMayBe` in AI_DOOR_PDF. 200 such pages: a reply of 1,098 letters (seen).

**A correction to the brief:** AI_DOOR_PDF was NOT changed in round 3 (compared 3a0316e with today: no line differs; the second
reviewer tried it as it stands). Only PDF_TEXT and TEXT_READER_DOCS were. No order below owns either, so none owes round 3's
retry. That retry is still owed.

## The cuts

**F4, order v1.** New module PDF_TOLD (after PDF_TEXT), under 2,000 characters, the one place for the line:
- `Lantern.pdf.told.line(k, n)` gives the exact sentence, no line break;
- `Lantern.pdf.told.on(text)` is true when a text BEGINS with that sentence (any k and n) and it ends there or a white space follows.

In PDF_VIEW's `speak()`, in words:
1. before the wait for the page's text, keep which page (S.cur) and how many (the PDF's count);
2. keep the whole result, take the text from it as now; the two early returns (no words; Lantern's own voice) stay first and as they are;
3. where the utterance is made: if the result's nameless is a number above 0 and `Lantern.pdf.told.line` is there, its text is
   the line, one space, the page's words; else the page's words, as today.

One utterance, not two: `onend`, Stop and the button then need no change, and the line cannot be said once a sentence. The page
is kept before the wait because the person can scroll while a page is being read for the first time, and `S.cur` moves.
`api.textOf` is NOT changed: the door, find, redaction and export use it.
Without PDF_TOLD the tile reads as in 1.24.68.

*Could a hook do it without owning PDF_VIEW?* No, not cleanly. `speak` is private and calls no hook. A module could wrap
`Lantern.pdf.pageText` or the browser's `speechSynthesis.speak`, but the first would put the line into find, the door and
redaction, and the second would have to guess which utterance is a PDF page. Owning PDF_VIEW for about four lines is right.

*The two old copies of the sentence* (TEXT_READER_DOCS, AI_DOOR_PDF) stay tonight. A check holds all three equal, letter for letter.
Moving them is worth doing when an order next owns those modules.

**F6, order v2.** TEXT_READER_VIEW and TEXT_READER_CHAT. "exact" is said only where it is true. A page of its own words is
*not exact* when `told.on(p.text)` is true or `p.corrected` is true (a person who deletes the line and presses Keep my
corrections would otherwise get "exact" back). `told` is looked up at the time of use, feature-detected.
- heading: not exact "its own words"; else "its own words (exact)" as today.
- Chat's card, of the pages with own words: none told and none corrected, " (3 with their own words, exact)" as today; some
  corrected, none told, " (3 with their own words)"; k told, " (3 with their own words; 1 of them has letters Lantern cannot
  read)" or "; 2 of them have letters Lantern cannot read)".

**F7, order v3.** In `aiDoorPdfMayBe` only: up to 8 pages as today, letter for letter; from 9, the first three and the count of the
rest: " Pages 1, 2, 3 and 197 more have letters Lantern cannot read, so it may be on one of them."

## Orders

| id | module (characters today) | kind | model | reviewer |
|---|---|---|---|---|
| v1 | PDF_TOLD (new), PDF_VIEW (24,616) | telling | sonnet | yes: it is about a dose |
| v2 | TEXT_READER_VIEW (9,746), TEXT_READER_CHAT (10,514) | telling | sonnet | same one |
| v3 | AI_DOOR_PDF (34,849) | telling, to the model | sonnet | same one |

None reads, mends or fills. All three fit one wave. PDF_VIEW and AI_DOOR_PDF are far over Sonnet's 2,500 tokens, but each cut is
a few named lines with its check written first; the orders say to read only those functions. TEXT_READER_VIEW must stay under
10,000 characters (254 free).

v2 uses PDF_TOLD, which v1 fills in the same wave. The stub's `on` answers false, so v2's own checks put a stand-in in
`Lantern.pdf.told`; the rows with the real one are "whole" rows, run by the lead after the merge.

## Existing tests that move

- **`tests/review7_voice_cuts_1267.js`, row 13** (device's voice, a page with a hidden 5) expects the page's words alone: the fault
  itself, written down as right. It lists its modules by name, so without PDF_TOLD it would go on passing and prove nothing.
  The lead: add "PDF_TOLD" after "PDF_TEXT" in `MODS`, and in `tests/fixtures/review7_1267_voice_cuts/inputs.json` row 13's `says` becomes
  "Page 1 of 1 has letters Lantern cannot read: the text below may lack a word or a number. Shake the bottle well before use. Give the child mL, no more. Keep it cool.||".
  Its totals stay 267 right, 8 known wrong. Rows 11, 12 and 14 (whole pages) must stay letter for letter.
- **`tests/review2_pdf_told_1268.js`**: no count moves. F4, F6 and F7 were never rows in it: `known.json` holds 79 rows, of F5, M5 to M9, O1 and O2.
  Still 311 rows: 232 right, 79 known wrong (run today). Take nothing out of `known.json`.
- **`tests/review_pdf_nameless_1268.js`** and `tests/seams_t2_pdf_door_1268.js`, `seams_t3_reader_line_1268.js`: do not move (at most 3 pages in a find).
- **`tests/ai_isolation.js`**: add "PDF_TOLD" to its list of modules, beside "PDF_TEXT".
- No test holds the words "(exact)" or "own words, exact".

## Left for another night

/ActualText; a026; M2 b to d; the line's own words scored as part of a passage (it is in TEXT_READER_DOCS and changes which passages
Chat gets: a rule, not a telling). Seen on the way, not mended: a page whose every letter is nameless has no text, and the tile
then says "This page has no words to read (a picture of a page ...)", which is not so; nothing wrong is read aloud.
