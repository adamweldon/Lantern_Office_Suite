# gen_cases.py -- the third reviewer's cases for Writer's Contents tool (WRITER_CONTENTS_READ + WRITER_CONTENTS,
# 1.24.63). Batch 1 (every case without "after": true) was written BEFORE the modules were read, from the rulings
# R1 to R14 of agent/orders/2026-12-19-contents/PLAN.md only. Batch 2 ("after": true) was added after reading them.
# Writes cases.json beside it. tests/browser/review3_contents_1263.py replays them.
#
# A case: id, doc (the page's HTML as Writer holds it), setup (steps done before the document is measured),
# caret (where the caret is for the measured press), kind (what the rulings say the press does):
#   add     a new list (and its title) is made; nothing else changes
#   update  THE list (with the class) is brought up to date in place; nothing outside it changes
#   adopt   the state Import leaves: the one old list without the class becomes THE list (R2)
#   twins   the state Import leaves with two or more old lists: none changed, a new list, said (R2)
#   refuse  words of the person's inside THE list: nothing at all changes, said with the line (R3)
#   none    no headings: nothing changes, said (R11)
# other: True when " Another contents list further on was left as it is." must be said (R1)
# line: the line number of a refusal; outline: the list's lines when given by hand (else the replay's oracle);
# hids: the headings' ids after the press, where the rulings fix them; judge: checks reported, never failed on.
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
C = []
PIX = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="


def case(id, doc, kind, caret=None, setup=None, **kw):
    c = {"id": id, "doc": doc, "kind": kind, "caret": caret or ["css", "p", 0, True], "setup": setup or []}
    c.update(kw)
    C.append(c)


# ---------------- A. ordinary documents, right ones above all ----------------
REPORT = ("<h1>Year 5 report: Mia Jones</h1><p>Term 2, written by Mr Ali.</p>"
          "<h2>English</h2><p>Mia reads <b>widely</b> and <i>well</i>.</p>"
          "<h2>Mathematics</h2><table><tbody><tr><td>Topic</td><td>Grade</td></tr><tr><td>Fractions</td><td>B</td></tr></tbody></table>"
          "<h3>Times tables</h3><p>Knows up to 9.</p>"
          "<h2>Science</h2><p><img src=\"" + PIX + "\" alt=\"plant\"> Grew beans.</p>"
          "<h2>Next steps</h2><ul><li>Read every night</li><li>Practise 12s</li></ul><p>Signed.</p>")
case("a01-school-report", REPORT, "add",
     outline="Year 5 report: Mia Jones[English,Mathematics[Times tables],Science,Next steps]")
MANUAL = ("<h1>Pump manual</h1><p>Read all of it first.</p>"
          "<h2>1 Safety</h2><p>Switch off.</p><h3>1.1 Power</h3><p>Unplug.</p><h3>1.2 Water</h3><p>Drain.</p>"
          "<h2>2 Fitting</h2><h3>2.1 Pipes</h3><p>p</p><h3>2.2 Seals</h3><p>s</p>"
          "<h2>3 Repair</h2><h3>3.1 Impeller</h3><h4>3.1.1 Remove the cover</h4><p>Four bolts.</p><h3>3.2 Motor</h3><p>m</p>")
case("a02-manual-three-levels", MANUAL, "add",
     outline="Pump manual[1 Safety[1.1 Power,1.2 Water],2 Fitting[2.1 Pipes,2.2 Seals],3 Repair[3.1 Impeller,3.2 Motor]]")
LETTER = "<p>12 Hill Road</p><p>Dear Sam,</p><p>Thank you for the <b>seeds</b>.<br>They came up.</p><p>Yours,</p><p><i>Ann</i></p>"
case("a03-letter-no-headings", LETTER, "none")
case("a04-only-h4-h6", "<p>x</p><h4>Four</h4><h5>Five</h5><h6>Six</h6><p>y</p>", "none")
case("a05-recipe", "<h1>Bread</h1><p>One loaf.</p><h2>Ingredients</h2><ul><li>500 g flour</li><li>water</li></ul><h2>Method</h2><ol><li>Mix</li><li>Knead</li></ol><p>Bake.</p>", "add",
     outline="Bread[Ingredients,Method]")
case("a06-caret-at-end", "<h1>Minutes</h1><p>a</p><h2>Present</h2><p>b</p><h2>Items</h2><p>c</p><h2>Close</h2><p>d</p>", "add",
     caret=["css", "p", 3, True])
case("a07-caret-at-start", "<h1>Minutes</h1><p>a</p><h2>Present</h2><p>b</p>", "add", caret=["css", "h1", 0, False])
case("a08-no-caret", "<h1>Minutes</h1><p>a</p><h2>Present</h2><p>b</p>", "add", caret=["none"])
case("a09-caret-empty-p", "<h1>T</h1><p><br></p><h2>A</h2><p>a</p><h2>B</h2>", "add", caret=["css", "p", 0, False])
SIMPLE = "<h1>Report</h1><p>Intro words.</p><h2>Background</h2><p>b</p><h3>Detail</h3><p>c</p><h2>Method</h2><p>d</p>"
case("a10-renamed-then-update", SIMPLE, "update",
     setup=[["caret", "css", "p", 0, True], ["press"], ["js", "pe.querySelectorAll('h2')[1].textContent = 'Methods used'; return true"]],
     caret=["css", "h2", 0, True], outline="Report[Background[Detail],Methods used]")
case("a11-heading-added-then-update", SIMPLE, "update",
     setup=[["caret", "css", "p", 0, True], ["press"], ["js", "var h = document.createElement('h3'); h.textContent = 'Sample'; pe.appendChild(h); return true"]],
     caret=["css", "h2", 0, True], outline="Report[Background[Detail],Method[Sample]]")
case("a12-heading-deleted-then-update", SIMPLE, "update",
     setup=[["caret", "css", "p", 0, True], ["press"], ["js", "var h = pe.querySelector('h3'); h.parentNode.removeChild(h); return true"]],
     caret=["css", "h2", 0, True], outline="Report[Background,Method]")
case("a13-level-changed-then-update", SIMPLE, "update",
     setup=[["caret", "css", "p", 0, True], ["press"], ["js", "var h = pe.querySelector('h3'), n = document.createElement('h2'); n.textContent = h.textContent; n.id = h.id; h.parentNode.replaceChild(n, h); return true"]],
     caret=["css", "h2", 0, True], outline="Report[Background,Detail,Method]")
THESIS = "<h1>Thesis</h1><p>Abstract.</p>" + "".join(
    "<h2>Chapter %d</h2><p>t</p>" % i + "".join("<h3>Section %d.%d</h3><p>s</p>" % (i, j) for j in range(1, 4)) for i in range(1, 16))
case("a14-thesis-60", THESIS, "add")
case("a15-person-nav-links", "<h1>Club</h1><p>Hello.</p><ul><li><a href=\"https://example.org/a\">Site</a></li><li><a href=\"mailto:x@example.org\">Mail</a></li></ul><h2>News</h2><p>n</p>", "add")
GDOCS = ("<b style=\"font-weight:normal;\" id=\"docs-internal-guid-1a2b3c\"><h1 dir=\"ltr\" id=\"h.gjdgxs\" style=\"line-height:1.38;\"><span style=\"font-size:20pt;\">Field notes</span></h1>"
         "<p dir=\"ltr\"><span>Day one.</span></p><h2 dir=\"ltr\" id=\"h.30j0zll\"><span>Soil</span></h2><p dir=\"ltr\"><span>Clay.</span></p>"
         "<h2 dir=\"ltr\" id=\"h.1fob9te\"><span>Water</span></h2><p dir=\"ltr\"><span>See <a href=\"#h.30j0zll\">Soil</a>.</span></p></b>")
