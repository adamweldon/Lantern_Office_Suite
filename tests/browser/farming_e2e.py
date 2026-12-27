# farming_e2e.py -- the Farming tile in a real browser (Chromium through
# Playwright), after its audit (content lane, 2026-12-01). Not part of npm test.
#  - the tile: three groups, every one of the twelve topics opens with Print
#    and Close and closes with Esc; the crop table of fourteen rows;
#  - the count typed into as a person types: 0.3 m at 10 cm is 30 plants (it
#    was 20), a bed smaller than a spacing says so, a missing figure is asked
#    for, and the browser's own number box does not call 0.5 cm invalid;
#  - a lesson's lists stand under headings; the help guide;
#  - on a phone's width nothing runs off the side, the table scrolls in its
#    own box;
#  - =PLANTS typed into a sheet cell gives the same count.
# Screenshots go in the folder given (default: the system temp folder).
# Usage: python3 tests/browser/farming_e2e.py [output folder]
import json, os, re, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = sys.argv[1] if len(sys.argv) > 1 else tempfile.gettempdir()
os.makedirs(OUT, exist_ok=True)
PORT = 8137
fails = []


def ok(name, cond, info=""):
    print(("PASS  " if cond else "FAIL  ") + name + ("" if cond else "  " + str(info)[:700]))
    if not cond:
        fails.append(name)


srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"], cwd=os.path.join(ROOT, "site"),
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1100, "height": 1000})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
        pg.goto("http://127.0.0.1:%d/index.html#farming" % PORT)
        pg.wait_for_function("!!(window.Lantern && Lantern.farmPlants && document.querySelectorAll('table.data tbody tr').length === 14)", timeout=30000)
        VER = json.load(open(os.path.join(ROOT, "package.json")))["version"]
        ok("the built site is this version (" + VER + ")", pg.evaluate("Lantern.version") == VER, pg.evaluate("Lantern.version"))

        # --- the tile ---
        heads = pg.eval_on_selector_all("h2", "els => els.map(e => e.textContent)")
        ok("three groups, then the count and the table", heads[:5] == ["Soil", "Growing", "Seed", "How many plants fit?", "Common crops (general guide)"], heads)
        names = pg.eval_on_selector_all("button.tile .name", "els => els.map(e => e.textContent)")
        bad = []
        nolist = []
        for n in names:
            pg.locator("button.tile", has_text=n).first.click()
            ov = pg.locator(".lesson-overlay")
            if ov.count() != 1 or len(ov.locator(".lesson-body").inner_text()) < 250 or ov.locator(".guide-head button").all_inner_texts() != ["Print", "Notes", "Close"]:
                bad.append(n)
            elif ov.locator(".lesson-body h3").count() < 1 or ov.locator(".lesson-body li").count() < 3:
                nolist.append(n)
            if n == "Manure on food crops":
                pg.screenshot(path=os.path.join(OUT, "farming_manure_lesson.png"), full_page=False)
            pg.keyboard.press("Escape")
            if pg.locator(".lesson-overlay").count():
                bad.append(n + " (did not close)")
        ok("all %d topics open with Print and Close, and Esc closes them" % len(names), len(names) == 12 and not bad, bad)
        ok("...and each has its headings and its lists", not nolist, nolist)
        t = pg.locator("table.data").inner_text()
        ok("the crop table: pumpkin apart from summer squash, days counted from planting out for tomato, no number for a tomato seed's depth",
           "Pumpkin" in t and "Summer squash / courgette" in t and "65-85 from planting out" in t and "twice the seed's width" in t and "Squash / pumpkin" not in t, t[:400])
        pg.screenshot(path=os.path.join(OUT, "farming_tile.png"), full_page=True)

        # --- the count, typed into ---
        L_ = pg.locator("input[aria-label='Bed length in metres']")
        W_ = pg.locator("input[aria-label='Bed width in metres']")
        S_ = pg.locator("input[aria-label='Spacing in centimetres']")
        res = pg.locator(".physresult")
        L_.fill("0.3"); W_.fill("1"); S_.fill("10")
        ok("0.3 m by 1 m at 10 cm: 30 plants, 10 rows of 3 (it said 20)", re.sub(r"\s+", " ", res.inner_text()) == "30 plants (10 rows of 3)", res.inner_text())
        L_.fill("0.6"); W_.fill("0.6"); S_.fill("20")
        ok("0.6 m square at 20 cm: 9 plants", res.inner_text().startswith("9 plants"), res.inner_text())
        L_.fill("0.05"); W_.fill("1"); S_.fill("10")
        ok("a bed smaller than one spacing says so", "smaller than one spacing" in res.inner_text(), res.inner_text())
        L_.fill("3"); W_.fill(""); S_.fill("10")
        ok("a missing figure is asked for", "Fill the bed" in res.inner_text(), res.inner_text())
        L_.fill("3"); W_.fill("1"); S_.fill("0.5")
        ok("a spacing of half a centimetre is counted, and the browser does not mark the box invalid", res.inner_text().startswith("120000 plants") and pg.evaluate("document.querySelector(\"input[aria-label='Spacing in centimetres']\").validity.valid"), res.inner_text())
        L_.fill("4"); W_.fill("1.2"); S_.fill("30")
        pg.locator("button", has_text="Count").click()
        ok("the Count button: 4 m by 1.2 m at 30 cm is 52 plants", res.inner_text().startswith("52 plants"), res.inner_text())

        # --- the help guide ---
        if pg.locator("button[aria-label='Help']").count():
            pg.locator("button[aria-label='Help']").first.click()
        else:
            pg.locator("button", has_text=re.compile(r"^\?|Help")).first.click()
        time.sleep(0.3)
        gtxt = pg.evaluate("document.body.innerText")
        ok("the help guide: the groups, manure, where the figures come from", "Farming - Help & Tutorial" in gtxt and "Manure on food crops" in gtxt and "Where the figures come from" in gtxt, gtxt[:200])
        pg.keyboard.press("Escape")
        if pg.locator(".guide-overlay").count():
            pg.locator(".guide-overlay button", has_text="Close").first.click()

        # --- the crop table as a lesson, and =PLANTS in the formula engine the sheet uses ---
        ok("the crop table is a lesson Chat can read", pg.evaluate("!!Lantern.mathLessons.get('farm_crops') && /Carrot:<\\/b> 5 cm apart/.test(Lantern.mathLessons.get('farm_crops').html)"))
        ok("=PLANTS(0.3,1,10) is 30 in a cell", pg.evaluate("Lantern.assist.run('=PLANTS(0.3,1,10)').value") == 30)

        # --- a phone's width ---
        ph = b.new_page(viewport={"width": 360, "height": 740})
        ph.goto("http://127.0.0.1:%d/index.html#farming" % PORT)
        ph.wait_for_function("document.querySelectorAll('table.data tbody tr').length === 14", timeout=30000)
        wide = ph.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        ok("on a phone's width the page does not run off the side", wide <= 2, wide)
        ph.locator("button.tile", has_text="Knowing your soil").first.click()
        wide2 = ph.evaluate("(function(){var b=document.querySelector('.lesson-body');return b.scrollWidth-b.clientWidth;})()")
        ok("...nor does a lesson", wide2 <= 2, wide2)
        ph.screenshot(path=os.path.join(OUT, "farming_phone_lesson.png"), full_page=False)
        ph.keyboard.press("Escape")
        ph.screenshot(path=os.path.join(OUT, "farming_phone.png"), full_page=True)

        ok("no page errors", not errs, errs)
        b.close()
finally:
    srv.terminate()

print("\n%d FARMING BROWSER FAILURES" % len(fails) if fails else "\nALL FARMING BROWSER CHECKS PASS")
sys.exit(1 if fails else 0)
