# gen_cases.py -- second reviewer's cases for WRITER_CONTENTS (1.24.62 candidate). Writes cases.json beside it.
# Written before any run and before the module was read (batch 1); batch 2 (ids "z-...") was added after the
# module was read, aimed at its code. Each case: id, doc (the Writer document's HTML), steps, note.
# Steps: ["caret", css, i, atEnd] ["caretText", words, k] ["nocaret"] ["select", words] ["selectAcross", a, b]
#   ["press"] ["edit", js body of function(pe)] ["type", text] ["key", key] ["undo"] ["save"] ["export"]
#   ["snap", name] ["mark", js body of function(pe) returning the element expected to be THE list] ["tap", text, nth]
#   ["scroll", where] ["js", body] ["timepress"] ["check", {...}, class, why]
# A check step's class (WRONG or JUDGEMENT) is what a difference there is; WRONG checks are must-hold.
# Check keys: lists (count of THE list: class lp-toc or marked), outline, linked (true: k-th link -> k-th heading
#   with its words; "loose": every link -> a heading with its words), unique (heading ids each once, none wr-),
#   same (the document outside the list, its title, the gaps and heading ids, as at the last base), say (regex),
#   golinks (every person's "goN:Words" link lands on the N-th heading with those words), near (THE list a direct
#   child of the page, next to the block the caret was in: [data-r2-c]), top (direct child of the page),
#   full (whole page html equals a snap), js [body, expected], titles (count of p.lp-toc-title).
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
BASE = ('<h1>Report</h1><p data-r2-c="1">Intro words.</p><h2>Background</h2><p>Bee text.</p>'
        '<h3>Detail</h3><p>Cee text.</p><h2>Method</h2><p>Dee text.</p>')
BASE_OUT = "Report[Background[Detail],Method]"
OK = {"lists": 1, "linked": True, "unique": True, "same": True}
cases = []


def case(cid, doc, steps, note):
    cases.append({"id": cid, "doc": doc, "steps": steps, "note": note})


def chk(d, cls="WRONG", why=""):
    return ["check", d, cls, why]


def ok(**more):
    d = dict(OK)
    d.update(more)
    return d


P = ["press"]

# ---------------- P: where it goes (never inside a list, quote or cell) ----------------
case("p01-end-of-para", BASE, [["caret", "p", 0, True], P, chk(ok(near=True, outline=BASE_OUT, say="^Contents added: 4 headings\\.$"))],
     "caret at the end of a paragraph: list next to it, nested, said")
case("p02-start-of-para", BASE, [["caret", "p", 0, False], P, chk(ok(near=True, outline=BASE_OUT))], "caret at a paragraph's start")
case("p03-mid-para", BASE, [["caretText", "words", 0], P, chk(ok(near=True, outline=BASE_OUT))], "caret in the middle of a paragraph: the paragraph not split")
case("p04-in-h1", BASE.replace('<p data-r2-c="1">', "<p>").replace("<h1>", '<h1 data-r2-c="1">'), [["caret", "h1", 0, True], P, chk(ok(near=True, outline=BASE_OUT))], "caret in the H1")
case("p05-in-h2", BASE.replace('<p data-r2-c="1">', "<p>").replace("<h2>Background", '<h2 data-r2-c="1">Background'), [["caret", "h2", 0, True], P, chk(ok(near=True, outline=BASE_OUT))], "caret in an H2")
case("p06-last-block", BASE.replace('<p data-r2-c="1">', "<p>").replace("<p>Dee", '<p data-r2-c="1">Dee'), [["caret", "p", 3, True], P, chk(ok(near=True, outline=BASE_OUT))], "caret in the last paragraph")
L = '<ul data-r2-c="1"><li>one</li><li>two</li></ul>'
case("p07-in-li", "<h1>T</h1>" + L + "<h2>U</h2><p>x</p>", [["caret", "li", 1, True], P, chk(ok(near=True, outline="T[U]"))], "caret in a list item: never inside the list")
case("p08-nested-li", '<h1>T</h1><ul data-r2-c="1"><li>a<ul><li>inner</li></ul></li></ul><h2>U</h2>', [["caret", "li li", 0, True], P, chk(ok(near=True, outline="T[U]"))], "caret in a nested list item")
case("p09-in-quote", '<h1>T</h1><blockquote data-r2-c="1"><p>quoted</p></blockquote><h2>U</h2>', [["caret", "blockquote p", 0, True], P, chk(ok(near=True, outline="T[U]"))], "caret in a quote")
case("p10-in-td", '<h1>T</h1><table data-r2-c="1"><tbody><tr><td>c1</td><td>c2</td></tr></tbody></table><h2>U</h2>', [["caret", "td", 1, True], P, chk(ok(near=True, outline="T[U]"))], "caret in a table cell")
case("p11-in-ol-li", '<h1>T</h1><ol data-r2-c="1"><li>first</li><li>second</li></ol><h2>U</h2>', [["caret", "li", 0, False], P, chk(ok(near=True, outline="T[U]"))], "caret in a numbered list")
case("p12-in-pre", '<h1>T</h1><pre data-r2-c="1">code line</pre><h2>U</h2>', [["caret", "pre", 0, True], P, chk(ok(near=True, outline="T[U]"))], "caret in a code block")
case("p13-in-bold", '<h1>T</h1><p data-r2-c="1">a <b>bold</b> c</p><h2>U</h2>', [["caret", "b", 0, True], P, chk(ok(near=True, outline="T[U]"))], "caret inside bold words")
case("p14-in-div-p", '<h1>T</h1><div data-r2-c="1"><p>x</p></div><h2>U</h2>', [["caret", "div p", 0, True], P, chk(ok(near=True, outline="T[U]"))], "caret in a paragraph inside a div")
case("p15-no-caret", BASE, [["nocaret"], P, chk(ok(top=True, outline=BASE_OUT))], "no caret in the page")
case("p16-select-across", BASE, [["selectAcross", "Intro", "Bee"], P, chk(ok(top=True, outline=BASE_OUT))], "a selection across blocks: nothing of the person's deleted")
case("p17-select-word", BASE, [["select", "words"], P, chk(ok(near=True, outline=BASE_OUT))], "a word selected: the word stays")
case("p18-empty-para", "<h1>T</h1><h2>U</h2><p><br></p><p>x</p>", [["caret", "p", 0, False], P,
     chk({"lists": 1, "linked": True, "js": ["var k=Array.prototype.filter.call(pe.children,function(c){return c.className!=='lp-gap'}).map(function(c){return c.tagName+(c.className?'.'+c.className:'')}).join(' ');return k", "H1 H2 P.lp-toc-title UL.lp-toc P"]})],
     "caret in an empty paragraph: the list takes its place (as the acceptance test has it)")