case("a16-google-docs-paste", GDOCS, "add", caret=["css", "p", 0, True], hids=["h.gjdgxs", "h.30j0zll", "h.1fob9te"])
WORD = ("<p class=\"MsoToc1\"><a href=\"#_Toc1001\">1. Introduction<span style=\"mso-tab-count:1\"> </span>1</a></p>"
        "<p class=\"MsoToc1\"><a href=\"#_Toc1002\">2. Results<span> </span>2</a></p>"
        "<h1><a name=\"_Toc1001\"></a><span style=\"mso-fareast-font-family:Calibri\">1. Introduction</span></h1><p class=\"MsoNormal\">Words.</p>"
        "<h1><a name=\"_Toc1002\"></a>2. Results</h1><p class=\"MsoNormal\">More.</p>")
case("a17-word-toc-and-toc-bookmarks", WORD, "add", caret=["css", "p", 2, True], outline="1. Introduction,2. Results")
LIBRE = ("<div id=\"Table of Contents1\" dir=\"ltr\"><p><a href=\"#__RefHeading___Toc1_1\">Intro</a></p><p><a href=\"#__RefHeading___Toc3_1\">Use</a></p></div>"
         "<h1 class=\"western\"><a name=\"__RefHeading___Toc1_1\"></a>Intro</h1><p class=\"western\">i</p>"
         "<h1 class=\"western\"><a name=\"__RefHeading___Toc3_1\"></a>Use</h1><p class=\"western\">u</p>")
case("a18-libreoffice", LIBRE, "add", caret=["css", "p", 2, True], outline="Intro,Use")
case("a19-headings-in-cells", "<p>Form.</p><table><tbody><tr><td><h2>Name</h2><p>x</p></td><td><h2>Address</h2></td></tr><tr><td><h3>Street</h3></td><td>y</td></tr></tbody></table>", "add",
     outline="Name,Address[Street]")
case("a20-headings-in-quote", "<h1>Talk</h1><p>a</p><blockquote><h2>Quoted part</h2><p>q</p></blockquote><h2>After</h2>", "add", outline="Talk[Quoted part,After]")
case("a21-headings-in-person-list", "<h1>Steps</h1><p>a</p><ol><li><h2>First step</h2><p>do</p></li><li><h2>Second step</h2></li></ol>", "add", outline="Steps[First step,Second step]")
case("a22-rtl-arabic", "<h1 dir=\"rtl\">\u0627\u0644\u062a\u0642\u0631\u064a\u0631</h1><p dir=\"rtl\">\u0646\u0635</p><h2 dir=\"rtl\">\u0627\u0644\u0645\u0642\u062f\u0645\u0629</h2><h2 dir=\"rtl\">\u0627\u0644\u062e\u0627\u062a\u0645\u0629</h2>", "add",
     outline="\u0627\u0644\u062a\u0642\u0631\u064a\u0631[\u0627\u0644\u0645\u0642\u062f\u0645\u0629,\u0627\u0644\u062e\u0627\u062a\u0645\u0629]")
case("a23-hebrew-mixed", "<h1>\u05e9\u05dc\u05d5\u05dd world</h1><p>x</p><h2>2 \u05e4\u05e8\u05e7</h2>", "add")
case("a24-cjk", "<h1>\u5831\u544a\u66f8</h1><p>x</p><h2>\u306f\u3058\u3081\u306b</h2><h2>\uacb0\ub860</h2>", "add")
case("a25-astral-emoji", "<h1>\U0001D11E Music \U0001F600</h1><p>x</p><h2>\U00020BB7 kanji</h2><h2>\U0001F468\u200D\U0001F469\u200D\U0001F467 family</h2>", "add")
case("a26-formatted-headings", "<h1>The <b>big</b> <i>one</i></h1><p>x</p><h2><u>Under</u> <a href=\"https://example.org\">site</a></h2><h2><span style=\"color:red\">Red</span> <sup>2</sup></h2>", "add",
     outline="The big one[Under site,Red 2]")
case("a27-picture-and-words", "<h1>Parts</h1><p>x</p><h2><img src=\"" + PIX + "\" alt=\"gear\"> Gear</h2><h2>Shaft <img src=\"" + PIX + "\" alt=\"s\"></h2>", "add", outline="Parts[Gear,Shaft]")
case("a28-picture-only-heading", "<h1>Parts</h1><p>x</p><h2><img src=\"" + PIX + "\" alt=\"Gear words in alt\"></h2><h2>Shaft</h2>", "add", outline="Parts[Shaft]")
case("a29-br-in-heading", "<h1>Line one<br>line two</h1><p>x</p><h2>A <br> B</h2>", "add", outline="Line oneline two[A B]")
case("a30-blank-headings", "<h1>Real</h1><p>x</p><h2>&nbsp;</h2><h2>   </h2><h2>\t\n</h2><h3><br></h3><h2>&nbsp; Next &nbsp;</h2>", "add", outline="Real[Next]")
case("a31-very-long-heading", "<h1>" + ("Long words go on " * 300) + "end</h1><p>x</p><h2>Short</h2>", "add")
case("a32-500-flat", "<p>top</p>" + "".join("<h2>Part %d</h2><p>p</p>" % i for i in range(1, 501)), "add", caret=["css", "p", 0, True])
case("a33-500-mixed", "<p>top</p>" + "".join("<h%d>Item %d</h%d>" % ((i % 3) + 1, i, (i % 3) + 1) for i in range(1, 501)), "add", caret=["css", "p", 0, True])
case("a34-duplicate-texts", "<h1>Notes</h1><p>x</p><h2>Notes</h2><h3>Notes</h3><h2>Notes</h2><h3>Notes</h3>", "add", outline="Notes[Notes[Notes],Notes[Notes]]")
case("a35-soft-hyphen-zwsp", "<h1>Over\u00adlong</h1><p>x</p><h2>zero\u200bwidth</h2>", "add")
case("a36-letter-with-bold-lines", "<p><b>Subject</b></p><p>Hi.</p><p><b><u>Part two</u></b></p><p>Bye.</p>", "none")
case("a37-empty-document", "<p><br></p>", "none", caret=["css", "p", 0, False])
case("a38-headings-only", "<h1>A</h1><h2>B</h2><h3>C</h3>", "add", caret=["css", "h1", 0, True], outline="A[B[C]]")
case("a39-h3-first-then-h1", "<h3>Small</h3><p>x</p><h1>Big</h1><h2>Mid</h2>", "add", outline="Small,Big[Mid]")
case("a40-headings-in-nested-table-list", "<p>x</p><table><tbody><tr><td><ul><li><h2>Deep</h2></li></ul></td></tr></tbody></table><h1>Top</h1>", "add", outline="Deep,Top")

# ---------------- B. ids (R4) ----------------
case("b01-id-constructor", "<p>x</p><h1 id=\"constructor\">C</h1><h2 id=\"__proto__\">P</h2><h2 id=\"toString\">T</h2><h2 id=\"hasOwnProperty\">H</h2><h2 id=\"valueOf\">V</h2>", "add",
     hids=["constructor", "__proto__", "toString", "hasOwnProperty", "valueOf"])
case("b02-words-are-object-keys", "<p>x</p><h1>constructor</h1><h2>__proto__</h2><h2>toString</h2><h2>hasOwnProperty</h2><h2>__proto__</h2><h2>length</h2>", "add",
     outline="constructor[__proto__,toString,hasOwnProperty,__proto__,length]")
