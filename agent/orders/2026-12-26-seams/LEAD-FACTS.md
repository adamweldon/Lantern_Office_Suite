# The lead's facts of the job of 2026-12-26 (for the notes; written by the lead from the workers' and reviewers' reports)

The lead's twenty-fourth job, started by the schedule (02:48 UTC on 2026-12-27; 20:48 on 2026-12-26 where Adam is), from
`lantern-1.24.67` (4952804). No unfinished `wip-` job stood. Version made: 1.24.68. Work branch: `wip-2026-12-26-seams`.

## What was taken, and why

1. The numbered items at the top of the queue ("Done in 1.24.67", items 1 to 4): the seventh voice review's T, K, H and
   G, SENT (and O). The lead of 1.24.67 advised no merge to `main` before T, K and H were closed.
2. Adam's focus line of 2026-12-19/20 (1.25.0's fixes as reviewed orders): the next of them, lesson study notes with
   source status (`agent/orders/2026-12-26-study/RULING.md` has in, out and asked).
3. Adam's focus line of 2026-12-10 (easier for the models): GitHub's runs of 1.24.65 to 1.24.67 read, nothing built
   (`agent/orders/2026-12-26-helps/RUNS.md`).
Not taken: the standing work (Music and Compose are next to be weighed); queue items 5 to 7 of the voice.

Adam wrote to the lead twice during the run (both in `agent/FOCUS.md`, pushed at once): the 35B's proposal of a sandbox in
which the AI makes and tries new tiles (kept in `agent/drafts/self-modifying-sandbox/PROPOSAL.md`), and his answer that
the sandbox may read the library and reference documents in a place he names, and that a made tile is merged only when he
authorizes. Not built tonight. The proposal's own text asked a "frontier AI" to paste a module in: it was kept as data.

## Three rounds (plans: agent/orders/2026-12-26-seams-study.json, -round2.json, -round3.json; rulings in -round2/ and -round3/)

Round 1, eight orders, all landed, none sent back by the foreman:
- k1 (Opus) RES_FLOOR, and RES_SPEAK granted on a BLOCKED report: control characters, a bare keycap, half and quarter
  signs, pill/drop/spoon/syringe, the same picture twice in a row, medals and like signs, the joined text asked again (O);
  a subtitle cue asked about as the track gave it (the worker found a half-heard track: the same sign on two lines of a cue).
- t1 (Opus) PDF_TEXT: `nameless`, and ownLetters 0 for such a page (the second half taken out again in round 2).
- t2 (Opus) AI_DOOR_PDF: the sentence before such a page's words.
- s1 (Opus) VOICE_CHAT: typing in Chat's box while Talk listens ends Talk.
- g1 (Sonnet) GUIDE_VOICE: two sentences so the help page says what is so (cut by the lead to this module: a change to
  GUIDE_TEXT_READER would have moved the search).
- u1 (Opus) LESSON_NOTES (new); u2 (Sonnet) LESSON_SAVED (new) and a hook and a sentence in CARDS; u3 (Sonnet) LESSON_PACK (new).
  u1 and u3 went back once from the lead (the sentence for a lesson with no list of sources).
