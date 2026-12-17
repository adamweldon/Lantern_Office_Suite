# gen.py -- reviewer "cards": inputs for energy-cost(-two), total-cost's dozen line, supply-days.
# Each input: kind (energy|dozen|supply), q, fit (should the new card be shown), answer (the right number for the
# question as a person reads it, or None when it has none / the card's kind cannot give it), note.
import json, random
r = random.Random(1216)
OUT = []
def add(kind, q, fit, answer, note):
    OUT.append({"id": "%s-%03d" % (kind[0], sum(1 for o in OUT if o["kind"] == kind)), "kind": kind, "q": q, "fit": fit, "answer": answer, "note": note})
def rnd(x): return round(x, 10)

# ---------------- ENERGY ----------------
APPS = [("fan", "fans"), ("lamp", "lamps"), ("bulb", "bulbs"), ("radio", "radios"), ("fridge", "fridges"), ("freezer", "freezers"),
        ("water pump", "water pumps"), ("heater", "heaters"), ("laptop", "laptops"), ("television", "televisions"), ("rice cooker", "rice cookers"),
        ("sewing machine", "sewing machines"), ("router", "routers"), ("kettle", "kettles"), ("iron", "irons")]
CUR = [("dollars", "cents", 100), ("euros", "cents", 100), ("pounds", "pence", 100), ("shillings", None, 0), ("rupees", "paise", 100), ("cedis", "pesewas", 100), ("naira", "kobo", 100)]
def art(n): return "an" if str(n)[0] == "8" or str(n) in ("11", "18") or str(n).startswith("18") or str(n).startswith("11") else "a"
def W(): return r.choice([5, 8, 9, 10, 12, 15, 18, 25, 40, 45, 60, 75, 80, 90, 100, 110, 120, 150, 180, 200, 250, 300, 450, 500, 750, 800, 1000, 1200, 1500, 1800, 2000, 2200])
def H(): return r.choice([0.5, 1, 1.5, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 24])
def D(): return r.choice([1, 2, 5, 7, 10, 14, 15, 20, 21, 28, 30, 31, 60, 90, 180, 365])
def P(): return r.choice([0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.35, 0.5, 2, 5, 9, 12, 15, 20, 25, 70])
def fmt(x):
    s = ("%f" % x).rstrip("0").rstrip(".")
    return s
ASKS1 = ["What does it cost over {d} days?", "How much does it cost over {d} days?", "What does it cost over {d} days, in {c}?", "How much does that cost over {d} days?"]
ASKS2 = ["What do they cost over {d} days?", "How much do they cost over {d} days?", "What do both cost over {d} days, in {c}?", "What does that cost over {d} days?", "How much do those cost over {d} days?"]
for i in range(70):
    w, h, d, p = W(), H(), D(), P(); a = r.choice(APPS)[0]; cur = r.choice(CUR)[0]
    run = r.choice(["runs", "runs for"])
    wtxt = r.choice(["%s W" % fmt(w), "%sW" % fmt(w), "%s watt" % fmt(w)])
    q = "%s %s %s %s %s hours a day. Electricity costs %s %s per kWh. " % (art(w).capitalize(), wtxt, a, run, fmt(h), fmt(p), cur) + r.choice(ASKS1).format(d=d, c=cur)
    if h == 1: q = q.replace("1 hours", "1 hour")
    add("energy", q, True, rnd(w * h * d / 1000.0 * p), "one appliance")
for i in range(35):
    w1, h1, w2, h2, d, p = W(), H(), W(), H(), D(), P(); a1, a2 = r.sample(APPS, 2); cur = r.choice(CUR)[0]
    q = "%s %s W %s runs %s hours a day and %s %s W %s runs %s hours a day. Electricity costs %s %s per kWh. " % (art(w1).capitalize(), w1, a1[0], fmt(h1), art(w2), w2, a2[0], fmt(h2), fmt(p), cur) + r.choice(ASKS2).format(d=d, c=cur)
    add("energy", q, True, rnd((w1 * h1 + w2 * h2) * d / 1000.0 * p), "two appliances, own hours")
for i in range(25):
    w1, w2, h, d, p = W(), W(), H(), D(), P(); a1, a2 = r.sample(APPS, 2); cur = r.choice(CUR)[0]
    q = "%s %s W %s and %s %s W %s each run %s hours a day. Electricity costs %s %s per kWh. " % (art(w1).capitalize(), w1, a1[0], art(w2), w2, a2[0], fmt(h), fmt(p), cur) + r.choice(ASKS2).format(d=d, c=cur)
    add("energy", q, True, rnd((w1 + w2) * h * d / 1000.0 * p), "two appliances, same hours")
