# Lantern-Remote.html as a tile, and one strong computer serving many (s1, 2026-12-14)

Sub-lead findings. Read as text only; nothing was run or opened in a browser.
File: `agent/drafts/Lantern-Remote.html`, 117,772 bytes, 2,446 lines, sha256 `ed30ce003fbaf5d4...`.
No text in it addresses an AI or a reader with instructions (searched for claude, assistant, AI,
"ignore", "instruction": none).

## 1. What it is

Not a browser remote-control tool. It is a **setup wizard page** that hands out two shell
scripts which set up **SSH + VNC** between **one Raspberry Pi (or Linux) and one Windows
laptop**. The page itself does nothing on the network.

| Part | Lines | Bytes |
|---|---|---|
| head, CSP, licence comment | 1-15 | 776 |
| CSS | 16-156 | 9,402 |
| HTML (steps, security notes, troubleshooting, undo) | 157-381 | 14,949 |
| `<script type="text/plain" id="tpl-linux">` bash (with embedded Python 3 pairing listener, l.839-942) | 383-1398 | 41,517 |
| `<script type="text/plain" id="tpl-win">` .cmd/PowerShell polyglot | 1399-2257 | 41,112 |
| page script (ES5-style, IIFE) | 2259-2444 | 9,915 |

What the page script does: turns the two text templates into Blob downloads
(`lantern-remote-linux-1.3.sh`, `Lantern-Remote-1.3.cmd`, l.2268-2286), copies a run command
to the clipboard (`document.execCommand("copy")`, l.2289), shows SHA-256 of each script
(`crypto.subtle`, l.2380), guesses the OS from `navigator.userAgent`/`userAgentData`
(l.2399-2434) and walks a person through "press Ctrl+Alt+T, Ctrl+Shift+V, Enter" (Pi) and
"Win+R, Ctrl+V, Enter" (Windows). No localStorage, fetch, XHR, WebSocket, WebRTC or
getDisplayMedia anywhere in the file (count 0).

What the scripts do:
- **Pi/Linux** (root via sudo; zenity/whiptail dialogs): installs itself as
  `/usr/local/sbin/lantern-remote`; turns SSH on (raspi-config or systemd); turns on VNC
  (wayvnc on Wayland via `raspi-config nonint do_vnc 0`, x11vnc on X11) bound to 127.0.0.1
  only, plus a systemd `IPAddressAllow=localhost` drop-in (l.729-740), and then **turns VNC
  authentication off** once it proves the port is unreachable from the LAN (l.743-758);
  opens a **pairing listener on 0.0.0.0:47801 for 10 minutes** (Python, l.880-941);
  after pairing adds the laptop's ed25519 key to `~/.ssh/authorized_keys` and turns SSH
  password logins off (sshd drop-in, with checks that it took, l.652-672); installs the
  TigerVNC viewer for the other direction.
- **Windows** (.cmd that re-reads itself into PowerShell with `-ExecutionPolicy Bypass` and
  `iex`, l.1400-1407): makes an ed25519 key with no passphrase (l.1667); **scans every IPv4
  address of each local network (up to a /22, i.e. 1,022 hosts) on TCP 47801** (l.1673-1720);
  pairs; writes its own `ssh_config` with `StrictHostKeyChecking yes` and the pinned host key
  (l.1609-1630, 1789); opens the Pi's desktop as `ssh -L 127.0.0.1:59xx:127.0.0.1:5900` +
  TigerVNC viewer (l.1885-1900). For the other direction it installs **TightVNC Server as a
  Windows service, loopback-only, no VNC password, QueryConnect=0** (l.1984, 1995), a firewall
  block rule, and a **Startup-folder shortcut that keeps `ssh -R 127.0.0.1:<port>:127.0.0.1:5900`
  open to the Pi whenever the user is signed in** (l.2020-2031, 2083-2108).

Network techniques: plain TCP (custom line protocol on 47801), OpenSSH tunnels (-L, -R),
RFB/VNC inside SSH. Discovery: brute TCP scan of the subnet (no mDNS). Pairing: a 12-character
base32 code (60 bits of SHA-256 over both public keys and both nonces, l.853-856 / 1722-1735)
that the person compares on both screens. No STUN/TURN, no relay, no signalling server.

