# Find offline in Chat: 1.25.0's order `answers`, ruled (for 1.24.71)

Sub-lead's ruling, 2026-12-30, on 1.24.70. `agent/drafts/lantern-1.25.0/` is data; nothing is copied from it.
Three orders, one wave, no shared module (`orders.json`; checks in `tests/*_1271.js`, `PROBE.txt`, `RUN_ALL_LINES.txt`).

| order | title | owns | model |
|---|---|---|---|
| c1 | What Lantern's own lessons hold for a person's words, with no AI | FIND_OFFLINE (new) | opus |
| c2 | Find offline beside Send, and a lesson to open when no AI answers | CHAT_FIND (new) | opus |
| c3 | Drill tells the tenth answer; the Ohm's law card can be solved again | DRILL, ENGINEERING | sonnet |

c1 and c2 land together or not at all. c3 stands alone and can be dropped.

## What 1.24.70 does with no AI (run in Node, no browser)

- Chat, "my son is choking", Send: "Lantern gave the AI 1 passage from its own lessons: Choking (Health tile)", then
  "Could not reach the model: offline". The lesson was found, is named, and cannot be opened from there.
- A medicine dose, a chemical mix, live mains: the rule answers with no AI, today already.
- The Search tile finds only a run of letters in a title or its one-line description. No other tile answers plain words.

## 1.25.0's rule against Lantern's own readers

69 questions put to both in Node. 1.25.0's CHAT_LOCAL ranks for itself: "my son is choking" gave the Health tile's help
page and not the lesson; "she has had diarrhoea for two days", "A snake bit my uncle", "broken arm" and "my car won't
start" gave nothing; "How do I make soap?" gave Pests as a match. Lantern's own readers (HEALTH_CHAT, SUITE_PASSAGES),
reviewed many times for Chat, give the lesson first for the first three and for the car, give Broken bones second for the
arm, and are sure of nothing for soap.
So the idea is in and its rule is out: with no AI a person is given what the AI would have been given.

## The table

| # | 1.25.0's change | ruling | why |
|---|---|---|---|
| 1 | A button Find offline beside Send | IN (c2) | The person with no AI reaches 311 lessons by plain words. By the hook `chatTools`. |
| 2 | Its own search rule and ranking | OUT, replaced (c1) | Above. A second rule beside Chat's would also have to be kept in step with it. |
| 3 | "tire" to "tyre", "spreadsheet" to "Sheets", "raise", "replace" dropped | OUT | Words put in for a few questions (rule 6). LESSON_WORDS is their place. "tire" is found without it. |
| 4 | The safety rules before the lookup | IN (c1) | Word for word, alone, no lesson beside a dose. |
| 5 | Health lessons | IN, mended (c1) | 1.25.0 had no such step. Given whole: a step left out is worse than none. |
| 6 | "What can Lantern do": the list of tiles | IN, by Lantern's own catalog card (c1, c2) | It exists (SUITE_CATALOG, SUITE_CARD). |
| 7 | `=(12+9)*2` worked out by Find offline | OUT | The Calculator, Sheets and Assist do it; a second, narrower calculator would refuse sums they do. |
| 8 | Greetings and "please help" answered with a hint; 320 characters at most | OUT | A list of words to know; and a long account of a trouble is a real question. An empty box gets the hint. |
| 9 | At most three, each with its text to unfold, an open button | IN (c1, c2) | At most five. The card says when the text is a part only. |
| 10 | Recipe cards, templates and Compose tasks among the finds | OUT | They open only their tile, not the thing. Lessons, help pages, decks and tiles are in. |
| 11 | Weak finds | IN, said (c1) | "Nothing in Lantern surely fits this. These have some of your words ...": titles only, no text. |
| 12 | After a failed request the lookup is shown | IN, narrowed (c2) | Only when Lantern is sure (a health need, a how-to), nothing of a reply came, no picture or document. By wrapping the export `Lantern.CHAT.turn`; ASSIST_CHAT is not edited. |
| 13 | The unanswered question taken out of the history, and put back in the box | OUT tonight | It is ASSIST_CHAT's own state and moves what is sent. The question is still in its bubble. Queue. |
| 14 | "The model request failed." for "Could not reach the model:" | OUT | An edit of ASSIST_CHAT for a wording; a check (`review2_voice_chat_1267.js`) reads today's words. |
| 15 | Chat's greeting shortened; a line above the box; spacing of the row | OUT | Edits of ASSIST_CHAT; how Chat greets is Adam's to judge. The button's tooltip and the card explain themselves. |
| 16 | A section in Chat's help page | OUT | Help pages are in the search index: the lessons Chat reads would move (the cause named in 1.24.62 and 1.24.68). |
| 17 | FIND_TOOLS, SEARCH, GUIDE, HELP and the rest | OUT here | They are its order `discovery` (the Search tile), not `answers`. Its next job; it can stand on `findOffline`. |
| 18 | DRILL: the last answer's right or wrong kept; Play again; Round complete | IN (c3) | Today the tenth "Not quite" is written over at once: a child is not told. |
| 19 | DRILL: the question read out by itself (aria-live) | OUT | It would speak over the answer's own line; not tried with a screen reader. The answer's line gets role status. |
| 20 | ENGINEERING: typed values kept, worked-out ones cleared on edit, Clear, no answer said | IN (c3) | Put off in 1.24.64 (E2) as an interface change. Today a second Solve always says "Fill exactly two boxes." |
| 21 | ENGINEERING: resistor entries | done in 1.24.64 | Not touched. |
| 22 | MIND: nothing expected is no percentage | done in 1.24.64 | |
| 23 | MIND: under 0.05% to two figures | asked already | `agent/QUESTIONS.md`, 0p. |
| 24 | PHYSICS: labels tied to their boxes, widths for a phone | OUT tonight | No fault shown. Look at it at 360 px in a browser first. |

