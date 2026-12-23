# Second review of Code Lab's readers after their mend (CODELAB_PARTS, 1.24.66), 2026-12-23

By a reviewer who wrote neither. The mend is compared with the first version of both readers. 1.24.65 had neither.

## What was tried

- 80 programs by hand (`cases.json`), 1,350 made ones (`generated.json`; about 5,500 in scratch).
- JavaScript against acorn: 4,095 real programs (node_modules, tools, tests, Lantern's own modules; each also with the
  `;` at the ends of lines taken off), about 40 brackets in each. Not kept here. Of 165,410 brackets the
  same numbers right, wrong (38) and silent as before the mend; false parts 156 before, 11 now (those looked at are
  functions called where they stand, `u = function () {}()`); functions missed 159 before, 14 now.
- Python against its own parser: 1,000 files, no part or bracket wrong.
- C++ with raw strings, 1,500: no part or bracket wrong (137 programs had wrong parts before). Structured Text with `$`
  and both quotes, 1,000: the one odd row was the generator's (193 wrong before).
- 2.8 MB templates, 1.3 MB raw strings: 1 to 2 seconds, no error.

## Findings (none is new with the mend)

1. **A comment after the last `#include` hides the function that follows.** `#include <WiFi.h> // the WiFi library` then
   `void setup() {`: the list says "Parts (1)", loop only. A `;` line between them mends it. A bracket in that comment
   is said to be "never closed". Why: CODELAB_HIGHLIGHT gives the rest of an #include line as plain text, and it is not
   blanked. Right: setup listed, nothing said of a comment. An ordinary way to start a sketch. KNOWN-OK, first to mend:
   blank `//` and `/* */` after an #include in `mask`.
2. **JavaScript, a regular expression after `+`, `else`, `void` or a comment** is not known as one: a bracket
   alone in it makes the brackets round it "never closed", which is false. Twice in Lantern's own modules. KNOWN-OK.
3. **A template inside a template's `${ }`** is read as program: `{` alone in it gives a false "never closed", and
   `function x() {}` in it is listed. Lists in lists of HTML, with their brackets in pairs, are right. KNOWN-OK, rare.
4. `delay(1'000)` (C++14): the `(` is "never closed" (first review, 6). KNOWN-OK.
5. An arrow function whose arguments hold brackets three deep is not listed; nothing false said. KNOWN-OK.
