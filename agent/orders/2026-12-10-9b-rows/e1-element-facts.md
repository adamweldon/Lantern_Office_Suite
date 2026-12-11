# Sub-lead s4: iron-symbol-b, silver-conductor, seasons-cause (9B, Lantern 1.24.52, built-in engine)

Scratch evidence in this folder: `chem_data.js` (CHEM_DATA cut out, loads in node),
`seasons_check.js` (replays the seasons row through LIBRARY_CHECKS as it is and with each candidate fix).

## What happened, row by row

### iron-symbol-b (set B, `tests/fixtures/lantern-bench-202612101811-setb-9B.json`)
- Round 1 (7.5 s): with the full prompt (ASSIST_CORE `A.buildPrompt`, "prompt": "full"), the 9B replied at once
  `ANSWER: Not in my library.` (no LOOKUP). The prompt says "For a fact about people, places, history, science or
  health (never a dose), reply LOOKUP: ..." and then "If neither the functions nor the encyclopedia can answer it
  ... reply exactly: ANSWER: Not in my library." with the example "Q: Who won the last election? / ANSWER: Not in my
  library." The 9B did this first on 8 of 20 set-B fact rows and 7 of 20 set-A ones; Lantern's fallback rescued all
  but this one.
- Round 2: `A.solve` (ASSIST_CORE) treats the decline as a request to look: `look(question, "")`, so
  LIBRARY_ENGINE `LIB.lookup` searched the whole question. Ranking gave `Chemical symbol`, `Substance (chemistry)`,
  `Symbol` - not one says what iron's symbol is. The `more` rescue (1.24.18) never fires: it is only for a
  question that names something with a capital letter, and "iron" is lower case. `libraryPointer` found nothing. The
  9B declined again: right, from what it was shown.
- Other models: every 35B run of this row (server, 1.24.36 to 1.26.x fixtures `bench_run_126*_35b_setb.json`,
  `train/runs/lantern-bench-2026111*.json`) wrote `LOOKUP: iron chemical symbol`, got Wikipedia's Iron article as
  [2] ("Iron is a chemical element; it has symbol Fe ...") and passed. The difference is the model's search words;
  the question's own words find the wrong articles.
- Lantern already holds the fact: CHEM_DATA (`Lantern.chem`, 6,479 chars) has all 118 elements as
  `{z, sym, name, mass, group, period}`; header: "Standard atomic weights (IUPAC conventional); for elements with
  no stable isotope, the most-stable mass number." The 34 integer masses are those mass numbers (Tc 98, Pm 145, Po
  209 ... Og 294). CHEM_CELLS gives `ATOMICMASS("Fe")` (symbol in, mass out) only; nothing gives symbol <-> name <->
  number. Nothing hands an element's fact to the model for a fact question.

### silver-conductor (set A, `train/runs/lantern-bench-202612101326.json`)
- Round 1 `LOOKUP: electrical conductivity metals`; passages `Electrically conducting yarn`, `Conductive
  metal-organic frameworks`, `Electrical resistivity and conductivity` - none names the best conductor (the
  resistivity lead defines the quantity only). Round 2 decline: right from what it had.
- Every earlier run (35B server and the 35B on the built-in engine, 1.24.51, 2026-12-09) wrote "metal highest
  electrical conductivity" and got Silver as [3]. The 9B dropped "highest". So: the model's search words, on one
  row, one model, one run. Lantern has no conductivity or resistivity table (grep: none in src), and making one is
  new figures (needs a named source and a checker).
- **Leave it failing.** One row moving is not a finding (CLAUDE.md, Evidence).

### seasons-cause (set A, same run)
- The reply was NOT cut by the model or by the checker. The row's `reply` is cut at 600 characters by the bench's
  row recorder (AI_BENCH, line ~28012: `reply: String(text).slice(0, ... : 600)`); the grade was made on the whole
  reply before that. typhoid-cause-b ("...which causes typhoi") and tb-cause ("Facts from the inf") are cut the same
  way: all three are exactly 600 characters.
- The check was right to fail it. The answer adds "the Sun being higher in the sky during summer months and
  increases solar flux [1]"; none of its three quotes says that, and QUOTE [3] whole ("... warmer weather in summer
  than in winter.") would not either. The sentence that does is passage [1]'s "It is Earth's axial tilt that causes
  the Sun to be higher in the sky during the summer months, which increases the solar flux." - never quoted.
