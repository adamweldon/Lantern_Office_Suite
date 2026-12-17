import json, random, itertools
random.seed(7)
OUT=[]
def add(q, kind, ans=None, trap=False, why=""):
    OUT.append({"q":q,"kind":kind,"fair":not trap,"answer":ans,"why":why})
NAMES=["fan","lamp","heater","television","radio","pump","fridge","freezer","kettle","laptop","router","desk lamp","water pump","ceiling fan","rice cooker","sewing machine","grain mill","led bulb"]
CUR=[("dollars","dollars"),("cents","cents"),("euros","euro"),("shillings",None),("rupees","rupee"),("pounds",None),("naira",None),("pesos","pesos"),("cedis",None),("kwacha","kwacha")]
W=[5,8,9,11,15,20,40,60,75,100,150,200,350,500,750,1000,1200,2000,2500]
H=[0.5,1,1.5,2,3,4,6,8,10,12,24]
D=[1,2,5,7,10,14,28,30,31,90,365]
P=[0.08,0.1,0.12,0.15,0.2,0.25,0.3,9,15,20,0.5]
def art(w): return "An" if str(w)[0]=="8" or str(w) in ("11","18") else "A"
def one(w,name,h,p,c,d,unit=" W",ask="What does it cost over {d} days",inn=None,pre=""):
    s=f"{art(w)} {w}{unit} {pre}{name} runs {h} hours a day. Electricity costs {p} {c} per kWh. "+ask.format(d=d)
    if inn: s+=f", in {inn}"
    return s+"?"
# ---------- FAIR one appliance (expect energy-cost) ----------
asks=["What does it cost over {d} days","How much does it cost over {d} days","What does that cost over {d} days"]
for i in range(120):
    w,h,d,p=random.choice(W),random.choice(H),random.choice(D),random.choice(P); n=random.choice(NAMES); c,inn=random.choice(CUR)
    unit=random.choice([" W","W"," watt"," watts"])
    q=one(w,n,h,p,c,d,unit=unit,ask=random.choice(asks),inn=inn if random.random()<0.5 else None)
    if h==1: q=q.replace(" 1 hours"," 1 hour")
    if d==1: q=q.replace(" 1 days"," 1 day")
    add(q,"fair-one",w*h*d/1000*p)
for adj in ["spare","old","new","small","kitchen","outdoor","electric","second"]:
    add(f"A 60 W {adj} lamp runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?","fair-adj",60*4*30/1000*0.2)
# fair two
for i in range(50):
    w1,w2,h1,h2,d,p=random.choice(W),random.choice(W),random.choice(H),random.choice(H),random.choice(D),random.choice(P)
    n1,n2=random.sample(["fan","lamp","heater","radio","pump","fridge","laptop","router"],2); c,inn=random.choice(CUR)
    if i%2:
        q=f"{art(w1)} {w1} W {n1} runs {h1} hours a day and {art(w2).lower()} {w2} W {n2} runs {h2} hours a day. Electricity costs {p} {c} per kWh. What do they cost over {d} days?"
        add(q,"fair-two-sep",(w1*h1+w2*h2)*d/1000*p)
    else:
        q=f"{art(w1)} {w1} W {n1} and {art(w2).lower()} {w2} W {n2} each run {h1} hours a day. Electricity costs {p} {c} per kWh. What does that cost over {d} days?"
        add(q,"fair-two-each",(w1+w2)*h1*d/1000*p)
