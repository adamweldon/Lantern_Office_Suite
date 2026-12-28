# Made tiles in a closed frame: the shared spec (2026-12-27)

Every order's notes point here. What is fixed here is final for the wave; a worker who needs it otherwise reports
`BLOCKED`, and does not choose for itself. Nothing below was run in a browser by the planner: what is marked
**TRY** is to be tried by the worker in a browser, and told in its report.

## 1. The choice: a new tile, not a panel in Forge

- **Forge is the opposite thing.** MOD_FORGE keeps the full text of a Lantern MODULE (`forge.overlays`) and runs it
  with `eval` inside Lantern's own page, with everything Lantern has, and again at every start. A made tile must
  never run there. Forge has no hook for a panel, and a closed thing beside an open one invites the wrong button.
- So: a tile of its own, id `madetiles`, name **Tile Maker**, last in the home list. It moves records that count
  tiles (CHECKS.md, "Records the lead makes again"). An unlisted tile would move fewer and nobody would find it.
- Tried in jsdom on 1.24.68 with a stand-in tile and guide: ten questions about floor tiles, roof tiles, tile
  drainage and the like still get no Tile Maker passage. The match rule in section 7 fits none of the 334 bench
  questions.

## 2. The parts

All in the classic script, in this order, after GUIDE_VOICE. All hang on ONE object, made by whoever comes first:
`var M = L.madeTile = L.madeTile || {};`. Each module tests for every function of another before it calls it
(`if (M.check) ...`), and with any one cut out the page starts with no error.

| Module | Order | Job | Gives |
|---|---|---|---|
| MADE_TILE_READ | t1 | reads a tile out of a text; what is wrong with it before it runs | `M.read`, `M.write`, `M.check`, `M.line`, `M.MAX` |
| MADE_TILE_PAGE | t2 | the page that goes into the closed frame, and the reporter in it | `M.page`, `M.shell`, `M.CSP` |
| MADE_TILE_FRAME | t2 | runs it, listens, reports, stops | `M.can`, `M.run`, `M.trial`, `M.say`, `M.left` |
| MADE_TILE_KEEP | t3 | the made tiles a person keeps | `M.keep` |
| AI_MADE_TILE | t4 | when the AI is offered it, and the block taken from its reply | `M.asks`, `M.PROMPT`, the action, the reader |
| MADE_TILE_CHAT | t4 | tries it in Chat, sends it back once, shows the card | `M.fix`, `M.card`, a chat command |
| MADE_TILE_ASK | t4 | asks the AI from the Tile Maker (make, change) | `M.ask` |
| MADE_TILE_APP | t5 | the screen | the tile `madetiles`, `M.open` |
| GUIDE_MADE_TILE | t5 | the help page, a Search entry | nothing |

## 3. The block (one format: the AI's reply, a kept file, a pasted text)

```
MAKE TILE: <title>
<the whole page: html, its <style> and <script> inside it>
END
```

`M.read(text, opts)` -> `{title, html, closed}` or `null`.

