# The lead's ruling after the first reviews of 2026-12-26 (round 2)

Four reviewers tried the merged page (tests/fixtures/review_1268_floor, _pdf_nameless, _talk_typing, _lesson_notes; each
has FINDINGS.md). Floor: MAY SHIP. Talk: MAY SHIP. PDF: NOT YET. Lessons: NOT YET. What follows is decided; a worker
builds to it and to no more.

## PDF (orders t1b, t3, t2b)

The count (`nameless`) and the door's sentence are right. What was wrong is the lead's own first ruling: sending a typed
page to its picture because one letter has no name. The reviewer showed a right page spoiled that way (R1: a page with a
logo shown empty; R2: "5 mL (160 mg)" read from the picture as "5 111L (160 111g)"). Design rule 7: a right thing
Lantern spoils is Lantern's doing. So the picture is not used for this. No guess of how much of a page's words a
picture holds is written either. Instead the page's own words are kept and the person is TOLD, in the text itself:

- t1b, PDF_TEXT: `ownLetters` is no longer set to 0 because `nameless` is above 0: it is what it was in 1.24.67 for every
  page. `nameless` stays, and is counted better, by the reviewer's cuts M1 (a letter named U+FFFD, U+FFFF, U+FEFF, U+200B
  or a lone surrogate counts), O1 (codes 0, 9, 10 and 13 in an ordinary font do not count) and M2 (the font cache kept
  inside one run, so two forms that share a font name do not share a font). Nothing else.
- t3, TEXT_READER_DOCS: where Text Reader makes a document from a PDF and a page's `nameless` is above 0 (feature-detect
  the field; a page without it has none), it puts, as a line of its own directly above that page's words, exactly:
  "Page k of n has letters Lantern cannot read: the text below may lack a word or a number." (k the page, n the pages
  of the file; the same sentence as the door's). The page's own words follow unchanged. Nothing else changes, and a
  file with no such page gives byte for byte the text of 1.24.67. The line travels with the text into Writer. Because
  it holds a figure (the page number), Lantern's own voice refuses the whole of such a text by the floor it already
  has: so a dose that lost its number is not half-read aloud, by construction and with no new rule in the voice.
- t2b, AI_DOOR_PDF: for `find`, when no page has the words asked for and one or more pages have `nameless` above 0, the
  door's "No page has ..." answer is followed by exactly: " Page k has letters Lantern cannot read, so it may be
  there." (for several pages: " Pages k, m and p have letters Lantern cannot read, so it may be on one of them.").
  Nothing else in the door changes.

## The floor (order k2: RES_FLOOR, RES_CUES)

The reviewer's cuts D, C, G/N and H, as tried on its copy (tests/fixtures/review_1268_floor/FINDINGS.md): two circles
of any fill within 8 non-letters refuse (D: "Take" then a black, a white and a black circle then "a day" was read
"take a day", an older fault); a numbered character reference to a control character in a cue or .srt reaches the
floor as a control character (C); the gap between two of the same picture may be a thin space or a zero-width mark as
well (new lines stay a break) (G/N); half squares and the two crescent-face moons count as half signs (H). RES_FLOOR
stays under 10,000 characters: shorten its comment, never its rule. W (a text refused for a repeated picture that
carries no amount, "Well done" with two clapping hands) stays as ruled, the cautious way, and is asked of Adam.

## Talk (order s2: VOICE_CHAT)

The reviewer's two cuts, as tried: with Back and forth on, the ear does not open by itself over words a person has
typed in the box (it says that it is off because the person is typing); and after Stop with Back and forth, typing
while the words are worked out says what Stop would have said.

## Lessons (orders u1b: LESSON_NOTES; u2b: LESSON_SAVED; u3b: LESSON_PACK)

- Source status. The reviewer found three lessons whose own words name where their advice is from (rep_generator,
  rep_check, rep_maintain) told "No source is listed". Its cuts read each lesson's words by a rule of its own; the lead
  does not take them: a rule for two lessons is a guess for the third. The sentence is changed so that it is true of
  every lesson with no `sources` field and no "Source:" line, whatever its words say. In the Notes panel and in the
  page to give away alike, exactly:
  "This lesson has no list of sources that Lantern can show here. That does not mean it is wrong. Look in its own words: some lessons say there what they were taken from."
  The two other kinds (lists its sources; names its source in its own text) are as they are.
- A note typed in a second window is not lost: on the window's `storage` event for the notes' key each open panel takes
  in what the other window kept (the reviewer's cut 4).
- With storage refused the foot says what is so (cut 5): "Kept only in this browser on this device." in place of
  "Saved as you type" there; read the reviewer's finding for the exact place and the rest of its sentence.
- An answer written with no question is shown in Saved lessons (cut 6).
- Not tonight: a join of notes on restore; Undo of a removed note; rows doubled by hand on the disk.
