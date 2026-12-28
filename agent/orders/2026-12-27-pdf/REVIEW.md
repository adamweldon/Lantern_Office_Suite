# Review of v1, v2 and v3 (one reviewer, Opus, not a worker)

Gets: the three goals, the merged page, 1.24.68's page beside it. Not the workers' reasoning. Its inputs go to
`tests/fixtures/review_1269_pdf_told/` with a replay in `tests/`. Everything is judged old against new.

## What must be so
- A page with `nameless` 0 is read aloud, headed and found exactly as in 1.24.68.
- A page with `nameless` above 0: a device's voice says the line, once, then the page's words, unchanged.
- Lantern's own voice still reads no PDF page.

## Read aloud (v1)
- Pages with and without such letters, side by side in one PDF; the first, the last, and a page past 100. The 260 PDFs under `tests/`: old utterance against new, every page.
- The line once a page, not once a sentence or line; long pages (5,000 letters and more), pages of one word, pages with notes or form fields.
- Press, Stop, press again; two quick presses; the page scrolled, zoomed, or another PDF opened while the page's text is being fetched. Is the number in the line the number of the page whose words are read?
- Undo and tools that make a new copy (pages taken out, put in, turned): are k and n of the copy as it now is?
- Pause and resume: the tile has only Stop; pause the browser's own voice from outside and go on.
- Voices: a device's, none, one that comes late (within 3 seconds and after), Lantern's chosen under "Read to me with", a device's chosen there, a device's voice that is not English.
  Try to get Lantern's own voice to say any of such a page; if a way is found, does the floor refuse it for the line's figures?
- In Chromium with a stand-in device voice: what is handed over, and that the voice still starts from the one tap (an iPhone allows speech only then).
- PDF_TOLD cut out: no error. PDF_VIEW cut out: Text Reader and the door as before.
- `told.on`: a document whose own first words are this sentence, or nearly; other spacing; a k of four figures.
- Did the line leak into anything that uses `api.textOf`: find in the tile, the door, redaction, Edit text, export, compare?

## Headings and Chat's card (v2)
- All pages told, none, some; mixed with pages read from pictures, empty and failed pages; a document in several sections, before and after "Read the rest".
- The line deleted by the person and kept; the missing number typed in; Keep my corrections pressed with nothing changed (heading then says "its own words", without exact: decided, say if it reads badly).
- One page: is "(1 with their own words; 1 of them has letters Lantern cannot read)" plain enough?
- What the model is sent does not move.

## find (v3)
- 8, 9, 10, 300 and 301 pages; scattered pages; a hit on some page (nothing added); two words; the reply's length.
- Give the reply to someone who has not seen the plan: would they know which page to look at next?

## Not asked of this reviewer
Round 3's cuts in PDF_TEXT and TEXT_READER_DOCS (no order here owns them). If there is time, trying them is owed anyway:
private-use letters counted, a font read once a page, zero-width marks, and the line on every later passage given to Chat.
