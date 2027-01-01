# review2_keys_1272.py -- (1.24.72) the SECOND review's key uses of DIALOG_KEYS and About, in Chromium with real key presses.
# Written by a reviewer who wrote neither. tests/fixtures/review2_1272_keys/FINDINGS.md tells what was found, by letter.
# Parts: type (typing right after a dialog closes, keys rolled over each other, held keys), press (buttons and boxes inside
#   lessons, once, twice and held), first (the first Space after a dialog), over (other overlays above and below ours),
#   deep (three lessons, an opener gone, quick Escs, an input method), about (what About says, against what the page does).
# Each use says what it got and what is right. KNOWN rows are wrong as the review found them: printed by letter, not failed.
# Rows marked "new" are for what 1.24.71 did not have, and fail on it. Each use is kept with the number of keys it pressed.
# Usage: python3 tests/browser/review2_keys_1272.py [the page: built html] [a part ...] [json=<file>]   (about 3 minutes)
import json, os, sys, tempfile
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = sys.argv[1:]
PAGE = next((a for a in ARGS if os.path.isfile(a)), os.path.join(HERE, "..", "..", "Lantern_Office_Suite.html"))
OUT = next((a[5:] for a in ARGS if a.startswith("json=")), "")
PARTS = ("type", "press", "first", "over", "deep", "about")
WANT = [a for a in ARGS if a in PARTS] or list(PARTS)
AT = "()=>{var a=document.activeElement;return !a||a===document.body?'BODY':(a.getAttribute('aria-label')||a.textContent||a.className||a.tagName).trim().slice(0,32)}"
TITLES = "()=>[].map.call(document.querySelectorAll('.guide-overlay'),function(o){return o.getAttribute('aria-label')||'?'})"
CLOSE = ".guide-overlay:last-of-type .guide-head button:text-is('Close')"
rows, fails, n = {}, 0, 0
class L:
    def __init__(s, p):
        s.b = p.chromium.launch(channel="chromium", args=["--no-proxy-server"]); s.errs = []; s.keys = 0; s.asked = []
        s.c = s.b.new_context(viewport={"width": 1200, "height": 900}, accept_downloads=True); s.pg = s.c.new_page(); s.pg.set_default_timeout(6000)
        s.pg.on("dialog", lambda d: (s.asked.append(d.message[:60]), d.accept())); s.pg.on("pageerror", lambda e: s.errs.append(str(e)[:160])); s.pg.on("console", s.console)
        s.pg.add_init_script("window.__p=0;window.print=function(){window.__p++};")
        s.pg.goto("file://" + os.path.abspath(PAGE)); s.ready()
    def console(s, m):
        # a page opened as a file asks for itself once in Chat and is refused, and no AI answers: also on 1.24.71
        if m.type == "error" and not any(x in m.text for x in ("CORS policy", "ERR_FAILED", "ERR_CONNECTION_REFUSED", "origin 'null'")): s.errs.append(m.text[:160])
    def ready(s): s.pg.wait_for_function("window.Lantern&&Lantern.order&&document.querySelector('.tile,main *')"); s.wait(400)
    def wait(s, ms=60): s.pg.wait_for_timeout(ms)
    def ev(s, js, a=None): return s.pg.evaluate(js, a)
    def dn(s, k): s.keys += 1; s.pg.keyboard.down(k)
    def up(s, k): s.pg.keyboard.up(k)
    def key(s, *ks, w=25):
        for k in ks: s.keys += 1; s.pg.keyboard.press(k); s.wait(w)
    def hold(s, k, n=6):      # down, n repeats, up
        for i in range(n + 1): s.dn(k); s.wait(15)
        s.up(k); s.wait(30)
    def roll(s, text):        # each key goes down before the one before it is let go
        last = None
        for ch in text:
            s.dn(ch)
            if last: s.up(last)
            last = ch
        s.up(last)
    def shut(s):
        for i in range(9):
            if not s.ov(): return
            s.ev("()=>{var o=[].slice.call(document.querySelectorAll('.guide-overlay')).pop(),b=[].filter.call(o.querySelectorAll('button'),function(x){return /^(Close|Cancel|Done)$/.test(x.textContent)})[0];if(b)b.click();else o.remove();}"); s.wait(20)
    def go(s, i, ms=350): s.shut(); s.ev("()=>{location.hash=''}"); s.wait(50); s.ev("i=>{location.hash=i}", i); s.wait(ms)
    def ov(s): return s.ev(TITLES)
    def at(s): return s.ev(AT)
    def focus(s, sel):        # what is not there (on another version) is not waited for: the use then says so
        if s.pg.locator(sel).count(): s.pg.locator(sel).first.focus()
    def btn(s, text): s.pg.locator("main button", has_text=text).first.click(); s.wait(350)
    def lesson(s, k): s.ev("k=>Lantern.mathLessons.open(k)", k); s.wait(50)
    def guide(s, k): s.ev("k=>Lantern.guide.open(k)", k); s.wait(50)
    def byhand(s, how):       # the tile's help page opened on its ? and closed
        s.focus(".helpbtn"); s.key("Enter"); s.wait(40); s.close(how)
    def close(s, how):
        if how != "Escape": s.focus(CLOSE)
        s.key(how, w=0)
