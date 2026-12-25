# review_voice_standin_1267.py -- what the review of VOICE and VOICE_STANDIN shows only in a real browser: Writer and PDF
# read aloud in Chromium with its real sound engine and no voice of its own, how long the page stands still meanwhile, a
# device whose voices come late, and a browser with no sound. Rows wrong today are KNOWN; the numbers are the findings of
# tests/fixtures/review_1267_voice_standin/FINDINGS.md. The jsdom rows are in tests/review_voice_standin_1267.js.
# Usage: python3 tests/browser/review_voice_standin_1267.py [Lantern_Office_Suite.html]
import os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PAGE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "Lantern_Office_Suite.html")
KNOWN = {}
right = known = now = bad = 0
def ok(name, cond, info=""):
    global right, known, now, bad
    if name in KNOWN and cond: now += 1; print("KNOWN NOW RIGHT  (%d) %s" % (KNOWN[name], name), flush=True)
    elif name in KNOWN: known += 1; print("KNOWN (%d) %s  got %s" % (KNOWN[name], name, str(info)[:300]), flush=True)
    elif cond: right += 1; print("PASS  " + name, flush=True)
    else: bad += 1; print("FAIL  %s  got %s" % (name, str(info)[:500]), flush=True)
def pdf(lines):
    s = "BT /F1 9 Tf 40 760 Td 11 TL " + " ".join("(%s) Tj T*" % l.replace("(", "\\(").replace(")", "\\)") for l in lines) + " ET"
    o = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>", "<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>", "<</Length %d>>stream\n%s\nendstream" % (len(s), s), "<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>"]
    b, at = "%PDF-1.4\n", []
    for i, x in enumerate(o): at.append(len(b)); b += "%d 0 obj\n%s\nendobj\n" % (i + 1, x)
    n = len(b); b += "xref\n0 6\n0000000000 65535 f \n" + "".join("%010d 00000 n \n" % a for a in at) + "trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n%d\n%%%%EOF" % n
    return b.encode("latin-1")
def page(b, before=""):
    c = b.new_context(); g = c.new_page(); g.errs = []; g.on("pageerror", lambda e: g.errs.append(str(e)))
    c.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("file:", "blob:", "data:")) else r.abort())
    if before: g.add_init_script(before)
    g.goto("file://" + PAGE); g.wait_for_function("window.Lantern && document.querySelectorAll('.tile').length > 20", timeout=120000); return g
def write(g, js):
    g.evaluate("() => { const id = Lantern.writerDocs.create('T', %s); Lantern.writerDocs.open(id); }" % js); g.wait_for_timeout(900)
    g.get_by_role("button", name="Read aloud", exact=True).first.click(); g.wait_for_timeout(200); g.locator(".lc-panel button", has_text="Read").first.click()
def now_says(g): return g.locator(".lc-saynow").text_content()
def open_pdf(g, lines):
    g.evaluate("() => { location.hash = 'home' }"); g.wait_for_timeout(200); g.evaluate("() => { location.hash = 'pdf' }"); g.wait_for_timeout(600)
    g.locator("input[type=file]").first.set_input_files({"name": "t.pdf", "mimeType": "application/pdf", "buffer": pdf(lines)}); g.get_by_role("button", name="Read aloud", exact=True).wait_for(timeout=20000)
# since the fourth ruling (agent/orders/2026-12-24-voice-floor/RULING.md) Lantern's own voice reads no PDF page: a press says so, nothing sounds and the button stays
PDF_SAYS = "Lantern's own voice does not read PDF pages: a PDF's text can lack what the page shows. Read it on the screen."
def refused(g):
    g.wait_for_timeout(300); a = g.evaluate("t => [document.body.innerText.indexOf(t) >= 0, speechSynthesis.speaking || speechSynthesis.pending]", PDF_SAYS)
    return (a == [True, False] and g.get_by_role("button", name="Stop reading").count() == 0 and g.get_by_role("button", name="Read aloud", exact=True).count() == 1, a)
def ended(g, ms):
    try: g.wait_for_function("[].some.call(document.querySelectorAll('button'), b => b.textContent === 'Read aloud')", timeout=ms); return True
    except Exception: return False
