# review_share_kit_1258.py -- a reviewer's own tries at the start scripts' share mode (1.24.58, order k1 of
# agent/orders/2026-12-14-remote/spec.md; s1-remote.md order R2). Written by someone who did not write the change.
#   N  without share (no word, server, auto, builtin, every model word, novision, gpu, nodownload, words in capitals,
#      words in other orders, MODEL=, LANTERN_UI, NO_BROWSER, LANTERN_SHARE_SLOTS alone, memory sizes, a library or
#      not, Lantern Watch, setup-kit's offer, a Mac, failures, Ctrl-C / kill / terminal closed): the script now and the
#      script as it was (old/start-lantern.sh beside this file, or tests/fixtures/review_share_kit_1258/) give the same
#      llama-server argv, stdout, stderr, opened address, exit code and processes left running.
#   S  share: the exact argv (the old share argv with -c 8192 replaced by --metrics --no-slots -np N -c 8192*N, nothing
#      else), N for each model and memory, LANTERN_SHARE_SLOTS good and hostile (nothing run), share with other words,
#      what is printed (the old lines all kept, in order; only the new sentences added; each true).
#   P  the address handed to the page: the first IPv4 printed for phones (several, none, IPv6, a Docker bridge, a VPN,
#      hostname missing or failing, a Mac's ipconfig, another port, a port moved because the first was busy); and a
#      check of my own that the address given is one the page's rule accepts whenever one was printed.
#   W  keeping awake: Mac caffeinate -i -w <live server pid>; Linux systemd-inhibit (works, fails, hangs, missing); the
#      sentence printed matches what happened; nothing is left running after the server ends or the script is
#      interrupted (SIGINT, SIGTERM, Ctrl-C to the group, the terminal closed: SIGHUP to the group, SIGHUP to the script).
#   B  start-lantern.bat as text (no cmd.exe here: read, not run): CRLF, ASCII, the offsets older windows read on from,
#      every changed line, share_prep, keeping Windows awake.
# Usage: python3 review_share_kit_1258.py [repo root]      REVIEW_SH=bash runs the scripts with bash as well as sh.
import json, os, re, shutil, signal, socket, subprocess, sys, tempfile, threading, time
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1: ROOT = os.path.abspath(sys.argv[1])
elif os.path.isdir(os.path.join(os.path.dirname(HERE), "kit")): ROOT = os.path.dirname(HERE)
else: ROOT = "/home/claude/lantern_office_suite"
KIT = os.path.join(ROOT, "kit")
OLD_DIR = None
for d in (os.path.join(HERE, "old"), os.path.join(ROOT, "tests", "fixtures", "review_share_kit_1258"), os.path.join(HERE, "fixtures", "review_share_kit_1258")):
    if os.path.isfile(os.path.join(d, "start-lantern.sh")): OLD_DIR = d; break
T0 = time.time()
lock = threading.Lock()
fails, passes = [], [0]
def ok(name, cond, info=""):
    with lock:
        if cond: passes[0] += 1
        else:
            fails.append(name)
            print("FAIL %s%s" % (name, ("  -- got: " + str(info)[-900:]) if info != "" else ""), flush=True)

if not OLD_DIR:
    print("FAIL the scripts as they were (old/start-lantern.sh) are not beside this file"); print("SHARE KIT REVIEW CHECKS FAILED: 1"); sys.exit(1)
OLD_SH = open(os.path.join(OLD_DIR, "start-lantern.sh"), "rb").read()
OLD_BAT = open(os.path.join(OLD_DIR, "start-lantern.bat"), "rb").read()
NEW_SH = open(os.path.join(KIT, "start-lantern.sh"), "rb").read()
NEW_BAT = open(os.path.join(KIT, "start-lantern.bat"), "rb").read()

TMP = tempfile.mkdtemp(prefix="rev-share-")
# A machine's init reaps an orphan at once; this session's does not (a killed orphan stays a zombie, and kill -0 on a
# zombie succeeds). So this harness takes the orphans of its runs (a child subreaper) and reaps them as init would.
POPEN_LOCK = threading.Lock(); MINE = set()
try:
    import ctypes; ctypes.CDLL(None, use_errno=True).prctl(36, 1, 0, 0, 0)   # PR_SET_CHILD_SUBREAPER
except Exception: pass
def _reaper():
    me = os.getpid()
    while True:
        with POPEN_LOCK:
            for d in os.listdir("/proc"):
                if not d.isdigit() or int(d) in MINE: continue
                try: f = open("/proc/%s/stat" % d).read().rsplit(")", 1)[1].split()
                except Exception: continue
                if f[0] == "Z" and int(f[1]) == me:
                    try: os.waitpid(int(d), os.WNOHANG)
                    except Exception: pass
        time.sleep(0.05)
threading.Thread(target=_reaper, daemon=True).start()
_ports = set()
def free_port():
    while True:
        s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close()
        with lock:
            if p not in _ports and p not in range(8079, 8095): _ports.add(p); return p

def procs_matching(subs):
    out = []
    for d in os.listdir("/proc"):
        if not d.isdigit() or int(d) == os.getpid(): continue
        try:
            cmd = open("/proc/%s/cmdline" % d, "rb").read().replace(b"\0", b" ").decode("utf-8", "replace").strip()
            st = open("/proc/%s/stat" % d).read()
        except Exception: continue
        if st.rsplit(")", 1)[-1].split()[0] == "Z": continue   # a zombie is not running
        if cmd and any(s in cmd for s in subs): out.append((int(d), cmd))
    return out
def kill_all(subs):
    for pid, _ in procs_matching(subs):
        try: os.kill(pid, signal.SIGKILL)
        except Exception: pass
def cleanup():
    kill_all([TMP])
    shutil.rmtree(TMP, ignore_errors=True)

def wexec(p, text):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w") as f: f.write(text)
    os.chmod(p, 0o755)

PY = sys.executable
# ---- stand-ins (each writes into $REC, the run's own folder) ---------------------------------------------------------
FAKE_SERVER = "#!" + PY + "\n" + r"""import json, os, sys, time, http.server, signal
rec = os.environ["REC"]
with open(os.path.join(rec, "argv.jsonl"), "a") as o: o.write(json.dumps({"pid": os.getpid(), "argv": sys.argv[1:]}) + "\n")
if os.environ.get("FAKE_FAIL"): print("FAKE engine failed", flush=True); sys.exit(3)
port = int(sys.argv[sys.argv.index("--port") + 1])
print("FAKE server " + os.path.basename(sys.argv[sys.argv.index("-m") + 1]), flush=True)
linger = float(os.environ.get("FAKE_LINGER", "0")); first = [None]
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200); self.end_headers(); self.wfile.write(b'{"status":"ok"}')
        if first[0] is None: first[0] = time.time()
    def log_message(self, *a): pass
s = http.server.HTTPServer(("127.0.0.1", port), H); s.timeout = 0.1
t0 = time.time()
while time.time() - t0 < 90:
    s.handle_request()
    if first[0] is not None and time.time() - first[0] >= linger: break
"""
FAKE_KIWIX = "#!" + PY + "\n" + r"""import os, sys, socket
a = sys.argv[1:]; port = int(a[a.index("--port") + 1])
open(os.path.join(os.environ["REC"], "kiwix.txt"), "a").write(" ".join(a) + "\n")
s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1); s.bind(("127.0.0.1", port)); s.listen(8)
while True:
    c, _ = s.accept(); c.close()
"""
FAKE_WATCH = "#!" + PY + "\n" + r"""import os, sys, time
a = sys.argv[1:]
if a and a[0] == "plan": print("Lantern Watch (stand-in): plan"); print("ARGS=--prio -1"); sys.exit(0)
if a and a[0] == "watch":
    pid = int(a[a.index("--engine-pid") + 1])
    while True:
        try: os.kill(pid, 0)
        except OSError: break
        time.sleep(0.1)
"""
OPENER = "#!/bin/sh\nprintf '%s\\n' \"$1\" >> \"$REC/opened.txt\"\n"
HOSTNAME = ("#!/bin/sh\nif [ \"$1\" = -I ]; then [ -n \"${FAKE_HOSTNAME_FAIL:-}\" ] && { echo 'hostname: invalid option' >&2; exit 1; }\n"
            "printf '%b\\n' \"${FAKE_IPS:-}\"; exit 0; fi\necho fakehost\n")
