# share_kit.py -- the start scripts' share mode for several askers (1.24.58; order k1 of 2026-12-14-remote/spec.md).
#   A  no share word (no word, server, auto, builtin, a model word, nodownload, LANTERN_UI=1, LANTERN_SHARE_SLOTS set
#      alone, a Mac): llama-server's argv, every printed line and the opened address equal those of the script as it is
#      in git (git show HEAD:kit/start-lantern.sh), under the same stand-ins, after temp paths, ports and t= are evened.
#   B  share: --host 0.0.0.0 --metrics --no-slots -np N -c 8192*N (N 2; 4 for a 35B-A3B with 36000 MB or more;
#      LANTERN_SHARE_SLOTS 1..8 overrides, anything else falls back and says so); the vision part kept.
#   C  share on a Mac (uname, sysctl, ipconfig, scutil, caffeinate, open as stand-ins): caffeinate -i -w <the server's
#      pid>, <LocalHostName>.local printed; on Linux no caffeinate, systemd-inhibit around a loop that ends with the
#      server (or, when it fails or is missing, a plain line that the computer must be kept awake).
#   D  the opened address: &share=http://<first address printed for phones that the page takes>:<port>/ exactly once
#      with share, never without it (round 2: IPv4, four numbers 0 to 255 with no leading zero, in 10/8, 172.16/12,
#      192.168/16 or 169.254/16; a VPN's 100.x, a public address, 999.1.1.1, IPv6 passed over; Docker's 172.17.0.1 is
#      private and is taken). None such: no share=, no line about a code, and, when an address was printed, a plain
#      line that phones use an address printed above. Round 3: the same when the port is not a number 1 to 65535 with no
#      leading zero (PORT=0, 08080); a *, ? or [ in an address is never expanded into the names of files in the folder.
#   E  never --tools, --agent, --props, --ui-mcp-proxy, --api-key in any argv.
#   F  kit/start-lantern.bat read as text: CRLF and ASCII kept; byte 10496 still starts the two lines its rem names;
#      the server line still ends at byte 14126 with the same bytes after it; every line outside share's own as in git;
#      the share subroutine's flags; the sentence that this window does not keep Windows awake (round 2); that the AI
#      tile only MAY show the address as a code (round 3); cmd.exe runs
#      only where it exists (else SKIPPED).
# Usage: python3 tests/share_kit.py [repo root]   (SHARE_KIT_SH=bash runs the scripts with bash, as a Mac's /bin/sh does)
import json, os, re, shutil, signal, socket, subprocess, sys, tempfile, time

ROOT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIT = os.path.join(ROOT, "kit")
T_START = time.time()
fails, passes, part = [], [0], [""]
def ok(name, cond, info=""):
    if cond:
        passes[0] += 1
        if os.environ.get("SHARE_KIT_VERBOSE"): print("pass [%s] %s" % (part[0], name))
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

tmp = tempfile.mkdtemp(prefix="share-kit-")
def cleanup():
    for d in os.listdir("/proc"):   # everything still running that came from the scratch folder or the loop
        if not d.isdigit() or int(d) == os.getpid(): continue
        try: cmd = open("/proc/%s/cmdline" % d, "rb").read().decode("utf-8", "replace")
        except Exception: continue
        if tmp in cmd:
            try: os.kill(int(d), signal.SIGKILL)
            except Exception: pass
    shutil.rmtree(tmp, ignore_errors=True)

def write_exec(p, text):
    os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "w").write(text); os.chmod(p, 0o755)

# --- stand-ins ------------------------------------------------------------------------------------------------------
# The fake llama-server: writes {"pid", "argv"} as one JSON line to $FAKE_ARGV, answers on 127.0.0.1:--port, and ends
# $FAKE_LINGER seconds after its first request (0: at once, as tests/one_starter_kit.py's does).
FAKE_SERVER = "#!" + sys.executable + "\n" + r"""import json, os, sys, time, http.server
if "--version" in sys.argv: print("version: fake"); sys.exit(0)
f = os.environ.get("FAKE_ARGV")
if f:
    with open(f, "a") as o: o.write(json.dumps({"pid": os.getpid(), "argv": sys.argv[1:]}) + "\n")
port = int(sys.argv[sys.argv.index("--port") + 1]); m = sys.argv[sys.argv.index("-m") + 1]
print("FAKE model=" + m.replace(chr(92), "/").split("/")[-1], flush=True)
linger = float(os.environ.get("FAKE_LINGER", "0")); first = [None]
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200); self.end_headers(); self.wfile.write(b'{"status":"ok"}')
        if first[0] is None: first[0] = time.time()
    def log_message(self, *a): pass
s = http.server.HTTPServer(("127.0.0.1", port), H); s.timeout = 0.2
t0 = time.time()
while time.time() - t0 < 60:
    s.handle_request()
    if first[0] is not None and time.time() - first[0] >= linger: break
"""
FAKE_KIWIX = "#!" + sys.executable + "\n" + r"""import os, sys, socket, re
a = " ".join(sys.argv[1:])
m = re.search(r"--port[= ](\d+)", a); port = int(m.group(1)) if m else 8081
if os.environ.get("FAKE_KIWIX_PID"): open(os.environ["FAKE_KIWIX_PID"], "w").write(str(os.getpid()))
s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1); s.bind(("127.0.0.1", port)); s.listen(8)
while True:
    c, _ = s.accept(); c.close()
"""
OPENED = os.path.join(tmp, "opened.txt")
CAFF = os.path.join(tmp, "caffeinate.txt")
INHIB = os.path.join(tmp, "inhibit.txt")
B = os.path.join(tmp, "bin")          # opener, hostname, scutil, caffeinate, systemd-inhibit (always first on PATH)
BMAC = os.path.join(tmp, "bin-mac")   # uname -> Darwin, sysctl, ipconfig (only for the Mac runs)
write_exec(os.path.join(B, "xdg-open"), "#!/bin/sh\necho \"$1\" >> '%s'\n" % OPENED)
write_exec(os.path.join(B, "open"), "#!/bin/sh\necho \"$1\" >> '%s'\n" % OPENED)
write_exec(os.path.join(B, "hostname"), "#!/bin/sh\n[ \"$1\" = -I ] && { [ -n \"$FAKE_IPS\" ] && echo \"$FAKE_IPS \"; exit 0; }\necho fakehost\n")
write_exec(os.path.join(B, "scutil"), "#!/bin/sh\n[ \"$1 $2\" = \"--get LocalHostName\" ] && [ -n \"${FAKE_LHN:-}\" ] && { printf '%s\\n' \"$FAKE_LHN\"; exit 0; }\nexit 1\n")
# caffeinate: records its words, then stays while the -w pid lives (as the real one does)
write_exec(os.path.join(B, "caffeinate"), "#!/bin/sh\necho \"$*\" >> '%s'\nw=\"\"; p=\"\"; for a in \"$@\"; do [ \"$p\" = -w ] && w=$a; p=$a; done\n"
           "[ -n \"$w\" ] && while kill -0 \"$w\" 2>/dev/null; do sleep 0.1; done\nexit 0\n" % CAFF)