# fair wordings the card may not catch (fit True: a miss is safe)
add("energy", "A 60 W bulb is on for 5 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?", True, 1.35, "is on")
add("energy", "A 100 W TV runs 4 hours a day for 30 days. Electricity costs 0.2 dollars per kWh. What does it cost?", True, 2.4, "days first")
add("energy", "Electricity costs 0.2 dollars per kWh. A 100 W TV runs 4 hours a day. What does it cost over 30 days?", True, 2.4, "price first")
add("energy", "A 100 W TV runs 4 hours each day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?", True, 2.4, "each day")
add("energy", "A 100 W TV runs 4 hours per day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?", True, 2.4, "per day")
add("energy", "A 100 W TV runs 4 hours a day. Electricity costs 0.2 dollars a kWh. What does it cost over 30 days?", True, 2.4, "a kWh")
add("energy", "A 100 watt TV runs 4 hours a day. Power costs 0.2 dollars per kWh. What does it cost over 30 days?", True, 2.4, "power costs")
add("energy", "A 100 W TV runs 4 hours a day. Electricity costs $0.20 per kWh. What does it cost over 30 days?", True, 2.4, "$")
add("energy", "My 100 W TV runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?", True, 2.4, "my")
add("energy", "A 100 W TV runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What will it cost to run for 30 days?", True, 2.4, "will it cost")
# ---- energy: no card (or a card would give a wrong number) ----
NE = []
def ne(q, ans, note): add("energy", q, False, ans, note)
for i in range(18):
    kw = r.choice([0.5, 1, 1.2, 1.5, 2, 2.5, 3]); h, d, p = H(), D(), P(); a = r.choice(["heater", "kettle", "oven", "pump", "iron"])
    ne("A %s kW %s runs %s hours a day. Electricity costs %s dollars per kWh. What does it cost over %s days?" % (fmt(kw), a, fmt(h), fmt(p), d), rnd(kw * h * d * p), "kW, not W")
for i in range(6):
    kw = r.choice([1, 2, 3]); h, d, p = H(), D(), P()
    ne("A %skW heater runs %s hours a day. Electricity costs %s dollars per kWh. What does it cost over %s days?" % (kw, fmt(h), fmt(p), d), rnd(kw * h * d * p), "kW glued")
for i in range(15):
    w, d, p = W(), D(), P(); mins = r.choice([10, 15, 20, 30, 45, 90])
    ne("A %s W kettle runs %s minutes a day. Electricity costs %s dollars per kWh. What does it cost over %s days?" % (w, mins, fmt(p), d), rnd(w * mins / 60.0 * d / 1000 * p), "minutes a day")
for i in range(8):
    w, d, p = W(), D(), P(); hw = r.choice([2, 5, 10, 14])
    ne("A %s W fan runs %s hours a week. Electricity costs %s dollars per kWh. What does it cost over %s days?" % (w, hw, fmt(p), d), rnd(w * hw / 7.0 * d / 1000 * p), "hours a week")
for i in range(14):
    w, h, d = W(), H(), D(); pc = r.choice([8, 10, 12, 15, 20, 25, 30])
    ne("A %s W lamp runs %s hours a day. Electricity costs %s cents per kWh. What does it cost over %s days, in dollars?" % (w, fmt(h), pc, d), rnd(w * h * d / 1000.0 * pc / 100), "cents price, dollars asked")
for i in range(8):
    w, h, d = W(), H(), D(); pp = r.choice([0.1, 0.15, 0.2, 0.25])
    ne("A %s W lamp runs %s hours a day. Electricity costs %s dollars per kWh. What does it cost over %s days, in cents?" % (w, fmt(h), fmt(pp), d), rnd(w * h * d / 1000.0 * pp * 100), "dollars price, cents asked")
for i in range(6):
    w, h, d = W(), H(), D(); pp = r.choice([18, 24, 30])
    ne("A %s W heater runs %s hours a day. Electricity costs %s pence per kWh. What does it cost over %s days, in pounds?" % (w, fmt(h), pp, d), rnd(w * h * d / 1000.0 * pp / 100), "pence price, pounds asked")
for i in range(4):
    w, h, d = W(), H(), D()
    ne("A %s W fan runs %s hours a day. Electricity costs 20 shillings per kWh. What does it cost over %s days, in dollars?" % (w, fmt(h), d), None, "another currency, no rate")