UNAME_MAC = "#!/bin/sh\ncase \"$1\" in -s) echo Darwin ;; -m) echo arm64 ;; *) echo Darwin ;; esac\n"
SYSCTL = "#!/bin/sh\necho \"${FAKE_MEMSIZE:-17179869184}\"\n"
IPCONFIG = ("#!/bin/sh\n[ \"$1\" = getifaddr ] || exit 1\ncase \"$2\" in en0) v=\"${FAKE_EN0:-}\" ;; en1) v=\"${FAKE_EN1:-}\" ;; *) v= ;; esac\n"
            "[ -n \"$v\" ] && { echo \"$v\"; exit 0; }\nexit 1\n")
SCUTIL = "#!/bin/sh\n[ \"$1 $2\" = \"--get LocalHostName\" ] && [ -n \"${FAKE_LHN:-}\" ] && { printf '%s\\n' \"$FAKE_LHN\"; exit 0; }\nexit 1\n"
CAFFEINATE = ("#!/bin/sh\nw=\"\"; p=\"\"; for a in \"$@\"; do [ \"$p\" = -w ] && w=$a; p=$a; done\nalive=no; [ -n \"$w\" ] && kill -0 \"$w\" 2>/dev/null && alive=yes\n"
              "printf '%s|%s|%s\\n' \"$$\" \"$alive\" \"$*\" >> \"$REC/caff.txt\"\n"
              "[ -n \"$w\" ] && while kill -0 \"$w\" 2>/dev/null; do sleep 0.1; done\nexit 0\n")
INHIBIT = ("#!/bin/sh\nprintf '%s|' \"$$\" >> \"$REC/inhibit.txt\"; for a in \"$@\"; do printf '%s\\t' \"$a\" >> \"$REC/inhibit.txt\"; done; echo >> \"$REC/inhibit.txt\"\n"
           "case \"${FAKE_INHIBIT:-ok}\" in fail) echo 'Failed to inhibit: Access denied' >&2; exit 1 ;; hang) while :; do sleep 0.2; done ;; esac\n"
           "while [ $# -gt 0 ]; do case \"$1\" in --*) shift ;; *) break ;; esac; done\n\"$@\"\nexit $?\n")
SETUP = "#!/bin/sh\necho \"setup-kit (stand-in): $*\"\nexit 0\n"
STANDINS = {"xdg-open": OPENER, "open": OPENER, "hostname": HOSTNAME, "caffeinate": CAFFEINATE, "systemd-inhibit": INHIBIT,
            "scutil": SCUTIL, "uname": UNAME_MAC, "sysctl": SYSCTL, "ipconfig": IPCONFIG}
SB = os.path.join(TMP, "standins")
for n, t in STANDINS.items(): wexec(os.path.join(SB, n), t)
# the system's programs without any the stand-ins replace (and without nvidia-smi, llama-server, kiwix-serve)
HIDE = set(STANDINS) | {"nvidia-smi", "llama-server", "kiwix-serve", "zenity", "kdialog"}
SYS_BIN = os.path.join(TMP, "sys")
os.makedirs(SYS_BIN)
for d in ["/usr/local/sbin", "/usr/local/bin", "/usr/sbin", "/usr/bin", "/sbin", "/bin"] + os.environ.get("PATH", "").split(os.pathsep):   # (1.24.60) the system's own first
    if not d or not os.path.isdir(d) or d.startswith(TMP): continue
    for n in os.listdir(d):
        f = os.path.join(d, n)
        if n in HIDE or os.path.lexists(os.path.join(SYS_BIN, n)) or not os.path.isfile(f) or not os.access(f, os.X_OK): continue
        os.symlink(f, os.path.join(SYS_BIN, n))
if not os.path.lexists(os.path.join(SYS_BIN, "uname")):
    for d in ("/usr/bin", "/bin"):
        if os.path.exists(os.path.join(d, "uname")): os.symlink(os.path.join(d, "uname"), os.path.join(SYS_BIN, "uname")); break
REAL_UNAME = [p for p in ("/usr/bin/uname", "/bin/uname") if os.path.exists(p)][0]
_bins = {}
def bin_with(names, mac=False):
    key = tuple(sorted(names)) + (("mac",) if mac else ())
    with lock:
        if key in _bins: return _bins[key]
        d = os.path.join(TMP, "bin-%d" % len(_bins)); os.makedirs(d)
        for n in names: os.symlink(os.path.join(SB, n), os.path.join(d, n))
        if mac:
            for n in ("uname", "sysctl", "ipconfig"): os.symlink(os.path.join(SB, n), os.path.join(d, n))
        else: os.symlink(REAL_UNAME, os.path.join(d, "uname"))
        _bins[key] = d; return d
BASE = ["xdg-open", "open", "hostname"]

M35, M9, M4, M2, M08 = ("Qwen3.5-35B-A3B-UD-IQ4_XS.gguf", "Qwen3.5-9B-Q4_K_M.gguf", "Qwen3.5-4B-Q4_K_M.gguf",
                         "Qwen3.5-2B-Q4_K_M.gguf", "Qwen3.5-0.8B-Q4_K_M.gguf")
ALLM = (M35, M9, M4, M2, M08)
_n = [0]
def make(script, models=ALLM, mmproj=(), library=False, kiwix=True, watch=False, setup=False, mac=False, engine=True,
         site=True, page=True, extra_models=()):
    with lock: _n[0] += 1; n = _n[0]
    L = os.path.join(TMP, "L%03d" % n); k = os.path.join(L, "kit")
    os.makedirs(os.path.join(k, "models")); os.makedirs(os.path.join(L, "site"))
    if site: open(os.path.join(L, "site", "index.html"), "w").write('<script>var Lantern = { version: "1.24.58" };</script>')
    if page: open(os.path.join(L, "Lantern_Office_Suite.html"), "w").write("<!doctype html><title>Lantern</title>")
    open(os.path.join(k, "start-lantern.sh"), "wb").write(script); os.chmod(os.path.join(k, "start-lantern.sh"), 0o755)
    shutil.copy(os.path.join(KIT, "lantern-engine.sh"), k)
    for m in tuple(models) + tuple(extra_models): open(os.path.join(k, "models", m), "wb").write(b"GGUF" + b"\0" * 2000)
    for m in mmproj: open(os.path.join(k, "models", m), "wb").write(b"GGUF" + b"\0" * 300)
    osd = "mac" if mac else "linux"
    if engine: wexec(os.path.join(k, "engine", osd, "llama-server"), FAKE_SERVER)
    if library:
        os.makedirs(os.path.join(k, "library")); open(os.path.join(k, "library", "wiki_en_all.zim"), "wb").write(b"ZIM\0")
        if kiwix: wexec(os.path.join(k, "engine", osd, "kiwix", "kiwix-serve"), FAKE_KIWIX)
    if watch: wexec(os.path.join(k, "lantern-watch.py"), FAKE_WATCH)
    if setup: wexec(os.path.join(k, "setup-kit.sh"), SETUP)
    os.makedirs(os.path.join(L, "rec"))
    return L

