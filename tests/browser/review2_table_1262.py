# review2_table_1262.py -- second review of Writer's Table tools (WRITER_TABLE_TOOLS), 2026-12-19. Replays the
# cases in tests/fixtures/review2_1262_table/cases.json (made by gen_cases.py there, from a model of an HTML table
# written apart from the module) in Chromium: the caret put in a cell, a button of #wr-tabletools pressed, and
# each state read back: the slot grid against the model, rectangular, every cell's content and attributes kept,
# the document outside the table byte for byte, Undo and Redo exact, save and reopen, the Word body and the PDF.
# Each difference is WRONG (must hold) or JUDGEMENT. Prints ALL REVIEW2 TABLE 1262 CHECKS PASS only when no
# must-hold check differs.
# Usage: python3 tests/browser/review2_table_1262.py [inner source] [--only <id prefix or regex>] [--record]
import sys, os, re, json, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import ev, Served, source, start, open_doc, press, press_in, save_and_reopen, sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FIX = os.path.join(ROOT, "tests", "fixtures", "review2_1262_table")
sys.path.insert(0, FIX)
from gen_cases import build_grid, id_grid  # noqa: E402

TT = "Table tools: add or delete rows and columns (cursor in a table)"
args = [a for a in sys.argv[1:]]
only, record = None, False
if "--only" in args:
    i = args.index("--only")
    only = args[i + 1]
    del args[i:i + 2]
if "--record" in args:
    args.remove("--record")
    record = True
text = source(["x"] + args[:1])
CASES = json.load(open(os.path.join(FIX, "cases.json")))
if only:
    CASES = [c for c in CASES if c["id"].startswith(only) or re.search(only, c["id"])]

