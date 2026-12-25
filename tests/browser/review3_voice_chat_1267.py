# review3_voice_chat_1267.py -- the third review of Chat's Read aloud, Talk and Back and forth, of sound that never starts and of the
# line at the foot of the window, in a real browser: 30 of the reviewer's replies (what is handed to the voice is what jsdom gave, no
# number that the page does not show, the same bytes sent as without the four modules), Chromium's own stand-in microphone, a sound card that
# is not let run, the line at the foot in six tiles at 360 and 1280 pixels, and each module cut out.
# No model, no loudspeaker. KNOWN rows were wrong when written: counted, not failing; the number is the finding's in
# tests/fixtures/review3_1267_voice_chat/FINDINGS.md. The other rows: tests/review3_voice_chat_1267.js.
# Usage: python3 tests/browser/review3_voice_chat_1267.py [Lantern_Office_Suite.html] [inner source]     SHOTS=<dir> keeps the pictures
import json, os, re, sys, tempfile, time
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PAGE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "Lantern_Office_Suite.html")
INNER = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(ROOT, "src", "lantern.inner.html")
DIR = os.path.join(ROOT, "tests", "fixtures", "review3_1267_voice_chat")
load = lambda f: json.load(open(os.path.join(DIR, f), encoding="utf8"))
IN = {r["id"]: r for r in load("replies.json")}; WORDS = load("words30.json"); KNOWN = load("known_browser.json")
for k, v in load("ruled_browser.json").items(): IN[k] = dict(IN[k], **v)   # what the two rulings of agent/orders/2026-12-24-voice-floor changed in these rows
TMP = tempfile.mkdtemp(prefix="review3_voice_"); SHOTS = os.environ.get("SHOTS") or TMP; CHROME = os.environ.get("CHROME"); LONG = 30000
n = fails = known = now = 0; names = set()
def row(name, right, info=""):
    global n, fails, known, now
    n += 1; f = KNOWN.get(name); info = info if isinstance(info, str) else json.dumps(info, ensure_ascii=False)
    if name in names: fails += 1; print("FAIL two rows named " + name)
    names.add(name)
    if right and f: now += 1; print("KNOWN NOW RIGHT (%s) %s" % (f, name), flush=True)
    elif right: print("PASS  " + name, flush=True)
    elif f: known += 1; print("KNOWN (%s) %s  %s" % (f, name, info[:200]), flush=True)
    else: fails += 1; print("FAIL  " + name + "  " + info[:700], flush=True)
def start(p, page=PAGE, size=(1280, 900), sound=True, before="", mic=True):
    args = (["--autoplay-policy=no-user-gesture-required"] if sound else []) + ["--use-fake-device-for-media-stream"] + (["--use-fake-ui-for-media-stream"] if mic else [])
    b = p.chromium.launch(args=args, **({"executable_path": CHROME} if CHROME else {}))
    g = b.new_context(viewport={"width": size[0], "height": size[1]}).new_page(); g.errs = []; g.on("pageerror", lambda e: g.errs.append(str(e)))
    g.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("file:", "blob:", "data:")) else r.abort())
    g.add_init_script("window.__tracks = []; if (navigator.mediaDevices) { const m = navigator.mediaDevices, f = m.getUserMedia.bind(m); m.getUserMedia = o => f(o).then(s => { s.getTracks().forEach(t => __tracks.push(t)); return s; }); } window.__live = () => __tracks.filter(t => t.readyState === 'live').length;" + before)
    g.goto("file://" + page); g.wait_for_function("window.Lantern && document.querySelectorAll('.tile').length > 20", timeout=120000); g.evaluate(DRIVE); return b, g
