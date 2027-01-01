# review_keys_1272.py -- (1.24.72) a review's key uses, in Chromium with real key presses, of DIALOG_KEYS, MATHLEARN and HELP.
# Written by a reviewer who did not write them. tests/fixtures/review_1272_keys/FINDINGS.md tells what was found, by letter.
# Part 1: in each tile the help page is opened and closed with Esc, then the tile's own keys are pressed; what each key did is
#   compared with what it did on Lantern 1.24.71 (uses_1_24_71.json in that folder, written by: this file <1.24.71 page> record).
# Part 2: lessons and help pages by the keyboard; Part 3: Learn Math; Part 4: a document of a person's own. KNOWN rows are
#   wrong as the review found them: they are printed with the finding's letter and do not fail the run; mended, they say so.
# Usage: python3 tests/browser/review_keys_1272.py [the page: built html] [record]   (about 2 minutes)
import json, math, os, struct, sys, tempfile, wave
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = next((a for a in sys.argv[1:] if os.path.exists(a)), os.path.join(HERE, "..", "..", "Lantern_Office_Suite.html"))
WAS = os.path.join(HERE, "..", "fixtures", "review_1272_keys", "uses_1_24_71.json")
RECORD = "record" in sys.argv[1:]
AT = "()=>{var a=document.activeElement;return a.tagName+':'+(a.getAttribute('aria-label')||a.textContent||'').slice(0,30)}"
OVS = "()=>document.querySelectorAll('.guide-overlay').length"
IN = "()=>{var o=[...document.querySelectorAll('.guide-overlay')].pop();return !!o&&o.contains(document.activeElement)}"
fails = n = 0
def ok(name, cond, info=""):
    global fails, n
    n += 1; fails += not cond
    print(("ok   " if cond else "FAIL ") + name + ("" if cond else "  " + str(info)[:500])); sys.stdout.flush()
def known(letter, name, cond):
    print("KNOWN %s %s%s" % (letter, name, "  (mended: make this row a check)" if cond else ""))

class L:
    def __init__(s, p, w=1100, h=850):
        s.b = p.chromium.launch(channel="chromium", args=["--no-proxy-server"]); s.errs = []; s.c = s.b.new_context(viewport={"width": w, "height": h})
        s.pg = s.c.new_page(); s.pg.set_default_timeout(8000); s.pg.on("dialog", lambda d: d.accept())
        s.pg.on("pageerror", lambda e: s.errs.append(str(e)[:160])); s.pg.on("console", lambda m: s.console(m))
        s.pg.goto("file://" + os.path.abspath(PAGE)); s.ready()
    def console(s, m):
        # a page opened as a file asks for itself once in Chat and is refused, and no AI answers: also on 1.24.71
        if m.type == "error" and not any(x in m.text for x in ("CORS policy", "ERR_FAILED", "ERR_CONNECTION_REFUSED", "origin 'null'")): s.errs.append(m.text[:160])
    def ready(s): s.pg.wait_for_function("window.Lantern&&Lantern.order&&document.querySelector('main')"); s.wait(400)
    def wait(s, ms=70): s.pg.wait_for_timeout(ms)
    def ev(s, js, a=None): return s.pg.evaluate(js, a)
    def go(s, i, ms=350): s.ev("i=>{location.hash='';location.hash=i}", i); s.wait(ms)
    def key(s, *ks, w=40):
        for k in ks: s.pg.keyboard.press(k); s.wait(w)
    def ovs(s): return s.ev(OVS)
    def at(s): return s.ev(AT)
    def btn(s, text): return s.pg.locator("main button", has_text=text).first
    def help(s):
        # opened (a click: the Calculator takes Enter on the ? itself), three Tabs, and closed
        s.ev("()=>{var b=document.querySelector('.helpbtn');b.focus();b.click()}"); s.wait(); s.key("Tab", "Tab", "Tab", "Escape"); s.wait()
        return s.ovs()
    def shut(s):
        while s.ovs(): s.ev("()=>document.querySelectorAll('.guide-overlay').forEach(e=>e.remove())")

