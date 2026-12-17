"""Stop a share start at each stage, by each signal; is the key file gone and the server stopped afterwards?"""
import h, os, sys, time, signal, subprocess, glob, json
NEW = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(h.HERE, "new.sh")
ARGS = ["share"]
SHELLS = sys.argv[2].split(",") if len(sys.argv) > 2 else ["dash", "bash"]


def wait_for(pred, t=25):
    end = time.time() + t
    while time.time() < end:
        if pred():
            return True
        time.sleep(0.05)
    return False


def one(shell, stage, sig, target):
    lib = stage == "before-server"
    root = h.make_root(NEW, library=lib)
    log = os.path.join(root, "log"); td = os.path.join(root, "tmp"); os.makedirs(td)
    env = {"PATH": h.FAKE + ":" + h.SYSPATH, "FAKE_LOG": log, "LANTERN_MEM_MB": "8000", "HOME": "/root", "TMPDIR": td,
           "FAKE_MODE": "run", "FAKE_LOAD": "0"}
    if stage == "loading": env["FAKE_LOAD"] = "40"
    if stage == "loading-deaf": env["FAKE_LOAD"] = "40"; env["FAKE_IGNTERM_LOAD"] = "1"
    if stage == "dies-running": env["FAKE_MODE"] = "dielater"; env["FAKE_RUN"] = "1.5"
    if stage == "dies-at-once": env["FAKE_MODE"] = "die"
    outf = open(os.path.join(root, "out.txt"), "w")
    p = subprocess.Popen([shell, os.path.join(root, "kit", "start-lantern.sh")] + ARGS, env=env, stdout=outf,
                         stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, start_new_session=True, cwd=root,
                         preexec_fn=lambda: (signal.signal(signal.SIGINT, signal.SIG_DFL), signal.signal(signal.SIGQUIT, signal.SIG_DFL)))
    keyleft = lambda: glob.glob(os.path.join(td, "lantern-join*"))
    if stage == "before-server":
        ok = wait_for(lambda: os.path.exists(log + ".kiwix")); time.sleep(0.3)
        had = keyleft()
    elif stage in ("loading", "loading-deaf"):
        ok = wait_for(lambda: os.path.exists(log + ".server")); time.sleep(0.6); had = keyleft()
    elif stage == "running":
        ok = wait_for(lambda: os.path.exists(log + ".open")); time.sleep(0.3); had = keyleft()
    else:
        ok = True; had = ["n/a"]
    if sig:
        if target == "group":
            os.killpg(p.pid, sig)
        else:
            os.kill(p.pid, sig)
        if stage == "loading-deaf":   # the kit window: TERM to the group, 5 s later TERM and KILL to the group
            time.sleep(5)
            for s in (signal.SIGTERM, signal.SIGKILL):
                try: os.killpg(p.pid, s)
                except OSError: pass
                time.sleep(0.5)
    try:
        rc = p.wait(timeout=60)
    except subprocess.TimeoutExpired:
        rc = "hung"
    time.sleep(0.5)
    left = keyleft()
    srv = subprocess.run(["pgrep", "-f", root + "/kit/engine/linux/llama-server"], stdout=subprocess.PIPE).stdout.split()
    subprocess.run(["pkill", "-9", "-f", root + "/kit/"])
    try: os.killpg(p.pid, signal.SIGKILL)
    except OSError: pass
    return {"shell": shell, "stage": stage, "sig": signal.Signals(sig).name if sig else None, "target": target,
            "reached": ok, "keyfile_existed": bool(had), "rc": rc, "key_left": [os.path.basename(x) for x in left],
            "server_left": len(srv)}


if __name__ == "__main__":
    res = []
    plan = []
    for shell in SHELLS:
        for stage in ("before-server", "loading", "running"):
            for sig, target in ((signal.SIGINT, "group"), (signal.SIGTERM, "shell"), (signal.SIGTERM, "group"), (signal.SIGHUP, "group"), (signal.SIGHUP, "shell")):
                plan.append((shell, stage, sig, target))
        plan.append((shell, "loading-deaf", signal.SIGTERM, "group"))
        plan.append((shell, "dies-running", None, None))
        plan.append((shell, "dies-at-once", None, None))
    for c in plan:
        r = one(*c)
        res.append(r)
        flag = "WRONG" if (r["key_left"] or r["server_left"] or r["rc"] == "hung" or not r["reached"]) else "ok   "
        print(flag, json.dumps(r), flush=True)
    json.dump(res, open(os.path.join(h.HERE, "signals_result.json"), "w"), indent=1)
