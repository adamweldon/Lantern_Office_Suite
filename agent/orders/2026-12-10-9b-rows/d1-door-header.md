# Sub-lead s2: a change written on the block's header line (door-pdf-keep-turn, door-pdf-front-number)

Read-only planning on wip-2026-12-10-9b-rows (Lantern 1.24.52 source). Scratch files:
`replay.js` (replays the rows), `t2.js` (what `R.titled` makes of header texts), `t3.js` (scan of every
fixture block), `t5.js` (grades all 254 real door replies in `tests/fixtures/door_rows_*` plus the 9B rows),
`patch.py`/`patch2.py` (the trial change applied to a COPY, `B.html` / `D.html`; the repository is untouched).

## What happens today (replayed against src/lantern.inner.html in jsdom, tests/doors_boot.js)

| reply | read | done | said to the person | sent back to the model | grade |
|---|---|---|---|---|---|
| `MAKE PDF EDIT: keep pages 1,2,3,4` / `rotate pages 2 right` / END | header taken as the block's NAME; only line 2 read | page 2 turned right; all 12 pages kept | "Turned page 2 a quarter turn to the right." Nothing about the lost keep | nothing (ok: true, problems: [], rounds 1) | fail: 12 pages, not 1-4 |
| `MAKE PDF EDIT: move page 12 to 1` / `number pages` / END | same | pages numbered; order unchanged | "Numbered the pages at the foot of each ..." | nothing | fail: order 1..12, not 12,1..11 |

So the block does not fail: line 2 is done, line 1 is dropped silently, and the person is offered an
Apply button for a plan that is half of what they asked, with no sign of it. Same for the other doors:

- Sheets `MAKE SHEET EDIT: fill D2:D5 =B2*C2` / `total D2:D5 in D6`: only the total; "D6 gets =SUM(D2:D5), which gives 0"; fails.
- Video `MAKE VIDEO EDIT: move 3 to 1` / `fade out 2`: only the fade; fails ("clip 1 would be street.mp4").
- Video B `MAKE VIDEO EDIT: move 1 to 3` / `dissolve 3 2`: only the dissolve; fails.

**The second halves are right.** With a name on the header (`MAKE PDF EDIT: First four` / `keep pages 1,2,3,4` /
`rotate pages 2 right`) the plan is pages [1,2,3,4], turned {2: 90} ("Turned page 2 a quarter turn to the right"),
pass. `move page 12 to 1` + `number pages`: pages [12,1,...,11], numbers stamped (counted after every line),
pass. Nothing else needs mending for these two rows.

### Where it happens

`AI_DOOR_ACT`, function `build(d, block, ctx)` (src line ~71240-71260):

```
(block.lines || []).forEach(... R.line(d, raw) ... read.push(r));
if (read.some(function (r) { return !r.problem; })) read = read.filter(... !(r.problem && r.prose));
...
var ttl = block.title, hl = null;  (+ the "<...>" fallback from ctx.text)
if (!read.length && R.titled) { var tl = R.titled(d, ttl); if (tl) { read = tl; fromTitle = true; } }
```

The header is read as change(s) ONLY when the block has no line under it (1.24.84, review 7 tightened by
`asLine`). `R.titled` (AI_DOOR_READ_TITLED, `titled(door, title)` + `asLine(cmd, piece)`) already is the strict
"reads whole as a command of this door" decision: `keep pages 1,2,3,4`, `move page 12 to 1`, `fill D2:D5 =B2*C2`,
`set A7 Femi`, `move 3 to 1`, `fade out 2`, `Remove 2`, `Delete row 4`, `Number pages` read; every name in the bench's
ideals (`First four pages`, `Notes first, numbered`, `Market first`, `Shorter start`, `Totals`, `By price`, `The End`,
`Upside down`, `Copy`, ...) and `Rotate pages`, `Fade out`, `Mute`, `Trim start`, `Sort by price`, `Delete page 3 and
number pages` are names (null). No bench ideal's header reads as a command.

### What the model was shown for the header line (identical in all three doors, `guide()` in AI_DOOR_ACT)

```
Lantern can also MAKE things in its apps. Reply with ONE block like this (Lantern lays it out and checks it;
you never give pixel positions). Put a short sentence before the block if you like.

MAKE PDF EDIT: <what you are changing, in a few words>
<one line for each change>
END
```

(`MAKE SHEET EDIT: <what you are changing, ...>`, `MAKE VIDEO EDIT: <what you are changing, ...>` the same.) There
is no example name anywhere; "what you are changing" invites the change itself, and the 9B wrote exactly that.
The no-block re-ask (`chatNoBlock`) repeats it: "Its first line is:\nMAKE PDF EDIT: <what you are changing, in a few words>".

### This was a reviewed decision, and the rows now contradict it

Reviews 6 and 7 (agents that had not seen the rules written) called these right as "the first line is a name":

