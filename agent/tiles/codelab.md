# Code Lab and Turtle Code: the sheet

Weighed against the Arduino IDE, VS Code and Scratch. Written 2026-12-22 from the code of `src/lantern.inner.html` (1.24.65), module by module. Nothing is taken from a product: no text, icon or picture; a feature is an idea and only the idea is weighed.

**Where the products' claims come from.** One fetch each of docs.arduino.cc (IDE 2, getting started), code.visualstudio.com (basic editing) and the Scratch wiki (the user interface) was tried and refused (the permission was not answered; not retried). So every claim in the last column is **from memory, not read**. It is used only to say which product has a feature. Lantern's column is from the code; the module in brackets is where it was seen. The table says what 1.24.65 has; what 1.24.66 is to add is under "Chosen".

**What the two tiles are made of** (characters between the markers, 1.24.65):

| Module | Characters | What it is |
|---|---|---|
| CODE | 9551 | Turtle Code: the language, the canvas, seven examples |
| CODE_LESSONS | 7416 | six lessons |
| CODELAB_LANGS | 8619 | `Lantern.codeLangs`: Arduino, Python, JavaScript, Structured Text, ladder |
| CODELAB_HIGHLIGHT | 5031 | `Lantern.codeHighlight {html, tokens}` |
| CODELAB_EDITOR | 14003 | `Lantern.codeEditor.create`: the editor, its own undo, find and replace (heavy) |
| CODELAB_FILES | 4899 | `Lantern.codeFiles`, and `Lantern.codeDocs.open` for Chat |
| CODELAB_CHECK, _C, _PLC | 9609, 9018, 8677 | Check, by language |
| CODELAB_LADDER, _ST, _VIEW | 8164, 10978, 7325 | ladder read, turned into Structured Text, drawn |
| CODELAB_RUN | 6675 | JavaScript run in a sandbox |
| CODELAB_APP | 12153 | the tile (heavy) |
| CODELAB_PANELS | 4362 | the find bar, the examples menu, where to get the tools |
| CODELAB_EXAMPLES_1 to _7 | 3942 to 9624 | 45 tested programs |
| GUIDE_CODELAB, _REF | 8045, 7053 | the guide |

**What is stored.** `code.last` (the one turtle program); `codelab.files` (a list of `{id, name, lang, text, updated}`) and `codelab.current`.

**The hooks before 1.24.66: none.** Neither tile had a list another module could add a button to. A new tool meant editing CODE or CODELAB_APP.

**An AI door today: none.** The AI makes programs (MAKE CODE, checked), reads the tested examples (EXAMPLE:), and cannot read or change the open file (`agent/DOORS.md`: look, change).

Status key: has it / partly / does not / cannot (in a page). "All" is the three products; "both" the Arduino IDE and VS Code.

## Writing code (Code Lab)

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Coloured words, line numbers | both | has it: five languages [CODELAB_HIGHLIGHT, CODELAB_EDITOR] | code in Chat is coloured the same | from memory, not read |
| Indent kept on Enter, Tab and Shift+Tab | both | has it [CODELAB_EDITOR] | not needed | from memory, not read |
| Comment lines out and back | both | has it: Ctrl+/ [CODELAB_EDITOR] | not needed | from memory, not read |
| Find and replace | both | has it: match case, all at once; no whole word, no patterns, not across files [CODELAB_PANELS] | by hand only | from memory, not read |
| Undo and redo | both | has it: 300 steps, a word at a time; gone when another file is opened [CODELAB_EDITOR] | not needed | from memory, not read |
| Auto Format (every indent put right) | Arduino IDE; VS Code for some languages | does not | none | from memory, not read |
| Go to line | both | partly: a problem found by Check goes to its line; no way to type a number, though `gotoLine` is in the editor [CODELAB_EDITOR] | by hand only | from memory, not read |
| A list of the program's functions to jump to | VS Code | does not | none | from memory, not read |
| The matching bracket shown | both | does not; Check names one that is not closed [CODELAB_CHECK] | by hand only | from memory, not read |
| Larger and smaller letters | both; Scratch zooms | does not: 14 px; the browser's own zoom | by hand only | from memory, not read |
| Brackets and quotes closed as typed | both | does not | not needed | from memory, not read |
| Words offered while typing | both | does not | the AI writes the line when asked | from memory, not read |
| A line moved or doubled by a key; several cursors | VS Code | does not | by hand only | from memory, not read |
| Blocks folded away | both | does not | by hand only | from memory, not read |
| A name changed everywhere it is used | VS Code | partly: Replace all, which changes it in words and comments too [CODELAB_PANELS] | by hand only | from memory, not read |
| Help on a word under the pointer | both | does not: the guide has a reference by language [GUIDE_CODELAB_REF] | asked in Chat | from memory, not read |
| Dark colours | both | does not | by hand only | from memory, not read |

