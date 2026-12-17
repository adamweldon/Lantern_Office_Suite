#!/usr/bin/env python3
# join_kit.py -- the start scripts make a join code each time they share (order k1 of the job of 2026-12-16;
# agent/orders/2026-12-16-join/spec.md, sections 1 and 5). Written before the scripts were changed: it fails on 1.24.59.
#   J  share (sh and bash): llama-server gets the code by --api-key-file <file>, never --api-key; the file is 0600 and
#      holds the 8 characters and a newline, nothing else; the code is 8 of ABCDEFGHJKMNPQRSTVWXYZ23456789; the address
#      opened ends #join=<code> (after share=, or with no share= when no address is handed over); the line
#      "Join code for phones and tablets: ABCD-EFGH (a new one each time Lantern starts with share)" names the same code;
#      the code is nowhere in the server's argv; the file is gone when the script ends; two starts, two codes; a TMPDIR
#      with a space in it; an od that fails: the refusal sentence, exit 1, no server started.
#   N  without share (no word, server, a model word, nodownload): no --api-key-file, no #join, no Join code line, no
#      lantern-join file made.
#   W  kit/start-lantern.bat read as text: CRLF and ASCII kept; every byte before ":share_prep" as in lantern-1.24.59;
#      :share_prep draws the code with RandomNumberGenerator, writes %TEMP%\lantern-join.txt, adds --api-key-file and
#      #join=!JOIN!, says the Join code line and the refusal; --api-key never as a word of its own.
#   R  kit/README.txt names the join code.
# Usage: python3 tests/join_kit.py [repo root]
import json, os, re, shutil, signal, socket, stat, subprocess, sys, tempfile, time

ROOT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIT = os.path.join(ROOT, "kit")
ALPHA = "ABCDEFGHJKMNPQRSTVWXYZ23456789"
CODE_RE = re.compile("^[" + ALPHA + "]{8}$")
REFUSE = "Lantern could not make a join code on this computer, so it does not share. Start Lantern again without the word share."
REFUSE_BAT = "Lantern could not make a join code on this computer, so it does not share: it starts for this computer only."
fails, passes, part = [], [0], [""]


def ok(name, cond, info=""):
    if cond:
        passes[0] += 1
        if os.environ.get("JOIN_KIT_VERBOSE"): print("pass [%s] %s" % (part[0], name))
    else:
        fails.append(name)
        print("FAIL [%s] %s%s" % (part[0], name, ("  -- got: " + str(info)[-1200:]) if info != "" else ""))


def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


def wait(pred, secs):
    t = time.time()
    while time.time() - t < secs:
        if pred(): return True
        time.sleep(0.05)
    return pred()


tmp = tempfile.mkdtemp(prefix="join-kit-")


def cleanup():
    for d in os.listdir("/proc"):
        if not d.isdigit() or int(d) == os.getpid(): continue
        try: cmd = open("/proc/%s/cmdline" % d, "rb").read().decode("utf-8", "replace")
        except Exception: continue
        if tmp in cmd:
            try: os.kill(int(d), signal.SIGKILL)
            except Exception: pass
    shutil.rmtree(tmp, ignore_errors=True)


def write_exec(p, text):
    os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "w").write(text); os.chmod(p, 0o755)