case("p19-heading-in-quote", '<h1>T</h1><blockquote data-r2-c="1"><h2>Q</h2><p>q</p></blockquote><p>x</p>', [["caret", "blockquote p", 0, True], P, chk(ok(near=True)), chk({"outline": "T[Q]"}, "JUDGEMENT", "is a heading inside a quote listed?")], "a heading inside a quote, caret in the quote")
case("p20-td-list", '<h1>T</h1><table data-r2-c="1"><tbody><tr><td><ul><li>in cell</li></ul></td></tr></tbody></table><h2>U</h2>', [["caret", "td li", 0, True], P, chk(ok(near=True, outline="T[U]"))], "caret in a list inside a table cell")
case("p21-first-is-list", '<ul data-r2-c="1"><li>a</li></ul><h1>T</h1><h2>U</h2>', [["caret", "li", 0, True], P, chk(ok(near=True, outline="T[U]"))], "the document starts with a list, caret in it")
case("p22-picture-para", '<h1>T</h1><p data-r2-c="1"><img alt="pic" src="%s"></p><h2>U</h2>' % PNG, [["caret", "p", 0, True], P, chk(ok(near=True, outline="T[U]"))], "caret in a paragraph holding only a picture")
case("p23-caret-on-page", BASE.replace('<p data-r2-c="1">', "<p>"), [["js", "var pe=__wt.page();pe.focus();var r=document.createRange();r.setStart(pe,2);r.collapse(true);var s=getSelection();s.removeAllRanges();s.addRange(r);return true"], P, chk(ok(top=True, outline=BASE_OUT))], "caret set on the page element between two blocks")
case("p24-last-h3", '<p>x</p><h1>T</h1><h3 data-r2-c="1">Last</h3>', [["caret", "h3", 0, True], P, chk(ok(near=True, outline="T[Last]"))], "caret in a heading that is the last block")
case("p25-in-link", '<h1>T</h1><p data-r2-c="1">see <a href="http://example.org/">site</a> now</p><h2>U</h2>', [["caret", "p a", 0, True], P, chk(ok(near=True, outline="T[U]"))], "caret inside a link: the link not cut")

# ---------------- N: nesting by relative depth ----------------
NEST = [("n01", "1 3 3", "A[B,C]"), ("n02", "3 2 1", "A,B,C"), ("n03", "2 1 2", "A,B[C]"), ("n04", "1 2 3 1", "A[B[C]],D"),
        ("n05", "1 3 2", "A[B,C]"), ("n06", "2 3 1 3", "A[B],C[D]"), ("n07", "3", "A"), ("n08", "1 1 1", "A,B,C"),
        ("n09", "3 3 2 3", "A,B,C[D]"), ("n10", "1 2 3 2 3 3", "A[B[C],D[E,F]]"), ("n11", "1 4 2 5 6", "A[C]"),
        ("n12", "2 3 3 1 2 3", "A[B,C],D[E[F]]"), ("n13", "3 1 3", "A,B[C]"), ("n14", "1 3 2 3", "A[B,C[D]]"), ("n15", "2 1 3", "A,B[C]")]
for cid, lv, out in NEST:
    hs = "".join("<h%s>%s</h%s><p>t</p>" % (l, chr(65 + i), l) for i, l in enumerate(lv.split()))
    case(cid + "-levels-" + lv.replace(" ", ""), '<p data-r2-c="1">Start</p>' + hs, [["caret", "p", 0, True], P, chk(ok(near=True, outline=out))], "levels %s nest as %s" % (lv, out))

# ---------------- R: what is THE list (a person's own lists attacked from both sides) ----------------
RD = ('<h1>Alpha</h1><p data-r2-c="1">Lead.</p>%s<h2 id="beta">Beta</h2><p>b</p><h2 id="gamma">Gamma</h2><p>g</p>'
      '<h4 id="deep">Deep</h4><p id="para">para</p>')
RO = "Alpha[Beta,Gamma]"


def keep(cid, lst, note, cls="WRONG", where="before", pre=""):
    doc = RD % (pre + lst) if where == "before" else (RD % "") + pre + lst
    first = ok(outline=RO)
    if cls != "WRONG":
        del first["same"]
    case(cid, doc, [["caret", "p", 0, True], P, chk(first), chk({"same": True}, cls, "the person's list left as it was")], note)


def adopt(cid, lst, note, cls="JUDGEMENT", pre="", mark="pe.querySelector('[data-r2-mine]')"):
    lst = lst.replace("<ul>", '<ul data-r2-mine="1">', 1).replace("<ol>", '<ol data-r2-mine="1">', 1)
    case(cid, RD % (pre + lst), [["caret", "p", 0, True], ["mark", "return " + mark], P,
         chk({"lists": 1, "outline": RO, "linked": True, "same": True, "js": ["return __r2.topLists(pe)", 1]}, cls, "the rule says this list IS the contents: updated in place, no second")], note)


A2 = '<li><a href="#beta">Beta</a></li><li><a href="#gamma">Gamma</a></li>'
keep("r01-trailing-words", '<ul><li><a href="#beta">Beta</a></li><li><a href="#gamma">Gamma</a> (see)</li></ul>', "every item a link to a heading but one has trailing words")
keep("r02-links-to-h4", '<ul><li><a href="#deep">Deep</a></li><li><a href="#beta">Beta</a></li></ul>', "links to an H4 and an H2: H4 is outside what Contents lists", "JUDGEMENT")
keep("r03-link-to-para", '<ul><li><a href="#para">Para</a></li><li><a href="#beta">Beta</a></li></ul>', "one link goes to a paragraph's id (not a heading, and something has it)")
adopt("r04-ids-nothing-has", '<ul><li><a href="#nowhere1">One</a></li><li><a href="#nowhere2">Two</a></li></ul>', "two links to ids nothing has: the rule adopts it (a person might resent)")
keep("r05-one-item-nothing", '<ul><li><a href="#nowhere">Gone</a></li></ul>', "one item, an id nothing has, no class, no title")
keep("r06-external", '<ul><li><a href="http://example.org/a">A</a></li><li><a href="http://example.org/b">B</a></li></ul>', "external links")
keep("r07-one-item-heading", '<ul><li><a href="#beta">Beta</a></li></ul>', "one item to a heading, no class, no Contents title")
adopt("r08-see-also", '<ul><li><a href="#beta">Beta</a></li><li><a href="#gamma">Gamma</a></li></ul>', "under a 'See also' paragraph, two links to headings: the rule adopts it", pre="<p>See also</p>")
keep("r09-numbered-steps", '<ol><li>Step 1: read <a href="#beta">Beta</a></li><li>Step 2: do <a href="#gamma">Gamma</a></li></ol>', "numbered steps each linking a section")
adopt("r10-ol-only-links", '<ol>' + A2 + '</ol>', "a numbered list of nothing but links to headings: adopted by the rule")
case("r11-qualifying-in-td", RD % ('<table><tbody><tr><td><ul data-r2-mine="1">' + A2 + '</ul></td></tr></tbody></table>'),
     [["caret", "p", 0, True], P, chk({"lists": 1, "outline": RO, "linked": True}), chk({"same": True, "top": True}, "JUDGEMENT", "a qualifying list in a table cell: left alone, and the new list outside it?")],
     "a qualifying list inside a table cell")