## Files

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Several programs by name, renamed, deleted | all | has it [CODELAB_APP, CODELAB_FILES] | a program made in Chat opens as a file | from memory, not read |
| Saved as you type | VS Code by a setting; Scratch with an account | has it, and it says when there is no room [CODELAB_APP] | not needed | from memory, not read |
| Open and save .ino, .py, .js | both | has it, .st and .lad too [CODELAB_FILES] | Save to computer under a program in Chat | from memory, not read |
| A program of several files | both | does not: each file stands alone | none | from memory, not read |
| Folders | both | does not: one list, newest first | by hand only | from memory, not read |
| Earlier versions of a file | VS Code | does not: one version; Backup is the nearest | none | from memory, not read |
| Two versions compared | VS Code | does not | none | from memory, not read |
| Print | neither well | does not: Save to computer, then print | by hand only | from memory, not read |
| Ready examples | all | has it: 45, each compiled or run before it was put in [CODELAB_EXAMPLES] | EXAMPLE: words | from memory, not read |
| Shared online, remixed | Scratch | cannot: no server; nearest: Save to computer, Backup | not reachable | from memory, not read |

## Checking and running

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| Mistakes shown at their line | both | has it: Check lists them, the number turns red, a tap goes there [CODELAB_CHECK] | MAKE CODE is checked and sent back once | from memory, not read |
| Mistakes shown while typing | VS Code | partly: ladder when it is opened; else on Check [CODELAB_APP] | not needed | from memory, not read |
| A real compile for a board | Arduino IDE | cannot today: a compiler is some hundred MB; nearest: Check, then the free tools it names | none | from memory, not read |
| Upload to a board | Arduino IDE | cannot today: needs the compiled program and a board to try it on; nearest: Save to computer as .ino | not reachable | from memory, not read |
| Serial Monitor and Plotter | Arduino IDE | does not: some browsers can open a serial port; no board to try it on | none | from memory, not read |
| Library and board managers | Arduino IDE | partly: Check names a library that is used and not included; the tools are listed with their addresses [CODELAB_CHECK_C, CODELAB_PANELS] | asked in Chat | from memory, not read |
| JavaScript run | VS Code with Node | has it, sealed off, stopped if it never ends [CODELAB_RUN] | Run here under a program in Chat | from memory, not read |
| Python run | VS Code with Python | does not: Python for a page is some 10 MB of another project's work; Check only | none | from memory, not read |
| An Arduino or PLC program tried without the hardware | neither, without an extension | does not: the guide says a simulator is coming | none | from memory, not read |
| Stopped at a line, values looked at | both | does not: console.log | none | from memory, not read |
| PLC languages, ladder drawn | neither, without an extension | has it: Structured Text and ladder, one turned into the other [CODELAB_LADDER and family] | MAKE CODE; LADDER | from memory, not read |

## First programs (Turtle Code)

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| A drawing made by a program | Scratch (its Pen) | has it: seven words [CODE] | none (no MAKE kind: owed) | from memory, not read |
| Blocks dragged together, no typing | Scratch | does not: words are typed; the mistakes are said in plain words | none | from memory, not read |
| Watch it run; a speed | Scratch | does not: the finished picture at once | by hand only | from memory, not read |
| One step at a time | Scratch does not, now | does not | by hand only | from memory, not read |
| Stop | Scratch | not needed today: it is done at once, and ends at 20,000 steps [CODE] | not needed | from memory, not read |
| Pen colour and thickness | Scratch | does not: one blue, 2 px | none | from memory, not read |
| Numbers with names, sums | Scratch | does not | none | from memory, not read |
| Words of one's own | Scratch (My Blocks) | does not | none | from memory, not read |
| If, and asking the person | Scratch | does not | none | from memory, not read |
| The place of a mistake | not needed with blocks | partly: said in words, with no line [CODE] | by hand only | from memory, not read |
| Several programs by name | Scratch | does not: the last one only [CODE] | by hand only | from memory, not read |
| The picture saved | Scratch (a right-click on the stage) | does not | by hand only | from memory, not read |
| Characters, costumes, sounds, keys: a game or a story | Scratch | does not | none | from memory, not read |
| Lessons beside it | Scratch (its tutorials, partly online) | has it: six, on what a program is, loops, mistakes [CODE_LESSONS] | LESSON: | from memory, not read |

