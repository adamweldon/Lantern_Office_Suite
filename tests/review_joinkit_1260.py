#!/usr/bin/env python3
"""review_joinkit_1260.py -- reviewer "joinkit" (2026-12-16), replayed: the join code in kit/start-lantern.sh,
kit/start-lantern.bat and kit/README.txt. Written by someone who did not write the change. The reviewer's harness, fakes
and cases are in tests/fixtures/review_1260_joinkit/ (h.py: a fake llama-server that records argv, environment and the
key file; edges.py, signals.py; compare_cases.json made by compare.py; inputs.json; codes.py; findings on the candidate
in FINDINGS.md). The script without share is compared with 1.24.59's, taken from git (lantern-1.24.59 or
origin/lantern-1.24.59).

Usage, from the repository root:
  python3 tests/review_joinkit_1260.py [repo] [--codes N | --full]
    N share starts check the code (default 300; --full is the reviewer's 2,400), then 78 starts in odd surroundings,
    36 stops by signal (dash and bash), 60 starts without share against 1.24.59, and the .bat read as text.
Prints one line per wrong case ("WRONG: ..."), "OWED: ..." for the two cases known and owed, and ends with
ALL JOINKIT REVIEW CHECKS PASS only when none is wrong (exit 1 otherwise).
SIGINT must not be ignored by the caller (do not start it with '&' from a non-interactive shell): the signal cases reset
it for the script they start, but a shell ignoring INT on entry cannot trap it."""
import os, sys, json, re, signal, collections, shutil, subprocess, tempfile, random

TESTS = os.path.dirname(os.path.abspath(__file__))
FIX = os.path.join(TESTS, "fixtures", "review_1260_joinkit")
args = [a for a in sys.argv[1:] if not a.startswith("--")]
if "--codes" in sys.argv: args = [a for a in args if a != sys.argv[sys.argv.index("--codes") + 1]]
repo = os.path.abspath(args[0] if args else os.path.dirname(TESTS))
N = 300   # the reviewer's full count is 2,400 (--full); 300 keeps the run under ten minutes (the lead's ruling, 2026-12-17)
if "--full" in sys.argv: N = 2400
if "--codes" in sys.argv: N = int(sys.argv[sys.argv.index("--codes") + 1])

WORK = tempfile.mkdtemp(prefix="review_joinkit_1260.")
os.environ["JOINKIT_WORK"] = WORK
shutil.copytree(os.path.join(FIX, "fakebin"), os.path.join(WORK, "fakebin"))
for n in os.listdir(os.path.join(WORK, "fakebin")): os.chmod(os.path.join(WORK, "fakebin", n), 0o755)
os.makedirs(os.path.join(WORK, "runs"))
sys.argv = sys.argv[:1]   # edges.py and signals.py read their own arguments at import
sys.path.insert(0, FIX)
sys.dont_write_bytecode = True   # nothing written beside the fixtures
import h, edges, signals

SH = os.path.join(repo, "kit", "start-lantern.sh"); BAT = os.path.join(repo, "kit", "start-lantern.bat")
wrong = 0
def bad(msg):
    global wrong; wrong += 1; print("WRONG:", msg, flush=True)
def owed(msg):
    print("OWED:", msg, flush=True)

def git_old(path):
    for rp in (repo, os.path.dirname(TESTS)):
        for ref in ("lantern-1.24.59", "origin/lantern-1.24.59"):
            r = subprocess.run(["git", "-C", rp, "show", ref + ":" + path], stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=30)
            if r.returncode == 0 and r.stdout: return r.stdout
    return b""

def finish():
    subprocess.run(["pkill", "-9", "-f", WORK + "/runs/"])
    shutil.rmtree(WORK, True)
    if wrong == 0: print("ALL JOINKIT REVIEW CHECKS PASS"); sys.exit(0)
    print("%d wrong" % wrong); sys.exit(1)

OLD_BYTES = git_old("kit/start-lantern.sh")
if not OLD_BYTES.startswith(b"#!"):
    bad("1.24.59 is not in git here (lantern-1.24.59 or origin/lantern-1.24.59): fetch it (git fetch origin lantern-1.24.59) to compare with it")
    finish()
OLD = os.path.join(WORK, "old.sh")
open(OLD, "wb").write(OLD_BYTES)

