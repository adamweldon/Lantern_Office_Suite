import json, os
OUT = "/home/claude/lantern_office_suite/tests/fixtures/review_1262_writer/contents.json"
PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
NONE = "No headings yet"
D = "<h1>Report</h1><p>Intro words.</p><h2>Background</h2><p>b words</p><h3>Detail</h3><p>c words</p><h2>Method</h2><p>d words</p>"
cases = []


def add(cid, html, steps, checks, cls="must", note=""):
    cases.append({"id": cid, "html": html, "steps": steps, "checks": checks, "class": cls, "note": note})


def at(words, start=False):
    return {"caret": {"text": words, "at": "start" if start else "end"}}


PRESS = {"press": True}
STD = {"lists": 1, "outline": "auto", "linked": True, "unique": True}


def std(**k):
    d = dict(STD)
    d.update(k)
    return d


# no headings
add("none-p", "<p>No headings here.</p>", [at("No headings"), PRESS], {"none": True})
add("none-h456", "<h4>Four</h4><p>x</p><h5>Five</h5><h6>Six</h6>", [at("x"), PRESS], {"none": True}, note="H4-H6 are not in the list")
add("none-empty-headings", "<h1><br></h1><p>x</p><h2> </h2>", [at("x"), PRESS], {"none": True}, cls="judgement", note="empty headings: nothing to list")
add("none-empty-doc", "<p><br></p>", [{"caret": {"css": ["p", 0]}}, PRESS], {"none": True})
# basic insert, rest unchanged, and taps
add("basic-insert", D, [at("Intro words."), PRESS], std(rest=True, taps=True, say="Contents added: 4 headings.",
    order="h1 p p.lp-toc-title ul.lp-toc h2 p h3 p h2 p", outline="Report[Background[Detail],Method]"))
