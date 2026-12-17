"""Without share: the candidate's .sh against 1.24.59's, byte for byte (stdout, @@ lines, exit code, server argv,
kiwix argv, opened address), over argument and environment combinations."""
import h, os, sys, json, random, itertools
random.seed(int(sys.argv[1]) if len(sys.argv) > 1 else 7)
N = int(sys.argv[2]) if len(sys.argv) > 2 else 240
OLD = os.path.join(h.HERE, "old.sh"); NEW = sys.argv[3] if len(sys.argv) > 3 else os.path.join(h.HERE, "new.sh")
WORDS = ["gpu", "nodownload", "novision", "35b", "9B", "4b", "2b", "0.8b", "server", "Server", "auto", "SHARE", "Share",
         "shared", "share=1", "--share", "sharе", "x", "", " share", "share ", "builtin"]
ENVS = [("LANTERN_UI", "1"), ("PORT", "9000"), ("PORT", "0"), ("PORT", "08080"), ("PORT", "70000"), ("NO_BROWSER", "1"),
        ("LANTERN_SHARE_SLOTS", "3"), ("LANTERN_MEM_MB", "40000"), ("LANTERN_MEM_MB", "3000"), ("LANTERN_MEM_MB", "16000"),
        ("CODE", "LEAKME12"), ("KEYF", "/etc/passwd"), ("SHARE", "1"), ("JOIN", "ABCDEFGH"), ("TMPDIR", "/nonexistent"),
        ("LANTERN_AUTO_DOWNLOAD", "0"), ("FAKE_IPS", "10.0.0.5 172.16.0.9")]
cases = []
for i in range(N):
    args = random.sample(WORDS, random.choice([0, 1, 1, 2, 3]))
    env = dict(random.sample(ENVS, random.choice([0, 1, 2, 3])))
    opts = {"mmproj": random.random() < 0.4, "library": random.random() < 0.3, "shell": random.choice(["dash", "bash"]),
            "mode": random.choice(["brief", "brief", "die"])}
    cases.append((args, env, opts))
bad = 0
roots = {}
for args, env, opts in cases:
    key = (opts["mmproj"], opts["library"])
    if key not in roots:
        roots[key] = (h.make_root(OLD, mmproj=key[0], library=key[1]), h.make_root(NEW, mmproj=key[0], library=key[1]))
        for rt in roots[key]:
            open(os.path.join(rt, "Lantern_Office_Suite.html"), "w").close()
    res = []
    for rt in roots[key]:
        e = dict(env); e["FAKE_MODE"] = opts["mode"]; e["FAKE_RUN"] = "0.3"
        r = h.run(rt, args, e, shell=opts["shell"])
        s = r["server"] or {}
        rec = {k: r[k] for k in ("rc", "out", "err", "open", "kiwix")}
        rec["argv"] = s.get("argv")
        import re as _re
        rec = json.loads(_re.sub(r"kill [0-9]+", "kill PID", json.dumps(rec).replace(rt, "ROOT")))
        res.append(rec)
    if res[0] != res[1]:
        bad += 1
        print("DIFF", args, env, opts)
        for k in res[0]:
            if res[0][k] != res[1][k]:
                print("  ", k, repr(res[0][k])[:400], "\n   ->", repr(res[1][k])[:400])
print("cases", len(cases), "differing", bad)
import subprocess; subprocess.run(["pkill", "-f", "joinkit/runs/.*/kiwix-serve"])
json.dump([list(c) for c in cases], open(os.path.join(h.HERE, "compare_cases.json"), "w"))