# each: (name, tile, what is done first, after the help is closed, the keys, what is looked at after each key)
VAL = "()=>{var a=document.activeElement;return [a.tagName,a.value===undefined?'':a.value,a.selectionStart===undefined?'':a.selectionStart]}"
PAGETEXT = "()=>document.querySelector('.page').innerText"
CELL = "()=>[document.querySelector('.cellname').textContent,document.querySelector('.fbar input').value,document.activeElement.className]"
def focus(sel): return lambda x: x.pg.locator(sel).first.focus()
def new(text): return lambda x: (x.btn(text).click(), x.wait(300))
def photo(x): x.btn("New").click(); x.wait(200); x.pg.locator(".ph-dialog button.primary").last.click(); x.wait(500)
def track(x):
    f = os.path.join(tempfile.mkdtemp(), "a.wav"); w = wave.open(f, "w"); w.setparams((1, 2, 8000, 0, "NONE", "")); w.writeframes(b"".join(struct.pack("<h", int(900 * math.sin(i / 5))) for i in range(160000))); w.close()
    x.pg.locator("main input[type=file]").first.set_input_files(f); x.wait(1300); x.ev("()=>{var D=Lantern.DP;D.queue=[D.lib[0].id];D.qpos=0;D.__n=0;D.audio={paused:true,currentTime:0,play:function(){D.__n++;this.paused=false;return Promise.resolve()},pause:function(){D.__n+=10;this.paused=true}}}")
