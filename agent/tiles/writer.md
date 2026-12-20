# Writer: the sheet

Weighed against Microsoft Word, Google Docs and LibreOffice Writer. Written 2026-12-18 from the code of `src/lantern.inner.html` (1.24.x line), module by module.

**Where the products' claims come from.** None of the products' own help pages could be opened in this session (the fetches of help.libreoffice.org, support.microsoft.com and support.google.com were refused: no approval came). So every claim in the last column is **from memory, not read**. It is used only to say which product has a feature; nothing is copied from any product. Lantern's column is from the code and is exact: the module in brackets is where it was seen. "Not found in the code read" means exactly that.

**What Writer is made of** (characters per module; "heavy" is over about 10,000):

| Module | Chars | What it is |
|---|---|---|
| WRITER | 26,754 (heavy) | the library, the editor, B/I/U, H1/H2, lists, Tab rules, paste cleaner, Print, Save .html/.txt, the hooks |
| WRITER_FORMAT | 2,818 | strike, highlight, quote, left/centre/right, indent, divider, link, table insert, clear, undo/redo |
| WRITER_FIND | 4,519 | find and replace |
| WRITER_STATS | 3,023 | statistics panel |
| WRITER_OUTLINE | 2,174 | heading outline |
| WRITER_HISTORY | 3,577 | 8 snapshots a document |
| WRITER_IMPORT | 3,152 | Import file (.docx, .txt, .html) |
| WRITER_PAGES | 12,328 (heavy) | paper size, orientation, margins, zoom, page gutters, print @page |
| WRITER_CHECK | 10,324 (heavy) | spelling, grammar, punctuation, clarity, reading level (reads COMPOSE_CHECK 9,945, COMPOSE_TEXT 6,756) |
| WRITER_WORDS | 6,402 | synonyms and most-used words (reads COMPOSE_THESAURUS 10,648) |
| WRITER_SPEAK | 6,955 | read aloud |
| WRITER_TEMPLATES (+_LETTERS 7,217, _WORK 5,656, _STUDY 4,590) | 3,319 | 30 templates: 4 + 11 + 8 + 7 |
| WRITER_DOCX | 3,582 | Save .docx and the open-from-Word glue |
| DOCX_READ / DOCX_WRITE / DOCX_PACKAGE / DOCX_PARTS / DOCX_TEXT | 28,918 / 21,277 / 12,522 / 10,600 / 7,652 (all heavy but TEXT) | the Word file reader and writer |
| PDF_DOC (+ PDF_DOC_LAYOUT 9,360) | 8,623 | "Save .pdf" tool, added to Writer through the hook (not a WRITER_ module) |
| AI_DOC | 14,738 (heavy) | the AI's MAKE DOC |
| GUIDE_WRITER_PRO / GUIDE_WRITER_DOCX | 3,256 / 1,426 | help guide sections |

**The hooks a new Writer feature can use** (read in WRITER and the header at the top of the file): `Lantern.writerTools` (a button on the editor toolbar: `{label, title, style, run(api)}`; `api` has `page`, `doc`, `exec(name, val)`, `save`, `text`, `toParagraphs`, `scheduleSave`, `words`, `panel(el)`), `Lantern.writerLibTools` (a button in the library), `Lantern.writerTemplates` (`{name, title, html}`), `Lantern.writerEditHooks` (a function run each time a document opens), `Lantern.writerSerialize` (a filter on the HTML saved and exported), `Lantern.writerDocs` (list, get, create, open), `Lantern.writerClean` and `Lantern.writerText`.

**An AI door for Writer today: none.** `Lantern.aiDoors.add` is called three times in the file, for Video, Sheets and PDF only (AI_DOOR_VIDEO, AI_DOOR_SHEET, AI_DOOR_PDF). `agent/DOORS.md` lists the Writer door (look at headings and a section's words; change a paragraph, add a section, a heading's level) as order 1 and not built. The AI reaches Writer one way: **MAKE DOC** (AI_DOC; kinds DOC, DOCUMENT, LETTER, REPORT, WRITER), which makes a new document and opens it in Writer. It cannot read or change an open document.

Status key for the "Lantern" column: has it / partly / does not / cannot.

## Typing and text formatting

