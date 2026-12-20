# slides_tools_harness.py -- what the four Slides tool checks of 2026-12-19 share (tests/browser/slides_sorter.py,
# slides_present_notes.py, slides_present_screen.py, slides_present_progress.py): the candidate page served from a
# folder of its own, opened in Chromium (Playwright) at #slides, a deck put in the store and opened, a deck toolbar
# button pressed by its title, Present started with a real click on its button, what the show shows read back, the
# element under a point, and the page loaded again with the order's module cut out. Not a test by itself.
# The shared details are in agent/orders/2026-12-19-slides/PRESENT_SPEC.md and PLAN.md.
# Usage of a check: python3 tests/browser/<check>.py [candidate inner source] (default src/lantern.inner.html)
import os, re, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import Checks, source, drop, Served as _Served, ev, sync_playwright  # noqa: F401


class Served(_Served):
    def url(self, name):
        return "http://127.0.0.1:%d/%s#slides" % (self.srv.server_port, name)


HELPERS = r"""() => { window.__st = {
  col: function () { return Lantern.store.collection('slides.docs'); },
  // a deck put in the store as Slides keeps it (slides with h, body, img, notes; theme) and opened in the editor
  deck: function (title, slides, theme) {
    var d = { id: 'chk' + Math.random().toString(36).slice(2, 9), title: title, slides: slides };
    if (theme) d.theme = theme;
    __st.col().put(d); Lantern.slideDocs.open(d.id); return d.id; },
  stored: function (id) { var d = __st.col().get(id); return d ? JSON.parse(JSON.stringify(d)) : null; },
  titles: function (id) { var d = __st.col().get(id); return d ? d.slides.map(function (s) { return s.h; }) : null; },
  side: function () { return Array.prototype.map.call(document.querySelectorAll('.sside .sthumb'), function (t) { return t.textContent; }); },
  editing: function () { var t = document.querySelector('.smain .slide .st'); return t ? t.textContent : null; },
  deckTitles: function () { return Array.prototype.map.call(document.querySelectorAll('.toolbar button'), function (b) { return b.title; }); },
  // what the show shows: its title, the number Present writes, or null when no show is on
  shown: function () { var p = document.querySelector('.present'); if (!p) return null;
    var t = p.querySelector('.pslide .st'), n = p.querySelector('.pnav');
    return { title: t ? t.textContent : null, nav: n ? n.textContent.split(' ')[0] : null }; },
  // the nearest element with an id or a class, at the point x, y
  at: function (x, y) { var e = document.elementFromPoint(x, y);
    while (e && e !== document.body) { if (e.id) return '#' + e.id; if (e.classList && e.classList.length) return '.' + e.classList[0]; e = e.parentElement; }
    return e ? 'body' : null; },
  centre: function (css) { var e = document.querySelector(css); if (!e) return null; var r = e.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height }; },
  z: function (css) { var e = document.querySelector(css); return e ? getComputedStyle(e).zIndex : null; },
  css: function (css, prop) { var e = document.querySelector(css); return e ? getComputedStyle(e)[prop] : null; },
  attr: function (css, a) { var e = document.querySelector(css); return e ? e.getAttribute(a) : null; },
  visible: function (css) { var e = document.querySelector(css); if (!e) return false; var s = getComputedStyle(e), r = e.getBoundingClientRect();
    return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0; },
  bar: function () { return Array.prototype.map.call(document.querySelectorAll('#sp-bar > button'), function (b) { return b.id; }); },
  hscroll: function () { return document.documentElement.scrollWidth > innerWidth + 1; }
}; return true; }"""


def start(p, url, phone=False):
    """A browser page on url with the helpers, in a fresh browser (its storage empty); returns (browser, page,
    errors, dialogs).
    dialogs: a dict; set dialogs['accept'] = True to accept the next confirm (it is then set back to False);
    dialogs['seen'] lists every dialog's message."""
    b = p.chromium.launch()
    ctx = b.new_context(**(dict(p.devices["Pixel 5"]) if phone else {"viewport": {"width": 1366, "height": 900}}))
    pg = ctx.new_page()
    errs, dialogs = [], {"accept": False, "seen": []}
    pg.on("pageerror", lambda e: errs.append(str(e)))

    def on_dialog(d):
        dialogs["seen"].append(d.message)
        if dialogs["accept"]:
            dialogs["accept"] = False
            d.accept()
        else:
            d.dismiss()
    pg.on("dialog", on_dialog)
    pg.goto(url)
    pg.wait_for_function("window.Lantern && Lantern.slideDocs && document.body.getAttribute('data-app') === 'slides'", timeout=60000)
    pg.evaluate(HELPERS)
    return b, pg, errs, dialogs