- review 6 #321 `MAKE VIDEO EDIT: remove 2` / `mute 1` -> "only mute 1 is done, three clips stay"
- review 6 #390 `MAKE PDF EDIT: delete pages 2` / `rotate pages 3 right` -> "only the turn is done, 12 pages stay"
- review 6 #460 `MAKE SHEET EDIT: delete rows 2` / `set C3 0.95`; #461 `add row Milk, 2, 1.1` / `set C3 0.95`
- review 7 #197 `MAKE VIDEO EDIT: remove clip 2` / `mute 1` -> "the same as the line(s): mute 1"
- and `tests/bench_1284.js` line 95: "a block that has lines keeps its first line as its name, whatever that says"
  (`trim start 5` over `trim start 3` -> trim 3 only).

Those were the reviewers' guesses at what a header meant. The rows models actually wrote: in every real reply
in the fixtures (254 door replies of the 0.8B/2B/4B on 1.24.44-45, plus the 9B), a header that reads whole as a
command and whose command is NOT used by any line under it was the change every time (5 of 5: the 9B twice, the
2B `Move page 12 to page 1` / `number pages`, the 0.8B `move market.mp4 to 1` / `fade out 2`, the 0.8B
`<remove pages 5, ... 12>` / `* rotate pages 2 90 degrees right`); none was a name. CLAUDE.md, Doors: "the rows the
small models write are the evidence that ends that, not a sixth guess at them." And the harm is asymmetric: read as
a name when it was a change, a change is lost with nothing said; read as a change, it is said in the plan and
nothing happens until Apply. **The lead must decide to overturn the review 6/7 expectation; I recommend it.**

---

## ORDER 1: A change on the block's header line, with lines under it, is the block's first line

- **Rows:** door-pdf-keep-turn, door-pdf-front-number (9B, 1.24.52); also fixes, on replay, the 2B's
  door-pdf-front-number (1285_2b_auto), the 0.8B's door-video-order-fade and door-pdf-keep-turn (1284_08b_library).
- **Root cause:** `AI_DOOR_ACT` `build()` calls `R.titled(d, ttl)` only `if (!read.length)`; with any line under the
  header the header is the name, whatever it says, and is dropped without a word. Prompt: `MAKE <KIND>:
  <what you are changing, in a few words>` (AI_DOOR_ACT `guide()`).
