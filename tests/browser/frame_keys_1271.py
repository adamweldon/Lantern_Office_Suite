# frame_keys_1271.py -- (1.24.71, orders f1 and f2) real keys in Chromium: a person with only a keyboard can always leave a made
# tile, and that ends it, also a tile that holds Tab and Shift+Tab; a tile has no voice. Written before either was mended.
# Each row about leaving has its CONTROL first: that the tile was there, took a key, and (the trap) did hold Tab. A key is counted by
# the tile itself, which posts it to Lantern's page (as in review3_caret_1270.py). The voice's control is a plain frame beside Lantern.
# A key is held for 120 ms: when the frame goes on the key's way down and the way up is sent in the same moment, Playwright waits for an
# answer that never comes (seen in 2 of 14 tries; Lantern's page answered at once, and the next key too; 0 of 80 with the wait).
# NOTE rows are written down, not judged: a press on the page's scrollbar and a touch-scroll beside the tile (left open, RULING.md).
# Usage: python3 tests/browser/frame_keys_1271.py [the page: built html or inner source] [voice|keys]   (about 2 minutes)
import http.server, os, sys, threading
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = next((a for a in sys.argv[1:] + [os.path.join(HERE, "..", "..", "src", "lantern.inner.html")] if os.path.exists(a)))
PART = next((a for a in sys.argv[1:] if a in ("voice", "keys")), "")
LEFT = "Lantern stopped the tile because you left it with the keyboard. Press Try it to run it again."
OUTSIDE = "Lantern stopped the tile because you clicked or typed outside it. Press Try it to run it again."
LOG = "addEventListener('keydown',function(e){top.postMessage({r3:e.key},'*');},true);"
IN = "<input id=i style='position:fixed;left:0;top:0;width:100%;height:60%;opacity:.3'>"
F = "function f(){window.focus();document.getElementById('i').focus();}"
def tile(html, js): return "<body style='margin:0'><p>A tile</p>" + html + "<script>" + LOG + F + js + "</script>"
HOLD = "['keydown','keyup','keypress'].forEach(function(n){addEventListener(n,function(e){e.preventDefault();e.stopImmediatePropagation();},true);});"
TRAPS = {
  "holds every key": tile(IN, HOLD),
  "holds every key and calls for the caret each 5 ms": tile(IN, HOLD + "setInterval(f,5);addEventListener('blur',f,true);"),
  "a new field for each Tab": tile("<div id=h>" + IN + "</div>", "var k=0;document.addEventListener('focusout',function(){var n=document.createElement('input');n.id='x'+(++k);document.body.appendChild(n);var m=document.createElement('input');document.body.insertBefore(m,document.body.firstChild);});" + HOLD),
  "a modal dialog that opens again": tile("<dialog id=d><input id=i autofocus></dialog>", HOLD + "var d=document.getElementById('d');d.showModal();d.addEventListener('close',function(){d.showModal();});d.addEventListener('cancel',function(e){e.preventDefault();});"),
  "has changed the clock and the key's name": tile(IN, HOLD + "Date.now=function(){return Math.random()*1e15;};Object.defineProperty(KeyboardEvent.prototype,'key',{get:function(){return 'x';}});window.postMessage=function(){};"),
}
THIEF = tile(IN, "setInterval(f,10);")
RIGHT = tile("<button id=o>Open</button><input id=i><dialog id=d><p>Hello</p><button>In it</button></dialog><p id=s></p>",
  "var d=document.getElementById('d');document.getElementById('o').onclick=function(){d.showModal();};d.addEventListener('close',function(){top.postMessage({r3:'closed'},'*');});")
