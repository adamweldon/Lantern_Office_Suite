#!/usr/bin/env python3
"""gen.py -- makes the inputs and cases.json of compare_runs review 3.

    python3 gen.py <out folder> [<repository>] [<folder of the real job logs>]

Reviewer 3 did not write tools/compare_runs.py and does not import it. Every expectation is worked out here:
for a made-up pair from the plan the pair was written from (which question passes in which run), for a real
pair by this file's own readers of the real files (real_json, real_log). p is exact (fractions), by counting
the ways at least as uneven as the split seen. The real files are cut down (rows keep id, cat, pass, why and,
where a question failed in some run of its family, reply and first); the answers are worked out from the
WHOLE files and then checked to be the same for the cut ones (an assert).
"""
import json, math, os, re, subprocess, sys
from fractions import Fraction

OUT = sys.argv[1]
REPO = sys.argv[2] if len(sys.argv) > 2 else "/home/claude/lantern_office_suite"
LOGS = sys.argv[3] if len(sys.argv) > 3 else "/tmp/claude-0/-home-claude/3b37bb06-7cbd-59f6-9b92-9d06f595290b/scratchpad/logs"
os.makedirs(OUT, exist_ok=True)
CASES = []
BS = chr(92)


def p_exact(g, l):
    n = g + l
    if n == 0:
        return 1.0
    d = abs(g - l)
    ways = sum(math.comb(n, i) for i in range(n + 1) if abs(2 * i - n) >= d)
    return float(Fraction(ways, 2 ** n))


def put(name, data, binary=False):
    with open(os.path.join(OUT, name), "wb") as f:
        f.write(data if binary else data.encode("utf-8"))
    return name


def putj(name, doc, **kw):
    return put(name, json.dumps(doc, ensure_ascii=False, **kw))


def case(name, older, newer, expect, note, args=None):
    assert name not in [c["name"] for c in CASES], name
    CASES.append({"name": name, "args": args or [], "older": older, "newer": newer, "expect": expect, "note": note})


def text(seed, n):
    """n characters of words that depend on the seed."""
    words = ["the", "pump", "runs", "when", "float", "low", "is", "made", "and", "stops", "at", "high", "volts", "amps", "ohms", "=VOLTS(", "2,", "470)", "note:", "bar"]
    out, i, x = [], 0, sum(ord(c) for c in seed) * 7 + 3
    while sum(len(w) + 1 for w in out) < n + 20:
        x = (x * 1103515245 + 12345) % (2 ** 31)
        out.append(words[x % len(words)] + (str(i) if i % 5 == 0 else ""))
        i += 1
    return (seed + ": " + " ".join(out))[:n]


# ---------------------------------------------------------------- the made-up runs
M4 = "the Lantern server on this computer (Qwen3.5-4B-Q4_K_M, sees images)"
M2 = "the Lantern server on this computer (Qwen3.5-2B-Q4_K_M, sees images)"
N4, N2 = "Qwen3.5-4B-Q4_K_M", "Qwen3.5-2B-Q4_K_M"
EPYC, XEON = "AMD EPYC 7763 64-Core Processor", "INTEL(R) XEON(R) PLATINUM 8573C"


def R(i, ok, cat="tool", reply=None, first=None, why=None):
    r = {"id": i, "cat": cat, "pass": ok, "reply": reply if reply is not None else "reply to %s" % i, "rounds": 1}
    if first is not None:
        r["first"], r["rounds"] = first, 2
    if not ok:
        r["why"] = why or "wrong: %s" % i
    return r


def plan(g, l, ff, pp, only_old=(0, 0), only_new=(0, 0), alone=(1, 1), tag="", same=None, cats=("tool", "chat", "make", "reason", "fact")):
    """Two lists of rows: g gained, l lost, ff failed in both, pp passed in both; only_*: (passed, failed) in one
    run only; alone: unscored puzzles (passed, failed) in each run. Replies differ between the runs but for the
    ids in same (default: every other failed-in-both row). Returns old rows, new rows, the expectation."""
    old, new, G, L, F = [], [], [], [], []
    def both(prefix, n, a, b, into):
        for k in range(n):
            i = "%s%s-%02d" % (tag, prefix, k)
            c = cats[k % len(cats)]
            eq = (same is None and prefix == "stay" and k % 2 == 0) or (same is not None and i in same)
            ra = "the model wrote this for %s" % i if eq else "older words for %s" % i
            rb = "the model wrote this for %s" % i if eq else "newer words for %s" % i
            old.append(R(i, a, c, ra)); new.append(R(i, b, c, rb))
            if into is not None:
                into.append(i)
            if eq:
                S.append(i)
    S = []
    both("gain", g, False, True, G); both("lose", l, True, False, L); both("stay", ff, False, False, F); both("ok", pp, True, True, None)
    for k in range(only_old[0]): old.append(R("%sgone-p%02d" % (tag, k), True))
    for k in range(only_old[1]): old.append(R("%sgone-f%02d" % (tag, k), False))
    for k in range(only_new[0]): new.append(R("%sadded-p%02d" % (tag, k), True))
    for k in range(only_new[1]): new.append(R("%sadded-f%02d" % (tag, k), False))
    for rows in (old, new):
        for k in range(alone[0]): rows.append(R("alone-p%d" % k, True, "alone"))
        for k in range(alone[1]): rows.append(R("alone-f%d" % k, False, "alone"))
    # the puzzles are mixed in, not kept at the end
    old.sort(key=lambda r: sum(ord(c) for c in r["id"]) % 17); new.sort(key=lambda r: sum(ord(c) for c in r["id"]) % 13)
    p = p_exact(g, l)
    e = {"exit": 0, "gained": sorted(G), "lost": sorted(L), "failed_in_both": sorted(F), "passed_in_both": pp, "paired": g + l + ff + pp,
         "only_in_older": sum(only_old), "only_in_newer": sum(only_new), "p": p, "under_0_05": p < 0.05, "same_first": sorted(S)}
    return old, new, e


def log(rows, lantern="1.24.43", model=M4, kind="full", proc=EPYC, minutes=158, prompt="full", stamp=True, eol="\n", trail="",
        proc_line=None, finished=True, said=None, cmd=None, cut=700, drawings=True):
    """A job log as tools/bench_headless.py prints it (summary_md and the end of main)."""
    scored = [r for r in rows if r["cat"] != "alone"]
    alone = [r for r in rows if r["cat"] == "alone"]
    ps = [r for r in scored if r["pass"]]
    n_p, n_s = said or (len(ps), len(scored))
    H = []          # header lines get the trailing characters asked for
    if proc:
        for p in (proc if isinstance(proc, list) else [proc]):
            H.append((proc_line or "Processor: %s") % p)
        H.append("Processors: 4; memory: 15983 MB")
    if cmd:
        H.append(cmd)
    H += ["## Lantern Bench: 4b", "",
          "Lantern %s, model `%s`, %s run, %s." % (lantern, model, kind, "finished" if finished else "NOT finished (ran out of time)"), "",
          "**%d of %d scored questions passed (%d%%)** in %.0f minutes; 0 passed only on the second try." % (n_p, n_s, round(100.0 * n_p / max(1, n_s)), minutes)]
    if alone:
        H.append("Puzzles without Lantern's tools (not scored): %d of %d." % (len([r for r in alone if r["pass"]]), len(alone)))
    if prompt:
        H.append("Prompt: %s%s." % (prompt, " (every function)" if prompt == "full" else ""))
    H += ["", "| Kind of question | Passed | Of | Tokens per right answer | Rounds per question |", "|---|---|---|---|---|", "| tool | 1 | 2 | 100 | 1.0 |", ""]
    out = [h + trail for h in H]
    out.append("=== FAILED ROWS (one JSON object a line) ===" + trail)
    for r in rows:
        if r["pass"] or r["cat"] == "alone":
            continue
        slim = dict((k, r.get(k)) for k in ("id", "cat", "q", "why", "rounds") if r.get(k) not in (None, "", [], False))
        for k in ("reply", "first"):
            if r.get(k):
                slim[k] = r[k] if r["cat"] == "make" else r[k][:cut]
        out.append(json.dumps(slim, ensure_ascii=False))
    out.append("=== END FAILED ROWS ===" + trail)
    out.append("=== PASSED ROWS (one JSON object a line) ===" + trail)
    for r in rows:
        if r["pass"]:
            out.append(json.dumps(dict((k, r.get(k)) for k in ("id", "cat", "rounds", "reply", "first") if r.get(k) not in (None, "", [], False)), ensure_ascii=False))
    out.append("=== END PASSED ROWS ===" + trail)
    if drawings:
        out.append("=== DRAWINGS (one JSON object a line) ===")
        for r in rows:
            if "MAKE DRAWING" in r["reply"]:
                out.append(json.dumps({"id": r["id"], "why": r.get("why"), "pass": r["pass"], "reply": r["reply"]}))
        out.append("=== END DRAWINGS ===")
    if proc:
        out.append(((proc_line or "Processor: %s") % (proc[-1] if isinstance(proc, list) else proc)) + trail)
    t = ["2026-11-27T12:38:35.%07dZ " % (4235200 + k) if stamp else "" for k in range(len(out))]
    return eol.join(a + b for a, b in zip(t, out)) + eol


