# Working on Lantern

Read this first. Then read `agent/QUEUE.md` (what to do next) and the newest
file in `agent/reports/` (what the last session did and left open).

## The aim

Adam Weldon directs this project. His words (2026-11-05):

> Each module of lantern should be added to with the maximum extent you can
> apply for the purpose of maximizing the rebooting of civilization from a usb
> stick and making all of the answers the AI can give as good as possible from
> this combination to negate the need for servers and wasting of energy since
> the system can run offline locally on lower power without the internet.

So every change should make one of these true:

- a person with only the USB stick can learn, build, repair, grow or heal
  something they could not before; or
- a small offline model, using Lantern, gives a right answer where it gave a
  wrong one (or says plainly that it does not know).

**The combined system, and then a model trained to it** (Adam, 2026-11-24):
"going forward needs to be with the goal of freezing the model for what works
best for the modeled AI (lantern) and the llm AI reasoning so the emergent AI
is better than either alone with more efficiency ... then download the lora
fine tuning method for each of the models to fine tune to the lantern model".
So:

- every change is measured as the pair, Lantern and model together, against
  the model alone, on score and on minutes and tokens per right answer (the
  bench's "alone" rows and its prompt settings);
- the reply lines and blocks that work best across the models are frozen as a
  protocol version Lantern keeps reading from then on, before any model is
  trained to them (a model trained now would keep writing whatever changes
  next);
- then a LoRA adapter is trained for each small model to that protocol: on
  good transcripts only (passing rows, reviewers' right replies, the labelled
  questions, right answers that use no tool), tested on questions it never
  saw, and rewarded, if ever, only for a verified right answer, never for
  calling a tool (Hinton: a model rewarded for the goal learns to game the
  check);
- Lantern keeps working for a model nobody trained: the tuned one is the
  default on the stick, never a requirement.

## Who does what

- **Adam directs; Claude writes the code.** Commits are authored by Claude and
  committed as Adam:
  - author `Claude <noreply@anthropic.com>`
  - committer `Adam Weldon <124394482+adamweldon@users.noreply.github.com>`
  - trailers: `Directed-by: Adam Weldon <...same address...>`, then the
    `Co-Authored-By` and `Claude-Session` lines the session gives you.
- **Only Adam decides:**
  - merging to `main` (a push to `main` publishes `Lantern.zip` to everyone);
  - anything judged by ear or eye (how a song sounds, how a page looks to a
    teacher or a tradesman);
  - which of two good directions to take.
- Do not wait on him. Put the question in the report and in
  `agent/QUESTIONS.md`, and take the next item in the queue.

## Branches and versions

- The line of work is the highest-numbered `lantern-x.y.z` branch on GitHub
  (`git ls-remote --heads origin 'lantern-*'`). Start from it.
- One branch per version: `lantern-<next>`. Push the branch. Never push `main`.
- A version bump touches: the header line and `version:` in
  `src/lantern.inner.html`, `package.json`, `package-lock.json` (twice), and a
  new entry at the top of `CHANGELOG.md`. Then rebuild (below).
- Write the changelog entry the way the others are written: what was seen,
  what it was traced to, what changed, what was tested, what was not.

## Build and gates

```sh
npm ci                                   # once per clone
# edit modules in src/lantern.inner.html
python3 tools/build_site.py              # site/index.html and site/lantern-sw.js
node tools/bundle.js encode Lantern_Office_Suite.html src/lantern.inner.html Lantern_Office_Suite.html
npm test                                 # every suite; about 6 minutes; must end ALL CHECKS PASS
python3 tests/browser/<name>.py          # real-browser tests (Playwright + Chromium); run the ones your change touches
python3 tools/make_lantern_zip.py <dir>  # Lantern.zip, one Lantern folder inside
```

The rules are in the header of `src/lantern.inner.html` (rules 1 to 11). The
ones that catch people out:

- ES5 only in Lantern's own script: no arrow functions, `let`/`const`,
  template literals. (The built-in engine's module script is the one
  exception: see "The built-in engine".)
- Every module sits between its `MODULE: NAME - START` and `- END` markers and
  must be droppable: feature-detect every hook, never reach into another
  module.
- No quote characters inside a regex literal. Write `\x27` and `\x22`.
- A module named in another's `Depends:` header must not lead back in a circle.
- Prefer a hook (`Lantern.chatAbout`, `Lantern.musicIntent`, ...) over editing
  a big module.
- Non-ASCII characters in code are written as escapes (`\u2019`, `\u00b0`).
  A session's own tools turn an escape typed into a file into the character
  itself (found 2026-11-06, in a shell heredoc and in a whole-file write):
  patch with a script that emits the backslash, and count the characters
  afterwards.

## How Lantern and the AI share the work

These are Adam's design rules, in the order they usually apply.

1. **The least-action path is the right one.** Whatever the model is most
   likely to write should come out correct. If a model keeps making the same
   mistake, change what Lantern gives it or how Lantern reads it.
2. **Correct by construction, and said.** Lantern does the part that can be
   computed (pipes a circuit, counts bars, chooses chords, stands a mountain
   on the horizon) and says what it added or changed. A model writes
   numbers; it does not see what they draw.
3. **What cannot be right goes back once, with the line to write.** Name the
   place, say why, and write out the corrected line. A list of choices, or the
   whole guide again, does not get fixed. Nor does an example: "add a note
   like ... {=100*200/(100+200)} ohm" came back word for word under a circuit
   of 4, 6 and 12 ohm (1.24.5). The line is for THIS question, with its own
   numbers, or Lantern adds the thing itself and says so.
4. **Lantern supplies what it knows.** A tested example in the language asked
   for, the lines of a tune it knows, a fact from its tables: give it to the
   model with the question.
5. **Keep the prompt short.** A small model loses instructions far back in its
   context. Offer only the tools the question is about.
6. **Never write a bench answer into Lantern.** A change must help every
   question of its kind. If the only way to pass a question is to know its
   answer, leave it failing.
7. **A rule that changes what a model wrote must be surer than the model.**
   "Could this be a mountain?" is not enough to move it: the rule has to ask
   what else it can be (a roof, a sail, a kite, an umbrella) and act only
   when the answer is nothing. The same for a line handed to a model to
   copy: a recipe is filled only when the question asks for what the recipe
   gives, in a unit it can be said in. A picture Lantern leaves wrong is as
   the model drew it; a right picture it spoils, or a wrong sum it hands
   over as the recipe, is Lantern's doing.

8. **Givens for every well-known assembly, and custom changes that pass the
   code** (Adam, 2026-11-24): "Lantern should contain givens for any
   typical, well known process assemblies (electrical, hydraulic,
   pneumatic, mechanical etc.) in a way that makes the AI's answer being
   correct the path of least resistance. This does not mean that we get a
   typical drawing no matter what just that Lantern presents the context to
   the AI that takes the user query and fits the most correct answer most
   of the time. There should be a way for the AI to make modifications that
   do apply in a way where the AI and user can work to make custom changes
   as long as they are code approved. Our float switch being correct is an
   example." So: a given is a tested block for a typical assembly, shown to
   the AI when the question fits it ("start from this; change only what the
   question asks"), never forced on a question it does not fit; what the
   AI writes is held to code checks (a rule broken goes back once, with
   the rule and the line); and a custom version that passes them can be
   kept as the user's own given (`Lantern.givens`).
   On which code (Adam, 2026-11-24): "Since both are often accepted there
   should be a reference to both that the user can see presented and
   choose which code section to follow as applicable." So a check carries
   a US reference (NEC, NFPA 79) and an IEC one (IEC 60204-1), a section
   number only where it was read on a page; Lantern follows the one the
   question names, else the user's choice, else US, tells the AI only
   that one, and shows the user both (`Lantern.codeChecks`). A given is
   shown only where Lantern is sure it fits: where unsure, none (the four
   reviews of 1.24.36 found every guess at a light, a station, an order
   or a time copied wrong somewhere).

## Doors: the AI's way into what a person has open

Adam, 2026-11-29: "I do not really see the seperation between the ai using it
or the people besides the ability of each and the ways they may access it",
and "we need to add what is necessary for the ai human and lantern to work
together to be successful for and with each other". So a tile has one
capability and two ways in: a person's hands and the AI's lines. A *door*
(1.24.44; `Lantern.aiDoors.add`, `agent/DOORS.md`) is a tile's Look and
Change: `LOOK: <what>`, and a `MAKE <THING> EDIT:` block of one short line a
change. Video, Sheets and PDF have one; the queue has the order of the next.
What a door keeps, each learned from a review:

- Lantern says what is open and the model picks from it. **Every name and
  number in a block means the thing as Lantern showed it,** whatever the
  lines before did; a line is read whole or not at all.
- The lines are tried on a copy and each is said in a true sentence that
  names its clip, cell or page. **Nothing changes until the person taps
  Apply,** and then through the tile's own Undo.
- **A plan is for the thing as it was when it was made:** changed since, or
  another thing open, the tap changes nothing and says why. Compare the
  thing, never the sentences about it.
- What the tile refuses by hand the door refuses (a locked track); what a
  file's maker asked is said. Read the tile's own rules before writing its
  commands.
- With nothing open Lantern answers by rule. A reply that says "Done" and
  holds no block is asked for the block once, then said to have changed
  nothing.
- **What is to be typed is typed as written** (a cell's words, a title, a
  stamp): only what stands around a line is taken off. A reader that tidies
  a line tidies its values with it: "set A6 To pay" typed "pay", and a
  stamp's own dash became a hyphen (reviews 2 and 3).
- **One answer for every door to the same case.** A line written twice, a
  line naming what an earlier line took out, a block with no END: decide it
  once in the plan builder, not in each command (review 3 found three
  doors doing three things with a repeated line). A line that directly
  repeats the one before is done once, and said; one that takes out what
  is already out has nothing left to do, and says so; a block without END
  is read unless the reply ran out of room.
- What goes back with a refusal is the reason and the line to write, never
  the door's whole list again (design rule 3).
- **A list in a line (pages, rows, cells) is where wrong readings hide.**
  Review 4 found 181 of them accepted, most in lists: "the second to last
  page" was pages 2 to the last, "page one" no page, "all pages 5-9" every
  page, "M4 and M6 bolts" two cells. A word the list's reader passes over
  is a word it has not read: pass over none that could say which. A count
  is not a member ("all 12 pages" was page 12), and nor is the model's
  aside in brackets ("delete pages 3-4 (2 pages)" took out page 2 too:
  review 5). Five reviews each found new wordings read otherwise; the rows
  the small models write are the evidence that ends that, not a sixth
  guess at them.
- "Last" and "first" are numbers too: the last as it was shown. And a
  sentence said of one line must still be true when the block's last line
  is done (a title "over what plays there now", two lines before the
  picture under it was taken out).
- Its bench questions open a stand-in from a plain description
  (`open: {door, spec}`) and are graded on the **whole** result: what was
  asked and nothing beside it; a question about the thing on what the
  answer says of the thing asked about. Every one of the first 34 graders
  passed a wrong reply before review 2.

## What goes into the lessons and tables

People will act on what Lantern says with nobody to ask. So:

- **Right before more.** Add what you can check against a source you can name:
  a public-domain or openly licensed text, a standard, a figure that can be
  derived. Say where it came from in the lesson or the changelog. If you are
  not sure, leave it out and list the gap in the report.
- **Health, medicine, food safety, water, electricity, pressure, engines:**
  give the cautious version, say when to get a trained person, and never
  invent a dose, a time or a temperature. A new dose or drug instruction is
  Adam's to approve: put it in `agent/QUESTIONS.md`, not in the tile.
- **A first-aid instruction is given with where it comes from, cited and
  dated** (Adam, 2026-12-02, of giving water or milk to a person who has
  swallowed petrol: "only with the reference of where this direction comes
  from cited and dated"). Where the instruction is given: whose direction it
  is, the page's name, and the date the page carries (its last review) or,
  where it carries none, the date it was read. A person then knows whose
  advice it is and how old. It is still read word for word on its page by
  a checker first; a medicine dose still waits for Adam.
- **A rule that is one place's rule says the place** (Adam, 2026-12-01, of
  Farming's waiting times for manure, which are the United States' rule for
  organic farms: "should state the area if the rule is for that area such
  as in the United States ... with the reference at the end for the
  source"). Where the figure is given: "In the United States, ...". The
  source's name and section at the end of the passage. A person elsewhere
  then knows it is a measure to be cautious by, not their own law. Such a
  figure, read on its page and so named, goes in without waiting for Adam;
  a medicine dose still waits.
- **Licences.** Lantern is CC0, or 0BSD as the user prefers (`LICENSE`; Adam,
  2026-11-16). Take text only from the public domain or CC0;
  facts and figures from anywhere, in your own words. Code under the 0BSD
  licence may be ported too (Adam, 2026-12-15: "code under the 0BSD licence
  may be ported"): say in the module's header and the changelog what was
  ported and from where. No other licence's code. No song lyrics, and no
  melody first published after 1928.
- **Excel's names mean what they mean in Excel** (Adam, 2026-11-20: "Excel
  functions should all match excel for compatibility"). A function Excel
  has (GAMMA, POWER, CONVERT and its unit names) works in Lantern as it
  does in Excel, in a sheet and in Chat alike; a function of Lantern's own
  takes a name Excel does not use (LORE for the Lorentz factor, POWERW for
  watts). Check a new function's name against Excel's list before adding
  it.
- **A file's maker's limits** (a PDF's "do not print", "do not copy", "do
  not change"): Lantern says what the maker asked and does what the person
  asks, in a new copy (Adam, 2026-11-26: "say so and do what the person
  wants").
- **Numbers the AI can use.** A table or formula a person needs is better as a
  formula function or a lesson the AI can reach (LESSON:, LOOKUP:) than as
  prose only.
- **A checker that could open nothing has checked nothing.** Lessons are
  checked by a separate agent that has not seen the drafting, against pages
  it opens. If it could not open a page, what it says is memory: the lesson
  waits (on a `wip-` branch), it does not go in. Then read each figure again
  yourself on its page before it goes in. Found 2026-11-06: a session with
  nobody at the app could open `cdc.gov` and `nchfp.uga.edu` and no other
  site (WHO, FAO, FDA, USDA each needed Adam's approval), and web searches
  are counted for the whole turn, checkers included (200), so spend them on
  the checking.
- **So the AI finds it.** Write a procedure as a list (Chat's passage then
  keeps every step). Give a lesson the words people will ask with in
  `LESSON_WORDS` when its title does not carry them. Try the questions a
  person would ask (`tests/lesson_search.js` has the pattern).

## Evidence

- A bench run's failed rows go in `tests/fixtures/bench_run_<version>_<model>.json`
  as the model wrote them, and tests replay them.
- **The same request does not always get the same reply.** The model server
  reuses its prompt cache, and llama.cpp says results then need not repeat. One
  row moving between runs is not a finding. The same row twice is.
- Say what was run and what was not. A fix checked only against a stand-in
  model is "tested with a stand-in", not "works on the 35B".
- **A new rule is tried by someone who did not write it.** Before a rule
  that mends, reads or fills goes in, a separate agent that has not seen it
  written makes inputs of its own (right ones above all) and tries to break
  it. What it wrote goes in `tests/fixtures/` and stays. Found 2026-11-06
  (1.24.7): the first draft's own tests all passed; a reviewer's 91 right
  pictures had 46 changed or questioned, and of its 160 filled sums 86 were
  wrong ("how many teaspoons of bleach" was given the recipe for drops).
  The tests had been written by the same hand as the rules, from the same
  cases. Mend what it finds, then have it tried again by another.

## Set C: the test nobody tunes to

Adam, 2026-11-30: "yes to set c". Set B is kept out of training, but Lantern
itself has been mended against its rows (the tests replay Adam's set B runs),
so it no longer tests the pair cleanly. Set C does, as long as these hold:

- **Written outside.** Eighty questions with worked answers, by an author who
  has seen neither the bench nor the rules for a model's reply (Gemini, from
  the second brief kept in `agent/briefs/2026-11-30-set-c-brief-2.md`, in a
  conversation that has been shown nothing else of Lantern). Its answer
  comes into the repository through a chat opened for that alone, never
  through a session that is working on Lantern.
- **Every answer worked out again** by an agent that does nothing else in
  that session: a number apart from Lantern, a fact against a source it
  opens. What cannot be confirmed is dropped, and counted.
- **Its graders tried before it is sealed,** by another agent with right and
  wrong replies of its own (every one of the first 34 door graders passed a
  wrong reply).
- **A set of its own** (`Lantern.aiBench.questions("c")`), in a data module of
  its own. A run's log prints its score and its count by kind: no row, no
  reply.
- **No session reads a set C reply, or changes Lantern, a prompt or a grader
  because of a set C question.** A grader found wrong after sealing is
  mended by a session that does no other work, and said in the report.
- **Never trained on.** Run at milestones only: before the protocol is
  frozen, and on each tuned model.

The seal is a rule, not a lock: the questions sit in a public file. It holds
because nobody is shown what a model got wrong.

**The pilot is not set C.** The first answer (2026-11-30, 80 questions,
`agent/briefs/2026-11-30-set-c-pilot.jsonl`) was attached to the chat that
works on Lantern, and its author had seen the brief of the process. It is
open: read it, build the graders for the new kinds on it (a question with
something missing, one with no answer from here, a how-to held to claims, a
change held to the thing as it ends), and try them. What it showed of an
author's answers: one of ten changes had an end that did not follow from its
request, and its lists of words a reply must not hold would fail right
replies ("do not use ice"). A claim is graded, never a word.

## The bench on Adam's laptop

**The 35B is the reference for now** (Adam, 2026-12-02): what the pair can
do is read from its full run; the small models, which run on every push, are
read against it (a question the 4B fails that the 35B passes is the work).

The 35B (Qwen3.5-35B-A3B) runs on Adam's laptop from the `D:` USB stick. A
chat linked to that laptop through the Claude desktop app can run the bench
with nobody clicking. This was first done on 2026-11-05.

1. The folder `D:\Lantern` must be connected to the chat (ask once).
2. Open `http://127.0.0.1:8080/health` in the app's browser pane.
   `{"status":"ok"}` means the model is loaded. Claude cannot start or restart
   the model: Adam double-clicks Start Lantern. If nothing answers, say so.
3. To put a build on the stick, copy `site/index.html` and
   `site/lantern-sw.js` into `D:\Lantern\site`. The model stays loaded: the
   server reads that folder at each request.
4. Open `http://127.0.0.1:8080/?v=<version>-<first 8 of the file's sha256>`.
   The server sends no cache rule, so a plain reload can show the old page.
   Check `Lantern.version` in the page before running anything.
5. Evaluate `tools/bench_pane.js` in the page, then:
   - `lanternBench.start()` for the full run, `{ quick: true }` for the quick
     one, `{ ids: [...] }` or `{ match: "^make-music" }` for chosen questions;
   - `lanternBench.status()` to see where it is;
   - `lanternBench.rows("failed")` for the failed rows as the model wrote them.
6. Times on that laptop: the quick run about 12 minutes, the full run 67 to 80
   (118 questions, 112 of them scored, 3.5 to 4.1 tokens a second; 120 and
   114 from 1.24.7). The quick run is a check that the pair is alive, not a
   short full run (1.24.46): in the 35B's 27 kept full runs a quick question
   failed in 7 of the 25 that had a failure, and 17 of 28 kinds have no
   quick question (`python3 tools/quick_vs_full.py --model 35B train/runs
   tests/fixtures`).
   Adam, 2026-12-02: "It should be varied with additional sets that widen
   it if all are run". So the quick run is not made one longer run: it
   stays, and further quick sets of other questions stand beside it, each
   about as short, which together give every kind of question one (the
   measure lane's list).
7. Leave the stick on a build that passed, make the whole folder agree
   (`Lantern_Office_Suite.html`, `CHANGELOG.md`), and tell Adam which version
   it is. His `E:` stick is the copy he keeps untouched.

The encyclopedia questions are left out of runs made this way. The library
itself runs (`http://127.0.0.1:8081` opened in the pane says "Welcome to
Kiwix Server"), but the app's browser pane does not let Lantern's page on
port 8080 make requests to another port (found 2026-11-05). A run in Adam's
own Chrome, through the Claude extension, would include them.

## The bench with the small models, on GitHub

The aim is small models. Every push to a `lantern-x.y.z` branch starts the
"Lantern Bench" workflow (`.github/workflows/lantern-bench.yml`): the kit's
own installer and start script on a GitHub computer (4 cores, 16 GB, no
graphics card), then the whole bench in a headless browser
(`tools/bench_headless.py`), once each for the 0.8B, the 2B and the 4B. It
needs nobody and no laptop. A job is green when the run finished, whatever it
scored. A push that changes only `agent/`, `docs/`, `train/`, `README.md`
or `CLAUDE.md` does not start it, and nor does a new branch whose new commits
change nothing outside them (found 2026-11-08: an empty version commit on
top of the work started no run, and nor did commits already pushed to a
`wip-` branch; a session cannot start one by hand, the dispatch is
refused). Push a version branch with a commit of its own that changes a
watched file, and wait until its run is listed (`gh run list ... --limit 3`)
before pushing the same commit to a `wip-` branch: lantern-1.24.32 and its
wip branch, pushed a second apart on 2026-11-21, started no run at all (not
even the Starter), and a commit of the branch's own pushed after started
it.

```sh
gh run list --repo adamweldon/Lantern_Office_Suite --workflow "Lantern Bench" --limit 6
gh run view <run id> --repo adamweldon/Lantern_Office_Suite --json jobs --jq '.jobs[] | "\(.databaseId) \(.name) \(.status) \(.conclusion)"'
gh api repos/adamweldon/Lantern_Office_Suite/actions/jobs/<job id>/logs > job.log   # works as soon as that job has ended
grep -n 'scored questions' job.log; sed -n '/=== FAILED ROWS/,/=== END FAILED ROWS/p' job.log
```

- The log has the summary table and, between `=== FAILED ROWS` and
  `=== END FAILED ROWS ===`, every failed row as one line of JSON (the
  question, why it failed, the model's reply). From 1.24.38 the rows that
  passed follow the same way (`=== PASSED ROWS`): right replies, which
  `python3 train/log_to_runs.py job.log` turns into training examples. `gh run download` (the
  artifact, with the whole `report.json`) was refused from a cloud session on
  2026-11-05: the artifact store is another site. The log was not.

- **A bench question added after 1.24.43 goes in `Lantern.aiBenchAdded.a` or
  `.b`, not in `Lantern.aiBenchQuestions`** (found 2026-11-29). The bench
  had 300 questions from 1.24.16 to 1.24.43, and twelve review replays hold
  every one of them against an earlier Lantern (its prompt, its tools, its
  ideal): 34 door questions pushed into the two lists failed all twelve.
  `Lantern.aiBench.questions("a")` is a whole set; `tools/bench_pane.js` and
  `train/build_data.js` read it. A set's run is longer by what is added (17
  to each set from 1.24.44): read a run's minutes against the runs before
  with that in mind.
- Read the runs of the branch you start from before choosing what to fix: a
  question the 4B fails that the 35B passes is the work this project is for.
- What the rows of 1.24.4 taught (the 2B 46%, the 0.8B 15%, the 35B 98%): a
  small model copies what is in front of it. It wrote the instructions' own
  example of a NEED for four unrelated questions, the example sum's `/1000`
  where none belonged, and `NEED:` followed by the question because the
  instructions said `NEED: <question>`. So before changing how Lantern reads
  a reply, look at what the instructions showed the model. An example in a
  prompt is the likeliest thing a small model will write.
- What the rows of 1.24.5 taught (the 4B 91%, the 2B 56%, the 0.8B 25%; the
  35B 99%):
  - what Lantern sends BACK is copied as surely as what it shows first: the
    example sum in a request for a note, the tested example that came with
    the question (Blink, for "without delay"), the two pins and the button
    of a guide's example in a relay driver;
  - a recipe card that nearly fits is copied as it stands: both Hohmann
    cards were wrong for two heights, and three models wrote what the cards
    showed. Give the card whose blanks are what the question has;
  - a NEED or a decline often means the model did not see that Lantern has
    the thing (Earth's radius is in the recipe; there is a function for
    Fahrenheit): answer with the recipe's line.
- What the rows of 1.24.6 taught (the 4B 96%, the 2B 51%, the 0.8B 46%; the
  35B 99%):
  - what stands AFTER a line to copy is copied with it: the short prompt
    showed "=VOLTS({amps},{ohms})   -> volts", and the 2B wrote "=VOLTS(0.02,
    470) -> volts" in 24 replies. Say what a line gives above it, never
    after it;
  - read the line as the model wrote it before sending anything back: 18 of
    the 2B's 27 failed sums were right sums with an arrow after them, a
    number typed on the next line, or the numbers in the recipe's braces;
  - keep a guard of right replies and run every new reader and check over
    it: the 35B's 45 sums caught "=2000/ANS" being read as a typed number;
  - a check written from one model's row can misfire on another's (the 4B's
    comment "without using delay()" was read as a call).
- Pictures: the log prints every drawing a model made, passed or not,
  between `=== DRAWINGS` and `=== END DRAWINGS ===` (from 1.24.7).
  `python3 tools/draw_log.py job.log <dir>` draws each one as written and
  as Lantern draws it, side by side (`sheet.png`). Look at them: a row
  that passes says nothing about how its picture looks. How a picture
  looks to a person is Adam's to judge; send him the sheet.
- A run took about 36 minutes for the 2B, 50 for the 0.8B and 100 for the 4B
  on 1.24.4. Since 1.24.5 the 2B and the 0.8B get the short prompt (only
  the functions the question is about), and **the 2B's run took 102
  minutes**: a prompt that differs for every question is read afresh each
  time (the server keeps only what two requests share from their first
  character), about 1,000 tokens at 76 a second on GitHub's computer.
  1.24.6 halves it: 48 minutes for the 2B, 40 for the 0.8B, 69 for the 4B.
  Read the run's minutes as well as its score; the row count and the mode
  are in the log's summary.
- The log prints a made thing's replies whole from 1.24.6 (a program was cut
  at 700 characters before, and could not be replayed).
- The failed rows of a run you act on go in
  `tests/fixtures/bench_run_<version>_<model>.json`, and a test replays them.
- Before reading a change of score as a version's, run
  `python3 tools/compare_runs.py <older log> <newer log>` for each model
  (1.24.45): it pairs the rows by question and gives the exact p for gained
  against lost (8 and 2 is 0.11: not a finding), and warns when the
  processors differ. From 1.24.42 to 1.24.44 no model's split was under 0.05.
- The same care as on the laptop: one row moving between two runs is not a
  finding. The same row failing on two versions, or on two models, is.
- **A run's replies follow the processor it gets** (found 2026-11-08). On
  1.24.10 the 4B ran on an AMD EPYC 7763 and wrote, word for word, the
  replies of its 1.24.7 run to six questions, and failed them again (106 of
  114); on 1.24.8 and 1.24.9 it ran on an EPYC 9V74 and a Xeon 8573C, wrote
  other replies, and passed them (110). The log names the processor
  (`Processor:`). Compare a run with the last one on the same processor
  before reading a change of score as the version's; a row that fails with
  the same reply on two versions is about the questions, and is work.
- `python3 tools/bench_headless.py --url <address>` does the same against any
  running Lantern (for example Adam's laptop, by hand).
- Inside a cloud session the engine can be fetched
  (`sh kit/setup-kit.sh engine`) but the model files could not (their site
  was not reachable from the session on 2026-11-05; `curl -sI
  https://huggingface.co` says whether it is now). So a small-model run is a
  push and a read of the workflow, not something done in the session.

## A session with nobody watching

Some sessions are started by a schedule and have no laptop and nobody to
ask. From 2026-12-07 the scheduled session is the lead (`LANTERN_LEAD.md`);
what follows is what any such session keeps.

- Take the first item in `agent/QUEUE.md` that needs neither Adam nor his
  laptop; normally the next tile audit. One item, done properly.
- Pass the gates, publish it as the next version on its own branch, update
  the queue, write the report. Never `main`.
- If the gates cannot be made to pass, or the work is unfinished: push it to
  `wip-<date>` instead of a version branch, and say at the top of its report
  what is unfinished. A session that starts looks for a `wip-*` branch that
  is not yet part of the newest version, and finishes or drops it first.
- End with a short message to Adam in plain words: the branch, what a person
  or a small model can do now that they could not, what was tested and what
  was not, any question that is his.

## The foreman way: one lead, Opus workers

Adam, 2026-12-07: "use you (Fable) as the integrator and use Opus models to
do the work as laid out in the pcs-foreman_job_lantern16 way", with the
workers "run inside the Fable task". This replaces the lanes of 2026-11-30
(`agent/LANES.md` is kept for the record; its three branches were dropped).
`LANTERN_LEAD.md` has the whole of it and `tools/PLAYBOOK.md` the foreman's
own manual. In short:

- One lead a job (a Fable session, scheduled daily or started by Adam). It
  plans, writes the checks, starts the workers, integrates, runs every test
  and publishes the version. It writes no module code.
- Workers are agents the lead starts inside its own session (Opus for the
  hard orders, sub-leads and reviewers; Sonnet for the small exact ones),
  one an order, each editing only the modules its order owns until
  `node tools/foreman.mjs check <id>` passes. One writer a module.
- One version a day carries as many orders as fit, from several requests
  at once, wherever no two orders own the same module; and every module of
  Lantern's own is being split to under 2,500 tokens so that more can be
  worked on at once and more cheaply (`LANTERN_LEAD.md`, "Scale").
- The foreman (`tools/foreman.mjs`) merges, gates and runs the page against
  `foreman.probe.js`; its output goes into `src/lantern.inner.html`, and then
  every rule in this file still holds: the whole `npm test`, a reviewer who
  did not write it, sources read on a page.
- A job is carried to another chat by `node tools/foreman.mjs pack` (one
  html: the kit, the job, this file, `LANTERN_LEAD.md`), or by its pushed
  branch and report.

## The built-in engine

From 1.24.47 Lantern answers with no server (`LANTERN_AI_SPEC.md`; the
engine's own spec is `LLM_SPEC.md`). Sixty-one modules in a
`<script type="module">` after Lantern's own script read Qwen3.5 GGUF files
(and their image readers) from a models folder and run them on the GPU with
WebGPU, from a page opened as a file. Lantern's own modules reach it only
through `Lantern.llm` and the engine named "webgpu" in `Lantern.ai`.

- The ES5 rule is for Lantern's own (classic) script. The engine's script is
  modern JavaScript and is built the foreman way: every module under 2,500
  tokens, with `Depends:` and `Exports:`.
- It needs a browser with WebGPU (Chrome, Edge). Without one, or with the
  kit's server answering, Lantern works as before.
- It is measured on Adam's laptop GPU: set A on the 35B, 130 of 134 in 1,781
  seconds (2026-12-06, his run; the server on the CPU took 67 to 80 minutes
  for a set). The bench on GitHub has no GPU and still runs llama-server:
  say which engine a number came from.
- The offline library is started by a small starter of its own
  (LIBRARY_STARTER), as no model server starts it now.
- **One starter, and one engine at a time** (Adam, 2026-12-07): "when started
  we need the .bat file (the one the html proposes as a download for the
  user) to handle assessing the system and starting the best available ...
  (direct html to gpu call for a model that fits on nvidia is faster than
  the server but is limited to the gpu memory so we would want to be able to
  switch to the slower running more powerful model using the ollama server
  as a backup) with the user having the option in setup AI tile to switch
  between them - We do not want to run both at the same time as that would
  slow the system down so the system needs to drop one and start the other".
  So: the starter the page offers looks at the computer and starts the best
  it can run: the built-in engine with a model that fits the GPU's memory,
  else the kit's server (llama.cpp's llama-server; "ollama" is his word for
  it) with the larger model. The AI tile's setup lets a person switch. One
  is dropped before the other starts: never both loaded.
  A page cannot start or stop a program, so nothing is left running to do
  it: the page says when the starter is needed and offers it, and a person
  double-clicks it (Adam, 2026-12-07: "the html prompts the user to
  download the .bat file as when necessary with instructions").
- **Numbers for both engines are kept, to compare** (Adam, 2026-12-07: "we
  should keep data for both to compare"): the built-in engine on his GPU and
  the server on a CPU. Every run says which engine answered.

## The queue and the reports

- `agent/QUEUE.md`: the work in order, and every tile with what has been done
  to it. Update it in the same commit as the work.
- `agent/reports/<date>-<version>.md`: one per session. What changed, what was
  run and on what, what is open.
- `agent/QUESTIONS.md`: what only Adam can answer. Short, newest first. Remove
  a question when he has answered it.
- `agent/FOCUS.md`: Adam's own list of what to work on and what to add
  (2026-12-07). His words only; it comes before the queue. When he says
  "add to focus: ..." in any session, write it there, dated, and push.
- `agent/CAPABILITIES.md`: what was added, newest first, and every tile with
  what it is weighed against (Writer against Word and Google Docs, and so
  on); a tile's own sheet is `agent/tiles/<tile>.md`. When he asks for the
  capability list, send it as a PDF.
- Adam's phone does not show `.md` files. Anything written for him to read is
  a chat message or a PDF.
