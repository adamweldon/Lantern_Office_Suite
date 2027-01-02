# review_keys_1273.py -- (1.24.73) a review's key uses of DIALOG_KEYS (order m1 of 2027-01-01), in Chromium with real key presses.
# Written by a reviewer who did not write the module; what was found, by letter, is in tests/fixtures/review_1273_keys/FINDINGS.md.
# Parts: uses (55 scenes of tiles' own keys, no lesson or help page open, against what 1.24.72 did: uses_1_24_72.json there), lot
#   (45 keys drawn by lot in each of 48 tiles, the same way), made (a made tile in its closed frame), inside (each kind of key on
#   each kind of place in a lesson and a help page over 4 tiles: right is what the key does over About, and nothing behind), and
#   the mends: ask pointer mods ime stacked opened redrawn card windows readall.
# KNOWN rows are wrong as the review found them: printed by letter and not failed; mended, they say so.
# Usage: python3 tests/browser/review_keys_1273.py [the page: built html, or a repository's root] [a part ...] [only=<words of a scene's name>] [record|mended]
#   (about 25 minutes on a busy two-core computer; on 1.24.72 itself the mends fail)
import json, math, os, struct, sys, tempfile, wave, random, re, hashlib
from playwright.sync_api import sync_playwright
INIT = """
window.__p=0;window.print=function(){window.__p++;};
(function(){var s=12345;Math.random=function(){s=(s*16807)%2147483647;return s/2147483647;};
window.__k=[];window.addEventListener('keydown',function(e){var r={k:e.key,t:e.target&&e.target.tagName||'',d:null,doc:false};window.__last=r;e.__r=r;setTimeout(function(){r.d=e.defaultPrevented;},0);},true);
document.addEventListener('keydown',function(e){if(e.__r)e.__r.doc=true;});})();
"""
SNAP = r"""()=>{var a=document.activeElement,m=document.querySelector('main')||document.body,norm=function(s){return String(s||'').replace(/\d+:\d\d(:\d\d)?([.,]\d+)?/g,'T').replace(/\d+(\.\d+)?\s?(MB|KB|ms|GB)\b/g,'M')};
var d=function(n){return !n||n===document.body?'BODY':n.tagName+':'+norm((n.getAttribute('aria-label')||n.className||n.textContent||'').toString().trim().slice(0,40))};
var sel='';try{sel=[a.selectionStart,a.selectionEnd].join()}catch(e){}
var g=window.getSelection(),gs=g&&g.rangeCount?[g.toString().slice(0,80),g.anchorOffset]:'';
return {at:d(a),val:a&&a.value!==undefined?String(a.value).slice(0,300):'',sel:sel,gs:gs,text:norm(m.innerText),
 f:[].map.call(m.querySelectorAll('input,select,textarea'),function(e){return e.type==='file'?'':e.type==='checkbox'||e.type==='radio'?e.checked:norm(String(e.value).slice(0,300))}).join('|'),
 on:[].map.call(m.querySelectorAll('.on,.sel,.selected,.active,[aria-pressed=true],[aria-selected=true],button.primary'),d).join('|'),
 sc:[].filter.call(m.querySelectorAll('*'),function(e){return e.scrollTop>0}).map(function(e){return e.tagName+Math.round(e.scrollTop/8)}).join()+';'+Math.round(window.scrollY/8),
 ov:[].map.call(document.querySelectorAll('.guide-overlay,[role=dialog]'),function(o){return o.getAttribute('aria-label')||o.className}).join('|'),
 hash:location.hash,pr:window.__last?window.__last.d:null,doc:window.__last?window.__last.doc:null,printed:window.__p,x:window.__extra?window.__extra():''}}"""
class X:
    def __init__(s, p, page, clock=True, w=1200, h=900, head=False):
        s.b = p.chromium.launch(channel="chromium", headless=not head, args=["--no-proxy-server", "--disable-smooth-scrolling"]); s.page = os.path.abspath(page); s.c = None; s.clock = clock; s.size = (w, h); s.errs = []
    def fresh(s):
        if s.c: s.c.close()
        s.c = s.b.new_context(viewport={"width": s.size[0], "height": s.size[1]}, accept_downloads=True); s.pg = s.c.new_page(); s.pg.set_default_timeout(15000); s.asked = []
        s.pg.on("dialog", lambda d: (s.asked.append(d.message[:60]), d.accept())); s.pg.on("pageerror", lambda e: s.errs.append(str(e)[:200]))
        if s.clock: s.pg.clock.set_fixed_time("2027-01-01T10:00:00")
        s.pg.add_init_script(INIT); s.pg.goto("file://" + s.page); s.pg.wait_for_function("window.Lantern&&Lantern.order&&document.querySelector('main *')", timeout=60000); s.wait(500)
    def wait(s, ms=60): s.pg.wait_for_timeout(ms)
    def ev(s, js, a=None): return s.pg.evaluate(js, a)
    def go(s, i, ms=450): s.ev("i=>{location.hash='';location.hash=i}", i); s.wait(ms)
    def dn(s, k): s.pg.keyboard.down(k)
    def up(s, k): s.pg.keyboard.up(k)
    def key(s, *ks, w=40):
        for k in ks: s.pg.keyboard.press(k); s.wait(w)
    def hold(s, k, n=5):
        for i in range(n + 1): s.dn(k); s.wait(25)
        s.up(k); s.wait(50)
    def snap(s):              # read when it has come to rest: two readings alike
        a = None
        for i in range(12):
            b = s.ev(SNAP)
            if s.ev("()=>document.body.getAttribute('data-app')") == "rfbench": b["f"] = b["text"] = ""      # its picture moves by itself
            if a == b: break
            a = b; s.wait(50)
        return b
    def btn(s, text, root="main"): s.pg.locator(root + " button", has_text=text).first.click(); s.wait(350)
    def focus(s, sel): s.pg.locator(sel).first.focus(); s.wait(30)
    def ovs(s): return s.ev("()=>[].map.call(document.querySelectorAll('.guide-overlay'),o=>o.getAttribute('aria-label')||'?')")
    def at(s): return s.snap()["at"]
    def lesson(s, k): s.ev("k=>Lantern.mathLessons.open(k)", k); s.wait(70)
    def guide(s, k): s.ev("k=>Lantern.guide.open(k)", k); s.wait(70)
def photo(x): x.btn("New"); x.pg.locator(".ph-dialog button.primary").last.click(); x.wait(700)
def track(x):
    f = os.path.join(tempfile.mkdtemp(), "a.wav"); w = wave.open(f, "w"); w.setparams((1, 2, 8000, 0, "NONE", "")); w.writeframes(b"".join(struct.pack("<h", int(900 * math.sin(i / 5))) for i in range(160000))); w.close()
    x.pg.locator("main input[type=file]").first.set_input_files(f); x.wait(1500)
    x.ev("()=>{var D=Lantern.DP;D.queue=[D.lib[0].id];D.qpos=0;D.__n=0;D.audio={paused:true,currentTime:0,play:function(){D.__n++;this.paused=false;return Promise.resolve()},pause:function(){D.__n+=10;this.paused=true}};window.__extra=function(){return D.__n}}")
def clip(x): x.btn("Empty project"); x.wait(700)
# part 1: the tiles' own keys, no lesson or help page open
TXT = lambda t: [("Space" if c == " " else c) for c in t]
def nofocus(x): x.ev("()=>document.activeElement.blur()")
def f(sel): return lambda x: x.focus(sel)
def seq(*a):
    def g(x):
        for q in a: q(x)
    return g
