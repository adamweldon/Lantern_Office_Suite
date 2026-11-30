# ai_doors_e2e.py -- the doors (1.24.44) in a real browser (Chromium via Playwright), end to end as a person meets them:
# a film on the Video tile's Timeline, a sheet open in Sheets and a PDF open in the PDF tile, each changed by asking
# in Chat. The model is a stand-in that answers with the block a model would write. For each: what Lantern tells the
# model about the thing that is open; the plan shown in Chat; that NOTHING has changed before Apply is tapped; the
# change after it, in the tile; and the way back (the tile's Undo; for a sheet, the copy kept beside it). Also: a
# request with nothing open answered by rule with no model call, a LOOK line answered from the open thing, and a
# line that cannot be done sent back once.
# Usage: python3 tests/browser/ai_doors_e2e.py [site/index.html]
import os, sys, json, threading, http.server, socketserver, tempfile, subprocess, shutil
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SITE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "site", "index.html")
OUT = tempfile.mkdtemp(prefix="doors_e2e_")
FF = shutil.which("ffmpeg")
fails = 0; n = 0
def check(name, cond, info=""):
    global fails, n
    n += 1
    print(("PASS  " if cond else "FAIL  ") + name + ("" if cond else "  " + str(info)[:700]))
    if not cond: fails += 1
