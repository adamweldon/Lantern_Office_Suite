# Second review of Code Lab's Tidy (CODELAB_TIDY, CODELAB_TIDY_READ, 1.24.66), by a reviewer who did not write it

1.24.65 has no Tidy: none of this is the same there, and nothing below happens unless a person presses Tidy. Every
refusal left the program letter for letter as it was.

## What was run

- **14,345 different real JavaScript files** on this machine (under 120 KB, no line over 1,000 letters), judged by acorn:
  what the reader calls string, template, regular expression, comment and code against what acorn does, and the program's
  words before and after. **0 refused, 0 wrong, 0 moved by a second Tidy.** 7,462 were already tidy by its rules.
- **228 real sketches** (Arduino's own 81 examples; FastLED, NeoPixel, SSD1306, ArduinoJson, OneWire): **0 refused**, no
  string changed. Of Arduino's 81, the only indents moved are ten lines inside opening comments in three files (a tab
  becomes two spaces). 7,729 C and C++ files: no string changed; 8 refused: 2 by
  the look of the line truly short of a bracket, the rest seem to be `#if` arms (the first review's fault 5; not each read).
- **About 577,000 JavaScript programs made at random** that acorn accepts (regular expressions after everything, division,
  nested and tagged templates, comments holding backticks, no semicolons): about 1 in 85 refused, nearly all as
  unsure (they were made to be hard); 5 changed inside a template (finding 6).
- 438 inputs kept in `inputs.json` and replayed by `tests/review2_codelab_tidy_1266.js`, 166 of them Structured Text.
- Not run: any browser, any phone, the button itself, any model.

## Findings, worst first

1. **A no-break space (U+00A0) is read as a letter in JavaScript.** Code copied from a web page can hold them.
   `return<nbsp>/^[(]?\d+[)]?$/.test(s);` is refused with a false sentence, "this ( is never closed". With a backtick in
   two such regular expressions and a template between them, the white space INSIDE the template is changed and nothing is
   said (row "two regular expressions, a template between"): the one thing Tidy must never do. Rare, but the mend is one
   class of letters: in `JS`, `[\w$\x80-\uFFFF]+` to `(?:[\w$]|[^\s\x00-\x7F])+`.
2. **Structured Text: a variable at an address whose name begins with END_ or VAR_.** `END_STOP AT %IX0.1 : BOOL;` (an end
   switch, in the style of Lantern's own OpenPLC examples) is refused: "Tidy does not know END_STOP". `VAR_SPEED AT %QW0 :
   INT;` is refused with a false sentence, "VAR is never closed". Without the address both are read rightly. Mend: in
   `names()`, `(?!AT\b)` before the two classes of what may follow, and the `i` flag.
3. **Arduino: a hexadecimal number with two separators.** `setColor(0xFF'AA'00);` is refused, "this ( is never closed":
   the second ' is read as a string because a letter stands before it. `1'000'000` and `0xFF'AA` are right. Mend: in
   `INO`, both `\b\d\w*\x27(?=\w)` to `\b\d\w*(?:\x27\w+)+`.
4. **Structured Text refused with a false sentence for a block word that is not code**: `/* IF the pump runs */` (a comment
   in the third edition of the standard), a comment inside a comment `(* (* *) *)` (the same), `{IF defined (DEBUG)}`
   (CODESYS), `REGION Case for motors` (Siemens). "IF is never closed" sends a person looking for a fault that is not there.
5. `END_X S= a;`, `VAR_X REF= b;` (Siemens and CODESYS assignments to names of that kind) are refused.
6. **What nobody writes** changes white space in a later template: `-- /re/`, a value named `of` before `/ /re/` or `/= /re/`, `class {} / /re/`, an old page's `-->` at the start of a line with a backtick after it. In a sketch, a `//`
   comment that ends in a backslash is not carried on to the next line, as the compiler would carry it.
7. A no-break space at the start of a line stays, and the indent is put before it, so that line stands too far in. The
   rule (only spaces and tabs) is kept.

The mends of 1, 2 and 3 were tried together in a scratch copy: those nine rows come right, no other row changes, the first
review's replay passes, and 10,551 of the real JavaScript files and all 228 sketches are again not refused and right.
