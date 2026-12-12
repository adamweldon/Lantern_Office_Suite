# s1: the prompt cache keeps the shared start (LAB L5)

Sub-lead's findings and the specification of order c1. The worker gets this file, the test
`tests/prompt_cache_rule.js` and the contract cards of PROMPT_CACHE, RUNNER_CACHE, GENERATE and CHAT_SESSION.

## The order in one line

c1 changes **PROMPT_CACHE only** (src/lantern.inner.html, `// MODULE: PROMPT_CACHE START` at line 106035 to `END` at
106136 in 1.24.54). It changes which saved states are kept. It does not change what is read or what any reply says.
`node tests/prompt_cache_rule.js` must end `ALL PROMPT CACHE RULE CHECKS PASS`.

## What the rule is now (1.24.54)

`promptCacheMake(runner)` keeps `keys` (the last prompt's keys), `cps` (saved states `{pos, snap}`, ascending), `hot`
and `epoch`. In `feed(tokens, tkeys, input, onProgress)`:

1. L106075-76: `common` = how many leading keys the new prompt shares with the last one, at most `n - 1`.
2. L106078: every saved state with `pos > common` is let go (its snapshot goes to `spare`, to be overwritten or freed).
   **This is forced by the runner, and stays:** a snapshot (`qwenStateKeeper`, L102093-102131) holds only the
   recurrent (DeltaNet) memory. The attention layers' K/V is kept by position in the runner's live cache, so a state at
   `pos` is right only while positions `0..pos-1` of the live cache hold that prompt's tokens, i.e. while it is a prefix
   of the prompt read last. A state can never be kept for "a later prompt that comes back to it".
3. L106079: `from` = the latest state left, `r` = its position (0 with none).
4. L106081-82: `want` = the places it may save while reading from `r`: `common` itself, each token equal to `c.mark`
   (`<|im_start|>`), every multiple of `PROMPT_CACHE_EVERY` (512), and `n - 1`.
5. L106083: `hot` = `[common (when r < common < n-1), r, ...hot before]`, unique, those `> 0` and `<= common`, at most
   `max`.
6. L106085: `keep = promptCachePlan(cps positions + want, max, hot)`. `promptCachePlan` (L106122-106135) holds **the last
   two positions always**, then the hot ones in their order while there is room, then thins the rest (smallest unsaved
   stretch first) down to `max` (at least 2).

## Why the state at the end of the shared start is let go

In a chat prompt the last two positions are the assistant's `<|im_start|>` (n-6 or so) and `n - 1`: two states a few
tokens apart, two of Adam's five. Example from set A (stand-in tokens; replayed with the real module, budget 5):

- call 51, kenya-capital round 1: parts from the question before at 2159; kept `[2156, 2159, 2168, 2178]`.
- call 52, round 2: goes on from 2168. Hot is now 2170 (its first difference), 2168 (gone back to), 2159 (the last
  first difference); with the last two (3029, 3039) that is five, and **2156, the end of the start all questions
  share, is let go**. Kept `[2159, 2168, 2170, 3029, 3039]`.
- call 53, malaria-cause: parts from kenya at 2157. Every state is past 2157 (2159 included), so it reads **from 0**:
  2,157 tokens read again.

A second round spends two hot places at the old prompt's end (its first difference and the state it went back to, a
few tokens apart); a third round spends two more. Hot is ordered by recency only, so the first differences of rounds
(useful for nothing once the round is over) push out the first difference of the question (useful for every next
question). The near places (2161, 2178, 2196, 2198, 2212 in the real runs) make it worse: a state at 2198 is past a
question that parts at 2196 and is let go by step 2.

Replay of both runs, the real 1.24.54 module, 5 states: **set A 96,570 and set B 101,112 tokens** read again although
the prompt shared them with the call before (measured in the runs: 106,364 and 113,660 real tokens). The replay's
`reused` is within 100 tokens of the measured `cached` for 234 of 238 calls of set A and 248 of 253 of set B, so it is
the engine's rule, not a guess at it.

## The rule c1 makes

Two changes of what is held. Everything else in `feed` stays as it is (`common`, step 2, `from`/`r`, `want`, the order
of `loadState`/`reset` before any snapshot is overwritten, `spare` reuse and freeing, the reading loop, `keys`,
`setRopeShift`, `info`, the errors).

**A. One state at the prompt's end, not two: the opening of its last turn.**
`tail` = the index of the last token equal to `c.mark` among positions `1 .. n-2` of the new prompt (search the whole
prompt, not only after `r`); `n - 1` when there is none (also when `c.mark` is -1). The plan holds the latest listed
position at or before `tail` (when `tail` is listed, `tail` itself; with a chat prompt it always is, either in `want`
or as the state just gone back to). It no longer holds two positions at the end. The next round of the same
conversation shares the prompt up to just after that `<|im_start|>assistant\n` and goes back to exactly this state; the
same prompt sent again reads the few tokens from it to the end (about 6) instead of 1.

