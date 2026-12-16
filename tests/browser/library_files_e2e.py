# library_files_e2e.py -- Lantern's own reader of the library's files, in a real browser (Chromium via Playwright), as a
# person meets it (orders R9 and R10 of agent/orders/2026-12-15-reader; contracts C2, C3, C8, C9 and C10 of PLAN.md and
# spec.md). The built page (site/index.html) is opened twice: served over http by this test, and as a file://. In each:
# the AI app's section "Offline library on this device" (aiPanels id "library-files") is given the two new-format
# fixture ZIMs of tests/fixtures/zim/; the books are listed with their article counts and "titles only"; the library
# is ready at lantern-library:/; a lookup gives a source; the library panel's search box links lantern-library:/content/;
# the link opens the article view #lantern-library-view (title, sections, text, inert HTML); a link inside it opens
# another article and Back returns; a link to an article not in the file and one that leaves the file are said; Escape
# closes; nothing goes to any host but the page's own (the Kiwix address the engine always tries when served is
# answered with a refusal and allowed); no page error. Reading on (C9): ARTICLE: lines through Chat with a scripted
# model when served, and Lantern.libraryReadOn.run directly in both.
# Usage: python3 tests/browser/library_files_e2e.py [site/index.html]
import json, os, sys, threading, http.server, socketserver
from playwright.sync_api import sync_playwright, TimeoutError as PWTimeout
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SITE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "site", "index.html")
SITE_DIR = os.path.dirname(SITE)
ZDIR = os.path.join(ROOT, "tests", "fixtures", "zim")
BOOK, BOOK2 = "wikipedia_en_climate_change_mini_2024-06", "wikipedia_en_all_mini_2026-09"
ZIMS = [os.path.join(ZDIR, BOOK + ".zim"), os.path.join(ZDIR, BOOK2 + ".zim")]
for z in ZIMS + [SITE]:
    if not os.path.exists(z):
        print("missing: " + z); sys.exit(1)
REF = {b: json.load(open(os.path.join(ZDIR, b + ".json"), encoding="utf-8")) for b in (BOOK, BOOK2)}
COUNTS = {b: len(REF[b].get("titleListV1") or []) for b in (BOOK, BOOK2)}   # C3: articleCount = the v1 listing's length
# The fixtures plant no script of their own (tests/fixtures/zim/README.md lists none), so "no script of the article ran"
# is checked by the view's structure (C8): a sandboxed iframe without allow-scripts, or no <script> and no on* attribute.
PLANTED_GLOBAL = None

fails = 0; n = 0
def check(name, cond, info=""):
    global fails, n
    n += 1
    print(("PASS  " if cond else "FAIL  ") + name + ("" if cond else "  " + str(info)[:700]))
    if not cond: fails += 1
    return cond

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p):
        p = p.split("?")[0].split("#")[0]
        if p in ("/", "/index.html"): return SITE
        return os.path.join(SITE_DIR, p.lstrip("/"))
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
ORIGIN = "http://127.0.0.1:%d" % port

