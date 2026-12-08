# one_starter_kit.py -- the kit's side of "one starter, and one engine at a time" (1.24.48; ONE_STARTER_SPEC.md 1, 6-8).
#   S (order k2, runs here): kit/lantern-engine.sh assess and stop, with a stand-in nvidia-smi and sparse model files;
#     kit/start-lantern.sh builtin | server | auto | no word, with a fake llama-server (a real binary under the kit's
#     engine folder, so its executable path is the kit's), a fake kiwix-serve and a stand-in xdg-open; the Mac and
#     Linux root launchers pass auto.
#   W (order k1, text level here): kit/start-lantern.bat and kit/lantern-engine.ps1 read as text; the .ps1 is run
#     against stand-ins when PowerShell (pwsh) is installed, else "PS ENGINE CHECKS SKIPPED (no pwsh)".
# Usage: python3 tests/one_starter_kit.py [repo root] [--part S|W]
import os, re, shutil, signal, socket, subprocess, sys, tempfile, time

args = [a for a in sys.argv[1:]]
PART = "SW"
if "--part" in args:
    i = args.index("--part"); PART = args[i + 1].upper() if i + 1 < len(args) else "SW"; del args[i:i + 2]
ROOT = os.path.abspath(args[0]) if args else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIT = os.path.join(ROOT, "kit")
fails, passes, part = [], [0], [""]
def ok(name, cond, info=""):
    if cond:
        passes[0] += 1
        if os.environ.get("ONE_STARTER_VERBOSE"): print("pass [%s] %s" % (part[0], name))
    else:
        fails.append(name)
        print("FAIL [%s] %s%s" % (part[0], name, ("  -- got: " + str(info)[-900:]) if info != "" else ""))
def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p
def wait(pred, secs):
    t = time.time()
    while time.time() - t < secs:
        if pred(): return True
        time.sleep(0.1)
    return pred()
def alive(pid):
    try:
        with open("/proc/%d/stat" % pid) as f: st = f.read().rsplit(")", 1)[1].split()[0]
        return st not in ("Z", "X")
    except Exception: return False
def kv(out):
    d = {}
    for line in out.splitlines():
        m = re.match(r"^([A-Z_]+)=(.*)$", line.strip())
        if m and m.group(1) not in d: d[m.group(1)] = m.group(2)
    return d

tmp = tempfile.mkdtemp(prefix="one-starter-kit-")
procs = []   # everything this test starts, killed at the end
def cleanup():
    for p in procs:
        try:
            if isinstance(p, int): os.kill(p, signal.SIGKILL)
            elif p.poll() is None: p.kill(); p.wait(timeout=5)
        except Exception: pass
    for d in os.listdir("/proc"):   # anything still running from the scratch folder (a kiwix-serve whose pid was not written)
        if not d.isdigit() or int(d) == os.getpid(): continue
        try: cmd = open("/proc/%s/cmdline" % d, "rb").read().decode("utf-8", "replace")
        except Exception: continue
        if tmp in cmd:
            try: os.kill(int(d), signal.SIGKILL)
            except Exception: pass
    shutil.rmtree(tmp, ignore_errors=True)

