# resistor -- review of order t1 (a resistor on a transistor's line: "Lantern adds Qn's base resistor itself ... leave it out")

333 blocks of my own (gen.js -> inputs.json), run on the candidate and on the untouched 1.24.59 (base.inner.html) by
`node replay.js <repo>`. Candidate result: 80 cases wrong (harmful by the brief), 0 safe misses, 7 pre-existing notes.

## Harmful 1 -- not a base resistor, called one and deleted (74 cases)
The rule fires on ANY unused resistor whose line names a declared transistor, whatever else the line says. Every one of my
74 non-base resistors got the new message, word for word: "resistor R2: Lantern adds Q1's base resistor itself and sizes
it for the load Q1 switches -- leave it out". Lantern puts nothing in their place.
- base pull-down (24): `resistor R2 "10k ohm" Q1 pulldown` (parse even sets it.a.pull = "down"), `... Q1 GND`, `... Q1 0V`,
  `resistor R2 "100k" pull-down Q1` -- 12 of these sit beside a real base resistor R1, so BOTH are told they are Q1's base resistor.
- MOSFET gate pull-down (6): `transistor Q1 "IRLZ44N MOSFET" K1 P1` + `resistor R2 "10k ohm" Q1 GND gate`.
- emitter (12) `resistor R2 "10 ohm" Q1 emitter`; sense (12) `resistor R2 "0.1 ohm" Q1 sense`, `"0.5 ohm" Q1 GND`;
  collector/series with the load (12) `resistor R2 "10 ohm" Q1 M1`, `"22 ohm" L1 Q1`; pull-up (6) `resistor R2 "1k ohm" Q1 pullup`.
- between two transistors (2): `resistor R3 "1k ohm" Q1 Q2` -> "Lantern adds Q1's base resistor" (Q2's drive is lost).
On 1.24.59 these got "name the part it is in series with" (also a dead end for a non-LED), but not an untrue statement
and not an order to delete. A guard that would have kept the old message: the line names a load/GND/0V/+/another
transistor, or a pull/emitter/sense/gate word, or a value under ~100 ohm.

## Harmful 2 -- "Lantern adds Q1's base resistor" when it does not (6 cases)
- The resistor is the only line naming the pin (no `pin P1` line, or the transistor line has no pin):
  `relay K1 "12 V coil"`, `transistor Q1 K1`, `resistor R1 "1k ohm" P1 Q1` -- the only problem is the new message; P1 is
  added from R1's line. Left out as told, the block is refused: "Q1 needs something driving its base ..." and "transistor
  Q1 switches nothing". No base resistor is drawn. (2 cases; P1 and P2 variants.) The line to write is
  `transistor Q1 K1 P1`, which the message does not give.
- Q1 switches nothing / has no driver (4 cases: `transistor Q1 P1`, `transistor Q1 X9 P1`, two free pins): the message
  says Lantern adds and sizes "for the load Q1 switches" while Q1 has no branch; the block's other problems do give the fix.

## (3) and (4)
No other message differs from 1.24.59 in any of the 333 blocks (resistors on a transistor excepted); no block flips
between accepted and refused.

## Pre-existing (same on 1.24.59, not counted)
- current() does not read watts: a lamp "24 V 10 W" or "12 V 5 W" (~417 mA) gets a base resistor sized for 100 mA
  (390 ohm from 5 V = 11 mA base; 1k from 12 V via a switch). The new message now asserts it is "sized for the load".
- One transistor on two loads: the drawing check (verify) refuses the block.

## Right where it is right
121 real base resistors (Q1 alone, P1 Q1, Q1 P1, `res`, lower-case q1, "base" word, no value, 3.3 V pins, switch-driven,
two transistors, the transistor written twice, T1/Q12 ids): with the line left out Lantern draws a base resistor for that
transistor, E12, under 20 mA from a pin, and no new problem appears.
