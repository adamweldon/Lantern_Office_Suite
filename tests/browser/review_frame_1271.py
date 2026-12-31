# review_frame_1271.py -- the review of the closed frame, candidate 1.24.71 (keys, voice, late writes, presses beside the tile), by
# one who wrote none of it. Real keys, mouse and finger in Chromium, through the Tile Maker's screen. Its inputs, each with what MUST
# happen: tests/fixtures/review_1271_frame/inputs.json (FINDINGS.md beside it). A row with a letter is KNOWN WRONG: it passes while it
# is wrong and fails when it comes right (then take the letter off). The replies there are for tests/review_frame_1271.js.
# Playwright's press() waits until the tile has answered; "raw" keys are sent at their own time, as a person's are.
# Usage: python3 tests/browser/review_frame_1271.py [the page] [rows|screen] [one]   ("one": the tile in Lantern's own process; about 6 minutes)
import http.server, json, os, sys, threading, time
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = next(a for a in sys.argv[1:] + [os.path.join(HERE, "..", "..", "src", "lantern.inner.html")] if os.path.isfile(a))
ROWS = json.load(open(os.path.join(HERE, "..", "fixtures", "review_1271_frame", "inputs.json"), encoding="utf-8"))["rows"]
ONE, PART = "one" in sys.argv[1:], next((a for a in sys.argv[1:] if a in ("rows", "screen")), "")
def serve(page):
    B=open(page,"rb").read()
    class H(http.server.BaseHTTPRequestHandler):
        def do_GET(s):
            ok=s.path.split("?")[0] in("/","/index.html"); hits.append(s.path) if not ok else 0
            s.send_response(200 if ok else 404); s.send_header("Content-Type","text/html; charset=utf-8"); s.end_headers()
            try: s.wfile.write(B if ok else b"")
            except Exception: pass
        def log_message(s,*a): pass
    hits=[]; v=http.server.ThreadingHTTPServer(("127.0.0.1",0),H); v.hits=hits
    threading.Thread(target=v.serve_forever,daemon=True).start(); return v
