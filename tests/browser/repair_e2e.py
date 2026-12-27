# repair_e2e.py -- the Repair tile in a real browser (Chromium through
# Playwright), after its audit (content lane, 2026-12-02). Not part of npm test.
#  - the tile: three groups, every one of the eleven topics opens with Print
#    and Close and closes with Esc, each with its headings and lists;
#  - the fault-finder: seven steps, each opens and closes on a click and with
#    the keyboard, one at a time or several together; its two lesson links
#    open their lessons;
#  - the fault-finder as a lesson Chat can read; the help guide; the cards;
#  - on a phone's width nothing runs off the side.
# Screenshots go in the folder given (default: the system temp folder).
# Usage: python3 tests/browser/repair_e2e.py [output folder]
import json, os, re, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = sys.argv[1] if len(sys.argv) > 1 else tempfile.gettempdir()
os.makedirs(OUT, exist_ok=True)
PORT = 8138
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
        pg.goto("http://127.0.0.1:%d/index.html#repair" % PORT)
        pg.wait_for_function("!!(window.Lantern && Lantern.repairLadder && document.querySelectorAll('button[aria-expanded]').length === 7)", timeout=30000)
        VER = json.load(open(os.path.join(ROOT, "package.json")))["version"]
        ok("the built site is this version (" + VER + ")", pg.evaluate("Lantern.version") == VER, pg.evaluate("Lantern.version"))

        # --- the tile ---
        heads = pg.eval_on_selector_all("h2", "els => els.map(e => e.textContent)")
        ok("three groups, then the fault-finder", heads[:4] == ["Start here", "Bicycle", "Engines", "Fault-finder: the engine won't start"], heads)
        names = pg.eval_on_selector_all("button.tile .name", "els => els.map(e => e.textContent)")
        bad = []
        nolist = []
        for n in names:
            pg.locator("button.tile", has_text=n).first.click()
            ov = pg.locator(".lesson-overlay")
            if ov.count() != 1 or len(ov.locator(".lesson-body").inner_text()) < 250 or ov.locator(".guide-head button").all_inner_texts() != ["Print", "Notes", "Close"]:
                bad.append(n)
            elif n != "How a bicycle works" and (ov.locator(".lesson-body h3").count() < 1 or ov.locator(".lesson-body li").count() < 3):
                nolist.append(n)
            if n == "Running a generator safely":
                pg.screenshot(path=os.path.join(OUT, "repair_generator_lesson.png"), full_page=False)
            pg.keyboard.press("Escape")
            if pg.locator(".lesson-overlay").count():
                bad.append(n + " (did not close)")
        ok("all %d topics open with Print and Close, and Esc closes them" % len(names), len(names) == 11 and not bad, bad)
        ok("...and each but How a bicycle works has its headings and its lists", not nolist, nolist)
        pg.locator("button.tile", has_text="Brakes").first.click()
        pg.locator(".lesson-overlay .guide-head button", has_text="Close").click()
        ok("the Close button closes a lesson", pg.locator(".lesson-overlay").count() == 0)

        # --- the fault-finder ---
        steps = pg.locator("button[aria-expanded]")
        shown = lambda i: pg.evaluate("i => getComputedStyle(document.querySelectorAll('button[aria-expanded]')[i].nextSibling).display", i)
        ok("seven steps, all closed", steps.count() == 7 and all(shown(i) == "none" for i in range(7)))
        wrong = []
        for i in range(7):
            steps.nth(i).click()
            body = pg.evaluate("i => document.querySelectorAll('button[aria-expanded]')[i].nextSibling.innerText", i)
            if shown(i) != "block" or steps.nth(i).get_attribute("aria-expanded") != "true" or "Check:" not in body or "What to do:" not in body:
                wrong.append(i + 1)
        ok("each step opens on a click, with what to check and what to do, and says it is open", not wrong, wrong)
        ok("...several stay open together", all(shown(i) == "block" for i in range(7)))
        pg.screenshot(path=os.path.join(OUT, "repair_ladder_open.png"), full_page=True)
        for i in range(7):
            steps.nth(i).click()
        ok("...and each closes on a second click", all(shown(i) == "none" for i in range(7)) and all(steps.nth(i).get_attribute("aria-expanded") == "false" for i in range(7)))
        steps.nth(2).focus()
        pg.keyboard.press("Enter")
        ok("a step opens with the keyboard (Enter), and closes with Space", shown(2) == "block" and (pg.keyboard.press("Space") or True) and shown(2) == "none", shown(2))
        steps.nth(3).click()
        t4 = pg.evaluate("document.querySelectorAll('button[aria-expanded]')[3].nextSibling.innerText")
        ok("step 4 says not to crank with the plug out, and to take the gap from the manual", "Do not crank the engine with the plug out" in t4 and "figure in your engine's manual" in t4, t4[:300])
        links = pg.locator(".convbox .lessonlink")
        opened = []
        for i in range(links.count()):
            links.nth(i).click()
            time.sleep(0.2)
            opened.append(pg.locator(".lesson-overlay").count())
            pg.keyboard.press("Escape")
        ok("the fault-finder's two lesson links (debugging; records) open their lessons", opened == [1, 1], opened)

        # --- the help guide ---
        if pg.locator("button[aria-label='Help']").count():
            pg.locator("button[aria-label='Help']").first.click()
        else:
            pg.locator("button", has_text=re.compile(r"^\?|Help")).first.click()
        time.sleep(0.3)
        gtxt = pg.evaluate("document.body.innerText")
        ok("the help guide: the groups, safety first, where it comes from", "Repair - Help & Tutorial" in gtxt and "Start here:" in gtxt and "Safety first" in gtxt and "Where it comes from" in gtxt, gtxt[:200])
        pg.keyboard.press("Escape")
        if pg.locator(".guide-overlay").count():
            pg.locator(".guide-overlay button", has_text="Close").first.click()

        # --- what Chat can read, and the cards ---
        ok("the fault-finder is a lesson Chat can read, with all seven steps", pg.evaluate("(Lantern.mathLessons.get('rep_nostart').html.match(/<li>/g) || []).length") == 7)
        ok("Chat is given the generator lesson, with whose 20 feet it is, for the question a person asks",
           pg.evaluate("(function(){var p=Lantern.suite.passages('How far from the house should a generator be?','How far from the house should a generator be?',{detail:true,max:3,strong:true})[0];return !!p&&p.key==='rep_generator'&&/In the United States/.test(p.text)&&/20 feet/.test(p.text);})()"))
        ok("the Repair Essentials deck has its fourteen cards", pg.evaluate("Lantern.cardDecks.filter(function(d){return d.title==='Repair Essentials';})[0].cards.length") == 14)

        # --- a phone's width ---
        ph = b.new_page(viewport={"width": 360, "height": 740})
        ph.goto("http://127.0.0.1:%d/index.html#repair" % PORT)
        ph.wait_for_function("document.querySelectorAll('button[aria-expanded]').length === 7", timeout=30000)
        for i in range(7):
            ph.locator("button[aria-expanded]").nth(i).click()
        wide = ph.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        ok("on a phone's width the page does not run off the side, with every step open", wide <= 2, wide)
        ph.screenshot(path=os.path.join(OUT, "repair_phone.png"), full_page=True)
        ph.locator("button.tile", has_text="Chain & gears").first.click()
        wide2 = ph.evaluate("(function(){var b=document.querySelector('.lesson-body');return b.scrollWidth-b.clientWidth;})()")
        ok("...nor does a lesson", wide2 <= 2, wide2)
        ph.screenshot(path=os.path.join(OUT, "repair_phone_lesson.png"), full_page=False)

        ok("no page errors", not errs, errs)
        b.close()
finally:
    srv.terminate()

print("\n%d REPAIR BROWSER FAILURES" % len(fails) if fails else "\nALL REPAIR BROWSER CHECKS PASS")
sys.exit(1 if fails else 0)