# systemd-inhibit: records its words; FAKE_INHIBIT=fail ends at once with code 1 (no logind, as in a container);
# else runs the command after its options as a child (so the loop shows up as its own process) and waits for it
write_exec(os.path.join(B, "systemd-inhibit"), "#!/bin/sh\necho \"$*\" >> '%s'\n[ \"${FAKE_INHIBIT:-}\" = fail ] && { echo 'Failed to connect to bus' >&2; exit 1; }\n"
           "while [ $# -gt 0 ]; do case \"$1\" in --*) shift ;; *) break ;; esac; done\n\"$@\"\nexit $?\n" % INHIB)
write_exec(os.path.join(BMAC, "uname"), "#!/bin/sh\ncase \"$1\" in -s) echo Darwin ;; -m) echo arm64 ;; *) echo Darwin ;; esac\n")
write_exec(os.path.join(BMAC, "sysctl"), "#!/bin/sh\necho 17179869184\n")
write_exec(os.path.join(BMAC, "ipconfig"), "#!/bin/sh\n[ \"$1\" = getifaddr ] || exit 1\ncase \"$2\" in en0) v=\"${FAKE_EN0:-}\" ;; en1) v=\"${FAKE_EN1:-}\" ;; *) v= ;; esac\n"
           "[ -n \"$v\" ] && { echo \"$v\"; exit 0; }\nexit 1\n")
NOTHERE = ("caffeinate", "systemd-inhibit", "scutil", "nvidia-smi")
# the system's programs without those: one folder of links to every program on PATH but them (a folder such as
# /usr/bin that holds systemd-inhibit cannot be left out whole)
SYS_BIN = os.path.join(tmp, "sys-bin"); os.makedirs(SYS_BIN)
for d in ["/usr/local/sbin", "/usr/local/bin", "/usr/sbin", "/usr/bin", "/sbin", "/bin"] + os.environ.get("PATH", "").split(os.pathsep):   # (1.24.60) the system's own first
    if not d or not os.path.isdir(d): continue
    for n in os.listdir(d):
        f = os.path.join(d, n)
        if n in NOTHERE or os.path.lexists(os.path.join(SYS_BIN, n)) or not os.path.isfile(f) or not os.access(f, os.X_OK): continue
        os.symlink(f, os.path.join(SYS_BIN, n))
SYS_PATH = SYS_BIN
REAL_INHIBIT_DIR = os.path.dirname(shutil.which("systemd-inhibit") or "") or None
# a PATH holding only some of the stand-ins: a folder of links to those named
def bin_with(names):
    d = os.path.join(tmp, "bin-" + "-".join(sorted(names)) if names else "bin-none")
    if not os.path.isdir(d):
        os.makedirs(d)
        for n in names: os.symlink(os.path.join(B, n), os.path.join(d, n))
    return d
BASE_BIN = bin_with(["xdg-open", "open", "hostname"])

# --- the scripts: as now, and as in git -------------------------------------------------------------------------------
NEW_SH = open(os.path.join(KIT, "start-lantern.sh"), "rb").read()
# (1.24.59, the lead) "As in git" meant HEAD, which was 1.24.57 only until 1.24.58 was committed: from then on the scripts
# were compared with themselves, and part F (what changed since) failed on every later version. The scripts before share
# mode are those of lantern-1.24.57: that branch is asked first (fetch it, as the replays' branches are), then HEAD.
def _git_old(path):
    for ref in ("lantern-1.24.57", "origin/lantern-1.24.57", "HEAD"):
        r = subprocess.run(["git", "-C", ROOT, "show", ref + ":" + path], stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=30)
        if r.returncode == 0 and r.stdout: return r.stdout
    return b""
try: OLD_SH = _git_old("kit/start-lantern.sh")
except Exception: OLD_SH = b""
try: OLD_BAT = _git_old("kit/start-lantern.bat")
except Exception: OLD_BAT = b""
NEW_BAT = open(os.path.join(KIT, "start-lantern.bat"), "rb").read()

M4, M9, M35 = "Qwen3.5-4B-Q4_K_M.gguf", "Qwen3.5-9B-Q4_K_M.gguf", "Qwen3.5-35B-A3B-UD-IQ4_XS.gguf"
def make_lantern(name, script, models=(M4, M9), osdir="linux", library=False, mmproj=False):
    L = os.path.join(tmp, name); k = os.path.join(L, "kit")
    os.makedirs(os.path.join(L, "site")); os.makedirs(os.path.join(k, "models"))
    open(os.path.join(L, "site", "index.html"), "w").write('<script>var x = { version: "1.24.58" };</script>')
    open(os.path.join(L, "Lantern_Office_Suite.html"), "w").write("<!doctype html><title>Lantern</title>")
    open(os.path.join(k, "start-lantern.sh"), "wb").write(script); os.chmod(os.path.join(k, "start-lantern.sh"), 0o755)
    shutil.copy(os.path.join(KIT, "lantern-engine.sh"), k)
    for m in models: open(os.path.join(k, "models", m), "wb").write(b"GGUF" + b"\0" * 4000)
    if mmproj: open(os.path.join(k, "models", "mmproj-Qwen3.5-4B-F16.gguf"), "wb").write(b"GGUF" + b"\0" * 100)
    write_exec(os.path.join(k, "engine", osdir, "llama-server"), FAKE_SERVER)
    if library:
        os.makedirs(os.path.join(k, "library")); open(os.path.join(k, "library", "wiki.zim"), "wb").write(b"ZIM\0")
        write_exec(os.path.join(k, "engine", osdir, "kiwix", "kiwix-serve"), FAKE_KIWIX)
    return L

