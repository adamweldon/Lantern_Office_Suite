# k4. The new recipe cards on a shelf of the catalog

The lead's order of 2026-12-10. It follows k1 and k2 (it is in the wave after them).

## What is wanted

`tests/catalog_1238.js` holds that every recipe card in `Lantern.assistCards` is on a shelf of the catalog
(LIBRARY_CATALOG, a shelf's `recipes` list). Orders k1 and k2 added cards: `orbit-speed` (k1), and the cards whose
ids start with `travel-time` (k2; read their exact ids from `Lantern.assistCards` in the page as it stands for your
wave, or from the lead's message).

## owns

**LIBRARY_CATALOG** only.

## Behaviour

- `orbit-speed` goes on the shelf that holds `orbit-period` and the other orbit cards.
- The `travel-time` cards go on the shelf that holds `trip-fuel` (4.1 today), or the shelf where a person would
  look for speed, distance and time if there is a better one: say which and why.
- Then the surety counts are recalculated the way the job before did it for `amps-watts` (1.24.53: "`amps-watts`
  added to shelf 7.1 in LIBRARY_CATALOG and the surety counts recalculated with `tools/calibrate_catalog.js`"):
  read that tool's header, run it on your candidate in a scratch copy of the repository, and put what it gives
  into the module. Change nothing else of the catalog.

## Acceptance check

In a scratch copy of the repository with your candidate copied over `src/lantern.inner.html`:
`node tests/catalog_1238.js` ends with its PASS line, and so does every other suite in `tests/run_all.js` whose
name or file mentions the catalog (`grep -n -i catalog tests/run_all.js`). Say in your report which you ran and
how each ended.

ES5 only; no quote character inside a regex literal; non-ASCII as \uXXXX escapes.