def run_mode(pw, mode):
    print("--- %s ---" % mode)
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={"width": 1200, "height": 900})
    pg = ctx.new_page()
    errs, cons, reqs, popups, calls, replies = [], [], [], [], [], []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.on("console", lambda m: cons.append(m.text[:300]) if m.type == "error" else None)
    pg.on("request", lambda r: reqs.append(r.url))
    ctx.on("page", lambda p: popups.append(p.url))
    def handle(route):
        url = route.request.url
        if mode == "served" and url.startswith(ORIGIN):
            if url.endswith("/v1/models"): return route.fulfill(status=200, content_type="application/json", body=json.dumps({"data": [{"id": "scripted"}]}))
            if url.endswith("/props"): return route.fulfill(status=200, content_type="application/json", body=json.dumps({"modalities": {"vision": False}}))
            if "/health" in url: return route.fulfill(status=200, content_type="application/json", body='{"status":"ok"}')
            if "/v1/chat/completions" in url:
                calls.append(json.loads(route.request.post_data or "{}"))
                r = replies.pop(0) if replies else "ANSWER: Not in my library."
                if callable(r): r = r(calls[-1])
                return route.fulfill(status=200, content_type="application/json", body=json.dumps({"choices": [{"message": {"content": r}, "finish_reason": "stop"}], "usage": {"completion_tokens": 10}}))
            return route.continue_()
        if url.startswith("file://") or url.startswith("data:") or url.startswith("blob:"): return route.continue_()
        return route.abort()   # the Kiwix address (127.0.0.1:8081) and anything else: refused, and recorded
    pg.route("**/*", handle)
    def ev(js, arg=None): return pg.evaluate(js, arg)
    def wait_js(expr, ms, what):
        try:
            pg.wait_for_function(expr, timeout=ms); return True
        except PWTimeout:
            check(what + " (waited %d s)" % (ms // 1000), False, "timed out"); return False
    url = (ORIGIN + "/index.html") if mode == "served" else ("file://" + SITE)
    pg.goto(url)
    if not wait_js("!!(window.Lantern && Lantern.library && Lantern.aiPanels)", 60000, "the page boots"):
        b.close(); return
    missing = ev("""() => ['libraryLocal', 'libraryFiles', 'libraryDoc', 'libraryView', 'libraryReadOn', 'zim', 'zimSource']
        .filter(k => !window.Lantern[k])""")
    panel_there = ev("() => (Lantern.aiPanels || []).some(p => p && p.id === 'library-files')")
    if not check("the reader is built into the page (Lantern.libraryLocal, libraryFiles, libraryDoc, libraryView, libraryReadOn, zim, zimSource; aiPanels library-files)",
                 not missing and panel_there, {"missing": missing, "panel library-files": panel_there}):
        print("the built page has no reader: rebuild site/index.html after the modules are in (python3 tools/build_site.py)")
        b.close(); return

    # ---- the AI app's section: give it the two files
    ev("() => { location.hash = 'ai'; }")
    sec = pg.locator(".la-sec", has=pg.locator("h3", has_text="Offline library on this device"))
    try:
        sec.first.wait_for(state="attached", timeout=10000)
    except PWTimeout:
        check("the AI app shows the section \"Offline library on this device\"", False, "not found in 10 s"); b.close(); return
    sec = sec.first
    inp = sec.locator("input[type=file]")
    try:
        if inp.count() > 0:
            inp.first.set_input_files(ZIMS)
        else:
            btn = sec.locator("button", has_text="Open library files")
            with pg.expect_file_chooser(timeout=10000) as fc:
                btn.first.click()
            fc.value.set_files(ZIMS)
    except Exception as e:
        check("the two ZIM files are given to the section (its file input, or the chooser of \"Open library files...\")", False, str(e)[:300]); b.close(); return
    if not wait_js("() => Lantern.library.ready() && Lantern.library.endpoint() === 'lantern-library:/' && Lantern.libraryLocal.books().length === 2",
                   15000, "both books open and the library ready at lantern-library:/"):
        print("state: " + json.dumps(ev("() => ({ready: Lantern.library.ready(), ep: Lantern.library.endpoint(), st: Lantern.library.state, books: (Lantern.libraryLocal.books() || []).length})"))[:600])
        b.close(); return
    check("the library is ready and its endpoint is lantern-library:/", True)
    try:
        pg.wait_for_function("(t) => t.every(x => document.body.innerText.indexOf(x) >= 0)", arg=["Climate change by Wikipedia", "Wikipedia"], timeout=5000)
    except PWTimeout:
        pass
    st = sec.inner_text()
    check("the section lists both books with their article counts (%d and %d) and the words \"titles only\"" % (COUNTS[BOOK], COUNTS[BOOK2]),
          "Climate change by Wikipedia" in st and "Wikipedia" in st and str(COUNTS[BOOK]) in st and str(COUNTS[BOOK2]) in st and "titles only" in st, st[:600])
    lk = ev("() => Lantern.library.lookup('How tall is Mount Everest?').then(r => r && r.sources.map(s => ({title: s.title, url: s.url})))")
    check("Lantern.library.lookup(\"How tall is Mount Everest?\") gives a source, linked at lantern-library:/content/",
          bool(lk) and lk[0]["title"] == "Mount Everest" and lk[0]["url"].startswith("lantern-library:/content/" + BOOK2 + "/"), lk)

    # ---- the library panel's own search box
    lib = pg.locator(".la-sec", has=pg.locator("h3", has_text="Offline library (encyclopedia)")).first
    lib.locator("input[aria-label='Library search']").fill("glacier")
    lib.locator("button", has_text="Search").first.click()
    link = lib.locator("a[href^='lantern-library:/content/']")
    try:
        link.first.wait_for(state="visible", timeout=15000)
    except PWTimeout:
        check("the library panel's search finds Glacier and links it at lantern-library:/content/", False, lib.inner_text()[-500:]); b.close(); return
    href = link.first.get_attribute("href")
    check("the library panel's search finds Glacier and links it at lantern-library:/content/", href == "lantern-library:/content/" + BOOK + "/Glacier", href)

    # ---- the article view (C8)
    page_url = pg.url
    link.first.click()
    view = pg.locator("#lantern-library-view")
    try:
        view.wait_for(state="visible", timeout=10000)
    except PWTimeout:
        check("a click on the link opens the view #lantern-library-view", False, "not visible in 10 s"); b.close(); return
    def frames_text():
        out = []
        for i in range(view.locator("iframe").count()):
            try: out.append(view.locator("iframe").nth(i).content_frame.locator("body").inner_text(timeout=3000))
            except Exception: pass
        return "\n".join(out)
    def vtext(): return view.inner_text() + "\n" + frames_text()
    def wait_view(words, ms=8000):
        for _ in range(ms // 100):
            t = vtext()
            if all(w in t for w in words): return True, t
            pg.wait_for_timeout(100)
        return False, vtext()
    okv, t = wait_view(["Glacier", "Movement", "Melting", "A glacier is a body of ice"])
    check("the view shows the article's title, its sections and its text (Glacier)", okv and pg.url == page_url, t[:600])
    check("the view says once that pictures are not shown", t.count("Pictures are not shown yet.") == 1, t[:300])
    cur = ev("() => Lantern.libraryView.isOpen() && Lantern.libraryView.current()")
    check("libraryView.isOpen() and current() name the article", bool(cur) and cur.get("book") == BOOK and cur.get("path") == "Glacier" and cur.get("title") == "Glacier", cur)
    a11y = ev("""() => { var v = document.getElementById('lantern-library-view'), d = v.getAttribute('role') === 'dialog' ? v : v.querySelector('[role=dialog]');
        var close = Array.prototype.filter.call(v.querySelectorAll('button'), b => /^\\s*Close/.test(b.textContent))[0];
        return {dialog: !!d, label: !!(d && (d.getAttribute('aria-label') || d.getAttribute('aria-labelledby'))), focus: v.contains(document.activeElement), close: !!close}; }""")
    check("the view is a dialog with a label, focus is in it, Close is a button", a11y["dialog"] and a11y["label"] and a11y["focus"] and a11y["close"], a11y)
    inert = ev("""() => { var v = document.getElementById('lantern-library-view'), fr = v.querySelectorAll('iframe'), bad = [];
        Array.prototype.forEach.call(fr, f => { var s = f.getAttribute('sandbox'); if (s === null || /allow-scripts/.test(s)) bad.push('iframe sandbox=' + s); });
        Array.prototype.forEach.call(v.querySelectorAll('script'), () => bad.push('script'));
        Array.prototype.forEach.call(v.querySelectorAll('*'), e => Array.prototype.forEach.call(e.attributes, a => { if (/^on/i.test(a.name)) bad.push(e.tagName + ' ' + a.name); }));
        return {how: fr.length ? 'iframe' : 'nodes', bad: bad}; }""")
    check("the article is inert (%s): no script, no on* attribute, an iframe only sandboxed without allow-scripts" % inert["how"], not inert["bad"], inert)
    if PLANTED_GLOBAL:
        check("no script of the article ran", ev("(g) => window[g] === undefined", PLANTED_GLOBAL))
    else:
        print("SKIP  no script of the article ran: the fixtures plant none (tests/fixtures/zim/README.md); checked by the view's structure above")

    def click_in_view(text):
        loc = view.locator("a", has_text=text)
        if loc.count() > 0:
            loc.first.click(); return True
        for i in range(view.locator("iframe").count()):
            fl = view.locator("iframe").nth(i).content_frame.locator("a", has_text=text)
            if fl.count() > 0:
                fl.first.click(); return True
        return False
    check("Glacier's link \"sea level\" is in the view", click_in_view("sea level"))
    okv, t = wait_view(["Sea level rise", "mean height of the sea"])
    check("a link to another article opens it in the same view", okv and ev("() => (Lantern.libraryView.current() || {}).path") == "Sea_level_rise", t[:400])
    back = view.locator("button", has_text="Back")
    if check("the view has a Back button", back.count() > 0):
        back.first.click()
        okv, t = wait_view(["A glacier is a body of ice"])
        check("Back returns to the article before", okv and ev("() => (Lantern.libraryView.current() || {}).path") == "Glacier", t[:300])
    check("Glacier's link \"albedo\" (with a #fragment) is in the view", click_in_view("albedo"))
    okv, t = wait_view(["Albedo is the fraction", "Snow and ice", "Sea ice", "Clouds"])
    check("Albedo opens, with its sections", okv, t[:400])
    check("Albedo's link to Cloud_feedback (not in the file) is in the view", click_in_view("cloud feedback"))
    okv, t = wait_view(["This library file has no article at that link."], 5000)
    check("a link to an article the file does not have is said, and the view stays", okv and ev("() => (Lantern.libraryView.current() || {}).path") == "Albedo", t[:400])
    check("Albedo's link to an outside page is in the view", click_in_view("an outside page"))
    okv, t = wait_view(["That link leaves this library file."], 5000)
    check("a link that leaves the file is said, and nothing is opened", okv and ev("() => (Lantern.libraryView.current() || {}).path") == "Albedo" and not popups, {"t": t[:300], "popups": popups})
    pg.keyboard.press("Escape")
    try:
        pg.wait_for_function("() => !Lantern.libraryView.isOpen()", timeout=5000)
        closed = not view.is_visible()
    except PWTimeout:
        closed = False
    check("Escape closes the view", closed)

    # ---- reading on (C9)
    act = ev("() => Lantern.libraryReadOn.active()")
    check("libraryReadOn.active() while the reader answers", act is True, act)
    r = ev("() => Lantern.libraryReadOn.run('Mount Everest', 'How tall is Mount Everest?').then(x => JSON.stringify(x))")
    check("ARTICLE: Mount Everest (run directly) gives the article: its title and lead, and the question again",
          bool(r) and "Mount Everest" in r and "8,849" in r and "How tall is Mount Everest?" in r, (r or "")[:500])
    r = ev("() => Lantern.libraryReadOn.run('Albedo', 'What is albedo?').then(x => JSON.stringify(x))")
    check("ARTICLE: Albedo (run directly) gives a block with \"Its sections:\" and the section names (Mount Everest has none in the fixture)",
          bool(r) and "Its sections:" in r and "Snow and ice" in r and "Clouds" in r, (r or "")[:500])
    if mode == "served":
        ev("() => { if (Lantern.ai && Lantern.ai.setChoice) Lantern.ai.setChoice('server'); location.hash = 'chat'; }")
        pg.wait_for_timeout(500)
        n0 = len(calls)
        replies[:] = ["ARTICLE: Albedo", "ANSWER: Albedo is the share of sunlight a surface reflects."]
        try:
            pg.locator("input[aria-label='Message']").fill("What is albedo?")
            pg.locator("button", has_text="Send").first.click()
            for _ in range(200):
                if len(calls) - n0 >= 2: break
                pg.wait_for_timeout(100)
        except Exception as e:
            check("Chat's message box and Send button", False, str(e)[:200])
        def last(c):
            m = (c.get("messages") or [{}])[-1].get("content")
            return m if isinstance(m, str) else json.dumps(m)
        sent = [last(c) for c in calls[n0:]]
        check("Chat: the model's ARTICLE: Albedo is run and the block with \"Its sections:\" goes back to it", len(sent) >= 2 and any("Its sections:" in s and "Snow and ice" in s for s in sent[1:]),
              [s[:300] for s in sent])
    else:
        print("SKIP  Chat with a scripted model: a file page has no model server to stand in for (run directly above)")

    # ---- what went out, and what went wrong
    def allowed(u):
        if u.startswith("data:") or u.startswith("blob:") or u.startswith("about:"): return True
        if mode == "served": return u.startswith(ORIGIN + "/") or u.startswith("http://127.0.0.1:8081/")
        return u.startswith("file://" + SITE_DIR)
    out = [u for u in reqs if not allowed(u)]
    check("no request to any host but the page's own" + (" (and the Kiwix address the engine tries when served)" if mode == "served" else ""), not out, out[:6])
    check("no lantern-library: address was ever requested from the network", not [u for u in reqs if u.startswith("lantern-library:")], [u for u in reqs if u.startswith("lantern-library:")][:4])
    check("no new tab or window was opened", not popups, popups)
    real = [c for c in cons if "Failed to load resource" not in c]
    check("no page error and no console error", not errs and not real, {"pageerror": errs[:4], "console": real[:4]})
    b.close()

with sync_playwright() as pw:
    for mode in ("served", "file"):
        try:
            run_mode(pw, mode)
        except Exception as e:
            check("the %s run finished without an exception" % mode, False, repr(e)[:500])
print(("ALL LIBRARY FILES E2E CHECKS PASS (%d)" % n) if not fails else "%d of %d LIBRARY FILES E2E CHECKS FAILED" % (fails, n))
sys.exit(1 if fails else 0)
