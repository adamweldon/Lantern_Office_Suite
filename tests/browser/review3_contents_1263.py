# review3_contents_1263.py -- the third reviewer's replay of Writer's Contents tool (WRITER_CONTENTS_READ and
# WRITER_CONTENTS, 1.24.63), held to the rulings R1 to R14 of agent/orders/2026-12-19-contents/PLAN.md.
# Replays tests/fixtures/review3_1263_contents/cases.json (gen_cases.py writes it) in Chromium through
# writer_tools_harness, one browser at a time. For each case: the document opened (and its setup done), measured
# (S0); the caret put; Contents pressed (S1); Undo (U1, by the toolbar's Undo or Ctrl+Z); the caret put again and
# pressed (S1b); pressed again (S2); saved and opened again; the Word body made; and, where asked, Save .html,
# Import and a press. Everything outside the contents list is compared with S0 byte for byte (the listed headings'
# ids aside, which R4 rules on, and the empty paragraph the caret stood in, which the list takes the place of).
# A check of class WRONG is must-hold; a check the case names in "judge" is reported, never failed on.
# Usage: python3 tests/browser/review3_contents_1263.py [candidate inner source] [--only a,b] [--json out]
import sys, os, re, json, time
import xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import Served, source, start, open_doc, press, save_and_reopen, sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CASES = os.path.join(ROOT, "tests", "fixtures", "review3_1263_contents", "cases.json")
TC = "Insert a contents list of the headings, or bring the one there up to date"
NONE = "No headings yet: make a line a heading with H1 or H2, then tap Contents again."
REFUSE = "Contents not brought up to date: line %d of the list has words of your own. Move them out of the list, or delete the list, then tap Contents again."
OTHER = " Another contents list further on was left as it is."
TWINS = " %d lists here look like an old contents list, so none was changed: delete the ones you do not want."
TWO = " Undo takes it out in two presses (this browser makes it two steps here)."
CANT = " Undo cannot take it out here: delete it by hand if need be."

args = sys.argv[1:]
only, jout, src = None, None, []
i = 0
while i < len(args):
    if args[i] == "--only":
        only = args[i + 1].split(","); i += 2
    elif args[i] == "--json":
        jout = args[i + 1]; i += 2
    else:
        src.append(args[i]); i += 1