## Help from the AI, and where it runs

| Feature | Products | Lantern | How the AI reaches it | Where the claim comes from |
|---|---|---|---|---|
| A program from a sentence | VS Code, with an internet AI | has it, offline, checked before it is shown [AI_CODE and family] | MAKE CODE | from memory, not read |
| The AI reads and changes the open file | VS Code, with an internet AI | does not: no door (`agent/DOORS.md`) | not reachable today | from memory, not read |
| Works offline, on a phone, nothing installed | Scratch and the Arduino IDE have desktop programs | has it: one page [CODELAB_APP, CODE] | not needed | from memory, not read |
| A guide to the tile | all | has it: ? in the bar | the AI's search reads it | from memory, not read |

**Count (1.24.65):** 56 features: 17 has it, 5 partly, 30 does not, 3 cannot in a page, 1 not needed.

## Chosen for 1.24.66, and what was left and why

The sub-lead's choice of 2026-12-22 (`agent/orders/2026-12-22-codelab/PLAN.md`); planned, not built when this was written.

- **Turtle Code: more words, and watching it run** (order k1; TURTLE_LANG, TURTLE_PLAY, and small additions to CODE):
  colours, thickness, sums, numbers with names, words of one's own; a mistake with its line, selected; Speed, Step and
  Stop, each step said in words. A child coming from Scratch misses these first, and a Step that names its line is
  easier than what Scratch has. The AI: `Lantern.turtle.plan(text)` for a module; no line of its own, so it **owes its
  door**, and a MAKE kind for a turtle drawing.
- **Turtle Code: My programs, Save picture** (order k2; TURTLE_KEEP). By hand only; owes its door.
- **Code Lab: a row of tools** (order k3; CODELAB_TOOLS, CODELAB_PANELS, and a line or two in CODELAB_APP): Go to
  line, the parts of the program, larger letters, and the matching bracket said in words with its line (which a phone and
  a screen reader can use; a highlight they cannot). `Lantern.codeOutline` and `Lantern.codeBracket` are what a door's
  "look" would use; the door is owed.
- **Code Lab: Tidy** (order k4; CODELAB_TIDY): the Arduino IDE's Auto Format, for Arduino, JavaScript and Structured
  Text. `Lantern.codeTidy(text, lang)` can be used on the AI's programs before they are shown; nothing calls it there yet
  (owed: it would change what a model wrote, so it wants its own review).

Both rows are open to other modules from now on: `Lantern.turtleTools` and `Lantern.codeTools`.

Left, in the order a person would miss them, one line each:

1. The Arduino and PLC simulator the guide has promised since 1.13.0: the greatest gap, and a job of its own.
2. Python run in the page: another project's 10 MB, a licence to read, and room on the stick to weigh; Adam's to decide.
3. Upload to a board and a Serial Monitor: no board and no serial port in the session. A Serial Monitor alone is within
   a page's reach in some browsers; it wants a person with a board.
4. Earlier versions of a file, and two compared: a module on `codeTools`; it needs a limit on room, so a night's thought.
5. If, RANDOM and typing questions in Turtle Code: next for TURTLE_LANG, which is nearly full, so a split first.
6. The turtle drawing as SVG: easy from `Lantern.turtle.plan`, but k2 could then not stand without k1; next.
7. Words offered while typing, brackets closed as typed: inside CODELAB_EDITOR (heavy, not to be edited beside others).
8. Blocks to drag in place of typed words, characters and sounds: another product inside this one.
9. Print, dark colours, folding, several cursors: few in this audience would miss them first.
10. The guide's sections for the new tools. Turtle Code's guide still says "the whole language is seven words"; a guide
    section moves the AI's search, so none is changed tonight; owed.
11. The Code Lab door: the lead's list has it sixth (`agent/DOORS.md`).

## As built in 1.24.66 (the lead, after the reviews)

All four orders landed: TURTLE_LANG, TURTLE_PLAY and TURTLE_KEEP; CODELAB_TOOLS with its readers moved to CODELAB_PARTS; CODELAB_TIDY with
its reader in CODELAB_TIDY_READ. What two reviews of each found, what was mended and what is known and left is in `CHANGELOG.md`, 1.24.66,
and in `tests/fixtures/review_1266_turtle/`, `review_1266_codelab_tools/`, `review2_1266_codelab_parts/`, `review_1266_codelab_tidy/` and
`review2_1266_codelab_tidy/` (FINDINGS.md in each). CODE and TURTLE_LANG are full: a split before the next change.