Every external host: the page contacts none (CSP `default-src 'none'`, l.6). The only URL
written in the file is `https://tigervnc.org/`, opened in the browser by the Windows script
when winget cannot install the viewer (l.1871). `http://www.w3.org/2000/svg` appears only as
an SVG namespace (l.1070, 1072), never contacted. Implicit internet use by the scripts:
`apt-get update/install` (openssh-server, x11vnc, tigervnc-viewer; l.555, 761, 997) or
dnf/pacman/zypper mirrors; `winget install TigerVNC.TigerVNC` and `GlavSoft.TightVNC`
(l.1863, 1984: the winget catalogue and each installer's download site); Windows
`Add-WindowsCapability OpenSSH.Client` (Windows Update / Features on Demand, l.1639).
No fonts, CDNs or scripts are loaded.

Off grid: the page works with no internet. The scripts work with no internet **only where
everything is already installed** (Raspberry Pi OS desktop ships sshd and wayvnc; Windows 10/11
usually has the OpenSSH client; the TigerVNC viewer and TightVNC server on Windows must be
downloaded). Needs programs outside the browser: bash, python3, sshd, wayvnc/x11vnc,
TigerVNC, TightVNC, OpenSSH client, PowerShell, admin rights on both machines.

Platforms: Pi/Linux and Windows only. A Mac, an Android phone, an iPhone/iPad are all
"other" (l.2436) and get only a notice (l.303). None of the director's named devices
(Mac Studio, phone, tablet) is served.

## 2. Origin and licence

- Says "Lantern Remote v1.3 - public domain (CC0 1.0)" (l.9, 377, 387, 1410). No author,
  no copyright line, no third-party library embedded (all code is its own; it drives
  OpenSSH, wayvnc, x11vnc, TigerVNC, TightVNC as installed programs, not copied code).
- Written for a person's own Pi + laptop on a phone hotspot (l.244: "the phone hotspot.
  EasyTether or USB..."), in Lantern's name and lantern icon and in the plain-sentence voice
  of Lantern's own pages, but **not for Lantern's code**: no `MODULE:` markers, no
  `window.Lantern`, no hooks; its JS is ES5 in syntax (var, function) but uses
  `String.prototype.endsWith`, Promise, TextEncoder. Its authorship should be asked of Adam
  (it reads like another AI chat's work); CC0 makes it legally takeable either way.
- What could be taken as is: the pairing-code idea (a short code from both sides' keys and
  nonces, compared by a person) and the Blob-download pattern (Lantern already does this
  for its starter, STARTER_TEXT). What would have to be rewritten: everything else, to
  Lantern's module rules (each of the two scripts is ~41 KB, four times the 10,000-character
  module limit). What should not be taken: the passwordless VNC services and the always-on
  reverse tunnel (section 3).

## 3. Quality and safety as a remote-control tool

It is careful work for its narrow purpose (host-key pinning, sshd -t before reload and undo
on failure, refusing to lock passwords with no key, re-checking that VNC is not reachable
from the LAN before dropping its login, an uninstall). It does achieve **real two-way remote
desktop with keyboard and mouse**, because it installs OS programs: a browser page alone
cannot.

Real faults:
1. **Windows: TightVNC as a SYSTEM service, no password, loopback-only** (l.1984, 1995).
   Any program or any other user on that laptop can connect to 127.0.0.1:5900 and drive the
   console, including elevation prompts. The page warns only "don't set it up on a shared
   PC" (l.324); the risk is any local program, not only people.
2. **No consent per session for the Pi opening the laptop**: QueryConnect=0 and a hidden
   tunnel started at every sign-in (l.2020-2031, 2083-2108). The laptop's owner is never
   asked or shown that someone is looking. In a school or hospital that is silent remote
   viewing of whatever is on screen.
3. **Pi: VNC with no login on 127.0.0.1** (l.749), and the reverse-tunnel port on the Pi's
   127.0.0.1 (l.2101): any local user or process on the Pi gets the Pi's desktop and the
   laptop's desktop.
4. **The laptop's key is a full shell** (authorized_keys line with no `restrict`/`permitopen`,
   l.877), **without a passphrase** (l.1667); the Pi's default user normally has sudo, so a
   copied key file is the Pi. "Protected by your Windows sign-in" (l.2118) means only file
   permissions.
5. **Network scan**: up to 1,022 addresses on 47801 and on 22, then an SSH key login attempt
   to every host with port 22 open (l.1793-1799). On a school or hospital network that is a
   port scan an IT department will see as an attack; networks wider than /22 silently fall
   back to a /24 (l.1687).