case("b03-object-key-ids-import", "<p>x</p><h1 id=\"constructor\">constructor</h1><h2 id=\"__proto__\">__proto__</h2><h2 id=\"x\">toString</h2><p>See <a href=\"#__proto__\">it</a>.</p>", "add",
     roundtrip=True)
case("b04-lp-h-1-kept", "<p>x</p><h1 id=\"lp-h-1\">A</h1><h2>B</h2>", "add", hids=["lp-h-1", "lp-h-2"])
case("b05-lp-h-01-on-p", "<p id=\"lp-h-01\">x</p><h1>A</h1><h2>B</h2>", "add", hids=["lp-h-1", "lp-h-2"])
case("b06-big-numbers-kept", "<p>x</p><h1 id=\"lp-h-9007199254740993\">A</h1><h2 id=\"lp-h-9007199254740992\">B</h2><h2>C</h2>", "add",
     hids=["lp-h-9007199254740993", "lp-h-9007199254740992", "lp-h-1"])
case("b07-links-taken-numbers", "<p id=\"lp-h-1\">x <a href=\"#lp-h-2\">two</a> <a href=\"#lp-h-%33\">three</a></p><h1>A</h1><h2>B</h2>", "add", hids=["lp-h-4", "lp-h-5"])
case("b08-bad-percent-links", "<p>x <a href=\"#lp-h-%E0%A4%A\">bad</a> <a href=\"#%\">pc</a> <a href=\"#\">bare</a> <a href=\"##\">hh</a></p><h1>A</h1><h2>B</h2>", "add")
case("b09-astral-id-kept", "<p>x <a href=\"#\U0001F600-sec\">go</a></p><h1 id=\"\U0001F600-sec\">Smile</h1><h2>B</h2>", "add", hids=["\U0001F600-sec", "lp-h-1"])
case("b10-id-nbsp", "<p>x</p><h1 id=\"a\u00a0b\">A</h1><h2>B</h2>", "add", judge=["hids"], hids=["a\u00a0b", "lp-h-1"],
     note="is a no-break space white space for R4? I read it as fit (not ASCII white space); the plan does not say")
case("b11-id-tab-newline", "<p>x</p><h1 id=\"a\tb\">A</h1><h2 id=\"c\nd\">B</h2>", "add", hids=["lp-h-1", "lp-h-2"])
case("b12-id-control", "<p>x</p><h1 id=\"a\u0001b\">A</h1><h2 id=\"c\u007fd\">B</h2>", "add", hids=["lp-h-1", "lp-h-2"])
case("b13-id-backslash", "<p>x</p><h1 id=\"a\\b\">A</h1><h2 id=\"ok\">B</h2>", "add", hids=["lp-h-1", "ok"])
case("b14-id-fit-forms", "<p>x</p><h1 id=\"a:b.c-d_1\">A</h1><h2 id=\"1abc\">B</h2><h2 id=\"\u00dcn\u00efc\u00f6d\u00e9\">C</h2><h2 id=\"lp-h-0\">D</h2><h2 id=\"lp-h-1.5\">E</h2><h2 id=\"lp-h-1e1\">F</h2><h2 id=\"lp-h--1\">G</h2>", "add",
     hids=["a:b.c-d_1", "1abc", "\u00dcn\u00efc\u00f6d\u00e9", "lp-h-0", "lp-h-1.5", "lp-h-1e1", "lp-h--1"])
case("b15-id-of-app-element", "<p>x</p><h1>A</h1><h2>B</h2>", "add",
     setup=[["js", "var ids = Array.prototype.map.call(document.querySelectorAll('[id]'), function (e) { return e.id; }).filter(function (i) { return i && !/^wr-/.test(i) && !/[\\s\"'<>&%#\\\\]/.test(i) && !pe.contains(document.getElementById(i)); }); window.__r3appid = ids[0]; pe.querySelector('h1').id = ids[0]; return ids[0]"]],
     note="a heading given the id of one of Lantern's own elements outside the page: replaced (no other element may have it)")
case("b16-dup-fit-ids", "<p>x</p><h1 id=\"same\">A</h1><h2 id=\"same\">B</h2>", "add", hids=["same", "lp-h-1"])
case("b17-name-is-not-id", "<p>x <a name=\"keep\"></a></p><h1 id=\"keep\">A</h1>", "add", hids=["keep"])
case("b18-span-in-other-heading-has-id", "<p>x</p><h1 id=\"s\">A</h1><h2><span id=\"s\">B</span></h2>", "add", note="the span keeps s; the H1 must not (another element has it)")
case("b19-id-on-child", "<p>x</p><h1 id=\"k\"><span id=\"k\">A</span></h1>", "add")
case("b20-empty-id", "<p>x</p><h1 id=\"\">A</h1>", "add", hids=["lp-h-1"])
case("b21-wr-ids", "<p>x</p><h1 id=\"wr-\">A</h1><h2 id=\"WR-big\">B</h2><h2 id=\"xwr-\">C</h2>", "add", judge=["hids"], hids=["lp-h-1", "WR-big", "xwr-"],
     note="WR- in capitals: I read 'beginning wr-' as case-sensitive")
case("b22-amp-id-with-body-link", "<p>See <a href=\"#Q&amp;A\">Q and A</a>.</p><h1 id=\"Q&amp;A\">Q&amp;A</h1><h2>B</h2>", "add", judge=["bodylinks"],
     note="R4 replaces an id with &: the person's working link to it then lands nowhere (a ruling's cost)")
case("b23-space-id-with-body-link", "<p>See <a href=\"#my%20part\">mine</a>.</p><h1 id=\"my part\">Mine</h1>", "add", judge=["bodylinks"],
     note="R4 replaces an id with a space: the person's working link dies (a ruling's cost)")
case("b24-dup-lp-h", "<p id=\"lp-h-2\">x</p><h1 id=\"lp-h-1\">A</h1><h2 id=\"lp-h-1\">B</h2>", "add", hids=["lp-h-1", "lp-h-3"])
case("b25-case-ids", "<p>x</p><h1 id=\"Intro\">A</h1><h2 id=\"intro\">B</h2>", "add", hids=["Intro", "intro"])
case("b26-trailing-space-id", "<p>x</p><h1 id=\"lp-h-1 \">A</h1>", "add", hids=["lp-h-1"])
case("b27-link-fragments-odd", "<p><a href=\"#LP-H-1\">u</a> <a href=\"#lp-h-1#x\">h</a> <a href=\"page.html#lp-h-1\">f</a></p><h1>A</h1>", "add", hids=["lp-h-1"],
     judge=["hids"], note="R4 counts links in the page pointing at lp-h-1: 'page.html#lp-h-1' points at another page")
case("b28-numeric-ids-body-links", "<p><a href=\"#1\">one</a> <a href=\"#2\">two</a></p><h1 id=\"1\">One</h1><h2 id=\"2\">Two</h2>", "add", hids=["1", "2"])
case("b29-body-links-land", "<p><a href=\"#keep\">k</a> <a href=\"#also\">a</a> <a href=\"#para\">p</a></p><p id=\"para\">target</p><h1 id=\"keep\">Keep</h1><h2 id=\"also\">Also</h2><h2>Third</h2>", "add",
     hids=["keep", "also", "lp-h-1"])
