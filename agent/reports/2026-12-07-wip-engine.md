IN PROGRESS since 2026-12-07T19:28Z

# 2026-12-07: the engine build on its way into the repository (wip)

**Finished in 1.24.47** (`agent/reports/2026-12-07-1.24.47.md`). What follows is as it was written before. This branch (`wip-2026-12-07-engine`) holds Lantern 1.24.46 with
Adam's built-in engine in the source and the foreman kit in `tools/`. The whole
`npm test` has not been run on it, the version is not bumped and there is no
changelog entry. It is job zero for the lead (`LANTERN_LEAD.md`).

## What Adam brought (2026-12-07)

Two files: `pcs-foreman_job_lantern16.html` (PCS Foreman 0.4.1 with the finished
job "Lantern Job 16", one order, engine16) and its output,
`Lantern_Office_Suite.html`. His words: "the biggest is the incorporation of the
AI server into the html file itself that only needs the model weights file ...
I believe we may be more efficient going forward if we use you (Fable) as the
integrator and use Opus models to do the work as laid out in the
pcs-foreman_job_lantern16 way". Then: workers inside the one daily Fable
session; the engine build into the repository as 1.24.47 through the full test
run; the three lane branches dropped; the lead run from a fresh session, with
what it needs carried by the foreman's pack.

## What was done in this session

- The foreman file was unpacked by reading its data (its code was not run) and
  read: the playbook, the order, the report, the two specs.
- The job's source was compared with `src/lantern.inner.html` of 1.24.46: 5,655
  lines added, 4 changed (all in AI_APP), nothing else. 64 modules are new; the
  other 584 are the same.
- That source is now `src/lantern.inner.html`; site and bundle were built with
  the repository's own tools, and **the bundle is Adam's attached file byte for
  byte**. `tests/structure.py`, `tests/pc_compat.js` (649 modules, 0 errors,
  227 over 2,500 tokens as warnings) and `tests/regex_quotes.js` pass.
- Added: the foreman kit (`tools/foreman.mjs`, `tools/PLAYBOOK.md`,
  `tools/README.txt`, the Studio it runs, `tools/examples/`,
  `tools/foreman-src/`), `LANTERN_AI_SPEC.md`, `LLM_SPEC.md`,
  `foreman.config.json`, `foreman.probe.js`, the job's plan as
  `agent/orders/2026-12-07-engine16.json`, and `LANTERN_LEAD.md`.
  `node tools/foreman.mjs init Lantern_Office_Suite.html` was started from the
  root and printed its map (15 layers, 649 modules); then
  loaded the page in a browser: ready, no console errors, and the probe's five
  areas (suite, llm, route, panel, library) recorded with no failure, in 365
  seconds on a software GPU. So the engine's own checks pass on the bundle the
  repository builds.
- `CLAUDE.md`: "The foreman way" in place of the lanes, "The built-in engine",
  the ES5 rule said to be the classic script's. `agent/LANES.md` marked
  superseded. The queue and the questions.
- The scheduled tasks: the integrator's task is now "Lantern lead" (every
  day at 20:48 Central, on Fable, its workers on Opus inside it) and is switched
  on; its first run is job zero. The three lane tasks stay paused.

## Not done, and not tested

- The whole `npm test` on this build. No suite has seen the engine.
- The engine itself was not run here beyond what `foreman init` does: this
  session has no GPU. Adam's own figure (set A on the 35B, 130 of 134 in 1,781
  seconds) is his run, on his laptop.
- The kit's scripts and README still describe a model server.
- The lanes' branches hold work that is now on no version (the queue says
  what).

## Adam's answers, the same day

- The content lane's ready work: "redone as orders" (the queue, item 3).
- The starters: one, which assesses the computer and starts the best
  available, the built-in engine or the server, never both; a person can
  switch in the AI tile's setup (the queue, item 1; his words in `CLAUDE.md`).
- Which engine is the reference: "we should keep data for both to compare"
  (the queue, item 4).
- How the workers' usage is counted: the first job's message says whether
  they ran on Opus.