add("basic-h4-ignored", D + "<h4>Small</h4><p>e</p>", [at("Intro words."), PRESS], std(rest=True, outline="Report[Background[Detail],Method]"))
add("empty-heading-among", D + "<h2><br></h2><p>e</p>", [at("Intro words."), PRESS], std(rest=True), cls="judgement", note="an empty heading left out")
long = "Long " + "word " * 120
add("long-heading", "<h1>%s</h1><p>x</p><h2>Short</h2>" % long, [at("x"), PRESS], std(rest=True, taps=True))
add("bold-in-heading", "<h1>Top</h1><p>x</p><h2>The <b>main</b> part</h2><p>y</p>", [at("x"), PRESS], std(rest=True, outline="Top[The main part]"))
add("link-in-heading", '<h1>Top</h1><p>x</p><h2>See <a href="https://example.org/">the site</a> now</h2>', [at("x"), PRESS], std(rest=True, outline="Top[See the site now]", taps=True))
add("pic-and-text-heading", '<h1>Top</h1><p>x</p><h2><img src="%s" alt="p"> Pump</h2>' % PNG, [at("x"), PRESS], std(rest=True, outline="Top[Pump]"))
add("pic-only-heading", '<h1>Top</h1><p>x</p><h2><img src="%s" alt="p"></h2><h2>After</h2>' % PNG, [at("x"), PRESS], std(rest=True, outline="Top[After]"), cls="judgement", note="a heading of a picture only has no words to list")
add("escape-quotes", '<h1>He said "hi" &amp; left</h1><p>x</p>', [at("x"), PRESS], std(outline='He said "hi" & left', taps=True))
add("nbsp-spaces", "<h1>  Two&nbsp;&nbsp;spaces  </h1><p>x</p>", [at("x"), PRESS], std(), cls="judgement", note="nbsp read as a space")
add("dup-texts", "<h1>Guide</h1><p>x</p><h2>Notes</h2><p>a</p><h2>Notes</h2><p>b</p><h3>Notes</h3>", [at("x"), PRESS], std(rest=True, taps=True, outline="Guide[Notes,Notes[Notes]]"))
# existing ids
add("ids-valid-kept", '<h1 id="top">Top</h1><p>x</p><h2 id="parts">Parts</h2><h2 id="tools-2">Tools</h2>', [at("x"), PRESS], std(keep_ids={"top": "Top", "parts": "Parts", "tools-2": "Tools"}, taps=True))
add("ids-duplicate", '<h1>Top</h1><p>x</p><h2 id="x">A</h2><h2 id="x">B</h2>', [at("x"), PRESS], std(keep_ids={"x": "A"}, taps=True))
add("ids-numeric", '<h1 id="1">One</h1><p>x</p><h2 id="2">Two</h2>', [at("x"), PRESS], std(keep_ids={"1": "One", "2": "Two"}), cls="judgement", note="a numeric id is valid HTML5; renaming it breaks a link written to it")
add("ids-spaces", '<h1 id="my part">One</h1><p>x</p>', [at("x"), PRESS], std(), cls="must", note="an id with a space cannot be linked: renamed is right")
add("ids-used-by-p-before", '<p id="intro">para</p><h1 id="intro">Intro</h1><p>x</p><h2>Next</h2>', [at("x"), PRESS], std(taps=True), note="the heading's id is the paragraph's too, and the paragraph comes first")
add("ids-used-by-p-after", '<h1 id="intro">Intro</h1><p>x</p><h2>Next</h2><p id="intro">para</p>', [at("x"), PRESS], std(taps=True), cls="judgement", note="heading first: its link works, the id is still doubled")
add("ids-used-by-span", '<h1>T</h1><p>See <span id="method">here</span></p><h2 id="method">Method</h2>', [at("here"), PRESS], std(taps=True))
add("ids-app-element", '<h1 id="wr-contents-say">Clash</h1><p>x</p>', [at("x"), PRESS], std(taps=True))
add("ids-lp-existing", '<h1 id="lp-h-7">Seven</h1><p>x</p><h2>Other</h2>', [at("x"), PRESS], std(keep_ids={"lp-h-7": "Seven"}))
# headings in other blocks
add("in-table-cell", "<h1>Top</h1><p>x</p><table><tbody><tr><td><h2>In cell</h2></td><td>v</td></tr></tbody></table><h2>Out</h2>", [at("x"), PRESS], std(rest=True, taps=True, outline="Top[In cell,Out]"))
add("in-list-item", "<h1>Top</h1><p>x</p><ul><li><h3>In item</h3></li><li>plain</li></ul><h2>Out</h2>", [at("x"), PRESS], std(rest=True, outline="Top[In item,Out]"))
add("in-blockquote", "<h1>Top</h1><p>x</p><blockquote><h2>Quoted</h2><p>q</p></blockquote>", [at("x"), PRESS], std(rest=True, taps=True, outline="Top[Quoted]"))
add("heading-says-contents", "<h1>Contents</h1><p><br></p><h2>Part A</h2><p>a</p><h2>Part B</h2>", [{"caret": {"css": ["p", 0]}}, PRESS], std(), cls="judgement", note="a heading saying Contents: listed, and the list's own Contents title under it")
# lists the person wrote
PL = '<ul><li><a href="https://example.org/">Example site</a></li><li><a href="#a">see A</a></li></ul>'
add("person-links-list", '<h1 id="a">A</h1><p>x</p>' + PL + "<h2>B</h2>", [at("x"), PRESS, PRESS], std(preserve=[PL]), note="a person's list of links is not the contents list")
PL2 = '<p>Contents</p><ul><li><a href="#a">A</a></li><li><a href="#b">B</a></li></ul>'
add("person-contents-list", PL2 + '<h1 id="a">A</h1><p>x</p><h2 id="b">B</h2><h2 id="c">C</h2>', [at("x"), PRESS], {"preserve": [PL2], "unique": True}, cls="judgement",
    note="a list the person wrote and called Contents: left alone (a new list added) or adopted; never its text lost silently")
PL3 = '<ul><li>Key: see <a href="#lp-h-3">Detail</a> first</li></ul>'
add("person-list-lp-links-import", D, [at("Intro words."), PRESS, {"js": "var u=document.createElement('div'); u.innerHTML='" + PL3.replace("'", "\\'") + "'; __wt.page().insertBefore(u.firstChild, __wt.page().firstChild);"},
    {"save": True}, {"import": True}, at("d words"), PRESS], std(find="title", preserve=[PL3]),
    note="after import, the person's list above the contents (one link to #lp-h-3) must not be taken for the contents list")