def clip(x): x.btn("Empty project").click(); x.wait(700)
VIDEO = "()=>{var a=[...document.querySelectorAll('main .on,main .sel,main [aria-pressed=true]')].map(e=>(e.getAttribute('aria-label')||e.title||e.textContent).slice(0,24));var s=document.querySelector('main [class*=status]');return [a,s?s.textContent.slice(0,60):'']}"
LINES = "()=>{var t=document.activeElement;return [t.tagName,t.value]}"
USES = [
  ("Writer: typing", "writer", new("New document"), focus(".page"), ["a", "b", " ", "c", "Enter", "d", "Shift+Enter", "e", "ArrowLeft", "x", "Backspace", "Home", "y", "Control+b", "z", "Control+z", "Escape", "End", "!"], PAGETEXT),
  ("Sheets: cells", "sheet", new("New sheet"), focus(".gridwrap"), ["5", "Enter", "7", "Tab", "ArrowUp", "ArrowDown", "=", "A", "1", "+", "2", "Enter", "ArrowLeft", "9", "9", "Escape", "ArrowUp", "ArrowUp", "F2", "3", "Enter", "ArrowUp", "Delete", "Control+z", "Shift+ArrowDown", "Escape", "ArrowRight", "x", "Shift+Tab", "ArrowDown", "Control+Home"], CELL),
  ("Calculator: a sum", "calc", None, None, ["7", "*", "6", "Enter", "+", "1", "Backspace", "2", "=", "Escape", "s", "q", "r", "t", "(", "9", ")", "Enter", "Delete", "1", ".", "5"], "()=>document.querySelector('main').innerText.split('sin')[0]"),
  ("Slides: presenting", "slides", new("Use"), lambda x: (x.btn("Present").click(), x.wait(300)), ["ArrowRight", "ArrowRight", "ArrowLeft", " ", "PageUp", "PageDown", "Backspace", "Enter", "ArrowLeft", "Escape"], "()=>{var p=document.querySelector('.present');return p?p.textContent.slice(0,40):'not presenting'}"),
  ("Slides: writing a title", "slides", new("New deck"), focus(".st"), ["End", "a", " ", "b", "Backspace", "c", "Tab", "d", "Enter", "e"], "()=>[document.querySelector('.st').innerText,document.querySelector('.sb').innerText]"),
  ("Draw: Select", "draw", None, lambda x: (x.btn("Select").click(), x.wait(200)), ["ArrowRight", "Tab", "Escape", "Shift+Tab", "Escape", "ArrowLeft"], "()=>[...document.querySelectorAll('main button.primary')].map(b=>b.textContent).join()"),
  ("Photo: tools", "photo", photo, None, ["b", "e", "v", "m", "l", "w", "c", "i", "g", "t", "v", "h", "z", "v", "Control+a", "Escape", "Control+d", "x", "d", "Control+z", "["], "()=>{var o=document.querySelector('main [class*=opt]');return [...document.querySelectorAll('main button.on,main [aria-pressed=true],main .sel')].map(e=>(e.getAttribute('aria-label')||e.title||e.textContent).slice(0,22)).join()+'|'+(o?o.textContent.slice(0,40):'')}"),
  ("Deckplate: Space plays", "deckplate", track, lambda x: x.ev("()=>document.activeElement.blur()"), [" ", " ", "ArrowDown", " "], "()=>Lantern.DP.__n"),
  ("Video: keys", "video", clip, lambda x: x.ev("()=>document.activeElement.blur()"), ["v", "c", "b", "n", "v", "s", "s", "Home", "ArrowRight", "ArrowLeft", "End", "m", "i", "o", " ", " ", "Escape", "=", "-", "j", "k", "l", "k"], VIDEO),
  ("Code Lab: the editor", "codelab", None, lambda x: (x.pg.locator(".cl-ta").fill("if x\ny"), x.pg.locator(".cl-ta").focus(), x.key("Control+Home")), ["Tab", "Tab", "Shift+Tab", "End", "Enter", "a", "Control+/", "Control+/", "Control+z", "Control+a", "Tab", "Shift+Tab", "Control+End", "b", " "], LINES),
  ("Code Lab: Find", "codelab", None, lambda x: (x.pg.locator(".cl-ta").fill("aa b aa"), x.pg.locator(".cl-ta").focus()), ["Control+f", "b", "Enter", "Escape", "End", "c"], VAL),
  ("Turtle Code: the program", "code", None, lambda x: (x.pg.locator("main textarea").first.fill(""), x.pg.locator("main textarea").first.focus()), ["f", "d", " ", "5", "Control+Enter", "Enter", "r", "t", " ", "9", "Tab"], VAL),
  ("Chat: the message", "chat", None, focus("[aria-label=Message]"), ["h", "i", " ", "Shift+Enter", "y", "ArrowLeft", "o", "Home", "End", "Backspace", "Escape"], VAL),
  ("Chat: Enter sends", "chat", None, lambda x: (x.pg.fill("[aria-label=Message]", "hello there"), x.pg.focus("[aria-label=Message]")), ["Enter"], "()=>[document.querySelector('[aria-label=Message]').value,document.querySelector('main').innerText.split('hello there').length]"),
  ("Flashcards: studying", "cards", lambda x: (x.btn("Use").click(), x.wait(300), [x.pg.locator("main button", has_text=t).first.click() for t in ["Study"] if x.pg.locator("main button", has_text=t).count()], x.wait(200)), lambda x: x.ev("()=>{var b=[...document.querySelectorAll('main button')].filter(b=>/show|flip|answer/i.test(b.textContent))[0];if(b)b.focus()}"), [" ", "Tab", "Shift+Tab", "Tab", "ArrowRight", "Escape"], "()=>[document.activeElement.textContent.slice(0,20),[...document.querySelectorAll('main button')].map(b=>b.textContent.slice(0,14)).join()]"),
  ("Flashcards: a new deck", "cards", None, focus("main input"), ["B", "i", "r", "d", "Enter"], VAL),
  ("Drill: an answer", "drill", None, focus("[aria-label='Your answer']"), ["1", "2", "Backspace", "3", "Home", "4"], VAL),
  ("Typing: a lesson", "typing", None, focus("main input"), ["a", "s", "Backspace", "d", "Escape"], "()=>document.activeElement.getAttribute('aria-label')"),
  ("Planner: a day", "planner", None, focus("main button.day:not(.pad)"), ["Enter", "Tab", " "], AT),
  ("Convert: an amount", "convert", None, focus("main input[type=number]"), ["Control+a", "3", ".", "5", "ArrowUp", "ArrowDown", "Backspace", "Tab"], VAL),
  ("Search: a word", "search", None, focus("main input"), ["s", "o", "i", "l", "Backspace", "Home", "x"], VAL),
  ("Ask (Assist): a question", "assist", None, focus("main textarea,main input"), ["h", "o", "w", " ", "Backspace", "End"], VAL),
  ("Tile Maker: the box", "madetiles", None, focus("#mt-src"), ["<", "p", ">", "Enter", " ", "a", "Tab"], "()=>[document.querySelector('#mt-src').value]"),
  ("Compose: its words on the page", "compose", None, lambda x: (x.pg.locator(".lc-card").first.focus()), ["Tab", "Shift+Tab", "Enter"], "()=>document.querySelector('main').innerText.length>200"),
]

