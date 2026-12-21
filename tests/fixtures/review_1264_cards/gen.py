# gen.py -- the reviewer's inputs and expected values for the five calculation cards of 1.24.64 (review of 2026-12-20).
# Expected values are worked here, in Python, apart from Lantern: Fractions for sums and Bayes, integer arithmetic for
# votes, the haversine for distances, and for SKY the day-length model the tile states (declination 23.44 sin(2 pi
# (N-81)/365), cos H = -tan(lat) tan(decl)), since only the clock it shows is under review.
#   python3 tests/fixtures/review_1264_cards/gen.py      writes sky.json, earth_scale.json, earth_dist.json,
#                                                         community.json, mind.json, resistors.json beside it
import json, math, os, random, datetime
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__))
def jsround(x): return math.floor(x + 0.5)          # Math.round
def dump(name, how, cases):
    with open(os.path.join(HERE, name), "w") as f:
        f.write('{"how_derived": ' + json.dumps(how) + ',\n"cases": [\n')
        f.write(",\n".join(json.dumps(c, separators=(",", ":")) for c in cases))
        f.write("\n]}\n")
    print(name, len(cases))

# ---------- SKY ----------
def sky_case(lat, ds):
    y, m, d = map(int, ds.split("-")); N = datetime.date(y, m, d).timetuple().tm_yday
    decl = 23.44 * math.sin(2 * math.pi / 365 * (N - 81))
    cosH = -math.tan(lat * math.pi / 180) * math.tan(decl * math.pi / 180)
    if cosH >= 1: return {"kind": "night"}
    if cosH <= -1: return {"kind": "day"}
    hours = 24 * math.acos(cosH) / math.pi
    rise, sett = 12 - hours / 2, 12 + hours / 2
    e = {"kind": "times"}
    unsure = False
    for key, t in (("rise", rise), ("set", sett)):
        x = t * 60; fr = x - math.floor(x)
        if abs(fr - 0.5) < 1e-7: unsure = True
        mm = jsround(x); e[key] = "%02d:%02d" % (mm // 60, mm % 60)
    if abs(hours * 10 - math.floor(hours * 10) - 0.5) < 1e-7: unsure = True
    e["hours"] = jsround(hours * 10) / 10
    if unsure: e["unsure"] = True
    return e
cases = []
start = datetime.date(2026, 1, 1)
days = [(start + datetime.timedelta(i)).isoformat() for i in range(365)]
for lat in list(range(-89, 90, 8)) + [-90, 90, 0.5, -0.5]:
    for ds in days: cases.append({"input": {"lat": lat, "date": ds}, "expected": sky_case(lat, ds)})
# the band where the day nearly closes or nearly fills (near the polar circles, near the solstices)
band = [x / 4 for x in range(256, 281)]
near = [d for d in days if d[5:7] in ("06", "12")]
for lat in band:
    for s in (1, -1):
        for ds in near: cases.append({"input": {"lat": s * lat, "date": ds}, "expected": sky_case(s * lat, ds)})
dump("sky.json", "Python, the tile's own day-length model; a clock is the rise or set in hours times 60, rounded once (Math.round), split into hh:mm. 'unsure' when a value sits within 1e-7 of a rounding half (float noise between Python and V8 could tip it).", cases)

# ---------- EARTH: map scale ----------
def unit_of(cm): return "cm" if cm < 100 else "m" if cm < 100000 else "km"
scales = [1, 2, 5, 10, 20, 25, 50, 75, 100, 200, 250, 500, 1000, 1250, 2000, 2500, 5000, 10000, 20000, 24000, 25000, 50000, 62500, 63360, 100000, 250000, 500000, 1000000, 2500000, 5000000, 10000000, 100000000]
maps = ["0.01", "0.05", "0.1", "0.25", "0.4", "0.5", "1", "1.234", "2", "2.5", "3", "5", "7.5", "10", "12.5", "20", "33.3", "50", "99.9", "100", "250", "500", "999", "1000"]
cases = []
for s in scales:
    for m in maps:
        cm = F(m) * s
        cases.append({"input": {"scale": str(s), "map": m}, "expected": {"cm": float(cm), "unit": unit_of(cm), "per_cm": s, "per_unit": unit_of(s)}})
# boundaries: true distances just under a unit's top
for s, m in (("1", "99.96"), ("1", "99.94"), ("1", "99.996"), ("100", "999.6"), ("1000", "99.96"), ("1", "99999.4"), ("1", "99996"), ("10", "9999.96"), ("100000", "0.001"), ("3", "33.3333")):
    cm = F(m) * int(s)
    cases.append({"input": {"scale": s, "map": m}, "expected": {"cm": float(cm), "unit": unit_of(cm), "per_cm": int(s), "per_unit": unit_of(int(s)), "boundary": True}})
for s, m in (("0", "5"), ("-50", "2"), ("50", "0"), ("50", "-1"), ("", "3"), ("abc", "3"), ("50", "x"), ("", "")):
    cases.append({"input": {"scale": s, "map": m}, "expected": {"prompt": True}})
dump("earth_scale.json", "Python Fractions: true ground distance = map cm x scale; the fitting unit is cm under 100 cm, m under 100,000 cm, km above (the order's stated rule). A shown distance passes within 0.5% in the unit it names, with at most 4 significant digits.", cases)

# ---------- EARTH: distances ----------
def hav(a1, o1, a2, o2):
    r = math.pi / 180
    h = math.sin((a2 - a1) * r / 2) ** 2 + math.cos(a1 * r) * math.cos(a2 * r) * math.sin((o2 - o1) * r / 2) ** 2
    h = min(1.0, max(0.0, h))
    return 6371 * 2 * math.asin(math.sqrt(h))
def vec_dist(a1, o1, a2, o2):   # a second way: the angle between unit vectors (atan2 of cross and dot), for antipodes
    r = math.pi / 180
    def v(a, o): return (math.cos(a * r) * math.cos(o * r), math.cos(a * r) * math.sin(o * r), math.sin(a * r))
    p, q = v(a1, o1), v(a2, o2)
    c = (p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0])
    return 6371 * math.atan2(math.sqrt(sum(x * x for x in c)), sum(p[i] * q[i] for i in range(3)))
