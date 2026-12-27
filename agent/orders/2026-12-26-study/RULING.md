# Lesson notes with source status: 1.25.0's order `study`, ruled (for 1.24.68)

Sub-lead's ruling, 2026-12-26, on 1.24.67. Idea from `agent/drafts/lantern-1.25.0/modules/` (CARDS, LESSON_STUDY,
LESSON_REVIEW, GUIDE_STUDY): data, nothing copied. Three orders, one wave, no shared module (`study-orders.json`; the
checks in `study-checks.md`). It can be brought in soundly without the search, ASSIST_CHAT, MATH_LESSONS, BACKUP or
RESTORE_GROUPS being touched.

| order | title | owns |
|---|---|---|
| u1 | Notes on a lesson, and what sources it lists | LESSON_NOTES (new, about 7,500 characters) |
| u2 | Saved lessons in Flashcards: find, open, practise | CARDS (existing, 7,619: a hook and one sentence), LESSON_SAVED (new, about 6,500) |
| u3 | Chosen lessons as one page to give away | LESSON_PACK (new, about 3,500) |

If the night is short: u1 with u2 is the job; u3 can be dropped alone. u1 without u2 is not to be published (a note
could then be found only by opening its lesson again).

## What the page has today (read by running it in Node, no browser)

- 311 lessons. **42 list sources (every Health lesson, no other). 1 names its source in its own text (`farm_manure`).
  268 name none.** 1.25.0 says of all 269 "This lesson lists no source", which is wrong of `farm_manure`.
- Six or so others mention an agency or a maker in passing (`rep_generator`, `rep_check`, `rep_brakes`, `rep_safety`,
  `rep_maintain`, `farm_seedkeep`). They are counted as listing none: a rule that guessed more could claim too much.
  The words shown ("No source is listed for this lesson") are true of them.
- `Lantern.lessonTools` puts a button in every lesson's head (Print uses it). A lesson closes by Close, Escape or a tap
  beside it, with no way for a tool to stop it.
- `Lantern.backupRestore.words("key=label")` lets a module name its own group for Backup (Turtle Code and Code Lab do).
  So no heavy order is needed. An array is counted by the restore's review: "replaces the 5 here with the 3 in the
  backup". It is not joined, and the review says so.
- Flashcards says "Nothing due right now. Come back tomorrow" when the next card is due in ten minutes or in five days.

## The table

| # | 1.25.0's change | ruling | why |
|---|---|---|---|
| 1 | A tool in every lesson for a note of one's own | IN (u1) | A person's own words on a lesson could be kept nowhere near it. The button is "Notes". |
| 2 | The source status of a lesson | IN, mended (u1) | Three answers, not two: listed, named in the text, none. The lesson's own words whole; "checked" is never Lantern's word. |
| 3 | A Save button, and "Discard unsaved changes?" at Close | OUT | It needs MATH_LESSONS edited, and a note is lost by one wrong tap. Ours saves at each key, as Adam chose for restore ("automatic saving"). |
| 4 | A save that did not reach the disk is said | IN (u1) | Same rule as the other documents; and it says "Saved." when STORAGE saves it later. |
| 5 | A list that cannot be read is not written over | IN (u1) | 1.25.0 did this only when the value was not a list; ours also when it is broken text. |
| 6 | Notes on a lesson this copy lacks are hidden | OUT | They would be a person's work out of sight. Ours shows them with the title they had. |
| 7 | 1,600 characters at most in a note | OUT | It cuts a note short without a word. |
| 8 | Links to Weighing evidence and The scientific loop | IN (u1) | Both lessons are there. |
| 9 | "Insert note template" (claim, evidence, ...) | OUT | With saving at each key an empty form would be kept as a note. The two lessons teach the same. |
| 10 | One question and answer a lesson | IN (u1) | |
| 11 | The hook `Lantern.cardLibraryTools` in CARDS | IN (u2) | The one edit to an old module; nothing is on the page without a member. |
| 12 | Saved lessons in Flashcards: find, open, remove | IN (u2) | Without it a note cannot be found again. Placed above the ready-made decks, not under them. |
| 13 | Make deck from the questions | IN (u2) | Uses `cardDocs.create`. The deck is a copy and says so. |
| 14 | "Saved lessons" in the Search tile | IN (u2) | `Lantern.search.add` is the tile's own list, not the index Chat uses. No note is put in it. |
| 15 | When the next card is due | IN (u2) | Today's sentence is false for a card marked Again and for any box above 1. |
| 16 | Reading pack as plain text | OUT as text, IN as a page (u3) | Turned to text, raised figures became `^(2)` and drawings a line: not for a lesson with doses. Ours keeps the lesson's own HTML. |
| 17 | The pack leaves notes and answers out | IN (u3) | A page to give away must not carry private words. |
| 18 | The pack prints nothing for a lesson with no source | OUT | Ours says "No source is listed for this lesson." |
| 19 | GUIDE_STUDY: guide sections for Flashcards and Search | OUT | Guide text is in the search index: `review_energy_1261.js` fails. The panel and the list explain themselves in place. |
| 20 | The study card as a button; labels; "3 of 10 due"; focus moved | OUT tonight | No fault shown that a person is stopped by. Useful for a screen reader: a job for Flashcards' own weighing (never weighed yet). |
| 21 | A question before a single card is deleted | OUT tonight | A question at each card slows clearing a deck; an Undo, as decks have, is better. Queue. |
| 22 | The notes shown in Search or given to the AI | OUT (1.25.0 too) | Private; and a door for the AI is a job of its own (`agent/DOORS.md`: owed). |

1.25.0's key `study.lessons` and its field names are kept, so notes written there open here.

## ASK (for Adam; tonight's answer in brackets)

1. **Should a lesson that lists no source say so at its foot, for everyone, without pressing Notes?** 268 of 311 would.
   [No: it is said in Notes and on the page given away. At the foot it would need MATH_LESSONS edited.]
2. **Should a restore join lesson notes, as it joins documents?** [No: replaced or left, and the review says so. It
   belongs with the Join owed for Ledger and Planner.]
3. **How it looks and reads:** a third button, Notes, in the head of all 311 lessons, the emergency ones too; and Saved
   lessons in Flashcards.

## Seen and not of this job

- Lessons' titles with an entity show it raw in the lesson's head and in the Search tile: "Right triangles
  (a&sup2; + b&sup2; = c&sup2;)", "Bigger, smaller, equal (&gt; &lt; =)". MATH_LESSONS and SEARCH use the title as
  text; SUITE_INDEX decodes it. Seen by reading, not in a browser. A small order.
- The list for the content work is 268 lessons with no source, not 269.
