# writer_find_options.py -- order w5 of 2026-12-18 (WRITER_FIND edited): Find & replace with Match case and Whole
# word, in Chromium, typed and pressed as a person does. Whole word knows letters beyond English (caf is not a whole
# word in Cafe with its accent; a Cyrillic word inside a longer one is not whole); an apostrophe between letters is
# part of the word (don is not whole in Don't); a match never runs from one paragraph into the next; the count, Next,
# Replace and Replace all agree, also over words in two formats (a <b> inside the word); with no option ticked it
# finds as before; the choices stay while the page is open; saved and opened again; the page works with WRITER_FIND
# cut out; on a phone the bar fits.
# Usage: python3 tests/browser/writer_find_options.py [candidate inner source]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import Checks, ev, Served, source, drop, start, open_doc, press, press_in, save_and_reopen, dropped_page_works, sync_playwright, guide_same_without

C = Checks("WRITER FIND OPTIONS")
TF = "Find & replace"
text = source(sys.argv)
pages = {"index.html": text}
cut = drop(text, "WRITER_FIND")
if cut:
    pages["dropped.html"] = cut
S = Served(pages)
DOC = ("<p>The cat sat. Cats concatenate. CAT scan.</p><p>Caf\u00e9 and cafe. Don't don.</p><p>end</p><p>Start here.</p>"
       "<p>\u043a\u043e\u0442 \u043a\u043e\u0442\u0438\u043a \u0394\u03b9\u03ac\u03b2\u03b1\u03c3\u03b7</p><p>a <b>bo</b>ld word</p>")
SAY = "() => { var e = document.getElementById('wr-find-say'); return e ? e.textContent : null; }"
SEL = "() => getSelection().toString()"


def opts(pg, case, word):
    return ev(pg, """(o) => { var c = document.getElementById('wr-find-case'), w = document.getElementById('wr-find-word'); if (!c || !w) return false;
        if (c.checked !== o[0]) c.click(); if (w.checked !== o[1]) w.click(); return c.checked === o[0] && w.checked === o[1]; }""", [case, word])


def find(pg, q):
    loc = pg.locator("#wr-findbar input[placeholder='Find text']")
    if loc.count() == 0:
        return None
    loc.fill(q)
    pg.wait_for_timeout(80)
    return ev(pg, SAY)


def count(pg, q, case, word):
    if not opts(pg, case, word):
        return "no options"
    return find(pg, q)


