# Order k1: the start scripts make a join code each time they share (job of 2026-12-16)

Worked outside the foreman (kit files are not page modules). One worker, Opus. Do not start agents of your own; do not
commit, push or touch git; do not run the whole `npm test`.

## Read first

- `agent/orders/2026-12-16-join/spec.md`: section 0 (what llama-server b11435 does with a key, read and tried),
  section 1 (the code: 8 of `ABCDEFGHJKMNPQRSTVWXYZ23456789`, shown `ABCD-EFGH`; the link `#join=<code>` last in the
  address), section 5 (this order), section 8 (what a keyed server costs).
- `CLAUDE.md`, "Build and gates" (ASCII, CRLF in the .bat).
- `kit/start-lantern.sh` around the share block (from `SHAREQ=""; NP=2` to its `fi`), the share server lines, the
  `trap` line and the `URL="$URL$SHAREQ"` line; `kit/start-lantern.bat`'s `:share_prep` (the only part of it you
  change); `kit/README.txt`'s share section.

## Owns

`kit/start-lantern.sh`, `kit/start-lantern.bat`, `kit/README.txt`. Nothing else. Tests are the lead's: if one is
wrong, say so in your report with the line; do not edit it.

## Goal (spec section 5, in short)

Only with the word `share`:
- `.sh`: inside the share block, before anything listens, draw the code from `od -An -tu1 -N64 /dev/urandom`
  (bytes of 240 and up skipped; byte mod 30 into the alphabet); fewer than 8 drawn (no `/dev/urandom`, `od` fails):
  print exactly
  `Lantern could not make a join code on this computer, so it does not share. Start Lantern again without the word share.`
  and exit 1 before any server starts. Write it with `umask 077` into `KEYF=$(mktemp "${TMPDIR:-/tmp}/lantern-join.XXXXXX")`
  as `printf '%s\n' "$CODE"`; add `--api-key-file "$KEYF"` to both share server lines; never `--api-key`; the exit
  trap removes `$KEYF` too. Print, after every "Phones on this network" line (the Mac's `.local` line included), once:
  `Join code for phones and tablets: ABCD-EFGH (a new one each time Lantern starts with share)` (the code is printed
  nowhere else, never without its dash). The opened address becomes `URL="$URL$SHAREQ#join=$CODE"` (also when there
  is no `share=`).
- `.bat`: everything inside `:share_prep` (after the server line: bytes 10496 and 14126 do not move; every byte before
  `:share_prep` stays as in 1.24.59). One `powershell -NoProfile -Command` read by `for /f` draws the code with
  `[Security.Cryptography.RandomNumberGenerator]` (the same alphabet, the same rule: under 240, mod 30; `%` doubled in a
  batch file; no `!` in the command), writes `%TEMP%\lantern-join.txt` with `[IO.File]::WriteAllText(path, code + [char]10)`,
  and prints the code. No code: the .bat cannot stop its caller (`call :share_prep` sits between bytes 10496 and 14126, which must not move), so it does not share: `if not defined JOIN echo Lantern could not make a join code on this computer, so it does not share: it starts for this computer only.`, then `set "HOST=127.0.0.1"`, `set "CTXARGS=-c 8192"` and `exit /b 0` (the server then listens on this computer only, with no key). `set "CTXARGS=!CTXARGS! --api-key-file "%TEMP%\lantern-join.txt""`
  (or the same flag inside the `set "CTXARGS=--metrics ..."` line), in place of today's `if defined SHAREIP set "SHAREQ=&share=...` line (the code drawn before it): `if defined SHAREIP set "SHAREQ=&share=http://!SHAREIP!:%PORT%/#join=!JOIN!"` and `if not defined SHAREIP set "SHAREQ=#join=!JOIN!"` (`!SHAREQ!` stays only inside the browser line's `-Command "..."`), and
  `echo Join code for phones and tablets: !JOIN:~0,4!-!JOIN:~4,4! ^(a new one each time Lantern starts with share^)`.
  CRLF and ASCII. It cannot be run here: read as text. Whether `Start-Process` keeps the `#join=` part when it hands an
  http address to the default browser is not known (Adam's Windows laptop): say so in your report.
- `kit/README.txt`: in its share section, two plain sentences: each start with share makes a new join code; a phone
  scans the code on Lantern's page on the sharing computer, or types the code its start window prints.

**Without the word `share` both scripts stay byte for byte as 1.24.59 in what they do:** the same server argv, every
printed line, the same address opened, no file made (`tests/share_kit.py` part A and `tests/join_kit.py` part N hold it).

## The checks you must pass (run them in a scratch copy of the repository with your files over `kit/`)

- `python3 tests/join_kit.py <scratch root>` ends `ALL JOIN KIT CHECKS PASS` (53 checks; on 1.24.59: 22 fail, 21 pass). It
  runs your script under `sh` and `bash` with a stand-in llama-server that records the key file's mode and bytes as it
  found them.
- `python3 tests/share_kit.py <scratch root>` ends `ALL SHARE KIT CHECKS PASS`, after the lead's mends
  (`test-mends.md`: its parts C, D, E learn the `#join=` at the end and the key file; part A is unchanged).
- The two review replays, after the lead's mends: `python3 tests/review_share_kit_1258.py` and
  `python3 tests/review2_share_kit_1258.py` (they read `kit/` from the repository they sit in: run them in a scratch
  `git clone --shared` of the repository with your files copied over `kit/`, and the `origin/lantern-*` refs fetched).
- `tests/one_starter_kit.py`, `tests/starter_browser_kit.py` still pass (the .bat's byte offsets).

## What a reviewer who did not write it will try

The code in `ps` output or anywhere in the argv; a TMPDIR with spaces, with a quote; dash and bash; the 1.24.58 cases
of addresses and ports (`share_kit.py` parts C and D); the code printed and the code in the file differing by a CR or a
space; the trap when the script is stopped with Ctrl+C before the server answers; the .bat's `for /f` with `%` and `!`;
a second start while the first still runs.

## Report back

PASS or not, with the last line of each check; anything wrong in the spec or a test (say it, do not work round it).