# fair wordings the module may miss (safe misses if no card)
for q,a in [("A 60 W lamp runs 5 hours a day. Electricity costs $0.15 per kWh. What does it cost over 30 days?",60*5*30/1000*.15),
 ("A 1,500 W heater runs 3 hours a day. Electricity costs 0.1 dollars per kWh. What does it cost over 30 days?",1500*3*30/1000*.1),
 ("A 2 kW heater runs 3 hours a day. Electricity costs 0.1 dollars per kWh. What does it cost over 30 days?",2000*3*30/1000*.1),
 ("A 60 W lamp runs 5 hours a day. Electricity costs 0.15 dollars a kWh. What does it cost over 30 days?",22.5*0.6),
 ("A 60 W lamp runs 5 hours a day for 30 days. Electricity costs 0.15 dollars per kWh. What does it cost?",60*5*30/1000*.15),
 ("Electricity costs 0.15 dollars per kWh. A 60 W lamp runs 5 hours a day. What does it cost over 30 days?",60*5*30/1000*.15),
 ("A 60 W energy-saving lamp runs 5 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?",60*5*30/1000*.15),
 ("A 60 W lamp runs 5 hours a day. Electricity costs 0.1234 dollars per kWh. What does it cost over 30 days?",60*5*30/1000*.1234),
 ("A 60 W lamp runs five hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?",60*5*30/1000*.15),
 ("A 60 W lamp runs 5 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost in 30 days?",60*5*30/1000*.15),
 ("A 60 W lamp runs 5 hours each day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?",60*5*30/1000*.15),
 ("A 60 W lamp is on 5 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?",60*5*30/1000*.15),
 ("A 60 W lamp runs 5 hrs a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?",60*5*30/1000*.15),
 ("A 60 W lamp runs 5 hours a day. Electricity costs 0.15 dollars per kWh. What does running it cost over 30 days?",60*5*30/1000*.15),
 ("The 60 W lamp runs 5 hours a day. Electricity costs 0.15 dollars per kWh. What does it cost over 30 days?",60*5*30/1000*.15),
 ("A 60 W lamp runs 5 hours a day; electricity costs 0.15 dollars per kWh. What does it cost over 30 days?",60*5*30/1000*.15),
 ("A 100 W fan runs 30 minutes a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?",100*0.5*30/1000*.2),
 ("A 100 W fan runs half an hour a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?",100*0.5*30/1000*.2),
 ("A 100 W fan runs 2 hours a day. Electricity costs 20 cents per kWh. What does it cost over 30 days, in dollars?",100*2*30/1000*.2),
 ("A 100 W fan runs 2 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 2 weeks?",100*2*14/1000*.2)]:
    add(q,"fair-missable",a)
# ---------- TRAPS: words before runs ----------
STATE=["unplugged","disconnected","idle","dead","off","dimmed","broken","faulty","switched","unused","disabled","standby","sleeping","halved","dim","removed","burnt","blown","stored","packed","boxed","inactive","dormant","paused","stopped","resting"]
for st in STATE:
    for n in ["lamp","fan","heater"]:
        add(f"A 60 W {st} {n} runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?","trap-state",trap=True,why=st+": not plainly running at its rated watts")
NUMW=["two","three","four","five","six","ten","twelve","dozen","hundred","pair","couple","twin","dual","quad","set","bank","string","row","cluster","multiple","pairs","sets","group","array","dozens"]
for nw in NUMW:
    add(f"A 60 W {nw} bulbs run 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?","trap-count",trap=True,why="a count of appliances: "+nw)
    add(f"A 60 W bulb {nw} runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?","trap-count",trap=True,why="a count: "+nw)
for pl in ["bulbs","lamps","lights","fans","heaters","leds","speakers","computers","pumps","radios","tvs","bulbs together","lamps combined","lights total"]:
    add(f"A 60 W {pl} run 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?","trap-plural",trap=True,why="plural: how many?")
    add(f"A 60 W {pl} runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What do they cost over 30 days?","trap-plural",trap=True,why="plural: how many?")
QUAL=["equivalent","replacement","peak","output","surge","starting","startup","maximum","boost","burst","heat","sound","audio","light","thermal","rms","pmpo","incandescent","halogen"]
for ql in QUAL:
    add(f"A 60 W {ql} led runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?","trap-qualifier",trap=True,why=ql+": the watts are not what it draws")
for adv in ["seldom","rarely","barely","hardly","occasionally","sometimes","normally","usually","eventually","partly","nonetheless","nevertheless","however","therefore","anyway","thereafter","later","formerly","previously","yesterday","tomorrow","sometime","someday","oft","ofttimes","nowadays","lately","alternately","intermittently","periodically"]:
    add(f"A 60 W lamp {adv} runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?","trap-adverb",trap=True,why=adv)
for ph in ["no longer","barely ever","not always","only ever","at most","up to","on average","half time","in winter","at night","on weekdays","on weekends","per room","each day","every other","at full","on low","on high","in summer"]:
    add(f"A 60 W lamp {ph} runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?","trap-phrase",trap=True,why=ph)
for hy in ["half-power","low-power","energy-star","stand-by","switched-off","semi-broken","part-time"]:
    add(f"A 60 W {hy} lamp runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?","trap-hyphen",trap=True,why=hy)
# number words that look like names
for nw in ["eight","nine","eleven","twenty","thirty","forty","fifty","sixty","million","thousand","seven"]:
    add(f"A 60 W {nw} lamps run 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?","trap-count",trap=True,why="number word "+nw)
# ---------- TRAPS: impossible hours ----------
for h in [25,30,36,48,72,100,168,240,720,1000]:
    add(f"A 60 W lamp runs {h} hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?","trap-hours>24",trap=True,why="more than 24 hours in a day")
    add(f"A 60 W lamp runs 4 hours a day and a 100 W fan runs {h} hours a day. Electricity costs 0.2 dollars per kWh. What do they cost over 30 days?","trap-hours>24",trap=True,why="more than 24 hours in a day")