try:
    with sync_playwright() as p:
        b, pg, errs = start(p, S.url("index.html"))
        doc_id = open_doc(pg, DOC)
        press(pg, TF)
        parts = ev(pg, """() => { var c = document.getElementById('wr-find-case'), w = document.getElementById('wr-find-word');
            function lab(x) { var l = x && x.closest('label'); return l ? l.textContent.trim() : null; }
            return { bar: !!document.getElementById('wr-findbar'), caseBox: !!c && c.type === 'checkbox' && !c.checked, wordBox: !!w && w.type === 'checkbox' && !w.checked,
              caseLabel: lab(c), wordLabel: lab(w), say: !!document.getElementById('wr-find-say') }; }""") or {}
        C.ok("the find bar has two boxes, not ticked: Match case (#wr-find-case) and Whole word (#wr-find-word), and its count line #wr-find-say",
             parts.get("bar") and parts.get("caseBox") and parts.get("wordBox") and parts.get("caseLabel") == "Match case" and parts.get("wordLabel") == "Whole word" and parts.get("say"), parts)
        C.ok("no box ticked: cat is found as before, in any case and inside words (4 matches)", count(pg, "cat", False, False) == "4 matches", ev(pg, SAY))
        C.ok("Match case: cat in cat and concatenate (2 matches)", count(pg, "cat", True, False) == "2 matches", ev(pg, SAY))
        C.ok("Whole word: cat and CAT (2 matches)", count(pg, "cat", False, True) == "2 matches", ev(pg, SAY))
        C.ok("both: cat alone (1 match)", count(pg, "cat", True, True) == "1 match", ev(pg, SAY))
        C.ok("Whole word: caf\u00e9 is a whole word in Caf\u00e9 and not in cafe (1 match)", count(pg, "caf\u00e9", False, True) == "1 match", ev(pg, SAY))
        C.ok("Whole word: caf is not a whole word in Caf\u00e9 or cafe (0 matches)", count(pg, "caf", False, True) == "0 matches", ev(pg, SAY))
        C.ok("Whole word: don is not whole in Don't, and is in don. (1 match)", count(pg, "don", False, True) == "1 match", ev(pg, SAY))
        C.ok("Whole word: \u043a\u043e\u0442 alone, not inside \u043a\u043e\u0442\u0438\u043a (1 match)", count(pg, "\u043a\u043e\u0442", False, True) == "1 match", ev(pg, SAY))
        C.ok("Whole word: \u0394\u03b9\u03ac is not whole inside \u0394\u03b9\u03ac\u03b2\u03b1\u03c3\u03b7 (0 matches)", count(pg, "\u0394\u03b9\u03ac", False, True) == "0 matches", ev(pg, SAY))
        C.ok("no box ticked: CAF\u00c9 finds Caf\u00e9 (the accent's case folded too)", count(pg, "CAF\u00c9", False, False) == "1 match", ev(pg, SAY))
        C.ok("a match never runs from one paragraph into the next: endstart (0 matches)", count(pg, "endstart", False, False) == "0 matches", ev(pg, SAY))
        C.ok("words in two formats (bo<b> + ld): bold is 1 match", count(pg, "bold", False, True) == "1 match", ev(pg, SAY))

        # Next
        count(pg, "cat", False, True)
        press_in(pg, "wr-findbar", "Next")
        s1 = ev(pg, SEL)
        press_in(pg, "wr-findbar", "Next")
        s2 = ev(pg, SEL)
        press_in(pg, "wr-findbar", "Next")
        s3 = ev(pg, SEL)
        C.ok("Next with Whole word: cat, then CAT, then round to cat", [s1, s2, s3] == ["cat", "CAT", "cat"], [s1, s2, s3])
        count(pg, "dog", False, False)
        press_in(pg, "wr-findbar", "Next")
        C.ok("Next with nothing to find says Not found", ev(pg, SAY) == "Not found", ev(pg, SAY))

        # Replace one, Replace all
        count(pg, "cat", False, True)
        ev(pg, "() => { var r = document.querySelector(\"#wr-findbar input[placeholder='Replace with']\"); return !!r; }") and pg.locator("#wr-findbar input[placeholder='Replace with']").fill("dog")
        press_in(pg, "wr-findbar", "Next")
        press_in(pg, "wr-findbar", "Replace")
        h = ev(pg, "() => __wt.page().textContent") or ""
        C.ok("Replace with Whole word: the first cat becomes dog; Cats and concatenate stay", "The dog sat. Cats concatenate. CAT scan." in h, h[:80])
        C.ok("...and the count is then 1 match (CAT)", ev(pg, SAY) == "1 match" or (ev(pg, SAY) or "").startswith("1 match"), ev(pg, SAY))
        count(pg, "CAT", True, True)
        pg.locator("#wr-findbar input[placeholder='Replace with']").fill("CT")
        press_in(pg, "wr-findbar", "Replace all")
        h = ev(pg, "() => __wt.page().textContent") or ""
        C.ok("Replace all with both: only CAT becomes CT (1 replaced)", "CT scan." in h and "Cats concatenate." in h and ev(pg, SAY) == "1 replaced", [h[:80], ev(pg, SAY)])
        count(pg, "bold", False, False)
        pg.locator("#wr-findbar input[placeholder='Replace with']").fill("strong")
        press_in(pg, "wr-findbar", "Replace all")
        h = ev(pg, "() => __wt.page().textContent") or ""
        C.ok("Replace all over words in two formats: bold becomes strong (1 replaced, as the count said)", "a strong word" in h and ev(pg, SAY) == "1 replaced", [h[-30:], ev(pg, SAY)])
        count(pg, "\u043a\u043e\u0442", False, True)
        pg.locator("#wr-findbar input[placeholder='Replace with']").fill("\u043f\u0451\u0441")
        press_in(pg, "wr-findbar", "Replace all")
        h = ev(pg, "() => __wt.page().textContent") or ""
        C.ok("Replace all, Whole word, Cyrillic: \u043a\u043e\u0442 becomes \u043f\u0451\u0441, \u043a\u043e\u0442\u0438\u043a stays", "\u043f\u0451\u0441 \u043a\u043e\u0442\u0438\u043a" in h, h[-40:])

        # the choices stay while the page is open
        opts(pg, True, False)
        press_in(pg, "wr-findbar", "\u00d7")
        press(pg, TF)
        kept = ev(pg, "() => { var c = document.getElementById('wr-find-case'), w = document.getElementById('wr-find-word'); return c && w ? [c.checked, w.checked] : null; }")
        C.ok("closed and opened again, the bar keeps the choices (Match case ticked, Whole word not)", kept == [True, False], kept)
        stored, again = save_and_reopen(pg, doc_id)
        C.ok("saved and opened again with the replacements", bool(stored) and "The dog sat" in stored and "CT scan" in stored and again == stored, (stored or "")[:120])
        # (the lead's check-writer, 2026-12-19: no guide section in 1.24.62: it moved the search's rarity; owed)
        if cut:
            same, ginfo = guide_same_without(p, pg, S, "dropped.html")
        else:
            same, ginfo = False, "WRITER_FIND is not in the file"
        C.ok("WRITER_FIND adds no guide section (the Writer guide is the same with it cut out)", same, ginfo)
        C.ok("no page error", not errs, errs)
        b.close()

        b, pg, errs = start(p, S.url("index.html"), phone=True)
        open_doc(pg, "<p>x</p>")
        fits = press(pg, TF) and ev(pg, "() => { var e = document.getElementById('wr-findbar'), c = document.getElementById('wr-find-word'); if (!e || !c) return false; var r = e.getBoundingClientRect(), q = c.getBoundingClientRect(); return r.right <= innerWidth + 1 && q.right <= innerWidth + 1 && !__wt.hscroll(); }")
        C.ok("phone (Pixel 5): the find bar with its boxes fits the screen, no sideways scroll", fits)
        b.close()
        if cut:
            good, info = dropped_page_works(p, "dropped.html", S, need=("B",))
            C.ok("WRITER_FIND cut out: the page loads with no error and Writer works", good, info)
        else:
            C.ok("WRITER_FIND cut out: the page loads with no error and Writer works", False, "WRITER_FIND is not in the file")
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
