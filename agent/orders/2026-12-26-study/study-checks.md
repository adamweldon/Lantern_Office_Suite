# The checks for u1, u2 and u3 (to be written before work starts)

Every name, id and sentence is in `study-orders.json`. **No check here has been written or run by the sub-lead.** The
facts marked (seen) were read by running 1.24.67 in Node.

**Pattern to copy:** `tests/delete_undo_1265.js` for the Node suites: `boot(source, prefill, quota)` (jsdom with a real
storage quota), `go(p, app)`, `disk(p, key)`; one optional argument, the candidate. A module cut out: `load(list)` in
`tests/health.js`. Browser: `tests/browser/restore_undo_1265.py [file] [order]`. A row that is right today and must
stay so is named `hold:`. Each suite is run once on the untouched page to see its other rows fail.

## u1: `tests/lesson_notes_1268.js`

Sources
1. Over all 311 lessons the kinds count listed 42, text 1, none 268 (seen); every `health_` lesson is listed; the one
   `text` is `farm_manure`. If a later version adds sources, these counts change by a decision.
2. `source("health_ors").text` is that lesson's `sources` field, equal character for character; the same for all 42.
3. `source("farm_manure").text` is "Source: United States federal regulations, 7 CFR 205.203(c); USDA (AMS), Soil
   Building - Manures and Composts." (seen)
4. Traps, by lessons the test adds: "Near its source: a spring" (small s) none; "Sources of light are many" none; two
   paragraphs each with "Source: ..." joined by a line break; `sources` of blanks only is none; "Source: X" in a list
   item gives that item alone; an unknown key none.
5. For every lesson of kind none the panel holds "No source is listed for this lesson." and the letters "hecked against"
   only in "it was checked against."; no panel holds "verified", "Checked" or "reviewed" unless the lesson's own words do.

The button and the panel
6. `health_cpr`: the head reads Print, Notes, Close; pressed, `.ln-panel` is the body's first child, `data-kind` is
   listed; the rest of the body is the same HTML as before; pressed again it is hidden, a third time shown, once only.
7. In `mind_evidence` the link to itself is not there, the other is; a tap on the other opens that lesson.

Saving
8. Type "Goats: 2" (input event), then Close with no wait: the disk's `study.lessons` holds one row with key, title,
   note, day = `Lantern.today()`. The same by Escape and by a tap beside the lesson. No `confirm` was asked.
9. Opened again, the three fields hold what was typed, with line breaks, quotes, `<b>`, an emoji and 5,000 characters.
10. A note typed and then emptied leaves no row; with "Keep this lesson in my list" pressed first, the row stays.
11. Prefilled as 1.25.0 wrote it: `[{key:"farm_soil",day:"2026-12-19",note:"n",question:"q",answer:"a"},
    {key:"ratio_intro",day:"2026-12-19",note:"",question:"",answer:""}]`: both are listed, the second with kept true.
12. Prefilled with a row of an unknown key, a `null`, and a row with a field `extra`: after a put on another lesson all
    three are on the disk unchanged, `extra` too; the unknown key is in `list()` with here false.
13. Prefilled `{broken` as raw text, and `{"a":1}`: `readable()` false, put gives "unreadable", the raw text on the disk
    is the same byte for byte, the panel says it.
14. Another window: with the panel open the test writes another lesson's row straight to localStorage, then types: both
    rows are on the disk. It writes this lesson's row, then focusin: the field shows the other's text.
15. Quota filled: put gives "memory", the line says "Not saved on this device: ..."; room is made by removing another
    key through the store: the line says "Saved." and the disk has the note. With storage blocked: "memory".
16. Backup: `backupRestore.label("study.lessons")` is "Lesson notes and practice questions"; a backup with 1 row over 2
    here reads "Lesson notes and practice questions: replaces the 2 here with the 1 in the backup.", not ticked (the
    counts and the tick seen, with the raw key for a name); a whole export, erase and restore gives the group back
    byte for byte.
17. Dropped (LESSON_NOTES cut out): no Notes button, no page error; RESTORE_CORE cut out: notes still saved.

## u2: `tests/lesson_saved_1268.js` (prefilled rows as in 11, or a stand-in for `lessonNotes`)

1. `hold:` with `Lantern.cardLibraryTools` emptied, Flashcards' `main` has the children it has today.
2. The hook: a function given is called with a div of `main` that stands after the first `main > .list` and before the
   ready-made decks; one that throws does no harm to the next or to the page. The first `main > .list` is still the decks.
3. "Nothing due": a card due in 10 minutes gives "due today at" (the test sets the clock at 12:00); in 5 days "due on"
   and that date; no cards, "No cards yet. Go back and add some."; "Come back tomorrow" is nowhere.
4. No rows: "Saved lessons (0)", closed, with the sentence that says how to begin.
5. 25 rows: 20 shown, "Show more" shows 25; "goat" typed finds a row by title, one by note, one by answer.
6. A note `<img src=x onerror=...>` is shown as those letters and no `img` is made.
7. The deck: pairs (q,a), (q,a) again, (q2,""), (" q3 ","a3") give 2 cards, "q3" trimmed, title "Lesson practice " and
   today, opened; then the note is changed and removed, and the deck on the disk is the same.