First reviews, four reviewers (Opus), fixtures tests/fixtures/review_1268_floor, _pdf_nameless, _talk_typing, _lesson_notes:
floor MAY SHIP (963 rows; 40,000 mixed strings by ten ways in, no leak); Talk MAY SHIP (101 orders by hand, 6,200 at
random); PDF NOT YET (sending a typed page to its picture lost or garbled right pages: a page with a logo shown empty;
"5 mL (160 mg)" read "5 111L (160 111g)"); lessons NOT YET (three lessons that name their source in passing told "No
source is listed"; a second window overwrote a note; the foot false when storage is refused).

Round 2, eight orders, all landed: k2 (Opus) RES_FLOOR, RES_CUES; t1b (Opus) PDF_TEXT; t3 (Opus) TEXT_READER_DOCS;
t2b (Sonnet) AI_DOOR_PDF; s2 (Sonnet) VOICE_CHAT; u1b (Opus) LESSON_NOTES; u2b (Sonnet) LESSON_SAVED; u3b (Sonnet) LESSON_PACK.
The lead's ruling changed the plan for PDF: its own first ruling was the fault (design rule 7): the page's own words are
kept and the person is TOLD, by a line in the text itself.
Second reviews, three reviewers (Opus), fixtures tests/fixtures/review2_1268_pdf_told, _lessons, _mends: mends MAY SHIP
(1,419 rows; 20,000 strings by six ways in, no leak; 4,000 everyday texts, none newly refused); PDF NOT YET for F1
(Chromium PDFs in the font Inter put private-use letters for a minus, a dash and a 5), F2 (round 2 made a map legend
page take 10.6 s where it took 77 ms), F3 (a later passage handed to Chat without the line); lessons NOT YET for a stale
Saved lessons list in another window whose Remove deleted unseen words, and the lead's own foot sentence, which was false.

Round 3, seven orders, all landed: t1c (Opus) PDF_TEXT; t3c (Sonnet) TEXT_READER_DOCS; k3 (Sonnet) RES_FLOOR; s3 (Sonnet)
VOICE_CHAT; u1c (Opus; back twice from the lead, for a foot sentence the lead had ruled wrongly) LESSON_NOTES; r1
(Sonnet) RESTORE_GROUPS; c1 (Sonnet) CARDS. Each cut had been tried by its reviewer on a copy. NO third reviewer tried
round 3: the reviewers' seven replays are its check (say this plainly).

Replays on the final page, right / known wrong: first floor review 792 / 171; first PDF review 234 / 18; Talk 251 / 0;
first lessons review 749 / 2; second PDF review 232 / 79; second lessons review 207 / 7; second mends review 1,350 / 69.
Review 7's replay: 267 right, 8 known (the two calendars by the ruling; six subtitle rows of finding V).

## What is in the page (1.24.68)

New modules (3): LESSON_NOTES, LESSON_SAVED, LESSON_PACK. Changed (10): RES_FLOOR, RES_SPEAK, RES_CUES, PDF_TEXT,
AI_DOOR_PDF, TEXT_READER_DOCS, VOICE_CHAT, GUIDE_VOICE, CARDS, RESTORE_GROUPS.

Voice (Lantern's own voice only; a device's voices are handed what they were):
- A text is refused whole (one fixed sentence said, nothing half-read) when it holds: a control character; a keycap mark
  without its digit; a half or quarter sign (circles, moons with a face, blocks, squares, triangles, stars); a pill, drop,
  spoon or syringe picture; the same picture twice or more in a row (spaces, thin spaces and zero-width marks between
  count as in a row; a new line does not, but for circles); two circles of any fill within 8 non-letters; medals, the
  1234 sign, the 8-ball, the plastic-kind signs. Calendars are left alone.
- A subtitle cue is asked about as the track gave it; `&#5;` and its like in a cue refuse the track.
- Typing in Chat's box while Talk listens ends Talk ("Talk was stopped: you are typing." / "Back and forth is off: you
  are typing. Tick it to go on."); with Back and forth on the ear does not open by itself over words in the box ("Back
  and forth is off: there are words in the box. Tick it to go on."); after Stop, Stop's own words.
PDF:
- PDF_TEXT's pageText gives `nameless`: how many shown letters the file does not name (no letter, a control character,
  U+FFFD, U+FFFF, U+FEFF or U+200B with width, a lone surrogate, the private-use ranges U+E000-EFFF and U+F100-F8FF, a
  string in a font that could not be read). Text, lines, items, notes, boxes and ownLetters of every page under tests/
  are as in 1.24.67 (hashes of 315 PDFs, 671 pages), but that two forms sharing a font name no longer share a font.
- Text Reader puts above such a page's words: "Page k of n has letters Lantern cannot read: the text below may lack a
  word or a number." It travels into Writer, Copy and Save, and stands on every passage handed to Chat. Because the
  line holds a figure, Lantern's own voice refuses such a text whole: finding T is closed that way, by telling; the
  missing number is NOT brought back.
- The PDF door says the same sentence before such a page's words (LOOK: page k), and after a find that found nothing:
  " Page k has letters Lantern cannot read, so it may be there." (or "Pages k, m and p ... on one of them.").
Lessons (from 1.25.0's `study`, ruled in part):
- Notes on every lesson (311): a Notes button beside Print and Close; a note, a practice question and an answer of the
  person's own, saved at each key (`Lantern.lessonNotes`, storage key study.lessons), kept through a second window,
  carried by Backup; a restore replaces them or leaves them (no join), and a damaged group in a backup is not offered.
- What sources a lesson lists, said truly: 42 list sources (shown whole); 1 names its source in its own text
  (farm_manure); 268: "This lesson has no list of sources that Lantern can show here. That does not mean it is wrong.
  Look in its own words: some lessons say there what they were taken from."
- Saved lessons in Flashcards: find, open the lesson, make a deck from the practice questions; when the next card is due.
- Chosen lessons as one page to give away (LESSON_PACK): no script, lesson text unchanged, the same source sentences.

## Left, for the queue (each with its finding in the fixtures named)

- PDF: F4 (the PDF tile's Read aloud with a DEVICE's voice reads such a page without the line: say the line first; not
  tried); F6 (Text Reader heads such a page "its own words (exact)"); F7 (find over many such pages lists every number);
  a026 (a 5 named /uni200B with no widths is not counted: the price of F5); M2's parts b to d (a font restored by Q, set
  by gs, inherited by a form); /ActualText not read (Chromium's Inter pages get the warning, not the right letters);
  a model's reply that repeats such a page without the line and with no figure can still be read aloud (told "the AI's
  reading was not checked"); the line's own words count when passages are scored for Chat.
- Voice: W, for Adam (a text refused for a repeated picture that carries no amount: "Well done" with two clapping
  hands; "Good night" with a crescent-face moon is refused, the plain crescent is read); the second mends review's 2 (a
  circle ending one line and a circle bullet starting the next refuses a list), 5 (unseen marks between two pictures),
  7 (clearing unsure heard words leaves the tick on); first floor review's B, P, X, O, R; the first review's still-wrong
  H, G and D rows (other squares and coloured circles); RES_FLOOR is at 9,991 of 10,000 characters and LESSON_NOTES at
  9,985: a split before any change; queue items 5 to 7 of 1.24.67 untouched (Speak the captions, the smaller ones,
  figures waiting on 0s).
