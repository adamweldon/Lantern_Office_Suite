# review2_voice_chat_1267.py -- the second review of Talk, Back and forth, Read aloud and the lent voice, in a real browser: what the
# page shows held against what is handed to the voice, the microphone (a stream made in the page; the ear's own answer stood in
# for where a row is about what Chat does with a sentence), sound that the browser will not start, what each tile shows when a text
# is refused, the line at the foot on a narrow screen, and the eight modules cut out. The other rows: tests/review2_voice_chat_1267.js.
# No live microphone, no loudspeaker, no model, no screen reader. KNOWN rows were wrong when written: counted, not failing; the
# number is the finding's in tests/fixtures/review2_1267_voice_chat/FINDINGS.md.
# Usage: python3 tests/browser/review2_voice_chat_1267.py [Lantern_Office_Suite.html] [inner source]
import json, os, re, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PAGE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "Lantern_Office_Suite.html")
INNER = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(ROOT, "src", "lantern.inner.html")
IN = json.load(open(os.path.join(ROOT, "tests", "fixtures", "review2_1267_voice_chat", "replies.json"), encoding="utf8"))
OUT = tempfile.mkdtemp(prefix="review2_voice_"); n = fails = known = now = 0; CHROME = os.environ.get("CHROME"); LONG = 30000
def row(name, right, finding=0, info=""):
    global n, fails, known, now
    n += 1; right = bool(right)
    if right and finding: now += 1; print("KNOWN NOW RIGHT (%d) %s" % (finding, name), flush=True)
    elif right: print("PASS  " + name, flush=True)
    elif finding: known += 1; print("KNOWN (%d) %s  %s" % (finding, name, str(info)[:220]), flush=True)
    else: fails += 1; print("FAIL  " + name + "  " + str(info)[:600], flush=True)
def start(p, page=PAGE, size=(1280, 900), sound=True, before=""):
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"] if sound else [], **({"executable_path": CHROME} if CHROME else {}))
    g = b.new_context(viewport={"width": size[0], "height": size[1]}).new_page(); g.errs = []; g.on("pageerror", lambda e: g.errs.append(str(e)))
    g.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("file:", "blob:", "data:")) else r.abort())
    if before: g.add_init_script(before)
    g.goto("file://" + page); g.wait_for_function("window.Lantern && document.querySelectorAll('.tile').length > 20", timeout=120000); return b, g
DRIVE = """() => { const L = Lantern, Q = window.__q = {queue: [], says: [], asked: 0}; L.store.set('assist.endpoint', 'http://127.0.0.1:11434/v1/chat/completions'); L.store.set('ai.mode', 'server');
 window.fetch = () => { Q.asked++; const r = Q.queue.length > 1 ? Q.queue.shift() : Q.queue[0]; return r && r.fail ? Promise.reject(new Error(r.fail)) : Promise.resolve({ok: true, status: 200, json: () => Promise.resolve({choices: [{message: {content: r}}]})}); };
 const say = L.voice && L.voice.say; if (say) L.voice.say = (t, o) => { Q.says.push(t); return Q.mute ? {done: Promise.resolve(true), error: null, unread: null, stop() {}} : say(t, o); };
 const w = ms => new Promise(r => setTimeout(r, ms)), log = () => document.querySelector('[aria-label="Conversation"]');
 const SHEET = {title: "Shopping", rows: [["Item", "Qty", "Price", "Cost"], ["Bread", 2, 1.5], ["Rice", 5, 0.8], ["Beans", 3, 1.2], ["Oil", 1, 4]]}, FILM = {name: "Harvest", fps: 30, clips: [{name: "street.mp4", len: 8}, {name: "garden.mp4", len: 6, from: 2}]};
 window.__chat = async () => { if (!log()) { location.hash = 'chat'; while (!log()) await w(5); await w(20); } };
 window.__ask = async (r, fresh) => { if (fresh) { location.hash = 'home'; await w(20); } await __chat();
  const D = L.aiDoors; if (r.open === 'sheet') D.stand('sheet', D.get('sheet').fromSpec(SHEET)); if (r.open === 'film') D.stand('video', D.get('video').fromSpec(FILM));
  const g = log(), had = g.children.length; Q.queue = r.replies.slice(); document.querySelector('[aria-label="Message"]').value = r.q; [...document.querySelectorAll('button')].filter(b => b.textContent === 'Send')[0].click();
  await w(5); for (let i = 0, calm = 0; i < 6000 && calm < 5; i++) { calm = g.nextSibling.textContent === '' ? calm + 1 : 0; await w(5); } await w(10);
  const ns = [...g.children].slice(had + 1), b = ns.filter(x => x.className === 'vc-read')[0]; Q.says = []; if (b) b.click(); await w(5); return {words: Q.says.join('\\n'), seen: ns.filter(x => !/vc-/.test(x.className)).map(x => x.innerText).join('\\n'), button: !!b}; }; }"""
