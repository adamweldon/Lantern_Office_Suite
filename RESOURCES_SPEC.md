# Resources: the AI and a heavy tile on one graphics card (1.24.49)

The lead's fixed contract for the job of 2026-12-08. Every order reads it.

Adam, 2026-12-08 (`agent/FOCUS.md`): "While the Nvidia GPU loaded AI runs the
fastest it takes up all the room to operate the video tile for editing ... the
focus should be assessing the resources needed dynamically and then prompting
the user and or AI to switch models and resources accordingly dependent on the
task being done ... There should also be a popup when a tile is chosen telling
the user or AI what system resources are available ... with options to change
to a recommended configuration if the way lantern is loaded is not currently
ideal". And of the popup: "show it only when the current arrangement is wrong
for that tile".

What his laptop showed (1.24.48; NVIDIA RTX 3500 Ada 12 GB, an Intel chip
beside it, 32 GB): with a model on the NVIDIA card through the built-in engine
the Video tile drops its frames, and with the 4B there (6.2 of 12 GB held, the
card at 100%) the video does not show in the viewer; with the model on the
kit's server (the processor) it plays. So the clash is for the card's time as
much as its room.

## 1. What this job builds (page only)

1. A tile says what it needs; Lantern compares that with what the AI holds.
2. When they clash, and only then, a small card offers one tap: set the AI
   aside while the tile is used; it comes back when the person leaves the
   tile or asks for it.
3. The AI tile gets a section that says what this computer has and what the
   AI holds, and lets a person choose which graphics chip the built-in
   engine asks for.

Not in this job (said in the report): the starter measuring how full each
card and the memory are; the AI being told of the clash in its own lines;
switching by itself to a smaller model.

## 2. `Lantern.resources` (module RESOURCE_NEEDS, classic script, ES5)

- `need(appId, spec)` registers what a tile needs: `{ gpu: "own", why: <one
  plain sentence> }`. `needs(appId)` gives it, or null. The module registers
  `video` itself. It registers another tile ONLY if its worker read in that
  tile's code that it draws with the graphics card continuously (WebGL,
  WebGPU, WebCodecs, video playback); what was read is said in the worker's
  report. Where unsure, none (design rule 7).
- `assess()` gives what is known now, never a guess:
  `{ ai: "builtin" | "server" | "device" | "none", model: <name or "">,
  onGpu: <true when the built-in engine holds a model's weights on the
  graphics card or is reading them>, aside: <true when set aside by this
  module>, webgpu: <boolean>, cores: <number or null>, memoryGB: <number or
  null> }`. `ai` is from `Lantern.ai.resolve()` ("webgpu" is "builtin");
  `onGpu` from `Lantern.llm.state()` (`weights === true` or `reading`).
- `conflict(appId)` gives null, or `{ app, need, why, options: ["aside",
  "keep"] }`. It is a conflict only when the tile has a need with `gpu` and
  `assess().onGpu` is true. With the kit's server answering, with no model
  read onto the card, when already set aside, or with no `Lantern.llm`: null.
  `why` is one plain sentence that names the tile and the model.
- `setAside(appId)` returns a promise: if `Lantern.engineOne` is there and
  nothing is held, `Lantern.engineOne.hold(true, <sentence>)`, THEN
  `Lantern.llm.unload()`; it remembers the tile (`asideFor()` gives the app
  id, or ""). If something is already held (the Switch engines section did
  it), it changes nothing and `asideFor()` stays "". Without
  `Lantern.engineOne` it only unloads, and says so in what it resolves to.
- `bringBack()`: only if this module set the AI aside: `hold(false)`,
  `asideFor()` becomes "", and when the store's `ai.webgpu.preload` is not
  false and `Lantern.llm.warm` is a function, `warm()` is called and not
  waited for (its rejection swallowed). It never releases a hold it did not
  set.
- `dismiss(appId)` / `dismissed(appId)`: the person chose to keep both for
  that tile; for this tab only, never stored.