| Feature | Products (Word / Docs / LO) | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Bold, italic, underline | all three | has it: B, I, U buttons (`cmd`, WRITER); the browser's Ctrl+B/I/U are not found in the code read | MAKE DOC keeps `**bold**` only (AI_DOC); italic and underline by hand only | from memory, not read |
| Strikethrough | all three | has it: S button [WRITER_FORMAT] | by hand only | from memory, not read |
| Highlight (marker colour) | all three | partly: one colour (yellow), on and off [WRITER_FORMAT]; no choice of colour | by hand only | from memory, not read |
| Font family | all three | does not (no font control in the code read); Word files opened or saved get Writer's own fonts [DOCX_READ note] | by hand only | from memory, not read |
| Font size | all three | does not (headings H1/H2 only; no point size) | by hand only | from memory, not read |
| Text colour | all three | does not | by hand only | from memory, not read |
| Superscript, subscript | all three | partly: not a button; kept when pasted and on import/export [WRITER writerClean keep list, DOCX_READ, DOCX_WRITE] | by hand only | from memory, not read |
| Alignment left / centre / right | all three | has it [WRITER_FORMAT] | by hand only | from memory, not read |
| Justify (both edges) | all three | does not (no Justify button found) | by hand only | from memory, not read |
| Line spacing, paragraph spacing | all three | does not | by hand only | from memory, not read |
| Indent more / less | all three | has it [WRITER_FORMAT]; first-line and hanging indent not found | by hand only | from memory, not read |
| Clear formatting | all three | has it: Clear [WRITER_FORMAT] | by hand only | from memory, not read |
| Paste without the source's styling | Word and Docs offer it as a choice; LO too | has it, always: a paste keeps words and structure, not colours or fonts [WRITER writerClean] | by hand only | from memory, not read |
| Undo / redo | all three | has it [WRITER_FORMAT] (browser history) | by hand only | from memory, not read |
| Format painter | all three | does not | by hand only | from memory, not read |
| Quote block | all three (as a style) | has it [WRITER_FORMAT] | MAKE DOC does not write quotes | from memory, not read |
| Divider line | all three | has it [WRITER_FORMAT] | by hand only | from memory, not read |

## Styles, headings and lists

| Feature | Products | Lantern | AI | Claim from |
|---|---|---|---|---|
| Headings (levels) | all three | partly: H1, H2 buttons; H3 and H4 kept on paste and on Word import, no button [WRITER, DOCX_READ] | MAKE DOC: `##` and `###` headings [AI_DOC] | from memory, not read |
| Named styles, editing a style | all three | does not (only the heading and paragraph blocks); Word files are read for Heading 1 to 4, Title, outline levels [DOCX_READ] | by hand only | from memory, not read |
| Bulleted list | all three | has it [WRITER] | MAKE DOC: `- ` lines [AI_DOC] | from memory, not read |
| Numbered list | all three | has it, with its own start number and style (1, a, A, i, I) kept [WRITER olLook] | MAKE DOC: `1.` lines, goes on from the number written [AI_DOC] | from memory, not read |
| Multi-level lists (Tab / Shift+Tab) | all three | has it, numbered 1, a, i and round again [WRITER, Lantern.lists in CORE] | MAKE DOC: sub-points as a list inside the item [AI_DOC] | from memory, not read |
| Checklists with tick boxes | Docs, Word (content control) | does not | MAKE DOC could write `- ` lines only | from memory, not read |
| Line numbers, drop caps | Word, LO | does not | by hand only | from memory, not read |

## Tables, pictures and drawing

| Feature | Products | Lantern | AI | Claim from |
|---|---|---|---|---|
| Insert a table | all three | partly: rows and columns asked by prompt, up to 30 by 10 [WRITER_FORMAT] | MAKE DOC: rows with `\|` [AI_DOC] | from memory, not read |
| Add / delete rows and columns | all three | does not (Tab moves between cells; Tab at the last cell types nothing new) [WRITER] | by hand only | from memory, not read |
| Merge and split cells | all three | partly: merged cells from a Word file are read and written [DOCX_READ, DOCX_WRITE]; no button to merge | by hand only | from memory, not read |
| Table borders, shading, column width | all three | does not (one ruled style in Save .html and .pdf) [WRITER exportHtml, PDF_DOC] | by hand only | from memory, not read |
| Sums in a table, formulas | Word, LO (Docs not in a table) | does not; Sheets does the sums and has 74 functions | the AI computes in Chat / Sheets, not in a Writer table | from memory, not read |
| Insert a picture | all three | partly: no Insert button; a picture pasted in or opened from a Word file is kept (PNG, JPEG, GIF as data) [WRITER writerClean, DOCX_READ] | MAKE DOC makes no pictures | from memory, not read |
| Resize, wrap text around a picture | all three | partly: size kept on Word export [DOCX_WRITE]; no handles, no wrap found | by hand only | from memory, not read |
| Alt text on a picture | all three | partly: the `alt` is kept when present [WRITER writerClean]; no way to set it | by hand only | from memory, not read |
| Drawings, shapes, charts inside a document | all three | does not (Draw and Sheets are other tiles; Word import says shapes and charts are left out) [DOCX_READ] | MAKE DRAWING / SHEET exist in their own tiles | from memory, not read |
| Text boxes | Word, LO, Docs (drawing) | does not (on import placed after their paragraph) [DOCX_READ] | by hand only | from memory, not read |