def open_deck(pg, slides, title="Check deck", theme=None):
    deck_id = pg.evaluate("(a) => __st.deck(a[0], a[1], a[2])", [title, slides, theme])
    pg.wait_for_timeout(250)
    return deck_id


def mark_click(pg, css_js, tap=False):
    """Click (or tap) for real the element the JS expression css_js returns; False when it returns none."""
    found = ev(pg, "() => { var e = (%s); if (!e) return false; e.setAttribute('data-st-press', '1'); return true; }" % css_js)
    if not found:
        return False
    loc = pg.locator("[data-st-press]").first
    if tap:
        loc.tap()
    else:
        loc.click()
    ev(pg, "() => { var e = document.querySelector('[data-st-press]'); if (e) e.removeAttribute('data-st-press'); return true; }")
    pg.wait_for_timeout(150)
    return True


def press_deck(pg, title, tap=False):
    """Press the deck toolbar button with this exact title."""
    return mark_click(pg, "Array.prototype.filter.call(document.querySelectorAll('.toolbar button'), function (b) { return b.title === %s; })[0]" % json.dumps(title), tap)


def present(pg, tap=False):
    """Start the show with a real click (or tap) on the Present button; True when a show is on."""
    mark_click(pg, "Array.prototype.filter.call(document.querySelectorAll('.toolbar button'), function (b) { return b.textContent === '\\u25b7 Present'; })[0]", tap)
    pg.wait_for_timeout(300)
    return bool(ev(pg, "() => !!document.querySelector('.present')"))


def shown(pg):
    return ev(pg, "() => __st.shown()")


def key(pg, k, wait=150):
    pg.keyboard.press(k)
    pg.wait_for_timeout(wait)


def end_show(pg):
    """Escape, and True when the show has ended."""
    key(pg, "Escape", 300)
    if ev(pg, "() => !!document.querySelector('.present')"):
        pg.wait_for_timeout(700)
    return not ev(pg, "() => !!document.querySelector('.present')")


def click_at(pg, x, y):
    pg.mouse.click(x, y)
    pg.wait_for_timeout(150)


def dropped_page_works(p, served, served_name="dropped.html"):
    """The page with the module cut out: loads with no error, a deck opens, Present starts, the right arrow goes to
    slide 2, Escape ends the show."""
    b, pg, errs, _ = start(p, served.url(served_name))
    try:
        open_deck(pg, [{"h": "One", "body": "<ul><li>a</li></ul>"}, {"h": "Two", "body": "<ul><li>b</li></ul>"}])
        on = present(pg)
        key(pg, "ArrowRight")
        s = shown(pg) or {}
        ended = end_show(pg)
        return (not errs) and on and s.get("title") == "Two" and ended, {"errors": errs, "on": on, "shown": s, "ended": ended}
    finally:
        b.close()


GUIDE_JS = "() => JSON.stringify((Lantern.guide && Lantern.guide.get('slides')) || null)"


def guide_same_without(p, pg, served, served_name="dropped.html"):
    """True when the Slides guide is the same on the page with the module cut out (the module adds no guide section)."""
    b, pg2, errs, _ = start(p, served.url(served_name))
    try:
        a, c = pg.evaluate(GUIDE_JS), pg2.evaluate(GUIDE_JS)
        if a == c:
            return True, ""
        try:
            sa = [s[0] for s in json.loads(a)["sections"]]
            sc = [s[0] for s in json.loads(c)["sections"]]
            return False, {"extra sections": [x for x in sa if x not in sc]}
        except Exception:
            return False, "the guides differ"
    finally:
        b.close()


def pages_for(text, name):
    """{index.html: the candidate, dropped.html: the candidate with module NAME cut out (when it is in the file)}"""
    pages = {"index.html": text}
    cut = drop(text, name)
    if cut:
        pages["dropped.html"] = cut
    return pages, bool(cut)


def has_module(text, name):
    return ("// MODULE: %s - START" % name) in text and drop(text, name) is not None and len(re.findall(r"// MODULE: %s - START\n(.*?)// MODULE: %s - END" % (name, name), text, re.S)[0]) > 400