def save(rows, lantern="1.24.43", model=M4, quick=False, set_=None, prompt="full", seconds=5400.0, summary=True, **more):
    """The AI tile's Save JSON: every row whole, a summary of the scored ones."""
    scored = [r for r in rows if r["cat"] != "alone"]
    d = {"bench": "Lantern Bench v3"}
    if set_:
        d["set"] = set_
    d.update({"when": "2026-11-24T20:13:08.522Z", "lantern": lantern, "engine": "server", "model": model, "quick": quick, "prompt": prompt, "seconds": seconds})
    if summary is True:
        d["summary"] = {"n": len(scored), "pass": len([r for r in scored if r["pass"]]), "score": 0}
    elif summary:
        d["summary"] = summary
    d.update(more)
    d["rows"] = rows
    return d


def fixture(rows, **kw):
    """tests/fixtures/bench_run_1256_35b_setb.json: the failed rows under rows, the passed ones under passed."""
    d = save(rows, **kw)
    d["rows"] = [r for r in rows if not r["pass"]]
    d["passed"] = [r for r in rows if r["pass"]]
    return d


def l2r(rows, lantern="1.24.43", model=N4 + ", sees images", prompt="full", proc=EPYC, set_="a", source="job.log"):
    """What train/log_to_runs.py writes from a log: the log's rows (a failed reply cut at 700), each with pass."""
    out = []
    for r in rows:
        if not r["pass"] and r["cat"] == "alone":
            continue
        s = dict(r)
        if not r["pass"] and r["cat"] != "make":
            for k in ("reply", "first"):
                if s.get(k):
                    s[k] = s[k][:700]
        out.append(s)
    return {"bench": "lantern", "source": source, "lantern": lantern, "model": model, "prompt": prompt, "processor": proc, "set": set_, "rows": out}


def write(name, form, rows, **kw):
    if form == "log":
        return put(name + ".log", log(rows, **kw))
    if form == "save":
        return putj(name + ".json", save(rows, **kw))
    if form == "fix":
        return putj(name + ".json", fixture(rows, **kw))
    if form == "l2r":
        return putj(name + ".json", l2r(rows, **kw))
    if form == "list":
        return putj(name + ".json", rows)
    raise ValueError(form)


NAMED = {"log": (True, True), "save": (True, False), "fix": (True, False), "l2r": (True, True), "list": (False, False)}   # model, processor


def due(e, fo, fn, extra=()):
    """The warnings due for the forms: a Save JSON names no processor, rows.json neither that nor a model."""
    w = list(extra)
    if not (NAMED[fo][1] and NAMED[fn][1]):
        w.append("processor")
    if not (NAMED[fo][0] and NAMED[fn][0]):
        w.append("model")
    if w:
        e["warn_has"] = w
    else:
        e["no_warning"] = True
    return e


# ---------------------------------------------------------------- A. plain right splits, in every pair of forms
SPLITS = [  # g, l, ff, pp, only_old, only_new, form old, form new
    (8, 2, 3, 5, (0, 0), (0, 0), "log", "log"), (9, 1, 2, 4, (0, 0), (2, 1), "log", "l2r"), (6, 0, 1, 3, (0, 0), (0, 0), "l2r", "log"),
    (5, 0, 2, 2, (1, 1), (0, 0), "l2r", "l2r"), (0, 6, 0, 4, (0, 0), (0, 0), "log", "log"),
    (7, 1, 2, 2, (0, 0), (3, 0), "save", "fix"), (8, 1, 0, 6, (0, 0), (0, 0), "fix", "save"), (1, 8, 4, 0, (0, 2), (0, 0), "fix", "fix"),
    (3, 3, 3, 3, (0, 0), (0, 0), "log", "save"), (12, 3, 1, 1, (0, 0), (0, 0), "save", "log"), (15, 5, 0, 2, (0, 0), (0, 0), "fix", "log"),
    (14, 5, 2, 2, (0, 0), (0, 0), "log", "fix"), (0, 0, 4, 6, (0, 0), (0, 0), "list", "list"),
    (0, 0, 0, 7, (0, 0), (0, 0), "l2r", "fix"), (11, 2, 0, 1, (0, 0), (1, 1), "list", "save"),
    (13, 4, 1, 1, (0, 0), (0, 0), "log", "log"), (22, 10, 0, 1, (0, 0), (0, 0), "list", "fix"), (17, 6, 1, 0, (0, 0), (0, 0), "l2r", "list"),
]
for k, (g, l, ff, pp, oo, on, fo, fn) in enumerate(SPLITS):
    o, n, e = plan(g, l, ff, pp, oo, on, alone=(k % 3, (k + 1) % 2))
    kwo = {"lantern": "1.24.43"} if fo != "list" else {}
    kwn = {"lantern": "1.24.44"} if fn != "list" else {}
    if k >= 2:              # the later logs are without time stamps (a log saved from the page); the first two are as gh writes them
        if fo == "log": kwo["stamp"] = False
        if fn == "log": kwn["stamp"] = False
    a = write("split%02d_g%d_l%d_old" % (k, g, l), fo, o, **kwo)
    b = write("split%02d_g%d_l%d_new" % (k, g, l), fn, n, **kwn)
    case("split%02d_%s_then_%s_g%d_l%d" % (k, fo, fn, g, l), a, b, due(e, fo, fn),
         "A plain right pair: %d gained, %d lost, %d failed in both, %d passed in both; %s then %s. p by counting. The failed-in-both rows with an even number have the same reply in both runs." % (g, l, ff, pp, fo, fn))

# ---------------------------------------------------------------- B. the summary of a kept JSON, and the passed list
o, n, e = plan(4, 1, 2, 3, tag="s")
# 1. rows whole, the summary counts the scored rows only (the real Save JSON): no word about the summary
a = write("sum_whole_old", "save", o + [R("alone-x", True, "alone"), R("alone-y", False, "alone")]); b = write("sum_whole_new", "save", n)
case("sum_counts_scored_only_rows_whole", a, b, due(dict(e), "save", "save"), "Save JSON with two more unscored puzzles in the older file; summary.n counts the scored rows only (as every file of train/runs does). Right input.")
e0 = dict(e); e0["stdout_has"] = ["GAINED 4, LOST 1", "NOT a finding"]
case("sum_counts_scored_only_report", a, b, due(e0, "save", "save"), "The same, the plain report: 4 and 1 is p = 0.375: not a finding.")
# 2. a run in which every question failed, and says so (summary pass 0): a whole run, not a fixture of failed rows
allf = [R("z%02d" % k, False) for k in range(6)]
allp = [R("z%02d" % k, k != 5, reply="newer words for z%02d" % k) for k in range(6)]
a = putj("sum_zero_old.json", save(allf, lantern="1.24.40")); b = putj("sum_zero_new.json", save(allp, lantern="1.24.41"))
ez = {"exit": 0, "gained": ["z00", "z01", "z02", "z03", "z04"], "lost": [], "failed_in_both": ["z05"], "passed_in_both": 0, "paired": 6, "p": p_exact(5, 0), "under_0_05": False, "warn_has": ["processor"], "same_first": []}
case("sum_says_0_passed_all_rows_failed", a, b, ez, "The older run failed all 6 and its summary says 0 of 6: that is a whole run. 5 gained: p = 0.0625, not under 0.05. Must not be refused.")
case("sum_says_0_passed_as_newer", b, a, {"exit": 0, "gained": [], "lost": ["z00", "z01", "z02", "z03", "z04"], "failed_in_both": ["z05"], "p": p_exact(0, 5), "under_0_05": False, "warn_has": ["processor", "wrong way"]},
     "The same two the other way round (1.24.41 given as older): 5 lost, and the wrong-way warning.")
