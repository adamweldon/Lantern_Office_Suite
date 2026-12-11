# k6. The catalog names a shelf where it did before

The lead's order of 2026-12-10, after k5 (second foreman job).

## What was seen

With the twelve travel-time cards all on shelf 4.1 (k4), the catalog stopped naming a shelf for questions it
named one for on 1.24.53: "How many level teaspoons of salt go into 3 litres of ORS?" ("most likely shelf 6.1"
became no shelf), the sugar question, "What is oral rehydration solution made of?", "What is the escape velocity
from the surface of the Earth?" and the Hohmann time to the Moon's distance (5.2). And two questions that had
"shelf 4.2 ... opened for you" (26 miles at 40 km/h; 10 miles at 20 km/h) lost it. Traced (a reading, to be
confirmed by you): those two labelled questions now get a travel-time card on 4.1 beside unit-convert on 4.2, are
counted as missed, and the surety of every question with two cards fell (card-many 9 of 11 became 9 of 13) below
what lets the catalog name a shelf.

## owns

**LIBRARY_CATALOG** only.

## Behaviour

- The four travel-time cards that convert between miles and kilometres (`travel-time-mi-kmh-h`,
  `travel-time-mi-kmh-min`, `travel-time-km-mph-h`, `travel-time-km-mph-min`) go on the shelf that holds
  `unit-convert` (4.2 today): they are a conversion of units as much as a division. The other eight stay on 4.1.
- Then the surety counts are recalculated with `node tools/calibrate_catalog.js --write` on your candidate in a
  scratch copy, and its one `var SURETY` line carried into the module. Never typed by hand.
- If that does not bring the five sentences back, do NOT bend anything else: report what the tool printed and
  which labelled questions are counted as missed, and stop.

## Acceptance check

In a scratch copy with your candidate over `src/lantern.inner.html`:
- `node tests/catalog_1238.js` passes;
- `node tests/fixtures/split_assist_chat/split_assist_chat.js src/lantern.inner.html tests/fixtures/split_assist_chat/old_1.24.53.json`:
  its `system.library` items for the five questions above are as on 1.24.53. A reader's own copy of that script,
  which prints every difference in words between two pages, is /tmp/chatdiff/diff.js (read its top for how it is
  run; the old page is /tmp/chatdiff/old.html): give the list of `system.library` items that still differ, each
  with the question and the two opening sentences.

ES5 only; non-ASCII as \uXXXX escapes (patch with a script).
