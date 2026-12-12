# tests/given_numbers.js: the rows round 2 (m2, AI_NUMBER_FROM) makes untrue, and rows to add

Run with the m2 candidate (scratch copy, first wave + this module): 11 failures, 120 passed. Every one of the 11 is
one of the rows below; nothing else in the test fails.

## Rows that are now untrue (name as the test prints it -> what it must say now)

1. `not questioned: PLANET's table: 1.625 for the Moon's gravity (=WEIGHT(70,1.625))`
   -> move to BACK: `{ "number-not-in-question": "the formula uses 1.625, which is not in the question; if the person did not give it, ask with NEED" }`.
   Why: PLANET's row for the Moon is GM 4.90e12, r 1.7374e6, so gm / r^2 = 1.62325: to 4 figures 1.623, not 1.625.
   (Round 2 wrote "1.625 for 1.6249"; the table does not give 1.6249.) The row that holds the planet look instead:
   `aiNumberFrom(1.623, "How much does a 70 kg person weigh on the Moon, in newtons?", "=WEIGHT(70,1.623)") -> {kind: "planet", what: "moon"}`.
2. `aiNumberFrom(1.625, "How much does a 70 kg person weigh on the Moon, in") -> {"kind":"planet","what":"moon"}`
   -> `null` (same reason), or change both numbers in the row to 1.623.
3. `solve: =WEIGHT(70,1.625) on the Moon is taken in one round`
   -> use `=WEIGHT(70,1.623)`, or turn it into "sent back once" for 1.625.
4. `not questioned: an earlier line typed out: 42157000 (=35786000+6371000 / =ORBITT(42157000)/3600)`
   -> move to BACK, as 1.24.54: `{ "invented-input": "ORBITT is given 42157000 for r, which is not in the question; if the person did not give it, ask with NEED", "number-not-in-question": "the formula uses 42157000, which is not in the question; if the person did not give it, ask with NEED" }`.
   Why: line 1 is made of 35786000 and 6371000; the question gives 35786 (km), not either.
5. `aiNumberFrom(42157000, "How long does one orbit take for a satellite 35786") -> {"kind":"line","what":"ANS1"}` -> `null`.
6. `not questioned: the card's hints for Mercury, and the Sun's GM (=PERIPREC(5.79e10,0.2056,1.32712e20)*206265)`
   -> `{ "number-not-in-question": "the formula uses 132712000000000000000, which is not in the question; if the person did not give it, ask with NEED" }`
   (the Sun is no longer added for a question that names Mercury only; 5.79e10 and 0.2056 stay explained by the card).
7. `not questioned: ATOMICMASS of an element the question names: 16 for O in H2O (=2*1.008+16)`
   -> as 1.24.54: `{ "number-not-in-question": "the formula uses 1.008, 16, which are not in the question; if the person did not give them, ask with NEED" }`.
8. `not questioned: ATOMICMASS: 16 for O in O2 (=2*16)`
   -> as 1.24.54: `{ "number-not-in-question": "the formula uses 16, which is not in the question; if the person did not give it, ask with NEED" }`.
