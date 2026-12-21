# make_cases.py -- the reviewer's inputs for SHEET_FN_CORE (1.24.64 review), worked apart from Lantern.
# python3 -I make_cases.py > cases.json   (seed fixed: the file is the same every time)
import json, math, random
from decimal import Decimal, ROUND_UP, ROUND_DOWN, ROUND_HALF_UP, getcontext
from fractions import Fraction
getcontext().prec = 400
R = random.Random(1264)
MAX = 1.7976931348623157e308
C = []
def add(kind, f, exp, how, exact=True):
    C.append({"kind": kind, "input": f, "expected": exp, "exact": exact, "how_derived": how})
def num(v):  # an exact integer as the double a sheet holds, or ERR beyond the largest number
    return "ERR" if v > MAX else float(v)
def cnum(v, how, f):  # whole-number result: exact when below 2^53, else within 1e-12
    add("check", f, num(v), how, exact=(v < 2**53))
# COMBIN: small, medium, large, symmetric, edges
pairs = [(0,0),(1,0),(1,1),(5,0),(5,5),(4,2),(10,3),(10,7),(52,5),(49,6),(100,2),(100,98),(100,50),(2000,1999),(2000,1998),(2000,2),(1000,999),(1030,515),(1029,514),(1029,515),(1028,514),(1100,1),(1100,1099),(5000,3),(5000,4997),(1e6,2),(1e6,999998),(67,33),(66,33),(1500,1497)]
for _ in range(60):
    n = R.randint(0, 60); pairs.append((n, R.randint(0, n)))
for _ in range(30):
    n = R.randint(61, 3000); k = R.choice([R.randint(0, 5), n - R.randint(0, 5), R.randint(0, n)]); pairs.append((n, max(0, min(n, k))))
for n, k in pairs:
    n = int(n); k = int(k)
    cnum(math.comb(n, k), "math.comb(%d,%d)" % (n, k), "COMBIN(%d,%d)" % (n, k))
for f, n, k in [("COMBIN(10.7,3.9)", 10, 3), ("COMBIN(8.99,8.5)", 8, 8), ("COMBIN(6,2.999)", 6, 2)]:
    cnum(math.comb(n, k), "Excel truncates both to whole numbers: math.comb(%d,%d)" % (n, k), f)
for f in ["COMBIN(3,4)", "COMBIN(-1,0)", "COMBIN(5,-1)", "COMBIN(1100,550)", "COMBIN(1031,515)"]:
    add("check", f, "ERR", "k > n, a negative, or a count beyond 1.797E308 (math.comb has more than 309 digits): #NUM! as Excel")
# PERMUT
pp = [(6,3),(10,0),(10,10),(0,0),(2000,2),(170,170),(171,170),(1000,100),(30,30),(25,7)]
for _ in range(30):
    n = R.randint(0, 200); pp.append((n, R.randint(0, min(n, 40))))
for n, k in pp:
    cnum(math.perm(n, k), "math.perm(%d,%d)" % (n, k), "PERMUT(%d,%d)" % (n, k))
for f in ["PERMUT(3,4)", "PERMUT(171,171)", "PERMUT(-2,1)"]:
    add("check", f, "ERR", "#NUM! as Excel (k > n, beyond 1.797E308, a negative)")
# FACT, COMBINA
for n in [0, 1, 5, 5.9, 10, 20, 21, 25, 100, 170]:
    cnum(math.factorial(int(n)), "math.factorial(%d); Excel truncates" % int(n), "FACT(%s)" % n)
for f in ["FACT(171)", "FACT(-1)"]:
    add("check", f, "ERR", "#NUM! as Excel")
for n, k in [(4,3),(10,3),(0,0),(1,1),(5,0),(23,4)]:
    cnum(math.comb(n + k - 1, k) if n + k > 0 else 1, "COMBINA = math.comb(n+k-1,k), COMBINA(0,0)=1 (Excel)", "COMBINA(%d,%d)" % (n, k))
# ROUNDUP / ROUNDDOWN / TRUNC on numbers typed with at most 15 digits
def rnd(s, d, mode):
    x = Decimal(s); q = Decimal(1).scaleb(-d)
    return float(x.quantize(q, rounding=mode)) if d >= 0 else float((x / q).quantize(Decimal(1), rounding=mode) * q)
xs = ["3.2", "-3.2", "3.14159", "-3.14159", "2.675", "0", "0.5", "-0.5", "31415.92654", "-31415.92654", "1234567.891", "0.000123456", "-0.000123456",
      "99.995", "1.005", "-1.005", "123456789012345", "1.23456789012345E20", "-9.87654321098765E25", "1E300", "-1E307", "1.5E306", "7.5E-5", "0.1", "1E-15"]
