# review_table_1262.py -- the reviewer's replay of the Writer table tools (WRITER_TABLE_TOOLS, 1.26.2): every case of
# tests/fixtures/review_1262_writer/tables.json (a document, a caret, a button of Rows/Cols) run in Chromium as a person
# presses it. The grid is worked out here in python from the page's HTML (review_1262_common.py), against the
# reviewer's own model of each tool, written before the first run: the table whole and rectangular, every other cell
# as it was, the rest of the document unchanged, Undo taking it back, the same after save and reopen.
# A "must" case that differs fails the run; a "judgement" case is printed and recorded, not failed.
# Usage: python3 tests/browser/review_table_1262.py [candidate inner source] [--only substring] [--out result.json]
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import ev, Served, source, start, open_doc, press, press_in, save_and_reopen, sync_playwright
from review_1262_common import parse, tables, cells_in_order, Grid, model, compare, ser, grid_text, cell_key

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CASES = os.path.join(ROOT, "tests", "fixtures", "review_1262_writer", "tables.json")
TT = "Table tools: add or delete rows and columns (cursor in a table)"
NOT_IN = "Put the cursor in a table cell first."
BUTTON = {"above": "Row above", "below": "Row below", "left": "Column left", "right": "Column right",
          "delrow": "Delete row", "delcol": "Delete column", "table": "Delete table"}
DONE = {"above": "Row added above.", "below": "Row added below.", "left": "Column added left.", "right": "Column added right.",
        "delrow": "Row deleted.", "delcol": "Column deleted.", "table": "Table deleted."}
SAY = "() => { var e = document.getElementById('wr-tabletools-say'); return e ? e.textContent : null; }"
CARET = """(c) => { var pe = __wt.page(); pe.focus(); var s = getSelection(), r = document.createRange();
  if (c.none) { s.removeAllRanges(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); return true; }
  var cs = pe.querySelectorAll('td,th');
  if (c.range) { r.setStart(cs[c.range[0]], 0); r.setEnd(cs[c.range[1]], cs[c.range[1]].childNodes.length); }
  else if (c.css) { var el = pe.querySelectorAll(c.css[0])[c.css[1]]; if (!el) return false; r.selectNodeContents(el); r.collapse(false); }
  else { var el2 = cs[c.cell]; if (!el2) return false; if (c.inside) { el2 = el2.querySelector(c.inside) || el2; }
    r.selectNodeContents(el2); r.collapse(c.at === 'start'); }
  s.removeAllRanges(); s.addRange(r); return true; }"""

args = [a for a in sys.argv[1:]]
only, outp = None, None
if "--only" in args:
    i = args.index("--only"); only = args[i + 1]; del args[i:i + 2]
if "--out" in args:
    i = args.index("--out"); outp = args[i + 1]; del args[i:i + 2]
text = source([sys.argv[0]] + args[:1])
S = Served({"index.html": text})
cases = json.load(open(CASES, encoding="utf-8"))
if only:
    cases = [c for c in cases if only in c["id"]]


def norm(html):
    return ser(parse(html or ""))


def target_of(root, caret):
    """(table index, cell node) of the caret's cell in a parsed document"""
    i = caret["cell"] if "cell" in caret else caret["range"][0]
    el = cells_in_order(root)[i]
    t = el.parent
    while t.tag != "table":
        t = t.parent
    return tables(root).index(t), el


def outside(root, t):
    """the document with table t put as a mark"""
    return ser(root, skip=lambda n: "<!--T-->" if n is t else None)


def frame(t):
    """the table but its rows: attributes, caption, colgroup, sections"""
    return ser(t, skip=lambda n: "" if n.tag == "tr" else None)


