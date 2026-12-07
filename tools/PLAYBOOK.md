# Foreman playbook

How one lead agent turns a single request into a working monolith using many
workers at once. The human states the request and gets one file back.

## Who does what

| Role | Is | Does |
|---|---|---|
| Human | the user | States the request. Reviews the finished file. |
| Lead | one agent (you) | Reads the contracts, writes the plan, hands out packets, relays failures. Writes no module code. |
| Worker | one agent per order | Edits only the modules its order owns, until its self-check passes. |
| Foreman | `foreman.mjs`, a script | Enforces every rule below. Splits, merges and gates with the Studio's own engine. Runs the result in a browser. |

Rules live in the foreman, not in anyone's good intentions. A worker that breaks
one gets a specific failure message and fixes it; nothing broken reaches the merge.

## The seven rules

1. **One writer per module.** In any wave, a module belongs to exactly one order.
2. **Every module exists before work starts.** New modules go in first as stubs with their final name, position, `Depends:` and `Exports:`.
3. **Contracts hold still.** What a module exports keeps its name and call shape for the whole wave. Additions are fine. A breaking change needs one order that owns the module and every caller.
4. **Workers reach other modules only through `Exports:`**, and declare it under `Depends:`. A dependency must sit earlier in the file.
5. **A worker never edits a module it does not own.** It reports `BLOCKED: need <what> from <MODULE>` and the lead re-plans.
6. **Integration is a script.** Merge queue, Studio gate, link check, browser run. A failure goes back to the order that caused it, with the message.
7. **The source file is never written.** Output is a new `<name>_merged_<date>` file.

## The loop

```
node tools/foreman.mjs declare <monolith>     once per monolith, only if init says so (see 0.)
node tools/foreman.mjs init <monolith>        once per source file
  read .foreman/CONTRACTS.md
  write orders.json
node tools/foreman.mjs plan orders.json       fix until "Plan accepted"
node tools/foreman.mjs start                  stubs go in, one packet per order
  dispatch every worker of the wave at the same time
node tools/foreman.mjs integrate              repeat until DONE (or the next wave is cut)
node tools/foreman.mjs pack                   one html that carries the kit and the job: hand it to the human
  deliver <name>_merged_<date> and .foreman/REPORT.md
```

The kit arrives as one file, `pcs-foreman.html`. `node pcs-foreman.html` in the
project folder unpacks it into `tools/` (this playbook, the foreman, the Studio it
runs, examples, source). Opened in a browser, the same file has download buttons
and this playbook to read.

### 0. First time on a file

`init` takes the monolith as it is: plain source, or a compiled standalone bundle
(`__bundler` template plus packed assets, as Lantern, Starfall and the Music Studio
ship). For a bundle it works on the source inside, runs the browser on the source put
back into the same wrapper (so packed libraries such as an MP3 encoder still load
offline), and writes the output as a bundle with the same assets. The re-bundle is
exact: `init` refuses a bundle it cannot rebuild byte for byte.

If `init` notes that no module lists `Exports:`, run `foreman declare <monolith>` once
and `init` the file it writes. Without exports a worker can keep calling what its
module already calls, but the first call into anything new is BLOCKED on that
module's owner. `declare` writes only `Exports:` lines; a worker adds a `Depends:`
line to its own module when it starts using another one. Declaring every existing
dependency at once can surface circular dependencies, and the Studio's merge gate
quarantines those.

A behaviour probe is what lets workers touch logic nobody can see or hear. Give it
one key per area (`snd_StringsMath`, `drum_export`, `ui`…) so a plan can name exactly
which areas it means to change, and make it deterministic: seed `Math.random`, render
offline, round to a few significant digits. Run `smoke` on the file three times and
compare before relying on it.

### 1. Read the map

`init` prints layers, hubs and plug-in families, and writes `.foreman/CONTRACTS.md`:
one card per module with its `Depends:`, exported signatures and a summary. Read
all of it up to roughly 150 modules. Beyond that, read `foreman graph`, then pull
cards with `foreman contracts NAME NAME…`.

### 2. Write the plan

Turn the request into orders. Good plans follow these habits:

- **Prefer a new module to an edit.** Plug-in families (`LEVEL_*`, `RULE_*`, `*_MATH`…; `init` and `graph` list them by first or last word) exist so that a feature is one new module that registers itself. New modules never contend. Where adding a family member still means editing hub modules (a hard-coded list, a switch), the first job is a registry those hubs read from; after it, members land side by side.
- **One order is one coherent change:** one to four modules, under about 12,000 tokens of owned code.
- **Decide every shared detail yourself, now.** Anything two orders must agree on (a function signature, an event name, a look name, a data key, an element id) is fixed in the plan: code contracts as a `create` stub, data contracts in both orders' `goal` or `notes`. Workers do not negotiate with each other.
- **A new symbol that two orders need goes in its own stub module.** A symbol that does not exist in the base can otherwise be used only by the order that adds it.
- **Hubs:** a module with many consumers can be edited, but only by adding. The plan step warns when an order touches one.
- **Use `after` only when an order must read another's finished code,** or when two orders must edit the same module in turn. Each `after` adds a wave and costs a round.
- **Say what behaviour should change** in `expect.probeChanges`. Any other change in the probe fails integration.
- **Write the acceptance checks into the probe before anyone starts,** and tell each worker which part of the probe is theirs to run. Every fault you name in an order should have a line in the probe that fails on the untouched file (run it once to see it fail: a check that cannot fail proves nothing).
- **Put what several orders share in one spec file** beside the monolith (conventions, state shapes, event names, who calls what) and have every order's notes point at it.
- **Screens come after the logic they show.** An order that builds a screen or a camera shot needs the finished modules under it to be judged by eye: give it `after` the orders it displays, so it lands in a later wave.