**B. Hold first the places where a prompt parted from a different conversation ("parts").**
Keep, across calls, `end` = the `tail` of the prompt read last (-1 at first, after `clear()`, and when the runner has no
`saveState`), and `parts` = a list of positions, newest first (empty at first and after `clear()`).
On each feed, when `can`:

1. If `0 < common < end`, the new prompt parted from the last one before that prompt's last turn: a different
   conversation (or an earlier turn changed). Put `common` at the front of `parts`.
   Otherwise (`common >= end`: a next round, or the same prompt again; or `common == 0`) `parts` gets nothing new.
2. `parts` = unique, each `> 0` and `<= common` (those past `common` were let go by step 2 above).
3. The plan holds, in this order while there is room for `max`: the tail state (A); then `parts` in their order;
   then, as now, the rest thinned smallest-unsaved-stretch first.
4. After the plan, `parts` keeps only the positions the plan kept (so it always names held states, at most `max - 1`).
5. After reading, `end` = this prompt's `tail` (A).

The old `hot` list (first differences of every call and the states gone back to) is dropped: a round's first difference
and the state it went back to are both at the old prompt's end and serve nothing once the round is over. (Tried: holding
them after the parts, as a second rank, leaves 64,000 shared tokens read again instead of 46,900.)

`promptCachePlan` keeps its name and its three-argument call: `promptCachePlan(list, max, hot)` with no fourth argument
holds the last two then the hot ones, exactly as now (the test calls it so). The new rule may pass a fourth argument
(the tail) that, when given, replaces "the last two" by "the latest listed position at or before it", e.g.
`promptCachePlan(list, max, hot = [], tail)`. Do not export anything new.

### Edge cases (all in the test or following from the above)

- **First call** (no keys): `common` 0, `end` -1: no part; reads from 0; holds the tail, then the thinned rest
  (512-multiples, marks, the first difference does not exist).
- **A prompt that shares nothing** (`common` 0): every state is let go (step 2), no part is added, `parts` is emptied by
  rule B2; reads from 0, holds its tail and the thinned rest.
- **Second and third round** (`common >= end`): no new part; the parts (about 2,100-2,200) are `<= common` and stay held,
  with the new tail; the old tail (the state it went back to) is let go when room is short. With 5 states: the tail and
  up to 4 parts, through any number of rounds.
- **A library or tool round that rewrites an earlier turn** (`common < end`): it is a part, as it should be (the next
  call may part there again).
- **The near places 2161 / 2178 / 2196 / 2198 / 2212**: each question that parts there from a different conversation
  becomes the newest part. A question that parts at 2196 lets go the parts at 2198 and 2212 (they are past its first
  difference; forced by the K/V, step 2) and goes back to the latest held part at or before 2196 (2178 or 2161 when held,
  else a 512-multiple). No merging of near places: merging those within 32, 64 or 128 tokens was tried and changed the
  total by under 1 percent (46,568 / 46,679 / 49,141 against 46,945), not worth a constant.
- **Budgets** (`max`, from `chatCacheMax`, at least 2; `promptCacheFor` already turns 1 into 2, unchanged):
  - 1 or 2: the tail and the newest part. (Now: the two end states and no part at all, so every new question read from
    0 or a 512-multiple.)
  - 3: the tail and two parts. 5 (Adam's 9B): the tail and four parts. 12: the tail and up to eleven.
  - The number of states held never exceeds `max`, as now; `chatCacheMax` is not touched.
- **Another user of the runner** (its `epoch()` changed) and a runner without `saveState`: `clear()` as now, which also
  empties `parts` and sets `end` to -1.
- **An image prompt**: keys differ from token ids at image positions; `common` compares keys as now; the `tail` search
  looks at `tokens` for `c.mark` (an image pad is never the mark).

## What must not change

- Exports and call shapes: `promptCacheFor(runner, opts)` -> the one cache of that runner `{ feed, clear, info, mark,
  max }`; `feed(tokens, keys, input, onProgress)` -> Promise of the scores after the last token; `info` `{ reused, fed,
  saved, kept, max }` with the same meaning; `promptCachePlan(list, max, hot)` as above; `PROMPT_CACHE_EVERY` = 512;
  `Depends: UTIL` only. GENERATE and CHAT_SESSION are not touched and must not need to be.
- **The reply for any sequence of prompts.** Only which saved states are kept changes. Every state loaded is at or before
  the first difference (step 2 stays), so the scores after `feed` equal reading the prompt from token 0. The test checks
  this with a runner that keeps K/V by position, as the real one does, and writes a reply after each prompt.
- **The number of saved states**: never more than `max` at any moment (the test counts live snapshots inside `feed`
  too), none alive that the cache does not keep (`live == info.kept` after every feed).
- **Memory given back** (1.24.52): `clear()` frees every snapshot; a runner's `destroy()` (RUNNER_CACHE, `dropRunners`,
  `dropRunnersNow`) frees its states through `qwenStateKeeper.freeStates` as now. Nothing new holds a snapshot or a
  runner: `parts` and `end` are positions (numbers) only.
