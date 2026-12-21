# gen_cases.py -- the second reviewer's inputs for FORMULA's chain rule (1.24.64 / 1.25.0 work, 2026-12-20).
# Every expected value is worked out apart from Lantern: Python Fraction on the decimal strings as typed (exact),
# and, beside it, the JavaScript expression of plain IEEE addition in order ("js"), which the replay evaluates in node.
# Seed 20261220. Run: python3 gen_cases.py > raw_cases.json   (the replay reads cases.json, written by classify.py)
import json, random, sys
from fractions import Fraction as Fr
from decimal import Decimal as D, ROUND_HALF_UP, ROUND_FLOOR, ROUND_CEILING, getcontext
getcontext().prec = 80
R = random.Random(20261220)
out = []
def sig(s):
    t = s.lstrip("-").lower().split("e")[0].replace(".", "").lstrip("0")
    return len(t.rstrip("0")) if "." not in s.split("e")[0] else len(t)
def dec(lo_digits, hi_digits, places):
    # a decimal string with an integer part of lo..hi digits and the given places
    nd = R.randint(lo_digits, hi_digits)
    ip = str(R.randint(10 ** (nd - 1) if nd > 1 else 0, 10 ** nd - 1))
    if places == 0: return ip
    fp = "".join(R.choice("0123456789") for _ in range(places))
    return ip + "." + fp
def fr(s): return Fr(s.replace("E", "e")) if "%" not in s else Fr(s[:-1]) / 100
def add(family, terms, ops, ctx="chat", wrap=None, fmt=None, group=None):
    # terms: decimal strings (non-negative); ops: '+'/'-' before each term after the first; a leading '-' may be in ops[0] slot via sign
    toks = []
    for i, t in enumerate(terms):
        if i: toks.append(ops[i - 1])
        toks.append(t)
    expr = "".join(toks)
    exact = fr(terms[0]) if not terms[0].startswith("-") else -fr(terms[0][1:])
    for i in range(1, len(terms)):
        v = fr(terms[i]); exact = exact + v if ops[i - 1] == "+" else exact - v
    js = "".join(t if i % 2 else (("(" + t[:-1] + "/100)") if t.endswith("%") else "(" + t + ")") for i, t in enumerate(toks))
    c = {"family": family, "input": expr, "context": ctx, "exact": str(exact), "js": js,
         "maxsig": max(sig(t.rstrip("%")) for t in terms),
         "terms": [terms[0]] + [("-" if ops[i - 1] == "-" else "") + terms[i] for i in range(1, len(terms))]}
    if group is not None: c["group"] = group
    out.append(c)
    return c
def signs(n, pminus=0.5): return ["-" if R.random() < pminus else "+" for _ in range(n)]
# 1 money: cents, totals minus parts, running balances
for _ in range(5000):
    n = R.randint(2, 12); parts = [dec(1, R.choice([1, 2, 3, 5, 7]), 2) for _ in range(n - 1)]
    tot = sum(Fr(p) for p in parts); k = R.random()
    if k < 0.45: total = tot
    elif k < 0.7: total = tot + Fr(R.choice([1, -1, 2, 5, -3]), 100)
    else: total = tot + Fr(R.randint(-99999, 99999), 100)
    if total < 0: total = -total
    ts = format(D(total.numerator) / D(total.denominator), ".2f")
    add("money-total-minus-parts", [ts] + parts, ["-"] * (n - 1))
for _ in range(3000):
    n = R.randint(2, 12); terms = [dec(1, R.choice([2, 4, 6]), 2) for _ in range(n)]
    add("money-running", terms, signs(n - 1))
# 2 measurements, 1..6 places; zero-sum by construction and random
for _ in range(5000):
    pl = R.randint(1, 6); n = R.randint(2, 8)
    terms = [dec(1, R.choice([1, 2, 3, 4]), pl) for _ in range(n)]
    if R.random() < 0.5:
        # last term closes the chain to 0 (or to one unit of the last place)
        acc = Fr(terms[0]); ops = signs(n - 2) if n > 2 else []
        for i in range(1, n - 1): acc = acc + Fr(terms[i]) if ops[i - 1] == "+" else acc - Fr(terms[i])
        nudge = Fr(R.choice([0, 0, 0, 1, -1]), 10 ** pl)
        last = acc + nudge
        op = "-" if last >= 0 else "+"; last = abs(last)
        terms[-1] = format(D(last.numerator) / D(last.denominator), "." + str(pl) + "f")
        add("measure-closing", terms, ops + [op])
    else:
        add("measure-random", terms, signs(n - 1))
