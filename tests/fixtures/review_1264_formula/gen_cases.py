# Builds the reviewer's inputs with expected values worked out apart from Lantern (Python fractions/decimal).
import json, random, re, math
from fractions import Fraction as Fr
from decimal import Decimal as D, ROUND_HALF_UP, getcontext
getcontext().prec = 60
EPS = 2.0 ** -52
cases = []
def add(inp, ctx, exp, how, kind="right", **kw):
    c = {"input": inp, "context": ctx, "expected": exp, "how_derived": how, "kind": kind}
    c.update(kw); cases.append(c)
NUM = re.compile(r'(?<![A-Z0-9.])(\d+\.?\d*(?:E[+-]?\d+)?)')
def exact(expr):
    py = NUM.sub(lambda m: "Fr('%s')" % m.group(1), expr)
    return eval(py)
def magn(expr):
    s = NUM.sub(lambda m: "abs(float('%s'))" % m.group(1), expr).replace("-", "+")
    return eval(s)
def fmtnum(fr):
    # what the display should show when IEEE error cannot reach the 10th place: the decimal truth to 10 places
    d = (D(fr.numerator) / D(fr.denominator)).quantize(D("1e-10"), rounding=ROUND_HALF_UP)
    s = format(d.normalize(), "f")
    return "0" if s in ("-0", "0") else s
def arith(expr, ctx="chat", how=None, want_zero=False):
    e = exact(expr); nops = max(1, expr.count("+") + expr.count("-") + expr.count("*") + expr.count("/"))
    tol = 4 * EPS * magn(expr) * nops
    exp = {"num": float(e), "tol": tol}
    if want_zero: exp = {"exact": 0}
    elif tol < 5e-12 and abs(e) < 1e15 and (e == 0 or abs(e) >= Fr(1, 10**6)): exp["display"] = fmtnum(e)
    if e != 0 and not want_zero and abs(e) > 2 * tol: exp["nonzero"] = True
    add(("=" if ctx == "sheet" else "") + expr, ctx, exp, how or ("exact decimal arithmetic (Python Fraction): %s; tolerance %.3g = 4 ulp x operand sizes x operations (IEEE in order)" % (str(e) if e.denominator < 10**12 else float(e), tol)))
# ---------- A: + and - ----------
hand = ["12.50+7.25-3.10", "199.99-0.99", "1000-999.99", "0.1+0.2", "0.1+0.2+0.3", "19.99*3", "100-33.33-33.33-33.34",
        "-5+3", "-5-3", "5-(-3)", "-12.75+12.75", "250000.50-249999.25", "1234567.89-1234567.88", "987654321.12-987654321.11",
        "99999999999.99-99999999999.98", "1500000000000-1499999999999", "123456789012-123456789000", "45000000000.5-45000000000",
        "2.50-1.25-1.25", "3.3-1.1-2.2", "1.15+2.35-3.5", "0.7-0.4-0.3", "10.10-10", "100.01-100", "1000000.01-1000000",
        "0.05+0.05+0.05-0.15", "4.35-4.34", "-0.01-0.02", "-1234.56+1234.55", "8.95+12.40+3.65", "1999.95+0.05",
        "75000*0.075", "1250*1.2-1250", "80*12.5/100", "59.99*0.2", "200-200*0.15", "45.50+45.50*0.08", "1000*1.05*1.05-1000",
        "33.33*3", "1/3+1/3+1/3", "2/3-1/3-1/3", "7.1-7", "1.0000001-1", "1.00000000001-1", "50.000000000001-50",
        "9007199254740-9007199254739", "500000000000.25-500000000000", "0.000001-0.0000009", "3600*24*365-31536000",
        "1E15-999999999999999", "123456789.123-123456789.122", "72.5-72.49", "0.3-0.1", "1.4-1.3", "100+0.1-100", "1E10+0.5-1E10",
        "-0.1-0.2+0.3", "6.02E23-6.01E23", "1.5E-10-1.4E-10", "2.675*100-267.5+1"]
