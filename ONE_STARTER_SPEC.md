# One starter, and one engine at a time: the shared spec (1.24.48)

The lead's fixed decisions for the job of 2026-12-08 (queue item 1). Every order
of the job reads this file. The sub-lead's draft, with line numbers of what
exists, is `agent/orders/draft-2026-12-08-one-starter.md`; where the two differ,
this file holds.

Adam, 2026-12-07 (`CLAUDE.md`, "The built-in engine"): the starter the page
offers looks at the computer and starts the best it can run: the built-in
engine with a model that fits the GPU's memory, else the kit's server with the
larger model. The AI tile lets a person switch. One is dropped before the
other starts: never both loaded. A page cannot start or stop a program: it
says when the starter is needed and offers it, and a person double-clicks it.

## 1. The words

`auto`, `builtin`, `server`. `kit/start-lantern.bat` and `kit/start-lantern.sh`
take one of them in any position, like their other words. **No word means
`server`, exactly as today** (tools/starter, the Linux kit window and
tests/kit_offer.py call start-lantern with no word). The launchers in the
repository's root pass `auto`.

## 2. How the starter learns what the person chose

The page writes the starter it offers, with exactly one line
`set "LANTERN_ENGINE=<word>"`. (A file page and a page the kit's server serves
have different storage; the starter is the only thing both touch.) No new
storage key anywhere.

## 3. File names

- Windows: `Start Lantern (Windows).bat`, in the zip and as the page's download
  (saved in the Lantern folder it replaces the one there). The page no longer
  offers "Start Lantern.bat".
- Mac: `Start Lantern (Mac).command`. Linux: `Start Lantern (Linux).desktop`.
  Names unchanged; both pass `auto`. **The page offers no download on a Mac or
  Linux** (a downloaded launcher has no run mark): it gives the steps in words.

## 4. The Windows starter is one text

`Lantern.starter.script("windows", "auto")` is byte for byte the repository's
`Start Lantern (Windows).bat` (the lead writes that file from the finished
module; a test holds the two equal). CRLF line ends, ASCII only. Its shape:

