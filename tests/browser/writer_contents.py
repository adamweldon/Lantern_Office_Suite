# writer_contents.py -- Writer's contents list (WRITER_CONTENTS with WRITER_CONTENTS_READ; order w3 of 2026-12-18,
# taken out after its second review; order c1 of 2026-12-19, a new plan: agent/orders/2026-12-19-contents/PLAN.md).
# A contents list made from the document's headings (H1, H2, H3), inserted at the caret as a linked, nested list, in
# Chromium. A second press brings the one list up to date in place (never a second list), also after the document
# went out as .html and came back through Import (which drops the class and the ids); the headings get ids that are
# unique; a tap on a link goes to its heading and Writer stays open; Undo takes an insert and an update back; saved,
# opened again, Save .html, Save .txt, the Word body and the PDF. From 2026-12-19 also the plan's rulings (R1 to R14
# in PLAN.md): nothing taken from the document is parsed as HTML (the modules build the list with DOM calls only and
# hold no markup in a string); ids are compared as strings, never read as numbers; a heading's own id with letters
# beyond a to z is kept; words a person typed inside the list are never lost (the press changes nothing, and says
# which line); a list without the class is the person's, except in the state Import leaves.
# Usage: python3 tests/browser/writer_contents.py [candidate inner source]
import sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import Checks, ev, Served, source, drop, start, open_doc, press, save_and_reopen, dropped_page_works, sync_playwright, guide_same_without

C = Checks("WRITER CONTENTS")
TC = "Insert a contents list of the headings, or bring the one there up to date"
NONE = "No headings yet: make a line a heading with H1 or H2, then tap Contents again."
# (ruling R3, 2026-12-19) the press that finds words of the person's own inside the list changes nothing and says so
REFUSE = "Contents not brought up to date: line %d of the list has words of your own. Move them out of the list, or delete the list, then tap Contents again."
# (ruling R2, 2026-12-19) two lists that each look like an old contents after Import: neither is taken, a new one is made
TWINS = " %d lists here look like an old contents list, so none was changed: delete the ones you do not want."
text = source(sys.argv)
pages = {"index.html": text}
# (2026-12-19) two modules now: "dropped" is the page with both cut out (the guide and Writer as before them),
# "noread" the page with only WRITER_CONTENTS_READ cut out (WRITER_CONTENTS must then add nothing)
cut = drop(text, "WRITER_CONTENTS")
cut_both = drop(cut, "WRITER_CONTENTS_READ") if cut else None
cut_read = drop(text, "WRITER_CONTENTS_READ")
if cut_both:
    pages["dropped.html"] = cut_both
if cut_read:
    pages["noread.html"] = cut_read
S = Served(pages)


def module(name):
    m = re.search(r"// MODULE: %s - START\n(.*?)// MODULE: %s - END\n" % (name, name), text, re.S)
    return m.group(1) if m else None


def strings_with_markup(js):
    """the string literals of js (comments skipped) that hold a < (written as it is, or as \\x3c or \\u003c)"""
    out, i, n = [], 0, len(js)
    while i < n:
        c = js[i]
        if js.startswith("//", i):
            j = js.find("\n", i); i = n if j < 0 else j
        elif js.startswith("/*", i):
            j = js.find("*/", i + 2); i = n if j < 0 else j + 2
        elif c in "\"'":
            j, buf = i + 1, []
            while j < n and js[j] != c and js[j] != "\n":
                if js[j] == "\\" and j + 1 < n:
                    buf.append(js[j:j + 2]); j += 2; continue
                buf.append(js[j]); j += 1
            s = "".join(buf)
            if "<" in s or re.search(r"\\x3c|\\u003c", s, re.I):
                out.append(s[:60])
            i = j + 1
        else:
            i += 1
    return out


