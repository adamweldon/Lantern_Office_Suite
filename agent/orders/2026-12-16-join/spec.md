# Specification: the join code (job of 2026-12-16)

The sub-lead's; the lead's decision of 2026-12-16 applied (orders j1, j2, j3 in the foreman, k1 outside it; the front door
is the next job). Plan: `agent/orders/2026-12-16-join.json` (the lead's copy of the sub-lead's plan.json). Base: `lantern-1.24.59` (branch `wip-2026-12-16-rows-join`).
Adam, 2026-12-15: "Open sharing or a join code?" : "a join code". "A front-door program with a real queue: yes or no?" : "yes".
His rule for the front door: built, reviewed twice, then tried on his Mac before it is what `share` starts.

## 0. The fact read first (llama-server b11435, the kit's pin: `kit/setup-kit.sh` l.59 `BUILD="${LLAMA_BUILD:-b11435}"`)

Read, 2026-12-16, on raw.githubusercontent.com at tag `b11435`:
- `tools/server/server-http.cpp` l.240-258: `frontend_paths` = `"/"` plus `"/" + name` of every asset embedded in the
  binary (`llama_ui_get_assets()`); `get_public_endpoints` = `/health`, `/v1/health` plus `frontend_paths`.
- l.260-305 `middleware_validate_api_key`: no keys set -> every path passes; a public path passes; else the key is
  taken from `Authorization` (a `Bearer ` prefix removed), or, when that header is empty, from `X-Api-Key`; compared
  exactly with each key (`std::find`); otherwise 401 with
  `{"error":{"message":"Invalid API Key","type":"authentication_error","code":401}}` and a warning line in the log.
- l.331-362, the pre-routing handler: CORS headers first; `OPTIONS` answered without a key check; then
  `middleware_server_state` (while the model loads: frontend paths pass, everything else 503 "Loading model", BEFORE
  the key check); then the key check.
- l.377-381: `--path` is served by `set_mount_point` (cpp-httplib's file handler). `vendor/cpp-httplib/httplib.cpp`
  l.9360-9370 (`Server::routing`): the pre-routing handler runs BEFORE the file handler. So files from `--path` are
  key-checked like any API path, except the names that are public.
- `common/arg.cpp` l.3512-3528: `--api-key-file FNAME`: one key a line (`std::getline`), a line starting `#` and an
  empty line skipped; no trimming (a trailing space or `\r` would be part of the key on Linux and macOS).
- `tools/server/README.md` l.196-199: `--cors-origins` default `*`, `--cors-headers` default `*`,
  `--cors-credentials` default enabled (the Origin is then echoed).

Tried live, 2026-12-16, on the kit's own engine fetched into a scratch copy (`sh kit/setup-kit.sh engine`:
`llama-b11435-bin-ubuntu-x64.tar.gz`, `--version`: build 11435, commit 43fe9c642), started in router mode with no
model (`--models-dir <empty> --path <copy of site/> --api-key TESTKEY123`), status without the key / with it:

| path | no key | key |
|---|---|---|
| `/`, `/?share=x` | 200 | 200 |
| `/index.html`, `/manifest.webmanifest` (names the binary's own UI also has) | 200 | 200 |
| `/lantern-sw.js`, `/get.html`, `/places.txt` | 401 | 200 |
| `/health`, `/v1/health` | 200 | 200 |
| `/props`, `/v1/models`, `/models`, `POST /v1/chat/completions` | 401 | 200 |
| `/metrics`, `/slots` | 401 | 400 (router mode; not meaningful) |
| `OPTIONS` any | 200 | 200 |

In headless Chromium (Playwright) from a page at `http://127.0.0.1:18080/` to the same server at its LAN address
(another origin), `credentials: "omit"`: no key 401; `/health` 200; `Authorization: Bearer` 200; `X-Api-Key` 200;
either with `credentials: "include"`: "Failed to fetch". The preflight answer: `Access-Control-Allow-Headers: *`.
(The Fetch standard says `*` does not cover `Authorization`; Chromium let it through here. `X-Api-Key` is covered by
`*` by the standard. Cross-origin, use `X-Api-Key`.)
Wrong keys answered: about 4,600 a second over loopback with 8 connections on 2 cores, no limit, one log line each.
Not tried: a real model loaded (the key check is the same code; only the loading 503 differs, read above);
Windows' or macOS' build; a phone.

So: the page itself loads without the key (`/`); everything else it fetches from its own folder needs the key.

## 1. Shared details (fixed for the wave)

- **The code.** 8 characters from the 30 of `ABCDEFGHJKMNPQRSTVWXYZ23456789` (no 0 O 1 I L U). 30^8 = 6.56e11,
  39.3 bits. At 4,600 guesses a second, about 2.3 years on average to find (one start lasts hours). A fresh one at
  every start with `share`, drawn from the system's random source (`/dev/urandom`; .NET `RandomNumberGenerator`;
  Go `crypto/rand`), a byte kept only when under 240, then that byte mod 30 (no bias). Shown to people as
  `ABCD-EFGH` (a dash after the fourth); sent and stored without the dash. The server's key is the 8 characters.
