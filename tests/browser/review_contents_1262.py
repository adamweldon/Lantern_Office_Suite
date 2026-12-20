# review_contents_1262.py -- the reviewer's replay of Writer's Contents tool (WRITER_CONTENTS, 1.26.2): every case of
# tests/fixtures/review_1262_writer/contents.json (a document, then steps: the caret put, Contents pressed, the
# document changed by hand, saved and opened again, saved as .html and imported, Undo) run in Chromium as a person
# presses it. The outline the list should have is worked out here in python from the page's headings (an H3 after
# an H1 is a child of the H1; two H3 under it are siblings), not taken from the page: one list, nested as the
# headings are, every line linked to its own heading, ids unique, ids kept, nothing else changed, the same after
# save and reopen. A "must" case that differs fails the run; a "judgement" case is printed and recorded, not failed.
# Usage: python3 tests/browser/review_contents_1262.py [candidate inner source] [--only substring] [--out result.json]
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import ev, Served, source, start, open_doc, press, save_and_reopen, sync_playwright
from review_1262_common import parse, ser, Node

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CASES = os.path.join(ROOT, "tests", "fixtures", "review_1262_writer", "contents.json")
TC = "Insert a contents list of the headings, or bring the one there up to date"
SAY = "() => { var e = document.getElementById('wr-contents-say'); return e ? e.textContent : null; }"
CARET = """(c) => { var pe = __wt.page(); pe.focus(); var s = getSelection(), r = document.createRange();
  if (c.none) { s.removeAllRanges(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); return true; }
  if (c.text) { var w = document.createTreeWalker(pe, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) { var i = n.nodeValue.indexOf(c.text); if (i >= 0) { var o = c.at === 'start' ? i : i + c.text.length;
      r.setStart(n, o); r.collapse(true); s.removeAllRanges(); s.addRange(r); return true; } } return false; }
  var el = pe.querySelectorAll(c.css[0])[c.css[1]]; if (!el) return false; r.selectNodeContents(el); r.collapse(c.at === 'start');
  s.removeAllRanges(); s.addRange(r); return true; }"""
HEADS = ("h1", "h2", "h3")

args = [a for a in sys.argv[1:]]
only, outp = None, None
if "--only" in args:
    i = args.index("--only"); only = args[i + 1]; del args[i:i + 2]
if "--out" in args:
    i = args.index("--out"); outp = args[i + 1]; del args[i:i + 2]
text = source([sys.argv[0]] + args[:1])
S = Served({"index.html": text})
cases = json.load(open(CASES, encoding="utf-8"))
# (the sub-lead of 2026-12-19, agent/orders/2026-12-19-contents/PLAN.md) where a ruling of the new plan changes what
# a case of this review expects, the case's checks are replaced here, and only here; contents.json stays as the
# reviewer wrote it, and no case is dropped. Each entry names its ruling.
RULINGS = {
    # (ruling R2: before Import a list without the class is the person's, however much it looks like a contents;
    # this document, a classless list whose link reaches a heading that has its id, no route of Writer's makes:
    # Paste and Import drop ids as well as classes.) The person's list and its Contents line are left exactly as
    # they are, and a contents list is made at the caret: the reviewer's own outline, links and ids still hold.
    "toc-class-lost-lp-links": {"outline": "A[B]", "linked": True, "unique": True,
                                "preserve": ['<p>Contents</p><ul><li><a href="#lp-h-1">A</a></li></ul>'],
                                "order": "p ul h1 p p.lp-toc-title ul.lp-toc h2"},
    # (ruling R12: one heading is "1 heading.") the reviewer's own note on this case was the grammar
    "single-heading": {"lists": 1, "outline": "Only", "linked": True, "unique": True, "say": "Contents added: 1 heading."},
}
for c in cases:
    if c["id"] in RULINGS:
        c["checks"] = RULINGS[c["id"]]
if only:
    cases = [c for c in cases if only in c["id"]]


def norm(html):
    return ser(parse(html or ""))


def classes(n):
    return (n.attr("class") or "").split()