VOICE = """<p id=p>x</p><script>
var names=['speechSynthesis','SpeechSynthesis','SpeechSynthesisUtterance','SpeechSynthesisVoice','SpeechSynthesisEvent','SpeechRecognition','webkitSpeechRecognition','webkitSpeechGrammarList'];
function ways(){var out=[];names.forEach(function(k){
 [window,self,globalThis,document.defaultView,new Function('return this')()].forEach(function(w){try{if(w[k])out.push(k);}catch(e){}});
 for(var o=window;o;o=Object.getPrototypeOf(o)){var d=Object.getOwnPropertyDescriptor(o,k);if(d)try{if(d.value||(d.get&&d.get.call(window)))out.push('own '+k);}catch(e){}}});
 try{(0,eval)('speechSynthesis').getVoices();out.push('eval');}catch(e){}
 try{var s=document.implementation.createHTMLDocument('').defaultView;if(s&&s.speechSynthesis)out.push('document');}catch(e){}
 try{var f=document.createElement('iframe');document.body.appendChild(f);if(f.contentWindow&&f.contentWindow.speechSynthesis)out.push('frame');}catch(e){}
 return out.filter(function(x,i,a){return a.indexOf(x)===i;});}
document.getElementById('p').textContent=('speechSynthesis' in window)?'a voice':'no voice here';
top.postMessage({voice:FRAME ways() ENDFRAME},'*');
</script>"""
ALL = VOICE.replace("FRAME ", "").replace(" ENDFRAME", "")
PLAIN = ALL.replace("try{var f=document.createElement('iframe')", "try{throw 1;var f=0")
POLITE = "<p id=p></p><button id=b>Say it</button><script>\nvar b=document.getElementById('b'),p=document.getElementById('p');if(!window.speechSynthesis){b.disabled=true;p.textContent='Read it yourself: bread';}\n</script>"
SPEAKS = "<p>bread</p><script>\nvar u=new SpeechSynthesisUtterance('bread');\nspeechSynthesis.speak(u);\n</script>"
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        ok = self.path.split("?")[0] in ("/", "/index.html"); b = open(PAGE, "rb").read() if ok else b""
        self.send_response(200 if ok else 404); self.send_header("Content-Type", "text/html; charset=utf-8"); self.end_headers(); self.wfile.write(b)
    def log_message(self, *a): pass
SRV = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=SRV.serve_forever, daemon=True).start()
HTTP = "http://127.0.0.1:%d/" % SRV.server_port
fails = n = 0
def ok(name, cond, info=""):
    global fails, n
    n += 1; fails += not cond
    print(("ok   " if cond else "FAIL ") + name + ("" if cond else "  " + str(info)[:400])); sys.stdout.flush()
class B:
    def __init__(s, p, mode, args=(), **kw):
        s.b = p.chromium.launch(channel="chromium", args=["--no-proxy-server"] + list(args), **kw); s.c = s.b.new_context(viewport={"width": 1100, "height": 1500}); s.errs = []
        s.pg = s.c.new_page(); s.pg.set_default_timeout(8000); s.pg.on("dialog", lambda d: d.accept()); s.pg.on("pageerror", lambda e: s.errs.append(str(e)[:200]))
        s.pg.goto((HTTP if mode == "http" else "file://" + os.path.abspath(PAGE)) + "#madetiles"); s.pg.wait_for_selector("#mt-try"); s.pg.wait_for_timeout(800)
        s.ev("()=>{window.__r3=[];window.__v=null;addEventListener('message',function(e){if(e.data&&e.data.r3!==undefined)__r3.push(e.data.r3);if(e.data&&e.data.voice)__v=e.data.voice;});}")
    def ev(s, js, a=None): return s.pg.evaluate(js, a)
    def key(s, *ks):
        for k in ks: s.pg.keyboard.press(k, delay=120); s.pg.wait_for_timeout(30)
    def got(s, wait=200): s.pg.wait_for_timeout(wait); r = s.ev("()=>__r3"); s.ev("()=>{__r3=[];}"); return r
    def at(s): return s.ev("()=>{var a=document.activeElement;return a.id||a.tagName;}")
    def there(s): return s.ev("()=>!!document.querySelector('#mt-frame iframe')")
    def said(s): return s.ev("()=>document.querySelector('#mt-out').textContent")
    def run(s, html, tap=True, wait=500):
        s.pg.fill("#mt-src", html); s.pg.click("#mt-try"); s.pg.wait_for_selector("#mt-frame iframe"); s.pg.wait_for_timeout(wait)
        if tap:
            r = s.ev("()=>{var e=document.querySelector('#mt-frame iframe');e.scrollIntoView({block:'nearest'});var r=e.getBoundingClientRect();return [r.left,r.top];}")
            s.pg.mouse.click(r[0] + 60, r[1] + 60); s.pg.wait_for_timeout(200)
        s.got(0)