def run(L, words, env=None, path=None, timeout=40):
    for f in (OPENED, CAFF, INHIB, os.path.join(L, "argv.jsonl")):
        if os.path.exists(f): os.remove(f)
    e = dict(os.environ)
    for k in ("NO_BROWSER", "LANTERN_UI", "MODEL", "LANTERN_VRAM_MB", "LANTERN_SHARE_SLOTS", "FAKE_IPS", "FAKE_LHN", "FAKE_EN0",
              "FAKE_EN1", "FAKE_INHIBIT", "LANTERN_WATCH_PORT"): e.pop(k, None)
    e.update({"PATH": (path or BASE_BIN) + os.pathsep + SYS_PATH, "LANTERN_MEM_MB": "16000", "LANTERN_NO_PAUSE": "1",
              "LANTERN_AUTO_DOWNLOAD": "0", "PORT": str(free_port()), "LIBRARY_PORT": str(free_port()), "NO_PROXY": "127.0.0.1",
              "no_proxy": "127.0.0.1", "FAKE_ARGV": os.path.join(L, "argv.jsonl"), "FAKE_KIWIX_PID": os.path.join(L, "kiwix.pid"),
              "FAKE_LINGER": "0", "FAKE_IPS": "192.168.1.20 10.0.0.5"})
    e.update(env or {})
    try:
        r = subprocess.run([os.environ.get("SHARE_KIT_SH", "sh"), os.path.join(L, "kit", "start-lantern.sh")] + words, cwd=os.path.join(L, "kit"), env=e,
                           stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=timeout)
        out, ended = r.stdout.decode("utf-8", "replace"), True
    except subprocess.TimeoutExpired as x:
        out, ended = (x.stdout or b"").decode("utf-8", "replace"), False
    kp = os.path.join(L, "kiwix.pid")   # a library the builtin path leaves running
    if os.path.exists(kp):
        try: os.kill(int(open(kp).read().strip()), signal.SIGKILL)
        except Exception: pass
        os.remove(kp)
    wait(lambda: os.path.exists(OPENED), 1)
    url = open(OPENED).read().strip().splitlines()[-1] if os.path.exists(OPENED) and open(OPENED).read().strip() else ""
    url, _, join = url.partition("#join=")   # (1.24.60) the join code, last in the address: tests/join_kit.py checks it
    rec = [json.loads(l) for l in open(os.path.join(L, "argv.jsonl"))] if os.path.exists(os.path.join(L, "argv.jsonl")) else []
    caff = open(CAFF).read().splitlines() if os.path.exists(CAFF) else []
    inh = open(INHIB).read().splitlines() if os.path.exists(INHIB) else []
    return {"out": out, "url": url, "join": join, "argv": rec[0]["argv"] if rec else None, "pid": rec[0]["pid"] if rec else None,
            "servers": len(rec), "ended": ended, "caff": caff, "inhibit": inh, "port": e["PORT"], "libport": e["LIBRARY_PORT"]}

def even(r, L):
    """the run with its folder, ports and time stamp written the same way for both scripts"""
    def f(s):
        s = s.replace(os.path.realpath(L), "<L>").replace(L, "<L>")
        s = s.replace(":" + r["port"] + "/", ":<PORT>/").replace(":" + r["libport"] + "/", ":<LIBPORT>/")
        s = re.sub(r"(to stop it: kill )\d+", r"\1<PID>", s)   # the library left running: its own pid
        return re.sub(r"([?&]t=)\d+", r"\1<T>", s)
    def fa(a): return "<PORT>" if a == r["port"] else "<LIBPORT>" if a == r["libport"] else f(a)
    return {"out": f(r["out"]), "url": f(r["url"]), "argv": [fa(a) for a in r["argv"]] if r["argv"] else None,
            "caff": r["caff"], "inhibit": r["inhibit"], "ended": r["ended"]}

def argv_has(a, seq):
    return a is not None and any(a[i:i + len(seq)] == seq for i in range(len(a) - len(seq) + 1))
def flag_val(a, f):
    return [a[i + 1] for i in range(len(a) - 1) if a[i] == f] if a else []
FORBIDDEN = ("--tools", "--agent", "-ag", "--props", "--ui-mcp-proxy", "--webui-mcp-proxy", "--api-key")   # (1.24.60) --api-key-file: share only, below
ALL_ARGV = []
def note(r):
    if r["argv"] is not None: ALL_ARGV.append(r["argv"])
    return r

# =====================================================================================================================
def part_a():
    part[0] = "A"
    ok("git show HEAD:kit/start-lantern.sh gave the script as it is in git", OLD_SH.startswith(b"#!/bin/sh"), OLD_SH[:80])
    if not OLD_SH.startswith(b"#!/bin/sh"): return
    cases = [
        ("no word", [], {}, None, "linux", False),
        ("server", ["server"], {}, None, "linux", False),
        ("auto", ["auto"], {}, None, "linux", False),
        ("builtin", ["builtin"], {}, None, "linux", True),
        ("share builtin (the builtin path takes no share)", ["share", "builtin"], {}, None, "linux", True),
        ("9b", ["9b"], {}, None, "linux", False),
        ("4b (its vision part beside it)", ["4b"], {}, None, "linux", False),
        ("4b novision gpu", ["4b", "novision", "gpu"], {}, None, "linux", False),
        ("nodownload, LANTERN_UI=1 (the @@ lines)", ["nodownload"], {"LANTERN_UI": "1"}, None, "linux", False),
        ("no word with a library", [], {}, None, "linux", True),
        ("no word with LANTERN_SHARE_SLOTS=3 set alone", [], {"LANTERN_SHARE_SLOTS": "3"}, None, "linux", False),
        ("no word with every stand-in on PATH (caffeinate, systemd-inhibit, scutil)", [], {},
         bin_with(["xdg-open", "open", "hostname", "caffeinate", "systemd-inhibit", "scutil"]), "linux", False),
        ("no word on a Mac (Darwin, caffeinate and scutil on PATH)", [], {"FAKE_EN0": "192.168.1.30", "FAKE_LHN": "lantern-mac"},
         bin_with(["xdg-open", "open", "hostname", "caffeinate", "scutil"]) + os.pathsep + BMAC, "mac", False),
        ("35b with LANTERN_MEM_MB=64000", ["35b"], {"LANTERN_MEM_MB": "64000"}, None, "linux", False),
    ]
    for n, (name, words, env, path, osdir, lib) in enumerate(cases):
        models = (M4, M9, M35)
        Lo = make_lantern("a-old-%d" % n, OLD_SH, models, osdir, lib, mmproj=True)
        Ln = make_lantern("a-new-%d" % n, NEW_SH, models, osdir, lib, mmproj=True)
        ro = run(Lo, words, env, path); rn = note(run(Ln, words, env, path))
        eo, en = even(ro, Lo), even(rn, Ln)
        ok("%s: the script in git ran (control)" % name, eo["ended"] and (eo["argv"] is not None or "builtin" in words), eo["out"][-400:])
        ok("%s: llama-server's argv equals git's" % name, eo["argv"] == en["argv"], [eo["argv"], en["argv"]])
        ok("%s: every printed line equals git's" % name, eo["out"] == en["out"], "\n--- git:\n" + eo["out"] + "\n--- now:\n" + en["out"])
        ok("%s: the opened address equals git's" % name, eo["url"] == en["url"] and en["url"] != "", [eo["url"], en["url"]])
        ok("%s: no share= in the address, no caffeinate, no systemd-inhibit" % name, "share=" not in en["url"] and not rn["join"] and not rn["caff"] and not rn["inhibit"], rn)
        if en["argv"]:
            ok("%s: -c 8192, and none of --metrics, --no-slots, -np" % name, flag_val(en["argv"], "-c") == ["8192"]
               and not set(en["argv"]) & {"--metrics", "--no-slots", "-np", "--parallel"}, en["argv"])