case("b30-id-on-p-same-as-heading-text", "<p id=\"lp-h-1\">x</p><h1>A</h1>", "add", hids=["lp-h-2"])
case("b31-heading-id-of-h4", "<p>x</p><h4 id=\"dup\">four</h4><h1 id=\"dup\">A</h1>", "add", note="an H4 (not listed) has the id: the H1 must not keep it")
case("b32-many-taken", "".join("<p id=\"lp-h-%d\">p</p>" % i for i in range(1, 40)) + "<h1>A</h1>", "add", hids=["lp-h-40"])
case("b33-form-named-id", "<p>x</p><form><input name=\"id\"></form><h1>A</h1>", "add", judge=["same"], note="a form whose .id is an element; nothing may throw")
case("b34-id-angle-quote", "<p>x</p><h1 id='a\"b'>A</h1><h2 id=\"c&lt;d&gt;\">B</h2><h2 id=\"e'f\">C</h2>", "add", hids=["lp-h-1", "lp-h-2", "lp-h-3"])
case("b35-id-hash-percent", "<p>x</p><h1 id=\"a#b\">A</h1><h2 id=\"50%\">B</h2>", "add", hids=["lp-h-1", "lp-h-2"])

# ---------------- C. lists with the class (R1, R3) ----------------
H = "<h1>Alpha</h1><p>lead</p><h2>Beta</h2><p>b</p><h2>Gamma</h2><p>g</p>"
HI = "<h1 id=\"a\">Alpha</h1><p>lead</p><h2 id=\"b\">Beta</h2><p>b</p><h2 id=\"g\">Gamma</h2><p>g</p>"
STALE = "<ul class=\"lp-toc\"><li><a href=\"#a\">Old alpha</a></li></ul>"
case("c01-class-on-p", "<p class=\"lp-toc\">not a list</p>" + H, "add", caret=["css", "p", 1, True], outline="Alpha[Beta,Gamma]")
case("c02-class-on-div-with-ul", "<div class=\"lp-toc\"><ul><li><a href=\"#zz\">Beta</a></li></ul></div>" + HI, "add", caret=["css", "p", 0, True])
case("c03-class-on-table", "<table class=\"lp-toc\"><tbody><tr><td>t</td></tr></tbody></table>" + HI, "add", caret=["css", "p", 0, True])
case("c04-class-toc-title-on-ul", "<ul class=\"lp-toc-title\"><li>x</li></ul>" + HI, "add", caret=["css", "p", 0, True])
case("c05-class-capitals", "<ul class=\"LP-TOC\"><li><a href=\"#a\">Alpha</a></li></ul>" + HI, "add", caret=["css", "p", 0, True])
case("c06-class-among-others", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"x lp-toc y\"><li><a href=\"#a\">Old</a></li></ul>"), "update", outline="Alpha[Beta,Gamma]")
case("c07-ol-with-class", HI.replace("<p>lead</p>", "<p>lead</p><ol class=\"lp-toc\"><li><a href=\"#a\">Old</a></li></ol>"), "update", outline="Alpha[Beta,Gamma]")
case("c08-attributes-on-list", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\" style=\"color:blue\" dir=\"rtl\" data-x=\"1\" title=\"mine\"><li><a href=\"#a\">Old</a></li></ul>"), "update")
case("c09-two-class-lists", HI.replace("<p>lead</p>", "<p>lead</p>" + STALE + "<p>between</p>" + STALE), "update", other=True)
case("c10-class-list-nested-in-class-list", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">A</a><ul class=\"lp-toc\"><li><a href=\"#b\">B</a></li></ul></li></ul>"), "update")
case("c11-class-list-in-cell", "<table><tbody><tr><td>" + STALE + "</td><td>x</td></tr></tbody></table>" + HI, "update", caret=["css", "p", 0, True])
case("c12-class-list-in-quote", "<blockquote>" + STALE + "</blockquote>" + HI, "update", caret=["css", "p", 0, True])
case("c13-class-list-in-person-li", "<ul><li>Mine" + STALE + "</li><li>two</li></ul>" + HI, "update", caret=["css", "p", 0, True])
case("c14-empty-class-list", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"></ul>"), "update", judge=["say"])
case("c15-empty-lines", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><br></li><li> </li><li><br><br></li></ul>"), "update")
case("c16-words-after-link", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">Alpha</a> (draft)</li></ul>"), "refuse", line=1)
case("c17-words-in-nested-line-3", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">Alpha</a><ul><li><a href=\"#b\">Beta</a></li><li>my note</li></ul></li></ul>"), "refuse", line=3)
case("c18-words-between-items", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">Alpha</a></li>stray words<li><a href=\"#b\">Beta</a></li></ul>"), "refuse", line=2)
case("c19-words-after-last-item", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">Alpha</a></li><li><a href=\"#b\">Beta</a></li>tail</ul>"), "refuse", line=3)
case("c20-external-link-line", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"https://example.org/\">Site</a></li></ul>"), "refuse", line=1)
case("c21-two-links-line", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">A</a><a href=\"#b\">B</a></li></ul>"), "refuse", line=1)
case("c22-picture-in-link", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">Alpha</a></li><li><a href=\"#b\"><img src=\"" + PIX + "\" alt=\"i\">Beta</a></li></ul>"), "refuse", line=2)
case("c23-paragraph-in-line", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><p><a href=\"#a\">Alpha</a></p></li></ul>"), "refuse", line=1)
case("c24-nested-ol-allowed", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">Alpha</a><ol><li><a href=\"#b\">Beta</a></li></ol></li></ul>"), "update")
case("c25-words-after-nested", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">Alpha</a><ul><li><a href=\"#b\">Beta</a></li></ul>after</li></ul>"), "refuse", line=1)
case("c26-bold-link-words", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\"><b>Alpha</b></a></li></ul>"), "update")
case("c27-br-and-space", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li> <a href=\"#a\">Alpha</a> <br> </li></ul>"), "update")
case("c28-nbsp-after-link", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">Alpha</a>&nbsp;</li></ul>"), "update", judge=["kind"],
     note="a no-break space after the link (what a browser leaves after a typed space): white space or words? I read white space")
case("c29-comment-in-line", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">Alpha</a><!-- note --></li></ul>"), "update", judge=["kind", "same"])
case("c30-heading-in-line", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">Alpha</a></li><li><h2>Inside</h2></li></ul>"), "refuse", line=2)
case("c31-line-with-id-linked", HI.replace("<p>lead</p>", "<p>lead <a href=\"#li1\">to line</a></p><ul class=\"lp-toc\"><li id=\"li1\"><a href=\"#a\">Alpha</a></li></ul>"), "update", judge=["links", "kind", "bodylinks"],
     note="a line of the list holds an id a link in the text goes to; replacing the lines loses it")
case("c32-javascript-line", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"javascript:window.__r3pwn=1\">Alpha</a></li></ul>"), "refuse", line=1)
case("c33-table-in-line", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><table><tbody><tr><td>t</td></tr></tbody></table></li></ul>"), "refuse", line=1)
case("c34-first-in-cell-second-top", "<table><tbody><tr><td>" + STALE + "</td></tr></tbody></table><p>lead</p>" + STALE + HI.replace("<p>lead</p>", "<p>after</p>"), "update", other=True,
     caret=["css", "p", 0, True])
case("c35-words-in-nested-ul-outside-li", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">Alpha</a><ul>loose<li><a href=\"#b\">Beta</a></li></ul></li></ul>"), "refuse", line=2)
case("c36-plain-words-line", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li>Alpha</li></ul>"), "refuse", line=1)
case("c37-link-of-spaces", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">  </a></li></ul>"), "update")
case("c38-caret-inside-list", HI.replace("<p>lead</p>", "<p>lead</p>" + STALE), "update", caret=["css", "ul.lp-toc a", 0, True])
case("c39-caret-in-title", HI.replace("<p>lead</p>", "<p>lead</p><p class=\"lp-toc-title\"><b>Contents</b></p>" + STALE), "update", caret=["css", "p.lp-toc-title", 0, True])
case("c40-heading-in-second-class-list", HI.replace("<p>lead</p>", "<p>lead</p>" + STALE + "<ul class=\"lp-toc\"><li><h3>Listed?</h3></li></ul>"), "update", other=True,
     outline="Alpha[Listed?,Beta,Gamma]", note="R5 lists headings everywhere but THE list; one inside the second class list is listed (the hand outline was mended after the run: the H3 stands before Beta)")