for h in hand: arith(h)
for h in ["0.1+0.2-0.3", "0.3-0.1-0.2", "1.1-1-0.1", "0.7+0.1-0.8", "4.35*100-435", "1.15*3-3.45", "0.1*3-0.3", "(0.1+0.2)*10-3",
          "0.6-0.2-0.4", "1.2-0.4-0.8", "12.3-4.1-8.2", "8.2-4.1-4.1", "0.15+0.15-0.3", "3*1.1-3.3", "0.57*100-57"]:
    arith(h, want_zero=True, how="exact decimal result 0; IEEE leaves only noise at the 16th-17th digit, which the change promises to show as 0")
rnd = random.Random(1264)
for i in range(45):
    a = rnd.randint(1, 10**rnd.randint(2, 9)) / 100; b = rnd.randint(1, 10**rnd.randint(2, 7)) / 100
    op = rnd.choice(["+", "-"]); s = "%.2f%s%.2f" % (a, op, b)
    if rnd.random() < 0.4: s += "%s%.2f" % (rnd.choice(["+", "-"]), rnd.randint(1, 99999) / 100)
    if rnd.random() < 0.2: s = "-" + s
    arith(s)
for i in range(20):   # a+b-c with c=a+b: must show 0 exactly (dust, two places, below a billion)
    a = rnd.randint(1, 10**8) / 100; b = rnd.randint(1, 10**8) / 100; c = Fr("%.2f" % a) + Fr("%.2f" % b)
    arith("%.2f+%.2f-%s" % (a, b, format(D(c.numerator) / D(c.denominator), "f")), want_zero=True, how="a + b - (a+b) with two-place amounts: exactly 0 (noise only)")
