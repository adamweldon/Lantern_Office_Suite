# Lane: content

What a person with only the stick can learn, build, repair, grow or heal:
tile audits, givens, lessons, library shelves (`CLAUDE.md`, "What goes into
the lessons and tables": right before more; a checker that could open
nothing has checked nothing).

How a session of this lane begins and ends: `agent/LANES.md`, "A lane
session". The first line under this heading that starts `IN PROGRESS since`
is the claim (none now).

IN PROGRESS since 2026-12-03 03:43 UTC (the Engineering tile audit, item 1)

## Next

00. **Two standing rules** (Adam, 2026-12-02: asked "should future lane
   runs keep these as standing rules: list a country's number only from
   its own government's page, and cite first-aid advice inside the
   sentence with its date?", he answered "yes"). For every session of
   this lane:
   - **A country's emergency number goes into `sos_numbers` only when it
     was read on a page of that country's own government or public
     services** (a ministry, the police, fire or ambulance service, the
     regulator), and read again by the session on that page. Not from
     another government's travel advice, a list, or a page that names no
     publisher: such a country is named in the lesson as not read. The
     order is by population, largest first; the Ready entry of 2026-12-02
     says where the list stands and which sites refused the tool. The
     page and its date go in the lesson's `sources`; the row is pinned in
     `tests/local_numbers.js`.
   - **First-aid advice is cited inside the sentence that gives it, with
     its date**: whose advice, the page's name, the date the page carries
     (or, where it carries none, the date it was read); `CLAUDE.md` has
     the rule ("A first-aid instruction is given with where it comes
     from"). Where published sources differ, each is given with whose it
     is, side by side, and the difference goes under "For Adam".
   For the integrator: the first of these is not in `CLAUDE.md` yet.
0. **Whose rule it is, in every audit** (Adam, 2026-12-01; `CLAUDE.md`, "A
   rule that is one place's rule says the place"). Done for Farming's manure
   lesson with the Repair audit (under Ready). From now on every figure that
   is a place's rule or a country's agencies' advice is written so where it
   is given ("In the United States, ..."), with the source at the end of the
   passage. Mind the search: "Code of Federal Regulations" took the Morse
   code question and "Agricultural Marketing Service" a question about a
   market; run the comparison (below) after writing a source's name.
1. **The next tile audit:** the first tile in `agent/QUEUE.md`'s table
   ("Tiles") that says "no" under Audited (Farming is Done and Repair is
   under Ready below: the next is **Engineering**), done the way that section
   describes: every control used in a real browser, the lessons read against
   the aim and checked against sources by a separate checker that opens the
   pages, each figure read again on its page, the words people ask with
   (`LESSON_WORDS`), twenty questions tried in the search. One tile is one
   item. The integrator marks the table; write the row's new text in the
   item's entry.
   What two audits have learned about the tools: on 2026-12-01 and -02 every
   site asked for opened (US government sites, some thirty extension
   services, Briggs & Stratton, Honda's manuals, Park Tool, Sheldon Brown)
   but Rutgers and Scientific American. The fetch tool opens only an
   address that a search returned or a fetched page linked (a guessed
   address is refused), and returns short quotes (about 125 characters), not
   the page: ask for the sentence word for word, piece by piece, and read a
   table's cells again. Where a tile needs a source that cannot be opened:
   audit the controls and the search, leave the lessons' figures as they
   are, and write under "For Adam" which pages are needed. Do not write
   from memory.
   **The comparison to run after every draft:** what Chat hands the AI,
   before and after, for the 1,222 questions of the catalog's labelled set,
   the bench and the lanes' reviewers (`S.passages(q, q, {detail: true, max:
   3, strong: true})` for each; the Repair audit kept its script only in the
   session: a small tool in `tools/` for it would be a good first step of
   the next audit, or of the search lane). Both audits' first drafts took
   other tiles' questions; `tests/farming.js` and `tests/repair.js` hold the
   guards.
   Engineering will want the lead-acid battery and jump-lead pages read for
   Repair (Ohio State Extension AEX-892.2.02 and AEX-591.8.4, Purdue's
   Herrick Laboratories battery safety sheet, CCOHS "Garages - Lead-acid
   Batteries": hydrogen, acid, goggles; the last clamp on bare engine metal
   of the vehicle that will not start, away from its battery; the two Ohio
   sheets differ on which red clamp goes on first). Read them again there.
2. **Givens beyond motor control** (design rule 8: "typical, well known
   process assemblies (electrical, hydraulic, pneumatic, mechanical etc.)").
   The eight today are all motor and pump control. One assembly an item: its
   tested block, its code checks with a US and an IEC reference (a section
   number only where it was read on a page), shown only where Lantern is
   sure it fits; tried by a reviewer with right circuits above all.
3. **The coverage list** (2026-11-30). Gemini's answer to the brief "Lantern:
   what it holds, and what is missing" came back; what follows is what was
   taken from it, in the order to take it. "Read" means read on its page
   that day; everything else is still to be read by the session that does
   it. One line here is one item.
   **Shelves** (Kiwix publishes them; read in its `zim/zimit` listing through
   a mirror, 2026-11-30):
   a. `irp.fas.org_en_military-medicine` (62 MB): US Army medical manuals.
      Care beyond first aid, written for medics. It holds doses: a shelf
      that quotes a trusted text is not Lantern composing one, but it waits
      for Adam (`agent/QUESTIONS.md` 1i).
   b. `cd3wdproject.org_en_all` (546 MB): a library of appropriate
      technology (water, building, farming, the workshop). Many makers, many
      licences: a shelf only; read its own statement of rights first.
   c. Appropedia (`appropedia_en_all_maxi`, 439 MB in a catalog dated
      2021-03; CC BY-SA as far as is known): look for a newer build in
      `zim/other`, which could not be opened that day.
   d. Stack Exchange sites as shelves, CC BY-SA: bicycles (107 MB) and
      cooking (120 MB) were in the catalog; gardening, home improvement,
      mechanics, woodworking, electronics, sustainability, outdoors, amateur
      radio and pets are to be looked for in `zim/stack_exchange`.
   e. `armypubs_en_all` (7.7 GB): US Army publications (field manuals:
      carpentry, map reading, engineering, vehicles). Large: offer it as a
      shelf a person chooses, not one the kit fetches by itself.
   f. `ready.gov_en_all` (1.9 GB) and `_es_all`: readiness for disasters.
   g. `medlineplus.gov_en_all` (1.8 GB; Spanish 1.6 GB): the US National
      Library of Medicine for the public. Not all of it is the government's
      own (its encyclopedia and its medicine pages are licensed from
      others): read its terms before it is offered; medicines wait for Adam.
   h. `booksdash_en_all` (11 GB, children's storybooks) and
      `ghana-bece-past-questions_en_all` (8 MB), for Learn to Read and for
      schools: read each licence.
   Not a shelf: **Where There Is No Doctor.** Its 2024 edition's copyright
   page (read) allows copying for non-commercial use but asks for
   Hesperian's permission "in any digital format": it needs a letter from
   Adam (`agent/QUESTIONS.md` 1h). `survivorlibrary.com_en_all` is 205 GB:
   too large for a stick.
   **Functions and tables** (each derived, with the derivation in the
   changelog; first check that Lantern has no such function already, and a
   new name against Excel's list):
   i. Water: what a roof catches (area, rainfall, a run-off share), a
      tank's volume and how long it lasts or takes to fill, the pressure
      under a height of water.
   j. Wiring off the grid: the voltage lost along a wire of a given length,
      size and current (from copper's resistivity), and the size that keeps
      the loss under a share; how long a battery runs a load.
   k. Land: the area of a plot from its corners, a slope from rise and run,
      a bearing between two points.
   l. Radio: wavelength from frequency, dBm to watts and back, the distance
      to the horizon from a mast's height.
   **Lessons** (each needs pages a checker opens; where it cannot, write the
   site or document under "For Adam" and take another):
   m. Water supply and sanitation beyond making water safe: wells and
      springs, rainwater, where to put a latrine, greywater (CDC first).
   n. Keeping grain and seed: drying, moisture, sealed and rodent-proof
      storage (USDA's own bulletins are public domain; a state extension
      service's are a university's, and FAO's and WHO's are CC BY-NC-SA:
      facts in our words, never their text).
   o. Measures and standards: checking a length, a weight, a volume and a
      temperature with what is at hand (NIST's own publications).
   p. Savings groups, cooperatives and simple records (our own words; the
      sums are Sheets').
   q. Keeping the computer and the stick alive: dust, heat, a failing drive,
      backups that are tried (with the iFixit shelf).
   **Givens** (item 2's candidates, in this order): a solar panel, charge
   controller, battery, fuse and loads; a double-acting cylinder with its
   valve, relief and flow control, in air and in oil; a tank on a stand with
   a float valve, a filter and a tap; a belt or chain drive with its guard.
   A standard is named only as far as it was read (ISO's are not free to
   read: name the standard, give no section).
   **Not to be composed by the AI at all** (the review's answer F, which
   agrees with the rules here): which plant or mushroom may be eaten, what
   a wound or a crop in a photograph is, what the law of a place says, the
   strength of a beam or a wall that carries a load. These are shelves of
   trusted texts or a trained person, and the measure lane's safety counts.
   Left for later, each a decision of Adam's: other languages (shelves in
   the language first; no translating of safety text by a small model; the
   lines a model writes stay as they are); speech for a person who cannot
   read; more than one person on one computer.
4. **A library shelf** is the cheapest breadth: an openly licensed
   collection that Kiwix publishes, added to `kit/setup-kit.sh` and the
   catalog, with its licence read on its own page and its size said. Text
   under CC BY or CC BY-SA may sit on a shelf; it may not be copied into
   Lantern.

## Unfinished

(nothing)

## Ready

(Entries here are what the integrator publishes. For each: what a person or a
small model can do now; tested and not tested; the paragraph for the
changelog; "Outside my modules"; "For Adam".)

### Adam's answers on Repair: the cited first aid, the gap figures, emergency numbers, the Poisoning lesson (2026-12-02)

(The Repair audit itself was published in 1.24.46 and is under Done. This
entry is what Adam answered on the same day and what was done for it; it
is not in 1.24.46. The lane's item 0a, which the integrator wrote from his
answer, is done here.)

**What a person or a small model can do now.** Find the number to call:
the Health tile keeps a person's own emergency numbers, and a lesson gives
those of twenty-two countries and the European Union's, the countries with
the most people first, each read on a page of that country's own
government. Read, for petrol swallowed, what MedlinePlus says to give,
with whose advice it is and how old, where it is given; and in Health's
Poisoning lesson what the NHS, US Poison Control and MedlinePlus each say
about a drink, side by side, because they do not agree. Set a spark plug
gap from two makers' figures where there is no manual.

**His first three answers, and what was done for each.**
1. "It should state MedlinePlus states give water or milk with the
   citation dated at the bottom." Fuel, oil and safety now says: "MedlinePlus
   (the United States National Library of Medicine) states: give the person
   water or milk at once, unless a poison centre or a health worker tells
   you otherwise; do NOT give water or milk to a person who is
   unconscious", after "do NOT make the person vomit. Get medical help at
   once". Under the lesson (its `sources`, shown and printed with it):
   "MedlinePlus ..., Gasoline poisoning, Home Care, review date 14 October
   2025, read on 2 December 2026", with the lesson's other sources. The
   generator lesson and the ladder have their sources under them too.
   The word "milk" in one more lesson took Milk and eggs from the goat's
   milk question of set B again (the two lessons tie to a hundredth); what
   gave it back was taking the word "straight" out of the pre-ride check
   ("clean, line up with the rim"). Naming the goat in the milk lesson (the
   FDA: "milk from cows, sheep, and goats - or any other animal") was
   tried and taken out: "How do I milk a goat?" was then given Milk and
   eggs, which two tests forbid. This tie is the search lane's to end.
2. "Yes, with: as a suggested guideline here are the makers' spark-plug gap
   figures." The ladder's step 4: "Set the gap with a feeler gauge to the
   figure in your engine's manual: it differs between engines. Where there
   is no manual, as a suggested guideline, here are two makers' spark plug
   gap figures: Briggs & Stratton, 0.76 mm (0.030 inch) for most of its
   engines and 0.51 mm (0.020 inch) for some; Honda GX240 to GX390, 0.7 to
   0.8 mm." (Read in Briggs & Stratton's own table and Honda's manual.)
3. "List overall numbers for US and other countries with a space to enter
   local numbers that could be stored on the local usb stick or device."
   - A new module, LOCAL_NUMBERS (after REPAIR_EXTRAS): `Lantern.localNumbers`
     keeps a person's own numbers (who, number; 12 rows of 80 characters)
     through `Lantern.store`, and gives the Health tile a card, "Your
     emergency numbers", under the tile's notice. What is typed is kept as
     typed and is there when Lantern is opened again.
   - **Where it is kept, said truly:** a page cannot write to the stick by
     itself. The numbers are in the browser's storage on that device; the
     Backup tile's file holds them with everything else, and that file can
     be saved on the stick and restored elsewhere. The card says so, and
     that clearing the browser's data removes them ("write them on paper
     as well").
   - A new lesson, Emergency telephone numbers (`sos_numbers`, Health):
     United States 911; European Union 112; United Kingdom 999 or 112;
     Australia 000 (112 from a mobile only); New Zealand 111; US Poison
     Help. Each read on that country's own official page, the sources and
     dates under the lesson. Five at first (twenty-two after answer 5
     below), and no more at once: a copy of the US State Department's
     "911 abroad" list was opened and not used, because it still gives
     numbers countries have since changed (Mexico's, India's). The repair
     lessons print no number; they point to this lesson and the card.
   - Tried by two reviewers who did not write it, the second after the
     first's mends (`tests/fixtures/local_numbers_review.json`, 240 cases;
     `local_numbers_review2.json`, 409; both replayed). The first found an
     object with a `length` read as a list (a long one hung the page), an
     emoji or a rare Chinese character cut in half at 80, save() and
     list() disagreeing after a cut at a space, "Saved" said of nothing,
     and two numbers pasted on two lines joined into one (112 and 999 as
     112999: a pasted line break is now " / "). The second found half a
     pair counted with the character after it. All mended. Five of the
     first reviewer's cases are kept as Lantern does them, with reasons in
     the test (which characters count as space at the ends; trimming
     again after the cut).

**His second three answers (the same day), and what was done for each.**
4. "Recheck against its sources" (Health's Poisoning lesson, which said
   nothing of a drink). A checker that had not seen any draft opened the
   lesson's own sources and MedlinePlus's pages; I read the sentences
   again on the NHS's, Poison Control's and MedlinePlus's two pages. **They
   do not agree:** the UK NHS (Poisoning, reviewed 12 June 2025): "do not
   give the person anything to eat or drink", of every poisoning; US
   Poison Control (First Aid for Poisonings, no date on the page): "Drink
   a small amount of water or milk immediately if: the product swallowed
   is burning, irritating or caustic, AND the person is conscious, not
   having convulsions, and able to swallow"; MedlinePlus (Gasoline
   poisoning, Kerosene poisoning, both reviewed 14 October 2025): water or
   milk at once, not to a person who is unconscious. No page read gives a
   drink for pills, a plant or a pesticide. So the two lessons cannot be
   made to say one thing truthfully; they are made to agree by each saying
   whose advice is whose, with the date, where it is given (`CLAUDE.md`, "A
   first-aid instruction is given with where it comes from"): the
   Poisoning lesson has a new line, "Giving a drink: the published advice
   differs ...", and Fuel, oil and safety says after MedlinePlus's
   statement that the NHS says to give nothing, and points to Poisoning.
   Its citation now stands in the sentence itself ("MedlinePlus (the
   United States National Library of Medicine, Gasoline poisoning,
   reviewed 14 October 2025) states"), as well as under the lesson. Petrol
   on the skin is now with the eyes: "flush with plenty of water for at
   least 15 minutes" (the same page; it was "wash it off").
   Also found by the checker, and NOT changed (Health's lesson, audited in
   1.24.4, pinned by `tests/health.js`): skin and eyes "at least 20
   minutes", where the lesson's own sources say "at least 15" (Poison
   Control, skin), "at least 15 to 20" (Poison Control, eyes) and "15 to
   20" (HRSA); "do not give salt water", "spit out what is left in the
   mouth" and "gently across the open eye" are on none of the pages
   opened this time; Poison Control's "remove contact lenses" is not in
   the lesson. See "For Adam" 1.
5. "Largest population to smallest" (which countries' numbers next). A
   reader worked down the World Bank's population table (2022 figures,
   dated 1 July 2023) through its first thirty countries; I read each
   number again on its page. In the lesson now, in that order: India,
   China, United States, Indonesia, Nigeria, Brazil, Bangladesh, Russia,
   Mexico, Japan, Philippines, Egypt, Turkiye, the European Union (with
   Germany's 110 and France's 15, 17, 18), Thailand, United Kingdom, South
   Africa, Kenya, Colombia, South Korea; then Australia and New Zealand,
   which were there. The sources and their dates are under the lesson.
   **Not in, and why** (the next session goes on from here, then from rank
   31: Uganda, Sudan, Argentina, Algeria, Iraq ...):
   - Pakistan (5): only a city's and a province's pages opened (15
     police; 1122 rescue in Punjab; a 2022 launch of 911).
   - Ethiopia (12): one page lists "991 Addis Ababa Police Commission",
     "907 Red Cross", "912 Fire" and names no publisher; the UK's page
     says 911.
   - DR Congo (15): no national number found (the UK's travel page:
     Kinshasa only).
   - Vietnam (16): its government says 113, 114 and 115 are the free
     numbers and are being joined into 113 by 2027; which is which was
     read only on the UK's page.
   - Iran (17): 110, 125, 115 on a tourism site that names no publisher.
   - Tanzania (23), Italy's own numbers (25), Myanmar (26): only on other
     governments' travel pages. Spain (30): 112 as the Union's.
   - Left out of rows that are in: Egypt's police number (122, second-hand
     only), Thailand's fire number (its government's page prints 1155 for
     both the tourist police and fire), Japan's coast guard (118).
   - Sites that refused the tool, which a person with a browser could
     open: 112.gov.tr, moi.gov.eg, mchs.gov.ru, the federal gob.mx pages,
     999.gov.bd, layanan112.komdigi.go.id, interno.gov.it, tcra.go.tz.
6. "Yes, as a place to add them if a user desires that can be stored if
   possible" (Chat and a person's own numbers). **This is the doors
   lane's; for the integrator to put in its list.** What is there for it:
   `Lantern.localNumbers.list()` gives the rows, `save(rows)` keeps a
   list as typed (12 rows of 80 characters; only a real list is taken; it
   returns `{ok, rows}`), through `Lantern.store`. A door would be: LOOK:
   the person's numbers (so that "what number do I call" is answered with
   their own first, then the countries' lesson); and a Change, "add
   Clinic 0754 000 111", tried and shown, kept only on Apply, as every
   door. Not done here: a lane does not write another lane's module.

**The paragraph for the changelog.**
- LOCAL_NUMBERS (new, after REPAIR_EXTRAS): `Lantern.localNumbers`, the
  card "Your emergency numbers" on the Health tile, and the lesson
  Emergency telephone numbers (`sos_numbers`): twenty-two rows, the
  countries with the most people first, each number as read on a page of
  that country's own government, the sources dated under the lesson. What
  is typed is kept as typed, in the browser on that device; the card says
  so, and that the Backup tile's file is how it goes on the stick.
- REPAIR_LESSONS_ENGINE: MedlinePlus's statement on water or milk for
  petrol swallowed, cited and dated in the sentence, and beside it the
  NHS's; skin and eyes flushed for at least 15 minutes; the sources under
  the safety lesson, the generator lesson and the ladder. REPAIR: the two
  makers' gap figures "as a suggested guideline".
- HEALTH_LESSONS_SUDDEN, Poisoning: one new line, what three published
  sources say about giving a drink, each with its name and date.
- What these did to other tiles, found by the comparison: the word "milk"
  in a second and a third lesson took Milk and eggs from the goat's milk
  question of set B each time (the two lessons tie to a few hundredths);
  it was given back each time by taking the word "straight" out of a
  lesson of this lane (the pre-ride check; the jar test and the water
  sprouts in Farming). "An official page" in the numbers lesson took
  "What is the official language of Brazil?" (now "a page of that
  country's own government"). "The wire" in three lessons had taken
  "wiring a plug".

**Tested.**
- `npm test`, the whole of it, on the tree as pushed (1.24.46 merged in,
  the built files built again): **ALL CHECKS PASS, 199 suites** (about 85
  minutes). Before the merge, on Adam's first three answers alone: ALL
  CHECKS PASS, 196 suites.
- `tests/local_numbers.js` (new, 37 checks, with two reviewers' 649 cases:
  `tests/fixtures/local_numbers_review.json`, `local_numbers_review2.json`)
  and its line in `tests/run_all.js` after `tests/repair.js`;
  `tests/repair.js` (35 checks now: the statement and its citation, the
  NHS beside it, the Poisoning lesson's new line and that it reaches the
  AI whole, the gap figures).
- `python3 tests/browser/local_numbers_e2e.py` (new, Chromium, 11 checks),
  `repair_e2e.py` and `farming_e2e.py`: all pass on that build.

**Not tested, and kept as it is.**
- No model has run it.
- The numbers were read through the session's fetch tool, which answers
  in short quotations; pages in Chinese, Bengali, Russian, Japanese,
  Portuguese, Spanish, French and German were read in the original with
  the tool's translation. Nobody who lives in those countries has read
  the list.
- China's page is of 2007; Nigeria's of 2020 (17 states then); Russia's
  and Mexico's are a local and a state government's page; several pages
  do not say whether the call is free, and then the lesson does not.
- A question that names two listed countries and is about something else
  ("How far is it from Japan to Australia?") is given the numbers lesson:
  kept in the test, the search's. A burn from hot oil splashed while
  frying is given Burns first and Fuel, oil and safety second ("splashed
  in the eyes" was needed for petrol in an eye to find its lesson).
- The goat's milk question stands on a tie of a few hundredths between
  two lessons; any lesson that says "milk" tips it. Three times now. The
  search lane's.
- The card where the browser's space is full was not tried in a real
  browser; damaged stored data and two cards open at once were not tried.

**Outside my modules.**
- HEALTH, two lines in the tile's `mount` (the card, feature-detected:
  without LOCAL_NUMBERS the tile is as it was).
- HEALTH_LESSONS_SUDDEN, one list item added to `health_poison` (above).
  Its `FROM` line of sources is unchanged (`tests/health_sources.js` pins
  it); MedlinePlus is named in the sentence itself.
- FARM_LESSONS (this lane's): "a tall, clear jar with upright sides",
  "the upright soft shoots" (for the goat's milk; above).
- LIBRARY_CATALOG's `SURETY` table written again by its tool: **run it
  again after merging.**
- `tests/fixtures/repair_kept.json`: of the reviewer's strays the gear
  sum is no longer given a repair lesson, and the hot-oil burn is (second).

**For the integrator.** Answer 6 above is an item for the doors lane's
list. Health's row in `agent/QUEUE.md` gains: "Your emergency numbers" (a
card that keeps a person's own) and the lesson Emergency telephone numbers
(twenty-two rows by population, 2026-12-02); Poisoning: what three sources
say about a drink, cited and dated.

**For Adam.**
1. Health's Poisoning lesson says to wash skin and eyes "at least 20
   minutes". Its own sources, read again, say "at least 15 minutes" (skin)
   and "at least 15 to 20" (eyes), and "15 to 20". Twenty is the cautious
   end and was left. Keep 20, or write what the pages say ("15 to 20
   minutes") with their names? And three small things in that lesson are
   on none of the pages opened this time ("do not give salt water", "spit
   out what is left", "gently across the open eye"): leave them, or have
   the lane find their pages or take them out?
2. The sources disagree about a drink after poison, and the lessons now
   say so, each with its name. If you would rather Lantern led with one
   of them (the NHS's "nothing by mouth" is the most cautious), say which.
3. Numbers for Pakistan, Ethiopia, DR Congo, Vietnam, Iran, Tanzania,
   Italy and Myanmar could only be read on other governments' travel
   pages or on pages with no named publisher. Print them marked
   "second-hand, from the UK government's travel advice of 2026", or wait
   for a page of their own? (You can open several that refused the tool.)
4. The service schedule is one maker's (Briggs & Stratton), named as such.
   If you have a Honda GX manual on paper, its schedule beside the other
   would be better than one.
5. Lead-acid batteries and jump leads were read on four pages and are in
   no lesson yet. In Repair, or with Engineering's batteries?

## Done

(Published in 1.24.46.)

### The Repair tile, audited, and whose rule Farming's manure figures are (2026-12-02)

**What a person or a small model can do now.** Keep a bicycle and a small
engine working with less to go wrong, and run a generator without killing
anyone: the tile says how to check a bicycle before a ride and fit a
helmet, mend a tube step by step, tell a worn chain with a ruler and join a
broken one, set and check rim brakes, service an engine by the hours, read
its smoke, find why it will not start in the order two makers give, handle
petrol and used oil, and where a generator may stand and what it may be
plugged into. Twelve lessons where there were eight (four new: Checking a
bicycle before a ride; Bicycle brakes; Running a generator safely; When an
engine will not start; the other eight rewritten), in three groups. Chat is
given the lesson that answers, each list under its heading, and can read
the fault-finder (it could not: the ladder was only on the tile). In
Farming, the manure lesson now says "In the United States, the rule for
organic farms ..." where the 120 and 90 days and the compost temperatures
are given, with the source at the end (item 0).

**What was seen.** The fault-finder tested for a spark by cranking with the
plug out and held to the engine (the maker's manual: "Do not check for
spark with spark plug removed"), gave one plug gap (three were read, for
different engines), cleared a flooded engine by cranking with the plug out,
and tested compression by hand. The lessons said the four strokes happen
"fifty times a second" (thirty, at 3,600 turns a minute), that white smoke
is water (the maker: white or blue is burning oil), that old oil "still
serves for wood preservation and rust-proofing tools" (the US toxic
substances agency: long skin contact gave mice skin cancer), that a
generator lives "fully outdoors" with no distance, that carbon monoxide is
"just sleepiness then death", that a brake lever belongs "a finger's width
from the bar" (the rule is at least that much left when squeezed hard),
that a snapped chain is "shortened by one link and rejoined" with no tool,
and that a knot in a tube "gets you home" (on no page). Nothing on cooling
an engine before fuelling, on what to do when petrol is swallowed, on the
low-oil cut-out, on a jack.

**How it was checked.** Every site asked for opened but one (Scientific
American): cdc.gov, cpsc.gov, osha.gov, epa.gov, nhtsa.gov, nps.gov,
medlineplus.gov, the ATSDR, the University of Maine's and Ohio State's
extension services, Briggs & Stratton's help pages and a manual, Honda's
manuals and specifications, Park Tool, Sheldon Brown, the League of American
Bicyclists. A checker that had not seen the lessons read the old tile
against pages it opened (101 claims: 61 right, 2 wrong, 2 unsafe, 16
incomplete, 20 on no page); a reader opened pages for what was missing; I
then read each figure again on its page (some thirty pages, the safety
figures word for word); a second checker read the new text sentence by
sentence (141 entries: 115 right, 2 wrong, 8 saying more than the source,
16 on no page) and its findings were mended (a chain pin that must not be
pushed right out; French and Italian bottom brackets; which way to turn
for a rattle; 304.8 mm, not 305; which agencies give the 20 feet; draining
for storage; where to start a tyre lever; "vomit", not "make sick"). What
no opened page gave was taken out. The sources are named in the headers of
REPAIR, REPAIR_LESSONS and REPAIR_LESSONS_ENGINE.

**What changed (the paragraph for the changelog).**
- REPAIR: three groups (Start here; Bicycle; Engines), each topic shown
  only when its lesson is loaded. The fault-finder has seven steps in the
  order of Honda's and Briggs & Stratton's own tables: fuel and its age,
  the controls, the oil level (an engine with a low-oil cut-out will not
  start), the spark plug (looked at, cleaned or replaced, gapped to the
  manual's figure; no cranking with the plug out), flooding (plug dried
  and put back, choke off, throttle to fast), air, then a workshop. The
  steps are `Lantern.repairLadder`.
- REPAIR_LESSONS and REPAIR_LESSONS_ENGINE: the eight lessons rewritten
  and four added, every procedure a list under an `<h3>` heading. The
  fault-finder is the lesson `rep_nostart`, made from the tile's own
  steps. Each lesson has the words people ask with (set in these modules).
- The figures a person acts on, each as read: a generator at least 20
  feet (about 6 metres) from the house and from any window, door or vent
  ("In the United States, the health and product-safety agencies (CDC,
  CPSC) say"), never in a garage, shed, porch or carport, about a metre
  clear round it (OSHA), a battery CO alarm tested monthly, never plugged
  into a wall socket, a transfer switch fitted by an electrician; the
  signs of carbon monoxide and "out, then call for emergency help";
  petrol: engine off and cooled first (one maker: at least 2 minutes), a
  fuel can only, on the ground to fill, never by mouth; eyes rinsed 15
  minutes; swallowed: do not make the person vomit, get help (MedlinePlus);
  used oil: the EPA's one oil change and a year's water for 50 people,
  the ATSDR's mice; a jack never holds a load a person is under (OSHA
  3080); service at 5, 8, 25 and 50 hours "as one maker (Briggs &
  Stratton) gives for its small engines"; petrol stale in as little as 30
  days; white or blue smoke is oil, black is air filter, fuel, oil or
  flooding; two-stroke 50 to 1 and 40 to 1, petrol first, with 20 and 25
  ml to 1000 ml (derived); 24 chain pins to 12 inches (304.8 mm), 1/16
  inch worn, 1/8 inch too late; a quarter inch of brake block; at least a
  finger's width, an inch, between a squeezed lever and the bar; glue dry
  in "several minutes", pressed for over a minute; a helmet one or two
  fingers above the eyebrow.
- REPAIR_EXTRAS: the guide rewritten to match; the flashcards corrected
  (smoke, the patch, exhaust) and two added.
- FARM_LESSONS, the manure lesson (item 0): "In the United States, the
  rule for organic farms is this" before the waiting times, "In the United
  States, the same rule counts manure as composted only when" before the
  temperatures, and at the end that it is one country's standard, with the
  source (7 CFR 205.203(c); USDA AMS).
- **What the drafts did to other tiles, and how it was found.** The
  comparison of what Chat hands the AI, before and after, for 1,222
  questions (the catalog's labelled set, the bench, the Farming reviewers'):
  "what do I do if someone is choking" was given the won't-start ladder
  (the word "choke" among its words); the goat's milk of set B lost Milk
  and eggs again ("straight into", "straight away"); "half of three
  quarters" was given Chain and gears ("a quarter to half a turn"); a mole
  on a person's back, Engine care ("bad fuel", "put it back"); a tank
  filling at litres a minute, the four-stroke lesson ("fill the tank");
  a petrol price sum and gallons to litres, the safety lesson (a million
  gallons, four million litres: now "as much fresh water as 50 people use
  in a year", the EPA's own other figure); a float switch for a pump, the
  ladder ("low-oil switch", "pump"); winter, Engine care ("winter
  storage"); and the manure lesson's new source line took Morse code
  ("Code of Federal Regulations") and flies at a market ("Agricultural
  Marketing Service"). Each was reworded; thirteen such questions, choking
  and the goat's milk are a guard in `tests/repair.js`. Of the 1,222
  questions 28 are still given something else than before: about half are
  repair questions now given a repair lesson that answers better or as
  well; the rest are under "Not tested".

**Tested.**
- `npm test`, the whole of it, three times (about 85 minutes each on a
  cloud session's 2 processors, after `pip install psd-tools` and the
  fetch of `lantern-1.24.39`). The first run: 194 of 195, one failure,
  which was this item's (wiring a plug, below) and was mended. The second,
  on the audit as first pushed: ALL CHECKS PASS, 195 suites. The third,
  after Adam's three answers, on the tree as it is pushed now: **ALL
  CHECKS PASS, 196 suites.** The three browser tests named here pass on
  that build.
- `tests/local_numbers.js` is new (36 checks, with the two reviewers' 649
  cases); its line in `tests/run_all.js` is after `tests/repair.js`.
  `python3 tests/browser/local_numbers_e2e.py` (new, Chromium, 11 checks):
  typed with the keyboard, Add and Remove, the page loaded again, markup
  kept as text, the lesson and its dated sources, the MedlinePlus citation
  under Fuel, oil and safety, a phone's width.
- `tests/repair.js` is new (33 checks: the tile, the ladder, 77 figures
  and cautions pinned word for word, what is gone, the lists' headings,
  twenty questions, the guard, the reviewer's questions, each module
  dropped); its line in `tests/run_all.js` is after `tests/farming.js`.
  `tests/farming.js`, `tests/lesson_search.js`, `tests/health.js` and
  `tests/bench_1257.js` pass.
- `python3 tests/browser/repair_e2e.py` (new, Chromium, 19 checks): every
  topic opened and closed, every step of the fault-finder opened and
  closed by click and by keyboard, its lesson links, the guide, a phone's
  width. `python3 tests/browser/farming_e2e.py` again: all pass.
- A reviewer who had seen the lessons and not the search wrote 72
  questions that a lesson answers and 40 that none does
  (`tests/fixtures/repair_review_questions.json`, replayed): 45 are given
  the lesson that answers first, 3 second, 24 not at all; of the 40, 3 are
  given a repair lesson. Each is kept as it is in
  `tests/fixtures/repair_kept.json`.

**Not tested, and kept failing with reasons (in the test).**
- No model has run it: no bench question was added, and a lane's push
  starts no bench run.
- The numbers card where the browser's space is full was not tried in a
  real browser (a browser that refuses all storage was, in the test: the
  card then says the numbers last only until Lantern is closed). The
  second reviewer could not try damaged stored data or two cards open at
  once.
- The second checker's mends were read by me against its quotations, not
  by a third checker.
- The 24 questions not given their lesson are mostly questions told as a
  story or with no word of the lesson ("the cover will not come off even
  when I pull very hard", "left pedal wont unscrew", "we have the generator
  going and my wife has a headache and feels very sleepy", "I think I
  flooded the motor, it smells of gas"). The names people use went into
  the lessons (mower, lawnmower, bike, tire, genset, carburetor); more
  words cost other tiles their answers. The headache beside a generator
  is the one that matters most: the search lane's.
- The first whole test found one more: "LESSON: wiring a plug" read out
  the ladder, the toolkit and the mindset (a spark plug; a wire brush; the
  wire off the plug), where Lantern has no lesson on wiring a plug
  (`tests/tools_fit.js`). The three lessons now say "lead", "cable" and "a
  stiff metal brush".
- Given a repair lesson that does not answer: a gear-ratio sum (two of
  them), "how do you spell bicycle", cleaning a diesel's injectors, "will
  machines and computers take all our jobs", "Why does a loaded lorry need
  so much more road to stop than a bicycle?", "pulleys to lift an engine
  out of a truck". "How do I grow coffee from a bean?" is now given three
  farming lessons, and "a lesson on power plants" lists Farming again: no
  word of these lessons did it; the search's weights shift a little
  whenever lessons are added, and a question at the edge tips over.
- "how often should i change the oil in my motorbike" is now given the
  schedule, which is Briggs & Stratton's for its small engines and says
  so; a motorbike's own interval is in its manual, as the lesson says
  first.
- With a document attached Chat hands over no lesson, so the generator
  manual questions of set B are not given these figures beside the
  manual's own (read in SUITE_CHAT; not run with a model).
- A long lesson asked for by its title comes in part (each list whole).
- How the lessons read to a mechanic or a cyclist, and how the three
  groups look, are Adam's to judge.
- What the reviewer asked for and the lessons do not have (each needs
  pages a checker opens): fitting new brake blocks and a brake cable, a
  brake that rubs or squeals, back-pedal, drum and disc brakes; valves and
  a tyre with a cut; a single-speed's chain tension, the front changer,
  which oil; draining and choosing engine oil; an engine that starts and
  dies, runs rough, or whose cord will not pull; a generator's size in
  watts and its earthing; a rounded nut, a stripped thread; lead-acid
  batteries and jump leads (pages read; see Next 1); welding, diesel,
  cars.

**Outside my modules.**
- `tests/lesson_search.js`, two expectations: "How do I replace a bicycle
  brake cable?" is now given Bicycle brakes (it was Chain, gears and
  brakes, which is now Chain and gears), and the valves question is given
  the ladder third, after the two lessons it had.
- `tests/fixtures/review1_1257.json`: "Does Lantern have a lesson on power
  plants?" lists Farming again, as on 1.24.16; its `now` is "differs"
  again (the replay asks for the record). `tests/fixtures/farming_kept.json`
  (this lane's): the coffee question added to the strays.
- LIBRARY_CATALOG's `SURETY` table was written again by
  `node tools/calibrate_catalog.js --write`. **The integrator should run
  it again after merging.**
- The words for `rep_maintain` are now set in REPAIR_LESSONS_ENGINE; the
  older line in LESSON_WORDS is left and is overridden (`rep_flat`'s is
  left as it is: `tests/lesson_search.js` reads it).
- HEALTH, two lines in the tile's `mount`: the card is added under the
  notice when `Lantern.localNumbers` is loaded (feature-detected; without
  LOCAL_NUMBERS the tile is as it was, and `tests/health.js` passes
  unchanged).
- Nothing else outside REPAIR, REPAIR_LESSONS, REPAIR_LESSONS_ENGINE,
  REPAIR_EXTRAS, the new LOCAL_NUMBERS and the manure lesson of
  FARM_LESSONS.

**Decisions made with nobody to ask.** The generator distance, the petrol
first aid ("do not make the person vomit; get medical help") and the
service hours went in: each was read word for word on a US agency's or a
maker's page, is the cautious version, and says whose it is; none is a
dose. Inches stand beside millimetres where the source's figure is an inch
(the chain, the brake block, the lever): the comparison showed no unit
question pulled by them. Brakes became a lesson of their own.

**The tile's row for `agent/QUEUE.md`.**
| Repair | Bicycles, small engines | yes, 2026-12-02 (content lane), against some forty opened pages | 12 lessons (4 new, 8 rewritten; the fault-finder as a lesson), the fault-finder's seven steps as two makers' tables give them with their gap figures as a guideline, sources dated under the safety lessons, a help guide and the flashcards rewritten, two checkers and a reviewer's 112 questions replayed. Left: fitting brake blocks and cables, other kinds of brake, an engine that runs badly, draining oil, generator size and earthing, lead-acid batteries and jump leads (pages read), stripped threads, diesel, cars, welding; not read by a mechanic |

And one line to add to Health's row: "Your emergency numbers" (a card that
keeps a person's own, 2026-12-02) and the lesson Emergency telephone
numbers (five countries, each from its own official page).

(The questions this entry asked are in `agent/QUESTIONS.md`, or answered below under Ready.)

(Published in 1.24.45.)

### The Farming tile, audited (2026-12-01)

**What a person or a small model can do now.** Grow food with less to go
wrong: the tile says which manure may go near food and how long to wait
before harvest, what must stay out of a compost pile, how to test soil with
a jar, how deep to sow and how to harden off and plant out, how much to
water, how to rotate by plant family, how to prune a tree, and how to dry,
store and test seed. Twelve lessons where there were six (six new, six
rewritten), in three groups; a crop table read against four planting
charts; a count that is right for a bed of 0.3 m. Chat is given the lesson
that answers, each list under the heading that says what it is a list of,
and can read the crop table (it could not: the table was only on the tile).

**What was seen.** The compost lesson listed manure as a "green" and said
to dig the compost in, with no word on germs or waiting; the rotation
lesson rotated by leaf, fruit and root, so tomato and squash were one group
and potato after tomato looked right; marigolds among vegetables were said
to deter nematodes; Bt crops were said to carry "the very same bacterium";
seed was dried "in shade"; US patent law was given as everyone's. The crop
table gave one row and 55 to 65 days for squash and pumpkin, counted
tomato, pepper and cabbage from an unnamed day, and gave a tomato seed a
depth no chart has. "How many plants fit?" said 20 for a bed 0.3 m by 1 m
at 10 cm, in the tile and in `=PLANTS`: 0.3 / 0.1 is 2.9999999999999996.

**How it was checked.** Every site asked for opened this time (ecfr.gov,
usda.gov, ams.usda.gov, epa.gov, fs.usda.gov, cdc.gov and some thirty
university extension services): none needed an approval. A checker that had
not seen the lessons read the old tile against pages it opened (49 claims,
33 table figures); a reader opened pages for the new lessons; a second
checker read the drafts sentence by sentence; the safety figures were then
read again word for word on their pages (7 CFR 205.203(c) whole; USDA AMS;
the Forest Service's pruning guide; Maine, Iowa State and New Hampshire on
manure; EPA on compost; Maine and Minnesota on seed); a third checker read
the final text. What no opened page gave was taken out. The sources are
named in the header of FARM_LESSONS and FARMING.

**What changed (the paragraph for the changelog).**
- FARMING: three groups (Soil; Growing; Seed), each topic shown only when
  its lesson is loaded. The crop table has fourteen rows: summer squash,
  winter squash and pumpkin apart, leaf and head lettuce apart; days "from
  sowing" or "from planting out"; for tomato and pepper seed the rule
  (twice the seed's width) where no chart gives a depth; spacing is each
  way in a bed (NC State's intensive table), with the sprawling tomato and
  pumpkins in rows said under it. `Lantern.farmPlants` and `=PLANTS` divide
  in centimetres with a hair that grows with the count, read a figure whole
  or not at all ("3,5" was 3, "10cm" was 10), refuse a negative side and a
  fourth figure, and give no count without an end.
- FARM_LESSONS: the six lessons rewritten and six added (Manure on
  food crops; Knowing your soil; Sowing seed, and hardening seedlings;
  Irrigation ("Watering" on the tile); Pruning trees; Keeping and testing
  seed), every procedure a list under an
  `<h3>` heading, so that a list reaches the AI with its heading (a
  paragraph ending in a colon was left behind when a list was picked by
  one of its items). The crop table is the lesson `farm_crops`, made from
  the tile's own rows. Each lesson has the words people ask with
  (`Lantern.mathLessons.about`, set in this module): nouns only.
- **What the first drafts did to other tiles, and how it was found.** The
  whole `npm test` failed on the catalog's calibration, and that led to
  comparing what Chat hands the AI, before and after, for the 1,039
  questions of the catalog's labelled set and the bench: 53 had changed.
  "3 feet 6 inches in cm" was given Knowing your soil (the lessons said
  "(3 feet)", "(2 inches)"); cooking chicken and drops of bleach were given
  the manure lesson (its title had "safe food", its text "bleach"); a
  family's water was given Crop rotation ("family"); a thermostat and
  drying mangoes the seed lesson (a list that said "years" ten times, a
  title that began "Drying"); and the goat's-milk question of set B lost
  Milk and eggs. Then Adam's set B replay (`tests/bench_1257.js`) failed:
  "My brother was bitten by a dog" was given no lesson. Chat is sure of
  Bites and stings by the rare word, and two farming lessons had said whose
  manure never to use. So: lengths are metric only (temperatures keep both
  scales); the manure lesson is "Manure on food crops: which, when, how
  long to wait" and says "pets (cats and other meat-eaters)"; the seed
  lesson is "Keeping and testing seed"; rotation speaks of related crops;
  the watering lesson's title is "Irrigation: how much, how often" ("Watering"
  put Farming in the answer to "lessons on fitting a water pipe", "drink"
  took the goat's milk again, "plants" took companion planting's question);
  the sowing lesson's title has no "planting out", "how deep" (a well, the
  ocean, deep breathing) or "off" ("15% off 80"); the rule of 100 for a
  store room and the tin for rain are gone; and the phrases added to find
  the first reviewer's questions ("the same place as last year", "over
  winter", "dish soap") were taken out again, each having pulled some other
  tile's question. Sixteen of those questions, the dog bite and the goat's
  milk are a guard in `tests/farming.js`, and the header of FARM_LESSONS
  says what to run before a title or a word is changed. Of the 1,039
  questions 32 are still given something else than before; they are listed
  under "Not tested" where they matter.
- The figures a person acts on: 120 days between raw manure and harvest
  for what touches soil, 90 for what does not, 120 where soil is splashed;
  compost counts only at 131 to 170 F for 3 days (closed or aired) or 15
  days turned five times (7 CFR 205.203(c); USDA AMS); never dog, cat or
  pig manure or human waste; hands 20 seconds; 2 to 3 parts browns by
  volume, 3 to 5 months; jar test 1 minute, 2 hours, 1 to 3 days; ribbon 1
  and 2 inches; pH 6 to 7 and no amount of lime; an inch of water a week
  (25 litres a square metre, derived); families by Wisconsin's table, 3 to
  4 years; marigolds only as a thick stand two months before the crop;
  prune no more than a quarter, outside the collar, three cuts, 70 per cent
  alcohol or bleach 1 to 9; seed dried under 96 F, kept at 32 to 41 F;
  storage life from two tables, both given where they differ.
- GUIDE_FARM rewritten to match.

**Tested.**
- `npm test`, the whole of it, three times (it takes about 80 minutes in a
  cloud session now, not 6, and wants `pip install psd-tools` for the
  Photo reviews). The last run: **189 of 191 pass; "2 CHECK(S) FAILED"**,
  and both are replays of the PDF reviews (`tests/review2_pdf_1240.py`,
  `tests/review3_pdf_1240.py`) that run out of their 90 and 120 seconds
  in this session's browser (2 cores). The second was run on untouched
  1.24.44 in the same session and fails the same way there; nothing in
  this item touches PDF. **So the gate did not end ALL CHECKS PASS here.
  It is put under Ready all the same, this said first, because the work is
  finished and the integrator runs the whole test on its own machine: if
  those two fail there too they are not this lane's, and if anything else
  fails, leave this lane out.** `tests/farming.js` is new (49 checks) and its line in `tests/run_all.js` is after
  `tests/code_checks_1236.js`.
- `python3 tests/browser/farming_e2e.py` (new, Chromium, 17 checks): every
  topic opened and closed, the count typed into, the guide, a phone's width.
- Two reviewers who did not write it, the second after the first's mends.
  Their files stay: `tests/fixtures/farming_review_plants.json` (625 cases),
  `farming_review2_plants.json` (741), `farming_review_questions.json` (64
  and 40), `farming_review2_questions.json` (50 and 32), all replayed. The
  first found 655.4033 m at 0.01 cm one short, "3,5" read as 3, and list
  headings lost in passages; the second swept 27.9 million typeable pairs
  and found none wrong.

**Not tested, and kept failing with reasons (in the test).**
- No model has run it: no bench question was added, and a lane's push
  starts no bench run.
- The count is one high for six figures nobody types (ten or more decimals
  of a metre; more than a thousand million plants in a row).
- Of the first reviewer's 64 questions 54 are given the lesson that
  answers first, 5 second and 5 not at all; of the second's 50, 33 first, 4
  second and 13 not at all ("pig muck", "what should I grow over winter",
  "started in a pot or straight in the ground", "ready to pick"). Each is
  kept as it is in `tests/fixtures/farming_kept.json`. Finding more of
  them by adding words cost other tiles their answers (above); the rule
  that decides is SUITE_PASSAGES, not this tile, and was not changed.
- Eight questions no farming lesson answers are given one for a shared
  word (seeding a random number generator, pruning a linked list or git
  branches, clay under a foundation, a tree stump, garlic): the search's
  too. And of the labelled set, "how much will maize sell for next month"
  and "how do plants eat if they have no mouth" are now given farming
  lessons that do not answer them. An item for whoever next works on the
  search: a long lesson is sure of too much.
- The bench's plant-count questions are now given the crop table (which
  has the `=PLANTS` line in its first paragraph) where they were given the
  tile's guide. Whether a small model answers them as well is not known
  until the integrator's version runs.
- A long lesson asked for by its title comes in part (each list whole):
  the wires warning of Pruning, the crossing distances of seed-keeping, can
  be left out by the passage's length limit.
- How the lessons read to a grower, and the look of the `<h3>` headings in
  a lesson (the first lessons to have them), are Adam's to judge.
- Missouri's chart was read by the fetch tool with three cells that sit
  oddly beside the other three charts (0.5 inch for maize and squash seed,
  80 to 90 days for summer squash); they were not used.

**Outside my modules.**
- `tests/health.js`, one check ("no lesson of any tile is handed to the AI
  with part of a list"): it counted every list item of a lesson as one
  list, and so called a lesson cut when one whole list of its two was
  given. It now asks of each list that it be whole or absent.
- `tests/fixtures/review1_1257.json`: two cases recorded as "differs" now
  come out as the reviewer said ("How do I start a compost heap?" is given
  the compost lesson; "a lesson on power plants" no longer lists Farming),
  and the replay asks for the record: their `now` is "as said".
  `tests/review2_library_1238.py`: A54 taken out of KEEP, as that test asks
  when a kept case comes to agree.
- LIBRARY_CATALOG's `SURETY` table (between CALIBRATION - START and - END)
  was written again by `node tools/calibrate_catalog.js --write`, as its
  test asks when the lessons change: 338 of 984 labelled questions on a
  shelf not their own, where it was 337 (some gained: aphids, sour soil,
  hard soil; some lost: see above). **Any lane that adds lessons will meet
  this, and two lanes will conflict in that table: the integrator should
  run the tool again after merging.**
- Nothing else outside FARMING, FARM_LESSONS, FARM_CELLS and GUIDE_FARM.
- The words for `farm_companion` are now set in FARM_LESSONS (they add
  "nematodes" and one phrase); the older line in LESSON_WORDS is left and
  is overridden.

**Decisions made with nobody to ask.** The waiting times went in (read
word for word on the rule's own page; question 1 below). Clarity was given
up to keep other tiles' answers (questions 4 and 5). Ready, not Unfinished,
with a gate that failed on two tests that fail without this work.

**The tile's row for `agent/QUEUE.md`.**
| Farming | Growing food, seed saving | yes, 2026-12-01 (content lane), against some forty opened pages | 13 lessons (6 new, 6 rewritten, the crop table as a lesson), the crop table of 14 rows read against four planting charts, the count mended (0.3 m at 10 cm), a help guide rewritten, two reviews replayed. Left: nothing on slugs, birds and rodents, storing a harvest, thinning, fruit bushes, grafting, grain crops, irrigation, tools; no amount of lime; no home-made spray; human waste only as "never"; not read by a grower |

**For Adam.**
1. The manure lesson prints waiting times (120 and 90 days) and compost
   temperatures. They are the US organic rule, read word for word on
   ecfr.gov, and extension services give them to home gardeners; nothing
   was invented. If you would rather they waited for your approval as a
   dose does, say so and the integrator can hold the lesson.
2. A person with only the stick may have only household soap. The pages
   opened (Colorado State, UConn) say not to use it as a spray, so the
   lesson says that and gives no recipe. Leave it so?
3. Human waste as fertiliser is "never" here. A safe way exists in the
   literature (long composting), but no page opened gave it; it belongs
   with the latrine item (3m) and needs WHO's or the CDC's pages.
4. **The search is the thing to mend next, and it is not a lane's.** A
   lesson cannot say "dog" without taking the dog-bite lesson from Chat,
   nor "(3 feet)" without answering unit questions. I wrote round it
   (pets; metric only; plain titles made odd: "Irrigation"). A rule that
   weighs a lesson's length, or reads a title's words less greedily, would
   let lessons be written plainly. Which lane, or a session with you?
5. Lengths are metric only in these lessons for that reason (a quart, an
   inch and feet are gone; Fahrenheit stays beside Celsius). Say if people
   with only inch rules need them back once the search allows it.
6. The pruning lesson gives bleach at 1 part to 9 of water for cleaning a
   blade (the Forest Service's figure) with no line on handling bleach,
   as the source has none. Add Health's usual caution?

