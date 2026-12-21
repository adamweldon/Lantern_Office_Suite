#!/usr/bin/env python3
# gen.py -- the second review's inputs for Lantern.fmtNum (1.25.0, 2026-12-20). Written apart from Lantern.
# Each input is a double made as a person's sum would make it (Python floats are IEEE doubles, as JavaScript's),
# with the decimal a person means by it ("intended") where that is known exactly (cents, sums, products,
# percentages, n + 0.1k, typed literals), or None where only the double is known (random doubles, divisions).
#   python3 gen.py OUT.json [seed]        default seed 20261220
import json, random, sys
from decimal import Decimal as D, getcontext
getcontext().prec = 80
OUT = sys.argv[1]; SEED = int(sys.argv[2]) if len(sys.argv) > 2 else 20261220
R = random.Random(SEED)
rows = []  # [kind, repr(double), intended decimal string or None, seam group or None]
def add(kind, v, intended=None, group=None):
    rows.append([kind, repr(float(v)), None if intended is None else str(intended), group])
def logu(lo, hi):
    import math
    return 10 ** R.uniform(math.log10(lo), math.log10(hi))
def sgn(): return -1 if R.random() < 0.3 else 1
# whole numbers
for _ in range(30000):
    n = sgn() * int(logu(1, 1e15 - 1)); add("whole", n, D(n))
# amounts in cents below 1e13
for _ in range(40000):
    c = sgn() * int(logu(1, 1e15)); add("cents", c / 100, D(c) / 100)
# sums of two and three amounts in cents
for _ in range(40000):
    a = sgn() * int(logu(1, 1e14)); b = sgn() * int(logu(1, 1e14))
    if R.random() < 0.3:
        e = sgn() * int(logu(1, 1e12)); add("sum3", a / 100 + b / 100 + e / 100, (D(a) + D(b) + D(e)) / 100)
    else: add("sum2", a / 100 + b / 100, (D(a) + D(b)) / 100)
# price x quantity
QTY = ["3", "7", "12", "0.5", "0.25", "1.5", "2.75", "0.333", "1.125", "40", "144"]
for _ in range(40000):
    p = sgn() * int(logu(1, 1e12)); q = R.choice(QTY)
    add("price*qty", (p / 100) * float(q), D(p) / 100 * D(q))
# percentages
PCT = ["1.2", "0.07", "1.07", "0.15", "1.175", "0.2", "0.035", "0.9"]
for _ in range(40000):
    p = sgn() * int(logu(1, 1e12)); f = R.choice(PCT)
    add("pct", (p / 100) * float(f), D(p) / 100 * D(f))
# n + 0.1*k and n + 0.01*k
for _ in range(20000):
    n = sgn() * int(logu(1, 1e12)); k = R.randint(1, 99)
    if R.random() < 0.5: add("n+0.1k", n + 0.1 * k, D(n) + D(k) / 10)
    else: add("n+0.01k", n + 0.01 * k, D(n) + D(k) / 100)
# running sums of 0.1 (k steps) and of a price
for _ in range(2000):
    k = R.randint(2, 3000); s = 0.0; st = R.choice(["0.1", "0.01", "0.3", "19.99", "1234.56"])
    for i in range(k): s += float(st)
    add("running", s, D(st) * k)
# divisions shown
for _ in range(20000):
    a = sgn() * R.randint(1, 10 ** R.randint(1, 12)); b = R.choice([3, 6, 7, 9, 11, 12, 13, 24, 52, 365, 1000, 3600])
    add("div", a / b, None)
for a, b in [(1, 3), (2, 3), (1e6, 7), (10, 3), (100000, 3), (1, 7), (22, 7), (355, 113)]:
    add("div", a / b, None); add("div", -a / b, None)
# typed literals with a 5 at the eleventh place (below 1e5), and with a 5 just past the 15th digit (band)
for _ in range(15000):
    n = R.randint(0, 99999); f = R.randint(0, 10 ** 10 - 1); s = "%d.%010d5" % (n, f)
    if n == 0 and f == 0: continue
    v = float(s) * (1 if R.random() < 0.7 else -1); add("tie10", v, D(s).copy_sign(D(v)))
for _ in range(5000):
    n = R.randint(0, 99999); f = R.randint(0, 10 ** 9 - 1); s = "%d.%09d" % (n, f)
    add("lit10", float(s), D(s))
# random doubles across 1e-8 .. 1e16
for _ in range(30000):
    add("random", sgn() * logu(1e-8, 1e16), None)
# seams: around 1e-6, 1e5, 524288, 1e14, 1e15, sliding up adjacent doubles, each group sorted for monotonicity
import math
def nxt(x, k): 
    for _ in range(abs(k)): x = math.nextafter(x, math.inf if k > 0 else -math.inf)
    return x
g = 0
for c in [1e-6, 1e5, 524288.0, 1e14, 1e15, 99999.995, 100000.005, 99999.99999999999, 999999999999999.9, 1e13, 2.0 ** 53 / 1e3]:
    for s in (1, -1):
        g += 1
        base = s * c
        for k in range(-300, 301): add("seam", nxt(base, k), None, "g%d" % g)
        # and decimal steps across it
        g += 1
        for k in range(-300, 301): 
            dec = D(repr(c)) + D(k) * (D(10) ** (D(repr(c)).adjusted() - 15))
            add("seam-dec", s * float(dec), (s * dec), "g%d" % g)
for lit in ["99999.995", "100000.005", "99999.99999999999", "100000.00000000001", "0.0000010000000001", "0.000000999999999",
            "99999999999999.99", "100000000000000.01", "999999999999999.9", "1000000000000000.1", "524288.1", "524287.9999999999",
            "0.30000000000000004", "1.0000000000499999", "1.00000000005", "2.00000000005", "0.00000000005", "123456.1234567895"]:
    add("named", float(lit), D(lit)); add("named", -float(lit), -D(lit))
add("named", -0.0, D(0)); add("named", 0.0, D(0))
json.dump({"seed": SEED, "rows": rows}, open(OUT, "w"))
print(len(rows), "inputs")