MIC = """() => { const M = window.__mic = {tracks: [], buf: null};
 Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {configurable: true, value: async () => { const A = M.ctx = M.ctx || new AudioContext(), d = A.createMediaStreamDestination(), z = A.createGain(), o = A.createOscillator(); z.gain.value = 0; o.connect(z); z.connect(d); o.start();
  if (M.buf) { const b = A.createBuffer(1, M.buf.length, 48000); b.getChannelData(0).set(M.buf); const s = A.createBufferSource(); s.buffer = b; s.connect(d); s.start(A.currentTime + 0.4); } d.stream.getTracks().forEach(t => M.tracks.push(t)); return d.stream; }});
 window.__live = () => M.tracks.filter(t => t.readyState === 'live').length; window.__speak = t => { M.buf = Lantern.voice.clip(t, {voice: 'Warden', hz: 48000}).samples; };
 const V = Lantern.voice, old = V.listen; window.__ear = null; V.listen = o => { const h = old(o); h.done = h.done.then(r => { if (r.spoke && window.__ear) { r.text = __ear; r.words = __ear.split(' ').map(w => ({word: w, sure: 0.95, others: ['other']})); } return r; }); return h; };
 window.__btn = t => [...document.querySelectorAll('button')].filter(b => t.split('|').includes(b.textContent)); window.__last = () => { const p = [...document.querySelectorAll('[aria-label="Conversation"] p')]; return p.length ? p[p.length - 1].textContent : ''; }; }"""
def until(g, js, ms=LONG):
    try: g.wait_for_function(js, timeout=ms); return True
    except Exception: return False
nums = lambda t: re.findall(r"\d+(?:[.,:/]\d+)*", t)
def read(p):
    b, g = start(p); g.evaluate(DRIVE); g.evaluate("__q.mute = true"); got = {}; none = []
    for i, r in enumerate(IN):
        o = got[r["id"]] = g.evaluate("([r, f]) => __ask(r, f)", [r, bool(not r.get("follows") and i % 5)])
        near = [float(x) for x in nums(o["seen"]) if re.match(r"^[\d.]+$", x) and x.count(".") < 2]
        for x in nums(o["words"]):
            if x not in o["seen"] and not (re.match(r"^\d+(\.\d+)?$", x) and any(abs(y - float(x)) <= 0.0006 * float(x) for y in near)): none.append((r["id"], x))
    row("%d replies of every kind: no number is handed to the voice that is not on the page" % len(IN), not none, 0, none)
    w = lambda k: got[k]["words"]; s = lambda k: got[k]["seen"]
    row("two sums in one reply: a sentence with an unfilled mark is told as missing a number, never filled in", "A number is missing in a line here" in w("step1 prose") and "One coat takes" not in w("step1 prose"), 0, w("step1 prose"))
    row("  (the page shows 1.2 for that sum, and a mark with no number in the sentence)", "-> 1.2" in s("step1 prose") and "One coat takes {result}" in s("step1 prose"), 0, s("step1 prose"))
    row("MAKE SURE: a warning; what stands after it is read", "Wash for 5 minutes" in w("sure mid"), 0, w("sure mid")); row("  (the page shows it)", "Wash for 5 minutes." in s("sure mid"))
    row("a number in square brackets that is no source is read", "[2]" in w("bracket dose") or "Take 2 tablets" in w("bracket dose"), 0, w("bracket dose")); row("  (the page shows it)", "Take [2] tablets" in s("bracket dose"))
    row("a reply that is only a block that failed: a button, and that nothing was made", "Nothing was made" in w("make plan"), 0, w("make plan")); row("a fenced recipe is not called code", "6 teaspoons" in w("text fence"), 0, w("text fence"))
    row("no page error in all that", not g.errs, 0, g.errs); b.close()
