# k3. The bench records where a round's time goes, and keeps a fact row's reply whole

The lead's order of 2026-12-10. From the model lab's file (`agent/LAB.md`, item L1; Adam's focus line of
2026-12-10 on working with the lab) and from the job before (sub-lead's "Order 3", never built).

## What is wanted

L1, in the lab's words: "For each round of each row, record: prompt tokens, tokens reused from the engine's prompt
cache, milliseconds reading the prompt, milliseconds writing the reply. And the prompt as sent (once for each
distinct prompt, or its hash and the text kept beside the run)." Today a row has `ms`, `tokens` and `time.model`
(one number a call), which cannot be split into reading and writing. With these the lab measures what a change of
the prompt's order saves (its L2 and L3) instead of estimating it.

## owns

**AI_BENCH** (the row and the report), **AI_ENGINE** and **AI_DEVICE** (the two places of the classic script that
set `Lantern.ai.lastUsage` from a server's or a device's answer), **LANTERN_ENGINE** (the built-in engine's module
script, where it sets `ai.lastUsage`; modern JavaScript there, ES5 in the other three). Change as little as does
it. Nothing else is yours; if the figures cannot reach `Lantern.ai` without another module, report BLOCKED with
the module's name.

## The contract (fixed by the lead; the test holds you to it)

1. **`Lantern.ai.lastTimings`**: set by every engine path when a reply has come, beside `lastUsage`, and set to
   `null` wherever `lastUsage` is set to null before a call. An object with exactly these keys, each a finite
   number or `null` when the engine did not say (never worked out, never guessed):
   - `promptTokens`: the whole prompt's tokens (`usage.prompt_tokens`);
   - `cached`: tokens of it reused from the engine's prompt cache (`timings.cache_n`, else
     `usage.prompt_tokens_details.cached_tokens`);
   - `promptMs`: milliseconds reading the prompt (`timings.prompt_ms`);
   - `replyTokens`: tokens written (`timings.predicted_n`, else `usage.completion_tokens`);
   - `replyMs`: milliseconds writing the reply (`timings.predicted_ms`).
   llama-server's answer carries `timings` in that shape; the built-in engine already makes the same shape
   (LANTERN_ENGINE, where it builds `usage` and `timings`). `lastUsage` itself keeps its shape.
2. **Each row's `time.rounds`**: an array beside `time.model`, one object for each call to the model in that row,
   in order (so `time.rounds.length === time.model.length`), each `{ promptTokens, cached, promptMs, replyTokens,
   replyMs, prompt }`: the five figures above as `lastTimings` had them after that call (all null if there was
   none), and `prompt`, the key of the prompt as sent (below), or null when prompts are not kept.
3. **The report's `prompts`**: an object, key -> the text of a prompt as sent, each distinct prompt once. The text
   is `JSON.stringify` of the messages as given to the engine, each reduced to `{role, content}` (a content that is
   not a string, as with a picture, is kept as it is, except that a `data:` address is cut to its first 40
   characters). The key is a short hash of that text (8 or more hex characters, the same text always the same
   key). Kept unless the run is started with `{ prompts: false }`. "As sent" is what the engine received: the
   test compares with the body the stand-in server got. If an engine path changes the messages after the bench
   hands them over, take them where they are sent (AI_ENGINE is yours for that).
4. **The report's `summary.promptTime`**: `{ rounds, reported, promptTokens, cached, promptMs, replyTokens,
   replyMs }`: the count of rounds, the count of rounds whose `promptMs` was a number, and the sums over those.
5. **A fact row keeps its reply**: `reply` and `first` of a row of kind `fact` are kept to 1,500 characters (as a
   make row's are), every other kind as now (600). Grading, the CSV and the summary's other fields do not change.
6. What the model is asked, and how a reply is read and graded, do not change at all.

Find where AI_BENCH gets `time.model` (1.24.52, order t1) and record beside it. If the bench's calls do not all
pass one place, say in the report which do not.

## Acceptance check

The lead's test is `tests/bench_rounds.js` (`node tests/bench_rounds.js <your candidate>` from a scratch copy of
the repository): a stand-in model server that sends `usage` and `timings`, a run of two questions, and the row and
report held to the contract; then the same with a server that sends no `timings`. Run `tests/library_timing.js`,
`tests/ai_layer.js`, `tests/bench_run9.js`, `tests/bench_set_b.js` and `tests/foreman_probe.js` on your candidate
too, unchanged. The built-in engine's side cannot be run in jsdom: the foreman's own check loads the page with the
tiny model; say in your report how you showed that `Lantern.ai.lastTimings` is set after a built-in reply.

## In your report

One row's `time` as recorded with the stand-in; the size in characters of a report's `prompts` for the two
questions; which tools outside the modules (`tools/bench_pane.js`, `tools/bench_headless.py`,
`train/log_to_runs.py`) would need a line to keep or print the new fields (do not edit them: say what).