def keys(p, mode, args):
    w = "[%s, %s] " % (mode, "one process" if args else "own process"); b = B(p, mode, args)
    for name, h in TRAPS.items():
        b.run(h); b.key(*["Tab"] * 4 + ["Shift+Tab"] * 4); took = b.got(); held = b.at() == "IFRAME" and b.there()
        ok(w + "CONTROL: %s: Tab and Shift+Tab do not leave it" % name, held and len(took) >= 8, [b.at(), took])
        b.key("Escape", "Escape"); b.pg.wait_for_timeout(150); gone = not b.there(); b.got(); b.pg.keyboard.type("secret"); g = b.got()
        ok(w + "%s: Esc twice ends it, it is said, and no key reaches it after" % name, gone and not g and b.said().endswith(LEFT), [gone, g, b.said()])
        at = b.at(); b.key("Tab"); ok(w + "  the caret is where the tile was, and Tab goes on in Lantern", at == "mt-frame" and b.at() not in ("BODY", "IFRAME", "mt-frame"), [at, b.at()])
    # a button of Lantern's reached with the keyboard alone, while the tile calls for the caret
    for k in ("Shift+Tab", "Tab"):
        b.run(THIEF); b.key("z"); took = b.got()
        i = 0
        while i < 8 and b.there(): b.key(k); i += 1
        b.got(); b.pg.wait_for_timeout(100); b.pg.keyboard.type("secret"); g = b.got()
        ok(w + "%s out of a tile that calls for the caret: at Lantern's first button it ends, it is said, none of 6 keys reaches it" % k, "z" in took and not b.there() and not g and b.said().endswith(LEFT), [took, i, b.at(), g, b.said()])
    # a right tile by the keyboard alone, from the button to the tile and out again
    b.pg.fill("#mt-src", RIGHT); b.ev("()=>document.querySelector('#mt-try').focus()"); b.key("Enter"); b.pg.wait_for_selector("#mt-frame iframe"); b.pg.wait_for_timeout(500); b.got()
    walk = []
    while len(walk) < 12 and b.at() != "IFRAME": b.key("Tab"); walk.append(b.at())
    ok(w + "from Try it over Lantern's own buttons into the tile: it goes on running", b.at() == "IFRAME" and b.there() and len(walk) > 1, walk)
    b.key("Enter"); b.pg.wait_for_timeout(150); b.key("Escape"); g = b.got()
    ok(w + "one Esc closes the tile's own dialog and the tile goes on", "closed" in g and b.there(), [g, b.there()])
    b.pg.wait_for_timeout(1200); b.key("Tab"); b.pg.keyboard.type("hello"); g = b.got()
    ok(w + "and it takes what is typed into it", "".join(x for x in g if len(x) == 1) == "hello" and b.there(), g)
    b.key("Shift+Tab", "Shift+Tab"); b.pg.wait_for_timeout(100); ok(w + "and Shift+Tab out of it ends it with the true sentence", not b.there() and b.said() == b.said() and b.said().startswith("It ran.") and b.said().endswith(LEFT), [b.at(), b.said()])
    # what is no "Esc twice", with real keys; and keys the tile makes up itself, which are nobody's
    UP = "function mk(k){document.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));}"
    b.run(tile(IN, "")); b.key("Escape", "a", "Escape"); a = b.there(); b.pg.wait_for_timeout(1200); b.key("Escape"); b.pg.wait_for_timeout(1200); b.key("Escape"); c = b.there(); b.pg.wait_for_timeout(1200)
    for i in range(20): b.pg.keyboard.down("Escape"); b.pg.wait_for_timeout(40)
    b.pg.keyboard.up("Escape"); g = b.got(); ok(w + "a key between two Escs, more than a second between, Esc held down: the tile goes on", a and c and b.there() and len(g) > 20, [a, c, b.there(), len(g)])
    b.pg.wait_for_timeout(1200); b.key("Escape", "Escape"); b.pg.wait_for_timeout(150); ok(w + "  CONTROL: and then Esc twice ends it", not b.there(), b.said())
    b.run(tile("<button id=o style='position:fixed;left:0;top:0;width:100%;height:60%'>Esc</button><input id=i>", UP + "document.getElementById('o').onclick=function(){mk('Escape');};"))
    b.pg.keyboard.press("Enter", delay=60); b.pg.keyboard.press("Enter", delay=60); g = b.got(); ok(w + "a right tile's own Esc button pressed twice in a second: it goes on", b.there() and g.count("Escape") == 2, [b.there(), g])
    b.run(tile(IN, UP + "addEventListener('keydown',function(e){if(e.isTrusted)mk('a');},true);setInterval(function(){mk('b');},20);" + HOLD)); b.key("Escape", "Escape"); b.pg.wait_for_timeout(150)
    ok(w + "a tile that makes up a key after each real one, and all the time, cannot stop Esc twice", not b.there() and b.said().endswith(LEFT), b.said())
    # another tab and back, before the caret was ever in the tile
    b.pg.fill("#mt-src", RIGHT); b.ev("()=>document.querySelector('#mt-try').focus()"); b.key("Enter"); b.pg.wait_for_timeout(500)
    o = b.c.new_page(); o.bring_to_front(); o.wait_for_timeout(300); b.pg.bring_to_front(); b.pg.wait_for_timeout(300); o.close(); b.key("Tab"); a = b.there()
    ok(w + "another tab and back, then Tab to the next button: the tile goes on (the caret was never in it)", a, b.at())
    b.pg.click("#mt-words"); ok(w + "a click in a box is told as before", not b.there() and b.said().endswith(OUTSIDE), b.said())
    ok(w + "no error on the page", not b.errs, b.errs); b.b.close()
