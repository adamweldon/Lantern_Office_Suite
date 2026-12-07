# Lantern's built-in AI engine — Lantern Job 15

Lantern Office Suite (one self-unpacking HTML file, CC0) talks to a model through Lantern.ai (AI_ENGINE): a server
(llama-server from the USB kit on Lantern's own address, or one set up by hand) or the in-page wllama engine
(AI_DEVICE, needs an http address). Job 15 gives Lantern its own engine: the LLM Workbench engine (LLM_SPEC.md, Jobs 1-14),
which reads Qwen3.5 GGUF models and their mmproj image readers from a models folder or picked files and runs them on the
GPU with WebGPU, from a file:// page too. Point Lantern at the models folder once; after that it answers with no server.

## Where the engine sits
- Prep (done before this job, not an order): the 54 non-page modules of LLM Workbench Job 14 (UTIL ... LANTERN_ENGINE,
  unchanged) sit in one `<script type="module">` after Lantern's classic script, inside the bundle's inner page. A module
  script keeps its names out of Lantern's script and runs after it, when Lantern is set up. The bundle is repacked exactly
  (JSON.stringify of the inner page, every '</' written '</'); the prepped file boots like the original (48 apps,
  no errors).
- Lantern's classic modules reach the engine only through window.Lantern.llm (LLM_LANTERN) and Lantern.ai.engines.webgpu.

## The handle (LLM_LANTERN, in the module script, last)
- On run: installs Lantern.llm (ready: true), registers lanternEngine as Lantern.ai engine "webgpu" (hooks: engine = the
  checked engine, else 'gpu' with WebGPU, else 'cpu'; say / onRead keep Lantern.llm's status text), dispatches the window
  event 'lantern:llm', then starts WebGPU (gpuInit) and, when every remembered models folder is still readable and no
  Lantern server answers on this address (Lantern.ai.server.sameOrigin after its check, waited for up to 5 s), checks
  and loads the best model (headers only: the weights are read on the first question or by warm()).
- Lantern.llm: { ready, state(), onChange(fn), folders: { supported(), list(), add(), forget() }, check(opts), use(name),
  loadFiles(files), contexts(), setContext(n), warm(onRead), unload(), chat(request, hooks) }.
  - state() -> { gpu, adapter, error, model, bytes, chat, context, vision, engine, busy, msg, mem: { usable, readGBs } | null,
    list: [{ name, bytes, note, fits, wps, best, runs }] (the last check), weights (read onto the engine) }.
  - check({ ask, fresh, files, mem, onStatus }): the .gguf files (files, else the remembered folders; ask: ask for their
    permission), GPU memory usable at full speed (measured once per GPU and kept, as the workbench's system check; fresh:
    again; mem: use this instead of measuring), pickBestModel, then loads the best with every mmproj found (the matching
    one becomes the image reader) at the context the check chose. -> { best, engine, list } (list entries carry file).
  - use(name): one of the last check's models; loadFiles(files): picked .gguf files (a model, its mmproj, or both).
  - contexts() -> [{ n, need (bytes on the GPU), fits }] up to the model's most; setContext(n) frees the engine.
  - warm(onRead) reads the weights onto the engine now; unload() frees the engine and the image reader.
  - Every change calls the onChange listeners and re-registers the engine (Lantern.ai's listeners repaint).
  - One action at a time: another while busy throws 'The built-in engine is busy: …'.

## Routing (AI_WEBGPU_ROUTE, classic, after AI_FIT)
- resolve(): choice "webgpu" -> "webgpu" when that engine is registered; choice "auto" -> as before when Lantern is served
  by its own server (server.sameOrigin) or an endpoint was set up by hand, else "webgpu" when its ready() (a chat model
  loaded), else as before; other choices as before.
- describe(): "this page, on the GPU: <label>" (or "no model loaded yet") when it resolves to webgpu.
- canSee(): the engine's canSee() (an mmproj loaded) when it resolves to webgpu.
- callServer(messages, opts) (AI_ENGINE sends every engine but "device" there): to the engine's complete() when it
  resolves to webgpu; lastGrammar false (no grammars). A reply too long for the context ("the request (N tokens) exceeds
  the available context size (M tokens)") is shortened by Lantern.aiFit and sent once more (lastFit set), as for a server.
- aiWaitNote(): '' when it resolves to webgpu (the kit's server still loading does not stop the built-in engine).
- aiPrompt.active(): mode "auto" with webgpu -> "short" for a model under 3B by its file name (as P.small reads a
  server's), else "full".

## The panel (AI_PANEL_GPU, classic, after AI_PANEL_DEVICE) and the choice (AI_APP)
- Lantern.aiPanels entry { id: "webgpu", title: "Built-in engine (this page, GPU)", order: 5 }: GPU, memory at full speed,
  model in use (size, context, image reader, weights read or not), status; Add models folder / Check and load the best /
  Forget folders (folder support), the checked models with Use, Load model files… (any browser, phones), context,
  Load now (progress) and Unload. Without WebGPU it says to use Chrome or Edge, or the "On this device" engine.
  Without Lantern.llm yet: "starting", repainted on 'lantern:llm'.
- AI_APP: a "Built-in (GPU)" choice button when Lantern.ai.engines.webgpu exists; the "opened as a file" note is not
  shown then (the built-in engine works from a file).

## Job 15b — after the first bench on the built-in engine (6 December 2026)
Bench set A on Qwen3.5-35B-A3B-UD-IQ3_S (RTX laptop GPU): 130 of 134, 1,781 s. Two things to fix on the engine's side:
- Loading: "Check and load the best" read only the model's headers; the weights waited for the first question (or Load now)
  with no progress outside the panel. Now (LLM_LANTERN) once a model is chosen -- check, use, picked files, a new context,
  and the check when Lantern opens -- and the built-in engine is what answers (Lantern.ai.resolve() is "webgpu"), its
  weights are read at once, unless Lantern.store "ai.webgpu.preload" is false (the panel's checkbox, on by default).
  state().reading is the percent read while that runs (null otherwise), changing once a percent; the panel's bar shows it.
- Speed: every slow tool question (13-16 s, 11 of them) followed a change in one conditional line of Assist's prompt (the
  NEED example, before FUNCTIONS); the same-variant ones took 4.8 s, re-reading from the last 512-token saved state.
  The prompt cache (PROMPT_CACHE, LLM_SPEC.md Job 15b) now saves the state where consecutive prompts stop matching and keeps
  first the states it went back to, so a question after one like it reads only its own end.
- The panel shows sizes in GiB as the engine's reports do (13.7 GB was 14.7), and asks to choose "Allow on every visit"
  when the browser offers it, so the model loads by itself when Lantern opens.

## Job 16a — the offline library without start-lantern (6 December 2026)
With the built-in AI, Lantern is opened as a file from the stick, and nothing started the kit's library (kiwix-serve on
port 8081); a file page did not even look for it (LIBRARY_ENGINE's defaultEndpoint answers only for a page served from a
local address). LIBRARY_STARTER (classic, after LIBRARY_PANEL):
- A file page looks at http://127.0.0.1:8081/ when the starter opened it (?library=local in its address) or once a library
  has answered there (Lantern.store "library.local", set when it does). Otherwise it never asks: no requests, no console
  errors, on a computer or phone with no library. While it looks and none answers: again every 5 s for 3 minutes, and on
  focus or when the page shows again; an address set by hand ("library.endpoint") is left to LIBRARY_ENGINE.
- Lantern.libraryStarter { name: "Start Lantern.bat", script(), download() }: the Windows starter, kept next to Lantern's
  .html. It opens Lantern only if a library already listens on 8081; else it finds kiwix-serve.exe below its own folder
  (else below the folder above, never a user's home folder or the system drive's root) and every .zim below the same
  folder, starts kiwix-serve --address=127.0.0.1 --port=8081 with them in a minimized window ("Lantern library"), waits
  up to 40 s for it to listen, and opens file:///...html?library=local in Chrome, else Edge, else the default browser.
  No model server: the AI runs in the page. ASCII, CRLF lines.
- The AI app's section "Start the library with Lantern (Windows)" (order 26, after the library's) says whether the library
  runs, offers the starter (Download Start Lantern.bat) and says what Windows and the browser may ask.
- Needs kiwix-serve's "Access-Control-Allow-Origin: *" (a file page is a cross-origin reader, as the kit's 8080 page is).
