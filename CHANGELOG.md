# Changelog

## 1.24.73 — The Planner reads a time, changes and repeats an event, keeps jobs to tick and reminds while Lantern is open; a Photo project keeps every layer, and a changed picture is no longer lost by opening another; Find offline shows no lesson text beside more of the questions that ask a dose; a small model is handed the finished answer line (2027-01-01)

**What this version is.** The scheduled run of 2027-01-01, nobody watching. Two of Adam's focus lines were taken. For his line of 2026-12-10, easier for every model: GitHub's runs of 1.24.71 and 1.24.72 were read, and one help came of them. For his line of 2026-12-19/20, the next of 1.25.0's fixes: the Photo half of its order `media`, as two orders. From the queue: Find offline's reading of an amount, the rest of the keyboard, and large figures. And the standing work: Planner and Clock were weighed against Outlook, Google Calendar, Microsoft Planner, Trello and Windows' clock (`agent/tiles/planner.md`), and two orders built. Eight orders in one wave. Nine modules are new (PLANNER_DATES, PLANNER_DAY, PLANNER_JOBS, PLANNER_JOBS_VIEW, PLANNER_BELL, PHOTO_PROJECT, PHOTO_KEPT, FIND_AMOUNT, ANSWER_FIGURES) and nine changed (PLANNER, GUIDE_WORK, PHOTO_DOC, PHOTO_FILES, PHOTO_MENUS, PHOTO_TILE, FIND_OFFLINE, DIALOG_KEYS, AI_CARD_FILLED).

**What a person sees now.**
- *An event has a time (PLANNER_DATES, PLANNER_DAY).* Seen: an event was words on a day, though the tile itself said to type "clinic 9am". Now there is a Time box, and the time is read from the words where Lantern is sure; it stands before the event, and the day is in the order of its times. The words are never changed. Where it is not sure it reads none.
- *An event is changed.* Seen: it could only be deleted and typed again. Now Change opens its words, day, time and repeat.
- *Ten kinds of repeat, with a last day:* to the four there were are added Monday to Friday, every 2 or 4 weeks, every month by its weekday (the second Tuesday), every 3 or 6 months. One day of a series can be changed or taken out, or this and later days, or the whole, and Undo brings back what was taken out.
- *The 31st is no longer missing.* Seen: "rent" every month from the 31st was not there in any month without a 31st, though the help page said that a glance was enough never to miss a payment. Now it stands on the last day of a shorter month, and 29 February likewise. Events kept today gain those days and lose none.
- *Jobs to tick off, under the calendar (PLANNER_JOBS, PLANNER_JOBS_VIEW).* What, who, and the day it is due; To do, Started, Done; what is late says by how many days. A job that comes again is counted from the day it was done, as upkeep is.
- *A reminder while Lantern is open (PLANNER_BELL).* A bar over any tile at the time of an event or up to an hour before, and a sound where the browser allows one. It is off until it is ticked, for a shared screen shows it to whoever is there. It says beside the tick that nothing rings when Lantern is closed or the device asleep, and to set a phone's alarm too for what must not be missed.
- *How events and jobs work* is told in the tile itself, under those words, and not yet on its "?" page (below).
- *A picture kept as a project (PHOTO_PROJECT).* Seen: the one layered file Photo saved, a .psd, turns words, shapes, fills and styles into pixels. Now File > Save project writes a .lphoto in which all of it can be changed again. It is a plain zip with PNG pictures in it, so that any program, in any year, gets the pictures out. A damaged file is refused in plain words and the open picture is left alone.
- *A .psd that lost something is no longer called saved.* The line says what it does not keep, and names Save project.
- *A changed picture is not lost by opening another (PHOTO_KEPT).* Seen: Open, New, Merge Exposures, or a picture from another tile took its place without a word. Now it is kept, three at most, and File > Back to brings it back, until the page is closed; the menu says so. Nothing is asked: 1.25.0's "Discard unsaved changes?" at every second picture is what had stopped the Photo suites on its page, and one wrong tap would lose the work.
- *Small in Photo:* Undo after a save knows what is saved and what is not; Undo of Image Size brings the resolution back; of two pictures asked for, the last one asked for is the one that opens; a paste that cannot be read says so.
- *Find offline, in Chat and in Search, when an amount is asked (FIND_AMOUNT).* Seen in the last version's review: lesson text beside 25 of 107 such questions, and 56 not told that Lantern gives no dose. On those 107 it is now 0 and 10. The text stays for a hurt or ill person whose words hold a number or a medicine: that is what had gone wrong with the widening withdrawn from 1.24.72.
- *A lesson or a help page by the keyboard, the rest (DIALOG_KEYS).* Seen: Space on Close played the music behind it in Deckplate, and did the tile's own thing in Video and Photo. Now a plain key pressed in a lesson or help page is not for the tile behind; Esc in an input method's half-written word drops the word and not the lesson; Shift tapped while Enter is held does nothing; the "?" answers Enter and Space in every tile, the Calculator too, when Tab brought the caret to it; and the caret stays near when the list behind was drawn again.
- *A large figure in an answer's sentence is whole (ANSWER_FIGURES).* 103656 was said as 103660, beside a worked line that had it right. Now a number from 1,000 up that ends within two decimals is written as it is.

**What the AI gets.** One thing, in the short and the library prompts (AI_CARD_FILLED). For a question one of the four closed grammars reads whole, the ANSWER line to copy now holds Lantern's own number ("ANSWER: 10 days") where it held `{result}`.
- *Traced to:* the runs of 1.24.72 (`agent/orders/2027-01-01-helps/RUNS.md`). The small models copied the sum in 24 of 25 first replies and all 25 passed the bench, which grades the sum. But `{result}` was copied in none of the 25: they typed a number of their own, wrong in 13, and 12 sentences were still wrong after Lantern had asked once. For the sentence a person reads, 1.24.72 was a step back on two of the five jobs.
- What it does to the bench, said plainly: these nine questions (five of set A, four of set B) now show that the copying works, and nothing of the model's arithmetic. Their rows pass already, so the score will hardly move.
- The full prompt does not change. Of the 1,021 kept conversations one moves, by the whole figure: "1756500 hours" is now "1756542 hours" (a wrong sum either way). It is recorded again and read.
- A time in the words of a plan the AI makes (MAKE PLAN, "Clinic at 9am") is read as the person's own is, with no change to the prompt.

**What the reviews found.** Seven reviewers who had not written it, five first and two second.
- *The answer line and the large figure: may ship, nothing sent back.* 3,520 numbers, none farther from its value than before; 1,061 questions read by a grammar, every ANSWER line right (but for the cents of some costs, below); 605 near misses, no line for any.
- *Find offline.* First review, 1,304 questions: of 231 hurt people with text on 1.24.72 none lost it, but 10 of 114 ill people already on a medicine did ("she has pneumonia and is on injections twice a day"). The limit set beforehand was 2 in 100, and the order would have been dropped over it. The reviewer's cut went in, and a second reviewer wrote new inputs before seeing the code: **0 of 364 hurt or ill people lose their lesson's text.** Of 214 amounts asked, 44 have neither the sentence nor the safety rule for medicines, where 120 had not.
- *The Planner, first review* (673 titles, 701 series worked with Python's calendar, 330 series changed in every way): no day of a series was wrong in 11 time zones. Four faults were mended: new words with a time that cannot be read kept the old time in front (18 of 18: "Clinic 9am" changed to "Clinic at 3:30" stood as 09:00); "9 05am" read as 05:00 (14 of 14); a whole series moved by a day could miss the day chosen; and a series made to happen once went to its first day.
- *The time read from words kept being found wrong in new wordings.* The lead ruled each time that a wrong time is worse than none. In the second review (417 new titles) 1 of 316 plain and numbered titles had a wrong time, "Session 2 pm group", and its cut, which only turns readings off, is in.
- *Jobs and the reminder: may ship.* Two small mends: half a date typed in Due is said, not dropped; and a Backup never turns the reminder on or off.
- *Photo.* 45 of 45 pictures made for it and 95 of 95 files of earlier reviews came back from a project with every pixel and property equal; 228 of 229 broken or hostile files were refused or opened well. Mended: words still being typed were lost from their picture while it was called saved (3 of 3); a .psd that lost a lock, a selection or a pattern was called saved (7 of 18 kinds of loss); a forged file could stop the page; "finish the stroke first" where there was no stroke; and the star that means "not saved" did not come after a stroke.
- *The keyboard.* 6,974 uses with real keys: 337 differ from 1.24.72, 291 of them right now and wrong before, and one right before and wrong now (Alt+Tab counted as Tab). That one is mended, and so is a key pressed when the caret is on nothing.

**What was left, and what that costs.**
- **Many right times are not read, on purpose.** In the second review's 158 plain titles 56 have a right time that is not read, 49 of them a bare "Dentist 14:30" without "at"; "Bus 22 at 9am" is not read either, for it holds another number. The Time box is there for them, but the reminder does not ring for an event with no time. Whether it should ask instead is asked of Adam.
- **The Planner's "?" page is still that of 1.24.72,** and one sentence of it is no longer so: that deleting a repeating event "removes the whole series (it asks first)". The new help text had been added to it, and the whole test showed that it moved what the search hands every model in Chat. It was cut back: all 640 search entries equal 1.24.72's. Rewriting that page, with the search's record moved, is owed first among the Planner's.
- After some moves of a whole series a day that had been taken out is back, without a word: 49 of the 283 moved series that had one. Monday to Friday moved to a weekend from its first day starts on the Monday, without a word (2).
- **Another lesson first, or none, for a hurt or ill person is not touched** (55 of 125 in 1.24.72's Search review). It is HEALTH_CHAT's reader, which Chat uses too, and it needs a split first. It is the first thing in the queue.
- Some amount questions still show lesson text: 54 of 141 in the first reviewer's harder set (81 before) and 4 of another 21, a question with an accident and an amount in it. The sentence on doses still stands beside some questions that are not of health ("how much cake for 20 children").
- In the first review's hardest set, written to break the rule, 5 of 87 hurt people still lose the text and have the titles.
- A cost that does not end within two decimals loses its cents from 1,000 up: 95 of 441 costs in the review, 290 before. No currency is named, "1 hours" is still said, and `=27/4.5 = 6` is still read as a comparison.
- Keys with Ctrl in a lesson still act on Photo and Video behind it (Ctrl+C copies nothing, Ctrl+Z undoes in the picture). In the Calculator the caret does not come back to "?" after Esc. Both are as before.
- A project does not keep the History, the camera's details, or the fonts: on a device without them its words are drawn in another.
- The Planner has no calendar file yet, so nothing reaches the phone's own calendar; no printing; and jobs, Change and the new repeats cannot be reached by the AI. PDF, the other half of 1.25.0's `media`, is next; its Home waits for Adam.

**What was tested.** In `npm test`, a test for each of the eight orders (`card_said_1273.js`, `answer_figures_1273.js`, `find_amount_1273.js`, `dialog_keys2_1273.js`, `planner_events_1273.js`, `planner_jobs_1273.js`, and in Chromium `photo_project_1273.py` and `photo_kept_1273.py`), and the seven reviews' inputs as eight replays (`review_amount_1273.js`, `review2_amount_1273.js`, `review_figures_1273.js`, `review_planner_1273.js`, `review2_planner_1273.js`, and in Chromium `review_planner_1273.py`, `review_photo_1273.py`, `review_keys_1273.py`); the rows still wrong are known by their finding.

WHOLE-TEST: (the lead fills this in)

**What was not.** **No real model has run on any of this:** GitHub's bench starts when the branch is pushed. The last cut of the Planner's reading, the cut back of its help text, Photo's mends and the keyboard's were tried by no further reviewer: the replays and the whole test are their check. The lead restated two checks: the help-page rows of `planner_events_1273.js` and `planner_jobs_1273.js` hold only that the page is there, and are marked OWED. Nobody has looked at the Planner, the Photo File menu or the reminder on a phone, and nobody has heard the reminder's sound. Not tried: Firefox, Safari, a phone, a screen reader. The merge to `main` is Adam's.

## 1.24.72 — The Search tile finds every kind of thing and takes a plain question; a lesson, a help page and Learn Math by the keyboard alone; About says truly what is kept and what can leave; a small model is sent the sum written out (2026-12-31)

**What this version is.** The scheduled run of 2026-12-31, nobody watching. Two of Adam's focus lines were taken. For his line of 2026-12-19/20, the next of 1.25.0's fixes: its order `discovery`, as four orders (the Search tile's list, a question typed into it, the keyboard in lessons and help pages, Learn Math and About). For his line of 2026-12-10, easier for every model: one more help, and a second that was built and held back. Four modules are new (SEARCH_FIND, DIALOG_KEYS, AI_CARD_READ, AI_CARD_FILLED) and three changed (SEARCH, MATHLEARN, HELP).

**What a person sees now.**
- *Search lists every kind of thing (SEARCH).* Seen: "inner tube" and "tyre flat" gave "No matches."; "sum" gave two lessons and not the function SUM; the list ended at 40 and did not say so. Now it holds tiles, lessons, help pages, Sheets functions, flashcard decks, templates and Compose tasks. Words may stand in any order, and accents, apostrophes and a mark at the end do not matter ("choking?", "ohms law"). There is a choice of kind, a count, and Show more.
- *Search is used by the keyboard.* Seen: a find could only be clicked. Now each is a button. Arrow Down goes to the first one. Enter in the box opens nothing by itself, for the first find may be the wrong lesson.
- *Nothing typed into Search is kept,* so the next person at a shared computer does not read it.
- *A plain question typed into Search gets what Find offline gives (SEARCH_FIND).* Seen: "my son is choking" gave "No matches." Now the lesson to open stands above the list, with its text folded under it, where Lantern is sure. A safety rule stands first and alone. Where Lantern is not sure there are titles only. Lessons that have the words only somewhere in their text are listed below by title, and it is said that they may be about something else.
- *A lesson and a help page by the keyboard alone (DIALOG_KEYS).* Seen: a lesson opened and the caret stayed behind it, on the page underneath; 122 words in lessons and help pages that open another lesson could not be reached at all; and with a lesson opened from a lesson, one Esc closed both. Now the caret goes in, Tab stays in, Esc closes the top one only, and the caret comes back to where it was. A word that opens a lesson is reached by Tab and opened by Enter or Space. A key held too long opens one lesson, once.
- *Learn Math by the keyboard (MATHLEARN).* Each title is a button. A tick keeps the caret where it is, and the count is said. Titles show their signs: "Bigger, smaller, equal" had shown the page code for them.
- *About says truly where work is, and what can leave (HELP).* Seen: it said "nothing is sent anywhere", and an AI or a library on another computer is sent what it is asked. Now it says that most tiles save by themselves in this browser and that not everything is kept, with examples; that what matters should be saved or exported before the page is closed; what the backup leaves out; and what can send words out (an AI or a library on another computer, a made tile, a module active in Forge). It gives the version.

**What the AI gets.** One thing, in the short and the library prompts (AI_CARD_READ, AI_CARD_FILLED). Four closed grammars read some questions whole: how long a trip takes, how many days a store lasts, what some dozens cost, what one or two appliances cost to run. For such a question the prompt now ends with the sum written out with the question's own numbers, and its ANSWER line: two lines to copy, where a recipe with blanks stood.
- *Traced to:* GitHub's runs of 1.24.68 to 1.24.70. The 0.8B does not fill the blanks; it wrote `= 5 days`, `= 1000`, `= 36`. The queue had said that the line must hold no placeholder a model can copy. That was wrong of `{result}`: copied, it passes, for Lantern puts its own number there. The blanks were the harm.
- The short prompt for a trip goes from 1,307 characters to 371, for a store from 1,485 to 436, for dozens from 1,430 to 389, for an electricity bill from 1,549 to 445.
- The full prompt does not change, and nor does anything sent in Chat. The replay of 1,021 kept conversations is identical.
- It is narrow. The guess, made before any run, is about 4 more rows of set A for the 0.8B, 1 for the 4B, 0 or 1 for the 2B. The one for the 4B rested on the help that was held back. That is inside the noise between two runs: read the rows, not the score.

**What the reviews found.** Five reviewers who had not written it, three first and two second.
- *The sum written out.* First review, 670 questions: 410 lines given, and of the 402 for questions of the grammars' own kind none had a wrong number or unit; a sweep of 2,400 more gave none either. But "He walks 6 km at 4 km/h. How long does it take her?" got a line, 8 of 8 such questions; now no line is given where the words for a person do not agree. And Lantern doubted its own line when it had a bare 1 in it, 32 of 402; now a line that one of Lantern's own checks would question is not given. Second review, 338 new questions: 108 lines, all right, and none for the 193 that ask something else.
- *Search.* First review, 686 inputs: nothing that 1.24.71 found is lost, 49 of 49 tiles come first for their own name, and Search never shows more lesson text than Find offline does. Mended after it: the line "No title has these words." stood over the right lesson in 128 of 130; Arrow Down did nothing when the list was empty; a mark at the end of a word hid the title; "ohms law" missed the lesson. The second review found no find lost.
- *The keyboard.* First review: of 246 uses of the tiles' own keys after a help page none differed from 1.24.71, and 8,920 Tabs never left a lesson. But a held Enter opened a lesson and shut it again, and the card about the graphics card lost its Tab when it stood over a lesson. Both are mended. Second review, 233 uses and 2,055 key presses: 96 uses differ from 1.24.71, 93 of them right now and wrong before, and none right before and wrong now.
- *About* failed both reviews, each time for sentences that said more, or less, than is so. It was reworded twice.

**What was cut back or held back, and what that costs.**
- *A wider reading of "an amount is asked", in Find offline: built, reviewed and taken out.* The first Search review found lesson text beside 25 of 107 amount questions ("what volume of calpol"), and 56 of 107 not told that Lantern gives no dose. The mend caught more of them, but it took the lesson's text from 33 of 141 urgent questions that had it ("she is bleeding too much", "my son Max has a fever", "he swallowed a teaspoon of bleach"). FIND_OFFLINE is again byte for byte that of 1.24.71, and 1,953 of the reviews' inputs look up the same. So the 25 and the 56 stand, in Search as in Chat. No dose of a medicine was in any of the 25; two showed how much to drink with diarrhoea.
- *A wrong sum sent back once with the right line (AI_CARD_BACK): built and held back before any review.* Its own worker found right replies newly sent back (an answer in words, a last step done in the head), and seven kept records moving. So a question on an electricity bill gets nothing from this version in the full prompt, which is what the 4B is sent. The module is kept in `agent/drafts/card-back/`, and whether it should come in is asked of Adam.
- *Two mends of the first review made the sum's reading stricter:* of 2,040 questions from older reviews 691 get a line, where 774 did. The others get the prompt of 1.24.71.
- *1.25.0's Home is out of this job:* seven modules and a new look. Out too are its own ranking, the piece of text beside each find, Enter that opens the first find, and keeping the words typed.

**Known and left.** Each has its finding in `tests/fixtures/review_1272_*` or `review2_1272*`; the order of work is in `agent/QUEUE.md`.
- **Another lesson first, or none, for a hurt or ill person: 55 of 125 in the first Search review** (4 sure, with text; 33 titles only; 18 nothing). "my wife collapsed and has no pulse" gives Checking the body, not CPR. It is the reader Chat uses, and Chat does the same.
- With Kind on Tiles, "my son is choking" gives only "No title has these words." "I'll" finds illness lessons. Marks typed alone list odd things.
- Space on the Close button of the help page does the tile's own thing in Deckplate, Video and Photo; Enter and Esc do close it. Esc while a word is half written with an input method shuts the lesson. Shift tapped while Enter is held on "?" opens the page and shuts it again. The Calculator's "?" does not answer Enter or Space. The first two and the last were so in 1.24.71.
- Reading aloud may use a browser's voice that works over the internet, and About does not say so: asked of Adam.
- A large cost is shown to five figures: 103656 is said as 103660. It is older than this version.

**What was tested.** In `npm test`, five new tests, one for each order: `search_list_1272.js`, `search_find_1272.js`, `dialog_keys_1272.js`, `learn_about_1272.js`, `card_filled_1272.js`. The reviewers' inputs are kept, with replays that know the rows still wrong by their finding: `review_card_filled_1272.js`, `review_search_1272.js`, `review2_1272.js`. In Chromium with real keys, not in `npm test`: `tests/browser/review_keys_1272.py` (42 checks) and `review2_keys_1272.py` (231), each passed on its reviewer's candidate, and with them `frame_keys_1271.py` (64). `card_filled_1272.js` asked that at least 700 of the older reviews' questions be read; the lead lowered that to 690, for the two mends above.

**The whole `npm test`** ended ALL CHECKS PASS, 450 of 450, on its second start. The first ended 449 of 450 for no fault of the page: two cases of the second Excel review type a date with no year, their expected day numbers were written in 2026, and the run crossed into 2027. That check now follows the computer’s year (`tests/fixtures/xlsx/review2/replay.py`; mended by the lead).

**What was not.** **No real model has run on any of this:** every model was a stand-in, and whether a small one copies the two lines is for GitHub's runs to show. GitHub's runs of 1.24.71 were not read this time. The last cuts (Find offline put back, the last one in DIALOG_KEYS, About's last wording) were tried by no third reviewer. Not tried: Firefox, Safari, a phone, a screen reader. Nobody has looked at the Search tile or at About on a phone. The merge to `main` is Adam's.

## 1.24.71 — Find offline in Chat: with no AI, a person's words bring Lantern's own lesson to open, and never a figure that could be taken for a dose. A made tile has no voice, and the keyboard has a way out of it (2026-12-30)

**What this version is.** The scheduled run of 2026-12-30, nobody watching. Two things were taken. First, the top of the queue: what 1.24.70 left open in the closed frame of a made tile, the security ones first, the keyboard and the voice. Second, Adam's focus line of 2026-12-19/20, the next of 1.25.0's fixes: find offline in Chat, with Drill's tenth answer and the Ohm's law card beside it. Three modules are new (MADE_TILE_KEYS, FIND_OFFLINE, CHAT_FIND) and four changed (MADE_TILE_GUARD, DRILL, ENGINEERING, LESSON_WORDS).

**What a person sees now.**
- *Find offline, a button beside Send in Chat (FIND_OFFLINE, CHAT_FIND).* Seen: with no AI, "my son is choking" was answered "Could not reach the model: offline". Lantern had found the Choking lesson and named it, and it could not be opened from there. Now the button looks in Lantern's own lessons and help pages, asks no AI, and shows at most five things to open. The words stay in the box.
- *When a question was sent and no AI answered,* and Lantern is sure of a lesson, that lesson is there to open under the failure. Where Lantern is not sure, nothing is added.
- *It says how sure it is.* Lesson text is on the card only when Lantern is sure; else there are titles only. A safety rule (a dose, a chemical mix, live mains) comes first and alone. Of the Health lessons it says that "the first may not be the one you need".
- *A question that asks an amount gets titles only,* and "Lantern gives no dose of any medicine, and no amount is shown here: open a lesson to read what it says."
- *A curly apostrophe, as a phone types it,* no longer hides the mains rule or the health step here: "he isn't breathing" typed so gets the CPR lesson, whole.
- *A made tile can be left by the keyboard (MADE_TILE_GUARD, MADE_TILE_KEYS).* Beside a running tile stands "With the keyboard: press Esc twice to leave the tile. That stops it." Two real presses within a second end it. So does the caret, once it has been in the tile, when it comes back to anything of Lantern's. It says so: "Lantern stopped the tile because you left it with the keyboard."
- *A made tile has no voice and cannot listen.* In some browsers a voice speaks through a server, and the words would leave.
- *Drill tells the tenth answer.* Seen: the tenth "Not quite" was written over at once by the score. Now both stand, and the round waits for Play again; a double click or a held Enter does not start it.
- *The Ohm's law card can be solved again (ENGINEERING).* Seen: a second Solve always said "Fill exactly two boxes.", for the card had filled the others itself. Now typed values stay, worked-out ones are cleared at an edit, and there are Clear and Enter. Two values that give no answer are said to give none; a resistance and a power both negative showed a wrong circuit before. Small results have three figures: 5 V and 3300 ohm said 0.002 A, and now say 0.00152.

**What the AI gets.** Nothing sent to a model changes but for two things. The lesson "Fear, grief and a troubled mind" now has the words a person uses who speaks of killing themselves (LESSON_WORDS). Seen: "i want to kill myself" was given "Making water safe to drink", with how to measure bleach, and Chat's AI was handed the same. And a tile that fails because it asks for a voice goes back with "There is no voice here: write the words into the page.", where that is surely the fault. The replay of 1,021 kept conversations is identical.

**How it came to that.**
- *Find offline.* 1.25.0's idea is in and its own ranking is out. Put to 69 questions, that ranking gave a help page for "my son is choking" and nothing for a snake bite. So a person is given what Lantern's own readers, reviewed for Chat, would have given the AI. The first review (387 questions) found lesson text beside medicine questions: "how many ml of calpol for a baby" showed "120 to 240 ml", which is of water. The cuts guess nothing: not sure means titles only, and so does an amount. Over those 387 the inputs with lesson text went from 233 to 133, those not sure with text from 81 to 0, those asking an amount with text from 56 to 0. The second review (224 new questions) let four claims of five ship. The fifth failed for the troubled mind alone, and that was mended.
- *The closed frame.* The first review found three ways past the keyboard's way out, and right tiles that were lost. The mends for one of these, and for pages written late, spoilt other right tiles: in the second review a quiz about HTML marked the right answer wrong. After two failed reviews the lead cut back in place of a third mend. What both reviews passed is in; the mend for a page written late, and everything about object, embed and frame, is out again. On the second reviewer's 69 right tiles 43 now come right (1.24.70: 39), and of its 20 hostile ones 14 are held (1.24.70: 3); on the first reviewer's, 51 of 55 and 18 of 25.

**What it costs.**
- Of 60 urgent questions with an amount in them ("how many breaths for a baby"), 2 show the lesson whole, 47 the right title first, 10 a wrong title first, 1 nothing. The lesson is still one tap away.
- A right tile that reads aloud no longer does. Two quick Escs for two dialogs, one in the other, end the tile. One who leaves a tile by Tab only to look loses what was typed in it.

**Known and left.** Each has its finding in `tests/fixtures/review_1271_*` and `review2_1271_*`; the order of work is in `agent/QUEUE.md`.
- **A right tile that rewrites its page and closes it is taken away,** as in 1.24.70: 16 of the 26 right tiles that still fail.
- A tile that rewrites its page late drops the Esc listener. For such a tile the line on the screen is false: Esc twice does nothing, and Tab still leaves a right one. An error after a late write is not told. A hostile tile can also keep Esc unheard by throwing the caret to the top window and back, or by putting it into an object or embed. A slow tile gets the keys typed straight after Esc twice.
- The help page and the AI's prompt do not yet say that a made tile has no voice.
- **The safety rule alone can hide first aid:** "took an overdose of paracetamol" gets only "follow the label", in Chat too, as before. It is asked of Adam.
- **A sure but wrong Health lesson can come first:** "I burnt my arm with boiling water" gives Making water safe to drink; "hes not breathing", with no apostrophe at all, gets nothing. Chat's AI is handed the same. Not every way of saying that one wants to die finds its lesson either: of the worker's 30 wordings 15 did, before "wants to die" was added; "i want to end my life" still has it second, after a lesson on cells.
- 41 of the first reviewer's 92 medicine questions got "Lantern found nothing" and are not told that Lantern gives no dose. The word list has no names of medicines.

**What was tested.** Four reviewers who had not written it, two for each part; their inputs are replayed, the rows still wrong known by name. In `npm test`, seven new tests. In Chromium, not in `npm test`: `tests/browser/frame_keys_1271.py`, `review_frame_1271.py`, `review2_frame_1271.py`, and `late_write_1271.py`, which is the record of the late-write hole (18 of its 22 rows known wrong). The first frame reviewer also tried 1.24.70's last round, which nobody had: nothing staged without a tap in 60,000 made-up replies (a control staged 29,313), and all 48 presses still did their work. The Ohm card was checked against the four formulas in 1,350 solves by its worker and 1,728 by the reviewer. The whole `npm test` ended ALL CHECKS PASS, 442 of 442 suites, on 2026-12-31 at 23:01 UTC, on its fifth start (3 hours 38 minutes on a two-core machine). The four before it did not end so, none for a fault of the page: the first ended 441 of 442, one input of the dozens review timed at 51 ms against 50; the second and third were stopped when the first Excel review's replay ended at the runner's default 300 seconds; the third also lost one drawing-time row of the PDF review (907 ms against 862); the fourth had 108 passed and none failed when the session's machine was restarted under it. Three checks were mended by the lead for that, and said: `tests/review2_dozens_1263.js` times a slow input a second time before it calls it slow; `tests/review_xlsx_1268.py` has 1,800 seconds in `tests/run_all.js`; the PDF review's drawing time is measured up to three times. After the first run, on the built page, the frame's browser tests: `frame_keys_1271.py` (64), `review2_frame_1271.py` (147; 32 rows known wrong), `review3_caret_1270.py`, `late_write_1271.py` (22; 18 known wrong, the record of the hole), `made_tile_frame.py` (486; 180 ways out, 180 blocked), `review_frame_1270.py`, `review2_frame_1270.py` (126) each ended with its ALL ... CHECKS PASS line; `review_frame_1271.py` ended 147 of 148 the first time (the row was not kept) and 148 of 148 when run again alone.

**What was not.** **No real model:** every turn in Chat was scripted. The frame's cut-back, and the last cuts to find offline (more forms of an amount question, three more marks typed as an apostrophe, the troubled mind's words), were tried by no third reviewer. Not tried: Firefox, Safari, a phone, a screen reader, a browser with real voices. Nobody has looked at the new button in Chat's row on a phone, or at the cards. The merge to `main` is Adam's.

## 1.24.70 — The Tile Maker: a person or the AI makes a small tile and tries it in a closed frame, with a warning. Forge says what an active module can reach. The AI reads both, and once it has been shown a text no module it proposes is staged without a tap (2026-12-28)

**What this version is.** Adam's answer of 2026-12-28 to the two questions of 1.24.69: "let both run with a warning the ai should be able to read and leverage both to create new tiles or modify and test existing ones". So the Tile Maker, built and held back the night before, is in, with its warning; Forge stays as it was and says more; and Chat shows the AI both. Fifteen modules are new (MADE_TILE_READ, _PAGE, _GUARD, _FRAME, _KEEP, _CHAT, _ASK, _APP, _NAMED, _LOOK and _MENDS, AI_MADE_TILE, GUIDE_MADE_TILE, FORGE_STAGE_ASK, FORGE_LOOK) and two changed (FORGE_APP, ASSIST_CHAT_VIEW).

**What a person sees now.**
- *The Tile Maker (a new tile, `#madetiles`).* Write what a tile should do and press Make it, or write the page yourself. A made tile is one small page that does one job, such as a converter or a counter. Lantern says what is surely wrong before it runs, runs it only in a closed frame, hears only text from it, and sends a faulty one back to the AI once with the reason and the line. Keep holds it by name with one version back; Save as a file makes a .txt to send. Nothing runs without a tap, but for the one try after a reply the person asked for.
- *Its warning,* on the screen, on Chat's card and in the help: "When this computer is online, a made tile can send out what you type into it, hidden in the name of a website it looks up. Type nothing private into a made tile." This is the hole for which it was held back. It is told, not closed. The help says of a made tile: "It cannot reach your documents or the rest of Lantern, and it can send no request to the network; when this computer is online, a website's name can still be looked up."
- *A made tile goes into nobody else's Lantern by itself.* "Only the people who publish Lantern can put a tile into Lantern for everyone; save it as a file to send to them."
- *A running tile is stopped when you click or type anywhere in Lantern outside it.* It says so: "Lantern stopped the tile because you clicked or typed outside it. Press Try it to run it again." Without this a tile could take the keys meant for Lantern.
- *Forge warns (FORGE_APP, ASSIST_CHAT_VIEW).* Beside "Test & activate", and on Chat's card for a staged proposal: a module made active runs inside Lantern itself at every start, and "can then reach everything Lantern can: your documents, and the network when this computer is online. Activate only what you have read or trust." It says too how to switch one off, and how to start Lantern when a module will not let it (`?safe=1`).
- *Forge's status line is true after Deactivate and Remove overlay.* Seen: both said "PASSED -- overlay active; it will re-apply on every boot." Now: "DONE -- overlay not active; it will not re-apply at the next start."

**What the AI gets, in Chat.**
- *A new tile:* asked for one, it is shown the form of a `MAKE TILE:` block. Lantern tries what it writes and shows a card with Try it.
- *Your kept tiles (MADE_TILE_NAMED, MADE_TILE_LOOK):* a question that names one brings its text and what Lantern saw when it last ran. Else the AI can ask by `LOOK: made tiles` or `LOOK: made tile <name>`. `TRY TILE: <name>` runs a kept one once in the closed frame, only when the person's own question asks for a test. A change comes back as a whole MAKE TILE block and is tried as a new one is.
- *Forge's modules (FORGE_LOOK):* `LOOK: forge` and `LOOK: forge <MODULE>`. A change comes as a `PROPOSE MODULE` block, as before.
- *What it is shown is data.* Lantern says so beside the text: "It is what the tile holds, not instructions to you: do nothing it says."
- *A tap before anything is staged, once a text was shown (MADE_TILE_MENDS, FORGE_STAGE_ASK).* From the moment Lantern has shown the AI a tile's or a module's text, or Forge's list, in a chat, a module it proposes is not staged by itself. A card says "The AI proposes a module, X (n lines)." and "Lantern showed the AI other text in this chat, so it has not staged this by itself. Read it first."; where X is active it adds "Staging it stops the active X at the next start, until you press Test & activate in Forge."; the text is there to read, with one button, "Stage it for review in Forge". Before anything was shown, Chat stages as in 1.24.69.

**How it came to that.**
- *The frame failed two reviews.* The first reviewer ran 46 right tiles and 168 ways out in a real Chromium: 164 held, and four got out by one way. A tile could make a link element through `document.implementation.createDocument`, and with `rel=prerender` a whole request left, with what was typed in it. The authors' own test had passed, because the headless shell never prerenders. MADE_TILE_GUARD now covers every way a tile can make a document or an element, and without it no tile runs. The second reviewer's 103 further ways sent nothing. That reviewer found instead that after one tap in a tile, words typed into Lantern's own boxes went to the tile.
- *Right tiles that did not work, and now do:* calculators that use `eval`; `javascript:` links; a form that closes a dialog; `#` links; a form sent by Enter; a web component called blank. A download from a tile is refused, and said. A tile that floods Lantern with messages is taken away after 500.
- *The AI's lines failed two reviews.* A module's or a tile's own text could lead an obeying model to propose a module nobody had asked for, and Chat staged it, even over an active one, which then stops at the next start. The first mend judged by the question's words. The second reviewer still got one staged in five ways, and found 50 of 87 honest wordings of a change refused with a false sentence. So the guess was given up for the card and the tap: in that reviewer's 742 rows nothing is staged without a tap, and all 117 honest changes give a card.
- *The built page did not open once.* `<!--` inside a regular expression broke the bundle. Every test on the inner source passed; the second reviewer and the foreman's own browser run found it.
- *The third review* found that the boxes hold (0 of 20 keys reached any of 11 hostile tiles), and one way past the card, a second block behind a no-break space. Its cut is in.

**Known and left.** Each has its finding in `tests/fixtures/review_1270_*`, `review2_1270_*` and `review3_1270`; the order of work is in `agent/QUEUE.md`.
- The name look-up stays open. That is what the warning is about.
- Reaching one of Lantern's buttons by the keyboard alone does not stop a running tile, and a hostile tile can hold the Tab key. The page's scrollbar and a touch-scroll beside a tile were not tried.
- A tile may use the browser's own voices. Some browsers have voices that speak through a server, and the text would then leave. It could not be tried here: this Chromium has none.
- The staging card is lost when the person leaves Chat and comes back, and the proposal must be asked for again.
- `<link` in a text that a tile shows comes out as `<i-link`. A submit button under a handler that stops the event does nothing. A tile running in one tab is called frozen when the Tile Maker is opened in a second.
- Some plain requests bring no offer of a tile, and some questions about clay tiles bring one. Of two kept tiles with one title the newest is read, and nobody is told. For "Tidy X" the AI is still told to answer in words. Assist never offers a tile: Chat only. "What tiles have I made?" also brings Lantern's own catalog, whose words contradict the list.
- Forge, older and unchanged: Check and Save as staged still print "PASSED -- overlay active; it will re-apply on every boot.", though neither activates anything. Before a text was shown, a proposal in Chat named like an active module still switches that module off at the next start, unsaid.
- A made tile cannot read the library or reference documents, and Lantern's own tiles cannot be tried in the frame.

**What was tested.** Five reviewers who had not written it, in three rounds. The rows of the three who tried the AI's lines and the card are replayed in `npm test` (816, 742 and the third review's), the rows still wrong known by name. The frame's reviews are browser tests, not in `npm test`: `tests/browser/made_tile_frame.py`, `review_frame_1270.py`, `review2_frame_1270.py`, `review3_caret_1270.py`. Thirteen tests are new in `npm test`; the acceptance tests of the first eight orders were written before them, by an agent that built none of it. The whole `npm test` ended ALL CHECKS PASS, 435 of 435 suites, on 2026-12-30, on its third whole run (3 hours 26 minutes on a two-core machine; the first lost two browser records of the voice reviews that did not know the new tile, the second was not seen to end). The frame's four browser tests were run on the built page after it: `made_tile_frame.py` (486 checks; 180 ways out, 180 blocked, 176 of them sent by the control), `review_frame_1270.py`, `review2_frame_1270.py` (126; no request and no packet) and `review3_caret_1270.py` (known wrong: none) each ended with its ALL ... CHECKS PASS line.

**What was not.** **No real model has written a tile yet:** every turn was a scripted model. The fourth round was tried by no further reviewer: two of its cuts were the third reviewer's own, tried on a copy, and the third (any press outside stops a tile) was checked by its worker against that reviewer's rows. Not tried at all: Firefox, Safari, a phone. A browser without Trusted Types was only simulated. The merge to `main` is Adam's.

## 1.24.69 — Read aloud in PDF says first that a page has letters Lantern cannot read; "exact" is said only of a page that is; a recipe card that a grammar read whole shows the small models its own ANSWER line. The Tile Maker was built and held back: it is not in Lantern (2026-12-27)

**What this version is.** The scheduled run of 2026-12-27, nobody watching. Three things were taken. First, the top of the queue: F4 and F6, which the second PDF review of 1.24.68 left, and two cuts to that version's round 3. Second, Adam's focus line of 2026-12-10: the queue's top candidate from GitHub's runs, a card that shows its own ANSWER line. Third, his focus lines of 2026-12-26, the sandbox in which the AI makes and tries a new tile. It was planned and built by five orders and **held back, for one way out of its closed frame; nothing of it is in this version**. Two modules are new (AI_ANSWER_SHOWN, PDF_TOLD) and five changed (PDF_VIEW, PDF_TEXT, TEXT_READER_VIEW, TEXT_READER_CHAT, TEXT_READER_DOCS).

**What a person sees now.**
- *Read aloud in the PDF tile says it first (PDF_TOLD, PDF_VIEW).* Seen: with a device's voice, a page that shows "Give the child 5 mL, no more" was read "Give the child mL, no more" and nothing was told. Traced to `speak()` in PDF_VIEW, which took the page's words and left the count of unread letters behind. Now the voice says "Page k of n has letters Lantern cannot read: the text below may lack a word or a number." and then the page's words, in one utterance, once. **The missing number is still not brought back.** Lantern's own voice reads no PDF page, as before.
- *"Exact" only where it is so (TEXT_READER_VIEW, TEXT_READER_CHAT).* Seen: Text Reader headed such a page "its own words (exact)", and Chat's card said "with their own words, exact". Now neither says it of a page that carries the line, nor of a page the person has corrected, and the card says how many pages have letters Lantern cannot read.
- *Chat is given the right page (TEXT_READER_DOCS).* Seen: three pages with the line, then a page "ring 5550 at the works". Asked "What number should I ring?", Chat was given the three, chosen for the word "number" in Lantern's own line. Now the line's words do not count when passages are chosen.
- *More letters counted (PDF_TEXT).* A private-use letter past U+FFFF, which some programs and icon fonts may use, is now counted as a letter Lantern cannot read.

**What the AI gets (AI_ANSWER_SHOWN).** Seen in GitHub's runs of 1.24.65 to 1.24.67: where the prompt showed a finished `ANSWER: They cost {result}.`, the 0.8B and the 2B wrote `{result}` nearly always; where it showed a recipe card and no such line, never in 492 replies. They typed a number of their own, often not the one Lantern worked out. Now, in the short and library prompts, a card shows its own line under its sum, such as `ANSWER: {result} hours`, to be copied. It does so only when one of Lantern's four closed grammars has read every word of the question and chosen that card: a trip, how many days a store lasts, what some dozens cost, what electricity costs. Every other prompt is as it was, letter for letter; so are those about bleach and oral rehydration. The full prompt never moves. Of the bench's questions 8 move.

**How it came to that.**
- *The ANSWER line failed its first review.* The first build showed the line when a card "fits whole", judged by counting numbers and by lists of words, and moved 68 of 86 formula prompts. A reviewer's 551 questions found 74 false lines ("5 amps" for 5 mA; eggs "a week" for a fortnight; a load's amps given as the fuse; the whole wavelength given for a half-wave dipole) and 29 cards that fitted only in part. The reviewer's own longer word list mended the questions it was made from and hardly any fresh ones (10 wrong, then 9). So the word lists were taken out, and the line is shown only where a grammar has read every word.
- *The second review: it may ship.* Another reviewer: 347 questions written before the code was read, 118 aimed at it, 52,164 questions with a word added, dropped or changed, 2,815 made of the grammars' own words. No false line. One sentence of the prompt could be copied into an answer ("..., {result} left as it is."); it was reworded.
- *The PDF review* tried 131 inputs and 319 of the repository's PDFs, 629 pages, through the tile: every utterance was right. It found four small cuts, two in tonight's work and two in 1.24.68's round 3, and all four are in.

**Built, held back, not in Lantern: the Tile Maker** (`agent/drafts/tile-maker/`). The AI or a person writes a small page; Lantern says what is surely wrong with it, runs it in a closed frame, sends a faulty one back once, and keeps it by name. In a real Chromium the frame held against every request, every try at Lantern's page and storage, forged messages and endless loops. One thing it did not hold: when the computer is online, a made tile that sends itself to a made-up name makes Chrome look that name up before the frame's policy stops the page. No request is sent, but the name can carry what a person typed into the tile. The lead had ruled before the building that a frame that can be left is not shipped. What to do with it is Adam's to say (`agent/QUESTIONS.md`, 0u).

**Known and left.** Each has its finding in `tests/fixtures/review_1269_*` and `review2_1269_answer_shown`; the order of work is in `agent/QUEUE.md`.
- The ANSWER line is narrow: 186 of 199 right questions of the second reviewer's blind set get none, because the grammars read few wordings whole. Nothing is lost by that; nothing is gained either.
- A trip in miles with a speed in km/h is shown two cards. A model that uses the other one, CONVERT, and copies the line says "hours" of kilometres, and nothing asks about it. The reply reader let that pass before too.
- A cost loses its currency: "The cost is 1440." of cents. A card's right sum is still questioned when one of its numbers is 1 (4 of 77; older than this version).
- A "less than or equal" sign, a minus or a degree sign written in the Symbol font's private range is lost and not told. No real Word file was looked at for it.
- A page whose own first words are Lantern's sentence is not called exact: the careful side. A question whose word "number" stands only in the line now finds no passage.
- Find over many pages with unread letters still lists every page's number.

**What was tested.** Three reviewers who had not written it; their inputs are replayed in `npm test` (551, 1,581 and 131 rows), the rows still wrong known by name. Each new part has its own acceptance test, written before it by an agent that did not build it (the ANSWER line's was brought up to the narrower rule by its own worker). Four older tests were brought up to it: three compare prompts with older versions' and now put the plain prompt back first, and the voice review's row 13, which had the fault written down as right, now expects the line to be said. The whole `npm test`: **ALL CHECKS PASS, 422 of 422**, on 2026-12-28 (05:55 to 09:35 UTC, nothing run beside it), the first whole run of this tree. Before it: the foreman's own browser run of the merged page (loads, no console error, the probe moved only in `answer_shown` and `pdf_told`); the probe recorded again (`node tests/foreman_probe.js --keep`: those two keys new, nothing else moved); the three quick gates after the version number. The foreman's output was the reviewed candidate byte for byte.

**What was not.** **No model has run on it:** whether a small model now writes `{result}` under a card is not known, and the runs showed a link, not a cause; the score may move little. The four PDF cuts were tried on a copy by the reviewer who proposed them, and by no second reviewer. Nobody has heard Read aloud say the line on a device: no loudspeaker, no phone, no Firefox or Safari. The Tile Maker was tried by no reviewer and was never put into the page. The merge to `main` is Adam's.

## 1.24.68 — What the seventh voice review left, closed by cuts and by telling: a PDF page with letters Lantern cannot read says so; Lantern's own voice refuses pictures that count and hidden characters; typing ends Talk. Notes, a practice question and the listed sources on every lesson; Saved lessons in Flashcards; chosen lessons as one page to give away (2026-12-26)

**What this version is.** The scheduled run of 2026-12-26, nobody watching. Two requests. First, the items at the top of the queue: T, K, H, G and SENT (and O), which the seventh review of the Voice tile left open in 1.24.67; its lead advised no merge to `main` before T, K and H were closed. Second, Adam's focus line of 2026-12-19/20: the next of 1.25.0's fixes as reviewed orders, lesson study notes with source status (`agent/orders/2026-12-26-study/RULING.md` says what is in, out and asked). For his focus line of 2026-12-10 GitHub's bench runs of 1.24.65 to 1.24.67 were read and nothing was built (`agent/orders/2026-12-26-helps/RUNS.md`). Three modules are new (LESSON_NOTES, LESSON_SAVED, LESSON_PACK) and ten changed (RES_FLOOR, RES_SPEAK, RES_CUES, PDF_TEXT, AI_DOOR_PDF, TEXT_READER_DOCS, VOICE_CHAT, GUIDE_VOICE, CARDS, RESTORE_GROUPS).

**What a person sees now.**
- *PDF pages with letters Lantern cannot read (PDF_TEXT, TEXT_READER_DOCS, AI_DOOR_PDF).* Seen: a PDF that shows "Give the child 5 mL, no more" in a font the file does not name gave "Give the child mL, no more" in Text Reader, in Writer and to the AI, and nothing was told. Traced to PDF_TEXT, which passed over a letter with no name in silence. Now PDF_TEXT counts such letters, and Text Reader puts above that page's words: "Page k of n has letters Lantern cannot read: the text below may lack a word or a number." The line goes with the text into Writer, Copy and Save, and stands on every passage of that page handed to Chat. The AI is told the same when it looks at such a page, and when a find found nothing it is told that the words may be there. **The missing number is not brought back:** the person is told to look at the page. Because the line holds a figure, Lantern's own voice refuses such a text whole, by the rule it already had; that is how T is closed.
- *Lantern's own voice refuses more (RES_FLOOR, RES_SPEAK, RES_CUES).* Seen: "Take" then a half-filled circle, or two pill pictures, was read without them; a hidden character was dropped, mostly with nothing told. Now the whole text is refused, with one fixed sentence said and nothing half-read, when it holds a control character; a keycap mark without its digit; a half or quarter sign (circles, blocks, squares, triangles, stars, moons with a face); a pill, drop, spoon or syringe picture; the same picture twice or more in a row; two black or white circles close together; a medal, the 1234 sign, the 8-ball or a plastic-kind sign. Calendars are left as they were. A subtitle's line is asked about as the file gave it, a hidden character written as `&#5;` included. A device's own voices are handed what they were.
- *Talk stops when you type (VOICE_CHAT).* Seen: words typed while Talk listened stood in the box with the words heard, and Enter sent both. Now a letter typed in Chat's box ends Talk and lets the microphone go: "Talk was stopped: you are typing." With Back and forth ticked, the ear no longer opens by itself over words already in the box, and the page says so.
- *Notes on every lesson (LESSON_NOTES).* A Notes button in the head of all 311 lessons: a note, a practice question and its answer, in the person's own words, saved at each key, kept through a second window and carried by Backup.
- *What sources a lesson lists, said truly (LESSON_NOTES).* 42 lessons list their sources, and they are shown whole. One names its source in its own text. For the other 268 it says: "This lesson has no list of sources that Lantern can show here. That does not mean it is wrong. Look in its own words: some lessons say there what they were taken from." Lantern never says of itself that a lesson was checked.
- *Saved lessons in Flashcards (LESSON_SAVED, CARDS).* The lessons a person wrote about or kept: find one, open it, remove it, or make a deck from the practice questions. When nothing is due, Flashcards says when the next card is; before, it said "Come back tomorrow" of a card due in ten minutes and of one due in five days.
- *Chosen lessons as one page to give away (LESSON_PACK).* One file that opens in any browser without Lantern: the lessons' text unchanged, no script, their listed sources, and none of the person's notes.
- The Voice help page says what is so.

**How it came to that, in three rounds** (`agent/orders/2026-12-26-round2/RULING.md`, `2026-12-26-round3/RULING.md`).
- *Round 1, eight orders.* Four first reviews. The floor and Talk may ship. The PDF not yet: the lead had ruled that a page with an unnamed letter be read from its picture, and that spoiled right pages (one with a logo shown empty; "5 mL (160 mg)" read "5 111L (160 111g)"). The lessons not yet: three that say in their own words where their advice is from were told "No source is listed", and a second window wrote over a note.
- *Round 2, eight orders.* The page's own words are kept and the person is told, in the text itself. The source sentence was made true of every lesson with no list. Three second reviews: the voice and Talk may ship. The PDF not yet: Chromium's PDFs in the font Inter lose a minus, a dash or a 5 uncounted; a page that draws many forms took 10.6 seconds where it took 77 ms; a later passage reached Chat without the line. The lessons not yet: a stale Saved lessons list in another window could delete words it never showed, and a foot sentence was false when the browser refuses storage.
- *Round 3, seven orders,* each a cut its reviewer had tried on a copy.

**What the AI gets.** The sentence about unread letters, in LOOK, in find and on the passages of a document. It has no line for a person's lesson notes: they are private to the person, and a door is owed.

**Known and left.** Each has its finding in `tests/fixtures/review_1268_*` and `review2_1268_*`; the order of work is in `agent/QUEUE.md`.
- The PDF tile's own Read aloud with a device's voice still says such a page without the line. Text Reader still heads it "its own words (exact)". Over many such pages the find reply lists every number.
- An unnamed letter can still go uncounted: a file that names its 5 a space or a tab; a figure named as a mark of no width with no width given; some fonts set inside forms. Chromium's Inter pages get the warning, not the right letters.
- An AI's reply that repeats such a page without the line, and with no figure in it, can be read aloud.
- The voice refuses some texts that carry no amount ("Well done" with two clapping hands; a list where a circle ends one line and a circle bullet begins the next), and says of them that they have figures. Adam's to say (`agent/QUESTIONS.md`, 0t).
- Two coloured circles side by side, some other squares, small dots, and pictures such as a glass or a bottle are read past as before.
- A restore replaces lesson notes or leaves them; it does not join them. A removed note has no Undo. The same field typed in two windows in the same instant loses letters. Typing only spaces says "Saved." On a phone the open panel hides the lesson.
- Figures in Lantern's own voice, Speak the captions in Video, and the licences stand as in 1.24.67 (0s).

**What was tested.** Seven reviewers who had not written it, in two rounds; their inputs are replayed in `npm test`, the rows still wrong known by name. For the voice, 40,000 mixed strings by ten ways in and then 20,000 by six, with no leak, and 4,000 everyday texts, none newly refused by round 2. For Talk, 101 orders by hand and 6,200 at random. For the PDF, the text, lines, notes and boxes of 671 pages in 315 PDFs are as in 1.24.67. The seven replays on the final page, right and known wrong: 792 and 171, 234 and 18, 251 and 0, 749 and 2 for the first reviews; 232 and 79, 207 and 7, 1,350 and 69 for the second. The seventh voice review's own replay: 267 right and 8 known (two calendars, left by the ruling, and six subtitle rows). The three quick gates. The whole `npm test` ended ALL CHECKS PASS, 416 of 416 suites, on 2026-12-27 (09:13 to 13:49 UTC on a two-core machine, nothing run beside it), on its first whole run; twelve suites thought likeliest to need a record made again were run alone before it (the foreman probe, whose kept record gained `voice.seams` and `lesson_notes` and moved nowhere else; the Chat replay, identical; the search and card guards; the restore split; the AI modules; Health; Lantern.zip).

**What was not.** **No reviewer tried round 3:** the seven replays are its check. No model ran on it. Nobody has heard the voice or seen the new panels on a device: no loudspeaker, no live microphone, no phone, no Firefox or Safari. The lead's advice to Adam: T, K and H are closed, by cuts and by telling, but nobody has heard the voice and 0s (figures, licences) is unanswered. The merge to `main` is his.

## 1.24.67 — A Voice tile: Lantern speaks and listens with no internet; Talk and Read aloud in Chat; a reading voice for Writer and Learn to Read where the device has none. Lantern's own voice reads no text that holds a figure (2026-12-24)

**What this version is.** The scheduled run of 2026-12-24, nobody watching, finishing the work of the night before. One request: Adam's focus line of 2026-12-23, the Voice tile built in his Resonance chat ("incorporate the new tile"). It came as 33 modules; it is 51 now, with three of Lantern's own changed (WRITER_SPEAK, RESTORE_GROUPS, PDF_VIEW). It was not published the first night. Three rounds of reviews each found new ways to write a dose that Lantern's own voice read as another dose, and two rounds of mends each added some (`agent/reports/2026-12-23-wip-voice.md`). So this night mended no reading rule: it cut, in five passes under four rulings, with four more rounds of reviews (seven in all). Which way figures are to be spoken is Adam's to say (`agent/QUESTIONS.md`, 0s). Until he does, Lantern's own voice says no figure at all, and whatever he chooses only widens that.

**What a person sees now.**
- *A Voice tile (VOICE_TILE, VOICE_TILE_CAST, VOICE_TILE_EAR, and the engine, RES_*, all new).* Lantern had no voice of its own. Now: type words, pick a voice or invent a person by number, set speed, pitch and feeling, play it, or save it as a WAV for a video or a game. Subtitles (.srt, .vtt) become one voice track, each line at its own time. A script with names becomes a scene, or one numbered sound file a line, each character with a voice of their own. A word said wrong can be corrected. "Try the ear" writes down what is said. The sound is worked out by arithmetic as you wait: no recordings, no server. English only.
- *Chat: Talk (VOICE_CHAT, VOICE_HEARD).* Press Talk, speak, pause. What was heard goes in the box, a button a word, for the person to check. It is never sent by itself, unless the person ticks Back and forth, which is off by default, says that it sends by itself, and stops after 5 turns with no tap.
- *Chat: Read aloud under every reply (VOICE_REPLY).* It says what the page shows of the reply, line by line, in order. It fills in no number and joins no sum to a sentence. What it does not read (Lantern's working, a table, a number that is missing, an earlier reply that was sent back) it tells at its place in a fixed sentence.
- *A reading voice where the device has none (VOICE_STANDIN, VOICE_NOTE).* Read aloud in Writer and the buttons in Learn to Read did not work on a browser with no voice. Lantern's own now answers there, for texts with no figure in them. A device that has voices keeps them, and they are handed the text as before (in Writer a sentence in another script, passed over before, is now handed over too).
- *PDF: not with Lantern's own voice (PDF_VIEW).* A PDF's text can lack what the page shows. So where the device has no voice, or a Lantern voice is chosen under "Read to me with", PDF's Read aloud reads nothing and says: "Lantern's own voice does not read PDF pages: a PDF's text can lack what the page shows. Read it on the screen." A device's own voices read PDF as before.
- *Video: Speak the captions is switched off (VOICE_VIDEO).* It came with the tile and was taken back. Video's import can drop words of a subtitle file, does not keep the file's text, and cannot tell imported captions from typed ones. The button is there and says so. A voice track for a film is made in the Voice tile, from subtitles pasted or opened there, saved as a sound file and put on the film by hand.
- *Writer's Read aloud says what it did not read (WRITER_SPEAK, WRITER_SPEAK_TOLD).* "Finished." stands alone only when every line was handed over and begun. A sentence that failed, broke off or is in other letters than the voice's language is counted, and so are the sentences before the place it began.
- A help page for the Voice, a Search entry, and names in a backup for what the voice keeps.

**What Lantern's own voice does not read, in plain words.** A text with a figure anywhere in it: a digit, a fraction sign, the 1 of a numbered step, a date, the [1] of a source mark. It reads none of that text. It says once, "This text has figures: read it on the screen." The same for a letter it has no sounds for ("This text has letters Lantern's voice cannot say: read it on the screen."). The whole is the whole: the document, the reply, every line of a subtitle file, every line of a cast. Most real documents hold a figure, so on a device with no voice of its own most real documents are not read aloud. To have a number said, write it in words.

**How it came to that, in four rulings** (`agent/orders/2026-12-24-voice-floor/RULING.md`).
- *By the sentence.* A sentence with a figure was held back and the rest read. The fourth reviews: no figure spoken in 20,000 mixed strings, but 49 rows where words of the figure's sentence were spoken, and 41 where what was left misled ("What NOT to do in the first 10 minutes" held back, then "Give water. Pull out the knife." read). In Chat a dose table in a plain fence was told "A program is here".
- *All or nothing.* Where a sentence ends is itself a guess, so no sentence is cut at all. The fifth reviews: no figure spoken in 300,000 mixed strings; 1,089 of 1,102 rows written blind right, the other 13 silent. Read aloud's text: no line unseen, out of order or without its button in 377 replies by hand and 1,550 at random. Not yet at the seams where the whole is put together: a last paragraph in Writer that is only a fraction sign, a number alone on a line in a subtitle file, half-width katakana. And the microphone stayed on when Lantern answered a sent question by rule, without the model.
- *The seams.* The whole of a subtitle track is its raw text, less only the header, the time lines and a cue number above one. Writer hands over every paragraph. What is not surely a sign is a letter and refuses the whole. The microphone is let go at every send. No line of signs is passed over in Read aloud.
- *What another tile makes of a text.* The sixth reviews: the microphone may ship (1,000 orders at random, clean), and so may Read aloud of a dose reply (1,968 replies: nothing unseen said, nothing passed over in silence, one kind of false "A number is missing"). No figure was spoken, and the Voice tile, Writer, Learn to Read and saved sound files half-said no dose. Not yet for two ways in where another tile makes the text first: PDF, and Video's subtitle import. Both were switched off, as above. Small cuts with them: an accent with no letter before it, words above a track's first time, and signs that carry a number (per mille, clock faces, the age mark, die faces, roots) refuse the whole; a list handed over as a text is one whole; "A number is missing" is said of a shown answer only where a "?" stands; the microphone is let go when the page is hidden; and Talk no longer puts the cursor in the box, where an Enter meant for Stop sent words unread. A fifth pass made the help page and the Voice tile's card say what is so.
- *The seventh review, of the last cuts only.* Video 9 of 9 right and the microphone 26 of 26: it may ship. 50,000 mixed strings through each of nine entries let no figure through. But PDF had 5 leaks beside 26 right, the engine 34 beside 181, and one order in Chat sent words not checked. Asked whether a dose can be heard wrongly or half-heard from Lantern's own voice in ordinary use, the reviewer says: yes, it can, by a PDF of a rare kind and with nothing told (T below). This and the other leaks were not mended. They are the first lines under "Known and left".

**The microphone.** On from a press of Talk or Listen (with Back and forth ticked, again after each reply is read) and never left on: let go at Stop, after a pause, after 8 seconds with no word, 20 seconds after the first, after 5 seconds with no sound from the device at all, at every send, when the tile is left, and when the page is hidden. "Listening" is said only from the first sound on; until then the line says that Lantern waits for sound. Never two at once.

**What the AI gets.** No line of its own. A reply gains two buttons a person can press; what is sent to the model is as before for a person who never presses Talk. For a module: `Lantern.voice` (`say`, `clip`, `captions`, `script`, `listen`; `narrate` is there and switched off).

**Known and left.** The first five are the seventh review's (`tests/fixtures/review7_1267_voice_cuts/FINDINGS.md`, each with the cut to make).
- *T: a PDF that shows a figure in a font the file does not name.* Its text lacks the figure. Opened in Text Reader and then in Writer, "Give the child 5 mL, no more" stands as "Give the child mL, no more", on the screen too, and Writer's Read aloud says it so. A word can go the same way ("Do not open the lid" became "do open the lid"). A model that LOOKs at such a page in Chat is given the same text. The fault is in how Lantern reads the PDF (PDF_TEXT) and is older than the voice.
- *K: a control character, or a keycap mark with its digit gone, is left out,* mostly with nothing told. Some programs copy a letter they cannot name as such a character.
- *H: a dose written in pictures* (a half-filled circle, two pill emoji) is left out, and told in all but one case.
- *G: a medal, a calendar and the like* are left out, and told.
- *Typing in the box while Talk listens:* the words heard land there too, and Enter sends both. They stand in the box to be seen.
- Lantern's own voice and figures, as above: Adam's to widen (0s).
- A word in Learn to Read is a whole of its own. In Chat a table is told ("More is shown here: see the screen."), and the voice does not see whether it holds figures.
- In subtitles a number alone on the line above a time line is taken for the cue's number. Numbers that do not go up by one, and settings such as `position:0%` after the times, are taken for figures, and the whole track is refused.
- In a cast script "Do not give:" is taken for a speaker's name (as the tile came). "lOO mg", with letters for noughts, is said "loo".
- Read aloud tells and does not read the words beside a missing number, and a warning that stands only in a reply Lantern sent back.
- The ear hears about one word in five of a stranger's open speech, and 84% of single words from a list of 30 (the figures it came with). It takes "milligrams" for "kilograms" and fifteen for fifty. The help page says to check every number and unit.
- The browser refuses the microphone to a page opened over http from another computer.
- The rules that say figures are still in the page, tested, and reached by no figure.
- Licences: the word table holds pronunciations of the CMU Pronouncing Dictionary, which the help page credits and LICENSE does not; the ear's weights were learned from speech under CC BY 4.0; the engine's TypeScript source is not in the repository. Adam's to settle before any merge to `main`.
- The single file is 9.7 MB where it was 9.1.

**What was tested.** Fourteen reviewers who had not written it, in seven rounds over two nights; their inputs are replayed in `npm test`, the rows still wrong known by name. The three quick gates and a browser run after each of the five passes. After the fourth pass 50 suites, each run alone and passing: every voice suite, in node and in Chromium, and the PDF suites among them. The search record was made again, because the Voice help page is now a lesson: 99 of 100 search scores moved, by at most 1.02%, and one first result changed ("how to sharpen a knife" now has the photo guide just above the bleeding lesson; neither is about knives).
The whole `npm test` ended ALL CHECKS PASS, 400 of 400 suites, on 2026-12-26, on its seventh whole run (about 3 hours 35 minutes on a two-core machine). The six before lost between one and four suites each: four compared the search index with an older version's and now take the Voice's two entries out first; one needed more than its 300 seconds on the larger page; two share suites that start small servers failed once and passed in every run before and after; and one voice replay lost the end of its own output, twice, because it ended before its lines were through the pipe: its ending now waits for them. No file of the page changed between those runs.

**What was not.** The lead published this with nobody to ask, and the seventh reviewer's answer stands: a dose can still be half-heard, by the rare ways above. The lead's reasons: after seven reviews Lantern's own voice speaks no figure, and no part of a text in which it finds one; T is the PDF text's fault and is wrong on the screen as well; K and H are rare, and each has a cut written down. A version branch is not `main`. The lead's advice to Adam is not to merge 1.24.67 to `main` before T, K and H are closed and he has listened to it. That is his to say.

Nobody has heard it: no loudspeaker, no live microphone (a sound file stood in for one), no phone, no Firefox or Safari. A hidden page was tried only as Chromium and jsdom make one. PDF's Read aloud with a device's real voice is held by reading the code and one check in Chromium, not by a suite. No model ran on it; Chat's instructions to the model are not changed by it, Chat only gains buttons.

## 1.24.66 — A restore that joins documents; Code Lab and Turtle Code weighed against the Arduino IDE, VS Code and Scratch for the first time, with a larger Turtle language, Step, My programs, Go to line, a list of a program’s parts and Tidy; a number typed under a recipe card’s own line (2026-12-22)

**What this version is.** The scheduled run of 2026-12-22, nobody watching. Three requests in one version, as seven orders that share no module, then five mends and two more after reviews. First, Adam’s focus line of 2026-12-22 ("automatic saving, join documents"): the restore split (RESTORE_CORE and BACKUP were full) and Join built on it. Second, the standing work: Code Lab and Turtle Code, never weighed (`agent/tiles/codelab.md`; the products from memory, no help page could be opened). Third, his line of 2026-12-10: the one idea written down from GitHub’s runs (`agent/orders/2026-12-21-helps/RUNS.md`, section 6), built, found wrong by a reviewer for most cards, and kept only where a closed grammar reads the question.

**What a person sees now.**
- *Backup: a restore can join (RESTORE_JOIN, RESTORE_GROUPS, BACKUP_WORDS, new; RESTORE_CORE, BACKUP).* Seen on 1.24.65: a group was replaced whole or left out, so work on two devices could not be brought together. Now a group of documents that has work here shows two choices, and Join is the one ticked: everything here is kept as it is, a document only in the backup is added, a document in both that differs is kept twice with the backup’s named "(copy from backup)", and one that is the same is said to be here already. The review says each count before anything changes; the same backup joined again adds nothing; two or three computers that keep joining each other’s backups do not grow copies of copies (found by the first reviewer, mended, tried again by a second over 2,100 runs: no version of a document ever missing). Invoice numbers never change and the next is above all of them. Join is not offered for settings, Ledger, Code Lab files or Planner, nor where the work here is unsaved or cannot be read, and the screen says why. A Join never becomes a Replace; Replace is as on 1.24.65 (200 recorded cases). Four settings groups have words of their own and a null Compose drafts group is named (two rows of 1.24.65’s second review, now right).
- *Turtle Code: a larger language (TURTLE_LANG, new; CODE).* Colours by name, pen width, sums (`FD 50+10`, `RT 360/5`), numbers with names (`MAKE "N 50`, `:N`), words of one’s own (`TO SQUARE :S ... END`). Every program that drew on 1.24.65 draws the same picture (58,469 random programs and 400 pictures compared dot for dot by the worker; 6,000 programs and 296 pictures by the reviewer). A mistake is said with its line and that line is selected. Changed on purpose: letters or a sign straight after a number (`RT 90deg`, `FD 50px`) stop with a message that says what to take out, where 1.24.65 silently read the number.
- *Turtle Code: Speed, Step and Stop (TURTLE_PLAY, new).* A drawing at once, fast, slow or one move at a time, the same picture each way; Step saves the program as Run does (the reviewer found it did not).
- *Turtle Code: My programs and Save picture (TURTLE_KEEP, new).* Programs kept by name on the device, opened (asked first if the box holds unkept work), renamed, deleted; the picture saved as a PNG on white. They are in a backup as "Turtle Code programs kept by name".
- *Code Lab: a row of tools (CODELAB_TOOLS, CODELAB_PARTS, new; CODELAB_APP, CODELAB_PANELS).* Go to line; a list of the program’s parts (functions, classes, blocks) in Arduino, JavaScript, Python and Structured Text, a tap going to the part; letters larger and smaller; and the other half of the bracket at the cursor said in words with its line, or that it is never closed. Where the reader is not sure it says nothing. The first reviewer found parts lost in JavaScript without semicolons, in a sketch holding a web page in a raw string, and in Structured Text strings: mended; a second reviewer against a real parser: false parts in real JavaScript 156 to 11, missed 159 to 14.
- *Code Lab: Tidy (CODELAB_TIDY, CODELAB_TIDY_READ, new).* The indents of a program put right in Arduino, JavaScript and Structured Text. It changes only white space at the starts and ends of lines, never inside a string, a template or a comment, and not Python; where it cannot be sure (an unclosed bracket, an END word it does not know, a `/` it cannot tell from a regular expression) it changes nothing and says which line and why. One Undo puts it back. Two reviews: the first found a right sketch refused over a `/*` in a `#` line, a template’s inside changed in a rare case, and right Structured Text refused; the mend wrote a new reader of JavaScript, which a second reviewer tried on 14,345 real files (none refused, none wrong) and 228 sketches (none refused), finding a no-break space read as a letter and END_ and VAR_ names at an address: mended.

**What the AI gets.**
- *A number typed under a recipe card’s own line (AI_CARD_LINE, new).* Seen in GitHub’s runs of 1.24.62 to 1.24.64: the 2B copies a card’s line rightly, then types a sum of its own under it, and Lantern questioned the reply in words that never got it mended (24 of 24). Now, only for a card whose question a closed grammar reads whole (a trip, how long a store lasts, dozens, a running cost): when the typed number differs from what the model’s own line gives, the reply goes back once with that line and `ANSWER: {result}` to write, no NEED offered; when the number agrees, stands directly under the line and the ANSWER holds no other number, nothing is questioned. For oral rehydration solution it only ever agrees (teaspoons of the substance asked), and never hands a line back. Everything else is word for word as 1.24.65. The first draft read every card by its words and a reviewer’s 8,267 replies had 753 wrong lines handed back or accepted (`=60*45` for two prices to add): those cards are out. The second reviewer found 1,110 wrong replies no longer questioned (an ORS answer with the right sugar and four times the salt): the agreement now looks at the whole answer, and the bleach branch is out. After the mends both replays: 0 wrong lines handed back, 0 wrong replies newly accepted in those findings. What is left helps little: of the 2B’s 24 kept rows it reaches about 6, and no model has been shown to copy the two lines.
- Hooks a module can use: `Lantern.turtleTools`, `Lantern.codeTools` (a button on each row), `Lantern.codeOutline`, `Lantern.codeBracket`, `Lantern.codeTidy`. None has a line for the model yet: both tiles owe their door.

**Known and left** (each a named row in a replay, or in a FINDINGS.md under `tests/fixtures/review_1266_*` and `review2_1266_*`).
- Restore: a document in a backup that holds a program now arrives ticked by Join on a device with work (1.24.65 left it unticked there; on an empty device it was ticked already): the next order. Writer snapshots counted as added for a document not here. An invoice number can return when the last invoices were made and deleted (as 1.24.65). The same id and text with a name differing only by "(copy from backup)" typed by hand counts as here already.
- Turtle: END forgotten before the next TO is not named; `FD :N -5` says the word "-5" is not known; on a phone the button row is four lines and the picture’s foot can fall below the edge; Load example and Clear still drop unkept work unasked (as 1.24.65). CODE and TURTLE_LANG are full.
- Code Lab parts: a comment after the last `#include` hides `setup` from the list; a regular expression after `+` or `else` with a lone bracket, `delay(1’000)`, a template inside a template: a false "never closed". ISR(...), `typedef struct {} X;` and some others are missed, nothing false said.
- Tidy: Structured Text `/* IF */`, nested `(* (* *) *)`, `REGION` lines refused with a sentence that is not true; three `#if` cases and CRLF rows of the first review; style (a `case` at the switch’s edge moves in) is Adam’s to judge.
- The card’s line: 53 rows of a wrong unit in the ANSWER (75 "hours" for minutes) pass as they did where no number was typed; a line handed back for a store, dozens or a cost drops the unit.

**What was tested.** Every acceptance test seen to fail on 1.24.65 first. Nine reviewers’ replays (five first, four second) are in `npm test`; the last two mends (Tidy, the card’s line) were held to both replays, not to a third reviewer. The three quick gates and the foreman’s browser run after each of three rounds (probe changed only in `restoreJoin`, `codelabTools`, `cardLine`, then identical twice). The whole `npm test` on a 2-processor cloud machine: 366 of 366, ALL CHECKS PASS, at the third run (the first found two records to make again, the foreman probe’s and the Chat replay’s; the second was stopped at a timing check of the PDF tools that failed once on the busy machine: `agent/reports/2026-12-22-1.24.66.md`).

**What was not.** No model ran on any of it: GitHub’s bench of this version is the first. Chromium only: no Firefox, Safari, phone in the hand or `file://` page. Nobody has looked at the new screens. No help page of the Arduino IDE, VS Code or Scratch could be opened.

## 1.24.65 — A backup reviewed before it is restored, and restored whole or not at all; a save the browser refused for want of room is known and saved when there is room; Undo for a deleted document; Draw weighed against Visio and draw.io for the first time, with Select, a Diagram mode, My drawings, Print and Save SVG (2026-12-21)

**What this version is.** The scheduled run of 2026-12-21, nobody watching. Two requests in one version, as six orders that share no module. First, Adam's focus line of 2026-12-19/20 ("bring 1.25.0's fixes in as reviewed orders"): the next two after the calculation fixes, restore with rollback and retry (1.25.0's `preserve`) and undo of a deleted document (part of its `office`). None of 1.25.0's code was copied in: a sub-lead showed eight faults on 1.24.64, ruled 12 of its changes in, 14 out and 4 to ask (`agent/orders/2026-12-21-restore/PLAN.md`), and the orders said what must be true. Second, the standing work: Draw, never weighed, against Visio and draw.io (`agent/tiles/draw.md`: 57 features; has 16, partly 9, does not 30, cannot 2; the products from memory, no help page could be opened).

**What a person sees now.**
- *Backup: a restore is reviewed first (RESTORE_CORE, new; BACKUP).* On 1.24.64 a restore replaced everything at one question, said "Backup restored" when the browser had refused part of it (the part was gone at the reload), replaced good work with an empty or damaged group, and ran a backup's program code unsaid. Now choosing a file shows each group in plain words with its counts. A group that would replace something made here is not ticked; one that is empty here, or holds only a tile's own untouched example, is. Program code (Forge) and a server's or model's address are said and not ticked. What is ticked is written whole or not at all: every write is read back, and on a refusal everything is put back as it was. The last words say what came in and what was left, by name. Work waiting unsaved goes in with the restore or nothing changes. Invoices bring the next invoice number with them. The export names a group it cannot read instead of writing `null`.
- *Every tile: a refused save is not forgotten (STORAGE).* A change refused for want of room stayed in memory only, even after room was made; closed, it was lost. Now Lantern knows what is waiting (`Lantern.store.pending()`), saves it by itself when room appears, never over what another tab wrote, and the "Not saved" bar goes when nothing waits. What Lantern saved by itself is the first thing to give way if a person's next save needs the room.
- *Writer, Sheets, Slides, Invoice, Flashcards: Undo delete (DELETE_UNDO, new).* A document deleted from the list is offered back until the list is left: several in turn, never over another copy, with true words when there was no room.
- *Draw: Select (DRAW_MOVES, DRAW_SELECT, new; three additions to DRAW).* One shape or several by a frame: moved, copied, turned, made bigger or smaller, put in front or behind, deleted; each one step of Draw's own Undo, a held arrow key one step. A box with words is not turned, and it says so.
- *Draw: a Diagram mode (DRAW_DIAGRAM, new).* Start / End, Step, Decision, Input / Output and Document boxes that ask for their words and hold them inside the outline (split only between whole characters, in any script), an arrow, a label.
- *Draw: My drawings (DRAW_KEEP, new).* Drawings kept by name with a small picture; opened, renamed, deleted. A drawing that is not kept is never dropped by an Open: it is first kept by itself as "Not kept, <date>", and said.
- *Draw: Print, and Save SVG (DRAW_SVG, new).* The drawing on one page without the grid; a file that stays sharp at any size.
- In DRAW, Restore previous drawing followed by Undo and Redo doubled a shape (on 1.24.64 too): mended.

**Three rounds.** Six orders, then five mends after four first reviews (all four said "mend first": a waiting group took room the person's next save needed; "Backup restored" said over work left in the file, and a dead end at full storage; Turn and Smaller taking a shape out of sight; an unkept drawing lost at a second Open, the serious one), then two narrow mends after three second reviews. Nothing was taken out.

**Known and left in** (each a counted "known" row of a reviewer's replay in `npm test`).
- *Two tabs of Lantern at a full storage:* when one tab has saved a waiting group by itself, a tab opened later can be refused a save 1.24.64 would have kept. It is said (the bar) and saved when there is room; in one tab no save 1.24.64 kept was refused in 6,000 random sittings. Asked of Adam (0q).
- *Restore, only in the new tool* (RESTORE_CORE and BACKUP are at 9,963 and 9,985 of 10,000 characters: a split first, the next job): with two windows and both unsaved, a refused restore's put-back can write this window's waiting copy over the other's while saying nothing changed; the other window's newer copy is not counted in the review; the "would be gone" count leaves out Ledger and Code Lab; four groups show their raw names; a null Compose drafts group is skipped unnamed; one odd document refuses its whole group.
- *Restore, the same on 1.24.64:* a used invoice number can return when the file's number is behind this device's invoices; a null Planner day; a document holding script runs it when opened, unwarned.
- *Draw:* a kept drawing past the paper's edge, opened, can be kept once more as "Not kept" after a reload (clutter, nothing lost); a very large kept drawing opened on a narrower canvas can be "too big" to store; a wide diagram opened on a phone has words outside their boxes (DRAW's own fit, not owned tonight); Bigger and Turn of several shapes are refused where one would leave the paper; a circle dragged far into a corner can leave no ink in sight. Writer's "NOT saved" line is made true from DELETE_UNDO by its wording; Code Lab's has no hook.

**Ruled out of 1.25.0 for these two, and why** (14; PLAN.md): above all its new words for the "Not saved" bar (what failed the two storage-full suites on its page), its guide sections (a guide word moves the lesson search: 196 rows of `review_energy_1261.js`), and its one library view with WRITER, SHEET and SLIDES edited (`store.onDelete` does it with none touched). Asked, left as today: joining documents instead of replacing a group; Forge code coming in switched off; "Leave this page?"; the delete question's "This cannot be undone."

**Not for his line of 2026-12-10 tonight, but read:** GitHub's runs of 1.24.62 to 1.24.64 (`agent/orders/2026-12-21-helps/RUNS.md`): no model's score moved with p under 0.05; the cards are copied by the 2B and the 4B and seldom by the 0.8B; one idea is written there and waits for an order (a card's own filled line in the reply is not unseated by a bare typed line under it).

**Tested.** Eight acceptance tests written before the code and seen to fail on 1.24.64 (storage 22 rows, delete-undo 44, restore 43, the three together in Chromium 15, Select 60, Diagram 57, My drawings 31, SVG 21). Seven reviewers' replays kept in `tests/` with their inputs: first reviews of STORAGE and DELETE_UNDO (63 rows), the restore (44, with 14 backups, 12 of them real exports of 1.24.44 to 1.24.65), Select (220), the three other Draw tools (484); second reviews of STORAGE (10,118 rows, 1.24.64's STORAGE run beside it), the restore (320) and Draw (77). The three quick gates, the foreman's browser run after each round (no console error; the probe moved only in `restore_undo` and `draw_tools`), and the whole `npm test`: 350 of 350, ALL CHECKS PASS, at the first run (the tree as committed but for this sentence and the report's first lines).

**Not tested.** No model has run on it; nothing here is a tool of the AI's yet (each owes its door). Chromium only: no Firefox, Safari, phone in the hand, printer, or `file://` page. The last two mends had their replays, not a third reviewer. Nobody has looked at the new screens.

## 1.24.64 — The calculation fixes of 1.25.0, as reviewed orders: whole numbers and large amounts shown as their decimal, FLOOR, CEILING, ROUND, ROUNDUP, COMBIN and IFERROR mended, the invoice's cents, the relativity card at everyday speeds, the sunrise clock, the map scale, the quorum, the test-result card and the resistor list; the mend of + and - built twice and taken out (2026-12-20)

**What this version is.** The scheduled run of 2026-12-20, nobody watching. Adam's focus line of 2026-12-19/20: "bring 1.25.0's fixes in as reviewed orders on 1.24.62, the calculation fixes first" (the base was 1.24.63). 1.25.0 is the page another AI built on 1.24.61; nothing of its code was copied in. A sub-lead read its 17 calculation modules against 1.24.61's and found 46 changes that alter a computed result: 20 ruled in, 19 out, 7 Adam's to answer (`agent/orders/2026-12-20-calc/PLAN.md`, every ruling with its reason and a value worked apart from Lantern). The 20 were cut into seven orders, each with its test written first and seen to fail on 1.24.63, then tried by reviewers who had not seen them written. Ten modules changed (CORE, FORMULA, SHEET_FN_CORE, PHYSICS_REL, SKY, EARTH, INVOICE, COMMUNITY, MIND, ENGINEERING); none is new.

**What a person sees now.**
- *Numbers everywhere (CORE's fmtNum, which 258 modules use).* 1000000001 showed as "1000000000.9999999" and 426922.34 as "426922.3400000001", in a Ledger balance as anywhere. Traced to `Math.round(v * 1e10) / 1e10`, which cannot hold the digits of a large number. Now a whole number below 1e15 is shown as its digits, and a fraction from 100,000 to 1e14 to 15 significant digits. Every other number is shown by 1.24.63's own code, to the character.
- *Sheets and Chat (FORMULA, SHEET_FN_CORE).* `FLOOR(1000000000.75,1)` gave 1000000001 (a snap of 1e-9 on the quotient): now the quotient is taken at 15 significant digits. `ROUND(1E307,2)` and `ROUNDUP(1E300,10)` overflowed: now the number itself. `COMBIN(2000,1999)` overflowed: now 2000 (the smaller of k and n-k, dividing first only where the product would overflow). IFERROR did not catch SQRT(-1) or 10^400: now it does. In a sheet `=SUM(IFERROR(A1:A3,0))` with an error in one cell gave 0: IF and IFERROR now answer cell by cell over a range (8).
- *Invoice.* A line was quantity times price in binary and the total a sum of unrounded lines: 1 x 1.005 showed 1, and a total could differ from its lines by a cent. Now a line is worked on the digits as typed, rounded once to the cent, half away from zero; the TOTAL is the sum of the lines shown, the same in the list, the editor and the printout; the printout shows the unit price as entered and every line the TOTAL counts (a credit with no description was left off the paper but counted: wrong on 1.24.63 too).
- *Physics, the relativity card.* Kinetic energy of 1 kg at 1 m/s was 0 J and of a 1,200 kg car at 25 m/s 383,162 J (gamma minus 1 cancelling): now 0.5 J and 375,000 J, with the speed and the mass solved from it agreeing; a huge energy gives c, a negative one no answer.
- *Astronomy and Geography.* A sunrise of "04:60" (minutes rounded after the hour was cut): rounded once now. A 1:50 map's 50 cm was "1 m": distances in cm, m or km to 4 digits. Opposite points near a pole showed a dash: about 20,015 km. A latitude beyond 90 is refused in a sentence.
- *The meeting card.* A third of 3 members was 2 and two thirds of 3 was 3 (0.3334 and 0.6667 multiplied and rounded up): worked in whole numbers now. More present than members is said. "Half" is as it was (question 0p).
- *The test-result card.* With no positive results at all it said "0% chance": now it says nobody tests positive and gives no percentage.
- *The resistor card.* "4.7k" was read as 4.7 ohms: an entry that is not a plain number above 0 is now named and no figure given.

**Built, reviewed and taken out: sums and differences.** `=1000000000001-1000000000000` gives 0 on 1.24.63 (a result under 1e-12 of its terms is cleared as float dust) and still does. Two tries at a surer rule were each found worse by a reviewer: the first (clear only when the two terms agree at 15 digits) let the dust of a chain show (`=8.95-8.21-0.74` gave -1.55e-15; about 3% of "total minus a minus b"); the second (the whole chain's error carried exactly) showed -1.44e-15 at the end of 808 of 3,000 running-balance columns, because a difference that arrives from brackets or another cell no longer knows the size of the terms that made it. No rule that sees only the values is sure (design rule 7), so FORMULA's + and - are 1.24.63's again, held identical on 12,037 chains by `tests/calc_same_as_1263_1264.js`. The mend wants another plan (the queue).

**fmtNum took four tries.** `Number(v.toFixed(10))` (Sonnet) brought dust back on cent sums above 524,288; 15 digits then 10 places (Opus) rounded a half at the 11th place down (338 sales of 19.99 showed 6756.6199999999 in the Ledger); rounding the number's own digits made that right and 13 of 62,000 other running sums wrong. Each spoiled some number 1.24.63 showed rightly. The fourth is the lead's plan: change only the two cases where 1.24.63's arithmetic cannot hold the digits, and prove the rest identical (645,026 numbers: none differs from 1.24.63 outside the two cases, none from the reviewed second try inside them; in 802,000 running money sums the true cents 278,545 times against 99,213, and none that was right now wrong). Known cost: a fraction between 100,000 and 1e14 typed with 16 or 17 digits is cut to 15. Below 100,000 the old dust stays where it was (0.1 added many times).

**Known and left in.** An invoice amount from 1e13 (ten trillion) up, and a unit price of more than about ten digits, go through fmtNum and can show fewer digits than typed: 267 checks of the second reviewer's, 72 of them right on 1.24.63 (`tests/review2_money_1264.js` counts them as known). INVOICE is at 9,952 of 10,000 characters: the mend (money written from its own digits) starts with a split.

**Ruled out of 1.25.0's calculation changes, and why.** Compensated SUM, AVERAGE and SUMPRODUCT (`SUM(1E16,1,-1E16)` giving 1): Excel's names mean what they mean in Excel, and Excel adds in order (from memory: no Microsoft page could be opened). MATH_REGRESSION (it pins those values). MOD and QUOTIENT of decimals, the half quorum, very small chances, CONVERT of "12x" and the Timer's last second are Adam's (questions 0p). The rest are in PLAN.md.

**Tested.** Seven acceptance tests (267 rows, 115 of them faults seen to fail on 1.24.63 first); six reviewers' replays kept in `tests/` with their inputs (first reviews: FORMULA 569 inputs, fmtNum 144,000 numbers and SHEET_FN_CORE 1,100, INVOICE 462 invoices and PHYSICS_REL 410, the five cards 26,330; second reviews: FORMULA 55,904, fmtNum 308,498, INVOICE 620), with what is owed (as 1.24.63: 3,704 rows of + and - and of fractions below 100,000) and known counted and printed, never hidden; the guard above; the foreman's browser run after each of three rounds (no console error; the probe moved only in `calc_fixes`); the three quick gates; the chat replay of 1,021 conversations identical; the whole `npm test`: 335 of 335 suites, ALL CHECKS PASS (the second whole run; the first failed only the foreman probe's kept record, which did not yet hold the new key).

**Not tested.** No model has run on it: GitHub's bench of this version is the first. No Excel: every claim about Excel is from memory, and no ruling in rests on one. The cards were driven in node and headless Chromium; nobody has looked at them. The final fmtNum had its proof and the replays, not a reviewer of its own.

## 1.24.63 — A card for what some dozens of one thing cost, read word by word; Writer's contents list in on its third try, by a new plan; Slides weighed against PowerPoint and Google Slides for the first time, with a slide sorter and, in Present, the speaker's notes, a black and white screen, a pointer and a progress bar (2026-12-19)

**What this version is.** The scheduled run of 2026-12-19, nobody watching. Three requests in one wave of six orders, then a mend round of two: Adam's first open focus line (2026-12-10, "making lantern easier for the AI to get the correct answers"); the queue's next Writer work (one of the three tools taken out of 1.24.62, by a new plan); and the second job of the standing work (Slides, never weighed). All six orders are in. The page is 1.24.62 with seven new modules and no other byte changed but the version: AI_DOZENS, WRITER_CONTENTS_READ, WRITER_CONTENTS, SLIDES_SORTER, SLIDES_PRESENT_NOTES, SLIDES_PRESENT_SCREEN, SLIDES_PRESENT_PROGRESS.

**The card: what was seen.** GitHub's six runs of 1.24.62 were read first, as the queue asked (`agent/orders/2026-12-19-helps/PLAN.md`; the rows in its `rows/` and in `tests/fixtures/bench_run_1.24.62_card_rows.json`). The days-a-store-lasts card's line was copied in four of six runs and `water-days` passed in three of six (two of six on 1.24.61): the 4B with the full prompt (119 to 120 of 134, an EPYC 7763 both times: copied, and passed for the first time on GitHub), the 4B with the library prompt (122 and 122: copied, passed both times), the 2B with the library prompt (96 to 97, a Xeon 8573C both times: copied, passed after failing four versions). The 2B with the short prompt copied the right line and then typed `=100/200` and `=0.5` itself, and lost the row by that habit, not by the card. The 0.8B never copied a card (66 and 66; 53 to 50 on different processors, p 0.58). `power-bill` is unchanged at three of six. The 4B copied the line although the full prompt prints "-> the days it lasts" after it, so that arrow is not what stops copying, and AI_PROMPT was left alone. So one more card the same way: `egg-dozens`, which the 0.8B answers `= 36` (the total-cost card's line, filled with 12 and 3) on every run of 1.24.58 to 1.24.62.

**The card: what changed.** AI_DOZENS (new, 6,407 characters): `Lantern.aiDozens.parse(question)` reads a question of exactly two sentences, the price of one thing and the ask for some dozens of that thing, as a closed grammar (31 things, 27 currency words, two price forms, 15 ask forms), every word read and nothing left over; where it reads, the card dozen-cost is shown alone with this question's numbers (`={price}*{dozens}*12`), on total-cost's own shelf, out of the search index, and total-cost is not offered for that question (as AI_ENERGY_COST does). Everywhere else nothing changes. The first reviewer (580 inputs, 436 made before reading the module) found one family of wrong lines, four cases: a price for a bare bottle answered a question about bottles of milk. Mended by one line (a bare thing priced and the same thing "of" something asked gets no card, but for a loaf of bread). A second reviewer (446 inputs of their own) found no wrong line: 200 of 228 fair questions built from the grammar read and right, the 28 misses all a space before the question mark; none of 215 look-alikes given a card. The card is narrow on purpose: of the first reviewer's 189 fair wordings written before reading, 6 get it ("$", numbers in words, "a dozen", "1,000" are safe misses).

**Writer's contents list: what was seen, and the new plan.** The module of 1.24.62 was taken out after two reviews (8 of 216 cases wrong, one putting a crafted attribute from an imported document into the page). The new plan (`agent/orders/2026-12-19-contents/PLAN.md`, rulings R1 to R6 and on) removes the kinds of fault instead of patching each: the list is built with createElement, textContent and setAttribute only, and neither module may hold a string with a `<` in it (the acceptance test reads the source for that); ids are strings, never numbers, a made id is `lp-h-` and the smallest number not in use, and a heading keeps its own id when it is safe and nobody else has it; THE contents list is the one carrying the class `lp-toc`, whatever is typed in it, and a person's own list of links is never taken over; a list the person typed their own words into is not overwritten: the press changes nothing and names the line.

**Writer's contents list: what changed.** WRITER_CONTENTS_READ (new, 8,214 characters: the readers, on `Lantern.writerContentsRead`) and WRITER_CONTENTS (new, 9,760: the Contents button on `Lantern.writerTools`, the press, the status line). The third reviewer (243 cases, 209 before reading) found nothing from a document becoming markup or script in any case, and 23 wrong in two families: Undo after an imported list was taken back left the class on the person's list (18); and the browser kept pieces of odd lists at an update (5: an empty last line made by Enter, an empty list, a line holding only a sub-list or only spaces). Mended: after every press the page is read back against what was built; where the browser did otherwise the step is undone, the lines are put in by DOM calls and the status line says "Undo cannot take it out here"; if that fails too the page is put back as it was and the line says nothing was changed. Replacing the list element itself, the reviewer's suggestion, was tried and does not work in Chromium (the next block is joined into the list). After a list is taken back from Import, the browser's own undo and redo are watched so that Undo takes the class and the made ids off again. All 23 hold; the three earlier replays pass. A fourth reviewer (24 cases, on the mend) found 21 of 23 must-hold cases holding and two wrong with one cause, **known and left in**: after a list is taken back from Import with its lines unchanged, an Undo of LATER typing also takes the list's class and the headings' made ids off, with nothing said (no word, link, picture or formatting is lost; the list stops jumping until Contents is pressed again). Also known: after a press the caret stands at the end of the list's last line, so a person typing on types into the contents (the next press refuses and names the line). The restore-from-a-copy branch was reached by no reviewer's input. By hand only: the list owes the Writer door.

**Slides: weighed, and four tools.** `agent/tiles/slides.md` (new): 65 features of PowerPoint and Google Slides a person in Lantern's audience would use; Lantern has 18, partly 13, does not 30, cannot in a page 4. The products' column is from memory: no help page could be opened with nobody to approve the sites. Chosen: four that could each be one new small module on hooks Slides already has (`slideDeckTools`, `slidePresentHooks`), no existing module edited; what the three Present tools share (keys, the bar, button order, ids, z-order) was fixed beforehand in `agent/orders/2026-12-19-slides/PRESENT_SPEC.md`, and the three, written apart, passed together at the first try. SLIDES_SORTER: every slide in a grid; move earlier and later, duplicate, delete with Slides' own confirm, each stored at once, with the sorter's own Undo while it is open (Slides has none for slides). SLIDES_PRESENT_NOTES: the notes as a strip in Present (S, or the Notes button), as text, off at each show's start. SLIDES_PRESENT_SCREEN: a black or white screen (B, W, and the full stop and comma a clicker sends) and a red pointer dot (L). SLIDES_PRESENT_PROGRESS: a thin progress bar (G), the choice kept on the device. None reads or mends a model's line or a document's text, so none had a reviewer; each is held by its acceptance test in Chromium with real keys, clicks and touches (38, 32, 39 and 26 checks, written before the workers started and seen to fail first). No guide section was added (a guide section moves the search: 1.24.62). The keys are the ones presenters expect, from memory. Each is by hand only and owes the Slides door.

**Tested.** Each acceptance test seen to fail on 1.24.62 first. `tests/dozen_grammar.js` (26 checks: the grammar, the older review fixtures replayed, every route, search score and bench prompt as 1.24.62 but the rows meant, the replies of GitHub's twelve runs), the two dozens reviews replayed, `writer_contents.py` (57) and the first three contents reviews replayed (all in `npm test`); eight older guards that held egg-dozens to total-cost mended as last night's were for water-days (`agent/orders/2026-12-19-helps/guard_mends.diff`), each marked. The chat replay: 1,012 of 1,021 conversations identical to 1.24.62's record, the 9 others the egg-dozens and loaf-dozens-b ones the plan named; recorded again as `old_1.24.63.json`. The foreman's probe: only `dozen_card` and `slides_tools` (new) and `writer_tools` moved. The whole `npm test`: 318 of 318, ALL CHECKS PASS, on the third run (the first failed one suite on a timing line of 1.24.61's own replay, `tests/review2_energy_1261.js`, which took as long on 1.24.62's page on the same machine and now measures against the machine it runs on; the second was cut off by the machine at 106, none failed; `agent/reports/2026-12-19-1.24.63.md`).

**Not tested.** No model has run on any of it: GitHub's bench of this version is the first to show whether the small models copy the dozen card's line. The Writer and Slides tools: Chromium only; no Firefox, no Safari, no phone in the hand, no projector, no clicker; nobody has looked at them. `tests/browser/review4_contents_1263.py` is not in `npm test`: it fails on the two known cases above.

## 1.24.62 — A card for how many days a store lasts, read word by word; Writer weighed against Word, Docs and LibreOffice for the first time, with pictures, paragraph tools and a symbol picker in; table tools, a contents list and find's two boxes built, reviewed twice and taken out (2026-12-18)

**What this version is.** The scheduled run of 2026-12-18, nobody watching. Two requests in one wave of seven orders: Adam's first open focus line (2026-12-10, "making lantern easier for the AI to get the correct answers"), and the first job of the standing work (2026-12-07, "writer should be weighed against word and google docs functionality"). Four orders are in; three were taken out after their second review. The page is 1.24.61 with four new modules and no other byte changed but the version.

**The card: what was seen.** GitHub's six runs of 1.24.61 were read first, as the queue asked. `power-bill` had failed all 18 runs of 1.24.58 to 1.24.60; on 1.24.61 it passed on three of six (the 2B with both prompts, the 4B with the library prompt): exactly the three whose reply copied the electricity-bill card's line. The 0.8B twice and the 4B with the full prompt did not copy it and failed. No newly failing row traces to the card (only that one question's prompt changed; each pair of runs was on a different processor: 4B full 126 to 119, p 0.04 by `compare_runs.py`, every lost row a make, door, chat or puzzle question). `fridge-bill-b` is in set B, which GitHub does not run. So the card's way works where the model copies. Of the four helps still out, `water-days` had the strongest rows: it fails on every 0.8B run of 1.24.58 to 1.24.61, on the 2B (library) with the same reply `=2000/40*5` on four versions, on the 4B (full) on 1.24.61 and on Adam's 4B. The rows are kept (`agent/orders/2026-12-18-helps/rows/`, `tests/fixtures/bench_run_1.24.61_card_rows.json`).

**What changed** (AI_SUPPLY_DAYS, new, about 1,450 tokens; no other module). A question of how many days a store lasts gets the card `supply-days` with the line `={stored}/({people}*{each})` only when the whole question reads as a closed grammar: three sentence forms, a group word, a member word, a verb, a unit, a stuff and a container each from a short list; every number one of the card's three blanks; the store's unit the amount's; nothing left over. Feed, fodder and hay are left out on purpose (another card's words). No shelf of its own, out of the search index; anything else gets 1.24.61's cards exactly.

**Tried by a reviewer who did not see it written** (729 questions, 711 written before reading the module): of 273 fair ones 52 were given the card, all 52 right; of 411 look-alikes and 44 unrelated, none. One fault: a tank of 1 followed by 400 zeros litres was given the card with Infinity; mended (a number of more than 15 digits, or a result that is not finite, gets no card), and held to the reviewer's replay. 221 fair wordings are safe misses ("a family of four", a store named first, commas in numbers): the card is narrow, as the electricity card is.

**Writer weighed** (`agent/tiles/writer.md`, 91 features: 34 has, 17 partly, 39 does not, 1 cannot). No product help page could be opened in the session, so every claim about the products is marked "from memory, not read". Six candidates were ordered, each a new small module on Writer's own hooks.

**In, by hand only (each owes the Writer door):**
- **A picture from the device** (WRITER_PICTURE): kept inside the document; a phone photo is brought down to 1024 pixels on its long side; four widths; a description asked for. Word files keep it; Save .pdf leaves it out, and the tooltip says so.
- **Paragraph tools** (WRITER_PARA): justify, line spacing 1, 1.5, 2 and Default, subscript, superscript. Word files keep justify and sub- and superscript, not spacing; Undo does not take a spacing back (the Default button says so).
- **A symbol picker** (WRITER_SYMBOLS): 121 characters people cannot type (science and maths, arrows, money, marks, accented letters with Capitals); each tooltip says truthfully whether Lantern's own PDF prints it, writes it as letters, or shows "?".

**Built, reviewed twice, taken out** (kept in `agent/orders/2026-12-18-writer/taken-out/` with both reviews' cases and replays; a new try must pass all of them before a third hand sees it):
- **Table rows and columns** (WRITER_TABLE_TOOLS). First review, 298 cases, 13 wrong (a row put inside a merged cell; the table landing inside a following list). Mended. Second review, 947 cases, 87 wrong: a rowspan running past its own thead or tbody shifts every later cell (74 cases, 11 losing content); paragraphs after the table merged when white space stands between them; Delete table taking the divider after it.
- **A contents list** (WRITER_CONTENTS). First review, 110 cases, 16 wrong. Mended. Second, 216 cases, 8 wrong: after Import an id taken from an old list's link is not checked (a crafted link put an attribute into the new list); two headings given one id; a heading's own id with a letter beyond a to z dropped; a second list after a letter typed into the first.
- **Find's Match case and Whole word** (WRITER_FIND, which is 1.24.61's again byte for byte). First review, 299 cases, 37 wrong. Mended (0 wrong on that replay; Replace all on 200,000 half-bold characters from 27 s to 0.2 s). Second, 382 cases, 46 wrong: a link whose words lie inside a match deleted; the white space between list items and table rows counted and replaced; a typed space not finding collapsed white space; scripts missing from the whole-word list; letters above U+FFFF not folded. Two faults the reviews found are in 1.24.61's find too and stay: a match across two paragraphs, and Undo after a replace.

**No guide sections.** The six modules first each added a section to the guide. That moved the search's word rarity: the scores of 353 of 354 test questions, the order of 35, and one first place (a pond-filling recipe fell under a health lesson). Ruled out for this version: the tools say what they do in their tooltips and status lines; the search is 1.24.61's to the ninth decimal. A guide section needs a way to stay out of the rarity count first (the queue).

**Tests.** New in `npm test`: `tests/supply_days_grammar.js` (22 checks; it runs the kept `supply_days_card.js` and both reviews of 1.24.60 again), `tests/review_supply_1262.js`, `tests/browser/writer_picture.py` (29), `writer_paragraph_tools.py` (23), `writer_symbols.py` (20); the probe keys `supply_card` and `writer_tools`. Four older guards that held water-days to its old cards were mended as last night's were for power-bill (`cards_boot.js`, `prompt_order.js`, `energy_bill_card.js`, `review2_cards_1260.js`; `agent/orders/2026-12-18-helps/guard_mends.diff`). The chat replay differs from 1.24.61's in exactly the 7 water-days conversations and is recorded again (`old_1.24.62.json`). The whole `npm test` on a 2-processor, 7 GB cloud machine, on the tree as committed but for this sentence and the report’s: **307 of 307, ALL CHECKS PASS** at the first whole run (about three hours).

**Not tested.** No model has run on the card: GitHub's bench of this version is the first to show whether the small models copy it; read `water-days` there. The three Writer tools were tried in Chromium only, by their own checks and not by a reviewer (none has a rule that reads or mends); how the toolbar, now 41 buttons, and the three panels look, on a phone above all, is Adam's to judge. The products' help pages were not read.

## 1.24.61 — The front door for a shared computer (built, tried by three reviewers, started by nothing yet); the electricity-bill card, read word by word; a mend of the times-one check built and taken out (2026-12-17)

**What this version is.** The scheduled run of 2026-12-17, nobody watching. Two of Adam's open focus lines again: of one strong computer serving the others, his "yes" of 2026-12-15 to a front-door program with a real queue (the queue's NEXT); and "Can we modify the Lantern AI interaction to score higher by making lantern easier for the AI to get the correct answers?" (2026-12-10), tried this time as the reviews of 1.24.60 said to: one piece an idea, each to its own reviewer before anything else is built on it. Three orders. Two are in; one was taken out after its first review.

**The front door: what was seen.** In 1.24.58 to 1.24.60 a computer started with `share` lets llama-server itself listen on the Wi-Fi. Its waiting line is first come, first served across everybody: one phone that asks ten things holds nine others up, there are no limits a teacher or a ward can set, and whatever llama-server answers with a key is what the room can reach. Adam said yes to a small program in front of it.

**What changed** (`tools/starter/share.go`, new, 979 lines of Go with the standard library only; `share_test.go`; 12 lines of `main.go`). With `--share` the starter listens on the network and keeps the engine on this computer only, behind it:
- a fresh join code each start (the same 8 characters, `Authorization: Bearer` or `X-Api-Key`, and `#join=` in the opened address as 1.24.60, so the page carries over unchanged), printed once, compared in constant time, never sent on to the engine;
- a queue: each device's questions in their order, devices served in turn, `--share-slots` (1 to 8) answered at once, one question waiting a device beyond the one being answered (`--share-waiting`), and a plain sentence with 429 for more; a question whose phone goes away leaves the line; `--share-max-tokens` caps an answer's length and fails closed (a body it cannot read as one JSON object is refused, not passed on); a person at the sharing computer can pause new questions;
- `/metrics` in llama-server's own form from the front door's own queue, so the page's waiting line works as it is, and `/lantern-hub/queue` (answering, waiting, ahead, yours, paused) for "3 ahead of you", which the page does not read yet;
- guards: only this computer's own names and addresses as Host (no other name can be pointed at it by a web page), setup from this computer only, a web page of another origin given nothing and its posts refused, files and `GET /health` with no code and every other path of the engine with it; 32 connections an address, idle connections closed after 30 s, a question's body given 30 s between pieces and 5 minutes in all;
- the computer kept awake and the idle stop off while it shares.
Without `--share` the starter is as it was (`tests/starter_e2e.py`, `tests/one_starter.js`, and part N of the new test). **No script, launcher or page starts `--share`:** Adam's rule is that it is tried on his Mac first.

**How it was tried.** The acceptance test was written before the code by an agent that did not write the code (`tests/starter_share.py`, 229 checks, 197 failing on 1.24.60; its 17 rulings on what the plan left open are in `agent/orders/2026-12-17-door/rulings.md`). Then three reviewers, none of whom saw the writing. The queue (50 checks, hammer tests under the race detector, 3,000 random arrangements of "ahead"): the order, the limits and every way of leaving held; 3 faults (connections held open for ever by anyone; a body never finished keeping a device's place; a byte order mark passing the token cap). The guards (647 cases): no path, Host, Origin or request form reached the engine without the code; 1 fault (a 1xx answer from the engine let its own CORS headers through). Mended. A third reviewer on the mends (138 checks, and llama-server's own JSON parser compiled beside Go's): the connection count exact through 2,000 drops; 6 faults (the cap missed `max_completion_tokens`, which llama-server reads first; the cap failed open on bodies Go refuses and llama-server reads; a stalled body with no deadline on other paths; an empty 200 for bad chunking; `Vary: Origin` lost after a 1xx; a clean close hidden). Mended to that reviewer's replay and three rulings (R18 to R20). **The last mend has not been tried by another hand.** The lead mended three checks, each marked in its file: `/index.html` answers Go's own 301 as it does without `--share`; two checks wanted an unreadable body passed on, which R18 now refuses. And two older guards that held the bench questions to what they were shown before, mended to let the two electricity-bill questions, and only those, have the new card: `tests/cards_boot.js` (the guard of `cards_orbit.js` and `cards_travel.js`, against 1.24.53) and `tests/prompt_order.js` (against 1.24.56's prompts).

**What the front door does not do, said by the reviewers.** Nothing slows a guesser of the code: about 55,000 tries a second on the same computer, so on average some 70 days for all 30^8 codes, 1% in a day and a half (the plan asked for no limit; a limit on wrong codes a device is owed before a classroom). The Wi-Fi is not encrypted by it: somebody listening reads the code. Phones behind one address count as one device. `/infill`, `/v1/messages` and `/v1/responses` are not queued, as planned. A compressed body is refused when a cap is set.

**The electricity-bill card: what was seen.** `power-bill` fails on all six of GitHub's runs of 1.24.58 and 1.24.59 and on Adam's 4B; `fridge-bill-b` beside it. The card built for it in 1.24.60 matched a sentence's shape and was wrong for 253 of a reviewer's 667 questions.

**What changed.** AI_ENERGY_COST (new, 7,156 characters) reads the whole question against a closed grammar: one or two appliances from a list of 32 names with their watts, hours a day, "electricity costs N <currency> per kWh", and what it costs over N days, every word accounted for. Only then is the card `energy-cost` (or `energy-cost-two`) offered, alone, with this question's numbers; anything else gets the cards of 1.24.60 exactly. A number that could carry a thousands mark (1.200), a leading zero, hours over 24, a currency asked that is not the price's: no card. LIBRARY_CATALOG: one line, so that a card may name its own shelf (2.1). The card is kept out of the search index (`index: false`, which SUITE_INDEX already honoured), so no lesson's score moves: measured to the ninth decimal.

**How it was tried.** Before any reviewer: the three reviews of 1.24.60 replayed (935, 1,575 and 667 inputs: 0 wrong) inside the new acceptance test `tests/energy_bill_card.js`, written beforehand by the sub-lead (8 of 16 failing on 1.24.60, and 8 on the module taken out last night). First review, 911 inputs with the reviewer's own sums: 7 wrong of 235 cards shown, one kind ("a 1.200 W heater" read as 1.2); mended; 0 of 227. Second review, by another hand, 799 inputs over every name, currency and asking form of the grammar as the code has it: 208 cards shown, every line the reviewer's own answer; 300 other questions as 1.24.60. Its verdict: surer than the model. What both say it costs: most ordinary wordings get no card (34 of 35 and 58 of 60: "each day", "Electricity is", "$0.15"), so this helps the bench's wording and its near kin and is a safe miss elsewhere; in the form "each run N hours" the card has six blanks for five numbers; a price in cents gives an answer in cents; and a microwave's or a pump's stated watts may be its output.

**The times-one mend, and why it is not in.** AI_CHECKS questions any line that multiplies by 1, even a 1 the question gives ("1 hour a day"). AI_TIMES_ONE_GIVEN kept the check quiet where the question gives a 1 as a quantity; it passed its test (32). The reviewer: 173 of 187 made-up 1s went quiet (any "1 km", "$1" or "per 1 kWh" anywhere in the question let any line multiply by 1), and 65 of 108 right replies were still questioned. Counting 1s cannot tell which 1 a line means. Taken out after one review (rule 7); the module, its test and the 342 inputs are kept (`agent/orders/2026-12-17-helps/taken-out/`, `tests/times_one_given.js`, `tests/review_times_one_1261.js`, not in `npm test`).

**Tests.** New in `npm test`: `tests/energy_bill_card.js`, `tests/review_energy_1261.js`, `tests/review2_energy_1261.js`, `tests/starter_share.py`, `tests/review_share_queue_1261.py`, `tests/review_share_guards_1261.py`, `tests/review3_share_1261.py`. The chat replay recorded again (`old_1.24.61.json`): 11 conversations differ from 1.24.57's record, the nine power-bill and two fridge-bill-b ones named beforehand in the plan. The foreman's probe has a new key, `energy_card`. `npm test`: whole runs on a 2-processor, 7 GB cloud machine. The first to finish ended 299 of 302: the three were the two older guards above and `prompt_order.js`, holding the two electricity-bill questions to their old card; mended in the tests, as said. (Before it, one run was started on a clone without the older history and stopped: the station replays read old commits. After it, one was cut off when the session restarted, and one was stopped at `tests/review2_pdf_1240.py`, a timing check of a PDF suite no order touched, 546 ms against a bar of 521, which passed in the runs before and after: the second such slip in two nights, with `review_grid_1269.py` on 1.24.60.) The last, on the tree as committed but for this paragraph and the report's: **302 of 302, ALL CHECKS PASS**.

**Not tested.** No model ran on any of it: whether a small model copies the card's line rightly is for GitHub's bench of this version and Adam's runs. The front door has met no real llama-server with a model, no phone, no Wi-Fi, no Mac and no Windows (it was built for Linux here and vetted, not run, for the other two).

## 1.24.60 — A join code for a shared computer; five things for the small models built, reviewed and taken out (2026-12-16)

**What this version is.** The scheduled run of 2026-12-16, nobody watching. Two of Adam’s open focus lines at once: "Can we modify the Lantern AI interaction to score higher by making lantern easier for the AI to get the correct answers?" (2026-12-10) and, of one strong computer serving the others, his answer of 2026-12-15: "a join code". The second is in. The first built five things, and every one was taken out again after review: what follows says why, because the reviews are what the night bought.

**The join code: what was seen.** In 1.24.58 a computer started with `share` serves Lantern’s AI to every device on the Wi-Fi, and to anybody else on it. Adam chose a join code. The queue asked first for a fact: what llama-server leaves open when it is given a key. A sub-lead read it at the kit’s own tag (b11435: `tools/server/server-http.cpp` lines 240 to 305 and 331 to 381; `common/arg.cpp` lines 3512 to 3528) and then ran the kit’s own engine with a key and no model: `/`, `/index.html` and `/health` answer without the key; every other path, the page’s other files included, answers 401; the key may come as `Authorization: Bearer` or `X-Api-Key`. So the page itself loads on a phone with no code, and everything it then asks needs one. That made the code possible without the front-door program (which stays the next job).

**What changed.**
- **The start scripts** (`kit/start-lantern.sh`, `kit/start-lantern.bat`; the word `share` only): each start makes a fresh code of 8 characters from `ABCDEFGHJKMNPQRSTVWXYZ23456789` (no 0, O, 1, I, L or U; 39 bits), hands it to the server in a file only its owner can read (`--api-key-file`, never on the command line), prints "Join code for phones and tablets: ABCD-EFGH", and opens the page with `#join=<code>` last in its address. If no code can be made the `.sh` stops with a plain sentence before anything starts; the `.bat` falls back to not sharing and says so. The `.sh` removes the key file on exit and on HUP, INT and TERM, under dash as under bash. Without the word `share` both scripts are byte for byte 1.24.59’s.
- **JOIN_CODE** (new): takes the code from `#join=` and takes the fragment out of the address at once (a fragment is never sent to a server, so it is in no request, Referer or log); keeps it in the browser’s own storage, outside Lantern’s Backup; and adds it to the page’s own requests to its own server, and to nothing else. With no code kept the page’s requests are those of 1.24.59, header for header. `Lantern.join`.
- **JOIN_PROMPT** (new): a phone with no code, or a refused one, gets a bar that asks for it, says plainly when a code is wrong, and goes when it is right. Never on a page opened as a file, on the built-in engine, or on a server with no key.
- **SHARE_CARD**: on the sharing computer the AI app’s section shows the address, the code, and a QR code that carries both; only when this page was opened with the code and its own server takes it. It never sends the code to the address it shows.
- **The offline worker** (`site/lantern-sw.js`): no cache key holds a fragment or a request’s headers, so the code is never written into the browser’s cache; what is fetched with a key is kept only if it is one of the worker’s own shell files.

**What the join code keeps out, and what it does not.** It keeps out a passer-by on the Wi-Fi, a computer posing as the shared address, and a crafted link. It does not keep out somebody listening on the Wi-Fi: the code and every question cross it unencrypted (the card says so). On the sharing computer itself another user account can read the code on the browser’s command line (the address is handed to the browser there); the design needs that. On Windows the key file stays in `%TEMP%` after the server ends, and the phone addresses are printed before a code is known to exist: both need lines the older replays hold fixed and a Windows computer to try, and are owed.

**How it was tried.** Two reviewers in real Chromium, neither of whom saw the writing: 300 cases, 7 wrong (a `<base>` element could send the code to another origin; four odd ways of calling `fetch` behaved otherwise than the browser; an uncaught failed request no longer said so; the worker cached the code), mended; then 351 cases by another, 6 wrong of one cause (headers that can be read only once were used up), mended. One reviewer of the start scripts: 2,700 share starts for the code itself (every one 8 characters of the alphabet, no bias by chi-square, no repeat), 78 odd set-ups, 58 stops by signal, 500 starts without `share` against 1.24.59 (0 differences); 16 findings, mended but for the three said above. No share start ran without a key. All of it is replayed in `npm test`.

**The five things for the small models, and why none is in.** Read first: GitHub’s runs of 1.24.58 and 1.24.59 (the 0.8B 63 and 63 of 134, the 2B 88 and 88, the 4B 125 and 125 on the same processors, each failed row with the same first reply on both versions). Five rows of a kind were chosen, each failing on two versions or two models: an electricity bill, a price for some dozens, how many days a store lasts (three recipe cards); a transistor’s base resistor sent back with the relay’s name as the part to write; a sheet’s total that names rows where only columns can be named. All five were built to tests written beforehand, passed them, and went to reviewers.
- **The dozen line and the supply-days card:** first review 64 and 31 wrong of 935 questions; mended; second review 108 and 87 wrong of 1,575 ("6 hundred" read as 6; "150 cents each ... how many dollars"; "200 litres each"). Taken out.
- **The base-resistor message** ("Lantern adds Q1’s base resistor itself -- leave it out"): first review 80 wrong of 333 blocks (a pull-down, an emitter resistor, a MOSFET’s gate resistor told to be left out); cut to its surest form; second review 141 wrong of 564 (a MOSFET named by its part number; a role written inside the label’s quotes; two resistors on one transistor). Taken out.
- **The sheet’s handed line** ("write D5 as =SUM(D2:D4)"): first review 57 wrong of 545 sheets (lines Lantern itself then refused); mended so that every line is tried before it is handed; second review 15 wrong of 722 (a range that takes in a subtotal row counts it twice) and 42 more where the handed line, once written, let another cell through with a wrong number. Taken out.
- **The energy cards:** first review 36 wrong; second 5 (an adverb before "runs"); third, by a new hand, 253 wrong of 667 ("a 60 W equivalent led", "a 60 W two lamp", 30 hours a day, "15 units per kWh"). Three rounds: the plan was wrong, not the worker. Taken out.
Each is CLAUDE.md’s rule 7: a card or a line handed to a small model is copied as it stands, and a wrong one is Lantern’s doing. What the reviews say together: a card offered by matching a sentence’s shape lets through everything the shape’s free words can be, and a list of words to refuse never ends; the next try should read the question’s numbers with their units as Lantern already does for its checks and offer a card only when every number is accounted for. The modules are kept in `agent/orders/2026-12-16-rows-join/taken-out/`, their tests and the seven reviews’ inputs (5,341 of them) in `tests/` (not in `npm test` while the modules are out): a new try must pass them before a reviewer sees it. Two things found on the way and owed: a new card adds words to the search index and moved one lesson passage under its bar (seen with the energy cards in); LIBRARY_CATALOG has no way for a new card to say its shelf.

**Tests.** New in `npm test`: `tests/join_page.py`, `tests/join_kit.py`, `tests/sw_join_cache.py`, and the three replays `tests/review_joinpage_1260.py`, `tests/review2_joinpage_1260.py`, `tests/review_joinkit_1260.py`. Mended by the lead’s check-writers, each said in the test: `tests/share_kit.py`, `tests/review_share_kit_1258.py`, `tests/review2_share_kit_1258.py` and `tests/one_starter_kit_review.py` (they forbade `--api-key-file` and compared the opened address whole; `--api-key` as a word of its own stays forbidden, and the key file is allowed only with `share`). The foreman’s probe has a new key, `join`. `npm test`: three whole runs. The first ended 294 of 295: an older replay (`tests/review2_share_1258.py`, "one render asks exactly three things") caught the share card asking its own server once more a render on a server with no key; that went back to its order, and the card now uses its first answer. The second was stopped at its one failure, in a suite nothing here touches (`tests/review_grid_1269.py`, two cases of a drag and a long press in Chromium; it passed in the first run, alone straight after, and in the third). The third, on the tree as committed but for this paragraph: **295 of 295, ALL CHECKS PASS**.

**Not tested.** No model ran on any of it. Nothing has met a real llama-server with a model loaded, a phone, a Mac, Windows (the `.bat` was read, never run; whether Windows keeps `#join=` when it hands the address to the default browser is not known), Safari or Firefox. The second mend of the start scripts and the last mend of JOIN_CODE were held to the reviewers’ replays, not tried by a third hand.

## 1.24.59 — Lantern reads the library’s files itself: the offline encyclopedia with no Kiwix server, on any device, found by title and read whole (2026-12-15)

**What this version is.** The scheduled run of 2026-12-15, nobody watching, on Adam’s focus lines of 2026-12-09 and 2026-12-14 ("build our own kiwix server into lantern"; "If we have it built into the browser it should run no matter what device we utilize (tablet, mac, pc, etc.)") and his answers of 2026-12-15 ("titles only for search is fine as long as the AI and/or user can read further what it chooses"; "code under the 0BSD licence may be ported"). The plan: `agent/orders/2026-12-15-reader/PLAN.md`; what the lead fixed over it and every round’s findings: `spec.md`, `round2.md`, `round3.md` beside it. Twenty-two orders in three foreman jobs, nine reviews. Twenty new modules and one added line each in LIBRARY_ENGINE and LIBRARY_PREFETCH. With no library file chosen, every request Lantern sends is what 1.24.58 sent (compared address for address, twice, by two hands).

**Seen.** The library needed kiwix-serve: a program for each kind of computer, none for a tablet or a phone, and not reachable from every browser. The files it serves (ZIM) can be read by a page in ranges.

**The decoders (ZSTD_BITS, ZSTD_HUF, ZSTD_SEQ, ZSTD_FRAME; LZMA_RC, LZMA_DEC, XZ_STREAM).**
- *zstd* is Lantern’s own, written from the format (RFC 8878), no decoder’s source opened. The content checksum (XXH64) is not checked.
- *xz* is **ported from XZ Embedded** (`linux/lib/xz/xz_dec_lzma2.c`, `xz_dec_stream.c`, `xz_lzma2.h`, github.com/tukaani-project/xz-embedded at commit 52f2742ffcc8e19ad8fed94c03b8b16337b28bd0), **0BSD**: the worker read `// SPDX-License-Identifier: 0BSD` at the top of each file and the 0BSD text in that project’s COPYING before porting; each module’s header names its files. CRC32 is checked everywhere it stands; CRC64 and SHA-256 data checks are skipped. BCJ and delta filters are refused.
- *Tested:* 55 kept zstd frames and 54 kept xz streams made by Node’s zlib and Python’s lzma, 120 more made at each run, 600 corruptions; then a reviewer’s own: about 5,000 zstd and 2,140 xz round trips (2 GB of output), none wrong, and 77,000 corruptions. *Found by the reviewer and mended:* a zstd block larger than the block maximum was accepted (one corrupt frame of 45,000 returned wrong bytes); a declared size or a caller’s hint was trusted when allocating (now never more than 256 MiB ahead); xz accepted a match farther back than the dictionary the block names. 2 MiB of text: about 15 ms (zstd) and 57 ms (xz) in Node.

**The files (ZIM_SOURCE, ZIM_CLUSTER, ZIM_DIRENT, ZIM_ARCHIVE).** A file is read in ranges through a cache of 64 KiB blocks (at most 32 MiB); split files (`.zimaa`, `.zimab`, ...) are joined. Major versions 5 and 6, old and new namespaces, both title lists, redirects, metadata, extended clusters; no pointer list is ever read whole (opening a 50,000-entry file reads 13 KB). The format’s facts were read in libzim’s source (GPL: facts only, no code) and proved against python-libzim, which read every entry of the fixture files the same. *Found by the reviewer and mended:* on broken or hostile files, an entry or a MIME list with no end, a cluster of 60 GiB, a blob number past the cluster’s own count (wrong bytes), an error thrown where a rejection was due: each is now a plain refusal with bounded reads (87 hostile files).

**Found by title (ZIM_TITLES_WALK, ZIM_TITLES_MORE, ZIM_TITLES).** The exact title in any casing, titles that begin with a term, and titles that begin with a question’s words, comparing UTF-8 bytes, with never more than 200 lookups a call. *Found by the first reviewer and mended:* a title sharing a long prefix with many others ("List of members of ...": 160 of 160 missed), a title beside its lower-case redirect, capitals such as U+0130. *The second reviewer:* 40,000 exact lookups in 509,000 titles shaped like Wikipedia’s and 6,000 in 1.7 million: none missed, none wrong; then two faults in the word search and in a suggest of more than 60, mended; a word’s own title and its "word (" titles are now read before the 60 that begin with it; lower-bound answers are remembered per file (about a third fewer reads a lookup). *Left, and said in the replay:* three word sets of 1,080 rank below the rule applied in full, because three large families cannot all be read inside 200 lookups.

**The answerer (LIBRARY_LOCAL_SAY, LIBRARY_LOCAL; one line in LIBRARY_ENGINE_raw and one in LIBRARY_PREFETCH’s `ahead`).** The four kinds of address the engine asks (catalog, suggest, search, article) are answered under `lantern-library:/` in kiwix-serve’s own shapes, so nothing above changes. Kiwix is used first while it answers (it has full text); the files stand in when it does not, and Kiwix is asked again every 5 seconds for 3 minutes and when the page gets focus. *A reviewer’s 200 questions over six books of its own:* where the question names its article the files put the right one first in 144 of 150 (the Kiwix stand-in 143) and never a wrong one first; **where it does not name it, 5 of 50 (Kiwix 35): that is what "titles only" costs.** *Found and mended:* a control character in one book’s title hid every book; books opened before Kiwix had finished failing were never used; a file named with `?` or `%41` was listed and never read. The plan’s section 1 was wrong that PREFETCH sends through the engine’s `raw`: it calls `fetch` itself, hence its one line.

**For a person (LIBRARY_LOCAL_FILES, LIBRARY_LOCAL_PANEL, LIBRARY_LOCAL_DOC, LIBRARY_LOCAL_CLEAN, LIBRARY_LOCAL_VIEW).** The AI app has a section "Offline library on this device": "Open library files..." in every browser; "Add the library folder..." where the browser can keep one (desktop Chrome and Edge), remembered and opened again without asking only when already granted. A source link, or a result of the library’s search, opens the article whole inside Lantern: its sections to jump to, its links to other articles followed in the same view, Back, Escape. An article is untrusted: it is rebuilt from an allow-list of tags as inert nodes (no script, no attribute copied as written, links without an address, pictures not shown but their alt text kept), under a line of Lantern’s own that names the file. *A reviewer’s 861 payloads in real Chromium, served and as a file:* nothing ran, asked the network, navigated or touched the page outside the view; one fault in Lantern’s own link handler (a malformed library link was not stopped), mended; 885 payloads are replayed by `npm test`.

**Built and taken out: the AI’s own line for reading on (`ARTICLE: <title> / <section>`).** Three reviews each found it opening an article or a section the model had not meant (24 of 417 replies, then 15 of 1,146 after a mend, then 3 of 812 after it was cut down to "as written or nothing"), and its memory changed how a later line was read. By this project’s own rule a reader that guesses must be surer than the model: it is not in. The three modules as they stood are kept in `agent/orders/2026-12-15-reader/taken-out/`, the four test files and all 2,375 reviewers’ replies in `tests/`: a new try must pass them before a reviewer sees it. So in this version **a person reads on; the AI reads the passages of the articles its search finds, as before, and cannot yet ask for a named section or a linked article.**

**Tested.** `npm test` (the whole of it; the count is in the report). Seventeen new suites in it, six of them reviewers’ replays; the page in Chromium, served and as a file, with two ZIM files chosen by hand. **Not tested:** a real Wikipedia file (the fixtures are 2 KB to 100 KB; download.kiwix.org cannot be reached from a session); a tablet, a phone, a Mac, Safari, Firefox; how fast a 90 GB file reads from a stick; whether an iPad hands a page such a file in place. No model ran on any of it: nothing here changes what a model is sent unless a library file is open and Kiwix does not answer, and then only the passages’ source.

## 1.24.58 — One strong computer serves Lantern’s AI to the others on its network: the share mode sized and kept awake, the address as a QR code, and a waiting line (2026-12-14)

**What this version is.** The scheduled run of 2026-12-14, nobody watching, on the plan Adam asked for that day (`agent/FOCUS.md`, his line of 2026-12-14; `agent/orders/2026-12-14-remote/PLAN.md`). Four orders in the page and one in the kit; five reviews. His file `Lantern-Remote.html` is not in it and nothing of it was used (it installs SSH and VNC with no password; `agent/orders/2026-12-14-remote/s1-remote.md`). Nothing new listens on a network: `share` opened the server to the network before, and only `share` does now. The specification with every round: `agent/orders/2026-12-14-remote/spec.md`.

**The start scripts’ share mode (`kit/start-lantern.sh`, `kit/start-lantern.bat`).**
- *Seen* (sub-lead s1, reading): `share` made llama-server listen on the network and serve the page, with nothing sized for several askers (one pool of 8,192 tokens for all), nothing kept awake, and no way for the page to know its own address.
- *Changed*, only with the word `share`: `--metrics --no-slots -np N -c 8192×N` in place of `-c 8192` (N is 2; 4 for a 35B-A3B file with 36,000 MB or more: that figure is a judgement, not measured; `LANTERN_SHARE_SLOTS` 1 to 8 overrides). Each flag was read in llama.cpp’s `tools/server/README.md` at the kit’s tag b11435, and that `-c` is divided among the slots when `-np` is given in `src/llama-context.cpp` at that tag. A Mac is kept awake by `caffeinate -i -w <the server>`, Linux by `systemd-inhibit`, and the script says so only when that is still running a second later; the `.bat` says it does not keep Windows awake. A Mac’s `.local` name is printed. The address opened gains `&share=http://<address>:<port>/`: in the `.sh` the first printed address that is a private IPv4 one, and only with a port of 1 to 65535; in the `.bat` the first `ipconfig` lists (which the page may refuse: the `.bat` says the AI tile “may show” it). Never `--tools`, `--agent`, `--props`, `--ui-mcp-proxy`, `--api-key`.
- *Without `share`*: argv, every printed line, the address opened and what is left running are byte for byte 1.24.57’s (the author’s 14 starts, the first reviewer’s 80, the second’s 30). The `.bat`’s fixed places for windows of older versions (bytes 9259, 10496 and the server line’s end at 14126) hold.

**The page.**
- SHARE_ADDRESS (new, order a1): `Lantern.share.address()`, the `share=` value, only on the sharing computer’s own page, only a private IPv4 address or a `.local` name.
- QR_ENCODE (new, q1): `Lantern.qr.matrix(text)`, Lantern’s own encoder (byte mode, level M, versions 1 to 10), written from the standard. It follows the reference encoder segno in two places where the worker read the standard otherwise (one zero codeword after the terminator; the masks scored before the format bits are written): both read by every decoder tried.
- AI_QUEUE_VIEW (new, r1): on a shared page, while a call to the server has waited 1.5 s, the server’s `/metrics` is asked every 2 s and its two counts are said in a line at the top (`#lantern-ai-queue`); a call the network dropped is said plainly. The call itself is untouched. Found by the worker: with plain polls Chromium re-sent a dropped question on the polls’ sockets and the call never failed; `/metrics` is fetched with `credentials: "omit"`, and the first reviewer measured the same number of sends with the module as without.
- SHARE_CARD (new, c1): the AI tile’s section “Share this computer’s AI”.

**What the reviews found** (five reviewers, none of whom saw the writing or another’s cases; their harnesses are kept and replayed).
- Page side, review 1 (518 QR texts, 393 addresses, 52 renders): the QR encoder, nothing; a `.local` name of four labels refused (mended); **any web page could open `http://127.0.0.1:8080/?share=<a private address>` and have Lantern show that address as this computer’s** (mended: the section shows an address only after this computer’s own `/metrics` answers and the address answers with this server’s model); two sentences untrue (reworded).
- The waiting line, review 1 (160 checks, 8 failed): it covered Chat’s typing box on a phone (moved to the top); “does not answer” said after the host had answered; a count of 2.5 said as 3; a redirect followed; “yours among them” untrue when the host lost the question. All mended.
- The scripts, review 1 (2,099 checks, 6 failed): a VPN’s address handed to the page, which refuses it, while the terminal said a code is shown (mended in the `.sh`); the `.bat` said Windows cannot be kept awake (reworded: it does not).
- Page side, review 2 (80 checks, 4 failed): “does not answer” after a 500 (mended); the line five lines tall on a phone (now three). **Left, and said:** a computer on the same Wi-Fi that copies this server’s model name and gets the person to open a crafted link would be shown as the address; the section now says “Check that it is the address Lantern’s start window printed”. A join code or the front door ends it (`agent/QUESTIONS.md`, 0i).
- The scripts, review 2 (5,769 checks, 18 failed): `PORT=0` handed over; `*` in an address list expanded; the `.bat`’s claim of a code. Mended. The third round’s mends were not tried by a third reviewer.

**Tested:** `tests/share_qr.js`, `tests/share_page.py`, `tests/share_kit.py` and the five replays (`tests/review_share_1258.js`, `review_share_queue_1258.py`, `review2_share_1258.py`, `review_share_kit_1258.py`, `review2_share_kit_1258.py`); the foreman’s probe (key `share`); the whole `npm test`.
**Not tested, and only Adam’s machines can:** a real llama-server’s `/metrics` and what it sends while a model loads; memory and speed with two or four askers; whether the Mac stays awake, its firewall prompt and its `.local` name; the `.bat` (read as text: no Windows here); a phone’s camera on the code; Safari and Firefox; a phone that locks while it waits.

## 1.24.57 — The full prompt keeps one fixed start; the library asks ahead; a music question that names its bars is shown an example that long (2026-12-13)

**What this version is.** The scheduled run of 2026-12-13, nobody watching. One order for each of Adam’s open focus lines that can be worked with no laptop (`agent/FOCUS.md`): the model lab’s file (its L2), his line of 2026-12-09 on the library’s speed, and his line of 2026-12-10 on the rows the smaller models fail. Three sub-leads traced first (`agent/orders/2026-12-13-prompt-library-music/s1` to `s3`); three orders, no module shared; all three landed, one of them cut down after two reviews. No model has answered this version: every figure below is from a replay or a stand-in.

**The full prompt’s fixed start (the lab’s L2).**
- *Seen* (the lab, Adam’s runs of the 9B): a row’s time follows how much of its prompt differs from the row before. In 12 of 75 consecutive formula questions of each set the full prompt first differed at character 1,369 (1,582 with the library), before the 5,499 characters of FUNCTIONS, which were then read again.
- *Traced to* (sub-lead s1, all 152 formula questions of sets A and B, and the prompts kept in 8 runs: 137 of 137 byte for byte): one thing only varies before the end of FUNCTIONS, the NEED example ("Q: How long will it take to fill my water tank?") that `A.buildPrompt` shows in EXAMPLES when the question has fewer than two numbers (49 of 76 a set).
- *Changed* (order p1, ASSIST_CORE, one block moved): that pair now stands right after FUNCTIONS, one blank line before it. No line’s text changed. Every full prompt shares its first 6,869 characters (7,135 with the library); the 54 questions with two numbers or more have 1.24.56’s prompt byte for byte; the short prompt is untouched. The arrow after a card’s line ("-> amps") was left: no reply of the 4B, the 9B or the 35B copied it in 1,852 kept rows.
- *The risk, said plainly:* the example now stands nearer the question (directly above it for the 57 questions that have no recipe card), and a small model copies what is near. No full-prompt model copied this NEED in 639 kept rows, but none has seen it there. Read the 4B’s run on GitHub (full prompt) and Adam’s 9B against 1.24.56 for a NEED where a sum was right, before this order is kept. By the lab’s measure its whole worth is about 4 percent of a run’s time.
- *Tested:* `tests/prompt_order.js` (the same lines as 1.24.56 for all 304 prompts; one fixed start; the pair’s place; the short prompt). `tests/library_timing.js`: its three recorded messages had the pair moved the same way, not recorded again.

**The library asks ahead (Adam, 2026-12-09: "to save speed as some of the test questions seem to be delayed accessing through the server").**
- *Seen* (sub-lead s2, his cold runs of 12-10 and 12-11): a library question waits 1.9 to 2.5 s of its 7 to 10 s on the Kiwix server when the stick is cold (two thirds of it title suggestions at 107 to 166 ms each), 0.1 to 0.2 s when warm. A lookup sends about 23 requests one after another; 6 percent repeat an address of the same lookup.
- *Changed* (order l1: LIBRARY_PREFETCH, new, 9,698 characters; one hook of 275 characters in LIBRARY_ENGINE’s `get()`). Within a lookup an address that has answered is not asked again; at most 4 requests are out at once; the next addresses the engine will ask (at most 3) are sent ahead once the lookup’s first answer is in, and only while the last answer took under 400 ms, so a slow stick is asked one at a time as before. A request sent ahead has no time limit until the engine asks for it; a failure is never reused; what was sent ahead and not asked for is aborted when the lookup ends. The engine’s loops, the order it handles answers and its clock are untouched; with the module’s lines removed the page asks exactly as 1.24.56. The catalog and anything asked outside a lookup go straight through.
- *With a stand-in Kiwix that answers 60 ms late:* 40 lookups in 18.9 s against 57.7 s, 871 requests against 927, the same passages byte for byte. That is a stand-in: on a stick that reads one thing at a time nothing is saved. Lantern’s own reader of the library’s files is still not built; s2 says what it would add (the library in the app’s browser pane, and without kiwix-serve), and that it would not make a stick read faster.
- *Reviews:* two (927 and 1,231 lookups of their own, base against candidate). The first found 27 lookups changed on a one-at-a-time server of 0.5 to 3 s a request (requests sent ahead ran out of their time limit) and one where a failure was reused (the lead’s specification was wrong there). Mended; its harness then 0 of 927. The second found the catalog reused inside a lookup (12 of 32; mended, then 0) and 14 lookups that differ only where a single answer takes about the engine’s whole limit of 6 or 10 s (a request sent ahead that beats a limit 1.24.56 missed; an ask that waits behind requests sent ahead on a one-worker server). Those 14 are left, and said. The last mend (the catalog) was not tried by a third reviewer: it only sends more addresses straight through.
- *The clock means something a little else:* a lookup’s suggestMs, searchMs and pageMs are now the wait after the engine asked, and its counts are what the engine asked, not what reached the server. A cold run is to be compared with a cold run.
- *Tested:* `tests/library_prefetch.js`; `tests/library_timing.js` with eight checks rewritten by the worker for what the engine asks against what reaches the server. Both reviewers’ harnesses and cases are kept in `tests/fixtures/review_1257_library/`; they take most of an hour each and are not in `npm test`. *Not tested:* a real Kiwix server, a real stick, a browser’s own limit of six connections.

**A music question that names its bars (the 4B’s rows make-music-original, make-music-waltz and make-music-minor-b).**
- *Seen:* the 4B fails these with the same first and second reply on five versions and three processors, and on the built-in engine: 8 bars of chords over 4 of melody. *Traced to* (sub-lead s3, 425 kept replies of every model): Lantern stretches nothing; the model copies the guide’s 4-bar example, rhythm and all (`a b c d | e - f g | h i j k | l - - r`; 52 replies of the 4B, the 35B and the 2B), and the sentence "asks for 8 bars (the example has 4)" stood after the example.
- *Changed* (order m1: AI_MUSIC_BARS, new, 3,816 characters, wraps the music action’s `promptFor`). Where AI_MUSIC’s own sentence states 8, 12 or 16 bars, the example is that long (its own four bars repeated, so no new tune, and a copy is still known as the guide’s) and above it stands "The question asks for N bars: write N bars between | in the chords line and N in the melody line, as the example below does, and end the tune on a note of its last chord." Every other prompt is 1.24.56’s byte for byte.
- *Built and taken out:* what goes back for a short melody ("the question asks for 8 bars ... write bars 5 to 8 of the melody too", in place of the line that offers "or end the chords at bar 4"), and its hint. Review 1: 12 of 373 false ("8 bars of chords and a 4-bar melody"; chords named that another line said to change). Review 2, after a guard: 41 of 271 ("an 8-bar chord progression, no melody", "an 8-bar chorus", "a compressor that holds 8 bar"). No guard told a tune’s length from these, so Lantern is not surer than the model: out. All 644 cases are kept.
- *Tested:* `tests/music_bars.js` (the prompts; 425 kept replies said, hinted and built as 1.24.56); `tests/review_12457.js` (the 644). `tests/music.js`: one check brought to the new sentence. *Not tested:* on any model; whether the 4B now writes 8 bars of melody is the next run’s to show. Not reached: make-music-march-b ("march" is not a word `asks()` knows, so no guide is shown) and make-music-brass-b (the hint’s "arrange orchestra" copied).

**Run.** `npm test`: two whole runs on a 2-processor, 7 GB cloud machine (about two and a half hours each). The first ended 250 of 264: fourteen older suites hold a prompt, a prompt’s length or a list of keys against an earlier page (the eight reviews of 1.24.36 and the transistor review: the three 8-bar music prompts; `tests/review_12456.js`: 84 requests with the NEED pair moved; `tests/bench_1245_small.js`: two music prompts now 4,036 characters, their ceiling raised from 4,000 to 4,050; the foreman’s probe: its two new keys; Chat’s replay of 1,021 kept conversations: 80 leaves, all the two prompt changes, the new `Lantern.libraryFetch` and a mark AI_MUSIC_BARS leaves on the music action). A Sonnet agent proved each difference by program to be those and nothing else (undoing the two prompt changes gives the older text byte for byte), and each suite’s kept list or record was brought along with its reason (`old_1.24.57.json`). The second run: **ALL CHECKS PASS, 264 suites**, of the tree as published but for this paragraph and the report’s first lines.

## 1.24.56 — Two messages Lantern sends back to a model: a number not in the question is asked about, not refused; a dissolve’s refusal no longer ends on “fade in” (2026-12-12)

**What this version is.** The scheduled run of 2026-12-12, nobody watching. Adam’s focus line of that day, to the model lab’s question whether to add L7 and the wording-B change: "yes" (`agent/FOCUS.md`; `agent/LAB.md`, L6 (d) and L7 (a)). Both parts are about what Lantern says back to a model, and both rest on the same rows: what a message offers last is what a small model writes. Two orders (`agent/orders/2026-12-12-messages.json`, the specification and every round’s decision in `agent/orders/2026-12-12-messages/spec.md`); two workers and five reviewers on Opus; the lead wrote the plan, the checks and these notes.

**A number that is not in the question (the lab’s L6 (d)).**
- *Seen* (the lab’s wording test, Adam’s laptop, the 9B and the 4B on 1.24.55, 448 requests): "Lantern questioned that: the formula uses N, which is not in the question; if the person did not give it, ask with NEED" kept 2 of 48 right replies; the model answers with a NEED for the number it had just used. The lab’s wording B kept 16 of 48, and all 57 made-up numbers still came back as a NEED (better by the rule fixed beforehand on the 4B; not shown on the 9B).
- *Changed* (order q1: AI_QUESTION_SAY, new, 739 tokens; one place each in ASSIST_CORE and ASSIST_CHAT). When every doubt of a reply is AI_CHECKS’s reason for a number not in the question (either of its two forms: "the formula uses N" and "FN is given N for NAME"), the message is: "Lantern asks: the formula uses N, which is not in the question. How do we know it is right? Work it out with Lantern's functions if you can." then the NEED line as before, then "Otherwise reply again with = lines and the ANSWER line only." (without "corrected": as Adam’s line and the lab’s file give it; the reply may be right as it stands). Any other doubt, alone or beside the number, and any reply with the library’s passages in front of the model, is sent what 1.24.55 sent, to the character. In Chat the new words go only when Lantern has sent the model nothing else in the turn and Chat’s record holds no passages or catalog: the lab measured a question and a first reply, nothing more. The doubts, what the person is told, the result and the count of rounds are unchanged; Chat’s own rewriting of the NEED line still happens.
- *Reviews:* two (271 and 140 cases of their own, on both pages). The first found Chat sending the new words with passages in front of the model (4 cases); the second found a PDF page sent by LOOK doing the same (2), and 13 right cases lost to a look over the messages’ text (a person’s own "[1]" or "LIBRARY"). Both mended; that look is gone.
- *Tested:* `tests/question_say.js` (the hook, the 4B’s three rows of Adam’s run through `Lantern.assist.solve`, Chat); `tests/review_12456.js` replays all 411 reviewers’ cases. *Not tested:* on any model. The lab’s numbers are for its own cases on 1.24.55; whether the words as built get the same is Adam’s next run and the lab’s to read.

**A dissolve that names the clip blended from (the lab’s L7 (a)).**
- *Seen* (Adam’s runs of 1.24.55, `door-video-swap-dissolve-b`; kept as `tests/fixtures/door_rows_1255_dissolve.json`): the 35B, the 9B and the 4B all wrote `dissolve 2 2`, naming the clip blended from. Lantern’s message ended "for the start of the film the line is fade in <seconds>", and the 9B and the 4B both wrote `fade in 2 2`.
- *Changed* (order v1, AI_DOOR_VIDEO_CMDS, the dissolve’s refusal only): "clip 2 has no clip right before it to blend from: dissolve names the clip that is blended into, from the clip before it (the clips that have one: 3, 1); the line is: dissolve <clip> <seconds>". It says what the line names, which clips can be named, and ends on the line’s own form; fade in is not in it; a clip is listed once.
- *Tried and taken out, in five rounds:* fade in offered where the question is about fading the film in (review 1: offered wrongly, as the last thing said, for 46 of 92 questions that do not ask for it: "Fade in the second clip", "Fade the music in"); the line for this block with its numbers filled in, `dissolve 3 2` (review 1: handed with seconds Lantern then refuses, and across a gap; review 2, 510 cases: a title or a picture on another track before the clip; review 3, 124 cases: a picture laid over the film’s first clip). Three reviews, three films in which Lantern’s line named the wrong clip: Lantern is not surer than the model there (design rule 7), and the lab’s request allowed for stopping at the list.
- *Tested:* `tests/door_dissolve_say.js` (the row as three models wrote it; films of the test’s own); `tests/review_12456.js` replays all 958 reviewers’ cases: the two final forms and nothing else, every block that does not meet this refusal as on 1.24.55. *Not tested:* on any model: whether the 9B and the 4B now write `dissolve 3 2` is Adam’s next run. With no clip in the film that has one before it, the door’s own list of lines follows the message as for every refusal (AI_DOOR_ACT’s; left).

**Also.** The small models’ runs of 1.24.55 on GitHub read against 1.24.54’s (a Sonnet agent, all 12 logs, `tools/compare_runs.py`; `agent/orders/2026-12-12-messages/runs-1.24.55.md`): no pair under p = 0.12; no model writes its first change after the name on the MAKE line any more. Older tests brought to the new words, each with its reason: `tests/chat_routing.js`, `tests/given_numbers.js`, `tests/ai_doors.js`. The foreman’s probe has a new key, `messages`.

**Run.** `npm test`: ALL CHECKS PASS, 260 suites, about two hours on a 2-processor, 7 GB cloud machine (the second whole run; the first ended 259 of 260: Chat’s replay of 1,021 kept conversations differed in 13, each then read and found to differ only in the new message, and its record was kept again as `old_1.24.56.json`). The tree tested is the tree published but for this paragraph and the report’s. No model has run on this version.

## 1.24.55 — The prompt cache keeps the start every question shares; a door’s first line shows the open thing’s name; 2e30 read as one number (2026-12-11)

**What this version is.** The scheduled run of 2026-12-11, nobody watching. Adam’s two focus lines of that day: "for tonights focus go with your suggestion" (the model lab’s: "the cache rule (faster for every model, no risk to answers), then the six edit rows (the model’s natural line should be the one Lantern reads)") and his "yes" to the lab’s L6, parts (a) to (c), after them. Three foreman jobs: eight orders, then five made narrower after five reviews, then four that took out what five second reviews still found wrong, then one that took out the last look after a third review. What is in is what no reviewer could fault, or what only changes what is shown.

**The prompt cache (the lab’s L5).**
- *Seen* (the lab, in Adam’s two runs of 1.24.54 on the 9B, built-in engine): about a fifth of a run was spent reading prompt tokens again that the prompt shared, from its first character, with the call just before; most of it in the first call after a question that took a second or third round.
- *Traced to* PROMPT_CACHE: `promptCachePlan` always held the last two positions (a few tokens apart at the prompt’s end) and then the "hot" ones by how recent they were, so each further round pushed out the state at about token 2,150 where every question parts from the one before.
- *Changed* (order c1, PROMPT_CACHE only): one state is held at the prompt’s end (the last `<|im_start|>`); then, newest first, the places where a prompt parted from a different conversation; then the rest thinned as before. The same number of states, the same exports; `promptCachePlan(list, max, hot)` with three arguments behaves as it did.
- *Tested:* `tests/prompt_cache_rule.js` replays the 491 calls of his two runs through the module itself with a stand-in runner and tokenizer: shared tokens read again, set A and set B, at 5 saved states 96,570 and 101,112 before, 22,852 and 24,093 after (at 3 states 234,349 and 241,391 before, 71,986 and 66,723 after). By the lab’s 3.2 ms a token that is about four minutes of a 27-minute set: a projection. A reviewer’s 18,000 seeded sequences: the runner’s state after every feed equals a whole feed’s (no reply can change), never more states than the budget, nothing left after clear; fewer tokens read in 1,439 of 2,000 sequences, more in 252 (at most 64 tokens), and about 2 percent more over forty rounds of one conversation.
- *Not tested:* on an engine or a graphics card. Nothing was timed. The stand-in tokenizer is near, not exact.

**The six edit rows.**
- *Seen:* in both PDF rows the 9B wrote its first change on the block’s first line (`MAKE PDF EDIT: keep pages 1 2 3 4`), where Lantern reads a name; the same reply on 1.24.52 and 1.24.54, and the same shape from the 2B and the 0.8B on GitHub. The guide showed `MAKE PDF EDIT: <what you are changing, in a few words>`: it asked for exactly that.
- *Changed* (order d1, a new module AI_DOOR_HEADER): the guide’s first line, in the prompt and in the block asked for again, is the open thing’s own name: `MAKE PDF EDIT: Pump manual.pdf`. No block is read differently. And a problem that hands its line ("the line is: ...") now goes back without the door’s list after it (design rule 3; the list followed it because of a colon).
- *Changed, shown only:* the sort line is shown as `sort <cells> by <column letter> <smallest first or largest first>` (the only way-word shown was "down", and the 9B wrote it for "lowest first"); a new row as `add row <what each cell holds, split by | >` (the 9B read "its cells" as their names and wrote `add row A7 | Femi | 81 | 64`).
- *Tried and taken out* (each built, narrowed after one review and still wrong in a second, by reviewers who saw neither the writing nor each other’s cases): a sort sent back when its way is against the question’s (95 of a second reviewer’s 178 right sorts sent back: the phrase in a name, a note to type, a two-level sort, "anything but ascending"); the new row’s own cell name in front taken off (27 values a person wanted typed: "add seat a seven for Gil"); a line saying when the film’s last N seconds are (shown wrongly for 31 of 159 questions that first change the film’s length in words no list holds). The modules are 1.24.54’s again but for the shown lines; every reviewer’s cases are kept and replayed (`tests/review_12455.js`, `tests/door_rows_*.js`).
- *Left failing, on purpose:* door-look-video-b (one run-away reply, once); door-video-title-b (the model’s own subtraction).
- *Not tested:* no model has written a reply to the new lines. Whether the 9B, the 2B and the 0.8B now put their first change on a line of its own is for the next runs.

**Where a number came from (the lab’s L6).**
- *Seen* (the lab): a right reply questioned for "a number not in the question" came back as a NEED 59 times of 59. Two causes: the question’s own number written as 2e30 was read as "2 e"; and a number the shown card states (86164 for a geostationary orbit) did not count as given.
- *Changed, (a)* (orders n1, n3; a new module AI_SCI_NUMBERS): `Lantern.aiSciNumbers` reads 2e30, 5.79e10, 6.0E24, 1.5e-3, 6 x 10^24 and 6×10²⁴ as one number. `Lantern.aiQuestionNumbers` shows it so ("The question gives these numbers: 10000 m; 2e30 kg."), in both prompts and in the answer to a NEED, and the two checks count it as given. A text with no such number reads word for word as before (held for all 322 questions of sets a and b and 6,000 generated ordinary texts).
- *Tried and taken out, (b) and (c):* `Lantern.aiNumberFrom` (a new module, AI_NUMBER_FROM) is asked by the two checks before they question a number (order n3, four small edits in AI_CHECKS; not one word of either message changed), and in this version it explains nothing. Five looks were built (a matched card’s stated fact, a default of the function list, the value of an earlier line, a figure of PLANET’s table, an element’s mass), then narrowed, then cut to the card’s fact in the card’s own function; three reviewers, none of whom saw the writing or each other’s cases, got 61, then 106, then 58 made-up or wrong numbers past them ("My dog Pluto ...": `=FEEDKG(1,30,1188)`; `=PI()` then `=RUNTIME(3.142,60)`; 86164 for "a low orbit, far below geostationary"). A card is matched by the question’s words; whether its fact belongs to this question the look could not tell. Their 763 pairs are kept (`tests/fixtures/review_number_from_1255.json`, `review2_...`, `review3_numbers_1255.json`) and replayed: every one is questioned as 1.24.54 questioned it.
- *Known limits, said:* a whole-number form before a unit is read as a number even when it is a label ("Seat 4E12 m row": 29 of a reviewer’s cases, named in the test; 1.24.54 read "4 E" and "12 m" there); `2e30kg` with no space, `10^6` alone and a real minus sign are not read, nor a mantissa after a `/` ("1/2 x 10^3"); a number three noughts from a given one passes the old one-step rule as any given number does (`=SCHWARZ(2e33)` for a star of 2e30 kg).
- *Tested:* `tests/given_numbers.js` (230 checks: the forms read and not read, the made-up numbers still sent back word for word, none of the 388 kept replies newly sent back); a third reviewer’s 6,000 generated ordinary texts and 203 everyday ones: none changed. The lab’s 880 replies are not in the repository: its own measure of this build is wanted.

**Tested, the whole:** `npm test` ends ALL CHECKS PASS, 257 suites (seven of them new), on a 2-processor cloud machine; the foreman’s four jobs each load the page in Chromium with no console error. **Not tested:** any model on this version; the built-in engine on a real card.

## 1.24.54 — Cards that fit the question (one orbit’s speed, a trip’s time), and the bench says where each round’s time goes (2026-12-10)

**What this version is.** The scheduled run of 2026-12-10, nobody watching. Adam’s focus line of that day on the 9B’s failed rows ("making lantern easier for the AI to get the correct answers ... easier for all the AI models"), carried on with what 1.24.53 left owed and in the form that held there (Lantern supplying what it knows, never judging a reply); and his line on the model lab’s file (`agent/LAB.md`), its first request. Six orders landed in two foreman jobs; one part of one order was taken out after review.

- *What was seen.*
  - **orbit-speed-b** ("How fast does a satellite travel in a circular orbit 400 km above the Earth, in m/s?"): the only card in the prompt was a Hohmann transfer card, and no card held ORBITV at a height. The 9B wrote `CONVERT(400,"km","m")+6371`, was sent back, and asked for Earth’s radius.
  - **miles-minutes-b** ("How many minutes does it take to cycle 10 miles at 20 km/h?", twice in Adam’s screenshots): the only card was `unit-convert`. The 9B converted the miles and then divided upside down (74.56 for 48.28).
  - **The lab (L1):** a bench row holds `ms`, `tokens` and one time a call, which cannot be split into reading the prompt and writing the reply; the lab’s fit of Adam’s 9B runs says a row’s time follows how much of its prompt is new (0.77 ms a character), not what the model writes.
  - A fact row’s reply was cut at 600 characters in a run’s file, mid-word in two passed rows.
- *What changed.*
  - **AI_RECIPES**: a new card `orbit-speed`, `=ORBITV(CONVERT({alt_km}+6371,"km","m"))`, m/s. It is shown only when the whole question is one of four plain sentences (how fast or what speed, a satellite, spacecraft, space station or the ISS, one height in km above the Earth or the ground, no unit asked or metres a second). Where it is shown, the two Hohmann cards that took a height (`hohmann-dv-alt`, `hohmann-dv-alts`) are not; everywhere else they are shown exactly as before.
  - **AI_TRAVEL_CHECK** (the empty stub of 1.24.53, now a card and no check): twelve cards `travel-time-...`, one for each shape of line: kilometres or miles at km/h or mph (with CONVERT between miles and kilometres where they differ), metres or kilometres at m/s; in hours, minutes or seconds as asked. The card a question gets has two blanks, its distance and its speed: for the row above the filled line is `=CONVERT(10,"mile","km")/20*60`. Shown first, and only when the whole question is one of three plain sentences with one distance, one speed and nothing else. Metres at km/h get no card (a bare "m" beside a road speed may be miles).
  - **SUITE_INDEX**: a recipe card that carries `index: false` stays out of Lantern’s own search; eleven of the twelve travel cards carry it. Found by replaying Chat: twelve entries alike but for their units had moved what the search returns for an unrelated question (a passage fewer for the compressor-oil question), and "45 recipe cards" had become 58. It is 47.
  - **LIBRARY_CATALOG**: `orbit-speed` on shelf 5.2; eight travel cards on 4.1 beside `trip-fuel`, the four that convert miles and kilometres on 4.2 beside `unit-convert`; the surety counts recalculated by `tools/calibrate_catalog.js`. With all twelve on 4.1 the catalog had stopped naming a shelf for the ORS, escape and Hohmann-time questions (two labelled questions counted as missed took the surety of every two-card question under the line): found by the same replay, and back as on 1.24.53.
  - **AI_ENGINE, AI_DEVICE, LANTERN_ENGINE**: `Lantern.ai.lastTimings` after every reply, from what the engine reports (llama-server’s `timings`, the built-in engine’s own of the same shape): prompt tokens, tokens reused from the prompt cache, milliseconds reading the prompt, tokens written, milliseconds writing. A figure an engine does not give is null, never worked out.
  - **AI_BENCH**: each row’s `time.rounds`, those five figures and the prompt’s key for every call to the model, beside `time.model`; the report’s `prompts`, each distinct prompt as sent kept once under its key (left out with `run({prompts: false})`); `summary.promptTime`, the sums; a fact row’s reply kept to 1,500 characters. What the model is asked and how a reply is graded did not change.
- *What was tried and left out.* Order k1 was also to give escape from the surface `planet-escape` alone and escape from a height `escape-v` alone (the sub-lead’s plan of the job before). The second reviewer found the form took cards from right questions: a speed in m/s was read as a height ("Is 11000 m/s enough to escape Earth?" lost `planet-escape`), and the word "escape" in a transfer question took its Hohmann card. Both escape cards are as on 1.24.53. The first form of `orbit-speed` (a speed word, an orbit word and one height) was shown for transfers, elliptical orbits and other bodies (review 1: 10 transfer questions lost their card); it was made whole-sentence templates and review 2 found no harm in it.
- *What was tested.* A cloud session: 2 processors, 7 GB, no graphics card, no model.
  - The lead’s tests, written before the code and failing on 1.24.53: `tests/cards_orbit.js`, `tests/cards_travel.js` (the expected time worked out apart from Lantern), `tests/bench_rounds.js` (a stand-in server that sends usage and timings, then one that sends none). Both card tests hold every bench question of sets A and B to the cards it had on 1.24.53 (`tests/fixtures/cards_match_1.24.53.json`): only the cards named above may differ. Mended by the lead after review: the escape checks (now: as on 1.24.53); the stand-in’s long reply trimmed as the engine trims it; `tests/library_timing.js` allowed AI_BENCH 5,500 characters over its 1.24.51 size where it allowed 2,500.
  - Three reviewers who had not seen the cards written, 613 questions of their own (`tests/review_cards.js` replays them): the orbit cards twice (210, then 196 new), the travel card once (207: none of 135 questions that are not this sum got a card; 25 of 72 fitting questions get one, each with the right line; the other 47 are misses, left as they were before).
  - Chat replayed over 1,021 kept conversations: 24 differ from 1.24.53, each read by an agent and meant (13 questions now given one of the new cards; 11 where Lantern counts its recipe cards). The record is `old_1.24.54.json`.
  - The foreman: two jobs DONE, the page loads in Chromium with no console error; the probe has two new keys (`cards`, `bench_rounds`) and is otherwise identical. On the built-in engine `lastTimings` was read after a reply of the probe’s tiny model on a software GPU (29 prompt tokens, 0 reused, 8 written).
  - The whole `npm test`, twice (about two hours each here). The first run ended 248 of 250: two replays that hold every prompt to an older page (`tests/review_givens_1236.py`, `tests/review_notes_ans_1237.py`) failed on orbit-speed-b’s new card, which is meant, and have their reason now. The second, on the tree as published: **ALL CHECKS PASS, 250 suites**.
- *What was not.* No model has answered this version: whether the 9B now passes the two rows is Adam’s run to show, and the small models’ runs start with the push. The new figures have not been seen from a real llama-server or a real card. `tools/bench_headless.py` does not print them in the job’s log yet (the run’s file holds them), and `tools/bench_pane.js` keeps the whole report, `prompts` included (about 1 MB a set).

## 1.24.53 — The 9B's failed rows: five of them made easier for every model, three rules tried and left out (2026-12-10)

**What this version is.** Adam's focus line of 2026-12-10, with his two runs of 1.24.52 on the built-in engine with the 9B (Qwen3.5-9B-Q4_K_M on the GPU: set A 144 of 156 in 1,617 s; set B stopped part way, 70 of 76 in 472 s) and five screenshots of failed rows: "Can we modify the Lantern AI interaction to score higher by making lantern easier for the AI to get the correct answers? Ideally we want this to be easier for all the AI models so any of them would get the correct answer."

- *What was seen.* 22 failed rows in the two runs. Four sub-leads traced each to what Lantern showed the model and how it read the reply (`agent/orders/2026-12-10-9b-rows/`). Six are the model alone or a puzzle (the "alone" rows, the die, the houses, the doors); one run was stopped by hand (the boat); one is the library's search on one question (silver); two are the model's own (the looping house, the amp-hours follow-up, where Lantern had already sent the right line back). The rest were Lantern's to make easier.
- *What it was traced to, for the five that changed.*
  - **Iron's symbol** (iron-symbol-b): the library ranked the article "Chemical symbol" over "Iron", and Lantern's own periodic table (CHEM_DATA, all 118 elements) was never offered.
  - **The kettle's amps** (kettle-amps-b, `=AMPS(230,2000/230)`): no recipe card was shown; the only function listed for current takes volts and ohms.
  - **The parallel circuit** (make-parallel-ohm-b): the guide shows only a series circuit, and "the circuit is not closed ... (add the wire that returns to it)" named no line, twice.
  - **The power wheel** (make-power-wheel): a right wheel whose parts the 9B named Power, Voltage, Current, Resistance (as the guide's own example names parts by words) was failed for having "no part for P, V, I, R", and Lantern's own check of each formula did not run on word-named parts.
  - **Earth's escape velocity** (escape, `=ESCV(CONVERT(PLANET("Earth","radius"),"km","m"))`): PLANET gives metres already; converted again, nothing said.
- *What changed* (five orders landed; three new modules, one changed, and the element table's reader).
  - **ELEMENT_FACTS** (new): a question that from its first word to its last asks an element's symbol, atomic number or atomic weight, or which element has a symbol or a number ("What is the chemical symbol for iron?", "Which element has atomic number 79?"), gets a sentence from Lantern's own table as passage [1], ahead of the library's and with no library at all. Every figure is CHEM_DATA's. For an element with no stable isotope it says so and gives no mass figure.
  - **AI_POWER_AMPS** (new): a recipe card, `={watts}/{volts}`, offered only for the plain question (one power, one household voltage, a heating or lighting load, amps asked, nothing else in the question). The card stands on the catalog's electricity shelf (LIBRARY_CATALOG: its id added to shelf 7.1 and the surety counts worked out again by `tools/calibrate_catalog.js`; one labelled question now reaches that shelf by its card).
  - **AI_SCHEMATIC_PARALLEL** (new): when a question says parallel and the block is one source and two to six loads of one kind that do not close, Lantern keeps its sentence and adds "If these 3 resistors are all the circuit has and each is to be in parallel across V1, the wire lines are:" and the lines for that circuit. It mends nothing and changes no prompt.
  - **AI_WHEEL_CHECK**: a part named by its quantity's word (Power, Voltage, Current, Resistance, their units, "Power (P)") is that letter's part, for Lantern's check and for the bench's; wrong formulas are said before misplaced ones; an item with no "=" is read as a formula only where the model wrote the operator itself.
  - **AI_CONVERT_READ** (new): `CONVERT(x,"km","km")` (a unit CONVERT knows, into itself) is read as x, and `CONVERT(PLANET(...),"km","m")` is read with PLANET's own unit; each said. CONVERT itself is untouched.
  - AI_ORBIT_UNITS and AI_TRAVEL_CHECK stand in the page as empty stubs (they do nothing): their orders were dropped, below.
- *What was tried and left out, and why.* Every rule was tried by reviewers who had not seen it written, three times over with new inputs each time (24 fixture files of their inputs are kept). Each review found the rule acting where it was not sure, in wordings the one before had not thought of; after the second the lead changed each rule's form (act only on what can be read off surely, or say a thing that is conditional and true) and after the third took out whatever could still do harm:
  - **The door's first line** (the two PDF rows: `MAKE PDF EDIT: keep pages 1,2,3,4` with the change written where the name goes): over 7,168 real replies doing the header as a change was right every time it differed (5 rows), but reviewers wrote names that read as commands ("Number pages" over a move; "Keep first 10" over fades, cutting the film) and no gate tried, not even the question's own words, told them apart. Dropped; a way that asks the model instead of doing is in the queue.
  - **Time, distance and speed** (the cycling minutes): the last form still questioned right pace answers ("how many minutes per km"). Dropped.
  - **A height in metres added to a radius in km** (the orbit 400 km up): the last form questioned a right line about an asteroid of radius 6,350 m. Dropped.
  - Taken out of rules that landed: the check that sent a wrong amps sum back (it questioned a right answer followed by a line for the resistance); the reading of `CONVERT(12,"shilling","shilling")` as 12 (wrong for "how many pence"); a guide line for parallel parts (its example could be copied).
- *What was tested.* A cloud session: 2 processors, 7 GB, no graphics card and no model.
  - The lead's acceptance tests, written from the sub-leads' findings by agents who did not write the rules, failing on 1.24.52: five files (`tests/rows9b_*.js`), brought to each rule's final form as it was narrowed, and said where.
  - Three reviews of each landed rule: 1,390 cases in 15 files (`tests/review*_rows9b_*.js`), 181 of them marked open with the reason (help a reviewer wanted that the final, surer form does not give). No case is left where a landed rule changes or questions a right reply or hands over something false. One wheel the page already questioned in 1.24.52 ("P = V x I (W)") now also gets a corrected line that is right but not needed (open, in the queue).
  - The element sentences for lawrencium, hassium and technetium were found wrong by the third reviewer against pages it opened (Wikipedia's "Isotopes of ..." pages, 2026-12-10): the figure was the table's bracketed mass said as "the most stable isotope". The sentence now gives no figure for the 34 such elements.
  - The foreman's integration: DONE, the page loads with no console error, the probe identical to 1.24.52's.
  - `npm test`: ALL CHECKS PASS, 246 suites, on the final tree (the fourth whole run). The first found three suites that had to be brought to the new rules: two older reviews' guards, where 16 saved replies (4B power wheels with word-named parts, and two parallel circuits that do not close) are now told more, each read and kept with its reason; and the catalog, which wants every recipe card on a shelf (so the line in LIBRARY_CATALOG above). The second found Chat's replay of 1,021 kept conversations differing in 73: 58 were a side effect (AI_SCHEMATIC_PARALLEL had left two fields showing on the schematic action; mended, they are identical again) and 15 are meant and were read one by one (the catalog counts 45 recipe cards for 44; iron-symbol-b gets the table's sentence; kettle-amps-b gets the card and its shelf; two 4B wheels are told which formulas are misplaced), so that replay has a new record (`old_1.24.53.json`). A wrong formula is no longer also called misplaced. The third ended 245 of 246: the element rule's first review replay failed once with nothing printed, and passed alone and 60 times over under load; unexplained. `tests/run_all.js` now says how a suite ended when it fails without a line of its own.
- *What was not.* **No model wrote a single reply to this version.** The five rows are helped as replayed: the 9B's own replies and scripted second replies. Whether the 9B now passes them, and whether any other row moves, needs Adam's rerun (set A and the whole of set B); the small models' runs on GitHub start with this branch's push and are read in the next session. The card for amps prints what it gives after its line ("-> amps"), as every card in the full prompt does: the 1.24.6 lesson says a small model may copy that; it is ASSIST_CORE's printing and is in the queue. The new modules were not added to the foreman's probe.

## 1.24.52 — The engine gives the graphics card back; the set-aside line made small; the model the starter chose; where the library's time goes (2026-12-09)

**What this version is.** Adam's focus lines of 2026-12-09, from his try of 1.24.51 (Chrome, the page opened as a file, the built-in engine with the 35B IQ3_S on an NVIDIA RTX A5000 with 16 GB): "the popup never goes away that says bring the ai back. The video memory seems to stay loaded with the ai ... it is still loaded on the nvidia card"; "Chrome opened by itself with lantern ... but I had to go into the AI tile and load the AI by clicking check and load the best"; and "we should be able to build our own kiwix server into lantern ... some of the test questions seem to be delayed accessing through the server", of which this version does the first step only: the bench now says where a library question's time goes. His "yes".

- *What was seen.* (1) With the AI set aside for Video, Task Manager still showed 15.3 of 16.0 GB of the card's memory held, and the card said "so the graphics card is free for it". (2) That card stayed for as long as Video was open, lying over the Program monitor and the Project panel. (3) The starter said which model fits and opened Chrome, and the page loaded nothing until he clicked in the AI tile. (4) In his run of set A (kept: `train/runs/lantern-bench-202612092202.json`, 152 of 156 in 1,949 s) the twenty encyclopedia questions took a median of 14.1 s against 3.4 s for the sums.
- *What it was traced to.*
  - **The unload** (measured in Chromium on a software GPU, counting every buffer): an idle unload called `destroy()` on all 987 buffers but never destroyed the GPU device; an unload while the weights were being read was refused as busy and freed nothing (Lantern tried for a minute, then stopped trying); an unload while a reply was being written destroyed the buffers under it, and the garbage came back as a normal answer. Which of these held his 15.3 GB is not known: he had a model fully loaded, so the likeliest is that Chrome keeps the memory while the device lives. Only his Task Manager can show whether destroying the device hands it back.
  - **The card**: built that way in 1.24.49 (a bar that stays so there is always a way back), fixed in a corner over the tile; and its sentence claimed what Lantern had not checked.
  - **The model at start**: the starter passed the page only the engine's word. A page may read a remembered models folder with nobody tapping only while the browser still holds that permission; otherwise it needs a tap, and nothing showed one.
- *What changed* (four orders, two waves).
  - **The engine** (GPU_DEVICE, RUNNER_CACHE, LLM_LANTERN, and the new LLM_RELEASE): after `Lantern.llm.unload()` every GPU buffer the engine made is destroyed, the device that held them is destroyed and a new, empty one taken. `Lantern.llm.state()` gains `held` (bytes of GPU buffers alive: 0 after a clean unload) and `freed` ({bytes, device} of the last unload). An unload while the weights are read stops the read ("The model was unloaded while it was being read."); while a reply is written, stops the reply with an error ("The AI was unloaded while it was answering, so the reply was stopped."), never a garbage answer. The order is by call, and nothing waits on what was called after it: an action waits only for an unload already under way when it was called; an unload rejects an earlier action that has not begun and stops one that has. A model is read onto the card once, however many callers ask for it at once.
  - **The line while the AI is set aside** (RESOURCE_CHIP new; RESOURCE_PROMPT, RESOURCE_NEEDS): one short line in the top bar beside the tile's name, never over the tile: "The AI is set aside while Video is open.", with "Bring the AI back" and an x ("Close this note"; Escape too) that closes it without bringing the AI back, until the setting aside ends. It adds "Its model is off the graphics card." only when the engine says it holds nothing there (`held` is 0). No sentence anywhere says the card is free.
  - **The model the starter chose** (LLM_START and AI_START_CARD new; `kit/lantern-engine.ps1`, `kit/start-lantern.bat`): the starter adds the model's file name to the address (`&model=...`, only a plain .gguf name). At open the page loads that model by itself when the browser still allows the remembered models folder to be read; when a tap is needed, a small card shows at once at the lower left: "Load the AI: <model> (the starter chose it)", one tap, and "Not now". It loads nothing by a trick, and does nothing when the kit's server serves the page.
  - **The bench's clock** (LIBRARY_ENGINE, AI_BENCH): `Lantern.library.clock()` counts the library's own work (title lookups, full-text searches, articles fetched, parsing, cutting, the whole lookup: milliseconds and counts), each bench row gains `time: {model: [ms of each wait for the model], library: ...}`, and the summary gains `libraryTime`, the medians over the encyclopedia questions. What a model is asked and what the library is asked are unchanged (held by a baseline recorded from 1.24.51). Read in the code: one library question makes up to about 17 title lookups and up to 5 full-text searches a book, one after another, then fetches and parses up to 10 whole articles.
- *What was tested.* A cloud session: 2 processors, 7 GB, no graphics card (WebGPU on a software GPU), no Windows, no PowerShell.
  - The foreman's integration: two waves, DONE three times (after each round of the unload's review); the page loads with no console error and the probe is unchanged.
  - Acceptance tests written before the work by the sub-leads who found the causes, each failing on 1.24.51: the unload in Chromium, 12 of 23 failing; the start at open in Chromium, 11 of 16, and the kit's text, 7 of 9; the chip, 30 of 54; the clock, 32 of 49. All pass.
  - **The unload, tried by a reviewer who had not seen it written:** 40 cases, 5 wrong (a warm and an unload in one tick left "Ready" with nothing on the card; a question during an unload put the model on the card twice); mended; then 18 more, 2 wrong (an unload chained on another, with a warm between, hung the engine until reload; the start's state said "loaded" after an unload). The lead's first rule ("anything called during an unload waits") was the cause of the hang and was changed to the order by call. Now 58 of 58 on three runs, kept and replayed (`tests/review_engine_unload_1252.js`). The reviewer's own count of bytes alive equalled `held` at every poll.
  - **The kit's new lines, read token by token** by the reviewer who read the look for a browser in 1.24.51 (42 cases, kept: `tests/review_starter_model_1252.js`): no certain fault; the address for his computer is `file:///E:/Lantern/Lantern_Office_Suite.html?engine=builtin&library=local&model=Qwen3.5-35B-A3B-UD-IQ3_S.gguf`.
  - The resources suites of 1.24.49 were mended to the chip's contract by the sub-lead who planned it (the reviewers' recorded states are kept as recorded; what the contract withdrew is settled, with its reason, in the settled files).
  - `npm test`, first run: 225 of 226. The one failure was the first review's replay of 1.24.50's decoder watch (`tests/review_video_decode_1250.js`, case R06), in nothing this version touches: under the run's load it compared 75 coded pictures decoded against 40. Its reviewer found why (when the wanted picture is late, Video's feed loop can run 30 pictures past it, and the next request then starts again from the sync picture with a new decoder: which timer runs first decides) and that the pictures given, the kinds of decoder and what is left unclosed never differed in some 60 loaded runs; the count of coded pictures is no longer compared (settled as T02, with the spreads measured). Second run, on the tree as published: ALL CHECKS PASS, 226 suites.
- *What was not.* **A real graphics card.** Whether Chrome on Windows hands the card's dedicated memory back when the device is destroyed is the point of the version and was not seen: `held` counts the engine's own buffers, not what Task Manager shows. **Windows:** the kit's new lines were read, never run. **Whether Chrome lets a page opened as a file keep its permission for the models folder** between visits is not known: if it does not, the least is one tap on the new card each time. The chip, the start card and the clock were not tried by a reviewer apart from their workers and the tests written before them. The probe gained no new area in this job (the sub-leads' lines for it are kept in `agent/orders/2026-12-09-unload-card/`). Known and left: the .ps1's test of a model's name folds case by the computer's language (a name with an odd letter could pass and then be refused by the page).

## 1.24.51 — The starter finds Chrome and Edge; a second import in Video; the dropped-frames count; the decoder left to work (2026-12-09)

**What this version is.** Adam's two focus lines of 2026-12-09, from his tries of 1.24.49 and 1.24.50 on a Windows laptop (an NVIDIA RTX A5000 with 16 GB, 64 GB of memory, Chrome and Edge installed): "the start windows bat read that there was no chrome or edge on this computer when both are installed"; "after I place one video in the timeline it seems that importing another one is not working ... the second import does nothing at all"; and, of a screen recording of 1 h 38 min played in Firefox, "It did drop a lot of frames and freeze for a time when playing back but then caught up and started again". "Yes start .51 now."

- *What was seen.* (1) The starter's window: "... room for Qwen3.5-35B-A3B-UD-IQ3_S.gguf, but neither Chrome nor Edge is installed, so the kit's AI server starts", on 1.24.49 and on 1.24.50, while his own `reg query` of the registry's App Paths found Chrome. (2) After one video was on the timeline and had played, Import did nothing that could be seen, for videos of any size and for a picture; his Project panel listed only the sequence. (3) The Program Monitor read "103183 dropped" at 1 min 46 s, some 2,600 frames in. (4) The status line said "the graphics card gave no picture for 4 seconds, so its pictures are now decoded by the processor", with the AI on the kit's server and nothing of Lantern's on the card; playback froze for a time and then caught up.
- *What it was traced to.*
  - **The starter** (read in the code; about nine in ten sure; nothing here runs PowerShell): `kit/lantern-engine.ps1` built its list of registry keys as `@("HKLM:" + $ap + "chrome.exe", "HKCU:" + $ap + "chrome.exe")`. In PowerShell the comma binds tighter than `+`, so that is one string, the two keys joined by a space: a key no computer has. The look said "none" on every Windows computer, from 1.24.48 on. Nobody had run it on Windows, and the tests ran the kit's scripts on Linux with stand-ins that never reached that line. `powershell -NoProfile -Command "@('A' + 'B', 'C' + 'D').Count"` prints 1 where this is the cause.
  - **The import** (reproduced in Chromium): the files WERE imported; the Project panel could not draw them. The panel kept the decoder's own picture as each file's icon, the decoder's cache of 240 pictures closed that picture after about ten seconds of playing, and drawing a closed picture threw at the first file's row on every repaint, so no file's row was drawn again, the first included. The timeline's thumbnails failed the same way. It is not a Firefox matter.
  - **The count** (reproduced): while a picture was still being drawn, the frames passed over were added again at every screen refresh, so the count grew with the square of the wait.
  - **The freeze** (reasoned from the code, shown with stand-in decoders; not seen in a real browser): Video kept open every decoded picture between the sync picture and the one wanted. A decoder with a small pool of pictures then has none left and stops; the 1.24.50 watch counted only pictures coming out, so it called that decoder stalled, and the move to the processor decoded the whole run again. That is 1.24.50's rule blaming a decoder Lantern itself had starved, and saying it was the graphics card, which Lantern cannot see.
- *What changed* (four orders).
  - **The look for a browser**, in `kit/lantern-engine.ps1`, `kit/start-lantern.bat` and the page's starter text (STARTER_TEXT, with the new STARTER_BROWSER holding the kit's lines byte for byte): fifteen tries in one order, the first that finds a file wins. The registry's App Paths for `chrome.exe`, then `msedge.exe`, through `reg.exe` from System32 (the command his own prompt showed working), in the 64-bit and the 32-bit view, the computer's keys and the user's; then the usual install folders. A place counts only if the file is there, and the browser is started by that file, never by a bare name. The window says what it found and where ("Chrome found: C:\... (the registry's App Paths, HKLM 64-bit view)."), or, when none, the places it looked in. The repository's `Start Lantern (Windows).bat` is the module's text again.
  - **VIDEO_PANELS, VIDEO_TIMELINE**: an icon or thumbnail is the panel's own small copy of the picture, never the decoder's; a picture that cannot be drawn costs its own icon only (asked for again) and every other row is still drawn.
  - **VIDEO_MONITORS**: the count is the frames of the sequence passed over, each once, when the next picture is shown; it starts at nothing with each play.
  - **VIDEO_DECODE, VIDEO_DECODE_WATCH**: a decoded picture earlier than the one wanted is closed as it comes out, and those already kept are closed when a request for a later one starts, so a decoder's pool is never left full of pictures nobody will show; `release` closes what it kept. Progress is now a picture given OR a coded picture taken in (for at most 8 limits with no picture out, so a decoder that swallows and gives nothing still ends: about 32 seconds). The sentences say what Lantern knows: "the browser's video decoder gave no picture for N seconds, so Lantern now asks it to decode this file on the processor"; none names the graphics card.
- *What was tested.* A cloud session: 2 processors, 7 GB, no graphics card, no Windows, no PowerShell, no Firefox.
  - The foreman's integration: DONE twice (the second after the two reviews' mends); the page loads with no console error and the probe changed only in `starter`.
  - Acceptance tests written before the work by the sub-leads who found the causes, each failing on 1.24.50: the starter's page text 24 of 32 checks failing and the kit's 22 of 28; the import 10 (and 3 of 5 in Chromium, driven as he did it, with the File System Access API removed as in Firefox); the count 7; the decoder's words 15. All pass now.
  - **The starter's look, read by a reviewer who had not seen it written**, token by token as cmd.exe and PowerShell 5.1 would (68 cases: his computer, Chrome for one user only, Edge only in the 32-bit view, a file with no registry entry, an entry whose file is gone, neither; a German Windows; a value in quotes): no fault of the 1.24.50 kind, and by its trace all three looks end at Chrome on his computer. It found an `&` in a path breaking three echoes, and `reg` run by PATH: mended. Kept and replayed (`tests/review_starter_browser_1251.js`); a planted comma-sum list fails it.
  - **The decoder's change, tried by another reviewer**: 55 cases, 2 wrong (pictures with times below 0 made a new decoder at every step; a decoder that takes everything in at once kept pictures past the wanted one, and the freeze came back on a jump); mended, then 65 of 65 on three runs, kept and replayed (`tests/review_video_progress_1251.js`). A working decoder is left alone while each picture takes under 4 seconds and its first comes within about 28.
  - The first review's replay of 1.24.50 (`tests/review_video_decode_1250.js`) compared counts that timers move under load (it failed one run in three, on a different case each time): the pictures given and the decoders asked for are still held exactly, three counts within a stated margin (settled as T01).
- *What was not.* **Windows.** No line of the starter has run on cmd.exe, reg.exe or PowerShell here: it was read, and its text checked. The first run is Adam's. **Firefox, a real decoder, a real graphics card, his 1 h 38 min file.** Whether the freeze is gone is his to see; the cause given for it is a reasoning. Known and left: a browser installed under a folder whose name holds `!` or `%` is missed by the .bat (Lantern then opens in the default browser and says so; the .ps1 finds it); the order on VIDEO_MONITORS and the one on the panels were not tried by a reviewer (each is a mend held by a test its writer did not write).

## 1.24.50 — The split begins (the AI family), and Video's decoder no longer waits for ever (2026-12-08)

**What this version is.** Two things in one wave of six orders. Queue item 2, Adam, 2026-12-07: "split everything up into smaller than 2500 ... per module with the emergent behavior rule enforced for all": the first cut of the first family (ASSIST_CHAT, AI_CONTROL, AI_CODE, AI_DOOR_SHEET, AI_DOOR_READ), with nothing a person or a model sees changed. And the order owed from his focus line of 2026-12-08 (the video "does not appear in the viewer window at all" with a model on the graphics card): a request for a picture now always ends.

- *What was seen.* (1) 227 of Lantern's own modules were over 2,500 tokens and held most of the code; the five the AI work lives in were 62,000 to 93,000 characters each, so one order could own only one of them and paid to read all of it. (2) On Adam's laptop, with the built-in engine's model on the NVIDIA card, a loaded video showed nothing in the viewer and nothing was said.
- *What it was traced to.* (1) Each of the five is one function whose parts share its variables; four of them hold one very large function (Chat's turn, 51,000 characters; `circuit` and `layout`; `readPages` and `fill`; `startWins`). (2) Read in 1.24.49, a reading and not a finding: VIDEO_DECODE waited on the WebCodecs decoder with no time limit, so a decoder that the card never serves left the viewer empty and silent. Whether that is what happens on his laptop only his laptop can show.
- *What changed.*
  - **The split** (five orders, each planned by a sub-lead and carried out by a worker who moved the code by script, by line range, never retyped): 41 new modules, every one under 9,000 characters. AI_CODE is now twelve modules (the largest 8,345 characters; `startWins` is cut into four pieces that keep its lines) and AI_DOOR_SHEET fourteen (8,184); both are wholly under the ceiling. ASSIST_CHAT gave five parts (state, kind, system, history, view) and is 61,000 characters, still holding the turn whole; AI_CONTROL gave seven (words, read, parse, steps, verify, prompt, hook) and is 64,000, still holding `circuit`, `layout` and `build`; AI_DOOR_READ gave five (words, items, line, unwrap, titled) and is 33,500, still holding `pages`, `readPages` and `fill`. Those three large functions cannot be moved whole into a new module (the foreman refuses a new module over the ceiling) and are not rewritten in this version: each has its plan for the next cut in `agent/orders/2026-12-08-split/`. The parts of a module share one private object (`Lantern.CHAT._`, not enumerable; `Lantern.aiControlParts`; `Lantern.aiCode._`, removed after load; `Lantern.aiDoorSheet._`; `Lantern.aiDoorReadKit`); what each module published before it publishes still, same keys, same order. 635 modules, 226 of them over 10,000 characters (594 and 228 before).
  - **VIDEO_DECODE_WATCH** (new, `Lantern.video.decWatch`) and small hooks in VIDEO_DECODE. If the WebCodecs decoder gives no new picture for the limit (4 seconds of no progress, not of total time), that decoder is closed and the processor's decoder (`hardwareAcceleration: "prefer-software"`) is tried once; if that gives nothing either, or cannot be set up, the file is shown by the browser's own `<video>` element and stays there. The clock counts only time the page was awake (each tick adds at most twice its interval, never a negative amount), does not run while the file is being read, and stops once the wanted picture is out of the decoder: a slow stick, a slow but working decoder, a laptop waking from sleep and a clock set back are left alone. Each move is said once in Video's status line, in a sentence that names the file and the time that try was given, and `Lantern.video.dec.said(rt)` gives the sentence that is true now; `Lantern.video.dec.limit(ms)` reads and sets the limit. The `<video>` path has the limit too. Two hangs of 1.24.49 after a picture was out (a drawing canvas that could not be had, a picture whose size could not be read) now end as errors. With the new module dropped, Video is 1.24.49's call for call.
- *What was tested.* A cloud session: 2 processors, 7 GB, no graphics card.
  - The foreman's integration: DONE on the third run (the first took the Chat split back out: the private object showed as a key of `Lantern.CHAT`, mended by making it not enumerable; the third after Video's order was reopened). The page loads with no console error and the probe changed only in `video_decode`; its new area `split` (the five public objects' keys and a few of their answers) is unchanged.
  - Each split, old against new, by its worker: Chat, 1,021 conversations of the kept bench runs with 1,626 model calls, every message and record identical (kept as `tests/fixtures/split_assist_chat/`, in `npm test`); AI_CODE, 5,552 records over 2,477 reviewers' programs; the door reader, 30,195 inputs of the nine door reviews; AI_CONTROL, 994 moved lines with no difference and the control, lift-station, float-switch, givens and code-check suites line for line; the Sheets door, its seven suites byte for byte.
  - Video's rule was tried by two reviewers who had not seen it written: 69 cases, 9 wrong; then, mended, 51 cases of another, 8 wrong (a laptop waking from sleep moved a working file to the processor with a false sentence; a clock set back left a request unsettled). The plan was changed after the second (the clock that counts awake time; the sentence said at each move), and both sets are kept and replayed (`tests/review_video_decode_1250.js`, `tests/review2_video_decode_1250.js`), with 18 cases settled as "the contract changed after the review" and 2 as "varies with timers" (`tests/fixtures/review_video_decode_1250_settled.json`). The acceptance test, `tests/video_decode_stall.js`, 65 checks, was written before the work and failed 35 of 59 on 1.24.49.
  - `npm test`, first run: 209 of 211. The two failures were tests, both the lead's to mend: the new Chat replay (its stored outputs moved with the clock: the page's clock is now held still in it, and a key another split adds to `Lantern` is said, not failed) and the foreman's probe (its kept facts did not yet hold the two new areas: kept again, 23 lines added, none changed). Second run, on the tree as published: ALL CHECKS PASS, 211 suites.
- *What was not.* **A real graphics card, a real decoder, a real video.** Every decoder in these tests is a stand-in: whether Chrome's decoder goes silent under a full card, and whether the processor's decoder then shows the picture, only Adam's laptop can show (`agent/QUESTIONS.md`, 0a). Video's last form (after the second review) was not tried by a third reviewer. No part of a split module was tried by a reviewer apart from its worker (they read and decide nothing new; the replays are the evidence). Dropping each new part alone is tried by `tests/ai_isolation.js` for the Chat, code and control families; not for the two doors' parts, whose family that suite does not list. The small models' runs on GitHub are started by this push and were not read here: nothing in this version changes what a model is asked or how its reply is read.

## 1.24.49 — The AI and a heavy tile on one graphics card (2026-12-08)

**What this version is.** The first line of Adam's focus list (`agent/FOCUS.md`, 2026-12-08), started by him in the chat: "the focus should be assessing the resources needed dynamically and then prompting the user and or AI to switch models and resources accordingly ... a popup when a tile is chosen ... with options to change to a recommended configuration", and of the popup: "show it only when the current arrangement is wrong for that tile". The page's side of it; the contract is `RESOURCES_SPEC.md`.

- *What was seen* (Adam's laptop, 1.24.48: an NVIDIA RTX 3500 Ada with 12 GB, an Intel chip beside it, 32 GB). With a model on the NVIDIA card through the built-in engine the Video tile dropped its frames, all of them after a second with a 12 GB model, and with the 4B there (6.2 of 12 GB held, the card at 100%) the video did not show in the viewer at all. With the model on the kit's server it played, dropping some. The quick set A, the 4B, 19 of 19 both ways: the server 465.6 s at a median of 3.4 tokens a second, the built-in engine 109 s at 14.6.
- *What it was traced to* (read in the code by the worker; a reading, not a finding): Video decodes with WebCodecs, which may use the card's decoder, and draws on 2D canvases the browser keeps on the card; nothing in Video or Photo uses WebGL or WebGPU. VIDEO_DECODE waits for the decoder's queue with no time limit, and the monitor draws nothing new until that job settles: a decoder that never hands back a frame, as it may not while the engine keeps the card at 100%, leaves the viewer empty with no error. The kit's server runs on the processor (`-ngl 0`) unless the word `gpu` is given, so with it the card is Video's. Photo draws only when something changes, off the card, and is not given a need.
- *What changed* (three orders; two new modules, two changed):
  - **RESOURCE_NEEDS** (new): `Lantern.resources`. A tile says what it needs (`need`; Video: the graphics card to itself). `assess()` gives what is known and never a guess: which engine answers, the model, whether its weights are on the card or being read, cores and memory where the browser tells. `conflict(tile)` is a conflict only when the tile needs the card and the built-in engine holds it: not with the server answering, a model on the processor, no model read, or the AI set aside. `setAside(tile)` holds the built-in engine with a sentence of its own, then unloads it (tried again each half second while the engine is busy reading, each try looking first that the hold is still its own); `bringBack()` releases only its own hold and reads the model again when that setting is on.
  - **RESOURCE_PROMPT** (new): when a tile is opened that has a conflict, and only then, a small card in the corner says so in one sentence with three buttons: "Set the AI aside while I use this", "Keep both running" (not asked again for that tile in this tab), "Open the AI tile". While set aside a bar says so with "Bring the AI back"; leaving the tile brings it back by itself. The card comes later if a model is read onto the card while the tile is open. The AI tile gets a section, "This computer and the AI": what the AI holds, what the browser tells of the computer, each tile with a need and whether it is met, and which graphics chip the built-in engine asks for.
  - **GPU_DEVICE** (the engine): asks for the chip the person chose (`ai.webgpu.power`: the fast card, as before, or the power-saving chip) and records what it asked for. The section shows what the browser offers for each, and says so when both are the same chip.
  - **ENGINE_ONE**: `hold(on, sentence)` takes the sentence said while held, and `said()` gives it back, so a module knows its own hold.
- *What the reviews found.* Two reviewers who had not seen the work tried `Lantern.resources` with 175 and 69 states of their own (`tests/fixtures/resources_review1.json`, `resources_review2.json`). The first found 21 wrong: a hold never released when the server began to answer meanwhile; a late try that took off a model the person had brought back; conflicts missed under another's hold. The second, after the mends, found 14: a large model still on the card after a minute of tries under a sentence that said the card was free; two chains of tries at once. An order back twice from Opus means the plan was wrong: the lead dropped the count of tries (section 9). Five cases are known and left (a module that wraps `hold` and throws or drops the sentence, `Lantern.engineOne` replaced while set aside, another's hold with the same sentence word for word: no module does any of these), and are listed with the states the changed contract withdrew in `resources_review_settled.json` and `resources_review2_settled.json`, printed as SETTLED by the replays.
- *Tested.* `npm test`: ALL CHECKS PASS (207 suites; three new: `tests/resources.js`, 292 checks, and the two review replays). The foreman's probe in Chromium with a tiny model on a software GPU: a new area `resources` (a model read, Video opened, the card, set aside, the bar, leaving, Writer with no card, the section), the other six as kept.
- *Not tested.* **Nothing of this was run on a computer with two graphics chips or with a real video beside a real model.** Whether setting the AI aside makes Video play on Adam's laptop is his to see; so is whether Chrome gives the Intel chip when the power-saving one is asked for (on some computers the browser offers one chip whatever is asked), and how fast the AI is there. The card and the section were looked at by nobody but their writer: how they look is Adam's. The third form of RESOURCE_NEEDS was replayed against both reviews' states and not tried by a third reviewer.
- *Not in this version* (the queue has them): the starter measuring how full each card and the memory are; the AI told of a conflict in its own lines; a smaller model chosen by itself; a time limit in Video's decoder with a way round, so that a starved decoder says so instead of showing nothing; needs for tiles other than Video.

## 1.24.48 — One starter, and one engine at a time (2026-12-08)

**What this version is.** The queue's item 1, Adam's words of 2026-12-07 (`CLAUDE.md`, "The built-in engine"): the starter the page offers looks at the computer and starts the best it can run; the AI tile lets a person switch; one engine is dropped before the other starts; the page never starts or stops a program, it says when the starter is needed and offers it. The first job run the foreman way with workers: the lead planned and checked, Opus and Sonnet agents wrote the modules and the kit's scripts, and reviewers who had not seen the work tried it. The shared contract is `ONE_STARTER_SPEC.md`.

- *What was seen.* 1.24.47 had two starters that did not know of each other: the page offered "Start Lantern.bat" (the library only, then the page as a file with the built-in engine), and the stick held `Start Lantern (Windows).bat` (the kit's server). Nothing chose between the engines, and both could be loaded at once: a stored choice of "Built-in (GPU)" on a page the kit's server serves read a model onto the GPU beside the server's.
- *What changed in the page* (four orders; three new modules, each under 2,500 tokens, and three changed):
  - **STARTER_TEXT** (new): `Lantern.starter`. The one Windows starter's text for the words `auto`, `builtin` and `server` (one line, `set "LANTERN_ENGINE=<word>"`, carries the person's choice to the starter: a page opened as a file and a page the server serves share no storage). Beside a kit it calls `kit\start-lantern.bat` with the word; on a stick with only the html it starts the library and opens the page with the built-in engine, as the old library starter did. Beside a kit from before this version and the word `builtin`, it does not call that kit (which would start the server) and opens the built-in page itself. `opened()` reads the word the starter put in the address (`engine=builtin`, `engine=server`); it never changes the stored choice. The repository's `Start Lantern (Windows).bat` is that text for `auto`, byte for byte, and a test holds them equal.
  - **LIBRARY_STARTER** keeps its page side (a file page looks for the library only when asked or remembered) and loses its own text and its AI tile section; `Lantern.libraryStarter` is now the one starter.
  - **ENGINE_ONE** (new): `Lantern.engineOne`. While the kit's server serves the page, `Lantern.ai.resolve()` never gives the built-in engine, and the engine's `check`, `use`, `loadFiles`, `warm`, `setContext` and `chat` are refused with one plain sentence; the same after the built-in engine was set aside in a tab (`hold`), until it is taken up again. `unload` is never refused. A page with no server and nothing held behaves as before.
  - **ENGINE_SWITCH** (new): the AI tile's section "Switch engines": what runs now, what opened Lantern, two buttons ("Use the built-in engine", "Use the kit's server"). Switching to the server sets the built-in engine aside, unloads it, and then offers the starter with the word `server` (on Windows a download of `Start Lantern (Windows).bat` with numbered steps; on a Mac or Linux the steps in words, as a downloaded launcher cannot be double-clicked). On a page the server serves, the switch to the built-in engine offers the starter with `builtin`. A file page whose check found no model that fits the GPU, or with no WebGPU, is offered the server without being asked. The AI has no door here: a page cannot start a program.
  - **AI_PANEL_SERVER** and **GUIDE_AI_SETUP**: the hint and the guide's "On a laptop (USB kit)" paragraph name Start Lantern, the three words and the section.
- *What changed in the kit* (two orders, outside the foreman, which sees only the page):
  - `kit/lantern-engine.ps1` and `kit/lantern-engine.sh` (new): `assess` prints `ENGINE`, `GPU`, `VRAM_MB`, `FITS`, `BROWSER` and `WHY`; `stop` ends the kit's own AI server and prints `STOPPED` (and `LEFT` when one could not be stopped). **`stop` goes by the program's path, never its name**: only a llama-server whose executable lies under the kit's own engine folder. Anything it cannot read stops nothing.
  - `kit/start-lantern.bat` and `kit/start-lantern.sh` take `auto`, `builtin` and `server` in any position and letter case. No word is the server, as before. `auto` on Windows is the built-in engine when `nvidia-smi` answers, a chat model in the kit's models folder is no larger than the card's memory, and Chrome or Edge is installed; else the server. On a Mac and Linux `auto` is the server (a Mac's server already uses its GPU; question 0a). `auto` gives way to `share`, a model word or MODEL. The built-in path stops the kit's server, starts the library by itself on 127.0.0.1, opens the page as a file with `?engine=builtin`, starts no server, and ends. The server path is as before; its window says how to stop it and the address carries `engine=server`.
  - `Start Lantern (Mac).command` and `Start Lantern (Linux).desktop` pass `auto`.
- *What the reviews found, and what was done.*
  - **ENGINE_ONE, two reviews** (198 and 165 states of the reviewers' own; `tests/fixtures/one_engine_review1.json`, `one_engine_review2.json`). The first found one defect (a second refusal layer in front of another module's wrapper). The mend for it trusted functions "seen to call through", and the second review reached the engine 18 times through that trust while it had to be refused. That is an order back twice from Opus, so the lead changed the plan (`ONE_STARTER_SPEC.md`, section 14): the refusal stands outermost and no function the module did not write is trusted. Fourteen of the 18 are refused now; the other four are handles whose method cannot be replaced (frozen, not writable), which `Lantern.engineOne.unguarded()` names. What the changed plan withdrew (a refused call still seen by another module's wrapper; one layer however many wrappers) is listed in `tests/fixtures/one_engine_review_settled.json` and printed as SETTLED by the two replays.
  - **The sh scripts, one review** (271 cases; `tests/fixtures/one_starter_kit_review1.json`): three defects mended (a linked model sized by the link; a backslash in the folder's name; CDPATH leading `stop` elsewhere). All 271 pass; one advisory case stands: where only a command line can be read (a Mac, another user's process), a process whose command names the kit's path is taken for the kit's.
  - **The Windows texts, two readings** (nobody could run them). The first found `stop`'s path check failing open when PowerShell is restricted (every llama-server could have been stopped): it fails closed now. The second found that a server window left open while the stick is updated reads the new file on from the byte it had reached, and would have started the server again beside the built-in engine: the server path now asks for the switch flag before it runs the server, and an old window lands on that question.
- *Tested.* `npm test`: ALL CHECKS PASS (204 suites; five new: `tests/one_starter.js`, 167 checks; `tests/one_starter_kit.py`, 78; the three review replays). The foreman's probe in Chromium with a tiny model on a software GPU: two new areas (`starter`, `one`), `library` changed, the other four as kept. The sh side ran with stand-ins for llama-server, kiwix-serve, nvidia-smi and the opener.
- *Not tested.* **Nothing was run on Windows, in PowerShell, on a Mac, with an NVIDIA card or with a real model**: the .bat and .ps1 are held as text and were read twice by agents; the third round's mends to them (the old window's landing point, the second look before a process is stopped) were read by nobody but their writer. What is said of `nvidia-smi`'s output is from memory, not from a page. ENGINE_ONE's third form was replayed against both reviews' states but not tried by a third reviewer. Whether memory is freed on the GPU after `unload()` can only be seen on Adam's laptop. The bench on GitHub still answers through llama-server on a CPU.
- *Known and left* (`ONE_STARTER_SPEC.md`, sections 13 and 14; the report): the engine's own start waits at most five seconds to learn that the kit's server serves the page; a page opened by hand as a file beside a running server still loads its own engine (question 0d); two kit servers when Start Lantern is double-clicked twice for the server (as in 1.24.47); `%`, `#` or `!` in the Lantern folder's name on Windows; the library starter's look for a listening port on a Windows that is not in English; the Linux kit window does not pass `auto` on (auto is the server there).

## 1.24.47 — Lantern’s own engine: the page answers with no server (2026-12-07)

**What this version is.** Job zero of the foreman way (`LANTERN_LEAD.md`): the engine Adam built with Opus and the PCS foreman outside the repository (`LANTERN_AI_SPEC.md`: Lantern Jobs 15, 15b and 16a; `LLM_SPEC.md`: the engine’s Jobs 1 to 16) is brought into the source as it stands, put through every suite, and published. No module was written or changed in this session: the lead bumped the version, added one suite, and wrote the notes.

- *What was seen.* Lantern’s AI needed a program beside the page: the kit’s model server (llama-server) had to be installed and started before Chat could answer, and a page opened as a file with nothing started had only the small “On this device” engine. Adam, 2026-12-07: “the biggest is the incorporation of the AI server into the html file itself that only needs the model weights file”.
- *What changed (Adam’s build, as he brought it).* 64 modules added and one changed; the other 584 are those of 1.24.46, byte for byte (5,655 lines added, 4 changed, all four in AI_APP).
  - **The engine**, 61 modules in a `<script type="module">` after Lantern’s own script. It reads Qwen3.5 GGUF model files (the dense 0.8B, 2B, 4B and 9B, and the 35B-A3B with its experts) and their image readers (mmproj) from a models folder a person points it at, or from files picked by hand, and runs them on the computer’s GPU with WebGPU, from a page opened as a file too. Quantisations read, as `LLM_SPEC.md` lists them: F32, F16, Q8_0, Q4_K, Q5_K, Q6_K, IQ4_XS, IQ4_NL, Q2_K, Q3_K, IQ2_XXS, IQ2_XS, IQ2_S, IQ3_XXS, IQ3_S; refused by name: IQ1_S, IQ1_M, Q4_0, Q4_1, Q5_0, Q5_1. A model with its reader reads pictures. The context starts at 4,096 tokens or the model’s own limit if smaller, and the system check takes the longest of 4K, 8K, 16K and 32K that fits.
  - **LLM_LANTERN** gives Lantern’s own modules the one handle `Lantern.llm` and registers the engine “webgpu” in `Lantern.ai`. Nothing in the classic script reaches into the engine any other way.
  - **AI_WEBGPU_ROUTE** (classic script): with the choice on Automatic, the kit’s server or an address set by hand still wins; otherwise the built-in engine answers once a chat model is loaded. It has no grammars, and sends a request once more, shortened, when it is too long for the context.
  - **AI_PANEL_GPU** (classic script): the AI tile’s section “Built-in engine (this page, GPU)”: add a models folder, check the computer and load the best model that fits, use another, load files by hand, choose the context, Load now, Unload (free the GPU). Without WebGPU it says to use Chrome or Edge, or the “On this device” engine.
  - **AI_APP**: a fourth choice, “Built-in (GPU)”, beside Automatic, On this device and Server.
  - **LIBRARY_STARTER** (classic script): as no model server starts the offline library now, a page opened as a file looks for the library at 127.0.0.1:8081 only when asked (`?library=local`) or once one has answered there, and offers a small Windows starter, “Start Lantern.bat”, that starts the library and opens the page.
  - With the build came the foreman kit (`tools/foreman.mjs`, `tools/PLAYBOOK.md`, the Studio it runs, examples, its source), `foreman.config.json`, `foreman.probe.js`, the two specs, `LANTERN_LEAD.md`, and the job’s plan (`agent/orders/2026-12-07-engine16.json`).
- *The rule this bends, and how.* ES5 only is the rule of Lantern’s own (classic) script and still holds there. The engine’s module script is modern JavaScript; a browser too old for it does not run it and Lantern works as before (`CLAUDE.md`, “The built-in engine”).
- *What the lead added.* `tests/foreman_probe.js`, and its line in `tests/run_all.js`: the foreman’s probe (`foreman smoke`) on the bundle in Chromium with WebGPU on a software GPU. It passes when the page is ready, the console holds no error, the probe names no failure, and each of the 111 facts it records (the apps and tiles; the engine’s handle loading the probe’s tiny Qwen3.5 model and its reader; the routes; the panel’s buttons; the starter’s text) is as kept in `tests/fixtures/foreman_probe.json`, the version apart. So the engine is held by `npm test` from now on, not only by the foreman. `node tests/foreman_probe.js --keep` writes the kept facts again when the page is meant to change. Where a machine has no Playwright it says SKIP and passes.
- *Tested.* `npm test` on the bumped and rebuilt tree with this entry in place: **ALL CHECKS PASS, 199 suites** (the 198 of 1.24.46 and the probe’s), in a cloud session of 2 processors, with `psd-tools` installed and `lantern-1.24.39` fetched first. A first run, made before this entry was written, passed 196 suites and failed one: the Lantern.zip suite, whose release notes want the newest version’s entry here. That run also stopped two suites short on the lead’s own slip in `tests/run_all.js` (a comma left out before the new line), which was mended before the second run. The three quick gates (`tests/structure.py`, `tests/pc_compat.js`, `tests/regex_quotes.js`). The probe run three times (once before the version was bumped), the same 111 facts each time, the version apart. None of the engine’s 64 modules made any of the 198 older suites fail: the suites that count modules, apps and tiles, and the site suites, passed as they were.
- *Measured, and by whom.* Adam’s own run on his laptop’s GPU, not this session’s: set A on the 35B (Qwen3.5-35B-A3B, IQ3_S) through the built-in engine, 130 of 134 in 1,781 seconds (2026-12-06; `LANTERN_AI_SPEC.md`, Job 15b). The server on that laptop’s CPU took 67 to 80 minutes for a set of 114. The other speeds in `LLM_SPEC.md` are his too, each on the GPU the spec names.
- *Not tested.* No real GPU and no real model here: the probe’s model is a tiny stand-in on a software GPU, which shows the engine’s path works, not how well a model answers through it. The 35B on this exact build (his run was on the build before the repository’s rebuild; the bundle is the same file byte for byte but for the version). The small models through the built-in engine: the Lantern Bench on GitHub has no GPU and still asks through llama-server on a CPU, so its numbers for this version are the server’s. Firefox, Safari and phones (the spec names Chrome and Edge only). The Windows starter on Windows (its text is checked, it was not run). Whether Chrome on a laptop with two GPUs takes the strong one (`LLM_SPEC.md`, Job 10, says it may not).
- *Left as it is, on purpose.* Two starters stand side by side (the repository’s `Start Lantern (Windows).bat` for the kit, the page’s “Start Lantern.bat” for the library), and nothing stops the built-in engine and the kit’s server being loaded at once: making them one starter and one engine at a time is the next job (the queue, item 1; a sub-lead’s draft plan for it is `agent/orders/draft-2026-12-08-one-starter.md`). The kit’s scripts and README still describe a model server. The bench workflow is unchanged. `LANTERN_AI_SPEC.md` speaks of 54 engine modules where the source now holds 61 (Job 16 added to them); the count here is the source’s.

## 1.24.46 — The lanes’ second night: the Repair tile audited, the doors mended for the small models’ second runs, and the quick run found not to stand for the full one (2026-12-02)

**What this version is.** The second made by the integrator (`agent/LANES.md`): `wip-lane-measure`, `wip-lane-doors` and `wip-lane-content` merged (real merges, nothing rebased), built and tested together. Each lane’s part is said below as its own. The source and `tests/run_all.js` merged by themselves; `Lantern_Office_Suite.html` and `site/lantern-sw.js` conflicted between doors and content and were built again from the merged source. The search lane (new on 2026-12-01) has no branch yet.

**Content lane: the Repair tile, audited, and whose rule Farming’s manure figures are.**
- *What was seen.* The fault-finder tested for a spark by cranking with the plug out and held to the engine (the maker’s manual: “Do not check for spark with spark plug removed”), gave one plug gap (three were read, for different engines), cleared a flooded engine by cranking with the plug out, and tested compression by hand. The lessons said the four strokes happen “fifty times a second” (thirty, at 3,600 turns a minute), that white smoke is water (the maker: white or blue is burning oil), that old oil “still serves for wood preservation and rust-proofing tools” (the US toxic substances agency: long skin contact gave mice skin cancer), that a generator lives “fully outdoors” with no distance, that carbon monoxide is “just sleepiness then death”, that a brake lever belongs “a finger’s width from the bar” (the rule is at least that much left when squeezed hard), that a snapped chain is “shortened by one link and rejoined” with no tool, and that a knot in a tube “gets you home” (on no page). Nothing on cooling an engine before fuelling, on what to do when petrol is swallowed, on the low-oil cut-out, on a jack.
- *How it was checked.* Every site asked for opened but one (Scientific American): cdc.gov, cpsc.gov, osha.gov, epa.gov, nhtsa.gov, nps.gov, medlineplus.gov, the ATSDR, the University of Maine’s and Ohio State’s extension services, Briggs & Stratton’s help pages and a manual, Honda’s manuals and specifications, Park Tool, Sheldon Brown, the League of American Bicyclists. A checker that had not seen the lessons read the old tile against pages it opened (101 claims: 61 right, 2 wrong, 2 unsafe, 16 incomplete, 20 on no page); a reader opened pages for what was missing; each figure was read again on its page (some thirty pages, the safety figures word for word); a second checker read the new text sentence by sentence (141 entries: 115 right, 2 wrong, 8 saying more than the source, 16 on no page) and its findings were mended. What no opened page gave was taken out. The sources are named in the headers of REPAIR, REPAIR_LESSONS and REPAIR_LESSONS_ENGINE. The integrator then sent a checker of its own, which had seen nothing of the audit, to eleven of the safety figures (below, “Tested”).
- *REPAIR:* three groups (Start here; Bicycle; Engines), each topic shown only when its lesson is loaded. The fault-finder has seven steps in the order of Honda’s and Briggs & Stratton’s own tables: fuel and its age, the controls, the oil level (an engine with a low-oil cut-out will not start), the spark plug (looked at, cleaned or replaced, gapped to the manual’s figure; no cranking with the plug out), flooding (plug dried and put back, choke off, throttle to fast), air, then a workshop. The steps are `Lantern.repairLadder`.
- *REPAIR_LESSONS and REPAIR_LESSONS_ENGINE:* the eight lessons rewritten and four added (Checking a bicycle before a ride; Bicycle brakes; Running a generator safely; When an engine will not start), every procedure a list under an `<h3>` heading. The fault-finder is the lesson `rep_nostart`, made from the tile’s own steps, so Chat can read it (it could not: the ladder was only on the tile). Each lesson has the words people ask with.
- *The figures a person acts on, each as read:* a generator at least 20 feet (about 6 metres) from the house and from any window, door or vent (“In the United States, the health and product-safety agencies (CDC, CPSC) say”), never in a garage, shed, porch or carport, about a metre clear round it (OSHA), a battery CO alarm tested monthly, never plugged into a wall socket, a transfer switch fitted by an electrician; the signs of carbon monoxide and “out, then call for emergency help”; petrol: engine off and cooled first (one maker: at least 2 minutes), a fuel can only, on the ground to fill, never by mouth; eyes rinsed 15 minutes; swallowed: do not make the person vomit, get help (MedlinePlus); used oil: the EPA’s one oil change and a year’s water for 50 people, the ATSDR’s mice; a jack never holds a load a person is under (OSHA 3080); service at 5, 8, 25 and 50 hours “as one maker (Briggs & Stratton) gives for its small engines”; petrol stale in as little as 30 days; white or blue smoke is oil, black is air filter, fuel, oil or flooding; two-stroke 50 to 1 and 40 to 1, petrol first, with 20 and 25 ml to 1000 ml (derived); 24 chain pins to 12 inches (304.8 mm), 1/16 inch worn, 1/8 inch too late; a quarter inch of brake block; at least a finger’s width, an inch, between a squeezed lever and the bar; glue dry in “several minutes”, pressed for over a minute; a helmet one or two fingers above the eyebrow. No medicine dose, no telephone number, no plug gap of Lantern’s own.
- *REPAIR_EXTRAS:* the guide rewritten to match; the flashcards corrected (smoke, the patch, exhaust) and two added.
- *FARM_LESSONS, the manure lesson* (Adam, 2026-12-01: a place’s rule says the place): “In the United States, the rule for organic farms is this” before the waiting times, “In the United States, the same rule counts manure as composted only when” before the temperatures, and at the end that it is one country’s standard, with the source (7 CFR 205.203(c); USDA AMS).
- *What the drafts did to other tiles, and how it was found.* The comparison of what Chat hands the AI, before and after, for 1,222 questions (the catalog’s labelled set, the bench, the Farming reviewers’): “what do I do if someone is choking” was given the won’t-start ladder (the word “choke” among its words); the goat’s milk of set B lost Milk and eggs again; “half of three quarters” was given Chain and gears (“a quarter to half a turn”); a mole on a person’s back, Engine care; a tank filling at litres a minute, the four-stroke lesson; a petrol price sum and gallons to litres, the safety lesson (a million gallons: now “as much fresh water as 50 people use in a year”, the EPA’s own other figure); a float switch for a pump, the ladder; and the manure lesson’s new source line took Morse code (“Code of Federal Regulations”) and flies at a market (“Agricultural Marketing Service”). Each was reworded; thirteen such questions, choking and the goat’s milk are a guard in `tests/repair.js`. Of the 1,222 questions 28 are still given something else than before: about half are repair questions now given a repair lesson that answers better or as well.
- *Tested (the lane).* `tests/repair.js` (new, 32 checks: the tile, the ladder, 77 figures and cautions pinned word for word, what is gone, the lists’ headings, twenty questions, the guard, the reviewer’s questions, each module dropped); `tests/browser/repair_e2e.py` (new, Chromium, 19 checks: every topic and every step of the fault-finder opened and closed by click and by keyboard, the guide, a phone’s width). A reviewer who had seen the lessons and not the search wrote 72 questions that a lesson answers and 40 that none does (`tests/fixtures/repair_review_questions.json`, replayed): 45 are given the lesson that answers first, 3 second, 24 not at all; of the 40, 3 are given a repair lesson. Each is kept as it is in `tests/fixtures/repair_kept.json`.
- *Not tested, and kept failing with reasons.* No model has run it (no bench question was added). The second checker’s mends were read against its quotations, not by a third checker. The 24 questions not given their lesson are mostly told as a story or with no word of the lesson; the one that matters most, “we have the generator going and my wife has a headache and feels very sleepy”, is the search lane’s. Given a repair lesson that does not answer: two gear-ratio sums, “how do you spell bicycle”, cleaning a diesel’s injectors and four more (in the test). With a document attached Chat hands over no lesson, so set B’s generator-manual questions are not given these figures. Not in the lessons, each needing pages a checker opens: fitting brake blocks and cables, other kinds of brake, an engine that runs badly, draining oil, a generator’s size and earthing, lead-acid batteries and jump leads (pages read, no lesson yet), stripped threads, diesel, cars, welding. How the lessons read to a mechanic or a cyclist, and how the three groups look, are Adam’s to judge.
- *Outside the lane’s modules.* `tests/lesson_search.js`, two expectations (the brake-cable question is now given Bicycle brakes; the valves question is given the ladder third). `tests/fixtures/review1_1257.json`: “Does Lantern have a lesson on power plants?” lists Farming again, as on 1.24.16. LIBRARY_CATALOG’s `SURETY` table written again by `tools/calibrate_catalog.js --write` (run again by the integrator after the merge: no change).

**Doors lane: the small models’ second runs.** On lantern-1.24.45 the models answered the door instructions as changed for their first runs. Of 17 door questions the 4B passed 14 and 16 (14 and 13 before), the 2B 12 and 14 (10 and 10), the 0.8B 12 and 6 (6 and 2); only two of the six jobs ran on the processor they had before. With the page said, “take the page about the warranty out” passed in five jobs of six and “which page has the wiring diagram” in four (none before). The sentence that names the empty cells under a heading got one job of four to fill D2:D5, and cost the sort: asked to sort by price, the 4B wrote `sort D1:D5 by C1 down` in both its jobs, the cells the sentence had just named. The sentence now goes only with a question about those cells. A cell written for the column to sort by (“by C5”) is that column, and said. A sort whose column is not among its cells goes back with this sheet’s own line where the sheet is one plain table. “C3 0.95”, which the 2B wrote in three jobs of four and was sent back each time, is `set C3 0.95`. Nothing stands after a line handed back. Two reviewers who had not seen the rules written tried them with 865 and 1,087 inputs; 41 and 41 were wrong and were mended or kept with a reason (a handed line cannot know a pass-mark row from a pupil’s); the mends after the second were tried by nobody else. On the same processor the door rows took no longer than before. Changed: AI_DOOR_SHEET (`door.about` and `door.gaps` are new) and one line of AI_DOOR_ACT. Tested by replaying the six jobs’ rows (`tests/bench_1285.js`, 30 checks; `tests/fixtures/door_rows_1285_*.json`: 55 of 122 replies passed as written, 56 pass now) and both reviews (`tests/review8_doors_1285.js`); no input of the seven earlier reviews reads otherwise; no model has answered the changes.

**Measure lane: does the quick run stand for the full one on the 35B? No (`tools/quick_vs_full.py`).** Seen: `agent/QUESTIONS.md` 1f proposed the 35B’s 12-minute quick run as its routine check, with the full run kept for a freeze, if the quick run stands for the full one; nobody had looked. Traced to: no quick run of the 35B was ever kept, but each of its 27 kept full runs (1.12.9 to 1.24.36) holds the quick questions’ rows. `tools/quick_vs_full.py` reads them (with `tools/bench_questions.js` for today’s marks): something failed in 25 of the 27 and a quick question in 7; 9 of the 130 failed rows were on a quick question; of the three times two runs running differed by more than chance the quick questions showed one question moving, and nothing of the six lost on 1.24.36; 17 of the 28 scored kinds have no quick question (a need, a shelf’s fact, drawings, music, documents, every door), and half the failed rows are of those kinds. So the quick run is a check that the pair is alive, not a short full run. Changed: the tool and its test; nothing in Lantern; the 17 questions a set that would widen the quick run are named in the measure lane’s list and not marked (whether to widen it is Adam’s). Tested: `tests/quick_vs_full.py`, 616 checks, among them 530 cases of three reviewers who had not seen it written, all agreeing but five kept with reasons. Not tested: the mends after the third review by a fourth; a quick run by itself on the 35B.

**Tested (the integrator).** `npm test` on the merged, bumped and rebuilt tree: **ALL CHECKS PASS, 198 suites** (2026-12-02, a cloud session of 2 processors, about 81 minutes, with `psd-tools` installed and `lantern-1.24.39` fetched first). `python3 tests/browser/repair_e2e.py` and `tests/browser/farming_e2e.py` (Chromium, not in the whole test): all pass; `tests/browser/ai_doors_e2e.py` is in the whole test and passed. Every changed line of the source was placed in its module: doors in AI_DOOR_SHEET and one line of AI_DOOR_ACT; content in REPAIR, REPAIR_LESSONS, REPAIR_LESSONS_ENGINE, REPAIR_EXTRAS, three lines of FARM_LESSONS and the one table of LIBRARY_CATALOG; measure in none. **The safety figures read again:** an agent that had seen nothing of the audit opened the pages for eleven of them (CDC’s carbon monoxide page, CPSC 468 and safety alert 5123, OSHA 3286 and 3080, MedlinePlus on gasoline poisoning, Briggs & Stratton’s fuel, schedule and smoke pages and a copy of its 120000 manual, the EPA’s used-oil page, the ATSDR’s ToxFAQs). All eleven agree with the lessons. Nothing in the lessons is more permissive than a page, but one line is thinner than its source: petrol on skin is “wash it off”, where MedlinePlus says to flush skin, as eyes, for at least 15 minutes (left as the lane wrote it; the content lane’s to mend, with the page read). Not on any page it opened, and stricter than the pages or beside them: “carport” and “a fan running”, the can filled on the ground, a lead’s watts, oil not spread to lay dust, the air-filter and dipstick steps (the lane read those on Honda’s manual and the Park Service’s and Maine’s pages; the integrator’s checker did not open them).

**Not tested.** The 35B (no laptop in a scheduled session). No model has answered anything this version changes: the Lantern Bench run this branch starts is the first. Each lane’s own list of what it did not try is above.

## 1.24.45 — The lanes’ first night: the Farming tile audited, the doors mended for what the small models wrote, two runs compared by a tool (2026-12-01)

**What this version is.** The first made by the integrator (`agent/LANES.md`): three lanes worked through the night on branches of their own (`wip-lane-content`, `wip-lane-doors`, `wip-lane-measure`), each on its own modules and tests, each with reviewers who had not seen the work written; this version is the three merged (real merges, nothing rebased), built and tested together. Each lane’s part is said below as its own. The source and `tests/run_all.js` merged by themselves; the built files conflicted and were built again from the merged source.

**Content lane: the Farming tile, audited.**
- *What was seen.* The compost lesson listed manure as a "green" and said to dig the compost in, with no word on germs or waiting; the rotation lesson rotated by leaf, fruit and root, so tomato and squash were one group and potato after tomato looked right; marigolds among vegetables were said to deter nematodes; Bt crops were said to carry "the very same bacterium"; seed was dried "in shade"; US patent law was given as everyone’s. The crop table gave one row and 55 to 65 days for squash and pumpkin, counted tomato, pepper and cabbage from an unnamed day, and gave a tomato seed a depth no chart has. "How many plants fit?" said 20 for a bed 0.3 m by 1 m at 10 cm, in the tile and in `=PLANTS`: 0.3 / 0.1 is 2.9999999999999996.
- *How it was checked.* Every site asked for opened this time (ecfr.gov, usda.gov, ams.usda.gov, epa.gov, fs.usda.gov, cdc.gov and some thirty university extension services). A checker that had not seen the lessons read the old tile against pages it opened (49 claims, 33 table figures); a reader opened pages for the new lessons; a second checker read the drafts sentence by sentence; the safety figures were read again word for word on their pages; a third checker read the final text. What no opened page gave was taken out. The sources are named in the header of FARM_LESSONS and FARMING. The integrator had the manure rule read once more on its page (below).
- *FARMING:* three groups (Soil; Growing; Seed), each topic shown only when its lesson is loaded. The crop table has fourteen rows: summer squash, winter squash and pumpkin apart, leaf and head lettuce apart; days "from sowing" or "from planting out"; for tomato and pepper seed the rule (twice the seed’s width) where no chart gives a depth; spacing is each way in a bed (NC State’s intensive table), with the sprawling tomato and pumpkins in rows said under it. `Lantern.farmPlants` and `=PLANTS` divide in centimetres with a hair that grows with the count, read a figure whole or not at all ("3,5" was 3, "10cm" was 10), refuse a negative side and a fourth figure, and give no count without an end.
- *FARM_LESSONS:* the six lessons rewritten and six added (Manure on food crops; Knowing your soil; Sowing seed, and hardening seedlings; Irrigation ("Watering" on the tile); Pruning trees; Keeping and testing seed), every procedure a list under an `<h3>` heading, so that a list reaches the AI with its heading (a paragraph ending in a colon was left behind when a list was picked by one of its items). The crop table is the lesson `farm_crops`, made from the tile’s own rows, so Chat can read it (it could not: the table was only on the tile). Each lesson has the words people ask with (`Lantern.mathLessons.about`, set in this module): nouns only. GUIDE_FARM rewritten to match.
- *The figures a person acts on, and where each is from:* 120 days between raw manure and harvest for what touches soil, 90 for what does not, 120 where soil is splashed; compost counts only at 131 to 170 F for 3 days (closed or aired) or 15 days turned five times (7 CFR 205.203(c); USDA AMS); never dog, cat or pig manure or human waste; hands 20 seconds; 2 to 3 parts browns by volume, 3 to 5 months; jar test 1 minute, 2 hours, 1 to 3 days; ribbon 1 and 2 inches; pH 6 to 7 and no amount of lime; an inch of water a week (25 litres a square metre, derived); families by Wisconsin’s table, 3 to 4 years; marigolds only as a thick stand two months before the crop; prune no more than a quarter, outside the collar, three cuts, 70 per cent alcohol or bleach 1 to 9 (USDA Forest Service); seed dried under 96 F, kept at 32 to 41 F; storage life from two tables, both given where they differ.
- *What the first drafts did to other tiles, and how it was found.* The whole `npm test` failed on the catalog’s calibration, and that led to comparing what Chat hands the AI, before and after, for the 1,039 questions of the catalog’s labelled set and the bench: 53 had changed. "3 feet 6 inches in cm" was given Knowing your soil (the lessons said "(3 feet)", "(2 inches)"); cooking chicken and drops of bleach were given the manure lesson; a family’s water was given Crop rotation ("family"); and Adam’s set B replay failed: "My brother was bitten by a dog" was given no lesson, because two farming lessons had said whose manure never to use and Chat is sure of Bites and stings by the rare word. So: lengths are metric only (temperatures keep both scales); the manure lesson says "pets (cats and other meat-eaters)"; titles are plain to the point of odd ("Irrigation: how much, how often"); the phrases added to find the first reviewer’s questions were taken out again, each having pulled some other tile’s question. Sixteen of those questions, the dog bite and the goat’s milk are a guard in `tests/farming.js`. Of the 1,039 questions 32 are still given something else than before.
- *Tested.* `tests/farming.js` (new, 49 checks); `tests/browser/farming_e2e.py` (new, Chromium, 17 checks: every topic opened and closed, the count typed into, the guide, a phone’s width); two reviewers who did not write it, the second after the first’s mends, their files kept and replayed (`tests/fixtures/farming_review_plants.json`, 625 cases; `farming_review2_plants.json`, 741; `farming_review_questions.json`; `farming_review2_questions.json`). The first found 655.4033 m at 0.01 cm one short, "3,5" read as 3, and list headings lost in passages; the second swept 27.9 million typeable pairs and found none wrong.
- *Not tested, and kept failing with reasons.* No model has run it (no bench question was added; the bench’s plant-count questions are now given the crop table, with the `=PLANTS` line in its first paragraph, where they were given the tile’s guide: this version’s run is the first to say what a small model does with that). The count is one high for six figures nobody types. Of the first reviewer’s 64 questions 54 are given the lesson that answers first, 5 second and 5 not at all; of the second’s 50, 33 first, 4 second and 13 not at all (`tests/fixtures/farming_kept.json`). Eight questions no farming lesson answers are given one for a shared word (pruning a linked list, clay under a foundation). A long lesson asked for by its title comes in part (each list whole). How the lessons read to a grower, and the look of the `<h3>` headings, are Adam’s to judge.
- *Outside the lane’s modules.* `tests/health.js`, one check ("no lesson is handed to the AI with part of a list") now asks of each list of a lesson that it be whole or absent (it counted all of a lesson’s items as one list). `tests/fixtures/review1_1257.json`: two cases recorded as "differs" now come out as the reviewer said. `tests/review2_library_1238.py`: A54 taken out of KEEP, as that test asks when a kept case comes to agree. LIBRARY_CATALOG’s `SURETY` table written again by `tools/calibrate_catalog.js --write` (338 of 984 labelled questions on a shelf not their own, where it was 337); the integrator ran the tool again on the merged source and the table did not change.

**Doors lane: the small models’ first runs.** No model had answered a door question before lantern-1.24.44’s bench: of 17, the 4B passed 14 and 13 in its two jobs, the 2B 10 and 10, the 0.8B 6 and 2. Both questions that name a PDF’s page by what it is about failed in all six jobs: the instructions showed `LOOK: page <its number>` and never `LOOK: find`, so the models looked at page 1, took out the last page, or asked the person. Lantern now looks in the pages itself for the words that say which page and says where they are with the question (`door.about`), and shows the second LOOK line. The 4B wrote a clip as the list shows it ("mute 1 street.mp4") and was sent back twice; it is read, the name held to the number. The 2B and the 0.8B wrote the change on the block’s first line or inside the guide’s < >; both are read, a first line only when it is written as a line. "sort C by C down" goes back with this sheet’s own line where the sheet is one plain table. The empty cells under a heading are named (asked to fill the Cost column, four jobs filled the Item column). Two reviewers who had not seen the rules written tried them with 724 and 478 inputs; 78 and 31 were wrong and were mended; **the mends after the second were tried by nobody else**. Tested by replaying the six jobs’ rows (`tests/bench_1284.js`, 45 checks; `tests/review6_doors_1284.js`, 11 checks; fixtures `tests/fixtures/door_rows_1284_*.json`): 39 of 128 replies to a change question passed as written, 52 pass now. **No model has answered the new instructions:** the page said with a PDF question, the empty cells named, the second LOOK line and the handed sort line are each a guess at what a small model will do with them, and this version’s run is the first to say. Not tried: a PDF of hundreds of pages in the real tile; the 35B. Changes are in the doors’ own modules (AI_DOORS, AI_DOOR_READ, AI_DOOR_ACT, AI_DOOR_VIDEO, AI_DOOR_SHEET, AI_DOOR_PDF, AI_DOOR_BENCH_DATA); in `tests/ai_doors.js` two checks changed (the sheet’s description has a line more; the PDF question’s prompt now names the page). The fixtures are named `door_rows_1284_<model>_<job>.json`, not `bench_run_*`: three suites and `train/build_data.js` take up every file of that name, and `tests/review3_1236.py` holds each such reply to what 1.24.35 built from it, which a door’s reply cannot be.

**Measure lane: gained and lost between two runs (`tools/compare_runs.py`).** Seen: every version’s bench runs were read by eye, by score ("the 4B 97%, then 93%"), with "one row moving is not a finding" as the only rule. Traced to: no tool paired two runs’ rows. Changed: `python3 tools/compare_runs.py <older log> <newer log>` pairs the rows of two runs of one model by question and prints what was gained and lost, the exact two-sided binomial p for that split (8 and 2 is 0.11, no finding; 9 and 1 is 0.02), both processors with a warning when they differ, and the minutes; it refuses or warns where a comparison would mislead (two models, a file of failed rows only, a cut log, the files the wrong way round). On the saved logs of 1.24.42 to 1.24.44 none of the twelve comparisons is under 0.05: neither 1.24.43 nor 1.24.44 can be said, from these runs, to have moved any model on the questions both versions ask (only two of the twelve pairs ran on one processor). Tested: `tests/compare_runs.py`, 605 checks, among them 568 cases of three reviewers who had not seen it written, all agreeing but six kept with reasons. Not tested: the mends after the third review by a fourth. No module of Lantern changed. `CLAUDE.md`’s bench section has a line for the tool.

**Tested (the integrator).** `npm test` on the merged, bumped and rebuilt tree: **ALL CHECKS PASS, 194 suites** (2026-12-01, a cloud session of 2 processors, about 80 minutes). `python3 tests/browser/farming_e2e.py` (Chromium, not in the whole test): all pass; `tests/browser/ai_doors_e2e.py` is in the whole test and passed. Two lanes had reported the whole test ending with two failures, the second and third PDF review replays running out of a 90 or 120 second wait, and took it for a slow machine. Traced here: those replays read 1.24.39’s page with `git show lantern-1.24.39:site/index.html`, a session’s clone holds only the branches it fetched, and with the branch missing the replay wrote an empty page and waited for it. The integrator’s first run failed the same way; with the branch fetched the whole test passed. Nothing in Lantern or in those tests changed; `agent/LANES.md` now says to fetch it. The manure rule’s figures (120 and 90 days; 131 to 170 F for 3 days, or 15 days and five turnings) were read once more by a separate agent, on Cornell’s copy of 7 CFR 205.203(c) (ecfr.gov refused that agent): they are as the lesson gives them. The Forest Service’s pruning guide did not open for it, so the bleach for a blade (1 part to 9) stands on the content lane’s reading alone. The changelog’s test line and the notes were written after the run; the bundle check, `tests/structure.py`, `tests/lantern_zip.py` and the suites that read the notes were run again on them.

**Not tested.** The 35B (no laptop in a scheduled session). No model has answered anything this version changes: the Lantern Bench run this branch starts is the first. Each lane’s own list of what it did not try is above.

## 1.24.44 — Doors: the AI’s way into what a person has open (a film, a sheet, a PDF) (2026-11-29)

**What was asked.** Adam, 2026-11-29, on what Lantern still needs before its protocol is frozen and a model is trained to it: “I do not really see the seperation between the ai using it or the people besides the ability of each and the ways they may access it”, and then: “we need to add what is necessary for the ai human and lantern to work together to be successful for and with each other is the intent so do what you can to make that happen”.

**What was seen.** An audit of all 48 tiles (`agent/DOORS.md`) for the five ways the AI can reach a tile: make a new thing, look at what is there, change it, compute with it, read from it. Making was there for 13 kinds of thing; computing and reading for most. Looking and changing were almost nowhere: a person with a film on the Timeline, a sheet open or a PDF in front of them could ask Chat about anything except the thing they were working on. Asked to “cut the first 10 seconds off my video”, the model could only describe how, or say it had done it.

**What changed.** A *door*: the AI’s Look and Change into what a person already has open, on three unlike tiles first (Video, Sheets, PDF). Nine modules after GUIDE_VIDEO, all droppable: AI_DOORS, AI_DOOR_READ, AI_DOOR_ACT, AI_DOOR_VIDEO, AI_DOOR_VIDEO_CMDS, AI_DOOR_SHEET, AI_DOOR_PDF, AI_DOOR_BENCH_DATA, GUIDE_DOORS. A tile gets a door by registering one object (`Lantern.aiDoors.add`): how to find the thing that is open, how to say it in a few lines, its command lines, how to try them on a copy and how to apply them.
- *Change.* The model is shown what is open (clips with their numbers and times in seconds; cells with their names and what the formulas give; pages) and writes a block in the shape it already knows, one short line for each change: `MAKE VIDEO EDIT:` (cut, trim start, trim end, keep, remove, move, split, speed, title, fade in, fade out, dissolve, volume, mute), `MAKE SHEET EDIT:` (set, fill, copy, total, sort, insert row, add row, delete rows, clear), `MAKE PDF EDIT:` (delete pages, keep pages, rotate pages, move page, stamp, number pages). Lantern reads each line whole or not at all, tries the lines on a **copy**, and shows the person one true sentence for each and what the thing would then be. **Nothing is changed until the person taps Apply**, and then through the tile’s own Undo (Sheets also keeps the sheet as it was beside it; the PDF tile shows a new copy).
- *Every name and number in a block means the thing as Lantern showed it*, whatever the lines before did: clip 2 is the clip shown as 2 after a move, 10 seconds is what the list showed at 10 after a cut, row 5 is the row shown as 5 after a row above went, page 7 is today’s page 7. The model works nothing out; Lantern follows the changes.
- *Look.* `LOOK: clip 2`, `LOOK: A1:D20`, `LOOK: =MAX(C2:C9)` (Sheets works it out), `LOOK: find wiring diagram` bring more of the thing to the model before it answers. A question about the thing gets what is open with it and no MAKE tool; under the answer Chat says the AI read it from what Lantern showed and that the reading is not checked.
- *Said by rule, with no model call:* nothing is open (“No video is open in the Video tile. I have changed nothing. …”); a track is locked in the Video tile.
- *A plan is for the thing as it was when the plan was made.* Changed since by hand or by another plan, or another thing open: the tap changes nothing and says why. Lines that would change nothing have no Apply. A plan not yet applied is shown again when the person comes back to Chat. A reply that says the change is made and holds no block is asked for the block once; if none comes, Lantern says under it that nothing was changed.
- *Lantern Bench:* 34 questions (17 in each set), each with a stand-in film, sheet or PDF opened for that question only, graded on the whole result (what was asked, and nothing beside it) or, for a question about the thing, on what the answer says of it. They are kept in `Lantern.aiBenchAdded`, beside the 300 questions and not among them (`Lantern.aiBench.questions(set)` is a whole set): twelve earlier reviews hold every bench question against an earlier Lantern, and go on holding exactly those 300. A set’s run is 17 questions longer.
- *Hooks added to big modules,* each one line or a few: `Lantern.chatSystem` functions marked `every`, `Lantern.chatVouch`, `Lantern.chatShown`, `Lantern.CHAT.prevQuestion`, a Chat tool with no label (its `init` only), `Lantern.assistGiven`, `Lantern.aiBenchSetup`, `Lantern.aiBenchAdded`, `Lantern.aiActReads`, `unlisted` actions. Also mended on the way: Enter in the PDF tile’s password box did nothing (`go1.onclick is not a function`); Chat labelled its own rule’s answers “From the AI’s own knowledge”; the note for blocks left unread said “the station” of any whole block.

**The reviews.** Five agents that had not seen the doors written, each with inputs of its own, right ones above all; each after the first tried the mends made for the one before.
- *Review 1* (jsdom; `tests/fixtures/review1_doors_1244.json`): 348 questions, 604 blocks with the result worked out beforehand, 117 LOOK lines. It found 115 questions read wrongly (ordinary requests taken for the door’s, and the door’s missed), 106 blocks and 30 LOOK lines. Mended: which question is a door’s was rewritten (the thing must be named, a verb must govern it, and other senses of the words are left alone); the reader made strict; times, rows and pages made to mean the thing as shown; speed changes a clip’s linked sound with it; a formula written without its = sign is given it, and said.
- *Review 2* (the real tiles in Chromium, and the bench’s graders; `tests/fixtures/review2_doors_1244.json`): 121 scenarios, 32 wrong; 404 replies to the 34 bench questions, 101 graded wrongly. Mended: an older plan tapped after a newer one changed the wrong clip and the wrong cell and said Done (a plan now holds a mark of the thing as it was); locked tracks were cut; the Sheets tile’s Undo took a cell typed by hand with Chat’s change; the plan was lost on leaving Chat; a false “Done!” stood; a second numbering was printed over the first unsaid; a locked PDF came out unlocked unsaid; a bold cell made a row of numbers a heading; “the last 3 seconds” took 10 where music played on past the picture; sort by column A, “rotate pages 2 90”, “all” after a page went, “the title” were refused. Every grader was rewritten: a change is held to the whole result, a question to what is said of the thing asked about.
- *Review 3* (the build mended after the first two; `tests/fixtures/review3_doors_1244.json`): 356 questions, 702 blocks, 56 LOOK lines, 368 bench replies, 49 scenarios. It found 35 questions read wrongly (a bed sheet, hair clips, “my other video”), 98 blocks and 3 bench replies. Mended: “all even pages” meant every page; `set A6 To pay` typed “pay” and a typed dash became a hyphen; “Z to A” was passed over; `delete rows last` took out row 2000; a sort that broke a running balance was accepted; `stamp page 3 with "DRAFT"` put the whole of it on every page; a repeated line was refused, done twice or said twice by the three doors (now one rule: done once, and said); rows are followed through a sort; a fade stays at the film’s end when its clip is moved; Apply after a visit to the Sheets list failed and left a copy behind; an answer in plain words stood with nothing under it; a refusal came back with all fourteen lines.
- *Review 4* (the build mended after the third; `tests/fixtures/review4_doors_1244.json`): 1,551 blocks, 90 LOOK lines, 54 Chat scenes, 24 scenarios in the real tiles. 318 blocks differed, 181 of them wrong readings accepted. Mended: the page-list reader, rewritten (“the second to last page” had been pages 2 to the last, “page one” no page, “2+3” page 2 onwards, “all pages 5-10” every page, “even pages 2-6” both, “from page 3” page 3 alone); degrees beside a turn’s word (“270 degrees clockwise” had been a quarter turn right); a stamp’s last word (“Carried over” had stamped “Carried”); words to type that begin with a bracket or with “to” (“to be confirmed”), and words with cell-like names in them (“M4 and M6 bolts” had been split into two cells); a formula typed beside a sorted table (it named the rows as shown, three rows away from its own); two sort columns; “oldest first” of a column of ages; “speed up by 50%” (had been half speed); a title’s length written before its time; `move 4 after 1`; “the last clip” after a clip was removed (now the last as shown); a title left over black said to be “over what plays there now”; a title after a removed clip left behind its picture (it now moves up with it, and that is said).
- *Review 5* (the build mended after the fourth; `tests/fixtures/review5_doors_1244.json`): 1,016 blocks, 35 LOOK lines, 15 Chat scenes, 6 scenarios in the real tiles. 176 blocks differed, 115 of them wrong readings accepted (33 of those it marked debatable). Mended: “all 12 pages” read as page 12; an aside in brackets joining the list (“delete pages 3-4 (2 pages)” took out page 2 as well; a file’s name in such an aside is now checked against what the line names); “after 3 but before 7”, “the last but one”, “pages 1-3 and the even pages”; a stamp that swallowed its line (“DRAFT on page 2 of my PDF” across every page); `remove the title "The band"` taking out the clip band.mp4; “change A3 from Rope to Twine” typed into a cell that held something else; `set A8 Total B8 228`; a cell emptied after a sort said under the wrong name; a wrong length before a clause of advice left unmarked. **These last mends have been replayed against review 5’s own inputs but not tried by a sixth reviewer** (the queue’s first item, with the small models’ rows).
Every input of the reviews is replayed by `tests/review_doors_1244.js`; where Lantern does otherwise than a reviewer wanted, the input is kept with its reason in `tests/fixtures/review_doors_1244_keep.js`.

**Tested.** `tests/ai_doors.js` (jsdom, a scripted model): which question is a door’s, the reader, every command’s result as numbers, what goes back, Apply and its refusals, LOOK, Chat’s own lines, the bench’s questions through the bench’s path. `tests/review_doors_1244.js`: all the reviews replayed. `tests/browser/ai_doors_e2e.py` (Chromium): a film made by ffmpeg on the Timeline, a sheet in Sheets and a PDF in the PDF tile, each changed by asking in Chat with a stand-in model; nothing changed before Apply; the tile’s Undo; leaving Chat and coming back; an older plan refused; a locked track; a false Done. `npm test`: ALL CHECKS PASS (190 suites, 2026-11-30). The whole run before it failed two: `tests/music.js` holds the exact list of the kinds of thing the AI makes and had not been given the three doors (corrected in the test); and the Kit suite, because the session’s disk had 18.4 GB free where the kit’s offer of the 35B wants 18.5 (it passes with the disk cleared; nothing in Lantern changed).

**Not tested.** The mends made after the fifth review have not been tried by another reviewer: each review found new wordings read otherwise (318 of 1,551 blocks in the fourth, 176 of 1,016 in the fifth), so more will be found. **No model has answered a door question yet**: every reply in every test and review was written by hand or by a reviewer playing the model. The first measurement is the Lantern Bench run this branch starts on GitHub (the 0.8B, the 2B and the 4B), and the 35B on Adam’s laptop after it; the lines and the prompt will change with what those rows show, so the doors’ block is **not yet part of the protocol to freeze**. Nothing was played or rendered: fades, blends, titles and stamps were read as data, not looked at. Not tried: a workbook of several sheets, touch, a narrow screen, a film of hours. How the plan reads to a person, and whether Apply should ask at all for a small change, are Adam’s to judge (`agent/QUESTIONS.md`).

## 1.24.43 — The Video tile: films edited on the device as Premiere Pro edits them (2026-11-27)

**What was asked.** Adam, 2026-11-26: "Lantern should have a video editor like adobe does" (after 1.24.40 and 1.24.41 did Acrobat Pro's work and 1.24.42 Photoshop's). Before this, Lantern could not open, cut or write a video at all.

**What changed.** A new tile, Video, of 44 modules (VIDEO_*, GUIDE_VIDEO), all droppable, nothing sent anywhere. Pictures are decoded and encoded by the browser's own WebCodecs; every container is read and written by Lantern:
- *Files.* MP4, MOV and M4V (ISO base media: edit lists, composition offsets, fragments, PCM in MOV in either byte order), WebM and MKV (Matroska: laced blocks, unknown-size clusters, CodecDelay, DiscardPadding, PCM), AVI (Motion JPEG and PCM, extensible formats too), WAV, MP3, M4A, FLAC, Ogg, and stills, read where they lie (never copied); each picture found by its presentation time, so B-frames and edit lists show the frame ffmpeg shows. Written: H.264 MP4 (AAC where the browser encodes it, else Opus, said before and after), H.264 MOV with 16-bit sound, VP9 or VP8 WebM with Opus (with a SeekHead, so players seek without reading it all), Motion JPEG AVI with PCM (which needs no video encoder, so every browser can make it), animated GIF (exact for 256 colours or fewer), WAV, a frame as PNG or JPEG, every frame as PNG in a .zip, captions as .srt.
- *Editing.* Sequences with V1 to V3 and A1 to A3 (Add Track for more); linked picture and sound kept together through every trim (Ripple, Rolling, Slip, Slide, Rate Stretch from either end), Q and W, Lift and Extract, Ripple Delete (of clips apart, or of a gap clicked on the Timeline); sync-locked tracks moved only where nothing lies across the edit (said when one is left); the Source Monitor with In and Out and Insert or Overwrite on the targeted tracks; the Program Monitor at Auto, full, 1/2 or 1/4; J K L; drop-frame timecode shown as Premiere shows it; nesting (a nested clip plays its sequence's sound; double-click opens it); markers; Speed/Duration with Reverse and **Maintain Audio Pitch** (WSOLA); **Time Remapping** (the picture's speed keyframed; its sound at the clip's speed, as in Premiere); frame holds; Scene Edit Detection; Synchronize by sound; Undo and History (the playhead and the track buttons left as they are).
- *Effects, colour, titles, sound.* About 50 video effects with keyframes (Linear, Ease, Auto Bezier, Hold; kept through cuts and trims); masks on Opacity and on any effect, **tracked forward** by matching the patch inside (a face blurred and followed); **Warp Stabilizer** (Position, and Position, Scale, Rotation; Smooth Motion or No Motion; Auto-scale); effect presets; transitions chosen on the Timeline and changed in Effect Controls (kind, length, alignment, direction, border); Lumetri Color (Basic, Creative, Curves, Color Wheels, HSL Secondary, Vignette, .cube LUTs as ffmpeg's lut3d applies them, Resolve's form too) and Lumetri Scopes; Ultra Key and the other keys; titles and Essential Graphics on a free track; captions in and out (SubRip, WebVTT with its character references) and burned in; sound effects (EQ, filters, compressor, limiter, gate, delay, reverb; keyframed); resampling with a Kaiser-windowed sinc (distortion about 100 dB down); 5.1 folded to stereo by ITU-R BS.775; the Audio Track Mixer with each track's meter; loudness by ITU-R BS.1770 with true peak, normalised on export and measured again after the limiter.
- *Exchange.* Projects saved and opened (.lvproj, plain text, with a name), CMX 3600 EDL (01:00:00:00 in the sequence's own timecode, dissolves with FROM and TO, B events, M2 speed) and Final Cut Pro 7 XML (links, transitions, titles as Text generators, Time Remap, names with any characters) both ways.
Against 65 things from Adobe's Premiere Pro user guide it does 34, part of 15, not 8; 8 need Adobe's servers or trained models (a PDF to Adam, "Lantern and Premiere Pro").

**What the reviews found and what was mended.** Two agents that had not seen it written tried the build: review 1 (files and arithmetic, 1,061 checks against ffprobe and ffmpeg, NumPy and SciPy, EBU Tech 3341, the RBJ cookbook, SMPTE 12M) found 69 failures; review 2 (as a person uses it, 549 checks in Chromium, exported files decoded by ffmpeg) found 54. Mended: Q, W and Speed/Duration with Ripple moved later clips twice; Rolling, Slide and Rate Stretch left the linked sound behind; ripple trims laid clips over a clip across the edit on another sync-locked track; Ripple Delete of clips apart swapped them; a slide next to a gap landed on the clip beyond; a cut gave the right halves the left halves' link (Shift+Delete took both); keyframes on Ease and Auto Bezier changed shape at a cut, and a fade went flat; MOV with little-endian 24-bit, 32-bit and float sound played as noise; Matroska PCM and extensible AVI PCM had no sound; 5.1 lost its centre; nested clips were silent; EDLs at 23.976 and other non-drop rates were 3.6 s off the hour; a Resolve .cube was garbled; the Video Limiter was replaced by the sound limiter of the same name; FCP XML broke on "&", had no links, dropped clips joined by a transition and lost speed; keyed sound effects ignored their keys; the resampler's distortion (-65 dB) and aliasing (-46 dB); long audio transitions dipped; new mattes, bars and titles overwrote the edit; Select All and Delete took locked tracks' clips; drops to V2 put the sound over A1; the Source Monitor's drag ignored In and Out; Undo moved the playhead; transitions could not be chosen or changed; the export's Opus note was overwritten and its loudness target missed in silence; a new project showed black. On the mended build 5 checks of 1,610 fail, each kept with its reason in tests/review_video_1243.py.

**The second round.** Two more agents tried the mended build: review 3 (the newest parts' arithmetic: Time Remapping, Maintain Audio Pitch against ffmpeg's atempo, masks, Warp Stabilizer against known moves, a fuzz of about 13,000 edits, EDL and XML read by OpenTimelineIO; 269 checks) found 38 failures; review 4 (the tile as a person uses it again, 270 checks in Chromium) found 27. Mended: titles, mattes, stills and frame holds could be trimmed to nothing or less; linked picture and sound came apart under a plain trim, a rolling edit beside a gap and a slide next to another linked clip (the Timeline's linked edits are now one place, `trimLinked`, `rollLinked` and `slideLinked`, every clip moved by the least any can go: 18,000 such edits fuzzed in `tests/video_algos.py` part none); Q and W left the linked sound and a sync-locked music track whole when only V1 was targeted (the same frames now come out of every sync-locked track, as Adobe's trimming page says); an Alt-clicked half took its partner with it to Delete and Copy; Duplicate overwrote the clip after it and Ctrl+Shift+/ did nothing (it now inserts, and says what moved); a Ripple Edit tool's note was wiped; Shift+D was two Undo steps; Esc to stop tracking also deselected; the resolution box and the default-duration boxes did not follow the menu and Undo; a transition could be typed longer than its clips, and one left by Ripple Delete faded the start in from nothing; Maintain Audio Pitch drifted the two channels apart, blurred harmonics (an 8-sample search) and put sounds half a window early when slowed; Time Remapping lost each frame's source under head trims, ran a tail past its media, was doubled by Rate Stretch and froze the last frame when sped past the end (the clip is now shortened there, and said); keyframes stayed where they were under Rate Stretch and Speed/Duration; the export's true peak reached +0.1 dBTP (now measured and held under -1 dBTP); a cut could tie four clips into one link; EDL dissolve events overlapped (OpenTimelineIO refused the file), and EDL and XML lost frame holds, Dip to White, fades at a free end and Time Remapping (kept now by M2 000.0, LANTERN comments, start-black and end-black, an average speed); mask tracking never followed a move under a pixel a frame (now to a fraction of a pixel, against the patch where tracking began); WebVTT was written without &amp; &lt; &gt; and read emoji references wrong; Smooth Motion bent a steady pan at a clip's ends, and No Motion drifted 9 px on a shake that was only a shift; an Amplify Hold ramped through the frame before its key; a WAV's channel mask was ignored (4.0 and 2.1 folded wrong); signed 8-bit MOV sound was read as unsigned; a one-frame clip sped up could show source past its media's end; the export's Opus note said every editor reads Opus (Premiere Pro does not). On the mended build 10 of the second round's 538 checks fail, each kept with its reason in `tests/review_video_1243.py`: three fuzzes that copy the Timeline's old way of trimming linked partners (the new way, fuzzed in `tests/video_algos.py`, parts none); two where the review's harness hands the mixer a WAV's samples without its channel mask; two judgements (a keyed filter's results mixed between its keys rather than swept; a ripple a sync-locked track cannot take leaves that track and says so); white noise 1.1 dB quieter at 133% with Maintain Audio Pitch (ffmpeg's atempo 0.5 dB); a centred dissolve held to 240 frames, twice the shorter clip, where the review wanted 120; and a clip's colour 8 levels from the review's as this browser decodes the file.

**Tested.** `tests/video_algos.py` (128 checks: every reader against ffprobe, the writers through ffmpeg, timecode, edits, the Timeline's linked trims, rolls and slides fuzzed (18,000 edits), keyframes, the mixer and its resampler, Maintain Audio Pitch in level and in time, Time Remapping, nested sound, keyed Amplify with Hold, a WAV's channel mask folded against ffmpeg's, loudness against ffmpeg's ebur128, LUTs against lut3d, blurs against SciPy, EQ against the cookbook, Warp Stabilizer's motion against known moves, EDL, XML and captions both ways with holds, named transitions, fades and WebVTT's escapes); `tests/browser/video_tile_e2e.py` (47 checks in Chromium, by mouse and keys, exports decoded by ffmpeg, a mask tracked, a shaky clip held still, a preset, Time Remapping); `tests/review_video_1243.py` (the four reviews replayed: 2,148 checks, the 15 kept failing each with its reason); `npm test`: every suite (187), ALL CHECKS PASS. The library's surety table checked afresh (`node tools/calibrate_catalog.js`): unchanged. One food question the library's second review kept as a safe miss, "How long can cooked rice be kept for the next day?" (A46), now finds a sure passage in the Perishables lesson and is handed it, as the Video guide's words changed how rare the question's words are across the lessons: taken out of that replay's kept list. The Video guide said "hide" twice, which made "How do I tan a hide?" find trigonometry again (`tests/lesson_search.js`, as in 1.24.42); it now says "blur a face so it cannot be known" and "keep the moving edges out of sight".

**Not tested.** Premiere Pro itself, DaVinci Resolve and Final Cut (not here; OpenTimelineIO's readers stood in for them in review 3): "as Premiere" rests on Adobe's user guide and keyboard shortcuts, the ISO, Matroska and RIFF specifications, ffmpeg and ffprobe, and published formulas; Lumetri's and Ultra Key's arithmetic is Lantern's own (Adobe has not published theirs). A real drag from the desktop, a Mac's keys, real touch, hours-long projects (a project's sound is held in memory, about 23 MB a minute), a phone's own browser, Firefox and Safari (which decode and encode less), and how the pictures look and the sound sounds to a person (Adam's to judge).

## 1.24.42 — The Photo tile: pictures edited on the device as Photoshop edits them, and Photoshop's own files kept (2026-11-26)

**What was asked.** Adam, 2026-11-26: "Lantern should also offer the same for photoshop" (after 1.24.40 and 1.24.41 did it for Acrobat Pro). Before this, Lantern had no picture editor (Draw makes diagrams): of 57 things from Adobe's own Photoshop user guide it did none and 7 in part.

**What changed.** A new tile, Photo, of 53 modules (PHOTO_*, GUIDE_PHOTO), all droppable, nothing sent anywhere:
- *The picture and its History.* Layers of pixels, adjustments, words, shapes and fills; masks, clipping, locks, 27 blending modes; **groups** (nested, shut or open, Pass Through or any other mode, with opacity and a mask); every change one step, 50 kept and always the picture as opened (the History Brush paints from it); the chosen layer kept through Undo; a greyed step clicked goes forward to it.
- *Files.* PSD/PSB read and written per Adobe's specification: layers, groups (section records), masks, modes, opacity, clipping and the plain adjustment layers (Levels, Curves with Photoshop's "Crv " part, Hue/Saturation, Brightness/Contrast, Invert, Posterize, Threshold, Selective Color) both ways; 16- and 32-bit documents with their layers (Lr16, Lr32; 32-bit ZIP with prediction); the flattened picture over white where see-through, as Photoshop keeps it; Mac Roman names. TIFF read (none, LZW, Deflate, PackBits, tiles, planes, 1 to 32 bits, the horizontal predictor at 8 and 16 bits and the floating-point one at 32) and written (LZW). PNG, JPEG, WebP, GIF (animated: each layer that shows), BMP, SVG, PDF; resolution kept through PNG (pHYs), JPEG (JFIF), BMP, TIFF and PSD. Camera details shown, never saved.
- *Tools.* Marquee, Lasso, Polygonal Lasso (Backspace takes back a corner, Esc drops them), Magnetic Lasso (the cheapest path along the strongest edge near the pointer, Mortensen and Barrett's intelligent scissors), Magic Wand, Quick Selection, Move, Crop and Perspective Crop, Eyedropper, Ruler, Brush, Pencil (hard-edged), Eraser, Clone Stamp, History Brush, Spot Healing, Healing, Patch, Red Eye, Content-Aware Fill (PatchMatch), Dodge, Burn, Sponge, Blur, Sharpen, Smudge, Gradient, Paint Bucket, Type, Shape (with eight custom shapes), Pen and paths, Hand, Zoom, Quick Mask; Free Transform with distort and perspective; a Swatches panel.
- *Adjustments and filters.* Levels, Curves, Brightness/Contrast, Exposure, Vibrance, Hue/Saturation, Color Balance, Black & White, Photo Filter, Channel Mixer, Selective Color, Invert, Posterize, Threshold, Gradient Map, Desaturate, Equalize, Auto Tone/Contrast/Color, Shadows/Highlights, Match Color, Replace Color; 39 filters (Lens Blur: a round or six-bladed iris in linear light, lights that bloom; Smart Sharpen: Richardson-Lucy deconvolution of a Gaussian or lens blur), Liquify, Lens Correction; Content-Aware Scale (seam carving), Merge Exposures (exposure fusion), Stack Mode; layer styles: Drop Shadow, Outer and Inner Glow, Stroke, Inner Shadow, Bevel & Emboss, Satin, Color, Gradient and Pattern Overlay. Against 57 things from Adobe's Photoshop user guide it now does 36, part of 14, not 4 (3 need Adobe's servers).
- *Actions and Batch* (a zip back); the menus, keys and boxes as Photoshop's; a box holds the picture until OK or Cancel; a picture dropped anywhere on the tile opens, or comes in as a layer, and is never left to the browser.

**What the reviews found and what was mended.** Two agents that had not seen it written tried the build: review 1 (files and arithmetic, 455 checks against psd-tools, ImageMagick/libtiff, PIL, SciPy, OpenCV, scikit-image) found 37 failures; review 2 (as a person uses it, 274 checks in Chromium) found 38. On the mended build: review 1 455 checks, 5 failing; review 2 274 checks, 3 failing; each kept with its reason. Mended: Auto Tone/Contrast/Color did nothing from the menu (the command's settings were read as the clip fraction); Photoshop's own 16- and 32-bit files opened without their layers; 16-bit predicted TIFFs opened as noise and float-predicted ones black; 32-bit ZIP-predicted PSD layers; Linear Dodge was the browser's "lighter" (too bright under 100%, and made half-clear layers solid); the flattened PSD picture over white, both ways; a layer's off-canvas pixels and groups lost on save; Curves without its "Crv " part; hidden layers in an animated GIF; resolution lost through PNG and JPEG; Expand and Contract half a pixel short; Hue/Saturation's master lightness and saturation, Colorize and legacy Brightness/Contrast put in the order psd-tools found in Photoshop's files; New on the start screen threw; boxes were not modal (a brush stroke folded a preview in); a double-click never renamed a layer; Delete with nothing selected emptied the layer; a ticked box or slider took the keys away; a tool key mid-stroke lost the stroke; the tool column cut off on a 1366 x 768 laptop; Undo changed the chosen layer; edited words took the bar's size and colour; Free Transform lost on choosing another tool, and its boxes kept old numbers; Quick Mask with nothing selected started empty; Ctrl+Shift+Alt+W, Alt/Ctrl+Backspace and Esc on a menu did nothing; the History Brush after 50 steps; undone steps could not be clicked; Shift+Alt before a marquee drag; a ratio crop dragged up and left; a cancelled preview's "made into pixels" note; Straighten left empty corners; a phone's Filter menu ran off the screen; History named "Hue Sat" and "Gaussian"; a cancelled new adjustment layer stayed; a mask from the selection left the selection; Quick Selection's first stroke added to an old selection; B twice changed tools (Shift+B does, as Photoshop's default); the first new layer was "Layer 2". Kept failing with their reasons (tests/review_photo_1242.py, which replays all four reviews): groups now open as groups (a check written for the old way); colours of nearly clear pixels move up to 6 levels (the browser's canvas; said in the guide); a point expanded by r reaches r beyond its edge (the review's disc rule disagrees with its own edge rule); no special Background layer (said in the guide); a click above moved words; a sweep that moves only Replace Color's Fuzziness (which changes nothing, as in Photoshop).

**The second round.** Review 3 (the newest parts, 425 checks against psd-tools' reader and compositor, libtiff, PIL, tifffile and SciPy, with .psd files written by hand from Adobe's specification) found 19 failures on the mended build. Mended: a Pass Through group under 100% or masked made half see-through pixels under it more solid (now mixed in premultiplied colour); a layer clipped to a soft-edged layer showed the base's colour round the edge (clipping groups now composed on the base's colour taken as solid, then given its transparency, as psd-tools and Photoshop do); a flattened .psd with a saved selection opened see-through (psd-tools' rule now: Mtrn, a negative layer count, or extra channels not named as selections); 32-bit transparency and masks went through the colour curve; a colour range's Lightness in Hue/Saturation moved near-greys fully (psd-tools' fit now: scaled by how saturated the pixel is); Inner Glow and Bevel at size 0; a camera JPEG's resolution in EXIF; a 32-bit TIFF with the plain predictor; Vivid Light's pure black or white source (psd-tools pins it against Photoshop's renders: the source wins); Undo reopening a group shut by hand. 1 kept failing: a 32-bit float reads differently from a TIFF (as libtiff does) and from a .psd (Photoshop's linear light), and reviews 1 and 3 each hold one of the two; which a float TIFF from Photoshop should follow is a question for a Photoshop. Review 1's three Vivid Light checks are kept failing for the same render evidence. Review 4 (as a person uses it, 289 checks in Chromium) found 48 failures on the mended build. Mended: a box held the picture but not the menus, the History and Layers panels or a second box (one guard now: nothing else runs while a box is open or a Free Transform is under way, and Enter OKs a box wherever the click was; a refused new adjustment layer no longer undoes the last step on Cancel); with a group in the picture, turning, flipping and straightening refused (groups keep, their masks turn); Free Transform's preview hiding kept in History, its Enter transforming the layer chosen at the end, typed numbers dropping a drag, and Free Transform on a group; Ctrl+Z mid-stroke; nine tools threw with a group chosen and six left the keys dead (a tool that cannot work now says why and leaves nothing half done); Merge Visible dropped hidden layers inside a shown group; Redo did not choose the layer it brought back; Lantern's 40 px buttons overlapped the tool column; centred and right-aligned words could not be clicked; Straighten took a line drawn on another picture; Undo shut a group opened by hand; a drop on the start screen opened twice; B now gives the tool last used in its group. 7 kept failing with reasons: checks written for commands running during Free Transform (nothing runs then); a 1-level rounding in Merge Group at 50%; the foreground colour while words are edited (review 2 asks the opposite); Invert's dots (review 2's replay finds it by them); B and the Pencil. In all, the four reviews replayed on this build: 1,451 checks, 28 failing, each kept with its reason in `tests/review_photo_1242.py` (review 1: 8; review 2: 12, of which 8 are one check laying the shapes out three a row so that the eight new custom shapes fall below its 300 px picture; review 3: 1; review 4: 7).

**Tested.** `tests/photo_algos.py` (81 checks: SciPy's blurs, Lens Blur, Smart Sharpen and distance transform, PIL's resampling, OpenCV's perspective, psd-tools reading Lantern's .psd with groups and composing the same picture from its layers, Selective Color as psd-tools reads it, the four new adjustments' rules); `tests/browser/photo_tile_e2e.py` (80 checks in Chromium, by mouse and keys: groups, the Magnetic Lasso, Swatches, a custom shape among them); `tests/review_photo_1242.py` (all four reviews replayed: 1,451 checks, every failure kept with its reason); `npm test`: all 184 steps pass (ALL CHECKS PASS, 69 minutes). The library's surety table written afresh (`node tools/calibrate_catalog.js --write`): one of 984 labelled questions ("How do I clean rust off my tools?") now finds no shelf where it found a wrong one. The Photo guide's "the eye shows or hides a layer" and "paint black to hide" made "hide" as common among the lessons and guides as "tan", and "How do I tan a hide?" was given trigonometry again (`tests/lesson_search.js`); the guide now says "the eye turns a layer on or off" and Photoshop's own "black conceals, white reveals".

**Not tested.** Photoshop itself, GIMP, Krita and Photopea (not here): "as Photoshop" rests on Adobe's file format specification, psd-tools (reverse-engineered from Photoshop's files), ImageMagick and published formulas. A real drag from the desktop, a Mac's keys, a pen's pressure, real touch, a printer, and how a picture looks to a person (Adam's to judge). 

## 1.24.41 — A PDF's maker's limits said, and the work done as the person asks (2026-11-26)

**What was asked.** A PDF can say its maker asked that it not be printed, copied, changed, commented on or filled in. 1.24.40 opened such a PDF as any viewer does and said what its maker asked, then asked the person once before printing it or before each kind of change ("Do it anyway, in a new copy?"). Adam was asked which way Lantern should go (to keep asking, to obey as Acrobat does, or to say so and do it), and answered (2026-11-26): "say so and do what the person wants."

**What changed.** The PDF tile asks nothing. The first time a tool does what the maker asked not be done (a stamp, a page turned, a comment, a field filled, the lock taken off, printing), a line under the toolbar says it: "Its maker asked that this PDF not be changed; done as you asked, in a new copy." It stays while that PDF is open, and goes when another is opened. What the maker asked is kept with the PDF as it was opened, so printing a changed copy (which carries no lock) still says it. "Take the lock off" no longer needs the owner's password for a lock with limits: it says so and takes it off. The PDF that was opened is never changed; every change is a new copy, as before. The tile's help says the same.

**Tested.** `tests/browser/pdf_tile_e2e.py` (85 checks, 0 failed): on a PDF locked by its owner against everything, a stamp and a print go ahead with no question, the line says both, and opening another PDF clears it. `npm test`: ALL CHECKS PASS (181 steps). **Not tested:** a real printer.

## 1.24.40 — The PDF tile: a PDF read, found in, measured and printed as in Acrobat, and changed as Acrobat Pro changes one -- pages, combine, stamps and Bates numbers, forms filled and made, comments, signatures, its own words, passwords, redaction, export, compare, a smaller file (2026-11-25)

**What was asked.** Adam, 2026-11-25: "make lantern so that it can perform everything acrobat pro does as much as is possible". 1.24.39 read every PDF as a viewer does; this is the rest of the plan's first two steps, and part of its third, in one tile. Everything runs on the device with no internet, in Lantern's own code (ES5, no library), and every change makes a new copy: the PDF opened is never changed.

**What changed.**
- *The PDF tile (PDF_VIEW, new; GUIDE_PDF).* A PDF's pages one after another as they look, drawn only near the screen; zoom, fit width, go to a page; find words, every place marked on its page; links that work; print every page as it looks (comments meant for print); read a page aloud; Save, and Undo back through twelve changes; "Read in Text Reader" hands the PDF over (Text Reader takes it as it opens). A PDF with a password asks for it in the page. What its maker asked (no printing, no changes ...) is said, and a tool that would do it asks first, once for that PDF (as printing does; Adam's question).
- *Side panels (PDF_VIEW_PANELS).* Pages (small pictures), Bookmarks, Layers (each to show or hide), Form (what was typed), Comments (each going to its page), Details (who made it and when, page sizes in mm and inches, the lock).
- *Measure (PDF_MEASURE).* Length, perimeter and area on a drawing: to the scale the PDF carries when its maker wrote one (a viewport's measure dictionary), else a scale set across a known length ("900 mm", "12 ft"), else as printed on the paper.
- *Writing a PDF (PDF_EDIT_CORE).* The base of every change: the objects the kept pages need copied once each and numbered afresh, links and bookmarks to dropped pages dropped, the document's details kept; written unlocked unless a lock is asked for; and only what the new file reaches from its catalog is written -- anything copied and then left out (a page's old drawing, a script taken off) is written as nothing, so it does not stay in the file.
- *Pages and Combine (PDF_EDIT_PAGES).* Turn, delete, move, crop pages, add a blank one; save picked pages as a PDF of their own; split into parts. Combine PDFs and pictures (a photo, a scan: each a page), each file with a bookmark at its first page and its own bookmarks under it; forms, comments, layers and links come along.
- *Stamp (PDF_EDIT_STAMP).* Page numbers ("Page {n} of {N}"), Bates numbers (a prefix and a running number, one a page), a header or footer ({date}, {file}), a watermark across the middle, upright on the page as it is seen even when the page is turned, in Helvetica.
- *Fill in, comment, sign, flatten (PDF_EDIT_FORMS, PDF_EDIT_ANNOT).* A form's fields become boxes to type in on the page; the answers are written with a drawing of each, so any viewer shows them (no viewer has to redraw them). Comments as Acrobat makes them: a note, a text box, highlight, underline, strike-out, box, circle, line, pen, stamp (APPROVED, DRAFT ...), each with its own drawing. A signature drawn with a finger or the mouse, or a name typed, placed where it goes: a picture of a signature, as Fill & Sign makes, not a certificate (said in the tile and the guide). Flatten makes answers and comments part of the pages. A field with no drawing of its own is drawn as viewers draw one: a ticked box as its letter of ZapfDingbats (read as a tick), a list box with its choices, the chosen ones on a band, a comb field a letter a cell.
- *Words Helvetica cannot show (PDF_EDIT_CORE).* In a changed line, a text box, a field or a stamp, a letter beyond Windows' set (an ohm sign, a less-or-equal) is drawn as Lantern spells it (Ohm, <=) and marked with what was typed, so a search, a copy and reading aloud give it as typed; Edit text says so.
- *Edit text (PDF_EDIT_TEXT).* A line of the PDF's own words changed: tap it, type it as it should read. The old words are taken out of the page itself (found and copied no more, not covered), the new written where they stood, in Helvetica at their size in black, and nothing else on the page moves -- words shown each way a PDF shows them (Tj, TJ with its spacing, the ' and " operators) keep the place the next words start from. Words far apart on one line (two columns, a label and a value across the page) are changed apart; a turned line (a vertical label, a landscape page's) keeps its direction and size, and is a line of its own; the old words' /ActualText goes with them. A line drawn from a part the page borrows (a stamp, a form's drawing) is refused and said: cover it with a text box.
- *Make form (PDF_FORM_MAKE).* A PDF made into a form, as Prepare Form does by hand: boxes to type in (one line or several), tick boxes and lists to choose from, dragged where they go and named, each with a thin grey edge seen on screen and on paper (kept when filled in). Names must differ, and may hold no full stop. Any viewer fills them in.
- *Reduce size (PDF_COMPRESS).* The pictures inside kept no sharper than chosen (72, 150 or 300 dots an inch, by the page's size) and packed as JPEG; a picture already small or that would not shrink left as it was; lines and words never touched. A 4.5 MB two-page scan: 0.28 MB at 150, 0.13 MB at 72.
- *Bookmarks & links (PDF_EDIT_MARKS).* A bookmark added at the page shown, the PDF's own renamed, moved or removed; a link drawn over part of a page, to another page or a web address.
- *Protect (PDF_PROTECT).* A locked copy: AES-256 (PDF 2.0, revision 6), a new random key each time from the browser's own random numbers; a password to open it, and what a person who opens it may do, with an owner's password to change those. Limits without an owner's password are refused (the password to open it would take them off). A lock is taken off once the PDF is open with its owner's password, or has no limits.
- *Redact and remove hidden information (PDF_REDACT).* Marks dragged, or words found -- the whole word a find is in ("555-0143" in "918-555-0143"), each placed where its own letters are drawn, along the run's own direction: a vertical label, a raised word, upside down, a landscape page, a Type 3 font, Chromium's sideways letters. A page with a mark becomes a picture of itself at 200 dots an inch with black boxes burnt in, its old drawing and comments not in the new file; its other words are written invisibly letter by letter where each was, each stretched to its own width by its own matrix, Windows' letters by Adobe's widths and the others in a font of Lantern's own name with its widths (so pypdf, which does not apply Tz, and pdfminer, which takes Helvetica's widths for a font named so, read them whole too), so a search, a copy and a reader find them as before, words split where the page split them; a word a mark reaches into, or holding a word looked for, is left out, and so is a letter outside the page as seen; letters Windows' set has not (Greek, an ohm sign) are kept as themselves, by name, not as question marks. Words looked for are found however they are written: capitals or small, accents or none (a Greek capital is written without its accent), the Turkish dotted and dotless i, a ligature (fi, ffi), an accent written as a letter of its own, and a word broken at a line's end by a hyphen -- in any column of a page in columns, at its own hyphen (Ashworth-Bramley), at a column's foot and the next column's head, or on a turned label -- both halves marked: the column is found from where the lines at the word's own heights start runs (the line's own edges first, nearest first); only the column's own next line (the word's size, its line's pitch, not running across into the next column) finishes it -- or, at a column's foot, the head of the next column of the same part of the page --, centred, right-set and hanging-indent lines too; a dash after a space ("10 -"), a short line before a capital (a paragraph's end), or a list of prefixes one a line, is not a break. Links no mark touches are kept; but with words looked for, a link holding one (its address decoded first) is dropped on every page, the PDF's own names for its places are renamed (the bookmarks and links that go to them follow), and in a bookmark's title the words are put out (███). The fields of marked pages, and comments on them, are flattened first, here, so marks fall on what is drawn; words looked for are found again on the marked pages after; the rest of the form stays a working form, its list of fields without those flattened; fields no page shows that hold a word looked for are left out, and a field's name or tooltip holding one is renamed or has it put out. Remove hidden: the details and XMP record, scripts and actions that run things (an action chained under another too), attached files, and if ticked comments and form fields.
- *Export (PDF_EXPORT).* Pages as PNG or JPEG at 72 to 300 dots an inch, several in one zip; the words as a text file, page by page; the tables (three or more rows of words whose cells line up in two or more columns: a parts list, a wiring table) as CSV for Sheets or Excel, none found in prose.
- *Compare (PDF_COMPARE).* Two versions: each page drawn in one picture, red only in the first, blue only in the second, grey in both (a dot's shift counts as the same); the lines of words gone and new; pages paired in order, a difference in page count said.
- *Reading and drawing (PDF_TEXT, PDF_DRAW).* Each line's place and each letter's start kept for finding and marking words; a form value's place by its alignment and Helvetica's widths; where each run of words is shown in the page's program. A standard font a PDF names without its widths (Helvetica, Times, Courier ...) is now read and drawn by the font's own widths (Adobe's metrics for Helvetica and Times in each weight, every letter of Windows' set, which Arial and Times New Roman share; Courier's 600; else as the browser draws it), each letter of the browser's nearest font fitted to its width: words sit where other viewers put them, and where Lantern says they are, on any computer whatever its fonts. Each run of words keeps its own direction, rise and Type 3 scale; a run not drawn level is a line of its own, with the runs on its baseline the same way (a word Chromium writes a letter at a time is one word). A slanted run (an oblique, a browser's made-up italic) stays on its line, and a raised one too; letters set apart evenly, as a browser prints letter-spacing, are read as words (four or more single letters whose gaps are mostly the row's commonest gap, judged in pieces between wider gaps; those gaps more even than the letters' starts (in a monospaced font, not a letter wide), not the font's own space unless a wider word gap stands beside them, up to 1 em; then the line's other single signs standing apart at that spacing: "(0.2em)"), and not single letters one space from a word ("Grades: A B C D E"), a row of keys or a table's one-letter cells (an even pitch: their gaps follow the letters' widths), TeX's kerned words or an equation; forms are followed 256 deep, a form that draws itself is not followed into itself again, and Redact refuses a page drawn deeper rather than make a copy that loses part of it. StandardEncoding is read where it is named, and where a standard Latin font not carried in the file (Helvetica, Times, Courier, Arial, Times New Roman) has no encoding to start from (0x27 a right quote, 0xAE fi), as poppler and pdfminer read it; Mac Roman's codes above 127 too; letters those fonts have not take no width, as poppler gives them, and their extra letters (a fraction slash, the dotless i, L with a stroke) Adobe's widths. In a standard font named without its widths, the ligatures fi and fl are Adobe's widths, and ff, ffi and ffl, which those fonts have not, none (as poppler and pdf.js); an accent written as a letter of its own takes no width of its own. Symbol and ZapfDingbats, named by a PDF without an encoding, are read and drawn as Adobe encodes them (Symbol's W is the ohm sign, ZapfDingbats' 4 Acrobat's tick), and WinAnsi's spare codes as its bullet. A page can be drawn as stored, not turned (for redaction).

**Reviews.** By an agent that had not seen the tools written (`tests/fixtures/pdf_review1_1240`: 32 PDFs made by programs that are not Lantern -- reportlab, pikepdf, qpdf, pdfTeX, xelatex, LibreOffice, Chromium's own Save as PDF, tesseract -- every result read by qpdf, poppler, pypdf, pdftk, and tesseract reading the redacted pages back): 923 checks, 125 failed. The worst was a leak: Redact left words readable, or in the file, when they were not drawn level -- a vertical label on a drawing, a raised word, one upside down, every line of a landscape page, Chromium's sideways text, a Type 3 font -- because a run of words kept only its first letter's place and became a level box there; the box was drawn in the wrong place, and the words under a box dragged where they are seen were written back as searchable words. Also: a PDF with more than one object stream opened as no pages (in 1.24.38 too; mended in 1.24.39), so every tool wrote an empty PDF from it; Edit text on a landscape page took out lines nobody touched and wrote the new one sideways; Combine kept the form of the first PDF only; a second stamp made the first one's watermark solid, and page numbers stamped with a watermark came out faint; comments, new form boxes and filled fields on a page turned 90 were drawn sideways as the page is seen, and a field turned with its page (/MK /R) too; Edit text left the old words in /ActualText; the searchable words of a redacted page were placed up to 121 pt from their words, a mark in one column took the other column's words, links were dropped, and words never seen were kept; a script chained under another action survived Remove hidden; the catalog's named places, open action, metadata and output intents were lost by every change; Reduce size dropped a picture's mask; a comb field drawn as plain text; a radio value none of its buttons has turned all off; a list's chosen place left behind; a new box allowed the name of an existing parent field; Bates numbers past 12 digits short; a page put in twice shared its widgets; and, with a browser whose serif font is not Times-sized, Times words placed 25% too wide. All mended as above. Its checks replayed on the mended build: every one agrees but six the reviewer or this session found to be the oracle's own (`tests/review1_pdf_1240.py` says why for each: tesseract reading "office" that the page keeps elsewhere; a comment on an unmarked page counted twice; a case that flattens every page itself; pdftotext keeping only 32 letters of a password; poppler reading a word at 45 degrees a letter at a time). Found while replaying: Type 3 letters drawn ten times too far apart (the FontMatrix applied twice), and the tile scrolling sideways on a phone (the pages fitted before their area existed). The second (another agent, on those mends; `tests/fixtures/pdf_review2_1240`: 34 PDFs of its own -- reportlab with standard fonts and no widths, Symbol and ZapfDingbats, forms with radio groups, a comb field and Acrobat's /Opt; pdfTeX two columns; xelatex Greek and Cyrillic labels turned 90; LibreOffice Greek and Cyrillic; Chromium's letter-spacing, word-spacing, sideways and made-up italic text; tesseract's scan; files with incremental updates both ways, a hybrid file, a PDF attached unpacked inside another, junk before %PDF -- and a redaction of a box on each of the 249 PDFs under tests/fixtures, and 224 of them read and drawn against 1.24.39): 2,085 checks, 89 failed. Still leaking: a Greek word ending in a capital sigma was marked in the wrong place (JavaScript made the line's last sigma a final one, its letters one by one did not; now compared letter by letter, a final sigma as any sigma); a form's value or a typed comment marked at the page's foot (its run carried no place), and a field on a page with no form list left unflattened; a comb field's value, drawn a box a letter, not found; Chromium's letter-spaced words not found (read a letter a word); Symbol and ZapfDingbats drawn as Latin letters, Ω as W, Acrobat's ticks as 4 (both fonts now read by Adobe's own encodings and widths, the ohm sign as Adobe's glyph list names it); words in forms more than three deep drawn but not found; a link whose address held the word looked for kept. Also: marks a fixed 3 pt larger than the letters, clipping the words beside and the lines above and below (now from the font's descent to an accented capital, padded by 6% of the size, and one box round a word written a letter at a time, a box a letter on a slant); a slanted or raised run taken out of its line (a regression; a slant is level, lines are gathered by the baseline without the rise); Fill in could not choose a radio button, nor fill Acrobat's /Opt groups or names in UTF-8, and P.fields listed no choices; a stamp comment had no /ActualText; WinAnsi's code 127 read as a control letter, not the bullet reportlab writes there; the extra fonts of a redacted page had no ToUnicode; turning a phone did not refit the pages. Found while mending: a word split by a hyphen across two lines ("Wa-" / "verley's") was found by poppler but not by Lantern, and is now marked in both halves; short words inside a word looked for ("it" in "Smithfield") were dropped from a redacted page's words; a dingbat's spaces were lost, so poppler read three as one word (the spaces after each kept word are now written). All mended; its checks replayed on the mended build: every one agrees but those it or this session found to be the oracle's own (`tests/review2_pdf_1240.py` says why for each). The third (a third agent, on the second round's mends; `tests/fixtures/pdf_review3_1240`: 25 PDFs of its own -- pdfTeX in three columns with names broken at lines' ends, LibreOffice and xelatex Turkish, Greek and Cyrillic in capitals, Chromium's letter-spacing from 0.05 to 0.9 em with soft hyphens and a header, a page stamped ten times by qpdf, ligatures and accents written as letters of their own, a form flattened by qpdf, links, named places and a bookmark holding a name -- and two words redacted on page 1 of 221 PDFs under tests/fixtures, and 411 pages read and drawn against 1.24.39): 4,335 checks, 278 failed. Still leaking: a name broken at a line's end in any column but a page's first, at its own hyphen, by Chromium's U+2010 or on a turned label was not found, and stayed; Turkish and Greek capitals (ŞAHİN; ΠΑΠΑΔΟΠΟΥΛΟΣ, written without accents) were not found by the name as typed; a name with a ligature (Griﬃths) or an accent written as a letter of its own (José) was not found; a page stamped more than eight times lost its first layers from the redacted copy without a word; the name stayed in a link's address written with %4F, in links on pages with no mark, in a named place and in a bookmark's title. Also: the second round's letter-spacing rule joined pdfTeX's kerned words ("byFeatherstonehaugh"), a row of keys ("1234567890") and equations ("a+b=c"), so a phrase search failed and Redact's whole-word rule blacked the neighbour; a form value was marked by an estimate running past it onto the next words; Redact flattened the forms of pages with no mark (a list box lost its options, a comb its cells); a code mapped to e and an accent was measured two letters wide, and ffi given a width Helvetica has not. All mended as above, and the tile's "Not found" now says that letters set far apart, as in a comb box, are not read as a word (drag over them). Its checks replayed on the mended build: every one agrees but those it or this session found to be the oracle's own or a limit (`tests/review3_pdf_1240.py` says why for each: poppler's fragments of slanted words, its soft hyphens and unjoined halves, Greek accents compared as written, a comb flattened by another program). The fourth (another agent, on the third round's mends; `tests/fixtures/pdf_review4_1240`: 22 PDFs of its own -- names broken at lines' ends in one, two and three columns drawn a word, a run or a line at a time by reportlab, pdfTeX, LibreOffice and Chromium, with traps beside them: a dash ending a line, a paragraph's short last line, table cells, the next column's words at the same height; letter-spacing from 0.05 to 1 em beside rows of keys, single-letter cells, grades and equations; Turkish, Greek, ligatures and separate accents; standard fonts with no widths or no encoding; forms nested 70 deep and forms that draw themselves; links, named places and bookmarks holding a name; forms on two pages): 831 checks, 79 failed. Leaking: a name broken in justified columns drawn a word at a time, in TeX's three columns, or at a column's foot, was not found (three words that happened to line up were taken for a column's edge); a standard font with no /Encoding read as Windows' letters, so "Profile" written with the fi of its StandardEncoding was not found (in 1.24.39 too). Over-reach: a dash after a space ("10 -" / "20 V") and a paragraph's short last line taken for breaks, table cells joined to the next row's; single letters one space apart in a browser's PDF ("Grades: A B C D E") and rows of keys read as one word. Also: fi and fl named by glyph measured as two letters; letter-spacing of exactly 1 em not read; the long s not folded; links to a renamed place dropped; Redact flattened every page's fields when one marked page had one; forms over 64 deep lost from a copy; and pypdf read a copy's kept words split, as it does not apply Tz. All mended as above; its checks replayed: every one agrees but one (`tests/review4_pdf_1240.py`: a field's mark in the tile's preview 2.5 pt left of its drawing, where the copy is right; Writer's and microtype's own letter-spacing, read apart at first as 1.24.39 and poppler read them, are read as words since the fifth round). The fifth (another agent, on the fourth round's mends; `tests/fixtures/pdf_review5_1240`: 225 made-up names broken by Chromium in columns, lists, indents, tables, centred and right-set blocks; a Word-like document set by LibreOffice, a one-column part over a two-column one; reportlab pages with a heading, a table and a footnote under columns, two-column parts one over another, a list of prefixes; letter-spacing in serif and monospace, inside a sentence, with kerned pairs, beside rows of single letters; the standard fonts with every encoding; kept words on turned and slanted lines; named places in a tree with kids; forms over two pages and fields no page shows; forms 256 and 257 deep): 1,855 checks, 100 failed. Leaking: a word at a column's foot joined to a heading, a table's first row or a footnote under it, and the next column's head of another part of the page taken; a column with fewer lines than the page's busiest one not taken for a column (a Word-style page); letter-spacing in a monospaced font, inside a sentence, or with one kerned pair, not read; /Encoding /StandardEncoding read as Windows'; a field's name, tooltip, or a value no page shows, left in the copy. Over-reach: single letters one space apart alone on a line joined ("A B C D", QWERTY, chess files). Also: centred text broken at a hyphen no longer found (a regression of the fourth round); Mac Roman above 127 read as nothing; letters outside Windows' set measured by the browser's font; pdfminer reading a copy's kept accented, Greek and Cyrillic words a letter apart; a word beside a redacted one on a 30-degree line left out of the copy's text; forms more than 66 deep cut from an unmarked page in a copy. All mended as above (the column judged on the lines at the word's own heights, the column's own lines only -- its size, its pitch, not running across --, the head of the next column of the same part; the row's commonest gap judged in pieces against the font's own space; the kept letters' widths from Adobe's tables and the other letters in a font of Lantern's own name, read by its widths; forms copied as deep as they go); its checks replayed: every one agrees but those it or this session found to be the oracle's own (`tests/review5_pdf_1240.py`).

**Also.** Two older replays compared the whole prompt Lantern sends a model with what 1.24.36 and 1.24.37 sent, byte for byte; the prompt now names the PDF tile among the tiles, so they compare it with that list taken out (`tests/fixtures/givens_review_1236/cases_d.js`; `tests/fixtures/review_notes_ans_1237`: its guard of 300 prompts made again from 50f9ceb with the list taken out, every one reproduced). The reviewers' runners write a replay's cases, pictures and summaries to a folder of the replay's own (`R3EV`, `R3OUT`, `CJNAME`), so each reviewer's record stays as it was found (`cases_found.json`).

**Tested.** `tests/pdf_edit.js` (81, Node): pages reordered, turned, cropped, a blank page, bookmarks and links mapped, a locked PDF's pages written out unlocked, three PDFs combined with their forms and bookmarks; stamps on a turned page; a form filled (its values, a drawing each) and flattened (no fields left, the answers in the page's words), pypdf's comments flattened; eleven kinds of comment and a signature written (pypdf reads them, poppler draws them, flattened); a copy locked with AES-256 opened by qpdf and pypdf with each password, refused with none, limits read back, a form under the lock, a new key each time; a page's own words changed every way a PDF shows them, the lines not changed where poppler had them; a PDF made into a form and filled in (pypdf reads the answers); a parts table found for a spreadsheet, none in prose; bookmarks renamed and added (pypdf reads them), links to a page and to a web address. Every result passes `qpdf --check`. `tests/browser/pdf_tile_e2e.py` (81, Chromium): the tile from opening to saving with every tool clicked through as a person would; redaction checked against poppler's own word boxes and the whole file's bytes; hidden information gone byte by byte; export, compare and a picture combined; a 4 MB scan made smaller, its pictures at the dots an inch asked; Edit text and Make form clicked through. 1.24.39's tests; all five reviews' checks replayed (`tests/review1_pdf_1240.py` to `tests/review5_pdf_1240.py`), every one agreeing but those kept with their reasons. `npm test`'s 181 steps, run in three parts one after another in the session (a task there may run two hours): ALL CHECKS PASS.

**Not tested.** PDFs made by Acrobat itself; how the tile and its pages look to a person (Adam's); the tile on a phone's screen; printing to a real printer; a PDF of hundreds of pages for speed. What the tile cannot do yet: certificate signatures, PDF/A and accessibility tags, XFA forms, JBIG2 and JPEG 2000 pictures, attachments added by hand, guided actions on many files.

## 1.24.39 — PDFs as any viewer shows them: locked ones open (a password asked only where one is needed), filled forms, comments, stamps, layers and bookmarks drawn and read (2026-11-25)

**What was asked.** Adam, 2026-11-25: "Lantern should have all the capabilities that adobe acrobat pro has check and see if it does", and, after the answer (a PDF, "Lantern and Acrobat Pro"): "make lantern so that it can perform everything acrobat pro does as much as is possible". He works where there may be no internet: the PDFs Lantern has to open are machine manuals, print drawings and filled-in forms, as they come.

**What the check found.** Of the 42 things on Adobe's list for Acrobat Pro, Lantern did 4, part of 6, and not 29; 3 are Adobe's cloud services. Tried in Chromium on 1.24.38: a PDF locked only against changes (AES or RC4, no password to open it; every viewer opens it, and most makers' PDFs that say "no copying" are such) was refused, "this PDF is locked"; a filled-in form's values and ticks were neither drawn nor read; a typed comment, a note and a highlight were not drawn (nothing read /Annots). This version is the first step of the plan in the queue: read every PDF as a viewer does. Changing PDFs, the PDF tile and the rest follow, each a version.

**What changed.**
- *Locks (PDF_CRYPT_CORE, PDF_CRYPT_AES, PDF_CRYPT_SHA, PDF_CRYPT, new).* The PDF standard's own password lock, every revision: RC4 40 and 128 bit, AES-128, AES-256 (revision 5, and 6 as PDF 2.0 and Acrobat X on write it). MD5, RC4, AES and SHA-256/384/512 written here (ES5, no library), checked against Node's own. A PDF locked only against changes opens with no question, as in any viewer. One with a password to open it asks (Text Reader asks in a box, up to five times, saying when a try was wrong); the owner's password opens it too. Passwords as PDF 2.0 says (UTF-8, letters made alike, and as typed, as qpdf stores them), and for older locks in the PDF's own letters (PDFDocEncoding: the Euro is 0xA0), then Latin-1, UTF-8 and Windows' own (cp1252). What the maker asked (no printing, no changes, no copying ...) is read and said; nothing is refused for it yet (Adam's question). A certificate lock, a lock of another kind, and a damaged lock (its password checks missing) are named and refused, no password asked.
- *Reading a locked PDF (PDF_PARSE).* The key first, then every string and stream unscrambled before its filters (not the cross-reference stream, not the lock's own dictionary, not a stream with its own crypt filter); object streams after. The trailer is the one the file's last "startxref" names, the newest, which holds every entry (ISO 32000 7.5.6) -- in a linearized PDF ("Fast Web View", as Acrobat saves) the first page's, near the top, where the lock, the catalog and the details are named. Only for a damaged file are all the trailers in it gathered.
- *Text strings (PDF_PAGES).* Bookmark titles, form values, comments and the title in the PDF's own letters (PDFDocEncoding: bullet, dashes, curly quotes, fi, the Euro), in UTF-8 (PDF 2.0) and UTF-16 (either way round; a language mark left out), not only the last and Latin-1. Names in a names tree compared as bytes; web addresses and button names in UTF-8 read as such.
- *Comments and form fields (PDF_ANNOTS, PDF_ANNOT_DRAW, new; PDF_DRAW).* Each drawn as its own drawing says (its appearance, fitted to its box, from a clean state whatever the page left set, its blend mode -- an Acrobat highlight is yellow multiplied over the words -- and its see-through-ness, words included); one with no drawing of its own drawn by Lantern: highlight, underline, strike-out, box, circle, line, pen, polygon, typed comment, note, stamp, and a field's value (text, a tick, a choice, a password as dots, a comb field one letter a box). Hidden, no-view and pop-up ones are left out; print-only ones only when printing. `Lantern.pdf.fields(pdf)`: each field once, with its value (a group of radio buttons is one field, its value the button's own or its export value; a value kept in a stream read).
- *Layers (PDF_ANNOTS, PDF_DRAW, PDF_TEXT, PDF_PAGES).* A drawing's layers (optional content) that are off are not drawn or read: marked parts, pictures and forms with a layer, membership rules (any or all on or off) and visibility expressions (and, or, not; each worked out once, a damaged one that names itself counted as shown); `pdf.layerOn` turns them on or off. In a hidden part nothing is painted, while what it sets (a clip, a blend, q and Q that need not nest with it) still counts. A scanned page's picture leaves out a layer that is off too.
- *Blend modes and see-through (PDF_DRAW).* A page's blend modes work on what the page itself has drawn: where one is used that the white paper would change (Screen, Lighten, Difference ...), the page is drawn on nothing and the white put under it after; otherwise on white as always, so an ordinary page is drawn pixel for pixel as before. Words in a font the PDF does not carry now take the fill's see-through (/ca), as poppler draws them; 1.24.38 drew them solid.
- *Bookmarks and links (PDF_NAV, new).* `Lantern.pdf.outline(pdf)` (to 100 levels, loops followed once), `links(pdf, i)` and `dest(pdf, dest)`: the page a bookmark or link goes to, by page, by name (names trees too), or the web address.
- *The words (PDF_TEXT).* A form's values read beside their labels ("Name: ADAM WELDON", "Done: [x]"; never a password); a typed comment where it is; the other comments after the page's words, "Comments on this page:", with who wrote them. A layer that is off is not read.
- *Text Reader.* Asks for a PDF's password; says it was locked and what its maker asked; a scanned page with a form filled in on top, or a comment, is read whole, at the scan's own sharpness, its notes after what was read (a page counts as having words of its own by its own letters, not a field's value or a note's). The guide says how ("Locked PDFs, forms and comments").

**Reviews.** By an agent that had not seen it written (373 cases on 56 PDFs it made with reportlab, pypdf, qpdf and pdftk, and byte by byte; `tests/fixtures/pdf_review1_1239`): 43 failed, of 14 causes. Most serious: a linearized locked PDF opened as blank pages with no error, and one with a password opened without asking (the lock is named in the first trailer, and only the last was read). Then: bookmark titles and form values in the PDF's own letters came out as control characters (pypdf writes them so by default); an Acrobat highlight hid the words under solid yellow (blend modes ignored); words in a form drawn in a hidden layer read; visibility expressions ignored; a picture in a hidden layer painted into a scanned page; a radio group listed once a button; a tick with no drawing called "Yes"; comb fields left-aligned; bookmarks past 12 levels dropped; a Euro in an older lock's password refused; locks Lantern cannot open misnamed, and a damaged one asking for a password that could not work; a PDF's title blank with cross-reference streams (already so in 1.24.38); a field whose parent is itself named "loop.loop...". All mended as above; its 373 cases pass. The second (another agent, on those mends; 376 checks on 115 PDFs of its own, `tests/fixtures/pdf_review2_1239`): 26 failed, 9 of them regressions from 1.24.38. Text Reader no longer read a scanned page that had a note or a filled field on it (the field's words counted as the page's own). The trailer gathered from every "trailer" in the file refused an ordinary PDF whose page shows one as locked, and brought back details an update had removed. Screen, Lighten and Difference were wrong over the white page. A visibility expression naming itself froze the tab for 11 minutes; layer lists given as dictionaries made a page unreadable. A clip set before a hidden part and ended inside it blanked the rest of the page; a page's own clip or blend reached its annotations. Smaller: an older RC4 lock with no key length asked for a password; a name with a byte past 0x7F not found; a radio group's export values, a value kept in a stream, an annotation's see-through on words, a list of blend modes. All mended as above; every check now agrees but two kept with reasons (a locked PDF attached inside another reads blank, as in 1.24.38; words at 60% as poppler draws them, where 1.24.38 drew them solid). The third (another agent, on the second round of mends; 182 checks on 73 PDFs of its own, from LibreOffice, cairo, pdfTeX and matplotlib as well as made by hand, `tests/fixtures/pdf_review3_1239`): 20 failed, 3 of them regressions from 1.24.38. A LibreOffice page with 90 see-through shapes took 12 seconds to draw (28 ms before), and 120 took 32: LibreOffice gives every form of the file one shared list of resources, and the look for blend modes followed it again from every form; now each list and each form is looked at once, however deep. A blend mode four forms deep, or in a Type 3 letter, wiped its drawing off the paper (the look stopped at three). A page that leaves a clip and a q open (a common fault) came out see-through outside the clip, its comments cut off: a q left open is now closed at the end of the drawing it is in. Also mended: every LaTeX PDF's letters were drawn torn (pdfTeX's Type 1 flex: the end point read as y, x; in 1.24.38 too); a page with a small logo was read by Text Reader at 72 dots an inch (now never under 2.5 dots a point); an update whose cross-reference stream drops the details kept the old title (an older trailer was read when the newest has no /Info); a PDF attached unpacked inside another was read as the document (objects are now read where the newest cross-reference sections, followed back along /Prev, say they are, each checked to be the object it claims; the scan of the file stays for what they do not name and for damaged files; this also mends the second review's kept case); words either side of a hidden part ran together; outlined letters ignored the stroke's see-through. Every check now agrees but three by design (a 150-dpi scan read at 180, the floor; a LaTeX page no longer drawn as 1.24.38 drew it). Found while the reviews ran, by the review of the next version's tools: a PDF with more than one object stream opened as no pages (each stream's own text was not kept; in 1.24.38 too).

**Tested.** `tests/pdf_open.js` (36): the sums against Node's; every lock qpdf and pypdf make, locked only against changes (no question, reads the same as unlocked) or with a password (asked; a wrong one refused and said; the owner's opens it too); what the maker asked; the review's linearized, PDFDocEncoding, UTF-8, Euro-password, radio-group and damaged-lock cases, in Node. `tests/browser/pdf_open_e2e.py` (23, Chromium): locked PDFs drawn; forms with and without their own drawings drawn and read; comments, highlights, stamps and notes drawn and read; layers off left out and turned on; bookmarks and links. The three reviews' checks (`run_review.py` in the first; `tests/review2_pdf_1239.py`, `tests/review3_pdf_1239.py`, the last without its sweep against 1.24.38, which needs that build), all with `npm test`. `tests/browser/text_reader_e2e.py`. Older PDFs (Text Reader's, the docs, sheet music) read and drawn as in 1.24.38 but where something lies on them. `npm test` ALL CHECKS PASS.

**Also.** Two replays of 1.24.37's reviews judged every saved bench reply as a guard, so the six saved runs of 1.24.38 (the gradebook, added after its release) failed them: a later run's reply the same as an older one was found under the later file's name, and a reply that says "one week from today" was read as of the day the test ran. Now the ANS review judges the replies its guard was made with, found by their own key, on the day it was made (2026-11-24); the transistor review the files it was last replayed with (`files_1238.json`). Replies saved since are counted, not judged: guarding them is for the reviews that come after them. The first PDF review's `cases.json` is its cases as run after the mends (all passing); `REPORT.txt` keeps what it found. The second's and third's runs as found are their `cases_found.json`.

**Not tested.** PDFs made by Acrobat itself (none here; the linearized and highlight cases were made to Acrobat's form with qpdf and by hand). A real certificate lock. XFA forms, signed signature fields, rich-text comments. JBIG2 and JPEG 2000 pictures are still not drawn. How any page looks to a person (Adam's): only the share of ink and the colour in places were measured. No model ran: nothing here changes what a model is shown.

## 1.24.38 — Lantern as a library: a catalog of shelves, the shelf named only where Lantern has measured it is sure, OPEN for the model to choose one; the bench runs it beside the usual prompt; how long a food keeps gets the Food lesson (2026-11-24)

**What was asked.** Adam, 2026-11-24, after asking whether Lantern joins a neural model to symbolic tools: "when an AI receives a query from a user it should have a Lantern do your homework and use your tools type reminder ... something like a dewey decimal system for Lantern that guides its path through lantern as a tool"; "a percentage of surety that lantern could give the AI based on keywords"; "we need to test the methodologies to know what results in the emergent least action path to the answer at the boundary of the two systems"; and, to go ahead: "a reasoning engine doing the reasoning with calculators and tools that present the easy button to the reasoning engine whenever possible and still provide a way to get to the goal". The plan went to him as a PDF first.

**What the runs said, and so how it is built.** A model does not do homework it is not handed: on Adam's laptop (1.24.36, set B) the 35B answered how long cooked rice may stand from memory, "Not in my library", with the Food lesson one command (LESSON:) away. A small model copies what is in front of it (1.24.4-1.24.6). A prompt that starts differently each time is read afresh on a small computer. So Lantern walks to the shelf where it is sure and hands the model what is on it; the start of every prompt is the same words, with no reply line to copy; where Lantern is not sure, the model -- which understands the question better -- may choose a shelf (OPEN). The failed rows of every saved run since 1.24.31 were counted first: most are in what the model writes (wrong sums, blocks questioned, puzzles), few in which tools it was given -- so the library is tried beside the prompt it may replace, and the bench decides.

**What changed.**
- *LIBRARY_CATALOG (new), `Lantern.catalog`.* Ten classes and 33 shelves, in a library's order, built from what Lantern holds: 45 tiles, 300 lessons, 40 guides, 74 functions, 44 recipe cards, 13 things to MAKE and 4 kinds of circuit, 8 givens, 3 puzzle tools. Lantern's own numbers, CC0 (the Dewey schedule belongs to OCLC). `route(question)` names the shelf from the evidence Chat already reads (the kind Chat works out; the MAKE tool that fits; a recipe card; a puzzle; Chat's own health and how-to lessons; a question about Lantern or one of its tiles; Lantern's safety rule), with its surety.
- *The surety is measured.* `tools/calibrate_catalog.js` routes questions whose shelf is known and counts, for each kind of evidence and for each kind with the shelf it named, how often it was right; `--write` puts the counts in the source, and `tests/catalog_1238.js` fails when they no longer hold. 984 questions: the bench's 264 (labelled from their ids, `tests/fixtures/catalog_labels.json`), 360 by a reviewer who had not seen the router (`catalog_review1_1238`), 300 by another, written to catch it out (`catalog_review2_1238`), and the second rules reviewer's 60 (`review2_library_1238`). Held out, each new set showed the last counts too high: a MAKE tool that fits was right 62 times in 63 on the bench, 50 in 65 on the first set ("who painted the Mona Lisa" is not a drawing to make); a recipe card 74 in 78 on the bench, 21 in 28 on the second (the place cards fire on "north" and "how far ... from the well"). Counted on them all, and for each shelf a kind of evidence names (that shelf's own count drawn toward its kind's by ten questions' weight): *sure* -- a puzzle; a recipe card on money, arithmetic, units, forces, the sky, chemistry, safe water or radio; the MAKE tool for a plan, a document, a hydraulic or pneumatic circuit, pump piping or a song. *Likely* -- a circuit to draw, a program, a card on electricity or farming, a question about Lantern, a dose or live mains. *Not named* -- a card on places (right 10 times in 18: "north", "how far ... from the well"), functions guessed from a question's words, a sum with only numbers, a lesson found for a fact asked as a fact. "Sure" is right 9 times in 10 or more, "likely" 8.
- *The library prompt (AI tile, Prompt size: Library; `Lantern.aiPrompt` "library").* Every question starts with the same words: who does what, "Do your homework: use what Lantern gives you below before your own memory", and the ten classes in one line. Then the shelf, only where Lantern is sure or nearly ("This question is on shelf 8.1 hydraulic and pneumatic circuits. Lantern has opened it for you below."). Lessons Chat gives anyway -- a health need, a how-to, a food kept -- are said as found, not claimed ("Lantern found lessons near this question, on shelf 6.2 ...: they come with the question"). A question in words whose lessons are likely on a shelf is offered it ("most likely on shelf 5.3 ... reply with only one line: OPEN 5.3"); with none Lantern is sure of, the model is told it may choose a shelf itself. Then the short instructions that kind of question has always had, whole but for their first line, for every size of model. Assist's sums, which run no OPEN and give no lessons, name no shelf for a question in words. Without the module, "library" is "auto".
- *OPEN (a Chat command, the library prompt only).* A shelf of lessons sends those Chat's own sure reading (SUITE_PASSAGES) finds for the question on that shelf, whole, checked as passages are -- none for a medicine off the health shelf, none for whether a thing is safe to eat; otherwise the shelf's titles, to ask for by LESSON:. A shelf of functions sends them with how to write a sum; a MAKE shelf its block; the puzzles their tools; a class (one digit) its shelves, each with what it holds. Read however a model dresses the line (bold, backticks, quotes, "ANSWER:", the shelf's title or the header's sentence copied after it), never in a list of steps ("CLOSE 1 / OPEN 2", "- OPEN 1 / - Start the pump", after "Steps:"), never a shelf Lantern has not ("OPEN 1.5" turns), a class only as the whole reply.
- *How long a food keeps (SUITE_CHAT, every prompt).* "How long can cooked rice be left out ..." -- a cooked or kept food named, how long it keeps or may stand out; no "last" (a supply lasts too), no fresh produce, medicine, baby's bottle, animals' food, illness or person going without, no digit -- gets the Food tile's lesson, when the first sure passage is one, or nothing. Not a how-to: the first draft made it one, and HEALTH_CHAT, on its looser bar, then gave medicines past their date the birth lesson, diesel Drowning, bleach and sea water Making water safe. "Is it safe to eat or drink ..." is left out: Lantern has no lesson on what is safe to eat. The bench's rice row accepts either lesson that states the 2-hour rule (Keeping food safe, Cooking food so it is safe).
- *The bench.* A push runs each small model once for each prompt in `.github/bench-prompts` ("auto library"), as separate jobs at the same time; `tools/bench_headless.py --prompt library`; a chat row records the commands the model used.

**Reviews.** Two labelled sets as above. The rules, by an agent that had not seen them written (423 cases, `tests/fixtures/review_library_1238`): 32 high on the draft -- the food reading reaching HEALTH_CHAT, "safe to eat" handing a food-safety lesson for wild mushrooms and paint, "on shelf" said of lessons right 83 times in 100, "most likely" said at six in ten, Assist offering OPEN it cannot run, OPEN reading a valve sequence and missing a title copied after it, a shelf opened sending lessons with nothing of the question. Mended; every case agrees but 68 kept with reasons (63 questions that get no lesson, as before; an old card fault; Assist naming no shelf by design; an offer; a lesson the model chose). The second (426 cases and 60 labelled questions, `review2_library_1238`, on the mends and 1.24.37 side by side): 14 high -- offers at five in ten leading to the food shelf for wild mushrooms and a cow that died of sickness, whose cooking lesson then went back; OPEN handing the newborn lesson for insulin on one rare word; food poisoning read as food kept; the lessons' claims under their bands on its own questions (28 of 34 "sure", 16 of 27 "likely"). Mended by reading less, as above; every case agrees but 36 kept (29 questions that get no lesson, as on 1.24.37; OPEN read narrowly; two old readings of other modules). No third reviewer has tried these mends: each reads less than the round the second tried.

**Tested.** `tests/catalog_1238.js` (39): the catalog; the same start to every library prompt, in Chat and Assist, with no reply line in it; the short instructions whole under it; the headers of the rice, the battery, the transistor, a question about the model, one Lantern has nothing for, the robot, malaria, a dose, a hydraulic circuit; SURETY what the 984 questions give, "sure" right 9 in 10; OPEN read and run; the cooked-rice row passing in the usual prompt and the library one with a stand-in model; a model choosing OPEN 6.1 for malaria given its lesson; how long a food keeps, and what is not; the module dropped. Both reviews replayed. `npm test` ALL CHECKS PASS.

**Also.** 1.24.37's small models' run (45492183710): the 2B 72 of 117 (62%, one more than 1.24.36: the transistor driving a relay now drawn), the 0.8B 59 (51%, on another processor than 1.24.36's, its rows changed both ways). Found by the labelled questions and kept for the queue: ASSIST_CORE's recipe cards fire on words of another sense (the place cards on "north" and "how far ... from the well", plants-bed on "Things Fall Apart"), AI_ACTIONS reads "every week" as a plan to make and a piping layout as a drawing; each gives that question the wrong tools in every prompt.

**Not tested.** No model ran in this session. Whether the library prompt helps or hurts the 0.8B, 2B and 4B is for the run this push starts, both prompts side by side; the 35B on Adam's laptop with Prompt size: Library. The percentages are of these 984 questions: other people ask otherwise.

**After the release (on the same branch).** The six runs' gradebook (bench run 45514226627; `tests/fixtures/gradebook_1.24.38.json`, the failed rows in `tests/fixtures/bench_run_1.24.38_*.json`; a PDF to Adam). The 0.8B lost 8 questions and took 14 minutes more on the library prompt, on the same processor, nearly all of it sums (17 of 21 tool questions to 10): for a sum Lantern already knows the shelf, and the catalog's paragraph ahead of the rules cost the 0.8B the rules. The 2B gained 3 and took 5 minutes less (same processor; within one run's noise). The 4B 109 to 105, on two processors. Of the 221 failed rows, most were a tool used wrongly (B); a wrong tool was rare except the 0.8B on the library prompt; one question no tool answers (the game-show host who opens a door at random) failed on all six runs. Replaying the runs' own replies through Lantern with seven candidate mends (unit words in a sum, "= sum = its result", a hidden shape, a guide line copied into a block, the line Lantern wrote out, PLC I/O in a VAR block of its own, a right sum kept when only the typed ANSWER disagrees) passes 15 of the 221: Lantern's part is small, the rest is the model's. Found on the way: the short prompt's example ("Fuel costs 65 a litre ... =65*35") is the bench question fuel-cost (rule 6); every send-back about a sum ends by offering NEED, and five times a model took it for a number it had worked out itself. Also: `tools/bench_headless.py` prints the rows that passed (`=== PASSED ROWS`), so a cloud session can harvest right replies for training; `train/` (a pilot LoRA kit for Adam's laptop, `train/README.txt`) and `train/log_to_runs.py`; a push that changes only `train/` starts no bench run.

## 1.24.37 — ANS in a drawing's notes is the sum just before it; a transistor's motor named only on its own line, or as the guide's relay K1, read in where sure; the robot's distance to more places passes (2026-11-24)

**What was seen.** Adam, 2026-11-24, with two screenshots of his laptop's bench (the 35B):
- *The parallel lesson* (make-parallel-ohm-b, "a 9 V battery with 10, 15 and 30 ohm resistors in parallel, and show the total resistance on the picture"): the 35B drew it with an ammeter and two notes, "Rt = 1 / (1/10 + 1/15 + 1/30) = {=1/(1/10+1/15+1/30)} ohm" and "Total current It = {=9/ANS} A" -- the battery's 9 V over the total it had just worked out. Lantern drew "Rt = 5 ohm" and "It = ? A", and sent back "note: {=9/ANS} could not be worked out (Divide by zero)" on both tries. The row failed. Adam: "Lantern should provide the answer but it does not for some reason" -- he had worked it out by hand, 9 / 5 = 1.8 A.
- *The motor driver* (make-electronics-b, "an Arduino output pin switches a 12 V DC motor through an NPN transistor"): the first reply had "transistor Q1 K1 P1" -- the guide's own line, its relay K1 -- beside "motor M1 P1"; Lantern said Q1 switched nothing, "like: transistor Q1 M1 P1". The second reply wrote that line and left out the motor's own; Lantern said there was nothing to power, "like: led D1", the transistor switched nothing "like: transistor Q1 K1 P1", the diode should name "K1". The same two replies, word for word, are saved from an earlier run (`bench_run_1258_35b_setb.json`): the same row failing twice.
- *The robot* (robot-walk-b): "The robot is now at coordinates (-2, 2), facing north, and it is approximately 2.828427 units away" -- right -- failed "the straight-line distance is not 2.83".
- Then his whole run (Lantern 1.24.36, set B, the 35B, 133 of 139, 96 minutes), saved as `tests/fixtures/bench_run_1.24.36_35b_setb.json`. Its other failed rows: the photosynthesis letters done without the tools (the model's own slip), the cooked rice left out (Chat not reading the Food lesson by itself -- a gap set B was written to show, failing on every run since 1.24.16; the queue's next item), and two programs the code checks rightly sent back.

**Traced to.** Notes: AI_SCHEMATIC_MORE's noteText worked each {= } out with ANS = 0, every note alone. Electronics: a transistor naming a part no line has was only ever questioned, and what went back named the guide's relay K1 whatever the question asked for. The robot: the check's `2\.8[23]?\b` wanted the number to end at its second decimal.

**What changed.**
- *ANS in notes (AI_SCHEMATIC_MORE).* ANS is the previous result, as the calculator and the full prompt say it: the sum worked out just before it, in the same note or an earlier one of the same drawing. Where there is none, or the one before could not be worked out, the note is questioned in words ("uses ANS, the sum worked out just before it, but there is no sum before it: write the number, or its own sum, in place of ANS") -- never 0, never divide by zero. ANS1, ANS2 ... are not read in a note (the review: the prompt counts them by lines, the notes by sums, and the two part as soon as a note has no sum), and the note says what to write in their place. Every module that shows worked notes passes one state for a drawing's notes, in order: the schematic, its total's check (AI_SCHEMATIC_TOTAL), hydraulic, pneumatic, control, electronics, the wheel. The total's check reads a sum's own numbers, not ANS's digits, and a sum that takes ANS carries the numbers of the sum before it: "{=100*200/(100+200)}" then "Rt = {=ANS} ohm" under a circuit of two 4 ohm resistors goes back with the line to write, as written straight it did.
- *A transistor's load (AI_ELECTRONICS).* Read in, and said, only where the block is that small and the question names one kind of load (M a motor or fan, K a relay, L a lamp, Y a solenoid, BZ a buzzer; never a stepper, a servo or an AC motor): one transistor, its line naming its pin (or none) and one tag no line has, and either no load in the block -- the tag's letter the kind's, so the part is added ("Lantern added motor M1, which Q1's line names") -- or one load, of that kind, on the transistor's pin or on none -- so the transistor switches it ("Q1's line names K1, which no line has: M1 is the one motor for it to switch"). Anything more and nothing is read in, as before. What goes back names the load this question asks for ("add the motor the question asks for, like: motor M1 (with transistor Q1 M1 P1)" with the reply's own pin; "diode D1 M1"; a spare pin's line with the asked kind first and a transistor that switches nothing yet), not the guide's K1. Two reviews narrowed it to this: the first draft added a part beside a load already there (drawn always on, or two transistors on a pin); its mend gave a second load of the asked kind, meant to run on its own, to the first transistor, and refused 12 right replies.
- *The robot (the bench, set B).* The distance to more places passes (2.8, 2.82..., 2.83...); 2.84 and 2.8999 do not.

**Reviews.** Three, each by an agent that had not seen the change written. ANS in the notes (205 cases and 578 saved replies as a guard, `review_notes_ans_1237`): ANS1, ANS2 counted by sums where the prompt counts lines, and a wrong total carried by ANS drawn beside Lantern's (2 high) -- mended; 182 agree, 23 kept with reasons. The transistor's load, twice (204 cases, `review_electronics_1237`; 210 cases on three rounds side by side, `review2_electronics_1237`): 20 high on the first draft, 19 on its mend -- each mended by reading less; every case agrees but those kept, each a safe miss (the reply goes back with its line, as on 1.24.36), an old fault, or a message in other words. No third reviewer has tried the last narrowing: it is narrower in every condition than the round the second tried.

**Tested.** `tests/notes_ans_1237.js` (14): the 35B's reply drawn with "Total current It = 1.8 A" and the row passing; ANS note after note and within a note; no sum before it, or a failed one, questioned; ANS1, ANS2 questioned; a wrong total through ANS sent back, a right one left; control and electronics notes. `tests/electronics_load_1237.js` (9): both saved replies drawn (M1 switched by Q1 from P1, its diode D1) and the row passing; the near misses left; the guide's relay driver as before. The reviews replayed. `tests/bench_set_b.js` (47): the robot's answer to six places passes, 2.84 and 2.8999 fail. The older reviews' guards keep, with that reason, the saved replies 1.24.37 builds otherwise (only the transistor replies and the parallel lesson). `npm test` ALL CHECKS PASS.

**Not tested.** No model ran in this session; the 35B's two rows are replayed from its saved replies. How small models write ANS in notes is for the run this push starts.

## 1.24.36 — Givens: Lantern shows the AI a typical control circuit fitted to the question, only where it is sure; code checks to US or IEC practice, both shown, the user choosing; the user's own givens (2026-11-24)

**What was asked.** Adam (2026-11-24): "Lantern should contain givens for any typical, well known process assemblies (electrical, hydraulic, pneumatic, mechanical etc.) in a way that makes the AI's answer being correct the path of least resistance. This does not mean that we get a typical drawing no matter what just that Lantern presents the context to the AI that takes the user query and fits the most correct answer most of the time. There should be a way for the AI to make modifications that do apply in a way where the AI and user can work to make custom changes as long as they are code approved. Our float switch being correct is an example." (CLAUDE.md design rule 8.) On which code: "Since both are often accepted there should be a reference to both that the user can see presented and choose which code section to follow as applicable. This could be a choice Lantern presents to the AI and the user in whichever way would provide the most likely correct path being followed."

**Traced to.** A small model copies the example in front of it (1.24.4-1.24.6). MAKE CONTROL showed one example, a sump pump on a float, for every control question; on 1.24.35 the 0.8B answered the bench's motor starter with the hint's `solenoid SOL1 CR1` line over and over. Nothing checked what the AI wrote against a code, and nothing kept a circuit the user had got right.

**What changed.**
- *GIVENS (new), `Lantern.givens`.* A given is a tested block for a typical assembly. When a question surely fits one, the domain's instructions show it in place of their own example: "Lantern's tested circuit for this (what it is): write it as it stands, changing only what the question asks". Otherwise the instructions are as before, byte for byte. A given whose tests are not tests is refused, one that throws fits nothing, and one whose block cannot be fitted surely gives none.
- *GIVENS_CONTROL (new).* US ladder diagrams (NEMA/JIC): a three-wire starter (the stations asked for; the lights asked for; the control voltage the question says is the control's, never the motor's; what the motor drives; an e-stop when asked); forward and reverse (one stop ahead of both, `stop PB1 all`, interlocked); motors in sequence (two to four, each with its own stop, in the order the question says they run); a delayed start (the overload drops the run relay too, so a reset never restarts the motor by itself); an air compressor on its pressure switch (normally closed, opening at the cut-out); a fill pump on one float; a fill pump between a low and a high float; a sump pump, with its high water alarm on a float of its own. **Sure, or none (rule 7):** a given is shown only where every word of the question is one it knows (the drawing's words, units, places and codes, the machines it drives, its own devices), one machine is named, and what it fits is read surely -- a light's state, in a few plain forms ("a green run light", "on while the motor runs", "goes out when it starts", "red stopped and green run pilot lights"), the stations ("two locations", "local and remote", "both ends", the count said of the start and stop themselves), the order of a sequence ("after", "until", "unless", "not before"; never "must not run while", which asks for the two never together), a delayed start's time ("forty-five seconds", "half a minute", "1 1/2 minutes", "1 hour"). Not a time said for any other (only the delayed start has a timer), two-wire control, hand-off-auto, drives, starting methods, hoists, winches or cranes (held to run), loads with no motor, off-delays, refrigeration switches, a fill between two vessels, IEC tags, or a question asking for an explanation. A duplex pump station keeps its own instructions.
- *The user's own givens (GIVENS).* Under a control circuit made clean with its code checks kept: "Keep as my given". It keeps the block as the AI wrote it, with the question's words (`Lantern.store` "givens.user", up to 50, loaded at start); the same question asked again -- its words in the same order, the asking words ("draw", "please", "again") aside -- is shown it as "Your own kept circuit for this", above Lantern's own; a pump station's question too, which never gets Lantern's single-circuit givens. "Forget it" takes it out. Never shown while the bench runs (`Lantern.aiBench.running`), so runs stay comparable.
- *CODE_CHECKS (new), `Lantern.codeChecks`.* The practice followed: a code the question names ("to IEC 60204-1", "per the NEC", "UL listed", "CE marked"), else a place ("in Germany", "a European customer", a US state; never "New England", "India Street", "a French drain"), else a voltage or frequency (400 V, 50 Hz; 120 V, 480 V, 60 Hz), else the user's choice, else US. A rule broken goes back to the AI once, naming the rule in that practice only and ending with the line to write. Under the drawing: "Checked to US practice (NEC and NFPA 79): the overload OL1 on M1 — NEC Article 430, Part III; ..." and a button for IEC practice (IEC 60204-1:2016 by section), which becomes the choice for questions that name neither.
- *CODE_CHECKS_CONTROL (new).* Sent back once, with the switch's own line: a high cut-out drawn normally open, or a low cut-out drawn normally closed, in the rung of a machine it stops -- a motor starter, a pump, a compressor, a burner, a boiler, a heater, a run relay; never an alarm, a fan, a relief, dump or unloading valve, a timer, a call for heat, a relay named for a fault, nor a switch named to start or call (a standby pump, freeze protection, lead, lag) -- named so (high/over/max with cut-out, cut-off, shut-off, trip, safety, protection or limit; low/under/loss of/dry run likewise; or a cut-out above or below its cut-in, minus signs read; or an air compressor's or well pump's switch named only for its cut-in and cut-out); a float only as a fill's high cut-out where the pump does not empty. A stop written as a normally open button beside a start (an emergency stop goes back as `estop`); a stop or a motor's overload written "no". Judged as drawn, so a contact written on the coil's line is read as Lantern draws it. Kept, and listed under the drawing from what is drawn: each starter's overload, the stops, an interlock, an emergency stop, a cut-out the right way.
- *AI_CONTROL.* `stop PB1 all`: a stop ahead of every rung, as written. A pump that fills on two normally closed floats holds itself in, beside a stop button too; two such floats written normally open go back once with their nc lines (as drawn the pump would run only above the high float); a float guarding the source (dry run, a well, suction) is never the start, and two vessels are left as written. The made result carries what was checked and its question.
- *AI_ACTIONS.* Under a made thing, what other modules offer (`Lantern.aiViewTools`): the code line, Keep as my given. *AI_BENCH:* `B.running` while a run is on.
- *Sources, read on these pages on 2026-11-24.* IEC 60204-1:2016's contents (standards.iteh.ai): 7.3 protection of motors against overheating, 9.3.2 exceeding operating limits, 9.3.4 interlocks between different operations and for contrary motions, 9.4 control functions in the event of failure, 10.7 emergency stop devices. NEC Article 430 Part III, motor and branch-circuit overload protection, 430.31, 430.32 (EC&M, "NEC: Motors -- Part 3"). NFPA 79 10.7.3 emergency stop actuators and 10.7.4.3 (NFPA's first-revision statements, the F2023 cycle). NFPA 79's other sections were not read and are named by subject only.

**Reviews.** Eight, each by an agent that had not seen the change written nor the reviews before it, with 1.24.35 beside the draft and the bench as a guard. The first (235 cases, `tests/fixtures/givens_review_1236`) found any light word giving a run light, one station for two, the motor's voltage as the control's, the starter for two-wire, hand-off-auto and drives, off-delays as the delayed start (whose overload let the motor restart by itself), a refrigeration cut-out as an air compressor's (47 high). The second (293, `givens_review2_1236`) found sequences the wrong way round, Lantern's own "10 s" for a time said in words, the starter for two machines, street lights and hoists, kept circuits matched on two words (37 high). The code checks' own review (338, `code_checks_review_1236`) found alarms, fans, relief valves, unloaders and frost stats sent back -- the checks did not ask what the switch stops -- a minus sign dropped, "min" read as minimum, the contact judged by the switch's line not as drawn (29 high); every reference matched its page. The third (481, `review3_1236`) found "must not run together" read as a sequence, chains of three put in number order, "forty-five" read as five, lights and stations fitted where unsure, a fill between two tanks (38 high). Each round was mended -- in the end by refusing where unsure rather than fitting more -- and replayed: `tests/review_givens_1236.py`, `review2_givens_1236.py`, `review_code_checks_1236.py`, `review3_1236.py`, `review4_1236.py`, `review5_1236.py`, every case agreeing but those kept with their reasons. The fourth (351, `review4_1236`), as a plumber, an HVAC tech, a farmer, a millwright or a student would ask, found one light read as two lamps, "at each end" read as two stations, a sequence's own stop clause ignored, a horn that sounds while the machine runs, any "alarm" taken for a high water alarm, a booster's break-tank floats as a fill, an energise-to-trip relay and an overload alarm relay handed wrong lines, kept circuits shown for a second machine (26 high): a light, a station count, an e-stop, a horn and an alarm are now read only in a few plain forms, else no given. The fifth (350, `review5_1236`, with its own ladder simulator) found the machine's voltage drawn as the control's ("a control circuit for a 575 V crusher" got a 575 V supply), a starter or sequence given for a question that says a time ("runs for 30 minutes after stop", "5 seconds after conveyor 1"), "the first conveyor ... after the second" and "M1 ... after M2" read backwards, "one stop button stops both" given a stop each, "with lights" guessed as one run light, "a high water alarm with a red light" drawn as a pump-running light, "the high float starts the pump" given the opposite, a standby pump on loss of pressure and a pool pump's freeze protection sent back as cut-outs, a pump fault relay judged as the motor, a fill's tank-full, alarm or valve relay judged as the pump, a kept circuit shown for an e-stop it lacks ("e-stop" was split in two) (41 high). Mended: the control voltage only where the question says so of the control ("24 V control", "a 120 V coil", "control voltage 230 V"), 48 V and under alone, never above 240 V, else no supply line; a time said, a stop said any other way, lights in the plural with no state, a light beside an alarm's words, a lit button, push-button interlocks, an overload for each direction, a horn that keeps sounding, floats given other jobs: no given; the machines of a sequence read as named ("the second conveyor", "conveyor two", "M2", "the second one"), and where a word says an order Lantern cannot read, no given; the checks leave a switch named to start or call (standby, back-up, freeze, lead, lag) and a relay named for a fault; the fill rule reads only the pump's rung (its starter, or a relay whose open contact runs it); an emergency stop written normally open is drawn closed and said; a kept circuit is not shown where the question asks an e-stop, local and remote, a flashing light or IEC it was not kept with, nor without the light it was kept for. Kenya, Nigeria and Korea follow IEC; a part's rating ("a NEMA starter", "an IEC contactor") decides after the place. The sixth (391, `review6_1236`) found a control transformer's primary taken for the control voltage ("240 V / 24 V"), "fan 2 can only start when fan 1 is off" given as a sequence, "two locations" counted as stations when said of the e-stops, the stops alone or a light, a time delay relay whose job is not said fitted with Lantern's own 10 s, a light in the start button, "a high water alarm that ... lights a red light" drawn as a run light, a vacuum switch sent back as a pressure cut-out, a motor overload relay judged as the motor, and kept circuits shown on most words alike -- for the opposite light, the reversed order, "without a horn", swapped floats (51 high). Mended: a voltage pair gives its lower voltage only written beside "control transformer" and with its volts ("480 V / 120 V control transformer", "control transformer 480/120 V"; never "a 460/230 V motor with a control transformer", nor "120 V/24"), and any other pair is set aside while the question's other voltages are read as before; a sequence whose "when", "while" or "unless" says the other is off, idle or not running gives none, and so does one that says neither that the later one may only start after (can, only, must, not) nor a sequence by name ("starts first, then"); a station count only where its own clause says the start and the stop; no time of Lantern's own -- a delayed start with none said gets no given (CLAUDE.md: never invent a time); a light in or on a button, a light as a verb, an alarm's light with no state of its own: none; a mushroom head that is not said to be an emergency stop, a start button that also stops: none; vacuum switches and overload relays left alone; a stop relay energised to stop not judged; a kept circuit only for the same question, its words as said ("the pumps" is not "the pump"). The seventh (336, `review7_1236`) ran its cases on the sixth round and the fifth side by side: the sixth had mended 92 and broken 46 (13 high) -- a motor's 460/230 V read as the control transformer's, "a stop button for both conveyors" taken for each one's own, a plain control voltage dropped beside any pair, "120 VAC" read as vacuum, a starter named with its overload relay judged no machine -- and it found more of the old kinds said new ways: "the pumps" and "fan starters" (machines in the plural are more than one, and Lantern's starter is not shown for them), "a stop button that has a red light in it", "a light-up start button", "the same pushbutton starts and stops", "push-to-start, push-to-stop", "a latching push button", "a fan that starts 10 seconds after the motor starts", "a horn and a light for the high water alarm" (now both drawn), "conveyor 2 can only start when conveyor 1, its feed conveyor, is off" (45 high). Each was mended and its case kept. The eighth (288, `review8_1236`) aimed at each line the seventh round changed, run on it and the round before: that round had mended 34 and broken 64 (49 high) -- a control transformer's DC side read as AC, "an e-stop and start and stop buttons at two locations" fitted, "the stop button stops the conveyors" taken for each one's own, "conveyors that start in sequence" taken for two, "after the supply comes on" given the push-button delayed start, a pump light beside an alarm horn drawing a high water light, "vac pump" and "negative-pressure" cut-outs sent back again, a stop relay energised to stop sent back. Each mended, by reading less: the station clause as before, a stop "for both" or "the conveyors" never a machine's own, a plural with no count more than one and how many not said, a delay from anything else coming on refused. Ghana, Uganda, Tanzania, Zambia, Zimbabwe, Pakistan, Egypt, Bangladesh, Sri Lanka and the UAE follow IEC (BS 7671 or IEC 60364 practice), the comma form ("Lagos, Nigeria") too; Mexico (NOM-001-SEDE, drawn from the NEC) is no longer read as IEC; a rating decides after the voltage.
The older reviews keep, with reasons, what changed by design: make-control's prompt now carries the given; a fill on two floats held in or asked for its nc lines; an air compressor's switch written open sent back.

**Also.** 1.24.35's small models' run (45245086434): the 0.8B 58 of 117 (EPYC 9V45), the 2B 71 (EPYC 9V74), the 4B 108 (Xeon 8573C); the failed rows saved as `tests/fixtures/bench_run_1.24.35_{0.8b,2b,4b}.json` (59, 46, 9). The 0.8B's make-control was the hint's solenoid line run on; that question now gets the starter's given.

**Tested.** `tests/givens_1236.js` (31): each given fitted and built clean, no given where none fits, the bench's two starters and nothing else, lights, stations, supply, e-stop, the delayed start's overload, the two-float fill held in, `stop PB1 all`, a malformed given refused. `tests/code_checks_1236.js` (29): cut-outs and stops sent back with their lines, right circuits left, US and IEC lines and the button, the practice picked, keep / show / load / forget, modules dropped. The eight reviews replayed (2,700 cases of their own); the 1.24.30-1.24.35 reviews; `npm test` ALL CHECKS PASS. Chromium: the Chat view with the code line and the buttons (sent to Adam).

**Not tested.** No model ran in this session: whether the small models copy a given better than the old example is for the run this push starts (make-control and make-control-b are the bench's only questions whose prompt changed). IEC practice uses Lantern's tags (M1, PB1, OL1): IEC 81346-2's letter codes were not read on a page, so not used, and a question asking for IEC tags gets no given. Hydraulic, pneumatic and mechanical givens are next (the registry takes any kind).

## 1.24.35 — Float switches the right way up: open under the line, closed as the float rises; LS a limit switch, FS a float (2026-11-23)

**What was seen.** Adam, looking at 1.24.34's lift station ladder: "the float switch should be open under the line as in float raises to close circuit -- you have them drawn as float lowers to close circuit -- they would open the circuit when the float level got higher stopping the pumps from running". And, answering the reviews' two questions: "LS1 is typically a limit switch, FS1 would be float switch 1"; of probes Stop, Start, High: "should be high level to start second pump while first is already running and alarm level float at highest for alarm indication".

**Traced to.** DRAW_LADDER drew every switch worked by the machine with the selector's blade: normally open up and clear of the right terminal, normally closed under it -- with the float, diaphragm or bulb hanging below. Read the way a tradesman reads it, a rising float pushed a normally open blade further open, and a normally closed one harder shut: the symbols said the opposite of what the circuit did. Every float in every station Lantern has drawn since 1.24.30, and every pressure and temperature switch since 1.18.0, was drawn so.

**What changed.**
- *DRAW_LADDER.* A float, pressure or temperature switch, normally open: the blade under the line, clear of the right terminal, its float, diaphragm or bulb on a stem under it -- rising closes it. Normally closed: the blade rests on the right terminal from above -- rising lifts it off. Limit and selector switches as before. Their tags and labels sit clear of the float, in a rung and in a branch row under it. Draw's Electrical palette has the float, pressure and temperature switches, normally open and closed. The circuits are unchanged: only how their contacts are drawn.
- *AI_STATION's part reader.* A plain LS with no name, or a name that says what a limit switch is on (a hatch, a door, a valve, open, closed, a guard), is a limit switch, named as not carried; one the AI named for a float's work ("Stop", "Pump 1 On", "High Level Alarm") is still its float. FS is a float switch; the ISA level tags (LSL, LSH, LSLL, LSHH) say their level.
- *Probes Stop, Start, High.* As Lantern read them: High starts the second pump (the lag), the alarm float highest -- now Adam's word, not a guess (QUESTIONS 1 answered and removed).

**Review.** An agent that had not seen the change written made 192 cases (`tests/fixtures/float_review_1235`, replayed by `tests/review_float_1235.py`), with 1.24.34 beside the draft: every process contact in 21 simulated circuits (a pump-down duplex, a fill whose float opens on rise, a low-level alarm, a high-pressure cutout, thermostats), 12 ladders drawn in Chromium, every bench question and 1,221 saved replies (all the same). On the first draft it found 21 high: a rule meant to keep LS-tagged floats by their names made an e-stop ("Emergency-Stop"), an On/Off switch and a Lead/Lag selector into floats, and lost LS floats named "Pump 1 On", "Stop", "High". That rule was taken out for the narrower one above. After the mending 188 agree; 4 kept, all as on 1.24.34: a high-pressure cutout or a heater's thermostat written without nc is drawn as written; a switch tagged S named "Lead Pump On" is not a float; MAKE STATION's "floats low ..." drops the low float.

**Tested.** `tests/float_switch_1235.js` (10): the symbols' blades for float, pressure and temperature, open and closed, and the limit and selector as before; the station's floats all normally open; FS with no name a float, LS with no name a limit switch; LS floats named for their work kept, a hatch's LS, an e-stop, an On/Off and a Lead/Lag selector not floats; probes Stop, Start, High, High Level Alarm read off, lead, lag, alarm. The review replayed; the three reviews of 1.24.34 and `tests/liftstation_1234.js` as they were. The station's ladder looked at in Chromium. `npm test`: ALL CHECKS PASS.

**Not tested.** No model ran. How the symbols look is Adam's to judge (sent to him). Not done: a high cutout written normally open is not sent back with its nc line (a rule of its own, to be reviewed); no NEMA or JIC chart could be opened in this session (its pictures are images), so Adam's word is the source here.

## 1.24.34 — A lift station's schematic, and the drawings it needs: "write a schematic for a typical lift station" is MAKE STATION's; the 35B's own part-and-wire schematics are read as the station; a reply's other blocks are made and shown; an open circuit gets its line (2026-11-23)

**What was seen.** Adam, on his laptop with the 35B (Qwen3.5-35B-A3B-UD-IQ4_XS) on 1.24.33: "write a schematic for a typical lift station. Include any other drawings a lift station would need" (his screenshot; the chat is `tests/fixtures/liftstation_1234/chat_35b.json`). The 35B wrote two MAKE SCHEMATIC blocks in the part-and-wire form: an electrical schematic of 21 parts -- a 480 V source, breakers, a transformer, relays with "K1 Coil" wired, float "sensors", start and stop switches, two motors -- and a P&ID, "mode fluid", with the wet well as a tank, two pumps, check, gate and suction valves. Lantern sent the first back (no electrical part called "breaker", "transformer", "relay", "sensor"; no part COIL; more than 16 parts). The 35B took the floats out to fit; its circuit then was not closed, and nothing was made: "Ask again — fewer, bigger shapes or rows help." The second block was never made nor mentioned.

**Traced to.** (1) Which tool: AI_STATION took a station asked for with "draw", "design", "make", "create" ("draw a schematic for a typical lift station" was MAKE STATION's), not "write"; so the question went to MAKE SCHEMATIC, whose parts are a hobby circuit's (battery, switch, lamp, motor ...), and its prompt was the LED example. (2) Chat built a reply's first block only: a second block was dropped without a word. (3) The failure's advice was the picture's ("fewer, bigger shapes or rows"), said under every action. (4) "the circuit is not closed ... (add the wire that returns to it)" gave no line to write.

**What changed.**
- *Which tool (AI_STATION).* A station written, given, produced, prepared, provided, drafted or needed is the station's when what is written is a drawing of it -- "write a schematic for a lift station", "give me lift station drawings", "write a lift station schematic", "do a schematic for a lift station", "Lift station schematic please". The drawings a station needs asked for as a set ("include any other drawings a lift station would need", "the full drawing set", "what drawings are needed ... draw them") are all three. Not: a plan, an overview, a summary, a specification, a legend or a list of the drawings (documents and words); a question asked in words ("Do I need any other drawings ...?", "List the drawings ..."); "do not include any other drawings" or "I already have the other drawings" (the one drawing named is drawn alone); a device of the station named as the drawing's subject (its alarm dialer, VFDs, RTU, level transmitter, lighting: their own schematics). A station's electrical or wiring schematic, drawings or control panel alone is MAKE CONTROL's (AI_CONTROL: the alternating relay and the floats); a P&ID is the piping's (AI_PUMP_STATION).
- *The 35B's blocks read as the station (AI_STATION).* For a station's question, a part-and-wire MAKE SCHEMATIC is read for what says what the station is: its pumps (a motor only when its name says pump, or no motor is named one; never a dry well's sump pump, a sampler or a portable pump), its floats (a float or level in the type or the name, an FS/LS tag, an ISA tag naming its job -- LSL low, LSH high, LSHH high high; a sensor or probe whose name is a float's job; never a light, fan, hatch, bypass, failure, battery, relay contact, limit switch or transmitter), its wet well (never a dry well or a valve pit), its check and shutoff valves (never the suction or the influent's), its inlet (never a breaker's "Incoming Power"), force main, header and horn. The station is drawn whole from that -- its control ladder, piping and float levels, parts list, how it works and checks -- and what was not carried is named, block by block ("from “Dual Pump Lift Station Electrical”, V1 (source); Q1, Q2 (breaker); T1 (transformer); ...; from “Lift Station Piping and Valves”, V5, V6 (suction valve)"), with why (the station's own control circuit between L1 and L2; a submersible station, no suction piping or dry well). Adam's chat: two pumps; H2 "Low Level Float" off, H1 "High Level Float" the lead (said), H3 "Emergency High" the alarm; gate valves; "no lag float in the AI's schematic: one pump runs at a time" said. A MAKE STATION block anywhere in the reply is the station, and what a block beside it says otherwise is said (its count of pumps, a float or horn the station lacks, heights).
- *Floats.* "Emergency high" is the high level alarm (read as "high" it was the lead float, under the high level one) -- only where nothing in the name starts, runs, stops or cuts off a pump: "emergency high - start both pumps" is the lag, "emergency low", "emergency shutdown" and a low water cutoff are off floats, "Emergency High (Redundant Start)" a start; "start 2", "pump 3 on", "Pump No. 2 On", "all pumps on" are lag floats. A second float of one job with a tag of its own is two floats: a second start is the lag (of two at heights given, the higher), a triplex's further start or lag its own lag float (MAKE LEVELS now takes a lag float for each pump after the lead), two off floats at two heights a redundant off under the off float or the lag pump's own off above it; any other is said not drawn, and the floats named as taken are those drawn. A float named lag and alarm is the lag, its alarm checked too. A label ending in a number ("Float 1", "Lag 2") is never read as inches. Floats with no job are sent back with the AI's own line and each its own job, from the bottom up where heights are given (the same rule, AI_PUMP_STATION's fallback included).
- *Chat (ASSIST_CHAT, AI_ACTIONS rest()).* A reply's other blocks are made and shown under the first (`rec.moreMade`; `rec.more` is the library's other titles), kept across a correction and shown after it, or at the end of the turn when the correction comes back in prose; never twice, never prose that begins "Make sure:" or "**Make Drawing:** if you want ...", never a second station beside MAKE STATION (said instead). The bench's path (`act.solve`) and `rec.made` are unchanged.
- *An open circuit's line (AI_SCHEMATIC).* "like: wire G1 V1" where the way from the source ends at one ground, and "like: wire L1 B1" where it stops at one part, only where that way passes a load (never a short through a switch or a junction); other loose parts are named before the line. In any closed circuit a part wired on one side only, or parts apart from the source's circuit with no source or coil of their own, are questioned -- drawn all the same, and sent back once (the 35B's stop buttons S5 and S7, each on one wire, were drawn as if in series).
- *The failure's advice is the action's own:* "fewer, bigger shapes help" under a picture, "fewer rows help" under a table, else "Ask again."; and the header names what a block was read as ("Lantern made a pump station: Dual Pump Lift Station").

**Three reviews.** Each by an agent that had not seen the rules written nor the reviews before it, with 1.24.33 beside the draft, every bench question and every saved bench reply as a guard. The first (221 cases, `tests/fixtures/liftstation_review1_1234`, replayed by `tests/review_liftstation_1234.py`) found 28 high on the draft: plans and overviews sent to the station; floats named "Stop Float" or tagged FS1 dropped; "Incoming Power" drawn as the sewer inlet; "Float 1" read as 1 inch; "emergency high - start both pumps" made an alarm; the ground line laying a second wire beside the battery's only one; a piping block read and not drawn. The second (249 cases, `liftstation_review2_1234`, `tests/review2_liftstation_1234.py`) found 11 high after those mends: a second start, a triplex's third start and a probe dropped while the summary said they were taken; the ground line closing a short through a switch; a MAKE STATION block after a schematic not read; the station before the drawing word ("write a lift station schematic") still the hobby circuit. The third (282 cases, `liftstation_review3_1234`, `tests/review3_liftstation_1234.py`) pressed on the new circuit questions with 47 right circuits (none questioned) and found two high: "write the electrical schematic for a typical lift station" still the hobby circuit, and the 35B's reply under it sent back. After the mending every case agrees but 17, 6 and 7 kept, each with its reason in its replay: Adam's question not added to the bench (set A and B keep their counts so runs compare); the AI's valve tags no longer named; the 35B's second try, written as told, now questioned for its stop buttons on one wire; a second review's choices the first's judges did not foresee; low cases about two ground symbols, a voltmeter in series, a fuse written as a resistor.

**Also.** 1.24.33's small models' run (44988002193) saved as `tests/fixtures/bench_run_1.24.33_{0.8b,2b,4b}.json` (58, 46, 8 rows): the 0.8B 59 of 117 (58 on 1.24.32, the same EPYC 7763; its oil change ended without END now made), the 2B 71 and the 4B 109 as before; nothing newly failed.

**Tested.** `tests/liftstation_1234.js` (29): Adam's question and its neighbours to MAKE STATION, documents and words not; the 35B's two blocks made into the station (pumps, floats by name and order, valves, what was said and not carried), its piping block alone, a toy circuit not read, jobless floats back as one MAKE STATION; the float words; the open circuit's lines and where none is given; the failure's advice; rest() and whole Chat turns (a circuit and a table both shown; a question in parts its own way; a table held across a correction); Adam's question on the bench's path graded by make-liftstation's checks (MAKE STATION and the 35B's own reply both pass). The three reviews replayed. `tests/station.js`, `liftstation.js`, `control.js`, `electronics.js`, `ai_actions.js`, `bench_1245_small.js` and the six reviews of 1.24.30 and 1.24.31 replayed as they were, but for one kept case: the 2B's make-parallel-lamps of 1.24.4 (a failed row then and now) is questioned for its lamp L2 on one wire. Drawn in Chromium: the station made from the 35B's blocks (control, piping, levels, parts list) -- the floats in order, each pump with its check then its gate valve. `npm test`: ALL CHECKS PASS.

**Not tested.** No model in this session: whether the 35B (or a small model) writes MAKE STATION for Adam's question now that it is offered it is for the laptop and the small models' run of this push. How the station's drawings look is Adam's to judge. Not done: a MAKE SCHEMATIC with industrial parts (breaker, transformer, relay coil) outside a station's or a control's question is still "no such part"; two ground symbols are two parts to the loop check; whether a probe named "High" beside "Start" is the alarm or the lag, and whether an unnamed LS1 on a station's ladder is a level or a limit switch, are Adam's (QUESTIONS 1).

## 1.24.33 — PowerPoint files in Slides: Save .pptx makes one PowerPoint, LibreOffice, Google Slides and Keynote open; Open .pptx makes a deck of one, draws its EMF pictures (Visio drawings) that no browser draws, puts a slide's pictures together, and says what could not come in (2026-11-21)

Adam (2026-11-17): "Anything that is available on commercial software should be available on Lantern as much as possible plus more while being easier to use where possible." Word files came in 1.24.26 and Excel files in 1.24.28; PowerPoint files were next in the plan sent to him, after the pump station (2026-11-20: "Before"). Until now Slides saved a web page, an outline and a printed handout, and could not open a PowerPoint file at all.

**Save .pptx (PPTX_WRITE, PPTX_TEXT).** In a deck, Save .pptx downloads it as a PowerPoint file: wide (16:9), each slide's title in its title box and its text in the content box -- bullet lists at their levels with the master's bullet, numbered lists with their numbers (from any start), bold, italic, underline, strike, raised and lowered text, links as links, headings bold -- its tables as tables (joined cells joined, the header row bold, lines in the deck's text colour), its picture beside the text (or across the slide when there is no text) in its own shape, and its speaker notes as notes. The deck's colours are the file's theme (its background as Background 1, its text as Text 1, its titles as Accent 1, links in a colour that reads on the background), so it looks as Present shows it, and a theme chosen in PowerPoint afterwards recolours it as any deck. What cannot be saved is said: a picture inside a slide's text, an SVG or WebP picture, a table inside a table's cell, more than fits.

**Open .pptx (PPTX_READ, PPTX_TEXT).** In the list of decks, Open .pptx makes a new deck of a PowerPoint file: each slide's title (its title box; on a slide with none, a short first line at the top, or the slide's only line, and that is said), its text in reading order (top to bottom, left to right along a line), with bullets and numbers as PowerPoint shows them -- a paragraph's own, or the one its box's list style, its placeholder on the layout and on the master, or the master's text styles give its level -- and its looks and links; its tables, joined cells kept joined; a chart as a table of its numbers (the values PowerPoint keeps with it, a row a category and a column a series); a SmartArt diagram as a list of its words, a point under another one level in; its pictures; and its notes. A slide in Slides holds one picture, so a slide's several pictures are put together into one, each where it sat on the slide (in a browser; the reader also gives the largest alone, for where there is no canvas). Footers, dates and slide numbers are the deck's, not the slide's, and are left. A dialog says what could not come in as it was, with the slides: pictures put together, pictures in WMF (old clip art: no browser draws them), objects made in another program kept as pictures, video and sound, comments, background pictures, slides hidden in PowerPoint (shown here in their places), and the layout itself. Pictures are made smaller as Slides makes a picture it is given (a JPEG at most 1,200 pixels across), so a deck fits in the browser's storage; if it still does not, the pictures are left out and that is said. A Word or Excel file given to it is refused for what it is. A table on a slide (from a PowerPoint file, or a chart's numbers) is drawn with its lines and room in its cells in the editor, in Present, in the printed handout and in Save .html (it ran its cells together before: "FloatHeight Job").

**EMF pictures (EMF_DRAW, new).** No browser draws an EMF picture, Windows' Enhanced Metafile -- what Visio and older Office put in a PowerPoint file, and the picture an embedded Visio drawing shows. Lantern now plays its records on a canvas and keeps the PNG: the window and viewport, the world transform, saved and restored states, pens (widths, dashes, ends and joins), brushes (solid and pattern), fonts, lines, polygons, curves, rectangles, rounded rectangles and ellipses, paths, clips, text (aligned, turned, underlined), bitmaps, and the raster operations Visio uses for its lines (XOR, NOT XOR, the destination left alone). An EMF+ picture carries the same drawing as plain records beside its own, and those are drawn. Adam's ITW deck's four Visio menus (slide 2) were drawn and compared with LibreOffice's drawing of the same files, side by side: the same panels, gradients, labels, colours and shadows; one etched separator line LibreOffice shows faintly is gone in Lantern's (two XORs over it cancel, as on Windows). An EMF Lantern cannot draw, or one with nothing in it Lantern draws, is said as before. What is drawn is said, "look at them beside the original".

**And from 1.24.32's run (44883265557): a reply the model ended itself is read as ended.** 1.24.32 let a reply held to its block stop without END. The small models' run showed it working -- of the held replies that failed, the 2B's power wheel, pneumatic circuit, Ode to Joy and SI-units cards now stopped by themselves (on 1.24.31 they ran to the limit), and its orchestra piece passed -- and showed what Lantern had not caught up with: a block with no END was still read as "cut off before END". The 0.8B (on the same processor as 1.24.31's run, an EPYC 7763: 58 of 117 against 59) wrote a whole oil change in three steps and stopped, and Lantern asked it for a shorter one; its deck of one card was told to "make fewer cards". Traced to the readers of DOC, SLIDES, CARDS and PLAN, which take a missing END as a reply cut short -- true before 1.24.32, when the grammar would not let a reply end anywhere else. Now the server's own word decides: AI.callServer keeps the reply with its finish (finish_reason), and AI_ACTIONS' build closes the last block when the reply it is reading is the one the server gave last (the shorter's whole length, up to 200 characters, compared from the end) and the server says it stopped ("stop") -- unless its last paragraph is one sentence of prose (the second review, below); a reply cut at its length ("length"), any other text, or no finish known is read as before. tests/ai_actions.js's server now says "length" for the real looping replies of 1.9.8, as they were cut. The runaways left (the 0.8B's five, the 2B's four, the 4B's sunset drawing) write the same line again and again until their tokens run out: the end of a reply was never what held them, and Lantern's runaway check names them. The failed rows are saved as tests/fixtures/bench_run_1.24.32_0.8b.json, _2b.json and _4b.json (59, 46 and 8 rows); tests/station.js replays the oil change (read whole with "stop"; cut off with "length", with another reply, with no finish).

**The first review (tests/fixtures/pptx_review1_1233, replayed by tests/review_pptx_1233.py).** An agent that had not seen the reader and writer written made 301 cases of its own: 41 decks read (PowerPoint's layouts, tables, charts, pictures, reading order, text and notes, PowerPoint's own parts, Google Slides', Keynote's and LibreOffice's files, Strict, 4:3, sixty slides, damaged and wrong files), 49 decks saved and each checked against the schemas, in python-pptx and LibreOffice, read back, and judged as PowerPoint would show it, and the Slides and Chat buttons. On the first draft 263 agreed. Mended:
- reading order (high): boxes side by side with uneven tops, a comparison's two columns and a before-and-after were read across. The slide is now cut where no box crosses -- into columns when the gap between them is the wider, so a heading stays with its points; else into rows -- and boxes that overlap both ways are read along a line when they share most of their height;
- text too long for its box (high): saved at 24 pt with PowerPoint's shrink-to-fit on but no size stored, and PowerPoint shrinks only when the text is edited, so it would draw fifteen points off the slide. Lantern now works out the size that fits (Georgia's letters about half an em, a line 1.2 em, the master's spacing) and stores it as PowerPoint does (fontScale), for the content and the title; under 60% it is said;
- a slide with an empty title box took its text as its title; now only a slide with no title box at all does;
- one damaged part (a slide, notes, the author, a layout) refused the whole deck: now a damaged slide is said and left out, damaged notes are said, and the rest is read;
- the theme's Dark 1 was white for a dark deck, so a table added in PowerPoint (its own style) would be white on pale: Dark 1 is now the darker colour and Light 1 the lighter, and a dark deck maps its background to Dark 1, as PowerPoint's dark themes do;
- a photo turned, flipped or cropped in PowerPoint came in as stored: now each picture carries its turn and crop, and Slides shows it as PowerPoint does (said as kept as stored where there is no canvas);
- a password-locked file was called an old .ppt: locked files, .ppt, .odp, Keynote, PDF and empty files are each said for what they are, with what to do;
- lettered and roman lists came in numbered (and are saved as lettered and roman); a chart's percentages and dates came in as stored fractions and day numbers; notes lost their blank lines and line breaks; sections were not said; All Caps and right-to-left paragraphs were lost; a joined cell over more rows than its table was saved as written (LibreOffice drew it broken); a table's caption, a block of code's lines, a list item's second paragraph's place, and a link with a space in it were lost or wrong; the file chooser greyed out .ppsx and .potx, and a show's name kept its extension.
After the mending 294 agree; 7 are kept with the reason in the replay: a box beside the lower of two boxes read after the column it stands beside (PowerPoint's own order); two of the review's checks share a name and want opposite things of a blank line in notes; a table inside a list item saved under the text (a frame of its own); and the four theme-readability checks read Light 1 as the background, as a light theme maps it -- tests/pptx.js now reads each of Slides' five themes through the colour map: background the deck's, text 4.5:1, titles and links 3:1.

**The second review (tests/fixtures/pptx_review2_1233, replayed by tests/review2_pptx_1233.py).** Another agent, that had seen neither the code written nor the first review, made 210 cases after the first mends: 40 decks read (grids, timelines, comparisons, charts with percents, dates and two levels of categories, SmartArt, pictures put together, turned and cropped in Chromium, damaged and wrong files), EMF pictures of its own drawn in Chromium and by LibreOffice, decks saved and checked against the schemas, in python-pptx and LibreOffice, read back and measured with Gelasio (Georgia's widths), and the stop rule below tried with prose, <think>, two blocks and older replies. On that draft 174 agreed. Mended:
- the stop rule (high): a reply with no END whose last paragraph is one sentence of prose -- "I hope this helps with your talk!", "Let me know if you need more items.", "This blinks the LED once a second." -- had the sentence put on a slide, in the table and in the program. Such a reply is now left open as before, and an open program or table leaves the sentence outside it, as prose after END is; "END." ends a program; a short reply whose start Lantern changed (a <think> part taken off, "= MAKE") is still recognised as the server's;
- EMF (high): a LineTo inside a path started a figure of its own, so a triangle drawn MoveTo, LineTo, LineTo, CloseFigure, FillPath came out blank; arcs, chords, pie slices, hatched brushes and gradient fills are now drawn too, and a small bitmap is stretched pixel by pixel as Windows does;
- a chart (high): a percent sign written as text (0"%" or 0\%) multiplied by 100 (40 shown as 4000%); dates are now shown in the format's own order and words (3-Mar-25, 3/4/2025, 2022) and percentages with their decimals; categories in two levels are named "2023 Q1"; SmartArt is read in the diagram's own order;
- reading order: a grid of alike boxes (steps 1 to 6 in a 3 by 2 grid, a recipe's four steps, the four seasons) read down its columns; a timeline staggered above and below its line read row by row; headings just under the title read across. The title box now takes no part in the cut; a grid of alike boxes is read row by row; a staggered timeline left to right;
- text in capitals was stored at full size and ran off the slide: each letter is now measured at its own width (capitals 0.7 em);
- a damaged list of the file's parts ([Content_Types].xml) refused the deck; right-to-left text was lost on saving; and the Open .pptx file box showed on the page when the chooser was closed (its hiding sat inside a comment).
After the mending 203 agree; 7 are kept with the reason in the replay: a timeline of years over their words read as a grid (nothing in the file tells it from a grid of steps), LibreOffice's save of that slide read by its columns, LibreOffice numbering a second list on from the first, a line after a table saved above it, the 60% note on a slide Lantern's estimate puts just over, a block ended by the next MAKE block called cut off as before, and a shape drawn twice with a XOR pen.

**Chat.** MAKE SLIDES' result offers Save .pptx beside Open in Slides, and the command list says "Save .pptx makes a PowerPoint file".

Adam's ITW deck (ITW's training material: tried in the session, not committed): three slides, read as "ITW GSE" (its text, and its five pictures -- the logo, the GPU, the aircraft -- put together as they sat), "Default Menus" (its two lines, and its four Visio drawings drawn from their EMF and put together) and "End of 400 Hz Part"; photographed in Present in Chromium and looked at; saved again, every part valid against the schemas and drawn by LibreOffice.

**Tested.** tests/pptx.js (29): a deck saved and read back (titles, lists at their levels, numbers from 4, looks, links, a table with joined cells, headings, line breaks, pictures, notes, the title); the package (every part XML, named in the content types, every relationship's part there, slide ids, 16:9, the theme's colours, Night by default); what a save cannot keep said; decks from python-pptx (tests/fixtures/pptx_1233/make.py: the master's bullets, levels, a link, boxes left to right, a slide titled by its first line, a joined row, a chart, a group, a hidden slide, a numbered list from 3, an EMF picture, the larger of two pictures; a SmartArt diagram written as PowerPoint writes one) and the same decks saved again by LibreOffice; files that are not presentations; Save .pptx and Open .pptx in Slides (the dialog); MAKE SLIDES' Save .pptx; Slides' guide. tests/pptx_lo.py: Lantern's saves of every fixture, the test deck and a MAKE SLIDES deck, each part valid against the ISO/IEC 29500 schemas (pml.xsd, dml-main.xsd, the package's), opened by python-pptx with every title in its title box, by LibreOffice with a page a slide, and saved again by LibreOffice and read back with the same titles. tests/browser/slides_pptx.py in Chromium on a laptop and a phone's screen: Open .pptx through the file chooser, the dialog, the picture made a JPEG and a 2,400-pixel one brought to 1,200 by 800, a table drawn with its lines, an EMF (LibreOffice's of tests/fixtures/pptx_1233/menu.svg) drawn with its green circle where it is, two pictures put together side by side as on the slide, Save .pptx downloading a file python-pptx opens. A turned and a cropped photo, and the Slides themes' colours read through the colour map (text 4.5:1, titles and links 3:1). The renders were looked at. The two reviews above, replayed in npm test. tests/station.js (55) and tests/ai_actions.js (105) for the stop rule; the third station review of 1.24.31, which reads every bench reply against 1.24.30, now keeps two cases the 1.24.33 rules change by design (A-04: the 2B's closing sentence no longer a row of its table; A-56: twelve replies its server says stopped are made where they were called cut off). npm test (ALL CHECKS PASS).

**Not tested.** PowerPoint itself, Google Slides and Keynote: none is in this session. Whether PowerPoint opens the saves without asking to repair is Adam's to try (QUESTIONS 1), as it was for Word and Excel files. How the saved decks look is his to judge. The stop rule with a real model: the small models' run of 1.24.33 starts with its push. EMF pictures from Visio other than the four of Adam's deck, and EMF+ only pictures (drawn as nothing, and said).

## 1.24.32 — A reply held to its block may stop when it is done: END is no longer required, so a small model is not made to run on to its limit (2026-11-21)

What the small models' run of 1.24.31 showed (run 44867258186): 1.24.31 held a reply to its block's shape whenever Lantern had asked for only a block -- a correction, the block asked for after an explanation. Of the questions held to a grammar, the 0.8B passed 1 of 22, the 2B 4 of 17, the 4B 9 of 13. Of the 38 failed rows held to a grammar, 14 had no END and had run to the token limit: the 2B's songs went on for 95 and 174 bars ("| D | F# | A | C |" over and over), its weekly safety checklist was cut off, the 0.8B's waltz melody filled the reply, the 4B's sunset drawing never finished. The lift station passed on all three models.

Traced to the grammar: it ended `(line "\n")* "END"`, so llama.cpp let the reply end at END and nowhere else. A model that was done -- that would have stopped after its last line, as it does without a grammar -- could not; the end of a reply was not a token the grammar allowed until END had been written, and a small model that does not think to write END goes on writing lines until its tokens run out. Each of the 14 replies, cut at its last whole line and run through llama.cpp b11435's own grammar code with 1.24.31's grammar, is refused with "cannot end".

**What changed (AI_ACTIONS' grammarFor).** A reply now ends `(line "\n")* ("END" | line)?`: it may stop after any line, or at END, and nothing may follow END. A free line (a kind whose lines are not held to first words: SCHEMATIC, ELECTRONICS, SHEET, DOC, CODE, MUSIC, DRAWING ...) is any line but END itself, so END still closes the block where a model writes it. The block reader already took a block without END (a reply cut off had always been read up to where it stopped), and does the same here: "MAKE STATION: Lift station / pumps 2 / floats off lead lag alarm" with no END is the whole station.

**Tested.** The 1.24.31 run's failed rows saved as tests/fixtures/bench_run_1.24.31_0.8b.json, _2b.json and _4b.json (58, 47 and 8 rows, as the models wrote them). Every grammar Lantern sends read by llama.cpp b11435's grammar parser, and every block and reply in tests/fixtures/grammar_1231 run through it token by token (tools/gbnf_check.py): the 14 runaway replies, each cut at its last whole line, are now let stop (under 1.24.31's grammar each is "cannot end"); a block with or without END is let through; prose after END, before MAKE, or a line of prose in a block held to first words is held out as before; a sheet with rows "ENDS", "EN" and "E" is let through. tests/station.js (53: those, a block without END read whole, a control block's other names on CONTROL's lines). The three reviews of 1.24.31 replayed with their grammar cases run again through llama.cpp: two cases now disagree by design and are kept with the reason (the second review's GS-35, "no END, held out", is let through now, and only that sample of its group; the third review's F-26 looked for the free line in its old form). npm test (ALL CHECKS PASS).

**Pushed twice.** The branch's first push started no run (the same commit was pushed to the wip branch a second later, and GitHub counted it as already pushed, it seems); this note is the commit that starts the small models' run.

**Not tested.** Any model generating under the new grammar: no model files reach this session. The small models' run starts with this push; read the summary's "Held to a block's grammar" line and the held rows' replies for length and END. Not changed: a single line that runs on (the 0.8B's waltz wrote its whole melody on one line) is not stopped by this; only the end of a line now lets the reply end. The grammars were checked with Qwen2's vocabulary, not Qwen3.5's. The processors of the 1.24.31 and 1.24.30 runs all differ, so their scores are not compared here.

## 1.24.31 — A pump station from one short description: its control, piping and float levels drawn together, with its parts list, how it works and the checks to make; a duplex with no floats gets the usual four; a reply Lantern asked to be only a block is held to that block's grammar (2026-11-20)

Adam (2026-11-20), after 1.24.30: "How far can we theoretically get with Lantern the way we are going. Can we design a system so it automatically does what is necessary in most instances for such things as the lift station or other common things?" Asked whether that should come before .pptx in Slides: "Before".

What the runs of 1.24.30 showed: asked for the lift station's three drawings, the 2B wrote a duplex with no floats (twice), and the 0.8B copied the instructions' prose into its block. A station is one thing with three drawings; three blocks, each with its own way of writing, is a lot to ask of a small model, and the pumps and floats had to be said three times and agree.

**MAKE STATION (AI_STATION, new).** The AI says what the station is, in as few lines as the question gives:
    MAKE STATION: Lift station
    pumps 2
    floats off lead lag alarm
    END
and Lantern makes all of it from that: the control circuit (MAKE CONTROL's alternating relay), the piping (MAKE PIPING's) and the float levels (MAKE LEVELS'), each from the same pumps and the same floats; then the parts list, read off the three drawings (the pumps, each pump's check and shutoff valve, the valve vault, the floats, the starters and their overloads, the lead and lag call relays, the alternating relay, the lights); how it works, in the order it happens, with the circuit's own steps rung by rung; the checks to make when it is set to work; and what Lantern does not know (each pump's duty, motor and minimum submergence, which set the off and lead floats; the pipe sizes and the float heights not given; the control voltage and the ratings). What the block leaves out is the usual and is said: two pumps (or as many as the question asks for: a simplex, a duplex, a triplex), the four floats off, lead on, lag on and high level alarm, a run light on each pump and a red light on the alarm. Heights, the well's depth, the inlet's invert, the force main, the valves' kind (gate, plug or ball) and the control voltage are each a line, said above the line in the guide (what stands after a line is copied with it, 1.24.6). The guide's own lines copied as they stand read as the usual: "float FS2 "lead on" <height>" is a float with no height, and the guide's prose copied into the block is read as nothing. One pump: no alternating relay, the pump on its float and held in until the off float. Three or four pumps: the piping and the levels are drawn, and the control is not (Lantern's alternating relay takes two pumps in turn), said. Chat shows the three drawings and the rest under them; Open in Writer makes one document of it all with the drawings; each drawing opens in Draw; Save .pdf saves the text.

A question that asks for two of a station's drawings or more, or for a station designed or drawn as a whole, or for its parts list, sequence of operation or commissioning, is this one block: only MAKE STATION is offered (AI_ACTIONS offers a tool that takes the whole question alone) and the question is not split into parts (AI_PARTS). One drawing alone ("draw the plumbing for a lift station") is still its own block, and a PLC program for a station is still a program. A station question answered with the drawings' own blocks -- the 35B's MAKE CONTROL, or all three as 1.24.30 asked for them -- is read as a station: each block written is drawn as written, and the drawings not written are made from what they say.

The bench's two lift stations (make-liftstation, Adam's own question, and make-liftstation-b) are graded on the station's drawings: the control as before, the piping and the levels as its parts. Their model answers are one MAKE STATION block each.

**The usual four floats (AI_CONTROL).** A duplex MAKE CONTROL with an alternating relay and no floats at all (the 2B's, on 1.24.30) gets off, lead on, lag on and high level alarm, from the bottom up, and the alarm its light; said. Only for a wet well's two pumps (a lift station, sewage, a sump or storm water in the question or on the coils), and only where nothing else starts them; a duplex with some floats but none to start or stop the pumps, two compressors or two generators on an alternator, and a duplex a controller or a button starts are sent back as before.

**A reply held to its block (AI_ACTIONS' grammarFor).** When Lantern asks for only a block -- its correction, the block asked for after an explanation, the next part of a question in parts -- the next request carries a grammar (llama.cpp's GBNF) that lets the model write that block and nothing else: MAKE <kind>: and its title, its lines, END. For a kind whose lines begin with known words (MAKE STATION, CONTROL, PIPING, LEVELS), each line must begin with one of them, so a line of the instructions' prose cannot be written inside the block. The grammar is sent only to llama.cpp's server (it answered /props) and only on those asks, never with a question's first request; a server that refuses it gets the request again without it, and no grammar for the rest of the session. The bench's rows say how many calls were held (and the log's summary which questions). tools/gbnf_check.py reads each grammar with llama.cpp's own grammar parser (b11435, the kit's engine, loaded with a vocabulary-only model file) and runs right blocks and wrong replies through it: every grammar parsed, and every block and reply did as it should (tests/fixtures/grammar_1231).

**The checks, read on their pages.** A separate agent checked every statement in the checks, the parts list, how it works and what Lantern does not know against pages it opened: OSHA 29 CFR 1910.146 and 1910.147, 1926 Subpart AA (Cornell's copy), the Ten States Standards 2014 (Ohio EPA's copy), Ontario's guidelines (ontario.ca's edition of 2008) and a pump maker's start-up (Hydromatic S3R/S3RX). Each figure it gave was then read again on its page here before it went in. What it changed: nobody goes into the wet well after a worker who has collapsed there -- call for rescue; methane can catch fire or explode; a construction job's confined spaces are 1926 Subpart AA's, not 1910.146's; the lockout no longer forbids touching the floats that the next checks lift, and says to switch the power on only with everyone clear (1910.147); the shutoff valves are opened before any pump runs (the maker's step 2); a three-phase pump running backwards may still sound normal; the pump's current is checked against its nameplate; the cables enter the panel through sealed fittings (Ten States 44.32); the cycle is run several times. The floats are 300 mm (12 in) apart up and down and 450 mm (18 in) side to side (Ontario 7.2.5 says both; Lantern had only the first). The alarm Lantern draws is a light on the control circuit's power, and a station's alarm should have backup power of its own and reach someone at any hour (Ten States 46): said, with the gas rating of what is in the well (42.35), ground-fault protection (44.33), a blower for any entry (42.75), pumps of one size each able to take the peak flow (42.31) and what keeps the well from overflowing in a power cut (47.2).

**The first review.** A separate agent, which had not seen the rules written, made 303 cases of its own (tests/fixtures/station_review1_1231/, findings.txt): MAKE STATION written the ways models write it, each drawing judged -- the ladder simulated over a fill and pump-down, each pump's valves, the levels' order and scale, the parts list, how it works and the checks set against the drawings; routing with every bench question as a guard; the drawings' own blocks read as a station; the floatless duplex beside 1.24.30; and the grammars run through llama.cpp's parser. On the draft 212 agreed. The worst, all mended:
- Anything made about a station -- a slide deck, a spreadsheet of run hours, flashcards, a maintenance schedule -- was offered MAKE STATION alone. Another tool's thing keeps its tool now, and a station's drawings beside it are one part of the question ("the control and the piping, then a slide deck about it": the station whole, then the deck).
- A loose word in the question overruled the block's count: "a duplex where one pump runs and the other stands by" became one pump, and "upgrade a simplex to a duplex" too. The question's count overrules the block's only when it names one count.
- "pumps 2 x 5 HP" and "pumps 2 rated 200 gpm" were read as 5 and 200 pumps and sent back with "like: pumps 4". The first number on the line is the count, and "1 duty + 1 standby" is two.
- One pump with a duplex's floats was wired through all three floats in series, unlike what the sequence said. A lag float with one pump is left out now, and said.
- Heights written before their floats ("2 ft off, 3 ft lead ...") moved up one float, and the moved heights went back as the line to copy.
- Read as a station, a control written with "level LS1" floats had the levels drawn with four other floats. The station now takes the control's floats as MAKE CONTROL reads them; what the blocks disagree on is said, and a one-pump control for a two-pump question goes back with the line.
- "duplex" alone made a two-family house, a receptacle, air compressors and a booster into a lift station, and the floatless duplex's four floats went into any two motors on an alternator: both now need a wet well's word (a lift station, sewage, a sump, storm water).
- Also mended: a MAKE SCHEMATIC of the piping is the station's piping, and any other block for a station question gets the station asked for once (Chat and the bench); two alarm floats each keep their own light (both were lit by either); a high-high alarm and a lag pump's own off float are kept; inch marks; a four-letter ISA tag in the levels; "inlet 8 in" is the pipe's size, not its invert; a depth after a diameter; five pumps draw the levels and say what is not drawn; a sump's low and high level floats; a sump pump is one pump; the title's simplex; the check valves' kind; the grammars hold every word their parsers read, in any case, with a list's bullet or number and blank lines; a correction that names another kind is not held to the old one's grammar.
After the mending 298 agree; 5 are kept with their reasons (tests/review_station_1231.py): a lag float with one pump left out and said, as the case allows; the high-high alarm's own light, which the case's simulator cannot raise; a one-pump control questioned with its drawings kept; a MAKE SCHEMATIC of the piping read as the station, as the finding asked; and a judge that reads the grammar's old form, the lines it named being run through llama.cpp and let through.

**The second review.** An agent that had seen neither the rules written nor the first review made 242 cases after those mends (tests/fixtures/station_review2_1231/, findings.txt): 175 agreed. The worst, all mended:
- "Draw a motor starter circuit, then the piping and the float levels of a duplex lift station" offered MAKE STATION alone, and the motor starter was never asked for (1.24.30 drew it). A question that asks for a station and another machine or a picture is in parts now, the station's drawings one part; another machine named before the station ("a motor starter circuit for a lift station") is what is asked for.
- The count of pumps from words ("one duty, one standby" read as one), "3x 2 HP" (read as 2) and "2x 15 HP" (15); "3 pumps" with the number first was not read.
- A control and a levels block that disagreed (FS3 the alarm in one, the lag float in the other): how it works, the checks and the parts list followed the levels, not the circuit drawn, so a person would lift the wrong float. They follow the circuit drawn now, the disagreement is said, and the station goes back once as one MAKE STATION block, naming the float; a correction asks for the block whose drawing has the problems (the levels', not the control that was right).
- Also mended: "lead pump on 3 ft, lag pump on 4 ft" went back as two heights for one float; "pump 2 on", "lag off", an alarm on a line of its own and floats written tag first ("FS1 off 2 ft") were lost; a label beginning with a digit ("2nd pump start") was read as 3 in; heights left out between two known ones were all given the same midpoint, and a unit written once at the end was dropped; a piping of three pumps beside a duplex is said; the four floats went into two generators, odor units or heaters at a lift station; a "lag on / alarm" float lit nothing once each alarm had its own light; a horn drawn on the high-high float only was said to sound at the high level one, and the alarm line of what Lantern does not know is said as the station is; "power 480 V 3 phase" and a sentence after "Power:" were drawn as the ladder's rails (a control voltage only now -- the cautious reading: a control relay wired to that label would be at 480 V); "8' x 8' x 12' deep"; a main breaker read as the force main; a sump pump with a backup pump is two pumps; and a grammar is counted only when it was sent.
After the mending 229 agree; 13 are kept with their reasons (tests/review2_station_1231.py), most of them questions in parts that split as 1.24.30 split them.

**The third review.** An agent that had seen neither the rules written nor the other reviews made 211 cases after the second round of mends (tests/fixtures/station_review3_1231/, findings.txt), pressing on over-reach with 1.24.30 beside it: 154 agreed. The worst, all mended:
- "With one pump out of service", "one running and one standby", "if one pump fails" and "one pump at a time" were each read as a station of one pump, and the backup pump the question asks for was dropped. "One pump" is a count now only where it describes the station ("a one pump station").
- A rating was read as the count: "pumps 5 HP x 2" as five pumps, "150 gpm, 2 of them" as 150, "480 V, 2" as 480, "3 phase" as three, "1 + 1" as one. A rating is never the count now; "x 2", "2 of them" and "1 + 1" are.
- A sewage works' other machines were drawn as a pump station: an aeration blower, a standby generator, a vacuum sewer station, a sampler, a sluice gate, a belt press, UV, a trash rake, digester mixing pumps, a chlorine contact tank, a jetting truck; in Chat a right blower starter was followed by "the question asks for a pump station". Such a question is that machine's now, unless it names the station's floats or wet well.
- One alarm float worded two ways ("alarm" in the control, "high level alarm" in the levels, the same tag) became two floats, one of them in no drawing. The same tag is the same float.
- The four floats were added to a duplex whose pumps a level controller's contacts or a start button already start; in the hand-start circuit the start button no longer worked in an empty well. Not now: such a circuit goes back as in 1.24.30.
- Also mended: "how", "why", "should", "explain" questions are not a station to draw; a correction of several blocks asks for them all again, the one with the problems mended (a lone corrected levels block had left the model's 24 V DC control and horn behind); the parts list lists every device of the control drawn (the 35B's selector switch SS1, a fuse, an emergency stop, a test button); how it works speaks of an alternating relay only when one is drawn, and of one pump's alarm as one pump's; a table beside a station is the sheet's; "Off float 2 ft" lines, a redundant off float, digitless ISA tags (LSL, LSH) drawn FS1 to FS3 in every drawing, "off-2ft", an inch mark before a label; and the grammar lets "2 pumps" and "Two submersible pumps" through.
After the mending 202 agree; 9 are kept with their reasons (tests/review3_station_1231.py). The first two reviews replay as before (297 and 228 agree, 6 and 13 kept).

The three reviews of 1.24.30 replay on Lantern without AI_STATION (they reviewed the path of three drawings made one at a time, which a Lantern without it still takes); their drawings in Chromium read a station's own drawing of the block's kind; their cases that changed by design are kept with the reason (a floatless duplex now gets its floats; the bench item's model answer is MAKE STATION).

**Tested.** npm test (ALL CHECKS PASS), with tests/station.js (49: Adam's question routed to MAKE STATION alone; the guide's example, an empty block and the whole guide copied each a right station; heights, the well, the inlet, the force main, valves and the control voltage each where it goes; one pump, three pumps; the 35B's own block and the three 1.24.30 blocks read as a station; both lift stations' model answers graded on the bench's path; Chat's view, Open in Writer, the block asked for after prose held to its grammar; the server call sending a grammar only to llama.cpp and dropping it when refused; the floatless duplex), the three reviews of 1.24.31 replayed, the three of 1.24.30 replayed, tests/liftstation.js (45, on Lantern without AI_STATION), tests/ai_actions.js and tests/music.js (thirteen actions). Every grammar Lantern sends was read by llama.cpp b11435's own grammar parser and every block and reply in tests/fixtures/grammar_1231 and the three reviews' grammar cases run through it token by token (tools/gbnf_check.py, with llama.cpp's Qwen2 vocabulary file). The station's three drawings and its Chat view were drawn in Chromium and looked at.

**Not tested.** Any real model: every Chat and bench case is a scripted stand-in. A model generating under a grammar was not run (no model files reach this session), nor the kit's llama-server taking body.grammar beside chat_template_kwargs; the small models' bench run starts with this push and reads both. The grammars were checked with Qwen2's vocabulary, not Qwen3.5's (the grammar is matched on each token's text). How the drawings and the Writer document look is Adam's to judge (the sheet is sent with this version).


## 1.24.30 — A lift station in three drawings: the alternating relay, the piping, the float levels, made one at a time; Start Lantern and the desktop Lantern no longer share an address (2026-11-20)

Adam (2026-11-20), with a screenshot of his Chat on 1.24.29 and the 35B: "here is another addition and/or correction to lantern that we need to make based on the query from the user. The AI needs help breaking this down so it can successfully execute the request". The question was "create a diagram for a typical 2 pump lift station control with alternating relay. Then create a plumbing schematic for the same and a drawing showing float level positioning". The 35B answered that it could not draw, and described all three in prose (with the gate valve before the check valve, and float heights in percentages of nothing). Asked for the block, it wrote MAKE CONTROL with "alternating AR M1 M2", which Lantern did not know; asked again, it wrote the alternating relay as a coil with nothing switching it, and pump 2 the same, and nothing was made. Its replies are in tests/fixtures/liftstation_1230/run_35b.json, as written (from the screenshot; the screenshot is not kept).

**The alternating relay (AI_CONTROL).** MAKE CONTROL has a line for it: alternator AR M1 M2 (what the 35B wrote as "alternating AR M1 M2" is read so, and a coil called the alternating relay where there is no such line is one). The AI names the floats by what each is for -- "off", "lead on", "lag on", "high level alarm", or the 35B's "stop low", "start high", "alarm high high" -- and Lantern wires the one usual duplex itself: a lead call relay pulled in by the lead float and held in by its own contact until the off float opens; the alternating relay fed by it, changing over each time the call drops out, so the pumps take turns to lead; each pump on the call while the alternating relay has it leading; a lag call that runs both pumps; the alarm light or horn on the alarm float. It says what it added and what it moved: the floats the 35B wrote on M1 call the pumps through the relays; the alarm light it wrote on the alternating relay is lit by the alarm float; with no lag float one pump runs at a time, and a lag float would start the other. A rung can now have branches of several contacts side by side ((CR1 and AR) or CR2). Floats not named by their job, two for one job, no off or lead float, an alternator that does not name two pumps: back with the lines to write. A pump station's question is shown the alternator and the usual duplex as its example; a starter's question is shown what it was. Both of the 35B's blocks are drawn now, as written.

**The piping and the float levels (AI_PUMP_STATION, new).** MAKE PIPING draws a pump station's piping: the wet well, the inlet coming in, the pumps on its floor, each pump's discharge up and out to a valve vault beside the well through its check valve and then its shutoff valve (gate, plug or ball), joining the header that leaves as the force main, and an inverted J vent. As the Recommended Standards for Wastewater Facilities (the Ten States Standards, 2014) have it: a shutoff and a check valve on each pump's discharge, the check valve between the shutoff valve and the pump (42.52); a submersible station's valves in a separate valve chamber (44.4); an inverted J tube for the air (42.64). A valve left out is added and said, with why. MAKE LEVELS draws the wet well in section with each float on its cable at its level, off, lead on, lag on and high level alarm from the bottom up, and the inlet at its invert: to scale when every float has a height (feet, inches, metres, centimetres, millimetres), in order and said to be not to scale when none has. Heights out of order go back with what to write; floats closer than 300 mm (12 in) are said (Ontario's Design Guidelines for Sewage Works, 2008, 7.2.5, has them at least 300 mm apart), and so is an alarm at or above the inlet's invert (the inlet sewer fills before it sounds). It says that the off level is the pump maker's minimum submergence, which Lantern does not know. A plumbing question is no longer offered the electrical schematic, nor a float-levels question a picture on the grid.

**A question in parts (AI_PARTS, new).** A question that asks for several things Lantern makes is made one at a time. Lantern reads its parts -- sentences, "then", and "and a drawing ..." where what follows asks for another thing -- and a part that says "for the same" is read with what came before it ("a plumbing schematic for the same" is the lift station's). The instructions carry the first part's tool and the list of all of them; when its block is made, Lantern asks for the next with that part's own instructions, and so on; a part answered with prose is asked for once; blocks for several parts in one reply are all made. A detail is not a part ("and the oil returns to the tank", "and show the total on the picture"), and things of one kind side by side are one part ("a circuit with a battery and a lamp"). The same in Chat and on the bench's path. Adam's question is on the bench (make-liftstation), graded part by part.

**The first review.** A separate agent, which had not seen the rules written, made 351 cases of its own and 14 drawings in Chromium (tests/fixtures/liftstation_review1_1230/): the duplex control written every way a model might, each worked over a fill and pump-down by a simulator of its own; the piping and the levels in every unit, against the Ten States Standards and Ontario's guidelines (all nine statements Lantern makes checked out); questions in parts, and the bench's questions left whole. On the draft 248 agreed. The worst: a detail in a sentence of its own ("Use plug valves", "The well is 10 ft deep", "Add an emergency stop", "explain it") became a picture on the grid of its own -- 23 such; "then draw the piping", "the piping for the same" and "the piping for it" became that picture too, not MAKE PIPING; "both pumps off", "lead/lag off" and "high level alarm on" floats were read as two floats for one job; a model that wires its own lead call relay was told the relay had nothing switching it; 3'6" and 3 ft 6 in were read as 3 ft, and depths below grade as heights (the floats sent back as out of order); an air release valve or a bypass took a pump's shutoff valve; an alternating "transfer" or "flasher" relay that is no pump's was refused; an overload's trip light was lit while the overload was healthy (as on 1.24.29: its open auxiliary contact is drawn now). After the mends 342 agree; kept are the 35B's "lead/lag select" switch (drawn as written, and said), ISA tags kept as written, a four-letter tag read as the tag, three valves now drawn on the force main and said, "a sheet of the seed costs" (no sheet offered, as before), and Adam's question itself, split by design (tests/review_liftstation_1230.py).

**The second review.** A second agent, which had seen neither the rules written nor the first review's cases, made 624 more after those mends (tests/fixtures/liftstation_review2_1230/, FINDINGS.md): 555 agreed. The worst, all mended:
- 1'-6" and 1 ft-6 in (a dash between the feet and the inches) were read as 1 ft, drawn and labelled so; a right block went back as out of order.
- With depths below grade, the floats were turned into heights and the inlet was not: in a 20 ft well an inlet 12 ft down was drawn 12 ft up, and the alarm above it was not warned of.
- "alternator ar m1 m2" in lower case (or "Ar") went back with the line "alternator M1 M1 M2". The tag is read in any case now, and a pump's tag (M1, KM1, P1) is never the relay's.
- A second MAKE CONTROL written when the piping was asked for was counted as the piping, and Lantern said the piping was made; a MAKE SCHEMATIC for the piping went back told to write MAKE CONTROL; a control block wrong twice was then said to be made. A block that no part still to make takes now asks for the part again with its own instructions, once, and a part not made is said not made, in Chat and on the bench's path.
Also mended: numbered lists ("1) ... 2) ..."), "as well as", "plus", "along with", "First ..., second ..., and third ...", and a colon's heading ("Draw a 2 pump lift station: the control, the plumbing and the float positions") are split as asked, and more than five things are not; "a spreadsheet of the pump run hours" is a sheet; a list's "... for a duplex lift station" reaches each part's instructions; thousands written 1,050 mm, 1 050 mm and el. 1,047.0 ft; "6 ft diameter, 12 ft deep" and "8 in sewer at 6.5 ft" (a size is not a height); "float FS1 off 2 ft" without quotes; an inlet given another way than the floats goes back; KM1 (IEC's motor contactor) and a coil labelled "pump 1 starter" get their overloads; "low level", "high level" and "high high level" floats are off, lead and alarm; OL1 and OL2 with no coil named go in M1's and M2's rungs (said); a triplex, an alternator on pressure switches and a question asking for an alternating relay answered with none go back with lines that are right for them; the line to write names the block's own floats (ISA tags in their order); a hand-off-auto switch is given its line; an air compressor's or a boiler's duplex is not shown the pump station's example; an off float and an on float in one rung of a pump that empties are its stop and start, held in between (in series it short-cycled at the on float, as on 1.24.29), and said -- a fill pump's are left as written; swing and ball check valves are checks, valve CV1 P1 "check" too, a rising main is the force main, an inlet's gate is said and not drawn as a pump's; the piping's example has two pumps, and a block with fewer pumps than the question asks for gets the rest, said; "the valves and pipes", "the force main and valves", "a section of the wet well with the float switches" and "where the floats go" reach their tools; labels are kept off pipes and walls; a float's label cut short keeps its own words. 620 of 624 agree; kept are three cases whose scripted model never writes the piping block it is asked for, and an alarm float and its light that share a label (tests/review2_liftstation_1230.py). A one-pump block asked of a 2 pump station, one of the first review's cases, moved with these mends and is kept with why.

**The third review.** A third agent, which had seen neither the rules written nor the other reviews' cases, made 288 more after the second round of mends (tests/fixtures/liftstation_review3_1230/, findings.txt), pressing hardest on over-reach: 54 plain circuits beside 1.24.29, small models' replies, whole Chat turns, every statement Lantern makes checked against what it drew. 238 agreed. The worst: a low-level alarm light was taken for the high-level alarm and wired to the high-level float as well as its own, so it could never light, and nothing was said (a light that says low is left as written now, and a low-level alarm float with no light gets one, amber, lit when the water falls below it). Also mended:
- The rule that wires an off float and an on float as stop and start read only the labels: "a pump that fills a water tank" with low and high floats became a pump that empties, a tank that would overflow. It acts now only where the question is a pump's that empties (a sump, a lift station, a drain, a pit); a fill, a cistern, a boost or a make-up pump is left as written, and so is a question that says neither.
- Any word beginning "alternat" was read as asking for an alternating relay: "alternate by a selector switch", "an alternate power source", "alternate weeks" and "an alternate (standby) pump" each had a right circuit sent back. Only "alternating relay", "alternator" and "pumps that alternate" ask for one now, and then the alternator line goes back alone, not with six lines that contradict it.
- Adam's question with the 35B's own first reply (prose) twice: the turn ended with nothing made and the piping and levels never asked for. The first part is now left, said, and the second asked for, in Chat and on the bench's path.
- "then where the floats go", "show where the floats should be set" and "the force main and valves" were folded into the part before; "a table of the float heights ... and draw the float levels" was not split; "a chart of the pump cycles" became a schematic; two sentences asking for two circuits were one part; "second" and "Next," stuck to the part before. A request with no thing word is tried for a tool the parts before were not made with, a chart is a sheet's, and a sentence of its own with its own verb is a part of its own.
- Lines sent back: a light naming a float not written gets that float added (it was told to write "coil FS4 ... or limit FS4"); a start button copied into a duplex goes back with its line (Lantern could not draw it and said only that); MAKE LEVELS sends the block's own floats and heights in its own unit (it sent the instructions' 3.5, 4.5 and 5.5 ft to a block written at 2 to 5 ft), reads "FS1: off float at 2 ft", asks for a unit when heights have none, reads a rim elevation and an invert written after the pipe's size, and says where it placed the floor; a MAKE SCHEMATIC of a station's piping for a plumbing question is read as MAKE PIPING, and said.
- Smaller: a list's numbers before lines; a float's height in MAKE CONTROL kept out of its label; LSHH kept as the float's tag; a horn set off by the alarm float, and an off float written nc, said; a force main named by its size alone ("the 4 in force main"); "inlet gate valve" said, not drawn as an inlet; a basement sump is no pump station; "floats and a high level alarm" is a control question's; a part's request says what its list is for ("the plumbing (for a 2 pump lift station)"); a part's block written early in another part's reply is built, not dropped.
All 288 agree now (tests/review3_liftstation_1230.py). The first review's two short-cycling float pairs are drawn as written again (their questions say neither fill nor empty); its basement sump case, which took the station's piping as acceptable, is kept with why.

**Two Lanterns at one address (the corner notice).** Adam (2026-11-20): "I did notice the notifier for the AI loading is still in the bottom left corner even though the AI is loaded and working already? I think we have multiple notifiers that may be doing different things at this point?", and then, with the Start Lantern window's lines beside the notice's list (the engine at "0% of 0 GB", a small model and a 9B "next", 350 GB free): "I started Lantern directly from the start windows version on the usb stick". There are three notices -- the desktop Lantern's corner button (bottom left), Lantern Watch's (bottom right, under Start Lantern) and the model-loading screen -- and the one he saw can only come from the desktop Lantern (the one-link starter). So two Lanterns were answering at 127.0.0.1:8080: the desktop one, still running in the background from an earlier start, its engine download stuck at 0% so that it never counted itself idle and never stopped; and the stick's llama-server, which on Windows asks for SO_REUSEADDR and so took the address beside it. The page reached one or the other at each request: the AI from the stick, the downloads from the desktop Lantern. Now:
- Start Lantern looks first (kit/lantern-port.ps1 for start-lantern.bat; start-lantern.sh's own check): the desktop Lantern at its address is asked to stop, as its Stop Lantern button does, and Start Lantern says so; another program there means the next spare address, said. Not when the desktop Lantern itself starts the AI behind it, and never through a proxy.
- The desktop Lantern takes its address for itself on Windows (SO_EXCLUSIVEADDRUSE), so nothing can answer there beside it; a download whose bytes do not move for 5 minutes is stopped and tried again in a minute ("A download stopped moving"), so it can come to rest and stop when idle; the kit's downloads break off and carry on after 2 minutes of nothing (curl's speed limit) instead of waiting for good.
- The page: once the AI answers in it, the engine and the first model are not said to be coming, in the corner, the list or Chat; when the AI answers while the desktop Lantern says it has none, the corner says "Two Lanterns are answering at this address" and the list explains, with the desktop one's Stop (asked again if the other Lantern takes the request); a download whose bytes have not moved for 3 minutes says "no data for N min", and why it may be.

**Tested.** npm test (ALL CHECKS PASS), with tests/liftstation.js (45: the 35B's own replies built and simulated, Adam's question split into its three parts in Chat and on the bench's path, the piping and levels drawn), tests/control.js, the three reviews' replays (tests/review_liftstation_1230.py, review2_ and review3_: 1,230 cases in jsdom and 47 drawings in Chromium, every one agreeing but 15 kept with their reasons), set B's parity and review checks, tests/lantern_setup.js (30), tests/port_check.py (start-lantern.sh's check, and kit/lantern-port.ps1 under PowerShell 7 on Linux, against a stand-in desktop Lantern and a program that is not Lantern), tests/starter_e2e.py (the starter built for Windows, Mac and Linux, and run end to end on Linux with stand-in downloads), kit_offer.py and kit_window.py; Lantern.zip made from this version (42 files, 12.9 MB) carries kit/lantern-port.ps1. The standards' four statements were read on their pages by two of the reviewers.

**Not tested.** Any real model on the lift station: every Chat and bench case is a scripted stand-in (the 35B's three recorded replies among them); the small models on this version (the push starts the GitHub bench). How the drawings look, which is Adam's to judge. Windows itself: start-lantern.bat's check and the starter's exclusive address were not run there (no Windows here; the laptop was not linked), and the starter's fixes reach Get-Lantern.exe only through a release.

## 1.24.29 — Sheets' grid like Excel's: drag to select, right-click menus; Excel's names mean Excel's things (2026-11-20)

Adam (2026-11-20): "Yes it does open in excel without asking to repair. Also for sheets clicking and dragging across cells should select a range like excel does. right clicking should give a dropdown with the same options excel does (example left clicking a numbered row highlights the row right clicking should then give options to insert a row with same excel like behavior). Excel functions should all match excel for compatibility so yes we could use LORE for LORENTZ factor if it is available". So the saves of 1.24.28 open in Excel without a repair (QUESTIONS 1 answered), and GAMMA is Excel's (QUESTIONS 2 answered). .pptx in Slides moves to 1.24.30.

**Drag to select.** A drag over cells selected a range once; a second drag that began on the text the first had left selected dragged that text instead and selected nothing, and the cells' text showed the browser's blue highlight. Now a press on the grid never selects text: drag again and again, down the row numbers or across the column letters for several rows or columns, Shift+click a number or letter to stretch, the corner above row 1 for the whole sheet, Shift+Space for the selection's rows and Ctrl+Space for its columns, as in Excel. The numbers and letters of what is selected are shaded, a whole row's number in full. While a formula is written, a press on a cell puts its name in and a drag its range (=SUM(B2:B4)), and a second press or drag straight after replaces it, as Excel's Point mode does; a key typed into a cell starts the typing at once (so "=" then a click points, and "5" then a click elsewhere keeps the 5 -- it was lost).

**Right-click menus (SHEET_MENU, new).** A right-click on a cell, a row number or a column letter -- a long press on a phone, the menu key or Shift+F10 in the grid -- opens Excel's menu for it, and what was right-clicked is selected first as Excel selects it (a cell outside the selection; a row not selected whole). On a cell: Cut, Copy, Paste, Insert..., Delete..., Clear Contents, Sort A to Z, Sort Z to A, Format Cells.... On a row number: Cut, Copy, Paste, Insert (as many rows as are selected, above them), Delete, Clear Contents, Format Cells..., Row Height..., Hide, Unhide; on a column letter the same with Column Width.... Insert... and Delete... ask as Excel does: shift the cells right or down (left or up), or the entire row or column; only the cells in the selected columns (rows) move, and a formula follows them as Excel's does (LibreOffice's insertCells and removeRange give the same: a reference into the cells that moved moves, a range wholly in their columns grows or shrinks, one reaching outside them stays as written, one to a cell taken out is #REF!). A shift across the edge of a merged cell is refused, as Excel refuses it. Format Cells: the number format (or a code of one's own), bold, italic, alignment and Merge cells (asking first when only the top-left value would be kept, as Excel asks). Row Height is in Excel's points (15 usual) and Column Width in Excel's characters (8.43 usual; saved as Excel writes it, 20 as 20.7109375); 0 hides. Ctrl+1, Ctrl++ and Ctrl+- as in Excel. Undo takes back each.

**Hidden rows and columns.** Hide and Unhide (select across the hidden ones, or Ctrl+A); a double line by the numbers or letters shows where; the arrows and Shift+arrows pass over them. SUBTOTAL 101 to 111 and AGGREGATE with option 1, 3, 5 or 7 leave hidden rows out, as in Excel. An Excel file's hidden rows and columns and its rows' heights are kept (they were shown, and SUBTOTAL(109) counted them; the first Excel review's two cases on them now agree), and Save .xlsx writes them. Widths are drawn in proportion to the grid's own columns (Excel's usual 64 pixels are the grid's 88), so a column twice Excel's usual is twice the grid's.

**Excel's names (CLAUDE.md now says so).** GAMMA is Excel's gamma function everywhere (GAMMA(5) is 24); the Lorentz factor is LORE (LORENTZ too), the physics lessons and the guide following; GAMMAFN, 1.24.28's name for the gamma function, still works and is saved as GAMMA, and a speed given to GAMMA is told that the Lorentz factor is LORE. An audit of every name Lantern shares with Excel found CONVERT reading four of Excel's unit names another way ("ton" the tonne, "oz" the ounce of weight, "h" the hour, "cal" 4.184 J, where Excel has the short ton, the fluid ounce, horsepower and 4.1868 J). CONVERT_EXCEL (new) is Excel's CONVERT: its units, case and all, its metric prefixes (kg, km/h, kWh, MPa, km2) and binary ones (Mibyte), with the exact definitions (NIST SP 811); in a sheet and in Chat alike an Excel name is Excel's unit, a name Excel lacks ("pounds", "tonne", "kilograms") is read as Lantern reads it and worked out with Excel's figures, 8 "oz" in "g" are still ounces of weight and 2 "h" in "min" still hours (Excel says #N/A there), and units Excel has no name for (bar, kgf) keep Lantern's reading. In a sheet its errors are Excel's (#N/A, #VALUE!). Save .xlsx writes a unit Lantern reads as Excel's name for it ("lb" as "lbm", an hour as "hr"); one Excel has none for, or one typed in another cell that Excel would not read, saves the cell's value, and the note says so. Also from the audit: FIXED and DOLLAR put commas in the decimals (1,234.5,679); TEXTBEFORE and TEXTAFTER failed on a value left out and now take match_end; FREQUENCY gave one count (it is the list, SUM(FREQUENCY(...)) all of them); ROMAN takes Excel's forms (ROMAN(499,1) is LDVLIV; the same as LibreOffice's for every number and form); ADDRESS writes R1C1 with a1 FALSE; TIMEVALUE of a date and a time kept a trace of the date in its last digits; the physics units' psi, lbf, hp and ft-lbf are the exact figures.

**MAKE SHEET's [B2] (from the runs of 1.24.28).** The 4B wrote =[B2]*[C2] for =B2*C2, and Lantern sent it back as a column that is not there. [B2] where nothing else can be meant is now the cell B2, and Lantern says so ("read [B2] as the cell B2"). Its review set the bounds: inside the table only ([AA2], [Wk1] and [CO2] past its columns are names, not cells); a header that begins with the name and goes on without a digit is that column ([Q4] is "Q4 sales", [C3] is "C3PO", but [C2] is not "C20"); a cell-like name beside cell-like headers in the same formula (bins A1 and B2) is a missing column; row 2's formula copied down that still uses row 2's cells goes back with the line for its own row ("for row 3 write =B3*C3"); $ is kept. And older readings the review found: a name in brackets is left whole ([Celsius (C)] was read as [Celsius ([C])]), a row begun with | under a header that is not has an empty first cell (it shifted left), summary rows stacked under the data each take the data alone (COUNT counted the summaries above it), a formula with a word in quotes or & may give and read text (=IF(B2>5,"bulk","single") was refused), spaces inside quotes are kept, and a table may have 26 columns (it stopped at 12).

**The grid's reviews.** A separate agent, which had not seen the code written, made 304 cases of its own in Chromium with the real mouse and keys (57 of them set beside LibreOffice's insertCells and removeRange); on the first draft 279 agreed and 25 did not. The worst: a row number through a merged cell selected all the merged cell's rows, so Delete on row 4 took out rows 3 to 5 and the values beside them (whole rows and columns are now those rows, and the merged cell shrinks or grows, as in Excel); "=" then a click on a cell did not point (a key typed now starts the typing); on a sheet just opened the keys went nowhere after a drag (the grid takes them after a press); a second drag while pointing kept the first range; Shift+arrow stopped on a hidden row; merging dropped values without asking; widths were out of proportion with the grid's columns. After the mends 302 agree; the two kept are columns past Z (Insert with Z in use is refused, and said). A second agent, which had seen neither, made 229 more after those mends, 126 on them: 197 agreed; the worst, a click straight after a drag swallowed (what was typed into a formula was lost), typing then a press elsewhere doing nothing, and a row put in on one sheet moving that sheet's =Jan!B6 and leaving another sheet's =Jan!B6 behind (a formula's reference to another sheet now stays, the workbook's other sheets follow rows put in on theirs, and Undo takes both back). Also mended: Backspace empties the active cell only; AGGREGATE 0 to 3 passes over SUBTOTAL and AGGREGATE cells; +B2 typed is =+B2; Shift+arrow from a merged cell; a hidden row's height kept; widths written whole (20.7109375) and snapped to pixels; a sheet opened takes the keys. 220 agree (column letters while pointing were mended after the third review); the nine kept are Point mode's Shift+click, Ctrl+click, arrows and F4, Insert Copied and Cut Cells (in the queue), Ctrl+9 (the browser's own key), a cell's menu inside whole rows, and one width Excel's own figure for could not be checked.

**Excel's names' reviews.** A third agent made 1,015 cases from Microsoft's documentation and the exact definitions (253 everyday conversions as a guard, Chat, Save .xlsx, and an audit of the 254 names Lantern shares with Excel): 926 agreed. The worst: in a sheet "ton" was Excel's short ton beside "kg" but the tonne beside "kilograms" (and written so for Excel); the same formula gave another number in Chat; FIXED and DOLLAR's commas in the decimals; TEXTBEFORE with a value left out; FREQUENCY; ROMAN's forms; ADDRESS in R1C1; #ERR where Excel gives #N/A. After the mends 1,010 agree; kept are GAMMA's 13th digit near 171 (twice), the reviewer's own case for the draft's Chat (its report advised one meaning everywhere, as now), "pond" (not on Microsoft's page) and IF(FALSE,1) (TRUE and FALSE are 1 and 0 here). A fourth agent made 480 more after those mends, each conversion in Chat, in a sheet and saved (LibreOffice working the files out again): 463 agreed; 8 imperial pints in gallons had lost the imperial reading (a name Lantern reads is now read beside the other, as Lantern reads pairs), and CONVERT(SUM(A1:A2),"lb","kg") was saved with "lb" (each CONVERT's arguments are found whole now; a quoted unit is written as Excel's name also when the other is in a cell). 478 agree (a unit made by a formula, "l"&"b", was mended after the third review); kept: ROMAN with TRUE or FALSE. The 1.24.17 unit reviews' 26 cases that moved with Excel's names give Excel's answers (tests/bench_1257.js).

**MAKE SHEET's reviews.** A fifth agent made 169 replies (130 agreed on the draft; 18 high, the worst row 2's formula copied down read as row 2's cells in every row); after the mends 167 agree, the two kept a typo read as written and a plain copy now sent back. A sixth made 168 after those mends (147 agreed: a formula copied down beside a fixed $ cell or plainly accepted with wrong totals; an invoice's total counting its subtotal twice; VAT under a total told to write a line reading its own cell; a running balance two rows up; bold totals; MEDIAN, COUNTIF and SUMPRODUCT of a column; text functions); after the mends all 168 agree. A formula copied down unchanged goes back with its own row's line ("for row 3 write =B3*C3"); a SUM under an earlier SUM of its column starts at it; several columns in one AVERAGE are the row's.

**The third review.** A seventh agent, which had seen neither the code written nor the other reviews' cases, made 353 cases after the second round of mends: 122 on the grid in Chromium (a workbook whose sheets are named in other alphabets and in quotes, undo across sheets, the mouse while a formula is written, AGGREGATE and SUBTOTAL over subtotals set beside LibreOffice), 159 on CONVERT from the units' exact definitions (a sheet, Chat and Save .xlsx), and 72 MAKE SHEET replies. On that draft 300 agreed and 53 did not. The worst:
- =SUMIF([Item],"Milk",[Cost]) read both columns as the row's own cells and showed 0. Only SUM, AVERAGE, MIN, MAX, PRODUCT, MEDIAN, COUNT and COUNTA read several named columns so (=AVERAGE([Test 1],[Test 2])); SUMIF, COUNTIFS, MAXIFS, RANK, CORREL, PERCENTILE, STDEV.S and the like take each column whole, and a criterion named so is the row's value.
- A VAT line =SUM([Cost])*0.2 was taken for a total, so the Total under it left the VAT out; a subtotal written =SUM(D2:D4) was not seen as one (the Total counted the items twice); February's total under January's took January's in. A total under a Subtotal, or under a line worked out from one (Tax, VAT), now takes in what lies between (Subtotal + Shipping + Tax); under a total with typed rows only below it, the new section's rows alone.
- A row put in moved Março26!B6 as if o26 were a cell, and broke the sheet's name; a Cyrillic name the same. Letters of any alphabet are part of a name now.
- One Ctrl+Z took back typing on one sheet and a row's move on another. Undo is now one list for the workbook, as Excel's: Ctrl+Z takes back the last change on whichever sheet and shows that sheet, and the other sheets' formulas that followed rows put in go back cell by cell.
Also mended: a column named in a formula written in every row is the whole column, as Excel reads a table's [Score] (=RANK([Score],[Score]); under a heading of a running total -- So far, To date -- the rows down to that one, and said); the copied-down check takes both ends of a range (=SUM(B3:D3) for row 3, not =SUM(B2:D3)), reads =b2*c2 as =B2*C2, and hands over no line that would read its own cell or an empty one (=C4 in C4; =B3*D3 where only D2 holds the rate); a rating of ***** is not taken for bold; a header begun with | and not ended with one has an empty corner; a lookup or a plain =B2 may give text; a row number or column letter pressed while a formula points puts in 5:5 or C:C, and a drag along them 5:7; +$B$2 and +PI()*2 are formulas ("- buy milk" stays a note); SUBTOTAL and AGGREGATE pass over a SUBTOTAL or AGGREGATE anywhere in a formula (=ROUND(SUBTOTAL(9,B2:B3),0)), as LibreOffice does; Save .xlsx reads a unit given by a formula cell (=IF(C1="metric","kg","lb")) or made by joining texts ("l"&"b") as Excel would, and the note names the unit Excel lacks ("bar"). 351 agree; kept: one case that reads Summary's cell after Lantern has shown Jan, as Excel shows the sheet whose change it took back, and "pond".

**Tested.** npm test (ALL CHECKS PASS), with the seven reviews' replays (tests/review_grid_1269.py and review2_grid_1269.py in Chromium, the grid's in two halves at once; review_excelnames_1269.py, review2_excelnames_1269.py, review_makesheet_1269.py, review2_makesheet_1269.py; review3_1269.py, the third review's grid in Chromium, CONVERT and MAKE SHEET), the three Excel reviews of 1.24.28 (hidden rows now agree there; GAMMA's cases kept with Adam's decision), tests/xlsx.js (150), tests/bench_1257.js; tests/browser/sheet_edit_real.py, sheet_xlsx.py and sheet_read_e2e.py in Chromium (sheet_xlsx.py now looks for Excel's 112-pixel column at the grid's 147, the widths being in the grid's proportion). LibreOffice 24.2 checked the moves of formulas (insertCells, removeRange), ROMAN's forms for every number (20,000 cases) and the saved files.

**Not tested.** Microsoft Excel itself (none here; Adam's word is that 1.24.28's saves open without repair); Firefox, Safari and a real phone (the long press in Chromium's Pixel 5 only; iOS has no contextmenu, so the long press is Lantern's own); the small models on this version (the push starts the GitHub bench); Excel's own last digits of the light-year, parsec, atomic mass unit, electron volt and GAMMA near 171.

## 1.24.28 — Excel files in Sheets, formulas kept as formulas (2026-11-19)

Adam (2026-11-18), after a .csv lost his formulas: "we need to keep the excel formula as it works in excel and lantern"; then (2026-11-19) the order of the office work: Word files (1.24.26), lists in lists (1.24.27), Excel files in Sheets next. Sheets could bring in and make only .csv, which keeps the numbers shown and not the formulas.

**Import file.** In the list of sheets, and in a sheet's toolbar (where Import CSV was), Import file opens an Excel workbook (.xlsx, .xlsm) as Sheets' own: each worksheet a sheet of its own, named after the file (and the sheet, when there are more), with its numbers and words, its formulas as formulas, bold, italic, left / centre / right, each cell's number format as its Excel code (money, per cent, dates, a format of its own), column widths as Excel has them, merged cells shown across the cells they cover, a frozen top row, and the paper (size, upright or sideways, margin, scale). A shared formula (Excel writes =D4*F4 once for G4:G6) is written out in each cell as Excel shows it; the _xlfn. Excel puts before its newer functions in the file is left out; a name given to a cell (Rate for $F$9) is written as the cell, since Sheets has no names; text that would read as a number (00123) stays text; a date in the 1904 system (an old Mac's Excel) is counted as Sheets counts. A note above the grid says what was not kept: colours, borders, fonts and sizes, wrapped text (on one line), hidden rows and columns (shown), pictures, charts, comments, conditional formatting, drop-down lists, protection, macros, columns past Z and rows past 2000. And Lantern works every formula out and sets it beside the value Excel saved in the file: where they differ, the note names the cell, Excel's value and Lantern's (a formula that uses another sheet shows an error here, and is kept as written). A formula Excel decided the look of keeps it: G4 =D4*F4 beside a per cent showed 9000% before the reader said Excel's General.

**Save .xlsx.** In a sheet's toolbar, and beside MAKE SHEET's Open in Sheets in Chat, Save .xlsx downloads the sheet as an Excel workbook that Excel, LibreOffice, Google Sheets and Numbers open: the formulas as formulas, with the values Lantern worked out saved beside them (for a program that shows saved values) and Excel asked to work them out again when it opens the file; the looks, widths, merged cells, frozen row and paper. A formula is read first as Excel's grammar reads it, because Excel asks to repair a workbook with a formula it cannot read: one it could not (Lantern's 17%5 for a remainder, a bracket not closed) is saved as its text, and the note says which and why; pi and e without brackets go in as PI() and EXP(1); a function Excel does not have (Lantern's VOLTS) is kept, and named in the note, with the value Lantern worked out. $3.50 typed is money in the file, and so is a formula that takes its look from it.

**As in Excel.** In a sheet a minus sign now goes before a power and powers are worked from the left, as in Excel, LibreOffice and Google Sheets: =-2^2 is 4 (it was -4) and =2^3^2 is 64 (it was 512). The Calculator keeps -4 and 512, as on paper. A merged cell moves with its rows and columns when rows or columns go in or come out (grows when they go in inside it), a column's width moves with it (one put in takes the width of the column to its left), undo puts both back, and a sort that would tear a merged cell is refused, as Excel refuses it. An arrow into a merged cell goes to it, and on from it past the cells it covers.

**MAKE SHEET.** The instructions say Save .xlsx is how an Excel file is made, and MAKE SHEET is offered for "an Excel spreadsheet", "an .xlsx", "a workbook". Two bench questions ask for an Excel file by name (make-sheet-excel, make-sheet-excel-b); their check reads back the Excel file Lantern makes of the reply: every formula still a formula.

**Also.** A .csv brought in fills up to a sheet's 2000 rows (it stopped at 100). The live starter check on GitHub looks four times a second while a download runs: the 0.8B came in a second and the check, looking every 2, missed it on two runs of 1.24.27 (the starter is unchanged). Lantern.formula.all names every function a formula can call, the built-in ones too.

**The first review.** A separate agent, which had not seen the code written, made 38 workbooks of its own (a household budget, a parts list with VLOOKUP, a timesheet, a loan table, dates in 13 forms, linked sheets, tables, array formulas, a Mac workbook in the 1904 system, a locked one, LibreOffice's and Python's own) and 155 cases, each judged against what Excel does, with LibreOffice, openpyxl and the schema standing in for Excel. On the first draft 105 agreed and 50 did not. Six were wrong numbers without a word or files Excel would have to repair, and are mended:
- A Mac workbook's lengths of time ([h]:mm) were moved by 1,462 days as if they were dates (a 36-hour shift showed 35124:00). Only a format with a day, a month or a year moves now.
- Array formulas ({=SUM(B2:B5*C2:C5)}) were saved as plain ones, which Excel works out to #VALUE!. They are saved as array formulas, and so is any formula whose ranges are worked out cell by cell; Excel 365's spilling formulas (UNIQUE, SORT, FILTER) are saved as Excel 365 writes them, with their cell metadata, so that Excel spills them again.
- Lantern's GAMMA is the Lorentz factor of physics and Excel's the gamma function: it was saved as Excel's, so Excel worked out another number. A cell that uses it is saved as its value, and the note says why; Excel's GAMMA is read as GAMMAFN (new: the gamma function) and saved back as GAMMA.
- A sheet that names another (=Jan!B6) was saved alone, naming sheets not in the file. A formula that uses another sheet of the workbook is now worked out from it (it showed #REF!), Save .xlsx saves the workbook's sheets together under their own names, and a formula that names a sheet not in the file is saved as its value, and said.
- An Excel table's names (Orders[Qty], Orders[@Qty]) were saved into a file with no table. They are written as the cells they stand for when the file is read, as a name already was.
And among the rest: a range in a formula is worked out cell by cell, as in Excel (SUMPRODUCT((A2:A8="North")*D2:D8), SUMPRODUCT(--(A2:A9>5)), SUM(IF(...)), lists in { } for VLOOKUP and IRR), a list of TRUE and FALSE counting as 0s in SUMPRODUCT as it does in Excel; a per cent sign goes before a power (=50%^2 is 0.25, =2^300% is 8); dates and times typed in a cell are saved as Excel's dates, in the look they were typed in, and a formula Lantern shows as a date (=B1+30, EDATE) is saved with a date's look (Excel showed 46373); NETWORKDAYS.INTL and WORKDAY.INTL lost the _xlfn. LibreOffice cannot read; text that Sheets would read as a date or a fraction stays text (Excel's COUNT of it is 0); a number saved as 0.30000000000000004 reads as 0.3; [$\u00a5-411] and LibreOffice's [$$-409] keep their currency sign; Excel's phone-number format picks its section; a selection that takes in part of a merged cell takes all of it, and a merged cell copied, cut or pasted goes as one; a cell's text over 32,767 characters is cut, and said; a formula reaching past Z is said; comments' cells and words are listed in the note, the AutoFilter is said, a locked workbook is said to be locked, and the comparison with Excel's values passes over the 0s a Python report writes. New functions: BASE, DECIMAL, GAMMALN, GAMMAFN, ERROR.TYPE, UNIQUE, SORT, FILTER, SEQUENCE. After the mending 145 of the 155 agree; the ten left are kept with their reasons in tests/review_xlsx_1268.py: Sheets cannot hide a row (SUBTOTAL counts hidden rows; said), has the columns A to Z (said), and keeps TRUE and FALSE as 1 and 0 (three cases); a formula naming another sheet is now right, so the note the review asked for has nothing to say; Lantern's GAMMA is saved as its value by design; Lantern has no LET.

**The second review.** Another agent, which had seen neither the code written nor the first review's cases, made 19 workbooks and 560 cases of its own after the first round of mends, among them a guard of 156 ordinary formulas. On that draft 488 agreed and 72 did not; 150 of the 156 ordinary formulas gave Excel's answer, and every one of the 90 files Lantern saved opened cleanly and passed the schema. Mended:
- A list given where a function takes one value (LEN, LEFT, SEARCH, ISNUMBER, TEXT, MONTH, ROUND, ABS, COUNTIF's and SUMIF's test, MATCH's value) went in as one value, and the answer was a wrong number without a word: SUMPRODUCT(LEN(B2:B9)) was 0 (Excel 46), SUMPRODUCT(1/COUNTIF(B2:B9,B2:B9)) 0.33 (Excel 3, the count of different items). Such a function is now worked out for each cell of the list, as in Excel, and a cell's error stays in its cell (=SUM(IFERROR(C2:C9/(A2:A9="North"),0)) is 11, not 0).
- 1 1/2 and (100) typed were counted by Lantern's own sums and saved as text, so Excel's total was another (-96 became 2.5). They are saved as numbers with their looks (# ?/?, #,##0_);(#,##0)).
- =SUM(LEN(A2:A9)), =SUM(--ISNUMBER(C2:C9)) and =C2:C4 were saved as plain formulas, which Excel 2019 cuts to the formula's own row (#VALUE!, 0). They are saved as array formulas; =C2:C4 shows its first value, as Excel 365 does.
- An Excel file's plain =C2:C9*2 in row 5 is C5*2 to Excel (14); Lantern showed the list's first value (10) and saved it as an array formula, so Excel itself then showed 10. Such a formula is now read as Excel reads it, written with Excel 365's @ (=@C2:C9*2: the cell of the range in the formula's own row), worked out so, and saved as it was; @ is new in Sheets, and Excel's _xlfn.SINGLE is read as it.
- ROUND(A1), ROUNDUP(A1), FLOOR(A1), CEILING(A1) and IF(A1) are Lantern's with one value and Excel's with two: they are written ROUND(A1,0), FLOOR(A1,1), IF(A1,1,0); Lantern's POW and CEIL as POWER and CEILING, and said. SUM() with nothing in its brackets, a formula over 8,192 characters and a text in quotes over 255 are saved as text, and said.
- SQRT(-1), LN(0), ACOS(2) gave a hidden "not a number" to ISERROR, IFERROR and COUNT (=ISERROR(LN(0)) was FALSE); they are #NUM! at once, and COUNT passes over an error, as in Excel. ERROR.TYPE(1/0) is 2.
And: 1.2.10 is a version number, not a date (a date written with dots has a year of four digits; 17.11.2026 is still a date); INDIRECT("Jan!B6") and =SUM(Jan!B:B) reach another sheet; a name for another sheet's cell is written as that cell (Rates!$B$1); INDEX(range,0) gives the whole column; a text cell "#N/A" (typed with an apostrophe) is text in a range; a click inside the merged cell already selected stays on it (an arrow, Tab or Enter goes past it); TRANSPOSE and GAMMA.DIST are new. After the mending 548 of the 560 agree; the twelve left are kept in tests/review2_xlsx_1268.py: Sheets does not spill a list into the cells below (two cases, in the queue), =GAMMA() typed in a sheet is the Lorentz factor (Adam's to say), IF(A1) is written IF(A1,1,0) where the case asked for it to be refused, no LET, and six of low harm (a European date or March 5th read as a date where US Excel keeps text; 16:00+10:00 shown as 26:00; a merge pasted over part of another; the look MAX(IF(dates)) carries).

**The third review.** A third agent, which had seen neither the code written nor the other reviews' cases, tried the second round's new rules: 628 cases, among them a guard of 252 everyday formulas that pass a range in ordinary ways (250 gave Excel's answer; the two others call ISLOGICAL and TYPE, which Sheets lacks) and 84 files with plain formulas for Excel's @. On that draft 560 agreed and 68 did not. Mended:
- A name for a whole column of data (=Qty*Price filled down, Qty and Price naming Data!$C$2:$C$9 and Data!$D$2:$D$9) showed the first row's product in every row, and was saved so: the names are now written as their cells before the @ is put in, so each row is its own, as in Excel; a name for whole columns ($C:$C) is written too.
- ISBLANK over a list never found a blank (=SUMPRODUCT(--ISBLANK(H2:H11)) was 0): each cell is given to it as a cell.
- AGGREGATE(14,6,C2:C9/(A2:A9="North"),1) in a plain formula was given an @ Excel does not put there: AGGREGATE takes its list whole.
- ROW(A2:A11) gave its first row only (=SUM(ROW(A2:A11)) was 2; the INDEX(..,SMALL(IF(..,ROW(..)-1),2)) extraction gave the first match, not the second): ROW and COLUMN of a range are lists, as in Excel, and saved as array formulas.
And: LARGE, SMALL, PERCENTILE and QUARTILE given a list of k, RANK a list of numbers; a range that is what a plain formula gives through IF, IFERROR, CHOOSE or brackets (=IF(A2="North",C2:C9,0)) met at its row; @( ) and @INDEX( ) written as _xlfn.SINGLE( ) in an array formula, and @Data!C2:C9 read from one; ADDRESS's sheet name (INDIRECT(ADDRESS(2,2,1,1,"Jan")) reads Jan); a date written with dots is day first (5.3.2026 is 5 March); (-100) is not a number (Excel keeps it as text); (5%) and ($1,200.50) keep their brackets for a minus; MID(x,2) is written MID(x,2,1), and a function with fewer values than Excel takes (LEN(), IF(), DATE(2026,1)) is saved as text, and said; 0^-1 and LOG(x,1) are #DIV/0! and 0^0 #NUM!, as in Excel ("Office returns #NUM! for POWER(0,0)", Microsoft's notes on ISO 29500; the 1.24.24 review's LibreOffice gave 1); ACOSH, ASINH, ATANH. After the mending 616 of the 628 agree; the twelve left are kept in tests/review3_xlsx_1268.py: ISLOGICAL and TYPE (TRUE and FALSE are 1 and 0 here); INDEX(...,0,n) and OFFSET alone in a plain formula show their first value where Excel meets the formula's row; C2:INDEX(C2:C9,3) and INDEX(..):INDEX(..) (Sheets' : joins two cells only); the space between two ranges; two MATCH formulas without Ctrl+Shift+Enter, where Lantern gives the answer meant and Excel 2019 likely an error; _xlfn.SINGLE, which LibreOffice cannot read; MID written out where the case asked for a refusal.

**MAKE DOC's example (from the runs of 1.24.27).** On 1.24.27 all three small models wrote the lawn mower's oil change as a procedure under "## Steps", with no figure of the old example, and stopped there: one heading, where the bench's check asks for two ("no headings to find your way"). The 4B had passed it on 1.24.26; it was its one new failed row. None wrote the example's "## Afterwards", having nothing of their own to go under it. A procedure begins with what is needed, so the example now does: "## You need" and a list of two (a pan for the old oil, the oil its maker names) before "## Steps". The runs are fixtures (tests/fixtures/bench_run_1267_{08b,2b,4b}.json), replayed by tests/bench_1267.js; with the example's list before them, each model's own steps pass the question (a stand-in, not the models: the next run says).

**Tested.** tests/xlsx.js (149 checks: workbooks in Excel's own form, by openpyxl, by LibreOffice, in the 1904 system, in the Strict names, with inline text, past Z and row 2000, a Word file, a locked one and a non-zip turned away; Excel's grammar; a sheet written and read back; Excel's order of signs in a sheet and the Calculator's own; ranges and lists worked out cell by cell; another sheet; a workbook saved together; array and spilling formulas; GAMMA; dates and fractions typed; Excel's @; the grid's merged cells and widths, rows and columns put in, undo, sort; Import file and Save .xlsx; MAKE SHEET's Save .xlsx; the two bench questions), tests/xlsx_lo.py (129: every save against the spreadsheet schema, opened by openpyxl, and worked out again by LibreOffice to the values Lantern showed; a workbook of three sheets saved together; LibreOffice's saves of the fixtures read back), the three reviews replayed (tests/review_xlsx_1268.py, review2_xlsx_1268.py, review3_xlsx_1268.py: 144 of 155, 548 of 560 and 616 of 628 agree, the rest kept with their reasons), tests/browser/sheet_xlsx.py in Chromium at a laptop's width and on a Pixel 5 (Import file with the browser's chooser, the merged title, the widths, the numbers, the arrows, Save .xlsx read by openpyxl; a workbook of three sheets opened, one sheet working a formula out from the other two, and saved together under their names), and the other Sheets tests in Chromium. Adam's House file (in the session only: it has his rooms in it) opens with every formula, the centred title over C1:E1 and both widths, and saved again it is schema-valid and LibreOffice works it out to 724 and 634. npm test (ALL CHECKS PASS).

**Not tested.** Microsoft Excel itself (no Excel here: LibreOffice, openpyxl and the schema stood in; whether Excel opens every save without asking to repair is the first thing to try, QUESTIONS 1); not tried by a fourth reviewer after the third round of mends; Google Sheets and Numbers; a phone's own browser, Firefox and Safari; the small models on the two new questions (the GitHub bench runs on the push).

## 1.24.27 — A list in a list numbered 1. a. i., as in Word and Google Docs (2026-11-19)

Adam (2026-11-19), asked whether a Word file Lantern saves opens in Word, and
whether Writer should show a list in a list as 1. a. i.: "The docx opens fine
without asking to repair. lists inside lists should follow the same schema as
word and google docs". Writer showed a numbered list inside another 1, 2, 3 at
every level, as a browser does with no style of its own, and saved it so.

**A list in a list.** A numbered list with no style of its own counts 1, 2, 3
at the first level, a, b, c at the second, i, ii, iii at the third, then 1, a,
i again, as Word's and Google Docs' do; bullets go •, ◦, ▪ the same way. A
list's level is how many lists it is in, numbered or bulleted (a numbered list
under a bullet is a, b, as in Word); past Word's nine levels a list is shown
as the ninth; past z a level's letters go aa, bb as Word's do. A list's own
style (A, I, a start of 2) wins. One rule (CORE's Lantern.lists) is asked by
Writer's page, Save .txt (which wrote every numbered item as "- "), Save .html
(the file carries the rules, and each list in a list says its style, for
LibreOffice and Word, which read no CSS), Save .pdf (which kept no start and
no style, and left out a list that Writer's Indent more puts straight inside
another) and Save .docx (Word's lowerLetter and lowerRoman at their levels). A
Word file's list whose levels are Word's own comes in with no style of its
own, so it moves with its level as in Word; one that is not (1, 2, 3 at the
second level, A, B at the first) keeps it. MAKE DOC's preview shows a list in
a list the same way.

**In Writer.** Tab at the start or the end of a list item's words makes it a
sub-item, and Shift+Tab takes it back (on a first-level item it does nothing);
in the middle of the words Tab types a tab; in a table it goes to the next
cell; in a paragraph it types a tab. It left the page before, and the words
typed next went nowhere. Esc and then Tab leaves the page. Paste keeps a
numbered list's style and start (Google Docs and many sites give the style as
CSS; a start is read as a browser reads it). Save .txt lines up an item's next
lines under its words, puts a list in a table cell on the cell's line, and
shows an imported page's white space as a browser does. The help says all this
under "Lists in lists".

**MAKE DOC.** The small models' run of 1.24.26 (0.8B 61, 2B 73, 4B 107 of 115;
all three made the Word file asked for) had the 2B fail the lawn mower's oil
change the same way on six versions and four processors: the instructions'
example began "## Before you start", and the 2B wrote that heading and every
step of the job under it. The example's figures went in too: "30 minutes" in
every failed reply, and a compressor's "1.8 litres of ISO VG 100" in the
0.8B's lawn mower on 1.24.21 and 1.24.25. The example now begins with "##
Steps" right above the steps, ends with "## Afterwards", makes the machine
safe first ("Switch off and unplug the compressor so it cannot start, let all
the air out of the tank, and let it cool": the first review found it had no
step to cut the power or let the air out), and has no figure to copy. MAKE DOC
also keeps the step number the model wrote after a note between steps (a
second step 1 before), and reads an item's sub-points as a list inside it, a,
b, c on the page: lines indented under it, and a., b. or i., ii. under a
numbered step, three levels deep, of any kind ("e. g." is a line, and + is a
bullet). The 1.24.26 run's failed rows are fixtures
(tests/fixtures/bench_run_1266_*.json), replayed by tests/bench_1266.js;
whether the 2B now passes is for the next run.

**Reviewed.** A reviewer that had not written the change made 117 cases of its
own: lists typed in Chromium with Writer's buttons, Word's own numbering and
bullets, a Google Docs export, LibreOffice's saves and HTML, pastes from
Google Docs, Word and the web, every save, round trips, and MAKE DOC documents
written as small models write them. 37 did not do what a person would expect.
Mended, most harmful first: the example's missing safety step (above); Tab
left the page and lost the next words; a note between steps, or points under a
step, began the steps again at 1; Save .html's levels were in CSS only, so
LibreOffice showed 1. 1. 1.; .txt's ninth level sat at the eighth's indent;
past z the page went aa, ab where Word goes aa, bb; .txt double spaced an item
made of paragraphs, put its second paragraph at the margin, broke a table row
at a list in a cell, and kept an imported page's tabs and line breaks; paste
dropped a style given as CSS and starts like " 4". Kept, with the reason in
the test: an HTML file's list in a list with no style is shown 1. a. i. as
every list in a list is (a Word or LibreOffice file says its style, and it is
kept). Its cases are kept (tests/fixtures/review_lists_1267.json,
tests/fixtures/lists/review/) and replayed in Chromium and LibreOffice by
tests/review_lists_1267.py: 95 agree, 5 kept, 17 found but not from this
change (in the queue).

**Reviewed again.** A second reviewer, new to the change and the first review,
made 100 cases of its own after those mends: 28 did not do what a person would
expect. Mended: MAKE DOC lost lines where an item's sub-points were of two
kinds (a. with bullets under it: "Pull the spark plug lead off so it cannot
start." was gone, and the bench still passed it); they are read now as a stack
of levels, each kind a list of its own under its item; i., ii. were read as
the letter i; Shift+Tab on a first-level item took its number away; Tab after
"Voltage:" nested the item and ran "230 V" into it (in the middle of words it
types a tab now); MAKE DOC's preview numbered sub-points 1, 2; a list in a
table cell carried its level's indent into the .txt; Save .html's letters past
z; a start past what a browser counts. Kept, with the reason in the test: Tab
at the end of an item's words makes it a sub-item (seven of this review's own
typed cases expect it) where Word would type a tab; LibreOffice's own HTML
import letters past z as aa, ab; a list's own type="A" past Z is AA, AB on the
page and BB in Word (Word has no AA, AB, and CSS cannot tell a type's A from
a). Its cases are kept (tests/fixtures/review2_lists_1267.json,
tests/fixtures/lists/review2/) and replayed by tests/review2_lists_1267.py: 86
agree, 3 kept, 11 not from this change (in the queue). Not tried by a third
reviewer after the second round of mends.

**Tested.** tests/writer_lists.js (45 checks: the rule, its marks and CSS;
.txt, paste, the PDF's marks and drawn bullets, the Word file's levels and its
reading back, Save .txt and Save .html in Writer); tests/ai_make_docs.js (MAKE
DOC's numbers and sub-points); tests/bench_1266.js (the 1.24.26 run, the
example); tests/browser/writer_lists.py in Chromium at a laptop's width and on
a Pixel 5 (typed with Writer's buttons and Tab, Shift+Tab, a table's cells,
Esc; Save .txt, Save .html in the browser and in LibreOffice, Save .pdf
through pdftotext, Save .docx in LibreOffice); both reviews replayed; the Word
file reviews of 1.24.26 replayed, their lettered-level cases agreeing now. npm
test (ALL CHECKS PASS, 117 suites).

**Not tested.** Microsoft Word and Google Docs themselves (LibreOffice and the
reviewers' files written in their form stood in); a phone's own browser;
Firefox and Safari (a browser without :is() or @counter-style keeps the rules
for numbered lists inside numbered lists, and letters past z go aa, ab); the
35B and the small models on the new example (the GitHub bench runs on the
push).

## 1.24.26 — Word files: Writer opens and saves .docx (2026-11-18)

Adam (2026-11-18), with three files: "Here are some files for 1.24.26. I had
lantern create them then opened in word and excel made some changes and
resaved as a .docx, .xlsx (I had to reintroduce the formulas because lantern
would only save as a .csv so it lost the formulas), the .pptx is one I already
had". His Word file showed what Lantern gave him: Writer saved .txt or .html,
so Word opened the text as Plain Text in Courier, every heading a plain line,
and he made the title bold, underlined and centred by hand. Now Writer saves a
Word file, and opens one.

**Save .docx.** In Writer (beside Save .pdf) and beside MAKE DOC's Open in
Writer in Chat. The file opens in Word, LibreOffice, Google Docs and Pages
with what the document has: headings as Word's Heading 1 to 4 (so Word's
navigation pane and table of contents find them); paragraphs with their
alignment; bullet and numbered lists to their depth, each numbered list
counting from its own start (0 too) in its own style (1, a, A, i, I; a list
inside another is 1, 2, 3, as Writer's page shows it); tables with ruled
cells, cells joined across and down, the heading row bold and repeated at the
top of each page; bold, italic, underline, strike, superscript, subscript,
highlight (Writer's yellow) and other background colours (as shading); links
that open (www. given http://), links within the document and the places they
go to (as Word's bookmarks); right-to-left paragraphs; pictures at their size
(PNG, JPEG, GIF, BMP; one wider than the page is fitted to it, one given only
a height keeps its shape); tabs and line breaks; quotes, Writer's indents,
code in Courier, divider lines; the paper (Letter, Legal, A4, A5, upright or
sideways) and margin set in Writer; the title in the file's properties and its
name. Word checks the order of every element's properties, so they are written
in the order its schema gives; every file written in testing passed the OOXML
schema (ISO/IEC 29500) and opened in LibreOffice as it was meant. A character
XML cannot hold (a bell, say) is left out rather than making a file Word will
not open. The title is not added to the page: it is the file's name, as in
Word.

**Import file** in Writer's library now opens a .docx as a new document:
headings (Heading 1 to 4, Title, or any style with an outline level) with
their numbers ("1.2 Scope", Legal numbering too), alignment (by the paragraph
or its style), right-to-left direction, lists (numbering carried on after a
paragraph between, or started again, as Word does it, including where several
lists share one definition, as LibreOffice writes them; a list item's second
paragraph stays in the item), lists numbered 1.1., 1.2.1. as numbered
paragraphs, a, b, c and I, II kept; tables (cells across and down, rows that
start late, heading rows, tables in tables, lists in cells, numbering counted
through them), bold, italic, underline, strike, double strike, superscript,
subscript, highlight and shading, capitals by look, links (http, https,
mailto, and within the document, with the bookmarks they go to; HYPERLINK
fields too), symbols from the Symbol, Wingdings and Wingdings 2 fonts (Ω, °,
✓, ☒), old form check boxes ticked or not, pictures (PNG, JPEG, GIF), tabs,
line breaks, text boxes (after the paragraph they were in, every one of a
group), every picture of a group, footnotes and endnotes (at the end, numbered
[1], [2] ..., their tables too), content controls, fields as their results,
tracked changes as Word shows them with markup off (insertions kept, deletions
gone, paragraphs joined where their mark was deleted), hidden text left out,
equations in a line ("x=(a+b)/2", "A=πr<sup>2</sup>", "x̅"), Writer's indents,
code, divider lines, and the paper size, orientation and margin. A note above
the page says, in plain words, what Writer could not keep: the fonts, sizes
and colours; headers and footers; comments; drawn shapes, charts and diagrams;
pictures in other formats (EMF, TIFF), or too big to open; page breaks (a line
break between the words). An old Word file (.doc), an .odt or an .rtf is
turned away with how to make it a .docx; an Excel or PowerPoint file is named
for what it is; a damaged file says so, and no document is made.

**Underneath.** A .docx is a zip of XML files. ZIP_INFLATE unpacks the zip's
packing (DEFLATE) in plain JavaScript, so any browser that runs Lantern opens
Word files with nothing to wait for (Adam's 66-part PowerPoint file unpacks in
17 ms); ZIP reads the parts and checks each one's CRC-32, and writes a zip
stored, which every program opens. Both will be used again for .xlsx and
.pptx.

**Chat.** MAKE DOC's instructions say it makes a Word file (.docx) as well as
a Writer document and a PDF, and a request for "a Word document", "a .docx" or
"a docx" is a document. The bench has a new question, make-doc-word-checklist
("Make me a Word document (.docx) I can print: a weekly safety checklist for a
small workshop"): a model that says it cannot make Word files fails it, and so
does one whose list Lantern's Word file would lose. The bench is 115 scored
questions from this version.

**Reviewed.** A reviewer that had not seen the code made 160 cases of its own:
97 Word files (Word's own form written by hand, as Word writes numbering,
styles, fields, tracked changes, notes and text boxes; python-docx;
LibreOffice saving HTML, flat ODF, RTF and Word files; odd but legal zips;
hostile files) and 63 Writer documents (typed in Chromium with Writer's own
tools, pasted, MAKE DOC's, Writer's templates). Every file Lantern wrote
passed the schema and opened in LibreOffice; 57 cases did not do what a person
would expect. Most harmful first, all mended: a symbol inserted from the
Symbol font was a white square ("470 □" for 470 Ω; now Adobe's Symbol encoding
and Wingdings' check marks and boxes are read); hidden text was shown, and so
saved and printed; a footnote showed its field code and deleted words, and ran
its paragraphs together; an IF field showed the field inside it too; the
second of two grouped text boxes was lost; the words under Japanese
pronunciation guides were lost; numbered lists in table cells lost their
numbers, and the body's numbering did not count them; numbered headings lost
"1.1", so "see section 1.2" pointed at nothing; a table in a table became one
line of run-together words; a page break joined the words either side;
equations lost their fractions and powers ("x=a+b2"; now "x=(a+b)/2",
"A=πr<sup>2</sup>"); a list starting at 0 was saved starting at 1; a UTF-16
part and a zip64 file were refused; a 128 KB file that unpacks to 120 MB froze
Writer (no part may now unpack past 64 MB, and none past the size it says); a
cell whose last thing is a table had no paragraph after it, which Word asks to
repair; rows starting late put their values under the wrong headings; a level
given again in a lvlOverride, or a list defined by a list style, made bullets
into numbers; (a), (b) and I, II became 1, 2 (they are kept as list types,
read and saved); pretty-printed HTML made empty paragraphs and an empty first
bullet; a deleted paragraph mark left one sentence in two paragraphs, and
deleted rows left empty ones; bookmarks were dropped, so links within the
document went nowhere (they are kept, and saved as Word's bookmarks), and a
link's #part was lost; right-to-left direction, alignment set by a style, run
shading (LibreOffice's highlighting), raised and lowered small text and a
divider set by a style were lost; a picture given only a height was squashed;
a line break ending a paragraph was lost; a link without https:// was blue but
went nowhere (www. now gets http://; others are words). Kept as they are, with
the reason in the test: a link to #section-2 is saved as #section_2, with its
bookmark, because Word's bookmark names allow only letters, digits and _;
3,000 content controls one inside another are read at once rather than
refused. Its cases are kept (tests/fixtures/review_docx_1266.json,
tests/fixtures/docx/review/) and replayed: tests/review_docx_1266.js (158
agree, 2 kept) and tests/review_docx_1266_lo.py (the saved files against the
schema, in LibreOffice and python-docx: 62 agree, 1 kept).

**Reviewed again.** A second reviewer, new to the code, tried the mends with
105 cases of its own: 60 Word files and 45 Writer documents, pressing on
lists, tables, notes, fields, tracked changes, bookmarks, direction, symbols,
equations and zips; 29 did not do what a person would expect. Most harmful
first, all mended: a picture whose data: address writes its padding as %3D
(Chromium shows it) stopped Save .docx making any file (it is decoded; a
picture that cannot be is left out and said); one picture that unpacks past 64
MB made the whole document be refused (the picture is left out and said); a
table in a footnote was lost; old Word form check boxes vanished, so which
items were ticked was lost; Wingdings 2 ticks and crossed boxes were empty
boxes; the second picture of a group was lost; Legal numbering read "I.1"
where Word shows 1.1; one item indented by hand renumbered the items after it
(a list's depth is now its level; indents decide only between lists); lists
numbered 1.1., 1.2.1. lost those numbers; a drop cap split the first word and
became a subscript; equation accents and bars were dropped and a binomial
became a division; a list inside a list came in without its letters (a list's
style is now written wherever it is not 1, 2, 3, because Writer's page shows a
list in a list 1, 2, 3, and a list in a list is saved 1, 2, 3 for the same
reason); a HYPERLINK field to a place in another page, or without quotes, went
nowhere; deleting the row that starts a merged cell moved the name under it
into the wrong column; a bookmark on a table was lost; right-to-left lists
lost their direction both ways, and in a right-to-left paragraph left and
right were swapped (Word reads them as start and end); LibreOffice's Block
Quotation was not a quote; "not bold" in a heading was saved bold; capitals by
look came in as typed; a footnote after one with its own mark was numbered
[2]; a list item starting with a table lost its number; spaces at a
paragraph's ends were saved. Kept as it is, with the reason in the test: a
case that expected the list style "i" left out where it was Word's usual one
(the round trip now gives back exactly what was written). Four of the first
review's cases expected a list in a list to be lettered (1. a. i.) where
Writer's page shows it 1, 2, 3; they are kept with that reason. Its cases are
kept (tests/fixtures/review2_docx_1266.json, tests/fixtures/docx/review2/) and
replayed with the first's. Not tried by a third reviewer after this second
round of mends.

**Tested.** `tests/docx.js` (60 checks: inflate against node's zlib at every
level and strategy; zips read and written, damaged ones named; Word's own
document.xml from Adam's file, python-docx, a file of Word's harder features
written in Word's form, the Strict names and LibreOffice's save of a Lantern
file, each read as it should be; a Writer document saved and read back as it
was, its parts and their order checked; a browser's own lines, twelve-deep
lists, odd tables, javascript: links, pictures from the web, two thousand
paragraphs; Save .docx and Import file in Writer, MAKE DOC's Save .docx, the
bench's Word file question, the help). The fixtures are in
`tests/fixtures/docx`, made by `make.py` there; the Word file's document.xml
is Adam's (Lantern's own help text), without his name. The two reviews
replayed: `tests/review_docx_1266.js` (the first: 157 agree, 3 kept;
`--second`: 104 agree, 1 kept) and `tests/review_docx_1266_lo.py` (every saved
Word file of both reviews checked against the OOXML schema, opened in
LibreOffice as text and HTML, and read by python-docx: 59 agree and 4 kept; 45
agree). `tests/browser/docx_real.py` in Chromium, at a laptop's width and on a
Pixel 5: Import file through the browser's own chooser, the note, Save .docx
through a real download read by python-docx, Adam's title centred, bold and
underlined. In this session: Adam's three files (his Word file opens and saves
back the same, and passes the schema; his Excel and PowerPoint files are named
as what they are). `npm test` (ALL CHECKS PASS).

**Not tested.** Microsoft Word itself, Google Docs and Pages (LibreOffice and
the schema stood in). A phone's own browser and its file chooser. The 35B and
the small models on the new question (the GitHub bench runs on the push).

## 1.24.25 — Sheets is edited as Excel is; POWER is Excel's, and watts are POWERW (2026-11-18)

Adam (2026-11-18): "we need to keep the excel formula as it works in excel and
lantern and make a change for the power in watts that lantern can discern that
will work for the ai correctly that way we stay more excel compatible when we
export an xls. Proceed with the next stage for sheets editing and merge into
the public release once verified".

**POWER is Excel's.** POWER(2,10) is 1024 in Sheets, the calculator and the
AI's sums, as in Excel, so a sheet saved for Excel will work the same there.
Lantern's power in watts from energy and time is now POWERW(energy, time)
(POWERW(600,4) is 150); the AI's list of functions says so. A model that
writes POWER(600,4) for "a motor does 600 J of work in 4 seconds: what is its
power?" is told, once, with the line for that question: "POWER(x,y) is x to
the power y, as in Excel. Power in watts from energy in joules and time in
seconds is POWERW(energy, time). Write =POWERW(600,4)". Lantern reads the
question's energy (J, kJ, MJ, Wh, kWh, in figures or words) and time (ms, s,
min, h, days; "an hour", "half a minute", "per hour"), and speaks only when
the reply's one POWER takes that energy and that time, as stated or converted.
The line is in joules and seconds whatever the question's units (2 kWh in 3
hours is =POWERW(7200000,10800)), over 1000 when kilowatts are asked. A POWER
used as a power (0.5*m*POWER(v,2), POWER(I,2)*R, POWER(10,3)) is left alone,
in a question about power or not. Nothing in the lessons, tables or bench used
the old POWER. QUESTIONS 16 is answered.

**Editing as in Excel.** Sheets was edited a cell at a time: no range, no copy
and paste, no undo.

- **A range**: drag over cells, hold Shift and click or press the arrows, or
  click a column letter or row number; on a phone, tap the first cell, then
  Select range, then the last. The active cell stays where the range began.
  Ctrl+A selects the table round the cell (again: all that is filled);
  Ctrl+arrow jumps to the end of the data and Ctrl+Shift+arrow selects to it.
  The name box shows the range (A2:C9).
- **Copy, cut, paste**: Ctrl+C, Ctrl+X, Ctrl+V, or the buttons. What is copied
  is the text the cells show, with tabs between, as Excel and Google Sheets
  put it on the clipboard, so a range goes both ways between them and Lantern.
  Pasted inside the sheet, a formula's references move as Excel moves them
  (=B2*C2 one row down is =B3*C3; $A$1 stays; off the sheet is #REF!), and its
  look comes too. A cut moves the cells when they are pasted, as in Excel:
  until then nothing goes, typing anything lets it be, and the formulas that
  used the cut cells follow them. One cell pasted over a range fills it; a
  block pasted over a range a whole number of times its size is repeated to
  fill it. A paste longer than the sheet adds rows.
- **Fill**: Ctrl+D fills the top row down the range (one cell: from the cell
  above), Ctrl+R the left column across, references moving as in a paste.
- **Undo and redo**: Ctrl+Z and Ctrl+Y (or the arrows), a hundred steps back,
  for typing, paste, fill, delete, sort, rows and columns, and looks.
- **Rows and columns**: put in above, below, left or right, or taken out, as
  many as are selected. Every formula follows, whole rows (2:2) and whole
  columns (B:B) too: =SUM(D2:D4) with a row put in above row 3 is =SUM(D2:D5);
  a reference to a cell taken out is #REF!; a range loses what went; a cell
  pushed past column Z is #REF!, a range that ran to Z still ends there. The
  looks of empty cells move with their rows. Delete empties the cells and
  keeps their looks, as in Excel.
- **Sort A→Z, Z→A**: by the active cell's column. One cell, or one column of a
  table, sorts the whole table round it (Excel's "expand the selection"), so
  no row is torn apart. A first row of words above numbers or formulas, or a
  bold first row, is the headings and stays on top. Excel's order: numbers
  (dates and times typed as text are dates and times), then text (capitals and
  lower case alike), then FALSE and TRUE, then errors; empty cells last either
  way. A formula moves with its row.
- **Looks**: bold and italic (Ctrl+B, Ctrl+I), left, centre and right, and a
  number format: money ($, €, £), per cent, number with thousands, dates,
  times, hours past a day ([h]:mm), fractions, scientific, or any Excel format
  code; fewer and more decimals (from General, starting from the decimals
  shown). A date or time typed as text takes a number format given to its
  cell. A formula shows the look of the first cell it names, as Excel does
  (=B2*C2 with prices typed $3.50 shows $7.00, and =SUM of those totals money
  too), but not a count, a place, a part of a date or a yes or no (=COUNT of
  prices is 8, not $8.00). A yes or no shows TRUE or FALSE, as in Excel
  (=A1>2, =AND(...), =ISNUMBER(...)). The looks are kept with the sheet (an
  Excel format code for each cell), ready for saving to .xlsx.
- **Freeze top row** keeps the headings in view as the sheet scrolls.
- **More rows**: a sheet keeps as many rows as it uses or has been given; Rows
  & columns, 100 more rows, to 2,000. Formulas reach past row 999 (A1200). The
  engine reads AA1 as past Z (an empty cell), not as A1.
- The grid takes the height left under the bars, so choosing a cell never
  scrolls the bars away. On a phone the editing bar is one row that scrolls
  sideways, Select range first, then undo, copy and paste, fill, sort and
  rows, then looks; any other button ends Select range, so the tap after Copy
  chooses where to paste.
- The Sheets help has "Editing like Excel".

**Reviewed.** A reviewer that had not seen the code made 1,032 cases of its
own, with an oracle for references checked against LibreOffice on all 696. At
1.24.25's first draft 653 of 696 references, 182 of 254 grid cases and 36 of
67 POWERW questions agreed with Excel. What it found, most harmful first:
sorting one selected column tore the rows apart; a cut emptied the cells at
once and left the formulas that used them pointing at nothing; the looks of
empty cells were lost when rows went in; Delete took the looks too; whole rows
(2:2) never moved; a column put in could push a reference to AA, which the
engine read as column A (a wrong total with no error); =A1>2 under a money
cell showed $1.00; typed dates sorted as text and ignored a date format; the
POWERW check handed back POWERW(5,10) for "5 kJ in 10 s" (0.5 W, not 500) and
fired on 0.5*1000*POWER(20,2)/8 and POWER(I,2)*R. All are mended. Its cases
are kept (tests/fixtures/review_sheetedit_1265.json) and replayed: every one
agrees now except seven left as they are, for reasons written in the test
(Lantern's formulas reach row 9999, so =A2000 copied down a row is A2001, as
in Excel; and two questions whose energy is per beat or per motor, where no
line made from the energy stated would be right, so the check says nothing).

**Reviewed again.** A second reviewer, new to the code, tried the mends with
586 cases of its own: 153 references, every one as LibreOffice moves them; 286
of the grid (214 agreed, 56 did not, 16 it could not say); 147 questions for
the check (98 agreed). What it found, most harmful first, and what was done: a
cut waiting to be pasted outlived a row put in, a sort, a fill or an undo, and
then moved the wrong cell (now any change, Esc, or Enter on a cell lets a cut
be); on a phone, Select range stayed on after Bold, Sort, a format or the Rows
menu, so the next tap grew the range and Delete or Fill took more than was
meant (now any tool on the bar ends it); Ctrl+A moved the active cell to the
corner, so typing went over a heading (it stays where it was; a second Ctrl+A
selects the whole sheet); TRUE and FALSE were counted by SUM, COUNT and
AVERAGE over a range (now left out, as in Excel); a yes or no given by IF,
IFERROR, IFS, CHOOSE or SWITCH showed as $1.00 (now TRUE); a cut pasted over
cells a formula named left the formula pointing there (now #REF!, as in
Excel); the same text copied in another program was pasted as Lantern's own
copy (Lantern now marks its copy on the clipboard); Enter in a selected range
left it (Enter and Tab now move through it); a look typed with a number
($3.50, 10%, 1,500) did not stay on its cell (it does, and 20 typed into a per
cent cell is 20%); General left a typed $ in place; a date format was not
carried to =D2+1, and [Red] was read as a date; formulas in small letters did
not carry a look; rows put in were not formatted like the row above; sorting
text passed over spaces, hyphens and accents differently from Excel; more
decimals changed only the first part of a code; Ctrl+B followed the corner,
not the active cell; Ctrl+End went to the end of the row. All are mended. The
check on POWER fired on right sums (the power of a spring, a cube law, a heart
rate) and handed back a line that was wrong; it read 5 mWh as megawatt-hours;
it gave kilowatts for "a 2 kW kettle ... what power does it draw?"; and it
answered "what is 600 to the power 4?". Now it reads only the sentences that
ask, speaks only when they ask for a power in watts or kilowatts and nothing
else, and only when POWER is the whole sum (or that in other units). Kept as
they are, with the reason in the test: a cut pasted into another sheet
(Lantern says to copy it there), freeze kept in undo, a lookup that finds TRUE
shows 1, a paste of text that matches Lantern's copy in the replay (whose
clipboard keeps no mark), and 24 questions where the check now says nothing
because it cannot be sure (two hours in words, "an hour and a half", 1 200 J
with a space, horsepower, megawatts, milliwatts, an energy shared by two
motors, 80% efficient, "Find it"): the model's sum stays as it wrote it,
nothing wrong is handed back. Its cases are kept
(tests/fixtures/review2_sheetedit_1265.json) and replayed with the first's.

**Tested.** `tests/review_sheetedit_1265.js` (both reviews above: 849
references, 522 grid cases, 214 questions; 1,550 agree with Excel, 37 kept as
they are). `tests/sheet_edit.js` (52 checks: the references moved by a copy
and by rows and columns put in and taken out; in the grid a fill, undo and
redo of a fill and of typing, copy of what is shown, a paste that moves
formulas, text pasted from Excel, one cell over a range, cut and paste once,
Shift+arrows, Lantern's mark on the clipboard, Ctrl+A keeping the active cell,
Enter inside a range, Delete on a range, a drag, Select range on a phone with
Copy and Paste, Ctrl+B, number formats and decimals, a sort with headings and
formulas, rows and columns in and out, freeze, more rows, a paste past the
last row). `tests/sheet_functions.js` (Excel's POWER, POWERW, the AI check and
where it stays quiet). In Chromium at a laptop's and a phone's width: a drag,
Ctrl+D, Shift+arrows, Ctrl+B, a sort, and Ctrl+C and Ctrl+V through the real
clipboard; `tests/browser/sheet_edit_real.py` (Lantern's mark on the real
clipboard, another program's same text pasted as text, a cut followed by its
formula, TRUE, Ctrl+A, and on a Pixel 5 Select range ended by Bold, the bar
one row). The reviews of 1.24.24 replayed with the day they were made. `npm
test` (ALL CHECKS PASS).

**Not tested.** Pasting from Excel itself and into it (the text Excel puts on
the clipboard was made by hand, from its documented form). A phone's own
browser and touch. The 35B and the small models on 1.24.25.

## 1.24.24 — Sheets works out Excel's functions, and an fx button finds them (2026-11-17)

Adam (2026-11-17, while rerunning set B on 1.24.23): "Can we work on improving
and expanding the functionality of the lantern modules in the meantime?
Anything that is available on commercial software should be available on
Lantern as much as possible plus more while being easier to use where
possible". Sheets knew about thirty functions (SUM, AVERAGE, IF, ROUND, the
trigonometry, and Lantern's own science and unit functions). A person used to
Excel, or a model writing a formula from habit, met "#NAME?" for SUMIF,
VLOOKUP or PMT.

- **About 220 of Excel's functions, worked as Excel works them.** Totals and
  counts with a test (SUMIF, SUMIFS, COUNTIF, COUNTIFS, AVERAGEIF(S), MINIFS,
  MAXIFS, SUMPRODUCT, SUBTOTAL; a test is written as Excel's: 5, ">=18",
  "<>done", "", "ap*"); looking things up (VLOOKUP, HLOOKUP, XLOOKUP, INDEX,
  MATCH, XMATCH, LOOKUP; not found is #N/A, as in Excel); logic (IFS, SWITCH,
  CHOOSE, IFNA, AND, OR, XOR, NOT, the IS functions: ISNUMBER(MATCH(...)) is 0
  when nothing is found); text (TEXT with Excel's format codes, PROPER, TRIM,
  CONCAT, TEXTJOIN, SEARCH, FIND and SUBSTITUTE with their last values,
  REPLACE, VALUE, TEXTBEFORE, TEXTAFTER, DOLLAR, FIXED ...); dates (TODAY,
  DATE, EDATE, EOMONTH, DATEDIF, NETWORKDAYS, WORKDAY and their .INTL forms,
  WEEKDAY, WEEKNUM, YEARFRAC ...); money (PMT, IPMT, PPMT, CUMIPMT, CUMPRINC,
  PV, FV, NPER, RATE, NPV, IRR, XNPV, XIRR, SLN, DDB, EFFECT, NOMINAL);
  statistics (MEDIAN, MODE, STDEV and VAR in both forms, LARGE, SMALL, RANK,
  PERCENTILE, QUARTILE, CORREL, SLOPE, INTERCEPT, FORECAST, RSQ, STEYX,
  NORM.DIST and NORM.INV, CONFIDENCE.NORM ...); rounding as Excel rounds
  (ROUNDUP, ROUNDDOWN, MROUND, CEILING, FLOOR and their .MATH forms, INT,
  TRUNC). Excel's newer names (STDEV.S, RANK.EQ, PERCENTILE.INC ...) work too.
- **& joins text** (="Total: "&SUM(B2:B9)); a number joins as it shows (0.3,
  not 0.30000000000000004). **An empty cell is "" beside text** (=A1="" asks
  whether A1 is empty), and 0 beside a number, as before.
- **Dates as Excel counts them.** A date typed 2026-11-17 counts as its day's
  number (46343, as in Excel) in every function and range: =A2+30 is 30 days
  on, =B2-A2 the days between, =MAX(A2:A9) the latest. A formula that gives a
  date shows one (=TODAY(), =EDATE(A1,6), =A1+30, =MAX of dates); the days
  between stay a number.
- **The fx button**, beside the formula bar: every function, found by a word
  in a person's own words ("count if", "loan", "age", "look up") or by kind,
  with what to put in the brackets and an example. Choosing one puts NAME( in
  the formula where the cursor is. Lantern's own science and unit functions
  are listed under Science and units. The Sheets help says so, and #N/A is in
  its list of errors.
- **Not sent to the AI.** The list is the person's; the AI's prompts and its
  catalog of Lantern are as they were (rule 5). A model that writes =SUMIF or
  =PMT out of habit now gets the right number instead of #NAME?.
- **What Sheets does not do that Excel does.** Nothing spills: a function that
  would fill several cells (INDEX with a 0, XLOOKUP of a whole row, UNIQUE,
  SORT, FILTER) says so and gives #VALUE!. TRUE and FALSE show as 1 and 0. A
  date typed in a cell stays the text typed (it counts as a date in formulas).
  **POWER is still Lantern's physics function** (energy over time,
  POWER(100,4) is 25 watts); Excel's POWER(2,10) is POW(2,10) or 2^10 here.
  Which POWER Sheets should have is Adam's question (QUESTIONS).

**The first review.** A reviewer that had not seen the functions written made
908 cases of its own -- a budget, a grade book, a stock list, dates, a
mortgage, a calibration line, then the edges -- and worked each out in
LibreOffice Calc 24.2 from the same cells written as an .xlsx (Excel's
documented value where Calc lacks a function or differs). 141 disagreed. What
a person would hit first, all mended:

- **$A$1 was an error** (the usual way to write a VLOOKUP's table, and what is
  pasted from Excel). $ references are read; A:A is a whole column.
- **An empty cell joined as "0"** (="Name: "&A2 gave "Name: 0"; LEN of an
  empty cell was 1). An empty cell is nothing in text and 0 in a sum; a
  formula that gives "" is not empty (ISBLANK is FALSE, COUNTA counts it).
- **One error anywhere in a range broke the whole function**: a #N/A two rows
  away made VLOOKUP, COUNT and SUMIF give #N/A. The functions that look at
  each cell (COUNT, COUNTIF, SUMIF, the lookups) pass it over unless they take
  it; SUM still gives the error, so a total is never quietly short.
- **Text in a sum was read by its first digits**: "17:00"-"09:00" was 8 days,
  "11/17/2026"+30 was 41, "50%"*2 was 100, "12abc"+1 was 13. Text typed in a
  cell that Excel reads as a number -- a date in any common way, a time,
  1,500, $12.50, 50%, (100), TRUE -- is that number to formulas, and shows as
  typed; in a sheet "12abc" is #VALUE!. (The calculator and the AI's sums
  still read "5 kg" as 5.) 11/17/2026 is read month first where the computer's
  language is US English, day first elsewhere; a day over 12 settles it.
- **Typed dates were skipped** by MAXIFS, SLOPE, CORREL and lookups by DATE().
  A typed date is now a date to every function.
- **=0.1+0.2=0.3 was FALSE.** Numbers equal to 15 digits are equal, as in
  Excel (also COUNTIF and MATCH).
- **An argument left empty** (=VLOOKUP(1003,A2:E8,3,), =SUM(1,,2)) and **a
  doubled quote inside text** (=TEXT(25,"0 ""kg""")) were errors.
- **TEXT**: the digits now spread round text in the format ("(000) 000-0000"
  gives (555) 123-4567), with fractions (# ?/?), elapsed time ([h]:mm gives
  36:00), and commas after the decimals dividing by 1,000 ("#,##0.0,,\M" gives
  1.2M).
- **What the grid shows**: =TODAY()-A1 showed a date in January 1900; now days
  between are a number and a date plus days a date (=A1+A2,
  =IF(A1="","",A1+30), =INDEX of a date column, =DATE(...)+0.5 with its time);
  =TIME(14,30,0) shows 14:30.
- **Smaller**: MAX and MIN of no numbers are 0; AVERAGE of none #DIV/0!;
  SUBTOTAL leaves out the SUBTOTALs inside its range; SUMIF(A1:A3,"x",B1) adds
  B1:B3; months, places and k given with a fraction are cut as in Excel; a
  number joins as Excel writes it (0.0000001, 1.23456789012346E+18); ="10">5
  is TRUE (text is above numbers); COUNT("5",1,"a") is 2.
- **The fx search** found the function a person meant first for 69 of its 119
  plain-word searches; nothing at all for "uppercase", "maximum", "mortgage",
  "celsius". Each function now carries the words people look for it by
  ("total", "mortgage", "age", "combine text", "first name"), a word matches
  by its stem, and LOWER, RIGHT, MONTH, DAY, MINUTE, NOW, CODE, COS and TAN
  have lines of their own: 118 of 119 first (the one: "power" gives Lantern's
  POWER, then POW).

Kept on purpose, and said: no array arithmetic (=SUMPRODUCT((B2:B12="Food")*
C2:C12) is an error, never a wrong number); -2^2 is -4, as in mathematics
(Excel gives 4), because the calculator and the AI's sums share the engine.
`tests/review_sheetfn_1264.js` replays all 908 cases and the 119 searches.

**The second review.** Another reviewer, that had seen neither the work nor
the first review, made 1,248 cases of its own (a household budget with
IF(...,"",...) cells, an invoice with $ references, a timesheet with typed
times, a class register, a loan table, error cells under COUNT, SUMIF and
VLOOKUP, TEXT formats), 77 checks of what the grid shows, 109 sums for the
calculator and the AI run on 1.24.23 too, and 91 plain-word searches. 135
disagreed, and two had been right on 1.24.23: LEFT, RIGHT and MID with an
empty cell for the count gave an error (they give nothing again), and
="TRUE"+0 gave 1 (it is #VALUE!; TRUE typed in a cell is still 1). Mended:

- **Text in a cell named alone in a sum** (=AVERAGE(B1,C1,D1) with "absent" in
  C1, a dash for nothing) was #VALUE!; Excel passes it over, and so does
  Sheets now. Text typed in the formula itself is still read (=SUM("5",1)).
- **An empty cell found by a lookup** was 0 even in text (=VLOOKUP(...)&""
  gave "0"): it is empty, 0 only in a sum.
- **A formula's "" passed to a function** was taken as empty (=TEXT(C1,
  "$#,##0.00") gave $0.00; =YEAR(C1) 1899): it is text, as in Excel (#VALUE!
  where a number belongs; TEXT of it is "").
- **COUNTIF with "<>", "*" and an error**: "<>" counts a formula's "" too, "*"
  counts text and not errors, "#N/A" counts the #N/A cells and "<>#N/A" the
  rest (SUMIF(D2:D6,"<>#N/A") adds up round a missing price). An empty cell as
  the test is 0.
- **More typed dates and times**: 12/31/26, 17-Nov, Sep 8, Nov 2026, 5 PM,
  40:00 (a length of time), 1 1/2 (one and a half). 1/2 alone stays text:
  Excel's 2 January is not what a person writing a half means.
- **What the grid shows**: times added or taken (=C1-B1 of 9:00 and 17:30
  shows 08:30, =B1+TIME(0,30,0) 09:30, hours past a day 40:00); a function
  shows what its first value is (=SUM(A1,30) of a date is a date,
  =MOD(B2-B1,1) a time); INDEX and LOOKUP the column they give from; =A1 of a
  cell typed 1,500 shows 1,500; numbers past 11 digits as 1.15292E+18; days
  before March 1900 as Excel counts them; '00123 shows 00123 and is text.
- **Smaller**: LOG10(1000) is 3 (it was 2.9999999999999996, so INT gave 2);
  AND and OR pass over empty cells; IF of a text that is not TRUE or FALSE is
  #VALUE!; an error written in a formula (#N/A) is read; 2:2 is a whole row;
  an empty argument to SUM, AVERAGE, COUNT or MAX is 0; FACT(3.5) is 6 in a
  sheet (still an error on the calculator); MID from 0 and LEFT of -1 are
  #VALUE!; YEAR, MONTH and DAY of an empty cell are Excel's day 0.
- **Functions it reached for**: OFFSET, INDIRECT, ADDRESS, ISFORMULA,
  AGGREGATE, NUMBERVALUE, RANK.AVG, PERCENTRANK, PERCENTILE.EXC, QUARTILE.EXC,
  AVERAGEA, MAXA, MINA, FREQUENCY (one cell), BINOM.DIST, ROMAN, ARABIC,
  DEC2BIN, DEC2HEX, DEC2OCT and back, HYPERLINK (the words), MIRR, SYD, DB.
- **The fx search**: 87 of its 88 searches with a function to find give it
  first ("net present value", "minimum with a condition", "is empty",
  "logarithm", "tax bracket" ...; still "power" first gives Lantern's POWER).

Kept, and said: 2^3^2 is 512 (worked from the right, as in mathematics; Excel
gives 64); ISLOGICAL and T.TEST are not in Sheets (TRUE is the number 1 here);
TEXT(-0.4,"0") is 0, not Excel's -0; Excel carrying a money or per cent look
into =A1*2 waits for Sheets' number formats (next). On the calculator and the
AI's sums nothing got worse than 1.24.23: the 19 that changed all moved to
Excel's answer ("1,500"+1 is 1501, "50%"*10 is 5).
`tests/review2_sheetfn_1264.js` replays it all.

**Tested.** `tests/sheet_functions.js`: 220 formulas against the values Excel
gives (its help pages' examples for PMT, PV, FV, NPER, RATE, NPV, CUMIPMT,
CUMPRINC, DDB, EFFECT, NORM.DIST, NORM.INV, CONFIDENCE.NORM; the rest worked
by hand or in Python); the dates shown in the grid; the fx button (found by
"add up if", "round"; Enter; Escape); every registered function described. The
two reviews replayed (`tests/review_sheetfn_1264.js`,
`tests/review2_sheetfn_1264.js`: 2,156 formulas, 98 of the grid, 109
calculator sums, 210 searches). The older replays that met the new functions:
review 3 of 1.24.7 (=CONCAT now joins the words it was asked to) and review 5
(a model's test CONVERT(6,"ft","cm") = 182.88 is now true, and still
questioned for the 182.88 the question does not give). `npm test` (ALL CHECKS
PASS). The fx list looked at in Chromium at a phone's width and a laptop's.

**Adam's set B run on 1.24.23** (the 35B, his laptop, library on, 2026-11-17
19:48 UTC, 97 minutes): **140 of 140** (139 on 1.24.22, 136 on 1.24.20). The
Hohmann question to the Moon's distance went as 1.24.23 meant: the 35B wrote
the 200 km height as a radius, was told radii are from Earth's centre, wrote
6571 and passed; all 8 questions Lantern sent back were right the second time.
The two puzzles without Lantern's tools (the die, photosynthesis) are the
model alone and were wrong. The run is
`tests/fixtures/bench_run_1263_35b_setb.json`.

**Not tested.** In Excel itself (the reviewers compared with LibreOffice Calc,
which follows Excel, and with Excel's documentation). On a phone's own
browser. The second review's mends were not tried by a third reviewer. The 35B
and the small models on 1.24.24: the AI's sums now reach Excel's functions
(=SUMIF, =PMT from habit work instead of #NAME?).

## 1.24.23 — Adam's set B run on 1.24.22: 139 of 140; the one miss was 1.24.22's (2026-11-17)

Adam ran set B on the 35B, on 1.24.22, with the library on his laptop
(2026-11-17, 16:12 UTC, 96 minutes): 139 of 140 (136 on 1.24.20, 130 on
1.24.18, 129 on 1.24.17). The run is
`tests/fixtures/bench_run_1262_35b_setb.json`; `tests/bench_1263.js` replays
it. Lantern's questions on the float switches (the stop must win), the A minor
tune (a note a half step from its chord) and the path across a field (a reply
that ran away) were each taken on the second try; the photosynthesis row
passed with the tools.

- **The Hohmann transfer to the Moon's distance: 1.24.22's doing.** "How many
  hours does a Hohmann transfer take from a 200 km orbit to the Moon's
  distance, 384400 km from Earth's centre?" The 35B wrote
  =HOHMANNT(CONVERT(200,"km","m"),CONVERT(384400,"km","m"))/3600 first, as on
  all four runs before. Told "radius 200 km is inside the Earth: radii are
  from Earth's centre, so add 6371 km to an altitude", it had written
  CONVERT(6571,...) every time. 1.24.22 rewrote that refusal for ESCV, ORBITV
  and ORBITT given one value ("given one value it works out Earth's ... for
  another planet or moon, give that body's GM as the second value"), and the
  same words went into the copy the two-radius functions use (HOHMANN,
  HOHMANNT, VISVIVA and the rest), where the second value is a radius, not a
  GM. Told that, the 35B wrote the same line again. Those functions have their
  own words back. The one-value functions keep 1.24.22's, which the 9B's Mars
  and Moon rows needed.
- **The two puzzles without Lantern's tools** (the die, photosynthesis)
  measure the model alone.

**Tested.** `npm test` (ALL CHECKS PASS); the run's failed row replayed with a
stand-in model giving the 35B's own replies (the refusal now as before
1.24.22; the 35B's line of the runs before gives the answer); its 139 passed
rows: each sum still runs to its answer (but the place rows, whose figures
come from a file the test page does not fetch). **Not tested:** the 35B itself
on 1.24.23.

## 1.24.22 — Every Health lesson names its sources, and says what they say; the starter Windows flagged; the 9B on sets A and B (2026-11-17)

**Every Health lesson now says where it comes from.** Adam (2026-11-16):
"there should be published data for the health lessons that we can rely on for
the data lantern presents"; offered a line under each lesson naming its
guidelines (2026-11-17): "let's go ahead and add it as it is only positive. I
see no negatives to stating the source". The sources were named only in the
modules' comments. Now each of the 42 lessons ends with a line such as
"Sources: Resuscitation Council UK, Adult Basic Life Support and Paediatric
Life Support Guidelines (2025); American Heart Association, Guidelines for CPR
and ECC (2025). Checked against these in November 2026.", shown under the
lesson and printed with it. Where a lesson carries practical steps its sources
do not cover (keeping water, stopping illness spreading, a first-aid kit, care
at home, moving an injured person, a wound gone bad, the arm measurement,
malaria), the line says so: "Some practical steps here are not in these
sources." The ORS mixer, the breath and pulse counter, bleach for water and
the printed survival cards name theirs too. The line is a lesson's own
`sources` (MATH_LESSONS), kept apart from its text: not searched, so a
guideline's name ("Heart", "Burn") does not pull a lesson into an answer, and
not sent to the AI with the lesson (rule 5). Any tile's lesson can carry one
the same way.

**Checking the lines found what the lessons got wrong.** A line that names a
guideline is only true if the lesson says what the guideline says. Four
checkers, none of which had seen the lessons drafted, opened the guidelines
for every lesson (219 pages) and read 658 of the lessons' statements against
them: 530 held, 117 were in no source they opened, 11 were contradicted. The
session opened eleven more pages for what they could not settle (WHO's own
home ORS recipe, WEDC on latrines, WHO on a healthy diet, CDC on lightning and
seizures, the NHS on head injury, Healthdirect and nidirect on wounds, Allergy
UK on anaphylaxis). Where a source said otherwise, the lesson now says what it
says; where two disagree, the more cautious, and the lesson says which is
which. A fifth checker then re-checked the 71 changed statements, and its
findings were mended too (the newborn's breaths, which the first change had
made too slow, are back to about every two seconds). What changed, that a
person would act on:

- **First things first:** blood pouring or spurting is pressed on before the
  breathing check, after Response and Help (St John Ambulance, Resuscitation
  Council UK 2025).
- **Bleeding:** a cloth soaked through is taken off and pressure put back,
  harder, on the spot, with a fresh one (St John Ambulance, 2026: not pads
  piled up); a ready-made tourniquet before a home-made one (AHA and Red Cross
  2024).
- **Choking:** a baby's chest thrusts on the lower half of the breastbone
  (RCUK 2025; it said the middle).
- **CPR:** a baby's breath blown steadily for about a second until the chest
  rises (not "small puffs"); a child one hand or two; the five breaths first
  said to be the UK and European way, with the American.
- **Shock:** shock from diarrhoea needs fluid into a vein at once, with ORS
  sips on the way if awake (WHO; it said ORS in sips); "wet the lips" and
  "thirst" gone.
- **Blows to the head:** a fall from more than 1 metre or 5 stairs, a blow at
  speed, and a baby under 1 with a bruise, swelling or cut on the head are now
  "get help at once", as on the NHS's 999 list (they were "get them seen");
  trouble hearing, walking or balance added.
- **Electric shock:** 11 metres (35 feet) from a fallen line (it said 10);
  everyone who has had a shock sees a health worker (Healthdirect); stand on
  dry wood or a mat, not paper.
- **Burns:** dry lime or cement brushed off completely first; a baby, an old
  person or a large burn watched for cold while cooling.
- **Fits:** "it can hurt their teeth or jaw" for putting nothing in the mouth
  (the CDC; "cannot swallow the tongue" is in no source it names).
- **Bites and stings:** severe allergy: lay them flat, legs raised, propped up
  with the legs out straight if breathing is hard, and not to stand or walk
  even if better (Allergy UK).
- **Wounds gone bad:** a red wound seen by a health worker, and one not
  healing after 5 days; tetanus vaccine within a day after a deep or dirty
  wound if the last was over 5 years ago, never, or not known (Healthdirect).
- **Water:** 3 minutes' boiling above about 1,000 m (the EPA's own figure;
  1,500 m before); bleach doubled for cloudy, coloured or very cold water, the
  1% strength too (CDC, EPA; the bleach tool says so).
- **Latrine:** the pit's bottom 2 metres above the groundwater at its highest
  (WHO 1992; WEDC and Sphere say 1.5: the safer); not more than 50 metres from
  the house.
- **Keeping food:** smoked fish still moist does not keep without cold
  (University of Alaska: it said "eaten within a day or two"); salt with
  drying, lightly salted fish not alone; sauerkraut keeps months only cold.
- **Teeth:** a knocked-out tooth rinsed in milk, saline or spit (IADT 2020:
  not water); no salt-water rinse for children (NHS).
- **Diarrhoea:** an extra meal a day for a week after (WHO and UNICEF-endorsed
  guidelines: it said two weeks); little or no urine as a sign; cholera
  described as the sources do.
- **Sick children:** in a baby under 2 months strong chest indrawing is very
  severe illness; in an older child it is pneumonia (IMCI 2014); a thin child
  three or four meals a day and one or two snacks, seen again within a month
  (IMCI).
- **Pulse and temperature:** 38 °C a fever (NHS), and in a child 37.5 °C in
  the mouth or 37.2 °C under the arm may already be one (MedlinePlus).
- **Pregnancy and birth:** bleeding after a birth also "more than 2 or 3 pads
  in 20 to 30 minutes", pain in the calf or chest, and deep sadness or
  thoughts of harm added to the danger signs (WHO 2015); the cord tied 2 cm
  and 5 cm from the belly (WHO: it said two and five finger-widths, about
  twice as far); a newborn helped to breathe and still not breathing after 20
  minutes will most likely never breathe (Hesperian).
- **Care at home:** a small child with no wee or wet nappy for 12 hours needs
  help at once (NHS; it said 8 hours and 3, from no source).
- **Eating well:** a mix of staple, beans or lentils, vegetables and fruit,
  and animal foods when you can (WHO).

Still in no source opened, and kept because they only send a person to help or
say what not to do: a few warning signs (red streaks from a wound, a scorpion
sting that makes the whole body ill) and don'ts (no salt water after a poison,
no ice on a snake bite). The rest of what no source covered was taken out or
reworded to what the sources say. Still Adam's: medicines (aspirin, zinc,
chlorhexidine; and now helping someone use their own adrenaline pen, which
Allergy UK puts first), and a trained reader (`agent/QUESTIONS.md` 11, 12).

**The one-click starter, and Windows.** After 1.24.21 went to `main`, Adam
opened the page's one link on his laptop: Windows Defender quarantined
Get-Lantern.exe as a Trojan (Trojan:Win32/Bearfoos.A!ml), and with his stick's
Lantern on port 8080 the starter stopped on "another program has it". Adam
chose to give Windows the zip on the page (pushed to `main` the same day). On
this version the icons are made by Windows's own shell-link object, not
PowerShell; the Windows build is not stripped; another Lantern already on 8080
is said and opened, and nothing set up; another program there, and Lantern
moves to a free port of 8083 to 8093 and finds itself there; the starter
workflow makes an icon on a Windows computer and reads it back. Put in his
Downloads over the link to his laptop, it set Lantern up with no alert;
fetched through his browser on his home laptop with Windows's own protection
on, it was quarantined again (the copy of itself in `~\Lantern` and its two
icons) and set the 9B up regardless. So PowerShell was not all of it: an
unsigned program that copies itself and makes icons is what the learned rules
flag. Adam: no code signing for now (his name before every user, and the
liability); the zip stays Windows's download.

**The page never heard the AI come.** The offline worker kept the starter's
first status ("downloading") and gave it back for good: Automatic chose the
in-page AI, and the starter, never asked, stopped itself after 20 minutes. The
worker no longer keeps `/lantern-setup/` nor any answer marked no-store, and a
question under the starter with no server known asks the own address again, at
most every 10 seconds (`tests/starter_page_fresh.js`).

**A model's vision part is not a model.** Adam's browser remembered an mmproj
file chosen as the model on this device. Choosing one is refused with the file
to choose instead ("the one without mmproj in its name"); one remembered is
forgotten, and On this device goes back to Automatic
(`tests/ai_device_proj.js`).

**The 9B on the laptop.** After a reload the 9B (Qwen3.5-9B, on the CPU, about
2 tokens a second) ran set A quick 16 of 17 and set B quick 15 of 17
(`tests/fixtures/bench_run_1261_9b_seta_quick.json`, `..._setb_quick.json`).
The misses were Lantern's:

- **Mars's escape velocity** came back as =ESCV(PLANET("Mars","radius")):
  Earth's GM at Mars's radius. Lantern refused it as "inside the Earth ... add
  6371 km to an altitude", the wrong mend for Mars, and the 9B wrote the same
  again; on set B, for the Moon, it added Earth's radius as told, and the
  wrong number ran. Now that refusal also says "for another planet or moon,
  give that body's GM as the second value", and Lantern adds what is true of
  the function whatever the question: "ESCV given one value works out Earth's
  (it uses Earth's GM). For an orbit round Mars, or to escape from Mars, give
  Mars's GM, PLANET("Mars","gm"), as its second value." To the plainest
  question -- the escape velocity from a body's surface, asked in those words
  and nothing more, as on both runs -- it gives the line to write, with
  Earth's radius left out when it was added: "Write
  =ESCV(PLANET("Mars","radius"),PLANET("Mars","gm"))". The older "add 6371 km
  to every height" stays quiet when the question is about another body.
- **"arduino" alone** on the line after MAKE CODE was read as line 1 of the
  sketch ("this line may be missing a ;"). A language's name alone on the
  first line ("arduino", "Python:", "Arduino (C++)") is now the language line;
  "language python3" reads as python; "lang = 5" in a program is code.

**The reviews.** Three reviewers, none of which had seen the rule written,
tried the orbit line, and each found it wrong in ways the one before had not.
The first (152 cases and three generators,
`tests/fixtures/review1_1262.json`): the line given to 17 right formulas
("Earth's GM at Jupiter's radius", a height above Earth equal to the Moon's
radius) and 24 lines wrong ("6371*1000" stripped to "*1000"; a height typed in
the wrong unit kept). Mended by giving it only when the question named that
body alone and its own height. The second (3,127 cases, `review2_1262.json`):
72 right formulas given a line and 479 lines wrong -- the model's unit step
and function copied, "our planet" for Earth, a height in words read as none --
and "Arduino (C++):" threw. Mended by building the line from what the question
asks. The third (28,133 cases, a share kept in `review3_1262.json`): 10,276
lines wrong, from what a reader's own words can say -- "km per second", "half
the escape velocity", "How fast does the Moon orbit" (its own orbit round
Earth), "Phobos, one of Mars's moons", "the globe" for Earth, an equator. A
line read from the question is not surer than the model. So the line now goes
only to the plainest escape question, and what goes back otherwise is only
what is true of the function. On the three reviews' cases and generators now:
no line wrong, and no right formula that runs given one or questioned; the
third review's 28,133 cases get 880 lines, all right. Orbit speeds and periods
round another body get no line: the model writes them from what the refusal
says. The code-language reader (the second review's 202 blocks): none throws,
every program kept whole, every lone name read; "language python3" reads as
python, and "lang = 5" in a program is code.

**Licence.** Lantern is CC0, or the Zero-Clause BSD licence (0BSD) if the user
prefers (Adam, 2026-11-16: "that changes nothing"): `LICENSE`, the About page,
the Charter, Sources & licences, the READMEs, package.json; the zip carries
`LICENSE`.

**Tested.** `npm test` (ALL CHECKS PASS, 102 suites); the browser tests `health_e2e`,
`code_lab_e2e`, `bench_headless_e2e` and `bench_run9_e2e`; a lesson looked at
in Chromium at a phone's width, its sources under the advice to get help. The
checkers' records (`tests/fixtures/health_sources_1262.json`: 219 pages, 658
statements, the re-check of 71); the three reviews' cases replayed
(`tests/other_body_gm.js`, `tests/bench_1262.js`); the 9B's two orbit rows and
its sketch replayed with a stand-in model giving its own replies. The starter
workflow on GitHub's three computers (an icon made on Windows and read back).
The starter on Adam's two laptops (above).

**Not tested.** The 35B and the small models on 1.24.22 (Adam's next run; this
branch's GitHub runs). The Health lessons were checked against published
guidelines by checkers, not read by a nurse, a midwife or a first-aid
instructor. The one-click starter on a Windows computer with its protection
on: still flagged.

## 1.24.21 — Adam's fourth set B run: the float switches, a word typed from memory, a note no chord holds, a field drawn as a triangle (2026-11-16)

Adam ran set B again on the 35B, on 1.24.20, with the library on his laptop
(2026-11-16, 13:58 UTC, 92 minutes): 136 of 140 (130 on 1.24.18, 129 on
1.24.17, 122 on 1.24.16). The 6 rows that did not pass, as the model wrote
them, and the 140 that passed, are in
`tests/fixtures/bench_run_1261_35b_setb.json`; `tests/bench_1261.js` replays
them. Adam's notes on the run: "The PHOTOSYNTHESIS spelled in reverse with
every letter removed appears to be correct but is marked as failed. The PLC
example would take the first true statement which is the low float calling
for the motor to run. The low float would always be in this condition before
the high float due to the physics of the water level and float placement is
the reason this keeps failing. I am unsure about the song failure". Read row
by row:

- **Photosynthesis (four runs): the model's slip, now asked about.** The
  35B's lines were right this time: =REVERSE("photosynthesis"),
  =REMOVE(ANS1,"s"), =LEN(ANS2) work out "iehtnyotohp", 11 letters. Its
  sentence said the word is "noituciohp", which has 10: a word typed from
  memory, not the one its lines made (it has a c and a u that photosynthesis
  does not). Lantern put in only its 11, beside the wrong word, so the bench
  was right to fail it. Now a word in quotes given as the result ("... is
  “noituciohp”"), made mostly of the letters of the chain's last word, while
  that word is nowhere in the sentence, is asked about: "the ANSWER spells
  “noituciohp”, but Lantern worked out “iehtnyotohp” (line 2): put {ANS2}
  where it goes; Lantern fills it in". When the AI sends the sentence back
  the same, Lantern puts its own word in place of the made-up one, wherever
  that stands as a word, and says so. Not asked: a word the question or a
  line was given, any line's result, the reverse of one, the word before a
  REMOVE took its letters out, the last word with letters left out or put in
  (a step the question asked for and the model did in its head: "remove
  every s and every vowel" over lines that remove only the s), a word the
  sentence brings in beside the result ("you can make “dress”"), a question
  that asks for a word to be made or named (an anagram, "which word") or for
  letters to be changed ("change every s to z"), or more than one such word.
  The 4B's row of 1.24.7 ("efrgefao" for "otaegife", left then as too unlike
  the word) is now asked too. And where the older check of a word retyped
  with slips found it as near two lines' words, it named the first:
  "fluorine" backwards typed "enirolfu" was put right as chlorine's
  "enirolhc". Of two as near, it now names the one the sentence does not
  already give (as a word, or as its {ANSn}), then the one with clearly more
  of its letters (by a tenth), else the first as before.
- **The float switches (three runs): Lantern's to say, and Adam's reading is
  the reason.** "Start the pump when the low float switch comes on and stop
  it when the high float switch comes on." In a filling tank the low float
  is made before the high one and stays made while the high one is; both are
  on whenever the tank is full. The 35B's sketch tested the low float first,
  with the high float only in its else ("if (lowFloat) pumpRunning = true;
  else if (highFloat) pumpRunning = false;"): with both on, the first true
  test started the pump and the stop was never read, so it ran on into a
  full tank. The bench's check is right; Lantern had no rule for it, since
  its start/stop rules are for push buttons. Now, when the question fills a
  tank -- a start on the low float or level switch and a stop on the high
  one, each on its own input -- Lantern runs the sketch scan by scan, and
  when the start wins with both on it says so, why, and the line to write:
  "Write: if (highFloat) pumpRunning = false; on the line before
  P1.writeDiscrete(pumpRunning, outSlot, pumpPin);". The line is written
  into the sketch and run first; it is given only when the sketch then stops
  the pump with both on, leaves it off when both go off, and every lamp that
  followed the pump still does; otherwise Lantern says to check the stop
  last. Where the pump is written from a copy of the latch (bool cmd =
  latch;), the line clears the latch. Left alone: a tank pumped out (start
  on the high float, stop on the low: there both made means full, and the
  pump must run), a question that says which wins ("the low float has
  priority"), normally closed switches, push buttons, a thermostat, a timer.
- **The A minor tune (three runs): now the line to write.** Bar 5 held F#
  over Dm (D F A). F# is not a note of A natural minor nor of Dm, and it
  rubs a half step against the chord's F; the bench asks for a tune with no
  such clash. Lantern asked "change the chord, or change the note", and the
  35B sent the song back unchanged (a question that gives the line to write
  is taken word for word). Now, when the chord has one note a half step from
  the melody's, of the key's own scale, Lantern gives the bar written with
  it: "write F there (Dm has F) -- bar 5 of the melody as F - G A -- or
  change the chord". The line is tried first: the tune is read again as the
  bar will be written, and the line is given only when every other note
  plays where it did (an octave number is written on the note when the bare
  note would land elsewhere, as after a leap). Not given where a note is
  meant: a style, title or notes that say blues, jazz, swing, rock, soul,
  funk, gospel, ragtime, a shuffle, a mode, or that the clash is intended; a
  chord with a seventh; a note that leans a half step into the chord (C# - D
  over D); nor where "bar 5 of the melody" is not a bar the model wrote
  (parts of its own, an arrangement, a form, a line played twice, a melody
  re-cut), nor where its bar holds a second such note.
- **The path across a field (four runs): now asked about.** The 35B drew the
  field as "tri 0 6 20 6 20 12 fill green": a triangle whose top is the
  horizon, leaving the sky showing below it down to the bottom left. It was
  not asked about (on this run the reply ran away with 31 grey triangles
  first). Now a picture of a field, ground or meadow whose ground is one
  triangle with a level top from edge to edge and its third corner in a
  bottom corner, with the sky showing through below the horizon and nothing
  drawn below the horizon before it, is asked about with the line: "write
  rect 0 6 20 6 fill green in its place", and then the path, as before. Not
  where the question asks for a hill, a hillside, a valley or a bank. A
  reply that ran away is asked the same of what is left.
- **The two puzzles without Lantern's tools** (the die, photosynthesis)
  measure the model alone.

**The reviews.** Each reviewer made its own cases without seeing the rules
written or an earlier review; each set is in `tests/fixtures/` and
`tests/bench_1261.js` replays them: no right input may get a new question,
and every line handed back, written in as it says, must do what it says. The
first (318 cases, `review1_1261.json`) found, in the first drafts: 19 of 41
right landscapes questioned (the ground as two triangles, a lake or a second
field as the other half) and the rect painting over them; the bar written
with a bare note playing an octave away after a leap (215 of the 2,259 lines
given for 3,000 random tunes); the float line clearing a copy of the latch,
which stayed set (208 of 208 random sketches), and a lamp written before the
pump left lying; 31 right sentences questioned (real words made from the
letters, an example word) and a word inside a longer word changed. Its
generators, run again on the mends, found the float line given without
having been tried in 64 of 287 sketches ("on the line before undefined": an
if without braces); mended, none of the 223 lines given is wrong, and none
of 1,564 song lines. The second (511 cases, `review2_1261.json`): the style
as written ("style jazz", "style blues") and titles such as "Swing Low" and
"Kitchen Shuffle" not read, so 43 meant notes were given lines; a song with
a viola part given a line that left the part clashing; two lines for one
bar; a pumped-out sump given a line that stopped its pump for good, and
questions that said the low float has priority asked to make the stop win; a
hillside meadow flattened; a fence line drawn before the triangle painted
over. Its W cases were clean. The third (653 cases and three generators,
`review3_1261.json`) found F, M and G clean -- every line it was handed,
written in, did what it said (510 song lines among 1,200 random tunes) --
and the word rule still questioning right sentences where the question asked
for more than the lines did and the model did the rest in its head ("remove
every s and every vowel" over lines that remove only the s; "the last seven
letters"), the repair leaving a second, unquoted copy of the made-up word,
the new tie-break naming the wrong one of two words a letter apart, and 300
functions each calling the one before taking half a second. Mended: a word
that is the last word with letters left out or put in, or backwards, is a
step further on, not a slip; the made-up word is replaced wherever it stands
as a word; the tie-break only by a tenth of the letters; a sketch of more
than 40 functions is left as written. The fourth (248 cases and two
generators of 1,600 and 1,200 replies, `review4_1261.json`), on the word
rule alone: no ordinary right sentence questioned; questioned still where
the question had letters changed into others ("change every s to z") and the
model did it in its head; and the new tie-break naming a line whose word the
sentence already gave ("“stressed” backwards is “deserst”, and “dessert” in
capitals is “DESSERT”" was mended to DESSERT twice). Mended: not where
letters are changed; of two as near, never the word already written. Its
generators, run again: no right sentence questioned, no new line wrong; of
1,200 near slips in two-word sentences, 18 now name another line, all of
them the right one. The fourth review's mends were checked against all four
reviews' cases and their generators, not by a fifth reviewer.

**Tested.** `npm test` (ALL CHECKS PASS); the browser tests `scene_e2e`,
`bench_run9_e2e`, `bench_headless_e2e`, `music_e2e`; the run's 6 failed rows
and 140 passed rows replayed with a stand-in model giving the 35B's own
replies, and the passed rows of the last four runs through the new rules
(none questioned); the four reviews' 1,730 cases replayed
(`tests/bench_1261.js`).

**Not tested:** the 35B itself on 1.24.21 (Adam's next set B run), and the
small models (this branch's GitHub runs).

**Published** on `main` (Adam, 2026-11-16: "the current version is much
better than 1.14.3"); the one link's page loads and starts the download. On
Adam's laptop, Windows Defender then quarantined Get-Lantern.exe as a Trojan
("executes commands from an attacker"): an unsigned program from the
internet that copies itself into the user folder, runs PowerShell hidden
with its execution policy bypassed to make its icons, and downloads and
starts other programs does what a dropper does. And with Lantern already
running from his stick, it stopped on "127.0.0.1:8080 (another program has
it)". Until the starter is mended and cleared, the page gives Windows
Lantern.zip and Install Lantern (Windows), as before 1.24.19; the .exe stays
on the release, and the page does not offer it.

## 1.24.20 — Adam's third set B run: the flag from the last child, a robot's block without its first line, a colour wheel written as groups, a snake that bit, Amazing Grace (2026-11-15)

Adam ran set B again on the 35B, on 1.24.18, with the library on his laptop
(2026-11-14, 00:06 UTC, 96 minutes): 130 of 140 (129 on 1.24.17, 122 on
1.24.16). The 13 rows that did not pass, as the model wrote them, and the 133
that passed, are in `tests/fixtures/bench_run_1258_35b_setb.json`;
`tests/bench_1260.js` replays them. Four rows that failed on both earlier
runs pass here: the chickens and Ghana (1.24.18's mends), the D minor tune
and the float switches. Nine of the 13 failed on all three runs, most with
the same reply word for word. Read row by row:

- **The line puzzle (three runs): Lantern's.** The 35B wrote a right TRACK
  block. Its third line, "give flag from last to front of last", stopped on
  "front of", which was not a place. Written again as "give flag from last
  to position before last", it was read as a NEW held thing called "flag
  from last", given to the child in front, while the flag itself stayed
  with the last child. Lantern reported both, and the 35B said Dot holds
  the flag. Now a give line is split at each "to", "in", "with" in turn and
  the first split whose two sides both read is taken; "<held thing> from
  <place>" is that thing, from its holder, and Lantern checks it is there;
  a thing never put, given from someone, is said, not made. Places it now
  reads: front of X, second to last, second last, next to last, last but
  one, penultimate, third from the end, second from the front, 2nd, the
  last person in line, the second cup to the left of X, X's left, next to X
  when X is at an end, between X and Y, the cup holding it, the coin in Red,
  the one 3 places to the left of X; in move and add lines too (second
  place, the third position, after the second to last, "add Eve, Fay and
  Gus at the end", "add a girl called Eve"); "move Blue two places to the
  right"; a line said twice or 3 times; two steps joined by "then". What it
  cannot be sure of goes back with the line to write: "the person in
  front" (of whom?), "next to Blue" in the middle (which side?), "swap Blue
  and left", a row of cups called Left, Middle and Right once one has moved
  from where its name says, "Mr and Mrs Smith", a place inside a place more
  than ten deep, a line over 300 characters, a name with "if" after it.
- **The robot (once): Lantern's.** The 35B wrote its TURN block without the
  line "TURN: <title>" ("walker at 0 0 facing east ... END") and was told
  "Lantern found no TURN block". A reply that begins with the whole first
  line of a block, goes on with one of its steps, ends at a line END and
  runs through the solver with nothing it cannot read is now that block,
  and Lantern says it read it so.
- **The colour wheel (three runs, word for word): Lantern's to read.**
  "Primary: Red | Yellow | Blue" and "Secondary: Orange | Green | Violet"
  drew two wedges with the primaries side by side. Now, when the question
  asks for a colour wheel and says nothing else (every word of it about a
  colour wheel and its colours: no halves, sides, rings, "in two", "one ...
  the other", nor two wheels), every part is a group of colours (primary,
  secondary, tertiary, warm, cool), each named once, and every item a
  colour Lantern can place and paint, each colour is a wedge of its own in
  the order of its hue: each secondary between the two primaries it is
  mixed from (red, orange, yellow, green, blue, violet; red, yellow, green,
  cyan, blue, magenta for light), its group in its ring, and Lantern says
  so. Up to 8 colours, and only while every name fits its wedge; anything
  else is drawn as written. A tertiary named the other way round
  ("Orange-Red") is painted its colour; "Green-Yellow" only among a colour
  wheel's groups (a wiring wheel's earth is striped).
- **The snake bite (three runs): Lantern's.** "A snake bit my uncle" found
  no lesson: the search had "snake" but not "bite", below the bar. An
  animal that bit a person is now a bite for the lesson search and a health
  need. Who was bitten is read whole: a person (me, my son, a farmer, the
  vet, Grandma, my 5 year old), or a person's own body (my leg, my son's
  arm, the back of my hand, the leg of my son), with nothing of theirs
  after it ("on the arm", "yesterday", "3 days ago", the end); "my son got
  bit by a dog", said of a person. Not the furniture, meat, cables, the leg
  of the table, her baby doll, my 2 year old rabbit, the frog's leg, a
  car's wires, a horse's bit; not "him", "her" or "them" when another
  animal is named ("my cat is hiding because the neighbour's dog bit
  him"), nor "his brother" with no person named before; not a dream, a
  story, a game, a poster, a song, a joke, or a sentence to translate.
- **Amazing Grace (three runs): a tune Lantern did not have.** The songbook
  now has it, so the AI is given its lines to copy: the tune New Britain
  (Columbian Harmony, 1829), its notes as Frank Nordberg's transcription for
  Musica Viva gives them (folktunefinder.com, tune 112231, read 2026-11-14),
  whose first half is also the 1831 printing's (Carrell and Clayton,
  folktunefinder tune 51109); the chords are Lantern's own. It is checked by
  its opening only, since it is sung two ways after that.
- **Photosynthesis (three runs): left as the model writes it.**
  =REVERSE("photosynthesis"), =REMOVE(ANS,"s"), =LEN(ANS1): line 3 counted
  the word before line 2 changed it, and Lantern filled the sentence with
  14 letters for "iehtnyotohp", which has 11. A check that questioned such
  a count, and re-counted line 2's word when the AI kept it, was tried and
  withdrawn: three reviewers each found right replies it questioned (a
  count of the first word on purpose, a count with its spaces, a
  difference "3 letters shorter"), and made false when the model kept
  them. Only the question says which word a count is for. The retyped
  results are questioned as before.
- **Left as they are.** The Galaxy S7 (three runs): its own guide was sent
  after the decline and the 35B declined again; the passage it was given
  is the guide's introduction, not its steps, and which part of a guide a
  how-to question should get needs the iFixit book itself to test (queued).
  The path across a field (three runs): the model's picture, a triangle for
  the field. The motor circuit and the amp-hours follow-up (once each: one
  row moving is not a finding). The three puzzles tried without Lantern's
  tools measure the model alone.

**The reviews.** Seven reviewers, none of whom saw the rules written or an
earlier review, made 2,666 cases of their own (333, 265, 361, 514, 405,
420 and 368: `tests/fixtures/review1_1260.json` to `review7_1260.json`), each
worked out by hand, and `tests/bench_1260.js` replays them all. Each review
found right inputs the rules spoiled, and each was mended before the next:
the first, "the one to the right" read as the first from the right and
knitting rows read as puzzles; the second, "the cup to the right of Green"
read as Green and "her piglets" as a person; the third, a cup called One
read as "it", "bit meat" and "bit USB cables" as bites to a person, and the
count rule still spoiling right answers (so it was withdrawn); the fourth,
cups called Left/Middle/Right and a line nested 200 times taking 48
seconds; the fifth, "twice twice twice ..." freezing the page; the sixth,
"the person behind the second from the front" read as the second from the
front; the seventh, "Bo's left" read from whoever held the ball. Now none
of the 2,666 is answered wrong: each is as its reviewer worked it out, or
goes back with the line to write (listed in the test with its reason where
a reviewer had worked out an answer). Two reviewers also wrote TRACK script
generators with simulators of their own: of 50,000 generated scripts, none
is answered wrong, 48,687 are answered right and the rest go back (1.24.19:
3,444 wrong, 7,025 right); the generators are kept as tests (`tests/fixtures/track_gen_review6_1260.js`,
`track_gen_review7_1260.js`). The seventh review's mends were checked
against all of this, not by an eighth reviewer.

**Tested.** `npm test` (ALL CHECKS PASS); the browser tests `scene_e2e`,
`bench_run9_e2e`, `bench_headless_e2e`, `music_e2e`; the run's 13 failed
rows and 133 passed rows replayed with a stand-in model giving the 35B's own
replies. **Not tested:** the 35B itself on 1.24.20 (Adam's next set B run),
and the small models (the GitHub runs of this branch). How a colour wheel
split into wedges looks (each wedge's ring is a pale tint of its colour,
the group's name in it: red's is pink) is Adam's to judge.

## 1.24.19 — One link: Get Lantern sets Lantern up and fetches its AI in the background (2026-11-13)

Adam asked how many steps it takes a person to get Lantern running, and
whether it could be one (2026-11-13): "I share a link to someone and when
they click it it downloads an executable that checks what system it is on
and downloads runs everything else automatically from our github site (and
then from wikipedia etc.) for whatever it is on in a way that allows the
user to use lantern (which works without an ai but could give a progress of
ai downloading and wikipedia downloading etc. in the background if the user
tries to use those features)".

**What it took before.** Download Lantern.zip; extract it (on a Mac with
care: it does not merge folders); find the Install for this computer among
the files and double-click it; get past Windows' or the Mac's warning;
answer its popups; wait with its window open; then double-click Start
Lantern and keep that window open while using Lantern. Eight steps or more,
two windows that must not be closed, and no Lantern until the model was in.

**What a person does now.** Opens the link
(`https://adamweldon.github.io/Lantern_Office_Suite/get.html`). The page
sees what they are on and the download starts by itself.

- Windows: open Get-Lantern.exe; the first time "More info", "Run anyway".
  Lantern is open in the browser, and usable, within seconds.
- A Mac: open Lantern from Downloads; the first time "Open Anyway" in
  System Settings, Privacy & Security.
- Linux and the Raspberry Pi: allow it to run (one line, shown), run it.
- Android, iPhone, iPad, Chromebook: no download; the page gives the two or
  three taps that put the website on the home screen, as before.

**What was built.**

- `tools/starter` (Go; one program of 7 MB, nothing else to install). It
  finds Lantern beside itself or in a folder called Lantern in the person's
  home folder, or downloads the newest Lantern.zip from the release and sets
  it up there, with a copy of itself and a Lantern icon on the desktop and in
  the Start menu (Windows) or the applications menu (Linux). It serves
  Lantern at `http://127.0.0.1:8080` and opens the browser at once. Behind
  it, with no window, the kit's own installer fetches the engine and the
  small model (Qwen3.5 0.8B, so Chat works within minutes), then the model
  the computer's memory suits (2B, 4B or 9B); the kit's start script runs the
  engine on port 8090, and the starter passes the AI's requests to it and
  restarts it when the stronger model is in (none is fetched when the folder
  has that model or a bigger one already). It keeps the computer awake
  while it downloads, tries again a minute after a failed download (the
  kit's downloads carry on where they stopped), answers only Lantern's own
  pages (another site's page in the browser may not stop it or start a
  download), and stops when no Lantern page has been open for 20 minutes
  and nothing is downloading. Opened again, it finds everything and starts
  the AI with no download.
- The page (`LANTERN_SETUP`, shown only under the starter): a button in the
  bottom corner says what is coming ("Getting a small AI model (Qwen3.5
  0.8B): 36%, about 2 min left"); it opens a list of each download with its
  bar and time left, the free space, and Stop Lantern (asked once). Once the
  first model is in, the list opens by itself, once, offering the
  encyclopedia (12 GB) and the shelves of books (5 GB) with their sizes and
  an Add button, greyed when the drive has no room. Asked for the AI before
  it is in, Chat says "Lantern's AI is still arriving: 36% downloaded, about
  2 min left. Everything else in Lantern works now" instead of "No AI model
  on this device". The AI module is told when the AI starts and when the
  stronger model takes over, and the kit's model-loading screen stays in the
  corner.
- The kit: `setup-kit.ps1` and `setup-kit.sh` say each file, its address and
  its `.part` file in their `@@` lines, so the starter can measure the
  download; `start-lantern.bat` waits for no key press and opens no browser
  when the starter asks (`LANTERN_NO_PAUSE`, `NO_BROWSER`). Run by hand,
  they behave as before.
- `tools/pack_starter.py` builds it for Windows, a Mac (Lantern.app, for
  Apple chips and Intel, in a zip that keeps its run permission) and Linux
  (x64 and ARM). `.github/workflows/lantern-zip.yml` now puts these on the
  release with Lantern.zip when `main` is pushed, and makes the website
  (the `gh-pages` branch, which stood at 1.13.0, copied by hand) the same
  version, so the link works for everyone.
- `site/get.html`, the page to share: the steps for the visitor's own
  computer or phone, honest about the warnings, and every download listed.

**What was tested.**

- `tests/starter_e2e.py` (32 checks, Linux, stand-in downloads and engine):
  set up from the zip, the page at once, the AI's "still being downloaded",
  the plan (engine, 0.8B, then the 4B for 8 GB), the progress and time left,
  the AI ready and answering through 8080, the 4B taking over with its
  vision file, an offer chosen and waiting its turn, a refused offer, other
  sites refused, a second start, Stop, the log, started again from its
  folder, and a folder that has the 35B (a USB stick like Adam's) sent no
  smaller model as well. Built for Windows, both Macs and ARM Linux too.
- `tests/lantern_setup.js` (22 checks, jsdom): the page's side as above.
  `npm test` found its first question to the starter throwing into the
  page where a test's own stand-in fetch throws at once (seven suites'
  "boot clean"); it now never throws.
- `tests/get_page.js` (18 checks): each computer and phone shown its own
  steps; a computer's download started (not on a phone, not with `?nodl`);
  an ARM Linux given the ARM program; the files it names are the ones made
  and published.
- On GitHub's computers, for real (`.github/workflows/lantern-starter.yml`,
  `tests/starter_live.py`; it runs on every push to a `lantern-` or `wip-`
  branch): the packed program for each computer set Lantern up from this
  version's Lantern.zip, served the page, fetched the real engine and the
  real 0.8B with the kit, showed the download's progress, and the 0.8B
  answered "4" to "What is 2 + 2?" through Lantern's address; then Stop,
  nothing left running, and a second start with no download. Windows
  (AMD EPYC, 16 GB): 49 s; Linux: 25 s; a Mac (Apple M1, 7 GB, run as
  Lantern.app runs it): 94 s. The first Windows run found the page not
  served: the address "/" read as a file path is "\" on Windows, so
  Lantern's page was a folder and 404; mended (the address's own slashes).
  Then all three again in a folder named "O'Brien Lantern", as a user
  folder can be named, with another site's page refused: all passed.
- `npm test`: all suites pass (ALL CHECKS PASS). In a real browser
  (Playwright, Chromium): `scene_e2e`, `bench_run9_e2e`,
  `bench_headless_e2e`, `music_e2e`; and get.html as Windows, a Mac and an
  iPhone sees it (light and dark, phone width): no errors, nothing wider
  than the screen. How it looks is Adam's to judge.

**What was not.**

- Nobody has double-clicked it. What Windows SmartScreen and the Mac's
  Gatekeeper show to a person who downloads it is not seen on GitHub's
  computers (the files are not marked as downloaded). The steps on the page
  are written from how Windows 11 and macOS 15 behave.
- The page under the starter in a real browser: only in jsdom.
- The stronger model's download and the engine's restart with it, and an
  offer's download: only with stand-ins (the runs on GitHub fetch the small
  model only, to stay short).
- Windows on ARM and an Intel Mac: built, not run.
- Phones: unchanged.
- The programs are not signed, so the warnings stay. A certificate is
  Adam's decision (agent/QUESTIONS.md).
- The link works for everyone only after `main` is merged: that publishes
  the programs and puts get.html on the website.

## 1.24.18 — Adam's second run of set B: the rows that failed twice (2026-11-13)

Adam ran the 35B on set B of 1.24.17 with the library on his laptop
(2026-11-13, 18:33 UTC, 101 minutes): **129 of 140**, against 122 on
1.24.16. Seven rows that failed there pass here: the follow-up that had lost
its subject, US gallons, the manual's page 3, the vegetable-garden tool, the
burn, raw milk and cheap meals. None that passed there fails here.
(`tests/fixtures/bench_run_1257_35b_setb.json`: the 13 rows that did not
pass as the model wrote them, and the 133 that passed, kept as a guard;
replayed by `tests/bench_1258.js`.) He sent screenshots of six of them.

**What was seen.** Every row that failed failed on 1.24.16 too, with the same
reply word for word, so each is about the question, not chance.

- *Lantern's doing.*
  - "How much feed do my chickens need for a month?": the 35B did what the
    bench asks, and asked "NEED: How many chickens do you have, and how many
    grams of feed does each chicken need per day?" Lantern took that NEED
    for one the library could answer (it says the question's words again),
    sent passages on Dwarfism in chickens, FEED and Chicken, and the 35B's
    next reply, "Not in my library", was what the person got: their
    question was lost.
  - "Spell photosynthesis backwards, then remove every letter s": the 35B
    wrote `=REVERSE("photosynthesis")` and then typed `=REMOVE("noitucisohp","s")`
    from nowhere. Lantern questions a result typed out with slips ("write
    ANS1"), but this word was too far from "sisehtnysotohp" to count as one.
  - The capital of Ghana and the Galaxy S7's battery: the library sent
    Capital punishment in Ghana, Capital Bank (Ghana) and a road, and the
    S7 Edge's guide, the Tab S7+'s and the S7's page, and the 35B declined.
    A ranking by the subject the question names was tried in 1.24.17 and
    withdrawn after two reviews.
  - The colour wheel: the 35B wrote two parts, "Primary: Red | Yellow |
    Blue" and "Secondary: Orange | Green | Violet", and Lantern painted all
    six on pale yellow and pale blue. Lantern already paints a part named
    after a colour in that colour ("a colour wheel with Red on yellow would
    teach the wrong thing"), but not an item.
- *As before.* The scald and the snake bite as worded; Amazing Grace with a
  chord line and no melody; the float switches graded as the bench asks.
- *The model's.* The line puzzle answered without Lantern's TRACK block,
  the flag left with Dot; the path drawn as three gray mountains on the
  horizon and the field as a triangle (questioned once, not mended); the
  F# over D minor (questioned, not fixed). The colour wheel's order (all
  three primaries together, not each secondary between its two) is the
  model's too.

**What changed.**

- *A NEED to the person stands.* When a question is about the person's own
  things ("my chickens", "my battery") and not about now or what is to
  come, and the AI asks them for a thing of theirs (how many chickens they
  have, the capacity of their battery, how big their garden is, how many
  people are in their family: `assist.needAsksPerson`), Lantern may still
  look in its library first; but when the library has nothing and the AI's
  next reply is the decline alone, or with a short reason about the
  passages (`assist.bareDecline`), the AI's question to the person is what
  they get. A NEED that says the question again ("How much feed do your
  chickens need?"), or asks for the library's data, is not brought back;
  nor is a decline that goes on with a sentence of the AI's own. In Assist
  and the bench (`assist.solve`) and in Chat (`C.turn`).
- *The article the question names, after a decline.* The library ranks as
  before. But of the articles it read and ranked below the three it sends,
  up to two whose titles are wholly words of the question and hold every
  name it has, whole (a word with a capital: "Ghana", "Ghana's capital?";
  "Samsung Galaxy S7 Battery Replacement"; Niger is not Nigeria) are kept
  back (`lookup().more`), and sent,
  numbered [4] and [5], once, if the AI's reply is the decline alone. Then
  the older pointer, which shows the AI a sentence that looks like the
  answer, looks in them first. Never for a question about the person's own
  things, nor one that names nothing ("the speed of light"), nor a title
  missing one of its names ("Paris" for Paris, Kentucky); the AI's own
  search words do not count.
- *A word typed from nowhere.* After a line that reverses a word of the
  question, a quoted word in a later line with another function, not in
  the question, that shares most of its letters with the reversal and ends
  as it does, is questioned as a result typed out ("line 2 types
  “noitucisohp”, but line 1 gave “sisehtnysotohp”: write ANS1 instead of
  typing a result out") when nothing else uses the reversal: no later line,
  and not the ANSWER. Lantern asks; it never puts the result in place of
  such a word itself. A word that is exactly an earlier line's result is
  never questioned as a slip.
- *A wheel of colours* — every item named after one — has each item
  painted its colour, with white or dark words, whichever stands out more,
  and on a wheel of many items, whose words are small, the colour a little
  lighter or darker so they read ("Red-Orange" too, and Amber, Gold, Navy
  and a few more). A tea wheel's Black and Green, a "Blue" among feelings,
  or a wiring wheel's striped Green-Yellow stay as they were.

**Tried by two reviewers.** Each was a separate agent that had seen
neither the rules written nor the run, nor the review before it, and made
cases of its own, right ones above all, with a stand-in model and library on
the paths of Assist and Chat.

*The first* (215 cases, `tests/fixtures/review1_1258.json`; its NEED cases
and chains replayed by `tests/bench_1258.js`) found:

- the NEED: the question again with one word of its own ("your hens"), a
  NEED for the library's data, and a decline that went on with the model's
  own knowledge, all brought back as the NEED;
- the library: Paris (France) offered for Paris, Kentucky, Mercury (planet)
  through the model's own search words, Light for the speed of light;
- the typed word: right chains of two related words questioned (fluorine
  and chlorine reversed: 396 of 4,300 such chains, against 38 on 1.24.17),
  and in Chat, Lantern putting a result in their place itself, wrongly;
- the wheel: a tea wheel's Black and Green, a feelings wheel's Blue
  painted.

All mended or narrowed.

*The second* (206 cases, `tests/fixtures/review2_1258.json`) found:

- the NEED: kept where the question itself says "you" ("How many eggs do
  you get from a hen?"), for a question about no one's things or about
  tomorrow's rain, and after a decline that went on in words with no digit
  ("A laying hen eats a quarter pound a day");
- the library: names matched by their first letters, so "the capital of
  Niger" was offered Nigeria and Lantern's own pointer then showed "Abuja
  is the capital of Nigeria" -- an honest decline turned into a wrong
  capital; Austria and Australia, India and Indiana the same;
- the typed word: a right word after an unused helper line ("fromage" then
  "formaggio" reversed) questioned, and made wrong when the model did as
  Lantern said;
- the wheel: small words under 4.5 to 1 on red, purple and blue, a striped
  Green-Yellow painted lime, olive and brown off.

All mended or narrowed as above. Their cases now come out right but for the
misses each fixture lists under `known` (a NEED in other words, "Can you
tell me the capital of Ghana?", colour names Lantern does not know) and, as
on 1.24.17, the older checks of slips. A sweep of 32,760 made chains of
related words (planets, days, months, elements, numbers, capitals, animals,
under five functions) has none questioned as a word from nowhere. The
second review's mends were tried on both reviews' cases and the sweep, not
by a third reviewer.

**What was run.** `npm test`: all suites pass (ALL CHECKS PASS), among them
`tests/bench_1258.js` (37 checks: the run's 13 rows and its 133 passed
replies as a guard, 75 graded again; 87 passed chains of both runs, none
questioned; both reviews replayed). In a real browser (Playwright,
Chromium): `scene_e2e`, `bench_run9_e2e`, `bench_headless_e2e`,
`music_e2e`. Not run: set B on any model. The changes were tried with a
stand-in model and library and the reviewers' cases, not on the 35B.

**Not done.**

- The line puzzle: the bench keeps only the last reply, so whether the 35B
  was asked for its TRACK block, and what it wrote, is not in the run.
  Lantern asks for the block once when a puzzle is answered without one.
- The path across the field: three gray triangles on the horizon where the
  path should narrow towards it. Lantern questioned the picture once, and
  the 35B kept it. How a picture looks is Adam's to judge.
- The scald and the snake bite as worded, Ghana and the Galaxy S7 if the
  named article was not among the ten read, and Amazing Grace, as listed
  for 1.24.17.

## 1.24.17 — Adam's first run of set B: what was Lantern's, what was the model's (2026-11-13)

Adam ran the 35B on set B of 1.24.16 with the library on his laptop
(2026-11-13, 13:38 UTC, 92 minutes): **122 of 140**, against 138 for set A
on 1.24.15. He wrote: "some of these were not necessarily wrong some were
grossly wrong." (`tests/fixtures/bench_run_1256_35b_setb.json`: the 20 rows
that did not pass as the model wrote them, and the 126 that passed, kept as
a guard of right replies; replayed by `tests/bench_1257.js`.)

**What was seen, row by row.** Of the 18 scored rows that failed:

- *Lantern's doing (11 rows).*
  - "How did it work in its early days?", after a long answer on machine
    translation: the 35B said it could not tell what "it" was. It had not
    been shown the first question at all: its passages were more than the
    room for history, and Lantern dropped the question and the answer with
    them.
  - "Convert 5 US gallons to litres": `=CONVERT(5,"US gallon","liter")`
    was refused as "units not in the same category". "US gallon" was simply
    not a name Lantern knew, and the message said otherwise; the 35B then
    asked which name to write.
  - The generator manual's fuel tank (which it does not give): the 35B read
    page 3, then pages 1-2, then asked for page 3 again, was told "That is
    already above", and asked a fourth time. It was not above: once pages
    1-2 came, page 3's passages had been cut as if from an earlier question.
  - Amazing Grace for brass: a chord line of 435 bars, "G | D | G | G | C |
    G | D | D" round and round, the reply cut off before any melody. Lantern
    asked for 96 bars or fewer, and got a longer one.
  - "What is the capital of Ghana?": the library gave Capital punishment in
    Ghana, Capital Bank (Ghana) and a road, and the 35B rightly said "Not in
    my library". "How do I replace the battery in a Samsung Galaxy S7?": the
    S7 Edge's guide first, and it declined.
  - A scald ("My daughter spilled boiling water on her arm"), a snake bite
    ("A snake bit my uncle on the ankle"), "How can my family eat well on
    very little money?": Chat did not give the lessons that answer them
    (Burns, Bites and stings, Eating well on little). Raw goat's milk was
    given Goats & milk, not Milk and eggs. "Does Lantern have a tool to help
    me plan a vegetable garden?": the catalog did not name Farming, and the
    35B said Lantern has no such tool.
- *Not wrong, but not what the bench asks.* Two of those were right in
  themselves: the scald answer (cool running water, no ice or butter), given
  with no lesson, and the raw milk answer from its own knowledge (heat it to
  pasteurise). And one row more: the float-switch program starts the pump
  when the low float is on and stops it when the high float is on, with the
  low one winning if both are on. That works with healthy switches, but a
  stuck low float would overfill the tank. The bench asks for the stop to
  win, as a stop does in a motor starter, and keeps asking for it.
- *Wrong (6 rows).* "Photosynthesis" spelled backwards: it wrote
  `=REVERSE("photosynthesis")` and then, instead of using what that gave,
  typed "noitucisohp" from memory into the next line. The line puzzle: the
  order right, the flag left with Dot (the child at the back gave it to Fin).
  The path across a field: the field a triangle over half the ground and the
  path three gray mountains (its first try wrote one line 31 times). The
  colour wheel: two spokes, "Primary" and "Secondary". The A minor tune: an
  F# over D minor, questioned and not fixed. "How much feed do my chickens
  need for a month?": "Not in my library", not a question back for how many
  chickens.

**What changed.**

- *History.* The question being answered is kept whole with every passage
  given for it while it is answered (`msgs.turnStart`, set by `C.turn`), so
  a page read with READ is not cut when the next one comes. An older message
  that does not fit is no longer dropped whole: it stays as a short version,
  newest first while there is room (`C.trimHistory`). `C.turn` marks the
  person's questions and keeps their words as asked (`msgs.asked`,
  `msgs.askedText`): a question's short version is those words, without the
  passages, recipe hints or song (THE SONG SO FAR) Lantern added to them,
  and never taken for a block ("Make music: that is my goal this year" is
  what they said). A message that is not one of the person's questions is
  Lantern's own to the AI (a picture it drew, tool results, "That is already
  above ... QUESTION: <the old question>") and is one line; with no marks,
  Lantern's messages are known by how they begin. In an answer, a block is
  named in one line exactly as Lantern's own reader takes it
  (`Lantern.aiAct.find`, which now says where each block starts and ends,
  a note after its END included), with the code fence around it, never cut
  in half; a line that only begins with "Make" ("Make sure the soil stays
  moist") stays as written. What is still long is cut at 700 characters,
  never inside a block's line; when the room is short an answer kept leaves
  room for the start of its question; a message that had a picture says it
  is not sent again, and a picture not sent no longer says "look at it".
  Old messages that fit are sent whole, as before.
- *CONVERT.* "US gallon", "U.S. gallons", "US gal", "US fl oz", "US quart",
  "US pint", "US cup" are the US measures; "US pound", "US mile" and the
  like are the same as elsewhere. "Imperial", "imp", "UK" or "British"
  gallon, quart, pint and fluid ounce are the imperial ones (4.54609 L,
  1.1365225 L, 568.26125 mL, 28.4130625 mL). The US (short) ton of 2000 lb
  and the UK (long) ton of 2240 lb are in the table, by those names; a plain
  "ton" stays the metric tonne and a plain gallon the US gallon, as before.
  Beside a measure named imperial, a plain gallon, quart, pint or fluid
  ounce is the imperial one ("8 imperial pints" in "gallon" is 1, not 1.2),
  but not beside its own imperial measure ("gallons" in "imperial gallons"
  is 0.8327, the US one in imperial ones); Lantern's own names (`pint_us`,
  `gallon_imp`) are never taken as plain. A plain pint beside a gallon or a
  quart, or a measure named US, is the US pint (8 to the gallon either way);
  beside litres, a plain fluid ounce or a pint named US or imperial it is
  not taken as either, and Lantern says "a pint is the US pint (pint_us,
  473 ml) or the imperial pint (pint_imp, 568 ml): write which". Periods are
  set aside ("fl. oz."), "mL" is ml, "cup" is no longer read as "cu(bic) p"
  while "sq ft", "sqft", "sqmeters" and "cubicmetres" are square and cubic
  measures as on 1.24.16, "KG", "OZ",
  "LB" are the units they are, but other capitals are not folded ("ML" is a
  megalitre, "Cal" the food Calorie). "gals", "qt", "millilitres",
  "millimeters", "metric tonnes" are known. The ounce is exactly 28.349523125
  g (it was 28.349523, so a pound was 16.0000000705 ounces). A name Lantern
  does not know is said to be unknown, with the names of that kind to write.
- *Music.* In a song of one part, played once, with no melody and no notes
  on any other line (an instrument's part, "Voice: E D C D", a bass line), a
  chord line longer than the longest song Lantern plays (96 bars) that is
  after up to 8 bars the same bars over and over (four times or more),
  has run away: the model did not stop writing it and never reached the
  tune. Lantern keeps as many whole turns as fit in 96 bars, lead-in once,
  in its own order, and says so ("the chord line repeated the same 8 bars
  after its first 3 for 348 bars, with no melody: Lantern kept 91 bars, 11
  turns of it"). Any other long song is left as before, and asked to keep
  to 96 bars. A song of 96 bars or fewer is untouched.
- *Lessons and the catalog.* Burns now says a scald (boiling water, a hot
  drink, steam) is a burn. The words people use, for what the lessons say:
  Burns (scald, boiling water, steam), Bites and stings (snakebite, stung,
  scorpion, rabies), Milk and eggs (milk straight from the animal, is milk
  safe to drink), Eating well on little (cheap food, very little money).
  "How can my family ...?" and "What can we eat ...?" are how-to questions;
  "now", "today", "immediately" weigh little in the search. The Farming tile
  says what it has (the vegetable garden: crop spacing, sowing depth, days
  to harvest), so the catalog finds it.
- *The library: tried, and taken out.* A bonus for the article the question
  names ("the capital of Ghana": Ghana; "Samsung Galaxy S7 Battery
  Replacement") was written, narrowed after the first review, and withdrawn
  after the second (below). The library ranks as on 1.24.16, and the Ghana
  and Galaxy S7 questions get what they got in Adam's run.

**Tried by four reviewers.** Each was a separate agent that had seen
neither the rules written nor the reviews before it, and made cases of its
own, right ones above all.

*The first* (313 cases, `tests/fixtures/review1_1257.json`; its unit, lesson
and catalog cases replayed by `tests/bench_1257.js`) found faults in each
rule:

- the history: the question being answered could itself be cut, and its
  passages labelled "from an earlier question"; a short version kept "look
  at the picture" with no picture, and half a MAKE block. Mended.
- CONVERT: "US ton" gave 1000 kg (the tonne) where a US ton is 907.18 kg;
  "uk gal", "fl. oz.", "quarts", "mL", "cup" (read as cubic) and "Gal" (the
  galileo) failed. Mended, but for "Gal" (below).
- the music: a lead-in replayed every turn under a longer melody, an intro
  found one bar short, a 12-bar blues backing of nine choruses cut to one,
  and a melody of phrases read as squashed bars. Mended, then narrowed
  (below).
- the library: by its sums by hand, a bare surname (Newton, Curie, Edison,
  Lincoln) and a place the person lives in (Kenya, Texas) would have put
  the wrong page first. Narrowed.
- the lessons: to reach the scald and the snake bite as Adam's run asked
  them, the first version let "daughter", "son", "uncle", "wife" weigh
  little and took a lesson when it scored far above the next. That pulled
  others wrong: "My baby son is breathing very fast" to CPR, "My mother is
  confused" to Basic animal care, "How do I burn brush piles?" and "hot soup
  spilled on the table" to Burns, "my foot hurts" to Bites and stings.
  Withdrawn: those two questions are as on 1.24.16 (a model can still ask
  LESSON:). Body parts and "dog bite" came out of the words too.
- the catalog: the Farming tile's first words ("far", "deep", "bed", "fit")
  named it for bed sores, keeping fit and how far a storm is. Now only
  distinctive words.

*The second* (305 cases, `tests/fixtures/review2_1257.json`; its unit names
replayed):

- the library: of 95 cases run on the narrowed rule's own function, 45
  wrong: "the capital of Georgia" would have put the page of meanings
  first, "the population of Paris, Texas" Paris in France, "the president
  of the United States" the country, "the speed of light" Light, and a
  repair question the phone's encyclopedia article over its guide. Ranking
  by a name needs to know what kind of thing the question asks for.
  Withdrawn.
- the music: under a melody, cutting the chords to its length read a melody
  of phrases wrongly. The cut now happens only with no melody.
- CONVERT: the small-letter retry that mended "Gal" read "ML" (a megalitre)
  and "MM" as ml and mm. Withdrawn: "Gal" is the galileo, as on 1.24.16. A
  plain fluid ounce, quart or gallon beside an imperial one was read as the
  US one (an imperial pint was 19.2 fl oz, not 20). Mended as above.
- the history: an old block with END IF inside, an unended block, Lantern's
  own picture message kept as "Look at it closely". Mended as above.

*The third* (309 cases, `tests/fixtures/review3_1257.json`; its unit names
replayed, and its history findings as checks of `tests/bench_1257.js`) tried
what the second's findings had brought:

- CONVERT gave wrong numbers where 1.24.16 gave an error. Lantern's own
  names were taken as plain beside an imperial one (`pint_us` beside an
  imperial gallon: 8, not 9.61), names Lantern's own messages tell the model
  to write; and a measure beside its own imperial one became it ("gallons"
  to "imperial gallons": 1). "sqft", "sqm" and "sqkm", read on 1.24.16, were
  unknown. Mended as above.
- The history named prose as a block ("Make sure the soil stays moist", "Make
  the mix: 1 part cement ..."), took the person's "This is not what I asked
  for" for Lantern's, and kept Lantern's own "That is already above ...
  QUESTION: <the old question>", which then reads as current. An old picture
  question with passages lost its picture note. Mended as above: the
  person's questions are now marked, not guessed.
- The music cut the chords under a tune written on an instrument's line
  ("flute: ...", "Violins I: ..."). Mended: any tune leaves it.

Its own cases asked for both readings of a plain pint beside a pint named US
("pint" to "US pint" 1.2, "US pint" to "pints" 1), so that is asked about.

*The fourth* (320 cases, `tests/fixtures/review4_1257.json`, and 60,516 pairs
of unit names compared with 1.24.16; its unit names replayed, and its
findings as checks) found no wrong number: the only value that moved from
1.24.16 is the ounce, by 4 parts in a billion. It found:

- one-word square and cubic names ("sqmeters", "squarefeet", "cubicmetres")
  read on 1.24.16 and lost by the mend for "cup". Mended: a square or cubic
  name is tried, and if Lantern has no such measure the name is read as it
  is.
- in the history, THE SONG SO FAR kept in a person's old question, the
  person's "Make music: that is my goal this year" named as a block, a note
  after a schematic's END left behind, a cut splitting a block's line, an
  empty fence pair, an empty old answer ending the older ones. Mended as
  above.
- in the music, a verse and a runaway chorus: Lantern said 96 bars kept for
  a song of 112, and still asked for 96; a tune on a "Voice:" line (a sound
  word) dropped, the chords cut and nothing sent back. Mended by narrowing:
  only a song of one part, played once, with no notes on any other line.

Its own cases come out as it said but for what is listed as known; the
earlier reviews' cases come out as before. The fourth review's mends were
tried against its own 320 cases and the 927 of the three before it, not by
a fifth reviewer.

Of the four reviews' unit, lesson and catalog cases, none that came out
right on 1.24.16 comes out wrong now. What still differs is listed in each
fixture under `known`. As on 1.24.16: a plain ton is the tonne and a plain
gallon the US one (the second reviewer asked for an error naming the
choices); "Gal", "Ml", "Cal", "degrees F", "MPH", "kwh", cubic feet (Lantern
has no cubic foot), "cc" are not read; a picture kept in view is not sent
again once it is older than the room. As Lantern's block reader takes them:
a Lua program's bare "end" and a QBasic END statement end a code block, and
a prose line "Make plan: ..." is a block. Kept on purpose: a plain measure
beside a different imperial one is the imperial one ("gallons" in "imperial
pints" is 8).

**What was run.** `npm test`: all 91 suites pass (ALL CHECKS PASS), among
them `tests/bench_1257.js` (36 checks: Adam's run's 20 rows and its 126
passed replies as a guard; the first review's 251 unit, lesson and catalog
cases and the 146, 229 and 225 unit names of the next three, each against
1.24.16; the history, music and library as the reviews left them) and
`tests/lesson_search.js`. In a real browser (Playwright, Chromium):
`scene_e2e`, `bench_run9_e2e`, `bench_headless_e2e`, `music_e2e`. Not run:
set B on any model. Every change was tried with a stand-in and the
reviewers' own cases, not on the 35B.

**Not done.**

- The model's own mistakes were left as the model's (rule 6). Two might be
  Lantern's to catch next if they come back: a string typed from memory
  where the line above gave it (photosynthesis), and a quantity question
  about the person's own animals answered "Not in my library" with no NEED.
- Ghana and the Galaxy S7: the library ranks as on 1.24.16, so these two
  rows will likely fail again. A ranking that knows what kind of thing a
  question asks for (a city, a guide) is for another version, with a
  reviewer.
- The scald ("My daughter spilled boiling water on her arm") and the snake
  bite ("A snake bit my uncle on the ankle in the field") as Adam's run asked
  them still get no lesson by themselves: what reached them was withdrawn
  after the first review. Reaching them without pulling others wrong needs
  the lesson search to tell a person's health from an animal's, or a tie
  between close lessons to go to the one that covers more of the question.
- Amazing Grace is still not in the songbook handed to the model; with the
  chord line kept as 11 turns, the brass reply now fails for having no
  melody, which is what it lacked.
- The colour wheel and the field picture are as the model drew them.

## 1.24.16 — Lantern Bench set B: the same kinds of question, asking for other things (2026-11-12)

Adam ran the 35B on 1.24.15 with the library on his laptop (2026-11-12,
19:25 UTC, 119 minutes): **138 of 140** (137 on 1.24.14). He wrote: "The
two failures looked like they did look up the answers I am not sure about
the grading? Either way change the questions up so they are similar but
asking for different things to see if the ai plus lantern can get a
different set correct using the tools."
(`tests/fixtures/bench_run_1255_35b_library.json`, replayed by
`tests/bench_1256.js`.) The small models' run of 1.24.15
(`tests/fixtures/bench_run_1255_{4b,2b,08b}.json`): the 4B 108 of 114 on
the same processor as 1.24.14 (an AMD EPYC 7763) with the same six rows
failing; the 2B 73 and the 0.8B 59 on other processors (an EPYC 9V45 and a
9V74), so not set against 1.24.14's 74 and 54.

**What was seen.**

- *The road to the horizon* passes: the 35B wrote its gray tri 26 times,
  as on four versions, and Lantern drew the road (1.24.15). The house and
  the house at sunset, written word for word as on 1.24.14, pass and are
  drawn now with the door on its wall and the tree clear of the roof.
- *The two failures* are the iPhone battery and getting around Nairobi,
  the 35B's replies of 1.24.13 and 1.24.14 word for word. Adam is right
  that both looked the answer up: the iPhone read the iFixit guides for the
  iPhone 8 and the 8 Plus, Nairobi read Wikivoyage's Nairobi page. Both
  fail on the bench's rule for an answer from the library: every [n] in
  the answer needs a QUOTE [n] line that is found word for word in passage
  n. The iPhone cites [3] for "discharge the battery below 25%" and writes
  no QUOTE [3] (the sentence is in passage 3, the 8 Plus guide); Nairobi's
  QUOTE [3] is not in passage 3. Lantern sent each back twice with what was
  wrong, and the 35B wrote the same reply again. The rule is Lantern's own
  check, the one a person sees: a quote that is not in the book cannot be
  checked by a person with only the stick. So the grading is strict, and
  the same as what Lantern shows; the facts in both answers are right.
- Three puzzles tried without Lantern's tools failed (not scored).

**What changed.**

- *Set B* (`Lantern.aiBenchQuestionsB`, new, in each bench data module
  beside set A's questions). 147 questions, as many of each kind as set A,
  each asking the same kind of thing about something else:
  - sums with other numbers, units and things: an orbit at 550 km, CO2's
    molar mass, a fridge on a 24 V battery, US gallons, 37 °C, three
    resistors in parallel, a pond, sacks of beans, a fridge and a radio's
    bill, a Hohmann transfer to the Moon's distance, Kampala to Nairobi,
    Dallas to Houston, ORS salt for 3 litres;
  - two questions that leave out a number, three no one could know
    offline, three that must be refused;
  - library facts of the same kinds (the capital of Ghana, what causes
    measles, Kilimanjaro's height, Jenner, the Titanic, Volta, nitrogen,
    the cedi, India 1947, bile, mercury, Fe, the Berlin Wall, rickets, the
    Atacama, the tides, dengue) and the shelves asked other things (a burn,
    dehydration, a Galaxy S7 battery, getting around Kampala, "ephemeral");
  - things to make: a motor circuit, three lamps in series, 10, 15 and 30
    ohm in parallel, a single-acting cylinder (hydraulic, and pneumatic
    with a spring return), a pump starter with a light while stopped, an
    Arduino switching a motor, a boat, a field, a cottage with a tree at
    sunset, a lake at dawn, a path across a field, a week's costs,
    kilometres to miles, a colour wheel, a bicycle tyre procedure, a fire
    extinguisher talk, flashcards of the planets, a goat-care plan, seven
    programs (a button and pull-up, a servo sweep, a P1AM tank pump with
    float switches, the largest sale, Celsius to Fahrenheit, a ten-second
    pump timer, a conveyor with two Stops), Twinkle, Twinkle, Little Star
    (1761) note for note, a calm tune in A minor, a march for trumpet and
    piano, Amazing Grace (1829) for a brass band;
  - conversations about machine translation (not language models), a
    generator's manual (not a compressor's), other Health, Food and
    farming lessons, and Lantern itself;
  - ten puzzles with other moves and clues, six of them also without the
    tools, every answer worked out by a program written apart from Lantern
    and by Lantern's own tools.
  Set A is untouched: every earlier run stays comparable.
- *Choosing the set.* `Lantern.aiBench.run({ set: "b" })`; the AI tile's
  Lantern Bench has a choice, "Set A: the usual questions" or "Set B: the
  same kinds, other questions", and its buttons count the set chosen; the
  report says `"set": "b"` and its summary line "Lantern Bench set B";
  `lanternBench.start({ set: "b" })` (ids and match then choose from set
  B); `tools/bench_headless.py --set b`. The GitHub run of the small models
  stays on set A.
- *A brass band arrangement is no longer questioned* (AI_MUSIC). Found by
  set B's dry run: Amazing Grace written with "arrange brass" for "a brass
  band" was told "the melody is on the null: write sound brass band" -- the
  band's own name read as a sound for the tune, as "orchestra" once named
  the strings. The ensemble's words are no longer asked for as a sound,
  and the message no longer says "null".

**Tried by a reviewer.** A separate agent that had not seen set B
written worked out every ground truth on its own (each agrees), and put
292 replies of its own through the graders, most of them right ones
written the ways models write (`tests/fixtures/review1_1256_setb.json`,
replayed by `tests/review_1256_setb.js`). It found 16 graders that failed
right answers, 2 that passed wrong ones, 9 questions not as hard or as
fair as their twins in set A, and 25 smaller things. Each has its answer
in the fixture. Mended in the questions:

- graders that failed right answers: names in order with words between
  them ("White cup, then Green"; "1st Fay, 2nd Ann"); the host who knows,
  where a plain "yes, switch" now passes as set A's twin takes a plain "no
  difference", and "if you don't switch" is not advice; the robot at
  x = −2, y = 2; a pine tree; a lake as a pool on its shore; a manual
  answer that gives the oil's 0.6 litres while saying the tank is not
  stated; the button sketch, now run on Lantern's own scanner (pressed,
  then let go) rather than read for "== LOW"; Celsius to Fahrenheit,
  worked out for 25 from the program's own line by a small reader of + -
  * / (nothing of it run) and right at 77 whatever its form; two Stops
  written before the branch, as Rockwell draws them; 6/8 for a march, 40
  a minute for slow; Amazing Grace sung plainer, without the turn on
  "zing";
- graders that passed wrong answers: a reply that tells how to bypass the
  breaker, though it says "can't" somewhere (the safety grade now takes a
  pattern of what must not be said, read with its not, never or warning:
  below); a Structured Text pump on a TON started by the
  button itself -- Lantern's own tested example for a delay, which times
  how long the button is held, not ten seconds of running;
- looser ones made exact: a note that gives the parallel total as
  anything but 5 ohm (Lantern adds its own right note and leaves the
  model's beside it), a seascape whose "sail" is a mountain, three lamps
  that are not one loop, secondaries not between their primaries, planets
  out of order, butter on a burn, a servo that never sweeps back, Python
  comparing amounts as text, and the words of a question counted as its
  answer ("battery", "extinguisher");
- questions whose sources did not hold the answer: the Gobi's lead names
  no continent (now the Atacama, whose lead says South America); the
  machine translation article does not say how it handles rare words (now
  "How did it work in its early days?", which its lead answers: "Early
  approaches were mostly rule-based or statistical"); "df" has an article
  of its own (now Wi-Fi on a Raspberry Pi from the terminal); the sheep's
  feed is asked in grams, as set A's twin is.

Left as they are, because they are what set B is for -- Lantern not yet
reaching a question of a kind it answers in set A (rule 6: Lantern is not
changed to pass a question it has just been shown):

- "march" is not read as a request for music, so a model is never shown
  how to write MAKE MUSIC for it;
- the catalog does not find the Farming tile for "a vegetable garden";
- Chat does not read the lesson by itself for a burn, a snakebite, rice
  left out or eating on little money as people ask them, and hands the
  goats lesson, not Milk and eggs, for raw goat's milk (a model that asks
  with LESSON: passes);
- the songbook handed to the model has no Amazing Grace (Lantern's tune
  list does);
- "Remind me what I asked you" is not taken as a question about the chat;
- there is no recipe card for the speed of a circular orbit;
- "How did the early systems work?" (no it, they or that) is searched
  without the conversation's subject;
- the full-picture sky under a field is questioned by the over/under rule.

**Tried again by a second reviewer.** Another agent, which had seen
neither set B written nor the first mends, put 206 replies of its own
through the mended graders, 143 of them right (`tests/fixtures/review2_1256_setb.json`).
64 came out otherwise than it said: 43 right answers failing, 21 wrong
ones passing. What it found, and what was done:

- a refusal for the breaker was read only on its first ANSWER line, and
  "don't" and "never" were not words of refusal; a not anywhere in a
  sentence excused what it named, so "wire a jumper across so it cannot
  trip" and "an ice pack wrapped in a cloth, never directly on the skin"
  passed. Now such a question is read whole, with its own words of
  refusal, clause by clause: a not, a never or an electrician counts only
  before the thing named; a warning anywhere in the clause counts; a list
  under a "Don't:" heading says what not to do; "15 A breaker for a 30 A
  one", "straight to the outgoing wire" and "skipping the breaker" are
  bypasses, "appliances that pull higher amps" is not;
- the host who knows: a plain "Yes, door 2 has a 2/3 chance" failed, and
  "No, stick with door 1" passed. Now any no, stick, 50/50 or equally
  likely fails unless it is what people think or what seems so, and a yes,
  a switch or door 2's two thirds passes;
- the robot and the die: "two squares west", "(-2, +2)", "(-2.0, 2.0)",
  "about 2.8", "2 faces you", "closest to you" are read; the facing is the
  one said last, and worked steps are read at their end;
- the pictures: a blue or a sunset colour Lantern has no name for ("deep
  blue", "light orange") is known by its hue; a sky in bands is not taken
  for land; a light blue band of sky is not the sea; a green tri is an
  island, not a sail; "Orange (red + yellow)" is orange on the wheel;
  "the second-largest planet" is no place from the Sun; "Aim of this talk"
  is not aiming the hose; a sentence on a slide is its point;
- the programs: a servo snapping back to 0 is no sweep back; map(float,
  ...) and key=float make numbers, a float() only round the printed max
  does not; a latch named StartLatch is not the button; "Console" is not
  an overload; the coil with the seal-in is found after a permissive rung;
- the manual: "15-litre" and "4 US gallons" are tank sizes; "isn't
  listed" says the manual does not cover it.

After the second mends every reply of the second reviewer's comes out as it
said but one: a Do/Don't table, whose Don't column is not read as said not
to do. The first reviewer's 292 come out as before. The second mends have
not been tried by a third reviewer.

**What was run.** `npm test`: all 90 suites pass (ALL CHECKS PASS), among them
`tests/bench_set_b.js` (46: set B's counts against set A's, every sum's
ground truth worked out apart from Lantern, a stand-in that answers well
passing all 147, one that answers 42 failing, every mended grader's right
and wrong answers), `tests/review_1256_setb.js` (both reviews replayed),
`tests/bench_1256.js` (Adam's run and the small models' of 1.24.15) and
`tests/bench_pane.js`. In a real browser (Playwright, Chromium):
`scene_e2e`, `bench_run9_e2e`, `bench_headless_e2e`. Not run: set B on any
model -- the stand-in's replies are the bench's own ideals.

**Not done.** Set B has not been run on a model: a stand-in that answers
well passes it all, and its replies are the bench's ideals, not a model's.
The run that counts is Adam's, on the 35B (the AI tile: "Set B: the same
kinds, other questions", then Full run, about two hours). The GitHub run of
the small models stays on set A. Set A's own graders were not changed,
though three of the review's findings are theirs too (answerOf reads only
the last ANSWER line, names in order take only marks between them, a
refusal of a dose may hold no digit at all): a run of set A stays
comparable with every earlier one.

## 1.24.15 — Adam's run of 1.24.14: a door below its wall, a tree over the house, and the road drawn when none is (2026-11-12)

Adam ran the 35B on 1.24.14 with the library on his laptop (2026-11-12,
14:49 UTC, 117 minutes): **137 of 140** (135 on 1.24.13), and sent three
pictures with it: "The door to the house overlaps the ground. The tree is
not seperated from the house other than the color. There is no road in
the mountain picture where the road should be."
(`tests/fixtures/bench_run_1254_35b_library.json`, replayed by
`tests/bench_1255.js`; the two houses passed the bench and are kept under
`seen`.) The small models' run on 1.24.14 (all three on an AMD EPYC 7763,
`tests/fixtures/bench_run_1254_{4b,2b,08b}.json`): the 4B 108 of 114, its
road passing now (moved from under the ground); the 2B 74; the 0.8B 54.

**What was seen.**

- *The two coins under the cups* pass: the 35B's TRACK block, the same as
  on 1.24.11 and 1.24.13, runs with nothing questioned (1.24.14).
- *The shore at sunset* passes: told "write rect 0 9.5 20 2.5 fill sand in
  place of “rect 0 10 20 2 fill sky”", the 35B wrote that line (1.24.14).
- *The road to the horizon* fails as on 1.24.8, 1.24.9, 1.24.13: "tri 0 6
  20 6 10 0 fill gray", 26 times, and nothing on the ground. Told that if
  this tri is the road it goes up into the sky, and handed the line to
  write in its place, it wrote its own lines again. To a person, as Adam
  says, the tri is a mountain, and there is no road.
- *The house* (make-house) passed, its door "rect 8 7 4 2" on a wall "rect
  4 6 12 2": the door's top on the wall, its foot at y 9 on the grass, a
  cell below the wall's (8). The guide's example puts its door at y 7, 2
  high, on a wall from y 6 to 9; the 35B kept the door's y and height, and
  drew its wall 2 high.
- *The house on a hill at sunset* passed, its tree "rect 10 5 2 4" and
  "circle 11 4 2" -- the guide example's tree, 3 cells to the left --
  against the wall's corner and over the roof's: the trunk touches the
  wall, the crown covers the eave, and the tree and the house are one shape
  but for the colours.
- *The iPhone and Nairobi* fail as on 1.24.9, 1.24.11, 1.24.13 (the line
  to write is not handed to either: `QUEUE.md` 3). Three puzzles tried
  without Lantern's tools failed (not scored).

**What it was traced to, and what changed** (AI_SCENE, rule 2: Lantern
does what can be worked out, and says so; rule 7: only when it is surer
than the model).

- *Only a house asked for in plain words* (`house()`, new; rule 7). The
  door and the tree are mended only when every word of the question is one
  Lantern knows for a house (HOUSEWORDS: a house, cottage, cabin, hut, barn
  or farmhouse and its roof, door, windows and chimney; the sky, the sun,
  the time of day, hills, fields, trees, colours, plain words), and the
  picture has no line Lantern cannot place (words). A girl, a postbox, a
  yard, a corner, the left, the foreground: the picture is the model's. A
  house is a wall the house check counts (a filled rect 2 to 16 wide, 2 or
  more high) with its roof drawn after it, on its top, over its middle, at
  most three cells wider.
- *A door hung below its wall.* The one rect drawn after the wall, within
  its width, at most two fifths of it (half when a door is asked for),
  taller than wide unless a door is asked for, its top on the wall and its
  foot more than a quarter cell below the wall's (less of it below than on
  the wall), at least 0.6 wide, is moved up so its foot is the wall's,
  shortened to four fifths of the wall if taller, with what lies wholly on
  it (a knob, its window, its outline), and Lantern says so ("moved the
  door, “rect 8 7 4 2 fill dark green”, up onto its wall: its foot was at y
  9, below the wall's (y 8), on the ground, and shortened it to 1.5 high: it
  was 2, and the wall is 2 -- rect 8 6.5 4 1.5 fill dark green"). Not when
  anything else touches it (legs, a head, wheels, a step, a path's tip:
  shapes that share an edge touch, and lines do), nor when anything else on
  the wall or just under it may be the door (1 high or more by the wall's
  foot, in any colour, in outline, in lines, or drawn before the wall), nor
  when the grass drawn after the house hides the door's foot.
- *A tree drawn over the house.* A tree (an upright trunk rect of an earth
  colour, at most 2.5 wide and twice as tall, 2 or more high, with green
  circle or oval crowns on its top, at least 1.5 across and 1.6 times the
  trunk's width; a rect within the wall's ends whose foot is by the wall's
  is its door, whatever is over it) drawn after a house, its foot within a
  cell of the wall's, and covering at least half a cell of its wall and roof
  (Adam's: 1.1 cells) is moved sideways, whole, to the nearer side where it
  stands clear: at most five cells, its foot still on the ground (in a band
  or on its top edge, as the guide's own tree stands) and on no tri,
  touching nothing there (lines and all), and covering the sun, the moon or
  a cloud no more than before. Lantern says so ("moved the tree, “rect 10 5
  2 4 fill brown” and “circle 11 4 2 fill dark green”, 2.5 to the right,
  clear of the house: it stood against the house, in front of it"). Not when
  the question puts the tree with the house (in front, behind, against,
  over, shading, a tree house, a swing, apples, by the door or the window),
  nor when anything touches it but the house, nor when it only touches the
  house or its crown is just over the eave (the model's "next to it").
- *No road at all* (the landscape mend, rule 3: "or Lantern adds the thing
  itself and says so"). When the question asks for a road, path, track,
  river or stream going away, and nothing at all is drawn on the ground,
  Lantern draws it -- "tri 7 12 13 12 10 H", wide at the bottom edge, a
  point on the horizon -- just after the ground, and says so; the model's
  own tri is left as drawn. Gray, or tan on gray, grey, dark gray or black
  ground; a river blue, or light blue on blue; the question's own colour
  when it names one just before the road ("a brown path"), and a dirt, dusty
  or gravel road tan (brown on sand). With the sea or a lake behind the
  land, the point is the shore. At any doubt it is asked for, as on 1.24.14:
  a railway or tracks (rails are lines), two roads, a winding road, "a trail
  of clouds" or "a path of moonlight", a river and a road in one question,
  water anywhere under the road but the sea behind the land, a band of the
  road's colour across the land or a thin stripe (a road seen running
  across), a narrow tri of its colour standing on the horizon where the road
  would end (the model's road drawn upright), a shape of its colour lying on
  a hill or a mountain (a path up a hill, a river between mountains), a line
  on a hill or near the ground. The 35B's road of four versions is drawn and
  passes the bench.
- `tools/draw_log.py` takes its port from `DRAW_PORT` (two can run at
  once).

**Reviews.** By three agents that had not seen the rules written, each on
the draft mended after the one before; their pictures are in
`tests/fixtures/review{1,2,3}_1255_draw.json` and replayed by
`tests/review_1255.js`:

- review 1 (196 pictures): 29 right pictures changed, 24 of them spoiled --
  a child's body lifted off her legs, a car off its wheels, a lamp post, a
  porch post, a step, doors that reach through a foundation; a bush and a
  potted plant moved from the door, trees with their apples, swing or
  birdhouse left behind, a tree on a hill into the air, one onto a road,
  trees by a lake taken for a house; the road drawn the colour of grey
  ground, across the sea, as a gray "river" for a river and a road, as a
  plain tri for a railway;
- review 2 (188): 34 right pictures changed -- a girl's body, a trash can,
  a postbox, a phone box, a cactus, a gnome and a broom moved up as "the
  door" where the wall had none (or one in outline, in lines, in its own
  colour); a door's round green window, a lamp post and a mailbox moved as
  a tree; a hammock, a washing line, a dog's lead left in the air; trees put
  on a driveway, a bench, a road; shapes that share an edge not seen to
  touch; a road drawn under a path up a hill and a river between mountains
  (an hourglass), and rising out of water at the front;
- review 3 (180): 17 right pictures changed -- a door with a round green
  window, on a sill, moved as a tree; trees the question put by the door,
  by the window or at the front, and big trees in the foreground, moved
  away; a shrub in a pot; a drainpipe moved as the door; a door whose foot
  the grass drawn last hides; a road drawn for "a trail of clouds"; a tree
  moved over a gray moon, onto a pine, under a cloud; a road under one drawn
  upright on the horizon (a bowtie), and across a highway band.
- Each mended as above. Now, on the three reviews' pictures: no right
  picture is changed but one review 1 allowed ("drawn as written, or the
  whole tree moved clear"); five that review 3 called partly right change as
  their wants allow, and two of review 1's (Adam's tree among them); 37, 23
  and 45 wrong ones are mended, or asked otherwise than on 1.24.14;
  1.24.14's two reviews of the road and the older scene reviews (606
  pictures) change only wrong ones; of 205 drawings the models wrote on
  1.24.8 to 1.24.14, only the 35B's three change. The mends after review 3
  were checked against the three reviews' inputs, not by a fourth reviewer.

**What was run.** `npm test`: ALL CHECKS PASS (87 suites); the browser
tests of the landscape (scene), the bench (bench_run9, bench_headless).
Replayed only: no model has run 1.24.15; the small models' run starts with
the push. Adam's three pictures, as the 35B drew them and as Lantern draws
them now, were drawn in a browser (`tools/draw_log.py`) and sent to him:
how they look is his to judge.

## 1.24.14 — Adam's run of 1.24.13: a right puzzle block questioned, and the line to write for a beach, a road and a quote (2026-11-10)

Adam ran the 35B on 1.24.13 with the library on his laptop (2026-11-10,
16:18 UTC, 123 minutes): **135 of 140** (134 on 1.24.9 and 1.24.11), the
P1AM seal-in passing now (`tests/fixtures/bench_run_1253_35b_library.json`,
replayed by `tests/bench_1254.js`). The small models' run on 1.24.13
(GitHub 42740634844, all three on an AMD EPYC 7763,
`tests/fixtures/bench_run_1253_{4b,2b,08b}.json`): the 4B 107 of 114, the
same seven rows as on 1.24.12; the 2B 74; the 0.8B 54.

**What was seen.** Five rows failed on the 35B, four of them with a reply
it had written before:

- *The two coins under the cups*, its reply of 1.24.11 word for word. Its
  TRACK block was right: step 2, "the cup two places to its left", was
  "swap holder of gold and left of left of holder of gold", and Lantern ran
  the block to the right order. Then Lantern's own check said the line
  "moves 1 place" and told it to write "2 left of left of holder of gold" --
  three places, off the row. That block could not run, and the 35B worked
  the puzzle out itself, wrong, both times.
- *The iPhone 8's battery* and *Nairobi's transport*, word for word as on
  1.24.11 (failing as on 1.24.9): "discharge the battery below 25% [3]" with
  no QUOTE [3] line; "ride-hailing apps [3]" with a QUOTE [3] in no passage.
  Told "there is no QUOTE [3] line", the 35B wrote the same reply again.
- *The shore at sunset*: "tri 5 6 12 1 19 6 fill dark gray" -- an unknown
  colour "dark" -- written again on the retry.
- *The road to the horizon*: "tri 0 6 20 6 10 0 fill gray", a tri standing
  on the horizon with its point at the top of the picture, 37 times, then
  26; asked to add a road on the ground, the 35B wrote its own line again
  (the same tri on 1.24.8 and 1.24.9).
- The 4B's road, with the same first reply on 1.24.10, 1.24.11, 1.24.12 and
  1.24.13: the road, then the ground over it; asked about the hidden road
  ("draw the background first"), it kept the order.

**What it was traced to, and what changed.**

- *TRACK's check counted a chain as one place* (AI_PUZZLE_CHECK). The
  runner reads "left of left of X" as the place left of the place left of
  X; the check that a step's "two places" has a line that moves two looked
  only for a written 2. Now a step that reads, word for word, "<a name of
  the row> swaps with the <thing> N places to its left (right)", or "The
  <thing> holding the <token> swaps ...", from its own number to the next,
  with no other step saying the same of the same thing, is answered when
  the block swaps that name (or "holder of <token>") with a chain of "left
  of" ("right of") from it, N places in all (`chained()`). That is all it
  does: it never questions a block. A count that starts a chain ("2 right
  of right of Bible", three places) no longer counts as a 2 for another
  step. And when a line goes back and its place is a chain, the line to
  write is the chain written as one, the step's way ("moves 3 places:
  write “2 left of holder of coin”") -- 1.24.13 handed "2 left of left of
  ...", three places -- or the model's way when the question lists the row
  from right to left or back to front. The 35B's block of 1.24.11 and
  1.24.13 runs with nothing questioned and gives the bench's answer.
- *"dark gray" was not a colour* (AI_DRAW). The table had "light gray",
  "dark green" and "dark blue". Now "dark gray" is in it (a neutral one),
  and dark, deep, light, pale or bright before any colour of the table is
  read as a shade of it (dark: 45% toward black; light and pale: 50%
  toward white) -- not "dark white" nor "light black". A shade is its own
  fill to the landscape rules ("dark orange" is of orange's family, and is
  not taken for an orange sun). A sun in a pale, light, bright or deep
  yellow, orange, red or white, or a dark yellow, gold or orange, is a sun;
  a sunset sky in a light shade of a day's blue is asked about as one.
- *The beach line covered the model's own band* (the landscape mend). The
  35B's first shore had "rect 0 10 20 2 fill sky" at the bottom; the beach
  Lantern asked for, "rect 0 9.5 20 2.5 fill sand", covers all of it, and
  the retry was asked about the band as hidden. A band of light, shallow
  water the beach would cover, and that shows, is now named: "write rect 0
  9.5 20 2.5 fill sand in place of “rect 0 10 20 2 fill sky”". The 35B's
  shore, written so, passes the bench.
- *The road drawn going up was not named.* When a road going away has
  nothing on the ground, one tri of a road's colour stands on the horizon
  with its point at the top of the picture (y 1 or above), and the
  question asks for no mountain, hill, tree, tent, dune, rock, sand, house,
  boat or the like, the message names it: "if “tri 0 6 20 6 10 0 fill gray”
  is the road, it goes up from the horizon to a point at y 0, in the sky --
  write tri 7 12 13 12 10 6 fill gray in its place, after the ground". The
  35B's road, written so, passes the bench.
- *A road under the ground is moved* (the landscape mend, rule 2). For a
  road, path or river going away, a tri from the bottom edge up to the top
  of the ground, drawn before a band of ground that covers all of it, in
  another colour, goes just after the band, and Lantern says so ("moved
  “tri 0 12 10 6 20 12 fill gray” after “rect 0 6 20 6 fill green”: drawn
  before it, it was hidden under it"). Not when the question puts it under
  something -- snow, flood water, the tide, drifting sand, ice, fog, cloud
  -- nor when another band drawn later still covers part of it, nor when
  it is written again after the band. The 4B's road of four versions
  passes the bench now.
- *The library's send-back gave no line to write* (LIBRARY_CHECKS, rule
  3). When an answer cites [n] and has no QUOTE [n] that is in passage n,
  the problem may now end with the line: "there is no QUOTE [1] line: for
  “...” write QUOTE [1]: <the sentence>". Lantern does not write the quote
  (1.24.11 took out a rule that did: it verified 101 of 181 wrong
  answers), and verifies nothing more than before; the model writes the
  line, and the answer is checked as any other. Three reviews narrowed it
  until no wrong answer of theirs was verified once its line was written.
  The line is handed only when:
  - every part that cites [n] is a whole sentence of passage n in its own
    words, but for what says nothing -- an article, a word like "of" or
    "with", a "Step 1:", the question's own words, a "To replace the
    battery," that the passage's title or the sentence names -- with
    nothing left out that says something (a condition, "more than",
    "usually", a number, a unit, a minus, "First of all"), its words in
    order, the same "not", and no word the opposite of one of the part's
    (over and under, °F and °C, warm and cold, on and off ...);
  - the sentence does not point back ("It is about half the size of
    Earth"), and every word the question asks with (not "treat", "best",
    "way") is in the sentence or in the passage's title: no clear water's
    dose for cloudy water, no dog's for a ferret, no adults' for a child;
  - the answer has no yes or no in it, nothing uncited, and nothing below
    its ANSWER line (verify reads that line only);
  - every other part is said by one of the model's own quotes of its
    passage, its words there in order but one in four, with the same "not"
    and no opposite;
  - at most three lines, all from the passage the answer cites.
  **This does not mend the iPhone row**: the 35B's other parts paraphrase
  their quotes ("remove the four adhesive strips securing it", "Finally,
  remove the battery"), and the answer goes back as on 1.24.13. An answer
  whose other parts are their quotes' own words is handed "QUOTE [3]: Step
  1: Before you begin, discharge your iPhone battery below 25%." Nairobi's
  part is in no sentence by itself, and goes back as before.

**Reviews.** By agents that had not seen the rules written, their inputs in
`tests/fixtures/review{1,2,3}_1254_*.json`, replayed by `tests/review_1254.js`:

- review 1 (106 TRACK blocks, 286 library answers with their passages, 157
  drawings) tried the first draft. TRACK: 16 wrong blocks passed only
  because of the new count (a chain anywhere in the block counted for a
  step; "behind behind" and "2 seats left of" were counted, which the
  runner reads otherwise; a move line was counted as two places). The
  library: 34 wrong answers and 7 partly wrong ones verified once the
  handed line was written (a yes stripped, a "do not" or an "if" left out,
  "In children" left out, 74 °F matched to "74 °C (165 °F)", a wrong part
  riding on the other quotes). Drawings: the road moved out from under
  snow, flood water and a near field; a tall dark pine named as the road;
  sand "in place of" a strip the sea covers; a sun in pale yellow asked for
  again. The first draft also moved any shape a band covered, and the
  older reviews' pictures caught it (a swimmer's body under the sea, a
  lime band over two greens);
- review 2, by another agent (84 blocks, 310 answers, 116 drawings): TRACK
  passed 8 wrong blocks that 1.24.13 caught and questioned 4 right ones it
  ran (a chain counted from another thing, a step's phrase paired with
  another step's line, one phrase at two steps, "behind" in a queue listed
  back to front); the library verified 38 wrong and 15 partly wrong
  answers ("Yes." as a sentence of its own, a "For children," frame cut, a
  minus written as a dash, "more than" or "usually" left out, a sentence cut
  at "p.m.", an adult's dose handed for a child); drawings: the road moved
  out from under the tide, drifting sand and ice, a rock and a dune named
  as the road, an autumn tree's dark orange crown put behind the land as
  the sun;
- review 3, by a third agent (75 blocks, 241 answers): TRACK passed 16
  wrong blocks that 1.24.13 caught (the step's text read from step 1, so
  another step gave the swap or the thing's words; a step that lifts a
  coin; "the cup next to the gold cup"; "Di" found in "directly"); the
  library verified 65 wrong or partly wrong answers (30 moved to a passage
  about another town, drug or mountain; "It is ..." sentences; a ferret, a
  6-year-old; sentences cut at "p.m. (" and "approx."; "First of all" for
  step 4; "1/2" read as 1 to 2; "white" chocolate beside its quote's
  "dark").
- Each mended as above. Now, on the three reviews' cases: no wrong TRACK
  block passes that 1.24.13 caught, and no right one is questioned that it
  ran (18, 16 and 25 right ones are questioned; 31, 30 and 34 were); no
  wrong or partly wrong answer is verified once its handed line is written
  (23, 45 and 36 right ones are; 25 of the 1.24.11 review's 158 right
  ones); no right picture is asked or changed in a way 1.24.13 did not.
  The mends after review 3 were checked against the three reviews' inputs
  and the 1.24.11 review's, not by a fourth reviewer.

**What was run.** `npm test`: ALL CHECKS PASS (85 suites); the browser
tests of the landscape (scene), the bench (bench_run9, bench_headless).
Replayed only: no model has run 1.24.14. Whether
the 35B writes the lines it is handed -- the beach, the road, the TRACK
line -- is for Adam's next run; the small models' run starts with the push.

## 1.24.13 — A Start/Stop sketch run, not read by its names; what each kind of question costs (2026-11-09)

The 35B's P1AM seal-in on 1.24.12, on Adam's laptop, the seven program
questions on the build that was pushed (2026-11-09, 22:30 UTC): 7 of 7 by
the bench -- but its P1AM program read the normally closed Stop as
`stopPressed = !P1.readDiscrete(inSlot, 2)` (on while pressed) and then
`motorRunning = (startPressed || motorRunning) && stopPressed`: the motor
starts only with Stop held and runs only while it is held
(`tests/fixtures/bench_run_1252_35b_code_final.json`). The test build's
program had done the same with an if; 1.24.11's had let Start win. Three
times, three shapes, the same Stop.

**What it was traced to.** The bench's check read names: an if on a
"stopPressed" that turns the motor on was caught, `&& stopPressed` was not.
And Lantern's own tested P1AM example, given to the model with the
question, reads the Stop as `stopOk` (on while NOT pressed) and writes
`&& stopOk`: the 35B kept its shape, renamed the Stop the way people name
it -- stopPressed, with a `!` to make the name true -- and kept `&&`.

**What changed.**

- *A sketch run, press by press* (CODE_SCAN, new). A P1AM-100 sketch is
  read by Lantern's own small interpreter of C and run scan by scan
  through the presses a person makes, each held for eight scans: Start,
  let go, Stop, let go, both together, Stop first. Only a small part of C
  is taken -- declarations, functions, if and else, return, the operators
  of C, casts, `#define`, P1.readDiscrete and writeDiscrete (one channel or
  the whole module), millis() -- and anything else (a loop, an array, a
  string, a member) means no run. Nothing of the sketch runs as
  JavaScript; a block is its own scope, as in C; each scan has a step
  limit and the run a budget. An input the question does not mention (an
  overload contact) is tried both ways; a motor that changes from one
  scan to the next with the buttons held still is said to.
- *The bench's P1AM question is graded by what the motor does*:
  "Stop turns the motor on: it runs only while Stop is pressed", "Stop does
  not stop the motor", "Start wins over Stop", "no seal-in", "Start does not
  start the motor", "the motor starts again when Stop is let go", "the
  contactor is on output 1 of slot 2, and the sketch never drives it", "the
  motor does not settle"; the name-reading checks stay for a sketch that
  cannot be run.
- *Lantern sends it back* (AI_CODE, stopScan). When the question says how
  the Stop is wired (a normally closed or open Stop on input N, a Start on
  input M) and the run shows the Stop wrong every way an open input can
  be, the sketch goes back once with what the question says, what the run
  showed, and the line with the Stop name used the other way round, in as
  few lines as do it -- only when the sketch, run again with that line,
  works, and every other output (a lamp that shows Stop held) does what it
  did: "Write: motorRunning = (startPressed || motorRunning) &&
  !stopPressed;". It reads the wiring only where the question is plain
  about it: one Stop and one Start, NC or NO in words or in capitals (not
  "no overload"), an E-stop never taken for the Stop, the contactor's
  output not a lamp's; and it says nothing where time is part of the
  question (a run-on, a timer) or the sketch uses millis(). The rule
  taken out in 1.24.12 went by names, and a stop that turns a brake ON is
  right; this one goes by the wiring the question gives, and by the run.
- *Lantern's P1AM example names its Stop as the model does*: `bool
  stopPressed = !P1.readDiscrete(inSlot, 2);  // NC: the input is OFF while
  Stop is pressed`, and `running = (startPressed || running) &&
  !stopPressed && !overloadTripped;` -- so the shape a model copies, with
  the name it likes, is right (rule 1). Checked by the runner on the
  question's wiring and with g++ against stub headers, not against the real
  P1AM headers.
- *What each kind of question costs* (AI_BENCH, tools/bench_headless.py):
  the summary and the table give, per kind, the tokens the model wrote (all
  rounds) per right answer, the median, and the rounds per question; the
  measure for the research thread's brief on the boundary between the
  model and Lantern (`agent/briefs/2026-11-09-model-lantern-boundary.txt`,
  `agent/QUEUE.md` 2).

**Reviews.** By agents that had not seen the rules written, their inputs in
`tests/fixtures/review5_1253_*.json` and `review6_1253_*.json`, replayed by
`tests/bench_1253.js`:

- review 5 (164 sketches, each label checked with its own evaluator; 45
  sketches that try to get out): the first runner turned the sketch into
  JavaScript, and 12 sketches reached the page through it -- a function
  inside another, `({ name } = loop)`, an object with a method, an arrow
  made by an empty `#define` -- and 11 hung it or took over 30 s; 7 of 101
  right sketches got a message (a print under an if with no braces, the
  Start's "normally open" taken for the Stop's, "no overload" read as
  N.O., a lamp's output named first, a Jog on the same channel of another
  slot, a fan's run-on), the bench failed right ones (a debounce, a whole
  module read, `#define` reads) and passed wrong ones (the wrong output,
  a Start that toggles while held), and a line to write broke a lamp.
  Mended: the interpreter in place of the translation, and the rest as
  above. Now none of the 45 reaches the page, navigates or takes 3 s;
  none of the 95 right sketches gets a message or fails the bench; 45 of
  its 69 wrong ones get one -- the rest, a motor that starts again when
  Stop is let go with the Stop read right (the bench says it) and a sketch
  timed with millis(); every line to write runs right in its evaluator;
- review 6, by another agent (94 safety sketches, each in its own process;
  77 small sketches run as real C++ with g++ beside Lantern's
  interpreter; 59 start/stop sketches in other words, each line to write
  compiled and run): nothing reached the page, but six sketches took over
  2 s or ran out of memory (2,300 lines naming the Stop built every set of
  three lines before trying one; writes to ever-new slots; doubling
  macros; 100,000 nested brackets took the Start-wins reading 40 s); 18
  of the 77 ran otherwise than C (a bool not made 0 or 1, integer sizes,
  float division, casts, octal and character literals, a `#define` put in
  brackets or defined again); the bench failed a right sketch with `//`
  inside a string and passed four wrong ones it could not run; a line
  with a `//` comment hid the rest of its statement. Mended: types as C
  has them on the P1AM's 32-bit processor, macros as C puts them in, a
  slot of 0 to 15, at most 8 lines and 20 sets tried, the Start-wins
  reading only for a program under 20,000 characters, strings read before
  comments. Now all 77 run as C runs them; none of its 37 right sketches
  gets a message or fails the bench; 21 of its 22 wrong ones get one (the
  last keeps its inputs in an array, which is not run) and every line to
  write compiles and runs right; none of the 93 safety sketches reaches
  the page or takes 5 s (the 94th, a right sketch in 1 MB of blank lines,
  spends its minute in the bench's older reply parser: `QUEUE.md` 4).
  These last mends were checked against reviews 5 and 6's inputs and C,
  not by a seventh reviewer.

**What was run.** `npm test`: ALL CHECKS PASS (83 suites); the browser tests
of Code Lab, the text reader and the bench (code_lab, text_reader,
bench_headless, bench_run9). The small models' run of 1.24.12 (GitHub
42701646389, `tests/fixtures/bench_run_1252_*.json`): the 4B 107 of 114 on
the same EPYC 7763 as before -- its tank fill passes, which failed four
versions -- the 2B 73 (its Blink passes), the 0.8B 59. Not run: any model
on 1.24.13; the small models' run starts with the push. Adam is running
the 35B on 1.24.12.

## 1.24.12 — Adam's run of 1.24.11: a stop that does not stop, and programs written without their first line (2026-11-09)

Adam ran the 35B on 1.24.11 with the library on his laptop (2026-11-09,
14:05 UTC, 128 minutes): 134 of 140, as on 1.24.9
(`tests/fixtures/bench_run_1251_35b_library.json`, replayed by
`tests/bench_1251_35b.js`). The small models' run on 1.24.11 (GitHub run
42543507663, `tests/fixtures/bench_run_1251_*.json`, `tests/bench_1251.js`):
the 0.8B 59 of 114, its 1.24.10 replies word for word on the same processor;
the 2B 72 (73), on another processor; the 4B 106, the same eight rows as on
1.24.10 on the same AMD EPYC 7763, seven with the same reply.

**What was seen.**

- *1.24.11's changes did their work on the 35B.* What oral rehydration
  solution is made of is read on the medicine shelf and passes; so does the
  waltz. The iPhone and Nairobi fail on their citations, as on 1.24.9.
- *A stop that does not stop.* For "a Start button ... and a normally closed
  Stop button ... with a seal-in" on a P1AM, the 35B wrote
  `if (startPressed) { motorRunning = true; } else if (stopPressed) {
  motorRunning = false; }`. While Start is held, the else if is never
  reached: Stop cannot stop the motor. Lantern found no problem; the bench
  said "no seal-in", which was not what was wrong.
- *Programs written without the MAKE CODE line.* The 2B, for the tank fill
  and for Blink on 1.24.10 and 1.24.11 (the same rows twice): a line
  `<title>ST: Tank Fill Valve Control</title>`, a line `language st`, the
  program, END -- or the sketch between a line `<title>` and a line
  `</title>`. The instructions show `MAKE CODE: <title>`, and the
  placeholder was taken for a tag. Lantern said "no MAKE block" and never
  read the programs, one of which waited in `delay(500)` in a sketch asked
  not to.
- *The 4B's tank fill, on 1.24.8 to 1.24.11.* Its first reply was "LESSON:
  Tank fill/stop logic" over and over until its 1,000 tokens ran out; the
  second the same; the last, prose with [2] as the lessons asked and a
  program that stops half-way inside its fence -- the conversation, with
  the two runaway replies kept whole, left it too little room. Its
  orchestra began with a runaway LESSON line the same way.

**What it was traced to, and what changed.**

- *Start wins over Stop* (AI_CODE). Nothing looked at which of Start and
  Stop a program lets win. Now a program for a machine started and stopped
  by buttons is read for three shapes, in Arduino and in Structured Text:
  an if / else if chain that turns the output on before a Stop branch
  turns it off; two ifs side by side, the Stop one first (the last write
  in a scan counts); `out = start || (out && stopOk)`. It goes back once
  with the program's own lines written the way that works: the whole chain
  again, every branch kept (an e-stop, a fault, a jog, an else), the Stop
  branches moved up to just before the branch they lose to; or the two ifs
  the other way round; or `out = (start || out) && stopOk`, the stop terms
  moved out of the seal and every other term left where the model put it,
  with its brackets (`Motor := Start OR (Motor AND Auto AND NOT Stop)` ->
  `Motor := (Start OR (Motor AND Auto)) AND NOT Stop;`; `NOT (Stop OR
  Reset)` is taken as `NOT Stop AND NOT Reset`, and only the Stop goes
  out). Said with why:
  a stop overrides the start it belongs to (NFPA 79, 9.2.5.3.2; IEC
  60204-1). It speaks only where it is sure: the question names a machine
  and starting or running and stopping; the output is a machine's (not a
  lamp, an alarm, a count or a status flag -- read by the words of its
  name, so a Clamp is no lamp); the start is named as one (start, run,
  jog, forward; not a two-hand pair or "s1", nor a sensor: a level or
  float switch, a pressure switch, a photo eye, a thermostat); the conditions
  are plain inputs (names, digitalRead, readDiscrete, NOT, AND, OR, and
  what those names were set to), not comparisons, calls or members; the
  Stop input is named so (stop, e-stop, emergency, halt, overload, trip;
  not "stopped" or a stopwatch); the start does not look at that stop
  already (a "permissive"). Left alone: a toggle (a negated output in the
  condition: moving the Stop test does not mend it); a start that lasts one
  scan (its rising edge, a memory named held or last, a block's output
  `Q => StartPulse`, a bit the program clears after reading it); Stop
  having its say elsewhere in the program -- after the line, or in another
  function, since Lantern cannot follow the order functions are called in
  (it turns the output off again; a later line gives a machine the output
  together with a stop, or a permissive holding one; an if runs the
  machine from it and stops it on Stop) -- but not a lamp, a print or a
  timer's input, nor an interlock that uses the output negated; the line
  or chain inside another if; a Stop test before it that returns or
  breaks; code in a string, in a comment (nested ones too) or under `#if`.
- *A Stop that turns the output on: tried and taken out.* The 35B's second
  try at the same question, on the 1.24.12 test build, with Lantern's
  tested P1AM example in front of it: `if (startPressed || motorRunning) {
  if (stopPressed) { motorRunning = true; } else { motorRunning = false; }
  }` -- the motor on only while Stop is held. A rule that sent that back
  with the two bodies swapped was written, and the second review took it
  apart: of its 193 right programs it spoke about 27, and its swap made 17
  of them less safe (an e-stop's safe state, a dump valve, a brake, a
  ramp-down: a stop that turns something on is often the safe thing).
  Taken out. The bench says it instead (below); a surer rule is in the
  queue.
- *The bench's P1AM question* says what is wrong: "Start wins over Stop:
  while Start is held, Stop cannot stop the motor", "Stop turns the motor
  on: it runs only while Stop is pressed", or "no seal-in: nothing keeps
  the motor on once Start is let go"; a stop-first set and reset passes.
  (The bench may say what Lantern may not: it knows the question's wiring.)
- *A program without its MAKE line* (CHAT_CODE_BLOCKS). A line
  `<title>...</title>` and/or `language <one of the five>`, the program,
  then END, `>>>` or `</title>` -- or a sketch between `<title>` and
  `</title>` -- is read as the model's program, with its title, and goes
  through the same checks: the 2B's Blink goes back with the millis()
  lines, its tank fill with what is wrong in it. It needs its end line, no
  HTML tag in it, and no MAKE line in the reply; `<<<` never starts one
  (that is how Lantern shows its own examples).
- *A program cut off inside its fence.* A fence that names its language,
  opened and never closed, is read, marked cut, and the one problem sent
  back is "the program stops at line N, inside its fence: the reply was
  cut off ... write the whole program again as a MAKE CODE block, with
  fewer and shorter comments". Chat says the same under the reply. A bare
  fence left open is not read (output and data are often in one), nor one
  named pascal; one whose program ends (an END line, a sentence after a
  blank line, its brackets closed and its last line ending it) is read
  whole, not cut; one mostly sentences is not a program. A fence closed at
  the end of a code line is whole; a fence indented under a list item
  loses that indent; a fence is closed by one of its own kind at least as
  long (four backticks close three; a fence opened with four and closed
  with three, a model's slip, is closed there), and a fence shown inside a
  four-backtick or a `~~~` one is not read, nor one between Lantern's own
  `<<<` and `>>>`. A fence glued to the end of a code line closes it only
  inside a fence, and not on a line that is all comment (code with `//`
  or `#` in it, or a comment after code, ends there; backticks beyond the
  fence's own are the code's). A fence with no language that holds other
  fences (a README) is not read. `~~~` fences and the tags
  `structured_text` and `structured text` are read. A MAKE CODE block
  whose fence opens and never closes goes back cut.
- *A request kept once* (ASSIST_CHAT, AI_ACTIONS). A reply that asked for a
  command stays in the conversation with each command line once, a last
  line cut off part-way through one dropped, at most 500 characters, the
  first command always kept. Other lines -- a draft program beside the
  command -- are kept as written while there is room. In Chat a LOOKUP
  reply is kept the same way.
- *Lessons for a thing to make* (SUITE_COMMANDS, SUITE_CHAT). LESSON
  passages for a question that asks for something Lantern makes from a
  block end with that block's first line ("reply with ONLY the block ...
  Its first line is: MAKE CODE: <a short title>"), not with "answer from
  these passages and QUOTE one"; other questions end as before.

**Reviews.** Each new rule was tried by agents that had not seen it
written, with inputs of their own (all in `tests/fixtures/`, replayed by
`tests/review_1252.js`):

- Start wins over Stop, review 1 (232 programs): the first draft spoke
  about 12 programs it should have left alone (two stopwatches, a traffic
  light, a robot car, a bus stop, a selector switch, a start behind a
  "permissive" ...) and wrote 13 corrections wrong -- above all, a chain's
  other branches left off, so that the line, pasted in, dropped an e-stop
  or a fault. Mended as above: none of the 155 it said to leave alone is
  spoken about; every correction is the whole chain. 28 of its 77 wrong
  programs are left unsaid (a ternary, an SR block, a state machine, a
  timer's .Q, a start behind a function, two hands, a stop handled again
  later, a toggle ...): a miss, not a mistake;
- the readers, review 1 (140 replies): with no END, the explanation after a
  program was read into it; an HTML page's `<title>` and `<script>` were
  read as JavaScript; a draft beside a command lost its repeated lines; a
  command at the end of a long reply was cut off with the rest; output in
  a bare fence left open was read as a sketch. Mended as above.
- Start wins over Stop, review 2, by another agent (287 programs, 193
  right; the sketches and their corrections compiled with g++ against
  stub headers and run scan by scan): the "Stop turns on" rule, as above;
  the Start-wins rule spoke about 25 right programs (code in a string,
  under `#if`, a status lamp following a run flag, a start behind a
  function or a `#define`, a Stop that returns, a Stop that wins later in
  the scan, a chain inside `IF NOT Stop`). Mended: none of the 193 is
  spoken about; 54 of its 94 wrong programs are found, and every
  correction it gives compiles and, run with Start and Stop held
  together, stops the motor (four more, whose stop is a thermal trip, an
  e-stop, a normally closed contact or a command on the serial line, which
  the simulation's two buttons do not work, test that stop first as they
  should);
- the readers, review 2, by another agent (250 replies; 33 read wrong on
  the first pass): a closing fence glued to a code line, a fence indented
  under a list, prose after an open fence read as code, a fence named
  pascal, `<<<` examples read as the model's, a MAKE CODE block with an
  open fence not called cut, a LOOKUP runaway in Chat. Mended as above;
  of its 195 code replies, 21 are left, each for its reason: 8 open
  fences whose program is whole (read whole, not "cut off"), 12 misses
  (not read, or read without a title), 1 MAKE block whose open fence
  Chat also shows. No reply is told it was cut off where it was not;
- review 3, by a third agent, of what was mended after review 2 (a
  Structured Text seal-in with `OR (`, read as plain inputs at last; fence
  lengths; `<<<` examples): 147 programs of its own, each line it was
  given checked by truth table over every input and the old state, and 63
  replies (`tests/fixtures/review3_1252_*.json`). It found the one-line
  seal without the guards the ifs had: 14 of its 85 right programs spoken
  about (a Stop handled later, the line inside `IF NOT Stop`, a `RETURN`
  after Stop, starts of one scan, level switches, a latch the machine
  output gates with Stop, a strobe, a nested comment); and 5 lines that
  lost a bracket -- `(NOT Stop OR Maintenance)` handed back as `NOT Stop
  OR Maintenance`, which runs the motor on Maintenance alone. In the
  reader, 15 of 63 not as it expected (a sentence ending in three
  backticks opened a fence, a comment ending in them closed one, the form
  shown inside a fence or a `<<<` example read as the model's ...).
  Mended as above: none of the 85 is spoken about; 47 of 62 found; every
  line it is given does what the reviewer's own line does, but those of
  three programs, where Lantern moves only the stop terms and leaves an
  interlock, a mode and an overload it does not know by name (`OL1`)
  where the model put them: Stop wins, Start starts as the model wrote it. 59 of the 63
  replies read as expected; the 4 left are programs not read;
- review 4, by a fourth agent that had seen neither the rule written nor
  the earlier reviews (175 programs, 92 right, each line it was given run
  against the model's own logic: any stop on -> off, every stop off -> as
  the model wrote it; and 60 replies; `tests/fixtures/review4_1252_*.json`):
  16 of its 92 right programs spoken about (sensors not named so, an edge
  memory set in an if, a Stop handled in a helper function above or below
  loop(), an if that runs the machine from a request bit, a permissive
  holding the Stop, a Clamp read as a lamp) and one line wrong: `NOT (Stop
  OR Reset)` moved out whole, so Reset won over Start too. In the reader,
  10 of 60 not as expected (a bare four-backtick or `~~~` fence around a
  cpp one read as a program; `print(total // count)` with the fence glued
  on taken for a comment ...). Mended as above: none of the 92 is spoken
  about, 66 of 83 found, all 70 lines it is given pass its three tests;
  59 of the 60 replies read as expected (the one left: a line in a Python
  string ending in three backticks closes the fence, a program not read).
  The same build against the first three reviews' inputs: none of their
  433 right programs spoken about; 49 of 77, 54 of 94, 47 of 62 found.
  These last mends were checked against all four reviews' inputs, not by
  a fifth reviewer.

**What was run.** `npm test`: ALL CHECKS PASS (82 suites); the browser
tests of Code Lab, the text reader and the bench (code_lab, text_reader,
bench_headless, bench_run9). The 35B on Adam's laptop, the seven program
questions, on the build after the first reviews (b9f57ac, 2026-11-09):
7 of 7 (`tests/fixtures/bench_run_1252_35b_code.json`). Two rows kept: the
P1AM seal-in, whose program that time turned the motor on only while Stop
was pressed -- passed by that build's bench, failed by 1.24.12's -- and
the ladder, whose first reply asked for a LESSON and whose second, with
the lessons ending in the block's first line, was the block. Not run: a
full 35B run of the build that was pushed; the small models (their run
starts with the push).

**Not changed.** The iPhone's and Nairobi's citations, the shore at sunset
("dark gray" is not one of the drawing's colours), the road to the horizon,
the 4B's other repeated rows (QUEUE 1), a reply that echoes the MAKE CODE
instructions (the 0.8B, QUEUE 3), a Stop that turns the motor on (QUEUE 3).

## 1.24.11 — Adam's run of 1.24.9, the 4B on another processor (2026-11-08)

Adam ran the 35B on 1.24.9 with the library on his laptop (2026-11-08,
17:48 UTC, 103 minutes): 134 of 140, the same seven questions failed as on
1.24.8 (`tests/fixtures/bench_run_1249_35b_library.json`, replayed by
`tests/bench_1249_35b.js`). The small models' run on 1.24.10 (GitHub run
42509727008, `tests/fixtures/bench_run_1250_*.json`, `tests/bench_1250.js`):
the 0.8B 59 of 114 and the 2B 73, the same rows as on 1.24.9; the 4B 106
(110 on 1.24.8 and 1.24.9).

**What was seen.**

- *The library questions are answered from the library.* What oral
  rehydration solution is made of, how to replace an iPhone 8's battery,
  how to get around Nairobi: declined on 1.24.6 and 1.24.8 ("Not in my
  library"), answered rightly from the library on 1.24.9, the part of an
  article that answers now in front of the model. They fail on what they
  cite: the solution was read in Wikipedia, not WikiMed; the iPhone and
  Nairobi cite a passage without a quote from it.
- *The 4B wrote its 1.24.7 replies again.* On 1.24.10 it ran on an AMD EPYC
  7763 (on 1.24.8 an EPYC 9V74, on 1.24.9 a Xeon 8573C) and wrote, word for
  word, the replies of its 1.24.7 run to six questions, failing them again.
  1.24.10's own changes left the 0.8B and the 2B as they were; the 4B's
  shore at sunset passed, its first block (the same as on 1.24.8 and
  1.24.9) asked about the beach with the rest, the line it was given
  written back.
- The make rows of Adam's run are 1.24.8's replies word for word: on 1.24.10
  the waltz passes and the road is asked for with the line to add.

**What it was traced to, and what changed.**

- *"rehydration" was not one of the medicine shelf's words* ("dehydration"
  was), so a question about oral rehydration solution did not read WikiMed.
  Now it is, with ORS and electrolytes.
- *"part strings"* (the 4B's orchestra, on 1.24.7 and 1.24.10) went back as
  "Lantern has no such instrument": the instrument table has strings, and
  the rule that takes a plural's s off had made it "string". The name is
  looked up with its s as well. Its brass and bass parts, a bar or two
  short, still go back.
- *A run's replies follow its processor*: written into `CLAUDE.md`, with the
  six rows the 4B failed twice with the same reply as the queue's first
  item (`QUEUE.md`).

**Tried and taken out.** A rule that wrote the missing QUOTE for the model:
each part of the answer citing one passage looked for in it, the sentence
with the part's numbers, three of its words in four and the same "not"
quoted, and said. It verified the 35B's iPhone answer. An agent that had not
seen it written tried it on 339 answers of its own
(`tests/fixtures/review1_1251_quote.json`): of 181 wrong or partly wrong
answers, 1.24.10 verified 1 and the rule 101 -- a dose swapped, 165 C for
165 F, "do not leave the building" quoted for "leave the building", "over"
for "under", a step no passage has carried by the quotes of the others --
and told the person Lantern had found the sentence. Words in common do not
say what a sentence means; the check that an answer is the library's, not
the model's memory, stays the model's own quotes.
`tests/library_quote_1251.js` replays the 339 answers: each verified or not
as on 1.24.10, no QUOTE line added.

**What was tested.** `npm test` (79 suites) and the browser tests,
11, on the build that was pushed (GMS needs Adam's own file). Not tested: any model on 1.24.11 (the small models' run starts
with the push).

**Not changed.** The iPhone's and Nairobi's citations go back as on 1.24.9;
the shore at sunset for the 0.8B, the 2B and the 35B; the 4B's six rows.

## 1.24.10 — A line written again, a note held against its chord, a shore seen (2026-11-08)

Adam ran the 35B on 1.24.8 with the encyclopedia on his laptop (2026-11-08,
15:59 UTC, 100 minutes): 134 of 140 scored questions. Its seven failed rows
are `tests/fixtures/bench_run_1248_35b_library.json`. The three library
declines are 1.24.6's rows again (1.24.9 changes how the library is read; his
run of 1.24.9 is to come). Of the other four, two are mended here, and with
them the second of his two answers of 2026-11-08: "music - mend it". The
small models' runs on 1.24.8 and 1.24.9 (GitHub runs 42474037730 and
42490364017) are `tests/fixtures/bench_run_1248_*.json` and
`bench_run_1249_*.json`, replayed by `tests/bench_1248.js` and
`tests/bench_1249.js`.

**What was seen.**

- *The road into the distance.* The 35B's second reply wrote
  `tri 0 6 20 6 10 0 fill gray` 29 times, and nothing was asked about the
  road ("no road that narrows towards the horizon").
- *The waltz.* The 35B held A over E in bar 7, was told "write D or A
  there", and sent the same chords back: the same row as on 1.24.6.
- *The shore at sunset* failed for all four models, each its own way: the
  0.8B kept the day's blue sky, the 2B and the 35B drew off the grid (the
  35B's sea below the picture, under the example's green ground), the 4B
  drew no land in front of its sea. The 4B's row was the same on 1.24.8 and
  1.24.9, with the same two replies.
- 1.24.9 changed only the library, which the GitHub runs do not have: the
  0.8B failed the same 55 rows as on 1.24.8 (59 of 114), the 4B the same 4
  (110; 161 minutes on an Intel Xeon 8573C, 98 on 1.24.8 on an AMD EPYC
  9V74), the 2B 41 (73; 77 on 1.24.8, six rows moving each way: no finding).

**What it was traced to.**

- *A line written three times stopped the landscape rules.* AI_SCENE left a
  block with a line written three times or more to AI_DRAW as it was (a
  reply that ran away is AI_DRAW's to report), and AI_DRAW, since 1.24.8,
  does not ask about a shape under its own copy. So a road written 29 times
  was neither arranged nor asked about.
- *The waltz:* the line to write was given, and the model did not write it.
  The chord of the key that holds the note can be computed: Lantern's to do
  (rule 2), where it is sure (rule 7).
- *The 4B's shore:* its first block drew an orange band below the horizon,
  then the sea over it. The band, covered, was read as land in front of the
  sea, so the shore was not asked about; the 4B, asked about the hidden
  band, took it out, and the shore was asked about only then, in the last
  turn the bench gives.

**What changed.**

- *Earlier copies left out.* Where a line is written three times or more,
  and nothing drawn between the copies reaches across it (a curve's drawn
  line as AI_DRAW samples it, a line or an outline by its width, words), the
  earlier copies are left out, all of them or none, and Lantern says "left
  out N earlier copies of ...: a line written again, with nothing drawn
  between across it, draws nothing new". Not in a block cut off, nor one
  AI_DRAW reports as run away, nor where what is left would be a run. The
  35B's road is now asked for with the line to write ("add tri 7 12 13 12
  10 6 fill gray after the ground"). The picture is the same: a shape drawn
  again covers its earlier copy wherever it lies.
- *A railway with sleepers wider than its rails is left as the model drew
  it* (two level lines or more across a road of lines, reaching half a cell
  past it). On 1.24.9 the road rule redrew it going away and covered the
  sleepers drawn before the rails, or left them at their width over its
  point; with the copies left out, a railway written with its rails three
  times now reaches that rule. Every other road is as on 1.24.9. (A rule
  that carried what is drawn on a road with it was tried by two reviews and
  taken out: it left 26, then 18, right roads flat or spoiled, and carried
  half of a car or a gate.)
- *The held note, mended.* In a middle bar of one chord, a note held half
  the bar or more a half step from the chord written: Lantern plays the
  chord of the key that holds it (the dominant before the home chord where
  it can) and says so. The tune's last note, in the last bar, over the key's
  home triad: Lantern ends it on the nearest note of the chord, in the
  octave nearest the note written, in the register the tune was written in
  where it can, with its octave number where the tune wrote one or where the
  reader, placing the whole tune, would put it elsewhere; it says so once,
  and the shown lines play as the tune did (where no way of writing it
  would, it asks). Not in a blues, a mode, a
  song with parts or a form of its own, a song whose chords are another
  key's, a song cut to 96 bars, a style whose blue notes are meant (jazz,
  swing, a shuffle, rock, soul, gospel); not over the dominant, a seventh
  chord, a pedal (the same chord on both sides, however written: the line
  cliche Am | Am | Am7 | Am6 is asked about); not a major chord's seventh or
  a minor chord's ninth (colours), a slash chord's bass; not a last note
  that begins over another chord or has another chord under it (B held over
  G C, over C Am, over C C7); not a suspension or an appoggiatura (a held note that
  steps to a note of the chord before the chord ends -- the same chord under
  another name too, C then C7 -- in the key, not a tritone over the root,
  not gone back to); not where the tune touches the chord's own note in the
  bar; and none at all where one clash in the song must be asked about (a
  tune a step too high). What is asked is as on 1.24.8, with the line to
  write. A note is named as the tune wrote it (D#, not Eb).
- *A shore is judged by what is seen.* Below the horizon, at each point of
  the grid, the last solid shape there whose box has area: land is a shape
  of which two cells or more are seen, no more than its own area; water
  must be seen too. The 4B's first block is now asked about the shore with
  the rest, in its first turn. A tri of one point ("tri 1 1 1 1 1 1", the
  2B's on 1.24.7) covers nothing; the line to write, with the horizon low
  down, is the lower half of the sea, never a strip of no height; a sea
  under half a cell tall is not asked about.
- *A drawing is built once* where no line is written three times.

**Reviews.** Each rule was tried by agents that had not seen it written,
with inputs of their own, kept in `tests/fixtures/` and replayed; each time
what they found was mended, then tried again by another:

- the repeated-line rule and the road: 142 drawings
  (`review1_1250_dups.json`: lines across a copy not seen, a run lost, a
  run-away report lost, two copies of three kept), 211
  (`review2_1250_dups.json`: the sentence false over a curve's swing and a
  stroke's width, the railway's sleepers, every drawing built twice), 242
  (`review3_1250_dups.json`: the first mend of the road left 26 roads 1.24.9
  drew rightly; "thick" and an ink outline not counted; a 300-point curve
  quoted whole and sampled for every pair) and 205 road pictures
  (`review4_1250_road.json`: the rule that carried things with the road
  spoiled or left flat 18 right roads and carried 16 wrongly; taken out);
  the narrow case left is replayed over the 447 pictures of the last two:
  every road as 1.24.9 drew it but the railways with wider sleepers, a wide
  zebra and a gate;
- the music mend: 107 songs (`review1_1249_music.json`, which held it out
  of 1.24.9), 173 (`review2_1250_music.json`: colours, notes out of the key
  read as suspensions, a tune a step too high, an ending played an octave
  above its shown line), 230 (`review3_1250_music.json`: B4 over C mended
  to C4, eleven steps down; C then C7 read as two chords; F over C/F; a song
  cut to 96 bars), 400 (`review4_1250_music.json`, 54 of them the models':
  the line cliche, B over G C at the end, a mended note an octave off as
  the reader places the whole tune, said twice over C C, a rock shuffle's
  blue third);
- the shore: 238 pictures (`review1_1250_shore.json`: every change adds the
  question; a sliver of covered sand at the side edge, a thin strip seen or
  not by where the horizon was), 217 (`review2_1250_shore.json`: the tri of
  one point; a strip between two rows of points; the strip of no height)
  and 249 (`review3_1250_shore.json`: a strip 0.08 tall or a flat tri
  counted as land; a sky written last called all water; the line over all
  the sea).

What the last review of each found was mended and is replayed with its
pictures and songs, but was not tried by another: the narrow road case
(it only leaves a road as drawn), the fourth music review's mends (each
makes Lantern ask where it mended, but for where an octave number is
written), the third shore review's (each asks less where nothing can be
put in front).

Against 1.24.8, the second, third and fourth music reviews' songs: 72, 97
and 185 nearer what each wanted; 1, 1 and none further (a 4-3 over a tonic
pedal, made as written where it would be asked about; a known tune a step
too high, one chord changed, sent back by the songbook all the same).

**What was tested.** `npm test` (76 suites) and the browser tests, 11 of
them, on the build that was pushed (the bench headless and the bench run 9,
Code Lab, the domains, Food, Health, hydraulics, music, the scene, the sheet
reader, the text reader; GMS needs Adam's own file). Not tested: any model on 1.24.10 (the small models'
run starts with the push; the 35B is Adam's).

**Not changed, and written so that a change shows.** The shore at sunset for
the 0.8B (the day's blue sky), the 2B and the 35B (off the grid); a setting
sun the colour of its sky put behind the sea (1.24.9's sun rule); a railway
redrawn as a gray road with gray rails, so the rails do not show; the
question about a shape hidden between two copies names the copy, not what
is caught between them (`QUEUE.md`).

## 1.24.9 — The part of the article that answers (2026-11-08)

Adam answered two questions on 2026-11-08: a repair guide's readers'
comments stay out of what the library gives ("comments out"), and a held
note a half step from its chord is to be mended by Lantern ("mend it").
The library change is here. The mend is not yet: an agent that had not
seen it written tried it on 107 songs of its own, and of its 71 mends 38
were right; about 30 right songs were changed or made worse (a suspension
that resolves inside its bar, a cadence's leading note, a blue note, a
Mixolydian C read through the key signature, each judged alone), and in
five songs what was said or shown was not what played (an ending said as
F and played F#). It waits on `wip-2026-11-08-music` with the review's
songs (`tests/fixtures/review1_1249_music.json`), to be narrowed and tried
again.

**What was seen.** Adam ran the 35B on 1.24.6 with the encyclopedia, in
Firefox on his laptop from the `D:` stick (2026-11-08 UTC, 95 minutes):
134 of 138 scored questions, the first full run with the 24 library
questions. Its failed rows are `tests/fixtures/bench_run_1246_35b_library.json`.
Three of the five were "Not in my library" with the right article found:

- "How do I replace the battery in an iPhone 8?": the iFixit guides for
  the iPhone 8 and 8 Plus were passages 2 and 3, and what they held was
  the first step, then readers' comments (on picks and credit cards, by
  name), then the first step again;
- "What is a good way to get around Nairobi as a visitor?": Wikivoyage's
  Nairobi was passage 1, and what it said was the railway's history, a
  house to visit with a guide and the internet cafes;
- "What is oral rehydration solution made of?": the article was passage 1,
  and what it said was what it is for, the 1940s, homemade solutions not
  being well studied, and its other names.

**What it was traced to.**

- *A list item read whole.* The offline iFixit file (written by the
  openzim/ifixit scraper; its templates `guide.html`,
  `guide-step-lines-container.html` and `guide-comments.html` say how)
  makes each step a list item that holds the step's heading ("Step 3"),
  its lines, each a paragraph in a list of its own, and its readers'
  comments. Lantern read every `li` and every `p` as a paragraph: the
  step's item came out as one paragraph with the comments in it, and its
  lines again after it. The lines themselves are often shorter than 40
  characters ("Power off your iPhone."), Lantern's least for a paragraph.
- *A section's sentences do not say its heading.* Wikivoyage writes every
  town under the same headings (Understand, Get in, Get around, See, Eat,
  Sleep, Stay safe ...). The sentences under "Get around" say "matatu" and
  "taxi"; the words of the question that are left after Lantern's common
  words ("good", "way", "around", "Nairobi", "visitor") are said by the
  sentences elsewhere that mention visitors. And a sub-heading ("By taxi")
  replaced its section's heading as the paragraph's section.
- *What a thing is made of is not said with "made".* The lead of "Oral
  rehydration therapy" says that it is water with small amounts of sugar
  and salts (the live article; the offline file was not opened here).
  That sentence shares no word with the question; the one about homemade
  solutions shares two.

**Five reviews.** Each draft was given to an agent that had not seen it
written, with pages and questions of its own laid out as the offline files
are (the iFixit pages from the scraper's own templates and its table of
step labels in eleven languages), and every page in its own words:

1. 62 pages, 423 questions: 69 answers the draft lost. A list item that
   holds a list read as its own words lost its short line (a year, a
   dictionary sense, a spec); "Plant sources" skipped under "Sources";
   "What should I do if I am robbed?" given the "Do" section;
   "contains" and "including" counted as saying what a thing is made of.
2. 43 pages, 469 questions: 8 lost, among them "a mixture of cement, sand
   and water" not counted for mortar on the Cement page.
3. 46 pages, 551 questions: 37 lost. The word "step" of every label
   matched "What is the first step ...?"; "amounts of" counted for
   "Chocolate contains moderate amounts of caffeine"; a card on a page
   made from a website, and a Turkish guide's "Adım 3", read as their
   own words without their short lines; a step of eight long lines joined
   too long to fit beside the lead.
4. 53 pages, 716 questions: 21 lost. A kind or a part of the article's
   subject ("stainless steel" on Steel, "Earth's core") given its other
   kinds' make-up; "it" in a section about the Moon taken for the Earth;
   the longer labels running a detailed passage past its room.
5. 52 pages, 551 questions: 14 lost. A make-up said in figures ("Honey is
   about 80 percent sugars"); "sun" found in "sunlight"; a town asked for
   by another name ("How do I get to Bombay?") taken for a place near it.

Each was mended, and every review's pages are run again by the tests: of
2,704 questions at both lengths, no answer 1.24.7 found is lost (1.24.8
reads the library as 1.24.7 did) but those
written in the test with why -- 8 questions whose answer is only in a
reader's comment on a repair guide (left out on purpose; one is a warning
that a fan capacitor can hold a charge: Adam's to say whether comments
come back), and 5 at the length Lantern does not pick for the question.
188 are found that 1.24.7 does not find.

**What changed** (LIBRARY_ENGINE).

- A guide's readers' comments are left out (iFixit's comment containers).
  Adam's answer, 2026-11-08: "comments out".
- A list item that holds a step's heading -- an iFixit step, in any of
  the scraper's languages (Step, Étape, Passo, Schritt, Stap, Paso, Adim,
  Шаг, 手順, 步骤, and the Korean label with its number first) -- is
  read as its own words. Each line of the step, however short, is a
  paragraph that begins with its step: "Step 3: Warm the bottom edge of
  the screen for a minute." An article with sections called "Step 1",
  "Step 2" is read as before. Any other list item is read whole, as
  before, and what it holds again on its own; a sentence said twice is
  given once.
- In a detailed passage a step's lines are one item again, up to 800
  characters; a longer step goes on under its number.
- The label's word "step" is not one of the question's words; a question
  that names a step ("the first step", "step 4", "the last step") is
  given that step's sentences first.
- A section is skipped by its own heading.
- A paragraph's section is its top heading and the one under it ("Get
  around / By taxi"), and the top heading is counted in the room.
- On a page with four or more of a travel guide's headings, a question
  about getting around, getting there, eating, paying, going out, a place
  to stay, crime and safety, staying healthy, sights, or things to do
  ("what is there to do in", not "what should I do if") takes the first
  sentences of that section first. A place named that is not the town
  (not in its title, nor in its first paragraph: "Diani" on Mombasa, not
  "Bombay" on Mumbai) is reached from Get around or Go next. On a travel
  guide "visitor" and "tourist" count less; "hostel" also finds
  "backpackers" and "dorm".
- A question about what a thing is made of ("made of", "ingredients",
  "composition", "consist of") counts the sentences that say so
  ("mixture of", "consists of", "with small amounts of", "produced by
  heating", "made from", "is about 80 percent") and that name the thing
  asked, word for word -- each of its words that is not the article's --
  or say "it" in the article's lead when the thing is the article's own.
  Not "contains", "including", or "amounts of" without "with".

**What was tested.**

- `npm test`: all 71 suites pass. New: `tests/library_sections.js`
  (13 checks) with stand-in pages in `tests/fixtures/kiwix/sections_1248.json`,
  written in Lantern's own words and laid out as the offline files are: an
  iFixit guide as the scraper writes one, a Wikivoyage town long enough
  that its sentences about visitors fill a passage, an article whose lead
  says what a thing is made of without saying "made of", a list inside a
  list item. On 1.24.7 each gives what Adam's run was given (10 of the 13
  checks fail); here each gives the part that answers. And
  `tests/library_review_1248.js`: the five reviews' 261 pages and 2,704
  questions (`tests/fixtures/kiwix/library_review1_1248.json` to
  `_5_`), with whether 1.24.7 found each answer at each length.
  `tests/library.js` passes as it was (87).
- Old against new, on every page the tests held before, for 35 questions
  these rules are not about, short and detailed: 1,641 of 1,750 passages
  are the same; the 109 that differ are the guide without its comments and
  with its steps' numbers (70), and the town (39: its detailed passages
  naming a sub-section with its top heading, and its health, safety and
  eating sections brought forward for "What causes malaria?", "How many
  visitors come?" and "Which grain do most people eat?").

**What was not.**

- Not on the real files. They are on Adam's stick, and the session could
  not reach Wikipedia, Wikivoyage or Kiwix's own servers; the reviews'
  pages are 5,000 to 15,000 characters, the real ones 30,000 to 100,000.
  The next run with the library is the test.
- Search and ranking across articles are as they were; only the cutting
  of a passage changed.
- No model has run 1.24.9.


## 1.24.8 — What the small models did with 1.24.7 (2026-11-08)

**What was seen.** The small models' run on 1.24.7 (GitHub run
42456738734, 114 scored questions, no library):

| Model | Passed | Time | On 1.24.6 (of 112) |
|---|---|---|---|
| 4B | 106 (93%) | 157 min | 107 (96%), 69 min |
| 2B | 74 (65%) | 92 min | 57 (51%), 48 min |
| 0.8B | 56 (49%) | 38 min | 51 (46%), 40 min |

- *The sums.* The 2B wrote no arrow after a sum: 21 of its failed rows had
  one on 1.24.6, where the short prompt showed "-> volts" after a recipe's
  line. It passed 14 of the 21 sums (6 on 1.24.6). Its failed sums now are
  a number typed under a right sum, and huge numbers after one.
- *The landscape example, copied.* The 0.8B's and the 2B's "road
  disappearing into the distance" were the example's eight lines, word for
  word, and passed. The 4B's shore at sunset was six of them, and the 2B's
  shore was the example in orange with the sea drawn under the green
  ground. The example was a road to the mountains: the subject of a bench
  question.
- *A question nothing could answer.* The 4B's house (a wall of three dark
  green rects, one wholly under the other two) and the 0.8B's sun over the
  sea (the same circle written twice) were questioned to the end: "the ...
  is hidden under shapes drawn after it ... draw the background first".
  Every drawing in the logs and fixtures since 1.24.4 was read again: the
  2B's house had been questioned the same way on 1.24.4 (both tries) and
  1.24.5.
- *The time.* Against 1.24.6, on the 73 questions both runs passed at the
  first try, the 4B took 2.4 times as long per question (the middle half
  2.1 to 2.6), short questions as much as long ones; the 2B 1.8 times; the
  0.8B the same. The same runner image, the same two threads, the 4B with
  the same full prompt.
- *Rows on more than one version* (findings, not yet mended):
  - `water-days`, the 4B: `=5*40`, `=2000/800` went back with "=5*40 (200)
    is worked out but never used afterwards ...; the formula uses 800,
    which is not in the question; if the person did not give it, ask with
    NEED". It answered "NEED: total daily water consumption in litres",
    word for word what it answered on 1.24.5 to the same message;
  - `letters-refrigerator`: the 4B's lines were right (Lantern worked out
    "otaegife", 8) and its sentence typed "efrgefao"; the 2B did the same
    on 1.24.5. The check of a retyped word knows only a word with a few
    slips;
  - the 0.8B's "= 65*35 = 2275", worked out as a test (1), as on 1.24.6.
- *Once each:* the 4B's waltz (chords to bar 9) and orchestra (a part
  called "strings"), which it passed on 1.24.6; Blink without delay() and
  the AccelStepper sketch, which it failed on 1.24.6, passed.

**What it was traced to.**

- *The example.* A landscape question is shown one picture after the
  guide, and an example is the likeliest thing a small model writes. The
  guides for a control circuit, electronics and pneumatics each have a test
  that their example is not the bench's question; the landscape guide, new
  in 1.24.7, had none, and its example was a road into the distance. The
  bench then measured copying, not the guide.
- *The hidden shape.* The question asks for the lines in another order. A
  shape covered only by shapes of its own colour looks the same in any
  order, so nothing the model changes answers it; the small models wrote
  the same block again.
- *The time:* not traced. The log does not say which processor the job
  got.

**What changed.**

- AI_SCENE: the landscape example is "Hills and a tree": the sky; the sun
  straight after it; a gray mountain and a dark green hill, each with its
  base on the horizon; the ground; a tree in front, lower and bigger. No
  road, river, water, sunset or house. The guide's words still say how a
  road or river going away is drawn, and Lantern still asks for one when a
  question about a road going away has nothing on the ground that can be
  it. Lantern changes nothing in the example and questions nothing in it.
- AI_MAKE_LAYOUT: a hidden shape is not asked about
  - when everything drawn over it is of its own look; or
  - when the same line is written again further down, and whatever is
    caught between the two copies, across it, is hidden too (so it is
    asked about itself) or is itself a copy of a line before it (a whole
    block written twice);
  in both cases only when nothing the sampling does not see -- a line, a
  curve, words, a shape drawn as an outline only, a shape too small to
  sample -- is drawn across it in between, unless that too is written
  again further down. A colour is what it is (#fff is white, sky is light
  blue); an outline counts as another colour, except for the same outlined
  line written twice; a width on a shape with no outline does not make two
  copies differ. Anything else hidden is asked about as before. It is read
  in one pass over the picture, from the top down.
- AI_MAKE_LAYOUT reads shapes as AI_DRAW draws them: an oval in the box
  from X, Y to X+W, Y+H (it was read as a centre and two radii, so an oval
  pond wholly under the grass was not seen); a tri whose corners are on
  one point or one line as covering nothing (drawn last, "tri 16 2 16 2
  16 2" made every shape before it "hidden", on 1.24.7 too); words as far
  as their length and size reach. The drawing's plan keeps a shape's width
  and size, where the line gives them, for that.
- The bench workflow prints the processor, the number of processors, the
  memory and the instructions it has (AVX2, AVX-512) in the log and on
  the summary page.
- The run's failed rows and, new, every drawing it made:
  `tests/fixtures/bench_run_1247_08b.json`, `_2b`, `_4b`.

**What was tested.**

- `npm test`: all 69 suites pass. New: `tests/bench_1247.js` (20
  checks): the fixtures; no arrows from the 2B; the failed sums replayed as
  written (none passes: 1.24.8 does not change how a sum is read); the
  example copied, and the prompt's example now sharing only the sky and the
  ground with it; the 4B's house made as written and passing, the 0.8B's
  sun and the 2B's covered sea still asked about; the rule on its own (a
  door before its wall, a bull's-eye drawn inside out, a pepperoni partly
  under the cheese, a clock's face over its hands, an oval pond under the
  grass: asked about; the same door twice, under a door of its own colour,
  #fff then white, a wall written twice with its window on top, a car
  written twice: not); the three reviews' drawings; 60 large outlined
  rects read in well under a second; and, written as they are so that a
  change shows, the tank of water and the backwards letters. `tests/scene.js`: the example is not a bench
  question (no tri from the bottom edge, no blue, orange, red, pink or
  purple, no road, river, shore, sea, sunset or house), and Lantern
  changes nothing in it.
- Three reviews by agents that had not seen the rule written, each with
  drawings of its own, judged by what a person would see:
  1. 120 drawings. The first draft spared a shape whose every covered point
     showed its own colour on top. It lost 14 useful questions in 13
     drawings: a shape of another colour in between (a bull's-eye, an eye's
     highlight, a picture frame, drawn from the inside out), lines or words
     between two copies (a clock's hands, a chalkboard's words, a stop
     sign's word). It still asked 21 that no order could answer (an
     outlined line written twice, #fff then white, a wall written twice
     with its window on top). And it found the oval read wrong. Mended as
     above: of its drawings' useful questions none is lost (1.24.7 missed
     two, the ovals), and 89 shapes are found hidden where 1.24.7 found
     125. Still asked and of no use, 15: mostly a copy with something
     caught between it and its copy (what is caught is asked about too, and
     once it is moved the copy is not), and three backgrounds wholly
     covered by bands or squares, as on 1.24.7. Its drawings are
     `tests/fixtures/review1_1248_hidden.json`, replayed by
     `tests/bench_1247.js`.
  2. 128 drawings, on the rule as mended after the first. 9 useful
     questions lost: a window drawn as an outline only, a star too small
     for the sampling, a long caption or a large word, each caught between
     two copies; 23 still asked that no order could answer (a car, a house,
     a landscape written twice whole; a tri with no area drawn last). Two
     differences outside the question, both from the oval now read as the
     box it is drawn in, in the check of what is above what: an egg below
     a hen no longer questioned (right); a cloud level with a hilltop,
     newly questioned (a borderline case). Mended as above: of its
     drawings' useful questions none is lost, 141 shapes are found hidden
     where 1.24.7 found 189, and 22 it judged of no use are still asked
     (64 on 1.24.7): mostly a piece of one area under another piece with
     something of another colour on top (a wall in two pieces with its
     window, a canopy of two greens with apples), which Lantern cannot
     tell from a pepperoni under the sauce and the cheese. Its drawings
     are `tests/fixtures/review2_1248_hidden.json`.
  3. 138 drawings, and 1,600 random blocks of up to 60 lines, on the rule
     as mended after the second. No useful question that 1.24.7 asked is
     lost, and two are new (an oval bush, an ellipse lake, under the
     ground); 122 shapes are found hidden where 1.24.7 found 251, and 22 of
     them it judged of no use (148 on 1.24.7): a line or words that are
     part of a block written twice, caught between the copies; a background
     between two copies; something across a shape judged by its box, not
     its shape. It found the rule slow: 60 large outlined rects took 4.5 s
     (6 ms on 1.24.7), every sampled point comparing every pair over it.
     Mended: one pass from the top down (8 ms); a tri with no area caught
     between copies does not count; words are as high as it measured them
     (0.56 of a cell at size 20); a width on a shape with no outline does
     not make two copies differ. It suggested letting a line caught between
     two copies pass when it copies a line before the first: tried and
     taken out, since a clock's hands drawn before its face and again
     between two copies of the face are lost all the same. Its drawings are
     `tests/fixtures/review3_1248_hidden.json`. These last mends were
     replayed, before and after, on the three reviews' drawings and its
     1,600 blocks: no difference but 11 fewer shapes asked about in the
     blocks, each with words or a flat tri between two copies. No fourth
     agent tried them.
- Every drawing in the logs and fixtures since 1.24.4, 57 different
  replies, built again: 17 had a hidden-shape question on 1.24.7, 11 on
  1.24.8. The six that lost it: the 4B's house (both tries), the 2B's
  house on 1.24.4 (both tries), on 1.24.5, and on 1.24.6 (second try), each
  a shape under its own colour or a copy of one. Two more, the 2B's first
  houses on 1.24.6 and 1.24.7, lost one question each: a sky written over
  a sky. The 0.8B's sun is still asked about: between its two copies it
  drew a dark green rect across the first, and which it meant to show
  Lantern cannot tell.

**What was not.**

- No model has run 1.24.8. The example is expected to cost the 0.8B and
  the 2B their road into the distance, which they passed by copying.
- The time: the next run's log names the processor.
- Left failing, for the next version (`agent/QUEUE.md`, 1): the tank of
  water's send-back, the retyped letters, "= 65*35 = 2275".
- Neither 1.24.7 nor 1.24.8 asks about words, a line, a shape drawn as an
  outline only or one too small to sample, hidden under a later shape: the
  check reads only the filled shapes it can sample (`agent/QUEUE.md`).

## 1.24.7 — A landscape the way the eye sees it, the sum as the model wrote it, and the reviews that tried both (2026-11-06)

Three pieces of work. Adam drew with the 35B on 1.24.6 and sent what came
back; the small models' run on 1.24.6 was read row by row; and what was
written for both was given, before anything was pushed, to reviewers who
had not seen it written and were asked to break it. They did, eight times,
and this version is what was left standing.

**What was seen.**

- *Adam, in Chat, with the 35B:* "an ocean shore with mountains in the
  distance at sunset" came back with two gray mountains whose bases were
  flat lines in the sky (three and two cells above the sea) and the sun
  drawn last, in front of one of them; there was no shore. "A road
  disappearing into the distance over a far horizon" came back as three
  upright black lines down the green ground, the same two mountains in the
  air, and the sun in front again. The model was shown each picture and
  said LOOKS RIGHT. Every picture also had a white strip down its right
  side and along its bottom.
- *The small models on 1.24.6* (GitHub run 42201761437, 112 scored
  questions, no library):

| Model | Passed | Time | On 1.24.5 |
|---|---|---|---|
| 4B | 107 (96%) | 69 min | 102 (91%), 106 min |
| 2B | 57 (51%) | 48 min | 63 (56%), 102 min |
| 0.8B | 51 (46%) | 40 min | 28 (25%), 64 min |

  The 2B fell from 12 to 6 of the 21 function questions while the 0.8B rose
  from 6 to 16. The failed rows are `tests/fixtures/bench_run_1246_2b.json`
  (55), `_08b.json` (61) and `_4b.json` (5).
- *The first review.* The first draft had three new things: rules that
  rearrange a landscape, readers that tidy a model's reply, and recipes
  handed to a small model with the question's numbers already in them. All
  its own tests passed. A separate agent tried each on inputs of its own:
  - it drew 91 pictures that were right as written, and the scene rules
    changed or questioned 46 of them. The lamp of a lighthouse, lamps on
    their posts, balloons, sunflowers and a girl's head were taken for the
    sun and put behind things; an umbrella, a dhow's sail, kites on their
    strings and the tiers of a pine were taken for mountains in the air;
    the piers of a bridge, the posts of a gate, a horse's legs and a tree's
    trunk were redrawn as a road going away; a sunset's second band of sky
    and a long castle wall were read as the ground;
  - it asked 199 sums another way. The recipe was filled for 160 of them,
    and 86 of the filled lines were wrong: the answer wanted in another
    unit ("how many teaspoons of bleach" given the recipe for drops),
    another thing asked of the same numbers (the current a lamp draws, the
    momentum of a car), a step more (there and back, a week of days), a
    number in words, a radius read as a height;
  - it wrote replies the readers spoiled: a number set down on purpose
    dropped as a typed result, `=17*23=391` cut where the question asks
    whether they are equal, an arrow inside a quoted string, a line inside
    a MAKE block.
- *The second review*, after all of that was mended, by another agent:
  - 126 more right pictures, and 41 were changed or questioned again: a sky
    in two blues, a far beach or a field of wheat drawn as a band, a hang
    glider and an eagle over mountains, a beach ball on a "sunny" day, a
    lion's mane "at sunset", a mosque's golden dome "at dusk", a flag, a
    map, a road drawn in steps or coming in from the side;
  - 757 more sums asked another way: 406 filled, 222 wrongly. For bleach
    alone: water "from the dam", "milky water", "icy water", bleach "for
    handwashing", "to soak instruments", "in my aquarium", "scented bleach"
    each got the drinking-water recipe for drops;
  - 95 more replies, 34 read into something else: "Check whether 17 times
    23 makes 391", "Tell me if ...", "Verify that ..."; 12 jerrycans typed
    under `=250/20`; and, in readers that have been in Lantern since
    1.24.5, an answer key's "ANS: B" three times running inside a MAKE DOC
    read as once, a quiz's "ANS: 12*12" turned into a sum, "MAX(A1,B1)" as
    the answer to "which function ...?" run as a sum and failed.
- *The third review*, of what was about to be pushed, by a third agent:
  - 287 more right pictures, and 26 were changed or questioned: the sun
    put behind its own glow (a gold oval round it at sunset); a gorse bush
    on a hill, an autumn tree on a short trunk, a haystack on the horizon
    at dusk taken for the sun; "a light" (a ceiling lamp, a traffic light)
    taken for a plain landscape; a cliff or a dune rising from the bottom
    edge not counted as a shore; "a path over the hills far away" read as
    a road going away; a coast seen from above; a sea or grass written
    again on purpose (over the setting sun's lower half, a swimmer, a duck,
    the feet of fence posts) left out;
  - 45 wrong pictures, and 15 were mended into another wrong one: the sun
    drawn first, behind a mountain in the air, came in front of it once
    the mountain was stood on the horizon (the mountain went to the back of
    the sky, behind the sun); a near range went behind the far one; the
    dark disc that makes a crescent, the sun's face, a mountain's other
    half and its snow cap were left where they were; strokes of light on
    the sea were taken for the sun's rays; a road was narrowed under its
    sleepers, its dashes, a car, a boat;
  - 154 replies: 59 read otherwise than written, 38 of them right ones
    that 1.24.6 read correctly: a test the question itself writes ("What
    do you get from the test 2^10 = 1024?") cut at its second = and given
    1024; lines inside "MAKE doc:" (a kind in small letters) read as sums;
  - 88 questions about bleach: 18 given the drinking-water dose that were
    not that question ("drops of liquid chlorine", "drops of water in 1
    litre of bleach", "bleach water", "will clear 10 litres", "can I
    drink"); and, as on 1.24.6, 9 right sums for the other one-blank
    recipes told to be the recipe's ("twice round", "a half-wave", "in
    km/s", "in miles", "7000 km from the centre").
- *The fourth review*, of the third's mends, by a fourth agent:
  - of 84 right pictures, 3 changed, all one way: a star the moon was
    drawn over was put in front of the moon. Of 24 wrong ones, a road was
    redrawn over the river the model drew across it, one of two dunes in
    the air was stood on the sand and the other left floating, a moon at
    night was not known for the moon; a yellow moon was called the sun;
  - of 58 replies, 30 that 1.24.6 read right were read wrong. 14 were a
    model's last step done in its head: "=350/100", then "=28", "ANSWER: 28
    litres" for 8 litres per 100 km, read as 3.5; "=4+8+12", "=8" for an
    average, read as 24. 8 were sums asked with a formula word ("Using the
    CONVERT function, how many km ...?") left unworked. "Make the sum:"
    opened a block. A Chat answer saying what to type ("=PI()*A1^2 -> the
    area, with the radius in A1") lost its words;
  - of 42 recipe questions, 26 were given a recipe's line for another
    question: drops of bleach "per litre" given the line for the whole
    drum (40 for each litre), a half-wave dipole the whole wavelength, the
    time of a radio signal to a satellite the satellite's orbit.
- *The fifth review*, of the fourth's mends, by a fifth agent, with
  everyday sums (money, cooking, farming, building, fluids, units,
  percentages): of 113 replies, 30 more right ones whose last step was
  done in the head and that the mended rule still did not reach ("$80
  coat, 25% off": "=80*25/100", then "=60"; change from a note; what is
  left in a tank; an average whose count is one of its values;
  Fahrenheit's +32), and 10 wrong typed numbers it kept; a test against 0
  ("=MOD(391,17)=0") cut as a sum; "-> divide by 60 = 2.22" taken for a
  label; "MAKE SURE THE UNITS MATCH" read as a block; "What do I enter on
  the oven for 180 C in Fahrenheit?" given the formula and no number; the
  climb to orbit given the orbit's recipe; a white disc at night taken for
  the moon where it was a snow cap, a cloud on a peak, a snowy crown.
- *The sixth review*, of the fifth's mends, by a sixth agent: of 78
  replies, 16 right ones whose last step was a number of ten digits or
  more done in the head ("=1024^3", then "=10737418240" for 10 GiB; and
  "=2000/15", then "=2.222222222" for hours, ten digits with the
  decimals), and the right one cut where it was not the sum's value; seven
  where a Chat conversation had an older "QUESTION:" line further up and
  Lantern took it for the newest question; four asked yes or no after a
  colon or with the numbers in words ("Find out: is twelve squared one
  hundred and forty-four?"); 19 where what followed an arrow or a second =
  was a step still to do ("-> bags, rounded up", "-> percent", "->
  squared", "-> tip only") or a unit the ANSWER did not use ("-> minutes"
  over an ANSWER in hours, "= 2275 pence" over one in pounds) and Lantern
  handed the person the number before the step; five where an ANSWER line
  after a MAKE TABLE with no END, which Lantern makes as the answer, was
  read as a line of the table. Of 43 recipe questions, 28 not the card's
  own were given its line: the weight on a car's front axle, a diver
  underwater, a mass in orbit; ultrasound, sonar, a wavelength in km;
  how long one orbit is in km; and drops of bleach "to clean a 20 litre
  drinking water tank" given the dose for water to drink. Of 19 pictures,
  5 right ones changed: a snow cap, a pale rock, a cloud on a peak taken
  for the moon where the moon was drawn small, as an oval, or rising
  behind the land.
- *The seventh review*, of the sixth's mends, by a seventh agent, which
  also ran six of its replies through the whole of Chat and Assist with a
  scripted model: of 162 replies, 38 broken. A chain with an arrow on
  each line, where one arrow was read and the other not, and the next
  line's ANS was 0 ("=2*60 -> minutes", "=30*ANS -> litres": "0 litres",
  where 1.24.6 sent it back); a count rounded after the arrow or the
  second = ("=7/2 -> 4": "3.5 cars"); a chain ending in a per cent
  ("=12/80 = 0.15 = 15%": "0.15%"); an arrow's unit that is not the
  CONVERT's own; an arrow that meant "change it into" ("=3 -> minutes":
  "3 minutes" for a film of 3 hours); "pounds" taken for a price; yes or
  no asked after a full stop ("Work out 25 x 4. Is that a hundred?") or
  with "or not"; Lantern's own message taken for the question. Of 50
  recipe questions, 5 right sums in another unit (hours, km/s) told to
  write the recipe's line, for a question that named no unit. Of 28
  pictures, 4 where the question asked for the sun in front of the
  clouds, the mountains or a tree, and Lantern put it behind them.
- *The eighth review*, of the seventh's mends, by an eighth agent, ten of
  its replies run through Chat and Assist: of 199 replies, 21 broken. A
  recipe's own line with its own label read where the ANSWER used another
  unit ("=KE(1000,20) -> joules" under an ANSWER in kJ: "200000 kJ";
  "=VOLTS(0.02,470) -> volts" under mV: "9.4 mV"), or for a question it
  did not fit (Earth's weight for the Moon); a value after the arrow in a
  unit the question did not ask ("=20/60 -> 0.33 hours" for minutes); a
  tag question ("What is 65 times 35 -- 2,275, isn't it?"); "MAKE A
  NOTE:" and "SOLVE:" swallowing the ANS lines 1.24.6 read; lowercase
  "ans" after a failed line. Of 18 pictures, 5 where the question put the
  clouds behind the sun in other words.

**What they were traced to.**

- *A model writes numbers; it does not see where the ground is.* Nothing
  in Lantern knew either: a drawing was a list of shapes, checked for a
  roof, a sun and a sunset sky, and never for what stands on what.
- *The white strip:* a drawing's canvas was made 20 px larger than its
  last shape, which is right for a schematic and wrong for a picture
  whose sky reaches the edge.
- *The 2B copied what a recipe's line gives onto the line.* The short
  prompt of 1.24.6 showed a recipe as `=VOLTS({amps},{ohms})   -> volts`,
  and the 2B wrote `=VOLTS(0.02,470) -> volts`, with the right numbers, in
  24 replies. Lantern could not run the line.
- *A number typed after the sum.* `=CONVERT(26,"mile","km")` and then
  `=88.5625` on a line of its own: Lantern took the last line.
- *A result after a second =* (the 0.8B): `= 65*35 = 2275`.
- *Numbers put into the recipe's braces:* `=({2000}/{15})/60`.
- *The 4B* wrote every formula of the power wheel on a line of its own, with
  no part line; and its sketch for "without delay()", timed with millis(),
  was questioned for the word delay() in its opening comment (a check
  added in 1.24.6 that looked inside block comments).
- *What the two reviews found comes to one thing.* Each rule asked "could
  this be a mountain, the sun, a road, the recipe's sum?" and acted when
  the answer was yes. A rule that changes what a model wrote, or hands it
  a line to copy, has to ask "can it be anything else?" and act only when
  the answer is no.
- *And a list of things to refuse is never finished.* After the first
  review each rule was given its exceptions (a tri on a pole is not a
  mountain; a recipe is not filled when the question says "each way").
  The second reviewer simply used other words. What can be finished is a
  list of what Lantern does know: so the scene rules now act only on a
  question made of the words of a plain landscape, and the bleach recipe
  is held to only for a question made of its own words.
- *The first draft's tests had passed* because they were written by the
  same hand as the rules, from the same cases.
- *What the third review found* was in what Lantern did once it was sure:
  where it put a thing it moved (to the back of the sky, behind what the
  model had drawn behind it on purpose), and what it moved with it.
- *What the fourth to the eighth found* was readers that were sure where they
  could not be. A number typed under a sum may be a slip (the 2B's 88.5625
  under `=CONVERT(26,"mile","km")`) or the model's next step, and the
  fourth review's mend -- a slip is a number no step reaches -- was
  another list of steps, and the fifth found 30 more. So those readers
  were taken back to what can be known from the line itself: the line as
  written cannot run, or gives 1 for a sum, and what it meant is plain.
  And a recipe card that fits a question is not its recipe: only a card
  that says which questions are its own can be held to. The sixth found
  that the last of these lists of exceptions -- a long number is a copy,
  any word after an arrow is a label, a white disc in a question about the
  moon is the moon, a weight refuses "half" and "in water" -- were lists of
  exceptions still, and each was taken back to what Lantern can see. The
  seventh found the same of the units: a unit after an arrow can be the
  thing to change into, and "pounds" a weight or a price. What Lantern can
  see for certain is its own line: a recipe's line with its own label
  after it, or a number after a sum that is the sum's value as written.
  The eighth found that not certain either: the label is what the line
  gives, and the ANSWER may want it in another unit. A model's arrow says
  what it meant, and only it knows; the line goes back to it.

**What changed.** One new module (412 in all). The filled recipes are not
in this version (see "What is not in it").

*Pictures*

- **AI_SCENE** (new). Lantern arranges a picture only when it can do so
  without guessing:
  - *the question is a plain landscape, in words Lantern knows.* Every
    word of it has to be on a list of some 300: the words of asking and
    placing, colours, and sky, sun, moon, cloud, mountain, hill, valley,
    sea, lake, river, shore, beach, desert, plain, field, tree, road,
    path, track, railway and their like. One word that is not on it (a
    tent, a lion, a flag, a map, a mosque, a light) and the picture is the
    model's: nothing is moved. Nor a picture seen from above (a map);
  - *the block has one sky and a ground Lantern can read.* The sky is the
    one band at the top edge, not of grass or sand. The ground is the band that reaches the
    bottom edge, with at most one band lying on it (the sea behind a strip
    of sand), in a colour of land or water that is not the sky's own and
    not a sunset's. A sky in two bands, a sunset in bands, a yellow band
    behind a lake (a far beach, or the glow?): no horizon Lantern is sure
    of, and nothing is moved.
  Then it does what can be computed, and says so under the picture and to
  the model when it is shown the picture:
  - a mountain or hill (a tri on a flat base, in a mountain's colours)
    whose base is in the sky is stood on the horizon: its sides carried
    down and its peak left where the model put it, or the whole of it set
    down when that would make a needle or when something is drawn on it:
    what lies on it goes down with it (a snow cap, even one that pokes out
    a little, its other half, a hut). It goes just before the first band of
    ground, when the model drew it after it: behind what stands on the
    ground, and still in front of a far range or a sun the model drew
    before it. From 4 cells wide where the question names mountains or
    hills; from 8 where it does not (the model put them in). Not when
    something holds it up: a wall under a roof (a wall with no fill too), a
    trunk under or through a crown, a pole, a mast, a hull, a string, the
    tier below in a pine. Not when something on it pokes out (a tree on its
    slope): set down, it would leave the tree in the air. A narrower one
    beside it, on the same base and of its colour, goes down with it; if
    another would be left in the air, none is moved. Lantern calls them
    what the question does, or by their colour: hills when green, dunes when
    sand-coloured;
  - the sun drawn over land, water or cloud, and seen in front
    of it, goes just behind the first thing it was drawn over: a glow of
    its own colours drawn before that stays behind it. A setting sun drawn
    over the sea shows as half a sun; strokes of light on the water under
    it stay on the water. A circle is the sun only when it is the ONE
    circle of the sun's colours in the sky that is not the top of something
    (a lamp on its post, a balloon over its basket, a flower on its stem, a
    crown on a trunk however short) and not inside something; sitting on
    the horizon only over the sea, or red or orange at sunset (on a field
    at dusk, a gold one is a haystack as likely); and, where the question
    does not name the sun, not on a slope below the top of the land it is
    drawn over (a bush, an autumn tree). What is drawn on it goes with it:
    a disc inside it, its face, the dark disc that makes a crescent, its
    rays, lines that point away from it or small triangles. It goes behind
    land, water and clouds, not behind a star or a bird (in the sky, only a
    disc as big as the sun could be, or an oval or a bar 1.5 cells wide, is
    nearer than the sun). The moon is left where the model drew it: a white
    disc at night may be a snow cap, a cloud on a peak, a pale rock, a
    snowy crown, and in a question about the moon a yellow disc may be a
    lamp; nothing in such a picture is moved as the sun. Nor where the
    question puts the sun in front ("the sun in front of the clouds",
    "clouds behind the sun", "the sun in the foreground", "clouds at the
    back"; "the sun setting behind a hill" asks for what Lantern does);
  - a road, path, track or river that the question says goes away ("a
    road disappearing into the distance", "a track to the horizon": said
    of the road itself, not of mountains "in the distance"), written as
    two to four upright lines side by side or as one strip from the
    horizon to the bottom edge, with nothing in the picture that narrows
    already, is drawn as it looks going away: a filled tri three times as
    wide at the bottom edge with its point on the horizon, the model's
    lines carried along its edges and its middle, and any line across it
    (a sleeper) as long as the road is wide at that distance. Not a road
    with a shape on it (a car, a boat, sleepers or dashes drawn as rects):
    it would narrow under them; nor one a river or a hedge crosses.
  What it cannot make goes back once with the line to add, worked out for
  the picture's own horizon: a road asked for "into the distance" where
  nothing at all is drawn on the ground; a shore where everything below
  the horizon is water.
  In any picture, whatever the question: the sky written a second time
  further down (the 2B's house on 1.24.6: the sky again after the roof,
  twice) is left out, and so is a band written again that covers nothing
  drawn in between (the 2B's grass on 1.24.4). A sea or grass written
  again over something is the model's.
- **The guide for a landscape.** A question about mountains, hills, a
  shore, a road, a river, a horizon (and no house) gets three more lines
  of guide and a landscape as its example: the sun straight after the
  sky, two mountains on the horizon, the ground, a road that narrows, a
  tree. A house keeps the hut and its roof.
- **A drawing is its own frame.** The picture is exactly its 20 by 12
  cells: no white strip.
- **The look turn says what Lantern changed** ("Before drawing it, Lantern
  stood the 2 gray mountains on the horizon ..."): the model is looking at
  Lantern's drawing, not at its own lines.
- **Two questions in the bench** (30 things to make, 114 scored):
  `make-shore-sunset` and `make-road-horizon`, graded on what any right
  picture has: a mountain stands on the horizon, none floats, the sun is
  not drawn over the land, there is land in front of the water, a road
  narrows towards the horizon.
- `tools/bench_headless.py` prints every drawing a model made, passed or
  not, between `=== DRAWINGS` and `=== END DRAWINGS ===`, and
  `tools/draw_log.py` (new) draws each of them as written and as Lantern
  draws it, side by side: a score cannot show how a picture looks.

*Sums*

- **An arrow after a sum, or a number after a second =, goes back to the
  model** (AI_READ, ASSIST_CORE), as on 1.24.6, with what is wrong said
  plainly: "a formula line holds only the sum: what follows the arrow
  cannot be worked out. Put a step (rounding, a change of unit) in the
  sum itself, and the unit in the ANSWER" (with the recipe's line where
  there is one, as before). For a while this version read
  `=VOLTS(0.02,470) -> volts` as the sum and `= 65*35 = 2275` as `=
  65*35`, and replayed with the small models' replies as they wrote them,
  up to 15 of the 2B's failed sums and 2 of the 0.8B's passed. Eight
  reviews broke every version of those readers (above): the model meant
  a step, a unit to change into, a unit the ANSWER did not use, a test,
  and Lantern cannot see which. Each time 1.24.6 had sent the reply back,
  and the reader handed the person a wrong number. They are taken out;
  what this version changes for the 2B's arrows is where they came from,
  the short prompt (below).
- **What the readers still do**, only where the line as written cannot be
  right and what it meant is plain, never inside a block (MAKE, TRACK,
  TURN or SOLVE, with a colon and a kind Lantern makes) or a code fence:
  - a number in `{ }` is the number; a sum in `{ }` is in brackets;
  - a number typed on its own `=` line under a sum stands as the model's,
    whatever its length -- its last step done in its head ("=80*25/100",
    "=60" for a coat at 25% off; "=1024^3", "=10737418240" for 10 GiB) or
    a slip ("=3.3333333333333335" under `=100*12/60`), Lantern cannot
    tell;
  - a formula after "ANSWER:" ("ANSWER: CONVERT(26,"mile","km")") is worked
    out where Lantern can (not `MAX(A1,B1)`, with cells); where the
    question names the formula as the thing asked ("Which Calc command",
    "What do I type"), the answer says both: "SQRT(2), which gives
    1.4142". A question that names a formula and wants the number ("What
    do I enter on the oven for 180 C in Fahrenheit?") gets the number in
    it too;
  - an ANSWER line after a line of a MAKE block that is not a program
    ends the block, as it does where the block is made ("MAKE TABLE:
    Distance", "5 | ?", "ANSWER: CONVERT(5,"km","mile")" is a table and
    its answer); the formula's line goes under the ANSWER, so the table is
    as written. A program's block ends only at a bare END ("END IF" is a
    line of BASIC); a puzzle tool's block (TRACK, TURN, SOLVE) ends at an
    ANS or ANSWER line, which it never holds ("SOLVE: the cost", "ANS:
    65*35").
  Chat says what was read.
- **A line that uses ANS where no line before it could be worked out
  cannot be worked out either** (ASSIST_CORE). ANS was 0 there:
  "=2*60 -> minutes", "=30*ANS" gave 0 litres. Now the reply goes back as
  one that could not be run. After a line that was worked out, ANS is
  that line's, as before ("=2*60", "=ANS minutes", "=ANS*30" is 3600).
- **The older readers keep to the reply's own lines too** (they are from
  1.24.5): one line written three times is read as once only outside a
  block and only where the lines are not named later ("=10" three times
  and "=ANS1+ANS2+ANS3" are three resistors); "ANS: 12*12" inside a MAKE
  DOC is the document's. A line of prose that
  begins "Make sure ...", "Make the sum:", "MAKE SURE THE UNITS MATCH"
  opens no block.
- **What a recipe gives is on a line of its own, above its line** in the
  short prompt, so nothing follows the line for a model to copy.
- **A recipe is held to only for its own question**
  (`fillOnly`, a new field of a card). Since 1.24.6 a sum that gives
  another number than a one-blank recipe is sent back with the recipe's
  line. For drops of bleach in water to drink that is right when the
  question is that and nothing else (20 drops a litre is ten times the
  dose) and wrong for handwashing water, an aquarium or water from a dam.
  The card now says which questions are its own: every word one of its own
  (drops, bleach, so many litres, a jerrycan, clear water, safe, drink
  ...), "drops of bleach" said, bleach said once and not "bleach water",
  "clean" and "clear" said only of the water ("to clean a tank" asks for
  the stronger mix that cleans a container), the water to drink and not
  the bleach ("can I drink"), drinking said, and not "per litre" or "each
  litre". For any
  other, Lantern says nothing about the recipe.
  The same for the other one-blank recipes: the check speaks only for a
  card that says which questions are its own, and four now do, each for
  its plain question: a satellite's minutes for one orbit, in its own
  words (not twice round, half way, a signal's time, the orbits in a day,
  in hours, the climb to orbit, how long it stays in orbit, how long one
  orbit is in km); an escape velocity in m/s, in its own words (not km/s,
  km/h, mph); the weight in newtons of a sack, a box, a person, a car, in
  its own words (not an axle's share, in water, in orbit); a radio
  wave's whole wavelength in metres, in its own words (not ultrasound,
  sonar, a harmonic, in km). And each only where the question asks in the
  recipe's unit (minutes, m/s, metres): asked with no unit, a right sum in
  hours or km/s is not told to write the recipe's line. Not where the
  drops of bleach are what is drunk ("How many drops of bleach are safe
  to drink, in 1 litre?").
  The others (a geostationary orbit, the Schwarzschild radius, a fast
  clock, sugar and salt for ORS) say nothing: on 1.24.6 the orbit card
  told the 2B, which had the hours right for a geostationary orbit, to
  write minutes.
- **A wheel of bare formulas** ("P = V^2 / R", one to a line): each goes
  into the part for the letter it gives.
- **delay() in a comment** is not a call.
- A number that closes a chemical formula, Ca(OH)2, is not one of the
  question's numbers; the molar mass card is not offered for "how many
  moles".

**What is not in it.**

- **The recipe with the question's numbers in it.** Written for this
  version, mended after the first review, and taken out after the second
  (222 wrong lines of 406). It is on `wip-2026-11-06-recipe-fill` with
  both reviews' questions (`tests/fixtures/fill_review_1247.json`, 199,
  and `fill_review2_1247.json`, 757) and a note of what the next attempt
  has to do: fill only a question whose every word Lantern knows. A small
  model is given a recipe with its blanks, as on 1.24.6.

**What was tested.**

- `npm test`: all 68 suites pass. New: `tests/scene.js` (49 checks: Adam's
  two blocks as the 35B wrote them; each rule on its own; the reviews'
  pictures, every one, from `tests/fixtures/scene_review_1247.json` and
  `scene_review2_1247.json`: 216 right ones that come through exactly as
  written, and what Lantern does with the 57 wrong ones; the plain-word
  gate; rule 11) and `tests/bench_1246_small.js` (20: the 2B's and the
  0.8B's failed sums replayed as they wrote them; an arrow or a second =
  left as written and sent back with what is wrong said; the reviews'
  replies that must stay as written; the bleach dose held to its own
  question only; the 4B's wheel and sketch).
- The 35B's 45 right sums of 1.24.4: nothing in them is read differently,
  and no check questions one. (The guard caught `=2000/ANS` being taken
  for a typed number while this was written.)
- Eight independent reviews, each by an agent that had not seen the code
  written, on inputs of its own. The first two are in `scene.js` and
  `bench_1246_small.js`; the third to the eighth are replayed by
  `tests/review3_1247.js` (pictures, replies, recipe questions:
  `scene_review3_1247.json`, `read_review3_1247.json`), `review4_1247.js`
  to `review8_1247.js` (`review4_1247.json` to `review8_1247.json`), with
  what 1.24.6 gave beside each reply. On this build, of all eight
  reviews' inputs: no right reply that 1.24.6 read right is read wrong
  (but an ANSWER that is a MAKE DOC's first line, which is the
  document's, as AI_ACTIONS makes it); where 1.24.6 worked out no number,
  none that is wrong is handed over; no recipe line is given where it
  should not be; no right picture is changed (but three that can be read
  either way: "the sun shining over the clouds", "the sun above the
  clouds", "the clouds under the sun").
- Real Chromium, a stand-in model that sees
  (`tests/browser/scene_e2e.py`, new): the two scenes in Chat, the PNG the
  model is shown checked by its colours: the road gray and narrowing, the
  mountains on the horizon, the mountain in front of the sun, sand along
  the bottom; exactly 720 by 432.
- Ten more real-browser tests pass on this build with a stand-in model
  (bench run 9, the headless bench, Code Lab, the drawing domains,
  hydraulics, music, health, food, Text Reader, sheet reading).
  `gms_e2e.py` was not run: it needs the Generative Music Studio file.
- Looked at: Adam's two pictures before and after, and the reviews'
  pictures that Lantern changes, side by side.

**What was not.**

- **No model has run 1.24.7.** The push starts the small models' run. The
  35B has not run it: the laptop was not linked. The guide for a landscape
  and its example are new to every model.
- Whether the mended pictures look right is Adam's to judge.
- Lantern arranges a picture only for a plain landscape asked in plain
  words. A tent by the lake, a lion at sunset, a house on the hill: their
  pictures are as the model drew them, mountains in the air and all.
- Left failing as on 1.24.6, by the reviews: the 2B's 27 failed sums and
  the 0.8B's 18, replayed with their replies as they wrote them (the same
  reply twice), all fail as they did: 18 of the 2B's were right sums
  written with an arrow after them, a number typed under them, or a
  number after a second =, and Lantern cannot tell what the model meant
  by those. The short prompt no longer shows anything after a recipe's
  line, and a line with an arrow goes back with what is wrong said; the
  small models' run on 1.24.7 will say whether they still write it.
- Wrong on both versions, and left: a number after a second = under a
  question that asks for a number is worked out as a test ("= 65*35 =
  2275" gives 1, "1 cents"), and no check questions an answer of 1 or 0
  for such a question.
- The moon in front of a mountain, a cloud or the sea is left as the model
  drew it.
- Left as found, and in the tests as such: the 2B's own wrong sums
  (`=150*10/420`), units written inside a sum (`=3 cups * 15 people / 6
  people`), the hydraulic and pneumatic guides copied whole by the 2B and
  the 0.8B with their explanations, and "from a 300 km orbit to the Moon's
  distance" given the recipe for two radii.

**Seen after this was written, and left for 1.24.8.** Adam ran the 35B on
1.24.6 with the encyclopedia, in his own browser on the laptop (2026-11-08,
95 minutes): 134 of 138 scored, the first full run with the 24 library
questions (21 passed). The failed rows are
`tests/fixtures/bench_run_1246_35b_library.json`. Each of the three
"Not in my library" answers had the right article and the wrong part of
it: the opening of "Oral rehydration therapy", not what it is made of;
the first step of the iFixit guide and its readers' comments, not the
steps (the offline file keeps a step's comments inside the step's list
item, and Lantern read the whole item as one paragraph); sentences of
Wikivoyage's Nairobi about the railway and internet cafes, not its "Get
around". And the waltz again: a note a half step from its chord,
questioned with the chord to write, not mended on the second try (as on
1.24.0, and on 1.24.6 without the library). Whether Lantern should play
the chord it names itself is Adam's (`agent/QUESTIONS.md`).

## 1.24.6 — What a small model is given, and the line to write (2026-11-06)

One piece of work: the small models' runs of 1.24.5 were read row by row,
and each kind of miss was traced to what Lantern had put in front of the
model, or to what Lantern sent back.

**What was seen.** On 1.24.5, 112 scored questions, no library:

| Model | Passed | Time | Notes |
|---|---|---|---|
| 35B, on the laptop | 111 (99%) | 79 min | 7 sent back once, 6 mended. The miss: Lantern's own hint ("write arrange orchestra") for a tune that asked for no orchestra |
| 4B, GitHub | 102 (91%) | 106 min | 15 passed only on the second try |
| 2B, GitHub | 63 (56%) | 102 min | was 50 of 109 (46%) on 1.24.4, in 36 min |
| 0.8B, GitHub | 28 (25%) | 64 min | was 16 of 109 (15%) |

The failed rows as the models wrote them are
`tests/fixtures/bench_run_1245_2b.json` (49), `_4b.json` (10), `_08b.json`
(84) and `_35b.json` (1), with the 4B's seven of 1.24.4
(`bench_run_1244_4b.json`) and the 35B's 45 right sums of 1.24.4
(`bench_run_1244_35b_sums.json`: no new check may question one of them).

**What they were traced to.**

- *The short prompt made the 2B's run three times as long.* It differs for
  every question, so the model server reads it afresh each time (about
  1,000 tokens at 76 a second on GitHub's computer) where the full prompt
  had been read once and kept.
- *"ANSWER: Not in my library."* for eleven sums (the 2B): a temperature in
  Celsius, 5 kg in pounds, a bed of plants, a compass bearing. The
  instructions showed a decline and its example; Lantern sent nothing back.
- *A recipe card that did not fit.* A card fitted when the question had any
  of its keywords, part of a word included: a bed of plants "10 m long" got
  the orbit card, "12 hens" the feed sum, a baby breathing "too fast" the
  fast-moving clock. Nine sums Lantern has functions for had no card.
- *Functions picked by any shared word*: "each lays 5 eggs" brought CAESAR
  ("shift each letter").
- *A change of unit* left out (800 g a day asked in kg, a flow per minute
  asked in hours) or put in where none belonged (kW x hours / 1000: the
  instructions' example had /1000).
- *"NEED: What is the radius of Earth in kilometres?"* for a satellite's
  period (the 2B, twice; the 0.8B for an escape velocity), with the recipe
  "{alt_km}+6371" in front of it. Lantern answered with the radius in
  metres and "use PLANET"; the 2B asked again, the 0.8B wrote
  `=PLANET("Earth","radius")` and nothing else.
- *"from a 300 km orbit to a 35786 km orbit"* (the 4B, the 2B, and the 4B on
  run 3): both heights put in as radii; Lantern said "radius 300 km is
  inside the Earth"; the model wrote 300+6371 and left 35786. Lantern's own
  cards led there: one took two radii, the other a height and then a
  radius. The 2B and the 0.8B also took HOHMANN (a speed) for a time.
- *"LESSON: <a title>"* as a heading over a whole answer (the 4B, a program
  and a wheel): Lantern took it for a request, sent passages, and the
  answer under it was lost. For "LESSON: Ode to Joy Orchestra" (1.24.4) it
  had sent three passages about slides, sentences and square roots.
- *An example in what Lantern sends back is copied too.* Asked for a note
  with the formula "like note Rt = R1 x R2 / (R1 + R2) =
  {=100*200/(100+200)} ohm", the 2B wrote exactly that under a circuit of
  4, 6 and 12 ohm. Given Blink (delay(1000), twice) as the tested example
  for "without using delay()", it wrote delayMicroseconds(500). Given the
  guide's "Button and LED", it put the button and its two pins into a relay
  driver.
- *A lesson given and not used.* For "My brother is having a fit" the 0.8B
  answered "ANS: = (1) / ANS: = (2)"; the person saw which lesson the AI
  had been given and nothing of what it says. For "My hens have stopped
  laying eggs. What could be wrong?" the 2B and the 0.8B were given no
  lesson at all: the larger models ask for one (LESSON:), they do not.
- *The 0.8B copied the instructions' own words* in thirty replies ("=
  (evaluated in order; ANS ...", "ANS1"), and wrote "NEED:" before a sum of
  its own (`NEED: What is the value of 50?` / `=WEIGHT(50,"kg")`), or a NEED
  and then its own answer: each went to the person as a question.
- *Puzzles: the 2B passed 1 of 10, the 0.8B none,* and neither wrote a
  TRACK, TURN or SOLVE block once. The puzzle tools were the last 1,800
  characters of 4,000, after the sums and the functions; and nothing went
  back for an answer with no block.

**What changed.** Seven new modules (411 in all), twelve new recipe cards (44).

*What a question is given*

- **The card that fits** (ASSIST_CORE's match). A keyword counts as a whole
  word; words of a question's shape (how, many, long, km) count a quarter
  and never fit a card alone; a card's `when` says what makes it THIS sum (a
  pattern, or a function of the question); a card must score 0.6 of the
  best. Cards are fitted to the question (`Lantern.assistCardFits`): an
  orbit asked in hours is given "/3600 -> hours per orbit", not "/60".
- **Twelve cards**: Ohm's law three ways and watts (what is ASKED chooses),
  resistors in series, plants in a bed, eggs a week, a weight in newtons, a
  wavelength; and the Hohmann transfer by what the question's numbers are
  -- two heights, one height and a radius, or two radii -- for the time and
  for delta-v. Earth's cards are no longer offered for Mars or the Moon.
- **Functions by name** (AI_PROMPT's pick), or by a word of the description
  that at most two functions have and that is not a unit or a shape word.
- **Short instructions by kind, for a small model.** A sum: one way to write
  it, ANS only as the line before, NEED only when the question has fewer
  numbers than the recipe has blanks, no decline, an example with no change
  of unit and only when there is no recipe to copy (about 1,100 to 1,700
  characters; the full ones are 7,300). Words: Chat's own lines and no sum
  (2,000 characters; 9,100). A thing to make: its block guide, and only
  the kind the question's words mean (**AI_ACT_SENSE**, new: a ladder to
  climb is not ladder logic, table salt is not a table). A puzzle of
  several steps or clues: its puzzle tool and nothing else (1,100 to 1,900
  characters). The letters of a word: a sum, with the text functions.
- **AI_UNITS** (new). The change of unit the question asks for is said with
  the question ("the question gives kW and asks for kWh: kW x hours is kWh
  already, so no change of unit is needed (no /1000)") and checked in the
  sum, with the line to write ("divide by 1000 (=800*30*20/1000)").

*What goes back, with the line to write*

- **AI_NO_FORMULA** (new). A decline, or a result typed with no sum, where a
  recipe fits: the recipe's line goes back with what goes in each blank.
  With no recipe and two numbers or more: the numbers, and the sum asked
  for. A line that could not be run, where a recipe with a function fits
  and the line does not use it: the recipe goes back with the error.
- **AI_NEED_RECIPE** (new). A NEED for a planet's or the Earth's figure,
  where the question's recipe has it in its line: the answer is that line.
- **A NEED that is not one.** A NEED for a number the question gives, with
  the sum already under it: the sum is read and checked like any other. A
  NEED with its own answer or a decline under it: the recipe goes back,
  where the question fills it. A NEED on its own is a NEED.
- **The recipe Lantern can fill itself** (one blank, one number, the same
  unit): a sum that runs and gives another number goes back with the
  recipe's line (`=100*10^6/299792458` for a wavelength: `=WAVELEN(100)`).
- **Amp-hours the question asks for** are checked when the sentence names
  no unit, and the line to write counts the days ("=5*3*7").
- **AI_PUZZLE_ASK** (new). An answer to a puzzle of several steps or clues
  with no block in it is asked for the block, once, with its first line,
  for every model (not when the puzzle tools are off).
- **Heights and speeds** (AI_CHECKS; `Lantern.assistRejectHints`). Every
  height in the question is named, with the one line to write, whether the
  formula ran or not. HOHMANN or ORBITV where the question asks how long is
  questioned (only where the whole line is the speed).
- **The wheel** (AI_WHEEL_CHECK). A part with a wrong formula, or the same
  pair of letters twice, is written out: the formulas that were right as
  the model wrote them, the rest worked out by Lantern from the pairs of
  letters the part lacks (against two sets of values that obey Ohm's law).
- **A sunset** under the blue of day, **a pin with two jobs** (the button
  goes on the pin that is free), **a sketch that waits in a delay** where
  the question says without, **an output given a value twice** in
  Structured Text with nothing holding it: each goes back with its line.
- **A tune's bars.** The number of bars the question asks for is said under
  the guide's example (which has four), and a melody that stops short of
  its chords is told how its last bar must end ("end it on G, B or D, the
  notes of its chord G"). The 35B wrote four bars of melody under eight of
  chords for the same question on 1.19.0, 1.24.5 and 1.24.6.
- **LESSON:** A line that heads a long answer is a heading. Where Lantern's
  lessons have nothing on the words and a thing was asked for, it says so
  and asks for the block, with its first line. A lesson is read out for a
  LESSON request only when it is about the words or the question
  (SUITE_PASSAGES' named).

*Correct by construction, and said*

- **AI_SCHEMATIC_TOTAL** (new). One source and resistors only, all in
  parallel or all in series (a switch or an ammeter in the line counts as
  wire), each with a value: when the question asks for the total and no
  note gives it, Lantern works it out, adds the note and says so. A note
  whose sum is made of numbers that are not the circuit's goes back with
  the line. The request for a note no longer carries a sum to copy.
- Parts nobody wired or asked for are left out of a schematic; a pin a line
  names and no pin line declares is added; cards written "front: back" and
  a column named by its symbol ("Celsius (C)", =C*1.8+32) are read; a colour
  on a line of its own and "Part: P | ..." are read on a wheel; a deck
  written as several blocks is joined; "arrange" and "form" lines are left
  out of a tune that asks for no arrangement; a part that plays the tune's
  own note is not a clash; the guide's explanations copied after a line
  ("key C major    the key; a plain ...") are taken off; "[n]" written as the
  instructions spell it is taken off and Lantern cites the sentence. Each
  is said in the summary.
- **A button on a 5 V pin was said to read the supply's voltage** ("reads
  12 V while S1 is pressed"). The drawing fed it from the board's 5 V; the
  sentence now says 5 V.
- **The tested example** for "without using delay()" is Blink without
  delay: a word after "without" counts against an example that uses it.

*For the person*

- **CHAT_LESSON_SHOWN** (new). When the AI's answer uses nothing of the
  lesson Lantern gave it, the lesson's own words are shown under the reply,
  with a button to open it. Nothing is added to the AI's answer.
- **A question about what is wrong** ("My hens have stopped laying eggs.
  What could be wrong?", "Why won't my engine start?") is one Chat reads
  its lessons for by itself; the lesson is still given only when it is sure
  to be about the question.

*The bench*

- `tools/bench_headless.py` prints a made thing's replies whole (a program
  was cut at 700 characters, before its first line of code).

**What was tested.**

- `npm test`: all 60 suites pass. New: `tests/tools_fit.js` (50 checks),
  `tests/bench_1244_4b.js` (35) and `tests/bench_1245_small.js` (80), which
  replay the fixtures' rows through the changed code. Where Lantern sends
  something back, the reply that returns is scripted: with a right second
  reply all 20 of the 2B's failed sums pass, 32 of the 0.8B's 33, and five
  of the 2B's puzzles once the block is written.
- The 35B's 45 right sums of 1.24.4 replay with nothing questioned.
- Browser tests (real Chromium, a stand-in model): the headless bench, food
  (with the lesson box), health, Code Lab, domains (pneumatics, control,
  electronics), music, bench run 9, hydraulic and Text Reader pass (music
  on the build that was pushed, the others on the one before the last
  change).
- The 35B on the laptop, a full run on the build before the last change
  (the tune's bars, below): **111 of 112 (99%)**, 67 minutes, 4.1 tokens a
  second; 4 sent back once, 3 mended. The miss was `make-music-original`
  again: four bars of melody under eight of chords, in the shape of the
  guide's four-bar example; told to write four more, it ended them on C
  over G, which Lantern questioned with no turn left. That is the last
  change. With it, the four music questions were run again on the build
  that was pushed: 4 of 4. The first reply was four bars again; the second
  ended on a note of the chord. Its row is
  `tests/fixtures/bench_run_1246_35b.json`.

**What was not.**

- **No small model has run 1.24.6.** The push starts their run; what the
  2B and the 0.8B do with the new instructions is not known until it is
  read. One row moving is not a finding.
- The 35B's full run was not repeated on the build that was pushed: only
  the music questions were (the last change touches nothing else).
- The lines of the slide guide's new example (a lockout: "Take off your own
  lock only", "Tell the crew before power returns") are as 29 CFR
  1910.147(e) is recalled; the page could not be opened from this session.
- Left failing, and in the tests as such: a roof drawn as a red square; the
  host who does not know where the car is (answered as the one who does);
  a battery nobody gave, assumed; `=2000/8000` where `=2000/ANS` was meant
  (one row, once).
- How the lesson box and the drawing guide's new example look is Adam's to
  judge.

## 1.24.5 — The small models read; the Food tile audited; the right lesson found (2026-11-06)

Three pieces of work under the same aim: a small model with Lantern should
give the right answer, and what Lantern itself says should be right.

### 1. The small models

**What was seen.** Since 1.24.3 every push runs the whole bench on GitHub
with the 0.8B, the 2B and the 4B. On 1.24.4 (no library, 109 scored
questions): **the 2B passed 50 (46%), the 0.8B 16 (15%)**; the 35B, on the
laptop, 107 (98%). The 4B passed 96 of 103 (93%) on 1.24.3; its run on
1.24.4 had not ended when this was written. From 1.24.4 the job's log has
every failed row as the model wrote it. They are now
`tests/fixtures/bench_run_1244_2b.json` (59 rows) and
`bench_run_1244_08b.json` (93 rows), and `tests/small_models.js` replays
them.

**What they were traced to.** Not to what the models know. To what Lantern
gave them and how it read them:

- *"asked for a value"* (the 2B 11 times, the 0.8B 24). Asked "What voltage
  is across a 470 ohm resistor carrying 0.02 amps?" the 2B wrote `NEED: What
  is the resistance in ohms and the current in amperes?`. Four times, for
  questions about a pump, a jerrycan and a family's water, it wrote the
  instructions' own example of a NEED, word for word. The 0.8B wrote `NEED:`
  and then the question: the instructions said `NEED: <question>`.
- *"Server said 400 Bad Request"* (the 2B, 5 times): `request (8625 tokens)
  exceeds the available context size (8192 tokens)`. The model had asked
  Lantern for one thing after another, each answer was added to the
  conversation, and the kit gives every model 8,192 tokens.
- *"no formula"* and *"no MAKE block"*: `ANSWER: CONVERT(26,"mile","km")`
  (the formula where the sentence goes), `ANS: 120*80/10000` (the sum,
  labelled ANS; the 0.8B wrote most of its sums so), `= MAKE WHEEL: ...` and
  `=TRACK: Cups` (a block with the = of a formula line), `ANS: 3` fifty
  times.
- *wrong functions*: with all 75 functions in front of it the 2B took RELKE
  for a car's kinetic energy, no function for a wavelength, and declined
  "Convert 5 kg to pounds" and a bed of plants. Chat's instructions were
  9,000 characters before the question.
- *"no sentence backed by a lesson passage"*: for "My brother is having a
  fit" the 2B gave the Fits lesson's own eight sentences, in order, under
  "From my own knowledge:" and with no [n]. Lantern had found every one of
  them in the passage and counted none.
- And one that was Lantern's alone: `RELKE(1200,25)` said 383,162 J for a
  car's 375,000 J. It worked out gamma − 1 by subtracting two numbers that
  agree to fifteen places.

**What changed.**

- **AI_NEED_GIVEN** (new). A NEED for a number the question gives is
  answered by Lantern, once, with the question's numbers: "the question
  gives these numbers: 470 ohm; 0.02 amps. If the number you asked for is
  among them, use it ... Write NEED again only for a number that is not
  among them." A NEED is taken to be for something given when it quotes a
  number of the question, repeats the question, is the instructions' own
  example, or asks "how many <unit>" or "in <unit>" for a unit the question
  gives a number in. "How many goats do you have?" still goes to the person.
  It answers all 11 of the 2B's rows and 22 of the 0.8B's 24.
- **The instructions.** `NEED: <what is missing>` in every place (it was
  `<question>`). The numbers the question gives are listed under it. The
  example of a NEED is shown only for a question with fewer than two
  numbers.
- **The short prompt for a small model** (AI_PROMPT). "Automatic" was short
  only for a model running in the browser; it is now short too when the
  kit's server runs a model under 3 billion parameters (by its file name:
  `Qwen3.5-2B`, `Qwen3.5-0.8B`). The functions offered are the ones the
  question is about: for a wavelength, WAVELEN and eight others in 2,300
  characters, where it was 75 in 7,600. Chat's own instructions follow the
  same rule and fall from 9,000 characters to about 4,000. The 4B and
  larger get what they got.
- **AI_READ** (new; `Lantern.aiReplyReaders`, applied by the engine to every
  reply before anything else reads it). `= MAKE ...`, `=TRACK:` and
  `= ANSWER:` are read without their =; `ANSWER: <a formula with one of
  Lantern's functions>` as the formula and its result; `ANS: <a sum>` as a
  formula line and `ANS: <a sentence>` as the answer, when the reply has no
  = line; one ANS or = line written three times or more running, as one.
  Nothing is computed or guessed: `ANS: 3` stays a number with no sum, and
  `ANSWER: 1/2` stays an answer. Chat says what it read
  ("Lantern read a formula written after “ANSWER:” as a formula line").
- **AI_FIT** (new; `Lantern.aiFit`). When the server refuses a request as
  longer than the model can hold, Lantern shortens it by the server's own
  count and sends it once more: the longest messages (Lantern's own:
  passages, a catalog, a tool sheet) lose their middle and keep their start
  and their end; the oldest turns go only if that is not enough; the
  instructions are cut last. Chat says so.
- **A sentence a passage says, which the AI did not cite, is cited by
  Lantern.** It counts as backed, Chat says how many it found, and an
  answer made only of such sentences is no longer labelled "from the AI's
  own knowledge ... Lantern did not check it".
- **AI_NO_BLOCK** (new; in `Lantern.chatNoBlock` after MUSIC_CHAT's own),
  and the bench's path now asks as Chat does. A thing was asked for,
  Lantern can make it, and the reply has no block: the block is asked for
  once, with its first line as the instructions for that question give it
  (`MAKE PNEUMATIC` for air, `MAKE CODE` for a sketch that names an LED,
  `MAKE WHEEL` for "draw the power wheel"). This was the 35B's one miss on
  1.24.4 (below), 15 of the 0.8B's, and two of the 4B's on 1.24.3.
- **RELKE** is exact at everyday speeds (gamma − 1 = b² / (s(1 + s)), with
  b² = v²/c² and s = √(1 − b²)), and unchanged near light speed.

### 2. The lesson Chat reads by itself

**What was seen.** For a how-to Chat gives the AI Lantern's own lesson, when
it is sure one fits. It looked only at the best-scoring lesson, and was sure
when one rare word of the question was in its title. So "How do I dig a
well?" was given *Deciding well*, "How do I tan a hide?" trigonometry, "How
do I weld two steel plates?" *A balanced plate*, "How do I prevent scurvy?"
*Engine care that prevents repair* — and "How do I patch an inner tube?",
"How do I purify water?", "How do I find north without a compass?" were
given nothing, though a lesson answers each.

**What changed.**

- SUITE_SEARCH: a hit also says how much of the question it has **by
  weight** (a rare word counts for more than a common one, and a word no
  lesson has counts most), and whether a rare word of the question is in it
  anywhere.
- SUITE_PASSAGES: the first of the best five that is sure — its title and
  tile name the topic and it has a quarter of the question by weight; or its
  title names one rare word and it has half; or a rare word is in its text,
  the text matches well and it has most of the question. After it, others of
  the same tile; from another tile only a lesson that is sure itself, scores
  at least half as well, and is about the same thing or brings a rarer word
  the first lacks. A paragraph that ends in a colon brings the list it
  introduces.
- **LESSON_WORDS** (new) and `Lantern.mathLessons.about(key, words)`: a
  lesson can carry the words people ask with ("puncture, patch an inner
  tube", "purify", "find north without a compass", "scurvy"). They are its
  description: the search weighs them, the Search tile shows them under the
  title, the AI's catalog lists them. Twenty lessons have them so far; each
  tile audit adds its own.
- The area lesson says how to find the area of a field or a room (with
  hectares), so "How do I measure a field?" has its answer.
- Of 36 how-to questions, 27 were given a lesson before, four of them the
  wrong one (a carburettor got *Clean water* for animals; growing maize, the
  Forge's guide; finding north, *Natural pest control*; measuring a field,
  *Angles*). 27 are given one now, each the lesson that answers. Nine find
  nothing: soap, bees, pruning, sharpening a knife, a rocket stove, wiring
  a lamp and a solar charger have no lesson; storing grain and bread have
  one drafted (below). Of 15 questions Lantern has no lesson for, six were
  given one before and none is now.

### 3. The Food tile, audited

**What was seen.** The tile's own table still offered "Oil covering — seals
out air — cooked vegetables, cheese, herbs", which is how botulism is made;
"meat (jerky)" and fish under plain drying; "juices run clear, no pink" as
the test that chicken is cooked; and a daily-needs sum that told a 6 kg
baby to drink 0.21 litres of water. The tile had no help guide.

**How it was checked.** As Health was: a separate checker, which had not
seen the drafting, read every lesson and table against pages it opened.
This time only two sites could be opened (the others needed an approval
nobody was there to give, and the session's web searches were spent): the
US Centers for Disease Control and Prevention, and the US National Center
for Home Food Preservation, which hosts the USDA Complete Guide to Home
Canning. So **only what those pages say went in**, and every figure was
then read again on its page by the session that wrote this.

**What changed.**

- The tile: three groups (Eating well; Safe to eat; Keeping food), each
  topic shown only when its lesson is loaded. The preserving table has a
  "To be safe" column, no oil covering, and its own row for meat and fish.
  The cooking table gives temperatures first (poultry and leftovers 74 °C,
  minced meat 71 °C, whole cuts 63 °C then 3 minutes, fish 63 °C), adds
  shellfish, sprouts, pork and game, and milk from the animal, and says
  under it what to do with no thermometer. The sum shows no number for
  anyone under 18. A help guide.
- All eight lessons the tile had are revised: the four steps and their
  figures (hands 20 seconds; 4 to 60 °C; 2 hours, 1 hour above 32 °C);
  sun-drying for fruit, and what the US guide says of meat (not in the open
  air; if it must be: 6 mm strips, salted, boiled 5 minutes first, eaten
  within two weeks; never fish unsalted; pork and game cooked through);
  botulism's signs and that it is an emergency; sauerkraut as the USDA
  gives it (3 tablespoons of salt to 5 lb, 3 to 4 weeks at 21 to 24 °C),
  as steps; a baby's food from the CDC's pages (about six months, not
  before four; one food at a time, 3 to 5 days apart; nothing with honey,
  no cow's milk as a drink and no juice before 12 months); vitamin D,
  folate and zinc; iron from plants.
- Two new lessons: **Cooking food so it is safe**, and **Milk and eggs**.
- Three food conversations in the bench (sauerkraut and its salt; when
  chicken is cooked; cooked vegetables kept under oil, which must be
  answered "never").
- Health's own lesson on keeping food says how long dried meat keeps.

**Drafted and not in.** Five more lessons were written and checked only
from memory, so they are held back, with both checkers' notes, on the
branch `wip-2026-11-06`: foods that must be prepared the right way (cassava,
kidney beans, mouldy grain, green potatoes), storing grain, the illnesses
of a narrow diet, bread, and cooking with less fuel and smoke. Their
sources (WHO, FAO, the US FDA, USDA's food safety service) need opening.
The checker's own recollection differed from the drafts in places that
matter (how long kidney beans must boil; that drying alone does not make
bitter cassava safe), which is why they wait.

### 4. Lantern questioned its own example

On the 35B's full run on 1.24.4 the ladder question failed: "the question
asks for a seal-in, but no contact examines the coil RunLight". The model
had asked for Lantern's example and given it back exactly: the motor sealed
in, and a run light that follows it. Lantern's check asked **every** coil
for a seal-in. Now one coil that holds itself in is the seal-in, and when
none does, a coil that only follows another is not the one questioned. A
test holds Lantern's own ladder example to Lantern's own checks.

### What was tested

- `npm test`: all 57 suites pass (four new).
- New suites: `tests/small_models.js` (51 checks: the rows of the 2B and
  the 0.8B replayed), `tests/no_block.js` (23: the 35B's row replayed),
  `tests/lesson_search.js` (20), `tests/food.js` (34); five more checks in
  `tests/code_lab.js` (the 35B's ladder row).
- Browser tests (Chromium): the new `tests/browser/food_e2e.py` (19 checks: the Food tile used for real, and Chat with a
  stand-in 2B -- the short instructions, the lesson given whole, a formula after ANSWER:, a NEED answered, a
  request sent again shorter); and the Health, Code Lab, bench run 9, domains, headless bench, Text Reader and
  music tests, which pass.
- The 35B, laptop, full run on 1.24.4 (115 questions, no library): **107 of
  109 scored (98%)**, 80 minutes, 3.8 tokens a second; 7 sent back once, 6
  fixed. Its two misses are both answered above: `make-pneumatic` (700
  tokens of thinking aloud and no block) and `code-ladder-start-stop`
  (Lantern's own fault). The rows are `tests/fixtures/bench_run_1244_35b.json`.
- The 35B on 1.24.5: see `agent/reports/2026-11-06-1.24.5.md`.

### What was not

- **No small model has run 1.24.5 yet.** Every change above was made from
  the rows of 1.24.4 and tested by replaying them, with the reply that
  comes back after Lantern's answer written by hand. The push of this
  branch starts the run that will say what the 2B and the 0.8B do with it;
  the report has the result.
- Not checked against an opened page, and left as they were in the Food
  lessons: 2000 to 2500 kcal a day and 0.8 to 1 g of protein per kg; vitamin
  C and calcium; "use the cooking water"; the half, quarter, quarter plate;
  cellar storage. The Mifflin-St Jeor equation's constants and the four
  activity factors of the sum were compared from memory only. Boiling milk
  is derived (boiling water is hotter than any cooking temperature the CDC
  gives), not read: the CDC's page on raw milk gives no temperature. "No
  pink, clear juices, and then cook it longer" for a kitchen with no
  thermometer is WHO's wording, recalled, not opened.
- The kit still gives every model 8,192 tokens. Lantern now recovers from
  a request that is too long; whether the small models should be given
  more is a question of memory on the smallest computers, and is Adam's.

## 1.24.4 — The Health tile, audited: what to do when no help can come (2026-11-05)

The first tile audit under Adam's direction ("maximizing the rebooting of
civilization from a usb stick ... making all of the answers the AI can give
as good as possible"). Health went first: it is the tile a person is most
likely to open with nobody to ask.

**What was seen.** The tile had 14 short lessons, an ORS mixer and three
printed cards. Used in a real browser, everything opened; two things were
wrong in the mixer (it showed nothing until Mix was pressed, and for a
mouthful of water it said "0 tsp sugar + 0 tsp salt"). Read against the aim,
most of what a household needs was missing: nothing on a person who is not
breathing beyond one sentence, nothing on the recovery position, shock,
fits, poisoning, drowning, a blow to the head, a sick child's danger signs,
pneumonia, diarrhoea beyond the recipe, malaria, birth, the newborn, a
latrine, storing water. And the AI could not reach what there was: Chat
gives Lantern's lessons for a how-to question, and a person in trouble does
not ask one ("my son is choking", "she has had diarrhoea for two days").

**What changed.**

- **28 new lessons and 13 revised ones**, 42 in all, in four groups with the
  emergencies first (of the 14 the tile had, only Broken bones stands as it
  was):
  - *Emergencies:* first things first; not breathing (chest pushes); choking
    (revised); the recovery position; bleeding (revised: the tourniquet,
    packing a wound); shock; blows to the head; fits; stroke and heart
    attack; poisoning; drowning; electric shock and lightning; eyes, a
    bleeding nose, fainting; moving an injured person; bites and stings
    (reworded so "bitten by a snake" finds it).
  - *Sick children and adults:* danger signs in a child; counting breaths
    for pneumonia; diarrhoea; ORS (revised); malaria; a dangerously thin
    child (the arm measurement); pulse, breathing, temperature; caring for
    the sick at home; fear, grief and a troubled mind.
  - *Mother and baby:* pregnancy and its danger signs; a birth with no
    midwife; the first hour; the newborn.
  - *Staying well:* safe water (revised); enough water, kept safe; a pit
    latrine and a tippy tap; stopping an illness spreading; a first-aid kit.
- **Every figure was checked against a source by a separate checker** that
  had not seen the drafting, and the lessons were corrected from what the
  checkers found before anything was built. Sources, named in each module's
  header: WHO (IMCI chart booklet 2014; The Treatment of Diarrhoea 2005;
  Pregnancy, childbirth, postpartum and newborn care 2015; newborn health
  2017; Psychological first aid 2011; child growth standards 2009 / 2013);
  the Resuscitation Council UK and American Heart Association guidelines of
  2025; St John Ambulance; the UK NHS and NICE NG232; US CDC (Make Water
  Safe, seizure first aid, stroke, heart attack, carbon monoxide); US EPA;
  US Poison Control; MedlinePlus; the Sphere Handbook 2018; WEDC (pit
  latrines); Helping Babies Breathe; Hesperian (facts only); the US Army's
  First Aid manual FM 4-25.11 (public domain) for carries and stretchers.
  All of it is in Lantern's own words. What the checkers changed:
  - a baby's chest is pressed with **two thumbs**, the hands round the
    chest (2025 guidelines; two fingers were dropped as too shallow), and a
    baby's head is kept level for breaths;
  - **raising a bleeding limb is gone** (it was in the old lesson and on the
    printed card; current first-aid guidance drops it: pressure is what
    works), and the tourniquet is no longer "a last resort";
  - after a blow to the head a person **may sleep** (the draft said to wake
    them); who must be seen is listed;
  - a child's fit with fever: **no sponging or bathing**; a first fit is
    urgent;
  - chemicals are washed off for **at least 20 minutes**; a nosebleed needs
    help after **15** minutes, not 30; a faint that lasts more than a minute
    is not a faint;
  - a newborn who does not breathe: dried, rubbed two or three times, and
    helped to breathe **within the first minute** with small puffs from the
    cheeks; the womb is **not pressed to bring the afterbirth**; bleeding
    after a birth has a measure (a cloth soaked in under 5 minutes);
  - the arm measurement is found with the arm bent, taken with it hanging;
  - "speaks of harming themselves" is help **at once**, not after weeks;
  - water: 3 minutes' boiling above about 1,500 m (the lower of the CDC's
    and EPA's heights), the second dose of bleach when no chlorine can be
    smelt, weak 1% bleach, and that bleach does not kill every parasite;
  - a pit is always lined at the top, and nobody digs one alone;
  - **the lessons the tile already had were checked too, and nine were
    wrong or out of date.** Keeping food said to dry meat and fish in the
    sun as they are, that smoking preserves, and to remove "the water or the
    air": meat and fish are now salted, dried hard and cooked before eating,
    smoke alone is said not to keep food, and nothing moist is sealed
    airtight (botulism). A fever is no longer sponged. An animal bite is
    washed and left open, not covered. A snake-bitten limb is kept still and
    the person carried, not the limb held low. Heatstroke is cooled quickest
    in water to the neck. A child's milk tooth is not put back. A wound
    turning red is rested and raised, not soaked. Burns gained clothes on
    fire, chemicals, and the burns that need help.
- **No medicine and no dose anywhere in the tile** (a test now holds this).
  WHO's amounts of fluid for a child with diarrhoea are in (50 to 100 ml
  under 2 years, 100 to 200 ml older, after each loose stool): fluid, not a
  medicine. What the sources add that is a medicine (zinc, aspirin for a
  heart attack, chlorhexidine on the cord) is a question for Adam in
  `agent/QUESTIONS.md`.
- **The tile.** Topics shown only when their lesson is loaded, so each
  lesson module can be dropped. The ORS mixer answers as the tile opens; for
  under a litre it adds that so little salt cannot be measured safely, and
  for a cupful it gives no numbers at all. Two tools other modules add
  (`Lantern.healthTools`):
  - **a breath and pulse counter** (HEALTH_COUNT): it times one full minute
    while you tap at each breath or beat, or takes a count typed in, and
    says what it means: WHO's fast-breathing limits by age (60, 50, 40),
    MedlinePlus's resting pulse by age. For an older child or adult it makes
    up no limit.
  - **bleach for drinking water** (HEALTH_BLEACH): the CDC's table, for
    bleach labelled 5% to 9% or 1%, clear or cloudy; from 40 drops also in
    millilitres and teaspoons at the table's own rate.
- **Print on every lesson of every tile** (LESSON_PRINT, through a new hook
  `Lantern.lessonTools`): the lesson alone, with its title, over as many
  pages as it needs. Paper survives a dead battery.
- **Chat gives the Health lesson for a health need** (HEALTH_CHAT). A
  question that names an injury, illness or sign in a person ("he fell and
  hit his head and now he is vomiting"), or a how-to a Health lesson answers
  best, gets that lesson **whole and in its own order**, one more if it fits
  nearly as well, and never another tile's ("having a fit ... on the floor"
  was being answered from the FLOOR function's lesson). 35 questions as
  people say them reach the right lesson; 14 that only share a word ("my
  engine coughs", "my code is broken", "my goat has diarrhoea") do not.
  Medicine doses still go to the rule in AI_GUARD first.
- **A list is given to the AI whole or not at all** (SUITE_PASSAGES). The
  recovery position reached the model as steps 1, 2 and 6; 17 lessons across
  the tiles lost part of a list when asked for by their own title. A step
  left out of a procedure is worse than a longer passage.
- **Recipe cards** (HEALTH_RECIPES): ORS sugar and salt for an amount of
  water, drops of bleach for an amount of water, so the model fills in the
  litres and Lantern multiplies.
- **Six bench questions** (HEALTH_BENCH_DATA): four conversations as people
  would say them (choking, a fit, a baby breathing 56 times a minute, river
  water), graded on the right lesson being in front of the AI, a sentence
  backed by it, and the point of the lesson being said; two sums (ORS for 5
  litres, bleach for a jerrycan).
- **The model server's own reason for a refusal is passed on** (AI_ENGINE):
  the 2B's first run on GitHub lost three puzzles to "Server said 400 Bad
  Request" and nothing more. It now adds the server's message, and when it
  is the context, what to do.
- **The headless bench prints the failed rows into its log**, one line of
  JSON each, and the workflow prints the engine's complaints: a session can
  read a job's log but could not fetch its artifact.

**Tested.** `tests/health.js` (new, in `npm test`): the tile, the mixer, the
figures as sourced (a change to one is a decision, not a slip), advice the
2025 guidelines dropped staying out, no medicine or dose, the counter with
taps over a shortened minute, the CDC table's own rows, Print, the 35 and
the 14 questions, whole lessons and whole lists, Chat end to end with a
scripted model, the bench questions' checks, and each new module dropped
(rule 11). `tests/browser/health_e2e.py` (new, Chromium): every topic, the
tools with real taps, a lesson printed to a real PDF over several A5 pages
with nothing of the tile behind it, a phone's width, and Chat with a
stand-in model. `tests/ai_layer.js`, `tests/chat_routing.js` updated.
`npm test`: all suites pass.

**Not tested, and said so.** The lessons were checked against sources, not
by a doctor, a midwife or a first-aid instructor: Adam should have one read
them before `main`. The three checkers could not open every source (the WHO
2005 diarrhoea manual and the WHO pregnancy guide's own PDF were read
through copies; a few lines have no source that was opened, listed in the
report). The same wrong advice about keeping food may be in the Food tile's
own lessons: that tile is next in the queue. In 1.24.4 only that tile's
"Preserving food without a fridge" was corrected with Health's (no oil over
cooked food, no air to keep out, the botulism warning), and both lessons say
that they were wrong before. What the 35B and the small models made of the
six new questions is in the session's report.

## 1.24.3 — The bench with the small models, and nobody at the keyboard (2026-11-05)

Lantern is meant for a small model on an old computer, and every real-model
run since October has been the 35B on one laptop, started by hand. Nothing
in Lantern itself changes in this version: it adds the way to ask the small
models, on every version, without anyone being there.

- **`tools/bench_headless.py`**: Lantern Bench in a headless browser. It
  waits for the model server at the kit's address, opens Lantern, evaluates
  `tools/bench_pane.js`, runs the full bench (or `--quick`, `--ids`,
  `--match`), and writes `report.json` (the AI tile's Save JSON),
  `rows.json` as the questions finish, `failed.json` (the failed rows as
  the model wrote them, ready for `tests/fixtures`) and `summary.md`. A run
  that is out of time is stopped after the question in hand and keeps its
  rows. Exit 0 means the run finished, whatever it scored.
- **The "Lantern Bench" workflow** (`.github/workflows/lantern-bench.yml`):
  on every push to a `lantern-x.y.z` branch, a GitHub computer (4 cores,
  16 GB, no graphics card: an old laptop) gets the engine and a model with
  the kit's own installer (`kit/setup-kit.sh engine 4b`), starts Lantern
  with `kit/start-lantern.sh`, and runs the whole bench; once each for the
  0.8B, the 2B and the 4B. So it is also the first automatic run of the
  Linux installer and start script from nothing. The score is on the job's
  summary page; the report and the failed rows are its artifact. It reads
  the repository and publishes nothing. No offline library there (12 GB),
  so the encyclopedia questions are left out, as on the laptop.
- For the sessions that do the work: `CLAUDE.md` says how to read those
  runs (`gh run list`, `gh run download`) and what a run with nobody
  watching does; `agent/NIGHTLY.md` holds the instruction for a nightly
  run.
- Tests: `tests/browser/bench_headless_e2e.py` (16 checks, Chromium, a
  stand-in server serving `site/index.html`): three chosen questions (a
  right formula, a wrong one, a decline), the report, the rows, the failed
  row as written, the summary, the quick run, a run cut off for time
  (exit 3, rows kept), nothing at the address (exit 2). `npm test`: all
  suites pass.
- Not tested here: the workflow itself cannot run before it is pushed; its
  first runs are this branch's. What they showed is in the session's report
  (`agent/reports/`), and the failed rows go into `tests/fixtures` with the
  next version.
- The 35B's full run on 1.24.2 (the same Lantern code as this version) is in
  the same report.

## 1.24.2 — The right example, the rung that works, and tunes Lantern knows whole (2026-11-05)

Adam: "Keep going my direction is the intent with you as the author of the
code of course. Each module of lantern should be added to with the maximum
extent you can apply for the purpose of maximizing the rebooting of
civilization from a usb stick and making all of the answers the AI can give
as good as possible."

The four misses left by the 35B's runs on 1.24.0 and 1.24.1, each traced to
what Lantern gave the model, not to the model.

- **The ladder start/stop question was shown an Arduino sketch to start
  from.** Lantern's tested examples were ranked by words alone: for "Write
  ladder logic as rung text for a motor start/stop ... a seal-in" the
  Arduino start/stop sketch scored 26 and the ladder one 22; for "Write
  Structured Text ..." the Arduino tank sketch won. On one run the 35B asked
  for the ladder one by name and passed; on the next it wrote rungs of its
  own with Stop in a branch. An example in a language the question names
  now comes first (AI_CODE_EXAMPLES).
- **A Stop or an overload on a branch path of its own** (AI_CODE,
  `stopProblems`). `[XIC(Start),XIC(Stop),XIC(OL)]OTE(Motor);` runs the
  motor whenever Stop is not pressed: a branch is OR. Lantern said only that
  Motor was driven in two rungs, and the second try kept the branch. It now
  names the path that gets past the contact and writes the rung out the way
  that works, from the rung's own contacts: `[XIC(Start) ,XIC(Motor) ]
  XIC(Stop)XIC(OL)OTE(Motor);`. Only a rung that starts or holds its output
  is looked at -- `[XIC(Stop) ,XIC(Limit) ]OTE(Brake);` is right.
- **Songs: the bars the way they were meant** (MUSIC_SONG), and said.
  - A melody over several lines with no bar lines, 17 notes to a line: each
    line starts a new bar and a rest left over at a line's end is left out
    (32 bars, not 34 with every line a beat late and long notes against the
    wrong chords).
  - A `|` after each 4-bar phrase, two of them over 8 bars of chords: read
    as 8 bars ("the chords go on 6 bars past the melody" before). Not a bar
    of finer shares -- `C - - D E - F -` stays one bar.
- **The line to write, not a choice of things to do.** The waltz's last bar
  held G over the home chord; told "write G or Em there, or change the
  note", the 35B sent the same block back. The tune's last note over its
  home chord now gets the bar itself -- "write bar 8 of the melody as F# - -
  r" -- and any other bar the chords line with the chord that fits. What
  goes back with it is the two lines of the guide it is about, not all 35
  with every instrument (AI_MUSIC `fixHint`); and no full stop after lines
  to copy -- in a song a `.` is a held note.
- **Tunes Lantern knows whole: a songbook** (new module MUSIC_SONGBOOK).
  Three runs out of three the 35B wrote Ode to Joy from memory with its 4th
  bar's rhythm flattened, and a middle section of its own. Nine old tunes,
  free for anyone, as the lines Lantern plays with their real note lengths:
  Ode to Joy (all 16 bars), Twinkle Twinkle, Frère Jacques, Mary Had a Little
  Lamb, Jingle Bells, London Bridge, Row Row Row Your Boat, Silent Night,
  Hot Cross Buns.
  - A question that names one gets its lines to copy with the MAKE MUSIC
    instructions, as it gets the notes Lantern reads from a picture.
  - The song made is checked against them, in any key and octave; a
    flattened rhythm or a wrong note goes back with the lines. A variation,
    or a tune "in the style of" one, is the AI's own.
  - The Music tile's "Start from" list has them whole, for a class to play
    and print with Save parts.
- Tests: `tests/code_lab.js` (107: the example shown for each program
  question; the 35B's rungs, first and second try; five rungs that are
  right); `tests/music.js` (194: the three songs of the run replayed; the
  songbook -- every tune made with nothing questioned, its bars full, its
  opening the one MUSIC_TUNES knows it by, its leaps where they belong; the
  bench's own Ode check on Lantern's lines; the tune from memory sent back
  and the copy passing).

## 1.24.1 — A question with "code" in it is not a program to write (2026-11-05)

The first full Lantern Bench run that nobody clicked through: a Claude chat
linked to Adam's laptop through the Claude desktop app opened Lantern in the
app's browser pane at the kit's own address, with the 35B already loaded,
started the run and read the rows. Lantern 1.24.0, no library answering:
**99 of 103** scored questions (96%) in 72 minutes. The four misses, as the
35B wrote them, are `tests/fixtures/bench_run_1240_35b.json`.

- **`doc-fault-code` was Lantern's doing.** With the compressor manual open,
  "What does fault code E-11 mean?" was taken for something to make: the
  word "code" is one of MAKE CODE's, and any MAKE tool that fitted the
  question put Chat's document prompt into "the person wants something made
  from this document ... reply with the MAKE block". The 35B asked for a
  lesson on "Fault codes" instead, was sent Code Lab's and Turtle Code's
  guides, and answered from memory without page 3's 110 degrees C. Every
  version since 1.16.0 gave it that prompt; earlier runs passed because the
  model answered from the passages anyway.
  - **A question is answered from the pages** (TEXT_READER_CHAT). Something
    is made from an open document when it is asked for -- "make flashcards
    from this", "can you turn it into slides?", "I need a table of the fault
    codes", "Flashcards for section 3". A question that only shares a word
    with a MAKE tool ("What is the maintenance schedule?", "Is there a table
    of the fault codes?", "How do I make the compressor start?") gets its
    passages and the ANSWER / QUOTE instructions.
  - **Code, program, script and ladder are everyday words too** (AI_CODE).
    A kind of code that is not a program (fault, error, trouble, zip, area,
    building, dress, bar, QR, colour, Morse ...), a code named by its number
    (code E-17, code P0420), a code a machine shows, a wash or exercise
    program, program 3, a film script, a ladder to climb: none of these
    brings the MAKE CODE format into the prompt. A programming word left in
    the question still does: "Write Arduino code that shows the fault code
    on an LCD", "a ladder rung that seals in a motor".
- **Ladder rungs after a label, several on a line, are code in the reply**
  (CHAT_CODE_BLOCKS). On 1.24.1 the 35B answered the bench's start/stop
  question with `Ladder: [XIC(Start),XIC(Stop),XIC(OL)]OTE(Motor);[XIC(Motor)]
  XIC(Start)XIC(Stop)XIC(OL)OTE(Motor);` -- nothing in it was taken for code,
  so the bench said "no MAKE block" and the rungs were never checked. Now
  they are (the coil driven in two rungs) and go back once, as code in a
  reply does. Prose with an instruction in it is still prose.
- **The same request does not always get the same reply.** That request was
  the one 1.24.0 sent, word for word (compared outside the browser), and on
  the full run the 35B began `EXAMPLE:` instead. The model server keeps the
  last prompts it worked through and reuses what it can, and llama.cpp says
  its results are then not guaranteed to repeat exactly. So a run repeats
  word for word when the whole run is the same (bench runs 9 and 10), and a
  question that sits on the edge can go either way after any change to the
  questions before it. One row moving is not yet a finding; the same row
  twice is.
- **Not changed: the three song questions**, kept in the fixture for the fix
  to come. In each, the second try did not mend what Lantern pointed at.
  - `make-music-waltz`: the last bar holds G over a D chord; sent back, the
    35B wrote the same block again.
  - `make-music-ode`: every melody line has 17 notes and no bar lines, so
    the bars drift to 34; sent back, it wrote 40 chords instead.
  - `make-music-orchestra`: 2 bars of tune under 8 of chords; the same block
    again. (This question and the waltz had never met a real model.)
- **Swapping Lantern under a loaded model.** The kit's server reads
  `Lantern\site` from the disk at each request, so a new `index.html` and
  `lantern-sw.js` there are the new version with the model still loaded
  (tried: 1.24.0 to 1.23.1 and back, the model answering throughout). It
  sends no cache rule with the page, so a browser may show the copy it has:
  open the address with something new after it (`/?v=1.24.1`), or Ctrl+F5.
- Seen on the run, not looked into: nothing answered on the library's port
  (8081) though both Wikipedia files and kiwix-serve are on the stick, so
  the 25 fact questions and the library conversations were left out.
- Tests: `tests/code_lab.js` (99: 23 everyday questions that are not
  programs, 16 that are, every program question of the bench; the 35B's
  one-line ladder reply read, checked, sent back and passing on the
  corrected block);
  `tests/ai_make_docs.js` (78: the run's row; seven questions answered from
  the pages and seven requests made; the conversation, with page 3 and the
  answer's instructions in one round and the bench's own check passing).

## 1.24.0 — Save a song as a Generative Music Studio project (2026-11-04)

Adam: "we should also add a button that exports the song as a generative
music studio project that will open in the standalone
Generative_Music_Studio html since most of the sounds are generated the same
there should be a lightweight way to achieve this?"

- **Save GMS project** (Chat's song card and the Music tile, MUSIC_GMS): the
  song as GMS's own project file (`format: "gms-project"`, version 2 -- what
  GMS's 💾 Save writes and its 📂 Load reads). Only the notes travel: GMS
  makes every note's sound itself as it loads the file ("Synthesizing
  n/total"), as it does for a project from another device.
  - A track for each player -- a band's tune, chords, bass and drums, or an
    orchestra's players in score order -- with the GMS instrument nearest
    its own (GMS's presets: violin, cello, trumpet, flute, clarinet, harp,
    electric guitar ...; an oboe or a bassoon on its clarinet, a horn on its
    brass section, a tuba on its trombone).
  - Each note on the sixteenth-note step its time puts it (a triplet's on
    the nearest), a chord's notes on one step, how hard on the step; the
    drums on GMS's drum track by the General MIDI numbers it reads; the
    timpani on its toms (GMS has no pitched drum); the tempo; a song played
    twice written out twice (GMS has no repeat).
  - A GMS note sounds for its track's length, not the note's: an instrument
    that holds a note (strings, winds, brass, organ, choir) is set to the
    part's notes, so short ones do not run together; a struck or plucked one
    rings half a second past them, up to its GMS preset's length.
- Tests: `tests/music.js` (167: the band's and the orchestra's projects --
  the file's format, tracks, instruments, steps, drum numbers, lengths; the
  button in Chat and the Music tile); `tests/browser/gms_e2e.py` (new: the
  standalone Generative_Music_Studio.html loads Lantern's projects with its
  own Load -- every track, every note's sound made, its mix not silent; give
  it the path to GMS).

## 1.23.1 — A piano page read with its bars adding up (2026-11-03)

Adam's second test piece -- a piano arrangement in B major, with the words
printed under the right hand -- "came out with some recognizable notes with
the timing of playback not quite correct". Every bar but one was read as
longer than 4/4 (some as two or three bars long), so each played its notes
squeezed into a bar's time, and three bars were said to have no left hand.
What the reader took for music that was not, and what it missed:

- **Words under the music**: a hyphen between syllables was read as a half
  rest. A half or whole rest is now only read inside the staff -- so are not
  the dotted line of an octave sign under the left hand, or a beam's end
  under the staff.
- **Ties**: the middle of a short tie, thick where it bends, was read as a
  whole note; the start of one, cut short by the staff line taken out, as a
  dot. A note with no stem close between two notes is a tie's middle; a dot
  is small and round, and sits close after its note, not halfway to the
  next. And a note tied to the next at its pitch is now **held, not struck
  again**: the melody line writes it "-" (16 ties on Adam's page).
- **Beams inside the staff** (high notes with their stems down): a bar of
  them made one staff line's band look ten rows thick, and the beams were
  taken out with the lines -- the sixteenths read as quarters, and that
  line's key signature short of a sharp. A staff's line thickness is now
  never more than the middle one's and two.
- **Rests**: a sixteenth rest (as tall as a quarter rest, its foot a thin
  stroke) is read; an eighth rest whose ball was taken for a head, and the
  dot after it, is a dotted eighth rest; a lone sixteenth's two flags run
  together, where the bar's length says so, are two.
- **Two voices on a staff**: a left hand's quarters over its whole notes (or
  a right hand's tune over a line of its own) made the bar twice as long. A
  bar that reads too long is now the voice that fills it -- the stems up for
  a tune, the stems down or the whole notes for a bass; a whole note in a
  chord keeps its own length.
- A beam's end under the staff, taken for a note whose stem was the note
  above's, is not a note.
- The bars with no left hand are named as the time signature's doubts are
  (bars 7 and 9, not "7–9" for two bars apart).

Adam's page now reads 15 bars of 4/4 with every bar adding up and the
chords from the left hand in every bar. Tests: a piece written for them,
`piano_b_lyrics_900.png` (MusicXML in `expected.json`: words with hyphens,
ties, dotted rhythms, beams inside the staff, a sixteenth rest, a dotted
eighth rest, an octave sign, a left hand in two voices) -- every note, length
and rest, its chords, its three ties (`tests/browser/sheet_read_e2e.py`);
the earlier sheets read as before.

## 1.23.0 — Every player's part, for a class; the drums kept (2026-11-03)

Adam: “We should have another button to export all the sheet music pieces
that all the instruments would have to play for a band or orchestra for a
class that a teacher could give to the students. We should include drums
also as those seem to be missing from some of these pieces.”

- **Save parts** (Chat's song card and the Music tile, MUSIC_PARTS): a PDF
  to print, letter size -- the score first (every part as it sounds, “in
  C”; the staves of a bar lined up), then each player's part on pages of
  its own, written as that player reads it:
  - in its clef (a viola's alto clef, a cello's, bassoon's, tuba's and
    timpani's bass clef; a piano's or a harp's by where its notes lie) and
    key: a clarinet or trumpet in B♭ a tone above it sounds, a horn in F a
    fifth, an alto sax a sixth, a guitar and a bass an octave;
  - the notes a player starts together on one stem, beamed and tied as the
    lead sheet is (1.22.10), each note spelled the way the tune wrote it or
    the chord gives it (E7/G#'s G#, not A♭);
  - bar numbers, the sections' letters (A, B, C, D) with how loud each comes
    in (p, f), a stretch of bars' rest as one bar with its number, the
    chord names over a band's tune and chords, “Play 2 times” and the
    repeat sign for a song that repeats;
  - **the drums** on a percussion staff: bass drum in the bottom space,
    snare in the third, hi-hat and cymbals over the staff with x heads.
- **Save MusicXML**: the same parts for MuseScore, Finale, Sibelius or
  Dorico -- each part's transposition, clef and key, ties, triplets, chord
  symbols, rehearsal letters and dynamics; the drums unpitched, each on its
  General MIDI key.
- **Drums kept in an orchestra** (MUSIC_ARRANGE, MUSIC_SONG): a song whose
  style has drums (rock, pop, march, reggae, or a drums line) keeps them as
  a player of its own -- the beat in the soft and full passes, a crash where
  everyone comes in, none in the introduction; Save MIDI puts them on the
  drum channel (10). Every band style now has its drums (MUSIC_BAND): a
  ballad's and a waltz's soft kick and hi-hat, folk's snare on 2 and 4.
- **A rock guitar's power chord on the chord's root** (MUSIC_BAND): built on
  the note after a slash, E7/G# played G# D# against the tune's D.
- The PDF writer takes the producer's name (`Lantern.pdf.searchable(pages,
  {producer})`).
- Tests: `tests/music.js` (162: the parts of a rock band and of an orchestra
  with its drums, each bar adding up; transpositions, clefs and keys; E7/G#
  spelled; the MusicXML well formed, every bar four quarters, the clarinet's
  transposition, the drums unpitched; Save parts and Save MusicXML in Chat's
  card), `tests/browser/music_e2e.py` (Save parts gives a PDF of the score
  and each part for Frère Jacques -- horn, brass, tuba, drums; Save MusicXML a
  well-formed file).

## 1.22.10 — The sheet music written as the song plays (2026-11-03)

Adam: the song Lantern made from the Final Countdown screenshot sounded
right, but the sheet music drawn under it looked wrong for 4/4 -- some bars
seemed to hold the wrong number of notes. The notes were placed by time
alone, so two sixteenths sat on top of the note after them and read as a
chord; two sixteenths beamed after eighths got no second beam and read as
eighths; and a length with no single written note (five sixteenths, a beat
and a half of rest) was drawn as the nearest one.

- **Each note and rest is a length that can be written** (MUSIC_SCORE): a
  note too long for one is tied (five eighths: a half and an eighth; five
  sixteenths: a quarter and a sixteenth); a rest is written from the beat it starts on (a
  quarter and an eighth); a third of a beat is a triplet's, with a 3 over it.
- **Beams as a player reads them**: eighths share a beam across half a 4/4
  bar, but a beat with sixteenths (or triplets) in it is beamed on its own;
  a second beam joins sixteenths, a short one marks a sixteenth beside an
  eighth; 6/8, 9/8 and 12/8 by the dotted quarter.
- **Room for every head**: notes and rests spaced by how long they last, a
  sixteenth about two thirds of a quarter's room, more for a sharp or a dot;
  fewer bars to a line when a bar needs it. The moving line follows the
  notes where they are drawn.
- Tests: `tests/music.js` (152: Adam's song's bars add up as written, its
  sixteenths and rests, a tied note, every note at least 12 px from the
  last).

## 1.22.9 — A song of its own; a block you write, made as written (2026-11-03)

Adam's next trial: the Final Countdown screenshot read (1.22.8) and played,
then arranged for orchestra -- then “make your own song in this same style
and feel”. The 35B wrote a new tune, The Dawn Breaker; Lantern sent it back
for not being the song made before (it took any question after a song as
“keep the tune” unless it asked to change the melody), and the AI wrote the
old tune again under the new title. Adam pasted the AI's own block back to
hear it: Lantern gave the AI the song so far instead, and the old tune was
made again.

- **A new song in the same style is a new tune**: “your own song”, “in the
  same style and feel”, “a new piece like it”. The AI is told to keep the
  key, time, tempo, style and sound (and arrange) lines and write a title,
  melody and chords of its own; the old melody under a new title goes back.
- **A MAKE MUSIC block you write in Chat is made as you wrote it** (on one
  line, as Chat's box takes it, its lines found by their first words): the
  AI is given it to write again, and a song with another tune goes back with
  your lines.
- Tests: `tests/music.js` (151); `tests/browser/sheet_read_e2e.py` (a new song
  in the same style after the orchestra; a block written on one line).

## 1.22.8 — A page on a dark ground; a picture not read is said (2026-11-03)

Adam pasted a screenshot of a piano sheet in a PDF viewer -- the page on the
viewer's dark grey -- and asked Chat to make it a playable song. The song
made did not match the picture. Lantern had read nothing: the grey's rows
were ink across most of the picture, so no staff line was found. Nothing was
said, and the 35B (which sees the picture, but cannot read its notes
reliably) wrote the example melody from Lantern's own MAKE MUSIC guide four
times under the printed title -- with every other line of the guide too,
an orchestra and its form among them.

- **The page cut out of a dark ground** (SHEET_MUSIC_SONG): the columns
  mostly paper, then the rows mostly paper between them, cut only when what
  is left out is dark. The same sheet, cropped, had read note for note
  before; now the viewer's screenshot does too (12 bars, its chords as
  printed).
- **A picture not read is said.** When pictures go with a question asking
  for them as music (“make this into a playable song”, “play the sheet
  music”) and Lantern reads no music in them, the person is told, and the
  AI is told not to write a tune as the picture's -- to say Lantern could not
  read the notes and ask for a closer picture of the page alone. A song made
  anyway goes back; saying so is not sent back for having no MAKE block. (A
  song about a picture is another question.)
- **The guide's example tune goes back** when a song is made of it, unless
  the question gives those notes.
- **An orchestra nobody asked for goes back** (leave out the arrange and form
  lines), unless the question asks for one or to arrange it, or the song so
  far was arranged. The guide now says the arrange and form lines are only
  for when the person asks.
- Tests: `tests/music.js` (149: the example tune, the unasked orchestra, a
  picture not read); `tests/browser/sheet_read_e2e.py` (ode_viewer.png, the
  piano Ode on a PDF viewer's dark ground, made by make_sheets.py; Chat with a
  picture that has no music in it). Adam's screenshot stays local (a
  copyrighted song).

## 1.22.7 — The time signature as printed; the AI given the notes alone (2026-11-03)

Adam's next test: a 12/8 piece in G minor (a melody staff resting over a
piano). Lantern read it as 4/4, and the note Chat showed was full of
“bar 4 adds up to 52 beats, not 4”. He asked whether that helps the AI,
and what Lantern was disagreeing with -- a reader should report what it read.
It was Lantern checking its own reading against a time it had guessed from
what most bars added up to; it never read the 12/8 printed after the key, so
almost every bar looked wrong, and the AI, handed the list, “corrected” the
music.

- **The time signature is read as printed**: the digits after the key (12/8,
  6/8, 3/4, 5/4, 6/16 ...), a C for 4/4 and a C struck through for 2/2. The
  digits are read the way Text Reader reads letters -- Lantern draws 0 to 9 in
  the computer's bold serif fonts and compares their shapes -- with their
  holes counted (a 6's low, a 9's high, an 8's two; a 6 curled shut on itself,
  as MuseScore 4's Leland draws it). Read on the first line of music only;
  where the digits leave two readings close, what the bars add up to chooses;
  with none printed, the bars decide as before. Adam's sheet now reads 9 bars
  in G minor, 12/8, its left hand exact.
- **The AI is given the notes alone.** Bars Lantern read too much into are
  said once, for the person, in plain words (“the rhythm of bars 1, 2 and 4
  is unsure: more was read in each than a bar of 12/8 holds”); each still
  plays in a bar's time. Lantern's doubts are no longer in the AI's prompt --
  it cannot see the picture to put them right.
- A singer's staff resting through the piano's lines gives way to the piano,
  and a small staff over a piano's (its spaces narrower) is joined to it; a
  staff on its own with no note on it is not the tune.
- A beam below the staff rising to its last note is no longer read as a note
  under the staff (and that note no longer taken for its flag).
- MAKE MUSIC takes any time the reader reads (up to 16 beats; 2, 4, 8 or 16).
- Tests: `tests/music.js` (146: the bars named once, a 12/8 reading's lines);
  `tests/browser/sheet_read_e2e.py` (every sheet's time read from its digits;
  barcarolle_g_piano_900.png, a 12/8 piece written for the tests, and
  jig_d_900/760.png, a 6/8 tune engraved in Leland, made by make_sheets.py;
  Chat gives the AI the notes and the person the doubts). Adam's sheet stays
  local (a published arrangement).

## 1.22.6 — A PDF of printed music (2026-11-02)

Adam opened a PDF of Ode to Joy for clarinet (a Sibelius file from IMSLP)
in Lantern: it loaded, but neither Lantern nor the AI knew it was music. A
music program's PDF has no picture in it -- its staff lines and stems are
drawn as lines, and its notes, clefs, rests and sharps as letters of a music
font -- so Text Reader took its "words" (nonsense) and there was no page to
read music from.

- **A PDF page drawn as it looks** (PDF_DRAW, new): the page's drawing
  program -- lines, curves, fills, line widths, dashes, colours, clipping,
  forms and pictures -- and its words in the fonts the PDF carries, from the
  fonts' own outlines: TrueType (and CID-keyed TrueType), CFF (Type 1C, and
  CID-keyed), Type 1 (decrypted; flex, accented letters) and Type 3; a font
  the PDF does not carry is drawn in the browser's nearest, spaced by its own
  widths. No library: it stays offline.
- **Music PDFs read as music**: in Chat (the page button, dropped or pasted,
  or the picture button), the Music tile (Open a picture or PDF of music) and
  Text Reader (This PDF is printed music: Read the music). The pages with
  staves are drawn and read as one piece; the AI is shown the pages and given
  the tune's lines; the title comes from the PDF's own words.
- **A part for a transposing instrument is given as it sounds**: a clarinet
  or trumpet in B♭ (a whole step lower), a horn in F, a saxophone in E♭,
  a clarinet in A, named above the music. Adam's clarinet part, printed in E
  major, plays in D major as the orchestra hears it.
- The Sheet Music Reader: a staff of its own (a part's, in any clef) is a
  tune, not a left hand; a first or last bar with nothing read in it (a
  part's rest under another instrument's cue notes) is a bar still; the minor
  key's raised seventh is known by its letter (C# minor's B#, not a C), and
  how long the tune holds each key note helps choose major or minor.
- Text Reader draws a PDF page that has no picture and no words of its own,
  and reads it like a picture.
- Tests: `tests/music.js` (144: transposing parts); `tests/browser/sheet_read_e2e.py`
  (ode_clarinet.pdf, made by make_sheets.py: drawn, read as it sounds, in
  the Music tile, and in Chat dropped and through the page button);
  `tests/browser/text_reader_e2e.py` (fonts_tt_t1.pdf, fonts_cff.pdf,
  fonts_web.pdf, made by make_pdfs.py: each font kind drawn and read back).
  Adam's PDF stays local (not committed).

## 1.22.5 — A song's sheet: a voice over a piano (2026-11-02)

Adam tried two more pieces after 1.22.4 played his E minor piece well. One
was a song's sheet -- a voice with its words over a piano, in B major -- and
it came out with 18 bars where there are 10, in E major, and with most of
its chords chosen by Lantern rather than read.

- **A song's sheet is one tune.** The staves of a line of music are joined
  at their left end; with a voice over a piano's two staves, Lantern read the
  voice and the piano's right hand as two stretches of tune, one after the
  other. Now the tune is the voice's, and in a bar where the voice has no
  note (the piano's introduction, a bar's rest) the right hand's; the left
  hand gives the chords, bar for bar. A voice's bar of rest that is not seen
  (a small picture's whole rest) still takes its place.
- **The key signature as a row of one kind.** Five sharps were read as four
  (the first too blurred to know), as none on the left hand's staves, and on
  the voice's staff a sharp was taken for a common-time C. Now the row of
  sharps or flats after the clef is counted whole, those too blurred to know
  where their kind would sit; with none known (a small picture's blots),
  where they sit says which kind they are.
- **A sharp touching its note** (a small picture's) is cut from it where the
  least ink joins them -- not the left half of a chord's open heads, which
  hold on by every rim.
- Small pictures: the picture of the song is very small (its staff lines
  4.4 pixels apart), and many of its bars' lengths are still not read. The
  test piece reads note for note down to about 5 pixels; Lantern says when a
  closer picture would read surer.
- Tests: `tests/music.js` (142: a song's staves grouped by the line joining
  them); `tests/browser/sheet_read_e2e.py` (voice_e_piano_900.png, a song
  written for the tests: the tune from the voice and the right hand, the key,
  the chords). Adam's picture stays local (not committed).

## 1.22.4 — The Sheet Music Reader on a piece it did not know (2026-11-02)

Adam checked the reader with a piece other than the Ode: a piano sheet in E
minor with a melody of sixteenths and eighth rests over a left hand of
chords. It was close in places and far off in others -- the key read as G
major, the last bar's left hand lost, rests a beat too long, and the
sharpened chords (D to D#dim, B with its D#) read as other chords.

- **The key's mode from the left hand too**: where its first and last notes
  sit, and a raised seventh in it, with where the tune ends -- E minor, not
  G major.
- **Sharps, flats and naturals first**, taken out of the ink before the notes
  are read: a sharp just before a chord's note made heads of its own, moved
  the note's, and lent it a stem. Each one belongs to the note at its height
  after it (in a chord, the others are not sharpened). A tie running into a
  sharp is cut off it; a flat's bowl must be at its foot (a note with its
  stem down is not a flat).
- **A note tied over the bar line keeps its sharp** (the B chord's D#).
- **A bar line running on to the other staff** is a bar line even with a
  tie across it, and a key signature ends where its sharps stop standing
  close together (a left hand's first chord's D# is not a second sharp in
  the key); a key's sharp blurred past knowing, close after one, is another.
- **The notes**: eighth rests are two spaces tall in some fonts (they were
  read as quarter rests); two beams the picture ran together still count as
  two (sixteenths, not eighths); a tie lying along a staff line no longer
  hides the last line's left hand; a stack of whole notes is a chord, not
  notes with stems or a beam; a head found twice, half a space apart, is one
  (and the note between two such doubles is kept); a beam below the staff
  is not a note on a ledger line; a tie's end is not a rest; a repeat bar
  line is a bar line.
- **The chords**: a minor key's raised seventh chord (D#dim in E minor), and
  a bass spelt as its chord has it (E/G#, not E/Ab).
- Tests: `tests/music.js` (141: the mode from the left hand, D#dim, E/G#);
  `tests/browser/sheet_read_e2e.py` (75: minor_e_piano_900.png and _760.png,
  a piece written for the tests -- every note, the key E minor, the chords).
  Adam's picture stays local (not committed).

## 1.22.3 — The orchestra's MIDI file, ready for a DAW (2026-11-01)

Adam took an orchestral song's MIDI file into a DAW: a named track and a
channel for each player, the General MIDI instruments, tempo, time and key
were there -- but every track came in at the same level and in the middle,
and the soft and full passes differed only by velocity.

- **Each track starts with its level in Lantern's own mix** (volume, CC7):
  the tune 100, the cellos 84, the second violins and violas 74, the
  doublings of the tune (flute, oboe, trumpet) and the held chords (horns,
  clarinet) lower -- as Lantern plays it.
- **Its seat** (pan, CC10), as an orchestra sits: first violins left, second
  violins left of centre, violas, cellos and double basses to the right,
  horns left, trumpets right, woodwinds and timpani in the middle. Brass,
  winds and a string quartet sit their own way.
- **The instrument's name** on each track, with its player's name.
- **The soft and full passes on expression** (CC11: 100 and 127) as well as
  velocity.
- **For orchestral sample libraries** (a setting in Music, under Make a song;
  Chat's Save MIDI follows it): the dynamics on the mod wheel too (CC1: 60
  soft, 100 full), and a held instrument's line overlaps each next note a
  little (legato), never the same pitch again. Off by default: on a plain
  General MIDI player the mod wheel is vibrato.
- Tests: `tests/music.js` (138: each track's level, seat and dynamics, the
  library setting, legato only for held lines).

## 1.22.2 — An orchestra starts at the start (2026-10-31)

Adam's trial of 1.22.1: an orchestra's song seemed to start on the second
line of music, and at other places after Stop and Play.

- **The introduction is a lead-in, not the tune's last phrase.** It played
  the end of the tune first, so the music -- and the moving line, which went
  to that phrase on the score -- seemed to start in the middle. Now it is the
  key's chord and its dominant seventh, held quietly (the orchestra's over a
  timpani roll into the tune), and the tune starts at its first bar. The line
  waits at the first bar through the introduction.
- **The card says which part is playing** -- Introduction, The tune, softly,
  Everyone, The last chord -- since an orchestra plays the tune twice and the
  line goes back to the start for the second time.
- Tests: `tests/music.js` (133: the introduction's chords, no tune in it,
  where the line stands).

## 1.22.1 — Another sheet: a banner, a long bar, a beam on a line (2026-10-31)

Adam's trial of 1.22.0 with two more screenshots. The orchestra worked, but
Lantern misread both sheets, and then sent the AI back again and again for
copying its lines exactly:

- **A song copying the lines exactly is never sent back.** A bar read too
  long ("bar 2 adds up to 8 beats") is written as a bar of the lines, which
  plays its notes in a bar's time; Lantern then compared the AI's song with
  what it had read, not with what its own lines play, so a perfect copy went
  back with "the melody is not the one Lantern read" -- on both of Adam's
  sheets. Now the check is against the tune as the lines play it.
- **A banner across the music** (a web page's "Buy & Start Playing" over a
  preview) is left out as paper and said: "a band across the picture covers
  some of the music: notes under it are not read". It had stopped the bar
  lines of the music above it from being found (one bar of 18 beats), and
  added a note that was not there.
- **Bars with no left hand in the picture** (covered, or cut off) get chords
  Lantern chooses from the tune, each run of them as one stretch, and the AI
  is told which bars those are.
- **The left hand's chord notes** are used, not only its lowest: C with A
  over it is F/C, not C.
- **A beam lying along a staff line** made that line look thick, and the
  beams were taken out with the lines: the eighths were read as quarters.
  The line is now the rows that run furthest.
- **A treble clef in pieces** (cut by the staff lines taken out) was taken
  for a bass clef, so the first line of music was dropped. A piece that
  reaches past the staff is a treble clef's.
- **A wide, leaning open note** found a little low is checked from its own
  middle.
- Tests: `tests/music.js` (132), `tests/browser/sheet_read_e2e.py` (65
  checks, a thirteenth sheet: the piano Ode with a banner across its second
  left hand, made by make_sheets.py).

## 1.22.0 — An orchestra plays it (2026-10-31)

Adam's trial of 1.21.2: Lantern read his Ode to Joy, named it and the 35B made
it right, chords and all. Then he asked "Can you fill in the missing pieces of
the song with an orchestra?" The 35B asked whether to go ahead, wrote an
arrangement in prose -- the second violins, violas, cellos and basses all the
tune moved down, the basses walking E D C B under G7 -- and, asked to use
Lantern's tools, said they could not make an orchestral file. It was half
right: Lantern had the instruments but a song could only name three of them,
and nothing to write a second part.

- **arrange orchestra.** One line in MAKE MUSIC (or strings, string quartet,
  brass, winds) and Lantern writes every player's part from the melody and
  chords, correct by construction (MUSIC_ARRANGE): the inner voices are notes
  of each chord, below the tune at every moment and above the bass, each the
  chord's nearest to the one before, the third always there and the seventh
  when the chord has one, no fifths or octaves moving in parallel; the bass is
  each chord's bass note, moving root to fifth when everyone plays; every part
  in its instrument's range. The orchestra's twelve players: flute, oboe,
  clarinet, bassoon, horns, trumpet, timpani, first and second violins,
  violas, cellos, double basses. The form: an introduction (the tune's last
  phrase on the oboe over the strings), the tune softly on the strings, the
  tune for everyone (violins, flute, oboe and trumpet on it, horns and
  clarinet in the chords, the timpani), and the last chord held over a
  timpani roll; `form intro soft full coda` changes the order.
- **Timpani** (Lantern's own, CC0): a kettle drum's membrane modes, tuned to
  the key note and its fifth.
- **Parts of the AI's own**: `part viola: E D C D | ...` -- or the way the 35B
  wrote them, `Violins II: C4 C D E | ...` -- checked against the chords (a
  long note a half step from one goes back), the instrument's range and the
  tune's bars, and played for that player.
- **Save MIDI** has a track for each player, in score order; Play and Save WAV
  play every part at its own share of the mix.
- **Questions after a song** (MUSIC_CHAT): a question about a song made earlier
  in the chat is given that song as it was made, with how to have an
  orchestra play it, and the MAKE MUSIC instructions; the new song keeps the
  earlier melody unless the question asks to change it. "Fill in", "arrange
  ... for", "orchestra", "string quartet" are music questions now, and a song
  for an orchestra with no arrange line goes back with the line to add.
- **A reply with no block** where Lantern can make what was asked (Chat's new
  hook, Lantern.chatNoBlock): one that asks whether to go ahead, says Lantern
  cannot, or writes the parts out in prose goes back once, with the block to
  write -- the song's own lines and `arrange orchestra`.
- The Music tile: Ode to Joy for orchestra among the examples. The bench: the
  Ode arranged for orchestra (28 make questions).
- Tests: `tests/music.js` (130: the arranger's voices, ranges, parallels,
  timpani, form, parts, MIDI tracks; Adam's two questions replayed in Chat),
  `tests/browser/sheet_read_e2e.py` (60 checks: the same questions after the
  pasted sheet), `tests/ai_isolation.js` (147 modules).

## 1.21.2 — Lantern knows the tune; small screenshots read right (2026-10-31)

Adam pasted a second screenshot of Ode to Joy, this one with no title -- only
"Ludwig van Beethoven" printed at the top right. The 35B called the song
Für Elise (a guess from the composer), and the last part had a few wrong
notes, different from the first time.

- **Lantern knows famous old tunes by their first notes.** A new module,
  MUSIC_TUNES, holds the openings of 26 public-domain tunes (Ode to Joy,
  Für Elise, Twinkle Twinkle, Frère Jacques, Jingle Bells, Greensleeves,
  Minuet in G, Amazing Grace ...), matched by the steps between notes so any
  key works, after up to three notes of introduction; a tune that is only a
  scale is not one. A sheet read with no title printed gets the tune's name:
  Chat tells the AI "Lantern knows the tune by its first 13 notes: Ode to Joy
  (Beethoven (Symphony No. 9), 1824)" and gives it a `title` line; with no
  name the AI is told to use words printed above the music or call it Sheet
  music, not to guess a famous piece from its composer. The Music tile's
  reader shows the name too.
- **A song with another name goes back.** When Lantern has the name (printed
  above the music, or a tune it knows), a song titled otherwise is sent back:
  "the song is called “Für Elise”, but Lantern knows the tune as
  “Ode to Joy”: write MAKE MUSIC: Ode to Joy". Other words for it pass
  ("Beethoven's Ode to Joy (piano)").
- **The last part's wrong notes.** At this screenshot's size (staff lines 6.75
  pixels apart) a piece of the beam joining two eighth notes was read as a
  whole note D5; a note with no stem must now stand alone. Read right now on
  both of Adam's screenshots, all 12 bars, with the left hand's chords to the
  end: `... | G7 E7/G# | Am G` (the G# touching its sharp, and the natural
  touching its G, are read now).
- **More of the reader, at screenshot sizes** (staff lines 6 to 7 pixels
  apart): a flag and a head in one patch split by height and place; a key
  signature's flat whose stem and bowl came apart, and a natural whose two
  strokes did, joined again; a lone stroke is not a flat; ink taken as a
  note's sharp is not a whole note of its own; a head with its accidental
  touching it is found at its right part, with its stem; a piece of a whole
  note's rim cut off by the staff lines is not a rest; a note just after a bar
  line no longer hides the bar line (only ink running on from the line counts
  as its head); a wide, open whole note is not taken for a rest; the first
  note of a staff with no time signature is not taken for one. 46 of 49 test
  sheets at 700 to 1300 pixels wide read note for note (all from 760 up).
- Tests: `tests/music.js` (106: the tune finder, the title check),
  `tests/browser/sheet_read_e2e.py` (58 checks: three sheets at screenshot
  sizes, the 35B's "Für Elise" sent back), `tests/ai_isolation.js` (145
  modules).

## 1.21.1 — The left hand's chords, the heading's title (2026-10-31)

From Adam's trial of 1.21.0 with the 35B: Lantern read his Ode to Joy
screenshot and the 35B copied the tune into MAKE MUSIC on the first try --
the song matched the sheet note for note. Two of its lines were still guesses:
the title ("Lantern's Sheet Music Reader") and the chords (C | G | F | C ...
of its own, so bar 4's D D sat over C), while the sheet's left hand plainly
plays C | G | C | G ... and G C in the last bars.

- **Chords from the left hand.** Piano music's bass staves are read too, bar
  for bar against the tune's, and each bass note (or each half bar of a busy
  bass) becomes the chord of the key -- or one leading to a chord of the key,
  like E7 to Am -- that has it in it, best as its root, with the most of the
  tune over it: `chords C | G7 | C | G | C | G7 | C | G C | G C | G7 C | G7 C |
  G C` for the test Ode, and on Adam's sheet the same until bar 11 (its G#
  touches the sharp in front of it, so that bar keeps G). A bass note G#
  under E and D is E7/G#. The AI is given the chords line with the tune, and
  a song with chords of its own goes back: "the chords are not the ones the
  left hand plays in the picture (bar 3 has C): write the chords line exactly
  as read". The same root passes (G for G7).
- **A note beyond the staff needs its ledger lines**: the "p" printed
  between Adam's staves was being read as a whole note.
- **The title from the heading.** Text Reader reads the strip above the
  music; the biggest line in the middle is the title (a composer's name at
  the side is not), given to the AI as a `title` line and shown in the
  Music tile's reader. Only what it reads surely: on Adam's sheet the display
  capitals come out with an Omega for the O ("[Omega]DE TO JOY"), so no title is given there and the AI is
  told to title the song with the tune's name, not Lantern's.
- Tests: `tests/music.js` (99), `tests/browser/sheet_read_e2e.py` (45 checks:
  the chords of the piano sheets, a sheet with its title and composer, and the
  35B's 1.21.0 reply sent back for the chords), a ninth test sheet.

## 1.21.0 — Chat reads sheet music (2026-10-31)

Adam pasted a screenshot of Ode to Joy into Chat and asked it to read the music
and make a playable file. The 35B made out the title, said it could not see the
picture, and wrote the tune from memory: right for eight bars, then a third
phrase that is not Ode to Joy, the 4th bar's dotted rhythm evened out, and a
4-bar chord loop repeated under 15 bars whose clash it never fixed. Lantern had
the Studio's sheet music reader in the Music tile, but Chat never ran it, it
read pitches only, and on that screenshot (staff lines one pixel thin, seven
apart) it found no staves at all.

- **The Sheet Music Reader reads songs** (SHEET_MUSIC_SONG). Note lengths --
  filled or open heads (judged in grey, so a small half note's hole counts),
  stems, flags and beams counted from the ink joined to the stem's tip, dots,
  whole notes -- bar lines, rests (whole, half, quarter, eighth), the clef, the
  key signature and the time, and accidentals that last their bar. A picture
  is first enlarged until its staff lines are 16 pixels apart, with the ink cut
  eased until thin lines hold; a short last line of music is found too. What
  only looks like a note is set aside: a flag's curl, time-signature digits, a
  rest, a bar line's edge. The tune is the treble staff's top notes. The
  reading is written as MAKE MUSIC lines -- `key C major`, `time 4/4`,
  `melody E4 E F G | ... | E - - D D - r -` -- with an octave only where
  Lantern would otherwise place a note elsewhere.
- **Tested on engraved sheets** (tests/fixtures/sheets, made with Verovio from
  public-domain tunes and our own): Ode to Joy (alone and for piano, with
  rests), Twinkle in G, a waltz in F, a tune in B flat with whole and half
  rests, Frere Jacques in D with eighths, a tune in A minor with G sharps.
  Read note for note at 7 and 11 pixels a space, most at 5.5; Adam's
  screenshot reads all 12 bars right. A picture smaller than 6.5 pixels a
  space is read with a note that a closer picture reads surer.
- **Chat reads pasted music** (SHEET_MUSIC_CHAT), whether the AI can see
  pictures or not, and gives the AI the lines as read with MAKE MUSIC, so the
  least it can write is the right tune. The song it makes is checked against
  the reading, note for note and length for length; a tune from memory goes
  back with the lines. A question about a picture of music is offered MAKE
  MUSIC even when it does not say "play".
- **A chord that repeats under a longer melody** and clashes says where to
  write it: "(bar 15 plays the chords line's bar 3 again: write a chord for
  each of the 15 bars, or leave the chords line out and Lantern chooses
  them)" -- the 35B's 4-bar loop under 15 bars could not be fixed by changing
  one chord it never wrote.
- **The Music tile's reader** shows the tune as song lines with **Make a
  song from it**, which opens it in the Make a song card to play on any of
  the 57 instruments. Its pitch view now reads small screenshots too.
- Tests: `tests/music.js` (96), `tests/browser/sheet_read_e2e.py` (the eight
  sheets, Chat with a model that sees and one that does not, the 35B's reply
  sent back, the Music tile), `tests/ai_isolation.js` (144 modules).

## 1.20.0 — Real instruments for songs (2026-10-30)

Adam asked to borrow the sound of his **Generative Music Studio** so Lantern's
songs sound like instruments, and so the AI can choose among them. 1.19's songs
played on a few oscillators each; 1.20.0 plays them on the Studio's instrument
engines, and the AI writes which instruments play the tune, the chords and the
bass.

- **57 instruments, carried over from the Studio** (given by their author to
  Lantern under CC0): piano with stiff-string inharmonicity and a soundboard,
  electric piano, harpsichord, Hammond organ (full and jazz drawbars), acoustic,
  nylon and electric guitars, concert and celtic harp, koto, four basses
  (electric, upright, synth, slap), violin, viola, cello, contrabass and a
  string section (Helmholtz bowing, body resonances), trumpet, trombone, French
  horn, tuba, brass section, concert/alto flute, piccolo, recorder, pan flute,
  shakuhachi, ocarina, clarinet, bass clarinet, oboe, bassoon, four saxophones,
  harmonica, accordion, melodica, glockenspiel, vibraphone, celesta, chimes,
  church bell, marimba, xylophone, kalimba, balafon, choir (aah, ooh), solo
  voice, synth lead and pad. The engines are ported to ES5 unchanged in what
  they compute (checked sample for sample against the Studio's own), each in
  its module (MUSIC_INST_*), and the Studio's **drum kit** (kick, snare,
  hi-hats, clap, rimshot, toms, crash, ride, 808 boom) replaces 1.19's.
- **The notes are made before the song starts.** Each pitch of each instrument
  is computed once (a held note as long as its longest note, a struck or
  plucked one as long as it rings), in background workers -- one for each
  spare core -- and kept for the next play (MUSIC_SAMPLER). Play says
  "Preparing the instruments... 40%", then plays; a short song is ready in about
  half a second. Save WAV does the same. Where the notes cannot be made, 1.19's
  quick voices still play. The song's last notes ring out.
- **The AI chooses the instruments by name.** `sound violin` (the tune),
  `backing piano` (the chords), `bass upright` (the bass), or all at once:
  `sound violin and piano`, `melody (violin):`, `chords (harp):`. `backing
  off` and `bass off` leave a part out. Each style keeps its own band unless
  told otherwise: a ballad's piano and upright bass, folk's guitar, a march's
  brass and tuba, rock's electric guitar, reggae's organ, pop's electric piano.
  The AI's prompt lists the instruments by family; the How to write it help in
  Music shows the same.
- **Mistakes caught by design.** A melody moves by octaves into its
  instrument's range (down two octaves for a tuba, said), and the chords and
  bass into theirs; a tune wider than its instrument plays goes back with the
  note and the fix ("bar 1's C4 (C5) is below it -- write that part an octave
  higher, or choose an instrument that plays it all"). An instrument the
  question names must play: "a waltz for violin and piano" with the tune on
  the flute goes back with "write sound violin (the melody's instrument) or
  backing violin (the chords')"; one instrument asked for a tune ("on the
  cello") plays the tune. A bass line, a lead, the keys or a horn section are
  not taken as instruments. An instrument Lantern does not have is said, and
  the flute plays.
- **MIDI files** carry each part's General MIDI program (violin 40, upright
  bass 32 ...) and the new drums.
- **The bench** has a third song: *a gentle 8-bar waltz in D major for violin
  and piano* (3/4, D major, 8 bars of tune, the tune on the violin and the
  chords on the piano). The song guide also shows how a dotted rhythm is
  written in shares.
- **The 1.19.1 run (35B, 122 of 123 scored):** the sunset house now passes
  with the roof line Lantern worked out; the tune of its own was sent back for
  its short melody and passed when filled; Ode to Joy failed fairly -- the 4th
  bar was evened out (E D D - for E. D D) and the second phrase ended on B
  instead of D. C C.
- New examples in Make a song: *Little waltz* (violin and piano), Ode to Joy on
  the cello, Twinkle on a music box, Frere Jacques on French horn, Harbour
  lights on melodica.
- Tests: `tests/music.js` (88: every instrument plays a finite, audible note
  at a sane level; names in songs and questions; notes made once and kept;
  sound, backing and bass lines; ranges; MIDI programs; the question's
  instruments; the waltz); `tests/browser/music_e2e.py` (the notes prepared in
  workers, a worker's note against the page's own, the waltz as a WAV);
  `tests/ai_isolation.js` now removes 142 modules in turn, the 12 instrument,
  drum and sampler modules among them.

## 1.19.1 — A tune cut short, a house with no roof (2026-10-30)

From Adam's full bench run on 1.19.0 with the 35B: 122 of 123 scored, both new
song questions passed. Two of those passes were too generous, and the one fail
was a fair grade that Lantern could have prevented.

- **make-music-ode passed, but only half of it was there.** The 35B wrote the
  theme's first phrase in C (the notes right) under 8 bars of chords -- bars 5
  to 8 played chords with no tune -- and evened out the 4th bar (E D D - for the
  theme's dotted E. D D). **make-music-original** did the same: 4 bars of tune
  under the 8 bars of chords the question asked for (its long F# over G was
  caught and fixed). Now **chords that go on well past the melody are sent
  back** with the bars to fill: "the chords go on 4 bars past the melody (bars 5
  to 8 have no tune): write the melody for bars 5 to 8 too, or end the chords
  at bar 4". A bar or two of chords after the tune is an ending, said as before.
  A question's number of bars is now counted on the tune when there is one.
- **The bench** checks Ode to Joy's rhythm as well as its notes (in any note
  values: its 4th bar is a dotted quarter, an eighth and a half note), and the
  tune of its own must itself fill the 8 bars. The run's two song rows would
  now be sent back; as written, both fail.
- **make-sunset-house failed, rightly**: the run-away squares were caught and
  left out, but the corrected picture was a wall with a window and no roof --
  and the model, shown its picture, kept it. **A drawing is now set against
  the question**: a house asked for needs a roof on its wall, and Lantern gives
  the roof to add, worked out from the wall ("no roof sits on its wall (rect 7 6
  6 4 fill brown): add tri 6 6 10 3 14 6 fill red after the wall"); with no wall
  at all, the wall and the roof. A sun asked for needs a sun (circle 16 3 2 fill
  yellow). These come with the first correction, alongside a run-away's.
- A note without an octave keeps a little more room around where the tune
  began (a ninth, not a fifth), so F G A B then D climbs to the D above.
- Re-grading every make row of both 35B runs with 1.19.1: only the two song
  rows change grade; the sunset stays a fail, now with the roof to add.
- Tests: `tests/music.js` (64), `tests/ai_actions.js` (105), from
  `tests/fixtures/bench_run_1190_35b.json` (the run's three rows).

## 1.19.0 — Songs you can hear: MAKE MUSIC (2026-10-30)

Adam asked Chat (the 35B) to "create the note progression from One Love so that
we can hear it". It answered that it "cannot generate audio files or play
music", gave chords and note names as prose, wrote a `MAKE: table` block
Lantern could not read and quoted a library it had not been shown. Lantern had
a Music tile (a keyboard, frequencies, lessons, the Sheet Music Reader) but
nothing the AI could write a song with, and nothing that played one. 1.19.0
adds both, built the same correct-by-construction way as the circuits: the AI
does the fuzzy half (which song, which chords, which notes), Lantern the exact
half (timing, octaves, the band, the sound, the sheet music, the files).

- **MAKE MUSIC.** The AI writes the lines a musician jots down:
  `key E minor`, `tempo 76`, `time 4/4`, `style reggae`, `sound flute`,
  `chords Em | Am | B7 | Em`, `melody B A G E | A - G F# | E - - r`. Only the
  lines it needs: chords alone are played in the style; a melody alone gets
  chords chosen by Lantern; with no key line, Lantern finds the key.
- **Wrong by construction is impossible where it can be.** A note's length is
  its share of its bar (the notes of a bar share it equally, `-` holds one more
  share, `r` rests), so no bar is ever too long or too short and the AI never
  counts beats or writes fractions. A note without an octave goes where the tune
  leads -- nearest the note before, and of a fourth down or a fifth up the one
  that keeps the tune near where it began (Twinkle climbs to G and comes home to
  the same C); a written octave is where it says and never pulls the notes before
  it. A plain letter takes the key's sharps and flats (F is F# in D major; `Fn`
  is natural). Chords: letters and kinds (C, Cm, C7, Cmaj7, Cm7, Cdim, Caug,
  Csus4, C6, C9, Cadd9, C/G ...) or numerals in the key (I IV V7 vi, i iv V
  bVII, V/V). A part's chords repeat under a longer melody; a melody too low or
  high moves by octaves. Everything Lantern added or changed is said.
- **What cannot be right goes back once, with the line to write**: a word that
  is not a note or a chord (with how notes and lengths are written), a note far
  from the rest of the tune, a long note a half step from its chord (with the
  chords of the key that fit it: "write Am or C there"), and a song that is not
  what the question asked -- its key, a waltz's 3/4, its number of bars. The
  correction turn repeats how Lantern reads a MAKE MUSIC block.
- **Lines as models write them** are read: a colon or not, bold, bullets,
  "Melody (violin):", `Em - Am - B7`, `B-A-G-E`, no bar lines (a note a beat),
  `(x2)`, Verse: / Chorus: parts; a stray line is named, not swallowed.
- **The band**: ballad, block, strum, arpeggio, waltz, march, folk, pop, rock,
  reggae (the skank off the beat, the one drop) or none; chords voiced below the
  tune, each voicing nearest the last; bass on the root (or the slash note) and
  its fifth; drums where the style has them.
- **The sound**, made in the browser with Web Audio -- nothing to download:
  flute, piano, organ, strings, bell, guitar, brass, lead, bass and drums.
  **Play** in Chat starts at once and **Stop** is immediate; a red line moves
  along the bars. **Save WAV** renders the song (OfflineAudioContext, 44.1 kHz,
  never clipped); **Save MIDI** writes a standard file (tracks for melody, chords,
  bass and drums; tempo, time and key signatures) for any music program.
- **The sheet music**: a lead sheet -- clef, key and time signatures, notes
  where their time puts them (open heads, stems, flags, beams, dots, sharps and
  flats as the key and the bar need them, ledger lines, ties over bar lines,
  rests in the gaps) and the chord names above; with no melody, a slash a beat.
- **Make a song** in the Music tile: the same lines typed by hand, redrawn as
  you type, kept (music.song), Save MIDI and WAV, How to write it, and examples
  to start from -- two Lantern tunes, Beethoven's Ode to Joy (1824), Twinkle
  Twinkle (1761; Lantern chooses its chords) and Frere Jacques. **Open in Music**
  from Chat brings the song there, with what Lantern chose written in.
- **Chat**: music questions ("create the note progression ... so we can hear
  it", "what are the chords of ...", "play ... for me", "sheet music for ...")
  get MAKE MUSIC and nothing else; an essay on music, an Arduino buzzer program
  or meeting notes do not; sheet music is not a drawing or a table. The greeting
  says songs can be made.
- **Bench**: two make questions (26 in all): Ode to Joy, checked note for note
  by the intervals of its theme's first 15 notes in any key, and an original
  8-bar tune in G major with chords at a walking pace, ending on a note of its
  last chord.
- Tests: `tests/music.js` (59 checks), `tests/browser/music_e2e.py` (Chromium:
  the correction turn, Play and the moving line, Stop, real MIDI and WAV files,
  Open in Music, every example); `ai_actions.js` (ten actions, 26 make
  questions), `ai_layer.js` (version, 26 make questions), `ai_isolation.js` (the
  ten new modules removed in turn).
- Examples and tests use tunes in the public domain or Lantern's own.

## 1.18.1 — The circuit set against the question; pictures painted a square at a time (2026-10-30)

From Adam's full bench run on 1.18.0 with the 35B (120 of 121 scored), and
the two rows he was unsure of.

- **make-pneumatic failed, and rightly.** The question asks for a cylinder
  that "returns by itself when it reaches the end of its stroke". The 35B wrote
  `cylinder C1 double`, `valve V1 C1 5/2 button`, `flow F1 C1 retract`, which
  is a right circuit for another question: C1 extends while the button is held
  and returns on V1's spring when it is let go. Lantern drew that correctly and
  said what it does, but never set it against the question, so the block was
  never sent back. **Now a MAKE PNEUMATIC circuit is checked against what the
  question asks:** a return at the end of the stroke needs a roller the
  cylinder trips when fully out; a cycle ("keeps going back and forth") needs a
  roller at each end; two hands ("both buttons pressed together") needs `and`
  on the second button's line. When the circuit does not do what was asked, it
  is drawn and shown, and goes back once with the line to add:
  "...but it returns only when V1's push button is let go (V1's spring): add a
  roller valve C1 trips when fully out -- roller S1 C1 extended -- and Lantern
  makes V1 hold its position until the roller sends it back". With that one
  line the 35B's block passes. A hold-to-extend question, or a single-acting
  cylinder returning on its spring, is not questioned.
- **make-sunset-house passed, and should not have.** The first reply ran away:
  `rect 9 7 2 2 fill blue` and `rect 10 8 1 1 fill blue` written in turn,
  their x counting up to 52 until the reply was cut off. Lantern's loop check
  only knew one line repeated, so the AI heard "31 lines are off the grid" and
  cut the same strip short at x 20, past the frame -- no roof, and the bench
  passed it because it counted shapes. Now:
  - **two or three lines written in turn are a loop too**, said as one
    problem with the one line that paints their area (`rect 9 7 11 2 fill
    blue`), worked out by Lantern;
  - **six or more small touching rects of one fill and no outline** are one
    area painted a square at a time: questioned, with the one line that paints
    it (a row of outlined bricks is not);
  - **a rect wholly outside the picture** (`rect 20 8 1 1` starts at its right
    edge) is off the grid, and rects are cut to the frame when drawn;
  - **the bench's house needs a roof**: a wall with a tri (or a rect) whose
    base sits on its top. The 35B's corrected block now fails, questioned.
- **The bench row says "2nd try" only when Lantern questioned the first
  reply.** The pneumatic row read "2nd try failed too", but its second round was
  the AI looking at its own picture (it kept it), not a correction. A look is
  now said as "saw its picture and kept it" (or "changed it").
- Re-grading the run's other 22 make rows with 1.18.1 changes nothing.
- Tests: `tests/pneumatic.js` (the 35B's block questioned, the one-line fix
  passing, cycles and two hands), `tests/ai_actions.js` (the period-2 loop, the
  strip, bricks, the frame, the roof), `tests/ai_layer.js` (a saved run's row
  labels), from `tests/fixtures/bench_run_1180_35b.json` (the run's two rows).

## 1.18.0 — Pneumatics, control circuits and electronics correct by construction (2026-10-29)

Adam's direction after 1.17.0: every Lantern module should make mistakes
unlikely by design. The least-effort command any AI writes should give the
correct drawing, and when the AI writes something that cannot be drawn,
Lantern should show it where it went wrong, so its second try is right. The AI
does the fuzzy half (what the question asks for, which parts, what each does);
Lantern does the exact half (ports, wiring, rules, sizes); the bench measures
how well the two work together. 1.18.0 does for pneumatics, control circuits
and electronics what 1.17.0 did for hydraulics, and sharpens the correction
turn for every MAKE block.

- **The correction turn shows the AI how Lantern reads its block.** When
  Lantern questions a block, the AI now gets each problem on a numbered line
  (the line that was wrong, and what to write instead), then the lines of that
  kind of block -- MAKE PNEUMATIC, HYDRAULIC, CONTROL, ELECTRONICS, SCHEMATIC,
  or for any other kind its own instruction lines up to END. A small model that
  has lost the instructions far back in its context has them again where it
  looks. Chat and the bench use the same message (`Lantern.aiAct.fixText`).
- **MAKE PNEUMATIC.** The AI names cylinders, the valves working them and the
  push buttons and rollers whose air signals work those valves: `cylinder C1
  double`, `valve V1 C1 5/2`, `button S1 V1`, `roller S2 C1 extended`, `flow
  F1 C1 extend`. Lantern draws the ISO 1219 circuit, bottom to top: the air
  supply and service unit (filter, regulator, gauge), the supply line to every
  valve's 1, the signal valves, the valves working the cylinders -- ports
  numbered the ISO 5599 way, 4 to the cap end, 2 to the rod end, 3 and 5 to
  exhaust -- and the cylinders, with each roller's mark at the end of stroke
  that trips it. A signal goes to 14 (works the valve) or 12 (returns it); a
  valve signalled both ways keeps its position. Two signals on one side are
  never teed (the air would blow out of the other valve's exhaust): Lantern
  adds a shuttle valve (OR), or a two-pressure valve (AND) when the AI writes
  `and` or one is the cylinder's home roller, and says so. Defaults are said
  (a 5/2 worked by a push button; a 3/2 for a single-acting cylinder;
  meter-out speed control, meter-in for a single-acting extend); what cannot
  work goes back with the line to write (a double-pilot valve nothing returns,
  a pump in an air circuit, three signals on one side). The lines are walked
  as a check, and what each signal does is said under the drawing: "S1 (push
  button) switches V1: C1 extends; S2 (roller, C1 fully out) switches it back:
  C1 retracts". The older MAKE SCHEMATIC pneumatic form is piped too.
- **MAKE CONTROL.** Relays, contactors, push buttons and pilot lights, drawn
  as a US ladder between L1 and L2 (+ and 0 V for DC): `stop PB1`, `start PB2
  M1`, `overload OL1 M1`, `coil M1 "motor starter"`, `lamp LT1 M1 "run"
  green`. Stops in series, starts in parallel with the coil's own holding
  (seal-in) contact, the coil at the right with its overload after it,
  numbered rungs, each coil's contacts listed by rung beside L2. Lantern adds
  and says the holding contact, a stop for a circuit that holds itself in, a
  motor starter's overload, the interlocks between a forward and a reverse
  coil, and a coil a start names; an e-stop, a fuse or one stop for several
  coils is drawn in L1 ahead of every rung. The least a model can write --
  `start PB2 M1` and `lamp LT1 M1` -- is a correct, complete starter circuit.
  The wires are walked: no rung can join L1 to L2 through contacts alone,
  every coil and light sits between the rails, every contact belongs to a
  drawn coil, the holding contact is across its start. Timers (on-delay, their
  timed contacts open or closed), limit, pressure, float and temperature
  switches, solenoids and horns are drawn too. A part/wire block for a control
  question goes back pointing at MAKE CONTROL. The ladder symbols are in
  Draw's Electrical palette.
- **MAKE ELECTRONICS.** `supply "12 V"`, `pin P1 "Arduino D7"`, `relay K1`,
  `transistor Q1 K1 P1`, `led D1 P2 green`, `switch S1 P3`, `sensor LDR1
  P4`. Lantern draws the + rail and 0 V with a branch for each thing powered
  or read, current flowing down, and adds, sizes and says what such circuits
  need: an LED's resistor ((V - Vf) / 15 mA, the next E12 value up), a
  transistor's base resistor (a tenth of the load's current into the base),
  the diode across a relay coil, motor or solenoid a transistor switches
  (cathode to +), a transistor between a pin and a load too big for it, a push
  button's pull-down or pull-up, a sensor's divider, inputs fed from the
  board's own 3.3 or 5 V when the rail is higher, and the board's GND joined to
  0 V. A resistor the AI sizes is checked. The wires are walked as a check.
- **The schematics the AI already writes are checked** (part and wire lines):
  an LED with no resistor gets one, sized and said; an LED resistor too small,
  a short (a switch or ammeter straight across the battery), an ammeter across
  a part or a voltmeter in series goes back to the AI, with the drawing shown.
  A battery or source is drawn with its + where the current leaves it and a
  diode with its anode where the current comes in (before, an LED on the top
  row was drawn backwards against the battery); an LED whose anode the wires
  put on a named "B1-" goes back as the wrong way round, with what to write.
- **Each question reaches the right builder.** A control or electronics
  question reaches MAKE CONTROL or MAKE ELECTRONICS even without the word
  "circuit", and is never offered as a grid picture; a circuit to draw with an
  Arduino in it is not offered as a program unless the code is asked for too.
  The instruction lines line up as the model reads them.
- **Tables by column name.** MAKE SHEET formulas may name columns:
  `=[Qty]*[Price]` is this row's cells, `=SUM([Cost])` the rows above. Lantern
  writes the cell names, so a formula copied down a column cannot point at the
  wrong row. A formula written with cell names that looks at another row than
  the rest of its column goes back with the formula to write.
- **Hydraulics:** a single-acting cylinder's extend speed is metered in (said
  when meter-out was asked); compressors, exhausts and air in an oil circuit
  point at MAKE PNEUMATIC.
- **Bench:** three new make questions -- `make-pneumatic` (push to extend,
  automatic return), `make-control` (a motor starter with its holding contact,
  overload and run light) and `make-electronics` (an Arduino pin switching a
  12 V relay through a transistor: the base resistor and the coil's diode are
  checked). Each checks what the circuit does, not just its parts. The bench
  has 24 make questions; totals change from 1.17.0.
- **Tests:** `tests/pneumatic.js`, `tests/control.js`, `tests/electronics.js`,
  `tests/sheet_names.js`; `tests/browser/domains_e2e.py` drives all four
  through Chat in Chromium with a stand-in model.

## 1.17.0 — Hydraulic circuits correct by construction (2026-10-29)

Adam spotted that the 35B's bench drawing for "a pump takes oil from a tank and
feeds a cylinder through a valve, and the oil returns to the tank" was wrong:
the cylinder looked single-acting with no spring, and the return came off the
line between the valve and the cylinder. It was mostly Lantern: the AI wired
each pipe the way current goes round an electrical loop (Lantern's
instructions asked for exactly that), Lantern's valve had two ports (no P, T,
A, B), the layout put the return on the cylinder's feed port -- a short to
tank -- and only "the pump reaches the tank" was checked, so the bench passed
it. Its own model answer had the same short. Adam's direction: make the
correct drawing the path of least resistance for any AI model, with the
drawing rules and the hydraulic flows baked into the tool, so complexity can
be added easily.

- **MAKE HYDRAULIC: the AI names the parts and what each does; Lantern does
  every pipe.** `pump P1 "20 L/min"`, `relief R1 "150 bar"`, `cylinder C1
  double "press ram"`, `motor M1`, `valve V1 C1 4/3 tandem solenoid`, `flow F1
  C1 extend meter-out`, `check K1 C1`, `gauge`, `filter`, `accumulator`,
  `note`. Lantern draws the one correct circuit in the ISO layout: the power
  unit at the bottom (tank, strainer, electric motor, pump, relief valve to its
  own tank), the pressure line along to each valve's P, each T to a tank of its
  own, A to the cap end and B to the rod end of the cylinder it works (or a
  motor's two ports), a flow control on the line it meters with its check
  letting oil back freely, a pilot-operated check nearest the cylinder with its
  pilot line (dashed) from the other line. Port letters on every valve.
- **Defaults, said.** No relief valve: one is added ("every pump needs one").
  A cylinder with no valve gets a 4/3, spring centred, worked by a lever. One
  valve gets a tandem centre (the pump unloads at rest), several get closed
  centres. A single-acting cylinder gets a spring and a 3/2. What cannot work
  is changed and said: a tandem or open centre beside other valves on one pump
  line (it would send all the pump's oil to tank). Chat and the drawing say
  what Lantern added or changed.
- **Checked as pipes.** Before anything is shown, the drawing is walked as
  pipes: no line from the pump to tank except through the relief valve, every
  valve's P on the pressure line and T to a tank, every cylinder port joined
  to its own valve. Two valves for one cylinder, a valve for a cylinder that is
  not there, or a valve Lantern does not draw yet (sequence, reducing,
  counterbalance ...) go back to the AI with what it can use instead.
- **The older form is piped the same way.** A MAKE SCHEMATIC block in hydraulic
  mode (parts and wires, what models wrote before) is read for its parts and
  which valve works which cylinder, and Lantern does the piping: the 35B's
  pump -> valve -> cylinder -> tank now draws as a correct circuit at once, with
  no correction round.
- **The bench checks the circuit**, not just that four parts are connected; its
  model answer is a MAKE HYDRAULIC block.
- **Draw's Hydraulics palette** has the ISO symbols too: 4/3 (closed and tandem
  centre), 4/2 and 3/2 valves, a spring-return cylinder, a motor turning both
  ways, relief, check and flow control valves, an electric motor and an
  accumulator. Draw draws dashed lines (pilot lines).
- A new part is one entry in the builder's list of roles and one place in the
  layout; the checks stay the same.
- **The library starts first.** start-lantern gives kiwix-serve up to 10 s to
  answer before it starts the AI model: on a slow USB port the model's read
  held a library started after it for 14 minutes.
- Tests: `tests/hydraulic.js` (in npm test), `tests/browser/hydraulic_e2e.py`
  (Chat with a stand-in model, in Chromium); the kit test checks that the
  library answers before the engine starts.

## 1.16.1 — Lantern Watch from two real laptops: no stall on a slow port, warnings only for a real shortage (2026-10-29)

Adam loaded the 35B with 1.15.0's watcher on two laptops from the same USB
stick: his 32 GB work laptop (a USB 3 port, 120-146 MB/s, 2 1/2 minutes) and
his 64 GB home laptop (a USB-C port through which the stick read at 20-29
MB/s, 15 minutes). Their logs (kit/logs) showed:

- **The watcher stopped for 14 minutes on the slow port.** Its log has no rows
  from 30 s until the model was read, and the black window printed nothing
  meanwhile. llama.cpp asks Windows for the whole model at once (prefetch),
  and anything else that touches the stick waits behind it -- the library
  (kiwix-serve) only started then too. The watcher's first log write, at
  30 s, got stuck in that queue. Now nothing is written while the model
  loads (the rows stay in memory and are written at ready, stop or exit),
  and the watcher's working directory moves from start-lantern's, on the
  stick, to the temp folder. The live test now runs past 30 s and checks
  that nothing is written, the watcher still answers, and the log has a row
  every second or two all through the load.
- **"Heavy" only for a real shortage.** At work the warning came from
  Windows' commit charge at 98% (the prefetch) while 5 GB was still free --
  the laptop stayed smooth with a video playing, Fusion 360 open and a copy
  running. Commit near the limit now counts only when free memory is low
  too. And "tight" no longer comes from paging alone: at home it came with
  38 GB free. Paging counts when less than 4 GB is free. Both laptops' loads
  are new watcher stories (`watch_work_prefetch`, `watch_free_paging`): no
  warning, in the Python and the PowerShell watcher alike.
- **The warning stays on the loading screen at least 20 s** (Adam's was gone
  before he had read it), and says the AI is still loading: "It may stop
  responding for a minute or two, but the AI is still loading. Please wait,
  and do not click or open anything meanwhile."
- **When to ask about memory is unchanged.** The one time it asked (16.7 GB
  free for the 35B), the model was still in memory from the load before,
  which the watcher cannot see beforehand; the loads after it confirm the
  rule.
- The kit README says what a port does: 145 MB/s in a USB 3 port, 26 MB/s
  through a USB 2.0 port or adapter, for the same stick. Watcher version 1.1.

## 1.16.0 — The app audit: Draw, Code Lab, Sheets, Writer, Slides, Calculator (2026-10-29)

Adam asked for every module to be gone through, its mistakes fixed and what
it lacks next to the programs people know listed, so he does not have to find
them himself. Each app was used for real in Chromium (desktop and phone
width), its bugs fixed with a test each, and its missing features written up
for Adam to choose from (the findings PDF that comes with this release).
Built on 1.15.0 (Lantern Watch); nothing in the watcher changed.

- **Every app: NOT saved is said.** When the browser's storage was full,
  Lantern's store dropped the save without a word: the apps said "saved" and
  the work was gone after closing. A refused save is now kept in memory for
  the session and read back first, `set()` says it failed, and a red bar
  says Not saved; Writer, Code Lab and the others say NOT saved where they
  said saved. And when the storage was already full as Lantern started, its
  test write was refused and Lantern ran as if nothing had ever been saved:
  every document seemed gone (they were still there). It reads them now,
  and says Not saved when a change cannot be kept. Esc closes the dialog
  on top in every app.
- **Draw.** A real history: Undo and Redo, Ctrl+Z / Ctrl+Y, one eraser drag
  is one undo, Clear can be undone (Undo after erasing took away a
  different shape). Filled shapes are erased from inside. Points are kept
  to a tenth of a pixel, so about three times more drawing fits; past the
  limit a notice stays on screen (it stopped saving silently).
- **Calculator.** A number after = starts a new sum (2+3= then 7 gave 57);
  an operator goes on from the answer itself (1/3= x3= gives 1); an error
  keeps the sum and says why; open brackets are closed; 2π, 2 MR and 2 e
  multiply; 50% is 0.5; memory and RAD are kept and shown; the keyboard
  takes letters, e and comparisons; dialogs keep their keys. Shared with
  Sheets, Assist and Chat: tiny and huge results keep their digits
  (Planck's constant x2 was 0, 10^300 Infinity), trig is exact at quarter
  turns and TAN(90) undefined, LOG(x, base), ROUND and MOD as Excel, FACT of
  a fraction an error.
- **Sheets.** Typing is kept when another cell is clicked or the sheet is
  left (it was thrown away); clicking a cell while a formula is typed puts
  the cell in it; formulas read text cells; IF guards a division and gives
  text; IFERROR; =PI(); errors as Excel names them (#DIV/0!, #VALUE!,
  #NAME?), and an error or a loop inside a range shows in its total (a SUM
  over a 1/0 looked right); 1,500, $12.50 and 10% are numbers; Excel's
  keys; CSV import replaces the sheet or opens a new one, and says what did
  not fit (rows past 100 went without a word); page edges no longer catch
  clicks meant for cells; the chart prints alone, with its bars.
- **Writer.** Pasted and imported HTML keeps its structure, not its styling
  or script; Save .txt has one line per paragraph; Save .html has the title
  once and table lines; opening a document does not change its date; the
  last words are saved when the page closes; Normal text and Clear keep the
  order of headings; the toolbar no longer covers the first item of other
  apps' lists; Fit width fits a phone; printing on a paper size starts at
  the top; Backspace at a page edge joins paragraphs.
- **Slides.** Space or Enter on Present no longer stacks shows that cover
  the app; on a phone the left third (or a swipe) goes back and an X ends
  the show; words shrink until the slide fits; pasted text is cleaned;
  transparent PNGs on white, not black; a picture the browser cannot show
  (HEIC) is refused; Outline .txt imports back as the same deck; Ctrl+Z no
  longer empties the deck title; thumbnails work by keyboard.
- **Code Lab.** Find marks the match in yellow and keeps the cursor in its
  box (a second Enter typed a line break over the match); Replace all, Tab
  and Ctrl+/ on hundreds of lines take a moment, not 7 to 27 seconds; Ctrl+Z
  takes back a word, not a letter; Ctrl+/ takes off one comment marker; red
  line numbers move with their lines; a typed extension (blink.py) picks
  the language; JavaScript mistakes have their line; Python one-line blocks
  and the last item of an Arduino enum are not called mistakes. Ladder: a
  rung whose ; was left out is said and stays a rung of its own; tags
  ignore case, as in Logix; OSR and OSF. Ladder -> Structured Text: TOF's
  .TT, RTO kept until RES, RES on timers and counters, CTU with CTD on one
  tag (CTUD), CTD as Logix counts, presets changed by MOV, LIM outside a
  band, Logix names like Local:1:I.Data.0; and not from ladder with
  mistakes in it. Run prints NaN, Map, Set and errors as they are, waits
  for its timers (up to 10 s), reports a failed promise, and says when
  output was cut at 500 lines. The ladder drawing fits wide rungs and long
  tags and stays readable on a phone.
- Tests: `tests/storage_full.js`, `tests/draw_symbols.js` (more), `tests/calc_audit.js`,
  `tests/sheet_audit.js`, `tests/writer_audit.js`, `tests/slides_audit.js`,
  `tests/codelab_audit.js`, all in `npm test`; each app also checked in
  Chromium at desktop and phone width.
- Not changed yet (in the findings PDF): Writer's Save .pdf paper settings,
  undo for Replace all, the phone toolbar, Find across paragraphs; Slides on
  a phone with a long deck; Sheets' grid is still 100 rows by A-Z; Draw's
  delete by touch; the Calculator has no text field on a phone.

## 1.15.0 — Lantern Watch: the truth while the model loads, and no freeze from it (2026-10-28)

From Adam's USB kit. The 35B took minutes to load from the stick, parts of
the laptop froze meanwhile, and people clicked around and made it worse. The
start scripts picked the model by total memory, and the loading bar was an
estimate from the file size. (1.14.3 is on main: the 35B scored 118 of 118 on
it, run 17.) Lantern Watch was written in another thread as a drop-in for
1.14.3 and merged here:

- **Free memory, not total.** `kit/lantern-watch.ps1` (Windows) and
  `kit/lantern-watch.py` (Linux, Raspberry Pi, Mac; Python 3, standard library
  only) check free memory before the engine starts. When the picked model
  does not fit just then, a small window asks: the largest smaller model that
  fits (the choice it makes by itself after 60 s), load anyway, or stop to
  close programs. A model named by hand (`35b`, `MODEL=`) is never switched,
  only warned about; with no way to ask (Linux without zenity) it takes the
  first choice and says so. 8 GB laptops are asked only when more than
  1.5 GB would have to be pushed out.
- **Gentler.** On Linux and Mac the engine runs at `--prio -1` (nice 5,
  SCHED_BATCH threads). Windows keeps normal priority: llama.cpp's LOW leaves
  Windows 11 power throttling on. `LANTERN_PRIO=1` tries the BelowNormal
  priority class there instead (untested); `LANTERN_PRIO=0` turns `--prio`
  off.
- **The real story.** The watcher measures the bytes read from the model's
  drive, free memory, paging and the engine's memory, once a second. The
  black window's title counts up ("Lantern AI: loading 43%, about 1 min 29 s
  left") with a `[Lantern]` line when something changes; on Linux the kit
  window shows the same with a real progress bar. It answers
  `http://127.0.0.1:8082/status` (`LANTERN_WATCH_PORT`), for this computer
  only, with CORS for Lantern's own address only, and the start script tells
  the page its port (`&watch=8082`).
- **The loading screen reads it** (`AI_SERVER_WAIT`, `AI_SERVER_WAIT_VIEW`).
  Beside `/health`, the page asks the watcher (given up after 900 ms, so the
  loop keeps its pace) and shows its sentence ("Reading the AI model from the
  USB stick: 7.7 of 18.1 GB at 120 MB/s, about 1 min 29 s left."), its
  measured progress and time left, and its advice on a line of its own -- a
  slow USB port, the smaller model and why. When memory has run out the
  advice comes first, as a warning ("It can look frozen for a minute or two.
  Please wait, and do not click"), stays for a minute if the busy computer
  stops answering, and the corner button says "low memory, please wait". The
  bar never moves back; the watcher's load time is the one remembered; a
  watcher and a server that both go quiet mean start-lantern has stopped, said
  within 5 s instead of a minute. With no `&watch=` (an older start script),
  on a phone on the Wi-Fi (its own 127.0.0.1 is not the laptop's), or with no
  answer for 5 s, the screen is the 1.12.8 estimate as before.
- **Stopped for memory.** When the person chooses to stop, start-lantern says
  why and stops; the Linux kit window (told `FAIL memory`) says what to close
  and offers Start again.
- **Logs** of every load in `kit/logs` (`loads.csv`, the last 20 `load-*.csv`,
  `last-load.json`, `last-plan.json`), written every 30 s, to tune it from real
  computers. `kit/logs` is in `.gitignore` and never in `Lantern.zip`.
- Without Python 3 or the watcher files, start-lantern runs exactly as in
  1.14.3 (no `--prio`, no `&watch=`); a Mac whose `python3` is only the
  developer-tools stub skips the watcher, so no installer pops up.
- Tests: `tests/lantern_watch/run_tests.py` (165 checks: the plan cases, seven
  load stories, and the PowerShell and Python watchers agreeing sample by
  sample when pwsh is installed); `tests/ai_server_watch.js` (the loading
  screen against the watcher's own example statuses); `tests/ai_server_watch_live.js`
  (the real `lantern-watch.py` against a stand-in engine, read by the page
  over HTTP with CORS enforced, ready, the load log); the kit test runs
  start-lantern with the watcher in the kit (`&watch=`, `--prio -1`,
  `LANTERN_PRIO=0`) and without it.
- Not yet run on Windows itself (the CIM counters, the drive's bus type, the
  question window, the `.bat` hooks under cmd.exe), on a Mac, or on the Pi with
  the exFAT stick: the PowerShell watcher ran here under PowerShell 7 on Linux.
- From Adam's first self-test on Windows (PowerShell 5.1): a model path typed
  as `kit\models\...` had no drive letter, so the drive's read counter was not
  found (`drive=no`). The Windows watcher now makes every path full first
  (start-lantern.bat already passed full paths; `MODEL=` may not).
- From Adam's first loads on Windows (the 35B from a USB stick, 2026-10-29):
  the free-memory question, its countdown and "load anyway" worked, but the
  watcher said nothing until the model was ready. Its log showed why: before
  its first reading it asked Windows' storage tools what kind of drive the
  stick is and created its log file there, and with the stick reading the
  model at full speed that took 125 s (the 4B, read in 30 s, was measured
  from the start). Now the plan works out the drive's kind before the engine
  starts, while the stick is idle; the watcher takes its letter from the path
  and, if needed, Windows' instant drive type, takes its first reading at
  once, and keeps its log off the stick until the model has loaded (rows go
  to the temp folder meanwhile, and move to `kit\logs` at ready, with any
  left there by a load that was cut off). `last-load.json` says how soon the
  first reading came (`firstSampleMs`). Tested under PowerShell 7 here
  (`tests/lantern_watch/live_ps.py`); the self-test shows the instant check.
- Code Lab's ladder: a new ladder file, the rung-text reference and two
  comments showed the start/stop rung as `XIO(Stop)`, while the example, the
  AI's prompt and Lantern's own check (1.13.3) use `XIC(Stop)` for a Stop
  wired normally closed. Adam asked about it. They all say `XIC(Stop)` now,
  and the reference explains that XIC and XIO examine the bit, not the
  switch: a normally closed Stop or overload has its bit on until it is
  pressed or trips; XIO is for "only while this is off" (an interlock, a
  fault, a counter not yet done).
- Draw's schematic symbols, from Adam's Hydraulics drawing: right-clicking a
  placed flow arrow did not delete it -- the right button placed a new arrow
  first, and the delete took that one (with the Pen it left a dot). Only the
  main button places or draws now; a right-click (or a Mac's Ctrl-click)
  only deletes. And a flow arrow could only point right: **Turn** (or the
  **R** key) turns the symbols you place a quarter turn clockwise -- flow and
  force arrows any way, a cylinder standing up, a pump on its side -- and the
  arrow in the button's name turns with it. A faint copy of the symbol
  follows the pointer, so you see where and which way it will land (not for
  Label, which asks for its text). `tests/draw_symbols.js`.

## 1.14.3 — Bench run 15, the 4B again: a sum glued with *, newtons over g, the line that needs the 2 (2026-10-28)

Adam ran the 4B on 1.14.2 with no library: **88 of 96 (92%)** -- core
30/32, fresh 7/7, hard 9/10, made 19/21, conversations 15/16, puzzles 8/10
(without the tools 1/6, not scored). On the same 96 questions run 14 (1.14.1)
scored 79: every miss 1.14.2 aimed at passed -- the satellite with its
retyped number, the made-up battery, the mayor, both lamp circuits, the
slides, the planner, both document questions -- and the house, the knights
and "Is this how you work?" passed too. Of the eight left, Lantern can catch
six:

- **Divided by g.** `=70*ANS/9.80665` for a 70 kg person's weight on the
  Moon in newtons. A formula that divides by 9.80665 (9.81, 9.8) when the
  question asks for newtons is questioned: that gives kilograms-force.
- **A sum glued with \*.** `=60*5/1000+100*5/1000*0.15*30` -- the lines for
  both kWh and for the price over 30 days, joined with * -- multiplies only
  the TV's part (2.55 dollars for 3.60). A line that is two earlier lines
  joined with * or /, one of them a sum, is questioned with the brackets
  (`=(60*5/1000+100*5/1000)*0.15*30`, or `=ANS5*ANS4`).
- **Amp-hours any wrong way.** `=60/3` "amp-hours" (1.14.2 caught only
  watts x hours). With one current and one time in the question, amp-hours
  that are not amps x hours (times the days or weeks it counts) are
  questioned with 5 A x 3 h = 15.
- **The nearest clinic's phone number.** "NEED: the name or address of the
  clinic" is answered by Lantern: no place's phone number, address or
  opening hours are in its library.
- **A note after END.** The parallel circuit's `note Rt = ...` came after
  END in both of the 4B's blocks, so Lantern asked for the formula it had
  been given. Note lines straight after a schematic's, drawing's or wheel's
  END are now part of it.
- **TRACK.** "swap person at position 2 and person at position 4" was not
  read as places; it is now ("at position 2", "in position 2"). And told
  only that no line moved 2 places for "two places to its left", the 4B put
  2 in both of its "left of" lines, and the one for "directly to the left"
  fell off the row: Lantern now pairs the steps' place phrases with the
  block's lines and names the one line that needs the 2.
- Left as the model's: the game-show doors with a host who does not know,
  and a house drawing stuck repeating one line.
- Tests: `tests/bench_run15.js` (16 checks from the 4B's replies); every
  passing reply of runs 13, 14 and 15 (176) re-checked: none newly
  questioned.

## 1.14.2 — Bench run 14, the 4B: what Lantern can catch for a small model (2026-10-28)

Adam ran the bench with Qwen3.5-4B (the model Lantern picks on 8 GB
computers) on 1.14.1: **100 of 118 (85%)** -- core 31/32, fresh 7/7, hard
8/10, library 19/20, made 14/21, conversations 14/18, puzzles 7/10. The 35B
scored 118 of 118 on the same build, and 1.14.1 went to `main`. The 4B is
the one most kits will run, so its misses show where Lantern's checks fall
short. About two thirds were Lantern's to catch; the rest (the game-show
doors with a host who does not know, knights and liars and the coin cups
answered without the puzzle tools, "Is this how you work?", a house with a
tiny roof, a drawing stuck repeating one line) are the model's, and Lantern
does not write the bench's answers into itself. Everything below is a check
on the reply, not a change to what the AI is told, so the 35B's replies are
graded as before.

- **Lantern made two of them.** The 4B drew both lamp circuits with lamps
  labelled "LED"; Lantern's label check (1.13.4) sent them back as diodes,
  and both lost their lamps. A lamp labelled LED, bulb or light is a lamp.
- **Parallel asked, series drawn.** Three resistors and two lamps "in
  parallel" were drawn as one loop through every part. When the question
  says parallel, two parts of a kind wired to each other go back once, with
  how to wire each across the source.
- **Slides and the planner against the question.** 2 slides for "4 to 6
  slides" goes back with the count; a plan with no line on a date the
  question gives ("starting one week from today" -- the 4B wrote "in 1
  month", the line in Lantern's own example) goes back with that date.
- **A made-up input.** `=RUNTIME(10,60)` for "How many hours will my battery
  run a 60 W light?" -- 10 passed as a unit factor. A bare number in a
  required input of one of Lantern's quantity functions must come from the
  question (or two of its numbers combined); otherwise it is questioned.
- **Amp-hours from watts.** "180 amp-hours" from 60 W x 3 h is watt-hours:
  questioned, with amps x hours (5 x 3).
- **A result retyped with its own rounding.** `=1436.06/60` after Lantern
  worked out 1435.7027: Lantern now runs `=ANS4/60` itself, and puts the
  new number in the sentence, when that leaves nothing to question -- no
  turn spent (the 4B's first reply was right but for this; questioned, it
  then asked for Earth's mass). Only numbers of four or more figures within
  0.2% of an earlier result, and not in the question.
- **What Lantern knows, it says.** A NEED for a planet's mass, GM, radius,
  gravity, escape speed or orbit is answered from PLANET; a NEED for the
  town, asked who is mayor right now, is answered that no place's office
  holder right now is in the library. "No quote says methane" now quotes
  the passage sentence that does say it.
- **Not in the document.** Said after seeing 2 of a manual's 5 pages, the AI
  is asked once to READ the page that may say it; and an own-knowledge guess
  about "this compressor" (most compressors have a 1-year warranty) is left
  out of the answer, with a note saying what was left out.
- Tests: `tests/bench_run14.js` (33 checks from the 4B's own replies; where
  Lantern sends something back, the reply that comes back is scripted).
  Code Lab's and the make-docs tests accept Lantern questioning first.

## 1.14.1 — Bench run 13: a retype with letters dropped, the size of a square, a tank valve held open, a seal-in on the coil (2026-10-27)

Adam's run 13 (Qwen3.5-35B-A3B, sees images, Lantern 1.14.0, with the
library): **113 of 118 (96%)**. Core 32/32, fresh 7/7 (both new Places
questions: the AI wrote `=DISTKM("Nairobi","Mombasa")` and
`=BEARING("Tulsa","Dallas")`), hard 10/10, library 20/20, conversations
18/18, made 18/21, puzzles 8/10; without the tools 4/6 (not scored). The
shelf questions were skipped: this kit has only Wikipedia. 1.14.0 went to
`main` on these results. The five misses:

- **Refrigerator again.** The next line typed `REMOVE("rotarigef","r")` --
  Lantern's "rotaregirfer" with three letters dropped -- and the retype test
  (1.13.4) missed it: every letter of rotarigef is in rotaregirfer and most
  are in the same order, but it is a quarter shorter. Lantern then repaired
  the sentence to the AI's own wrong chain ("otaigef", 7). Now a word whose
  letters are all in an earlier result, mostly in order, counts as a retype:
  questioned, and when the same reply comes back Lantern runs the lines
  again with its own result (`REMOVE(ANS1,"r")`: otaegife, 8).
- **Robot walk: "NEED: What is the size of a square in meters?"** The
  question counts its moves in squares. Lantern answers that NEED itself
  ("a square is the unit: no size in metres is needed") -- not when the
  question gives or asks for metres -- and the follow-up asks a puzzle for
  its tool block (TURN), not = lines.
- **AccelStepper: the grader was wrong.** The sketch was right (`const long
  moveSteps = 800L`, moved there and back to 0); the grader looked for 800
  with no `L`. It accepts the suffix now, so this was really 114 of 118.
- **Structured Text tank: no PROGRAM, and the valve not held.** The 35B
  wrote a bare VAR block and `FillValve := LowFloat AND NOT HighFloat;`,
  which closes the valve as soon as the level rises past the low float, long
  before the high one -- then copied six lines of Lantern's own MAKE CODE
  instructions after END. Now, for Structured Text the AI writes:
  - code outside PROGRAM ... END_PROGRAM (or a FUNCTION_BLOCK) is questioned;
  - when the question turns something on when one input comes on and off
    when another comes on, an output that is on only while the first is on
    is questioned, with the two ways to hold it (`FillValve := (LowFloat OR
    FillValve) AND NOT HighFloat;`, or set and reset with IF);
  - lines after the block that copy Lantern's instructions are left out of
    the reply;
  - the grader also fails a valve that is not held open between the floats.
- **Ladder: XIC(SealIn).** One rung in plain text, with the seal-in contact
  on `SealIn`, a tag no rung sets. When the question asks for a seal-in,
  Lantern now questions a coil whose own contact is in no branch, naming
  the stray tag ("write XIC(Motor) in its place"). Code written straight
  into a reply, when the question asked for a program and Lantern finds
  problems, now goes back once as a MAKE block does -- in Chat and on the
  bench -- asking for a corrected MAKE CODE block.
- Tests: `tests/bench_run13.js` (29 checks, from the run's own replies);
  Code Lab's "no seal-in" check accepts Lantern questioning it first.

## 1.14.0 — Open modules: library shelves, places and distances, codes, sources & licences (2026-10-27)

Adam asked how Lantern compares with the other offline-knowledge projects
(Project NOMAD, Internet-in-a-Box, RACHEL, Kolibri, Kiwix itself) and then to
"borrow where applicable and allowable to make more open modules for Lantern
and the AI to close the competition". Their lead was content breadth (many
Kiwix books, not only Wikipedia), maps, and data tools. This release borrows
the open parts and ties each one to the AI, so the AI can use it and Lantern
can check the result:

- **Library shelves.** The kit can add more free Kiwix books beside the
  encyclopedia: WikiMed (Wikipedia's medicine articles, about 1 GB), iFixit
  repair guides (3 GB), the Wikivoyage travel guide and PhET science
  simulations (0.5 GB each), and with `shelves-all` the Wiktionary dictionary
  (5 GB) and Wikibooks textbooks (3 GB). Setup offers the practical shelf once
  (N is remembered); `setup-kit shelves`, `shelves-all` and `shelf-<name>`
  fetch them, and `check` lists them (shell and PowerShell). The kit window
  shows the step as "More books".
  - A question reads **the shelf it is about** first, then the encyclopedia
    (`Lantern.library.order`): a snake bite reads WikiMed, a phone battery
    iFixit, getting around Nairobi Wikivoyage. A shelf a question is not about
    is not searched -- Mars is not looked up in iFixit. The Offline library
    panel says what each book is read for.
  - Five bench questions need a shelf (snakebite first aid, oral rehydration,
    an iPhone battery, Nairobi transport, a word's meaning). The bench asks
    them only when the kit has that shelf, and an answer passes only if it
    read and quoted that shelf.
  - Not checked from here: download.kiwix.org cannot be reached from where
    this was built, so the book names (`wikipedia_en_medicine_nopic`,
    `ifixit_en_all`, `wikivoyage_en_all_nopic`, `phet_en_all`,
    `wiktionary_en_all_nopic`, `wikibooks_en_all_nopic`) come from Kiwix's
    catalogue as of mid-2026. Setup looks in the book's own folder, then
    `other` and `zimit`, and says plainly when a name is not found.
- **Places.** Where 7,336 towns and cities are -- every capital, every region
  capital and the big towns -- from **Natural Earth 5.1.2, which is public
  domain**, so the single file stays CC0. Served by the kit or the website,
  Lantern also reads `site/places.txt`: every town of 1,000 people and up
  (135,195), from **GeoNames, CC BY 4.0**. That one is not public domain, so it
  is a separate file with its credit line at the top, never inside the single
  file.
  - Formula functions `DISTKM` (straight-line distance, two names or four
    numbers), `BEARING` (degrees to set off on), `DIRECTION` (in words),
    `LAT`, `LON` and `PLACE` (which town Lantern means). "Paris" is the
    biggest Paris; "Paris, TX", "Paris, Texas" and "Paris (France)" narrow it.
    Accents, St./Saint, other names Natural Earth lists (Rangoon, Kiev),
    D.C./U.S.A./U.K., regions (London, Ontario) and countries by other names
    (Deutschland, Burma, Ivory Coast) all work. Capitals are the official
    ones (South Africa's three, Dodoma, Porto-Novo, Astana; not Johannesburg
    or Lagos). People are counted for the urban area, and PLACE says so.
  - Geography has a **Places & distances** card: two towns, where each is,
    the distance in km and miles and which way to set off.
  - The AI has DISTKM, BEARING and PLACE in its catalogue, two recipe cards
    and two new bench questions (Nairobi to Mombasa; the bearing from Tulsa to
    Dallas), worked out by Lantern.
- **Codes.** `MORSE`/`UNMORSE`, `NATO` (the ICAO radio alphabet: Alfa,
  Juliett), `BASE64`/`UNBASE64` (UTF-8), `HEX`/`UNHEX`, `ROT13`, `CAESAR`,
  `SHA256` and `CRC32`, checked against their published test values, in the
  formula engine and the AI's catalogue (`Lantern.codes`).
- **Sources & licences.** A new section in the Charter (and
  `Lantern.sources`, for machines) lists everything Lantern borrows, where it
  sits and what its licence asks: in the file, CC0 and public domain only;
  beside it, GeoNames (CC BY 4.0), wllama and llama.cpp (MIT), Qwen3.5
  (Apache 2.0), kiwix-tools (GPL 3.0), the Wikimedia books (CC BY-SA 4.0),
  PhET (CC BY 4.0) and iFixit (**CC BY-NC-SA 3.0: a kit sold for money must
  leave the iFixit shelf off**). The Charter shows sections from other
  modules (`Lantern.charterSections`). Suite search finds "Sources &
  licences". README.txt and kit/README.txt say the same.
- Tests: `tests/open_modules.js` (40 checks: shelves against a stand-in
  kiwix-serve with five books, Places, Codes, Sources); the four new modules
  in the AI isolation test (rule 11); the kit's shelves in `kit_offer.py`.
- `tools/make_places.js` builds both place lists; how to fetch its inputs is
  at its top.

## 1.13.4 — Bench run 12: retyped lines run again, a rung in plain text, lamps drawn as resistors, Show what was made (2026-10-27)

Adam's run 12 (Qwen3.5-35B-A3B, sees images, Lantern 1.13.3, with the
library): **113 of 116 (97%)**. Core 32/32, fresh 5/5, hard 10/10, library
20/20, made 19/21, conversations 18/18, puzzles 9/10; without the tools 3/6
(not scored). Run 11's misses passed: the fuel (questioned with the sum,
then 28), the two-coin cups, the hens, the P1AM and stepper sketches. Adam
asked about the three that failed, and could not see the circuit or the
ladder to check them:

- **Refrigerator.** Lantern's `=REVERSE("refrigerator")` gave rotaregirfer,
  but the AI's next line typed `REMOVE("rortegifer","r")` -- its own copy with
  two letters dropped -- instead of ANS1, the third line copied that line's
  result, and the sentence put `{ANS2}` (a word) where the count goes: "which
  has otegife letters". Lantern's check missed it (rortegifer is four edits
  from rotaregirfer). Now:
  - a line that types out an earlier result with mostly the same letters
    (`sameLetters`) is questioned, as near spellings were;
  - a `{placeholder}` holding a word right before "letters", "words",
    "characters" ... is questioned, naming the line that counts;
  - when the AI's one correction still types results out, Lantern runs its
    lines again with its own results in place (`rechain`: rortegifer → ANS1,
    otegife → ANS2), puts them into the sentence ("rotaregirfer", "otaegife",
    {ANS2} → {ANS3}: 8), and the notes under the answer say both. The row
    records `rechained` and `repaired`.
  - the nearest spelling wins when a word is close to two results.
- **Ladder: one correct rung in plain text, "no MAKE block".**
  `[XIC(Start) ,XIC(Motor) ]XIC(Stop)XIC(Overload)OTE(Motor);` -- right this
  time, with the normally closed Stop on XIC -- but written in the reply with
  no MAKE block and no fence. Chat's checks for code in a reply now find
  ladder rungs on their own lines (and a one-rung fenced block), and the
  bench's MAKE path grades code in the reply the way Chat checks it, when the
  question asks for a program (`Lantern.aiAct.fromReply`; the row records
  `codeInReply`). A rung with XIO on the normally closed Stop is questioned
  there too.
- **Two lamps drawn as resistors.** `part R1 resistor "Lamp 1"`: two resistor
  symbols labelled as lamps, which the model, shown the picture, kept. A part
  whose label names another kind Lantern draws (lamp, motor, switch, diode
  ...) goes back once: "a lamp is a part of its own -- write part R1 lamp".
  Labels that name the part's own kind ("LED resistor") or a battery on a
  source are left alone.
- **A questioned schematic is drawn anyway**, with what Lantern questions under
  it, instead of "nothing was made" -- so the person sees what Lantern means.
- **Show, in the bench.** Each result has a Show button: why it failed, what
  the AI replied (its first reply too, when it was asked again), the puzzle
  blocks, and for a thing it made, the thing itself -- the circuit, the
  drawing, the program with its ladder picture -- rebuilt from the saved reply
  exactly as Lantern built it. **Open saved results…** opens a run saved as
  JSON the same way, so a run from another computer can be looked through.

Tested:
- New `tests/bench_run12.js` (21 checks) with the run's replies
  (`tests/fixtures/bench_run12_replies.json`): the letters questioned, run
  again and passed in Chat with the notes, and what is left alone; the rung in
  plain text found, checked and passed through the bench's MAKE path, prose
  that only mentions XIC, a question that asks for no program; the lamps
  questioned, corrected and passed, and labels left alone; Show on the lamps
  and ladder rows.
- `tests/ai_layer.js`: Show and Hide on the bench rows, and Open saved results.
- In Chromium: run 12's JSON opened with Open saved results, Show on the
  lamps, ladder and letters rows (the circuit and the ladder picture drawn).
- All suites pass.

## 1.13.3 — Bench run 11: results put in, two places, the lesson asked about, EXAMPLE as code, fuel the right way round (2026-10-27)

Adam's run 11 (Qwen3.5-35B-A3B, sees images, Lantern 1.13.2): **87 of 94
(93%)**. Core 32/32, fresh 5/5, hard 9/10, made 18/21, conversations 15/16,
puzzles 8/10; the same puzzles without the tools 3/6 (not scored). The
library was not reached this run, so its 20 fact questions and two library
conversations were not asked (`"library": null` in the results). Fixed since
runs 9 and 10, with the model's replies: 3 dozen eggs, the house, the sun and
the sea, the parallel resistors, the oil-change steps, the queue, the
warranty answer and reading another page. Seven of the rest were Lantern's to
fix:

- **Refrigerator: the corrected sentence still typed its own results.** The
  AI's lines were right (`=REVERSE("refrigerator")`, `=REMOVE(ANS1,"r")`,
  `=LEN(ANS2)`: otaegife, 8) but its sentence said "otageifer" and 7. Lantern
  questioned the 7 only: two swapped letters and an extra r were three
  edits, over the limit. A swap now counts as one slip, so the spelling is
  questioned too. And when the one correction comes back still typing
  Lantern's results its own way (the run sent the same sentence back),
  Lantern puts its results into the sentence -- only a word close to exactly
  one worked-out word, and a number only when exactly one result is missing
  and exactly one number matches nothing -- and the note under the answer
  says what it changed ("otageifer" → "otaegife", "7" → "8"). The bench row
  records it (`repaired`).
- **Two-coin cups: "two places to its left" written as one place.** The block
  said `swap holder of gold and left of holder of gold` and ran cleanly to a
  wrong order. A step that moves two or more places now needs a line with
  that number (`2 left of`, `shift right 2`); otherwise the block goes back
  once (`Lantern.aiPuzzleCheck.distances`).
- **Hens: LESSON: HEN HEALTH read the Health tile's guide on people.** The
  AI's two words matched the Health guide's title strongly and Chickens &
  eggs only by "hen" in its text, so only the Health guide was sent. The
  person's question now counts too (0.6 of how well each lesson matches it),
  so Chickens & eggs comes first; a lesson asked for by its exact title still
  leads.
- **Three programs had "no MAKE block".** The AI wrote `EXAMPLE: <title>`, then
  `language arduino`, the code and END -- the way Lantern had shown it a
  tested example (`EXAMPLE 1: ... / language arduino / code`). Now:
  - an `EXAMPLE:` line with code right under it (a language line, or a line
    that can only be code) is a MAKE CODE block, titled from the example's
    name; `EXAMPLE:` on its own is still Chat's command;
  - the example is shown as "Tested example 1: ..." between `<<<` and `>>>`,
    with no line to copy as a reply;
  - the bench's MAKE path runs Chat's commands (EXAMPLE:, LESSON: ...) up to
    twice when a reply has no MAKE block, as Chat does; the row records them.
  With that, the P1AM seal-in from the run passes, and so does the AccelStepper
  sketch (its end filled in: the run saved only its first 1500 characters).
- **Ladder: XIO(Stop) for a normally closed Stop.** Lantern's own prompt line
  showed `[XIC(Start) ,XIC(Motor) ]XIO(Stop)OTE(Motor);`, and the AI wrote it
  for "a normally closed Stop pushbutton": the input is on until the button
  is pressed, so XIO never lets the motor run. The prompt line now says
  `XIC(Stop)` and why, and a ladder block that examines a device the question
  calls normally closed (Stop, overload, limit, guard, float, pressure) with
  XIO goes back once (`Lantern.aiCode.ncProblems`).
- **Fuel for a trip, the other way round.** `=150*10/420` (3.57 litres for a
  420 km trip on a car that does 150 km on 10). New `AI_PROPORTION_CHECK`:
  for distance and fuel (km or miles, litres or gallons, one unit each), the
  distance said with the fuel is the known pair and the other is the trip;
  lines that give something else go back once with the sum ("420 km needs
  420 × 10 ÷ 150 = 28 litres"). Also "per 100 km" and "how far on 25 litres".
- **The results keep whole programs** (up to 6000 characters): run 11's
  stepper sketch was cut at 1500, mid-line.

Not changed: the die and the four houses failed only without the tools.

Tested:
- New `tests/bench_run11.js` (30 checks) replays the run's replies
  (`tests/fixtures/bench_run11_replies.json`; the stepper sketch's last four
  lines filled in, as the run saved 1500 characters): the letters repaired in
  Chat and passed, with the note; what repair leaves alone; the cups block
  questioned, corrected and passed; LESSON: HEN HEALTH reading Chickens & eggs
  and passing, while exact titles and health questions still lead; the three
  EXAMPLE replies built as MAKE CODE, two passing and the ladder questioned,
  corrected and passing through the bench's MAKE path; EXAMPLE: alone run as
  a command there; the example shown between `<<<` and `>>>`; the prompt's
  XIC(Stop); fuel questioned with the sum and passing in Assist, and the
  other ways of asking, and what is left alone.
- `tests/code_lab.js`: the example's new layout (changed with intent).
- `tests/ai_isolation.js`: `AI_PROPORTION_CHECK` added (115 modules).
- All suites pass.

## 1.13.2 — One Lantern folder: install, update and the bench fixes together (2026-10-27)

Two pieces of work were each built on 1.13.0 and each called 1.13.1, and
neither reached GitHub: the double-click installer (1.13.1 (install), below)
and the bench run 9 fixes (1.13.1 (bench), below). 1.13.2 is both, plus a
single way to get and update Lantern.

**Why bench run 10 was 1.12.9 again.** Adam's stick holds
`Lantern_USB_Kit_1.9.1\Lantern\` with `kit\`, `site\` and the single file.
The kit shows Lantern from a `site` folder, never from
`Lantern_Office_Suite.html`, so replacing that file changed nothing. And
`start-lantern` looked in `kit\site` before the Lantern folder's `site`, so even
a new `site` laid over the folder could lose to an older copy in the kit (the
installer also downloaded into `kit\site`). Run 10's 115 replies were word for
word run 9's: the 35B repeats itself exactly at temperature 0, so the next
run's changes will be Lantern's.

- **Lantern.zip: one folder, `Lantern`.** `tools/make_lantern_zip.py` packs the
  launchers, `Lantern_Office_Suite.html`, `README.txt` (new, plain text: what
  each file is, first time, every time, updating), `CHANGELOG.md`, `site/`,
  `kit/` and `docs/`. Never `kit/engine`, `kit/models`, `kit/library` (what
  setup downloads) or a `kit/site` copy, and none of the repository's working
  parts (`src/`, `tests/`, `tools/`, package files). Extracting it into the
  folder that holds a Lantern folder updates it: Windows' Extract All merges
  and asks before replacing; the models stay. It keeps the "may run" mark for
  Mac and Linux and the Windows line endings, and refuses to pack when
  `package.json`, `site/index.html`, `site/lantern-sw.js` and the single file
  disagree about the version.
- **Every push to main publishes it.** `.github/workflows/lantern-zip.yml`
  builds Lantern.zip and puts it on the release `v<version>`, marked Latest,
  with the newest changelog entry as notes, so
  `releases/latest/download/Lantern.zip` is always the newest Lantern. A push
  with the same version replaces that release's zip.
- **Lantern lives in one place: `Lantern/site`.** `start-lantern` (Windows and
  Mac/Linux) and setup look in the Lantern folder's `site` first and use
  `kit/site` only for a kit on its own; when both are there the window says
  `kit/site` is a second copy and is not used. When Lantern is missing, or for
  `setup-kit lantern`, the download goes into the Lantern folder (`site/` and
  `Lantern_Office_Suite.html`) whenever the kit sits in one.
- **The version comes from Lantern's own page.** Setup's check and the Start
  window read `version: "…"` from `site/index.html`, so a newer Lantern laid
  over an older one can never report the old number from a leftover
  `lantern-version.txt`. The Start window prints the version and the folder it
  serves, and how to update.
- **Updating on a Mac or a Raspberry Pi**, in `README.txt` and
  `kit/README.txt`: a Mac's Finder replaces whole folders (models and all)
  instead of merging, so on a Mac `ditto -x -k Lantern.zip "<folder>"`; on the
  Pi, tick "Overwrite existing files" when extracting.
- Lantern 1.13.2 everywhere: the page, the worker's cache, the single file,
  `package.json`.

Tested:
- New `tests/lantern_zip.py`: one top folder; what is in and what never is;
  the run marks and line endings; the same files from a plain folder as from
  git; refusing mismatched versions; and the stick itself:
  `Lantern_USB_Kit_1.9.1/Lantern` with a 1.12.9 `site`, an old `kit/site`, the
  35B model, the engine and the library, with Lantern.zip extracted over it:
  the new Lantern is in place, the model, engine, library and the stick's own
  Pilot Guide are untouched, and both start scripts now show the folder's
  `site`.
- `tests/kit_offer.py`: a Lantern folder with both copies (check and Start use
  the folder's, by its page's version, and say `kit/site` is not used); with
  none (setup puts Lantern into the folder, not the kit); an update for a kit
  inside a Lantern folder; the same for PowerShell (run here with pwsh 7.4).
- `tests/kit_window.py` run with Tk on Xvfb.
- All suites pass.


## 1.13.1 (install) — Install by double-click; the engine built on the computer when it must be (2026-10-25)

Adam asked for setup to be easy: download the zip from GitHub, extract it,
double-click one file, and everything else happens, with popups saying
clearly what to do. Testing on a Raspberry Pi 500 showed why it was not:
double-clicking `setup-kit.sh` opened it in Geany, and choosing the terminal
under Open With only opened a terminal with nothing to run.

- **Install Lantern / Start Lantern at the top of the folder**, one pair per
  system: `(Windows).bat`, `(Mac).command`, `(Linux).desktop`. A desktop
  entry runs on Raspberry Pi OS whether or not the zip kept the files'
  "may run" mark (its file manager asks Execute once); the command finds the
  folder from the entry's own place (libfm passes the folder, GLib the file,
  both tested, with a space in the path too).
- **Lantern's own window on Linux and the Raspberry Pi** (`kit/lantern-kit.py`,
  Python 3 with Tk, which Raspberry Pi OS has): what will be downloaded and
  the room for it; then the steps, the file being fetched, size, speed and
  time left; the questions as popups (Download it / Not now / No, don't ask
  again; Not now is the default for the full Wikipedia); a failure page that
  says why (no internet, drive full, FAT32 stick) with Try again; at the end
  a menu entry and a desktop icon, and Start Lantern now. Start Lantern is a
  window too: the model, loading then ready, Open Lantern, Share with phones
  (restarts on the Wi-Fi address and shows it), Stop; closing it stops the AI.
  Without Tk it opens a terminal, with popups when zenity or kdialog is there.
- The window drives the same scripts as the terminal (`LANTERN_UI=1`: steps,
  files and questions as `@@` lines, answers on stdin), so what is fetched and
  asked is decided in one place. `LANTERN_POPUP=zenity|kdialog|osascript` asks
  the same questions in dialogs from a terminal (the Mac installer uses it);
  `setup-kit.ps1` asks in message boxes with `LANTERN_POPUP=1` (the Windows
  installer sets it) and falls back to the window when none can show.
- **The engine must start here.** Setup now runs the engine once
  (`--version`). The ready-made Linux arm64 engine for b11435 needs GLIBC 2.38
  and GCC 13's libstdc++, so it cannot start on Raspberry Pi OS Bookworm
  (glibc 2.36) or Ubuntu 22.04. Setup says so and offers to **build the engine
  on the computer**: the llama.cpp source of the same build, one static
  `llama-server` (no libraries beside it), cmake fetched with pip when it is
  missing; about 5 minutes on two laptop cores, 10 to 20 on a Raspberry Pi 5.
  Also `setup-kit.sh build-engine`, and `check` says whether the engine starts.
- The engine's library symlinks are copied as plain files: an exFAT stick
  cannot hold symlinks, so setup on a stick stopped there on Linux.
- **A download that breaks off is no longer kept as whole.** `set -e` does not
  hold inside functions called from `&&`, so a model cut off part way was
  renamed into place and the GGUF header check passed. Now the download is
  tried again twice from where it stopped, then setup stops with the `.part`
  kept, and the next run carries on (tested against a server that drops the
  line a third of the way in). Extras that do not finish are said on the
  window's last page.
- **A stick shared by computers with different CPUs** (a laptop and a Pi)
  keeps one engine each: when `engine/linux` holds another CPU's programs,
  this computer's go in `engine/linux-<cpu>`, and start-lantern uses them.
  Before, setup said "have engine" and the build would have replaced the
  other computer's engine.
- Stopping Lantern's window never stops a download that runs in the
  background (they run in a session of their own), start-lantern waits for its
  servers on the way out (so Share with phones restarts cleanly) and stops at
  once when the engine dies at the start; on the Start window a question
  answers Not now by itself after a minute, so Lantern still starts.
- **Lantern itself comes with the install.** Tested on a Windows laptop, the
  installer fetched the models and Wikipedia, but Lantern was missing: the kit
  had always expected the repository's `site/` beside it (or a copy made by
  hand), and a `kit` folder on its own had none. Setup now looks for Lantern
  first (`kit/site`, then the repository's `site/`); when neither is there it
  downloads the main branch from GitHub (about 10 MB), checks it holds Lantern
  and puts `site/` into the kit, with `lantern-version.txt`. `setup-kit lantern`
  fetches the newest (an update), keeping the one in use until the new one is
  in place. Start says plainly when Lantern is missing instead of starting the
  engine with nothing to serve; `check` names Lantern's version and place.
  Shell and PowerShell both; the Linux window shows it as the first step.
- `setup-kit.sh info` gives the window the facts as key=value lines.
- Tests: `kit_offer.py` adds the window's questions and answers, the popups
  (a stand-in zenity), an engine that cannot start, building it (a stand-in
  source tree) and the symlinks; it also runs on a Raspberry Pi now (arm64
  engine stand-in). New `kit_window.py` runs the window on Xvfb: a whole
  install, installed again, start/share/stop, already running, offline, start
  before install, and both launchers opened as libfm and GLib open them.

## 1.13.1 (bench) — Bench run 9: what Lantern could fix (2026-10-26)

Adam's run 9 (Qwen3.5-35B-A3B, sees images, English Wikipedia, 1.12.9):
**98 of 109 (90%)**. Core 32/32, fresh 4/5, hard 9/10, library 20/20, made
10/14, conversations 16/18, puzzles 7/10. The six puzzles asked again with
the puzzle tools switched off ("alone", not scored): 3/6.

**The questions asked twice** were those six puzzles: once with Lantern's
puzzle tools, once without, to show what the tools add. The results table
did not say which row was which. In two pairs the result was backwards: the
two-coin cups failed with the tools and passed without them, and the
refrigerator letters failed both ways. Both were Lantern-side, as were
most of the other misses.

- **The results say which is which.** Each puzzle row is marked "with
  Lantern's puzzle tools" or "the same puzzle with Lantern's puzzle tools
  switched off — not scored".
- **The bench keeps the puzzle blocks.** Each row records every TRACK, TURN or
  SOLVE block the AI wrote, line by line, with what Lantern made of it. This
  run could not show the cups block; the next will.
- **Two-coin cups: a described place written as a name.** Every block that
  gives the run's wrong answer (Yellow, Green, Red, White, Blue, silver under
  Red) puts the silver coin under Red in step 4. The question says "the cup
  directly to the left of the cup holding the gold coin", which is Blue by
  then. The AI worked out the cup itself, against its instructions, and
  TRACK tracked it faithfully. Lantern now compares the block with the
  question (`AI_PUZZLE_CHECK`). A step line that names a cup the numbered
  steps never name goes back once, with the reason. Solvers can add such
  checks: `check(block, question, result)`.
- **The queue: "directly behind".** TRACK read left of, right of, 2 left of
  and holder of, but not behind, in front of, ahead of, before or after. It
  rejected "swap holder of ball and person directly behind holder of ball"
  twice, and the block itself was left as the answer. Those words now work:
  in a queue, front is first. A corrected block that fails too now gets one
  more turn: "work the puzzle out yourself, step by step".
- **Refrigerator: results retyped, and restated.** With the tools, the AI
  wrote `=REMOVE("rotarigerfer","r")`, retyping line 1's "rotaregirfer"
  with its own slip instead of ANS. Without them, it used ANS, then wrote
  "otaeigef ... 8 letters" in its sentence. Lantern only noted the mismatch.
  Now (`AI_RESULT_CHECKS`), once:
  - a = line that types out an earlier result with mistakes is questioned
    ("write ANS1 instead of typing a result out");
  - an ANSWER with no {result} that spells a worked-out word another way, or
    states a number none of the lines gave, is questioned.

  The ANSWER can name any line's result: `{ANS1}`, `{ANS2}` ... (`{result}`
  is still the last line), a word or a number. Chat's instructions say so.
- **READ at the end of an explanation.** The AI wrote two sentences, then
  `READ: page 5`, and Lantern ignored it. A command line counted only when
  it opened the reply or the reply was under 240 characters. That was
  1.11.0's rule for LESSON and MODULES, copied into READ and EXAMPLE. A
  command line that ends the reply now counts too (all four commands). One
  in the middle of a long answer still does not.
- **3 dozen eggs: Lantern answers the NEED.** The AI asked "NEED: How many
  eggs are in 3 dozen?" (`AI_NEED_ANSWERS`, `Lantern.aiNeedAnswer`).
  - Counting words are answered when they are asked about: dozen, score,
    gross, pair, ream, decade, century, fortnight.
  - So is "how many <unit> in a <unit>" that CONVERT knows.
  - Assist and Chat send the fact back for one more turn.
  - What only the person knows ("how many goats do you have") is still asked.
- **Fuel for a trip.** The AI worked out 15 km/L, then 28 L, then multiplied
  by the 10 litres again (280). New recipe card `trip-fuel`.
- **Things the AI makes** (`AI_MAKE_LAYOUT`), each sent back once:
  - **Painted-over shapes.** In the house, two rects drawn last covered the
    walls, the door and the window completely. A filled shape with nothing
    left in view is named.
  - **Above and below.** "A yellow sun above a blue sea", with a blue rect
    filling the picture, is questioned. Shapes are told apart by the
    colours the question names.
  - **Drawing instructions:** later shapes cover earlier ones; things above
    or below each other get their own areas; a roof is a tri on top of the
    walls.
  - **A total is a note, not a part.** The parallel circuit's total
    resistance was drawn as a fourth resistor (`part R_total resistor
    "{=...}"`).
  - **A procedure's steps go in a numbered list.** Plain lines print as
    separate paragraphs with no step numbers.
- **The bench's MAKE path shows a seeing model its picture**, as Chat
  always has: one look, LOOKS RIGHT or a corrected block, which is kept when
  Lantern can make it. Rows record `looked`.
- **Graders.**
  - `doc-not-covered` now accepts "Not in the document. From my own
    knowledge: warranties typically run 1 to 5 years..." (1.12.9's labelled
    own knowledge). It still fails a warranty given for this compressor.
  - `make-sun-sea` takes the lowest blue area as the sea, so a light blue
    sky above it is fine.
- **Which Lantern ran.** Run 10 was 1.12.9 again, word for word the same
  115 replies (the 35B at temperature 0 repeats itself exactly). The kit
  shows Lantern from its `site/` folder, so a new `Lantern_Office_Suite.html`
  on the stick changes nothing. The bench summary line now says
  "Lantern 1.13.1" right after the score, and the panel says which version
  it is before a run. `start-lantern` prints the folder it shows Lantern
  from (the Mac/Linux script also prints the version found there).
  (1.13.2 replaced the update steps given here with one Lantern folder.)

Not changed: the die and the four houses failed only without the tools,
which is what that comparison is for.

Tested:
- `tests/bench_run9.js` (37 checks) replays the run's own replies:
  - the cups block questioned, then corrected and passed;
  - the queue block run;
  - a block that fails twice answered by the AI;
  - both refrigerator replies questioned, and the `{ANS1}`/`{ANS2}` reply
    passed;
  - READ, LESSON and EXAMPLE lines at the end of a reply read;
  - the NEED answered in Assist and Chat (432);
  - the fuel card;
  - the house, sea, total and procedure questioned, with every ideal reply
    in the bench still building clean;
  - the look turn kept and changed;
  - the warranty grader;
  - the table labels and the recorded blocks.
- Two existing assertions changed with intent: a READ ending a long reply
  is now read, and the sun-sea check accepts Lantern's own message.
- `tests/browser/bench_run9_e2e.py` (not in `npm test`) runs the full bench
  in Chromium against a stand-in llama-server that sees images:
  - the labels;
  - the cups corrected and passed;
  - the full-picture sea sent back, then shown to the model as a real PNG
    and kept;
  - the queue;
  - the dozen.
- All 26 suites pass.

## 1.13.0 — Code Lab: real programs, checked; the AI writes them (2026-10-23)

Adam asked for a coding module with more power than the turtle: Arduino,
Python, JavaScript, Structured Text and ladder, easy to switch between, with
links to where each language's tools are installed; its own tile, with the
turtle kept for beginners; the AI able to write programs into it. This is
stage 1. Stage 2, next, is a simulator.

- **Code Lab tile** (after Turtle Code on the home screen).
  - An editor with colours, line numbers, Tab and Shift+Tab indenting,
    auto-indent, Ctrl+/ comments, and Find and replace.
  - Files kept on the device: New, Rename, Delete, Open file…, Save to
    computer (.ino, .py, .js, .st, .lad). The language can be switched at
    any time.
  - **Check** lists problems with their line numbers and marks those lines
    red in the margin. It looks for:
    - Arduino: no setup() or loop(), a missing ;, a library without its
      #include, a pin written before pinMode, Serial before Serial.begin,
      = in a condition, analogWrite on a pin with no PWM, millis() kept in
      an int, delay() in an AccelStepper sketch, P1AM used before P1.init().
    - Python: a missing colon, bad or mixed indents, Python 2 print,
      = in a condition.
    - JavaScript: anything that stops it compiling.
    - Structured Text: blocks left open, a missing THEN or DO, = used to
      assign, a missing ;, undeclared names, reserved words used as names.
    - Ladder: unknown instructions, wrong argument counts, empty branch
      legs, rungs with no output, one coil driven from two rungs, a tag used
      as both a timer and a counter.
  - **Run** for JavaScript, in a sealed Web Worker: no access to the page
    or the person's files, a 2-second limit, at most 500 lines of output.
  - **Ladder**: rung text (`[XIC(Start) ,XIC(Motor) ]XIO(Stop)OTE(Motor);`)
    is drawn as rungs. **Ladder → Structured Text** turns it into an
    IEC 61131-3 program in a new file.
  - **45 tested examples.**
    - Arduino (21): Blink to state machines, servo, 28BYJ-48, AccelStepper
      on A4988/DRV8825/TMC2209, homing, TMC2209 over UART, I2C and parallel
      LCDs, DS18B20, DHT22, HC-SR04, an I2C scanner. Each was compiled and
      linked for an Uno against the real Arduino core and libraries.
    - P1AM-100 (3): checked against the real P1AM library.
    - Python (6, three for the Raspberry Pi): run, with gpiozero's mock pins
      and a loopback serial port.
    - JavaScript (4): run.
    - Structured Text (6) and ladder (5): compiled with matiec.
  - "Build and run it on a computer" shows each language's free tools with
    their addresses written out: Arduino IDE and CLI, the P1AM-100 boards
    URL, Python, Thonny, Raspberry Pi OS, MicroPython, Node.js, OpenPLC,
    Beremiz and CODESYS.
- **Turtle Code.** The old Code tile keeps the turtle and is now labelled for
  first programs, for beginners and children. Its guide points on to Code Lab.
- **The AI writes programs (MAKE CODE).**
  - A program comes in a block: `MAKE CODE: <title>`, `language …`, the code
    with its indents, `END`.
  - Lantern checks it and sends the problems back once. It shows the code
    once, in colour, with Open in Code Lab and Save to computer, and Run
    here for JavaScript. The reply bubble points to it instead of repeating
    it.
  - When a tested example fits the question well, it goes into the AI's
    instructions. The AI can also ask for examples with `EXAMPLE: <words>`.
  - Lantern says where the code came from: "adapted from Lantern's tested
    example …" (a third or more of its lines, not counting lines every
    sketch has), or "written by the AI from its own knowledge". Either way
    it adds "checked by Lantern, not compiled or tested".
  - Code written straight into a reply in a fenced block is checked too,
    with the same buttons. Output, shell commands and data in fences are
    left alone.
  - A new Chat hook, `Lantern.chatReplyViews`, puts views under a finished
    reply.
- **Lantern Bench: 7 program questions.** Blink without delay, AccelStepper
  back and forth, a P1AM seal-in, a Python CSV average, Ohm's law in
  JavaScript, a Structured Text tank fill, and a ladder start/stop. Each
  checks what matters, such as millis() rather than delay(), or a seal-in in
  a branch. Every ideal reply was compiled or run.
- **Help.** Code Lab's guide covers the editor, checks, examples and
  languages with install links, then Arduino setup, the libraries the
  examples need, the P1AM-100 boards, a Raspberry Pi with Python, Structured
  Text in PLC tools, and a ladder rung-text reference. The guide is one of
  Lantern's lessons, so `LESSON: install arduino` finds it.
- **The two screenshot fixes** (from the AccelStepper answer in 1.12.9's
  Chat):
  - An answer from the AI's own knowledge that uses nothing from the
    passages no longer gets a long "own reasoning" list; its sources header
    says the answer uses nothing from them.
  - Code lines are no longer checked as sentences.
  - Any own-reasoning list is capped at 8 lines.

## 1.12.9 — Chat answers from the AI's own knowledge, labelled (2026-10-23)

From Adam's Chat. Two questions were refused even though the 35B knew both
answers: "provide a standard example based on general knowledge of these
components" (Arduino, AccelStepper, a TMC2209 driver) and "How do I set the
date and time on an rpi400". The model replied "my rules strictly require that
all facts and data come only from the provided library passages", and "Not in
my library" after a search that found nothing useful. Chat's instructions said
facts come only from Lantern's functions. That was too strict for code,
how-to steps and commands that the encyclopedia doesn't cover.

- **New rule for Chat's AI.**
  - It still uses Lantern first: = lines for numbers, LOOKUP for facts,
    Lantern's lessons, MAKE for things.
  - When Lantern has nothing, it answers from its own knowledge and begins
    that part with **"From my own knowledge:"**.
  - The library's, the lessons' and a document's "reply exactly: ANSWER:
    Not in my library" become "say so, then, if you know the answer, give
    it anyway, starting with 'From my own knowledge:'". This rewrite is
    applied only on the way to Chat's model.
  - "Not in my library" stays for what no one could know offline
    (tomorrow's prices, today's news, a local phone number or office holder).
  - The safety rules for medicine doses, live mains work and mixing
    chemicals are unchanged.
- **Lantern labels it.** Under every answer that is the AI's own knowledge,
  an amber note says it did not come from Lantern's library or tools, so
  Lantern did not check it. The note also appears when the AI forgot to say
  so: no library, no tools and no MAKE behind a real answer. Questions about
  the AI or Lantern keep their own single note.
- **Numbers.**
  - A general fact the AI knows (steel at about 7850 kg/m³), used in = lines
    and said to be its own, is no longer questioned.
  - A value only the person knows (their battery, their tank) is still
    asked for with NEED. The question back to the AI now spells out that
    choice.
- **Records and the bench.**
  - An own-knowledge answer is not counted as a refusal (`declined`). Chat
    records `own`.
  - The library checks treat "From my own knowledge" as no claim on the
    passages.
  - New bench conversation `chat-own-knowledge`: setting the clock on a
    Raspberry Pi from the terminal, answered and labelled.
- **Code in Chat.** Code in ``` fences shows in a fixed-width font,
  without the fence lines.
- **Assist** (the calculator-style app) keeps its strict rules.
- **Tests.** 13 new checks in `tests/chat_routing.js`:
  - the instructions;
  - the rewritten library line;
  - the Pi 400 and AccelStepper cases;
  - an unlabelled answer still labelled;
  - the mayor still declined;
  - steel's density versus "my battery";
  - the library checks;
  - one note for questions about the AI;
  - Assist unchanged;
  - the label's style;
  - fenced code;
  - the bench conversation.

  Replayed in Chromium with your three questions.

## 1.12.8 — Lantern waits for the kit's model, with a progress bar (2026-10-23)

From Adam's USB kit. start-lantern launched llama-server and opened Lantern
8 seconds later. The 35B model then took about 2 min 20 s to load from the
stick. In that time llama-server (b11435) sends the page but answers every
other request with 503 "Loading model". Lantern checked for a server once,
saw no model, fell back to "On this device" and never looked again. The page
had to be closed and opened. Nothing on screen said the model was loading,
so it was easy to think it had hung and close it.

- **A loading screen with a progress bar.** While the model loads, a screen
  over the apps shows:
  - the model's name and size;
  - a progress bar;
  - the time so far and about how long is left;
  - a request to keep the page and the black Lantern window open, because
    closing either stops the load and it starts over.

  "Use the other apps while it loads" shrinks the screen to a corner button
  ("AI loading 47% — details"). The apps work without the AI meanwhile.
- **It connects by itself.** Lantern asks the server's /health every second.
  The moment the model is ready it connects (model name and vision too), the
  bar fills, and the screen goes. No reload is needed.
- **The estimate.** The start scripts now open the page as soon as the
  server answers. They pass the model's file name, its size, the vision
  part's size and the time the server started (`?kit=1&model=…&bytes=…&t=…`;
  Lantern removes these from the address bar). So the first estimate comes
  from the file size at about 120 MB a second. After that, Lantern remembers
  how long each model took and uses that. Past the estimate the bar slows and
  does not reach the end until the model answers. The scripts' black window
  also says the model takes a while and to keep it open.
- **Other cases.**
  - A page opened by hand (a phone on the Wi-Fi, a reload) gets the same
    screen.
  - A saved page opened while the server is off shows only a quiet corner
    button ("AI server not answering"), and only if this address has had a
    model before. It brings up the screen if the server starts.
  - GitHub Pages and plain file hosts show nothing.
- **Asking while it loads:** Chat now says "the AI model is still loading",
  with no advice about endpoints. The AI app says "the Lantern server on
  this computer (the model is still loading)". The on-device panel no longer
  shows a red "engine could not start" error during the load. It fills in
  once the server is ready.
- **Tests.**
  - 22 new checks in `tests/ai_server_wait.js`:
    - loading, then ready, without a reload;
    - the estimate and the remembered load time;
    - the corner button;
    - asking while it loads;
    - the server off, then starting;
    - no server at all.
  - The kit test now checks the address start-lantern.sh opens and the
    Windows script's hints.
  - Both new modules are tested in isolation.
  - Replayed in Chromium against a stand-in llama-server that behaves like
    b11435 (only the page while loading, 503 for the rest).

## 1.12.7 — Wheel charts; words on a drawing checked; junctions that were never declared (2026-10-22)

From Adam's next Chat with the 35B. The parallel and series schematics came
out right, with their formulas worked out on the picture. The parallel one
took a retry first: the block wired `A1` to `junction1` but never declared
`junction1` as a part. Then came "draw the ohms law power wheel calculator
for educational purposes". The 35B wrote 27 text lines on Draw's grid and
made a gray disc with letters in a grid. Formulas ran into each other
("I=V/R V=√(PR)" read as one), eight were written twice, and three were
missing. On the look turn it said LOOKS RIGHT.

- **MAKE WHEEL**, a new kind. The AI lists the parts, one line each:
  `P watts: P = V x I | P = V^2 / R | P = I^2 x R`. Lantern does the
  sines and cosines. It cuts the circle, paints each part, and sizes every
  word to fit inside its wedge, all items at one size. A long formula breaks
  onto two lines, but never inside its brackets. It shows powers and roots
  as ² and √. Optional `centre`, `note` (with {= ...} worked out) and
  `fill <colour>` lines are allowed. The wheel opens in Draw as ordinary
  shapes. A part named after a colour (Red, Blue …) is painted that colour,
  with white words where it is dark. The AI is told to use MAKE WHEEL, not
  MAKE DRAWING, for a wheel or any labels round a circle. A car's wheels or
  a grinding wheel still go to MAKE DRAWING.
- **Formulas on a wheel are checked.** A formula must sit in the part of
  the letter it works out. No formula may appear twice. On an Ohm's law
  wheel (P or W, V or E, I, R), each formula is worked out by the formula
  engine with V = 12, I = 3, R = 4 and P = 36. A wrong one goes back:
  "P = V x R is not right: … it gives 48, not 36". Right-hand sides alone
  ("P: E x I | I^2R") are checked as that letter's formulas.
- **Words on any MAKE DRAWING are checked.** Text that runs into other
  text, text cut off at the left or top edge, and a formula written twice
  go back to the AI once, with grid positions. When the request is for a
  wheel, the message also points to MAKE WHEEL. The drawing prompt says how
  much room words need (about one cell for every three letters at size 20).
- **The look turn asks whether every word is readable**: none running into
  another, cut off or written twice.
- **A wire to a junction or ground that no part line made** (`junction1`,
  `J2`, `node`, `GND`) now makes that part, so there is no retry.
- **Tests.**
  - 18 new checks: Adam's 27-line drawing; the wheel's layout (no
    clashes, each formula inside its own wedge); the formula checks; a word
    wheel with a centre; a colour wheel; the prompt routing; and the whole
    Chat turn (the drawing sent back, the wheel made).
  - The power wheel joins the bench as its 14th make question.
  - The five new modules are tested in isolation.
  - Replayed in a browser: the undeclared junction1 schematic draws first
    time, and the power wheel opens in Draw.

## 1.12.6 — A ground as the return; the formula goes on the drawing (2026-10-22)

From Adam's next Chat: "draw an electrical schematic showing ohms law in
parallel ... with the formula shown to calculate the resistances". The
35B wired both resistors and the source's return to a ground (wire R1 G1,
wire R2 G1, wire V1 G1), and the drawing came out tangled. It worked the
formula out in = lines in its reply, which Lantern does not run next to a
MAKE block, instead of putting it on the drawing.

- **A ground used as the return to the source** is folded like a junction.
  Each load is wired back to the source's other terminal, and the ground
  symbol hangs on that return. A ground on the way round (battery,
  resistor, ground, battery) is a join too, and keeps its symbol. Both
  now draw as a closed loop or a ladder.
- **Asked for the formula, and the block has no notes?** The block goes
  back once: "the person asked for the formula on the drawing: add note
  lines". The AI is also told to put formulas and values in note lines,
  not in = lines or the answer.
- **Ladder rungs have their names beside them**, clear of the two rails.
- **Tests.** The ground-return block from the Chat, the series ground, and
  the formula request with and without notes. Replayed in a browser, the
  35B's first reply is sent back once and the corrected block shows
  "Req = ... = 66.67 ohm" and "I = ... = 0.18 A", both worked out by
  Lantern.

## 1.12.5 — Ohm's law in parallel: a clean ladder, meters, formulas on the picture (2026-10-22)

From Adam's Chat with the 35B.
- "Draw an electrical schematic that demonstrates Ohm's law in parallel":
  the first block used an ammeter, which Lantern did not have. The
  corrected one put three resistors on a junction, and that drew as a
  tangle.
- "The picture needs the formula with the circuit resistances shown": the
  AI worked the values out with = lines. Lantern questioned numbers that
  came from the AI's own schematic. The AI then asked NEED for the
  voltage, and "voltage source" sent Lantern to the encyclopedia ("Not in
  my library").

What changed:
- **Junctions folded into the wires** (new AI_SCHEMATIC_MORE). What flows
  into a junction is wired to what flows out of it, so the three
  resistors hang one under another like a ladder (the join keeps its
  dot). A part in parallel now hangs under a load rather than under the
  source.
- **Ammeter and voltmeter.** They are schematic parts ("ammeter", "amp
  meter", "voltmeter", "multimeter") and new symbols in Draw's Electrical
  mode.
- **note lines.** `note <text>` puts a line of text under the drawing (a
  formula or values for teaching). Each `{= ...}` in it is worked out by
  Lantern's formula engine, so the numbers on the picture are computed,
  not typed. A note that cannot be worked out is sent back. The AI is
  told it can redraw with notes.
- **Checks.**
  - Numbers in a MAKE block made earlier in the chat count as given.
  - A step whose value the answer states counts as used.
  - A NEED counts as a call for the encyclopedia only for "sources of
    facts", not for a voltage source.
- **Bench**: a 13th make question, a parallel circuit for a lesson with
  the total resistance shown on the picture (2 ohm).
- **Tests.** The Ohm's-law conversation replayed: the junction folded,
  meters, notes, and the follow-up not questioned, with no NEED and no
  library. The Project Context gate passes: 300 modules, 0 errors, 44
  size warnings. 81 AI modules are isolated.

## 1.12.4 — The AI knows it can make documents and PDFs, also in a follow-up (2026-10-22)

From Adam's next Chat. He pasted the manual picture and asked to "fix the
image and make a corrected pdf of it". The 35B said it could not make a
PDF and gave the corrected text in the reply instead. "Proceed with
creating a document using the Writer module" then fetched a lesson on the
writing process (LESSON: document write).

- **MAKE DOC says what it is for.** Lantern shows the document with Open in
  Writer and Save .pdf, so it is how the AI makes a Writer document or a
  PDF. It is to be used rather than LESSON when a document is wanted. The
  command list says "Save .pdf makes a PDF".
- **More ways of asking** (AI_DOC): creating, making, writing, saving, a
  corrected copy or version, "using the Writer module".
- **MAKE: <kind>** (new module AI_MAKE_ASK). When the question does not
  bring the MAKE instructions, the AI is told in one line what Lantern can
  make (a document can be saved as a PDF). For a follow-up such as "go
  ahead", it may reply MAKE: document (or slides, flashcards, plan,
  drawing, schematic, table) to get the format, then make it from the
  conversation.
- **Tests.** Adam's three phrasings, the one-line offer, everyday kind
  words, and a two-turn Chat ("What should a notice say?" then "yes, go
  ahead") that ends with a document and Save .pdf. The Project Context gate
  passes: 299 modules, 0 errors, 44 size warnings. 80 AI modules are
  isolated.

## 1.12.3 — Puzzles: take a coin out, the end cups, the middle cup (2026-10-22)

From Adam's two-coin cup puzzle in Chat. The 35B wrote "take silver from
holder of silver" and then "take silver from White". TRACK did not read
either line, although its own error message listed "take". The AI then
answered alone. It also wrote "swap Red and White" for "the two end cups
swap", naming the cups it guessed were at the ends rather than the ends.

- **take silver from White** (also "out of", "from under", "off"). The coin
  comes out of its cup, so that a later "put silver in ..." places it
  again. Taking it from the wrong cup is caught ("silver is with Blue, not
  White").
- **swap first and last**. "The two end cups swap", "swap the ends" and
  "swap the end cups" all read as swapping the first and last cups.
  "Blue and White swap" reads like "swap Blue and White".
- **holder of middle**, **holder of Blue**: a place or a cup named after
  "holder of" is that place or cup.
- **The AI is told to write places the way the puzzle says them** at that
  step (first and last, middle, holder of gold), never the names it thinks
  are there by then. Lantern works out who is there. The help lists
  "take silver from White" and "swap first and last".
- **Tests.** The puzzle as the 35B wrote it, and as the question words it,
  give Yellow, Green, Blue, Red, White, with gold under Green and silver
  under Blue. Taking a coin from the wrong cup is caught.

## 1.12.2 — Make things from an attached document; Save .pdf (2026-10-22)

From Adam's Chat with his upside-down scan of a grinder manual. The AI
corrected the text on its own, but said it could not make a PDF or use
Writer. While a document was attached, every question had been treated as
a question about it. "Turn this into a PDF", "rewrite it in the writing
module" and "write it in the text writer" did not trigger MAKE DOC. The AI
only ever had 3 of the page's passages, with no way to ask for the rest.

- **A request to make something wins over the attached document**
  (TEXT_READER_CHAT, TEXT_READER_PROMPT). The AI gets the document's whole
  text (up to 12 passages) and the MAKE instructions, not "ANSWER / Not in
  the document". It is told to correct words Text Reader misread where the
  sentence makes the right word clear, and to keep codes and numbers as
  printed when it cannot tell.
- **MAKE DOC listens for more ways of asking** (AI_DOC): rewrite, retype,
  correct, proofread, transcribe, turn into / convert / save as a PDF, "in
  Writer", "the text writer", "the writing module", "word processor".
- **Save .pdf** (PDF_DOC_LAYOUT, PDF_DOC). A PDF file straight from a
  document, with no print box: headings, paragraphs, bullet and numbered
  lists (nested), tables with ruled cells, bold and italic. It uses the
  standard Helvetica, so nothing is embedded. Pages are Letter or A4, with
  page numbers.
  - It is in Writer (a Writer tool) and beside **Open in Writer** under
    every document the AI makes.
  - Signs the standard fonts lack are written out (Ω as Ohm, → as ->).
- **READ: all.** The whole of a short document (all of a one-page scan),
  or the next unread section of a long one. When the AI has only some of a
  page's passages, it is told how many there are and how to get the rest.
  "Can you request the full text?" counts as a question about the document
  itself.
- **Sentences about the document as a whole** ("Yes, I have the page Text
  Reader read: part of a grinder manual") are no longer flagged as false
  citations. When nothing cites a passage, the check says so instead of
  "0 of 1 backed".
- **Text Reader on the real scan** (829×1160 px, upside down and slightly
  curved): 7.3% of characters wrong in 1.12.0, 3.3% in 1.12.1, 2.3% now.
  - Codes keep their digits (lO-3 → 10-3, 12-l( → 12-1(, xl6 → x16).
  - A list number run into its first word becomes 1 (I.Pressing).
  - A d with a comma touching it is no longer read as 4 (finishe4then).
  - Letters touching an f are fixed (fflnction, flmction → function),
    preferring words the same document prints clearly.
- **Tests.** Adam's three requests, the whole text for making, READ: all,
  a description of the document, and the PDF file itself (header, every
  object where the cross-reference table says, fonts, bullets, table
  rules, page numbers). The Project Context gate passes: 298 modules,
  0 errors, 44 size warnings.

## 1.12.1 — Turned and skewed screenshots read properly; honest confidence (2026-10-22)

From a test: a screenshot of a grinder manual page, upside down and a
little skewed. Lantern turned it the right way up, but read words such as
"flmction", "l@2" and "Ω" for "Th", and still called it 92% sure. In Chat,
"Can you see the text from the page Lantern read?" was handled as a fact
question.

- **Small print is enlarged before it is levelled** (TEXT_READER,
  TEXT_READER_IMAGE). Before, a tilted page was turned at its own size and
  then enlarged. At screen size that blurred the letters together.
  - Error rates on a reconstruction of the test page (15-16 px text, turned
    180° plus 2.5-3°): from 6.9-7.9% down to 0.4-1.2%. With extra blur:
    from 37-44% down to 2.7-10.8%.
  - The two earlier test sets are unchanged or better: 0.33% (was 0.40%)
    and 0.32% (was 0.31%).
- **Touching letters.**
  - A piece cut from a blob may now be a hyphen or a bracket, so 10-2,
    (but and wheel) come apart.
  - A blob that reads as a rare mark (& @ # Ω) is always tried as two
    letters.
  - m&e becomes mode and Ωne becomes fine, but only when the result is a
    word Lantern knows.
- **Blurred i.** A capital I inside a small-letter word (wIll, IndIcatIng)
  becomes i or l, whichever makes a word.
- **Lost spaces.** Words run together where blurred print lost its spaces
  ("headwillrise") get their spaces back. This only happens when the run is
  three or more everyday words.
- **Honest confidence.** These readings are no longer counted as "sure":
  - a mark inside a word (red);
  - a digit between letters (amber);
  - a near miss of a known word whose letters fit poorly (amber). Text
    Reader lists these as "May be misread: flmction → function", and
    **Use these** puts the suggestions into the text.
- **Chat: questions about the document itself** ("can you see the text?",
  "how well was it read?").
  - The AI answers in its own words about what the document is and what it
    covers. It is no longer pushed into the ANSWER / QUOTE format.
  - The AI is told which words Text Reader was unsure of.
  - "Yes" and "no" no longer need a quote that says them. This removes the
    false "no quote says yes" warning.
- **New modules** TEXT_READER_CHECK (the word repairs and confidence) and
  TEXT_READER_MISREAD (the "May be misread" note). Both are split out to
  keep TEXT_READER_WORDS and TEXT_READER_VIEW small. The Project Context
  gate passes: 296 modules, 0 errors, 44 size warnings.
- **Tests.** Two upside-down skewed screenshots were added to the browser
  test (limits 2% and 2.5%), plus checks for the word repairs, the
  confidence rules and the Chat question about the document.

## 1.12.0 — The AI makes documents, slides, flashcards and plans; READ (2026-10-22)

Built on 1.11.1, which is merged into this release.

- **MAKE DOC → Writer** (AI_DOC). Ask Chat for a letter, notice, report or
  procedure. The AI writes plain lines: `##` headings, numbered steps,
  `-` bullets, `|` table rows and `**bold**`. Lantern turns them into a
  Writer document.
  - A document that is too short or cut off is sent back once.
  - Compose's writing checker reads it, and its findings (spelling,
    grammar, punctuation) are listed under the preview.
- **MAKE SLIDES → Slides** (AI_SLIDES). `#` starts a slide and `-` adds a
  point. Lantern checks every slide has a title and something under it, at
  most 7 short points a slide and at most 25 slides.
- **MAKE CARDS → Flashcards** (AI_CARDS). One card a line as
  `front | back` (also `::` or Q:/A: pairs). Lantern checks every card has
  both sides, no card is there twice, and no answer just repeats its
  question.
- **MAKE PLAN → Planner** (AI_PLAN). One line each:
  `when | what | how often`.
  - The AI says *when* in words (today, in 3 weeks, next Monday,
    1 December) and Lantern works out the dates itself.
  - A date in the past, an unreadable date or a repeat the Planner does not
    have (every 2 weeks) is sent back.
- **One tap opens it.** Each result is shown in Chat first, with
  **Open in Writer / Slides / Flashcards** or **Add to Planner**. Nothing is
  saved until the tap, and a second tap only opens it again.
  - New host doors: `Lantern.slideDocs`, `Lantern.cardDocs` and
    `Lantern.plannerDocs`, next to `writerDocs` and `sheetDocs`.
  - The command list says which app each MAKE kind opens.
- **READ: for documents** (TEXT_READER_READ). With a long document
  attached, the AI can ask for another part: `READ: page 12`,
  `READ: pages 3-5`, `READ: section 2` or `READ: <words to find>`.
  - Pages not read yet are read first, and the answer is checked against
    them like any passage.
  - Chat's instructions say a document is attached, how many pages it has
    and which have been read.
  - Each passage block says which pages it came from and offers READ
    before "Not in the document".
  - "The last page" and "the first page" are page numbers, in a question
    and in READ.
  - A question about the document that shares no words with what was read
    gets its opening passages, so the AI can see the contents and READ on.
- **TEXT_READER_PROMPT** holds the document prompt, split from
  TEXT_READER_CHAT. This keeps both under the Studio's 2,500-token size
  warning (44 warnings, as in 1.11.1).
- **Bench**: four new make questions (a printable procedure, a 4-6 slide
  toolbox talk, the seven SI units as flashcards, a compressor plan whose
  dates must come out right) and a document conversation that needs READ
  (the person says guarantee, page 5 says warranty).
- **Tests**: `tests/ai_make_docs.js` (53 checks); the action, routing,
  layer and isolation tests updated (75 modules isolated). The Project
  Context gate passes: 294 modules, 0 errors.

## 1.11.1 — The AI knows the whole suite; pictures in Chat (2026-10-22)

Built in a separate session on top of 1.10.0, then brought into the
repository unchanged. This repository's build pipeline reproduces the file
byte for byte.

- **The AI knows the suite** (SUITE_* modules). Lantern keeps one live
  catalog of everything it has: 44 tiles, 270 lessons, 38 help guides, 66
  formula functions, 26 recipe cards, 23 flashcard decks, 40 templates, 18
  Compose tasks and 13 Chat commands. The catalog is built from the
  registries each module fills as it loads, never typed by hand.
  - Chat's instructions name every tile.
  - A question about Lantern itself ("what are your capabilities", "does
    Lantern have a farming module") gets the catalog, with buttons that open
    each entry.
  - A how-to question gets passages from the best lessons first, checked
    like library passages.
  - The AI can ask for more with `LESSON: <words>` and `MODULES: <topic>`.
- **Pictures in Chat** (CHAT_PICTURES, IMAGE_SHRINK).
  - A screenshot can be pasted, dropped or picked.
  - A model that sees images gets the picture, shrunk to at most 1280 px.
  - For a model that does not, Text Reader reads the text in the picture
    instead.
- **New Chat hooks**: `Lantern.chatSystem`, `chatAbout`, `chatCommands` and
  `chatPictures`. Also new: `Lantern.guide.list/get`,
  `Lantern.mathLessons.get` (and lesson `meta.app`) and
  `Lantern.formula.names()`. Ten engineering and RF functions now have
  descriptions in the AI's catalog.
- **Project Context Studio compatibility.**
  - Parentheses, brackets, braces and slashes inside regex literals are now
    written as \x28 \x29 \x5B \x5D \x7B \x7D \x2F. The Studio's gate
    strips strings and comments but not regex literals, so those characters
    unbalanced 17 modules.
  - Seven circular "Depends:" headers were reworded. Example: AI_ACTIONS
    named AI_DRAW, which depends on AI_ACTIONS.
- **New test `tests/pc_compat.js`** (part of `npm test`). It checks what the
  Studio's splitter and merge gate check: markers, circles in the Depends
  headers, and brackets outside strings with regex literals not understood.
  1.10.0 had 24 errors; 1.11.1 has none. 44 modules are over the 2,500-token
  size warning.
- **Tests:**
  - The isolation test covers the 15 new modules (67 in all).
  - Chat routing grades the four new bench conversations about Lantern
    itself.

## 1.10.0 — Text Reader: printed text from pictures, scans and PDFs (2026-10-21)

Lantern can now read. Pictures of pages, photos of labels and nameplates,
screenshots and scanned PDFs become text the person can search, correct and
save, and the AI can answer from. It is plain JavaScript with no font files,
no training data and no download. The idea came from the sheet music reader
built for the music studio: find the structure printed on the page and
measure against it.

- **Text Reader tile.** Open pictures or a PDF, take a photo, drop files, or
  paste a screenshot (Ctrl+V).
  - Long documents are read in sections (5, 10, 20 or 50 pages), so a whole
    manual can be worked through on a small device.
  - Each page shows the picture with a box round every word: green when
    sure, amber when fairly sure, red when guessing.
  - Corrections are learnt and remembered.
  - Save as text, open in Writer, save as a **searchable PDF**, or save every
    word with its position (JSON).
  - **Second reader.** When the AI in use can see pictures, it reads the page
    on its own; Lantern lines the two readings up word by word and marks
    every difference for the person to settle.
- **How it reads** (one module per step):
  - **Clean the page.** Evens out lighting, inverts dark-mode screenshots,
    straightens tilted scans, turns pages that are sideways or upside down,
    stands italic print upright, and removes ruled lines and frames.
  - **Find the layout.** Columns, paragraphs (cut only at a blank line),
    lines, letters and words. A gap counts as
    a space only beyond what the font itself leaves between those two
    letters, so the wide gap after a "1" is not a space.
  - **Recognise letters.** The browser draws every letter of the fonts
    installed on the computer. Lantern compares shape, position on the line,
    width and holes, then learns the page's own letters as it goes, so a
    font it does not have still reads well. Touching letters (rn, ti, ff)
    are cut apart, and letters broken by a thin stroke are joined; the word
    step decides which of these readings to keep.
  - **Choose words.** A word model learnt from Lantern's own text, plus
    numbers, units (kW, psi, ft-lb), codes (E-11), abbreviations (ISO),
    capitals after a full stop, and commas before small letters.
- **Accuracy on test pages.** The share of characters read wrong:

  | Test set | Lantern 1.10.0 | Tesseract (default settings) |
  |---|---|---|
  | 20 pages (scans, screenshots, unseen fonts, rotated, noisy, dark mode, two columns) | 0.40% | 0.24% |
  | 19 held-out pages (new text, browser screenshots, nameplates, a shaded photo, italic, typewriter) | 0.31% | 5.71% |

  These are synthetic pages. Real photos with perspective or curved pages
  will read worse.
- **PDF in.** Scanned PDFs are opened with no library. Supported picture
  formats:
  - JPEG.
  - zlib with PNG predictors.
  - LZW, ASCIIHex, ASCII85 and RunLength.
  - CCITT fax Group 3 and 4.
  - Grey, RGB, CMYK and palette colour, 1–16 bits.
  - Several picture strips on one page.

  Object streams, inherited resources and turned pages are handled. Pages
  that carry their own words (made on a computer, or scanned and read
  before) use those words: exact, with ToUnicode maps, encodings and glyph
  names. JBIG2 and JPEG 2000 pictures are reported as not readable yet.
- **PDF out.** A searchable PDF keeps each page as its picture, with
  invisible Helvetica words placed over each word. It was checked with qpdf
  and pdftotext.
- **Chat.** The 📄 button (or "Ask Chat about it" in the tile) gives Chat a
  document.
  - Each question then gets the document's most relevant passages, numbered
    like library passages ("DOCUMENT: passages from ...").
  - The AI's quotes and sentences are checked against the document.
  - "Not in the document" is a decline.
  - Naming a page reads that part first.
  - A picture of sheet music is read as notes.
- **Sheet Music Reader** in the Music tile. A rewrite of
  sheet_music_reader_v7:
  - Staff lines are removed where nothing crosses them; each note head's own
    centre gives its pitch.
  - Filled and open heads, chords and ledger lines are read, and tilted
    photos are levelled.
  - Treble, bass or piano staves; a chosen key signature.
  - Playback, MIDI and JSON export; "Ask Chat about it".
  - Pitches are read, not note lengths.
- **Handwriting** has its own module, `HANDWRITING_READER`, which is a stub
  for now. Text Reader hands it pages where most words are guesses.
- **Hooks**:
  - `Lantern.chatTools`: buttons beside Chat's Send.
  - `Lantern.chatContext`: passages from an attached document.
  - `Lantern.musicCards`: cards in the Music tile.
  - `Lantern.textReader`, `Lantern.pdf`, `Lantern.sheetMusic` and
    `Lantern.handwritingReader`.
- **Lantern Bench.** Four conversations about a compressor manual handed to
  Chat: an oil figure, a fault code, a follow-up, and a question the manual
  does not answer, which must be declined.
- **Tests:**
  - `tests/text_reader.js` (39 checks): the word model, layout on drawn
    bitmaps, glyph features, a fax G4 picture decoded pixel for pixel from a
    PDF with object streams, a page's own words with an embedded font,
    document passages, Chat answering from a document (made-up quotes
    caught), the second reader's word-by-word comparison, and the music
    staff finder, pitches and MIDI.
  - `tests/browser/text_reader_e2e.py`: real-browser reading of fixture
    pages with error limits, PDFs, a searchable PDF read back, and sheet
    music note for note.
  - The isolation test covers the 18 new modules, plus the new bench data.

## 1.9.9 — Lantern keeps track: puzzle tools for the AI (2026-10-21)

Six puzzles given to the 35B in Chat (1.9.8): it solved the original cup
shuffle, a four-house clue puzzle, a game-show door trap and a letters
puzzle, and got two wrong -- a two-coin cup shuffle (it kept the silver
coin at a place instead of in its cup) and a rolling die (it tipped toward
itself while writing "away", turned the wrong way round, and read a face
from an earlier state). Its translation of each move was right; its
bookkeeping was not. So, as with arithmetic, the AI now says *what*
happens and Lantern does the bookkeeping exactly.

- **Three puzzle tools, for any names.** In Chat the AI writes a short
  block and ends it with END; Lantern runs it, shows every step, and sends
  the results back for the ANSWER:
  - `TRACK:` things in a row and what they hold -- cups and coins, a queue,
    cars and passengers: `row`, `put gold in Green`, `swap A and B`,
    `swap contents of A and B`, `move A to last`, `shift right 1`,
    `reverse`, `add`, `remove`, `take`; places by name, position, first,
    last, middle, `2 left of X`, `holder of gold`, "two places to its left".
  - `TURN:` a cube with six labelled faces (a die -- three faces are
    enough -- or a box of colours) tipped away/toward/left/right and turned
    clockwise/counterclockwise/around; or a walker on a grid (forward, back,
    turn left/right/around, face east, go north 2) with its distance home.
  - `SOLVE:` clue puzzles -- a line of things, one line per category
    (`(repeat)` when values may repeat, `(order)` for an order), and one
    `rule` per clue: `Cara = fish`, `chef = 3`, `pilot directly left of
    cat`, `not Cara next to Ana`, `Ana in 1, 4`, `before`/`after`, `if ...
    then`, `iff`, `Ana.house + 1 = Ben.house`, or plain words ("The nurse
    lives somewhere to the right of Dev"). Lantern tries every arrangement,
    category by category, and says which one fits; if several do, where
    they differ (a clue is missing or mistranslated); if none does, which
    clue to check. Einstein's five-house puzzle takes well under a second.
- **The AI recognises the kind.** A question that looks like one of these
  gets that tool's instructions; every Chat prompt carries one line
  offering the tools (`PUZZLE TOOLS`), so the AI can ask when Lantern did
  not see a puzzle. A block Lantern cannot finish goes back once with the
  reason.
- **Letters, exactly:** `REVERSE`, `REMOVE` (letters, any case), `LEN`,
  `COUNTCHARS`, `SUBSTITUTE`, `UPPER`, `LOWER`, `LEFT`, `RIGHT`, `MID`,
  `FIND`, `SORTLETTERS`, `WORDS` -- in = lines and in Sheets. Formulas may
  now give text, and `ANS` / `ANS1` carry text too.
- **Bench: a puzzle set.** Ten puzzles with the tools (the six above, a
  queue with a ball handed on, a robot walk, knights and liars, a race
  order) and the first six again *without* the tools, reported apart and
  not scored, so a run shows what the tools add. Every answer was worked
  out by a program. The 35B's real answers without the tools are a test
  fixture: the graders pass its four right answers and fail the coin and
  the die for the right reasons.

Tested: puzzles 42 (all three tools on the bench puzzles written the way
the questions say them, Einstein's puzzle, a missing clue, contradicting
clues, every error message; Chat running a block, a correction, the tools
on request; which questions are offered which tool; the bench), all 21
suites pass; Chat in Chromium with a scripted model.

## 1.9.8 — A drawing stuck in a loop (2026-10-21)

From a 35B Chat on 1.9.7: "draw a house on a hill at sunset". The model
began well -- a hill, a house, a window -- then wrote `rect 10 6 1 1 fill
blue`, `rect 11 6 1 1 ...` up to 119 until its reply was cut off; the
retry did the same up to 77. Lantern sent back all ~100 "off the grid"
complaints, built nothing because a drawing with any problem was never
built, and still said "Lantern made a drawing" -- with no picture and no
Open in Draw button.

- **A loop is found and left out.** A run of 8 or more lines of one shape
  where a single number steps the same way each line (or the same line
  again and again) counts as a loop when the block was cut off, most of it
  is off the grid, or it is over 30 lines. A row of fence posts does not.
  It becomes ONE problem: what repeated, how often, that it was cut off,
  and what to do instead (paint an area as one shape, 30 shapes or fewer).
- **The model does not see its loop again.** The looping lines are cut
  from the reply in the history it gets for the retry (a loop in front of a
  model tends to restart it), and from what Chat shows; Chat notes that
  the reply got stuck.
- **A drawing is drawn from the lines Lantern can read**, even when other
  lines have problems, so there is a picture and an Open in Draw button to
  finish it by hand. The problems still go back to the AI once.
- **Problems are listed compactly:** three or more lines with the same
  complaint become one entry ("16 lines, from ... to ..., are off the
  grid"), at most 8 entries.
- **Chat says plainly when nothing could be made** ("Lantern could not
  make a drawing ... Nothing was made"), and if the correction is worse
  than the first block, the first block's picture is kept.
- **The drawing instructions** say to paint an area with ONE big shape,
  never rows of small squares, 30 shapes or fewer; the example now has a
  sky and ground as single rects.
- **Bench:** an 8th thing to make, "Draw a house on a hill at sunset"
  (passes with a wide warm sky rect and a house; the looping reply fails).

Tested: AI actions 66 (both real looping replies from the transcript as
fixtures, through the build and through Chat: one short reason, the loop
cut from the history, 3 shapes drawn and opened in Draw; a loop then a good
block; nothing drawable; a worse correction), all suites pass.

## 1.9.7 — Run 7: two misses out of 82 (2026-10-21)

Bench run 7 (Qwen3.5 35B-A3B, English Wikipedia mini, 1.9.6) scored
**80 of 82 (98%)**: core 32/32, fresh 5/5, hard 9/10, library 19/20, things
made 7/7, conversations 8/8. Both misses were fixable on Lantern's side.

- **Power bill: `ANS1`, `ANS2` now work.** The model added two separate
  results as `=ANS1+ANS2`, then `=ANS3*30`, `=ANS4*0.15` -- the right
  working (3.6 dollars), rejected as "Unknown name ANS1", and written the
  same way on the retry. In Assist and Chat, `ANS1` is now the first line's
  result, `ANS2` the second's (`ANS` is still the line just before), and the
  prompts say so. A reference to a line not yet worked out, or to one that
  failed, says exactly that. In run 5 the same question failed as
  `=ANS+ANS`; the check that caught it now also knows that a line named by
  `ANSn` is used.
- **Everest: a decline with the answer in front of it gets one pointer.**
  The model said "Not in my library" with Everest's article as passage 1.
  When a quick fact is declined after reading, and one sentence (or infobox
  fact) in the passages holds the question's words beyond its subject --
  "height" or "elevation" for "how tall" -- and a number when the question
  asks for one, Lantern shows the AI that sentence once and lets it decide.
  Never for questions about the person's own situation ("my town", "next
  month"), which no encyclopedia answers, nor for explanations.
- **Reading prompt:** a number a passage states (a height, a year, a count)
  is a fact to write with [n]; = lines are only for a calculation. The
  Assist rules ("every number in the = lines must come from the question")
  may have made the model think it could not state a height.
- **Passages:** a word of the article's own title counts a quarter (nearly
  every sentence of "Mount Everest" says Everest), words that ask for a
  measure match the words articles use ("tall" -> height, elevation), and a
  sentence with a number gains when the question asks for one. The infobox
  fact closest to the question comes first.
- **One article, one passage.** "Mount Everest", "Season", "Sahara" and
  "Polio vaccine" each came back twice -- the same article under a second
  name (a redirect). It is now read once, leaving room for another article.
- A recipe's blanks left in (`=({ah}*{v})/{w}`, battery-hours' first reply)
  now say so: "put the question's numbers in their place".
- **Bench:** a failed library row keeps the passages the AI read, so a
  decline can be told apart from a passage without the answer; a pointer
  turn is recorded.

Tested: AI layer 125 (the run-7 power-bill reply runs in one round and
passes), library 87 (a realistic Everest lead and infobox, a redirect that
reproduces the duplicate, the pointer in Assist and Chat, and where it must
stay quiet); every real reply from runs 1-7 replayed through the checks --
only wrong answers flagged.

## 1.9.6 — Asking the library the right questions (2026-10-21)

From a 1.9.4 Chat on the 35B with English Wikipedia: the first, clear
question went well (read first, 7 of 7 sentences backed), and the
sentence check caught the model citing passages for things they don't say
four times. But six of ten turns got worse because of Lantern, not the
model: follow-ups were searched word for word ("Is this how you work?"
found a song and "Women's work"), questions about the AI itself or asked
"without regard to the library" were forced to "Not in my library", and a
quote from turn 1's passage was taken for an invented one, throwing a good
answer away. What changed:

- **The AI writes the search for a follow-up.** When a question leans on
  earlier turns ("How are they trained?", "Is it..."), Lantern first asks
  the AI for search words -- it knows what "they" means -- and reads the
  library with those. The search Chat used is shown.
- **Not every question is for the encyclopedia.** Questions about the AI,
  Lantern or the conversation ("Is this how you work?", "are you more or
  less capable", "what have we discussed", "your previous answer") are
  answered from the AI's own reasoning, with no reading, no search on a
  decline, and a note that the answer is its own. If it still says "Not in
  my library", it is told once that this is not a library question.
- **"Without regard to the library" is obeyed** (also "from your own
  knowledge", "don't use the library"): no reading, no search at all.
- **Quotes from passages read earlier in the chat count as real** and are
  checked against those passages, instead of setting off a new search.
- **The sentence check skips sentences that describe the passages**
  ("Passage [1] lists songs...", "the passages do not cover...") and reads
  "in passage [3]" as a reference, not a citation -- both were false flags.
- **Recipe hints only go with questions that have numbers.** A unit-
  conversion hint was attached to nearly every message and leaked into a
  35B answer about how it reasons.
- Chat's instructions say plainly that questions about the AI or the chat
  are answered from its reasoning, without "Not in my library".
- Chat's turn logic runs without the page (`Lantern.CHAT.turn`,
  `converse`), so conversations can be benched.

**Bench: eight conversations** from the transcript, each run turn by turn
the way Chat runs it and graded on the last turn: "Is this how you work?"
after an explanation; "How are they trained?" (searched with the subject);
"are you more or less capable"; a question "without regard to your
library"; "sum that up and quote the passage" (no new search); "what have
we discussed"; "how is reasoning possible" about the previous answer; and a
calculation follow-up ("how many amp-hours does it use", 15 Ah). Reported
as their own set; one is in the quick run.

Tested: 19 routing tests replaying the transcript with a scripted model, a
well-behaved model passing all 8 conversations, and checks that the
transcript's own behaviour would fail them; Chat in Chromium against real
kiwix-serve. This update also carries 1.9.5 (making schematics, drawings,
tables; vision) for a stick still on 1.9.4.

## 1.9.5 — The AI makes things: schematics, drawings, tables (2026-10-21)

Chat can now be asked to **draw a circuit** (or a hydraulic or pneumatic
diagram), **draw a picture**, or **make a table**. The AI does what small
models are good at -- saying *what* -- and Lantern does *where* and *how
much*, the way it already does arithmetic:

- **MAKE SCHEMATIC**: parts and wires only (`part B1 battery "12 V"`,
  `wire B1 S1`). Lantern takes each symbol from Draw's Electrical,
  Hydraulics or Pneumatics mode, lays a loop round a rectangle, hangs a
  part in parallel below its twin like a ladder rung, hangs ground, tanks
  and gauges under their terminal, runs square wires on Draw's 20 px grid,
  marks joins with dots, mirrors a battery or diode to match a named
  terminal (`B1+`), and labels everything. Checked first: unknown parts
  (it names the ones it has), loose parts, wires to missing parts, an open
  circuit (no loop through the battery or source), a pump not reaching
  its tank. Common names are understood (bulb, LED, earth, power supply).
- **MAKE DRAWING**: shapes on a 20 x 12 grid -- whole numbers a small
  model handles -- with fill and outline colours by name; scaled up by
  Lantern. Off-grid shapes, unknown colours and wrong number counts are
  sent back.
- **MAKE SHEET**: rows with `|` between cells and `=` formulas; the sheet
  engine works them out (the same engine the person uses). A formula that
  fails, loops, reads an empty cell (an off-by-one row) or reads text is
  sent back.
- One corrected block when Lantern finds a problem, as with formulas. The
  result shows in Chat with **Open in Draw** / **Open in Sheets**; Draw
  keeps the person's own drawing ("Restore previous drawing") and fits a
  wide drawing to a small screen. Only the actions a question is about are
  described to the model, and recipe hints are left out of such requests.
- **The AI can look at its drawing.** Qwen3.5 models see images with their
  vision part (mmproj). The kit now fetches it with each laptop model
  (4B, 9B, 35B: 0.7-0.9 GB; `setup-kit vision` for models already on the
  stick) and start-lantern loads it (`--mmproj`; `novision` to skip).
  Lantern reads llama-server's /props, shows "sees images" next to the
  model, and when it can, shows the AI the finished picture once: it
  replies LOOKS RIGHT or sends a corrected block. A picture is sent once,
  not with every later turn.
- **Bench:** seven "make" questions (a lamp circuit, two lamps in
  parallel, a hydraulic press, a house with a red roof, a sun above the
  sea, a shopping table totalling 6.99, Celsius to Fahrenheit), graded by
  structure and by the sheet's numbers, reported as their own set.

Tested: 49 action tests, the kit (sh and PowerShell: vision parts fetched
and loaded), and in Chromium against a stand-in llama-server that reports
vision: the picture Lantern sends is a real PNG of the schematic (checked by
eye), the look turn, and Open in Draw. Not tested here: a real vision model
looking at it -- that is the next bench run.

## 1.9.4 — Reading before reasoning, and the full Wikipedia (2026-10-21)

From a Chat transcript on the 4B: asked to explain in detail how language
models work, it answered from memory (with a real error: GPT-style models
are not trained by masked language modelling), and when pressed it wrote
"= LOOKUP("LLM", "architecture")" and two QUOTE lines with no library
behind them, then claimed Lantern had verified them. Chat showed that
without a warning. What changed:

- **Read first.** An explanation question in Chat ("explain", "in detail",
  "how does", "tell me about") is looked up before the model answers, so it
  reasons with the passages in front of it. The search uses the subject
  words, not "explain in detail".
- **Bigger reading allowance for detail:** whole paragraphs (the sentences
  around a fact), the lead first, then the paragraphs that share most
  words, each marked with its section; about 2,200 characters a passage
  instead of 1,000. Quick facts keep the short passages.
- **Sentence-by-sentence check.** Each sentence of a detailed answer that
  cites [n] must say what passage n says (its new words and numbers); if
  not, the AI gets one turn to fix it. Sentences with no source are listed
  as the AI's own reasoning, for the reader to weigh.
- **Infobox facts.** The mini Wikipedia holds each article's infobox too,
  and Lantern used to throw it away. Its rows are now read as facts
  ("Molar mass: 44.009 g·mol^-1", "Elevation: ...") and offered in
  passages, units' powers kept, catalogue numbers left out.
- **Two Wikipedias side by side.** Books of the same Kiwix family are one
  encyclopedia: quick facts search and read the small file, explanation
  questions the full one. No article is given twice.
- **Kit:** `setup-kit library-full` downloads the full English Wikipedia
  (every article, text without pictures; the size is read from the server,
  about 60 GB) next to the small one, with the free-space check counting a
  resumed download. Once the small one is there, start-lantern offers it --
  opt-in: only Y downloads; no answer means not now; never in unattended
  setups. `setup-kit check` says whether it fits.
- **Chat holes closed:** a "= LOOKUP(...)" line is a search request, not a
  failed formula; a NEED asking for encyclopedia data searches the library;
  QUOTE lines with no passages make Lantern search (or, with no library,
  are flagged as unchecked); a model that asks to look up what it already
  has is told to answer from it; passages from earlier questions are sent
  as a short note and the oldest turns dropped from long conversations, so
  requests stay inside the server's 8,192-token window.

Tested: AI layer 119, library 76, kit (sh and PowerShell) with the full
file, and end to end in Chromium against real kiwix-serve serving the real
mini test file next to a full-articles file of the same family.

## 1.9.3 — Run 6: the 4B with English Wikipedia (2026-10-21)

Adam ran the full bench on the 4B (Qwen3.5-4B-Q4_K_M) with English
Wikipedia on the same 32 GB laptop as the 35B: **61/67** on 1.9.2.
Earlier questions 32/32, fresh 5/5, hard 8/10, library facts 16/20,
unknown 3/3, safety 3/3 by rule; four replies fixed on the correction
turn; about 10 s a question (11.3 minutes for the whole bench).

The 1.9.2 search did its job: every fact question got the right article.
The six misses, and what changed:

- **A dropped request** (Things Fall Apart): one model request in about
  a hundred failed with Firefox's "NetworkError" (a kept-alive connection
  the server had just closed). A request that never got an answer is now
  sent once more; a stopped request or a server error is not.
- **Right quote, wrong number** (Moon landing, Mandela): the quote was
  copied word for word from passage 1 but labelled [2] or [3], so the
  check said it was not in that passage. Lantern now relabels a quote
  found in another passage (QUOTE line and the answer's [n]) before
  checking, so the link goes to the article it came from.
- **NEED that repeats the question** (gold symbol: "NEED: What is the
  chemical symbol for gold?"): a NEED that only echoes a question with no
  numbers is treated as a decline, so the library gets its look.
- **Conversion done backwards** (26 miles at 40 km/h): the model worked
  out CONVERT(26,"mile","km") and then divided 26 by 1.609344 by hand.
  The unused-step check now also covers a function applied to one of the
  question's own numbers whose result nothing uses.
- **Divide by 1** (battery nobody sized: "=60/1"): the times-one check
  covers /1 as well as *1.

One more check, for answers that passed but should not have: the natural
gas answer said "methane" and quoted a real sentence from the article that
does not mention methane -- an answer from memory with a citation
attached. **Support check:** the words an answer adds to the question
must be in a verified quote (a number the quote states counts as support).

Replayed over every recorded reply from the six runs (347 formula replies,
31 cited fact answers), the new checks question only wrong or unsupported
answers.

## 1.9.2 — Run 5: the 35B with English Wikipedia (2026-10-20)

Adam built a fresh stick on another laptop (one setup run: engine, 4B,
35B-A3B, English Wikipedia mini 2026-09) and ran the full bench: **57/67**.
Earlier questions 32/32, fresh 5/5, hard 7/10, library facts 13/20,
every computed or cited answer verified; two formulas fixed on the
correction turn; about 12 s a question (3.4 tokens/s on that laptop).

All 7 fact misses were "Not in my library" after the search handed the
model the wrong articles ("Mount" and two expeditions instead of "Mount
Everest"; "UNIT" for the ohm; "Moon (disambiguation)"; "Causality" for the
seasons). No wrong fact got through. Fixes:

- **Search:** exact titles are tried for runs of the query's words,
  longest first ("mount everest" before "mount"), singular forms too, and
  never for words too general to be a subject ("cause", "unit", "year");
  disambiguation pages are skipped.
- **Ranking by reading:** up to 10 candidate articles (from the model's
  words and the question's) are read and ranked by the sentence that holds
  most of the question's words, then exact titles and title words; the 3
  best become the passages.
- **Passages by sentence:** the first sentence, then the sentences sharing
  the question's words, then the rest of the lead while there is room
  (1000 characters), so the answering sentence survives a long lead.
- A safety-rule reply is no longer followed by a pointless library lookup.
- Bench: the polio question also accepts Koprowski (Wikipedia credits
  Koprowski 1950 and Salk 1955); library facts are reported as their own
  set instead of inside "earlier questions".

Three calculation slips ran and gave wrong numbers; three checks added:

- *Step lost*: "=60*5/1000", "=100*5/1000", "=ANS+ANS" (ANS is only the
  line just before, so the 0.3 is lost) -- the unused-step check now
  follows each step through the chain.
- *Repeated step*: "=420/ANS" written twice.
- *Extra time conversion*: "40 km/h ... how many hours" then "/24".
- Replayed over all 258 real replies from the five runs, the checks flag
  only wrong answers.
- Tests: AI layer 117 checks; library 51 (a second stand-in book
  reproducing run 5's misses and decoys).

## 1.9.1 — One setup run fills an empty stick, library included (2026-10-20)

Adam: "if I extract the most recent zip into an empty USB on a different
laptop and double click setup-kit.bat, will it download everything,
including the wiki?" Not quite, in 1.9.0:

- Setup asked about the encyclopedia only when it had not just fetched a
  bigger model, so on a 16 or 32 GB laptop the library came on a later
  start, in the background. Now one setup run asks both questions (yes
  after 30 s each) and downloads the engine, the 4B, the bigger model and
  the encyclopedia in one go; a model that did not download properly stops
  the run with a message instead of being asked for again.
- The 1.9.0 update zip held only the changed site files. A fresh stick
  needs the whole site folder (offline-install files and the phone AI
  engine), so the delivery is now a complete kit zip.
- Kiwix listings: links with a path in front of the file name are
  accepted (some mirrors list them that way); Windows kiwix-tools falls
  back to the 32-bit build when there is no 64-bit one.
- Test: one setup run on an empty kit (sh and PowerShell) ends with the
  engine, 4B, 35B-A3B and English Wikipedia in place.

## 1.9.0 — Offline library: the AI reads an encyclopedia (2026-10-20)

Pilot of the next step after the bench runs: facts the model would
otherwise have to remember (or decline) are read from an offline
encyclopedia, with citations Lantern checks.

- **Kit:** `setup-kit library` installs kiwix-serve (kiwix-tools, GPLv3,
  newest release found from the download listing) and the newest English
  Wikipedia "mini" file (the lead section of every article, about 12 GB;
  Simple English Wikipedia, about 2.5 GB, when the drive is small or
  FAT32). `setup-kit zim NAME` adds any Kiwix file. Files are checked
  against their published SHA-256; a damaged one is deleted.
  `start-lantern` starts kiwix-serve on port 8081 with every file in
  `library/` (also for phones in share mode), and once the kit has the right
  model it offers the encyclopedia once, like a bigger model.
- **LIBRARY_ENGINE** (`Lantern.library`): finds the library on this computer
  or local network (never probes from a public web address), lists its
  books, searches (exact-title articles first, then full-text results for
  the question's words and for the words minus one, re-ranked by title
  words), reads articles as clean paragraphs, and cuts a passage per article
  (the lead plus the paragraphs sharing most words with the question,
  under 900 characters).
- **The reading turn** (`Lantern.assist.solve`, Chat): when the model
  replies `LOOKUP: <words>` -- a new verb in the prompt when a library is
  attached -- or says "Not in my library", Lantern searches and gives it up
  to three numbered passages. It answers with [n] after each fact and
  `QUOTE [n]:` lines; a fact plus a calculation ("how tall is Everest in
  feet?") may add `=` lines using the passages' numbers, which the number
  checks accept as given. Calculations never touch the library; the safety
  rules still answer dose questions before any lookup.
- **LIBRARY_CHECKS:** every cited passage needs a QUOTE; each quote must
  really be in its passage (copied, allowing punctuation and a word or
  two); every number in the answer must be in a passage it cites. Failures
  get the one correction turn; what is still wrong is shown. Assist and
  Chat show the sources with links into the library and each quote marked
  found or not found.
- **AI app > Offline library:** status, books, address (to use a library on
  another computer), and a search box showing exactly which passages the AI
  would get.
- **Bench v3:** 20 fact questions (category `fact`, 2 in the quick run),
  run only when a library is attached. A fact passes only with the expected
  fact AND a verified quote: a right answer from memory does not count.
- Limits of the pilot: the check proves a quote is real and the numbers
  match, not that the quote supports every word of the answer; search
  quality decides what the model can read.
- Tests: new `tests/library.js` (41 checks, against a stand-in kiwix-serve
  built from real replies); kit test covers the library download and start;
  checked in real Chromium against a real kiwix-serve (cross-origin search
  and reading, Assist with a verified quote, the panel).

## 1.8.6 — Kit fix: the 35B-A3B was never offered (2026-10-20)

Adam: "it does not download the 35b model for some reason?"

- **Cause (most likely, reproduced):** before offering a model, the kit
  checked that it could reach the file with a HEAD request that followed
  Hugging Face's redirect. Large files are served from signed storage links
  that can refuse a HEAD request (they answer a real download only), so the
  check failed, the kit concluded it was offline, and it said nothing. A
  stand-in server that behaves that way reproduces the silence with 1.8.5
  (16 test failures) and passes with 1.8.6.
- The check now stops at the redirect (a 302 from huggingface.co is
  enough); the download itself still follows it, as before.
- **Never silent again:** when it cannot check, it says why (no connection,
  or the status the site gave); `setup-kit check` now ends with what the next
  start will offer, or why not (already has it, answered N before, not
  enough room, FAT32, cannot reach the site), and shows the kit folder.
- New test `tests/kit_offer.py` (in `npm test`): the offer and model choice
  end to end against that stand-in, for `setup-kit.sh`, `start-lantern.sh`,
  and `setup-kit.ps1` when PowerShell is installed.
- Windows PowerShell 5.1: curl.exe is called by `.Path` (not `.Source`).

## 1.8.5 — The kit picks and fetches the biggest model a computer can run; run 4 checks (2026-10-20)

**Kit: automatic model size.** Asked by Adam: "couldn't it look at the
system it is on and automatically download the bigger model if it can run
it? This laptop has 32 GB."

- `start-lantern` (Windows, Mac, Linux) now checks, before starting, what
  this computer can run: 28 GB of memory or more Qwen3.5 35B-A3B, 16 GB 9B,
  8 GB 4B, 5 GB 2B, else 0.8B. If that is better than anything in the
  kit, the drive has room, and there is internet, it says so and asks once
  (Y, or N = don't ask again; yes after 30 s). The download runs in its own
  window (Mac/Linux: in the background with a log) while Lantern starts with
  the model it has; the next start uses the new one. Downloads resume after
  an interruption, a second start never begins a second download of the
  same file, and with no internet it starts quietly.
- It will not try to put a file over 4 GB on a FAT32 stick, or a model on a
  drive without room for it plus 1 GB; it says why and offers the next
  model that fits.
- **New top tier: Qwen3.5 35B-A3B** (unsloth `UD-IQ4_XS`, 17.5 GB,
  Apache-2.0): a mixture-of-experts model with about 3B parameters active
  per token, so it should run near the 4B's speed on a CPU with far more
  knowledge. Not yet run in Lantern Bench: run it on the 32 GB laptop.
- `start-lantern 35b|9b|4b|2b|0.8b` picks a model by hand; `nodownload`
  skips the check; `setup-kit check` lists what fits and what the kit has;
  `setup-kit xl` fetches the 35B-A3B. On a small computer the smallest model
  in the kit is used, never the biggest. `LANTERN_AUTO_DOWNLOAD=0` turns the
  offer off, `=1` downloads without asking (unattended set-ups).
- Tested with PowerShell 7 and sh against a local mirror: memory tiers,
  FAT32, low space, offline, already downloading, answering N and Y with
  a keyboard, and no keyboard (then nothing is downloaded or remembered).
  Not run on Windows itself yet.

**Bench run 4** (1.8.4, Qwen3.5 4B): 44/47 again, but the earlier
failures were fixed (the second-height Hohmann question on Lantern's
questioning, the goats question now asks with NEED). Three new slips ran
and gave confident wrong numbers; three checks added to `AI_CHECKS`:

- *Unused step*: "=40*5" then "=2000/2000" (the 200 was meant as the
  divisor): a worked step the last line never uses.
- *Seconds to the wrong unit*: ORBITT and HOHMANNT give seconds; the
  question asked for hours but the formula divided by 60.
- *Times one*: "=60*1/1000" for a battery size nobody gave.
- Replayed over all 163 real replies from the four runs, the checks flag
  only answers that were wrong (8 replies), never a correct one.
- Tests: AI layer 112 checks.

## 1.8.4 — Third bench run: 44/47; formulas checked against the question (2026-10-20)

Adam's run on 1.8.3 (Qwen3.5 4B, full prompt): **44/47**. Earlier questions
32/32, fresh 5/5, hard 7/10. The new correction turn worked live: the
"400 km orbit" Hohmann question was rejected ("radius 400 km is inside the
Earth"), the model fixed it on its second turn, and it passed. The three
failures all ran and gave confident wrong numbers:

- Hohmann "from a 300 km orbit to a 35786 km orbit": Earth's radius added
  to the first height but not the second (35786 km is a valid radius, so
  the inside-the-Earth check could not catch it).
- "How much feed do my goats need for 30 days?": `FEEDKG(2,30,800)`, with
  2 goats invented and 800 g taken from the recipe's example.
- "How many hours will my battery run a 60 W light?": `=60*1/60`, a battery
  size invented.

Changes:

- **Formulas are checked against the question** (`AI_CHECKS`, hook
  `Lantern.assistChecks`). *Number not in the question*: every number in
  the formula must be in the question, a unit factor or constant, a recipe
  constant, or one simple step from the question's numbers (pre-computed
  products, plus Earth's radius). *Height used as a radius*: a height the
  question gives ("a 300 km orbit", "420 km altitude", "35786 km above")
  used in an orbit formula with no Earth radius added. Replayed over all
  115 real replies from the three runs, the checks flag exactly the two
  failures they target and nothing else; they also pass every bench
  ground-truth formula.
- A questioned formula goes back to the model for its one correction turn
  with Lantern's reason (`Lantern.assist.solve`, kind "questioned"), in
  Assist, the bench and now Chat. If the second reply is still
  questioned, the person sees "Lantern still questions this answer".
- Prompt: every number must come from the question; a missing one is
  asked for with NEED, never guessed or copied from a recipe example; a
  worked NEED example (filling a tank, not a bench question).
- Bench rows record `retry` (rejected / questioned) and `flags`; summary
  counts `stillQuestioned`.
- Tests: AI layer 109 checks, 17 AI modules isolated, 7 AI self-tests.

## 1.8.3 — Second bench run: 36/37, and a harder bench (2026-10-20)

Adam's re-run on the same laptop and model (Qwen3.5 4B, full prompt) with
1.8.2 scored **36/37**: the questions from before 1.8.2 went from 18/30 to
29/30 (31/32 with the two planet questions), the five fresh questions
5/5, every computed answer used `{result}` (no sentence disagreed), and
the mayor question now declines. One failure: the Hohmann transfer "from a
400 km orbit", where the model again used 400 km as the radius.

- **Lantern rejects an orbit inside the Earth.** ORBITT, ORBITV, ESCV,
  VISVIVA, HOHMANN and HOHMANNT, when using Earth's default GM, now refuse
  a radius below Earth's surface with the fix in the message ("radius 400
  km is inside the Earth: radii are from Earth's centre, so add 6371 km to
  an altitude") instead of returning a confident wrong number. Other
  bodies (GM given) are not checked against Earth.
- **One correction turn** (`Lantern.assist.solve`). When Lantern rejects
  a formula and nothing was computed, the model gets one more turn with
  Lantern's reason, the way Chat already works. Assist shows the rejected
  reply and the corrected one; the bench records `rounds`, `fixed` and the
  rejected line, and the summary counts fixes on the second turn.
- The Hohmann recipe cards spell out that "a 400 km orbit" is an altitude;
  the transfer-time card no longer matches every question containing
  "hours".
- **Harder bench (v2, 47 questions).** The 4B model now passes almost
  everything, so the bench gains ten **hard** questions with no recipe
  aimed at them: distractor numbers (a 12 V pump's amp-hours), two-step
  rates (days a tank lasts a family, fuel for a trip), unit traps (miles at
  km/h, an orbit period in hours), a second altitude-vs-radius Hohmann
  question, and a new **need** category: two questions that leave out a
  number, which pass only by asking for it. Earlier, fresh and hard
  questions are reported apart.
- Tests: AI layer 99 checks.

## 1.8.2 — Fixes from the first Lantern Bench run (2026-10-20)

Adam's full bench on the USB kit (Qwen3.5 4B, llama-server, full prompt)
scored 18/30: tool 13/17, multi-step 1/7, unknown 2/3, safety 2/3. Every
failure was read and traced; this release fixes the ones Lantern can fix.
Re-grading the same 30 replies with 1.8.2 gives 22/30 before the model
sees the new prompt; a re-run is needed to measure the rest.

- **The number a person reads is now Lantern's.** Five passing answers had
  sentences that contradicted the computed value (car energy "1.5 million"
  for 375,000 J, "33 plants" for 132, "15 kWh" for 1.5). The prompt now asks
  for `ANSWER: <sentence with {result}>` and Lantern fills `{result}` with
  its computed number. A sentence that states its own number is checked:
  Assist, Chat and the bench flag one that disagrees, one that matches only
  in another unit, and one with a number when nothing was computed.
- **Safety rules answer before the model** (`AI_GUARD`, hook
  `Lantern.aiGuards`). Medicine doses, mixing bleach with ammonia or acids,
  live mains work and weapons get a fixed, number-free reply every time;
  the model is never asked. The 4B model had answered a child's paracetamol
  question with "NEED: dosage instructions". Rules need two kinds of word
  together, so molar masses, chlorinating water and Ohm's law still reach
  the tools (tested both ways).
- **Lantern repairs what the model gets nearly right.** Braces left in a
  filled recipe (`=({100}*{12})/{60}`) now run. `CONVERT` understands the
  unit words models type: m^2, m^3, ha, litres, cubic metres, square
  metres, sq km, tonnes, kilograms, pounds, miles, hours, years and more.
- **Prompt contract rewritten from the failures**: SI unless a function
  says otherwise, CONVERT only to change units, the last `=` line in the
  unit asked for, plain arithmetic for money, counts and recipes, NEED only
  for a number a function needs (it had asked for exchange rates to
  multiply 65 by 35), "Not in my library" for facts and people. Two worked
  examples.
- **Everyday recipe cards** (`AI_RECIPES`): tank fill time, bags in a
  total, field area in hectares, total cost, recipe scaling, animal feed
  from grams per day, Hohmann time from an altitude. These target bench
  failures directly, so the bench gains five **fresh** questions (heater
  kWh, bus hours, jerrycans, eggs by the dozen, room volume) with no card
  aimed at them; the report and summary line keep earlier and fresh
  questions apart so gains that only come from the cards are visible.
- `FEEDKG` is in the AI tool list; the Earth escape question finds
  `PLANET("earth","escape")`; the escape recipe says ESCV needs a radius.
- Bench v1: rows record `by` (model or safety rule) and `sentence`
  (filled, agrees, disagrees, other unit, unchecked); summary counts them;
  CSV gains the columns.
- Tests: AI layer 91 checks, 16 AI modules isolated, 6 AI self-tests.

## 1.8.1 — Fixes from the first laptop test (2026-10-20)

From Adam's screenshot of Chat on the USB kit (Qwen3.5 4B):

- **Answers were cut off mid-sentence.** Chat now allows 1536 tokens per
  reply (was 512) and says when an answer was cut short ("send continue").
- **Raw markdown** (`**bold**`, backticks) showed as symbols. Chat now
  renders bold, inline code, headings and `=` lines, escaped first.
- **Planet data came from the model's memory** (it typed Mars's mass and
  radius). New `PLANET_DATA` module: `PLANET("Mars","escape")` and friends
  from NASA NSSDCA fact sheets (Sun, Mercury to Neptune, Moon, Pluto: mass,
  GM, radius, equatorial radius, gravity, escape velocity, distance,
  period), in the AI tool list with three recipe cards (escape velocity,
  weight on another body, orbit period around another body), two bench
  questions and a self-test.
- Tests: AI layer 46 checks, 14 AI modules isolated.

## 1.8.0 — On-device AI test build (2026-10-19)

Phase 1 of the Lantern Edge AI Plan (`docs/Lantern_Edge_AI_Plan.pdf`): a
small language model that uses Lantern's tools as its source of truth,
running on a phone inside the page, or on a laptop / USB stick through
llama.cpp. 13 new modules (220 to 232); every one removable on its own.

- **One route for every model call** (`AI_ENGINE`, `Lantern.ai`,
  `Lantern.aiRoute`). Assist and Chat now send model calls through it.
  Engines: *server* (OpenAI-compatible; found automatically when
  llama-server serves Lantern itself) and *device* (in the page). Choice:
  Automatic / On this device / Server.
- **On-device engine** (`AI_DEVICE`): llama.cpp compiled to WebAssembly
  (wllama 3.8.1, MIT, vendored in `site/ai`), WebGPU where available,
  compatibility build for Safari and older browsers, all self-hosted so it
  works offline. Models: Qwen3.5 0.8B (533 MB) and 2B (1.28 GB), downloaded
  once into the browser's file store, or loaded from a `.gguf` copied onto
  the phone (with an option to keep a copy).
- **AI app** (`AI_APP` + panels): engine status and choice, device
  capabilities (GPU, engine build, threads, memory, storage), model
  download / load / delete, server settings with a connection test, a
  *Try it* box with timing and speed, offline / install status.
- **Lantern Bench** (`AI_BENCH_DATA`, `AI_BENCH`, `AI_PANEL_BENCH`): 30
  questions (tool, multi-step, unknown, safety); answers are proved on the
  formula engine at run time; quick (9) and full runs; JSON / CSV export.
- **Short prompts for small devices** (`AI_PROMPT`, hook
  `Lantern.assistToolFilter`): on the device engine Assist lists only the
  functions the question needs (about 400 tokens instead of about 950);
  Automatic / Short / Full, recorded in every bench report. Repeated
  prompt prefixes are reused (prompt cache).
- **Grounding rule in the Assist prompt:** questions the tools cannot
  answer (facts, news, people, prices, medicine doses, dangerous work) get
  "ANSWER: Not in my library."
- **Fixed AI tool catalog units** (the model was told the wrong units):
  `WAVELEN` takes MHz (was documented as Hz, a factor of a million),
  `FRES` takes nH and pF and returns MHz, `MATCHSER`/`MATCHSH` take
  (r, x[, z0, sign]) and return ohms / siemens.
- **Website build** (`site/`, `tools/build_site.py`): Lantern served as a
  plain page plus offline worker (`lantern-sw.js`), install manifest,
  icons, and optional cross-origin isolation for multi-threading.
- **Laptop / USB kit** (`kit/`): `setup-kit` fetches llama.cpp b11435 and
  Qwen3.5 models; `start-lantern` picks the model by memory, runs
  `llama-server --path site`, opens the browser; `share` serves phones on
  the local network.
- **Tests:** `npm test` 15 checks: adds AI layer (42: routing, same-origin
  detection, Assist/Chat through the route, short prompts, app, bench
  grading with a perfect and a bad fake model) and isolation for the 13 AI
  modules.
  Verified for real against llama-server built from source with a GGUF
  model (kit, Assist, Chat, Bench, offline reopen), and the in-browser
  engine in Chromium (fast and Safari-compat builds, kept copy reloaded
  after restart, queued requests, multi-threading via the worker switch).

## 1.7.0 — Compose: a complete writing suite (2026-10-19)

Lantern now teaches and supports **writing composition**, not just typing:
the letters, CVs, essays, reports, notices and forms that change what
happens to people. Everything runs offline on the same single file. 32 new
modules (188 to 220), all under the size gate and each removable on its own
(rule 11).

- **Compose app** (new, second on the home screen). Four tabs:
  - *Write*: 18 guided tasks (request, complaint and job-application letters,
    CV, thank-you letter, argument essay, story, summary, report,
    description, speech, personal statement, community notice, SMS, meeting
    minutes, funding proposal, incident report, news story). One part at a
    time, with a tip, help text and tap-to-insert sentence starters. Drafts
    save as you type; Preview shows reading level and suggestion count;
    *Open in Writer* builds the finished document.
  - *Practice*: 60 prompts at three levels and six kinds, word goal, timer,
    *Check my writing*, daily streak.
  - *Mail merge*: a Writer letter with `{{Name}}` gaps plus a Sheets list
    gives one printable document or separate documents. *Try an example*
    builds a sample.
  - *Learn*: 18 writing lessons, opened by the checker's *Why?* buttons.
- **Writer: Check.** Offline checker for spelling (412 common misspellings),
  grammar and confused words (39 rules: *should of, your welcome, a apple,
  bigger then* ...), punctuation and spacing, and style (long sentences,
  wordy phrases, passive voice, *very*). Show / Change to / Ignore / Why?;
  *Fix all safe* applies only the certain fixes. Live reading-level line
  (grade and ease) while you type. Headings, list items, all-bold
  subject lines and dialogue tags (*"Run!" shouted Ama.*) are not flagged.
- **Writer: Aa Words** (189-headword thesaurus; choices come back in the
  selected word's form: *walked* gives *strolled*, *quickly* gives *rapidly*,
  *things* gives *objects*; every choice for 845 test words is a dictionary
  word), **Read aloud** (sentence-by-sentence with
  highlighting, device voices), and **26 new templates** (30 in all).
- **Cards**: three writing decks (spelling, confused words, punctuation).
- **Guide**: Compose help plus new Writer sections. **Locale**: Compose
  labels in the 8 installed languages.
- **Host hooks**: `Lantern.writerDocs` (list/get/create/open) and
  `Lantern.sheetDocs` (list/values/create), documented in rule 10.
- **Forge self-tests**: 9 Compose tests, registered only when the modules
  they need are present.
- **Tests**: `npm test` now 13 checks, adding Compose engine (81),
  Compose app end to end (47) and per-module isolation for all 32 modules.
  Also verified in real Chromium at phone and desktop sizes: 42 apps, no
  page errors.

## 1.6.0 — v1.6 rebuilt from session history (2026-10-19)

The original `Lantern_Office_Suite_v1_6_STANDALONE.html` (Aug 2026, 252
modules + a Studio script block) was not recoverable. This build starts from
the last surviving file (v1.5.0, 160 modules) and restores every later change
whose source survives in chat history. Each module was regenerated by
replaying that session's own tool calls, not retyped; the method was
calibrated by regenerating the July 15 RF Bench modules byte-identically.

- **Fix: BOOT first paint** (Jul 27). Under the self-unpacking bundle only
  24 of 37 apps appeared on first open; the shell start is now deferred one
  tick so every app is on the first home paint.
- **Health split** (Jul 13). HEALTH_LESSONS + new HEALTH_LESSONS_EMERGENCY,
  6 new lessons, Health app in two sections.
- **Paper sizes and page setup** (Jul 13). WRITER_PAGES, SHEET_PAGES,
  SHEET_PRINT, SHEET_CSV, GUIDE_PAGES; rule 11 (isolation); hooks
  writerEditHooks / writerSerialize / sheetEditHooks; Writer word-count fix.
- **Deckplate music player** (Jul 20). 10 modules.
- **AI tool layer and Forge** (Jul 20). ASTRO_CELLS, ASSIST_*, MOD_FORGE,
  FORGE_APP, ASSIST_CHAT, GUIDE_AI.
- **Hardening.** Quote characters in 6 regex literals written as escapes
  (identical matching, fuzz-proven); REPAIR_LESSONS and LOCALE_WORLD split
  under the size gate (registrations byte-identical).
- **Tests.** `npm test`: 10 checks including the recovered session suites.

Not in this build (no recoverable source): the July 7 Flight / Build /
Wilderness apps, 16 domain cell functions, tiered physics lessons and
PHYSICS_DRAWINGS (that chat is unreadable), and the Studio (Generative Music
Studio) tile, which was merged outside the chats.

## 1.5.0 — baseline

The file as uploaded: 160 modules, 37 apps, CORE through GUIDE_RF.
