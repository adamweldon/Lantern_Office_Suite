import io, json, zipfile, struct, zlib
from PIL import Image
def parts(b):
    z=zipfile.ZipFile(io.BytesIO(b)); return [[i.filename,z.read(i)] for i in z.infolist()]
def pack(ps,method=zipfile.ZIP_STORED,comment=b""):
    o=io.BytesIO(); z=zipfile.ZipFile(o,"w",method)
    for n,d in ps: z.writestr(zipfile.ZipInfo(n,(1980,1,1,0,0,0)),d,method)
    z.comment=comment; z.close(); return o.getvalue()
def rep(v):
    if isinstance(v,dict):
        if "$rep" in v: a,n=v["$rep"]; return a*n if isinstance(a,str) else [a]*n
        return {k:rep(x) for k,x in v.items()}
    return [rep(x) for x in v] if isinstance(v,list) else v
def png(w,h,c=(9,9,9,255)): o=io.BytesIO(); Image.new("RGBA",(w,h),c).save(o,"PNG"); return o.getvalue()
def cdir(b,name):   # the place of a part's record in the zip's list
    i=b.rfind(b"PK\1\2"); k=b.find(b"PK\1\2")
    while k>=0:
        n=struct.unpack("<H",b[k+28:k+30])[0]
        if b[k+46:k+46+n]==name.encode(): return k
        k=b.find(b"PK\1\2",k+1)
def apply(base,edits):
    b=base; name="thing.lphoto"
    for e in edits:
        k=e[0]; ps=None
        if k=="name": name=e[1]; continue
        if k=="cut": b=b[:e[1]]; continue
        if k=="cutpart": b=b[:int(len(b)*e[1])] if e[1]>0 else b[:e[1]]; continue
        if k=="head": b=b[e[1]:]; continue
        if k=="raw": b=e[1].encode(); continue
        if k=="rawpng": b=png(40,30); continue
        if k=="flip":
            z=zipfile.ZipFile(io.BytesIO(b)); i=z.getinfo(e[1]); at=i.header_offset+30+len(e[1])+i.file_size//2; b=b[:at]+bytes([b[at]^1])+b[at+1:]; continue
        if k=="saysize": c=cdir(b,e[1]); b=b[:c+20]+struct.pack("<II",e[2],e[2])+b[c+28:]; continue
        if k=="count": c=b.rfind(b"PK\5\6"); b=b[:c+8]+struct.pack("<HH",e[1],e[1])+b[c+12:]; continue
        if k=="flag": c=cdir(b,e[1]); b=b[:c+8]+struct.pack("<H",1)+b[c+10:]; continue
        ps=parts(b); D=dict(ps)
        if k=="deflate": b=pack(ps,zipfile.ZIP_DEFLATED); continue
        if k=="reorder": b=pack(ps[::-1]); continue
        if k=="comment": b=pack(ps,comment=b"a comment"); continue
        if k=="dirs": b=pack([["pixels/",b""]]+ps); continue
        if k=="drop": ps=[p for p in ps if p[0]!=e[1]]
        elif k=="droppixels": ps=[p for p in ps if not p[0].startswith("pixels/")]
        elif k=="put": ps=[p for p in ps if p[0]!=e[1]]+[[e[1],e[2].encode()]]
        elif k=="jsoncut": ps[0][1]=ps[0][1][:int(len(ps[0][1])*e[1])]
        elif k=="jsontext": t=json.dumps(json.loads(ps[0][1])); assert e[1] in t,(e[1],t[:80]); ps[0][1]=t.replace(e[1],e[2],1).encode()
        elif k=="jsonall": ps[0][1]=json.dumps(e[1]).encode()
        elif k=="pretty": ps[0][1]=json.dumps(json.loads(ps[0][1]),indent=4).replace("\n","\r\n").encode()
        elif k=="bom": ps[0][1]=b"\xef\xbb\xbf"+ps[0][1]
        elif k=="bigjson": ps[0][1]=ps[0][1]+b" "*(e[1]*1000000); b=pack(ps,zipfile.ZIP_DEFLATED); continue
        elif k=="pngcut": ps=[[n,d[:int(len(d)*e[1])] if n=="pixels/1.png" else d] for n,d in ps]
        elif k=="pngsize": ps=[[n,png(e[1],e[2]) if n=="pixels/1.png" else d] for n,d in ps]
        elif k=="pnghead":
            d=D["pixels/1.png"]; h=d[12:16]+struct.pack(">II",e[1],e[2])+d[24:29]; d=d[:12]+h+struct.pack(">I",zlib.crc32(h))+d[33:]
            ps=[[n,d if n=="pixels/1.png" else x] for n,x in ps]; j=json.loads(ps[0][1]); j["layers"][0]["pic"]={"w":e[1],"h":e[2],"strips":[{"file":"pixels/1.png","y":0,"h":e[2]}]}; ps[0][1]=json.dumps(j).encode()
        elif k=="pngagain":
            def sv(d):
                o=io.BytesIO(); Image.open(io.BytesIO(d)).save(o,"PNG",optimize=True,dpi=(300,300)); return o.getvalue()
            ps=[[n,sv(d) if n.endswith(".png") else d] for n,d in ps]
        elif k=="strips":
            j=json.loads(ps[0][1]); j["layers"][0]["pic"]["strips"]=[]
            for i,(y,h) in enumerate(e[1]): ps.append(["pixels/s%d.png"%i,png(40,max(1,h))]); j["layers"][0]["pic"]["strips"].append({"file":"pixels/s%d.png"%i,"y":y,"h":h})
            ps[0][1]=json.dumps(j).encode()
        elif k=="manylayers":
            j=json.loads(ps[0][1]); j["layers"]+=[dict(j["layers"][0],id=1000+i) for i in range(e[1])]; ps[0][1]=json.dumps(j).encode()
        elif k=="json":
            j=json.loads(ps[0][1]); o=j; q=e[1].split(".")
            for x in q[:-1]: o=o[int(x)] if isinstance(o,list) else o[x]
            o[q[-1]]=rep(e[2]); ps[0][1]=json.dumps(j).encode()
        b=pack(ps)
    return name,b