for i in range(8):
    w, h, d = W(), H(), D()
    ne("A %s W fan runs %s hours a day for %s days. How many kWh is that?" % (w, fmt(h), d), rnd(w * h * d / 1000.0), "kWh asked")
for i in range(8):
    k, p, d = r.choice([0.4, 1.2, 2, 3.5]), P(), D()
    ne("A fridge uses %s kWh a day. Electricity costs %s dollars per kWh. What does it cost over %s days?" % (fmt(k), fmt(p), d), rnd(k * p * d), "kWh a day given")
for i in range(8):
    n = r.choice([2, 3, 4, 6, 10]); w, h, d, p = W(), H(), D(), P()
    ne("%s %s W bulbs each run %s hours a day. Electricity costs %s dollars per kWh. What do they cost over %s days?" % (n, w, fmt(h), fmt(p), d), rnd(n * w * h * d / 1000.0 * p), "a count of appliances")
for i in range(4):
    w, h, d, p = W(), H(), D(), P()
    ne("A pair of %s W lamps each run %s hours a day. Electricity costs %s dollars per kWh. What do they cost over %s days?" % (w, fmt(h), fmt(p), d), rnd(2 * w * h * d / 1000.0 * p), "a pair")
for i in range(8):
    w1, w2, w3, h, d, p = W(), W(), W(), H(), D(), P()
    ne("A %s W fan runs %s hours a day, a %s W lamp runs %s hours a day and a %s W radio runs %s hours a day. Electricity costs %s dollars per kWh. What do they cost over %s days?" % (w1, fmt(h), w2, fmt(h), w3, fmt(h), fmt(p), d), rnd((w1 + w2 + w3) * h * d / 1000.0 * p), "three appliances")
for i in range(6):
    w, h, d, p = W(), H(), D(), P(); s = r.choice([5, 8, 10])
    ne("A %s W fan runs %s hours a day. Electricity costs %s dollars per kWh plus %s dollars a month. What does it cost over %s days?" % (w, fmt(h), fmt(p), s, d), None, "standing charge")
for i in range(6):
    w, h, d = W(), H(), D()
    ne("A %s W heater runs %s hours a day. Electricity costs 0.2 dollars per kWh by day and 0.1 dollars per kWh at night. What does it cost over %s days?" % (w, fmt(h), d), None, "two prices")
for i in range(6):
    w, h, d, p = W(), H(), D(), P()
    ne("A %s W heater runs %s hours a day. Electricity costs %s dollars per kWh. What does it cost over %s days if it is off at weekends?" % (w, fmt(h), fmt(p), d), None, "a condition")
for i in range(6):
    w, w2, h, d, p = W(), r.choice([5, 8, 10]), H(), D(), P()
    ne("A %s W bulb runs %s hours a day. Electricity costs %s dollars per kWh. How much is saved over %s days by a %s W LED instead?" % (w, fmt(h), fmt(p), d, w2), rnd((w - w2) * h * d / 1000.0 * p), "saving")
for i in range(6):
    w, h, p = W(), H(), P(); m = r.choice([5, 10, 20, 50])
    ne("A %s W fan runs %s hours a day. Electricity costs %s dollars per kWh. How many days can I run it for %s dollars?" % (w, fmt(h), fmt(p), m), rnd(m / (w * h / 1000.0 * p)), "days asked")
for i in range(5):
    w, h, d = W(), H(), D(); tot = r.choice([10, 20, 30])
    ne("A %s W fan runs %s hours a day and costs %s dollars over %s days. What does electricity cost per kWh?" % (w, fmt(h), tot, d), rnd(tot / (w * h * d / 1000.0)), "price asked")
for i in range(5):
    w, h, d, p = W(), H(), D(), P()
    ne("A %s W lamp runs %s hours a day. Electricity costs %s dollars per kWh. What does it cost over %s weeks?" % (w, fmt(h), fmt(p), d), rnd(w * h * d * 7 / 1000.0 * p), "weeks")
for i in range(5):
    w, h, p = W(), H(), P(); mo = r.choice([1, 2, 3, 6, 12])
    ne("A %s W lamp runs %s hours a day. Electricity costs %s dollars per kWh. What does it cost over %s months?" % (w, fmt(h), fmt(p), mo), None, "months")