def uses(p):
    was = {} if RECORD else json.load(open(WAS, encoding="utf-8")); got = {}; total = 0; x = L(p)
    for name, tile, first, after, keys, look in USES:
        x.go(tile, 450); x.errs.clear(); out = []
        try:
            if first: first(x)
            left = x.help()
            if after: after(x)
            x.wait(60)
            for k in keys: x.key(k, w=55); out.append([k, x.ev(look)])
        except Exception as e: out.append(["stopped", str(e)[:160]]); left = -1
        got[name] = out; total += len(out); x.shut()
        if RECORD: print(name, left, x.errs, json.dumps(out, ensure_ascii=False)[:600]); continue
        bad = [(a, b) for a, b in zip(out, was[name]) if a != b]
        ok("[as on 1.24.71] %s: %d keys" % (name, len(out)), not bad and len(out) == len(was[name]) and left == 0 and not x.errs, [left, x.errs, bad[:2]])
    x.b.close()
    if RECORD: json.dump(got, open(WAS, "w", encoding="utf-8"), ensure_ascii=False, indent=0); print(total, "key uses written")
    else: print("     %d key uses compared" % total)

def hold(x, key, times):
    for i in range(times): x.pg.keyboard.down(key); x.wait(40)
    x.pg.keyboard.up(key); x.wait()