DRIVE = """() => { const L = Lantern, Q = window.__q = {queue: [], says: [], sent: [], delay: 0}; L.store.set('assist.endpoint', 'http://127.0.0.1:11434/v1/chat/completions'); L.store.set('ai.mode', 'server');
 const w = ms => new Promise(r => setTimeout(r, ms)), log = () => document.querySelector('[aria-label="Conversation"]');
 window.fetch = (u, o) => { Q.sent.push([String(u), o.method, JSON.stringify(o.headers), o.body].join('\\n')); const r = Q.queue.length > 1 ? Q.queue.shift() : Q.queue[0]; return w(Q.delay).then(() => ({ok: true, status: 200, json: () => Promise.resolve({choices: [{message: {content: r && r.text || r}, finish_reason: r && r.finish || 'stop'}]})})); };
 const say = L.voice && L.voice.say; if (say) L.voice.say = (t, o) => { Q.says.push(t); return Q.mute ? {done: Promise.resolve(true), error: null, unread: null, stop() {}} : say(t, o); };
 const SHEET = {title: "Shopping", rows: [["Item", "Qty", "Price", "Cost"], ["Bread", 2, 1.5], ["Rice", 5, 0.8], ["Beans", 3, 1.2], ["Oil", 1, 4]]};
 window.__chat = async () => { if (!log()) { location.hash = 'chat'; while (!log()) await w(5); await w(20); } };
 window.__fresh = async () => { location.hash = 'home'; while (log()) await w(5); L.CHAT._.ui.msgs = []; await __chat(); };
 window.__press = t => { const b = [...document.querySelectorAll('button')].filter(b => b.textContent === t).pop(); if (b) b.click(); return !!b; };
 window.__has = t => [...document.querySelectorAll('button')].filter(b => b.textContent === t).length;
 window.__last = () => { const p = [...document.querySelectorAll('[aria-label="Conversation"] p.vc-note')]; return p.length ? p[p.length - 1].textContent : ''; };
 window.__tick = () => document.querySelector('[aria-label="Back and forth"]');
 window.__ask = async (r) => { if (!r.follows) await __fresh(); if (r.open) L.aiDoors.stand('sheet', L.aiDoors.get('sheet').fromSpec(SHEET));
  const g = log(), had = g.children.length, k = Q.sent.length; Q.queue = r.a.slice(); document.querySelector('[aria-label="Message"]').value = r.q; __press('Send');
  await w(5); for (let i = 0, calm = 0; i < 6000 && calm < 5; i++) { calm = g.nextSibling.textContent === '' ? calm + 1 : 0; await w(5); } await w(10);
  const ns = [...g.children].slice(had + 1), b = ns.filter(x => x.className === 'vc-read')[0]; Q.says = []; if (b) b.click(); await w(5);
  return {words: Q.says.join('\\n'), seen: ns.filter(x => !/vc-/.test(x.className)).map(x => x.innerText).join('\\n'), sent: Q.sent.slice(k)}; }; }"""
def until(g, js, ms=LONG):
    try: g.wait_for_function(js, timeout=ms); return True
    except Exception: return False
nums = lambda t: re.findall(r"\d+(?:\.\d+)?", re.sub(r"(\d),(?=\d{3})", r"\1", t))
def cutfile(mods):
    t = open(INNER, encoding="utf8").read()
    for m in mods: a = t.index("// MODULE: " + m + " - START\n"); e = "// MODULE: " + m + " - END\n"; t = t[:a] + t[t.index(e) + len(e):]
    f = os.path.join(TMP, "cut_" + "_".join(mods) + ".html"); open(f, "w", encoding="utf8").write(t); return f
CHAT = ["VOICE_REPLY_SUMS", "VOICE_REPLY", "VOICE_HEARD", "VOICE_CHAT"]

def replies(p):
    sent = []
    for cut in (False, True):
        b, g = start(p, cutfile(CHAT) if cut else PAGE); g.evaluate("__q.mute = true")
        for i, k in enumerate(WORDS):
            o = g.evaluate("r => __ask(r)", IN[k])
            if cut: row("reply " + k + ": the same bytes are sent without the four modules", o["sent"] == sent[i], [len(o["sent"]), len(sent[i])]); continue
            sent.append(o["sent"]); r = IN[k]; bad = [m for m in r.get("must", []) if not any(z in o["words"] for z in m.split("|"))] + ["read: " + m for m in r.get("never", []) if m in o["words"]]
            row("reply " + k, not bad, [bad, o["words"]])
            row("  the words are those of the other test: " + k, o["words"] == WORDS[k], [o["words"], WORDS[k]])
            near = [float(x) for x in nums(o["seen"])]; row("  no number that the page does not show: " + k, not [x for x in nums(o["words"]) if not any(abs(y - float(x)) <= 0.00006 * abs(y) for y in near)], o["words"])
        row("no error on the page, " + ("without the four modules" if cut else "30 replies"), not g.errs, g.errs); b.close()