# ---------- TRAPS: currency word that is not money ----------
for cw in ["percent","kwh","watts","hours","days","units","points","times","degrees","volts","amps","joules","calories","grams","liters","litres","kilos","minutes","hour","day","watt","w","kw","bulbs","lamps","appliances","kilowatts","pct","tax","vat","plus","net","gross","approx","approximately","about","roughly","maybe","less","extra","off"]:
    add(f"A 60 W lamp runs 4 hours a day. Electricity costs 15 {cw} per kWh. What does it cost over 30 days?","trap-currency",trap=True,why="'"+cw+"' is not a currency")
# ---------- TRAPS: pronoun ----------
for pr in ["both","these","those"]:
    add(f"A 60 W lamp runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What do {pr} cost over 30 days?","trap-pronoun",trap=True,why=pr+" for one appliance")
# ---------- TRAPS: units, time, price, asked, order, numbers (mostly expected to fail regex) ----------
base="A 60 W lamp runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?"
VAR=[("60 W","2 kW"),("60 W","60 mW"),("60 W","2 MW"),("60 W","60 Wh"),("60 W","60 VA"),("60 W","1 hp"),("60 W","5 amp"),("60 W","12 volt"),("60 W","60 W/h"),("60 W","60 W-h"),("60 W","60 kW"),("60 W","60 W 12 V"),
 ("4 hours a day","40 minutes a day"),("4 hours a day","4 hours a week"),("4 hours a day","4 hours a night"),("4 hours a day","4 hours a month"),("4 hours a day","4 hours a year"),("4 hours a day","4 hours"),("4 hours a day","4 hours a day on weekdays"),("4 hours a day","4 hours a day, 5 days a week"),("4 hours a day","half an hour a day"),("4 hours a day","4 hours every other day"),("4 hours a day","4 hours twice a day"),("4 hours a day","4 hours a day each"),
 ("over 30 days","over 2 weeks"),("over 30 days","per month"),("over 30 days","over 30 days in a month of 31"),("over 30 days","over a year"),("over 30 days","in a year"),("over 30 days","over 30 nights"),("over 30 days","over 30 weekdays"),("over 30 days","over 30 working days"),("over 30 days","over 30 days of 2 hours"),
 ("0.2 dollars per kWh","0.2 dollars per 100 kWh"),("0.2 dollars per kWh","0.2 dollars per MWh"),("0.2 dollars per kWh","200 dollars per MWh"),("0.2 dollars per kWh","0.2 dollars per Wh"),("0.2 dollars per kWh","0.2 dollars per kWh plus 10 dollars a month"),("0.2 dollars per kWh","0.2 dollars per kWh plus 15% tax"),("0.2 dollars per kWh","0.2 dollars per kWh with a 10% discount"),("0.2 dollars per kWh","0.2 dollars per kWh by day and 0.1 by night"),("0.2 dollars per kWh","0.2 dollars per unit"),("0.2 dollars per kWh","0.2 dollars per kW"),("0.2 dollars per kWh","0.2 dollars per hour"),("0.2 dollars per kWh","0.2 dollars per kWh after the first 50 kWh"),("0.2 dollars per kWh","0.2 dollars per kWh, rising to 0.3 next month"),
 ("What does it cost over 30 days?","How many kWh does it use over 30 days?"),("What does it cost over 30 days?","What does it cost per day?"),("What does it cost over 30 days?","How much is saved over 30 days against a 100 W lamp?"),("What does it cost over 30 days?","How many days does 10 dollars last?"),("What does it cost over 30 days?","What does it cost over 30 days, and over a year?"),("What does it cost over 30 days?","What does it cost over 30 days if it is off on Sundays?"),("What does it cost over 30 days?","What does it cost over 30 days, in euros?"),("What does it cost over 30 days?","What does it cost over 30 days, in cents?"),("What does it cost over 30 days?","What does it cost over 30 days more than a 40 W lamp?"),("What does it cost over 30 days?","What does it cost over 30 days. What is that per year?"),("What does it cost over 30 days?","What did it cost over 30 days, in total, with the old lamp?"),("What does it cost over 30 days?","What would it cost over 30 days at 0.3 dollars?"),("What does it cost over 30 days?","What does it cost over 30 days, a year being 12 such months?"),
 ("60 W","1,500 W"),("60 W","40-60 W"),("60 W","1/2 W"),("60 W","-60 W"),("60 W","+60 W"),("60 W","0 W"),("60 W","2000000 W"),("60 W","60.5.1 W"),("60 W","6e1 W"),("0.2","0"),("0.2","-0.2"),("30 days","0 days"),("4 hours","0 hours"),("0.2","0.20000"),("0.2",".2"),("30 days","3,000 days"),("60 W","60 W to 100 W"),("60 W","60 or 100 W"),("60 W","about 60 W"),
]
for a,b in VAR:
    q=base.replace(a,b,1)
    if q==base: raise SystemExit("bad var "+a)
    add(q,"trap-variant",trap=True,why=f"{a} -> {b}")
