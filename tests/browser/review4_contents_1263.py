# review4_contents_1263.py -- the fourth review of Writer's contents list (WRITER_CONTENTS_READ, WRITER_CONTENTS; order
# c1 and its mend c1b, 2026-12-19/20), by a reviewer who did not write it and did not read the three reviews before.
# Aimed at the mend: the read-back after an update (the step taken back and the lines put by DOM calls, said "Undo
# cannot take it out here"), the restore from a copy, and the undo/redo listener that takes the class and the ids
# off an adopted (imported) list. Each case is a list of steps; the page is recorded after every step and the status
# line after every press; then the case's checks are run on what was recorded. Cases and what they recorded go to
# tests/fixtures/review4_1263_contents/cases.json (written on each run when REVIEW4_WRITE=1).
# Usage: python3 tests/browser/review4_contents_1263.py [candidate inner source] (default src/lantern.inner.html)
# Ends ALL REVIEW4 CONTENTS 1263 CHECKS PASS only when every must-hold case holds; judgement cases print JUDG.
import sys, os, re, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import ev, Served, source, start, open_doc, press, sync_playwright

TC = "Insert a contents list of the headings, or bring the one there up to date"
SAY = "() => { var e = document.getElementById('wr-contents-say'); return e ? e.textContent : null; }"
FIX = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "fixtures", "review4_1263_contents", "cases.json")
NOUNDO = "Undo cannot take it out here"


def noid(h):
    """the page with the heading ids taken off (R10: ids given by a press stay after Undo; they show nothing)"""
    return re.sub(r'(<h[1-3][^>]*?) id="[^"]*"', r"\1", h or "")


ADOPT = '<h1>Report</h1><p>Intro.</p><ul><li><a href="#report">Report</a><ul><li><a href="#one">One</a></li></ul></li></ul><h2>One</h2><p>a</p>'
ADOPT2 = ADOPT + '<h2>Two</h2><p>b</p>'
THREE = '<h1>Report</h1><p>Intro.</p><h2>One</h2><p>a</p><h2>Two</h2><p>b</p>'
L1 = '<li><a href="#x">Old</a></li>'
SCHOOL = ('<h1>Year 6 report</h1><p>Pupil: <b>Sam</b>. Term: <i>autumn</i>.</p><p><br></p><h2>English</h2><p>Reads well; see '
          '<a href="https://example.org/books">the book list</a>.</p><h2>Maths</h2><table><tbody><tr><th>Test</th><th>Mark</th></tr>'
          '<tr><td>Fractions</td><td>18/20</td></tr></tbody></table><h3>Times tables</h3><p>All to 12.</p><h2>Science</h2>'
          '<p><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="plant"> Grew beans.</p>')
MANUAL = ('<h1>Pump manual</h1><p>Read first.</p><h2>Fitting</h2><h3>Tools</h3><p>t</p><h3>Steps</h3><ol><li>Shut the valve.</li>'
          '<li>Fit the pump.</li></ol><h2>Running</h2><h3>Priming</h3><p>p</p><h2>Faults</h2><p>f</p>')

# each case: name, must (True: must hold; False: judgement), steps, checks (fn(rec) -> (ok, info)), note
CASES = []


def case(name, must, steps, check, note):
    CASES.append({"name": name, "must": must, "steps": steps, "check": check, "note": note})


# --- (a) the read-back's fallback: Enter at the end of the last line, then press
def c_enter(r):
    s = r["say"][-1] or ""
    after = r["html"]
    one = all(h.count('class="lp-toc"') == 1 and h.count("<li><br></li>") == 0 for h in after[6:])
    return NOUNDO in s and one and after[7] == after[6], [s]
case("a-enter-at-end-then-press", True,
     [["open", THREE], ["caret", "p", 0, True], ["press"], ["caret", "ul.lp-toc li", 2, True], ["key", "End"], ["key", "Enter"],
      ["press"], ["press", "Undo"], ["press", "Redo"], ["press", "Redo"]],
     c_enter, "the empty line taken by the fallback; told Undo cannot; Undo then Redo give back no line nobody typed")


def c_fb_typed(r):
    h = r["html"]
    # after the press (index 7): Undo takes the person's own typing back, the list stays as made; Redo gives it back
    return NOUNDO in (r["say"][-1] or "") and h[8] == h[7].replace("b mine", "b") and h[10] == h[7], [h[7], h[8], h[9]]
case("a-fallback-then-undo-redo-of-earlier-typing", True,
     [["open", THREE], ["caret", "p", 0, True], ["press"], ["caret", "ul.lp-toc li", 2, True], ["key", "Enter"],
      ["caret", "p", 3, True], ["type", " mine"], ["press"], ["press", "Undo"], ["press", "Redo"], ["press", "Redo"]],
     c_fb_typed, "the person's step before the press is still theirs to undo and redo; no text nobody typed")


