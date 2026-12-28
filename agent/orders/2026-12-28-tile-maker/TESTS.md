# The acceptance tests of this wave, as written (2026-12-28, before the modules)

All run one at a time on the untouched 1.24.69 page; each exits 1 with no stack. Their lines are in `tests/run_all.js`
(titles "(1.24.70, order ...)"). The fixed words (W1 to W4, F1, F2, P1 to P7) are typed once, in `tests/made_tile_shared.js`.

| Order | File | Says today |
|---|---|---|
| t1 | `tests/made_tile_read.js` | `module MADE_TILE_READ is not in the page` |
| t2 | `tests/made_tile_frame.js` (and `tests/browser/made_tile_frame.py`, not run) | `module MADE_TILE_PAGE / MADE_TILE_FRAME is not in the page` |
| t3 | `tests/made_tile_keep.js` | `module MADE_TILE_KEEP is not in the page` |
| t4 | `tests/made_tile_ai.js` | `module AI_MADE_TILE / MADE_TILE_CHAT / MADE_TILE_ASK is not in the page` |
| t5 | `tests/made_tile_app.js` | `module MADE_TILE_APP / GUIDE_MADE_TILE is not in the page` |
| t6 | `tests/made_tile_look.js` | `module MADE_TILE_NAMED / MADE_TILE_LOOK is not in the page` |
| f1 | `tests/forge_warn.js` | its modules are there, so 4 rows fail: no `#forge-warn` (3), no F2 on the card (1). 8 rows hold today and must go on holding |
| f2 | `tests/forge_look.js` | `module FORGE_LOOK is not in the page` |

## How far they were tried

- With last night's drafts put into a scratch copy, unchanged: t1 73 of 73 and t2 38 of 38 pass; t3, t4 and t5 fail only on rows that ask for the new words and behaviour.
- **t6 and f2 were run only against empty modules** (they run to the end, no crash). No row of theirs has yet been seen to pass on a right implementation: a worker who finds a row wrong says so.
- `foreman.probe.js`: run in Chromium on the untouched page (every new key `not built`) and on the page with the drafts (`made_read` to `made_app` as expected, `warn: false`).
- `tests/fixtures/forge_warn_1269.json` was recorded from the 1.24.69 page (`RECORD=1 node tests/forge_warn.js`). Never record it again.

## Changed from the drafts

- `made_tile_ai.js`: the `MAKE: tile` row goes through Chat's `MAKE:` command (AI_MAKE_ASK), not `aiAct.build` (RECORDS.md said to take it out; the lead asked for this).
- `made_tile_app.js`: the "no AI" row presses Make it first.
- `made_tile_frame.py`: the name look-up row now passes while a name can still be looked up.
- Probe: the wrong tile of `made_frame` calls `alert` on line 7 (a thrown error reached the page's console, which `tests/foreman_probe.js` fails on). No `forge_look` key: `made_look` holds the Forge half.

## From CHECKS2.md, not turned into a test, or only in part

- 1: `structure.py` and `regex_quotes.js` are in `npm test` already. 2 (the three characters against the drafts): for the lead or a reviewer to diff.
- 3 and 17: the browser runs, and `made_tile_whole.py`, are the lead's.
- 20 and 22: SPEC2 gives no words for "two of that name, the newest, said": only that the newest is shown.
- P4 says "P1 or P2 without its last line": asserted whole for P2; for a list (P1) only its head, a line of it and its end.
- 22: "with a sheet open": compared with `aiDoorAct.look` with no sheet open.
- 24: the whole turn of a change is skipped (and says so) until AI_MADE_TILE has `M.of`. 36: F2 is looked for only when f1's words are in the page.
- 26: each module cut out is only started, with no error.
- 30: "only words added" is: every old line still there in order, at most 10 lines added.
- 32: "which modules are staged?" (the word after the noun) is not asserted either way; SPEC2 names "staged module(s)".

## Seen on the way (today's Forge, not this wave's to change)

Forge's report says `PASSED -- overlay active; it will re-apply on every boot.` after **Deactivate**, **Remove overlay**, **Check** and **Save as staged** too
(seen in the recorded trace). That is false, and F1 tells a person to press Deactivate. For the lead to put to Adam or take as a next order.