- **owns:** `AI_DOOR_ACT` only (~29,200 characters, ~7,300 tokens; the edit is ~5 lines in `build()`). The decision
  belongs here: this is the one plan builder every door's block goes through (`build(d, block, ctx)`), next to the
  existing "no line under it" case and the repeated-line rule. `R.titled` (AI_DOOR_READ_TITLED) is reused unchanged;
  no new module, no new hook, no door module touched. (Putting a helper into AI_DOOR_READ_TITLED would change
  `Lantern.aiDoorRead`'s keys, which its Boundary fixes "exactly as AI_DOOR_READ did".)
  Tests to update in the same order: `tests/bench_1284.js` (the count line: 53 -> 55 pass now),
  `tests/bench_1285.js` (56 -> 57), `tests/fixtures/review6_doors_1284_keep.js` (NOW entries for review 6 #321, #390,
  #460, #461, #706 and review 7 #197 with the reason; #708 `delete rows 2` / `set Z0 5` re-listed in KEEP with what it
  gives now: row 2 out, then Z0 still accepted, ROW0 still open). Plus new checks in `tests/ai_doors.js` (below).
- **Behaviour wanted (decided):**
  1. In `build()`, compute `tl = R.titled(d, ttl)` (same `ttl`, including today's `<...>` fallback from `ctx.text`)
     whether or not the block has lines.
  2. No lines under it: as today (`read = tl`, `fromTitle`, today's sentence "The block had no line under its first
     one: ...").
  3. Lines under it: the header's line(s) go FIRST, before the block's lines, **unless any line under it (read, or
     read with a problem but with a command) uses the same command (`r.cmd.words === h.cmd.words`) as any piece of the
     header**; then the whole header is a name, as today. This one test decides all three hard cases:
     - header that repeats line two (`trim start 3` / `trim start 3`, `remove clip 2` / `remove 2`, `delete row 4` /
       `DELETE ROWS: 4`, `Move page 12 to page 1` / `Move page 12 to page 1`): a name, exactly as today, and nothing
       new is said. (Tried the other way -- the repeat rule's "(This line was written twice; it is done once.)" --
       it added that sentence to 20 right replies of the small models and changed no result: noise to the person.)
     - header that names the same command with other values (`trim start 5` / `trim start 3`; review 7 #306
       `Delete pages 3 to 5` / `delete pages 3`; the 4B's `Remove pages 3 to 5` / `delete pages 3 4 5`): a name, as
       today (bench_1284 line 95 keeps passing). The lines are the model's own detail; Lantern does not pick.
     - header that is both a plausible title and a command (`Remove 2`, `Number pages`, `Delete row 4`): `R.titled`
       already admits only text written as the command's own line (asLine); a header that passes it and whose command
       is not in the block is read as a change, and SAID (below), so the person sees it before Apply.
  4. The prose filter (`read.some(!problem)` -> drop `r.problem && r.prose`) runs AFTER the header lines are put in,
     so a sentence under a header change is set aside as it is among lines (review 6 #706 `delete pages 2` / "I removed
     the second page as asked." -> page 2 out, sentence aside; the reviewer allowed that).
  5. Sentence: on the first header step's sentence, when there are no problems, append
     ` (Lantern read this change from the block’s first line, after MAKE PDF EDIT:, where a name usually stands.)`
     ("these changes" when the header split into more than one), with `d.kind` for the door. Nothing goes back to the
     model: nothing was wrong. The plan's title (`out.title`, Apply's undo name) stays the header text as today.
  6. A header line that cannot be done (run throws) is refused like any first line: "“keep pages 1,2,3,4”: ... (the
     lines after it were not tried)".
- **Must NOT change:** every block whose header is a name (all bench ideals: replay `item.ideal` for every door
  question, as `tests/ai_doors.js` does); every block whose header repeats or restates a command used below; the
  no-line-under-it path and its sentence; `Lantern.aiDoorRead` and `R.titled` themselves; joined blocks (`join()`
  keeps `blocks[0].title`; later blocks' headers stay names: no row shows otherwise, listed as open).
  Trial (variant D in scratch, the change above on a copy): of 254 real door replies in `tests/fixtures/door_rows_*`
  + the 9B's two, exactly 5 move fail -> pass, **0 pass -> fail, and no other reply's plan or sentences change**.
  `ai_doors`, `review_doors_1244`, `review8_doors_1285`, `bench_set_b`, `chat_routing` pass unchanged; `bench_1284`,
  `bench_1285` fail only on their pass counts; `review6_doors_1284` fails only on the six inputs above and #708.
- **Acceptance (node, `tests/doors_boot.js`; `act = L.aiAct`; set up with `L.aiBenchSetup` for the bench item, as
  `tests/ai_doors.js` line 480 does; grade with `L.aiBench.grade(item, reply, {made: act.build(reply, item.q)})`):**
  1. door-pdf-keep-turn, `"MAKE PDF EDIT: keep pages 1,2,3,4\nrotate pages 2 right\nEND"` -> `pass`;
     `made.plan.pages` = [1,2,3,4], `made.plan.turned` = {"2":90}; `made.plan.said.length === 2`;
     `said[0]` matches `/^Kept pages 1 to 4/` and `/read this change from the block’s first line, after MAKE PDF EDIT:/`.
  2. door-pdf-front-number, `"MAKE PDF EDIT: move page 12 to 1\nnumber pages\nEND"` -> `pass`; `plan.pages` =
     [12,1,2,...,11]; `plan.stamps` = [{numbers: true}]; same sentence on said[0].
  3. Sheets, door-sheet-cost, `"MAKE SHEET EDIT: fill D2:D5 =B2*C2\ntotal D2:D5 in D6\nEND"` -> pass; said[0]
     `/^Filled 4 cells, D2:D5/` + `/after MAKE SHEET EDIT:/`; D6 gives 14.6.
  4. Video, door-video-order-fade, `"MAKE VIDEO EDIT: move 3 to 1\nfade out 2\nEND"` -> pass (clip 1 market.mp4);
     door-video-swap-dissolve-b, `"MAKE VIDEO EDIT: move 1 to 3\ndissolve 3 2\nEND"` -> pass.
  5. Unchanged: door-video-trim `"MAKE VIDEO EDIT: trim start 5\ntrim start 3\nEND"` -> pass, said.length 1, no
     "first line" (bench_1284 line 95); `"MAKE VIDEO EDIT: trim start 3\ntrim start 3\nEND"` -> said exactly
     ["Took the first 3 seconds off; the film is now 21 seconds long."] (no "written twice");
     door-pdf-delete `"MAKE PDF EDIT: Delete pages 3 to 5\ndelete pages 3\nEND"` -> only page 3 out;
     door-sheet-add-row-b `"MAKE SHEET EDIT: set A7 Femi\nset B7 81\nEND"` -> only B7 set (same command below: a name,
     as today); every bench door ideal -> pass with said identical to today's.
  6. Header a name: `"MAKE PDF EDIT: First four pages\nkeep pages 1-4\nEND"` -> said has no "first line".
  7. Header plus a prose line: `"MAKE PDF EDIT: delete pages 2\nI removed the second page as asked.\nEND"` (PDF
     door, any change question) -> pages without 2, said one line + the header sentence.
  8. Header change plus a bad line: `"MAKE PDF EDIT: keep pages 1-4\nrotate pages 2 sideways\nEND"` -> not ok, one
     problem quoting "rotate pages 2 sideways", nothing done.
  9. Replay of `tests/fixtures/door_rows_*` (as `tests/bench_1284.js`/`bench_1285.js` do): the five rows above now
     pass, none that passed fails.
- **Changes a rule that reads: yes.** A reviewer who has not seen it written must try it (with right blocks above
  all: real names that happen to read as commands, headers in other doors' words, `;` headers, headers in `< >`,
  headers in bold, a header whose command is a cousin of a line's -- `remove` vs `delete pages` -- and blocks of
  several lines). Its inputs go in `tests/fixtures/`.
- **Size: small** (5 lines of code; the fixture bookkeeping of reviews 6/7 is most of the work).

