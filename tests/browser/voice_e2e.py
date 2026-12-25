# voice_e2e.py -- Lantern's voice and ear (VOICE, RES_ modules) in a real browser, as a person meets them: the browser has
# no voice of its own; Writer and PDF read aloud and Learn to Read's buttons speak anyway; the Voice tile plays, saves a
# WAV, a subtitle track and a cast; Chat's Talk hears a sentence from the microphone (a sound file stands in for it),
# shows each word, sends it to the AI (a stand-in) and reads the reply aloud; the Video tile says Speak the captions is switched off.
# Usage: python3 tests/browser/voice_e2e.py [Lantern_Office_Suite.html]
import os, sys, json, struct, subprocess, tempfile, wave
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PAGE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "Lantern_Office_Suite.html")
OUT = tempfile.mkdtemp(prefix="voice_e2e_"); fails = n = 0
def check(name, cond, info=""):
    global fails, n
    n += 1; print(("PASS  " if cond else "FAIL  ") + name + ("" if cond else "  " + str(info)[:600]), flush=True)
    if not cond: fails += 1
MIC = os.path.join(OUT, "mic.wav"); CHROME = os.environ.get("CHROME")
def launch(p, mic):
    a = ["--autoplay-policy=no-user-gesture-required", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] + (["--use-file-for-fake-audio-capture=" + mic + "%noloop"] if mic else [])
    return p.chromium.launch(args=a, **({"executable_path": CHROME} if CHROME else {}))
def open_page(b, errors):
    c = b.new_context(accept_downloads=True); g = c.new_page(); g.on("pageerror", lambda e: errors.append(str(e)))
    def h(route):
        u = route.request.url
        if "/v1/chat/completions" in u:
            m = json.loads(route.request.post_data)["messages"]; asked.append(m[-1]["content"] if isinstance(m[-1]["content"], str) else json.dumps(m[-1]["content"])); return route.fulfill(status=200, content_type="application/json", headers={"Access-Control-Allow-Origin": "*"}, body=json.dumps({"choices": [{"message": {"content": "Charge it at 14.4 volts until the current falls."}}]}))
        return route.continue_() if u.startswith(("file:", "blob:", "data:")) else route.abort()
    c.route("**/*", h); g.goto("file://" + PAGE); g.wait_for_function("window.Lantern && window.Lantern.apps && document.querySelectorAll('.tile').length > 20", timeout=120000); return g
