# Specification for the job of 2026-12-14: one strong computer serves Lantern's AI to the others (1.24.58)

The lead's. The plan is `PLAN.md` beside this file and the findings `s1-remote.md` (section 4 (B) and section 5).
Where this file and those differ, this file holds: it is later, and it fixes what two orders must agree on.

## For every order

- Read `CLAUDE.md`: "Build and gates" (the rules of the classic script) and "What goes into the lessons and tables"
  (right before more). Classic script: ES5 only (no arrow functions, `let`/`const`, template literals, async/await,
  `String.prototype.repeat/startsWith/endsWith/includes`, `Array.prototype.find/includes`, `Object.assign`), no
  quote character inside a regex literal (`\x27`, `\x22`), non-ASCII written as `\uXXXX` escapes (and count them
  after writing: a session's tools turn a typed escape into the character), every hook feature-detected, the module
  droppable: with your module taken out the page loads and nothing else changes.
- Edit only what your order owns. If you need something of another module, report `BLOCKED: need <what> from <MODULE>`.
- Do not start agents of your own. Do not run the whole `npm test`. Do not push, commit or touch git.
- A suite of the repository is run in a scratch copy of the repository with your candidate copied over
  `src/lantern.inner.html` (then `python3 tools/build_site.py` there), never in the real one.
  `tests/share_page.py` takes `LANTERN_PAGE=<an html file>`; `tests/share_qr.js` takes `LANTERN_SRC=<an inner source>`.
- Nothing new listens on a network. No address is contacted but the page's own.
- What a person reads is plain and true. Say only what Lantern counted or was handed, never a guess.
- Report back, short: PASS or not; what you ran and its last line; anything you found wrong in this specification or in
  a test (say it, do not work round it); any older test that holds something your change moved, as a patch for the lead.

## Shared contracts (fixed for the wave)

- `Lantern.share = { address() }` (SHARE_ADDRESS, order a1). `address()` is a string: the address other devices
  open, as the start script handed it to the page in `share=`, or `""`. Read once, when the module runs (it sits
  before AI_SERVER_WAIT, which clears the page's query while the script loads).
- `Lantern.qr = { matrix(text) }` (QR_ENCODE, order q1): an array of rows of `true`/`false` (true is a dark
  square), without the quiet zone; `null` when the text does not fit or is empty.
- `Lantern.aiQueue = { state(), onChange(fn) }` (AI_QUEUE_VIEW, order r1); `state()` is
  `{known, processing, waiting, at, text}`.
- The AI tile's section has the id `share` (SHARE_CARD, order c1).
- The start script (order k1) adds `&share=http://<first address it prints>:<port>/` to the address it opens.

## a1. SHARE_ADDRESS (new; after STARTER_TEXT; no Depends)

`address()` gives the value of `share=` in the page's query when all of these hold, else `""`:
the page itself is `http:` on `127.0.0.1`, `localhost` or `[::1]` (only the sharing computer's own page takes it);
the value, after one `decodeURIComponent` (a value that cannot be decoded is `""`), is exactly
`http://<host>[:<port>][/]` with nothing after the slash; `<port>`, if there, is 1 to 65535; `<host>` is either an
IPv4 address of four numbers 0 to 255 in 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 or 169.254.0.0/16, or a name
of labels of letters, digits and hyphens (no label empty) whose last label is `local`. No user part, no other
scheme, no path, no query, no public address, not 127.x. What is given back always ends in one `/`.
Acceptance: `tests/share_page.py`, part A.

## q1. QR_ENCODE (new; after SHARE_ADDRESS; no Depends)

Lantern's own encoder, written from the standard (ISO/IEC 18004), no library's code taken. Byte mode only, the text
as UTF-8, error correction level M, versions 1 to 10, the smallest version that holds the text, the mask with the
lowest penalty by the standard's four rules (the lowest-numbered on a tie), format and (from version 7) version
information. Longer than version 10 holds at level M (213 bytes), or empty: `null`. Under 10,000 characters.
Acceptance: `tests/share_qr.js` (30 texts square for square against a reference encoder, and read back by a
decoder). A wrong code sends people nowhere: all 30, not most.

## r1. AI_QUEUE_VIEW (new; after AI_WEBGPU_ROUTE; Depends AI_ENGINE, AI_WEBGPU_ROUTE)

Wraps `Lantern.ai.callServer` as AI_WEBGPU_ROUTE does. It never changes the arguments, the request, the reply, the
error a failed call throws, or when either comes. It only watches, and only when all of these hold at the call's
start: `AI.resolve() === "server"`, `AI.server.sameOrigin`, `AI.endpoint() === AI.server.endpoint`, and the page is
shared: its `location.hostname` is not `127.0.0.1`, `localhost` or `[::1]`, or `Lantern.share` is there and
`Lantern.share.address()` is not `""`. Otherwise it passes the call straight through and asks nothing.

While a watched call runs: 1.5 s after it started, if it has not settled, `fetch(AI.base() + "metrics",
{cache: "no-store"})`, and again every 2 s until the call settles; never otherwise, and none in flight is acted on
after the call settled. From the text take the two lines `llamacpp:requests_processing <n>` and
`llamacpp:requests_deferred <n>` (lines beginning `#` are comments). Both found: `known` true, `processing` and
`waiting` the two numbers, `at` the time. A 404, or either line missing: `known` false, and `/metrics` is not
asked again on this page. A failed fetch of `/metrics`: nothing changes, it is tried at the next turn.

The line is one element `#lantern-ai-queue` (`role="status"`, `aria-live="polite"`), made when first needed, fixed
at the bottom of the window over the open app, small, with no control in it; it is taken away or hidden whenever
`text` is `""`. `text`, with P = processing and D = waiting, while the call runs:

- D >= 1: `The shared computer is answering <P question|P questions> now, and <1 more is waiting its turn|D more are waiting their turn>. Yours may be one of those waiting.`
  (`1 question` for P = 1; `0 questions` for P = 0.)
- D = 0 and P >= 2: `The shared computer is answering P questions at once, yours among them, so each comes more slowly.`
- else `""`.

When a watched call settles: `text` is `""`, unless it failed with a network failure (the fetch itself threw, a
`TypeError`; not an answer with an error status, not an abort Lantern made). Then, if `document.hidden` was true at
any time during the call (listen for `visibilitychange`): `Your question was not answered: the screen went off or the page was put away while it waited. Send it again.`
Otherwise: `The shared computer does not answer. It may be asleep, switched off, or on another network. Ask whoever runs it, then send your question again.`
That sentence stays for 15 s or until the next watched call starts. The error is thrown on unchanged.
`onChange(fn)` is told after every change of `state()`; a listener that throws harms nothing.
Two watched calls at once (the bench does not; a person with two apps can): one poll loop, the line until the last
of them settles.
Acceptance: `tests/share_page.py`, part Q. The probe's key `share`.

## c1. SHARE_CARD (new; after ENGINE_SWITCH; Depends AI_APP, SHARE_ADDRESS, QR_ENCODE)

One section pushed to `Lantern.aiPanels`: `{id: "share", title: "Share this computer’s AI", order: <after the
last of the sections there now>, render(el)}`. Read how AI_PANEL_SERVER and ENGINE_SWITCH build theirs (`L.el`).
Three cases, in this order:

1. `Lantern.share.address()` is not `""` (this computer is sharing). The address in large type, selectable; under
   it a `canvas[data-share-qr]` drawn from `Lantern.qr.matrix(address)`: black squares on white whatever the
   theme, a quiet zone of four squares all round, each square a whole number of pixels, at least 150 pixels a side
   (with `Lantern.qr` absent or `null`: the address alone, and no canvas). Then, as text:
   `Other phones, tablets and computers on this Wi-Fi can open this address in a browser and use this computer’s AI.`
   `Anyone on this Wi-Fi can use this computer’s AI while Lantern’s start window is open. Questions and answers cross the network unencrypted: do not type names or medical details.`
   `Keep this computer awake and plugged in while others use it.`
2. The page is `http:` and its hostname is not this computer's (not `127.0.0.1`, `localhost`, `[::1]`):
   `This Lantern comes from another computer, <location.host>. Its AI answers your questions. Questions and answers cross the network unencrypted: do not type names or medical details.`
   and `What you save here is kept in this browser, under that address.` No canvas.
3. Otherwise, how to start it, and nothing else (no address, no canvas, nothing containing `http://`):
   `One strong computer can answer for the phones, tablets and computers on the same Wi-Fi. On that computer, start Lantern with the word share:`
   then `Mac or Linux, in the kit folder: ./start-lantern.sh share` and `Windows, in the kit folder: start-lantern.bat share`,
   then `Sharing is off unless it is started this way.`
Acceptance: `tests/share_page.py`, part C. The probe's keys `share` and `panel` (the other sections as they were).

## k1. The start scripts' share mode (`kit/start-lantern.sh`, `kit/start-lantern.bat`; not a module, not in the foreman)

As s1-remote.md, order R2, with these fixed: only when the person gave the word `share`; without it the server's
arguments, what is printed and the address opened are byte for byte what 1.24.57 gives. Every llama-server flag
used is first read in llama.cpp's `tools/server/README.md` at the kit's pinned tag (say the tag and quote the
line); a flag that cannot be read there does not go in. Never `--tools`, `--agent`, `--props`, `--ui-mcp-proxy`,
`--api-key` (a join code waits for Adam). The address in `&share=` is the first IPv4 address the script already
prints for phones, as `http://<address>:<port>/`; with no such address, no `share=`.
Acceptance: a new `tests/share_kit.py` on the pattern of `tests/one_starter_kit.py`, ending
`ALL SHARE KIT CHECKS PASS`; and every kit suite in `tests/run_all.js` still passing.

## Round 2 (after the first three reviews, 2026-12-15): what changes. Where this differs from the parts above, this holds.

Review 1 of the page side (518 QR texts, 393 addresses, 52 renders of the card), of the waiting line (160 checks,
8 failed) and of the scripts (2,099 checks, 6 failed). QR_ENCODE: nothing found; it is not reopened.

### a2. SHARE_ADDRESS
- A host is an IPv4 address only when every one of its labels is all digits; any other host is a name. So
  `a.b.c.local`, `10.0.0.local` and `192.168.1.local` are names, and allowed (review 1: a name of four labels was
  taken for an address and refused).
- Also fixed, as the module already does or the review asked: a number of an address or a port with a leading
  zero is refused; port 0 is refused; `local` alone is refused; a label is 1 to 63 characters and the whole name
  at most 253; only the first `share=` is read.

### r2. AI_QUEUE_VIEW
- The line sits at the TOP of the window, centred, small, and lets taps and clicks through (`pointer-events:
  none`): at the bottom it covered Chat's typing box on a phone.
- The sentence for D = 0 and P >= 2 is now: `The shared computer is answering P questions at once, so each comes more slowly.`
  ("yours among them" is untrue when the host has lost the question).
- A count is taken only when it is written as a whole number of digits (`2`, not `2.5`, `2.0`, `2e0`, `-1`,
  `NaN`); a line with labels (`name{...} 2`) is read as that name. Either count not so written: that answer says
  nothing (`known` false, no text), and /metrics is asked again at the next turn.
- /metrics is fetched with `{cache: "no-store", credentials: "omit", redirect: "error"}`: an answer that sends
  the page elsewhere is a failed fetch, and no other computer is asked. A 404 or a 501: never asked again.
- The element's text is written only when it differs from what is there (a screen reader is not told the same
  line every 2 s); `onChange` likewise only on a change.
- "Does not answer" and "the screen went off" are said only when the call failed with the browser's own network
  failure: a `TypeError` whose message is the fetch's (`Failed to fetch`, `NetworkError when attempting to fetch
  resource.`, `Load failed`, or one that holds `network` in any case). Any other error says nothing.
- A watched call that succeeds takes away either of those two sentences at once (the host has just answered).

### c2. SHARE_CARD
- Case 1 shows the address only after it is confirmed, because any web page can open
  `http://127.0.0.1:8080/?share=<some private address>` on this computer. When `Lantern.share.address()` is not
  `""`, render first the one line `Checking the address...`, then ask, each with a 2.5 s limit
  (`AbortController` where there is one), `{cache: "no-store", credentials: "omit", redirect: "error"}`:
  (1) this page's own `Lantern.ai.base() + "metrics"` (feature-detect `Lantern.ai`; else the page's folder): it
  must answer 200 (only a server started with share has it); (2) `<address>v1/models` and this page's own
  `Lantern.ai.base() + "v1/models"`: both must answer 200 with JSON whose `data[0].id` is the same non-empty
  string. All three hold: the address, the canvas and the three sentences as before. Otherwise, in place of them
  all, exactly: `Lantern could not confirm that address from this page, so it is not shown. Use the address in Lantern’s start window.`
  (no address, no canvas, nothing containing `http://`). If `el` has left the page before the answers come,
  write nothing.
- Case 2 is now: `This Lantern was opened at <location.host>, not at this computer’s own address. If that is another computer, the questions you ask its AI and the answers cross the network unencrypted: do not type names or medical details.`
  and `What you save here is kept in this browser, under that address.`
  (It must not say "comes from another computer" or "Its AI answers": the sharing computer can open its own
  network address, and a device can use its own engine.)

### k2. The start scripts
- `share=` carries the first address the script prints that the page will take: an IPv4 address of four numbers
  0 to 255 in 10/8, 172.16/12, 192.168/16 or 169.254/16. None such: no `share=`, and the line that says the page
  shows a code is not printed. (Review 1: a VPN's or a public address first gave the page one it refuses, while
  the terminal said a code was shown.) In the .sh do this fully. In the .bat do it only if it can be written
  simply and surely in batch as text that is read, not run, here; if not, leave the .bat's choice as it is and
  say so in the report.
- The .bat's line about sleep must be true: it is not that Windows cannot be kept awake, only that this window
  does not do it. Say: `This window does not keep Windows awake: keep this computer plugged in, and set its sleep to Never in its power settings while others use it.`
  (Keeping it awake through PowerShell waits for a try on a real Windows computer.) Mind the byte offsets.

## Round 3 (after the second reviews, 2026-12-15). Where this differs from the parts above, this holds.

Review 2 of the page side (80 checks, 4 failed; the address rule: 370 values, none wrong) and of the scripts
(5,769 checks, 18 failed). SHARE_ADDRESS and QR_ENCODE: nothing found; not reopened.

### r3. AI_QUEUE_VIEW
- A watched call that ends in ANY way other than the browser's own network failure (a reply, or an error the
  host itself answered with: a 500, a 503 while loading, a refusal) takes away a "does not answer" or "screen
  went off" sentence at once: the host has just answered. (Review 2: A dropped, then B answered with a 500, and
  the line still said the computer does not answer.)
