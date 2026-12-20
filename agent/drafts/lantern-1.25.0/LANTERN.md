# Lantern in PCS Foreman

This workspace starts at Lantern 1.25.0. The eight completed orders are recorded in `orders-1.25-completed.json` and `FOREMAN_REPORT.md`. The new index is ready to plan. Write a new plan for your next request. One editable HTML source drives both the installed site and the double-click offline edition. No npm install or model download is needed to work on the code.

## Find the right module

In the packed page, search by module name, hook or description. Select a result to inspect its interface, dependencies and consumers. **View code** reads just that module. **Download module** saves the Studio fragment with its original delimiters. **Everything as one .zip** exports the development workspace.

For a coding agent, attach the packed HTML with the next request. Locally, put it in an empty folder and run the first command once using Node 18 or newer. From an extracted workspace, start with the second command.

    node PCS_Foreman_Lantern_1_25_0.html
    node tools/foreman.mjs status
    node tools/foreman.mjs find "clear thinking"
    node tools/foreman.mjs contracts MIND MIND_LESSONS

The terminal search also checks module bodies. Add `--limit 5` for a shorter list. The complete map lives in `.foreman/manifest.json` and the contract cards live in `.foreman/CONTRACTS.md`. Start small when passing context to another model.

| Area | Useful starting modules |
|---|---|
| Home, app registration and boot | CORE, STYLES, HOME_DESK, HOME_STYLE, SHELL, BOOT |
| Catalog, notes and source checks | SEARCH, FIND_TOOLS, LESSON_STUDY, LESSON_REVIEW |
| Local results in Chat | ASSIST_CHAT, CHAT_LOCAL, SUITE_SEARCH |
| Work and recovery | OFFICE_LIBRARY, STORAGE, BACKUP |
| Layered files and PDF | PHOTO_PROJECT, PHOTO_FILES, PDF_VIEW |
| Clear Thinking and lessons | MIND, MIND_LESSONS, CARDS_STARTERS_THINKING |
| Writing and mail merge | WRITER, COMPOSE_APP, COMPOSE_MERGE |
| Formulas and calculator | FORMULA, SHEET, CALC |
| Music and piano | MUSIC_INST, MUSIC_INST_KEYS, MUSIC_SYNTH |
| Chat and actions | ASSIST_CHAT, AI_ENGINE, AI_ACTIONS, AI_APP |
| Models and generation | MODEL_STORE, RUNNER_CACHE, GENERATE, CHAT_SESSION, LLM_LANTERN |
| Lantern's in-app module editor | MOD_FORGE, FORGE_APP |

## Run a change

Read `tools/PLAYBOOK.md` and `tools/VISUAL.md`. This release already has a baseline. Run `init` only when starting a new job on a completed output or deliberately replacing the baseline. Check `status` first.

Create `orders.json` in the workspace root. For example, an edit to one lesson can use this structure. Replace the sample goal with the actual request before planning.

    {
      "request": "Revise one Clear Thinking lesson.",
      "orders": [{
        "id": "lesson",
        "goal": "Apply the requested text to the relevant lesson and preserve its key.",
        "owns": ["MIND_LESSONS"],
        "reads": ["MIND", "MATH_LESSONS"]
      }]
    }

    node tools/foreman.mjs plan orders.json
    node tools/foreman.mjs start

Each worker reads its own ORDER.md and edits the files in its own `.foreman/work/<id>/owned/` directory. The indexed copies in `_session/` are references while Foreman is managing a wave. Keep both module delimiters, the full header and the existing public call shapes. After the edit, substitute the actual order ID in the check command.

    node tools/foreman.mjs check lesson --visual
    node tools/foreman.mjs integrate
    node tools/foreman.mjs pack --out PCS_Foreman_Lantern_next.html

A completed job records the new source in `.foreman/state.json` under `output`. For a later request, use the exact output name printed by Foreman in `node tools/foreman.mjs init <output.html> --force`. This refreshes the index and replaces the previous job's packets. Save a packed checkpoint first.

## Build Lantern for users

    node lantern/lantern-release.mjs

This writes a fresh `Lantern.zip` from the finished output, or from the initial source before the first wave. The command refuses an active wave without an explicit source and never overwrites a ZIP. To pick another filename, pass both the source and the new ZIP path. To build only the offline edition, use the second command.

    node lantern/lantern-release.mjs <output.html> Lantern_next.zip
    node lantern/lantern-standalone.mjs <output.html> Lantern_Office_Suite.html

The integrated `site/index.html` is named `Lantern.html` in this workspace. The release command restores its path, regenerates the standalone wrapper, sets the service worker's content hash, and assembles the supporting files from `lantern/files/`. It preserves the original release paths, licences and Unix modes. For a new version number, update the version labels in the source and release files as part of that release. Adding a support file requires an entry in both the distribution manifest in the release script and the development file list in `foreman.config.json`. Downloaded models, user documents and local settings stay out of the package.

## Boundaries and checks

- The first 692 modules use the classic script and the shared Lantern namespace. Keep the dash in `// MODULE: NAME - START` and its matching END. Lantern's own Forge editor reads that exact syntax. The second script contains 63 engine modules and uses `// MODULE: NAME START`. Keep the script scopes separate. The release count is 755.
- Prefer guarded hooks and new modules for extensions. Place new modules after a provider in the same script. Preserve the original deferred BOOT and registration order. Keep legacy module boundaries intact during ordinary edits.
- This copy of Foreman 0.4.0 indexes line offsets once per scan, preserves exact gaps, reads multiline Lantern notes, and checks directly assigned, documented namespace members. The index is a navigation aid. Check the implementation for aliases, late registrations and dynamic hooks.
- The initial baseline records 227 modules over the 2,500-token guide, 89 potential missing-name warnings from Studio, five dependency notes that its older gate reads as names, and two dynamic or external DOM ID lookups. No Studio blocking errors or unresolved JavaScript names were found. Foreman compares edits against that starting point.
- Run `node tools/foreman.mjs visual` to repeat the checks. The Node scene exercises Lantern's self-tests, app registration, CSV, Forge, AI registration and QR rendering. The home, phone calculator and library scenes use a local Chrome, Chromium or Edge. Set `PCS_BROWSER` to the executable if needed. Use `--require-browser` for mandatory browser coverage. Review intentional changes through the normal Foreman expectations.
- The standalone and site versions each passed the full library traversal in Qt WebEngine. Foreman's automated Chromium scenes are optional when that executable is missing. The library scene opens every tile, its help and all lessons, checks links, then searches for perimeter. It uses a temporary browser profile.

## Repeat the offline checks

From the project root, run these commands against the trusted project source. The second command also accepts a merged site file as its argument. The standalone edition uses an outer loader, so use the site source here.

    node tools/foreman.mjs visual
    node foreman.visual/verify.mjs Lantern.html

The second command runs the built-in suite, checks the public catalog, verifies CSV and number formatting, exercises 92 calculation cases and 35 planner date cases, then runs 10 isolated storage tests. No network or local model is needed.

See `Lantern_Assessment_1_25_0.md` for the release findings and limitations. The completed plan and report are historical. The archived output name in the report refers to the same bytes now stored as `Lantern.html`.