# =====================================================================================================================
def part_b():
    part[0] = "B"
    L = make_lantern("b", NEW_SH, (M4, M9))
    r = note(run(L, ["share"]))
    a = r["argv"]
    ok("share: the server is started", a is not None and "FAKE model=" in r["out"], r["out"][-600:])
    ok("share: --host 0.0.0.0", flag_val(a, "--host") == ["0.0.0.0"], a)
    ok("share: --metrics (the count of who waits)", a is not None and a.count("--metrics") == 1, a)
    ok("share: --no-slots (each slot's details not shown to the network)", a is not None and a.count("--no-slots") == 1, a)
    ok("share, 9B at 16000 MB: -np 2 and -c 16384, each once", flag_val(a, "-np") == ["2"] and flag_val(a, "-c") == ["16384"], a)
    ok("share: no --parallel or --kv-unified beside -np (the README's default is left as it is)", a is not None and not set(a) & {"--parallel", "-kvu", "--kv-unified", "--no-kv-unified", "--kv-unified-per-slot"}, a)
    ok("share: -ngl 0 and the model kept as without share", argv_has(a, ["-ngl", "0"]) and flag_val(a, "-m") and flag_val(a, "-m")[0].endswith(M9), a)
    ok("share: says how many it answers at once", "Sharing: the AI answers up to 2 questions at once, each with room for 8192 tokens; more wait their turn." in r["out"], r["out"])
    # the 35B: 4 slots only with memory for them
    L35 = make_lantern("b35", NEW_SH, (M4, M9, M35))
    r = note(run(L35, ["share"], {"LANTERN_MEM_MB": "64000"})); a = r["argv"]
    ok("share, the 35B-A3B at 64000 MB: -np 4 -c 32768", flag_val(a, "-m") and flag_val(a, "-m")[0].endswith(M35) and flag_val(a, "-np") == ["4"] and flag_val(a, "-c") == ["32768"], a)
    ok("share, the 35B at 64000 MB: says 4 at once", "answers up to 4 questions at once" in r["out"], r["out"])
    r = note(run(L35, ["share"], {"LANTERN_MEM_MB": "36000"})); a = r["argv"]
    ok("share, the 35B at 36000 MB (the line): -np 4", flag_val(a, "-np") == ["4"] and flag_val(a, "-c") == ["32768"], a)
    r = note(run(L35, ["share"], {"LANTERN_MEM_MB": "30000"})); a = r["argv"]
    ok("share, the 35B at 30000 MB (it runs, little room beside it): -np 2 -c 16384", flag_val(a, "-m")[0].endswith(M35) and flag_val(a, "-np") == ["2"] and flag_val(a, "-c") == ["16384"], a)
    r = note(run(L35, ["share", "9b"], {"LANTERN_MEM_MB": "64000"})); a = r["argv"]
    ok("share 9b at 64000 MB (not the 35B): -np 2", flag_val(a, "-m")[0].endswith(M9) and flag_val(a, "-np") == ["2"], a)
    r = note(run(L35, ["share"], {"LANTERN_MEM_MB": "64000", "MODEL": os.path.join(L35, "kit", "models", M35)})); a = r["argv"]
    ok("share with MODEL=<the 35B file> at 64000 MB: -np 4", flag_val(a, "-np") == ["4"], a)
    for v, n in (("3", "3"), ("1", "1"), ("8", "8")):
        r = note(run(L, ["share"], {"LANTERN_SHARE_SLOTS": v})); a = r["argv"]
        ok("share, LANTERN_SHARE_SLOTS=%s: -np %s -c %d" % (v, n, 8192 * int(n)), flag_val(a, "-np") == [n] and flag_val(a, "-c") == [str(8192 * int(n))], a)
        ok("share, LANTERN_SHARE_SLOTS=%s: no complaint" % v, "LANTERN_SHARE_SLOTS=" not in r["out"], r["out"])
    r = note(run(L35, ["share"], {"LANTERN_MEM_MB": "64000", "LANTERN_SHARE_SLOTS": "2"})); a = r["argv"]
    ok("share, the 35B at 64000 MB with LANTERN_SHARE_SLOTS=2: the person's 2 wins", flag_val(a, "-np") == ["2"] and flag_val(a, "-c") == ["16384"], a)
    for v in ("0", "99", "abc", "9", "-1", "3x", " 3", "2.5", "03", "*"):
        r = note(run(L, ["share"], {"LANTERN_SHARE_SLOTS": v})); a = r["argv"]
        ok("share, LANTERN_SHARE_SLOTS=%r: falls back to -np 2 -c 16384" % v, flag_val(a, "-np") == ["2"] and flag_val(a, "-c") == ["16384"], a)
        ok("share, LANTERN_SHARE_SLOTS=%r: says so, with the value as given" % v,
           ("LANTERN_SHARE_SLOTS=%s is not a whole number from 1 to 8, so Lantern uses 2." % v) in r["out"], r["out"])
    r = note(run(L35, ["share"], {"LANTERN_MEM_MB": "64000", "LANTERN_SHARE_SLOTS": "abc"})); a = r["argv"]
    ok("share, the 35B at 64000 MB, LANTERN_SHARE_SLOTS=abc: falls back to 4 and says 4", flag_val(a, "-np") == ["4"] and "so Lantern uses 4." in r["out"], [a, r["out"]])
    r = note(run(L, ["share"], {"LANTERN_SHARE_SLOTS": ""})); a = r["argv"]
    ok("share, LANTERN_SHARE_SLOTS empty: as unset (-np 2, no complaint)", flag_val(a, "-np") == ["2"] and "LANTERN_SHARE_SLOTS" not in r["out"], [a, r["out"]])
    # the vision part, and the other words beside share
    Lv = make_lantern("bv", NEW_SH, (M4,), mmproj=True)
    r = note(run(Lv, ["share"])); a = r["argv"]
    ok("share with the vision part: --mmproj kept, and the share flags", flag_val(a, "--mmproj") and flag_val(a, "--mmproj")[0].endswith("mmproj-Qwen3.5-4B-F16.gguf")
       and "--metrics" in a and "--no-slots" in a and flag_val(a, "-np") == ["2"] and flag_val(a, "-c") == ["16384"], a)
    r = note(run(Lv, ["share", "novision", "gpu"])); a = r["argv"]
    ok("share novision gpu: no --mmproj, no -ngl, the share flags", a is not None and "--mmproj" not in a and "-ngl" not in a and "--metrics" in a, a)
    r = note(run(L, ["auto", "share"])); a = r["argv"]
    ok("auto share: the kit's server with the share flags", a is not None and flag_val(a, "--host") == ["0.0.0.0"] and "--metrics" in a, [a, r["out"][-300:]])
    r = note(run(L, ["SHARE"])); a = r["argv"]
    ok("SHARE in capitals: as before (not read as share: the word loop reads share in small letters only)",
       a is not None and flag_val(a, "--host") == ["127.0.0.1"] and "--metrics" not in a, a)

