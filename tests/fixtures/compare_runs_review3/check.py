#!/usr/bin/env python3
"""check.py -- runs every case of cases.json against the tool and prints each disagreement.

    python3 check.py <folder of the cases> <path of compare_runs.py> [-v]
"""
import json, os, subprocess, sys

d, tool = sys.argv[1], os.path.abspath(sys.argv[2])
verbose = "-v" in sys.argv
cases = json.load(open(os.path.join(d, "cases.json"), encoding="utf-8"))
bad = 0
for c in cases:
    e, miss = c["expect"], []
    def run(extra):
        return subprocess.run([sys.executable, tool] + extra + c["args"] + [c["older"], c["newer"]], cwd=d, capture_output=True, text=True, encoding="utf-8")
    r = run(["--json"])
    if r.returncode != e["exit"]:
        miss.append("exit %s, not %s: %s" % (r.returncode, e["exit"], (r.stdout + r.stderr).strip()[-300:]))
    j = None
    if r.returncode == 0:
        try:
            j = json.loads(r.stdout, parse_constant=lambda s: (_ for _ in ()).throw(ValueError("the output has %s in it: not JSON" % s)))
        except ValueError as x:
            miss.append("--json output is not JSON: %s" % x)
    if j is not None and e["exit"] == 0:
        ids = lambda k: sorted(x["id"] for x in j[k])
        for k in ("gained", "lost", "failed_in_both"):
            if k in e and ids(k) != e[k]:
                miss.append("%s: %s, not %s" % (k, ids(k), e[k]))
        for k in ("passed_in_both", "paired", "under_0_05"):
            if k in e and j[k] != e[k]:
                miss.append("%s: %s, not %s" % (k, j[k], e[k]))
        for k in ("only_in_older", "only_in_newer"):
            if k in e and j[k]["count"] != e[k]:
                miss.append("%s: %s, not %s" % (k, j[k]["count"], e[k]))
        if "p" in e and abs(j["p"] - e["p"]) > 1e-9 * max(abs(e["p"]), 1e-320):
            miss.append("p: %r, not %r" % (j["p"], e["p"]))
        warn = [w.lower() for w in j["warnings"]]
        for w in e.get("warn_has", []):
            if not any(w.lower() in x for x in warn):
                miss.append("no warning has %r; the warnings: %s" % (w, j["warnings"]))
        if e.get("no_warning") and warn:
            miss.append("a warning where none is due: %s" % j["warnings"])
        for side in ("older", "newer"):
            if side + "_minutes" in e:
                got, want = j[side]["minutes"], e[side + "_minutes"]
                if (got is None) != (want is None) or (want is not None and abs(got - want) > 1e-6):
                    miss.append("%s minutes: %s, not %s" % (side, got, want))
            if side + "_processors" in e and j[side]["processors"] != e[side + "_processors"]:
                miss.append("%s processors: %s, not %s" % (side, j[side]["processors"], e[side + "_processors"]))
            if side + "_model" in e and j[side]["model"] != e[side + "_model"]:
                miss.append("%s model: %r, not %r" % (side, j[side]["model"], e[side + "_model"]))
        if "same_first" in e:
            got = sorted(x["id"] for k in ("gained", "lost", "failed_in_both") for x in j[k] if x["same_first_reply"])
            if got != e["same_first"]:
                miss.append("same first reply: marked %s, not %s" % (got, e["same_first"]))
    if "stdout_has" in e:
        t = run([])
        if "Traceback" in t.stderr:
            miss.append("a traceback: %s" % t.stderr.strip()[-200:])
        for s in e["stdout_has"]:
            if s not in t.stdout:
                miss.append("the report has no %r: %s" % (s, t.stdout.strip()[:300]))
    if "Traceback" in r.stderr:
        miss.append("a traceback: %s" % r.stderr.strip().splitlines()[-1][:200])
    if miss:
        bad += 1
        print("DISAGREES  %s" % c["name"])
        for m in miss:
            print("    " + m[:900])
    elif verbose:
        print("agrees     %s%s" % (c["name"], "   [warnings: %d]" % len(j["warnings"]) if j else ""))
print("%d cases, the tool disagrees with %d" % (len(cases), bad))
