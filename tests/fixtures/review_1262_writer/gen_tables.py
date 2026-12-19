import json, sys, os
sys.path.insert(0, "/home/claude/lantern_office_suite/tests/browser")
from review_1262_common import parse, tables, cells_in_order, Grid, model, shape_text

OUT = "/home/claude/lantern_office_suite/tests/fixtures/review_1262_writer/tables.json"
PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
KINDS = ["above", "below", "left", "right", "delrow", "delcol", "table"]


def cellh(spec, y, x, tag):
    if isinstance(spec, str):
        return "<%s>%s</%s>" % (tag, spec, tag)
    t = spec.get("tag", tag)
    a = ""
    if spec.get("cs") is not None:
        a += ' colspan="%s"' % spec["cs"]
    if spec.get("rs") is not None:
        a += ' rowspan="%s"' % spec["rs"]
    if spec.get("attrs"):
        a += " " + spec["attrs"]
    return "<%s%s>%s</%s>" % (t, a, spec.get("h", spec.get("t", "")), t)


def rowsh(rows, tag="td"):
    return "".join("<tr>" + "".join(cellh(c, y, x, tag) for x, c in enumerate(r)) + "</tr>" for y, r in enumerate(rows))


def tbl(rows, attrs="", head=None, foot=None, extra=""):
    h = "<table%s>%s" % ((" " + attrs) if attrs else "", extra)
    if head:
        h += "<thead>" + rowsh(head, "th") + "</thead>"
    h += "<tbody>" + rowsh(rows) + "</tbody>"
    if foot:
        h += "<tfoot>" + rowsh(foot) + "</tfoot>"
    return h + "</table>"


def plain(R, W, p="r"):
    return [["%s%dc%d" % (p, y, x) for x in range(W)] for y in range(R)]


cases = []


def add(cid, html, caret, kind, expect="model", cls="must", note=""):
    cases.append({"id": cid, "html": html, "caret": caret, "action": kind, "expect": expect, "class": cls, "note": note})


def cidx(html, words):
    """global index (page order) of the cell whose words are these"""
    cs = cells_in_order(parse(html))
    for i, c in enumerate(cs):
        if c.words() == words:
            return i
    raise KeyError(words)


P0, P1 = "<p>Before.</p>", "<p>After.</p>"

