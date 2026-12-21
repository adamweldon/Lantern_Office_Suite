#!/usr/bin/env python3
# gen_money.py -- the second review's invoices for the Invoice tile (1.25.0, 2026-12-20), written apart from Lantern.
# Each line is typed strings {d, q, p} (a few saved as numbers, as 1.24.63 saved a new line's 1 and 0).
# Expected, from Python's decimal: a field that is a plain decimal (ASCII digits, one point, a sign, spaces around)
# is read on its digits; anything else as JavaScript's parseFloat reads it (emulated below: the longest leading
# [+-]digits[.digits][e[+-]digits] or Infinity after leading white space), then the shortest decimal of that double
# (Python repr, the same digits as JavaScript's String). A line is q x p rounded once to the cent, half away from
# zero; an unreadable or infinite field makes the line 0. TOTAL is the sum of the lines.
#   python3 gen_money.py OUT.json [seed]        default seed 1264
import json, math, random, re, sys
from decimal import Decimal as D, ROUND_HALF_UP, getcontext
getcontext().prec = 1000
JSWS = "\t\n\x0b\x0c\r \u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u2028\u2029\u202f\u205f\u3000\ufeff"
PLAIN = re.compile(r"^[%s]*([+-]?)([0-9]*)\.?([0-9]*)[%s]*$" % (JSWS, JSWS))
PF = re.compile(r"^[+-]?(Infinity|([0-9]+\.?[0-9]*|\.[0-9]+)([eE][+-]?[0-9]+)?)")
def js_repr(f):
    if f == int(f) and abs(f) < 1e21: return str(int(f))
    return repr(f)
def read(v):
    """the decimal a field means, or None (a line of 0)"""
    if isinstance(v, (int, float)) and not isinstance(v, bool):
        v = js_repr(float(v)) if isinstance(v, float) else str(v)
    s = str(v); m = PLAIN.match(s)
    if m and (m.group(2) + m.group(3)):
        return D((m.group(1) or "") + (m.group(2) or "0") + "." + (m.group(3) or "0"))
    t = s.lstrip(JSWS); m = PF.match(t)
    if not m: return None
    f = float(m.group(0))
    if not math.isfinite(f): return None
    return D(repr(f))
def line_cents(q, p):
    a, b = read(q), read(p)
    if a is None or b is None: return 0
    c = int((a * b * 100).quantize(D(1), rounding=ROUND_HALF_UP))
    if abs(c) >= 10 ** 308: return 0  # past what a double holds: Lantern gives 0 (noted in FINDINGS)
    return c
def js12(x):
    """fmtNum's form from 1e15 up and below 1e-6 (as before): 12 significant digits, as JavaScript writes the double"""
    from decimal import ROUND_HALF_UP as H
    q = x.quantize(D(1).scaleb(x.adjusted() - 11), rounding=H); f = float(q)
    if 1 <= abs(f) < 1e21 and f == int(f): return format(D(repr(f)), "f").split(".")[0]  # JavaScript writes the shortest digits, then zeros
    s = repr(f); m = re.match(r"^(-?[0-9.]+)e([+-])0*([0-9]+)$", s)
    return m.group(1) + "e" + m.group(2) + m.group(3) if m else s
def plain(c):
    if abs(c) >= 10 ** 17: return js12(D(c) / 100)
    if c == 0: return "0"
    s = format(D(c) / 100, "f")
    return s.rstrip("0").rstrip(".") if "." in s else s
def plainD(x):
    if x is None or x == 0: return "0"
    s = format(x, "f")
    return s.rstrip("0").rstrip(".") if "." in s else s
