# one_starter_kit_review.py -- an independent reviewer's cases for the Mac and Linux side of "one starter, and one
# engine at a time" (ONE_STARTER_SPEC.md 1, 5-8, 12): kit/lantern-engine.sh (assess, stop), kit/start-lantern.sh
# (auto | builtin | server), "Start Lantern (Mac).command" and "Start Lantern (Linux).desktop".
# The cases are data: tests/fixtures/one_starter_kit_review1.json (each says what the contract requires).
# Usage: python3 tests/one_starter_kit_review.py [repo root] [--only <id regex>] [-v]
# Needs a C compiler (the stand-in llama-server must be a real program, so its /proc/<pid>/exe is its own path),
# dash or sh, bash, curl and python3. No network. Kills everything it starts.
import json, os, re, shutil, signal, socket, subprocess, sys, tempfile, threading, time, urllib.parse
from concurrent.futures import ThreadPoolExecutor

args = sys.argv[1:]
VERBOSE = "-v" in args; args = [a for a in args if a != "-v"]
ONLY = None
if "--only" in args:
    i = args.index("--only"); ONLY = re.compile(args[i + 1]); del args[i:i + 2]
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(args[0]) if args else os.path.dirname(HERE)
FIX = os.path.join(HERE, "fixtures", "one_starter_kit_review1.json")
if not os.path.exists(FIX): FIX = os.path.join(ROOT, "tests", "fixtures", "one_starter_kit_review1.json")
DOC = json.load(open(FIX))
CASES = [c for c in DOC["cases"] if not ONLY or ONLY.search(c["id"])]

lock = threading.Lock()
results = []   # (id, ok, advisory, message)
def report(case, fails):
    with lock:
        adv = bool(case.get("advisory"))
        results.append((case["id"], not fails, adv, fails))
        if fails:
            print("%s %s\n  requires: %s\n  %s" % ("ADVISORY" if adv else "FAIL", case["id"], case["requires"], "\n  ".join(fails)), flush=True)
        elif VERBOSE: print("pass", case["id"], flush=True)

TMP = tempfile.mkdtemp(prefix="one-starter-review-")
TMP = os.path.realpath(TMP)
all_procs = []
def track(p):
    with lock: all_procs.append(p)
    return p
def cleanup():
    for p in all_procs:
        try:
            if isinstance(p, int): os.kill(p, signal.SIGKILL)
            elif p.poll() is None: p.kill(); p.wait(timeout=5)
        except Exception: pass
    for _ in range(2):
        for d in os.listdir("/proc"):   # anything still running from the scratch folder
            if not d.isdigit() or int(d) == os.getpid(): continue
            try:
                cmd = open("/proc/%s/cmdline" % d, "rb").read().decode("utf-8", "replace")
                try: exe = os.readlink("/proc/%s/exe" % d)
                except Exception: exe = ""
            except Exception: continue
            if TMP in cmd or exe.startswith(TMP):
                try: os.kill(int(d), signal.SIGKILL)
                except Exception: pass
        time.sleep(0.2)
    shutil.rmtree(TMP, ignore_errors=True)

def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p
def wait(pred, secs):
    t = time.time()
    while time.time() - t < secs:
        if pred(): return True
        time.sleep(0.05)
    return pred()
def alive(pid):
    try:
        with open("/proc/%d/stat" % pid) as f: st = f.read().rsplit(")", 1)[1].split()[0]
        return st not in ("Z", "X")
    except Exception: return False
def palive(p):
    return p.poll() is None and alive(p.pid)
def write_exec(p, text):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", newline="") as f: f.write(text)
    os.chmod(p, 0o755)
def sparse(p, size):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "wb") as f: f.write(b"GGUF"[:min(4, size)]); f.truncate(size)
def sub(s, T):
    return None if s is None else s.replace("{T}", T)

DASH = shutil.which("dash") or "/bin/sh"
BASH = shutil.which("bash")
SHELLS = {"dash": DASH, "bash": BASH}

