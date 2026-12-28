# What moves when the Tile Maker goes in, and what the wiring agent changes (2026-12-28)

Tried by the planner: last night's nine modules, unchanged, put after GUIDE_VOICE in a scratch copy of 1.24.69, and about 70 of the 299 node suites of `tests/run_all.js` run on it one at a
time, chosen because they hold counts, lists, prompts, search scores or an older version. **The other suites and all browser tests were not run**: the first whole `npm test` may still find one.
The new words of W1 to W4 move the rarity of words again, so **every value below is made on the merged version, not copied from here.** Read each difference before it is kept.

## The README's seven, checked

| | File | Holds today | Seen | What to do |
|---|---|---|---|---|
| 1 | `tests/fixtures/split_assist_chat/` and its line in `run_all.js` | `old_1.24.67.json`; 1.24.69 replays it as identical | **Not 11 of 1,021: 949 conversations differ**, and `system` and `budget`. The full prompt names every tile: it now ends "Voice, Tile Maker." and says 356 lessons and help guides, not 355. (The 11 were counted without the screen and the guide.) New key `madeTile`; `forgeLook` will be another | First prove it by program: take the words of row 2 back out of the new page's messages, and the rest is 1.24.69's byte for byte. Then `record` a new `old_<version>.json`, point the `run_all.js` line at it, and say why there |
| 2 | `tests/review_12456.js` | `voiceBack` | 148 rows fail; **with the five changes at the right all pass (tried)** | `", Text Reader, Voice."` becomes `", Text Reader, Voice, Tile Maker."`; `355 lessons` 356; `49 tiles, 311 lessons, 44 help guides` 50 and 45; take out also `\n- Tile Maker -- Make a small tile of your own and try it in a closed frame`; `, 32 chat commands)` back to 31. Its comment says so |
| 3 | `tests/fixtures/foreman_probe.json` | `suite.order` 49, `suite.tiles` 49, the list of apps | not run (a browser) | `node tests/foreman_probe.js --keep` after the merge. May move: those two to 50, `madetiles` among the apps, and `made_read`, `made_frame`, `made_keep`, `made_ai`, `made_app`, `made_look`, `forge_warn` from "not built". Nothing else |
| 4 | `tests/voice_entries_1267.js` | two modules, two entries | three more entries | MODS gain `MADE_TILE_APP`, `GUIDE_MADE_TILE`, `AI_MADE_TILE`; ENTRIES gain `tile/madetiles`, `guide/madetiles`, `command/MAKE TILE`; its header says so. **Tried: `review_energy_1261.js` then passes; the three grammars but for row 8 below.** Its `ruled.json` does not move |
| 5 | `tests/lesson_study_1268_shared.js` | 637 entries, `TILES` | 640, a new hash; two rows each in `lesson_notes_1268`, `lesson_saved_1268`, `lesson_pack_1268` | 640; `TILES` made again, once `L.order` is seen to be 1.24.69's with `madetiles` at its end. `LESSONS` may not move (it did not) |
| 6 | `tests/ai_actions.js` line 59, `tests/music.js` line 194 | sixteen actions, ending `code,music` | one row each | seventeen, ending `code,music,tile` (and "music last" becomes "music, then tile") |
| 7 | other counts | | see below | |

## Four that the README does not have

| | File | Seen | What to do |
|---|---|---|---|
| 8 | `tests/energy_bill_card.js` C3, `tests/supply_days_grammar.js` D3, `tests/dozen_grammar.js` D3 | One question ("[GX-5000 generator manual] How often should I change the oil ..."): its second and third passage change places (34.956 against 34.953). The same three lessons. They compare the WHOLE page with the old version | Compare the page with the entries cut out (`SV`, as C1 and D1 do). With the guide, the tile and the action cut out the order is 1.24.69's (tried) |
| 9 | `tests/fixtures/review_1268_lesson_notes/before.json` (`tests/review_lesson_notes_1268.js`, `moved/search`, `moved/tiles`) | both hashes | `entryHash` passes over the three new entries, as it does over the Voice's guide: then `search` must be the kept hash again. `tiles` made again (the hash of row 5). `lessons`, `cards`, `study` may not move |
| 10 | `tests/fixtures/repair_kept.json`, `stray` (`tests/repair.js`) | "a gear with 48 teeth drives one with 16 teeth ..." is no longer given a repair lesson where it was not wanted: a hair under the bar now | Look on the merged page. If so still: take it out of `stray`, with a word in `note`. If another comes IN, stop and look |
| 11 | **`tests/structure.py` and `tests/regex_quotes.js` fail on the drafts** | a backtick in MADE_TILE_READ; a quote in a regex of MADE_TILE_FRAME | orders t1 and t2. No record to change |

## The drafts' own tests (they come back into `tests/`)

- `made_tile_ai.js`: "build: MAKE: tile is answered with the block's format" cannot pass (`aiAct.build` gives null for a heading with no kind): take the row out, and say so in the file.
- `made_tile_app.js`: "with no AI, no store and no frame support it mounts, and says which is missing" passed last night only because MADE_TILE_ASK was a stub. On the whole page the missing AI is told on pressing Make it.
  Mend the row: write something, press Make it, and look for AI in `mt-out`.
- `T.LABEL`, `T.RULED`, the third line in `PROBE_SNIPPET.js`: SPEC2's words (CHECKS2.md, first part).
- `made_tile_frame.py`: the row of the name lookup is turned round (CHECKS2.md, 3).
- `tests/run_all.js`: their five lines, and three new ones (`made_tile_look.js`, `forge_warn.js`, `forge_look.js`).

## Forge and Chat's card (f1), the AI's reading (t6, f2)

- No kept record holds the words of Forge's screen or of Chat's card (searched). `tests/jul20_forge_chat.js` looks for "staged for review", which stays.
- `Lantern.forgeLook` is a new key: row 1. The new commands have no `usage`, so the catalog and the 640 entries do not move by them. No prompt moves by them with nothing kept: checks 19 and 32.

## Seen NOT to move

boot_tour, catalog_1238, chat_routing, code_lab, small_models, sheet_functions, ai_make_docs, ai_doors, ai_layer, bench_set_b, bench_run9, bench_run11, bench_1244_4b, bench_1245_small, bench_1247, bench_1251, bench_1255, bench_1257, health, health_sources, farming, food, lesson_search, library, prompt_order,
prompt_cache_rule, answer_shown, review_12457, puzzles, music_bars, open_modules, tools_fit, text_reader, docx, pptx, xlsx, scene, voice_help_1267, the voice reviews 5, 6 and 7, the restore suites, review2_lessons_1268, jul20_forge_chat.
`compose_isolation.js` and `ai_isolation.js` (they cut modules out one by one) were stopped, not finished.

## Not tests

`agent/DOORS.md`: a row for Tile Maker (Make: TILE; Look: `LOOK: made tile`, `TRY TILE`), and Look for Forge; `agent/CAPABILITIES.md`: a row for the tile and its lines; the README of the drafts: that it went in; `agent/QUESTIONS.md` 0u; `agent/QUEUE.md`. The site and the bundle are built again as always.