# The reviewer's own reading of the rulings, written before the modules were read: which list is THE list (R1),
# which headings are listed and with what words (R5, R6), how they nest (R7), what id is fit (R4).
R3 = r"""() => { window.__r3pwn = 0; window.__r3 = {
  cls: function (e) { var c = e.getAttribute && e.getAttribute('class'); return c ? c.split(/[ \t\n\f\r]+/) : []; },
  isToc: function (e) { return e.nodeType === 1 && (e.tagName === 'UL' || e.tagName === 'OL') && this.cls(e).indexOf('lp-toc') >= 0; },
  tocs: function (pe) { var me = this; return Array.prototype.filter.call(pe.querySelectorAll('ul,ol'), function (l) {
    if (!me.isToc(l)) return false; for (var n = l.parentNode; n && n !== pe; n = n.parentNode) if (me.isToc(n)) return false; return true; }); },
  the: function (pe) { return this.tocs(pe)[0] || null; },
  inside: function (n, a) { for (; n; n = n.parentNode) if (n === a) return true; return false; },
  words: function (e) { return e.textContent.replace(/[ \t\n\f\r\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+/g, ' ').replace(/^ | $/g, ''); },
  heads: function (pe) { var t = this.the(pe), me = this; return Array.prototype.filter.call(pe.querySelectorAll('h1,h2,h3'), function (h) { return !(t && me.inside(h, t)) && me.words(h) !== ''; }); },
  fit: function (id) { return typeof id === 'string' && id !== '' && !/[\s"'<>&%#\\\x00-\x1f\x7f-\x9f]/.test(id) && id.slice(0, 3) !== 'wr-'; },
  count: function (id) { var n = 0, all = document.getElementsByTagName('*'); for (var i = 0; i < all.length; i++) if (all[i].getAttribute('id') === id) n++; return n; },
  outline: function (pe) { var hs = this.heads(pe), me = this, root = { k: [] }, st = [{ l: 0, n: root }];
    hs.forEach(function (h) { var l = +h.tagName.charAt(1); while (st[st.length - 1].l >= l) st.pop(); var n = { w: me.words(h), k: [] }; st[st.length - 1].n.k.push(n); st.push({ l: l, n: n }); });
    function s(n) { return n.k.map(function (c) { return c.w + (c.k.length ? '[' + s(c) + ']' : ''); }).join(','); } return s(root); },
  lines: function (ul) { var me = this; return Array.prototype.filter.call(ul.children, function (li) { return li.tagName === 'LI'; }).map(function (li) {
    var a = null, sub = null; for (var k = li.firstChild; k; k = k.nextSibling) { if (k.nodeName === 'A' && !a) a = k; if (k.nodeName === 'UL' || k.nodeName === 'OL') sub = k; }
    return (a ? me.words(a) : '?') + (sub ? '[' + me.lines(sub) + ']' : ''); }).join(','); },
  frag: function (h) { if (!h || h.charAt(0) !== '#') return null; var f = h.slice(1), d = f; try { d = decodeURIComponent(f); } catch (e) {} return [f, d]; },
  shape: function (pe) { var t = this.the(pe), me = this, bad = [], hs = this.heads(pe); if (!t) return 'no list';
    var as = t.querySelectorAll('a');
    if (as.length !== hs.length) bad.push(as.length + ' links for ' + hs.length + ' headings');
    Array.prototype.forEach.call(as, function (a, i) { var h = hs[i], href = a.getAttribute('href') || '';
      if (a.attributes.length !== 1) bad.push('link attrs ' + Array.prototype.map.call(a.attributes, function (x) { return x.name; }).join(' '));
      if (!h) return; if (href !== '#' + h.id) bad.push('line ' + (i + 1) + ' href ' + href + ' for id ' + h.id);
      if (me.words(a) !== me.words(h)) bad.push('line ' + (i + 1) + ' words ' + me.words(a).slice(0, 30) + ' / ' + me.words(h).slice(0, 30));
      if (a.children.length) bad.push('line ' + (i + 1) + ' link holds elements'); });
    Array.prototype.forEach.call(t.querySelectorAll('*'), function (e) { if (!/^(LI|A|UL)$/.test(e.tagName)) bad.push('element ' + e.tagName);
      if (e.tagName !== 'A' && e.attributes.length) bad.push(e.tagName + ' has ' + Array.prototype.map.call(e.attributes, function (x) { return x.name; }).join(' ')); });
    return bad.length ? bad.slice(0, 6).join(' | ') : true; },
  ids: function (pe) { var me = this, bad = []; this.heads(pe).forEach(function (h) { if (!me.fit(h.id)) bad.push('unfit ' + JSON.stringify(h.id)); else if (me.count(h.id) !== 1) bad.push('shared ' + h.id); }); return bad.length ? bad.slice(0, 6).join(' | ') : true; },
  path: function (pe, n) { var p = []; for (; n && n !== pe; n = n.parentNode) p.unshift(Array.prototype.indexOf.call(n.parentNode.childNodes, n)); return p; },
  at: function (root, p) { var n = root; for (var i = 0; i < p.length && n; i++) n = n.childNodes[p[i]]; return n; },
  // the page with THE list (and, given, a title paragraph) taken out, the listed headings' ids taken off, the gaps out
  norm: function (pe, drop, emptyP) { var me = this, hs = this.heads(pe).map(function (h) { return me.path(pe, h); });
    var dp = (drop || []).filter(Boolean).map(function (e) { return me.path(pe, e); });
    var c = pe.cloneNode(true), hn = hs.map(function (p) { return me.at(c, p); }), dn = dp.map(function (p) { return me.at(c, p); });
    hn.forEach(function (h) { if (h && h.removeAttribute) h.removeAttribute('id'); });
    dn.forEach(function (e) { if (e && e.parentNode) e.parentNode.removeChild(e); });
    Array.prototype.slice.call(c.querySelectorAll('div.lp-gap')).forEach(function (e) { e.parentNode.removeChild(e); });
    if (emptyP) Array.prototype.slice.call(c.querySelectorAll('p')).forEach(function (e) { if (/^(<br>)?$/.test(e.innerHTML)) e.parentNode.removeChild(e); });
    return c.innerHTML; },
  inert: function (h) { var d = document.implementation.createHTMLDocument(''), e = d.createElement('div'); d.body.appendChild(e); e.innerHTML = h; return e; },
  text: function (s) { var d = document.implementation.createHTMLDocument('').createElement('div'); d.innerHTML = s; return d.textContent.replace(/\s+/g, ''); },
  full: function (pe) { return pe.innerHTML.replace(/<div class="lp-gap"[^>]*><\/div>/g, ''); },
  attrs: function (pe) { var o = {}, t = this.the(pe); Array.prototype.forEach.call(pe.querySelectorAll('*:not(.lp-gap)'), function (e) { Array.prototype.forEach.call(e.attributes, function (a) { o[a.name] = 1; }); }); return o; },
  tags: function (pe) { var o = {}; Array.prototype.forEach.call(pe.querySelectorAll('*:not(.lp-gap)'), function (e) { o[e.tagName] = 1; }); return o; },
  danger: function (pe) { var n = 0; Array.prototype.forEach.call(pe.querySelectorAll('*'), function (e) { Array.prototype.forEach.call(e.attributes, function (a) { if (/^on/i.test(a.name) || (a.name === 'href' && /^\s*javascript:/i.test(a.value))) n++; }); }); return n; },
  // every link outside THE list with a fragment: what it lands on (tag and words), or null
  lands: function (pe) { var t = this.the(pe), me = this, o = [];
    Array.prototype.forEach.call(pe.querySelectorAll('a[href]'), function (a) { if (t && me.inside(a, t)) return; var f = me.frag(a.getAttribute('href')); if (!f || !f[1]) return;
      var x = document.getElementById(f[1]) || document.getElementById(f[0]); o.push([me.path(pe, a).join('.'), x && pe.contains(x) ? x.tagName + ':' + me.words(x).slice(0, 40) : null]); }); return o; },
  fragments: function (pe) { var o = {}, me = this; Array.prototype.forEach.call(pe.querySelectorAll('a[href]'), function (a) { var f = me.frag(a.getAttribute('href')); if (f) { o[f[0]] = 1; o[f[1]] = 1; } }); return o; },
  allIds: function () { var o = {}, all = document.getElementsByTagName('*'); for (var i = 0; i < all.length; i++) { var v = all[i].getAttribute('id'); if (v !== null) o[v] = 1; } return o; },
  titleP: function (pe) { return pe.querySelectorAll('p.lp-toc-title').length; },
  topLists: function (pe) { return Array.prototype.filter.call(pe.children, function (c) { return c.tagName === 'UL' || c.tagName === 'OL'; }).length; },
  say: function () { var e = document.getElementById('wr-contents-say'); return e ? e.textContent : null; },
  snap: function (pe) { var t = this.the(pe), me = this, prev = t ? t.previousElementSibling : null;
    while (prev && prev.className === 'lp-gap') prev = prev.previousElementSibling;
    return { full: this.full(pe), toc: t ? t.cloneNode(false).outerHTML : null, tocPath: t ? this.path(pe, t) : null, ntoc: this.tocs(pe).length,
      top: this.topLists(pe), titles: this.titleP(pe), outline: this.outline(pe), lines: t ? this.lines(t) : null,
      hids: this.heads(pe).map(function (h) { return h.getAttribute('id'); }), heads: this.heads(pe).length, lands: this.lands(pe),
      attrs: this.attrs(pe), tags: this.tags(pe), danger: this.danger(pe), pwn: window.__r3pwn, say: this.say(),
      titleBefore: !!(prev && prev.tagName === 'P' && me.cls(prev).indexOf('lp-toc-title') >= 0) }; }
}; return true; }"""