- The sentence held while aside, word for word but for the tile's name: "The
  AI is set aside while Video is open, so the graphics card is free for it.
  Choose Bring the AI back, or leave Video, to use the AI again."
- Every hook feature-detected; the module can be dropped.

## 3. `Lantern.engineOne.hold(on, sentence)` (ENGINE_ONE, an addition)

`hold(true, sentence)`: while held, `why()` gives that sentence in place of
the usual held one (a non-empty string only). `hold(false)` clears it.
`hold(true)` with no sentence is as before. Nothing else in ENGINE_ONE
changes; both reviews' replays must still pass.

## 4. The card and the section (module RESOURCE_PROMPT, classic script, ES5)

Tiles open by the page's hash (`#video`, `#photo`): the module listens for
`hashchange` (and looks once when it starts).

- **Leaving:** when `Lantern.resources.asideFor()` names a tile and the hash
  is now another, `bringBack()` is called.
- **The card:** when `conflict(app)` is not null and the tile was not
  dismissed, a card is shown: element id `lantern-resource-card`,
  `role="dialog"`, not blocking the page (a fixed card in a corner). It
  holds the conflict's `why`, and three buttons, word for word, in this
  order: **"Set the AI aside while I use this"**, **"Keep both running"**,
  **"Open the AI tile"**. The first calls `setAside(app)`; the second
  `dismiss(app)`; the third goes to `#ai`. Each closes the card. No card
  when there is no conflict: opening Writer, or Video with the server
  answering, shows nothing.
- It looks again while the tile is open when the engine's state changes
  (`Lantern.llm.onChange`): a model read onto the card after the tile was
  opened brings the card then.
- **While set aside:** a small bar, id `lantern-resource-bar`, says the AI is
  set aside for the tile, with a button **"Bring the AI back"**, which calls
  `bringBack()`, then `dismiss(app)` (so the card does not come straight
  back), and removes the bar. The bar goes when the tile is left.
- **The AI tile's section:** `Lantern.aiPanels` entry id `resources`, order
  7, its heading (h3) starts **"This computer and the AI"**. It says in
  sentences what `assess()` gives, lists each tile that has a need and
  whether it is met now, and holds the choice of graphics chip (section 5).
- Plain words a person with no computer training can follow. Without
  `Lantern.resources` nothing is shown and nothing throws.

## 5. Which graphics chip the built-in engine asks for

- The store key `ai.webgpu.power`: `"high-performance"` (the default, as
  today) or `"low-power"`.
