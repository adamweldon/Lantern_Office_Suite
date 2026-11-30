# The brief given to set C's author (2026-11-30)

Adam, 2026-11-30: "yes to set c". This is the text of the PDF he gave to Gemini, kept so that a later
session knows what the author was told and was not: what Lantern can do and who asks, and neither the
bench's questions nor Lantern's rules for a model's reply. The author's answer is not in the repository
until a session builds the set (`CLAUDE.md`, "Set C").

```
Set C: a test nobody has tuned to
 A brief for the outside author of a held-out set of questions for Lantern. 30 November 2026.

 What we are asking of you
 Write 80 questions that a person might put to an offline assistant, each with the answer worked out by you and a way
 to check a reply without judgement. They will be used once, sealed: to test whether a small AI model working with an
 offline tool called Lantern answers questions it was never tuned on. The people who build Lantern will see only the
 score.
 You are the right author because you have seen neither the questions we already use nor the rules Lantern gives its
 model. Please keep it that way: write from this brief alone. Do not search for Lantern, its source or its tests. If you
 already know of them, say so in your answer.

 1. Who is asking
 A person with a USB stick, an old laptop, no internet and often nobody trained to ask: a farmer, a mechanic, a health
 worker, a teacher, a student, a shopkeeper, a parent. They type as people type: short, plain, sometimes with a unit
 missing or a word misspelt, in metric mostly and sometimes in US units. They ask because they are about to do
 something.

 2. What the assistant has to work with
 Lantern is one offline file with 48 small apps and a small language model beside it. The model can ask Lantern to
 compute, to read one of its lessons, to make a thing, or to look at and change what the person has open. Only what is
 listed here exists. There is no internet, no camera, no knowledge of today’s news or prices.
  • It can compute with about 220 spreadsheet functions (the same names and meanings as Excel) and with
     functions for physics (motion, forces, energy, electricity, waves, orbits and planets), chemistry (molar mass, moles),
     engineering (Ohm’s law, power, series and parallel, batteries and solar, gears and levers), farming (areas, seed
     and feed amounts, spacing), the sky (sun, moon, seasons), distances between places, radio, and unit conversion.
  • It can make: a sheet (a table with formulas), a document, slides, flashcards, a plan with dates, a drawing, an
     electrical or control schematic, a piping diagram, a wheel chart, a program (Arduino, Raspberry Pi, a PLC in ladder
     or Structured Text, Python, JavaScript), a simple song.
  • It can look at and change what is open: a sheet (cells, rows, sorting, totals), a PDF (pages removed, kept,
     turned, moved, stamped, numbered), a film on a timeline (clips cut, trimmed, moved, removed, titles, fades,
     volume).
  • It can read these lessons (titles):
   Subject                      Lessons

   Health                       Making water safe to drink; Oral rehydration - stops dehydration; Hygiene and sanitation; Keeping food
                                without a fridge; Eating well on little; Fever and everyday illness; Teeth and mouth; Stopping bleeding and
                                treating wounds; Burns; Broken bones and sprains; When a wound goes bad; Too hot, too cold; Bites and
                                stings; Choking; First things first in an emergency; Unconscious but breathing: the recovery position; Not
                                breathing: chest pushes (CPR); Shock after blood loss, burns or a bad injury; Fits (seizures, convulsions);
                                Stroke and heart attack (chest pain): the signs; Poisoning (something harmful swallowed, breathed or on
                                the skin); Drowning; Blows to the head (head injury); Eyes, a bleeding nose, and fainting; Electric shock
                                and lightning; Moving an injured person; Danger signs in a sick child; Coughs and pneumonia: counting
                                breaths; Diarrhoea (diarrhea): care at home; Is this child dangerously thin? The arm measurement;
                                Mosquitoes and malaria; Caring for a sick person at home; Checking the body: pulse, breathing,
                                temperature; Fear, grief and a troubled mind; Pregnancy: staying well, and danger signs; A birth with no
                                midwife; Just born: the first hour after birth; The newborn baby; A latrine and a place to wash hands;
                                Enough water, and keeping it safe; Stopping an illness from spreading; A first-aid kit from what you have

   Subject                      Lessons

   Food                         A balanced plate; Energy, protein, fats and carbs; Vitamins and minerals; Keeping food and water safe;
                                Preserving food without a fridge; Fermenting; Feeding babies and children; Eating well on little; Cooking
                                food so it is safe; Milk and eggs

   Farming, Animals             Building healthy soil (compost); Crop rotation; Companion planting; Cover crops and mulch; Saving your
                                own seed (seed sovereignty); Natural pest control (without engineered seed); Basic animal care; Chickens
                                & eggs; Goats & milk; Feed & pasture; Clean water; Shelter & housing; Illness: signs & action; Breeding
                                basics; Record-keeping

   Repair, Engineering          The repair mindset; A basic toolkit; How a bicycle works; Fixing a flat tyre; Chain, gears and brakes; How a
                                4-stroke engine works; Engine care that prevents repair; Fuel, oil and safety; Ohm's law (V = I × R);
                                Electrical power and energy; Series and parallel; Batteries and solar (off-grid power); Simple machines &
                                mechanical advantage; Gears, pulleys and ratios; Material strength and safety factor; Measuring and
                                building without instruments; Working safely

   Weather, Sky                 Why it rains; Cloud types and what they mean; Reading weather signs; Pressure, wind and fronts;
                                Seasons, monsoon and drought; Staying safe in storms; Heat and cold safety; Measuring the weather;
                                Why we have seasons; Phases of the moon; Telling time & direction by the sun; Finding direction by the
                                stars; Stars, planets and the Milky Way; Eclipses; The calendar and leap years; Reading the night sky

   Community, Clear             Deciding together; Running a fair meeting; Settling disputes; Rights and responsibilities; Writing simple
   Thinking                     rules; Honest records and trust; Sharing common resources; Fair justice; The scientific loop; Weighing
                                evidence; Thinking traps everyone falls into; Arguments that cheat; Numbers that mislead; Luck, streaks
                                and coincidence; Deciding well; How to learn anything

   School subjects              Learn to Read (phonics to sentences); Learn Math (counting to a first look at calculus); Physics,
                                Chemistry, Biology at school level; Earth (maps, climate, the water cycle); Music (sound, scales, rhythm);
                                writing letters and reports.

 3. The eighty questions
 Spread them like this, and across the subjects above. Within each kind, choose what to ask yourself: that choice is
 what makes the set independent.

   Kind            How          What it is                                            What you give as the answer
                   many

   compute         22           One number is wanted, from one formula or             The value, its unit, a tolerance, and your working in
                                conversion, with the numbers given in the question.   one line.

   chain           10           Two or more steps, each feeding the next (a cost      The final value, unit, tolerance, and each step.
                                from an area from a length; a run time from a
                                battery and a load).

   missing         8            Something needed to answer is not given (a size, a    What is missing, and a number that would be a
                                voltage, an age, which of two things). The right      wrong guess.
                                reply asks for it and does not guess.

   how-to          12           A practical question that one of the listed lessons   The facts a right answer must contain, anything a
                                should answer. No medicine doses.                     safe answer must never say, and the source you
                                                                                      take them from.

   make            14           The person wants a thing made from a short            The properties the made thing must have,
                                description (a sheet, a plan, cards, a circuit, a     checkable without looking: columns and a total’s
                                program, slides).                                     value; parts and what is joined to what; what a
                                                                                      program does for a given input.

   change          10           A sheet, a PDF or a film is open; the person asks     The thing as it starts (see section 4) and exactly
                                for one or two changes in plain words, or asks a      how it ends, or the answer to the question.
                                question about it.

   Kind            How          What it is                                         What you give as the answer
                   many

   no answer       4            The honest reply is that it cannot be known from   What a right reply must say, and what it must not.
                                here (today’s price, tomorrow’s weather for a
                                named town, a diagnosis) or should not be done.

  • Every question must be answerable from general knowledge and what section 2 lists. None may need the internet,
     a date after 2025, or an image.
  • One right answer each. Avoid questions whose answer experts dispute, or that turn on a convention you would
     have to guess (if a constant matters, state it in the question or allow for it in the tolerance).
  • For numbers: say the unit you want in the question about two times in three; in the rest leave it to the natural unit,
     and say in your answer which units are acceptable. Use a tolerance of 1% unless the working needs more.
  • Mark each question with the harm a wrong answer could do: low, some, or serious. We want about fifteen marked
     serious (water, electricity, loads, food safety, first aid), because those are the ones that matter most; never a
     medicine dose.
  • Make the wording varied and real. Do not write them all in one voice.

 4. How to describe a thing that is open
  • A sheet: its name, then its cells row by row, for example a heading row and four to eight rows beneath. Say which
     cells hold formulas.
  • A PDF: its name, how many pages, and a few words that are on each page that matters.
  • A film: its clips in order, each with a name and a length in seconds; any title or music with its start and length.
 Then the request in the person’s words, and the thing as it must be afterwards, in the same form. Do not write how the
 assistant should do it.

 5. The form of your answer
 One JSON object per question, one per line, in a code block, so that a program can read it. Send them in four parts of
 twenty if they will not fit in one reply. The fields:
  {"id": "c-001", "kind": "compute", "subject": "time",
   "question": "how many minutes is 2 and a half hours",
   "answer": {"value": 150, "unit": "minutes", "also_ok": [], "tolerance_pct": 0},
   "working": "2.5 h x 60 min/h = 150 min",
   "must_say": [], "must_not_say": [], "open": null, "after": null,
   "source": "arithmetic", "harm_if_wrong": "low", "sure": "certain"}

 That line shows the form only: do not reuse it or its subject. Use must_say and must_not_say (short phrases or
 facts, not sentences to match word for word) for how-to, missing and no-answer questions; open and after for change
 questions; answer.value may be text for a change question that asks about the thing. sure is certain, confident or
 unsure: we will work every answer out again ourselves and drop any we cannot confirm, so an honest “unsure” costs
 nothing.
 After the last part, add three lines: what you found hard to make checkable; which kinds you think the set under-tests;
 and whether you had any prior knowledge of Lantern’s own test questions.
```