x = None
def use(name, got, right, letter="", new=False):
    global fails, n
    good = got == right; rows[name] = {"got": got, "right": right, "keys": x.keys, "letter": letter, "new": new}; x.keys = 0
    if letter: print("KNOWN %s %s%s" % (letter, name, "  (mended: make this row a check)" if good else "  " + str(got)[:160]))
    else:
        n += 1; fails += not good
        print(("ok   " if good else "FAIL ") + name + ("" if good else "  got %s, right %s" % (str(got)[:200], str(right)[:200])))
    sys.stdout.flush()

T = "so it is a b c d"
VALUE = "s=>{var b=[].slice.call(document.querySelectorAll(s)).pop();return b.value===undefined?b.innerText.replace(/\\u00a0/g,' ').replace(/\\n+$/,''):b.value}"
BOXES = [("Writer", "writer", "+ New document", ".page", 1), ("Sheets, the cell line", "sheet", "+ New sheet", ".fbar input", 0), ("Chat", "chat", "", "[aria-label='Message']", 0),
    ("Code Lab", "codelab", "", ".cl-ta", 1), ("Search", "search", "", "main [aria-label='Search']", 0), ("Planner", "planner", "", "[aria-label='New event']", 0),
    ("Turtle", "code", "", "[aria-label='Your program']", 1), ("Tile Maker", "madetiles", "", "#mt-src", 1), ("Voice", "voice", "", "[aria-label='Type what should be said']", 1), ("Flashcards", "cards", "", "main input[placeholder^='New deck']", 0)]