if __name__ == "__main__":
    OUT = sys.argv[1]; SEED = int(sys.argv[2]) if len(sys.argv) > 2 else 1264
    R = random.Random(SEED)
    def dec(places, mag):
        n = R.randint(0, 10 ** mag); s = str(n)
        if places: s += "." + "".join(R.choice("0123456789") for _ in range(places))
        return s
    def sgn(s): return ("-" + s) if R.random() < 0.2 else s
    WEIRD = ["0.333", "1.", ".5", "+2", " 3 ", "1e2", "2,5", "12abc", "", "-", "--1", "0x10", "\u0661\u0662", "\uff11\uff12",
             "1.5e1", " .25 ", "+.5", "-.5", "1e-3", "Infinity", "-0", "0.0", "00012.50", "\u00a07\u00a0", "1 000", "$5", "5$",
             "1e400", ".", "+", "e5", "1.2.3", "3\t", "\u30007", "1_000", "0.1e1", "-1e2", "12.5abc", "1e+2", "١.٥"]
    XSS = ["<img src=x onerror=1>", "\"><b>bold</b>", "&amp; &lt;", "<script>alert(1)</script>", "Tom & Jerry's \"best\"", "a</td><td>b",
           "<svg onload=1>", "\u2014 dash \u00e9t\u00e9"]
    def field(kind):
        r = R.random()
        if kind == "q":
            if r < 0.35: return R.choice(["1", "2", "3", "10", "12", "0.5", "1.5", "2.25", "0.333", "7", "100"])
            if r < 0.55: return sgn(dec(R.randint(0, 8), R.randint(0, 4)))
            if r < 0.75: return R.choice(WEIRD)
            if r < 0.8: return sgn(dec(R.randint(0, 3), R.randint(6, 12)))
            if r < 0.85: return str(R.randint(10 ** 29, 10 ** 30 - 1))
            if r < 0.9: return R.choice([1, 2, 0.5, 3, 0, 1e-7, 0.1])  # saved as numbers
            return sgn(R.choice(["1", "3", "7", "9", "11", "0.3", "0.7"]))
        if r < 0.3: return sgn(dec(2, R.randint(0, 6)))
        if r < 0.45: return sgn(dec(R.randint(0, 8), R.randint(0, 5)))
        if r < 0.6:  # half a cent somewhere
            base = R.randint(0, 10 ** R.randint(1, 7)); return sgn("%d.%03d" % (base // 1000, (base % 1000) // 10 * 10 + 5))
        if r < 0.7: return R.choice(WEIRD)
        if r < 0.78: return sgn(dec(R.randint(0, 2), R.randint(9, 15)))
        if r < 0.82: return str(R.randint(10 ** 29, 10 ** 30 - 1)) + "." + str(R.randint(0, 99))
        if r < 0.86: return R.choice([0, 19.99, 1.005, 0.1, 2.675, 1e-7])  # saved as numbers
        if r < 0.9: return sgn("0." + "".join(R.choice("0123456789") for _ in range(R.randint(9, 13))))
        return sgn(R.choice(["0.335", "0.115", "1.005", "2.675", "0.165", "0.0049", "0.005", "4.445", "1.255"]))
    cases = []
    for i in range(600):
        n = R.randint(1, 15); lines = []
        for k in range(n):
            d = R.choice(["", "", "Labour", "Parts", "Seed", "Repair of pump", "Credit", " "] + XSS)
            lines.append({"d": d, "q": field("q"), "p": field("p")})
        cs = [line_cents(l["q"], l["p"]) for l in lines]
        cases.append({"id": "i%03d" % i, "input": lines, "expected": {"lines": [str(x) for x in cs], "total": str(sum(cs)),
                      "linesText": [plain(c) for c in cs], "totalText": plain(sum(cs))},
                      "how_derived": "gen_money.py: Python decimal on the typed strings (parseFloat emulated where not plain), half away from zero at the cent",
                      "kind": "check"})
    HAND = [
        [{"d": "", "q": "1", "p": "1.005"}], [{"d": "", "q": "1.999", "p": "400458516.0005"}], [{"d": "", "q": "-1", "p": "1.005"}],
        [{"d": "", "q": "3", "p": "0.335"}], [{"d": "", "q": "0.5", "p": "0.01"}], [{"d": "", "q": "-0.5", "p": "0.01"}],
        [{"d": "", "q": "0.4", "p": "0.01"}, {"d": "", "q": "-0.4", "p": "0.01"}], [{"d": "", "q": "1", "p": "-5"}],
        [{"d": "", "q": "1", "p": "<img src=x onerror=1>"}, {"d": "<img src=x onerror=1>", "q": "<b>2</b>", "p": "3"}],
        [{"d": "", "q": "1", "p": "12345678901234.56"}], [{"d": "", "q": "1", "p": "1234567890123.45"}], [{"d": "", "q": "1", "p": "99999999999999.99"}],
        [{"d": "", "q": "1", "p": "1000000000000000.01"}], [{"d": "", "q": "1", "p": "0.123456789012"}], [{"d": "", "q": "1000000", "p": "0.0000001234"}],
        [{"d": "", "q": "1", "p": "1e400"}], [{"d": "", "q": "1e300", "p": "1e300"}], [{"d": "x", "q": "0", "p": "5"}, {"d": "", "q": "2", "p": "0"}],
        [{"d": "", "q": "1", "p": "0.005"}, {"d": "", "q": "1", "p": "0.005"}], [{"d": "", "q": "1", "p": "-0.004"}],
    ]
    for j, lines in enumerate(HAND):
        cs = [line_cents(l["q"], l["p"]) for l in lines]
        cases.append({"id": "h%02d" % j, "input": lines, "expected": {"lines": [str(x) for x in cs], "total": str(sum(cs)),
                      "linesText": [plain(c) for c in cs], "totalText": plain(sum(cs))},
                      "how_derived": "by hand, worked with Python decimal (gen_money.py line_cents)", "kind": "check"})
    for c in cases:
        c["expected"]["priceText"] = [plainD(read(l["p"])) for l in c["input"]]
        # a price from 1e15 up or below 1e-6 may be written in fmtNum's 12-digit form, the same number as typed (or 12 digits of it)
        c["expected"]["priceAlt"] = [js12(read(l["p"])) if read(l["p"]) is not None and (abs(read(l["p"])) >= D("1e15") or 0 < abs(read(l["p"])) < D("1e-6")) else None for l in c["input"]]
        c["expected"]["huge"] = any(abs(int(x)) >= 10 ** 17 for x in c["expected"]["lines"] + [c["expected"]["total"]])  # the unit price as read: the printout's price column
    json.dump({"seed": SEED, "cases": cases}, open(OUT, "w"), indent=0, ensure_ascii=True)
    print(len(cases), "invoices,", sum(len(c["input"]) for c in cases), "lines")