- Why the model did not mend it: LIBRARY_CHECKS `verify` -> `unsupported()` listed the missing words "being,
  higher, sky, months, increases, solar, flux", then `pointTo(ws, sources)` looks for one sentence holding EVERY
  word, and "being" is in none (the passage says "be"; `akin()` needs 4+ letters). So the line went back as
  "...: QUOTE the sentence from the passage that says it" with no sentence: design rule 3 broken by one auxiliary
  verb. Replayed (`seasons_check.js`): with `pointTo` passing over "being", the problem reads "... passage [1] says
  it in "It is Earth's axial tilt that causes the Sun to be higher in the sky during the summer months, which
  increases the solar flux." - QUOTE that sentence", and the reply with that QUOTE verifies ok.
- Tried and rejected: putting "being" in `WEAK`. It drops "being" from the answer's added words, so 6 missing of 12
  is no longer "more than half" and the unquoted claim PASSES as written. That lets an unsupported claim through.

---

## Order 1: An element's facts from Lantern's own periodic table, with the question (ELEMENT_FACTS)

- **Rows:** iron-symbol-b (9B, set B). Kind: any question that asks an element's symbol, name, atomic number or
  atomic weight, in Assist, the bench and Chat (all reach the library through `Lantern.assistLookup`).
- **Root cause:** ASSIST_CORE `A.solve` -> `look(question, "")` -> LIBRARY_ENGINE `LIB.lookup`: the question's
  words rank "Chemical symbol" and "Symbol" over "Iron"; the `more` rescue needs a capitalised name. Lantern's own
  table (CHEM_DATA) is never offered (design rule 4).
- **owns:** a NEW module `ELEMENT_FACTS` (expect 5,000 - 8,000 chars; must stay under 2,500 tokens). Nothing else.
  - Sits after `LIBRARY_CHECKS - END` and before `LIBRARY_PANEL - START` (after LIBRARY_ENGINE, which sets
    `window.Lantern.assistLookup` when it loads at line ~31708; ASSIST_CORE and ASSIST_CHAT read the hook at call
    time, so a wrapper set here is what they call).
  - Header: `// Depends: CHEM_DATA (Lantern.chem), LIBRARY_ENGINE (Lantern.assistLookup, Lantern.library.prompt,
    Lantern.library.morePrompt) -- feature-detected` / `// Exports: Lantern.elementFact(question) -> {elements, asks,
    title, text} | null; wraps Lantern.assistLookup`.
  - Registration pattern to copy (the hook is a replaceable function; AI_NEED_ANSWERS and the LIBRARY_ENGINE timing
    wrapper do the same): 
    ```
    var prev = window.Lantern.assistLookup;
    if (typeof prev !== "function" || !window.Lantern.chem) return;
    window.Lantern.assistLookup = function (question, query, opts) { ... prev.apply(this, arguments) ... };
    ```
  - Source-object precedent for a passage that is Lantern's own (LIBRARY_CATALOG line ~83386):
    `{ n, title, bookTitle: "Lantern’s own lesson", text, suite: true, ... }` with no `url`
    (LIBRARY_CHECKS `assistSourcesView` already draws a source without a url as plain text).
