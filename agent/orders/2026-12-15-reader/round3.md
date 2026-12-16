# The library's own reader, round 3: the second reviews of the titles and of the ARTICLE: line

Two reviewers who had seen neither the writing nor the first reviewers' cases tried the round-2 page.
`spec.md`, `PLAN.md` and `round2.md` beside this file still hold, except where this file changes them. For both
orders: the rules of `spec.md`, "For every order", and `round2.md`'s part "A (B) check that records the old
behaviour". Each module stays under 10,000 characters; a new empty module stands ready for each order.

## n5 (ZIM_TITLES_WALK, ZIM_TITLES_MORE (new, after ZIM_TITLES_WALK), ZIM_TITLES)
Replays: `tests/zim_titles.js`, `tests/review_zim_1259.js`, `tests/review2_titles_1259.js`.
`exact`: 40,000 calls on a list of 509,000 titles shaped like Wikipedia's, 6,000 more on 1.7 million: none missed,
none wrong, the budget never spent. `suggest` with the count Lantern asks (5): 5,024 terms equal to brute force.
Keep all of that exactly. Faults:
1. `words` walks each single word letter by letter without `exact`'s read-whole step or the jump, and expands the
   two-word runs LAST, so when the budget is spent they come back empty: `words(["high","mount","steadtonton"])`
   lacks "Mount Steadtonton"; 185 of 1,080 keyword sets spent the budget, 127 ranked worse than the rule applied in
   full. Expand the runs first, with the same read-whole and jump `suggest` uses.
2. `suggest` with a count above about 60 returns nothing for a long term (7 titles begin with it, one equal).
   Cap what is kept, and take the plain casings first as `exact` does.
Changed by the lead (B):
3. For each word, before the 60 titles that begin with it in byte order: the title EQUAL to the word (any casing
   `exact` finds) and the titles that are the word followed by " (" (disambiguation: "Mercury (planet)"), so that
   "What is water?" has "Water" among its candidates though hundreds of "WATER ..." and "Water ..." titles sort
   before it. Within the same per-call bounds.
4. `titleLowerBound` answers are remembered per archive (a title list never changes): a lookup asked 246 of them
   for 87 distinct strings, and they are about 90 percent of its reads. Bounded: at most 4,000 remembered an
   archive, the oldest dropped. Answers must be identical with and without the memory. The budget counts calls
   that reach the archive.
Known and left (the engine's side, not the titles'): "the", "of" and "list" are dropped from a question's words
before the titles are asked, so "History of X" and "List of ..." are never a prefix; "John Davies" before
"John Davies (bishop)".

## n9 (LIBRARY_LOCAL_READON_SAY, LIBRARY_LOCAL_READON_LINE (new, after it), LIBRARY_LOCAL_READON)
Replays: `tests/library_readon.js`, `tests/review_readon_1259.js`, `tests/review2_readon_1259.js`.
1,146 replies of the second reviewer's own, over 3,083 titles in two books: 723 right, 15 opened the WRONG article
or section, 355 fairly meant were not understood, 33 that were no use of the line were run. This is the second
review to find wrong openings, so the lead cuts the reader down: **it reads the line as written or it opens
nothing and says the line to write.** A guess that is right nine times in ten is taken out. The whole of the rule:

R1. A use of the line is a LINE THAT BEGINS with the verb (after spaces and the marks that stand around a line:
    list bullets, `>`, `*`, `_`, backticks, quotes, a number and a full stop; `**ARTICLE**:` and `**ARTICLE:**`
    are the verb). The verb inside a sentence or after other words on the line ("Sources: ARTICLE: Mount Everest
    [1]") is never read. The first such line of the reply only.
R2. The argument has the marks around it taken off (bold, code marks, quotes, angle brackets, a closing full stop
    or question mark only when the argument with it is not a title). It is NOT a use when: it is empty; it is
    longer than 300 characters; it is, case-folded, one of the non-answers (none, n/a, na, nothing, no, yes, ok,
    unknown, see above, -, ..., ?); it is made only of the instruction's own words (title, its title, section,
    name, as written above, the title alone, a space, a slash, listed, linked article, article name and the like:
    letters only; "Section 230" is a title); or an exact title begins it and a verb follows (is, are, was, were,
    has, have, had, stands, lies, means), with or without a closing stop.
R3. Which article. Books in the catalog's order: the FIRST book that has a title equal to the argument case-folded
    decides, and within that book the title written exactly so, else with its first letter capital, else the
    first. A later book is never preferred for its casing. Where two titles of that book differ only in case and
    neither is written exactly as the argument (nor with a capital first letter), nothing is opened: Lantern names
    both and asks for one as written.
R4. Title and section. Try in this order and stop at the first that holds: (a) the whole argument is a title
    (R3); (b) for each " / " and then each bare "/" in the argument, from the last to the first: what stands
    before it is a title (R3) AND what stands after it names a section of that article (case-folded, `_` read as
    a space, a leading "- " taken off: the exact name, else the only section whose name begins with it, else a
    name Lantern showed cut with three dots whose shown part it equals); (c) the argument, read the same way,
    names a section of the article whose outline Lantern last sent FOR THIS QUESTION and no title equals it: that
    section; when a title equals it too, nothing is opened and Lantern says both lines in words (R6). Nothing is
    remembered from one question to the next.
R5. A name that was shown cut at 80 characters with three dots, copied back, opens what it stood for when exactly
    one listed name begins with the shown part (links and sections of the outline last sent for this question).
    Titles in a list of suggestions are never cut.
R6. Everything else opens nothing. What Lantern says then is true for the case and gives the line in words:
    - an exact title begins the argument and the rest, after a separator a model might choose (" - ", ":", ",",
      "#", ">", "(...)", "section ... of"), names one of ITS sections by R4's reading: "The library has the
      article <title>. To read one of its sections, reply with ARTICLE:, the title, a space, a slash, a space and
      the section's name as listed." and the section names; and, for the article alone, "To read its opening,
      reply with ARTICLE: and the title alone." This message is sent ONLY then (the first form guessed an article
      from the words before any hyphen, apostrophe, bracket or comma in 50 cases: "Parkinson's" is not Parkinson,
      "Star Wars: Episode IV - A New Hope" is not Star Wars, "Washington, D.C" is not Washington).
    - a title was found and the section was not: the sentence that says so, with the names, as now.
    - no title: the sentence that says so with up to 5 titles that begin with those words, as now (never cut).
    No sentence may say there is no article or no section when there is one under the reading R3 to R5 give.
R7. Reading a reply never takes long: nothing in it is worse than linear in the reply's length (a 20 KB reply of
    separators took 1.8 to 6 seconds, 100 KB minutes).
The second reviewer's class (B) notes not taken: guessing "Geology section", "X of T", ";" (they stay "not
understood", with a true sentence). What stays from round 2: when not active, nothing a model is sent changes;
the entry in the command list is there exactly while active; links listed by their target's title; the cut at a
sentence end; the note to the person; no filled example anywhere in what the model is shown.
Put the reading of the line (R1 to R5) in LIBRARY_LOCAL_READON_LINE as `Lantern.libraryReadOnLine`, so that it can
be read and tested alone; the texts stay where the tests need them.
