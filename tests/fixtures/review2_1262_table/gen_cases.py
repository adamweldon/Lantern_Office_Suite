# gen_cases.py -- second review of Writer's Table tools (WRITER_TABLE_TOOLS, 1.24.62 candidate), 2026-12-19.
# Written apart from the module, before it was read: a model of an HTML table (the slot grid of the HTML
# table model, row groups clamping rowspans as Chromium does), the seven actions on that grid, and the cases.
# Run: python3 gen_cases.py   -> cases.json beside it.  The replay (tests/browser/review2_table_1262.py)
# imports build_grid / id_grid from here to read what the page holds.
import json, os, random, re

HERE = os.path.dirname(os.path.abspath(__file__))
OPS = ["Row above", "Row below", "Column left", "Column right", "Delete row", "Delete column"]
ALL_OPS = OPS + ["Delete table"]


# ---------------------------------------------------------------- the table model
def parse_span(s, kind):
    """HTML's rules for colspan / rowspan (a non-negative integer, leading space allowed, junk after ignored)."""
    if s is None:
        return 1
    m = re.match(r"[\t\n\f\r ]*\+?(\d+)", s)
    if not m:
        return 1
    v = int(m.group(1))
    if kind == "cs":
        return 1 if v == 0 else min(v, 1000)
    return min(v, 65534)          # 0 kept: to the end of its row group


def build_grid(groups):
    """groups: list of row groups, each a list of rows, each a list of cells {id, cs, rs} (cs/rs raw attribute
    strings or None). Returns dict: slots {(y,x): cell index}, cells [{id,y,x,w,h}], H, W, rect, overlap."""
    slots, placed, y, overlap = {}, [], 0, False
    for rows in groups:
        gstart, gcells = y, []
        for row in rows:
            x = 0
            for c in row:
                while (y, x) in slots:
                    x += 1
                w = parse_span(c.get("cs"), "cs")
                h = parse_span(c.get("rs"), "rs")
                pc = {"id": c.get("id"), "y": y, "x": x, "w": w, "h": h, "grow": h == 0}
                placed.append(pc)
                gcells.append(pc)
                x += w
            y += 1
            # slots are filled after the group's end is known (a rowspan is clamped to its group)
            for pc in gcells:
                pass
        gend = y                      # rows gstart..gend-1
        for pc in gcells:
            h = (gend - pc["y"]) if pc["grow"] else min(pc["h"], gend - pc["y"])
            pc["h"] = max(h, 1)
        # place in order (a later cell skips slots taken by an earlier one in its row only when row-ordered;
        # recompute properly: rebuild the group's slots in document order)
        for pc in gcells:
            pass
        y = gend
    # second, exact pass: place in document order with clamped heights known
    slots, y, cells = {}, 0, []
    k = 0
    for rows in groups:
        gstart = y
        gend = y + len(rows)
        for row in rows:
            x = 0
            for c in row:
                while (y, x) in slots:
                    x += 1
                w = parse_span(c.get("cs"), "cs")
                h = parse_span(c.get("rs"), "rs")
                h = (gend - y) if h == 0 else min(h, gend - y)
                pc = {"id": c.get("id"), "y": y, "x": x, "w": w, "h": max(h, 1), "k": k}
                for yy in range(y, y + pc["h"]):
                    for xx in range(x, x + w):
                        if (yy, xx) in slots:
                            overlap = True
                        else:
                            slots[(yy, xx)] = len(cells)
                cells.append(pc)
                k += 1
                x += w
            y += 1
    H = y
    W = max([x + 1 for (_, x) in slots] or [0])
    rect = (not overlap) and all((yy, xx) in slots for yy in range(H) for xx in range(W))
    return {"slots": slots, "cells": cells, "H": H, "W": W, "rect": rect, "overlap": overlap}


def id_grid(g, name=lambda c: c["id"]):
    """rows of ids (None for a hole)"""
    out = []
    for yy in range(g["H"]):
        out.append([(name(g["cells"][g["slots"][(yy, xx)]]) if (yy, xx) in g["slots"] else None) for xx in range(g["W"])])
    return out


def find(grid, cid):
    pts = [(r, c) for r, row in enumerate(grid) for c, v in enumerate(row) if v == cid]
    if not pts:
        return None
    rs = [p[0] for p in pts]
    cs = [p[1] for p in pts]
    return min(rs), max(rs), min(cs), max(cs)


def ins_row(grid, k):
    W = len(grid[0])
    new = []
    for j in range(W):
        if 0 < k < len(grid) and grid[k - 1][j] == grid[k][j] and grid[k][j] != "N":
            new.append(grid[k][j])
        else:
            new.append("N")
    return grid[:k] + [new] + grid[k:]


