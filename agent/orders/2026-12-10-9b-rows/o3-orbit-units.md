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

## O3. A height in metres plus Earth's radius in km: the line
Rows: **orbit-speed-b** (send-back side)

### Root cause
- The model wrote `=ORBITV(CONVERT(400,"km","m")+6371)`, which is 400000 m plus 6371 (a km figure). ORBITV threw `radius 406 km is inside the Earth: ... so add 6371 km to a height above Earth; ...`.
- The model *had* added 6371, so the error's advice describes what it believes it did. It gave up with NEED.
- The AI_CHECKS reject hint (line 29382) returns null because `heightAsRadius` (line 29177) counts the height as already "adjusted". Its post-pattern, `^\s*(,\s*"km"\s*,\s*"m"\s*\))?\s*(\*\s*1000\s*)?\+\s*(637[18]|...)`, accepts `CONVERT(h,"km","m")+6371` and `h*1000+6371`, which mix units.
- The same mix *runs* and is wrong without a word: "How many hours does a satellite at 35786 km altitude take to orbit Earth once?" with `=ORBITT(CONVERT(35786,"km","m")+6371)/3600` gives 18.72 h, where the right figure is 23.93. It is not questioned (checked with t1.js).

### owns
A new module **AI_ORBIT_UNITS** (about 3,000 characters), after AI_PROPORTION_CHECK.
- `Depends: (none at load) -- adds a check to Lantern.assistChecks and a hint to Lantern.assistRejectHints; reads Lantern.aiChecks.heights when there`
- `Exports: Lantern.aiOrbitUnits = {mixed(question, expr) -> {h, line} | null}`
- Register like AI_CHECKS:
  - `(L.assistRejectHints = L.assistRejectHints || []).push(fn)`
  - `CHK.push(check)` with `check.id = "orbit-mixed-units"`

Do not edit AI_CHECKS. Its hint comes first and returns null for these, so the new hint answers.

### Behaviour
`mixed()` acts on a formula of one `=` line, inside ESCV, ORBITV or ORBITT (or VISVIVA, HOHMANN or HOHMANNT), for a height h above Earth from `heights(question)`, written as either:
- `CONVERT(h,"km","m")+6371` (or 6378), or
- `h*1000+6371`.

The line is the same formula with:
- `CONVERT(h,"km","m")+6371` replaced by `CONVERT(h+6371,"km","m")`, or
- `h*1000+6371` replaced by `(h+6371)*1000`.

It does nothing when another body is named, or when there are two `=` lines.

The send-back has the same shape for the reject hint and for the check:
> `400 km is in metres once CONVERT has changed it, and 6371 is Earth's radius in km, so the two are added in different units. Write =ORBITV(CONVERT(400+6371,"km","m"))`

### Must NOT change
- `CONVERT(400,"km","m")+6371000`
- `CONVERT(400+6371,"km","m")`
- `CONVERT(400,"km","m")+PLANET("Earth","radius")`
- `400000+6.371e6`
- `PLANET("Mars","radius")+CONVERT(400,"km","m")` with Mars's GM
- every case in `tests/other_body_gm.js`

### Acceptance check
- `L.assist.solve(orbit-speed-b q, {call: seq([row.first, "=ORBITV(CONVERT(400+6371,\"km\",\"m\"))\nANSWER: {result} m/s"])})`: `asked[1]` contains `Write =ORBITV(CONVERT(400+6371,"km","m"))`, and `out.run.value` is 7672.60.
- `L.aiOrbitUnits.mixed(q, expr).line`:

| question | expr | line | value |
|---|---|---|---|
| "How many hours does a satellite at 35786 km altitude take to orbit Earth once?" | `=ORBITT(CONVERT(35786,"km","m")+6371)/3600` | `=ORBITT(CONVERT(35786+6371,"km","m"))/3600` | 23.928 (the formula runs, so this comes from the check) |
| "What is the escape velocity 500 km above Earth, in m/s?" | `=ESCV(CONVERT(500,"km","m")+6371)` | `=ESCV(CONVERT(500+6371,"km","m"))` | 10771.44 |
| orbit-speed-b | `=ORBITV(400*1000+6371)` | `=ORBITV((400+6371)*1000)` | 7672.60 |

- null for every case in "Must NOT change".

A rule that reads: **yes, a reviewer tries it.** Size: **small.**

---

