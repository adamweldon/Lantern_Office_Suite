# Review of the front door's queue and proxy (1.24.61, `tools/starter --share`), 2026-12-17

An independent reviewer who did not write share.go. Part reviewed: the queue and the proxy (the guards are another
reviewer's). Replay: `python3 tests/review_share_queue_1261.py` (about 85 s; 50 checks; on the code as it is,
3 fail, the same 3 in each of three runs). Go tests of the reviewer's own were run in a scratch copy only (not kept
in the repository): `go vet` clean; `go test -race` clean with them added.

## What held (no fault found)

- Round robin and the per-device limit, by `go test -race` in a scratch copy: 600 goroutines a configuration asking,
  abandoning, leaving while waiting, leaving while answered and finishing at random (slots/waiting 1/0, 1/1, 2/3, 8/1,
  3/64). There was no race, no ask started twice, never more than the slots at once, and every device was within its
  limit. The door ended at 0/0 with no devices.
- `ahead`/`yours`, by an oracle in Go: 3,000 random arrangements with history (slots 1 to 4, waiting 0 to 3, 2 to 7
  devices). `view` agreed with the real start order in all of them. Over HTTP: 30 random arrangements on slots 1 and
  slots 3, each held by gated asks. Every view matched what then happened, every ask was answered once, and none twice.
- A greedy device against modest ones: in Go, a device that kept its line full never started three times running
  while others waited. Over HTTP, one device with 6 asks always in flight and 8 modest devices on 3 slots: all 32
  modest asks were answered, each in under 4 s.
- Simultaneous arrivals: 12 asks from one device at the same instant let in exactly 2 (default) or 3 (`--share-waiting
  2`), with yours = that number, and each one let in reached the engine once.
- Leaving:
  - An ask closed while it is answered: its engine request is cancelled within 3 s and the slot comes back.
  - An ask closed while its body is sent: its place is given back at once.
  - 400 connect-and-drop at every stage (RST included, three queued paths, while a slot was held): the door was back
    to 0/0 within 5 s, nothing reached the engine, the next ask was answered, and the open files were back to before.
  - In Go: goroutines were back to the count before a 300-connection storm.
- The engine failing:
  - The engine's 500 and 503 pass through. A connection the engine drops gives "503 Loading model". In each case the
    slot is freed at once.
  - A body the engine cuts short, or a stream it closes in the middle: the phone gets what came, without `[DONE]`.
    The slot is freed and the starter lives; ReverseProxy's ErrAbortHandler is recovered, and `defer d.done` runs.
  - An engine that never answers holds the slot until the asker goes. Then its request is cancelled and the next ask
    is answered.
- Streaming: 3,000 events (1.2 MB) passed whole through the queue.
- The token cap. Each of these gave the right max_tokens, with a Content-Length that equals the body and no
  Transfer-Encoding:
  - nested objects and arrays;
  - duplicate keys (the last wins, as in llama.cpp);
  - 1e400, 2^64, 63.5 (kept), 64.5 (capped), a string "10";
  - n_predict -1;
  - an escaped key `max\u005ftokens`;
  - a value that is not UTF-8 (its bytes kept);
  - a 31 MiB JSON.
  An array passed byte for byte.
- Pause: asks already waiting were still answered and a new one got the paused 429. With pause toggled 20 times while
  40 asks arrived, every ask ended 200 or 429 and the door ended at 0/0.
- No panic in the starter's output and the starter still runs, after every case.

## Faults, worst first

### 1. No idle timeout: anyone on the Wi-Fi, without the code, can hold connections for ever

- What I did: from 300 source addresses, opened 300 connections and sent each one `GET /health` (no key needed) with
  keep-alive. I read each answer, then sent nothing more.
- What happened: after 70 s all 300 were still open. The starter's open files went from 11 to 311 and stayed at 314.
  It was the same in each of three runs.
- What should happen: an idle connection should be closed after a bounded time (my case allows 60 s or less), so that
  what a stranger can make the starter hold is bounded by time.
- Where: `tools/starter/main.go:275`, `&http.Server{Handler: s, ReadHeaderTimeout: 30 * time.Second}`. With no
  `IdleTimeout` and no `ReadTimeout`, Go's server waits for a kept-alive connection's next request with no deadline.
  The ReadHeaderTimeout starts only after the first byte of that request. With `--share` the server listens on
  0.0.0.0 (share.go:443), so this is now reachable from every device on the network.