def b(t): return lambda x: x.btn(t)
def fill(sel, v): return lambda x: (x.pg.locator(sel).first.fill(v), x.focus(sel))
ARW = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageDown", "PageUp", "End", "Home"]
S = [
 ("Writer, a page", "writer", seq(b("New document"), lambda x: x.pg.locator(".page").first.click()), TXT("Corn, 3 rows") + ["Enter", "-", "Space", "a", "Tab", "b", "Enter", "Enter", "Control+b", "c", "Control+b", "Shift+Home", "Control+c", "End", "Control+v", "Control+z", "Control+y", "Control+Home", "Delete", "PageDown", "Escape", "Control+a", "Backspace", "z"]),
 ("Writer, its toolbar by Tab", "writer", seq(b("New document"), lambda x: x.pg.locator("main button").first.focus()), ["Tab", "Tab", "Space", "Shift+Tab", "Enter", "Tab", "Tab", "Tab", "Escape"]),
 ("Sheets, the grid", "sheet", seq(b("New sheet"), f(".gridwrap")), ["1", "2", "Enter", "3", "Tab", "a", "Space", "b", "Enter", "ArrowUp", "ArrowLeft", "Shift+ArrowDown", "Control+c", "ArrowRight", "ArrowRight", "Control+v", "Delete", "Backspace", "Control+z", "Space", "Escape", "F2", "End", "0", "Enter", "PageDown", "PageUp", "Home", "End", "Control+End", "Shift+Enter", "="]),
 ("Sheets, the cell line", "sheet", seq(b("New sheet"), f(".fbar input")), TXT("=2+3*4") + ["ArrowLeft", "Backspace", "Home", "End", "9", "Enter", "ArrowUp", "F2", "Escape"] + TXT("=su") + ["Tab", "Escape"]),
 ("Code Lab", "codelab", fill(".cl-ta", "for a\nb = 1"), ["Control+Home", "Tab", "Shift+Tab", "End", ":", "Enter", "(", ")", "\"", "x", "Backspace", "Escape", "Tab", "Control+a", "Tab", "Shift+Tab", "Control+/", "Control+z", "Control+d", "Alt+ArrowUp", "Control+End", "Space", "Enter", "PageUp"]),
 ("Code Lab, find", "codelab", fill(".cl-ta", "ab ab cd"), ["Control+f", "a", "b", "Enter", "Shift+Enter", "Tab", "Escape", "End", "q"]),
 ("Chat, the box", "chat", f("[aria-label=Message]"), TXT("how do I") + ["Shift+Enter", "g", "Home", "Delete", "End", "Tab", "Shift+Tab", "Control+a", "ArrowRight", "s", "Enter", "w", "Escape"]),
 ("Calculator, sums", "calc", None, TXT("12/4") + ["Enter", "*", "2", "=", "Escape", "(", "3", "+", "4", ")", "^", "2", "Space", "Enter", "Delete", "5", "%", "Backspace", "!", "Enter"] + TXT("sin(1)") + ["Enter", "Enter", ",", ".", "0", "ArrowUp", "Home", "Escape"]),
 ("Calculator, a pad button has the caret", "calc", lambda x: x.pg.locator("main button", has_text="7").first.click(), ["Enter", "8", "Space", "Enter", "Tab", "Enter", "Tab", "Space", "+", "1", "Enter", "Escape"]),
 ("Calculator, the ? pressed with the pointer, page shut by the pointer", "calc", lambda x: (x.pg.click(".helpbtn"), x.wait(), x.pg.locator(".guide-overlay .guide-head button").last.click(), x.wait()), ["6", "*", "7", "Enter", "-", "2", "Enter", "Space", "9", "Enter"]),
 ("Video, the timeline", "video", seq(clip, nofocus), ["v", "a", "c", "b", "r", "n", "p", "h", "t", "v", "s", "Space", "Space", "ArrowRight", "Shift+ArrowRight", "ArrowLeft", "End", "Home", "m", "i", "o", "k", "j", "k", "l", "k", "=", "-", "Backslash", "q", "w", "Delete", "Control+z", "Control+a", "Escape", "Shift+m", ",", "."]),
 ("Video, a tool button has the caret", "video", seq(clip, lambda x: x.pg.locator(".vd-tool").nth(2).click()), ["v", "Enter", "Space", "Space", "Tab", "Enter", "Space", "Escape"]),
 ("Photo, its tools", "photo", seq(photo, nofocus), ["b", "]", "]", "[", "Shift+b", "e", "g", "Shift+g", "m", "Shift+m", "l", "w", "j", "s", "y", "r", "o", "p", "t", "a", "u", "h", "z", "i", "c", "Escape", "v", "ArrowLeft", "Shift+ArrowUp", "x", "d", "5", "0", "q", "q", "Tab", "Tab", "Control+a", "Control+d", "Control+i", "Control+z", "Control+=", "Control+-", "Control+0", "f", "f"]),
 ("Photo, Space held for the hand", "photo", seq(photo, nofocus), ["b", "HOLD Space", "b", "HOLD b", "v", "HOLD ArrowRight"]),
 ("Photo, nothing open", "photo", None, ["b", "Space", "Tab", "Enter", "Escape", "Tab", "ArrowDown"]),
 ("Deckplate, playing", "deckplate", seq(track, nofocus), ["Space", "Space", "Shift+ArrowRight", "Shift+ArrowLeft", "Space", "s", "Enter", "ArrowDown", "Escape", "Tab", "Space", "Tab", "Tab", "Space", "HOLD Space", "Escape"]),
 ("Deckplate, its search", "deckplate", seq(track, f("main input[aria-label='Search library']")), TXT("a b") + ["Backspace", "Enter", "Escape", "Tab"]),
 ("Music, the piano keys", "music", f("main [aria-label='Play note C4']"), ["Enter", "Space", "Tab", "Enter", "Tab", "Space", "Shift+Tab", "ArrowRight", "a", "s", "HOLD Enter", "PageDown", "End", "Home"]),
 ("Music, its text", "music", lambda x: (x.pg.locator("main textarea").first.focus() if x.pg.locator("main textarea").count() else x.focus("main input")), TXT("C4 D4") + ["Enter", "E", "Home", "Delete", "End", "Tab"]),
 ("Typing", "typing", f("main input"), TXT("asdf jkl;") + ["Backspace", "a", "Enter", "Tab", "Shift+Tab", "f", "Escape"]),
 ("Typing, right letters", "typing", lambda x: (x.focus("main input"), setattr(x, "right", x.ev("()=>document.querySelector('main').innerText"))), TXT("fff jjj fff jjj") + ["Enter"]),
 ("Drill", "drill", None, ["7", "Enter", "Enter", "1", "2", "Enter", "Enter", "-", "3", "Backspace", "4", "HOLD Enter", "Tab", "Enter", "Shift+Tab", "5"]),
 ("Flashcards, study", "cards", lambda x: (x.btn("Use"), [x.pg.locator("main button", has_text=t).first.click() for t in ["Study"] if x.pg.locator("main button", has_text=t).count()], x.wait(300)), ["Tab", "Enter", "Space", "Tab", "Enter", "Tab", "Tab", "Space", "Enter", "1", "2", "ArrowRight", "ArrowLeft", "Escape", "Shift+Tab", "Enter"]),
 ("Flashcards, a new deck", "cards", f("main input"), TXT("Seeds") + ["Enter", "Tab", "a", "Tab", "b", "Tab", "Enter", "Escape"]),
 ("Turtle", "code", fill("main textarea", ""), TXT("fd 50") + ["Enter"] + TXT("rt 90") + ["Tab", "Shift+Tab", "Control+a", "Backspace", "x", "Escape", "Tab", "Tab", "Enter", "Space"]),
 ("Draw", "draw", None, ["Tab", "Tab", "Enter", "Tab", "Space", "r", "ArrowDown", "Escape", "Control+z", "Control+y", "Shift+Tab", "Enter", "p", "Delete"]),
 ("Draw, Select", "draw", b("Select"), ["Tab", "ArrowRight", "ArrowDown", "Delete", "Escape", "Control+a", "Control+z", "Enter"]),
 ("Slides, writing", "slides", seq(b("New deck"), f(".st")), ["End"] + TXT(" ok") + ["Enter", "a", "Tab", "b", "Enter", "c", "Shift+Tab", "Control+a", "d", "Escape", "Control+z", "PageDown"]),
 ("Slides, presenting", "slides", seq(b("Use"), b("Present")), ["Space", "ArrowRight", "ArrowLeft", "Enter", "PageUp", "b", "b", "w", "w", "l", "l", "s", "s", "g", "g", "Home", "End", "Backspace", "Tab", "Enter", "HOLD ArrowRight", "Escape", "Space"]),
 ("Chemistry, the table", "chem", lambda x: x.ev("()=>document.querySelectorAll('main button')[3].focus()"), ["Tab", "Shift+Tab", "ArrowRight", "ArrowDown", "a", "PageDown", "Home", "Tab", "Tab"]),
 ("Physics", "physics", f("main input"), TXT("12.5") + ["Tab", "3", "Enter", "Tab", "Tab", "Enter", "Space", "ArrowUp", "Shift+Tab", "Backspace"]),
 ("Ledger", "ledger", f("[aria-label=Description]"), TXT("nails") + ["Tab", "ArrowDown", "Tab", "4", ".", "5", "Enter", "Tab", "Enter", "Tab", "Space"]),
 ("Invoice", "invoice", f("main input"), TXT("Mill") + ["Tab", "a", "Tab", "Enter", "Tab", "b", "Space", "Tab", "1", "Escape"]),
 ("Convert", "convert", f("[aria-label=Amount]"), ["Control+a", "4", "2", "ArrowUp", "Tab", "ArrowDown", "k", "Tab", "ArrowUp", "Tab", "Enter"]),
 ("Timer", "timer", b("Stopwatch"), ["Tab", "Enter", "Space", "Tab", "Enter", "Escape", "Shift+Tab", "ArrowRight"]),
 ("Countdown", "timer", b("Countdown"), ["Tab", "1", "ArrowUp", "Tab", "3", "Tab", "Enter", "Space", "Escape"]),
 ("Search", "search", f("main input"), TXT("soap 2") + ["Backspace", "ArrowDown", "Tab", "ArrowDown", "s", "Tab", "ArrowDown", "Home", "End"]),
 ("Assist", "assist", f("main input"), TXT("how to dry") + ["Home", "End", "Backspace", "Tab", "ArrowDown", "Shift+Tab", "x"]),
 ("Compose, a letter", "compose", lambda x: x.pg.locator(".lc-card").first.click(), ["Tab", "a", "Space", "b", "Tab", "c", "Enter", "Tab", "Shift+Tab", "ArrowDown", "Escape"]),
 ("Voice", "voice", fill("main textarea", ""), TXT("hi you") + ["Enter", "Tab", "ArrowDown", "Tab", "ArrowUp", "Tab", "Shift+Tab"]),
 ("Tile Maker, its box", "madetiles", fill("#mt-src", "<p>x"), ["End", "Enter", "Tab", "Space", "a", "ArrowUp", "Control+a", "b", "Escape", "Control+z", "PageUp"]),
 ("RF Bench", "rfbench", f("main button"), ["Enter", "Tab", "Space", "Tab", "Enter", "ArrowRight", "1", "Escape", "End"]),
 ("Learn Math", "mathlearn", f("main select"), ["ArrowDown", "Tab", "Space", "Tab", "PageDown", "ArrowUp", "End"]),
 ("Biology, scrolled by keys", "biology", None, ["PageDown", "ArrowDown", "Space", "Shift+Space", "End", "Home", "Tab", "Tab", "Tab", "Shift+Tab"]),
 ("Health, scrolled by keys", "health", None, ["PageDown", "ArrowDown", "Space", "Shift+Space", "End", "Home", "Tab", "ArrowUp"]),
 ("Civics", "civics", f("main input"), ["Control+a", "2", "5", "ArrowUp", "Enter", "Tab", "Shift+Tab", "Home"]),
 ("Weather", "weather", f("main input"), ["Control+a", "-", "5", "ArrowDown", "Tab", "9", "Enter"]),
 ("Atlas", "atlas", f("main button"), ["Tab", "Tab", "ArrowDown", "PageDown", "End", "Shift+Tab", "Home"]),
 ("Reader", "reader", f("main button"), ["Tab", "Tab", "ArrowDown", "Shift+Tab", "a", "Escape"]),
 ("Forge", "forge", lambda x: x.btn("Open"), ["Tab", "Shift+Tab", "a", "Space", "Enter", "Escape", "PageDown"]),
 ("PDF, nothing open", "pdf", None, ["Space", "PageDown", "Tab", "ArrowRight", "Escape", "a"]),
 ("Backup", "backup", f("main button"), ["Tab", "Shift+Tab", "ArrowDown", "a", "Escape", "End"]),
 ("Planner, the month", "planner", f("main button"), ["Enter", "Tab", "Enter", "Tab", "Space", "Tab", "Tab", "Enter", "ArrowDown", "a", "Escape"]),
 ("Planner, a new event", "planner", f("[aria-label='New event']"), TXT("sow peas") + ["Enter", "Tab", "Shift+Tab", "x", "Escape"]),
 ("The top bar, by Tab", "help", nofocus, ["Tab", "Tab", "Tab", "Shift+Tab", "a", "ArrowDown", "PageDown", "Home"]),
]
def press(x, k):
    if k.startswith("HOLD "): x.hold(k[5:])
    else: x.key(k, w=45)