- **The link.** `http://<host>:<port>/#join=<8 characters>`; on the sharing computer the start script's own address
  gets `#join=<code>` LAST, after the query (`...&share=http://<ip>:<port>/#join=<code>`). A fragment, not a query:
  a browser never sends the fragment to the server (not in the request line, not in a Referer, not in a log), and
  AI_SERVER_WAIT already rewrites the query. Lantern's own apps also live in the fragment (`#writer`): JOIN_CODE
  reads and removes `#join=` before the shell's router runs (the router starts one tick after the script).
- **On the wire.** Same origin: `Authorization: Bearer <code>`. To another origin (SHARE_CARD's check only, and only
  on an open server, see 4): never the code.
- **Kept.** `localStorage["lantern-join"]` = `{"code":"ABCD2345","at":<ms>}`: a raw key, outside `Lantern.store`
  (whose keys all begin `lantern.`), so a Backup file never carries it. Per origin by the browser's own rule. Storage
  blocked: kept in the module for this page's life.
- **The API.** `Lantern.join` (JOIN_CODE):
  - `state()` -> `{state, fromLink, at}`; `state` one of `"none"` (no code kept, none asked for), `"held"` (a code
    kept), `"needed"` (the page's own server answered 401 and no code is kept), `"refused"` (it answered 401 to the
    code kept). `fromLink` true only when THIS page load took a valid code from its own address.
  - `code()` -> the 8 characters or `""`. `format(c)` -> `"ABCD-2345"` or `""`.
  - `normalize(text)` -> upper-cases; removes spaces and one dash (or any dashes); the result is 8 characters of the
    alphabet, else `""`.
  - `use(text)` -> Promise of `"ok" | "bad" | "refused" | "down"`: `bad` when `normalize` gives `""` (nothing asked);
    else `GET <AI base>v1/models` by the unwrapped fetch with `Authorization: Bearer <code>`,
    `{cache:"no-store", credentials:"omit", redirect:"error"}`, a 6 s limit: 200 -> keep it, state `held`, call
    `Lantern.ai.detect()` when it is a function, `ok`; 401 -> `refused` (the code kept before is NOT replaced);
    anything else or a throw or the limit -> `down`.
  - `forget()`: remove the kept code; state `none`.
  - `bareFetch(input, init)`: the browser's fetch as it was before JOIN_CODE ran.
  - `onChange(fn)`: told after every change of `state()`; a listener that throws harms nothing.
- **The fetch hook.** JOIN_CODE replaces `window.fetch` once, at script time, with a function that calls the saved
  fetch with the SAME arguments, untouched, unless all of these hold: the page is `http:` or `https:`; a code is
  kept; the request's URL (string, URL or Request, resolved against `location.href`) has the page's own origin
  (`location.protocol + "//" + location.host`); the request carries no `Authorization` and no `X-Api-Key` already.
  Then it adds `Authorization: Bearer <code>` (a plain object or array of headers copied, a `Headers` copied, a
  `Request` re-made with `new Request(input, {headers: h})`), and nothing else changes.
  Every same-origin answer with status 401 to a path under the page's folder that begins `v1/`, `props`,
  `metrics`, `slots`, `completion`, `chat/` or `lantern-hub/` sets the state (`refused` with a code kept, else
  `needed`); a 401 elsewhere (`places.txt`) changes nothing. The answer is handed back as it came (not read).