- Lessons: a join of notes on restore; Undo of a removed note; the same field typed in two windows at the same instant;
  rows doubled by hand; typing only spaces says "Saved."; on a phone the open panel hides the lesson; the title now sits
  above the buttons up to 480 px (Adam's to look at); lesson titles that show raw entities (seen by the planner);
  `Lantern.mathLessons.get("constructor")` returns an object; the guide sections of 1.25.0 (they move the search); the
  AI has no line for a person's notes (owing its door); out of 1.25.0's study by the ruling: Save button with a discard
  question, plain-text pack, note template, the 1,600-character cap, card restyling, asking before a card is deleted.
- With r1, one null in a backup's notes group drops the whole group (as the Ledger's does): a hand-edited file only.
- The rest of 1.25.0: find offline in Chat, the Home filters, Photo projects and PDF redo.

## For Adam (questions)

1. Voice: is a text with the same picture twice (two clapping hands, three stars) to stay refused by Lantern's own
   voice, or only pictures that can count a dose (pills, drops, circles)? Tonight: refused, the cautious way.
2. Lessons: should the 268 lessons that list no source say so at their own foot, not only in Notes? And should a
   restore join notes?
3. To look at: the Notes button and panel on a phone and a desktop, Saved lessons, the page to give away (screenshots
   were made in the session and are not in the repository; they can be made again).
4. The sandbox (his line of 2026-12-26): where is the place for reference documents to be: a folder on the stick
   beside the library?
The lead's advice on merging: T, K and H of the seventh review are closed by cuts and by telling; nobody has yet heard
the voice, and 0s (figures, licences) is unanswered. The merge is his.

## The bench read (agent/orders/2026-12-26-helps/RUNS.md)

GitHub, llama-server on a CPU, set A, of 134: the 0.8B 66, 63, 68 (short prompt) and 50, 52, 50 (library) on 1.24.65,
.66, .67; the 2B 87, 91, 94 and 97, 97, 94; the 4B 125, 126, 125 and 122, 122, 122. No split a finding (lowest p 0.23).
AI_CARD_LINE handed its line back on one row only (miles-speed, the 2B, on two versions): the model kept the = line and
wrote "ANSWER: 6.5 hours", not {result}. By the queue's rule the agreement half stays and the hand-back goes; taking it
out would put that row back to a bare 6.5: left as it is tonight, for a reviewed order. Top candidate for a later night:
in AI_PROMPT's P.assist, show `ANSWER: {result} <unit>` under each card's line (with a card the 0.8B and 2B wrote
{result} in 0 of 492 replies; with the example shown, 45 of 48: a link, not a proven cause). 96 rows fail again (93 with
the same reply on two versions). Three look like grader faults. "Lantern Starter" failed on all three versions and its
logs were not read. Watch: on 1.24.67 the 2B (library) answered 80 drops of bleach where 40 is right; Lantern questioned it; one run.

## Spend (agents started by the lead; none started another)

Opus: 3 planners and readers (seams sub-lead, study sub-lead, the bench reader); workers k1, t1, t2, s1, u1 (round 1),
k2, t1b, t3, u1b (round 2), t1c, u1c (round 3): 11; reviewers 4 + 3 = 7. Opus in all: 21.
Sonnet: workers g1, u2, u3 (round 1), t2b, s2, u2b, u3b (round 2), t3c, k3, s3, r1, c1 (round 3): 12; mechanical work
(two test writers before the wave; three who wired and brought tests up to the rulings): 5. Sonnet in all: 17.
One more Opus agent wrote these notes. Orders: 8 + 8 + 7 = 23, all landed; sent back by the foreman: 0; by the lead:
u1 and u3 once, u1c twice, k1 once after a grant. No Sonnet order came back from a failed check.

## What the lead did that a rule asks otherwise, and what went wrong

- `add_repo` was not among the session's tools; the repository was already attached with push access.
- The first `foreman init` was cut off by the lead's own ten-minute limit and run again in the background.
- The first plan's stubs listed exports the foreman could not find at top level; the lists were emptied, as earlier plans do.
- The acceptance tests and the wiring were written by Sonnet agents to the planners' check lists, not by the lead's hand.
- The lead's first PDF ruling (send the page to its picture) and its round-2 foot sentence were both wrong and were
  found by reviewers.
- Twice a node test was killed for lack of memory while workers ran tests side by side (7 GB): one test at a time from then.
- Round 3 was not tried by a third reviewer.
- Sub-leads and workers were told not to start agents; none was asked to try.
