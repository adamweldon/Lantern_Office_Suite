# local_numbers_e2e.py -- a person's own emergency numbers in a real browser
# (Chromium through Playwright; content lane, 2026-12-02). Not part of npm test.
#  - the card on the Health tile: typed into as a person types, Add and Remove,
#    the status line; the page loaded again shows what was typed (it is in the
#    browser's storage); the Backup tile's key list holds it;
#  - a name with markup in it stays text; the box takes no more than 80;
#  - the lesson link opens Emergency telephone numbers with its dated sources;
#  - on a phone's width the card does not run off the side.
# Usage: python3 tests/browser/local_numbers_e2e.py [output folder]
import json, os, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = sys.argv[1] if len(sys.argv) > 1 else tempfile.gettempdir()
os.makedirs(OUT, exist_ok=True)
PORT = 8139
fails = []


def ok(name, cond, info=""):
    print(("PASS  " if cond else "FAIL  ") + name + ("" if cond else "  " + str(info)[:700]))
    if not cond:
        fails.append(name)


srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"], cwd=os.path.join(ROOT, "site"),
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
CARD = ".convbox:has-text('Your emergency numbers')"
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={"width": 1100, "height": 1000})
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
        url = "http://127.0.0.1:%d/index.html#health" % PORT
        pg.goto(url)
        pg.wait_for_function("!!(window.Lantern && Lantern.localNumbers && document.querySelector('input[aria-label=\"Who to call\"]'))", timeout=30000)
        card = pg.locator(CARD)
        ok("the Health tile shows the card with one empty row and no status", card.locator("input").count() == 2 and card.locator("[role=status]").inner_text() == "")
        card.locator("input[aria-label='Who to call']").first.click()
        pg.keyboard.type("Clinic at Mto wa Mbu")
        pg.keyboard.press("Tab")
        pg.keyboard.type("+255 27 253 9000")
        st = card.locator("[role=status]").inner_text()
        ok("typed with the keyboard: saved, and the card says where and that clearing the browser removes it", "Saved in this browser on this device" in st and "clearing the browser's data removes them" in st and "Backup tile" in st, st)
        card.locator("button", has_text="Add a number").click()
        ok("Add a number puts the cursor in the new row", pg.evaluate("document.activeElement === document.querySelectorAll('input[aria-label=\"Who to call\"]')[1]"))
        pg.keyboard.type("<img src=x onerror=alert(1)> Dr. O'Brien")
        pg.keyboard.press("Tab")
        pg.keyboard.type("112 / 999")
        long = "9" * 120
        card.locator("button", has_text="Add a number").click()
        pg.keyboard.press("Tab")
        pg.keyboard.type(long)
        ok("a box takes no more than 80 characters as typed", len(card.locator("input[aria-label='Telephone number']").nth(2).input_value()) == 80)
        pg.screenshot(path=os.path.join(OUT, "local_numbers_card.png"), full_page=False)
        pg.reload()
        pg.wait_for_function("!!(window.Lantern && Lantern.localNumbers && document.querySelector('input[aria-label=\"Who to call\"]'))", timeout=30000)
        vals = pg.locator(CARD).locator("input").evaluate_all("els => els.map(e => e.value)")
        ok("the page loaded again: every row is there as typed, as text", vals == ["Clinic at Mto wa Mbu", "+255 27 253 9000", "<img src=x onerror=alert(1)> Dr. O'Brien", "112 / 999", "", "9" * 80] and pg.locator(CARD).locator("img").count() == 0, vals)
        ok("it is in the store, so the Backup tile's file holds it", pg.evaluate("Lantern.store.keys().indexOf('localNumbers') >= 0 && Lantern.store.get('localNumbers').length === 3"))
        pg.locator(CARD).locator("button", has_text="Remove").nth(2).click()
        pg.locator(CARD).locator("button", has_text="Remove").nth(1).click()
        ok("Remove takes a row away and saves", pg.evaluate("JSON.stringify(Lantern.localNumbers.list())") == json.dumps([{"who": "Clinic at Mto wa Mbu", "number": "+255 27 253 9000"}], separators=(",", ":")), pg.evaluate("JSON.stringify(Lantern.localNumbers.list())"))
        pg.locator(CARD).locator(".lessonlink").click()
        time.sleep(0.3)
        ov = pg.locator(".lesson-overlay")
        txt = ov.inner_text() if ov.count() else ""
        ok("the link opens Emergency telephone numbers, with the countries, and its dated sources under it", "Emergency telephone numbers" in txt and "India: 112" in txt and "United States: 911" in txt and txt.index("India: 112") < txt.index("United States: 911") < txt.index("New Zealand: 111") and "Read on 2 December 2026" in txt, txt[:300])
        pg.screenshot(path=os.path.join(OUT, "local_numbers_lesson.png"), full_page=False)
        pg.keyboard.press("Escape")
        # the Repair lesson that points here shows its dated citation
        pg.evaluate("Lantern.mathLessons.open('rep_safety')")
        time.sleep(0.3)
        txt = pg.locator(".lesson-overlay").inner_text()
        ok("Fuel, oil and safety: MedlinePlus's statement, and the citation dated at the bottom", "MedlinePlus (the United States National Library of Medicine, Gasoline poisoning, reviewed 14 October 2025) states: give the person water or milk at once" in txt and txt.rstrip().endswith("Checked against these in December 2026.") and "review date 14 October 2025, read on 2 December 2026" in txt, txt[-400:])
        pg.keyboard.press("Escape")
        # a phone's width (the same storage)
        ph = ctx.new_page()
        ph.set_viewport_size({"width": 360, "height": 740})
        ph.goto(url)
        ph.wait_for_function("!!document.querySelector('input[aria-label=\"Who to call\"]')", timeout=30000)
        wide = ph.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        ok("on a phone's width the card does not run off the side, and shows the saved row", wide <= 2 and ph.locator("input[aria-label='Who to call']").first.input_value() == "Clinic at Mto wa Mbu", wide)
        ph.screenshot(path=os.path.join(OUT, "local_numbers_phone.png"), full_page=False)
        ok("no page errors", not errs, errs)
        b.close()
finally:
    srv.terminate()

print("\n%d LOCAL NUMBERS BROWSER FAILURES" % len(fails) if fails else "\nALL LOCAL NUMBERS BROWSER CHECKS PASS")
sys.exit(1 if fails else 0)