for _ in range(45):
    sd = R.randint(1, 15); digs = "".join(R.choice("0123456789") for _ in range(sd)).lstrip("0") or "7"
    e = R.randint(-8, 14); s = ("-" if R.random() < 0.4 else "") + str(Decimal(digs).scaleb(e - len(digs) + 1))
    xs.append(s)
seen = set()
for s in xs:
    for d in ([R.randint(-4, 10) for _ in range(3)] + ([0, 2, 10, 20] if s in xs[:25] else [])):
        for name, mode in [("ROUNDUP", ROUND_UP), ("ROUNDDOWN", ROUND_DOWN), ("TRUNC", ROUND_DOWN)]:
            f = "%s(%s,%d)" % (name, s, d)
            if f in seen: continue
            seen.add(f)
            add("check", f, rnd(s, d, mode), "Python decimal quantize of %s to %d places, %s (away from zero / toward it, as Excel)" % (s, d, mode))
for f, e in [("ROUNDUP(3.14159,2.7)", 3.15), ("ROUNDDOWN(3.14159,2.7)", 3.14), ("ROUNDUP(31415.9,-1.5)", 31420.0), ("TRUNC(-8.9)", -8.0), ("TRUNC(8.9)", 8.0)]:
    add("check", f, e, "Excel truncates the digits toward zero (2.7 is 2, -1.5 is -1); TRUNC with one argument is to 0 places")
# INT, EVEN, ODD, MROUND, QUOTIENT
for s in ["8.9", "-8.9", "0", "-0.5", "5", "-5", "1E15", "123456.789"]:
    add("check", "INT(%s)" % s, float(math.floor(Decimal(s))), "floor, as Excel's INT (down, -8.9 is -9)")
def even(x):
    v = math.ceil(abs(x)); v = v if v % 2 == 0 else v + 1; return float(-v if x < 0 else v)
def odd(x):
    v = math.ceil(abs(x)); v = v if v % 2 == 1 else v + 1; return float(-v if x < 0 else v)
for x in [0, 1, 1.5, 2, 3, -1, -2.5, 0.1, -0.1, 99.2, 1000]:
    add("check", "EVEN(%s)" % x, even(x), "Excel: up to the next even, away from zero; EVEN(0)=0")
    add("check", "ODD(%s)" % x, odd(x), "Excel: up to the next odd, away from zero; ODD(0)=1")
for x, m in [(10, 3), (-10, -3), (1.3, 0.2), (5, 2), (7, 2), (-7, -2), (12.5, 5), (100, 7), (0, 5), (6.05, 0.1), (2.5, 1)]:
    q = (Fraction(Decimal(str(x))) / Fraction(Decimal(str(m)))); v = Decimal(q.numerator) / Decimal(q.denominator)
    add("check", "MROUND(%s,%s)" % (x, m), float(v.quantize(Decimal(1), rounding=ROUND_HALF_UP) * Decimal(str(m))), "nearest multiple, halves away from zero (Excel MROUND(5,2)=6)")
add("check", "MROUND(10,-3)", "ERR", "different signs: #NUM! as Excel")
for a, b in [(5, 2), (-5, 2), (5, -2), (-5, -2), (4.5, 3.1), (10, 3), (1e15, 7), (0, 3), (123456789, 1000)]:
    q = Fraction(Decimal(str(a))) / Fraction(Decimal(str(b)))
    add("check", "QUOTIENT(%s,%s)" % (a, b), float(int(q)), "the whole part of a/b toward zero (Fraction)")
add("check", "QUOTIENT(1,0)", "ERR", "#DIV/0!")
# computed (not typed) numbers past 2^53 at the place asked: the new code gives x itself; recorded, not judged
for f, how in [("ROUNDUP(0.1+0.2,17)", "1.24.63 gave 0.3 (15 digits, as Excel works); 1.24.64 gives 0.30000000000000004, the double itself. Excel's value not read on a page"),
               ("ROUNDDOWN(0.1+0.7,17)", "1.24.63 gave 0.8; 1.24.64 gives 0.7999999999999999"),
               ("ROUNDUP(3.2,400)", "digits past any double; Excel's result not read on a page"),
               ("ROUNDUP(3.2,-400)", "Excel's result not read on a page (0 or #NUM!)"),
               ("ROUNDDOWN(1.7976931348623157E308,-1)", "beyond Excel's largest typed number 9.99999999999999E+307")]:
    add("doubt", f, None, how)
print(json.dumps(C, indent=0))