def ins_col(grid, k):
    out = []
    for row in grid:
        if 0 < k < len(row) and row[k - 1] == row[k] and row[k] != "N":
            v = row[k]
        else:
            v = "N"
        out.append(row[:k] + [v] + row[k:])
    return out


def apply(grid, op, cid, alt=False):
    """the grid after op with the caret in cell cid; None when the table is gone. alt: delete the LAST line of the
    caret cell's span instead of the first (the other sensible reading)."""
    r0, r1, c0, c1 = find(grid, cid)
    if op == "Row above":
        return ins_row(grid, r0)
    if op == "Row below":
        return ins_row(grid, r1 + 1)
    if op == "Column left":
        return ins_col(grid, c0)
    if op == "Column right":
        return ins_col(grid, c1 + 1)
    if op == "Delete row":
        if len(grid) == 1:
            return None
        k = r1 if alt else r0
        return grid[:k] + grid[k + 1:]
    if op == "Delete column":
        if len(grid[0]) == 1:
            return None
        k = c1 if alt else c0
        return [row[:k] + row[k + 1:] for row in grid]
    if op == "Delete table":
        return None
    raise ValueError(op)


def ids_in(grid):
    s = []
    for row in grid or []:
        for v in row:
            if v != "N" and v not in s:
                s.append(v)
    return s


# ---------------------------------------------------------------- building documents
class TB:
    """a table spec: groups of rows of cells; cells get tokens [<prefix><n>] as their first words"""
    def __init__(self, prefix="t", attrs="", caption=None, colgroup=None):
        self.prefix, self.attrs, self.caption, self.colgroup = prefix, attrs, caption, colgroup
        self.groups = []      # (tag, attrs, rows)
        self.n = 0

    def group(self, tag, rows, attrs=""):
        out = []
        for row in rows:
            r = []
            for c in row:
                c = dict(c) if isinstance(c, dict) else {}
                c["id"] = "%s%d" % (self.prefix, self.n)
                self.n += 1
                r.append(c)
            out.append(r)
        self.groups.append((tag, attrs, out))
        return self

    def html(self):
        h = "<table%s>" % ((" " + self.attrs) if self.attrs else "")
        if self.caption is not None:
            h += "<caption>%s</caption>" % self.caption
        if self.colgroup is not None:
            h += self.colgroup
        for tag, attrs, rows in self.groups:
            h += "<%s%s>" % (tag, (" " + attrs) if attrs else "")
            for row in rows:
                h += "<tr>"
                for c in row:
                    a = ""
                    if c.get("cs") is not None:
                        a += ' colspan="%s"' % c["cs"]
                    if c.get("rs") is not None:
                        a += ' rowspan="%s"' % c["rs"]
                    if c.get("attrs"):
                        a += " " + c["attrs"]
                    tag2 = c.get("tag", "td")
                    body = c.get("content", "{T}").replace("{T}", "[%s]" % c["id"])
                    h += "<%s%s>%s</%s>" % (tag2, a, body, tag2)
                h += "</tr>"
            h += "</%s>" % tag
        return h + "</table>"

    def grid(self):
        return id_grid(build_grid([rows for (_, _, rows) in self.groups]))

    def ids(self):
        return [c["id"] for (_, _, rows) in self.groups for row in rows for c in row]


def X(**k):
    return k


def plain(R, C, prefix="t", **kw):
    return TB(prefix, **kw).group("tbody", [[X() for _ in range(C)] for _ in range(R)])


LAYOUTS = {
    "L1_plain3x3": lambda: plain(3, 3),
    "L2_header_cs3": lambda: TB().group("tbody", [[X(cs="3")], [X(), X(), X()], [X(), X(), X()]]),
    "L3_left_rs3": lambda: TB().group("tbody", [[X(rs="3"), X(), X()], [X(), X()], [X(), X()]]),
    "L4_block2x2": lambda: TB().group("tbody", [[X(), X(), X(), X()], [X(), X(cs="2", rs="2"), X()], [X(), X()], [X(), X(), X(), X()]]),
    "L5_lshape": lambda: TB().group("tbody", [[X(cs="2"), X()], [X(rs="2"), X(), X()], [X(), X()]]),
    "L6_wordhead": lambda: TB().group("tbody", [[X(rs="2"), X(cs="2")], [X(), X()], [X(), X(), X()], [X(), X(), X()]]),
    "L7_stairs": lambda: TB().group("tbody", [[X(rs="2"), X(cs="2")], [X(rs="2"), X()], [X(), X()]]),
    "L8_rs_past_edge": lambda: TB().group("tbody", [[X(rs="5"), X()], [X()], [X()]]),
    "L9_rs_zero": lambda: TB().group("tbody", [[X(rs="0"), X()], [X()], [X()]]),
    "L10_span_text": lambda: TB().group("tbody", [[X(cs="2 "), X()], [X(rs=" 2"), X(), X()], [X(), X()]]),
    "L11_cs_zero": lambda: TB().group("tbody", [[X(cs="0"), X()], [X(), X()]]),
    "L12_rs1000": lambda: TB().group("tbody", [[X(), X(rs="1000")], [X()], [X()]]),
}


