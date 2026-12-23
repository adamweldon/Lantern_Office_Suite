# Review of orders j1 and j2 (a restore that joins documents; the split), 2026-12-22

By a reviewer who did not write them. Candidate: the page of `/tmp/lj/review/repo/src/lantern.inner.html`.
Replay: `node tests/review_restore_join_1266.js [inner source]`.

## What was tried

- `pairs.json`: 320 pairs of a device and a backup over the seven groups, made by a generator (a common past, then
  edits, renames, new and deleted documents on each side; one in four with odd ids, names and fields). Each is chosen
  on the Backup screen, joined as it stands, counted by the test itself, joined again, exported onto an empty device.
- A Join with other joined, replaced and new groups: every write to the 12th refused, once or from then on, with and
  without work waiting in another group; the room in steps of 173 characters, to the character, and one short.
- Two windows, unsaved work, unreadable groups, odd documents here, an id twice, 7,000 documents, groups with no Join,
  each module cut out, both boxes ticked by a program, invoices made in the tile afterwards, History opened afterwards.
- `replace_1.24.65.json`: 200 cases with Replace, recorded from the page of 1.24.65 by `replace_cases.js` (lines, ticks,
  question, last words, the disk, each write in its order, the export): the candidate gives the same, all 200.
- Once by hand in Chromium, the whole page at 390 px: the real backups of 1.24.64 and 1.24.65 joined over an edited
  device; Writer, Draw and My drawings opened after. Not in the replay.

No Join lost or changed a document here, none became a Replace, none stopped half way, and every count said was true.

## Findings

1. **Two computers that swap backups grow copies of copies without end.** MEND FIRST.
   Input: one deck, different on A and B. Each exports, then each joins the other's file; again next week.
   Candidate: nobody studies: 2, 3, 4, 5, 6, 7 decks after 6 swaps, of 2 different ones ("Words (copy from backup)
   (copy from backup) ..."). Studied on both: 22 decks after 6 weeks of 12 different ones, 46 after 9; for ONE deck.
   Why: A's copy and B's copy are both `kbk1`, with other content, so each is copied again as `kbk1bk1`, though the
   same content already stands there under `k`. (In turn, A to B and then B to A, it settles.)
   Right: a document of the file whose content already stands here under the same first id (ids less their endings
   `bkN`) and the same name (less its endings) is here already. How bad: no work is lost; the lists and the storage
   fill, for the two-computer family this is for. 1.24.65: no (it had no Join).
   A mend tried in scratch, in `joined()` of RESTORE_JOIN, after its first line (KEPT):

       var root = id.replace(/(?:bk[1-9]\d*)+$/, "");
       function plain(d) { return text(d[field]).replace(/(?: ?\(copy from backup(?: \d+)?\))+$/, "").replace(/^Untitled$/, ""); }
       if (hereIds.some(function (k) { return k.replace(/(?:bk[1-9]\d*)+$/, "") === root && plain(here[k]) === plain(doc) &&
         (k !== id || plain(doc) !== text(doc[field])) && equal(here[k], doc, ["id", "updated", field]); })) return true;

   With it both rows are right, all 320 pairs and the planner's 61 checks pass. Studied on both, it still grows by
   two a week: each is a different version (ruling 2, Adam's to look at).
2. **A program in a document of the backup comes onto a device with work without a tick.** JUDGEMENT (the plan names it).
   Input: a letter with `<img src=x onerror=...>`. Candidate: Join ticked, no word; opened in Writer the program ran
   (seen in Chromium). Right: said, or cleaned (`Lantern.writerClean`). 1.24.65: with work here nothing was ticked; on
   an empty device it did the same.
3. **Writer history joined while Writer documents is left:** the review says 3 are added; those of a document not here are
   deleted the next time History is opened (its sweep). KNOWN-OK. Right: a word in the line. 1.24.65: a Replace of the
   history alone goes the same way.
4. **Nothing to join in Invoices, but the backup's next number is higher** (invoices 3 to 8 made and deleted on the other
   device): only the line of Replace says the higher number, the Join line does not, and the next invoice is #3 again. KNOWN-OK, rare. Right: the
   number offered on its own line when Invoices has nothing to join. 1.24.65: the same, unless Replace was ticked.
