# Second review of RESTORE_CORE and the Backup screen (1.24.65), 2026-12-22

By a reviewer who wrote none of it and did not open the first review. The code reviewed is the pair of
modules in `src/lantern.inner.html` on 2026-12-21 23:58 (the same modules when this was written).

- `backup_1.24.64.json`, `backup_1.24.65.json`: made by hand in every tile in Chromium with each version and
  exported by its own button (Compose drafts, calculator history, chart, timer and AI settings were stored
  directly). `device_looked_at.json`: a device on which every tile was opened and nothing typed.
- `node tests/review2_restore_1265.js` replays 320 checks: 308 right, 12 wrong (8 faults).

Right, among the rest: every quota from "no room" to "ample", exact to one character; each write refused in
turn, once or from then on, with and without unsaved work waiting: always whole or as it was, and what the
export then held was complete. No group with work in it was ticked. Eleven of twelve invoice cases gave an unused number.
In Chromium: a change typed in seven tiles just before a restore did not come back over it.

## Nothing found is worse than 1.24.64

## Faults only in the new tool

1. **Another window's work is overwritten by a restore that says "Nothing was changed."** Seen in the test and in
   Chromium with two real pages. Documents and Sheets both wait unsaved in window A (storage full); window B
   makes room and saves both; A restores a backup with Documents ticked. Sheets cannot be saved beside it, so the
   restore is refused, and in putting things back `apply` calls `S.set(j.key, old)` for the ticked group: that
   writes A's waiting copy to the disk, over B's. B's document is gone. Cause: the jobs' waiting copies are
   given up (`S.set(j.key, JSON.parse(j.raw))`) before it is known that `rest` can be saved. Rare (two windows,
   both groups written by both), but it is lost work and an untrue sentence.
   With only Sheets written by B, the same line saves A's waiting Documents: harmless, but something did change, and
   pressing again says Documents "changed since you opened this file".
2. **The review does not say that another window's copy goes.** A has unsaved Documents, B saved Documents since.
   The review counts A's waiting copy only ("1 here is not in the backup"); two are, and B's goes unmentioned.
   (1.24.64 lost it too, and said nothing at all.) Seen in Chromium.
3. **The question's count is short.** Only document groups are counted. With 1 document, 2 ledger entries and 1 Code
   Lab file to go, it asks "1 here is not in the backup and would be gone." One ledger entry replaced by a
   different one reads "replaces the 1 here with the 1 in the backup". Ledger entries and Code Lab files have ids,
   and Code Lab files a date, so both could be counted; or the question could name the groups its number is for.
4. **Some groups are shown by the store's own names:** chart.values, chart.labels, compose.tab, rfbench.cfg. (Read, not
   run: ai.prompt, site.threads, slides.progress, pdf.panel, photo.opts, mathlevel, library.local, video.lut.*
   have no words either.)
5. **Compose drafts that are null in a 1.24.64 backup** (how it wrote a group it could not read) are passed over in
   silence and "Backup restored." is said. The same holds for any group outside the document lists.

## The same as 1.24.64

6. A device whose next number is behind its own invoices (8 invoices, next 4): restoring an older backup leaves
   the next at 4, used already. `nextNum` looks at the file's invoices and the number here, not at the
   invoices here that go.
7. A Planner day that is null, or holds null, passes as whole and is ticked; Planner then stops with an error each
   time it is opened. (`whole` looks at the top of the map only.)
8. A Writer document or a deck whose HTML holds `<img onerror=...>` runs that program when opened (seen in
   Chromium). The review ticks it on an empty device and says nothing of program code.

## Noted, not counted

- One damaged document leaves out its whole group (two good decks and a null: none comes in). It is named and the
  file is untouched, but the good ones cannot be reached by any button.
- A file that cannot be read at all (a stick pulled out) says nothing: the reader has no `onerror`. Read, not run.
- A kept drawing renamed since the backup keeps its date, so the review does not count it as changed.

## Verdict: mend first

1 (keep the ticked groups' waiting copies until `rest` is known to be saved, and never write one over a
disk that another window has changed). 2 and 3 should go with it, being counts a person decides by. 4 to 8
can wait, and are to be listed as open.
