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

## Order 1. Parallel loads: the open circuit goes back with the wire lines for THIS circuit

**Row.** make-parallel-ohm-b (set B, the 9B, the director's screenshot). Both replies were the same block:

```
part V1 source "9 V" / R1 10 ohm / R2 15 ohm / R3 30 ohm / J1 J2 J3 junction
wire V1 J1; J1 R1; R1 J2; J2 R2; R2 J3; J3 R3; R3 J1; J1 J2; J2 J3; J3 J1
```

V1 has one wire (to J1). The resistors and junctions make a ring (each resistor also shorted by a J-J wire).
Lantern sent back, twice: "the circuit is not closed: there is no path from V1 through the parts and back to V1
(add the wire that returns to it)". No line to write. The model sent the same block again.

**Root cause.**
- The guide (AI_SCHEMATIC `prompt`, plus AI_SCHEMATIC_MORE's note lines) shows only a series example:
  `wire V1 R1 / wire R1 D1 / wire D1 V1`, and "wire <ID> <ID> one line per connection, in the order the
  current (or fluid) flows; close the loop". Nothing says how parts in parallel are written. The 9B
  invented junction rails and wired them wrong. (`prompts.txt` here has the whole prompt for the question.)
- The send-back is AI_SCHEMATIC `parseSchematic` (line ~33806):
  `"the circuit is not closed: there is no path from " + src.id + " through the parts and back to " + src.id + (back ? "; " + back : " (add the wire that returns to it)")`.
  `back` (the line to write) is found only for one ground or one part on one wire. Here every resistor and
  junction has two or more wires, so nothing is named.
- Lantern already has the right lines for a parallel question: AI_MAKE_LAYOUT's draw hook ("asked for in
  parallel, wired in series", line ~89951) sends back "wire each resistor across V1 on its own (wire V1 R1,
  wire R1 V1; wire V1 R2, wire R2 V1; ...)". It runs only on a closed circuit, because `schematic()` returns
  on parse problems before any hook (`if (sc.problems.length) return {problems, plan: null}`). In set A the
  9B's series ring got that sentence and the 9B then passed make-parallel-ohm with exactly those lines
  (train/runs/lantern-bench-202612101326.json). So the lines work when the model is given them.
- What models write when they pass: the 35B (1256, 1258 set B), the 9B (set A) and the passing 2B/4B rows all
  wrote `wire V1 R1 / wire R1 V1 / wire V1 R2 / wire R2 V1 / wire V1 R3 / wire R3 V1` (or the six in another
  order). Junction rails done right (`V1 J1; J1 R1..R3; R1..R3 J2; J2 V1`) also pass today (tried: `railsOK`).

**Owns.** A new module **AI_SCHEMATIC_PARALLEL** (about 3,500 to 4,500 characters), placed straight after
AI_SCHEMATIC_TOTAL (it then wraps the build the schematic parser sees; the hydraulic, pneumatic, control,
station and electronics wrappers sit outside it and still route their blocks first).
`// Depends: AI_SCHEMATIC (Lantern.aiSchematic.parse, SYN; the schematic action in Lantern.aiActions) -- feature-detected`.
Registration, the pattern AI_DRAW_CHECK uses on the drawing action (line ~40930):

```js
var act = (window.Lantern.aiActions || []).filter(function (a) { return a.id === "schematic"; })[0];
if (act && !act.parallelLines) {
  var build0 = act.build;
  act.build = function (block, ctx) { var r = build0.call(act, block, ctx); /* replace the one problem */ return r; };
  act.parallelLines = true;
}
```

and for the guide line, the promptFor chain the later modules already use (`var pfBefore = act.promptFor;
act.promptFor = function (q) { ... }` at ~35406, ~37215, ~40841); at this position `act.promptFor` is
undefined, so the base is `act.prompt`.

**Behaviour wanted.**

A. The send-back. In the wrapped build, when the result has a problem that begins
`the circuit is not closed: there is no path from <SRC>`, re-read the block with
`Lantern.aiSchematic.parse(block, question)` and replace THAT problem (only it; every other problem stays, in
its place) when ALL of these hold:
- the question has the word `parallel` and not `series`;
- the mode is electrical, there is exactly one battery or source, and `sc.loop` is false;
- every other part is either a junction or ground (written or implied) or a load of ONE type T
  (resistor, lamp, motor, capacitor, inductor, diode), 2 to 6 of them, and no other part (a switch, an
  ammeter, a voltmeter, a second type of load: leave the sentence as it is);
- the question names T (T itself or a word `Lantern.aiSchematic.SYN` maps to T: "bulbs" for lamp), as
  AI_SCHEMATIC's own `asked()` does.

The new problem, the lines last (what stands after a line to copy is copied with it, 1.24.6; a problem
ending in lines gets no full stop from fixText):

```
the circuit is not closed: no path goes from V1 through a resistor and back to V1. For resistors in parallel, wire each one across V1 on its own, with these wire lines in place of yours:
wire V1 R1
wire R1 V1
wire V1 R2
wire R2 V1
wire V1 R3
wire R3 V1
```

(T's name in the plural; the IDs as the model wrote them, in the order its part lines give them. Junctions are
not named: the parser already leaves a junction nothing is wired to out, and says so.)

B. The guide line (for the question that says parallel and not series only): after the line that starts
`wire <ID> <ID>` in the electrical schematic prompt, insert one line:
`Parts in parallel: each one wired across the source on its own, out and back: wire V1 R1, wire R1 V1, wire V1 R2, wire R2 V1`.
Nothing for any other question (keep the prompt short). If the director prefers to measure A alone first,
B can be left out of this version; A does not need it.

**Must NOT.**
- Change anything for a closed circuit: the passing replies above (`direct`, `railsOK` in t3.js) stay ok,
  and AI_MAKE_LAYOUT's closed-but-series sentence stays its own.
- Change the sentence for: a series question; a parallel question with a switch or meter in it
  ("a 12 V battery, a switch and two lamps in parallel": today's generic sentence stays); two kinds of load
  (LEDs each with a resistor); a single load; the ground cases of 1.24.34 (tests/bench_12*.js and the 1.24.34
  reviews hold them).
- Mend or add any wire itself: the block is already refused; this only says what to write.

**Acceptance (node, as the replay tests do: `L.aiAct.build(reply, q)`, `L.aiAct.fixText(made, q)`,
`L.aiBench.grade(item, reply, {made})`, `L.aiAct.prompt(q)`; items from `L.aiBench.questions("b")`).**
1. The 9B's reply (failed_rows.json, make-parallel-ohm-b, `reply`) with q of make-parallel-ohm-b:
   `made.problems.length === 1`, it matches `/^the circuit is not closed: no path goes from V1 through a resistor and back to V1\. For resistors in parallel, wire each one across V1 on its own, with these wire lines in place of yours:\nwire V1 R1\nwire R1 V1\nwire V1 R2\nwire R2 V1\nwire V1 R3\nwire R3 V1$/`; `fixText` holds those six lines.
2. That reply with its ten wire lines replaced by those six (part and note lines as written): `made.ok`, the
   grade passes, `plan.said` has "left out J1 (junction), J2 (junction), J3 (junction)" (tried in t5.js:
   passes today once the lines are in).
3. Rails with no return (`V1 J1; J1 R1; J1 R2; J1 R3; R1 J2; R2 J2; R3 J2`) and three one-ended wires
   (`V1 R1; V1 R2; V1 R3`): the same new sentence with the same six lines.
4. Two lamps: q "Draw two 6 V lamps in parallel with a 6 V battery.", `part B1 battery; part L1 lamp; part L2 lamp; wire B1 L1; wire L1 L2` -> `wire B1 L1 / wire L1 B1 / wire B1 L2 / wire L2 B1`, "For lamps in parallel".
5. Unchanged (byte for byte the old sentence or no problem): `railsOK`; `direct`; the switch-and-two-lamps
   block in t3.js (`lampsw`); the same 9B block under the question with "series" in place of "parallel";
   every fixture row of make-parallel-ohm / -b / make-parallel-lamps replayed (tests/fixtures/*, train/runs/*)
   keeps its pass/fail.
6. B: `L.aiAct.prompt(q)` for make-parallel-ohm-b has the new line exactly once, right after the `wire <ID> <ID>`
   line; for make-series-lamps (any set-A series question) and make-led-resistor it does not.

**Reads, mends or fills?** It sends back a line to write (rule 3): a reviewer who has not seen it should
write parallel questions and blocks of their own (right and wrong) and try to make it hand over lines that
would be a wrong circuit. **Small.**

---