def judge(case, before, after, say, deleted_extra_ok):
    """'' when after is right for the case, else what differs"""
    exp = case["expect"]
    b, a = parse(before), parse(after)
    if exp == "unchanged":
        if norm(before) != norm(after):
            return "the document changed"
        if say != NOT_IN:
            return "said %r" % say
        return ""
    tidx, el = target_of(b, case["caret"])
    bt = tables(b)[tidx]
    g = Grid(bt)
    rec = [r for r in g.cells if r["el"] is el][0]
    M = model(g, rec, case["action"])
    # (when the table goes, "Table deleted." is as true as "Row deleted.": either is right; changed after the first
    # run, where the replay had asked for the row's words only)
    if say != DONE[case["action"]] and not (M is None and say == DONE["table"]):
        return "said %r" % say
    if M is None:
        want = ser(b, skip=lambda n: "" if n is bt else None)
        got = ser(a)
        if want != got:
            if outside_gone_ok(b, bt, a):
                return ""
            return "table not deleted cleanly: want %r got %r" % (want[:300], got[:300])
        return ""
    ats = tables(a)
    if len(ats) <= tidx:
        return "the table is gone"
    at = ats[tidx]
    if outside(b, bt) != outside(a, at):
        return "outside the table changed: %r -> %r" % (outside(b, bt)[:400], outside(a, at)[:400])
    ag = Grid(at)
    if exp in ("model", "model+cols"):
        d = compare(g, M, ag)
        if d:
            return d
        if exp == "model+cols":
            cols = [n for n in at.walk() if n.tag == "col"]
            if len(cols) != ag.W:
                return "colgroup has %d col for %d columns" % (len(cols), ag.W)
        elif frame(bt) != frame(at):
            return "table frame changed: %r -> %r" % (frame(bt), frame(at))
        return ""
    # rect / keep: rectangular (rect), every old cell's content still there but the row/column deleted (both)
    if exp == "rect" and not ag.rectangular():
        return "not rectangular: " + grid_text(ag)
    old = [cell_key(c["el"]) for c in g.cells]
    if case["action"] in ("delrow", "delcol"):
        if M is not None:
            keep = set()
            for row in M:
                for v in row:
                    if not isinstance(v, str) and v is not None:
                        keep.add(v)
            old = [cell_key(g.cells[i]["el"]) for i in sorted(keep)]
    got = [cell_key(c["el"]) for c in ag.cells]
    got_c = [k[2] for k in got]
    for k in old:
        if k[2] not in got_c:
            return "cell lost: %r; now %s" % (k[2], grid_text(ag))
        got_c.remove(k[2])
    return ""


def outside_gone_ok(b, bt, a):
    """a deleted table may leave one empty paragraph in its place"""
    want = ser(b, skip=lambda n: "<p><br></p>" if n is bt else None)
    if want == ser(a):
        return True
    # a cell that held only the table keeps a line break, so it can still be typed in
    return bt.parent.tag in ("td", "th") and ser(b, skip=lambda n: "<br>" if n is bt else None) == ser(a)


results, must_fail, judged = [], 0, 0
try:
    with sync_playwright() as p:
        br, pg, errs = start(p, S.url("index.html"))
        for n, case in enumerate(cases):
            doc_id = open_doc(pg, case["html"])
            press(pg, TT)
            before = ev(pg, "() => __wt.html()")
            ev(pg, CARET, case["caret"])
            press_in(pg, "wr-tabletools", BUTTON[case["action"]])
            after = ev(pg, "() => __wt.html()")
            say = ev(pg, SAY)
            prob = []
            try:
                d = judge(case, before, after, say, case["action"] == "table")
            except Exception as e:
                d = "replay could not read it: %r" % e
            if d:
                prob.append(d)
            # Undo takes it back
            press(pg, "Undo")
            undone = ev(pg, "() => __wt.html()")
            if case["expect"] != "unchanged" and norm(undone) != norm(before):
                prob.append("Undo: %r" % (undone or "")[:300])
            # the same press again; saved and opened again
            ev(pg, CARET, case["caret"])
            press_in(pg, "wr-tabletools", BUTTON[case["action"]])
            again_after = ev(pg, "() => __wt.html()")
            if norm(again_after) != norm(after):
                prob.append("pressed again after Undo, another result: %r" % (again_after or "")[:300])
            stored, reopened = save_and_reopen(pg, doc_id)
            if case["expect"] != "unchanged" and norm(stored) != norm(again_after):
                prob.append("saved: %r" % (stored or "")[:300])
            if norm(reopened) != norm(stored if case["expect"] != "unchanged" else before) and not (case["expect"] == "unchanged" and norm(reopened) == norm(before)):
                prob.append("reopened: %r" % (reopened or "")[:300])
            ok = not prob
            row = {"id": case["id"], "class": case["class"], "agree": ok, "problems": prob, "say": say, "after": after}
            results.append(row)
            if not ok:
                if case["class"] == "must":
                    must_fail += 1
                else:
                    judged += 1
            print("%s  %-36s %s" % ("ok  " if ok else ("FAIL" if case["class"] == "must" else "JUDG"), case["id"], "" if ok else " | ".join(prob)[:600]))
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
    print("REVIEW TABLE 1262: %d MUST-HOLD CASES DIFFER" % must_fail)
    sys.exit(1)
print("ALL REVIEW TABLE 1262 CHECKS PASS")