def P(x): return os.path.join(OUT, x)
if FF:
    def ff(*a): subprocess.run([FF, "-v", "error", "-y"] + list(a), check=True)
    ff("-f", "lavfi", "-i", "testsrc2=size=320x240:rate=30", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000", "-t", "4", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-g", "15", "-c:a", "aac", P("street.mp4"))
    ff("-f", "lavfi", "-i", "smptehdbars=size=320x240:rate=30", "-f", "lavfi", "-i", "sine=frequency=660:sample_rate=48000", "-t", "3", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-g", "15", "-c:a", "aac", P("garden.mp4"))
from reportlab.pdfgen import canvas as rcanvas
c = rcanvas.Canvas(P("manual.pdf"), pagesize=(400, 500))
for i in range(6):
    c.setFont("Helvetica", 16); c.drawString(40, 440, "Pump manual, page %d" % (i + 1))
    if i == 3: c.drawString(40, 400, "Warranty terms and conditions")
    c.showPage()
c.save()
replies, calls = [], []
def handle(route):
    url = route.request.url
    if url.endswith("/v1/models"): return route.fulfill(status=200, content_type="application/json", body=json.dumps({"data": [{"id": "Qwen3.5-4B-Q4_K_M.gguf"}]}))
    if url.endswith("/props"): return route.fulfill(status=200, content_type="application/json", body=json.dumps({"modalities": {"vision": False}}))
    if "/health" in url: return route.fulfill(status=200, content_type="application/json", body='{"status":"ok"}')
    if "/v1/chat/completions" in url:
        calls.append(json.loads(route.request.post_data or "{}"))
        r = replies.pop(0) if replies else "ANSWER: ok"
        if callable(r): r = r(calls[-1])
        return route.fulfill(status=200, content_type="application/json", body=json.dumps({"choices": [{"message": {"content": r}, "finish_reason": "stop"}], "usage": {"completion_tokens": 20}}))
    if ":8081" in url: return route.abort()
    return route.continue_()
def text_of(m):
    c = m.get("content")
    return c if isinstance(c, str) else " ".join(x.get("text", "") for x in c if isinstance(x, dict))
def sent(i=-1): return "\n".join(text_of(m) for m in calls[i].get("messages", []))
def system(i=-1): return text_of(calls[i].get("messages", [{}])[0])    # Lantern's instructions for that call
def last(i=-1): return text_of(calls[i].get("messages", [{}])[-1])     # what Lantern sent last
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p):
        p = p.split("?")[0]
        if p in ("/", "/index.html"): return SITE
        return os.path.join(os.path.dirname(SITE), os.path.basename(p)) if os.path.exists(os.path.join(os.path.dirname(SITE), os.path.basename(p))) else os.path.join(OUT, os.path.basename(p))
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(); ctx = b.new_context(viewport={"width": 1300, "height": 950}); pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.on("dialog", lambda d: d.accept())
    pg.route("**/*", handle)
    def ev(js, arg=None): return pg.evaluate(js, arg)
    def go(tile):
        ev("(t) => { location.hash = t; }", tile); pg.wait_for_timeout(500)
    def ask(q, wait_calls=None, settle=900):
        n0 = len(calls)
        go("chat")
        pg.locator("input[aria-label='Message']").fill(q)
        pg.locator("button", has_text="Send").first.click()
        if wait_calls is not None:
            for _ in range(100):
                if len(calls) - n0 >= wait_calls: break
                pg.wait_for_timeout(100)
        pg.wait_for_timeout(settle)
        return len(calls) - n0
    def chat_text(): return ev("() => document.body.innerText")
    pg.goto("http://127.0.0.1:%d/index.html#chat" % port)
    pg.wait_for_function("!!(window.Lantern && Lantern.aiDoors && Lantern.aiDoorAct && Lantern.CHAT)", timeout=60000)
    pg.wait_for_selector("input[aria-label='Message']", timeout=30000)
    check("the three doors are there", ev("() => Lantern.aiDoors.list().map(function (d) { return d.id; }).join()") == "video,sheet,pdf")

    # --- nothing open: answered by rule, the model is not asked ---------------------------------------------------
    k = ask("Cut the first 10 seconds off my video", settle=1500)
    t = chat_text()
    check("nothing open: Lantern says so itself and no model is called", k == 0 and "No video is open in the Video tile" in t and "I have changed nothing" in t, (k, t[-400:]))
    k = ask("Delete pages 2 to 4 of my PDF", settle=1500)
    check("nothing open (PDF): the same", k == 0 and "No PDF is open in the PDF tile" in chat_text(), k)

    # --- Sheets ------------------------------------------------------------------------------------------------------
    go("sheet")
    ev("""() => { var L = window.Lantern; var id = L.sheetDocs.create('Shopping', { A1: 'Item', B1: 'Qty', C1: 'Price', D1: 'Cost', A2: 'Bread', B2: '2', C2: '1.5', A3: 'Rice', B3: '5', C3: '0.8', A4: 'Beans', B4: '3', C4: '1.2' }); L.sheetDocs.open(id); window.__sid = id; }""")
    pg.wait_for_timeout(800)
    check("Sheets: the open sheet is the door's thing", ev("() => { var d = Lantern.aiDoors.get('sheet'), th = Lantern.aiDoors.thing(d); return !!th && th.doc.id === window.__sid; }"))
    replies.append("Here is the change.\nMAKE SHEET EDIT: Cost column and total\nfill D2:D4 =B2*C2\ntotal D2:D4 in D5\nset A5 Total\nEND")
    k = ask("Fill in the Cost column of my sheet as Qty times Price and put the total under it", wait_calls=1)
    s = system(0 - k) if k else ""
    check("Sheets: the model is told what is open (cells with their names) and the lines it can write, and no MAKE SHEET table is offered",
          k == 1 and "A2 Bread | B2 2 | C2 1.5" in s and "MAKE SHEET EDIT:" in s and "fill <cells> <formula for the first cell>" in s and "MAKE SHEET: <title>" not in s, s[-1500:])
    t = chat_text()
    check("Sheets: Chat shows what each line did, worked out by Sheets, and an Apply button", "Filled 3 cells, D2:D4" in t and "D5 is now =SUM(D2:D4), which gives 10.6" in t and pg.locator("button", has_text="Apply to the sheet").count() >= 1, t[-900:])
    cells = ev("() => { var D = Lantern.aiDoors; return JSON.parse(JSON.stringify(D.thing(D.get('sheet')).doc.cells)); }")
    check("Sheets: nothing has changed before Apply", "D2" not in cells and "D5" not in cells, cells)
    pg.locator("button", has_text="Apply to the sheet").last.click(); pg.wait_for_timeout(700)
    cells = ev("() => { var D = Lantern.aiDoors; return JSON.parse(JSON.stringify(D.thing(D.get('sheet')).doc.cells)); }")
    check("Sheets: after Apply the sheet has the formulas and the total", cells.get("D2") == "=B2*C2" and cells.get("D4") == "=B4*C4" and cells.get("D5") == "=SUM(D2:D4)" and cells.get("A5") == "Total", cells)
    kept = ev("() => Lantern.sheetDocs.list().filter(function (d) { return /before Chat/.test(d.title); }).map(function (d) { var v = Lantern.sheetDocs.values(d.id); return [d.title, Object.keys(v).filter(function (k) { return v[k] !== '' && v[k] != null; }).length, v.D2 === undefined || v.D2 === '']; })")
    check("Sheets: the sheet as it was is kept beside it", len(kept) == 1 and kept[0][1] == 13 and kept[0][2], kept)
    check("Sheets: Chat says it is done and where the old one is", "Done: 3 changes made to the sheet" in chat_text(), chat_text()[-500:])
    pg.locator("button", has_text="Apply to the sheet").last.click(); pg.wait_for_timeout(400)
    kept2 = ev("() => Lantern.sheetDocs.list().filter(function (d) { return /before Chat/.test(d.title); }).length")
    check("Sheets: a second tap on Apply does nothing more", kept2 == 1, kept2)
    ev("() => Lantern.sheetDocs.open(window.__sid)"); pg.wait_for_timeout(900)
    shown = ev("() => document.body.innerText")
    check("Sheets: the tile shows the new total", "10.6" in shown and ev("() => Lantern.sheetDocs.values(window.__sid).D5") == 10.6, shown[:600])
    # a look: the question answered from the sheet, through a LOOK line Sheets works out
    replies.append("LOOK: =MAX(C2:C4)"); replies.append("ANSWER: The dearest is Bread at 1.5.")
    k = ask("What is the highest price in my sheet?", wait_calls=2)
    s1 = system(0 - k) if k else ""; s2 = last(-1) if k else ""
    check("Sheets, a question about it: the cells go with the question, no MAKE block is offered, and LOOK: =MAX(...) is worked out by Sheets",
          k == 2 and "A2 Bread | B2 2 | C2 1.5" in s1 and "MAKE SHEET" not in s1 and "=MAX(C2:C4) gives 1.5" in s2, (k, s1[-900:], s2[-500:]))
    # a line that cannot be done goes back once, with the reason
    replies.append("MAKE SHEET EDIT: tax\nset E2 =TAXOF(D2)\nEND"); replies.append("MAKE SHEET EDIT: tax\nset E2 =D2*0.1\nEND")
    k = ask("Put a tenth of the cost in E2 of my sheet", wait_calls=2)
    s2 = last(-1) if k else ""
    check("Sheets: a formula Sheets cannot work out goes back once with why, and the corrected line is tried", k == 2 and "does not work in Sheets (#NAME?)" in s2 and "E2 is now =D2*0.1, which gives 0.3" in chat_text(), (k, s2[-700:], chat_text()[-500:]))

    # a plan made for one sheet is not carried over to another opened since: Chat does not keep the button once the
    # person has left it for another tile, and if it did, Apply would refuse (tests/ai_doors.js has that rule)
    replies.append("MAKE SHEET EDIT: salt\nset A6 Salt\nEND")
    k = ask("Put Salt in A6 of my sheet", wait_calls=1)
    ev("""() => { var L = window.Lantern; var id = L.sheetDocs.create('Wages', { A1: 'Name', A2: 'Asha' }); L.sheetDocs.open(id); window.__sid2 = id; }"""); pg.wait_for_timeout(800)
    go("chat")
    left = pg.locator("button", has_text="Apply to the sheet").count()
    if left:
        pg.locator("button", has_text="Apply to the sheet").last.click(); pg.wait_for_timeout(500)
    two = ev("() => { var v1 = Lantern.sheetDocs.values(window.__sid), v2 = Lantern.sheetDocs.values(window.__sid2); return [v1.A6 === undefined || v1.A6 === '', v2.A6 === undefined || v2.A6 === '']; }")
    check("Sheets: a plan made for one sheet changes nothing once another sheet has been opened", two == [True, True] and (left == 0 or "The sheet open now is not the one this plan was made for" in chat_text()), (left, two, chat_text()[-400:]))
    ev("() => Lantern.sheetDocs.open(window.__sid)"); pg.wait_for_timeout(800)

    # --- PDF ---------------------------------------------------------------------------------------------------------
    go("pdf")
    pg.wait_for_selector("text=Open a PDF", timeout=30000)
    pg.set_input_files("input[type=file][accept='application/pdf,.pdf']", P("manual.pdf"))
    pg.wait_for_function("() => Lantern.pdfView && Lantern.pdfView.api && Lantern.pdfView.api.pdf && (Lantern.pdfView.api.pdf.count || Lantern.pdfView.api.pdf.pages.length) === 6", timeout=30000)
    replies.append("LOOK: find warranty"); replies.append("MAKE PDF EDIT: without the warranty page\ndelete pages 4\nrotate pages 1 right\nnumber pages\nEND")
    k = ask("Take the warranty page out of my PDF, turn page 1 to the right and number the pages", wait_calls=2)
    s1 = system(0 - k) if k else ""; s2 = last(-1) if k else ""
    check("PDF: the model is told the PDF's name and pages; LOOK: find ... says which page has the words",
          k == 2 and "manual.pdf" in s1 and "6 pages" in s1 and "delete pages <page numbers>" in s1 and "is on page 4" in s2, (k, s1[-900:], s2[-400:]))
    t = chat_text()
    check("PDF: Chat shows the plan and nothing has changed yet", "Took out page 4; 5 pages left." in t and "Turned page 1 a quarter turn to the right." in t and ev("() => Lantern.pdfView.api.pdf.count || Lantern.pdfView.api.pdf.pages.length") == 6, t[-700:])
    pg.locator("button", has_text="Apply to the PDF").last.click()
    pg.wait_for_function("() => { var p = Lantern.pdfView.api.pdf; return p && (p.count || p.pages.length) === 5; }", timeout=30000)
    pg.wait_for_timeout(800)
    info = ev("""() => { var api = Lantern.pdfView.api, p = api.pdf; return Promise.all([0, 1, 2, 3, 4].map(function (i) { return api.textOf(i).then(function (t) { return t.text; }); })).then(function (ts) { return { n: p.count || p.pages.length, name: api.name, rot: p.pages[0].rotate || 0, texts: ts }; }); }""")
    check("PDF: after Apply the tile shows 5 pages, page 4 gone, page 1 turned, each page numbered",
          info["n"] == 5 and all("Warranty" not in x for x in info["texts"]) and "page 5" in info["texts"][3] and info["rot"] % 360 == 90 and "Page 1 of 5" in info["texts"][0] and "Page 5 of 5" in info["texts"][4] and "(changed)" in info["name"], info)
    check("PDF: Chat says it is done", "Done: 3 changes made to the PDF" in chat_text(), chat_text()[-400:])
    go("pdf"); pg.wait_for_timeout(500)
    undo = pg.locator("button", has_text="Undo")
    if undo.count():
        undo.first.click()
        try:
            pg.wait_for_function("() => { var p = Lantern.pdfView.api.pdf; return p && (p.count || p.pages.length) === 6; }", timeout=15000); back = True
        except Exception: back = False
        check("PDF: the tile's Undo brings the six pages back", back)
    else:
        check("PDF: the tile has an Undo button after the change", False, "no Undo button")

    # --- Video -------------------------------------------------------------------------------------------------------
    if not FF:
        print("SKIP  ffmpeg not here: the Video door is not tried in the browser")
    else:
        go("video")
        pg.wait_for_selector("text=New project from video files", timeout=60000)
        pg.set_input_files(".vd-start input[type=file][multiple]", [P("street.mp4"), P("garden.mp4")])
        pg.wait_for_selector(".vd-lanes", timeout=30000)
        pg.wait_for_function("() => Lantern.video.seq.all(Lantern.video.app.seq).length === 4", timeout=30000)
        def lay(): return ev("() => { var A = Lantern.video.app; return Lantern.video.seq.all(A.seq).map(function (x) { return [x.t.name, x.c.kind, x.c.start, x.c.dur]; }); }")
        before = lay()
        replies.append("MAKE VIDEO EDIT: shorter, with a title\ntrim start 2\ntitle \"Harvest Day\" at 0 for 2\nfade out 1\nEND")
        k = ask("Cut the first 2 seconds off my video, put the title Harvest Day on the start for 2 seconds and fade it out at the end", wait_calls=1)
        s = system(0 - k) if k else ""
        check("Video: the model is told the clips with their numbers and times in seconds, and the lines it can write",
              k == 1 and "1 street.mp4 0 to 4" in s and "2 garden.mp4 4 to 7" in s and "trim start <seconds>" in s and "MAKE VIDEO EDIT:" in s, s[-1500:])
        t = chat_text()
        check("Video: Chat shows what each line did, and the Timeline is untouched before Apply", "Took the first 2 seconds off; the film is now 5 seconds long." in t and "Harvest Day" in t and lay() == before, (t[-600:], lay()))
        pg.locator("button", has_text="Apply to the video").last.click(); pg.wait_for_timeout(800)
        after = lay()
        v1 = [x for x in after if x[0] == "V1"]; titles = [x for x in after if x[1] == "title"]
        check("Video: after Apply the first clip is 2 seconds shorter, the second moved up, and the title is on a track above",
              [x[2:] for x in v1] == [[0, 60], [60, 90]] and len(titles) == 1 and titles[0][2:] == [0, 60] and titles[0][0] != "V1", after)
        check("Video: the last clip fades out over a second", ev("() => { var A = Lantern.video.app, c = A.seq.v[0].clips[A.seq.v[0].clips.length - 1]; return !!c.tout && c.tout.dur === 30 && !('lab' in c); }"))
        go("video"); pg.wait_for_timeout(600)
        check("Video: the change is one step in the tile's History, named for Chat", "Chat:" in ev("() => { var A = Lantern.video.app; return (A.history ? A.history().map(function (h) { return h.name; }).join('|') : document.body.innerText); }"))
        pg.locator(".vd-lanes").first.click(position={"x": 400, "y": 10}); pg.keyboard.press("Control+z"); pg.wait_for_timeout(600)
        check("Video: Ctrl+Z in the tile takes the whole change back", lay() == before, lay())
    check("no page errors", not errs, errs[:3])
    b.close()
srv.shutdown()
print("%d checks, %d failed" % (n, fails))
if fails: sys.exit(1)
print("ALL DOOR E2E CHECKS PASS")
