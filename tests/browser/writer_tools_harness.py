# writer_tools_harness.py -- what the six Writer tool checks of 2026-12-18 share (tests/browser/writer_*_tools.py,
# writer_picture.py, writer_contents.py, writer_symbols.py, writer_find_options.py): the candidate page served
# from a folder of its own, opened in Chromium (Playwright), a document opened in Writer, the caret put where a
# tap would put it, a toolbar button pressed by its title, the document saved (<- Documents) and opened again,
# Undo pressed, the Word body (Lantern.docx.body) and the PDF (Lantern.pdf.fromHtml) made, and the page loaded
# again with the order's module cut out. Not a test by itself.
# Usage of a check: python3 tests/browser/<check>.py [candidate inner source] (default src/lantern.inner.html)
import os, re, sys, json, shutil, tempfile, threading, functools, http.server
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, "src", "lantern.inner.html")


def source(argv):
    path = argv[1] if len(argv) > 1 else SRC
    with open(path, encoding="utf-8") as f:
        return f.read()


def drop(text, name):
    """The source with module NAME cut out between its markers, or None when it is not in the file."""
    # (the lead, 2026-12-19: the foreman merges a new module with no rule lines around its markers, as
    # AI_ENERGY_COST stands in the source; the rule lines are taken with it where they are there.)
    pat = re.compile(r"(?:// =+\n)?// MODULE: %s - START\n.*?// MODULE: %s - END\n(?:// =+\n)?" % (name, name), re.S)
    out, n = pat.subn("", text, count=1)
    return out if n else None


class Checks:
    def __init__(self, title):
        self.title, self.passed, self.failed = title, 0, 0

    def ok(self, name, cond, info=""):
        if cond:
            self.passed += 1
            print("PASS  " + name)
        else:
            self.failed += 1
            print("FAIL  " + name + "  " + str(info)[:700])
        return bool(cond)

    def end(self):
        if self.failed:
            print("%d %s FAILURES (%d passed)" % (self.failed, self.title, self.passed))
            sys.exit(1)
        print("ALL %s CHECKS PASS (%d)" % (self.title, self.passed))
        sys.exit(0)


class Served:
    """Serves page texts from a temporary folder: url(name) is its address."""
    def __init__(self, pages):
        self.dir = tempfile.mkdtemp(prefix="writer_tools_")
        for name, text in pages.items():
            with open(os.path.join(self.dir, name), "w", encoding="utf-8") as f:
                f.write(text)

        class Quiet(http.server.SimpleHTTPRequestHandler):
            def log_message(self, *a):
                pass
        self.srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=self.dir))
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()

    def url(self, name):
        return "http://127.0.0.1:%d/%s#writer" % (self.srv.server_port, name)

    def close(self):
        self.srv.shutdown()
        shutil.rmtree(self.dir, ignore_errors=True)


HELPERS = r"""() => { window.__wt = {
  page: function () { return document.querySelector('.page[contenteditable]'); },
  open: function (html) { var id = Lantern.writerDocs.create('Check', html); Lantern.writerDocs.open(id); return id; },
  reopen: function (id) { Lantern.writerDocs.open(id); return true; },
  // the caret at the start (or the end) of the i-th element matching css inside the page
  caret: function (css, i, atEnd) {
    var pe = __wt.page(), el = css ? pe.querySelectorAll(css)[i || 0] : pe;
    if (!el) return false;
    pe.focus(); var r = document.createRange(); r.selectNodeContents(el); r.collapse(!atEnd);
    var s = getSelection(); s.removeAllRanges(); s.addRange(r); return true;
  },
  // the first place the words stand in the page's text, selected (within one text node)
  select: function (words, nth) {
    var pe = __wt.page(), w = document.createTreeWalker(pe, NodeFilter.SHOW_TEXT, null, false), n, k = 0;
    pe.focus();
    while ((n = w.nextNode())) { var i = n.nodeValue.indexOf(words); if (i >= 0 && k++ === (nth || 0)) {
      var r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + words.length);
      var s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; } }
    return false;
  },
  html: function () { var pe = __wt.page(); return pe ? pe.innerHTML.replace(/<div class="lp-gap"[^>]*><\/div>/g, '') : null; },
  stored: function (id) { var d = Lantern.writerDocs.get(id); return d ? d.html : null; },
  back: function () { var b = Array.prototype.filter.call(document.querySelectorAll('.toolbar button'), function (x) { return /Documents$/.test(x.textContent); })[0]; if (b) b.click(); return !!b; },
  titles: function () { return Array.prototype.map.call(document.querySelectorAll('.toolbar button'), function (b) { return b.title; }); },
  labels: function () { return Array.prototype.map.call(document.querySelectorAll('.toolbar button'), function (b) { return b.textContent; }); },
  docx: function (html) { return Lantern.docx && Lantern.docx.body ? Lantern.docx.body(html, {}).xml : null; },
  pdf: function (html) { if (!Lantern.pdf || !Lantern.pdf.fromHtml) return Promise.resolve(null);
    return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.readAsBinaryString(Lantern.pdf.fromHtml('Check', html, {})); }); },
  savedHtml: function () { var got = null, was = Lantern.download; Lantern.download = function (n, t) { got = String(t); };
    try { var b = Array.prototype.filter.call(document.querySelectorAll('.toolbar button'), function (x) { return x.textContent === 'Save .html'; })[0]; b.click(); } finally { Lantern.download = was; } return got; },
  cleaned: function (html) { return Lantern.writerClean(html); },
  hscroll: function () { return document.documentElement.scrollWidth > innerWidth + 1; }
}; return true; }"""