# =====================================================================================================================
def part_c():
    part[0] = "C"
    MACPATH = bin_with(["xdg-open", "open", "caffeinate", "scutil"]) + os.pathsep + BMAC
    Lm = make_lantern("c-mac", NEW_SH, (M4, M9), osdir="mac")
    r = note(run(Lm, ["share"], {"FAKE_EN0": "192.168.1.30", "FAKE_LHN": "lantern-mac", "FAKE_LINGER": "3"}, MACPATH)); a = r["argv"]
    ok("Mac share: the server from engine/mac with the share flags, no -ngl", a is not None and "--metrics" in a and "-ngl" not in a, [a, r["out"][-400:]])
    ok("Mac share: caffeinate was run once, with exactly -i -w <the server's pid>", r["caff"] == ["-i -w %s" % r["pid"]], [r["caff"], r["pid"]])
    ok("Mac share: says the Mac is kept awake, and that closing the lid can still put it to sleep",
       "This Mac is kept awake while Lantern shares (caffeinate). Closing its lid can still put it to sleep: keep it open and plugged in." in r["out"], r["out"])
    ok("Mac share: prints the .local address beside the IP lines",
       re.search(r"^Phones on this network: http://192\.168\.1\.30:%s/\nPhones on this network, by this Mac's name: http://lantern-mac\.local:%s/$" % (r["port"], r["port"]), r["out"], re.M) is not None, r["out"])
    ok("Mac share: the address opened carries &share=http://192.168.1.30:<port>/", r["url"].endswith("&engine=server&share=http://192.168.1.30:%s/" % r["port"]), r["url"])
    ok("Mac share: the run ended with the server, and caffeinate with it", r["ended"] and not wait(lambda: any(
        re.search(re.escape(tmp) + r"/[^\0]*caffeinate", open("/proc/%s/cmdline" % d, "rb").read().decode("latin1")) for d in os.listdir("/proc") if d.isdigit() and os.path.exists("/proc/%s/cmdline" % d)), 0.1), r["out"][-200:])
    r = note(run(Lm, ["share"], {"FAKE_EN1": "10.1.2.3", "FAKE_LHN": "my mac"}, MACPATH))
    ok("Mac share, en0 has none, en1 10.1.2.3: share=http://10.1.2.3:<port>/", r["url"].endswith("&share=http://10.1.2.3:%s/" % r["port"]), r["url"])
    ok("Mac share, a LocalHostName with a space: no .local line", ".local" not in r["out"], r["out"])
    r = note(run(Lm, ["share"], {"FAKE_EN0": "192.168.1.30"}, MACPATH))
    ok("Mac share, scutil says nothing: no .local line, the rest as before", ".local" not in r["out"] and "Phones on this network: http://192.168.1.30:" in r["out"], r["out"])
    r = note(run(Lm, ["share"], {"FAKE_EN0": "100.101.2.3", "FAKE_EN1": "192.168.1.30", "FAKE_LHN": "lantern-mac"}, MACPATH))
    ok("Mac share, a VPN's address on en0 and 192.168.1.30 on en1: share=http://192.168.1.30:<port>/", r["url"].endswith("&share=http://192.168.1.30:%s/" % r["port"]), r["url"])
    r = note(run(Lm, ["share"], {"FAKE_LHN": "lantern-mac"}, MACPATH))
    ok("Mac share, no IPv4 but its name: no share=, no code line, the plain line pointing at the .local address above",
       "share=" not in r["url"] and "code that phones" not in r["out"] and "lantern-mac.local" in r["out"]
       and "Lantern's page shows no code to scan for these addresses: phones use an address printed above, typed into their browser." in r["out"], [r["url"], r["out"]])
    r = note(run(Lm, ["share"], {"FAKE_EN0": "192.168.1.30", "FAKE_LHN": "lantern-mac"}, bin_with(["xdg-open", "open", "scutil"]) + os.pathsep + BMAC))
    ok("Mac share with no caffeinate: says plainly to keep the computer awake", r["argv"] is not None and not r["caff"]
       and "Keep this computer awake and plugged in while others use it: if it sleeps, their questions go unanswered." in r["out"], r["out"])
    r = note(run(Lm, [], {"FAKE_EN0": "192.168.1.30", "FAKE_LHN": "lantern-mac"}, MACPATH))
    ok("Mac without share: no caffeinate, no .local, no share=", not r["caff"] and ".local" not in r["out"] and "share=" not in r["url"], [r["caff"], r["url"]])
    # Linux
    LINPATH = bin_with(["xdg-open", "open", "hostname", "caffeinate", "systemd-inhibit", "scutil"])
    L = make_lantern("c-linux", NEW_SH, (M4, M9))
    r = note(run(L, ["share"], {"FAKE_LINGER": "3", "FAKE_LHN": "lantern-mac"}, LINPATH))
    ok("Linux share: caffeinate is not run, and no .local line", not r["caff"] and ".local" not in r["out"], [r["caff"], r["out"]])
    ok("Linux share: systemd-inhibit run once, --what=sleep:idle --mode=block, around a loop on the server's pid",
       len(r["inhibit"]) == 1 and "--what=sleep:idle" in r["inhibit"][0] and "--mode=block" in r["inhibit"][0]
       and r["inhibit"][0].rstrip().endswith("lantern-share %s" % r["pid"]), [r["inhibit"], r["pid"]])
    ok("Linux share: says it is kept from sleeping (systemd-inhibit), and the lid",
       "This computer is kept from sleeping while Lantern shares (systemd-inhibit). Closing a laptop's lid can still put it to sleep: keep it open and plugged in." in r["out"], r["out"])
    def loops():
        n = []
        for d in os.listdir("/proc"):
            if not d.isdigit(): continue
            try: c = open("/proc/%s/cmdline" % d, "rb").read().decode("latin1")
            except Exception: continue
            if "lantern-share\0%s" % r["pid"] in c: n.append(d)
        return n
    ok("Linux share: the loop held by systemd-inhibit ends by itself within 4 s of the server", wait(lambda: not loops(), 4), loops())
    r = note(run(L, ["share"], {"FAKE_INHIBIT": "fail", "FAKE_LINGER": "2"}, LINPATH))
    ok("Linux share, systemd-inhibit fails (no logind): the plain line to keep it awake, not the claim",
       r["argv"] is not None and "Keep this computer awake and plugged in while others use it" in r["out"] and "kept from sleeping" not in r["out"], r["out"])
    r = note(run(L, ["share"], {"FAKE_LINGER": "2"}, bin_with(["xdg-open", "open", "hostname"])))
    ok("Linux share, no systemd-inhibit: the plain line to keep it awake", "Keep this computer awake and plugged in while others use it" in r["out"] and not r["inhibit"], r["out"])
    if REAL_INHIBIT_DIR:
        r = note(run(L, ["share"], {"FAKE_LINGER": "2"}, bin_with(["xdg-open", "open", "hostname"]) + os.pathsep + REAL_INHIBIT_DIR))
        ok("Linux share with this computer's own systemd-inhibit: a true line either way (kept from sleeping, or keep it awake)",
           ("kept from sleeping" in r["out"]) != ("Keep this computer awake" in r["out"]), r["out"])