# --- stand-ins ------------------------------------------------------------------------------------------------------
# The fake llama-server: a real program. With -m it appends its arguments (tab-separated) to $FAKE_LLAMA_LOG; with
# --port and FAKE_LLAMA_SERVE=once it answers one request and ends a second later, =1 it answers until killed; else it ends at once.
# Without -m, or with FAKE_SLEEP set, it waits until killed (FAKE_IGNORE_TERM: SIGTERM ignored).
FAKE_C = r"""
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <signal.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <sys/socket.h>
int main(int c, char **v) {
  int i, m = 0, port = 0;
  if (getenv("FAKE_IGNORE_TERM")) signal(SIGTERM, SIG_IGN);
  if (getenv("FAKE_SLEEP")) for (;;) pause();
  for (i = 1; i < c; i++) {
    if (!strcmp(v[i], "--version")) { puts("version: fake"); return 0; }
    if (!strcmp(v[i], "-m")) m = 1;
    if (!strcmp(v[i], "--port") && i + 1 < c) port = atoi(v[i + 1]);
  }
  if (m) {
    const char *f = getenv("FAKE_LLAMA_LOG");
    if (f) { FILE *o = fopen(f, "a"); if (o) { for (i = 0; i < c; i++) { fputs(v[i], o); fputc(i + 1 < c ? '\t' : '\n', o); } fclose(o); } }
    if (port && getenv("FAKE_LLAMA_SERVE")) {
      int s = socket(AF_INET, SOCK_STREAM, 0), one = 1; struct sockaddr_in a;
      setsockopt(s, SOL_SOCKET, SO_REUSEADDR, &one, sizeof one);
      memset(&a, 0, sizeof a); a.sin_family = AF_INET; a.sin_port = htons(port); a.sin_addr.s_addr = htonl(0x7f000001);
      if (bind(s, (struct sockaddr *)&a, sizeof a) || listen(s, 8)) return 3;
      for (;;) {
        char buf[2048]; int k = accept(s, 0, 0);
        const char *r = "HTTP/1.1 200 OK\r\nContent-Length: 15\r\nConnection: close\r\n\r\n{\"status\":\"ok\"}";
        if (k < 0) continue; (void)!read(k, buf, sizeof buf); (void)!write(k, r, strlen(r)); close(k);
        if (!strcmp(getenv("FAKE_LLAMA_SERVE"), "once")) { sleep(1); return 0; }
      }
    }
    return 0;
  }
  for (;;) pause();
}
"""
FAKE = os.path.join(TMP, "fake-bin")
FAKE_KIWIX = "#!" + sys.executable + "\n" + r"""import os, sys, socket, re, json
log = os.environ.get("FAKE_KIWIX_LOG")
if log:
    with open(log, "a") as f: f.write(json.dumps({"pid": os.getpid(), "argv": sys.argv[1:]}) + "\n")
if os.environ.get("FAKE_KIWIX_DIE"): sys.exit(1)
a = " ".join(sys.argv[1:]); m = re.search(r"--port[= ](\d+)", a); port = int(m.group(1)) if m else 8081
s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1); s.bind(("127.0.0.1", port)); s.listen(8)
while True:
    c, _ = s.accept(); c.close()
"""
LISTENER = r"""import socket, sys
s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1); s.bind(("127.0.0.1", int(sys.argv[1]))); s.listen(8)
while True:
    c, _ = s.accept(); c.close()
"""
DESKTOP = r"""import http.server, sys, os, threading
kind = sys.argv[2]
class H(http.server.BaseHTTPRequestHandler):
    def _send(self, body):
        self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        if kind == "starter" and self.path.startswith("/lantern-setup/status"): self._send(b'{"ok":true,"starter":"1.24.48"}')
        else: self._send(b'hello')
    def do_POST(self):
        self._send(b'{"ok":true}')
        if kind == "starter" and self.path.startswith("/lantern-setup/stop"): threading.Thread(target=lambda: os._exit(0)).start()
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), H).serve_forever()
"""

