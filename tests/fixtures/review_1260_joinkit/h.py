"""joinkit's own harness for kit/start-lantern.sh (fake engine, browser, curl, hostname, date)."""
import os, sys, json, shutil, subprocess, tempfile, time, signal, glob

HERE = os.path.dirname(os.path.abspath(__file__))
# (tests/review_joinkit_1260.py) JOINKIT_WORK names a scratch folder holding a copy of fakebin/: the runs, nosleep/ and
# sys_minus_*/ are made there, never beside this file in the repository
HERE = os.environ.get("JOINKIT_WORK") or HERE
FAKE = os.path.join(HERE, "fakebin")
NOSLEEP = os.path.join(HERE, "nosleep")
SYSPATH = "/usr/bin:/bin"
os.makedirs(NOSLEEP, exist_ok=True)
if not os.path.exists(os.path.join(NOSLEEP, "sleep")):
    with open(os.path.join(NOSLEEP, "sleep"), "w") as f:
        f.write("#!/bin/sh\nexit 0\n")
    os.chmod(os.path.join(NOSLEEP, "sleep"), 0o755)

MODELS = ["Qwen3.5-35B-A3B-Q4_K_M.gguf", "Qwen3.5-9B-Q4_K_M.gguf", "Qwen3.5-4B-Q4_K_M.gguf",
          "Qwen3.5-2B-Q4_K_M.gguf", "Qwen3.5-0.8B-Q8_0.gguf"]


def make_root(script, mmproj=False, library=False, models=MODELS, base=None):
    root = tempfile.mkdtemp(prefix="lk.", dir=base or os.path.join(HERE, "runs"))
    kit = os.path.join(root, "kit")
    os.makedirs(os.path.join(kit, "engine", "linux", "kiwix"))
    os.makedirs(os.path.join(root, "site"))
    os.makedirs(os.path.join(kit, "models"))
    with open(os.path.join(root, "site", "index.html"), "w") as f:
        f.write('<script>var L={version: "1.24.60"};</script>')
    shutil.copy(script, os.path.join(kit, "start-lantern.sh"))
    shutil.copy(os.path.join(FAKE, "llama-server"), os.path.join(kit, "engine", "linux", "llama-server"))
    for m in models:
        with open(os.path.join(kit, "models", m), "w") as f:
            f.write("x" * 10)
    if mmproj:
        with open(os.path.join(kit, "models", "mmproj-Qwen3.5-4B-F16.gguf"), "w") as f:
            f.write("y" * 5)
        with open(os.path.join(kit, "models", "mmproj-Qwen3.5-35B-A3B-F16.gguf"), "w") as f:
            f.write("y" * 6)
    if library:
        os.makedirs(os.path.join(kit, "library"))
        open(os.path.join(kit, "library", "wiki.zim"), "w").close()
        shutil.copy(os.path.join(FAKE, "kiwix-serve"), os.path.join(kit, "engine", "linux", "kiwix", "kiwix-serve"))
    return root


def run(root, args, env=None, shell="dash", fast=True, path=None, timeout=60, unset=()):
    log = os.path.join(root, "log")
    for p in glob.glob(log + "*"):
        os.remove(p)
    e = {"PATH": path or ((NOSLEEP + ":" if fast else "") + FAKE + ":" + SYSPATH),
         "FAKE_LOG": log, "LANTERN_MEM_MB": "8000", "HOME": "/root", "TMPDIR": os.path.join(root, "tmp")}
    os.makedirs(e["TMPDIR"], exist_ok=True)
    if env:
        e.update(env)
    for u in unset:
        e.pop(u, None)
    t = time.time()
    p = subprocess.run([shell, os.path.join(root, "kit", "start-lantern.sh")] + list(args), env=e,
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=timeout, stdin=subprocess.DEVNULL,
                       cwd=root)
    return collect(root, p.returncode, p.stdout.decode("latin1"), p.stderr.decode("latin1"), e)


def collect(root, rc, out, err, e):
    log = os.path.join(root, "log")
    r = {"rc": rc, "out": out, "err": err}
    try:
        r["server"] = json.load(open(log + ".server"))
    except Exception:
        r["server"] = None
    try:
        r["open"] = open(log + ".open").read()
    except Exception:
        r["open"] = None
    try:
        r["kiwix"] = open(log + ".kiwix").read()
    except Exception:
        r["kiwix"] = None
    td = e.get("TMPDIR") or "/tmp"
    r["left"] = sorted(glob.glob(os.path.join(td, "lantern-join*"))) if os.path.isdir(td) else []
    return r
