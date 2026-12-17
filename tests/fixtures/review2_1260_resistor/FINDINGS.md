# resistor2: the base-resistor sentence ("resistor R1: Lantern adds Q1's base resistor itself -- leave it out")

564 inputs (gen.js -> inputs.json; truth set by hand rules before running): 286 base, 253 not, 25 ambiguous.
replay.js <repo> runs each against the candidate and 1.24.59 (base.inner.html), with the question set as pr.question.

- Sentence sent 341 times. (b) never failed: in every case deleting the line left no resistor problem, left the other
  problems as they were, and the built circuit had a base resistor on that transistor.
- No other difference from 1.24.59 (problems, added, changed) on any input.
- HARMFUL (a), 141 inputs:
  1. 77: MOSFETs not caught by /fet|mos|igbt|pnp|darl|gate|\bir[flz]\d/: 2N7000, BS170, AO3400, Si2302, FQP30N06L,
     STP55NF06, "N-ch", "logic-level N-channel", and IRLZ44N (the regex needs IR[FLZ]+digit; IRLZ44N has IRLZ4),
     quoted or unquoted on the transistor line. The gate resistor (100 ohm) or gate pull-down (10k) is told
     "Lantern adds Q1's base resistor itself".
  2. 43: the resistor's quoted label says what it is and the word check skips quoted text:
     "10k pull-down", "10k pullup", "10k base-emitter", "10k base to ground", "100 ohm emitter", "0.1 ohm sense",
     "100 ohm gate", "1k collector", "330 ohm LED", "220 ohm for the LED", and quoted extra words (Q1 "to GND",
     Q1 "(pull-down)", "pull-down" Q1). Unquoted, the same words are rejected.
  3. 6: values no base resistor has: "0.1 ohm", "0.22 ohm", "1 ohm" on Q1 alone (Lantern's own base resistor is
     220 ohm to 10k).
  4. 15: two resistors naming the same transistor (resistor R1 "1k" P1 Q1 + resistor R2 "10k" Q1, a base pull-down /
     divider leg): BOTH are told they are Q1's base resistor; at most one is. No check that one resistor alone names it.
- Ambiguous inputs that got the sentence (not counted): 24 ("10 ohm", "47 ohm", "100k", "1M" on Q1 alone; R1 of the
  pairs; "220 ohm" on a transistor switching an LED).
- Safe misses: 140 base resistors kept the old message (from/to/between/series words, bare 470 or 1000, resistor
  written "resistor Q1 R1 ...", Darlington/PNP labels, a driver Lantern found itself, a load added from the question,
  two loads on one transistor). 112 non-base resistors correctly kept the old message.