add("person-list-lp-links", D, [at("Intro words."), PRESS, {"js": "var u=document.createElement('div'); u.innerHTML='" + PL3.replace("'", "\\'") + "'; __wt.page().insertBefore(u.firstChild, __wt.page().firstChild);"},
    at("d words"), PRESS], std(preserve=[PL3]))
OLD = '<p class="lp-toc-title"><b>Contents</b></p><ul class="lp-toc"><li><a href="#lp-h-1">Old A</a></li></ul>'
add("two-old-lists", OLD + '<h1 id="lp-h-1">A</h1><p>x</p>' + OLD.replace("Old A", "Old B") + '<h2 id="lp-h-2">B</h2>', [at("x"), PRESS], std(all_lists_current=True), cls="judgement",
    note="two contents lists already there: one brought up to date, the other left stale?")
add("old-list-stale", OLD + '<h1 id="lp-h-1">A</h1><p>x</p><h2>B</h2>', [at("x"), PRESS], std(outline="A[B]", say="Contents brought up to date: 2 headings.", taps=True))
add("old-list-no-title", '<ul class="lp-toc"><li><a href="#lp-h-1">Old</a></li></ul><h1 id="lp-h-1">A</h1><p>x</p>', [at("x"), PRESS], std(outline="A"), cls="judgement",
    note="the person took the title out: not putting it back is defensible (class set after the first run, which showed it is not put back)")