VOICES = """(() => { let list = [], hear = []; window.__device = []; class U { constructor(t) { this.text = t; this.lang = ''; this.voice = null; this.rate = this.pitch = this.volume = 1; } }
  const S = { speaking: false, pending: false, paused: false, getVoices: () => { if (!list.length) setTimeout(() => { if (list.length) return; list = [{name: 'Alice', lang: 'en-US'}]; hear.forEach(f => f({type: 'voiceschanged'})); }, 30); return list; },
    speak: u => { window.__device.push(u.text); setTimeout(() => u.onend && u.onend({type: 'end'}), 50); }, cancel() {}, pause() {}, resume() {}, addEventListener: (t, f) => hear.push(f), removeEventListener() {} };
  Object.defineProperty(window, 'speechSynthesis', {value: S, configurable: true}); Object.defineProperty(window, 'SpeechSynthesisUtterance', {value: U, configurable: true}); })();"""
WATCH = "() => { window.__gap = 0; let t = performance.now(); clearInterval(window.__iv); window.__iv = setInterval(() => { const n = performance.now(); window.__gap = Math.max(window.__gap, n - t); t = n; }, 5); }"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    g = page(b); ok("Chromium here has no voice of its own, and lists Lantern's 11", g.evaluate("[Lantern.voice.native.synth ? Lantern.voice.native.synth.getVoices().length : 0, speechSynthesis.getVoices().length]") == [0, 11])
    write(g, "'<p>The pump is on. The tap is shut.</p>'"); g.wait_for_timeout(700); g.locator(".lc-panel button", has_text="Pause").click(); a = g.evaluate("speechSynthesis.paused"); w = now_says(g); g.wait_for_timeout(2500)
    ok("Writer: Pause holds the sentence", a and now_says(g) == w == "Sentence 1 of 2", (a, w, now_says(g))); g.locator(".lc-panel button", has_text="Resume").click()
    try: g.wait_for_function("document.querySelector('.lc-saynow').textContent === 'Finished.'", timeout=9000); a = True
    except Exception: a = now_says(g)
    ok("Writer: Resume goes on to Finished", a is True, a)
    g.locator(".lc-panel button", has_text="Read").first.click() if g.locator(".lc-panel button", has_text="Read").count() else g.locator(".lc-panel button", has_text="Restart").click()
    g.wait_for_timeout(500); g.locator(".lc-panel button", has_text="Stop").click(); g.wait_for_timeout(300); ok("Writer: Stop stops", not g.evaluate("speechSynthesis.speaking"))
    write(g, "Lantern.writerTemplates.filter(t => /Job application/.test(t.title + t.name))[0].html"); g.wait_for_timeout(15000); a = now_says(g); g.wait_for_timeout(6000)
    # since the floor (agent/orders/2026-12-24-voice-floor/RULING.md) this letter, which holds "40 customers", is refused whole; with the figure in words it is read
    ok("Writer: Lantern's own job application letter holds a figure: refused whole, and the panel says so", now_says(g) == a == "Finished. This text has figures: read it on the screen." and not g.errs, (now_says(g), g.errs[:1])); g.errs.clear(); g.evaluate("() => speechSynthesis.cancel()")
    write(g, "Lantern.writerTemplates.filter(t => /Job application/.test(t.title + t.name))[0].html.replace('40 customers', 'forty customers')"); g.wait_for_timeout(15000); a = now_says(g); g.wait_for_timeout(6000)
    ok("Writer reads Lantern's own job application letter past its first gap", now_says(g) != a and now_says(g).startswith("Sentence ") and not g.errs, (a, now_says(g), g.errs[:1])); g.errs.clear(); g.evaluate("() => speechSynthesis.cancel()")
    open_pdf(g, ["The pump is on.", "The tap is shut."]); g.get_by_role("button", name="Read aloud", exact=True).click(); a = refused(g); ok("PDF: Lantern's own voice reads no page: nothing sounds, the sentence says why, the button stays", a[0] and not g.errs, (a, g.errs))
    open_pdf(g, ["Open the valve [see figure 3] slowly."]); g.get_by_role("button", name="Read aloud", exact=True).click(); a = refused(g); ok("PDF: a page with [see figure 3]: the same", a[0] and not g.errs, (a, g.errs[:1])); g.errs.clear(); g.evaluate("() => speechSynthesis.cancel()")
    if g.get_by_role("button", name="Stop reading").count(): g.get_by_role("button", name="Stop reading").click()
    lines = ["%d  gate valve bronze body with rising stem, washer and gland nut" % (100 + i) for i in range(37)]; open_pdf(g, lines); g.evaluate(WATCH); g.get_by_role("button", name="Read aloud", exact=True).click(); g.wait_for_timeout(9000); a = g.evaluate("window.__gap")
    ok("a parts list with no full stop (2,400 characters) in PDF: the page answers again within 5 seconds", a < 5000, "%d ms" % a); print("      stood still %d ms for %d characters" % (a, len(" ".join(lines))))
    (g.get_by_role("button", name="Stop reading").click() if g.get_by_role("button", name="Stop reading").count() else None); g.evaluate(WATCH); g.wait_for_timeout(50); g.evaluate("() => { window.__gap = 0; Lantern.literacyData.say('The cat sat on the mat.') }"); g.wait_for_timeout(1500); a = g.evaluate("window.__gap"); ok("a sentence of Learn to Read: under a quarter of a second to make", a < 250, a)
    open_pdf(g, ["The pump is on and the tap is shut and the tank is full and the light is green."] * 3); g.get_by_role("button", name="Read aloud", exact=True).click(); g.wait_for_timeout(500); g.evaluate("() => { location.hash = 'literacy' }"); g.wait_for_timeout(300); g.get_by_role("button", name="B as in ball").click(); g.wait_for_timeout(1500)
    ok("a letter tapped after PDF was pressed: nothing goes on reading", not g.evaluate("speechSynthesis.speaking || speechSynthesis.pending")); g.evaluate("() => { location.hash = 'pdf' }"); g.wait_for_timeout(700); r = g.get_by_role("button", name="Read aloud", exact=True)
    if r.count(): r.click(); a = refused(g)
    else: a = (False, "no button")
    ok("after a letter tapped in Learn to Read, PDF's button answers at the first press: nothing sounds, the sentence says why", a[0], a); g.close()
    g = page(b, VOICES); g.evaluate("() => { location.hash = 'literacy' }"); g.wait_for_timeout(400); g.get_by_role("button", name="A as in apple").click(); g.wait_for_timeout(1500); a = g.evaluate("window.__device.slice()"); g.get_by_role("button", name="B as in ball").click(); g.wait_for_timeout(300)
    ok("a device whose voices come late: the first letter is read by the device", a == ["A. apple."], a); ok("a device whose voices come late: the second letter is read by the device", g.evaluate("window.__device").count("B. ball.") == 1, g.evaluate("window.__device")); ok("no page error with late voices", not g.errs, g.errs); g.close()
    g = page(b, "delete window.AudioContext; delete window.webkitAudioContext; Object.defineProperty(window, 'AudioContext', {value: undefined}); Object.defineProperty(window, 'webkitAudioContext', {value: undefined}); delete window.speechSynthesis; delete window.SpeechSynthesisUtterance;")
    ok("no sound, no speechSynthesis: the page opens with no error", not g.errs, g.errs); g.evaluate("() => { const id = Lantern.writerDocs.create('T', '<p>The pump is on. The tap is shut.</p>'); Lantern.writerDocs.open(id); }"); g.wait_for_timeout(900); g.get_by_role("button", name="Read aloud", exact=True).first.click(); g.wait_for_timeout(1200)
    a = g.locator(".lc-panel").all_inner_texts(); ok("no sound in the browser: Writer does not say Finished", any("This browser has no speech voice" in t for t in a) and not any("Finished." in t for t in a), a)
    b.close()
print("%d right, %d wrong and known, %d known and now right, %d failed" % (right, known, now, bad))
if not bad: print("ALL REVIEW VOICE STANDIN 1267 BROWSER CHECKS PASS")
sys.exit(1 if bad else 0)