def mic(p):
    b, g = start(p); g.evaluate(DRIVE); g.evaluate(MIC); g.evaluate("__chat()"); btn = lambda t: g.evaluate("t => { const b = __btn(t); b[b.length - 1].click() }", t); tick = lambda: g.evaluate("document.querySelector('[aria-label=\"Back and forth\"]').click()"); on = lambda: g.evaluate("document.querySelector('[aria-label=\"Back and forth\"]').checked")
    g.evaluate("__speak('stop the pump')"); btn("Talk"); row("Talk: the microphone is on", until(g, "__live() === 1")); row("  the real ear answers, the words in the box, the microphone off, nothing sent", until(g, "document.querySelector('.vc-heard')") and g.evaluate("__live() === 0 && __q.asked === 0 && /\\S/.test(document.querySelector('[aria-label=\"Message\"]').value)"), 0, g.evaluate("__last()"))
    g.evaluate("() => { document.querySelector('[aria-label=\"Message\"]').value = ''; __ear = 'can i drink this'; __q.queue = ['The pump is on. The tap is shut. The tank is full.']; __speak('stop the pump and close the valve and call me now') }"); tick(); until(g, "__live() === 1"); g.wait_for_timeout(1500); btn("Stop"); g.wait_for_timeout(1500)
    row("Back and forth: Stop pressed in the middle of a sentence sends nothing", g.evaluate("__q.asked") == 0, 0, "%d sent" % g.evaluate("__q.asked")); 
    if on(): tick()
    g.wait_for_timeout(200); row("unticked: the microphone off, the reading stopped", g.evaluate("__live() === 0 && !Lantern.voice.speaking()"))
    g.evaluate("() => { document.querySelector('[aria-label=\"Message\"]').value = ''; }"); a = g.evaluate("__q.asked"); tick(); until(g, "__live() === 1"); g.evaluate("location.hash = 'home'"); g.wait_for_timeout(300); row("Chat left while it listens: the microphone off", g.evaluate("__live()") == 0); g.wait_for_timeout(3500); row("  and nothing is sent or read after", g.evaluate("__q.asked") == a and not g.evaluate("Lantern.voice.speaking()"))
    row("no page error in Talk", not g.errs, 0, g.errs); b.close()
    # the browser will not start sound before the first tap: said from the page itself, with nobody touching it
    b, g = start(p, sound=False, before="(() => { const t = setInterval(() => { if (!window.Lantern || !Lantern.voice || document.readyState !== 'complete') return; clearInterval(t); const h = Lantern.voice.say('Hello there.'); window.__r = 'waiting'; h.done.then(v => { window.__r = 'done ' + v + ' ' + (h.error && h.error.message); }); }, 50); })();")
    g.wait_for_timeout(16000); r = g.evaluate("window.__r"); row("sound the browser will not start: told within 15 seconds, no silent wait", r.startswith("done false"), 0, r); b.close()
NOTE = """() => { const n = document.querySelector('.lv-note'); if (!n) return null; const r = n.getBoundingClientRect(), c = [...document.querySelectorAll('button,input,select,textarea,a')].filter(e => e.offsetParent && !n.contains(e)).filter(e => { const b = e.getBoundingClientRect(); return b.width && b.bottom > r.top + 2 && b.top < r.bottom - 2 && b.left < r.right && b.right > r.left; });
 return {text: n.textContent, role: n.getAttribute('role'), high: Math.round(r.height), covered: c.map(e => (e.getAttribute('aria-label') || e.textContent).slice(0, 20))}; }"""