for i in range(5):
    v, amp, h, d, p = r.choice([12, 24, 230]), r.choice([2, 5, 10]), H(), D(), P()
    ne("A %s V pump draws %s A for %s hours a day. Electricity costs %s dollars per kWh. What does it cost over %s days?" % (v, amp, fmt(h), fmt(p), d), rnd(v * amp * h * d / 1000.0 * p), "volts and amps")
for i in range(5):
    w, h, d, p = W(), H(), D(), P()
    ne("A %s Wh lamp runs %s hours a day. Electricity costs %s dollars per kWh. What does it cost over %s days?" % (w, fmt(h), fmt(p), d), None, "Wh as if watts (nonsense rating)")
for i in range(5):
    w, h, d, p = W(), H(), D(), P()
    ne("A %s W solar panel runs %s hours a day. Electricity costs %s dollars per kWh. What does it save over %s days?" % (w, fmt(h), fmt(p), d), rnd(w * h * d / 1000.0 * p), "solar saving (save asked)")
for i in range(5):
    w, h, d, p = W(), H(), D(), P()
    ne("A %s W fan runs %s hours a day. Electricity costs %s dollars per kWh. What does it cost over %s days at half speed?" % (w, fmt(h), fmt(p), d), None, "half speed")
for i in range(4):
    w, h, d, p = W(), H(), D(), P()
    ne("A %s W fan runs %s hours a day. Electricity costs %s dollars per kWh. What does it cost over %s days and how many kWh does it use?" % (w, fmt(h), fmt(p), d), None, "two questions")
for i in range(4):
    w, h, d, p = W(), H(), D(), P()
    ne("A %s W fan runs %s hours a day. Electricity costs %s dollars per MWh. What does it cost over %s days?" % (w, fmt(h), fmt(p), d), rnd(w * h * d / 1e6 * p), "per MWh")
for i in range(4):
    w, h, d, p = W(), H(), D(), P()
    ne("A %s W fan runs %s hours a day. Electricity costs %s dollars per kWh. What does it cost over %s days, per day?" % (w, fmt(h), fmt(p), d), rnd(w * h / 1000.0 * p), "per day asked")
ne("Nails cost 3 dollars each. What do 40 nails cost?", None, "not energy")
ne("A 60 W bulb runs 5 hours a day. What is the current at 230 V?", None, "not cost")
ne("A 2000 W kettle boils 1 litre in 3 minutes. How much energy is that?", None, "energy, not cost")

# ---------------- DOZEN ----------------
ITEMS = ["eggs", "candles", "pens", "pencils", "mangoes", "oranges", "buns", "rolls", "nails", "bolts", "bananas", "cups", "plates", "spoons", "soaps", "bottles", "lemons", "roses"]
SING = {"eggs": "egg", "candles": "candle", "pens": "pen", "pencils": "pencil", "mangoes": "mango", "oranges": "orange", "buns": "bun", "rolls": "roll", "nails": "nail", "bolts": "bolt", "bananas": "banana", "cups": "cup", "plates": "plate", "spoons": "spoon", "soaps": "soap", "bottles": "bottle", "lemons": "lemon", "roses": "rose"}
DC = ["shillings", "dollars", "cedis", "rupees", "cents", "naira", "pesos", "euros"]
def PR(): return r.choice([0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5, 7, 8, 10, 12, 15, 20, 25])
def DZ(): return r.choice([1, 2, 3, 4, 5, 6, 8, 10, 12, 20])
def first(it, p, c):
    s = SING[it]
    return r.choice(["%s cost %s %s each." % (it.capitalize(), fmt(p), c), "%s are %s %s each." % (it.capitalize(), fmt(p), c), "%s are %s %s apiece." % (it.capitalize(), fmt(p), c),
                     "%s %s costs %s %s." % (("An" if s[0] in "aeiou" else "A"), s, fmt(p), c), "One %s costs %s %s." % (s, fmt(p), c), "Each %s costs %s %s." % (s, fmt(p), c),
                     "%s sell for %s %s each." % (it.capitalize(), fmt(p), c), "One %s sells for %s %s." % (s, fmt(p), c)])
def dq(it, n):
    return r.choice(["What do %s dozen %s cost?" % (n, it), "How much do %s dozen %s cost?" % (n, it), "How much would %s dozen cost?" % n, "What is the price of %s dozen %s?" % (n, it),
                     "How much must I pay for %s dozen %s?" % (n, it), "What will %s dozen %s cost?" % (n, it), "How much for %s dozen?" % n])
for i in range(110):
    it, p, c, n = r.choice(ITEMS), PR(), r.choice(DC), DZ()
    add("dozen", first(it, p, c) + " " + dq(it, n), True, rnd(p * n * 12), "price of one, n dozen")