def go(g, h): g.evaluate("h => { location.hash = h }", h); g.wait_for_timeout(500)
asked, errors = [], []
WATCH = """() => { const R = Lantern.resonance.wake(), p = R.play; window.__said = []; R.play = function (t, o) { const w = c => (c && c.sounds || []).reduce((a, x) => { if (x.word && a.last !== x.run + ' ' + x.word) { a.last = x.run + ' ' + x.word; a.out.push(x.word); } return a; }, {out: [], last: ''}).out.join(' '); window.__said.push([typeof t === 'string' ? t : [].concat(t).map(c => typeof c === 'string' ? c : w(c)).join(' '), o && o.voice]); return p.apply(R, arguments); }; }"""
with sync_playwright() as p:
    b = launch(p, None); g = open_page(b, errors)
    check("the voice sleeps until it is wanted", g.evaluate("!Lantern.resonance.speak"), "the engine woke at load")
    v = g.evaluate("speechSynthesis.getVoices().map(v => v.name)"); check("a browser with no voice of its own now has Lantern's", any("Lantern Warden" in x for x in v), v)
    g.evaluate(WATCH)
    # the sentence for the microphone, in the engine's own voice
    d = g.evaluate("() => { const c = Lantern.voice.clip('how do i charge a battery', {voice: 'Warden', hz: 48000}); return Array.from(new Uint8Array(c.wav().buffer)); }")
    with open(os.path.join(OUT, "say.wav"), "wb") as f: f.write(bytes(d))
    with wave.open(os.path.join(OUT, "say.wav")) as w: x = w.readframes(w.getnframes())
    with wave.open(MIC, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000); w.writeframes(b"\0" * 96000 + x + b"\0" * 480000)
    # Learn to Read
    go(g, "literacy"); g.wait_for_timeout(300); g.evaluate("Lantern.literacyData.say('cat', 0.45)"); g.wait_for_function("window.__said.length > 0", timeout=20000)
    s = g.evaluate("window.__said"); check("Learn to Read speaks", any(q[0] == "cat" for q in s) and g.evaluate("Lantern.literacyData.canSay"), s)
    # Writer
    g.evaluate("() => { const id = Lantern.writerDocs.create('Test', '<p>The pump is running. Close the valve.</p>'); Lantern.writerDocs.open(id); }"); g.wait_for_timeout(900)
    g.get_by_role("button", name="Read aloud", exact=True).first.click(); g.wait_for_timeout(300); g.locator(".lc-panel button", has_text="Read").first.click(); g.wait_for_timeout(5200)
    s = [q[0] for q in g.evaluate("window.__said")]; check("Writer reads a document, sentence by sentence", "pump is running" in " ".join(s).lower() and "close the valve" in " ".join(s).lower(), s)
    # the tile
    go(g, "voice"); check("the Voice tile opens", g.get_by_text("A cast for a game or a story").count() == 1)
    with g.expect_download() as dl: g.get_by_role("button", name="Save WAV").click()
    dl.value.save_as(os.path.join(OUT, "a.wav")); w = wave.open(os.path.join(OUT, "a.wav")); check("Save WAV gives a sound file", w.getframerate() == 24000 and w.getnframes() > 48000, (w.getframerate(), w.getnframes()))
    g.get_by_label("Paste subtitles (.srt or .vtt)").fill("1\n00:00:01,000 --> 00:00:03,000\nThe river is rising.\n\n2\n00:00:06,000 --> 00:00:08,000\nMove to high ground.\n")
    with g.expect_download() as dl: g.get_by_role("button", name="Save voice track").click()
    dl.value.save_as(os.path.join(OUT, "t.wav")); w = wave.open(os.path.join(OUT, "t.wav")); a = struct.unpack("<%dh" % w.getnframes(), w.readframes(w.getnframes())); r = w.getframerate(); peak = lambda s, e: max(abs(q) for q in a[int(s * r):int(e * r)] or [0])
    check("each subtitle is spoken at its own time", peak(0, .95) < 60 and peak(1, 2.5) > 6000 and peak(3.6, 5.95) < 60 and peak(6, 7.2) > 6000, (peak(0, .95), peak(1, 2.5), peak(3.6, 5.95), peak(6, 7.2)))
    g.get_by_placeholder("MAYA").fill("MAYA: Did you hear that?\nGUARD: Hear what?\nMAYA: Listen.")
    with g.expect_download() as dl: g.get_by_role("button", name="Save every line").click()
    dl.value.save_as(os.path.join(OUT, "v.zip")); import zipfile; z = zipfile.ZipFile(os.path.join(OUT, "v.zip")).namelist(); check("a cast is saved a line at a time", len(z) == 3 and z[0].startswith("001-maya"), z)
    # another ear
    ear = "Resonance ear 1\nt-test small. A test.\n" + g.evaluate("Lantern.resonance.wake().dataEar") + "\n"; open(os.path.join(OUT, "ear.txt"), "w").write(ear); open(os.path.join(OUT, "bad.txt"), "w").write("Resonance ear 1\nx\nabcde\n")
    g.get_by_label("Ear file").set_input_files(os.path.join(OUT, "bad.txt")); g.wait_for_timeout(400); check("a damaged ear file is refused", g.get_by_text("damaged or made for another version").count() == 1)
    g.get_by_label("Ear file").set_input_files(os.path.join(OUT, "ear.txt")); g.wait_for_timeout(900); check("a taught ear is taken in and kept", g.get_by_text("In use: t-test small").count() == 1 and g.evaluate("Lantern.store.get('voice.ear', '').length > 1000"))
    # the Video tile
    go(g, "video"); g.wait_for_timeout(800)
    r = g.evaluate("""async () => { const V = Lantern.video, A = V.app; if (!A.seq) A.newProject(); A.exec('t', s => { s.cap = V.cap.toFrames([{start: 1, end: 3, text: 'The river is rising.'}, {start: 5, end: 7, text: 'Move to high ground.'}], s); }); const ok = await Lantern.voice.narrate('Bright'); const t = A.seq.a[A.seq.a.length - 1] || {clips: []}; return {ok, clips: t.clips.length, start: t.clips[0] && t.clips[0].start, name: t.clips[0] && t.clips[0].name, msg: A.msg}; }""")
    check("the Video tile speaks no captions, brings no clip in and says why (the fourth ruling)", r["ok"] is False and r["clips"] == 0 and r["msg"] == "Speak the captions is switched off: an import can lose words, and Lantern cannot tell imported captions from typed ones. Check imported captions against their file.", r)
    check("Speak the captions is in the Captions panel", g.evaluate("() => { const h = document.createElement('div'); Lantern.video.panels.captions(h); return h.textContent.indexOf('Speak the captions') >= 0; }"))
    t = g.evaluate("async () => { const r = await Lantern.selftest.run(); return [Lantern.selftest.tests.some(x => /voice:/.test(x.name)), r.fail]; }"); check("its selftest passes", t[0] and not t[1], t); b.close()
    # talking to the AI
    b = launch(p, MIC); g = open_page(b, errors); g.evaluate("""() => { Lantern.store.set('assist.endpoint', 'http://127.0.0.1:11434/v1/chat/completions'); if (Lantern.ai && Lantern.ai.setMode) Lantern.ai.setMode('server'); }"""); g.evaluate(WATCH); go(g, "chat")
    g.get_by_role("button", name="Talk to the AI").click(); g.wait_for_selector(".vc-heard", timeout=60000); words = g.locator(".vc-heard button").all_text_contents(); box = g.get_by_label("Message", exact=True).input_value()
    check("Talk hears the sentence and puts it in the box", "charge" in box and "battery" in box, box); check("Back and forth is offered", g.get_by_label("Back and forth", exact=True).count() == 1); check("every word is a button", " ".join(words) == box, words)
    f = g.locator(".vc-heard button").first; was = f.text_content(); f.click(); check("tapping a word changes it, in the box too", f.text_content() != was and g.get_by_label("Message", exact=True).input_value() != box, f.text_content())
    g.get_by_label("Message", exact=True).fill("how do i charge a battery"); g.get_by_role("button", name="Send").click(); g.wait_for_function("document.body.textContent.indexOf('14.4 volts') >= 0", timeout=60000); g.wait_for_timeout(4000)
    s = [q[0] for q in g.evaluate("window.__said")]; check("the AI was asked, and its reply is read aloud", asked and any("14.4 volts" in q for q in s), (asked[-1:] , s)); g.screenshot(path=os.path.join(OUT, "chat.png")); print("screenshot", os.path.join(OUT, "chat.png")); b.close()
check("no page errors", not errors, errors); print(n - fails, "of", n); sys.exit(1 if fails else 0)
