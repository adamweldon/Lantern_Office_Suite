# Sub-lead s3: orders for make-parallel-ohm-b, make-shore-sunset, make-sunset-house, make-power-wheel

Read and replayed against src/lantern.inner.html of wip-2026-12-10-9b-rows (1.24.52 code) with the harness in
this folder (`replay.js` boots the page in jsdom the way tests/bench_1268.js does; `t1.js` .. `t5.js` are the
tries quoted below). The 9B's set A run is `train/runs/lantern-bench-202612101326.json`, its set B run
`tests/fixtures/lantern-bench-202612101811-setb-9B.json`. `collect.py` gathers every reply to a question id
from tests/fixtures and train/runs (`par.txt`, `wheel.txt` are its output).

Four rows, three orders (plus one optional). No two own the same module.

| # | Order | Owns | Size | Rows |
|---|-------|------|------|------|
| 1 | Parallel loads: the open circuit goes back with the wire lines | new AI_SCHEMATIC_PARALLEL | small, reads/sends back: reviewer | make-parallel-ohm-b |
| 2 | Sunset sky: "change that line to", and a sky Lantern asked for kept over the day sky that hides it | AI_DRAW (one string) + new AI_SUNSET_SKY | small, mends: reviewer | make-shore-sunset |
| 3 | Power wheel: a part named Power / Voltage / Current / Resistance is the P / V / I / R part | AI_WHEEL_CHECK | small, reads: reviewer | make-power-wheel |
| 4 (optional) | A roof drawn on its point | new AI_ROOF_CHECK | small, reads: reviewer | (make-sunset-house: not to pass it) |

make-sunset-house is left failing (see the end).

---

## Order 3. Power wheel: a part named by its quantity's word is that letter's part

**Row.** make-power-wheel (set A, the 9B; the same reply in two runs: 202612101326 and the director's rows).

```
MAKE WHEEL: Ohm's Law Power Wheel
Power: P = V * I | P = I^2 * R | P = V^2 / R fill red
Voltage: V = I * R | V = P / I | V = sqrt(P * R) fill blue
Current: I = V / R | I = P / V | I = sqrt(P / R) fill green
Resistance: R = V / I | R = P / I^2 | R = V^2 / P fill orange
note Use these formulas to find any variable if you know the other two
END
```

Every formula is right and in its part; Lantern built it with no problem ("4 parts, 12 items") and the picture
is a right lesson wheel. The grade said "no part for P, V, I, R".

**Root cause.**
- The guide (AI_WHEEL `prompt`): `<part>: <item> | <item> | <item>` and "For a formula wheel, put each formula
  in the part of the letter it works out"; its only example names parts by words (`Spring: March | April |
  May fill green`). So a part named "Power" is what the guide leads to.
- The bench check in AI_WHEEL_CHECK (line ~41573) counts a part for c only when its name starts with the
  letter as a word: `new RegExp("^" + c + "\\b", "i").test(x.name) || (c === "V" && /^E\b/i.test(x.name))`.
- The same module's `big(name)` (`/^([A-Za-z]{1,2})(\s|$)/`) gives "" for "Power", so for word-named parts
  Lantern's own check is half off: "I = P / V" put in the Power part is not said to belong in Current (t3.js:
  `bad word-named` gets only the "twice" problem; the same wheel with letter names also gets "“I = P / V” is
  in the P part, but it works out I: put it in the I part"), and a wrong formula there gets no "write the ...
  part’s items as" line.
- What others wrote: the 35B and the passing 4B/2B rows name the parts `P:`, `V:`, `I:`, `R:`; 2B rows in
  1.24.38 and 1252 wrote `Power: P = V*I | I = P/V | V = P/I` (word names with mixed letters) and were
  questioned for formulas written twice.

**Owns.** **AI_WHEEL_CHECK** (9,353 characters). No new hook needed.

**Behaviour wanted.**
- `big(name)` also gives the letter for a name that is the quantity's word, alone or with its letter or unit
  after it in brackets or after a space: power / watts -> P; voltage / volts / potential difference / emf ->
  V; current / amps / amperes / amperage -> I; resistance / ohms -> R ("Power", "Power (P)", "Voltage V",
  "Current (amps)"). Not when another part of the same wheel is already named by that letter (then the
  letter-named one owns it, as now). Not for longer names ("Power factor", "Current affairs").
- The make-power-wheel check counts a part for c when `big(x.name)` (or the existing test) gives c.
- With that, the existing misplacement check and the "write the <name> part’s items as: ..." mend run on
  word-named parts, with the part's own name in the sentence.

**Must NOT.**
- Change a wheel whose parts are named by letters (the 35B's and 4B's passing replies in train/runs and
  tests/fixtures: replay every make-power-wheel reply and keep each pass as it was).
- Touch a wheel that is not of formulas: "The year" (Spring...), a colour wheel, `Power: Wind | Solar | Hydro`
  (no "=" items: no problem); a mechanics wheel `Power: P = W / t | P = F * v` (letters not all Ohm's: only the
  misplacement check runs, and P is in its own part).

**Acceptance (`L.aiAct.build(reply, q)`, `L.aiBench.grade`).**
1. The 9B's reply: `made.ok`, `made.problems` empty, the grade passes.
2. The same with `I = P / V` in place of `P = I^2 * R` in the Power part: problems include exactly
   `“I = P / V” is in the Power part, but it works out I: put it in the Current part`.
3. The same with `P = V * R` in place of `P = V * I`: problems include
   `“P = V * R” is not right: with P = 36, V = 12, I = 3, R = 4 it gives 48, not 36` and
   `write the Power part’s items as: P = V * I | P = I^2 * R | P = V^2 / R`.
4. Letter-named ideal and the "The year" example: problems as before. `P: ... / Power: ...` in one wheel: the
   P part owns P, the "Power" part is not given a letter.

**Reads, mends or fills?** It reads (which part is which letter) and so changes what goes back: a reviewer
tries names of their own. **Small.**

---