6. **Port clash**: the reverse-tunnel port is 5901 + (sum of the laptop name's characters
   mod 98) (l.1935-1939): two laptops can get the same port; the second's `-R` fails every
   15 s forever with no message (`ExitOnForwardFailure`, loop l.2090-2106).
7. **Teaches paste-and-run**: a web page copies a command, the person pastes it into Win+R
   or a terminal, and a downloaded `.cmd` runs PowerShell with `-ExecutionPolicy Bypass`
   and `iex` (l.257-261, 1405). This is exactly the pattern of "paste this to fix your
   computer" scams; Lantern should not train people in it.
8. "Works offline" (l.377) holds for the page, not for setup (section 1).
9. The pairing window lets anyone on the network pop "Pair with this laptop?" dialogs on
   the Pi for 10 minutes (single-threaded, l.890); the code comparison is sound, but people
   habitually click Allow.

What a hospital or school would have to know: admin rights on both machines; two always-on
services; no per-session consent; scanning; everything on screen is reachable by any
program on the other machine; and it covers only Pi/Linux and Windows.

## 4. Fit to the two aims

### (A) Remote into a computer, both ways, occasionally

A page can **show** a screen (getDisplayMedia, desktop Chrome/Edge/Firefox/Safari only; not
on Android or iOS browsers; only in a secure context: `file://` and `http://127.0.0.1` are,
`http://192.168.x.x` is not). A page can **never type or click into the operating system**.
So a Lantern tile can honestly offer:
- a **shared view** for teaching and helping (view only, the sharer picks the window and can
  stop it at any time; browser shows its own "sharing" bar);
- **sending text and files between two Lanterns**;
- **"open this tile and do this" inside Lantern**, through the doors (`Lantern.aiDoors`):
  the helper proposes lines, the person taps Apply, the tile's own Undo stands.

Real OS control needs installed programs (as this file does: SSH + VNC). That belongs, if
anywhere, in a separately downloaded kit tool with per-session consent, not in a tile.
Verdict on the attached file for (A): **not a tile as it stands**; as an idea only (pairing
code). If Adam wants his own Pi-to-laptop tool, it can live outside Lantern after faults
1-6 are mended.

### (B) One strong computer answers everyone's AI on the same network

**Most of this exists today.** `kit/start-lantern.sh share` and `start-lantern.bat share`
set `HOST=0.0.0.0` (sh l.51, bat l.48); llama-server then serves Lantern's page itself
(`--path "$SITE" --host "$HOST" --port 8080 -c 8192`, sh l.331-333, bat l.260) and prints
"Phones on this network: http://<ip>:8080/" (sh l.288-291, bat l.206-211); kiwix-serve
listens on the same host on 8081 (sh l.300). On the phone the page finds the model by itself:
`AI.detect` reads the page's own address (AI_ENGINE, `AI.base`, sameOrigin), and the library
is looked for at `http://<same host>:8081/` for any private-range or `.local` host
(LIBRARY_ENGINE `LIB.defaultEndpoint`). `share` forces the server engine over `auto`
(bat l.66; sh l.80). The Linux kit window has "Share with phones..." with a confirm
(lantern-kit.py l.665, 730-736). The README documents it ("3. Share with phones (classroom)").
The Mac has no button: Terminal `cd kit; ./start-lantern.sh share` (or `35b share`).

What it lacks:
- **No queue a person can see.** llama-server (kit pin b11435) has `-np/--parallel`
  default -1 (auto) and `--kv-unified` "default: enabled if number of slots is auto"; it
  holds requests beyond its slots as "deferred" (`llamacpp:requests_deferred` in `/metrics`,
  only with `--metrics`) and answers them in turn; HTTP timeout 3600 s (`-to`). Read from
  llama.cpp's `tools/server/README.md` at tag b11435 (fetched 2026-12-14). Nobody waiting
  learns their place, there is no fairness between devices (FIFO by arrival; one device's
  bench run blocks a class), and no limit.
- **Context is shared**: `-c 8192` with a unified KV across auto slots is the whole pool for
  all concurrent askers (`--kv-unified-per-slot N` exists in b11435 to size it per slot).
  What happens when it fills, and how many slots "auto" makes, must be measured on the build.
- **Nothing guards it**: no `--api-key`, CORS default `*` (README l.196), `/slots` on by
  default. Anyone on the Wi-Fi can use the AI and see its load. Prompts and replies cross
  the LAN in plain HTTP.
