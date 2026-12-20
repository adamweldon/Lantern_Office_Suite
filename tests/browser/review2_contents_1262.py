# review2_contents_1262.py -- the second reviewer's replay of Writer's Contents tool (WRITER_CONTENTS, 1.24.62).
# Replays tests/fixtures/review2_1262_contents/cases.json (gen_cases.py writes it) in Chromium through
# writer_tools_harness. A check of class WRONG is must-hold; a JUDGEMENT check is reported, never failed on.
# Usage: python3 tests/browser/review2_contents_1262.py [candidate inner source] [--only substr[,substr]] [--json out]
import sys, os, re, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import Served, source, start, open_doc, press, save_and_reopen, sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CASES = os.path.join(ROOT, "tests", "fixtures", "review2_1262_contents", "cases.json")
TC = "Insert a contents list of the headings, or bring the one there up to date"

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

R2 = r"""() => { window.__r2 = {
  isToc: function (l) { return /(^|\s)lp-toc(\s|$)/.test(l.className || '') || l.hasAttribute('data-r2-toc'); },
  tocs: function (pe) { var me = this; return Array.prototype.filter.call(pe.querySelectorAll('ul,ol'), function (l) { return me.isToc(l); }); },
  inToc: function (pe, n) { for (; n && n !== pe; n = n.parentNode) if (n.nodeType === 1 && (n.tagName === 'UL' || n.tagName === 'OL') && this.isToc(n)) return true; return false; },
  txt: function (e) { return e.textContent.replace(/\s+/g, ' ').trim(); },
  norm: function (pe) { var c = pe.cloneNode(true), me = this;
    Array.prototype.slice.call(c.querySelectorAll('.lp-gap,p.lp-toc-title')).forEach(function (e) { e.parentNode && e.parentNode.removeChild(e); });
    Array.prototype.slice.call(c.querySelectorAll('ul,ol')).forEach(function (e) { if (me.isToc(e) && e.parentNode) e.parentNode.removeChild(e); });
    Array.prototype.forEach.call(c.querySelectorAll('h1,h2,h3'), function (h) { h.removeAttribute('id'); });
    return c.innerHTML; },
  full: function (pe) { return pe.innerHTML.replace(/<div class="lp-gap"[^>]*><\/div>/g, ''); },
  fullx: function (pe) { return this.full(pe).replace(/<(h[1-3])( [^>]*?)? id="[^"]*"/g, '<$1$2').replace(/<(h[1-3]) id="[^"]*"/g, '<$1'); },
  target: function (href) { if (!href || href.charAt(0) !== '#') return null; var id; try { id = decodeURIComponent(href.slice(1)); } catch (e) { id = href.slice(1); } return id ? document.getElementById(id) : null; },
  walk: function (ul) { var me = this; return Array.prototype.filter.call(ul.children, function (li) { return li.tagName === 'LI'; }).map(function (li) {
    var a = li.querySelector('a'), sub = null; for (var k = li.firstChild; k; k = k.nextSibling) if (k.nodeName === 'UL' || k.nodeName === 'OL') sub = k;
    return (a ? a.textContent : '?') + (sub ? '[' + me.walk(sub) + ']' : ''); }).join(','); },
  heads: function (pe) { var me = this; return Array.prototype.filter.call(pe.querySelectorAll('h1,h2,h3'), function (h) { return !me.inToc(pe, h); }); },
  linked: function (pe, strict) { var t = this.tocs(pe)[0], me = this; if (!t) return 'no list';
    var as = Array.prototype.slice.call(t.querySelectorAll('a')), bad = [];
    var tg = as.map(function (a) { var x = me.target(a.getAttribute('href')); if (!x || !pe.contains(x) || !/^H[1-3]$/.test(x.tagName) || me.txt(x) !== me.txt(a)) bad.push(a.getAttribute('href') + '>' + a.textContent); return x; });
    if (bad.length) return 'bad: ' + bad.slice(0, 5).join(' | ');
    if (!as.length) return 'no links';
    if (strict) { var hs = this.heads(pe); if (hs.length !== tg.length || hs.some(function (h, i) { return tg[i] !== h; })) return 'order: ' + tg.length + ' links, ' + hs.length + ' headings'; }
    return true; },
  unique: function (pe) { var hs = pe.querySelectorAll('h1,h2,h3'), bad = [];
    Array.prototype.forEach.call(hs, function (h) { if (!h.id) { if (h.textContent.trim()) bad.push('no id: ' + h.textContent.slice(0, 20)); return; } if (/^wr-/.test(h.id)) bad.push('wr: ' + h.id);
      if (pe.querySelectorAll('[id="' + h.id.replace(/["\\]/g, '\\$&') + '"]').length !== 1) bad.push('dup: ' + h.id); });
    return bad.length ? bad.slice(0, 5).join(' | ') : true; },
  golinks: function (pe) { var me = this, bad = [], n = 0;
    Array.prototype.forEach.call(pe.querySelectorAll('a'), function (a) { var m = /^go(\d*):(.*)$/.exec(a.textContent); if (!m || me.inToc(pe, a)) return; n++;
      var x = me.target(a.getAttribute('href')), want = m[2], k = (+m[1] || 1) - 1;
      var same = me.heads(pe).filter(function (h) { return me.txt(h) === want; });
      if (!x || same[k] !== x) bad.push(a.textContent + ' (' + a.getAttribute('href') + ') -> ' + (x ? x.tagName + ':' + me.txt(x).slice(0, 20) : 'nothing')); });
    return n === 0 ? 'no go: links' : (bad.length ? bad.join(' | ') : true); },
  topLists: function (pe) { return Array.prototype.filter.call(pe.querySelectorAll('ul,ol'), function (l) { return l.parentNode.tagName !== 'LI'; }).length; },
  kids: function (pe) { return Array.prototype.filter.call(pe.children, function (c) { return c.className !== 'lp-gap'; }); },
  near: function (pe) { var t = this.tocs(pe)[0], c = pe.querySelector('[data-r2-c]'); if (!t) return 'no list'; if (t.parentNode !== pe) return 'inside ' + t.parentNode.tagName;
    if (!c) return 'caret block gone'; for (; c.parentNode !== pe; c = c.parentNode) {}
    var k = this.kids(pe), i = k.indexOf(t), s = i; if (k[i - 1] && /lp-toc-title/.test(k[i - 1].className)) s = i - 1;
    return (k[s - 1] === c || k[i + 1] === c) ? true : 'not next to the caret block: ' + k.slice(Math.max(0, s - 2), i + 3).map(function (e) { return e.tagName + (e.className ? '.' + e.className : ''); }).join(' '); },
  top: function (pe) { var t = this.tocs(pe)[0]; return !t ? 'no list' : (t.parentNode === pe ? true : 'inside ' + t.parentNode.tagName); },
  tapped: function (pe, want, k) { var s = getSelection(), n = s.rangeCount ? s.getRangeAt(0).startContainer : null, me = this;
    for (; n && !(n.nodeType === 1 && /^H[1-3]$/.test(n.tagName)); n = n.parentNode) {}
    var same = this.heads(pe).filter(function (h) { return me.txt(h) === want; });
    var ok = !!n && same[k - 1] === n && location.hash === '#writer' && document.body.getAttribute('data-app') === 'writer';
    return ok ? true : { heading: n ? this.txt(n) : null, index: same.indexOf(n) + 1, hash: location.hash, app: document.body.getAttribute('data-app') }; }
}; return true; }"""

