# Review of order r1 (STORAGE, DELETE_UNDO) for 1.24.65, 2026-12-21

By a reviewer who did not write it and was not shown the writer's reasoning.
`node tests/review_storage_1265.js [inner source]` (about 20 seconds; `VERBOSE=1` prints the rows that pass too).
63 rows: the candidate gets 59 right and 4 wrong (3 faults). On 1.24.64 the same rows give 26 right, 37 wrong.
The 4 are fault 1 (two rows), fault 2 and fault 3. Faults 1 and 2 pass on 1.24.64.

## Faults

### 1. What waited takes the room of what the person is working on now. NEW (worse than 1.24.64). Mend.
Storage nearly full. In Writer, a letter with a picture; "Take snapshot" is refused (no room), so the snapshots wait.
The picture is cut, and Writer saves after its pause. The letter is shorter, so STORAGE writes the waiting snapshot into
the room. The picture is pasted lower down: refused.
- Now: the letter on the disk has no picture. The bar and Writer's line do say "Not saved", but closed there, a picture
  that was safely on the disk is gone from the letter (the snapshot holds a copy, which nobody is told).
- 1.24.64: the paste is saved; only the snapshot is missing.
- Should: the paste is saved, and the snapshot waits again.
- The same on STORAGE alone: `k` 500, `w` refused, `k` cut to 200, `k` back to 500: refused.
- By the same cause (not tried): Undo of a deletion can find its room already taken.
- One way: when a set() is refused, the groups that were written by an automatic retry go back to what the disk held
  before (unless another tab has written them since), the set() is tried again, and they wait again.

### 2. Writer goes on saying "NOT saved" of a letter that is saved. NEW, small.
Writer, storage full: "NOT saved: storage is full (Save .html now)". History, Delete on an old snapshot: the room is
made, the letter is saved by itself, the bar goes. Writer's own line still says NOT saved until the next change.
On 1.24.64 the line was true: the letter was not saved. So the work is better off, and the words are wrong.
It needs a word from STORAGE when a waiting group is saved (a hook WRITER could listen to), or WRITER asking again.

### 3. Undo calls a document unsaved that the disk has held all along. NEW, small, over-cautious.
A long change to one letter was refused; another letter is deleted, and that write is refused too, so the disk still has
it. The bar beside the list says "Deleted" without more. Undo: "... is back, but only until Lantern is closed: this
browser did not save it." The disk holds it unchanged. The listener is given `ok` and does not use it.

## Seen in Chromium, no row
- Deleting far down a long list (80 letters) now throws the page to the top each time (scrollY 3363 to 0, three times of
  three); 1.24.64 stays in place. The focus on the Undo button does it. NEW, a nuisance when several are deleted; but
  the button at the top would not be seen otherwise. For the lead to weigh.

## Tried and right
- STORAGE alone: a waiting group larger, smaller, put back, removed, erased; two waiting with room for one and for both;
  another tab that wrote, made, or deleted the group. 60 random sittings of 120 steps with a second tab: what is said,
  read and on the disk agree at every step.
- Writer, Sheets, Slides, Invoice, Flashcards, Ledger, Planner through full and back, changed by their own fields, and
  opened again.
- Undo: 8 titles (quotes, tags, Arabic, emoji, 300 characters, `toString`), 4 odd ids, two of one title, all of a list,
  again and again, another tab's new document, another tile, a sheet changed afterwards, History, blocked storage.
- Two real Chromium tabs: B makes room, and A saves its letter at its next shortening save (not at one that grows).
- Speed, Chromium, 4.4 million characters waiting: 100 saves of another group 18 to 33 ms (1.24.64: 24 to 29); 100
  saves of the waiting group itself about 750 ms (1.24.64: 880).

Not tried: Firefox, Safari, a phone, a file:// page; the whole `npm test`.

## Verdict: mend first
Fault 1. Faults 2 and 3 are wrong words, never lost work: mend them with it if it is cheap, else list them as open.