def dialogs(p):
    x = L(p); ids = x.ev("()=>Lantern.order.filter(i=>Lantern.guide.has(i))"); bad = []; tabs = 0
    for i in ids:
        x.go(i, 250); x.ev("()=>{var b=document.querySelector('.helpbtn');b.focus();b.click()}"); x.wait()
        if not x.ev(IN): bad.append([i, "not in"])
        for k in ["Tab"] * 6 + ["Shift+Tab"] * 8:
            x.key(k, w=0); tabs += 1
            if not x.ev(IN): bad.append([i, k])
        x.key("Escape"); x.wait()
        if x.ovs() or (i != "calc" and not x.at().startswith("BUTTON:Help and tutorial")): bad.append([i, "after Esc", x.at()])   # the Calculator takes the caret itself, as on 1.24.71
    ok("%d help pages: the caret goes in, stays in over %d Tabs, and comes back" % (len(ids), tabs), not bad, bad[:5])
    x.go("health"); x.ev("()=>{var b=document.createElement('button');b.id='op';document.querySelector('main').prepend(b);}"); bad = []; tabs = 0
    keys = x.ev("()=>Lantern.mathLessons.list().map(l=>l.key).filter((k,i)=>i%7==0||/data-lesson/.test(Lantern.mathLessons.get(k).html)).slice(0,60)")
    for k in keys:
        x.pg.focus("#op"); x.ev("k=>Lantern.mathLessons.open(k)", k); x.wait(30)
        for d in ["Tab"] * 7 + ["Shift+Tab"] * 9:
            x.key(d, w=0); tabs += 1
            if not x.ev(IN): bad.append([k, d])
        x.key("Escape", w=30)
        if x.ovs() or x.ev("()=>document.activeElement.id") != "op": bad.append([k, x.at()])
    ok("%d lessons: the same over %d Tabs" % (len(keys), tabs), len(keys) == 60 and not bad, bad[:5])
    x.ev("()=>{[['z1','z2'],['z2','z3'],['z3','z1']].forEach(a=>Lantern.mathLessons.add(a[0],a[0].toUpperCase(),\"<p>x <span class='lessonlink' data-lesson='\"+a[1]+\"'>to \"+a[1]+\"</span></p>\"))}")
    for key in ("Enter", " "):
        x.pg.focus("#op"); x.ev("()=>Lantern.mathLessons.open('z1')"); x.wait(); x.key("Tab", "Tab", key); x.wait(); x.key("Tab", "Tab", key); x.wait(); r = [x.ovs()]
        for i in range(3): x.key("Escape"); x.wait(); r += [x.ovs(), x.ev(AT)]
        ok("three deep by %r: each Esc closes one and gives the caret back to its word" % key, r == [3, 2, "SPAN:to z3", 1, "SPAN:to z2", 0, "BUTTON:"], r)
    x.pg.focus("#op"); x.ev("()=>Lantern.mathLessons.open('geo_perim')"); x.wait(); x.pg.locator(".guide-head button", has_text="Notes").focus(); x.key("Enter"); x.wait(150)
    a = x.at(); x.pg.focus(".ln-note"); x.pg.keyboard.type("my note"); x.key("Enter", "b", " ", "c"); v = x.pg.input_value(".ln-note"); x.key("Escape"); x.wait()
    ok("Notes in a lesson: opened by Enter, its box takes Enter and Space, Esc closes the lesson", a.startswith("SECTION:Your notes") and v == "my note\nb c" and not x.ovs() and x.ev("()=>document.activeElement.id") == "op", [a, v, x.at()])
    x.ev("()=>{window.__p=0;window.print=()=>{__p++};Lantern.mathLessons.open('geo_perim')}"); x.wait(); x.pg.locator(".guide-head button", has_text="Print").focus(); x.key("Enter"); x.key(" ")
    ok("Print in a lesson by Enter and by Space", x.ev("()=>__p") == 2); x.shut()
    x.go("sheet"); x.ev("()=>{var b=document.querySelector('.helpbtn');b.focus();b.click()}"); x.wait(); x.key("Tab"); r = []
    for k in ("ArrowDown", "PageDown", " ", "End", "Home"): x.key(k); x.wait(330); r.append(x.ev("()=>document.querySelector('.guide-body').scrollTop"))
    x.key("Control+a"); s = x.ev("()=>String(getSelection()).length"); x.shut()
    ok("a long help page is scrolled by the keys, and its text can be selected", 0 < r[0] < r[1] < r[2] < r[3] and r[4] == 0 and s > 2000, [r, s])
    x.go("chem"); x.pg.locator(".ptcell").nth(5).focus(); x.key("Enter"); x.wait(); a = x.ev(IN); x.key("Shift+Tab", "Enter"); x.wait(); r = [x.ovs()]; x.key("Escape"); x.wait(); r.append(x.ovs()); x.key("Escape"); x.wait(); r += [x.ovs(), x.at()]
    ok("Chemistry: an element's card, the lesson from it, and back to the element", a and r == [2, 1, 0, "BUTTON:Carbon"], [a, r])
    x.go("calc"); x.btn("f(x)").click(); x.wait(); a = x.at(); x.ev("()=>Lantern.mathLessons.open('geo_perim')"); x.wait(); x.key("Escape"); x.wait(); r = [x.ovs(), x.at() == a]; x.key("Escape"); x.wait(); x.key("7", "+", "1", "Enter"); r += [x.ovs(), x.ev("()=>/7\\+1 =\\s*8/.test(document.querySelector('main').innerText)")]
    ok("a lesson over the Calculator's own function list: one Esc each, and the Calculator has its keys again", r == [1, True, 0, True], r)
    # the findings
    x.go("health"); x.ev("()=>Lantern.mathLessons.open('z1')"); x.wait(); x.key("Tab", "Tab"); hold(x, "Enter", 4); a = x.ovs(); x.shut()
    known("A", "Enter held on a word a little too long: the lesson opens and shuts again (%d open)" % a, a == 2)
    x.ev("()=>Lantern.mathLessons.open('geo_perim')"); x.wait(); x.ev("()=>{window.__r=Lantern.resources;Lantern.resources=Object.assign({},__r||{},{conflict:()=>({why:'x'}),asideFor:()=>'',dismissed:()=>false});dispatchEvent(new Event('lantern:llm'))}"); x.wait(150); x.key("Tab"); a = x.at(); x.ev("()=>{Lantern.resources=__r;dispatchEvent(new Event('lantern:llm'))}"); x.shut()
    known("B", "the graphics-card card comes up over a lesson: Tab in it goes to %s" % a, a == "BUTTON:Keep both running")
    x.ev("()=>Lantern.lessonNotes.put('geo_perim',{note:'n1'})"); x.go("cards"); x.ev("()=>{document.querySelector('details.ln-saved').open=true}"); x.pg.focus(".ln-open"); x.key("Enter"); x.wait(); x.pg.locator(".guide-head button", has_text="Notes").click(); x.pg.locator(".ln-note").fill("n2"); x.wait(100); x.key("Escape"); x.wait(); a = x.at()
    known("C", "the list behind was drawn again (Saved lessons, a note written): the caret is on %s" % a.split(":")[0], not a.startswith("BODY"))
    x.go("photo", 400); photo(x); x.ev("()=>{var b=document.querySelector('.helpbtn');b.focus();b.click()}"); x.wait(); b = x.ev("()=>{var b=document.querySelector('.guide-body');b.focus();return b.scrollTop}"); x.key("ArrowDown"); x.wait(300); a = x.ev("()=>document.querySelector('.guide-body').scrollTop"); x.ev("()=>document.querySelector('.guide-head button').focus()"); x.key(" "); x.wait()
    known("D", "Photo with a picture open: its help page is not scrolled by the arrow (%s to %s), nor closed by Space on Close (%d open)" % (b, a, x.ovs()), a > b and not x.ovs()); x.shut()
    x.go("calc"); x.pg.focus(".helpbtn"); x.key("Enter"); x.wait(); a = x.ovs(); x.shut(); known("E", "the Calculator's ? by Enter: %d open" % a, a == 1)
    ok("no error on the page in part 2", not x.errs, x.errs[:4]); x.b.close()