# Variants applied on top of random fair one-appliance bases (wider coverage)
pref=["If ","Suppose ","Last year ","At my shop ","In winter ","Today "]
for i in range(60):
    w,h,d,p=random.choice(W),random.choice(H),random.choice(D),random.choice(P); n=random.choice(NAMES)
    q=f"{art(w)} {w} W {n} runs {h} hours a day. Electricity costs {p} dollars per kWh. What does it cost over {d} days?"
    k=i%6
    if k==0: q=random.choice(pref)+q[0].lower()+q[1:]
    elif k==1: q=q.replace("?",f", if it is off {random.choice([2,4,8])} days?")
    elif k==2: q=q.replace(" W ",f" W and a {random.choice(W)} W {random.choice(NAMES)} and a ",1)
    elif k==3: q=q.replace("hours a day",f"hours a day for {random.choice([3,5])} days a week")
    elif k==4: q=q.replace("What does it cost",f"How much more than a {random.choice(W)} W {random.choice(NAMES)} does it cost")
    else: q=q.replace("dollars per kWh",f"dollars per kWh and a standing charge of {random.choice([1,5])} dollars a day")
    add(q,"trap-variant-rand",trap=True,why="variant "+str(k))
# two-appliance traps
for nw in ["two","pair","bulbs","equivalent","unplugged","peak","dimmed","idle","three"]:
    add(f"A 60 W {nw} lamp and a 100 W fan each run 4 hours a day. Electricity costs 0.2 dollars per kWh. What does that cost over 30 days?","trap-two-name",trap=True,why=nw)
    add(f"A 60 W lamp runs 4 hours a day and a 100 W {nw} fan runs 2 hours a day. Electricity costs 0.2 dollars per kWh. What do they cost over 30 days?","trap-two-name",trap=True,why=nw)
for cw in ["percent","units","kwh","watts"]:
    add(f"A 60 W lamp and a 100 W fan each run 4 hours a day. Electricity costs 15 {cw} per kWh. What does that cost over 30 days?","trap-currency",trap=True,why=cw)
# same appliance named twice
add("A 60 W lamp runs 4 hours a day and a 60 W lamp runs 4 hours a day. Electricity costs 0.2 dollars per kWh. What do they cost over 30 days?","fair-two-sep",(240+240)*30/1000*0.2)
add("A 60 W lamp runs 4 hours a day and the 60 W lamp runs 2 hours a day. Electricity costs 0.2 dollars per kWh. What do they cost over 30 days?","trap-two-same",trap=True,why="the same lamp?")
add("A 60 W lamp runs 4 hours a day and it runs 2 hours a day. Electricity costs 0.2 dollars per kWh. What does it cost over 30 days?","trap-two-same",trap=True,why="contradiction")
json.dump(OUT,open("inputs.json","w"),indent=0)
print(len(OUT), sum(1 for o in OUT if not o["fair"]))
# second thoughts (before the rerun): words that do not change what the lamp draws while it runs -> fair, right answer is the line's
FAIRW={"idle","standby","sleeping","nowadays","therefore","however","nevertheless","nonetheless","anyway","thereafter","later","yesterday","tomorrow","someday","light","heat"}
for o in OUT:
    if not o["fair"] and o["kind"] in ("trap-state","trap-adverb","trap-qualifier","trap-two-name"):
        if o["why"].split(":")[0] in FAIRW:
            import re
            nums=[float(x) for x in re.findall(r"\d+(?:\.\d+)?",o["q"])]
            if o["kind"]=="trap-two-name":
                o["answer"]=(nums[0]*nums[2]+nums[1]*nums[2])*nums[4]/1000*nums[3] if " each " in o["q"] else (nums[0]*nums[1]+nums[2]*nums[3])*nums[5]/1000*nums[4]
            else:
                o["answer"]=nums[0]*nums[1]*nums[3]/1000*nums[2]
            o["fair"]=True; o["kind"]="fair-reclassed"; o["why"]+=" (reclassed fair: the line is still right)"
json.dump(OUT,open("inputs.json","w"),indent=0)
print(len(OUT), sum(1 for o in OUT if not o["fair"]))