- **The phone's documents are stored per origin**: `http://192.168.1.20:8080` and
  `http://192.168.1.21:8080` are different origins, so if the Mac's address changes the
  phone's saved work seems gone. A fixed address (router reservation) or the Mac's Bonjour
  name (`<name>.local`, `scutil --get LocalHostName`) should be the one address used.
  Whether Adam's phone resolves `.local` is a thing only his phone can show (iOS does;
  Android varies).
- **http on the LAN is not a secure context**: on the phone no service worker (no offline
  copy of the page from the Mac), no WebGPU, no getDisplayMedia. Fine for a thin client.
- **Sleep**: nothing keeps the Mac awake in `share` (the Go starter has `caffeinate`,
  tools/starter/sys_unix.go l.92-112; start-lantern.sh does not). A phone that locks while
  waiting aborts its fetch; the server may keep computing the abandoned answer.

Ways to build it:

(i) **llama-server on the LAN serving the page (exists).** Strong computer: the kit, started
with `share`. Weak device: any browser; open one address. Works on phones and tablets. Steps
for a school: plug the stick into the Mac, Terminal `./start-lantern.sh share` (allow the
macOS firewall prompt), read the printed address, students type it (or scan a QR, below).
Breaks: address changes; Mac sleeps; one long request blocks others; no key. Exposed: the
AI API and static page on 8080, the library on 8081, Lantern Watch stays on 127.0.0.1.
Mixed content/CORS: none when the device opens the Mac's own address (same origin). A page
opened from `file://` or from another origin calling `http://mac:8080` works only because
CORS is `*` today; an HTTPS page cannot call it (mixed content). So: always open the host's
address, never point a file page at it.

(ii) **The Mac's Lantern page with the built-in WebGPU engine as host, devices by WebRTC.**
With no server, signalling is copy-paste or QR of an SDP offer and answer per device, both
ways (a phone must scan the host's QR and the host must scan the phone's): unworkable for a
class. The host page must stay open and in the foreground (background tabs are throttled),
its engine is limited to what the GPU buffer limits allow (unmeasured on a Mac), and if a
server exists for signalling it could serve the AI directly. The attached file contributes
nothing to this (it has no WebRTC). Not recommended.

(iii) **A front door with a real queue**: a small program on the strong computer in front
of llama-server (llama-server moved to 127.0.0.1:8090), serving the page, holding a FIFO per
device with round-robin across devices, a position endpoint ("3 ahead of you"), a teacher's
limits, a join code, `caffeinate`. Lantern already has this program's skeleton: the Go
starter `tools/starter/main.go` (36,551 bytes) already serves the site and reverse-proxies the
API to the engine on 8090 (`proxy`, l.1106-1128), guards Host and Origin (`ownHost`,
`ownOrigin`, l.1052-1065), keeps the computer awake, and is built for every OS by
`.github/workflows/lantern-starter.yml`. Best long-term design; it is a network-listening
program and needs Adam's yes and a Mac test.

Finding the host: (1) the address the start window prints (exists); (2) a QR code of that
address shown on the host's Lantern page (the page cannot learn its own LAN address; the
start script must pass it in the URL it opens, e.g. `&share=http://192.168.1.20:8080/`);
(3) `<name>.local` from the Mac (Bonjour, on by default on macOS).

The queue, as it should be:
- Lives on the strong computer (one truth); in (i) it is llama-server's own, seen only as
  counts; in (iii) the front door's, with places.
- A waiting person sees: "The shared computer is answering 2 others; about 3 asks are
  waiting before yours" (from `/metrics` in (i), counted, never invented), then "Answering
  you now". In (iii): "3 ahead of you", exact.
- Fairness: one at a time per device; round-robin across devices (iii).
- Teacher limits (iii): pause new asks; most waiting per device (1); longest answer
  (max_tokens cap); bench runs only from the host.
- Host asleep or gone: the device says "The shared computer does not answer: it may be
  asleep or switched off. Ask whoever runs it." and keeps the question text so it can be
  sent again; nothing is lost. The host start keeps the computer awake while sharing.

## 5. Recommendation

Lantern-Remote.html: **not a tile, as it stands or in part**; keep the pairing-code idea for
later. Aim (B) is the real work, and it is mostly built: make the existing `share` mode
visible, safe and comfortable, then add a real queue.

Design in five lines:
1. The strong computer runs the kit's server in `share` mode; devices open its one address.
2. The start script keeps it awake, sizes slots and context for sharing, turns on aggregate
   `/metrics` and off `/slots`, and hands the page its LAN address.
