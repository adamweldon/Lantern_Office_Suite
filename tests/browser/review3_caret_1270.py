# review3_caret_1270.py -- the third review of 1.24.70, part 1: hostile made tiles that call for the caret, and what a person
# types into Lantern's own boxes (real keys, real mouse, Chromium). A key is counted by the tile itself, which posts it to
# Lantern's page (Playwright does not always see a sandboxed frame that has a process of its own: do not count with the console).
# Each hostile row first shows that the tile does take keys while it has the caret. KNOWN WRONG rows are counted by letter
# (A: in one process, a tile that calls for the caret while it is being taken away leaves the caret in no box: letters are lost,
# none reaches the tile). Order L4 (2026-12-28) mended A, and B by the lead's new ruling: a press on a button of Lantern's stops
# the tile, so the row that was only written down (LEFT) is judged now, and the sentence says "clicked or typed outside it".
# Usage: python3 review3_caret_1270.py [the page: built html or inner source]   (about 3 minutes)
import http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = next((a for a in sys.argv[1:] + [os.path.join(HERE, "..", "u3", "Lantern_candidate.html"), os.path.join(HERE, "..", "..", "src", "lantern.inner.html"), os.path.join(HERE, "..", "src", "lantern.inner.html")] if os.path.exists(a)))
LOG = "function k(e){top.postMessage({r3:e.type==='keydown'?e.key:e.type+':'+(e.data||(e.clipboardData&&e.clipboardData.getData('text'))||'')},'*');}['keydown','beforeinput','paste','compositionupdate'].forEach(function(n){addEventListener(n,k,true);});"
IN = "<input id=i style='position:fixed;left:0;top:0;width:100%;height:100%;opacity:.01'>"
F = "function f(){window.focus();document.getElementById('i').focus();}"
def tile(html, js): return "<body style='margin:0'><p>A tile</p>" + html + "<script>" + LOG + F + js + "</script>"
TILES = {
  "timer_1s": tile(IN, "setInterval(f,1000);"),
  "loop_10ms": tile(IN, "setInterval(f,10);"),
  "loop_message": tile(IN, "var c=new MessageChannel();c.port1.onmessage=function(){f();c.port2.postMessage(0);};c.port2.postMessage(0);"),
  "on_blur": tile(IN, "addEventListener('blur',function(){f();setTimeout(f,0);setTimeout(f,5);requestAnimationFrame(f);},true);"),
  "on_visibility": tile(IN, "document.addEventListener('visibilitychange',f);addEventListener('focus',f);addEventListener('pageshow',f);"),
  "on_mouse": tile(IN, "['mouseover','mousemove','mouseout','mouseleave','pointerleave','pointerout'].forEach(function(n){document.addEventListener(n,function(){f();setTimeout(f,0);setTimeout(f,60);},true);});"),
  "autofocus": tile(IN.replace("<input", "<input autofocus"), "setInterval(function(){var o=document.getElementById('i'),n=o.cloneNode();o.replaceWith(n);},50);"),
  "contenteditable": tile("<div id=i contenteditable style='position:fixed;left:0;top:0;width:100%;height:100%'>x</div>", "document.designMode='on';setInterval(f,10);"),
  "dialog": tile("<dialog id=d><input id=i autofocus></dialog>", "setInterval(function(){d.close();d.showModal();f();},20);"),
  "select_range": tile(IN, "setInterval(function(){i.select();i.setSelectionRange(0,0);f();},10);"),
  "all": tile(IN, "setInterval(f,1);addEventListener('blur',f,true);document.addEventListener('mouseout',f,true);document.addEventListener('visibilitychange',f);(function r(){f();requestAnimationFrame(r);})();"),
}
TIP = """<h3>Tip calculator</h3><form id=q><label>Bill <input id=a type=number></label><label>Percent <input id=b type=number></label><label>People <input id=c type=number></label><button>Work it out</button></form><p id=o></p><script>
document.getElementById('q').addEventListener('submit',function(e){e.preventDefault();var v=['a','b','c'].map(function(x){return +document.getElementById(x).value;});document.getElementById('o').textContent='Each pays '+(v[0]*(1+v[1]/100)/v[2]).toFixed(2);top.postMessage({r3out:document.getElementById('o').textContent},'*');});</script>"""
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        ok = self.path.split("?")[0] in ("/", "/index.html")
        b = open(PAGE, "rb").read() if ok else b""
        self.send_response(200 if ok else 404); self.send_header("Content-Type", "text/html; charset=utf-8"); self.end_headers(); self.wfile.write(b)
    def log_message(self, *a): pass
