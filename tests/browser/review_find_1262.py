# review_find_1262.py -- a reviewer's replay of WRITER_FIND (Find & replace with Match case and Whole word, 1.26.2
# candidate). The cases and the expectations, written before the first run, are in
# tests/fixtures/review_1262_find/cases.json; what was found is in FINDINGS.md beside it. A case of cls "must" that
# differs fails the run (a person would be misled or lose text); a "judgement" case is printed and recorded only.
# Kinds: find (count, then Next round the matches and back to the first), replace (Replace all, or Next/Replace
# presses from a caret or selection: the whole page HTML afterwards, the bar's line, a fresh count), undo (the
# toolbar's Undo after Replace all), perf (200,000 characters: seconds for count, Replace all, one Replace).
# Usage: python3 tests/browser/review_find_1262.py [candidate inner source] [--out results.json]
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import ROOT, Served, source, start, open_doc, press, sync_playwright

args = [a for a in sys.argv[1:]]
out_path = None
if "--out" in args:
    k = args.index("--out"); out_path = args[k + 1]; del args[k:k + 2]
text = source([sys.argv[0]] + args)
CASES = json.load(open(os.path.join(ROOT, "tests", "fixtures", "review_1262_find", "cases.json"), encoding="utf-8"))["cases"]
TF = "Find & replace"

JS = r"""() => { window.__rv = {
  bar: function () { return document.getElementById('wr-findbar'); },
  ensure: function () { if (__rv.bar()) return true; var bs = document.querySelectorAll('.toolbar button');
    for (var i = 0; i < bs.length; i++) if (bs[i].title === 'Find & replace') { bs[i].click(); break; } return !!__rv.bar(); },
  btn: function (t) { var bs = __rv.bar().querySelectorAll('button'); for (var i = 0; i < bs.length; i++) if (bs[i].textContent === t) return bs[i]; return null; },
  say: function () { var e = document.getElementById('wr-find-say'); return e ? e.textContent : null; },
  setup: function (c) { if (!__rv.ensure()) return 'no bar';
    var cb = document.getElementById('wr-find-case'), wb = document.getElementById('wr-find-word');
    if (!cb || !wb) return 'no boxes';
    if (cb.checked !== !!c.case) cb.click(); if (wb.checked !== !!c.word) wb.click();
    var r = __rv.bar().querySelector("input[placeholder='Replace with']"); if (r) r.value = c.rep || '';
    var f = __rv.bar().querySelector("input[placeholder='Find text']"); f.value = c.q; f.dispatchEvent(new Event('input', { bubbles: true }));
    return 'ok'; },
  recount: function (q) { var f = __rv.bar().querySelector("input[placeholder='Find text']"); f.value = q; f.dispatchEvent(new Event('input', { bubbles: true })); return __rv.say(); },
  pos: function () { var s = getSelection(); if (!s.rangeCount) return -1; var pe = __wt.page(), r = document.createRange();
    r.setStart(pe, 0); var a = s.getRangeAt(0); if (!pe.contains(a.startContainer)) return -1; r.setEnd(a.startContainer, a.startOffset); return r.toString().length; },
  next: function () { __rv.btn('Next').click(); return { text: getSelection().toString(), pos: __rv.pos(), say: __rv.say() }; },
  // select page text from character a to b (text offsets over the page's text nodes)
  sel: function (a, b) { var pe = __wt.page(), w = document.createTreeWalker(pe, NodeFilter.SHOW_TEXT, null, false), n, at = 0, r = document.createRange(), sa = false;
    pe.focus();
    while ((n = w.nextNode())) { var L = n.nodeValue.length;
      if (!sa && a <= at + L) { r.setStart(n, a - at); sa = true; }
      if (sa && b <= at + L) { r.setEnd(n, b - at); var s = getSelection(); s.removeAllRanges(); s.addRange(r); return getSelection().toString(); }
      at += L; } return null; },
  text: function () { return __wt.page().textContent; }
}; return true; }"""


def norm_say(s):
    return s


def run_find(pg, c):
    st = pg.evaluate("(c) => __rv.setup(c)", c)
    if st != "ok":
        return {"error": st}
    say = pg.evaluate("() => __rv.say()")
    got = {"say": say, "seq": []}
    n = len(c["exp"]) if c["exp"] is not None else 0
    presses = n + 1 if n else 1
    for _ in range(presses):
        got["seq"].append(pg.evaluate("() => __rv.next()"))
    return got


