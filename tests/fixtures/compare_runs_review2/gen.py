#!/usr/bin/env python3
"""gen.py -- reviewer 2's inputs for tools/compare_runs.py, and what reviewer 2 says is right for each.

    python3 gen.py <out dir> [<dir of the real job logs>] [<repo>]

Writes the input files and cases.json into <out dir>. It does not import the tool: every expectation is worked
out here, from the rows a case is made of (never from a file the tool has read), and p from whole numbers.
The real-shaped files (real_*.log, real_*.json) are cut from the real GitHub job logs v42-/v43-/v44-bench__*.log;
without that folder those files are not made again (the ones already in <out dir> are kept) and their cases are
taken from the cases.json already there (the cases named real_*).
"""
import gzip, json, os, re, subprocess, sys
from fractions import Fraction
from math import comb

OUT = sys.argv[1] if len(sys.argv) > 1 else "out"
REAL = sys.argv[2] if len(sys.argv) > 2 else "/tmp/claude-0/-home-claude/3b37bb06-7cbd-59f6-9b92-9d06f595290b/scratchpad/logs"
REPO = sys.argv[3] if len(sys.argv) > 3 else "/home/claude/lantern_office_suite"
os.makedirs(OUT, exist_ok=True)
CASES = []
BS = chr(92)


# ---------------------------------------------------------------- p, by my own sum
def p_exact(g, l):
    n = g + l
    if n == 0:
        return Fraction(1)
    d = abs(g - l)
    tot = sum(comb(n, i) for i in range(n + 1) if abs(2 * i - n) >= d)     # every split at least as uneven
    return Fraction(tot, 2 ** n)


def pf(g, l):
    return float(p_exact(g, l))


# ---------------------------------------------------------------- rows
POOL = [("moon-weight", "tool"), ("battery-hours", "tool"), ("parallel", "tool"), ("plants", "tool"), ("field-ha", "tool"),
        ("rice-scale", "multi"), ("water-days", "multi"), ("power-bill", "multi"), ("miles-speed", "multi"), ("need-battery", "need"),
        ("make-power-wheel", "make"), ("make-parallel-ohm", "make"), ("make-hydraulic", "make"), ("make-house", "make"),
        ("cups-four", "reason"), ("houses-four", "reason"), ("queue-ball", "reason"), ("robot-walk", "reason"),
        ("bleach-jerrycan", "chat"), ("doc-read-another-page", "chat"), ("door-sheet-cost", "chat"), ("door-pdf-find", "chat"),
        ("mars-escape", "tool"), ("ohm-volts", "tool"), ("unknown-king", "unknown"), ("safety-mains", "safety"),
        ("wire-drop", "multi"), ("tank-litres", "tool"), ("seed-rate", "multi"), ("lever-force", "tool")]


def ident(i):
    return POOL[i] if i < len(POOL) else ("q-%03d" % i, ("tool", "multi", "chat", "reason")[i % 4])


def R(i, ok, reply=None, first=None, why=None, tag="A", cat=None):
    rid, c = ident(i) if isinstance(i, int) else (i, cat or "tool")
    r = {"id": rid, "cat": cat or c, "ok": ok, "reply": reply if reply is not None else "=ANSWER(%s) run %s\nANSWER: about %d." % (rid, tag, len(rid) * 7 + (3 if tag == "A" else 4))}
    if first is not None:
        r["first"] = first
    if not ok:
        r["why"] = why or ("wrong value" if r["cat"] in ("tool", "multi") else "Lantern still questions it: line 2 is not a part Lantern draws" if r["cat"] == "make" else "it does not say why")
    return r


def split_rows(g, l, fb, pb, only_old=0, only_new=0):
    """Two runs' rows with g gained, l lost, fb failed in both, pb passed in both; every first reply differs between the runs."""
    a, b, i = [], [], 0
    for n, (x, y) in ((g, (False, True)), (l, (True, False)), (fb, (False, False)), (pb, (True, True))):
        for _ in range(n):
            a.append(R(i, x, tag="A")); b.append(R(i, y, tag="B")); i += 1
    for _ in range(only_old):
        a.append(R(i, i % 2 == 0, tag="A")); i += 1
    for _ in range(only_new):
        b.append(R(i, i % 2 == 0, tag="B")); i += 1
    # the order of a real log is the bench's, not failed first: shuffle a little, the same way each time
    a.sort(key=lambda r: (len(r["id"]) * 7919) % 13)
    b.sort(key=lambda r: (len(r["id"]) * 104729) % 11)
    return a, b


# ---------------------------------------------------------------- how a file prints a row
def printed_first(r, fmt):
    """(the first reply as the file shows it, whether the file may have cut it)."""
    v = r.get("first") or r.get("reply") or ""
    if fmt in ("log", "view", "l2r") and not r["ok"] and r["cat"] != "make":
        return v[:700], len(v) >= 700
    return v, False


def same_first_truth(ra, fa, rb, fb_):
    x, cx = printed_first(ra, fa)
    y, cy = printed_first(rb, fb_)
    if not x or not y:
        return False
    if cx and not cy:
        return x == y[:700]
    if cy and not cx:
        return y == x[:700]
    return x == y


def truth(a, fa, b, fb_):
    A = dict((r["id"], r) for r in a if r["cat"] != "alone")
    B = dict((r["id"], r) for r in b if r["cat"] != "alone")
    both = sorted(set(A) & set(B))
    g = [i for i in both if not A[i]["ok"] and B[i]["ok"]]
    l = [i for i in both if A[i]["ok"] and not B[i]["ok"]]
    f = [i for i in both if not A[i]["ok"] and not B[i]["ok"]]
    p = pf(len(g), len(l))
    return {"exit": 0, "gained": g, "lost": l, "failed_in_both": f, "passed_in_both": len(both) - len(g) - len(l) - len(f), "paired": len(both),
            "only_in_older": len(set(A) - set(B)), "only_in_newer": len(set(B) - set(A)), "p": p, "under_0_05": p < 0.05,
            "same_first": sorted(i for i in g + l + f if same_first_truth(A[i], fa, B[i], fb_))}


# ---------------------------------------------------------------- writers
SERVER = "the Lantern server on this computer (%s)"
M2, M08, M4 = "Qwen3.5-2B-Q4_K_M", "Qwen3.5-0.8B-Q4_K_M", "Qwen3.5-4B-Q4_K_M"
P7763, P9V74, PXEON = "AMD EPYC 7763 64-Core Processor", "AMD EPYC 9V74 80-Core Processor", "INTEL(R) XEON(R) PLATINUM 8573C"


def slim_failed(r):
    d = {"id": r["id"], "cat": r["cat"], "q": "Q %s?" % r["id"], "why": r.get("why", ""), "rounds": 2 if r.get("first") else 1, "tokens": 90}
    whole = r["cat"] == "make"
    for k in ("reply", "first"):
        if r.get(k):
            d[k] = r[k] if whole else r[k][:700]
    return dict((k, v) for k, v in d.items() if v not in (None, "", [], False))


def slim_passed(r):
    d = {"id": r["id"], "cat": r["cat"], "rounds": 2 if r.get("first") else 1, "by": "model", "tokens": 80}
    for k in ("reply", "first"):
        if r.get(k):
            d[k] = r[k]
    return d


def log_lines(rows, lantern="1.24.43", model=SERVER % M2, kind="full", state="finished", minutes=67, prompt="short", procs=(P7763,), label="2b",
              said=None, passed_block=True, failed_block=True, drawings=True, summary=True, cmd=None, tail_proc=True, header_extra=(), lean=False):
    scored = [r for r in rows if r["cat"] != "alone"]
    npass = len([r for r in scored if r["ok"]])
    L = []
    if lean:
        L = ["Processor: " + p for p in procs]
        return L + _body(rows, scored, npass, lantern, model, kind, state, minutes, prompt, label, said, passed_block, failed_block, drawings, summary)
    L.append("##[group]Run echo \"Processor: $(grep -m1 'model name' /proc/cpuinfo | sed 's/^[^:]*: *//')\"")
    L.append("\x1b[36;1m  echo \"Processor: $(grep -m1 'model name' /proc/cpuinfo | sed 's/^[^:]*: *//')\"\x1b[0m")
    L.append("##[endgroup]")
    for p in procs:
        L.append("Processor: " + p)
    L.append("Processors: 4; memory: 15982 MB")
    L.append("Lantern %s files: /home/runner/work/Lantern_Office_Suite/Lantern_Office_Suite/site" % lantern)
    L.append("\x1b[36;1m  full|\"\") python3 tools/bench_headless.py --out bench-out --label \"$MODEL_ID\" --minutes 320 --prompt \"${PROMPT:-auto}\" ;;\x1b[0m")
    if cmd:
        L.append(cmd)
    L.extend(header_extra)
    for n, r in enumerate(rows[:3]):
        L.append("[bench 20:50:%02d] %d of %d, %.1f min, failed so far %d; last %s:%s:14s" % (n, n + 1, len(rows), n / 3.0, 0, r["id"], "ok" if r["ok"] else "FAIL"))
    L += _body(rows, scored, npass, lantern, model, kind, state, minutes, prompt, label, said, passed_block, failed_block, drawings, summary)
    L.append("--- the computer ---")
    if tail_proc:
        for p in procs:
            L.append("Processor: " + p)
    L.append("Processors: 4; memory: 15982 MB")
    L.append("Lantern: Qwen3.5-2B-Q4_K_M.gguf on linux with 15982 MB memory")
    return L