SPANISH = "() => { const u = new SpeechSynthesisUtterance('Hola amigo.'); u.lang = 'es-ES'; speechSynthesis.speak(u); }"
def tiles(p):
    b, g = start(p, size=(360, 740)); row("this Chromium has no voice of its own", g.evaluate("!Lantern.voice.native.synth || !Lantern.voice.native.synth.getVoices().length")); g.wait_for_timeout(3200)
    for t in ("literacy", "chat", "pdf", "video", "writer"):
        g.evaluate("t => { location.hash = t }", t); g.wait_for_timeout(700); g.evaluate(SPANISH); until(g, "document.querySelector('.lv-note')", 15000); a = g.evaluate(NOTE)
        row("%s: a refused text is told on the page, as a status" % t, a and "English only" in a["text"] and a["role"] == "status", 0, a); g.evaluate("window.scrollTo(0, 1e6)"); g.wait_for_timeout(200); e = g.evaluate(NOTE); row("  360 wide: with the page scrolled to its end it covers no control", e and not e["covered"], 0, e)
        if t == "literacy":
            g.screenshot(path=os.path.join(OUT, "note360.png")); g.evaluate("window.scrollTo(0, 0)"); g.wait_for_timeout(100); e = g.evaluate(NOTE); row("  360 wide: where the person stands it covers no letter", not e["covered"], 0, e["covered"])
            g.evaluate("Lantern.literacyData.say('The cat sat.')"); g.wait_for_timeout(2500); row("  it goes when the next sentence is read", not g.evaluate(NOTE), 0, "it stays")
        g.evaluate("location.hash = 'home'"); g.wait_for_timeout(200); row("  and it goes with the tile", not g.evaluate(NOTE))
    for name, html, f in (("Writer, a page in Chinese", "<p>\u6c34\u8981\u716e\u6cb8\u3002</p>", 0), ("Writer, a Russian sentence before an English one", "<p>\u041d\u0435 \u043f\u0435\u0439\u0442\u0435 \u0432\u043e\u0434\u0443. Boil it first.</p>", 0), ("Writer, one sentence with a Russian word", "<p>Do not drink \u0432\u043e\u0434\u0430 here.</p>", 0)):
        g.evaluate("h => { const id = Lantern.writerDocs.create('T', h); Lantern.writerDocs.open(id); }", html); g.wait_for_timeout(900); g.get_by_role("button", name="Read aloud", exact=True).first.click(); g.wait_for_timeout(200); g.locator(".lc-panel button", has_text="Read").first.click(); g.wait_for_timeout(3000); a = g.evaluate(NOTE)
        row(name + ": what was not read is told", a, f, "no word on the page; the panel says \u201c%s\u201d" % g.locator(".lc-saynow").text_content()); g.evaluate("location.hash = 'home'"); g.wait_for_timeout(200)
    row("no page error in the tiles", not g.errs, 0, g.errs); b.close()
def cut(p):
    t = open(INNER, encoding="utf8").read()
    for m in ("VOICE_CHAT", "VOICE_REPLY", "VOICE", "RES_REPLY", "RES_MIC", "VOICE_STANDIN", "RES_PLAY", "VOICE_NOTE", "VOICE_REPLY_SUMS", "VOICE_HEARD"):
        if m in ("VOICE_REPLY_SUMS", "VOICE_HEARD") and "// MODULE: %s - START\n" % m not in t: continue  # round two's two, cut with the module that uses each
        a = t.index("// MODULE: %s - START\n" % m); e = "// MODULE: %s - END\n" % m; z = t.index(e) + len(e); t = t[:a] + t[z:]
    i = os.path.join(OUT, "inner.html"); f = os.path.join(OUT, "cut.html"); open(i, "w", encoding="utf8").write(t); subprocess.run(["node", "tools/bundle.js", "encode", PAGE, i, f], cwd=ROOT, check=True, capture_output=True)
    b, g = start(p, page=f); g.evaluate(DRIVE); o = g.evaluate("r => __ask(r, false)", {"q": "what is 5 amps through 10 ohms", "replies": ["=5*10\nANSWER: {result} volts"]}); bs = g.evaluate("[...document.querySelectorAll('button')].map(b => b.textContent)")
    row("the eight cut out: no error, Chat answers, no Talk and no Read aloud", not g.errs and "50 volts" in o["seen"] and "Talk" not in bs and not o["button"], 0, (g.errs, bs)); row("  every selftest passes", not g.evaluate("async () => (await Lantern.selftest.run()).fail")); b.close()
with sync_playwright() as p:
    for part in (read, mic, tiles, cut):
        if os.environ.get("ONLY", part.__name__) == part.__name__: part(p)
print("%d rows: %d right, %d KNOWN wrong, %d KNOWN now right, %d failing" % (n, n - known - fails, known, now, fails)); print("pictures in " + OUT)
print("ALL REVIEW2 VOICE CHAT 1267 CHECKS PASS" if not fails else "REVIEW2 VOICE CHAT 1267 BROWSER: %d FAILING" % fails); sys.exit(1 if fails else 0)