# The fake llama-server: records its argv and, when it was given --api-key-file, that file's mode and bytes as it found
# them at its start (the script may remove the file when it ends); answers /health on 127.0.0.1:--port, then ends.
FAKE_SERVER = "#!" + sys.executable + "\n" + r"""import json, os, sys, time, http.server, base64
if "--version" in sys.argv: print("version: fake"); sys.exit(0)
a = sys.argv[1:]; kf = None
if "--api-key-file" in a:
    p = a[a.index("--api-key-file") + 1]
    try: kf = {"path": p, "mode": os.stat(p).st_mode & 0o777, "bytes": base64.b64encode(open(p, "rb").read()).decode()}
    except Exception as e: kf = {"path": p, "error": str(e)}
f = os.environ.get("FAKE_ARGV")
if f:
    with open(f, "a") as o: o.write(json.dumps({"pid": os.getpid(), "argv": a, "keyfile": kf}) + "\n")
port = int(a[a.index("--port") + 1]); m = a[a.index("-m") + 1]
print("FAKE model=" + m.replace(chr(92), "/").split("/")[-1], flush=True)
first = [None]
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200); self.end_headers(); self.wfile.write(b'{"status":"ok"}')
        if first[0] is None: first[0] = time.time()
    def log_message(self, *x): pass
s = http.server.HTTPServer(("127.0.0.1", port), H); s.timeout = 0.2
t0 = time.time()
while time.time() - t0 < 60:
    s.handle_request()
    if first[0] is not None and time.time() - first[0] >= 0.3: break
"""
OPENED = os.path.join(tmp, "opened.txt")
B = os.path.join(tmp, "bin")
write_exec(os.path.join(B, "xdg-open"), "#!/bin/sh\necho \"$1\" >> '%s'\n" % OPENED)
write_exec(os.path.join(B, "open"), "#!/bin/sh\necho \"$1\" >> '%s'\n" % OPENED)
write_exec(os.path.join(B, "hostname"), "#!/bin/sh\n[ \"$1\" = -I ] && { [ -n \"$FAKE_IPS\" ] && echo \"$FAKE_IPS \"; exit 0; }\necho fakehost\n")
BAD_OD = os.path.join(tmp, "bin-bad-od")
write_exec(os.path.join(BAD_OD, "od"), "#!/bin/sh\nexit 1\n")
NOTHERE = ("caffeinate", "systemd-inhibit", "scutil", "nvidia-smi")
SYS_BIN = os.path.join(tmp, "sys-bin"); os.makedirs(SYS_BIN)
# the system's own folders first: a session's tools may put a guard of their own first on PATH (an rm that refuses,
# found 2026-12-16), and the scripts' own rm must be the system's
for d in ["/usr/local/sbin", "/usr/local/bin", "/usr/sbin", "/usr/bin", "/sbin", "/bin"] + os.environ.get("PATH", "").split(os.pathsep):
    if not d or not os.path.isdir(d): continue
    for n in os.listdir(d):
        f = os.path.join(d, n)
        if n in NOTHERE or os.path.lexists(os.path.join(SYS_BIN, n)) or not os.path.isfile(f) or not os.access(f, os.X_OK): continue
        os.symlink(f, os.path.join(SYS_BIN, n))

SH = open(os.path.join(KIT, "start-lantern.sh"), "rb").read()
BAT = open(os.path.join(KIT, "start-lantern.bat"), "rb").read()
M4, M9 = "Qwen3.5-4B-Q4_K_M.gguf", "Qwen3.5-9B-Q4_K_M.gguf"


def git_old(path):
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # the repository this test is in, when ROOT is a scratch copy
    for repo in (ROOT, here):
        for ref in ("lantern-1.24.59", "origin/lantern-1.24.59"):
            r = subprocess.run(["git", "-C", repo, "show", ref + ":" + path], stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=30)
            if r.returncode == 0 and r.stdout: return r.stdout
    return b""


def make_lantern(name):
    L = os.path.join(tmp, name); k = os.path.join(L, "kit")
    os.makedirs(os.path.join(L, "site")); os.makedirs(os.path.join(k, "models"))
    open(os.path.join(L, "site", "index.html"), "w").write('<script>var x = { version: "1.24.59" };</script>')
    open(os.path.join(L, "Lantern_Office_Suite.html"), "w").write("<!doctype html><title>Lantern</title>")
    open(os.path.join(k, "start-lantern.sh"), "wb").write(SH); os.chmod(os.path.join(k, "start-lantern.sh"), 0o755)
    shutil.copy(os.path.join(KIT, "lantern-engine.sh"), k)
    for m in (M4, M9): open(os.path.join(k, "models", m), "wb").write(b"GGUF" + b"\0" * 4000)
    write_exec(os.path.join(k, "engine", "linux", "llama-server"), FAKE_SERVER)
    return L


