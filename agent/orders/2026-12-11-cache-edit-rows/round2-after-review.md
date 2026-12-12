# Round 2: what the first reviews found, and the lead's narrower plan

Five reviewers (Opus, none saw the writing) tried the first wave with inputs of their own. Their cases, whole, are
in `tests/fixtures/review_*_1255.json` (each case has the input, what 1.24.54 did, what the candidate did, and the
reviewer's verdict). The prompt cache (c1) held on every property; the header order (d1) had no rule to review.
The other five each did something wrong to a right input. By CLAUDE.md's rule 7 a rule that changes or questions
what a model wrote must be surer than the model: so each is made NARROWER here, never cleverer. A case the
narrower rule no longer reaches is a miss, and a miss is allowed. An order that is still wrong after this round
loses its rule and keeps only what it shows.

Each worker: your order of the first wave is in the page already (your owned file is that work). Read your
reviewer's fixture, then make exactly the change below. Every case the reviewer marked WRONG must come out as
1.24.54 did it (or, where said below, right). Then bring your order's acceptance test up to date: ONLY the rows
that this file's change makes untrue may be changed or removed (say each one in your report); add rows for the
cases named below.

## e2 (was d2): AI_DOOR_VIDEO_ABOUT. Fixture: `tests/fixtures/review_video_end_1255.json` (13 shown wrongly, 3 wrong numbers)

The line is said only when ALL of these hold as well as the first wave's conditions:

1. The door takes the question as a change: `Lantern.aiDoors.asked(door, question) === "change"` (feature-detected;
   when it cannot be asked, nothing is said). And the question does not end with `?` after trimming, and does not
   begin with what, when, where, which, who, why, how, does, do, did, is, are, was, can, could, would, will, should
   (a question about the film, or a request for an idea, gets nothing).
2. Nowhere in the WHOLE question (not only the clause) is there a word that changes the film's length or what its
   end is: trim, cut, shorten, crop, chop, drop, keep, speed, slow, split, before, after, until, scene, song,
   speech, music, sound, credits (any use of the word), start, beginning, first, opening, intro; no second number
   followed by seconds/secs/s other than N itself; no `at <number>`.
   The words take, remove, delete and off are allowed ONLY as the taking away of words already on the film: every
   one of them in the question must lie inside a match of
   `(take|remove|delete) (the|my|its|that|this|any|all)? (old|existing|current)? (title|titles|words|caption|captions|text) (off)?`
   (optional parts in brackets, single spaces). Taking a title away does not move the film's end; taking seconds
   or a clip away does. So "Take the title off my video and put the words The End on its last 3 seconds." still
   gets its line (44 to 47 on a 47-second film), and "Take 5 seconds off the end of my video, then put ..." gets
   nothing.
3. Directly before `last|final|closing` stands one of: `the`, `its`, `my video's`, `the video's`, `the film's`,
   `my film's`, `the movie's`; and directly before THAT, one of `on`, `over`, `for`, `during`, `across`, `in`.
   A possessive of anything else ("the song's last 3 seconds", "the opening scene's last") gets nothing.
4. Directly after `seconds|second|secs|sec` comes the end of the question, a full stop, or
   `of (my|our|the|this) (video|film|movie)` and then the end or a full stop. Anything else after it gets nothing.
5. The phrase is not inside quotation marks (straight or curly), and no capitalised word stands directly before
   `Last|Final|Closing` when that word is itself capitalised ("the title Last 10 seconds to go").

## e3 (was d3): AI_DOOR_SHEET_SORT. Fixture: `tests/fixtures/review_sort_way_1255.json` (32 right sorts sent back, 1 handed line Lantern itself refuses)

The shown line stays as the first wave made it. The question's way (`sortQWay`) is read ONLY so:

1. `up`: exactly one of the phrases `lowest first`, `smallest first`, `cheapest first`, `ascending`, `a to z`
   (the two words adjacent: nothing between them). `down`: exactly one of `highest first`, `largest first`,
   `biggest first`, `dearest first`, `descending`, `z to a`. Nothing else is a way: not best, worst, most, least,
   top, fastest, newest, latest, earliest, longest, shortest, "low to high".
2. No way at all (null: everything as 1.24.54) when the question, in lower case, has ANY of: a second way phrase of
   either list (two occurrences in all, even the same one twice); `not`, `n't`, `no,`, `never`, `ignore`,
   `instead`, `already`, `now`, `currently`, `other way`, `opposite`, `reverse`, `rank`, `then`, `and then`, `top`,
   `bottom`, `end`, `oldest`, `eldest`, `youngest`, `?` followed by more text; or more than one sentence (a `.`,
   `;`, `!` or `?` followed by a letter).
3. The handed line is tried before it is handed: build it and run it through the same reading a model's line
   gets (on the copy, as `run` is called for a model's line). If Lantern would refuse or question its own line,
   do NOT send the model's line back for its way: carry on exactly as 1.24.54 (the reviewer's case 238: a total
   row under the range).
4. The sentence names the way as the model wrote it. Where the model's word is not kept (the reader turns
   "smallest first" and "ascending" into up), say "smallest first" for up and "largest first" for down, never the
   bare "up" or "down" unless the model's line has that very word. So: `the question asks for the lowest first,
   which largest first does not give: the line is: sort A2:C6 by B smallest first` (the bracket "(down puts the
   largest first)" is said only when the model's line has the word down or up).

## e4 (was d4): AI_DOOR_SHEET_ADD. Fixture: `tests/fixtures/review_add_row_1255.json` (44 values taken off, 26 right lines sent back, 6 wrong cells)

The shown lines stay as the first wave made them. Of the reading, ONE case is left:

1. The first piece, as the model wrote it between the command and the first `|` (trimmed; NOT unquoted: a piece
   written in quotation marks is typed as written), is EXACTLY the name of the new row's first cell, letters in
   either case, nothing else in the piece. No `A7: Femi`, no `A7 = Femi`, no `A7 Femi`, no range, no `$`.
2. At least one value is left, and no cell of the sheet holds a cell-like value (the first wave's (iii)).
3. NEW: the person's question (the `ctx.question` the run is given; with no question, as on Apply of a plan made
   without one, nothing is taken off) does not hold that name as a whole word in any case ("seat A2", "bin A7",
   "paper size A5", "road A40" in the question: typed as written), and does not hold ANY cell-like token at all
   (`\b[A-Za-z]{1,2}\d{1,4}\b`: a question that talks in such codes gets its line typed as written).
4. The sentence as the first wave wrote it.
5. The send-back for another row's cell in front (the first wave's step 3) is TAKEN OUT whole: such a line is
   typed as written, as 1.24.54 did.

Seen by the reviewer and the same on 1.24.54 (not this order's): "A5-2" and "A7-01" read as formulas.

## m1 (was n1's AI_SCI_NUMBERS; AI_NEED_GIVEN is not touched again). Fixture: `tests/fixtures/review_sci_numbers_1255.json` (13 wrong values, 13 + 46 ordinary texts changed, 3 misread)

1. `**` is no longer a power sign anywhere (Markdown bold: "Buy **10** 25 kg bags"). Only `^` and superscripts.
2. A bare power of ten (form 3) is not read when what stands before it, spaces skipped, is a multiplication sign
   (`x X × * · ⋅`), the word `times`, or an opening bracket that itself follows one of those: the
   times-ten form was refused, so the whole stays as 1.24.54 read it ("6 times 10^24 kg", "2,5 x 10^3 kg",
   ".5 x 10^3", "1,000 x 10^3", "6 x (10^24) kg").
3. The e-form (form 2) is not read when what stands before the mantissa, spaces skipped, is a multiplication sign
   or `times` ("6 x 1e24 kg", "6.0 x 10E24 kg"), or a digit followed by a space ("1 000e3").
4. The times-ten form is not read when the mantissa is preceded, spaces skipped, by a digit ("1 000 x 10^3",
   "6.022 140 76 x 10^23"): then nothing of it is read as a span, the bare power included (rule 2).
5. The e-form with a WHOLE-NUMBER mantissa (no decimal point: 2e30, 4E12, 12E-3, 7E7) is read only when a unit of
   measure follows it after one space: one of kg, g, mg, t, m, km, cm, mm, nm, s, ms, h, N, J, kJ, MJ, W, kW, MW,
   V, A, mA, C, F, H, Hz, kHz, MHz, GHz, K, Pa, kPa, mol, L, l, eV, T, ohm, ohms, or one of those followed by `/`
   or `^` or a digit (m/s, m^3, m2), or the words meters, metres, kilograms, grams, seconds, joules, watts,
   newtons, coulombs, farads, hertz, moles, volts, amps, tonnes, litres, liters, years, light-years; as a whole
   word, in that exact case for the symbols. With a decimal point in the mantissa (5.79e10, 6.0E24, 1.5e-3) it is
   read as in the first wave. ("Room 4E12", "Seat 12E4 on row 3", "Bus route 2E30 runs at 9", "section 2e3",
   "Apt 12E-3." read as 1.24.54 read them; "a body of 2e30 kg" and "a mass of 6e24 kg" as the first wave.)
6. The minus sign cases the reviewer lists were the same on 1.24.54: not this order's.

## m2 (was n2): AI_NUMBER_FROM. Fixture: `tests/fixtures/review_number_from_1255.json` (61 made-up numbers let through)

1. The **element** look is TAKEN OUT whole (30 let through: He 4, O 16, "formula", "heating element", N95, V8,
   USB3, Y2K, LiFePO4). An atomic mass is questioned as on 1.24.54.
2. The **planet** look: only for a question that names EXACTLY ONE body of the table (the Sun is no longer added
   for another planet; Earth is no longer added by a keyword: Earth counts only when the word Earth is there); only
   that body's row; and the match is no longer 0.5 percent but exact to the figures typed: with s = the count of
   significant figures of x (still 4 or more), x must equal the table's value rounded to s significant figures
   (1737 for 1737.4 km; 6371000 for 6371 km; 1.625 for 1.6249; never 1738, 3396.2 for 3389.5, 1.8890e27). The
   figures of a row that count: mass; gm; gm / 1e9; r; r / 1000; eqr; eqr / 1000; gm / r^2. No longer: the
   escape speed, the distance a, the days.
3. The **line** look: the earlier line j (whose value x repeats) must be made of the question's own numbers:
   every literal of line j equals (1e-6) a number the question gives (`Lantern.aiQuestionNumbers(question)`, the
   leading number of each item parsed with parseFloat, feature-detected; without the hook the look finds nothing),
   and line j has at least two literals or a function call. (`=1000/2` then `=RUNTIME(500,60)` when the question
   gives neither 1000 nor 2: not explained. `=2*1.5*1.2` then `=CONVERT(3.6,...)` for a tank 2 by 1.5 by 1.2:
   explained.) The loop rules stay.
4. The **default** look: x must stand as the LAST argument of a call of that very function in the reply
   (`NAME(..., x)`), not anywhere.
5. The **card** look: a slot hint's `N for <word>` / `N <Capitalised word>` fact is not used when the question
   itself gives a number for that slot's quantity that differs: simplest sure form: when the question gives ANY
   number within the same power of ten as the fact (0.1 to 10 times it) that is not the fact itself, the fact is
   not used. (`=PERIPREC(5.79e10,0.2056)` when the question says e = 0.3: 0.2056 is not explained.)
6. Not this order's: a reply whose numbers are all real and whose formula is wrong (`=100/16` for water).

The module gets smaller. Keep it under 2,500 tokens.