# --- the stand-ins ------------------------------------------------------------------------------------------------
# A fake llama-server that is a real executable (its /proc/<pid>/exe is its own path, as the real one's is): run with
# -m it writes a line to $FAKE_LLAMA_MARK and ends (so a start on the builtin path is seen); with --version it prints
# a version; otherwise it sleeps. Compiled with cc; without one, a copy of sleep (then only the process list tells).
FAKE_C = r"""
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
int main(int c, char **v) {
  int i, m = 0;
  for (i = 1; i < c; i++) { if (!strcmp(v[i], "--version")) { puts("version: fake"); return 0; } if (!strcmp(v[i], "-m")) m = 1; }
  if (m) { const char *f = getenv("FAKE_LLAMA_MARK"); if (f) { FILE *o = fopen(f, "a"); if (o) { fputs("started\n", o); fclose(o); } } return 0; }
  sleep(600); return 0;
}
"""
FAKE_BIN = os.path.join(tmp, "fake-llama-server")
CC = shutil.which("cc") or shutil.which("gcc") or shutil.which("clang")
HAVE_C = False
if CC:
    open(os.path.join(tmp, "fake.c"), "w").write(FAKE_C)
    HAVE_C = subprocess.run([CC, "-O0", "-o", FAKE_BIN, os.path.join(tmp, "fake.c")], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == 0
if not HAVE_C:
    shutil.copy(shutil.which("sleep") or "/bin/sleep", FAKE_BIN); print("(no C compiler: the fake llama-server is a copy of sleep)")
os.chmod(FAKE_BIN, 0o755)
SLEEP_ARGS = [] if HAVE_C else ["600"]

# A fake llama-server in Python for the server path: answers one request on --port, as tests/kit_offer.py's does.
FAKE_PY = "#!" + sys.executable + "\n" + r"""import sys, http.server
if "--version" in sys.argv: print("version: fake"); sys.exit(0)
port = int(sys.argv[sys.argv.index("--port") + 1]); m = sys.argv[sys.argv.index("-m") + 1]
print("FAKE model=" + m.replace(chr(92), "/").split("/")[-1], flush=True)
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200); self.end_headers(); self.wfile.write(b'{"status":"ok"}'); raise SystemExit
    def log_message(self, *a): pass
try: http.server.HTTPServer(("127.0.0.1", port), H).handle_request()
except SystemExit: pass
"""
# A fake kiwix-serve: listens on --port (or --port=N), writes its pid to $FAKE_KIWIX_PID, runs until killed.
FAKE_KIWIX = "#!" + sys.executable + "\n" + r"""import os, sys, socket, time
a = " ".join(sys.argv[1:]); import re
m = re.search(r"--port[= ](\d+)", a); port = int(m.group(1)) if m else 8081
if os.environ.get("FAKE_KIWIX_PID"): open(os.environ["FAKE_KIWIX_PID"], "w").write(str(os.getpid()))
s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1); s.bind(("127.0.0.1", port)); s.listen(8)
while True:
    c, _ = s.accept(); c.close()
"""
# A stand-in nvidia-smi: GPUs from $FAKE_GPUS ("name|MiB;name|MiB"), or $FAKE_SMI_RAW printed as it is.
FAKE_SMI = "#!" + sys.executable + "\n" + r"""import os, sys
raw = os.environ.get("FAKE_SMI_RAW")
if raw is not None: print(raw); sys.exit(0)
gpus = [g.split("|") for g in os.environ.get("FAKE_GPUS", "NVIDIA GeForce RTX 4070 Laptop GPU|8192").split(";") if g]
a = " ".join(sys.argv[1:])
q = [x for x in sys.argv[1:] if x.startswith("--query-gpu=")]
if not q:
    for i, g in enumerate(gpus): print("GPU %d: %s (UUID: GPU-0000000%d-fake)" % (i, g[0], i))
    sys.exit(0)
fields = q[0].split("=", 1)[1].split(",")
units = "nounits" not in a
if "noheader" not in a: print(", ".join(f + (" [MiB]" if f.startswith("memory") and units else "") for f in fields))
for g in gpus:
    row = []
    for f in fields:
        if f == "name": row.append(g[0])
        elif f.startswith("memory"): row.append(g[1] + (" MiB" if units else ""))
        elif f == "index": row.append(str(gpus.index(g)))
        else: row.append("[N/A]")
    print(", ".join(row))
"""
def write_exec(p, text):
    os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "w").write(text); os.chmod(p, 0o755)

BIN_SMI = os.path.join(tmp, "bin-smi"); write_exec(os.path.join(BIN_SMI, "nvidia-smi"), FAKE_SMI)
OPENED = os.path.join(tmp, "opened.txt")
BIN_OPEN = os.path.join(tmp, "bin-open")
write_exec(os.path.join(BIN_OPEN, "xdg-open"), "#!/bin/sh\necho \"$1\" >> '%s'\n" % OPENED)
write_exec(os.path.join(BIN_OPEN, "open"), "#!/bin/sh\necho \"$1\" >> '%s'\n" % OPENED)
# PATH with no nvidia-smi at all: the system's folders that hold none
SYS_PATH = os.pathsep.join(d for d in os.environ.get("PATH", "/usr/bin:/bin").split(os.pathsep) if d and not os.path.exists(os.path.join(d, "nvidia-smi")))

def sparse(p, size):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "wb") as f:
        f.write(b"GGUF"); f.truncate(size)