FIND = r"""(a) => { var pe = __wt.page(), w = document.createTreeWalker(pe, NodeFilter.SHOW_TEXT, null, false), n, t = __r3.the(pe);
  while ((n = w.nextNode())) { if (a.skipToc && t && __r3.inside(n, t)) continue; var i = n.nodeValue.indexOf(a.s); if (i >= 0) return [n, i]; } return null; }"""


def place(pg, cr):
    """the caret (or a selection) where the case says"""
    k = cr[0]
    if k == "css":
        return pg.evaluate("(a) => __wt.caret(a[0], a[1], a[2])", cr[1:4])
    if k == "none":
        return pg.evaluate("() => { getSelection().removeAllRanges(); document.activeElement && document.activeElement.blur && document.activeElement.blur(); return true; }")
    if k == "text":
        return pg.evaluate("""(a) => { var pe = __wt.page(), w = document.createTreeWalker(pe, NodeFilter.SHOW_TEXT, null, false), n; pe.focus();
          while ((n = w.nextNode())) { var i = n.nodeValue.indexOf(a[0]); if (i >= 0) { var r = document.createRange(); r.setStart(n, i + a[1]); r.collapse(true);
          var s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; } } return false; }""", [cr[1], cr[2]])
    if k in ("sel", "selback"):
        return pg.evaluate("""(a) => { var pe = __wt.page(), w = document.createTreeWalker(pe, NodeFilter.SHOW_TEXT, null, false), n, s0 = null, s1 = null; pe.focus();
          while ((n = w.nextNode())) { var i; if (!s0) { i = n.nodeValue.indexOf(a[0]); if (i >= 0) { s0 = [n, i]; var j = n.nodeValue.indexOf(a[1], i); if (a[0] === a[1]) { s1 = [n, i + a[1].length]; break; } if (j > i) { s1 = [n, j + a[1].length]; break; } continue; } }
            else { i = n.nodeValue.indexOf(a[1]); if (i >= 0) { s1 = [n, i + a[1].length]; break; } } }
          if (!s0 || !s1) return false; var s = getSelection(); s.removeAllRanges();
          if (a[2]) { s.collapse(s1[0], s1[1]); s.extend(s0[0], s0[1]); } else { var r = document.createRange(); r.setStart(s0[0], s0[1]); r.setEnd(s1[0], s1[1]); s.addRange(r); } return true; }""",
                           [cr[1], cr[2], k == "selback"])
    if k == "aftergap":
        pg.wait_for_timeout(500)
        return pg.evaluate("""() => { var pe = __wt.page(), g = pe.querySelector('.lp-gap'); if (!g) return false; var n = g.nextElementSibling; while (n && n.tagName !== 'P') n = n.nextElementSibling;
          if (!n) return false; pe.focus(); var r = document.createRange(); r.selectNodeContents(n); r.collapse(false); var s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; }""")
    if k == "seltext":
        return pg.evaluate("(w) => __wt.select(w)", cr[1])
    if k == "selall":
        pg.evaluate("() => __wt.caret('p', 0, true) || __wt.caret(null, 0, true)")
        pg.keyboard.press("Control+a")
        return True
    if k == "selnode":
        return pg.evaluate("""(a) => { var pe = __wt.page(), e = pe.querySelectorAll(a[0])[a[1]]; if (!e) return false; pe.focus(); var r = document.createRange(); r.selectNode(e);
          var s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; }""", [cr[1], cr[2]])
    if k in ("click", "clickkey"):
        pg.evaluate("(a) => { var e = __wt.page().querySelectorAll(a[0])[a[1]]; e.setAttribute('data-r3-click', '1'); e.scrollIntoView({block: 'center'}); return true; }", [cr[1], cr[2]])
        pg.locator("[data-r3-click]").first.click()
        pg.evaluate("() => { var e = document.querySelector('[data-r3-click]'); if (e) e.removeAttribute('data-r3-click'); return true; }")
        if k == "clickkey":
            pg.keyboard.press(cr[3])
        return True
    raise ValueError("caret " + k)


