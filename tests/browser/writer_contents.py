# writer_contents.py -- order w3 of 2026-12-18 (WRITER_CONTENTS): a contents list made from the document's headings
# (H1, H2, H3), inserted at the caret as a linked, nested list, in Chromium. A second press brings the one list up to
# date in place (never a second list), also after the document went out as .html and came back through Import
# (which drops the class and the ids); the headings get ids that are unique; a tap on a link goes to its heading and
# Writer stays open; Undo takes an update back; saved, opened again, Save .html, the Word body and the PDF.
# Usage: python3 tests/browser/writer_contents.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import Checks, ev, Served, source, drop, start, open_doc, press, save_and_reopen, dropped_page_works, sync_playwright, guide_same_without

C = Checks("WRITER CONTENTS")
TC = "Insert a contents list of the headings, or bring the one there up to date"
NONE = "No headings yet: make a line a heading with H1 or H2, then tap Contents again."
text = source(sys.argv)
pages = {"index.html": text}
cut = drop(text, "WRITER_CONTENTS")
if cut:
    pages["dropped.html"] = cut
S = Served(pages)
# the contents list as "text>target" lines, nested by brackets; and whether every link reaches a heading of its words
TOC = """() => { var pe = __wt.page(), uls = pe.querySelectorAll('ul.lp-toc');
  function walk(ul) { return Array.prototype.filter.call(ul.children, function (li) { return li.tagName === 'LI'; }).map(function (li) {
    var a = li.querySelector('a'), sub = null; for (var k = li.firstChild; k; k = k.nextSibling) if (k.nodeName === 'UL') sub = k;
    return (a ? a.textContent : '?') + (sub ? '[' + walk(sub) + ']' : ''); }).join(','); }
  var links = Array.prototype.map.call(pe.querySelectorAll('ul.lp-toc a'), function (a) { var h = a.getAttribute('href') || '', t = h.charAt(0) === '#' ? document.getElementById(h.slice(1)) : null;
    return !!t && pe.contains(t) && /^H[1-3]$/.test(t.tagName) && t.textContent.replace(/\\s+/g, ' ').trim() === a.textContent; });
  var ids = Array.prototype.map.call(pe.querySelectorAll('h1,h2,h3'), function (h) { return h.id; });
  var uniq = ids.every(function (id, i) { return id && ids.indexOf(id) === i; });
  return { lists: uls.length, titles: pe.querySelectorAll('p.lp-toc-title').length, outline: uls[0] ? walk(uls[0]) : null, linked: links.length > 0 && links.every(Boolean), unique: uniq,
    order: Array.prototype.map.call(pe.children, function (c) { return c.className === 'lp-gap' ? null : c.tagName.toLowerCase() + (c.className ? '.' + c.className : ''); }).filter(Boolean).join(' ') }; }"""
SAY = "() => { var e = document.getElementById('wr-contents-say'); return e ? e.textContent : null; }"
DOC = "<h1>Report</h1><p>Intro words.</p><h2>Background</h2><p>b</p><h3>Detail</h3><p>c</p><h2>Method</h2><p>d</p>"
try:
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
        xml = ev(pg, "(h) => __wt.docx(h)", stored) or ""
        C.ok("the Word body: the list's words, as links inside the document (w:anchor)", "Background two" in xml and "w:anchor=" in xml, xml[:300])
        pdf = ev(pg, "(h) => __wt.pdf(h)", stored) or ""
        C.ok("Save .pdf makes a PDF with the list's words", pdf.startswith("%PDF") and "Background two" in pdf)

        # after Save .html and Import: no class, no ids; the list is still the one list
        imported = ev(pg, "(h) => __wt.cleaned(h)", stored) or ""
        C.ok("(Import drops the class and the ids, keeps the #links)", "lp-toc" not in imported and ' id="' not in imported and 'href="#' in imported, imported[:300])
        open_doc(pg, imported)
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
        # (the lead's check-writer, 2026-12-19: no guide section in 1.24.62: it moved the search's rarity; owed)
        if cut:
            same, ginfo = guide_same_without(p, pg, S, "dropped.html")
        else:
            same, ginfo = False, "WRITER_CONTENTS is not in the file"
        C.ok("WRITER_CONTENTS adds no guide section (the Writer guide is the same with it cut out)", same, ginfo)
        C.ok("no page error", not errs, errs)
        b.close()

        b, pg, errs = start(p, S.url("index.html"), phone=True)
        open_doc(pg, DOC)
        ev(pg, "() => __wt.caret('p', 0, true)")
        fits = press(pg, TC) and ev(pg, "() => { var e = document.getElementById('wr-contents-say'); if (!e) return false; var r = e.getBoundingClientRect(); return r.right <= innerWidth + 1 && !__wt.hscroll() && !!__wt.page().querySelector('ul.lp-toc'); }")
        C.ok("phone (Pixel 5): the list is made, its line fits, no sideways scroll", fits)
        b.close()
        if cut:
            good, info = dropped_page_works(p, "dropped.html", S)
            C.ok("WRITER_CONTENTS cut out: the page loads with no error and Writer works", good, info)
        else:
            C.ok("WRITER_CONTENTS cut out: the page loads with no error and Writer works", False, "WRITER_CONTENTS is not in the file")
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
