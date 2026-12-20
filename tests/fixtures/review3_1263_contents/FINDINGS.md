# Third review of Writer's Contents tool (WRITER_CONTENTS_READ + WRITER_CONTENTS, candidate c1.inner.html), 2026-12-19

Held to the rulings R1 to R14 of `agent/orders/2026-12-19-contents/PLAN.md` (only its section of rulings was read).
The earlier reviewers' case files were not repeated; only their case names were looked at, to aim elsewhere.

Files: `gen_cases.py` writes `cases.json`; `run.log` and `results.json` are the full run on the candidate; the
replay is `tests/browser/review3_contents_1263.py [source] [--only a,b] [--json out]` (default source
`src/lantern.inner.html`). It ends `ALL REVIEW3 CONTENTS 1263 CHECKS PASS` only when every must-hold case holds.

**243 cases: 209 written before the modules were read** (a ordinary documents, b ids, c lists with the class,
d the state Import leaves, e caret and selection, f what must never become markup, g sequences), **34 after**
(`"after": true`, the h cases, aimed at the code). Each case: the document opened (Word, Google Docs and
LibreOffice pastes among them), its setup done with real clicks and keys where it is typing, measured; the caret
put; Contents pressed with a real click; Undo (toolbar, or Ctrl+Z); pressed again; pressed a third time; saved
and opened again; the Word body parsed as XML; where asked, Save .html, Import, a press. Everything outside the
list is compared byte for byte with what was there (the listed headings' ids aside, which R4 rules on).

**Result on the candidate: 243 cases, 213 agree, 23 WRONG, 7 JUDGEMENT** (`run.log` was made before c40's hand
outline was mended and shows it as a JUDGEMENT; run alone after, it agrees). The replay fails (exit 1), honestly.

Test-side mistakes found and mended before counting (not findings): the old list's own links counted as links in
the text in an adoption; `#javascript:...` (a fragment) counted as a javascript: link; Writer's page gutters
(`.lp-gap`, on paper) counted as new elements; the stored copy compared where the document was never changed
(Writer adds a style to a picture on screen only); restored ids counted as made; the title left in when a list
was made beside old ones. Batch-1 cases edited after the run, and why: g06 (the caret at the end of a line that
holds a sub-list stands in its last sub-line, so the line is 3, not 2); b22, b23, c31 (their notes, written
before, already called the lost link a ruling's cost or a judgement; the class was left out by mistake); c40
(the hand outline was wrong: the H3 stands before Beta in the page).

## WRONG (must-hold)

1. **Undo after an adoption leaves the class on the old list** (18 cases: d01, d02, d03, d08, d11, d14 to d17,
   d20 to d22, d26, d27, d30, f15, h01, h26). In the state Import leaves, the press puts `class="lp-toc"` on the
   old list with `setAttribute` before the one `insertHTML`; Undo takes the lines back but not the class. The
   person's list is then marked as Lantern's, which nothing shows, but "Undo gives back exactly what was there"
   does not hold, and R2 says a list without the class is the person's. Nothing lost; nothing let in.
2. **The update keeps pieces of odd lines, and in two cases nests the whole list under an empty bullet for
   good** (5 cases). The update selects the list's contents and does one insertHTML; the browser does not
   replace what it selected cleanly:
   - g16 (real keys: Enter at the end of the last line), h33: an empty line at the end of a sub-list (R3: an
     empty line is nobody's and is replaced). In every report with an H1 title the last line is a sub-line, so
     this is the ordinary case. Result: `<ul class="lp-toc"><li><ul>...every line...</ul></li></ul>`: the whole
     contents one level in under an empty bullet; it says "brought up to date"; every later press keeps it so.
   - h25: a first line holding only a sub-list: the same.
   - c14: `<ul class="lp-toc"></ul>` (an empty list): the lines go in OUTSIDE the list, as bare `<li>` at the
     page's top level; each press adds another copy (the document grows on every press).
   - c37: a line whose link holds only spaces: it is left as an extra line after the new ones; the second press
     takes it out (pressing twice is not the same as once).
   None loses the person's words; each leaves a wrong list said to be up to date.

No case let anything from the document become markup or script: no new element, attribute or `on...`
handler, the `__r3pwn` canary never set, Save .html clean, the Word body parses in every case (ids `__proto__`,
`constructor`, `javascript:...`, quotes, angle brackets, `&`, control characters, heading words that look like
markup, crafted attributes on old lines). Ids held: kept, restored by occurrence (also with object-key words),
made past taken numbers, past `%33`-encoded links and past numbers beyond 2^53; Select All, a picture or table
cells selected, and a selection across blocks never lost a word.

## JUDGEMENT (for the lead)

- b22, b23: a heading's own id with `&` or a space is replaced (R4), so the person's working link to it lands
  nowhere afterwards, unsaid. The ruling's cost; a sentence saying so, or keeping an unfit id that a link uses,
  is the lead's to choose.
- c31, h14: an id on a line of the list, or inside a line's link, that a link in the text goes to, is lost at
  the update (inside the list; R3 calls the link's contents the module's).
- h07: a heading with `id=""` counts as "has an id" in find(), so an imported contents list is not taken and a
  second list is made. I read `id=""` as no id.
- h13: a drawing (SVG) inside a line's link is not counted as a picture (INSIDE lists img only): no refusal, and
  the old line with the drawing is left over after the new lines (the same browser behaviour as item 2). Import
  drops SVG, so only a stored document has one.
- b10: an id with a no-break space is replaced (`\s` holds it); I had read it as fit. Either is defensible.
- (said, not counted: h10, h11) a line indented with Indent more, or the list centred, is refused with "line N
  of the list has words of your own": right by R3 (a list in the list outside an LI, a paragraph in a line), but
  the person typed no words. Bold, highlight and strikethrough on the whole list are taken back by the update.

## Verdict

**Mend, then in.** Exactly:
1. Make the update one replacement of the list ELEMENT, not of its contents: build `list.cloneNode(false)` (its
   tag and attributes, plus `lp-toc` when adopting), append the new lines, select the list node itself
   (`range.selectNode(list)`) and insertHTML the `.innerHTML` of a detached wrapper holding it. The class then
   comes back with Undo (item 1), and nothing of the old lines can be left in (item 2).
2. After the insertHTML (insert and update alike), read back the list in the page: one list where it was, its
   lines exactly the ones built, nothing beside it. If not, put the built list in by DOM calls, save, and say
   " Undo cannot take it out here: delete it by hand if need be." (as the plan's direct branch does).
3. Then this replay (all 243) and the earlier reviewers' replays again, and a fourth reviewer for the mended
   update.