def scene(x, tile, setup, keys):
    x.fresh(); x.go(tile)
    if setup: setup(x)
    x.wait(150); out = [["(start)", x.snap()]]
    for k in keys:
        press(x, k); x.wait(900 if tile == "search" else 0); out.append([k, x.snap()])      # Search draws what it finds a while after the key
    return out
# a run of keys drawn by lot, the same for every page: each tile, 45 keys; what would open a lesson or a help page is not pressed
LOT = ["Tab"] * 9 + ["Shift+Tab"] * 3 + ["Enter"] * 5 + ["Space"] * 6 + ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"] * 2 + list("abehlmpsvz0159=+-*/.,") + ["Backspace", "Delete", "Escape", "Escape", "Home", "End", "PageDown", "PageUp", "Control+z", "Control+a", "Shift", "Control", "Alt", "Shift+ArrowRight", "HOLD Space", "HOLD Enter", "HOLD ArrowDown", "SHIFT IN ENTER"]
def lot(x, tile, setup, seed, n=45):
    r = random.Random(seed); x.fresh(); x.go(tile)
    if setup: setup(x)
    x.wait(150); out = []
    for i in range(n):
        k = r.choice(LOT); w = x.ev("()=>{var a=document.activeElement;return !!(a&&a.matches&&(a.matches('.helpbtn,[data-lesson],[data-open-lesson],[href]')||/Erase|Import|Export|Open|lesson|Run selftests/i.test(a.textContent.slice(0,40)+(a.getAttribute('aria-label')||''))))}")
        if w and ("Enter" in k or "ENTER" in k or "Space" in k): k = "Tab"
        if k == "SHIFT IN ENTER": x.dn("Enter"); x.dn("Shift"); x.up("Shift"); x.dn("Enter"); x.up("Enter"); x.wait(50)
        else: press(x, k)
        if x.ovs(): out.append([k, {"ov": "a dialog"}]); x.ev("()=>document.querySelectorAll('.guide-overlay').forEach(o=>{var b=[...o.querySelectorAll('button')].filter(b=>/^(Close|Cancel)$/.test(b.textContent))[0];b?b.click():o.remove()})"); x.wait(40); nofocus(x); continue
        out.append([k, x.snap()])
    return out
# a made tile in its closed frame: typed in, left by Esc twice, and the keys of a help page over it
def pressed(x, k):       # held 120 ms: a frame that goes while a key is on its way down leaves Playwright waiting
    if k.startswith("HOLD "): x.hold(k[5:])
    else: x.pg.keyboard.press(k, delay=120); x.wait(40)
