# Edits the lead makes to existing tests after the wave (from the two PLAN.md files; not made yet)

C = `    // (1.24.69) the card's own ANSWER line (AI_ANSWER_SHOWN) is meant, and held by tests/answer_shown.js: compared here without it`
(PLAN.md calls that test `answer_shown_1269.js`; it was written as `tests/answer_shown.js`.)

## tests/prompt_order.js, (d) (do NOT record the baseline again)

Line 27, old:

      var L = w.Lantern, A = L.assist;

New (same line, then two more):

      var L = w.Lantern, A = L.assist;
    C
      if (L.aiAnswerShown) L.aiPrompt.assist = L.aiAnswerShown.plain;

## tests/dozen_grammar.js (E2, H1) and tests/supply_days_grammar.js (E2, H1): the same edit in each

Old (line 263 in dozen_grammar, 219 in supply_days_grammar):

      // ---- E. the prompts

New:

    C
      if (L.aiAnswerShown) L.aiPrompt.assist = L.aiAnswerShown.plain;
      if (LD.aiAnswerShown) LD.aiPrompt.assist = LD.aiAnswerShown.plain;
      // ---- E. the prompts

## tests/review7_voice_cuts_1267.js, MODS (line 39)

Old: `"PDF_TEXT", "PDF_VIEW",`
New: `"PDF_TEXT", "PDF_TOLD", "PDF_VIEW",`

## tests/fixtures/review7_1267_voice_cuts/inputs.json, row "id": 13

Old:

       "says": "Shake the bottle well before use. Give the child mL, no more. Keep it cool.||"
    (the one inside row 13; other rows hold other texts)

New:

       "says": "Page 1 of 1 has letters Lantern cannot read: the text below may lack a word or a number. Shake the bottle well before use. Give the child mL, no more. Keep it cool.||"

Totals stay 267 right, 8 known wrong. Rows 11, 12 and 14 must stay letter for letter.

## tests/ai_isolation.js, MODS

Old (in the list, line 8 on): `"AI_BENCH_DATA", "AI_BENCH", "AI_PROMPT",`
New: `"AI_BENCH_DATA", "AI_BENCH", "AI_PROMPT", "AI_ANSWER_SHOWN",`

Old: `"PDF_PAGES", "PDF_TEXT",`
New: `"PDF_PAGES", "PDF_TEXT", "PDF_TOLD",`

## Also (not tests of old behaviour)

- tests/run_all.js: RUN_ALL_LINES.txt in agent/orders/2026-12-27-helps and -pdf (with the prompt_order title).
- foreman.probe.js: the two PROBE_SNIPPET.js, then `node tests/foreman_probe.js --keep`; only `answer_shown` and `pdf_told` should move.
- ORDERS.json packets name `tests/answer_shown_1269.js` and `tests/pdf_told_1269.js <candidate> told tile|reader`. The files written are
  `tests/answer_shown.js <candidate>`, `tests/pdf_told_speak.js <candidate>` (v1) and `tests/text_reader_exact.js <candidate> reader` (v2;
  no part named also runs the "whole" rows with the real PDF_TOLD).