CLEAR = ("NO_BROWSER", "LANTERN_UI", "MODEL", "LANTERN_VRAM_MB", "LANTERN_SHARE_SLOTS", "LANTERN_WATCH_PORT", "LANTERN_PRIO",
         "LANTERN_AUTO_DOWNLOAD", "LANTERN_MEM_MB", "PORT", "LIBRARY_PORT", "HOST", "SHARE", "NP", "APID", "SHAREQ", "IPS",
         "http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "all_proxy")
def run(L, words, env=None, path=None, sig=None, shell="sh", linger=None, port=None, timeout=30):
    """runs kit/start-lantern.sh in L; sig: (signal, 'script'|'group') sent once the address is opened"""
    rec = os.path.join(L, "rec")
    for f in os.listdir(rec): os.remove(os.path.join(rec, f))
    e = {k: v for k, v in os.environ.items() if k not in CLEAR}
    e.update({"PATH": (path or bin_with(BASE)) + os.pathsep + SYS_BIN, "LANTERN_MEM_MB": "16000", "LANTERN_NO_PAUSE": "1",
              "LANTERN_AUTO_DOWNLOAD": "0", "PORT": str(port or free_port()), "LIBRARY_PORT": str(free_port()),
              "LANTERN_WATCH_PORT": str(free_port()), "NO_PROXY": "*", "no_proxy": "*", "REC": rec,
              "FAKE_LINGER": "0" if linger is None else str(linger), "FAKE_IPS": "192.168.1.20 10.0.0.5", "HOME": L})
    for k, v in (env or {}).items():
        if v is None: e.pop(k, None)
        else: e[k] = v
    fo = open(os.path.join(L, "stdout.txt"), "wb"); fe = open(os.path.join(L, "stderr.txt"), "wb")
    with POPEN_LOCK:
        p = subprocess.Popen([shell, os.path.join(L, "kit", "start-lantern.sh")] + list(words), cwd=os.path.join(L, "kit"), env=e,
                             stdin=subprocess.DEVNULL, stdout=fo, stderr=fe, start_new_session=True)
        MINE.add(p.pid)
    fo.close(); fe.close()
    res = {"sent": None}
    if sig:
        t = time.time()
        while time.time() - t < 15 and not os.path.exists(os.path.join(rec, "opened.txt")) and p.poll() is None: time.sleep(0.05)
        time.sleep(0.4)
        try:
            if sig[1] == "group": os.killpg(p.pid, sig[0])
            else: os.kill(p.pid, sig[0])
            res["sent"] = sig
        except Exception: pass
    try:
        p.wait(timeout=timeout); ended = True
    except subprocess.TimeoutExpired:
        ended = False
        try: os.killpg(p.pid, signal.SIGKILL)
        except Exception: pass
        p.wait()
    out = open(os.path.join(L, "stdout.txt"), "rb").read(); err = open(os.path.join(L, "stderr.txt"), "rb").read()
    rc = p.returncode
    time.sleep(0.2)
    def rd(n):
        f = os.path.join(rec, n)
        return open(f).read() if os.path.exists(f) else ""
    servers = [json.loads(l) for l in rd("argv.jsonl").splitlines() if l.strip()]
    left_now = [c for _, c in procs_matching([L])]
    res.update({"out": out.decode("utf-8", "replace"), "err": err.decode("utf-8", "replace"), "rc": rc, "ended": ended,
                "argv": servers[0]["argv"] if servers else None, "pid": servers[0]["pid"] if servers else None,
                "nservers": len(servers), "url": [u.split("#join=")[0] for u in rd("opened.txt").splitlines() if u], "caff": rd("caff.txt"),   # (1.24.60) the join code: tests/join_kit.py
                "inhibit": rd("inhibit.txt"), "left": left_now, "port": e["PORT"], "libport": e["LIBRARY_PORT"],
                "wport": e["LANTERN_WATCH_PORT"], "L": L, "kiwix": rd("kiwix.txt")})
    return res
def settle(r, secs=4.0):
    """what of the run is still running after secs (a share helper given time to see its server gone)"""
    t = time.time()
    while time.time() - t < secs:
        if not procs_matching([r["L"]]) and not (r["pid"] and procs_matching(["lantern-share %d" % r["pid"]])): break
        time.sleep(0.1)
    left = [c for _, c in procs_matching([r["L"]])]
    if r["pid"]: left += [c for _, c in procs_matching(["lantern-share %d" % r["pid"]])]
    return left
def kinds(cmds):
    out = []
    for c in cmds:
        for k in ("llama-server", "kiwix-serve", "caffeinate", "systemd-inhibit", "lantern-watch", "lantern-share"):
            if k in c: out.append(k); break
        else: out.append("other:" + c[:60])
    return sorted(out)
def even(r):
    L = r["L"]
    def f(s):
        s = s.replace(os.path.realpath(L), "<L>").replace(L, "<L>")
        for k, v in (("port", "<PORT>"), ("libport", "<LIBPORT>"), ("wport", "<WPORT>")): s = s.replace(r[k], v)
        s = re.sub(r"(kill )\d+", r"\1<PID>", s)
        return re.sub(r"([?&]t=)\d+", r"\1<T>", s)
    a = list(r["argv"] or [])   # (1.24.60) the join code: tests/join_kit.py checks it
    if "--api-key-file" in a: i = a.index("--api-key-file"); del a[i:i + 2]
    out = re.sub(r"(?m)^Join code for phones and tablets: [A-Z0-9]{4}-[A-Z0-9]{4} \(a new one each time Lantern starts with share\)\n", "", r["out"])
    return {"out": f(out), "err": f(re.sub(r"(?m)#join=[A-Z0-9]{8}$", "", r["err"])), "url": [f(u) for u in r["url"]], "rc": r["rc"],
            "argv": [f(x) for x in a] if r["argv"] else None, "nservers": r["nservers"], "kiwix": f(r["kiwix"])}

def fv(a, flag): return [a[i + 1] for i in range(len(a) - 1) if a[i] == flag] if a else []
FORBIDDEN = {"--tools", "--agent", "-ag", "--props", "--ui-mcp-proxy", "--webui-mcp-proxy", "--api-key",
             "--slot-save-path", "--slots", "-kvu", "--kv-unified"}
ALL_SHARE_ARGV = []

# ================================================================================================================ N
def n_case(name, words, env=None, lay=None, path_names=None, mac=False, sig=None, linger=None, shell="sh"):
    lay = dict(lay or {})
    if mac: lay["mac"] = True
    Lo = make(OLD_SH, **lay); Ln = make(NEW_SH, **lay)
    path = bin_with(path_names or BASE, mac)
    def fill(L):
        e = dict(env or {})
        if (e.get("MODEL") or "").startswith("@models/"): e["MODEL"] = os.path.join(L, "kit", "models", e["MODEL"][8:])
        return e
    ro = run(Lo, words, fill(Lo), path, sig=sig, linger=linger, shell=shell)
    lo = kinds(settle(ro, 3 if sig else 1.5)); kill_all([Lo])
    rn = run(Ln, words, fill(Ln), path, sig=sig, linger=linger, shell=shell)
    ln = kinds(settle(rn, 3 if sig else 1.5)); kill_all([Ln])
    eo, en = even(ro), even(rn)
    ok("N %s: the old script ran to its end (control)" % name, ro["ended"], ro["out"][-300:] + ro["err"][-300:])
    ok("N %s: llama-server argv as before" % name, eo["argv"] == en["argv"] and eo["nservers"] == en["nservers"], [eo["argv"], en["argv"]])
    ok("N %s: stdout as before" % name, eo["out"] == en["out"], "\n--- old:\n" + eo["out"] + "\n--- new:\n" + en["out"])
    ok("N %s: stderr as before" % name, eo["err"] == en["err"], "\n--- old:\n" + eo["err"] + "\n--- new:\n" + en["err"])
    ok("N %s: the opened address as before" % name, eo["url"] == en["url"], [eo["url"], en["url"]])
    ok("N %s: the exit code as before" % name, eo["rc"] == en["rc"], [eo["rc"], en["rc"]])
    ok("N %s: the same processes left running" % name, lo == ln, [lo, ln])
    ok("N %s: the library started the same way" % name, eo["kiwix"] == en["kiwix"], [eo["kiwix"], en["kiwix"]])
    ok("N %s: no caffeinate, no systemd-inhibit" % name, not rn["caff"] and not rn["inhibit"], [rn["caff"], rn["inhibit"]])
    for u in rn["url"]: ok("N %s: no share= in the address" % name, "share=" not in u, u)

def part_n(pool):
    V9 = ("mmproj-Qwen3.5-9B-F16.gguf",)
    cases = [
        ("no word", [], {}, {}),
        ("server", ["server"], {}, {}),
        ("SERVER", ["SERVER"], {}, {}),
        ("auto", ["auto"], {}, {}),
        ("Auto", ["Auto"], {}, {}),
        ("auto with a pretend graphics card", ["auto"], {"LANTERN_VRAM_MB": "24000"}, {}),
        ("builtin with a library", ["builtin"], {}, {"library": True}),
        ("BUILTIN", ["BUILTIN"], {}, {}),
        ("builtin with no page", ["builtin"], {}, {"page": False}),
        ("builtin with a library and no kiwix-serve", ["builtin"], {}, {"library": True, "kiwix": False}),
        ("35b", ["35b"], {}, {}), ("35B", ["35B"], {}, {}), ("9b", ["9b"], {}, {}), ("9B", ["9B"], {}, {}),
        ("4b", ["4b"], {}, {}), ("4B", ["4B"], {}, {}), ("2b", ["2b"], {}, {}), ("2B", ["2B"], {}, {}),
        ("0.8b", ["0.8b"], {}, {}), ("0.8B", ["0.8B"], {}, {}),
        ("35b with no 35B file", ["35b"], {}, {"models": (M4, M9)}),
        ("vision part present", [], {}, {"mmproj": V9}),
        ("novision with a vision part", ["novision"], {}, {"mmproj": V9}),
        ("gpu", ["gpu"], {}, {}),
        ("gpu novision 9b", ["gpu", "novision", "9b"], {}, {"mmproj": V9}),
        ("2b gpu novision nodownload", ["2b", "gpu", "novision", "nodownload"], {}, {}),
        ("setup-kit's offer (auto download on)", [], {"LANTERN_AUTO_DOWNLOAD": None}, {"setup": True}),
        ("nodownload with setup-kit", ["nodownload"], {"LANTERN_AUTO_DOWNLOAD": None}, {"setup": True}),
        ("auto 9b", ["auto", "9b"], {}, {}),
        ("9b auto", ["9b", "auto"], {}, {}),
        ("server builtin", ["server", "builtin"], {}, {}),
        ("builtin server", ["builtin", "server"], {}, {}),
        ("auto server", ["auto", "server"], {}, {}),
        ("9b 4b", ["9b", "4b"], {}, {}),
        ("an unknown word", ["hello"], {}, {}),
        ("SHARE in capitals (not the word share)", ["SHARE"], {}, {}),
        ("Share", ["Share"], {}, {}),
        ("shared", ["shared"], {}, {}),
        ("--share", ["--share"], {}, {}),
        ("MODEL=the 4B", [], {"MODEL": "@models/" + M4}, {}),
        ("MODEL=a 35B file", [], {"MODEL": "@models/" + M35, "LANTERN_MEM_MB": "64000"}, {}),
        ("MODEL=missing", [], {"MODEL": "/nowhere/x.gguf"}, {}),
        ("MODEL with a space in its name", [], {"MODEL": "@models/My Model 4B.gguf"}, {"extra_models": ("My Model 4B.gguf",)}),
        ("MODEL and auto", ["auto"], {"MODEL": "@models/" + M9}, {}),
        ("LANTERN_UI=1", [], {"LANTERN_UI": "1"}, {}),
        ("LANTERN_UI=1 builtin", ["builtin"], {"LANTERN_UI": "1"}, {"library": True}),
        ("NO_BROWSER=1", [], {"NO_BROWSER": "1"}, {}),
        ("LANTERN_SHARE_SLOTS=3 alone", [], {"LANTERN_SHARE_SLOTS": "3"}, {}),
        ("LANTERN_SHARE_SLOTS=$(id) alone", [], {"LANTERN_SHARE_SLOTS": "$(id)"}, {}),
        ("LANTERN_SHARE_SLOTS=9 alone, 35B at 64000", [], {"LANTERN_SHARE_SLOTS": "9", "LANTERN_MEM_MB": "64000"}, {}),
        ("a library (server)", [], {}, {"library": True}),
        ("a library without kiwix-serve", [], {}, {"library": True, "kiwix": False}),
        ("Lantern Watch present", [], {}, {"watch": True}),
        ("Lantern Watch, 9b, a vision part", ["9b"], {}, {"watch": True, "mmproj": V9}),
        ("the engine stops at once", [], {"FAKE_FAIL": "1"}, {}),
        ("no models", [], {}, {"models": ()}),
        ("no site", [], {}, {"site": False}),
        ("no engine", [], {}, {"engine": False}),
        ("memory 3000", [], {"LANTERN_MEM_MB": "3000"}, {}),
        ("memory 6000", [], {"LANTERN_MEM_MB": "6000"}, {}),
        ("memory 8000", [], {"LANTERN_MEM_MB": "8000"}, {}),
        ("memory 30000", [], {"LANTERN_MEM_MB": "30000"}, {}),
        ("memory 64000", [], {"LANTERN_MEM_MB": "64000"}, {}),
        ("no addresses", [], {"FAKE_IPS": ""}, {}),
        ("HOST, SHARE, NP, APID, SHAREQ in the environment", [], {"HOST": "0.0.0.0", "SHARE": "1", "NP": "7", "APID": "1", "SHAREQ": "&share=x"}, {}),
    ]
    jobs = []
    for name, words, env, lay in cases:
        jobs.append(pool.submit(_n_job, name, words, env, lay, None, False))
    # every stand-in on the PATH (a Linux with systemd-inhibit, caffeinate, scutil)
    ALLN = BASE + ["caffeinate", "systemd-inhibit", "scutil"]
    jobs.append(pool.submit(_n_job, "every stand-in on PATH", [], {}, {}, ALLN, False))
    jobs.append(pool.submit(_n_job, "hostname missing", [], {}, {}, ["xdg-open", "open"], False))
    # a Mac
    MAC = BASE + ["caffeinate", "scutil"]
    menv = {"FAKE_EN0": "192.168.1.30", "FAKE_LHN": "Adams-Mac", "LANTERN_MEM_MB": None, "FAKE_MEMSIZE": "68719476736"}
    for name, words, lay in (("a Mac, no word", [], {}), ("a Mac, 35b", ["35b"], {}), ("a Mac, builtin", ["builtin"], {"library": True}),
                             ("a Mac, a library", [], {"library": True}), ("a Mac, auto", ["auto"], {}), ("a Mac, 4b novision", ["4b", "novision"], {})):
        jobs.append(pool.submit(_n_job, name, words, menv, lay, MAC, True))
    jobs.append(pool.submit(_n_job, "a Mac without caffeinate or scutil", [], menv, {}, BASE, True))
    # interrupted, as before (the server lingers until stopped)
    for sname, sig in (("SIGINT to the script", (signal.SIGINT, "script")), ("SIGTERM to the script", (signal.SIGTERM, "script")),
                       ("Ctrl-C (SIGINT to the group)", (signal.SIGINT, "group")), ("the terminal closed (SIGHUP to the group)", (signal.SIGHUP, "group")),
                       ("SIGHUP to the script alone", (signal.SIGHUP, "script"))):
        jobs.append(pool.submit(_n_job, "interrupted: " + sname, [], {}, {"library": True, "watch": True}, BASE + ["caffeinate", "systemd-inhibit"], False, sig, 40))
    jobs.append(pool.submit(_n_job, "interrupted on a Mac: Ctrl-C", [], menv, {}, MAC, True, (signal.SIGINT, "group"), 40))
    return jobs
def _n_job(name, words, env, lay, path_names, mac, sig=None, linger=None):
    try: n_case(name, words, env, lay, path_names, mac, sig, linger)
    except Exception as x:
        import traceback; ok("N %s: ran" % name, False, traceback.format_exc()[-600:])

# ================================================================================================================ S
def s_pair(name, words, env=None, lay=None, path_names=None, mac=False, linger=2.5, shell="sh", port=None):
    """the old script and the new with the same words (share included): new runs returned with the old beside it"""
    lay = dict(lay or {})
    if mac: lay["mac"] = True
    Lo = make(OLD_SH, **lay); Ln = make(NEW_SH, **lay)
    env = dict(env or {})
    path = bin_with(path_names or BASE + ["systemd-inhibit"], mac)
    def fill(L):
        e = dict(env)
        if (e.get("MODEL") or "").startswith("@models/"): e["MODEL"] = os.path.join(L, "kit", "models", e["MODEL"][8:])
        return e
    ro = run(Lo, words, fill(Lo), path, linger=linger, shell=shell, port=port); settle(ro, 3); kill_all([Lo])
    rn = run(Ln, words, fill(Ln), path, linger=linger, shell=shell, port=port)
    rn["left_after"] = kinds(settle(rn, 4)); kill_all([Ln])
    if rn["argv"]: ALL_SHARE_ARGV.append((name, rn["argv"]))
    return ro, rn

NEW_LINE_RX = [r"^Sharing: the AI answers up to [1-8] questions at once, each with room for 8192 tokens; more wait their turn\.$",
               r"^Lantern's page on this computer shows http://[0-9.]+:(?:[0-9]+|<PORT>)/ as a code that phones can scan\.$",
               r"^This Mac is kept awake while Lantern shares \(caffeinate\)\. Closing its lid can still put it to sleep: keep it open and plugged in\.$",
               r"^This computer is kept from sleeping while Lantern shares \(systemd-inhibit\)\. Closing a laptop's lid can still put it to sleep: keep it open and plugged in\.$",
               r"^Keep this computer awake and plugged in while others use it: if it sleeps, their questions go unanswered\.$",
               r"^Phones on this network, by this Mac's name: http://[A-Za-z0-9-]+\.local:(?:[0-9]+|<PORT>)/$",
               r"^LANTERN_SHARE_SLOTS=.* is not a whole number from 1 to 8, so Lantern uses [24]\.$",
               # round 2 (k2): said in place of the code line when addresses were printed but none is one the page takes
               r"^Lantern's page shows no code to scan for these addresses: phones use an address printed above, typed into their browser\.$"]
def strip_new(out):
    out = re.sub(r"LANTERN_SHARE_SLOTS=[^\n]*(\n[^\n]*)? is not a whole number from 1 to 8, so Lantern uses [24]\.\n", "", out)
    keep = []
    for l in out.split("\n"):
        if any(re.match(rx, l) for rx in NEW_LINE_RX): continue
        keep.append(l)
    return "\n".join(keep)

def s_check(name, ro, rn, np, ip, awake, extra_ok=lambda r: True):
    """np: the slots by the rule; ip: the address by the rule ('' none); awake: 'caff'|'inhibit'|'none'|None (no check)"""
    eo, en = even(ro), even(rn)
    a = rn["argv"]
    ok("S %s: the server started" % name, a is not None, rn["out"][-500:] + rn["err"][-300:])
    if a is None or ro["argv"] is None: return
    exp = []
    for x in eo["argv"]:
        if x == "8192" and exp and exp[-1] == "-c": exp.pop(); exp += ["--metrics", "--no-slots", "-np", str(np), "-c", str(8192 * np)]
        else: exp.append(x)
    ok("S %s: argv is the old share argv with -c 8192 replaced by --metrics --no-slots -np %d -c %d" % (name, np, 8192 * np), en["argv"] == exp, [exp, en["argv"]])
    ok("S %s: -c once, -np once, no flag twice" % name, a.count("-c") == 1 and a.count("-np") == 1 and len([x for x in a if x.startswith("-")]) == len(set(x for x in a if x.startswith("-"))), a)
    ok("S %s: no forbidden flag" % name, not (set(a) & FORBIDDEN), sorted(set(a) & FORBIDDEN))
    ok("S %s: --host 0.0.0.0" % name, fv(a, "--host") == ["0.0.0.0"], a)
    ok("S %s: says %d at once" % (name, np), ("Sharing: the AI answers up to %d questions at once, each with room for 8192 tokens; more wait their turn." % np) in rn["out"], rn["out"])
    ok("S %s: every old line kept, in order, only the new sentences added" % name, strip_new(en["out"]) == eo["out"], "\n--- old:\n" + eo["out"] + "\n--- new less its sentences:\n" + strip_new(en["out"]))
    exp_err = eo["err"]
    if ip and eo["url"]: exp_err = exp_err.replace("@@URL " + eo["url"][-1] + "\n", "@@URL " + eo["url"][-1] + "&share=http://%s:<PORT>/\n" % ip)
    ok("S %s: stderr as before (the @@URL line with its share= only)" % name, exp_err == en["err"], [exp_err, en["err"]])
    ok("S %s: exit code as before" % name, eo["rc"] == en["rc"], [eo["rc"], en["rc"]])
    if eo["url"]:
        want = eo["url"][-1] + ("&share=http://%s:<PORT>/" % ip if ip else "")
        ok("S %s: the opened address is the old one%s" % (name, (" + &share=http://%s:PORT/" % ip) if ip else ", no share="), en["url"] and en["url"][-1] == want and len(en["url"]) == len(eo["url"]), [want, en["url"]])
    else: ok("S %s: nothing opened, as before" % name, not en["url"], en["url"])
    if ip is None: ip = "192.168.1.20"
    if ip: ok("S %s: says the address the page shows" % name, ("Lantern's page on this computer shows http://%s:%s/ as a code that phones can scan." % (ip, rn["port"])) in rn["out"], rn["out"])
    else: ok("S %s: says no address for a code when it gives none" % name, "as a code that phones can scan" not in rn["out"], rn["out"])
    kept_c = "This Mac is kept awake" in rn["out"]; kept_i = "is kept from sleeping while Lantern shares" in rn["out"]
    plain = "Keep this computer awake and plugged in" in rn["out"]
    if awake == "caff": ok("S %s: says the Mac is kept awake (caffeinate ran)" % name, kept_c and not plain and not kept_i, rn["out"])
    elif awake == "inhibit": ok("S %s: says systemd-inhibit keeps it awake (it ran)" % name, kept_i and not plain and not kept_c, rn["out"])
    elif awake == "none": ok("S %s: says plainly that the person must keep it awake, and claims nothing" % name, plain and not kept_c and not kept_i, rn["out"])
    ok("S %s: nothing left running 4 s after the server ended" % name, rn["left_after"] == [], rn["left_after"])
    ok("S %s: the script ended" % name, rn["ended"], rn["out"][-300:])

def part_s(pool):
    J = []
    def sub(f, *a): J.append(pool.submit(_guard, f, *a))
    def S(name, words, env, lay, np, ip, awake, path_names=None, mac=False, shell="sh", port=None):
        ro, rn = s_pair(name, words, env, lay, path_names, mac, shell=shell, port=port)
        s_check(name, ro, rn, np, ip, awake)
        return ro, rn
    V9 = ("mmproj-Qwen3.5-9B-F16.gguf",)
    # models and memory
    sub(S, "share, 9B at 16000", ["share"], {}, {}, 2, "192.168.1.20", "inhibit")
    sub(S, "share, 9B with its vision part", ["share"], {}, {"mmproj": V9}, 2, "192.168.1.20", "inhibit")
    sub(S, "share novision with a vision part", ["share", "novision"], {}, {"mmproj": V9}, 2, "192.168.1.20", "inhibit")
    sub(S, "share, the 35B at 64000", ["share"], {"LANTERN_MEM_MB": "64000"}, {}, 4, "192.168.1.20", "inhibit")
    sub(S, "share, the 35B at 36000", ["share"], {"LANTERN_MEM_MB": "36000"}, {}, 4, "192.168.1.20", "inhibit")
    sub(S, "share, the 35B at 35999", ["share"], {"LANTERN_MEM_MB": "35999"}, {}, 2, "192.168.1.20", "inhibit")
    sub(S, "share, the 35B at 30000", ["share"], {"LANTERN_MEM_MB": "30000"}, {}, 2, "192.168.1.20", "inhibit")
    sub(S, "share 35b at 16000", ["share", "35b"], {}, {}, 2, "192.168.1.20", "inhibit")
    sub(S, "share 9b at 64000", ["share", "9b"], {"LANTERN_MEM_MB": "64000"}, {}, 2, "192.168.1.20", "inhibit")
    sub(S, "share 0.8b at 64000", ["share", "0.8b"], {"LANTERN_MEM_MB": "64000"}, {}, 2, "192.168.1.20", "inhibit")
    sub(S, "share 4b at 3000", ["share", "4b"], {"LANTERN_MEM_MB": "3000"}, {}, 2, "192.168.1.20", "inhibit")
    sub(S, "share, MODEL=the 35B at 64000", ["share"], {"MODEL": "@models/" + M35, "LANTERN_MEM_MB": "64000"}, {}, 4, "192.168.1.20", "inhibit")
    sub(S, "share, MODEL=a lower-case 35b-a3b file at 64000", ["share"], {"MODEL": "@models/qwen3.5-35b-a3b-q4_k_m.gguf", "LANTERN_MEM_MB": "64000"},
        {"extra_models": ("qwen3.5-35b-a3b-q4_k_m.gguf",)}, 4, "192.168.1.20", "inhibit")
    sub(S, "share, MODEL=9B at 64000", ["share"], {"MODEL": "@models/" + M9, "LANTERN_MEM_MB": "64000"}, {}, 2, "192.168.1.20", "inhibit")
    sub(S, "share 35b gpu at 64000", ["share", "35b", "gpu"], {"LANTERN_MEM_MB": "64000"}, {}, 4, "192.168.1.20", "inhibit")
    sub(S, "share share", ["share", "share"], {}, {}, 2, "192.168.1.20", "inhibit")
    sub(S, "share auto", ["share", "auto"], {}, {}, 2, "192.168.1.20", "inhibit")
    sub(S, "auto share", ["auto", "share"], {}, {}, 2, "192.168.1.20", "inhibit")
    sub(S, "server share nodownload", ["server", "share", "nodownload"], {"LANTERN_AUTO_DOWNLOAD": None}, {"setup": True}, 2, "192.168.1.20", "inhibit")
    sub(S, "share with Lantern Watch", ["share"], {}, {"watch": True}, 2, "192.168.1.20", "inhibit")
    sub(S, "share with a library", ["share"], {}, {"library": True}, 2, "192.168.1.20", "inhibit")
    sub(S, "share, LANTERN_UI=1", ["share"], {"LANTERN_UI": "1"}, {}, 2, "192.168.1.20", "inhibit")
    sub(S, "share, NO_BROWSER=1 (no address opened)", ["share"], {"NO_BROWSER": "1"}, {}, 2, None, None)
    # LANTERN_SHARE_SLOTS
    for v in "12345678": sub(S, "share, LANTERN_SHARE_SLOTS=%s" % v, ["share"], {"LANTERN_SHARE_SLOTS": v}, {}, int(v), "192.168.1.20", "inhibit")
    sub(S, "share, the 35B at 64000, LANTERN_SHARE_SLOTS=1", ["share"], {"LANTERN_SHARE_SLOTS": "1", "LANTERN_MEM_MB": "64000"}, {}, 1, "192.168.1.20", "inhibit")
    for v in ("0", "9", "10", " ", "2 ", " 2", "02", "+2", "-1", "2.0", "２", "2;rm -rf x", "$(id)", "`id`", "2\n3", "4\n", "&3", "%PATH%"):
        sub(_slots_bad, v)
    sub(_slots_empty)
    # share builtin: the builtin path, as before
    sub(_share_builtin)
    # SHARE in capitals: not the word (as before)
    sub(_share_caps)
    # bash as a Mac's /bin/sh
    sub(S, "share under bash", ["share"], {}, {}, 2, "192.168.1.20", "inhibit", None, False, "bash")
    sub(S, "share on a Mac under bash", ["share"], {"FAKE_EN0": "192.168.1.30", "FAKE_LHN": "Adams-Mac", "LANTERN_MEM_MB": None},
        {}, 2, "192.168.1.30", "caff", BASE + ["caffeinate", "scutil"], True, "bash")
    return J
def _guard(f, *a):
    try: f(*a)
    except Exception as x:
        import traceback; ok("%s: ran" % (a[0] if a else f.__name__), False, traceback.format_exc()[-600:])
def _slots_bad(v):
    name = "share, LANTERN_SHARE_SLOTS=%r" % v
    canary = os.path.join(TMP, "canary-%d" % abs(hash(v)))
    vv = v.replace("id", "touch " + canary) if ("$(" in v or "`" in v) else v
    ro, rn = s_pair(name, ["share"], {"LANTERN_SHARE_SLOTS": vv}, {})
    s_check(name, ro, rn, 2, "192.168.1.20", "inhibit")
    ok("S %s: nothing in it was run" % name, not os.path.exists(canary), canary)
    ok("S %s: says it is not a number from 1 to 8 and uses 2" % name, ("is not a whole number from 1 to 8, so Lantern uses 2.") in rn["out"], rn["out"])
def _slots_empty():
    name = "share, LANTERN_SHARE_SLOTS empty"
    ro, rn = s_pair(name, ["share"], {"LANTERN_SHARE_SLOTS": ""}, {})
    s_check(name, ro, rn, 2, "192.168.1.20", "inhibit")
    ok("S %s: no complaint about an empty value" % name, "is not a whole number" not in rn["out"], rn["out"])
def _share_builtin():
    for words in (["share", "builtin"], ["builtin", "share"]):
        name = " ".join(words)
        ro, rn = s_pair(name, words, {}, {"library": True})
        eo, en = even(ro), even(rn)
        ok("S %s: the builtin path exactly as before (stdout, address, library on 127.0.0.1)" % name,
           eo["out"] == en["out"] and eo["url"] == en["url"] and eo["rc"] == en["rc"] and eo["kiwix"] == en["kiwix"] and "127.0.0.1" in en["kiwix"], [eo, en])
        ok("S %s: no server, no share=, no keep-awake" % name, rn["argv"] is None and all("share=" not in u for u in rn["url"]) and not rn["caff"] and not rn["inhibit"], rn)
def _share_caps():
    for w in ("SHARE", "Share"):
        ro, rn = s_pair("%s (capitals)" % w, [w], {}, {})
        eo, en = even(ro), even(rn)
        ok("S %s: as before (not the word share): argv, stdout, address" % w, eo["argv"] == en["argv"] and eo["out"] == en["out"] and eo["url"] == en["url"], [eo, en])

# ================================================================================================================ P
PAGE_OK = lambda h: _page_priv(h)
def _page_priv(h):   # the page's rule (SHARE_ADDRESS), as read in src/lantern.inner.html
    def num(t, mx): return re.match(r"^(0|[1-9][0-9]{0,4})$", t) is not None and int(t) <= mx
    p = h.split(".")
    if len(p) == 4:
        if not all(num(x, 255) for x in p): return False
        a, b = int(p[0]), int(p[1])
        return a == 10 or (a == 172 and 16 <= b <= 31) or (a == 192 and b == 168) or (a == 169 and b == 254)
    return len(p) >= 2 and p[-1].lower() == "local" and all(re.match(r"^[A-Za-z0-9-]+$", x) for x in p)
def part_p(pool):
    J = []
    def sub(f, *a): J.append(pool.submit(_guard, f, *a))
    def P(name, env, ip, path_names=None, mac=False, page_check=False):
        ro, rn = s_pair(name, ["share"], env, {}, path_names, mac)
        s_check(name, ro, rn, 2, ip, None)
        printed = re.findall(r"^Phones on this network: http://([^:/]+):", rn["out"], re.M)
        got = re.search(r"&share=http://([^:/]+):(\d+)/", rn["url"][-1] if rn["url"] else "")
        if page_check:
            acceptable = [h for h in printed if _page_priv(h)]
            ok("P %s: [beyond the rule's letter] the share= address is one the page accepts, when one printed is" % name,
               not acceptable or (got and _page_priv(got.group(1))), [printed, got and got.group(1)])
        if got: ok("P %s: the share= port is the server's port" % name, got.group(2) == fv(rn["argv"], "--port")[0], [got.group(2), rn["argv"]])
    sub(P, "one address", {"FAKE_IPS": "192.168.1.20"}, "192.168.1.20")
    sub(P, "two addresses", {"FAKE_IPS": "10.1.2.3 192.168.1.20"}, "10.1.2.3")
    sub(P, "no address", {"FAKE_IPS": ""}, "")
    sub(P, "a Docker bridge first", {"FAKE_IPS": "172.17.0.1 192.168.1.20"}, "172.17.0.1")
    sub(P, "IPv6 first", {"FAKE_IPS": "fe80::1c2:3ff:fe4:5 2001:db8::5 192.168.1.20"}, "192.168.1.20")
    sub(P, "IPv6 only", {"FAKE_IPS": "fe80::1 2001:db8::5"}, "")
    sub(P, "addresses on lines and tabs", {"FAKE_IPS": "\\t192.168.1.20\\n10.0.0.5"}, "192.168.1.20")
    sub(P, "hostname -I fails", {"FAKE_HOSTNAME_FAIL": "1"}, "", ["xdg-open", "open", "hostname", "systemd-inhibit"])
    sub(P, "hostname missing", {}, "", ["xdg-open", "open", "systemd-inhibit"])
    sub(P, "a not-an-address first (999.1.1.1)", {"FAKE_IPS": "999.1.1.1 192.168.1.20"}, "192.168.1.20")
    # round 2 (k2): share= carries the first printed address the page takes, so 192.168.1.20 here, not the first printed
    sub(P, "a VPN (CGNAT 100.101.2.3) first", {"FAKE_IPS": "100.101.2.3 192.168.1.20"}, "192.168.1.20", None, False, True)
    sub(P, "a public address first", {"FAKE_IPS": "203.0.113.7 192.168.1.20"}, "192.168.1.20", None, False, True)
    sub(P, "link-local only", {"FAKE_IPS": "169.254.10.20"}, "169.254.10.20", None, False, True)
    MAC = BASE + ["caffeinate", "scutil"]
    sub(P, "a Mac, en0", {"FAKE_EN0": "192.168.1.30", "LANTERN_MEM_MB": None}, "192.168.1.30", MAC, True)
    sub(P, "a Mac, en1 only", {"FAKE_EN1": "10.0.0.31", "LANTERN_MEM_MB": None}, "10.0.0.31", MAC, True)
    sub(P, "a Mac, en0 and en1", {"FAKE_EN0": "10.0.0.9", "FAKE_EN1": "192.168.1.30", "LANTERN_MEM_MB": None}, "10.0.0.9", MAC, True)
    sub(P, "a Mac, none", {"LANTERN_MEM_MB": None}, "", MAC, True)
    sub(_p_port)
    sub(_p_moved)
    for lhn, shown in (("Adams-MacBook-Air", True), ("My Mac", False), ("a&b;c", False), ("-lead", False), ("mac'q", False),
                       ("x\"y", False), ("lantern", True), ("", False), ("a.b", False)):
        sub(_p_lhn, lhn, shown)
    return J
def _p_port():
    ro, rn = s_pair("PORT=9876-ish", ["share"], {}, {}, None, False, port=free_port())
    ok("P another port: share= carries it", rn["url"] and rn["url"][-1].endswith("&share=http://192.168.1.20:%s/" % rn["port"]), rn["url"])
def _p_moved():
    # the asked-for port held by another program: the script moves to a spare one (8083...); share= must follow
    s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    busy = free_port(); s.bind(("127.0.0.1", busy)); s.listen(4)
    stop = [False]
    def serve():
        s.settimeout(0.2)
        while not stop[0]:
            try:
                c, _ = s.accept(); c.recv(1000); c.sendall(b"HTTP/1.0 404 Not Found\r\nContent-Length: 0\r\n\r\n"); c.close()
            except Exception: pass
    th = threading.Thread(target=serve, daemon=True); th.start()
    try:
        spare = [q for q in (8083, 8084, 8085, 8086, 8087, 8088, 8089, 8091, 8092, 8093)]
        with _MOVED_LOCK:
            L = make(NEW_SH)
            r = run(L, ["share"], {}, bin_with(BASE + ["systemd-inhibit"]), port=busy)
            settle(r, 3); kill_all([L])
        sp = fv(r["argv"], "--port")
        ok("P the port moved (busy): the server took a spare port (control)", sp and sp[0] != str(busy), [sp, r["out"][-400:]])
        if sp:
            ok("P the port moved (busy): share= has the server's port", r["url"] and r["url"][-1].endswith("&share=http://192.168.1.20:%s/" % sp[0]), r["url"])
    finally:
        stop[0] = True; s.close()
_MOVED_LOCK = threading.Lock()
def _p_lhn(lhn, shown):
    name = "a Mac named %r" % lhn
    ro, rn = s_pair(name, ["share"], {"FAKE_EN0": "192.168.1.30", "FAKE_LHN": lhn, "LANTERN_MEM_MB": None}, {}, BASE + ["caffeinate", "scutil"], True)
    line = "Phones on this network, by this Mac's name: http://%s.local:%s/" % (lhn, rn["port"])
    if shown: ok("P %s: its .local address printed" % name, line in rn["out"], rn["out"])
    else: ok("P %s: no .local line (a name the page could not take)" % name, ".local" not in rn["out"], rn["out"])
    ok("P %s: the name is not in the address opened" % name, not lhn or all(lhn not in u for u in rn["url"]), rn["url"])
    ok("P %s: share= is en0's address" % name, rn["url"] and rn["url"][-1].endswith("&share=http://192.168.1.30:%s/" % rn["port"]), rn["url"])

# ================================================================================================================ W
def part_w(pool):
    J = []
    def sub(f, *a): J.append(pool.submit(_guard, f, *a))
    sub(_w_mac)
    sub(_w_mac_none)
    for mode in ("ok", "fail", "hang"): sub(_w_linux, mode)
    sub(_w_linux_none)
    for sname, sig in (("SIGINT to the script", (signal.SIGINT, "script")), ("SIGTERM to the script", (signal.SIGTERM, "script")),
                       ("Ctrl-C (SIGINT to the group)", (signal.SIGINT, "group")), ("the terminal closed (SIGHUP to the group)", (signal.SIGHUP, "group")),
                       ("SIGHUP to the script alone", (signal.SIGHUP, "script"))):
        for os_ in ("linux", "mac"): sub(_w_sig, sname, sig, os_)
    sub(_w_server_ends)
    return J
def _caff(r):
    return [l.split("|", 2) for l in r["caff"].splitlines() if l]
def _w_mac():
    name = "a Mac, caffeinate"
    ro, rn = s_pair(name, ["share"], {"FAKE_EN0": "192.168.1.30", "FAKE_LHN": "Adams-Mac", "LANTERN_MEM_MB": None}, {}, BASE + ["caffeinate", "scutil"], True)
    s_check(name, ro, rn, 2, "192.168.1.30", "caff")
    c = _caff(rn)
    ok("W %s: caffeinate run once, -i -w <the server's pid>" % name, len(c) == 1 and c[0][2] == "-i -w %s" % rn["pid"], [c, rn["pid"]])
    ok("W %s: the pid was alive when caffeinate began" % name, c and c[0][1] == "yes", c)
    ok("W %s: Mac's name printed" % name, "http://Adams-Mac.local:%s/" % rn["port"] in rn["out"], rn["out"])
    ok("W %s: no systemd-inhibit on a Mac" % name, not rn["inhibit"], rn["inhibit"])
def _w_mac_none():
    name = "a Mac without caffeinate"
    ro, rn = s_pair(name, ["share"], {"FAKE_EN0": "192.168.1.30", "LANTERN_MEM_MB": None}, {}, BASE + ["scutil"], True)
    s_check(name, ro, rn, 2, "192.168.1.30", "none")
def _w_linux(mode):
    name = "Linux, systemd-inhibit %s" % mode
    ro, rn = s_pair(name, ["share"], {"FAKE_INHIBIT": mode}, {})
    s_check(name, ro, rn, 2, "192.168.1.20", {"ok": "inhibit", "fail": "none", "hang": None}[mode])
    lines = [l for l in rn["inhibit"].splitlines() if l]
    if lines:
        args = lines[0].split("|", 1)[1].rstrip("\t").split("\t")
        ok("W %s: systemd-inhibit --what=sleep:idle --mode=block around a loop given the server's pid" % name,
           "--what=sleep:idle" in args and "--mode=block" in args and args[-1] == str(rn["pid"]) and "sh" in args, [args, rn["pid"]])
    else: ok("W %s: systemd-inhibit was run" % name, False, rn["out"])
    ok("W %s: no caffeinate on Linux" % name, not rn["caff"], rn["caff"])
def _w_linux_none():
    name = "Linux without systemd-inhibit"
    ro, rn = s_pair(name, ["share"], {}, {}, BASE)
    s_check(name, ro, rn, 2, "192.168.1.20", "none")
def _w_sig(sname, sig, os_):
    name = "share on %s, %s" % (os_, sname)
    mac = os_ == "mac"
    path = bin_with(BASE + (["caffeinate", "scutil"] if mac else ["systemd-inhibit"]), mac)
    env = {"FAKE_EN0": "192.168.1.30", "LANTERN_MEM_MB": None} if mac else {}
    Lo = make(OLD_SH, mac=mac, library=True, watch=True); Ln = make(NEW_SH, mac=mac, library=True, watch=True)
    ro = run(Lo, ["share"], env, path, sig=sig, linger=60); lo = kinds(settle(ro, 4)); kill_all([Lo])
    rn = run(Ln, ["share"], env, path, sig=sig, linger=60); ln = kinds(settle(rn, 4))
    ok("W %s: the signal was sent (control)" % name, rn["sent"] is not None and ro["sent"] is not None, [ro["sent"], rn["sent"]])
    ok("W %s: the script ended" % name, rn["ended"], rn["out"][-300:])
    helpers = [k for k in ln if k in ("caffeinate", "systemd-inhibit", "lantern-share")]
    ok("W %s: what is left running is what the old script left (a keep-awake helper only beside a server left running)" % name,
       [k for k in ln if k not in helpers] == lo and (not helpers or "llama-server" in ln), [lo, ln])
    ok("W %s: exit code as before" % name, ro["rc"] == rn["rc"], [ro["rc"], rn["rc"]])
    # whatever the server's fate, its keep-awake helper ends within 3 s of it
    for pid, c in procs_matching([Ln]):
        if "llama-server" in c:
            try: os.kill(pid, signal.SIGKILL)
            except Exception: pass
    t = time.time()
    while time.time() - t < 3.5 and any(k in ("caffeinate", "systemd-inhibit", "lantern-share") for k in kinds(settle(rn, 0.1))): time.sleep(0.1)
    rest = kinds(settle(rn, 0.1))
    ok("W %s: no keep-awake helper outlives the server by 3 s" % name, not any(k in ("caffeinate", "systemd-inhibit", "lantern-share") for k in rest), rest)
    kill_all([Ln])
def _w_server_ends():
    # the server ends by itself after a while (crash, or closed from elsewhere): the helper ends, the script ends
    for mac in (False, True):
        name = "the server ends by itself after 3 s (%s)" % ("Mac" if mac else "Linux")
        path = bin_with(BASE + (["caffeinate"] if mac else ["systemd-inhibit"]), mac)
        L = make(NEW_SH, mac=mac)
        r = run(L, ["share"], {"FAKE_EN0": "192.168.1.30", "LANTERN_MEM_MB": None} if mac else {}, path, linger=3)
        left = kinds(settle(r, 4)); kill_all([L])
        ok("W %s: the script ended, nothing left" % name, r["ended"] and left == [], [r["ended"], left])

# ================================================================================================================ B
def part_b():
    nb, ob = NEW_BAT, OLD_BAT
    ok("B old .bat present (control)", ob.startswith(b"@echo off") or b"\r\n" in ob[:200], ob[:60])
    ok("B every line ends CRLF (no bare LF, no bare CR)", nb.count(b"\n") == nb.count(b"\r\n") and nb.count(b"\r") == nb.count(b"\r\n") and nb.endswith(b"\r\n"),
       (nb.count(b"\n"), nb.count(b"\r\n")))
    ok("B ASCII only", all(b < 128 for b in nb), [i for i, b in enumerate(nb) if b >= 128][:5])
    two = b'if exist "%TEMP%\\lantern-engine-switch.flag" goto server_switched\r\nif not defined SWITCHED goto server_old_window\r\n'
    ok("B byte 10496 starts the two lines older windows (before 1.24.48) read on into (and did in the old file)", nb[10496:10496 + len(two)] == two and ob[10496:10496 + len(two)] == two,
       nb[10496:10496 + 120])
    # windows of 1.24.48 to 1.24.57 read on from where their server line ended (byte 14126): the bytes from there to the
    # builtin section the same as the old file's
    i = ob.find(b'"%BIN%" -m "!M!"'); oe = ob.find(b"\r\n", i) + 2
    ok("B the old server line ended at 14126 (control)", oe == 14126, oe)
    j = nb.find(b'"%BIN%" -m "!M!"'); ne = nb.find(b"\r\n", j) + 2
    ok("B the new server line ends at byte 14126", ne == 14126, ne)
    endo = ob.find(b":builtin\r\n", 14126); endn = nb.find(b":builtin\r\n", 14126)
    ok("B from 14126 to :builtin the bytes are the old file's", nb[14126:endn] == ob[14126:endo], nb[14126:14126 + 200])
    # windows of 1.24.20..1.24.29 read on from 9259: everything before the first changed line is the old bytes
    first = next(k for k in range(min(len(nb), len(ob))) if nb[k] != ob[k])
    ok("B every byte before 10896 is the old file's (older windows' offsets 9259 and 10496 hold)", first >= 10896, first)
    # changed lines: only the server line, the Start-Process line, rem lines, and the share lines
    import difflib
    ol, nl = ob.decode("ascii", "replace").split("\r\n"), nb.decode("ascii", "replace").split("\r\n")
    sm = difflib.SequenceMatcher(None, ol, nl, autojunk=False)
    removed, added = [], []
    for tag, a1, a2, b1, b2 in sm.get_opcodes():
        if tag != "equal": removed += ol[a1:a2]; added += nl[b1:b2]
    rem = lambda l: l.strip().lower().startswith("rem ") or l.strip().lower() == "rem"
    rm_code = [l for l in removed if not rem(l)]
    srv_old = [l for l in ol if l.startswith('"%BIN%" -m')][0]; srv_new = [l for l in nl if l.startswith('"%BIN%" -m')][0]
    sp_old = [l for l in ol if "Start-Process ('http://127.0.0.1:%PORT%/?kit=1" in l][0]
    sp_new = [l for l in nl if "Start-Process ('http://127.0.0.1:%PORT%/?kit=1" in l][0]
    ok("B the only code lines taken out are the server line and the Start-Process line", sorted(rm_code) == sorted([srv_old, sp_old]), rm_code)
    ok("B the server line: '-c 8192' became '!CTXARGS!', nothing else", srv_new == srv_old.replace("-c 8192", "!CTXARGS!"), [srv_old, srv_new])
    ok("B the Start-Process line: '!SHAREQ!' after '&engine=server', nothing else", sp_new == sp_old.replace("&engine=server')", "&engine=server!SHAREQ!')"), [sp_old, sp_new])
    # share_prep
    s0 = nb.find(b"\r\n:share_prep\r\n") + 2; s1 = nb.find(b"\r\n\r\n", s0)
    sp = nb[s0:s1].decode("ascii")
    ok("B share_prep sets CTXARGS to '-c 8192' and clears SHAREQ before it leaves when not sharing",
       re.search(r'set "CTXARGS=-c 8192"\r\nset "SHAREQ="\r\nif not "%HOST%"=="0.0.0.0" exit /b 0\r\n', sp) is not None, sp[:400])
    ok("B share_prep: --metrics --no-slots -np !NP! -c !SHARECTX!", 'set "CTXARGS=--metrics --no-slots -np !NP! -c !SHARECTX!"' in sp, sp)
    ok("B share_prep: no forbidden flag", not any(f in sp for f in ("--tools", "--agent", "--props", "--ui-mcp-proxy")) and not re.search(r"--api-key(?![-\w])", sp), sp)
    ok("B share_prep: LANTERN_SHARE_SLOTS compared only as one of 1..8, by delayed expansion (no %LANTERN_SHARE_SLOTS%)",
       "for %%n in (1 2 3 4 5 6 7 8) do if \"!LANTERN_SHARE_SLOTS!\"==\"%%n\"" in sp and "%LANTERN_SHARE_SLOTS%" not in sp, sp)
    ok("B share_prep: 4 slots only for a 35B-A3B with 36000 MB or more", 'if /I not "!MNAME:35B-A3B=!"=="!MNAME!" if !MEM! GEQ 36000 set "NP=4"' in sp, sp)
    ok("B every line holding &share= puts it inside a quoted set", all(re.match(r'^\s*if defined SHAREIP set "SHAREQ=&share=', l) for l in nb.decode("ascii").split("\r\n") if "&share=" in l),
       [l for l in nb.decode("ascii").split("\r\n") if "&share=" in l])
    ok("B !SHAREQ! is used only inside the -Command's double quotes (delayed expansion: its & is not a command separator)",
       all(l.count('"') >= 2 and l.rfind('"') > l.find("!SHAREQ!") > l.find('-Command "') >= 0 for l in nb.decode("ascii").split("\r\n") if "!SHAREQ!" in l), "")
    lines = nb.decode("ascii").split("\r\n")
    ci = lines.index("call :share_prep")
    ok("B 'call :share_prep' stands outside any parenthesised block (the line before closes the HOST block)", lines[ci - 1] == ")" and lines[ci - 2] == "  )", lines[ci - 3:ci + 1])
    hb = lines.index('if "%HOST%"=="0.0.0.0" (')
    blk = "\r\n".join(lines[hb:ci])
    ok("B inside the address block SHAREIP and ip are read with !...!, never %...%", "%SHAREIP%" not in blk and "%ip%" not in blk and 'if not defined SHAREIP set "SHAREIP=!ip!"' in blk, blk)
    ok("B setlocal EnableDelayedExpansion in force", b"setlocal EnableDelayedExpansion" in nb[:3000], "")
    # what the rule asks of Windows: kept awake where the system offers a way. Windows offers SetThreadExecutionState
    # (PowerShell, which this .bat already runs) and powercfg /requestsoverride.
    # round 2 (k2), the lead's decision: nothing new is run on Windows until a real Windows computer can try it; the
    # sentence is made true instead, and nothing claims that Windows is kept awake
    ok("B [round 2] the .bat says this window does not keep Windows awake, and claims nothing it does not do",
       b"echo This window does not keep Windows awake: keep this computer plugged in, and set its sleep to Never in its power settings while others use it.\r\n" in nb
       and b"SetThreadExecutionState" not in nb and b"requestsoverride" not in nb.lower()
       and not re.search(rb"Windows (is|will be) kept awake|keeps Windows awake", nb), "")
    ok("B the sentence about sleep says what is true (Windows can be kept awake by a program: 'cannot' is not so)",
       b"This window cannot keep Windows awake" not in nb, "")

def main():
    try:
        part_b()
        with ThreadPoolExecutor(max_workers=8) as pool:
            jobs = part_n(pool) + part_s(pool) + part_p(pool) + part_w(pool)
            for j in jobs:
                try: j.result(timeout=280)
                except Exception as x: ok("a case ran", False, repr(x))
        for name, a in ALL_SHARE_ARGV:
            ok("E %s: no forbidden flag in any share argv" % name, not (set(a) & FORBIDDEN), a)
    finally:
        cleanup()
    print("%d checks passed, %d failed, %d Lantern folders started, %.0f s" % (passes[0], len(fails), _n[0], time.time() - T0))
    if fails:
        print("SHARE KIT REVIEW CHECKS FAILED: %d" % len(fails)); sys.exit(1)
    print("ALL SHARE KIT REVIEW CHECKS PASS")

if __name__ == "__main__":
    main()