def snap(pg):
    return pg.evaluate("() => __r3.snap(__wt.page())")


def do_press(pg):
    pg.evaluate("() => { var e = document.getElementById('wr-contents-say'); if (e) e.textContent = ''; return true; }")
    press(pg, TC)
    pg.wait_for_timeout(120)


def setup_step(pg, st, doc):
    op = st[0]
    if op == "caret":
        place(pg, st[1:])
    elif op == "seltext":
        place(pg, st)
    elif op == "press":
        do_press(pg)
    elif op == "undo":
        press(pg, "Undo"); pg.wait_for_timeout(120)
    elif op == "js":
        pg.evaluate("() => { var pe = __wt.page(); var r = (function (pe) { " + st[1] + " })(pe); pe.dispatchEvent(new Event('input', {bubbles: true})); return r; }")
        pg.wait_for_timeout(80)
    elif op == "type":
        pg.keyboard.type(st[1]); pg.wait_for_timeout(120)
    elif op == "key":
        pg.keyboard.press(st[1]); pg.wait_for_timeout(120)
    elif op == "save":
        save_and_reopen(pg, doc)
    elif op == "open":
        doc = open_doc(pg, st[1])
    elif op == "paper":
        pg.select_option('select[title="Paper size"]', st[1])
        pg.wait_for_timeout(600)
    elif op == "selectlist":
        pg.evaluate("() => { var pe = __wt.page(), t = __r3.the(pe); pe.focus(); var r = document.createRange(); r.selectNodeContents(t); var s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; }")
    elif op == "label":
        pg.evaluate("(t) => { var b = Array.prototype.filter.call(document.querySelectorAll('.toolbar button'), function (x) { return x.textContent === t; })[0]; b.setAttribute('data-wt-press', '1'); return true; }", st[1])
        pg.locator("[data-wt-press]").first.click()
        pg.evaluate("() => { var b = document.querySelector('[data-wt-press]'); if (b) b.removeAttribute('data-wt-press'); return true; }")
        pg.wait_for_timeout(120)
    elif op == "title":
        press(pg, st[1]); pg.wait_for_timeout(120)
    return doc


def import_back(pg):
    pg.wait_for_timeout(300)
    saved = pg.evaluate("() => __wt.savedHtml()") or ""
    m = re.search(r"<body[^>]*>([\s\S]*?)</body>", saved, re.I)
    body = pg.evaluate("(h) => __wt.cleaned(h)", m.group(1) if m else saved)
    return open_doc(pg, body), saved


NS = ' '.join('xmlns:%s="urn:%s"' % (p, p) for p in ["w", "r", "wp", "a", "pic", "mc", "w14", "v", "o", "m", "wps", "wpg", "w10", "wne", "w15", "wpc", "wp14"])


def xml_ok(x):
    if not x:
        return None
    try:
        ET.fromstring("<root %s>%s</root>" % (NS, x))
        return True
    except ET.ParseError as e:
        return "does not parse: %s" % e


def says_ok(say, want_prefix, required, allowed):
    if say is None or not say.startswith(want_prefix):
        return False
    rest = say[len(want_prefix):]
    for r in required:
        if r not in rest:
            return False
        rest = rest.replace(r, "", 1)
    for a in allowed:
        rest = rest.replace(a, "", 1)
    return rest == ""


def count_words(n):
    return "1 heading." if n == 1 else "%d headings." % n