## Page, layout and navigation

| Feature | Products | Lantern | AI | Claim from |
|---|---|---|---|---|
| Paper size | all three | has it: Letter, Legal, A4, A5, or Continuous [WRITER_PAGES] | by hand only | from memory, not read |
| Orientation | all three | has it [WRITER_PAGES] | by hand only | from memory, not read |
| Margins | all three | partly: four presets (0.5, 0.75, 1, 1.25 in); no custom, no left/right differing [WRITER_PAGES] | by hand only | from memory, not read |
| Pages shown as real paper, page gaps | Word, LO; Docs (pages mode) | has it, with page gutters that are never saved [WRITER_PAGES] | by hand only | from memory, not read |
| Manual page break | all three | not found in the code read (a Word file's break is turned into Writer's own pages) [DOCX_READ] | by hand only | from memory, not read |
| Columns | all three | does not | by hand only | from memory, not read |
| Headers and footers | all three | does not (a Word file's headers and footers are not shown, and it says so) [DOCX_READ]; Save .pdf puts the page number at the foot [PDF_DOC] | by hand only | from memory, not read |
| Page numbers in the document | all three | partly: in Save .pdf only [PDF_DOC] | by hand only | from memory, not read |
| Footnotes and endnotes | all three | does not (those in a Word file come in at the end as [1], [2]) [DOCX_READ] | by hand only | from memory, not read |
| Table of contents | all three | has it from 1.24.63: the Contents button writes a linked list of the headings and brings it up to date [WRITER_CONTENTS]; no page numbers (a page has none until it is printed) | by hand only | from memory, not read |
| Navigation by headings | all three | has it: Outline [WRITER_OUTLINE] | by hand only | from memory, not read |
| Zoom | all three | has it: 100, 90, 80, Fit width [WRITER_PAGES] | by hand only | from memory, not read |
| Links to the web, e-mail | all three | has it: Link (any address typed) [WRITER_FORMAT] | MAKE DOC does not write links | from memory, not read |
| Bookmarks, links inside the document | all three | partly: `#` links kept on paste and Word import [WRITER writerClean, DOCX_READ]; no tool to make a bookmark | by hand only | from memory, not read |
| Cross-references, captions, index | Word, LO | does not | by hand only | from memory, not read |
| Special characters, symbols | all three | does not: no picker; the device's own keyboard is the way in (not found in the code read) | by hand only | from memory, not read |
| Equations | all three | does not (a Word equation is shown as plain text on import) [DOCX_READ]; Sheets and the lessons carry formulas | by hand only | from memory, not read |

## Proofing, words and reading

| Feature | Products | Lantern | AI | Claim from |
|---|---|---|---|---|
| Find and replace | all three | partly: find, next, replace, replace all, case-insensitive, count [WRITER_FIND]; no match-case, whole word, regular expression or formatting search | by hand only | from memory, not read |
| Spelling | all three | has it: Check, offline, one-tap fix, Fix all safe [WRITER_CHECK, COMPOSE_CHECK]; no red underline as you type | MAKE DOC is checked by it and the findings shown with the preview [AI_DOC] | from memory, not read |
| Grammar and style | all three (Word's Editor, Docs' suggestions; LO via an add-on) | has it: grammar, punctuation, clarity, style, with a lesson on each [WRITER_CHECK] | as above | from memory, not read |
| Reading level, readability | Word, LO partly; Docs no | has it: a live line above the page [WRITER_CHECK] | as above | from memory, not read |
| Word and character count | all three | has it: live count, and Stats panel (words, unique, characters, sentences, paragraphs, reading time) [WRITER, WRITER_STATS] | by hand only | from memory, not read |
| Thesaurus | all three | has it, plus the most-used words [WRITER_WORDS] | by hand only | from memory, not read |
| Dictionary / define a word | Docs, Word | not found in Writer (other tiles hold words) | not found in the code read | from memory, not read |
| Language per paragraph, other-language proofing | all three | does not (English proofing only, in the code read) | by hand only | from memory, not read |
| Translation | Docs, Word | not found in Writer | the AI can translate in Chat, not into the open document | from memory, not read |
| Read aloud | Word, Edge; LO via add-on; Docs via screen reader | has it: sentence by sentence, with the sentence marked, on the device's voices [WRITER_SPEAK] | by hand only | from memory, not read |
| Dictation (voice typing) | Word, Docs | does not (no speech-recognition call in the code read) | by hand only | from memory, not read |
| Citations, bibliography | Word, Docs, LO | does not | by hand only | from memory, not read |
| Autocorrect, autotext | all three | not found | by hand only | from memory, not read |

## Review, history and protection

| Feature | Products | Lantern | AI | Claim from |
|---|---|---|---|---|
| Comments | all three | does not (a Word file's comments are not shown, and it says so) [DOCX_READ] | by hand only | from memory, not read |
| Track changes, accept / reject | Word, LO; Docs "suggesting" | does not (a Word file's tracked changes come in accepted) [DOCX_READ] | by hand only | from memory, not read |
| Compare two versions | Word, LO | does not | by hand only | from memory, not read |
| Version history | Docs automatic; Word on cloud; LO manual versions | partly: up to 8 snapshots a document, taken by a tap or before a restore, restore with the present text kept first [WRITER_HISTORY]; none taken by themselves | by hand only | from memory, not read |
| Autosave | Docs, Word (cloud); LO autosave to recovery | has it: saved 600 ms after typing, again when the page is closed or hidden, and says NOT saved if storage is full [WRITER] | by hand only | from memory, not read |
| Recovery after a crash | all three | partly: the last save stands; nothing else [WRITER] | by hand only | from memory, not read |
| Protect with a password, read-only | Word, LO; Docs by sharing | does not (a Backup tile exists; Writer itself has none) | by hand only | from memory, not read |
| Collaboration, shared editing, sharing links | Word online, Docs, LO (limited) | cannot in a page: it works offline on one device with no server. Nearest: Save .docx / .html / .pdf to pass on a file | by hand only | from memory, not read |

## Documents, templates, import and export

| Feature | Products | Lantern | AI | Claim from |
|---|---|---|---|---|
| A library of documents (list, new, delete) | Word (recent files), Docs (Drive), LO (Start Centre) | partly: list with title, date, words; delete with a confirm [WRITER libView]; no folders, no search across documents, no duplicate or rename outside the title box | Writer's list can be read by other tiles through `writerDocs` | from memory, not read |
| Templates | all three | has it: 30 (CV, formal and job letters, complaint, landlord, consent, minutes, incident report, grant, business plan, petition, essay, speech, report ...) [WRITER_TEMPLATES, _LETTERS, _WORK, _STUDY] | MAKE DOC writes a new one from a request | from memory, not read |
| Save own document as a template | all three | does not | by hand only | from memory, not read |
| Mail merge | Word, LO; Docs by add-on | does not | MAKE DOC can write a letter once; no merge | from memory, not read |
| Envelopes, labels | Word, LO | does not | by hand only | from memory, not read |
| Print | all three | has it: Print / PDF, with the page's @page rule and real breaks [WRITER, WRITER_PAGES] | by hand only | from memory, not read |
| Export PDF | all three | has it: Save .pdf with no print box, Helvetica, headings, lists, tables, page numbers [PDF_DOC] | by hand only; MAKE DOC says "Save .pdf makes a PDF" | from memory, not read |
| Save as .docx | all three | has it: headings 1 to 4, lists, tables with spans, looks, links, pictures, paper and margin [WRITER_DOCX, DOCX_WRITE, DOCX_PACKAGE] | MAKE DOC on a Word-file request points to Save .docx | from memory, not read |
| Open .docx | all three | has it, with notes of what could not be kept [WRITER_IMPORT, DOCX_READ] | by hand only | from memory, not read |
| Open / save .odt | Word opens and saves; Docs; LO native | does not (refused with the way to make a .docx) [WRITER_IMPORT] | by hand only | from memory, not read |
| Open / save .rtf | all three | does not (as .odt) [WRITER_IMPORT] | by hand only | from memory, not read |
| Open / save .doc (old Word) | all three | does not (as .odt) [WRITER_IMPORT] | by hand only | from memory, not read |
| Save as plain text .txt | all three | has it, list numbers as the page shows them [WRITER exportTxt] | by hand only | from memory, not read |
| Open .txt | all three | has it [WRITER_IMPORT] | by hand only | from memory, not read |
| Save / open .html | all three (Docs download) | has it, scripts removed on import [WRITER, WRITER_IMPORT] | by hand only | from memory, not read |
| Save / open Markdown .md | Docs yes; Word and LO no | not found in Writer (Save .txt / .html only); MAKE DOC itself is written in `##` lines | MAKE DOC takes `##` / `-` / `1.` lines | from memory, not read |
| Other tiles to and from Writer | Word and Docs link to other suite apps | has it: Compose and Text Reader "Open in Writer" via `writerDocs.create/open` [WRITER] | MAKE DOC opens in Writer | from memory, not read |
| Ask the AI about the open document | Word Copilot, Docs Gemini | does not: no Writer door (see above); the AI is not told what is open | not reachable today | from memory, not read |
| Write with the AI | Copilot, Gemini | partly: MAKE DOC makes a document from a request, the checker reads it first, a person edits it [AI_DOC] | MAKE DOC | from memory, not read |

## Candidates to build now

The 12 gaps most people would miss first, most useful first. "Hook" says how a new small module would register; WRITER stays unedited wherever a hook serves. "AI" says whether the AI could reach it. A Writer door (look and change a paragraph by Lantern's name for it) is the standing order 1 in `agent/DOORS.md`: any feature below that a door line could drive is noted.

1. **Font, size and text colour.** A "Font / size / colour" row of choices that sets the selection (Writer's own fonts only: the families a USB-stick user's device has, plus the generic serif, sans, mono), and carries them to Save .docx and .pdf. *Hook:* new module on `Lantern.writerTools` (`api.exec("fontName"|"fontSize"|"foreColor")`). *Edits:* a new module only for the buttons; carrying the look into the Word file touches DOCX_WRITE (21,277) and DOCX_READ (28,918) and the .pdf layout PDF_DOC (8,623) / PDF_DOC_LAYOUT (9,360). *AI:* by a door line later ("set the title 18 pt"), not by MAKE DOC.
2. **Table rows and columns: add, remove, merge, shade.** A table panel that works on the cell the caret is in. *Hook:* new module on `writerTools` (`api.page`, `api.scheduleSave`). *Edits:* none; Tab-at-last-cell-adds-a-row would touch WRITER (26,754), leave it. DOCX_WRITE already writes spans. *AI:* MAKE DOC makes tables; changing one is a door line ("add a row").
3. **Insert a picture from the device** (file picker, kept in the document as data, with a size choice and alt text). *Hook:* `writerTools`; the page already keeps `data:image/` through `writerClean` and the Word export already sizes them. *Edits:* none; image size is kept by DOCX_WRITE (21,277) already. *AI:* by hand only; a door could set the alt text.
4. **Page break, header, footer and page numbers.** A "Page break" button and a header/footer/number setting held in `doc.paper`, drawn in the paged view, printed, and written to .docx and .pdf. *Hook:* `writerTools` and `writerEditHooks`, with `writerSerialize` to keep the gutters clean. *Edits:* WRITER_PAGES (12,328, heavy) to draw them; DOCX_PACKAGE (12,522) for the Word header/footer parts; PDF_DOC (8,623). Better a new module for the settings and a small edit to each of the three. *AI:* a door line later; MAKE DOC could take a `# header:` line.
5. **Table of contents inserted from the headings, and a footnote.** A button that writes a linked contents list from H1 to H3 (anchors by `#`, which `writerClean` already keeps); a footnote as a numbered note at the end. *Hook:* `writerTools`. *Edits:* none for the contents; the Word export of a contents field would touch DOCX_WRITE (21,277). *AI:* MAKE DOC could ask for `CONTENTS` as a line; a door line "add a contents".
6. **Justify, line spacing, paragraph spacing, subscript and superscript.** Missing buttons; `justifyFull`, `subscript`, `superscript` need no code beyond the button; spacing is a style on the block. *Hook:* `writerTools`. *Edits:* none to add; carrying spacing into .docx touches DOCX_WRITE (21,277). *AI:* by hand only first.
7. **Find: match case, whole word, and a pattern; and replace in the selection.** *Hook:* none to add: this is WRITER_FIND itself (4,519, small, safe to edit). *AI:* a door line ("replace X with Y everywhere") is the natural reach.
8. **Comments and suggestions** (a note on selected words, shown in the margin; kept in the file; "suggest" mode that marks a change before it is taken). *Hook:* new module on `writerTools`, `writerEditHooks` and `writerSerialize`; the note must be stripped from Save .html/.pdf unless asked, and could be written as Word comments (DOCX_WRITE 21,277, DOCX_PACKAGE 12,522, which would need the new comments part). *AI:* a door could add "a comment on this paragraph"; the checker's findings could be offered as comments.
9. **Open and save .odt and .rtf.** The two formats a LibreOffice-only or older-Word household has. *Hook:* `writerLibTools` (Import) and `writerTools` (Save). *Edits:* WRITER_IMPORT (3,152) to take the file in; a new module for the readers and writers (an .odt is a zip, and ZIP (9,472) is there; .rtf is plain text). Share DOCX_TEXT (7,652) helpers. *AI:* by hand only.
10. **Automatic history.** A snapshot taken on its own when the document has changed and an interval has passed or on close, with the oldest dropped (storage is precious, so keep the 8). *Hook:* `writerEditHooks`. *Edits:* WRITER_HISTORY (3,577, small): export a `take`; or a new module that feeds it. *AI:* none needed.
11. **Special characters and symbols, equations written in a line.** A small picker (accented letters, Greek, fractions, degree, arrows, check marks) and a "fraction / superscript" helper for the sums the lessons teach. *Hook:* `writerTools`. *Edits:* none. *AI:* by hand only; MAKE DOC already writes Unicode.
12. **Save own document as a template, plus mail merge for a list of names.** The template goes into `writerTemplates` from storage; the merge fills `{name}` over a list a person pastes (or a Sheets column), one document or one PDF a row. *Hook:* `writerLibTools` and the template array in WRITER's library (WRITER 26,754 renders `Lantern.writerTemplates` at open: saved ones must be pushed into the array before the library draws, which is a small edit to WRITER or a module that loads before it). *AI:* a MAKE DOC for the letter, then a merge line; the door would add "merge with this list".

Also owed and not on the list because it is not a feature but a way in: **the Writer door** (look: headings, a section's words, find; change: replace a paragraph, add a section, a heading's level), an AI_DOOR_* module set like AI_DOOR_SHEET_*, listed first in `agent/DOORS.md`'s order of doors. It would reach items 1, 2, 5, 6, 7 and 8 by line once they exist.

## Left, and why

**Chosen on 2026-12-18 (1.24.62):** candidates 2, 3, 5 (the contents list only), 6 and 7 (no pattern option), and the symbol picker: each could be one new small module on `Lantern.writerTools`, so six orders shared no module and none edited a heavy one.

**Built and in (1.24.62):** a picture from the device (WRITER_PICTURE); justify, line spacing, subscript and superscript (WRITER_PARA); the symbol picker (WRITER_SYMBOLS). The lines above that say "does not" for these are now "has it", by hand only. Lost on the way out: a picture and justify are not in Save .pdf; line spacing is not in a Word file.

**Built, reviewed twice and taken out (kept in `agent/orders/2026-12-18-writer/taken-out/`):** table rows and columns; the contents list; find's Match case and Whole word. What the second reviews found is in `CHANGELOG.md`, 1.24.62, and `agent/QUEUE.md`. They are the next Writer work, before anything new.

**Left, and why:** fonts, sizes and colour (three heavy modules to edit: DOCX_WRITE, DOCX_READ, PDF_DOC); page breaks, headers, footers and page numbers (WRITER_PAGES, DOCX_PACKAGE, PDF_DOC); comments and suggestions (DOCX_WRITE, DOCX_PACKAGE); footnotes; .odt and .rtf; automatic history; own templates and mail merge; merge, split and shading of table cells (Save .pdf does not read colspan); paragraph spacing before and after (DOCX_WRITE writes no spacing). **The Writer door** (the AI reading and changing an open document, `agent/DOORS.md` order 1) is owed by every tool here. **Guide sections** for the new tools are owed too: added guide text moved the search's word rarity (1.24.62), so a section must first be able to stay out of that count. **The products' help pages were not read:** read them when a session can open them, and correct the last column.

**1.24.63 (2026-12-19):** the contents list is in, by a new plan (`agent/orders/2026-12-19-contents/PLAN.md`): the Contents button, WRITER_CONTENTS_READ and WRITER_CONTENTS. By hand only; owes the Writer door. Known and left: `agent/QUEUE.md`, "Done in 1.24.63". Table rows and columns and find's two boxes are still out.