- **Behaviour wanted:**
  1. `Lantern.elementFact(question)` reads the QUESTION only (never the model's LOOKUP words). It returns a fact
     only when BOTH hold:
     - it asks what the table gives: the symbol ("chemical/element/atomic symbol", or "symbol for/of" directly
       followed by an element's name, optionally "the element"), the atomic number ("atomic number", "proton
       number", "how many protons"), the atomic weight ("atomic weight", "atomic mass", "relative/standard atomic
       weight"), or which element has a given symbol / atomic number ("which/what element has (the) symbol X",
       "what element is number N", "atomic number N");
     - it names the element: an English name as a whole word, any case (aliases: aluminum/aluminium,
       cesium/caesium, sulfur/sulphur); a symbol ONLY when it follows "symbol" (optionally "is") or stands in
       quotes, matched in exact case ("Au", not "au"), since I, In, As, At, Be, He, No, S, U, W ... are English
       words or letters; an atomic number 1 to 118 after "atomic number"/"element number".
     It returns null when: the name is followed by a compound word (`dioxide`, `monoxide`, a word ending
     `-ide`, `-ate`, `-ite`: "carbon dioxide", "sodium chloride"); the question is about "my/your/our" thing
     ("the symbol on my iron"); "mercury" without "chemical"/"element"/"atomic"/"periodic" in the question (the
     planet has a symbol too); "molar mass" (that is MOLARMASS, a tool question); nothing the table holds is asked
     (melting point, uses, dangers, discovery, price).
     Several elements named with one ask ("symbols of sodium and chlorine") -> each, up to four.
  2. The passage, one sentence per fact, figures exactly as CHEM_DATA has them (`String(e.mass)`), nothing else:
     `"<Name> is a chemical element with the symbol <Sym> and atomic number <z>. Its standard atomic weight is
     <mass>."` For an integer mass: `"... It has no standard atomic weight; the mass number of its most stable
     isotope is <mass>."` Title `"<Name> (Lantern’s periodic table)"`, `bookTitle: "Lantern’s periodic
     table (IUPAC standard atomic weights)"`, `own: true`, no url. No category, group words, or any figure the
     table does not hold.
  3. The wrapper: `ef = elementFact(question)`; if null, return `prev(...)`'s promise unchanged (same object). Else
     await `prev(...)` (may be null: no library). The table passage becomes [1]; each library source and each
     `more` entry is copied with `n + 1`; `prompt` is rebuilt with `Lantern.library.prompt(question, sources,
     lk.query, lk.detail)` and `morePrompt` with `Lantern.library.morePrompt(...)` when `more` has entries. With no
     library result: `{ query: "", sources: [table], detail, more: [], prompt }` where the prompt's first line says
     the passage is from Lantern's own periodic table, not "the offline encyclopedia".
- **Must NOT:** act on the model's LOOKUP words; change, drop or reorder the library's passages beyond the +1;
  act on a question that only mentions an element; add a figure that is not in CHEM_DATA; edit CHEM_DATA,
  LIBRARY_ENGINE, ASSIST_CORE or the bench; add a formula function. (A function was weighed and left: a fact
  question is graded on a quoted source, a function returns a number not a symbol, and the passage serves Assist and
  Chat alike. If one is ever added, Excel has no ELEMENT/ATOMICNUMBER, but check the list then.)
- **Acceptance check (write before work; jsdom page with the whole script and a stand-in Kiwix, as
  `tests/bench_set_b.js` / `tests/library.js` build it; stand-in articles "Chemical symbol", "Symbol",
  "Substance (chemistry)" only, no "Iron"):**
  - `Lantern.elementFact("What is the chemical symbol for iron?")` -> `elements[0].sym === "Fe"`, `text ===
    "Iron is a chemical element with the symbol Fe and atomic number 26. Its standard atomic weight is 55.845."`
  - `await Lantern.assistLookup("What is the chemical symbol for iron?", "")` -> `sources[0].n === 1`,
    `sources[0].title` starts "Iron", `sources[0].text` as above, `sources[1].n === 2` and is a stand-in article,
    `prompt` contains `"[1] Iron"` and ends with `"QUESTION: What is the chemical symbol for iron?"`.
  - Replay of the row: `Lantern.assist.solve(q, { call })` with a stub `call` that answers `ANSWER: Not in my
    library.` first, then (only if the prompt it is given contains "symbol Fe") `ANSWER: The chemical symbol for
    iron is Fe [1].\nQUOTE [1]: Iron is a chemical element with the symbol Fe and atomic number 26.` ->
    `Lantern.aiBench.grade(item, res.text, res).pass === true` for the iron-symbol-b item. The row as written
    (both turns `ANSWER: Not in my library.`) still fails "declined".
  - Same kind, other wordings (elementFact):
    - "Which element has the symbol Au?" -> Gold, 79, 196.97
    - "What is the atomic number of oxygen?" -> O, 8
    - "What element has atomic number 79?" -> Gold
    - "What is the atomic weight of sodium?" -> text holds "22.99"
    - "What are the chemical symbols for sodium and chlorine?" -> Na and Cl
    - "What is the symbol for aluminum?" -> Al
    - "What is the atomic mass of technetium?" -> "no standard atomic weight ... 98"
    - "What is the chemical symbol for mercury?" -> Hg
  - Left alone (`elementFact` null, and `assistLookup`'s result is `===` what LIBRARY_ENGINE returned):
    "How do I get iron stains out of a shirt?", "Is lead paint dangerous for children?", "What is the melting
    point of iron?", "What does the symbol on my iron mean?", "What is the symbol for Mercury?" (planet),
    "What is the molar mass of carbon dioxide, CO2?", "What is the symbol of carbon monoxide?", "Which metal has the
    highest electrical conductivity?", "What is the symbol for the ohm?", "Who discovered oxygen?", "What is the
    chemical symbol for table salt?", "How much iron does a pregnant woman need?"
  - `npm test` whole; tests/library*.js and bench_set_b.js unchanged in result.
- **Adds a rule that reads:** yes (which questions ask an element's fact, and which element). A reviewer who did not
  write it makes questions of their own, right ones above all, and tries to break it.
- **Size:** small (one new module under 10,000 chars, exact check), with the reviewer.