1. header comments (plain words; do not write "llama" or "ollama": say "the
   kit's AI server");
2. `set "LANTERN_ENGINE=<word>"` (exactly one such line);
3. if `%~dp0kit\start-lantern.bat` exists: `call` it with
   `%LANTERN_ENGINE% %*` and end;
4. else (a stick with only Lantern's html): the built-in-only body that
   LIBRARY_STARTER's text has today: find kiwix-serve.exe and the .zim files as
   it does, start the library on `--address=127.0.0.1 --port=8081` in its own
   minimized window, open `Lantern_Office_Suite.html?engine=builtin&library=local`
   (without `&library=local` when there is no library) in Chrome, else Edge,
   else the default browser. When the word is `server` here, one echo line
   says the kit's AI server is not on this stick and the built-in engine is
   opened instead.

## 5. The address word

The starter adds `engine=builtin` (file page) or `engine=server` (the kit's
http address). The page reads it with `Lantern.starter.opened()` and only says
what started it. **It never changes the stored choice.**

## 6. The auto rule lives in the starter

- Windows: `builtin` when `nvidia-smi` answers, its largest `memory.total`
  (MiB) is at least the size of the smallest chat `.gguf` in the kit's models
  folder (files whose name starts `mmproj` left out), and Chrome or Edge is
  installed; else `server`. If `server` is chosen and there is no
  llama-server or no model, `builtin` when a browser is there, said in one
  sentence.
- Mac and Linux: `server` (proposed to Adam, question 0a; a Mac's server
  already uses its GPU).
- Anything the look cannot read (no nvidia-smi, output not a number): `server`,
  which is what happens today. No made-up margin figure. The exact fit is the
  page's own measure.

## 7. The helper (kit orders k1, k2): same lines on every system

`kit/lantern-engine.ps1` and `kit/lantern-engine.sh`, two verbs, printing
`KEY=VALUE` lines in ASCII:

- `assess <models dir>` prints `ENGINE=builtin|server`, `GPU=<name>|none`,
  `VRAM_MB=<n>` (0 when none), `FITS=<file name>|none`,
  `BROWSER=chrome|edge|none` (sh: `chrome|none`), `WHY=<one plain sentence>`.
  Tests pretend with `LANTERN_VRAM_MB` (as `LANTERN_MEM_MB` does today) or a
  stand-in `nvidia-smi` on PATH.
- `stop <kit engine dir>` prints `STOPPED=<n>`: stops only llama-server
  processes whose executable lies under that folder. **Never by name alone**:
  a person's own llama-server or Ollama is never touched.

Windows: `powershell -NoProfile -ExecutionPolicy Bypass -File "%DIR%lantern-engine.ps1" assess -Models "%MODELS%"`
and `... stop -Engine "%DIR%engine"`. sh: `sh "$DIR/lantern-engine.sh" assess "$MODELS"`,
`sh "$DIR/lantern-engine.sh" stop "$DIR/engine"`.

## 8. The two paths in start-lantern

- **builtin:** (1) `stop` the kit's own llama-server (and ask a desktop Lantern
  on the port to stop, as lantern-port.ps1 already does on Windows); (2) start
  the library in its own minimized window titled "Lantern library - close this
  window to stop it" (sh: in the background, left running); (3) open
  `file:///<Lantern folder>/Lantern_Office_Suite.html?engine=builtin`, plus
  `&library=local` when the library was started, in Chrome, else Edge, else
  the default browser (sh: the opener it uses today); (4) end. **No
  llama-server is started on this path.**
- **server:** as today, and the window's title is "Lantern AI server - close
  this window to stop it", and the opened address gets `&engine=server`.
  With `LANTERN_UI=1` the sh script also prints `@@ENGINE <word>`.

## 9. The page: three new classic modules (ES5), one trimmed, two texts

- `Lantern.starter` (STARTER_TEXT): `engines` = ["auto","builtin","server"];
  `os()` -> "windows" | "mac" | "linux" | "" (from navigator.platform and
  userAgent); `file(os)` -> "Start Lantern (Windows).bat" for "windows", else
  ""; `script(os, engine)` -> the Windows text for "windows" and a known word,
  else ""; `download(os, engine)` -> saves `file("windows")` and returns true
  for "windows" and a known word, else false and nothing saved; `opened()` ->
  "builtin" | "server" | "" from the `engine=` word of the page's address.
- `Lantern.libraryStarter` stays (LIBRARY_STARTER), as
  `{ name, script(), download() }` = `Lantern.starter` for ("windows", "auto"),
  read at call time and feature-detected. LIBRARY_STARTER keeps its page side
  (looking for the library at 8081 when asked or remembered) and loses its
  starter text and its AI tile section.
- `Lantern.engineOne` (ENGINE_ONE): `serverHere()` -> true when this page is
  served by a server on its own address that answers or is loading
  (`Lantern.ai.server.sameOrigin` and its state "ready" or "loading");
  `hold(on)` sets or clears, for this tab only and never stored, "the built-in
  engine was set aside"; `held()`; `why()` -> the one plain sentence said when
  something is refused, "" when nothing is.
  - While `serverHere()`: `Lantern.ai.resolve()` never gives "webgpu" (it gives
    "server").
  - While `serverHere()` or `held()`: `Lantern.llm.check`, `use`, `loadFiles`,
    `warm` and `setContext` reject with `new Error(why())` and the engine is not
    called. `unload` is never blocked.
  - While `held()`: `Lantern.ai.callServer` rejects with `why()` when
    `resolve()` is "webgpu".
  - Wrapped from outside, each method once, when the window event
    `lantern:llm` fires or at once if `Lantern.llm` is there.
  - **A file page with no server and nothing held behaves exactly as before.**
- The AI tile's section (ENGINE_SWITCH): id `engine-switch`, **order 6**, its
  heading (h3) starts **"Switch engines"**. Buttons, word for word: **"Use the
  built-in engine"**, **"Use the kit's server"**; the download button:
  **"Download Start Lantern (Windows).bat"**. It says what runs now and what
  opened Lantern (`opened()`), and that the starter also starts the offline
  library. The switch, in this order:
  - to the server, on a page with the built-in engine:
    `Lantern.engineOne.hold(true)`, then `Lantern.llm.unload()`, then the offer
    (Windows: the starter with `server`; Mac and Linux: the steps in words),
    with "close this tab" among the steps;
  - to the built-in engine, on a page the kit's server serves
    (`serverHere()`): no engine call; the offer of the starter with `builtin`;
  - to the built-in engine, on a file page with no server:
    `Lantern.engineOne.hold(false)`, `Lantern.ai.setChoice("webgpu")`, no
    offer;
  - with no click: a file page whose check found models and none fits
    (`Lantern.llm.state().list` has entries and none has `fits`), or with no
    WebGPU: it says the kit's server runs a larger model more slowly, with the
    offer of `server`.
- AI_PANEL_SERVER's hint and GUIDE_AI_SETUP's "On a laptop (USB kit)"
  paragraph name "Start Lantern" and the AI tile's "Switch engines" section.

## 10. Classic-script rules (CLAUDE.md, "Build and gates")

ES5 only (no arrow functions, `let`, `const`, template literals). No quote
character inside a regex literal (`\x22`, `\x27`). Non-ASCII characters in code
as escapes (`’`), emitted by a script and counted afterwards. Every hook
feature-detected; a module can be dropped without breaking another.

## 11. What nobody here can run

No Windows, no PowerShell, no NVIDIA GPU. The .bat and .ps1 texts are checked
as text and read by a second agent; the sh side runs with stand-ins. What is
said of `nvidia-smi`'s output is from memory unless a worker read it on a page
and names the page.

## 12. Settled after the checks were written (2026-12-08)

- STARTER_TEXT sits after AI_ENGINE and reads the address word once, when it
  runs: AI_SERVER_WAIT clears the query of a `?kit=1` address while the
  script loads.
- `FITS=` names the largest chat model that fits (`none` when none does).
  `nvidia-smi` output that is not a number: `GPU=none`, `VRAM_MB=0`,
  `ENGINE=server`. With two GPUs, `VRAM_MB` is the larger.
- No word is the server path whole: the address gets `&engine=server` too;
  tests/kit_offer.py must still pass unchanged.
- The builtin path does not kill the library when the script ends
  (start-lantern.sh's exit trap kills kiwix-serve today: not on this path).
- In start-lantern.bat the builtin path starts at a label whose name contains
  `builtin`, reached by a `goto`, and runs to the first `exit /b` or
  `goto :eof`; between them no line but rem, echo or set mentions `%BIN%`,
  `!BIN!` or `llama-server.exe` (tests/one_starter_kit.py, part W, reads it so).
- The Linux launcher's `auto` does not reach start-lantern.sh today
  (kit/lantern-kit.sh passes only its first word on, and the kit window starts
  start-lantern.sh with none). As auto on Linux is the server, nothing
  changes; the Exec line carries the word. Left as it is in this job.

## 13. After the first reviews (2026-12-08): what changed in the contract

Three reviewers who had not seen the work tried it (198 page states, 271 kit
cases, and a reading of the Windows texts). Settled from what they found:

- `stop` **fails closed**: if the folder cannot be made a full path, is empty,
  is `/` or a drive's root, or anything in the look goes wrong, it stops
  nothing and prints `STOPPED=0`. A surprise never widens what is stopped.
- `stop` prints a second line `LEFT=<n>` **only when n is above 0**: kit
  servers it found (or could not read the path of, on Windows) and could not
  stop. start-lantern then says in one sentence that an AI server window could
  not be stopped and must be closed by hand, and still opens the page.
- On the builtin path `stop` is also asked to end the kit's own library
  (kiwix-serve under the kit's engine folder, by the same path rule), and a
  fresh library is started in its own window: a library left attached to the
  old server window would die when a person closes that window as its title
  says. (sh: the old script's library is ended with its script already.)
- On the builtin path the library listens on 127.0.0.1 only, whatever the
  word `share` says: the page that uses it is on this computer.
- `auto` gives way to a person's own words: with `share`, a model word (35b,
  9b, 4b, 2b, 0.8b) or MODEL set, auto is the server.
- The engine words are read in any letter case, on every system.
- On Linux the executable is the real file the process runs (/proc); where
  only the command line can be read (a Mac, another user's process), the
  command's path stands for it, and a process whose command names the kit's
  path is taken for the kit's. This is the limit of the look, and is said in
  the report.
- A model reached through a link is sized by the file it points to. A model
  in parts (`-00001-of-00003.gguf`) is not a chat model for `FITS`.
- A backslash in the Lantern folder's name is written `%5C` in the address
  (sh). CDPATH never changes where `stop` looks.
- With `LANTERN_VRAM_MB` set the line is `GPU=pretend` on every system.
- NO_BROWSER is kept on the builtin path: nothing is opened.
- The root starter beside a kit from before 1.24.48 (its start-lantern.bat has
  no `:builtin` label) and the word `builtin`: it does not call that kit, which
  would start the server; it runs its own built-in body.
- ENGINE_ONE: `chat` joins the refused methods. Each method is wrapped once an
  object, however often `lantern:llm` fires and whoever wrapped it since.
  `why()` for the served page says only what is true everywhere: the kit's
  server serves this page, so the built-in engine stays off. When something is
  refused for that reason, `Lantern.ai.detect()` is asked again (not waited
  for), so a server that has stopped is noticed.
- Known and left, for Adam's laptop to show: the engine's own start
  (LLM_LANTERN) waits at most five seconds to learn that the kit's server
  serves the page; a slower first answer could let it read a model beside the
  server's. A server window still waiting at a question when `builtin` is
  started is not seen by `stop`. A folder name with `%` or `#` on Windows.

## 14. After the second reviews (2026-12-08): the plan for ENGINE_ONE changed

A second reviewer's 165 states found 18 in which the engine was reached while
it had to be refused. The first plan ("each method wrapped once, and another
module's wrapper still sees a refused call") could only be kept by trusting
functions ENGINE_ONE did not write, and that trust is what failed. The lead's
new rule, which replaces "each method once" in sections 9 and 13:

- **Safety before being seen.** ENGINE_ONE's refusal stands outermost. Whenever
  the function on a guarded method is not one of ENGINE_ONE's own wrappers, it
  is wrapped again: at every `lantern:llm`, and whenever `hold(true)` is
  called or `serverHere()` is asked and is true. No function ENGINE_ONE did not
  write is ever trusted or skipped. Its own wrappers are known by identity (a
  list it keeps), so with no other module wrapping there is one layer, however
  many events fire.
- A refused call may therefore not reach another module's wrapper, and where
  other modules keep wrapping the layers can grow by one each time. Both are
  accepted. When nothing is refused every layer passes the call through
  unchanged: same value, same promise, same arguments, same `this` (the
  module's function is strict, so a call with no `this` stays so).
- `Lantern.llm` may be an object or a function. A method that cannot be
  replaced (not writable, a getter with no setter, a frozen object, a Proxy
  that ignores the set) cannot be guarded there: ENGINE_ONE checks after
  setting, and `Lantern.engineOne.unguarded()` gives the names of such
  methods (an empty list when all are guarded). `resolve()` and `callServer`
  still hold for those.
- At most one `detect()` in flight, and one that has not answered after ten
  seconds no longer counts as in flight.
- The served-page sentence names no other module: "The kit's server serves
  this page, so the built-in engine stays off. To use the built-in engine,
  start Lantern with it: the AI tile says how."

Windows, from the second reading:

- A cmd window reads its .bat again, at the byte it had reached, after each
  command. A server window left open while the stick is updated therefore
  resumes in the middle of the new file. So: the server path removes the
  switch flag at its START, and just before the line that runs the AI server
  it asks `if exist "%TEMP%\lantern-engine-switch.flag" goto server_switched`
  (the literal `%TEMP%`: an old window has no variable for it); and
  `:server_switched` ends with `exit` (the whole window), not `exit /b`.
  In the root starter the call and its exit are one line:
  `call "%~dp0kit\start-lantern.bat" %LANTERN_ENGINE% %* & exit /b`.
- When the helper prints nothing (PowerShell blocked), start-lantern says the
  kit's AI server could not be looked for and must be closed by hand if open.
- `stop` never falls back to an unnormalised path, and looks at a process
  again (its path, by its number) just before stopping it.
- With `LANTERN_VRAM_MB` set to anything, the line is `GPU=pretend`; a value
  that is not a number is 0.
- A model that is a link is left out on Windows (its size cannot be trusted).
- Known and left: two kit servers when Start Lantern is double-clicked twice
  for the server (as in 1.24.47: the second takes another port); `%`, `#`
  or `!` in the folder name; netstat's word LISTENING on a Windows that is
  not in English (the library starter's text, as before).


## Added in 1.24.52 (2026-12-09): the model the starter chose

`lantern-engine.ps1 assess` prints one more line, `FITSQ=<file name>`: the model it found to fit, only when the name is a plain `.gguf` name (letters, digits, dot, underscore, hyphen), else empty. `start-lantern.bat` reads it and, on the built-in path, ends the address it opens with `&model=<file name>`. The page (LLM_START) reads it, accepts only such a name, and loads that model at open when the remembered models folder may still be read, or shows one button to tap (AI_START_CARD). Nothing of this has run on Windows; it was read line by line (`tests/review_starter_model_1252.js`).
