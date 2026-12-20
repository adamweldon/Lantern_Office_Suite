# Writer's contents list, a third try by a new plan (2026-12-19): the sub-lead's plan

One order, **c1**, owning two new modules: **WRITER_CONTENTS_READ** (reads the page, sets heading ids) and
**WRITER_CONTENTS** (the button, the list, the tap). By hand only: the tool owes its door (the Writer door,
`agent/DOORS.md` order 1). No guide section. Model: opus.

Last night's order (w3, `agent/orders/2026-12-18-writer/plan.json`) was built, reviewed twice and taken out
(review 1: 16 of 110 cases wrong; review 2: 8 of 216). Three rounds on an order mean the plan was wrong. What it got
wrong was not one rule but three habits: it wrote HTML as strings with the document's values in them; it treated ids
as numbers; and it decided which list is the contents by what the list looked like, so a person's list could be taken
and a person's typing could turn the contents into "not the contents". The new plan removes each class of fault by
construction instead of patching cases:

1. **Nothing from the document is ever parsed as HTML.** The list is built with `createElement`, `textContent` and
   `setAttribute`; the one string handed to `insertHTML` is read back from those detached nodes (`.innerHTML`), so the
   browser's own serializer has escaped every `&`, `<`, `>` and quote. No string in either module holds a `<`; the
   acceptance test reads the source and fails if one does.
2. **Ids are strings.** A made id is `lp-h-` and the smallest free number counting from 1, free meaning no element has
   it and no link points at it; nothing is ever read back as a number.
3. **The list is the module's by its class, and by nothing else** except in the one state Import leaves. What a person
   types inside it is never lost: the press then changes nothing and says which line.

## What was read

CLAUDE.md (all); LANTERN_LEAD.md; tools/PLAYBOOK.md sections 2 and "When one lead is not enough"; agent/tiles/writer.md;
last night's PLAN.md and its w3 order; the 1.24.62 entry of CHANGELOG.md; the first bullet of "Done in 1.24.62" in
agent/QUEUE.md; the taken-out module; both reviewers' FINDINGS.md, cases, replays and run logs; the acceptance test and
the harness; in `src/lantern.inner.html`: WRITER (writerClean, writerText, toolApi, exportHtml, cleanHtml), WRITER_PARA
and WRITER_PICTURE (how they change the page: `api.exec` for what Undo must take back, direct setting for what it need
not), WRITER_SYMBOLS' header, WRITER_OUTLINE, WRITER_HISTORY (whole), DOCX_WRITE's link branch and `mark()`; the
foreman contracts of WRITER, WRITER_FORMAT, WRITER_HISTORY, WRITER_OUTLINE, WRITER_DOCX, WRITER_PAGES; the
`writer_tools` section of foreman.probe.js and the "Not in npm test" line of tests/run_all.js.

What the code says, which decides the Undo ruling:

- Writer's Undo is the browser's (`execCommand('undo')`, WRITER_FORMAT). Only a change made through `api.exec` is undone.
  WRITER_PICTURE and WRITER_SYMBOLS put everything in through `api.exec('insertHTML')`; WRITER_PARA sets line spacing
  on the nodes and says Undo does not take it back. WRITER_HISTORY exports nothing (its snapshot is private), so a
  module cannot take a snapshot before a change; Restore is by hand.
- So: what a person sees (the list and its title) goes in by `api.exec('insertHTML')`; what shows nothing (heading ids)
  is set on the nodes. Last night's placement code (`gap()` and the second half of `run()`) already did this, and on
  it review 1 held every one of its 93 must cases (Undo after an insert and after an update among them) and review 2
  every placement case: its behaviour is kept, its code rewritten to the rulings.
- `writerClean` (Paste and Import) drops every id and class and keeps `#` links. So a list with the class `lp-toc` was
  made by this module (a pasted copy of it has no class), and a page in which no heading has an id and every link of a
  list is dead is what Import leaves.
- Save .html writes the page as it is (classes and ids kept) and puts the document's title in as an H1 when the page
  does not start with it; DOCX_WRITE turns a `#` link into `w:hyperlink w:anchor` after `mark()` (only `A-Za-z0-9_`,
  40 characters: any id is safe there) and makes bookmarks only from `<a id>` or `<a name>`, never from a heading's id;
  PDF_DOC_LAYOUT writes links as words; `writerText` (Save .txt) writes a list's items as `- ` lines, a level in by
  four spaces (tried: `- Report`, `    - Background`, `        - Detail`).