`orders.json`:

```json
{
  "request": "the user's request, verbatim",
  "expect": { "probeChanges": ["levels", "looks"] },
  "create": [
    { "name": "LOOK_ALPINE", "after": "LOOK_DESERT", "depends": ["LOOKS"], "exports": [],
      "boundary": "one line, optional", "stub": "/* filled in by its owner */" }
  ],
  "orders": [
    { "id": "w1", "title": "Alpine look", "goal": "Register the look 'alpine' …",
      "owns": ["LOOK_ALPINE"], "reads": [], "after": [], "breaking": [], "notes": "" }
  ]
}
```

A stub must define everything it lists under `exports`, with the final parameter
list, and do nothing: `function fmtSpeed(mps, units = 'mph') { return ''; }`.
`start` refuses stubs that do not fit the file or that change how the page behaves.

A stub may hold finished data (default tables, labels) and a minimal working path
for tests, as long as the page still behaves the same. The control-layer job's
SIXDOF stub already passed a simulated device through, so the HUD and the binding
layer could be built and tested against it in the same wave as the real reader.
Say in the order that the owner must keep that behaviour.

**Staging the probe.** During every integration run the page has
`window.__foreman = { wave, waves }`, so a check for something a later wave builds
can wait for it: `const last = !window.__foreman || __foreman.wave >= __foreman.waves;`.
Record the fact every time and hold back only the failure
(`r.radar = !!el; if (!r.radar && last) fail(…)`). If the result's shape depends on
the wave, a later job that never touches that feature fails with "behaviour changed".

### 3. Dispatch

`start` writes `.foreman/work/<id>/ORDER.md` for every order in the current wave.
Launch all of them in one step so they run side by side. Each worker gets this
and nothing else:

> You are one worker on a shared codebase. Read `<absolute path>/ORDER.md` and
> follow it exactly. Edit only the files it lists. Run the check command it gives
> until it prints PASS. Reply with the short report it asks for.

Start with up to eight workers per wave. Raise it once a wave comes back clean.
The ceiling you will meet is the account's rate limit, not the foreman.

Add to each worker's message what only the lead knows: which names the page
exposes for testing, which part of the probe is theirs, what the other orders'
reports said that touches this one (second wave onward), and what a good result
looks like in numbers. Ask for those numbers back.

A worker whose new module is not wired into the page yet can still run it: in a
scratch copy of its candidate (never in `owned/`), add its names to the page's
test handle just before the last module ends, then `try` that copy:

    sed 's#^// MODULE: MAIN END#Object.assign(window.__lab, { MYMOD, myFn });\n&#' candidate.html > test.html

Wait for every worker's report before `integrate`: a worker that has passed its
check may still be testing and editing.

### 4. Integrate

`integrate` takes orders one at a time. Each is checked against everything
already accepted, so a clash between two workers lands on the second one. Then
the merged file is loaded in a browser; if that fails, the foreman finds the
first order whose work breaks it and takes it back out.

- **Sent back:** forward the exact failure text to that worker (or a fresh one with the same ORDER.md), then run `integrate` again. Three rounds on one order means the plan is wrong: re-plan it.
- **Sent back, but the probe or the plan was at fault, not the order:** fix the probe, or add the key to `expect.probeChanges` in `.foreman/plan.json`. Then `foreman reopen <id>` and `integrate`. An unchanged order is not retried until it is reopened.
- **BLOCKED from a worker:** resolve it without restarting the wave where you can.
  - Nobody else owns the module this wave: `foreman grant <id> <MODULE>`, then tell the worker to re-read its ORDER.md.
  - Another order owns it: relay the request to that order's worker (additions only), then run `integrate` twice so the provider lands first.
  - The order is not worth keeping: `foreman drop <id>`.
  - Anything bigger (a breaking change, a new shared module) waits for the next job, or restart with `plan --force` and `start`.
- **Waiting:** an order whose files have not changed is never accepted as finished.
- **DONE:** report what changed, which probe keys moved, and where the file is. `_session/` is in Studio format; opening the project folder in the Studio shows the same modules and re-does the same merge.