# =====================================================================================================================
def part_d():
    part[0] = "D"
    L = make_lantern("d", NEW_SH, (M4, M9))
    r = note(run(L, ["share"], {"FAKE_IPS": "fe80::1c2:3ff:fe4:5 192.168.1.20 10.0.0.5"}))
    want = "&share=http://192.168.1.20:%s/" % r["port"]
    ok("share: the address opened holds &share=http://<first IPv4 printed>:<port>/ exactly once (an IPv6 address before it passed over)",
       r["url"].count("share=") == 1 and r["url"].count(want) == 1 and r["url"].endswith(want), r["url"])
    ok("share: the address printed first for phones is that one among the Phones lines", "Phones on this network: http://192.168.1.20:%s/" % r["port"] in r["out"], r["out"])
    ok("share: says the page shows it as a code to scan", "Lantern's page on this computer shows http://192.168.1.20:%s/ as a code that phones can scan." % r["port"] in r["out"], r["out"])
    ok("share: the rest of the address as without share (kit=1 ... &engine=server then share=)",
       re.match(r"^http://127\.0\.0\.1:%s/\?kit=1&model=Qwen3\.5-9B-Q4_K_M\.gguf&bytes=\d+&vbytes=0&t=\d+&engine=server&share=" % r["port"], r["url"]) is not None, r["url"])
    r = note(run(L, ["share"], {"FAKE_IPS": "", "LANTERN_UI": "1"}))
    ok("share, no address found: no share= at all, no code line", r["url"] != "" and "share=" not in r["url"] and "code that phones" not in r["out"], [r["url"], r["out"]])
    ok("share, LANTERN_UI=1: @@URL carries the same address as was opened", ("@@URL " + r["url"]) in r["out"], r["out"])
    r = note(run(L, ["share"], {"FAKE_IPS": "fe80::1 2001:db8::5"}))
    ok("share, only IPv6 addresses: no share=", "share=" not in r["url"], r["url"])
    r = note(run(L, ["share"], {"FAKE_IPS": "10.0.0.5 192.168.1.20"}))
    ok("share, 10.0.0.5 first: share=http://10.0.0.5:<port>/", r["url"].endswith("&share=http://10.0.0.5:%s/" % r["port"]), r["url"])
    r = note(run(L, []))
    ok("no share word: no share= in the address", r["url"] != "" and "share=" not in r["url"], r["url"])
    # round 2: the first printed address the page takes (SHARE_ADDRESS's rule), else none
    NOCODE = "Lantern's page shows no code to scan for these addresses: phones use an address printed above, typed into their browser."
    for name, ips, want in (
            ("a VPN's address first (100.101.2.3, Tailscale-style)", "100.101.2.3 192.168.1.20", "192.168.1.20"),
            ("a public address first (203.0.113.7)", "203.0.113.7 192.168.1.20", "192.168.1.20"),
            ("Docker's bridge first (172.17.0.1: private, in 172.16/12, so taken)", "172.17.0.1 192.168.1.20", "172.17.0.1"),
            ("999.1.1.1 first (not an address)", "999.1.1.1 192.168.1.20", "192.168.1.20"),
            ("a leading zero first (192.168.01.20)", "192.168.01.20 10.0.0.5", "10.0.0.5"),
            ("172.32.0.1 and 172.15.0.1 first (outside 172.16/12), then link-local", "172.32.0.1 172.15.0.1 169.254.10.20", "169.254.10.20"),
            ("127.0.0.1 and 0.0.0.0 first", "127.0.0.1 0.0.0.0 10.255.255.255", "10.255.255.255"),
            ("IPv6 first, then a VPN, then 192.168.1.20", "fe80::1 100.64.0.1 192.168.1.20", "192.168.1.20"),
            ("only IPv6", "fe80::1 2001:db8::5", ""),
            ("only a VPN's and a public address", "100.101.2.3 203.0.113.7", ""),
            ("only 999.1.1.1", "999.1.1.1", ""),
            ("none at all", "", "")):
        r = note(run(L, ["share"], {"FAKE_IPS": ips}))
        printed = re.findall(r"^Phones on this network: http://([^/]+):%s/$" % r["port"], r["out"], re.M)
        ok("share, %s: the Phones lines are every address, as before" % name, printed == ips.split(), [printed, ips])
        if want:
            ok("share, %s: share=http://%s:<port>/ exactly once, at the end" % (name, want),
               r["url"].count("share=") == 1 and r["url"].endswith("&share=http://%s:%s/" % (want, r["port"])), r["url"])
            ok("share, %s: says the page shows %s as a code, and nothing about no code" % (name, want),
               ("Lantern's page on this computer shows http://%s:%s/ as a code that phones can scan." % (want, r["port"])) in r["out"]
               and r["out"].count("as a code that phones can scan") == 1 and NOCODE not in r["out"], r["out"])
        else:
            ok("share, %s: no share= at all" % name, r["url"] != "" and "share=" not in r["url"], r["url"])
            ok("share, %s: no line saying the page shows a code" % name, "code that phones can scan" not in r["out"], r["out"])
            ok("share, %s: %s" % (name, "the plain line that phones use an address printed above" if printed else "no line about an address above (none was printed)"),
               (NOCODE in r["out"]) == bool(printed), r["out"])
        ok("share, %s: the server started with the share flags" % name, r["argv"] is not None and "--metrics" in r["argv"], r["argv"])
    r = note(run(L, [], {"FAKE_IPS": "100.101.2.3 203.0.113.7"}))
    ok("no share word, only a VPN's and a public address: neither the code line nor the no-code line", "code" not in r["out"] and "share=" not in r["url"], r["out"])
    # round 3: share= only when the port is written as a number 1 to 65535 with no leading zero (the page refuses others)
    for pv, good in (("0", False), ("08080", False), ("080", False), ("65536", False), ("99999", False), ("1", True), ("65535", True), ("9123", True)):
        r = note(run(L, ["share"], {"FAKE_IPS": "192.168.1.20", "PORT": pv, "LANTERN_UI": "1"}))
        url = (re.findall(r"^@@URL (.*)$", r["out"], re.M) or [""])[-1].split("#join=")[0]   # (1.24.60) the join code: tests/join_kit.py
        if good:
            ok("share, PORT=%s: share=http://192.168.1.20:%s/ and the code line" % (pv, pv),
               url.endswith("&share=http://192.168.1.20:%s/" % pv) and url.count("share=") == 1
               and r["out"].count("as a code that phones can scan") == 1 and NOCODE not in r["out"], [url, r["out"]])
        else:
            ok("share, PORT=%s: no share=, no code line, the plain line that phones use an address printed above" % pv,
               (url != "" or int(pv) > 65535) and "share=" not in r["out"] and "code that phones can scan" not in r["out"] and NOCODE in r["out"],
               [url, r["out"]])   # above 65535 the stand-in server cannot listen, so no address is opened at all
    # round 3: no *, ? or [ in an address expanded into the names of files in the folder the script is run from
    kitdir = os.path.join(L, "kit")
    for fn in ("10.9.9.9", "19.9.9.9", "10.9.9.9x"): open(os.path.join(kitdir, fn), "w").close()
    try:
        for ips, want in (("* 10.0.0.5", "10.0.0.5"), ("1?.9.9.9 10.0.0.6", "10.0.0.6"), ("[1]0.9.9.9 10.0.0.7", "10.0.0.7"),
                          ("10.9.9.* 192.168.1.20", "192.168.1.20")):
            r = note(run(L, ["share"], {"FAKE_IPS": ips}))
            printed = re.findall(r"^Phones on this network: http://([^/]+):%s/$" % r["port"], r["out"], re.M)
            ok("share, %s with files 10.9.9.9 and 19.9.9.9 in the folder: the Phones lines are the words as written" % ips, printed == ips.split(), printed)
            ok("share, %s: share=http://%s:<port>/, no file name" % (ips, want),
               r["url"].count("share=") == 1 and r["url"].endswith("&share=http://%s:%s/" % (want, r["port"])), r["url"])
        r = note(run(L, ["share"], {"FAKE_IPS": "*"}))
        ok("share, only *: no share=, no code line", r["url"] != "" and "share=" not in r["url"] and "code that phones can scan" not in r["out"], [r["url"], r["out"]])
    finally:
        for fn in ("10.9.9.9", "19.9.9.9", "10.9.9.9x"): os.remove(os.path.join(kitdir, fn))

