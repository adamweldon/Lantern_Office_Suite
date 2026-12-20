# Review 4 of Writer's contents list (WRITER_CONTENTS_READ, WRITER_CONTENTS; c1 + mend c1b), 2026-12-20

Candidate: scratchpad rev/round2.inner.html. Replay: `python3 tests/browser/review4_contents_1263.py [inner]`
(REVIEW4_WRITE=1 rewrites cases.json). Written and run before reading reviews 1 to 3. Chromium (Playwright).

24 cases: 23 must-hold, 1 judgement. 21 must-hold held, 2 WRONG (one cause), 1 judgement not held.

## WRONG: the adoption listener fires on an Undo that is not the press's (b-adopt-same-lines-*)

Steps: an imported document (no heading ids, an old list whose links are all dead), as Import of Lantern's own
Save .html of an unchanged document leaves it; press Contents (adopted: class lp-toc and ids report/one put on);
type " more" in a paragraph (or "X" in a heading); Ctrl+Z once.

What happened: the typing came out AND the list lost its class and both headings their ids, though the press is
still in the Undo history (a second Ctrl+Z undoes it invisibly; Ctrl+Y twice puts all back).

Cause: `hist()` tests "the list is back to its old lines" by `l.innerHTML === u.b`. When the new lines equal the
old (every heading unchanged since the export: the usual case after Import), u.b === u.a, so ANY historyUndo while
the class is on matches; likewise any historyRedo puts them back.

Lost or changed: no words, links, pictures or formatting. The class and heading ids the press added go silently;
the list stops being the contents (a tap on its lines no longer jumps; Save .html writes dead links) until Contents
is pressed again, which takes it back again. No status line is wrong. Likelihood: low to moderate (needs Import, an
unchanged document, then any Undo of later editing); harm low.

## Judgement: the caret after a press (c-caret-after-press-then-typing)

After an insert or an update the caret is left at the end of the list's last line. A person typing on (they were
mid-sentence) types into the contents; nothing is lost (the next press refuses, naming the line), but the caret
would better go back where it was, or after the list.

## Held (what was tried)

- Fallback (Enter at the end of the last line, then press): says "Undo cannot take it out here", true; Undo, Redo,
  Ctrl+Y after it put in no line nobody typed; the person's earlier typing stays theirs to undo and redo; Writer's
  save equals the page.
- Updates in a cell, a quote, lines with style, links with title, nested OL, empty first line, only an empty line,
  BR between lines, styled OL, after the person typed: one Undo = the page before the press (ids aside, R10), a
  second takes the typing.
- Adoption with toolbar Undo/Redo/Undo and with Ctrl+Z/Ctrl+Y after earlier typing, where the lines changed:
  exact each way. Two documents: the other's Undo touches only its own list. A hand-written import (new lines
  between tags) takes the fallback and says so truly.
- School report (bold, italic, external link, table, picture, empty line): insert, Undo, again, heading added,
  saved and reopened, pressed (twice = once), Word body has w:anchor. Manual with three levels and a numbered
  list, a heading deleted, pressed twice. A heading typed and made H2, pressed. Save .html, Import, press, Undo:
  the imported page exactly.
- Not reached: the restore-from-copy branch (no input found that makes it run: insert was tried before styled,
  bold, linked, picture, PRE paragraphs and headings, and in quotes and lists); WRITER_HISTORY Restore after a press.
