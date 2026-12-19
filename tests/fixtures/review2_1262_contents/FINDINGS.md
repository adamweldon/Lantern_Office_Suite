# Second review of Writer's Contents tool (WRITER_CONTENTS, candidate /tmp/review/inner2.html), 2026-12-19

Cases of my own (the first reviewer's files not read). Batch 1 (160 cases: p, n, r, h, i, s, g, t, x) was written
before any run and before the module was read; batch 2 (56 "z-" cases) after, aimed at its code.
Files: `gen_cases.py` + `gen_batch2.py` (write `cases.json`), `cases.json`, `results.json` and `run.log` (the
full run), replay `tests/browser/review2_contents_1262.py [source] [--only a,b] [--json out]`.

Result on the candidate: 216 cases, 184 agree, 8 WRONG, 24 JUDGEMENT. The replay fails (exit 1) honestly.

Test-side mistakes found in the first run and mended before counting (not findings): counting nested lists as
second lists; Save .html puts the document's name as an H1 ("Check") that Import brings back as a heading; a
caret index that counted the title paragraph; a text search that landed in the list's copy of a heading.
Two cases (z28, z30b: a listed heading turned into an H4 or a paragraph KEEPING its id gives a second list) were
written WRONG and reclassed JUDGEMENT after the run, because Writer's own H1/H2/Normal/Quote (formatBlock)
drop the id, so no route of Writer's makes that document.

## WRONG

1. **Ids given from the old list's link pairs are not checked** (setIds: `pair[w]` is any href of an adopted
   list; items() writes the id into `href="#..."` unescaped). 3 cases.
   - z16: an imported list `<a href='#b" onmouseover="...'>Beta</a>`: the new list holds
     `<a href="#b" onmouseover="window.__r2pwn=1">`, Save .html exports the handler, the link is broken.
     Corrupts the document (an event attribute written into it; a link to nowhere).
   - z18, z18b: hrefs `#wr-...` give headings wr- ids (z18b: the status line's own id, so two elements
     share it). Misbehaves; the stated rule says wr- ids are never kept.
2. **lp-h numbers beyond 2^53 make one id for several headings** (`max++` on a float). 2 cases: z19
   (`lp-h-99999999999999999999` on a paragraph: B and C both `lp-h-100000000000000000000`), z19b. Links go
   to the wrong heading. Contrived document; misplaces, loses nothing.
3. **A heading's own id is dropped unless it is `[\w-]+`.** i06: `id="café"` replaced, the person's link
   `#café` lands nowhere. Same cause, classed JUDGEMENT beforehand: i04 (space), i05 (quote), i17 (#).
   The stated rule ("keeps its own id only when nothing else has it") says kept. Misplaces a person's link.
4. **A letter typed into a line of the list makes a second list.** s31: caret at the end of a line, "X"
   typed (it lands after the link), pressed: the old list is no longer THE list and a new one is made; two
   contents lists, the old one stale. Same cause, JUDGEMENT beforehand: s14 (a word after a line), s15 (a
   plain line added), s21 (a heading put in a line), s13 (list emptied). Follows the recognition rule but
   breaks "never makes a second"; the lead should choose. Nothing lost.
5. **After Import, a one-line contents whose title was changed is not found.** z38: one heading, title
   retitled "Table of contents", Save .html, Import, pressed: a second list. Nothing lost.

## JUDGEMENT (for the lead)

- Adoption the rule allows that a person may resent (agree with the rule, noted): r04 two dead links; r08 a
  "See also" list; r18 links in the person's own words, rewritten to the headings' words; r22, r31, r32.
- r25: a person's list of links to `#wr-...` ids is adopted or not depending on whether the status line is
  showing (getElementById sees the screen).
- r27: links wrapped in paragraphs inside items are not taken for the list: a second list.
- s01, s25: Undo takes the list out but the ids given to the headings stay (invisible; text unchanged).
- s16: every heading removed: says "No headings yet" and leaves the old list with dead links.
- z20, z20b: the largest lp-h number, once nothing links it, is given to the next new heading.
- z24, z51: an adopted list's own class is replaced by lp-toc (start and type kept).
- z33: Enter at a heading's start: the person's link goes to the new empty heading above.
- z34: list deleted, title left: the next press adds a second "Contents" line.
- z50, i12 (before a press), t04: after Import the links land nowhere until Contents is pressed; with two
  headings of one name, the second's link is lost.
- z57, h07: a heading that is only a picture is not listed; a picture's description is left out of a line.

## Timings (2 slow cores, other reviewers at work)

2,000 headings: first press 0.24 s, update 1.97 s; after Import (ids from pairs) 1.28 s.

## Held

Placement in every caret place tried (lists, nested lists, quotes, cells, pre, div, links, pictures, page
gaps, no caret, selections across blocks: nothing of the person's changed), all 15 nestings, every near-list
of the person's that the rule leaves alone, headings with markup, entities, right-to-left words, 500
characters, links inside; person's links through updates, save/reopen, export/import; taps scrolled, on a
phone, after reopen and import; the Word body and PDF after all of it.
