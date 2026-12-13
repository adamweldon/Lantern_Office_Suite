# Two messages Lantern sends back to a model (the lead's tenth job, 2026-12-12)

Adam's focus line of 2026-12-12 (`agent/FOCUS.md`), both parts about what Lantern says back to a model, both in
`agent/LAB.md` (L6 (d) and L7 (a)). Two orders, no module shared. Read `CLAUDE.md`: "How Lantern and the AI share
the work" (rules 3, 5, 6 and 7 above all), "Doors" (for v1) and "Evidence".

What both rest on (the lab's rows): **what a message offers last is what a small model writes.** A message is not a
place for a second way out, an example, or a line that is not for this question.

Rules of the classic script, for both: ES5 only (no arrow functions, `let`/`const`, template literals); no quote
character inside a regex literal (write `\x27` and `\x22`); every non-ASCII character in code written as a `\uXXXX`
escape (patch with a script that emits the backslash, then count the characters); every hook feature-detected; a
module droppable. Never a bench answer in Lantern: a change must serve every question of its kind.

## q1. A number not in the question: asked about in the lab's wording B

**Seen.** Where a model's formula uses a number that is not in the question, Lantern sends back

    Lantern questioned that: the formula uses 800, which is not in the question; if the person did not give it, ask with NEED.
    If the question does not give a number you need, reply NEED: <what is missing>.
    Otherwise reply again with corrected = lines and the ANSWER line only.

In the lab's test on 1.24.55 (the 9B and the 4B, 448 requests) these words kept 2 of 48 right replies: the model
answers with a NEED for the number it had just used. The lab's wording B kept 16 of 48, and all 57 made-up numbers
still came back as a NEED.

**The message now**, exactly (an ASCII apostrophe in "Lantern's"; three lines):

    Lantern asks: the formula uses 800, which is not in the question. How do we know it is right? Work it out with Lantern's functions if you can.
    If the question does not give a number you need, reply NEED: <what is missing>.
    Otherwise reply again with = lines and the ANSWER line only.

For several numbers: "the formula uses 2, 800, which are not in the question. How do we know they are right? ...".
The third line has no "corrected" in it: that is how Adam's line and the lab's file both give it (the lead's
decision, written in the report; the reply may be right as it stands, and the question says so).

**When.** Only when EVERY doubt Lantern has of the reply is one of AI_CHECKS's two reasons for a number that is not
in the question, as that module writes them today:

- `the formula uses N[, N...], which is|are not in the question; if the person did not give it|them, ask with NEED`
- `FN is given N for NAME[, and FN is given N for NAME], which is|are not in the question; if the person did not give it|them, ask with NEED`

N in the message is each number of those doubts once, in the order met (need-goats: "2, 800"). A doubt is read
whole or not at all (anchored at both ends). If any other doubt stands beside them (water-days: a line never used,
and the number), or the library's passages are in front of the model (the reason then says "or the passages", and
the closing lines are the QUOTE ones), the message is what 1.24.55 sends, to the character.

