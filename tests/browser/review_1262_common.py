# review_1262_common.py -- what the two reviewer replays of 1.26.2 share (review_table_1262.py,
# review_contents_1262.py): a small HTML tree read in python from the page's HTML (so the table grid and the
# contents outline are worked out here, not by the page), the HTML table model's grid (a cell at the first free
# slot of its row; colspan 0 is 1; rowspan 0 runs to the end of its row group; a span is cut at the end of its row
# group), and the reviewer's own model of what each table tool should leave. Not a test by itself.
import re
from html.parser import HTMLParser

VOID = {"br", "img", "hr", "col", "input", "meta", "link", "wbr", "source", "area", "base", "embed", "param", "track"}


class Node:
    def __init__(self, tag, attrs=None, parent=None):
        self.tag, self.attrs, self.parent, self.kids = tag, list(attrs or []), parent, []

    def attr(self, name, default=None):
        for k, v in self.attrs:
            if k == name:
                return v if v is not None else ""
        return default

    def set_attr(self, name, value):
        self.attrs = [(k, v) for k, v in self.attrs if k != name]
        if value is not None:
            self.attrs.append((name, value))

    def elements(self):
        return [k for k in self.kids if isinstance(k, Node)]

    def walk(self):
        for k in self.kids:
            if isinstance(k, Node):
                yield k
                for d in k.walk():
                    yield d

    def text(self):
        out = []
        for k in self.kids:
            out.append(k.text() if isinstance(k, Node) else k)
        return "".join(out)

    def words(self):
        return re.sub(r"\s+", " ", self.text()).strip()


class _P(HTMLParser):
    def __init__(self):
        HTMLParser.__init__(self, convert_charrefs=True)
        self.root = Node("#root")
        self.cur = self.root

    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs, self.cur)
        self.cur.kids.append(n)
        if tag not in VOID:
            self.cur = n

    def handle_startendtag(self, tag, attrs):
        self.cur.kids.append(Node(tag, attrs, self.cur))

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        n = self.cur
        while n is not self.root and n.tag != tag:
            n = n.parent
        if n is not self.root:
            self.cur = n.parent

    def handle_data(self, data):
        self.cur.kids.append(data)

    def handle_comment(self, data):
        self.cur.kids.append(Node("#comment", [("data", data)], self.cur))


def parse(html):
    p = _P()
    p.feed(html or "")
    p.close()
    return p.root