# the list as "text>target" lines, nested by brackets; and whether every link reaches a heading of its words
TOC = """() => { var pe = __wt.page(), uls = pe.querySelectorAll('ul.lp-toc');
  function walk(ul) { return Array.prototype.filter.call(ul.children, function (li) { return li.tagName === 'LI'; }).map(function (li) {
    var a = li.querySelector('a'), sub = null; for (var k = li.firstChild; k; k = k.nextSibling) if (k.nodeName === 'UL') sub = k;
    return (a ? a.textContent : '?') + (sub ? '[' + walk(sub) + ']' : ''); }).join(','); }
  var links = Array.prototype.map.call(pe.querySelectorAll('ul.lp-toc a'), function (a) { var h = a.getAttribute('href') || '', t = h.charAt(0) === '#' ? document.getElementById(h.slice(1)) : null;
    return !!t && pe.contains(t) && /^H[1-3]$/.test(t.tagName) && t.textContent.replace(/\\s+/g, ' ').trim() === a.textContent; });
  var ids = Array.prototype.map.call(pe.querySelectorAll('h1,h2,h3'), function (h) { return h.id; });
  var all = Array.prototype.map.call(document.querySelectorAll('[id]'), function (e) { return e.id; });
  var uniq = ids.every(function (id) { return id && all.filter(function (x) { return x === id; }).length === 1; });
  var bare = Array.prototype.every.call(pe.querySelectorAll('ul.lp-toc a'), function (a) { return a.attributes.length === 1; });
  return { lists: uls.length, titles: pe.querySelectorAll('p.lp-toc-title').length, outline: uls[0] ? walk(uls[0]) : null, linked: links.length > 0 && links.every(Boolean), unique: uniq,
    bare: bare, top: Array.prototype.filter.call(pe.children, function (c) { return c.tagName === 'UL' || c.tagName === 'OL'; }).length,
    hids: Array.prototype.map.call(pe.querySelectorAll('h1,h2,h3'), function (h) { return h.id; }),
    order: Array.prototype.map.call(pe.children, function (c) { return c.className === 'lp-gap' ? null : c.tagName.toLowerCase() + (c.className ? '.' + c.className : ''); }).filter(Boolean).join(' ') }; }"""
SAY = "() => { var e = document.getElementById('wr-contents-say'); return e ? e.textContent : null; }"
NOIDS = "() => __wt.html().replace(/<(h[1-6])( [^>]*?)? id=\"[^\"]*\"/g, '<$1$2')"
DOC = "<h1>Report</h1><p>Intro words.</p><h2>Background</h2><p>b</p><h3>Detail</h3><p>c</p><h2>Method</h2><p>d</p>"


def imported(pg):
    """Save .html, then Import (Lantern.writerClean of the saved body), opened as a new document"""
    saved = ev(pg, "() => __wt.savedHtml()") or ""
    m = re.search(r"<body[^>]*>([\s\S]*?)</body>", saved, re.I)
    return open_doc(pg, ev(pg, "(h) => __wt.cleaned(h)", m.group(1) if m else saved) or "")