- **`Lantern.joinPrompt`** (JOIN_PROMPT): `{open(), shown()}`.
- **Element ids.** The bar: `#lantern-join` (`role="dialog"`, `aria-label="Join code"`), its input
  `#lantern-join-code` (`inputmode="text"`, `autocapitalize="characters"`, `autocomplete="off"`, `spellcheck=false`,
  `maxlength="12"`), its buttons `data-join="go"` and `data-join="later"`, its message `#lantern-join-say`
  (`role="status"`, `aria-live="polite"`).
- **Events.** None on `window`; only `Lantern.join.onChange`.
- **The probe.** Key `join` (new) for JOIN_CODE and JOIN_PROMPT; key `share` moves for SHARE_CARD.

## 2. j1 JOIN_CODE (new; after QR_ENCODE; no Depends; under 10,000 characters)

At script time: (1) take the code from the address: when `location.hash` begins `#join=`, the rest must be 8
characters of the alphabet (upper case; anything else is not taken); either way the `#join=...` is removed from the
address with `history.replaceState(null, "", location.pathname + location.search)` (in a `try`: a `file:` page);
the query stays (SHARE_ADDRESS has read it already; AI_SERVER_WAIT reads and clears `kit=1`). A taken code is kept
(replacing any kept before), `fromLink` true, state `held`. (2) Read a kept code. (3) Install the fetch hook.
Nothing is written to the console holding the code. No other module is touched. A `file:` page: nothing installed,
state `none`, the hash untouched unless it begins `#join=`.

## 3. j2 JOIN_PROMPT (new; after SHARE_CARD; Depends JOIN_CODE; under 10,000 characters)

Shows the bar `#lantern-join` when `Lantern.join.state().state` becomes `needed` or `refused` (once each time it
becomes so; not again after "Not now" until `open()` or a new change into either), and on `open()`. Fixed at the top,
`left: 4vw; right: 4vw`, over the app, under nothing; z-index one above `#lantern-ai-queue`'s; its controls take taps
(the queue line does not). Gone when the state becomes `held` after an `ok`, or on "Not now".
"On this computer" below means `location.hostname` is `127.0.0.1`, `localhost` or `[::1]`.

Words, exactly (`’` written `\u2019`):
- `needed`, a device: `This shared computer asks for its join code. Scan the code on its screen again, or type the code shown under it.`
- `needed`, on this computer: `Lantern’s AI here asks for the join code. Type the code that Lantern’s start window shows.`
- `refused`, a device: `The join code this device kept is no longer right: the shared computer was started again and has a new one. Scan its code again, or type the new code.`
- `refused`, on this computer: `The join code this page kept is no longer right. Type the code that Lantern’s start window shows now.`
- under each: `Without it, everything in Lantern works here except the shared computer’s AI.`
- the input's placeholder `ABCD-EFGH`; the buttons `Join` and `Not now`.
- after `Join`: `Checking...` while `use()` runs; then
  - `bad`: `A join code has 8 letters and numbers, like ABCD-EFGH. Check it and try again.`
  - `refused`: `The shared computer did not take that code. Check it on its screen and try again.`
  - `down`: `The shared computer does not answer. It may be asleep or switched off. Try again in a moment.`
  - `ok`: `Joined. This device can use the shared computer’s AI now.` then the bar goes after 4 s.
- Enter in the input is `Join`. Two `Join`s at once: the second waits for the first.

## 4. j3 SHARE_CARD (existing, 5,643 characters; Depends gains JOIN_CODE; stays under 10,000)