JS = r"""() => { window.__r2 = {
  TOK: /\[([a-z]\d+)\]/,
  own: function (c) { var m = __r2.TOK.exec(c.textContent); return m ? m[1] : null; },
  target: function (pref) {
    var pe = __wt.page(), cs = pe.querySelectorAll('td,th');
    for (var i = 0; i < cs.length; i++) { var t = __r2.own(cs[i]); if (t && t.charAt(0) === pref) return cs[i].closest('table'); }
    if (window.__r2tbl && window.__r2tbl.isConnected && pe.contains(window.__r2tbl)) return window.__r2tbl;
    // no original cell left (all new): the table at the same place among the page's tables, when as many are there
    var ts = pe.querySelectorAll('table');
    if (window.__r2idx != null && ts.length === window.__r2n) return ts[window.__r2idx];
    return null;
  },
  attrs: function (e) { return Array.prototype.map.call(e.attributes, function (a) { return [a.name, a.value]; }).sort(); },
  html: function () { return __wt.html(); },
  outside: function (pref) {
    var pe = __wt.page(), t = __r2.target(pref); if (!t) return null;
    var all = pe.querySelectorAll('table'), k = Array.prototype.indexOf.call(all, t);
    var cl = pe.cloneNode(true), t2 = cl.querySelectorAll('table')[k];
    t2.parentNode.replaceChild(document.createTextNode('\u0000TABLE\u0000'), t2);
    return cl.innerHTML.replace(/<div class="lp-gap"[^>]*><\/div>/g, '');
  },
  rowOf: function (tr, caret) {
    return { attrs: __r2.attrs(tr), cells: Array.prototype.filter.call(tr.children, function (c) { return c.nodeName === 'TD' || c.nodeName === 'TH'; }).map(function (c) {
      return { tag: c.nodeName.toLowerCase(), attrs: __r2.attrs(c), cs: c.getAttribute('colspan'), rs: c.getAttribute('rowspan'), dcs: c.colSpan, drs: c.rowSpan,
        inner: c.innerHTML, tok: __r2.own(c), caret: c === caret, tr: __r2.attrs(tr),
        empty: !c.textContent.replace(/\s|\u00a0/g, '') && !c.querySelector('img,table,ul,ol,hr,a') }; }),
      stray: Array.prototype.filter.call(tr.childNodes, function (n) { return !(n.nodeName === 'TD' || n.nodeName === 'TH'); }).length };
  },
  extract: function (pref) {
    var t = __r2.target(pref); if (!t) return null;
    window.__r2tbl = t; var ts = __wt.page().querySelectorAll('table'); window.__r2idx = Array.prototype.indexOf.call(ts, t); window.__r2n = ts.length;
    var s = getSelection(), caret = null, inT = false;
    if (s.rangeCount) { var n = s.getRangeAt(0).startContainer; if (n.nodeType === 3) n = n.parentNode;
      caret = n.closest ? n.closest('td,th') : null; if (caret && caret.closest('table') !== t) { inT = 'other'; caret = null; } else if (caret) inT = true; }
    var kids = [];
    Array.prototype.forEach.call(t.childNodes, function (k) {
      if (k.nodeName === 'CAPTION') kids.push({ k: 'caption', html: k.outerHTML });
      else if (k.nodeName === 'COLGROUP' || k.nodeName === 'COL') kids.push({ k: 'col', html: k.outerHTML });
      else if (/^T(HEAD|BODY|FOOT)$/.test(k.nodeName)) kids.push({ k: 'group', tag: k.nodeName.toLowerCase(), attrs: __r2.attrs(k),
        rows: Array.prototype.filter.call(k.children, function (r) { return r.nodeName === 'TR'; }).map(function (r) { return __r2.rowOf(r, caret); }),
        other: Array.prototype.filter.call(k.childNodes, function (r) { return r.nodeName !== 'TR'; }).length });
      else if (k.nodeName === 'TR') kids.push({ k: 'tr', row: __r2.rowOf(k, caret) });
      else kids.push({ k: 'other', html: k.nodeType === 1 ? k.outerHTML : String(k.nodeValue) });
    });
    return { attrs: __r2.attrs(t), kids: kids, caretIn: inT };
  },
  // caret just after the token [m] (inside its own cell); end: at the end of the cell
  caretTok: function (m, end) {
    var pe = __wt.page(), w = document.createTreeWalker(pe, NodeFilter.SHOW_TEXT, null, false), n;
    pe.focus();
    while ((n = w.nextNode())) { var i = n.nodeValue.indexOf('[' + m + ']'); if (i >= 0) {
      var r = document.createRange();
      if (end) { r.selectNodeContents(n.parentNode.closest('td,th')); r.collapse(false); } else { r.setStart(n, i + m.length + 2); r.collapse(true); }
      var s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; } }
    return false;
  },
  point: function (what, atEnd) {
    var pe = __wt.page(), w = document.createTreeWalker(pe, NodeFilter.SHOW_TEXT, null, false), n;
    var key = /^[a-z]\d+$/.test(what) ? '[' + what + ']' : what;
    while ((n = w.nextNode())) { var i = n.nodeValue.indexOf(key); if (i >= 0) return [n, atEnd ? i + key.length : i]; }
    return null;
  },
  select: function (a, b) {
    var p = __r2.point(a, false), q = __r2.point(b, true); if (!p || !q) return false;
    __wt.page().focus(); var r = document.createRange(); r.setStart(p[0], p[1]); r.setEnd(q[0], q[1]);
    var s = getSelection(); s.removeAllRanges(); s.addRange(r); return !r.collapsed;
  },
  say: function () { var e = document.getElementById('wr-tabletools-say'); return e ? e.textContent : null; }
}; return true; }"""


def flatten(ex):
    """row groups (lists of rows) from an extract; bare trs together as one group"""
    groups, bare, feet = [], None, []
    for k in ex["kids"]:
        if k["k"] == "group" and k["tag"] == "tfoot":
            feet.append([r["cells"] for r in k["rows"]])      # drawn last, wherever it stands
            continue
        if k["k"] == "group":
            bare = None
            groups.append([r["cells"] for r in k["rows"]])
        elif k["k"] == "tr":
            if bare is None:
                bare = []
                groups.append(bare)
            bare.append(k["row"]["cells"])
    return groups + feet


def name(c):
    if c.get("tok"):
        return c["tok"]
    return "N" if c.get("empty") else "?"


def grid_of(ex):
    groups = flatten(ex)
    g = build_grid([[[{"id": i, "cs": c["cs"], "rs": c["rs"], "c": c} for i, c in enumerate(row)] for row in rows] for rows in groups])
    cells = [c for rows in groups for row in rows for c in row]
    for pc, c in zip(g["cells"], cells):
        pc["c"] = c
    return g, id_grid(g, name=lambda pc: name(pc["c"])), cells