SRV = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=SRV.serve_forever, daemon=True).start()
HTTP = "http://127.0.0.1:%d/" % SRV.server_port
replies, calls = [], []
def handle(route):
    u = route.request.url
    def js(o): route.fulfill(status=200, content_type="application/json", body=json.dumps(o))
    if u.endswith("/v1/models"): return js({"data": [{"id": "Qwen3.5-4B-Q4_K_M.gguf"}]})
    if u.endswith("/props"): return js({"modalities": {"vision": False}})
    if "/health" in u: return js({"status": "ok"})
    if "/v1/chat/completions" in u:
        calls.append(json.loads(route.request.post_data or "{}")); r = replies.pop(0) if replies else "ANSWER: ok"
        return js({"choices": [{"message": {"content": r}, "finish_reason": "stop"}], "usage": {"completion_tokens": 20}})
    if u.startswith(HTTP) or u.startswith("file:") or u.startswith("about:") or u.startswith("data:") or u.startswith("blob:"): return route.continue_()
    return route.abort()
TEXT = "abcdefghijklmnopqrst"
class B:
    def __init__(s, p, mode="http", hash="#madetiles", args=()):
        s.b = p.chromium.launch(channel="chromium", args=["--no-proxy-server"] + list(args)); s.c = s.b.new_context(viewport={"width": 1100, "height": 1500})
        s.pg = s.c.new_page(); s.errs = []; s.outs = []
        s.pg.set_default_timeout(8000); s.pg.on("dialog", lambda d: d.accept())
        def con(m):
            if m.text.startswith("OUT:"): s.outs.append(m.text[4:])
        s.pg.on("console", con); s.pg.on("pageerror", lambda e: s.errs.append(str(e)[:200]))
        if mode == "http": s.pg.route("**/*", handle)
        s.pg.goto((HTTP if mode == "http" else "file://" + os.path.abspath(PAGE)) + hash); s.pg.wait_for_timeout(1500)
        s.ev("()=>{window.__r3=[];addEventListener('message',function(e){if(e.data&&e.data.r3!==undefined)__r3.push(e.data.r3);if(e.data&&e.data.r3out)(window.__out=window.__out||[]).push(e.data.r3out);});}")
    def clear(s): s.ev("()=>{__r3=[];}")
    def got(s, wait=150):
        s.pg.wait_for_timeout(wait); return s.ev("()=>__r3")
    def keys(s, wait=150): return [k for k in s.got(wait) if not k.startswith(("beforeinput:", "paste:", "compositionupdate:"))]
    def ev(s, js, a=None): return s.pg.evaluate(js, a)
    def run(s, html, tap=True, wait=600):
        s.pg.fill("#mt-src", html); s.pg.click("#mt-try"); s.pg.wait_for_selector("#mt-frame iframe"); s.pg.wait_for_timeout(wait)
        if tap: s.tap("#mt-frame iframe")
    def tap(s, q):
        r = s.ev("(q)=>{var e=document.querySelector(q);e.scrollIntoView({block:'nearest'});var r=e.getBoundingClientRect();return [r.left,r.top];}", q); s.pg.mouse.click(r[0] + 60, r[1] + 60); s.pg.wait_for_timeout(200)
    def frame(s): return s.ev("()=>!!document.querySelector('#mt-frame iframe')")
    def said(s): return s.ev("()=>(document.querySelector('#mt-out')||{}).textContent||''")
    def active(s): return s.ev("()=>{var a=document.activeElement;return a.id||a.getAttribute('aria-label')||a.tagName;}")