def c_fb_redo(r):
    h = r["html"]
    return h[8] == h[7] and h[9] == h[7], [h[7], h[8], h[9]]
case("a-fallback-then-redo-at-once", True,
     [["open", THREE], ["caret", "p", 0, True], ["press"], ["caret", "ul.lp-toc li", 2, True], ["key", "Enter"],
      ["caret", "p", 3, True], ["type", " mine"], ["press"], ["key", "Control+y"], ["press", "Redo"]],
     c_fb_redo, "Redo after the fallback (the step it took back is on the redo stack) must not put it in again")


def c_fb_saved(r):
    return r["stored"][-1] is not None and noid(r["stored"][-1]) == noid(r["reopened"][-1]) and "<li><br></li>" not in r["stored"][-1], [r["stored"][-1]]
case("a-fallback-then-saved", True,
     [["open", THREE], ["caret", "p", 0, True], ["press"], ["caret", "ul.lp-toc li", 2, True], ["key", "Enter"], ["press"], ["saveopen"]],
     c_fb_saved, "Writer's own save after the DOM put holds the page as it is")

# --- (a) updates in odd places, after the person typed: one Undo gives the page before the press
for nm, mid in [("in-a-cell", '<table><tbody><tr><td><ul class="lp-toc">' + L1 + '</ul></td><td>cell</td></tr></tbody></table>'),
                ("in-a-quote", '<blockquote><ul class="lp-toc">' + L1 + '</ul></blockquote>'),
                ("line-with-style", '<ul class="lp-toc"><li style="color:red"><a href="#x">Old</a></li></ul>'),
                ("link-with-title", '<ul class="lp-toc"><li><a href="#x" style="color:green" title="t">Old</a></li></ul>'),
                ("nested-ol", '<ul class="lp-toc"><li><a href="#x">Old</a><ol><li><a href="#y">Sub</a></li></ol></li></ul>'),
                ("empty-first-line", '<ul class="lp-toc"><li><br></li>' + L1 + '</ul>'),
                ("only-an-empty-line", '<ul class="lp-toc"><li><br></li></ul>'),
                ("br-between-lines", '<ul class="lp-toc">' + L1 + '<br>' + L1 + '</ul>'),
                ("ol-with-style", '<ol class="lp-toc" style="color:red">' + L1 + '</ol>')]:
    def c_upd(r):
        h, s = r["html"], r["say"][-1] or ""
        if NOUNDO in s:
            return True, [s]
        return noid(h[4]) == noid(h[2]) and noid(h[5]) == noid(h[0]), [s, h[2], h[4]]
    case("a-update-" + nm, True,
         [["open", '<h1>Report</h1><p>Intro.</p>' + mid + '<h2>One</h2><p>a</p>'], ["caret", "p", 0, True], ["type", " typed"], ["press"],
          ["press", "Undo"], ["press", "Undo"]], c_upd, "one Undo: the page as before the press; a second: the typing out")

# --- (b) adoption: the undo/redo listener
def c_adopt_tb(r):
    h = r["html"]
    return h[3] == h[1] and h[4] == h[2] and h[5] == h[1], [h[1], h[3], h[4]]
case("b-adopt-toolbar-undo-redo-undo", True,
     [["open", ADOPT2], ["caret", "p", 1, True], ["press"], ["press", "Undo"], ["press", "Redo"], ["press", "Undo"]],
     c_adopt_tb, "toolbar Undo gives the imported page exactly; Redo the press exactly")


def c_adopt_cz(r):
    h = r["html"]
    return h[4] == h[2] and h[5] == h[1] and h[6] == h[2] and h[7] == h[3], [h[2], h[4]]
case("b-adopt-ctrlz-after-earlier-typing", True,
     [["open", ADOPT2], ["caret", "p", 1, True], ["type", " x"], ["press"], ["key", "Control+z"], ["key", "Control+z"],
      ["key", "Control+y"], ["key", "Control+y"]],
     c_adopt_cz, "Ctrl+Z, Ctrl+Y: each step its own, the person's typing kept apart from the press")


def c_same_lines(r):
    h = r["html"]
    return h[5] == h[2], {"after press": h[2], "after one Ctrl+Z of the typing": h[5]}
case("b-adopt-same-lines-then-undo-of-later-typing", True,
     [["open", ADOPT], ["caret", "p", 1, True], ["press"], ["caret", "p", 1, True], ["type", " more"], ["key", "Control+z"]],
     c_same_lines, "Import of an unchanged document: the new lines equal the old. An Undo of typing done after the press must take back the typing only")