def model_check(groups_ex):
    """my span parser agrees with the browser's colSpan/rowSpan (rowSpan 0 kept as 0)"""
    bad = []
    from gen_cases import parse_span
    for rows in groups_ex:
        for row in rows:
            for c in row:
                if parse_span(c["cs"], "cs") != c["dcs"] or parse_span(c["rs"], "rs") != c["drs"]:
                    bad.append((c["cs"], c["dcs"], c["rs"], c["drs"]))
    return bad


class Case:
    def __init__(self, c):
        self.c, self.fails, self.say, self.ms, self.notes = c, [], [], [], []

    def f(self, check, klass, info=""):
        self.fails.append([check, klass, str(info)[:600]])

    def klass(self):
        ks = [x[1] for x in self.fails]
        return "WRONG" if "WRONG" in ks else ("MODEL" if "MODEL" in ks else ("JUDGEMENT" if ks else "agree"))


def open_case(pg, doc):
    did = open_doc(pg, doc)
    if not ev(pg, "() => !!document.getElementById('wr-tabletools')"):
        ev(pg, "() => __wt.caret('', 0, true)")
        press(pg, TT)
    ev(pg, "() => { window.__r2tbl = null; window.__r2idx = null; window.__r2n = null; return true; }")
    return did


def place(pg, st):
    op = st["op"]
    if op == "caret":
        return ev(pg, "(a) => __r2.caretTok(a[0], false)", [st["m"]])
    if op == "caret_end_of":
        return ev(pg, "(a) => __r2.caretTok(a[0], true)", [st["m"]])
    if op == "caret_css":
        return ev(pg, "(a) => __wt.caret(a[0], a[1], a[2])", [st["css"], st.get("i", 0), bool(st.get("end"))])
    if op in ("select2", "select_out"):
        return ev(pg, "(a) => __r2.select(a[0], a[1])", [st["a"], st["b"]])
    return None


def control_normalises(pg, doc, pref, base_out):
    """an ordinary edit (a letter typed in a cell, then erased): does the outside change too?"""
    open_case(pg, doc)
    ok = ev(pg, "() => { var cs = __wt.page().querySelectorAll('td,th'); for (var i = 0; i < cs.length; i++) { var m = __r2.own(cs[i]); if (m && m.charAt(0) === '%s') return __r2.caretTok(m, false); } return false; }" % pref)
    if not ok:
        return None
    pg.keyboard.type("z")
    pg.keyboard.press("Backspace")
    pg.wait_for_timeout(150)
    return ev(pg, "(p) => __r2.outside(p)", pref) != base_out