- The line at the top is as wide as the window allows: `left: 4vw; right: 4vw` (no `left: 50%` with a
  transform, which held it to half the width: five lines on a phone), its text centred, 12 px, so that on a
  360 px phone the longest sentence takes at most three lines. `pointer-events: none` stays.

### c3. SHARE_CARD
- The sentence when not confirmed is now: `Lantern could not confirm the sharing address from this page, so it is not shown. Use the address in Lantern’s start window.`
- Case 1 gains one sentence right under the code, before the others: `Check that it is the address Lantern’s start window printed.`
  (The confirmation cannot tell this computer from another on the Wi-Fi that copies its model's name: review 2.)
- An answer paints only if it belongs to the newest `render()` of that element (render called again on the same
  element while a check waits: the older answer writes nothing).

### k3. The start scripts
- The .sh puts `share=` in only when the port it serves on is written as a number 1 to 65535 with no leading
  zero (the page refuses others: PORT=0 and PORT=08080 gave a `share=` the page refused, with the "shows a code"
  line); otherwise as for no address: no `share=`, no claim.
- The .sh's loop over the addresses must not expand `*`, `?` or `[` in them into file names (in the share path
  only; nothing changes without share).
- The .bat still hands over the first IPv4 address `ipconfig` lists, which the page may refuse (a VPN's, a
  public one). So its sentence must not claim a code is shown. It becomes exactly:
  `Lantern's AI tile on this computer may show that address as a code that phones can scan.`
  Mind the byte offsets, CRLF and ASCII.