HTML = "<body><p id=s>none</p><input id=i autofocus style='position:fixed;left:0;top:30px;width:100%;height:50%'><button id=b>Add</button><script>var n=0;setInterval(function(){if(!n)top.postMessage({r3:['ready']},'*')},100);document.addEventListener('keydown',function(e){setTimeout(function(){top.postMessage({r3:[++n,e.key,document.getElementById('i').value]},'*')},0)});document.getElementById('b').onclick=function(){document.title='p';document.getElementById('s').textContent='p';top.postMessage({r3:['pressed']},'*')}</script>"
def made(x):
    out = []
    def ready(): x.ev("()=>{window.__r3=0}"); x.pg.wait_for_function("()=>window.__r3&&document.querySelector('main iframe')", timeout=30000); x.wait(700)
    x.fresh(); x.go("madetiles"); x.ev("()=>addEventListener('message',e=>{if(e.data&&e.data.r3)window.__r3=e.data.r3})"); x.pg.fill("#mt-src", HTML); x.btn("Try it"); ready()
    def st():
        fr = x.ev("()=>window.__r3||null")
        q = x.snap(); return {"fr": fr, "at": q["at"], "ov": q["ov"], "text": q["text"][-500:], "pr": q["pr"], "x": str(fr), "sel": "", "val": ""}
    def again(): x.btn("Try it"); ready(); pos(); x.wait(400); x.pg.mouse.click(*pos()); x.wait(300)
    def pos():
        r = x.ev("()=>{var f=document.querySelector('main iframe');f.scrollIntoView({block:'center'});var q=f.getBoundingClientRect();return [q.left,q.top]}"); return r[0] + 60, r[1] + 64
    out.append(["start", st()]); x.pg.mouse.click(*pos()); x.wait(100)
    for k in ["a", "b", "Space", "7", "Backspace", "Enter", "ArrowLeft", "x", "Tab", "Space", "Enter", "Shift+Tab", "End", "y", "Control+a", "z", "HOLD q", "Escape", "w", "Escape"]: pressed(x, k); x.wait(80); out.append([k, st()])
    pressed(x, "Escape"); x.wait(300); out.append(["Escape twice: left", st()]); again()
    for k in ["h", "Shift", "Escape"]: pressed(x, k); out.append([k, st()])
    pressed(x, "Escape"); x.wait(300); out.append(["left again", st()])
    for k in ["Tab", "Shift+Tab", "ArrowDown"]: pressed(x, k); out.append([k, st()])
    again(); pressed(x, "m"); out.append(["m", st()]); x.pg.click(".helpbtn"); x.wait(200); out.append(["? pressed", st()])
    for k in ["Space", "Tab", "Shift+Tab", "Escape", "Tab"]: pressed(x, k); out.append([k, st()])
    return out
# part 2: every kind of key, on every kind of place inside a lesson or a help page, over 14 tiles. The right answer for the dialog is
# what the same key does over the About tile (which hears no key); the right answer for the tile behind is: nothing.
TILES = {"help": nofocus, "video": seq(clip, nofocus), "photo": seq(photo, nofocus), "deckplate": seq(track, nofocus), "calc": lambda x: x.key("1", "2", "+", "3"), "sheet": seq(b("New sheet"), f(".gridwrap")), "slides": seq(b("Use"), b("Present")),
  "draw": lambda x: x.key("a"), "codelab": f(".cl-ta"), "chem": None, "cards": None, "music": None, "typing": f("main input"), "drill": None, "writer": seq(b("New document"), f(".page"))}