# 3. a fixture of failed rows only, with a summary: refused (review 2's finding 1, now mended); both places
fo_ = save(o); fo_["rows"] = [r for r in o if not r["pass"]]
a = putj("sum_failed_only.json", fo_); b = write("sum_failed_only_new", "save", n)
case("sum_failed_rows_only_older_refused", a, b, {"exit": 2, "stdout_has": ["Cannot compare"]}, "summary says 4 of 10 passed, the rows are the 6 failed ones: refused.")
case("sum_failed_rows_only_newer_refused", b, a, {"exit": 2, "stdout_has": ["Cannot compare"]}, "the same as the newer file.")
# 4. failed rows and the unscored puzzles that passed: still no scored passed row
fo2 = save(o); fo2["rows"] = [r for r in o if not r["pass"] or r["cat"] == "alone"]
a2 = putj("sum_failed_and_alone.json", fo2)
case("sum_failed_rows_and_passed_puzzles_refused", a2, b, {"exit": 2, "stdout_has": ["Cannot compare"]}, "The failed rows and one unscored puzzle that passed: no scored row passed, the summary says 4 did: refused.")
fo3 = save(o); fo3["rows"] = [r for r in o if not r["pass"]]; fo3["passed"] = [r for r in o if r["pass"] and r["cat"] == "alone"]
a3 = putj("sum_passed_list_of_puzzles_only.json", fo3)
case("sum_passed_list_holds_only_puzzles_refused", a3, b, {"exit": 2, "stdout_has": ["Cannot compare"]}, "A passed list that holds only unscored puzzles: refused all the same.")
# 5. the passed list, entries without a pass key (cut down to id and cat)
fx = fixture(o); fx["passed"] = [{"id": r["id"], "cat": r["cat"]} for r in fx["passed"]]
a = putj("sum_passed_slim.json", fx)
e5 = dict(e); e5["same_first"] = [i for i in e["same_first"] if i.startswith("sstay")]
case("passed_list_entries_without_pass", a, b, due(e5, "fix", "save"), "The passed list cut down to id and cat (no pass key, no reply): they are the rows that passed. Right input.")
# 6. a fixture of a run where nothing failed: rows empty, everything under passed
perfect = [R("w%02d" % k, True) for k in range(8)]
before = [R("w%02d" % k, k >= 6, reply="older words for w%02d" % k) for k in range(8)]
a = putj("sum_before_perfect.json", save(before, lantern="1.24.22")); b = putj("sum_perfect_fixture.json", fixture(perfect, lantern="1.24.23"))
case("passed_list_and_empty_rows", a, b, {"exit": 0, "gained": ["w%02d" % k for k in range(6)], "lost": [], "failed_in_both": [], "passed_in_both": 2, "paired": 8, "p": p_exact(6, 0), "under_0_05": True, "warn_has": ["processor"], "same_first": []},
     "A fixture of a run in which nothing failed: rows is an empty list, the 8 passed rows are under passed, summary 8 of 8. 6 gained, p = 0.03125. Right input.")
pf = fixture(perfect, lantern="1.24.23"); del pf["rows"]
c = putj("sum_perfect_no_rows_key.json", pf)
case("DEBATABLE_passed_list_and_no_rows_key", a, c, {"exit": 0, "gained": ["w%02d" % k for k in range(6)], "lost": [], "paired": 8, "p": p_exact(6, 0), "under_0_05": True},
     "The same with no rows key at all (nothing failed, so nothing to list). I say it is the same run and can be paired.")
# 7. passed as a list of ids
fs = fixture(o); fs["passed"] = [r["id"] for r in fs["passed"] if r["cat"] != "alone"]
a = putj("sum_passed_ids.json", fs); b = write("sum_failed_only_new2", "save", n)
e7 = dict(e); e7["same_first"] = [i for i in e["same_first"] if i.startswith("sstay")]
case("DEBATABLE_passed_list_of_ids", a, b, due(e7, "fix", "save"), "passed is a list of the ids that passed (strings), which is all pairing needs. I say: read them. No file of the repository has this shape.")
# 8. the passed list overlaps rows
fv = fixture(o); fv["passed"] = fv["passed"] + [dict(r, **{"pass": True}) for r in fv["rows"][:1] if r["cat"] != "alone"]
dup = fv["passed"][-1]["id"]
a = putj("sum_passed_overlaps_failed.json", fv)
e8 = dict(e)
for key in ("gained", "failed_in_both", "same_first"):
    e8[key] = [i for i in e[key] if i != dup]
e8["paired"] = e["paired"] - 1
gg = len(e8["gained"]); e8["p"] = p_exact(gg, len(e8["lost"])); e8["under_0_05"] = e8["p"] < 0.05
e8["only_in_newer"] = 1
case("passed_list_overlaps_a_failed_row", a, b, due(e8, "fix", "save", extra=[dup]), "One question (%s) is under rows as failed and under passed as passed: which it was is not known. Leave it out of the split and say which one (a warning that names it)." % dup)
fw = fixture(o); fw["rows"] = fw["rows"] + fw["passed"][:2]
a = putj("sum_passed_also_in_rows.json", fw)
case("passed_list_overlaps_passed_rows_same_verdict", a, b, {k: v for k, v in e7.items()} | {"warn_has": ["processor"]}, "Two passed rows stand both under rows and under passed, with the same verdict: counted once; the split is the same.")
# 9. rows are a subset: the failed rows and a few passed ones kept as a guard (bench_run_1180_35b.json's shape)
sub = save(o); sub["rows"] = [r for r in o if not r["pass"]] + [r for r in o if r["pass"] and r["cat"] != "alone"][:1]
kept = [r["id"] for r in sub["rows"] if r["cat"] != "alone"]
a = putj("sum_subset_with_one_passed.json", sub)
es = {"exit": 0, "warn_has": ["summary", "processor"], "paired": len(kept),
      "gained": [i for i in e["gained"] if i in kept], "lost": [i for i in e["lost"] if i in kept], "failed_in_both": [i for i in e["failed_in_both"] if i in kept]}
es["p"] = p_exact(len(es["gained"]), len(es["lost"])); es["under_0_05"] = es["p"] < 0.05
case("sum_subset_failed_rows_and_one_passed_row_warned", a, b, es, "The failed rows and ONE passed row (the shape of bench_run_1180_35b.json): summary 4 of 10, rows 1 of 7. Compared, with a warning that names the summary. (See FINDINGS: the warning's words do not say the split is one-sided.)")
# 10. summary counts the puzzles too (not what Lantern writes): a mismatch, warned
sa = save(o); sa["summary"] = {"n": len(o), "pass": len([r for r in o if r["pass"]])}
a = putj("sum_counts_puzzles.json", sa)
case("sum_counts_the_puzzles_too_warned", a, b, due(dict(e), "save", "save", extra=["summary"]), "A summary that counts the unscored puzzles (n = every row). Lantern's own never does; the mismatch is warned, the split is the same.")
# 11. quick run JSON against a full run JSON
q = [r for r in o if r["cat"] != "alone"][:5]
qi = [r["id"] for r in q]
a = putj("sum_quick.json", save(q, quick=True, seconds=700))
eq_ = {"exit": 0, "warn_has": ["quick", "processor"], "paired": 5, "gained": [i for i in e["gained"] if i in qi], "lost": [i for i in e["lost"] if i in qi], "failed_in_both": [i for i in e["failed_in_both"] if i in qi],
       "only_in_older": 0, "only_in_newer": e["paired"] - 5, "older_minutes": 700 / 60.0}
eq_["p"] = p_exact(len(eq_["gained"]), len(eq_["lost"])); eq_["under_0_05"] = eq_["p"] < 0.05
case("quick_json_then_full_json", a, b, eq_, "A quick run's Save JSON (5 questions, summary 5) against a full run's: the kinds differ (warned), the 5 are paired, the rest are only in the newer.")
a2 = putj("sum_quick2.json", save([dict(r) for r in q], quick=True, seconds=710, lantern="1.24.44"))
case("quick_json_then_quick_json", a, a2, {"exit": 0, "gained": [], "lost": [], "paired": 5, "p": 1.0, "under_0_05": False, "warn_has": ["processor"], "failed_in_both": sorted(r["id"] for r in q if not r["pass"]), "same_first": sorted(r["id"] for r in q if not r["pass"]), "stdout_has": ["quick run", "No question moved"]},
     "Two quick runs, the same rows: nothing moved, every failed row has the same first reply.")
# 12. summary pass wrong by one (a row edited by hand)
sw = save(n); sw["summary"]["pass"] -= 1
b2 = putj("sum_pass_off_by_one.json", sw); a = write("sum_whole_old2", "save", o)
case("sum_pass_off_by_one_warned", a, b2, due(dict(e), "save", "save", extra=["summary"]), "summary.pass is one less than the rows that passed: warned, compared.")
# 13. bench-out/failed.json: a bare list of the failed rows (bench_headless.py keeps it beside rows.json)
fj = [r for r in o if not r["pass"] and r["cat"] != "alone"]
a = putj("failed_json_old.json", fj); b = putj("rows_json_new.json", n)
case("FINDING_failed_json_then_rows_json", a, b, {"exit": 0, "warn_has": ["failed"]},
     "bench_headless.py keeps failed.json beside rows.json: a bare list of the FAILED rows, each with pass false. Given as the older file every question in it can only be gained or stay: one-sided by construction. A warning that the file holds failed rows only (or a refusal) is due.")