def microphone(p):
    b, g = start(p); g.evaluate("__chat()"); g.evaluate("__q.mute = true"); talk = lambda: g.evaluate("__press('Talk') || __press('Stop')"); live = lambda: g.evaluate("__live()")
    talk(); row("Talk: Chromium's stand-in microphone is on and the button says Stop", until(g, "__live() === 1", 8000) and g.evaluate("__has('Stop')") == 1)
    row("  Stop lets it go", (talk(), until(g, "__live() === 0", 4000))[1]); until(g, "__has('Talk') === 1")
    g.evaluate("__tick().click()"); until(g, "__live() === 1"); g.evaluate("__tick().click()"); row("Back and forth unticked: the microphone is off in the same moment", live() == 0, live())
    g.evaluate("__press('Talk')"); until(g, "__live() === 1"); g.evaluate("location.hash = 'home'"); row("Chat left: the microphone is off", until(g, "__live() === 0", 1000), live())
    g.evaluate("""async () => { for (let i = 0; i < 20; i++) { await __chat(); if (i % 2) __press('Talk'); else __tick().click(); await new Promise(r => setTimeout(r, i * 7)); location.hash = 'home'; await new Promise(r => setTimeout(r, 25)); } }"""); g.wait_for_timeout(500); row("in and out of Chat 20 times with the microphone starting: none stays on", live() == 0, [live(), g.evaluate("__tracks.length")])
    row("  and nothing was sent", g.evaluate("__q.sent.length") == 0); row("microphone: no error on the page", not g.errs, g.errs); b.close()
    b, g = start(p, mic=False); g.context.new_cdp_session(g).send("Browser.setPermission", {"permission": {"name": "microphone"}, "setting": "denied"}); g.evaluate("__chat()"); g.evaluate("__tick().click()"); ok = until(g, "!__tick().checked", 8000); row("a browser that will not give the microphone (this one answers \"Not supported\"): Back and forth is off, with that reason", ok and re.search("not allowed|could not be used: Not supported", g.evaluate("__last()")) and g.evaluate("__live()") == 0, g.evaluate("__last()")); b.close()

# a sound card that is never let run: Chromium's own, suspended as it is made, and resume that does nothing (as where a page may not start sound, or a call interrupts it)
STILL = "{ const A = window.AudioContext; window.AudioContext = class extends A { constructor(o) { super(o); super.suspend(); } resume() { return new Promise(() => {}); } }; }"
def silence(p):
    b, g = start(p, before=STILL); t = time.time(); r = g.evaluate("""async () => { const h = Lantern.voice.say('Give 5 mL.'); return [await Promise.race([h.done, new Promise(r => setTimeout(() => r('nothing'), 12000))]), h.error && h.error.message]; }"""); t = time.time() - t
    row("the sound card is not let run: say gives up in about five seconds, with the reason", r[0] is False and "sound did not start" in (r[1] or "") and 3 < t < 10, [r, t])
    r = g.evaluate("""async () => { const u = new SpeechSynthesisUtterance('Give 5 mL.'), l = []; return await new Promise(ok => { u.onend = () => ok('end'); u.onerror = e => ok(e.error); speechSynthesis.speak(u); setTimeout(() => ok('nothing'), 12000); }); }"""); row("  the lent voice too, and the line at the foot says why", r == "synthesis-failed" and "sound did not start" in g.evaluate("(document.querySelector('.lv-note') || {}).textContent || ''"), r)
    g.evaluate("__chat()"); g.evaluate("__press('Talk')"); until(g, "__live() === 1"); g.wait_for_timeout(11000); row("Talk while the sound card does not run: the microphone is let go after the 8 seconds it waits for a word", g.evaluate("__live()") == 0, "on after 11 seconds; " + g.evaluate("document.querySelector('[aria-label=Conversation]').nextSibling.textContent") + " The button says " + ("Stop" if g.evaluate("__has('Stop')") else "Talk"))
    g.mouse.click(700, 5); g.evaluate("__press('Stop')"); g.wait_for_timeout(300); row("  Stop lets it go when the sound card stands still", g.evaluate("__live()") == 0); row("no sound: no error on the page", not g.errs, g.errs); b.close()

SAY = "3 words or signs could not be read aloud (the first: \u201c\u041f\u0435\u0439\u0442\u0435\u201d)."
OVER = """() => { const l = document.querySelector('.lv-note'); if (!l) return {there: false}; const r = l.getBoundingClientRect(), out = [];
 for (const e of document.querySelectorAll('button,a,input,select,textarea,label,summary,[role=button],[contenteditable]')) { if (l.contains(e) || e.matches('.page,[contenteditable]') ) continue; const c = e.getBoundingClientRect(); if (!c.width || !c.height || c.bottom <= 0 || c.top >= innerHeight || c.right <= 0 || c.left >= innerWidth) continue; const st = getComputedStyle(e); if (st.visibility === 'hidden') continue;
  const x = Math.min(c.right, r.right) - Math.max(c.left, r.left), y = Math.min(c.bottom, r.bottom) - Math.max(c.top, r.top); if (x > 1 && y > 1) { const px = (Math.max(c.left, r.left) + Math.min(c.right, r.right)) / 2, py = (Math.max(c.top, r.top) + Math.min(c.bottom, r.bottom)) / 2; if (l.contains(document.elementFromPoint(px, py))) out.push((e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30)); } }
 return {there: true, top: Math.round(r.top), bottom: Math.round(r.bottom), width: Math.round(r.width), high: innerHeight, covers: out}; }"""