GiB = 1024 ** 3
MODELS = os.path.join(tmp, "models")
sparse(os.path.join(MODELS, "Qwen3.5-9B-Q4_K_M.gguf"), 5 * GiB)            # 5120 MiB
sparse(os.path.join(MODELS, "Qwen3.5-35B-A3B-UD-IQ4_XS.gguf"), 20 * GiB)  # 20480 MiB
sparse(os.path.join(MODELS, "mmproj-Qwen3.5-9B-F16.gguf"), 1024 * 1024)   # an image reader: never "the smallest chat model"

def make_lantern(name, engine="c", library=False, models=(("Qwen3.5-4B-Q4_K_M.gguf", 4000),)):
    """A Lantern folder: <name>/Lantern_Office_Suite.html, site/, kit/ with the scripts under test, kit/models,
    kit/engine/linux/llama-server (the C fake, or the Python one), and with library=True a .zim and a fake kiwix-serve."""
    L = os.path.join(tmp, name); k = os.path.join(L, "kit")
    os.makedirs(os.path.join(L, "site")); os.makedirs(os.path.join(k, "models"))
    open(os.path.join(L, "site", "index.html"), "w").write('<script>var x = { version: "1.24.48" };</script>')
    open(os.path.join(L, "Lantern_Office_Suite.html"), "w").write("<!doctype html><title>Lantern</title>")
    for f in ("start-lantern.sh", "lantern-engine.sh"):
        if os.path.exists(os.path.join(KIT, f)): shutil.copy(os.path.join(KIT, f), k); os.chmod(os.path.join(k, f), 0o755)
    for m, size in models:
        open(os.path.join(k, "models", m), "wb").write(b"GGUF" + b"\0" * size)
    eng = os.path.join(k, "engine", "linux", "llama-server")
    os.makedirs(os.path.dirname(eng))
    if engine == "c": shutil.copy(FAKE_BIN, eng); os.chmod(eng, 0o755)
    else: write_exec(eng, FAKE_PY)
    if library:
        os.makedirs(os.path.join(k, "library")); open(os.path.join(k, "library", "wiki.zim"), "wb").write(b"ZIM\0")
        write_exec(os.path.join(k, "engine", "linux", "kiwix", "kiwix-serve"), FAKE_KIWIX)
    return L

def run_start(L, words, env=None, timeout=40):
    if os.path.exists(OPENED): os.remove(OPENED)
    e = dict(os.environ)
    e.update({"PATH": BIN_OPEN + os.pathsep + SYS_PATH, "LANTERN_MEM_MB": "16000", "LANTERN_NO_PAUSE": "1", "LANTERN_AUTO_DOWNLOAD": "0",
              "PORT": str(free_port()), "LIBRARY_PORT": str(free_port()), "NO_PROXY": "127.0.0.1", "no_proxy": "127.0.0.1",
              "FAKE_LLAMA_MARK": os.path.join(L, "llama-started.txt"), "FAKE_KIWIX_PID": os.path.join(L, "kiwix.pid")})
    e.pop("NO_BROWSER", None); e.pop("LANTERN_UI", None); e.pop("MODEL", None); e.pop("LANTERN_VRAM_MB", None)
    e.update(env or {})
    try:
        r = subprocess.run(["sh", os.path.join(L, "kit", "start-lantern.sh")] + words, cwd=os.path.join(L, "kit"), env=e, stdin=subprocess.DEVNULL,
                           stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=timeout)
        out, ended = r.stdout, True
    except subprocess.TimeoutExpired as x:
        out, ended = (x.stdout.decode() if isinstance(x.stdout, bytes) else (x.stdout or "")), False
    wait(lambda: os.path.exists(OPENED), 3)
    url = open(OPENED).read().strip().splitlines()[-1] if os.path.exists(OPENED) and open(OPENED).read().strip() else ""
    return out, url, ended

def exes_under(folder):
    """pids of live processes whose executable lies under folder"""
    folder = os.path.realpath(folder) + os.sep; got = []
    for d in os.listdir("/proc"):
        if not d.isdigit(): continue
        try: x = os.readlink("/proc/%s/exe" % d)
        except Exception: continue
        if x.startswith(folder) and alive(int(d)): got.append(int(d))
    return got