fj2 = [r for r in n if not r["pass"] and r["cat"] != "alone"]
b2 = putj("failed_json_new.json", fj2)
case("FINDING_two_failed_json", a, b2, {"exit": 0, "warn_has": ["failed"]}, "failed.json of two runs: 4 questions stopped failing and 1 began; the tool can only say 'no question moved'. A warning (or a refusal) is due.")
# 14. a kept JSON (object) with no summary whose rows all failed
ns = save(o, summary=False); ns["rows"] = [r for r in o if not r["pass"]]
a = putj("nosummary_failed_only.json", ns); b = write("nosummary_new", "save", n)
case("DEBATABLE_object_no_summary_all_failed", a, b, {"exit": 0, "warn_has": ["failed"]}, "An object with rows, no summary, every row failed: nothing says whether any passed. I say warn.")
# 15. fixtures of failed rows that carry no pass key (bench_run_1244_4b.json and the bare lists of 1.24.31 to .35)
np_ = save(o); np_["rows"] = [{k: v for k, v in r.items() if k != "pass"} for r in o if not r["pass"]]
a = putj("nopass_failed_only.json", np_)
case("failed_rows_without_pass_refused", a, b, {"exit": 2, "stdout_has": ["Cannot compare"]}, "The failed rows without a pass key, a summary beside them (the shape of bench_run_1244_4b.json): refused.")
case("MINOR_failed_rows_without_pass_reason", a, b, {"exit": 2, "stdout_has": ["failed rows"]}, "The same; the reason should say what the file is (failed rows only), as the docstring promises. 'has no scored rows in it' is said of a file of 6 rows.")

# ---------------------------------------------------------------- C. the model line
MODELS = [  # name, older model line, newer model line, form, expected older, newer, warned
    ("server_address_both", "server 192.168.1.20:8080", "server 192.168.1.20:8080", None, None, True),
    ("server_address_then_named", "server 192.168.1.20:8080", M4, None, N4, True),
    ("named_then_server_address", M4, "server laptop.local:8080", N4, None, True),
    ("server_two_addresses", "server 10.0.0.5:8080", "server 10.0.0.9:8081/api", None, None, True),
    ("server_ipv6", "server [::1]:8080", "server [::1]:8080", None, None, True),
    ("device_none_then_named", "on this device: no model loaded yet", "on this device: Qwen3.5-0.8B-q4f16 (loads on first question)", None, "Qwen3.5-0.8B-q4f16", True),
    ("device_none_both", "on this device: no model loaded yet", "on this device: no model loaded yet", None, None, True),
    ("device_loads_then_loaded", "on this device: Qwen3.5-0.8B-q4f16 (loads on first question)", "on this device: Qwen3.5-0.8B-q4f16", "Qwen3.5-0.8B-q4f16", "Qwen3.5-0.8B-q4f16", False),
    ("still_loading_then_named", "the Lantern server on this computer (the model is still loading)", M4, None, N4, True),
    ("still_loading_both", "the Lantern server on this computer (the model is still loading)", "the Lantern server on this computer (the model is still loading)", None, None, True),
    ("server_bare_then_named", "the Lantern server on this computer", M4, None, N4, True),
    ("vision_then_no_vision", M4, "the Lantern server on this computer (Qwen3.5-4B-Q4_K_M)", N4, N4, False),
    ("name_with_brackets", "the Lantern server on this computer (Qwen3.5-4B (Q4_K_M), sees images)", "the Lantern server on this computer (Qwen3.5-4B (Q4_K_M))", "Qwen3.5-4B (Q4_K_M)", "Qwen3.5-4B (Q4_K_M)", False),
]
o, n, e = plan(3, 1, 1, 0, tag="m", alone=(0, 0))
MNEW = {}
for name, mo, mn, xo, xn, warned in MODELS:
    a = put("model_%s_old.log" % name, log(o, model=mo, stamp=False, drawings=False))
    if mn not in MNEW:          # one newer file for each model line
        MNEW[mn] = put("model_%s_new.log" % name, log(n, model=mn, lantern="1.24.44", stamp=False, drawings=False))
    b = MNEW[mn]
    ee = dict(e); ee["older_model"], ee["newer_model"] = xo, xn
    if warned:
        ee["warn_has"] = ["model is not named"]
    else:
        ee["no_warning"] = True
    case("model_" + name, a, b, ee, "Model lines `%s` then `%s` (AI.describe): %s. 3 gained, 1 lost, 1 failed in both." % (mo, mn, "an address or a state is not a name: compared, with the warning" if warned else "one model: no warning"))
# the same through JSON: Save JSON's model is the whole line; log_to_runs keeps what stood in the brackets
a = putj("model_json_addr_old.json", save(o, model="server 192.168.1.20:8080")); b = putj("model_json_addr_new.json", save(n, model="server 192.168.1.20:8080", lantern="1.24.44"))
ee = dict(e); ee.update({"older_model": None, "newer_model": None, "warn_has": ["model is not named", "processor"]})
case("model_json_server_address_both", a, b, ee, "Two Save JSON files whose model is an address.")
a = putj("model_l2r_loading.json", l2r(o, model="the model is still loading")); b = put("model_l2r_loading_new.log", log(n, lantern="1.24.44"))
ee = dict(e); ee.update({"older_model": None, "newer_model": N4, "warn_has": ["model is not named"]})
case("model_l2r_still_loading_then_log", a, b, ee, "log_to_runs.py's file of a log that said (the model is still loading), then a named log.")
a = putj("model_l2r_named.json", l2r(o)); ee = dict(e); ee.update({"older_model": N4, "newer_model": N4, "no_warning": True})
case("model_l2r_sees_images_then_log", a, b, ee, "log_to_runs.py writes 'Qwen3.5-4B-Q4_K_M, sees images'; the log names the same model: no warning.")
a = put("model_other_old.log", log(o, model=M2));
case("model_two_models_refused", a, b, {"exit": 2, "stdout_has": ["different models"]}, "A 2B run against a 4B run: refused.")
ee = dict(e); ee.update({"older_model": N2, "newer_model": N4, "warn_has": ["different models"]})
case("model_two_models_other_model", a, b, ee, "The same with --other-model: compared, and said.", args=["--other-model"])
a = put("model_addr_om_old.log", log(o, model="server 192.168.1.20:8080"))
ee = dict(e); ee.update({"older_model": None, "newer_model": N4, "warn_has": ["model is not named"]})
case("model_address_with_other_model_flag", a, b, ee, "An address against a named model, with --other-model: still 'not named' (nothing says they differ).", args=["--other-model"])

# ---------------------------------------------------------------- D. [same first reply]
def sf(name, cat, old_ok, new_ok, fo, fn, old_reply, new_reply, marked, note, old_first=None, new_first=None):
    rows_o = [R("q-under-test", old_ok, cat, old_reply, old_first), R("q-pass", True), R("q-move", False, "tool", "older words"), R("q-back", True, "tool", "it was right")]
    rows_n = [R("q-under-test", new_ok, cat, new_reply, new_first), R("q-pass", True), R("q-move", True, "tool", "newer words"), R("q-back", False, "tool", "it is wrong")]
    ko, kn = ({"stamp": False, "drawings": False} if f == "log" else {} for f in (fo, fn))
    a = write("same_%s_old" % name, fo, rows_o, **ko); b = write("same_%s_new" % name, fn, rows_n, lantern="1.24.44", **kn)
    g = ["q-move"] + (["q-under-test"] if not old_ok and new_ok else []); l = ["q-back"] + (["q-under-test"] if old_ok and not new_ok else [])
    e = {"exit": 0, "gained": sorted(g), "lost": sorted(l), "failed_in_both": ["q-under-test"] if not old_ok and not new_ok else [], "paired": 4,
         "p": p_exact(len(g), len(l)), "under_0_05": False, "same_first": ["q-under-test"] if marked else []}
    case(("FINDING_same_" if note.startswith("FINDING") else "same_") + name, a, b, due(e, fo, fn), note)

