# Queue

What to do next, in order, and what has been done to each tile. Update this
file in the same commit as the work. Read `CLAUDE.md` first.

## Next, in order

**The foreman way (2026-12-07).** Adam: one lead (Fable) plans, integrates and
publishes; Opus workers do the orders inside its session (`LANTERN_LEAD.md`,
`tools/PLAYBOOK.md`). What is below is still the order of the work; a "lane"
in it now means a kind of order.

**Done in 1.24.73: THE PLANNER READS A TIME, CHANGES AND REPEATS AN EVENT, keeps jobs to tick and reminds while Lantern is open; a Photo project keeps every layer, and a changed picture is not lost by opening another; Find offline shows no lesson text beside more of the questions that ask a dose; the rest of the keyboard; large figures whole; a small model is handed the finished ANSWER line** (Adam's focus lines of 2026-12-10 and 2026-12-19/20, this queue's (1) in part, (3), (5) and (6) in part, and the standing work's Planner and Clock; `agent/reports/2027-01-01-1.24.73.md`; the plan `agent/orders/2027-01-01-eight.json`; the rulings `agent/orders/2027-01-01-{helps,photo,planner,mends,amount}/RULING.md`; the sheet `agent/tiles/planner.md`). In the page: PLANNER_DATES, PLANNER_DAY, PLANNER_JOBS, PLANNER_JOBS_VIEW, PLANNER_BELL, PHOTO_PROJECT, PHOTO_KEPT, FIND_AMOUNT, ANSWER_FIGURES (new); PLANNER, GUIDE_WORK, PHOTO_DOC, PHOTO_FILES, PHOTO_MENUS, PHOTO_TILE, FIND_OFFLINE, DIALOG_KEYS, AI_CARD_FILLED (changed). Owed, in order:
- **(1) HEALTH_CHAT's reader: a hurt or ill person gets another lesson first, or none.** A split first (18,983 characters), then an order and a reviewer of its own; it feeds Chat's AI and moves the replay. In it: C (55 of 125: "my wife collapsed and has no pulse" gives Checking the body) and H ("how do i mix chlorine for a well") of `review_1272_search/`; E, F, O and T of the 1.24.71 reviews; "my brother took an overdose" finds nothing; 49 hurt or ill rows with titles only ("he is not breathing how many pushes", `review2_1273_amount/`, "Seen").
- **(2) Read GitHub's bench of 1.24.73:** the ANSWER line of the five questions in `agent/orders/2027-01-01-helps/RUNS.md`, section 2, and how many second askings went. Does a model now write the ANSWER line alone and leave out the sum? Then the row fails. If wrong numbers are still typed, the next step is Lantern's number put over the model's, for replies whose = line is the written one. From the same file, rows that fail on both versions in five or six of six jobs: doors-host-guesses, make-road-horizon, make-sheet-excel, cups-two-coins, code-st-tank-fill, make-music-orchestra.
- **(3) 1.25.0's next: PDF** (the other half of its order `media`: PDF_VIEW and GUIDE_PDF); its Home, if Adam says so (0x, 2). Left of Photo, for later: a picture read while a box is open is dropped (18), the menu bar's listener (26), GUIDE_PHOTO with the other help pages (27).
- **(4) The Planner** (`tests/fixtures/review2_1273_planner/`, then `review_1273_planner/`):
  - **first, its "?" page,** which the AI reads too: it is 1.24.72's, and still says that deleting a repeating event "removes the whole series (it asks first)", which is no longer so. Rewrite it from "How events and jobs work" in the tile (GUIDE_WORK), with the search's record moved: an order of its own. The suites that see it: `energy_bill_card.js`, `review_energy_1261.js`, `review_lesson_notes_1268.js`; the OWED rows of `planner_events_1273.js` and `planner_jobs_1273.js` go back to holding its words;
  - C: a day taken out is back without a word after some moves of a whole series (49 of 283): say "Days taken out may be back.";
  - D: Monday to Friday moved to a weekend from the series' first day starts on the Monday without a word (2);
  - B is mended and its six rows in `moves.json` are still marked known; 22 rows print "mended: make this row a check": move the marks;
  - E, 18 probes still given a time ("9am meeting is off"); of the first review E (9 right times unread), I (a last day is not moved with its series) and the small ones without a letter;
  - how much is to be read from the words at all: when Adam answers (0y, 3).
- **(5) The Planner's next three, from its sheet:** a calendar file (.ics) out and in; its door (LOOK at a day, a week, the jobs; lines to add, move, tick), with AI_PLAN split first and its faults of dates mended; Clock's named countdowns that go on in other tiles. Then a Join of events, jobs and the reminder on restore, and paper.
- **(6) Find offline, what the reviews left** (`review_1273_amount/`, `review2_1273_amount/`): D, lesson text beside 54 of 141 amounts in the harder set, and C, 4 of 21 where a mishap is told with the amount; A of the second and E of the first, amounts not told that Lantern gives no dose ("how much quinine"); B, F and G, the sentence beside what is not of health ("how much cake for 20 children"). Any change is counted both ways again, and the limit is the same: 2 in 100 hurt people losing text.
- **(7) The keyboard** (`review_1273_keys/`): B, keys with Ctrl act on Photo and Video behind a lesson (Ctrl+C copies nothing, Ctrl+Z undoes in the picture): an order of its own; C, the Calculator's caret after Esc (CALC); D, the caret near a redrawn list after a change of window; F, Space on the graphics-card card; G waits for the first tick box in a lesson.
- **(8) Figures** (`review_1273_figures/`): A, a cost that does not end at two decimals loses its cents from 1,000 up (95 of 441): an order where the card says that it is a cost; with it the currency the question names, and "1 hours". `=27/4.5 = 6` read as a comparison is a reader of replies: an order of its own.
- **(9) What the 1.24.72 block below still owes stands:** its (2), h2, when Adam answers; its (4), Search; its (7), the closed frame.
- **(10) The next tile to weigh: Ledger and Invoice** (`agent/CAPABILITIES.md`, the table); and Music's eight candidates (`agent/tiles/music.md`) to choose from and build.
- **(11) Full: a split before any change** (of 10,000 characters): PLANNER_DATES 9,966, FIND_AMOUNT 9,955, PLANNER 9,949, PHOTO_PROJECT 9,948, PLANNER_DAY 9,934, DIALOG_KEYS 9,907, PLANNER_JOBS_VIEW 9,429, PLANNER_BELL 9,149.
- **The foreman** (eight orders in one wave, all landed, none sent back by the foreman; one `integrate`). Learned:
  - Eight orders in one wave with one `integrate` works. Every mend was a scratch round on a merged scratch build, made again each time by a small script (`remerge.sh`: the owned files over the base, then the build), so that the reviewers always had one whole page.
  - For a rule that touches hurt people: a limit set before the review, and a second reviewer whose inputs are written and frozen before the code is read. The first reviewer's cut had been made from its own inputs, so its "0 of 345" proved little; the second's 0 of 364 did.
  - A reader of words that is found wrong in new wordings each time is cut to read less, not taught more.
  - **At the start, fetch every branch whole:** `git fetch --unshallow origin '+refs/heads/*:refs/remotes/origin/*'`. The session's clone was shallow, the replays could not find older versions' commits, and the first whole test was lost (22 failed). The ten branches `LANTERN_LEAD.md` lists are no longer enough.
  - **Help text moves the search,** and the search is what Chat hands every model. An order that adds to a help page either has the search's record in it or keeps its words in the tile; run `energy_bill_card.js` and `review_lesson_notes_1268.js` before the whole test.
  - **Eight again next time, not twelve.** Twelve was to come when no order was sent back twice; k1 and p1 were.

**Done in 1.24.72: THE SEARCH TILE FINDS EVERY KIND and takes a plain question (what Find offline gives, and no more text); a lesson, a help page and Learn Math by the keyboard alone; About says truly what is kept and what can leave; a small model is sent the sum written out for a question a closed grammar reads whole** (1.25.0's order `discovery`, Adam's focus line of 2026-12-19/20, and one help for his line of 2026-12-10; `agent/reports/2026-12-31-1.24.72.md`; the plan `agent/orders/2026-12-31-search-helps.json`; the rulings `agent/orders/2026-12-31-discovery/RULING.md` and `2026-12-31-helps/RULING.md`). In the page: SEARCH_FIND, DIALOG_KEYS, AI_CARD_READ, AI_CARD_FILLED (new); SEARCH, MATHLEARN, HELP (changed); FIND_OFFLINE is that of 1.24.71, byte for byte. Owed, in order:
- DONE IN PART in 1.24.73 (the amount: 25 of 107 to 0, 56 to 10, and no hurt or ill person of 364 loses the text; the third point, HEALTH_CHAT's reader, is NOT done and is the block above's (1)): **(1) Find offline's reading of "an amount is asked", with HEALTH_CHAT's reader: an order of its own** (it is the 1.24.71 block's (2), E and F, too; it feeds Chat's AI and moves the replay):
  - too narrow today: lesson text beside 25 of 107 amount questions, 56 of 107 not told that Lantern gives no dose (`tests/fixtures/review_1272_search/`, A and B);
  - the widening that was tried and withdrawn took the text from 33 of 141 urgent questions ("she is bleeding too much", "my son Max has a fever", "he swallowed a teaspoon of bleach"), said "open a lesson" where there was none (83 rows), and spoke of doses beside 49 of 74 questions that are not of health (`review2_1272/`, A, D, E). The second reviewer's cut brings 33 to 16. Both reviews' inputs are the test: count both ways, text shown beside an amount and text lost to a hurt person;
  - another lesson first, or none, for 55 of 125 hurt or ill people (C: "my wife collapsed and has no pulse" gives Checking the body), and a how-to sure of the wrong lesson (H: "how do i mix chlorine for a well").
- **(2) h2, when Adam answers (0x, 3):** a wrong sum for a question Lantern reads whole goes back once with the right line. The module, its order and its test are in `agent/drafts/card-back/`, with no review yet; the faults its worker found come first (right replies sent back; "once" not strict in Assist; only a conversation's first question in Chat). Until then power-bill on the 4B's full prompt gets nothing.
- DONE in 1.24.73 (`agent/orders/2027-01-01-helps/RUNS.md`: the sum is copied in 24 of 25, `{result}` in none; the line holds the number now): **(3) Read GitHub's runs of 1.24.71 and 1.24.72 together:** the rows of the four card families on the 2B, short and library, and on the 0.8B above all. Does a small model copy the two lines? Read the rows, not the score.
- **(4) Search, and what is left of 1.25.0:**
  - G ("I'll" finds illness), H (marks typed alone) of `review2_1272/`; I of `review_1272_search/` (Kind on Tiles hides the Health find from "my son is choking");
  - left from `discovery`: help pages for Learn Math, Sky, Earth, Community and Weather, and Search's own page rewritten (they move the record of the search); a filter box in help pages; results saved as text; Community's two small changes when 0p (2) is answered; a line by which the AI opens Search with words;
  - 1.25.0's Home, if Adam says so (0x, 2); then Photo (DONE in 1.24.73), then PDF.
- DONE in 1.24.73 (all six; what its review found is the block above's (7)): **(5) The keyboard** (`review2_1272_keys/`, then `review_1272_keys/`): A, Space on the help page's Close does the tile's own thing in Deckplate, Video and Photo; B, Esc in an input method's word shuts the lesson; D, Shift tapped while Enter is held (the reviewer tried a cut for each). Of the first review: C, the caret lost when the list behind was drawn again; D, Photo's own keys under its help page; E, the Calculator's "?" does not answer Enter or Space.
- DONE IN PART in 1.24.73 (103656 is said whole; the currency is left, the block above's (8)): **(6) A large cost is shown to five figures** (103656 as 103660): `fmtResult` in ASSIST_CORE; and no currency is named (`review_1272_card_filled/`, C and D).
- **(7) Everything the 1.24.71 block below still owes stands,** its (1), the closed frame, first.
- DONE IN PART in 1.24.73 (Planner and Clock weighed, and two orders built; Music is not begun): **(8) The next tile to weigh: Planner and Clock** (`agent/CAPABILITIES.md`, the table); and Music's eight candidates (`agent/tiles/music.md`) to choose from and build.
- **The foreman** (six orders, five landed, one held back; none sent back by the foreman; `init` twice, `start` twice, `integrate` once). Learned:
  - A second-wave order can be built in scratch beside the first wave's reviews, with a script that merges the owned files over the stubbed base.
  - An order held back must be taken out of the plan before `integrate`, or its stub stays in the page. `plan --force` and a new `start` rewrite the owned files: copy them away first, and back after.
  - `check --out` writes the bundle, and a test wants the inner source: decode it.
  - After a second failed review, the cut back to the last version's own module needed no third review: a byte-for-byte compare and 1,953 equal lookups are its check.

**Done in 1.24.71: FIND OFFLINE IS IN CHAT (with no AI a person's words bring Lantern's own lesson to open, and no figure that could be taken for a dose); a made tile has no voice, and the keyboard has a way out of it; Drill's tenth answer; the Ohm's law card solved again** (item (1) of 1.24.70, the security ones, and Adam's focus line of 2026-12-19/20; `agent/reports/2026-12-30-1.24.71.md`; the plan `agent/orders/2026-12-30-frame-find.json`; the rulings `agent/orders/2026-12-30-frame/RULING.md` and `2026-12-30-find/RULING.md`; the runs read `agent/orders/2026-12-30-helps/RUNS.md`). In the page: MADE_TILE_KEYS, FIND_OFFLINE, CHAT_FIND (new); MADE_TILE_GUARD, DRILL, ENGINEERING, LESSON_WORDS (changed). Owed, in order:
- **(1) The closed frame** (findings in `tests/fixtures/review_1271_frame/` and `review2_1271_frame/`; the letters are theirs):
  - **D FIRST: a right tile that rewrites its page and closes it (`document.open`, `write`, `close`) is taken away,** as in 1.24.70. 16 of the 26 right tiles of the second review that still fail. The mend for late writes that was taken out again spoilt other right tiles: read M, N, P, Q, T and W before a new one.
  - then Y, the late-write hole: a page written late drops the Esc listener, and the reporter's listeners in MADE_TILE_PAGE (a tile that writes late and then throws is told "It ran."). For a right tile that does so the line on the screen is false. It needs MADE_TILE_PAGE, which is full (9,798): a split first. `tests/browser/late_write_1271.py` is the record, 18 of 22 rows known wrong;
  - X (the caret thrown to the top window and back) and C (the caret in an object or embed) keep Esc unheard; O says why the words `<object` and `<embed` may not simply be rewritten in the whole text; V (a slow tile gets the keys typed straight after Esc twice);
  - H: Lantern's page throws at `f.contentWindow[0]` in MADE_TILE_FRAME (full, 9,803), so "It opened another page" is never said;
  - J (two code blocks one under the other become one) and K (words under a PROPOSE line taken for a module), both of 1.24.70's round 4, in MADE_TILE_MENDS (full, 9,796). J's cut is tried in `cuts.py`;
  - the help page and the AI's prompt are to say that a made tile has no voice, and the help page that Esc twice leaves it (they move kept records);
  - a third reviewer for the cut-back: the two reviewers' replays and the authors' tests are its only check.
- **(2) Find offline** (`review_1271_find/`, `review2_1271_find/`):
  - E and F: a sure but wrong Health lesson first, or a need with no lesson. It is HEALTH_CHAT's reader, which feeds Chat's AI too: an order of its own, and it moves the replay. In it: "hes not breathing", with no apostrophe, gets nothing; "burnt my arm with boiling water" gives Making water safe to drink; "How do I dig a well?" hands the AI Eating well and Pregnancy;
  - more ways of saying that one wants to die (`i want to end my life` has the lesson second, after one on cells; of the worker's 30 wordings 15 had it first before "wants to die" was added);
  - D, when Adam answers (0w, 4): the safety rule alone hides first aid;
  - I: 41 of 92 medicine questions get "Lantern found nothing" and are not told that Lantern gives no dose;
  - the 10 of 60 urgent amount questions with a wrong title first; T;
  - a third reviewer for the last cuts, N, P and Q;
  - DONE IN PART in 1.24.72 (`discovery` is in; its Home was ruled out of the job and is asked, 0x (2); Photo and PDF are not begun): then 1.25.0's next order, `discovery` (the Search tile can stand on `Lantern.findOffline`), then Home, Photo, PDF.
- **(3)** DONE IN PART in 1.24.72 (the card's blanks are filled for a question read whole, and `{result}` stays, for copied it passes; a wrong sum sent back with the line, h2, is held back): **Adam's line of 2026-12-10,** each a reviewed order, from `agent/orders/2026-12-30-helps/RUNS.md`: under the cards that show an ANSWER line the 2B in the short prompt copies `{result}` in 7 of 8 replies, the 2B with the library types a number of its own (wrong in both miles-speed replies), and the 0.8B writes no ANSWER line in 16 of 16. So the card's line must hold no placeholder a model can copy, and the 0.8B needs another way. Its section 5 has three ideas, none built. The electricity family's line was not tried by these runs: power-bill gets none. No split between 1.24.68, 1.24.69 and 1.24.70 is a finding.
- **(4) Music and Compose are weighed, as a first draft** (`agent/tiles/music.md`; most of the products from memory). Choose from its eight candidates and build. The next tile to weigh after it: Planner and Clock (`agent/CAPABILITIES.md`, the table).
- **(5) Full: a split before any change:** ENGINEERING 9,951, MADE_TILE_GUARD 9,225; with the nine of 1.24.70's (2).
- **(6) What 1.24.70 still owes, in its own block below.**
- The Lantern Starter's logs of 1.24.68 to 1.24.70 are read: it failed on 1.24.68 (Windows, a connection closed by the other side) and on 1.24.69 (macOS, cancelled, no log to be had), and passed on 1.24.70.
- **The whole test on the scheduled run's machine: five starts for one pass** (`agent/reports/2026-12-30-1.24.71.md`, "What was run"). Three checks that measure time failed once each with nothing wrong in the page (50 ms an input; the runner's default 300 s; a drawing time against 1.24.39's plus 20%); each now measures again or has its own time. More such checks are surely there: a check of time should measure twice before it fails. A whole run took 4 hours 37 minutes when the session was sixteen hours old and 3 hours 38 after its machine was restarted. Push the wip branch before every run: the restart came with no warning.
- **The foreman** (five orders in one wave, all landed, none sent back by the foreman; one cycle, `init` twice). Learned:
  - After two failed reviews of a mend, cut back to what both reviews passed. The third mend was not tried.
  - A mend's cost is counted on right tiles against the last version's own score on the same tiles. The refused candidate and 1.24.70 differed by 4 of 69: without that count "43 of 69" says nothing.
  - A reviewer's replay test needs the candidate as its argument until the candidate is merged.
  - Five orders in one cycle, with all mends done as scratch rounds before the one `integrate`, cost one foreman cycle and not five.
  - Again: the probe's new keys go in before `init`, and `start` passes the ten-minute limit: in the background.

**Done in 1.24.70: THE TILE MAKER IS IN, with its warning; Forge warns of what an active module can reach; the AI reads made tiles and Forge's modules in Chat; once it has been shown a text, a module it proposes is staged only by the person's tap** (item (1) of 1.24.69 and Adam's focus lines of 2026-12-26 and 2026-12-28; `agent/reports/2026-12-28-1.24.70.md`; the rulings and the plan `agent/orders/2026-12-28-tile-maker/`; the sheet `agent/tiles/tile-maker.md`). In the page: MADE_TILE_READ, _PAGE, _GUARD, _FRAME, _KEEP, _CHAT, _ASK, _APP, _NAMED, _LOOK, _MENDS, AI_MADE_TILE, GUIDE_MADE_TILE, FORGE_STAGE_ASK, FORGE_LOOK (fifteen, new); FORGE_APP, ASSIST_CHAT_VIEW (changed). The lead's reading of his answer: "existing ones" begins with made tiles and Forge's modules; Lantern's own tiles need Lantern, which the frame shuts out. Owed, in order:
- **Published on 2026-12-30 by the scheduled lead of 2026-12-29, which took the job over** (the session that built it stopped during its second whole test run). It changed no module and took nothing else from this queue: everything owed below stands as written, and the next run starts at item (1) here, then Adam's open focus lines. Learned: a whole `npm test` on the scheduled run's machine (two cores, 7 GB) is 3 hours 26 minutes, not 100; a job that reaches its whole run late in a chat should push the wip branch first, as this one did, for that is what let the next lead finish it.
- **(1) What is left of the closed frame, the security ones first** (the findings in `tests/fixtures/review_1270_*`, `review2_1270_*`, `review3_1270`):
  - DONE in 1.24.71, but for tiles that keep Esc unheard (its block above, (1): Y, X, C): reaching one of Lantern's buttons by the keyboard alone does not stop a tile, and a hostile tile can hold Tab and Shift+Tab. Still owed: the page's scrollbar and a touch-scroll beside the tile are not tried;
  - DONE in 1.24.71, with no voice at all: `speechSynthesis` is open to a tile: a browser whose voices speak through a server would send the text out. Not shown, for this Chromium has no voices. Allow only local voices, or none (second frame review, "Seen");
  - a real model's first tiles read, from Adam's laptop and from any bench question added for it; none has written one yet;
  - Firefox, Safari, a phone, a browser without Trusted Types;
  - DONE in 1.24.71 (may ship; its J and K are owed in the block above): round 4 (L4) tried by a reviewer: the cut before the card, the caret's one line, and any press outside stops a tile. The order that next touches MADE_TILE_MENDS or MADE_TILE_FRAME gives it to its reviewer;
  - the card is lost when the person leaves Chat and returns, and a carded block is not kept in the chat's history (third review, D);
  - small: F and G of the second frame review (`<link` in shown text altered; stopPropagation kills a submit button); E of the first (a tile running in one tab called frozen in a second); the lines' M (requests that bring no offer; 39 of the second review's 40 came), C 1, T 4, N 3, and of the first review G, H, J, K, L; for "Tidy X" FORGE_LOOK still tells the model to answer in words; Assist never offers MAKE TILE;
  - "What tiles have I made?" also brings Lantern's own catalog, whose words contradict the list: needs SUITE_CHAT.
- **(2) Full: a split before any change** (of 10,000 characters): FORGE_LOOK 9,995, MADE_TILE_CHAT 9,991, AI_MADE_TILE 9,987, MADE_TILE_APP 9,977, MADE_TILE_NAMED 9,923, MADE_TILE_FRAME 9,803, MADE_TILE_PAGE 9,798, MADE_TILE_MENDS 9,796, MADE_TILE_LOOK 9,757.
- **(3) The rest of what Adam asked for:** a door by which Lantern's own tiles can be tried and changed; the library and the reference documents read from inside a tile (`agent/orders/2026-12-27-sandbox/SPEC.md`, section 10). Section 10 says it must not open while a tile can carry a passage out by a name it looks up, and where the reference place is, is his to say (0t, 4).
- **(4) Forge's older faults, when Adam answers** (0v, 3 and 4): Check and Save as staged print "PASSED -- overlay active"; a proposal named like an active module switches it off at the next start. The second reviewer's root cure, not tried: `F.stage` keeps the active text running until the tap.
- **(5) What 1.24.69 still owes, in its own block below, unchanged but for its (1), done:** F7 and the rest of PDF; Adam's line of 2026-12-10; what 1.24.68 owes.
- **The next tile to weigh is still Music and Compose** (never weighed). **Adam's line of 2026-12-19/20** (find in Chat, Home, Photo, PDF) is not begun.
- **The foreman** (fourteen orders in four rounds, 8, 3, 2 and 1; all landed; one sent back by the foreman, for the page that did not open). Learned:
  - A rule that guesses what a question meant went two rounds and failed each. The card and the tap ended it. After a second failure of one rule, look for the cut that needs no guess.
  - Test the BUILT page, not only the inner source: `<!--` in a regex broke the bundle and no test on the source could see it. Write `<!-{2}`. A gate for it is worth an order.
  - Playwright's default headless shell does not prerender: a test of ways out uses `channel="chromium"`, with a control that shows the request does go out from a plain frame.
  - Each round after the first was a new job on the output, about 45 minutes of init, plan, start and integrate; five in all. Plan a round's mends as scratch work first, and run one foreman cycle at the end.
  - A browser and node tests side by side ran out of memory twice (exit 137). A worker stops only its own process, by its id: one ended another's test by a file name.

**Done in 1.24.69: Read aloud in PDF says that a page has letters Lantern cannot read; "exact" only of a page that is; a card that a closed grammar read whole shows its own ANSWER line. THE TILE MAKER IS BUILT AND HELD BACK, not in Lantern** (the queue's F4 and F6 and Adam's focus lines of 2026-12-10 and 2026-12-26; `agent/reports/2026-12-27-1.24.69.md`; the rulings `agent/orders/2026-12-27/RULING.md`; the plans `agent/orders/2026-12-27-sandbox/`, `-helps/`, `-pdf/`). In the page: AI_ANSWER_SHOWN, PDF_TOLD (new); PDF_VIEW, PDF_TEXT, TEXT_READER_VIEW, TEXT_READER_CHAT, TEXT_READER_DOCS (changed). Owed, in order:
- **(1) DONE in 1.24.70. It was:** **FIRST, the Tile Maker: Adam answered on 2026-12-28, "let both run with a warning the ai should be able to read and leverage both to create new tiles or modify and test existing ones"** (`agent/FOCUS.md`, the last line under "New modules or tiles wanted"). So: the Tile Maker goes in WITH A WARNING on its screen and in its help page (when this computer is online, a made tile can send out what is typed into it by a name it looks up: type nothing private into one; the help page's "cannot reach the network" is changed to what is true); Forge stays, and gets a warning of its own where "Test & activate" is (a module made active runs inside Lantern itself, with everything Lantern can reach, at every start); and the AI gets a way to READ both (the made tiles kept, a tile's source and its last report; Forge's modules and proposals) and to use both to make new tiles and to change and try existing ones: the try always in the closed frame, and a change to one of Lantern's own modules still by Forge's tap. Not decided by his words, so the lead rules and says: whether "existing ones" means Lantern's own tiles tried in the frame (they need Lantern, which the frame shuts out) or made tiles only: begin with made tiles and Forge's modules. A job of its own, from `agent/drafts/tile-maker/` (its README says how): bring the nine modules in as he chose; a reviewer who has not seen it, with `agent/orders/2026-12-27-sandbox/REVIEW.md`'s tries at getting out and the rule that says when a tile is asked for; the records that move (seven, in the README); the whole `npm test`. The help page says that a made tile cannot reach the network: that sentence must be made true or changed. Reading the library and the reference documents from inside a tile is designed (SPEC.md, section 10) and not built; it must not open while the hole is there. Forge is asked in 0u (2).
- **(2) PDF.** F7 (find over many such pages lists every number): order v3, planned with its checks in `agent/orders/2026-12-27-pdf/`. Then I of `tests/fixtures/review_1269_pdf_told/FINDINGS.md` (U+F000 to U+F0FF holds the Symbol font's "at most", minus and degree signs, lost and not told: look at a real Word file first; the cut there is not tried); /ActualText; a026; M2's parts b to d; the 91 PDFs of the repository that did not open in the tile (nobody has looked why).
- **(3) Adam's line of 2026-12-10.** Read the next runs: do the 0.8B and the 2B write `{result}` under the four families' cards, miles-speed above all? Then, each a reviewed order: the grammars' wordings widened (186 of 199 plain questions get no line; every store, dozens and electricity question of the second reviewer's blind set); B, C and D of `tests/fixtures/review2_1269_answer_shown/FINDINGS.md` (two cards for miles with km/h; the currency lost; a right sum questioned when a number is 1); orders 2 and 3 of `agent/orders/2026-12-26-helps/RUNS.md`; NEED offered on power-bill though nothing is missing. Not a word list again: the first review showed that one closes only the words it was made from.
- **(4) What 1.24.68 still owes, in its own block below.** Done of it now: its (1), F4; of its (2), F6 and the line's own words left out when passages are scored. Of its round 3, tried again by a reviewer: PDF_TEXT and TEXT_READER_DOCS (findings G, H, I, J; G and H are mended). Still tried by no third reviewer: RES_FLOOR, VOICE_CHAT, LESSON_NOTES, RESTORE_GROUPS, CARDS. Its (3) to (5) stand as they are.
- **Tonight's four PDF cuts** (A, B, G, H) were tried on a copy by the reviewer who proposed them and by no second one. The order that next touches one of those modules gives its reviewer the cut to try.
- **The next tile to weigh is still Music and Compose** (never weighed).
- **Adam's line of 2026-12-19/20** was not taken tonight: find in Chat is next, then Home, Photo and PDF.
- "Lantern Starter"'s failed logs are still to be read. GitHub's bench runs of 1.24.68 were not read tonight.
- **The foreman** (twelve orders, eight in one wave; seven landed, five held back; none sent back by the foreman). Learned:
  - The probe's new checks go in BEFORE `foreman init`: `start` was refused because the kept record lacked their keys.
  - A stub must not define what the probe looks for. A stub that the probe can see is not a stub.
  - Plan the risky part as a job of its own, or `after` an order that proves it. Holding five orders back meant init, plan and start again, because a held-back order's stubs must not go into a version.
  - Write before the wave what will hold a part back. The Tile Maker's ruling 6 made the decision easy when the hole was found.
  - `init` and `start` pass the ten-minute limit: in the background.
  - What `foreman check --out` writes is a bundle: `node tools/bundle.js decode` before a test reads it.
  - The Studio's bracket counter does not understand a regex literal: write `\x28` and the like in it.
  - An older suite may hold a module byte for byte (AI_PROMPT). Look for that before the order is written: a new module that wraps the function was the way.
  - A plan names a test as it will be written, or the name is put right in the plan: several `*_1269.js` names in tonight's plans were never written.

**Done in 1.24.68: the seams the seventh voice review left (T by telling; K, H, G and SENT by cuts); notes, a practice question and the listed sources on every lesson, Saved lessons in Flashcards, chosen lessons as one page to give away** (the numbered items of 1.24.67 and Adam's focus line of 2026-12-19/20; `agent/reports/2026-12-26-1.24.68.md`; the plans `agent/orders/2026-12-26-seams-study.json`, `-round2.json`, `-round3.json`; the rulings `agent/orders/2026-12-26-study/RULING.md`, `2026-12-26-round2/RULING.md`, `2026-12-26-round3/RULING.md`). In the page: LESSON_NOTES, LESSON_SAVED, LESSON_PACK (new); RES_FLOOR, RES_SPEAK, RES_CUES, PDF_TEXT, AI_DOOR_PDF, TEXT_READER_DOCS, VOICE_CHAT, GUIDE_VOICE, CARDS, RESTORE_GROUPS (changed). T, K and H are closed; the merge to `main` stays Adam's, for nobody has heard the voice and 0s is unanswered. Owed, in order:
- **(1) DONE in 1.24.69: a device's voice says the line and then the page's words, once. It was:** F4: the PDF tile's own Read aloud with a DEVICE's voice reads a page with letters Lantern cannot read, and tells nothing (`tests/fixtures/review2_1268_pdf_told/FINDINGS.md`). The reviewer's cut, not tried: in PDF_VIEW's `speak()`, say the line first when the page's `nameless` is above 0.
- **(2) PDF, the rest of that file:** F6 (Text Reader heads such a page "its own words (exact)"): DONE in 1.24.69, in Chat's card too; F7 (find over many such pages lists every number); /ActualText, which would give Chromium's Inter pages their right letters and not only the warning; the line's own words left out when passages are scored for Chat; a026 (a 5 named /uni200B with no widths is not counted); M2's parts b to d (a font brought back by Q, set by `gs`, or taken over by a form: `review_1268_pdf_nameless`). A model's reply that repeats such a page without the line and with no figure can still be read aloud.
- **(3) Lessons** (`tests/fixtures/review_1268_lesson_notes/`, `review2_1268_lessons/`): a join of notes on restore (with the Join owed for Ledger and Planner; asked in 0t); Undo of a removed note; on a phone the open panel hides the lesson; only spaces says "Saved."; titles that show raw entities ("a&sup2;") in a lesson's head and in Search; `Lantern.mathLessons.get("constructor")` returns an object; one field typed in two windows at the same instant; rows doubled by hand; one null in a backup's notes group drops the group. The guide sections wait, for they move the search. The AI has no line for a person's notes (owes its door). An Undo for a deleted card, rather than a question at each.
- **(4) Voice, small** (`tests/fixtures/review_1268_floor/`, `review2_1268_mends/`): unseen marks between two pictures (the second review's 5, its cut tried); a subtitle's `&#xD800;` or a number no letter has is dropped (7 there, its cut tried); clearing unsure heard words leaves the Back and forth tick on (9 there); a circle that ends one line above a circle bullet refuses a list (2: the reviewer would leave it); B, P, X, O and R of the first; other squares and coloured circles. Which repeated pictures are refused waits for Adam (0t, 1).
- **(5) The 268 lessons with no list of sources** are the list for the content work. Whether they say so at their own foot is Adam's (0t, 2).
- **Full: a split before any change:** RES_FLOOR (9,991 of 10,000 characters), LESSON_NOTES (9,985).
- **Round 3 was tried by no third reviewer** (PDF_TEXT, TEXT_READER_DOCS, RES_FLOOR, VOICE_CHAT, LESSON_NOTES, RESTORE_GROUPS, CARDS): the seven replays are its check. An order that next touches one of them gives its reviewer round 3's cut to try as well.
- **Adam to look at** (0t, 3): the Notes button and panel, Saved lessons, the page to give away, on a phone and a desktop.
- **Adam's new focus line, the sandbox (2026-12-26),** is the first open line under "New modules or tiles wanted" in `agent/FOCUS.md` after the Remote one. What he ruled: the AI builds a new tile and tries it in a closed sandbox; it can read the library and the reference documents (code references among them) in a place he names; a made tile is merged into Lantern only when he authorizes it, for now. The 35B's proposal is in `agent/drafts/self-modifying-sandbox/PROPOSAL.md`, as data. The closed sandbox is in 1.24.70 (the Tile Maker); the reading is not begun. Where the reference documents are to be is asked (0t, 4).
- **The next tile to weigh is Music and Compose** (never weighed; not taken tonight).
- "Lantern Starter" failed on GitHub on 1.24.65, 1.24.66 and 1.24.67: its logs are to be read.
- The foreman: three rounds (8, 8 and 7 orders), none sent back by the foreman. Learned: two of the lead's own rulings were wrong and a reviewer found each; a page's right words are never put aside for a worse reading: tell the person instead, in the text itself, so that the telling travels with it. A cut that a reviewer has tried on a copy makes a small, sure order. `foreman init` passes the ten-minute limit: in the background. `exports` stays empty in a stub. With 7 GB, one node test at a time while workers are running.

**Done in 1.24.67: the Voice tile, Talk and Read aloud in Chat, a reading voice for Writer and Learn to Read where the device has none; Speak the captions in Video switched off** (Adam's focus line of 2026-12-23; `agent/reports/2026-12-23-wip-voice.md` and `2026-12-24-1.24.67.md`; the rulings `agent/orders/2026-12-24-voice-floor/RULING.md`, with `agent/orders/2026-12-23-voice/`, `2026-12-24-voice-round2/`, `2026-12-25-voice-floor2/`, `-floor3/`, `-floor4/`, `-floor5/`; the sheet `agent/tiles/voice.md`). In the page: 51 modules (RES_*, VOICE*, GUIDE_VOICE, WRITER_SPEAK_TOLD, all new); WRITER_SPEAK, RESTORE_GROUPS, PDF_VIEW (changed). Owed, in order (T, K, H, G and SENT are findings of `tests/fixtures/review7_1267_voice_cuts/FINDINGS.md`, each with its cut; the lead's advice is no merge to `main` before T, K and H are closed: 0s, 7):
- **(1) DONE in 1.24.68, by telling and not by bringing the number back (the page's own words are kept, a line above them says that they may lack a word or a number, and Chat is told). It was:** T: PDF_TEXT says when a page holds letters it cannot name, so that Text Reader shows the page's picture and Chat is told. The reviewer tried the Text Reader half on a copy (`ownLetters: 0` when a code has no letter or is a control character): four broken PDFs came right. Chat's half (AI_DOOR_PDF says that the page has letters Lantern cannot read) is not tried. Not a U+FFFD in the text: the reviewer advises against it.
- **(2) DONE in 1.24.68: a control character, and a keycap mark without its digit, refuse the whole. It was:** K: a control character refuses the whole. One line in `R.letters`, tried: nine of ten rows come right. The tenth, a keycap mark with its digit gone, is not tried.
- **(3) DONE in 1.24.68: those signs, the same picture twice and two circles close together refuse the whole; the calendars are left. It was:** H and G: a picture that carries an amount counts as a figure (half and quarter circles, the same picture twice, pills and drops; medals). Not tried. The reviewer would leave the calendars.
- **(4) DONE in 1.24.68: typing in Chat's box ends Talk, and the ear does not open by itself over words in the box. It was:** SENT: heard words must not land in a box that is being typed in. Not tried; the reviewer's cut is that a letter typed while Talk listens ends Talk.
- **(5) VIDEO_PANELS keeps an imported subtitle file's text,** or marks what was imported, so that Speak the captions can come back (switched off whole in VOICE_VIDEO). The import also drops words after an empty line in a cue, and cues with short times (`tests/fixtures/review6_1267_voice_whole/FINDINGS.md`, V).
- **(6) Smaller:** PDF's and Learn to Read's pieces handed over as one whole. R.script takes "Do not give:" for a speaker's name, so "Never: give aspirin." is heard "give aspirin" (`tests/fixtures/review4_1267_voice_floor_reading/FINDINGS.md`, M5). YouTube's `position:0%` and five more kinds of subtitle text are refused with no need (review 7, V).
- **(7) Figures in Lantern's own voice wait for Adam's answer to 0s (1) and (6).** The floor stands until then: no text that holds a figure is read, numbered steps and dates included. No rule that reads a figure is written or mended before he answers. When he has: one order that widens the floor by what he chose and nothing more, tried by a reviewer who writes the inputs before opening the code. Two rounds of mends to the reading rules each made new wrong doses.
- **Licences, before any merge to `main`** (0s, 2): the CMU Pronouncing Dictionary's notice, the CC BY 4.0 speech the ear learned from, the TypeScript source (0s, 5).
- **Nobody has heard it.** The first try with a loudspeaker, a live microphone, a phone, Firefox and Safari is Adam's (0s, 3).
- **Told or taken, and not seen:** a table in Chat is told and the voice does not see its figures; a lone number above a time line is a cue number.
- **Older faults that hold no figure:** "lOO mg" is said "loo"; `[ER2]` alone in a text is read as sounds.
- **Read aloud, a cost to weigh** (`tests/fixtures/review5_1267_voice_chat/FINDINGS.md`, 6): a warning that stands only in a reply Lantern sent back is told ("An earlier reply that Lantern sent back is here") and not read, and so are the words beside a missing number. The reviewer calls it Adam's to say.
- **The Voice door, and a weighing** (`agent/DOORS.md`): the AI has no line for speech. VIDEO_PANELS still says Lantern has no speech model.
- **Not reached any more, and left in:** VOICE_REPLY_SUMS, `R.reply`, and for figures RES_NUMBERS, RES_FIGURES, RES_UNITS, RES_BETWEEN. They come out, or into use, with Adam's answer.
- **Full: a split before any change:** VOICE (9,920 of 10,000 characters), VOICE_STANDIN (9,895), VOICE_TILE (9,897), WRITER_SPEAK (9,843); RES_REPLY, RES_SPEAK and VOICE_REPLY are near it.
- The foreman, learned: three rounds on one rule meant the plan was wrong, and the way out was a cut that needs no guess, not a better rule; a cut has seams too, where the whole is put together, and then where another tile makes the text before it is handed over. What could not be made sure was switched off and says so. Twice a probe line of the lead's was at fault, not an order. A second `integrate` started while the first is still at work muddles the state: run every browser step in the background and wait on `pgrep`. A stub that defines a function the probe tests for changes the probe. `foreman check --out` writes a bundle and the node tests want `node tools/bundle.js decode`. Three agents with a browser each run out of the machine's 8 GB (exit 137): one heavy process at a time. Try a ruling on Lantern's own strings before a worker builds it.

**Done in 1.24.66: a restore that joins (after the split); Code Lab and Turtle Code weighed, with a larger Turtle language, Step, My programs, Go to line, parts, Tidy; the card’s own line** (Adam’s focus lines of 2026-12-22 and 2026-12-10 and the standing work; `agent/reports/2026-12-22-1.24.66.md`; the plans `agent/orders/2026-12-22-join-codelab.json`, `-round2.json`, `-round3.json`, with `agent/orders/2026-12-22-join/`, `-codelab/`, `-helps/`, `-round2/`, `-round3/`). In the page: RESTORE_GROUPS, RESTORE_JOIN, BACKUP_WORDS, TURTLE_LANG, TURTLE_PLAY, TURTLE_KEEP, CODELAB_TOOLS, CODELAB_PARTS, CODELAB_TIDY, CODELAB_TIDY_READ, AI_CARD_LINE (new); RESTORE_CORE, BACKUP, CODE, CODELAB_APP, CODELAB_PANELS (changed). Owed, in order:
- **NEXT for the restore: a document that holds a program** (`tests/fixtures/review_1266_restore_join/FINDINGS.md`, finding 2; second review of 1.24.65, finding 8): with Join ticked by default it now comes onto a device with work unwarned; said in the review and not ticked, in Join and in Replace alike. Then the rest of 1.24.65’s second review (the put-back never over another window’s copy; the other window’s newer copy counted; the "would be gone" count with Ledger and Code Lab; one odd document not refusing its group), Writer snapshots joined for a document not here, the invoice’s next number when nothing is joined. Join for lists that are not documents (Ledger, Planner) needs rulings of its own. There is room now: RESTORE_CORE 8,275, RESTORE_JOIN 6,411, RESTORE_GROUPS 4,825, BACKUP 7,898, BACKUP_WORDS 5,940 characters.
- **Turtle Code, owed** (`agent/tiles/codelab.md`, "Left"; `tests/fixtures/review_1266_turtle/FINDINGS.md`): CODE (9,941) and TURTLE_LANG (9,965) are full: a split before any change. Then END forgotten before the next TO; Load example and Clear asking before they drop unkept work; the button row on a phone (four lines: Adam’s to look at first); If and RANDOM; the guide still says "the whole language is seven words" (waits, like Writer’s, for a section that does not move the search); the Turtle door.
- **Code Lab, owed** (`tests/fixtures/review_1266_codelab_tools/`, `review2_1266_codelab_parts/`, `review_1266_codelab_tidy/`, `review2_1266_codelab_tidy/`): a comment after the last `#include` hiding `setup` (the second reviewer’s first pick: blank it in `mask`); regular expressions after `+`, `else`, `void`; `1’000`; nested templates. Tidy: Structured Text comments `/* */`, nested `(* *)`, `REGION`, `S=` and `REF=`; `#if` arms; CRLF. An Undo button for a phone (the message says Ctrl+Z). The Code Lab door (`agent/DOORS.md`), with Tidy, Go to line and the parts as its lines.
- **For Adam's line of 2026-12-10, the top candidate** (`agent/orders/2026-12-26-helps/RUNS.md`, section 4), as one order with a reviewer: in AI_PROMPT's `P.assist`, show `ANSWER: {result} <unit>` under each card's own line. With a card and no example the 0.8B and the 2B wrote `{result}` in 0 of 492 first replies; where the prompt shows the example (no card) they wrote it in 45 of 48. A link, not a proven cause. Then read miles-speed again. In the same file: 96 rows that fail again, and three that look like the grader's fault (die-four-moves, door-look-sheet, door-look-sheet-sum). To watch in the next run: the 2B with the library answered 80 drops of bleach where 40 is right (1.24.67, one run; Lantern questioned it).
- **READ on 2026-12-26 (`agent/orders/2026-12-26-helps/RUNS.md`): the line was handed back on miles-speed only, to the 2B; it kept the = line and did not write `{result}`. So no further card is given a closed grammar, the agreement half stays, and the hand-back is to go by a reviewed order (left in for now: without it that row is a bare 6.5 again). It was:** For Adam’s line of 2026-12-10: read GitHub’s runs of 1.24.66 for miles-speed, water-days and egg-dozens on the 2B before anything more is built on AI_CARD_LINE: whether a 2B handed its own line and `ANSWER: {result}` writes them is not known. If it does, the next step is one card at a time given a closed grammar (battery-hours and feed lost 8 kept rows when the word-read cards went out); if it does not, the module’s agreement half stays and the hand-back goes. Not to be widened by reading words: `tests/review_card_line_1266.js` holds 753 reasons.
- **The next tile to weigh is Music and Compose** (never weighed; the table’s order), or Sheets again.
- The foreman: three rounds (7 orders, 5 mends, 2 mends), none sent back by the foreman; by review j1, k1, k3, k4, h1 once, k4 and h1 a second time narrowly. Learned: `rsync` is not on the cloud machine (two workers’ setup lines fell through into the real folder; one wrote `src/` and `site/` for a minute and put them back): give workers a `tar` line, `set -e` and absolute paths. A split needs a new job, so a mend of a full module is planned with its new stub. A replay that loads modules by name needs the new module in its list: the mend worker writes that as a diff for the lead. `<!--` in a module comment stops the page and `foreman check` still says PASS. A record of exports must not hold the page’s version (`replace_cases.js`, mended). Before the whole run, every time a probe key is added or Chat’s messages change: `node tests/foreman_probe.js --keep` (and see that only the new keys moved) and the Chat replay recorded again (`split_assist_chat.js record`): both were found by the first whole run tonight, at the cost of a second. Two clean waves at seven and five: the next may start at eight and widen to twelve.

**Done in 1.24.65: restore reviewed and whole or not at all, a refused save tried again, Undo delete; Draw weighed, with Select, a Diagram mode, My drawings, Print and Save SVG** (Adam's focus line of 2026-12-19/20 and the standing work; `agent/reports/2026-12-21-1.24.65.md`; the plans `agent/orders/2026-12-21-restore-draw.json`, `-round2.json`, `-round3.json`, with `agent/orders/2026-12-21-restore/`, `-draw/` and `-helps/`). In the page: RESTORE_CORE, DELETE_UNDO, DRAW_MOVES, DRAW_SELECT, DRAW_DIAGRAM, DRAW_KEEP, DRAW_SVG (new); STORAGE, BACKUP, DRAW (changed). Owed, in order:
- **Adam, 2026-12-22: "automatic saving, join documents".** (1) STORAGE's automatic tries stay as they are; the two-tab row stays a known row and is no longer a question. (2) A restore can JOIN documents: keep all here and add those only in the backup, instead of replacing a whole group (his focus line of 2026-12-22). It needs rulings before an order: what "the same document" is (its id; the same id with other words: keep both, the backup's named as a copy, never one over the other), which groups can be joined (the document groups; a setting cannot), and Join as the default tick for a group that has work here. It comes after the split below, in the same job. He is testing 1.24.65 from Lantern.zip (sent 2026-12-22).
- **NEXT for the restore: a split, then the second review's faults** (`tests/fixtures/review2_1265_restore/FINDINGS.md`; 12 known rows in `tests/review2_restore_1265.js`): RESTORE_CORE and BACKUP are at 9,963 and 9,985 of 10,000 characters (the table of labels is the natural cut). Then: the put-back never over another window's copy, and its words true; the other window's newer copy counted in the review; the "would be gone" count with Ledger and Code Lab; labels for chart.values, chart.labels, compose.tab, rfbench.cfg; a null Compose drafts group named; one odd document not refusing its group (first review, finding 4). The same on 1.24.64 and worth an order: a used invoice number returning, a null Planner day, a document holding script opened unwarned.
- **STORAGE is at 9,953 of 10,000:** a split before any change. Two tabs at a full storage (known row; `agent/QUESTIONS.md`, 0q). Writer's "NOT saved" line is corrected from DELETE_UNDO by matching its wording: a few lines in WRITER on `store.onSaved` are the better home; Code Lab's line has no hook.
- **The rest of 1.25.0** (`agent/drafts/lantern-1.25.0/README.md`; lesson study notes with source status, `study`, came in with 1.24.68): NEXT find offline in Chat (`answers`), the Home filters (`home`), Photo projects and PDF redo (`media`); search, sort and Copy in the document lists (ruled out of tonight as a job of its own); and the four ASK rulings of the restore plan and the seven of the calculation plan when Adam has answered 0q and 0p.
- **Draw, owed** (`agent/tiles/draw.md`, "Left"): a scale with lengths is next in line; DRAW_SHAPES.turn piles a box's lines of words (until mended Select leaves such a box upright); DRAW's `fit` (a kept drawing near the edge rescaled; unrounded decimals making a large drawing "too big"; words outside boxes on a phone); `Lantern.drawDocs.open` by the AI still writes over the drawing put aside unsaid; DRAW_MOVES (9,994), DRAW_SELECT (9,985) and DRAW_KEEP (9,904) are full: a split before any change; the "Not kept" copy after a reload; the Draw door; the guide sections (waiting, like Writer's and Slides', for a section that does not move the search).
- **For Adam's line of 2026-12-10: the idea in `agent/orders/2026-12-21-helps/RUNS.md`, section 6**, as one order with a reviewer: a card's own filled line in the reply is not unseated by a bare typed line under it, nor questioned when the two agree. GitHub's runs of 1.24.62 to 1.24.64 were read there; `loaf-dozens-b` is a set B row and GitHub runs set A only; the 4B with the full prompt writes the same wrong power-bill line on three versions.
- **The next tile to weigh is Sheets again or the first never weighed in the table after Draw** (`agent/CAPABILITIES.md`).
- The foreman: three rounds (6 orders, 5 mends, 2 mends), none sent back by the foreman; by review all of r1, r2, d1, d2, d3 once, r1 and d1 a second time narrowly. Learned: a probe key written after `init` needs `init --force` again; a new section's checks must use `held()`, not `check()`, or `start` fails on the stubs; a stub that defines anything the probe looks at changes the probe, so stubs were empty comments and `exports` empty (a dotted name in `exports` is refused); `check --out` writes a bundle, and the tests want `node tools/bundle.js decode` of it. The next wave may start at eight.

**In 1.24.64: the calculation fixes of 1.25.0** (Adam's focus line of 2026-12-19/20; `agent/reports/2026-12-20-1.24.64.md`; the plans `agent/orders/2026-12-20-calc/PLAN.md`, `plan.json`, `plan-round2.json`, `plan-round3.json`). Changed in the page: CORE (fmtNum), FORMULA, SHEET_FN_CORE, PHYSICS_REL, SKY, EARTH, INVOICE, COMMUNITY, MIND, ENGINEERING. The line stays open: the rest of 1.25.0 is below. Owed, in order:
- **+ and - on the digits as typed.** `=1000000000001-1000000000000` is still 0. Two value-only dust rules failed review and came out (`tests/fixtures/review_1264_formula/FINDINGS.md`, `review2_1264_formula/FINDINGS.md`: 1,958 rows owed). The plan that has not been tried: decimal arithmetic on the literals of a chain (and of the cells it reads), falling back to 1.24.63 where a term is not a typed decimal; FORMULA is 49,000 characters, so it starts with a split of the evaluator's arithmetic into a module of its own. Waits for Adam's yes (0p, 7). `tests/calc_same_as_1263_1264.js` holds + and - to 1.24.63 until then: the order that mends it records that guard again and says so.
- **Found beside 1.25.0's list, already wrong on 1.24.63:** ISERROR, ISERR and ISNA over a range answer once for the whole range (`=SUM(IF(ISERROR(A1:A5),0,A1:A5))` gives 0); `=SUM(IF(B:B=1,E:E))` gives #ERR; AI_PLAN's date sums ("in one year" from 2024-02-29 gives 2025-03-01); FACT(5.9) is an error (Excel truncates, from memory); COMBINA is missing; the test-result card says "only N are real" when all N are; the resistor card reads "1 500" as two resistors and a line break as none.
- **INVOICE:** money and the unit price written from their own digits (amounts from 1e13 up and prices of more than ten digits lose digits through fmtNum: 267 known checks in `tests/review2_money_1264.js`); the module is at 9,952 of 10,000 characters, so a split first. `1,5` as a quantity is read as 1 and printed as typed; the invoice number goes into the printout unescaped (always a number today).
- **fmtNum, left as 1.24.63 below 100,000:** the dust of many additions (0.1 added 1,000 times) and a negative half at the 10th place rounding toward zero. Three tries at a better rounding each spoiled a right number; the fix belongs where the sum is made (the item above), not where it is shown. Calc's Backspace edits fmtNum's text and Sheets' CSV export writes it: 15 digits from 100,000 up.
- **The rest of 1.25.0, by what a person would miss most** (`agent/drafts/lantern-1.25.0/README.md`): restore with rollback and retry (`preserve`), undo of a deleted document (`office`) (both in 1.24.65), lesson study notes with source status (`study`; in 1.24.68), then, not begun, find offline in Chat (`answers`), the Home filters (`home`), Photo projects and PDF redo (`media`). And the seven ASK rulings of PLAN.md when Adam has answered 0p.
- The foreman: three rounds (7 orders, 4 mends, 2 more), none sent back by the foreman but one probe line that was the lead's to mend; by review f1, c1, m1 and p1 once, f1 and c1 twice, c1 planned again by the lead. A chain of foreman commands run in one shell call passes the ten-minute limit: start `init`, `start` and `integrate` in the background and wait. A whole `npm test` in a scratch copy beside the work found no failure early and cost the workers' browser checks their speed. The next wave starts at eight orders.

**Adam's focus line of 2026-12-19/20: bring 1.25.0's fixes in as reviewed orders, the calculation fixes first.** Begun in 1.24.64 (above): the calculation fixes are in but for + and -; restore and undo of a deleted document came in with 1.24.65, lesson study notes with 1.24.68; find in Chat, Home, Photo and PDF are not begun. The material and the lead's assessment are in `agent/drafts/lantern-1.25.0/` (`README.md` first: what failed of the repository's suites on that page, and the order to take its eight orders in). One order at a time, each with its check first and its reviewer; a function with Excel's name is held to Excel.

**Done in 1.24.63: the dozens card; Writer's contents list in on its third try; Slides weighed, with a sorter and four Present tools** (Adam's focus line of 2026-12-10, the Writer work owed from 1.24.62, and the standing work; `agent/reports/2026-12-19-1.24.63.md`; the plans `agent/orders/2026-12-19-slides-contents.json` and `-round2.json`, with `agent/orders/2026-12-19-helps/`, `-contents/` and `-slides/`). In the page: AI_DOZENS, WRITER_CONTENTS_READ, WRITER_CONTENTS, SLIDES_SORTER, SLIDES_PRESENT_NOTES, SLIDES_PRESENT_SCREEN, SLIDES_PRESENT_PROGRESS (all new). Owed, in order:
- **Read GitHub's runs of 1.24.63 for `egg-dozens`** before another card is built (on 1.24.62 the supply card was copied on four of six runs; the 0.8B never copies a card, and the 2B with the short prompt copies the line and then types a sum of its own under it: that habit, not a card, is what loses its rows, and is the next thing worth an idea). The dozen card misses a space before the question mark ("cost ?": 28 of a reviewer's 228 fair inputs); widening it ("$", "a dozen", numbers in words, "1,000") is one alternative at a time, each to a reviewer.
- **The contents list, known and left in** (`tests/fixtures/review4_1263_contents/FINDINGS.md`; `tests/browser/review4_contents_1263.py` is not in `npm test` because of the first): (1) in `hist()`, a list taken back from Import whose new lines equal its old ones is taken to be "back to its old lines" at ANY Undo, so an Undo of later typing takes the class and made ids off too: compare something that differs (a mark of the press itself), then put review4 into `npm test`; (2) the caret after a press stands in the list's last line; (3) the restore-from-a-copy branch has been reached by no test; (4) WRITER_CONTENTS is at 9,760 of 10,000 characters: the next change starts by moving something to WRITER_CONTENTS_READ; (5) the judgement cases of reviews 3 and 4 (a heading id with `&` or a space is replaced and a person's link to it dies unsaid; `id=""` counts as an id). Firefox and Safari have other undo events: untried.
- **NEXT for Writer: table rows and columns, then find's two boxes**, each a third try by a new plan as below (1.24.62's block), one at a time. What worked for the contents list: a sub-lead rules every earlier finding first, the design removes a kind of fault (DOM calls only), and the candidate must pass every earlier replay before a reviewer sees it.
- **Slides, owed:** a line in SLIDES_EDIT's Notes dialog says the audience never sees notes; with the strip that holds only while it is off (one sentence, SLIDES_EDIT's: no order owned it). The Slides door (slideDocs has no get or update: needs SLIDES edited). From the sheet, left: tables on a slide, find and replace across a deck, text size and colour, auto-advance, slide numbers in print, copy a deck, layouts. The guide sections for the sorter and the Present keys wait for the same thing as Writer's (below).
- **The next tile to weigh is Draw** (never weighed; the table's order).
- The foreman: two jobs (the wave of 6, then 2 mends on the merged file), none sent back by the foreman; by review h1 and c1 once each; nothing taken out. Its dom-id check sees `.id =` and `setAttribute("id")` but not `{id: ...}` in `Lantern.el`, and reads a prose `Exports:` line as names (`Exports: NONE`): say both in an order's notes. Two clean waves at eight or fewer: the next may start at eight again and widen to twelve if it is clean.

**Done in 1.24.62: the days-a-store-lasts card; Writer weighed, with pictures, paragraph tools and a symbol picker in; table tools, a contents list and find's two boxes built, reviewed twice and taken out** (Adam's focus line of 2026-12-10 and the standing work; `agent/reports/2026-12-18-1.24.62.md`; the plans `agent/orders/2026-12-18-writer-help.json` and `-round2.json`, with `agent/orders/2026-12-18-helps/` and `agent/orders/2026-12-18-writer/`). In the page: AI_SUPPLY_DAYS, WRITER_PICTURE, WRITER_PARA, WRITER_SYMBOLS (all new). Owed, in order:
- **NEXT for Writer: the three taken out, one at a time, each a third try by a new plan** (three rounds on an order means the plan was wrong). Kept: the modules (`agent/orders/2026-12-18-writer/taken-out/`), the acceptance tests (`tests/browser/writer_table_tools.py`, `writer_contents.py`, `writer_find_options.py`) and six replays (`review_table_1262.py`, `review2_table_1262.py`, `review_contents_1262.py`, `review2_contents_1262.py`, `review_find_1262.py`, `review2_find_1262.py`, with `tests/fixtures/review_1262_*` and `review2_1262_*`), none in `npm test` while the modules are out. What the plan got wrong, by the reviews: (1) **tables**: the grid must be read the way the browser lays it out (a rowspan ends at the end of its thead, tbody or tfoot), and putting a table back by `insertHTML` over a widened selection is where the neighbours are hurt (paragraphs merged across white space, a divider deleted, a bare picture wrapped): change the table's own rows and cells in place and find another way to one Undo step, or say that Undo is not there; (2) **contents**: after Import nothing taken from the document (an href, an id) is put into HTML without being checked and escaped; ids as numbers past 2^53; a heading's own id with letters beyond a to z kept; what makes a list THE list when a person types in it; (3) **find**: WRITER_FIND is at 9,700 of 10,000 characters with the mends in, so a third try starts with a split (the letter classes in a module of their own, then every script and the letters above U+FFFF); a link or bookmark is never removed by a replace; white space between blocks is not text; a typed space finds collapsed white space; accents in another order. Two faults are in 1.24.61's find today and stay until then: a match across two paragraphs, and Undo after a replace giving text nobody typed.
- **A guide section moves the search.** Six small sections added to the Writer guide moved the scores of 353 of 354 test questions, the order of 35 and one first place (`recipe/fill-time` fell under `lesson/health_afterbirth` for "A pond holds 6000 litres..."). So no module of 1.24.62 adds one. Wanted: a way for a guide section to be shown and found without changing the rarity of words for everything else (as a card has `index: false`), in SUITE_INDEX or the guide's own entry; then the sections for pictures, paragraph tools and symbols. The same will meet any lesson added: say in its order which test holds the search still.
- **Read GitHub's runs of 1.24.62 for `water-days`** before another card is built: on 1.24.61 the electricity card was copied by the 2B (both prompts) and the 4B (library) and passed there, and was not copied by the 0.8B or the 4B with the full prompt. The 4B full prompt prints every card's line followed by "-> what it gives" (AI_PROMPT, owned by no order yet): the likeliest reason it did not copy. Then egg-dozens the same way (fails on two models); the resistor message and the sheet line are not cards of a question and want another idea.
- **The supply card is narrow:** 52 of a reviewer's 273 fair wordings get it. Widening is one alternative at a time, each to a reviewer: a number in words ("a family of four"), the store named first, commas in numbers, weeks.
- **The next tile to weigh is Slides** (never weighed; Sheets was weighed in 1.24.24 to 1.24.28). The Writer sheet's product column is from memory: no help page opened in the session.
- The foreman: two jobs (the wave, then its mends on the merged file), 7 orders each, none sent back by the foreman; by review 4 of 7 once; 3 taken out after a second review. A new module merged by the foreman has no rule lines around its markers: a test that cuts a module out must not expect them (`tests/browser/writer_tools_harness.py`, mended). `foreman check --out` writes a bundle: `node tools/bundle.js decode` gives the inner source a test wants. The next wave starts at eight orders.

**Done in 1.24.61: the front door (built and reviewed; started by nothing until Adam's try); the electricity-bill card; the times-one mend built and taken out** (Adam's focus lines of 2026-12-14, his yes of 2026-12-15, and of 2026-12-10; `agent/reports/2026-12-17-1.24.61.md`; the plan `agent/orders/2026-12-17-door-bill.json` with `agent/orders/2026-12-17-helps/` and `agent/orders/2026-12-17-door/rulings.md`). In the starter: `tools/starter/share.go`; in the page: AI_ENERGY_COST (new), one line of LIBRARY_CATALOG. Owed, in order:
- **Adam's try of the front door** (`agent/QUESTIONS.md`, 0m): on the Mac, the starter built from `tools/starter` and run with `--share`; a phone scanning, two phones asking at once, a greedy one. Nothing of it has met a real llama-server, a phone or a Mac. Only after it: `share` in the start scripts starting the front door in place of llama-server on the network.
- **Before a classroom:** a limit on wrong codes a device (none now: about 55,000 guesses a second measured on one computer; `tests/fixtures/review_share_guards_1261/FINDINGS.md`); a fourth hand on the last mend (R18 to R20: the cap failing closed, the body deadline on every path), which is held to the third reviewer's replay only; a cap on connections in all, across many addresses; `/infill`, `/v1/messages`, `/v1/responses` queued or closed; pause checked by Host as well as peer; the Linux keep-awake ends after 24 hours (older, `sys_unix.go`); the "phones" addresses include every interface (a Docker bridge).
- **"3 ahead of you" in the page**: `/lantern-hub/queue` answers; AI_QUEUE_VIEW does not read it yet. An order of its own, after the try.
- **The electricity-bill card** is in for the bench's wording and its near kin only: most ordinary wordings are safe misses (58 of 60 in the second review). Widening it is one alternative at a time, each to a reviewer: price first, "each day", "$0.15", "kilowatt-hour". Left as found: the "each run N hours" form has six blanks for five numbers (a five-blank card `=({watts1}+{watts2})*{hours}*{days}/1000*{price}` would end the NEED line there); a price in cents gives cents and a model may still say dollars; the full prompt prints every card's line followed by "-> what it gives", which the rows of 1.24.6 said is copied (every card, always: AI_PROMPT's, owned by no order yet). Read GitHub's runs of 1.24.61 for power-bill before anything else is built on this card's idea.
- **The other four helps of 1.24.60 are still out**, and each wants this card's way: a closed grammar, nothing left over, its own shelf, `index: false`. One at a time.
- **AI_CHECKS still questions a 1 the question gives** ("1 hour a day"). Counting the question's 1s is not the way (173 of 187 made-up 1s went quiet). What the reviewer says a mend needs: each `*1`'s other factors tied to the same sentence of the question as the given 1, counted over the whole reply, a price's "per 1 kWh" and a name's number ("phase 1") not counted; and it must pass `tests/review_times_one_1261.js` before a reviewer sees it.
- The foreman: one job, 2 orders in one wave (1 dropped after review, 1 landed), and 1 order outside it (the starter); none sent back by the foreman; by review e1 once, f1 twice. Probe keys written after `init` are not in its baseline: write them first, or `init` again (done here, six minutes). A stub that defines anything moves the probe: an empty stub, and `exports: []` where a module only adds to `Lantern`. The next wave starts at eight orders.

**Done in 1.24.60: a join code for a shared computer; five helps for the small models built and taken out** (Adam’s focus lines of 2026-12-14, answered 2026-12-15, and of 2026-12-10; `agent/reports/2026-12-16-1.24.60.md`; the plans `agent/orders/2026-12-16-rows-join.json`, `-round2.json`, `-round3.json`; the join code’s specification and the kit’s order in `agent/orders/2026-12-16-join/`). In the page: JOIN_CODE and JOIN_PROMPT (new), SHARE_CARD; in the kit: the two start scripts’ share mode; `site/lantern-sw.js`. Owed, in order:
- **Adam’s try** (`agent/QUESTIONS.md`, 0l): the Mac started with `share`, a phone scanning the code, a phone typing it; Windows as the sharing computer. Nothing of it has met a real llama-server with a model, a phone, a Mac or Windows.
- **NEXT: the front door** (his "yes" of 2026-12-15): `tools/starter --share`, the server on this computer only behind it, a queue with places for each device, limits, the same join code and the same `Authorization`/`X-Api-Key`, so the page carries over unchanged. Planned as one order with two reviews: `agent/orders/2026-12-16-join/f1-next-job.md` (500 to 800 lines of Go, opt-in, started by nothing until tried on his Mac). It answers `/metrics` in llama-server’s own form, so the waiting line works as it is; "3 ahead of you" in the page comes after.
- **Windows, each needing his laptop:** whether `Start-Process` keeps `#join=`; the key file left in `%TEMP%` (deleting it needs lines outside `:share_prep`, which the 1.24.58 replays hold byte for byte); the phone addresses printed before a code is known to exist; `%TEMP%` with `&`, `^` or `!` (now written with delayed expansion, judged by reading only).
- **Known and left in the join code:** the code is on the browser opener’s command line on the sharing computer (another user account there can read it); a `#join=` link opened in a tab already on the page is not taken until a reload; the browser’s own navigation timing entry keeps the first address; after `forget()` in one tab another keeps sending the code until it reloads; a link with a valid but wrong code replaces a kept one (needed, so a new share start can); with a key the server refuses `lantern-sw.js` and the icons to a device with no code yet, so the offline copy is not installed there until it joins; the Linux kit window does not show the code (the terminal and the page do); the library (Kiwix) still listens to the whole Wi-Fi with no code under `share`, as in 1.24.58.
- **The five helps for the small models are NOT in** (`CHANGELOG.md`, 1.24.60, has each one’s counts). Kept for the next try: the modules (`agent/orders/2026-12-16-rows-join/taken-out/`: AI_ENERGY_COST, AI_CARD_DOZEN, AI_SUPPLY_DAYS, and AI_ELECTRONICS and AI_SHEET as they stood), the sub-lead’s reading of the runs and its plan (`bench-plan.json`, the failed rows of both versions in `rows/`), the five acceptance tests (`tests/energy_cost_card.js`, `dozen_card.js`, `supply_days_card.js`, `base_resistor_say.js`, `sheet_total_line.js`) and seven replays (`tests/review_cards_1260.js`, `review2_cards_1260.js`, `review_resistor_1260.js`, `review2_resistor_1260.js`, `review_sheet_1260.js`, `review2_sheet_1260.js`, `tests/fixtures/review3_1260_energy/`), none in `npm test` while the modules are out. A new try must pass all of them before a reviewer sees it. What the reviews teach: (1) a card offered by matching a sentence’s shape passes whatever its free words can be (a count, a state, "equivalent", an adverb, another unit): do not match the sentence; read every number with its unit, as the checks already do, and offer the card only when each number is one of the card’s blanks and nothing is left over; (2) a message that tells a model to delete a line must know what the line was for: the label’s words inside quotes, the part’s kind by its number (2N7000, IRLZ44N), a second resistor on the same transistor; (3) a line handed for a sheet must be tried AND the cells that read the changed cell compared before and after (a range over a subtotal; an average that then takes in the total); (4) the rows are still there: power-bill fails on all six GitHub runs and on Adam’s 4B, make-sheet-excel on all six, make-electronics on both 4B modes and Adam’s 4B, egg-dozens on the 2B, the 0.8B and Adam’s 9B, water-days on Adam’s 4B and the 2B. Also read but not ordered: the 2B writing a result by hand after a right sum (`=CONVERT(26,"mile","km")/40` then `=6.5`: four or five rows in every 2B run; too near L6 (c)); the 2B and 0.8B copying a drawing guide’s description column whole.
- **AI_CHECKS questions any line that multiplies by 1**, even a 1 the question gives ("1 hour a day"): found by a check-writer; owned by no order yet.
- **LIBRARY_CATALOG has no way for a new card to say its shelf** (its table is private and built at load): a card’s own `shelf` read in `route()`, or an exported `addRecipe(id, shelf)`. And **a new card’s words move the search index’s rarity**: with the energy cards in, a lesson passage at 8.107 against a bar of 8 fell to 7.989 and was no longer offered. Any card added later will do the like: measure it (the split replay shows it).
- The foreman: four jobs (8 orders in two waves; 6 mends; 2 more; 1 sent back by the whole test run), 17 orders in the foreman and 3 outside it (the kit twice, the worker), all landed, none sent back by the foreman itself; an older replay (`tests/review2_share_1258.py`: the share card asks exactly three things a render) caught what no order's own tests did: run the older replays of a module an order owns BEFORE the whole run; by review, five pieces taken out by the lead. The next wave starts at eight orders. Cards, a message that deletes and a line that fills should each go to a reviewer BEFORE the others are built on the same idea: three cards failed for one reason.

**Done in 1.24.59: Lantern reads the library’s files itself** (Adam’s focus lines of 2026-12-09 and 2026-12-14, his answers of 2026-12-15; `agent/reports/2026-12-15-1.24.59.md`; the plans `agent/orders/2026-12-15-reader.json`, `-round2.json`, `-round3.json`; the rules and every round’s findings in `agent/orders/2026-12-15-reader/`). Twenty new modules: ZSTD_BITS, ZSTD_HUF, ZSTD_SEQ, ZSTD_FRAME, LZMA_RC, LZMA_DEC, XZ_STREAM, ZIM_SOURCE, ZIM_CLUSTER, ZIM_DIRENT, ZIM_ARCHIVE, ZIM_TITLES_WALK, ZIM_TITLES_MORE, ZIM_TITLES, LIBRARY_LOCAL_SAY, LIBRARY_LOCAL, LIBRARY_LOCAL_DOC, LIBRARY_LOCAL_FILES, LIBRARY_LOCAL_PANEL, LIBRARY_LOCAL_CLEAN, LIBRARY_LOCAL_VIEW; one line each in LIBRARY_ENGINE and LIBRARY_PREFETCH. Owed, in order:
- **Adam’s try** (`agent/QUESTIONS.md`, 0k): a real Wikipedia file on the laptop with no Kiwix; a tablet, a phone, the Mac. Nothing here has met a file larger than 100 KB or a browser other than Chromium. When his first file is in hand: compare every article the bench reads with kiwix-serve’s raw answer (a hand-written zstd decoder is proved on what Node’s encoder writes, not on what libzim’s wrote in 2024).
- **The AI’s own line for reading on (`ARTICLE: <title> / <section>`) is NOT in:** built (LIBRARY_LOCAL_READON, _SAY, _LINE), wrong in three reviews (24 of 417 replies opened the wrong article or section; 15 of 1,146 after the mend; 3 of 812 after it was cut to "as written or nothing", with a memory that changed how a later line was read), taken out. Kept: the modules (`agent/orders/2026-12-15-reader/taken-out/`), `tests/library_readon.js`, `tests/review_readon_1259.js`, `tests/review2_readon_1259.js`, `tests/review3_readon_1259.js` and their 2,375 replies (none of the four is in `npm test` while the modules are out). A new try must pass all four before a reviewer sees it. What the reviews teach: no memory at all between lines (review 3: the outline kept by the question’s text; titles "seen" changing what is a sentence); a cut name must equal the part shown; the instruction’s every word is a non-answer; and the way to end the guessing is rows a real model wrote (0k, 5), not a fourth reviewer’s imagination (CLAUDE.md, "Doors": "the rows the small models write are the evidence"). Until then the AI reads on only by what its one LOOKUP finds. Assist never had the line (`A.solve` does not read chatCommands).
- **Full-text search from the file** (the plan’s section 5: `X/fulltext/xapian` is a Xapian glass database; first its small sister `X/title/xapian`, words anywhere in titles). A sub-lead’s plan first. What titles-only costs was measured by a reviewer: named articles 144 of 150 (Kiwix 143), unnamed 5 of 50 (Kiwix 35).
- **The engine’s side of title search** (LIBRARY_ENGINE, 59,560 characters: split first): "the", "of" and "list" are dropped from a question’s words before titles are asked, so "History of X", "The X Y" and "List of ..." are never a prefix (0 of 20 each in the second titles review; with them tried first, 20 of 20 for the first two); "John Davies" ranks before "John Davies (bishop)"; C++, AT&T and McDonald’s are lost in how words are split.
- **Kiwix first or the files first** when both are there (0j, 2): Kiwix while it answers, as built.
- **The view:** pictures (an entry’s bytes as a blob address: safe for raster pictures, not SVG); a `lantern-library:` link inside an article may name another open book; text of an SVG and a video’s fallback text are lost; the view’s z-index equals the share pill’s. How it looks is Adam’s.
- **The outline (LIBRARY_LOCAL_DOC):** an h2’s text holds its h3 and h4 paragraphs without their headings; infobox tables are left out with their links; a book whose chapters are h1 gets no sections; a `pre`’s line breaks are folded. A 5 MB article takes about 8 seconds to outline in JSDOM (parsing is most of it).
- **The decoders:** zstd’s XXH64 and xz’s CRC64 and SHA-256 checks are skipped (a "check this file" button, with MD5, is owed); decoding runs on the page’s own thread (a 16 MiB xz cluster: 0.8 s; a Web Worker is owed if a real file shows it).
- **Reads on a slow stick:** a lookup on 509,000 titles made about 8,000 small reads, 58 distinct 64 KiB blocks cold and 7 warm (about 1.2 s cold at 20 ms a block, by a reviewer’s sum, not a measure).
- **Known and left in the answerer:** a read that timed out keeps running underneath; a non-HTML entry asked as an article comes back as text; `open()` resolves before its detect has settled.
- **The bench on GitHub has no library file:** a small ZIM built in the workflow from openly licensed text would let the 0.8B, 2B and 4B runs include library questions through the reader.
- The foreman: three jobs (11 orders in two waves; 9 mends; 2 more), all 22 landed, none sent back by the foreman; by review, nine orders were mended once and two twice, and one piece (the ARTICLE: line, three rounds) was taken out by the lead. A split made in a mend round needs the tests’ module lists brought along (five new sibling modules; the lead and a check-writer did it). The next wave starts at eight orders. `foreman start` and `integrate` take over ten minutes with agents on the same two processors: run them in the background.

**Done in 1.24.58: one strong computer serves Lantern’s AI to the others** (Adam’s focus line of 2026-12-14; `agent/reports/2026-12-14-1.24.58.md`; the plan `agent/orders/2026-12-14-remote.json`, the specification with its three rounds `agent/orders/2026-12-14-remote/spec.md`). In the page: SHARE_ADDRESS, QR_ENCODE, AI_QUEUE_VIEW, SHARE_CARD (all new); in the kit: the two start scripts’ share mode. Owed, in order:
- **Adam’s try** (`agent/QUESTIONS.md`, 0i): the Mac started with `share`, a phone on the address. Nothing of it has met a real llama-server, a real Mac, Windows or a phone.
- **The library’s own reader: done in 1.24.59 (above).** Its plan: `agent/orders/2026-12-15-reader/PLAN.md` (a sub-lead’s: nine orders in two waves, 14 new modules, titles only in its first version; zstd and xz decoders written by hand; read it whole, and its questions Q1 to Q5 are in 0j). The openZIM wiki could not be opened from the session: the format facts were read in libzim’s source, and those marked "from memory" are read before building.
- **Windows:** the `.bat` hands the page the first address `ipconfig` lists (a VPN’s or a virtual adapter’s may come first, and the page then shows no code); it does not check the port; it does not keep Windows awake (SetThreadExecutionState through PowerShell would). Each needs a Windows computer to try: not written blind.
- **Adam’s answers of 2026-12-15, to the lead’s message after 1.24.58** (his words after each question). "Open sharing or a join code? Without one, another computer on the Wi-Fi could pose as the address." : "a join code". "A front-door program with a real queue: yes or no?" : "yes". "For the reader: may 0BSD code be ported, and is titles-only search enough at first?" : "yes titles only for search is fine as long as the AI and/or user can read further what it chooses based on the search". So:
  - **The join code is to be built** (s1-remote.md, R4): a fresh code each share start, carried in the QR code, entered once on a device; it crosses the Wi-Fi unencrypted, so it keeps out passers-by and a computer posing as the address, not a determined listener. First read at tag b11435 whether llama-server serves the page itself without the key (if not, the code waits for the front door).
  - **The front door is to be built** (R5): `tools/starter` with `--share`, the server behind it on this computer only, a queue with places for each device, limits, the join code. A new program listening on a network: built, reviewed twice, then tried on his Mac before it is what `share` starts. The limits a teacher or a ward needs are still asked (0i, 4).
  - **The reader’s first version is titles only**, and it must let the AI and the person read on: an article found by title is opened whole (its sections, and the articles it links to by title), not only a first passage. Put that in the reader’s orders as an acceptance check. On 0BSD code, asked again the same day: "code under the 0BSD licence may be ported" (now in `CLAUDE.md`, "Licences"). So the xz decoder may be ported from the xz authors’ own 0BSD decoder, once its licence is read on its page and named in the module’s header.
  - Order: the reader is done (1.24.59) and the join code (1.24.60); NEXT is the front door (above, "Done in 1.24.60"), unless Adam answers 0k, 6 otherwise.
- **The address shown can be another computer’s** if it copies this server’s model name and the person opens a crafted link (review 2). The join code (R4) or the front door (R5) ends it: both wait for Adam.
- A Docker bridge (172.17.0.1) or a self-assigned 169.254 address listed first is handed over and phones cannot reach it: prefer the default route’s address. `hostname -I` prints IPv6 addresses as broken "Phones on this network" lines (so before 1.24.58). `SHARE` in capitals shares in the `.bat` and not in the `.sh` (so before).
- The waiting line: how it looks at the top of a phone (three lines over the title bar; taps pass through) is Adam’s to judge. Chat’s header on a shared page said "on this device: no model loaded yet" while the server answered (a reviewer saw it; Chat’s, not looked into). The AI is not told that others wait. A dropped question is sent by Chromium two or three times, with or without the module (a reviewer’s measure): a real model would answer it more than once.
- The AI cannot make a QR code yet (`Lantern.qr.matrix` is there; a MAKE kind or a Draw shape is owed).
- The foreman: five orders (four in the page), all landed; r1 and c1 three rounds each, a1 two, k1 three, q1 one. The next wave starts at eight orders.

**Done in 1.24.57: the full prompt's fixed start, the library asking ahead, a music example as long as the question asks**
(one order for each of Adam's open focus lines; `agent/reports/2026-12-13-1.24.57.md`; the plan
`agent/orders/2026-12-13-prompt-library-music.json`, the three sub-leads' findings and the specification in
`agent/orders/2026-12-13-prompt-library-music/`). In the page: p1 (ASSIST_CORE: the NEED pair moved to after FUNCTIONS),
l1 (LIBRARY_PREFETCH and one hook in LIBRARY_ENGINE's `get()`), m1 (AI_MUSIC_BARS: the prompt only). Owed, in order:
- **Read, 2026-12-14** (Adam's eight runs that day, built-in engine, full prompt, library on: 1.24.56 then 1.24.57;
  and GitHub's two 4B runs of 1.24.57). Passed of 156, 1.24.56 to 1.24.57: the 9B 150 to 151 (A) and 149 to 149
  (B); the 4B 141 to 142 (A) and 132 to 134 (B). **The three music rows now pass on the 4B** (make-music-original,
  -waltz, -minor-b; on GitHub make-music-original passes in both 4B runs, and the waltz in one: in the other it now
  fails for its last note, not for a short melody). **p1, one row:** `kg-lb` on the 4B, "Convert 5 kg to pounds.",
  first reply "NEED: What is the conversion factor or function available to convert kilograms to pounds?" where
  1.24.55 and 1.24.56 wrote `=CONVERT(5,"kg","lb")`. It is the kind foreseen (one number, the NEED pair now right
  above the question); it is one row on one model on one engine (GitHub's 4B passed it twice; the 9B lost nothing),
  so by the rule below p1 stays, and the row is watched: a second such row moves it back. A set's seconds: the 9B
  1,411 to 1,238 and 1,398 to 1,241; the 4B 889 to 710 and 787 to 717 (reading the prompt: 587 to 505 s, 665 to
  563, 377 to 328, 395 to 338). The library on the 9B's set A: 2.2 s a question to 0.88 s (suggestions 1.42 to
  0.57 s), but the second run was not cold (Adam, 2026-12-14: "the pc was not restarted; however, the old lantern was shutdown and the new .57 was started right before the run"): Windows still held the library file from the day’s earlier runs, and 0.88 s is what 1.24.56 itself took on its second set that day (0.85 s). So there is no figure for l1 yet: it needs set A on each version straight after a restart of the computer. The dissolve
  row of 1.24.56 passes on both models (`dissolve 3 2`). Not read yet: what the models answered to "How do we
  know it is right?" (the lab's). The eight files are in `train/runs/` (Adam, 2026-12-14, to the question whether to keep them there: "yes"): `lantern-bench-202612141302.json` to `...1512.json` are 1.24.56 (the 9B A and B, the 4B A and B), `...1710.json` to `...1816.json` are 1.24.57 (the 9B A, the 9B B, the 4B A, the 4B B).
- **Read the 4B's run of 1.24.57 on GitHub against 1.24.56's FIRST** (`tools/compare_runs.py`; the 4B gets the full
  prompt): any formula question with fewer than two numbers that now comes back as a NEED, or with the tank's words,
  is p1's doing: the example stands nearer the question. Two such rows, or the same row on two models, and p1 is
  moved back (one block in `A.buildPrompt`; `tests/prompt_order.js` and three messages in
  `tests/fixtures/library_timing_baseline.json` go with it). Then the three music rows on the 4B
  (make-music-original, make-music-waltz, make-music-minor-b): 8 bars of melody now?
- **Adam's runs** (`agent/QUESTIONS.md`, 0h): 1.24.56 first if not yet run (the lab is waiting on it), then 1.24.57;
  and one COLD run of set A's library questions on each, for the library's wait.
- **The library on a real stick**: nothing of l1 has met a real kiwix-serve. If a cold `summary.libraryTime.lookupMs`
  does not fall by about a third, the stick reads one thing at a time: keep the reuse, set the pool to 1 or 2.
  Known and left: where a single answer takes about the engine's whole limit (6 s a suggestion, 10 s others), 14 of
  a reviewer's 1,231 lookups differ from 1.24.56 (`tests/fixtures/review_1257_library/review2_cases.json`, A6 and D2).
  The clock's suggestMs, searchMs and pageMs are now the wait after the engine asked, and `libraryTime.requests`
  counts what the engine asked, not what reached the server: `tools/bench_pane.js` and the lab should read it so.
  The two reviewers' harnesses are kept (`review1.js`, `review2.js`; most of an hour each) and are NOT in `npm test`:
  a short replay of them is owed. LIBRARY_PREFETCH copies the engine's GENERIC list and phrase rules to guess the
  next addresses: if the engine's change, a guess only wastes a request, but bring the copy along.
- **Lantern's own reader of the library's files: Adam says build it (2026-12-14), for any device** ("If we have it
  built into the browser it should run no matter what device we utilize (tablet, mac, pc, etc.)"; `agent/FOCUS.md`).
  So the aim is not speed: it is the library with no kiwix-serve, on a tablet, a Mac or a PC alike. The next lead
  takes it first. Start with a sub-lead's plan: the ZIM format read in pieces from a file or folder a person grants
  (as the models are; say what a tablet's browser allows: a file picked by hand, no folder), its clusters'
  compression (zstd, and xz in older files: a decoder each, in the page), articles found by title from the file's
  own index first; then the full-text search, which inside a ZIM is a Xapian database and is the hard part (say
  what can be done without it: titles, and a search of titles' words). LIBRARY_ENGINE asks through one `get()`:
  the reader answers the same three kinds of address (suggest, search, raw article) so nothing above it changes,
  and the Kiwix server stays as the other way in. Before:
  **Lantern's own reader of the library's files** (his line, still open): s2-library.md, section 6: it would not make
  a stick faster; it would let the library work in the app's browser pane and without kiwix-serve, and it needs
  Kiwix's full-text search built for the browser. Ask before building (0h).
- **What goes back for a short melody is unchanged**, and still offers "or end the chords at bar 4", which fails a
  question that asks for 8 bars; its hint still shows four bars of chords over three of melody (the 0.8B copies that
  pair: 30 replies). The replacement was built, failed two reviews (57 of 644 cases) and was taken out: no guard told
  "an 8-bar tune" from "an 8-bar chord progression, no melody". A new try must pass
  `tests/fixtures/review_music_bars_1257.json` before a reviewer sees it. Two forms not yet tried, neither of which
  claims anything of the question: the hint's pair made 4 over 4 for every song (AI_MUSIC's own text: an order on
  AI_MUSIC, after its split); the line said without its second branch only when the model's own title or first line
  repeats the count.
- make-music-march-b: `asks()` in AI_MUSIC does not know "march", so no guide is shown and the 4B answered with
  LESSON. make-music-brass-b: the hint's "arrange orchestra" copied. A song with a clash in a bar gets two chord
  lines that contradict each other. AI_MUSIC reads "8 bars of gold" and "holds 8 bar" as a count; "12-bar blues"
  and "the first 8 bars of Ode to Joy" get no guide at all. Each an order on AI_MUSIC (15,574 characters: split first).
- The arrow after a card's line in the full prompt stays: 0 of 1,852 kept rows of the 4B, 9B and 35B copied it.
- The foreman: three orders, all landed; l1 and m1 were each sent back twice by review (m1 then cut to its prompt).
  The next wave starts at eight orders.

**Done in 1.24.56: two messages Lantern sends back to a model** (Adam’s focus line of 2026-12-12; the lab’s L6 (d) and
L7 (a); `agent/reports/2026-12-12-1.24.56.md`; the plan `agent/orders/2026-12-12-messages.json`, the specification with
every round in `agent/orders/2026-12-12-messages/spec.md`). In the page: q1 (AI_QUESTION_SAY and one place each in
ASSIST_CORE and ASSIST_CHAT: the lab’s wording B for a number not in the question) and v1 (the dissolve’s refusal in
AI_DOOR_VIDEO_CMDS: what the line names, the clips that can be named, the line’s own form; no fade in). Owed, in order:
- **Adam’s rerun** (`agent/QUESTIONS.md`, 0g): the 9B and the 4B on 1.24.56, sets A and B. No model has been sent
  either message as built.
- **The line for this block with its numbers filled in (`dissolve 3 2`) is NOT in:** built, wrong in three reviews
  (a gap; a title or a picture on another track before the clip; a picture laid over the first clip), taken out. All
  958 reviewers’ cases are kept (`tests/fixtures/review*_dissolve_say_1256.json`, replayed by `tests/review_12456.js`):
  a new try must pass them before a reviewer sees it. If the row still fails on the small models, try first the lab’s
  L7 (b) (a line of the model’s own words under the film’s name), which changes no rule.
- **Fade in for a question about the film’s start is not offered in that message.** A model that answers "fade my
  video in" with `dissolve 1 2` is told what dissolve names, not that fade in exists (the prompt’s list still has it).
- **With no clip that has one before it** (one clip alone) the dissolve’s message ends at "to blend from" and
  AI_DOOR_ACT’s list of lines for the question follows; for a question that says "fade" that list is fade in and fade
  out with `<seconds>`. AI_DOOR_ACT’s, for every refusal: an order of its own if the rows show harm.
- **Wording B in Chat goes only on the first thing Lantern sends back in a turn**, with no passages in Chat’s record.
  After a LOOKUP, a LOOK, a lesson or an example the old words go: untested by the lab, so unchanged. If the lab
  measures those, widen it.
- **The number message beside another doubt** (water-days on the 4B: a line never used, and the number) is sent as
  before. The lab’s next test, if wanted: wording B with the other doubt said first.
- **The small models on GitHub, 1.24.55 against 1.24.54** (`agent/orders/2026-12-12-messages/runs-1.24.55.md`): 0.8B
  68 to 68 and 52 to 53 (library), 2B 92 to 96 and 96 to 96, 4B 126 to 125 and 124 to 121; no pair under p = 0.12;
  two pairs on different processors. Every MAKE block now has its first change on a line of its own (the question
  1.24.55 left open: answered, on these three models). The 4B: 7 rows fail with the same reply on both versions
  (the list under 1.24.54 below stands); door-pdf-keep-turn lost once on the 4B (`keep pages 1 3 4`, then `rotate
  pages 2 right`: the page number after the keep): one run, not a finding. The set on GitHub has no dissolve row.
- The foreman: `start` compares the probe with stubs against the probe at `init`, so a new probe key must be in the
  probe BEFORE `init`, and must record the same with a stub as with no module (this job paid two browser runs to
  learn it). An order sent back five times (v1) means the next wave starts at eight orders.

**Done in 1.24.55: the prompt cache's rule, the shown lines of three doors, the question's own number read whole**
(Adam's two focus lines of 2026-12-11; `agent/reports/2026-12-11-1.24.55.md`; the plans
`agent/orders/2026-12-11-cache-edit-rows.json` and `-2`, `-3`, `-4`, each order's specification and each round's
findings in `agent/orders/2026-12-11-cache-edit-rows/`). Eight orders, then three rounds that narrowed and took out.
In the page: c1 (PROMPT_CACHE), d1 (AI_DOOR_HEADER), the shown lines of the sort and of add row and insert row,
n1 (AI_SCI_NUMBERS, cut down) and n3 (the hook in AI_CHECKS). Owed from it, in order:
- **Adam's rerun** (`agent/QUESTIONS.md`, 0f): the 9B on 1.24.55, sets A and B. The lab reads `cached` (L5) and puts
  this build's `A.solve` over its kept replies (L6).
- **Read the small models' runs of 1.24.55 on GitHub against 1.24.54's** (`tools/compare_runs.py`): door-pdf-keep-turn,
  door-pdf-front-number and door-sheet-sort are in set A. Does the 9B, the 2B, the 0.8B now write its first change
  on a line of its own, or after the name (`MAKE PDF EDIT: Pump manual.pdf keep pages 1-4`)? If after the name: the
  next step is the item of 1.24.53 below, "the door's first line, by asking and not by doing".
  1.24.54 against 1.24.53 was read in this job (`agent/orders/2026-12-11-cache-edit-rows/runs-1.24.54.md`): the 0.8B
  72 to 68 and 53 to 52 (library mode), the 2B 88 to 92 and 95 to 96, the 4B 126 and 124 on both, no pair with
  p under 0.39, every pair on different processors: no finding. The 4B's 8 and 10 failed rows are the same rows
  with the same first reply as on 1.24.53: the list under 1.24.54 below stands, and is work.
- **Three rules that read a model's line, each built, failed two reviews and taken out** (the modules are
  1.24.54's again but for what they show; the candidates are in the orders folder's rounds and in git's history
  of `wip-2026-12-11-cache-edit-rows`; every reviewer's cases are in `tests/fixtures/review*_1255.json` and are
  replayed by `tests/review_12455.js`: a new try must pass them before a reviewer sees it):
  - a sort whose way is against the question's ("lowest first" and `... down`): 95 of a second reviewer's 178
    right sorts were sent back. The phrase is in a name, a heading, a note to type, about how the sheet is now, in
    a two-level sort; and the handed line kept the model's other column. What still stands from it: the wide sort's
    handed line carries the model's own way, right or wrong (door-sheet-sort-b's second round).
  - the new row's own cell name in front (`add row A7 | Femi | 81 | 64`): 27 values a person wanted typed were
    taken off ("add seat a seven for Gil"). Lantern cannot tell a name from a value by looking at the line, the
    sheet and the question. Next form to try: by asking, once ("A7 is the cell the new row starts in: if it is not
    a value, write the line without it"), measured on the rows.
  - "The film's last 3 seconds are from 44 to 47.": shown wrongly for 31 of 159 questions that first change the
    film's length in words no list holds. Next form: a title command that takes the end itself is already there
    (`title "The End" at end for 3`): show THAT in the title line's meaning, and let Lantern do the sum.
- **L6 (b) and (c): where a number came from.** `Lantern.aiNumberFrom` is asked by the two checks and returns
  null. Five looks, then one, failed three reviews (61, 106, 58 made-up or wrong numbers let through). 763 pairs
  kept. The lab's wording test (d) comes first: many of those are honest figures in a wrong formula, which the
  NEED message never mended either.
- **Scientific notation, known limits:** a label before a unit read as a number ("gate 2E30 kg"); `2e30kg`, a bare
  `10^6`, a real minus sign, "1.5e3-2.5e3 kg" not read; LIBRARY_CHECKS's own reader still breaks "5.97 x 10^24 kg"
  in a passage; AI_NEED_GIVEN compares a NEED's number as text ("6.0e24" against "6 x 10^24").
- **door-look-video-b** (one run-away reply, once): if it recurs with the same reply, try the door's look block
  last in the system prompt, and "Its titles, each with when it shows" as the titles' heading.
- **Seen on the way, not mended:** on a sheet whose cells start in column AA, `add row` writes into A1 (the same on
  1.24.54); "A5-2" and "A7-01" as a new row's value are read as formulas; the prompt cache sometimes loads a state
  and saves over it in the same feed (safe in the stand-in runner; on a card it rests on the queue's order: for
  the lab); the review 6 and 7 keep fixtures declare their `R155_*` block twice (harmless).
- **A worker overwrote an older test of the same name** (`tests/review_1255.js`, 1.24.15's): found by `git status`,
  restored; the new one is `tests/review_12455.js`. The lead named it. Check `git ls-files` before naming a test.
- The foreman's `check --out` writes the bundled page, not the inner source: an order's notes should say
  `node tools/bundle.js decode`. The next wave may start at eight orders; this one sent five of eight back.

**Done in 1.24.54: the cards owed from the 9B's rows, and the model lab's L1** (Adam's two focus lines of
2026-12-10, which both stay open: each is a standing aim; `agent/reports/2026-12-10-1.24.54.md`; the plans
`agent/orders/2026-12-10-cards-bench.json` and `-2.json`, each order's specification in
`agent/orders/2026-12-10-cards-bench/`). Six orders landed (k1 to k6); the escape part of k1 was taken out after
review 2. Owed from it, in order:
- **Adam's rerun** (`agent/QUESTIONS.md`, 0e): the 9B on 1.24.54, sets A and B. Its file now holds each round's
  figures and the prompts: the lab reads it first (`agent/LAB.md`, "From the lead").
- **Read the small models' runs of 1.24.54 on GitHub against 1.24.53's** (`tools/compare_runs.py`; orbit-speed-b,
  miles-minutes-b, walk-hours-b, bus-hours, miles-speed are the rows the new cards reach). 1.24.53 against 1.24.52
  was read in this job: the 0.8B gained 10 and lost 7 (p = 0.63), the 2B gained 8 and lost 12 (p = 0.50), on
  different processors each time: no finding either way. The 4B: 126 of 134 on both, no question moved (176
  minutes on a Xeon 8573C against 110 on an EPYC 9V74).
- **Eight rows the 4B fails with the same first reply on 1.24.52 and 1.24.53, on two processors** (that is
  work, by CLAUDE.md's rule): door-pdf-find (no MAKE block), doors-host-guesses, health-fit (no sentence backed
  by a lesson passage), make-house (no roof on its wall), make-music-original and make-music-waltz (the chords
  go on four bars past the melody), make-road-horizon (the reply ran away), water-days (asked for a value). The
  two music rows share one cause and are the first to trace.
- **L2, in a version of its own**: ASSIST_CORE's full prompt, every line that depends on the question moved to
  after FUNCTIONS (the NEED example shown when the question has fewer than two numbers is the measured case),
  and with it the next item (what a card gives said above its line). Nothing else that touches the prompt in
  that version, so the 4B's run and Adam's 9B run compare cleanly; measured with L1's figures.
- **The travel card's templates are narrow by design**: 25 of a reviewer's 72 fitting questions get it. The 47
  misses are in `tests/fixtures/review_cards_travel.json` ("How many hours to travel 300 km at 75 km/h?", a speed
  said first, "journey", "boat", a comma in a number). Widen only with templates, each tried by a reviewer; never
  with a loose pattern. The same for `orbit-speed` (20 of 69): "What is the orbital speed at 700 km" keeps its
  old Hohmann card (`hohmann-dv-alt`), which was wrong before and is wrong still.
- **Escape questions, not mended** (review 2 of k1, `tests/fixtures/review_cards_orbit.json`): a surface escape
  question is still given `escape-v` (a height to fill) beside `planet-escape`; escape from a height is still
  given the surface card. Two forms failed (a digit in the question; a number with km). Next form to try:
  whole-sentence templates for the two plain questions, as `orbit-speed` has.
- **Distance from speed and time, speed from distance and time**: no card yet (only the time is asked in the
  rows seen).
- `tools/bench_headless.py` should print `summary.promptTime` and each row's `time` in the job's log;
  `tools/bench_pane.js` keeps the whole report in the page's storage, `prompts` included (about 1 MB a set: drop
  it from the stored copy if a save fails); `train/log_to_runs.py` then carries the fields.
- AI_BENCH is 30,600 characters (three times the ceiling) and grew again: its split is an order (item 2).
  AI_ORBIT_UNITS is still an empty stub; AI_TRAVEL_CHECK's name says check and it is a card.
- The next wave may start at eight orders; this one had three, one sent back twice (k1) and re-planned.

**Done in 1.24.53: five of the 9B's failed rows of 1.24.52** (Adam's focus line of 2026-12-10, which stays open: it
is a standing aim; `agent/reports/2026-12-10-1.24.53.md`; the plan `agent/orders/2026-12-10-9b-rows.json`, the
sub-leads' findings and every order's specification in `agent/orders/2026-12-10-9b-rows/`). Eight orders planned,
five landed, three dropped after three reviews. Owed from it, in order:
- **Adam's rerun** (`agent/QUESTIONS.md`, 0d): set A and the whole of set B on the 9B, and the 35B if he can.
- **Read the small models' runs of this branch on GitHub** (0.8B, 2B, 4B) against 1.24.52's with
  `tools/compare_runs.py`: the five rows, and that nothing was lost.
- **The door's first line, by asking and not by doing** (the two PDF rows; five real rows in the fixtures). When a
  block's header reads whole as a command that no line under it makes, do nothing with it, and send the block back
  ONCE: "The first line after MAKE PDF EDIT: is the block's name and is not done. If keep pages 1,2,3,4 is a change,
  write it on a line of its own under the first." A reply that comes back the same is taken as it stands. Three
  reviews showed that no rule can tell a name from a change (`kept-for-next/` has the candidate module, the
  lead's test and three reviewers' fixtures: 387 cases). It costs a round where the header was only a name:
  measure that on the door rows before it goes in.
- **(orbit: done in 1.24.54; escape: tried and taken out, see above)** The orbit and escape cards that fit the question (sub-lead s1's order O2, in `not-built.md`): the prompt's
  only card for "how fast ... 400 km above the Earth" was a Hohmann delta-v card, and a surface escape question
  got the at-altitude card. Prompt side, so no reader to review: AI_RECIPES, ASSIST_CARDS, PLANET_DATA.
- **(done in 1.24.54, for the time asked)** A card for time, distance and speed in place of the dropped check (the cycling minutes, twice in Adam's
  screenshots): the card whose blanks are the question's (distance, speed, the unit asked), offered for a
  question that matches a plain template whole, as the amps card is. The dropped check, its test and three
  reviewers' fixtures are in `kept-for-next/` (t4).
- **Say what a card gives above its line, never after it**: ASSIST_CORE's full prompt prints
  "={watts}/{volts}   -> amps" for every card (the 1.24.6 lesson: the 2B copied the arrow 24 times). One order on
  ASSIST_CORE, measured on all three small models.
- **The 9B declines before it looks** (sub-lead s4): 8 of 20 set B fact questions and 7 of 20 of set A began
  "Not in my library" and were rescued by Lantern's search (14 of 15). The decline rule and its example stand
  right after the LOOKUP rule in ASSIST_CORE's prompt.
- Not built, each with its order written (`not-built.md`): the word the checker could not point at in the seasons
  answer (LIBRARY_CHECKS `pointTo`, "being"); a fact row's reply kept whole in a run's file (done in 1.24.54); the sunset sky ("change that line to", AI_DRAW); a
  roof drawn on its point; the text a model typed as "the result" when the lines worked out another
  (letters-refrigerator, AI_RESULT_CHECKS); the amp-hours line as the reply to write (AI_CHECKS).
- Found on the way: `heightAsRadius` in AI_CHECKS counts `CONVERT(h,"km","m")+6371` as already corrected, so
  `=ORBITT(CONVERT(35786,"km","m")+6371)/3600` gives 18.72 h unquestioned (right is 23.93); an existing check
  questions the right `VISVIVA(...,CONVERT((300+35786)/2+6371,"km","m"))`; `libraryVerify` passes "Ir [1]"
  against a quote that says Fe; a wheel item "P = V x I (W)" is read as V x I x W; AI_DRAW sends a deep blue
  dusk sky back to orange; CHEM_DATA's header calls its bracketed masses "the most-stable mass number", which is
  not so for lawrencium (266) and hassium (271) by the pages a reviewer opened: the figures need a named source
  read (IUPAC's table) before any sentence uses them again.
- AI_ORBIT_UNITS and AI_TRAVEL_CHECK are empty stubs in the page: fill them or take them out with the next job
  that plans those two.
- **Where the library's time goes, from his run of 1.24.52** (`train/runs/lantern-bench-202612101326.json`,
  `summary.libraryTime`, 20 questions): of about 8.3 s a question, the model's two waits were about 5.0 s and
  the library's lookup about 1.6 s (1.0 s of it title suggestions, 0.6 s searches; fetching and cutting the
  articles under 0.05 s). So a built-in reader of the library's files could save at most about a fifth of a
  library question; fewer suggestion requests would save most of that with no new module.
- The next run starts at eight orders a wave: every order of this wave was sent back more than twice.

**Done in 1.24.52: Adam's focus lines of 2026-12-09 on the card's memory, the card and the model at start**
(`agent/reports/2026-12-09-1.24.52.md`; the plan `agent/orders/2026-12-09-unload-card.json`, the sub-leads'
findings in `agent/orders/2026-12-09-unload-card/`). Four orders landed. Owed from it:
- **Adam's try** (`agent/QUESTIONS.md`, 0c): Task Manager after setting the AI aside; whether the model loads
  at open; a run of set A with the new clock.
- **Lantern's own reader of the library's files** (his line under "New modules or tiles wanted", open). First
  read his next run's `summary.libraryTime`: if the library's part is small beside the model's, say so before
  building. Then a plan by a sub-lead: the ZIM format read in pieces from a folder a person grants (as the
  models are), articles by title first; the full-text index inside the file is the hard part and may stay with
  the Kiwix server. What the library asks today, per question: up to about 17 title lookups and 5 full-text
  searches a book, one after another, then up to 10 whole articles fetched and parsed: fewer and parallel
  requests may save more than a new reader, and need no new module.
- The probe has no area for the unload or the start (the sub-leads wrote the lines; a new baseline was not taken).
- The chip, the start card and the bench's clock were not tried by a reviewer.
- `ONE_STARTER_SPEC.md` now names FITSQ and `&model=`; the .ps1's test of a model's name should use `-cmatch`.
- **Video decodes a run of pictures twice when the wanted one is late** (found by the reviewer while steadying a
  test, 2026-12-09): the feed loop can run 30 pictures past the wanted one and flush, and the next request then
  starts again from the sync picture with a new decoder (35 more coded pictures in the case measured). Wasted work
  on a slow computer: an order on VIDEO_DECODE, after its split.
- tools/bench_headless.py keeps the new time fields in its files but does not print them in the job's log.

**Done in 1.24.51: Adam's two focus lines of 2026-12-09** (`agent/reports/2026-12-09-1.24.51.md`; the plan
`agent/orders/2026-12-09-starter-video.json`, the sub-leads' findings in `agent/orders/2026-12-09-starter-video/`).
Four orders landed. Owed from it:
- **Adam's try** (`agent/QUESTIONS.md`, 0b): the starter on Windows (never run there), and whether the freeze is gone.
- **A way to run the kit's Windows scripts before he does.** Twice now a fault that any run would have shown
  reached his laptop (1.24.48's look for a browser found none on every computer). No PowerShell could be
  installed in the session (refused). Ask whether a GitHub Actions job on `windows-latest` may run
  `kit/lantern-engine.ps1 assess` and the `:findbrowser` routine on each push: a workflow file is his to approve.
- The .bat misses a browser under a folder whose name holds `!` or `%` (the .ps1 finds it): a mend needs the
  routine read with delayed expansion off.
- VIDEO_DECODE is 13,500 characters and grew again: its split is an order (the queue's item 2).
- The orders on VIDEO_MONITORS (the count) and on the panels (their own copies) were not tried by a reviewer.

**Done in 1.24.50: the first cut of the split's first family, and Video's decoder given a time limit**
(`agent/reports/2026-12-08-1.24.50.md`; the plan `agent/orders/2026-12-08-split.json`, the sub-leads' plans in
`agent/orders/2026-12-08-split/`). Six orders landed. What is owed from it, in order:
- **Adam's try on the laptop** (`agent/QUESTIONS.md`, 0a, step 6): with a model on the NVIDIA card and the AI NOT
  set aside, does a loaded video now show, and what does the status line say? Every decoder in the tests was a stand-in.
- **The second cut of the three that still hold a large function** (each planned; one Opus order each, no two
  share a module): ASSIST_CHAT's turn into a driver and eight round steps (`split_ASSIST_CHAT.json`, order s1b, 11
  modules; its replay `tests/fixtures/split_assist_chat/` is the proof); AI_CONTROL's `circuit` into nine through a
  state object and `layout` (`split_AI_CONTROL.json`, `order_next`); AI_DOOR_READ's `readPages` and `fill`
  (`split_AI_DOOR_READ.json`: the trap in `fill` is `tailFits`, which calls the loop again). These are rewrites,
  not moves: each needs its old-against-new replay AND a reviewer.
- **VIDEO_DECODE itself is 13,000 characters** (it was 11,400, over before): its split is an order.
- **The foreman refuses a NEW module over the ceiling** (size is a hard finding): a large function can only stay
  in its old module or be rewritten into pieces. Plan every split with that; the lead asked to lift the ceiling
  for one wave and the session's own check refused it (rightly: the ceiling is the rule).
- Video's last form was not tried by a third reviewer. The two doors' new parts are not in `tests/ai_isolation.js`
  (it lists no AI_DOOR_* module): add the door family there.
- Then the next families of item 2: the rest of AI_* (AI_STATION 117,000, AI_SCENE 108,000), SHEET_*, WRITER_*.

0. **Done in 1.24.47: job zero, the engine build** (`agent/reports/2026-12-07-1.24.47.md`).
   The whole `npm test` passes on it (199 suites, one of them the foreman's
   probe, `tests/foreman_probe.js`). Left for item 1: the two starters, and
   both engines able to be loaded at once. The kit's scripts and README still
   describe a model server.
**Done in 1.24.49: the page's side of Adam's focus line on resources** (`agent/reports/2026-12-08-1.24.49.md`;
`RESOURCES_SPEC.md`). What is owed from it, in order:
- **Adam's try on the laptop** (`agent/QUESTIONS.md`, 0): does Video play once the AI is set aside; what the
  two chip buttons offer in his Chrome, and the 4B's speed on the Intel chip.
- **Done in 1.24.50 (with stand-in decoders; his laptop has yet to show it):** Video's decoder waited with no time limit (VIDEO_DECODE `stalled`, the monitor's `busy`): a starved
  decoder shows an empty viewer and says nothing. An order on Video: a time limit, then the `<video>`
  fallback or a fresh decoder, and a sentence. This is the likeliest cause of his empty viewer (a reading).
- **The starter measures what the page cannot**: how full each card and the memory are (nvidia-smi's used
  memory, both chips), passed in the address; the section then says it.
- **The AI told in its own lines**: with a door open on Video, what Lantern says to the model when the AI
  was set aside or a conflict stands (the focus line says "the user and or AI").
- **A smaller model by itself**, or the server, offered in the card where setting aside is not wanted
  (the AI's door on Video needs the AI while editing).
- Needs for other tiles, each only when read in its code. A third reviewer for RESOURCE_NEEDS' last form.

**Adam's first try of 1.24.48 on the laptop (2026-12-08), and his focus line.** Both
engines started from the new starter on Windows (NVIDIA RTX 3500 Ada, 12 GB; an Intel
chip beside it; 32 GB; 32 threads). Set A quick, the 4B, 19 of 19 both ways: the kit's
server 465.6 s, median 3.4 tokens a second (Firefox; the server runs on the processor,
`-ngl 0`, unless the word `gpu` is given: "the intel" in his words is the processor and
memory); the built-in engine 109 s, median 14.6 (Chrome, the NVIDIA card at 100%, 6.2 of
12 GB held). The two files were pasted into the chat, not attached: they are not in
`train/runs` (ask him to attach them). **What he found, now the first line of
`agent/FOCUS.md`:** with a model on the NVIDIA card the Video tile drops its frames (a
12 GB model: all of them after a second) and with the 4B there the video does not show
in the viewer at all; with the model on the server it plays, dropping some. He asks for
an assessment of the computer, what each tile needs, and a prompt to switch to a
recommended arrangement. For the plan: the built-in engine asks for the
high-performance adapter (GPU_DEVICE, `powerPreference`), and Video draws on the same
card; a page cannot read how much of a card others use (the starter can, with
nvidia-smi); the old page-made "Start Lantern.bat" and "Start Lantern 4B Windows.bat"
are still in his folder (the 4B one passes `4b`, so auto gives way to the server).

1. **Done in 1.24.48: one starter, and one engine at a time** (`agent/reports/2026-12-08-1.24.48.md`;
   the contract is `ONE_STARTER_SPEC.md`, the plan `agent/orders/2026-12-08-one-starter.json`).
   Six orders landed. **It has not been run on Windows, in PowerShell, on a Mac or with a
   real GPU**: the first thing owed is Adam's try on the laptop (the five steps in
   `agent/QUESTIONS.md`, 0). What is left of it, for orders after that try:
   - the third round's mends to `kit/start-lantern.bat` and `kit/lantern-engine.ps1` were
     read by nobody but their writer (an old server window's landing point; the second
     look before a process is stopped): a reading, or a run where there is PowerShell;
   - ENGINE_ONE's third form (the refusal outermost) passes both reviews' states but was
     not tried by a third reviewer;
   - the engine's own start (LLM_LANTERN) waits at most five seconds to learn that the
     kit's server serves the page: have it ask `Lantern.engineOne` (an order on the
     engine's module);
   - a page opened by hand as a file beside a running server (QUESTIONS 0d);
   - two kit servers when Start Lantern is double-clicked twice for the server (as in
     1.24.47): `stop` on the server path too;
   - `%`, `#` or `!` in the Lantern folder's name on Windows; the library starter's
     look for a listening port on a Windows not in English (netstat's word);
   - `kit/lantern-kit.sh` and the kit window pass no engine word on (auto is the server
     on Linux, so nothing changes yet);
   - the kit's README still describes a model server only;
   - `agent/tiles/ai.md`: the AI tile has no sheet yet (the section is listed for
     Adam's eye in the report).
2. **The split: every module of Lantern's own under 2,500 tokens. Begun in 1.24.50** (AI_CODE and AI_DOOR_SHEET
   wholly under; ASSIST_CHAT, AI_CONTROL and AI_DOOR_READ cut once, each still holding a large function: the block
   above; 226 of 635 modules are over now) (Adam,
   2026-12-07: "split everything up into smaller than 2500 ... per module
   with the emergent behavior rule enforced for all"). 227 of 588 are over,
   and hold most of the code. A programme over many versions
   (`LANTERN_LEAD.md`, "Scale"): family by family, the ones most worked in
   first (ASSIST_CHAT, AI_CONTROL, AI_CODE, AI_DOOR_SHEET, AI_DOOR_READ, then
   the rest of AI_*, then SHEET_*, WRITER_*, PDF_*, PHOTO_*, VIDEO_* and the
   lessons, one lesson a module). A sub-lead plans a family's split; a
   worker carries out one module's. No behaviour changed; the whole
   `npm test` and the probe say so each version. It runs beside other
   orders in the same wave wherever the modules do not overlap.
3. **The content lane's work, done again as orders** (Adam, 2026-12-07:
   "redone as orders"). Three orders, each from his answers of 2026-12-02,
   which are written out in `agent/lanes/content.md` on the branch
   `wip-lane-content` (read them there; do not merge the branch): a person's
   own emergency numbers; the Poisoning lesson's sources side by side;
   MedlinePlus stated and dated in Repair, with the makers' gap figures.
   Each figure read again on its page.
4. **Runs of both engines kept side by side** (Adam, 2026-12-07): a run's
   log and its kept file say which engine answered (built-in on the GPU, or
   the server), `tools/compare_runs.py` refuses to pair runs of different
   engines without saying so, and the 35B's built-in runs on his laptop are
   kept beside its server runs.
5. **The capability list's history** (a first draft of 52 lines is in `agent/drafts/capabilities_history_draft.md`,
   written 2026-12-08 by a worker that skimmed the older entries: a checker holds each line against its changelog
   entry before any goes into the list): one line in `agent/CAPABILITIES.md`
   for each thing a person or the AI gained from 1.24.0 on, read from
   `CHANGELOG.md` by a worker (nothing invented: a line the changelog does
   not bear out is left off), so that Adam's first check-in has the whole
   list.
6. Then turn about (`LANTERN_LEAD.md`, "Choosing the job"): a job of the
   standing work, every tile weighed against what people already use
   (`agent/CAPABILITIES.md`; Writer is first), and a job from the items
   below. Adam's focus list, `agent/FOCUS.md`, comes before all of this.

**The lanes' branches were dropped (Adam, 2026-12-07)** and are not merged.
They stay on GitHub. What they held, for whoever takes these up again as
orders: *content* (ready, from Adam's answers of 2026-12-02): a person's own
emergency numbers, the Poisoning lesson's sources side by side, MedlinePlus
stated and dated in Repair, the makers' gap figures; the Engineering audit
only claimed. *measure* (written, its whole test not finished): quick sets 2
and 3 beside the quick run. *doors* (unfinished): a reply that ends on a LOOK
line shown what Lantern found; reviews 10 and 11 still found 52 of 932 and
111 of 1,129 wrong. Content's ready work is to be done again as orders
(item 3 above), not merged.

**Lanes (2026-11-30).** From 1.24.44 three lanes work at the same time, each a
scheduled session of its own, and an integrator makes each version
(`agent/LANES.md`). A lane's own list says what it takes next:
`agent/lanes/doors.md` (the two things the doors owe, then the door track
below), `agent/lanes/content.md` (the tile audits in the table at the end of
this file, givens beyond motor control, shelves), `agent/lanes/measure.md`
(tools that read runs). This file stays the whole order; the integrator keeps
it and the lanes' lists agreeing.

**The lanes' second night (1.24.46, 2026-12-02).** All three with a branch
were taken (the search lane has no branch yet).
- *content:* the Repair tile audited, and Farming's manure rule says whose
  it is (done; the table below). Next: the **Engineering** tile's audit
  (with the lead-acid battery and jump-lead pages read for Repair). Small
  and first: petrol on skin is "wash it off" in `rep_safety`, where
  MedlinePlus says to flush skin, as eyes, for at least 15 minutes (the
  integrator's checker, 2026-12-02): read the page and mend the line.
- *doors:* the second runs read and four things changed for them (done).
  Next: **a reply that ends on a LOOK line** is shown what Lantern found,
  never the line (`agent/lanes/doors.md`, item 1), then Lantern writing a
  block's first line itself (item 2). And read this version's run: whether
  the 4B sorts A1:D5 again now the sentence about empty cells is gone, and
  whether a small model copies the handed sort line.
- *measure:* `tools/quick_vs_full.py` (done: the quick run does not stand
  for the full one). Next: the noise floor if a run has been run twice on
  one commit (QUESTIONS 1e; not yet on 2026-12-02), else stored replies
  read again (`agent/lanes/measure.md`, item 4).
- *search:* no branch yet. Its first item stands (a long lesson is sure of
  too much), and the Repair audit gave it its hardest case: "we have the
  generator going and my wife has a headache and feels very sleepy" is not
  given the generator lesson (`tests/fixtures/repair_kept.json`). Also for
  it, or the content lane's next audit: a small tool in `tools/` for the
  comparison of what Chat hands the AI before and after a draft (two
  audits ran it from a script kept only in the session).
- *The bench run of 1.24.45* (run 46665465118, all six jobs finished after
  Adam's tap): the 4B 125 and 122 of 134, the 2B 85 and 96, the 0.8B 74
  and 51. By `tools/compare_runs.py` against 1.24.44, one split of six is
  under p = 0.05: the 0.8B (auto) gained 8 and lost none (p = 0.008), six
  of the eight door questions, on another processor than before. The two
  jobs on the same processor as before: the 2B (auto) 3 gained and 2 lost,
  the 4B (library) 3 and none.

- *Adam, 2026-12-02:* water or milk for a person who has swallowed petrol
  may go in, "only with the reference of where this direction comes from
  cited and dated" (content, item 0a, with the 15 minutes for skin); the
  quick run "should be varied with additional sets that widen it if all
  are run" (measure, item 1a: further quick sets beside the one there is,
  not one longer run).
- *Adam, 2026-12-02:* "the 35b is the reference for now". He took
  `Lantern.zip` of 1.24.46 to run on the laptop himself: its rows, when he
  sends them, are the first 35B replies to the doors (1.24.44 on).

**The lanes' first night (1.24.45, 2026-12-01).** All three were taken.
- *content:* the Farming tile audited (done; the table below). Next: the
  **Repair** tile's audit. Then givens beyond motor control, the coverage
  list (`agent/lanes/content.md`, item 3).
- *doors:* the first runs read and six things changed for them (done). Next:
  **read the second runs**, this version's Lantern Bench, the first time a
  model answers the changed instructions (the 17 `door-` rows of each job
  against `tests/fixtures/door_rows_1284_*.json`, same processor first).
  Then a block with no first line (Adam's call, QUESTIONS 1r), what reviews
  6 and 7 left open, the reader tried again, then Writer's door.
- *measure:* `tools/compare_runs.py` (done). Next: the noise floor if the
  1.24.44 run has been run a second time (QUESTIONS 1e; not yet on
  2026-12-01: its run is still attempt 1), else whether the quick run
  stands for the full one on the 35B.
- *search* (a lane from 2026-12-01, Adam: "A lane should take each topic"):
  next, a long lesson is sure of too much (`agent/lanes/search.md`).
- *Adam, 2026-12-01:* a place's rule says the place, the reference at the
  end (content, with its next audit); Lantern writes a block's first line
  where it is sure a change is asked (doors, item 2).
- *The bench run of 1.24.45:* all six jobs finished (the 4B auto and the
  2B library on a second attempt, after Adam's tap); read above.
- *No lane's, found this night:* `train/log_to_runs.py` writes
  `"set": "a"` for a set B log that names its set only in the summary line,
  and keeps "the model is still loading" as a model's name.

**From an outside review of what Lantern holds (2026-11-30).** Gemini's
answer to the coverage brief is sorted into the content lane's list (item 3:
shelves Kiwix already publishes, functions that can be derived, lessons that
wait for pages, givens, and what the AI must never compose). Its licence
claims were not taken on trust: Hesperian's book needs permission in any
digital format (read on its copyright page); a national laboratory's reports
and a state extension service's bulletins are not the government's own; FAO's
and WHO's texts are CC BY-NC-SA. On the lines to freeze, it found nothing that
needs a seventh kind: its four cases (a job over days, a timer, a person who
cannot read, several people on one computer) need doors on Planner and Clock
and things Lantern does itself (`agent/QUESTIONS.md` 1j).

**From an outside review of the process (2026-11-30).** Adam put a brief of
how Lantern is measured to Gemini; each claim in its answer was checked
against the repository and the engine's source before anything was taken.
Taken, all in the measure lane's list: rows gained and lost between two runs
with an exact test (its own example was wrong: 8 gained and 2 lost is p =
0.11); the training set's mix (503 examples, 5 NEED, 5 plain answers); counts
for safety over stored replies; a draft model for the 35B and the 9B as a
stand-in, each to be tried once (Adam's laptop; `agent/QUESTIONS.md` 1). The
best point is Adam's to decide: set B has been used to mend Lantern, so a set
C is needed to test the pair (`agent/QUESTIONS.md` 1). Not taken: its
"repeatable" settings (they keep the prompt cache, which llama.cpp's own
README says is what makes replies differ; Lantern already sends temperature
0); key=value lines for the doors (against rule 1; the odd wordings were
reviewers', not models'); numbers changed at random each run (rows could no
longer be compared or replayed); outside instruction sets mixed into the
training data (made of other frontier models' replies).

**Two things the doors owed (1.24.44); (b) was done in 1.24.45 by the doors lane, and (a) in part: reviews 6 and 7 tried the reader, and the mends after the seventh are untried.** (a) The mends
made after the fifth review were replayed against that review's inputs but
not tried by a sixth reviewer (CLAUDE.md, Evidence: "then have it tried
again by another"). Each review found new wordings read otherwise (318 of
1,551 blocks in the fourth, 176 of 1,016 in the fifth, most of them page and
row lists and typed words), so have the reader tried again, and aim that
review at what the small models actually wrote. (b) **Read the doors' first runs.** No model had answered a
door question when 1.24.44 was published. The push of `lantern-1.24.44` starts
the Lantern Bench for the 0.8B, the 2B and the 4B: read the 17 `door-...` rows
of each (`=== FAILED ROWS` and `=== PASSED ROWS` in each job's log) before
anything else, and the 35B's on Adam's laptop when a chat is linked to it.
What to look for (`agent/DOORS.md`, "Before the protocol is frozen"): are the
lines written as shown; are the names Lantern lists kept (clip 2, D2:D5, pages
3-5); is LOOK asked for when the answer is not shown; what the open thing in
the prompt costs in minutes. Then change what Lantern shows or reads to what
the rows say (rule 1), have it tried by a reviewer, and only then count the
doors' block as part of protocol v1. The failed rows go in
`tests/fixtures/bench_run_1.24.44_<model>.json` and a test replays them.
A set's run is 17 questions longer than it was (about a seventh): compare
minutes with the runs before on the same processor with that in mind.

**The door track** (Adam, 2026-11-29; `agent/DOORS.md` has the audit of all 48
tiles and the rules a door keeps). Done in 1.24.44: Video, Sheets, PDF (Look
and Change; three reviews). Next, each a version, each tried by a reviewer who
did not write it, then in the real tile, then again after the mends:
1. Writer: look (headings, a section's words) and change (replace a
   paragraph, add a section) with the paragraph named by Lantern.
2. Planner and Flashcards: small things changed a line at a time.
3. Ledger: questions about one's own money answered as sums over the entries.
4. Slides, then Draw (a drawing's parts by name).
5. Photo: crop, turn, resize, brightness by a line.
6. Code Lab: the program and its last error shown with the question.
Left open in the first three doors (from review 2 and review 3; see the
report of 1.24.44): bench questions for a cut of a middle part, split, fade
in, clear, insert row and a LOOK into a film or a sheet; a still picture's
length by a line; a workbook's other sheets; old page numbers taken off a
PDF before new ones go on; a per cent or a date said as the grid shows it.
A question that follows one about the open thing and does not name it
("And the lowest?") is not read as the door's; nor are "Put a heading row
above my sheet" and "Start my sheet" (review 4).
Lines a model may well write that go back today, each with its reason in
`tests/fixtures/review_doors_1244_keep.js` (read the small models' rows
first: mend the ones they write): "remove the last 2 clips" (one clip a
line), "keep clip 2", "split clip 2 at 11", "volume s1 down 12", "blend
garden into barn for 2", "sort rows 2-4 by B", "sort ... by column 2",
"total column B in B5", "set B2 5 (was 2)", "delete pages 2/3/4", "mute the
sound", "fade out clip 4 for 2 seconds", "swap 1 and 2", "move 4 between 1
and 2", "trim start half a minute", "move the second to last page to the
front", and a stamp with a long dash in it.

**First: protocol v1, the changes before it is frozen (after the PDF track below; Adam asked for that on 2026-11-25).** From the
gradebook of 1.24.38's six runs (`agent/reports/2026-11-24-1.24.38.md`, "After
the release"; `tests/fixtures/gradebook_1.24.38.json`). Each change tried by a
reviewer who did not write it, with right replies above all; replay
`tests/fixtures/bench_run_1.24.38_*.json`:
1. Guide templates: the line to copy stands alone, its meaning above it.
   "MAKE DRAWING: <title>   -- a simple picture on a grid ..." is copied whole
   by the 0.8B (12 to 14 of its failed rows hold Lantern's own text).
2. No example value a model can copy as its answer: PLANET("body", ...); a
   recipe's {ah} blanks; the short prompt's example sum, which is the bench
   question fuel-cost (rule 6: choose one no question of set A or B asks).
3. Send-backs write the corrected line for this question; no NEED offered for
   a number the model worked out itself (five rows: "NEED: 7.5"; the 4B's
   water-days); the plants send-back writes the ANSWER line out.
4. Mends Lantern does itself and says (each passed rows in the replay): unit
   words inside a sum (4 rows); "= sum = its own result" read as the sum when
   the number is what the sum gives (3); a line of Lantern's guide copied
   into a block dropped (2); a PLC program's AT variables put in a VAR block
   of their own (1); a right sum kept when only the typed ANSWER disagrees
   (2). Drawings (a hidden shape brought forward, 2; the sunset sky Lantern
   already wrote out, 1) wait for Adam's answer (QUESTIONS 2).
5. The catalog and OPEN only where the model has a real choice; sums and
   things to make get the short prompt (the 0.8B: tool questions 17 of 21 on
   the short prompt, 10 on the library one, same processor).
Then the training track (Adam, 2026-11-24; CLAUDE.md "The combined system"):
- A. Done: the gradebook (1.24.38, a PDF to Adam).
- B. Read the second run of 1.24.38 (started by the push of the gradebook):
  the same rows failing twice are findings; the 2B's prompt is Adam's call
  from the two runs. Freeze protocol v1 when the changes above pass.
- C. Training data: `python3 train/log_to_runs.py job.log` on each job's log
  (the log prints the rows that passed from now), then
  `node train/build_data.js`. Lean it to what the small models fail and the
  4B passes: puzzles (TRACK, TURN, SOLVE; the pilot has none), sums set up
  wrong, pictures, circuits, music. Set B never.
- D. A LoRA adapter for each small model (0.8B, 2B, 4B) on Adam's laptop
  (`train/`, a pilot) or a rented GPU, free tools; merged and made GGUF for
  the stick; the bench run with and without it, on set B.
**Next track: PDF work to Acrobat Pro's reach** (Adam, 2026-11-25: "Lantern
should have all the capabilities that adobe acrobat pro has"). Checked on
1.24.38 against Adobe's Pro list (a PDF to Adam, "Lantern and Acrobat Pro"):
of 42 things Lantern does 4, part of 6, not 29; 3 are Adobe cloud services.
Tested in Chromium: an owner-password-only PDF (AES and RC4; any viewer opens
it) is refused (PDF_PAGES: "this PDF is locked"); a filled form's value and
tick are not drawn or read; a FreeText comment, a note and a highlight are
not drawn (no code reads /Annots). In order, each a version, Lantern's own
code, a reviewer before it goes in, test PDFs made with reportlab/pypdf in
tests/fixtures/:
1. Done in 1.24.39 (reading) and 1.24.40 (the PDF tile: find, zoom,
   panels, print, read aloud, measure): read everything -- decrypt, forms,
   comments, layers, bookmarks, links. Left: JBIG2 scans (common in scanned
   manuals; L), then JPEG 2000 (L).
2. Done in 1.24.40: change a PDF, always as a new copy -- pages, combine
   (pictures too), stamps and Bates, fill and flatten, comments, a drawn or
   typed signature, a line of its own words, make a form, bookmarks and
   links, redact and remove hidden data, AES-256 password, reduce size.
   Left: attachments, sound and video; a background picture; forms found
   automatically; pictures inside changed.
3. Done in 1.24.40: compare two versions (overlay and words); export pages
   as pictures, the words, tables as CSV. Left: Word that keeps the layout;
   certificate signatures (L); guided actions on many files; an index across
   a shelf of PDFs; PDF/A, accessibility tags, preflight last.
Open from the reviews (five rounds, every finding mended or kept with its
reason in tests/review*_pdf_1240.py): in the tile's preview only, a field
value with its own drawing is marked 2.5 pt left of the drawing (the copy is
right; review 4's finding 14); a comb flattened by another program is read as
separate digits (Redact's "Not found" says to drag over them); a word on a
slant is marked a box a letter. A PDF's maker's limits: said, and the work done as the person asks (Adam, 2026-11-26; 1.24.41).

**Photo track: picture work to Photoshop's reach** (Adam, 2026-11-26: "Lantern
should also offer the same for photoshop"). 1.24.42 is the Photo tile: of 57
things from Adobe's Photoshop user guide (a PDF to Adam, "Lantern and
Photoshop") it does 36, part of 14, not 4; 3 need Adobe's servers. Two reviews
(files and arithmetic; as a person uses it) found 75 failures, mended or kept
with their reasons in tests/review_photo_1242.py; a second round tries the
mended build. Left, in order: text on a path; Warp's mesh and Puppet Warp; panoramas
(Photomerge: matching features, then a homography each); Lens Blur's depth
map and the Blur Gallery; rulers along the edges; camera RAW (L, each maker's own format); 16-bit editing (L).
The Hue/Saturation, Brightness/Contrast and Colorize arithmetic follows
psd-tools' reading of Photoshop's files: a Photoshop to try them on would
settle them.

**Video track: film work to Premiere Pro's reach** (Adam, 2026-11-26: "Lantern
should have a video editor like adobe does"). 1.24.43 is the Video tile: of 65
things from Adobe's Premiere Pro user guide (a PDF to Adam, "Lantern and
Premiere Pro") it does 34, part of 15, not 8; 8 need Adobe's servers or
trained models. Four reviews in two rounds (files and arithmetic; as a person
uses it; then both again on the mended build) found 123 and then 65 failures,
mended or kept with their reasons in tests/review_video_1243.py. Left, in
order: a keyed filter swept through its settings (now the results at the keys
are mixed); masks drawn with the Pen and tracked backward; a speed graph on the
clip for Time Remapping; Interpret Footage (a high-frame-rate clip conformed to
slow motion); nested bins and metadata columns; clip markers; the Trim Monitor;
Warp Stabilizer's Perspective and Subspace Warp; .prfpset presets in and out;
surround sound (L). History keeps a whole copy of the project at each step, the
Warp Stabilizer's analysis and the tracked mask keys with it: on an hours-long
project that wants a lighter Undo. Lumetri's and Ultra Key's arithmetic is
Lantern's own (Adobe has not published theirs): a Premiere to try them on
would settle how near they come.

Bench checks the gradebook found: die-four-moves fails "5, 4, 1" (the numbers
in the order asked; the check wants the words); a right QUOTE refused on the
0.8B's doc-oil-change (to trace); a choking child given the recovery-position
passage by the 0.8B on the library prompt (one row: a health emergency with
one passage that plainly fits could get that one alone).
Then:
1. Old faults the labelled questions found, each giving the wrong tools in
   every prompt: ASSIST_CORE's place cards on "north" and "how far ... from
   the well", plants-bed on "apart"; AI_ACTIONS reading "every week" as a plan
   and a piping layout as a drawing. A reviewer first.
2. Chat's sums: a first line "=ANS*30" still takes ANS as 0 (the notes now
   question it; the review of 1.24.37).
3. Done in 1.24.38: the cooked-rice row (`food-b-rice-left-out`) -- how long
   a food keeps gets the Food lesson, in every prompt.

**Now: what commercial office software does, in Lantern (Adam,
2026-11-17).** "Anything that is available on commercial software should be
available on Lantern as much as possible plus more while being easier to use
where possible." The plan sent to him, one version each, each tested and
tried by a reviewer:
- Sheets' functions: **done in 1.24.24** (about 220 of Excel's, the fx
  button; `tests/sheet_functions.js`; two reviews,
  `tests/fixtures/review_sheetfn_1264.json` and `review2_sheetfn_1264.json`,
  replayed). Array arithmetic (SUMPRODUCT((A=x)*B)) and UNIQUE, SORT, FILTER,
  SEQUENCE came in 1.24.28 (a spill is left). Left: TRUE/FALSE as values of their own (they
  are 1 and 0 to formulas, shown as TRUE and FALSE since 1.24.25; ISLOGICAL),
  T.TEST.
- Sheets' editing: **done in 1.24.25** (a range, copy, cut and paste with
  Excel's clipboard text, fill, undo and redo, rows and columns in and out
  with every reference following, sort in Excel's order keeping rows whole,
  bold, italic, alignment and Excel number formats kept per cell as format
  codes, a formula's carried look, TRUE/FALSE shown, freeze, to 2,000 rows;
  `tests/sheet_edit.js`; the review `tests/fixtures/review_sheetedit_1265.json`
  replayed by `tests/review_sheetedit_1265.js`). POWER is Excel's and watts
  are POWERW (Adam, 2026-11-18), with a check that hands back the line.
  Left: columns past Z (the sheet has 26); borders, fill colours (merged
  cells and column widths came with Excel files in 1.24.28); find and replace; a fill handle to drag; charts
  from a range; paste special (values only); the second review's mends if
  any are left (see the report).
- Small, from the 1.24.25 bench: the 0.8B wrote "= 65*35 = 2275" for
  fuel-cost on 1.24.23 and 1.24.25. The formula engine reads it as a
  comparison, TRUE (1), and ASSIST_CORE's run takes it as worked out, so it
  is not sent back (an arrow after a sum is: "a formula line holds only the
  sum"). 1.24.7's eight reviews found the second = can be a rounding, a per
  cent or a test asked as "isn't it?", so do not read it as the sum: send
  the line back as an arrow is, unless the question asks a yes or no.
- Word files: **done in 1.24.26** (Writer's Save .docx and Import file;
  MAKE DOC's Save .docx; ZIP_INFLATE and ZIP read and write the zip;
  `tests/docx.js`, fixtures in `tests/fixtures/docx`, two reviews replayed
  by `tests/review_docx_1266.js` and `tests/review_docx_1266_lo.py`, each
  with `--second`). Left: headers and footers, comments, fonts and colours,
  page breaks (Writer has none), .odt and .rtf; DOCX_READ past the size
  gate (split it). Adam (2026-11-19): "The docx opens fine without asking
  to repair. lists inside lists should follow the same schema as word and
  google docs": done in 1.24.27 (1. a. i. on the page and in every save).
- Lists in lists: **done in 1.24.27** (Adam, 2026-11-19: "lists inside lists
  should follow the same schema as word and google docs"; CORE's
  Lantern.lists; the page, Save .txt, .html, .pdf, .docx, paste, Tab;
  `tests/writer_lists.js`, two reviews replayed by
  `tests/review_lists_1267.py` and `tests/review2_lists_1267.py`). Left, found
  by the reviews and not from this change (each replay's LATER lists them):
  the PDF prints every script past Latin-1 as "?" and does not say so (say
  it, or embed a font); a list in a table cell loses its numbers in the PDF,
  and an item's words after its sub-list and a table in an item run together
  there; Word's 1. 1.1. 1.1.1., 1) a) i), (a) (i), 01. and Hebrew numbering
  come in as 1. a. i. and go back out so; a list copied from Word pastes as
  numbered paragraphs (read its mso-list); an item's own number (value) and
  a start below 0 are not in the Word file, and paste drops value and
  reversed; a bullet list's own sign (square) is written by its level; .txt:
  an item of two paragraphs in a cell splits the row, double spaces around
  inline tags, an empty item's blank line, a code block in a step; MAKE DOC
  reads a YAML line "- name:" under a step as a bullet.
- The oil change (make-doc-oil-change): on 1.24.27 all three small models
  wrote their steps under "## Steps" and stopped at one heading (the check
  asks for two); MAKE DOC's example begins with "## You need" and a list of
  two since 1.24.28 (`tests/bench_1267.js`). Read the next run's row: if a
  model still writes one heading, look at what it wrote before changing
  more. A bench question for a letter would show whether a small model puts
  a letter under "## Steps" (the first lists review's unsure case).
- Excel files in Sheets: **done in 1.24.28** (Import file opens an .xlsx,
  Save .xlsx makes one, formulas kept as formulas; another sheet's cells
  worked out; a workbook saved together; ranges worked out cell by cell as
  in Excel; array and spilling formulas saved as Excel writes them;
  `tests/xlsx.js`, `tests/xlsx_lo.py`, `tests/browser/sheet_xlsx.py`; two
  reviews replayed by `tests/review_xlsx_1268.py` and
  `tests/review2_xlsx_1268.py`). Adam's House file is in the session only
  (his home's rooms and a Windows user name). Adam, 2026-11-20: the saves
  open in Excel without asking to repair. Left, from the reviews: a spill
  (a list put into the cells below its formula, #SPILL! when they are
  full; an Excel array over several cells kept current); columns past Z
  (Insert column with Z in use refuses, and says so); TRUE and FALSE as
  values of their own (=A2=1 of a TRUE, CONCAT of TRUE, =TRUE>1,
  IF(FALSE,1)); LET and LAMBDA; MMULT, TREND, LINEST, SKEW, KURT,
  ISLOGICAL, TYPE, SORTBY, TAKE, DROP, VSTACK, HSTACK, GAMMA.INV;
  conditional formatting, data validation, comments and charts kept (all
  said now); the look MAX(IF(dates)) carries.
- The grid like Excel's: **done in 1.24.29** (Adam, 2026-11-20: drag to
  select, a right-click menu with Excel's options; GAMMA is Excel's, LORE
  the Lorentz factor; "Excel functions should all match excel"). Drag and
  header selection, SHEET_MENU's menus and dialogs, hidden rows and
  heights kept in .xlsx, CONVERT_EXCEL, one undo list for the workbook;
  seven reviews replayed by `tests/review_grid_1269.py`,
  `review2_grid_1269.py`, `review_excelnames_1269.py`,
  `review2_excelnames_1269.py`, `review_makesheet_1269.py`,
  `review2_makesheet_1269.py` and `review3_1269.py`. Left: Insert Copied
  and Cut Cells; Paste Special; multi-area (Ctrl+click) selection; Point
  mode's Shift+click, Ctrl+click, arrows and F4; auto-scroll while
  dragging past the edge; Excel's own last digits of GAMMA near 171 and of the
  light-year, parsec, atomic mass unit and electron volt in CONVERT; a
  MAKE SHEET row whose own formula reads row 2's cell by a typo
  (=[B2]*[C3] in row 3) is read as written, as =B2*C3 is.
- From the 1.24.28 runs: the 4B passes the oil change; the 0.8B copied the
  example whole and stopped without END, the 2B's list ran on until cut
  off. Lantern knows whether a reply ended or was cut off: a MAKE DOC the
  model ended without END could be closed as written (a rule to be tried by
  a reviewer). The Excel question failed by each model's own sheet; watch
  it. [B2] read as the cell B2 in MAKE SHEET: in 1.24.29, mended after its
  review (inside the table only, and where no header can be meant).
- Adam's lift station: **done in 1.24.30** (2026-11-20: "The AI needs help
  breaking this down"). MAKE CONTROL's alternating relay, MAKE PIPING and
  MAKE LEVELS (AI_PUMP_STATION), a question in parts made one at a time
  (AI_PARTS); make-liftstation on the bench; three reviews (1,230 cases).
  Left: three or more pumps taking turns (a triplex alternator); an
  alternator on pressure switches (duplex compressors); a fill's wiring
  (NC floats) offered when a question says fill; a dry-well station's
  suction valves; a basement sump's own piping; the levels from the well's
  size, the pump's rate and its starts an hour (the cycle volume) -- a
  formula to check against a source before it goes in.
- Two Lanterns at one address: **done in 1.24.30** (Adam, 2026-11-20: the
  corner said "Getting the AI engine (llama.cpp): 0%" under Start Lantern).
  The starter's fixes (exclusive address on Windows, a stalled download
  stopped) reach Get-Lantern.exe only through a release from `main`.
- A pump station from one description: **done in 1.24.31** (Adam,
  2026-11-20: "Can we design a system so it automatically does what is
  necessary in most instances for such things as the lift station?" --
  "Before" .pptx). MAKE STATION (AI_STATION): the control, piping and float
  levels from one short block, with the parts list, how it works, the
  commissioning checks (fact-checked on OSHA, Ten States, Ontario and a pump
  maker's pages) and what Lantern does not know; the drawings' own blocks
  read as a station; the usual four floats in a floatless duplex; a reply
  Lantern asked to be only a block held to its grammar (AI_ACTIONS'
  grammarFor, checked with llama.cpp's own parser by tools/gbnf_check.py).
  Three reviews (756 cases). Read the small models' run of 1.24.31: the lift
  stations, and the summary's line of questions held to a grammar -- did a
  held correction pass where 1.24.30's did not? Left, from the reviews: two
  stations in one question; a station beside a sheet, a quiz, an e-mail or a
  flow chart split as 1.24.30 split them; bottom/middle/top floats; a
  triplex's control; the same idea for other common systems (a booster
  set, a duplex compressor, a motor starter package) once the station has
  been run by the models.
- The block grammars' END: **done in 1.24.32**. 1.24.31's run (the 0.8B
  passed 1 of 22 questions held to a grammar, the 2B 4 of 17, the 4B 9 of
  13; 14 of the 38 held failures ran to the token limit with no END)
  traced to the grammar letting a reply end only at END. A reply may now
  stop after any line; nothing may follow END. Read 1.24.32's run: the
  held rows' length and END, and the summary's "Held to a block's grammar"
  line. Left: a single line that runs on (a melody on one line) is not
  stopped; prose that begins with a line's word still gets through a
  word-first grammar; free-line kinds (MUSIC, DOC, DRAWING, SCHEMATIC) let
  copied guide lines and prose through -- their own first words, as the
  station's have, would hold those out.
- PowerPoint files in Slides: **done in 1.24.33** (Save .pptx, Open .pptx,
  MAKE SLIDES' Save .pptx; PPTX_TEXT, PPTX_READ, PPTX_WRITE, SLIDES_PPTX;
  `tests/pptx.js`, `tests/pptx_lo.py`, `tests/browser/slides_pptx.py`; the
  two reviews replayed by `tests/review_pptx_1233.py` and
  `tests/review2_pptx_1233.py`). EMF pictures drawn by Lantern (EMF_DRAW:
  Adam's Visio menus), a slide's pictures put together as they sat. Adam's ITW deck is
  ITW's training material: tried in the session, never committed. Waits on
  Adam (QUESTIONS 2): whether PowerPoint opens the saves without a repair,
  and whether Slides should keep a slide as PowerPoint lays it out. Left:
  where each box sat; WMF pictures (old clip art) and EMF+ only pictures;
  a chart drawn, not only its numbers; fonts and sizes; .odp; an old .ppt
  (binary).
- Adam's lift station schematic: **done in 1.24.34** (his chat on the
  laptop, 2026-11-23: "write a schematic for a typical lift station.
  Include any other drawings a lift station would need" went to MAKE
  SCHEMATIC; the 35B's two part-and-wire blocks could not be drawn, the
  second was never mentioned). The question is MAKE STATION's; a station
  question's part-and-wire schematics are read as the station (pumps,
  floats by name or tag, wet well, valves; the rest named); "emergency
  high" is the alarm; a reply's other blocks are made and shown, kept
  across a correction; an open circuit gets its line (`wire G1 V1`); the
  failure's advice is the action's own; a part on one wire, or parts apart
  from the source, questioned in any closed circuit (`tests/liftstation_1234.js`;
  three reviews, 752 cases, replayed by `tests/review_liftstation_1234.py`,
  `review2_` and `review3_`). Read the small models' run of 1.24.34 for the
  station questions, any row with a second block, and any schematic row
  now questioned for a part on one wire. Left: MAKE SCHEMATIC's industrial parts (breaker,
  transformer, relay coil, float) outside a station or control question
  are still "no such part" (a control question gets MAKE CONTROL's line);
  two ground symbols are two parts to the loop check; Adam's question is
  not on the bench (set A and B keep their counts); Adam answered both (2026-11-23):
  High starts the second pump; LS is a limit switch (1.24.35).
- Float switches drawn the right way up: **done in 1.24.35** (Adam: a
  normally open float is open under the line and closes as it rises; LS a
  limit switch, FS a float). Float, pressure and temperature switches in
  DRAW_LADDER; `tests/float_switch_1235.js`, the review replayed by
  `tests/review_float_1235.py`. Left: a high cutout or a heater's
  thermostat written normally open is drawn as written (send it back once
  with its nc line -- a rule to be reviewed; a low cutout is normally
  open); MAKE STATION's "floats low ..." drops the low float.
- Givens and code checks: **done in 1.24.36** (Adam, 2026-11-24: givens
  for every well-known assembly, custom changes "as long as they are code
  approved"; US and IEC both shown, the user choosing). GIVENS,
  GIVENS_CONTROL (nine control circuits, shown only where Lantern is
  sure), the user's own givens (Keep as my given), CODE_CHECKS and
  CODE_CHECKS_CONTROL (cut-outs, stops, overloads; US or IEC);
  `tests/givens_1236.js`, `tests/code_checks_1236.js`, eight reviews
  replayed (their high findings did not fall, 47 to 51 a round: each
  reviewer wrote new wordings; every kind found was mended by giving
  nothing where unsure). Next, in order: (1) read the small models' run of 1.24.36 for
  make-control and make-control-b (the only prompts changed); (2)
  hydraulic and pneumatic givens (a double-acting cylinder on a 4/3 or
  5/2 valve, relief, meter-out speed control; single-acting on a 3/2) and
  their code checks (ISO 1219 symbols, ISO 4413/4414: a relief valve on
  every pump, ...), each reviewed; (3) mechanical givens (belt and
  chain drives, gear ratios) as recipes; (4) IEC tags (IEC 81346-2's
  letter codes, read on a page first) so IEC practice draws K/S/F.
  Left: an overload drawn in each rung it guards (reversing, delayed
  start) where NEMA/JIC draw one contact in the common line; a trip light
  on an overload's open contact is drawn closed (as before); AI_PARTS cuts
  "... with a float, 24 V DC control, and a pump running light" in two
  and the given fits the first part; a freeze stat or low limit written
  nc on a fan, and a fill valve's cut-off, are not judged (rule 7); a fill
  between two vessels (a well and its tank, a day tank) is left as written,
  two nc floats in series short-cycling (as 1.24.35); two stops and one
  start, or a light in each direction said separately, get no given.

0. **The Health lessons' sources (1.24.22, Adam).** Every lesson names the
   guidelines it was checked against in November 2026; where they said
   otherwise the lesson says what they say (CHANGELOG 1.24.22,
   `tests/fixtures/health_sources_1262.json`). Left: the statements no
   source opened covers (each lesson's record lists them; the line says
   "Some practical steps here are not in these sources" where they are
   many); WHO's 2005 diarrhoea manual and the Sphere 2018 PDF, which no
   checker could open; the same for the Food tile's lessons and the other
   tiles' (a lesson's `sources`, any tile); a trained reader (QUESTIONS 13);
   the medicines (QUESTIONS 14). Check again when a named guideline is
   replaced (the NHS hypothermia page was past its review date).

1. **The one-link starter: what 1.24.19 leaves** (`tools/starter`,
   `site/get.html`, `CHANGELOG.md` 1.24.19). Adam's direction (2026-11-13):
   one link that sets Lantern up and fetches its AI and books in the
   background while Lantern is already usable. Done: the starter for
   Windows, a Mac and Linux, run for real on GitHub's three computers on
   every push (`.github/workflows/lantern-starter.yml`). Published: `main`
   was 1.24.21 from 2026-11-16 (Adam: "proceed ... the current version is
   much better than 1.14.3") and is 1.24.25 since 2026-11-18 (Adam: "merge
   into the public release once verified"), so the release carries the starter and the
   website is that version. **Windows Defender quarantined Get-Lantern.exe
   as a Trojan on Adam's laptop (2026-11-16)**; the page gives Windows
   Lantern.zip and Install Lantern until it is cleared. Mended in 1.24.22:
   the icons made without PowerShell, the Windows build not stripped,
   another Lantern or program on 8080 handled. **Still flagged** on Adam's
   home laptop with Windows's own protection (Bearfoos.A!ml: the copy of
   itself and its icons). Adam: no signing for now (QUESTIONS 5). The free
   thing left to try: a starter that does not copy itself (its icons to the
   kit's Start Lantern), and the kit's downloads in the starter itself (Go),
   not the setup run hidden through PowerShell. Left:
   - Adam's first real double-click (QUESTIONS 4): what SmartScreen and
     Gatekeeper show, how the corner button looks to him;
   - the page under the starter in a real browser (Playwright on the Linux
     job: the corner button, the list, Add, Stop), not only jsdom;
   - the stronger model's download and the engine's restart for real (a
     run without `--plan small`, perhaps by hand: 3 GB more);
   - an offer's download for real (the library's 12 GB is too big for a
     run; the shelves' 5 GB perhaps);
   - signing (QUESTIONS 5); a Mac icon in the Dock/Applications after the
     first run; Windows on ARM and an Intel Mac, built but not run;
   - an update: the starter could offer a newer Lantern.zip when the release
     has one (today it sets up the newest once, and Lantern.zip is laid over
     by hand as before).

2. **The 4B's six rows that fail again, word for word.** **On 1.24.14**
   (`tests/fixtures/bench_run_1254_*.json`, `tests/bench_1255.js`, all
   three on an AMD EPYC 7763): the 4B 108, its road passing (moved from
   under the ground), the other six as on 1.24.13; the 2B 74; the 0.8B 54.
   Their house pictures pass the bench and some look poor (the 4B's wall
   the width of the picture): look at the sheet of each run's drawings
   (`tools/draw_log.py`) before writing a rule. **On 1.24.13**
   (run 42740634844, `tests/fixtures/bench_run_1253_*.json`, replayed by
   `tests/bench_1254.js`, all three on an AMD EPYC 7763): the 4B 107, the
   same seven rows as on 1.24.12 -- water-days, the power wheel, the road,
   the doors, the letters, the tune of its own, the waltz; the 2B 74; the
   0.8B 54. The 4B's road (the same first reply on 1.24.10 to 1.24.13, the
   ground drawn over it) is moved after the ground by 1.24.14. The small models'
   run on 1.24.10 (42509727008, `tests/fixtures/bench_run_1250_*.json`,
   replayed by `tests/bench_1250.js`): **0.8B 59 of 114, 2B 73, the same
   rows as on 1.24.9; 4B 106** (110 on 1.24.8 and 1.24.9). The 4B ran on an
   AMD EPYC 7763 and wrote its 1.24.7 replies to six questions word for word
   (a run's replies follow its processor, `CLAUDE.md`), so these have failed
   on two versions with the same reply, and are the work: **water-days**
   ("asked for a value"), **letters-refrigerator** (the letters retyped),
   **make-power-wheel** (three lines twice on the wheel),
   **make-music-orchestra** ("part strings": the table has strings, the
   plural rule made it "string" -- mended in 1.24.11; its brass and bass
   parts are a bar or two short and go back: Lantern arranges for orchestra
   itself, and could leave out a written part it cannot play and say so),
   **doors-host-guesses** (the classic Monty Hall from memory, for a host
   who does not know), **code-st-tank-fill** (no MAKE block: the first
   reply was "LESSON: Tank fill/stop logic" twenty times, the second prose
   and a fenced program cut off at the question's 1000 tokens).
   **On 1.24.11** (run 42543507663, `tests/fixtures/bench_run_1251_*.json`,
   `tests/bench_1251.js`) the 4B ran on the same EPYC 7763 and failed the
   same eight rows, seven with the same reply; the 0.8B wrote its 1.24.10
   replies word for word (59); the 2B 72, on another processor. **1.24.12
   answers code-st-tank-fill and the 2B's two program rows** (the tank fill
   and Blink, written without the MAKE CODE line, on two versions): the
   runaway request is kept once, the lessons for a thing to make end with
   the block's first line, a program cut off inside its fence is read and
   sent back as cut, and a program under a `<title>` or `language` line is
   read. **On 1.24.12** (run 42701646389, `tests/fixtures/bench_run_1252_*.json`,
   `tests/bench_1253.js`): the 4B 107, on the same EPYC 7763 -- its tank
   fill passes (and its orchestra); its tune of its own failed for the first
   time (once: not a finding). The 2B 73 (on a Xeon 8573C): Blink passes;
   its tank fill is read now and sent back ("put the AT %I/%Q variables in a
   VAR block of their own"), and it did not mend that -- next: the line to
   write for that message, as rule 3 asks. The 0.8B 59, its replies of
   1.24.11 word for word, one of them the MAKE CODE instructions (item 5).
   Its road was drawn under a ground written after it (asked about as
   hidden: Lantern could put the ground first and say so, rule 0, a
   reviewer first) and its waltz ends on E over D, a whole step from the
   chord, which the mend does not touch (only a half step) and the bench's
   check fails: whether a last note a whole step off is mended too is a
   question for the music reviews. 1.24.10's own changes (a line written
   again, the held-note mend, the shore seen) left the 0.8B and the 2B as
   they were; the 4B's shore at sunset passed: its first block the same as
   on 1.24.8 and 1.24.9, asked about the beach with the rest, it wrote the
   line it was given (`rect 0 10.5 20 1.5 fill tan`).
   Then **the shore at sunset**, failed by all four models on 1.24.8, each
   its own way: the 0.8B kept the day's blue sky after it was told the
   line (Lantern could colour a sunset's sky itself and say so: rule 2, a
   reviewer first); the 2B and the 35B drew off the grid, the 35B its sea
   below the picture under the example's green ground (look at what the
   guide shows for a sea).
   Still from the rows of 1.24.7 (each needs a reviewer before it goes in):
   - **a send-back that ends on a choice.** `water-days`, the 4B: `=5*40`,
     `=2000/800` went back with "=5*40 (200) is worked out but never used
     ...; the formula uses 800, which is not in the question; if the person
     did not give it, ask with NEED", and the 4B asked a NEED, word for
     word as on 1.24.5 (the same row on two versions). Rule 3: give the
     line to write. Rule 7: `=2000/ANS1` is that line only when 800 stands
     for the unused step; a reviewer tries questions where the number is a
     slip and where it is truly missing. At the least, a NEED is not the
     last thing said when every number of the question is used;
   - **a word Lantern worked out, typed otherwise in the sentence.**
     `letters-refrigerator`, the 4B: its lines right ("otaegife", 8), its
     sentence "efrgefao". The check of a retyped word knows only a word
     with a few slips. The 2B did the same on 1.24.5 ("gitefr"). A quoted
     word in the ANSWER that is not in the question, beside a text the
     lines worked out, could go back with `{ANS2}` to write;
   - **"= 65*35 = 2275"** (the 0.8B on 1.24.6 and 1.24.7) is worked out as
     a test (1) and not questioned: a number question whose answer is a
     test should go back, said plainly;
   - **a guide's own line in a block**: the 0.8B's sunset house began with
     the drawing guide's sentence "One shape per line, back to front ..."
     and the title "<title> -- a simple picture on a g...";
   - music, the 4B once each: a waltz's chords to bar 9, an orchestra part
     called "strings".
3. **The boundary between the model and Lantern** (Adam's direction, 2026-11-09:
   the brief from his research thread, `agent/briefs/2026-11-09-model-lantern-boundary.txt`).
   Its principle is rule 1 and rule 2 said sharper: ask the model for coarse
   choices (which formula, which sentence, which shape, which wiring), never
   for exact content (a number, a coordinate, a sentence copied word for
   word, a long repeated structure). Read against Lantern as it stands:
   - **Measure first.** Done in 1.24.13: the bench summary and the
     headless table give, per kind, the tokens per right answer and the
     rounds per question. Read the next runs by them (the 35B's and the
     small models'), before and after each change below.
   - **The P1AM seal-in as a choice, not a line** (item 5, first). 1.24.13:
     the bench runs the sketch; Lantern runs it too and sends back a Stop
     read the wrong way round, with a line it has run; its own example now
     names the Stop as the model does and uses it right (rule 1). What
     the brief asks beyond that -- the model says only how the Stop is
     wired, Lantern writes the seal-in -- is next, once a run shows whether
     the example change alone is enough.
   - **Point, don't copy** (item 4): cite a sentence by its number, [2.3],
     and Lantern writes the quote. This is "hand the model the sentence"
     made exact; unlike 1.24.11's rule that was taken out, the model, not
     Lantern, picks the sentence, and verify() still checks the answer
     against it. A reviewer first (a wrong pointer must not verify a wrong
     answer).
   - **Constrain the form** (new): llama-server is llama.cpp (the kit's
     b11435) and accepts a grammar or a JSON schema per request; Lantern
     sends none today. Try on the laptop whether it holds with the 35B's
     thinking, starting with a cap on repeated lines (the road's 37 tri
     lines, the 4B's runaway LESSON) and in-range drawing numbers. Never
     required: courier mode and Ollama users have no grammar, so the
     checks stay.
   - **Commands for constructions Lantern knows** (a sunset sky, a road to
     the horizon, a parallel bank of resistors, a note from the chord):
     this is Adam's "words for things" (QUESTIONS 7); waits on his answer
     there for drawings, not for circuits or music.
   - **State-tracking tools: already there.** `die-four-moves` has TURN:
     Die and passes; the brief's `die-four-moves-alone` is the same puzzle
     with the tools switched off on purpose, a comparison, not scored. So
     are the library's two rounds: LOOKUP, then the answer.
   Acceptance as the brief gives it: the failing ids pass, with fresh
     variants of each; tool, multi, need, chat and reason do not regress;
     median tokens for fact and make go down. Do not loosen a check to
     raise a score; no second model.
4. **Read Adam's next runs with the library, set A and set B.** His first
   run of set B (1.24.16, 2026-11-13, `tests/fixtures/bench_run_1256_35b_setb.json`,
   `tests/bench_1257.js`): 122 of 140 against set A's 138. Of the 18 that
   failed, 11 were Lantern's. Mended in 1.24.17: the history cut, CONVERT's
   US gallon, a manual's page cut from view, a runaway chord line with no
   melody, the lessons for raw milk and eating on little, and the Farming
   tile. Not mended: the library's ranking for a named subject (Ghana, the
   Galaxy S7: a bonus for the named article was tried and withdrawn after
   two reviews, since ranking by a name needs to know what kind of thing
   the question asks for), and the scald and the snake bite as his run
   worded them (what reached them pulled other questions wrong, and was
   withdrawn). Of the 18, also 1 a design the bench grades strictly (the float
   switches), 6 the model's own (photosynthesis typed from memory, the flag
   puzzle, the field picture, the colour wheel, the minor tune's F#, a NEED
   that became "Not in my library"). His second run of set B (1.24.17,
   `tests/fixtures/bench_run_1257_35b_setb.json`, `tests/bench_1258.js`):
   129 of 140; the seven mended rows passed, none regressed, and every row
   that failed failed on 1.24.16 with the same reply word for word. Read
   again: the chickens NEED was Lantern's (it took the NEED to the library
   and the decline that followed replaced it), and photosynthesis, Ghana,
   the Galaxy S7 and the colour wheel had a part Lantern could do. 1.24.18
   mends those four (a NEED to the person stands; the named article after a
   decline; a word from nowhere questioned; a wheel of colours painted).
   His third run of set B (1.24.18, `tests/fixtures/bench_run_1258_35b_setb.json`,
   `tests/bench_1260.js`): 130 of 140. 1.24.20 mends the line puzzle (a
   "give flag from last" read as a new thing), a TURN block written without
   its first line, the colour wheel written as groups, the snake that bit,
   and Amazing Grace (now in the songbook). Photosynthesis is left as the
   model's: a check of which word a count counts (LEN(ANS1) after REMOVE
   changed the word) was tried by three reviewers and withdrawn -- each found
   right replies it questioned, and made false when the model kept them; a
   count is often meant for the first word, and only the question says which.
   Still open: the Galaxy S7 -- its own guide is sent after the
   decline, but the passage is the guide's introduction, not its steps; a
   how-to question about a guide should get its steps, and that needs the
   iFixit book to test (a session linked to the laptop can read
   http://127.0.0.1:8081 there, or Adam can send the guide's page); the path
   across a field (the model's picture); the motor circuit and the
   amp-hours follow-up (once each). His fourth run of set B (1.24.20,
   `tests/fixtures/bench_run_1261_35b_setb.json`, `tests/bench_1261.js`): 136
   of 140. 1.24.21 asks about the four rows that were Lantern's to say:
   photosynthesis (the lines right, the sentence's word typed from memory:
   asked, and put right when sent back), the float switches (Adam's reading:
   the low float is always made while the high one is, so the stop must win;
   the line to write, tried in the sketch first), the A minor tune's F# over
   Dm (the bar to write, tried by reading the tune again), and the field
   drawn as a triangle (the rect to write). His fifth (1.24.22,
   `tests/fixtures/bench_run_1262_35b_setb.json`, `tests/bench_1263.js`): 139
   of 140, all four taken; the one miss was 1.24.22's (a Hohmann refusal given
   the one-value functions' words), mended in 1.24.23. Next: set A and set B
   on 1.24.23.
   Before 1.24.20: Of the gaps
   listed below for 1.24.16, the march, "Remind me what I asked you" and
   the orbital speed passed on his run all the same; still open: Amazing
   Grace not in the songbook handed to the model, and a follow-up with no
   pronoun searched without its subject. The rest of this item is as it was
   written for 1.24.16:
   (1.24.16: `Lantern.aiBenchQuestionsB`, the AI tile's
   "Set B: the same kinds, other questions"; `CHANGELOG.md` 1.24.16). Set B
   asks what set A asks about other things, to see whether what Lantern
   gives the model carries over. Read its score against his set A run on
   the same version, row by row: a set B row that fails where its set A
   twin passes is the work. Set B is known to meet these gaps in Lantern,
   left unmended on purpose so his first run measures them (rule 6): "march"
   not read as music (`AI_MUSIC`, its WANT); the catalog not finding Farming
   for "a vegetable garden"; Chat not reading the Health and Food lessons by
   itself for a burn, a snakebite, rice left out, eating on little money,
   and handing the goats lesson for raw milk; Amazing Grace not in the
   songbook handed to the model; "Remind me what I asked you" not seen as
   about the chat; no recipe card for orbital speed; a follow-up with no
   pronoun ("How did the early systems work?") searched without its
   subject; the over/under rule on a full sky drawn first; Lantern adding
   the right parallel total beside a model's wrong one rather than in its
   place. Mend each only after his run shows it, for every question of its
   kind, a reviewer first. Set B's graders were tried by two reviewers
   (`tests/review_1256_setb.js`); the second's mends wait for a third. His 1.24.15 run (2026-11-12,
   `tests/fixtures/bench_run_1255_35b_library.json`, `tests/bench_1256.js`):
   138 of 140, the road passing; the iPhone and Nairobi with their replies
   of 1.24.13 word for word (they look the answer up and fail on their
   QUOTE lines, as below). His 1.24.14
   run (2026-11-12, `tests/fixtures/bench_run_1254_35b_library.json`,
   `tests/bench_1255.js`): 137 of 140. The coins and the shore pass: the
   35B wrote the beach line it was handed. The road failed with its gray
   tri on the horizon, 26 copies: handed the line to write in its place, it
   wrote its own again -- so 1.24.15 draws the road itself when nothing is
   on the ground, and says so. Adam pointed at the house (its door hung a
   cell below the wall, on the grass) and the house at sunset (its tree
   against the wall and over the roof): 1.24.15 moves them, and says so
   (item 7). Watch on his next run: the three pictures as Lantern draws them
   (his eye, not the bench's); whether the 35B, told what Lantern changed,
   leaves them. The iPhone and Nairobi fail as before. His 1.24.13
   run (2026-11-10, `tests/fixtures/bench_run_1253_35b_library.json`,
   `tests/bench_1254.js`): 135 of 140, the P1AM seal-in passing. The iPhone,
   Nairobi and the two coins failed with their replies of 1.24.11 word for
   word; the shore on "dark gray"; the road with its tri 37 times. 1.24.14:
   the coins' block was right and Lantern's check wrong (mended); the
   shore's colour is read and its beach named in place of the band it
   covers; the road's tri is named with the line to write in its place.
   **The iPhone and Nairobi still go back as before.** A line to write for
   a missing quote went in, but three reviews narrowed it until no wrong
   answer of theirs verified once it was written (`tests/review_1254.js`):
   it is handed only when every other part of the answer is its own quote's
   words in order, and the 35B paraphrases ("remove the four adhesive strips
   securing it"); Nairobi's "ride-hailing apps [3]" is in no sentence by
   itself (passage 3 has "Works in Nairobi. Bolt. Uber."). What could help
   next, each for a reviewer: point, don't copy (item 3: cite a sentence by
   its number); or ask the model for one quote per part. Watch: does the
   35B write the lines it is handed (the beach, the road, the TRACK line)?
   **Left by the reviews of 1.24.14**: TRACK chains in the step's own words
   ("the cup to the left of the cup holding gold") or not in the step's
   exact form are questioned as on 1.24.13, some with a wrong line; "N
   places in front of" is not read; a count anywhere in the block answers
   a step; a move line's "to left of" is a place to insert before. A fourth
   reviewer for the mends after review 3. And **verify()'s own holes**,
   below, stand: an answer that writes its own quotes still rides on them.
   His
   1.24.11 run (2026-11-09, `tests/fixtures/bench_run_1251_35b_library.json`,
   `tests/bench_1251_35b.js`): 134 of 140 again; rehydration from the
   medicine shelf and the waltz pass now; the iPhone and Nairobi fail on
   their citations as on 1.24.9 (the same rows twice); new: the P1AM
   seal-in (Start wins over Stop: 1.24.12), the two coins in the cups (once:
   not a finding until it fails again) and two puzzles without the tools
   (not scored). His
   1.24.9 run (2026-11-08, `tests/fixtures/bench_run_1249_35b_library.json`,
   `tests/bench_1249_35b.js`): 134 of 140, the same seven questions as
   1.24.8; the three library questions now answered from the library and
   failing on what they cite: 1.24.11 reads the medicine shelf for
   rehydration. A rule that wrote the missing QUOTE for the model, finding
   the cited sentence by its words, was tried by a reviewer and taken out:
   it verified 101 of 181 wrong answers (a dose swapped, "do not leave"
   quoted for "leave", over for under; `tests/library_quote_1251.js`,
   `tests/fixtures/review1_1251_quote.json`). The iPhone's and Nairobi's
   citations go back as before. What could help instead, each for a
   reviewer: hand the model the sentence to quote (rule 3), as "no quote
   says ..." already does, so that the model, not Lantern, says it is the
   one; and **verify()'s own holes** the review found: one good quote per
   cited passage is enough, and a majority of the answer's words, so a part
   no quote says rides on the others (a 12 in 24 hours that no quote has
   passes on 1.24.10 too).
5. **Programs: what 1.24.12 leaves** (`CHANGELOG.md` 1.24.12,
   `tests/review_1252.js`, the reviews in `tests/fixtures/review*_1252_*`).
   - **Done in 1.24.13: a Stop that turns the motor on.** Three times the
     35B read the P1AM's normally closed Stop the wrong way round (an if on
     the test build; `&& stopPressed` on the build pushed, which the bench
     passed). Now the sketch is run press by press by Lantern's own
     interpreter (CODE_SCAN): the bench grades what the motor does, and
     Lantern sends the sketch back with a line it has run, where the
     question says how the Stop is wired. Lantern's P1AM example names its
     Stop `stopPressed` and uses `&& !stopPressed`. Left: questions that
     do not say how the Stop is wired (Lantern cannot know which way round
     is right), sketches timed with millis(), a Stop on a digitalRead pin
     with a pull-up (only P1AM inputs are run), and a motor that starts
     again when Stop is let go (the bench says it, Lantern does not).
     Watch the next 35B run: does the example's new name hold?
     Also left: sketches with arrays or loops are not run (the bench falls
     back to its name checks: review 6's X21 passes it wrongly); the
     bench's reply parser (AI_BENCH grade, A.parseReply) takes a minute on
     a 1 MB reply -- a model cannot write one, but a cap would be cheap.
   - **Start wins, missed:** 28 of review 1's 77 wrong programs, 41 of
     review 2's 94 and 15 of review 3's 62 are left unsaid (a ternary, an
     SR or RS block, a state machine, a timer's .Q, a start behind a
     function, two hands, a stop handled again later, a toggle, a start
     gated by an e-stop, names that differ only in case, `&` for AND, an
     e-stop put outside the seal with Stop left inside, three OR terms,
     a later output line that has only the e-stop) -- and 17 of review 4's
     83. A miss, not a mistake: each new shape needs its own reviewer.
   - **A fifth review** of what was mended after review 4 (names read by
     their words, "later" read anywhere outside the line's own function,
     `NOT (A OR B)` split, fences that hold fences, glued fences after
     `//`): checked against all four reviews' inputs, not yet by someone
     new.
   - **The one-line seal's line moves only the stop terms** out of the
     seal: an interlock (`NOT Fwd`), a mode (`Auto OR Manual`) or an
     overload it does not know by name (`OL1`) stays where the model put
     it, so Start still starts as the model wrote it (review 3's W12, W53,
     W56; its reviewer put them outside too). Whether those should move
     with Stop is for a reviewer with a PLC man's eye.
   - **The readers' misses** (review 2 of the readers, 12): a program not
     read, or read without its title; and a command asked for in the middle
     of a reply longer than 240 characters (neither its first nor its last
     line) is not taken (`cmdArg`), by design since 1.24.6 -- review 2 wrote
     replies where it should be. A reviewer decides.
   - **The 0.8B writes the MAKE CODE instructions back** as its program
     (1.24.10 and 1.24.11, the same rows): look at what the instructions
     show it (rule 1).
   - **The 35B's shore at sunset**: "dark gray" is not one of the drawing's
     colours (1.24.11, once).
6. **Music, after the held-note mend** (four reviews, 910 songs,
   `tests/music_review_1249.js`, `tests/music_review_1250.js`). Left as on
   1.24.8, found by the reviews:
   - a note tied into the same chord from the middle of a bar (a 4-3 across
     C | C) is asked about, and the question names the second chord while
     its line rewrites the first;
   - the line to write for the tune's end can be wrong for the song: "F - -
     C" over C ends on F; a song in C written under key A minor is told to
     end on E major;
   - `Am(maj7)` is read as Am and a "maj7" (the brackets dropped);
   - a last note a whole step above a minor chord's root ends on the third,
     where a musician ends on the root; a 4-3 over a tonic pedal is now made
     as written (the second review would have asked);
   - `style blues` turns the mend off, but the shown lines say `style
     ballad`; built again, the mend runs;
   The filled recipes (a recipe given to a small model with the question's
   numbers in it) are on `wip-2026-11-06-recipe-fill`, out of 1.24.7: two
   reviews found them wrong too often, and a list of words to refuse is
   never finished. The next attempt fills only a question whose every word
   Lantern knows (its note there says how).
   Then, from what the rows of 1.24.6 show and 1.24.7 and 1.24.8 do not touch:
   - **A guide copied whole.** The 2B and the 0.8B copied the hydraulic,
     pneumatic, control and electronics guides into their blocks, line for
     line, with the explanations, the continuation lines and `<title>`,
     `<text>`, `<name>`. Those guides are a table of every line Lantern
     reads. For a small model: the tested example nearest the question and
     a short list of lines, so that what it copies is a block.
   - **The example sum copied** (the 0.8B: `=65*35/1000` and "They cost
     {result}." for a solar panel's kWh, a heater's, a water tank's days).
     A recipe is copied instead of the example when there is one: cards for
     the sums a household asks (watts x hours in kWh and what that costs,
     litres a person a day, a journey's time from distance and speed, the
     price of so many from the price of a pack) would be general recipes,
     each with blanks a unit names.
   - **Units written inside a sum** (`=3 cups * 15 people / 6 people`,
     `=120*m*80/m/10000`: the 2B, once each).
   - **A number nobody gave, unquestioned.** `=100*12/60` for "How many
     hours will my battery run a 60 W light?" passes Lantern's check: 100
     and 12 are factors a sum may always use (percent, a dozen), and so is
     a number of the question times or over one (60/12 = 5). Only the bench
     catches it. Tighten it against the 35B's right sums
     (`bench_run_1244_35b_sums.json`) and a run.
   - **A number of the question no line uses** (`=60*5/1000*0.15*30` with
     the 100 W TV left out). Question it once: "the question also gives
     100 W".
   - **"From a 300 km orbit to the Moon's distance, 384400 km from Earth's
     centre"** is given the recipe for two radii: a body named in the
     question hides the height (AI_CHECKS' heights returns none when
     another body is named).
   - **The 4B with the short prompt.** The workflow takes an input `prompt`;
     run it both ways (never on a branch whose run is in progress: a second
     run cancels the first) and keep what scores better.
   - **Puzzles.** The 2B passed 1 of 10 on 1.24.6 and the 0.8B none; they
     write a block now, with lines Lantern cannot run ("move Gold to left
     of Gold", the question's own sentences as steps). The host who does
     not know where the car is (`doors-host-guesses`) has no tool: the 4B
     and the 2B answered the classic puzzle.
   - **LESSON: for a program** ("Tank fill/stop logic") was read the Volume
     lesson: "fill" in its title, "tank" in its text. The 4B wrote that
     line 30 times on 1.24.6 and then a program in a fence that Lantern did
     not read as one.
   A question the 4B fails and the 35B passes comes before a new feature.
   Fix what Lantern gave the model or how it read the reply, for every
   question of its kind; put the failed rows in `tests/fixtures`.
7. **Pictures.** Adam's direction (2026-11-06): get the fundamentals of a
   scene right first -- what stands on what, what is behind what, how
   things narrow with distance -- and then let the AI draw many small
   pieces that Lantern puts together into a bigger, more detailed picture.
   1.24.7 does the first for mountains, the sun and a road (AI_SCENE),
   for a plain landscape asked in plain words only: three reviews showed
   that a rule which guesses spoils more right pictures than it mends
   wrong ones. Next:
   - **the 35B on 1.24.8**, when the laptop is linked: Adam's two requests
     and the two scene questions, and what it writes with the landscape
     guide and its example (no road since 1.24.8). Its picture is the
     test; send Adam the sheet;
   - **the look turn.** The 35B said LOOKS RIGHT to mountains in the air.
     It is now told what Lantern changed. It could also be asked what
     Lantern cannot work out (is each thing the request names in the
     picture? does anything hang in the air?). Try it on the laptop and
     keep it only if it catches more than it breaks;
   - **houses** (1.24.15, `house()` in AI_SCENE, three reviews:
     `tests/review_1255.js`): a door hung below its wall goes up onto it; a
     tree drawn over the house goes to the side, clear of it; both only for a
     house asked for in plain words (HOUSEWORDS) and when nothing else may
     be the door or touches the tree. Left by the reviews, as the model drew
     them: a door with a step, a path, a person, a window low on a 2-high
     wall, or a garage door beside it; a door the question does not name
     when it is wider than tall (the 35B's own door, if "door" is not
     asked); a tree whose trunk stands within the wall's ends; a crown of
     two or three circles one above the other; a tree whose crown lies over
     a window or the chimney (they touch it), or whose way out is blocked by
     the sun on both sides; questions
     with "under" or "over" anywhere ("under a blue sky"); houses in the
     plural. Each could be taken further, one at a time, with a reviewer;
   - **the road drawn when none is** (1.24.15): the 35B's road. Left as
     1.24.14 had it (asked): a railway, tracks, two roads, a winding road,
     a river and a road, water under the road, a road of the model's own
     on a hill or drawn upright on the horizon, a band across the land.
     Nothing is drawn or asked when the setting sun sits on the horizon or
     flowers or trees stand on the ground (both reviews: a gap);
   - **things that stand.** A house or a tree whose foot is above the
     ground line has not been seen yet; look for it in each run's drawings
     before writing a rule for it;
   - **more than plain landscapes.** A tent by the lake or a house on the
     hill is left as the model drew it, mountains in the air and all. The
     words Lantern knows can grow one at a time, each with right pictures
     of its own tried by a reviewer;
   - **pieces.** Two ways were put to Adam (`QUESTIONS.md`, 1): words for
     things Lantern places (mountain, road, tree: the model says what and
     roughly where, Lantern does the ground line, the order and the size
     by distance), or pieces the AI draws each on a grid of its own, which
     Lantern places by the point where the piece stands. His to choose;
   - **what lies hidden that is not a filled shape.** Words, a line, a
     shape drawn as an outline only, or one too small for the 0.25-cell
     sampling, wholly under a later shape, is asked about by no version
     (the three reviews of 1.24.8 drew 7 such). A clock's hands under a
     second copy of the face are caught only through the face's question.
     A check of its own, tried by a reviewer, with the reviews' drawings
     (`tests/fixtures/review*_1248_hidden.json`) as the guard;
   - **a piece of one area under another, something else on top** (a wall
     in two pieces with its window, a canopy of two greens with apples) is
     still asked about, as on 1.24.7: Lantern cannot tell it from a
     pepperoni under the sauce and the cheese (22 of the second review's
     drawings, 22 of the third's);
   - **found by the reviews of 1.24.10, left as 1.24.9 has them:** a
     railway redrawn as a gray road with gray rails, so the rails do not
     show; a setting sun the colour of its sky, over the sea, put behind
     the water and said so (D47, D71); the question about a shape caught
     between two copies names the copy, not what is caught; a whole scene
     written several times is a run to AI_DRAW, and its floating mountain
     stays (A3, A4, P1); a snow cap drawn across a mountain each time keeps
     the mountain's copies (P3); a road with a person, a car or a gate on
     it is redrawn with half of it moved (1.24.9's carrying; a rule that
     carried all of it was tried and taken out: `review4_1250_road.json`);
   - **the shore check's gaps** (`review1_1250_shore.json` to `review3_`):
     a teal sea is read as green land; a boat, the sun's path, foam 0.2
     tall count as land by colour; "riverbank", "palm", "boat" in the
     question keep the plain-landscape rules off; a beach of many small
     pebbles or planks over a covered band is asked about;
   - small things found: a circle written with four numbers (the 2B,
     once). (AI_MAKE_LAYOUT read an oval as a centre and two radii: mended
     in 1.24.8.)
8. **Confirm each new version on the 35B, twice**, when a chat is linked to
   Adam's laptop (`CLAUDE.md`, "The bench on Adam's laptop"). A version that
   has not had a full run says so in its report. 1.24.6: one full run (111
   of 112) on the build before its last change, the four music questions on
   the build that was pushed, and a second full run of that build stopped
   at 73 of 118 with nothing scored failing (Adam said to stop); then a full
   run with the library by Adam himself (134 of 138, 2026-11-08). 1.24.7
   none; 1.24.8: a full run with the library by Adam himself (134 of 140,
   2026-11-08); 1.24.9: his, with the library (134 of 140); 1.24.10 none;
   1.24.11: his, with the library (134 of 140, 2026-11-09); 1.24.12: the
   seven program questions on its test build (7 of 7, 2026-11-09) and on
   the build that was pushed (7 of 7, but the P1AM program is wrong: item
   4); 1.24.13: his, with the library (135 of 140, 2026-11-10); 1.24.14:
   none yet.
9. **Finish the five Food lessons on `wip-2026-11-06`.** They are drafted
   and were checked from memory only; the checker's memory differs from the
   drafts where it matters (kidney beans, cassava, the hay box). They need
   the pages of WHO, FAO, the US FDA and USDA's food safety service opened
   -- which needs Adam at the app to approve them, or a session that may
   fetch them. The branch's `agent/wip/README.md` says what to do.
10. **Tile audits**, one tile a session, in the order of the table below. For
   each tile:
   - open it in a real browser and use everything in it; fix what is broken,
     each fix with a test;
   - read its lessons and data against the aim: is what a person needs to
     learn, build, repair, grow or heal with this subject here, and right?
     Add what is missing, from what is public domain or openly licensed, and
     say where it came from;
   - **have every figure and instruction checked by a separate checker that
     has not seen the drafting**, against sources it opens itself, old
     lessons as well as new. In Health this found 30 things to change in the
     drafts and 13 in lessons that had shipped for weeks; in Food, 13 in the
     tile as it stood. **A checker that could open nothing has checked
     nothing**: what it could not read does not go in (Food, 1.24.5);
   - then **read each figure again yourself on its page** before it goes in;
   - give the lessons their words in `LESSON_WORDS` (what people will ask
     with), and try twenty questions a person would ask: does Chat find the
     lesson (`tests/lesson_search.js`)?
   - write a procedure as a list, so Chat's passage keeps every step;
   - check what the AI can reach of it (LESSON:, LOOKUP:, formula functions,
     MAKE tools) and add the hook when it cannot;
   - write the tile's row below, and the gaps left, in the report.
11. **Lessons Lantern does not have, which people will ask for** (found by
   asking, 1.24.5): making soap, keeping bees, pruning, sharpening a knife,
   a rocket stove, wiring a lamp to a battery, a solar charger; and the
   five held Food lessons. Each belongs to a tile's audit (Repair, Farming,
   Animals, Engineering).
12. **The offline library in the runs.** On the laptop it works, but the
   Claude app's browser pane does not let Lantern's page reach it, so runs
   made there leave out the encyclopedia questions. A run in Adam's own
   browser includes them: he made one on 1.24.6 (Firefox, 2026-11-08: 21 of
   the 24 library questions; the three misses are item 4). The GitHub runs have no
   library either: the Simple English one, 2.5 GB, would fit: worth adding
   to the workflow for one model.
13. **The kit's 8,192 tokens.** Lantern now shortens a request that is too
   long and sends it again (AI_FIT). Better not to get there: measure what
   Chat sends in a long puzzle conversation, and what 16,384 tokens cost in
   memory for the 0.8B, the 2B and the 4B. Whether to raise it is Adam's.
14. **Pictures for the Health lessons.** The recovery position, where the
   hands go for chest pushes, the tippy tap, the pit latrine, the arm
   measurement: a drawing each would carry more than the words. Lantern can
   draw (Draw's shapes, SVG). Whether a drawing is clear is Adam's to judge:
   make them, show him, keep what he passes.
15. **Words that differ by an ending** ("charger" and "charge", "purify" and
   "purification") do not match in Lantern's search. `LESSON_WORDS` covers
   the cases found; the stemmer itself could do more, with care (it is used
   everywhere).
16. **Songbook.** Nine tunes so far, all starting on the first beat. Tunes
    that start with a pickup (Amazing Grace, Auld Lang Syne, Brahms' Lullaby,
    Greensleeves, Happy Birthday's 1893 tune) need a pickup bar checked
    through the score, the parts and the arrangement first.
17. **A second try that changes nothing.** In the run on 1.24.0 three songs
    came back unchanged or worse after Lantern's send-back. 1.24.2 writes the
    line to use. If a model still sends the same block, decide with Adam
    whether Lantern should apply the fix it named and say so. It did again:
    the 35B's waltz on 1.24.6 (2026-11-08) and its tune of its own on 1.24.6
    (2026-11-06). Adam said "mend it" (2026-11-08); the mend is item 6, held
    back from 1.24.9 after its first review.
18. **The 1.16.0 audit's feature list** (`Lantern_1.16.0_app_audit.pdf`, sent
    to Adam on 2026-10-29) was never answered. With the aim above, take the
    features that serve it without asking again; leave the rest.

## Tiles

"Audited" means: every control used in a real browser and bugs fixed with
tests (the 1.16.0 pass); from 1.24.4 also the lessons read against the aim,
checked against sources by separate checkers, and what the AI can reach;
from 1.24.5 also each figure read again on its page, the words people ask
with, and twenty questions tried in the search.

| Tile | What it is | Audited | Notes |
|---|---|---|---|
| Video | A film editor (Premiere Pro's tools; MP4, WebM, MOV, AVI out; EDL and FCP XML both ways) | new, 1.24.43, four reviews in two rounds | 44 modules; see the Video track above |
| Tile Maker | A small tile made by the AI or by hand, tried in a closed frame, kept by name | new, 1.24.70, five reviewers in three rounds (Forge's words and the AI's lines among them) | 13 modules; `agent/tiles/tile-maker.md`. Left: no real model has written a tile; no Firefox, Safari or phone; see above |
| Voice | Speech saved for videos and games, a cast, corrections, the ear; Talk and Read aloud in Chat | new, 1.24.67, fourteen reviewers in seven rounds; its seams closed in 1.24.68 | 51 modules; `agent/tiles/voice.md`. Lantern's own voice reads no text that holds a figure, a hidden character or pictures that count. Left: Speak the captions in Video switched off; nobody has heard it; not weighed against a product; see above |
| Photo | A picture editor (Photoshop's tools, PSD both ways) | new, 1.24.42, four reviews | 53 modules; see the Photo track above |
| Health | First aid, water, survival | yes, 1.24.4 | 42 lessons (28 new, 13 corrected), a breath and pulse counter, bleach for water, Print, Chat gives the lesson for a health need. Left: no medicine (questions for Adam), no pictures, not read by a trained person; nothing yet on long illnesses (tuberculosis, HIV, diabetes, high blood pressure, epilepsy, asthma), skin and eye disease, family planning, care of the dying and the dead, disability |
| Food | Nutrition, cooking, preserving | yes, 1.24.5, against two sources only | 10 lessons (2 new, 8 revised), the tables corrected (no oil covering; temperatures), no number for a child in the sum, a help guide, three bench conversations. Checked against the CDC's and the US home-preserving centre's pages only. Left: five lessons drafted on `wip-2026-11-06` (cassava and beans, storing grain, deficiency illnesses, bread, fuel); figures not read on a page (kcal and protein a day, vitamin C, calcium, the plate, cellar storage, the sum's equation); nothing on canning (not without pressure, time and acidity from a source) |
| Farming | Growing food, seed saving | yes, 2026-12-01 (content lane, 1.24.45), against some forty opened pages | 13 lessons (6 new, 6 rewritten, the crop table as a lesson), the crop table of 14 rows read against four planting charts, the count mended (0.3 m at 10 cm), a help guide rewritten, two reviews replayed. Left: nothing on slugs, birds and rodents, storing a harvest, thinning, fruit bushes, grafting, grain crops, irrigation, tools; no amount of lime; no home-made spray; human waste only as "never"; not read by a grower |
| Repair | Bicycles, small engines | yes, 2026-12-02 (content lane, 1.24.46), against some forty opened pages | 12 lessons (4 new, 8 rewritten; the fault-finder as a lesson), the fault-finder's seven steps as two makers' tables give them, a help guide and the flashcards rewritten, two checkers and a reviewer's 112 questions replayed; eleven safety figures read again by the integrator's checker. Left: petrol on skin (15 minutes, MedlinePlus), fitting brake blocks and cables, other kinds of brake, an engine that runs badly, draining oil, generator size and earthing, lead-acid batteries and jump leads (pages read), stripped threads, diesel, cars, welding; no gap figure of our own, no telephone number; not read by a mechanic |
| Engineering | Repair, circuits, machines | no | hydraulic, pneumatic, control and electronics drawings are correct by construction since 1.17.0 to 1.18.1 |
| Animals | Chickens, goats, livestock | no | |
| Weather | Clouds, forecasting, safety | no | lightning is also in Health (30 minutes after the last thunder): keep the two agreeing |
| Earth | Maps, distance, climate zones | no | places and distances added in 1.14.0 |
| Community | Fair decisions, disputes, rules | no | |
| Learn to Read | Letters, sounds, first words | no | |
| Learn Math | Foundations to calculus | no | |
| Math Drill | Arithmetic practice | no | |
| Typing | Learn to type | no | |
| Flashcards | Study and memorize | no | the AI makes decks (MAKE CARDS, 1.12.0); Saved lessons, with a deck from your own practice questions (1.24.68) |
| Clear Thinking | Evidence, logic, decisions | no | |
| Physics | Force, orbits, relativity | no | |
| Chemistry | Periodic table, molar mass | no | |
| Biology | Cells, body, DNA | no | |
| Sky | Time, seasons, moon, stars | no | |
| Planner | Calendar and events | no | the AI makes plans (MAKE PLAN, 1.12.0); weighed and built out in 1.24.73 (times, Change, more repeats, jobs, a reminder; three reviews), `agent/tiles/planner.md` |
| Ledger | Money in, money out | no | |
| Invoice | Invoices and receipts | no | |
| Convert | Units and currency | no | |
| Clock | Clock, stopwatch, countdown | no | weighed in 1.24.73 with the Planner, nothing built in it |
| Backup | Save or move all your data | no | |
| Search | Find apps and content | no | |
| Connections | One idea, many doors | no | |
| Charter | A letter to the future | no | |
| Turtle Code | First programs for children | no | |
| RF Bench | Smith chart in 3D | no | |
| Deckplate | Offline music player | no | |
| Compose | Letters, CVs, essays, reports | no | has its own test suites (engine, app, isolation) |
| Forge | Edit, test, persist modules | no | 1.24.70: a warning, a true line after Deactivate and Remove overlay, and the AI can read its modules. Its older faults are asked of Adam (0v) |
| Assist | Ask, compute, verify | no | exercised by every bench run |
| About | Help and sharing | no | |
| Writer | Letters, reports, homework | yes, 1.16.0 | controls only |
| Sheets | Budgets, lists, calculations | yes, 1.16.0 | controls only |
| Slides | Presentations and teaching | yes, 1.16.0 | controls only |
| Calculator | Scientific calculator | yes, 1.16.0 | controls only |
| Draw | Sketch, shapes, diagrams | yes, 1.16.0 | controls only; schematic symbols 1.15.0 |
| Code Lab | Arduino, Python, JavaScript, PLC | yes, 1.16.0 | examples by the language asked for, and the Stop-in-a-branch check, 1.24.2 |
| Music | Sound, notes, harmony, songs | no | deep work 1.19.0 to 1.24.2 (songs, instruments, orchestra, sheet reader, parts, songbook); weighed 2026-12-30 as a first draft (`agent/tiles/music.md`), nothing built from it; the tile's own lessons not audited |
| Text Reader | Text from pictures, scans, PDFs | no | deep work 1.12.0 to 1.22.8 |
| Chat | Talk to the AI | no | exercised by every bench run |
| AI | Set up the offline AI and test it | no | the bench lives here |