def run_case(pg, errs, c):
    res = []
    judge = set(c.get("judge") or [])

    def chk(name, ok, got=None, want=None, why=""):
        cls = "JUDGEMENT" if (name in judge or name.split(":")[0] in judge) else "WRONG"
        res.append({"check": name, "ok": bool(ok) if ok is not None else True, "got": got, "want": want, "class": cls, "why": why})

    nerr = len(errs)
    html = c["doc"]
    if c.get("appid"):
        aid = pg.evaluate("() => { var pe = __wt.page(); var ids = Array.prototype.map.call(document.querySelectorAll('[id]'), function (e) { return e; }).filter(function (e) { return !(pe && pe.contains(e)) && /^[A-Za-z][\\w-]*$/.test(e.id) && !/^wr-/.test(e.id); }); return ids.length ? ids[0].id : 'none'; }")
        html = html.replace("APPID", aid)
    doc = open_doc(pg, html)
    pg.evaluate(R3)
    for st in c["setup"]:
        doc = setup_step(pg, st, doc) or doc
    pg.evaluate("() => { window.__r3pwn = 0; return true; }")
    s0 = snap(pg)
    base_frag = pg.evaluate("() => __r3.fragments(__wt.page())")
    # (restored ids, R4, are the fragments of THE list's own lines)
    toc_frag = pg.evaluate("() => { var t = __r3.the(__wt.page()); return t ? __r3.fragments(t) : {}; }")
    base_ids = pg.evaluate("() => __r3.allIds()")
    base_xml = pg.evaluate("() => __wt.docx(__wt.page().innerHTML)")
    # the reviewer's oracle for the ids R4 keeps: fit, nobody else's in the whole document, the first to hold it
    kept = pg.evaluate("""() => { var pe = __wt.page(), hs = __r3.heads(pe), seen = {}, all = document.getElementsByTagName('*'), cnt = {};
      for (var i = 0; i < all.length; i++) { var v = all[i].getAttribute('id'); if (v !== null && hs.indexOf(all[i]) < 0) cnt['$' + v] = 1; }
      return hs.map(function (h) { var id = h.getAttribute('id'); if (id !== null && __r3.fit(id) && !cnt['$' + id] && !seen['$' + id]) { seen['$' + id] = 1; return id; } return null; }); }""")
    kind = c["kind"]
    # ---- the measured press
    place(pg, c["caret"])
    t0 = time.time()
    do_press(pg)
    tpress = round(time.time() - t0, 2)
    s1 = snap(pg)
    say = s1["say"]
    if c.get("prefer"):
        pf = {"adopt": "Contents brought up to date: "}[c["prefer"]]
        res.append({"check": "prefer", "ok": (say or "").startswith(pf), "got": say, "want": pf + "...", "class": "JUDGEMENT", "why": c.get("note", "")})
    if kind in ("refuse", "none"):
        chk("same", s1["full"] == s0["full"], {"was": s0["full"][:500], "now": s1["full"][:500]} if s1["full"] != s0["full"] else True, True, "nothing at all changes (R3 / R11)")
        want = REFUSE % c.get("line", 0) if kind == "refuse" else NONE
        chk("say", say == want, say, want)
    else:
        n = s1["heads"]
        pre = ("Contents added: " if kind in ("add", "twins") else "Contents brought up to date: ") + count_words(n)
        req = ([OTHER] if c.get("other") else []) + ([TWINS % c.get("n", 2)] if kind == "twins" else [])
        chk("say", says_ok(say, pre, req, [TWO, CANT]), say, pre + "".join(req))
        # the list itself
        chk("outline", s1["lines"] == s1["outline"], s1["lines"], s1["outline"], "the list's lines are the headings, nested (R5 to R7), by the reviewer's oracle")
        if c.get("outline") is not None:
            chk("outline:hand", s1["lines"] == c["outline"], s1["lines"], c["outline"], "the lines written by hand in the case")
        shape = pg.evaluate("() => __r3.shape(__wt.page())")
        chk("links", shape is True, shape, True, "LI > A[href=#id] (+UL), each link to its heading, bare (R8)")
        ids = pg.evaluate("() => __r3.ids(__wt.page())")
        chk("ids", ids is True, ids, True, "every listed heading's id fit and nobody else's (R4)")
        if c.get("hids") is not None:
            chk("hids", s1["hids"] == c["hids"], s1["hids"], c["hids"], "the ids the rulings give (R4)")
        bad_kept = [(i, k, s1["hids"][i] if i < len(s1["hids"]) else None) for i, k in enumerate(kept) if k is not None and (i >= len(s1["hids"]) or s1["hids"][i] != k)]
        chk("kept", not bad_kept, bad_kept, [], "a heading's own fit id, nobody else's, is kept (R4)")
        made_bad = [h for i, h in enumerate(s1["hids"]) if h and h != (s0["hids"][i] if i < len(s0["hids"]) else None) and kind not in ("adopt",) and (h in base_frag or h in base_ids) and h not in toc_frag and not (h == (kept[i] if i < len(kept) else None))]
        chk("made", not made_bad, made_bad, [], "a given id is none a link pointed at and none an element had (R4)")
        # counts of lists
        if kind == "add":
            chk("count", s1["ntoc"] == s0["ntoc"] + 1 and s1["titles"] == s0["titles"] + 1 and s1["titleBefore"], [s0["ntoc"], s1["ntoc"], s0["titles"], s1["titles"], s1["titleBefore"]], "one more list, its title before it")
        elif kind == "update":
            chk("count", s1["ntoc"] == s0["ntoc"] and s1["titles"] == s0["titles"] and s1["top"] == s0["top"], [s0["ntoc"], s1["ntoc"], s0["titles"], s1["titles"]], "no list and no title added (R1, R9)")
            chk("element", s1["toc"] == s0["toc"] and s1["tocPath"] == s0["tocPath"], [s0["toc"], s1["toc"]], "the list element itself, its tag and attributes, kept in its place (R8)")
        elif kind == "adopt":
            chk("count", s1["ntoc"] == 1 and s1["top"] == s0["top"] and s1["titles"] == s0["titles"], [s1["ntoc"], s0["top"], s1["top"], s1["titles"]], "the old list taken: no list and no title added (R2)")
        elif kind == "twins":
            chk("count", s1["ntoc"] == 1 and s1["top"] == s0["top"] + 1, [s1["ntoc"], s0["top"], s1["top"]], "a new list beside the old ones (R2)")
        # outside the list: byte for byte
        if kind in ("add", "twins"):
            out1 = pg.evaluate("() => { var pe = __wt.page(), t = __r3.the(pe), p = t && t.previousElementSibling; while (p && p.className === 'lp-gap') p = p.previousElementSibling; return [__r3.norm(pe, [t, p && /lp-toc-title/.test(p.className) ? p : null], false), __r3.norm(pe, [t, p && /lp-toc-title/.test(p.className) ? p : null], true)]; }")
        else:
            out1 = pg.evaluate("() => { var pe = __wt.page(), t = __r3.the(pe); return [__r3.norm(pe, [t], false), __r3.norm(pe, [t], true)]; }")
        # S0 normalised the same way, in an inert document (nothing loads or runs there)
        out0 = pg.evaluate("""(a) => { var pe = __r3.inert(a[0]);
          var t = a[1] ? __r3.at(pe, a[1]) : null; return [__r3.norm(pe, [t], false), __r3.norm(pe, [t], true)]; }""",
                           [s0["full"], s1["tocPath"] if kind in ("update", "adopt") else None])
        same = out1[0] == out0[0] or out1[1] == out0[1]
        tx = pg.evaluate("(a) => [__r3.text(a[0]), __r3.text(a[1])]", [out0[1], out1[1]])
        if same:
            chk("same", True)
        else:
            chk("same", False, {"was": out0[0][:700], "now": out1[0][:700], "words_same": tx[0] == tx[1]}, True, "nothing outside the list changes")
            if tx[0] != tx[1]:
                chk("words", False, {"was": tx[0][:300], "now": tx[1][:300]}, True, "no words outside the list lost or moved")
        # links in the text land where they landed
        tp = ".".join(str(x) for x in (s1["tocPath"] or [])) + "."
        l0 = [r for pth, r in s0["lands"] if not (kind in ("update", "adopt") and (pth + ".").startswith(tp))]
        l1 = [r for pth, r in s1["lands"]]
        lost = [(i, a, b) for i, (a, b) in enumerate(zip(l0, l1)) if a is not None and a != b]
        chk("bodylinks" if "bodylinks" not in judge else "bodylinks", not lost and len(l0) == len(l1), lost, [], "every link in the text lands where it landed")
    # never markup
    newattrs = sorted(set(s1["attrs"]) - set(s0["attrs"]) - {"id", "href", "class"})
    newtags = sorted(set(s1["tags"]) - set(s0["tags"]) - {"UL", "LI", "A", "P", "B"})
    chk("markup", not newattrs and not newtags and s1["danger"] <= s0["danger"] and s1["pwn"] == 0, {"attrs": newattrs, "tags": newtags, "danger": [s0["danger"], s1["danger"]], "pwn": s1["pwn"]}, None,
        "nothing from the document becomes an element, attribute or script")
    xml1 = pg.evaluate("() => __wt.docx(__wt.page().innerHTML)")
    if xml_ok(base_xml) is True:
        chk("docx", xml_ok(xml1) is True, xml_ok(xml1), True, "the Word body still parses")
    if c.get("tap"):
        pg.evaluate("""(a) => { var pe = __wt.page(), t = __r3.the(pe); var as = Array.prototype.filter.call(t.querySelectorAll('a'), function (x) { return __r3.words(x) === a[0]; });
          var e = as[a[1] - 1]; e.setAttribute('data-r3-link', '1'); e.scrollIntoView({block: 'center'}); return true; }""", c["tap"])
        pg.locator("[data-r3-link]").first.click()
        pg.wait_for_timeout(300)
        where = pg.evaluate("""(w) => { var s = getSelection(), n = s.rangeCount ? s.getRangeAt(0).startContainer : null; for (; n && !(n.nodeType === 1 && /^H[1-3]$/.test(n.tagName)); n = n.parentNode) {}
          var e = document.querySelector('[data-r3-link]'); if (e) e.removeAttribute('data-r3-link');
          return { heading: n ? __r3.words(n) : null, hash: location.hash, pwn: window.__r3pwn }; }""", c["tap"][0])
        chk("tap", where.get("heading") == c["tap"][0] and where.get("hash") == "#writer" and where.get("pwn") == 0, where, c["tap"][0], "a tap goes to the heading; Writer stays; nothing runs (R14)")
    # ---- Undo
    cant = bool(say and CANT in say)
    if c.get("undoAnyway") and cant:
        press(pg, "Undo"); pg.wait_for_timeout(150)
        kept_typing = pg.evaluate("() => __wt.page().textContent.indexOf('typed') >= 0")
        res.append({"check": "undoAnyway", "ok": kept_typing, "got": kept_typing, "want": True, "class": "JUDGEMENT", "why": "Undo pressed after 'Undo cannot take it out here': the person's own last typing is not taken"})
    if c.get("tapStale"):
        pg.evaluate("() => { var h = __wt.page().querySelector('h3'); h.parentNode.removeChild(h); return true; }")
        pg.evaluate("() => { var a = Array.prototype.filter.call(__r3.the(__wt.page()).querySelectorAll('a'), function (x) { return __r3.words(x) === 'Detail'; })[0]; a.setAttribute('data-r3-link', '1'); return true; }")
        pg.locator("[data-r3-link]").first.click()
        pg.wait_for_timeout(300)
        wh = pg.evaluate("() => ({ hash: location.hash, app: document.body.getAttribute('data-app') })")
        res.append({"check": "tapStale", "ok": wh.get("hash") == "#writer", "got": wh, "want": "#writer", "class": "JUDGEMENT", "why": "a tap on a line whose heading is gone: R14 leaves it alone, and the hash leaves Writer"})
        return res, None
    if kind not in ("refuse", "none") and not cant:
        times = 2 if (say and TWO in say) else 1
        for _ in range(times):
            if c.get("undo") == "key":
                pg.keyboard.press("Control+z")
            else:
                press(pg, "Undo")
            pg.wait_for_timeout(150)
        u1 = pg.evaluate("() => __r3.norm(__wt.page(), [], false)")
        u0 = pg.evaluate("(h) => __r3.norm(__r3.inert(h), [], false)", s0["full"])
        if True:
            chk("undo", u1 == u0, {"was": u0[:600], "now": u1[:600]} if u1 != u0 else True, True, "Undo gives back what was there (ids given to headings aside, R10)")
        if c.get("redo"):
            pg.keyboard.press("Control+Shift+z")
            pg.wait_for_timeout(150)
            r1 = pg.evaluate("() => __r3.full(__wt.page())")
            res.append({"check": "redo", "ok": r1 == s1["full"], "got": r1[:300] if r1 != s1["full"] else True, "want": True, "class": "JUDGEMENT", "why": "Redo gives the list back"})
            press(pg, "Undo"); pg.wait_for_timeout(120)
        # pressed again from where the caret stood
        place(pg, c["caret"])
        do_press(pg)
        s1b = snap(pg)
        res.append({"check": "again", "ok": s1b["full"] == s1["full"], "got": {"was": s1["full"][:400], "now": s1b["full"][:400]} if s1b["full"] != s1["full"] else True, "want": True,
                    "class": "JUDGEMENT", "why": "after Undo, the same press makes the same list (one difference: Undo's caret)"})
    else:
        s1b = s1
    # pressing twice is the same as once
    for k in range(max(1, (c.get("presses") or 2) - 1)):
        do_press(pg)
        s2 = snap(pg)
        chk("twice", s2["full"] == s1b["full"], {"was": s1b["full"][:500], "now": s2["full"][:500]} if s2["full"] != s1b["full"] else True, True, "pressing again changes nothing")
        if kind not in ("refuse", "none"):
            chk("say2", (s2["say"] or "").startswith("Contents brought up to date: ") or (kind == "twins" and (s2["say"] or "").startswith("Contents")), s2["say"], "Contents brought up to date: ...")
        s1b = s2
    # saved and opened again
    stored, again = save_and_reopen(pg, doc)
    pg.evaluate(R3)
    sa = re.sub(r'<div class="lp-gap"[^>]*></div>', "", stored or "")
    ag = re.sub(r'<div class="lp-gap"[^>]*></div>', "", again or "")
    chk("saved", ag == s1b["full"] and (sa == s1b["full"] or kind in ("refuse", "none")), {"stored": sa[:300], "reopened": ag[:300], "page": s1b["full"][:300]}, True, "saved and opened again: the same")
    # Save .html and Import, then a press
    rt = c.get("roundtrip")
    if rt and kind not in ("refuse", "none"):
        for r in range(int(rt)):
            pre_lands = [r for pth, r in pg.evaluate("() => __r3.lands(__wt.page())")]
            pre_outline = pg.evaluate("() => { var t = __r3.the(__wt.page()); return t ? __r3.lines(t) : null; }")
            direct = pg.evaluate("() => { var pe = __wt.page(), t = __r3.the(pe); return !!t && t.parentNode === pe; }")
            doc, saved = import_back(pg)
            pg.evaluate(R3)
            chk("export:%d" % r, "onmouseover" not in saved and "__r3pwn" not in saved, saved[:200], None, "Save .html carries nothing made of the document's own text")
            top0 = pg.evaluate("() => __r3.topLists(__wt.page())")
            place(pg, ["none"])
            do_press(pg)
            sr = snap(pg)
            rj = "roundtrip" in judge
            res.append({"check": "roundtrip:%d" % r, "ok": sr["top"] == top0 and sr["ntoc"] == 1 and (sr["say"] or "").startswith("Contents brought up to date") if direct else True,
                        "got": [top0, sr["top"], sr["ntoc"], sr["say"]], "want": "no second list", "class": "JUDGEMENT" if rj else "WRONG", "why": "after Import the old list is THE list (R2)"})
            shape = pg.evaluate("() => __r3.shape(__wt.page())")
            chk("roundtrip-links:%d" % r, shape is True and pg.evaluate("() => __r3.ids(__wt.page())") is True, shape, True, "after Import and a press every line lands, ids fit")
            # (Save .html puts the document's name in as an H1 of its own, so the first line is that)
            post = [r for pth, r in pg.evaluate("() => __r3.lands(__wt.page())")]
            heads_lost = [(i, a, b) for i, (a, b) in enumerate(zip(pre_lands, post)) if a and re.match(r"H[1-3]:", a) and a != b]
            chk("roundtrip-bodylinks:%d" % r, not heads_lost, heads_lost, [], "a link in the text to a heading lands on it again after Import and a press (R4 restore)")
    if len(errs) > nerr:
        chk("page error", False, errs[nerr:], None, "no page error")
    return res, tpress