- The header is a line `MAKE TILE:` in any case, with `*`, `#` or `=` and spaces allowed before it, and `MAKE APP:`,
  `MAKE MINI APP:`, `MAKE LANTERN TILE:` read the same. The first header in the text is the tile. No header: `null`,
  except with `opts.bare` (a person's own box): a text whose first sign is `<` is the page itself.
- The block ends at the LAST line that is only `END` before the next line that opens another MAKE block (a page may
  hold "End time:", "END" in a list, or "ANSWER:"; AI_ACTIONS' own `find` stops at these, so it is not used).
- With no `END`: to `</html>` when there is one, else to the end of the text.
- A code fence around the page, or around the whole block, is taken off with what stands after its closing fence.
  A line that is word for word the prompt's placeholder line is taken off.
- `closed`: an `END` line was found, or the page ends with `</html>`, or the fence was closed.
- `title`: one line, tags and `*` off, at most 60 characters. Empty, or the placeholder `<...>`: the page's `<title>`,
  else `Untitled tile`.
- `html` is kept as written: every line, indent and blank line, `\r\n` made `\n`. **Nothing is mended.**

`M.write(title, html)` -> the block as text; `M.read(M.write(t, h))` gives back `t` and `h` exactly.
`M.line(html, n)` -> line n, trimmed, at most 160 characters (`""` when there is none). `M.MAX = 60000` characters.

`M.check(html, opts)` -> a list of `{kind, line, said, do}`, empty when nothing is surely wrong. Only these
(design rule 7: surer than the model, or silent):

| kind | when | `do` (the line to write) |
|---|---|---|
| `empty` | no tag and no text in it | `Write the whole page between MAKE TILE: and END.` |
| `cut` | `opts.closed === false` | `Write the whole tile again, shorter: at most 90 lines, and end with END.` |
| `big` | over `M.MAX` | `Write it shorter: at most 60,000 characters. Leave pictures out.` |
| `outside` | something LOADED from `http:`, `https:`, `ftp:`, `ws:`, `wss:` or `//`: `src`, `srcset`, `poster`, `data` of an object, `href` of `<link>`, `<image>`, `<use>`; `@import` and `url()` in a style; `import` or `importScripts` in a script | `Take this line out and write what it brings into the page itself.` |
| `loop` | `while (true)`, `while (1)`, `for (;;)` with a braced body that holds no `break`, `return`, `throw`, `await` or `yield` | `Use setInterval(function () { ... }, 50) in place of the loop.` |

Not a problem: an `<a href="https://...">` (it does nothing in the frame), an address in words, a comment or a string,
`xmlns="http://www.w3.org/2000/svg"`, a fetch in a script (the run finds it, with its line). The scanner blanks
comments, strings, templates and regex literals; where it loses its place it says nothing.

## 4. The closed frame

Two frames, one in the other, both `sandbox="allow-scripts"` and nothing more, both with `allow=""`,
`referrerpolicy="no-referrer"` and a `title`:

1. **the shell**, `srcdoc = M.shell(html, run)`: Lantern's own small page. It holds the inner frame, passes the tile's
   messages up, and counts the inner frame's `load` events.
2. **the tile**, `srcdoc = M.page(html, run)`.

Why two: a sandboxed page may still send ITSELF to another address (`location = "https://..."`, a meta refresh). No
policy inside the page stops that; the `frame-src` of the page AROUND it does. Lantern's own page has no policy and
gets none tonight, so the shell carries it.

`M.CSP`, as a meta tag first in both pages:
`default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; frame-src 'none'; child-src 'none'; worker-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'`

**TRY**, in Chromium, from `http://127.0.0.1` AND from a `file://` page: that a `srcdoc` inner frame still opens under
the shell's `frame-src 'none'`. If it does not: `frame-src data:` in the shell and the inner page as a `data:` URL, and
say so. What must come out: the tile runs, and `location = "http://127.0.0.1:<port>/x"`, a meta refresh and a link
clicked in it make NO request at the test's server. If neither way gives both, stop and report BLOCKED.

`M.page(html, run)`: `<!DOCTYPE html>`, the policy, `<meta http-equiv="x-dns-prefetch-control" content="off">`,
`<meta charset>`, a viewport line and the reporter script, **all on one line**, then the tile's text as written. So an
error's line number is the tile's own line. A second doctype, `<html>` and `<head>` in the tile are ignored by the
parser. In the module's strings a closing script tag is written `<\u002Fscript>`, and an opening one is split.

The reporter takes its own copies of what it needs before the tile's script runs, and then:

- `window.onerror`, `unhandledrejection`, `console.error` -> `error`;
- `securitypolicyviolation`, and an `error` event of a picture, script or style -> `refused` (what, line);
- `alert`, `confirm`, `prompt`, `print`, `open`, a form sent: they do nothing here and most say nothing; the reporter
  puts its own in their place, which report `refused` with the line of the call;
- `RTCPeerConnection`, `webkitRTCPeerConnection`, `WebTransport` are taken away (**TRY**: whether a frame the tile
  makes for itself gets them back; if so it is written in section 9, not hidden);
- 400 ms after `load`: `drawn`, 1 when anything under the body can be seen (words, or a picture, canvas, svg, control
  or frame with a size), else 0;
- when the tile defines `window.tileTest`, it is called once, after `drawn`; it returns a list of `[name, true/false]`
  (at most 20 are read) -> one `test` each; a throw is an `error`;
- `beat` every second.

## 5. The messages

Up only (tile -> shell -> Lantern), each a plain object:

`{lantern: "made-tile", run: "<id>", t: "error|refused|say|drawn|test|beat|left|more", text: "...", line: 12, n: 1}`

- The shell passes on only a message whose `source` is the inner frame, makes `text` a string of at most 300
  characters and `line` and `n` numbers, and copies nothing else. After 60 (beats not counted) it passes no more and
  sends one `more`. It sends `left` itself, when the inner frame loads a second time, and empties that frame.
- Lantern listens only while a frame runs, and takes a message only when `event.source` is THAT shell's
  `contentWindow` and `run` is its id. **Never by `origin`:** a page opened from a file and a sandboxed frame both say
  `"null"`.
- **Everything in a message is the tile's word, not a fact.** The run id can be read by the tile. Lantern shows the
  text as text (`textContent`), counts it, sends it back to the model quoted, and does nothing else with it: no key,
  name, address, html or function is ever taken from one. A tile that says "ran" when it failed fools only itself.

Kept for later, and ignored tonight (section 10): `t: "ask"` up and `t: "told"` down.

## 6. Running it

`M.can()` -> whether this browser has `sandbox` and `srcdoc` on an iframe. Without both nothing is ever run.
`M.run(host, html, opts)` -> `{stop(), report(), done}`; `M.trial(html, opts)` -> a promise of the report, run in a
host of its own off the screen (360 by 640), taken away after. `opts: {title, onChange(report)}`.

- ONE made tile runs at a time: a second `run` or `trial` stops the first.
- `done` settles 1,500 ms after `drawn`, or 8,000 ms after the start (`state: "silent"`). It never rejects.
- `report = {state: "ran" | "failed" | "silent" | "stopped", ok, problems: [{kind, line, said, do}], tests: [{name, ok}], more}`.
  `ok` is true only for `ran` with no problem and no failed test. Kinds: `error`, `refused`, `blank` (nothing drawn),
  `test`, `silent`, `left`. At most 8 problems, the same line and words once.
- `do` for what is known: storage -> `There is no storage here: keep it in a variable.`; network, or a picture not in the
  page -> `There is no internet here: put it in the page.`; `alert`, `confirm`, `prompt` -> `Write it into the page.`;
  nothing drawn -> `Put something that can be seen in the body.` For any other error `do` is empty, and `said` ends with
  the line as the tile has it (`M.line`).
- After 5 beats missed while the page is showing: `silent`, the frame is taken away.
- `M.say(report)` -> plain sentences for a person, first `It ran.` or `It did not run as it should.`, never "it works",
  "correct" or "safe".

**A loop that never ends, honestly.** A page cannot stop a script in a frame that shares its process; a worker could
be stopped, but a worker cannot draw. Some browsers give a sandboxed frame a process of its own (**TRY** with the
Chromium here, both addresses): there the beats stop and Lantern takes the frame away. In the others the whole tab
freezes, Lantern with it, until the browser offers to stop the page or the person closes it. What Lantern does:
the check of section 3 refuses the plain ones before they run; and before every run it writes
`madetiles.trying = {title, html, at}`, taken away at `stop()` and at `pagehide`. Found at the next start, it is told
(`M.left()` -> that record or `null`; `M.left(true)` clears it), the tile is still there to read or change, and
**nothing is ever run without a tap or a fresh reply.** Lantern never rewrites the tile's loops.

## 7. The AI's way in

`M.asks(q)`: a verb that makes AND a tile or small app as the thing made AND none of the other senses. Start from:

```js
VERB  = /\b(?:make|build|create|write|design|generate|produce|give|code|program)\b/i
THING = /\b(?:lantern|new|small|little|simple|tiny|mini|custom|made|own)\s+tiles?\b|\b(?:a|me\s+a|an|another)\s+(?:[a-z-]+\s+){0,3}?tile\s+(?:that|which|to|for|called|named|where|with|in\s+lantern|for\s+lantern)\b|\bmini[- ]?app\b|\b(?:a|an)\s+(?:(?:small|little|simple|tiny|new)\s+)*(?:web\s*)?app\s+(?:that|which|to|for|called|where|with)\b/i
NOT   = floor, wall, roof, ceiling, ceramic, porcelain, clay, slate, marble, stone, quarry, grout, mortar, adhesive, bathroom, shower, kitchen, backsplash, patio, kiln, glaze, mosaic, carpet, vinyl, drain, mah-jong, domino, scrabble, android, iphone, ios, play store, app store, business plan (and their plurals and -ing forms)
```

(A tile that WORKS OUT floor tiles is lost to NOT: a safe miss, and the Tile Maker still makes it.) Also: with a tile
made in this session (`M.last = {title, html}`), "the/that/this/my tile" with a verb of change; then the prompt
carries that tile's text.

`M.PROMPT`, shown only when `M.asks(q)`:

```
MAKE TILE: <a short title>
<the whole page: html with its style and script inside>
END
Lantern runs it in a closed frame, tells you what went wrong, and shows it to the person.
One page of at most 90 lines. No internet, no storage, no alert or prompt: keep what it needs in variables and write
results into the page. Load nothing from an address. Give every input a label. When a number is missing or makes no
sense, say so in the page. If it works numbers out, a function window.tileTest may return a list of
[what was tried, true or false]. A made tile is not part of Lantern: never PROPOSE MODULE for one.
```

- **The action** in `Lantern.aiActions`, last: `{id: "tile", kind: "TILE", kinds: ["TILE", "LANTERN TILE", "MINI APP", "APP"],
  title: "a small tile of the person's own", opens: "Tile Maker", whole: true, unlisted: true, collapse: true}`.
  `unlisted` keeps it out of the line every question is sent. Its `build` (used only where the reader left the block
  alone) reads `ctx.text` with `M.read`, gives `M.check`'s problems as sentences, and its preview is `M.card`.
- **The reader** in `Lantern.aiReplyReaders`, put FIRST (`unshift`: AI_READ must not touch the page's lines). Why it is
  there: a made block is judged by Chat at once, and a frame takes seconds; a chat command may take its time. It
  acts only when a system message holds `M.PROMPT`'s first line, `M.read` finds a tile, no message is the Tile Maker's
  own (section 8), and `Lantern.aiParts.split` finds no question of several things in the last 8 messages. It keeps
  the tile in `M.held` (the last 5, by number) and puts one line in its place: `MAKE TILE #3 -- <title, no colon>`.
  With no colon AI_ACTIONS does not read it as a block, and AI_NO_BLOCK sees that a block was written. Words before
  the block stay (not a fence opened for it); what is after it goes. `said`: `a tile of 84 lines, to be tried in a closed frame`.
  (Tried by the planner in jsdom with stand-ins and a scripted model on 1.24.68: a wrong tile, sent back, a right one, the closing
  sentence: three calls, one card, no existing module changed.)
- **The command** in `Lantern.chatCommands`: `{id: "maketile", verb: "MAKE TILE"}`, with no `usage`, so that the catalog does
  not count it. `test`: the line above. `run` checks, then `M.trial`s, and gives back:
  - right: `view` = the card; `prompt` begins `Lantern ran your tile`, says what was seen (started, drew something, its own
    tests n of m) and that Lantern has not checked whether what it says is right, and asks for one or two sentences on what it does
    and how to use it, and no block;
  - wrong, the first time for this question: no view; `prompt = M.fix(title, html, problems)`, which begins `Lantern checked
    your MAKE TILE block`, numbers each problem with its line as written and its `do`, gives the tile's text (Chat keeps
    only 500 characters of the reply; over 6,000 characters, the eight lines around each problem) and asks for the whole tile
    again, ending on the exact first line `MAKE TILE: <this title>`;
  - wrong again: the card, with the problems said on it; the prompt asks for one or two sentences on what does not work.
    Never a third try. Nothing is kept by itself.
- **The card** `M.card({title, html}, report)`: the label (section 8), the tile running, what `M.say` says, Stop, and
  "Open in the Tile Maker" (`M.open`).

`M.ask({words, title, html}, opts)` -> a promise of `{ok, title, html, report, tries, why}`: through `Lantern.aiRoute`, a system message that
begins `LANTERN TILE MAKER`, `M.PROMPT`, the present tile when there is one, the person's words; `max_tokens: 3000`;
the same check, trial and one correction. No AI, or no block after two replies: `ok: false` and `why`, a sentence. Never throws.
Chat's own replies stop at 1,536 tokens, about 5,000 characters: hence the 90 lines.

## 8. Keeping it, and the words on screen

`M.keep = {list(), get(id), put(change), back(id), remove(id), file(id), save(id), readable()}`, over
`Lantern.store.collection("madetiles.docs")`; labels through `Lantern.backupGroups.words`: `madetiles.docs=Made tiles` and
`madetiles.trying=The made tile that was running`. A record, every field always there:

`{id, title, html, prev: {title, html} | null, asked: ["..."], from: "ai" | "hand", made, updated, ran: {ok, at, said} | null}`

- `put({id, title, html, asked, from, report})` -> `{rec, saved}`; no id: a new one; a changed html moves the old one to
  `prev`; `saved` is what the store said. `asked` holds the last 20 requests, 300 characters each. `back(id)` changes the two over.
- Backup carries the group like any other. RESTORE_GROUPS is not edited: a restore replaces the made tiles whole or
  leaves them (it does not join them). `list()` passes over a record that is not whole; when the group is not a map, `readable()`
  is false and nothing is written over it.
- `file(id)` -> `{name: "<title in a-z0-9->.made-tile.txt", text}`. **A text file, not .html:** opened by a double tap an html
  file would run outside the frame. Five lines, a blank line, then `M.write(...)`:

```
A TILE MADE IN LANTERN. IT IS NOT PART OF LANTERN.
Written by <the AI | a person> in Lantern <version>, <date>. In the closed frame: <It ran. | It did not run as it should. | Not tried.>
To send to Adam Weldon: only he can put a tile into Lantern, and that is done outside this page.
Nothing in this file runs when it is opened: it is text. The Tile Maker opens it again.
What was typed to the AI is not in this file.
```

Fixed words. The label, always over a running tile, outside the frame: **"A made tile, not part of Lantern. It runs in a
closed frame. Do not type a password into it."** On the tile's screen: "Only Adam Weldon can put a tile into Lantern. Save the
file and send it to him; nothing here does it." The buttons: Make it, Try it, Stop, Keep, Change it, Back one version, Open,
Delete, Save as a file to send to Adam, Open a tile file. Ids: `mt-words mt-make mt-title mt-src mt-try mt-stop mt-frame mt-out
mt-keep mt-change mt-back mt-list mt-file mt-left`. `mt-out` is `aria-live="polite"`.

`M.open({title, html, id})` goes to `#madetiles` with that tile in the box, NOT run.

## 9. What the closed frame does and does not promise

From the standards as the planner knows them, not tried here:

- `sandbox="allow-scripts"` without `allow-same-origin` gives the tile an origin that equals no other. It cannot read
  Lantern's page, documents, storage or cookies, on `http` or `file://`. It has no pop-ups, forms, dialogs, downloads
  or way to send the whole tab elsewhere. This does not lean on what `file://` counts as an origin, which browsers differ on.
- The policy stops fetch, XHR, WebSocket, beacons, and pictures, scripts, styles and frames from any address. A meta
  policy cannot be loosened by a later one.
- It does NOT stop: using the processor; freezing the tab (section 6); sound; drawing something that looks like
  Lantern or asks for a password inside its own box (hence the label); telling lies in its messages.
- **TRY**, and report each: WebRTC; `<link rel="dns-prefetch">` and `preconnect`; the file:// case; Firefox where there is one.
- What could leak at the worst is what the person types into the tile: nothing of Lantern's is ever handed in.
- "Runs" is not "right". Lantern never says that a made tile's numbers are right.

## 10. Later: reading the library and reference documents (not tonight)

A door that only reads, and only by message: the tile sends `{t: "ask", n, what: "library" | "reference", words}`; Lantern
searches as Chat does and answers down through the shell with `{t: "told", n, passages: [{title, text, from}], why}`. Lantern
picks what is given (plain text, a few passages, a few questions a minute, the person's tap the first time); the tile never names a
file or an address, and a person's own documents are never on the list. Tonight's work leaves room for it: both names are kept,
unknown messages are ignored, the shell is the one place a message passes, and `M.run` takes `opts`. It must not open
before section 4's TRY is proven: a frame that can send itself elsewhere could carry a passage out. Where the
reference place is, is Adam's to say (QUESTIONS 0t (4)).