TAP = """(a) => { var pe = __wt.page(), t = __r2.tocs(pe)[0] || pe; var as = Array.prototype.filter.call(t.querySelectorAll('a'), function (x) { return __r2.txt(x) === a[0]; });
  var el = as[a[1] - 1]; if (!el) return false; el.setAttribute('data-r2-link', '1'); el.scrollIntoView({block: 'center'}); return true; }"""
SCROLL = """(w) => { var pe = __wt.page(); var ns = [document.scrollingElement]; for (var n = pe; n; n = n.parentElement) ns.push(n);
  ns.forEach(function (n) { if (!n) return; var m = n.scrollHeight - n.clientHeight; if (m > 0) n.scrollTop = w === 'bottom' ? m : (w === 'middle' ? m / 2 : 0); }); return true; }"""


def run_case(pg, errs, c):
    res = []
    doc = open_doc(pg, c["doc"])
    pg.evaluate("() => { window.__r2base = __r2.norm(__wt.page()); window.__r2snap = {}; return true; }")
    timings = []
    nerr = len(errs)
    for st in c["steps"]:
        op = st[0]
        if op == "caret":
            pg.evaluate("(a) => __wt.caret(a[0], a[1], a[2])", [st[1], st[2], st[3]])
        elif op == "caretText":
            pg.evaluate("""(a) => { var pe = __wt.page(), w = document.createTreeWalker(pe, NodeFilter.SHOW_TEXT, null, false), n; pe.focus();
              while ((n = w.nextNode())) { var i = n.nodeValue.indexOf(a[0]); if (i >= 0) { var r = document.createRange(); r.setStart(n, i + a[1]); r.collapse(true);
              var s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; } } return false; }""", [st[1], st[2]])
        elif op == "nocaret":
            pg.evaluate("() => { getSelection().removeAllRanges(); document.activeElement && document.activeElement.blur && document.activeElement.blur(); return true; }")
        elif op == "select":
            pg.evaluate("(w) => __wt.select(w)", st[1])
        elif op == "selectAcross":
            pg.evaluate("""(a) => { var pe = __wt.page(), w = document.createTreeWalker(pe, NodeFilter.SHOW_TEXT, null, false), n, r = document.createRange(), got = 0; pe.focus();
              while ((n = w.nextNode())) { var i = n.nodeValue.indexOf(got ? a[1] : a[0]); if (i >= 0) { if (!got) { r.setStart(n, i); got = 1; } else { r.setEnd(n, i + a[1].length); break; } } }
              var s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; }""", [st[1], st[2]])
        elif op == "press":
            press(pg, TC)
            pg.wait_for_timeout(150)
        elif op == "timepress":
            pg.evaluate("() => { var e = document.getElementById('wr-contents-say'); if (e) e.textContent = ''; return true; }")
            t0 = time.time()
            press(pg, TC)
            pg.wait_for_function("() => { var e = document.getElementById('wr-contents-say'); return !!e && !!e.textContent; }", timeout=120000)
            pg.evaluate("() => 1")
            timings.append(round(time.time() - t0, 2))
        elif op == "edit":
            pg.evaluate("() => { var pe = __wt.page(); return (function (pe) { " + st[1] + " })(pe); }")
            pg.wait_for_timeout(100)
            pg.evaluate("() => { window.__r2base = __r2.norm(__wt.page()); return true; }")
        elif op == "js":
            pg.evaluate("() => { var pe = __wt.page(); return (function (pe) { " + st[1] + " })(pe); }")
            pg.wait_for_timeout(60)
        elif op == "base":
            pg.evaluate("() => { window.__r2base = __r2.norm(__wt.page()); return true; }")
        elif op == "mark":
            pg.evaluate("() => { var pe = __wt.page(); var e = (function (pe) { " + st[1] + " })(pe); if (e) e.setAttribute('data-r2-toc', '1'); window.__r2base = __r2.norm(pe); return !!e; }")
        elif op == "type":
            pg.keyboard.type(st[1])
            pg.wait_for_timeout(120)
            pg.evaluate("() => { window.__r2base = __r2.norm(__wt.page()); return true; }")
        elif op == "key":
            pg.keyboard.press(st[1])
            pg.wait_for_timeout(150)
            pg.evaluate("() => { window.__r2base = __r2.norm(__wt.page()); return true; }")
        elif op == "undo":
            press(pg, "Undo")
            pg.wait_for_timeout(150)
        elif op == "save":
            save_and_reopen(pg, doc)
            pg.evaluate(R2)
        elif op == "export":
            pg.wait_for_timeout(300)
            saved = pg.evaluate("() => __wt.savedHtml()") or ""
            m = re.search(r"<body[^>]*>([\s\S]*?)</body>", saved, re.I)
            body = pg.evaluate("(h) => __wt.cleaned(h)", m.group(1) if m else saved)
            doc = open_doc(pg, body)
            pg.evaluate("() => { window.__r2base = __r2.norm(__wt.page()); return true; }")
        elif op == "snap":
            pg.evaluate("(n) => { window.__r2snap[n] = __r2.full(__wt.page()); return true; }", st[1])
        elif op == "scroll":
            pg.evaluate(SCROLL, st[1])
            pg.wait_for_timeout(100)
        elif op == "tap":
            if pg.evaluate(TAP, [st[1], st[2]]):
                pg.locator("[data-r2-link]").first.click()
                pg.evaluate("() => { var e = document.querySelector('[data-r2-link]'); if (e) e.removeAttribute('data-r2-link'); return true; }")
            pg.wait_for_timeout(300)
        elif op == "office":
            pg.evaluate("""async () => { var h = __wt.page().innerHTML, r = {}; try { var x = __wt.docx(h); r.docx = !!x && x.length > 100; } catch (e) { r.docx = 'threw ' + e; }
              try { var p = await __wt.pdf(h); r.pdf = !!p && p.slice(0, 4) === '%PDF'; } catch (e) { r.pdf = 'threw ' + e; } window.__r2office = r; return true; }""")
        elif op == "check":
            d, cls, why = st[1], st[2], st[3]
            got = pg.evaluate("""(d) => { var pe = __wt.page(), o = {};
              if ('lists' in d) o.lists = __r2.tocs(pe).length;
              if ('titles' in d) o.titles = pe.querySelectorAll('p.lp-toc-title').length;
              if ('outline' in d) { var t = __r2.tocs(pe)[0]; o.outline = t ? __r2.walk(t) : null; }
              if ('linked' in d) o.linked = __r2.linked(pe, d.linked === true);
              if ('unique' in d) o.unique = __r2.unique(pe);
              if ('same' in d) { var n = __r2.norm(pe); o.same = n === window.__r2base ? true : { was: window.__r2base.slice(0, 600), now: n.slice(0, 600) }; }
              if ('say' in d) { var e = document.getElementById('wr-contents-say'); o.say = e ? e.textContent : null; }
              if ('golinks' in d) o.golinks = __r2.golinks(pe);
              if ('near' in d) o.near = __r2.near(pe);
              if ('top' in d) o.top = __r2.top(pe);
              if ('full' in d) { var f = __r2.full(pe); o.full = f === window.__r2snap[d.full] ? true : { was: (window.__r2snap[d.full] || '').slice(0, 600), now: f.slice(0, 600) }; }
              if ('fullx' in d) { var fx = __r2.fullx(pe), sx = (window.__r2snap[d.fullx] || '').replace(/<(h[1-3])( [^>]*?)? id="[^"]*"/g, '<$1$2'); o.fullx = fx === sx ? true : { was: sx.slice(0, 600), now: fx.slice(0, 600) }; }
              if ('js' in d) { try { o.js = (new Function('pe', d.js[0]))(pe); } catch (e) { o.js = 'threw ' + e; } }
              if ('tapped' in d) o.tapped = __r2.tapped(pe, d.tapped[0], d.tapped[1]);
              if ('office' in d) o.office = window.__r2office && window.__r2office.docx === true && window.__r2office.pdf === true ? true : window.__r2office;
              return o; }""", d)
            for k, want in d.items():
                g = got.get(k)
                if k == "say":
                    good = g is not None and re.search(want, g) is not None
                elif k == "js":
                    good = g == want[1]
                elif k in ("linked", "unique", "same", "golinks", "near", "top", "full", "fullx", "tapped", "office"):
                    good = g is True
                else:
                    good = g == want
                res.append({"check": k, "want": want if k != "js" else want[1], "got": g, "ok": good, "class": cls, "why": why})
    if len(errs) > nerr:
        res.append({"check": "page error", "want": None, "got": errs[nerr:], "ok": False, "class": "WRONG", "why": "no page error"})
    return res, timings