# where the caret is
add("caret-in-heading", D, [at("Background"), PRESS], std(order="h1 p h2 p.lp-toc-title ul.lp-toc p h3 p h2 p", rest=True))
add("caret-in-first-h1", D, [at("Report"), PRESS], std(order="h1 p.lp-toc-title ul.lp-toc p h2 p h3 p h2 p", rest=True))
add("caret-start-of-doc", D, [at("Report", True), PRESS], std(rest=True), cls="judgement", note="at the very start: before or after the title heading")
add("caret-end-of-doc", D, [at("d words"), PRESS], std(order="h1 p h2 p h3 p h2 p p.lp-toc-title ul.lp-toc", rest=True))
add("caret-none-starts-p", "<p>Intro first.</p><h1>A</h1><h2>B</h2>", [{"caret": {"none": True}}, PRESS], std(rest=True), cls="judgement", note="no caret, document starts with a paragraph: at the top")
add("caret-none-starts-h1", D, [{"caret": {"none": True}}, PRESS], std(rest=True, order="h1 p.lp-toc-title ul.lp-toc p h2 p h3 p h2 p"))
add("caret-in-empty-p", "<h1>T</h1><p><br></p><h2>P</h2>", [{"caret": {"css": ["p", 0]}}, PRESS], std(order="h1 p.lp-toc-title ul.lp-toc h2"))
TB = "<table><tbody><tr><td>cell one</td><td>cell two</td></tr></tbody></table>"
add("caret-in-cell-mid", D + TB, [at("cell two"), PRESS, PRESS], std(preserve=[TB]), note="pressed twice: still one list, the table as it was")
add("caret-in-cell-doc-starts-table", TB + D, [at("cell two"), PRESS, PRESS], std(preserve=[TB]), note="document starting with a table, caret in its second cell")
add("caret-none-doc-starts-table", TB + D, [{"caret": {"none": True}}, PRESS, PRESS], std(preserve=[TB]))
UL = "<ul><li>first item</li><li>second item</li></ul>"
add("caret-in-list-mid", D + UL, [at("second item"), PRESS, PRESS], std(preserve=[UL]))
add("caret-in-list-doc-starts-list", UL + D, [at("second item"), PRESS, PRESS], std(preserve=[UL]), note="document starting with a list, caret in its second item")
BQ = "<blockquote><p>quoted words</p></blockquote>"
add("caret-in-quote-doc-starts-quote", BQ + D, [at("quoted words"), PRESS, PRESS], std(preserve=[BQ]))
add("caret-in-quote-mid", D + BQ, [at("quoted words"), PRESS, PRESS], std(preserve=[BQ]))
PRE = "<pre>code line</pre>"
add("caret-in-pre-doc-starts-pre", PRE + D, [at("code line"), PRESS, PRESS], std(preserve=[PRE]))
add("caret-in-toc", D, [at("Intro words."), PRESS, {"caret": {"css": ["ul.lp-toc a", 1]}}, PRESS], std(order="h1 p p.lp-toc-title ul.lp-toc h2 p h3 p h2 p", say="Contents brought up to date: 4 headings."))
add("caret-in-toc-title", D, [at("Intro words."), PRESS, {"caret": {"css": ["p.lp-toc-title", 0]}}, PRESS], std(order="h1 p p.lp-toc-title ul.lp-toc h2 p h3 p h2 p"))
# changes between presses
MUT = {
    "add": "var h=document.createElement('h2'); h.textContent='Results'; __wt.page().appendChild(h);",
    "add-top": "var h=document.createElement('h1'); h.textContent='Preface'; __wt.page().insertBefore(h, __wt.page().firstChild);",
    "remove": "var h=__wt.page().querySelectorAll('h3')[0]; h.parentNode.removeChild(h);",
    "rename": "__wt.page().querySelectorAll('h2')[1].textContent='Methods used';",
    "reorder": "var pe=__wt.page(), hs=pe.querySelectorAll('h2'); pe.insertBefore(hs[1], hs[0]);",
    "level": "var h=__wt.page().querySelectorAll('h2')[1], n=document.createElement('h3'); n.id=h.id; n.textContent=h.textContent; h.parentNode.replaceChild(n,h);",
    "split": "var hs=__wt.page().querySelectorAll('h2'), h=document.createElement('h2'); h.id=hs[0].id; h.textContent='Background two'; hs[0].parentNode.insertBefore(h, hs[0].nextSibling);",
    "remove-all": "Array.prototype.slice.call(__wt.page().querySelectorAll('h1,h2,h3')).forEach(function(h){var p=document.createElement('p'); p.textContent=h.textContent; h.parentNode.replaceChild(p,h);});",
}
for name, js in MUT.items():
    if name == "remove-all":
        add("change-" + name, D, [at("Intro words."), PRESS, {"js": js}, at("d words"), PRESS], {"say": NONE}, cls="judgement", note="every heading gone: the old list stays as it was, and it says no headings")
        continue
    add("change-" + name, D, [at("Intro words."), PRESS, {"js": js}, at("d words"), PRESS], std(stable=name not in ("level",), taps=True, say="brought up to date"))
    add("change-%s-after-reopen" % name, D, [at("Intro words."), PRESS, {"save": True}, {"js": js}, at("d words"), PRESS], std(stable=name not in ("level",)))
add("change-level-id-kept", D, [at("Intro words."), PRESS, {"js": MUT["level"]}, at("d words"), PRESS], std(stable=True, outline="Report[Background[Detail,Method]]"))
# level jumps
add("jump-h1-h3", "<h1>A</h1><p>x</p><h3>B</h3><h2>C</h2>", [at("x"), PRESS], std(outline="A[B,C]"))
add("jump-h1-h3-h3", "<h1>A</h1><p>x</p><h3>B</h3><h3>C</h3><h2>D</h2><h3>E</h3>", [at("x"), PRESS], std(outline="A[B,C,D[E]]"),
    note="two H3 under an H1 with no H2 between are siblings")