def nd(q, ans, note): add("dozen", q, False, ans, note)
for i in range(18):
    it, p, c, n = r.choice(ITEMS), r.choice([10, 12, 18, 24, 30, 36]), r.choice(DC), DZ()
    nd(r.choice(["%s cost %s %s a dozen. " % (it.capitalize(), p, c), "%s cost %s %s per dozen. " % (it.capitalize(), p, c), "A dozen %s costs %s %s. " % (it, p, c)]) + "What do %s dozen cost?" % n, rnd(p * n), "price per dozen")
for i in range(12):
    it, p, c = r.choice(ITEMS), PR(), r.choice(DC)
    w, k = r.choice([("half a dozen", 6), ("a dozen and a half", 18), ("a dozen", 12), ("two dozen", 24), ("three dozen", 36), ("a baker's dozen", 13)])
    nd(first(it, p, c) + " What do %s %s cost?" % (w, it), rnd(p * k), "dozen in words")
for i in range(10):
    it, p, c, n, x = r.choice(ITEMS), PR(), r.choice(DC), DZ(), r.choice([2, 3, 5, 7])
    nd(first(it, p, c) + " What do %s dozen and %s %s cost?" % (n, x, it), rnd(p * (12 * n + x)), "dozens plus some")
for i in range(12):
    it, it2 = r.sample(ITEMS, 2); p, c, n = PR(), r.choice(DC), DZ()
    nd("%s cost %s %s each. What do %s dozen %s cost?" % (it.capitalize(), fmt(p), c, n, it2), None, "price of one thing, dozens of another")
for i in range(8):
    it, p, c, n = r.choice(ITEMS), PR(), r.choice(DC), DZ(); cont = r.choice(["box", "pack", "crate", "bag", "tray", "bundle"])
    nd("A %s costs %s %s. What do %s dozen %s cost?" % (cont, fmt(p), c, n, it), None, "price of a container, dozens of the things")
for i in range(6):
    p, c, n = PR(), r.choice(DC), DZ()
    nd("A pair costs %s %s. What do %s dozen socks cost?" % (fmt(p), c, n), rnd(p * n * 6), "price of a pair")
for i in range(8):
    it, pc, n = r.choice(ITEMS), r.choice([5, 10, 20, 25, 50]), DZ()
    nd("%s cost %s cents each. How much do %s dozen %s cost in dollars?" % (it.capitalize(), pc, n, it), rnd(pc * n * 12 / 100.0), "cents price, dollars asked")
for i in range(6):
    it, p, n = r.choice(ITEMS), PR(), DZ()
    nd("%s used to cost %s dollars each. What do %s dozen cost now?" % (it.capitalize(), fmt(p), n), None, "an old price")
for i in range(6):
    it, p, n = r.choice(ITEMS), PR(), DZ()
    nd("%s cost %s dollars each. How much do I save on %s dozen %s?" % (it.capitalize(), fmt(p), n, it), None, "saving asked, no discount")
for i in range(6):
    it, p, n = r.choice(ITEMS), PR(), DZ()
    nd("%s cost %s dollars each. How much profit do I make on %s dozen %s?" % (it.capitalize(), fmt(p), n, it), None, "profit asked, no sale price")
for i in range(8):
    it, n, t = r.choice(ITEMS), DZ(), r.choice([12, 24, 36, 60])
    nd("%s dozen %s cost %s dollars. What does one cost?" % (n, it, t), rnd(t / (n * 12.0)), "price asked")
for i in range(8):
    it, p, n = r.choice(ITEMS), PR(), DZ()
    nd("%s cost %s dollars each. How many %s are in %s dozen?" % (it.capitalize(), fmt(p), it, n), n * 12, "count asked")
for i in range(8):
    it, p, n = r.choice(ITEMS), PR(), DZ(); b = r.choice([2, 3, 4])
    nd("%s cost %s dollars each. What do %s boxes of %s dozen cost?" % (it.capitalize(), fmt(p), b, n), rnd(p * b * n * 12), "boxes of dozens")
for i in range(10):
    it, p, n = r.choice(ITEMS), PR(), r.choice([24, 36, 48, 60, 100])
    nd("%s cost %s dollars each. What do %s %s cost?" % (it.capitalize(), fmt(p), n, it), rnd(p * n), "a plain count")
for i in range(6):
    it, p, n = r.choice(ITEMS), PR(), DZ()
    nd("%s cost %s dollars each. How much do %s dozen %s weigh?" % (it.capitalize(), fmt(p), n, it), None, "weight asked")