# =================================================================================================================
def part_s():
    part[0] = "S"
    eng_sh = os.path.join(KIT, "lantern-engine.sh")
    ok("kit/lantern-engine.sh exists", os.path.exists(eng_sh), "no such file")
    def assess(env, models=MODELS):
        e = dict(os.environ); e["PATH"] = SYS_PATH; e.pop("LANTERN_VRAM_MB", None); e.update(env)
        try:
            r = subprocess.run(["sh", eng_sh, "assess", models], env=e, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=30)
            return r.stdout, r.returncode
        except Exception as x: return "", str(x)
    # with a stand-in nvidia-smi: a name and 8192 MiB
    out, rc = assess({"PATH": BIN_SMI + os.pathsep + SYS_PATH})
    d = kv(out)
    ok("assess with nvidia-smi (8192 MiB) on Linux: ENGINE=server (Mac and Linux always choose the server)", d.get("ENGINE") == "server", out)
    ok("assess with nvidia-smi: GPU=<its name> (NVIDIA GeForce RTX 4070 Laptop GPU)", d.get("GPU") == "NVIDIA GeForce RTX 4070 Laptop GPU", out)
    ok("assess with nvidia-smi: VRAM_MB=8192", d.get("VRAM_MB") == "8192", out)
    ok("assess with nvidia-smi: FITS=Qwen3.5-9B-Q4_K_M.gguf (5120 MiB fits in 8192; the 20 GiB 35B does not; mmproj files left out)",
       d.get("FITS") == "Qwen3.5-9B-Q4_K_M.gguf", out)
    ok("assess: BROWSER=chrome or none, and a WHY= line with a plain sentence", d.get("BROWSER") in ("chrome", "none") and len(d.get("WHY", "")) > 10, out)
    lines = [l for l in out.splitlines() if l.strip()]
    ok("assess prints only KEY=VALUE lines, in ASCII, each key once", lines and all(re.match(r"^[A-Z_]+=", l) for l in lines) and all(ord(c) < 128 for c in out)
       and len(set(l.split("=", 1)[0] for l in lines)) == len(lines), out)
    ok("assess ends with code 0", rc == 0, rc)
    # two GPUs: the largest memory.total
    d = kv(assess({"PATH": BIN_SMI + os.pathsep + SYS_PATH, "FAKE_GPUS": "Small GPU|4096;Big GPU|12288"})[0])
    ok("assess with two GPUs (4096 and 12288 MiB): VRAM_MB is the largest, 12288", d.get("VRAM_MB") == "12288", d)
    # nvidia-smi says something that is not a number
    out, rc = assess({"PATH": BIN_SMI + os.pathsep + SYS_PATH, "FAKE_SMI_RAW": "NVIDIA-SMI has failed because it couldn't communicate with the NVIDIA driver."})
    d = kv(out)
    ok("assess when nvidia-smi's output is not a number: ENGINE=server, VRAM_MB=0", d.get("ENGINE") == "server" and d.get("VRAM_MB") == "0", out)
    # no nvidia-smi
    out, rc = assess({})
    d = kv(out)
    ok("assess with no nvidia-smi: GPU=none, VRAM_MB=0, FITS=none, ENGINE=server",
       d.get("GPU") == "none" and d.get("VRAM_MB") == "0" and d.get("FITS") == "none" and d.get("ENGINE") == "server", out)
    # LANTERN_VRAM_MB pretends
    d = kv(assess({"LANTERN_VRAM_MB": "6000"})[0])
    ok("assess with LANTERN_VRAM_MB=6000 (no nvidia-smi): VRAM_MB=6000, FITS=Qwen3.5-9B-Q4_K_M.gguf", d.get("VRAM_MB") == "6000" and d.get("FITS") == "Qwen3.5-9B-Q4_K_M.gguf", d)
    d = kv(assess({"LANTERN_VRAM_MB": "4096"})[0])
    ok("assess with LANTERN_VRAM_MB=4096: FITS=none (no chat model of 5120 MiB or less)", d.get("VRAM_MB") == "4096" and d.get("FITS") == "none", d)
    d = kv(assess({"PATH": BIN_SMI + os.pathsep + SYS_PATH, "LANTERN_VRAM_MB": "4096"})[0])
    ok("assess: LANTERN_VRAM_MB wins over nvidia-smi (as LANTERN_MEM_MB does)", d.get("VRAM_MB") == "4096", d)
    empty = os.path.join(tmp, "no-models"); os.makedirs(empty, exist_ok=True)
    d = kv(assess({"LANTERN_VRAM_MB": "8192"}, empty)[0])
    ok("assess on an empty models folder: FITS=none, ENGINE=server", d.get("FITS") == "none" and d.get("ENGINE") == "server", d)

    # stop: only the kit's own llama-server
    Ls = make_lantern("stop")
    kit_eng = os.path.join(Ls, "kit", "engine")
    other_dir = os.path.join(tmp, "someone-elses"); os.makedirs(other_dir)
    other_bin = os.path.join(other_dir, "llama-server"); shutil.copy(FAKE_BIN, other_bin); os.chmod(other_bin, 0o755)
    mine = subprocess.Popen([os.path.join(kit_eng, "linux", "llama-server")] + SLEEP_ARGS); procs.append(mine)
    theirs = subprocess.Popen([other_bin] + SLEEP_ARGS); procs.append(theirs)
    time.sleep(0.4)
    ok("(the two fake llama-servers are running)", mine.poll() is None and theirs.poll() is None, [mine.poll(), theirs.poll()])
    try:
        r = subprocess.run(["sh", eng_sh, "stop", kit_eng], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=30); out = r.stdout
    except Exception as x: out = str(x)
    gone = wait(lambda: mine.poll() is not None, 5)
    ok("stop <kit engine dir>: the llama-server run from the kit's engine folder is stopped", gone, out)
    ok("stop: prints STOPPED=1", kv(out).get("STOPPED") == "1", out)
    ok("stop: a llama-server run from another folder still runs (never stopped by name alone)", "STOPPED" in kv(out) and theirs.poll() is None, out)
    try:
        r = subprocess.run(["sh", eng_sh, "stop", kit_eng], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=30); out2 = r.stdout
    except Exception as x: out2 = str(x)
    ok("stop with nothing of the kit's running: STOPPED=0, and the other still runs", kv(out2).get("STOPPED") == "0" and theirs.poll() is None, out2)
    theirs.kill(); theirs.wait()

    # start-lantern.sh builtin (the word after another, as words come in any position)
    L1 = make_lantern("builtin")
    srv = subprocess.Popen([os.path.join(L1, "kit", "engine", "linux", "llama-server")] + SLEEP_ARGS); procs.append(srv)
    time.sleep(0.3)
    out, url, ended = run_start(L1, ["nodownload", "builtin"], timeout=30)
    ok("start-lantern.sh nodownload builtin ends by itself (nothing left in the foreground)", ended, out)
    ok("builtin: the kit's running llama-server is stopped", wait(lambda: srv.poll() is not None, 5), out)
    ok("builtin: no llama-server is started (the fake was never run with -m, and none from the kit's engine folder runs)",
       not os.path.exists(os.path.join(L1, "llama-started.txt")) and not exes_under(os.path.join(L1, "kit", "engine")), out)
    want = "file://" + os.path.realpath(L1) + "/Lantern_Office_Suite.html?engine=builtin"
    ok("builtin, no library: the opener gets file://<Lantern folder>/Lantern_Office_Suite.html?engine=builtin", url == want, [url, want, out[-500:]])
    # with a library
    L2 = make_lantern("builtin-lib", library=True)
    out, url, ended = run_start(L2, ["builtin"], timeout=30)
    kp = os.path.join(L2, "kiwix.pid")
    wait(lambda: os.path.exists(kp) and open(kp).read().strip().isdigit(), 5)
    kpid = int(open(kp).read().strip()) if os.path.exists(kp) and open(kp).read().strip().isdigit() else 0
    if kpid: procs.append(kpid)
    ok("builtin with a library: start-lantern.sh ends by itself", ended, out)
    ok("builtin with a library: the opener gets ...Lantern_Office_Suite.html?engine=builtin&library=local",
       url == "file://" + os.path.realpath(L2) + "/Lantern_Office_Suite.html?engine=builtin&library=local", [url, out[-500:]])
    ok("builtin with a library: kiwix-serve was started and is left running after the script ends", kpid and alive(kpid), [kpid, out[-300:]])
    ok("builtin with a library: still no llama-server started", not os.path.exists(os.path.join(L2, "llama-started.txt")), out)

    # start-lantern.sh server: as today, plus &engine=server and @@ENGINE server
    L3 = make_lantern("server", engine="py", models=(("Qwen3.5-4B-Q4_K_M.gguf", 4000), ("Qwen3.5-9B-Q4_K_M.gguf", 4000)))
    out, url, ended = run_start(L3, ["server"], {"LANTERN_UI": "1"})
    ok("server: the kit's server starts as today (FAKE model= in the output)", "FAKE model=" in out, out[-600:])
    ok("server: the opened address is http://127.0.0.1:<port>/?kit=1&... and holds &engine=server", url.startswith("http://127.0.0.1:") and "kit=1" in url and "&engine=server" in url, [url, out[-400:]])
    ok("server, LANTERN_UI=1: prints @@ENGINE server", re.search(r"^@@ENGINE server\s*$", out, re.M) is not None, out[-600:])
    out, url, ended = run_start(L3, ["9b", "server"])
    ok("server with another word before it (9b server): the 9B is used, and &engine=server", "FAKE model=Qwen3.5-9B" in out and "&engine=server" in url, [url, out[-400:]])
    # auto on Linux = server, whatever the GPU
    out, url, ended = run_start(L3, ["auto"], {"LANTERN_UI": "1", "PATH": BIN_OPEN + os.pathsep + BIN_SMI + os.pathsep + SYS_PATH, "FAKE_GPUS": "NVIDIA GeForce RTX 4090|24564"})
    ok("auto on Linux (even with a 24 GB NVIDIA GPU): the server path, @@ENGINE server, &engine=server",
       "FAKE model=" in out and re.search(r"^@@ENGINE server\s*$", out, re.M) is not None and "&engine=server" in url, [url, out[-500:]])
    # no word: as today (tools/starter, the Linux kit window and kit_offer.py call it so)
    out, url, ended = run_start(L3, [])
    q = dict(x.split("=", 1) for x in url.split("?", 1)[-1].split("&") if "=" in x) if "?" in url else {}
    ok("no word: the server starts as today and Lantern opens at http://127.0.0.1:<port>/?kit=1&model=...", "FAKE model=" in out and url.startswith("http://127.0.0.1:")
       and q.get("kit") == "1" and q.get("model", "").startswith("Qwen3.5-"), [url, out[-400:]])
    out, url, ended = run_start(L3, ["nodownload"], {"LANTERN_UI": "1"})
    ok("no engine word (nodownload only), LANTERN_UI=1: no @@ENGINE builtin, the server starts", "FAKE model=" in out and "@@ENGINE builtin" not in out, out[-400:])

    # the root launchers pass auto
    M = os.path.join(tmp, "mac"); os.makedirs(os.path.join(M, "kit"))
    got = os.path.join(tmp, "mac-args.txt")
    write_exec(os.path.join(M, "kit", "start-lantern.sh"), "#!/bin/sh\necho \"ARGS: $*\" > '%s'\n" % got)
    shutil.copy(os.path.join(ROOT, "Start Lantern (Mac).command"), M)
    subprocess.run(["sh", os.path.join(M, "Start Lantern (Mac).command"), "9b"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=20)
    words = open(got).read().split()[1:] if os.path.exists(got) else []
    ok("Start Lantern (Mac).command runs kit/start-lantern.sh with the word auto (and passes on its own words)", "auto" in words and "9b" in words, words)
    desk = open(os.path.join(ROOT, "Start Lantern (Linux).desktop"), encoding="utf-8").read()
    ex = [l for l in desk.splitlines() if l.startswith("Exec=")]
    ok("Start Lantern (Linux).desktop: its Exec line passes the word auto to the kit", ex and re.search(r"(?<![\w-])auto(?![\w-])", ex[0]) is not None, ex)

# =================================================================================================================
def part_w():
    part[0] = "W"
    bat_p = os.path.join(KIT, "start-lantern.bat")
    raw = open(bat_p, "rb").read()
    bat = raw.decode("latin1")
    L = bat.split("\r\n")
    ok("start-lantern.bat keeps CRLF line ends (no LF without CR)", re.search(rb"(?<!\r)\n", raw) is None)
    ok("start-lantern.bat keeps ASCII only", all(b < 128 for b in raw))
    for w in ("auto", "builtin", "server"):
        ok("start-lantern.bat reads the word %s among its words (if /I \"%%%%a\"==\"%s\" in the word loop)" % (w, w),
           re.search(r'if\s+/I\s+"%%\w"=="' + w + r'"', bat) is not None)
    for w in ("share", "gpu", "nodownload", "novision", "35b", "9b", "4b", "2b", "0.8b"):
        ok("start-lantern.bat still reads the word %s" % w, re.search(r'if\s+/I\s+"%%\w"=="' + re.escape(w) + r'"', bat) is not None)
    ok("start-lantern.bat calls powershell -NoProfile -ExecutionPolicy Bypass -File \"%DIR%lantern-engine.ps1\" assess -Models ...",
       re.search(r'powershell\s+-NoProfile\s+-ExecutionPolicy\s+Bypass\s+-File\s+"%DIR%lantern-engine\.ps1"\s+assess\s+-Models\s', bat, re.I) is not None)
    ok("start-lantern.bat calls ... \"%DIR%lantern-engine.ps1\" stop -Engine \"%DIR%engine\"",
       re.search(r'-File\s+"%DIR%lantern-engine\.ps1"\s+stop\s+-Engine\s+"%DIR%engine\\?"', bat, re.I) is not None)
    ok("start-lantern.bat reads assess's ENGINE and WHY lines", re.search(r'"ENGINE"', bat) is not None and re.search(r'"WHY"', bat) is not None)
    # the builtin path: from its label to the first exit /b after it
    labels = [(i, l.strip()[1:].split()[0]) for i, l in enumerate(L) if re.match(r"^\s*:[A-Za-z_]", l)]
    bl = [(i, n) for i, n in labels if "builtin" in n.lower()]
    ok("start-lantern.bat has the builtin path under a label whose name holds \"builtin\" (e.g. :builtin), reached by a goto",
       bool(bl) and any(re.search(r"\bgoto\s+:?" + re.escape(bl[0][1]) + r"\b", l, re.I) for l in L), [n for i, n in labels])
    if bl:
        i0 = bl[0][0]; i1 = next((j for j in range(i0 + 1, len(L)) if re.match(r"^\s*(\(?\s*if [^\n]*\)?\s*&\s*)?exit\s+/b\b|^\s*goto\s+:?eof\b", L[j], re.I)), len(L) - 1)
        block = [l for l in L[i0:i1 + 1] if not re.match(r"^\s*(rem\b|echo\b|::|set\s)", l, re.I)]
        runs = [l for l in block if re.search(r"%BIN%|!BIN!|llama-server\.exe", l, re.I)]
        ok("start-lantern.bat, builtin path (label to its exit /b): no line runs the llama-server binary (%BIN%, !BIN!, llama-server.exe)", not runs, runs)
        ok("start-lantern.bat, builtin path: it ends with exit /b (no server after it)", i1 < len(L) - 1 or re.match(r"^\s*exit\s+/b", L[-1], re.I), L[i1] if i1 < len(L) else "")
    else:
        ok("start-lantern.bat, builtin path: no label found, so no line could be checked", False)
    ok("start-lantern.bat, builtin path: opens Lantern_Office_Suite.html?engine=builtin (and &library=local)", "?engine=builtin" in bat and "library=local" in bat)
    ok("start-lantern.bat, builtin path: the library in its own minimized window titled \"Lantern library - close this window to stop it\"",
       re.search(r'start\s+"Lantern library - close this window to stop it"\s+/min\b', bat, re.I) is not None)
    ok("start-lantern.bat, server path: the window's title is \"Lantern AI server - close this window to stop it\"",
       re.search(r"^\s*title\s+Lantern AI server - close this window to stop it\s*$", bat, re.M | re.I) is not None)
    ok("start-lantern.bat, server path: the opened address gets &engine=server", re.search(r"\^?&engine=server", bat) is not None)
    ok("start-lantern.bat keeps LANTERN_NO_PAUSE (if not defined LANTERN_NO_PAUSE pause) and NO_BROWSER (if not defined NO_BROWSER)",
       "if not defined LANTERN_NO_PAUSE pause" in bat and "if not defined NO_BROWSER" in bat)
    ok("start-lantern.bat still runs the port check (lantern-port.ps1) and Lantern Watch (lantern-watch.ps1)", "lantern-port.ps1" in bat and "lantern-watch.ps1" in bat)
    ok("start-lantern.bat never says ollama", re.search(r"ollama", bat, re.I) is None)

    ps_p = os.path.join(KIT, "lantern-engine.ps1")
    ok("kit/lantern-engine.ps1 exists", os.path.exists(ps_p), "no such file")
    ps = open(ps_p, "rb").read().decode("latin1") if os.path.exists(ps_p) else ""
    ok("lantern-engine.ps1 is ASCII only", ps != "" and all(ord(c) < 128 for c in ps))
    for k in ("ENGINE=", "GPU=", "VRAM_MB=", "FITS=", "BROWSER=", "WHY=", "STOPPED="):
        ok("lantern-engine.ps1 prints %s" % k, k in ps)
    ok("lantern-engine.ps1 has the verbs assess and stop, with -Models and -Engine", re.search(r"\bassess\b", ps) and re.search(r"\bstop\b", ps) and re.search(r"\$Models\b", ps, re.I) and re.search(r"\$Engine\b", ps, re.I))
    ok("lantern-engine.ps1 asks nvidia-smi, and LANTERN_VRAM_MB pretends", "nvidia-smi" in ps and "LANTERN_VRAM_MB" in ps)
    ok("lantern-engine.ps1 leaves mmproj files out", re.search(r"mmproj", ps, re.I) is not None)
    ok("lantern-engine.ps1 looks for Chrome and Edge (chrome, edge)", re.search(r"chrome", ps, re.I) and re.search(r"msedge|edge", ps, re.I))
    ok("lantern-engine.ps1 stop compares the executable's path (ExecutablePath or .Path), never stops by name alone (no Stop-Process -Name, no taskkill /IM)",
       re.search(r"ExecutablePath|\.Path\b", ps) is not None and re.search(r"Stop-Process\s+-Name", ps, re.I) is None and re.search(r"taskkill[^\n]*/IM", ps, re.I) is None, "")
    PS = shutil.which("pwsh") or os.environ.get("PWSH")
    if PS and ps:
        def run_ps(env, models=MODELS):
            e = dict(os.environ); e["PATH"] = SYS_PATH; e.pop("LANTERN_VRAM_MB", None); e.update(env)
            r = subprocess.run([PS, "-NoProfile", "-File", ps_p, "assess", "-Models", models], env=e, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=90)
            return r.stdout
        out = run_ps({"PATH": BIN_SMI + os.pathsep + SYS_PATH})
        d = kv(out)
        ok("ps1 assess with nvidia-smi (8192 MiB): VRAM_MB=8192, GPU=<name>, FITS=Qwen3.5-9B-Q4_K_M.gguf, ENGINE=builtin|server",
           d.get("VRAM_MB") == "8192" and d.get("GPU") == "NVIDIA GeForce RTX 4070 Laptop GPU" and d.get("FITS") == "Qwen3.5-9B-Q4_K_M.gguf" and d.get("ENGINE") in ("builtin", "server"), out)
        d = kv(run_ps({}))
        ok("ps1 assess with no nvidia-smi: GPU=none, VRAM_MB=0, ENGINE=server", d.get("GPU") == "none" and d.get("VRAM_MB") == "0" and d.get("ENGINE") == "server", d)
        d = kv(run_ps({"LANTERN_VRAM_MB": "4096"}))
        ok("ps1 assess with LANTERN_VRAM_MB=4096: FITS=none, ENGINE=server", d.get("FITS") == "none" and d.get("ENGINE") == "server", d)
        print("(ps1 stop not run here: Win32_Process is Windows only)")
    else:
        print("PS ENGINE CHECKS SKIPPED (no pwsh)")

try:
    ran = []
    for p, fn in (("S", part_s), ("W", part_w)):
        if p in PART:
            try: fn()
            except Exception as x:
                import traceback
                fails.append("crash"); print("FAIL [%s] the test itself stopped: %s" % (p, "".join(traceback.format_exception_only(type(x), x)).strip()))
            ran.append(p)
finally:
    cleanup()
print("Parts run: %s (%d passed, %d failed; %s)" % (" ".join(ran), passes[0], len(fails), ROOT))
print(("%d ONE STARTER KIT CHECK(S) FAILED" % len(fails)) if fails else "ALL ONE STARTER KIT CHECKS PASS")
sys.exit(1 if fails else 0)
