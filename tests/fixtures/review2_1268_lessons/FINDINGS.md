# Second review of LESSON_NOTES, LESSON_SAVED, LESSON_PACK and the hook in CARDS (2026-12-27)

201 rows (jsdom, one to three windows on one storage), the 311 lessons in the panel and in the page to give away, and 12
runs of 160 keys typed at random in three windows with late events. Set A: 163 rows written from the goal before the code
was opened, 158 right, 5 wrong (nine more first read as wrong were the reviewer's own expectations, put right after the
code was read: spaces only are not kept, a card is trimmed, "Saved lessons (0)" stands for everybody, a way into the deck;
one asked for the foot of F2). Set B: 38 rows aimed at the seams, 26 right, 12 wrong. In Chromium 21 checks, 19 right
(F1 and F6 seen there too). "Tried" = on a copy, all of cuts 1 to 4 together, this test run on it in jsdom: nothing else moved.

1. **Saved lessons in another window goes stale; its Remove takes words it never showed.** Window 1 has Flashcards open;
   the note is written on in window 2; window 1 still shows the old line and count, its deck is made of the old question,
   and Remove (whose question names the title only) deletes the longer note. Cut: in LESSON_NOTES, the storage listener
   calls the onChange hearers after the panels. Tried.
2. **FALSE, the foot with storage refused:** "Kept only in this browser on this device." It is gone at a reload, and
   the state line above says so ("kept only until Lantern is closed"); before the first key only the foot is there.
   Cut: "Kept only until Lantern is closed." Tried. (The sentence is the ruling's own: its writer must agree, and the
   standing test that holds it must follow.)
3. A damaged group of notes in a backup (a text, a number, a map) is offered and, ticked, put in place of good notes:
   the notes are gone and the panel is shut for good. The ledger has a guard. Cut: "study.lessons": 1 in LISTS of
   RESTORE_GROUPS. Tried. Only a file spoilt or edited by hand has it.
4. "The next card is due today at 10:05" is up to 59 seconds early (due 10:05:40): Study at 10:05 still says nothing is
   due. Cut: round up to the minute in when(). Tried.
5. Spaces only: "Saved.", and nothing is. Trifle; no cut tried.
6. The same field typed in both windows within the same milliseconds: letters lost, last word wins. In turn, nothing is
   lost. Not cut.
7. A note removed in one window empties the panel open in the other, in the middle of typing; the later words are kept.
   Removal was asked and answered, and there is no Undo. Not cut (Undo: "not tonight" in the ruling).
8. Two rows of one lesson on the disk (by hand only): writing drops the second. As ruled.
9. Two windows at a full storage: the one that waits writes over the other's note when room is made. The store's own
   known limit (0q), not of these modules.

Held: the source sentences over all 311 (42 listed, 1 text with its line whole, 268 none); no "checked" but in a lesson's own
field; the page to give away: 311 lessons, text unchanged, no script, handler, frame, picture or address; on that page a listed lesson shows
its field alone ("Sources: ...") and farm_manure nothing added, without the panel's first words: true, but not "the same
sentences". 24 texts (html, script, quotes, emoji, right to left, a lone surrogate, 240,000 letters) in each box, the
list, the deck, Study: nothing ran. Refused, full, read-only, throwing and unreadable storage; ten rubbish shapes left as they were.
Keys such as __proto__ and constructor. Backup carries the notes; restore says "replaces the 2 here with the 1 in the backup", unticked,
"cannot be joined" said, and stops when another window typed since.

What moved from 1.24.67: search index, scores, passages and cards are the same with the three modules in or out (648
questions); lesson html, titles and sources the same; a lesson prints pixel for pixel the same, panel open or shut; the
same 49 tiles. Seen by everybody: "Saved lessons (0)" in Flashcards; the sentence when nothing is due; on a phone the
lesson's title has a line of its own with the buttons under it.
