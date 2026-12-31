# review2_frame_1271.py -- the second review of the closed frame, candidate 1.24.71, by one who wrote none of it. Real keys and presses
# in Chromium, through the Tile Maker's screen; the tile's own page is read from inside. Inputs, each with what MUST happen:
# tests/fixtures/review2_1271_frame/inputs.json (FINDINGS.md beside it). A row with a letter is KNOWN WRONG: it passes while it is
# wrong and fails when it comes right (then take the letter off). Right rows have a CONTROL: the same tile and steps in a plain
# sandboxed frame without Lantern (part "plain"). "raw" keys are sent at their own time, as a person's are.
# Rows whose page is read from inside run with the tile in Lantern's own process: in a process of its own the driver often lost sight of
# the tile (its page stood on the screen). The hostile rows that need no reading run with the tile in its own process, as a person's do.
# Usage: python3 tests/browser/review2_frame_1271.py [the page] [rows|plain] [only=<pattern>] [say]   (about 6 minutes)
import html as H_, http.server, json, os, re, sys, threading, time
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); A = sys.argv[1:]
PAGE = next(a for a in A + [os.path.join(HERE, "..", "..", "src", "lantern.inner.html")] if os.path.isfile(a))
ROWS = json.load(open(os.path.join(HERE, "..", "fixtures", "review2_1271_frame", "inputs.json"), encoding="utf-8"))["rows"]
PART = next((a for a in A if a in ("rows", "plain")), ""); ONLY = next((a[5:] for a in A if a.startswith("only=")), ""); SAY = "say" in A
BODY = open(PAGE, "rb").read(); PLAIN = [b""]
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(s):
        b = {"/": BODY, "/plain": PLAIN[0]}.get(s.path.split("?")[0]); s.send_response(200 if b is not None else 404)
        s.send_header("Content-Type", "text/html; charset=utf-8"); s.end_headers()
        try: s.wfile.write(b or b"")
        except Exception: pass
    def log_message(s, *a): pass