- The module stays under 2,500 tokens (now about 1,507; the change adds well under 200). No stub module is needed.
- The doc comments in the module (promptCacheFor's and promptCachePlan's) say the new rule, in the style of the
  others: the tail state, the parts, why a state past the first difference cannot be kept.

## Numbers (the replay; stand-in tokens, about 0.975 of a real token)

Tokens read again although shared with the call just before:

| saved states | 1.24.54 set A | set B | the rule above set A | set B |
|---|---|---|---|---|
| 2 | 360,951 | 363,095 | 136,405 | 136,062 |
| 3 | 234,349 | 241,391 | 71,986 | 66,723 |
| 4 | 186,216 | 192,671 | 35,142 | 37,488 |
| **5** | **96,570** | **101,112** | **22,852** | **24,093** |
| 6 | 61,019 | 62,347 | 15,683 | 19,995 |
| 8 | (total 37,365) | | (total 24,173) | |
| 12 | (total 18,386) | | (total 14,462) | |

At 5 states the rule keeps 73,718 more tokens in set A and 77,019 more in set B (the lab's guess: 60,541 and 54,396).
At the runs' reading rate (106,364 tokens in 341 s) that is about 235 s and 250 s a run, about 14 percent of each.
Of 491 calls, 43 read a little more than 1.24.54 did (1,883 + 1,134 tokens in all; most by 2 tokens, where an older part
at 2154 is held instead of 2156; the largest 1,024) and 96 read less.

What is left (about 23,000 a set) is mostly two kinds of formula prompt that differ at token 426 following each other
(the K/V holds one of them at a time: unavoidable without copying K/V, which would cost graphics memory), and near
places pushing out a 512-multiple under them.

The limits: the stand-in tokenizer is not Qwen's, so positions are near, not exact; 3 + 2 calls whose prompts the reports
did not keep are skipped; no engine and no card has run the rule. Timing is the lab's to measure on the next run.

## The test, tests/prompt_cache_rule.js

Cuts PROMPT_CACHE and CHAT_FORMAT out of src/lantern.inner.html and runs them in Node (about 2 s):

1. replays the 491 calls at budgets 5, 3 and 2 (set A and set B separately) and wants at most 50,000 / 110,000 /
   200,000 shared tokens read again per set;
2. checks after every feed (replayed calls and 120 random sequences of families, near places, rounds, repeats, prompts
   sharing nothing, image keys, another user resetting the runner, runners with `forward()` only or without
   `saveState`, budgets 2-12) that the scores equal a fresh read from token 0, that at most `max` states are ever alive,
   and that `live == info.kept`; that `clear()` frees all;
3. checks that a round that goes on from the prompt before never reads from before that prompt's last `<|im_start|>`;
4. checks the exports and call shapes above, and the context-size error.

On the untouched 1.24.54 source it fails 6 of 3,730 checks, all of them the thresholds (A 96,570 and B 101,112 at 5;
234,349 / 241,391 at 3; 360,951 / 363,095 at 2); every "must not change" check passes there. A copy of the rule above
passes all 3,730. Mutations tried: keeping a state past the first difference (752 feeds give other scores), one state
over the budget, a leaked snapshot, the tail not held: each fails.

A worker runs it on its candidate in a scratch copy (the test reads `src/lantern.inner.html` relative to its own folder
and `train/runs/` beside it).

## Worker notes

- Read CLAUDE.md "The built-in engine" (modern JavaScript is allowed in the engine's module script; the module stays
  under 2,500 tokens with its Depends:/Exports: lines) and "Evidence".
- No quote characters inside a regex literal; non-ASCII written as escapes (the module has none now).
- Do not touch `qwenStateKeeper`, `chatCacheMax`, GENERATE or CHAT_SESSION.
- Lead's own follow-ups (not the worker's): LLM_SPEC.md "Job 15b" and its section near line 797 say "keeps the last two";
  a line in tests/run_all.js for the new test.
