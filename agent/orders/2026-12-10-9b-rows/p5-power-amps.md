# Sub-lead s1: orders for the 9B rows on 1.24.52

Rows: escape, egg-dozens, orbit-speed-b, kettle-amps-b, miles-minutes-b, chat-calc-follow-up, letters-refrigerator.
I checked everything below against the current `src/lantern.inner.html` (wip-2026-12-10-9b-rows). The replay harnesses are in this folder:
- `h.js` and `t1.js` replay the A.solve path (tool and multi rows). Usage: `node t1.js "<q>" '["reply1","reply2"]'`. It prints every message sent and the result.
- `hc.js` replays the L.CHAT.converse path (chat and reason rows). It uses the fetch stub from bench_run14.js, so `Lantern.aiReplyReaders` apply.
- `t3.js`, `t4.js` and `t5.js` call AI_RESULT_CHECKS.check, A.run and A.match directly.

Every line written as "Write ..." below was run, and gives the bench's expected value:

| line | value |
|---|---|
| `=ESCV(PLANET("Earth","radius"))` | 11186.14 |
| `=12*3*12` | 432 |
| `=ORBITV(CONVERT(400+6371,"km","m"))` | 7672.60 |
| `=2000/230` | 8.6957 |
| `=CONVERT(10,"mile","km")/20*60` | 48.2803 |

I also replayed each of these lines through A.solve. Each one passes with no flags and in one round, so no existing check fights them.

How a test calls things. Use the pattern of `tests/other_body_gm.js`:
- Boot the page in jsdom. Then `L.assist.solve(q, {call})`, where `call` returns the scripted replies in turn and records `msgs[msgs.length-1].content`. The send-back is `asked[1]`.
- For Chat, use the pattern of `tests/bench_run14.js`: a fetch stub, then `L.CHAT.converse(turns, {})` and `L.aiBench.grade(item, "", {turns})`.
- Reply readers (`Lantern.aiReplyReaders`) apply only inside `Lantern.ai.complete`. A test that passes `opts.call` straight to A.solve bypasses them. For a reader, either call the module's exported `read()`, or use the bench_run14 fetch stub with `call: function (m) { return L.ai.complete(m, {}) }`.

---

## O5. Amps from watts and volts: a card, and the line when the sum is not that
Rows: **kettle-amps-b**

### Root cause
- The model wrote `=AMPS(230,2000/230)`, which gives 26.45; the answer is 8.696.
- What the prompt showed:
  - the function list `AMPS(V,R) - Ohm's law current in amperes` and `WATTS(V,I) - electrical power`;
  - **no recipe card at all**. `A.match` is empty: `ohm-amps` needs ohms, and `watts-va` asks for watts.
- So the only "current" function in front of it takes volts and ohms. The 9B put W/V (which is itself the current) where the ohms go.
- No check knows that a question with watts and volts and no ohms asks for P/V.

### owns
A new module **AI_POWER_AMPS** (about 3,500 characters), after AI_PROPORTION_CHECK.
- `Depends: (none at load) -- adds a card to Lantern.assistCards and a check to Lantern.assistChecks`
- `Exports: Lantern.aiPowerAmps = {parse(question), check(question, expr, run, ctx)}`
- The card is pushed the way PLANET_DATA pushes its cards (line 26111):
  `var cards = window.Lantern.assistCards = window.Lantern.assistCards || []; if (!cards.some(function (c) { return c.id === "amps-watts"; })) cards.push({...})`

### Behaviour

**Card `amps-watts`:**
- ask: "How much current does an appliance draw, from its watts and the supply's volts?"
- kw: `["amps","amp","current","watts","kettle","heater","appliance","draw","draws"]`
- when: the question has a power (`\d\s*(w|kw|watts?|kilowatts?)\b`) and a voltage (`\d\s*(v|volts?)\b`), asks amps or current, and has no ohm, resist, three-phase, phase, power factor or efficiency
- pre: "I = P ÷ V: watts divided by volts (a kW is 1000 W)."
- slots: watts (W), volts (V)
- compose: `={watts}/{volts}`
- out: "amps"

**Check `power-amps`:** it acts when the question gives exactly one power and one voltage, no other number and no number word, asks amps or current, and does not mention motor, pump, compressor, fridge, starting, surge, fuse, breaker, cable, wire, phase, power factor, efficiency, ohm or resist.
- expected = P (in W) ÷ V.
- A value within 1% passes, so `=AMPS(230,230^2/2000)` passes.
- Otherwise:
  > `a 2000 W load on 230 V draws 2000 ÷ 230 = 8.6957 A (current = watts ÷ volts), but the lines give 26.45; AMPS takes volts and ohms, not watts. Write =2000/230`
- The phrase about AMPS is said only when AMPS is in the formula.
- For kW: `Write =3*1000/240`.

### Must NOT change
- `=2000/230`
- `=AMPS(230,230^2/2000)`
- `=CONVERT(3,"kW","W")/240`
- the ohm cards' questions ("What current flows through a 470 ohm resistor at 9 V?")
- "two 2000 W kettles on 230 V" (silent)

### Acceptance check
- `L.assist.match("How many amps does a 2000 W kettle draw on a 230 V supply?")` gives ids `["amps-watts"]`.
- `L.aiPowerAmps.check(q, expr, L.assist.run(expr))`:

| question | expr | expected |
|---|---|---|
| kettle q | `=AMPS(230,2000/230)` | reason ending `Write =2000/230` |
| "What current does a 1500 W heater draw at 120 V?" | `=AMPS(120,1500)` | `... Write =1500/120` (12.5) |
| "How many amps does a 3 kW shower draw on 240 V?" | `=3/240` | `... Write =3*1000/240` (12.5) |
| any of the above | the right line | null |
| "How many amps does a 2000 W motor draw on 230 V?" | `=2000/(230*0.8)` | null |
| "How many amps do two 2000 W kettles draw on 230 V?" | `=4000/230` | null |
| "What current flows through a 470 ohm resistor at 9 V?" | `=AMPS(9,470)` | null |

- Replay: `A.solve(kettle q, {call: seq([row.reply, "=2000/230\nANSWER: {result} A"])})` gives `asked[1]` with `Write =2000/230` and a final value of 8.6957.

A rule that reads, plus a card: **yes, a reviewer tries it.** Size: **small.**

Note, not for this order: ASSIST_CATALOG's `AMPS(V,R)` could read `AMPS(volts,ohms)`. That catalog belongs to another module, so leave it unless someone owns ASSIST_CATALOG.

---