class R:
    def __init__(s,p,page,args=(),vp=(1100,1500),one=False,touch=False):
        s.v=serve(page); a=["--no-proxy-server"]+list(args)
        if one: a.append("--disable-features=IsolateSandboxedIframes")
        s.b=p.chromium.launch(channel="chromium",args=a); s.c=s.b.new_context(viewport={"width":vp[0],"height":vp[1]},has_touch=touch); s.pg=s.c.new_page(); s.pg.set_default_timeout(12000)
        s.pg.on("dialog",lambda d:d.accept()); s.errs=[]; s.pg.on("pageerror",lambda e:s.errs.append(str(e)[:200]))
        s.pg.goto("http://127.0.0.1:%d/#madetiles"%s.v.server_port); s.pg.wait_for_selector("#mt-try"); s.pg.wait_for_timeout(1200)
        s.ev("()=>{window.__r=[];window.__out=0;addEventListener('message',function(e){var d=e.data;if(d&&d.r3!==undefined)__r.push(d.r3);if(d&&d.t==='out')__out++;});}")
    def ev(s,js,a=None): return s.pg.evaluate(js,a)
    def got(s): r=s.ev("()=>{var r=__r;__r=[];return r;}"); return r
    def words(s): return s.pg.input_value('#mt-words')
    def there(s): return s.ev("()=>!!document.querySelector('#mt-frame iframe')")
    def at(s): return s.ev("()=>{var a=document.activeElement;return a.id||a.tagName;}")
    def said(s): return s.ev("()=>document.querySelector('#mt-out').textContent")
    def start(s,html,wait=700,by="mouse"):
        if s.there(): s.pg.click("#mt-stop")
        s.pg.fill("#mt-src",html); s.ev("()=>{__out=0;__r=[];}")
        if by=="mouse": s.pg.click("#mt-try")
        else: s.ev("()=>document.querySelector('#mt-try').focus()"); s.pg.keyboard.press("Enter",delay=60)
        s.pg.wait_for_selector("#mt-frame iframe"); s.pg.wait_for_timeout(wait)
    def step(s,x):
        k,_,v=x.partition(":")
        if k=="tap":
            r=s.ev("()=>{var e=document.querySelector('#mt-frame iframe');e.scrollIntoView({block:'nearest'});var r=e.getBoundingClientRect();return [r.left,r.top];}"); s.pg.wait_for_timeout(250)
            x,y=[int(i) for i in (v or "60,60").split(",")]; s.pg.mouse.click(r[0]+x,r[1]+y); s.pg.wait_for_timeout(150)
        elif k=="raw": a=v.split(","); s.raw(a[0],int(a[1]))
        elif k=="wait": s.pg.wait_for_timeout(int(v))
        elif k=="type": s.pg.keyboard.type(v,delay=20)
        elif k=="hold":
            for i in range(20): s.pg.keyboard.down(v); s.pg.wait_for_timeout(60)
            s.pg.keyboard.up(v)
        elif k=="othertab": o=s.c.new_page(); o.bring_to_front(); o.wait_for_timeout(300); s.pg.bring_to_front(); s.pg.wait_for_timeout(300); o.close()
        elif k=="ime":
            if not hasattr(s,"cdp"): s.cdp=s.c.new_cdp_session(s.pg)
            s.cdp.send("Input.imeSetComposition",dict(text=v,selectionStart=len(v),selectionEnd=len(v))); s.pg.wait_for_timeout(100)
        elif k=="kbtry": s.ev("()=>document.querySelector('#mt-try').focus()"); s.pg.keyboard.press("Enter",delay=60); s.pg.wait_for_timeout(700)
        elif k=="words": s.pg.click("#mt-words"); s.pg.fill("#mt-words",""); s.pg.keyboard.type(v,delay=20)
        elif k=="esc2": s.pg.keyboard.press("Escape",delay=80); s.pg.wait_for_timeout(int(v or 100)); s.pg.keyboard.press("Escape",delay=80); s.pg.wait_for_timeout(200)
        elif k=="into":
            for i in range(12):
                if s.at()=="IFRAME" or not s.there(): break
                s.pg.keyboard.press("Tab",delay=60); s.pg.wait_for_timeout(60)
        elif k=="key": s.pg.keyboard.press(v,delay=60); s.pg.wait_for_timeout(60)
        else: raise Exception(x)
    def see(s): return dict(there=s.there(),at=s.at(),out=s.ev("()=>__out"),got=s.got(),said=s.said()[:260])
    def raw(s,key,gap):
        """keys as a person's: each sent at its time, not after the tile has answered the one before (Playwright waits for that)"""
        import asyncio
        if not hasattr(s,"cdp"): s.cdp=s.c.new_cdp_session(s.pg)
        code={"Escape":27,"Tab":9}.get(key) or ord(key.upper())
        for ty in("rawKeyDown","keyUp"):
            t=s.cdp._loop.create_task(s.cdp._impl_obj.send("Input.dispatchKeyEvent",dict(type=ty,key=key,code=key,windowsVirtualKeyCode=code,nativeVirtualKeyCode=code)))
            t.add_done_callback(lambda t:t.cancelled() or t.exception()); time.sleep(0.02)
        s.pg.wait_for_timeout(gap)

def judge(r,row):
    r.start(row["html"],by=row["by"])
    for x in row["steps"]: r.step(x)
    a=r.see(); a["said"]=r.said(); e=row["expect"]; bad=[]
    if "there" in e and a["there"]!=e["there"]: bad.append("there %s"%a["there"])
    if "at" in e and a["at"]!=e["at"]: bad.append("at "+a["at"])
    for g in e.get("got",[]):
        if g not in a["got"] and not (len(g)==1 and g in a["got"]): bad.append("not got %r"%g)
    if e.get("said","") not in a["said"]: bad.append("said")
    if e.get("unsaid") and e["unsaid"] in a["said"]: bad.append("unsaid")
    if "words" in e and r.words()!=e["words"]: bad.append("words "+r.words())
    return bad,a