- How bad for a classroom of thirty phones: phones' own browsers close their idle connections, so an honest class is
  not hurt. One curious pupil with a script and no join code can open thousands of connections. Each holds a
  goroutine and a file descriptor until the starter runs out. Then new phones cannot connect, and the starter cannot
  open its own connection to the engine, so every ask fails. Medium. The mend is one line in the main.go hook: with
  --share, `srv.IdleTimeout` of 60 s or less. A cap on connections a peer may hold would also bound it.

### 2. No read timeout on an ask's body: a body never finished holds the device's place, and a goroutine, for ever

- What I did: from one device (127.0.9.40), I sent the head of two asks with `Content-Length: 1000` and 10 bytes of
  body. I kept both connections open and sent nothing more, as a phone whose upload stalled would. Every 5 s, the
  same device asked again with a whole body.
- What happened: the device got 429 ("already has a question waiting") at 1 s and was still refused at 75 s. Both
  stalled connections were still open. It was the same in each of three runs. In the Go test, each stalled body was
  one goroutine more, and nothing ever ends it.
- What should happen: a body not received within a bounded time (my case allows up to about 70 s) should be dropped,
  with `abandon`, so that the device may ask again.
- Where:
  - `share.go:613`, `io.ReadAll(http.MaxBytesReader(w, r.Body, shareMaxBody))`, has no deadline.
  - `share.go:166` (`v.reading++`) counts the unread body toward the device's limit at `share.go:163`.
  - `main.go:275` sets no `ReadTimeout`.
  - The mend can live in share.go: `http.NewResponseController(w).SetReadDeadline(time.Now().Add(60*time.Second))`
    before the ReadAll, cleared after it.
- How bad: it takes no slot, so the other 29 phones are not slowed. The one phone is locked out with a message that is
  not true ("a question waiting"). A phone that left the Wi-Fi without closing its connection should be freed only
  by Go's TCP keep-alive. With Go's defaults (15 s, then 9 probes 15 s apart) that is about 2.5 min. I did not try
  this here: dropping packets needs a real network. A phone on a weak link that keeps the connection alive but stops
  sending is never freed. Low to medium.

### 3. The token cap is passed by a body that starts with a byte order mark

- What I did: on a starter with `--share-max-tokens 64`, I sent `EF BB BF` followed by
  `{"x_id":"bom","max_tokens":99999}` to `/v1/chat/completions`.
- What happened: the engine got the body unchanged, with max_tokens 99999. It was the same in each of three runs.
- What should happen: either cap it or refuse it. llama-server parses bodies with nlohmann::json, and I believe its
  parser skips a UTF-8 byte order mark at the start. That is from memory: I could not open llama.cpp's source here.
  So the real engine would read this body as an object asking for 99999 tokens.
- Where: `share.go:649`, `json.Unmarshal(body, &m)`. Go refuses the BOM, and `capTokens` then passes the body "as it
  came" (share.go:650). A mend: strip a leading BOM (and whitespace) before the Unmarshal.
- How bad: it takes a deliberate client. The page never sends a BOM. One such client can hold a slot as long as it
  likes, which `--share-max-tokens` was meant to prevent. Low.

## Not faults, but for the lead

- **Memory.** Bodies are held whole in memory while they wait (share.go:613), and `capTokens` makes copies
  (share.go:648-669). Nine 31 MiB asks waiting (3 devices, `--share-waiting 2`) made the starter hold 576 to 680 MB,
  about 2.3 times the bodies. With the code, one device may hold (1 + waiting) of them: about 150 MB at the default,
  and about 4.7 GB at `--share-waiting 64`. The number of devices is bounded only by the addresses on the network.
  Honest phones send small bodies, so this matters only for photos or an attacker.
- **The spec leaves paths open.** Only the five completion paths are queued and capped (f1). `/infill`, the embedding
  paths and anything under `/v1/` pass at once, outside the queue, the cap and pause. That includes llama-server's
  Anthropic-style `/v1/messages`, if the engine on the stick has it (I could not check). The same holds for an OpenAI
  `max_completion_tokens` field, if llama-server reads it (not checked). This is for the lead to rule on; the code
  does what f1 says.
- **An engine that hangs holds its slot until the asker goes.** No answer timeout. f1 is silent on this.
- **A device's turn is fixed when its body starts arriving** (admit, share.go:160), not when it is queued. A long
  upload therefore keeps the place it had when it began, and `ahead` cannot count it until then. This is defensible,
  and is noted only so the page's "N ahead of you" is not read as a promise.

## Not tried here

- A real llama-server: whether it stops generating when the front door cancels, its BOM and `max_completion_tokens`
  handling, and `/v1/messages`.
- Real phones, Wi-Fi radio loss (a peer that vanishes without FIN or RST), NAT, IPv6 peers, and macOS's file limits.
