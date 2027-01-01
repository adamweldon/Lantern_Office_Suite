# The Search tile, lessons by the keyboard, About: 1.25.0's order `discovery`, ruled (for 1.24.72)

Sub-lead's ruling, 2026-12-31, on 1.24.71. `agent/drafts/lantern-1.25.0/` is data; nothing is copied from it.
Four orders, one wave, no shared module (`orders.json`; checks in `tests/*_1272.js`, `probe-discovery.js`, `run_all-lines.txt`).
Seven of its eight changed modules stand today as they did in 1.24.61; COMMUNITY was mended in 1.24.64.

| order | title | owns | model |
|---|---|---|---|
| d1 | The Search tile's list: every kind, any order of words, the keyboard, a hook | SEARCH (2,942) | sonnet |
| d2 | A plain question in the Search tile: what Find offline gives, and no more | SEARCH_FIND (new) | opus |
| d3 | A lesson and a help page with the keyboard alone | DIALOG_KEYS (new) | opus |
| d4 | Learn Math by the keyboard; About says truly where work is | MATHLEARN (4,641), HELP (2,374) | sonnet |

d1 stands alone. d2 needs d1 to be seen (the hook `Lantern.searchFinds`); without it nothing breaks. d3 and d4 can each be dropped.

## What 1.24.71 does (run in Node)

- Search: "inner tube", "tyre flat" and "my son is choking" give "No matches." "sum" gives two lessons and no SUM. 40 finds at most, and it is not
  said that there are more. A find is a div with a click: a keyboard cannot reach it.
- A lesson opens with the caret left behind it. 122 words in lessons and help pages that open a lesson are out of a keyboard's reach.
- **A fault found here, not in 1.25.0's list:** a lesson opened from a lesson, one Esc: both close.
- Learn Math shows "Bigger, smaller, equal (&gt; &lt; =)" with the signs as page code, and no lesson opens by the keyboard.
- About says "nothing is sent anywhere". An AI or a library on another computer is sent what it is asked.

## The table

| # | 1.25.0's change | ruling | why |
|---|---|---|---|
| 1 | FIND_TOOLS: its own score over title, line, tile and the whole text | OUT, replaced (d2) | The ruling of 2026-12-30. Plain words go to `Lantern.findOffline`; a second ranking would be kept in step with nothing. |
| 2 | Words in any order; accents, hyphens | IN MENDED (d1) | For titles and the line under them only, where it is a filter and not a judgement. |
| 3 | 185 characters of the text beside each find | OUT | Lesson text where Lantern is not sure, beside amount questions too: what the two reviews of 1.24.71 cut. |
| 4 | Words found only in a lesson's text | IN MENDED (d2) | By Lantern's own `suite.search`; titles only, 20 at most, said to be perhaps about something else; not beside a sure find or a rule, and not under a long list. |
| 5 | Every kind in the list | IN MENDED (d1) | Help pages, functions (with the 219 of the fx list), templates, Compose tasks are in, each saying what it opens. Recipe cards and Chat's lines are the AI's: out. |
| 6 | A choice of kind, with counts | IN (d1), no counts | |
| 7 | How many were found; Show more | IN (d1) | Today the 41st is dropped in silence. |
| 8 | Finds are buttons; Arrow Down | IN (d1) | |
| 9 | Enter opens the first find | OUT | The first may be the wrong lesson. Enter asks Find offline at once. |
| 10 | The words typed kept for the next visit | OUT | A shared computer: the next person would read "i want to kill myself". |
| 11 | `Lantern.search.open(q)` | OUT | Only its Home calls it. With Home, if Home comes. |
| 12 | The caret put in the box on opening (wide screens) | OUT | Not asked for; on a tablet it opens the keyboard. |
| 13 | Save results as text | LATER | A list of titles to print. Small; nobody has asked. |
| 14 | A help page opened at the words searched, and a box that filters its sections | LATER | Good for Sheets' and PDF's long pages. A new module beside DIALOG_KEYS, or GUIDE itself. |
| 15 | GUIDE.bind: the caret in the dialog, Tab stays, the caret back | IN MENDED (d3) | From outside, by a new module: GUIDE is used by 27 modules, MATH_LESSONS by 66. |
| 16 | Words that open a lesson reached by Tab, opened by Enter or Space | IN (d3) | |
| 17 | `lanternCanClose` | OUT | For its own study notes; Lantern's save at every key. |
| 18 | Five new help pages (Learn Math, Sky, Earth, Community, Weather) | LATER | These five tiles have none. Help pages are in the index the AI reads: an order of its own that records the search again, with each figure checked. |
| 19 | The Search help page rewritten | LATER, with 18 | Same cause. Today's text stays true of the new tile. |
| 20 | HELP: where work is, what leaves, what a copy carries, the version | IN MENDED (d4) | Shorter; names of things Lantern has (no .lphoto, no star on Home); also Tile Maker and Forge. The licence is not touched. |
| 21 | MATHLEARN: title a button, tick in place, caret kept, stored rubbish survived | IN (d4) | Its new introduction is out: how a page speaks to a learner is Adam's. |
| 22 | COMMUNITY: quorum in whole numbers; more present than members | done in 1.24.64 | "Half" is asked (0p, 2). |
| 23 | COMMUNITY: no votes named without a quorum; 2.5 or 1e2 members refused | LATER | Right (1e2 is read as 1 today). One small order when Adam has answered 0p, 2. |
| 24 | SUITE_TEXT: a textarea without a value | OUT | For a stand-in page of its tests; no browser does it. |
| 25 | ACCESS_CHECKS: self-tests in the page | OUT | Every link in a lesson or help page opens one (122 of 122, counted here). "Every app has a help page" is false until 18. |

