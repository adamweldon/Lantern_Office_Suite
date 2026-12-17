"""Share starts of kit/start-lantern.sh in odd surroundings. Each case: (name, args, env, opts, expect) where expect is
"key" (server started with --api-key-file holding the printed code, mode 0600, nothing left after) or "refuse" (the
refusal line, exit 1, no server, nothing left)."""
import h, os, sys, re, json, subprocess, shutil, stat
A = "ABCDEFGHJKMNPQRSTVWXYZ23456789"
NEW = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(h.HERE, "new.sh")
REFUSAL = "Lantern could not make a join code on this computer, so it does not share. Start Lantern again without the word share."


def minus(*names):
    d = os.path.join(h.HERE, "sys_minus_" + "_".join(names))
    if not os.path.isdir(d):
        os.makedirs(d)
        for src in ("/bin", "/usr/bin"):
            for n in os.listdir(src):
                if n in names or os.path.exists(os.path.join(d, n)):
                    continue
                os.symlink(os.path.join(src, n), os.path.join(d, n))
    return h.NOSLEEP + ":" + h.FAKE + ":" + d


BEFORE = set(os.path.join("/tmp", n) for n in os.listdir("/tmp"))


def judge(r, expect, tmpdir):
    s = r["server"]
    why = []
    left = []
    for d in set([tmpdir, "/tmp"]):
        try:
            left += [os.path.join(d, n) for n in os.listdir(d) if n.startswith("lantern-join") and os.path.join(d, n) not in BEFORE]
        except Exception:
            pass
    if expect == "refuse":
        if s is not None: why.append("server started")
        if REFUSAL not in r["out"]: why.append("no refusal line")
        if r["rc"] != 1: why.append("rc %r" % r["rc"])
    else:
        if s is None:
            why.append("no server; out=" + r["out"][-300:] + " err=" + r["err"][-200:])
        else:
            a = s["argv"]
            if "--api-key-file" not in a: why.append("no --api-key-file")
            if "--api-key" in a: why.append("--api-key on argv")
            m = re.findall(r"Join code for phones and tablets: ([A-Z0-9]{4})-([A-Z0-9]{4}) \(", r["out"])
            code = "".join(m[0]) if len(m) == 1 else None
            if not code: why.append("join line count %d" % len(m))
            if s.get("keycontent") != (code or "") + "\n": why.append("key file %r (err %r) vs printed %r" % (s.get("keycontent"), s.get("keyerr"), code))
            if s.get("keymode") != "0o600": why.append("mode %r" % s.get("keymode"))
            if code and any(code in x for x in a): why.append("code in server argv")
            if code and any(code in v for v in s["env"].values()): why.append("code in server environment: " + ",".join(k for k, v in s["env"].items() if code in v))
            if code and (r["out"].count(code[:4]) != 1): why.append("code printed %d times" % r["out"].count(code[:4]))
            if code and code in r["err"].replace("#join=" + code, ""): why.append("code on stderr outside @@URL")
    if left: why.append("left behind: %r" % left)
    return why