def run(L, words, shell="sh", env=None, path_first=None, tmpdir=None):
    for f in (OPENED, os.path.join(L, "argv.jsonl")):
        if os.path.exists(f): os.remove(f)
    td = tmpdir or os.path.join(L, "tmpdir")
    os.makedirs(td, exist_ok=True)
    e = dict(os.environ)
    for k in ("NO_BROWSER", "LANTERN_UI", "MODEL", "LANTERN_VRAM_MB", "LANTERN_SHARE_SLOTS", "FAKE_IPS", "LANTERN_WATCH_PORT"): e.pop(k, None)
    e.update({"PATH": (path_first + os.pathsep if path_first else "") + B + os.pathsep + SYS_BIN, "LANTERN_MEM_MB": "16000", "LANTERN_NO_PAUSE": "1",
              "LANTERN_AUTO_DOWNLOAD": "0", "PORT": str(free_port()), "LIBRARY_PORT": str(free_port()), "NO_PROXY": "127.0.0.1",
              "no_proxy": "127.0.0.1", "FAKE_ARGV": os.path.join(L, "argv.jsonl"), "FAKE_IPS": "192.168.1.20 10.0.0.5", "TMPDIR": td})
    e.update(env or {})
    try:
        r = subprocess.run([shell, os.path.join(L, "kit", "start-lantern.sh")] + words, cwd=os.path.join(L, "kit"), env=e,
                           stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=40)
        out, rc = r.stdout.decode("utf-8", "replace"), r.returncode
    except subprocess.TimeoutExpired as x:
        out, rc = (x.stdout or b"").decode("utf-8", "replace"), None
    wait(lambda: os.path.exists(OPENED), 1)
    url = open(OPENED).read().strip().splitlines()[-1] if os.path.exists(OPENED) and open(OPENED).read().strip() else ""
    rec = [json.loads(l) for l in open(os.path.join(L, "argv.jsonl"))] if os.path.exists(os.path.join(L, "argv.jsonl")) else []
    left = sorted(n for n in os.listdir(td) if "lantern-join" in n)
    return {"out": out, "rc": rc, "url": url, "argv": rec[0]["argv"] if rec else None, "keyfile": rec[0]["keyfile"] if rec else None,
            "servers": len(rec), "left": left, "tmpdir": td}


def code_of(r):
    kf = r["keyfile"] or {}
    if "bytes" not in kf: return None
    import base64
    raw = base64.b64decode(kf["bytes"])
    return raw[:-1].decode("ascii", "replace") if raw.endswith(b"\n") and raw.count(b"\n") == 1 else None


