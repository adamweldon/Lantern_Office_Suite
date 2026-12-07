# Draft plan: one starter, and one engine at a time (queue item 1)

Sub-lead's draft for the lead, 2026-12-07 (for the job of 2026-12-08). Orders and
stubs only; no module code. Read from the files on `wip-2026-12-07-engine`
(src/lantern.inner.html at 1.24.46 with the engine). Where something was not
read, it says "not read".

Adam's words (CLAUDE.md, "The built-in engine", lines 578-595; agent/QUEUE.md
item 1, lines 18-37): the starter the page offers assesses the computer and
starts the best available (the built-in engine with a model that fits the
GPU, else the kit's llama-server with the larger model); the AI tile lets a
person switch; one is dropped before the other starts; the page cannot start
or stop a program, so it says when the starter is needed and offers it, and a
person double-clicks it. `Start Lantern (Windows).bat` and the engine's
"Start Lantern.bat" become one; Mac and Linux get the same.

---

## 1. What exists

Sizes are characters, markers included (wc -c over the START..END lines).
Over ~10,000 characters (2,500 tokens) is marked **heavy**.

### In src/lantern.inner.html (classic script, ES5)

| Module | Lines | Size | Exports / what it does | Held by |
|---|---|---|---|---|
| AI_ENGINE | 26253-26485 | 14,027 **heavy** | `Lantern.ai` {engines, register, choice, setChoice, resolve, describe, complete, detect, base, server, onChange, ...}. Choice is store key `ai.engine` (default "auto", line 26283-26284). `AI.server` {checked, sameOrigin, endpoint, model, label, vision, state} (26275); state "ready"/"loading"/"down"/"none". `detect()` looks only on a page served over http(s) (26459-26460): **a file page never sees the kit's server on 8080.** | tests/ai_server_wait.js and others (not all read) |
| LANTERN_SETUP | 26827-27044 | 17,121 **heavy** | `Lantern.lanternSetup`, `Lantern.aiWaitNote`. The one-link starter's corner list (tools/starter, Go), only on a page served from 127.0.0.1/localhost that answers /lantern-setup/status. Not touched by this plan. | tests/lantern_setup.js, tests/starter_page_fresh.js, tests/starter_e2e.py |
| AI_FIT | 28192-28258 | 3,914 | `Lantern.aiFit` | foreman probe `route` |
| AI_WEBGPU_ROUTE | 28260-28325 | 3,810 | Wraps `AI.resolve/describe/canSee/callServer`, `aiWaitNote`, `aiPrompt.active`. Choice "webgpu" -> "webgpu" once registered (28281); "auto" -> server first when `server.sameOrigin` or a hand-set endpoint, else "webgpu" when its `ready()` (28282-28283). **Nothing stops "webgpu" on a page the kit's server serves when the stored choice is "webgpu".** | foreman probe `route` |
| AI_APP | 29322-29418 | 5,867 | Registers the "ai" tile; renders `Lantern.aiPanels` {id, title, order, render(box)} sorted by order; choice buttons Automatic / Built-in (GPU) / On this device / Server (29372). | foreman probe `panel` (checks the built-in section is FIRST: `r.first`) |
| AI_PANEL_DEVICE | 29421-29537 | 8,131 | "On this device" (wllama) section. Not touched. | not read in detail |
| AI_PANEL_GPU | 29539-29644 | 7,777 | Section id "webgpu", order 5: GPU, memory, model, Add models folder / Check and load the best / Forget, Use, file picker, context, Load now, Unload, preload checkbox (`ai.webgpu.preload`). Calls `window.Lantern.llm` at render. | foreman probe `panel` |
| AI_PANEL_SERVER | 29647-29721 | 5,004 | Sections "server" (order 20) and "try" (30). Hint line 29669 says "Laptop kit: run start-lantern and open http://127.0.0.1:8080 ...". | not read in detail |
| GUIDE_AI_SETUP | 29990-30093 | 12,740 **heavy** | Help text; "On a laptop (USB kit)" paragraph at 30006-30013 describes start-lantern. | not read |
| LIBRARY_ENGINE | 30151-30945 | 57,571 **heavy** | `Lantern.library` (defaultEndpoint, detect, ready, onChange). Read only; not touched. | tests/library*.js |
| LIBRARY_PANEL | 31519-31586 | 5,232 | Library section of the AI tile. Not touched. | |
| LIBRARY_STARTER | 31588-31741 | 8,714 | (a) page side: a file page looks at http://127.0.0.1:8081/ when `?library=local` or store `library.local` (31606-31616); (b) the Windows starter text `BAT` (31617-31710): starts kiwix-serve only, never a model server, opens `file:///...html?library=local` in Chrome, else Edge, else the default browser; (c) `Lantern.libraryStarter {name: "Start Lantern.bat", script(), download()}` (31711-31719); (d) AI tile section "library-starter", order 26 (31720-31738). | foreman probe `library` (asserts the name "Start Lantern.bat" and `noModel: !/llama|ollama/i.test(bat)`, foreman.probe.js 127-153) |

### In the engine's module script (modern JS)

| Module | Lines | Size | Exports |
|---|---|---|---|
| LLM_LANTERN | 104055-104201 | 9,739 | `Lantern.llm` {ready, state(), onChange, folders, check, use, loadFiles, contexts, setContext, warm, unload, chat}; registers engine "webgpu"; dispatches window event `lantern:llm` (104102). `unload()` drops the runners and image reader but **keeps the model's headers loaded** (`STORE.model`, 104099), so the engine's `ready()` may stay true and the next question reads the weights again (not verified by running; read from 104086-104099 and LANTERN_AI_SPEC.md line 33). Auto-load at start is skipped when `ai.server.sameOrigin` (104139); weights are read at once only when `L.ai.resolve() === "webgpu"` (104123). |

Held by the foreman probe `llm`, `route`, `panel` (foreman.probe.js 31-125) and
tests/foreman_probe.js (run_all.js line 204).

### Kit and launchers (not in the monolith; the foreman does not see them)

| File | Size | What it does | Held by |
|---|---|---|---|
| `Start Lantern (Windows).bat` (repo root) | 208 | `call "%~dp0kit\start-lantern.bat" %*`. CRLF, ASCII. | tests/lantern_zip.py (name pattern, tools/make_lantern_zip.py line 38) |
| `Start Lantern (Mac).command` | 271 | `cd kit; LANTERN_POPUP=osascript exec sh ./start-lantern.sh "$@"` | |
| `Start Lantern (Linux).desktop` | 395 | `sh kit/lantern-kit.sh start` -> Tk window (kit/lantern-kit.py, 53,183, not read beyond its header: runs start-lantern.sh with LANTERN_UI=1, line 100) | tests/kit_window.py |
| kit/start-lantern.bat | 10,730 | Words: share, gpu, nodownload, novision, 35b/9b/4b/2b/0.8b (lines 36-46; unknown words ignored). Picks a model by **total RAM only** (60, 70-75), Lantern Watch plan, mmproj, lantern-port.ps1 (140-150), kiwix-serve `start /b` (166), opens `http://127.0.0.1:PORT/?kit=1&model=...` (196), runs llama-server in the foreground of its own window (203). No GPU look. | tests/kit_offer.py (text checks of the .bat, 144-145, 648-651), tests/port_check.py |
| kit/start-lantern.sh | 13,270 | Same words; RAM by /proc/meminfo or sysctl, `LANTERN_MEM_MB` pretends (55); Mac always offloads to the GPU (Metal, 121); Linux only with `gpu`. Library, port check, opens the http URL (243-247); traps and kills its servers on exit (224). | tests/kit_offer.py (fake llama-server, `LANTERN_MEM_MB`, a fake xdg-open on PATH), tests/kit_window.py, tests/port_check.py |
| kit/lantern-port.ps1 | 2,610 | FREE / STOPPED / PORT=n / NONE for start-lantern.bat. | tests/port_check.py (with pwsh when present; **this machine has neither pwsh nor powershell**) |
| tools/starter/main.go | not sized | The one-link desktop starter; runs `start-lantern.bat nodownload` / `start-lantern.sh nodownload` (lines 902-904). **So start-lantern with no engine word must keep starting the server.** | tests/starter_e2e.py |

No module or script today reads an NVIDIA GPU's memory outside the page
(grep for nvidia in kit/: none found by the reads above; the page measures
WebGPU memory itself, LLM_LANTERN 104150-104160).

---

## 2. Decisions the lead must fix before start

1. **How the starter learns the person's choice: the page writes the starter it
   offers (as LIBRARY_STARTER does), with one line `set "LANTERN_ENGINE=<word>"`.**
   Reason: the page's own memory cannot carry it. A file page (`file://`) and a
   page the kit's server serves (`http://127.0.0.1:8080`) have different
   origins and so different `Lantern.store`; the starter is the only thing
   both sides touch. A word in the page's address goes the other way only
   (starter -> page), and is used for that (decision 5).
2. **The words: `auto`, `builtin`, `server`.** start-lantern.bat/.sh accept
   them in any position, like their other words. **No word = `server`**, as
   today. Reason: tools/starter (main.go 902-904), the Linux kit window and
   kit_offer.py call start-lantern with no word and must not change. The root
   launchers pass the word; the shipped ones pass `auto`.
3. **File names.** Windows: `Start Lantern (Windows).bat` (the zip's own name;
   the page's download has the same name, so saving it in the Lantern folder
   replaces the shipped one). The page no longer offers "Start Lantern.bat";
   an old copy a person saved keeps working (library only). Mac:
   `Start Lantern (Mac).command`; Linux: `Start Lantern (Linux).desktop`, both
   unchanged in name. Reason: make_lantern_zip.py (line 38) and kit_window.py
   already know these names.
4. **Mac and Linux: the page does not offer a download of a starter.** A
   downloaded `.command` or `.desktop` has no run mark and cannot be
   double-clicked (from memory, not tested here: Adam to confirm). The shipped
   launchers pass `auto`; the page gives the steps in words (close the Start
   Lantern window to stop the server; double-click Start Lantern to start it).
   Reason: honest about what a double-click can do; the alternative (a choice
   file the starter reads) is listed as a question for Adam.
5. **The address word the starter adds: `engine=builtin` or `engine=server`.**
   Builtin: `file:///<Lantern folder>/Lantern_Office_Suite.html?engine=builtin`
   plus `&library=local` when the library listens. Server: the existing
   `http://127.0.0.1:PORT/?kit=1&...` plus `&engine=server`. The page reads it
   through `Lantern.starter.opened()` and only says what started it; **it does
   not change the stored choice.** Reason: the word is the starter's report,
   not the person's choice; a reload of an old address must not switch engines.
6. **The auto rule (in the starter, not the page).** Windows: `builtin` when
   `nvidia-smi` answers, its `memory.total` (MiB) is at least the size of the
   smallest chat `.gguf` in the kit's models folder (mmproj files left out),
   and Chrome or Edge is installed (the same registry look as LIBRARY_STARTER,
   lines 31666-31668); else `server`. If `server` is chosen and there is no
   llama-server.exe or no model: `builtin` when a browser is there, said in one
   sentence. Mac and Linux: `server` (Mac's server already uses the GPU through
   Metal, start-lantern.sh 121; Chrome's WebGPU on Linux is not assumed). The
   exact fit is the page's: the starter's look is only "can any model possibly
   fit". Reason: the starter cannot measure WebGPU memory; the page already
   does (LLM_LANTERN 104150-104160) and says when nothing fits (decision 10).
   No made-up margin figure is used.
7. **The helper's contract (one per OS, same lines).** New
   `kit/lantern-engine.ps1` and `kit/lantern-engine.sh`, each with two verbs,
   printing `KEY=VALUE` lines in ASCII (the pattern start-lantern.bat already
   parses from Lantern Watch, lines 97-101):
   - `assess <models dir>` -> `ENGINE=builtin|server`, `GPU=<name>|none`,
     `VRAM_MB=<n>` (0 when none), `FITS=<file name>|none`, `BROWSER=chrome|edge|none`,
     `WHY=<one plain sentence>`. Pretend values for tests: `LANTERN_VRAM_MB`
     (as `LANTERN_MEM_MB`), a stand-in `nvidia-smi` on PATH.
   - `stop <kit engine dir>` -> `STOPPED=<n>`: stops only llama-server
     processes whose executable lies under that folder (Windows:
     Win32_Process ExecutablePath; sh: the process's path from `ps`). Never
     by name alone. Reason: "the starter does the starting and stopping", and a
     person's own llama-server or Ollama must never be touched.
   Windows call: `powershell -NoProfile -ExecutionPolicy Bypass -File "%DIR%lantern-engine.ps1" assess -Models "%MODELS%"`
   and `... stop -Engine "%DIR%engine"`. sh: `sh "$DIR/lantern-engine.sh" assess "$MODELS"`, `... stop "$DIR/engine"`.
8. **The builtin path in start-lantern.** (1) `stop` the kit's own
   llama-server; ask the desktop Lantern on the port to stop as lantern-port.ps1
   already does; (2) start the library as LIBRARY_STARTER's text does, in its
   own minimized window titled "Lantern library - close this window to stop
   it" (not `start /b`, which shares the starter's window, and that window
   closes when the builtin path ends); (3) open the file page (decision 5) in
   Chrome, else Edge, else the default browser; (4) end. Nothing else is left
   running. **No llama-server is started on this path** (a test checks the
   order of the lines).
9. **The server path.** As today, plus: the window's title is set to
   "Lantern AI server - close this window to stop it", and the opened address
   gets `&engine=server`.
10. **The page's side is three new classic modules and one trimmed one**
    (orders w1-w3); exports fixed now:
    - `Lantern.starter` (STARTER_TEXT): `engines` (["auto","builtin","server"]),
      `os()` -> "windows"|"mac"|"linux"|"" (from navigator.platform/userAgent),
      `file(os)` -> the starter's file name or "", `script(os, engine)` -> its
      text or "" (for "windows": CRLF, ASCII; for "mac"/"linux": the shipped
      launcher's text with the word, used only by the equality test),
      `download(os, engine)` -> true when a file was offered (Windows only),
      `opened()` -> "builtin"|"server"|"" from the address.
    - `Lantern.engineOne` (ENGINE_ONE): `serverHere()` -> true when this page
      is served by a server on its own address that answers or is loading
      (`AI.server.sameOrigin` and state "ready"|"loading"); `hold(on)` -> sets
      or clears, for this tab only (never stored), "the built-in engine was set
      aside"; `held()` -> boolean; `why()` -> the one sentence said when an
      action is refused, or "".
    - `Lantern.libraryStarter` stays, as an alias: `{ name, script(), download() }`
      = `Lantern.starter` for ("windows", "auto"), feature-detected.
11. **The Windows starter text is one text.** STARTER_TEXT's
    `script("windows", "auto")` is byte for byte the repository's
    `Start Lantern (Windows).bat`. Its shape: header comments; `set
    "LANTERN_ENGINE=<word>"`; if `%~dp0kit\start-lantern.bat` exists, call it
    with `%LANTERN_ENGINE% %*` and end; else the built-in-only body that
    LIBRARY_STARTER has today (kiwix-serve and open the file page with
    `?engine=builtin&library=local`). Reason: one starter that works on the
    kit and on a stick that holds only Lantern's .html; the equality test
    makes "one" hold.
12. **The AI tile section** (ENGINE_SWITCH): id `"engine-switch"`, **order 6**
    (after the built-in section at 5). Not before it: the probe's `panel`
    check requires the built-in section to be first (foreman.probe.js,
    `r.first`). It replaces LIBRARY_STARTER's section (order 26), which goes.
    Its two buttons are contracts for the tests: **"Use the built-in engine"**
    and **"Use the kit's server"**; its download button: **"Download Start
    Lantern (Windows).bat"**. Other wording is the worker's.
13. **The switch, in order (correct by construction).**
    - To the server, from a page with the built-in engine: `engineOne.hold(true)`
      first, then `Lantern.llm.unload()`, then the offer (Windows: the starter
      with `server`; Mac/Linux: the steps), with "close this tab" in the steps.
    - To the built-in engine, from a page the kit's server serves: no engine
      call at all; the offer of the starter with `builtin` (it stops the server).
    - To the built-in engine, on a file page with no server: `AI.setChoice("webgpu")`
      and nothing to download (no program starts or stops: no starter offered).
    - Said by itself (no click): a file page whose built-in check found no model
      that fits the GPU (`Lantern.llm.state().list` has entries and none `fits`,
      or no WebGPU): the kit's server can run a larger model, with the offer.
14. **One engine at a time, in the page** (ENGINE_ONE): while `serverHere()`,
    `AI.resolve()` never returns "webgpu" (it returns "server"); while
    `serverHere()` or `held()`, `Lantern.llm.check/use/loadFiles/warm/setContext`
    reject with `why()`, and `AI.callServer` rejects with `why()` when it would
    go to "webgpu" and `held()`. Wrapped from outside, feature-detected, on
    `lantern:llm` or at once if `Lantern.llm` exists. `unload()` is never
    blocked. Reason: a stored choice "webgpu" on the server's origin today would
    read the weights onto the GPU beside the server's model.
15. **No new storage key.** Reason: decision 1; the hold is per tab.
16. **Kit orders are outside the foreman.** `foreman plan` refuses an order that
    owns no module (tools/foreman-src/src/foreman.mjs lines 304-307). So k1 and
    k2 are in a second list: the lead dispatches them with the wave, the worker
    edits a scratch copy of the repository, the lead copies the files in and runs
    their tests (tests/one_starter_kit.py, kit_offer.py, kit_window.py,
    port_check.py, lantern_zip.py).

---

## 3. Orders

### 3a. orders.json (the foreman's, monolith modules only)

```json
{
  "request": "Queue item 1, One starter, and one engine at a time (Adam, 2026-12-07; CLAUDE.md, The built-in engine): the starter the page offers assesses the computer and starts the best available, the built-in engine with a model that fits the GPU's memory, else the kit's server with the larger model; the AI tile's setup switches between them; one is dropped before the other starts; the page never starts or stops a program, it says when the starter is needed and offers it, and a person double-clicks it. Start Lantern (Windows).bat and the engine's Start Lantern.bat become one.",
  "expect": { "probeChanges": ["library", "starter", "one"] },
  "create": [
    {
      "name": "STARTER_TEXT",
      "after": "LIBRARY_PANEL",
      "depends": [],
      "exports": ["Lantern.starter"],
      "boundary": "Lantern.starter {engines, os(), file(os), script(os, engine), download(os, engine), opened()}: the one starter's text and the address word it opened Lantern with; no DOM but the download link",
      "stub": "(function () {\n  var L = window.Lantern;\n  if (!L) return;\n  L.starter = { engines: [\"auto\", \"builtin\", \"server\"],\n    os: function () { return \"\"; },\n    file: function (os) { return \"\"; },\n    script: function (os, engine) { return \"\"; },\n    download: function (os, engine) { return false; },\n    opened: function () { return \"\"; } };\n})();"
    },
    {
      "name": "ENGINE_ONE",
      "after": "AI_WEBGPU_ROUTE",
      "depends": ["AI_ENGINE", "AI_WEBGPU_ROUTE"],
      "exports": ["Lantern.engineOne"],
      "boundary": "Lantern.engineOne {serverHere(), hold(on), held(), why()}: never the built-in engine beside the kit's server, nor after it was set aside in this tab",
      "stub": "(function () {\n  var L = window.Lantern;\n  if (!L || !L.ai) return;\n  L.engineOne = { serverHere: function () { return false; }, hold: function (on) {}, held: function () { return false; }, why: function () { return \"\"; } };\n})();"
    },
    {
      "name": "ENGINE_SWITCH",
      "after": "LIBRARY_STARTER",
      "depends": ["AI_APP", "STARTER_TEXT", "ENGINE_ONE"],
      "exports": [],
      "boundary": "the AI tile's section engine-switch (order 6): which engine runs, the switch, and the starter when a program must start or stop",
      "stub": "/* ENGINE_SWITCH: registers the AI tile section engine-switch (order 6); filled by its owner */"
    }
  ],
  "orders": [
    {
      "id": "w1",
      "title": "One starter text (Windows), the library starter folded in",
      "goal": "Fill STARTER_TEXT to the contract in the plan (decisions 1-5, 10, 11): Lantern.starter with script('windows', engine) for auto|builtin|server: CRLF, ASCII only, exactly one line set \"LANTERN_ENGINE=<engine>\"; when %~dp0kit\\start-lantern.bat exists it is called with %LANTERN_ENGINE% %* and the starter ends; else the built-in-only body moved from LIBRARY_STARTER (kiwix-serve.exe and .zim found as today, own minimized window, opens Lantern_Office_Suite.html?engine=builtin&library=local in Chrome, else Edge, else the default browser). script('mac'|'linux', engine) returns the shipped launcher text with the word (k2 writes those files from it). Unknown os or engine: ''. download(os, engine): Windows only, saves file('windows') = 'Start Lantern (Windows).bat' as LIBRARY_STARTER's download does, returns true; else false. opened(): 'builtin'|'server' from the engine= word of location.search, else ''. Trim LIBRARY_STARTER to its page side (looking for the library at 8081): remove its BAT text and its AI tile section (order 26); keep Lantern.libraryStarter as an alias { name, script(), download() } for ('windows', 'auto'), read from Lantern.starter at call time (feature-detected). Write the repository file Start Lantern (Windows).bat as script('windows','auto') byte for byte.",
      "owns": ["STARTER_TEXT", "LIBRARY_STARTER"],
      "reads": ["LIBRARY_ENGINE", "AI_APP"],
      "after": [],
      "breaking": [],
      "notes": "Model: Opus (cmd quoting, %~dp0, delayed expansion, paths with spaces; moving working text without breaking it). Worker reads CLAUDE.md: The built-in engine; Build and gates; the classic script's rules (ES5 only, no quote character inside a regex literal: write \\x22 and \\x27, non-ASCII as escapes, every hook feature-detected, module droppable). Also the repository file Start Lantern (Windows).bat is in this order (outside the monolith: the lead copies it in). Checks: probe key starter and library; tests/one_starter.js part A. Do not write llama or ollama in the Windows text's comments (the library probe's old check is being changed, but keep the words plain: 'the kit's AI server')."
    },
    {
      "id": "w2",
      "title": "One engine at a time in the page",
      "goal": "Fill ENGINE_ONE to decisions 10 and 14: Lantern.engineOne {serverHere(), hold(on), held(), why()}. While serverHere(), AI.resolve() returning 'webgpu' is turned to 'server'. While serverHere() or held(), Lantern.llm.check, use, loadFiles, warm and setContext reject with new Error(why()) and do not call the engine; unload is never blocked. While held(), AI.callServer rejects with why() when AI.resolve() is 'webgpu'. why() is one plain sentence naming what runs and what to do (the kit's server answers for this page; or the built-in engine was set aside for the kit's server in this tab), '' when nothing is refused. Wrap Lantern.llm when 'lantern:llm' fires, or at once if it is already there; wrap each method once. hold is per tab, never stored.",
      "owns": ["ENGINE_ONE"],
      "reads": ["AI_ENGINE", "AI_WEBGPU_ROUTE", "AI_PANEL_GPU"],
      "after": [],
      "breaking": [],
      "notes": "Model: Opus (a rule that changes what happens; a reviewer who did not write it tries it, CLAUDE.md Evidence: right states above all: a file page with no server must behave exactly as today; a served page with choice auto must still answer from the server; unload always works). Worker reads CLAUDE.md: How Lantern and the AI share the work (rule 7), The built-in engine, Evidence; the classic script's rules. LANTERN_AI_SPEC.md: Routing, The handle. Checks: probe key one; tests/one_starter.js part B."
    },
    {
      "id": "w3",
      "title": "The AI tile: switch engines, and offer the starter when a program must start or stop",
      "goal": "Fill ENGINE_SWITCH to decisions 5, 12 and 13: push Lantern.aiPanels entry { id: 'engine-switch', title: (worker's plain words), order: 6, render(box) }. It says what runs now (the built-in engine and its model, the kit's server for this page, or none) and what opened Lantern (Lantern.starter.opened()). Buttons 'Use the built-in engine' and 'Use the kit's server' do the switch in the order of decision 13: to the server: Lantern.engineOne.hold(true), then Lantern.llm.unload(), then the offer; to the built-in engine on a served page: the offer only, no engine call; on a file page with no server: Lantern.ai.setChoice('webgpu'), no offer. The offer on Windows is a button 'Download Start Lantern (Windows).bat' calling Lantern.starter.download('windows', word) with numbered steps (save it in the Lantern folder next to Lantern_Office_Suite.html, replacing the one there; what Windows and the browser may ask, as LIBRARY_STARTER's section says today; close this tab; double-click it). On Mac and Linux, the steps only (no download). Said with no click: a file page whose built-in check found no model that fits (Lantern.llm.state().list non-empty and none fits) or no WebGPU: the kit's server runs a larger model more slowly, with the offer. Every hook feature-detected: without Lantern.starter or Lantern.engineOne the section still says what runs and does not throw.",
      "owns": ["ENGINE_SWITCH"],
      "reads": ["AI_APP", "AI_PANEL_GPU", "STARTER_TEXT", "ENGINE_ONE", "LIBRARY_STARTER"],
      "after": ["w1", "w2"],
      "breaking": [],
      "notes": "Model: Opus (judgement in plain words; three states). Worker reads CLAUDE.md: The built-in engine; Doors (a person's hands and the AI's lines: the AI has no door here, say so in the report); the classic script's rules. How the section looks to a person is Adam's to judge: the lead lists it in the report. Checks: probe key starter (section part); tests/one_starter.js part C."
    },
    {
      "id": "w4",
      "title": "The help and the server section name the starter",
      "goal": "AI_PANEL_SERVER's hint line (29669) and GUIDE_AI_SETUP's paragraph 'On a laptop (USB kit)' (30006-30013) say: double-click Start Lantern; it looks at the computer and starts the built-in engine (a model that fits the graphics chip) or the kit's server (a larger model, slower); the AI tile's 'Start Lantern with ...' section switches; the server's window closes to stop it. Keep start-lantern's words (9b, share, ...) for those who type them. No other change.",
      "owns": ["AI_PANEL_SERVER", "GUIDE_AI_SETUP"],
      "reads": ["ENGINE_SWITCH"],
      "after": ["w3"],
      "breaking": [],
      "notes": "Model: Sonnet (two text changes, check written). Worker reads CLAUDE.md: The built-in engine; the classic script's rules (non-ASCII as escapes). Takes the section's title from w3's finished code. Checks: tests/one_starter.js part D (the two texts name Start Lantern and the switch)."
    }
  ]
}
```

### 3b. Repository orders (kit files; outside the foreman, decision 16)

```json
{
  "repoOrders": [
    {
      "id": "k1",
      "title": "Windows: start-lantern.bat takes auto|builtin|server; lantern-engine.ps1 assesses and stops",
      "goal": "New kit/lantern-engine.ps1 with assess and stop as decision 7. kit/start-lantern.bat: the words auto, builtin, server (decision 2; no word = server); auto asks lantern-engine.ps1 assess and says its WHY line; the builtin path as decision 8 (no llama-server started on it); the server path as decision 9 (title, &engine=server). Every existing word, Lantern Watch, the port check and NO_BROWSER / LANTERN_NO_PAUSE behave as before.",
      "files": ["kit/start-lantern.bat", "kit/lantern-engine.ps1"],
      "after": [],
      "notes": "Model: Opus. Worker reads CLAUDE.md: The built-in engine; Build and gates; What goes into the lessons and tables (only for: never a safety figure; none is needed here). Works in a scratch copy. No Windows here: PowerShell parts run under pwsh only where present (not on this machine); say so. Checks: tests/one_starter_kit.py part W (text-level on the .bat; pwsh parts SKIPPED-and-said when absent), tests/kit_offer.py and tests/port_check.py unchanged and passing."
    },
    {
      "id": "k2",
      "title": "Mac and Linux: start-lantern.sh takes the same words; lantern-engine.sh; launchers pass auto",
      "goal": "New kit/lantern-engine.sh (POSIX sh) with assess and stop, the same lines as k1's (decision 7). kit/start-lantern.sh: the same words and paths as k1 (decisions 2, 6, 8, 9); auto on Mac and Linux is server unless decided otherwise by Adam (decision 6). Start Lantern (Mac).command and Start Lantern (Linux).desktop pass auto, written equal to Lantern.starter.script('mac'|'linux','auto') from w1's finished code. LANTERN_UI's @@ lines (MODEL, URL, FAIL) keep working, with @@ENGINE <word> added.",
      "files": ["kit/start-lantern.sh", "kit/lantern-engine.sh", "Start Lantern (Mac).command", "Start Lantern (Linux).desktop"],
      "after": ["w1"],
      "notes": "Model: Opus. Worker reads CLAUDE.md: The built-in engine; Build and gates. The lead tells it k1's final helper lines if k1 changes them. Checks: tests/one_starter_kit.py part S (runs here: fake llama-server under kit/engine/linux, stand-in nvidia-smi and xdg-open on PATH), tests/kit_offer.py, tests/kit_window.py, tests/port_check.py, tests/lantern_zip.py all passing."
    }
  ]
}
```

Six orders: w1, w2 in the first wave with k1; w3 and k2 after w1 (w3 also after
w2); w4 last. Owned code: w1 ~8,714 + new; w2 new; w3 new; w4 5,004 + 12,740.

---

## 4. Acceptance checks to write first

Each fails on today's file (stated why).

### foreman.probe.js

- **New key `starter`** (fails today: no `Lantern.starter`):
  - `Lantern.starter` exists; `file('windows') === 'Start Lantern (Windows).bat'`.
  - For each of auto, builtin, server: `script('windows', e)` is CRLF only
    (`!/[^\r]\n/`), ASCII only, has exactly one line `set "LANTERN_ENGINE=<e>"`,
    contains `kit\start-lantern.bat` and, in the fallback, `kiwix-serve.exe`,
    `--address=127.0.0.1 --port=8081`, `?engine=builtin&library=local`.
  - `script('windows','other') === ''`; `script('plan9','auto') === ''`.
  - `opened()` is '' (the probe's page has no engine word).
  - The AI tile shows a section with buttons "Use the built-in engine" and
    "Use the kit's server"; the built-in section is still the first section
    (`r.first` unchanged); no section titled "Start the library with Lantern".
- **New key `one`** (fails today: no `Lantern.engineOne`; resolve gives "webgpu"):
  - With `AI.server.sameOrigin = true, state = 'ready'` set for the check and
    restored in `finally`, and choice "webgpu": `AI.resolve() === 'server'`;
    `Lantern.llm.warm()` rejects with `engineOne.why()` (non-empty) and
    `Lantern.llm.state().weights` is unchanged.
  - Restored: `AI.resolve()` is what it was before the check (the tiny model
    still answers through "webgpu": the `route` key's facts unchanged).
  - `hold(true)`: `AI.complete(...)` rejects with `why()`; `Lantern.llm.unload()`
    resolves; `hold(false)`: a question answers again.
- **Key `library` changes** (declared in probeChanges): `r.starter.name` becomes
  "Start Lantern (Windows).bat"; `libraryStarter.script() === starter.script('windows','auto')`;
  the `noModel` and `panel` facts are replaced by those two. The page-side facts
  (`quiet`, `remembered`) stay as they are.

### New tests (each with its line in tests/run_all.js)

- **tests/one_starter.js** (node, jsdom, as tests/lantern_setup.js loads the
  classic script; a stand-in `Lantern.llm` with counters and a `lantern:llm`
  event; a stand-in fetch):
  - A (w1): the repository file `Start Lantern (Windows).bat` equals
    `Lantern.starter.script('windows','auto')` byte for byte (fails today: the
    repo file is 208 bytes and calls only the kit). `opened()` on
    `file:///x/Lantern_Office_Suite.html?engine=builtin` is "builtin", on
    `?engine=server` "server", on `?engine=foo` "". Download (stubbed
    `URL.createObjectURL`, anchor click) names the file and its blob holds the
    word. `Lantern.libraryStarter.name === 'Start Lantern (Windows).bat'`.
  - B (w2): file page, no server: `AI.resolve()` and the stand-in's call counts
    are identical with and without ENGINE_ONE (drop it from the script copy and
    compare). Served page `http://127.0.0.1:8080/` with `/v1/models` answering:
    `serverHere()` true, choice "webgpu" resolves to "server", the stand-in's
    `warm/check/use/loadFiles/setContext` are never called and each rejects
    with `why()`; `unload` is called through. `hold(true)` on a file page with
    choice "webgpu": `AI.complete` rejects with `why()`, the stand-in's chat is
    never called.
  - C (w3): file page with a model on the stand-in: clicking "Use the kit's
    server" calls `unload` once, and `hold(true)` happened before it (the
    stand-in records the order); then the download button appears; its blob
    holds `LANTERN_ENGINE=server`. Served page: "Use the built-in engine" makes
    no stand-in call and offers `builtin`. File page with no server: "Use the
    built-in engine" sets `ai.engine` to "webgpu" and shows no download. A Mac
    user agent: no download button, steps shown. Stand-in state with list
    entries none of which fits: the section says so and offers the server
    starter with no click. No section titled "Start the library with Lantern".
  - D (w4): the two help texts name "Start Lantern" and the AI tile's switch.
- **tests/one_starter_kit.py** (python, as tests/kit_offer.py builds a scratch
  kit with a fake llama-server):
  - S (k2, runs here): `lantern-engine.sh assess` with a stand-in `nvidia-smi`
    printing 8192 and a 5 GB fake model -> `ENGINE=` per decision 6 for Linux
    (server) and the `VRAM_MB=8192`, `FITS=` lines; no nvidia-smi ->
    `GPU=none`. `stop` with a fake llama-server running from the kit's engine
    folder and another from a temp folder: only the kit's stops, `STOPPED=1`.
    `start-lantern.sh builtin` with the fake server running: it is stopped, no
    new llama-server starts, the stand-in xdg-open gets a `file://` address
    ending `Lantern_Office_Suite.html?engine=builtin` (and `&library=local`
    when a fake kiwix answers). `start-lantern.sh server` opens an address with
    `&engine=server`. `start-lantern.sh` with no word: as today (kit_offer.py's
    expectations). Root launchers: the Mac and Linux files equal
    `script('mac'|'linux','auto')` (read through node), and pass `auto`.
  - W (k1, text level here): start-lantern.bat parses auto/builtin/server;
    calls `lantern-engine.ps1 assess`; in the builtin path, no line running
    `%BIN%` (llama-server) between its label and its end; the server path sets
    the title and adds `&engine=server`; LANTERN_NO_PAUSE and NO_BROWSER kept.
    With pwsh present: `lantern-engine.ps1 assess/stop` against the same
    stand-ins; else print "PS ENGINE CHECKS SKIPPED (no pwsh)".

Run each once on the untouched file to see it fail (LANTERN_LEAD.md step 4).

---

## 5. What cannot be tested here

- **No Windows.** cmd.exe, the .bat starters, `taskkill`/Win32_Process,
  the registry look for Chrome/Edge, SmartScreen's "Run anyway" and the
  browser's "Keep" prompt are text-checked only. This machine has **no pwsh
  or powershell** (`which` found neither), so `lantern-engine.ps1` and
  `lantern-port.ps1` checks skip here and say so; they run where pwsh is
  (tests/port_check.py's pattern). Whether `start "" chrome "file:///...?engine=builtin"`
  keeps the query on a file address is from LIBRARY_STARTER (which already
  relies on it for `?library=local`), not tested here.
- **No real GPU, no nvidia-smi.** The assess rule is tried with a stand-in
  `nvidia-smi`. The real output format of `nvidia-smi --query-gpu=name,memory.total --format=csv,noheader,nounits`
  is from memory, not read on a page: the k1/k2 workers should cite the page
  they read it on, or the lead marks it for Adam.
- **Two engines at once for real:** that the GPU memory is freed after
  `unload()`, and that the server and the built-in engine never both hold
  memory, can only be seen on Adam's laptop (Task Manager's GPU memory while
  switching). The probe's software GPU (swiftshader) shows only that the calls
  happen in order.
- **Mac:** whether a `.command` saved from the browser can be double-clicked
  (decision 4) and whether Chrome on a Mac runs the built-in engine as fast as
  llama-server with Metal. Not testable here.
- **Adam to try by hand (Windows laptop, D: stick):** (1) download the starter
  from the AI tile with each word, save it over the shipped one, double-click:
  auto on his NVIDIA laptop opens the file page with the built-in engine; (2)
  "Use the kit's server": the tab's GPU memory goes down, the starter opens
  the 8080 page with the larger model; (3) back to built-in: the server's
  window closes by itself and the file page opens; (4) a computer without
  NVIDIA: auto starts the server; (5) the encyclopedia in both modes.

---

## 6. Risks, and questions that are Adam's

Risks (the lead's to weigh, not questions):
- **A tab left open.** A file tab that read the weights and a new 8080 tab are
  different origins: the page cannot tell the other tab to let go. The plan
  unloads and holds before the offer and says "close this tab"; a person who
  opens Lantern_Office_Suite.html directly while the server runs (not through
  the starter) still gets the built-in engine auto-loaded beside it
  (LLM_LANTERN 104135-104142 cannot see the server from a file page).
- `unload()` keeps the model's headers (104099), so a page with choice "auto"
  may still route to "webgpu" and read the weights again on the next
  question; ENGINE_ONE's `hold` is what stops that in the switching tab.
- The `library` probe key changes shape: the lead rewrites that section, and
  `tests/foreman_probe.js` must still end ALL FOREMAN PROBE CHECKS PASS.
- k1 cannot be run here; it lands on text checks and a reviewer's reading.

Questions only Adam can answer:
1. **Mac and Linux:** should "auto" ever choose the built-in engine there (a
   Mac's server already uses its GPU through Metal)? And should the page be
   able to switch on Mac/Linux by a small choice file it offers
   (`lantern-engine.txt` saved in the Lantern folder and read by the
   starter), since a downloaded `.command`/`.desktop` cannot be
   double-clicked? Recommended for now: server, and steps in words.
2. **May the starter stop the kit's server by itself** when the person chose
   the built-in engine (only llama-server run from the stick's own `kit\engine`
   folder), or should it ask first / only tell the person to close the
   window? The plan stops it, as his words say "drop one and start the other".
3. **Which model the server starts when the built-in engine was too small:**
   today start-lantern picks by total memory (28 GB: 35B, 16 GB: 9B, ...). Is
   that "the larger model" he means, or should the server always take the
   largest the memory allows even when slow?
4. **The file page and port 8080:** may a file page ask
   http://127.0.0.1:8080/health once when it opens (as it asks 8081 for the
   library only when remembered), so that it can stay off when the kit's server
   is running? It closes the "tab opened by hand" gap, at the cost of one
   request on every computer that has used the server.
5. How the new AI tile section looks and reads to a person (his eye).
