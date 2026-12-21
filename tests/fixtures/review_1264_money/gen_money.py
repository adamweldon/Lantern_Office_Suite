#!/usr/bin/env python3
# Generates the reviewer's invoices for the 1.25.0 money order and their expected amounts.
# Expected: each typed string is read as JS parseFloat reads it (leading whitespace, the longest leading
# decimal number; "Infinity" is infinite), unreadable -> 0; line = (Decimal(q) * Decimal(p)) rounded to the cent,
# ROUND_HALF_UP on the absolute value (half away from zero); a non-finite product -> 0 (as the tile does);
# total = sum of lines.
import json, random, re, sys
from decimal import Decimal, ROUND_HALF_UP, getcontext
getcontext().prec = 80
random.seed(126420)
OUT = sys.argv[1]

WS = " \t\n\r\x0b\x0c\u00a0\ufeff"
NUM = re.compile(r"[+-]?(Infinity|(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?)")
def pf(s):
    if isinstance(s, (int, float)):
        return Decimal(repr(s)) if not isinstance(s, bool) else None
    t = s.lstrip(WS)
    m = NUM.match(t)
    if not m: return None
    g = m.group(0)
    if "Infinity" in g: return "inf"
    return Decimal(g)

def line_cents(q, p):
    a, b = pf(q), pf(p)
    if a is None or b is None: return 0
    if a == "inf" or b == "inf":
        return 0
    x = a * b
    c = (abs(x) * 100).quantize(Decimal(1), rounding=ROUND_HALF_UP)
    return int(-c if x < 0 else c)

def dec(n, places):
    if places == 0: return str(int(round(n)))
    return ("%." + str(places) + "f") % n

def rq():
    r = random.random()
    if r < 0.45: return str(random.randint(1, 20))
    if r < 0.70: return random.choice(["0.5", "2.25", "1.333", "0.25", "1.5", "3.75", "0.125", "2.5", "0.333", "1.25"])
    if r < 0.85: return dec(random.uniform(0.01, 50), random.randint(1, 3))
    return str(random.randint(100, 100000))
def rp():
    r = random.random()
    if r < 0.05: return "0"
    if r < 0.15: return "-" + dec(random.uniform(0.01, 200), random.randint(0, 2))
    if r < 0.30:
        # ends in 5 at the third decimal
        return "%d.%02d5" % (random.randint(0, 999), random.randint(0, 99))
    pl = random.choice([0, 1, 2, 2, 2, 3, 4])
    return dec(round(random.uniform(0.01, 5000), pl), pl)

cases = []
def add(group, lines, kind="check", note=""):
    lc = [line_cents(q, p) for (d, q, p) in lines]
    cases.append({"id": "%s-%03d" % (group, len([c for c in cases if c["group"] == group])), "group": group, "kind": kind,
                  "input": [{"d": d, "q": q, "p": p} for (d, q, p) in lines],
                  "expected": {"lines": lc, "total": sum(lc)}, "note": note,
                  "how_derived": "python decimal: parseFloat-read strings, Decimal(q)*Decimal(p) quantized to 0.01 ROUND_HALF_UP on |x|, summed"})

# 1. ordinary
for i in range(250):
    n = random.randint(1, 12)
    add("ordinary", [("Item %d" % k, rq(), rp()) for k in range(n)])
# 2. half-cent edges (third decimal 5, odd cents by halves)
for i in range(50):
    n = random.randint(1, 6); L = []
    for k in range(n):
        t = random.random()
        if t < 0.4: L.append(("Half %d" % k, "1", "%d.%02d5" % (random.randint(0, 99), random.randint(0, 99))))
        elif t < 0.6: L.append(("Half %d" % k, "0.5", "%d.%02d" % (random.randint(0, 99), random.randint(0, 99) | 1)))
        elif t < 0.8: L.append(("Half %d" % k, str(random.choice([3, 7, 9, 11, 13])), "%d.%03d5" % (random.randint(0, 9), random.randint(0, 999))))
        else: L.append(("Half %d" % k, "1", "-%d.%02d5" % (random.randint(0, 99), random.randint(0, 99))))
    add("halfcent", L)