def part_type():
    for name, tile, first, sel, lines in BOXES:
        x.go(tile, 500)
        if first: x.btn(first)
        box = x.pg.locator(sel).first
        def empty(): box.click(); x.key("Control+a", "Delete"); x.keys = 0
        val = lambda: x.ev(VALUE, sel)
        for how in ("Escape", "Enter", "Space"):
            if x.ev("()=>document.querySelector('.helpbtn').style.display") != "none":
                empty(); x.byhand(how); box.click(); x.roll(T); use("%s: help opened by key, closed by %s, the box pressed, typed fast" % (name, how), val(), T)
            # the caret was in the box when the page opened (Video's F1, a link of the AI's): it comes back to it
            empty(); x.roll("ab"); x.guide("writer"); x.close(how); x.roll(T); use("%s: opened from the box, closed by %s, typed on at once" % (name, how), val(), "ab" + T, new=how != "Escape")
        empty(); x.byhand("Enter") if x.ev("()=>document.querySelector('.helpbtn').style.display") != "none" else None
        box.click(); x.roll("a"); x.hold("Space"); x.roll("b"); use(name + ": Space held in the box after a dialog closed: 7 spaces", val(), "a" + " " * 7 + "b")
        if lines:
            empty(); x.roll("a"); x.guide("writer"); x.focus(CLOSE)
            for i in range(5): x.dn("Enter"); x.wait(15)
            x.up("Enter"); x.roll("b"); use(name + ": Enter held on Close: no new line comes into the box", val(), "ab", "C" if name == "Code Lab" else "", new=True)
            if name != "Writer":
                x.key("Control+a", "Delete"); x.roll("a"); x.hold("Enter"); x.roll("b"); use(name + ": then Enter held in the box: 7 new lines", val().replace(" ", ""), "a" + "\n" * 7 + "b")
        # Enter on Close is still down when the next keys come
        empty(); x.guide("writer"); x.focus(CLOSE); x.dn("Enter"); x.dn("h"); x.up("Enter"); x.up("h"); x.roll("e y o"); use(name + ": the next key down before Enter is up", val(), "he y o", new=True)
        empty(); x.guide("writer"); x.dn("Escape"); x.dn("Space"); x.up("Escape"); x.up("Space"); x.roll("hi"); use(name + ": Esc, then a Space over it: the first space is there", val(), " hi")
    # the place of the caret in a written text
    x.go("writer"); x.btn("+ New document"); x.pg.locator(".page").first.click(); x.roll("one two"); x.key(*["ArrowLeft"] * 4); x.guide("writer"); x.close("Enter"); x.roll("X"); use("Writer: the caret comes back to its place in the text", x.ev(VALUE, ".page"), "oneX two", new=True)
    x.go("writer"); x.btn("+ New document"); x.pg.locator(".page").first.click(); x.roll("one two"); x.key("Shift+ArrowLeft", "Shift+ArrowLeft", "Shift+ArrowLeft"); x.guide("writer"); x.close("Escape"); x.roll("six"); use("Writer: what was selected is still selected", x.ev(VALUE, ".page"), "one six")
    x.go("sheet"); x.btn("+ New sheet"); x.byhand("Escape"); x.focus(".gridwrap"); x.roll("a b"); x.key("Enter"); x.roll("4"); x.key("Enter", "ArrowUp", "ArrowUp"); use("Sheets, the grid: two cells typed after the help", x.ev("()=>document.querySelector('.fbar input').value"), "a b")
    # the Calculator hears its keys wherever the caret is
    x.go("calc"); show = "()=>document.querySelector('main').innerText"
    for how in ("Escape", "Enter", "a press"):
        x.key("Escape"); x.pg.click(".helpbtn"); x.wait(40)
        if how == "a press": x.pg.click(CLOSE)
        else: x.close(how)
        x.roll("12*3"); x.key("Enter"); x.wait(); use("Calculator: help closed by %s, 12*3 typed at once, Enter" % how, "36" in x.ev(show), True); x.key("Escape")
    x.key("7", "+", "1"); x.pg.click(".helpbtn"); x.wait(40); was = x.ev(show); x.focus(CLOSE); x.hold("Enter", 5); use("Calculator: Enter held on Close works no sum", x.ev(show) == was, True, "C"); x.shut(); x.key("Escape")
    x.key("7", "+", "1"); x.pg.click(".helpbtn"); x.wait(40); was = x.ev(show); x.ev("()=>{var w=document.querySelector('.guide-overlay [data-lesson]');if(w)w.focus()}"); x.key("Enter"); x.wait(); use("Calculator: a word of its help by Enter opens the lesson, and works no sum", [len(x.ov()), x.ev(show) == was], [2, True], new=True)
    # a note in a lesson that stands over a help page
    for q in range(3):
        x.go("sheet"); x.guide("sheet"); x.lesson(["sum", "average", "if"][q] if x.ev("k=>Lantern.mathLessons.has(k)", ["sum", "average", "if"][q]) else "sum"); x.focus("[data-tool='notes']"); x.key(["Enter", "Space", "Enter"][q]); x.focus(".ln-note"); x.keys = 0
        x.roll(T); x.hold("Space"); x.roll("e"); x.hold("Enter"); x.roll("f"); use("Notes of a lesson over a help page (%d): typed, Space held, Enter held" % (q + 1), x.ev(VALUE, ".ln-note"), T + " " * 7 + "e" + "\n" * 7 + "f")
        x.focus(".ln-q"); x.roll("why is it"); x.key("Escape"); use("  Esc in the box closes the lesson only", x.ov(), ["Sheets - Help & Tutorial"])
        x.lesson("sum"); x.key("Escape", "Escape")

