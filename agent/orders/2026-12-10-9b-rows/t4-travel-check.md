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

## O4. Time, distance and speed: Lantern works it out and gives the line
Rows: **miles-minutes-b**

### Root cause
- The model wrote `=CONVERT(10,"mile","km")` then `=20*60/ANS`, which is speed over distance, inverted: 74.56 for 48.28.
- The prompt gave only the `unit-convert` card (`=CONVERT({value},"{from}","{to}")   -> converted value`) and "The question gives these numbers: 10 miles; 20 km/h."
- No check covers distance, speed and time:
  - AI_PROPORTION_CHECK (line 91394) covers fuel against distance only;
  - AI_CHECKS `extraTimeStep` only questions a stray /24 or /60.
- Like the fuel proportion, the answer follows from the question alone: time = distance ÷ speed, in the question's own units.

### owns
A new module **AI_TRAVEL_CHECK** (about 4,000 characters), after AI_PROPORTION_CHECK. Its pattern is AI_PROPORTION_CHECK's.
- `Depends: (none at load) -- adds a check to the Lantern.assistChecks hook`
- `Exports: Lantern.aiTravel = {parse(question), check(question, expr, run, ctx)}`
- `check.id = "travel"`; push it if no check with that id is there.

### Behaviour
`parse(q)` acts only when the question has exactly two numbers with units, of two different kinds among these, and no other number:
- distance: km, mile(s), m
- speed: km/h, kph, mph, m/s, "km an hour", "miles an hour"
- time: hours, minutes, seconds

and it asks the third kind with a named unit:
- "how many minutes/hours/seconds", "in minutes/hours" or "how long ... in X" (a time);
- "how far" or "how many km/miles" (a distance);
- "how fast", "what (average) speed" or "in km/h/mph" (a speed).

It is silent for:
- "there and back", "round trip", "return", "both ways", "each way", "stop", "rest", "break", "wait", "head start", "meet", "towards each other", "catch up", "faster", "slower", "uphill", "current", "wind", "against", "with the";
- a number word (two, three, half, twice, double);
- two speeds or two distances.

`expected`:
1. Convert the distance to the speed's distance unit.
2. Work out distance ÷ speed in the speed's time unit (or speed × time, or distance ÷ time).
3. Convert to the unit asked.

The check passes a value within 1% of expected. Otherwise it returns:
> `at 20 km/h, 10 miles (16.0934 km) takes 16.0934 ÷ 20 = 0.8047 hours, which is 48.2803 minutes, but the lines give 74.5645: time is distance ÷ speed. Write =CONVERT(10,"mile","km")/20*60`

How the line is built:
- CONVERT appears only where the units differ.
- Then `*60` (hours to minutes), `*3600` (hours to seconds), or `/60` (seconds to minutes).
- When the units already agree: `=180/60`, `=18/4.5*60`.

### Must NOT change
The right replies to bus-hours (`=180/60`), miles-speed (`=CONVERT(26,"mile","km")/40`) and walk-hours-b (`=18/4.5`); the same sums written in two lines with ANS; a value within 1%.

### Acceptance check (`L.aiTravel.check(q, expr, L.assist.run(expr))`)

| question | expr | expected |
|---|---|---|
| miles-minutes-b | `=CONVERT(10,"mile","km")\n=20*60/ANS` | reason ending `Write =CONVERT(10,"mile","km")/20*60` |
| "A bus travels 180 km at 60 km/h. How many hours does the trip take?" | `=60/180` | `... Write =180/60` |
| "How many hours does it take to drive 26 miles at 40 km/h?" | `=26/40` | `... Write =CONVERT(26,"mile","km")/40` |
| "I walk 18 km at 4.5 km/h. How many minutes does it take?" | `=18/4.5` | `... Write =18/4.5*60` |
| "How many seconds does a runner take to cover 400 m at 8 m/s?" | `=8/400` | `... Write =400/8` |
| any of the above | its right line | null |
| "How many minutes to cycle 10 miles at 20 km/h with a 5 minute stop?" | (any) | null |
| "A train goes 120 km at 80 km/h then 60 km at 40 km/h; how many hours in all?" | (any) | null |

Replay: `A.solve(miles-minutes-b, {call: seq([row.reply, "=CONVERT(10,\"mile\",\"km\")/20*60\nANSWER: {result} minutes"])})` gives `asked[1]` with that Write line and a final value of 48.28.

A rule that reads: **yes, a reviewer tries it** (right replies above all). Size: **small.**

---