def run_case(pg, errs, c):
    K = Case(c)
    pref = c["target"]
    del errs[:]
    did = open_case(pg, c["doc"])
    ev(pg, JS)
    base_html = ev(pg, "() => __r2.html()")
    base = ev(pg, "(p) => __r2.extract(p)", pref)
    base_out = ev(pg, "(p) => __r2.outside(p)", pref)
    if base is None:
        K.f("setup: target table found", "MODEL", base_html)
        return K
    bg, bgrid, bcells = grid_of(base)
    bad = model_check(flatten(base))
    if bad:
        K.notes.append("span parser differs from the browser: %s" % bad)
    if c.get("start_grid") and bgrid != c["start_grid"]:
        K.f("setup: the page's grid is the model's", "MODEL", [bgrid, c["start_grid"]])
        return K
    src_rect = bg["rect"]
    base_cells = {x["tok"]: x for x in bcells if x.get("tok")}
    typed = set()
    norm = [None]

    CMT = re.compile(r"<!--.*?-->", re.S)

    def outside_judge(a=None, b=None):
        if a is not None and CMT.sub("", a) == CMT.sub("", b):
            return "JUDGEMENT"   # only a comment, which nobody sees, went
        if a is not None and re.sub(r"\s+", "", a) == re.sub(r"\s+", "", b):
            return "JUDGEMENT"   # only white space next to the table, which is not drawn
        return "PENDING"     # resolved after the case: an ordinary edit on a fresh copy says whether Writer normalises

    states = []         # html after each btn, for undo_all/redo
    nact = 0
    for si, st in enumerate(c["steps"]):
        op = st["op"]
        if op in ("caret", "caret_end_of", "caret_css", "select2", "select_out"):
            if not place(pg, st):
                K.f("step %d: place %s" % (si, st), "MODEL", "could not place")
                return K
            continue
        before = ev(pg, "() => __r2.html()")
        if op == "btn":
            t0 = time.time()
            okp = press_in(pg, "wr-tabletools", st["b"])
            K.ms.append(int((time.time() - t0) * 1000) - 120)
            if not okp:
                K.f("step %d: button %s there" % (si, st["b"]), "WRONG", "")
                return K
            nact += 1
            K.say.append(ev(pg, "() => __r2.say()"))
        elif op == "undo":
            press(pg, "Undo")
        elif op == "redo":
            press(pg, "Redo")
        elif op == "type":
            pg.keyboard.type(st["text"])
            pg.wait_for_timeout(120)
            typed.add(st["text"][1:-1])
        after = ev(pg, "() => __r2.html()")
        if errs:
            K.f("step %d (%s): no page error" % (si, op), "WRONG", list(errs))
            del errs[:]
        lbl = "step %d %s%s" % (si, op, (" " + st["b"]) if op == "btn" else "")
        ex = ev(pg, "(p) => __r2.extract(p)", pref)
        gone = ex is None
        exp = st.get("grid")
        if op == "btn" and st["b"] == "Delete table":
            exp = None
        if gone:
            if isinstance(exp, list) or (exp is None and op != "btn" and op != "type"):
                K.f(lbl + ": the table is still there", "WRONG", after)
            elif exp == "any" and st["b"] not in ("Delete row", "Delete column", "Delete table"):
                K.f(lbl + ": the table is still there", "WRONG", after)
            # the outside: what is left is the document outside the table (an empty line where it stood is accepted)
            if c["outside"] and base_out is not None:
                left = [base_out.replace("\u0000TABLE\u0000", e) for e in ("", "<p><br></p>", "<br>")]
                if after not in left:
                    K.f(lbl + ": after the table went, the rest is the document as it was (an empty line accepted)", outside_judge(left[0], after), [base_out, after])
        else:
            g, grid, cells = grid_of(ex)
            if exp is None and op == "btn" and st.get("gone") is True:
                K.f(lbl + ": the table should be gone", "WRONG", grid)
            # rectangular
            if not g["rect"]:
                K.f(lbl + ": rectangular (no holes, no overlaps)", "WRONG" if (src_rect and c["rect_must"]) else "JUDGEMENT", grid)
            # the grid against the model
            if isinstance(exp, list) and grid != exp:
                if st.get("alt") and grid == st["alt"]:
                    K.f(lbl + ": acted on the other line of the span / the other end of the selection", "JUDGEMENT", grid)
                else:
                    K.f(lbl + ": grid as the model", "JUDGEMENT" if c["grid_class"] == "judge" else "WRONG", {"got": grid, "want": exp})
            # every original cell kept whole: its words and attributes (spans aside); none twice
            seen = {}
            for x in cells:
                if x.get("tok"):
                    seen.setdefault(x["tok"], []).append(x)
            for tok, xs in seen.items():
                if len(xs) > 1:
                    K.f(lbl + ": cell %s once" % tok, "WRONG", len(xs))
                b0 = base_cells.get(tok)
                if b0 and xs[0]["inner"] != b0["inner"]:
                    K.f(lbl + ": cell %s content kept" % tok, "WRONG", [b0["inner"], xs[0]["inner"]])
                if b0:
                    a1 = [a for a in b0["attrs"] if a[0] not in ("colspan", "rowspan")]
                    a2 = [a for a in xs[0]["attrs"] if a[0] not in ("colspan", "rowspan")]
                    if a1 != a2:
                        only_style = [a for a in a1 if a[0] != "style"] == [a for a in a2 if a[0] != "style"]
                        K.f(lbl + ": cell %s attributes kept" % tok + (" (only style)" if only_style else ""), "JUDGEMENT" if only_style else "WRONG", [a1, a2])
                    if b0["tr"] != xs[0]["tr"] and not (op == "btn" and st["b"] == "Delete row") and b0["drs"] == 1:
                        K.f(lbl + ": the row of cell %s keeps its attributes" % tok, "WRONG", [b0["tr"], xs[0]["tr"]])
                    if b0["tag"] != xs[0]["tag"]:
                        K.f(lbl + ": cell %s tag kept" % tok, "WRONG", [b0["tag"], xs[0]["tag"]])
            want_present = set(x for row in exp for x in row if x != "N") if isinstance(exp, list) else None
            for tok in base_cells:
                if tok in seen:
                    continue
                if want_present is not None and tok in want_present:
                    K.f(lbl + ": cell %s lost" % tok, "WRONG", "")
                elif want_present is None and not (op == "btn" and st["b"].startswith("Delete")) and op != "undo" and op != "redo":
                    K.f(lbl + ": cell %s lost by an action that deletes nothing" % tok, "WRONG", "")
            if any(n == "?" for row in grid for n in row):
                K.f(lbl + ": a new cell holds something", "WRONG", grid)
            # the table's own attributes, caption, groups
            if ex["attrs"] != base["attrs"]:
                only_style = [a for a in ex["attrs"] if a[0] != "style"] == [a for a in base["attrs"] if a[0] != "style"]
                # a style property dropped because the page's own CSS gives the same (Chromium's insertHTML) is not
                # seen in Lantern; it is still the person's formatting changed: judgement, said in FINDINGS.md
                K.f(lbl + ": table attributes kept" + (" (only style)" if only_style else ""), "JUDGEMENT" if only_style else "WRONG", [base["attrs"], ex["attrs"]])
            capb = [k["html"] for k in base["kids"] if k["k"] == "caption"]
            capa = [k["html"] for k in ex["kids"] if k["k"] == "caption"]
            if capb != capa:
                K.f(lbl + ": caption kept", "WRONG", [capb, capa])
            gb = [(k["tag"], k["attrs"]) for k in base["kids"] if k["k"] == "group"]
            ga = [(k["tag"], k["attrs"]) for k in ex["kids"] if k["k"] == "group"]
            if gb != ga:
                K.f(lbl + ": row groups (thead/tbody/tfoot) kept", "WRONG" if src_rect else "JUDGEMENT", [gb, ga])
            colb = [k["html"] for k in base["kids"] if k["k"] == "col"]
            cola = [k["html"] for k in ex["kids"] if k["k"] == "col"]
            if colb and not cola:
                K.f(lbl + ": colgroup removed", "JUDGEMENT", "")
            # the outside, byte for byte
            out = ev(pg, "(p) => __r2.outside(p)", pref)
            if c["outside"] and out != base_out:
                K.f(lbl + ": the document outside the table unchanged", outside_judge(base_out, out), [base_out, out])
            # the caret
            refused = op == "btn" and K.say and K.say[-1] == "Put the cursor in a table cell first." and after == before
            if refused:
                K.notes.append(lbl + ": refused (%s)" % K.say[-1])
            if op == "btn" and not refused:
                cin = ex.get("caretIn")
                caret_pc = [pc for pc in g["cells"] if pc["c"].get("caret")]
                if st["b"] in ("Row above", "Row below", "Column left", "Column right"):
                    if cin is not True:
                        K.f(lbl + ": the caret is in a cell of this table", "WRONG", cin)
                    elif st.get("caret_slot"):
                        y, x = st["caret_slot"]
                        pc = caret_pc[0] if caret_pc else None
                        if not pc or not (pc["y"] <= y < pc["y"] + pc["h"] and pc["x"] <= x < pc["x"] + pc["w"]):
                            K.f(lbl + ": the caret in the new line where the caret's cell was", "JUDGEMENT", pc and (pc["y"], pc["x"]))
                elif cin is not True:
                    K.f(lbl + ": after a delete the caret is still in the table", "JUDGEMENT", cin)
        # Undo and Redo of this one action
        if op == "btn" and c["undo_each"]:
            press(pg, "Undo")
            u = ev(pg, "() => __r2.html()")
            if u != before:
                K.f(lbl + ": Undo gives back exactly the document before", "WRONG", [before, u])
            press(pg, "Redo")
            r = ev(pg, "() => __r2.html()")
            if r != after:
                K.f(lbl + ": Redo gives back exactly the document after", "WRONG", [after, r])
                if r != before:
                    pass
        states.append(after)
    final = ev(pg, "() => __r2.html()")
    if c.get("undo_all"):
        n = c["undo_all"]
        for _ in range(n):
            press(pg, "Undo")
        u = ev(pg, "() => __r2.html()")
        if u != base_html:
            K.f("Undo %d times gives back exactly the document as opened" % n, "WRONG", [base_html, u])
        for _ in range(n):
            press(pg, "Redo")
        r = ev(pg, "() => __r2.html()")
        if r != final:
            K.f("Redo %d times gives back exactly the last state" % n, "WRONG", [final, r])
            final = r
    if c.get("save"):
        ex_b = ev(pg, "(p) => __r2.extract(p)", pref)
        stored, again = save_and_reopen(pg, did)
        if not stored or again != stored:
            K.f("saved and reopened: the same document", "WRONG", [stored, again])
        if again is not None and again != final:
            K.notes.append("saved document differs from the page before saving (Writer's save cleans)")
        ev(pg, JS)
        ex_a = ev(pg, "(p) => __r2.extract(p)", pref)
        if (ex_b is None) != (ex_a is None) or (ex_b and grid_of(ex_b)[1] != grid_of(ex_a)[1]):
            K.f("saved and reopened: the same table", "WRONG", [ex_b and grid_of(ex_b)[1], ex_a and grid_of(ex_a)[1]])
        xml = ev(pg, "(h) => __wt.docx(h)", stored or "")
        if xml is None or (ex_a is not None and "<w:tbl" not in xml):
            K.f("the Word body is made with the table", "WRONG", (xml or "")[:200])
        pdf = ev(pg, "(h) => __wt.pdf(h)", stored or "") or ""
        if not pdf.startswith("%PDF"):
            K.f("Save .pdf makes a PDF", "WRONG", pdf[:50])
    if errs:
        K.f("no page error", "WRONG", list(errs))
    if any(x[1] == "PENDING" for x in K.fails):
        normalises = control_normalises(pg, c["doc"], pref, base_out)
        for x in K.fails:
            if x[1] == "PENDING":
                x[1] = "JUDGEMENT" if normalises else "WRONG"
                if normalises:
                    x[0] += " (an ordinary edit changes it too)"
    return K