Case 1 (the share address is not `""`) first asks, by `Lantern.join.bareFetch` when there (else `fetch`),
`<page base>v1/models` with NO key, `{cache:"no-store", credentials:"omit", redirect:"error"}`, 2.5 s:
- **401: a keyed server.** Then it shows the address only when `Lantern.join.state().fromLink` is true and a second
  ask, `<page base>v1/models` WITH the code (the hook adds it), answers 200 with a non-empty `data[0].id`. It asks
  nothing of the address itself (sending the code to an address not yet confirmed would hand it to whoever answers
  there). Confirmed: the address in large type (as now), the canvas drawn from
  `Lantern.qr.matrix(address + "#join=" + code)`, under it in large type `Join code: ABCD-EFGH`, then the sentences
  of 1.24.58, with the second and third becoming:
  `Check that it is the address Lantern’s start window printed, with the same join code.`
  `Other phones, tablets and computers on this Wi-Fi can scan this code, or open the address and type the join code, and use this computer’s AI.`
  `Only devices with the join code can use this computer’s AI while Lantern’s start window is open. The code and the questions and answers cross the network unencrypted: it keeps out passers-by, not someone set on listening. Do not type names or medical details.`
  `Keep this computer awake and plugged in while others use it.`
  Not confirmed (no code from this load's address, or the second ask fails): exactly the sentence of 1.24.58,
  `Lantern could not confirm the sharing address from this page, so it is not shown. Use the address in Lantern’s start window.`
  The canvas's `aria-label` stays `QR code for <address>` (without the code).
- **200 or anything else: an open server (a kit of 1.24.58, or a stand-in).** Exactly as 1.24.58 (metrics, the
  address's and the page's `v1/models`, same id), no change of words.
Case 2 (a device) gains, when `Lantern.join.state().state` is `held`: `This device joined with a code.` and a button
`Type a new join code` that calls `Lantern.joinPrompt.open()` when it is a function (looked for at the click).
Case 3: unchanged, plus one sentence after `Sharing is off unless it is started this way.`:
`Each start with share makes a new join code; phones get it from the code on this computer’s screen.`

## 5. k1 The start scripts (`kit/start-lantern.sh`, `kit/start-lantern.bat`, `kit/README.txt`)

Only with the word `share`; without it every argv, printed line and opened address as 1.24.59 (part A of
`tests/share_kit.py`).
- **.sh**: inside the share block, before anything listens, make the code (1) from `od -An -tu1 -N64 /dev/urandom` (bytes
  of 240 and up skipped; read again if fewer than 8 are left); write it with `umask 077` into
  `KEYF=$(mktemp "${TMPDIR:-/tmp}/lantern-join.XXXXXX")` as `printf '%s\n' "$CODE"`; add `--api-key-file "$KEYF"`
  to both share server lines (never `--api-key`: an argv is readable by every user of the computer through `ps`);
  the exit trap also removes `$KEYF`. After the last "Phones on this network" line (the Mac's `.local` line
  included) print, once,
  `Join code for phones and tablets: ABCD-EFGH (a new one each time Lantern starts with share)`.
  That line is the only place the code is printed (never without its dash, never in the server's argv).
  The opened address: `URL="$URL$SHAREQ#join=$CODE"` (with or without `share=`: the page here needs the code too).
  `ui "URL $URL"` then carries the code to the Linux kit window (its Open Lantern button uses it; it prints only the
  part before `?`). No `/dev/urandom` or no `od`: `Lantern could not make a join code on this computer, so it does not share. Start Lantern again without the word share.` and exit 1 before the server starts.
- **.bat**: all of it inside `:share_prep` (after the server line, so bytes 10496 and 14126 are untouched): one
  `powershell -NoProfile -Command` that draws the code by `[Security.Cryptography.RandomNumberGenerator]`, writes
  `%TEMP%\lantern-join.txt` with `[IO.File]::WriteAllText(path, code + [char]10)` (LF only, no trailing space; one
  fixed name, written afresh at each share start), and prints the code, read back by `for /f` (`%` doubled; no `!`
  in the command); `CTXARGS` gains ` --api-key-file "%TEMP%\lantern-join.txt"`; `SHAREQ` ends with `#join=!JOIN!`, set
  only in quoted sets, the code drawn first: `if defined SHAREIP set "SHAREQ=&share=http://!SHAREIP!:%PORT%/#join=!JOIN!"`
  and `if not defined SHAREIP set "SHAREQ=#join=!JOIN!"` in place of today's one `SHAREQ` line (`!SHAREQ!` is used
  nowhere but inside the `-Command "..."` of the line that opens the browser: tests/review_share_kit_1258.py, B); the same line,
  `echo Join code for phones and tablets: !JOIN:~0,4!-!JOIN:~4,4! ^(a new one each time Lantern starts with share^)`; no code made: the .bat cannot stop
  its caller (`call :share_prep` sits between bytes 10496 and 14126), so it does not share: `echo Lantern could not make a join code on this computer, so it does not share: it starts for this computer only.`,
  `set "HOST=127.0.0.1"`, `set "CTXARGS=-c 8192"`, `exit /b 0` (the server listens on this computer only, with no key). CRLF and ASCII kept. Cannot be run here: read as text; PowerShell where there is
  one. Whether `Start-Process` keeps a `#fragment` when it hands an http address to the default browser is from
  memory, not tried: Adam's Windows laptop.
- **README.txt**, its share section: the join code in two plain sentences.

## 6. The front door

Not in this job: the lead moved it to the next (`f1-next-job.md` beside the sub-lead's plan; to be copied with the next
job's orders). Nothing in this job may depend on it.

## 7. What a person and a small model can do after this job

A teacher starting `share` gives the AI only to devices that scanned the code on the screen (or typed it); a phone
that kept an old code is told the code changed, in words, and can type the new one; nothing changes for one computer
alone, a `file:` page, the built-in engine, the bench, or a kit started without `share`.

## 8. What a keyed server costs, and what the page does about each tonight

Read in llama-server b11435 and tried on its binary (section 0): with a key, only `/`, `/index.html`,
`/manifest.webmanifest`, `/health`, `/v1/health` (and the binary's own UI file names) answer without it.

| What | On a keyed server | Tonight | Owed |
|---|---|---|---|
| `lantern-sw.js` (the offline copy) | 401: a script a browser fetches to register a worker carries no header. On the sharing computer (127.0.0.1, a secure context) the registration fails; OFFLINE's `.catch` sets `swState` "unavailable" (src l.31115), nothing else. A worker installed earlier at the same address keeps serving from its cache; its update check fails quietly. On phones (plain http on the Wi-Fi) there is no worker anyway. | Nothing: the page works without it. | The front door serves files without the key. |
| `icons/icon-192.png`, `icons/apple-touch-icon.png` (`<link rel=icon>`, from `tools/build_site.py`) | 401: no icon in the tab or on a phone's home screen. | Nothing (cosmetic). | The front door. |
| `ai/wllama/index.js` and the engine's `.wasm` | `import()` and the engine's own loads carry no header: 401. The built-in small engine cannot start on a page a keyed server serves. AI_DEVICE's warm-up fetches go through `window.fetch` and do carry it. | Nothing: on such a page the shared computer's AI answers, and Lantern.engineOne keeps the built-in engine aside beside a server. | The front door. |
| `places.txt` | 401 until a code is kept; then fetched with it (PLACES uses `window.fetch`). Before: Places uses its built-in towns and its note says which list it has. | The hook (j1). A 401 on it changes no state (spec 1). | None. |
| `get.html` | 401 (a page of its own). | Nothing. | The front door. |
| A wrong key | Each answers 401 and writes one warning line in the server's window; about 4,600 a second over loopback, no limit. | The code's 39 bits. | The front door: a limit per device. |

## 9. The checks (written before any module code; run on 1.24.59 they fail)

- `tests/join_page.py` (parts J, P, S; Playwright and a stand-in that answers as b11435 does with a key; ends
  `ALL JOIN PAGE CHECKS PASS`). On 1.24.59: 34 checks fail, 17 pass (the 17 are guards that must keep passing:
  requests with no code as 1.24.59 sends them, nothing sent to another origin, routes, an open server as before).
- `tests/join_kit.py` (k1; ends `ALL JOIN KIT CHECKS PASS`). On 1.24.59: 22 fail, 21 pass; with a stand-in of k1, 53 pass.
- `tests/share_page.py` and `tests/share_kit.py` keep passing (the latter after the lead's mends, `test-mends.md`).
- The probe: a new key `join` (`probe_section.js`); the key `share` records the same values (a QR matrix, the queue's
  state and the count of share sections, none of which j3 changes).
