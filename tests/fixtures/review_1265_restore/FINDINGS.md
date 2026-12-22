# Review of order r2 (RESTORE_CORE, BACKUP), 1.24.65 in the making, 2026-12-21

By an agent that did not write it. Replay: `node tests/review_restore_1265.js [inner source]`.

Inputs: `real_<version>_{empty,opened,used}.json` were written by Lantern's own Export button in Chromium on 1.24.44,
1.24.56, 1.24.64 and the candidate (made up content; `used.disk.json` is what the browser held). `opened` = every tile
looked at, nothing made. The other files were made by hand.

"New" = not so on 1.24.64. Each was tried there too.

## Wrong

1. **New. It says "Backup restored" over work it left in the file, and leaves it unticked where there is nothing to lose**
   (rows 2a to 2d, 2f). Steps: on a device where a person made one document and deleted it, the group is `{}`; choose a
   backup with two; the line reads "Writer documents: replaces the 0 here with the 2 in the backup." and is NOT ticked;
   press "Restore what is ticked". It says "Backup restored. The suite will now reload." and no document came. The same
   for Sheets after "+ New sheet" is once opened and left empty, and for Code Lab when its tile was only looked at
   (it writes a first sketch at once; Music writes an example song, so by the code the same: not run with another song). A person who believes it may throw the stick's copy away.
   1.24.64 brings all of it. Mend: tick a group when nothing here would be lost (here is 0, or the group is empty), and
   when anything offered was left unticked, say so in the last word, by name: "Restored: ... Left in the file: ...".
   The line for a first sketch or an example song never changed could also be ticked, but the last word is what matters.
2. **New. Work waiting for room is a dead end** (3a). A device full, a change waiting; the person chooses a smaller backup
   that would make room. "Not restored: some of your work is not saved yet (...). Export a backup of it first." They do;
   the same words come again, without end: an export does not clear what waits. (1.24.64 restores, and the waiting change
   goes at the reload, unsaid: the guard is right, its advice is not.) Mend: give a way that works: "make room, or export
   a backup, close Lantern, open it again and restore", or let it go on after an export and a question.
3. **New. Invoices ticked without "The next invoice number" give numbers twice** (4c). One invoice here, five in the
   backup; Invoices ticked; the next new invoice is #2, which one of the five has (seen in Chromium: 1, 2, 3, 4, 5, 2).
   On 1.24.64 the two always came together. Mend: bring the two as one line, or never leave the number below the highest.
4. **New for Writer, mixed for the others. One odd document refuses the whole group** (4a, 4b). Three Writer documents,
   one without its `id`: none can be restored, "the file's copy is empty or damaged: Writer documents", and no way is
   offered to get the sound ones. On 1.24.64 all three come and the sound ones open. For a flashcard deck without its cards
   1.24.64 brings the group in and the tile then opens blank, so there the candidate protects the tile but
   still withholds the sound deck. No way was found for Lantern itself to write such a file: a file edited or merged by
   hand, so not likely. Mend: leave out the odd document, by name, and offer the rest.
5. **New, small. A sound export is said to be "empty or damaged: ai.device.last"** (1b). Lantern itself keeps null there
   when no AI model is remembered, and 1.24.44 to 1.24.64 export it. Nothing is lost; a frightening and unreadable
   line about a good backup. Mend: say nothing of a null in a group that is not one of the person's documents.

## Seen, not counted by the test

- **Same as 1.24.64.** A backup's Writer document or slide with `<img onerror=...>` runs its script when it is opened
  (Chromium, both versions), while the review warns of code only for Forge and ticks new Writer documents. Neither review nor
  restore runs it by itself. Work for WRITER and SLIDES (clean at opening), not for this order.
- A write the browser drops without throwing, for good, ends in "the copy from before is only in this window" when it is
  not (`store.set` believes the write). No browser is known to do it. 1.24.64 would say "restored".
- For lists (Ledger, Code Lab) the line gives both counts but not what would be gone, and the question's number
  ("2 here are not in the backup and would be gone") counts document groups only. Better than 1.24.64, which said nothing.

## Right

Every real backup, of all four versions, onto a blank device pressed as it stands and onto a used one with all ticked: byte
for byte (but the null of finding 5). A person's own document here is not replaced unasked (1.24.64 replaced it: better).
120 refusals, thrown or silent, at each write and on the way back: "restored" never said falsely; each group is as
it was or is named, and (thrown) still readable. The room at every size from what is there to past what is needed: goes in exactly when
the end fits, else nothing changes. Counts of here, backup, gone and newer agree with a count by hand on 60 pairs, odd
ids included. Two files at once, a good then a bad one, Restore pressed twice, a full device with nothing waiting, a
group here that cannot be read, `__proto__`, deep nesting, HTML in names: right. In Chromium: 10,000 groups are shown in
0.6 s and restored; words typed in Writer just before a restore do not come back over it.

No path was found on which a ticked group ends half replaced.

## Verdict: mend first

1 (tick what costs nothing, and a true last word) must be mended before it goes out; 2 and 3 should be; 5 is a line; 4 may
wait if it is written in the queue. The all-or-nothing writing itself is sound and is in every way better than 1.24.64.
