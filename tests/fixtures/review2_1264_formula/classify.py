# classify.py -- sorts the generated cases (gen_cases.py) by what 1.24.63 and the current FORMULA give, and writes
# cases.json for tests/review2_formula_1264.js. Usage: python3 classify.py raw.json old.json new.json [cases.json]
# (old.json / new.json: {got, ieee} per case, from evaluating raw.json in node on each source; see FINDINGS.md).
import json, sys, math, random, collections
from fractions import Fraction as Fr
raw, oldr, newr = (json.load(open(p)) for p in sys.argv[1:4])
OUT = sys.argv[4] if len(sys.argv) > 4 else None
def isnum(x): return isinstance(x, (int, float)) and not isinstance(x, bool)
def bound(terms):
    # what the stored terms can be off from their decimals: half a unit in the last place of each term that is not whole
    S = Fr(0); B = Fr(0)
    for t in terms:
        f = float(t.replace("%", "")) / (100 if t.endswith("%") else 1)
        S += Fr(f)
        if f != math.floor(f) or abs(f) >= 2 ** 53: B += Fr(math.ulp(f)) / 2
    return S, B
def cls(c, r, o):
    """-> (verdict, rule) ; verdict in right, fault-i, fault-ii, owed-i, ieee-limit, dust-limit, edge"""
    got, ie = r["got"], r["ieee"]
    if c["family"].startswith("round-"):
        if c["err"]: ok = isinstance(got, str)
        else: ok = isnum(got) and got == float(Fr(c["exact"]))
        return ("right" if ok else ("edge" if c["maxsig"] > 15 else "fault-v")), ("err" if c["err"] else "value")
    if c.get("text") is not None: return ("right" if got == c["text"] else "fault-v"), "text"
    if c.get("bool") is not None: return ("right" if got == c["bool"] else "fault-v"), "bool"
    if c["maxsig"] > 15: return "edge", "zero-or-ieee"
    E = Fr(c["exact"])
    if c.get("ieee_is_spec"): return ("right" if got == ie else "fault-v"), "ieee"
    if c["family"].startswith("fn-round"): return ("right" if got == float(E) else "fault-v"), "value"
    if E == 0:
        if got == 0: return "right", "zero"
        if o["got"] == got: return "owed-i", "zero"
        return "fault-i", "zero"
    if not isnum(got): return "fault-v", "nonzero-ieee"
    if got == 0:
        if ie == 0: return "ieee-limit", "zero-or-ieee"
        if "terms" in c:
            S, B = bound(c["terms"])
            if abs(S) <= B: return "dust-limit", "zero-or-ieee"
        return "fault-ii", "nonzero-ieee"
    if isnum(ie) and abs(Fr(got) - E) > abs(Fr(ie) - E): return "fault-ii", "nonzero-ieee"
    return "right", "nonzero-ieee"
tally = {"old": collections.Counter(), "new": collections.Counter()}
kinds = collections.defaultdict(list); diffs = collections.Counter(); diffex = collections.defaultdict(list)
keep = []
for i, (c, o, n) in enumerate(zip(raw, oldr, newr)):
    vo, _ = cls(c, o, o); vn, rule = cls(c, n, o)
    tally["old"][vo] += 1; tally["new"][vn] += 1
    if vn != "right": kinds[(vn, c["family"])].append((len(c["input"]), c["input"], n["got"], c.get("exact"), n["ieee"], o["got"]))
    if o["got"] != n["got"] and vn not in ("edge",):
        better = (vn == "right" and vo != "right") or (vo not in ("right",) and vn in ("right", "ieee-limit", "dust-limit"))
        worse = (vo == "right" and vn != "right")
        k = "mend" if better and not worse else ("regression" if worse else "other")
        diffs[k] += 1; diffex[k].append((len(c["input"]), c["input"], o["got"], n["got"], c.get("exact")))
    keep.append((i, c, vn, rule, vo))
