# Tonight's plan (the scheduled run of 2026-12-14, 20:48 Chicago): one strong computer serves Lantern's AI to the others

Written 2026-12-14 by the lead of 1.24.57 with Adam in the chat, at his word: "Formalize a plan to run tonight at
8:47 for all the workers and yourself" (`agent/FOCUS.md`, his line of 2026-12-14). The lead of tonight's run takes
THIS job first: it is his newest line and the one he named for tonight. The findings behind it are
`s1-remote.md` beside this file (an Opus sub-lead; read it whole before planning: section 4 (B) and section 5).
If Adam has written answers under `agent/QUESTIONS.md` 0i by the time you start, they win over the defaults below.

## What was found (for the record)

- `agent/drafts/Lantern-Remote.html` is NOT a candidate for a tile: it is a setup page that hands out two scripts
  which install SSH and VNC between a Raspberry Pi/Linux machine and a Windows laptop (a VNC service with no
  password, a laptop screen openable with no prompt, a key with no passphrase, a scan of up to 1,022 addresses).
  A page cannot type or click into a computer; that file gets control only by installing programs. Nothing of it
  goes into Lantern. Kept: the idea of a pairing code both screens show.
- His main aim mostly exists: `start-lantern share` already makes the kit's server listen on the network and serve
  Lantern's page; a phone opens `http://<the computer>:8080/`. What it lacks is below, and is tonight's work.

## Tonight: three orders, one version (1.24.58), each with a reviewer

Defaults, unless Adam has answered 0i: sharing is OFF unless the person chose `share` at start (as today; nothing
new listens on a network tonight); no join code yet; no new program; the built-in engine and the server never
both loaded. Sharing with no password is said plainly on the host's card ("anyone on this Wi-Fi can ask this
computer's AI and read nothing else").

| Order | Model | Owns | Goal |
|---|---|---|---|
| R1 | Opus | AI_QUEUE_VIEW (new) | A person whose question waits behind others sees it: "The AI is answering N others; about M ahead of yours", and plainly when the host does not answer (asleep, off, another network). Reads llama-server's own count of busy slots and waiting requests; says nothing when Lantern is not served by another computer. |
| R2 | Opus | `kit/start-lantern.sh`, `kit/start-lantern.bat` (share mode ONLY; the .bat has a `rem` line pinned at byte 10496: s1 says where) | In share mode: keep the computer awake while it serves (caffeinate on a Mac; the like elsewhere), size the slots and the context for several askers, turn on the server's count of who is waiting, pass the address to the page. Never `--tools`, `--agent`, `--props` or `--ui-mcp-proxy`. Not in share mode: byte for byte as 1.24.57 starts. |
| R3 | Opus (QR_ENCODE may be Sonnet once its check is written) | QR_ENCODE (new), SHARE_CARD (new) | On the host, in the AI tile: "Other devices on this Wi-Fi can use this computer's AI: open http://<address>:8080/" as text and as a QR code drawn by Lantern itself (no library taken: write the encoder; check it against the standard's own test vectors and by decoding in the test), with the warning above. Shown only when the page is served in share mode. |

Each order's acceptance check, its stand-in server and what its reviewer should try to break are in `s1-remote.md`,
section 5, "Orders": write the checks before any worker starts, see them fail, add a probe key before `init`.
No two orders share a module. R1 and R3 are for both ways in where it applies (the AI is told "the AI is on
another computer and N are waiting" only if a door needs it: not tonight).

**Tested tonight with stand-ins only** (a fake llama-server in Node that reports slots and a queue; the scripts
run with a stub engine as the kit's suites already do; the QR decoded in the test). **Only Adam's Mac and a phone
can show:** memory and speed with several askers, the Mac's `.local` name, the macOS firewall prompt, whether the
Mac stays awake, how the card and the waiting line look. Say so in the report and ask him for that try (0i).

## Also tonight, if the wave has room (planning only, no code): the library's own reader

Adam, 2026-12-14: build it, so the library runs on any device (`agent/FOCUS.md`; `agent/QUEUE.md`, under "Done in
1.24.57"). One Opus sub-lead returns the plan as orders (the ZIM header and indexes, the zstd and xz decoders, the
three addresses LIBRARY_ENGINE asks, what a tablet's browser allows, what is possible without the Xapian index).
It is built the night after, as its own version. It does not go in front of R1 to R3.

## Not tonight (each waits for Adam's yes: `agent/QUESTIONS.md` 0i)

- R4, a join code each device enters once (it travels unencrypted on the Wi-Fi: it keeps out passers-by only).
- R5, the Go starter (`tools/starter`) as a front door with a real queue for each device, limits a teacher sets,
  and a context for each asker. A new program listening on a network: his decision, then a try on his Mac.
- R6, Lantern to Lantern: a shared view for helping (view only), text and files sent across, and changes inside
  the other Lantern through the doors with the person there tapping Apply. This is the honest form of "remote in,
  both ways": nothing in a page can control the computer itself.

## The wave and the spend

Three orders (eight is the ceiling this wave: l1 and m1 of 1.24.57 were each sent back twice). Three workers,
three reviewers, one sub-lead for the reader's plan: seven agents at the start. An order sent back twice by
review is cut to the part both reviews found right, or taken out and written up; the version does not wait on
it. The whole `npm test` takes about two and a half hours on the cloud machine and older suites hold prompts and
key lists against earlier pages: expect a second whole run, and budget for it. If R2 cannot be made to pass the
kit's suites, publish R1 and R3 and push R2 as a wip branch.