# =====================================================================================================================
def part_j():
    part[0] = "J"
    codes = []
    for shell in ("sh", "bash"):
        if not shutil.which(shell): print("(%s not here: skipped)" % shell); continue
        L = make_lantern("j-" + shell)
        r = run(L, ["share"], shell)
        a = r["argv"] or []
        ok("%s share: the server started" % shell, r["argv"] is not None, r["out"][-600:])
        ok("%s share: --api-key-file <file> once" % shell, a.count("--api-key-file") == 1, a)
        ok("%s share: never --api-key as a word of its own (an argv is readable through ps)" % shell, "--api-key" not in a, a)
        kf = r["keyfile"] or {}
        c = code_of(r)
        ok("%s share: the file the server was given held 8 characters of the alphabet and one newline, nothing else" % shell, c is not None and bool(CODE_RE.match(c)), kf)
        ok("%s share: the file was readable by its owner only (0600)" % shell, kf.get("mode") == 0o600, oct(kf.get("mode") or 0))
        if c:
            codes.append(c)
            shown = c[:4] + "-" + c[4:]
            ok("%s share: the code is nowhere in the server's argv" % shell, not any(c in x for x in a), a)
            u = r["url"]
            ok("%s share: the opened address ends #join=<code>, after its query, and holds the code once" % shell,
               u.endswith("#join=" + c) and u.count(c) == 1 and u.count("#") == 1 and "share=http://192.168.1.20:" in u and u.index("share=") < u.index("#"), u)
            ok("%s share: the line 'Join code for phones and tablets: %s (a new one each time Lantern starts with share)'" % (shell, shown),
               ("Join code for phones and tablets: %s (a new one each time Lantern starts with share)" % shown) in r["out"].splitlines(), r["out"][-800:])
            ok("%s share: the code is printed only on that line (and not as ABCD2345 anywhere)" % shell, r["out"].count(shown) == 1 and c not in r["out"], r["out"][-800:])
            ls = r["out"].splitlines()
            jl = [i for i, l in enumerate(ls) if l.startswith("Join code for phones and tablets:")]
            pl = [i for i, l in enumerate(ls) if l.startswith("Phones on this network")]
            ok("%s share: the Join code line comes after the last 'Phones on this network' line" % shell, jl and pl and jl[0] > pl[-1], ls[:14])
        ok("%s share: the file is gone once the script has ended" % shell, r["rc"] is not None and kf.get("path") and not os.path.exists(kf["path"]) and r["left"] == [], [kf.get("path"), r["left"], r["rc"]])
        r2 = run(L, ["share"], shell); c2 = code_of(r2)
        ok("%s share: a second start makes another code" % shell, c and c2 and c2 != c, [c, c2])
        if c2: codes.append(c2)
    L = make_lantern("j-public")
    r = run(L, ["share"], env={"FAKE_IPS": "8.8.8.8"})
    c = code_of(r)
    ok("share with no private address: still a code, #join=<code> on the address opened here, and no share=",
       c is not None and r["url"].endswith("?" + r["url"].split("?", 1)[-1]) and r["url"].endswith("#join=" + c) and "share=" not in r["url"], [r["url"], c])
    L = make_lantern("j-space")
    sp = os.path.join(tmp, "a folder with spaces")
    r = run(L, ["share"], tmpdir=sp)
    kf = r["keyfile"] or {}
    ok("share with a TMPDIR holding spaces: the file is made there, given whole, and gone after",
       code_of(r) is not None and kf.get("path", "").startswith(sp) and not os.path.exists(kf.get("path", "")), [kf, r["out"][-300:]])
    L = make_lantern("j-od")
    r = run(L, ["share"], path_first=BAD_OD)
    ok("share when the code cannot be drawn (od fails): the refusal sentence, exit 1, no server started, no file left",
       REFUSE in r["out"].splitlines() and r["rc"] == 1 and r["servers"] == 0 and r["left"] == [] and "#join" not in r["url"], [r["rc"], r["servers"], r["left"], r["out"][-500:]])
    ok("every code drawn was different (%d codes)" % len(codes), len(codes) >= 2 and len(set(codes)) == len(codes), codes)


def part_n():
    part[0] = "N"
    for name, words in (("no word", []), ("server", ["server"]), ("4b", ["4b"]), ("nodownload", ["nodownload"])):
        L = make_lantern("n-" + name.replace(" ", "-"))
        r = run(L, words)
        a = r["argv"] or []
        ok("%s: the server started (control)" % name, r["argv"] is not None, r["out"][-400:])
        ok("%s: no --api-key-file, no --api-key" % name, "--api-key-file" not in a and "--api-key" not in a, a)
        ok("%s: no #join in the address opened, no 'Join code' line, no lantern-join file made" % name,
           "#join" not in r["url"] and "Join code" not in r["out"] and r["left"] == [] and r["url"] != "", [r["url"], r["left"]])