# 3 mixed magnitudes 1e-9 .. 1e15
def mag():
    e = R.randint(-9, 15); m = R.randint(1, 999999)
    s = str(m) + "E" + str(e - len(str(m)) + 1)
    return s
def mag_plain():
    e = R.randint(-9, 14); d = R.randint(1, 6)
    q = D(R.randint(10 ** (d - 1), 10 ** d - 1)).scaleb(e - d + 1)
    s = format(q, "f")
    return s
for _ in range(5000):
    n = R.randint(2, 6); terms = [mag() if R.random() < 0.5 else mag_plain() for _ in range(n)]
    if R.random() < 0.4:
        # a + b + ... - a - b ...: true 0, in a shuffled order
        half = terms[: max(1, n // 2)]
        seq = [(t, "+") for t in half] + [(t, "-") for t in half]
        # the first written is a '+' term, the rest in a shuffled order
        pos = [s for s in seq if s[1] == "+"]; neg = [s for s in seq if s[1] == "-"]
        order = [pos[0]] + R.sample(pos[1:] + neg, len(pos) - 1 + len(neg))
        add("magnitudes-cancel", [t for t, _ in order], [o for _, o in order[1:]])
    else:
        add("magnitudes-random", terms, signs(n - 1))
# 4 whole numbers only (to 1e15, some beyond 2^53)
for _ in range(3000):
    n = R.randint(2, 6); big = R.choice([3, 6, 9, 12, 13, 15, 16])
    terms = [str(R.randint(0, 10 ** R.randint(1, big))) for _ in range(n)]
    add("whole", terms, signs(n - 1))
# 5 tiny true answers beside terms of 1..1e6: x + d - x, x - (x - d) shapes, typed to <= 15 significant digits where possible
for _ in range(4000):
    ip = R.randint(1, 6); pl = R.randint(max(1, 9 - ip), 15 - ip)   # total <= 15 digits
    x = dec(ip, ip, pl)
    unit = Fr(1, 10 ** pl) * R.choice([1, 1, 2, 3, 7])
    y = Fr(x) + (unit if R.random() < 0.5 else -unit)
    ys = format(D(y.numerator) / D(y.denominator), "." + str(pl) + "f")
    k = R.random()
    if k < 0.5: add("tiny-two", [ys, x], ["-"])
    elif k < 0.8:
        z = dec(1, ip, R.randint(0, pl)); add("tiny-three", [ys, z, x], ["+", "-"])
    else:
        z = dec(1, ip, R.randint(0, pl)); add("tiny-three-b", [z, ys, z, x], ["+", "-", "-"])
# 5b the named ones, and beyond-15-digit ones (counted apart)
for s, t, o in [("1.0000000000001", "1", "-"), ("0.30000000000000004", "0.3", "-"), ("1", "0.9999999999999", "-"),
                ("1.000000000001", "1", "-"), ("123456.789012345", "123456.789012344", "-"), ("0.100000000000001", "0.1", "-")]:
    add("tiny-named", [s, t], [o])
add("tiny-named", ["5E-17", "1", "1"], ["+", "-"])
add("tiny-named", ["1E15", "1", "1E15"], ["+", "-"])
add("tiny-named", ["1000000000001", "1000000000000"], ["-"])
add("tiny-named", ["8.95", "8.21", "0.739"], ["-", "-"])
add("tiny-named", ["1E-12", "2E-12"], ["-"])
for _ in range(600):
    # many terms near 10 with 15 digits: the dust bound grows with the count of terms
    n = R.randint(6, 12); base = [dec(1, 1, 14) for _ in range(n - 1)]
    ops = signs(n - 2) if n > 2 else []
    acc = Fr(base[0])
    for i in range(1, n - 1): acc = acc + Fr(base[i]) if ops[i - 1] == "+" else acc - Fr(base[i])
    last = acc + Fr(R.choice([1, -1, 2, 0]), 10 ** 14)
    op = "-" if last >= 0 else "+"; last = abs(last)
    ls = format(D(last.numerator) / D(last.denominator), ".14f")
    if Fr(ls) != last or sig(ls) > 15: continue
    add("tiny-long", base + [ls], ops + [op])
# 5c a small term beside a large one: d + x - x, x + d - x, x - x + d (the true answer is d, typed with few digits)
for _ in range(2000):
    x = dec(1, R.choice([1, 3, 6, 9, 12]), R.choice([0, 0, 1, 2]))
    if Fr(x) == 0: continue
    de = len(x.split(".")[0]) - R.randint(13, 19)
    d = "%dE%d" % (R.randint(1, 9), de)
    k = R.random()
    if k < 0.4: add("absorb-dxx", [d, x, x], ["+", "-"])
    elif k < 0.8: add("absorb-xdx", [x, d, x], ["+", "-"])
    else: add("absorb-xxd", [x, x, d], ["-", "+"])
# 5d five to seven terms of 15 digits at the top of a decade, answer one unit of the 15th digit
for _ in range(1500):
    n = R.randint(4, 7); base = ["9." + "".join(R.choice("0123456789") for _ in range(14)) for _ in range(n - 1)]
    ops = signs(n - 2) if n > 2 else []
    acc = Fr(base[0])
    for i in range(1, n - 1): acc = acc + Fr(base[i]) if ops[i - 1] == "+" else acc - Fr(base[i])
    last = acc + Fr(R.choice([1, -1, 2, -2, 3]), 10 ** 14)
    op = "-" if last >= 0 else "+"; last = abs(last)
    ls = format(D(last.numerator) / D(last.denominator), ".14f")
    if Fr(ls) != last or sig(ls) > 15: continue
    add("tiny-decade", base + [ls], ops + [op])
# 6 brackets
for _ in range(1500):
    pl = R.randint(1, 4); a, b, c = dec(1, 3, pl), dec(1, 3, pl), dec(1, 3, pl)
    d = Fr(a) + Fr(b) - Fr(c) + Fr(R.choice([0, 0, 1, -1]), 10 ** pl)
    if d < 0: continue
    ds = format(D(d.numerator) / D(d.denominator), "." + str(pl) + "f")
    e = Fr(a) + Fr(b) - Fr(c) - Fr(ds)
    expr = "(" + a + "+" + b + ")-(" + c + "+" + ds + ")"
    out.append({"family": "brackets", "input": expr, "context": "chat", "exact": str(e), "js": expr, "maxsig": 0})
# 7 mixed with * and /
for _ in range(2500):
    k = R.random(); pl = R.randint(1, 3)
    if k < 0.35:
        m = R.randint(2, 12); x = dec(1, 2, pl); y = Fr(x) * m + Fr(R.choice([0, 0, 1, -1]), 10 ** pl)
        ys = format(D(y.numerator) / D(y.denominator), "." + str(pl) + "f")
        expr = str(m) + "*" + x + "-" + ys; e = m * Fr(x) - Fr(ys)
    elif k < 0.6:
        a = R.randint(1, 999); b = R.randint(2, 99); expr = "%d/%d*%d-%d" % (a, b, b, a); e = Fr(0)
    elif k < 0.8:
        a = dec(1, 3, pl); b = dec(1, 2, pl); c = Fr(a) * Fr(b)
        cs = format(D(c.numerator) / D(c.denominator), "." + str(2 * pl) + "f")
        z = dec(1, 3, pl)
        expr = z + "+" + a + "*" + b + "-" + cs + "-" + z; e = Fr(z) + Fr(a) * Fr(b) - Fr(cs) - Fr(z)
    else:
        a = dec(1, 4, pl); b = R.choice([2, 4, 5, 8, 10, 20, 25])
        q = Fr(a) / b; qs = format(D(q.numerator) / D(q.denominator), ".%df" % (pl + 3))
        if Fr(qs) != q: continue
        expr = a + "/" + str(b) + "-" + qs; e = Fr(a) / b - Fr(qs)
    out.append({"family": "muldiv", "input": expr, "context": "chat", "exact": str(e), "js": expr, "maxsig": 0})
# 8 unary minus and percent
for _ in range(1500):
    pl = R.randint(1, 3); a, b = dec(1, 3, pl), dec(1, 3, pl); s = Fr(a) + Fr(b)
    ss = format(D(s.numerator) / D(s.denominator), "." + str(pl) + "f")
    if R.random() < 0.5:
        expr = "-" + a + "-" + b + "+" + ss; e = -Fr(a) - Fr(b) + Fr(ss); js = "-" + a + "-" + b + "+" + ss
    else:
        p = R.randint(1, 99); expr = "%d%%-%s" % (p, format(D(p) / 100, "f")); e = Fr(0); js = "%d/100-%s" % (p, format(D(p) / 100, "f"))
        if R.random() < 0.5:
            x = dec(1, 3, 2); expr = x + "*" + str(p) + "%-" + format(D(x) * p / 100, "f"); e = Fr(x) * p / 100 - Fr(format(D(x) * p / 100, "f")); js = x + "*" + str(p) + "/100-" + format(D(x) * p / 100, "f")
    out.append({"family": "unary-percent", "input": expr, "context": "chat", "exact": str(e), "js": js, "maxsig": 0})
# 9 chains inside functions and comparisons (expected from the exact value)
def chainstr(zero):
    n = R.randint(3, 6); pl = R.randint(1, 3); parts = [dec(1, 3, pl) for _ in range(n - 1)]
    tot = sum(Fr(p) for p in parts) + (0 if zero else Fr(R.choice([1, -1, 3]), 10 ** pl))
    if tot < 0: tot = -tot
    ts = format(D(tot.numerator) / D(tot.denominator), "." + str(pl) + "f")
    e = Fr(ts) - sum(Fr(p) for p in parts)
    return ts + "-" + "-".join(parts), e, ts + "-" + "-".join(parts)
for _ in range(2500):
    z = R.random() < 0.6; s, e, js = chainstr(z); k = R.random()
    if k < 0.3:
        expr = "ROUND(" + s + ",2)"
        d = (D(e.numerator) / D(e.denominator)).quantize(D("0.01"), rounding=ROUND_HALF_UP)
        out.append({"family": "fn-round", "input": expr, "context": "chat", "exact": str(Fr(d)), "js": None, "maxsig": 0})
    elif k < 0.5:
        out.append({"family": "fn-abs", "input": "ABS(" + s + ")", "context": "chat", "exact": str(abs(e)), "js": "Math.abs(" + js + ")", "maxsig": 0})
    elif k < 0.75:
        out.append({"family": "fn-if", "input": "IF(" + s + "=0,\"y\",\"n\")", "context": "chat", "exact": None, "text": "y" if e == 0 else "n", "js": None, "maxsig": 0})
    else:
        # comparison of two chains
        n2 = R.randint(2, 4); pl = R.randint(1, 3); a = [dec(1, 2, pl) for _ in range(n2)]
        sa = sum(Fr(x) for x in a); delta = Fr(R.choice([0, 0, 1]), 10 ** pl)
        b = format(D((sa + delta).numerator) / D((sa + delta).denominator), "." + str(pl) + "f")
        expr = "+".join(a) + "=" + b
        out.append({"family": "compare", "input": expr, "context": "chat", "exact": None, "bool": 1 if delta == 0 else 0, "js": None, "maxsig": 0})
# 10 order and grouping, and forms of the same number (group: the same exact value must be zero in all or none)
for g in range(1200):
    pl = R.randint(1, 3); n = R.randint(3, 5); parts = [dec(1, 3, pl) for _ in range(n - 1)]
    tot = sum(Fr(p) for p in parts) + Fr(R.choice([0, 0, 1, -1]), 10 ** pl)
    if tot < 0: continue
    ts = format(D(tot.numerator) / D(tot.denominator), "." + str(pl) + "f")
    e = tot - sum(Fr(p) for p in parts)
    forms = [ts + "-" + "-".join(parts), ts + "-(" + "+".join(parts) + ")", "-" + parts[0] + "+" + ts + ("-" + "-".join(parts[1:]) if parts[1:] else ""),
             " " + ts + " - " + " - ".join(parts) + " ", ts + "0-" + "-".join(parts), "-".join(reversed(parts)) and ("-" + "-".join(parts) + "+" + ts)]
    if "." in ts:
        mant = ts.replace(".", "").lstrip("0") or "0"
        forms.append(mant + "E-" + str(pl) + "-" + "-".join(parts))
    for f in forms:
        out.append({"family": "grouping", "input": f, "context": "chat", "exact": str(e), "js": f.replace("E-", "e-"), "maxsig": 0, "group": g})
for g in range(1200, 1600):
    # 1000 vs 1E3 vs 1000.0 in a chain whose answer is exact
    k = R.randint(1, 9) * 10 ** R.randint(2, 6); pl = R.randint(1, 3)
    a = dec(1, 3, pl); b = Fr(k) - Fr(a); bs = format(D(b.numerator) / D(b.denominator), "." + str(pl) + "f")
    if b < 0: continue
    ex = str(k); e_ = "%dE%d" % (int(str(k).rstrip("0")), len(str(k)) - len(str(k).rstrip("0")))
    for kf in [ex, e_, ex + ".0", ex + ".000"]:
        f = kf + "-" + a + "-" + bs
        out.append({"family": "forms", "input": f, "context": "chat", "exact": "0", "js": f, "maxsig": 0, "group": g})
# 11 sheet: the values in cells, chains by reference, and SUM beside them
for _ in range(3000):
    n = R.randint(2, 8); pl = R.choice([2, 2, 1, 3, 4]); vals = [dec(1, R.choice([1, 2, 3, 5]), pl) for _ in range(n)]
    if R.random() < 0.5:
        acc = sum(Fr(v) for v in vals[1:]) + Fr(R.choice([0, 0, 1, -1]), 10 ** pl)
        if acc >= 0: vals[0] = format(D(acc.numerator) / D(acc.denominator), "." + str(pl) + "f")
    ops = ["-"] * (n - 1) if R.random() < 0.6 else signs(n - 1)
    cells = {"A%d" % (i + 1): v for i, v in enumerate(vals)}
    e = Fr(vals[0])
    for i in range(1, n): e = e + Fr(vals[i]) if ops[i - 1] == "+" else e - Fr(vals[i])
    f = "=A1" + "".join(ops[i - 1] + "A%d" % (i + 1) for i in range(1, n))
    js = vals[0] + "".join(ops[i - 1] + vals[i] for i in range(1, n))
    out.append({"family": "sheet-ref", "input": f, "context": "sheet", "cells": cells, "exact": str(e), "js": js, "maxsig": 0})
    if R.random() < 0.3:
        sv = {"A%d" % (i + 1): (("-" if i and ops[i - 1] == "-" else "") + v) for i, v in enumerate(vals)}
        js2 = "0+" + "+".join("(" + sv["A%d" % (i + 1)] + ")" for i in range(n))
        out.append({"family": "sheet-sum", "input": "=SUM(A1:A%d)" % n, "context": "sheet", "cells": sv, "exact": str(e), "js": js2, "maxsig": 0, "ieee_is_spec": True})
# 11b a running balance down a column (each cell the one above less a payment), and the same in brackets in Chat
for _ in range(3000):
    n = R.randint(2, 8); pl = R.choice([2, 2, 1, 3]); pays = [dec(1, R.choice([1, 2, 3, 4]), pl) for _ in range(n)]
    tot = sum(Fr(p) for p in pays) + Fr(R.choice([0, 0, 0, 1, -1]), 10 ** pl)
    if tot < 0: continue
    ts = format(D(tot.numerator) / D(tot.denominator), "." + str(pl) + "f")
    cells = {"A1": ts}
    for i, p in enumerate(pays): cells["B%d" % (i + 1)] = p
    cells["C1"] = "=A1-B1"
    for i in range(2, n): cells["C%d" % i] = "=C%d-B%d" % (i - 1, i)
    e = tot - sum(Fr(p) for p in pays)
    js = "(" * (n - 1) + ts + "".join("-" + pays[i] + ")" for i in range(n - 1)) + "-" + pays[-1]
    out.append({"family": "sheet-balance", "input": "=C%d-B%d" % (n - 1, n) if n > 2 else "=C1-B2", "context": "sheet", "cells": cells, "exact": str(e), "js": js, "maxsig": 0})
    br = "(" * (n - 1) + ts + "".join("-" + pays[i] + ")" for i in range(n - 1)) + "-" + pays[-1]
    out.append({"family": "brackets-steps", "input": br, "context": "chat", "exact": str(e), "js": br, "maxsig": 0})
# 12 ROUND, FLOOR, CEILING, MROUND (expected from the typed decimal: Python Decimal/Fraction; half away from zero)
import math
def dstr(f):
    q = D(f.numerator) / D(f.denominator)
    return format(q.normalize(), "f")
def rnd_half_away(f):
    a = abs(f); n = math.floor(a + Fr(1, 2))
    return n if f >= 0 else -n
def rcase(fn, x, extra, ctx):
    xs = x; fx = Fr(x.replace("E", "e")); exp = None; err = False
    if fn == "ROUND":
        d = extra
        sc = Fr(10) ** d
        if abs(fx) >= 2 ** 53: fx = Fr(float(fx))   # beyond 2^53 the number is as it is stored (9007199254740993 is ...992)
        if abs(fx) * sc >= 2 ** 53: exp = fx       # no digits at that place: as it is
        else: exp = rnd_half_away(fx * sc) / sc
        inp = "ROUND(%s,%d)" % (xs, d)
    else:
        st = extra; fs = Fr(st)
        if fn == "MROUND":
            if fs == 0: exp = Fr(0)
            elif (fx > 0 and fs < 0) or (fx < 0 and fs > 0): err = True
            else: exp = rnd_half_away(fx / fs) * fs
        else:
            if fs == 0: exp = Fr(0) if fx == 0 else None; err = fx != 0
            elif fx > 0 and fs < 0: err = True
            else:
                q = fx / fs; exp = (math.floor(q) if fn == "FLOOR" else math.ceil(q)) * fs
        name = fn if not (fn == "CEILING" and ctx == "chat") else "CEIL"
        inp = "%s(%s,%s)" % (name, xs, st)
    if ctx == "sheet": inp = "=" + inp
    c = {"family": "round-" + fn.lower(), "input": inp, "context": ctx, "exact": None if err else str(exp), "err": err, "js": None, "maxsig": sig(xs.lstrip("-"))}
    out.append(c)
ROUNDX = ["2.5", "-2.5", "0.5", "1.5", "0.125", "1.005", "2.675", "-2.675", "1.115", "8.345", "0.285", "1.255", "1234.5678", "-1234.5678",
          "15", "25", "-15", "999999999999999", "999999999999999.5", "123456789012345", "1E15", "1.5E15", "9007199254740992", "9007199254740993",
          "1.5E16", "-9007199254740993", "0.0000000005", "4.4999999999999", "5.55E-12"]
for x in ROUNDX:
    for d in (-3, -2, -1, 0, 1, 2, 3, 10):
        rcase("ROUND", x, d, R.choice(["chat", "sheet"]))
for _ in range(120):
    pl = R.randint(1, 4); x = dec(1, R.choice([1, 3, 6, 10]), pl)
    if R.random() < 0.6: x = x[:-1] + "5"   # a half at the last place
    if R.random() < 0.3: x = "-" + x
    rcase("ROUND", x, R.randint(-2, pl), R.choice(["chat", "sheet"]))
STEPS = ["0.1", "0.05", "0.25", "7", "0.07", "3", "0.3", "1", "0.01", "2.5", "-0.1", "-7", "0.2", "5", "0.001", "1000"]
for _ in range(260):
    st = R.choice(STEPS); fs = Fr(st); k = R.randint(-500, 500) if R.random() < 0.3 else R.randint(0, 10 ** R.randint(1, 9))
    if fs < 0 and k > 0: k = -k
    base = k * fs; t = R.random()
    if t < 0.35: xv = base
    elif t < 0.55: xv = base + fs / 2
    elif t < 0.8:
        u = Fr(1, 10 ** max(0, 14 - len(str(abs(int(base)))))); xv = base + R.choice([u, -u])
    else: xv = base + fs * Fr(R.randint(1, 99), 100)
    x = dstr(xv)
    if sig(x.lstrip("-")) > 15: continue
    fn = R.choice(["FLOOR", "CEILING", "MROUND"])
    if fn == "MROUND" and ((xv > 0 and fs < 0) or (xv < 0 and fs > 0)) and R.random() < 0.7: continue
    rcase(fn, x, st, R.choice(["chat", "sheet"]) if fn != "MROUND" else R.choice(["chat", "sheet"]))
json.dump(out, sys.stdout)
print(len(out), file=sys.stderr)