**What does not change.** The doubts themselves (AI_CHECKS is not owned and not edited); `rejected`, flags and
everything else the result carries; the note the person sees ("Lantern questioned this: ... Asking the AI
again..."); the count of rounds; `Lantern.chatOwn`'s rewriting of the NEED line on the way to the model in Chat
(it must still happen: the message keeps that line character for character so the rewrite finds it).

**How.** A new module, AI_QUESTION_SAY (stub already in the file): `Lantern.aiQuestionSay(doubts, opts)` -> the
whole message to send (a string), or null for "send what you would have sent". `doubts`: the list of reasons;
`opts.sources`: true when passages are in front of the model. It never throws and changes nothing it is given.
Under 2,500 tokens. In ASSIST_CORE (where `why` and `how` are put together for a questioned formula) and in
ASSIST_CHAT (the "one more turn with Lantern's reason" message): ask the hook first, feature-detected, inside a
try; use its string when it gives one. One small change in each; nothing else in those two modules.

**Check.** `node tests/question_say.js <candidate inner html>` ends ALL QUESTION SAY CHECKS PASS (on 1.24.55: 8
pass, 15 fail). The foreman probe's key `messages`.

**Older tests.** These hold the old words or script a model on them: `tests/chat_routing.js`,
`tests/bench_run9.js`, `tests/bench_run14.js`, `tests/review3_1247.js`, `tests/ai_layer.js`,
`tests/bench_1247.js`, `tests/bench_1268.js`, `tests/given_numbers.js`, `tests/review_12455.js`. Run each in your
scratch copy with the candidate in place. Where one fails only because the words sent are now the new ones, bring
its expectation up to date in the scratch copy, each change with a comment that says why (1.24.56), and leave a
patch of `tests/` for the lead (the dispatch message says where). A test that fails for any other reason is a fault
in the candidate.

## v1. A dissolve that names the clip blended from: the line for this block

**Seen** (`tests/fixtures/door_rows_1255_dissolve.json`; `agent/LAB.md`, L7). "In my video, move the arrival clip
to the end, and blend the vows into the dance over 2 seconds." The 35B, the 9B and the 4B all wrote `move 1 to 3`,
`dissolve 2 2` (naming the clip blended FROM; the line names the clip blended INTO). Lantern said: "clip 2 has no
clip right before it to blend from (the clips that have one: 3, 1); for the start of the film the line is fade in
<seconds>." The 35B wrote `dissolve 3 2`. The 9B and the 4B wrote `fade in 2 2`.

**The message now**, for `dissolve X S` where X is found and is not a picture clip with a clip right before it.
It always begins as before: `<X as Lantern names it> has no clip right before it to blend from`. Then:

1. **The line for this block**, when X is a picture clip, a picture clip Y lies right after it on its track (in
   the copy as it stands when this line is tried), Y has its number as Lantern showed it, and Lantern would carry
   out `dissolve Y S` here (S at least a frame and no more than the blend may take between X and Y). Then:
   `; to blend clip X into clip Y the line is: dissolve Y S`. X and Y by the numbers Lantern showed; S as the
   seconds the model wrote, in the form the door reads back (2, 1.5). The list of clips is not given beside it.
2. **Otherwise** the list as before, ` (the clips that have one: 3, 1)` when there are any, and the message ends
   there.
3. **Fade in, only for the start of the film, and then last.** Only when the question itself is about fading the
   film in: it says "fade in", "fades in", "fading in", "fade ... in" with a few words between (the word "in",
   never "into"), or "from black"; and X is the film's first picture clip. Then, after 1 or 2:
   `; to bring the start of the film up from black the line is: fade in S`, with S as in 1 (never `<seconds>`).
   "Start", "beginning" or "opening" alone is not such a question ("Start with the street and blend it into the
   garden"), nor is "fade the street into the garden", nor "fade out". If the command cannot see the question,
   fade in is not offered in this message at all.

Nothing after the handed line but the full stop the plan builder adds: see how the plan builder and
AI_DOOR_HEADER treat a message that hands a line, and leave the handed line the last thing said.

**What does not change.** Lantern mends nothing by itself: `dissolve 2 2` is still refused, `fade in 2 2` is still
refused. A dissolve that can be done is done as written, whatever the question says. Every other command and
message of the door. Names and numbers mean the thing as Lantern showed it, whatever the lines before did.

**Rule fixed beforehand by the lead:** the reading of "is the question about fading the film in" is tried by a
reviewer with questions of its own. If it is still wrong after a second review, part 3 is taken out (fade in is
then never offered in this message) and parts 1 and 2 stay.

**Check.** `node tests/door_dissolve_say.js <candidate inner html>` ends ALL DOOR DISSOLVE SAY CHECKS PASS (on
1.24.55: 7 pass, 18 fail).

**Older tests.** `tests/ai_doors.js` holds the old words in one line ("a blend into the first clip is refused
..."); the door reviews' replays (`tests/review*_doors*.js`, `tests/door_rows_*.js`, `tests/review_12455.js`) may.
Run them in your scratch copy; bring an expectation up to date only where the words sent are now the new ones,
each with a comment that says why (1.24.56); leave a patch of `tests/` for the lead.

**Round 2 (after the workers' reports).** The handed line is written after "the line is: " with the colon, the
door's own form: AI_DOOR_ACT then puts "(the lines after it were not tried)" in front of the message, not after the
handed line. Where no line is handed, the door's own list of lines follows the message as it does for every other
refusal: that is AI_DOOR_ACT's, and is left. The lead's test line for the Moon's 1.623 was wrong (its one doubt is a
number not in the question) and is mended.

**Round 3 (after the first reviews).** v1's reviewer: 324 cases, 55 wrong. The lead's decisions:

- **Part 3 is taken out now, not narrowed.** Fade in was offered, last, for 46 of 92 questions that do not ask for
  the film to be faded in ("Fade in the second clip", "Fade the music in over 2 seconds", "Add a fade in between the
  street and the garden", "Don’t fade in; ..."): the words the lead's own specification named cannot tell them
  apart. Fade in is never offered in this message; the question is not read; `FADEIN` and `FADENOT` go.
- **Part 1 only where X can only be the clip blended from:** no picture clip on X's track starts before X (X is the
  first on its track in the copy as it stands). A clip with a gap before it may be the clip meant to be blended
  into, and is given no line (the reviewer's "Blend the street into the garden", `dissolve 2 2`, across a gap).
- **The seconds handed are the seconds tested:** round S as it will be written, then ask whether Lantern would carry
  out `dissolve Y <that>`; if not, no line (the reviewer's 2.0165 handed as 2.02 and refused).
- **Part 2 ends on the line's own form:** ` (the clips that have one: 3, 1); the line is: dissolve <clip> <seconds>`.
  Without "the line is: " the door's list for the question follows the message, and for a question that says "fade
  ... into" that list is fade in and fade out. With no clip that has one, the message ends at "to blend from" as
  before.

q1's reviewer: 271 cases, 4 wrong, all in Chat with passages in front of the model (Chat passed `sources: false`
always). Mended in ASSIST_CHAT: sources is true whenever Chat has given passages, a catalog, or anything numbered
`[n]` in the conversation; in doubt, the old message.

**Round 4 (after the second reviews).** v1's second reviewer: 510 cases, 8 wrong, one cause: a clip first on its
track can still be the one meant to be blended INTO when a title or a picture on another track plays before it
("Blend the title into the street", `dissolve 1 1`, the street starting at 3 seconds). So a line is handed only
where X starts the film (it starts at time 0): nothing can play before it, and it can only be the clip blended
from. q1's second reviewer: 140 cases, 2 wrong (a PDF page sent by LOOK is not "passages" to Chat's record, and
wording B went). The lead's ruling: wording B was measured on a question and a first reply only, so in Chat it goes
only when Lantern has sent the model nothing else in this turn and Chat's record holds no passages; the look over
the messages' text for "[1]" or "LIBRARY" (13 right cases lost to a person's own words) is gone.

**Round 5 (after v1's third review): the handed line is taken out.** The third reviewer: 124 cases, 4 wrong: a
picture laid over the film's first clip also starts at time 0 ("Blend the logo in over the hall", `dissolve 2 1`,
was handed `dissolve 3 1`: the logo into the badge). Three reviews, three new films in which Lantern's line named the
wrong clip: by this project's rule the plan was wrong, and Lantern is not surer than the model here. The lab's
request allowed for it ("or end at"). The message for every `dissolve X S` that has no clip right before X is now:

    <X> has no clip right before it to blend from: dissolve names the clip that is blended into, from the clip before it (the clips that have one: 3, 1); the line is: dissolve <clip> <seconds>

and, with no clip in the film that has one before it, `<X> has no clip right before it to blend from` as before.
No question is read, no clip is chosen, no seconds are filled in. `noBlend` goes; what stays is words.
