# Review of order k3 (Code Lab's row of tools, 1.24.66), reviewer codelab_tools, 2026-12-22

The row is new in 1.24.66: 1.24.65 said none of these things, right or wrong. Replay: `node tests/review_codelab_tools_1266.js`.

## What was tried

- 98 programs by hand (`cases.json`): the parts of each, and 129 places of a bracket.
- 1,600 programs put together from pieces with known parts and partners (400 each of Arduino, JavaScript, Python,
  Structured Text; about 122,000 pairs, 102,000 brackets that are only letters, one bracket taken out of each): 0 wrong.
- 700 JavaScript files of node_modules, tests and tools against acorn (92,522 brackets, 0 wrong; 1,799 parts, 5 lost and
  5 false, all finding 1), 389 Python files against Python's own ast and tokenize (100,388 brackets, 6,272 parts, 0 wrong).
- In Chromium: 17 answers to Go to line, Find, a problem clicked, the arrow keys, sizes in the store, a phone, typing in
  5,000 lines, and Check, Run (JavaScript), typing, saving in all five languages against 1.24.65.

## Findings

1. **JavaScript without semicolons: a text is listed as a part and the function after it is lost.**
   `const label = 'Count: '` then `function draw() {` lists `label (line 1)`, not `draw`. A template or a regular
   expression ending the line does the same, comments between or not. Strings are blanked to spaces, so
   `NAME =   function` is read across the lines. Right: `draw (line 2)`. Bad: it is an ordinary way to write JavaScript,
   and the list says a thing that is not so. A blanked string that leaves something other than spaces would end it.
2. **A web page in a raw string (`R"rawliteral(...)rawliteral"`), as in ESP32 web server sketches.** The page's own
   functions can be listed as the sketch's (`stop`), and the sketch's first function after it is lost when no `;` or `}`
   line stands between (`processor`, `setup`). Brackets were right in the pages tried. CODELAB_TIDY of the same night
   does know raw strings.
3. **Structured Text, `$'` in a string.** `CONCAT('It$'s on', Name)` hides the rest of the line: the `(` is said to be
   never closed or, inside a call over lines, closed on the wrong line. Same for `"it's ("` (a WSTRING). Rare; the
   sentence is false. CODELAB_TIDY blanks `$` pairs first.
4. **`struct __attribute__((packed)) Reading {`** (ESP-NOW, radio packets) is listed as `__attribute__`.
5. **Parts missed, nothing false said**: `ISR(TIMER1_COMPA_vect) {`, `BLYNK_WRITE(V1) {` (no return type: the goal asks
   for one); `typedef struct { } Motor;`; the function straight after a line that lacks its `;` (`int led = 13` then
   `void setup() {`); a constructor after a struct inside its class; the first function after `#define X 4 /* ...` whose
   comment runs over lines; `var a = 1, inc = function`; `PROGRAM` with its name on the next line.
6. **`#if` inside `#else`, each with an unmatched `{`**: a wrong partner. And `115'200` (C++14) leaves its `(` open.
   Both very rare in sketches.
7. **The parts list by keyboard**: with the list closed, Arrow Down picks the first part at once and the cursor jumps to
   the editor, so a second part is reached only by opening the list (Alt+Down or Space). The Examples list of 1.24.65 is
   built the same way.
8. **Five-figure line numbers are cut** beside the text at A+ (18 px): line 10001 shows `1000`. Only past 9,999 lines.
9. **"There is no line 99" stays in red** after typing goes on, until a line is found or a file is opened.
10. **On a phone** (Pixel 5) the row takes five lines, about 190 px, between the editor and Check; it fits across. On
    any screen Tidy stands after the cursor's words, so it moves as they change. For Adam's eye.

## Held

- Nothing typed was changed by Go to line, the list or the letters: the text and the stored file were the same after.
- Go to line: 0, past the end, `12a`, `-1`, `2.0`, `1e1`, `+3`, 23 figures: said, the cursor stays; empty and Cancel:
  nothing; ` 5 ` and `007` go there; the last empty line is reached.
- Find, a problem clicked, the arrow keys and a change of language all bring the cursor's place up to date.
- 5,000 lines, 30 keys at 40 ms: no slower than 1.24.65 beyond the noise of a shared computer (old 10.7 and 8.6 s, new
  6.7 and 12.8 s; both are slow, from the editor's own repainting). The parts are read once after the pause, 0.07 to
  0.13 s. An 8 MB line in a JavaScript file takes 1.6 s; nothing overflowed.
- Colours, Check, Run, typing, Enter, Tab, Ctrl+/, saving and the store's keys were the same as on 1.24.65 in all five languages,
  with the tools in and out; with CODELAB_TOOLS and CODELAB_TIDY out there is no row at all, with only the first out
  the row holds Tidy.
- Not tried: any browser but Chromium, a real phone, a screen reader.