T9 = text("long", 900); T7 = T9[:700]; U9 = T9[:700] + text("other end", 200)
P15 = text("MAKE CODE: pump", 1500); P7 = P15[:700]
sf("log_failed700_then_log_passed900", "tool", False, True, "log", "log", T9, T9, True, "The same 900-character reply fails in the older log (printed to 700) and passes in the newer (whole): the same as far as both show. Marked.")
sf("log_passed900_then_log_failed700", "chat", True, False, "log", "log", T9, T9, True, "The other way: passed whole, then failed and cut. Marked.")
sf("log_failed_cut_both_other_ends", "tool", False, False, "log", "log", T9, U9, True, "Both failed, both cut at 700; they differ only after the 700th character, which neither log shows. Marked: the same as far as the logs print it.")
sf("log_make_failed700whole_then_passed1500", "make", False, True, "log", "log", P7, P15, False, "A made thing: the failed reply is 700 characters long and printed WHOLE; the passed one goes on for 800 more. Two different replies: not marked.")
sf("log_make_failed_both_same_1500", "make", False, False, "log", "log", P15, P15, True, "A made thing failing twice with the same 1500 characters, whole in both logs: marked.")
sf("log_passed700_then_failed_shown700", "tool", True, False, "log", "log", T7, T9, True, "Older: passed, exactly 700 characters, whole. Newer: failed, 900 characters, printed to 700. What both files show is the same 700 characters: marked.")
sf("log_failed699_then_passed900", "tool", False, True, "log", "log", T9[:699], T9, False, "A failed reply 699 characters long was not cut; the passed one is longer: different replies, not marked.")
sf("save_failed700_then_save_passed900", "tool", False, True, "save", "save", T7, T9, False, "Two Save JSON files (every reply whole): 700 characters against 900. Different replies: not marked.")
sf("save_passed900_then_log_failed", "tool", True, False, "save", "log", T9, T9, True, "Save JSON (whole, passed), then a log (failed, cut at 700): marked.")
sf("log_failed_then_save_failed900", "reason", False, False, "log", "save", T9, T9, True, "A log's cut failed reply against the same reply whole in a Save JSON, failed in both: marked.")
sf("log_failed_then_fixture_passed900", "tool", False, True, "log", "fix", T9, T9, True, "A log's cut failed reply, then a fixture (passed list) with the reply whole: marked.")
sf("l2r_failed700_then_log_passed900", "tool", False, True, "l2r", "log", T9, T9, True, "FINDING. The older file is what train/log_to_runs.py made of a log: its failed reply is the log's, cut at 700. The newer log has the same reply whole, passed. The same reply: marked.")
sf("log_passed900_then_l2r_failed700", "tool", True, False, "log", "l2r", T9, T9, True, "FINDING. The same, lost: the newer file is log_to_runs.py's.")
sf("l2r_failed700_then_l2r_passed900", "chat", False, True, "l2r", "l2r", T9, T9, True, "FINDING. Both files are log_to_runs.py's.")
sf("l2r_make_failed700whole_then_passed1500", "make", False, True, "l2r", "log", P7, P15, False, "A made thing in log_to_runs.py's file: whole, 700 long; the newer is longer. Not marked.")
sf("log_first_cut_then_passed_reply_only", "tool", False, True, "log", "log", "the second try, short", T9, True, "Older: failed after a second try; its FIRST reply (900, printed to 700) is what counts. Newer: passed at once with the same 900 (only reply is printed). Marked.", old_first=T9)
sf("log_first_differs_reply_same", "tool", False, False, "log", "log", "the same last reply", "the same last reply", False, "The last replies are the same, the first replies are not: not marked (the mark is about the first reply).", old_first="one first reply", new_first="another first reply")
sf("log_first_same_reply_differs", "tool", False, True, "log", "log", "last reply A", "last reply B", True, "The first replies are the same, the last differ: marked.", old_first="the very same first reply", new_first="the very same first reply")
E9 = ("\U0001F600 volts " * 200)[:900]
sf("log_failed700_astral_then_passed900", "tool", False, True, "log", "log", E9, E9, True, "A reply with characters outside the basic plane; bench_headless.py (Python) cuts at 700 characters (code points). Marked.")
sf("log_failed_differs_at_700th", "tool", False, True, "log", "log", T9[:699] + "#" + T9[700:], T9, False, "The two replies differ at the 700th character, which both logs show: not marked.")
sf("log_failed_differs_at_701st", "tool", False, True, "log", "log", T9[:700] + "#" + T9[701:], T9, True, "They differ at the 701st, which the older log does not show: marked (as far as the logs print it).")

# ---------------------------------------------------------------- E. set B and the kind of run
ob, nb, eb = plan(5, 1, 1, 3, tag="b-")
a = put("setb_full_old.log", log(ob, kind="set B full")); b = putj("setb_full_new.json", save(nb, set_="b", lantern="1.24.44", processor=EPYC))
case("setb_log_then_setb_json", a, b, dict(eb, no_warning=True), "A log that says 'set B full run', then the Save JSON of a set B full run (set b, quick false; a processor written in by hand so that no warning at all is due).")
case("setb_json_then_setb_log_wrong_way", b, a, {"exit": 0, "gained": eb["lost"], "lost": eb["gained"], "p": eb["p"], "warn_has": ["wrong way"]}, "The same two the other way round: only the wrong-way warning.")
b2 = put("setb_full_new.log", log(nb, kind="set B full", lantern="1.24.44"))
case("setb_two_logs", a, b2, dict(eb, no_warning=True), "Two set B logs.")
a3 = put("setb_quick_old.log", log(ob, kind="set B quick")); b3 = putj("setb_quick_new.json", save(nb, set_="b", quick=True, lantern="1.24.44", processor=EPYC))
case("setb_quick_log_then_setb_quick_json", a3, b3, dict(eb, no_warning=True), "'set B quick run' against set b, quick true.")
case("setb_quick_log_then_setb_full_json", a3, b, dict(eb, warn_has=["quick"]), "'set B quick run' against a set B full run: the kinds differ, warned.")
b4 = putj("seta_full_new.json", save(nb, set_="a", lantern="1.24.44", processor=EPYC))
case("setb_log_then_seta_json", a, b4, dict(eb, warn_has=["different sets"]), "A set B log against a file that says set a: warned. (Made up: real set B ids end in -b and are in no set A run.)")
a5 = put("seta_full_old.log", log(ob, kind="full"))
case("DEBATABLE_seta_log_then_setb_log", a5, b2, dict(eb, warn_has=["set"]), "A log that says 'full run' IS a set A run (bench_pane.js: set is 'a' unless set B was asked for), the other says 'set B full run'. I say: DIFFERENT SETS. Real set B ids are in no set A run, so a real pair ends in 'no question in common' before this matters.")
a6 = put("setb_cmd_old.log", log(ob, kind="full", cmd="python3 tools/bench_headless.py --out bench-out --label 4b --minutes 320 --set b"))
case("setb_from_command_line_then_setb_header", a6, b2, dict(eb, no_warning=True), "The older log says set B only in its command line (--set b), the newer in its summary line: one set, no warning.")
a7 = put("chosen_old.log", log(ob, kind="chosen")); b7 = putj("chosen_new.json", save(nb, lantern="1.24.44", processor=EPYC))
case("DEBATABLE_chosen_log_then_its_save_json", a7, b7, dict(eb, no_warning=True), "A 'chosen run' (ids or match given) and the Save JSON of the same chosen questions, which can only say quick: false. The tool reads that as 'full' and warns that the kinds differ. I say a Save JSON does not say 'full'.")

# ---------------------------------------------------------------- F. header lines: spaces, line ends, versions
oh, nh, eh = plan(6, 0, 1, 1, tag="h")
b = put("hdr_plain_new.log", log(nh, lantern="1.24.44"))
def hdr(name, note, exp=None, newer=None, **kw):
    if not ("trail" in kw or "eol" in kw or "proc_line" in kw):
        kw.setdefault("stamp", False); kw.setdefault("drawings", False)     # time stamps where the line's own shape is the matter
    a = put("hdr_%s_old.log" % name, log(oh, **kw))
    ee = dict(eh); ee.update(exp or {"no_warning": True})
    ee.setdefault("older_model", N4); ee.setdefault("older_minutes", 158); ee.setdefault("older_processors", [EPYC])
    case(("DEBATABLE_hdr_" if note.startswith("DEBATABLE") else "hdr_") + name, a, newer or b, ee, note)
hdr("trailing_spaces", "Two spaces at the end of every header and marker line (a paste from a terminal).", trail="  ")
hdr("trailing_tab", "A tab at the end of every header and marker line.", trail="\t")
hdr("crlf_and_trailing_space", "CRLF line ends and a space before them.", trail=" ", eol="\r\n")
hdr("cr_only", "CR-only line ends.", eol="\r")
hdr("cr_only_no_stamps", "CR-only line ends, no time stamps.", eol="\r", stamp=False)
hdr("processor_three_spaces", "'Processor:   AMD ...' with three spaces.", proc_line="Processor:   %s")
hdr("processor_tab", "'Processor:<tab>AMD ...'.", proc_line="Processor:\t%s")
hdr("processor_no_space", "'Processor:AMD ...' with no space.", proc_line="Processor:%s")
hdr("processor_spelled_two_ways", "DEBATABLE. The older log says 'AMD EPYC 7763' (as bench_run_1250_4b.json spells it), the newer 'AMD EPYC 7763 64-Core Processor': one processor. I say no DIFFERENT PROCESSORS.", proc="AMD EPYC 7763",
    exp={"no_warning": True, "older_processors": ["AMD EPYC 7763"]})