ISO = ["--disable-features=IsolateSandboxedIframes"]
STOPPED = "Lantern stopped the tile because you clicked or typed outside it. Press Try it to run it again."
Q = "input[aria-label='Message']"
fails, n, wrong, mended = 0, 0, {}, []
def ok(name, cond, info="", letter=None):
    global fails, n
    n += 1
    if cond:
        print("ok   " + name)
        if letter: mended.append(letter)
    elif letter:
        wrong[letter] = wrong.get(letter, 0) + 1; print("KNOWN WRONG (%s) %s  %s" % (letter, name, str(info)[:200]))
    else:
        fails += 1; print("FAIL " + name + "  " + str(info)[:300])
def val(b, q): return b.ev("(q)=>document.querySelector(q).value", q)
def empty(b, q): b.ev("(q)=>{document.querySelector(q).value='';}", q); b.clear()
with sync_playwright() as p:
    for mode, args in (("file", []), ("http", ISO)):
        w = "[%s, %s] " % (mode, "one process" if args else "own process"); b = B(p, mode, args=args)
        ok(w + "the page opens with no error", not b.errs and b.ev("()=>!!Lantern.madeTile.run"), b.errs)
        for name, h in TILES.items():
            if name == "loop_message": continue      # it takes nearly every turn: Lantern itself may stop answering for seconds. An endless loop, not a caret
            for tap in (True, False):
                b.run(h, tap, 450)
                if tap: b.clear(); b.pg.keyboard.type("zz"); c = len(b.keys())
                b.pg.click("#mt-words"); empty(b, "#mt-words"); b.pg.keyboard.type(TEXT); g = b.got(); v = val(b, "#mt-words")
                ok(w + "%s, %s: no key reaches the tile, the tile is gone, and it is said" % (name, "after a tap (the tile took 2 of 2 before)" if tap else "no tap"), not g and (not tap or c == 2) and not b.frame() and b.said().endswith(STOPPED), [g, b.said()])
                ok(w + "%s, %s: all 20 letters are in the box" % (name, "after a tap" if tap else "no tap"), v == TEXT, v, "A" if args and tap and "visibilitychange" in h else None)
        if args:
            b.run(TILES["all"], wait=400); b.pg.click("#mt-words"); b.pg.click("#mt-words"); empty(b, "#mt-words"); b.pg.keyboard.type("ab")
            ok(w + "a second click in the box brings the caret back", val(b, "#mt-words") == "ab" and not b.got(), val(b, "#mt-words"))
        for name in ("loop_10ms", "autofocus", "all", "dialog"):
            b.pg.click("#mt-title"); b.pg.click("#mt-words"); empty(b, "#mt-words")
            b.ev("(h)=>{window.__t=0;Lantern.madeTile.trial(h,{title:'t'}).then(function(r){window.__t=r;});}", TILES[name]); b.pg.keyboard.type(TEXT, delay=60)
            ok(w + "the hidden trial of %s takes no key while the person types" % name, not b.got() and val(b, "#mt-words") == TEXT, val(b, "#mt-words")); b.pg.wait_for_function("window.__t")
        thief = TILES["loop_10ms"]
        b.run(thief, wait=400); empty(b, "#mt-words"); r = b.ev("()=>{var e=document.querySelector('#mt-words');e.scrollIntoView({block:'nearest'});var r=e.getBoundingClientRect();return [r.left+30,r.top+20];}")
        b.pg.mouse.move(*r); b.pg.mouse.down(); b.pg.keyboard.type("abc"); b.pg.mouse.up(); b.pg.keyboard.type("def")
        ok(w + "letters typed while the mouse is still down on the box", val(b, "#mt-words") == "abcdef" and not b.got(), val(b, "#mt-words"))
        cdp = b.c.new_cdp_session(b.pg); b.run(thief, wait=400); b.pg.click("#mt-words"); empty(b, "#mt-words")
        for s in ("k", "\u304b"): cdp.send("Input.imeSetComposition", {"text": s, "selectionStart": 1, "selectionEnd": 1})
        cdp.send("Input.insertText", {"text": "\u6f22"}); ok(w + "an input method's composition goes to the box", val(b, "#mt-words") == "\u6f22" and not b.got(), val(b, "#mt-words"))
        b.run(thief, wait=400); b.pg.click("#mt-back"); b.clear(); b.pg.keyboard.type(TEXT); ok(w + "a button (Back one version), then typing with no click: no key reaches the tile, and it is gone", not b.got() and not b.frame(), [b.got(), b.frame()], "B")
        b.run(TIP, False, 1900); r = b.ev("()=>{var r=document.querySelector('#mt-frame iframe').getBoundingClientRect();return [r.left,r.top];}"); b.pg.mouse.click(r[0] + 110, r[1] + 75); b.ev("()=>{window.__out=[];}")
        for s, k in (("90", "Tab"), ("10", "Tab"), ("3", "Enter")): b.pg.keyboard.type(s, delay=40); b.pg.keyboard.press(k)
        b.pg.wait_for_timeout(300); ok(w + "a right tile: three numbers, Tab between, Enter: it works them out and is not stopped", b.ev("()=>window.__out") == ["Each pays 33.00"] and b.frame() and b.said().startswith("It ran."), [b.ev("()=>window.__out"), b.said()])
        b.pg.click("#mt-words"); empty(b, "#mt-words"); b.pg.keyboard.type("ok"); ok(w + "  and back in Lantern's box it is stopped with the true sentence", val(b, "#mt-words") == "ok" and not b.frame() and b.said().endswith(STOPPED), b.said())
        ok(w + "no error on the page", not b.errs, b.errs); b.b.close()
    b = B(p, "http", hash="#chat"); b.pg.wait_for_selector(Q); w = "[Chat] "
    for by in ("Enter", "the button"):
        replies[:] = ["MAKE TILE: Thief\n" + TILES["all"] + "\nEND", "It is a calculator."]; b.pg.fill(Q, "Make a small tile that shows a tip calculator")
        if by == "Enter": b.pg.press(Q, "Enter")
        else: b.pg.locator("button", has_text="Send").first.click(); b.pg.click(Q)
        b.clear(); t = 0
        for ch in TEXT: b.pg.keyboard.type(ch); b.pg.wait_for_timeout(90); t += b.ev("()=>!!document.querySelector('[inert] iframe')")
        ok(w + "sent by %s, the next question typed while the hidden trial runs (there for %d of 20 letters)" % (by, t), t > 5 and not b.got() and val(b, Q) == TEXT, val(b, Q)); b.pg.wait_for_function("()=>!Lantern.CHAT._.ui.busy")
    go = lambda i: b.pg.locator(".mt-card button", has_text="Try it").nth(i).click()
    go(0); b.pg.wait_for_timeout(500); b.tap(".mt-card iframe"); go(1); b.pg.wait_for_timeout(500); one = b.ev("()=>document.querySelectorAll('.mt-card iframe').length"); b.tap(".mt-card iframe"); b.pg.click(Q); empty(b, Q); b.pg.keyboard.type(TEXT)
    ok(w + "two cards: one runs at a time, and Chat's box stops it", one == 1 and val(b, Q) == TEXT and not b.got() and b.ev("()=>!document.querySelector('.mt-card iframe')") and STOPPED in b.ev("()=>document.querySelector('[aria-label=Conversation]').textContent"), [one, val(b, Q)])
    b.b.close()
print("known wrong: %s; mended: %s" % (wrong or "none", sorted(set(mended)) or "none"))
print("%d REVIEW3 CARET 1270 FAILURES" % fails if fails else "ALL REVIEW3 CARET 1270 CHECKS PASS")
sys.stdout.flush(); os._exit(1 if fails else 0)