8. Remove: refused, nothing goes; accepted, that row goes and no other, and the decks are untouched.
9. A row whose lesson is not here: its title, "(not in this copy of Lantern)", its note, Remove, and no open button.
10. A lesson opened from the list, a note typed in it, closed: the list shows the new note; the words in the find box
    and the open details are as they were.
11. Search tile: "saved lessons" finds one entry, and it opens Flashcards with the details open; a word that is only in
    a note finds nothing.
12. Without `lessonPack` no `.ln-pack`; with a stand-in, it is called with the keys shown, those not here left out.
13. After a deck is deleted "Undo delete" still stands before the list and works.

## u3: `tests/lesson_pack_1268.js`

1. `html` of all 311 keys, parsed: 311 sections, in order; for each, the `textContent` of its lesson part equals the
   `textContent` of the lesson's html; the counts of `table`, `li`, `sup`, `sub`, `svg` and `br` are the lessons' own.
   (Seen, over all lessons: 26 svg, 501 li, 7 br, no table, no sup, no link, no script, no picture file.)
2. No `data-lesson`, `<script`, `http` or `src=` in it beyond what a lesson's own text holds.
3. Sources: 42 `p.source` equal to the lessons' own; 268 "No source is listed for this lesson."; `farm_manure` none
   added. With the stub or no `lessonNotes`: a lesson with a `sources` field still shows it whole.
4. The title "Right triangles (a&sup2; + ...)" reads with the raised 2 and "Chickens & eggs" with one "&".
5. Unknown keys, a key twice, `[]`: left out, once, "" and `save` false with no file.
6. Prefilled notes "MYSECRET": nowhere in it.
7. `save(["farm_soil"])`: `Lantern.download` is called once: "Lantern-lessons-<today>.html", `text/html;charset=utf-8`.

## Browser: `tests/browser/lesson_notes_1268.py [file] [u1|u2]` (Chromium; one at a time, the machine has 7 GB)

- u1: a note typed with keys, Close, the page loaded again: it is there. At 360 x 640, in `health_recovery`, Print,
  Notes and Close are inside the window and the page does not scroll sideways. With `emulate_media(media="print")` and
  the lesson marked for print, `.ln-panel` is not displayed. No page error.
- u2: a deck made from two notes and studied by hand; the page file saved by a real click opens by itself (file://) in a
  new page with no request to any site.

## The probe (`foreman.probe.js`)

One new key, **`lesson_notes`**, the only one expected to move. Facts: `tool` (the head's button names in `farm_soil`),
`sources` ("42/1/268"), `kept` (put, then what the disk holds: "saved goats"), `hook` (the div stands after the list),
`list` (the summary's words with one row), `deck` (cards made), `pack` (sections and `p.source` for `health_ors`,
`farm_manure`, `farm_soil`). `study.lessons`, `cards.decks` and the hash are borrowed and put back, as `restore_undo`
does. `notBuilt('lesson_notes')` while the modules are stubs: ask it of what a stub cannot do (Notes in
`Lantern.lessonTools`), because `Lantern.lessonNotes` is there from the stub on. The kept record takes this one key more.

## Existing tests that must change, by the lead, and be said

- `tests/health.js`: "every topic opens its lesson, with Print and Close": "Print|Close" becomes "Print|Notes|Close";
  and the row "without LESSON_PRINT a lesson has Close only": LESSON_NOTES is added to that load's list of cut modules.
- `tests/browser/health_e2e.py` (82), `farming_e2e.py` (52), `food_e2e.py` (113), `repair_e2e.py` (50): `["Print",
  "Close"]` becomes `["Print", "Notes", "Close"]`.
- `tests/run_all.js`: three new lines, and one for the browser file.
- Found by searching `tests/`; a whole `npm test` may show another.

## What must NOT move

- The search index: `Lantern.suite.entries()` is 637 (seen), the same `kind/id` in the same order, the same scores:
  `review_energy_1261.js`, `energy_bill_card.js`, `supply_days_grammar.js`, `dozen_grammar.js`, `lesson_search.js` pass
  with **no change to them or to `voice_entries_1267.js`**. If one moves, an order broke its rule: it goes back.
- The tile list (`suite` in the probe: the apps, their order, the number of tiles). No tile is added.
- The split replays (`tests/fixtures/split_assist_chat`) and every chat replay: no module of Chat's is touched.
- The 311 lessons' html, titles, `about` and `sources`: byte for byte. `health_sources.js` passes unchanged.
- The probe's `restore_undo` and `restoreJoin` (both borrow Flashcards), `voice`, and every other key.
- `delete_undo_1265.js`, `ai_make_docs.js`, the restore reviews: unchanged.

## For the reviewer (did not write it; its inputs stay in `tests/fixtures/`)

- u1: is anything typed ever lost, or another row? Two windows on one lesson; the same lesson opened over itself; a
  composed letter (IME); storage full, then room; Undo of a deck while a note waits; Erase with a panel open.
- u1: is any sentence about a source untrue of any of the 311? Read the 268 for one that does name its source.
- u3: ten Health lessons side by side with Lantern: every number, unit and step the same.
- Known and accepted: two windows typing on ONE lesson, the last one typed in wins for that lesson only.