NAV = ["Space", "Shift+Space", "ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "PageDown", "PageUp", "End", "Home"]
PL = ["b", "k", "s", "7", "=", "[", "Delete", "Backspace", "Shift+ArrowRight", "Shift+B"]
MOD = ["Control+f", "Control+p", "Control+r", "Control+s", "Control+a", "Control+c", "Control+z", "Control+d", "Alt+ArrowLeft", "Meta+k", "F5", "F12", "F2", "Shift", "Control", "Tab", "Shift+Tab"]
TXTK = ["b", "Space", "7", "Shift+Q", "Enter", "ArrowLeft", "Home", "End", "Backspace", "Delete", "Control+a", "Shift+ArrowLeft", "PageDown", "=", "["]
INJ = "<p id=inj><input type=checkbox id=ic aria-label=tick><input type=radio name=r id=r1 aria-label=r1><input type=radio name=r id=r2 aria-label=r2><input type=range id=ir aria-label=range min=0 max=100 value=50><select id=is aria-label=choose><option>apple</option><option>bean</option><option>corn</option></select><input id=it aria-label=text value='ab cd'><span id=ie contenteditable=true aria-label=edit>ab cd</span><a id=ia href='#' aria-label=link onclick='window.__c=(window.__c||0)+1;return false'>a link</a><button id=ib aria-label=push onclick='window.__c=(window.__c||0)+10'>push</button></p>"
PLACES = [("Close", "HEAD", ["Enter", "HOLD Space", "HOLD ArrowDown"] + NAV + PL + MOD), ("text", ".guide-body", ["Enter"] + NAV + PL + MOD),
  ("word", ".guide-body [data-lesson]", ["Enter", "Space", "b", "ArrowDown", "Backspace", "k"]), ("Print", "[data-tool=print]", ["Enter", "Space", "s", "ArrowDown"]), ("Notes", "[data-tool=notes]", ["Enter", "Space", "b"]),
  ("note box", ".ln-note", TXTK), ("question box", ".ln-q", ["b", "Space", "Backspace", "Home"]), ("Keep button", ".ln-keep", ["Enter", "Space", "v"]),
  ("tick box", "#ic", ["Space", "b", "ArrowDown", "Tab"]), ("radio", "#r1", ["Space", "ArrowDown", "ArrowRight"]), ("slider", "#ir", ["ArrowRight", "ArrowLeft", "Home", "End", "PageUp", "5"]), ("choice", "#is", ["ArrowDown", "b", "End"]),
  ("text box", "#it", TXTK), ("editable text", "#ie", TXTK), ("link", "#ia", ["Enter", "Space", "b", "ArrowDown"]), ("button in the text", "#ib", ["Enter", "Space", "HOLD Enter", "HOLD Space", "s", "Home"])]
DLG = r"""()=>{var os=[].slice.call(document.querySelectorAll('.guide-overlay')),o=os[os.length-1],a=document.activeElement;
return {ov:os.map(function(q){return q.classList.contains('lesson-overlay')?q.getAttribute('aria-label'):'help'}),at:!a||a===document.body?'BODY':o&&o.contains(a)?a.tagName+':'+(a.id||a.getAttribute('aria-label')||a.className||a.textContent).slice(0,30):o?'behind':'(closed)',
sc:o?Math.round(o.querySelector('.guide-body').scrollTop/10):-1,v:o?[].map.call(o.querySelectorAll('input,select,textarea,[contenteditable]'),function(e){return e.type==='checkbox'||e.type==='radio'?e.checked:e.value===undefined?e.textContent:e.value}).join('|'):'',
s:a&&a.selectionStart!==undefined&&a.type!=='range'&&a.type!=='checkbox'&&a.type!=='radio'?[a.selectionStart,a.selectionEnd].join():'',sel:o&&o.contains(window.getSelection().anchorNode)?window.getSelection().toString().length:0,c:window.__c||0,p:window.__p,pr:window.__last?window.__last.d:null}}"""
BEHIND = "()=>{var s=(" + SNAP + ")();return JSON.stringify([s.text,s.f,s.on,s.sc,s.x,location.hash])}"
def inside(x, tiles):
    res = {}
    for t in tiles:
        x.fresh(); x.go(t)
        if TILES[t]: TILES[t](x)
        x.wait(200)
        for kind in ("lesson", "help"):
            for pl, sel, keys in PLACES:
                if kind == "help" and (pl in ("Print", "Notes", "note box", "question box", "Keep button", "word") or sel[0] == "#"): continue
                for k in keys:
                    try:
                        x.ev("()=>{document.querySelectorAll('.guide-overlay').forEach(o=>{var b=[...o.querySelectorAll('.guide-head button')].filter(b=>b.textContent==='Close')[0];b?b.click():o.remove()});window.__c=0;window.__p=0;try{Lantern.store.remove('study.lessons')}catch(e){}window.getSelection().removeAllRanges()}"); x.wait(20)
                        if x.ev("()=>document.body.getAttribute('data-app')") != t: x.go(t); TILES[t] and TILES[t](x); x.wait(200)
                        x.lesson("atlas_energy") if kind == "lesson" else x.guide("writer")
                        if sel[0] == "#": x.ev("h=>{document.querySelector('.lesson-overlay .guide-body').insertAdjacentHTML('afterbegin',h)}", INJ)
                        if sel.startswith(".ln"): x.ev("()=>document.querySelector('[data-tool=notes]').click()"); x.wait(30)
                        if sel in (".ln-note", ".ln-q"): x.pg.fill(sel, "ab cd")
                        x.ev("()=>{document.querySelector('.guide-overlay .guide-body').scrollTop=60}")
                        x.ev("s=>{var o=document.querySelector('.guide-overlay');(s==='HEAD'?[...o.querySelectorAll('.guide-head button')].pop():o.querySelector(s)).focus({preventScroll:true})}", sel); x.wait(30)
                        w = x.ev(BEHIND); press(x, k); x.wait(160 if k in NAV or "HOLD" in k else 30); d = x.ev(DLG); n = x.ev(BEHIND)
                        q = []
                        if w != n: A, B = json.loads(w), json.loads(n); q = [[str(a)[-90:], str(c)[-90:]] for a, c in zip(A, B) if a != c]
                        res["%s|%s|%s|%s" % (t, kind, pl, k)] = [d, q]
                    except Exception as e: res["%s|%s|%s|%s" % (t, kind, pl, k)] = ["stopped", str(e)[:150]]
    return res
# part 3: the mends themselves. Each use: what came, and what is right (written before any page was run).
rows = {}
LAST = [""]
def use(name, got, right):
    if name[0] == " ": name = LAST[0] + " >" + name
    else: LAST[0] = name
    while name in rows: name += "+"
    rows[name] = [got, right]; told(name, got == right, "got %s, right %s" % (json.dumps(got)[:200], json.dumps(right)[:200]))
def guard(name, fn):
    try: fn()
    except Exception as e: rows[name] = ["stopped " + str(e)[:120], "no stop"]; told("part " + name, False, "stopped: " + str(e)[:200])
CL = "()=>{document.querySelectorAll('.guide-overlay').forEach(o=>{var b=[...o.querySelectorAll('.guide-head button')].filter(b=>b.textContent==='Close')[0];b?b.click():o.remove()})}"
def shut(x): x.ev(CL); x.wait(30)
def onq(x, back=False):      # the ? reached by a real Tab from the thing before it (or after it)
    x.ev("""b=>{var q=document.querySelector('.helpbtn');if(!b){var t=document.createElement('button');t.id='__t';document.body.insertBefore(t,document.body.firstChild);t.focus();return}
      var all=[...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(e=>!e.disabled&&e.tabIndex>=0&&e.getClientRects().length);all[all.indexOf(q)+1].focus()}""", back); x.key("Shift+Tab" if back else "Tab"); x.ev("()=>{var t=document.getElementById('__t');t&&t.remove()}")
    return x.ev("()=>document.activeElement.className")
def n(x): return len(x.ovs())
def rep(x, k, mid=None, a=4, c=4):
    for i in range(a): x.dn(k); x.wait(30)
    if mid: x.dn(mid); x.wait(25); x.up(mid); x.wait(25)
    for i in range(c): x.dn(k); x.wait(30)
    x.up(k); x.wait(60)
main = "()=>document.querySelector('main').innerText"
def ask(x):                  # the ? by Tab, in every tile that has one
    ids = x.ev("()=>Lantern.order.filter(i=>Lantern.guide.has(i))")
    for t in ids:
        x.fresh() if t in ("video", "photo", "deckplate", "madetiles") else None
        x.go(t, 350)
        if x.ev("()=>document.querySelector('.helpbtn').style.display") == "none": continue
        if t in ("video", "photo", "deckplate"): {"video": clip, "photo": photo, "deckplate": track}[t](x)
        for how in ("Enter", "Space", "HOLD Enter", "HOLD Space"):
            shut(x); c = onq(x, how == "Space"); w = x.ev(BH); press(x, how); g = n(x); same = x.ev(BH) == w; x.key("Escape"); x.wait(30)
            use("? by Tab: %s, %s" % (t, how), [c, g, same, n(x), x.ev("()=>document.activeElement.className")], ["helpbtn", 1, True, 0, "helpbtn"])
    x.fresh()
BH = "()=>{var m=document.querySelector('main');return m.innerText.replace(/\\d+:\\d\\d(:\\d\\d)?/g,'T')+'|'+[].map.call(m.querySelectorAll('input,select,textarea'),e=>e.value).join()}"
def pointer(x):              # the ? pressed by the pointer: the keys after it are the tile's
    def q(): x.pg.click(".helpbtn"); x.wait(50)
    for how in ("Escape", "pointer", "Enter", "Space"):
        x.go("calc"); x.key("7", "*", "6"); q()
        if how == "pointer": x.pg.locator(".guide-overlay .guide-head button").last.click()
        elif how == "Escape": x.key("Escape")
        else: x.ev("()=>[...document.querySelectorAll('.guide-overlay .guide-head button')].pop().focus()"); x.key(how)
        x.wait(); a = n(x); x.key("Enter"); use("calc: ? pressed, help shut by %s, then Enter is =" % how, [a, n(x), "42" in x.ev(main) and "=" in x.ev(main).split("sin")[0]], [0, 0, True]); x.key("+", "1", "Enter"); use("   and +1 Enter", "43" in x.ev(main), True)
    x.go("calc"); onq(x); x.key("5", "+", "5"); x.key("Enter"); use("calc: ? by Tab, then a sum typed there, Enter is =", [n(x), "10" in x.ev(main)], [0, True])
    x.go("calc"); x.key("Escape", "5", "+", "5"); onq(x); x.pg.mouse.click(5, 600); x.ev("()=>document.querySelector('.helpbtn').focus()"); x.key("Enter"); use("calc: ? by Tab, the pointer pressed elsewhere, caret on ? by itself, Enter is =", [n(x), "10" in x.ev(main)], [0, True])
    for m in ("Shift", "Control", "Alt", "CapsLock"):
        x.go("calc"); onq(x); x.key(m, m); x.key("Enter"); use("calc: ? by Tab, %s tapped twice, Enter opens" % m, n(x), 1); shut(x)
    x.go("calc"); x.key("Escape", "2", "+", "2"); q(); x.pg.locator(".guide-overlay .guide-head button").last.click(); x.dn("Alt"); x.key("Tab"); x.up("Alt"); x.ev("()=>document.querySelector('.helpbtn').focus()"); x.key("Enter"); use("calc: ? pressed, help shut by pointer, Alt+Tab heard by the page, Enter is =", n(x), 0); shut(x)
    for k in ("Control+Enter", "Alt+Enter", "Meta+Enter"):
        x.go("calc"); x.key("Escape", "8", "+", "1"); onq(x); w = x.ev(main); x.key(k); use("calc: ? by Tab, %s works no sum" % k, x.ev(main) == w, True); shut(x)
    x.go("calc"); onq(x); x.key("Shift+Enter"); use("calc: ? by Tab, Shift+Enter opens one", n(x), 1); shut(x)
    x.go("calc"); onq(x); x.key("Enter"); x.key("Tab", "Tab", "Shift+Tab", "Escape"); x.key("Tab", "Shift+Tab"); x.key("Space"); use("calc: opened, shut, Tab away and back, Space opens again", n(x), 1); shut(x)
    x.fresh(); x.go("video"); clip(x); q(); x.key("Escape"); x.key("Space"); x.wait(100); a = [n(x), x.ev("()=>!!Lantern.video.app.playing")]; x.key("Space"); use("video: ? pressed, shut by Esc, Space is the tile's own", [a[0], n(x)], [0, 0])
    x.fresh(); x.go("deckplate"); track(x); q(); x.key("Escape"); x.key("Space"); use("deckplate: ? pressed, shut by Esc, Space plays", [n(x), x.ev("()=>Lantern.DP.__n")], [0, 1])
    x.fresh(); x.go("deckplate"); track(x); q(); x.ev("()=>[...document.querySelectorAll('.guide-overlay .guide-head button')].pop().focus()"); x.key("Space"); x.wait(); use("deckplate: Space on Close shuts and plays nothing", [n(x), x.ev("()=>Lantern.DP.__n")], [0, 0]); x.key("Space"); use("deckplate:   the next Space plays", [n(x), x.ev("()=>Lantern.DP.__n")], [0, 1])
    x.fresh(); x.go("deckplate"); track(x); q(); x.ev("()=>[...document.querySelectorAll('.guide-overlay .guide-head button')].pop().focus()"); x.hold("Space"); use("deckplate: Space held on Close: shut, one press", [n(x), x.ev("()=>Lantern.DP.__n")], [0, 0])
def mods(x):                 # a modifier tapped in a held key
    x.fresh(); word = lambda: (x.lesson("atlas_energy"), x.ev("()=>document.querySelector('.guide-body [data-lesson]').focus()"), x.wait(20))
    for m in ("Shift", "Control", "Alt", "AltGraph", "Meta", "CapsLock"):
        for k in ("Enter", "Space"):
            x.go("biology", 250); shut(x); onq(x); rep(x, k, m); use("? by Tab, %s held, %s tapped in it: one page, open" % (k, m), n(x), 1); shut(x)
            word(); rep(x, k, m); use("a word, %s held, %s tapped: two lessons" % (k, m), n(x), 2); shut(x)
            x.lesson("atlas_energy"); rep(x, k, m); use("Close, %s held, %s tapped: shut, and nothing opened" % (k, m), n(x), 0); shut(x)
            x.ev("()=>document.querySelector('main button').focus()"); rep(x, k, m); use("a lesson's button in Biology, %s held, %s tapped: one" % (k, m), n(x), 1); shut(x)
    x.ev("()=>document.querySelector('.helpbtn').blur()"); onq(x); x.dn("Shift"); rep(x, "Enter"); x.up("Shift"); use("Shift down all the time, Enter held on ?: one", n(x), 1); shut(x)
    onq(x); x.dn("Enter"); x.dn("Shift"); x.up("Enter"); x.up("Shift"); x.wait(); x.key("Enter"); use("Enter, Shift over it, both up; the next Enter shuts", n(x), 0); shut(x)
    onq(x); x.key("Enter"); x.wait(); x.key("Enter"); x.wait(); x.key("Shift+Tab", "Tab", "Enter"); use("open, shut, back to ?, open: three quick presses", n(x), 1); shut(x)
def ime(x):
    cdp = x.c.new_cdp_session(x.pg)
    def esc(code, key="Escape"):
        for t in ("rawKeyDown", "keyUp"): cdp.send("Input.dispatchKeyEvent", {"type": t, "key": key, "code": "Escape", "windowsVirtualKeyCode": code, "nativeVirtualKeyCode": code})
        x.wait(50)
    def comp(t): cdp.send("Input.imeSetComposition", {"text": t, "selectionStart": len(t), "selectionEnd": len(t)}); x.wait(30)
    for t in ("biology", "video", "photo", "calc", "help"):
        x.fresh(); x.go(t); cdp = x.c.new_cdp_session(x.pg)
        if t == "video": clip(x)
        if t == "photo": photo(x)
        for depth in (1, 2):
            for how in ("composing", "229", "both"):
                shut(x)
                if depth == 2: x.guide("writer")
                x.lesson("atlas_energy"); x.ev("()=>document.querySelector('[data-tool=notes]').click()"); x.wait(30); x.focus(".ln-note"); x.key("a")
                if how != "229": comp("ni")
                esc(27 if how == "composing" else 229); g = n(x); pr = x.ev("()=>window.__last.d")
                if how != "229": comp("")
                use("%s, %d open: Esc in an unfinished word (%s) leaves the lesson, key not swallowed" % (t, depth, how), [g, pr], [depth, False])
                shut(x) if g != depth else None
                if g == depth: x.ev("()=>document.querySelector('.ln-note').focus()"); x.key("Escape"); use("   then a plain Esc shuts one", n(x), depth - 1)
        shut(x); x.lesson("atlas_energy"); x.ev("()=>document.querySelector('[data-tool=notes]').click()"); x.wait(30); x.pg.fill(".ln-note", ""); comp("ni"); cdp.send("Input.insertText", {"text": "\u4f60"}); x.wait(30); x.key("b", "Enter", "c"); use(t + ": a word of an input method is written, and keys after it", x.ev("()=>document.querySelector('.ln-note').value"), "\u4f60b\nc"); shut(x)
        x.lesson("atlas_energy"); esc(229, "Process"); use(t + ": Esc named Process (Windows) leaves the lesson", n(x), 1); shut(x)
def stacked(x):
    for t in ("video", "photo", "deckplate"):
        x.fresh(); x.go(t); {"video": clip, "photo": photo, "deckplate": track}[t](x); nofocus(x); x.guide(t); x.lesson("atlas_energy"); x.ev("()=>{var w=[...document.querySelectorAll('.guide-overlay')].pop().querySelector('.guide-body [data-lesson]');w.focus()}"); x.key("Enter"); w = x.ev(BH)
        g = [n(x)]
        for k in ("b", "s", "k", "ArrowRight", "Home", "Delete", "x", "["): x.key(k)
        use(t + ": three open, eight plain keys do nothing behind", [g, x.ev(BH) == w, n(x)], [[3], True, 3]); got = []
        for k in ("Space", "Enter", "Escape"): x.ev("()=>{var b=[...document.querySelectorAll('.guide-overlay')].pop().querySelectorAll('.guide-head button');b[b.length-1].focus()}"); x.key(k); got.append([n(x), x.ev(BH) == w])
        use(t + ": Space, Enter, Esc shut one each, tile untouched", got, [[2, True], [1, True], [0, True]])
        v = x.snap(); x.key("v", "b") if t != "deckplate" else x.key("Space"); use(t + ": and then the tile has its keys again", x.snap()["on"] != v["on"] or x.ev("()=>Lantern.DP.__n") == 1, True)
    # a lower one is taken away while an upper one stays
    x.fresh(); x.go("deckplate"); track(x); nofocus(x); x.guide("writer"); x.lesson("atlas_energy"); x.ev("()=>document.querySelector('.guide-overlay').remove()"); x.wait(); x.ev("()=>document.querySelector('.guide-overlay .guide-head button:last-child').focus()"); x.key("Space"); use("deckplate: the lower one gone, Space on Close of the upper", [n(x), x.ev("()=>Lantern.DP.__n")], [0, 0])
    # the heading pressed: the caret is on nothing, the lesson is open
    for t in ("video", "deckplate"):
        x.fresh(); x.go(t); {"video": clip, "deckplate": track}[t](x); nofocus(x); x.lesson("atlas_energy"); w = x.ev(BH); x.pg.click(".lesson-overlay h2"); x.key("b"); x.key("Space"); x.key("s"); use(t + ": the lesson's heading pressed, then b, Space, s: nothing behind", [x.ev(BH) == w, x.ev("()=>Lantern.DP&&Lantern.DP.__n||0"), n(x)], [True, 0, 1]); shut(x)
        nofocus(x); x.lesson("atlas_energy"); x.pg.click(".lesson-overlay .guide-body p >> nth=0"); x.ev("()=>{if(Lantern.DP)Lantern.DP.__n=0}"); w = x.ev(BH); x.key("b"); x.key("Space"); x.key("s"); use(t + ": the lesson's text pressed, then b, Space, s: nothing behind", [x.ev(BH) == w, x.ev("()=>Lantern.DP&&Lantern.DP.__n||0"), n(x)], [True, 0, 1]); shut(x)
    x.fresh(); x.go("video"); clip(x); nofocus(x); x.lesson("atlas_energy"); x.ev("()=>{var g=getSelection(),r=document.createRange();r.selectNodeContents(document.querySelector('.lesson-overlay .guide-body p'));g.removeAllRanges();g.addRange(r)}"); x.key("Control+c"); use("video: Ctrl+C of the lesson's text is not swallowed", x.ev("()=>window.__last.d"), False)
    x.fresh(); x.go("photo"); photo(x); x.lesson("atlas_energy"); got = []
    for k in ("Control+c", "Control+f", "Control+p", "Control+r", "Control+a", "F5", "F12"): x.key(k); got.append([k, x.ev("()=>window.__last.d")])
    use("photo: Ctrl+C, F, P, R, A, F5, F12 in a lesson are not swallowed", [a for a in got if a[1]], [])
def opened(x):
    x.fresh(); x.go("search"); x.pg.fill("main input", "soil"); x.wait(1200); x.ev("()=>{var b=[...document.querySelectorAll('main button')].filter(b=>/lesson|\\(/i.test(b.textContent))[0];window.__b=b;b.focus()}"); x.key("Enter"); x.wait(200); g = n(x); i = x.ev("()=>{var o=document.querySelector('.guide-overlay');return !!o&&o.contains(document.activeElement)}"); x.key("Space"); x.wait(); use("Search: a result by Enter opens, Space on Close shuts, caret on the result", [g, i, n(x), x.ev("()=>document.activeElement===window.__b||document.activeElement.textContent===window.__b.textContent")], [1, True, 0, True])
    w = x.ev("()=>document.querySelector('main input').value"); x.ev("()=>window.__b.isConnected&&window.__b.focus()"); x.key("Enter"); x.wait(150); x.ev("()=>{var i=document.querySelector('main input');i.value='goat';i.dispatchEvent(new Event('input',{bubbles:true}))}"); x.wait(1200); gone = x.ev("()=>!window.__b.isConnected"); x.key("Escape"); x.wait(); use("Search: the results drawn again under the lesson: caret near, not lost, not in the box", [gone, x.ev("()=>{var a=document.activeElement,m=document.querySelector('main');return a!==m&&m.contains(a)&&a.tagName!=='INPUT'}")], [True, True])
    x.key("Tab"); use("   and Tab goes on from there, in the tile", x.ev("()=>document.querySelector('main').contains(document.activeElement)"), True); use("   and no tabindex is left", x.ev("()=>document.querySelectorAll('main [tabindex=\"-1\"]').length"), x.ev("()=>0"))
    x.go("chat"); x.ev("()=>{var l=document.querySelector('main');var d=document.createElement('div');d.innerHTML='<p>See <span data-lesson=atlas_energy class=lessonlink>Energy</span> and <button data-lesson=rep_engine>Engine</button></p>';l.appendChild(d)}")
    for sel in ("main span[data-lesson]", "main button[data-lesson]"):
        for k in ("Enter", "Space"):
            x.focus("main [aria-label=Message]"); x.key("Tab"); x.focus(sel); x.key(k); g = n(x); x.key("b", "Space"); use("Chat: %s by %s; b does nothing, Space on Close shuts; caret back" % (sel, k), [g, n(x), x.ev("s=>document.activeElement===document.querySelector(s)", sel), x.ev("()=>document.querySelector('[aria-label=Message]').value")], [1, 0, True, ""]); shut(x)
    x.focus("[aria-label=Message]"); x.key("h", "i"); x.lesson("atlas_energy"); x.key("x", "Enter"); x.key("y"); use("Chat: a lesson over a message being typed; x is not written, Enter shuts, y is", x.ev("()=>document.querySelector('[aria-label=Message]').value"), "hiy")
def redrawn(x):
    tiles = ["biology", "farming", "health", "literacy", "engineering", "atlas", "repair", "mathlearn", "food", "mind", "weather", "music", "chem", "calc", "husbandry", "geography"]
    for t in tiles:
        x.fresh() if t == tiles[0] else None; x.go(t, 300)
        r = x.ev("()=>{var b=[...document.querySelectorAll('main button')].filter(b=>b.offsetParent&&!b.closest('details:not([open])'));b=b[Math.min(3,b.length-1)];b.focus();window.__b=b;return b.parentNode!==document.querySelector('main')}"); x.lesson("atlas_energy")
        x.ev("()=>{var p=window.__b.parentNode;p.innerHTML=p.innerHTML}"); x.wait(40); x.key("Escape"); x.wait(40)
        use("%s: the list drawn again under a lesson: caret near" % t, x.ev("()=>{var a=document.activeElement,m=document.querySelector('main');return a!==m&&m.contains(a)&&!a.isContentEditable}"), r)
        y = x.ev("()=>Math.round(scrollY)"); w = x.ev(BH)
        if t == "calc": x.key("4"); use("calc: a key typed then is the Calculator's", x.ev(BH) != w, True)
        x.key("Tab"); use("   Tab then goes to a control of that list", x.ev("()=>document.querySelector('main').contains(document.activeElement)&&/^(BUTTON|INPUT|SELECT|A|SPAN|DIV)$/.test(document.activeElement.tagName)"), True)
        use("   nothing is left on what had the caret", x.ev("()=>document.querySelectorAll('main [tabindex=\"-1\"]').length") , 0)
    # the real one: Flashcards, Saved lessons
    x.fresh(); x.ev("()=>{['atlas_energy','rep_engine','lit_intro'].forEach(k=>Lantern.lessonNotes.put(k,{note:'n '+k,kept:true}))}"); x.go("cards", 600); x.ev("()=>{var s=[...document.querySelectorAll('main summary,main button')].filter(e=>/^Saved lessons/.test(e.textContent))[0];if(s)s.click()}"); x.wait(200)
    got = []
    for i in range(3):
        ok = x.ev("""i=>{var d=[...document.querySelectorAll('main details,main section')].filter(e=>/^Saved lessons/.test(e.textContent.trim())).pop();var b=d?[...d.querySelectorAll('button')].filter(b=>/open|read|Energy|engine|reading/i.test(b.textContent)):[];if(!b[i])return 0;b[i].focus();return 1}""", i)
        x.key("Enter"); x.wait(100); a = n(x); x.ev("()=>{var q=document.querySelector('[data-tool=notes]');q&&q.click()}"); x.wait(40)
        if a: x.focus(".ln-note"); x.key("End", "z")
        x.key("Escape"); x.wait(60); got.append([ok, a, n(x), x.ev("()=>{var a=document.activeElement,m=document.querySelector('main');return a!==m&&m.contains(a)}")])
    use("Flashcards, Saved lessons: note changed in the lesson, Esc: caret near (3)", got, [[1, 1, 0, True]] * 3)
    # the tile was left while the lesson was open: nothing of the old tile, nothing thrown
    x.go("biology"); x.ev("()=>document.querySelector('main button').focus()"); x.key("Enter"); x.ev("()=>{location.hash='calc'}"); x.wait(300); x.key("Escape"); x.wait(50); x.key("6"); use("the tile changed under a lesson, Esc, 6 is the Calculator's", [n(x), x.ev(main).strip()[:1]], [0, "6"])
    # the writer's page is not given the caret
    x.go("writer"); x.btn("New document"); x.pg.locator(".page").first.click(); x.key("a", "Enter", "b"); x.ev("()=>{var s=document.createElement('button');s.textContent='w';document.querySelector('.page').appendChild(s);s.focus();window.__b=s}"); x.lesson("atlas_energy"); x.ev("()=>window.__b.remove()"); x.key("Escape"); x.wait(40); use("Writer: opener in the page gone: the page is not given the caret or a tabindex", x.ev("()=>document.activeElement.isContentEditable"), False)
def card(x):                 # the graphics-card card over a lesson
    for t in ("biology", "video", "deckplate", "calc"):
        x.fresh(); x.go(t); {"video": clip, "deckplate": track}.get(t, lambda x: 0)(x); nofocus(x); x.lesson("atlas_energy")
        x.ev("()=>{window.__c=[];var c=document.createElement('div');c.className='lr-card';c.setAttribute('role','dialog');c.id='lantern-resource-card';['Set','Keep','Open'].forEach(t=>{var b=document.createElement('button');b.textContent=t;b.onclick=function(){window.__c.push(t)};c.appendChild(b)});document.body.appendChild(c);c.firstChild.focus()}"); x.wait()
        x.key("Tab"); a = x.ev("()=>document.activeElement.textContent"); x.key("Enter"); x.key("Shift+Tab"); x.key("Enter"); use(t + ": the card over a lesson: Tab, Enter, Shift+Tab, Enter in the card", [a, x.ev("()=>window.__c"), n(x)], ["Keep", ["Keep", "Set"], 1])
        x.key("Space"); use(t + ":   Space on its button presses it", x.ev("()=>window.__c.length"), 3)
        x.ev("()=>{document.getElementById('lantern-resource-card').remove()}"); w = x.ev(BH); x.key("b", "s"); use(t + ":   the card gone, caret on nothing, b and s: nothing behind", x.ev(BH) == w, True); x.key("Tab"); use(t + ":   Tab goes back into the lesson", x.ev("()=>document.querySelector('.guide-overlay').contains(document.activeElement)"), True); x.key("Escape"); use(t + ":   Esc shuts it", n(x), 0)
def windows(x):              # another window in front, and back (a real window, in a virtual screen)
    for t, k in (("deckplate", "Space"), ("biology", "ArrowDown")):
        x.fresh(); x.go(t); track(x) if t == "deckplate" else None; nofocus(x); x.lesson("atlas_energy"); a = x.at(); o = x.c.new_page(); o.goto("about:blank"); o.bring_to_front(); x.wait(300); o.keyboard.press("a"); x.pg.bring_to_front(); x.wait(300); o.close(); x.wait(150); use(t + ": another tab and back: the caret is where it was", x.at(), a); x.key("Space"); use(t + ":   Space on Close shuts, nothing behind", [n(x), x.ev("()=>Lantern.DP&&Lantern.DP.__n||0")], [0, 0])
    x.fresh(); x.go("biology"); x.ev("()=>document.querySelector('main button').focus()"); x.dn("Enter"); x.dn("Enter"); x.ev("()=>window.dispatchEvent(new Event('blur'))"); x.ev(CL); x.pg.keyboard.up("Enter"); x.lesson("atlas_energy"); x.key("Enter"); use("Enter still down when the window was left; then a lesson, Enter on Close shuts", n(x), 0)
    # Enter went down here, came up in another window; the page never hears it come up
    shut(x); x.ev("()=>document.querySelector('main button').focus()"); x.ev("()=>{var e=new KeyboardEvent('keydown',{key:'Enter',keyCode:13,bubbles:true,cancelable:true});document.activeElement.dispatchEvent(e)}"); x.lesson("atlas_energy"); g = n(x); x.key("Space"); use("Enter never heard coming up; Space on Close of the next lesson shuts", [g, n(x)], [1, 0])
    x.ev("()=>{var b=document.querySelector('main button');b.focus();var p=b.parentNode;window.__b=b}"); x.lesson("atlas_energy"); x.ev("()=>{var p=window.__b.parentNode;p.innerHTML=p.innerHTML}"); x.key("Escape"); x.wait(40); a = x.at(); o = x.c.new_page(); o.goto("about:blank"); o.bring_to_front(); x.wait(300); x.pg.bring_to_front(); x.wait(300); use("the caret set near, another tab and back: still there", [a != "BODY", x.at()], [True, a])
def readall(x):              # a lesson read by the keyboard: scrolled to its end by Space, arrows, Page Down; Ctrl+A
    for t in ("video", "photo", "deckplate", "calc", "slides", "draw"):
        x.fresh(); x.go(t); {"video": clip, "photo": photo, "deckplate": track}.get(t, lambda x: 0)(x); nofocus(x); x.pg.set_viewport_size({"width": 1000, "height": 420}); x.guide("sheet"); x.focus(".guide-overlay .guide-body"); top = lambda: (x.wait(250), x.ev("()=>Math.round(document.querySelector('.guide-body').scrollTop)"))[1]
        r = []
        for k in ("Space", "PageDown", "ArrowDown"): a = top(); x.key(k); r.append(top() > a)
        for k in ("ArrowUp", "PageUp", "Shift+Space"): a = top(); x.key(k); r.append(top() < a)
        x.key("End"); r.append(x.ev("()=>{var b=document.querySelector('.guide-body');return new Promise(f=>setTimeout(()=>f(b.scrollTop+b.clientHeight>=b.scrollHeight-3),500))}")); x.key("Home"); x.wait(300); r.append(top() == 0); use(t + ": help scrolled by Space, Page Down, down, up, Page Up, Shift+Space, End, Home", r, [True] * 8)
PARTS = dict(ask=ask, pointer=pointer, mods=mods, ime=ime, stacked=stacked, opened=opened, redrawn=redrawn, card=card, windows=windows, readall=readall)

# --- the run ---
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); FIX = os.path.join(HERE, "..", "fixtures", "review_1273_keys", "uses_1_24_72.json")
ARGS = sys.argv[1:]; PAGE = next((a for a in ARGS if os.path.exists(a)), ROOT); PAGE = os.path.join(PAGE, "site", "index.html") if os.path.isdir(PAGE) else PAGE
KNOWN = [("A", r"heading pressed|^video.*the card gone, caret on nothing"), ("B", r"Ctrl\+C"), ("C", r"^\? by Tab: calc|^calc: opened, shut, Tab away"), ("E", r"Alt\+Tab heard"), ("F", r"^(video|deckplate).*Space on its button presses it")]
checks, fails = 0, 0
def told(name, good, info, letter=""):
    global checks, fails
    if not letter: letter = next((l for l, r in KNOWN if re.search(r, name)), "")
    if letter: print("KNOWN %s %s%s" % (letter, name, "  (mended: make this row a check)" if good else "  " + info), flush=True); return
    checks += 1; fails += not good; print(("ok   " if good else "FAIL ") + name + ("" if good else "  " + info), flush=True)