def c_same_head(r):
    h = r["html"]
    return h[5] == h[2], {"after press": h[2], "after one Ctrl+Z of X": h[5]}
case("b-adopt-same-lines-heading-edited-then-undo", True,
     [["open", ADOPT], ["caret", "p", 1, True], ["press"], ["caret", "h2", 0, True], ["type", "X"], ["key", "Control+z"]],
     c_same_head, "the person typed into a heading after the press; one Undo takes back that letter, not the press's class and ids")


def c_two_docs(r):
    h = r["html"]
    return 'href="#q"' in h[7] and h[7].count("lp-toc") == 1, [h[7]]
case("b-two-documents", True,
     [["open", '<h1>Report</h1><p>Intro.</p><ul><li><a href="#report">Report</a></li></ul><p>z</p>'], ["caret", "p", 1, True], ["press"],
      ["open", '<h1>Other</h1><p>o</p><ul class="lp-toc"><li><a href="#q">Q</a></li></ul>'], ["caret", "p", 0, True], ["press"],
      ["key", "Control+z"], ["key", "Control+z"]],
     c_two_docs, "an adoption in one document; the other document's Undo touches only its own list")


def c_ws(r):
    s = r["say"][-1] or ""
    h = r["html"]
    return (NOUNDO in s and h[3] == h[2]) or (NOUNDO not in s and h[3] == h[1]), [s, h[2], h[3]]
case("b-adopt-list-written-with-newlines", True,
     [["open", '<h1>Report</h1><p>Intro.</p><ul>\n<li><a href="#report">Report</a>\n<ul>\n<li><a href="#one">One</a></li>\n</ul>\n</li>\n</ul><h2>One</h2><p>a</p>'],
      ["caret", "p", 1, True], ["press"], ["press", "Undo"]],
     c_ws, "an imported .html written by hand (new lines between the tags; writerClean keeps them): the status line true either way")

# --- (c) ordinary documents
def c_school(r):
    h, st = r["html"], r["stored"][-1] or ""
    ok = 'class="lp-toc"' in h[2] and h[2].count("<table>") == 1 and "18/20" in h[2] and 'href="https://example.org/books"' in h[2] and "<img" in h[2] \
        and "<b>Sam</b>" in h[2] and r["say"][0] == "Contents added: 5 headings." and noid(h[3]) == noid(h[0])
    ok = ok and r["say"][1] == "Contents added: 5 headings." and r["say"][2] == "Contents brought up to date: 6 headings." and r["say"][3] == "Contents brought up to date: 6 headings." and st.count('class="lp-toc"') == 1 and "Art" in st
    ok = ok and "w:anchor" in (r["docx"][-1] or "")
    return ok, [r["say"], h[2][:400]]
case("c-school-report", True,
     [["open", SCHOOL], ["caret", "p", 1, True], ["press"], ["press", "Undo"], ["press"],
      ["js", "() => { var h = document.createElement('h2'); h.textContent = 'Art'; __wt.page().appendChild(h); return 1; }"],
      ["press"], ["saveopen"], ["press"], ["docx"]],
     c_school, "insert on the empty line, Undo, again, a heading added, saved and opened, pressed, the Word body")


def c_manual(r):
    s = r["say"]
    h = r["html"][-1]
    ok = s[0] == "Contents added: 7 headings." and s[1] == "Contents brought up to date: 6 headings." and "Running" not in re.sub(r"<h2[^>]*>Running</h2>", "", h) \
        and "<ol><li>Shut the valve.</li><li>Fit the pump.</li></ol>" in h and s[2] == "Contents brought up to date: 6 headings." and r["html"][-1] == r["html"][-2]
    return ok, [s, h[:500]]
case("c-manual-three-levels-heading-deleted", True,
     [["open", MANUAL], ["caret", "p", 0, True], ["press"],
      ["js", "() => { var h = Array.prototype.filter.call(__wt.page().querySelectorAll('h2'), function (x) { return x.textContent === 'Running'; })[0]; h.parentNode.removeChild(h); return 1; }"],
      ["press"], ["press"]],
     c_manual, "a heading deleted, pressed; pressed twice equals once; the person's numbered steps untouched")


def c_typed_heading(r):
    s = r["say"]
    return s[1] == "Contents brought up to date: 4 headings." and "<a href=\"#lp-h-4\">Safety</a>" in r["html"][-1], [s, r["html"][-1]]