TALLY = "()=>{var c=document.getElementById('ml-count');return c?c.textContent:''}"
def maths(p):
    for w in (360, 1100):
        x = L(p, w, 740); x.go("mathlearn"); bad = []; levels = x.ev("()=>Lantern.mathPath.levels.map(l=>l.keys.length)")
        for i, m in enumerate(levels):
            x.pg.focus("[aria-label='Math level']")
            if i: x.key("ArrowDown")
            r = [x.ev("()=>document.activeElement.value")]; x.key("Tab")
            x.pg.locator(".list input[type=checkbox]").first.focus(); x.key(" "); r += [x.ev(TALLY), x.ev("()=>document.activeElement.type")]
            x.key("Tab"); t = x.at(); x.key("Enter"); x.wait(); r.append(x.ovs()); x.key("Escape"); x.wait(); r += [x.ovs(), x.at() == t]; x.key("Shift+Tab", " "); r += [x.ev(TALLY), x.ev("()=>document.documentElement.scrollWidth<=innerWidth")]
            if r != [str(i), "1 of %d done in this level" % m, "checkbox", 1, 0, True, "0 of %d done in this level" % m, True]: bad.append([i, r])
        ok("Learn Math at %d: %d levels by the keyboard: open, tick, untick, the count" % (w, len(levels)), not bad and not x.errs, [bad[:3], x.errs]); x.b.close()
    x = L(p); bad = []
    for j in ["", "x", "null", "[1,2]", '"a"', "5", '{"a":', '{"num_place":{"x":1}}', "-1", "99", "1.5", "1e999"]:
        for k in ("mathlevel", "mathdone"):
            x.errs.clear(); x.ev("([k,j])=>{localStorage.clear();localStorage.setItem('lantern.'+k,j)}", [k, j]); x.pg.reload(); x.ready(); x.go("mathlearn", 150)
            x.ev("()=>{var c=document.querySelectorAll('.list input');if(c.length)c[c.length-1].click()}"); c = x.ev(TALLY)
            if x.errs or not c.startswith("2 of" if "{\"num" in j and k == "mathdone" else "1 of"): bad.append([k, j, c, x.errs])
    ok("Learn Math with 24 bad stored values", not bad, bad[:3]); x.b.close()

