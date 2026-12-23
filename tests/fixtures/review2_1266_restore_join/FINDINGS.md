# Second review of "here already" when a backup is joined (RESTORE_JOIN, 1.24.66), 2026-12-23

By a reviewer who wrote neither. 1.24.65 had no Join.

## What was tried

- 50 pairs by hand (`pairs.json`), in the seven groups' own ways of being nearly equal.
- 2,100 runs of 2 to 4 computers, the seven groups, 12 rounds of edits, renames, deletions and duplicates, with ids that
  end in bk1, names that end in the words, few values (so that contents meet again), old backups, and computers that all
  export before any joins; then 8 rounds with no edits. 420 of them are in the replay.
- 24 Joins through the page's own read and apply, three computers, four groups.
- The same runs with the rule spoiled in three ways: each was caught. With the Join from before the mend: 97 rows fail.

Nothing here was changed or lost, no document of a file was missing after a Join, every count added up, the same file
again added nothing, and the lists stood still by the second round without edits.

## Findings

1. **Snapshots of a copy that is "here already" under its first id.** KNOWN-OK. New with the mend. A has the letter `p`;
   B kept only its copy of it, `pbk1`, same text, and has snapshots of it. Joined on A the copy is rightly not added, but
   its snapshots are ("adds 1"), for a document A does not have: History never shows them and deletes them when it is
   next opened. Before the mend `pbk1` came in, and they showed. The letter itself is whole and the backup keeps the
   snapshots. Right: the snapshots under `p`, or not counted as added.
2. **`pbk1` on two computers is two documents, and a snapshot knows its document only by id.** KNOWN-OK. So B's snapshots
   of its `pbk1` show in the History of A's `pbk1`, which has other text. Restore there takes a snapshot first, so
   nothing is lost. The same before the mend.
3. **A name that differs only by "(copy from backup)" at its end**, same id and same text, is "here already", also when a
   person typed it: the name here stays. KNOWN-OK. New with the mend; ruling 1 says a title that differs is a difference.
