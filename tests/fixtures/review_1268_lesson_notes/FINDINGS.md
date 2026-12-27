# Review of LESSON_NOTES, LESSON_SAVED, LESSON_PACK and the hook in CARDS (2026-12-26)

751 inputs: 738 written from the goal before the code was opened (730 right, 8 wrong), 13 aimed at the code's seams
(10 right, 3 wrong). Replay: `node tests/review_lesson_notes_1268.js <inner source>`. `before.json` was recorded on
1.24.67. "Tried" = on a copy (all four cuts together: 747 right, 4 wrong: F3 twice, F7, F8).

How the 311 were read: all 13 Farming, 12 Repair, and the Food, Community and Thinking lessons whole; of the others
every sentence with a name, a year, or a word such as "standard", "guide", "according"; not every sentence.

1. **FALSE, rep_generator.** Its last section is "Where these figures are from" and names four publications (CDC, CPSC
   468, CPSC 5123, OSHA 3286). Notes and the page to give away say "No source is listed for this lesson."; on the page
   that line stands straight under the list. RULING.md calls it "in passing" and "true of them": it is not, it is the same
   section as farm_manure's, without the word "Source:".
   Cut: where no "Source:" was found, the paragraph after a heading "Where these figures are from". Tried.
   Three standing tests count 1 text / 268 none and must follow: lesson_notes (two rows), lesson_pack (one).
2. **FALSE, rep_check.** "The check below is the League of American Bicyclists' ABC Quick Check, as the US road safety
   agency (NHTSA) prints it." Cut: that sentence as the lesson's named source. Tried.
3. **Misleads, rep_maintain.** The schedule is said to be Briggs & Stratton's. Not cut: naming it for the whole
   lesson would claim too much. The last sentence of the "none" words helps.
   True of one line only, and told "none" (counted right): rep_brakes, rep_safety, food_preserve. Sources spoken of
   but not named: farm_seedkeep ("Two tables were read"), rep_nostart ("the maker's manual read for this lesson").
4. **LOST, two windows.** One lesson open in both, the caret already in the same field in both: the second window's
   next key writes over the first's note and says "Saved." Seen in jsdom and in headless Chromium, which gives no focus
   event when the tab changes; a real window that does would pull the note first (not seen here either way).
   Cut: on the window's "storage" event for study.lessons, each open panel's sync(null). Tried in both: both notes kept.
5. **FALSE, foot of the panel.** With storage blocked or full it says "Not saved on this device" and, below, "Saved as
   you type, on this device only." Cut: "Kept only in this browser on this device. Find your notes ...". Tried; the row in
   lesson_notes that holds the foot's words must follow.
6. An answer written with no question is not shown in Saved lessons (it is there in the lesson). Cut: one line. Tried.
7. Two rows of one lesson on the disk (a file edited by hand): writing in one drops the other, unsaid. Not cut.
8. `put("", ...)` keeps a row that nothing shows. No lesson has that key. Not cut.

Wording, for the planner: "what it was checked against" takes it that the lesson was checked, which 266 or so lessons do
not say. "what it rests on" would not.

Held: the 42 `sources` whole; "names its source in its own text" given to farm_manure alone, rightly; no other lesson
says checked; 14 hostile texts in the panel, the list, the deck and out of the pack; refused, blocked, throwing and
recovered saves; Backup carries the notes; a restore says "replaces the 2 here with the 1 in the backup", is not ticked,
and does not join; unreadable storage is left alone; Remove asks (there is no Undo); all 311 lessons in the pack with
their text unchanged, no script, event or outside address; search (but for the Voice guide, another order's), lessons,
tiles and Flashcards as on 1.24.67. In Chromium: no head overflows at 320, 360 or 1280; the note is not printed; the
pack opened from a file asks for nothing.
