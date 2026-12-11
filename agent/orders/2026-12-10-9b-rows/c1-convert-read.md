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

## O1. A CONVERT whose from-unit Lantern knows: read as meant, and said
Rows: **egg-dozens**, **escape**

### Root cause

**egg-dozens.** The model wrote `=CONVERT(12,"shilling","shilling")*3*12`.
- CONVERT throws "Lantern does not know the unit “shilling”". The error is raised in the unit table, near line 6854.
- ASSIST_CORE `A.solve` sends this back:
  > Lantern could not run =CONVERT(12,"shilling","shilling")*3*12 (Lantern does not know the unit “shilling”).
  > If the question does not give a number you need, reply NEED: <what is missing>.
  > Otherwise reply again with corrected = lines and the ANSWER line only.
- No `assistRejectHints` entry answers, so nothing tells the model the line to write. The 9B then took the NEED offered in the send-back ("NEED: conversion rate from shillings ...").
- The prompt did show the right card: `={price}*{qty}   -> total, same currency`.
- A unit changed into itself is the same number, whatever the unit. This is surer than the model in every case.
- Do not change CONVERT itself. Excel's `CONVERT(12,"shilling","shilling")` is #N/A, and sheets must match Excel (Adam, 2026-11-20).

**escape.** The model wrote `=ESCV(CONVERT(PLANET("Earth","radius"),"km","m"))` and got 353.7 m/s.
- `PLANET()` returns SI units, and its radius is already in metres (PLANET_DATA, `case "radius": return b[2]`, 6.371e6).
- The radius came out 1000 times too big, so ESCV's "inside the Earth" guard did not fire. Nothing questioned it.
- The prompt (`buildPrompt`, RECIPES) showed two cards:
  ```
  - What is the escape velocity from a planet, the Moon or the Sun? [From the mean surface; NASA data.]
    needs: body (Earth, Mars, Moon, Jupiter)
    =PLANET("{body}","escape")   -> m/s
  - What is the escape velocity from Earth at a given altitude? [... ESCV needs a radius from the centre: the recipe adds 6371 km.]
    needs: alt_km in km (0 for the ground)
    =ESCV(CONVERT({alt_km}+6371,"km","m"))   -> m/s
  ```
- The 9B blended the second card's `CONVERT(…,"km","m")` around PLANET's radius. The prompt side of this is O2.
- PLANET's unit for each property is fixed, so a CONVERT *from* any other unit of that kind is surely wrong: the line asserts a unit the value is not in.

### owns
A new module **AI_CONVERT_READ** (about 3,000 to 4,000 characters).
- Place it after AI_PROPORTION_CHECK (its END is near line 91446), so it sits well after AI_READ (28311), whose readers clean arrows and similar first.
- `Depends: (none at load) -- adds a reader to Lantern.aiReplyReaders`
- `Exports: Lantern.aiConvertRead = {read(text) -> {text, said:[..]}}`
- Register it the way AI_READ does at line 28556:
  `RD.push(function (text, messages) { var r = read(text, messages); return r.said.length ? { text: r.text, said: r.said.join("; ") } : null; });`
  where `var RD = window.Lantern.aiReplyReaders = window.Lantern.aiReplyReaders || [];`

### Behaviour
It acts only on lines that start with `=`.

1. **Same unit both sides.** `CONVERT(<arg>,"u","u")`, where the two unit strings are identical (ignoring case and spaces, and a trailing s for a plural), is replaced by `<arg>`.
   - If `<arg>` is not a single number or name, wrap it in brackets.
   - Said: `CONVERT(12,"shilling","shilling") read as 12: a unit changed into itself is the same number`.
2. **PLANET's own unit.** `CONVERT(PLANET("<body>","<prop>"),"<from>","<to>")`, where the first argument is exactly one PLANET call, `<prop>` is one of the units below, and `<from>` is a known unit of the same kind but not PLANET's unit:
   - radius, meanradius, eqradius, equatorialradius, distance, semimajoraxis: `m`
   - mass: `kg`
   - escape, escapevelocity: `m/s`
   - period, year: `s`

   Then `<from>` becomes PLANET's unit. If `<to>` is then that same unit, the CONVERT is dropped (rule 1).
   - Said: `CONVERT(PLANET("Earth","radius"),"km","m") read as PLANET("Earth","radius"): PLANET gives metres already`.
   - Leave gm and gravity alone (CONVERT has no such units).

### Must NOT change
- A CONVERT between two different units, even unknown ones: `=CONVERT(12,"shilling","dollar")` stays as it is and is refused as before.
- `CONVERT(5,"mile","km")`.
- A CONVERT whose first argument is PLANET inside arithmetic: `CONVERT(PLANET("Earth","radius")+400,"km","m")`.
- `=PLANET("Earth","radius")/1000`.
- `=CONVERT(PLANET("Mars","radius"),"m","km")`.
- `=CONVERT(PLANET("Mars","period"),"s","day")`.
- Anything in a MAKE block, a code block, or a line that does not start with `=`.

### Acceptance check (`L.aiConvertRead.read(text)`)

| input | expected `.text` | value |
|---|---|---|
| `=CONVERT(12,"shilling","shilling")*3*12` | `=12*3*12` | 432 |
| `=CONVERT(5,"peso","peso")*4` | `=5*4` | |
| `=CONVERT(3,"km","km")+2` | `=3+2` | |
| `=CONVERT(250,"naira","Naira")*6` | `=250*6` | |
| `=ESCV(CONVERT(PLANET("Earth","radius"),"km","m"))` | `=ESCV(PLANET("Earth","radius"))` | 11186.14 |
| `=CONVERT(PLANET("Mars","radius"),"km","mile")` | `=CONVERT(PLANET("Mars","radius"),"m","mile")` | 2106.14 |
| `=CONVERT(PLANET("Earth","distance"),"km","m")` | `=PLANET("Earth","distance")` | |
| `=CONVERT(PLANET("Mars","period"),"day","h")` | `=CONVERT(PLANET("Mars","period"),"s","h")` | 16487.52 |

- Unchanged, with `said` empty: every line in "Must NOT change".
- Row replay. Use the bench_run14 fetch stub, with A.solve's call going through `L.ai.complete`:
  - egg-dozens' `first` passes in one round (432) and nothing is sent back;
  - escape's reply gives 11186.14 and passes grade with `tol: 0.02`.

A rule that reads and mends: **yes, a reviewer tries it.** Size: **small.**

---