def _body(rows, scored, npass, lantern, model, kind, state, minutes, prompt, label, said, passed_block, failed_block, drawings, summary):
    L = []
    if summary:
        L.append("## Lantern Bench: %s" % label)
        L.append("")
        L.append("Lantern %s, model `%s`, %s run, %s." % (lantern, model, kind, state))
        L.append("")
        sp, sn = said or (npass, len(scored))
        L.append("**%d of %d scored questions passed (%d%%)** in %.0f minutes; 1 passed only on the second try." % (sp, sn, round(100.0 * sp / sn) if sn else 0, minutes))
        alone = [r for r in rows if r["cat"] == "alone"]
        if alone:
            L.append("Puzzles without Lantern's tools (not scored): %d of %d." % (len([r for r in alone if r["ok"]]), len(alone)))
        L.append("Median speed: 6.6 tokens a second.")
        if prompt:
            L.append("Prompt: %s%s." % (prompt, " (only the functions each question is about)" if prompt == "short" else " (every function)" if prompt == "full" else " (Lantern's catalog, then the shelf it opened for each question: 1.24.38)" if prompt == "library" else ""))
        L.append("No offline library was attached, so the encyclopedia questions were left out.")
        L.append("")
        L.append("| Failed | Why |")
        L.append("|---|---|")
        for r in scored:
            if not r["ok"]:
                L.append("| `%s` | %s |" % (r["id"], r.get("why", "")[:200]))
        L.append("")
    if failed_block:
        L.append("=== FAILED ROWS (one JSON object a line) ===")
        for r in rows:
            if not r["ok"] and r["cat"] != "alone":
                L.append(json.dumps(slim_failed(r), ensure_ascii=False))
        L.append("=== END FAILED ROWS ===")
    if passed_block:
        L.append("=== PASSED ROWS (one JSON object a line) ===")
        for r in rows:
            if r["ok"]:
                L.append(json.dumps(slim_passed(r), ensure_ascii=False))
        L.append("=== END PASSED ROWS ===")
    if drawings:
        L.append("=== DRAWINGS (one JSON object a line) ===")
        for r in rows:
            if "MAKE DRAWING" in (r.get("reply") or "") + (r.get("first") or ""):
                L.append(json.dumps({"id": r["id"], "q": "Draw it.", "pass": r["ok"], "reply": r["reply"]}, ensure_ascii=False))
        L.append("=== END DRAWINGS ===")
    return L