For the next request, run `init` on the new file (the merged output becomes the
source; `--force` replaces the finished job's workspace). Faults found after a
job is DONE are a new job on its output, not a reopen.

## A new monolith from nothing

No file yet, only a request. The lead designs the whole program as a skeleton, and
the skeleton is the plan:

1. Decide the modules: what each is for, what it exports, what it depends on. Aim for modules that end up between a few hundred and 2,000 tokens; split anything that would be bigger now, because workers cannot split modules later.
2. Write one file in the Studio's format with every module present between its `MODULE: NAME START` / `END` lines (`//` comments in script, `/* */` in styles, `<!-- -->` in markup). Each has `Depends:`, `Exports:`, a `Boundary:` line where it has one main entry point, and a stub body with the final names and parameter lists. Lay them out in dependency order. The page must load and do nothing. The last module puts the internals on one test handle (`window.__app = { … }`).
3. Write `foreman.config.json` (its `ready` expression) and `foreman.probe.js`: the request turned into checks. They fail on the skeleton; that is the point. Record the facts every time and hold the failures back until the last wave (see Staging the probe).
4. `init <skeleton>`, then the loop as usual, one order per module or small group. No `create` entries are needed: the stubs are already in the source.

`tools/examples/new-project/` is a complete small case, a stopwatch: the skeleton,
config, probe and four orders. Copy its shape. The skeleton is the whole design;
get it right before anyone starts, because after `start` its names are contracts.

## When one lead is not enough

One lead holds the plan for anything up to about fifteen orders. Past that, or
when the contract map no longer fits in one context, add sub-leads, one per
subsystem:

1. The top lead fixes the contracts **between** subsystems (as stubs) and gives each sub-lead a set of modules and a goal.
2. Each sub-lead returns **orders, not code**, for its own modules only.
3. The top lead joins them into one `orders.json`. `plan` rejects any overlap.
4. Workers and the merge queue are unchanged. There is one queue, however many leads planned for it.

Planning can be a tree. Enforcement stays flat.

## Working alone

No tool for starting sub-agents? You are the lead and then every worker in turn.
Nothing else changes, and nothing is skipped:

1. Plan and `start` exactly as above: the same orders, stubs, probe checks and waves.
2. Take one `ORDER.md` at a time. While you work it, edit only its `owned/` files and treat every other module as read-only, as a worker would. Run its `check` until PASS, and note the report you would have sent.
3. Do not carry a fix across orders. If order B needs something from a module order A owns, finish A with that addition, then do B. Reaching over is the mistake the ownership rule exists to stop, and `check` will fail you for it.
4. When every order of the wave passes, `integrate`. Then the next wave.
5. `pack` after every wave, so a chat that ends does not take the job with it.

It costs the summed time of the orders instead of the slowest one in each wave.
The control-layer job was about 4.7 hours of worker time done in 90 minutes on the
clock; alone it is the 4.7 hours. The checks, and so the result, are the same.

## Moving a job

A job lives in the project folder, and a chat's sandbox does not outlive the chat.
`foreman pack` writes one html that holds the kit and the whole project: source,
working base, plan, probe, shared specs, `.foreman/` with every worker's files as
they stand, and `_session/`. `foreman pack --kit` writes the kit alone.

In the new place (another chat, another model, another machine), in an empty folder:

    node pcs-foreman_job_<name>.html

It unpacks everything, re-addresses the open work orders to the new folder (they
carry absolute paths), and prints where the job stands and what to do next. If
Node refuses the `.html` extension (a folder whose package.json says
`"type": "module"`), use `node - < pcs-foreman_job_<name>.html`.

Pack when a wave is integrated and whenever you are about to stop, and give the
file to the human: it is the only copy of the job that leaves the sandbox. Not
carried: browser screenshots, the last candidate file (`integrate` rebuilds it),
and Playwright itself.

## What the foreman cannot see

- A wrong property on another module's object (`ff.thrust` for `ff.thrustAccel`) passes the static checks. Only the browser probe catches it, and only if the probe exercises that path.
- How things look. The run saves `.foreman/candidate.png`; a person or a reviewing agent should look at it for visual work.
- Languages other than JavaScript get ownership, markers, bracket balance and the Studio gate, but no link check.
- Hardware and anything else the bench does not have. Say so in the plan, give the owner a stand-in to test against, and make the feature adjustable by its user (the control-layer job could not test a real 3D mouse, so it shipped a calibration-by-doing screen).

When a bug gets through, add a line to the project's probe that would have caught it.

After the last wave, run the page once through its real loop (real key and pointer
events, real time), not only through the probe's direct calls, and look at the
screenshots yourself. The probe calls functions; a player presses buttons.

## Where workers come from

- **Claude with agent tools:** the lead spawns one sub-agent per ORDER.md, all in one step.
- **Claude Code:** the same, as subagents or as a scripted workflow; keep `foreman.mjs` in the repo.
- **Plain chat tabs:** paste ORDER.md, its CONTRACTS.md and the owned files; put the returned files in `.foreman/work/<id>/owned/`; run `integrate`.
