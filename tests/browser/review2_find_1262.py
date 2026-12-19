# review2_find_1262.py -- the second reviewer's replay of its own cases for Writer's Find & replace (WRITER_FIND,
# Match case and Whole word, 1.24.62 candidate). Cases and expectations: tests/fixtures/review2_1262_find/cases.json
# (made by make_cases.py there, written before they were run). A "must" case that differs fails the replay; a
# "judgement" case that differs is printed and recorded, not failed. Also times the count and Replace all on a
# document of 300,000 characters in 5,000 paragraphs with 20,000 matches.
# Usage: python3 tests/browser/review2_find_1262.py [candidate inner source] [--save results.json]
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import Served, source, start, sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FIX = os.path.join(ROOT, "tests", "fixtures", "review2_1262_find")
args = [a for a in sys.argv[1:]]
save = None
if "--save" in args:
    k = args.index("--save"); save = args[k + 1]; del args[k:k + 2]
text = source([sys.argv[0]] + args)
with open(os.path.join(FIX, "cases.json"), encoding="utf-8") as f:
    DATA = json.load(f)
TF = "Find & replace"
MARK = "\u2042"
PERF_BOUND_COUNT_S = 1.0      # measured 0.03 s on the candidate (2 slow shared cores); bound kept well above 3x, see FINDINGS.md
PERF_BOUND_ALL_S = 1.0

JS = r"""() => { window.__r2 = {
  bar: function () { return document.getElementById('wr-findbar'); },
  tool: function (title) { var bs = document.querySelectorAll('.toolbar button'); for (var i = 0; i < bs.length; i++) if (bs[i].title === title) { bs[i].click(); return true; } return false; },
  openBar: function () { if (__r2.bar()) __r2.tool('Find & replace'); __r2.tool('Find & replace'); return !!__r2.bar(); },
  opts: function (cs, ww) { var c = document.getElementById('wr-find-case'), w = document.getElementById('wr-find-word'); if (!c || !w) return false;
    if (c.checked !== cs) c.click(); if (w.checked !== ww) w.click(); return c.checked === cs && w.checked === ww; },
  find: function (q) { var i = document.querySelector("#wr-findbar input[placeholder='Find text']"); i.value = q; i.dispatchEvent(new Event('input')); return __r2.say(); },
  rep: function (q) { var i = document.querySelector("#wr-findbar input[placeholder='Replace with']"); i.value = q; i.dispatchEvent(new Event('input')); return true; },
  btn: function (t) { var bs = document.querySelectorAll('#wr-findbar button'); for (var i = 0; i < bs.length; i++) if (bs[i].textContent === t) { bs[i].click(); return true; } return false; },
  say: function () { var e = document.getElementById('wr-find-say'); return e ? e.textContent : null; },
  path: function (n) { var pg = __wt.page(), p = []; while (n && n !== pg) { var i = 0, s = n; while ((s = s.previousSibling)) i++; p.unshift(i); n = n.parentNode; } return n ? p.join('.') : 'outside'; },
  sel: function () { var s = getSelection(); if (!s.rangeCount) return null; var r = s.getRangeAt(0);
    return { t: s.toString(), k: __r2.path(r.startContainer) + ':' + r.startOffset + '-' + __r2.path(r.endContainer) + ':' + r.endOffset }; },
  text: function () { return __wt.page().textContent; },
  sig: function () { var out = [], els = __wt.page().querySelectorAll('*'), F = /^(B|I|U|S|EM|STRONG|SPAN|FONT|SUB|SUP|MARK|CODE|SMALL|STRIKE|DEL|INS|ABBR|Q|KBD|CITE)$/;
    for (var i = 0; i < els.length; i++) { var e = els[i]; if (e.className === 'lp-gap') continue;
      if (F.test(e.nodeName) && !e.id && !e.getAttribute('href')) continue;
      var a = [], j; for (j = 0; j < e.attributes.length; j++) a.push(e.attributes[j].name + '=' + e.attributes[j].value); a.sort(); out.push(e.nodeName + '[' + a.join(' ') + ']'); }
    return out.join('|'); },
  fmt: function () { var out = [], els = __wt.page().querySelectorAll('b,i,u,s,em,strong,span,font,sub,sup,mark,code,small,strike,del,ins,abbr,q,kbd,cite'); for (var i = 0; i < els.length; i++) out.push(els[i].outerHTML.replace(/>[\s\S]*$/, '>')); return out.join('|'); },
  count: function (s, m) { return s.split(m).length - 1; }
}; return true; }"""


def nsay(n):
    return "%d %s" % (n, "match" if n == 1 else "matches")


def ev(pg, js, arg=None):
    try:
        return pg.evaluate(js, arg) if arg is not None else pg.evaluate(js)
    except Exception as e:
        return {"__threw": str(e).split("\n")[0][:200]}


