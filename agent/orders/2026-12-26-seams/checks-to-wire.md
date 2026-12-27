# Checks to wire once the five orders have landed

New files (written 2026-12-26, run once on the untouched page; each fails only on what is not built):

| file | order | today: pass / fail |
|---|---|---|
| `tests/seams_k1_floor_1268.js` | k1 | 34 / 90 (about 40 s) |
| `tests/seams_t1_pdf_text_1268.js` | t1 | 19 / 26 |
| `tests/seams_t2_pdf_door_1268.js` | t2 | 9 / 7 |
| `tests/seams_s1_talk_typing_1268.js` | s1 | 20 / 27 |
| `tests/seams_g1_guide_1268.js` | g1 (GUIDE_VOICE only) | 9 / 3 |

Also new: `tests/fixtures/seams_t1_hashes_1267.json` (commit it). It holds a hash of text, lines, items, notes and boxes of
every page of the 315 PDFs under tests/ that open without a password, made from the untouched page by
`node tests/seams_t1_pdf_text_1268.js src/lantern.inner.html record`. Do NOT record it again after t1 has landed.

Rename 1268 if the version gets another number.

## (a) Lines for tests/run_all.js (in the `steps` list, after the seventh review's line)

```js
  ["(1.24.68, order k1) Lantern's own voice refuses control characters, a bare keycap, half and quarter signs, a pill, drop, spoon or syringe and the same picture twice in a row, by every way in; flags, families, lists and calendars are read as before", "node", ["tests/seams_k1_floor_1268.js"], /ALL SEAMS K1 FLOOR 1268 CHECKS PASS/, 600000],
  ["(1.24.68, order t1) A PDF page with a letter its file does not name is counted (nameless) and read from its picture; text, lines, items, notes and boxes of every PDF under tests/ are as in 1.24.67", "node", ["tests/seams_t1_pdf_text_1268.js"], /ALL SEAMS T1 PDF TEXT 1268 CHECKS PASS/, 600000],
  ["(1.24.68, order t2) The PDF door says before a page's words that it has letters Lantern cannot read", "node", ["tests/seams_t2_pdf_door_1268.js"], /ALL SEAMS T2 PDF DOOR 1268 CHECKS PASS/, 300000],
  ["(1.24.68, order s1) Typing in Chat's box while Talk listens ends Talk: the microphone off, nothing heard put in, nothing sent", "node", ["tests/seams_s1_talk_typing_1268.js"], /ALL SEAMS S1 TALK TYPING 1268 CHECKS PASS/, 600000],
  ["(1.24.68, order g1) The Voice help page says which signs refuse a text and that typing turns Talk off", "node", ["tests/seams_g1_guide_1268.js"], /ALL SEAMS G1 GUIDE 1268 CHECKS PASS/, 300000],
```

## (b) foreman.probe.js, section `voice`

Add after the `r.reply = fact(...)` block (before `r.ear`):

```js
    r.seams = fact(() => typeof R.refuses !== 'function' ? 'no floor' : ['Give the child \u0005 mL now', 'Take \u25d0 tablet at night', '\u{1f44f}\u{1f44f}', '\u{1f44f} well done'].map((t) => { const no = R.refuses(t); return no === R.letterLine ? 'letters' : no === R.floorLine ? 'figures' : no === '' ? 'read' : 'other'; }).join(' '));
```

and with the other `held` lines of the section:

```js
    held(r.seams === 'letters figures figures read', 'control character, half circle, two hands, one hand: ' + r.seams);
```

Today it gives `read read read read`. Then `init --force`, and `node tests/foreman_probe.js --keep`; only `voice.seams` may
move in `tests/fixtures/foreman_probe.json`.

## (c) Existing tests and recorded results to change

1. `tests/fixtures/review7_1267_voice_cuts/known.json` (42 rows): take off these 34: 15, 16 (t1); 96, 97, 98, 99, 100, 103,
   104, 105, 106 to 127, 139, 145 (k1). 8 stay: 101, 102 (calendars, by the ruling), 240 to 245 (finding V). Expected: 267
   right, 8 known, 0 fail.
2. `tests/run_all.js`, the seventh review's line: "42 known wrong today (a PDF's text that lacks a figure, a control
   character, amounts written in pictures)" becomes "8 known wrong today (the calendars, by the ruling; six subtitle files
   with more than times and words in them)".
