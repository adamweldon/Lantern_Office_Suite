# review_planner_1273.py -- the review of 1.24.73's Planner in Chromium, real keys: Change, take out and Undo from the keyboard,
# jobs, the reminder (off until ticked, over a full-screen slide show), 360 pixels, and 45 MAKE PLAN replies of earlier runs
# held against what 1.24.72 made of them. Inputs and findings: tests/fixtures/review_1273_planner/.
# KNOWN rows are wrong by finding letter: counted, not failing. A hidden tab, a real loudspeaker and a screen reader are not tried.
# Usage: python3 tests/browser/review_planner_1273.py [page or repository root]
import json, os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PAGE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT
if os.path.isdir(PAGE): PAGE = os.path.join(PAGE, "site", "index.html")
fix = lambda f: json.load(open(os.path.join(ROOT, "tests", "fixtures", "review_1273_planner", f), encoding="utf8"))
n = fails = known = 0
def row(name, good, finding="", seen=""):
    global n, fails, known
    n += 1
    if good and finding: print("mended: make this row a check (%s) %s" % (finding, name), flush=True)
    elif good: print("ok   " + name, flush=True)
    elif finding: known += 1; print("KNOWN (%s) %s  %s" % (finding, name, seen), flush=True)
    else: fails += 1; print("FAIL " + name + "  " + str(seen)[:500], flush=True)
def start(b, at="2027-03-10T08:00:00Z", size=(1000, 800), kept=None):
    g = b.new_context(viewport=dict(width=size[0], height=size[1]), timezone_id="UTC").new_page(); g.errs = []; g.on("pageerror", lambda e: g.errs.append(str(e)))
    g.on("dialog", lambda d: (g.errs.append("asked: " + d.message), d.accept()))
    g.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("file:", "blob:", "data:")) else r.abort()); g.clock.install(time=at)
    g.add_init_script("for(var P=%s,k=0,K=Object.keys(P);k<K.length;k++)localStorage.setItem('lantern.'+K[k],JSON.stringify(P[K[k]]))" % json.dumps(kept or {}))
    g.goto("file://" + PAGE); g.wait_for_function("window.Lantern&&Lantern.plannerDocs&&document.querySelectorAll('main *').length>5", timeout=180000); return g