def judge_find(c, got):
    if "error" in got:
        return False, got["error"]
    exp = c["exp"]
    if exp is None:
        ok = got["say"] == "" and all(s["text"] == "" for s in got["seq"])
        return ok, "say %r, Next selected %r" % (got["say"], [s["text"] for s in got["seq"]])
    n = len(exp)
    want_say = "%d %s" % (n, "match" if n == 1 else "matches")
    texts = [s["text"] for s in got["seq"]]
    poss = [s["pos"] for s in got["seq"]]
    if n:
        ok = got["say"] == want_say and texts == exp + [exp[0]] and poss[:n] == sorted(poss[:n]) and len(set(poss[:n])) == n and poss[n] == poss[0]
    else:
        ok = got["say"] == want_say and got["seq"][0]["say"] == "Not found"
    return ok, "say %r (want %r); Next selected %r" % (got["say"], want_say, texts)


def run_replace(pg, c):
    st = pg.evaluate("(c) => __rv.setup(c)", c)
    if st != "ok":
        return {"error": st}
    pre = c.get("pre") or {}
    if "caret" in pre:
        pg.evaluate("(a) => __wt.caret(a[0], a[1], a[2])", pre["caret"])
    if "sel" in pre:
        pg.evaluate("(a) => __rv.sel(a[0], a[1])", pre["sel"])
    for s in c["steps"]:
        if s == "next":
            pg.evaluate("() => __rv.next()")
        elif s == "replace":
            pg.evaluate("() => __rv.btn('Replace').click()")
        elif s == "all":
            pg.evaluate("() => __rv.btn('Replace all').click()")
    say = pg.evaluate("() => __rv.say()")
    html = pg.evaluate("() => __wt.html()")
    txt = pg.evaluate("() => __rv.text()")
    post = pg.evaluate("(q) => __rv.recount(q)", c["q"]) if c["q"] else None
    return {"say": say, "html": html, "text": txt, "post": post}


def judge_replace(c, got):
    """(text/must part ok, html ok, info)"""
    if "error" in got:
        return False, False, got["error"]
    bad = []
    if c.get("exp_text") is not None and got["text"] != c["exp_text"]:
        bad.append("text %r want %r" % (got["text"], c["exp_text"]))
    if c["steps"] == ["all"] and c.get("say") is not None and got["say"] != c["say"]:
        bad.append("say %r want %r" % (got["say"], c["say"]))
    if c.get("post") is not None:
        n = c["post"]; want = "%d %s" % (n, "match" if n == 1 else "matches")
        if got["post"] != want:
            bad.append("fresh count %r want %r" % (got["post"], want))
    html_ok = got["html"] == c["exp_html"]
    if c.get("exp_text") is None and not html_ok:
        bad.append("html %r want %r" % (got["html"], c["exp_html"]))
        return False, False, "; ".join(bad)
    info = "; ".join(bad) + ("" if html_ok else ("; html %r want %r" % (got["html"], c["exp_html"])))
    return not bad, html_ok, info


def run_undo(pg, c):
    pg.evaluate("() => __rv.ensure()")
    pg.evaluate("() => __wt.caret('p', 0, true)")
    pg.keyboard.type(c["type"])
    pg.wait_for_timeout(300)
    pg.evaluate("(c) => __rv.setup(c)", {"q": c["q"], "rep": c["rep"], "case": False, "word": False})
    pg.evaluate("() => __rv.btn('Replace all').click()")
    after = pg.evaluate("() => __rv.text()").replace("\u00a0", " ")
    pg.evaluate("() => __wt.caret('p', 0, true)")
    press(pg, "Undo")
    u1 = pg.evaluate("() => __rv.text()").replace("\u00a0", " ")
    press(pg, "Undo")
    u2 = pg.evaluate("() => __rv.text()").replace("\u00a0", " ")
    return {"after_replace_all": after, "undo1": u1, "undo2": u2, "html": pg.evaluate("() => __wt.html()")}


def make_big(c):
    words = c["words"].split(" ")
    words = [w for w in words if w]
    out, n, para, i, k = [], 0, [], 0, 0
    while n < c["chars"]:
        w = words[i % len(words)]; i += 1
        piece = ("<b>%s</b>" % w) if (c["bold"] and i % 2) else w
        para.append(piece); n += len(w) + 1
        if sum(len(x) for x in para) > 100:
            out.append("<p>" + " ".join(para) + "</p>"); para = []
    if para:
        out.append("<p>" + " ".join(para) + "</p>")
    return "".join(out)