add("jump-h3-h3-first", "<h3>A</h3><h3>B</h3><p>x</p><h1>C</h1>", [at("x"), PRESS], std(outline="A,B,C"))
add("jump-h2-h3-h1", "<h2>A</h2><h3>B</h3><p>x</p><h1>C</h1><h3>D</h3>", [at("x"), PRESS], std(outline="A[B],C[D]"))
add("jump-h3-h2-h1", "<h3>A</h3><h2>B</h2><h1>C</h1><p>x</p>", [at("x"), PRESS], std(outline="A,B,C"))
add("jump-h1-h3-h3-h3", "<h1>A</h1><h3>B</h3><h3>C</h3><h3>D</h3><p>x</p>", [at("x"), PRESS], std(outline="A[B,C,D]"))
add("jump-h2-only", "<h2>A</h2><h2>B</h2><p>x</p>", [at("x"), PRESS], std(outline="A,B"))
add("jump-deep", "<h1>A</h1><h2>B</h2><h3>C</h3><h1>D</h1><h3>E</h3><h3>F</h3><p>x</p>", [at("x"), PRESS], std(outline="A[B[C]],D[E,F]"))
# save, reopen, export and import
add("reopen-press", D, [at("Intro words."), PRESS, {"save": True}, at("d words"), PRESS], std(stable=True, taps=True, say="brought up to date"))
add("import-press", D, [at("Intro words."), PRESS, {"save": True}, {"import": True}, at("d words"), PRESS], std(find="title"))
add("import-add-press", D, [at("Intro words."), PRESS, {"save": True}, {"import": True}, {"js": MUT["add"]}, at("d words"), PRESS], std(find="title"))
add("import-own-ids", '<h1 id="report">Report</h1><p>Intro words.</p><h2 id="background">Background</h2><p>b</p><h2 id="method">Method</h2>',
    [at("Intro words."), PRESS, {"save": True}, {"import": True}, at("b"), PRESS], std(find="title"), note="headings that had ids of their own, then Save .html and Import")
add("import-mixed-ids", '<h1>Report</h1><p>Intro words.</p><h2 id="background">Background</h2><p>b</p><h2>Method</h2>',
    [at("Intro words."), PRESS, {"save": True}, {"import": True}, at("b"), PRESS], std(find="title"))
add("import-twice", D, [at("Intro words."), PRESS, {"save": True}, {"import": True}, at("d words"), PRESS, {"save": True}, {"import": True}, at("d words"), PRESS], std(find="title"))
add("import-taps-after-press", D, [at("Intro words."), PRESS, {"save": True}, {"import": True}, at("d words"), PRESS], std(find="title", taps=True))
add("import-dup-ids-split", D, [at("Intro words."), PRESS, {"js": MUT["split"]}, {"save": True}, {"import": True}, at("d words"), PRESS], std(find="title"))
add("import-caret-none", D, [at("Intro words."), PRESS, {"save": True}, {"import": True}, {"caret": {"none": True}}, PRESS], std(find="title"))
add("import-renamed-heading", D, [at("Intro words."), PRESS, {"save": True}, {"import": True}, {"js": MUT["rename"]}, at("d words"), PRESS], std(find="title"))
# links written elsewhere keep working
LINK = "var hs=__wt.page().querySelectorAll('h2'), m=hs[hs.length-1], p=document.createElement('p'); p.innerHTML='See <a href=\"#'+m.id+'\">the method</a>.'; __wt.page().appendChild(p);"
add("bodylink-add-top", D, [at("Intro words."), PRESS, {"js": LINK}, {"js": MUT["add-top"]}, at("d words"), PRESS], std(body_link="Method", stable=True))
add("bodylink-remove", D, [at("Intro words."), PRESS, {"js": LINK}, {"js": MUT["remove"]}, at("d words"), PRESS], std(body_link="Method"))
add("bodylink-reopen", D, [at("Intro words."), PRESS, {"js": LINK}, {"save": True}, {"js": MUT["add-top"]}, at("d words"), PRESS], std(body_link="Method"))
add("bodylink-import", D, [at("Intro words."), PRESS, {"js": LINK}, {"save": True}, {"import": True}, at("d words"), PRESS], std(find="title", body_link="Method"))
add("bodylink-import-add-top", D, [at("Intro words."), PRESS, {"js": LINK}, {"save": True}, {"import": True}, {"js": MUT["add-top"]}, at("d words"), PRESS], std(find="title", body_link="Method"),
    cls="judgement", note="Import drops the ids; a heading added before the next press: the old link's number goes to another heading")
add("reuse-removed-id", D, [at("Intro words."), PRESS, {"js": "var hs=__wt.page().querySelectorAll('h2'), m=hs[hs.length-1]; window.__oldid=m.id; m.parentNode.removeChild(m); var p=document.createElement('p'); p.innerHTML='See <a href=\"#'+window.__oldid+'\">old</a>.'; __wt.page().appendChild(p);"},
    at("d words"), PRESS, {"js": MUT["add"]}, at("d words"), PRESS], std(dead_link_not_reused=True), cls="judgement", note="a removed heading's id given to a new heading: a link to the old one now lands elsewhere")