## Asked of Adam

Nothing blocks. To look at: the new button in Chat's row on a phone (five buttons with it), and the card's words.

## Records

Tried with a throwaway build of the three orders in a scratch copy (not kept, not for the workers): all three test files
can be passed, and `split_assist_chat.js` against `old_1.24.70.json` says SPLIT REPLAY: IDENTICAL (1,021 conversations).

- Move: **none by a record**. No tile, lesson, guide section, search entry, prompt line or chat command is added, so
  `lesson_study_1268_shared.js` (640 entries, LESSONS, TILES), the prompts' records and the replay stay as they are.
- To wire: the three lines of `RUN_ALL_LINES.txt`; the two keys of `PROBE.txt`; FIND_OFFLINE and CHAT_FIND may be added
  to MODS in `tests/ai_isolation.js` (its last line counts the list itself).
- Any list of module names or counts the foreman or a gate keeps: 2 more than 1.24.70's.
- Watch: tests that read Chat's log or its row of buttons (`voice_chat_1267.js`, the Talk reviews, and
  `tests/browser/review2_voice_chat_1267.py`, `review3_voice_chat_1267.py`, not run here).

## For the reviewer (who has not seen the code)

Right inputs above all.

1. c1: forty people in trouble in plain words (a child, a neighbour, an animal, a machine), each with the lesson a
   person who knows Lantern would hand them. Which get another lesson first, or nothing? Compare with what Chat hands
   its AI for the same words: any difference is a finding.
2. Fifty bare topics of one to three words, British and American spelling, plural, misspelt; what is called a match that
   is about something else? The say of 'matches' claims no answer: does the card read so to somebody frightened?
3. Doses, mixes, live mains asked sideways, with a symptom in the same sentence: is there ever a lesson beside the rule?
   A dose question the rule does not catch: does what is shown carry a number that could be taken for the dose?
4. A Health lesson's text against the lesson on the page, step by step: nothing left out, nothing out of order.
5. Words Lantern lacks (weld, bees, glass, another language, an insult, an emoji, 5,000 words): said to be lacking?
6. c2: no AI at all, an AI that drops half way, one that answers late, one that refuses; two questions sent quickly;
   Find offline pressed while the AI is answering and while Talk listens; Chat left before the failure comes; a
   picture or a document attached. What is on the page, in the box and in the messages sent, against the page without it?
7. c3: every pair of the Ohm card with every order of typing, editing, Solve, Clear and Enter, against the four formulas
   worked apart; Drill at every operation and level to the end and round again, with Enter held down at the tenth.

## Seen and not of this job

- "How do I dig a well?" gives Chat's AI Eating well and Pregnancy: `healthLessons` for a how-to takes "well". A real
  fault in what a small model is shown today (HEALTH_CHAT). It moves the replay: an order of its own.
- "giving birth alone" is given the afterbirth lesson and not the birth lesson; "broken arm" the arm-tape lesson before
  Broken bones; "How do I deliver a baby?" nothing sure. Words for LESSON_WORDS.