try:
    # 1. the code: N share starts (dash and bash), length, alphabet, printed = key file, chi-square per position, repeats
    A = "ABCDEFGHJKMNPQRSTVWXYZ23456789"
    root = h.make_root(SH); codes = []
    for i in range(N):
        r = h.run(root, ["share"], {"FAKE_MODE": "die", "NO_BROWSER": "1"}, shell="dash" if i % 4 else "bash")
        kc = (r["server"] or {}).get("keycontent", "")
        m = re.findall(r"Join code for phones and tablets: (\S+) \(a new one", r["out"])
        if not (kc.endswith("\n") and len(kc) == 9 and all(c in A for c in kc[:8]) and m == [kc[:4] + "-" + kc[4:8]]):
            bad("code run %d: key %r printed %r" % (i, kc, m)); continue
        codes.append(kc[:8])
    for p in range(8):
        c = collections.Counter(x[p] for x in codes); e = len(codes) / 30.0
        chi = sum((c.get(a, 0) - e) ** 2 / e for a in A)
        if not (9.0 < chi < 62.0): bad("code position %d chi-square %.1f outside 9..62 (29 df)" % (p, chi))
    if len(set(codes)) != len(codes): bad("a code repeated in %d starts" % len(codes))

    # 2. share starts in odd surroundings (inputs.json "edges")
    edges.NEW = SH
    for c in edges.cases():
        w, r = edges.go(c)
        if w: bad("edge %s: %s" % (c[0], "; ".join(w)))

    # 3. stops at each stage by each signal (inputs.json "signals"): no key file left, no server left
    signals.NEW = SH; signals.ARGS = ["share"]
    for shell in ("dash", "bash"):
        for stage in ("before-server", "loading", "running"):
            for sig, tg in ((signal.SIGINT, "group"), (signal.SIGTERM, "shell"), (signal.SIGTERM, "group"), (signal.SIGHUP, "group"), (signal.SIGHUP, "shell")):
                x = signals.one(shell, stage, sig, tg)
                if x["key_left"] or not x["reached"] or x["rc"] == "hung":
                    bad("signal %s %s %s to %s: key left %r, rc %r" % (shell, stage, x["sig"], tg, x["key_left"], x["rc"]))
        for stage in ("dies-running", "dies-at-once"):
            x = signals.one(shell, stage, None, None)
            if x["key_left"]: bad("signal %s %s: key left %r" % (shell, stage, x["key_left"]))
        x = signals.one(shell, "loading-deaf", signal.SIGTERM, "group")
        if x["key_left"]: bad("signal %s kit-window stop (TERM, 5 s, KILL) while a deaf server loads: key left" % shell)

    # 4. without share: the same as 1.24.59 (a seeded sample of compare.py's combinations)
    random.seed(5)
    cases = json.load(open(os.path.join(FIX, "compare_cases.json")))
    sample = random.sample(cases, min(60, len(cases)))
    roots = {}
    for a, env, o in sample:
        k = (o["mmproj"], o["library"])
        if k not in roots:
            roots[k] = (h.make_root(OLD, mmproj=k[0], library=k[1]), h.make_root(SH, mmproj=k[0], library=k[1]))
            for rt in roots[k]: open(os.path.join(rt, "Lantern_Office_Suite.html"), "w").close()
        res = []
        for rt in roots[k]:
            e = dict(env); e["FAKE_MODE"] = o["mode"]; e["FAKE_RUN"] = "0.3"
            r = h.run(rt, a, e, shell=o["shell"]); rec = {x: r[x] for x in ("rc", "out", "err", "open", "kiwix")}
            rec["argv"] = (r["server"] or {}).get("argv")
            res.append(json.loads(re.sub(r"kill [0-9]+", "kill PID", json.dumps(rec).replace(rt, "ROOT"))))
        if res[0] != res[1]: bad("no share %r %r differs from 1.24.59" % (a, env))
    subprocess.run(["pkill", "-f", WORK + "/runs/.*/kiwix-serve"])

    # 5. the .bat, read as text
    raw = open(BAT, "rb").read()
    if any(b > 127 for b in raw): bad(".bat has non-ASCII bytes")
    if raw.count(b"\n") != raw.count(b"\r\n"): bad(".bat has a line end that is not CRLF")
    L = raw.decode("ascii", "replace").split("\r\n")
    t = "\n".join(L)
    fe = [l for l in L if "RandomNumberGenerator" in l and l.lstrip().lower().startswith("for /f")]
    if len(fe) != 1 or "-lt 240" not in fe[0] or "%% 30" not in fe[0] or "!" in fe[0] or "2^>nul" not in fe[0]:
        bad(".bat code line: byte under 240, %% 30, no !, 2^>nul")
    else:
        q = False
        for i, ch in enumerate(fe[0]):
            if ch == '"': q = not q
            elif ch in "&|<>" and not q and fe[0][i - 1] != "^": bad(".bat code line: unquoted %r" % ch)
    kl = [l for l in L if "--api-key-file" in l]
    for l in kl:
        m = re.search(r'set "CTXARGS=(.*)"$', l)
        if m and '"%TEMP%' in l:
            # quote state where %TEMP% is expanded: an even count of quotes before it means cmd sees it unquoted
            before = l[:l.index("%TEMP%")]
            if before.count('"') % 2 == 0:
                bad(".bat %TEMP% in the --api-key-file set is outside cmd's quotes (a TEMP with & ^ or ! breaks the line): " + l.strip())
    # known and owed, printed and not counted (the lead's ruling, 2026-12-17): removing the file needs lines outside
    # :share_prep, and a Windows computer to try them
    if not re.search(r'del [^\r\n]*lantern-join\.txt', t):
        owed(".bat never removes %TEMP%\\lantern-join.txt: the last code stays on disk after the server ends")
    # known and owed, printed and not counted (the lead's ruling, 2026-12-17): those bytes are held as 1.24.59's by
    # older replays
    i_ph = t.find("echo Phones on this network"); i_call = t.find("call :share_prep")
    if 0 <= i_ph < i_call:
        owed(".bat prints 'Phones on this network' addresses before it knows a code can be made; with no code it then starts on 127.0.0.1 after printing them")

    print("inputs: %d code starts, %d edge cases, %d signal cases, %d no-share comparisons, .bat read" % (N, len(edges.cases()), 36, len(sample)))
except Exception as ex:
    import traceback; traceback.print_exc()
    bad("the replay itself failed: %r" % ex)
finish()
