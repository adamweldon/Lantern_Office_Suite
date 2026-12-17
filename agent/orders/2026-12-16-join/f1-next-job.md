# f1, the front door's first version: the NEXT job (not 2026-12-16's)

Taken out of the plan of 2026-12-16 by the lead. Kept as the sub-lead wrote it, for the job that builds it. The join code of that job
(Authorization: Bearer, or X-Api-Key, the same 8 characters, #join= in the address) is what the front door takes too, so the page side
carries over unchanged. Adam's rule: built, reviewed twice, then tried on his Mac before it is what `share` starts.

Order (as planned): owns tools/starter/share.go, tools/starter/share_test.go, at most 15 lines of tools/starter/main.go; Opus; two
reviewers; acceptance a new tests/starter_share.py (go build to scratch, a stand-in kit and llama-server on --engine-port; see the
plan of 2026-12-16 as first written, order f1's notes) plus go vet / go test; without --share tests/starter_e2e.py and
tests/one_starter.js unchanged. Size: 500-800 lines of Go plus tests.

## f1 The front door, first version (`tools/starter`, opt-in `--share`, started by nothing)

New files `tools/starter/share.go` (and `share_test.go`), a hook of at most 15 lines in `main.go` (the flags, and in
`ServeHTTP` one call `if *flagShare { s.serveShared(w, r); return }` at the top, and the listen address). Without
`--share` the starter's behaviour is byte for byte as now (`tests/starter_e2e.py`, `tests/one_starter.js` pass).
With `--share`:
- Listens on `0.0.0.0:<port>`. The engine as now (the kit's start-lantern on 127.0.0.1:`--engine-port`).
- Makes the code (1) with `crypto/rand`; prints `Phones and tablets on this Wi-Fi: http://<ip>:<port>/` for each
  private IPv4 address of this computer, and `Join code: ABCD-EFGH`; opens
  `http://127.0.0.1:<port>/?share=http://<first private IPv4>:<port>/#join=<code>` (no `share=` without one).
- Host guard: `Host` must be `127.0.0.1|localhost|[::1]:<port>`, one of this computer's IPv4 addresses `:<port>`
  (read at start and every 30 s), or `<os.Hostname() first label>.local:<port>`; else 403 (no other name can be
  pointed at it by a web page: DNS rebinding).
- `/lantern-setup/*`: only when the peer (`RemoteAddr`) is a loopback address and the Host is loopback; else 403.
- Static files: no key (as `serveFile`).
- `/health`, `/v1/health`: no key. Every other API path (`apiPrefixes`) and `/lantern-hub/*`: `Authorization:
  Bearer <code>` or `X-Api-Key: <code>` compared with `crypto/subtle.ConstantTimeCompare`; else 401 with
  llama-server's own body (0 above).
- CORS: an `Origin` that is one of the allowed hosts (with `http://`): echoed, `Vary: Origin`, preflight allows
  `GET, POST, OPTIONS` and `Content-Type, Authorization, X-Api-Key`, no credentials. Any other Origin: no
  `Access-Control-Allow-Origin`, and a POST from it is refused 403.
- The queue: POSTs to `/v1/chat/completions`, `/chat/completions`, `/v1/completions`, `/completions`, `/completion`
  wait their turn; other API requests pass at once. A device is its peer IP address. Each device's asks in arrival
  order; devices served in turn (round robin); at most `--share-slots` (1 to 8, default 1) answered at once; a
  device's asks beyond the one answered and `--share-waiting` (default 1) more: 429
  `{"error":{"code":429,"type":"rate_limit_error","message":"This device already has a question waiting for the shared computer. Wait for its answer, then ask again."}}`.
  An ask whose connection closes while it waits leaves the queue. Bodies over 32 MiB: 413.
  `--share-max-tokens N` (0 = no cap): a JSON body's `max_tokens` (and `n_predict`) lowered to N, added when absent.
  Paused (`POST /lantern-hub/pause {"paused":true|false}`, loopback only): new asks get 429 with
  `The person running the shared computer has paused new questions. Ask them, then try again.` (never 503: the page
  reads 503 as a model still loading).
- `GET /metrics` answered by the front door itself, in llama-server's form, from its own queue:
  `llamacpp:requests_processing <answering>` and `llamacpp:requests_deferred <waiting>` (with `# HELP`/`# TYPE`
  lines), so the page's waiting line (AI_QUEUE_VIEW) works unchanged.
- `GET /lantern-hub/queue` -> `{"answering":n,"waiting":m,"ahead":k,"yours":w,"paused":b}` for the asking device
  (`ahead`: asks that will be answered before this device's oldest waiting one, by the round-robin order). The page
  does not read it yet (the next job: "3 ahead of you").
- Keeps the computer awake while it runs (the existing keep-awake); the idle stop is off with `--share`.
- No script, launcher or page starts `--share`. The Mac try and two reviews come before any does.