case("c-typing-a-new-heading-then-press", True,
     [["open", THREE], ["caret", "p", 0, True], ["press"], ["caret", "p", 3, True], ["key", "Enter"], ["type", "Safety"],
      ["js", "() => { __wt.caret('p', 4, false); document.execCommand('formatBlock', false, 'h2'); return __wt.page().innerHTML.indexOf('<h2>Safety'); }"], ["press"]],
     c_typed_heading, "Enter, a line typed, made H2 by Writer's own command, pressed")


def c_import(r):
    h, s = r["html"], r["say"]
    return s[-1].startswith("Contents brought up to date") and h[-2] .count("lp-toc") >= 1 and h[-1] == h[-3], [s, h[-3], h[-1]]
case("c-save-html-import-press-undo", True,
     [["open", THREE], ["caret", "p", 0, True], ["press"], ["import"], ["caret", "p", 0, True], ["press"], ["press", "Undo"]],
     c_import, "Lantern's own Save .html, Import, press (adoption), one Undo: the imported page exactly")


def c_caret(r):
    return r["html"][-1].count("typing on") == 1 and "typing on</li>" not in r["html"][-1], [r["html"][-1]]
case("c-caret-after-press-then-typing", False,
     [["open", THREE], ["caret", "p", 0, True], ["type", " I was"], ["press"], ["type", " typing on"]],
     c_caret, "the caret is left at the end of the list's last line: words typed on go into the contents (the next press then refuses)")


def run_case(pg, c):
    rec = {"html": [], "say": [], "stored": [], "reopened": [], "docx": []}
    doc = None
    for st in c["steps"]:
        k = st[0]
        if k == "open":
            doc = open_doc(pg, st[1])
        elif k == "caret":
            ev(pg, "(a) => __wt.caret(a[0], a[1], a[2])", st[1:])
        elif k == "type":
            pg.keyboard.type(st[1]); pg.wait_for_timeout(80)
        elif k == "key":
            pg.keyboard.press(st[1]); pg.wait_for_timeout(80)
        elif k == "press":
            press(pg, st[1] if len(st) > 1 else TC); pg.wait_for_timeout(100)
            if len(st) == 1:
                rec["say"].append(ev(pg, SAY))
        elif k == "js":
            ev(pg, st[1])
        elif k == "saveopen":
            pg.wait_for_timeout(700); ev(pg, "() => __wt.back()"); pg.wait_for_timeout(200)
            rec["stored"].append(ev(pg, "(id) => __wt.stored(id)", doc)); ev(pg, "(id) => __wt.reopen(id)", doc); pg.wait_for_timeout(300)
            rec["reopened"].append(ev(pg, "() => __wt.html()"))
        elif k == "docx":
            rec["docx"].append(ev(pg, "() => __wt.docx(__wt.page().innerHTML)"))
        elif k == "import":
            saved = ev(pg, "() => __wt.savedHtml()") or ""
            m = re.search(r"<body[^>]*>([\s\S]*?)</body>", saved, re.I)
            doc = open_doc(pg, ev(pg, "(h) => __wt.cleaned(h)", m.group(1) if m else saved) or "")
        rec["html"].append(ev(pg, "() => __wt.html()"))
    return rec


def main():
    text = source(sys.argv)
    S = Served({"index.html": text})
    out, failed, judg = [], 0, 0
    try:
        with sync_playwright() as p:
            b, pg, errs = start(p, S.url("index.html"))
            for c in CASES:
                try:
                    rec = run_case(pg, c)
                    ok, info = c["check"](rec)
                except Exception as e:
                    rec, ok, info = {}, False, "threw: %s" % e
                tag = "PASS" if ok else ("FAIL" if c["must"] else "JUDG")
                if not ok and c["must"]:
                    failed += 1
                if not ok and not c["must"]:
                    judg += 1
                print("%s  %s  %s" % (tag, c["name"], "" if ok else str(info)[:900]))
                out.append({"name": c["name"], "must": c["must"], "note": c["note"], "steps": c["steps"], "held": bool(ok), "recorded": rec})
            if errs:
                failed += 1
                print("FAIL  page errors: %s" % errs[:3])
            b.close()
    finally:
        S.close()
    if os.environ.get("REVIEW4_WRITE") == "1":
        os.makedirs(os.path.dirname(FIX), exist_ok=True)
        with open(FIX, "w", encoding="utf-8") as f:
            json.dump(out, f, indent=1)
    held = sum(1 for o in out if o["held"])
    print("%d cases, %d held, %d must-hold failed, %d judgement not held" % (len(out), held, failed, judg))
    if failed:
        print("%d REVIEW4 CONTENTS 1263 FAILURES" % failed)
        sys.exit(1)
    print("ALL REVIEW4 CONTENTS 1263 CHECKS PASS")


if __name__ == "__main__":
    main()