3. The host's AI tile shows that address as text and a QR code, with a plain warning.
4. Every device's page shows its place in the queue from the host's own counts, and says
   plainly when the host is asleep, keeping the question.
5. Later, with Adam's yes: a join code, then the Go starter as a front door with per-device
   queue and a teacher's limits.

### Orders (foreman shape)

**R1. What a waiting person sees** (useful alone; no network change; tonight).
- Goal: when the AI that answers is a server, a call that does not start answering within
  1.5 s shows, in the place Chat/Assist show the wait, one line from the server's counts
  (`/metrics`: `llamacpp:requests_processing`, `llamacpp:requests_deferred`; polled every
  2 s while the call runs, never otherwise): "The shared computer is answering N others;
  about M asks are waiting before yours." A failed call whose fetch threw while the page was
  hidden says "Your question was dropped when the screen went off; send it again." A fetch
  that cannot connect says "The shared computer does not answer: it may be asleep or off."
  With no `/metrics` (404) it says nothing new. Exposes `Lantern.aiQueue = {state(),
  onChange(fn)}`; state `{known, processing, waiting, at}`.
- Owns: new module **AI_QUEUE_VIEW** (Depends AI_ENGINE; extends Lantern.ai by wrapping
  `AI.callServer` the way AI_WEBGPU_ROUTE extends Lantern.ai; under 10,000 characters; ES5).
- Must not change: AI_ENGINE (14,934 chars), AI_SERVER_WAIT, the request body, timings,
  retries; the bench's figures (polling must not run during `lanternBench` unless the call
  takes over 1.5 s, and must not add to the request's measured time).
- Acceptance (the lead writes first): a stand-in server (Python, 60 lines) serving `site/`,
  `/v1/models`, `/health`, `/metrics` with configurable counts, and
  `/v1/chat/completions` that waits 4 s. In a headless page from that server:
  `Lantern.aiQueue.state()` after 2.5 s of a call equals `{known:true, processing:2,
  waiting:3}` for counts 2/3; the wait text contains "about 3 asks"; with `/metrics` 404,
  `state().known === false` and no line; stand-in stopped mid-call gives the "does not
  answer" line; a reply under 1.5 s causes zero `/metrics` requests (count them on the
  stand-in). `npm test` all pass.
- Reviewer: yes (it reads server output and changes what a person is told).

**R2. Share mode, sized, awake and announced** (kit; tonight; changes only the opt-in `share`
path).
- Goal: with `share`, start-lantern.sh and .bat add `--metrics --no-slots`, an explicit
  `-np` (4 when the model is 35B-A3B tier, else 2; `LANTERN_SHARE_SLOTS` overrides) and
  context per slot of 8192 (`-c` = 8192 x np); on a Mac run `caffeinate -i -w <server pid>`;
  print the Mac's `<LocalHostName>.local:8080` beside the IP lines; add
  `&share=<first address>` to the URL the start opens. Never `--tools`, `--agent`, `--props`,
  `--ui-mcp-proxy`. Without `share` nothing changes (argv byte-identical).
- Owns: `kit/start-lantern.sh` (20,516 bytes), `kit/start-lantern.bat` (23,388 bytes;
  careful: bat l.202 says a later window reads this file "on from byte 10496": any change
  above that line must keep the byte count, by the `rem` line it names).
- Must not change: the non-share argv, engine choice rules, ONE_STARTER_SPEC behaviour, the
  library's 127.0.0.1 path of the built-in starter.
- Acceptance: extend the fake-llama-server pattern of `tests/one_starter_kit.py`: argv for
  no word equals today's; argv for `share` contains `--host 0.0.0.0 --metrics --no-slots
  -np 2 -c 16384` (and `-np 4 -c 32768` with `LANTERN_MEM_MB=64000` and a 35B file); a
  stand-in `caffeinate` on PATH with `uname` faked as Darwin records `-i -w <pid>`; the
  opened URL contains `&share=http://`. Windows .bat: byte offset 10496 still starts the
  named line (an existing test, or `python3 -c` reading the file). Memory with np 4 and the
  35B: only Adam's Mac can show it.
- Reviewer: yes (configures a network listener).

