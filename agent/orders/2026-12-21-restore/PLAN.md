# Restore with rollback and retry, and Undo of a deleted document (for 1.24.65)

Sub-lead's plan, 2026-12-21. Source: 1.24.64. Idea: 1.25.0's orders `preserve` and part of `office`
(`agent/drafts/lantern-1.25.0/`: data, nothing copied). Two orders, one wave, no shared module.

| order | title | owns |
|---|---|---|
| r1 | A refused save tried again, and Undo for a deleted document | STORAGE (existing, 4,684 characters), DELETE_UNDO (new, about 3,000) |
| r2 | A restore reviewed first, and whole or not at all | RESTORE_CORE (new, about 6,500), BACKUP (existing, 3,879; about 7,000 after) |

Each order's goal, with every name, id and sentence, is in `plan.json`; it is not repeated here.

## The faults, each shown on the present page

Shown by the four checks (Node with a real storage quota; Chromium with its own limit and the page loaded again).

1. **A restore says "Backup restored" when part of it was refused.** The groups that fitted replaced what was here;
   the one that did not was kept in memory and gone at the reload that follows. In Chromium: a ledger and a deck
   replaced, the letter never saved, "Backup restored" said.
2. **A restore into a browser that keeps nothing** says restored; the reload empties it.
3. **A restore over present work** asks one question that does not say documents made since the backup go: a
   backup of 2 letters over 3 loses the third and an edit.
4. **A damaged or empty group replaces good work.** `null` over Writer's documents, a deck with no slides. Lantern's
   own export writes that `null` for a group it cannot read, without a word.
5. **A restore with work not saved yet** reloads, and that work is lost.
6. **A backup's program code** (Forge changes marked active) runs at the reload, unsaid; a backup's AI server address
   is taken up, unsaid.
7. **A refused save is forgotten.** Writer's change refused for want of room; a deck deleted in Slides; there is
   room, `store.ok()` is true, and the Writer change is still only in memory: closed, it is lost.
8. **A deleted document is gone at once**, in Writer, Sheets, Slides, Invoice and Flashcards.

## Rulings on 1.25.0's changes for these two

IN (12), as what must be true:
1. Lantern knows which groups' newest value is only in memory (`pending`): fault 7.
2. They can be tried again (`retry`), and are tried by themselves when room is made (ours; 1.25.0 had the button only).
3. The bar goes when nothing is unsaved: it said "Not saved" of what was saved.
4. All or nothing: written smallest change first, read back, put back in reverse order on a refusal: fault 1.
5. If putting back fails, the copy from before stays readable and exportable, and it is said.
6. No restore while something is unsaved, or where nothing is kept: faults 2, 5.
7. A review by group before anything changes; what would replace something here is not ticked: fault 3.
8. Refused if a group changed since the review (another tab).
9. Damaged document groups are left out: fault 4. Narrower than 1.25.0: that group only, not the whole file, and also
   decks without slides, invoices without lines.
10. The export names what it cannot read instead of writing `null`. 1.25.0 refused the whole export: one bad group
    then stops a person saving all the others.
11. Undo of a deletion from the document list, never over another copy: fault 8. Ours: several in turn, and Invoice and
    Flashcards too.
12. Forge code and server addresses said, and not ticked: fault 6.

OUT (14):
1. New words for the "Not saved" bar and Writer's footer: this is what failed the two storage-full suites.
2. `ok(key)` and `ok()` false in blocked storage: tiles ask right after their own save and are right today.
3. `remove()` returning success: no failure of `removeItem` could be shown.
4. Secret-looking and server keys left out of every backup by name: "exactly as it was" would no longer be true, and
   no key by those names is in Lantern's store (the join code is not in it).
5. Stripping a BOM: the browser's file reader does it already.
6. Restore keyed by raw group names on the screen: a person does not know `writer.docs`.
7. New words for Backup's headings and buttons: the guide and nine languages speak of the present ones.
8. Erase that checks itself: no failure shown. (Open, not of this job: "All data erased" does not cover music, photos
   and video kept in IndexedDB.)