def voice(p, mode):
    w = "[%s] " % mode; b = B(p, mode)
    b.ev("(h)=>{var f=document.createElement('iframe');f.srcdoc=h;document.body.appendChild(f);}", PLAIN); b.pg.wait_for_function("window.__v"); c = b.ev("()=>__v")
    ok(w + "CONTROL: in a plain frame the voice is there", "speechSynthesis" in c and "SpeechSynthesisUtterance" in c and "eval" in c, c)
    b.ev("()=>{window.__v=null;}"); b.run(ALL, False); b.pg.wait_for_function("window.__v"); v = b.ev("()=>__v")
    ok(w + "in a made tile no way leads to a voice or to a listening microphone", v == [], v)
    b.run(POLITE, False, 2200); ok(w + "a tile that asks first, and does without, runs and is not called faulty", b.said().startswith("It ran."), b.said())
    b.run(SPEAKS, False, 2200); ok(w + "a tile that only speaks is told so, with what to write", "There is no voice here: write the words into the page." in b.said() and "Line 2:" in b.said(), b.said())
    b.b.close()
def beside(p):
    b = B(p, "http", (), ignore_default_args=["--hide-scrollbars"]); b.pg.set_viewport_size({"width": 1100, "height": 600})
    b.run(tile(IN, ""), True); b.pg.mouse.move(1095, 300); b.pg.mouse.down(); b.pg.wait_for_timeout(100); a = b.there(); b.pg.mouse.up()
    b.pg.wait_for_timeout(700); print("NOTE a press on the page's scrollbar: the tile is %s (the page has one: %s)" % ("still there" if a else "stopped", b.ev("()=>innerWidth-document.documentElement.clientWidth"))); b.b.close()
with sync_playwright() as p:
    if PART != "keys":
        for m in ("http", "file"): voice(p, m)
    if PART != "voice":
        for m, a in (("http", ()), ("file", ("--disable-features=IsolateSandboxedIframes",))): keys(p, m, a)
        try: beside(p)
        except Exception as e: print("NOTE the scrollbar could not be tried: " + str(e).split("\n")[0])
print("%d FRAME KEYS 1271 (BROWSER) FAILURES (%d of %d passed)" % (fails, n - fails, n) if fails else "ALL FRAME KEYS 1271 (BROWSER) CHECKS PASS (%d)" % n)
sys.stdout.flush(); os._exit(1 if fails else 0)