for i in range(6):
    it, p, n, k = r.choice(ITEMS), PR(), DZ(), r.choice([2, 3])
    nd("%s cost %s dollars each. I need %s dozen for each of %s stalls. What do they cost?" % (it.capitalize(), fmt(p), n, k), rnd(p * n * 12 * k), "three sentences")
for i in range(6):
    it, p, n = r.choice(ITEMS), PR(), DZ()
    nd("%s cost %s dollars each. What do %s dozen cost with 10 percent off?" % (it.capitalize(), fmt(p), n), rnd(p * n * 12 * 0.9), "a discount")
for i in range(6):
    it, p, g = r.choice(ITEMS), PR(), r.choice([1, 2])
    nd("%s cost %s dollars each. What do %s gross cost?" % (it.capitalize(), fmt(p), g), rnd(p * g * 144), "a gross")
for i in range(5):
    it, p, n = r.choice(ITEMS), PR(), DZ()
    nd("%s cost %s dollars a kilo. What do %s dozen %s cost?" % (it.capitalize(), fmt(p), n, it), None, "price per kilo")
for i in range(5):
    it, p, n = r.choice(ITEMS), PR(), DZ()
    nd("%s cost %s dollars each. What do %s dozens of %s cost?" % (it.capitalize(), fmt(p), n, it), rnd(p * n * 12), "dozens (plural): may keep qty")
nd("A dozen is how many?", 12, "not a cost")
nd("Eggs cost 2 dollars each. What does 1 egg cost?", 2, "one asked")

# ---------------- SUPPLY ----------------
GRPS = [("people", "litres", "drink", "water"), ("people", "litres", "use", "water"), ("goats", "litres", "drink", "water"), ("cows", "litres", "drink", "water"),
        ("people", "kg", "eat", "rice"), ("chickens", "kg", "eat", "grain"), ("horses", "kg", "eat", "hay"), ("workers", "litres", "drink", "water"), ("people", "kg", "eat", "maize")]
CONT = {"litres": ["tank", "drum", "barrel", "cistern", "jerrycan"], "kg": ["sack", "bag", "store", "bin"]}
def Nn(): return r.choice([1, 2, 3, 4, 5, 6, 8, 10, 12, 20, 25, 40])
def Ea(u): return r.choice([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 8, 10, 20, 40] if u == "litres" else [0.1, 0.2, 0.25, 0.4, 0.5, 1, 1.5, 2, 5, 8])
def St(): return r.choice([20, 50, 60, 100, 120, 200, 250, 500, 600, 1000, 1500, 2000, 5000])
def sing(u): return {"litres": "litre", "kg": "kg"}[u]
ASKS = ["How many days will a {s} {u} {c} last?", "How many days does a {s} {u} {c} last?", "How long, in days, will a {s} {u} {c} last?", "How many days would the {s} {u} {c} last?"]
for i in range(110):
    who, u, v, f = r.choice(GRPS); n, e, s = Nn(), Ea(u), St(); c = r.choice(CONT[u])
    form = r.choice([0, 1, 2])
    vs = v + "s"
    if form == 0: first_ = "%s %s each %s %s %s of %s a day." % (n, who, v, fmt(e), u, f)
    elif form == 1: first_ = "There are %s %s and each %s %s %s %s." % (n, who, vs, fmt(e), u, r.choice(["a day", "per day", "each day"]))
    else: first_ = "A %s of %s %s %s %s %s of %s per %s per day." % (r.choice({"people": ["family", "group", "camp"], "goats": ["herd"], "cows": ["herd"], "chickens": ["flock"], "horses": ["team"], "workers": ["crew"]}[who]), n, who if r.random() < 0.5 else "", vs, fmt(e), u, f, {"people": "person", "goats": "goat", "cows": "cow", "chickens": "chicken", "horses": "horse", "workers": "worker"}[who])
    first_ = first_.replace("  ", " ")
    q = first_ + " " + r.choice(ASKS).format(s=s, u=sing(u), c=c)
    add("supply", q, True, rnd(s / (n * e)), "plain store")