case("r12-qualifying-in-quote", RD % ('<blockquote><ul data-r2-mine="1">' + A2 + '</ul></blockquote>'),
     [["caret", "p", 0, True], P, chk({"lists": 1, "outline": RO, "linked": True}), chk({"same": True, "top": True}, "JUDGEMENT", "a qualifying list in a quote")],
     "a qualifying list inside a quote")
keep("r13-nested-plain", '<ul><li><a href="#beta">Beta</a><ul><li>plain words</li></ul></li><li><a href="#gamma">Gamma</a></li></ul>', "an item with a nested list of plain words")
keep("r14-empty-item", '<ul><li><a href="#beta">Beta</a></li><li><br></li><li><a href="#gamma">Gamma</a></li></ul>', "an empty item among links")
keep("r15-two-links-one-item", '<ul><li><a href="#beta">Beta</a> <a href="#gamma">Gamma</a></li><li><a href="#gamma">Gamma</a></li></ul>', "two links in one item")
keep("r16-bare-hash", '<ul><li><a href="#">Top</a></li><li><a href="#">Top</a></li></ul>', "links to '#' only", "JUDGEMENT")
adopt("r17-bold-in-links", '<ul><li><a href="#beta"><b>Beta</b></a></li><li><a href="#gamma"><b>Gamma</b></a></li></ul>', "links with bold inside to headings: adopted")
adopt("r18-other-link-words", '<ul><li><a href="#beta">Go to beta</a></li><li><a href="#gamma">Read gamma</a></li></ul>', "links to headings in the person's own words: adopted and their words replaced (a person might resent)")
keep("r19-trailing-dot", '<ul><li><a href="#beta">Beta</a>.</li><li><a href="#gamma">Gamma</a>.</li></ul>', "a full stop after each link")
keep("r20-mixed-external", '<ul><li><a href="#beta">Beta</a></li><li><a href="http://example.org/">Web</a></li></ul>', "a heading link and an external one")
keep("r21-contents-title-words", '<ul><li>Beta and more</li><li>Gamma</li></ul>', "a person's own 'Contents' paragraph over a list of words", pre="<p>Contents</p>")
adopt("r22-contents-title-one-link", '<ul><li><a href="#beta">Beta</a></li></ul>', "'Contents' paragraph over a one-item link list: adopted", pre="<p>Contents</p>")
case("r23-two-qualifying", RD % ('<ul class="lp-toc"><li><a href="#beta">Beta</a></li></ul><p>mid</p><ul>' + A2 + "</ul>"),
     [["caret", "p", 1, True], P, chk({"lists": 1, "outline": RO, "linked": True, "same": True}, "WRONG"),
      chk({"say": "(?i)(another|other|left|second)"}, "JUDGEMENT", "the status line says another was left (known)")],
     "two lists qualify: the first (with the class) updated, the other left and said")
case("r24-class-with-words", RD % '<ul class="lp-toc"><li>my words</li><li>more words</li></ul>',
     [["caret", "p", 0, True], P, chk({"js": ["var l=Array.prototype.filter.call(pe.querySelectorAll('ul'),function(u){return /my words/.test(u.textContent)})[0];return l?l.innerHTML:null", "<li>my words</li><li>more words</li>"]}, "WRONG", "a list with the class but words of the person's: never changed")],
     "a list carrying the class but holding plain words")
keep("r25-wr-hrefs", '<ul><li><a href="#wr-contents-say">S</a></li><li><a href="#wr-nothing">N</a></li></ul>', "links to wr- ids", "JUDGEMENT")
keep("r26-sub-plain", '<ul><li><a href="#beta">Beta</a><ul><li>notes</li></ul></li></ul>', "one item with a link and a nested plain item")
adopt("r27-p-in-li", '<ul><li><p><a href="#beta">Beta</a></p></li><li><p><a href="#gamma">Gamma</a></p></li></ul>', "links wrapped in paragraphs inside items")
keep("r29-plain-names", '<ul><li>Beta</li><li>Gamma</li></ul>', "the headings' names as plain words, no links")
keep("r30-file-hash", '<ul><li><a href="page.html#beta">Beta</a></li><li><a href="page.html#gamma">Gamma</a></li></ul>', "links to another file's #ids")
adopt("r31-case-diff-ids", '<ul><li><a href="#Beta">Beta</a></li><li><a href="#Gamma">Gamma</a></li></ul>', "links to #Beta #Gamma (no such ids: case differs): adopted by the rule")
adopt("r32-heading-and-nothing", '<ul><li><a href="#beta">Beta</a></li><li><a href="#zzz">Old part</a></li></ul>', "a heading link and a dead link: adopted by the rule")
case("r34-inside-person-list", RD % ('<ul><li>Things<ul data-r2-mine="1">' + A2 + '</ul></li></ul>'),
     [["caret", "p", 0, True], P, chk({"lists": 1, "outline": RO, "linked": True}), chk({"same": True, "top": True}, "JUDGEMENT", "a qualifying list nested in a person's list item")],
     "a qualifying list nested inside a person's list")
keep("r35-at-end", '<ul><li><a href="#beta">Beta</a> first</li><li><a href="#gamma">Gamma</a></li></ul>', "a near list at the end of the document", where="after")
keep("r36-see-also-words", '<ul><li><a href="#beta">Beta</a>, which explains it</li><li><a href="#gamma">Gamma</a></li></ul>', "'See also' over links with words", pre="<p>See also</p>")

# ---------------- H: what headings hold ----------------
def hcase(cid, hs, out, note, extra=None, outcls="WRONG", linked=True):
    steps = [["caret", "p", 0, True], P, chk({"lists": 1, "unique": True, "same": True, "near": True, "linked": linked})]
    if out is not None:
        steps.append(chk({"outline": out}, outcls))
    if extra:
        steps += extra
    case(cid, '<p data-r2-c="1">Start</p>' + hs, steps, note)