def open_case(pg, c):
    ev(pg, "(h) => __wt.open(h)", c["html"])
    pg.wait_for_timeout(30)
    if c.get("prep"):
        ev(pg, c["prep"])
    ok = ev(pg, "() => __r2.openBar()")
    ok = ok is True and ev(pg, "(o) => __r2.opts(o[0], o[1])", [c["cs"], c["ww"]]) is True
    return ok


def run_find(pg, c):
    got = {}
    if not open_case(pg, c):
        return {"error": "no bar"}, False
    before = ev(pg, "() => __r2.sig()")
    say = ev(pg, "(q) => __r2.find(q)", c["q"])
    got["say"] = say
    n = c["expect"]["count"]
    ok = say == nsay(n)
    # Next round: as many distinct places as the count says, then round to the first
    if n <= 60:
        seen = []
        for _ in range(max(n, 0) + 1):
            ev(pg, "() => __r2.btn('Next')")
            seen.append(ev(pg, "() => __r2.sel()") if n else ev(pg, "() => __r2.say()"))
        if n == 0:
            got["next"] = seen[0]
            ok = ok and seen[0] == "Not found"
        else:
            keys = [s["k"] if isinstance(s, dict) and "k" in s else None for s in seen]
            got["next"] = [s.get("t") if isinstance(s, dict) else s for s in seen]
            distinct = len(set(keys[:n]))
            got["next_distinct"] = distinct
            ok = ok and distinct == n and keys[n] == keys[0] and None not in keys
            if c["expect"].get("sels"):
                ok = ok and got["next"][:n] == c["expect"]["sels"]
    # Replace all with a mark: as many replaced as the count said, and the mark that many times in the text
    ev(pg, "(q) => __r2.find(q)", c["q"])
    t0 = ev(pg, "() => __r2.text()")
    ev(pg, "(r) => __r2.rep(r)", MARK)
    ev(pg, "() => __r2.btn('Replace all')")
    got["all_say"] = ev(pg, "() => __r2.say()")
    t1 = ev(pg, "() => __r2.text()")
    got["marks"] = t1.count(MARK) if isinstance(t1, str) else None
    ok = ok and got["all_say"] == "%d replaced" % n and got["marks"] == n
    after = ev(pg, "() => __r2.sig()")
    got["elements_kept"] = before == after
    ok = ok and before == after
    return got, ok


def run_replace(pg, c):
    got = {}
    if not open_case(pg, c):
        return {"error": "no bar"}, False
    before = ev(pg, "() => __r2.sig()")
    fmt0 = ev(pg, "() => __r2.fmt()")
    ev(pg, "(q) => __r2.find(q)", c["q"])
    ev(pg, "(r) => __r2.rep(r)", c["rep"])
    for s in c["steps"]:
        if s == "all":
            ev(pg, "() => __r2.btn('Replace all')")
        elif s == "replace":
            ev(pg, "() => __r2.btn('Replace')")
        elif s == "next":
            ev(pg, "() => __r2.btn('Next')")
        elif s[0] in ("cs", "ww"):
            ev(pg, "(o) => { var e = document.getElementById(o[0]); if (e.checked !== o[1]) e.click(); return e.checked; }", ["wr-find-case" if s[0] == "cs" else "wr-find-word", s[1]])
        elif s[0] == "find":
            ev(pg, "(q) => __r2.find(q)", s[1])
        elif s[0] == "caret":
            ev(pg, "(a) => __wt.caret(a[0], a[1], a[2])", [s[1], s[2], s[3]])
        elif s[0] == "select":
            ev(pg, "(a) => __wt.select(a[0], a[1])", [s[1], s[2]])
        elif s[0] == "keys":
            pg.keyboard.type(s[1]); pg.wait_for_timeout(60)
        elif s[0] == "press":
            pg.keyboard.press(s[1]); pg.wait_for_timeout(40)
        elif s[0] in ("undo", "redo"):
            ev(pg, "(t) => __r2.tool(t)", "Undo" if s[0] == "undo" else "Redo"); pg.wait_for_timeout(60)
        elif s[0] == "tool":
            ev(pg, "(t) => __r2.tool(t)", s[1]); pg.wait_for_timeout(150)
        elif s[0] == "open":
            ev(pg, "(h) => __wt.open(h)", s[1]); pg.wait_for_timeout(60)
    e = c["expect"]
    got["say"] = ev(pg, "() => __r2.say()")
    got["text"] = ev(pg, "() => __r2.text()")
    got["html"] = ev(pg, "() => __wt.html()")
    ok = True
    if "text" in e: ok = ok and got["text"] == e["text"]
    if "text_in" in e: ok = ok and got["text"] in e["text_in"]
    if "html" in e: ok = ok and got["html"] == e["html"]
    if "say" in e: ok = ok and got["say"] == e["say"]
    for css in e.get("keep", []):
        k = ev(pg, "(q) => !!__wt.page().querySelector(q)", css)
        got.setdefault("keep", {})[css] = k
        ok = ok and k is True
    if e.get("check_js"):
        k = ev(pg, e["check_js"])
        got["check_js"] = k
        ok = ok and k is True
    if not any(isinstance(st, list) and st[0] in ("tool", "open", "undo", "redo", "keys", "press") for st in c["steps"]):
        after = ev(pg, "() => __r2.sig()")
        got["elements_kept"] = before == after
        if before != after:
            got["elements_before"], got["elements_after"] = before, after
        ok = ok and before == after
        got["formatting_kept"] = fmt0 == ev(pg, "() => __r2.fmt()")
    return got, ok