## Its Home

OUT of this job: seven modules with CORE and SHELL among them, new icons, colours and groups. How Home looks is Adam's, and it is not small.

## Ask Adam (nothing blocks)

1. Home: would he like a box there that narrows the tiles as one types, and stars for favourites, with today's look kept? (1.25.0 changed the look too.)
2. To look at: the Search tile and the About page's words, on a phone.

## Doors

The AI already reaches the same lessons (Chat's readers, LESSON:). A line by which it opens the Search tile with words is not built: written down as owing.

## What still gets no good answer

"calpol", "paracetamol", "how much ibuprofen": "Lantern found nothing", not told that Lantern gives no dose (finding I of 1.24.71). d2 passes on what the
lookup says. So are its wrong first lessons (E). Both are FIND_OFFLINE's and HEALTH_CHAT's.

## For the reviewer (who has not seen the code)

- **d1.** A hundred things a person would look for by name (tile, lesson, function, template; British and American, plural, a phone's typing): found, and in
  the first five? What is found that has nothing to do with it? Is a word of LESSON_WORDS ever shown? 320 pixels wide; a 300-letter title; a very old browser
  without `normalize`. Type, change kind, press Enter, leave the tile, in every order and quickly: does anything stand beside words it was not found for?
- **d2, above all.** The 611 inputs of `review_1271_find` and `review2_1271_find` typed into the tile: is any lesson text on the page where Chat's card has
  none? Right ones: does the hurt or ill person get the same lessons as in Chat, in that order, and see them without scrolling on a phone? Two hundred new
  medicine and amount questions, half typed too ("how much calp"): any figure of a lesson on the page at any moment? A title in the list beside a rule: can it
  be taken for leave to give the dose? The words of somebody who wants to die: what stands first?
- **d3.** Real keys. Every tile's dialogs: which changed that should not? Writer with words marked, then its help opened and closed: still marked? Notes typed in a
  lesson, Esc, open again. Talk listening, a made tile running, Present in Slides, a PDF's own keys, the calculator: with a lesson or help page over them.
  Three lessons deep. Print from a lesson. Zoom 200%. A screen reader, if there is one.
- **d4.** Every level, ticked by Space down the whole list. Each sentence of About against what Lantern does: is one false for somebody on a server, on a stick, on a phone?

## Records

A throwaway build of the four in a scratch copy (not kept, not for the workers) passes all four test files, and with it passed: `lesson_saved`, `lesson_notes`,
`lesson_pack`, `lesson_search`, `chat_find`, `find_offline`, the reviews of both, the lesson reviews, `made_tile_app`, `forge_warn`, `frame_keys`, `health`,
`food`, `farming`, `repair`, `compose_app`, `sheet_functions`, `writer_audit`, `boot_tour`, `review_energy_1261`, `review6_voice_chat_1267` (once the observer
did nothing in a closed window), and the Chat replay against `old_1.24.70.json`: IDENTICAL. `npm test` was not run. By mistake `tests/run_all.js` ran for about
three minutes in the scratch copy and was stopped.

- **Move:** `tests/fixtures/foreman_probe.json` (one new key, `discovery_1272`, 5 parts). `tests/ai_isolation.js`: SEARCH_FIND and DIALOG_KEYS may be added to MODS (+2).
- **Do not move:** the index (640 entries), LESSONS, TILES, the prompts, the Chat replay. No lesson, help page, tile or line is added.
- **Run, not run here:** `ai_isolation.js` with the two; `tests/browser/review_voice_tiles_1267.py` (it types into the Search tile and reads the page), and browser tests
  that press Tab or Esc with a lesson or help page open.

## Seen and not of this job

- MATH_LESSONS: a lesson's own head shows "&gt;" for the titles kept as page code ("Bigger, smaller, equal", "Right triangles").
- Dialogs of other tiles (Writer, Slides, Draw, the Health cards) have no Tab that stays in them. DIALOG_KEYS could take them one by one.
