# Checks of orders u1, u2, u3: what the lead wires in (written 2026-12-26, before the modules)

## (a) tests/run_all.js

Add at the end of the `steps` array, after the `review7_voice_cuts_1267.js` entry and before the
`// Not in npm test:` comment:

```js
  ["(1.24.68, order u1) A note and a practice question on a lesson, and what sources it lists: 42 listed, farm_manure in its text, 268 none; saved at each key, never over another's row or a group that cannot be read; search index, lessons and tiles unmoved", "node", ["tests/lesson_notes_1268.js"], /ALL LESSON NOTES CHECKS PASS/, 600000],
  ["(1.24.68, order u2) Saved lessons in Flashcards: find, open, remove, a deck made from the questions; a person's words as letters; when the next card is due", "node", ["tests/lesson_saved_1268.js"], /ALL LESSON SAVED CHECKS PASS/, 600000],
  ["(1.24.68, order u3) Chosen lessons as one page to give away: all 311 read back character for character, each with the sources it lists, nothing of a person's", "node", ["tests/lesson_pack_1268.js"], /ALL LESSON PACK CHECKS PASS/, 600000],
```

`tests/lesson_study_1268_shared.js` is shared by the three and is not a suite.

The fourth line, only once `tests/browser/lesson_notes_1268.py` exists (NOT written by the check-writer):

```js
  ["(1.24.68) ...and in Chromium: a note typed by hand is there after a reload, 360 px, print, a deck, the saved page opened from a file", "python3", ["tests/browser/lesson_notes_1268.py"], /ALL LESSON NOTES BROWSER CHECKS PASS/, 600000],
```

If u3 is dropped, leave its line and file out (the other two suites pass without LESSON_PACK).

## (b) foreman.probe.js

Paste just before the final `return out;` (after the `voice` section):

```js
  // (1.24.68) lesson_notes: orders u1 (LESSON_NOTES), u2 (CARDS' hook, LESSON_SAVED) and u3 (LESSON_PACK) of 2026-12-26
  // (tests/lesson_notes_1268.js, lesson_saved_1268.js, lesson_pack_1268.js; agent/orders/2026-12-26-study). The notes,
  // the decks and the hash are borrowed and put back. Names, counts and booleans only.
  await section('lesson_notes', async () => {
    const tools = L.lessonTools || [];
    if (!L.lessonNotes || !tools.some((t) => t && t.id === 'notes')) return notBuilt('lesson_notes');
    const K = 'study.lessons', was = location.hash;
    const keep = [K, 'cards.decks'].map((k) => [k, localStorage.getItem('lantern.' + k)]);
    const disk = (k) => JSON.parse(localStorage.getItem('lantern.' + k) || 'null');
    const r = { tool: null, sources: null, kept: null, hook: null, list: null, deck: null, pack: null };
    const mine = [];
    try {
      localStorage.removeItem('lantern.' + K); localStorage.setItem('lantern.cards.decks', '{}');
      L.mathLessons.open('farm_soil');
      const ov = document.querySelector('.lesson-overlay');
      const names = Array.prototype.map.call(ov.querySelectorAll('.guide-head button'), (b) => b.textContent);
      r.tool = names.join(); Array.prototype.filter.call(ov.querySelectorAll('.guide-head button'), (b) => b.textContent === 'Close')[0].click();
      const n = { listed: 0, text: 0, none: 0 };
      L.mathLessons.list().forEach((l) => { n[L.lessonNotes.source(l.key).kind]++; });
      r.sources = n.listed + '/' + n.text + '/' + n.none;
      const put = L.lessonNotes.put('farm_soil', { note: 'goats', question: 'q', answer: 'a' });
      r.kept = put + ' ' + ((disk(K) || [])[0] || {}).note;
      const t = L.cardLibraryTools = L.cardLibraryTools || [];
      let given = null;
      const fn = (d) => { given = d; };
      t.push(fn); mine.push(fn);
      location.hash = 'cards'; await sleep(200);
      const list = document.querySelector('main > .list');
      r.hook = !!(given && list && given.parentNode === list.parentNode && (list.compareDocumentPosition(given) & 4));
      const box = document.querySelector('details.ln-saved');
      r.list = box ? box.querySelector('summary').textContent : null;
      const make = box && box.querySelector('button.ln-deck');
      if (make) { make.click(); await sleep(200); }
      r.deck = Object.values(disk('cards.decks') || {}).reduce((s, d) => s + (d.cards || []).length, 0);
      if (L.lessonPack) {
        const d = new DOMParser().parseFromString(L.lessonPack.html(['health_ors', 'farm_manure', 'farm_soil']), 'text/html');
        r.pack = d.querySelectorAll('section').length + ' ' + d.querySelectorAll('p.source').length;
      }
    } finally {
      mine.forEach((fn) => { const i = L.cardLibraryTools.indexOf(fn); if (i >= 0) L.cardLibraryTools.splice(i, 1); });
      keep.forEach(([k, v]) => { if (v === null) localStorage.removeItem('lantern.' + k); else localStorage.setItem('lantern.' + k, v); });
      Array.prototype.forEach.call(document.querySelectorAll('.lesson-overlay'), (o) => o.parentNode.removeChild(o));
      location.hash = was; await sleep(150);
    }
    held(r.tool === 'Print,Notes,Close', 'the head of a lesson: ' + r.tool);
    held(r.sources === '42/1/268', 'lessons listed, named in their text, with no source: ' + r.sources);
    held(r.kept === 'saved goats', 'a note put and on the disk: ' + r.kept);
    held(r.hook === true, 'Flashcards gives a tool its place after the decks');
    held(r.list === 'Saved lessons (1)', 'Saved lessons in Flashcards: ' + r.list);
    held(r.deck === 1, 'cards in a deck made of one question: ' + r.deck);
    held(r.pack === '3 2', 'a page of three lessons, sections and source lines: ' + r.pack);
    return r;
  });
```