TILES = ["chat", "writer", "sheet", "calc", "literacy", "voice"]
def foot(p):
    for wide in (360, 1280):
        b, g = start(p, size=(wide, 640 if wide == 360 else 800))
        for t in TILES:
            g.evaluate("h => { location.hash = h; }", t); g.wait_for_timeout(500)
            if t == "writer": g.evaluate("() => { const D = Lantern.writerDocs; D.open(D.create('A letter', '<p>' + 'The water is boiled and left to cool. '.repeat(60) + '</p>')); }"); g.wait_for_timeout(500); g.evaluate("__press('Read aloud')"); g.wait_for_timeout(100)
            if t == "chat": g.evaluate("r => __ask(r)", IN["x67 a long reply"]); g.wait_for_timeout(100); g.evaluate("Lantern.voice.stop()"); g.wait_for_timeout(100)
            bad = []
            for where in (0, 0.5, 1):
                g.evaluate("f => { scrollTo(0, f * document.documentElement.scrollHeight); }", where); g.evaluate("t => Lantern.voiceNote.show(t)", SAY); g.wait_for_timeout(700); o = g.evaluate(OVER)
                if not o["there"] or o["covers"] or o["bottom"] > o["high"] + 1 or o["top"] < -1: bad.append([where, o])
                if where == 1: g.screenshot(path=os.path.join(SHOTS, "foot_%d_%s.png" % (wide, t)))
                if where == 0: g.evaluate("scrollBy(0, 140)"); g.wait_for_timeout(700); o = g.evaluate(OVER); bad += [["scrolled under it", o]] if o["covers"] else []
            row("the line at the foot, %d px, %s: seen whole and over no control, at the top, the middle and the end of the page" % (wide, t), not bad, bad)
            g.evaluate("document.querySelector('.lv-note').click()"); a = g.evaluate("!document.querySelector('.lv-note')"); g.evaluate("t => Lantern.voiceNote.show(t)", SAY); g.evaluate("location.hash = 'home'"); g.wait_for_timeout(150); c = g.evaluate("!document.querySelector('.lv-note')"); row("  gone at a tap, and when the tile is left: %d px, %s" % (wide, t), a and c, [a, c])
        if wide == 360:
            g.evaluate("t => Lantern.voiceNote.show(t)", SAY); g.wait_for_timeout(11000); a = g.evaluate("!!document.querySelector('.lv-note')"); g.wait_for_timeout(1600); c = g.evaluate("!!document.querySelector('.lv-note')"); row("  there after 11 seconds, gone after 12 and a half", a and not c, [a, c])
        g.evaluate("r => __ask(r)", IN["w15 a dose with a slash"]); g.evaluate("Lantern.voice.stop()"); g.evaluate("t => Lantern.voiceNote.show(t)", SAY); g.wait_for_timeout(700)
        c = g.evaluate("""() => { const l = document.querySelector('.lv-note').getBoundingClientRect(), p = [...document.querySelectorAll('[aria-label="Conversation"] p')].filter(x => /Check it before/.test(x.textContent)).pop().getBoundingClientRect(); return Math.round(Math.min(l.bottom, p.bottom) - Math.max(l.top, p.top)); }"""); row("  a short reply at %d px: the line does not lie over Lantern's own warning" % wide, c <= 1, "%d px of it are covered" % c)
        row("the line at the foot, %d px: no error on the page" % wide, not g.errs, g.errs); b.close()

def cuts(p):
    for m in ["VOICE_REPLY", "VOICE_REPLY_SUMS", "RES_REPLY", "VOICE_CHAT", "VOICE_HEARD", "RES_PLAY", "VOICE_STANDIN", "VOICE_NOTE", "WRITER_SPEAK"]:
        b, g = start(p, cutfile([m])); g.evaluate("__q.mute = true"); o = g.evaluate("r => __ask(r)", IN["m3 three steps"]); w = o["words"]
        row(m + " cut out: the page loads, Chat answers, no error, and no number is read that is not on the page", not g.errs and "Buy 6 bags" in o["seen"] and not [x for x in nums(w) if x not in nums(o["seen"])] and "{result" not in w and bool(w) == (m != "VOICE_CHAT"), [g.errs, w]); b.close()

with sync_playwright() as p:
    t0 = time.time()
    for f in (replies, microphone, silence, foot, cuts):
        if os.environ.get("ONLY", f.__name__) != f.__name__: continue
        try: f(p)
        except Exception as e: row("the part " + f.__name__ + " ran to its end", False, str(e))
        print("%s: %d s" % (f.__name__, time.time() - t0), flush=True)
print("%d rows: %d right (%d known and now right), %d known, %d fail" % (n, n - known - fails, now, known, fails))
if not fails: print("ALL REVIEW3 VOICE CHAT 1267 CHECKS PASS")
sys.exit(1 if fails else 0)