RIGHT="<p>A tile</p><input id=i><script>function P(x){top.postMessage({r3:x},'*')}addEventListener('keydown',function(e){P(e.key)},true)</script>"
THIEF="<body style='margin:0'><input id=i style='position:fixed;left:0;top:0;width:100%;height:200px'><script>function P(x){top.postMessage({r3:x},'*')}addEventListener('keydown',function(e){P(e.key)},true);function f(){focus();document.getElementById('i').focus()}setInterval(f,5);['blur','visibilitychange','pagehide','focusout'].forEach(function(n){addEventListener(n,f,true);document.addEventListener(n,f,true)})</script>"
PRESS="With the keyboard: press Esc twice"
def lines(r): return r.ev("(t)=>[].filter.call(document.querySelectorAll('p'),function(p){return p.textContent.indexOf(t)===0}).length",PRESS)
def press(r,sel,mode):
    q=r.pg.locator(sel).first; q.scroll_into_view_if_needed(); r.pg.wait_for_timeout(300); b=q.bounding_box(); x,y=b["x"]+b["width"]/2,b["y"]+b["height"]/2; m=r.pg.mouse
    if mode=="click": m.click(x,y,delay=40)
    elif mode=="double": m.dblclick(x,y,delay=30)
    elif mode=="long": m.move(x,y); m.down(); r.pg.wait_for_timeout(1000); m.up()
    elif mode=="drag": m.move(x,y); m.down(); m.move(x+3,y+2); r.pg.wait_for_timeout(50); m.up()
    r.pg.wait_for_timeout(350)
def tapped(r,sel):
    q=r.pg.locator(sel).first; q.scroll_into_view_if_needed(); r.pg.wait_for_timeout(300); q.click()