def cases():
    C = []
    for w in ["35b", "9b", "4b", "2b", "0.8b", "server", "auto", "nodownload", "novision", "gpu"]:
        for mm in (False, True):
            for lib in (False, True):
                C.append(("word " + w + (" mmproj" if mm else "") + (" library" if lib else ""), ["share", w], {}, {"mmproj": mm, "library": lib}, "key"))
    C.append(("MODEL=file", ["share"], {"MODEL": "@ROOT@/kit/models/Qwen3.5-2B-Q4_K_M.gguf"}, {}, "key"))
    C.append(("share twice", ["share", "share"], {}, {}, "key"))
    C.append(("auto share", ["auto", "share"], {}, {}, "key"))
    for ips in ["", "10.0.0.5", "100.64.1.1", "*", "192.168.1.20 10.1.1.1"]:
        C.append(("ips %r" % ips, ["share"], {"FAKE_IPS": ips}, {}, "key"))
    for port in ["0", "08080", "70000", "9000"]:
        C.append(("PORT %s" % port, ["share"], {"PORT": port}, {}, "key"))
    C.append(("LANTERN_UI", ["share"], {"LANTERN_UI": "1"}, {}, "key"))
    C.append(("slots 4", ["share", "35b"], {"LANTERN_SHARE_SLOTS": "4", "LANTERN_MEM_MB": "40000"}, {}, "key"))
    C.append(("umask 000", ["share"], {}, {"umask": 0}, "key"))
    C.append(("HOME unset", ["share"], {}, {"unset": ["HOME"]}, "key"))
    C.append(("TMPDIR unset (uses /tmp)", ["share"], {}, {"unset": ["TMPDIR"]}, "key"))
    C.append(("TMPDIR empty", ["share"], {"TMPDIR": ""}, {}, "key"))
    for name in ["with space", "q'uote", 'dq"uote', "new\nline", "gl*ob?[x]", "dollar$HOME", "-dash", "back\\slash"]:
        C.append(("TMPDIR " + repr(name), ["share"], {"TMPDIR": "@ROOT@/" + name}, {"mkdir": True}, "key"))
    C.append(("TMPDIR trailing slash", ["share"], {"TMPDIR": "@ROOT@/tmp/"}, {}, "key"))
    C.append(("TMPDIR relative", ["share"], {"TMPDIR": "reltmp"}, {"mkdir": "reltmp"}, "key"))
    C.append(("TMPDIR missing", ["share"], {"TMPDIR": "@ROOT@/nope"}, {}, "refuse"))
    C.append(("TMPDIR read-only (/proc/1)", ["share"], {"TMPDIR": "/proc/1"}, {}, "refuse"))
    C.append(("TMPDIR is a file", ["share"], {"TMPDIR": "@ROOT@/site/index.html"}, {}, "refuse"))
    C.append(("no od", ["share"], {}, {"path": ("od",)}, "refuse"))
    C.append(("no awk", ["share"], {}, {"path": ("awk", "mawk", "gawk")}, "refuse"))
    C.append(("no mktemp", ["share"], {}, {"path": ("mktemp",)}, "refuse"))
    C.append(("CODE exported", ["share"], {"CODE": "PRESET99"}, {}, "key"))
    C.append(("KEYF exported", ["share"], {"KEYF": "/etc/hostname"}, {}, "key"))
    for sh in ("bash",):
        C.append(("bash share mmproj", ["share"], {}, {"shell": sh, "mmproj": True}, "key"))
        C.append(("bash share 35b library", ["share", "35b"], {}, {"shell": sh, "library": True}, "key"))
    return C


def go(c):
    name, args, env, opts, expect = c
    root = h.make_root(NEW, mmproj=opts.get("mmproj"), library=opts.get("library"))
    env = {k: v.replace("@ROOT@", root) for k, v in env.items()}
    env.setdefault("TMPDIR", os.path.join(root, "tmp"))
    env.update({"FAKE_MODE": "brief", "FAKE_RUN": "0.2"})
    td = env.get("TMPDIR")
    if opts.get("mkdir") is True: os.makedirs(td, exist_ok=True)
    elif opts.get("mkdir"): os.makedirs(os.path.join(root, opts["mkdir"]), exist_ok=True)
    if opts.get("ro"):
        os.makedirs(td); os.chmod(td, 0o555)
    path = minus(*opts["path"]) if opts.get("path") else None
    old = os.umask(opts["umask"]) if "umask" in opts else None
    try:
        if opts.get("ro"):   # root ignores modes: run as nobody? use a read-only bind instead
            r = None
        r = h.run(root, args, env, shell=opts.get("shell", "dash"), path=path, unset=opts.get("unset", ()))
    finally:
        if old is not None: os.umask(old)
    tdj = td if td else "/tmp"
    if "TMPDIR" in opts.get("unset", ()): tdj = "/tmp"
    if td and not td.startswith("/"): tdj = os.path.join(root, td)
    w = judge(r, expect, tdj)
    # also the engine folder, for a relative TMPDIR
    eng = os.path.join(root, "kit", "engine", "linux")
    for dp, dn, fn in os.walk(root):
        for f in fn:
            if f.startswith("lantern-join") and os.path.join(dp, f) not in str(w):
                w.append("left behind: " + os.path.join(dp, f).replace(root, "ROOT"))
    subprocess.run(["pkill", "-f", root + "/kit/engine/linux/kiwix"])
    return w, r


if __name__ == "__main__":
    bad = 0; C = cases()
    for c in C:
        w, r = go(c)
        if w:
            bad += 1
            print("WRONG:", c[0], "|", "; ".join(w))
    print("edge cases", len(C), "wrong", bad)