def document(p):
    x = L(p); x.go("writer"); x.btn("New document").click(); x.wait(300); x.pg.focus(".page"); x.pg.keyboard.type("Hello ")
    x.ev("()=>document.execCommand('insertHTML',false,\"<span class='lessonlink' data-lesson='geo_perim'>to perimeter</span> end\")"); x.pg.focus(".helpbtn"); x.key("Tab", "Shift+Tab"); x.pg.focus(".page")
    x.ev("()=>{var s=document.querySelector('.page [data-lesson]'),r=document.createRange();r.setStart(s.firstChild,2);r.collapse(true);var g=getSelection();g.removeAllRanges();g.addRange(r)}"); x.key(" ", "Enter"); x.wait(1000)
    DOCS = "()=>Object.keys(localStorage).filter(k=>/doc/i.test(k)).map(k=>localStorage[k]).join()"; s = x.ev(DOCS)
    ok("Writer: a word of a person's own text that could open a lesson is text: Space and Enter write, nothing opens, nothing is added to what is saved", not x.ovs() and "perimeter" in s and "data-lesson" in s and "tabindex" not in s and "role=" not in s, s[:400])
    x.pg.reload(); x.ready(); x.go("writer"); x.pg.locator("main .item .grow").first.click(); x.wait(300); x.pg.focus(".helpbtn"); x.key("Tab"); h = x.pg.locator(".page").first.inner_html()
    ok("...also when it is opened again", "data-lesson" in h and "tabindex" not in h and "role=" not in h, h[:300])
    x.go("health"); x.ev("()=>{Lantern.mathLessons.open('num_place')}"); x.wait(); x.ev("()=>getSelection().selectAllChildren(document.querySelector('.guide-body'))"); x.key("Control+c", "Escape"); x.go("writer"); x.btn("New document").click(); x.wait(300); x.pg.focus(".page"); x.key("Control+v"); x.wait(1000); s = x.ev(DOCS)
    ok("...and a lesson copied into a document carries no button into it", len(s) > 700 and "tabindex" not in s and "role=" not in s, s[:300])
    x.go("help"); t = x.ev("()=>document.querySelector('main').textContent.replace(/\\s+/g,' ')")
    ok("About says its version, and no longer that nothing is sent anywhere", "This is Lantern " + x.ev("()=>Lantern.version") + "." in t and "nothing is sent anywhere" not in t)
    known("F", "About: a module made active in Forge can send out what is typed into it (it can reach every document)", "document" in t.split("or a module made active in Forge")[-1][:120])
    known("G", "About: work saves automatically, and one backup file is the copy (a Photo picture, a tile's code and Deckplate's music are not in it)", "Photo" in t)
    ok("no error on the page in part 4", not x.errs, x.errs[:4]); x.b.close()

with sync_playwright() as p:
    uses(p)
    if not RECORD: dialogs(p); maths(p); document(p)
if not RECORD:
    print("ALL REVIEW KEYS CHECKS PASS (%d)" % n if not fails else "%d OF %d REVIEW KEYS CHECKS FAIL" % (fails, n)); sys.exit(1 if fails else 0)