def case(cid, doc, steps, target="t", grids=None, klass_grid="must", note="", save=False, undo_each=True,
         undo_all=False, rect_must=True, outside=True, extra=None):
    c = {"id": cid, "doc": doc, "steps": steps, "target": target, "grid_class": klass_grid, "note": note,
         "save": save, "undo_each": undo_each, "undo_all": undo_all, "rect_must": rect_must, "outside": outside}
    if extra:
        c.update(extra)
    return c


def single(cid, tb, op, cellid, before="<p>Before.</p>", after="<p>After.</p>", klass_grid="must", note="",
           save=False, rect_must=True, outside=True):
    """one action with the caret at the end of cell cellid: the expected grid from the model"""
    g = tb.grid()
    exp = apply(g, op, cellid)
    alt = None
    if op in ("Delete row", "Delete column"):
        a2 = apply(g, op, cellid, alt=True)
        alt = a2 if a2 != exp else None
    return case(cid, before + tb.html() + after,
                [{"op": "caret", "m": cellid}, {"op": "btn", "b": op, "grid": exp, "alt": alt, "gone": exp is None}],
                klass_grid=klass_grid, note=note, save=save, rect_must=rect_must, outside=outside,
                extra={"start_grid": g})


def gen():
    cases = []
    rnd = random.Random(1262)

    # A/B: every cell x every action on merged layouts (plain: two cells)
    for name in ["L1_plain3x3", "L2_header_cs3", "L3_left_rs3", "L4_block2x2", "L5_lshape", "L6_wordhead", "L7_stairs"]:
        tb = LAYOUTS[name]()
        ids = tb.ids()
        if name == "L1_plain3x3":
            ids = [ids[0], ids[4], ids[8]]
        if name == "L4_block2x2":
            ids = [ids[0], ids[5], ids[6], ids[7], ids[9], ids[11]]
        for cellid in ids:
            for op in OPS:
                cases.append(single("merge/%s/%s/%s" % (name, cellid, op.replace(" ", "_")), tb, op, cellid,
                                    save=(rnd.random() < 0.12)))
    # spans clamped / odd span text
    for name in ["L8_rs_past_edge", "L10_span_text", "L11_cs_zero", "L12_rs1000"]:
        tb = LAYOUTS[name]()
        for cellid in tb.ids()[:3]:
            for op in OPS:
                cases.append(single("span/%s/%s/%s" % (name, cellid, op.replace(" ", "_")), tb, op, cellid,
                                    note="span past the edge is clamped (promise)"))
    tb = LAYOUTS["L9_rs_zero"]()
    for cellid in tb.ids()[:2]:
        for op in OPS:
            cases.append(single("span/L9_rs_zero/%s/%s" % (cellid, op.replace(" ", "_")), tb, op, cellid,
                                klass_grid="judge", note="rowspan=0 means to the end of the group: whether it grows is judgement"))

    # C: neighbours before, after, both
    NB = {
        "none": "",
        "p": "<p>Plain words.</p>",
        "h2": "<h2>A heading</h2>",
        "ul": "<ul><li>one</li><li>two</li></ul>",
        "ol": "<ol><li>first</li><li>second</li></ol>",
        "quote": "<blockquote><p>Quoted.</p></blockquote>",
        "hr": "<hr>",
        "img": '<p><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="dot" width="20"></p>',
        "table": "<table><tbody><tr><td>[n0] other</td><td>[n1] other</td></tr></tbody></table>",
        "attrs": '<p id="keep" class="note" style="color: red; margin-left: 2em" data-x="1">A &amp; B &lt; C &nbsp;D &copy;</p>',
        "comment": "<!-- a comment --><p>Next to a comment.</p>",
        "ws": "<p>One</p>\n  <p>Two</p>\n",
        "div": '<div style="padding: 4px"><p>In a div.</p></div>',
        "empty_p": "<p><br></p>",
    }
    k = 0
    for kind, nb in NB.items():
        for pos in ["before", "after", "both"]:
            op = ALL_OPS[k % len(ALL_OPS)]
            k += 1
            tb = plain(2, 2)
            bef = nb if pos in ("before", "both") else ""
            aft = nb.replace("[n0]", "[n2]").replace("[n1]", "[n3]") if pos in ("after", "both") else ""
            cases.append(single("nb/%s/%s/%s" % (kind, pos, op.replace(" ", "_")), tb, op, "t3" if k % 2 else "t0",
                                before=bef, after=aft, save=(pos == "both")))
        tb = plain(2, 2)
        cases.append(single("nb/%s/both/Delete_table_t1" % kind, tb, "Delete table", "t1", before=nb,
                            after=nb.replace("[n0]", "[n2]").replace("[n1]", "[n3]")))
        tb = plain(2, 2)
        cases.append(single("nb/%s/both/Delete_row_last" % kind, tb, "Delete row", "t2", before=nb,
                            after=nb.replace("[n0]", "[n2]").replace("[n1]", "[n3]")))

    # D: tables inside a list item, a quote, a div, a cell of an outer table
    inner = lambda: plain(2, 2)
    for wrap, (pre, post) in {"li": ("<ul><li>Item one</li><li>Item two", "</li><li>Item three</li></ul>"),
                              "quote": ("<blockquote><p>Said:</p>", "<p>End.</p></blockquote>"),
                              "div": ("<div class=\"box\"><p>Boxed</p>", "</div>")}.items():
        for op in ALL_OPS:
            cases.append(single("wrap/%s/%s" % (wrap, op.replace(" ", "_")), inner(), op, "t1", before="<p>Top</p>" + pre,
                                after=post + "<p>Bottom</p>"))
    for op in ALL_OPS:
        tbi = inner()
        o = '<table class="outer"><tbody><tr><td>[o0] left</td><td>[o1] holds %s</td></tr><tr><td colspan="2">[o2] foot</td></tr></tbody></table>' % tbi.html()
        g = tbi.grid()
        exp = apply(g, op, "t2")
        cases.append(case("wrap/outer_cell/%s" % op.replace(" ", "_"), "<p>Top</p>" + o + "<p>Bottom</p>",
                          [{"op": "caret", "m": "t2"}, {"op": "btn", "b": op, "grid": exp, "alt": None, "gone": exp is None}],
                          save=(op == "Row below"), extra={"start_grid": g}))
    # caret in the outer cell's own words, inner table untouched (target = outer table, prefix o)
    for op in OPS:
        tbi = plain(2, 2, prefix="n")
        o = TB("t").group("tbody", [[X(), X(content="{T} holds " + tbi.html())], [X(), X()]])
        g = o.grid()
        exp = apply(g, op, "t0")
        cases.append(case("wrap/outer_acts/%s" % op.replace(" ", "_"), "<p>Top</p>" + o.html() + "<p>Bottom</p>",
                          [{"op": "caret", "m": "t0"}, {"op": "btn", "b": op, "grid": exp, "alt": None, "gone": exp is None}],
                          extra={"start_grid": g}))
    for op in ["Row below", "Column right", "Delete row"]:
        tbi = plain(2, 2, prefix="n")
        o = TB("t").group("tbody", [[X(), X(content="{T} holds " + tbi.html())], [X(), X()]])
        g = o.grid()
        exp = apply(g, op, "t1")
        cases.append(case("wrap/outer_caret_after_inner/%s" % op.replace(" ", "_"), o.html() + "<p>Bottom</p>",
                          [{"op": "caret_end_of", "m": "t1"}, {"op": "btn", "b": op, "grid": exp, "alt": None, "gone": exp is None}],
                          klass_grid="judge", note="the caret at the very end of an outer cell whose last thing is a table: which table is meant is judgement",
                          extra={"start_grid": g}))

    # E: two tables with nothing between
    for which in ["first", "second"]:
        for op in ["Row below", "Column left", "Delete row", "Delete table"]:
            tb = plain(2, 2, prefix="t")
            other = plain(2, 2, prefix="m").html()
            exp = apply(tb.grid(), op, "t0")
            doc = (tb.html() + other) if which == "first" else (other + tb.html())
            cases.append(case("two/%s/%s" % (which, op.replace(" ", "_")), doc,
                              [{"op": "caret", "m": "t0"}, {"op": "btn", "b": op, "grid": exp, "alt": None, "gone": exp is None}],
                              save=(op == "Delete table"), extra={"start_grid": tb.grid()}))

    # F: thead / tbody / tfoot, caption, spans inside groups
    def grouped():
        t = TB("t", caption="[c0] The caption")
        t.group("thead", [[X(tag="th", rs="2"), X(tag="th", cs="2")], [X(tag="th"), X(tag="th")]])
        t.group("tbody", [[X(), X(), X()], [X(rs="2"), X(), X()], [X(), X()]])
        t.group("tfoot", [[X(cs="3", content="{T} total")]])
        return t
    t = grouped()
    for cellid in ["t0", "t1", "t3", "t4", "t7", "t9", "t12"]:
        for op in OPS:
            cases.append(single("groups/%s/%s" % (cellid, op.replace(" ", "_")), grouped(), op, cellid,
                                note="thead/tbody/tfoot: no rowspan may cross a group", save=(op == "Row below")))
    for op in ["Row below", "Column left", "Delete row", "Delete table"]:
        cases.append(case("groups/caption/%s" % op.replace(" ", "_"), "<p>Before.</p>" + grouped().html() + "<p>After.</p>",
                          [{"op": "caret_css", "css": "caption", "i": 0}, {"op": "btn", "b": op, "grid": "any", "alt": None, "gone": None}],
                          klass_grid="judge", note="caret in the caption: refusing or acting on the table are both sensible; nothing may be lost",
                          extra={"start_grid": t.grid()}))

    # G: cell attributes kept; what new cells copy
    def attrs_tb():
        return TB("t").group("tbody", [
            [X(tag="th", attrs='id="h1" scope="col"'), X(tag="th", attrs='id="h2" scope="col" style="text-align: right"')],
            [X(attrs='headers="h1" align="center" width="120"'), X(attrs='headers="h2" style="background: #eee; width: 3cm" class="num"')],
            [X(attrs='valign="top" bgcolor="#ffffcc"'), X(attrs='nowrap')]])
    for cellid in ["t0", "t3", "t5"]:
        for op in OPS:
            cases.append(single("cellattrs/%s/%s" % (cellid, op.replace(" ", "_")), attrs_tb(), op, cellid,
                                note="existing cells keep every attribute; what new cells copy is recorded"))

    # H: rich cells
    rich = ['{T} <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="pic">',
            '{T} <a href="https://example.org/x?a=1&amp;b=2">a link</a>',
            '{T}<ul><li>l1</li><li>l2</li></ul>',
            '{T}<table><tbody><tr><td>[n9] deep</td></tr></tbody></table>',
            '{T}<ul class="lp-toc"><li><a href="#lp-h-1">Part one</a></li><li><a href="#lp-h-2">Part two</a></li></ul>',
            '{T}<p>para in cell</p><p>second para</p>']
    def rich_tb():
        return TB("t").group("tbody", [[X(content=rich[0]), X(content=rich[1]), X(content=rich[2])],
                                       [X(content=rich[3]), X(content=rich[4]), X(content=rich[5])],
                                       [X(), X(content="{T}<br>"), X(content="{T}&nbsp;")]])
    for cellid in ["t0", "t4", "t8"]:
        for op in OPS:
            cases.append(single("rich/%s/%s" % (cellid, op.replace(" ", "_")), rich_tb(), op, cellid,
                                before='<h1 id="lp-h-1">Part one</h1>', after='<h1 id="lp-h-2">Part two</h1>',
                                save=(op == "Column right")))
    # caret deep inside rich content: in a list item in a cell, in the link
    for css, cellid in [("td ul li", "t2"), ("td a", "t1"), ("td p", "t5")]:
        for op in ["Row below", "Column right", "Delete column"]:
            g = rich_tb().grid()
            exp = apply(g, op, cellid)
            cases.append(case("rich/deep/%s/%s" % (css.replace(" ", "_"), op.replace(" ", "_")),
                              "<p>Before.</p>" + rich_tb().html() + "<p>After.</p>",
                              [{"op": "caret_css", "css": css, "i": 0, "end": True}, {"op": "btn", "b": op, "grid": exp, "alt": None, "gone": exp is None}],
                              extra={"start_grid": g}))
    # empty cells / br-only cells (no token: they are found by position)
    emp = '<table><tbody><tr><td>[t0] a</td><td></td><td><br></td></tr><tr><td>[t1] b</td><td>[t2] c</td><td>[t3] d</td></tr></tbody></table>'
    for op in OPS:
        cases.append(case("empty/%s" % op.replace(" ", "_"), "<p>B</p>" + emp + "<p>A</p>",
                          [{"op": "caret_css", "css": "td", "i": 1}, {"op": "btn", "b": op, "grid": "any", "alt": None, "gone": None}],
                          note="caret in an empty cell: the table must act and keep the rest"))

    # I: table attributes
    def tattrs():
        return plain(2, 3, attrs='border="1" cellpadding="4" cellspacing="0" class="data wide" style="width: 80%; border-collapse: collapse" id="tbl9"',
                     colgroup='<colgroup><col style="width: 2cm"><col><col></colgroup>')
    for op in ALL_OPS:
        cases.append(single("tableattrs/%s" % op.replace(" ", "_"), tattrs(), op, "t4", save=(op == "Row above"),
                            note="border, cellpadding, class, style, id stay; col widths not kept in step (accepted)"))

    # J: 30 x 30, timed
    for op in ALL_OPS:
        tb = plain(30, 30)
        cases.append(single("big30/%s" % op.replace(" ", "_"), tb, op, "t465", extra=None) if False else
                     dict(single("big30/%s" % op.replace(" ", "_"), tb, op, "t465"), timed=True))

    # K: malformed (parsed by the browser first): invariants only
    MAL = {
        "unequal_rows": "<table><tbody><tr><td>[t0]</td><td>[t1]</td><td>[t2]</td></tr><tr><td>[t3]</td></tr><tr><td>[t4]</td><td>[t5]</td></tr></tbody></table>",
        "cs1000": '<table><tbody><tr><td colspan="1000">[t0]</td></tr><tr><td>[t1]</td><td>[t2]</td><td>[t3]</td></tr></tbody></table>',
        "td_under_table": "<table><td>[t0]</td><td>[t1]</td></table>",
        "stray_text_tr": "<table><tbody><tr>stray<td>[t0]</td><td>[t1]</td></tr><tr><td>[t2]</td><td>[t3]</td></tr></tbody></table>",
        "rs_overlap": '<table><tbody><tr><td rowspan="2">[t0]</td><td>[t1]</td></tr><tr><td colspan="2">[t2]</td></tr></tbody></table>',
        "cs_overhang": '<table><tbody><tr><td colspan="4">[t0]</td></tr><tr><td>[t1]</td><td>[t2]</td></tr></tbody></table>',
        "empty_row": "<table><tbody><tr><td>[t0]</td><td>[t1]</td></tr><tr></tr><tr><td>[t2]</td><td>[t3]</td></tr></tbody></table>",
    }
    for name, html in MAL.items():
        for op in ["Row below", "Column right", "Delete column", "Delete row"]:
            cases.append(case("malformed/%s/%s" % (name, op.replace(" ", "_")), "<p>Before.</p>" + html + "<p>After.</p>",
                              [{"op": "caret", "m": "t1"}, {"op": "btn", "b": op, "grid": "any", "alt": None, "gone": None}],
                              rect_must=False, note="malformed source: no content lost outside the deleted line, nothing outside changes, no error; rectangular result is judgement"))

    # L: sequences of ten actions (seeded), each state against the model, then everything undone
    for s in range(30):
        r = random.Random(9000 + s)
        lay = r.choice(["L1_plain3x3", "L2_header_cs3", "L3_left_rs3", "L4_block2x2", "L5_lshape", "L6_wordhead", "L7_stairs"])
        tb = LAYOUTS[lay]()
        g = tb.grid()
        hist, pos, steps, acts = [g], 0, [], 0
        nbk = r.choice(list(NB))
        while len(steps) < 10 * 2:
            cur = hist[pos]
            choice = r.random()
            if choice < 0.15 and pos > 0:
                pos -= 1
                steps.append({"op": "undo", "grid": hist[pos]})
                continue
            if choice < 0.25 and pos < len(hist) - 1:
                pos += 1
                steps.append({"op": "redo", "grid": hist[pos]})
                continue
            present = ids_in(cur)
            if not present:
                break
            cid = r.choice(present)
            op = r.choice(OPS)
            nxt = apply(cur, op, cid)
            if nxt is None or len(nxt) > 9 or len(nxt[0]) > 9:
                continue
            steps.append({"op": "caret", "m": cid})
            steps.append({"op": "btn", "b": op, "grid": nxt, "alt": None, "gone": False})
            hist = hist[:pos + 1] + [nxt]
            pos += 1
        cases.append(case("seq/%02d/%s" % (s, lay), NB[nbk] + tb.html() + NB[nbk].replace("[n0]", "[n2]").replace("[n1]", "[n3]"), steps,
                          save=True, undo_each=False, undo_all=pos, extra={"start_grid": g}))

    # M: press three times without moving the caret, typing a token into the caret's cell after each press
    for lay, cellid in [("L1_plain3x3", "t4"), ("L6_wordhead", "t0"), ("L3_left_rs3", "t2")]:
        for op in ["Row above", "Row below", "Column left", "Column right"]:
            tb = LAYOUTS[lay]()
            g = tb.grid()
            steps = [{"op": "caret", "m": cellid}]
            cur, caret = g, cellid
            for i in range(3):
                nxt = apply(cur, op, caret)
                r0, r1, c0, c1 = find(cur, caret)
                if op == "Row above":
                    slot = (r0, c0)
                elif op == "Row below":
                    slot = (r1 + 1, c0)
                elif op == "Column left":
                    slot = (r0, c0)
                else:
                    slot = (r0, c1 + 1)
                tok = "t9%d" % i
                if nxt[slot[0]][slot[1]] != "N":
                    break
                nxt = [row[:] for row in nxt]
                nxt[slot[0]][slot[1]] = tok        # one new cell: the slot the caret lands in (a new cell is 1x1)
                steps.append({"op": "btn", "b": op, "grid": None, "alt": None, "gone": False, "caret_slot": list(slot)})
                steps.append({"op": "type", "text": "[%s]" % tok, "grid": nxt})
                cur, caret = nxt, tok
            cases.append(case("again3/%s/%s/%s" % (lay, cellid, op.replace(" ", "_")), "<p>B</p>" + tb.html() + "<p>A</p>", steps,
                              undo_each=False, note="a second and third press act where the caret was put", extra={"start_grid": g}))
    # delete row / delete column twice without moving
    for op in ["Delete row", "Delete column"]:
        tb = plain(4, 4)
        g = tb.grid()
        g1 = apply(g, op, "t5")
        cases.append(case("again2/%s" % op.replace(" ", "_"), "<p>B</p>" + tb.html() + "<p>A</p>",
                          [{"op": "caret", "m": "t5"}, {"op": "btn", "b": op, "grid": g1, "alt": None, "gone": False},
                           {"op": "btn", "b": op, "grid": "any", "alt": None, "gone": False}],
                          undo_each=False, undo_all=2, note="the second press acts on a neighbouring line", extra={"start_grid": g}))

    # N: selections
    for (a, b2), op in [(("t0", "t4"), "Row below"), (("t0", "t4"), "Delete row"), (("t1", "t3"), "Column right"),
                        (("t2", "t6"), "Delete column"), (("t0", "t8"), "Delete table")]:
        tb = plain(3, 3)
        g = tb.grid()
        ea, eb = apply(g, op, a), apply(g, op, b2)
        cases.append(case("sel/cells/%s-%s/%s" % (a, b2, op.replace(" ", "_")), "<p>Before.</p>" + tb.html() + "<p>After.</p>",
                          [{"op": "select2", "a": a, "b": b2}, {"op": "btn", "b": op, "grid": ea, "alt": eb, "gone": ea is None}],
                          klass_grid="judge", note="a selection across cells: acting at its start or its end is judgement", extra={"start_grid": g}))
    for op in ["Row below", "Delete row", "Delete column", "Delete table"]:
        tb = plain(2, 2)
        g = tb.grid()
        cases.append(case("sel/outside_in/%s" % op.replace(" ", "_"), "<p>Before words.</p>" + tb.html() + "<p>After.</p>",
                          [{"op": "select_out", "a": "Before words.", "b": "t0"}, {"op": "btn", "b": op, "grid": "any", "alt": None, "gone": None}],
                          klass_grid="judge", note="a selection from a paragraph into a cell: the paragraph must not change", extra={"start_grid": g}))
        cases.append(case("sel/inside_out/%s" % op.replace(" ", "_"), "<p>Before.</p>" + tb.html() + "<p>After words.</p>",
                          [{"op": "select_out", "a": "t3", "b": "After words."}, {"op": "btn", "b": op, "grid": "any", "alt": None, "gone": None}],
                          klass_grid="judge", note="a selection from a cell into the paragraph after: the paragraph must not change", extra={"start_grid": g}))

    # O: aimed at the code once it was read (added after the first run): row groups whose spans the browser
    # clamps at the group's end; tfoot written before tbody; neighbours that are bare text, a bare picture, a
    # line break, a span, a comment; cells whose inner HTML an editing command may rewrite
    def g_tf():
        t = TB("t")
        t.group("tbody", [[X(rs="5"), X()], [X()], [X()]])
        t.group("tfoot", [[X(), X(content="{T} sum")]])
        return t
    def g_th3():
        t = TB("t")
        t.group("thead", [[X(tag="th", rs="3"), X(tag="th")], [X(tag="th")]])
        t.group("tbody", [[X(), X()], [X(), X()]])
        return t
    def g_rs0():
        t = TB("t")
        t.group("tbody", [[X(rs="0"), X()], [X()]])
        t.group("tfoot", [[X(), X()]])
        return t
    def g_two_tbody():
        t = TB("t")
        t.group("tbody", [[X(), X(rs="2")], [X()]])
        t.group("tbody", [[X(), X()], [X(), X()]])
        return t
    for gname, mk in [("rs_past_tbody_tfoot", g_tf), ("th_rs3_thead2", g_th3), ("rs0_tbody_tfoot", g_rs0), ("two_tbody", g_two_tbody)]:
        for cellid in mk().ids():
            for op in OPS:
                cases.append(single("groups2/%s/%s/%s" % (gname, cellid, op.replace(" ", "_")), mk(), op, cellid,
                                    note="a rowspan is clamped at its row group's end (Chromium); a span must not cross groups"))
    # tfoot before tbody in the source (HTML 4's order); the browser draws it last
    tf_first = ('<table><thead><tr><th>[t0] H1</th><th>[t1] H2</th></tr></thead><tfoot><tr><td>[t6] F1</td><td>[t7] F2</td></tr></tfoot>'
                '<tbody><tr><td>[t2]</td><td>[t3]</td></tr><tr><td>[t4]</td><td>[t5]</td></tr></tbody></table>')
    tg = [["t0", "t1"], ["t2", "t3"], ["t4", "t5"], ["t6", "t7"]]
    for cellid in ["t0", "t3", "t6"]:
        for op in OPS:
            exp = apply(tg, op, cellid)
            cases.append(case("groups2/tfoot_first/%s/%s" % (cellid, op.replace(" ", "_")), "<p>B</p>" + tf_first + "<p>A</p>",
                              [{"op": "caret", "m": cellid}, {"op": "btn", "b": op, "grid": exp, "alt": None, "gone": exp is None}],
                              extra={"start_grid": tg}))
    NB2 = {"bare_text": "Bare words after", "bare_img": '<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="b">',
           "br": "<br>", "span": '<span style="color: blue">a span</span>', "comment_only": "<!-- only a comment -->",
           "comment_p": "<!-- c1 --><p>x</p><!-- c2 -->", "ws_p": "\n\n<p>after a newline</p>\n",
           "nbsp_text": "&nbsp;", "pre": "<pre>  two  spaces\n  and a line</pre>", "h1_style": '<h1 style="text-align: center">Centred</h1>',
           "font": '<p><font color="#ff0000" face="Arial">old font</font></p>', "b_i": "<p><b>bold</b> <i>it</i> &lt;tag&gt;</p>"}
    k = 0
    for kind, nb in NB2.items():
        for op in ALL_OPS:
            k += 1
            if op in ("Delete row", "Column left") and k % 2:
                continue
            tb = plain(2, 2)
            cases.append(single("nb2/%s/%s" % (kind, op.replace(" ", "_")), tb, op, "t2", before="<p>Before.</p>", after=nb))
        tb = plain(2, 2)
        cases.append(single("nb2/%s/before_and_after/Row_below" % kind, tb, "Row below", "t0", before=nb, after=nb))
    CELLS2 = ["{T}   three   spaces\n and a newline", "<!-- note -->{T} after a comment", '{T}<a id="anchor9"></a><span class="x"></span> empty inline',
              "{T} &lt;b&gt; &amp; &quot;q&quot; &#169;", "<pre>{T}\n  kept  spaces</pre>", '<p style="margin: 0; text-align: right">{T} styled p</p>',
              '<span style="font-size: 18pt; color: rgb(200, 0, 0)">{T} big red</span>', "{T}<br><br>", '<div>{T} a div</div><div>two</div>']
    def cells2():
        return TB("t").group("tbody", [[X(content=CELLS2[0]), X(content=CELLS2[1]), X(content=CELLS2[2])],
                                       [X(content=CELLS2[3]), X(content=CELLS2[4]), X(content=CELLS2[5])],
                                       [X(content=CELLS2[6]), X(content=CELLS2[7]), X(content=CELLS2[8])]])
    for cellid in ["t0", "t4", "t8"]:
        for op in OPS:
            cases.append(single("cells2/%s/%s" % (cellid, op.replace(" ", "_")), cells2(), op, cellid))
    # rows with attributes; a table in a heading-styled context
    rowattr = ('<table><tbody><tr class="odd" style="background: #eee"><td>[t0]</td><td>[t1]</td></tr>'
               '<tr class="even" id="r2"><td>[t2]</td><td>[t3]</td></tr></tbody></table>')
    for op in OPS:
        g0 = [["t0", "t1"], ["t2", "t3"]]
        exp = apply(g0, op, "t0")
        cases.append(case("rowattrs/%s" % op.replace(" ", "_"), "<p>B</p>" + rowattr + "<p>A</p>",
                          [{"op": "caret", "m": "t0"}, {"op": "btn", "b": op, "grid": exp, "alt": None, "gone": exp is None}],
                          extra={"start_grid": g0, "row_attrs": True}))
    return cases


if __name__ == "__main__":
    cs = gen()
    ids = [c["id"] for c in cs]
    assert len(ids) == len(set(ids)), [i for i in ids if ids.count(i) > 1]
    with open(os.path.join(HERE, "cases.json"), "w") as f:
        json.dump(cs, f, indent=1)
    print(len(cs), "cases")
