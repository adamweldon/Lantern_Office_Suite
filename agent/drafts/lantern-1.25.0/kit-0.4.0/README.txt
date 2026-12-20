PCS FOREMAN 0.4
Many AI workers on one Project Context Studio monolith, one file back.

ONE FILE
  The kit travels as pcs-foreman.html. That one file is three things:
    open it in a browser     download buttons (each file, or everything as a .zip), the playbook to read
    node pcs-foreman.html    unpacks the kit into ./tools  (add foreman arguments to run it straight away:
                             node pcs-foreman.html init my_app.html)
    attach it to an AI chat  its first line tells the agent what it is and what to run
  If Node refuses the .html extension (a folder whose package.json says "type": "module"):
    node - < pcs-foreman.html

WHAT IT UNPACKS, ALL UNDER tools/
  foreman.mjs                            CLI entry point, needs Node 18 or newer
  Project_Context_Studio_gate2500.html   your Studio; the foreman runs its engine
  PLAYBOOK.md                            operating manual for the lead AI agent
  README.txt                             this file
  examples/new-project/                  starting from nothing: a stub skeleton in Studio format, config, probe, orders
  examples/pursuit-handling-lab/         config, behaviour probe and a sample plan
  examples/convoy-launch/                job 1 as run: 17 orders in 2 waves, and its shared spec
  examples/convoy-controls/              job 2 as run: 12 orders in 2 waves (fixes + 3D-mouse controls), and its spec
  foreman-src/                           directly runnable source and previously bundled parsers
  visual/                                image comparison, capture, reports and tests
  VISUAL.md                              guide to setting up scenes and approving references
  examples/visual-demo/                  browser-free worked example of visual verification

SET UP A PROJECT
  1. Put pcs-foreman.html beside your monolith and run:  node pcs-foreman.html
  2. Optional but worth it: copy foreman.config.json and foreman.probe.js from
     tools/examples/pursuit-handling-lab/ next to the monolith and adapt them. The probe is a
     few lines of JavaScript that run in the page and return facts about how it behaves.
  3. Review VISUAL.md. Configure scenes before init. No package install or build is needed.
     Browser capture uses an installed Chrome, Chromium or Edge. Set PCS_BROWSER if needed.
     The bundled PNG checks, software renderers and self-tests work without a browser.

RUN A JOB
  node tools/foreman.mjs init my_app.html
  (the lead agent writes orders.json from the request)
  node tools/foreman.mjs plan orders.json
  node tools/foreman.mjs start
  (one worker agent per .foreman/work/<id>/ORDER.md, all at once)
  node tools/foreman.mjs integrate
  Result: my_app_merged_YYYYMMDD.html. The source is never changed.

WHAT IT CHECKS
  Before anyone starts   the file survives split-and-merge unchanged; stubs load and do nothing
  Each worker            only its own modules; markers intact; each module parses on its own;
                         exports keep their call shape; no new unresolved names, undeclared
                         dependencies, private-name use, load-order faults, missing element ids,
                         oversize modules; nothing the Studio gate would block
  When combined          one order at a time against everything already accepted
  In a browser           page reaches ready; no new console errors; behaviour probe matches the
                         source except where the plan said it would change

WITH THE STUDIO
  _session/ is written in the Studio's own format. Open the project folder in the
  Studio to see which modules changed and to redo the merge by hand.

NEW IN 0.4
  Open the packed HTML and select Compare two screenshots offline to check a pair of PNGs.
  The same comparator runs automatically on configured scenes before publication.
  visual --self-test                        exercise the kit and a deliberately broken demo
  visual [candidate] [--base reference]      compare a project, HTML files or two PNGs
  visual --scene ID [--require-browser]      run specific checks
  visual --scene ID --record [--replace]     approve reviewed reference images between jobs
  check ORDER --visual                      render the worker's assembled candidate
  Read .foreman/visual/<label>/report.json or open its report.html offline.

NEW IN 0.3
  pack       one self-unpacking html: the kit, plus the project and its job exactly where
             it stands, so a job can move to another chat, model or machine. --kit = kit only.
  relocate   after a project has moved: re-addresses the open work orders, prints status
             (the packed file runs this for you when it unpacks a job).

NEW IN 0.2
  A worker whose change would put a new warning on the Studio dashboard is stopped
  by `check` and told the fix (0.1 let one through: a name declared mid-list).
  expect.studioWarnings: ["NAME"] in the plan accepts a name on purpose.
  The probe can stage checks by wave: window.__foreman = { wave, waves } is set on
  every integration run, so a check for something the last wave builds can wait for it.
  A module given to an order is only called a stub in its ORDER.md while it still is one.

LIMITS OF 0.4
  Link check covers JavaScript in .html and .js files (not TypeScript).
  Workers cannot delete, rename or split modules; do that between jobs.
  Other languages get ownership, marker, balance and Studio-gate checks only.
  A finished job cannot be reopened: a fault found after DONE is a new job on the output.
  .foreman/manifest.json is not rewritten at DONE; measure sizes on the merged file.

OTHER COMMANDS
  graph       dependency layers, hubs, plug-in families
  contracts   contract cards (all, or the modules you name)
  status      where each order stands
  grant ID MODULE   give a running order one more module (if nobody else owns it this wave)
  drop ID     abandon an order
  reopen ID   take an accepted order back out so its worker can fix it
  check ID --out FILE   also write the merged candidate, so a worker can run it
  try FILE --eval SCRIPT.js [--shot PNG]   load a file headless, run one expression in the page
  smoke FILE  browser run of any file
  pack [--kit] [--out FILE.html]   see NEW IN 0.4
  Open the packed HTML and select Compare two screenshots offline to check a pair of PNGs.
  The same comparator runs automatically on configured scenes before publication.
  visual --self-test                        exercise the kit and a deliberately broken demo
  visual [candidate] [--base reference]      compare a project, HTML files or two PNGs
  visual --scene ID [--require-browser]      run specific checks
  visual --scene ID --record [--replace]     approve reviewed reference images between jobs
  check ORDER --visual                      render the worker's assembled candidate
  Read .foreman/visual/<label>/report.json or open its report.html offline.

NEW IN 0.3
  relocate    see NEW IN 0.4
  Open the packed HTML and select Compare two screenshots offline to check a pair of PNGs.
  The same comparator runs automatically on configured scenes before publication.
  visual --self-test                        exercise the kit and a deliberately broken demo
  visual [candidate] [--base reference]      compare a project, HTML files or two PNGs
  visual --scene ID [--require-browser]      run specific checks
  visual --scene ID --record [--replace]     approve reviewed reference images between jobs
  check ORDER --visual                      render the worker's assembled candidate
  Read .foreman/visual/<label>/report.json or open its report.html offline.

NEW IN 0.3
  clean       remove .foreman/, _session/ and the working base file