def tocs(root, find):
    """the contents lists: top-level UL/OL with class lp-toc; with find=title also one right after a top-level
    paragraph that reads Contents whose links all go to #... (Import drops the class). [(title p or None, list)]"""
    kids = root.elements()
    out = []
    for i, k in enumerate(kids):
        if k.tag not in ("ul", "ol"):
            continue
        prev = kids[i - 1] if i else None
        title = prev if (prev is not None and prev.tag == "p" and prev.words() == "Contents") else None
        links = [a for a in k.walk() if a.tag == "a"]
        if "lp-toc" in classes(k) or (find == "title" and title is not None and links and all((a.attr("href") or "").startswith("#") for a in links)):
            out.append((title, k))
    return out


def outline_of_list(ul):
    parts = []
    for li in ul.elements():
        if li.tag != "li":
            continue
        a = next((d for d in li.walk() if d.tag == "a"), None)
        sub = None
        for k in li.elements():
            if k.tag in ("ul", "ol"):
                sub = k
        parts.append((a.words() if a is not None else "?") + ("[" + outline_of_list(sub) + "]" if sub is not None else ""))
    return ",".join(parts)


def inside(n, nodes):
    while n is not None:
        if any(n is x for x in nodes):
            return True
        n = n.parent
    return False


def headings(root, lists):
    return [h for h in root.walk() if h.tag in HEADS and h.words() and not inside(h, lists)]


def expected_outline(hs):
    """parent of a heading: the nearest one before it of a higher level (smaller number)"""
    roots, stack = [], []
    for h in hs:
        lv = int(h.tag[1])
        node = {"w": h.words(), "kids": []}
        while stack and stack[-1][0] >= lv:
            stack.pop()
        (stack[-1][1]["kids"] if stack else roots).append(node)
        stack.append((lv, node))

    def txt(ns):
        return ",".join(n["w"] + ("[" + txt(n["kids"]) + "]" if n["kids"] else "") for n in ns)
    return txt(roots)


def ids_in(root):
    return [n.attr("id") for n in root.walk() if n.attr("id") is not None]


def by_id(root, i):
    m = [n for n in root.walk() if n.attr("id") == i]
    return m


def strip_hid(n, k):
    return k == "id" and n.tag in ("h1", "h2", "h3", "h4", "h5", "h6")


def without(root, drop):
    return ser(root, skip=lambda n: "" if any(n is d for d in drop) else None, strip_attr=strip_hid)