## The rulings

**R1. THE list is the one with the class.** The lists with the class are every UL or OL in the page whose class has the
token `lp-toc` and that is not inside another such list, wherever it stands (top level, a quote, a cell). THE list is the
first of them. Only this module writes that class (Paste and Import drop classes), so it is the one mark that cannot be
the person's. The rest are left as they are, and said: " Another contents list further on was left as it is."

**R2. A list without the class is the person's,** however much it looks like a contents (links to headings, a
"Contents" line above it, an OL, the person's own class), and is never changed and never taken. One exception, the
state Import leaves: when no list has the class AND no H1-H3 in the page has an id, a UL or OL that is a direct child of
the page is the old contents when (a) it holds nothing of the person's (R3), (b) it has at least one link, (c) every
link is dead (no element has its fragment, as written or decoded), and (d) more than half of its links' words are the
words of a heading of the page. One such list: it is THE list (the class is put on at the update; its other attributes
kept). Two or more: none is changed, a new list is made, and it says " N lists here look like an old contents list,
so none was changed: delete the ones you do not want." Never by a title's words (last night's lead: "do not recognise a
list by its words"). (d) is "more than half", not "all": a heading renamed after Import and before the press must not
make a second list (review 1 `import-renamed-heading`, review 2 `s08`: both failed on the sub-lead's first stand-in,
which asked for all).

**R3. Words a person typed inside THE list are never lost.** A line is an LI holding, besides white space and BR, at
most one link to `#...` (before any nested list, holding no picture, table, list, paragraph or heading) and then at
most one nested UL or OL of lines. Anything else is the person's: words before or after a link, a second link, an item
of plain words, a picture, a heading, a paragraph, a table, anything in the UL outside an LI. If THE list holds any, the
press changes nothing at all (ids neither) and says: "Contents not brought up to date: line N of the list has words of
your own. Move them out of the list, or delete the list, then tap Contents again." N is the line (LI, every level, in
document order) where it first stands; outside any LI, the next line's number. An empty LI (white space or BR only) is
nobody's: it is replaced. **The words inside a line's link are the module's**: an update writes the heading's words over
them, as Word's Update does. A person's edit there cannot be told from a heading renamed since, so it is not kept (and
not said); this is the one place a person's typing is replaced, and it is in this plan for the lead to see.

