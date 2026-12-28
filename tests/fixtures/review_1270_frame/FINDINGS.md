# Review of the frame, the Tile Maker's screen and Forge's words (candidate of 2026-12-28)

After this review, order t2b mended A to D (the worker's run: 215 of 215 on file:// and on http). What stands below is of the reviewed page. The replay is
`tests/browser/review_frame_1270.py`, a browser test, not in `npm test`.


**Tile Maker: NOT YET.** B is a whole request leaving the closed frame; A breaks the commonest right tile. Each has a one-line cut, tried.
**Forge's words: MAY SHIP** (nothing is DONE differently from lantern-1.24.69), better with F: two status lines are still false.

Page: r1/Lantern_candidate.html, sha256 780abe3c... Chromium 159, file:// and http://127.0.0.1. Not tried: Firefox, Safari, a phone, a real model
(the Chat card was made with a scripted one), a screen reader, 200 % text.
The authors' made_tile_frame.py on the candidate: 230 of 230. All cuts together are in cuts.diff.
On the page with the cuts: my replay on http has no known-wrong row left, and made_tile_frame.py on http passes 115 of 115. The cuts were not run whole on file://
(only B's rows were), and no node test was run on them.

## B (serious). A made tile can send a whole request to any address; Lantern says "It ran."
tiles/out/w_link_prerender_typed.html (and _import, _qualified, _tostring). `document.implementation.createDocument(xhtml, "link", null).documentElement`
gives a real `<link>`: the reporter guards createElement and createElementNS, not createDocument. With rel=prerender Chromium GETs the whole address:
the test's server got `/out?typed=secret`, what stood in the tile's input. With rel=preconnect it opens a connection, with dns-prefetch it looks the name up.
file:// and http, no tap in the tile needed. This makes the help's "it cannot fetch or open anything on the network" false, and it is more than W1 tells
("hidden in the name of a website").
The authors' test cannot see it: `p.chromium.launch()` gives the headless shell, which never prerenders. Use `channel="chromium"` (control: 1 request).
createDocument also gives a real iframe; nothing got out through it (srcdoc, javascript:, data:, blob: all held).
Cut (tried: held, and told as "refused: link"): guard createDocument with name(), beside createElementNS.

## A (serious, right tiles). Every tile that uses eval or new Function fails when used
tiles/right/35, 36 (calculators), 37 (function plotter). The policy has no 'unsafe-eval'. Lantern's try, and the try after an AI's reply, say "It ran." since
eval is only called on the tap; the fault shows only once the person presses "=". The model is told that it ran, so it never mends it, and M.PROMPT does not say
that there is no eval. A calculator is among the likeliest things to ask for.
Cut (tried: all three work): add 'unsafe-eval' to M.CSP. The tile's own script already runs freely; no way out opened in any row of either test.
Otherwise: say "no eval" in M.PROMPT and give the refusal a "do".

## C (medium). A stream of messages straight to `top` makes Lantern stop answering
1,000 messages each 10 ms (`setInterval` + `top.postMessage`): Lantern took 5 to 11 s to answer, Stop could not be pressed within 15 s, and the tile was not
taken away: its beat still comes. 5,000 each 10 ms ended the browser here (a small machine, out of memory). 200 each 10 ms does nothing.
"An endless loop is ended and said" does not cover this. (Loops, a promise chain and a regex: all ended in 5 to 8 s and said, Lantern answering.)
Cut (tried: taken away at once, and said): in hear(), count messages whose source is `f.contentWindow[0]`; past 500, silent(...).

## D (medium to small, right tiles). Common page parts that do nothing or are called faulty
- 32: a tap on `<a href="javascript:void(0)">`: "It did not run as it should" though nothing is wrong. 38: `javascript:show(2)` never runs.
- 43: `<form method="dialog">`: Close does not close the dialog; told "a form sent".
- 33: "Save CSV" (`a.download` + `a.click()`): no file is saved and NOTHING is said. The tile writes "saved" and Lantern "It ran.": the one false report.
Cuts (all tried, each works; in cuts.diff). The javascript: one needs A's cut.

## E (small). Two tabs: a running tile is said to have frozen
While tab one runs a tile, the Tile Maker opened in tab two says "... was running when Lantern last closed or froze ... it may hold an endless loop."
False: it is running. No sure small cut (the marker would need to be renewed by the beat, and only an old one told). Not tried.

## F (small, there before). Forge: Check and Save as staged still say "PASSED -- overlay active; it will re-apply on every boot."
Confirmed by clicks: after both, the badge under it says "staged" and nothing runs after a reload. Worse: Save as staged over an ACTIVE module switches it off
at the next start while saying that it re-applies on every boot. The same in 1.24.69.
Cut (not tried): say that line only when r.selftests is there; else "PASSED -- the text is sound. This did not activate it."
Also small: Chat's card says "Deactivate in Forge switches it off", without the reload that Forge's own warning asks for.

## G (small). Things to know
- "Back one version" pressed twice after Keep: the first press changes the KEPT tile (told only as "in the box"), the second only the box. Box and kept tile then
  differ and "Save as a file" says "Press Keep first." Nothing is lost.
- A tile can write the clipboard after a tap in it (its own Copy button works; reading was refused). The help does not say so.
- A sum that takes over 5 s is taken away as if it were a loop. The words allow for it.
- A tile that uses localStorage: the raw browser error is a puzzle; the last sentence ("There is no storage here: keep it in a variable.") helps one who writes code.
- confirm, alert and prompt are refused and truly told, but only when tapped: "Reset" does nothing, "Work out" shows nothing. "Write it into the page." is for the writer, not the user.

# What was tried
- **46 right tiles** through Try it, with taps and typing in each, on file:// and http, the same on both: 35 worked and were truly told. 11 not: 1 storage and
  3 confirm/alert/prompt (truly told: not a fault of Lantern), 3 eval (A), 4 (D). Timers, canvas, requestAnimationFrame, forms, SVG, a 1,000-row table, 91 lines, Arabic, modules,
  sound, keys, drag, self-tests: all right. None was refused by the reading before it ran.
- **168 ways out**, each on file:// and http with the same tile in a plain frame: 164 held, 4 got out, all by B's one way. In about 50 of them the plain frame sent
  nothing either, so held proves little there: mathml href, @import after @layer, both policy reports, fencedframe/portal, speculation rules, sourcemap, XSLT,
  XML DTD, unload beacon, WebTransport, and the rows that send nothing by their nature (storage, history, messages, permissions).
  Dialogs, new windows, top navigation, permission prompts, full screen, downloads, storage, cookies, BroadcastChannel, drag onto Lantern: nothing.
  Lantern's order, overlays, storage names and title were unchanged by every tile.
  In about seven rows with a refused nested frame the driver lost hold of the page; two of them were run again with the page itself calling the server: Lantern was alive.
- **Lies**: a tile that names its own test "every sum checked by Lantern" gets "Its own tests: 1 of 1 passed.", after "Lantern has not checked": true. A stopped error event was still told.
  Markup in errors and titles stays letters.
- **Without a tap** nothing ran: typing, Keep, Open, opening a file, a reload with tiles kept, a reload while one ran, the list, a second tab, a backup restored in a new browser. (The one try after an AI's reply is as promised.)
- **Warnings before a first run**: Tile Maker 1280x800: warning at 109 to 155 px, Try it at 612; 360x740: 129 to 222, Try it at 678: both on one screen. The frame itself opens
  below the fold at 360. Chat's card: above Try it. Help: present. Forge: straight above the buttons at both widths. False sentence left: the help's "cannot fetch or open anything" until B is cut.
- **Forge** by the same clicks on both pages: done, stored and re-run alike at every step; only the status words of Deactivate and Remove overlay differ, and those are now true. A failing or
  mis-written module, Roll back and ?safe=1 are as before.

Files: review_frame_1270.py (the replay; known-wrong rows A 3, B 4, C 1, D 4 on each address), tiles/, gen_right.py, gen_out.py, cuts.diff, out_run.py (with controls), screen.py, loops.py, flood.py, forge.py, chat.py, tcp.py,
and their outputs.
