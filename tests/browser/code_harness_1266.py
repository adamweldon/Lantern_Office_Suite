# code_harness_1266.py -- what the four Turtle Code and Code Lab checks of 2026-12-22 share (turtle_play_1266.py,
# turtle_keep_1266.py, codelab_tools_1266.py, codelab_tidy_1266.py): the candidate page served from a folder of its own
# and opened in Chromium at the tile, a button pressed by its words, the text typed, and the page with a module cut out.
# Orders k2 and k4 put their buttons in rows that k1 and k3 build. So that each check can pass on its own order's
# candidate, ROWS (run by go) lays a plain row of the same buttons, with the same api, where the page has none.
# Not a test by itself. The shared details are in agent/orders/2026-12-22-codelab/PLAN.md.
# Usage of a check: python3 tests/browser/<check>.py [candidate inner source] (default src/lantern.inner.html)
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import Checks, source, drop, Served as _Served, ev, sync_playwright  # noqa: F401


class Served(_Served):
    def url(self, name):
        return "http://127.0.0.1:%d/%s" % (self.srv.server_port, name)


def pages_for(text, *names):
    """({page name: text}, [names cut]): index.html, and no_NAME.html for each module that is in the file."""
    pages, cut = {"index.html": text}, []
    for n in names:
        t = drop(text, n)
        if t is not None:
            pages["no_%s.html" % n] = t
            cut.append(n)
    return pages, cut


BOX = {"code": "textarea[aria-label='Your program']", "codelab": "textarea.cl-ta"}

ROWS = r"""(tile) => {
  var turtle = tile === 'code', list = (turtle ? Lantern.turtleTools : Lantern.codeTools) || [];
  var has = function (t) { return Array.prototype.some.call(document.querySelectorAll('button'), function (b) { return b.textContent === t; }); };
  var left = list.filter(function (t) { return t.label && !has(t.label); }), old = document.getElementById('x-row');
  if (old) old.parentNode.removeChild(old);
  if (!left.length) return 'the tile has its own row';
  var row = document.createElement('div'), say = document.createElement('span'), api; row.id = 'x-row'; say.id = 'x-say';
  var tell = function (t, bad) { say.textContent = t; };
  if (turtle) { var ta = document.querySelector("textarea[aria-label='Your program']");
    api = { get: function () { return ta.value; }, set: function (t) { ta.value = t; document.querySelector("button[aria-label='Run program']").click(); }, canvas: document.querySelector("canvas[aria-label='Turtle drawing']"), say: tell }; }
  else api = { ed: window.__ed, lang: function () { return document.querySelector("select[aria-label='Language']").value; }, save: function () {}, say: tell };
  left.forEach(function (t) { var b = document.createElement('button'); b.textContent = t.label; b.title = t.title || ''; b.onclick = function () { t.run(api); }; row.appendChild(b); });
  row.appendChild(say); (turtle ? api.canvas : window.__ed.el).parentNode.appendChild(row); return 'laid';
}"""


def start(p, url, tile, phone=False, before=None):
    """(browser, page, errors, dialogs) with the tile open in a fresh browser. dialogs['answers'] is used up in order: True
    accepts a confirm, a string answers a prompt, False (or none left) dismisses; dialogs['seen'] lists each message.
    before: a script run after the page is loaded and before the tile is opened."""
    b = p.chromium.launch()
    ctx = b.new_context(**(dict(p.devices["Pixel 5"]) if phone else {"viewport": {"width": 1200, "height": 1000}}))
    pg = ctx.new_page()
    errs, dialogs = [], {"answers": [], "seen": []}
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))

    def on_dialog(d):
        dialogs["seen"].append(d.message)
        a = dialogs["answers"].pop(0) if dialogs["answers"] else False
        if a is False or a is None:
            d.dismiss()
        elif a is True:
            d.accept()
        else:
            d.accept(a)
    pg.on("dialog", on_dialog)
    pg.goto(url)
    pg.wait_for_function("window.Lantern && Lantern.apps && Lantern.apps.codelab", timeout=60000)
    pg.evaluate("() => { var was = Lantern.codeEditor.create; Lantern.codeEditor.create = function (o) { return (window.__ed = was.call(this, o)); }; }")
    if before:
        pg.evaluate(before)
    go(pg, tile)
    return b, pg, errs, dialogs


def go(pg, tile):
    """Home, then the tile."""
    pg.evaluate("() => { location.hash = ''; }")
    pg.wait_for_timeout(120)
    pg.evaluate("(t) => { location.hash = t; }", tile)
    pg.wait_for_function("(s) => !!document.querySelector(s)", arg=BOX[tile])
    pg.wait_for_timeout(120)
    pg.evaluate(ROWS, tile)


def press(pg, words=None, css=None, wait=100):
    """A real click on the first button with exactly these words (or on the element css names); False when there is none."""
    ok = ev(pg, """(a) => { var e = a[1] ? document.querySelector(a[1]) : Array.prototype.filter.call(document.querySelectorAll('button'), function (b) { return b.textContent === a[0]; })[0];
        if (!e || e.disabled) return false; e.setAttribute('data-ct', '1'); return true; }""", [words, css])
    if not ok:
        return False
    try:
        pg.locator("[data-ct]").first.click(timeout=3000)
    except Exception as e:
        print("  (could not press %s: %s)" % (words or css, str(e).split("\n")[0][:120]))
    ev(pg, "() => { var e = document.querySelector('[data-ct]'); if (e) e.removeAttribute('data-ct'); return true; }")
    pg.wait_for_timeout(wait)
    return True


def there(pg, css):
    return bool(ev(pg, "(c) => !!document.querySelector(c)", css))


def text(pg, css):
    return ev(pg, "(c) => { var e = document.querySelector(c); return e ? e.textContent : null; }", css)


def fits(pg):
    return bool(ev(pg, "() => document.documentElement.scrollWidth <= innerWidth + 1"))


def guide(pg, tile):
    """The headings of the tile's guide (no order of this job adds a section)."""
    return ev(pg, "(t) => { var g = Lantern.guide.get ? Lantern.guide.get(t) : null; return g ? g.sections.map(function (s) { return s[0]; }) : null; }", tile)


def files(pg, name, lang, body):
    """A file of Code Lab's made and opened."""
    pg.evaluate("(f) => Lantern.codeDocs.open({ name: f[0], lang: f[1], text: f[2] })", [name, lang, body])
    pg.wait_for_timeout(200)
    pg.evaluate(ROWS, "codelab")


def code(pg):
    return ev(pg, "() => document.querySelector('textarea.cl-ta').value")