**R4. Ids.** `fit(id)`: not empty; no white space; none of `" ' < > & % #` or backslash; no control character; not
beginning `wr-` (Writer's own). Letters of every script, digits first, hyphens, dots and colons are fit.
- *Kept*: a heading's own id when fit, when no element of the whole document other than the listed headings has it, and
  when no earlier listed heading kept it (the first in document order).
- *Restored*: a heading without a kept id takes the fragment of THE list's k-th line whose words are its words, when it
  is the k-th listed heading with those words, the fragment is fit, no element of the document has it, and no heading
  took it in this press. Counting by occurrence lets two headings of one name each get their own back (review 2 `z50`,
  `i21`).
- *Made*: `lp-h-` + n, the smallest n from 1 with no element of the document having it, no link in the page pointing at
  it (fragment as written and decoded) and no heading taking it in this press. Strings only.
- Set on the headings directly, and only where it changes.

**R5. Headings**: every H1, H2, H3 in the page with words (in cells, items, quotes and a person's lists too), except
those inside THE list. H4 to H6 are not listed. A heading of only a picture has no words and is left out.

**R6. Words**: `textContent`, each run of white space (with the no-break space) one space, trimmed. A picture's
description is not read.

**R7. Nesting**: a heading's parent is the nearest earlier listed heading of a higher level (the stack rule both reviews
held). Nested lists are plain UL.

**R8. How the list is made and put in.** Built by DOM calls only: `P.lp-toc-title > B "Contents"`, `UL.lp-toc > LI > A[href="#id"]`
(+ UL). What reaches `insertHTML` is the `.innerHTML` of a detached element the module built. Neither module has a
string literal holding `<`, sets `innerHTML` or `outerHTML`, or uses `insertAdjacentHTML`, `DOMParser`,
`createContextualFragment`, `document.write` or `Lantern.esc`. Insert: at the place, and in the steps, last night's
module used (one Undo step; after the last block or before a list, quote or div, `insertParagraph` then `insertHTML`, two
steps, said " Undo takes it out in two presses (this browser makes it two steps here)."; where the browser gives no
place, the nodes put in directly and saved, said " Undo cannot take it out here: delete it by hand if need be.").
Update: the list's contents selected and replaced by one `insertHTML` of the new items: one Undo step, the list element
itself (its tag and attributes) kept.

**R9. The title paragraph** goes in with the list, once. After that it is the person's: never changed, put back, or used
to find the list.

**R10. Undo and ids**: Undo takes the list (or the update) back; ids given to headings stay. They show nothing.

**R11. No headings**: says "No headings yet: make a line a heading with H1 or H2, then tap Contents again." and changes
nothing (an old list stays, dead links and all).

**R12. Status sentences, exactly**: "Contents added: C" and "Contents brought up to date: C", C being "1 heading." or
"N headings."; the additions of R1, R2 and R8; the refusal of R3; R11. The status box is removed by the reference the
module kept, never by looking up its id (review 1: a heading with that id was deleted).

**R13. Where the list goes when the document goes out** (each held by the acceptance test; the tooltip is last night's
title and claims nothing about formats, so there is nothing in it to test):

| Lantern's save, reopen, History | Save .html | Save .txt | Save .docx | Save .pdf | Import of Lantern's own .html |
|---|---|---|---|---|---|
| everything, with the class and the ids | the list, the ids, the links jump in a browser | `- ` lines, a level in by four spaces | the words as links (`w:anchor`); **they do not jump in Word**: no bookmarks on headings (DOCX_WRITE, owed) | plain lines | the list and its `#` links, no class or ids; the next press takes it back (R2) and gives the ids back from its lines (R4) |

**R14. The tap**: a click on a link inside a list with the class, whose fragment is the id of an element in the page:
the default stopped (else the hash changes and Lantern's router leaves Writer), the heading scrolled to 130 px under the
top, the caret at its start. Every other link is left alone.

**R15. Two modules, one order.** The reading half and the tool half together came to about 10,500 characters on the
sub-lead's stand-in without their headers, past the 10,000 of one module. WRITER_CONTENTS_READ (after WRITER_OUTLINE;
Depends CORE) sets `Lantern.writerContentsRead = {words, heads, find, mine, ids}` and nothing else; WRITER_CONTENTS
(after it; Depends CORE, WRITER, WRITER_CONTENTS_READ) does nothing at all without it. Both stubs are empty with
`exports: []` (the object is used by WRITER_CONTENTS alone, and a stub that defines anything moves the probe). One
worker writes both, so nobody else depends on the object this wave.

## Each finding, its ruling, and how the design answers it

### Review 1 (`tests/fixtures/review_1262_writer/FINDINGS.md`): WRONG

| # | Finding | Ruling | How it is answered |
|---|---|---|---|
| 1 | Nesting by absolute level (A[B[C]] for H1, H3, H3) | R7 | The stack rule; held on last night's mended module by both replays (`jump-*`, `n01`-`n15`). |
| 2 | A heading keeps an id another element has earlier in the page | R4 kept | Kept only when no other element of the whole document has it. |
| 3 | A heading with the id `wr-contents-say` deleted | R4, R12 | `wr-` is never fit; the status box is removed by reference. |
| 4 | A document starting with a list or quote, caret in it: the person's items lost | R2, R8 | A classless list is never taken; placement as last night's mended module (held). |
| 5 | After Import, headings that had ids of their own: a second list | R2, R4 | Taken back in the Import state by its dead links; ids given back from its lines. |
| 6 | After Import, a person's list with `#lp-h-N` links above the contents overwritten | R2, R3 | "Key: see Detail first" has words outside its link: the person's, never taken. |
| 7 | After Import, a link in the text goes to another heading | R4 | Ids restored from the old list's lines; a made id never takes a fragment a link points at. |
| 8 | One Undo after the first press leaves an empty paragraph | R8 | Last night's mended placement (held by `undo-insert`, `undo-insert-heading-caret`); the two-step places are said. |

### Review 1: JUDGEMENT, and the ruling

- `ids-numeric` (`id="1"` renamed): kept (R4). `ids-used-by-p-after` (id still doubled): the heading takes another
  (R4). `bodylink-import-add-top`, `reuse-removed-id`: R4 (restored; a link's fragment is never given). `person-contents-list`:
  left alone (R2). `pic-only-heading`, `none-empty-headings`, `nbsp-spaces`, `heading-br-inside`: R5 and R6.
- **Still printed as JUDG on a right candidate (the rulings go the other way):** `two-old-lists` (R1: the second list
  is left and said, not brought up to date) and `old-list-no-title` (R9: a title the person took out is not put back).

### Review 2 (`tests/fixtures/review2_1262_contents/FINDINGS.md`): WRONG

| # | Finding | Ruling | How it is answered |
|---|---|---|---|
| 1 | Ids from an old list's hrefs not checked: a crafted href put `onmouseover` into the list (z16); `wr-` ids given (z18, z18b) | R4, R8 | A restored fragment must be fit (no quote, space, `<`, `wr-`...); and whatever an attribute holds, it is set by `setAttribute` and written out by the browser's serializer, so no value can become an attribute. |
| 2 | `lp-h` numbers past 2^53 give one id to several headings (z19, z19b) | R4 made | The smallest free n from 1, compared as strings; nothing parsed. |
| 3 | A heading's own id with letters beyond a to z dropped (i06; i04, i05, i17 judgement) | R4 fit | `café`, Cyrillic, `1`, `lp-h-7` kept. A space, a quote or a `#` is not fit and is replaced (i04, i05, i17 stay judgement lines: ruled replaced). |
| 4 | A letter typed into a line makes a second list (s31; s13, s14, s15, s21 judgement) | R1, R3 | The class is the mark, whatever is typed; typed words make the press change nothing and say the line; an emptied list is filled. |
| 5 | After Import, a one-line contents whose title was changed is not found (z38) | R2 | Found by its dead link and the heading's words, never by its title. |

### Review 2: JUDGEMENT, and the ruling

- **The eleven adoptions of a person's list** (r04, r08, r10, r17, r18, r22, r27, r31, r32 judgement; z24, z51 WRONG):
  the reviewer's replay counted the person's marked list as the contents and expected it taken. Ruled the other way
  (R2): before Import a classless list is the person's. Their expectation is replaced in the replay (below), now must hold.
- r25 (a list of `#wr-` links left as it was), z36 (`Contents:`), z39b (a line between title and list after Import),
  z28, z30b (a listed heading made H4 or a quote): agree with R1 and R2 now.
- **Still printed as JUDGEMENT on a right candidate (the rulings go the other way):**
  i04, i05, i17 (R4: such ids are replaced); i12, t04 (after Import and before a press the links land nowhere: nothing
  runs until the press); s01, s25 (R10: ids stay after Undo); s16 (R11: the old list is left); s22, r23 (R1: only lists
  with the class are counted as other contents, a person's copy is not mentioned); z20, z20b (R4: an id nothing has
  and nothing links to is free again); z33 (Enter at a heading's start: the new empty heading keeps the id, as the
  browser made it, so the person's link goes to it; R4 does not move an id off an element it does not list); z34 (R9:
  an orphaned title is the person's); z57 (R5: a picture's description is not a heading's words).

## The checks (written before any worker; none edits cases.json or contents.json)

- **`tests/browser/writer_contents.py`**, the acceptance test, 57 checks: last night's 27 (unchanged but for the cut-out
  checks, which now cut both modules, and "the page with WRITER_CONTENTS_READ cut out has no Contents button") and
  30 new (the READ cut-out check, six that read the source (both modules there and in order, each under 10,000 characters, ASCII only,
  no string holding `<`, nothing parsed from a string, no `parseInt`/`parseFloat`/`Number(`), and the rest in
  Chromium: "1 heading."; one Undo after the first press; heading words that look like markup; the Import state with
  crafted, `wr-`, `< >` and spaced hrefs; `lp-h` numbers past 2^53; own ids kept and replaced; ids another element has
  (before and after, and a `name=` that is not one); made ids avoiding links' fragments; words typed after a link
  (line 1) and an item of plain words (line 5) refused, then updated once taken out; an emptied list filled; a person's
  list left; a one-line list retitled and found after Import; a heading renamed after Import; a list mostly not
  headings left; two candidates after Import; ids restored after Import and a text link landing; Save .txt.
- **`tests/browser/review_contents_1262.py`**: its `contents.json` replayed as the reviewer wrote it, except two cases
  whose checks are replaced in the replay file by a `RULINGS` table, each entry naming its ruling:
  `toc-class-lost-lp-links` (R2: the person's list and its Contents line kept as they are, the contents made at the
  caret, the reviewer's outline, links and ids) and `single-heading` (R12: "1 heading.").
- **`tests/browser/review2_contents_1262.py`**: its `cases.json` replayed as written, except the eleven adoptions
  above (R2), whose steps record the marked list right after it is marked and whose one check is: the marked list
  exactly as it was, two lists counted, two at the top level, the rest of the document as it was, and the reviewer's
  own outline and links for the new list. Now must hold.

How each ran (Chromium, Playwright; times on this two-processor machine with another job at work):

| Page | writer_contents.py | review_contents_1262.py | review2_contents_1262.py |
|---|---|---|---|
| untouched 1.24.62 (`src/lantern.inner.html`) | 54 WRITER CONTENTS FAILURES (3 passed: the PDF, an Undo with nothing to undo, no page error) | 88 must-hold cases differ, 16 judgement (6 agree) | 203 WRONG, 7 JUDGEMENT (6 agree) |
| last night's taken-out module, merged after WRITER_OUTLINE | 22 failures (35 passed): the six source checks, the second module, 1 heading, crafted hrefs, 2^53, own ids, typed words, a person's list, the retitled list, two and mostly-not-headings lists after Import | 1 must-hold differs (`toc-class-lost-lp-links`, by R2), 4 judgement | 18 WRONG: review 2's own eight, and ten of the eleven adoptions R2 now forbids (it did not take r27's) |
| the sub-lead's stand-in of the two modules (scratch, given to nobody) | ALL WRITER CONTENTS CHECKS PASS (57), about 4 minutes | ALL ... PASS: 108 agree, 0 must, 2 judgement (`two-old-lists`, `old-list-no-title`), about 4 minutes | ALL ... PASS: 201 agree, 0 WRONG, 15 JUDGEMENT (exactly the list above), about 4 minutes |

The stand-in exists only to show the checks can all be met at once; it is not the module, and it was given to nobody.
Its first draft asked R2's (d) of every link, and failed `import-renamed-heading` and `s08`: that is why (d) is "more
than half". The probe section (`probe_lines.txt`) was tried the same way, twice on each page.

## How the worker runs the checks on its candidate

From the repository root, with the candidate's inner source anywhere (a scratch path): `python3
tests/browser/writer_contents.py <path>`, then the two replays with the same `<path>`. Each serves the named file from a
folder of its own; with no argument they take `src/lantern.inner.html`, which is how `npm test` runs them once the
modules are in. The foreman's `check --out` writes a bundle; `node tools/bundle.js decode <bundle> <path>` gives the
inner source. The repository's suites only in a scratch copy (the order's notes say how).

## Left out, and why

- **Page numbers**: Writer's page is not paginated in the document (WRITER_PAGES' gaps are visual).
- **Lines that jump in Word**: bookmarks on headings need a line in DOCX_WRITE's heading branch, a heavy module of
  its own order (as last night's plan said).
- **Keeping a person's edits inside a line's words** (R3): cannot be told from a renamed heading.
- **Choosing levels (H1 to H4...)**, a second list kept up to date, numbered lines, dotted leaders: not asked, and each
  is a rule for a reviewer.
- **A guide section**: it moves the AI's search (1.24.62); the acceptance test holds the Writer guide as with both
  modules cut out.
- **The door**: the Writer door is not built (`agent/DOORS.md` order 1); the tool says in its header that it owes it.
- **Moving an id off an element the module does not list** (z33): it would change a node the person made.

## For the lead

- `probe_lines.txt` (the `writer_tools` section, with contents in and recorded always) and `run_all_lines.txt` (three
  lines and the edit of the "Not in npm test" line) are what you add when the modules land, with
  `node tests/foreman_probe.js --keep`.
- Two rulings a person might disagree with, for Adam if you think so: R3's refusal (a press that changes nothing until
  the person moves their words out, where Word would overwrite them silently), and R2's "a list without the class is
  the person's" (a pasted copy of the contents, or a list the person wrote themselves of links to headings, is never
  brought up to date).