# (the sub-lead of 2026-12-19, agent/orders/2026-12-19-contents/PLAN.md) where a ruling of the new plan changes what
# a case of this review expects, the case's checks are replaced here, and only here; cases.json stays as the
# reviewer wrote it, and no case is dropped.
# (ruling R2: before Import a list without the class is the person's, however much it looks like a contents: it is
# never changed and never taken for the contents.) In these eleven cases the reviewer marked a person's list of links
# to headings that have their ids (data-r2-toc, which the replay counts as a contents list) and expected it to be
# adopted (WRONG in z24 and z51, JUDGEMENT in the other nine: "a person might resent"). Now: the marked list exactly
# as it was (recorded right after it is marked), a contents list made beside it (so two lists counted, two at the
# top level), the rest of the document as it was, the new list's outline and links the reviewer's own. Must hold.
R2_PERSON = ["r04-ids-nothing-has", "r08-see-also", "r10-ol-only-links", "r17-bold-in-links", "r18-other-link-words",
             "r22-contents-title-one-link", "r27-p-in-li", "r31-case-diff-ids", "r32-heading-and-nothing",
             "z24-ol-attrs", "z51-adopted-class"]


def rule(cases):
    for c in cases:
        if c["id"] not in R2_PERSON:
            continue
        steps = []
        for st in c["steps"]:
            if st[0] == "check":
                continue
            steps.append(st)
            if st[0] == "mark":
                steps.append(["js", "window.__r2m = pe.querySelector('[data-r2-toc]').outerHTML; return true"])
        steps.append(["check", {"lists": 2, "outline": "Alpha[Beta,Gamma]", "linked": True, "same": True,
                                "js": ["var m = pe.querySelector('[data-r2-toc]'); return !!m && m.outerHTML === window.__r2m && __r2.topLists(pe)", 2]},
                      "WRONG", "(ruling R2) the person's list left exactly as it was, a contents list made beside it"])
        c["steps"] = steps