**R3. The host's join card: address and QR** (tonight; page only).
- Goal: in the AI tile, a section "Share this computer's AI" that, when the page was opened
  with `share=` (R2) and is on 127.0.0.1, shows the address in large type and as a QR code,
  with the lines: "Anyone on this Wi-Fi can use this AI while this window is open. Questions
  and answers cross the network unencrypted: do not type names or medical details." When not
  sharing it says how to start sharing on this OS (`start-lantern share`), nothing more.
- Owns: new **QR_ENCODE** (pure byte-mode QR encoder, versions 1-10, level M, Reed-Solomon,
  masks; Lantern's own code, under 10,000 chars; `Lantern.qr.matrix(text) -> bool[][]`) and
  new **SHARE_CARD** (an `Lantern.aiPanels` section; Depends AI_APP, QR_ENCODE).
- Must not change: AI_APP, ENGINE_SWITCH, the panel order of others.
- Acceptance: `Lantern.qr.matrix` for three fixed strings equals matrices produced by a
  reference encoder (Python `segno` or `qrcode` if present in the session; else three
  matrices the lead generates once and keeps in `tests/fixtures/qr_vectors.json`, checked
  by decoding with `zbarimg` if present); the card shows for `?share=http://192.168.1.20:8080/`
  and not without it; the address text is the same string as the QR's content.
- Reviewer: yes for QR_ENCODE (a reader of it on a phone is the real check; a wrong QR
  sends people nowhere).

**R4. A join code** (after Adam's yes; not tonight). R2 starts llama-server with
`--api-key-file` holding a fresh random code each share start; the QR carries
`#join=<code>`; the page keeps it per origin and sends `Authorization: Bearer`. First check
on b11435 whether static files under `--path` are served without the key (if not, the phone
cannot load the page and this waits for R5). Owns AI_ENGINE's header (needs a hook, not an
edit: a `Lantern.ai.headers` hook added by the AI_ENGINE owner), the two kit scripts.
Reviewer: yes.

**R5. The front door** (Adam's yes and a Mac test; not tonight). `tools/starter` gains
`--share`: listens on the LAN, llama-server on 127.0.0.1:8090 behind it, FIFO per device,
round-robin across devices, `/lantern-hub/queue` with exact places, teacher limits (pause,
one waiting per device, max_tokens cap), join code, Host guard extended to the LAN name.
R1's view reads the places when present. Reviewer: yes, and a second.

**R6. Lantern to Lantern help** (later): send text/file to another Lantern through the host;
a view-only screen share for teaching (WebRTC, signalled through the host, only from a page
in a secure context); "do this in that tile" through the doors with the person's Apply.

What tonight can test: R1 and R3 fully in headless Chromium and Node with stand-ins; R2's
argv and printed lines with a fake llama-server. Only Adam's Mac and a phone can show: the
macOS firewall prompt; real speed and memory of the 35B with 2-4 askers; what the server
does when the shared context fills; `.local` on his phone; the phone locking mid-wait; the QR
read by a real camera.

### Questions for Adam (before anything new listens on a network)

1. A Lantern computer sharing its AI on a school or hospital Wi-Fi: (a) as `share` does
   today, anyone on the Wi-Fi may use it; or (b) a join code each device enters once (from
   the QR). The code travels unencrypted, so it keeps out passers-by, not a determined
   person on the same Wi-Fi. Which is the default?
2. Should sharing ever be on without a person choosing it at start? (Recommended: never.)
3. A teacher's limits: which ones matter (pause, one waiting per device, short answers)?
4. A model larger than the 35B for the Mac: which file? (The kit's largest is 35B-A3B;
   `MODEL=` takes any.)
5. Who wrote Lantern-Remote.html, and is it wanted as its own Pi-to-laptop tool outside
   Lantern?
6. The front door (R5) is a program listening on the network: yes or no.

### Do not do this

- Do not make Lantern-Remote.html a tile or have Lantern hand out its scripts: they install
  password-less VNC as a Windows SYSTEM service, keep a silent always-on reverse tunnel with
  no per-session consent, scan the network, and teach paste-and-run.
- Do not turn on llama-server's `--tools`, `--agent`, `--props` or `--ui-mcp-proxy` in
  share mode (its README: "do not enable in untrusted environments"; file read/write over
  the API).
- Do not bind to 0.0.0.0 unless the person chose `share`.
- Do not run the built-in engine and the server together to "host" (CLAUDE.md, one engine
  at a time); do not build the WebRTC-hosted AI (ii) first.
- Do not point a page opened from a file at another computer's server: open the host's
  own address (one origin, one place the phone's work is kept).