try:
    # --- the modules as written (rulings R7, R8, R13): read before any browser is opened
    mr, mc = module("WRITER_CONTENTS_READ"), module("WRITER_CONTENTS")
    C.ok("both modules are in the file (WRITER_CONTENTS_READ, then WRITER_CONTENTS)", mr is not None and mc is not None and text.index("MODULE: WRITER_CONTENTS_READ - START") < text.index("MODULE: WRITER_CONTENTS - START"), [mr is not None, mc is not None])
    both = (mr or "") + (mc or "")
    C.ok("...each under 10,000 characters", mr is not None and mc is not None and len(mr) < 10000 and len(mc) < 10000, [len(mr or ""), len(mc or "")])
    C.ok("...no character beyond ASCII in either (escapes only)", mr is not None and not re.search(r"[^\x00-\x7f]", both), re.findall(r"[^\x00-\x7f]", both)[:5])
    # (ruling R8) the list is built with createElement, textContent and setAttribute; what goes to insertHTML is read
    # back from those nodes (.innerHTML of a detached element), so no string in either module holds markup
    C.ok("...no string in either module holds markup (a <)", mr is not None and not strings_with_markup(both), strings_with_markup(both)[:5])
    bad = re.findall(r"\.(?:inner|outer)HTML\s*=(?!=)|insertAdjacentHTML|DOMParser|createContextualFragment|document\.write|\.esc\(", both)
    C.ok("...nothing parsed from a string (no innerHTML or outerHTML set, no insertAdjacentHTML, DOMParser, document.write, esc)", mr is not None and not bad, bad)
    # (ruling R4) ids are strings: an lp-h- id is never read as a number
    C.ok("...no id read as a number (no parseInt, parseFloat or Number())", mr is not None and not re.search(r"\bparseInt\b|\bparseFloat\b|\bNumber\s*\(", both), re.findall(r"\bparseInt\b|\bparseFloat\b|\bNumber\s*\(", both))

    with sync_playwright() as p:
        b, pg, errs = start(p, S.url("index.html"))
        doc_id = open_doc(pg, DOC)
        titles = ev(pg, "() => __wt.titles()") or []
        C.ok("the Contents button is on the toolbar with its title", TC in titles and "Contents" in (ev(pg, "() => __wt.labels()") or []), titles)
        C.ok("...right after Outline (Jump between headings)", TC in titles and "Jump between headings" in titles and titles.index(TC) == titles.index("Jump between headings") + 1, titles)
        ev(pg, "() => __wt.caret('p', 0, true)")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("pressed with the caret in 'Intro words.': a title and one list right after that paragraph", t.get("order") == "h1 p p.lp-toc-title ul.lp-toc h2 p h3 p h2 p", t)
        C.ok("...nested as the headings are: Report[Background[Detail],Method]", t.get("outline") == "Report[Background[Detail],Method]", t)
        C.ok("...every link goes to the heading of its words, and the heading ids are unique", t.get("linked") and t.get("unique"), t)
        C.ok("...the title paragraph reads Contents", ev(pg, "() => { var e = __wt.page().querySelector('p.lp-toc-title'); return e ? e.textContent : null; }") == "Contents")
        C.ok("...and it says Contents added: 4 headings.", ev(pg, SAY) == "Contents added: 4 headings.", ev(pg, SAY))

        # update in place
        ev(pg, """() => { var hs = __wt.page().querySelectorAll('h2'); hs[1].textContent = 'Methods'; var h = document.createElement('h2'); h.textContent = 'Results'; __wt.page().appendChild(h); return true; }""")
        ev(pg, "() => __wt.caret('h2', 1, true)")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("pressed again (a heading renamed, one added): still one list and one title, up to date", t.get("lists") == 1 and t.get("titles") == 1 and t.get("outline") == "Report[Background[Detail],Methods,Results]", t)
        C.ok("...in the same place", (t.get("order") or "").startswith("h1 p p.lp-toc-title ul.lp-toc h2"), t)
        C.ok("...and it says Contents brought up to date: 5 headings.", ev(pg, SAY) == "Contents brought up to date: 5 headings.", ev(pg, SAY))
        press(pg, "Undo")
        t2 = ev(pg, TOC) or {}
        C.ok("Undo takes the update back", t2.get("lists") == 1 and t2.get("outline") == "Report[Background[Detail],Method]", t2)
        press(pg, TC)

        # a heading split in two (the browser copies its id): ids made unique again
        ev(pg, """() => { var hs = __wt.page().querySelectorAll('h2'); var h = document.createElement('h2'); h.id = hs[0].id; h.textContent = 'Background two'; hs[0].parentNode.insertBefore(h, hs[0].nextSibling); return true; }""")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("two headings with one id (a split heading): each gets its own, every link right", t.get("unique") and t.get("linked") and t.get("outline") == "Report[Background,Background two[Detail],Methods,Results]", t)

        # a tap on a link
        ev(pg, "() => { window.scrollTo(0, 0); return true; }")
        if ev(pg, """() => { var a = Array.prototype.filter.call(__wt.page().querySelectorAll('ul.lp-toc a'), function (x) { return x.textContent === 'Results'; })[0];
            if (!a) return false; a.setAttribute('data-wt-link', '1'); return true; }"""):
            pg.locator("[data-wt-link]").first.click()
        pg.wait_for_timeout(300)
        where = ev(pg, """() => { var s = getSelection(), n = s.rangeCount ? s.getRangeAt(0).startContainer : null; for (; n && n.nodeName !== 'H2'; n = n.parentNode) {}
            return { heading: n ? n.textContent : null, hash: location.hash, app: document.body.getAttribute('data-app') }; }""") or {}
        C.ok("a tap on the link Results puts the caret in the heading Results; Writer stays open (#writer)", where.get("heading") == "Results" and where.get("hash") == "#writer" and where.get("app") == "writer", where)

        stored, again = save_and_reopen(pg, doc_id)
        stored = stored or ""
        C.ok("saved: the list with its class, the headings with their ids", 'class="lp-toc"' in stored and 'href="#' in stored and ' id="' in stored and again == stored, stored[:300])
        saved = ev(pg, "() => __wt.savedHtml()") or ""
        C.ok("Save .html: the links and the ids they go to", 'href="#' in saved and 'id="' in saved)
        # (ruling R13, 2026-12-19) Save .txt: the lines as Writer writes any list, a level in by four spaces
        txt = ev(pg, """() => { var got = null, was = Lantern.download; Lantern.download = function (n, t) { got = String(t); };
            try { var b = Array.prototype.filter.call(document.querySelectorAll('.toolbar button'), function (x) { return x.textContent === 'Save .txt'; })[0]; b.click(); } finally { Lantern.download = was; } return got; }""") or ""
        C.ok("Save .txt: the list as lines, nested by indent (- Report, then '    - Background two', '        - Detail')", "\n- Report\n" in txt and "\n    - Background two\n        - Detail\n" in txt, txt[:300])
        xml = ev(pg, "(h) => __wt.docx(h)", stored) or ""
        C.ok("the Word body: the list's words, as links inside the document (w:anchor)", "Background two" in xml and "w:anchor=" in xml, xml[:300])
        pdf = ev(pg, "(h) => __wt.pdf(h)", stored) or ""
        C.ok("Save .pdf makes a PDF with the list's words", pdf.startswith("%PDF") and "Background two" in pdf)

        # after Save .html and Import: no class, no ids; the list is still the one list
        imp = ev(pg, "(h) => __wt.cleaned(h)", stored) or ""
        C.ok("(Import drops the class and the ids, keeps the #links)", "lp-toc" not in imp and ' id="' not in imp and 'href="#' in imp, imp[:300])
        open_doc(pg, imp)
        ev(pg, "() => __wt.caret('p', 0, true)")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        n_lists = ev(pg, "() => Array.prototype.filter.call(__wt.page().children, function (c) { return c.tagName === 'UL' || c.tagName === 'OL'; }).length")
        C.ok("after Import, pressed: no second list; the one list brought up to date, every link right", n_lists == 1 and t.get("lists") == 1 and t.get("linked") and t.get("unique"), [n_lists, t])

        # where it goes
        open_doc(pg, "<h1>Title</h1><p><br></p><h2>Part</h2><p>x</p>")
        ev(pg, "() => __wt.caret('p', 0)")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("caret in an empty paragraph: the contents takes its place", t.get("order") == "h1 p.lp-toc-title ul.lp-toc h2 p", t)
        open_doc(pg, "<h1>Title</h1><p>x</p><h2>Part</h2>")
        ev(pg, "() => { getSelection().removeAllRanges(); document.activeElement && document.activeElement.blur && document.activeElement.blur(); return true; }")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("no caret in the page: after the first heading when the document starts with one", t.get("order") == "h1 p.lp-toc-title ul.lp-toc p h2", t)
        open_doc(pg, "<h2>A &amp; B &lt;x&gt;</h2><p>y</p>")
        ev(pg, "() => __wt.caret('p', 0, true)")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("a heading's words with & and < are the link's words, as words", t.get("outline") == "A & B <x>" and t.get("linked"), t)
        open_doc(pg, "<p>No headings here.</p>")
        ev(pg, "() => __wt.caret('p', 0, true)")
        before = ev(pg, "() => __wt.html()")
        press(pg, TC)
        C.ok("no headings: it says so and adds nothing", ev(pg, SAY) == NONE and ev(pg, "() => __wt.html()") == before, [ev(pg, SAY)])

        # ---- the rulings of 2026-12-19 (agent/orders/2026-12-19-contents/PLAN.md) ----
        # (R12) one heading: "1 heading."
        open_doc(pg, "<h2>Only</h2><p>x</p>")
        ev(pg, "() => __wt.caret('h2', 0, true)")
        press(pg, TC)
        C.ok("(R12) one heading: it says Contents added: 1 heading.", ev(pg, SAY) == "Contents added: 1 heading.", ev(pg, SAY))
        # (R8) Undo after the first press: the document as it was (heading ids aside, R10)
        open_doc(pg, DOC)
        ev(pg, "() => __wt.caret('p', 0, true)")
        pre = ev(pg, NOIDS)
        press(pg, TC)
        press(pg, "Undo")
        C.ok("(R8) one Undo after the first press (caret at the end of a paragraph, a heading after it): the document as it was", ev(pg, NOIDS) == pre, [pre, ev(pg, NOIDS)])
        # (R8) a heading's words that look like markup stay words; nothing of them becomes an element or an attribute
        open_doc(pg, '<h1>&lt;img src=x onerror="window.__wtpwn=1"&gt; &amp; "q"</h1><p>x</p><h2>&lt;/a&gt;&lt;b&gt;bold&lt;/b&gt;</h2>')
        ev(pg, "() => { window.__wtpwn = 0; return __wt.caret('p', 0, true); }")
        press(pg, TC)
        pg.wait_for_timeout(200)
        t = ev(pg, TOC) or {}
        odd = ev(pg, "() => ({ pwn: window.__wtpwn, imgs: __wt.page().querySelectorAll('ul.lp-toc img, ul.lp-toc b').length })") or {}
        C.ok("(R8) heading words that look like markup: the lines are those words, no element or attribute made of them", t.get("outline") == '<img src=x onerror="window.__wtpwn=1"> & "q"[</a><b>bold</b>]' and t.get("linked") and t.get("bare") and odd.get("pwn") == 0 and odd.get("imgs") == 0, [t, odd])
        # (R2, R4) the state Import leaves (no ids anywhere) with an old list whose hrefs are crafted or Writer's own
        open_doc(pg, '<h1>Alpha</h1><p>Lead.</p><p>Contents</p><ul><li><a href=\'#b" onmouseover="window.__wtpwn=2\'>Beta</a></li><li><a href="#wr-contents-say">Gamma</a></li><li><a href="#d&lt;x&gt;">Delta</a></li><li><a href="#my part">Eps</a></li></ul><h2>Beta</h2><p>b</p><h2>Gamma</h2><h2>Delta</h2><h2>Eps</h2>')
        ev(pg, "() => { window.__wtpwn = 0; var e = document.getElementById('wr-contents-say'); if (e) e.parentNode.removeChild(e); return __wt.caret('p', 0, true); }")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        hx = ev(pg, "() => __wt.html()") or ""
        C.ok("(R2) after Import, an old list with crafted hrefs is the one list (no second)", t.get("lists") == 1 and t.get("top") == 1 and t.get("outline") == "Alpha[Beta,Gamma,Delta,Eps]", t)
        C.ok("(R4) ...no id is taken from a crafted, wr-, < > or spaced href: each line has its href only, ids unique, every line lands", t.get("bare") and t.get("linked") and t.get("unique") and not any(re.search(r'^wr-|["\'<> ]', i or "") for i in t.get("hids") or ["?"]) and "onmouseover" not in hx and ev(pg, "() => window.__wtpwn") == 0, [t.get("hids"), hx[:400]])
        C.ok("(R4) ...the status line keeps its own id alone", ev(pg, "() => document.querySelectorAll('[id=\"wr-contents-say\"]').length") == 1)
        # (R4) lp-h- numbers past what a number holds exactly, on other elements: ids still unique and every line right
        open_doc(pg, '<p id="lp-h-99999999999999999999">x</p><p id="lp-h-9007199254740993">y</p><h1>A</h1><p>l</p><h2>B</h2><h2>C</h2><h2>D</h2>')
        ev(pg, "() => __wt.caret('p', 2, true)")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("(R4) lp-h-99999999999999999999 and lp-h-9007199254740993 on paragraphs: the headings' ids all differ, every line right", t.get("unique") and t.get("linked") and len(set(t.get("hids") or [])) == 4, t.get("hids"))
        # (R4) a heading's own id is kept when it is fit and nobody else's; replaced when not
        open_doc(pg, '<p>Start</p><h2 id="caf\u00e9">Cafe</h2><h2 id="\u0440\u0430\u0437\u0434\u0435\u043b">Razdel</h2><h2 id="1">One</h2><h2 id="lp-h-7">Seven</h2><h2 id="my part">Sp</h2><h2 id="wr-mine">Wr</h2><h2 id="say&quot;hi">Q</h2><h2 id="50%">Pc</h2><p><a href="#caf\u00e9">go</a></p>')
        ev(pg, "() => __wt.caret('p', 0, true)")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        h = t.get("hids") or []
        C.ok("(R4) own ids kept: caf\u00e9, a Cyrillic word, 1, lp-h-7", h[:4] == ["caf\u00e9", "\u0440\u0430\u0437\u0434\u0435\u043b", "1", "lp-h-7"] and t.get("linked"), h)
        C.ok("(R4) ...replaced: 'my part' (a space), 'wr-mine' (Writer's), 'say\"hi' (a quote), '50%' (a percent sign); all unique", len(h) == 8 and not set(h[4:]) & {"my part", "wr-mine", 'say"hi', "50%"} and t.get("unique"), h)
        # (R4) an id another element has: the other element keeps it, the heading gets another (before it or after it)
        open_doc(pg, '<p id="intro">para</p><h1 id="intro">Intro</h1><p>x</p><h2 id="tail">Tail</h2><p id="tail">t</p><p><a name="Name">n</a></p><h2 id="Name">Named</h2>')
        ev(pg, "() => __wt.caret('p', 1, true)")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        ps = ev(pg, "() => Array.prototype.map.call(__wt.page().querySelectorAll('p[id]'), function (p) { return p.id; }).join(',')")
        C.ok("(R4) <p id=intro> before and <p id=tail> after their headings keep their ids; the headings get others; a name= is not an id", ps == "intro,tail" and t.get("unique") and t.get("linked") and (t.get("hids") or [None] * 3)[2] == "Name", [ps, t.get("hids")])
        # (R4) a made id is never one a link in the page points at, nor one any element has
        open_doc(pg, '<h1>A</h1><p>x <a href="#lp-h-1">old</a> <a href="#lp-h-2">old two</a></p><p id="lp-h-3">z</p><h2>B</h2>')
        ev(pg, "() => __wt.caret('p', 0, true)")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("(R4) links in the text to #lp-h-1 and #lp-h-2 (dead) and a paragraph lp-h-3: no heading is given any of them", not set(t.get("hids") or ["lp-h-1"]) & {"lp-h-1", "lp-h-2", "lp-h-3"} and t.get("unique") and t.get("linked"), t.get("hids"))
        # (R3) words of the person's own inside the list: nothing changes, and it says which line
        open_doc(pg, DOC)
        ev(pg, "() => __wt.caret('p', 0, true)")
        press(pg, TC)
        ev(pg, "() => { var a = __wt.page().querySelector('ul.lp-toc a'); a.parentNode.insertBefore(document.createTextNode(' draft'), a.nextSibling); var h = __wt.page().querySelectorAll('h2')[1]; h.textContent = 'Methods'; return true; }")
        pre = ev(pg, "() => __wt.html()")
        press(pg, TC)
        C.ok("(R3) a word typed after a line's link: the press changes nothing and says line 1", ev(pg, "() => __wt.html()") == pre and ev(pg, SAY) == REFUSE % 1, [ev(pg, SAY)])
        ev(pg, "() => { var l = __wt.page().querySelector('ul.lp-toc'), li = document.createElement('li'); li.textContent = 'Appendix'; l.appendChild(li); var a = l.querySelector('a'); a.parentNode.removeChild(a.nextSibling); return true; }")
        pre = ev(pg, "() => __wt.html()")
        press(pg, TC)
        C.ok("(R3) an item of plain words added at the end: nothing changes, it says line 5", ev(pg, "() => __wt.html()") == pre and ev(pg, SAY) == REFUSE % 5, [ev(pg, SAY)])
        ev(pg, "() => { var l = __wt.page().querySelector('ul.lp-toc'); l.removeChild(l.lastChild); return true; }")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("(R3) ...the person's words taken out by hand: the next press brings it up to date", t.get("lists") == 1 and t.get("outline") == "Report[Background[Detail],Methods]" and ev(pg, SAY) == "Contents brought up to date: 4 headings.", [t, ev(pg, SAY)])
        ev(pg, "() => { __wt.page().querySelector('ul.lp-toc').innerHTML = '<li><br></li>'; return true; }")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("(R3) a list emptied by hand (an empty line is nobody's words): filled again, one list", t.get("lists") == 1 and t.get("top") == 1 and t.get("outline") == "Report[Background[Detail],Methods]", t)
        # (R2) before Import, a list without the class is the person's, however much it looks like a contents
        PERSON = '<ul><li><a href="#b">Beta</a></li><li><a href="#c">Gamma</a></li></ul>'
        open_doc(pg, '<h1 id="a">Alpha</h1><p>Lead.</p>' + PERSON + '<h2 id="b">Beta</h2><h2 id="c">Gamma</h2>')
        ev(pg, "() => __wt.caret('p', 0, true)")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("(R2) a person's list of links to the headings (ids live, no class): left exactly as it was; a contents list made", PERSON in (ev(pg, "() => __wt.html()") or "") and t.get("lists") == 1 and t.get("top") == 2 and t.get("outline") == "Alpha[Beta,Gamma]", t)
        # (R2) after Import: a one-line contents whose title the person changed is still found (no second list)
        open_doc(pg, "<h1>Only</h1><p>x</p>")
        ev(pg, "() => __wt.caret('p', 0, true)")
        press(pg, TC)
        ev(pg, "() => { var t = __wt.page().querySelector('p.lp-toc-title'); t.textContent = 'Table of contents'; __wt.page().dispatchEvent(new Event('input')); return true; }")
        pg.wait_for_timeout(700)
        imported(pg)
        ev(pg, "() => __wt.caret('p', 1, true)")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("(R2) after Import, a one-line contents retitled 'Table of contents': brought up to date, no second list", t.get("top") == 1 and t.get("lists") == 1 and t.get("linked") and (ev(pg, SAY) or "").startswith("Contents brought up to date"), [t, ev(pg, SAY)])
        # (R2) after Import, a heading renamed before the press: the old list is still the one list (more than half its lines are headings)
        open_doc(pg, DOC)
        ev(pg, "() => __wt.caret('p', 0, true)")
        press(pg, TC)
        pg.wait_for_timeout(700)
        imported(pg)
        ev(pg, "() => { __wt.page().querySelectorAll('h2')[1].textContent = 'Methods used'; return __wt.caret('h2', 0, true); }")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("(R2) after Import, a heading renamed before the press: the old list brought up to date, no second", t.get("top") == 1 and t.get("lists") == 1 and t.get("outline") == "Check,Report[Background[Detail],Methods used]" and t.get("linked"), t)
        # (R2) the state Import leaves, a list of links most of whose words are no heading's: the person's, left as it is
        MOSTLY = '<ul><li><a href="#s">Shop</a></li><li><a href="#t">Tools</a></li><li><a href="#a">A</a></li></ul>'
        open_doc(pg, '<h1>A</h1><p>x</p>' + MOSTLY + '<h2>B</h2>')
        ev(pg, "() => __wt.caret('h1', 0, true)")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("(R2) after Import, a list whose lines are mostly not headings (Shop, Tools, A): left as it is, a contents list made", MOSTLY in (ev(pg, NOIDS) or "") and t.get("lists") == 1 and t.get("top") == 2 and t.get("outline") == "A[B]", t)
        # (R2) after Import, two lists that each could be the old contents: neither is touched, a new one made, said
        TWO = '<ul><li><a href="#q1">A</a></li></ul><p>y</p><ul><li><a href="#q2">B</a></li></ul>'
        open_doc(pg, '<h1>A</h1><p>x</p>' + TWO + '<h2>B</h2>')
        ev(pg, "() => __wt.caret('h1', 0, true)")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        C.ok("(R2) after Import, two lists that each could be the old contents: neither changed, a new list, and it says so", TWO in (ev(pg, NOIDS) or "") and t.get("lists") == 1 and t.get("top") == 3 and ev(pg, SAY) == "Contents added: 2 headings." + TWINS % 2, [t, ev(pg, SAY)])
        # (R4) after Import, the ids come back from the old list's lines, so links in the text land again
        open_doc(pg, '<h1 id="report">Report</h1><p>Intro words.</p><h2 id="background">Background</h2><p>See <a href="#method">the method</a>.</p><h2 id="method">Method</h2><p>end</p>')
        ev(pg, "() => __wt.caret('p', 0, true)")
        press(pg, TC)
        pg.wait_for_timeout(700)
        imported(pg)
        ev(pg, "() => __wt.caret('p', 1, true)")
        press(pg, TC)
        t = ev(pg, TOC) or {}
        land = ev(pg, "() => { var a = Array.prototype.filter.call(__wt.page().querySelectorAll('a'), function (x) { return x.textContent === 'the method'; })[0], h = a && document.getElementById(a.getAttribute('href').slice(1)); return h ? h.textContent : null; }")
        C.ok("(R4) after Import and a press: report, background, method are the headings' ids again; Save .html's own title gets another", (t.get("hids") or [])[1:] == ["report", "background", "method"] and (t.get("hids") or ["report"])[0] not in ("report", "background", "method") and t.get("unique") and t.get("top") == 1, t.get("hids"))
        C.ok("(R4) ...the link in the text (#method) lands on Method again", land == "Method", land)

        if cut_both:
            same, ginfo = guide_same_without(p, pg, S, "dropped.html")
        else:
            same, ginfo = False, "WRITER_CONTENTS or WRITER_CONTENTS_READ is not in the file"
        C.ok("the two modules add no guide section (the Writer guide is the same with both cut out)", same, ginfo)
        C.ok("no page error", not errs, errs)
        b.close()

        b, pg, errs = start(p, S.url("index.html"), phone=True)
        open_doc(pg, DOC)
        ev(pg, "() => __wt.caret('p', 0, true)")
        fits = press(pg, TC) and ev(pg, "() => { var e = document.getElementById('wr-contents-say'); if (!e) return false; var r = e.getBoundingClientRect(); return r.right <= innerWidth + 1 && !__wt.hscroll() && !!__wt.page().querySelector('ul.lp-toc'); }")
        C.ok("phone (Pixel 5): the list is made, its line fits, no sideways scroll", fits)
        b.close()
        if cut_both:
            good, info = dropped_page_works(p, "dropped.html", S)
            C.ok("both modules cut out: the page loads with no error and Writer works", good, info)
        else:
            C.ok("both modules cut out: the page loads with no error and Writer works", False, "WRITER_CONTENTS or WRITER_CONTENTS_READ is not in the file")
        if cut_read:
            good, info = dropped_page_works(p, "noread.html", S)
            C.ok("WRITER_CONTENTS_READ cut out: the page loads with no error, Writer works, and there is no Contents button", good and "Contents" not in (info.get("labels") or ["Contents"]), info)
        else:
            C.ok("WRITER_CONTENTS_READ cut out: the page loads with no error, Writer works, and there is no Contents button", False, "WRITER_CONTENTS_READ is not in the file")
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