def perf(pg, P):
    ev(pg, "(o) => { var h = []; for (var i = 0; i < o.n; i++) h.push('<p>' + o.line + '</p>'); __wt.open(h.join('')); return true; }", {"n": P["paragraphs"], "line": P["line"]})
    pg.wait_for_timeout(1500)
    ev(pg, "() => __r2.openBar()")
    ev(pg, "() => __r2.opts(false, false)")
    r = ev(pg, """(o) => { var chars = __wt.page().textContent.length; var t = performance.now(); var s = __r2.find(o.q); var dc = performance.now() - t;
        t = performance.now(); __r2.btn('Next'); var dn = performance.now() - t;
        __r2.rep(o.r); t = performance.now(); __r2.btn('Replace all'); var da = performance.now() - t; var said = __r2.say();
        var txt = __wt.page().textContent; return { chars: chars, say: s, count_s: dc / 1000, next_s: dn / 1000, all_s: da / 1000, all_say: said,
          left: __r2.count(txt, o.q), made: __r2.count(txt, o.r), paras: __wt.page().querySelectorAll('p').length }; }""", {"q": P["needle"], "r": P["rep"]})
    return r


results = []
fails = []
judge = []
perf_res = None
S = Served({"index.html": text})
try:
    with sync_playwright() as p:
        b, pg, errs = start(p, S.url("index.html"))
        pg.set_default_timeout(120000)
        pg.evaluate(JS)
        for c in DATA["cases"]:
            try:
                got, ok = (run_find if c["kind"] == "find" else run_replace)(pg, c)
            except Exception as ex:
                got, ok = {"error": str(ex)[:300]}, False
            row = {"id": c["id"], "kind": c["kind"], "cause": c["cause"], "cls": c["cls"], "ok": ok, "got": got}
            results.append(row)
            if not ok:
                line = "%s %s [%s] q=%r %s  expected %s  got %s" % (c["id"], c["kind"], c["cause"], c["q"], "cs" if c["cs"] else "", json.dumps(c["expect"], ensure_ascii=True)[:200],
                                                                       json.dumps({k: v for k, v in got.items() if k not in ("html", "elements_before", "elements_after")}, ensure_ascii=True)[:400])
                if c["cls"] == "must":
                    fails.append(row); print("FAIL  " + line)
                else:
                    judge.append(row); print("JUDGE " + line)
        perf_res = perf(pg, DATA["perf"])
        print("PERF  " + json.dumps(perf_res))
        if errs:
            print("page errors: %s" % errs[:5])
        b.close()
finally:
    S.close()

pf = perf_res or {}
perf_ok = (pf.get("say") == nsay(DATA["perf"]["matches"]) and pf.get("all_say") == "%d replaced" % DATA["perf"]["matches"] and pf.get("left") == 0
           and pf.get("made") == DATA["perf"]["matches"] and pf.get("count_s", 99) < PERF_BOUND_COUNT_S and pf.get("all_s", 99) < PERF_BOUND_ALL_S and pf.get("paras") == DATA["perf"]["paragraphs"])
if not perf_ok:
    print("FAIL  perf: %s" % json.dumps(pf))
must = [r for r in results if r["cls"] == "must"]
print("%d cases (%d must, %d judgement): %d must differ, %d judgement differ; perf %s" % (len(results), len(must), len(results) - len(must), len(fails), len(judge), "ok" if perf_ok else "FAILED"))
if save:
    with open(save, "w", encoding="utf-8") as f:
        json.dump({"results": results, "perf": perf_res}, f, ensure_ascii=True, indent=1)
if fails or not perf_ok or errs:
    print("%d REVIEW2 FIND 1262 FAILURES" % (len(fails) + (0 if perf_ok else 1) + (1 if errs else 0)))
    sys.exit(1)
print("ALL REVIEW2 FIND 1262 CHECKS PASS")