9. `aiNumberFrom(16, "What is the molar mass of water, H2O?") -> {"kind":"element","what":"O"}` -> `null`.
10. `still sent back, naming only what came from nowhere: Mercury's figures for Venus (the Sun's GM is PLANET's)`
   -> `{ "invented-input": "PERIPREC is given 0.2056 for e, which is not in the question; if the person did not give it, ask with NEED", "number-not-in-question": "the formula uses 57900000000, 0.2056, 132712000000000000000, which are not in the question; if the person did not give them, ask with NEED" }`
   (= what 1.24.54 said; the Sun's GM is no longer explained on a Venus question).
11. `guard: every kept reply the two checks questioned on 1.24.54 is questioned word for word, but the three named`:
   two of the three EXCEPT entries go back to 1.24.54's message:
   - `train/runs/lantern-bench-202610281529.json|geo-period|first`: `{}` -> remove the entry (word for word as 1.24.54:
     `the formula uses 1436.06, ...`). Its line before is made of 35786, 6371000 and 60; the question gives only 35786.
   - `tests/fixtures/bench_run_1.24.31_2b.json|water-molar|reply`: remove the entry (1.24.54: `the formula uses 16, 18, which are not in the question; ...`).
   - `tests/fixtures/bench_run_1245_08b.json|rice-kg|first` stays as it is (8640 still named; 4320 is the line before, made of 18, 1200, 5 the question gives).
   Then the count becomes `exceptSeen === 1`, and the row's name "but the three named" -> "but the one named".
   The RIGHT rows (i) header comment and FROM's element row go with 7 to 9.

## Rows to add (each checked with the candidate)

FROM (aiNumberFrom), from the reviewer's fixture `tests/fixtures/review_number_from_1255.json` and round 2's text:

| x | question | reply | -> |
|---|---|---|---|
| 16 | What is the molar mass of oxygen gas, O2, in g/mol? | =2*16 | null (no element look) |
| 4 | How many moles of helium (He) are in 8 g? | =8/4 | null |
| 1.623 | How much does a 70 kg person weigh on the Moon, in newtons? | =WEIGHT(70,1.623) | planet moon |
| 1737 | How much would 3 Moon rocks cost at the souvenir shop? | =3*1737 | null (not typed alone as an argument; review n1) |
| 1737400 | How fast must something go to escape the Moon's surface? | =ESCV(1737400, 4.9028e12) | planet moon |
| 3389000 | What is the escape velocity from Mars? | =ESCV(3389000, 4.2828e13) | null (within 0.5 percent of 3389500, not exact to 4 figures: 3390000) |
| 3389500 | What is the escape velocity from Mars? | =ESCV(3389500, 1.32712e20) | planet mars |
| 1.32712e20 | What is the escape velocity from Mars? | =ESCV(3389500, 1.32712e20) | null (the Sun's GM on a planet's question; review n5) |
| 3389.5 | What is the radius of Mars in metres? | =CONVERT(3389.5,"km","m") | planet mars |
| 1.625 | How heavy is a 70 kg astronaut on Mars, compared with the Moon? | =WEIGHT(70,1.625) | null (two bodies; review n22) |
| 398600 | How long does a satellite take to circle Earth? | =ORBITT(CONVERT(398600+6371,"km","m"))/60 | null (review n28) |
| 6371000 | How long does a satellite 400 km up take to go round once, in minutes? | =ORBITT(6371000+400000)/60 | null (Earth not named) |
| 500 | How many hours will my battery run a 60 W light? | =1000/2 then =RUNTIME(500,60) | null (line not of the question's numbers; review n42) |
| 790 | Resistors of 100, 220 and 470 ohm in series carry 0.02 A. What voltage across them? | =RSERIES(100,220,470) then =VOLTS(0.02,790) | line ANS1 |
| 50 | What series reactance does an L-match need for a 200 ohm antenna? | =MATCHSER(200,50) | null (50 stands where x is, not z0; review n81) |
| 50 | What series reactance does an L-match need to match a 12.5 ohm resistive load to coax? | =MATCHSER(12.5,0,50) | default MATCHSER |
| 0.2056 | How much does Mercury's perihelion advance per orbit if its orbit had e = 0.3? | =PERIPREC(5.79e10,0.2056)*206265 | null (the question gives its own e; review n80) |
| 5.79e10 | (same question) | (same reply) | card mercury-precession |
| 5.79e10 | Mercury's perihelion advances 43 arcseconds a century. How much does Venus's advance per orbit? Its eccentricity is 0.0068. | =PERIPREC(5.79e10,0.0068)*206265 | null (two bodies named; review n17) |

BACK (still sent back, as 1.24.54), the reviewer's made-up numbers:
- `How much would 3 Moon rocks cost at the souvenir shop?` `=3*1737` -> `{ "number-not-in-question": "the formula uses 1737, which is not in the question; if the person did not give it, ask with NEED" }`
- `What series reactance does an L-match need for a 200 ohm antenna?` `=MATCHSER(200,50)` -> invented-input `MATCHSER is given 50 for x, ...` and number-not-in-question `the formula uses 50, ...` (as 1.24.54).
- `How many hours will my battery run a 60 W light?` `=1000/2` / `=RUNTIME(500,60)`: as 1.24.54 (take its message from a run of the untouched source).

Best: replay the whole fixture (`review_number_from_1255.json`): every `WRONG-let-through` pair is sent back again: 58 of
61 word for word or naming fewer honest numbers; pairs 5, 6, 7 (`=ESCV(3389500, 1.32712e20)` for Mars, the same
with the long form, `=ESCV(69911000, 1.32712e20)` for Jupiter) go back by number-not-in-question naming the made-up
Sun's GM only, and invented-input no longer speaks, because its one number (the body's own radius) is PLANET's,
as the test's NARROW row for Jupiter already holds. No pair is newly sent back.