# 3. large amounts up to 1e12
for i in range(30):
    n = random.randint(1, 4); L = []
    for k in range(n):
        q = str(random.randint(1000, 10 ** random.randint(4, 7)))
        p = dec(random.uniform(1000, 10 ** random.randint(4, 6)), random.randint(0, 2))
        if Decimal(q) * Decimal(p) > Decimal("1e12"): q = "1"
        L.append(("Big %d" % k, q, p))
    add("large", L)
# 4. traps of the 15-significant-digit step: exact cents fraction just below / at .5 with 16-17 significant digits
#    (q with 3 decimals, p with 4: cents carry 5 decimals; amounts 1e8..1e10 dollars)
trap = 0
while trap < 30:
    Q = random.choice([1001, 1333, 2125, 1007, 3333, 1999, 7777, 1234])
    target = random.choice([49995, 49996, 49999, 50001, 50004])
    # Q*P mod 1e5 == target  (P = price * 1e4)
    inv = pow(Q, -1, 100000) if Q % 2 and Q % 5 else None
    if inv is None: continue
    base = (target * inv) % 100000
    P = base + 100000 * random.randint(10 ** 6, 10 ** 8)
    q = "%d.%03d" % (Q // 1000, Q % 1000); p = "%d.%04d" % (P // 10000, P % 10000)
    if Decimal(q) * Decimal(p) > Decimal("1e12"): continue
    add("digits15", [("Trap", q, p)], note="exact cents end in .%05d" % target)
    trap += 1
# 5. messy entries
messy_q = ["3 ", " 2", "1,5", "1e2", "+3", ".5", "5.", "", "abc", "12abc", "-0", "0", "2.", "  4  ", "1e-1", "Infinity", "\u00a07"]
messy_p = ["", "abc", "12abc", "1,50", "-0", "0.00", "1e3", ".005", "5.", "+2.5", "-.5", "  9.99", "1.005", "0.335", "2.675", "Infinity"]
for i in range(40):
    n = random.randint(1, 6)
    add("messy", [("Messy %d" % k, random.choice(messy_q + [rq()]), random.choice(messy_p + [rp()])) for k in range(n)],
        note="strings read as parseFloat reads them; '1,5' is 1 in Lantern (old and new)")
# 6. numbers as an older build stored them (q:1, p:0 numbers from + New invoice; numbers from imports)
for i in range(15):
    n = random.randint(1, 5)
    add("numeric", [("Num %d" % k, random.choice([1, 2, 3, 0.5, 1.5]), random.choice([0, 1.005, 0.335, 19.99, 2.675, 12.5, -3.005])) for k in range(n)])
# 7. negative zero: lines that round to 0 from below, credits that cancel
for i in range(15):
    L = [("Tiny credit", "1", random.choice(["-0.004", "-0.001", "-0.0049", "-0"])), ("Tiny", random.choice(["1", "0"]), random.choice(["0.004", "0", "0.001"]))]
    if i % 3 == 0: L.append(("Pay", "1", "10.5")); L.append(("Refund", "1", "-10.5"))
    add("negzero", L)
# 8. credits typed with no description (the printout's skip rule)
for i in range(20):
    L = [("Work", str(random.randint(1, 5)), dec(random.uniform(10, 300), 2)), ("", "1", "-" + dec(random.uniform(1, 9), 2))]
    add("nodesc_credit", L, kind="check", note="a credit with no description: the editor and list count it; the printout must show it or not count it")
# 9. HTML and quotes in every field
inj = ["<img src=x onerror=1>", "\"><img src=x onerror=1>", "'><b>x</b>", "5<img src=x onerror=1>", "1\" onmouseover=\"x", "&amp;<script>1</script>"]
for i in range(12):
    L = [(random.choice(inj), random.choice(inj + ["2"]), random.choice(inj + ["3.5"])) for k in range(3)]
    add("html", L, note="no element or attribute from typed text may reach the printout")

json.dump(cases, open(OUT, "w"), indent=0, ensure_ascii=True)
print(len(cases), "invoices,", sum(len(c["input"]) for c in cases), "lines")
