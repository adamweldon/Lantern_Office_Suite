# gen_batch2.py -- batch 2 ("z-" cases), written after batch 1 had run and the module had been read: aimed at
# its code (the update's insertHTML over the old list's contents, the caret's inline style at the insertion,
# the words-to-link pairs that give a heading an id after Import, the lp-h numbering, the tap's scroll, what
# 'ours' rejects). gen_cases.py calls add().

cases_phone = []


def add(case, chk, ok, P, BASE, BASE_OUT, RD, RO, PNG):
    TOP1 = ["return __r2.topLists(pe)", 2]  # the person's list and the contents

    def nosecond(extra=None):
        d = {"lists": 1, "same": True, "linked": True}
        if extra:
            d.update(extra)
        return chk(d, "WRONG", "the second press finds its own list: no second, nothing of the person's changed")

    ADDH = ["edit", "var h=document.createElement('h2');h.textContent='Added';pe.appendChild(h);return true"]
    # -- the update's insertHTML next to a person's list
    for cid, lst, where in [("z01-person-ul-after", "<ul><li>mine one</li><li>mine two</li></ul>", "after"),
                            ("z02-person-ol-after", "<ol><li>step one</li><li>step two</li></ol>", "after"),
                            ("z03-person-ul-before-title", "<ul><li>mine one</li><li>mine two</li></ul>", "before"),
                            ("z04-person-nested-after", "<ul><li>top<ul><li>sub</li></ul></li></ul>", "after")]:
        js = ("var l=pe.querySelector('ul.lp-toc');var d=document.createElement('div');d.innerHTML='%s';" % lst +
              ("pe.insertBefore(d.firstChild,l.nextSibling);" if where == "after" else "pe.insertBefore(d.firstChild,pe.querySelector('p.lp-toc-title'));") + "return true")
        case(cid, BASE, [["caret", "p", 0, True], P, ["edit", js], ADDH, P, nosecond({"outline": "Report[Background[Detail],Method,Added]"}),
                         P, nosecond()], "a person's own list right %s the contents; a heading added; updated twice" % where)
    # -- the caret's inline style where the list goes in
    for cid, nxt in [("z05-next-bold", "<p><b>Bold start</b> rest</p>"), ("z06-next-link", '<p><a href="http://example.org/">Link</a> rest</p>'),
                     ("z07-next-span", '<p><span style="color:red">Red</span> rest</p>'), ("z08-next-italic", "<p><i>Leaning</i> rest</p>"),
                     ("z09-next-picture", '<p><img alt="pic" src="%s"> rest</p>' % PNG), ("z10-next-centred", '<p style="text-align:center">Centred</p>'),
                     ("z10b-next-font", '<p><font size="6">Big</font> rest</p>'), ("z10c-next-code", "<p><code>code</code> rest</p>")]:
        case(cid, '<h1>T</h1><p data-r2-c="1">lead</p>' + nxt + "<h2>U</h2><p>x</p>",
             [["caret", "p", 0, True], P, chk({"lists": 1, "same": True, "near": True, "linked": True, "outline": "T[U]"}),
              chk({"js": ["var l=pe.querySelector('ul.lp-toc');return !!l&&Array.prototype.every.call(l.querySelectorAll('li'),function(li){return li.firstElementChild&&li.firstElementChild.tagName==='A'})", True]}, "JUDGEMENT", "the list as made: each line a bare link"),
              P, nosecond()], "the block after the caret's starts with formatting: the list as made, pressed again")
    for cid, prev in [("z11-prev-bold", "<p>end <b>bold</b></p>"), ("z11b-prev-italic", "<p>end <i>lean</i></p>"), ("z11c-prev-link", '<p>end <a href="http://example.org/">link</a></p>'),
                      ("z11d-prev-heading-bold", "<h2>Head <b>bold</b></h2>")]:
        case(cid, "<h1>T</h1>" + prev + '<ul data-r2-c="1"><li>x</li></ul><h2>U</h2>',
             [["caret", "li", 0, True], P, chk({"lists": 1, "same": True, "near": True, "linked": True}), P, nosecond({"js": TOP1})],
             "caret in a list after a block that ends in formatting (the list goes in by a new paragraph after it)")
    for cid, last in [("z12-last-bold", "<p>end <b>bold</b></p>"), ("z13-last-link", '<p>end <a href="http://example.org/">link</a></p>'), ("z14-last-italic", "<p>end <i>lean</i></p>"),
                      ("z14b-last-span", '<p>end <span style="font-size:30px">big</span></p>')]:
        case(cid, '<h1>T</h1><h2>U</h2>' + last.replace("<p>", '<p data-r2-c="1">', 1),
             [["caret", "p", 0, True], P, chk({"lists": 1, "same": True, "near": True, "linked": True}), P, nosecond()],
             "caret at the end of the last paragraph, which ends in formatting")
    # -- ids given from the old list's words-to-link pairs (after Import)
    case("z16-pair-quote-injection", '<h1>Alpha</h1><p data-r2-c="1">Lead.</p><ul><li><a href="#b&quot; onmouseover=&quot;window.__r2pwn=1">Beta</a></li><li><a href="#g">Gamma</a></li></ul><h2>Beta</h2><p>b</p><h2>Gamma</h2>',
         [["caret", "p", 0, True], P, chk({"js": ["var l=pe.querySelector('ul.lp-toc');return !!l&&Array.prototype.every.call(l.querySelectorAll('a'),function(a){return a.attributes.length===1})", True]}, "WRONG", "a link's href written whole: no attribute of the old href's making"),
          chk({"lists": 1, "linked": True, "unique": True})], "an imported list whose href holds a quote: the id given from it is written into the new list's links")
    case("z17-pair-space", '<h1>Alpha</h1><p data-r2-c="1">Lead.</p><ul><li><a href="#my part">Beta</a></li><li><a href="#g">Gamma</a></li></ul><h2>Beta</h2><p>b</p><h2>Gamma</h2>',
         [["caret", "p", 0, True], P, chk({"lists": 1, "linked": True, "unique": True}), ["tap", "Beta", 1], chk({"tapped": ["Beta", 1]})], "an imported list whose href has a space")
    case("z18-pair-wr", '<h1>Alpha</h1><p data-r2-c="1">Lead.</p><ul><li><a href="#wr-zz-new">Beta</a></li><li><a href="#wr-yy-new">Gamma</a></li></ul><h2>Beta</h2><p>b</p><h2>Gamma</h2>',
         [["caret", "p", 0, True], P, chk({"lists": 1, "linked": True, "unique": True}, "WRONG", "a wr- id never given to a heading")], "an imported list whose hrefs are wr- ids")
    case("z18b-pair-say-id", '<h1>Alpha</h1><p data-r2-c="1">Lead.</p><ul><li><a href="#wr-contents-say">Beta</a></li><li><a href="#g">Gamma</a></li></ul><h2>Beta</h2><p>b</p><h2>Gamma</h2>',
         [["js", "var e=document.getElementById('wr-contents-say');if(e)e.parentNode.removeChild(e);return true"], ["caret", "p", 0, True], P,
          chk({"unique": True, "js": ["return document.querySelectorAll('[id=\"wr-contents-say\"]').length", 1]}, "WRONG", "the status line's own id not given to a heading")], "an imported list linking the status line's id")
    case("z19-huge-lp-h", '<p id="lp-h-99999999999999999999">x</p><h1>A</h1><p data-r2-c="1">l</p><h2>B</h2><h2>C</h2>',
         [["caret", "p", 1, True], P, chk({"lists": 1, "unique": True, "linked": True})], "an lp-h number beyond what a number holds exactly: the new ids still differ")
    case("z19b-big-lp-h", '<h1 id="lp-h-9007199254740993">A</h1><p data-r2-c="1">l</p><h2>B</h2><h2>C</h2>',
         [["caret", "p", 0, True], P, chk({"lists": 1, "unique": True, "linked": True})], "lp-h-(2^53+1) on a heading")
    case("z20-max-reused", '<h1>A</h1><p data-r2-c="1">l</p><h2>B</h2><h2>C</h2>',
         [["caret", "p", 0, True], P, ["js", "window.__r2old=__wt.page().querySelectorAll('h2')[1].id;return true"], ["edit", "pe.querySelectorAll('h2')[1].remove();return true"], P, ADDH, P,
          chk({"js": ["return Array.prototype.every.call(pe.querySelectorAll('h1,h2,h3'),function(h){return h.id!==window.__r2old})", True]}, "JUDGEMENT", "the last heading's id given to the next new one once nothing links it")],
         "the heading with the largest number removed, updated, a new one added: its number is given again")
    case("z20b-max-reused-save", '<h1>A</h1><p data-r2-c="1">l</p><h2>B</h2><h2>C</h2>',
         [["caret", "p", 0, True], P, ["js", "window.__r2old=__wt.page().querySelectorAll('h2')[1].id;return true"], ["edit", "pe.querySelectorAll('h2')[1].remove();return true"], P, ["save"], ADDH, P,
          chk({"js": ["return Array.prototype.every.call(pe.querySelectorAll('h1,h2,h3'),function(h){return h.id!==window.__r2old})", True]}, "JUDGEMENT", "the same across a save")], "as z20 with a save between")
    # -- tap: does the heading come into view
    GAP = "<h1>Book</h1>" + "".join(("<h2>Part %d</h2>" % (i // 20) if i % 20 == 0 else "") + "<p>Line %d of the long text that fills pages.</p>" % i for i in range(120))
    VIS = "var h=Array.prototype.filter.call(pe.querySelectorAll('h2'),function(x){return x.textContent==='%s'})[0];var r=h.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight"
    case("z22-tap-visible-down", GAP, [["caret", "p", 0, True], P, ["scroll", "top"], ["tap", "Part 5", 1], chk({"tapped": ["Part 5", 1], "js": [VIS % "Part 5", True]}, "WRONG", "the heading tapped to is in view")], "tap a line: its heading comes into view")
    case("z23-tap-visible-up", GAP, [["caret", "p", 0, True], P, ["scroll", "bottom"], ["tap", "Part 1", 1], chk({"tapped": ["Part 1", 1], "js": [VIS % "Part 1", True]}, "WRONG", "the heading tapped to is in view")], "tap a line from far below")
    case("z23b-tap-phone", GAP, [["caret", "p", 0, True], P, ["scroll", "top"], ["tap", "Part 4", 1], chk({"tapped": ["Part 4", 1], "js": [VIS % "Part 4", True]})], "tap on a phone (Pixel 5): the heading comes into view")
    cases_phone.append("z23b-tap-phone")
    # -- adopted lists keep what they had?
    case("z24-ol-attrs", RD % '<ol class="mine" start="3" type="a"><li><a href="#beta">Beta</a></li><li><a href="#gamma">Gamma</a></li></ol>',
         [["caret", "p", 0, True], ["mark", "return pe.querySelector('ol')"], P, chk({"lists": 1, "outline": RO}), chk({"js": ["var o=pe.querySelector('ol');return o?o.className+'|'+o.getAttribute('start')+'|'+o.getAttribute('type'):null", "mine lp-toc|3|a"]}, "JUDGEMENT", "an adopted list's own class and numbering kept")],
         "an adopted numbered list with the person's class, start and type")
    # -- headings in other places
    case("z25-heading-in-td", '<p data-r2-c="1">s</p><h1>A</h1><table><tbody><tr><td><h2>InCell</h2></td></tr></tbody></table><h2>B</h2>',
         [["caret", "p", 0, True], P, chk(ok(outline="A[InCell,B]")), ["tap", "InCell", 1], chk({"tapped": ["InCell", 1]})], "a heading in a table cell")
    case("z26-heading-in-li", '<p data-r2-c="1">s</p><h1>A</h1><ul><li><h2>InItem</h2></li></ul><h2>B</h2>',
         [["caret", "p", 0, True], P, chk(ok(outline="A[InItem,B]"))], "a heading inside a person's list item")
    # -- a linked heading's level or kind changed: the old list then holds a link to something not H1-H3
    case("z28-demoted-to-h4", BASE, [["caret", "p", 0, True], P, ["edit", "var h=pe.querySelector('h3');var n=document.createElement('h4');n.id=h.id;n.innerHTML=h.innerHTML;h.parentNode.replaceChild(n,h);return true"], P,
         chk({"lists": 1, "same": True, "js": ["return __r2.topLists(pe)", 1], "outline": "Report[Background,Method]"}, "JUDGEMENT", "the one list brought up to date; no second (reclassed after the run: Writer's own H1/H2/Normal/Quote ways drop the id, so no route of Writer's makes this)")], "a listed heading made H4 (its id kept), pressed")
    case("z29-formatblock-h4", BASE, [["caret", "p", 0, True], P, ["caret", "h3", 0, True], ["js", "document.execCommand('formatBlock',false,'h4');return true"], ["base"], P,
         chk({"lists": 1, "same": True, "js": ["return __r2.topLists(pe)", 1], "outline": "Report[Background,Method]"}, "WRONG", "the one list brought up to date; no second")], "a listed heading made H4 the toolbar's way")
    case("z30-formatblock-p", BASE, [["caret", "p", 0, True], P, ["caret", "h3", 0, True], ["js", "document.execCommand('formatBlock',false,'p');return true"], ["base"], P,
         chk({"lists": 1, "same": True, "js": ["return __r2.topLists(pe)", 1], "outline": "Report[Background,Method]"}, "WRONG", "the one list brought up to date; no second")], "a listed heading made a paragraph the toolbar's way")
    case("z30b-heading-to-quote", BASE, [["caret", "p", 0, True], P, ["edit", "var h=pe.querySelector('h3');var q=document.createElement('p');q.id=h.id;q.innerHTML=h.innerHTML;h.parentNode.replaceChild(q,h);return true"], P,
         chk({"lists": 1, "same": True, "js": ["return __r2.topLists(pe)", 1]}, "JUDGEMENT", "no second list (reclassed after the run: formatBlock drops the id)")], "a listed heading made a paragraph keeping its id")
    case("z31-enter-end-heading", BASE, [["caret", "p", 0, True], P, ["caret", "h2", 0, True], ["key", "Enter"], ["type", "New words"], P,
         chk({"lists": 1, "same": True, "js": ["return __r2.topLists(pe)", 1], "outline": BASE_OUT})], "Enter at the end of a heading and words typed")
    case("z33-enter-start-heading", '<h1 id="r">Report</h1><p data-r2-c="1">Intro</p><h2 id="bg">Background</h2><p><a href="#bg">go:Background</a></p>',
         [["caret", "p", 0, True], P, ["caret", "h2", 0, False], ["key", "Enter"], P, chk({"lists": 1, "js": ["return __r2.topLists(pe)", 1]}), chk({"golinks": True}, "JUDGEMENT", "Enter at a heading's start: the person's link to it")],
         "Enter at the start of a heading")
    case("z34-orphan-title", BASE, [["caret", "p", 0, True], P, ["edit", "pe.querySelector('ul.lp-toc').remove();return true"], ["caret", "p", 3, True], P,
         chk({"lists": 1, "same": True}), chk({"titles": 1}, "JUDGEMENT", "the old title left alone as a second Contents line")], "the list deleted but its title left; pressed elsewhere")
    case("z36-contents-colon", RD % '<p>Contents:</p><ul><li><a href="#beta">Beta</a></li></ul>',
         [["caret", "p", 0, True], P, chk({"lists": 1, "outline": RO}), chk({"same": True}, "JUDGEMENT", "'Contents:' with a colon is not 'Contents'")], "a 'Contents:' paragraph over a one-item list")
    # -- Import of a one-line contents whose title the person changed
    case("z38-one-heading-retitled-import", "<h1>Only</h1><p>x</p>",
         [["caret", "p", 0, True], P, ["select", "Contents"], ["type", "Table of contents"], ["export"], ["caret", "p", 0, True], P,
          chk({"js": ["return __r2.topLists(pe)", 1]}, "WRONG", "after Import, pressed: no second list")], "one heading, the title retitled, exported and imported, pressed")
    case("z39-one-heading-import", "<h1>Only</h1><p>x</p>",
         [["caret", "p", 0, True], P, ["export"], ["caret", "p", 0, True], P, chk({"js": ["return __r2.topLists(pe)", 1]}, "WRONG", "after Import, pressed: no second list")], "one heading, exported and imported, pressed")
    case("z39b-one-heading-import-reorder", "<h1>Only</h1><p>x</p>",
         [["caret", "p", 0, True], P, ["export"], ["edit", "var t=pe.querySelectorAll('p')[0];var h=document.createElement('p');h.textContent='A line between';pe.insertBefore(h,t.nextSibling);return true"], ["caret", "p", 0, True], P,
          chk({"js": ["return __r2.topLists(pe)", 1]}, "JUDGEMENT", "a line between the Contents title and its one-line list after Import")], "one heading, imported, a line typed between title and list")
    # -- the anchor in an empty paragraph
    case("z59-empty-p-anchor", '<h1>T</h1><p><a id="mark"></a><br></p><h2>U</h2><p><a href="#mark">to mark</a></p>',
         [["caret", "p", 0, True], P, chk({"lists": 1, "js": ["return !!pe.querySelector('#mark')", True]}, "WRONG", "an anchor in the empty paragraph kept")], "caret in an empty paragraph holding an anchor")
    case("z59b-empty-p-name", '<h1>T</h1><p><a name="mark2"></a><br></p><h2>U</h2>',
         [["caret", "p", 0, True], P, chk({"lists": 1, "js": ["return !!pe.querySelector('[name=mark2]')", True]}, "WRONG", "a named anchor in the empty paragraph kept")], "caret in an empty paragraph holding a named anchor")
    case("z57-picture-heading", '<p data-r2-c="1">s</p><h1><img alt="Logo" src="%s"></h1><h2>B</h2>' % PNG,
         [["caret", "p", 0, True], P, chk({"lists": 1, "same": True}), chk({"outline": "Logo[B]"}, "JUDGEMENT", "a heading that is only a picture with a description")], "a heading that is only a picture")
    case("z45-screen-id", '<p data-r2-c="1">s</p><h1 id="r2-screen">A</h1><h2>B</h2>',
         [["edit", "var ids=Array.prototype.map.call(document.querySelectorAll('[id]'),function(e){return e}).filter(function(e){return !pe.contains(e)&&!/^wr-/.test(e.id)&&e.id});var h=pe.querySelector('h1');window.__r2sid=ids.length?ids[0].id:'';if(ids.length)h.id=ids[0].id;return true"],
          ["caret", "p", 0, True], P, chk({"lists": 1, "linked": True}), ["tap", "A", 1], chk({"tapped": ["A", 1]})], "a heading whose id is one the screen outside the page uses")
    case("z50-import-same-words", '<h1>T</h1><p data-r2-c="1">l</p><h2 id="x1">Same</h2><h2 id="x2">Same</h2><p><a href="#x2">go2:Same</a></p>',
         [["caret", "p", 0, True], P, ["export"], ["caret", "p", 0, True], P, chk({"lists": 1, "linked": True}), chk({"golinks": True}, "JUDGEMENT", "after Import two headings of the same words")], "two headings with one name through Import")
    case("z51-adopted-class", RD % '<ul class="mine"><li><a href="#beta">Beta</a></li><li><a href="#gamma">Gamma</a></li></ul>',
         [["caret", "p", 0, True], ["mark", "return pe.querySelector('ul.mine')"], P, chk({"lists": 1, "outline": RO}), chk({"js": ["var u=pe.querySelector('[data-r2-toc]');return u.className", "mine lp-toc"]}, "JUDGEMENT", "the person's class on an adopted list")], "an adopted list with the person's class")
    case("z52-first-is-table", '<table data-r2-c="1"><tbody><tr><td>c</td></tr></tbody></table><h1>T</h1><h2>U</h2>',
         [["caret", "td", 0, True], P, chk(ok(near=True, outline="T[U]"))], "the document starts with a table, caret in it")
    case("z53-lists-only-then-heading", '<ul><li>a</li></ul><ol data-r2-c="1"><li>b</li></ol><h2>H</h2>',
         [["caret", "ol li", 0, True], P, chk(ok(near=True, outline="H"))], "a list then a list then a heading, caret in the second list")
    case("z54-empty-heading-caret", '<h1>T</h1><h2 data-r2-c="1"><br></h2><h2>U</h2>',
         [["caret", "h2", 0, False], P, chk({"lists": 1, "near": True, "outline": "T[U]", "same": True})], "caret in an empty heading")
    case("z60-update-keeps-person-text-after", BASE + '<p>Tail words</p>',
         [["caret", "p", 0, True], P, ["edit", "pe.appendChild(pe.querySelector('p.lp-toc-title'));pe.appendChild(pe.querySelector('ul.lp-toc'));return true"], ADDH, P, nosecond(), P, nosecond()],
         "the list moved to the very end, a heading added after it, updated twice")
    case("z61-x2000-import", '<p data-r2-c="1">Start</p>' + "".join("<h%d>Heading %d</h%d>" % (1 + (i % 3), i, 1 + (i % 3)) for i in range(2000)),
         [["caret", "p", 0, True], P, ["export"], ["caret", "p", 0, True], ["timepress"], chk({"lists": 1, "linked": True, "unique": True, "js": ["return __r2.topLists(pe)", 1]})], "2,000 headings through Import, the update timed")