def part_press():
    for how in ("Enter", "Space"):
        x.go("farming"); x.lesson("sum"); x.focus("[data-tool='notes']"); there = "()=>{var p=document.querySelector('.ln-panel');return !!p&&!p.hidden}"
        x.key(how); a = x.ev(there); x.focus("[data-tool='notes']"); x.key(how); use("Notes by %s: open, and by a second press shut" % how, [a, x.ev(there)], [True, False])
        x.focus("[data-tool='print']"); x.ev("()=>{__p=0}"); x.key(how); a = x.ev("()=>__p"); x.key(how, how, w=0); use("Print by %s once, then twice quickly" % how, [a, x.ev("()=>__p")], [1, 3])
        x.focus("[data-tool='notes']"); x.key(how); x.focus(".ln-note"); x.roll("n" + how); x.focus(".ln-keep"); x.key(how); use("Keep this lesson by %s" % how, x.ev("()=>document.querySelector('.ln-keep').textContent"), "In your list")
        x.focus(".ln-panel [data-lesson]"); x.key(how); use("a lesson's button inside Notes by %s: one lesson opens" % how, len(x.ov()), 2)
        x.focus(CLOSE); x.key(how); use("  and its Close by %s: the caret is on that button again" % how, [len(x.ov()), x.ev("()=>!!document.activeElement.closest('.ln-panel')")], [1, True], new=True)
        x.focus(CLOSE); x.key(how, how, w=0); x.wait(); use("  Close by %s twice quickly: both gone, none back" % how, x.ov(), [])
        for m in (1, 3, 9):
            x.go("sheet"); x.focus(".helpbtn"); x.hold(how, m); use("? held by %s, %d repeats: one help page, open" % (how, m), len(x.ov()), 1, new=how == "Enter")
            x.focus(CLOSE); x.hold(how, m); use("Close held by %s, %d repeats: shut, and not open again" % (how, m), x.ov(), [])
            x.key(how); use("  the next press of %s on ? opens it" % how, len(x.ov()), 1, new=True)
            x.focus(".guide-overlay [data-lesson]"); x.hold(how, m); use("a word held by %s, %d repeats: one lesson, open" % (how, m), len(x.ov()), 2, new=True)
            x.key(how); use("  the next press of %s is for Close, and works" % how, len(x.ov()), 1, new=True)
            x.key(how); use("  and then for the word again", len(x.ov()), 2, new=True)
        x.go("mathlearn"); box = "main input[type=checkbox]"; on = "()=>[].filter.call(document.querySelectorAll('main input[type=checkbox]'),function(b){return b.checked}).length"
        was = x.ev(on); x.ev("()=>{var b=document.querySelector('main .item button');if(b)b.focus()}"); x.hold(how, 4); a = len(x.ov()); x.key("Escape"); use("Learn Math: a title held by %s opens one lesson" % how, a, 1, new=True)
        x.focus(box); x.key("Space"); a = x.ev(on); x.key("Space", "Space", w=0); b = x.ev(on); x.key("Space"); use("  the tick by Space: once, twice quickly, once", [a - was, b - was, x.ev(on) - was], [1, 1, 0])
        x.focus(box); x.hold("Space"); a = x.ev(on); x.key("Space"); use("  the tick, Space held: one change", [a - was, x.ev(on) - was], [1, 0])

COUNT = "()=>{window.__t=0;window.__d=0;if(!window.__h){window.__h=1;addEventListener('keydown',function(e){if(e.key===' '&&e.defaultPrevented)__d++;});}}"
def part_first():
    x.go("sheet"); x.ev(COUNT)
    for act, sel, seen, right in (("Notes", "[data-tool='notes']", "()=>!!document.querySelector('.ln-panel')", True), ("Print", "[data-tool='print']", "()=>__p", 1), ("Close", CLOSE, "()=>document.querySelectorAll('.guide-overlay').length", 1)):
        for hold in (0, 5):
            x.shut(); x.guide("sheet"); x.ev("()=>{__p=0}"); x.focus(".guide-overlay [data-lesson]"); x.hold("Space", hold); x.focus(sel); x.key("Space"); use("a word opened by Space (%d repeats), then the first Space on %s" % (hold, act), x.ev(seen), right, new=True)
    x.shut(); x.guide("sheet"); x.focus(".guide-overlay [data-lesson]"); x.hold("Space", 0); x.key("Escape"); x.focus(".guide-overlay .guide-body"); x.key("Space"); x.wait(500); use("then Space in the help page's text scrolls it", x.ev("()=>{var b=document.querySelector('.guide-body');return !!b&&b.scrollTop>100}"), True, new=True)
    long = x.ev("()=>{var m='',k='';Lantern.mathLessons.list().forEach(function(l){var h=Lantern.mathLessons.get(l.key).html.replace(/<[^>]*>/g,'');if(h.length>m.length){m=h;k=l.key}});return k}")
    x.shut(); x.lesson(long); x.focus(".lesson-overlay .guide-body"); x.key("Space"); x.wait(500); a = x.ev("()=>(document.querySelector('.guide-body')||{}).scrollTop||0"); x.hold("Space", 5); x.wait(500); use("Space once and then held in a long lesson scrolls, and to its end", [a > 100, x.ev("()=>{var b=document.querySelector('.guide-body');return !!b&&b.scrollTop+b.clientHeight>=b.scrollHeight-2}")], [True, True], new=True)
    def tile(name, count):
        for how in ("Escape", "Enter", "a press"):
            if how == "a press": x.pg.click(".helpbtn"); x.wait(40); x.pg.click(CLOSE)
            else: x.byhand(how)
            x.wait(40); x.ev("()=>{__t=0;__d=0}"); x.key("Space"); a = [x.ev(count), len(x.ov())]; x.key("Space"); use("%s: help closed by %s, Space does its work on the first press and the second" % (name, how), [a, x.ev(count), len(x.ov())], [[1, 0], 2, 0])
        x.focus(".helpbtn"); x.key("Enter"); x.focus(CLOSE); x.key("Space"); use("%s: Space on the help page's Close shuts it" % name, len(x.ov()), 0, "A"); x.shut()
    x.go("deckplate", 900); x.pg.locator("main button:text-is('Close')").first.click(); x.ev("()=>{var D=Lantern.DP;D.curRec=function(){return {}};D.audio={paused:true,play:function(){__t++},pause:function(){__t++}}}"); tile("Deckplate", "()=>__t")
    x.go("video", 600); x.btn("Empty project"); x.ev("()=>{Lantern.video.ui.api.toggle=function(){__t++}}"); tile("Video", "()=>__t")
    x.key("F1"); a = len(x.ov()); x.key("F1"); b = len(x.ov()); x.key("Escape"); c = len(x.ov()); x.key("Escape"); x.ev("()=>{__t=0}"); x.key("Space"); use("Video: F1 twice, Esc twice, Space plays", [a, b, c, len(x.ov()), x.ev("()=>__t")], [1, 2, 1, 0, 1])
    x.go("photo", 600); x.btn("New"); x.pg.locator(".ph-dialog button.primary").last.click(); x.wait(500); tile("Photo", "()=>__d")
    x.go("cards"); x.pg.locator("main button:text-is('Use')").first.click(); x.wait(300); x.byhand("Enter"); x.pg.locator("main button", has_text="Study").first.focus(); x.key("Space"); x.wait(150); a = x.ev("()=>[].map.call(document.querySelectorAll('main button'),function(b){return b.textContent}).join('|').slice(0,90)")
    x.ev("()=>{var b=document.querySelector('main button.primary');if(b)b.focus()}"); t0 = x.ev("()=>document.querySelector('main').innerText"); x.key("Space"); x.wait(100); use("Flashcards: Study by Space, then the card's button by Space", x.ev("()=>document.querySelector('main').innerText") != t0, True)

