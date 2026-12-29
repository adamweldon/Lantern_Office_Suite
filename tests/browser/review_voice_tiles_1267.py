# review_voice_tiles_1267.py -- the first review of VOICE_CHAT, VOICE_TILE, VOICE_VIDEO and GUIDE_VOICE in a real browser, by a
# reviewer who did not write them: what is sent and when, whether the microphone and the speech stop, what is said when
# something is refused, the narrator in the Video tile and Undo, a narrow screen, each module cut out alone, and what is
# sent to the model with and without them. The microphone is a stream made in the page (its tracks are counted); where a
# row is about what Chat does with a sentence the ear's own answer is stood in for, and the row says so. No live
# microphone, no loudspeaker, no model. KNOWN rows were wrong when written: counted, not failing (numbers: FINDINGS.md).
# Usage: python3 tests/browser/review_voice_tiles_1267.py [Lantern_Office_Suite.html] [inner source]
import json, os, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PAGE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "Lantern_Office_Suite.html")
INNER = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(ROOT, "src", "lantern.inner.html")
OUT = tempfile.mkdtemp(prefix="review_voice_"); n = fails = known = now = 0; CHROME = os.environ.get("CHROME")
def row(name, right, finding=0, info=""):
    global n, fails, known, now
    n += 1; right = bool(right)
    if right and finding: now += 1; print("KNOWN NOW RIGHT (%d) %s" % (finding, name), flush=True)
    elif right: print("PASS  " + name, flush=True)
    elif finding: known += 1; print("KNOWN (%d) %s  %s" % (finding, name, str(info)[:200]), flush=True)
    else: fails += 1; print("FAIL  " + name + "  " + str(info)[:500], flush=True)
MIC = """() => { const M = window.__mic = {tracks: [], mode: 'ok', buf: null};
 const f = async () => { if (M.mode === 'deny') throw new DOMException('Permission denied', 'NotAllowedError'); if (M.mode === 'none') throw new DOMException('Requested device not found', 'NotFoundError');
  const A = M.ctx = M.ctx || new AudioContext(), d = A.createMediaStreamDestination(), g = A.createGain(), o = A.createOscillator(); g.gain.value = 0; o.connect(g); g.connect(d); o.start();
  if (M.buf) { const b = A.createBuffer(1, M.buf.samples.length, M.buf.rate); b.getChannelData(0).set(M.buf.samples); const s = A.createBufferSource(); s.buffer = b; s.connect(d); s.start(A.currentTime + 0.7); }
  d.stream.getTracks().forEach(t => M.tracks.push(t)); return d.stream; };
 Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {value: f, configurable: true});
 window.__live = () => M.tracks.filter(t => t.readyState === 'live').length;
 window.__speak = t => { const c = Lantern.voice.clip(t, {voice: 'Warden', hz: 48000}); M.buf = {samples: c.samples, rate: c.rate}; return c.seconds; };
 const R = Lantern.resonance.wake(), p = R.play; window.__play = []; R.play = function (t) { const h = p.apply(R, arguments), q = {open: true, t: typeof t === 'string' ? t : 'clips'}; window.__play.push(q); h.done.then(() => { q.open = false; }); return h; }; window.__open = () => window.__play.filter(q => q.open).length; }"""
