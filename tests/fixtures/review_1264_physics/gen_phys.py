#!/usr/bin/env python3
# The reviewer's inputs for PHYSICS_REL's relativistic KE (1.25.0, order p1), expected at 60 digits with decimal.
# Each input is the exact double the JS side gets (written as Python's repr, which JS reads to the same double).
# KE = (gamma - 1) m c^2 with gamma - 1 = b2 / (s (1 + s)), b2 = v^2/c^2, s = sqrt(1 - b2) (an identity, exact in decimal);
# v from KE, m: k = KE/(m c^2), v = c sqrt(k (k + 2)) / (k + 1); m from KE, v: KE / ((gamma - 1) c^2).
import json, random, sys, math
from decimal import Decimal as D, getcontext
getcontext().prec = 60
random.seed(126421)
C = D(299792458); CF = 299792458.0
def gm1(v):
    b2 = (D(v) / C) ** 2
    s = (1 - b2).sqrt()
    return b2 / (s * (1 + s))
def ke(m, v): return gm1(v) * D(m) * C * C
def vof(KE, m):
    k = D(KE) / (D(m) * C * C)
    return C * (k * (k + 2)).sqrt() / (k + 1)
def mof(KE, v): return D(KE) / (gm1(v) * C * C)
def lu(a, b): return 10 ** random.uniform(math.log10(a), math.log10(b))
cases = []
H = "python decimal at 60 digits on the exact double inputs: "
def add(kind, what, inp, exp, tol, how):
    cases.append({"id": "%s-%03d" % (what, len([x for x in cases if x["id"].startswith(what + "-")])), "kind": kind,
                  "input": inp, "expected": exp, "tol": tol, "how_derived": how})
speeds = []
for i in range(130):
    r = random.random()
    if r < 0.5: v = lu(1e-6, 3e5)
    elif r < 0.8: v = lu(3e5, 2.9e8)
    else: v = CF * random.choice([0.5, 0.9, 0.99, 0.999, 0.9999, 0.99999, 0.999999, random.uniform(0.1, 0.999999)])
    m = lu(1e-30, 1e30)
    add("check", "ke", {"KE": None, "m": m, "v": v}, float(ke(m, v)), 1e-9, H + "(gamma-1) m c^2")
    speeds.append((m, v))
# everyday ones a person types
for m, v in [(1, 1), (1200, 25), (1500, 27.78), (0.145, 40), (70, 3), (80000, 250), (0.01, 900), (9.109e-31, 2.2e6), (1.6726e-27, 1e7), (419725, 7660)]:
    add("check", "ke", {"KE": None, "m": m, "v": v}, float(ke(m, v)), 1e-9, H + "(gamma-1) m c^2 (everyday)")
# inverse: speed from KE and mass, mass from KE and speed (KE taken as the double nearest the exact one)
for (m, v) in random.sample(speeds, 60):
    K = float(ke(m, v))
    if K == 0 or not math.isfinite(K): continue
    add("check", "v", {"KE": K, "m": m, "v": None}, float(vof(K, m)), 1e-9, H + "k = KE/(m c^2), v = c sqrt(k(k+2))/(k+1)")
    add("check", "m", {"KE": K, "m": None, "v": v}, float(mof(K, v)), 1e-9, H + "m = KE/((gamma-1) c^2)")
# the edges: what the card should say
E = [
    ("v0", {"KE": None, "m": 5, "v": 0}, 0.0, "at rest KE is 0"),
    ("vneg", {"KE": None, "m": 2, "v": -1000}, float(ke(2, 1000)), "KE depends on |v|: the same as +1000 m/s"),
    ("vneg_fast", {"KE": None, "m": 1, "v": -CF / 2}, float(ke(1, CF / 2)), "the same as +c/2"),
    ("m0", {"KE": None, "m": 0, "v": 1000}, 0.0, "zero mass, the formula gives 0"),
    ("ke0_v", {"KE": 0, "m": 3, "v": None}, 0.0, "no energy, no speed"),
    ("ke0_m", {"KE": 0, "m": None, "v": 10}, 0.0, "no energy at 10 m/s: no mass"),
    ("vc", {"KE": None, "m": 1, "v": CF}, "nonfinite", "at c the energy is unbounded: no number, the card says speed must be below c"),
    ("vgtc", {"KE": None, "m": 1, "v": CF * 1.5}, "nonfinite", "above c: no number"),
    ("m_v0", {"KE": 10, "m": None, "v": 0}, "nonfinite", "no mass gives 10 J at rest: no number"),
    ("ke_neg_v", {"KE": -1, "m": 1, "v": None}, "nonfinite", "negative KE has no speed"),
    ("ke_very_neg_v", {"KE": -3 * CF * CF, "m": 1, "v": None}, "nonfinite", "a negative KE (here -3 m c^2) has no speed"),
    ("ke_huge_v", {"KE": 1e130, "m": 1e-30, "v": None}, float(vof(1e130, 1e-30)), "k = 1.1e143: v is c to 60 digits (k*k overflows a double)"),
    ("ke_overflow_v", {"KE": 1e170, "m": 1e-30, "v": None}, float(vof(1e170, 1e-30)), "k = 1.1e183: v is c (k*k overflows a double)"),
    ("ke_overflow_v2", {"KE": 1e300, "m": 1, "v": None}, float(vof(1e300, 1)), "k = 1.1e283: v is c (k*k overflows a double)"),
    ("ke_big_v", {"KE": 1e60, "m": 1e-30, "v": None}, float(vof(1e60, 1e-30)), "k = 1.1e73: v is c"),
]
FAULTS = {"ke_very_neg_v", "ke_overflow_v", "ke_overflow_v2"}
for name, inp, exp, how in E:
    add("fault" if name in FAULTS else "check", "edge_" + name, inp, exp, 1e-9, H + how)
json.dump({"c": CF, "cases": cases}, open(sys.argv[1], "w"), indent=0)
print(len(cases), "cases")