print("cases", len(raw))
for t in ("old", "new"): print(t, dict(sorted(tally[t].items())))
print("changed old->new:", dict(diffs))
for k in diffex:
    print("==", k, len(diffex[k])); [print("   ", x[1:]) for x in sorted(diffex[k], key=lambda x: x[0])[:4]]
for k in sorted(kinds):
    print("== now", k, len(kinds[k])); [print("   ", x[1:]) for x in sorted(kinds[k], key=lambda x: x[0])[:3]]
if OUT:
    R = random.Random(1); byfam = collections.defaultdict(list); sel = []
    for i, c, vn, rule, vo in keep:
        if vn != "right" or vo != "right" or c["family"].startswith("round-") or (c["family"] in ("grouping", "forms") and c["group"] % 20 == 0): sel.append((i, c, vn, rule, vo))
        else: byfam[c["family"]].append((i, c, vn, rule, vo))
    for f in byfam: sel += R.sample(byfam[f], min(150, len(byfam[f])))
    # at most 200 of each family with each pair of verdicts (1.24.63, now): every kind stays in, the file stays small;
    # gen_cases.py with its seed gives the whole set again
    cap = collections.defaultdict(list)
    for x in sel: cap[(x[1]["family"], x[2], x[4])].append(x)
    sel = []
    for k in cap: sel += cap[k] if len(cap[k]) <= 200 or k[0] in ("grouping", "forms") else R.sample(cap[k], 200)
    sel.sort(key=lambda x: x[0]); cases = []
    for i, c, vn, rule, vo in sel:
        kind = {"right": "right", "fault-i": "fault", "fault-ii": "fault", "fault-v": "fault", "owed-i": "fault",
                "ieee-limit": "limit", "dust-limit": "limit", "edge": "edge"}[vn]
        how = ("exact: Python Fraction on the decimals as typed = %s; " % c["exact"]) if c.get("exact") is not None else ""
        how += {"zero": "the true answer is 0: Lantern must give exactly 0",
                "nonzero-ieee": "the true answer is not 0: Lantern must not give 0, nor anything farther from the truth than plain IEEE addition in order (js)",
                "zero-or-ieee": "a limit of doubles: 0 or the IEEE value are both taken (reported, not failing)",
                "value": "the exact rounded value (Decimal, half away from zero; FLOOR/CEILING floor/ceil of the exact quotient times the step; MROUND half away from zero)",
                "err": "an error (Excel #NUM!: FLOOR/CEILING of a positive number to a negative step, MROUND with signs that differ; from memory, the arithmetic plain)",
                "text": "IF of the exact comparison", "bool": "the exact comparison (1 true, 0 false)",
                "ieee": "SUM is plain IEEE addition in order (the order's goal: untouched)"}[rule]
        e = {"input": c["input"], "context": c["context"], "expected": {"rule": rule}, "how_derived": how, "kind": kind, "family": c["family"], "verdict_1_24_63": vo, "verdict_now": vn}
        if c.get("exact") is not None: e["expected"]["exact"] = c["exact"]; e["expected"]["exact_float"] = float(Fr(c["exact"]))
        if c.get("text") is not None: e["expected"]["text"] = c["text"]
        if c.get("bool") is not None: e["expected"]["bool"] = c["bool"]
        if c.get("js"): e["js"] = c["js"]
        if c.get("cells"): e["cells"] = c["cells"]
        if "group" in c: e["group"] = c["group"]
        if vn == "owed-i": e["owed"] = "true answer 0, shown nonzero, the same value as 1.24.63 gave (IEEE absorption of a small term beside a large one: plain IEEE in order gives it too); not mended tonight"
        cases.append(e)
    open(OUT, "w").write("[\n" + ",\n".join(json.dumps(x, separators=(",", ":")) for x in cases) + "\n]\n")
    print("wrote", len(cases), "cases to", OUT, collections.Counter(x["kind"] for x in cases), "owed", sum(1 for x in cases if "owed" in x))