def run_perf(pg, c):
    html = make_big(c)
    t0 = time.time()
    open_doc(pg, html)
    pg.wait_for_timeout(1000)
    t_open = time.time() - t0
    pg.evaluate("() => __rv.ensure()")
    plain = pg.evaluate("() => __rv.text().length")
    t = pg.evaluate("""(c) => { var t0 = performance.now(); __rv.setup(c); return [performance.now() - t0, __rv.say()]; }""",
                    {"q": c["q"], "rep": c["rep"], "case": False, "word": c["word"]})
    t_next = pg.evaluate("() => { var t0 = performance.now(); __rv.next(); return performance.now() - t0; }")
    t_once = pg.evaluate("() => { var t0 = performance.now(); __rv.btn('Replace').click(); return performance.now() - t0; }")
    t_all = pg.evaluate("() => { var t0 = performance.now(); __rv.btn('Replace all').click(); return [performance.now() - t0, __rv.say()]; }")
    post = pg.evaluate("(q) => __rv.recount(q)", c["q"])
    return {"chars": plain, "open_s": round(t_open, 2), "count_s": round(t[0] / 1000, 3), "count_say": t[1],
            "next_s": round(t_next / 1000, 3), "once_s": round(t_once / 1000, 3), "all_s": round(t_all[0] / 1000, 3),
            "all_say": t_all[1], "post": post}


def judge_perf(c, got):
    L = c["limits"]
    n0 = int(got["count_say"].split()[0]) if got["count_say"] else -1
    n1 = int(got["all_say"].split()[0]) if got["all_say"] else -2
    ok = got["count_s"] < L["count"] and got["all_s"] < L["all"] and got["once_s"] < L["once"] and n1 == n0 - 1 and got["post"] == "0 matches"
    return ok, "%s; one Replace then all: %s; fresh count %s" % ({k: got[k] for k in ("chars", "count_s", "next_s", "once_s", "all_s")}, got["all_say"], got["post"])


results, wrong, judged, agree = [], [], [], 0
S = Served({"index.html": text})
try:
    with sync_playwright() as p:
        b, pg, errs = start(p, S.url("index.html"))
        pg.set_default_timeout(180000)
        pg.evaluate(JS)
        for c in CASES:
            open_doc(pg, c.get("doc") or "<p></p>")
            opened = pg.evaluate("() => __wt.html()")
            row = {"id": c["id"], "kind": c["kind"], "cls": c["cls"]}
            if c.get("doc") and opened != c["doc"]:
                row["opened_as"] = opened
            try:
                if c["kind"] == "find":
                    got = run_find(pg, c); ok, info = judge_find(c, got); html_ok = True
                elif c["kind"] == "replace":
                    got = run_replace(pg, c); ok, html_ok, info = judge_replace(c, got)
                elif c["kind"] == "undo":
                    got = run_undo(pg, c)
                    must_ok = got["undo1"] in c["allowed"] and got["undo2"] in c["allowed"]
                    ok, html_ok = got["undo1"] == c["exp"], True
                    info = json.dumps(got, ensure_ascii=False)
                    if not must_ok:
                        c = dict(c, cls="must")
                        ok = False
                elif c["kind"] == "perf":
                    got = run_perf(pg, c); ok, info = judge_perf(c, got); html_ok = True
                    print("TIME  %s  %s" % (c["id"], info))
            except Exception as e:
                got, ok, html_ok, info = {"error": str(e)}, False, False, "threw: %s" % str(e).split("\n")[0][:200]
            row["got"] = got
            hcls = c.get("html_cls", c["cls"])
            if ok and html_ok:
                agree += 1; row["verdict"] = "agree"
            elif (not ok and c["cls"] == "must") or (not html_ok and hcls == "must"):
                wrong.append(c["id"]); row["verdict"] = "WRONG"
                print("WRONG     %s  q=%r  %s" % (c["id"], c.get("q"), info[:600]))
            else:
                judged.append(c["id"]); row["verdict"] = "JUDGEMENT"
                print("JUDGEMENT %s  q=%r  %s" % (c["id"], c.get("q"), info[:600]))
            row["info"] = info
            results.append(row)
        if errs:
            print("page errors: %s" % errs[:5])
        b.close()
finally:
    S.close()

if out_path:
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=True, indent=1)
print("%d cases: %d agree, %d WRONG, %d JUDGEMENT" % (len(results), agree, len(wrong), len(judged)))
if wrong:
    print("REVIEW FIND 1262: %d must-hold cases differ: %s" % (len(wrong), " ".join(wrong)))
    sys.exit(1)
print("ALL REVIEW FIND 1262 CHECKS PASS")
