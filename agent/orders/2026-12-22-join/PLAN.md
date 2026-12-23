# A restore that joins documents, after a split of RESTORE_CORE and BACKUP (for 1.24.66)

Sub-lead's plan, 2026-12-22. Source: 1.24.65. Adam, 2026-12-22: "automatic saving, join documents" (saving stays as it
is). Two orders, one wave, no shared module. Nothing is taken from `agent/drafts/`.

| order | title | owns (new in capitals first) | model |
|---|---|---|---|
| j1 | The logic split, and Join | RESTORE_GROUPS (new), RESTORE_JOIN (new), RESTORE_CORE | Opus, then an Opus reviewer |
| j2 | The words split from the screen, and Join on it | BACKUP_WORDS (new), BACKUP | Sonnet |

Each goal, with every name and sentence, is in `plan.json`.

## What moves where

| from | to | what |
|---|---|---|
| RESTORE_CORE (9,962) | RESTORE_GROUPS | DOCS, LISTS, MAPS, CARE, MADE, WORDS; words, label, isMap, sum, none, whole, many; the two lines that set `bare` |
| BACKUP (9,984) | RESTORE_GROUPS | its list of names for settings (`R.words(...)`). j2 takes it out, j1 puts it in |
| BACKUP | BACKUP_WORDS | names, are, line, whyNot, the question, the last words |

Order in the file: TIMER, RESTORE_GROUPS, RESTORE_JOIN, RESTORE_CORE, BACKUP_WORDS, BACKUP, DELETE_UNDO. On a scratch
stand-in the five were 4,500, 3,000, 7,800, 5,800 and 7,800 characters. The labels alone would have left RESTORE_CORE at
about 8,400 before Join; the shapes go with them, as both say what a group is.

Cut out: RESTORE_GROUPS or BACKUP_WORDS: Backup exports and erases, and says it cannot restore. RESTORE_JOIN: the review
of 1.24.65, no Join.

**Integrate when both orders have reported PASS.** With j2 in and j1 not, some settings would show by their keys.

## The rulings on Join

1. **The same document** is the same id. Compared in every field but its date (`updated`), at any depth, the order of
   fields not counting. The same: nothing to do, the one here stays, counted and said. Only in the backup: added as it is,
   its own id and date. Only here: untouched. A title that differs is a difference.
2. **The same id with other content: both are kept.** The one here is not touched. The backup's comes in named as a copy:
   its title + " (copy from backup)"; no title: "Untitled (copy from backup)". A deck studied since the backup differs too
   (its boxes and dates), so it gives a copy: clutter, but no guess is made about which progress counts. A name already
   taken: "(copy from backup 2)", and so on.
3. **The copy's id** is id + "bk1", or the next number that neither side uses. No random id, so the same two groups
   always give the same result and a second Join can know its copies.
4. **The same backup joined twice adds nothing.** A copy of an earlier Join is known by its id, its content and its name.
   One worked on or renamed since is a document of its own: it stays and the backup's comes in again.
5. **Names.** Two documents may have the same title, so an added one is never renamed; except kept drawings, which My
   drawings opens and replaces by name: there it is named as a copy, and the name stays within its 80 characters.
6. **Invoices.** A number is never changed: it is on a paper somebody holds. The review counts those coming in whose number
   an invoice here has too. A copy is named at the customer, the only words the list shows (it prints: the person deletes
   one of the two). The next number goes above every invoice of the joined group, of the file's number and of the one here.
7. **Writer history** joins as documents do: a snapshot carries the id of its document, which an added document keeps. A
   copy of a document has no history; the snapshots stay with the one here. Writer keeps the newest 8 for each document at
   the next snapshot: said in the line.
8. **Order.** In the group: here, added, copies. In the tiles: by date, as always, and dates are not changed.
9. **Where Join is offered:** Writer documents, Sheets, Slides, Invoices, Flashcard decks, Writer history, kept drawings,
   when there is work here. Not for settings, single things (the drawing in Draw, the song) or lists and days
   (Ledger, Code Lab files, Planner): said in one line under the groups. Nothing here, new, or only Lantern's example:
   ticked as in 1.24.65, no Join. What is here cannot be read: no Join, said.
10. **Work not saved yet in that group: no Join,** and what to do is said. Another window may have written that group
    since, and a Join built on this window's copy would go over it; and with no room to save, a larger group fits less.
11. **A Join never turns into a Replace.** Asked for where there is none, it is refused.
12. **Whole or not at all,** for joined and replaced groups together, by the same writing, reading back and putting back.
    A change here since the review: refused. No room: refused, 1.24.65's words.
13. **Ids named like JavaScript's own** (`__proto__`) are documents like any other.
14. **The screen:** two lines for such a group, Join (ticked) over Replace (not ticked, its line and the count of what
    would be gone unchanged). A tick on one takes the other's. Nothing to join: a line without a box. If a program ticks
    both it is a Replace; a person cannot, and the question then names what would be gone.
