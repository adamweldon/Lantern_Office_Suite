# make_moves.py -- the second review's own calendar: writes moves.json (Change > "The whole series" with the Day changed).
# Worked out with Python's datetime and calendar only, from the ruled words, not from Lantern's code.
import json, random, calendar, sys, os
from datetime import date, timedelta as td
random.seed(20270102)
KINDS = ["daily","weekdays","weekly","weekly2","weekly4","monthly","monthlyday","monthly3","monthly6","yearly"]
END = date(2034,1,1)
def dim(y,m): return calendar.monthrange(y,m)[1]
def occ(kind, s, end=END):
    out=[]
    if kind=="none": return [s]
    if kind in ("daily","weekdays","weekly","weekly2","weekly4"):
        step={"daily":1,"weekdays":1,"weekly":7,"weekly2":14,"weekly4":28}[kind]; d=s
        while d<end:
            if kind!="weekdays" or d.weekday()<5: out.append(d)
            d+=td(step)
        return out
    step={"monthly":1,"monthlyday":1,"monthly3":3,"monthly6":6,"yearly":12}[kind]; i=0
    while True:
        m=s.year*12+s.month-1+i*step; y,mo=m//12,m%12+1
        if date(y,mo,1)>=end: return out
        if kind=="monthlyday":
            days=[date(y,mo,k) for k in range(1,dim(y,mo)+1) if date(y,mo,k).weekday()==s.weekday()]
            d=days[-1] if s.day>28 else days[(s.day-1)//7]
        else: d=date(y,mo,min(s.day,dim(y,mo)))
        if d>=s: out.append(d)
        i+=1
def roll(kind,d):
    return d+td(7-d.weekday()) if kind=="weekdays" and d.weekday()>4 else d
def case(kind,to,late=False):
    s=roll(kind,date(2029,1,1)+td(random.randrange(900)))
    if kind in("monthly","monthly3","monthlyday") and random.random()<.3: s=date(s.year,random.choice([1,3,5,7,8,10,12]),random.choice([29,30,31]))
    span={"daily":40,"weekdays":30,"weekly":12,"weekly2":10,"weekly4":8,"monthly":14,"monthlyday":14,"monthly3":8,"monthly6":5,"yearly":4}[kind]
    o=occ(kind,s)[:span]
    skip=sorted(random.sample(o,random.choice([0,1,1,2,3]) if span>5 else random.choice([0,1])))
    day=random.choice([d for d in o if d not in skip]) if random.random()<.85 or o[0] in skip else o[0]
    mv=random.choice([-31,-14,-10,-7,-6,-3,-2,-1,1,1,2,3,4,5,7,7,9,14,28,30,45])
    chosen=day+td(mv)
    if late: day=o[0]; skip=[]; mv=random.choice([7,9,14,28,30,45]); chosen=day+td(mv)
    until=day+td(3) if late else None
    if not late and random.random()<.3 and to!="none": until=o[-1]+td(random.choice([0,0,3,40,-1 if day<o[-1] else 0]))
    if until: skip=[d for d in skip if d<=until]   # mended after the first run: a day after the last day cannot be taken out (m36)
    c=dict(kind=kind,to=to,start=s,skip=skip,day=day,chosen=chosen,until=until)
    if to=="none":
        c.update(way="one",newStart=chosen,days=[chosen],said="",keptOut=[])
        return c
    ns=roll(to,s+td(mv)); new=occ(to,ns); way="moved"; k=[d+td(mv) for d in skip] if to==kind else []
    if chosen not in new: way="anew"; ns=roll(to,chosen); new=occ(to,ns); k=[]
    c.update(way=way,newStart=ns)
    if until and until<ns: c.update(way="refused",newStart=s,days=[d for d in occ(kind,s) if d<=until and d not in skip]); return c
    vis=[d for d in new if d not in k and (not until or d<=until)]
    c["days"]=vis
    c["lostOut"]=[d for d in k if d not in new]      # taken-out days that have no place in the moved series
    c["backByKind"]=[d+td(mv) for d in skip if to!=kind and way=="moved" and d+td(mv) in vis]   # taken out, and there again
    c["said"]="The series now starts on %s."%ns if way=="anew" else ""
    return c
L=[]
for k in KINDS: L+=[case(k,k) for _ in range(34)]
for k in KINDS:
    for _ in range(8): L.append(case(k,random.choice([x for x in KINDS if x!=k])))
    for _ in range(4): L.append(case(k,"none"))
for k in KINDS: L+=[case(k,k,True) for _ in range(2)]   # a last day before the new first day
j=lambda v: v.isoformat() if isinstance(v,date) else [j(x) for x in v] if isinstance(v,list) else v
out=[]
for i,c in enumerate(L):
    c={a:j(b) for a,b in c.items()}; c["id"]="m%d"%(i+1)
    d=c.pop("days"); c["count"]=len(d)
    import hashlib; c["sha"]=hashlib.sha1("|".join(d).encode()).hexdigest()[:12]; c["firstDays"]=d[:6]; out.append(c)
json.dump(out,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"moves.json"),"w"),indent=0)
from collections import Counter; print(len(out),Counter(c["way"] for c in out),sum(1 for c in out if c.get("lostOut")))