random.seed(1264)
cases = []
def add(a1, o1, a2, o2, note=None):
    k1, k2 = hav(a1, o1, a2, o2), vec_dist(a1, o1, a2, o2)
    e = {"km": round(k1, 3), "km_vector": round(k2, 3)}
    if note: e["note"] = note
    cases.append({"input": [a1, o1, a2, o2], "expected": e})
for i in range(300):
    add(round(random.uniform(-90, 90), 4), round(random.uniform(-180, 180), 4), round(random.uniform(-90, 90), 4), round(random.uniform(-180, 180), 4))
for i in range(40):   # antipodes, many near the poles
    a = round(random.choice([random.uniform(-90, 90), random.uniform(80, 90), -random.uniform(80, 90)]), 3); o = round(random.uniform(-180, 180), 3)
    add(a, o, -a, o + 180 if o <= 0 else o - 180, "antipode")
for a, o in ((0, 0), (51.5, -0.12), (90, 0), (-90, 45), (-33.9, 151.2)): add(a, o, a, o, "same point")
add(0, 170, 0, -170, "across the date line"); add(0, 200, 0, -160, "longitude beyond 180 is the same meridian")
add(10, 540, 10, 180, "540 is 180"); add(0, -190, 0, 170, "-190 is 170")
add(90, 0, 90, 123, "both at the north pole"); add(90, 0, -90, 0, "pole to pole"); add(-90, 10, 0, 77, "south pole to equator")
add(90, 0, 0, 0, "north pole to equator"); add(89.99999, 0, -89.99999, 180, "near-polar antipode")
cases.append({"input": [100, 0, 0, 0], "expected": {"refuse": True}})
cases.append({"input": [0, 0, -90.5, 0], "expected": {"refuse": True}})
cases.append({"input": [90.0001, 0, 0, 0], "expected": {"refuse": True}})
cases.append({"input": [-91, 10, 91, 10], "expected": {"refuse": True}})
dump("earth_dist.json", "Python haversine with R = 6371 km (the module's), h clamped to [0,1], and a second way (angle between unit vectors by atan2) that agrees within 1 m; shown km must be within 0.06 of it (1 decimal shown), miles within 0.1% of km/1.609344.", cases)