MADE = "(c)=>{var v=document.createElement('div');v.className=c;v.id='r2v';v.setAttribute('role','dialog');v.style.cssText='position:fixed;right:9px;bottom:9px;z-index:9996;background:#fff;padding:9px';v.innerHTML='<p id=r2p>Words</p><button>one</button><button>two</button>';document.body.appendChild(v);}"
def part_over():
    def walk(*ks):
        out = []
        for k in ks: x.key(k); out.append([x.at(), len(x.ov())])
        return out
    # a dialog that is not ours: Tab, Shift+Tab, Esc (what 1.24.71 does, seen there)
    def other(name, openit, sel=".guide-overlay"):
        openit(); x.wait(200); had = x.ev("s=>!!document.querySelector(s)", sel); w = walk("Tab", "Tab", "Shift+Tab", "Tab"); x.key("Escape"); x.wait(50)
        use("%s: there, 4 Tabs, and Esc shuts it" % name, [had, x.ev("s=>!!document.querySelector(s)", sel)], [True, False]); rows[name + ": where the caret went"] = {"got": w, "right": None, "keys": 0, "letter": "", "new": False}
        # a lesson over it: Esc shuts the lesson only, and the caret is where it was
        openit(); x.wait(200); before = x.at(); x.lesson("sum"); x.key("Tab", "Tab", "Tab", "Tab", "Tab"); i = x.ev("()=>{var o=document.querySelector('.lesson-overlay');return !!o&&o.contains(document.activeElement)}"); x.key("Escape")
        use("  a lesson over %s: Tab stays in, Esc shuts the lesson only, the caret is back" % name, [i, x.ev("()=>!!document.querySelector('.lesson-overlay')"), x.ev("s=>!!document.querySelector(s)", sel), x.at() == before], [True, False, True, True], new=True); x.key("Escape"); x.shut()
    x.go("writer"); x.btn("+ New document"); x.pg.locator(".page").first.click(); x.roll("some words"); M = "main button:text-is('%s')"
    for t in ("Stats", "History"): other("Writer's " + t, lambda: (x.focus(M % t), x.key("Enter")))
    x.go("slides"); x.btn("+ New deck")
    for t in ("Theme", "Sorter", "Notes"): other("Slides' " + t, lambda: (x.focus(M % t), x.key("Enter")))
    # the help page over one of them, by the ? behind it
    x.focus(M % "Theme"); x.key("Enter"); x.wait(100); x.focus(".helpbtn"); x.key("Enter"); a = x.ov(); x.key("Tab", "Tab", "Escape"); use("help opened over Slides' Theme: Esc shuts the help only", [len(a), len(x.ov())], [2, 1]); x.shut()
    # a show
    x.btn("+ Slide"); x.btn("+ Slide")
    def show(): x.ev("()=>{Element.prototype.requestFullscreen=undefined}"); x.pg.locator("main button", has_text="Present").first.click(); x.wait(250); x.key("ArrowLeft", "ArrowLeft")
    num = "()=>{var b=document.querySelector('#sp-progress');return document.querySelector('.present')?(b?b.getAttribute('aria-valuenow'):'on'):'off'}"
    show(); a = x.ev("()=>document.querySelector('.present').innerText.slice(0,80)"); x.key("Space"); b = x.ev("()=>document.querySelector('.present').innerText.slice(0,80)"); x.key("Escape"); use("Slides: a show, Space goes on, Esc ends it", [a != b, x.ev(num)], [True, "off"])
    show(); x.lesson("sum"); x.key("Escape"); use("Slides: a lesson opened while a show runs: one Esc shuts the lesson, not the show", [len(x.ov()), x.ev("()=>!!document.querySelector('.present')")], [0, True]); x.key("Space"); use("  and Space goes on with the show", x.ev("()=>!!document.querySelector('.present')"), True); x.key("Escape"); x.shut()
    # Sheets: its menu and its small dialog
    x.go("sheet"); x.btn("+ New sheet"); x.byhand("Escape"); x.pg.locator(".gridwrap td").first.click(button="right"); x.wait(150); a = x.ev("()=>!!document.querySelector('.lp-cmenu')"); x.key("ArrowDown"); w = x.at(); x.key("Escape"); use("Sheets' menu after the help: arrows and Esc", [a, w != "BODY", x.ev("()=>!!document.querySelector('.lp-cmenu')")], [True, True, False])
    x.pg.locator(".gridwrap td").first.click(button="right"); x.wait(150); x.key("Tab"); use("  Tab shuts the menu", x.ev("()=>!!document.querySelector('.lp-cmenu')"), False)
    # the Library reader, over a lesson and under none
    x.go("health"); x.lesson("sum"); x.ev("()=>Lantern.libraryView.open('no-such-book','A/x')"); x.wait(200); w = [a for a, b in walk("Tab", "Tab", "Shift+Tab", "Tab", "Tab")]; inv = x.ev("()=>document.querySelector('#lantern-library-view').contains(document.activeElement)"); use("the Library reader over a lesson: Tab stays in it", inv, True); rows["the Library reader: where the caret went"] = {"got": w, "right": None, "keys": 0, "letter": "", "new": False}
    x.key("Enter" if x.at() == "Close" else "Tab"); x.ev("()=>Lantern.libraryView.close()"); x.shut()
    # a card of another module over a lesson and over a help page (a stand-in with the graphics card's class and place)
    for name, openit in (("a lesson", lambda: x.lesson("sum")), ("a help page", lambda: x.guide("farming"))):
        x.go("farming"); openit(); x.ev(MADE, "lr-card"); x.focus("#r2v button"); w = [a for a, b in walk("Tab", "Shift+Tab", "Tab")]; use("a card over %s: Tab and Shift+Tab move in it" % name, w, ["two", "one", "two"])
        x.key("Tab"); w = x.ev("()=>{var o=document.querySelector('.guide-overlay');return o.contains(document.activeElement)}"); x.ev("()=>document.querySelector('#r2v').remove()"); x.ev("()=>document.activeElement.blur()"); x.key("Tab"); use("  the card gone, the caret on nothing: Tab goes into %s" % name, x.ev("()=>document.querySelector('.guide-overlay').contains(document.activeElement)"), True, new=True)
        x.key("Escape"); use("  and one Esc shuts %s" % name, x.ov(), [])
    for name, openit in (("lesson", lambda: x.lesson("sum")), ("help page", lambda: x.guide("farming"))):
        x.go("farming"); openit(); x.ev(MADE, "lr-card"); x.pg.locator(".guide-overlay h2").first.click(); w = []
        for i in range(7): x.key("Tab"); w.append(x.ev("()=>{var a=document.activeElement;return !!a.closest('.guide-overlay,#r2v')}"))
        use("a card stands over a %s and the title was pressed: 7 Tabs do not go to the page behind" % name, w, [True] * 7, new=True); x.ev("()=>document.querySelector('#r2v').remove()"); x.shut()
    # the Backup review
    f = os.path.join(tempfile.mkdtemp(), "b.json"); open(f, "w").write(json.dumps({"__lantern__": "1.24.71", "ledger": [{"id": "a", "d": "2026-01-01", "what": "x", "amt": 3, "kind": "in"}], "writer.docs": []}))
    x.go("backup"); x.pg.locator("main input[type=file]").first.set_input_files(f); x.wait(400); had = x.ev("()=>document.querySelector('#bk-review').children.length"); x.byhand("Escape"); a = x.ev("()=>document.querySelector('#bk-review').children.length"); x.focus("#bk-cancel"); x.key("Space"); use("Backup's review stays when the help over it is shut; Cancel by Space works", [had > 0, a == had, x.ev("()=>document.querySelector('#bk-review').children.length")], [True, True, 0])
    # a question of the browser's, answered by Enter, and then a dialog
    x.go("farming"); x.asked.clear(); x.ev("()=>{var b=document.createElement('button');b.id='r2q';b.textContent='Ask';b.onclick=function(){confirm('Sure?');Lantern.guide.open('farming')};document.querySelector('main').prepend(b)}"); x.focus("#r2q"); x.dn("Enter"); x.wait(200); x.focus(CLOSE); x.up("Enter"); x.key("Enter"); use("a question of the browser's before a help page: Close works on the first Enter", [len(x.asked), x.ov()], [1, []])
    # Video's own dialog under the help
    x.go("video", 500)
    if x.pg.locator("main button", has_text="Empty project").count(): x.btn("Empty project")
    x.key("Control+n"); x.wait(200); had = x.ev("()=>document.querySelectorAll('.vd-modal').length"); x.guide("video"); x.key("Tab", "Escape"); a = [len(x.ov()), x.ev("()=>document.querySelectorAll('.vd-modal').length")]; x.ev("()=>{var i=document.querySelector('.vd-modal input,.vd-modal button');if(i)i.focus()}"); x.key("Escape"); use("Video's dialog under a help page: Esc shuts the help, and then the dialog", [had, a, x.ev("()=>document.querySelectorAll('.vd-modal').length")], [1, [0, 1], 0])