hcase("h01-identical", '<h2 id="i1">Intro</h2><p>a</p><h2 id="i2">Intro</h2><p>b</p><p><a href="#i1">go:Intro</a> <a href="#i2">go2:Intro</a></p>', "Intro,Intro", "two headings with the same words",
      [chk({"golinks": True}), ["tap", "Intro", 1], chk({"tapped": ["Intro", 1]})])
hcase("h02-empty", "<h1>A</h1><h2></h2><h2>B</h2>", "A[B]", "an empty heading", outcls="JUDGEMENT", linked="loose")
hcase("h03-br-only", "<h1>A</h1><h2><br></h2><h2>B</h2>", "A[B]", "a heading of only a line break", outcls="JUDGEMENT", linked="loose")
hcase("h04-whitespace", "<h1>A</h1><h2>   </h2><h2>B</h2>", "A[B]", "a heading of spaces", outcls="JUDGEMENT", linked="loose")
LONG = ("Long heading words " * 30)[:500].strip()
hcase("h05-500-chars", "<h1>%s</h1><h2>B</h2>" % LONG, LONG + "[B]", "a heading of 500 characters")
hcase("h06-markup", "<h1>A <b>bold</b> <i>it</i></h1><h2>B</h2>", "A bold it[B]", "a heading with bold and italic")
hcase("h07-picture-alt", '<h1><img alt="Logo" src="%s"> Title</h1><h2>B</h2>' % PNG, None, "a heading with a picture and its description",
      [chk({"js": ["var a=pe.querySelector('ul.lp-toc a');return a?a.textContent.trim():null", "Title"]}, "JUDGEMENT", "the line's words: Title (the picture's description left out?)")], linked="loose")
hcase("h08-link-in-heading", '<h1><a href="http://example.org/">Site</a> news</h1><h2>B</h2>', "Site news[B]", "a heading holding a link",
      [chk({"js": ["return pe.querySelectorAll('ul.lp-toc a a').length+'/'+Array.prototype.every.call(pe.querySelectorAll('ul.lp-toc li'),function(li){var n=0;for(var k=li.firstChild;k;k=k.nextSibling)if(k.nodeName==='A')n++;return n===1})", "0/true"]})])
hcase("h09-entities", "<h1>Fish &amp; chips &lt;script&gt;alert(1)&lt;/script&gt;</h1><h2>a&nbsp;b</h2>", None, "entities and an escaped script",
      [chk({"js": ["return pe.querySelectorAll('script').length+'|'+pe.querySelector('ul.lp-toc a').textContent", "0|Fish & chips <script>alert(1)</script>"]})], linked="loose")
hcase("h10-rtl", '<h1>\u05e9\u05dc\u05d5\u05dd</h1><h2 dir="rtl">\u0645\u0631\u062d\u0628\u0627</h2>', "\u05e9\u05dc\u05d5\u05dd[\u0645\u0631\u062d\u0628\u0627]", "right-to-left headings")
hcase("h11-br-inside", "<h1>One<br>Two</h1><h2>B</h2>", None, "a heading with a line break inside", [chk({"outline": "OneTwo[B]"}, "JUDGEMENT", "what the line says: 'OneTwo' or 'One Two'")], linked="loose")
hcase("h12-emoji", "<h1>Sun &#x1F600; day</h1>", "Sun \U0001F600 day", "a heading with a character beyond the basic plane")
hcase("h13-named-contents", "<h1>Contents</h1><h2>B</h2>", "Contents[B]", "a heading whose words are Contents")
hcase("h14-span-style", '<h1><span style="color:red">Red</span> head</h1>', "Red head", "a heading with a coloured span")
hcase("h15-code", "<h2>Use <code>ls -l</code></h2>", "Use ls -l", "a heading with code words")
hcase("h16-sup", "<h2>Note<sup>1</sup></h2>", "Note1", "a heading with a raised number")
hcase("h17-ten-same", "".join("<h2>Same</h2><p>%d</p>" % i for i in range(10)), ",".join(["Same"] * 10), "ten headings with the same words",
      [["tap", "Same", 7], chk({"tapped": ["Same", 7]})])

# ---------------- I: ids ----------------
def icase(cid, doc, more, note):
    case(cid, '<p data-r2-c="1">Start</p>' + doc, [["caret", "p", 0, True], P, chk({"lists": 1, "unique": True, "same": True, "linked": True})] + more, note)