def check(case, html, say, start_html, snaps, first_ids, oldid):
    ck, prob = case["checks"], []
    root = parse(html)
    find = ck.get("find", "class")
    tl = tocs(root, find)
    lists = [l for _, l in tl]
    if ck.get("none"):
        if not (say or "").startswith("No headings yet"):
            prob.append("said %r" % say)
        if norm(html) != norm(start_html):
            prob.append("the document changed: %r" % html[:300])
        return prob
    if "say" in ck and ck["say"] not in (say or ""):
        prob.append("said %r, expected %r" % (say, ck["say"]))
    if "undo_to" in ck:
        a, b = without(parse(snaps[ck["undo_to"]]), []), without(root, [])
        if a != b:
            prob.append("after Undo: %r expected %r" % (b[:400], a[:400]))
        return prob
    if "lists" in ck:
        if len(lists) != ck["lists"]:
            prob.append("%d contents lists" % len(lists))
        titles = [k for k in root.elements() if k.tag == "p" and k.words() == "Contents"]
        if len(titles) != 1:
            prob.append("%d Contents title paragraphs" % len(titles))
    hs = headings(root, lists)
    want = expected_outline(hs) if ck.get("outline") == "auto" else ck.get("outline")
    if want is not None and lists:
        got = outline_of_list(lists[0])
        if got != want:
            prob.append("outline %r, expected %r" % (got, want))
        if ck.get("outline") != "auto" and expected_outline(hs) != want:
            prob.append("(headings now read %r)" % expected_outline(hs))
    if ck.get("all_lists_current"):
        for l in lists:
            if outline_of_list(l) != expected_outline(hs):
                prob.append("a list not up to date: %r" % outline_of_list(l))
    if ck.get("linked") and lists:
        links = [a for a in lists[0].walk() if a.tag == "a"]
        targets = []
        for a in links:
            href = a.attr("href") or ""
            m = by_id(root, href[1:]) if href.startswith("#") else []
            if len(m) != 1 or m[0].tag not in HEADS or m[0].words() != a.words():
                prob.append("link %r -> %r goes to %s" % (a.words(), href, [(x.tag, x.words()[:20]) for x in m]))
            elif m:
                targets.append(m[0])
        if not prob and [id(t) for t in targets] != [id(h) for h in hs]:
            prob.append("links not in heading order")
    if ck.get("unique"):
        ids = ids_in(root)
        d = sorted(set(i for i in ids if ids.count(i) > 1))
        if d:
            prob.append("ids not unique: %r" % d)
        if any(not h.attr("id") for h in hs):
            prob.append("a heading without an id")
    for i, w in (ck.get("keep_ids") or {}).items():
        m = [n for n in by_id(root, i) if n.tag in HEADS]
        if not m or m[0].words() != w:
            prob.append("id %r no longer on the heading %r" % (i, w))
    if ck.get("stable") and first_ids:
        now = {}
        for h in hs:
            now.setdefault(h.words(), []).append(h.attr("id"))
        for w, i in first_ids.items():
            if w in now and len(now[w]) == 1 and now[w][0] != i:
                prob.append("heading %r changed id %r -> %r" % (w, i, now[w][0]))
    if "order" in ck:
        got = " ".join(k.tag + ("." + ".".join(classes(k)) if classes(k) else "") for k in root.elements())
        if got != ck["order"]:
            prob.append("order %r, expected %r" % (got, ck["order"]))
    for snip in ck.get("preserve") or []:
        if norm(snip) not in ser(root):
            prob.append("lost: %r" % snip[:120])
    if ck.get("rest"):
        drop = [l for _, l in tl] + [t for t, _ in tl if t is not None]
        a, b = without(parse(start_html), []), without(root, drop)
        if a != b:
            prob.append("rest of the document changed: %r -> %r" % (a[:400], b[:400]))
    if "body_link" in ck:
        for a in root.walk():
            if a.tag == "a" and not inside(a, lists) and (a.attr("href") or "").startswith("#"):
                m = by_id(root, a.attr("href")[1:])
                if len(m) != 1 or m[0].words() != ck["body_link"]:
                    prob.append("a link in the text %r now goes to %s" % (a.attr("href"), [x.words()[:20] for x in m]))
    if ck.get("dead_link_not_reused") and oldid:
        m = [n for n in by_id(root, oldid) if n.tag in HEADS]
        if m:
            prob.append("the removed heading's id %r is now on %r" % (oldid, m[0].words()))
    return prob


def taps(pg):
    """every line of the (first) contents list tapped: the caret in the heading it names, Writer open"""
    n = ev(pg, "() => { var u = __wt.page().querySelector('ul.lp-toc') || Array.prototype.filter.call(__wt.page().children, function (c) { return c.tagName === 'UL'; })[0]; return u ? u.querySelectorAll('a').length : 0; }") or 0
    bad = []
    for i in range(n):
        ev(pg, "() => { window.scrollTo(0, 0); return true; }")
        ok = ev(pg, """(i) => { var u = __wt.page().querySelector('ul.lp-toc') || Array.prototype.filter.call(__wt.page().children, function (c) { return c.tagName === 'UL'; })[0];
            var a = u.querySelectorAll('a')[i]; a.setAttribute('data-rv-link', '1'); return a.getAttribute('href'); }""", i)
        try:
            pg.locator("[data-rv-link]").first.click(timeout=5000)
        except Exception as e:
            bad.append("line %d: could not tap (%s)" % (i, str(e).split("\n")[0][:80]))
            ev(pg, "() => { var a = document.querySelector('[data-rv-link]'); if (a) a.removeAttribute('data-rv-link'); return true; }")
            continue
        pg.wait_for_timeout(200)
        w = ev(pg, """() => { var a = document.querySelector('[data-rv-link]'), href = a ? a.getAttribute('href') : ''; if (a) a.removeAttribute('data-rv-link');
            var s = getSelection(), n = s.rangeCount ? s.getRangeAt(0).startContainer : null; for (; n && !/^H[1-3]$/.test(n.nodeName); n = n.parentNode) {}
            var t = href && href.charAt(0) === '#' ? document.getElementById(href.slice(1)) : null;
            var r = t ? t.getBoundingClientRect() : null;
            return { href: href, at: n ? n.id : null, same: !!(n && t && n === t), hash: location.hash, app: document.body.getAttribute('data-app'), seen: r ? (r.top >= 0 && r.top < innerHeight) : false }; }""") or {}
        if not (w.get("same") and w.get("hash") == "#writer" and w.get("app") == "writer" and w.get("seen")):
            bad.append("line %d %r: %r" % (i, ok, w))
    if n == 0:
        bad.append("no lines to tap")
    return bad


