# Review of CODELAB_TIDY (order k4, 1.24.66), by a reviewer who did not write it

1.24.65 has no Tidy: nothing below is the same there, and nothing below happens unless a person presses Tidy.
Replay: `node tests/review_codelab_tidy_1266.js` (KNOWN rows are the faults below).

## What was run

- **Real programs.** 18,372 different JavaScript files on the machine (2,905,174 lines), read by acorn before and after:
  the program is the same in every one, template text included; 2 were refused (fault 3). 6,301 different C and C++ files
  (1,794,044 lines), read by a small lexer of my own before and after: the 14 that differed first were that lexer's
  reading of a blank line before a `#`; 28 refused (pieces of files and m4 templates, truly unbalanced, and right headers by fault 5). 17,560 Python files: 224 lost spaces at the
  ends of lines, and Python's own parser reads the same program in all 224. In no file did anything but spaces and tabs at the ends of
  lines differ, and a second Tidy changed nothing in any.
- **Made at random.** 40,000 JavaScript programs of templates, regular expressions and strings inside each other (315 of
  30,000 changed inside a template, all by fault 2; 0 of the 10,000 others); 40,000 Structured Text programs standing right: none
  moved, none refused. 4,000 + 1,500 + 1,500 more are made by the replay.
- **Right programs in other hands' styles.** The 131 in `*_right.txt`: 20 moved, 10 refused. Prettier's own
  output of 685 files (default style): 53 files, 1,091 of 77,272 lines moved, nearly all a function or list inside a `? :`. clang-format's
  output of 357 C files (Google, 100 columns): 101 files moved, mostly the inside of `extern "C" {` and `namespace x {`, which
  Tidy puts one in. 357 C files with every indent taken off: of 50,054 lines that begin a statement 2,909 stand otherwise than clang-format has them; the 25 files
  looked at were comment lines (kept as they lay), goto labels (one in, not at the edge), a `{` alone under `case`, and `#if 0`.
- **The screen** (Chromium): the cursor keeps its place in the words in 9 positions, selection too; one Ctrl+Z gives back the
  text letter for letter; 5,004 lines in 0.12 s with the scroll kept; an error selects its line; five languages; the
  acceptance test passes (42), the cut-out page with it.

## Faults, worst first

1. **A right program is refused, or half of it left, for a `/*` in a `#` line's comment or string.**
   `#define PATH "/files/*"` or `#include <A.h>  // all of lib/*.h`, and any `/* ... */` further down. The scanner takes
   everything from that `/*` to the next `*/` for the `#` line. With the next comment inside a function: "Line 4: this } closes nothing. Mend
   that first", which is false: a beginner looks for a bracket that is not wrong, and may delete a right one. With the next
   comment between functions: "Tidied N lines" with everything above it left untidied. No text is damaged. Right: a `//` comment and a
   string in a `#` line are read as such before `/*` is looked for (one alternative each at the front of the `#` part of HARD).
2. **Text inside a later template is changed when a string or regular expression holds an odd number of backticks where the
   scanner cannot see it.** ``const md = `${code ? "```" : ""}js`;`` and then a template of several lines: its lines lose their
   indents, so the page or message the program writes is different, and it says only "Tidied N lines". The same after
   ``if (a) /`/.test(b);`` and ``typeof /`/``. This breaks the rule above every other. Never seen in 18,372 real files; one
   Ctrl+Z puts it back. Right: refuse or leave alone when a backtick stands in a string inside `${ }` (read a string there as a
   string), and take `/` after `)` and after a word such as `typeof` for a regular expression when it holds a backtick.
3. **Right JavaScript refused with a false sentence** by the same blindness: `if (a) /\[/.test(b);` ("this [ is never closed"),
   eslint's prefer-template.js, tinyexec's main.mjs. Rare; nothing changed.
4. **Right Structured Text refused with a false sentence** for blocks it does not know: `VAR_STAT`, `VAR_INST`, `VAR_CONFIG`,
   `VAR_ACCESS` ("END_VAR closes nothing": the goal says "VAR..."), `UNION`, `INITIAL_STEP ... END_STEP` (in Code
   Lab's own list of words), `FUNCTION_BLOCK "Pump"` with its name in quotes (every block Siemens' TIA Portal writes out as text), a
   word such as IF inside a "string in double quotes", a name that begins with END_. The sentence sends the person
   after an END_VAR that is right. Right: `VAR(?:_\w+)?`; and for an END_ word whose opener is not on the list, "Tidy does not know END_UNION,
   so nothing was changed." Tidy need not learn the dialects; it must not call them wrong.
5. **C with `#if` refused.** `extern "C" {` in the first arm with more lines and an `#else` (curses.h, omp.h: seen in libraries, not in
   sketches), words that are no code or half a block under `#if 0`. The sentence is false; nothing is changed.
6. **Undo leaves the cursor far from where it was.** The text is right, but the cursor goes to the end of the last changed line
   and the view to the first: at line 2,500 of 5,000, after Tidy and Ctrl+Z the cursor is at line 5,000 and the view at line 2.
   The next letter typed goes in at line 5,000. The editor's own Undo does this after any wide change (Replace all, on 1.24.65 too);
   Tidy makes wide changes usual.
7. **On a phone** it says "Ctrl+Z takes it back", and there is no Ctrl and no Undo button in Code Lab. (The editor hands the browser's own Undo to the same history: read in the code, not tried on a phone.)
8. CRLF line ends with a string carried on by a backslash: refused (Arduino) or the next line left (JavaScript). Only by
   calling codeTidy: the editor never holds CRLF.

## Right programs it moves (for Adam: is this the style?)

| style | what Tidy makes of it | worse to read? |
|---|---|---|
| cases at the edge of `switch` / `CASE` (LLVM, much C, many PLC houses) | one in | no, but every such file moves |
| 4 spaces, tabs (Arduino, JavaScript) | 2 spaces | no |
| `public:` one or two in (Google, Arduino libraries) | at the class's edge, members one in | no |
| `namespace x {` and `extern "C" {` with the inside at the edge | one in, the whole file | a little |
| braces one in (GNU, Whitesmiths) | under their `if` | no |
| `case 1:` with `{` alone on the next line under it | the `{` two in, as a statement | a little |
| `? function () {` or a list inside a `? :` (Prettier) | the body back by one | a little |
| `var a = {` closed one in, then `, b = 2` on the next line | `b = 2` at the edge, as if a new statement | yes, a little |
| `//` put before a line at the edge (how an Arduino programmer turns a line off) | one in with the code | no |