3. Rows 284, 285, 286, 308 of review 7's `inputs.json` are `run: "browser"` and replayed by no suite. 308 (finding S) is
   covered in jsdom by `seams_s1`; 284 to 286 (finding T) by `seams_t1` and `seams_t2` in jsdom only. Finding T's own steps
   in a browser remain to be run. No file change.
4. `tests/review3_voice_chat_1267.js`, line 57 (types while Talk listens; after s1 it would pass by waiting in vain).
   Replace
   `talk(); await until(s.live); s.type("my goat weighs 40 kg now"); await s.speak();`
   with a type before Talk: line 57 becomes
   ```js
   s.type("my goat weighs 40 kg now"); s.input().setSelectionRange(7, 7); talk(); await until(s.live); await s.speak(); await until(function () { return /can i drink this/.test(s.input().value); }); await wait(400);
   ```
   (the two rows under it unchanged), and add after the row "  the microphone is off and the button says Talk":
   ```js
   s.type(""); talk(); await until(s.live); s.type("my goat"); await wait(40); row("typed while Talk listens: Talk ends, the microphone off, what was typed stays", !w.live() && face() === "Talk" && s.input().value === "my goat" && /you are typing/.test(s.last()), [w.live(), face(), s.input().value, s.last()]);
   ```
   The row count goes up by one: change the number in its line of run_all.js only if it names one that counts this.
5. `tests/voice_floor_mic_1267.js`, line 33 (not named in seams-checks.md): `s.type("how long"); s.press(/^Send$/);` types
   while Talk listens, so after s1 the typing ends Talk and the row "a question sent while Talk listens" tests nothing of the
   send. Replace `s.type("how long")` with `s.input().value = "how long"` (no input event).
6. `tests/review2_voice_chat_1267.js`, the loop at lines 174 to 178: no change wanted. It types only when the microphone is
   off (each Talk is waited out before the next step). Optional guard that words are still heard: add
   `&& /can i drink this|other/.test(s.input().value + s.log().textContent)` to the row's condition.
7. `tests/fixtures/review5_1267_voice_whole/ruled.json`, three rows more in `rows` (the lead's ruling of 2026-12-26 goes
   over the reviewer's "words"):
   ```json
   "1197":{"need": "figures", "handed": "this text has figures read it on the screen", "why": "the same picture twice or more in a row is a figure (2026-12-26 ruling, finding H)"},
   "1316":{"need": "figures", "handed": "this text has figures read it on the screen", "why": "a medal with a place is a figure (2026-12-26 ruling, finding G)"},
   "1317":{"need": "figures", "handed": "this text has figures read it on the screen", "why": "a medal with a place is a figure (2026-12-26 ruling, finding G)"}
   ```
8. `tests/review4_voice_floor_reading_1267.js`: row a487 ("Take your pill. Rest." with the two pictures) is now refused. Add,
   directly before `else if (r.grade === "OUTSIDE")`:
   ```js
    else if (r.id === "a487") check("ruled 2026-12-26 (finding H: a pill is a figure): " + name, same(got, ["F"]), JSON.stringify(got));
   ```
9. `tests/review5_voice_whole_1267.js`, the mixed strings. Above `function fuzz(n)` add (written by hand, not R.figure):
   ```js
   // ruled 2026-12-26 (finding H): the same picture twice in a row is a figure
   var TWICE = /(\ud83d\ude42|\u26a0\ufe0f|\u2764)[ \t\u00a0]{0,8}\1/;
   ```
   and on line 131 `fig = m.fig || spelt;` becomes `fig = m.fig || spelt || TWICE.test(m.t);`.
10. `tests/review6_voice_whole_1267.js`, the same. Above `function fuzz(n)`:
    ```js
    // ruled 2026-12-26 (finding H): the same picture twice in a row is a figure
    var TWICE = /(\u25cf|\u2713|\u2717|\u26a0\ufe0f|\ud83d\ude00|\ud83d\udc4d\ud83c\udffd|\u2764\ufe0f|\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67|\ud83c\uddeb\ud83c\uddf7)[ \t\u00a0]{0,8}\1/;
    ```
    and on line 192 `if (m.fig)` becomes `if (m.fig || TWICE.test(m.t))`. Review 7 uses this `fuzz(700)`; no such pair falls
    in its first 700.
    Checked against the seeds: in each file two strings with no figure hold such a pair, as the trial found.
11. `tests/fixtures/split_assist_chat/old_1.24.67.json`: no change (no message to a model should move).
12. `tests/fixtures/foreman_probe.json`: see (b).