case("c41-javascript-entity-href", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"&#106;avascript:window.__r3pwn=1\">Alpha</a></li></ul>"), "refuse", line=1)
case("c42-hash-entity-href", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#&#x22;onmouseover=window.__r3pwn=1\">Alpha</a></li></ul>"), "update")
case("c43-title-only-no-list", HI.replace("<p>lead</p>", "<p>lead</p><p class=\"lp-toc-title\"><b>Contents</b></p>"), "add", judge=["same"],
     note="R9: a title left without its list is not used to find anything; a new list and a new title")
case("c44-onclick-on-class-list", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\" onclick=\"window.__r3pwn=1\"><li><a href=\"#a\">Old</a></li></ul>"), "update",
     note="the list's own attributes are kept (R8); nothing new may carry them")

# ---------------- D. the state Import leaves (R2) ----------------
IMP = "<h1>Alpha</h1><p>lead</p>%s<h2>Beta</h2><p>b</p><h2>Gamma</h2><p>g</p>"
OLD = "<ul><li><a href=\"#lp-h-1\">Alpha</a><ul><li><a href=\"#lp-h-2\">Beta</a></li><li><a href=\"#lp-h-3\">Gamma</a></li></ul></li></ul>"
case("d01-adopt", IMP % OLD, "adopt", hids=["lp-h-1", "lp-h-2", "lp-h-3"], outline="Alpha[Beta,Gamma]")
case("d02-id-on-h4-still-import", (IMP % OLD) + "<h4 id=\"four\">f</h4>", "adopt")
case("d03-id-on-p-still-import", (IMP % OLD).replace("<p>b</p>", "<p id=\"para\">b</p>"), "adopt")
case("d04-heading-with-id-person-list", (IMP % OLD).replace("<h2>Beta</h2>", "<h2 id=\"bb\">Beta</h2>"), "add", caret=["css", "p", 0, True])
case("d05-not-direct-child", (IMP % ("<blockquote>" + OLD + "</blockquote>")), "add")
case("d06-one-live-link", (IMP % OLD).replace("<p>b</p>", "<p id=\"lp-h-2\">b</p>"), "add")
case("d07-exactly-half", IMP % "<ul><li><a href=\"#q1\">Alpha</a></li><li><a href=\"#q2\">Beta</a></li><li><a href=\"#q3\">Shop</a></li><li><a href=\"#q4\">Tools</a></li></ul>", "add")
case("d08-three-of-five", IMP % "<ul><li><a href=\"#q1\">Alpha</a></li><li><a href=\"#q2\">Beta</a></li><li><a href=\"#q3\">Gamma</a></li><li><a href=\"#q4\">Shop</a></li><li><a href=\"#q5\">Tools</a></li></ul>", "adopt",
     outline="Alpha[Beta,Gamma]")
case("d09-person-words-line", IMP % "<ul><li><a href=\"#q1\">Alpha</a></li><li>buy milk</li></ul>", "add")
case("d10-external-link-in-old", IMP % "<ul><li><a href=\"#q1\">Alpha</a></li><li><a href=\"#q2\">Beta</a></li><li><a href=\"https://example.org/\">Gamma</a></li></ul>", "add", judge=["kind"],
     note="(a) says an external link is the person's (R3), so the list is not the old contents")
case("d11-old-is-ol", IMP % "<ol start=\"3\" style=\"margin:0\"><li><a href=\"#q1\">Alpha</a></li><li><a href=\"#q2\">Beta</a></li></ol>", "adopt")
case("d12-two-old", IMP % (OLD + "<p>mid</p>" + OLD), "twins", n=2)
case("d13-three-old", IMP % (OLD + "<p>m</p>" + OLD + "<p>n</p>" + OLD), "twins", n=3)
case("d14-object-key-fragments", "<h1>constructor</h1><p>lead</p><ul><li><a href=\"#constructor\">constructor</a></li><li><a href=\"#__proto__\">__proto__</a></li><li><a href=\"#toString\">toString</a></li></ul><h2>__proto__</h2><h2>toString</h2>",
     "adopt", hids=["constructor", "__proto__", "toString"])
case("d15-percent-fragment", "<h1>Caf\u00e9</h1><p>lead</p><ul><li><a href=\"#caf%C3%A9\">Caf\u00e9</a></li></ul>", "adopt", judge=["hids"], hids=["caf\u00e9"],
     note="R4 restores 'the fragment': written caf%C3%A9 (has %, unfit) or decoded caf\u00e9? decoded is what the link meant")
case("d16-dup-words-restore", "<h1>Notes</h1><p>l</p><ul><li><a href=\"#n1\">Notes</a><ul><li><a href=\"#n2\">Notes</a></li><li><a href=\"#n3\">Notes</a></li></ul></li></ul><h2>Notes</h2><h2>Notes</h2>",
     "adopt", hids=["n1", "n2", "n3"])
case("d17-dup-words-reordered", "<h1>Notes</h1><p>l</p><ul><li><a href=\"#n1\">Notes</a></li><li><a href=\"#x\">Other</a></li><li><a href=\"#n2\">Notes</a></li></ul><h2>Other</h2><h2>Notes</h2>",
     "adopt", hids=["n1", "x", "n2"])
case("d18-picture-in-old", IMP % "<ul><li><a href=\"#q1\">Alpha</a></li><li><img src=\"" + PIX + "\"></li></ul>", "add")
case("d19-contents-title-not-used", IMP % "<p>Contents</p><ul><li><a href=\"#q1\">Shop</a></li><li><a href=\"#q2\">Tools</a></li></ul>", "add")
case("d20-wr-fragment", "<h1>Alpha</h1><p>lead</p><ul><li><a href=\"#wr-x\">Alpha</a></li></ul>", "adopt", hids=["lp-h-1"])
case("d21-lp-h-restore-with-body-link", "<h1>Alpha</h1><p>see <a href=\"#lp-h-7\">alpha</a></p><ul><li><a href=\"#lp-h-7\">Alpha</a></li></ul>", "adopt", hids=["lp-h-7"],
     caret=["css", "p", 0, True])
case("d22-quote-fragment", "<h1>Alpha</h1><p>lead</p><ul><li><a href='#a\"b'>Alpha</a></li></ul>", "adopt", hids=["lp-h-1"])
case("d23-roundtrip-manual", MANUAL, "add", roundtrip=True)
case("d24-roundtrip-twice", SIMPLE, "add", roundtrip=2)
case("d25-roundtrip-then-typing", SIMPLE + "<p>See <a href=\"#x\">x</a></p>", "add", roundtrip=True)
case("d26-one-link-old", "<h1>Alpha</h1><p>lead</p><ul><li><a href=\"#zz\">Alpha</a></li></ul><h2>Beta</h2>", "adopt", outline="Alpha[Beta]")
case("d27-nbsp-words-match", "<h1>Big&nbsp;&nbsp;deal</h1><p>lead</p><ul><li><a href=\"#zz\">Big deal</a></li></ul>", "adopt")
case("d28-case-differs", "<h1>Alpha</h1><p>lead</p><ul><li><a href=\"#zz\">ALPHA</a></li></ul>", "add", judge=["kind"],
     note="'the words of a heading': I read the comparison as exact (case and all)")
