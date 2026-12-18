# Third review of the front door (1.24.61, `tools/starter --share`): what the mend added, 2026-12-17

Reviewer: an agent that did not write share.go and had not seen the mend before. Part reviewed: the connection cap
and idle timeout, the ask's body deadline, the token cap's byte order mark and body rewrite, the 1xx CORS change and
the /health methods. Replay: `python3 tests/review3_share_1261.py` (builds tools/starter to a scratch folder, four
starters, a stand-in llama-server; about 2.5 min; no network). On the code as reviewed: 150 checks, 137 hold, 13 fail,
the same 13 in each of three runs (the four "without the code" stalls were first tried with `Connection: close`, which
Go does not hold; with keep-alive, as a phone sends, they failed in all later runs and in three Go runs).

What llama-server does was read in its source at b11435 (the build kit/setup-kit.ps1 fetches; files from
raw.githubusercontent.com, the GitHub API was refused for this session), and its parser was tried: nlohmann::json
3.12.0, the copy b11435 vendors, compiled here with a probe that reads a body as llama-server does
(`json::parse(req.body)`, then `n_predict`, its aliases `max_completion_tokens` and `max_tokens`, a null skipped).
No real llama-server binary ran.

## Faults, worst first

### 1. The cap is passed by `max_completion_tokens` (high, when --share-max-tokens is set)
- Sent `{"messages":[...],"max_completion_tokens":99999}`; the engine got
  `{"max_completion_tokens":99999,"max_tokens":64,"messages":[...]}`. llama-server b11435 reads 99999:
  tools/server/server-schema.cpp:44-47 makes `n_predict` a field with the aliases `max_completion_tokens` THEN
  `max_tokens`, the first present (not null) wins (server-schema.h:38, server-schema.cpp:591-609). Also with
  `max_tokens:10` beside it, and with the key spelled `max_\u0063ompletion_tokens`.
- Line: share.go 685-690 look at `max_tokens` and `n_predict` only.
- Mend: treat `max_completion_tokens` as `n_predict` is treated (lower it when present), or delete it and set
  `n_predict` itself, which wins over both aliases.