BIN = os.path.join(TMP, "bin")          # xdg-open / open stand-ins
write_exec(os.path.join(BIN, "xdg-open"), "#!/bin/sh\n[ -n \"${OPENED_FILE:-}\" ] && printf '%s\\n' \"$1\" >> \"$OPENED_FILE\"\nexit 0\n")
write_exec(os.path.join(BIN, "open"), "#!/bin/sh\n[ -n \"${OPENED_FILE:-}\" ] && printf '%s\\n' \"$1\" >> \"$OPENED_FILE\"\nexit 0\n")
DARWIN = os.path.join(TMP, "bin-darwin")
write_exec(os.path.join(DARWIN, "uname"), "#!/bin/sh\ncase \"${1:-}\" in -m) echo arm64 ;; *) echo Darwin ;; esac\n")
HIDE = ("nvidia-smi", "google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "xdg-open", "open")
SYS_PATH = os.pathsep.join(d for d in os.environ.get("PATH", "/usr/bin:/bin").split(os.pathsep)
                           if d and not any(os.path.exists(os.path.join(d, h)) for h in HIDE))
# folders that hid something useful: give back what they had except the hidden names, through links
SAFE = os.path.join(TMP, "bin-sys")
os.makedirs(SAFE, exist_ok=True)
for d in os.environ.get("PATH", "/usr/bin:/bin").split(os.pathsep):
    if not d or not os.path.isdir(d) or d in SYS_PATH.split(os.pathsep): continue
    for n in os.listdir(d):
        if n in HIDE or os.path.exists(os.path.join(SAFE, n)): continue
        try: os.symlink(os.path.join(d, n), os.path.join(SAFE, n))
        except Exception: pass
SYS_PATH = SYS_PATH + os.pathsep + SAFE

def base_env(extra=None):
    e = dict(os.environ)
    for k in ("NO_BROWSER", "LANTERN_UI", "MODEL", "LANTERN_VRAM_MB", "CDPATH", "PORT", "LIBRARY_PORT", "OLDPWD"): e.pop(k, None)
    e.update({"PATH": BIN + os.pathsep + SYS_PATH, "NO_PROXY": "*", "no_proxy": "*", "LC_ALL": "C"})
    for k in ("http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "all_proxy"): e.pop(k, None)
    e.update(extra or {})
    return e

def kv_lines(out):
    return [l for l in out.split("\n") if l != ""]

# =================================================================================================================
# stop
def make_files(files, T):
    for f in files:
        if "bin" in f:
            p = sub(f["bin"], T); os.makedirs(os.path.dirname(p), exist_ok=True); shutil.copy(FAKE, p); os.chmod(p, 0o755)
        elif "copy" in f:
            src = shutil.which(f["copy"]) or "/bin/" + f["copy"]; p = sub(f["to"], T)
            os.makedirs(os.path.dirname(p), exist_ok=True); shutil.copy(os.path.realpath(src), p); os.chmod(p, 0o755)
        elif "script" in f:
            write_exec(sub(f["script"], T), f["text"])
        elif "link" in f:
            p = sub(f["link"], T); os.makedirs(os.path.dirname(p), exist_ok=True)
            if os.path.lexists(p): os.remove(p)
            os.symlink(sub(f["to"], T), p)
        elif "dir" in f:
            os.makedirs(sub(f["dir"], T), exist_ok=True)

def run_stop(case):
    T = os.path.join(TMP, "c%d" % CASES.index(case)); os.makedirs(T)
    fails = []
    make_files(case["files"], T)
    procs = {}
    for p in case["procs"]:
        env = base_env({k: sub(v, T) for k, v in (p.get("env") or {}).items()}); env["FAKE_SLEEP"] = "1"
        pr = track(subprocess.Popen([sub(a, T) for a in p["argv"]], executable=sub(p["exec"], T), cwd=sub(p.get("cwd"), T) or T, env=env,
                                    stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
        procs[p["name"]] = pr
    time.sleep(0.25)
    for p in case["procs"]:
        pr = procs[p["name"]]
        if p.get("state") == "zombie":
            os.kill(pr.pid, signal.SIGKILL); wait(lambda: not alive(pr.pid), 3)   # not reaped: a zombie
        elif not palive(pr): fails.append("setup: %s did not start" % p["name"])
        if p.get("unlink_after"): os.remove(sub(p["exec"], T))
    env = base_env({k: sub(v, T) for k, v in case["env"].items()})
    if case["mode"] == "ps": env["PATH"] = DARWIN + os.pathsep + env["PATH"]
    cmd = [DASH, os.path.join(ROOT, "kit", "lantern-engine.sh"), "stop"]
    if case["arg"] is not None: cmd.append(sub(case["arg"], T))
    t0 = time.time()
    try:
        r = subprocess.run(cmd, cwd=sub(case["cwd"], T), env=env, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=30)
        out, err, rc = r.stdout.decode("utf-8", "replace"), r.stderr.decode("utf-8", "replace"), r.returncode
    except subprocess.TimeoutExpired:
        out, err, rc = "", "", "timeout"
    took = time.time() - t0
    lines = kv_lines(out)
    if rc != 0: fails.append("exit code %r (stdout %r, stderr %r)" % (rc, out, err[-300:]))
    if len(lines) != 1 or not re.match(r"^STOPPED=\d+$", lines[0] if lines else ""):
        fails.append("stdout is not one line STOPPED=<n>: %r" % out)
    if took > 15: fails.append("took %.1f s" % took)
    for n in case["stopped"]:
        pr = procs[n]
        if not wait(lambda: not palive(pr), 6): fails.append("%s (%s) is still running; it must be stopped. stdout: %r" % (n, describe(case, n, T), out))
    for n in case["survive"]:
        pr = procs[n]
        if not palive(pr): fails.append("%s (%s) was stopped; it must survive. stdout: %r" % (n, describe(case, n, T), out))
    if case.get("STOPPED") is not None and lines and lines[0] != "STOPPED=%d" % case["STOPPED"]:
        fails.append("printed %r, required STOPPED=%d" % (lines[0], case["STOPPED"]))
    for pr in procs.values():
        try: pr.kill(); pr.wait(timeout=5)
        except Exception: pass
    report(case, fails)

def describe(case, n, T):
    for p in case["procs"]:
        if p["name"] == n:
            return "executable %s, argv %s" % (sub(p["exec"], T).replace(T, "{T}"), json.dumps([sub(a, T).replace(T, "{T}") for a in p["argv"]]))
    return n

# =================================================================================================================
# assess
KEYS = ["ENGINE", "GPU", "VRAM_MB", "FITS", "BROWSER", "WHY"]
def run_assess(case):
    T = os.path.join(TMP, "c%d" % CASES.index(case)); os.makedirs(T)
    fails = []
    env = base_env({k: v for k, v in case["env"].items() if k != "MODELS_DIR_NAME"})
    env["HOME"] = T
    path = [SYS_PATH]
    if case["smi"] is not None:
        sd = os.path.join(T, "smi")
        os.makedirs(sd)
        with open(os.path.join(sd, "out.txt"), "w", newline="", encoding="utf-8") as f: f.write(case["smi"]["out"])
        body = "exec sleep 120\n" if case["smi"]["hang"] else "cat '%s'\nexit %d\n" % (os.path.join(sd, "out.txt"), case["smi"]["exit"])
        write_exec(os.path.join(sd, "nvidia-smi"), "#!/bin/sh\n" + body)
        path.insert(0, sd)
    if case["chrome"]:
        write_exec(os.path.join(T, "chrome", "chromium"), "#!/bin/sh\nexit 0\n"); path.insert(0, os.path.join(T, "chrome"))
    if case["uname"] == "Darwin": path.insert(0, DARWIN)
    env["PATH"] = os.pathsep.join(path)
    models = os.path.join(T, case["env"].get("MODELS_DIR_NAME", "models"))
    if case["models"] is not None:
        os.makedirs(models)
        for m in case["models"]:
            p = os.path.join(models, m["name"])
            if "link_to" in m:
                os.makedirs(os.path.dirname(p), exist_ok=True); os.symlink(os.path.join(models, m["link_to"]), p)
            else: sparse(p, m["bytes"])
    t0 = time.time()
    try:
        r = subprocess.run([DASH, os.path.join(ROOT, "kit", "lantern-engine.sh"), "assess", models], env=env, cwd=T, stdin=subprocess.DEVNULL,
                           stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=40)
        raw, err, rc = r.stdout, r.stderr.decode("utf-8", "replace"), r.returncode
    except subprocess.TimeoutExpired:
        raw, err, rc = b"", "", "timeout after 40 s"
    took = time.time() - t0
    out = raw.decode("utf-8", "replace")
    if rc != 0: fails.append("exit code %r; stderr %r" % (rc, err[-300:]))
    if took > 30: fails.append("took %.1f s" % took)
    if any(b > 127 for b in raw): fails.append("output is not ASCII: %r" % out)
    if "\r" in out: fails.append("output holds a carriage return: %r" % out)
    lines = kv_lines(out)
    keys = [l.split("=", 1)[0] for l in lines]
    if len(lines) != 6 or sorted(keys) != sorted(KEYS) or not all(re.match(r"^[A-Z_]+=", l) for l in lines):
        fails.append("not exactly the six KEY=VALUE lines: %r" % out)
    d = dict(l.split("=", 1) for l in lines if "=" in l)
    if not re.match(r"^\d+$", d.get("VRAM_MB", "")): fails.append("VRAM_MB is not a whole number: %r" % d.get("VRAM_MB"))
    elif d["VRAM_MB"] != "0" and d["VRAM_MB"].startswith("0"): fails.append("VRAM_MB has a leading zero: %r" % d["VRAM_MB"])
    if d.get("ENGINE") not in ("builtin", "server"): fails.append("ENGINE=%r" % d.get("ENGINE"))
    if d.get("BROWSER") not in ("chrome", "none"): fails.append("BROWSER=%r (sh: chrome|none)" % d.get("BROWSER"))
    if len(d.get("WHY", "")) < 10: fails.append("WHY is not a sentence: %r" % d.get("WHY"))
    if d.get("GPU") == "none" and d.get("VRAM_MB") not in (None, "0"): fails.append("GPU=none but VRAM_MB=%s" % d.get("VRAM_MB"))
    if d.get("VRAM_MB") == "0" and d.get("FITS") not in (None, "none"): fails.append("VRAM_MB=0 but FITS=%s" % d.get("FITS"))
    for k, v in case["expect"].items():
        if d.get(k) != v: fails.append("%s=%r, required %s=%s (whole output %r)" % (k, d.get(k), k, v, out))
    report(case, fails)

# =================================================================================================================
# start-lantern.sh
GiB = 1024 ** 3
def make_lantern(T, folder, setup, script_text=None):
    L = os.path.join(T, folder); k = os.path.join(L, "kit")
    os.makedirs(os.path.join(k, "models"))
    if setup.get("site", True):
        os.makedirs(os.path.join(L, "site"))
        open(os.path.join(L, "site", "index.html"), "w").write('<script>var x = { version: "1.24.48" };</script>')
    if setup.get("page", True):
        open(os.path.join(L, "Lantern_Office_Suite.html"), "w").write("<!doctype html><title>Lantern</title>")
    shutil.copy(os.path.join(ROOT, "kit", "start-lantern.sh"), k); os.chmod(os.path.join(k, "start-lantern.sh"), 0o755)
    if os.path.exists(os.path.join(ROOT, "kit", "lantern-engine.sh")): shutil.copy(os.path.join(ROOT, "kit", "lantern-engine.sh"), k)
    for m in setup.get("models", ["Qwen3.5-4B-Q4_K_M.gguf"]):
        open(os.path.join(k, "models", m), "wb").write(b"GGUF" + b"\0" * 4000)
    if setup.get("engine", "c") != "none":
        eng = os.path.join(k, "engine", "linux", "llama-server"); os.makedirs(os.path.dirname(eng)); shutil.copy(FAKE, eng); os.chmod(eng, 0o755)
    lib = setup.get("library", "none")
    if lib != "none":
        os.makedirs(os.path.join(k, "library")); open(os.path.join(k, "library", "wiki.zim"), "wb").write(b"ZIM\0")
        if lib != "nokiwix": write_exec(os.path.join(k, "engine", "linux", "kiwix", "kiwix-serve"), FAKE_KIWIX)
    return L

def norm_url(u):
    return re.sub(r"&t=\d+", "&t=T", u)

def run_script(L, kitdir, shell, words, env, timeout=25):
    """runs start-lantern.sh; returns dict: out, rc, ended, opened(list), llama(list of argv lists), kiwix(list)"""
    for f in ("opened.txt", "llama.log", "kiwix.log"):
        p = os.path.join(L, "..", "_" + f)
        if os.path.exists(p): os.remove(p)
    T = os.path.dirname(L)
    e = dict(env)
    e.update({"OPENED_FILE": os.path.join(T, "_opened.txt"), "FAKE_LLAMA_LOG": os.path.join(T, "_llama.log"), "FAKE_KIWIX_LOG": os.path.join(T, "_kiwix.log")})
    t0 = time.time()
    try:
        r = subprocess.run([SHELLS[shell], os.path.join(kitdir, "start-lantern.sh")] + words, cwd=kitdir, env=e, stdin=subprocess.DEVNULL,
                           stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=timeout)
        out, rc, ended = r.stdout.decode("utf-8", "replace"), r.returncode, True
    except subprocess.TimeoutExpired as x:
        out, rc, ended = (x.stdout or b"").decode("utf-8", "replace"), None, False
    took = time.time() - t0
    def rd(n):
        p = os.path.join(T, "_" + n)
        return open(p, encoding="utf-8", errors="replace").read() if os.path.exists(p) else ""
    opened = [l for l in rd("opened.txt").split("\n") if l]
    llama = [l.split("\t") for l in rd("llama.log").split("\n") if l]
    kiwix = [json.loads(l) for l in rd("kiwix.log").split("\n") if l]
    return {"out": out, "rc": rc, "ended": ended, "opened": opened, "llama": llama, "kiwix": kiwix, "took": took}

def ui_lines(out):
    return [l[2:] for l in out.split("\n") if l.startswith("@@")]
def text_lines(out):
    return [l for l in out.split("\n") if not l.startswith("@@") and l.strip()]

def exes_under(folder, name="llama-server"):
    folder = os.path.realpath(folder) + os.sep; got = []
    for d in os.listdir("/proc"):
        if not d.isdigit(): continue
        try: x = os.readlink("/proc/%s/exe" % d)
        except Exception: continue
        if x.startswith(folder) and os.path.basename(x) == name and alive(int(d)): got.append(int(d))
    return got

def run_start(case):
    T = os.path.join(TMP, "c%d" % CASES.index(case)); os.makedirs(T)
    setup, ex = case["setup"], case["expect"]
    fails = []
    L = make_lantern(T, case["folder"], setup)
    kitdir = os.path.join(L, "kit")
    port, lport = free_port(), free_port()
    env = base_env({"LANTERN_MEM_MB": "16000", "LANTERN_NO_PAUSE": "1", "LANTERN_AUTO_DOWNLOAD": "0", "PORT": str(port), "LIBRARY_PORT": str(lport),
                    "FAKE_LLAMA_SERVE": "once", "HOME": T})
    env.update(case["env"])
    if setup.get("library") == "dies": env["FAKE_KIWIX_DIE"] = "1"
    if setup.get("smi"):
        sd = os.path.join(T, "smi"); os.makedirs(sd)
        open(os.path.join(sd, "out.txt"), "w").write(setup["smi"])
        write_exec(os.path.join(sd, "nvidia-smi"), "#!/bin/sh\ncat '%s'\n" % os.path.join(sd, "out.txt"))
        env["PATH"] = sd + os.pathsep + env["PATH"]
    side = []
    def bg(argv, **kw):
        p = track(subprocess.Popen(argv, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, **kw)); side.append(p); return p

    # --- the old script first, in the same kit, for the comparison
    old = None
    if case["compare_old"]:
        okit = os.path.join(T, "old-kit-script")
        os.makedirs(okit)
        oldtext = DOC["old"]["kit/start-lantern.sh"]
        with open(os.path.join(kitdir, "start-lantern.sh"), "w", newline="") as f: f.write(oldtext)
        old = run_script(L, kitdir, case["shell"], case["words"], env)
        wait(lambda: not any(alive(k["pid"]) for k in old["kiwix"]), 3)
        old["kiwix_alive"] = any(alive(k["pid"]) for k in old["kiwix"])
        for k in old["kiwix"]:
            try: os.kill(k["pid"], signal.SIGKILL)
            except Exception: pass
        shutil.copy(os.path.join(ROOT, "kit", "start-lantern.sh"), os.path.join(kitdir, "start-lantern.sh"))
        wait(lambda: not port_open(lport) and not port_open(port), 3)

    kitsrv = foreign = desk = window = None
    foreign = []
    if setup.get("kit_server"):
        kitsrv = bg([os.path.join(kitdir, "engine", "linux", "llama-server")])
    for fpath in setup.get("foreign", []):
        p = sub(fpath, T).replace("{LF}", L)
        p = p.replace(os.path.join(T, "LF"), L)
        os.makedirs(os.path.dirname(p), exist_ok=True); shutil.copy(FAKE, p); os.chmod(p, 0o755)
        foreign.append(bg([p]))
    if setup.get("library_busy"):
        bg([sys.executable, "-c", LISTENER, str(lport)]); wait(lambda: port_open(lport), 5)
    if setup.get("desktop"):
        desk = bg([sys.executable, "-c", DESKTOP, str(port), setup["desktop"]]); wait(lambda: port_open(port), 5)
    if setup.get("kit_window"):
        we = dict(env); we.update({"FAKE_LLAMA_SERVE": "1", "OPENED_FILE": os.path.join(T, "_window_opened.txt"), "FAKE_KIWIX_LOG": os.path.join(T, "_window_kiwix.log"),
                                   "FAKE_LLAMA_LOG": os.path.join(T, "_window_llama.log")})
        window = bg([SHELLS[case["shell"]], os.path.join(kitdir, "start-lantern.sh")], cwd=kitdir, env=we)
        if not wait(lambda: os.path.exists(os.path.join(T, "_window_opened.txt")), 15): fails.append("setup: the kit server window did not open its address")
        wait(lambda: port_open(lport), 5)
    time.sleep(0.2)
    runner = kitdir
    if setup.get("lantern_link"):
        os.symlink(L, os.path.join(T, "stick")); runner = os.path.join(T, "stick", "kit")
    new = run_script(L, runner, case["shell"], case["words"], env)
    out = new["out"]
    tail = "output: %r" % out[-1500:]
    url = new["opened"][-1] if new["opened"] else ""
    uis = ui_lines(out)
    url_ui = [u[4:] for u in uis if u.startswith("URL ")]
    the_url = url or (url_ui[-1] if url_ui else "")
    engine = "builtin" if "engine=builtin" in the_url else ("server" if "engine=server" in the_url else None)

    if ex.get("ends", True) and not new["ended"]: fails.append("the script did not end by itself within 25 s; " + tail)
    if "exit" in ex and new["rc"] != ex["exit"]: fails.append("exit code %r, required %r; %s" % (new["rc"], ex["exit"], tail))
    if ex.get("exit_nonzero") and new["rc"] in (0, None): fails.append("exit code %r, required non-zero; %s" % (new["rc"], tail))
    if ex.get("engine") and engine != ex["engine"]: fails.append("opened %r: required the %s path; %s" % (the_url, ex["engine"], tail))
    if ex.get("engine") == "builtin" or (ex.get("consistent") and engine == "builtin"):
        if len(new["opened"]) > 1: fails.append("opened %d addresses: %r" % (len(new["opened"]), new["opened"]))
        if url:
            sp = urllib.parse.urlsplit(url)
            page = os.path.join(L, "Lantern_Office_Suite.html")
            path = urllib.parse.unquote(sp.path)
            if sp.scheme != "file" or sp.netloc not in ("",) or os.path.realpath(path) != os.path.realpath(page) or not os.path.exists(path):
                fails.append("the opened address %r does not name the page %r (decoded path %r); " % (url, page, path))
            if "query" in ex and sp.query != ex["query"]: fails.append("the address's query is %r, required %r (address %r)" % (sp.query, ex["query"], url))
            if sp.fragment: fails.append("the address has a fragment %r: a # in the folder name was not written as %%23 (address %r)" % (sp.fragment, url))
            if re.search(r"[\s\\]", url): fails.append("the address holds a space or a backslash (a browser reads a backslash in a file address as a slash, so it names another folder): %r" % url)
    if ex.get("llama_started") is False or (ex.get("consistent") and engine == "builtin"):
        if new["llama"]: fails.append("a llama-server was started on the builtin path: %r" % new["llama"])
        live = exes_under(os.path.join(L, "kit", "engine"))
        if kitsrv: live = [p for p in live if p != kitsrv.pid] if not palive(kitsrv) else live
        if live: fails.append("a llama-server from the kit's engine folder is running after the builtin path: pids %r" % live)
    if ex.get("consistent") and engine == "server" and not new["llama"]: fails.append("the address says engine=server but no llama-server was started; " + tail)
    if ex.get("consistent") and engine is None: fails.append("no address with an engine word was opened; " + tail)
    if ex.get("kit_server_stopped") and kitsrv is not None and not wait(lambda: not palive(kitsrv), 6): fails.append("the kit's running llama-server was not stopped; " + tail)
    if ex.get("kit_server_stopped") and window is not None:
        if exes_under(os.path.join(L, "kit", "engine")): fails.append("the kit server window's llama-server still runs; " + tail)
    if ex.get("foreign_alive"):
        for p in foreign:
            if not palive(p): fails.append("a foreign llama-server (%s) was stopped; it must survive; %s" % (p.args[0].replace(T, "{T}"), tail))
    if ex.get("window_ended") and window is not None and not wait(lambda: window.poll() is not None, 10): fails.append("the kit server window did not end when its llama-server was stopped")
    if "kiwix_alive_after" in ex and ex["kiwix_alive_after"] is not None:
        if ex["kiwix_alive_after"]:
            if not new["kiwix"] or not any(alive(k["pid"]) for k in new["kiwix"]): fails.append("no kiwix-serve started by the script is running after it ended (%r); %s" % (new["kiwix"], tail))
            elif not port_open(lport): fails.append("kiwix-serve runs but the library port does not answer; " + tail)
        else:
            wait(lambda: not any(alive(k["pid"]) for k in new["kiwix"]), 3)
            if any(alive(k["pid"]) for k in new["kiwix"]): fails.append("kiwix-serve still runs after the server path ended (it is ended with the script as before)")
    if ex.get("kiwix_started") is False and new["kiwix"]: fails.append("a second kiwix-serve was started though the library port already answered: %r" % new["kiwix"])
    if ex.get("opened_none") and new["opened"]: fails.append("an address was opened: %r; %s" % (new["opened"], tail))
    for u in ex.get("ui_has", []):
        if u not in uis: fails.append("no @@%s line; @@ lines: %r" % (u, uis))
    for u in ex.get("ui_has_prefix", []):
        if not any(x.startswith(u) for x in uis): fails.append("no @@%s... line; @@ lines: %r" % (u, uis))
    for u in ex.get("ui_lacks_prefix", []):
        if any(x.startswith(u) for x in uis): fails.append("an @@%s line on this path: %r" % (u, uis))
    if desk is not None and "desktop_stopped" in ex:
        stopped = wait(lambda: desk.poll() is not None, 3)
        if ex["desktop_stopped"] and not stopped: fails.append("the desktop Lantern on the port was not asked to stop; " + tail)
        if not ex["desktop_stopped"] and stopped: fails.append("another program on the port was stopped; " + tail)

    if old is not None and "share" in case["words"]:
        # (1.24.58, order k1 of 2026-12-14-remote) share is for several askers now: in place of -c 8192 the server
        # gets --metrics --no-slots -np N -c 8192*N, the address opened ends &share=http://<first IPv4 the page takes>:<port>/,
        # and share's own lines are printed. Those are taken off here (each in exactly that shape); the rest of
        # share's path is held to the old script's as before (tests/share_kit.py holds the share mode itself).
        def unjoin(u): return re.sub(r"#join=[A-Z2-9]{8}$", "", u)   # (1.24.60) the join code, last in the address: tests/join_kit.py holds it
        new["opened"] = [unjoin(u) for u in new["opened"]]   # (1.24.60)
        new["out"] = "\n".join(("@@URL " + unjoin(l[6:])) if l.startswith("@@URL ") else l for l in new["out"].split("\n"))   # (1.24.60)
        def unkey(a):   # (1.24.60) --api-key-file <path>: the join code's way in, share only
            a = list(a); i = a.index("--api-key-file") if "--api-key-file" in a else -1   # (1.24.60)
            return a[:i] + a[i + 2:] if i >= 0 else a   # (1.24.60)
        new["llama"] = [unkey(a) for a in new["llama"]]   # (1.24.60)
        def unshare_url(u): return re.sub(r"&share=http://\d{1,3}(?:\.\d{1,3}){3}:\d+/$", "", u)
        new["opened"] = [unshare_url(u) for u in new["opened"]]
        new["out"] = "\n".join(("@@URL " + unshare_url(l[6:])) if l.startswith("@@URL ") else l for l in new["out"].split("\n"))
        def unshare_argv(a):
            for i in range(len(a) - 5):
                if a[i:i + 3] == ["--metrics", "--no-slots", "-np"] and a[i + 3].isdigit() and a[i + 4] == "-c" and a[i + 5] == str(8192 * int(a[i + 3])):
                    return a[:i] + ["-c", "8192"] + a[i + 6:]
            return a
        new["llama"] = [unshare_argv(a) for a in new["llama"]]
        SHARE_LINES = ("Sharing: the AI answers up to ", "Lantern's page on this computer shows ", "Keep this computer awake and plugged in while others use it",
                       "This computer is kept from sleeping while Lantern shares", "This Mac is kept awake while Lantern shares", "LANTERN_SHARE_SLOTS=",
                       "Phones on this network, by this Mac's name: ", "Lantern's page shows no code to scan for these addresses: ",
                       "Join code for phones and tablets: ")   # (1.24.60)
        new["out"] = "\n".join(l for l in new["out"].split("\n") if not l.startswith(SHARE_LINES))
    if old is not None:
        o_url = norm_url(old["opened"][-1]) if old["opened"] else ""
        n_url = norm_url(new["opened"][-1]) if new["opened"] else ""
        if n_url.endswith("&engine=server"): n_url2 = n_url[:-len("&engine=server")]
        else:
            n_url2 = n_url
            if o_url: fails.append("the new address does not end with &engine=server: %r" % n_url)
        if o_url != n_url2: fails.append("opened address differs from the old script's: old %r, new %r" % (o_url, n_url))
        n_ui = [u for u in ui_lines(new["out"]) if u != "ENGINE server"]
        o_ui = ui_lines(old["out"])
        n_ui = [re.sub(r"&t=\d+", "&t=T", u) for u in n_ui]; o_ui = [re.sub(r"&t=\d+", "&t=T", u) for u in o_ui]
        n_ui = [u[:-len("&engine=server")] if u.startswith("URL ") and u.endswith("&engine=server") else u for u in n_ui]
        if n_ui != o_ui: fails.append("@@ lines differ (besides @@ENGINE server): old %r, new %r" % (o_ui, n_ui))
        if case["env"].get("LANTERN_UI") and o_url and "ENGINE server" not in ui_lines(new["out"]): fails.append("no @@ENGINE server line under LANTERN_UI=1")
        if old["rc"] != new["rc"]: fails.append("exit code differs: old %r, new %r" % (old["rc"], new["rc"]))
        if old["llama"] != new["llama"]: fails.append("llama-server arguments differ: old %r, new %r" % (old["llama"], new["llama"]))
        oka = [k["argv"] for k in old["kiwix"]]; nka = [k["argv"] for k in new["kiwix"]]
        if oka != nka: fails.append("kiwix-serve arguments differ: old %r, new %r" % (oka, nka))
        ot, nt = text_lines(old["out"]), text_lines(new["out"])
        extra = [l for l in nt if l not in ot]; missing = [l for l in ot if l not in nt]
        allowed = 1 if "auto" in case["words"] else 0
        if missing or len(extra) > allowed: fails.append("printed lines differ from the old script's: missing %r, added %r" % (missing, extra))
        if old.get("kiwix_alive") is False and new["kiwix"] and any(alive(k["pid"]) for k in new["kiwix"]): fails.append("kiwix-serve outlives the server path (the old script ended it)")
    for p in side:
        try: p.kill(); p.wait(timeout=5)
        except Exception: pass
    for k in new["kiwix"]:
        try: os.kill(k["pid"], signal.SIGKILL)
        except Exception: pass
    report(case, fails)

def port_open(p):
    s = socket.socket(); s.settimeout(0.3)
    try: return s.connect_ex(("127.0.0.1", p)) == 0
    finally: s.close()

# =================================================================================================================
def unescape_desktop_exec(v):
    # desktop entry: string escapes first, then the Exec quoting rules
    s = v.replace("\\\\", "\x00").replace("\\s", " ").replace("\\n", "\n").replace("\\t", "\t").replace("\\r", "\r").replace("\x00", "\\")
    out, cur, i, q, have = [], "", 0, False, False
    while i < len(s):
        ch = s[i]
        if q:
            if ch == "\\" and i + 1 < len(s) and s[i + 1] in "\"`$\\": cur += s[i + 1]; i += 2; continue
            if ch == '"': q = False; i += 1; continue
            cur += ch
        else:
            if ch == '"': q = True; have = True
            elif ch == " ":
                if cur or have: out.append(cur)
                cur, have = "", False
            else: cur += ch
        i += 1
    if cur or have: out.append(cur)
    return out

def run_launcher(case):
    T = os.path.join(TMP, "c%d" % CASES.index(case)); os.makedirs(T)
    fails = []
    w = case["which"]
    if w in ("mac-diff", "linux-diff"):
        name = "Start Lantern (Mac).command" if w == "mac-diff" else "Start Lantern (Linux).desktop"
        new = open(os.path.join(ROOT, name), encoding="utf-8").read().split("\n"); old = DOC["old"][name].split("\n")
        if w == "mac-diff":
            nn = [l for l in new if not l.startswith("#")]; oo = [l for l in old if not l.startswith("#")]
            if len(nn) != len(oo) or any(a != b.replace('start-lantern.sh "$@"', 'start-lantern.sh auto "$@"') for a, b in zip(nn, oo)):
                fails.append("the code lines changed beyond the word auto: old %r, new %r" % (oo, nn))
            if new[0] != old[0]: fails.append("the first line changed")
        else:
            diff = [(a, b) for a, b in zip(old, new) if a != b]
            if len(old) != len(new) or len(diff) != 1 or not diff[0][0].startswith("Exec=") or diff[0][1] != diff[0][0].replace(" start\" lantern", " start auto\" lantern"):
                fails.append("changed beyond the Exec line's word auto: %r" % diff)
        report(case, fails); return
    D = os.path.join(T, case.get("folder", "Lantern"))
    got = os.path.join(T, "args.txt")
    rec = "#!/bin/sh\n: > '%s'\nfor a in \"$@\"; do printf '%%s\\n' \"$a\" >> '%s'; done\n" % (got, got)
    if w == "mac":
        write_exec(os.path.join(D, "kit", "start-lantern.sh"), rec)
        shutil.copy(os.path.join(ROOT, "Start Lantern (Mac).command"), D)
        r = subprocess.run([DASH, os.path.join(D, "Start Lantern (Mac).command")] + case["words"], cwd=T, env=base_env(), stdin=subprocess.DEVNULL,
                           stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=20)
    else:
        write_exec(os.path.join(D, "kit", "lantern-kit.sh"), rec)
        dpath = os.path.join(D, "Start Lantern (Linux).desktop")
        shutil.copy(os.path.join(ROOT, "Start Lantern (Linux).desktop"), dpath)
        ex = [l for l in open(dpath, encoding="utf-8").read().split("\n") if l.startswith("Exec=")]
        argv = unescape_desktop_exec(ex[0][5:]) if ex else []
        e = base_env()
        if w == "linux-gio":
            argv = [a for a in argv if a != "%k"]; e["GIO_LAUNCHED_DESKTOP_FILE"] = dpath
        else:
            argv = [dpath if a == "%k" else a for a in argv]
        r = subprocess.run(argv, cwd="/", env=e, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=20)
    words = open(got).read().split("\n")[:-1] if os.path.exists(got) else None
    if words != case["expect"]: fails.append("the kit got %r, required %r (output %r)" % (words, case["expect"], r.stdout.decode("utf-8", "replace")[-400:]))
    report(case, fails)

def run_syntax(case):
    fails = []
    r = subprocess.run([SHELLS[case["shell"]], "-n", os.path.join(ROOT, case["file"])], stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    if r.returncode != 0: fails.append("%s -n: %s" % (case["shell"], r.stdout.decode("utf-8", "replace")))
    report(case, fails)
def run_ascii(case):
    b = open(os.path.join(ROOT, case["file"]), "rb").read()
    bad = [i for i, x in enumerate(b) if x > 127]
    report(case, ["non-ASCII bytes at offsets %r" % bad[:10]] if bad else [])
def run_usage(case):
    fails = []
    for a in ([], ["frobnicate"]):
        r = subprocess.run([DASH, os.path.join(ROOT, "kit", "lantern-engine.sh")] + a, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=10)
        if r.stdout.strip() or r.returncode == 0: fails.append("%r: stdout %r, exit %d" % (a, r.stdout, r.returncode))
    report(case, fails)

def main():
    t0 = time.time()
    cc = shutil.which("cc") or shutil.which("gcc") or shutil.which("clang")
    if not cc or not BASH or not shutil.which("curl"):
        print("needs a C compiler, bash and curl: %r %r %r" % (cc, BASH, shutil.which("curl"))); return 1
    open(os.path.join(TMP, "fake.c"), "w").write(FAKE_C)
    if subprocess.run([cc, "-O0", "-o", FAKE, os.path.join(TMP, "fake.c")], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode != 0:
        print("the fake llama-server did not compile"); return 1
    if not os.path.exists(os.path.join(ROOT, "kit", "lantern-engine.sh")):
        print("FAIL kit/lantern-engine.sh is not in %s" % ROOT)
    serial = []
    para = sorted(CASES, key=lambda c: (c["part"] != "assess", c["part"] != "start"))   # the slow ones first
    fn = {"stop": run_stop, "assess": run_assess, "start": run_start, "launcher": run_launcher, "syntax": run_syntax, "ascii": run_ascii, "usage": run_usage}
    def go(c):
        try: fn[c["part"]](c)
        except Exception as x:
            import traceback; report(c, ["the review script itself failed: %r %s" % (x, traceback.format_exc()[-600:])])
    with ThreadPoolExecutor(max_workers=10) as ex:
        futs = [ex.submit(go, c) for c in para]
        for c in serial: go(c)
        for f in futs: f.result()
    counted = [r for r in results if not r[2]]
    bad = [r for r in counted if not r[1]]
    adv = [r for r in results if r[2] and not r[1]]
    print("%d cases (%d advisory) in %.0f s; %d failed%s" % (len(results), len([r for r in results if r[2]]), time.time() - t0, len(bad),
                                                         ("; %d advisory not met" % len(adv)) if adv else ""))
    if not bad: print("ALL ONE STARTER KIT REVIEW CHECKS PASS")
    else: print("%d ONE STARTER KIT REVIEW CHECKS FAIL" % len(bad))
    return 1 if bad else 0

if __name__ == "__main__":
    signal.signal(signal.SIGTERM, lambda *a: sys.exit(1))   # killed: still clean up
    signal.signal(signal.SIGINT, lambda *a: sys.exit(1))
    rc = 1
    try: rc = main()
    finally: cleanup()
    sys.exit(rc)