hdr("other_processor", "Another processor: the warning is due.", proc=XEON, exp={"warn_has": ["different processors"], "older_processors": [XEON]})
hdr("no_processor", "No Processor line in the older log: 'not named'.", proc=None, exp={"warn_has": ["processor is not named"], "older_processors": []})
hdr("two_processors", "The older log names two processors.", proc=[EPYC, XEON], exp={"warn_has": ["more than one processor"], "older_processors": [EPYC, XEON]})
hdr("version_wip_newer_than_newer", "The older file is 1.24.45-wip, the newer 1.24.44: wrong way round.", lantern="1.24.45-wip", exp={"warn_has": ["wrong way"]})
hdr("version_wip_same_number", "1.24.44-wip then 1.24.44: the same number, no warning.", lantern="1.24.44-wip")
hdr("version_wip_older", "1.24.9-wip then 1.24.44: in order (9 is less than 44), no warning.", lantern="1.24.9-wip")
hdr("version_10_then_9wip", "1.24.10 given as older than 1.24.9-wip: wrong way round.", lantern="1.24.10", newer=put("hdr_9wip_new.log", log(nh, lantern="1.24.9-wip")), exp={"warn_has": ["wrong way"]})
hdr("not_finished", "The older run did not finish: said.", finished=False, exp={"warn_has": ["not finish"]})
hdr("prompt_short_then_full", "Prompt: short, then full: warned.", prompt="short", exp={"warn_has": ["different prompts"]})
hdr("summary_says_other_count", "The summary line says 5 of 11, the rows are 4 of 11: said.", said=(5, 11), exp={"warn_has": ["summary"]})

# ---------------------------------------------------------------- G. rows.json (a bare list)
ol, nl, el = plan(7, 0, 1, 2, tag="r", alone=(2, 1))
a = putj("rows_old.json", ol); b = putj("rows_new.json", nl)
case("rows_json_both", a, b, dict(el, warn_has=["model", "processor"], older_model=None, older_processors=[], stdout_has=["GAINED 7, LOST 0", "Under 0.05"]), "rows.json of two runs (bench_headless.py: every row, puzzles too): 7 gained, p = 0.015625; model and processor not named, said.")
b2 = put("rows_new_as.log", log(nl, lantern="1.24.44"))
case("rows_json_then_log", a, b2, dict(el, warn_has=["model", "processor"]), "rows.json then a log.")
case("log_then_rows_json", b2, a, {"exit": 0, "gained": [], "lost": el["gained"], "p": el["p"], "under_0_05": True, "warn_has": ["model", "processor"]}, "The log then rows.json: 7 lost.")
a3 = put("rows_pretty_bom.json", b"\xef\xbb\xbf" + json.dumps(ol, indent=2).encode("utf-8"), binary=True)
case("rows_json_indented_with_bom", a3, b, dict(el, warn_has=["model", "processor"]), "rows.json indented, with a byte order mark.")
case("rows_json_empty_list_refused", put("rows_empty.json", "[]"), b, {"exit": 2, "stdout_has": ["Cannot compare"]}, "An empty list: no rows, refused.")
case("rows_json_list_of_ids_refused", putj("rows_ids.json", [r["id"] for r in ol]), b, {"exit": 2, "stdout_has": ["Cannot compare"]}, "A list of ids, not of rows: refused.")
a4 = putj("rows_one_not_object.json", ol + ["note: stopped here"])
case("DEBATABLE_rows_json_with_one_stray_item", a4, b, dict(el, warn_has=["model", "processor"]), "rows.json with one item that is not a row at its end. An object's rows list with such an item is compared (the item left out, said); the bare list is refused. I say the same for both.")
big_o = [{"id": "q%d" % k, "pass": False} for k in range(1000)]
big_n = [{"id": "q%d" % k, "pass": True} for k in range(1000)]
a = putj("big1000_fail.json", big_o, separators=(",", ":")); b = putj("big1000_pass.json", big_n, separators=(",", ":"))
case("p_under_1e300_1000_gained", a, b, {"exit": 0, "paired": 1000, "passed_in_both": 0, "p": p_exact(1000, 0), "under_0_05": True, "stdout_has": ["GAINED 1000, LOST 0", "less than 1e-300"], "warn_has": ["model", "processor"]},
     "1000 gained and none lost: p = 2 / 2^1000 = 1.9e-301: still a float (so --json must give it to 1e-9), and printed as 'less than 1e-300'.")
case("p_under_1e300_1000_lost", b, a, {"exit": 0, "paired": 1000, "p": p_exact(0, 1000), "under_0_05": True, "stdout_has": ["GAINED 0, LOST 1000", "less than 1e-300"]}, "The same, lost.")
m1 = [{"id": "q%d" % k, "pass": k >= 90 and k < 220} for k in range(225)]      # 130 gained, 170 lost against m2
m2 = [{"id": "q%d" % k, "pass": k < 90 or 215 <= k < 220} for k in range(225)]
a = putj("mid_a.json", m1, separators=(",", ":")); b = putj("mid_b.json", m2, separators=(",", ":"))
case("p_215_moved_90_and_125", a, b, {"exit": 0, "paired": 225, "passed_in_both": 5, "p": p_exact(90, 125), "under_0_05": True, "stdout_has": ["GAINED 90, LOST 125", "Under 0.05"]},
     "90 gained and 125 lost, 5 passed and 5 failed in both: p = 0.0201 by counting (whole numbers sixty digits long).")
case("p_215_moved_125_and_90", b, a, {"exit": 0, "paired": 225, "p": p_exact(125, 90), "under_0_05": True, "stdout_has": ["GAINED 125, LOST 90"]}, "The same the other way round: the same p.")

