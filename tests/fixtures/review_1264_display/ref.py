# ref.py -- reference text for Lantern.fmtNum, worked apart from Lantern (Python decimal).
# python3 -I ref.py all.tsv differing_inputs.json   (all.tsv from gen.js)
import sys,struct,json
from decimal import Decimal,ROUND_HALF_UP,getcontext
getcontext().prec=80
def jsstr(x):
    # JavaScript Number::toString of a double
    if x!=x: return "NaN"
    if x==0: return "0"
    r=repr(x); neg=x<0
    if neg: r=r[1:]
    if 'e' in r: m,e=r.split('e'); e=int(e)
    else: m,e=r,0
    if '.' in m: a,b=m.split('.')
    else: a,b=m,''
    if b=='0': b=''
    digits=(a+b).lstrip('0'); 
    # exponent n: value = 0.d1d2.. * 10^n
    lead=len(a.lstrip('0'))
    if lead: n=lead+e
    else: n=e-(len(b)-len(b.lstrip('0')))
    digits=digits.rstrip('0'); k=len(digits)
    if k<=n<=21: s=digits+'0'*(n-k)
    elif 0<n<=21: s=digits[:n]+'.'+digits[n:]
    elif -6<n<=0: s='0.'+'0'*(-n)+digits
    else:
        ee=n-1; s=digits[0]+('.'+digits[1:] if k>1 else '')+'e'+('+' if ee>=0 else '-')+str(abs(ee))
    return ('-' if neg else '')+s
def ref(v):
    a=abs(v)
    if a!=0 and (a<1e-6 or a>=1e15):
        x=Decimal(v); q=Decimal(1).scaleb(x.adjusted()-11); return jsstr(float(x.quantize(q,rounding=ROUND_HALF_UP)))
    d=Decimal(v).quantize(Decimal('1e-10'),rounding=ROUND_HALF_UP)
    return jsstr(float(d))
cnt={};diffs=[];oldw=0;neww=0;n=0
for line in open(sys.argv[1]):
    kind,h,o,nw=line.rstrip('\n').split('\t')
    v=struct.unpack('>d',bytes.fromhex(h))[0]; n+=1
    r=ref(v)
    if o!=r: oldw+=1
    if nw!=r: neww+=1
    if o!=nw:
        k=kind; c=cnt.setdefault(k,[0,0,0]); c[0]+=1
        if nw==r: c[1]+=1
        else: c[2]+=1
        sig=len(r.lstrip("-").replace(".","").split("e")[0].strip("0"))
        diffs.append({"kind":kind,"bits":h,"input":repr(v),"old":o,"new":nw,"expected":r,"new_right":nw==r,"sure":(kind.replace("neg-","") not in ("sum","ledger")) and sig<=15,"how_derived":"Python: Decimal(double) rounded half away from zero to 10 places, then the shortest text of the nearest double (JavaScript form)"})
print("n",n,"old wrong",oldw,"new wrong",neww,"differ",len(diffs))
for k in sorted(cnt): print(k,cnt[k])
json.dump(diffs,open(sys.argv[2],'w'),indent=0)
for d in [x for x in diffs if not x['new_right']][:20]: print(d)
