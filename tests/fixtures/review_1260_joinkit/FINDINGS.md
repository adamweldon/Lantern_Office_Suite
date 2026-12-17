# joinkit: review of the join code in kit/start-lantern.sh, kit/start-lantern.bat, kit/README.txt

Candidate: review/repo (1.24.59 + wave 1). Base for "without share": `origin/lantern-1.24.59` (old.sh, old.bat here).
Harness: my own (h.py, fakebin/: a fake llama-server that records argv, environment, cwd and the key file's content, mode
and owner; fake curl, xdg-open, hostname, date, kiwix-serve). PATH inside = fakes, then /usr/bin:/bin.
Shells: dash 0.5 (/usr/bin/dash) and bash 5 (/usr/local/bin/bash). Replay: `python3 replay.py <repo> [--codes N]`.

## Counts

| set | inputs | wrong (harmful) | notes |
|---|---|---|---|
| code: share starts | 2,400 (+300 in the replay) | 0 | 8 chars, alphabet, printed = key file, 0600, nothing left; chi-square per position 22.7..40.2 (29 df), all positions 28.9, adjacent pairs 917 (899 df); 0 repeats |
| share starts in odd surroundings (edges.py) | 78 | 2 | every model word x mmproj x library, MODEL=, auto, IPs, ports, umask 000, HOME unset, TMPDIR odd names, no od/awk/mktemp, no /dev/urandom (2, by unshare) |
| stops by signal (signals.py) | 36 (+ 22 without share) | 14 (7 per run, dash only, +1 per shell for SIGKILL) | see 3 |
| without share vs 1.24.59 | 500 combos (240 seed 7, 260 seed 11) + 22 signal cases | 0 | 7 apparent diffs in seed 7 were the kiwix PID in the builtin path's message (harness; normalised) |
| .bat read | 5 checks | 3 | see 4 |

## 1. Share starts with no key: none found

Every share path that starts the server had `--api-key-file` (both server lines; 5 model words, mmproj or not, library or
not, MODEL=, auto share, share twice, any IPs, ports 0/08080/70000/9000, slots). No share start reached the server
without a readable key file: no od, no awk, no mktemp, /dev/urandom empty or unreadable, TMPDIR missing, read-only
(/proc/1) or a file: the refusal line, exit 1, no server. The .bat's fall-back (no code) sets HOST=127.0.0.1 before both
the kiwix line (`!HOST!`) and the server line (`%HOST%`, parsed later): truly on this computer only (by reading).
Pre-existing, not new: under share, kiwix-serve (the library) listens on 0.0.0.0 with no key, in both scripts.

## 2. Secrecy

- WRONG (spec admits it, but its own reason forbids it): the code is on the browser opener's command line. Run as user
  `nobody` on this computer, `ps -eo args -ww` showed `...&engine=server&share=http://192.168.1.20:8080/#join=BCNZJK37`
  (the xdg-open process). On Linux any local user can read every process's argv (/proc/*/cmdline, no hidepid here);
  a browser started by that URL keeps it in its own argv for its whole life (Firefox/Chromium first instance; from
  memory). macOS `ps` shows other users' arguments too (from memory, not tried). Windows: powershell.exe's
  `-Command "...!SHAREQ!"` holds it for up to 30 s, then the browser; other standard users cannot read another user's
  command lines without admin rights (from memory, not read). The spec (section 5) prescribes `URL="$URL$SHAREQ#join=$CODE"`
  for `open`/`xdg-open`, while giving "an argv is readable by every user of the computer through ps" as the reason to
  keep it off the server's. The server's argv holds only the file path (checked as nobody).
- WRONG: `CODE` exported in the caller's environment (any value) -> the script's `CODE=$(...)` keeps the export, and
  the live join code is in the environment of llama-server, kiwix-serve, the watcher, systemd-inhibit and the browser.
  /proc/<pid>/environ is owner-only, so other users cannot read it; children (and anything they log) can.
- Key file: mktemp, 0600, random name, owner only (nobody: Permission denied); umask 000 before the script: still 0600;
  a planted symlink cannot meet a mktemp name. Printed once (`ABCD-EFGH`), and on stderr only in `@@URL` under LANTERN_UI.
