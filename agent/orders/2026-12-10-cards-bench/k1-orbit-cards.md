# k1. The orbit and escape cards that fit the question

The lead's order of 2026-12-10 (second job of the day). It is sub-lead s1's order O2 of the job before, as written
then and never built, with the lead's additions at the end. Prompt side only: cards and their `when`s. No check of a
reply, no reader.

## O2. Recipe cards for one orbit that fit the question
Rows: **orbit-speed-b** (prompt side), **escape** (prompt side)

### Root cause (prompt)
`A.match` (ASSIST_CORE) gives cards from `Lantern.assistCards`. Checked with `t5.js`:

- **"How fast does a satellite travel in a circular orbit 400 km above the Earth, in m/s?"** is given only `hohmann-dv-alt`:
  ```
  =HOHMANN(CONVERT({alt_km}+6371,"km","m"),CONVERT({r2_km},"km","m"))   -> m/s total
  ```
  That is a transfer card for a question about one orbit. Its `when` in AI_RECIPES (line 26231) is `DV.test(q) && heightsIn(q) === 1`. `DV = /delta[- ]?v|\bdv\b|velocity|\bspeed\b|\bburns?\b|m\/s/` matches any speed in m/s, and the card does not test `TRANSFER` (`hohmann-dv-alts` likewise).
  - No card has `ORBITV` at a height, so the model invented `CONVERT(400,"km","m")+6371`.
- **"What is the escape velocity from the surface of the Earth?"** is given `planet-escape` and `escape-v`.
  - escape-v's blank (alt_km) is a number the question does not have. Its "(0 for the ground)" was blended into PLANET (see O1).
  - The reverse holds too: **"...from Earth at 500 km altitude, in m/s?"** is given `planet-escape`, the surface value, beside `escape-v`.
- This is the 1.24.5 lesson: give the card whose blanks are what the question has.

### owns
- **AI_RECIPES** (about 15,500 characters): change the `when` of `hohmann-dv-alt` and `hohmann-dv-alts`; add an `orbit-speed` card beside `hohmann-alt`.
- **ASSIST_CARDS** (about 14,100 characters): change the `when` of `escape-v`.
- **PLANET_DATA** (about 7,300 characters): change the `when` of `planet-escape`.

Alternative: the new card could be pushed from a new tiny module instead, but the three `when` edits still need these modules. All three are small edits. By your rule that is **hard** (modules over 10k), though the change is a few lines in each.

### Behaviour
- `hohmann-dv-alt` and `hohmann-dv-alts`: add `&& (TRANSFER.test(q) || /delta[- ]?v|\bdv\b|\bburns?\b|\braise\b|\bfrom\b[\s\S]*\bto\b/.test(q))`.
- A new card `orbit-speed`:
  - ask: "How fast does a satellite go in a circular orbit at a given height above Earth?"
  - kw: `["orbit","satellite","speed","fast","velocity","altitude","iss"]`
  - when: `/how fast|\bspeed\b|velocity/` AND `/orbit|satellite|\biss\b|space station/` AND `heightsIn(q) === 1` AND NOT `TRANSFER`, NOT `/escape/`, NOT `OTHER_BODY` (as orbit-period uses it), NOT `/km\s*\/\s*[hs]|\bkph\b|\bmph\b|miles|km per/` (its line is in m/s, and a card that nearly fits is copied as it stands)
  - pre: "Circular orbit around Earth: the recipe adds Earth's radius, 6371 km, to the height."
  - slot: `alt_km` (km)
  - compose: `=ORBITV(CONVERT({alt_km}+6371,"km","m"))`
  - out: "m/s"
- `escape-v`: add a test that the question has a number (`/\d/`). With no height it is not shown, and `planet-escape` alone is.
- `planet-escape`: add a test that the question has no height or altitude, `/\d\s*(km|kilomet|miles?|m)\b/` (for example by adding `(?![\s\S]*\d\s*(?:km|kilomet\w*|miles?)\b)` to its regex).

### Must NOT change
- `orbit-period`, `geo-altitude` and the Hohmann transfer-time cards.
- `planet-orbit` (other bodies).
- "How much delta-v does a Hohmann transfer from a 300 km orbit to geostationary radius 42164 km need?", which still gets `hohmann-dv-alt`.

### Acceptance check (`L.assist.match(q).map(c => c.id)`)

| question | expected ids |
|---|---|
| orbit-speed-b | `["orbit-speed"]` |
| "What is the escape velocity from the surface of the Earth?" | `["planet-escape"]` |
| "What is the escape velocity from Earth at 500 km altitude, in m/s?" | `["escape-v"]` |
| "How much delta-v does a Hohmann transfer from a 300 km orbit to geostationary radius 42164 km need?" | contains `hohmann-dv-alt` |
| "How fast does the ISS travel at 420 km altitude, in km/h?" | not `orbit-speed`, not `hohmann-dv-alt` |
| "How fast does a satellite orbit 400 km above Mars?" | not `orbit-speed` |
| "What is the escape velocity from Mars, in m/s?" | still `planet-escape` |

- `A.buildPrompt(q, A.match(q))` for orbit-speed-b contains `=ORBITV(CONVERT({alt_km}+6371,"km","m"))`.
- Run the existing `tests/other_body_gm.js`, `tests/jul20_assist_astro.js` and `tests/small_models.js` unchanged.

Does this add a rule that reads, mends or fills? No: these are cards' `when`s. It is still worth one reviewer pass on wordings: "orbital velocity", "how quickly", "a 400 km orbit".

---

## The lead's additions

- The lead's test is `tests/cards_orbit.js` (run it with `LANTERN_SRC=<your candidate> node tests/cards_orbit.js`
  from a scratch copy of the repository). It also holds every bench question of sets A and B against what
  `Lantern.assist.match` gave on the untouched 1.24.53 (`tests/fixtures/cards_match_1.24.53.json`): a question's
  cards may differ only by the five cards of this order (`orbit-speed`, `hohmann-dv-alt`, `hohmann-dv-alts`,
  `escape-v`, `planet-escape`) and by the `travel-time` cards another order adds.
- The new card `orbit-speed` must be on a shelf of the catalog (`tests/catalog_1238.js`: "every recipe card is on a
  shelf"). LIBRARY_CATALOG is NOT yours: another order (k4) puts it on a shelf after yours has landed. Expect that
  one suite to fail on your candidate for that reason alone, and say so in your report.
- Do not use `Lantern.assistCards` ids other than the one named: the catalog order is written against `orbit-speed`.
- A list of words to be silent on is the form that failed three reviews in the job before
  (`agent/reports/2026-12-10-1.24.53.md`). Where the O2 text above gives such a list for `orbit-speed` (the units it
  cannot be said in), keep the card to the questions it is sure of: one height, Earth, a speed asked, and either
  no unit asked or metres a second.
- AI_ORBIT_UNITS (an empty stub left by the job before) is not yours and stays as it is.
- In your report: the acceptance table as you measured it, and `A.match` for these, as found (the lead reads them,
  they are not pass or fail): "What is the orbital velocity at 400 km?", "How quickly does a satellite 400 km up
  move?", "How fast is the ISS going?", "What speed does a satellite need to stay in a 400 km orbit?",
  "What is Earth's escape velocity?", "How fast must a rocket go to escape Earth from 300 km up?".