icase("i01-dup-ids", '<h2 id="d">One</h2><h2 id="d">Two</h2><p><a href="#d">go:One</a></p>', [chk({"golinks": True}, "JUDGEMENT", "a link that landed on the first of two headings sharing an id")], "two headings share an id; a link went to the first")
icase("i02-id-is-a-name", '<h2 id="intro">Intro</h2><p>x <a name="intro">mark</a></p><h2>Other</h2><p><a href="#intro">go:Intro</a></p>', [chk({"golinks": True})], "a heading's id equals an anchor's name attribute: the heading keeps it, the link still lands on it")
icase("i03-anchor-after", '<h2 id="anc">Head</h2><p><a id="anc">mark</a></p><p><a href="#anc">link</a></p>', [chk({"js": ["return !!pe.querySelector('a#anc')", True]})], "an anchor shares the heading's id: the anchor keeps its id")
icase("i04-id-space", '<h2 id="my part">Mine</h2><h2>Other</h2><p><a href="#my%20part">go:Mine</a></p>', [chk({"golinks": True}, "JUDGEMENT", "an id with a space"), ["tap", "Mine", 1], chk({"tapped": ["Mine", 1]})], "an id with a space")
icase("i05-id-quote", '<h2 id="say&quot;hi">Quoted</h2><h2>Other</h2><p><a href="#say%22hi">go:Quoted</a></p>', [chk({"golinks": True}, "JUDGEMENT", "an id with a quote"), ["tap", "Quoted", 1], chk({"tapped": ["Quoted", 1]})], "an id with a double quote")
icase("i06-id-nonascii", '<h2 id="caf\u00e9">Cafe</h2><h2>Other</h2><p><a href="#caf\u00e9">go:Cafe</a></p>', [chk({"golinks": True}), ["tap", "Cafe", 1], chk({"tapped": ["Cafe", 1]})], "a non-ASCII id kept, its link lands")
icase("i07-lp-h-3-on-p", '<p id="lp-h-3">taken</p><h2>A</h2><h2>B</h2><h2>C</h2><h2>D</h2>', [chk({"js": ["return pe.querySelectorAll('[id=\"lp-h-3\"]').length", 1]})], "lp-h-3 already on a paragraph")
icase("i08-lp-h-1-5-on-p", "".join('<p id="lp-h-%d">p%d</p>' % (i, i) for i in range(0, 8)) + "<h2>A</h2><h2>B</h2><h2>C</h2>", [chk({"js": ["var ids=Array.prototype.map.call(pe.querySelectorAll('[id]'),function(e){return e.id});return ids.every(function(x,i){return ids.indexOf(x)===i})", True]})], "lp-h-0 to lp-h-7 on paragraphs")
icase("i09-huge-number", '<h2 id="lp-h-999999999999">Huge</h2><h2>B</h2><p><a href="#lp-h-999999999999">go:Huge</a></p>', [chk({"golinks": True})], "lp-h-999999999999 kept")
icase("i10-lp-h-abc", '<h2 id="lp-h-abc">Abc</h2><h2>B</h2><p><a href="#lp-h-abc">go:Abc</a></p>', [chk({"golinks": True})], "lp-h-abc kept")
icase("i11-wr-id", '<h2 id="wr-contents-say">Wr</h2><h2 id="wr-mine">Mine</h2>', [chk({"js": ["return Array.prototype.some.call(pe.querySelectorAll('h1,h2,h3'),function(h){return /^wr-/.test(h.id)})", False]})], "headings with wr- ids: not kept")
icase("i16-numeric", '<h2 id="1">One</h2><h2 id="123abc">Two</h2><p><a href="#1">go:One</a> <a href="#123abc">go:Two</a></p>', [chk({"golinks": True})], "numeric ids")
icase("i17-hash-in-id", '<h2 id="a#b">Hashy</h2><p><a href="#a%23b">go:Hashy</a></p>', [chk({"golinks": True}, "JUDGEMENT", "an id with # inside")], "an id with # in it")
icase("i20-lp-h-2-taken-by-heading", '<h2 id="lp-h-2">Has</h2><h2>A</h2><h2>B</h2><h2>C</h2><p><a href="#lp-h-2">go:Has</a></p>', [chk({"golinks": True})], "one heading has lp-h-2: no other gets it")

GL = ('<h1 id="top">Top</h1><p data-r2-c="1">Lead</p><h2 id="one">One</h2><p>see <a href="#two">go:Two</a></p><h2 id="two">Two</h2>'
      '<p><a href="#three">go:Three</a> and <a href="#one">go:One</a></p><h3 id="three">Three</h3><p><a href="#top">go:Top</a></p>')
G = chk({"lists": 1, "golinks": True, "linked": True, "unique": True, "same": True})
case("i12-links-through-all", GL, [["caret", "p", 0, True], P, G, P, G, P, G, ["save"], G, P, G, ["export"], chk({"golinks": True}, "JUDGEMENT", "after Import (ids dropped) before a press, the links land nowhere"),
     ["caret", "p", 0, True], P, chk({"lists": 1, "linked": True, "unique": True}), chk({"golinks": True}, "WRONG", "after Import and a press, the person's links land on their headings again"),
     ["save"], chk({"golinks": True, "lists": 1}), P, chk({"golinks": True, "lists": 1})],
     "the person's links to each heading through three updates, save, reopen, update, export, import, update, save")
case("i13-links-made-after", '<h1>Top</h1><p data-r2-c="1">Lead</p><h2>One</h2><p id="lk">x</p><h2>Two</h2>',
     [["caret", "p", 0, True], P, ["edit", "var hs=pe.querySelectorAll('h2');var p=pe.querySelector('#lk');p.innerHTML='<a href=\"#'+hs[0].id+'\">go:One</a> <a href=\"#'+hs[1].id+'\">go:Two</a>';return true"],
      P, chk({"golinks": True, "lists": 1, "same": True}), ["save"], P, chk({"golinks": True}), ["export"], ["caret", "p", 0, True], P, chk({"golinks": True, "lists": 1}, "WRONG", "after Import and a press, links made to given ids land")],
     "links made by the person to the ids Contents gave keep landing")
case("i14-id-not-reused", '<h1>Top</h1><p data-r2-c="1">Lead</p><h2>Bee</h2><p>b</p><h2>Cee</h2><p id="lk">x</p>',
     [["caret", "p", 0, True], P, ["js", "window.__r2old=__wt.page().querySelectorAll('h2')[0].id;return window.__r2old"],
      ["edit", "pe.querySelector('#lk').innerHTML='<a href=\"#'+window.__r2old+'\">old link</a>';var h=pe.querySelectorAll('h2')[0];var n=document.createElement('h2');n.textContent='New';h.parentNode.replaceChild(n,h);return true"],
      P, chk({"lists": 1, "unique": True, "js": ["return Array.prototype.every.call(pe.querySelectorAll('h1,h2,h3'),function(h){return h.id!==window.__r2old})", True]}, "WRONG", "an id once given is not given to another heading"),
      ["save"], P, chk({"js": ["return Array.prototype.every.call(pe.querySelectorAll('h1,h2,h3'),function(h){return h.id!==window.__r2old})", True]}, "WRONG", "...also after save and reopen")],
     "a heading removed, another put in its place: the old id not reused")
case("i15-retitled-keeps-id", '<h1>Top</h1><p data-r2-c="1">Lead</p><h2>Bee</h2><p>b</p>',
     [["caret", "p", 0, True], P, ["js", "window.__r2old=__wt.page().querySelectorAll('h2')[0].id;return true"], ["caret", "h2", 0, True], ["type", " two"], P,
      chk({"outline": "Top[Bee two]", "lists": 1, "js": ["return pe.querySelectorAll('h2')[0].id===window.__r2old", True]})], "a heading retitled by typing keeps its id")
case("i21-import-dup-hrefs", '<h1 id="a">A</h1><p data-r2-c="1">x</p><h2 id="b">B</h2><p><a href="#b">go:B</a></p>',
     [["caret", "p", 0, True], P, ["export"], ["edit", "var h=document.createElement('h2');h.textContent='B';pe.appendChild(h);return true"], ["caret", "p", 0, True], P,
      chk({"lists": 1, "unique": True, "linked": True}), chk({"golinks": True}, "JUDGEMENT", "after Import a second heading B appears: the person's link to the first B")],
     "after Import, a second heading with the same words")