### 2. The cap fails open: a body Go cannot read passes as it came, and llama-server reads it (high, same condition)
- `{...,"max_tokens":99999}` followed by one NUL byte (or NUL and anything): Go refuses it ("invalid character after
  top-level value"), so it passes byte for byte; nlohmann 3.12.0 takes a NUL as the end of the input and reads 99999.
- The same with a value nested 10,001 deep anywhere in the body (`"x":[[[...]]]` or `{"a":{"a":...}}`): Go's
  decoder stops at depth 10,000; nlohmann has no depth limit and reads 99999.
- Line: share.go 677-678 (`return body` when Unmarshal fails). The comment at 667-671 ("the engine cannot read it
  either") is not true of these.
- Mend: with a cap set, refuse (400) a body on a queued path that is not one JSON object Go can read, instead of
  passing it.

### 3. A body that stops is held for ever outside serveAsk: with the code on any other path, and without the code on any path (medium)
- With the code, `POST /tokenize` (also `/v1/embeddings`) with `Content-Length: 100` and 13 bytes, then silence:
  still open, no answer, after 45 s. The engine already has the request (the proxy sends the head at once) and one of
  llama-server's HTTP threads waits on the body (b11435: n_parallel+4 or CPUs-1 threads, server-http.cpp:150-152;
  its own `timeout_read` ends it, 600 s by default from memory). 32 such from one phone can hold every engine thread.
- WITHOUT the code, keep-alive (as a phone sends), `POST /v1/models` or `POST /v1/chat/completions`, a few bytes of
  a short body, then silence: no 401 ever arrives and the connection is still open after 45 s. Go's server, before
  it writes the 401, reads and discards up to 256 KiB of the unread body with no deadline (net/http server.go,
  chunkWriter.writeHeader, the `discard` branch). The idle timeout does not apply inside a request. Bounded only by
  the 32 connections an address may hold.
- Lines: share.go 602-607 (no deadline before the proxy reads the body), 565-567 and every refusal before a body is
  read (401, 403, 429, 413); the comment at 760-761 ("nobody ... with or without the code can hold connections open
  for ever") does not hold.
- Mend: set the body deadline at the top of serveShared for every request that has a body (quietReader on the
  default branch too), and set `Connection: close` on a refusal written before the body is read (Go then skips the
  discard: server.go, `closeAfterReply`).

### 4. A malformed chunked body on a queued path gets an empty 200 (low)
- `Transfer-Encoding: chunked` and the chunk size `zz`: `200 OK`, `Content-Length: 0`.
- Line: share.go 625-634: an error that is neither MaxBytesError nor a deadline writes nothing, and Go then sends 200.
- Mend: an `else` that writes 400.

### 5. After any 1xx from the engine the final answer has lost `Vary: Origin` (low)
- The stand-in sent 100, 102, 103 (with its own CORS) and then 200: no CORS of the engine's reached the phone on any
  head (held), but the 200 had no `Vary: Origin`.
- Line: share.go 525 sets Vary once; httputil.ReverseProxy clears the whole header map after it forwards a 1xx
  (Go 1.24 reverseproxy.go:462-476, `clear(h)`); engineWriter.WriteHeader (709-721) puts back Allow-Origin only.
- How bad: low; llama-server b11435 sends no 1xx here (Go's server deletes `Expect` before the proxy). Mend: set
  Vary in engineWriter.WriteHeader with the Allow-Origin.

### 6. peerConn hides CloseWrite (low; read in the code, not reproduced)
- share.go 813-818 embed `net.Conn`, so Go's server cannot send a FIN before it closes a connection it answered
  with `Connection: close` (server.go:1828-1832 asserts `closeWriter`). A phone still uploading may then get a reset
  instead of its 413 or 408. On one machine here every 413 was read (30 of 30, peer and loopback alike); a real
  Wi-Fi's delay may differ. Mend: a `CloseWrite` method on peerConn that passes to the TCP connection.

### Nits
- share.go 688: an `n_predict: null` is replaced by the cap, which now wins over a lower `max_tokens` (asked 5, gets
  64). Harmless.
- A key with a lone surrogate (`"max_tokens\ud800"`) is rewritten by Go as U+FFFD, turning a body llama-server refused
  into one it reads (with max_tokens capped). Harmless.

## Held
- The cap of 32 per address is exact before and after 2,000 connect-and-drops from one address in nine states
  (clean close, reset, half a head, half-open after a whole ask, reset during a body, reset during a streamed answer,
  an Upgrade hijacked by the proxy, a 401 then reset, a kept-alive GET then reset): 32 answered, the 33rd closed as
  it came, one closed lets one in, and an honest ask from that address is answered. 40 loopback connections are not
  counted. In Go (-race, three runs): 2,000 drops in ten states from 48 goroutines; the count never passed 32 and
  never went below 0; the map of addresses was empty after (it holds an address only while it has a connection).
- The idle timeout closes a kept-alive connection at about 30 s, and one that sends nothing by 30 s. It did not cut
  an ask that waited about 40 s silent in the queue and then streamed with a 35 s silent gap; in Go, scaled, an ask
  waiting 5x the whole-body limit with pieces 2.7x the quiet limit apart came whole.
- The body deadline: a stalled ask gets 408 about 30 s after its last piece, with `Connection: close`; nothing more is
  read on that connection; the device asks again at once and is answered. A body arriving a piece every 20 s for 60 s
  is answered. In Go, scaled (quiet 300 ms, whole 1.5 s): a trickle every 200 ms gets 408 at 1.5 s (so the 5 minutes
  is real: one stranger holds its own device's place at most 30 s for the head plus 5 min, then may start again; it
  takes no slot). 400 asks with their last piece within +-10 ms of the quiet limit: every one 200 whole, 408 or 429,
  never anything else, and the door empty after.
- The cap: BOM (once), duplicates in both orders, floats, exponents, strings, null, negative, 1e400, 2^32, case,
  `\u006dax_tokens`, nested, text/plain, a chunked ask: capped right, with a Content-Length equal to the body the
  engine got and no Transfer-Encoding. A BOM twice, a BOM after a space, UTF-16 and UTF-32, comments, NaN, Infinity,
  trailing text, a top-level array: passed unchanged, and nlohmann refuses each.
- 1xx: on 100, 102, 103 and the 200, no engine Allow-Origin or Allow-Credentials reached a foreign Origin; the own
  Origin got itself once.
- /health and /v1/health: 11 methods with and without the code: without it only GET and HEAD reach the engine,
  OPTIONS is answered 204 by the door, the rest 401; with it all but OPTIONS pass.
- Without --share: not reachable on the LAN address; a kept-alive connection is not closed by an idle timeout.
- `go vet` clean; `go test -race -count=3 ./...` with the reviewer's seven tests: no race, every existing test passes.

## The design's cost (not faults)
- A classroom behind one address (a repeater or travel router doing NAT): 32 connections are about five phones'
  browsers (six each), and the queue already counts them as one device (two asks at the default).
- The cap per address does not stop one machine with many addresses (IPv4 aliases on the Wi-Fi).
- A gzip body (`Content-Encoding: gzip`) passes uncapped, header kept. llama-server b11435 answers 415: its HTTP
  library is built without CPPHTTPLIB_ZLIB_SUPPORT (vendor/cpp-httplib/CMakeLists.txt; httplib.cpp:3774-3781). A
  build with zlib would read it uncapped; refusing Content-Encoding on queued paths would close that.
- One ask can be many engine tasks within the cap: `n` (alias of `n_cmpl`, up to the engine's n_parallel;
  server-schema.cpp:62-65) and a `prompt` array on /v1/completions. The queue's slots do not bound the engine's work.
- llama-server b11435 has generating paths the door does not queue or cap: /v1/responses, /v1/messages, /infill,
  /v1/chat/completions/control, /v1/audio/transcriptions (server.cpp:270-281). The queue review raised this as open.
- The engine's trailers pass as they came, its Allow-Origin and Allow-Credentials among them; browsers do not apply
  trailers to CORS.

## Not tried here
- A real llama-server and model; real phones and Wi-Fi (delay, radio loss, RST against FIN); macOS (its file limits,
  whether 0.0.0.0 also takes IPv6); the 5 and 6 minute cases in real time (scaled in Go only).

## Go (scratch copy only, not kept)
TestRev3PeerStorm, TestRev3DeadlineClearedLongWait, TestRev3TrickleWhole, TestRev3DeadlineRace,
TestRev3StallNonQueued (fails: fault 3), TestRev3ManyAddresses, TestRev3Close413: a real listener on 0.0.0.0 wrapped
by shareListener, dialled from this computer's non-loopback address, serveShared in front of an httptest engine,
bodyQuiet/bodyWhole and the idle timeout shortened.