def main():
    with open(CASES, encoding="utf-8") as f:
        cases = json.load(f)
    rule(cases)
    if only:
        cases = [c for c in cases if any(o in c["id"] for o in only)]
    text = source([""] + src[:1])
    S = Served({"index.html": text})
    out, wrong, judg, agree = [], 0, 0, 0
    try:
        with sync_playwright() as p:
            b, pg, errs = start(p, S.url("index.html"))
            pg.set_default_timeout(120000)
            pg.evaluate(R2)
            for n, c in enumerate(cases):
                if n and n % 40 == 0:
                    b.close()
                    b, pg, errs = start(p, S.url("index.html"))
                    pg.set_default_timeout(120000)
                    pg.evaluate(R2)
                try:
                    if c.get("phone"):
                        b2, pg2, errs2 = start(p, S.url("index.html"), phone=True)
                        pg2.set_default_timeout(120000)
                        pg2.evaluate(R2)
                        try:
                            res, tm = run_case(pg2, errs2, c)
                        finally:
                            b2.close()
                    else:
                        res, tm = run_case(pg, errs, c)
                except Exception as e:
                    res, tm = [{"check": "ran", "want": True, "got": str(e).split("\n")[0][:300], "ok": False, "class": "WRONG", "why": "the case ran"}], []
                    b.close()
                    b, pg, errs = start(p, S.url("index.html"))
                    pg.set_default_timeout(120000)
                    pg.evaluate(R2)
                bad = [r for r in res if not r["ok"]]
                w = [r for r in bad if r["class"] == "WRONG"]
                if w:
                    wrong += 1; verdict = "WRONG"
                elif bad:
                    judg += 1; verdict = "JUDGEMENT"
                else:
                    agree += 1; verdict = "AGREE"
                print("%-9s %s%s" % (verdict, c["id"], ("  times " + str(tm)) if tm else ""))
                for r in bad:
                    print("      %s %s: want %s got %s  (%s)" % (r["class"], r["check"], json.dumps(r["want"], ensure_ascii=False)[:120], json.dumps(r["got"], ensure_ascii=False)[:700], r["why"]))
                out.append({"id": c["id"], "verdict": verdict, "failed": bad, "times": tm})
            b.close()
    finally:
        S.close()
    if jout:
        with open(jout, "w", encoding="utf-8") as f:
            json.dump(out, f, indent=1, ensure_ascii=False)
    print("%d cases: %d agree, %d WRONG, %d JUDGEMENT" % (len(out), agree, wrong, judg))
    if wrong:
        print("%d REVIEW2 CONTENTS 1262 CASES DIFFER (must-hold)" % wrong)
        sys.exit(1)
    print("ALL REVIEW2 CONTENTS 1262 CHECKS PASS")


main()