# ---------------- S: sequences ----------------
case("s01-insert-undo", BASE, [["snap", "o"], ["caret", "p", 0, True], P, ["undo"], chk({"fullx": "o"}), chk({"full": "o"}, "JUDGEMENT", "the ids given to the headings stay after Undo")], "insert then Undo: the document as it was")
case("s02-type-update-undo", BASE, [["caret", "p", 0, True], P, ["caret", "h2", 1, True], ["type", "s"], P, chk(ok(outline="Report[Background[Detail],Methods]")), ["undo"],
     chk({"outline": BASE_OUT, "lists": 1, "js": ["return pe.querySelectorAll('h2')[1].textContent", "Methods"]})], "rename by typing, update, Undo the update")
case("s03-add-heading-typed", BASE, [["caret", "p", 0, True], P, ["caret", "p", 4, True], ["key", "Enter"], ["type", "Results"], ["js", "document.execCommand('formatBlock',false,'h2');return true"], ["base"], P,
     chk(ok(outline="Report[Background[Detail],Method,Results]"))], "a heading typed and made H2, update")
case("s04-split-heading", BASE, [["caret", "p", 0, True], P, ["js", "var h=__wt.page().querySelector('h2');h.focus&&0;__wt.page().focus();var r=document.createRange();r.setStart(h.firstChild,4);r.collapse(true);var s=getSelection();s.removeAllRanges();s.addRange(r);return true"], ["key", "Enter"], ["base"], P,
     chk(ok(outline="Report[Back,ground[Detail],Method]"))], "a heading split with Enter (the browser copies the id)")
case("s05-update-no-change", BASE, [["caret", "p", 0, True], P, ["save"], ["snap", "a"], P, chk({"full": "a", "lists": 1})], "saved, reopened, pressed with nothing changed: nothing changes")
case("s06-import-twice-presses", BASE, [["caret", "p", 0, True], P, ["export"], ["caret", "p", 0, True], P,
     chk({"lists": 1, "linked": True, "unique": True, "outline": "Check," + BASE_OUT, "js": ["return __r2.topLists(pe)", 1]}), P, chk({"lists": 1, "js": ["return __r2.topLists(pe)", 1]}),
     ["save"], P, chk({"lists": 1, "js": ["return __r2.topLists(pe)", 1]})], "export, import, press twice, save, reopen, press")
case("s07-two-round-trips", BASE, [["caret", "p", 0, True], P, ["export"], ["caret", "p", 0, True], P, ["export"], ["caret", "p", 0, True], P,
     chk({"lists": 1, "linked": True, "outline": "Check," + BASE_OUT, "js": ["return __r2.topLists(pe)", 1]})], "two exports and imports")
case("s08-import-type-press", BASE, [["caret", "p", 0, True], P, ["export"], ["caret", "h2", 0, True], ["type", " story"], ["base"], ["caret", "p", 0, True], P,
     chk({"lists": 1, "linked": True, "outline": "Check,Report[Background story[Detail],Method]", "js": ["return __r2.topLists(pe)", 1]})], "import, type in a heading, press")
MOVE_ALL = "var t=pe.querySelector('p.lp-toc-title'),l=pe.querySelector('ul.lp-toc');pe.appendChild(t);pe.appendChild(l);return true"
case("s09-moved-by-person", BASE, [["caret", "p", 0, True], P, ["edit", MOVE_ALL], P,
     chk({"lists": 1, "titles": 1, "same": True, "js": ["var k=Array.prototype.filter.call(pe.children,function(c){return c.className!=='lp-gap'});return k[k.length-1].className", "lp-toc"]})], "the person moves the title and list to the end: updated where it now stands")
case("s10-list-moved-title-not", BASE, [["caret", "p", 0, True], P, ["edit", "pe.appendChild(pe.querySelector('ul.lp-toc'));return true"], P,
     chk({"lists": 1, "same": True}), chk({"titles": 1}, "JUDGEMENT", "a second title paragraph?")], "only the list moved")
case("s11-title-edited", BASE, [["caret", "p", 0, True], P, ["select", "Contents"], ["type", "Table of contents"], ["base"], P,
     chk({"lists": 1, "js": ["var t=pe.querySelectorAll('p.lp-toc-title');return t.length+':'+(t[0]?t[0].textContent:'')", "1:Table of contents"]})], "the title paragraph's words changed by the person: kept")
case("s12-title-deleted", BASE, [["caret", "p", 0, True], P, ["edit", "var t=pe.querySelector('p.lp-toc-title');t.parentNode.removeChild(t);return true"], P,
     chk({"lists": 1, "same": True, "linked": True}), chk({"titles": 0}, "JUDGEMENT", "the title the person deleted put back?")], "the title deleted by the person")
case("s13-list-emptied", BASE, [["caret", "p", 0, True], P, ["edit", "pe.querySelector('ul.lp-toc').innerHTML='<li><br></li>';return true"], P,
     chk({"js": ["return __r2.topLists(pe)", 1]}, "JUDGEMENT", "an emptied list: filled, or a second list next to it?")], "the list emptied by hand")
case("s14-word-added-to-item", BASE, [["caret", "p", 0, True], P, ["js", "var a=__wt.page().querySelector('ul.lp-toc a');a.parentNode.insertBefore(document.createTextNode(' draft'),a.nextSibling);return true"], P,
     chk({"js": ["return /Report draft/.test(pe.textContent)", True]}, "WRONG", "the person's word kept"),
     chk({"js": ["return __r2.topLists(pe)", 1]}, "JUDGEMENT", "a second contents made beside the one the person wrote in")], "the person writes a word after a line of the list")
case("s15-plain-item-added", BASE, [["caret", "p", 0, True], P, ["js", "var l=__wt.page().querySelector('ul.lp-toc');var li=document.createElement('li');li.textContent='Appendix';l.appendChild(li);return true"], P,
     chk({"js": ["return /Appendix/.test(pe.textContent)", True]}, "WRONG", "the person's item kept"),
     chk({"js": ["return __r2.topLists(pe)", 1]}, "JUDGEMENT", "a second contents")], "the person adds an item of plain words to the list")
case("s16-all-headings-gone", BASE, [["caret", "p", 0, True], P, ["edit", "Array.prototype.slice.call(pe.querySelectorAll('h1,h2,h3')).forEach(function(h){var p=document.createElement('p');p.innerHTML=h.innerHTML;h.parentNode.replaceChild(p,h)});return true"], P,
     chk({"same": True, "say": "."}), chk({"lists": 0}, "JUDGEMENT", "the list left with dead links, or taken out?")], "every heading made a paragraph, then pressed")
