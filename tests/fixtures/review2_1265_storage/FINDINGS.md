# Second review of STORAGE and DELETE_UNDO (1.24.65, before publishing)

Run: `node tests/review2_storage_1265.js` (about 20 seconds). 10,118 rows, 10,115 right, 3 wrong.
`inputs.json` has the seeds, the scripts and the documents; `store_1.24.64.js` is 1.24.64's own STORAGE, run beside it.

## Held

- One tab, 6,000 sittings in the suite (20,000 more by hand), deletions, reloads and three ways of counting the room (letters, WebKit's, UTF-8):
  no save 1.24.64 kept was refused, every value read the same, and the disk never held a text nobody gave or an older one than 1.24.64's.
- Two tabs, 4,000 sittings, events prompt and late: nothing written unasked over what the other tab wrote; no automatic try once a tab was heard.
- Undo in all five tiles: every document back as it was, in the old order; not over another tab's copy; blocked storage.
- All 48 tiles opened, typed into and saved in both versions with 0, 40 and 150 letters of room (by hand, not in the suite):
  no save refused that 1.24.64 kept, no new page error.
- Three faults put into STORAGE on purpose each failed hundreds of rows.

## Wrong

1. **NEW (worse than 1.24.64), two tabs.** Tab 1 saves a waiting letter unasked; a tab opened afterwards then saves something 1.24.64 had room for,
   and is refused, as only tab 1 can make its letter give way. Seen in Chromium 159 with its real quota too. The refused save is kept in memory,
   said by the bar, and saved by a try once there is room; in 1.24.64 it was the letter in tab 1 that stayed unsaved. So one thing is unsaved either way.
   The claim "no save is refused that 1.24.64 would have kept" holds for one tab only. Either mend it or state it as a limit and drop the row.
2. **Only in the new tool.** Sheets: delete a sheet by mistake, then delete an empty "Untitled sheet" (one is left by closing Lantern just after
   + New sheet): the list is drawn again, no bar is shown, and the first sheet's Undo is gone though the list was not left.
   The early return for an empty sheet should still show the offers there were.
3. **Only in the new tool.** With no room, deleting a letter that was never saved says "the saved copy stays until there is room". There is no saved copy.

## Seen, not counted

- The bar is not shown again within 30 seconds of the last one while something still waits: 1.24.64's rule.
- Where a browser counts bytes, a change that is no shorter but takes fewer bytes makes room that is not noticed. What waits goes on waiting, as in 1.24.64.
- Restore writes past the store, so nothing saved unasked gives way to it: it can say "no room" where 1.24.64 restored (and lost what waited, at the reload).
  It refuses whole and says so.

## Verdict

**Mend first:** 2 and 3, both small and in DELETE_UNDO. For 1, mend it or say the limit. The automatic tries can stay in.