# ---------------------------------------------------------------- H. files that are not runs
dl = log(oh).split("\n")
k = [i for i, x in enumerate(dl) if "=== END FAILED ROWS" in x][0]
dl.insert(k, dl[k][:29] + '{"id": "deep-row", "cat": "tool", "why": "x", "reply": ' + "[" * 14000 + "]" * 14000 + "}")
a = put("deep_row_in_log.log", "\n".join(dl))
ee = dict(eh); ee.pop("same_first"); ee["warn_has"] = ["left out"]
case("FINDING_deep_row_in_a_log", a, "hdr_plain_new.log", ee, "A log with one failed-row line whose reply is nested 14,000 deep (a damaged or hostile line). The JSON-file door was mended; a row line of a log is read by another json.loads. I say: that row is not whole JSON to this tool: left out and said, as any broken row line is; no traceback.")
case("missing_file", "there_is_no_such_file.log", "hdr_plain_new.log", {"exit": 2, "stdout_has": ["Cannot compare"]}, "The older file does not exist.")
case("empty_file", put("empty.log", ""), "hdr_plain_new.log", {"exit": 2, "stdout_has": ["Cannot compare"]}, "An empty file.")
nan = save(oh); nan["seconds"] = float("nan")
a = put("nan_seconds.json", json.dumps(nan))
ee = dict(eh); ee.update({"older_minutes": None, "warn_has": ["processor"]})
case("DEBATABLE_seconds_nan", a, "hdr_plain_new.log", ee, "A Save JSON whose seconds is NaN (Python and some tools write it; JSON.stringify writes null). The tool prints 'nan minutes' and, with --json, the bare word NaN, which is not JSON. I say: minutes not said.")
trunc = json.dumps(save(oh), indent=1)
a = put("save_cut_in_half.json", trunc[:len(trunc) // 2])
case("save_json_cut_in_half_refused", a, "hdr_plain_new.log", {"exit": 2, "stdout_has": ["Cannot compare"]}, "A Save JSON cut in half (a download that stopped): refused.")


# ---------------------------------------------------------------- I. the real files
CAP = 720      # a real reply is kept to its first 720 characters (the answers are asserted the same as for the whole files)


def real_json(path):
    """My reading of a kept run: scored rows id -> row, with pass a true or false; the passed list is passed rows."""
    d = json.load(open(path, encoding="utf-8"))
    rows = {}
    for r in d["rows"]:
        if r.get("cat") != "alone" and isinstance(r.get("pass"), bool):
            assert r["id"] not in rows
            rows[r["id"]] = dict(r, cut=False)
    for r in d.get("passed") or []:
        if r.get("cat") != "alone":
            assert r["id"] not in rows and r.get("pass", True) is True
            rows[r["id"]] = dict(r, cut=False, **{"pass": True})
    return d, rows


def slim_json(path, name, keep_reply):
    d = json.load(open(path, encoding="utf-8"))
    def s(r):
        if r["id"] not in keep_reply:        # a question that passed in both runs of every pair this file is in
            return {k: r[k] for k in ("id", "cat", "pass") if k in r and (k != "cat" or r[k] == "alone")}
        x = {k: r[k] for k in ("id", "cat", "pass", "why") if k in r and r[k] not in ("", None)}
        if r["id"] in keep_reply:
            for k in ("reply", "first"):
                if r.get(k):
                    x[k] = r[k][:CAP]
        return x
    out = {k: d[k] for k in ("bench", "set", "when", "lantern", "engine", "model", "quick", "prompt", "seconds", "processor") if k in d}
    if "summary" in d:
        out["summary"] = {k: d["summary"][k] for k in ("n", "pass") if k in d["summary"]}
    out["rows"] = [s(r) for r in d["rows"]]
    if "passed" in d:
        out["passed"] = [s(r) for r in d["passed"]]
    return putj(name, out, separators=(",", ":"))


def first_of(r):
    return r.get("first") or r.get("reply") or ""


def same_first(a, b):
    x, y = first_of(a), first_of(b)
    if not x or not y:
        return False
    if x == y:
        return True
    for s, l in ((a, b), (b, a)):
        if s["cut"] and len(first_of(s)) == 700 and len(first_of(l)) > 700 and first_of(l)[:700] == first_of(s):
            return True
    return False


def expect_pair(ro, rn):
    both = sorted(set(ro) & set(rn))
    g = [i for i in both if not ro[i]["pass"] and rn[i]["pass"]]; l = [i for i in both if ro[i]["pass"] and not rn[i]["pass"]]
    f = [i for i in both if not ro[i]["pass"] and not rn[i]["pass"]]
    p = p_exact(len(g), len(l))
    return {"exit": 0, "gained": g, "lost": l, "failed_in_both": f, "passed_in_both": len(both) - len(g) - len(l) - len(f), "paired": len(both),
            "only_in_older": len(set(ro) - set(rn)), "only_in_newer": len(set(rn) - set(ro)), "p": p, "under_0_05": p < 0.05,
            "same_first": sorted(i for i in g + l + f if same_first(ro[i], rn[i]))}


FX, TR = os.path.join(REPO, "tests", "fixtures"), os.path.join(REPO, "train", "runs")
FAM = {  # a family is one model and one set: files that may be paired
    "35b_setb": [("fx1256", FX + "/bench_run_1256_35b_setb.json"), ("fx1257", FX + "/bench_run_1257_35b_setb.json"),
                 ("fx1261", FX + "/bench_run_1261_35b_setb.json"), ("fx1262", FX + "/bench_run_1262_35b_setb.json"),
                 ("fx12436", FX + "/bench_run_1.24.36_35b_setb.json"), ("tr12416", TR + "/lantern-bench-202611131338.json")],
    "4b": [("tr1141_4b", TR + "/lantern-bench-202610281529.json"), ("tr1142_4b", TR + "/lantern-bench-202610281712.json"), ("tr1143_4b", TR + "/lantern-bench-202610281841.json")],
    "35b": [("tr1129b", TR + "/lantern-bench-202610270001.json"),
            ("tr1143", TR + "/lantern-bench-202610282321.json"), ("tr1180", TR + "/lantern-bench-202610301224.json"),
            ("tr1190", TR + "/lantern-bench-202610301708.json"), ("tr1191", TR + "/lantern-bench-202610301904.json"), ("fx1180", FX + "/bench_run_1180_35b.json"), ("fx1190", FX + "/bench_run_1190_35b.json"),
            ("fx1252code", FX + "/bench_run_1252_35b_code.json"), ("fx1252final", FX + "/bench_run_1252_35b_code_final.json")],
    "9b": [("fx9b_a_quick", FX + "/bench_run_1261_9b_seta_quick.json"), ("tr9b_a_quick", TR + "/lantern-bench-202611161935.json"), ("tr9b_b_quick", TR + "/lantern-bench-202611161952.json")],
}
READ, WHERE, FAMOF = {}, {}, {}
for fam, files in FAM.items():
    for k, p in files:
        READ[k] = real_json(p); WHERE[k] = p; FAMOF[k] = fam
PAIRS, NEED, REAL = [], {}, {}


def real(a, b, note, more=None, args=None, name=None):
    """Noted now, written at the end: a file keeps the replies of the questions listed in some pair it is in."""
    assert READ[a][0]["model"] == READ[b][0]["model"]
    PAIRS.append((a, b, note, more, args, name))
    e = expect_pair(READ[a][1], READ[b][1])
    for k in (a, b):
        NEED.setdefault(k, set()).update(e["gained"] + e["lost"] + e["failed_in_both"])


def real_write():
    for k in READ:
        name = slim_json(WHERE[k], "real_%s.json" % k, NEED.get(k, set()))
        REAL[k] = (READ[k][0], READ[k][1], name, real_json(os.path.join(OUT, name))[1])
    for t in PAIRS:
        real_case(*t)


def real_case(a, b, note, more=None, args=None, name=None):
    da, ra, na, ra2 = REAL[a]; db, rb, nb_, rb2 = REAL[b]
    e = expect_pair(ra, rb)
    assert e == expect_pair(ra2, rb2), (a, b)        # the cut files give the same answer as the whole ones
    e["warn_has"] = ["processor"]
    e["older_minutes"] = da["seconds"] / 60.0 if "seconds" in da else None
    e["newer_minutes"] = db["seconds"] / 60.0 if "seconds" in db else None
    e["older_processors"], e["newer_processors"] = [], []
    for side, d in (("older_model", da), ("newer_model", db)):
        e[side] = re.search(r"\((.*?)(, sees images)?\)$", d["model"]).group(1)
    if more:
        for k2, v in more.items():
            if k2 == "warn_has":
                e["warn_has"] = e["warn_has"] + v
            else:
                e[k2] = v
    case(name or "real_%s_then_%s" % (a, b), na, nb_, e, "REAL (%s then %s, cut down). %s %d gained, %d lost." % (os.path.basename(WHERE[a]), os.path.basename(WHERE[b]), note, len(e["gained"]), len(e["lost"])), args=args)
    return e

real("fx1256", "fx1262", "A fixture with a passed list (1.24.16), then a fixture with every row under rows (1.24.22): review 2's first finding, as it should be read now.")
real("fx1257", "fx1261", "Two fixtures with passed lists (1.24.17, 1.24.20).")
real("fx1261", "fx1262", "Passed list, then whole.")
real("fx1262", "fx12436", "Whole, then a passed list; the 1.24.36 run has 139 scored questions.")
real("tr12416", "fx1257", "The Save JSON of 1.24.16, then the fixture of 1.24.17.")
real("tr12416", "fx1256", "One run twice: its Save JSON and its fixture. Nothing moved; every failed row has the same first reply.")
real("fx1262", "fx1256", "Given the wrong way round (1.24.22 as the older).", more={"warn_has": ["wrong way"]})
real("tr1141_4b", "tr1142_4b", "The 4B, 1.14.1 then 1.14.2 (which asked 96 of the 118).")
real("tr1142_4b", "tr1143_4b", "The 4B, 1.14.2 then 1.14.3.")
real("tr1141_4b", "tr1143_4b", "The 4B, 1.14.1 then 1.14.3.")
real("tr1129b", "tr1143", "The 35B, 1.12.9 then 1.14.3 (which passed all 118).")
real("tr1143", "tr1180", "The 35B, 1.14.3 then 1.18.0.")
real("tr1180", "tr1190", "The 35B, 1.18.0 then 1.19.0.")
real("tr1190", "tr1191", "The 35B, 1.19.0 then 1.19.1.")
real("tr1191", "tr1190", "Given the wrong way round (1.19.1 then 1.19.0).", more={"warn_has": ["wrong way"]})
real("fx9b_a_quick", "tr9b_a_quick", "The 9B quick run of set A twice: its fixture and its Save JSON.", more={"stdout_has": ["quick run"]})
real("fx1180", "tr1190", "A fixture that keeps one failed and one passed row of a run of 121 (summary 120 of 121), then a whole run: compared, the summary's mismatch warned.", more={"warn_has": ["summary"]})
real("fx1180", "fx1190", "Two such fixtures.", more={"warn_has": ["summary"]})
real("fx1252code", "fx1252final", "Two fixtures of two rows each (summary 7 of 7); the older says Lantern '1.24.12 (the test build ...)'. Nothing moved; the summary's mismatch is warned and nothing is said of the order.", more={"warn_has": ["summary"], "older_minutes": 630.3 / 60, "newer_minutes": 520.9 / 60})
real("tr1180", "fx1180", "One run twice: whole, then its fixture of two rows.", more={"warn_has": ["summary"]})
real_write()
# refused
case("real_9b_seta_quick_then_setb_quick", REAL["tr9b_a_quick"][2], REAL["tr9b_b_quick"][2], {"exit": 2, "stdout_has": ["no question in common"]}, "REAL. The 9B quick run of set A, then of set B: not one question in both.")
case("real_35b_then_4b_refused", REAL["tr1143"][2], REAL["tr1143_4b"][2], {"exit": 2, "stdout_has": ["different models"]}, "REAL. The 35B and the 4B on 1.14.3: two models, refused.")
da, ra, na, _ = REAL["tr1143"]; db, rb, nb_, _ = REAL["tr1143_4b"]
e = expect_pair(ra, rb); del e["same_first"]; e["warn_has"] = ["different models", "processor"]; e["older_model"], e["newer_model"] = "Qwen3.5-35B-A3B-UD-IQ4_XS", N4
case("real_35b_then_4b_other_model", na, nb_, e, "REAL. The same with --other-model: the 4B loses %d questions the 35B passed, gains none." % len(e["lost"]), args=["--other-model"])
for nm, f1, f2, why in (("failed_only_35b", "bench_run_1244_35b.json", "bench_run_1245_35b.json", "failed rows only (pass false), summary 107 of 109"),
                        ("failed_only_35b_library", "bench_run_1246_35b_library.json", "bench_run_1248_35b_library.json", "failed rows only, summary 134 of 138"),
                        ("no_pass_key_4b", "bench_run_1244_4b.json", "bench_run_1245_4b.json", "failed rows with no pass key, summary 102 of 109"),
                        ("bare_list_no_pass_4b", "bench_run_1.24.31_4b.json", "bench_run_1.24.32_4b.json", "a bare list of failed rows with no pass key")):
    names = []
    for f in (f1,) if nm != "failed_only_35b" else (f1, f2):       # the newer file is never reached: one whole real run serves
        d = json.load(open(os.path.join(FX, f), encoding="utf-8"))
        rows = d if isinstance(d, list) else d["rows"]
        sl = [{k: (r[k] if k not in ("reply", "first") else str(r[k])[:120]) for k in ("id", "cat", "pass", "why", "reply", "first") if k in r} for r in rows]
        if isinstance(d, list):
            names.append(putj("real_" + f.replace("bench_run_", "fx"), sl))
        else:
            out = {k: d[k] for k in ("bench", "lantern", "model", "quick", "prompt", "seconds", "processor") if k in d}
            out["summary"] = {k: d["summary"][k] for k in ("n", "pass")}; out["rows"] = sl
            names.append(putj("real_" + f.replace("bench_run_", "fx"), out))
    case("real_refused_" + nm, names[0], names[1] if len(names) > 1 else "real_tr1191.json", {"exit": 2, "stdout_has": ["Cannot compare"]}, "REAL (%s, replies cut to 120; the newer file is %s). %s: which questions passed is not in the file. Refused." % (f1, f2 if nm == "failed_only_35b" else "a whole run of the 35B", why))
case("real_failed_only_then_whole_refused", "real_fx1245_35b.json", REAL["tr1190"][2], {"exit": 2, "stdout_has": ["only failed rows"]}, "REAL. bench_run_1245_35b.json (one failed row, summary 111 of 112), then a whole run: refused, and the reason says why.")
case("real_whole_then_failed_only_refused", REAL["tr1191"][2], "real_fx1244_35b.json", {"exit": 2, "stdout_has": ["only failed rows"]}, "REAL. A whole run, then bench_run_1244_35b.json: refused.")


# real logs, and what train/log_to_runs.py makes of them
def real_log(path):
    """My reading of a job log: scored rows; a failed row that is not a made thing has its replies cut at 700."""
    rows, mode, head = {}, None, {"processors": []}
    for line in open(path, encoding="utf-8"):
        line = re.sub(r"^\d{4}-\d\d-\d\dT[\d:.]+Z ", "", line.rstrip("\n"))
        line = re.sub(r"\x1b\[[0-9;]*m", "", line)
        if line.startswith("=== PASSED ROWS"): mode = True; continue
        if line.startswith("=== FAILED ROWS"): mode = False; continue
        if line.startswith("==="): mode = None; continue
        if mode is not None and line.startswith("{"):
            r = json.loads(line)
            if r.get("cat") != "alone":
                assert r["id"] not in rows
                rows[r["id"]] = dict(r, **{"pass": mode, "cut": (not mode) and r.get("cat") != "make"})
            continue
        m = re.match(r"Lantern (\S+), model `.*\((.*?)(, sees images)?\)`, (\w+) run, finished\.$", line)
        if m: head["lantern"], head["model"] = m.group(1), m.group(2)
        m = re.match(r"\*\*\d+ of \d+ scored questions passed.*in (\d+) minutes", line)
        if m: head["minutes"] = float(m.group(1))
        m = re.match(r"Processor: ([^$].*)", line)
        if m and m.group(1) not in head["processors"]: head["processors"].append(m.group(1))
    return head, rows


def slim_log(path, name, keep_reply):
    out = []
    mode = None
    for raw in open(path, encoding="utf-8"):
        line = re.sub(r"^\d{4}-\d\d-\d\dT[\d:.]+Z ", "", raw.rstrip("\n"))
        stamp = raw[:len(raw.rstrip("\n")) - len(line)]
        if line.startswith("=== "):
            mode = "rows" if ("PASSED ROWS (" in line or "FAILED ROWS (" in line) else "skip" if "DRAWINGS (" in line else None
            out.append(raw.rstrip("\n")); continue
        if mode == "rows" and line.startswith("{"):
            r = json.loads(line)
            x = {k: r[k] for k in ("id", "cat", "why", "rounds") if k in r}
            if r["id"] in keep_reply:
                for k in ("reply", "first"):
                    if k in r: x[k] = r[k][:CAP]
            out.append(stamp + json.dumps(x, ensure_ascii=False)); continue
        if mode == "skip":
            continue
        if re.match(r"(## Lantern Bench|Lantern [\d.]+, model|\*\*\d+ of|Prompt:|Processor: [^$]|Puzzles without)", line):
            out.append(raw.rstrip("\n"))
    return put(name, "\n".join(out) + "\n")


if os.path.isdir(LOGS):
    LOGF = {"v43": "v43-bench__4b__auto_.log", "v44": "v44-bench__4b__auto_.log"}
    lr = {k: real_log(os.path.join(LOGS, f)) for k, f in LOGF.items()}
    failing = set(i for k in lr for i, r in lr[k][1].items() if not r["pass"])
    LN, L2 = {}, {}
    for k, f in LOGF.items():
        LN[k] = slim_log(os.path.join(LOGS, f), "real_log_4b_%s.log" % k, failing)
        assert real_log(os.path.join(OUT, LN[k]))[1].keys() == lr[k][1].keys()
        # the real train/log_to_runs.py, run on the cut log
        tmp = os.path.join(OUT, "_l2r"); os.makedirs(tmp, exist_ok=True)
        subprocess.check_call([sys.executable, os.path.join(REPO, "train", "log_to_runs.py"), os.path.join(OUT, LN[k]), "--out", tmp], stdout=subprocess.DEVNULL)
        made = os.listdir(tmp); assert len(made) == 1, made
        L2[k] = "real_l2r_4b_%s.json" % k
        os.replace(os.path.join(tmp, made[0]), os.path.join(OUT, L2[k])); os.rmdir(tmp)
        if k != "v43":
            os.remove(os.path.join(OUT, L2[k]))         # only 1.24.43's is paired below

    def real_l(a, fa, b, fb, note, more=None):
        e = expect_pair(lr[a][1], lr[b][1])
        e["older_model"] = e["newer_model"] = N4
        e["older_minutes"] = lr[a][0]["minutes"] if fa == "log" else None
        e["newer_minutes"] = lr[b][0]["minutes"] if fb == "log" else None
        e["older_processors"], e["newer_processors"] = lr[a][0]["processors"][-1:] if fa != "log" else lr[a][0]["processors"], lr[b][0]["processors"][-1:] if fb != "log" else lr[b][0]["processors"]
        if set(lr[a][0]["processors"]) != set(lr[b][0]["processors"]):
            e["warn_has"] = ["different processors"]
        else:
            e["no_warning"] = True
        if more:
            e.pop("no_warning", None); e["warn_has"] = e.get("warn_has", []) + more
        case("real_%s_%s_then_%s_%s" % (fa, a, fb, b), (LN if fa == "log" else L2)[a], (LN if fb == "log" else L2)[b], e,
             "REAL (the 4B's job logs of 1.24.%s and 1.24.%s, cut down; l2r is what the real train/log_to_runs.py wrote from the cut log). %s %d gained, %d lost. Processors: %s, then %s." % (a[1:], b[1:], note, len(e["gained"]), len(e["lost"]), lr[a][0]["processors"], lr[b][0]["processors"]))
    real_l("v43", "log", "v44", "log", "Two logs.")
    real_l("v43", "l2r", "v44", "log", "log_to_runs.py's file, then a log.")
    real_l("v43", "log", "v43", "l2r", "One run twice: its log and what log_to_runs.py made of it.")
    real_l("v44", "log", "v43", "l2r", "Given the wrong way round.", more=["wrong way"])

put("cases.json", "[\n" + ",\n".join(json.dumps(c, ensure_ascii=False) for c in CASES) + "\n]\n")
plain = [c for c in CASES if c["expect"]["exit"] == 0 and not re.match(r"(FINDING|DEBATABLE|MINOR)", c["name"])]
print("%d cases; %d of them are compared (exit 0) and not marked finding or debatable; %d real" % (len(CASES), len(plain), len([c for c in CASES if c["name"].startswith("real_")])))
print("%.0f KB" % (sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) / 1024.0))