case("s17-reordered", BASE, [["caret", "p", 0, True], P, ["edit", "var hs=pe.querySelectorAll('h2');var m=hs[1],mp=m.nextElementSibling;pe.insertBefore(m,hs[0]);pe.insertBefore(mp,hs[0]);return true"], P,
     chk(ok(outline="Report[Method,Background[Detail]]"))], "sections reordered")
case("s18-level-changed", BASE, [["caret", "p", 0, True], P, ["caret", "h3", 0, True], ["js", "document.execCommand('formatBlock',false,'h2');return true"], ["base"], P,
     chk(ok(outline="Report[Background,Detail,Method]"))], "H3 made H2 with the toolbar's way (formatBlock)")
case("s19-heading-before", BASE, [["caret", "p", 0, True], P, ["edit", "var h=document.createElement('h1');h.textContent='Preface';pe.insertBefore(h,pe.firstChild);return true"], P,
     chk(ok(outline="Preface,Report[Background[Detail],Method]"))], "a heading added at the start")
case("s20-heading-between-title-and-list", BASE, [["caret", "p", 0, True], P, ["edit", "var l=pe.querySelector('ul.lp-toc');var h=document.createElement('h2');h.textContent='Inside';pe.insertBefore(h,l);return true"], P,
     chk({"lists": 1, "same": True, "js": ["return __r2.topLists(pe)", 1]}), chk({"outline": "Report[Inside,Background[Detail],Method]"}, "JUDGEMENT", "a heading between the title and the list")], "a heading written inside the list's area")
case("s21-heading-in-item", BASE, [["caret", "p", 0, True], P, ["js", "var li=__wt.page().querySelector('ul.lp-toc li');var h=document.createElement('h3');h.textContent='Inner';li.appendChild(h);return true"], P,
     chk({"js": ["return Array.prototype.some.call(pe.querySelectorAll('h3'),function(h){return h.textContent==='Inner'})", True]}, "WRONG", "the person's heading kept"),
     chk({"js": ["return __r2.topLists(pe)", 1]}, "JUDGEMENT", "a second list")], "a heading written inside a line of the list")
case("s22-list-duplicated", BASE, [["caret", "p", 0, True], P, ["js", "var l=__wt.page().querySelector('ul.lp-toc');var c=l.cloneNode(true);c.removeAttribute('class');l.parentNode.appendChild(c);c.setAttribute('data-r2-copy','1');return true"],
     ["edit", "var h=document.createElement('h2');h.textContent='Extra';pe.appendChild(h);return true"], P,
     chk({"lists": 1, "outline": "Report[Background[Detail],Method,Extra]"}), chk({"say": "(?i)(another|other|left)"}, "JUDGEMENT", "says another was left (known)")], "the person pastes a copy of the list at the end")
case("s23-undo-after-reopen", BASE, [["caret", "p", 0, True], P, ["save"], ["edit", "pe.querySelectorAll('h2')[0].textContent='Base';return true"], P, chk({"outline": "Report[Base[Detail],Method]"}), ["undo"],
     chk({"outline": BASE_OUT, "lists": 1})], "after reopen, an update taken back by Undo")
case("s24-long-sequence", GL, [["caret", "p", 0, True], P, G, ["caret", "h2", 0, True], ["type", " more"], ["edit", "Array.prototype.forEach.call(pe.querySelectorAll('a'),function(a){if(a.textContent==='go:One')a.textContent='go:One more'});return true"], P, G, ["save"], G, P, G, ["export"], ["caret", "p", 0, True], P,
     chk({"lists": 1, "linked": True, "unique": True, "golinks": True, "outline": "Check,Top[One more,Two[Three]]"}), ["undo"], chk({"lists": 1}, "JUDGEMENT", "Undo after the import's press"), P, chk({"lists": 1, "golinks": True, "linked": True, "js": ["return __r2.topLists(pe)", 1]})],
     "insert, type, update, save, reopen, update, export, import, update, undo, update")
case("s25-last-block-undo", "<h1>T</h1><h2>U</h2><p>last</p>", [["snap", "o"], ["caret", "p", 0, True], P, chk({"say": "(?i)undo"}, "JUDGEMENT", "says Undo takes two (known)"), ["undo"], ["undo"], chk({"fullx": "o"}), chk({"full": "o"}, "JUDGEMENT", "heading ids stay after Undo")], "caret in the last block: two Undos give the document back")
case("s26-only-lists-quotes", "<ul><li>a</li></ul><blockquote><p>q</p></blockquote>", [["caret", "li", 0, True], P, chk({"lists": 0, "say": "."})], "a document of a list and a quote, no headings")
case("s26b-lists-quotes-heading", "<ul><li>a</li></ul><blockquote><h2>Q</h2></blockquote>", [["caret", "li", 0, True], P, chk({"top": True, "same": True}), chk({"lists": 1, "outline": "Q"}, "JUDGEMENT", "a heading in a quote")], "a list and a quote with a heading")
case("s27-press-twice", BASE, [["caret", "p", 0, True], P, ["snap", "a"], P, chk({"full": "a"})], "pressed twice with nothing changed")
case("s28-ctrl-z", BASE, [["snap", "o"], ["caret", "p", 0, True], P, ["key", "Control+z"], chk({"fullx": "o"}, "JUDGEMENT", "Ctrl+Z takes the insert back")], "Ctrl+Z after insert")
case("s29-import-then-renest", BASE, [["caret", "p", 0, True], P, ["export"], ["edit", "var h=pe.querySelector('h3');var n=document.createElement('h2');n.innerHTML=h.innerHTML;h.parentNode.replaceChild(n,h);return true"], ["caret", "p", 0, True], P,
     chk({"lists": 1, "outline": "Check,Report[Background,Detail,Method]", "linked": True, "js": ["return __r2.topLists(pe)", 1]})], "after Import a level changed, pressed")
case("s30-list-deleted", BASE, [["caret", "p", 0, True], P, ["edit", "var t=pe.querySelector('p.lp-toc-title'),l=pe.querySelector('ul.lp-toc');t.remove();l.remove();return true"], ["caret", "p", 2, True], P,
     chk({"lists": 1, "titles": 1, "same": True, "outline": BASE_OUT})], "the person deletes the list and title, presses elsewhere")
case("s31-typed-in-link", BASE, [["caret", "p", 0, True], P, ["caret", "ul.lp-toc a", 0, True], ["type", "X"], P,
     chk({"js": ["return __r2.topLists(pe)", 1]}, "WRONG", "no second list"), chk({"outline": BASE_OUT}, "JUDGEMENT", "the person's letter typed into a line is replaced by the heading's words")], "the person types a letter into a line of the list")