# =====================================================================================================================
def part_e():
    part[0] = "E"
    ok("argv captured from %d starts" % len(ALL_ARGV), len(ALL_ARGV) >= 30, len(ALL_ARGV))
    bad = [a for a in ALL_ARGV if set(a) & set(FORBIDDEN)]
    ok("no argv holds --tools, --agent, --props, --ui-mcp-proxy, --api-key (or their other names)", not bad, bad[:3])
    text = NEW_SH.decode("latin1") + NEW_BAT.decode("latin1")
    ok("neither script names those flags", not re.search(r"--(tools|agent|props|ui-mcp-proxy|webui-mcp-proxy|api-key)(?![-\w])", text), "")
    ok("(1.24.60) --api-key-file only in a share argv (--host 0.0.0.0)", not [a for a in ALL_ARGV if "--api-key-file" in a and flag_val(a, "--host") != ["0.0.0.0"]], "")
    hosts = [flag_val(a, "--host") for a in ALL_ARGV if "--metrics" not in a]
    ok("every start without the share flags listens on 127.0.0.1 only", all(h == ["127.0.0.1"] for h in hosts), hosts)

# =====================================================================================================================
def part_f():
    part[0] = "F"
    raw, old = NEW_BAT, OLD_BAT
    ok("git show HEAD:kit/start-lantern.bat gave the .bat as it is in git", old.startswith(b"@echo off\r\n"), old[:40])
    ok(".bat: CRLF line ends only", re.search(rb"(?<!\r)\n", raw) is None and raw.count(b"\r\n") > 400)
    ok(".bat: no CR without LF", re.search(rb"\r(?!\n)", raw) is None)
    ok(".bat: ASCII only", all(b < 128 for b in raw))
    fo = subprocess.run(["file", os.path.join(KIT, "start-lantern.bat")], stdout=subprocess.PIPE, text=True).stdout if shutil.which("file") else "SKIPPED"
    ok(".bat: `file` says CRLF line terminators (or no `file`)", fo == "SKIPPED" or "CRLF" in fo, fo)
    pin = b'if exist "%TEMP%\\lantern-engine-switch.flag" goto server_switched\r\nif not defined SWITCHED goto server_old_window\r\n'
    ok(".bat: byte 10496 still starts the two lines its rem names (an old server window reads on from there)", raw[10496:10496 + len(pin)] == pin, raw[10496:10600])
    ok(".bat: the bytes before 10496 are git's, byte for byte", raw[:10496] == old[:10496])
    srv_old = old.find(b'"%BIN%" -m'); end_old = old.find(b"\n", srv_old) + 1
    srv_new = raw.find(b'"%BIN%" -m'); end_new = raw.find(b"\n", srv_new) + 1
    ok(".bat: the server line still ends at byte 14126, as in git (windows of 1.24.48 on read on from there)", end_old == 14126 and end_new == 14126, [end_old, end_new])
    tail_old = old[end_old:old.find(b"\r\n:findbrowser\r\n") + 2]
    tail_new = raw[end_new:end_new + len(tail_old)]
    ok(".bat: from 14126 on, the lines are git's up to the new subroutine", tail_new == tail_old and raw[end_new + len(tail_old):].startswith(b":share_prep\r\n"), tail_new[-200:])
    ok(".bat: :findbrowser to the end, byte for byte git's", raw[raw.find(b"\r\n:findbrowser\r\n"):] == old[old.find(b"\r\n:findbrowser\r\n"):])
    # every line outside share's own as in git (with SHAREQ empty and CTXARGS -c 8192)
    import difflib
    ol, nl = old.decode("latin1").split("\r\n"), raw.decode("latin1").split("\r\n")
    sub0 = nl.index(":share_prep"); sub1 = next(i for i in range(sub0, len(nl)) if nl[i] == "exit /b 0")
    body = nl[:sub0] + nl[sub1 + 2:]   # the subroutine and its blank line set apart
    sm = difflib.SequenceMatcher(None, ol, body, autojunk=False)
    removed, added = [], []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag != "equal": removed += ol[i1:i2]; added += body[j1:j2]
    ok(".bat: every line git had that is gone is a rem (made shorter for the bytes), or one of the two lines with the new variables",
       all(l.strip().lower().startswith("rem ") or "&engine=server')" in l or ' -c 8192 %NGL% !LWARGS!' in l for l in removed), removed)
    simul = [l.replace("!SHAREQ!", "").replace("!CTXARGS!", "-c 8192") for l in added if "!SHAREQ!" in l or "!CTXARGS!" in l]
    ok(".bat: those two lines, with SHAREQ empty and CTXARGS -c 8192, are git's lines exactly",
       len(simul) == 2 and all(s in ol for s in simul), simul)
    other = [l for l in added if not l.strip().lower().startswith("rem ") and "!SHAREQ!" not in l and "!CTXARGS!" not in l]
    ok(".bat: the only other lines added are the address capture, its clearing, and call :share_prep",
       sorted(l.strip() for l in other) == sorted(['set "SHAREIP="', 'if not defined SHAREIP set "SHAREIP=!ip!"', "call :share_prep"]), other)
    def at(s): return next((i for i, l in enumerate(nl) if l.strip() == s), -1)
    i_host = at('if "%HOST%"=="0.0.0.0" ('); i_clear = at('set "SHAREIP="'); i_echo = next(i for i, l in enumerate(nl) if "echo Phones on this network:" in l)
    i_cap = at('if not defined SHAREIP set "SHAREIP=!ip!"'); i_call = at("call :share_prep")
    i_open = next(i for i, l in enumerate(nl) if "Start-Process (" in l and "engine=server" in l); i_srv = next(i for i, l in enumerate(nl) if l.startswith('"%BIN%" -m'))
    ok(".bat: SHAREIP cleared in the share block before the loop, taken after the Phones line (the first one printed), call before the browser and the server",
       i_host < i_clear < i_echo < i_cap < i_call < i_open < i_srv, [i_host, i_clear, i_echo, i_cap, i_call, i_open, i_srv])
    sub = nl[sub0:sub1 + 1]; st = "\n".join(sub)
    ok(".bat :share_prep: CTXARGS -c 8192 and SHAREQ empty before anything else, and it returns there without share",
       sub[5] == 'set "CTXARGS=-c 8192"' and sub[6] == 'set "SHAREQ="' and sub[7] == 'if not "%HOST%"=="0.0.0.0" exit /b 0' and all(l.startswith("rem ") for l in sub[1:5]), sub[:8])
    ok(".bat :share_prep: CTXARGS in share is --metrics --no-slots -np !NP! -c !SHARECTX!, SHARECTX 8192*NP",
       'set "CTXARGS=--metrics --no-slots -np !NP! -c !SHARECTX!"' in sub and "set /a SHARECTX=8192*NP" in sub, st)
    ok(".bat :share_prep: 2 slots, 4 for a 35B-A3B with 36000 MB or more (the same line as start-lantern.sh)",
       'set "NP=2"' in sub and 'if /I not "!MNAME:35B-A3B=!"=="!MNAME!" if !MEM! GEQ 36000 set "NP=4"' in sub and b"-ge 36000" in NEW_SH, st)
    ok(".bat :share_prep: LANTERN_SHARE_SLOTS taken only when it is one of 1 to 8, else said",
       'if defined LANTERN_SHARE_SLOTS for %%n in (1 2 3 4 5 6 7 8) do if "!LANTERN_SHARE_SLOTS!"=="%%n" set "SS=%%n"' in sub
       and any("is not a whole number from 1 to 8, so Lantern uses !NP!." in l for l in sub) and 'if defined SS set "NP=!SS!"' in sub, st)
    ok(".bat :share_prep: SHAREQ is &share=http://!SHAREIP!:%PORT%/ only when an address was found",
       any(('if defined SHAREIP set "SHAREQ=&share=http://!SHAREIP!:%PORT%/' + j + '"') in sub for j in ("", "#join=!JOIN!")), st)   # (1.24.60) or with the join code
    ok(".bat: the address opened ends &engine=server!SHAREQ!", nl[i_open].endswith("'&engine=server!SHAREQ!')\""), nl[i_open][-80:])
    ok(".bat: the server line takes !CTXARGS! where -c 8192 stood", nl[i_srv] == '"%BIN%" -m "!M!" !MMARG! --path "%SITE%" --host %HOST% --port %PORT% !CTXARGS! %NGL% !LWARGS!', nl[i_srv])
    ok(".bat :share_prep: the same sentence as start-lantern.sh for the slots",
       "echo Sharing: the AI answers up to !NP! questions at once, each with room for 8192 tokens; more wait their turn." in sub
       and b"Sharing: the AI answers up to $NP questions at once, each with room for 8192 tokens; more wait their turn." in NEW_SH, st)
    ok(".bat :share_prep: says plainly, and truly, that this window does not keep Windows awake (round 2: not 'cannot'; no program claimed)",
       "echo This window does not keep Windows awake: keep this computer plugged in, and set its sleep to Never in its power settings while others use it." in sub
       and "cannot keep Windows awake" not in st and not re.search(r"powercfg|SetThreadExecutionState", st, re.I), st)
    ok(".bat :share_prep: with an address, only that the AI tile MAY show it as a code (round 3: the page may refuse the first ipconfig address)",
       "if defined SHAREIP echo Lantern's AI tile on this computer may show that address as a code that phones can scan." in sub
       and not re.search(r"page on this computer shows", raw.decode("latin1")), st)
    ok(".bat: nothing in it says Windows is kept awake", not re.search(r"Windows (is|will be) kept awake|keeps? Windows awake", raw.decode("latin1").replace("does not keep Windows awake", "")), "")
    ok(".bat :share_prep: no parenthesised block (a path with a bracket cannot break it)", not any(l.rstrip().endswith("(") for l in sub), st)
    CMD = shutil.which("cmd.exe") or shutil.which("cmd")
    PS = shutil.which("pwsh") or shutil.which("powershell")
    print(".BAT RUN SKIPPED (no cmd.exe here): its share lines were checked as text only" if not CMD else "(cmd.exe found, but this test does not run the .bat: it starts a server)")
    if PS: print("(PowerShell present, but the .bat's share lines are cmd, not PowerShell: nothing more to run)")

try:
    ran = []
    for p, fn in (("A", part_a), ("B", part_b), ("C", part_c), ("D", part_d), ("E", part_e), ("F", part_f)):
        try: fn()
        except Exception as x:
            import traceback
            traceback.print_exc()
            fails.append("crash"); print("FAIL [%s] the test itself stopped: %s" % (p, "".join(traceback.format_exception_only(type(x), x)).strip()))
        ran.append(p)
finally:
    cleanup()
print("Parts run: %s (%d passed, %d failed; %.0f s; %s)" % (" ".join(ran), passes[0], len(fails), time.time() - T_START, ROOT))
print(("SHARE KIT CHECKS FAILED: %d" % len(fails)) if fails else "ALL SHARE KIT CHECKS PASS")
sys.exit(1 if fails else 0)