# undo
add("undo-insert", D, [at("Intro words."), {"snap": "pre"}, PRESS, {"undo": True}], {"undo_to": "pre"}, note="one Undo after the first press: the document as it was")
add("undo-insert-empty-p", "<h1>T</h1><p><br></p><h2>P</h2>", [{"caret": {"css": ["p", 0]}}, {"snap": "pre"}, PRESS, {"undo": True}], {"undo_to": "pre"})
add("undo-insert-heading-caret", D, [at("Background"), {"snap": "pre"}, PRESS, {"undo": True}], {"undo_to": "pre"})
add("undo-update", D, [at("Intro words."), PRESS, {"js": MUT["add"]}, {"snap": "pre"}, at("d words"), PRESS, {"undo": True}], {"undo_to": "pre"})
add("undo-update-after-reopen", D, [at("Intro words."), PRESS, {"save": True}, {"js": MUT["rename"]}, {"snap": "pre"}, at("d words"), PRESS, {"undo": True}], {"undo_to": "pre"})
# taps on more documents
add("taps-nested", "<h1>A</h1><p>x</p><h2>B</h2><h3>C</h3><h3>D</h3><h2>E</h2><h1>F</h1><h2>G</h2>", [at("x"), PRESS], std(taps=True, rest=True))
add("taps-in-cells", "<h1>T</h1><p>x</p><table><tbody><tr><td><h2>Left</h2></td><td><h3>Right</h3></td></tr></tbody></table>", [at("x"), PRESS], std(taps=True))
add("taps-after-reopen", D, [at("Intro words."), PRESS, {"save": True}], std(taps=True))
add("taps-dups", "<h1>A</h1><p>x</p><h2>Same</h2><p>1</p><h2>Same</h2><p>2</p>", [at("x"), PRESS], std(taps=True))
# a few more shapes
add("single-heading", "<h2>Only</h2><p>x</p>", [at("x"), PRESS], std(outline="Only", say="Contents added: 1 headings."), cls="judgement", note="1 headings (grammar)")
add("many-headings", "".join("<h2>Part %d</h2><p>t%d</p>" % (i, i) for i in range(40)), [at("t0"), PRESS], std(rest=True))
add("heading-br-inside", "<h1>Line one<br>line two</h1><p>x</p>", [at("x"), PRESS], std(), cls="judgement", note="a break inside a heading: its words run together")
add("heading-italic-br", "<h1><i>Italic</i> title<br></h1><p>x</p>", [at("x"), PRESS], std(outline="Italic title"))
add("h1-in-cell-first", "<table><tbody><tr><td><h1>Cell head</h1></td></tr></tbody></table><p>x</p><h2>Next</h2>", [at("x"), PRESS, PRESS], std(preserve=[]))
add("press-twice-same", D, [at("Intro words."), PRESS, PRESS], std(rest=True, say="brought up to date"))
add("press-thrice-moving-caret", D, [at("Intro words."), PRESS, at("b words"), PRESS, at("d words"), PRESS], std(order="h1 p p.lp-toc-title ul.lp-toc h2 p h3 p h2 p"))
add("toc-moved-by-person", D, [at("Intro words."), PRESS, {"js": "var pe=__wt.page(), t=pe.querySelector('p.lp-toc-title'), u=pe.querySelector('ul.lp-toc'); pe.appendChild(t); pe.appendChild(u);"}, at("Intro words."), PRESS],
    std(order="h1 p h2 p h3 p h2 p p.lp-toc-title ul.lp-toc"))
add("toc-class-lost-lp-links", '<p>Contents</p><ul><li><a href="#lp-h-1">A</a></li></ul><h1 id="lp-h-1">A</h1><p>x</p><h2>B</h2>', [at("x"), PRESS], std(find="title", outline="A[B]"))
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(cases, open(OUT, "w"), indent=1)
print(len(cases), "cases;", sum(1 for c in cases if c["class"] == "must"), "must")
