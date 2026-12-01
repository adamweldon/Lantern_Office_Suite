#!/usr/bin/env python3
"""check.py -- run tools/compare_runs.py over cases.json and print every case where it does not do what the case expects.

    python3 check.py <folder with cases.json> <path to compare_runs.py> [-v]
"""
import json, os, subprocess, sys

D, TOOL = sys.argv[1], sys.argv[2]
V = "-v" in sys.argv
cases = json.load(open(os.path.join(D, "cases.json"), encoding="utf-8"))
bad = 0
for c in cases:
    e, diffs = c["expect"], []
    args = [sys.executable, TOOL] + c["args"] + [c["older"], c["newer"]]
    rj = subprocess.run(args[:2] + ["--json"] + args[2:], capture_output=True, cwd=D)
    rp = subprocess.run(args, capture_output=True, cwd=D)
    out, plain = rj.stdout.decode("utf-8", "replace"), rp.stdout.decode("utf-8", "replace")
    if rj.returncode != e["exit"] or rp.returncode != e["exit"]:
        diffs.append("exit %s (plain %s), expected %s: %s" % (rj.returncode, rp.returncode, e["exit"], (plain.strip() or rp.stderr.decode("utf-8", "replace").strip())[-300:]))
    for s in e.get("stdout_has", []):
        if s not in plain:
            diffs.append("the report does not hold %r" % s)
    j = None
    if rj.returncode == 0:
        try:
            j = json.loads(out)
        except ValueError:
            diffs.append("--json did not print JSON")
    if j is not None and e["exit"] == 0:
        ids = lambda k: sorted(x["id"] for x in j[k])
        for k in ("gained", "lost", "failed_in_both"):
            if k in e and ids(k) != e[k]:
                diffs.append("%s: tool %s, expected %s" % (k, ids(k), e[k]))
        for k in ("n_gained", "n_lost"):
            if k in e and len(j[k[2:]]) != e[k]:
                diffs.append("%s: tool %d, expected %d" % (k, len(j[k[2:]]), e[k]))
        for k in ("passed_in_both", "paired"):
            if k in e and j[k] != e[k]:
                diffs.append("%s: tool %s, expected %s" % (k, j[k], e[k]))
        for k in ("only_in_older", "only_in_newer"):
            if k in e and j[k]["count"] != e[k]:
                diffs.append("%s: tool %s, expected %s" % (k, j[k]["count"], e[k]))
        if "p" in e and abs(j["p"] - e["p"]) > 1e-9 * max(abs(e["p"]), 1e-300):
            diffs.append("p: tool %r, expected %r" % (j["p"], e["p"]))
        if "under_0_05" in e and j["under_0_05"] != e["under_0_05"]:
            diffs.append("under_0_05: tool %s, expected %s" % (j["under_0_05"], e["under_0_05"]))
        low = [w.lower() for w in j["warnings"]]
        for s in e.get("warn_has", []):
            if not any(s in w for w in low):
                diffs.append("no warning holds %r (warnings: %s)" % (s, j["warnings"]))
        if e.get("no_warning") and j["warnings"]:
            diffs.append("a warning where none is due: %s" % j["warnings"])
        for side in ("older", "newer"):
            if side + "_minutes" in e and (j[side]["minutes"] is None or abs(j[side]["minutes"] - e[side + "_minutes"]) > 1e-6):
                diffs.append("%s minutes: tool %s, expected %s" % (side, j[side]["minutes"], e[side + "_minutes"]))
            if side + "_processors" in e and j[side]["processors"] != e[side + "_processors"]:
                diffs.append("%s processors: tool %s, expected %s" % (side, j[side]["processors"], e[side + "_processors"]))
            if side + "_model" in e and j[side]["model"] != e[side + "_model"]:
                diffs.append("%s model: tool %r, expected %r" % (side, j[side]["model"], e[side + "_model"]))
        if "same_first" in e:
            got = sorted(x["id"] for k in ("gained", "lost", "failed_in_both") for x in j[k] if x["same_first_reply"])
            if got != e["same_first"]:
                diffs.append("same first reply: tool %s, expected %s" % (got, e["same_first"]))
            if ("[same first reply]" in plain) != bool(e["same_first"]) and rp.returncode == 0:
                diffs.append("the report's mark [same first reply] is %s" % ("there" if "[same first reply]" in plain else "missing"))
    if diffs:
        bad += 1
        print("DISAGREE %s  (%s  %s  %s)" % (c["name"], " ".join(c["args"]), c["older"], c["newer"]))
        for d in diffs:
            print("    " + d)
    elif V:
        print("agree    " + c["name"])
print("%d cases, %d disagreements" % (len(cases), bad))