# ---------- COMMUNITY ----------
QOPT = ["half", "third", "two3"]; POPT = ["simple", "two3", "unan"]
def cdiv(a, b): return -(-a // b)
def comm(n, qo, po, p):
    if n <= 0: return {"prompt": True}
    q = {"half": n // 2 + 1, "third": cdiv(n, 3), "two3": cdiv(2 * n, 3)}[qo]
    q = max(q, 1)
    e = {"q": q}
    if p is not None and p > n: e["over"] = True; return e
    if p is not None: e["met"] = p >= q
    base = p if (p is not None and p > 0) else n
    e["base"] = base
    e["need"] = {"simple": base // 2 + 1, "two3": cdiv(2 * base, 3), "unan": base}[po]
    return e
cases = []
for n in range(0, 31):
    for qi, qo in enumerate(QOPT):
        for pi, po in enumerate(POPT):
            for p in [None] + list(range(0, n + 3)):
                cases.append({"input": {"members": str(n), "quorum": qo, "pass": po, "present": "" if p is None else str(p)}, "expected": comm(n, qo, po, p)})
for n in range(31, 501):
    for qo in QOPT:
        cases.append({"input": {"members": str(n), "quorum": qo, "pass": POPT[n % 3], "present": ""}, "expected": comm(n, qo, POPT[n % 3], None)})
    for qi, qo in enumerate(QOPT):
        if qi != n % 3: continue
        po = POPT[(n // 3) % 3]
        q = comm(n, qo, po, None)["q"]
        for p in sorted(set([None, 0, 1, q - 1, q, q + 1, n - 1, n, n + 1, n + 2]) - {-1}, key=lambda x: -1 if x is None else x):
            cases.append({"input": {"members": str(n), "quorum": qo, "pass": po, "present": "" if p is None else str(p)}, "expected": comm(n, qo, po, p)})
for m, note in (("", "empty"), ("-5", "negative"), ("abc", "text"), ("0", "zero")):
    cases.append({"input": {"members": m, "quorum": "third", "pass": "simple", "present": ""}, "expected": {"prompt": True}, "note": note})
cases.append({"input": {"members": "7.5", "quorum": "third", "pass": "simple", "present": ""}, "expected": {"note_only": "a decimal number of members: read as 7 without a word (unchanged from 1.24.63)"}})
cases.append({"input": {"members": "10", "quorum": "third", "pass": "simple", "present": "-2"}, "expected": {"note_only": "a negative headcount: '-2 present' is printed (unchanged from 1.24.63)"}})
cases.append({"input": {"members": "1e2", "quorum": "third", "pass": "simple", "present": ""}, "expected": {"note_only": "1e2 members read as 1 (unchanged)"}})
dump("community.json", "Python integers: a third is -(-n//3), two thirds -(-2n//3), half held as n//2+1 (the director's question), simple majority b//2+1, two-thirds vote -(-2b//3), everyone b; b is those present when some are, else the members; present above members: said, no quorum line, no vote line.", cases)

# ---------- MIND ----------
prevs = ["0", "0.5", "1", "5", "10", "50", "100", "333", "500", "999", "1000"]
senss = ["0", "1", "50", "90", "99", "99.9", "100"]
fprs = ["0", "0.001", "0.1", "1", "9", "50", "100"]
cases = []
def r1(x): return math.floor(x * 10 + F(1, 2)) / F(10)   # Math.round(x*10)/10 on the exact value
for p in prevs:
    for s in senss:
        for f in fprs:
            P, S, Fp = F(p), F(s), F(f)
            tp = P * S / 100; fp = (1000 - P) * Fp / 100; tot = tp + fp
            e = {"tp": float(tp), "fp": float(fp), "total": float(tot), "r_p": float(r1(P)), "r_tp": float(r1(tp)), "r_neg": float(r1(1000 - P)), "r_fp": float(r1(fp)), "r_total": float(r1(tot))}
            if tot == 0: e["none"] = True
            else:
                ch = tp / tot * 100; e["chance"] = float(ch); e["r_chance"] = float(r1(ch))
                half = (ch * 10 - math.floor(ch * 10)) == F(1, 2)
                if half: e["unsure"] = True
            cases.append({"input": {"prev": p, "sens": s, "fpr": f}, "expected": e})
for p, s, f in (("1001", "90", "9"), ("10", "101", "9"), ("10", "90", "-1"), ("", "90", "9")):
    cases.append({"input": {"prev": p, "sens": s, "fpr": f}, "expected": {"prompt": True}})
dump("mind.json", "Python Fractions: real caught tp = prev x sens/100, false alarms fp = (1000-prev) x fpr/100, chance = tp/(tp+fp) x 100, each shown rounded to 0.1 (Math.round on the exact value); no positives when tp+fp = 0.", cases)

# ---------- ENGINEERING: resistors ----------
def fmt_ok(x):  # how the card's fmt shows x: exponential with 4 significant digits, or rounded to 3 places
    return "exp" if (x != 0 and (abs(x) < F(1, 1000) or abs(x) >= 10 ** 6)) else "fix3"
def res_case(text, entries=None, bad=None, note=None):
    c = {"input": text}
    if bad is not None: c["expected"] = {"refuse": bad}
    else:
        vals = [F(e) for e in entries]
        s = sum(vals); pa = 1 / sum(1 / v for v in vals)
        c["expected"] = {"series": float(s), "parallel": float(pa), "series_s": str(s.numerator) + "/" + str(s.denominator), "parallel_s": str(pa.numerator) + "/" + str(pa.denominator)}
    if note: c["note"] = note
    return c
cases = []
E12 = ["10", "12", "15", "18", "22", "27", "33", "39", "47", "56", "68", "82"]
random.seed(64)
seps = [", ", ",", " ", " , ", "\t", ",\t", " ,"]   # no line break: an <input> drops it when a value is set (HTML), see the note rows
for i in range(260):
    k = random.randint(1, 8); ents = []
    for j in range(k):
        b = random.choice(E12); d = random.randint(-2, 5)
        if d >= 0: ents.append(b + "0" * d)
        else: ents.append(str(F(b) / 10 ** (-d)).replace("/", "?") if False else ("%g" % (float(b) / 10 ** (-d))))
    sep = random.choice(seps)
    text = sep.join(ents) + random.choice(["", "", ",", " ", ", "])
    if random.random() < 0.2: text = "  " + text
    cases.append(res_case(text, ents))
for t, ents in (("100, 220, 470", ["100", "220", "470"]), (".5, .5", [".5", ".5"]), ("5., 5.", ["5.", "5."]), ("1e3", ["1e3"]), ("1E3, 2.2e3", ["1E3", "2.2e3"]),
                ("4.7e-3, 1e-3", ["4.7e-3", "1e-3"]), ("1e-5", ["1e-5"]), ("1e6, 1e6", ["1e6", "1e6"]), ("2.2e6, 4.7e6, 10e6", ["2.2e6", "4.7e6", "10e6"]), ("1e300, 1e300", ["1e300", "1e300"]),
                ("0100, 0220", ["0100", "0220"]), ("100,,220", ["100", "220"]), ("100 , , 220 ,", ["100", "220"]), ("0.001", ["0.001"]), ("999999", ["999999"]), ("1000000", ["1000000"]),
                ("1e+3, 1e+3", ["1e+3", "1e+3"]), ("3,3,3", ["3", "3", "3"]), ("1, 1000000", ["1", "1000000"]), ("123456.789, 0.5", ["123456.789", "0.5"])):
    cases.append(res_case(t, ents))
long1 = ", ".join(["1000"] * 1000); cases.append(res_case(long1, ["1000"] * 1000, note="1000 entries"))
long2 = ", ".join(str(i) for i in range(1, 501)); cases.append(res_case(long2, [str(i) for i in range(1, 501)], note="1..500"))
for t, bad, note in (("4.7k, 220", ["4.7k"], None), ("4k7", ["4k7"], None), ("10R", ["10R"], None), ("10 ohm", ["ohm"], "split at the space: the unit is named alone"), ("10ohm", ["10ohm"], None),
                     ("10\u03a9", ["10\u03a9"], None), ("10 \u03a9, 22 \u03a9", ["\u03a9", "\u03a9"], None), ("100, \u221250", ["\u221250"], "unicode minus"), ("100, -50", ["-50"], None), ("+100", ["+100"], "a plus sign is refused (harmless)"),
                     ("0", ["0"], None), ("0.0, 100", ["0.0"], None), ("100, abc", ["abc"], None), ("1,000", ["000"], "thousands comma: '000' is named"), ("2,000, 100", ["000"], None),
                     ("1e400", ["1e400"], "beyond the largest number"), ("1e-400", ["1e-400"], "rounds to 0"), ("Infinity", ["Infinity"], None), ("NaN", ["NaN"], None), ("0x10", ["0x10"], None),
                     ("1.2.3", ["1.2.3"], None), ("100;220", ["100;220"], None), ("1/2", ["1/2"], None), ("\uff11\uff10\uff10", ["\uff11\uff10\uff10"], "full-width digits"), ("1_000", ["1_000"], None),
                     ("e3", ["e3"], None), ("1e", ["1e"], None), (".", ["."], None), ("100 220 4.7k 1M", ["4.7k", "1M"], None)):
    cases.append(res_case(t, bad=bad, note=note))
for t, note in (("1,500", "a thousands comma whose group is not 000: read as 1 and 500"), ("4,7", "a decimal comma: read as 4 and 7"), ("1 500", "a space between thousands: read as 1 and 500")):
    c = {"input": t, "expected": {"ambiguous": True}, "note": note}; cases.append(c)
cases.append({"input": "470\n6800", "expected": {"note_only": "a line break: the input box removes it when the value is set (HTML value sanitizing), so 4706800 is read; Chrome turns a pasted break into a space"}})
cases.append({"input": "470,\n6800", "expected": {"note_only": "a comma then a line break"}})
cases.append({"input": "", "expected": {"dash": True}}); cases.append({"input": " , ,", "expected": {"dash": True}})
cases.append({"input": "1e308, 1e308", "expected": {"note_only": "series beyond the largest number"}})
cases.append({"input": "1e-320", "expected": {"note_only": "a denormal: 1/r overflows"}})
dump("resistors.json", "Python Fractions from the decimal text: series = sum, parallel = 1/sum(1/r). Shown as the card's fmt does: 4 significant digits (toExponential(3)) under 0.001 or from 1e6, else 3 decimals. 'refuse' lists the entries that must be named, with no figure.", cases)