def main():
    S = Served({"index.html": text})
    results = []
    t_all = time.time()
    try:
        with sync_playwright() as p:
            b, pg, errs = start(p, S.url("index.html"))
            pg.set_default_timeout(120000)
            ev(pg, JS)
            for i, c in enumerate(CASES):
                try:
                    K = run_case(pg, errs, c)
                except Exception as e:
                    K = Case(c)
                    K.f("the case ran to its end", "WRONG", e)
                    try:
                        b.close()
                    except Exception:
                        pass
                    b, pg, errs = start(p, S.url("index.html"))
                    pg.set_default_timeout(120000)
                k = K.klass()
                results.append({"id": c["id"], "class": k, "fails": K.fails, "say": K.say, "ms": K.ms, "notes": K.notes})
                print(("%-9s %s" % (k, c["id"])) + ("   " + "; ".join("%s [%s] %s" % (f[0], f[1], f[2][:300]) for f in K.fails) if K.fails else ""))
                sys.stdout.flush()
            b.close()
    finally:
        S.close()
    from collections import Counter
    cnt = Counter(r["class"] for r in results)
    print("cases %d: %s  (%.0f s)" % (len(results), dict(cnt), time.time() - t_all))
    if record:
        with open(os.path.join(FIX, "results.json"), "w") as f:
            json.dump(results, f, indent=1)
    if cnt.get("WRONG") or cnt.get("MODEL"):
        print("%d REVIEW2 TABLE 1262 FAILURES (WRONG %d, setup %d, JUDGEMENT %d, agree %d)" % (
            cnt.get("WRONG", 0) + cnt.get("MODEL", 0), cnt.get("WRONG", 0), cnt.get("MODEL", 0), cnt.get("JUDGEMENT", 0), cnt.get("agree", 0)))
        sys.exit(1)
    print("ALL REVIEW2 TABLE 1262 CHECKS PASS (%d cases, %d judgement)" % (len(results), cnt.get("JUDGEMENT", 0)))
    sys.exit(0)


main()