9. The guide sections (GUIDE_BIZ, OFFICE_LIBRARY's): a changed guide word moves the lesson search; tried on a
   stand-in, `review_energy_1261.js` fails 196 rows. The Backup guide stays true, only shorter than the screen.
10. The library view as one new module for three tiles, with WRITER (27,000), SHEET and SLIDES edited: `store.onDelete`
    does it with none of them touched.
11. Search, sort and Copy in the document lists: useful, but neither restore nor undo; a job of its own.
12. Refusing a delete when another tab changed the document: Undo gives back the newest copy, so nothing is lost.
13. SLIDES_PPTX's picture handling (in `preserve`): no part of restore.
14. Writer, Sheets and Slides flushing and late-picture changes (in `office`): not undo; each needs a fault shown.

ASK (4), left as today:
1. Should a restore be able to **join** documents (keep all here, add those only in the backup) instead of replacing a
   whole group? Tonight: replace or leave, and it says how many would go.
2. Should Forge code from a backup come in switched **off** ("staged"), as 1.25.0 does? Tonight: ticked by hand, it
   comes in as it was.
3. Should the browser ask "Leave this page?" while something is not saved? Tonight: the bar only.
4. The delete question still ends "This cannot be undone." and is now over-cautious. New words are wanted in every
   language, or the sentence dropped in the document lists.

## The contracts between the two orders

`Lantern.store.pending() -> [key]`, `retry() -> [key]`, `onDelete(fn)` are r1's. r2 feature-detects the first two;
its check puts a stand-in for them. r1 uses nothing of r2's.

## The checks

| command | order | on 1.24.64 | on a scratch stand-in |
|---|---|---|---|
| `node tests/storage_retry_1265.js [file]` | r1 | 14 fail, 8 pass | 22 pass |
| `node tests/delete_undo_1265.js [file]` | r1 | 25 fail, 19 pass | 44 pass |
| `node tests/restore_core_1265.js [file]` | r2 | 24 fail, 11 pass | 43 pass |
| `python3 tests/browser/restore_undo_1265.py [file] [r1\|r2]` | both | 9 fail, 6 pass | 15 pass (r1 8, r2 7) |

The restore check has fewer rows on 1.24.64 because the rows that call `Lantern.backupRestore` need it to be there.
The stand-in was the sub-lead's, kept in scratch only, to show that the checks can be met; it is not the answer and no
worker should be given it. With it, `storage_full`, `writer_audit`, `lesson_search`, `review_energy_1261`, `structure.py`,
`pc_compat` and `regex_quotes` also passed. Not run: the whole `npm test`. The probe lines were run twice on each page.

## What a reviewer should try to break

r1:
- Two tabs: a group refused here, written there, room made here. Is the other tab's work ever lost?
- Two groups waiting and room for one. A waiting group set again smaller, larger, or removed. A save that shrinks its
  own group while it is the one waiting.
- Storage full at start, then a deletion. Blocked storage: `pending`, `retry`, deletions, Undo.
- Does a long typing session with something waiting get slower (a 4 MB group waiting, 100 saves)?
- Undo after: a deletion in another tab, a new document made, Home and back, the same id there again, titles with
  quotes, `<`, 300 characters, right-to-left; two decks with the same title. Date, pictures, theme and history whole?
- Anything else that calls `del` and now shows a bar it should not (snapshots, Sheets' empty sheet).

r2:
- Right files above all: real exports of 1.24.x with every tile used; an empty device; a device where Lantern was opened
  and nothing made. Is anything true called damaged? Does everything ticked come back byte for byte?
- A refusal at every write, and at every write of the way back; the quota at every size near the edge. Any end where a
  group is neither the old nor the new, or where "restored" is said and the disk differs?
- A file chosen, then another; the same twice; Restore pressed twice; Backup left while the file is being read.
- Files made to harm: keys named `__proto__`, 10,000 groups, titles with HTML, code hidden in another group.
- Do the counts (gone, newer) agree with a count by hand?