results, must_fail, judged = [], 0, 0
try:
    with sync_playwright() as p:
        br, pg, errs = start(p, S.url("index.html"))
        for case in cases:
            doc_id = open_doc(pg, case["html"])
            start_html = ev(pg, "() => __wt.html()")
            snaps, first_ids, say, prob, oldid = {}, None, None, [], None
            for st in case["steps"]:
                if "caret" in st:
                    if not ev(pg, CARET, st["caret"]):
                        prob.append("could not put the caret %r" % st["caret"])
                elif st.get("press"):
                    press(pg, TC)
                    say = ev(pg, SAY)
                    if first_ids is None:
                        r = parse(ev(pg, "() => __wt.html()"))
                        first_ids = {}
                        cnt = {}
                        for h in r.walk():
                            if h.tag in HEADS and h.words():
                                cnt[h.words()] = cnt.get(h.words(), 0) + 1
                                first_ids[h.words()] = h.attr("id")
                        first_ids = {w: i for w, i in first_ids.items() if cnt[w] == 1}
                elif "js" in st:
                    ev(pg, "() => { " + st["js"] + " return true; }")
                    ev(pg, "() => { __wt.page().dispatchEvent(new Event('input')); return true; }")
                elif st.get("save"):
                    stored, again = save_and_reopen(pg, doc_id)
                    if norm(stored) != norm(again):
                        prob.append("reopened differs from stored")
                elif st.get("import"):
                    saved = ev(pg, "() => __wt.savedHtml()") or ""
                    cleaned = ev(pg, "(h) => __wt.cleaned(h)", saved) or ""
                    doc_id = open_doc(pg, cleaned)
                elif st.get("undo"):
                    press(pg, "Undo")
                elif "snap" in st:
                    snaps[st["snap"]] = ev(pg, "() => __wt.html()")
            oldid = ev(pg, "() => window.__oldid || null")
            ev(pg, "() => { window.__oldid = null; return true; }")
            html = ev(pg, "() => __wt.html()") or ""
            try:
                prob += check(case, html, say, start_html, snaps, first_ids, oldid)
            except Exception as e:
                prob.append("replay could not read it: %r" % e)
            if case["checks"].get("taps"):
                prob += taps(pg)
                if norm(ev(pg, "() => __wt.html()")) != norm(html):
                    prob.append("a tap changed the document")
            if not case["checks"].get("none") and "undo_to" not in case["checks"]:
                ev(pg, "() => { __wt.page().dispatchEvent(new Event('input')); return true; }")
                stored, again = save_and_reopen(pg, doc_id)
                if norm(stored) != norm(html) or norm(again) != norm(stored):
                    prob.append("save and reopen: %r" % (stored or "")[:300])
            ok = not prob
            results.append({"id": case["id"], "class": case["class"], "agree": ok, "problems": prob, "say": say, "after": html})
            if not ok:
                if case["class"] == "must":
                    must_fail += 1
                else:
                    judged += 1
            print("%s  %-36s %s" % ("ok  " if ok else ("FAIL" if case["class"] == "must" else "JUDG"), case["id"], "" if ok else " | ".join(prob)[:700]))
            sys.stdout.flush()
        if errs:
            print("page errors:", errs[:5])
            must_fail += 1
        br.close()
except Exception as e:
    print("the replay did not run to its end:", e)
    must_fail += 1
finally:
    S.close()
if outp:
    json.dump(results, open(outp, "w"), indent=1)
agree = sum(1 for r in results if r["agree"])
print("%d cases: %d agree, %d must-hold differ, %d judgement differ" % (len(results), agree, must_fail, judged))
if must_fail or len(results) < len(cases):
    print("REVIEW CONTENTS 1262: %d MUST-HOLD CASES DIFFER" % must_fail)
    sys.exit(1)
print("ALL REVIEW CONTENTS 1262 CHECKS PASS")