# A. plain sizes, every tool from first, middle and last cell
for R, W in [(1, 1), (1, 3), (3, 1), (2, 2), (3, 3), (4, 5), (8, 8)]:
    html = P0 + tbl(plain(R, W)) + P1
    spots = {"first": "r0c0", "mid": "r%dc%d" % (R // 2, W // 2), "last": "r%dc%d" % (R - 1, W - 1)}
    if (R, W) == (1, 1):
        spots = {"only": "r0c0"}
    for sname, w in spots.items():
        for k in KINDS:
            if k == "table" and sname != "first" and (R, W) != (1, 1):
                continue
            if (R, W) in ((4, 5), (8, 8), (1, 3), (3, 1)) and sname == "first" and k not in ("above", "left", "table"):
                continue
            if (R, W) in ((4, 5), (8, 8)) and sname == "mid" and k in ("above", "left"):
                continue
            add("plain%dx%d-%s-%s" % (R, W, sname, k), html, {"cell": cidx(html, w)}, k)

# B. header rows
h = P0 + tbl(plain(2, 3), head=[["H0", "H1", "H2"]], foot=[["F0", "F1", "F2"]]) + P1
for w in ["H1", "r0c1", "F1"]:
    for k in ["above", "below", "right", "delrow", "delcol"]:
        add("thead-%s-%s" % (w, k), h, {"cell": cidx(h, w)}, k)
h = P0 + "<table><tbody><tr><th>Name</th><th>Size</th></tr><tr><td>bolt</td><td>M6</td></tr></tbody></table>" + P1
for k in ["above", "below", "left", "delrow", "delcol"]:
    add("throw-%s" % k, h, {"cell": cidx(h, "Name")}, k)
h = P0 + "<table><tfoot><tr><td>F0</td><td>F1</td></tr></tfoot><tbody><tr><td>b0</td><td>b1</td></tr></tbody></table>" + P1
add("tfoot-first-below-body", h, {"cell": cidx(h, "b0")}, "below")
add("tfoot-first-delrow-foot", h, {"cell": cidx(h, "F1")}, "delrow")

# C. spans
# colspan at the left edge of row 0 of a 3x3
rows = [[{"t": "A", "cs": 2}, "r0c2"], ["r1c0", "r1c1", "r1c2"], ["r2c0", "r2c1", "r2c2"]]
h = P0 + tbl(rows) + P1
for k in KINDS[:6]:
    add("cs-edge-inA-%s" % k, h, {"cell": cidx(h, "A")}, k)
for k in ["left", "right", "delcol"]:
    add("cs-edge-r1c1-%s" % k, h, {"cell": cidx(h, "r1c1")}, k)
add("cs-edge-r1c0-delcol", h, {"cell": cidx(h, "r1c0")}, "delcol")
add("cs-edge-r1c2-left", h, {"cell": cidx(h, "r1c2")}, "left")
# rowspan at col 0 rows 0-1 of a 3x3
rows = [[{"t": "V", "rs": 2}, "r0c1", "r0c2"], ["r1c1", "r1c2"], ["r2c0", "r2c1", "r2c2"]]
h = P0 + tbl(rows) + P1
for k in KINDS[:6]:
    add("rs-edge-inV-%s" % k, h, {"cell": cidx(h, "V")}, k, cls="judgement" if k == "delrow" else "must",
        note="delrow: the start row of the merged cell taken (Word takes every row it covers)" if k == "delrow" else "")
for k in ["above", "below", "delrow"]:
    add("rs-edge-r1c1-%s" % k, h, {"cell": cidx(h, "r1c1")}, k)
add("rs-edge-r0c1-below", h, {"cell": cidx(h, "r0c1")}, "below")
add("rs-edge-r2c0-above", h, {"cell": cidx(h, "r2c0")}, "above")
add("rs-edge-r0c2-delrow", h, {"cell": cidx(h, "r0c2")}, "delrow")
# 2x2 block in the middle of a 4x4
rows = [["a0", "a1", "a2", "a3"], ["b0", {"t": "M", "cs": 2, "rs": 2}, "b3"], ["c0", "c3"], ["d0", "d1", "d2", "d3"]]
h = P0 + tbl(rows) + P1
for k in KINDS[:6]:
    add("block-inM-%s" % k, h, {"cell": cidx(h, "M")}, k, cls="judgement" if k in ("delrow", "delcol") else "must",
        note="delete in a merged cell: its first row / column taken" if k in ("delrow", "delcol") else "")
for w, ks in [("b0", ["right", "delcol", "delrow"]), ("b3", ["left", "delcol"]), ("a1", ["below", "delrow", "delcol"]),
              ("d2", ["above", "delcol"]), ("c0", ["delrow", "above", "below", "right"]), ("c3", ["delrow", "left"])]:
    for k in ks:
        add("block-%s-%s" % (w, k), h, {"cell": cidx(h, w)}, k)
# a cell spanning the whole row
rows = [["r0c0", "r0c1", "r0c2"], [{"t": "WIDE", "cs": 3}], ["r2c0", "r2c1", "r2c2"]]
h = P0 + tbl(rows) + P1
for k in ["above", "below", "left", "right", "delrow", "delcol"]:
    add("wide-in-%s" % k, h, {"cell": cidx(h, "WIDE")}, k)
for k in ["left", "right", "delcol"]:
    add("wide-r0c1-%s" % k, h, {"cell": cidx(h, "r0c1")}, k)
# a cell spanning the whole column
rows = [[{"t": "TALL", "rs": 3}, "r0c1"], ["r1c1"], ["r2c1"]]
h = P0 + tbl(rows) + P1
for k in ["above", "below", "delrow", "left", "right", "delcol"]:
    add("tall-in-%s" % k, h, {"cell": cidx(h, "TALL")}, k, cls="judgement" if k == "delrow" else "must")
for k in ["above", "below", "delrow", "delcol"]:
    add("tall-r1c1-%s" % k, h, {"cell": cidx(h, "r1c1")}, k)
add("tall-r2c1-delrow", h, {"cell": cidx(h, "r2c1")}, "delrow")
add("tall-r0c1-delrow", h, {"cell": cidx(h, "r0c1")}, "delrow")
# a span of three rows: delete where it starts, passes through, ends
rows = [["x0", {"t": "S", "rs": 3}, "y0"], ["x1", "y1"], ["x2", "y2"], ["x3", "z3", "y3"]]
h = P0 + tbl(rows) + P1
add("span3-start-delrow", h, {"cell": cidx(h, "x0")}, "delrow")
add("span3-through-delrow", h, {"cell": cidx(h, "x1")}, "delrow")
add("span3-end-delrow", h, {"cell": cidx(h, "x2")}, "delrow")
add("span3-after-delrow", h, {"cell": cidx(h, "x3")}, "delrow")
add("span3-through-above", h, {"cell": cidx(h, "y1")}, "above")
add("span3-end-below", h, {"cell": cidx(h, "y2")}, "below")
add("span3-y1-left", h, {"cell": cidx(h, "y1")}, "left")
add("span3-x1-right", h, {"cell": cidx(h, "x1")}, "right")
add("span3-y1-delcol", h, {"cell": cidx(h, "y1")}, "delcol")
# two spans side by side and a rowspan meeting a colspan
rows = [[{"t": "P", "rs": 2}, {"t": "Q", "cs": 2}], ["m1", "m2"], ["n0", "n1", "n2"]]
h = P0 + tbl(rows) + P1
for k in ["above", "below", "left", "right", "delrow", "delcol"]:
    add("pq-m1-%s" % k, h, {"cell": cidx(h, "m1")}, k)
add("pq-Q-below", h, {"cell": cidx(h, "Q")}, "below")
add("pq-P-right", h, {"cell": cidx(h, "P")}, "right")

# D. only row, only column
h = P0 + tbl(plain(1, 4)) + P1
add("onlyrow-delrow", h, {"cell": cidx(h, "r0c2")}, "delrow")
h = P0 + tbl(plain(4, 1)) + P1
add("onlycol-delcol", h, {"cell": cidx(h, "r2c0")}, "delcol")
h = P0 + tbl([[{"t": "ALL", "cs": 3}]]) + P1
add("onlywide-delcol", h, {"cell": cidx(h, "ALL")}, "delcol", cls="judgement", note="one cell spanning 3 columns: table goes, or the span shrinks to 2")

# E. nested tables
inner = "<table><tbody><tr><td>i00</td><td>i01</td></tr><tr><td>i10</td><td>i11</td></tr></tbody></table>"
h = P0 + "<table><tbody><tr><td>o00</td><td>" + inner + "</td></tr><tr><td>o10</td><td>o11</td></tr></tbody></table>" + P1
for k in ["above", "below", "left", "right", "delrow", "delcol", "table"]:
    add("nested-inner-%s" % k, h, {"cell": cidx(h, "i11")}, k, note="the inner table is the one acted on")
for k in ["right", "below", "delrow"]:
    add("nested-outer-o10-%s" % k, h, {"cell": cidx(h, "o10")}, k)
add("nested-outer-o11-delcol", h, {"cell": cidx(h, "o11")}, "delcol", note="the column holding the inner table goes")

# F. two tables in a row
h = P0 + tbl(plain(2, 2, "s")) + tbl(plain(2, 2, "t")) + P1
add("two-second-below", h, {"cell": cidx(h, "t1c1")}, "below")
add("two-first-right", h, {"cell": cidx(h, "s0c1")}, "right")
add("two-second-table", h, {"cell": cidx(h, "t0c0")}, "table")
add("two-first-delcol", h, {"cell": cidx(h, "s0c0")}, "delcol")

# G. where the table stands
T = tbl(plain(2, 2))
for name, h in [("first", T + P1), ("last", P0 + T), ("onlything", T),
                ("headings", "<h2>Parts list</h2>" + T + "<h2>Next part</h2><p>x</p>"),
                ("lists", "<ul><li>one</li><li>two</li></ul>" + T + "<ol><li>three</li><li>four</li></ol>"),
                ("ulafter", P0 + T + "<ul><li>three</li><li>four</li></ul>"),
                ("quoteafter", P0 + T + "<blockquote><p>quoted</p></blockquote>"),
                ("preafter", P0 + T + "<pre>code line</pre>"),
                ("olbefore", "<ol><li>one</li><li>two</li></ol>" + T + P1)]:
    for k in ["below", "right", "delrow", "table"]:
        add("where-%s-%s" % (name, k), h, {"cell": cidx(h, "r1c1")}, k,
            cls="judgement" if (k == "table" and name in ("onlything", "last", "first")) else "must",
            note="table gone: an empty paragraph left in its place is allowed" if k == "table" else "")

# H. what cells hold
rows = [["<b>bold</b> words", "<ul><li>item one</li><li>item two</li></ul>"],
        ['<img src="%s" alt="pic">' % PNG, '<a href="https://example.org/">a link</a>'],
        ["<i>it</i><br>two lines", "plain"]]
rows = [[{"h": c} for c in r] for r in rows]
h = P0 + tbl(rows) + P1
add("content-plain-above", h, {"cell": cidx(h, "plain")}, "above")
add("content-plain-left", h, {"cell": cidx(h, "plain")}, "left")
add("content-inbold-below", h, {"cell": 0, "inside": "b"}, "below")
add("content-inli-right", h, {"cell": 1, "inside": "li"}, "right")
add("content-inlink-delrow", h, {"cell": 3, "inside": "a"}, "delrow")
add("content-pic-delcol", h, {"cell": 2}, "delcol")
add("content-pic-right", h, {"cell": 2}, "right")
add("content-it-delrow", h, {"cell": 4, "inside": "i"}, "delrow")

# I. a selection over several cells
h = P0 + tbl(plain(3, 3)) + P1
add("range-r0c0-r1c1-below", h, {"range": [cidx(h, "r0c0"), cidx(h, "r1c1")]}, "below", cls="judgement", note="a row under the first cell's row (Word: under the last selected row)")
add("range-r0c1-r0c2-delcol", h, {"range": [cidx(h, "r0c1"), cidx(h, "r0c2")]}, "delcol", cls="judgement", note="the first cell's column (Word: every selected column)")
add("range-r1c0-r2c0-delrow", h, {"range": [cidx(h, "r1c0"), cidx(h, "r2c0")]}, "delrow", cls="judgement")

# J. malformed
h = P0 + "<table><tbody><tr><td>a</td><td>b</td><td>c</td></tr><tr><td>d</td></tr><tr><td>e</td><td>f</td></tr></tbody></table>" + P1
add("ragged-below", h, {"cell": cidx(h, "d")}, "below", expect="keep", cls="judgement", note="short rows: nothing lost; whether short rows are filled is a choice")
add("ragged-right", h, {"cell": cidx(h, "a")}, "right", expect="keep", cls="judgement")
add("ragged-delcol", h, {"cell": cidx(h, "b")}, "delcol", expect="keep", cls="judgement")
add("ragged-short-delcol", h, {"cell": cidx(h, "d")}, "delcol", expect="keep", cls="judgement")
h = P0 + '<table><tbody><tr><td rowspan="5">X</td><td>a</td></tr><tr><td>b</td></tr></tbody></table>' + P1
add("rspast-below-last", h, {"cell": cidx(h, "b")}, "below", expect="rect", note="rowspan 5 in 2 rows shows as 2: a row added under it must leave the table whole")
add("rspast-below-X", h, {"cell": cidx(h, "X")}, "below", expect="rect")
add("rspast-delrow-b", h, {"cell": cidx(h, "b")}, "delrow", expect="rect")
add("rspast-above-a", h, {"cell": cidx(h, "a")}, "above", expect="rect")
h = P0 + '<table><tbody><tr><td rowspan="0">Z</td><td>a</td></tr><tr><td>b</td></tr></tbody></table>' + P1
add("rs0-below-last", h, {"cell": cidx(h, "b")}, "below", expect="rect", cls="judgement", note="rowspan=0 runs to the end of its group in a browser")
h = P0 + '<table><tbody><tr><td colspan="0">C0</td><td>a</td></tr><tr><td>b</td><td>c</td></tr></tbody></table>' + P1
add("cs0-right", h, {"cell": cidx(h, "C0")}, "right")
add("cs0-delcol", h, {"cell": cidx(h, "C0")}, "delcol")
h = P0 + '<table><tbody><tr><td>a</td><td rowspan="2">b</td><td>c</td></tr><tr><td colspan="2">d</td><td>e</td></tr></tbody></table>' + P1
add("overlap-below", h, {"cell": cidx(h, "e")}, "below", expect="keep", cls="judgement", note="overlapping spans (a table model error)")
h = P0 + '<table><thead><tr><th rowspan="2">H</th><th>x</th></tr></thead><tbody><tr><td>a</td><td>b</td></tr></tbody></table>' + P1
add("rs-across-groups-delcol", h, {"cell": cidx(h, "b")}, "delcol", expect="keep", cls="judgement", note="a th rowspan cut at the end of thead by the browser")
add("rs-across-groups-below", h, {"cell": cidx(h, "a")}, "below", expect="rect", cls="judgement")

# K. no caret in a table
h = P0 + tbl(plain(2, 2)) + P1
add("nocaret", h, {"none": True}, "below", expect="unchanged")
add("caret-in-p", h, {"css": ["p", 1]}, "delrow", expect="unchanged")
add("caret-in-p-table", h, {"css": ["p", 0]}, "table", expect="unchanged")
h = P0 + "<table><caption>Bolts</caption><tbody><tr><td>a</td><td>b</td></tr></tbody></table>" + P1
add("caret-in-caption", h, {"css": ["caption", 0]}, "below", expect="unchanged", cls="judgement", note="caption is not a cell")

# L. widths, caption, table attributes
h = P0 + '<table style="width:100%" border="1"><caption>Bolts</caption><tbody><tr><td>a</td><td>b</td></tr><tr><td>c</td><td>d</td></tr></tbody></table>' + P1
for k in ["below", "right", "delrow", "delcol"]:
    add("caption-%s" % k, h, {"cell": cidx(h, "d")}, k, note="caption and table attributes kept")
h = P0 + '<table><colgroup><col style="width:20%"><col style="width:30%"><col style="width:50%"></colgroup><tbody><tr><td>a</td><td>b</td><td>c</td></tr><tr><td>d</td><td>e</td><td>f</td></tr></tbody></table>' + P1
add("colgroup-delcol-first", h, {"cell": cidx(h, "a")}, "delcol", expect="model+cols", cls="judgement", note="the deleted column's col should go with it")
add("colgroup-right-mid", h, {"cell": cidx(h, "b")}, "right", expect="model+cols", cls="judgement", note="a col for the new column")
add("colgroup-below", h, {"cell": cidx(h, "e")}, "below")
h = P0 + '<table><tbody><tr><td width="80">a</td><td style="width:200px">b</td></tr><tr><td width="80">c</td><td style="width:200px">d</td></tr></tbody></table>' + P1
add("cellwidth-below", h, {"cell": cidx(h, "d")}, "below", cls="judgement", note="new cells have no width of their own")
add("cellwidth-delcol", h, {"cell": cidx(h, "a")}, "delcol")

# expectations as text (written before any run)
for c in cases:
    root = parse(c["html"])
    if "cell" in c["caret"] or "range" in c["caret"]:
        i = c["caret"]["cell"] if "cell" in c["caret"] else c["caret"]["range"][0]
        el = cells_in_order(root)[i]
        t = el.parent
        while t.tag != "table":
            t = t.parent
        g = Grid(t)
        rec = [r for r in g.cells if r["el"] is el][0]
        if c["expect"] in ("model", "model+cols"):
            M = model(g, rec, c["action"])
            c["expect_text"] = "table gone" if M is None else shape_text(M, g)
        elif c["expect"] == "rect":
            c["expect_text"] = "rectangular, every cell kept"
        elif c["expect"] == "keep":
            c["expect_text"] = "every cell's content kept (but the row/column deleted)"
    else:
        c["expect_text"] = "nothing changes; says: Put the cursor in a table cell first."
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(cases, open(OUT, "w"), indent=1)
print(len(cases), "cases;", sum(1 for c in cases if c["class"] == "must"), "must")
