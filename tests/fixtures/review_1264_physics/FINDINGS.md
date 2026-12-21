# Review of order p1 (PHYSICS_REL relativistic KE, 1.25.0), 2026-12-20

Reviewer: an agent that did not write the change and had not seen it written.
Replay: `node tests/review_physics_1264.js` (plain node, about 2 s). Old build compared: `4cacfe6` (1.24.63).

## Inputs

- `ke_cases.json`: 275 cases from `gen_phys.py` beside it: 140 KE (masses log-uniform 1e-30..1e30 kg;
  speeds 1e-6 m/s..0.999999c, with 0.5c, 0.9c, 0.99c ... 0.999999c, and ten everyday ones), 60 speed-from-KE,
  60 mass-from-KE, 15 edges (v = 0, v = c, v > c, negative v, m = 0, KE = 0, negative KE, KE far beyond any
  physical case). Expected: Python `decimal` at 60 digits on the exact double inputs, KE = (gamma - 1) m c^2,
  c = 299792458; tolerance 1e-9 relative.
- On every KE case the replay also runs KE -> speed and KE -> mass and compares with RELKE.
- `other_formulas_1.24.63.json`: 125 solves of gamma, time dilation, E = mc^2, momentum and length contraction,
  recorded on 1.24.63; the new build must give exactly the same.
- Ten uses of the tile itself (Relativity, Relativistic KE, boxes typed, Calculate).

## Results (new build)

- 410 inputs: 3 wrong today (marked `fault`); 139 checks wrong on 1.24.63.
- Changed and right: 133 KE / speed / mass cases and 5 tile uses (1 kg at 1 m/s: 0.5 J, was 0; 1200 kg at
  25 m/s: 375000 J, was 383162.378087; 375000 J and 1200 kg: 25 m/s, was 25.270615; 0.5 J at 1 m/s: 1 kg, was
  "Fill the other boxes"); -1000 m/s now equals +1000 m/s; KE = -1 J now gives no speed (was 0).
- Every round trip within 1e-9; every value equals RELKE; 0.5c..0.999999c within 1e-9 as before.
- The other relativity formulas: all 125 unchanged.
- The tile at c and above c says "speed must be below the speed of light": true.

## Faults (changed and wrong, none of physical size)

1. `KE = 1e170 J, m = 1e-30 kg`, and `KE = 1e300 J, m = 1 kg`: speed Infinity (the card would say "speed must be
   below the speed of light"); it is c to the digits a double has, as 1.24.63 gave. `k * (k + 2)` overflows when
   k > 1.3e154. Mend: `Math.sqrt(k) * Math.sqrt(k + 2) / (k + 1)`.
2. `KE = -3 m c^2` (any KE below -2 m c^2): a speed of -259627884 m/s is given (1.24.63 gave +259627884, also
   wrong). A negative kinetic energy has no speed; KE from -2 m c^2 to 0 already gives none. Mend: no answer when
   KE < 0.

## Noted, not counted

- Mass from 10 J at v = 0 says "speed must be below the speed of light", which is not why (no mass has energy at
  rest); as in 1.24.63.
- Above 0.999999c the error grows from 1 - v^2/c^2 (3.7e-9 relative at 0.999999999c), in every formula of the module, as
  before; the brief's range stops at 0.999999c.