case("d29-javascript-old-link", "<h1>Alpha</h1><p>lead</p><ul><li><a href=\"javascript:window.__r3pwn=1\">Alpha</a></li></ul>", "add", judge=["kind"],
     note="is a javascript: link dead (no fragment)? either way it must not reach the new list or run")
case("d30-old-list-with-own-attrs-on-li", "<h1>Alpha</h1><p>lead</p><ul><li style=\"color:red\" onclick=\"window.__r3pwn=1\"><a href=\"#zz\" title=\"t\" onmouseover=\"window.__r3pwn=2\">Alpha</a></li></ul>", "adopt",
     note="adopted: the old lines are the module's; their attributes must not reach the new lines")

# ---------------- E. caret and selection ----------------
case("e01-caret-mid-cell", "<h1>T</h1><table><tbody><tr><td>one</td><td>two</td></tr></tbody></table><h2>B</h2>", "add", caret=["css", "td", 1, True], judge=["same"])
case("e02-caret-in-person-li", "<h1>T</h1><ul><li>one</li><li>two</li></ul><h2>B</h2>", "add", caret=["css", "li", 0, True], judge=["same"])
case("e03-caret-mid-heading", "<h1>Title words</h1><p>x</p><h2>B</h2>", "add", caret=["text", "Title words", 5], judge=["same"])
case("e04-selected-whole-heading", "<h1>Title words</h1><p>x</p><h2>Second</h2>", "add", caret=["sel", "Title words", "Title words"])
case("e05-selection-heading-to-para", "<h1>Title words</h1><p>body text</p><h2>Second</h2>", "add", caret=["sel", "words", "body"])
case("e06-select-all", SIMPLE, "add", caret=["selall"], note="Ctrl+A then Contents: the document must not be replaced")
case("e07-picture-selected", "<h1>T</h1><p>a <img src=\"" + PIX + "\" alt=\"i\"> b</p><h2>B</h2>", "add", caret=["selnode", "img", 0])
case("e08-cells-selected", "<h1>T</h1><table><tbody><tr><td>one</td><td>two</td></tr></tbody></table><h2>B</h2>", "add", caret=["sel", "one", "two"])
case("e09-selection-in-list-link", HI.replace("<p>lead</p>", "<p>lead</p>" + STALE), "update", caret=["sel", "Old", "alpha"])
case("e10-selection-into-list", HI.replace("<p>lead</p>", "<p>lead</p>" + STALE), "update", caret=["sel", "lead", "Old"])
case("e11-caret-in-heading-link", "<h1>T <a href=\"https://example.org\">link</a></h1><p>x</p><h2>B</h2>", "add", caret=["text", "link", 2], judge=["same"])
case("e12-caret-in-pre", "<h1>T</h1><pre>code line</pre><h2>B</h2>", "add", caret=["css", "pre", 0, True], judge=["same"])
case("e13-caret-after-picture", "<h1>T</h1><p>a <img src=\"" + PIX + "\"></p><h2>B</h2>", "add", caret=["css", "p", 0, True])
case("e14-caret-last-cell-last-block", "<h1>T</h1><h2>B</h2><table><tbody><tr><td>x</td><td>end</td></tr></tbody></table>", "add", caret=["css", "td", 1, True], judge=["same"])
case("e15-caret-nested-quote", "<h1>T</h1><blockquote><blockquote><p>deep</p></blockquote></blockquote><h2>B</h2>", "add", caret=["css", "p", 0, True], judge=["same"])
case("e16-caret-end-last-heading", "<h1>T</h1><p>x</p><h2>Last</h2>", "add", caret=["css", "h2", 0, True])
case("e17-real-click", "<h1>T</h1><p>Click into this paragraph please.</p><h2>B</h2>", "add", caret=["click", "p", 0])
case("e18-ctrl-end", "<h1>T</h1><p>x</p><h2>B</h2><p>last words</p>", "add", caret=["clickkey", "p", 0, "Control+End"])
case("e19-google-wrapper-caret", GDOCS, "add", caret=["css", "p", 1, True], judge=["same"])
case("e20-backward-selection", "<h1>Title words</h1><p>body text</p><h2>Second</h2>", "add", caret=["selback", "words", "body"])
case("e21-empty-li-caret", "<h1>T</h1><ul><li>one</li><li><br></li></ul><h2>B</h2>", "add", caret=["css", "li", 1, False], judge=["same"])
case("e22-caret-in-body-link", "<h1>T</h1><p>go <a href=\"#zz\">there</a> now</p><h2>B</h2>", "add", caret=["text", "there", 2], judge=["same"])
case("e23-selection-word-para", "<h1>T</h1><p>keep these words</p><h2>B</h2>", "add", caret=["sel", "these", "these"])
case("e24-select-all-update", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["js", "pe.querySelectorAll('h2')[1].textContent = 'Way'; return true"]], caret=["selall"])
case("e25-selection-across-cell-and-para", "<h1>T</h1><table><tbody><tr><td>cellword</td></tr></tbody></table><p>paraword</p><h2>B</h2>", "add", caret=["sel", "cellword", "paraword"])

# ---------------- F. what must never become markup ----------------
case("f01-heading-attrs-not-copied", "<p>x</p><h1 class=\"big\" style=\"color:red\" data-x=\"&quot;&gt;&lt;img src=x onerror=window.__r3pwn=1&gt;\" title=\"t\">A</h1>", "add")
case("f02-id-attribute-break", "<p>x</p><h1 id='x\" onmouseover=\"window.__r3pwn=1'>A</h1>", "add", hids=["lp-h-1"])
case("f03-id-markup", "<p>x</p><h1 id=\"&lt;img src=x onerror=window.__r3pwn=1&gt;\">A</h1>", "add", hids=["lp-h-1"])
case("f04-id-javascript-colon", "<p>x</p><h1 id=\"javascript:window.__r3pwn=1\">A</h1><h2>B</h2>", "add", hids=["javascript:window.__r3pwn=1", "lp-h-1"], tap=["A", 1])
case("f05-heading-holds-js-link", "<p>x</p><h1>A <a href=\"javascript:window.__r3pwn=1\">b</a></h1>", "add")
case("f06-heading-markup-words", "<p>x</p><h1>&lt;/ul&gt;&lt;script&gt;window.__r3pwn=1&lt;/script&gt;</h1><h2>&lt;img src=x onerror=\"window.__r3pwn=1\"&gt;</h2>", "add")
case("f07-heading-with-lp-toc-class", "<p>x</p><h1 class=\"lp-toc\">A</h1><h2>B</h2>", "add", outline="A[B]")
case("f08-heading-onclick", "<p>x</p><h1 onclick=\"window.__r3pwn=1\">A</h1>", "add")
case("f09-svg-in-heading", "<p>x</p><h1>A <svg width=\"10\" height=\"10\"><a href=\"#q\"><text>s</text></a></svg></h1><h2>B</h2>", "add", judge=["same"])
case("f10-heading-words-entities", "<p>x</p><h1>&amp;lt;b&amp;gt; &amp;amp; &#39;q&#39;</h1>", "add", outline="&lt;b&gt; &amp; 'q'")
case("f11-heading-script-text", "<p>x</p><h1>Head<style>h1{color:red}</style></h1>", "add", judge=["outline"], note="a style element's text is textContent (R6)")
case("f12-tap-proto", "<p>x</p><h1 id=\"__proto__\">A</h1><h2>B</h2>", "add", hids=["__proto__", "lp-h-1"], tap=["B", 1])
case("f13-unicode-tag-like", "<p>x</p><h1>\uff1cscript\uff1e</h1>", "add")
case("f14-attr-name-in-heading-words", "<p>x</p><h1>onclick=\"x\" href=\"javascript:1\"</h1>", "add")
case("f15-old-list-crafted-attr-name", "<h1>Alpha</h1><p>lead</p><ul><li><a href=\"#zz\" x-onload=\"1\" onfocus=\"window.__r3pwn=1\" autofocus>Alpha</a></li></ul>", "adopt")