def part_deep():
    for how in ("Enter", "Space"):
        for m in (0, 4):
            x.go("sheet"); x.focus(".helpbtn"); x.hold(how, m); x.focus(".guide-overlay [data-lesson]"); x.hold(how, m); x.focus("[data-tool='notes']"); x.key(how); x.focus(".ln-panel [data-lesson]"); x.hold(how, m); a = len(x.ov()); w = []
            for i in range(3): x.key("Escape"); w.append(len(x.ov()))
            use("three deep by %s, %d repeats each: three, and Esc shuts one at a time, back on ?" % (how, m), [a, w, x.at()], [3, [2, 1, 0], "Help and tutorial for this app"], new=True)
    x.go("sheet"); x.guide("sheet"); x.lesson("sum"); x.key("Escape", "Escape", w=0); x.wait(); use("two quick Escs on two: both gone", x.ov(), [])
    x.go("sheet"); x.guide("sheet"); x.lesson("sum"); x.lesson("average"); x.key("Escape", "Escape", w=0); x.wait(); use("two quick Escs on three: one is left", len(x.ov()), 1, new=True)
    x.go("farming"); x.ev("()=>{var b=document.createElement('button');b.id='r2o';b.textContent='O';b.onclick=function(){Lantern.mathLessons.open('sum')};document.querySelector('main').prepend(b)}"); x.focus("#r2o"); x.key("Enter"); x.ev("()=>document.querySelector('#r2o').remove()"); x.key("Tab", "Tab"); x.key("Escape"); use("the opener gone while the lesson is open: it shuts", x.ov(), [])
    rows["the opener gone: the caret"] = {"got": x.at(), "right": None, "keys": 0, "letter": "", "new": False}
    x.lesson("sum"); x.key("Enter"); use("  and the next lesson works as always", x.ov(), [], new=True)
    x.go("sheet"); x.guide("sheet"); x.focus(".guide-overlay [data-lesson]"); x.key("Enter"); x.ev("()=>document.querySelector('.guide-overlay:not(.lesson-overlay) button').click()"); x.key("Escape"); use("the help page under a lesson shut first: Esc shuts the lesson, the caret is on the page or nowhere", [x.ov(), x.ev("()=>!document.activeElement.closest('.guide-overlay')")], [[], True], new=True)
    # an input method in the middle of a word (a real one, by the browser's own protocol)
    cdp = x.c.new_cdp_session(x.pg)
    for under in (0, 1):
        x.go("sheet")
        if under: x.guide("sheet")
        x.lesson("sum"); x.focus("[data-tool='notes']"); x.key("Enter"); x.focus(".ln-note"); x.key("Control+a", "Delete"); cdp.send("Input.imeSetComposition", {"text": "ni", "selectionStart": 2, "selectionEnd": 2}); x.key("Escape"); use("Esc in the middle of an input method's word, lesson %s: the lesson stays" % ("over a help page" if under else "alone"), len(x.ov()), 1 + under, "B"); x.shut()
    x.go("sheet"); x.lesson("sum"); x.focus("[data-tool='notes']"); x.key("Enter"); x.focus(".ln-note"); x.key("Control+a", "Delete"); cdp.send("Input.imeSetComposition", {"text": "ni", "selectionStart": 2, "selectionEnd": 2}); x.key("Tab"); i = x.ev("()=>!!document.activeElement.closest('.lesson-overlay')"); cdp.send("Input.insertText", {"text": "ni"}); use("Tab in the middle of such a word stays in the lesson", i, True); x.shut()
    # a modifier pressed while Enter is held
    x.go("sheet"); x.focus(".helpbtn"); x.dn("Enter"); x.wait(20); x.dn("Shift"); x.up("Shift"); x.dn("Enter"); x.wait(20); x.up("Enter"); use("Shift tapped while Enter is held on ?: one help page, open", len(x.ov()), 1, "D")