15. **The question and the last words.** The question adds "Joined, with everything here kept: ...". The last words: what
    was restored, what was joined with how many added and copied, what was left in the file. A group with nothing to join is
    not "left". "Backup restored." only when nothing was joined and nothing left, as in 1.24.65.
16. **What was joined is ordinary work:** it goes out in the next backup and comes back whole.

A damaged document still leaves out its whole group (known, first review, finding 4): then there is no Join either.

## The contract between the orders

On a group of `read()`: `join` = null or `{value, add, copy, same, renamed, twice, next}` (`next` on Invoices only),
`noJoin` = `''`, `'group'`, `'unsaved'` or `'unread'` (j1 gives, j2 shows). To `apply()`: `g.how = 'join'` (j2 sets, j1
obeys; anything else is a Replace). Each feature-detects the other's.

## The checks

| command | on 1.24.65 | on the stand-in |
|---|---|---|
| `node tests/restore_split_1266.js [file] [j1\|j2\|all]` | 12 fail, 66 pass | 80 pass (j1 73, j2 70) |
| `node tests/restore_join_1266.js [file] [j1\|j2\|all]` | 50 fail, 11 pass | 61 pass (j1 32, j2 21) |
| probe key `restoreJoin`, `probe_lines.txt` | all 7 facts wrong | right, the same twice |

What passes on 1.24.65 are the "held" rows and a few that hold trivially. `tests/fixtures/restore_split_1266.json` is what 1.24.65
gave, recorded from its page. The stand-in was the sub-lead's, in scratch only, to show the checks can be met: no worker is
given it. With it, and the three changes below, these passed too: restore_core_1265, review_restore_1265,
review2_restore_1265, storage_retry_1265, delete_undo_1265, review_storage_1265, review2_storage_1265, storage_full, writer_audit,
structure.py, pc_compat, regex_quotes, and browser/restore_undo_1265.py r2. Not run: `npm test`,
review_energy_1261, the Draw browser tests.

## Old tests: three lines, the lead's to change before the wave

Adam's default (Join ticked where there is work) makes two old rows ask for more than was meant: "not lost" was
checked as "the group is byte for byte as it was". Each line below also passes on 1.24.65.

1. `tests/restore_core_1265.js`, row "pressed as it stands: the decks come in and no Writer document is lost": in place of
   `p.w.localStorage.getItem("lantern.writer.docs") === was["writer.docs"]` write
   `["a", "b", "c"].every(function (i) { return JSON.stringify(disk(p, "writer.docs")[i]) === JSON.stringify(here["writer.docs"][i]); })`
2. `tests/review_restore_1265.js`, row 2e: in place of `raws(p)["writer.docs"] === was["writer.docs"]` write
   `JSON.stringify(JSON.parse(raws(p)["writer.docs"]).m) === JSON.stringify(JSON.parse(was["writer.docs"]).m)`
3. `tests/review2_restore_1265.js` builds its page from named modules: in `WANT` put `"RESTORE_GROUPS"` before
   `"RESTORE_CORE"` and `"BACKUP_WORDS"` before `"BACKUP"`. Leave RESTORE_JOIN out: the 320 checks then hold the page
   without Join to 1.24.65. After the merge two known rows are right (names of groups; null Compose drafts): take
   them out of `KNOWN`.

## What a reviewer should try to break

- Real backups of the four versions over devices with other work, everything as it stands: is every document of both
  sides there, by a count of their own? Join, export, join again on a third device; backups joined in the other order.
- A document here that is damaged; ids that end in "bk1"; titles that end in "(copy from backup)" already, or in half of a
  two-part character; numbers in ids; two copies wanting one name; a list or number in a title's place.
- The room at every size near the edge with a Join; every write refused, and on the way back; two windows.
- Are the counts true each time, and is the question true when Join and Replace are ticked in different groups?
- A program in a document of the backup (below): Join now brings it onto a device with work without a tick.

## Left owed (not in these orders)

- The second review's findings 1 (a refused restore writes this window's waiting copy over another window's), 2 (another
  window's newer copy not counted), 3 (Ledger and Code Lab not in the "gone" count), 6 (the next number behind its own
  invoices, on a Replace; right on a Join), 7 (a null Planner day), 8 (a document that holds a program, unwarned: with Join
  ticked by default it matters more, and should be the next order).
- The rest of finding 4's settings without words (ai.prompt, site.threads, slides.progress and others, read not run).
- One odd document leaves out its group; the file that cannot be read says nothing.
- Join for Code Lab files, the Ledger and the Planner: each needs its own ruling (two ledger lines alike may be two sales).
- The Backup guide says importing "replaces data with the same names"; true of Replace, silent on Join. A changed guide
  word moves the lesson search (`review_energy_1261.js`), so it waits with the other guide sections.
- STORAGE (9,953) is not touched.
- For Adam to look at: the two lines a group, and whether a copy of every studied deck is wanted.