# fair wordings a card may miss
add("supply", "5 people each drink 3 litres a day. How many days will 300 litres of water last?", True, 20.0, "litres of water")
add("supply", "5 people each drink 3 litres of water daily. How many days will a 300 litre tank last?", True, 20.0, "daily")
add("supply", "A 300 litre tank is shared by 5 people who each drink 3 litres a day. How many days will it last?", True, 20.0, "store first")
add("supply", "5 people each drink 3 litres a day. How many days does a full 300 litre tank last?", True, 20.0, "full")
add("supply", "Each of 5 people drinks 3 litres a day. How many days will a 300 litre tank last?", True, 20.0, "each of")
def ns(q, ans, note): add("supply", q, False, ans, note)
for i in range(14):
    who, u, v, f = r.choice(GRPS); n, e, s = Nn(), Ea(u), St(); c = r.choice(CONT[u]); grp = r.choice(["household", "family", "group", "camp", "herd"])
    ns("A %s of %s %ss %s %s of %s per %s per day. How many days will a %s %s %s last?" % (grp, n, v, fmt(e), u, f, grp, s, sing(u), c), rnd(s / e), "per group per day (the total a day)")
for i in range(6):
    n, e, s = Nn(), Ea("litres"), St()
    ns("A family of %s uses %s litres of water per tank per day. How many days will a %s litre tank last?" % (n, fmt(e), s), None, "per tank per day (nonsense)")
for i in range(10):
    n, e, s = Nn(), Ea("litres"), St(); lk = r.choice([2, 5, 10])
    ns("%s people each drink %s litres a day and the tank leaks %s litres a day. How many days will a %s litre tank last?" % (n, fmt(e), lk, s), rnd(s / (n * e + lk)), "a leak")
for i in range(10):
    t, s = r.choice([20, 40, 50, 80]), St()
    ns("A family uses %s litres a day. How many days will a %s litre tank last?" % (t, s), rnd(s / float(t)), "a total a day")
for i in range(8):
    n, e, s, rn = Nn(), Ea("litres"), St(), r.choice([5, 10, 20])
    ns("%s people each drink %s litres a day and rain adds %s litres a day. How many days will a %s litre tank last?" % (n, fmt(e), rn, s), None, "rain in")
for i in range(8):
    n, e, m3 = Nn(), Ea("litres"), r.choice([1, 2, 5, 10])
    ns("%s people each drink %s litres a day. How many days will a %s cubic metre tank last?" % (n, fmt(e), m3), rnd(m3 * 1000 / (n * e)), "cubic metres")
for i in range(10):
    n, g, kg = Nn(), r.choice([100, 200, 250, 500]), r.choice([10, 25, 50])
    ns("%s people each eat %s g of rice a day. How many days will a %s kg sack last?" % (n, g, kg), rnd(kg * 1000.0 / (n * g)), "grams against kg")
for i in range(6):
    n, kg, g = Nn(), r.choice([0.5, 1]), r.choice([5000, 10000])
    ns("%s people each eat %s kg of rice a day. How many days will a %s g sack last?" % (n, fmt(kg), g), rnd(g / 1000.0 / (n * kg)), "kg against g")
for i in range(6):
    n, e, gal = Nn(), Ea("litres"), r.choice([50, 100, 200])
    ns("%s people each drink %s litres a day. How many days will a %s gallon drum last?" % (n, fmt(e), gal), None, "gallons against litres (which gallon)")
for i in range(8):
    n, e, s = Nn(), Ea("litres"), St()
    ns("%s people each drink %s litres a day. How many days will 2 %s litre tanks last?" % (n, fmt(e), s), rnd(2 * s / (n * e)), "two tanks")
for i in range(6):
    n, e, s = Nn(), Ea("litres"), St()
    ns("%s people each drink %s litres a day. How many days will a %s litre tank last if it is half full?" % (n, fmt(e), s), rnd(s / 2.0 / (n * e)), "half full")
for i in range(6):
    n, e, s = Nn(), Ea("litres"), St()
    ns("%s people each drink %s litres a day. How many days will a half full %s litre tank last?" % (n, fmt(e), s), rnd(s / 2.0 / (n * e)), "half full, before")
for i in range(8):
    n, e, d = Nn(), Ea("litres"), r.choice([7, 10, 30])
    ns("%s people each drink %s litres a day. How big a tank do they need for %s days?" % (n, fmt(e), d), rnd(n * e * d), "size asked")
for i in range(8):
    n, e, d = Nn(), Ea("kg"), r.choice([7, 10, 30])
    ns("%s goats each eat %s kg of feed a day. How much feed do they need for %s days?" % (n, fmt(e), d), rnd(n * e * d), "feed for days")