# the ear's answer, stood in for: every word 95% sure
EAR = """t => { const V = Lantern.voice, old = V.listen; V.listen = o => { const h = old(o); h.done = h.done.then(r => { if (r.spoke) { r.text = t; r.words = t.split(' ').map(w => ({word: w, sure: 0.95, others: ['x']})); } return r; }); return h; }; }"""
class S:
    def __init__(s, p, page=PAGE, url=None, size=(1280, 900)):
        s.b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"], **({"executable_path": CHROME} if CHROME else {})); s.reply = "Charge it."; s.asked = []; s.err = []
        s.c = s.b.new_context(accept_downloads=True, viewport={"width": size[0], "height": size[1]}); g = s.g = s.c.new_page(); g.on("pageerror", lambda e: s.err.append(str(e)))
        def h(r):
            u = r.request.url
            if "/v1/chat/completions" in u:
                s.asked.append(json.loads(r.request.post_data)["messages"]); return r.fulfill(status=200, content_type="application/json", headers={"Access-Control-Allow-Origin": "*"}, body=json.dumps({"choices": [{"message": {"content": s.reply}}]}))
            if url and u == url: return r.fulfill(status=200, content_type="text/html", body=open(page, encoding="utf8").read())
            return r.continue_() if u.startswith(("file:", "blob:", "data:")) else r.abort()
        s.c.route("**/*", h); g.goto(url or "file://" + page); g.wait_for_function("window.Lantern && Lantern.apps && document.querySelectorAll('.tile').length > 20", timeout=120000)
        g.evaluate("() => { Lantern.store.set('assist.endpoint', 'http://127.0.0.1:11434/v1/chat/completions'); if (Lantern.ai && Lantern.ai.setMode) Lantern.ai.setMode('server'); }")
    def go(s, h): s.g.evaluate("h => { location.hash = h }", h); s.g.wait_for_timeout(500)
    def press(s, t, last=False): return s.g.evaluate("([t, l]) => { const b = [...document.querySelectorAll('button')].filter(b => b.textContent === t); if (b.length) b[l ? b.length - 1 : 0].click(); return b.length }", [t, last])
    def log(s): return s.g.evaluate("[...document.querySelector('[aria-label=\"Conversation\"]').children].slice(1).map(x => x.innerText)")
    def ask(s, q, reply):
        k = len(s.asked); s.reply = reply; s.g.get_by_label("Message", exact=True).fill(q); s.press("Send"); s.g.wait_for_timeout(1500); return len(s.asked) - k
    def tick(s): s.g.evaluate("document.querySelector('[aria-label=\"Back and forth\"]').click()")
    def ticked(s): return s.g.evaluate("document.querySelector('[aria-label=\"Back and forth\"]').checked")
    def until(s, js, ms=30000):
        for _ in range(ms // 50):
            if s.g.evaluate(js): return True
            s.g.wait_for_timeout(50)
        return False
    def errors(s): e = s.err[:]; s.err.clear(); return e
def notes(s): return s.g.evaluate("[...document.querySelectorAll('.vt-card p[aria-live]')].map(p => p.textContent)")
def chat(p):
    s = S(p); g = s.g; g.evaluate(MIC); s.go("chat")
    g.evaluate("__mic.mode = 'deny'"); s.press("Talk"); g.wait_for_timeout(500); row("refused: said, with what to do", "not allowed" in s.log()[-1], 0, s.log()[-1:])
    g.evaluate("__mic.mode = 'none'"); s.press("Talk"); g.wait_for_timeout(500); row("no microphone: said in plain words", "microphone" in s.log()[-1].lower(), 0, s.log()[-1])
    g.evaluate("__mic.mode = 'ok'"); g.evaluate("__speak('stop the bleeding')"); s.press("Talk"); g.wait_for_timeout(300)
    nm = g.evaluate("[...document.querySelectorAll('button')].filter(b => b.textContent === 'Stop').map(b => b.getAttribute('aria-label') || b.textContent).join()"); row("while it listens the button is named Stop for a screen reader too", "stop" in nm.lower(), 0, nm)
    row("a sentence through the real ear is shown", s.until("!!document.querySelector('.vc-heard')")); g.wait_for_timeout(300)
    row("Talk: nothing sent, microphone off", not s.asked and g.evaluate("__live()") == 0, 0, (len(s.asked), g.evaluate("__live()")))
    # Talk, then the tick
    g.evaluate("__mic.buf = null"); s.press("Talk"); g.wait_for_timeout(500); s.tick(); g.wait_for_timeout(700); row("Back and forth ticked while Talk listens: it goes on listening", s.ticked() and g.evaluate("__live()") == 1, 0, s.log()[-1])
    if s.ticked(): s.tick()
    s.until("__live() === 0", 12000)
    s.tick(); g.wait_for_timeout(500); s.tick(); g.wait_for_timeout(400); row("Back and forth unticked: the microphone goes off", g.evaluate("__live()") == 0, 0, "still on"); s.until("__live() === 0", 12000)
    s.tick(); s.until("__live() === 1", 3000); s.until("__live() === 0", 12000); g.wait_for_timeout(300); row("Back and forth: silence is said, and the tick goes", "Nothing was heard" in s.log()[-1] and not s.ticked(), 0, s.log()[-1:])
    # longer than it can take
    d = g.evaluate("""() => { const c = Lantern.voice.clip('the goat is not eating and the well is dry and the battery is flat. '.repeat(9), {voice: 'Warden', hz: 48000}); __mic.buf = {samples: c.samples, rate: c.rate}; return c.seconds; }""")
    k = s.g.locator(".vc-heard").count(); s.press("Talk"); s.until("document.querySelectorAll('.vc-heard').length > %d" % k, 60000); g.wait_for_timeout(300); row("%d seconds of speech: that it was cut at 20 is said" % d, any(w in s.log()[-1].lower() for w in ("long", "cut", "20", "seconds")), 0, s.log()[-1])
    # what is read of a reply
    g.evaluate("() => { const o = Lantern.voice.say; window.__t = []; Lantern.voice.say = (t, q) => { __t.push(t); return o(t, q); }; }"); 
    def read(q, r):
        s.ask(q, r); g.evaluate("Lantern.voice.stop()"); g.wait_for_timeout(150); g.evaluate("__t.length = 0"); s.press("Read aloud", True); g.wait_for_timeout(300); return " ".join(g.evaluate("__t"))
    t = read("what is 12 volts across 470 ohms", "=12/470*1000\nANSWER: {result} mA"); row("a sum: the page shows 25.532 mA and that is read", "25.53" in t, 0, t)
    row("  (the page does show it)", any("25.532 mA" in x for x in s.log()), 0, s.log()[-4:])
    t = read("draw me a motor", "Here is the circuit.\nMAKE SCHEMATIC:\nflux M1\nEND\nThe motor runs."); row("a picture that could not be made: that is read, as it is shown", "Nothing was made" in t or "could not" in t, 0, t)
    t = read("what is H2O", "H\u2082O is water. CO\u2082 is a gas. The formula is F = m*a."); row("  (the page warns: Check it before you rely on it)", any("Check it before you rely" in x for x in s.log()[-6:]), 0, s.log()[-6:]); row("that warning is read with the reply", "check" in t.lower(), 0, t)
    s.errors(); t = read("how long do i boil water", "Boil it [see the note below] for one minute."); g.wait_for_timeout(500); row("words in brackets: read, with no error", not s.err and g.evaluate("__open()") > 0, 0, s.errors())
    row("  and the button does not stay at Stop reading in silence", not (s.press("nothing") == 0 and g.evaluate("[...document.querySelectorAll('button')].some(b => b.textContent === 'Stop reading') && !Lantern.voice.speaking()")), 0, "\u201cStop reading\u201d with nothing being read")
    s.ask("tell me of the pump", "The pump is running and it will run all day and all night until the sun comes up over the hills again."); s.press("Read aloud", True); g.wait_for_timeout(600); a = g.evaluate("__open()"); s.go("home"); row("leaving Chat stops the reading", a >= 1 and not g.evaluate("Lantern.voice.speaking()"), 0, a); s.errors(); s.b.close()
def both(p):
    s = S(p); g = s.g; g.evaluate(MIC); g.evaluate(EAR, "can i drink this"); s.go("chat"); s.reply = "Yes it is."; g.evaluate("__speak('can i drink this')")
    s.tick(); ok = s.until("[...document.querySelectorAll('button')].filter(b => b.textContent === 'Read aloud').length > 0"); row("Back and forth (ear stood in for): the words are confirmed by the person before the AI is asked", not s.asked, 6, "sent %d, nobody pressed Send" % len(s.asked))
    s.until("!document.querySelector('[aria-label=\"Back and forth\"]').checked", 60000); row("  a voice left on in the room does not talk to the AI without end", len(s.asked) <= 5, 0, "%d questions, nobody pressed anything" % len(s.asked))
    s.until("__live() === 1"); k = len(s.asked); s.go("home"); row("leaving Chat while it listens turns the microphone off", g.evaluate("__live()") == 0, 0, "still on")
    r = g.evaluate("__play.length"); g.wait_for_timeout(4500); row("  and nothing more is sent", len(s.asked) == k, 0, "%d sent from a tile that was closed" % (len(s.asked) - k)); row("  and no reply is read in another tile", g.evaluate("__play.length") == r, 0, g.evaluate("__play.slice(-1)[0].t"))
    s.go("chat"); g.evaluate("__mic.buf = null"); g.wait_for_timeout(300)
    if s.ticked(): s.tick()
    s.until("__live() === 0", 12000); s.press("Talk"); g.wait_for_timeout(400); s.go("home"); s.go("chat"); s.press("Talk"); g.wait_for_timeout(500); row("Talk, leave, come back, Talk: one microphone", g.evaluate("__live()") == 1, 0, "%d open" % g.evaluate("__live()")); row("no page errors in Back and forth", not s.err, 0, s.err); s.b.close()
def other(p):
    s = S(p, url="http://192.168.1.20:8080/"); g = s.g; s.go("chat"); s.press("Talk"); g.wait_for_timeout(700); row("opened from another computer over http: Chat says why it cannot listen", "file opened on this device or a page at https or localhost" in s.log()[-1], 0, s.log()[-1:])
    s.go("voice"); s.press("Listen"); g.wait_for_timeout(400); row("  and the Voice tile says so", "not allowed to use a microphone" in g.evaluate("document.body.innerText") and not s.err, 0, s.err); s.b.close()
def tile(p):
    s = S(p); g = s.g; g.evaluate(MIC); s.go("voice"); area = g.locator(".vt-card textarea")
    area.nth(0).fill(""); s.press("\u25b6 Play"); g.wait_for_timeout(300); row("Play with nothing typed says so", notes(s)[0] != "", 0, "nothing happens, nothing said")
    area.nth(2).fill("MAYA: [sighs] Fine."); s.press("Save every line"); g.wait_for_timeout(300); row("Save every line that fails says why", notes(s)[2] != "" and not s.err, 0, s.errors())
    area.nth(2).fill("MAYA: The river is rising and it will be here soon.\nGUARD: Then we must go up the hill at once."); s.press("\u25b6 Play the scene"); g.wait_for_timeout(300); s.press("\u25b6 Play the scene"); g.wait_for_timeout(300); row("Play the scene twice: one scene is heard", g.evaluate("__open()") == 1, 0, "%d at once" % g.evaluate("__open()"))
    s.press("\u25a0 Stop", True); g.wait_for_timeout(100); row("  Stop stops it", g.evaluate("__open()") == 0, 0, "%d still sounding" % g.evaluate("__open()")); s.press("\u25b6 Play the scene"); g.wait_for_timeout(200); s.go("home"); row("leaving the tile stops the scene", g.evaluate("__open()") == 0, 0, "%d still sounding" % g.evaluate("__open()"))
    s.go("voice"); g.evaluate("__mic.buf = null"); s.press("Listen"); g.wait_for_timeout(400); s.go("home"); row("Listen, then leave: the microphone goes off", g.evaluate("__live()") == 0, 0, "still on")
    s.go("voice"); g.evaluate("() => { Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; }"); g.get_by_label("Word", exact=True).fill("goat"); g.get_by_label("Its sounds").fill("G OW1 T"); s.press("Keep it"); g.wait_for_timeout(300); t = g.evaluate("document.body.innerText"); row("a full store: the correction is used and it is said that it was not saved", "goat = G OW1 T" in t and "Not saved" in t); 
    s.press("?"); g.wait_for_timeout(400); row("its help page opens", "Lantern can speak and listen with no internet" in g.evaluate("document.body.innerText")); row("no page errors in the tile", not s.err, 0, s.err); s.b.close()
    s = S(p, size=(360, 740)); g = s.g; s.go("voice"); w = g.evaluate("[document.documentElement.scrollWidth, [...document.querySelectorAll('.vt-card *')].filter(e => e.getBoundingClientRect().right > 360).length]"); row("360 pixels wide: nothing past the edge", w == [360, 0], 0, w)
    seen = []; g.evaluate("document.querySelector('.vt-card textarea').focus()")
    for _ in range(26):
        x = g.evaluate("() => { const e = document.activeElement; return e.closest('.vt-card') ? e.tagName + (e.getAttribute('aria-label') || e.textContent).slice(0, 20) : '' }")
        if x and x not in seen: seen.append(x)
        g.keyboard.press("Tab")
    row("with Tab alone every control is reached", len(seen) >= 23, 0, seen); g.screenshot(path=os.path.join(OUT, "tile360.png"), full_page=True)
    s.go("search"); 
    for q, f in (("voice", 0), ("speech", 0), ("text to speech", 0), ("subtitles", 0), ("microphone", 0), ("read aloud", 0)):
        g.get_by_label("Search", exact=True).fill(q); g.wait_for_timeout(600); row("Search finds it by \u201c%s\u201d" % q, "Speech for videos" in g.evaluate("document.body.innerText"), f, "No matches")
    s.b.close()
VST = "const V = Lantern.video, A = V.app; const cap = l => { A.newProject(); A.exec('t', s => { s.cap = V.cap.toFrames(l, s); }); }; const st = () => ({a: A.seq.a.map(t => t.clips.length), v: A.seq.v.length, media: Object.keys(A.p.media).length, msg: A.msg});"
# since the fourth ruling (agent/orders/2026-12-24-voice-floor/RULING.md) Speak the captions is switched off whole: every row hands over what it did, and nothing is spoken or brought in
OFF = "Speak the captions is switched off: an import can lose words, and Lantern cannot tell imported captions from typed ones. Check imported captions against their file."
def video(p):
    s = S(p); g = s.g; s.go("video"); g.wait_for_timeout(400); do = lambda js: g.evaluate("async () => { " + VST + js + " }"); two = "[{start: 1, end: 3, text: 'The river is rising.'}, {start: 5, end: 7, text: 'Move to high ground.'}]"
    r = do("cap([]); return [await Lantern.voice.narrate('Bright'), A.msg]"); row("video: no captions: switched off, said", r[0] is False and r[1] == OFF, 0, r)
    r = do("cap(%s); const b = st(); await Lantern.voice.narrate('Bright'); const c = st(); A.undo(); A.undo(); A.undo(); return [b, c, st()]" % two); row("video: switched off: no track, no clip, says why", r[1]["a"] == r[0]["a"] and not r[1]["media"] and r[1]["msg"] == OFF, 0, r); row("video: Undo after it leaves nothing of a voice", r[2]["a"] == r[0]["a"] and r[2]["v"] == r[0]["v"] and not r[2]["media"], 0, r); row("video: no empty picture track is added", r[1]["v"] == r[0]["v"], 0, "%d picture tracks became %d" % (r[0]["v"], r[1]["v"]))
    r = do("cap(%s); await Lantern.voice.narrate('Bright'); await Lantern.voice.narrate('Deep'); return st()" % two); row("video: pressed twice: no voice is heard, says why", sum(r["a"]) == 0 and not r["media"] and r["msg"] == OFF, 0, r)
    r = do("cap(%s); A.setting(s => { s.a.concat(s.v).forEach(t => { t.lock = true; }); }); const n = A.seq.a.length; await Lantern.voice.narrate('Bright'); return [n, st(), A.seq.a.slice(0, n).every(t => t.lock && !t.clips.length)]" % two); row("video: locked tracks are left alone, and none is added", r[2] and len(r[1]["a"]) == r[0] and r[1]["msg"] == OFF, 0, r)
    say = "let ok = null, said = ''; const o = Lantern.voice.captions; Lantern.voice.captions = (t, q) => { const c = o(t, q); said = c.words.map(w => w.word).join(' ').toLowerCase(); return c; }; try { ok = await Lantern.voice.narrate('Bright'); } catch (e) { ok = 'rejected'; } Lantern.voice.captions = o; return [ok, said, A.msg, st()];"
    still = lambda r: r[0] is False and r[1] == "" and r[2] == OFF and not r[3]["media"] and not sum(r[3]["a"])   # switched off: none asked for, none brought in, the reason said
    r = do("cap([{start: 1, end: 3, text: 'Hello.'}, {start: 4, end: 6, text: '[door slams]'}]); " + say); row("video: a sound in brackets: nothing is spoken, and it is said why", still(r), 0, r)
    r = do("cap([{start: 1, end: 3, text: '\\u266a'}]); " + say); row("video: captions with no words: it does not say they are spoken", still(r), 0, r)
    r = do("cap([{start: 1, end: 6, text: 'Keep it < 5 volts and > 3 volts.'}]); " + say); row("video: a caption with < and > and figures is not spoken in part: nothing is spoken, and it is said why", still(r), 0, r)
    r = do("cap([{start: 1, end: 6, text: 'Keep it < five volts and > three volts.'}]); " + say); row("video: a caption with < and >: nothing is spoken, and it is said why", still(r), 0, r)
    r = do("cap([{start: 1, end: 6, text: 'First part.\\n\\nSecond part.'}]); " + say); row("video: a caption with an empty line: nothing is spoken, and it is said why", still(r), 0, r)
    r = do("cap([{start: 600, end: 603, text: 'Far away.'}]); " + say); row("video: a caption ten minutes in: nothing is spoken, and it is said why", still(r), 0, r); s.b.close()
def cut(p):
    src = open(INNER, encoding="utf8").read(); ALL = ["VOICE_CHAT", "VOICE_TILE", "VOICE_VIDEO", "GUIDE_VOICE", "VOICE_REPLY", "VOICE_TILE_CAST", "VOICE_TILE_EAR", "VOICE_NOTE"]; got = {}
    for what in ("", "VOICE_CHAT", "VOICE_TILE", "VOICE_VIDEO", "GUIDE_VOICE", "VOICE", " ".join(ALL)):
        t = src
        for m in what.split():
            a = t.index("// MODULE: %s - START\n" % m); e = "// MODULE: %s - END\n" % m; b = t.index(e) + len(e); t = t[:a] + t[b:]
        i = os.path.join(OUT, "inner.html"); f = os.path.join(OUT, "cut.html"); open(i, "w", encoding="utf8").write(t); subprocess.run(["node", "tools/bundle.js", "encode", PAGE, i, f], cwd=ROOT, check=True, capture_output=True)
        s = S(p, page=f); g = s.g; r = got[what] = {"tiles": g.evaluate("[...document.querySelectorAll('.tile')].map(t => t.innerText)")}; s.go("chat"); g.wait_for_timeout(200)
        r["chat"] = g.evaluate("(() => { const e = document.querySelector('[aria-label=\"Message\"]'); return e.closest('.wrap').innerHTML; })()")
        for q, a in (("how do i charge a battery", "Charge it."), ("5 amps through 10 ohms", "=5*10\nANSWER: {result} volts"), ("my voice is hoarse", "Rest it."), ("can you read aloud to me", "Yes.")): s.ask(q, a)
        r["asked"] = s.asked; s.go("video"); r["cap"] = g.evaluate("() => { Lantern.video.app.newProject(); const h = document.createElement('div'); Lantern.video.panels.captions(h); return h.innerHTML; }"); r["self"] = g.evaluate("async () => (await Lantern.selftest.run()).fail"); row("cut out: %s: opens, no error, every selftest passes" % (what or "(nothing)"), not s.err and not r["self"], 0, (s.err, r["self"])); s.b.close()
    base = got[" ".join(ALL)]; full = got[""]
    row("without VOICE: tiles, Chat and Captions as without the four", all(got["VOICE"][k] == base[k] for k in ("tiles", "chat", "cap")), 0, [k for k in ("tiles", "chat", "cap") if got["VOICE"][k] != base[k]])
    row("without VOICE_CHAT: Chat as without any", got["VOICE_CHAT"]["chat"] == base["chat"]); row("without VOICE_VIDEO: Captions as without any", got["VOICE_VIDEO"]["cap"] == base["cap"]); row("without VOICE_TILE: the tile list as without any", got["VOICE_TILE"]["tiles"] == base["tiles"]); row("Voice is the last tile but the Tile Maker (1.24.70) and moves no other", full["tiles"][:-2] + full["tiles"][-1:] == base["tiles"] and "Voice" in full["tiles"][-2] and "Tile Maker" in full["tiles"][-1], 0, full["tiles"][-2:])
    row("VOICE_CHAT changes nothing sent to the model", full["asked"] == got["VOICE_CHAT"]["asked"] and len(full["asked"]) >= 4, 0, len(full["asked"]))
    t = lambda a: json.dumps(a).replace(", Voice", ""); import re; m = lambda a: re.sub(r"\d+ lessons", "N lessons", t(a)); row("the tile and its help change only its name in the list and a count", m(full["asked"]) == m(base["asked"]) and len(json.dumps(full["asked"][0])) - len(json.dumps(base["asked"][0])) == 7, 0, len(json.dumps(full["asked"][0])) - len(json.dumps(base["asked"][0])))
with sync_playwright() as p:
    for part in (other, chat, both, tile, video, cut): part(p)
print("%d inputs: %d right, %d KNOWN wrong, %d KNOWN now right, %d failing" % (n, n - known - fails, known, now, fails)); print("pictures in " + OUT)
print("ALL REVIEW VOICE TILES 1267 BROWSER CHECKS PASS" if not fails else "REVIEW VOICE TILES 1267 BROWSER: %d FAILING" % fails); sys.exit(1 if fails else 0)