And to the header comment, above the closing `//` line:

```js
// lesson_notes (1.24.68: Notes in a lesson's head, the sources count, a note kept, saved lessons in Flashcards, a page of lessons).
```

`expect.probeChanges` is `["lesson_notes"]`. If u3 is dropped, `r.pack` stays null: take its `held` line out.
After integration, run `node tests/foreman_probe.js --keep`.

## (c) Existing tests and recorded results that will need changing

| file | line | old | new |
|---|---|---|---|
| tests/health.js | 65 | `join("\|") === "Print\|Close") withPrint++;` | `join("\|") === "Print\|Notes\|Close") withPrint++;` |
| tests/health.js | 68 | `"every topic opens its lesson, with Print and Close"` | `"every topic opens its lesson, with Print, Notes and Close"` |
| tests/health.js | 373 | `"LESSON_PRINT", "HEALTH_CHAT",` | `"LESSON_PRINT", "LESSON_NOTES", "HEALTH_CHAT",` |
| tests/health.js | 378 | `"...without LESSON_PRINT a lesson has Close only; ...` | `"...without LESSON_PRINT and LESSON_NOTES a lesson has Close only; ...` |
| tests/browser/health_e2e.py | 82 | `!= ["Print", "Close"]:` | `!= ["Print", "Notes", "Close"]:` |
| tests/browser/farming_e2e.py | 52 | `!= ["Print", "Close"]:` | `!= ["Print", "Notes", "Close"]:` |
| tests/browser/food_e2e.py | 113 | `!= ["Print", "Close"]:` | `!= ["Print", "Notes", "Close"]:` |
| tests/browser/repair_e2e.py | 50 | `!= ["Print", "Close"]:` | `!= ["Print", "Notes", "Close"]:` |
| tests/fixtures/foreman_probe.json | (new key) | no `lesson_notes` | written by `node tests/foreman_probe.js --keep`; no other key should move |

Found by searching `tests/`; `npm test` was not run.

## Not in the node suites

- The browser checks of study-checks.md: keys typed and a real reload; 360 x 640 layout and no sideways scroll;
  `emulate_media(print)` (the node suite only reads the style rule); the panel's body scrolled to its top; the saved
  file opening from `file://` with no request.
- A composed letter (IME), two real windows: for the reviewer.

## What the node suites hold the workers to beyond the order's words

- u1: the three fields have real `label`s; the module's style text names `.ln-`, `16px`, a `min-height` of 40 to 49px,
  and `@media print` with `.ln-panel{display:none !important}`.
- u3: `p.source` is the last element of its section, and the lesson's `h2` the first.
- u3: keys such as `constructor` are not tried: `Lantern.mathLessons.get("constructor")` answers today with an object
  (MATH_LESSONS looks up a plain `{}`). Seen by reading, not of these orders.
- The shared helper holds the 311 lessons and the tile order to 1.24.67 by hash. A later, meant change updates them.