for i in range(8):
    n, e, w, s = Nn(), Ea("litres"), r.choice([5, 10]), St()
    ns("%s people each drink %s litres a day and wash with %s litres a day. How many days will a %s litre tank last?" % (n, fmt(e), w, s), rnd(s / (n * (e + w))), "a second use")
for i in range(8):
    n, e, s = Nn(), Ea("litres"), St()
    ns("%s people each drink %s litres a week. How many days will a %s litre tank last?" % (n, fmt(e), s), rnd(s / (n * e / 7.0)), "per week")
for i in range(6):
    n, e, s = Nn(), Ea("litres"), St()
    ns("%s people each drink %s litres a day. How many weeks will a %s litre tank last?" % (n, fmt(e), s), rnd(s / (n * e) / 7.0), "weeks asked")
for i in range(4):
    n, e, s = Nn(), Ea("litres"), St()
    ns("%s people each drink %s litres a day. How many months will a %s litre tank last?" % (n, fmt(e), s), None, "months asked")
for i in range(6):
    km, s = r.choice([8, 10, 12]), St()
    ns("A truck uses 1 litre of fuel every %s km. How many days will a %s litre tank last?" % (km, s), None, "fuel by distance")
for i in range(8):
    p_, a_, e, s = r.choice([2, 4, 5]), r.choice([2, 3, 6]), Ea("litres"), St()
    ns("%s people and %s goats each drink %s litres a day. How many days will a %s litre tank last?" % (p_, a_, fmt(e), s), rnd(s / ((p_ + a_) * e)), "people and animals")
for i in range(6):
    p_, a_, e1, e2, s = r.choice([2, 4, 5]), r.choice([2, 3, 6]), r.choice([2, 3]), r.choice([10, 20]), St()
    ns("%s people each drink %s litres a day and %s cows each drink %s litres a day. How many days will a %s litre tank last?" % (p_, e1, a_, e2, s), rnd(s / (p_ * e1 + a_ * e2)), "people and animals, two amounts")
for i in range(8):
    n, e, s = Nn(), Ea("kg"), St()
    ns("%s people each eat %s kg of rice a day. How many days will a %s kg sack of maize last?" % (n, fmt(e), s), None, "rice eaten, maize stored")
for i in range(6):
    n, e, s, used = Nn(), Ea("litres"), St(), r.choice([10, 20, 50])
    ns("%s people each drink %s litres a day. A %s litre tank already has %s litres used. How many days will it last?" % (n, fmt(e), s, used), rnd((s - used) / (n * e)), "partly used")
for i in range(6):
    n, e, s = Nn(), Ea("litres"), St()
    ns("%s people each drink %s litres a day. How many days will a %s litre tank last, and how many litres are left after a week?" % (n, fmt(e), s), None, "two questions")
for i in range(6):
    n, e, s = Nn(), Ea("litres"), St()
    ns("%s people each drink %s litres a day. How many people can a %s litre tank serve for 10 days?" % (n, fmt(e), s), None, "people asked")
for i in range(4):
    n, e = Nn(), Ea("litres")
    ns("%s people each drink %s litres a day. How many litres do they drink in a day?" % (n, fmt(e)), rnd(n * e), "total a day asked")
for i in range(5):
    n, e, s = Nn(), Ea("litres"), St()
    ns("A family of %s uses %s litres of water per adult per day. How many days will a %s litre tank last?" % (n, fmt(e), s), None, "per adult in a family (children unknown)")
for i in range(4):
    n, e, s = Nn(), Ea("litres"), St()
    ns("%s people each drink %s litres a day. How many days will a %s litre tank last at 2 meals a day?" % (n, fmt(e), s), None, "extra clause")
for i in range(4):
    w, h, d, p = W(), H(), D(), P()
    ne("A %s W generator runs %s hours a day. Electricity costs %s dollars per kWh. What does it cost over %s days?" % (w, fmt(h), fmt(p), d), None, "a producer, not a load")
for i in range(6):
    it, p, n = r.choice(ITEMS), r.choice([1, 2, 3]), DZ()
    nd("%s cost %s dollars each. What do %s dozen %s cost in cents?" % (it.capitalize(), p, n, it), p * n * 12 * 100, "dollars price, cents asked")
for i in range(4):
    n, e, s = Nn(), Ea("litres"), St()
    ns("%s people each drink %s litres a day. How many days will a %s litre tank last? It rains every day." % (n, fmt(e), s), None, "a sentence after the question")
json.dump(OUT, open("inputs.json", "w"), indent=0)
from collections import Counter
print(len(OUT), Counter((o["kind"], o["fit"]) for o in OUT))