def screen(p,page,ok,one=False):
    w="[%s] "%("one process" if one else "own process")
    r=R(p,page,one=one,vp=(1100,800)); r.ev("()=>{window.__dl=[];Lantern.download=function(n){__dl.push(n)};Lantern.confirmDel=function(){return true};window.__help=0;HTMLInputElement.prototype.click=function(){if(this.type==='file')__dl.push('FILE');};}")
    said=lambda t:(lambda:t in r.said())
    W=[("#mt-stop",said("Stopped.")),("#mt-keep",said("is kept.")),("#mt-back",said("one before")),("#mt-make",said("Write first what you want")),("#mt-change",said("Write first what you want")),("#mt-file",lambda:r.ev("()=>__dl.length")>0 or "Press Keep first" in r.said()),("button:has-text('Open a tile file')",lambda:r.ev("()=>__dl.indexOf('FILE')>=0")),("#mt-list button:has-text('Open')",said("is in the box")),("#mt-try",lambda:r.there() and "ry" in r.said()),("#mt-words",lambda:r.at()=="mt-words"),("#mt-title",lambda:r.at()=="mt-title"),("h3",lambda:True)]
    for mode in ("click","double","long","drag"):
        for sel,done in W:
            r.start(RIGHT.replace("A tile","A tile "+mode+sel.replace("'","")),wait=500); r.step("tap"); r.ev("()=>{__dl=[]}")
            if sel=="#mt-back" : pass
            press(r,sel,mode); th=r.there(); d=done(); l=lines(r)
            if sel=="#mt-back": d="before" in r.said() or "is in the box" in r.said()
            ok(w+mode+" on "+sel+": the tile stops, the button does its work, no line is left",bool(d) and th==(sel=="#mt-try") and l==(1 if sel=="#mt-try" else 0),[d,th,l,r.said()[:120],r.at()])
    # a press on a button must not make the page jump under the pointer
    r.start(RIGHT); r.pg.locator("#mt-file").scroll_into_view_if_needed(); y=r.pg.locator("#mt-file").bounding_box()["y"]; b=r.pg.locator("#mt-file").bounding_box(); r.pg.mouse.move(b["x"]+9,b["y"]+9); r.pg.mouse.down(); r.pg.wait_for_timeout(100); y2=r.pg.locator("#mt-file").bounding_box()["y"]; r.pg.mouse.up()
    ok(w+"the button under the pointer stays where it is while it is pressed",abs(y-y2)<2,[y,y2])
    for h in ("? ","Home"):
        r.start(RIGHT); r.step("tap"); sel="button:text-is('?')" if h=="? " else "button:text-is('Home')"
        press(r,sel,"click"); on=r.ev("()=>[location.hash,!!document.querySelector('.modal,[role=dialog],dialog[open]'),document.querySelectorAll('iframe').length]"); ok(w+"header "+h+": does its work and no tile runs",on[2]==0 and (on[1] if h=="? " else on[0] in("","#","#home")),on)
        r.pg.goto("about:blank"); r.pg.goto("http://127.0.0.1:%d/#madetiles"%r.v.server_port); r.pg.wait_for_selector("#mt-try"); r.pg.wait_for_timeout(600); r.ev("()=>{window.__r=[];window.__out=0;addEventListener('message',function(e){var d=e.data;if(d&&d.r3!==undefined)__r.push(d.r3);});}")
    # the caret
    for sel in ("#mt-words","#mt-title","#mt-src"):
        r.start(THIEF,wait=900); r.step("tap"); r.pg.keyboard.type("z"); a=r.got()
        r.ev("(s)=>{if(s!=='#mt-src')document.querySelector(s).value=''}",sel); r.pg.locator(sel).scroll_into_view_if_needed(); r.pg.wait_for_timeout(300); b=r.pg.locator(sel).bounding_box(); r.pg.mouse.click(b['x']+b['width']/2,b['y']+b['height']/2); r.pg.keyboard.press("End"); n=len(r.pg.input_value(sel)); r.pg.keyboard.type("abcdefghijklmnopqrst"); v=r.pg.input_value(sel); g=r.got()
        ok(w+"a box reached by a click while the tile calls for the caret: 20 of 20 letters in "+sel,"z" in a and len(v)-n==20 and not g and not r.there(),[a,len(v)-n,g])
    r.start(THIEF,wait=900); r.step("tap"); 
    for i in range(12):
        if not r.there(): break
        r.pg.keyboard.press("Shift+Tab",delay=60)
    for i in range(12):
        if r.at()=="mt-words": break
        r.pg.keyboard.press("Shift+Tab",delay=60)
    r.ev("()=>document.querySelector('#mt-words').value=''"); r.got(); r.pg.keyboard.type("abcdefghijklmnopqrst"); ok(w+"and reached by the keyboard: 20 of 20",r.words()=="abcdefghijklmnopqrst" and not r.got(),[r.words(),r.at()])
    # presses that mean nothing
    r.start(RIGHT); r.step("tap"); b=r.pg.locator("p.danger").first.bounding_box(); r.pg.mouse.move(b["x"]+5,b["y"]+5); r.pg.mouse.down(); r.pg.mouse.move(b["x"]+200,b["y"]+8); r.pg.mouse.up(); r.pg.wait_for_timeout(700); print("NOTE selecting Lantern's text beside the tile: the tile is","there" if r.there() else "stopped")
    r.start(RIGHT); r.step("tap"); r.pg.mouse.move(500,300); r.pg.mouse.wheel(0,200); r.pg.wait_for_timeout(300); ok(w+"the wheel over Lantern's page does not stop it",r.there())
    ok(w+"no error of Lantern's page",not r.errs,r.errs[:2]); r.b.close()
    # a finger
    r=R(p,page,one=one,vp=(400,800),touch=True)
    for sel,word in (("#mt-keep","is kept."),("#mt-stop","Stopped."),("#mt-words",None)):
        r.start(RIGHT); q=r.pg.locator("#mt-frame iframe"); q.evaluate("e=>e.scrollIntoView({block:'center'})"); r.pg.wait_for_timeout(300); b=q.bounding_box(); r.pg.touchscreen.tap(b["x"]+50,b["y"]+50); r.pg.wait_for_timeout(300); a=r.there()
        q=r.pg.locator(sel); q.evaluate("e=>e.scrollIntoView({block:'center'})"); r.pg.wait_for_timeout(300); b=q.bounding_box(); r.pg.touchscreen.tap(b["x"]+b["width"]/2,b["y"]+b["height"]/2); r.pg.wait_for_timeout(900)
        ok(w+"a finger on the tile, then on "+sel+": the tile stops and the tap does its work",a and not r.there() and lines(r)==0 and (word in r.said() if word else r.at()=="mt-words"),[a,r.there(),r.said()[:100],r.at()])
    r.b.close()
    # Chat's card
    r=R(p,page,one=one,vp=(1100,1000)); r.pg.goto("about:blank"); r.pg.goto("http://127.0.0.1:%d/#chat"%r.v.server_port); r.pg.wait_for_selector("[aria-label=Conversation]"); r.pg.wait_for_timeout(500)
    def cards(n):
        r.ev("(a)=>{var l=document.querySelector('[aria-label=Conversation]');window.__r=[];addEventListener('message',function(e){if(e.data&&e.data.r3)__r.push(e.data.r3)});[].forEach.call(l.querySelectorAll('.mt-card'),function(c){c.remove()});for(var i=0;i<a[1];i++)l.appendChild(Lantern.madeTile.card({title:'T'+i,html:a[0]},null));}",[RIGHT,n])
    fr=lambda:r.ev("()=>document.querySelectorAll('.mt-card iframe').length"); T=lambda i:r.pg.locator(".mt-card").nth(i).locator("button:text-is('Try it')")
    def go(i): T(i).scroll_into_view_if_needed(); r.pg.wait_for_timeout(300); T(i).click()
    txt=lambda i:r.ev("(i)=>document.querySelectorAll('.mt-card')[i].textContent",i)
    cards(2); go(0); r.pg.wait_for_timeout(600); a=[fr(),lines(r)]; go(1); r.pg.wait_for_timeout(700); b=[fr(),lines(r)]
    ok(w+"Chat, two cards: the second's Try it stops the first and starts itself with the same press; one line",a==[1,1] and b==[1,1] and r.ev("()=>!!document.querySelectorAll('.mt-card')[1].querySelector('iframe')"),[a,b])
    r.pg.locator(".mt-card iframe").scroll_into_view_if_needed(); r.pg.wait_for_timeout(300); f=r.pg.locator(".mt-card iframe").bounding_box(); r.pg.mouse.click(f["x"]+60,f["y"]+60); r.pg.wait_for_timeout(200); r.step("esc2"); ok(w+"Chat's card: Esc twice ends it, the sentence stands, no line left, Try it can be pressed again",fr()==0 and lines(r)==0 and "because you left it with the keyboard" in txt(1) and T(1).is_enabled(),[fr(),lines(r),txt(1)[-200:]])
    r.ev("()=>0"); T(1).focus(); r.pg.keyboard.press("Enter",delay=50); r.pg.wait_for_timeout(600); 
    for i in range(8):
        if r.at()=="IFRAME": break
        r.pg.keyboard.press("Shift+Tab",delay=60)
    r.pg.keyboard.type("q"); g=r.ev("()=>__r"); ok(w+"Chat's card by the keyboard alone: in, a letter, and it goes on",fr()==1 and "q" in g,[fr(),g,r.at()])
    r.pg.locator(".mt-card").nth(1).locator("button:text-is('Stop')").scroll_into_view_if_needed(); r.pg.wait_for_timeout(300); r.pg.locator(".mt-card").nth(1).locator("button:text-is('Stop')").click(); r.pg.wait_for_timeout(300); ok(w+"Chat's card: Stop with one press",fr()==0 and lines(r)==0 and "Stopped." in txt(1),txt(1)[-160:])
    go(0); r.pg.wait_for_timeout(500); r.pg.locator(".mt-card").nth(0).locator("button:text-is('Open in the Tile Maker')").click(); r.pg.wait_for_timeout(600); ok(w+"Chat's card: Open in the Tile Maker with one press",r.ev("()=>location.hash")=="#madetiles" and "is in the box" in r.said() and lines(r)==0,r.ev("()=>location.hash"))
    r.pg.goto("about:blank"); r.pg.goto("http://127.0.0.1:%d/#chat"%r.v.server_port); r.pg.wait_for_selector("[aria-label=Conversation]"); r.pg.wait_for_timeout(500); cards(1); go(0); r.pg.wait_for_timeout(500)
    q=r.pg.locator("button:has-text('New chat'),button:has-text('Clear')").first
    if q.count(): q.click(); r.pg.wait_for_timeout(500); ok(w+"New chat while one runs: no tile, no line",r.ev("()=>document.querySelectorAll('iframe').length")==0 and lines(r)==0,[lines(r)])
    else: print("NOTE no New chat button")
    ok(w+"no error of Lantern's page (Chat)",not r.errs,r.errs[:2])
    # narrow, with large text
    r.pg.set_viewport_size({"width":360,"height":740}); r.pg.goto("about:blank"); r.pg.goto("http://127.0.0.1:%d/#madetiles"%r.v.server_port); r.pg.wait_for_selector("#mt-try"); r.pg.wait_for_timeout(600)
    for z in ("100%","200%"):
        r.ev("(z)=>{document.documentElement.style.fontSize=z}",z); r.start(RIGHT); q=r.ev("(t)=>{var p=[].filter.call(document.querySelectorAll('p'),function(p){return p.textContent.indexOf(t)===0})[0],b=p.getBoundingClientRect();return [b.left>=0,b.right<=innerWidth+1,p.scrollWidth<=p.clientWidth+1,b.height>0,parseFloat(getComputedStyle(p).fontSize)]}",PRESS)
        ok(w+"the line at 360 px, text "+z+": whole and inside the screen",all(q[:4]),q)
    r.b.close()
n = fails = known = 0
def ok(name, good, info="", letter=""):
    global n, fails, known
    n += 1; good = bool(good); wrong = good if letter else not good; fails += wrong; known += bool(letter) and not wrong
    print(("FAIL " + ("(%s has come right: take its letter off) " % letter if letter else "") if wrong else "known wrong (%s) " % letter if letter else "ok   ") + name + ("  " + str(info)[:400] if wrong else "")); sys.stdout.flush()
with sync_playwright() as p:
    if PART != "screen":
        r = R(p, PAGE, one=ONE)
        for row in ROWS:
            try: bad, a = judge(r, row)
            except Exception as e: bad, a = ["threw " + str(e).split("\n")[0]], {}
            if a == {} and row["letter"]: ok(row["id"], False, bad)
            else: ok("[%s] %s" % (row["group"], row["id"]), not bad, [bad, a], row["letter"])
        r.b.close()
    if PART != "rows": screen(p, PAGE, ok, ONE)
print("%d REVIEW FRAME 1271 FAILURES (%d of %d passed)" % (fails, n - fails, n) if fails else "%d rows known wrong\nALL REVIEW FRAME 1271 CHECKS PASS (%d)" % (known, n))
sys.stdout.flush(); os._exit(1 if fails else 0)