for i in range(15):   # big near-equal pairs: real differences
    base = rnd.randint(10**9, 10**13); d = rnd.randint(1, 999)
    arith("%d-%d" % (base + d, base))
    arith("%d.%02d-%d" % (base // 1000, d % 100, base // 1000))
# sheet arithmetic on cells
add("=G5-G4", "sheet", {"exact": 1}, "G5 = 1000000000001, G4 = 1000000000000: 1")
add("=G1+G2-G3", "sheet", {"exact": 0}, "0.1+0.2-0.3: noise, 0")
add("=E2-E1-C1*2", "sheet", {"num": 79.0, "tol": 1e-12}, "200-100-21 = 79")
add("=C1+C2+C5", "sheet", {"num": 26.0, "tol": 1e-12}, "10.5+20.25-4.75 = 26")
add("=H1-H2", "sheet", {"num": 0.01, "tol": 1e-9, "nonzero": True, "display": "0.01"}, "H1 = 1234567.89, H2 = 1234567.88: 0.01")
add("=H3-H4", "sheet", {"exact": 1}, "H3 = 25000000000001, H4 = 25000000000000: 1")
# ---------- B: FLOOR, CEIL, CEILING, MROUND ----------
import itertools
def fl(x, s, f):
    q = Fr(x) / Fr(s); return (math.floor(q) if f == "F" else math.ceil(q)) * Fr(s)
steps = ["0.05", "0.1", "0.25", "0.5", "1", "5", "10", "0.01", "0.2", "0.001", "100", "0.3"]
xs = ["7.33", "12.5", "0.7", "0.3", "2.675", "19.99", "1234567.89", "98765432.15", "0.06", "45.678", "1000000000.75", "600000000.6",
      "3.3", "1.1", "250.125", "7", "0.9", "99.95"]
for i in range(60):
    x = rnd.choice(xs); s = rnd.choice(steps); neg = rnd.random() < 0.3
    fn = rnd.choice(["FLOOR", "CEIL", "CEILING", "FLOOR"])
    ctx = rnd.choice(["chat", "sheet"])
    if fn == "CEIL" and ctx == "sheet": fn = "CEILING"
    if fn == "CEILING" and ctx == "chat": fn = "CEIL"
    X = ("-" + x) if neg else x; S = ("-" + s) if (neg and rnd.random() < 0.5) else s
    if Fr(X) > 0 and Fr(S) < 0: continue
    v = fl(X, S, "F" if fn == "FLOOR" else "C")
    ev = float(v)
    add(("=" if ctx == "sheet" else "") + "%s(%s,%s)" % (fn, X, S), ctx, {"num": ev, "tol": 1e-14 * max(1, abs(ev)), "display": fmtnum(v)},
        "exact: %s(%s/%s) x %s = %s (Python Fraction on the decimals as typed; Excel's sign rules: negative x with positive step goes down, both negative go toward zero, from memory of Excel's examples FLOOR(-2.5,-2)=-2)" % ("floor" if fn == "FLOOR" else "ceil", X, S, S, v))
for x in ["5.7", "-5.2", "1000000000.75", "123456789.9", "2.0000000001", "-0.5", "0.999999", "99999.99999"]:
    for fn, f in [("FLOOR", math.floor), ("CEIL", math.ceil)]:
        v = f(Fr(x)); add("%s(%s)" % (fn, x), "chat", {"exact": float(v)}, "%s of %s = %s" % (fn.lower(), x, v))
add("FLOOR(2.5,-2)", "chat", {"err": "ANY"}, "positive number, negative step: Excel #NUM!")
add("=FLOOR(2.5,-2)", "sheet", {"err": "#NUM!"}, "Excel #NUM! (positive number, negative significance)")
add("=FLOOR(5,0)", "sheet", {"err": "#DIV/0!"}, "Excel FLOOR(x,0) is #DIV/0! (from memory)", kind="memory")
add("=FLOOR(0,0)", "sheet", {"exact": 0}, "Excel FLOOR(0,0) is 0 (from memory)", kind="memory")
for x, m in [("10", "3"), ("-10", "-3"), ("1.3", "0.2"), ("7.4", "0.5"), ("123.456", "0.05"), ("88", "25"), ("0.37", "0.1"), ("2.2", "0.3"), ("1234.567", "0.01"), ("-7.8", "-0.5")]:
    q = Fr(x) / Fr(m); n = math.floor(abs(q) + Fr(1, 2)) * (1 if q > 0 else -1); v = n * Fr(m)
    add("=MROUND(%s,%s)" % (x, m), "sheet", {"num": float(v), "tol": 1e-12 * max(1, abs(float(v))), "display": fmtnum(v)}, "nearest multiple, no tie: %s" % v)
add("=MROUND(5,-2)", "sheet", {"err": "#NUM!"}, "signs differ: Excel #NUM!")
# ---------- C: ROUND ----------
def rd(x, d):
    q = D(1).scaleb(-d)
    return D(x).quantize(q, rounding=ROUND_HALF_UP) if d >= 0 else (D(x).scaleb(d).quantize(D(1), rounding=ROUND_HALF_UP)).scaleb(-d)
rx = ["3.14159", "2.345", "1.005", "-1.005", "2.675", "1234.5678", "-2.5", "0.125", "1419.675", "99.995", "0.0049", "-0.0051", "12.3456", "8.5", "-8.5", "1E-5", "45.6789", "1000000.555", "0.285", "-123.4567"]
for x in rx:
    for d in [0, 1, 2, 3, 4]:
        v = rd(x, d); ctx = "sheet" if (len(cases) % 3 == 0) else "chat"
        add(("=" if ctx == "sheet" else "") + "ROUND(%s,%d)" % (x, d), ctx, {"num": float(v), "tol": 1e-14 * max(1, abs(float(v)))},
            "Decimal ROUND_HALF_UP of %s as typed to %d places = %s (Excel rounds the typed decimal half away from zero)" % (x, d, v))
for x, d in [("1234.5678", -1), ("1234.5678", -2), ("-1250", -2), ("15", -1), ("-15", -1)]:
    v = rd(x, d); add("ROUND(%s,%d)" % (x, d), "chat", {"num": float(v), "tol": 1e-9}, "to the %d place: %s" % (-d, v))
for e, d in [("10/3", 2), ("2/3", 4), ("1234.5*1.15", 2), ("19.99*0.075", 2), ("100/7", 3), ("-10/3", 1)]:
    v = (D(exact(e).numerator) / D(exact(e).denominator)).quantize(D(1).scaleb(-d), rounding=ROUND_HALF_UP)
    add("ROUND(%s,%d)" % (e, d), "chat", {"num": float(v), "tol": 1e-12 * max(1, abs(float(v)))}, "exact value of %s rounded half up to %d places = %s" % (e, d, v))
for x in ["1E307", "-1E300", "9.99E307", "1E200"]:
    add("ROUND(%s,2)" % x, "chat", {"num": float(x), "tol": 0}, "a whole number to 2 places is itself")
# where |x|*10^d is between 1e15 and 2^53 and x has digits past the place: the answer must have no more than d places
for e, d in [("1E11/3", 5), ("100000000000000/7", 2), ("1000000000000/7", 4), ("1234567/7", 10), ("50000000000000/3", 2)]:
    v = (D(exact(e).numerator) / D(exact(e).denominator)).quantize(D(1).scaleb(-d), rounding=ROUND_HALF_UP)
    v15 = float(format(float(v), ".15g")); tl = max(float(D(1).scaleb(-d)) * 0.51, abs(v15 - float(v)) * 1.01)
    add("ROUND(%s,%d)" % (e, d), "chat", {"num": float(v), "tol": tl, "places": d},
        "decimal value of %s to %d places is %s; Excel shows 15 significant digits (1.24.63 gave that); the result must not carry more than %d places" % (e, d, v, d))
    add("=ROUND(%s,%d)" % (e, d), "sheet", {"num": float(v), "tol": tl, "places": d}, "as in Chat (either the decimal answer or Excel's 15 significant digits is taken; more places than asked is not)")
# ---------- D: IFERROR / IF scalars (Chat and sheet) ----------
D_ = [("IFERROR(SQRT(-9),0)", {"exact": 0}), ("IFERROR(ASIN(2),9)", {"exact": 9}), ("IFERROR(LOG(0),9)", {"exact": 9}),
      ("IFERROR(EXP(1000),9)", {"exact": 9}), ("IFERROR(-10^400,9)", {"exact": 9}), ("IFERROR(FACT(-1),9)", {"exact": 9}),
      ("IFERROR(0^-1,9)", {"exact": 9}), ("IFERROR((-8)^(1/3),9)", {"exact": 9}), ("IFERROR(1/(10^400),5)", {"exact": 5}),
      ("IFERROR(LN(-1),\"none\")", {"text": "none"}), ("IFERROR(10/4,0)", {"exact": 2.5}), ("IFERROR(\"abc\",0)", {"text": "abc"}),
      ("IFERROR(1/0,\"div\")", {"text": "div"}), ("IFERROR(IFERROR(1/0,SQRT(-1)),3)", {"exact": 3}), ("IFERROR(5-5,1)", {"exact": 0}),
      ("IF(IFERROR(SQRT(-1),-1)<0,\"neg\",\"pos\")", {"text": "neg"}), ("IFERROR(SQRT(-1),1/0)", {"err": "ANY"}),
      ("IF(2>1,\"yes\",\"no\")", {"text": "yes"}), ("IF(0.1+0.2=0.3,1,0)", {"exact": 1}), ("IF(1>2,1/0,7)", {"exact": 7}),
      ("IF(3,10,20)", {"exact": 10}), ("IF(0,10)", {"exact": 0}), ("IF(1>0,IF(2>3,1,2),3)", {"exact": 2}),
      ("IFERROR(1E308*10-1E308*10,4)", {"exact": 4}), ("IFERROR(SQRT(-1)*0,4)", {"exact": 4}), ("IFERROR(ROUND(SQRT(-1),2),4)", {"exact": 4}),
      ("IFERROR(10^308,1)", {"num": 1e308, "tol": 1e293}), ("IFERROR(-0.5,1)", {"exact": -0.5}), ("IFERROR(1E-320,1)", {"num": 1e-320, "tol": 1e-322}),
      ("IFERROR(1000000000001-1000000000000,0)", {"exact": 1}), ("IFERROR(FLOOR(7.5,0),2)", {"exact": 2}), ("IF(SQRT(-1)>0,1,2)", {"err": "ANY"}),
      ("SQRT(-4)+1", {"err": "ANY"}), ("10^400-10^400", {"err": "ANY"})]
for e, x in D_:
    for ctx in ["chat", "sheet"]:
        add(("=" if ctx == "sheet" else "") + e, ctx, x, "Excel: SQRT/LN/LOG of out-of-range, overflow, FACT(-1), 0^-1, (-8)^(1/3) are #NUM! (or #DIV/0!), an error inside a sum stays an error, IFERROR gives its second value; IF of a number is TRUE when not 0 (from memory of Excel, plain arithmetic otherwise)")
add("=IFNA(SQRT(-1),0)", "sheet", {"err": "#NUM!"}, "IFNA catches only #N/A; SQRT(-1) is #NUM!")
add("=IFNA(A4,0)", "sheet", {"exact": 0}, "A4 is #N/A")
# ---------- E: sheet ranges ----------
E = [("=SUM(IFERROR(A1:A5,0))", {"exact": 18}, "3,#DIV/0!->0,5,#N/A->0,10: 18"),
     ("=SUM(IFERROR(F1:F5,0))", {"exact": 7}, "#NUM!,#VALUE!,#NAME?,#REF! each 0, F5 7: 7"),
     ("=AVERAGE(IFERROR(F1:F5,0))", {"num": 1.4, "tol": 1e-12}, "{0,0,0,0,7}: 7/5"),
     ("=COUNT(IFERROR(A1:A5,\"\"))", {"exact": 3}, "errors become text \"\": numbers 3,5,10: 3"),
     ("=SUM(IFERROR(1/A1:A5,0))", {"num": 1/3 + 1/5 + 1/10, "tol": 1e-12}, "1/3+0+1/5+0+1/10"),
     ("=SUM(IFERROR(A1:A5*2,0))", {"exact": 36}, "6+0+10+0+20"),
     ("=SUMPRODUCT(IFERROR(A1:A5,0),B1:B5)", {"exact": 13}, "{3,0,5,0,10}.{1,0,1,0,1} = 18-? 3+5+10=18? no: 3*1+0*0+5*1+0*0+10*1=18", "fix"),
     ("=SUM(IF(B1:B5=1,A1:A5))", {"exact": 18}, "B=1 rows 1,3,5: 3+5+10 = 18; errors not chosen"),
     ("=SUM(IF(B1:B5=0,A1:A5))", {"err": "#DIV/0!"}, "rows 2 and 4 chosen: the first chosen error #DIV/0!"),
     ("=SUM(IF(B1:B5=1,A1:A5,0))", {"exact": 18}, "18"),
     ("=MAX(IF(B1:B5=1,A1:A5))", {"exact": 10}, "max of 3,5,10"),
     ("=MIN(IF(B1:B5=1,A1:A5))", {"exact": 3}, "3"),
     ("=AVERAGE(IF(B1:B5=1,A1:A5))", {"num": 6.0, "tol": 1e-12}, "(3+5+10)/3 = 6; FALSE passed over"),
     ("=COUNT(IF(B1:B5=1,A1:A5))", {"exact": 3}, "3 numbers chosen"),
     ("=SUM(IF(ISNUMBER(A1:A5),A1:A5))", {"exact": 18}, "18"),
     ("=SUM(IF(ISERROR(A1:A5),0,A1:A5))", {"exact": 18}, "18"),
     ("=SUM(IF(ISNA(A1:A5),0,A1:A5))", {"err": "#DIV/0!"}, "A2's #DIV/0! is not #N/A: chosen, so the sum is #DIV/0!"),
     ("=SUM(IFNA(A1:A5,0))", {"err": "#DIV/0!"}, "IFNA leaves #DIV/0!: #DIV/0! (Excel, from memory)", "memory"),
     ("=SUM(IF(D1:D5=\"North\",E1:E5))", {"exact": 900}, "100+300+500"),
     ("=SUM(IF(D1:D5=\"North\",A1:A5))", {"exact": 18}, "rows 1,3,5: 3+5+10"),
     ("=SUM(IF(D1:D5=\"South\",A1:A5,0))", {"err": "#DIV/0!"}, "row 2 chosen: #DIV/0!"),
     ("=SUM(IF(D1:D5<>\"North\",IFERROR(A1:A5,0)))", {"exact": 0}, "rows 2,4 chosen, each error made 0: 0"),
     ("=SUMPRODUCT(IF(D1:D5=\"North\",1,0),E1:E5)", {"exact": 900}, "900"),
     ("=SUMPRODUCT((D1:D5=\"North\")*IFERROR(A1:A5,0))", {"exact": 18}, "3+5+10"),
     ("=SUM(IF(E1:E5>250,E1:E5,0))", {"exact": 1200}, "300+400+500"),
     ("=SUM(IF(E1:E5>250,1,0))", {"exact": 3}, "3"),
     ("=SUM(IF(A1:A5>4,1,0))", {"err": "#DIV/0!"}, "the condition's own error in row 2 is the cell's: #DIV/0!"),
     ("=SUM(IF(IFERROR(A1:A5,0)>4,1,0))", {"exact": 2}, "5 and 10: 2"),
     ("=SUM(IF(TRUE,A1:A3))", {"err": "#DIV/0!"}, "the whole range chosen: #DIV/0!"),
     ("=SUM(IF(FALSE,0,A1:A3))", {"err": "#DIV/0!"}, "the whole range chosen: #DIV/0!"),
     ("=SUM(IF(TRUE,E1:E5))", {"exact": 1500}, "1500"),
     ("=SUM(IF(B2=0,E1:E3,A1:A3))", {"exact": 600}, "B2 = 0 so E1:E3: 600"),
     ("=SUM(IF(B2=1,E1:E3,A1:A3))", {"err": "#DIV/0!"}, "A1:A3 chosen: #DIV/0!"),
     ("=SUM(IFERROR(1/0,E1:E3))", {"exact": 600}, "600"),
     ("=SUM(IFERROR(E1:E5,0))", {"exact": 1500}, "no errors: 1500"),
     ("=SUM(IFERROR(C1:C5,0))", {"num": 26.0, "tol": 1e-12}, "text and blank are not errors; SUM passes over them: 26"),
     ("=SUM(IF(C1:C5=\"\",1,0))", {"exact": 1}, "C4 blank: 1"),
     ("=SUM(IF(ISNUMBER(C1:C5),C1:C5))", {"num": 26.0, "tol": 1e-12}, "26"),
     ("=SUM(IF(ISTEXT(C1:C5),1,0))", {"exact": 1}, "apple: 1"),
     ("=IFERROR(A2,9)", {"exact": 9}, "9"), ("=IFERROR(A4,\"na\")", {"text": "na"}, "na"),
     ("=IFERROR(F1,0)", {"exact": 0}, "0"), ("=IFERROR(F2,0)", {"exact": 0}, "0"), ("=IFERROR(F3,0)", {"exact": 0}, "0"),
     ("=IFERROR(F4,0)", {"exact": 0}, "0"), ("=IFERROR(F5,0)", {"exact": 7}, "7"),
     ("=IFERROR(A2+1,9)", {"exact": 9}, "9"), ("=IFERROR(A1/B2,0)", {"exact": 0}, "3/0: 0"),
     ("=IF(A2>0,1,2)", {"err": "#DIV/0!"}, "the condition is an error"), ("=IF(A2=0,1,2)", {"err": "#DIV/0!"}, "the same"),
     ("=IF(A1>2,\"big\",\"small\")", {"text": "big"}, "3>2"), ("=IF(F5>0,F1,0)", {"err": "#NUM!"}, "chooses F1"),
     ("=IF(F5<0,F1,0)", {"exact": 0}, "chooses 0"), ("=IF(B2,A2,A1)", {"exact": 3}, "B2 = 0 chooses A1"),
     ("=IF(B1,A2,A1)", {"err": "#DIV/0!"}, "B1 = 1 chooses A2"), ("=IF(C4=\"\",\"blank\",\"x\")", {"text": "blank"}, "blank"),
     ("=IF(ISERROR(A2),\"e\",\"ok\")", {"text": "e"}, "e"), ("=IF(ISERROR(A1),\"e\",\"ok\")", {"text": "ok"}, "ok"),
     ("=IFERROR(VLOOKUP(\"West\",D1:E5,2,FALSE),0)", {"exact": 0}, "not found: 0"),
     ("=IFERROR(VLOOKUP(\"East\",D1:E5,2,FALSE),0)", {"exact": 400}, "400"),
     ("=IFERROR(INDEX(E1:E5,9),-1)", {"exact": -1}, "#REF!: -1"), ("=IFERROR(MATCH(250,E1:E5,0),0)", {"exact": 0}, "#N/A: 0"),
     ("=IFERROR(SUM(A1:A5),-1)", {"exact": -1}, "SUM is #DIV/0!: -1"), ("=IFERROR(AVERAGE(E1:E5),-1)", {"exact": 300}, "300"),
     ("=SUM(E1:E5)-SUM(IF(B1:B5=1,E1:E5))", {"exact": 600}, "1500-900"),
     ("=SUM(IF(H1:H2>1000000,H1:H2-1234567,0))", {"num": 1.77, "tol": 1e-8}, "0.89+0.88 = 1.77"),
     ("=SUM(G1:G3)-0.6", {"num": 0.0, "tol": 1e-15}, "SUM is plain IEEE 0.6000000000000001 (unchanged); minus 0.6 is noise at 15 digits: 0"),
     ("=SUM(1E16,1,-1E16)", {"exact": 0}, "plain IEEE in order (held as 1.24.63)"),
     ("=MOD(0.3,0.1)", {"exact": 0.09999999999999998}, "held as 1.24.63"),
     ("=QUOTIENT(7,2)", {"exact": 3}, "3"),
     ("=SUM(IF(B1:B5,IFERROR(1/A1:A5,0),0))", {"num": 1/3 + 1/5 + 1/10, "tol": 1e-12}, "rows 1,3,5"),
     ("=SUMPRODUCT(IFERROR(A1:A5,0)*B1:B5)", {"exact": 18}, "3+5+10"),
     ("=IFERROR(SUM(IF(B1:B5=0,A1:A5)),-1)", {"exact": -1}, "inner is #DIV/0!: -1"),
     ("=ROUND(SUM(IFERROR(1/A1:A5,0)),4)", {"num": 0.6333, "tol": 1e-12}, "0.63333.. to 4 places"),
     ("=IFERROR(ROUND(A2,2),0)", {"exact": 0}, "0")]
for row in E:
    inp, x, how = row[0], row[1], row[2]; kind = row[3] if len(row) > 3 else "right"
    if kind == "fix": x = {"exact": 18}; how = "{3,0,5,0,10} x {1,0,1,0,1}: 3+5+10 = 18"; kind = "right"
    add(inp, "sheet", x, how + " (Excel array evaluation, from memory: an IF/IFERROR of a range works per cell, a chosen error is the aggregate's error)", kind=kind)
for inp, x, how in [("=SUMPRODUCT(--ISERROR(A1:A5))", {"exact": 2}, "ISERROR of each cell: {0,1,0,1,0}: 2"),
    ("=SUM(IF(ISERROR(1/A1:A5),0,1/A1:A5))", {"num": 1/3 + 1/5 + 1/10, "tol": 1e-12}, "1/3+1/5+1/10"),
    ("=SUM(IF(ISERR(A1:A5),0,A1:A5))", {"err": "#N/A"}, "ISERR is FALSE for #N/A, so A4's #N/A is chosen: #N/A"),
    ("=SUM(IF(ISNA(A1:A5),0,1))", {"exact": 4}, "one #N/A: 4")]:
    add(inp, "sheet", x, how + " (Excel's IS functions over a range give one answer per cell in an array formula; from memory)")
# whole-column use (timing)
add("=SUM(IFERROR(A:A,0))", "sheet", {"exact": 18}, "whole column A: 18", kind="right")
add("=SUM(IF(B:B=1,E:E))", "sheet", {"exact": 900}, "whole columns: 900", kind="right")
# ---------- faults found ----------
REG = "REGRESSION of 1.24.64 (1.24.63 gave 0): "
for e in ["8.95-8.21-0.74", "1000-999.99-0.01", "5.15-5.02-0.13", "73.57-66.33-7.24", "761.84-843.03+81.19", "9301.21-9966.94+665.73",
          "53262.48-61830.81+8568.33", "8.01-7.91-0.10", "89.38-79.81-9.57", "576.90-530.57-46.33", "10588.56-9631.36-957.20",
          "42772.74-35687.41-7085.33"]:
    for ctx in ["chat", "sheet"]:
        add(("=" if ctx == "sheet" else "") + e, ctx, {"exact": 0}, REG + "exact decimal result 0 (Python Fraction); the change promises float dust shows 0, and 1.24.63 showed 0. The first difference leaves an error of the size of its operands (8.95-8.21 = 0.7399999999999984), which the 15-digit test of the last subtraction does not see as noise, so a person sees -1.55431223448e-15 (Excel may show the same, from memory, not read)", kind="fault", since="1.24.64")
for c in cases:
    if c["input"].lstrip("=").startswith("ROUND(") and "places" in c["expected"] and c["input"].lstrip("=") not in ("ROUND(1234567/7,10)",):
        c["kind"] = "fault"; c["since"] = "1.24.64"; c["how_derived"] = "REGRESSION of 1.24.64 (1.24.63 gave Excel's 15 digits): " + c["how_derived"] + ". The new early return (|x|*10^d >= 1e15 gives x) hands back x unrounded when x still has digits past the place (only from 2^53 up is every double whole)"
    if c["input"] in ("=SUM(IF(ISERROR(A1:A5),0,A1:A5))", "=SUMPRODUCT(--ISERROR(A1:A5))", "=SUM(IF(ISERROR(1/A1:A5),0,1/A1:A5))", "=SUM(IF(ISERR(A1:A5),0,A1:A5))", "=SUM(IF(ISNA(A1:A5),0,1))"):
        c["kind"] = "fault"; c["since"] = "1.24.63 and before"; c["how_derived"] = "PRE-EXISTING (same on 1.24.63): ISERROR/ISERR/ISNA of a range give one answer for the whole range, so the classic idiom fails. " + c["how_derived"]
    if c["input"] == "=SUM(IF(B:B=1,E:E))":
        c["kind"] = "fault"; c["since"] = "1.24.63 and before"; c["how_derived"] = "PRE-EXISTING (same on 1.24.63): whole columns in IF's condition give #ERR while B1:B2000 gives 900. " + c["how_derived"]
for e, v, how in [("FLOOR(1E20,3)", 1e20, "the largest multiple of 3 not above 1E20 is 99999999999999999999, whose nearest double is 1E20; 1.24.64 gives 99999999999999900000 (1.24.63 gave 1E20). Beyond 15 digits, where Excel itself keeps only 15: listed apart"),
                  ("FLOOR(9007199254740991,1)", 9007199254740991.0, "a whole number is its own floor; both versions give 9007199254740990 (16 digits, beyond Excel's 15): listed apart")]:
    add(e, "chat", {"exact": v}, how, kind="edge")
json.dump(cases, open("/home/claude/lantern_office_suite/tests/fixtures/review_1264_formula/cases.json", "w"), indent=1)
print(len(cases))