- The .bat's `%TEMP%\lantern-join.txt` is one fixed name in the user's own Temp (per-user ACL, from memory) and is
  never removed (see 4).

## 3. Key file left behind (.sh)

- WRONG x6 (dash, which is `sh` on Debian/Ubuntu and what the kit window runs): SIGHUP (the terminal window closed,
  which the script itself names as the way to stop: "closing it stops Lantern's AI") before the server, while it
  loads, while it runs, to the group or the shell: `lantern-join.XXXXXX` left in TMPDIR every time. dash does not run
  the EXIT trap on an untrapped HUP; bash did (0 left). Neither trap names HUP.
- WRONG x2 (dash and bash): the kit window's stop (TERM to the group; KILL after its wait) when the server does not end
  at once on TERM (a model still being read): the trap's `wait` blocks, KILL comes, the file stays.
- WRONG: TMPDIR relative (`TMPDIR=reltmp`): mktemp gives a relative path, the script then `cd`s to the engine folder,
  so `--api-key-file reltmp/lantern-join.X` names a file that is not there (llama-server should refuse to start: fails
  closed, from the spec's arg.cpp reading) and the trap's `rm -f` misses: the file is left in the first folder.
- ok: normal end, server dies by itself (at once or later), Ctrl+C and TERM at every stage, both shells.
- All left files are 0600 and hold a code that is dead once the server is gone.

## 4. The .bat, read (no Windows here; PowerShell not installed; ss64.com's FOR /F page was blocked, so all cmd rules below are from memory, not read)

- CRLF on all 475 lines, ASCII only; bytes 0..14199 identical to 1.24.59 (offsets 10496 and 14126 safe).
- The for /f line: `%%` -> `%` (PowerShell's modulo), `2^>nul` right, every `)` `&` `<` `>` inside the double-quoted
  -Command, no `!`, inner single quotes allowed (from memory). Bias: a byte kept only when `-lt 240`, 240 = 8 x 30: none.
  JOIN cleared first (`set "JOIN="`), length checked 8 exactly. A failure in PowerShell (no TEMP, Constrained Language,
  locked file) prints nothing -> fall-back.
- WRONG (availability, fails closed): `set "CTXARGS=!CTXARGS! --api-key-file "%TEMP%\lantern-join.txt""`: the inner
  quote closes cmd's quoting, so %TEMP% is expanded OUTSIDE quotes. A TEMP holding `&` splits the line (the rest runs as
  a command), `^` is eaten, `!` is eaten by delayed expansion: the path given to the server is wrong and it will not
  start (PowerShell wrote the file at the true path). Spaces and parentheses are fine (line not in a block).
- WRONG: `%TEMP%\lantern-join.txt` is never deleted (not after the server line, not on any exit path): the last code
  stays on disk. The spec only says "written afresh at each share start".
- WRONG (minor): "Phones on this network: http://<ip>:<port>/" is printed before `call :share_prep`; with no code the
  window then says it starts for this computer only. The .sh does the same before its refusal (and sends `@@PHONE`
  to the kit window).
- The fall-back itself is right: HOST=127.0.0.1, CTXARGS=-c 8192, SHAREQ empty, no join line.

## 5. README.txt

Two sentences, accurate for the AI. Not said: the library (kiwix, 0.0.0.0) stays open without the code (pre-existing).

## Not tried

A real llama-server (b11435) reading the file (the fake reads it; relative-path and missing-file behaviour is from the
spec's reading, not run); macOS (`open`, `scutil`, bash 3.2 as sh); Windows, PowerShell, cmd; a real terminal close
(SIGHUP sent by hand instead); Linux with hidepid.

## Replay on the candidate

`python3 replay.py ../../repo --codes 300` (run in the foreground; a caller that ignores SIGINT makes the Ctrl+C cases meaningless): 13 wrong = 2 edges (relative TMPDIR, CODE exported) + 8 signals (6 dash HUP, 2 kit-window KILL) + 3 .bat. An earlier run of signals.py started with `&` showed 2 "hung" Ctrl+C cases: the harness, not the script (SIGINT ignored on entry cannot be trapped); with SIGINT reset they pass.
