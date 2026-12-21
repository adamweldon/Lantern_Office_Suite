#!/usr/bin/env python3
# build_cases.py -- from gen.py's inputs and what the two sources showed (run.js: [new, old] per input) to cases.json.
#   python3 build_cases.py IN.json OUT.json CASES.json [seed]
# kind "guard": right on the reviewed source (a sample of each kind kept: 400 a kind, every seam row near its seam).
# kind "fault": wrong on the reviewed source and not the same text 1.24.63 showed.
#   "accepted": a fraction between 1e5 and 1e14 whose decimal has 16-17 significant digits, cut to 15 (tonight's
#   accepted cost); counted, not failing.
#   "owed": wrong on 1.24.63 too (the same text, or noise past 10 places on both); counted, not failing.
#   "accepted" also: typed with 16 significant digits below 1e5, where the double keeps no tie.
import json, random, sys
from decimal import Decimal as D
sys.path.insert(0, __import__("os").path.dirname(__file__))
from ref import ref, sig
inp = json.load(open(sys.argv[1]))["rows"]; out = json.load(open(sys.argv[2])); R = random.Random(int(sys.argv[4]) if len(sys.argv) > 4 else 7)
AMBIG = {"1.0000000000499999", "-1.0000000000499999"}  # the same double as 1.00000000005: two decimals meant, no one answer
cases = []; guards = {}; seams = {}; faults = {}
HOW = {"whole": "a whole double: its digits", "cents": "Python decimal: the cents meant", "sum2": "Python decimal: the exact sum of the cents",
       "sum3": "Python decimal: the exact sum of the cents", "price*qty": "Python decimal: the exact product", "pct": "Python decimal: the exact product",
       "n+0.1k": "Python decimal: the exact sum", "n+0.01k": "Python decimal: the exact sum", "running": "Python decimal: step x count",
       "div": "Python repr of the quotient, rounded half away from zero to 10 places (15 significant digits from 1e5)",
       "tie10": "the literal typed, rounded half away from zero to 10 places", "lit10": "the literal typed",
       "random": "Python repr, rounded half away from zero to 10 places (15 significant digits from 1e5)",
       "seam": "Python repr, rounded half away from zero to 10 places (15 significant digits from 1e5)", "seam-dec": "the decimal stepped, rounded as above",
       "named": "the literal typed, rounded as above"}
for i, (r, (new, old)) in enumerate(zip(inp, out)):
    kind, rv, intended, group = r
    if intended in AMBIG: continue
    v = float(rv); e = ref(v, intended)
    if e is None:
        if new == old: continue  # outside the change: the 12-digit form, the same as before (all were)
        e = old
    e2 = ref(v, None) if (intended and sig(intended) > 15 and 1e5 <= abs(v) < 1e14) else None
    c = {"input": rv, "expected": e, "how_derived": HOW[kind], "kind": "guard", "gen": kind}
    if e2 and e2 != e: c["also"] = e2
    if group: c["group"] = group
    if new == e or new == e2:
        if group:
            seams.setdefault(group, []).append(c)
        else: guards.setdefault(kind, []).append(c)
        continue
    c["kind"] = "fault"; c["shown_1.24.63"] = old
    oko = old == e or old == e2
    if new == old: c["owed"] = "wrong the same way on 1.24.63 (" + kind + ")"
    elif not oko: c["owed"] = "wrong on 1.24.63 too, with another text (" + kind + "): noise past 10 places, which no 10-place rule trims"
    elif 1e5 <= abs(v) < 1e14 and (sig(repr(v)) > 15 or (intended and sig(intended) > 15)):
        c["accepted"] = "16-17 significant digits between 1e5 and 1e14, cut to 15: tonight's accepted cost"
    elif intended and sig(intended) > 15 and D(repr(v)) != D(intended):
        c["accepted"] = "typed with 16 significant digits: the double does not keep the typed 5 (1.24.63 right by chance of its rounding)"
    faults.setdefault((kind, "owed" in c, "accepted" in c), []).append(c)
for k, L in faults.items():  # every fault kept, up to 400 of a kind (smallest first, then a sample); gen.py makes them all again
    L.sort(key=lambda c: (len(c["input"]), abs(float(c["input"])))); cases += L[:100] + R.sample(L[100:], min(300, len(L[100:])))
for k, L in guards.items(): cases += R.sample(L, min(400, len(L)))
for g, L in seams.items():
    L.sort(key=lambda c: float(c["input"])); m = len(L) // 2; cases += L[max(0, m - 30): m + 31]
# seam groups for monotonicity: every row of each group, sorted (inputs only)
mono = {}
for r in inp:
    if r[3]: mono.setdefault(r[3], []).append(r[1])
for g in mono: mono[g].sort(key=float); m = len(mono[g]) // 2; mono[g] = mono[g][m - 150: m + 151]  # 301 around each seam
for c in cases: c.pop("gen_", None)
json.dump({"cases": cases, "monotone_groups": mono}, open(sys.argv[3], "w"), separators=(",", ":"))
from collections import Counter
print(len(cases), "cases", Counter((c["kind"], "owed" if "owed" in c else "accepted" if "accepted" in c else "") for c in cases))
print(Counter(c["gen"] for c in cases if c["kind"] == "fault" and "owed" not in c and "accepted" not in c))