- GPU_DEVICE (the engine's module script, modern JavaScript) reads it when it
  asks for its adapter: `window.Lantern.store.get("ai.webgpu.power")`,
  feature-detected, inside a try; any other value is `"high-performance"`.
  It records what it asked for in `GPU.power`. Nothing else in it changes.
- The AI tile's section shows two buttons, word for word: **"The fast
  graphics card"** and **"The power-saving graphics chip"**, the one in use
  marked, and under each what the browser offers for it (from
  `navigator.gpu.requestAdapter({ powerPreference })` and the adapter's
  `info`: vendor, architecture, description; "not told" where the browser
  gives none). Choosing one stores the key and says: "Reload this page for
  the change to take hold." Where both give the same chip, it says so: on
  some computers the browser offers one chip whatever is asked.
- Not testable here (one software adapter): said in the report, for Adam's
  laptop.

## 6. Classic-script rules

ES5 only. No quote character inside a regex literal (`\x22`, `\x27`).
Non-ASCII in code as escapes, emitted by a script and counted afterwards.
Every hook feature-detected; a module can be dropped without breaking another.
Each module under 2,500 tokens (10,000 characters).

## 7. Settled after the checks were written (2026-12-08)

- `onGpu` is true only when the built-in engine's state says its engine is
  the graphics card: `state().engine` is not `"cpu"`, and `weights === true`
  or `reading` is a number (0 counts: reading has begun).
- A conflict follows the card, not the choice: weights still on the card with
  the choice on the server is a conflict until they are unloaded.
- `assess().ai` is `"none"` only when `Lantern.ai.resolve()` gives nothing
  usable; `model` is the built-in engine's `state().model` when `ai` is
  `"builtin"`, else "".
- The card and the bar are children of `document.body`: the shell empties
  `<main>` at every route, and a module's own `hashchange` listener runs
  before the shell's.
- A tile's id is its hash; its name for sentences is `Lantern.apps[id].name`.
- The engine's module script writes its markers without the dash
  (`// MODULE: GPU_DEVICE START`).
- Tests: `node tests/resources.js <inner html> A|B|C`. A candidate written by
  `foreman check --out` is the bundle: decode it first with
  `node tools/bundle.js decode <candidate> <inner.html>`.

## 8. After the first review (2026-12-08)

A reviewer's 175 states of its own found 21 wrong: holds never released, a
late unload that took off a model the person had brought back, conflicts
missed. Settled (these replace what sections 2 and 7 say where they differ):

- **Whose hold it is.** ENGINE_ONE gains `said()`: the sentence given to
  `hold(true, sentence)` while held, else "". (`why()` gives the server's
  sentence first, so it cannot tell.) RESOURCE_NEEDS knows its own hold by
  `said()` being its own sentence, and releases it by that, also while the
  kit's server answers.
- **"Aside" means held by this module, and nothing else.** If another party
  releases or replaces the hold, the setting aside has ended: `asideFor()`
  is "", `assess().aside` is false, the conflict is judged again, no further
  unload is made, and `bringBack()` then does nothing (no warm). Without
  `Lantern.engineOne`, or when its `hold` throws, `setAside` unloads once and
  `asideFor()` stays "".
- **The conflict follows the card, whoever holds.** Weights on the card (or
  being read) with a hold that is not this module's is still a conflict;
  `setAside` then only unloads: it takes no hold and releases none, and
  `asideFor()` stays "".
- **Every retry of unload looks again first:** just before it calls
  `unload`, the module's own hold must still be on and the tile the same
  (or, in the case above, the other party's hold still on); otherwise the
  retries stop.
- **`setAside` and `conflict` take only a tile's id:** a non-empty string
  (as given, not trimmed or converted) that has a registered need. Anything
  else: `conflict` null; `setAside` holds nothing, unloads nothing, and
  resolves saying so.
- **A tile's name** is `Lantern.apps[id].name` only when `id` is an own
  property of `Lantern.apps` and the name is a non-empty string; else the
  id.
- The conflict's `why` is plain text; whoever shows it sets it as text.

## 9. After the second review (2026-12-08): the lead's changes to the plan

A second reviewer's 69 states found 14 wrong. RESOURCE_NEEDS is at its size
limit, so the plan is made simpler rather than longer:

- **No count of tries.** While the module's own hold is on for the same tile
  and the engine says it is busy, the unload is tried again every half
  second for as long as that lasts; each try looks again first, as before.
  (The minute's limit left a large model on the card under a sentence that
  said the card was free.) There is one chain of tries at a time: a new
  `setAside` or a `bringBack` ends the chain before it (a counter the chain
  compares).
- `setAside` for the tile already set aside, with a model on the card and no
  chain running, tries the unload again.
- The tries call the engine's handle as it is then (`Lantern.llm`), not one
  kept from before.
- What `setAside` resolves to never says the card is free while the model is
  still on it, and never says the AI was brought back when it was set aside
  for another tile.
- `dismiss` and `dismissed` take ids as `conflict` does: a non-empty string
  as given; anything else is ignored and `dismissed` gives false. Nothing
  throws for any argument.
- Reading a tile's name is inside a try: a name that cannot be read is the
  id.
- **Known and left** (settled in `tests/fixtures/resources_review2_settled.json`):
  a module that wraps `engineOne.hold` so that it throws after holding, or
  drops the sentence; `Lantern.engineOne` replaced or deleted while the AI is
  set aside; another party releasing and holding again with this module's
  sentence word for word. No module of Lantern does any of these; the way
  back in each is the AI tile's Switch engines section.

## 10. The chip, and every sentence true (1.24.52, 2026-12-09)

Adam's try of 1.24.51 on his laptop (Windows, Chrome, the page opened as a
file, the built-in engine with a 35B on the NVIDIA card), 2026-12-09: "the
popup never goes away that says bring the ai back." His screenshots: with
Video open and the AI set aside, the bar of section 4 (a fixed card in the
lower right) lay over the Program monitor's picture and, scrolled, over the
Project panel's first row, for as long as Video was open. And Task Manager
still showed 15.3 of 16 GB of the card's memory held after the AI was set
aside, so "so the graphics card is free for it" was not true: Lantern knew
only that the engine said its weights were unloaded. These replace what
sections 2, 4 and 7 say where they differ:

- **The sentence held while aside**, word for word but for the tile's name:
  "The AI is set aside while Video is open. Choose Bring the AI back, or
  leave Video, to use the AI again." Withdrawn: ", so the graphics card is
  free for it". RESOURCE_NEEDS' other sentences say "unloaded" where they
  said "taken off the graphics card"; after 120 tries while the engine is
  busy: "... is still busy and has not unloaded its model yet; it is
  unloaded as soon as the engine is free."
- **The chip** (module RESOURCE_CHIP, `Lantern.resourceChip = {show(app),
  hide()}`, which RESOURCE_PROMPT calls, feature-detected) replaces the bar.
  It keeps the id `lantern-resource-bar`; class `lr-aside`, role `status`.
  It sits in the shell's header (`header.bar`: title, chip, ?, Home), else
  first in `document.body`, and is never fixed or absolutely placed over a
  tile. Words: "The AI is set aside while Video is open." It has two
  buttons: "Bring the AI back" (`bringBack()`, then `dismiss(app)`, with
  `Lantern.resources` read at the click) and a close button "×" with
  aria-label "Close this note". Closing it (the x, or Escape inside it)
  brings nothing back. It does not show again for that tile until the
  setting aside ends (`hide()`), and it never takes the focus. Closed by
  keyboard, the focus goes to a button of the header.
- **`held`.** The chip adds " Its model is off the graphics card." only when
  `Lantern.llm.state().held` is the number 0. `held` is the engine's count
  of the GPU buffer bytes it still holds: 0 after a clean unload, absent
  where the engine does not tell, and added by the engine's own order. Read
  feature-detected and inside a try. Above 0, not a number, absent, or
  `state()` throwing: no claim about the card.
- **The way back with the chip closed:** leave the tile (Home, or any tile,
  the AI tile included: opening the AI tile is leaving Video). A request to
  the AI while aside is refused with the held sentence, which names both
  ways.
- **The first card** stays as in section 4 (fixed, lower right; role
  `dialog`; first button focused; Escape is "Keep both running"). It goes
  the moment it is answered or the tile is left. It gains
  `aria-describedby="lantern-resource-card-why"`, which names its sentence.
- **The AI tile's section** says only what Lantern knows: "The AI is set
  aside now."; "The AI runs in this page, and no model is loaded now.";
  "The AI runs on the kit's server, on the processor." (no sentence about
  the card being free); and for a tile with no conflict, "Lantern sees no
  clash now." (was "Met now.").
- **Known and left:** a model unloaded with memory still held (`held` above
  0) is not a conflict (weights false), so the section says "Lantern sees no
  clash now." while the card may still be full. Making it a conflict would
  change the rules both reviews hold.
- **The reviews' recorded states** stay as the reviewers wrote them. Where
  they expected the withdrawn words, the settled files' `now` gives the
  words of today, names each state, and says why. The replays apply it to
  those states only, print how many, and hold every check so changed as a
  real check, never SETTLED. Three states that expected the old sentence
  are left as written: s18, s50 and d11. They were settled whole before,
  for other reasons.
- Tests: `tests/resources_chip.js` (this section), with `tests/resources.js`
  and both replays mended to it.