def start(p, url, phone=False):
    """A browser page on url with Writer's helpers; returns (browser, page, errors)."""
    b = p.chromium.launch()
    ctx = b.new_context(**(dict(p.devices["Pixel 5"]) if phone else {"viewport": {"width": 1366, "height": 900}}))
    pg = ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("dialog", lambda d: d.dismiss())
    pg.goto(url)
    pg.wait_for_function("window.Lantern && Lantern.writerDocs", timeout=60000)
    pg.evaluate(HELPERS)
    return b, pg, errs


def ev(pg, js, arg=None):
    """pg.evaluate that gives None where the page throws (a tool not there yet must fail a check, not end the run)."""
    try:
        return pg.evaluate(js, arg) if arg is not None else pg.evaluate(js)
    except Exception as e:
        print("  (page threw: %s)" % str(e).split("\n")[0][:200])
        return None


def open_doc(pg, html):
    doc_id = pg.evaluate("(h) => __wt.open(h)", html)
    pg.wait_for_timeout(250)
    return doc_id


def press(pg, title):
    """Press the toolbar button with this exact title (a real click); False when there is none."""
    found = ev(pg, """(t) => { var bs = document.querySelectorAll('.toolbar button');
        for (var i = 0; i < bs.length; i++) if (bs[i].title === t) { bs[i].setAttribute('data-wt-press', '1'); return true; } return false; }""", title)
    if not found:
        return False
    pg.locator("[data-wt-press]").first.click()
    ev(pg, "() => { var b = document.querySelector('[data-wt-press]'); if (b) b.removeAttribute('data-wt-press'); return true; }")
    pg.wait_for_timeout(120)
    return True


def press_in(pg, panel_id, text):
    """Press the button whose text is exactly text inside the element with this id."""
    loc = pg.locator("#%s button" % panel_id).filter(has_text=re.compile("^" + re.escape(text) + "$"))
    if loc.count() == 0:
        return False
    loc.first.click()
    pg.wait_for_timeout(120)
    return True


def save_and_reopen(pg, doc_id):
    """<- Documents (which saves), then the document opened again: (stored html, page html after reopening)."""
    pg.wait_for_timeout(700)
    pg.evaluate("() => __wt.back()")
    pg.wait_for_timeout(200)
    stored = pg.evaluate("(id) => __wt.stored(id)", doc_id)
    pg.evaluate("(id) => __wt.reopen(id)", doc_id)
    pg.wait_for_timeout(300)
    return stored, pg.evaluate("() => __wt.html()")


def dropped_page_works(p, served_name, served, need=("B", "Find")):
    """The page with the module cut out: loads with no error, Writer opens a document, B and Find are there,
    and a word typed goes into the page (need: the toolbar labels that must be there)."""
    b, pg, errs = start(p, served.url(served_name))
    try:
        open_doc(pg, "<p>Plain words.</p>")
        labels = pg.evaluate("() => __wt.labels()")
        pg.evaluate("() => __wt.caret('p', 0, true)")
        pg.keyboard.type(" More")
        pg.wait_for_timeout(100)
        html = pg.evaluate("() => __wt.html()") or ""
        return (not errs) and all(n in labels for n in need) and "Plain words. More" in html.replace("&nbsp;", " "), {"errors": errs, "labels": labels, "html": html}
    finally:
        b.close()


# (the lead's check-writer, 2026-12-19: no guide section in 1.24.62: it moved the search's rarity; owed)
GUIDE_JS = "() => JSON.stringify((Lantern.guide && Lantern.guide.get('writer')) || null)"


def guide_same_without(p, pg, served, served_name):
    """True when the Writer guide holds the same on the page with the module cut out as on the page as it stands
    (the module adds no guide section). Returns (same, info)."""
    b, pg2, errs = start(p, served.url(served_name))
    try:
        a = pg.evaluate(GUIDE_JS)
        c = pg2.evaluate(GUIDE_JS)
        if a == c:
            return True, ""
        try:
            import json
            sa = [s[0] for s in json.loads(a)["sections"]]
            sc = [s[0] for s in json.loads(c)["sections"]]
            return False, {"extra sections": [x for x in sa if x not in sc]}
        except Exception:
            return False, "the guides differ"
    finally:
        b.close()