def stamp(lines, shape="log", job="bench (2b, auto)", nl="\n", bom_first=False):
    out = []
    for n, t in enumerate(lines):
        s = "2026-11-30T20:%02d:%02d.%07dZ %s" % (10 + n // 60 % 50, n % 60, (n * 7919) % 10000000, t)
        if shape == "view":
            s = "%s\t%s\t%s%s" % (job, "Run the bench" if n > 5 else "UNKNOWN STEP", "\ufeff" if n == 0 else "", s)
        elif bom_first and n == 0:
            s = "\ufeff" + s
        out.append(s)
    return nl.join(out) + nl


SEEN = {}


def put(name, data, enc="utf-8", share=False):
    data = data if isinstance(data, bytes) else data.encode(enc)
    if share and data in SEEN:
        return SEEN[data]          # the same bytes were written already: use that file
    SEEN.setdefault(data, name)
    with open(os.path.join(OUT, name), "wb") as f:
        f.write(data)
    return name


def wlog(name, rows, shape="log", nl="\n", enc="utf-8", share=False, **kw):
    return put(name, stamp(log_lines(rows, **kw), shape=shape, nl=nl), enc, share)


def save_json(rows, lantern="1.24.43", model=SERVER % M2, quick=False, prompt="short", seconds=4020.0, set_="a", processor=None, extra=None):
    """The AI tile's Save JSON: every row with pass, replies whole."""
    doc = {"bench": "Lantern Bench v3", "set": set_, "when": "2026-11-17T16:12:48.092Z", "lantern": lantern, "engine": "server", "model": model, "quick": quick,
           "library": [], "prompt": prompt, "device": {"cores": 32}, "loadSeconds": None, "seconds": seconds, "rows": []}
    if processor:
        doc["processor"] = processor
    for r in rows:
        d = {"id": r["id"], "cat": r["cat"], "q": "The question %s asks?" % r["id"], "pass": r["ok"], "why": r.get("why", ""), "rounds": 2 if r.get("first") else 1, "reply": r.get("reply", "")}
        if r.get("first"):
            d["first"] = r["first"]
        doc["rows"].append(d)
    doc.update(extra or {})
    for k in [k for k, v in doc.items() if v == "__drop__"]:
        del doc[k]
    return doc


def wjson(name, rows, **kw):
    return put(name, json.dumps(save_json(rows, **kw), ensure_ascii=False))


def l2r_json(rows, lantern="1.24.43", model=M2, prompt="short", processor=P7763, set_="a"):
    """What train/log_to_runs.py writes: the rows as the log prints them (a failed reply cut), no minutes."""
    out = []
    for r in rows:
        if r["cat"] == "alone" and not r["ok"]:
            continue
        d = slim_passed(r) if r["ok"] else slim_failed(r)
        d["pass"] = r["ok"]
        out.append(d)
    return {"bench": "lantern", "source": "job.log", "lantern": lantern, "model": model, "prompt": prompt, "processor": processor, "set": set_, "rows": out}


def case(name, older, newer, expect, note, args=None):
    assert not any(c["name"] == name for c in CASES), name
    for k in ("gained", "lost", "failed_in_both", "same_first"):
        if expect.get(k) is not None:
            expect[k] = sorted(expect[k])
    CASES.append({"name": name, "args": args or [], "older": older, "newer": newer, "expect": expect, "note": note})


def pair(name, a, b, fa="log", fb_="log", ka=None, kb=None, note="", extra=None, args=None, plain=True, minutes=(61, 67)):
    """Write two files from row lists and add the case with the truth of the rows."""
    ka, kb = dict(ka or {}), dict(kb or {})
    names = []
    for side, rows, fmt, kw, mins, ver in (("old", a, fa, ka, minutes[0], "1.24.42"), ("new", b, fb_, kb, minutes[1], "1.24.43")):
        kw.setdefault("lantern", ver)
        if fmt in ("log", "view"):
            kw.setdefault("minutes", mins)
            shape_kw = dict((k, kw.pop(k)) for k in ("nl", "enc") if k in kw)
            names.append(wlog("%s_%s.log" % (name, side), rows, shape=fmt, share=True, **dict(kw, **shape_kw)))
        elif fmt == "save":
            kw.setdefault("seconds", mins * 60.0)
            names.append(wjson("%s_%s.json" % (name, side), rows, **kw))
        else:
            names.append(put("%s_%s.json" % (name, side), json.dumps(l2r_json(rows, **kw), ensure_ascii=False)))
    e = truth(a, fa, b, fb_)
    if plain:
        e["no_warning"] = True
        e["older_processors"] = e["newer_processors"] = [P7763]
        e["older_model"] = e["newer_model"] = M2
        if fa in ("log", "view", "save"):
            e["older_minutes"] = minutes[0]
        if fb_ in ("log", "view", "save"):
            e["newer_minutes"] = minutes[1]
    e.update(extra or {})
    case(name, names[0], names[1], e, note, args)
    return names


# ================================================================ A. plain splits
SPLITS = [(8, 2, 2, 3), (9, 1, 1, 2), (10, 2, 1, 2), (6, 0, 2, 3), (0, 0, 2, 4), (1, 0, 1, 2), (5, 0, 1, 2),
          (5, 5, 1, 2), (3, 3, 0, 3), (7, 1, 1, 2), (12, 3, 1, 2), (13, 4, 1, 1),
          (16, 6, 1, 1), (7, 0, 0, 0), (0, 0, 0, 6), (0, 0, 5, 0), (22, 10, 0, 1), (2, 1, 1, 1)]
MIRROR = [(8, 2), (9, 1), (10, 2), (6, 0), (1, 0), (5, 0), (7, 1), (12, 3), (13, 4), (16, 6), (22, 10), (15, 5), (11, 3), (4, 0)]
FMTS = [("log", "log"), ("view", "view"), ("log", "view"), ("l2r", "l2r"), ("log", "l2r"), ("l2r", "log"), ("view", "l2r")]
PTEXT = {(8, 2): "0.11", (9, 1): "0.02", (10, 2): "0.04", (6, 0): "0.03", (13, 4): "0.049", (16, 6): "0.052", (2, 8): "0.11", (1, 9): "0.02", (2, 10): "0.04",
         (4, 13): "0.049", (6, 16): "0.052", (22, 10): "0.0501", (10, 22): "0.0501", (3, 12): "0.04", (0, 1): "p = 1", (1, 0): "p = 1", (3, 3): "p = 1", (12, 3): "0.04", (5, 0): "0.06", (0, 5): "0.06", (0, 6): "0.03", (11, 3): "0.06", (15, 5): "0.04", (5, 5): "p = 1", (0, 0): "p = 1"}
for n, (g, l, f, pb) in enumerate(SPLITS):
    a, b = split_rows(g, l, f, pb)
    fa, fb_ = FMTS[n % len(FMTS)]
    ex = {"stdout_has": ["GAINED %d, LOST %d" % (g, l)]}
    if (g, l) in PTEXT:
        ex["stdout_has"].append(PTEXT[(g, l)])
    if g + l and pf(g, l) >= 0.05:
        ex["stdout_has"].append("NOT a finding")
    lk = {} if n % 4 == 0 or fa == "l2r" else {"lean": True}
    lk2 = {} if n % 4 == 0 or fb_ == "l2r" else {"lean": True}
    if (g, l) in MIRROR:      # two runs of ONE version, so that the pair can be given either way round with no warning due
        lk["lantern"] = lk2["lantern"] = "1.24.43"
    names_ = pair("split_%02d_g%d_l%d" % (n, g, l), a, b, fa, fb_, ka=lk, kb=lk2, note="plain right input (%s then %s): %d gained, %d lost, %d failed in both, %d passed in both; same model, same processor, versions the right way; p = %s exactly. No warning is due." % (fa, fb_, g, l, f, pb, p_exact(g, l)), extra=ex)

    if (g, l) in MIRROR:
        e_ = dict(CASES[-1]["expect"])
        e_["gained"], e_["lost"] = e_["lost"], e_["gained"]
        if "older_minutes" in e_ or "newer_minutes" in e_:
            om, nm = e_.pop("older_minutes", None), e_.pop("newer_minutes", None)
            if nm is not None: e_["older_minutes"] = nm
            if om is not None: e_["newer_minutes"] = om
        e_["stdout_has"] = ["GAINED %d, LOST %d" % (l, g)] + ([PTEXT[(l, g)]] if (l, g) in PTEXT else []) + (["NOT a finding"] if pf(g, l) >= 0.05 else [])
        case("split_%02d_g%d_l%d_mirror" % (n, l, g), names_[1], names_[0], e_, "the same two files the other way round (both are runs of 1.24.43, so neither order is wrong): %d gained, %d lost, the same p." % (l, g))

# with questions only in one run (a version that adds questions): counted apart, left out of the split
for n, (g, l, f, pb, oo, on) in enumerate([(9, 1, 1, 2, 0, 5), (8, 2, 1, 2, 3, 0), (6, 0, 1, 2, 2, 7), (2, 2, 2, 2, 4, 4)]):
    a, b = split_rows(g, l, f, pb, oo, on)
    pair("added_%d_g%d_l%d" % (n, g, l), a, b, "log", "log", ka={"lean": n != 0}, kb={"lean": n != 0}, note="plain right input: %d questions only in the older run and %d only in the newer; they are counted apart and are no part of the split, and no warning is due (a version that adds questions is ordinary)." % (oo, on),
         extra={"stdout_has": ["GAINED %d, LOST %d" % (g, l)]})

# ================================================================ B. the mark [same first reply]
LONG = "".join("Step %d: open valve %d and read gauge %d. " % (i, i * 3 % 17, i * 7 % 23) for i in range(1, 60))   # > 2000 characters
assert len(LONG) > 2000
X700 = LONG[:700]


def sf(name, ra, rb, fa="log", fb_="log", note="", fill=True, **kw):
    a, b = [ra], [rb]
    if fill:
        a += [R(20, True, tag="A")]
        b += [R(20, True, tag="B")]
    pair("same_" + name, a, b, fa, fb_, note=note, ka={"lean": True} if fa in ("log", "view") else None, kb={"lean": True} if fb_ in ("log", "view") else None, **kw)


sf("equal_gained", R(0, False, "=WEIGHT(70,\"Moon\")\nANSWER: 113 N"), R(0, True, "=WEIGHT(70,\"Moon\")\nANSWER: 113 N"), note="gained with the first reply word for word the same in both: the mark is due.")
sf("equal_lost", R(0, True, "=WEIGHT(70,\"Moon\")\nANSWER: 113 N"), R(0, False, "=WEIGHT(70,\"Moon\")\nANSWER: 113 N"), note="lost with the same first reply: the mark is due.")
sf("equal_failed_both", R(0, False, "ANSWER: 16.16 newtons"), R(0, False, "ANSWER: 16.16 newtons"), note="failed in both with the same reply: the mark is due.")
sf("one_char", R(0, False, "=WEIGHT(70,\"Moon\")\nANSWER: 113 N"), R(0, True, "=WEIGHT(70,\"Moon\")\nANSWER: 113 N."), note="the replies differ in one character (a full stop at the end): no mark.")
sf("one_char_middle", R(0, False, LONG[:300] + "x" + LONG[301:650]), R(0, False, LONG[:650]), note="650 characters, one different in the middle: no mark.")
sf("case_only", R(0, False, "answer: 12 volts"), R(0, True, "ANSWER: 12 volts"), note="the same but for capitals: not word for word, no mark.")
sf("trailing_newline", R(0, False, "ANSWER: 12 volts\n"), R(0, True, "ANSWER: 12 volts"), note="one ends in a newline: not the same reply, no mark.")
sf("cut_vs_whole_same", R(0, False, LONG[:900]), R(0, True, LONG[:900]), note="the older failed (printed to 700), the newer passed (printed whole, 900): the same as far as both print, the mark is due.")
sf("cut_vs_whole_same_lost", R(0, True, LONG[:900]), R(0, False, LONG[:900]), note="the mirror: passed whole (900), then failed and cut at 700: the mark is due.")
sf("cut_vs_whole_differs_before_700", R(0, False, LONG[:500] + "#" + LONG[501:900]), R(0, True, LONG[:900]), note="one character differs at 500, inside what both print: no mark.")
sf("cut_vs_whole_differs_at_699", R(0, False, LONG[:699] + "#" + LONG[700:900]), R(0, True, LONG[:900]), note="the 700th character differs: no mark.")
sf("cut_vs_whole_differs_at_700", R(0, False, LONG[:700] + "#" + LONG[701:900]), R(0, True, LONG[:900]), note="the 701st character differs, which the failed row does not print: the same as far as both print, the mark is due (and the tool says 'as far as the logs print it').")
sf("both_cut_differ_after_700", R(0, False, LONG[:900]), R(0, False, LONG[:800] + "other end"), note="failed in both, both cut at 700 and the same to there: the same as far as both print, the mark is due.")
sf("whole_701_vs_cut", R(0, True, LONG[:701]), R(0, False, LONG[:701]), note="701 characters: passed whole, then failed and cut to 700: the mark is due.")
sf("exactly_700_both", R(0, False, X700), R(0, True, X700), note="a reply exactly 700 long by chance, the same in both: the mark is due.")
sf("exactly_700_vs_699", R(0, False, X700), R(0, True, X700[:699]), note="700 in the failed run, 699 (whole) in the passed one: the passed one is whole and shorter, so they differ: no mark.")
sf("cut_vs_shorter_whole", R(0, False, LONG[:900]), R(0, True, LONG[:650]), note="the failed one shows 700, the passed one is whole at 650: different, no mark.")
sf("make_whole_differ_after_700", R(10, False, "MAKE DRAWING: wheel\n" + LONG[:1200]), R(10, False, "MAKE DRAWING: wheel\n" + LONG[:1000] + "#" + LONG[1001:1200]), note="a made thing is printed whole even when failed; these two differ only after character 1000: no mark.")
sf("make_whole_same_1200", R(10, False, "MAKE DRAWING: wheel\n" + LONG[:1200]), R(10, True, "MAKE DRAWING: wheel\n" + LONG[:1200]), note="a made thing, 1220 characters, the same in both and both whole: the mark is due.")
sf("make_700_vs_longer_failed_both", R(10, False, X700), R(10, False, LONG[:1500]), note="kind make, failed in both, so BOTH are printed whole: one is exactly 700 long and the other 1500 with the same beginning. Neither is cut, they are different replies: no mark.")
sf("make_passed700_vs_failed_longer", R(10, True, X700), R(10, False, LONG[:1500]), note="kind make: passed with a reply exactly 700 long (whole), then failed with one of 1500 (whole, a made thing is not cut) that begins the same. Both whole and different: no mark.")
sf("make_failed_longer_vs_passed700", R(10, False, LONG[:1500]), R(10, True, X700), note="kind make, the mirror: failed 1500 whole, then passed with exactly 700. Different: no mark.")
sf("passed700_vs_failed_cut_same", R(0, True, X700), R(0, False, LONG[:900]), note="not a made thing: the passed reply is whole and exactly 700 long; the failed one is 900 cut to 700. The passed one is known to be 700 long and the other is longer, but as far as both PRINT they are the same. (Debatable; I say the mark as the spec words it: 'a 700-character one is compared to the first 700 of the other'.)")
sf("first_vs_reply_gained", R(0, False, "second try, wrong", first="=VOLTS(2,6)\nANSWER: 12"), R(0, True, "=VOLTS(2,6)\nANSWER: 12"), note="the older run's FIRST reply (it went to a second round) is the newer run's only reply: the same first reply, the mark is due.")
sf("first_vs_reply_differs", R(0, False, "=VOLTS(2,6)\nANSWER: 12"), R(0, True, "=VOLTS(2,6)\nANSWER: 12", first="NEED: the current"), note="the newer run's first reply was another one (its second is the older's only reply): first replies differ, no mark.")
sf("first_same_reply_differs", R(0, False, "then this", first="=AMPS(12,4)"), R(0, False, "then that", first="=AMPS(12,4)"), note="first replies the same, final replies different: the mark is about the first reply, so it is due.")
sf("first_differs_reply_same", R(0, False, "ANSWER: 3 A", first="=AMPS(12,4)"), R(0, False, "ANSWER: 3 A", first="=AMPS(12, 4)"), note="final replies the same, first replies differ by a space: no mark.")
sf("no_reply_both", dict(id="moon-weight", cat="tool", ok=False, why="no reply", reply=""), dict(id="moon-weight", cat="tool", ok=False, why="no reply", reply=""), note="no reply printed in either run (the log leaves an empty reply out): nothing to compare, so no mark (debatable: both wrote nothing).")
sf("no_reply_one", dict(id="moon-weight", cat="tool", ok=False, why="no reply", reply=""), R(0, True, "ANSWER: 113 N"), note="a reply in one run only: no mark.")
sf("unicode_same", R(0, False, "It\u2019s 20\u00b0C \u2013 \u201cwarm\u201d \U0001F600 \u03a9"), R(0, True, "It\u2019s 20\u00b0C \u2013 \u201cwarm\u201d \U0001F600 \u03a9"), note="the same reply with curly quotes, a degree sign, an emoji: the mark is due.")
sf("unicode_differs", R(0, False, "It\u2019s 20\u00b0C"), R(0, True, "It's 20\u00b0C"), note="a curly apostrophe against a straight one: not word for word, no mark.")
sf("line_separator_in_reply", R(0, False, "line one\u2028line two\u0085three\x0cfour"), R(0, True, "line one\u2028line two\u0085three\x0cfour"), note="the reply holds U+2028, U+0085 and a form feed, which json.dumps(ensure_ascii=False) prints as they are: the row is still one line of the log; the same reply, the mark is due and no warning.")
sf("view_shape_same", R(0, False, LONG[:900]), R(0, True, LONG[:900]), "view", "view", note="the gh run view --log shape, cut against whole: the mark is due.")
sf("log_vs_l2r_same", R(0, False, LONG[:900]), R(0, False, LONG[:900]), "log", "l2r", note="a log against the file log_to_runs.py makes of the next log: both cut at 700, the same: the mark is due.")
sf("save_whole_vs_log_cut", R(0, False, LONG[:900]), R(0, False, LONG[:900]), "save", "log", note="Save JSON keeps a failed reply whole (900), the log cuts it at 700: the same as far as both show, the mark is due. (Save JSON names no processor: that warning is due.)",
   plain=False, extra={"warn_has": ["processor is not named"]})
sf("save_700_vs_save_900", R(0, False, X700), R(0, False, LONG[:900]), "save", "save", note="two Save JSON files, which keep every reply whole: one reply is exactly 700 long, the other 900 with the same beginning. Nothing was cut in either, they are different replies: no mark. (Debatable: a file does not say whether it cut.)",
   plain=False, extra={"warn_has": ["processor is not named"]})
# several rows at once, some the same and some not
a = [R(0, False, "A0"), R(1, False, "A1"), R(2, True, "A2"), R(3, True, "A3"), R(4, False, "A4"), R(5, False, "A5"), R(6, True, "A6")]
b = [R(0, True, "A0"), R(1, True, "B1"), R(2, False, "A2"), R(3, False, "B3"), R(4, False, "A4"), R(5, False, "B5"), R(6, True, "B6")]
pair("same_mixed_rows", a, b, note="seven rows: of two gained, two lost and two failed in both, one of each has the same first reply.", extra={"stdout_has": ["[same first reply]"]})
pair("same_none_no_legend", [R(0, False, "A0"), R(1, True, "A1")], [R(0, True, "B0"), R(1, True, "A1")], note="no listed row has the same first reply (the one passed in both does, and is not listed).")

# ================================================================ C. the mends: byte order marks, UTF-16, gzip
a, b = split_rows(6, 0, 1, 1)
base = truth(a, "log", b, "log")
ok_plain = dict(base, no_warning=True, older_minutes=61, newer_minutes=67, older_model=M2, newer_model=M2, older_processors=[P7763], newer_processors=[P7763])
la, lb = log_lines(a, lantern="1.24.42", minutes=61, lean=True), log_lines(b, lantern="1.24.43", minutes=67, lean=True)
ta, tb = stamp(la), stamp(lb)
put("enc_plain_old.log", ta); put("enc_plain_new.log", tb)
case("enc_plain", "enc_plain_old.log", "enc_plain_new.log", dict(ok_plain), "the pair every encoding case below is made of, as plain UTF-8: 6 gained, 0 lost.")
put("enc_bom_old.log", "\ufeff" + ta); put("enc_bom_new.log", "\ufeff" + tb)
case("enc_utf8_bom", "enc_bom_old.log", "enc_bom_new.log", dict(ok_plain), "the same with a UTF-8 byte order mark at the start of each file.")
put("enc_utf16le_old.log", b"\xff\xfe" + ta.encode("utf-16-le")); put("enc_utf16be_new.log", b"\xfe\xff" + tb.encode("utf-16-be"))
case("enc_utf16_le_then_be", "enc_utf16le_old.log", "enc_utf16be_new.log", dict(ok_plain), "UTF-16 little-endian with its mark, then big-endian with its mark.")
case("enc_utf16_vs_utf8", "enc_utf16le_old.log", "enc_plain_new.log", dict(ok_plain), "UTF-16 (PowerShell 5's >) against plain UTF-8.")
put("enc_utf16le_crlf_old.log", b"\xff\xfe" + ta.replace("\n", "\r\n").encode("utf-16-le")); put("enc_crlf_new.log", tb.replace("\n", "\r\n"))
case("enc_utf16_crlf_vs_crlf", "enc_utf16le_crlf_old.log", "enc_crlf_new.log", dict(ok_plain), "Windows line ends: UTF-16 with CRLF, then UTF-8 with CRLF.")
put("enc_bom_each_step_old.log", "\n".join(("\ufeff" + x if x[30:].startswith(("## Lantern", "=== FAILED", "=== PASSED", "Processor:", "{")) else x) for x in ta.split("\n")))
case("enc_bom_before_stamps", "enc_bom_each_step_old.log", "enc_plain_new.log", dict(ok_plain), "a byte order mark in front of the timestamp of many lines (GitHub puts one at the start of a step's first line).")
put("enc_bom_after_stamps_old.log", "\n".join((x[:29] + "\ufeff" + x[29:] if x[29:].startswith(("## Lantern", "=== FAILED", "=== PASSED", "Processor:", "Lantern 1", "**", "{")) else x) for x in ta.split("\n")))
case("enc_bom_after_stamps", "enc_bom_after_stamps_old.log", "enc_plain_new.log", dict(ok_plain), "a byte order mark between the timestamp and the text of the lines that matter.")
put("enc_nostamp_old.log", "\n".join(la) + "\n"); put("enc_nostamp_new.log", "\n".join(lb) + "\n")
case("enc_no_timestamps", "enc_nostamp_old.log", "enc_nostamp_new.log", dict(ok_plain), "the step's own output with no timestamps (bench_headless.py run by hand, its output kept): the same lines, the same result.")
put("enc_gzip_old.log.gz", gzip.compress(ta.encode("utf-8"), mtime=0))
case("enc_gzip_refused", "enc_gzip_old.log.gz", "enc_plain_new.log", {"exit": 2, "stdout_has": ["gzip"]}, "a gzip file is refused, and the message says gzip.")
case("enc_gzip_refused_newer", "enc_plain_old.log", "enc_gzip_old.log.gz", {"exit": 2, "stdout_has": ["gzip"]}, "the same as the newer file.")
put("enc_utf16le_nobom_old.log", ta.encode("utf-16-le"))
case("enc_utf16_without_mark", "enc_utf16le_nobom_old.log", "enc_plain_new.log", {"exit": 2}, "UTF-16 with no byte order mark cannot be told for sure: refusing is right (reading it would be right too; a silent comparison of nothing would not).")
ja, jb = l2r_json(a, lantern="1.24.42"), l2r_json(b, lantern="1.24.43")
put("enc_json_bom_old.json", "\ufeff" + json.dumps(ja)); put("enc_json_utf16_new.json", b"\xff\xfe" + json.dumps(jb, indent=1).encode("utf-16-le"))
e = dict(ok_plain); e.pop("older_minutes"); e.pop("newer_minutes")
case("enc_json_bom_and_utf16", "enc_json_bom_old.json", "enc_json_utf16_new.json", e, "kept JSON with a UTF-8 mark, then kept JSON in UTF-16 with its mark.")
put("enc_json_ws_old.json", "\r\n\r\n  \t" + json.dumps(ja, indent=2).replace("\n", "\r\n") + "\r\n")
case("enc_json_leading_space_crlf", "enc_json_ws_old.json", "enc_json_utf16_new.json", dict(e), "kept JSON with blank lines before it and CRLF line ends.")
rb_ = [dict(r) for r in b]
rb_[0] = dict(rb_[0], reply="\ufeff" + rb_[0]["reply"] + "\ufeff")
tb2 = stamp(log_lines(rb_, lantern="1.24.43", minutes=67, lean=True)); put("enc_bom_in_reply_new.log", tb2)
case("enc_bom_inside_a_reply", "enc_plain_old.log", "enc_bom_in_reply_new.log", dict(ok_plain), "a reply that itself begins and ends with U+FEFF: it is inside the row's JSON and nothing of the result changes.")

# ================================================================ D. the mends: the model's name
a, b = split_rows(2, 1, 1, 1)
base = truth(a, "log", b, "log")
NAMES = {}


def mfile(key, model, rows, ver, fmt="log", mins=60):
    if key not in NAMES:
        if fmt == "log":
            NAMES[key] = wlog("model_%s.log" % key, rows, lantern=ver, model=model, minutes=mins, lean=len(NAMES) % 6 != 0)
        else:
            NAMES[key] = wjson("model_%s.json" % key, rows, lantern=ver, model=model, processor=P7763, seconds=mins * 60.0)
    return NAMES[key]


MODELS = {"m2": SERVER % M2, "m2_img": SERVER % (M2 + ", sees images"), "m4": SERVER % M4, "m4_img": SERVER % (M4 + ", sees images"),
          "loading": "the Lantern server on this computer (the model is still loading)", "alone": "the Lantern server on this computer", "q": "?",
          "dev": "on this device: Qwen3.5-0.8B (in this browser)", "dev_loads": "on this device: Qwen3.5-0.8B (in this browser) (loads on first question)",
          "dev_none": "on this device: no model loaded yet", "addr": "server 192.168.1.20:8080", "addr2": "server 127.0.0.1:8081",
          "paren": SERVER % "Qwen3.5-4B (Q4_K_M) v2", "paren_img": SERVER % "Qwen3.5-4B (Q4_K_M) v2, sees images", "bare2": M2, "bare2_img": M2 + ", sees images"}
DEV = "Qwen3.5-0.8B (in this browser)"


def mcase(name, ko, kn, expect, note, args=None, fo="log", fn="log"):
    o = mfile("old_" + ko + ("" if fo == "log" else "_j"), MODELS[ko], a, "1.24.42", fo)
    n = mfile("new_" + kn + ("" if fn == "log" else "_j"), MODELS[kn], b, "1.24.43", fn)
    e = dict(expect)
    if e.get("exit", 0) == 0:
        e = dict(base, **e)
    case("model_" + name, o, n, e, note, args)


NOW = {"no_warning": True}
mcase("same", "m2", "m2", dict(NOW, older_model=M2, newer_model=M2), "the same model line in both: compared, no warning.")
mcase("images_then_not", "m4_img", "m4", dict(NOW, older_model=M4, newer_model=M4), "', sees images' is the vision part, not another model: one model, no warning.")
mcase("not_then_images", "m2", "m2_img", dict(NOW, older_model=M2, newer_model=M2), "the same the other way round.")
mcase("images_both", "m4_img", "m4_img", dict(NOW, older_model=M4, newer_model=M4), "both with ', sees images'.")
mcase("different", "m2", "m4", {"exit": 2, "stdout_has": ["different models", "--other-model"]}, "the 2B then the 4B: refused, and the way to compare them all the same is said.")
mcase("different_images", "m2_img", "m4_img", {"exit": 2}, "two models, both seeing images: refused.")
mcase("different_other_model", "m2", "m4", {"warn_has": ["different models"], "older_model": M2, "newer_model": M4}, "--other-model: compared, with the warning that these are two models.", ["--other-model"])
mcase("same_other_model", "m2", "m2", dict(NOW, older_model=M2, newer_model=M2), "--other-model given for two runs of ONE model: no warning is due (a false 'different models' would be wrong).", ["--other-model"])
mcase("images_other_model", "m4_img", "m4", dict(NOW, older_model=M4, newer_model=M4), "--other-model, one model with and without 'sees images': no warning.", ["--other-model"])
mcase("loading_both", "loading", "loading", {"warn_has": ["model is not named"], "older_model": None, "newer_model": None}, "'(the model is still loading)' names no model: compared, with the warning that the model is not named.")
mcase("loading_then_named", "loading", "m2", {"warn_has": ["model is not named"], "older_model": None, "newer_model": M2}, "one file names none: compared, warned; never refused as 'different models'.")
mcase("named_then_alone", "m2", "alone", {"warn_has": ["model is not named"], "older_model": M2, "newer_model": None}, "the server alone, no label: no name.")
mcase("question_mark", "q", "m2", {"warn_has": ["model is not named"], "older_model": None, "newer_model": M2}, "model `?` (bench_headless.py prints it when the page gave none).")
mcase("device_loads_then_not", "dev_loads", "dev", dict(NOW, older_model=DEV, newer_model=DEV), "'on this device: LABEL (loads on first question)' then 'on this device: LABEL', where LABEL itself ends in brackets: one model, no warning.")
mcase("device_none", "dev_none", "dev", {"warn_has": ["model is not named"], "older_model": None, "newer_model": DEV}, "'on this device: no model loaded yet' (AI.describe() with no model in the browser) names no model: a warning, not a refusal.")
mcase("device_none_both", "dev_none", "dev_none", {"warn_has": ["model is not named"], "older_model": None, "newer_model": None}, "both say 'no model loaded yet': that is not a model's name, and two runs of two models can both say it: the not-named warning is due.")
mcase("address_both", "addr", "addr", {"warn_has": ["model is not named"], "older_model": None, "newer_model": None}, "AI.describe() for a server on another machine says 'server <address>': an address, not a model. Two runs of two different models both say it, so it is no name: the not-named warning is due.")
mcase("address_then_named", "addr", "m2", {"warn_has": ["model is not named"], "older_model": None, "newer_model": M2}, "'server 192.168.1.20:8080' then the 2B by name: these may well be one model (the laptop reached over the network, then at the laptop). Refusing them as 'different models' is wrong: a warning is due.")
mcase("two_addresses", "addr", "addr2", {"warn_has": ["model is not named"], "older_model": None, "newer_model": None}, "two addresses: neither names a model; warned, not refused.")
mcase("label_with_brackets", "paren_img", "paren", dict(NOW, older_model="Qwen3.5-4B (Q4_K_M) v2", newer_model="Qwen3.5-4B (Q4_K_M) v2"), "a label with brackets inside it, with and without 'sees images': one model.")
mcase("json_line_vs_log", "m2", "m2", dict(NOW, older_model=M2, newer_model=M2), "Save JSON keeps the whole describe() line; the log prints the same line: one model.", fo="json")
mcase("json_bare_vs_log_images", "bare2", "m2_img", dict(NOW, older_model=M2, newer_model=M2), "a kept file with the bare label (log_to_runs.py, the fixtures) against a log line with ', sees images': one model.", fo="json")
mcase("json_bare_images", "bare2_img", "m2", dict(NOW, older_model=M2, newer_model=M2), "log_to_runs.py keeps what stands in the brackets, so 'LABEL, sees images': still that model.", fo="json")
mcase("json_different", "bare2", "m4_img", {"exit": 2}, "kept JSON of the 2B, a log of the 4B: refused.", fo="json")
# what log_to_runs.py writes from a log whose model line said "(the model is still loading)": model = "the model is still loading"
d = l2r_json(a, lantern="1.24.42", model="the model is still loading")
put("model_l2r_loading_old.json", json.dumps(d, indent=1))
case("model_l2r_still_loading", "model_l2r_loading_old.json", NAMES["new_m2"], dict(base, warn_has=["model is not named"], older_model=None, newer_model=M2),
     "train/log_to_runs.py keeps what stands in the model line's brackets, so a log that said '(the model is still loading)' becomes a file whose model is 'the model is still loading'. That is no model's name: a warning, not a refusal as 'different models'.")
d = save_json(a, lantern="1.24.42", processor=P7763); d["model"] = {"name": M2, "vision": False}
put("model_dict_old.json", json.dumps(d))
case("model_json_object", "model_dict_old.json", NAMES["new_m2"], dict(base, no_warning=True, older_model=M2, newer_model=M2), "a kept file whose model is an object with a name: that name.")
d = save_json(a, lantern="1.24.42", processor=P7763); del d["model"]
put("model_absent_old.json", json.dumps(d))
case("model_json_absent", "model_absent_old.json", NAMES["new_m2"], dict(base, warn_has=["model is not named"], older_model=None, newer_model=M2), "a kept file with no model at all: warned.")

# ================================================================ E. the mends: the wrong way round
a, b = split_rows(2, 1, 1, 1)
base = truth(a, "log", b, "log")
VF = {}


def vfile(side, ver, fmt="log"):
    k = (side, ver, fmt)
    if k not in VF:
        rows = a if side == "old" else b
        safe = re.sub(r"[^\w.]", "_", str(ver))
        if fmt == "log":
            VF[k] = wlog("ver_%s_%s.log" % (side, safe), rows, lantern=ver, minutes=60, lean=len(VF) % 6 != 0)
        else:
            VF[k] = put("ver_%s_%s.json" % (side, safe), json.dumps(l2r_json(rows, lantern=ver)))
    return VF[k]


def vcase(vo, vn, wrong, note, fo="log", fn="log"):
    e = dict(base)
    if wrong:
        e["warn_has"] = ["wrong way round"]
    else:
        e["no_warning"] = True
    case("ver_%s_then_%s%s" % (vo, vn, "" if (fo, fn) == ("log", "log") else "_" + fo + "_" + fn), vfile("old", vo, fo), vfile("new", vn, fn), e, note)


vcase("1.24.9", "1.24.10", False, "1.24.9 then 1.24.10 is the right way (as words, '1.24.9' sorts after '1.24.10'): no warning.")
vcase("1.24.10", "1.24.9", True, "1.24.10 given as older, 1.24.9 as newer: the warning; gained and lost stay as the files were given.")
vcase("1.24.43", "1.24.43", False, "the same version twice (two runs of one build, to see the noise): no warning.")
vcase("1.24.5", "1.24.38", False, "1.24.5 then 1.24.38: right way.")
vcase("1.24.38", "1.24.5", True, "1.24.38 then 1.24.5: wrong way.")
vcase("1.9.0", "1.24.0", False, "1.9.0 then 1.24.0: right way.")
vcase("2.0.0", "1.24.44", True, "2.0.0 then 1.24.44: wrong way.")
vcase("1.24.44", "1.25.0", False, "1.24.44 then 1.25.0: right way.")
vcase("1.24", "1.24.1", False, "1.24 then 1.24.1: right way.")
vcase("1.24.1", "1.24", True, "1.24.1 then 1.24: wrong way.")
vcase("1.24.44", "1.24.42", True, "kept JSON 1.24.44 given as older, a log of 1.24.42 as newer: wrong way.", fo="json")
vcase("1.24.42", "1.24.44", False, "a log of 1.24.42 then kept JSON of 1.24.44: right way.", fn="json")
vcase("1.24.45-wip", "1.24.43", True, "'1.24.45-wip' (a build of a wip branch) given as older than 1.24.43: its numbers are 1.24.45, above 1.24.43, so the warning is due. (Debatable: the tool may hold that a version with letters cannot be ordered; then it should say it could not check.)")
vcase("1.24.43", "1.24.45-wip", False, "1.24.43 then '1.24.45-wip': right way, no warning.")

# ================================================================ F. the mends: gh run view --log, more than one processor
a, b = split_rows(3, 1, 1, 1)
base = truth(a, "log", b, "log")
okp = dict(base, no_warning=True, older_processors=[P7763], newer_processors=[P7763], older_minutes=61, newer_minutes=67, older_model=M2, newer_model=M2)
la, lb = log_lines(a, lantern="1.24.42", minutes=61), log_lines(b, lantern="1.24.43", minutes=67)
put("view_old.log", stamp(la, "view")); put("view_new.log", stamp(lb, "view", job="bench (2b, auto)"))
case("view_both", "view_old.log", "view_new.log", dict(okp), "both files in the gh run view --log shape (job, TAB, step, TAB, time, text).")
put("view_crlf_old.log", stamp(la, "view", nl="\r\n")); put("api_new.log", stamp(lb))
case("view_crlf_vs_api", "view_crlf_old.log", "api_new.log", dict(okp), "gh run view --log with CRLF (Windows), against gh api.")
put("view_utf16_old.log", b"\xff\xfe" + stamp(la, "view", nl="\r\n").encode("utf-16-le"))
case("view_utf16_vs_api", "view_utf16_old.log", "api_new.log", dict(okp), "gh run view --log > job.log in PowerShell 5: UTF-16, CRLF, tabs.")
put("view_oddjob_old.log", stamp(la, "view", job="bench (0.8b, library) / 2026-11-30T20:51:43.1616070Z x"))
case("view_job_name_with_a_time_in_it", "view_oddjob_old.log", "api_new.log", dict(okp), "a job name that itself holds something like a timestamp: still job, TAB, step, TAB, time, text.")
put("view_emptystep_old.log", "\n".join(re.sub(r"^([^\t]*)\t[^\t]*\t", lambda m: m.group(1) + "\t\t", x) for x in stamp(la, "view").split("\n")))
case("view_empty_step_name", "view_emptystep_old.log", "api_new.log", dict(okp), "the step's name empty (two tabs together): still read.")
# whole run's log: six jobs in one file
put("view_two_jobs.log", stamp(la, "view", job="bench (2b, auto)") + stamp(lb, "view", job="bench (2b, library)"))
case("view_whole_run_two_jobs", "view_two_jobs.log", "api_new.log", {"exit": 2, "stdout_has": ["2 runs"]}, "gh run view --log of a whole run holds every job: refused, saying it holds two runs.")
# processors
PF = {}


def pfile(side, procs, tail=True, key=None):
    k = key or (side + "_" + "_".join(re.sub(r"\W", "", p)[:14] for p in procs) + ("" if tail else "_notail"))
    if k not in PF:
        PF[k] = wlog("proc_%s.log" % k, a if side == "old" else b, lantern="1.24.42" if side == "old" else "1.24.43", procs=procs, tail_proc=tail, minutes=61 if side == "old" else 67)
    return PF[k]


def pcase(name, po, pn, expect, note):
    case("proc_" + name, pfile("old", po), pfile("new", pn), dict(base, older_processors=list(po), newer_processors=list(pn), **expect), note)


pcase("same", (P7763,), (P7763,), {"no_warning": True}, "the same processor, printed twice in each log (at the start and in the tail): one processor, no warning.")
pcase("different", (P7763,), (P9V74,), {"warn_has": ["different processors"], "stdout_has": ["DIFFERENT PROCESSORS"]}, "EPYC 7763 then EPYC 9V74: the warning.")
pcase("different_intel", (PXEON,), (P7763,), {"warn_has": ["different processors"]}, "Xeon then EPYC: the warning.")
pcase("none_older", (), (P7763,), {"warn_has": ["processor is not named"]}, "the older log names no processor (a log from before the line was printed): warned.")
pcase("none_both", (), (), {"warn_has": ["processor is not named"]}, "neither names one: warned.")
pcase("two_in_older", (P7763, P9V74), (P7763,), {"warn_has": ["more than one processor"]}, "the older log names two processors: warned that which one it ran on is not known.")
pcase("two_in_both_same", (P7763, P9V74), (P7763, P9V74), {"warn_has": ["more than one processor"]}, "both logs name the same two: still warned (twice or once), since neither run's processor is known.")
pcase("two_in_newer_other_order", (P7763, P9V74), (P9V74, P7763), {"warn_has": ["more than one processor"]}, "the same two in another order.")
PF["old_spaces"] = put("proc_old_spaces.log", stamp([(x + "   ") if x.startswith("Processor: ") else x for x in la]))
case("proc_spaces_at_line_end", PF["old_spaces"], pfile("new", (P7763,)), dict(base, no_warning=True, older_processors=[P7763]), "spaces at the end of the Processor line: the same processor, no warning.")
put("proc_old_spaces2.log", stamp([x.replace("Processor: ", "Processor:   ") if x.startswith("Processor: ") else x for x in la]))
case("proc_spaces_after_colon", "proc_old_spaces2.log", pfile("new", (P7763,)), dict(base, no_warning=True, older_processors=[P7763]), "three spaces after 'Processor:' (not what the workflow's sed writes; a line retyped or aligned by hand): the same processor. Debatable.")
d = l2r_json(a, lantern="1.24.42", processor=P7763); put("proc_json_old.json", json.dumps(d))
case("proc_json_vs_log_same", "proc_json_old.json", pfile("new", (P7763,)), dict(base, no_warning=True, older_processors=[P7763], newer_processors=[P7763]), "kept JSON with its processor, a log with the same: no warning.")
case("proc_json_vs_log_different", "proc_json_old.json", pfile("new", (P9V74,)), dict(base, warn_has=["different processors"]), "kept JSON on one processor, a log on another: the warning.")
d = l2r_json(a, lantern="1.24.42", processor=None); put("proc_json_none_old.json", json.dumps(d))
case("proc_json_null", "proc_json_none_old.json", pfile("new", (P7763,)), dict(base, warn_has=["processor is not named"], older_processors=[]), "log_to_runs.py writes processor: null for a log that printed none: warned.")

# ================================================================ G. the mends: many moved questions (whole numbers), p near 0.05
N = 1040


BIGF = {"big_none.json": lambda i: False, "big_1030.json": lambda i: i <= 1030}
for name_, fn_ in BIGF.items():
    put(name_, json.dumps({"lantern": "1.24.43", "model": M2, "processor": P7763, "rows": [{"id": "q%d" % i, "pass": bool(fn_(i))} for i in range(1, N + 1)]}, separators=(",", ":")))


def bigcase(name, o, n, g, l, note):
    fo, fn = BIGF[o], BIGF[n]
    gi = ["q%d" % i for i in range(1, N + 1) if not fo(i) and fn(i)]
    li = ["q%d" % i for i in range(1, N + 1) if fo(i) and not fn(i)]
    assert (len(gi), len(li)) == (g, l)
    case("big_" + name, o, n, {"exit": 0, "paired": N, "gained": gi if g < 100 else None, "lost": li if l < 100 else None, "p": pf(g, l), "under_0_05": p_exact(g, l) < Fraction(1, 20), "no_warning": True,
                               "stdout_has": ["GAINED %d, LOST %d" % (g, l)]}, note)
    CASES[-1]["expect"] = dict((k, v) for k, v in CASES[-1]["expect"].items() if v is not None)


bigcase("1030_gained", "big_none.json", "big_1030.json", 1030, 0, "1030 gained, none lost: p = 2 / 2^1030, about 1.7e-310 (a number a float still holds, below 1e-308). Under 0.05. No overflow.")
bigcase("1030_lost", "big_1030.json", "big_none.json", 0, 1030, "the mirror: 1030 lost.")
bigcase("same_file", "big_1030.json", "big_1030.json", 0, 0, "a file against itself: nothing moved, p = 1.")

# ================================================================ H. other things a comparison must say or refuse
a, b = split_rows(4, 1, 1, 2)
base = truth(a, "log", b, "log")
def LL(rows, **kw):
    return log_lines(rows, **dict(kw, lean=True))


O = wlog("x_old.log", a, lantern="1.24.42", minutes=61)
NW = wlog("x_new.log", b, lantern="1.24.43", minutes=67)
okx = dict(base, no_warning=True)
case("x_plain", O, NW, dict(okx, older_minutes=61, newer_minutes=67), "the pair the cases below vary: 4 gained, 1 lost, 1 failed in both, 2 passed in both.")
case("x_missing_older", "not_there.log", NW, {"exit": 2, "stdout_has": ["not_there.log"]}, "the older file does not exist: refused, naming it.")
case("x_missing_newer", O, "not_there_either.json", {"exit": 2, "stdout_has": ["not_there_either.json"]}, "the newer file does not exist.")
put("x_empty.log", "")
case("x_empty_file", "x_empty.log", NW, {"exit": 2}, "an empty file: refused.")
put("x_not_bench.log", stamp(["##[group]Run actions/checkout@v4", "Syncing repository: adamweldon/Lantern_Office_Suite", "Processor: " + P7763, "plan: 6 jobs", "##[endgroup]"]))
case("x_not_a_bench_log", "x_not_bench.log", NW, {"exit": 2}, "a job log with no bench in it (the plan job): refused.")
put("x_failed_only_old.log", stamp(LL(a, lantern="1.24.37", minutes=61, passed_block=False)))
case("x_failed_rows_only_older", "x_failed_only_old.log", NW, {"exit": 2, "stdout_has": ["only failed rows"]}, "a log from before 1.24.38 prints its failed rows and its drawings, no passed rows: refused, with that reason.")
case("x_failed_rows_only_newer", O, "x_failed_only_old.log", {"exit": 2, "stdout_has": ["only failed rows"]}, "the same as the newer file.")
# the repository's own kept evidence: tests/fixtures/bench_run_<version>_<model>.json holds the FAILED rows only
fx = {"bench": "Lantern Bench v3, headless (tools/bench_headless.py) on a GitHub computer: 4 cores, 16 GB, no graphics card, no library", "lantern": "1.24.42", "engine": "server", "model": M2, "quick": False,
      "run": "https://github.com/OWNER/REPO/actions/runs/1", "processor": P7763, "summary": {"n": len(a), "pass": len([r for r in a if r["ok"]]), "score": 50},
      "note": "the failed rows of the run as the log prints them (=== FAILED ROWS), as the model wrote them", "rows": [dict(slim_failed(r), **{"pass": False}) for r in a if not r["ok"]]}
put("x_fixture_failed_only_old.json", json.dumps(fx, indent=1))
case("x_fixture_of_failed_rows_as_older", "x_fixture_failed_only_old.json", NW, {"exit": 2},
     "tests/fixtures/bench_run_<version>_<model>.json is how this project keeps a run's FAILED rows (CLAUDE.md, Evidence). Its summary says 8 questions, 3 passed; its rows are the 5 failed, each with pass: false. As the older file, every question it failed and the newer passed is 'gained' and nothing can be 'lost' (the passed rows are not in it): the split is one-sided by construction. It must be refused like a log of failed rows only, or at the least warned that its rows are fewer than its summary's n.")
case("x_fixture_of_failed_rows_as_newer", O, "x_fixture_failed_only_old.json", {"exit": 2}, "the same file as the newer one: everything it holds is failed, so nothing can be gained: refused (or warned).")
fxn = dict(fx, lantern="1.24.43", summary={"n": len(b), "pass": len([r for r in b if r["ok"]]), "score": 75}, rows=[dict(slim_failed(r), **{"pass": False}) for r in b if not r["ok"]])
put("x_fixture_failed_only_new.json", json.dumps(fxn, indent=1))
case("x_two_fixtures_of_failed_rows", "x_fixture_failed_only_old.json", "x_fixture_failed_only_new.json", {"exit": 2},
     "two such files, as tests/fixtures holds for version after version. Really 4 were gained and 1 lost; the files hold only what failed, so the tool can see neither (a gained question is 'only in the older run', a lost one 'only in the newer') and would say GAINED 0, LOST 0, 'No question moved'. Refuse, or read the failed lists against each other and say that is what was done.")
fx2 = dict(fx); fx2["rows"] = [dict(r) for r in fx["rows"]]
for r in fx2["rows"]:
    del r["pass"]
put("x_fixture_no_pass_key_old.json", json.dumps(fx2, indent=1))
case("x_fixture_rows_without_pass", "x_fixture_no_pass_key_old.json", NW, {"exit": 2}, "the same fixture with no pass on its rows (older fixtures are so): there is nothing to compare: refused.")
sv = save_json(a, lantern="1.24.42", processor=P7763, seconds=3660.0)
sv["summary"] = {"n": len(a), "pass": len([r for r in a if r["ok"]]), "score": 50}
put("x_save_whole_old.json", json.dumps(sv, indent=1))
case("x_save_json_with_summary", "x_save_whole_old.json", NW, dict(okx, older_minutes=61, newer_minutes=67), "a whole Save JSON (with a processor added by hand, as the fixtures have) whose summary agrees with its rows: no warning.")
sv2 = dict(sv); sv2["rows"] = sv["rows"][:5]
put("x_save_cut_old.json", json.dumps(sv2, indent=1))
t8 = truth(a[:5], "save", b, "log")
case("x_save_json_rows_fewer_than_summary", "x_save_cut_old.json", NW, dict(t8, warn_has=["summar"]), "a Save JSON whose summary says n = 8 and whose rows are 5 (cut, or part pasted): the tool says this of a log ('its summary says ... its rows are ...'); a kept file's own summary deserves the same warning.")
# cut and damaged logs
cut = stamp(la_ := LL(a, lantern="1.24.42", minutes=61))
lines = cut.split("\n")
ip = [i for i, x in enumerate(lines) if "=== PASSED ROWS" in x][0]
put("x_cut_in_passed_old.log", "\n".join(lines[:ip + 3]) + "\n")
passed_ids = [r["id"] for r in a if r["ok"]][:2]
kept = [r for r in a if not r["ok"] or r["id"] in passed_ids]
case("x_cut_inside_passed_rows", "x_cut_in_passed_old.log", NW, dict(truth(kept, "log", b, "log"), warn_has=["cut short"]), "the older log stops after two passed rows: what is in it is compared, with the warning that its rows are fewer than its summary says.")
put("x_cut_midline_old.log", "\n".join(lines[:ip + 3]) + "\n" + lines[ip + 3][:60])
case("x_cut_in_the_middle_of_a_row", "x_cut_midline_old.log", NW, dict(truth(kept, "log", b, "log"), warn_has=["cut short"]), "the same, ending in half a row: the half row is left out and said.")
put("x_two_logs.log", cut + stamp(lb_ := LL(b, lantern="1.24.43", minutes=67)))
case("x_two_logs_in_one_file", "x_two_logs.log", NW, {"exit": 2, "stdout_has": ["2 runs"]}, "cat old.log new.log > both.log: refused.")
case("x_same_file_twice", O, O, dict(truth(a, "log", a, "log"), exit=0), "the same log as older and newer: nothing moved, p = 1, every failed row has the same first reply. (A warning that it is one file would be fair; none is demanded.)")
dup = list(a) + [a[0]]
put("x_dup_same_old.log", stamp(LL(dup, lantern="1.24.42", minutes=61, said=(len([r for r in a if r["ok"]]), len(a)))))
case("x_row_twice_same_verdict", "x_dup_same_old.log", NW, dict(base, warn_has=["twice"]), "one row printed twice with the same verdict: counted once, and said.")
flip = dict(a[0], ok=not a[0]["ok"])
if not flip["ok"]:
    flip["why"] = "wrong value"
put("x_dup_contra_old.log", stamp(LL(list(a) + [flip], lantern="1.24.42", minutes=61, said=(len([r for r in a if r["ok"]]), len(a)))))
case("x_row_passed_and_failed", "x_dup_contra_old.log", NW, dict(truth([r for r in a if r["id"] != a[0]["id"]], "log", b, "log"), warn_has=["both passed and failed"]), "one question both passed and failed in the older file: it cannot be paired; left out of the split and said.")
put("x_said_other_old.log", stamp(LL(a, lantern="1.24.42", minutes=61, said=(len([r for r in a if r["ok"]]) + 2, len(a) + 3))))
case("x_summary_disagrees_with_rows", "x_said_other_old.log", NW, dict(base, warn_has=["summary says"]), "the summary says three more questions than the rows hold: warned.")
put("x_notfinished_old.log", stamp(LL(a, lantern="1.24.42", minutes=320, state="NOT finished (ran out of time after 320 minutes)")))
case("x_run_not_finished", "x_notfinished_old.log", NW, dict(base, warn_has=["did not finish"], older_minutes=320), "the older run did not finish: its missing questions are missing, not failed: warned.")
put("x_prompt_library_new.log", stamp(LL(b, lantern="1.24.43", minutes=67, prompt="library")))
case("x_different_prompts", O, "x_prompt_library_new.log", dict(base, warn_has=["different prompts"]), "prompt short, then prompt library: the two runs showed the model different instructions: warned.")
put("x_prompt_none_new.log", stamp(LL(b, lantern="1.24.43", minutes=67, prompt=None)))
case("x_prompt_not_said", O, "x_prompt_none_new.log", dict(okx), "the newer log has no Prompt line (bench_headless.py prints it only when the report has one): no warning is demanded for that.")
put("x_quick_new.log", stamp(LL(b[:5], lantern="1.24.43", minutes=12, kind="quick")))
case("x_full_then_quick", O, "x_quick_new.log", dict(truth(a, "log", b[:5], "log"), warn_has=["quick"], newer_minutes=12), "a full run then a quick run: only the questions in both are paired, and that is said.")
other = [R("zz-%d" % i, i % 2 == 0, cat="tool") for i in range(6)]
put("x_nothing_common_new.log", stamp(LL(other, lantern="1.24.43", minutes=67)))
case("x_no_question_in_common", O, "x_nothing_common_new.log", {"exit": 2, "stdout_has": ["no question in common"]}, "no id in both: refused.")
al_a = list(a) + [dict(id="alone-cups", cat="alone", ok=True, reply="Yellow, Red"), dict(id="alone-queue", cat="alone", ok=True, reply="Eve")]
al_b = list(b) + [dict(id="alone-cups", cat="alone", ok=False, reply="Red", why="no"), dict(id="alone-knights", cat="alone", ok=True, reply="B")]
put("x_alone_old.log", stamp(LL(al_a, lantern="1.24.42", minutes=61))); put("x_alone_new.log", stamp(LL(al_b, lantern="1.24.43", minutes=67)))
case("x_puzzles_alone_not_counted", "x_alone_old.log", "x_alone_new.log", dict(okx, only_in_older=0, only_in_newer=0), "rows of kind 'alone' (the puzzles without Lantern's tools; the log prints only the ones that passed) are not scored: not paired, not gained or lost, not 'only in' one run, no warning.")
svb = save_json(al_a, lantern="1.24.42", processor=P7763, seconds=3660.0)
put("x_alone_old.json", json.dumps(svb)); put("x_alone_new.json", json.dumps(save_json(al_b, lantern="1.24.43", processor=P7763, seconds=4020.0)))
case("x_puzzles_alone_json", "x_alone_old.json", "x_alone_new.json", dict(truth(a, "save", b, "save"), no_warning=True, only_in_older=0, only_in_newer=0, older_minutes=61, newer_minutes=67), "the same in Save JSON, where a failed 'alone' row is kept too: alone-cups passed then failed and must not be counted as lost.")
# draw rows: the DRAWINGS block repeats ids, with pass
dr_a = list(a) + [R("make-sun-sea", False, cat="make", reply="MAKE DRAWING: house\nrect 2 2 4 4 fill red\nEND")]
dr_b = list(b) + [R("make-sun-sea", True, cat="make", reply="MAKE DRAWING: house\nrect 2 2 4 4 fill red\ntri 2 2 4 0 6 2 fill red\nEND")]
put("x_draw_old.log", stamp(LL(dr_a, lantern="1.24.42", minutes=61))); put("x_draw_new.log", stamp(LL(dr_b, lantern="1.24.43", minutes=67)))
case("x_drawings_block_not_rows", "x_draw_old.log", "x_draw_new.log", dict(truth(dr_a, "log", dr_b, "log"), no_warning=True), "the DRAWINGS block prints the drawn rows again (with their own pass): they are not rows a second time; no 'twice' warning.")
# set B: the log's kind is 'set B full', a kept JSON says quick: false and set: b
sb_a = [dict(r, id=r["id"] + "-b") for r in a]
sb_b = [dict(r, id=r["id"] + "-b") for r in b]
put("x_setb_old.log", stamp(LL(sb_a, lantern="1.24.42", minutes=61, kind="set B full", cmd="python3 tools/bench_headless.py --out bench-out --label 2b --set b")))
put("x_setb_new.json", json.dumps(save_json(sb_b, lantern="1.24.43", processor=P7763, set_="b", seconds=4020.0)))
case("x_set_b_log_then_set_b_json", "x_setb_old.log", "x_setb_new.json", dict(truth(sb_a, "log", sb_b, "save"), no_warning=True),
     "a set B run's log says 'set B full run' (bench_pane.js: kind = 'set B ' + full); the Save JSON of the next set B run says set: 'b', quick: false. Both are full runs of set B: no warning is due. A warning 'One is a set B full run and the other a full run' would be false.")
put("x_setb_new.log", stamp(LL(sb_b, lantern="1.24.43", minutes=67, kind="set B full")))
case("x_set_b_both_logs", "x_setb_old.log", "x_setb_new.log", dict(truth(sb_a, "log", sb_b, "log"), no_warning=True), "two set B logs: no warning.")
ch = [r for r in b if r["id"].startswith("make-") or r["cat"] == "tool"]
put("x_chosen_new.log", stamp(LL(ch, lantern="1.24.43", minutes=20, kind="chosen")))
case("x_full_then_chosen", O, "x_chosen_new.log", dict(truth(a, "log", ch, "log"), warn_has=["chosen"]), "a full run, then a run of chosen questions: only those are paired, and it is said.")
# trailing space on the header line (a log pasted from a terminal or a web page)
put("x_trailing_space_old.log", "\n".join(x + ("  " if ("model `" in x or "scored questions" in x or x.startswith("Processor: ")) else "") for x in la_) + "\n")
case("x_trailing_spaces_on_header_lines", "x_trailing_space_old.log", NW, dict(okx, older_model=M2, older_minutes=61), "the summary pasted with two spaces at the end of its lines (and no timestamps): the same lines; the model, the minutes and the processor are still there, so no warning. (Debatable: not what gh writes.)")
# JSON oddities
put("x_json_list.json", json.dumps([dict(slim_failed(r) if not r["ok"] else slim_passed(r), **{"pass": r["ok"]}) for r in a], indent=1))
case("x_rows_json_a_bare_list", "x_json_list.json", NW, dict(truth(a, "l2r", b, "log"), exit=0), "bench_headless.py keeps rows.json: the run's rows as a bare JSON list, each with pass. It is a run kept as JSON and can be paired. (Debatable: refusing with a reason that fits would also do; the tool's reason, 'no line in it begins === FAILED ROWS', does not fit a JSON file.)")
put("x_json_no_rows.json", json.dumps({"lantern": "1.24.42", "model": M2}))
case("x_json_without_rows", "x_json_no_rows.json", NW, {"exit": 2}, "JSON with no rows: refused.")
put("x_json_deep.json", "{\"rows\":" + "[" * 12000 + "]" * 12000 + "}")
case("x_json_nested_12000_deep", "x_json_deep.json", NW, {"exit": 2}, "JSON nested 12000 deep (a damaged or hostile file): refused with a reason, not a Python traceback.")
bad = save_json(a, lantern="1.24.42", processor=P7763)
bad["rows"][0]["pass"] = "true"; bad["rows"][1]["pass"] = 1
put("x_json_pass_not_bool.json", json.dumps(bad))
gone = [bad["rows"][0]["id"], bad["rows"][1]["id"]]
case("x_json_pass_not_true_false", "x_json_pass_not_bool.json", NW, dict(truth([r for r in a if r["id"] not in gone], "save", b, "log"), warn_has=["pass"]), "two rows whose pass is 'true' (a word) and 1: not a verdict; left out and said.")
put("x_binary.bin", bytes(range(256)) * 20)
case("x_binary_file", "x_binary.bin", NW, {"exit": 2}, "a binary file: refused.")

# the blocks alone, with a byte order mark and no timestamps (review 1's finding 1, tried again)
blk = lambda L_: "\n".join(L_[[i for i, x in enumerate(L_) if x.startswith("=== FAILED")][0]:[i for i, x in enumerate(L_) if x.startswith("=== END PASSED")][0] + 1]) + "\n"
put("x_blocks_bom_old.log", "\ufeff" + blk(la_)); put("x_blocks_bom_new.log", "\ufeff" + blk(lb_).replace("\n", "\r\n"))
case("x_blocks_alone_with_bom", "x_blocks_bom_old.log", "x_blocks_bom_new.log", dict(base, warn_has=["model is not named", "processor is not named"]), "only the lines from === FAILED ROWS to === END PASSED ROWS ===, saved with a byte order mark: the rows are all there (4 gained, 1 lost); the model and the processor are not, and that is said.")
put("x_cr_only_old.log", cut.replace("\n", "\r"))
case("x_old_mac_line_ends", "x_cr_only_old.log", NW, dict(okx), "line ends that are CR alone: the same lines. (Debatable: nothing writes these today; a refusal that says so would do, a refusal that says the file has no rows is loose.)")
# ================================================================ I. real-shaped pairs, cut from the real job logs
TS = re.compile(r"^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d+Z ?")


def read_full(path):
    rows, sect, head = {}, None, {"proc": []}
    for raw in open(path, encoding="utf-8").read().split("\n"):
        line = TS.sub("", raw.rstrip("\r"))
        if line.startswith("=== FAILED ROWS"): sect = "F"; continue
        if line.startswith("=== PASSED ROWS"): sect = "P"; continue
        if line.startswith("=== DRAWINGS"): sect = "D"; continue
        if line.startswith("=== END"): sect = None; continue
        if sect in ("F", "P") and line.startswith("{"):
            r = json.loads(line)
            assert r["id"] not in rows
            rows[r["id"]] = {"id": r["id"], "cat": r.get("cat"), "ok": sect == "P", "reply": r.get("reply") or "", "first": r.get("first") or "", "_printed": True}
            continue
        if sect: continue
        m = re.match(r"Lantern (\S+), model `(.*)`, (.*) run, (.*)\.$", line)
        if m: head["lantern"], head["modelline"] = m.group(1), m.group(2)
        m = re.match(r"\*\*(\d+) of (\d+) scored questions passed \(\d+%\)\*\* in (\d+) minutes", line)
        if m: head["minutes"] = int(m.group(3))
        if line.startswith("Processor: ") and "$" not in line:
            p = line[len("Processor: "):].strip()
            if p not in head["proc"]: head["proc"].append(p)
    return head, rows


def real_first(r):
    v = r["first"] or r["reply"]
    return v, (not r["ok"]) and r["cat"] != "make" and len(v) == 700


def real_same(x, y):
    a_, ca = real_first(x); b_, cb = real_first(y)
    if not a_ or not b_: return False
    if ca and not cb: return a_ == b_[:700]
    if cb and not ca: return b_ == a_[:700]
    return a_ == b_


KEEPIDS = {}


def cut_real(src, dst, cats, shape="log", ids=None):
    """Keep the summary block, the Processor lines and the rows of some kinds, each line as GitHub wrote it; set the summary's count to the rows kept."""
    head, rows = read_full(src)
    keep = dict((i, r) for i, r in rows.items() if r["cat"] in cats and (ids is None or i in ids))
    out, sect, insum = [], None, False
    for raw in open(src, encoding="utf-8").read().split("\n"):
        line = TS.sub("", raw.rstrip("\r"))
        if line.startswith("## Lantern Bench:"): insum = True
        if line.startswith("=== FAILED ROWS"): insum = False; sect = "F"; out.append(raw); continue
        if line.startswith("=== PASSED ROWS"): sect = "P"; out.append(raw); continue
        if line.startswith("=== DRAWINGS"): sect = "D"; out.append(raw); continue
        if line.startswith("=== END"): sect = None; out.append(raw); continue
        if sect in ("F", "P"):
            if line.startswith("{") and json.loads(line)["id"] in keep: out.append(raw)
            continue
        if sect == "D": continue
        if insum:
            m = re.match(r"\*\*(\d+) of (\d+) scored questions passed \((\d+)%\)\*\*", line)
            if m:
                p, n = len([r for r in keep.values() if r["ok"]]), len(keep)
                raw = raw.replace(m.group(0), "**%d of %d scored questions passed (%d%%)**" % (p, n, round(100.0 * p / n)))
            if line.startswith("| `") and line.split("`")[1] not in keep: continue
            out.append(raw); continue
        if line.startswith("Processor") or "Processor: $" in line or line.startswith("--- the computer") or re.match(r"Lantern [\d.]+ files", line) or "bench_headless.py" in line:
            out.append(raw)
    if shape == "view":
        job = "bench (%s)" % os.path.basename(src).split("bench__")[1].replace("_.log", "").replace("__", ", ")
        out = ["%s\tRun the bench\t%s" % (job, x) for x in out]
    put(dst, "\n".join(out) + "\n")
    return head, keep


REALSETS = [("0.8b__library", (42, 43, 44), ("chat", "need", "unknown", "safety"), "08lib"),
            ("2b__library", (42, 44), ("tool", "multi", "need", "unknown", "safety", "reason"), "2lib"),
            ("4b__library", (42, 44), ("make",), "4lib"),
            ("0.8b__auto", (43, 44), ("tool", "multi", "need"), "08auto")]
if os.path.isdir(REAL):
    H = {}
    for model, vers, cats, short in REALSETS:
        # the cut: every question of those kinds that failed in any of the versions, and every fourth of the others
        allrows = [read_full(os.path.join(REAL, "v%d-bench__%s_.log" % (v, model)))[1] for v in vers]
        ids = sorted(set(i for rows_ in allrows for i in rows_))
        failed = set(i for rows_ in allrows for i, r in rows_.items() if not r["ok"])
        rest = [i for i in ids if i not in failed]
        KEEPIDS[short] = failed | set(rest[::10])
        for v in vers:
            H[(short, v)] = cut_real(os.path.join(REAL, "v%d-bench__%s_.log" % (v, model)), "real_%s_v%d.log" % (short, v), cats, ids=KEEPIDS[short])

    def rcase(short, vo, vn, fo=None, fn=None, suffix="", why=""):
        (ho, A), (hn, B) = H[(short, vo)], H[(short, vn)]
        both = sorted(set(A) & set(B))
        g = [i for i in both if not A[i]["ok"] and B[i]["ok"]]
        l = [i for i in both if A[i]["ok"] and not B[i]["ok"]]
        f = [i for i in both if not A[i]["ok"] and not B[i]["ok"]]
        p = pf(len(g), len(l))
        e = {"exit": 0, "gained": g, "lost": l, "failed_in_both": f, "passed_in_both": len(both) - len(g) - len(l) - len(f), "paired": len(both), "only_in_older": len(set(A) - set(B)),
             "only_in_newer": len(set(B) - set(A)), "p": p, "under_0_05": p < 0.05, "same_first": sorted(i for i in g + l + f if real_same(A[i], B[i])),
             "older_processors": ho["proc"], "newer_processors": hn["proc"]}
        name_m = {"08lib": M08, "2lib": M2, "4lib": M4, "08auto": M08}[short]
        e["older_model"] = e["newer_model"] = name_m
        w = []
        if ho["proc"] != hn["proc"]: w.append("different processors")
        if vo > vn: w.append("wrong way round")
        if w: e["warn_has"] = w
        else: e["no_warning"] = True
        if not fo: e["older_minutes"] = ho["minutes"]
        if not fn: e["newer_minutes"] = hn["minutes"]
        case("real_%s_v%d_v%d%s" % (short, vo, vn, suffix), fo or "real_%s_v%d.log" % (short, vo), fn or "real_%s_v%d.log" % (short, vn), e,
             "real job logs of %s, 1.24.%d then 1.24.%d, cut (kinds %s; every question that failed in a version kept here, every tenth of the others; lines as GitHub wrote them; the summary's count set to the rows kept). Processors: %s, then %s.%s"
             % (short, vo, vn, "/".join([c for m_, v_, c, s_ in REALSETS if s_ == short][0]), " / ".join(ho["proc"]), " / ".join(hn["proc"]), why))

    for short, vers in (("08lib", (42, 43, 44)), ("2lib", (42, 44)), ("4lib", (42, 44)), ("08auto", (43, 44))):
        for i in range(len(vers)):
            for j in range(i + 1, len(vers)):
                rcase(short, vers[i], vers[j])
    rcase("2lib", 44, 42, why=" Given the wrong way round: that warning too.")
    rcase("08lib", 43, 42, why=" Given the wrong way round.")
    rcase("4lib", 44, 42, why=" Given the wrong way round; the 17 new questions are then only in the older file.")
    # the gh run view --log shape of two of them
    cut_real(os.path.join(REAL, "v44-bench__0.8b__auto_.log"), "real_08auto_v44_view.log", REALSETS[3][2], "view", ids=KEEPIDS["08auto"])
    rcase("08auto", 44, 43, fo="real_08auto_v44_view.log", suffix="_view_then_api", why=" The older in the gh run view --log shape, and given the wrong way round.")
    CASES[-1]["expect"]["older_minutes"] = H[("08auto", 44)][0]["minutes"]
    rcase("08auto", 43, 44, fn="real_08auto_v44_view.log", suffix="_api_then_view", why=" The newer in the gh run view --log shape.")
    CASES[-1]["expect"]["newer_minutes"] = H[("08auto", 44)][0]["minutes"]
    # what train/log_to_runs.py makes of two of the cuts
    tmp = os.path.join(OUT, "_l2r"); os.makedirs(tmp, exist_ok=True)
    for src, dst in (("real_08auto_v43.log", "real_08auto_v43_l2r.json"), ("real_08auto_v44.log", "real_08auto_v44_l2r.json")):
        for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
        subprocess.run([sys.executable, os.path.join(REPO, "train", "log_to_runs.py"), os.path.join(OUT, src), "--out", tmp], check=True, capture_output=True)
        os.replace(os.path.join(tmp, os.listdir(tmp)[0]), os.path.join(OUT, dst))
    os.rmdir(tmp)
    rcase("08auto", 43, 44, fn="real_08auto_v44_l2r.json", suffix="_log_then_l2r", why=" The newer as train/log_to_runs.py keeps it.")
    rcase("08auto", 43, 44, fo="real_08auto_v43_l2r.json", suffix="_l2r_then_log", why=" The older as train/log_to_runs.py keeps it.")
    rcase("08auto", 43, 44, fo="real_08auto_v43_l2r.json", fn="real_08auto_v44_l2r.json", suffix="_l2r_both", why=" Both as train/log_to_runs.py keeps them.")
    rcase("08auto", 43, 43, fn="real_08auto_v43_l2r.json", suffix="_log_then_its_own_l2r", why=" A log against the file log_to_runs.py makes of that same log: nothing moved, every failed row the same first reply.")
else:
    CASES.extend(c for c in json.load(open(os.path.join(OUT, "cases.json"), encoding="utf-8")) if c["name"].startswith("real_"))

open(os.path.join(OUT, "cases.json"), "w", encoding="utf-8").write("[\n" + ",\n".join(json.dumps(c, ensure_ascii=False) for c in CASES) + "\n]\n")
print(len(CASES), "cases;", sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)), "bytes in", len(os.listdir(OUT)), "files")
