#!/usr/bin/env python3
# ref.py -- the reference for Lantern.fmtNum, written apart from Lantern, and the comparison.
#   python3 ref.py IN.json OUT.json [CASES.json]
# IN from gen.py; OUT a list of [new text, old text] per input (from the replay's --dump or run.js).
# The text a person means: below 1e-6 or from 1e15: as before (12 significant digits; compared with 1.24.63 only).
# A whole double below 1e15: its digits. Else the decimal meant (the intended decimal where known, else the
# shortest decimal that reads back as the double, Python's repr) rounded half away from zero to 10 places, and
# between 1e5 and 1e14 to 15 significant digits when that is coarser; trailing zeros dropped, -0 as 0.
import json, sys
from decimal import Decimal as D, ROUND_HALF_UP, getcontext
getcontext().prec = 80
def plain(q):
    if q == 0: return "0"
    s = format(q, "f")
    if "." in s: s = s.rstrip("0").rstrip(".")
    return s
def ref(v, intended):
    a = abs(v)
    if a != 0 and (a < 1e-6 or a >= 1e15): return None
    if v == int(v): return plain(D(int(v)))
    t = D(intended) if intended is not None else D(repr(v))
    places = 10
    if 1e5 <= a < 1e14:
        places = min(10, 15 - (t.adjusted() + 1))
    return plain(t.quantize(D(1).scaleb(-places), rounding=ROUND_HALF_UP))
def sig(s):
    s = s.replace("-", "").replace(".", "").lstrip("0"); return len(s.rstrip("0")) if s else 0
if __name__ == "__main__":
    inp = json.load(open(sys.argv[1]))["rows"]; out = json.load(open(sys.argv[2]))
    kinds = {}; examples = {}; worse = {}; better = 0; n = 0; wrong = 0; nworse = 0; mono = {}
    for r, (new, old) in zip(inp, out):
        kind, rv, intended, group = r; v = float(rv); n += 1
        e = ref(v, intended)
        if e is None:
            if new != old: kinds.setdefault("outer-changed", []).append((rv, new, old))
            continue
        # where the meant decimal has more digits than a double holds, the double's own decimal is the reference
        if intended is not None and sig(intended) > 15 and 1e5 <= abs(v) < 1e14: e2 = ref(v, None)
        else: e2 = None
        okn = new == e or new == e2; oko = old == e or old == e2
        if not okn:
            wrong += 1
            k = kind + ("/worse" if oko else "/both")
            kinds.setdefault(k, []).append((rv, new, old, e, intended))
            if oko: nworse += 1
        elif not oko: better += 1
    for g in sorted(set(r[3] for r in inp if r[3])):
        pts = sorted((float(r[1]), o[0], o[1]) for r, o in zip(inp, out) if r[3] == g)
        for (x1, n1, o1), (x2, n2, o2) in zip(pts, pts[1:]):
            if D(n2) < D(n1): mono.setdefault("new", []).append((x1, n1, x2, n2))
            if D(o2) < D(o1): mono.setdefault("old", []).append((x1, o1, x2, o2))
    print(n, "inputs;", wrong, "wrong now;", nworse, "worse than 1.24.63;", better, "better")
    for k in sorted(kinds):
        L = kinds[k]; L.sort(key=lambda x: (len(x[0]), abs(float(x[0]))))
        print("%-18s %6d  e.g. %s" % (k, len(L), L[:3]))
    for k in mono: print("non-monotone", k, len(mono[k]), mono[k][:3])