def _esc_text(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\u00a0", "&nbsp;")


def _esc_attr(s):
    return s.replace("&", "&amp;").replace('"', "&quot;").replace("\u00a0", "&nbsp;")


def ser(n, skip=None, strip_attr=None):
    """n serialized (its outer HTML; the root: its inner). skip(node) -> None to drop it, a string to put instead."""
    if not isinstance(n, Node):
        return _esc_text(n)
    if skip is not None and n.tag != "#root":
        s = skip(n)
        if s is not None:
            return s
    if n.tag == "#comment":
        return "<!--%s-->" % n.attr("data")
    inner = "".join(ser(k, skip, strip_attr) for k in n.kids)
    if n.tag == "#root":
        return inner
    attrs = [(k, v) for k, v in n.attrs if not (strip_attr and strip_attr(n, k))]
    a = "".join(' %s="%s"' % (k, _esc_attr(v or "")) if v is not None else " " + k for k, v in attrs)
    if n.tag in VOID:
        return "<%s%s>" % (n.tag, a)
    return "<%s%s>%s</%s>" % (n.tag, a, inner, n.tag)


def inner(n):
    return "".join(ser(k) for k in n.kids)


def tables(root):
    return [n for n in root.walk() if n.tag == "table"]


def cells_in_order(root):
    return [n for n in root.walk() if n.tag in ("td", "th")]


def row_groups(table):
    """the table's rows by group, in the order the table model reads them: thead, then tbody / bare tr in
    order, then tfoot (each group a list of tr nodes); and the group name of each."""
    heads, bodies, feet = [], [], []
    loose = []
    for k in table.elements():
        if k.tag == "tr":
            loose.append(k)
            continue
        if loose:
            bodies.append(("tbody", loose))
            loose = []
        if k.tag in ("thead", "tbody", "tfoot"):
            rows = [r for r in k.elements() if r.tag == "tr"]
            if k.tag == "thead" and not heads:
                heads.append(("thead", rows))
            elif k.tag == "tfoot" and not feet:
                feet.append(("tfoot", rows))
            else:
                bodies.append(("tbody", rows))
    if loose:
        bodies.append(("tbody", loose))
    return heads + bodies + feet


class Grid:
    """slots[y][x] = the cell record covering that slot (None where nothing does); cells: records in reading order;
    overlap: True when two cells claim one slot (the table model's error)."""
    def __init__(self, table):
        self.table = table
        self.slots, self.cells, self.overlap, self.rows = [], [], False, []
        for gname, rows in row_groups(table):
            base = len(self.slots)
            for _ in rows:
                self.slots.append([])
                self.rows.append(None)
            for i, tr in enumerate(rows):
                y = base + i
                self.rows[y] = (gname, tr)
                x = 0
                for c in tr.elements():
                    if c.tag not in ("td", "th"):
                        continue
                    row = self.slots[y]
                    while x < len(row) and row[x] is not None:
                        x += 1
                    cs = _int(c.attr("colspan"), 1)
                    if cs < 1:
                        cs = 1
                    rs_raw = c.attr("rowspan")
                    rs = _int(rs_raw, 1)
                    if rs_raw is not None and rs == 0:
                        rs = len(rows) - i
                    if rs < 1:
                        rs = 1
                    if i + rs > len(rows):
                        rs = len(rows) - i
                    rec = {"el": c, "r": y, "c": x, "rs": rs, "cs": cs}
                    self.cells.append(rec)
                    for yy in range(y, y + rs):
                        r2 = self.slots[yy]
                        while len(r2) < x + cs:
                            r2.append(None)
                        for xx in range(x, x + cs):
                            if r2[xx] is not None:
                                self.overlap = True
                            r2[xx] = rec
                    x += cs
        self.R = len(self.slots)
        self.W = max([len(r) for r in self.slots] or [0])

    def rectangular(self):
        if self.overlap or self.R == 0:
            return False
        return all(len(r) == self.W and all(s is not None for s in r) for r in self.slots)


def _int(v, d):
    if v is None:
        return d
    m = re.match(r"\s*(\d+)", v)
    return int(m.group(1)) if m else d


def cell_key(el):
    """what a cell holds and is, but for its spans: tag, attributes but colspan/rowspan, inner HTML"""
    a = sorted((k, v) for k, v in el.attrs if k not in ("colspan", "rowspan"))
    return (el.tag, tuple(a), inner(el))


def empty_cell(el):
    return el.words() == "" and not any(d.tag == "img" for d in el.walk())


def logical(grid):
    """the grid as a matrix of cell ids (index into grid.cells), None for holes"""
    ids = {id(rec): i for i, rec in enumerate(grid.cells)}
    return [[(ids[id(s)] if s is not None else None) for s in row] + [None] * (grid.W - len(row)) for row in grid.slots]


# ---- the reviewer's model of the tools: on a matrix of ids (old ids; "N" + k for new cells) ----

def model(grid, rec, kind):
    """expected matrix after the tool, from the caret's cell record; None when the table should go.
    Row below goes under the caret cell's whole span, Column right after it (as Word and LibreOffice do); Row
    above / Column left before it; Delete row / column takes the row / column the caret cell starts in."""
    M = logical(grid)
    R, W = grid.R, grid.W
    newc = [0]

    def new():
        newc[0] += 1
        return "N%d" % newc[0]

    if kind in ("above", "below"):
        b = rec["r"] if kind == "above" else rec["r"] + rec["rs"]
        row = []
        for x in range(W):
            up = M[b - 1][x] if b > 0 else None
            dn = M[b][x] if b < R else None
            row.append(up if (up is not None and up == dn) else new())
        return M[:b] + [row] + M[b:]
    if kind in ("left", "right"):
        b = rec["c"] if kind == "left" else rec["c"] + rec["cs"]
        out = []
        for y in range(R):
            lf = M[y][b - 1] if b > 0 else None
            rt = M[y][b] if b < W else None
            out.append(M[y][:b] + [lf if (lf is not None and lf == rt) else new()] + M[y][b:])
        return out
    if kind == "delrow":
        if R == 1:
            return None
        return M[:rec["r"]] + M[rec["r"] + 1:]
    if kind == "delcol":
        if W == 1:
            return None
        return [r[:rec["c"]] + r[rec["c"] + 1:] for r in M]
    if kind == "table":
        return None
    raise ValueError(kind)


def canon(M):
    """a matrix of ids as a partition: each slot named by its cell's first slot (row, col) -> comparable"""
    first = {}
    out = []
    for y, row in enumerate(M):
        o = []
        for x, v in enumerate(row):
            if v is None:
                o.append(None)
                continue
            if v not in first:
                first[v] = (y, x)
            o.append(first[v])
        out.append(o)
    return out, first


def compare(before_grid, expect_M, after_grid):
    """'' when after_grid is what expect_M says (same partition, each old cell with its content, new cells
    empty), else what differs"""
    if not after_grid.rectangular() and all(v is not None for r in expect_M for v in r):
        return "not rectangular: " + grid_text(after_grid)
    A = logical(after_grid)
    ce, fe = canon(expect_M)
    ca, fa = canon(A)
    if len(ce) != len(ca) or any(len(a) != len(b) for a, b in zip(ce, ca)) or ce != ca:
        return "shape: expected %s got %s" % (shape_text(expect_M, before_grid), grid_text(after_grid))
    for v, (y, x) in fe.items():
        got = after_grid.slots[y][x]["el"]
        if isinstance(v, str):
            if not empty_cell(got):
                return "new cell at %d,%d holds %r" % (y, x, inner(got))
        else:
            want = before_grid.cells[v]["el"]
            if cell_key(want) != cell_key(got):
                return "cell at %d,%d: expected %r got %r" % (y, x, cell_key(want), cell_key(got))
    return ""


def grid_text(g):
    out = []
    for row in g.slots:
        out.append("|".join(("%s%s" % (s["el"].words()[:8] or "_", "" if (s["rs"], s["cs"]) == (1, 1) else "(%dx%d)" % (s["rs"], s["cs"]))) if s else "-" for s in row))
    return " / ".join(out) + (" [overlap]" if g.overlap else "")


def shape_text(M, g):
    out = []
    for row in M:
        out.append("|".join(("_" if isinstance(v, str) else (g.cells[v]["el"].words()[:8] or "?")) if v is not None else "-" for v in row))
    return " / ".join(out)