def part_about():
    x.go("help"); t = x.ev("()=>document.querySelector('main').innerText"); print("ABOUT | " + " ".join(t.split())[:60])
    use("About says its version", x.ev("()=>Lantern.version") in t, True, new=True)
    use("most tiles have a ? button, and not all", x.ev("()=>{var n=Lantern.order.filter(function(i){return Lantern.guide.has(i)}).length;return n>Lantern.order.length/2&&n<Lantern.order.length}") and "Most apps have a ?" in t, True, new=True)
    # what a person wrote, the page opened again after 1.2 seconds: gone, and About does not name it
    def again(tile, sel, words):
        x.go(tile, 500); x.focus(sel); x.key("Control+a"); x.pg.keyboard.type(words); x.wait(1200); x.pg.reload(); x.ready(); x.go(tile, 500); return x.ev("s=>{var b=document.querySelector(s);return b.value}", sel).find(words) >= 0
    for tile, sel, name in (("voice", "[aria-label^='Script']", "Voice"), ("code", "[aria-label='Your program']", "Turtle")):
        kept = again(tile, sel, "my own words"); use("what was typed in %s is kept, or About says it is not" % name, kept or name in t, True, "E")
    sent = []
    def server(r):
        h = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*"}; post = r.request.method == "POST"
        if post: sent.append(r.request.post_data or "")
        r.fulfill(status=200, headers=h, content_type="application/json", body=json.dumps({"choices": [{"message": {"role": "assistant", "content": "It is 4711."}, "finish_reason": "stop"}]} if post else {"data": [{"id": "m"}]}))
    x.pg.route("http://192.168.1.50:8080/**", server)   # a stand-in for an AI on another computer
    x.ev("()=>{Lantern.store.set('assist.endpoint','http://192.168.1.50:8080/v1/chat/completions');Lantern.store.set('assist.model','m')}")
    x.go("sheet"); x.btn("+ New sheet"); x.pg.locator(".fbar input").first.click(); x.pg.keyboard.type("secretword 4711"); x.key("Enter"); x.wait(900); x.go("chat", 900); x.focus("[aria-label='Message']"); x.pg.keyboard.type("What is in my sheet?"); x.key("Enter"); x.wait(4000)
    use("an AI on another computer is sent the open sheet, which nobody attached: About says so", [len(sent) > 0 and "secretword" in sent[0], "open" in t[t.find("What can leave"):t.find("A tile made in")]], [True, True], "F")
    x.pg.reload(); x.ready(); x.go("chat", 900); use("Chat's conversation is kept, or About says it is not", "What is in my sheet?" in x.ev("()=>document.querySelector('main').innerText") or "Chat" in t, True, "E")
    x.go("help"); use("the Backup link is there, and the button it names", (x.focus("main a[href='#backup']"), x.key("Enter"), x.wait(300), x.pg.locator("main button:text-is('Export backup file')").count())[3], 1, new=True)

with sync_playwright() as p:
    for part in PARTS:
        if part not in WANT: continue
        x = L(p); print("--- " + part)
        try: globals()["part_" + part]()
        except Exception as e: n += 1; fails += 1; print("FAIL %s: it stopped: %s" % (part, str(e)[:700]))
        use(part + ": no error on the page", x.errs, []); x.b.close()
if OUT: json.dump(rows, open(OUT, "w"), indent=1)
print("%d uses, %d key presses" % (len(rows), sum(r["keys"] for r in rows.values())))
print("%d REVIEW2 KEYS FAILURES (%d of %d passed)" % (fails, n - fails, n) if fails else "ALL REVIEW2 KEYS CHECKS PASS (%d)" % n)
sys.stdout.flush(); os._exit(1 if fails else 0)