def main():
    with open(CASES, encoding="utf-8") as f:
        cases = json.load(f)
    if only:
        cases = [c for c in cases if any(o in c["id"] for o in only)]
    text = source([""] + src[:1])
    S = Served({"index.html": text})
    out, wrong, judg, agree = [], 0, 0, 0
    try:
        with sync_playwright() as p:
            b, pg, errs = start(p, S.url("index.html"))
            pg.set_default_timeout(120000)
            for n, c in enumerate(cases):
                if n and n % 35 == 0:
                    b.close()
                    b, pg, errs = start(p, S.url("index.html"))
                    pg.set_default_timeout(120000)
                try:
                    res, tm = run_case(pg, errs, c)
                except Exception as e:
                    res, tm = [{"check": "ran", "want": True, "got": str(e).split("\n")[0][:300], "ok": False, "class": "WRONG", "why": "the case ran"}], None
                    b.close()
                    b, pg, errs = start(p, S.url("index.html"))
                    pg.set_default_timeout(120000)
                bad = [r for r in res if not r["ok"]]
                w = [r for r in bad if r["class"] == "WRONG"]
                if w:
                    wrong += 1; verdict = "WRONG"
                elif bad:
                    judg += 1; verdict = "JUDGEMENT"
                else:
                    agree += 1; verdict = "AGREE"
                print("%-9s %s%s" % (verdict, c["id"], ("  (%ss)" % tm) if tm and tm > 1.5 else ""), flush=True)
                for r in bad:
                    print("      %s %s: want %s got %s  (%s)" % (r["class"], r["check"], json.dumps(r["want"], ensure_ascii=False)[:160], json.dumps(r["got"], ensure_ascii=False)[:900], r["why"]), flush=True)
                if c.get("tapStale"):
                    b.close()
                    b, pg, errs = start(p, S.url("index.html"))
                    pg.set_default_timeout(120000)
                out.append({"id": c["id"], "verdict": verdict, "failed": bad, "press_seconds": tm, "after_reading": bool(c.get("after"))})
            b.close()
    finally:
        S.close()
    if jout:
        with open(jout, "w", encoding="utf-8") as f:
            json.dump(out, f, indent=1, ensure_ascii=False)
    print("%d cases: %d agree, %d WRONG, %d JUDGEMENT" % (len(out), agree, wrong, judg))
    if wrong:
        print("%d REVIEW3 CONTENTS 1263 CASES DIFFER (must-hold)" % wrong)
        sys.exit(1)
    print("ALL REVIEW3 CONTENTS 1263 CHECKS PASS")


main()