case("s32-update-from-inside", BASE, [["caret", "p", 0, True], P, ["caret", "ul.lp-toc li", 1, True], P, chk({"lists": 1, "js": ["return __r2.topLists(pe)", 1], "outline": BASE_OUT})], "pressed with the caret inside the list")
case("s33-update-from-title", BASE, [["caret", "p", 0, True], P, ["caret", "p.lp-toc-title", 0, True], P, chk({"lists": 1, "titles": 1, "outline": BASE_OUT})], "pressed with the caret in the title")
case("s34-remove-heading", BASE, [["caret", "p", 0, True], P, ["edit", "var h=pe.querySelector('h3');h.remove();return true"], P, chk(ok(outline="Report[Background,Method]"))], "a heading removed, update")

# ---------------- G: page gaps ----------------
GAPDOC = "<h1>Book</h1>" + "".join(("<h2>Part %d</h2>" % (i // 20) if i % 20 == 0 else "") + "<p>Line %d of the long text that fills pages.</p>" % i for i in range(120))
GOUT = "Book[" + ",".join("Part %d" % i for i in range(6)) + "]"
GAPCHK = {"js": ["var l=pe.querySelector('ul.lp-toc');return !!l&&!l.querySelector('.lp-gap')&&l.parentNode===pe", True]}
case("g01-before-gap", GAPDOC, [["js", "return __wt.page().querySelectorAll('.lp-gap').length>0"], ["js", "var g=__wt.page().querySelector('.lp-gap');var p=g.previousElementSibling;p.setAttribute('data-r2-c','1');return true"], ["base"],
     ["caret", "[data-r2-c]", 0, True], P, chk(ok(outline=GOUT, near=True)), chk(GAPCHK)], "caret in the block before a page gap")
case("g02-after-gap", GAPDOC, [["js", "var g=__wt.page().querySelector('.lp-gap');g.nextElementSibling.setAttribute('data-r2-c','1');return true"], ["base"], ["caret", "[data-r2-c]", 0, False], P, chk(ok(outline=GOUT, near=True)), chk(GAPCHK)], "caret in the block after a page gap")
case("g03-update-save", GAPDOC, [["caret", "p", 30, True], P, ["edit", "var h=document.createElement('h2');h.textContent='Part 9';pe.appendChild(h);return true"], P, chk(ok(outline=GOUT[:-1] + ",Part 9]")), ["save"], P, chk(ok(outline=GOUT[:-1] + ",Part 9]")), chk(GAPCHK)], "a long document: update, save, reopen, update")
case("g04-no-caret", GAPDOC, [["nocaret"], P, chk(ok(outline=GOUT, top=True)), chk(GAPCHK)], "a long document, no caret")
case("g05-tap-far", GAPDOC, [["caret", "p", 0, True], P, ["scroll", "bottom"], ["tap", "Part 5", 1], chk({"tapped": ["Part 5", 1]})], "tap a line for a heading pages away")

# ---------------- T: taps ----------------
case("t01-nested-scrolled", BASE, [["caret", "p", 0, True], P, ["scroll", "bottom"], ["tap", "Detail", 1], chk({"tapped": ["Detail", 1]})], "tap a nested line with Writer scrolled to the bottom")
case("t02-after-reopen", BASE, [["caret", "p", 0, True], P, ["save"], ["tap", "Method", 1], chk({"tapped": ["Method", 1]})], "tap after save and reopen")
case("t03-after-import", BASE, [["caret", "p", 0, True], P, ["export"], ["caret", "p", 0, True], P, ["tap", "Background", 1], chk({"tapped": ["Background", 1]})], "tap after import and a press")
case("t04-after-import-no-press", BASE, [["caret", "p", 0, True], P, ["export"], ["tap", "Background", 1], chk({"tapped": ["Background", 1]}, "JUDGEMENT", "after Import, before a press, the links' ids are gone")], "tap after import without a press")
case("t05-scrolled-middle", GAPDOC, [["caret", "p", 0, True], P, ["scroll", "middle"], ["tap", "Part 2", 1], chk({"tapped": ["Part 2", 1]})], "tap with Writer scrolled to the middle")
case("t06-tap-twice", BASE, [["caret", "p", 0, True], P, ["tap", "Method", 1], ["scroll", "top"], ["tap", "Report", 1], chk({"tapped": ["Report", 1]})], "two taps one after the other")
case("t07-tap-after-update", BASE, [["caret", "p", 0, True], P, ["edit", "var h=document.createElement('h2');h.textContent='Late';pe.appendChild(h);return true"], P, ["tap", "Late", 1], chk({"tapped": ["Late", 1]})], "tap a line added by an update")

# ---------------- X: size, Word, PDF ----------------
BIG = '<p data-r2-c="1">Start</p>' + "".join("<h%d>Heading %d</h%d><p>t</p>" % (1 + (i % 3), i, 1 + (i % 3)) for i in range(2000))
case("x01-2000-headings", BIG, [["caret", "p", 0, True], ["timepress"], chk({"lists": 1, "linked": True, "unique": True, "js": ["return pe.querySelectorAll('ul.lp-toc a').length", 2000]}), ["timepress"], chk({"lists": 1, "js": ["return pe.querySelectorAll('ul.lp-toc a').length", 2000]})], "2,000 headings: a press and an update, timed")
ODD = ('<h1>Fish &amp; chips</h1><p data-r2-c="1">x</p><h2 id="caf\u00e9">Caf\u00e9</h2><h2></h2><h3>\u05e9\u05dc\u05d5\u05dd</h3><h2><a href="http://example.org/">L</a> in</h2>'
       '<h2 id="my part">Sp</h2><h3><img alt="Logo" src="%s"> Pic</h3>' % PNG)
case("x02-word-pdf-odd", ODD, [["caret", "p", 0, True], P, ["save"], ["office"], chk({"office": True})], "the Word body and the PDF of a document with odd headings and its list")
case("x03-word-pdf-import", ODD, [["caret", "p", 0, True], P, ["export"], ["caret", "p", 0, True], P, ["save"], ["office"], chk({"office": True})], "the Word body and the PDF after import and update")

if __name__ == "__main__":
    import sys
    sys.path.insert(0, HERE)
    try:
        import gen_batch2
        gen_batch2.add(case, chk, ok, P, BASE, BASE_OUT, RD, RO, PNG)
        for c in cases:
            if c["id"] in gen_batch2.cases_phone:
                c["phone"] = True
    except ImportError:
        pass
    with open(os.path.join(HERE, "cases.json"), "w", encoding="utf-8") as f:
        json.dump(cases, f, indent=1, ensure_ascii=False)
    print(len(cases), "cases")