def plan(g): g.evaluate("location.hash='planner'"); g.wait_for_selector(".cal")
ROWS = "()=>[...document.querySelectorAll('.pl-row .grow')].map(r=>r.innerText)"
FOCUS = "()=>document.activeElement.getAttribute('aria-label')||document.activeElement.textContent"
SAY = "()=>document.querySelector('#pl-say').firstChild.textContent"
BAR = "()=>{var b=document.querySelector('#pl-bell');return b&&b.firstChild.innerText}"
ON = "(n)=>{var o=[];for(var i=0;i<n;i++){var d=new Date(2027,2,1+i,12),s=Lantern.plannerDates.iso(d);Lantern.plannerDocs.on(s).forEach(x=>o.push([s,x.text,x.repeat,x.start].join('|')))}return o.sort()}"
KEPT = "()=>localStorage.getItem('lantern.planner.events')"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"]); g = start(b); plan(g); k = g.keyboard
    # MAKE PLAN
    bad = 0; F = fix("kept_1272.json")["plans"]
    for x in F:
        got = g.evaluate("b=>{var L=Lantern.aiPlan.plan({title:'t',lines:b.split('\\n').slice(1)},'2027-03-10');Lantern.store.set('planner.events',{});L.events.forEach(e=>Lantern.plannerDocs.add(e.date,e.text,e.repeat));return L}", x["block"])
        bad += got != x["plan"] or g.evaluate(ON, 70) != x["on"]
    row("%d MAKE PLAN replies make the plans 1.24.72 made" % len(F), not bad, "", bad)
    # the words changed in the form
    def edit(a, w):
        g.evaluate("t=>{Lantern.store.set('planner.events',{});Lantern.plannerDocs.add('2027-03-10',t,'none');Lantern.plannerDocs.open('2027-03-10')}", a)
        g.click(".pl-row button"); g.fill("#pl-form [aria-label=Event]", w); k.press("Enter"); return g.evaluate("Lantern.plannerDocs.on('2027-03-10')[0].time")
    E = fix("edits.json")
    for a, w in E["stale"]: t = edit(a, w); row("%r changed to %r does not keep the old time" % (a, w), t == "", "A", t)
    for a, w, want in E["right"]: t = edit(a, w); row("%r changed to %r" % (a, w), t == want, "", t)
    # the keyboard alone
    g.evaluate("Lantern.store.set('planner.events',{});Lantern.plannerDocs.add('2027-02-10','Group','monthlyday');Lantern.plannerDocs.open('2027-03-10')")
    g.focus("[aria-label='New event']"); k.type("Clinic 9am"); k.press("Enter"); row("Enter adds; caret back in the box", g.evaluate(ROWS)[-1] == "09:00 Clinic 9am" and g.evaluate(FOCUS) == "New event", "", g.evaluate(ROWS))
    for tabs, say in ((0, "on 2027-03-10 only."), (1, "from 2027-03-10 on."), (2, "Deleted \u201cGroup\u201d.")):
        was = g.evaluate(KEPT); g.focus("[aria-label='Delete Group']"); k.press("Enter")
        for i in range(tabs): k.press("Tab")
        k.press("Enter"); gone = len(g.evaluate(ROWS)) == 1 and g.evaluate(SAY).endswith(say) and g.evaluate(FOCUS) == "Undo"; k.press("Enter")
        row("taken out and back with keys: " + say, gone and json.loads(g.evaluate(KEPT)) == json.loads(was), "", g.evaluate(SAY))
    row("no window asked, no error", not g.errs, "", g.errs)
    # jobs
    g.evaluate("Lantern.plannerDocs.open('2027-03-10')"); g.click(".pj summary"); g.fill("[aria-label='New job']", "Filter"); g.focus("[aria-label=Due]"); k.type("05"); g.click("text=Add job")
    j = g.evaluate("Lantern.plannerJobs.list()"); row("half a due date is said, not dropped", not j, "H", j and j[0]["due"] == "" and g.evaluate("document.querySelector('.pj-say').innerText"))
    g.evaluate("Lantern.store.set('planner.jobs',[]);Lantern.plannerJobs.add({text:'Pump',due:'2027-03-06',again:'1month'});Lantern.plannerDocs.open('2027-03-10')")
    row("late is said", "4 days late" in g.inner_text(".pj-todo")); g.focus("[aria-label='Done: Pump']"); k.press("Space"); J = lambda: [(x["due"], x["log"]) for x in g.evaluate("Lantern.plannerJobs.list()")]
    row("done late: again from the day it was done", J() == [("2027-04-10", ["2027-03-10"])], "", J()); g.click(".pj-say button"); row("Undo of it", J() == [("2027-03-06", [])], "", J()); g.context.close()
    # 360 pixels
    g = start(b, size=(360, 740), kept={"planner.events": {"2027-03-10": [{"id": "a", "text": "Clinic at 9am with a long title that goes on", "repeat": "monthly", "nth": True}]}, "planner.jobs": [{"id": "j", "text": "Grease the pump behind the house", "who": "Annabelle", "due": "2027-03-01", "again": "2week", "state": "doing", "log": []}]}); plan(g)
    wide = lambda: g.evaluate("()=>document.documentElement.scrollWidth<=innerWidth&&![...document.querySelectorAll('main *')].some(e=>{var r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1})")
    ok = [wide()]; g.click("[aria-label^='Delete Clinic']"); ok.append(wide()); g.click("text=Keep it"); g.click("[aria-label^='Change Clinic']"); g.select_option("#pl-scope", "all"); ok.append(wide())
    row("nothing past the edge at 360 pixels; a job's buttons on one line", all(ok) and g.evaluate("()=>new Set([...document.querySelector('.pj-btns').children].map(x=>Math.round(x.getBoundingClientRect().top))).size") == 1, "", ok); g.context.close()
    # the reminder
    EV = {"planner.events": {"2027-03-10": [{"id": "a", "text": "Clinic at 9am", "repeat": "none"}]}}; BELL = "()=>localStorage.getItem('lantern.planner.bell')"
    g = start(b, "2027-03-10T08:59:30Z", kept=EV); plan(g); g.clock.run_for(120000); row("off until ticked, nothing written", g.evaluate(BAR) is None and g.evaluate(BELL) is None, "", g.evaluate(BELL))
    g.select_option("[aria-label='How long before']", "15"); g.clock.run_for(20000); row("only the minutes changed: still off", g.evaluate(BAR) is None)
    said = g.inner_text("main"); row("it says it cannot ring when closed or asleep", "closed or the device is asleep nothing rings" in said and "anyone at the screen can read it" in said)
    g.check("[aria-label='Remind me while Lantern is open']"); row("ticked: shown at once, minutes right", g.evaluate(BAR) == "09:00 Clinic at 9am (1 min ago)", "", g.evaluate(BAR))
    g.evaluate("location.hash='writer'"); g.clock.run_for(120000); row("over another tile", g.evaluate(BAR) == "09:00 Clinic at 9am (3 min ago)", "", g.evaluate(BAR))
    g.click("#pl-bell >> text=Again in 10 minutes"); a = g.evaluate(BAR); g.clock.run_for(540000); c = g.evaluate(BAR); g.clock.run_for(90000); row("again in 10 minutes", a is None and c is None and g.evaluate(BAR), "", [a, c]); g.click("#pl-bell >> text=OK"); g.clock.run_for(60000); row("OK: not shown again", g.evaluate(BAR) is None)
    row("no error", not g.errs, "", g.errs); g.context.close()
    g = start(b, "2027-03-10T08:58:00Z", kept=dict(EV, **{"planner.bell": {"on": True, "before": 0, "seen": []}})); g.evaluate("Lantern.slideDocs.open(Lantern.slideDocs.create('Deck',[{h:'One',body:''},{h:'Two',body:''}]))"); g.clock.run_for(500)
    g.locator("button", has_text="Present").first.click(); g.clock.run_for(500); g.wait_for_timeout(500); g.clock.run_for(130000)
    seen = g.evaluate("()=>{var b=document.querySelector('#pl-bell'),r=b&&b.getBoundingClientRect(),e=b&&document.elementFromPoint(r.left+30,r.top+15);return !!e&&!!e.closest('#pl-bell')}"); full = g.evaluate("!!document.fullscreenElement")
    g.click("#pl-bell >> text=OK"); row("in sight over the full-screen show; OK does not turn the slide or end it", full and seen and g.evaluate("!!document.fullscreenElement") and "1 / 2" in g.inner_text(".present"), "", [full, seen]); b.close()
print("%d rows, %d known" % (n, known)); print("%d REVIEW PLANNER KEYS 1273 FAILURES" % fails if fails else "ALL REVIEW PLANNER KEYS 1273 CHECKS PASS"); sys.exit(1 if fails else 0)