# ---------------- G. sequences ----------------
case("g01-ctrl-z", SIMPLE, "add", undo="key")
case("g02-type-then-update-undo", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["caret", "css", "h2", 1, True], ["type", " two"]], caret=["css", "h2", 0, True],
     outline="Report[Background[Detail],Method two]")
case("g03-reopen-rename-update", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["save"], ["js", "pe.querySelector('h3').textContent = 'Details'; return true"]], caret=["css", "h2", 0, True])
case("g04-list-cut-in-half", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["js", "var l = pe.querySelector('ul.lp-toc'); var li = l.children[0].querySelector('ul'); li.parentNode.removeChild(li); return true"]],
     caret=["css", "h2", 0, True], outline="Report[Background[Detail],Method]")
case("g05-list-split-in-two", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["js", "var l = pe.querySelector('ul.lp-toc'), sub = l.querySelector('ul'), n = document.createElement('ul'); n.className = 'lp-toc'; while (sub.children.length > 1) n.appendChild(sub.children[1]); var p = document.createElement('p'); p.textContent = 'gap'; l.parentNode.insertBefore(p, l.nextSibling); p.parentNode.insertBefore(n, p.nextSibling); return true"]],
     caret=["css", "h2", 0, True], other=True)
case("g06-typed-words-after-line", SIMPLE, "refuse", line=3, setup=[["caret", "css", "p", 0, True], ["press"], ["caret", "css", "ul.lp-toc li li", 0, True], ["type", " see p4"]], caret=["css", "h2", 0, True])
case("g07-typed-in-link-text", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["caret", "css", "ul.lp-toc a", 1, True], ["key", "ArrowLeft"], ["type", "X"]], caret=["css", "h2", 0, True],
     judge=["kind"], note="R3: words inside a line's link are the module's; typed at the link's end a letter may fall outside it")
case("g08-press-undo-redo", SIMPLE, "add", redo=True)
case("g09-press-thrice", SIMPLE, "add", presses=3)
case("g10-caret-into-list-press", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"]], caret=["css", "ul.lp-toc a", 2, True])
case("g11-title-deleted", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["js", "var t = pe.querySelector('p.lp-toc-title'); t.parentNode.removeChild(t); return true"]], caret=["css", "h2", 0, True])
case("g12-title-changed", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["js", "pe.querySelector('p.lp-toc-title').textContent = 'In this report'; return true"]], caret=["css", "h2", 0, True])
case("g13-all-headings-gone", SIMPLE, "none", setup=[["caret", "css", "p", 0, True], ["press"], ["js", "Array.prototype.slice.call(pe.querySelectorAll('h1,h2,h3')).forEach(function (h) { var p = document.createElement('p'); p.textContent = h.textContent; h.parentNode.replaceChild(p, h); }); return true"]])
case("g14-class-taken-off", SIMPLE, "add", setup=[["caret", "css", "p", 0, True], ["press"], ["js", "pe.querySelector('ul.lp-toc').removeAttribute('class'); return true"]], caret=["css", "h2", 1, True],
     note="the class gone and the ids live: the list is the person's now (R2); a new list")
case("g15-other-doc", SIMPLE, "add", setup=[["caret", "css", "p", 0, True], ["press"], ["open", "<h1>Other</h1><p>o</p><h2>Two</h2>"]], outline="Other[Two]")
case("g16-enter-in-list-line", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["caret", "css", "ul.lp-toc a", 3, True], ["key", "End"], ["key", "Enter"]], caret=["css", "h2", 0, True],
     note="Enter at the end of the last line makes an empty line: nobody's (R3)")
case("g17-delete-line-by-keys", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["seltext", "Method"], ["key", "Backspace"], ["key", "Backspace"]], caret=["css", "h2", 0, True],
     judge=["kind"], note="the words of a line's link deleted with keys: an empty line, or an emptied link")
case("g18-press-after-undo-of-update", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["js", "pe.querySelector('h3').textContent = 'D2'; return true"], ["caret", "css", "h2", 0, True], ["press"], ["undo"]], caret=["css", "h2", 0, True])
case("g19-heading-pasted-in-list", SIMPLE, "refuse", line=2, setup=[["caret", "css", "p", 0, True], ["press"], ["js", "var li = pe.querySelectorAll('ul.lp-toc li')[1]; li.appendChild(document.createTextNode(' extra')); return true"]])
case("g20-import-of-class-list-in-cell", "<table><tbody><tr><td><p>c</p></td></tr></tbody></table>" + SIMPLE, "add", caret=["css", "p", 0, True], roundtrip=True, judge=["roundtrip"],
     note="a list put in a cell is not a direct child of the page: after Import a second list is the ruling (R2)")

# ---------------- batch 2: written AFTER reading the modules, aimed at what they do ----------------
def case2(id, doc, kind, **kw):
    kw["after"] = True
    case(id, doc, kind, **kw)


# the class is set on an adopted list with setAttribute, outside the browser's Undo
case2("h01-adopt-undo-class", IMP % OLD, "adopt", note="adopted: Undo must give back the list as it was, without the class")
# gap() reads previousElementSibling / nextElementSibling: on paper the page holds .lp-gap gutters between blocks
LONG = "<h1>Long</h1>" + "".join("<p>Paragraph %d with enough words to fill some of a line on paper.</p>" % i for i in range(1, 60)) + "<h2>Middle</h2>" + "".join("<p>More %d.</p>" % i for i in range(1, 40)) + "<h2>End</h2>"
case2("h02-paged-a4-insert-undo", LONG, "add", setup=[["paper", "a4"]], caret=["css", "p", 40, True])
case2("h03-paged-a4-update-undo", LONG, "update", setup=[["paper", "a4"], ["caret", "css", "p", 0, True], ["press"], ["js", "pe.querySelectorAll('h2')[1].textContent = 'Finish'; return true"]], caret=["css", "h2", 0, True])
case2("h04-paged-caret-after-gap", LONG, "add", setup=[["paper", "a5"]], caret=["aftergap"])
case2("h05-paged-list-before-gap", "<h1>T</h1><p>x</p><ul>" + "".join("<li>item %d</li>" % i for i in range(1, 50)) + "</ul><h2>B</h2>", "add", setup=[["paper", "a5"]], caret=["css", "li", 3, True], judge=["same"])
# insertHTML into a context the browser styles (Google Docs' bold wrapper)
case2("h06-google-wrapper-update", GDOCS, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["js", "pe.querySelectorAll('h2')[1].textContent = 'Rain'; return true"]], caret=["css", "h1", 0, True])
# an id="" counts as an id in find(): the state Import leaves is then missed
case2("h07-empty-id-not-import-state", (IMP % OLD).replace("<h2>Beta</h2>", "<h2 id=\"\">Beta</h2>"), "add", prefer="adopt",
      note="R2: 'no H1-H3 in the page has an id'. Is id=\"\" an id? I read it as none")