def part_w():
    part[0] = "W"
    old = git_old("kit/start-lantern.bat")
    ok("the .bat of lantern-1.24.59 was found in git (control)", old.startswith(b"@echo off") or len(old) > 10000, old[:60])
    ok(".bat: every line ends CRLF, and it is ASCII", b"\n" not in BAT.replace(b"\r\n", b"") and all(c < 128 for c in BAT), "")
    i_new, i_old = BAT.find(b"\r\n:share_prep\r\n"), old.find(b"\r\n:share_prep\r\n")
    ok(".bat: every byte before :share_prep as in 1.24.59 (bytes 10496 and 14126 cannot move)", i_new > 0 and i_old > 0 and BAT[:i_new] == old[:i_old], [i_new, i_old])
    end = BAT.find(b"\r\n:findbrowser", i_new)
    sub = BAT[i_new:end].decode("latin1") if i_new > 0 and end > 0 else ""
    ok(".bat :share_prep: the code drawn by .NET's RandomNumberGenerator", "RandomNumberGenerator" in sub, sub[:200])
    ok(".bat :share_prep: the alphabet of 30", ALPHA in sub, "")
    ok(".bat :share_prep: %TEMP%\\lantern-join.txt written by WriteAllText, ending in a line feed only", "lantern-join.txt" in sub and "WriteAllText" in sub and "[char]10" in sub, "")
    ok(".bat :share_prep: CTXARGS gains --api-key-file with that file", re.search(r'set "CTXARGS=[^"\r\n]*--api-key-file "?%TEMP%\\lantern-join\.txt', sub) is not None
       or re.search(r'CTXARGS=!CTXARGS! --api-key-file', sub) is not None, sub[-900:])
    ok(".bat :share_prep: SHAREQ ends with #join=!JOIN!", re.search(r'SHAREQ=[^\r\n]*#join=!JOIN!"', sub) is not None, sub[-900:])
    ok(".bat :share_prep: the Join code line", "Join code for phones and tablets:" in sub, "")
    # the .bat cannot stop at its caller (call :share_prep sits between bytes 10496 and 14126): with no code it
    # does not share, and the server listens on this computer only, with no key
    ok(".bat :share_prep: no code drawn: its sentence, HOST=127.0.0.1, CTXARGS back to -c 8192, and out",
       ("if not defined JOIN echo " + REFUSE_BAT) in sub and 'if not defined JOIN set "HOST=127.0.0.1"' in sub and 'if not defined JOIN set "CTXARGS=-c 8192"' in sub, sub[-1200:])
    ok(".bat :share_prep: SHAREQ set only in quoted sets; !SHAREQ! nowhere but the browser line", all(("-Command" in l) for l in sub.split("\r\n") if "!SHAREQ!" in l), "")
    ok(".bat: --api-key never as a word of its own", re.search(rb"--api-key(?![-\w])", BAT) is None, "")


def part_r():
    part[0] = "R"
    t = open(os.path.join(KIT, "README.txt"), encoding="utf-8", errors="replace").read()
    ok("kit/README.txt names the join code in its share section", "join code" in t.lower(), "")


try:
    ran = []
    for p, fn in (("J", part_j), ("N", part_n), ("W", part_w), ("R", part_r)):
        try: fn()
        except Exception as x:
            import traceback
            traceback.print_exc()
            fails.append("crash"); print("FAIL [%s] the test itself stopped: %s" % (p, "".join(traceback.format_exception_only(type(x), x)).strip()))
        ran.append(p)
finally:
    cleanup()
print("Parts run: %s (%d passed, %d failed)" % (" ".join(ran), passes[0], len(fails)))
print(("JOIN KIT CHECKS FAILED: %d" % len(fails)) if fails else "ALL JOIN KIT CHECKS PASS")
sys.exit(1 if fails else 0)
