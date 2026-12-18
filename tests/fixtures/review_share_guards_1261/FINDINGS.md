# Review of the front door's guards (tools/starter --share), 2026-12-17

Reviewer: an agent that did not write share.go and was not given its author's reasoning. Replay:
`python3 tests/review_share_guards_1261.py` (builds tools/starter to a scratch folder, a stand-in llama-server that
records every header and answers with llama-server's own CORS headers; about 20 s; no network). 647 cases on the
code as reviewed: 645 hold, 2 fail (the same fault, two Origins), each failed three times out of three runs.

## Faults

### 1. The engine's CORS headers pass through after a 1xx answer (low)
- Request: `GET /v1/models` with `X-Api-Key: <code>`, `Origin: http://evil.example`, `Expect: 100-continue`,
  `Content-Length: 2`, body `{}`.
- Answer: `100 Continue`, then `200` carrying the ENGINE's `Access-Control-Allow-Origin: http://evil.example` and
  `Access-Control-Allow-Credentials: true` (llama-server's defaults). With the own Origin the same 200 carries
  `Access-Control-Allow-Credentials: true`.
- Should be: no Access-Control-Allow-Origin for a foreign Origin; never Allow-Credentials (rulings 6).
- Line: share.go 680-692, `engineWriter.WriteHeader` cleans the headers only on its FIRST call. httputil.ReverseProxy
  forwards a 1xx from the engine through `rw.WriteHeader(100)` (Go >= 1.20), which sets `wrote`; the final
  answer's headers are then copied in and written untouched. (The Expect header itself is passed to the engine:
  share.go 558-559 delete only the two key headers.)
- How bad: low. A browser cannot set `Expect` (a forbidden header), so a web page cannot get a 1xx out of
  llama-server this way, and the one who can send it (a program) does not need CORS. It is a hole in the guard all
  the same: any 1xx the engine ever sends (103 Early Hints in a later build) lets its CORS through. Mend: in
  WriteHeader, for `code < 200` pass the header through without setting `wrote` (or strip on every call), and/or
  delete `Expect` before the proxy.

## Not faults, but the design's cost (for Adam to know before his Wi-Fi)

- **Guess rate.** Nothing slows, counts or logs a wrong code. Measured: about 55,000 wrong codes a second over
  loopback with 8 keep-alive connections on this 2-processor machine (shared with other agents). spec.md
  section 1 assumed llama-server's 4,600 a second (2.3 years on average); the front door answers a 401 about 12
  times faster: 30^8 = 6.56e11, on average about 70 days at 55,000 a second, and a 1% chance in about 33 hours.
  Over Wi-Fi a laptop gets less (radio and latency), but a computer left sharing for a school week with a guesser
  running is not safe by the arithmetic. llama-server logs a warning line per wrong key; the front door logs
  nothing, so the person at the computer cannot see it happen. Cheap mends: a per-peer delay or a cap of wrong
  codes per minute (say 30, then 429 for a minute), and a log line per peer that guesses wrong.
- **Plain HTTP.** The code goes as `Authorization: Bearer` in clear text on the Wi-Fi: anyone who can read the
  room's traffic (an open network, or WPA2-PSK whose passphrase the class knows) reads it from one question.
  Likewise `<name>.local` can be answered by any machine on the network (mDNS), so a classmate could serve a page
  at that origin and read the code a phone kept for it in localStorage. Both are what a shared code over HTTP on a
  shared network costs; say so where the code is shown.
- **The code on the sharing computer.** It is in the address handed to `xdg-open`/`open`/`rundll32`
  (share.go 474-476, a process argument other users of that computer can list) and in that browser's history. On
  the console only otherwise: not in kit/logs/starter.log (checked), not in any answer, not at the engine.
- **/health passes every method to the engine without the code** (GET, HEAD, POST, PUT, DELETE, PATCH, TRACE
  all reached it). llama-server's public path; harmless with today's engine.
- **Pause checks the peer only** (share.go 565): from this computer with the code and Host `<name>.local` it
  pauses (200); setup checks peer AND Host (541). Harmless (it needs this computer and the code); f1 says only
  "loopback only".
- **A symbolic link inside site/ is followed** (main.go serveFile, 1134-1150: the check is on the joined path, not
  the link's target): a link to ../kit served the key-file stand-in. Only someone who can write the folder can make
  one; Lantern.zip has none. Pre-existing, not --share's.
- The engine itself listens on 127.0.0.1 with no key (checked with --share): a web page in the sharing computer's
  browser can still reach it directly on --engine-port, as before --share; pre-existing.

## Held (tried, by request)
- The code: taken only from `Authorization` (Bearer or bare, as llama-server) and `X-Api-Key`; refused in the query
  string, a cookie, the JSON body, Basic, Proxy-Authorization, lower case, with its dash, a longer or shorter key, a
  second Authorization after a wrong one, X-Api-Key behind a wrong Authorization. Generated with crypto/rand, bytes
  under 240 mod 30 (share.go 88-102); ConstantTimeCompare (374). Never at the engine on 12 accepted forms
  (websocket and h2c upgrades, Connection naming X-Api-Key, X-Api-Key twice, queued POST); not in the log file;
  not in any answer.
- Without the code: 57 path spellings x GET/POST (double slashes, dot segments, %2f, %00, upper case, trailing dot
  or slash, `/health/..%2fprops`, `/healthz`, backslashes...), absolute-form targets (also to the engine's port),
  HTTP/1.0 with and without Host, HTTP/0.9, CONNECT, OPTIONS *, pipelining, CL+TE and TE+CL smuggling, two
  Content-Lengths, an obs-fold key: nothing but /health reached the engine.
- Host: 33 refused forms (no port, other port, 0-padded or +port, trailing dots, bare name, `.lan`, IPv6 and
  IPv4-mapped forms, 127.1, decimal/hex/octal, 127.0.0.2, 0.0.0.0, userinfo, lists, nip.io, absolute URI evil with
  Host good, X-Forwarded-Host, two Host headers, none, empty) on /health, / and the API with the code. Upper case
  LOCALHOST accepted (harmless). The allowed set follows the addresses: read at start and every 30 s (share.go
  394-405); not tried by adding an address (no `ip` tool here).
- Setup and pause from a peer that is not loopback: 15 spellings x 2 Hosts with the code and X-Forwarded-For
  127.0.0.1, absolute-form, 6 pause spellings: none acted, never paused, Lantern kept running. A web page on the
  sharing computer: 13 foreign or look-alike Origins (null, https, other port, `127.0.0.1:p.evil`, userinfo, upper
  HTTP, list, trailing slash, bare name) x 4 POST targets with text/plain or form bodies: 403; GETs and image-tag
  GETs: no action, no engine.
- CORS: no ACAO and no credentials for those Origins on GET, preflight, /health, files, 404; the own Origin gets
  exactly itself once and the engine's Allow-Credentials removed (except fault 1).
- Static: 16 traversal spellings, plain and absolute-form: nothing outside site/.
- Without --share: starter and engine listen on 127.0.0.1 only; /lantern-hub/* 404; no code printed.

## Not tried here
A real phone and Wi-Fi; Windows and macOS builds (read: sys_windows.go has no path code; Go 1.24's
http.ServeFile opens through http.Dir, whose Localize refuses `:` and reserved names such as CON, so
`index.html::$DATA` and device names should 404 -- unverified); a real llama-server (its 1xx and upgrade
behaviour); an address added or removed while running; IPv6 peers; a guess rate over real Wi-Fi.