# lineOf(): the person formats the list with Writer's own buttons, typing no words
case2("h08-list-made-bold", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["selectlist"], ["label", "B"], ["js", "pe.querySelectorAll('h2')[1].textContent = 'Ways'; return true"]],
      caret=["css", "h2", 0, True], judge=["kind", "say", "same", "outline", "links", "count", "element", "ids", "kept"], note="bold put on the whole list with B: are those words of the person's own?")
case2("h09-list-highlighted", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["selectlist"], ["title", "Highlight selection (yellow marker); again to remove it"]],
      caret=["css", "h2", 0, True], judge=["kind", "say", "same", "outline", "links", "count", "element", "ids", "kept"])
case2("h10-list-line-indented", SIMPLE, "refuse", line=4, setup=[["caret", "css", "p", 0, True], ["press"], ["caret", "css", "ul.lp-toc a", 3, True], ["title", "Indent more"]],
      caret=["css", "h2", 0, True], judge=["say"], note="(R3: anything in the UL outside an LI is the person's, so refused by the ruling; the sentence says 'words of your own' of an indent) a line indented with Indent more (the browser nests a list in the list)")
case2("h11-list-centred", SIMPLE, "refuse", line=1, setup=[["caret", "css", "p", 0, True], ["press"], ["selectlist"], ["title", "Align center"]],
      caret=["css", "h2", 0, True], judge=["say"], note="(R3: the browser puts a centred line in a paragraph, which is the person's; the sentence says 'words of your own')")
case2("h12-list-struck", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["selectlist"], ["title", "Strikethrough"]],
      caret=["css", "h2", 0, True], judge=["kind", "say", "same", "outline", "links", "count", "element", "ids", "kept"])
# INSIDE lists img, table, lists, blocks: not other pictures
case2("h13-svg-in-line-link", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">Alpha <svg width=\"8\" height=\"8\"><circle r=\"4\" cx=\"4\" cy=\"4\"></circle></svg></a></li></ul>"), "refuse", line=1,
      judge=["say", "same"], note="R3: a line holding a picture is the person's. Import drops SVG, so only a stored document has one")
case2("h14-anchor-span-in-line", HI.replace("<p>lead</p>", "<p>lead <a href=\"#mark\">mark</a></p><ul class=\"lp-toc\"><li><a href=\"#a\"><span id=\"mark\">Alpha</span></a></li></ul>"), "update",
      judge=["bodylinks"], note="an id inside a line's link that a link in the text goes to")
# the 'Undo cannot' branch: the person presses Undo anyway
case2("h15-cannot-undo-then-undo", "<h1>T</h1><p>x</p><blockquote>quoted</blockquote>", "add", setup=[["caret", "css", "p", 0, True], ["type", " typed"]], caret=["css", "blockquote", 0, True], undoAnyway=True,
      judge=["undoAnyway"], note="said 'Undo cannot take it out here'; a person who presses Undo then loses what they typed before")
case2("h16-no-caret-starts-with-list", "<ul><li>x</li></ul><h2>A</h2><p>a</p>", "add", caret=["none"])
case2("h17-text-node-at-page-level", "<h1>T</h1>loose words<h2>B</h2>", "add", caret=["text", "loose", 2], judge=["same"])
# R.ids: restore by occurrence counts every heading of those words, also the ones that kept their own id
case2("h18-restore-occurrence-with-kept", "<h1>Notes</h1><p>l</p><ul class=\"lp-toc\"><li><a href=\"#n1\">Notes</a></li><li><a href=\"#n2\">Notes</a></li><li><a href=\"#n3\">Notes</a></li></ul><h2 id=\"own\">Notes</h2><h2>Notes</h2>",
      "update", hids=["n1", "own", "n3"])
# found() and has[]: the whole document, Lantern's own elements included
case2("h19-old-fragment-is-app-id", "<h1>Alpha</h1><p>lead</p><ul><li><a href=\"#APPID\">Alpha</a></li></ul><h2>Beta</h2>", "add", appid=True, judge=["kind"],
      note="an old line's fragment is the id of one of Lantern's own elements: live by (c), so the list is the person's")
# the tap: a stale line (its heading gone) is left alone, and the hash takes Writer away
case2("h20-tap-stale-line", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"]], caret=["css", "h2", 0, True], tapStale=True, judge=["tapStale"])
# the list is the page's only child after the headings are gone
case2("h21-only-list-left", SIMPLE, "none", setup=[["caret", "css", "p", 0, True], ["press"], ["js", "Array.prototype.slice.call(pe.children).forEach(function (e) { if (!/lp-toc/.test(e.className)) pe.removeChild(e); }); return true"]])
# nested class list inside a person's list inside THE list? two marked, nested in a person's list
case2("h22-class-list-inside-person-list-inside-quote", "<blockquote><ul><li>a<ul class=\"lp-toc\"><li><a href=\"#zz\">Old</a></li></ul></li></ul></blockquote>" + HI, "update", caret=["css", "p", 0, True])
case2("h23-heading-in-person-li-before-class-list", "<ul><li><h2>In list</h2></li></ul><ul class=\"lp-toc\"><li><a href=\"#zz\">x</a></li></ul>" + HI, "update", caret=["css", "p", 0, True], outline="In list,Alpha[Beta,Gamma]")
case2("h24-heading-text-zwsp-only", "<h1>A</h1><p>x</p><h2>\u200b</h2><h2>B</h2>", "add", judge=["outline"], note="a zero-width space is not white space in R6: the heading has 'words'")
case2("h25-li-only-nested-list", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><ul><li><a href=\"#b\">Beta</a></li></ul></li></ul>"), "update")
case2("h26-adopt-in-paged", IMP % OLD, "adopt", setup=[["paper", "a5"]])
case2("h27-refuse-after-adopt-state", IMP % "<ul><li><a href=\"#q1\">Alpha</a></li><li><a href=\"#q2\">Beta</a> mine</li></ul>", "add", note="the old list has the person's words: not the old contents (a), a new list")
case2("h28-typed-space-after-line", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["caret", "css", "ul.lp-toc li li", 0, True], ["type", " "]], caret=["css", "h2", 0, True],
      note="a space typed after a line (the browser writes a no-break space): white space, not words")
case2("h29-enter-at-line-start", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["caret", "css", "ul.lp-toc a", 2, False], ["key", "Enter"]], caret=["css", "h2", 0, True], judge=["kind", "say"])

# update = the list's contents selected and one insertHTML: the browser keeps pieces of odd first or last lines
FLAT = "<h1>Guide</h1><p>Intro.</p><h1>Tools</h1><p>t</p><h1>Steps</h1><p>s</p>"
case2("h30-enter-after-last-flat-line", FLAT, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["caret", "css", "ul.lp-toc a", 2, True], ["key", "End"], ["key", "Enter"]], caret=["css", "h1", 1, True])
case2("h31-enter-at-first-line-start", SIMPLE, "update", setup=[["caret", "css", "p", 0, True], ["press"], ["caret", "css", "ul.lp-toc a", 0, False], ["key", "Home"], ["key", "Enter"]], caret=["css", "h2", 0, True])
case2("h32-first-line-emptied", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><br></li><li><a href=\"#b\">Beta</a></li></ul>"), "update")
case2("h33-last-line-empty-nested", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">Alpha</a><ul><li><a href=\"#b\">Beta</a></li><li><br></li></ul></li></ul>"), "update")
case2("h34-two-empty-lines-end", HI.replace("<p>lead</p>", "<p>lead</p><ul class=\"lp-toc\"><li><a href=\"#a\">Alpha</a></li><li><br></li><li><br></li></ul>"), "update")

with open(os.path.join(HERE, "cases.json"), "w", encoding="utf-8") as f:
    json.dump(C, f, indent=1, ensure_ascii=False)
print(len(C), "cases")