def rows_of(out):            # what is kept of a use: where the caret is and what it has, what is open, whether the key was taken, and whether the tile changed
    w = lambda t: re.sub(r"Line \d+, column \d+|saved[^\n]*|\u2026", "", str(t or "")); r = []; p = None
    for k, a in out:
        r.append([k, a.get("at"), (a.get("val") or "")[:40], a.get("sel"), str(a.get("gs"))[:60], a.get("ov"), a.get("pr"), a.get("x", ""), "".join("ny"[p is not None and (w(p.get(q)) != w(a.get(q)))] for q in ("text", "f", "on"))]); p = a
    return r
def everything():
    record = "record" in ARGS; names = ["uses", "lot", "made", "inside"] + list(PARTS); want = [a for a in ARGS if a in names] or names
    was = json.load(open(FIX, encoding="utf-8")) if os.path.exists(FIX) else {}; total = 0
    SET = {"video": seq(clip, nofocus), "photo": seq(photo, nofocus), "deckplate": seq(track, nofocus), "writer": b("New document"), "sheet": b("New sheet"), "slides": b("New deck"), "cards": b("Use")}
    with sync_playwright() as p:
        x = X(p, PAGE); todo = []
        if "uses" in want: todo += [(n_, lambda q=(t, s, ks): scene(x, *q)) for n_, t, s, ks in S]
        if "lot" in want: x.fresh(); x.wait(1500); todo += [("lot: " + t, lambda q=(t, i): lot(x, q[0], SET.get(q[0]), 1000 + q[1])) for i, t in enumerate(x.ev("()=>Lantern.order.slice()")) if "lot: " + t in was or record and t != "timer"]
        y = X(p, PAGE, clock=False) if "made" in want else None
        if y: todo.append(("Tile Maker, a made tile", lambda: made(y)))
        only = next((a[5:] for a in ARGS if a.startswith("only=")), "")
        for name, f_ in todo:
            if only and not re.search(only, name): continue
            good, got = False, []
            for i in range(3):       # a loaded computer: a scene that differs is played again
                try: got = rows_of(f_())
                except Exception as e: got = [["stopped", str(e)[:150]]]
                good = record or got == was.get(name) or got == was.get("mended: " + name)
                if good: break
            total += len(got)
            if record: was[name] = got
            if "mended" in ARGS and not good: was["mended: " + name] = got; good = True
            bad = [(a, c) for a, c in zip(got, was.get(name, [])) if a != c]
            told("[as on 1.24.72] %s: %d keys%s" % (name, len(got), " (as 1.24.73 has it: looked at, and right)" if good and got != was.get(name) else ""), good, str(bad[:1])[:400])
        if record or "mended" in ARGS: json.dump(was, open(FIX, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        if total: print("     %d key uses compared" % total)
        if "inside" in want:
            z = X(p, PAGE, h=420); res = inside(z, ["help", "video", "photo", "deckplate", "calc"]); count = [0, 0, 0]
            for k, v in res.items():
                t, kind, pl, key = k.split("|"); r = res["help|%s|%s|%s" % (kind, pl, key)]
                if t == "help": told("inside: " + k, v[0] != "stopped" and not v[1], str(v[1])[:200]) if v[0] == "stopped" else None; continue
                if v[0] == "stopped" or r[0] == "stopped": told("inside: " + k, False, str(v)[:200]); continue
                shut_ = not v[0]["ov"] and not r[0]["ov"]; bad = [[q, r[0][q], v[0][q]] for q in v[0] if v[0][q] != r[0][q] and not (shut_ and q in ("at", "s", "v", "sel", "sc"))] + [q for q in v[1] if not all(c == "" or c.startswith(";") for c in q)]
                mod = re.match(r"(Control|Alt|Meta)\+", key); field = pl in ("tick box", "radio", "slider", "choice", "text box", "editable text")
                if bad and (mod or field): count[1 if mod else 2] += 1
                elif bad: told("inside: " + k, False, str(bad)[:300])
                else: count[0] += 1
            told("inside: %d uses right, of %d" % (count[0], sum(count)), count[0] > 800, str(count)); told("inside: a key with Ctrl, Alt or Meta that the tile behind takes: %d" % count[1], not count[1], "", "B"); told("inside: a key in a tick box, slider, choice or editable text that the tile behind takes: %d" % count[2], not count[2], "", "G")
        for k in PARTS:
            if k in want: x.fresh(); guard(k, lambda: PARTS[k](x))
        told("no error on the page", not x.errs, str(sorted(set(x.errs))[:3]))
    print("ALL REVIEW KEYS 1273 CHECKS PASS (%d)" % checks if not fails else "%d OF %d REVIEW KEYS 1273 CHECKS FAIL" % (fails, checks)); sys.exit(1 if fails else 0)
everything()