SRV = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=SRV.serve_forever, daemon=True).start()
URL = "http://127.0.0.1:%d" % SRV.server_port
EAR = "()=>{window.__r=[];addEventListener('message',function(e){var d=e.data;if(d&&d.r3!==undefined)__r.push(d.r3);});}"
class T:
    def __init__(s, p, plain=False, one=True):
        s.plain = plain; s.b = p.chromium.launch(channel="chromium", args=["--no-proxy-server"] + (["--disable-features=IsolateSandboxedIframes"] if one else [])); s.c = s.b.new_context(viewport={"width": 1100, "height": 1500})
        s.pg = s.c.new_page(); s.pg.set_default_timeout(5000); s.cdp = s.c.new_cdp_session(s.pg); s.sel = "#x" if plain else "#mt-frame iframe"
        if not plain: s.load()
    def load(s):
        s.pg.goto("about:blank"); s.pg.goto(URL + "/#madetiles"); s.pg.wait_for_selector("#mt-try"); s.pg.wait_for_timeout(1000); s.ev(EAR)
    def ev(s, js, a=None): return s.pg.evaluate(js, a)
    def there(s): return s.ev("(q)=>!!document.querySelector(q)", s.sel)
    def at(s): return s.ev("()=>{var a=document.activeElement;return a.id||a.tagName;}")
    def said(s): return "" if s.plain else s.ev("()=>document.querySelector('#mt-out').textContent")
    def tile(s):
        f = s.pg.main_frame
        for i in range(1 if s.plain else 2):
            if not f.child_frames: break
            f = f.child_frames[-1]
        return f
    def start(s, html):
        if s.plain:
            PLAIN[0] = ("<!DOCTYPE html><meta charset=utf-8><body><button id=t0>before</button><iframe id=x sandbox='allow-scripts allow-forms' style='width:1000px;height:480px' srcdoc=\"" + H_.escape("<!DOCTYPE html>" + html) + "\"></iframe>").encode()
            s.pg.goto(URL + "/plain"); s.ev(EAR); s.pg.wait_for_timeout(200)
        else:   # a fresh page for each tile, and the driver must see the tile's own page (after a tile has gone it sometimes does not)
          for k in range(4):
            s.load(); s.pg.fill("#mt-src", html); s.ev("()=>{__r=[]}"); s.pg.click("#mt-try"); s.pg.wait_for_selector(s.sel)
            for i in range(8):
                s.pg.wait_for_timeout(50)
                if s.tile().parent_frame and s.tile().parent_frame.parent_frame: return
    def raw(s, key, gap):
        code = {"Escape": 27, "Tab": 9}.get(key) or ord(key.upper())
        for ty in ("rawKeyDown",) + (("char",) if len(key) == 1 else ()) + ("keyUp",):
            m = dict(type=ty, key=key, code=key, windowsVirtualKeyCode=code, nativeVirtualKeyCode=code)
            if ty == "char": m = dict(type="char", text=key, key=key)
            t = s.cdp._loop.create_task(s.cdp._impl_obj.send("Input.dispatchKeyEvent", m)); t.add_done_callback(lambda t: t.cancelled() or t.exception()); time.sleep(0.01)
        s.pg.wait_for_timeout(max(gap, 1))
    def step(s, x):
        k, _, v = x.partition(":"); kb = s.pg.keyboard
        if k == "wait": s.pg.wait_for_timeout(int(v))
        elif k == "click": s.tile().click(v, timeout=2500); s.pg.wait_for_timeout(120)
        elif k == "fill": q, _, t = v.partition("="); s.tile().click(q, timeout=2500); kb.type(t, delay=10); s.pg.wait_for_timeout(60)
        elif k == "tap":
            r = s.ev("(q)=>{var e=document.querySelector(q);e.scrollIntoView({block:'nearest'});var r=e.getBoundingClientRect();return [r.left,r.top];}", s.sel); s.pg.wait_for_timeout(200); s.pg.mouse.click(r[0] + 50, r[1] + 50); s.pg.wait_for_timeout(120)
        elif k == "type": kb.type(v, delay=15)
        elif k == "key": kb.press(v, delay=50); s.pg.wait_for_timeout(50)
        elif k == "raw": a = v.split(","); s.raw(a[0], int(a[1]))
        elif k == "hold":
            a = v.split(",")
            for i in range(int(a[1]) // 33): kb.down(a[0]); s.pg.wait_for_timeout(33)
            kb.up(a[0])
        elif k == "into":
            s.ev("(q)=>document.querySelector(q).focus()", "#t0" if s.plain else "#mt-try")
            for i in range(14):
                if s.at() in ("IFRAME", "x"): break
                kb.press("Tab", delay=50); s.pg.wait_for_timeout(50)
        elif k == "words": s.pg.click("#mt-words"); s.pg.fill("#mt-words", ""); kb.type(v, delay=25)
        elif k == "focus": s.ev("(q)=>document.querySelector(q).focus()", v); s.pg.wait_for_timeout(50)
        else: raise Exception(x)
def judge(t, row):
    e, bad, stuck = row["expect"], [], ""
    if t.plain and "control" in e: e = dict(textre=e["control"], there=True)   # without the guard the way must be open
    t.start(row["html"])
    for x in row["steps"]:
        try: t.step(x)
        except Exception as z: stuck = x + ": " + str(z).split("\n")[0]; bad.append("stuck at " + stuck); break
    for i in range(100 if e.get("clean") else 0):
        if t.plain or t.said() != "Trying it.": break
        t.pg.wait_for_timeout(100)
    there = t.there(); said = t.said(); got = t.ev("()=>__r"); text = ""
    if "there" in e and there != e["there"]: bad.append("there %s" % there)
    if there:
        try: text = t.tile().evaluate("()=>document.body?document.body.innerText:''")
        except Exception as z: text = "?" + str(z)[:80]
        try:
            if "value" in e and t.tile().input_value(e["value"][0], timeout=1500) != e["value"][1]: bad.append("value " + t.tile().input_value(e["value"][0]))
            if "valuere" in e and not re.search(e["valuere"][1], t.tile().input_value(e["valuere"][0], timeout=1500)): bad.append("value")
        except Exception as z: bad.append("no field")
    if e.get("there", True):
        bad += ["no text " + w for w in e.get("text", []) if w not in " ".join(text.split())]
        bad += ["text " + w for w in e.get("no", []) if w in text]
        if "textre" in e and not re.search(e["textre"], text.strip()): bad.append("text not like " + e["textre"])
    bad += ["not got " + g for g in e.get("got", []) if g not in got]
    bad += ["got " + g for g in e.get("notgot", []) if g in got]
    if not t.plain:
        if e.get("clean") and (not said.startswith("It ran.") or "\u201c" in said): bad.append("told against it")
        if e.get("said", "") not in said: bad.append("not said")
        if e.get("unsaid") and e["unsaid"] in said: bad.append("said falsely")
        if "at" in e and t.at() != e["at"]: bad.append("at " + t.at())
        if "words" in e and t.pg.input_value("#mt-words") != e["words"]: bad.append("words " + t.pg.input_value("#mt-words"))
    return bad, dict(there=there, text=" ".join(text.split())[-200:], got=got[-14:], said=said[:420])
n = fails = known = 0
def ok(name, good, info="", letter=""):
    global n, fails, known
    n += 1; good = bool(good); wrong = good if letter else not good; fails += wrong; known += bool(letter) and not wrong
    print(("FAIL " + ("(%s has come right: take its letter off) " % letter if letter else "") if wrong else "known wrong (%s) " % letter if letter else "ok   ") + name + ("  " + str(info)[:900] if wrong or (SAY and info) else "")); sys.stdout.flush()
with sync_playwright() as p:
    for plain, one in ((True, True), (False, True), (False, False)):
        if PART and plain != (PART == "plain"): continue
        t = T(p, plain, one)
        for row in ROWS:
            if not re.search(ONLY, row["id"]) or (plain and not row["plain"]) or (not plain and one != (row["group"] == "right" or "textre" in row["expect"])): continue
            try: bad, a = judge(t, row)
            except Exception as z:
                bad, a = ["threw " + str(z).split("\n")[0]], {}; t.b.close(); t = T(p, plain, one)
            ok(("[control, plain frame] " if plain else "[%s] " % row["group"]) + row["id"], not bad, [bad, a] if bad or SAY else "", "" if plain else row["letter"])
        t.b.close()
print("%d REVIEW2 FRAME 1271 FAILURES (%d of %d passed)" % (fails, n - fails, n) if fails else "%d rows known wrong\nALL REVIEW2 FRAME 1271 CHECKS PASS (%d)" % (known, n))
sys.stdout.flush(); os._exit(1 if fails else 0)
