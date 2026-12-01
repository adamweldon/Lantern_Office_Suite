#!/usr/bin/env python3
"""compare_runs.py (tests) -- tools/compare_runs.py: gained and lost between two runs, and the p for the split.

1. The p itself: the splits the lane's list names (8 and 2 is 0.11 and no finding; 9 and 1, 10 and 2, 6 and 0 are
   under 0.05), the sum of every split's chance, sameness both ways round, 1,030 moved questions.
2. The saved logs of three versions (the 4B's runs of 1.24.42, 1.24.43 and 1.24.44, cut down to the processor
   lines, the summary and the rows): what was gained and lost, the warning when the processors differ, the 17
   questions 1.24.44 added left out of the split, the minutes.
3. The mends after the reviews, each on an input of this file's own: a kept run of failed rows only is refused,
   or warned of where nothing says whether any passed; a fixture with its passed rows in a list of their own is
   read; a 700-character reply that was not cut.
4. Each review's own cases, replayed (tests/fixtures/compare_runs_review<N>/cases.json): inputs made by an agent
   that had not seen the tool written, with the result it worked out beforehand. Every one agrees but those kept
   in KEPT, each with its reason.

Ends: ALL COMPARE RUNS CHECKS PASS
"""
import glob, json, os, subprocess, sys
from fractions import Fraction
from math import comb

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOL = os.path.join(ROOT, "tools", "compare_runs.py")
FIX = os.path.join(ROOT, "tests", "fixtures", "compare_runs")
sys.path.insert(0, os.path.join(ROOT, "tools"))
import compare_runs as cr   # noqa: E402

bad, done = [], [0]


def ok(cond, what):
    done[0] += 1
    if not cond:
        bad.append(what)
        print("FAIL: " + what)


def run(older, newer, args=(), as_json=True):
    p = subprocess.run([sys.executable, TOOL] + (["--json"] if as_json else []) + list(args) + [older, newer], capture_output=True, timeout=120)
    return p.returncode, p.stdout.decode("utf-8", "replace"), p.stderr.decode("utf-8", "replace")


# ---- 1. the p
def exact(g, l):
    n = g + l
    return 1.0 if n == 0 else float(min(Fraction(1), Fraction(2 * sum(comb(n, i) for i in range(min(g, l) + 1)), 2 ** n)))


ok(abs(cr.binom_two_sided(8, 2) - 0.109375) < 1e-12, "8 gained and 2 lost is p = 0.109375")
ok(cr.binom_two_sided(8, 2) >= 0.05, "8 and 2 is not under 0.05")
for g, l, p in ((9, 1, 0.021484375), (10, 2, 0.03857421875), (6, 0, 0.03125)):
    ok(abs(cr.binom_two_sided(g, l) - p) < 1e-12 and p < 0.05, "%d and %d is p = %s, under 0.05" % (g, l, p))
ok(cr.binom_two_sided(0, 0) == 1.0, "nothing moved is p = 1")
ok(cr.binom_two_sided(5, 5) == 1.0, "an even split is p = 1")
ok(cr.binom_two_sided(5, 0) == 0.0625, "5 and 0 is 0.0625: five questions all one way is not under 0.05")
for g in range(0, 41):
    for l in range(0, 41):
        v = cr.binom_two_sided(g, l)
        if not (abs(v - exact(g, l)) <= 1e-12 and v == cr.binom_two_sided(l, g) and 0 < v <= 1):
            ok(False, "p for %d and %d" % (g, l))
done[0] += 1
ok(abs(cr.binom_two_sided(520, 510) - 0.779163968572) < 1e-9, "520 and 510 (more than 1,023 moved) is p = 0.7792, no overflow")

# ---- 2. the saved logs of three versions
L42, L43, L44 = (os.path.join(FIX, "job_1.24.%d_4b_auto.log" % v) for v in (42, 43, 44))
code, out, err = run(L42, L43)
ok(code == 0 and not err, "1.24.42 against 1.24.43 compares")
d = json.loads(out) if code == 0 else {}
ok(d.get("paired") == 117 and len(d.get("gained", [])) == 7 and len(d.get("lost", [])) == 1, "1.24.42 to 1.24.43, the 4B: 117 paired, 7 gained, 1 lost")
ok(abs(d.get("p", 0) - 0.0703125) < 1e-12 and d.get("under_0_05") is False, "7 and 1 is p = 0.07: not under 0.05")
ok(d.get("warnings") == [], "both on the EPYC 7763: no warning")
ok(d.get("older", {}).get("minutes") == 158 and d.get("newer", {}).get("minutes") == 158, "the minutes of both runs")
ok(d.get("older", {}).get("passed") == 108 and d.get("newer", {}).get("passed") == 114, "108 and 114 passed, as the summaries say")
ok(d.get("older", {}).get("model") == "Qwen3.5-4B-Q4_K_M", "the model, without the server's words around it")
code, out, err = run(L43, L44)
d = json.loads(out) if code == 0 else {}
ok(code == 0 and len(d.get("gained", [])) == 1 and len(d.get("lost", [])) == 4 and d.get("p") == 0.375, "1.24.43 to 1.24.44: 1 gained, 4 lost, p = 0.375")
ok(any("DIFFERENT PROCESSORS" in w for w in d.get("warnings", [])), "an EPYC 7763 and an EPYC 9V74: the warning")
ok(d.get("only_in_newer", {}).get("count") == 17 and d.get("only_in_newer", {}).get("passed") == 14 and d.get("paired") == 117,
   "the 17 questions 1.24.44 added are left out of the split (14 passed, 3 failed)")
ok(sorted(x["id"] for x in d.get("gained", [])) == ["letters-refrigerator"], "the question gained is named")
ok([x["id"] for x in d.get("failed_in_both", []) if x["same_first_reply"]] == ["water-days"], "water-days failed in both with the same first reply")
code, out, err = run(L43, L44, as_json=False)
ok(code == 0 and "GAINED 1, LOST 4: exact two-sided binomial p = 0.38" in out and "NOT a finding" in out and "WARNING: DIFFERENT PROCESSORS" in out
   and "158 minutes" in out and "118 minutes" in out, "the report a person reads says the same")
code, out, err = run(L44, L43)
ok(code == 0 and any("WRONG WAY ROUND" in w for w in json.loads(out)["warnings"]), "the newer file given first is said")
code, out, err = run(L43, os.path.join(ROOT, "tests", "compare_runs.py"))
ok(code == 2 and out.startswith("Cannot compare:") and not err, "a file that is no run is refused in a sentence")
src = open(TOOL, encoding="utf-8").read()
ok(all(ord(c) < 128 for c in src), "the tool's source is ASCII (an escape typed into it was once written as the character)")

# ---- 3. the mends after the reviews
import tempfile   # noqa: E402
tmp = tempfile.mkdtemp()


def keep(name, doc):
    path = os.path.join(tmp, name)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(doc, f)
    return path


def rows(spec):
    return [{"id": i, "cat": c, "pass": p, "reply": r} for i, c, p, r in spec]


A700, LONG = "a" * 700, "a" * 700 + "b" * 50
whole = keep("whole.json", {"lantern": "1.24.43", "model": "the Lantern server on this computer (M-1)", "summary": {"n": 4, "pass": 2},
                            "rows": rows([("q1", "tool", True, "x"), ("q2", "tool", True, "y"), ("q3", "tool", False, A700), ("q4", "make", False, A700)])})
failed_only = keep("failed_only.json", {"lantern": "1.24.44", "model": "the Lantern server on this computer (M-1)", "summary": {"n": 4, "pass": 3},
                                        "rows": rows([("q3", "tool", False, LONG)])})
with_passed = keep("with_passed.json", {"lantern": "1.24.44", "model": "the Lantern server on this computer (M-1, sees images)", "summary": {"n": 4, "pass": 3},
                                        "rows": rows([("q3", "tool", False, LONG)]),
                                        "passed": [{"id": "q1", "cat": "tool", "reply": "x"}, {"id": "q2", "cat": "tool", "reply": "y"}, {"id": "q4", "cat": "make", "reply": LONG}]})
code, out, err = run(whole, failed_only)
ok(code == 2 and "only failed rows" in out, "a kept run of failed rows only is refused (it would read as every other question lost)")
code, out, err = run(whole, with_passed)
d = json.loads(out) if code == 0 else {}
ok(code == 0 and [x["id"] for x in d["gained"]] == ["q4"] and d["lost"] == [] and d["warnings"] == [w for w in d["warnings"] if "processor" in w.lower()],
   "a fixture with its passed rows in a list of their own is read, and \u201csees images\u201d is no other model")
ok(code == 0 and not d["gained"][0]["same_first_reply"] and not d["failed_in_both"][0]["same_first_reply"],
   "two kept runs cut nothing: 700 characters against 750 that begin the same are two replies")
bare = keep("failed.json", rows([("q3", "tool", False, "z")]))
code, out, err = run(bare, whole)
ok(code == 0 and any("EVERY ROW IN IT FAILED" in w for w in json.loads(out)["warnings"]), "a bare list of failed rows (failed.json) is warned of: nothing can be lost from it")
ok(cr.model_name("server 192.168.1.20:8080") is None and cr.model_name("on this device: no model loaded yet") is None
   and cr.model_name("on this device: SmolLM2 (loads on first question)") == "SmolLM2", "what names a model and what does not")

# ---- 4. the reviews' own cases
# name -> why the tool's result is kept against the reviewer's
KEPT = {
    "compare_runs_review1": {
        "json_pass_as_strings": "rows whose pass is the word \"true\" are not read as passed: a kept run has true or false there, and a file "
                                "that has neither is refused. The reviewer's own note allows the refusal.",
        "progress_line_runs_over_a_line_end": "a line that begins \"Processor: \" is what the workflow prints; a second one in a log is said, "
                                              "not guessed away. The warning errs to the safe side, and no real log has such a line.",
        "rows_json_of_bench_headless": "bench_headless.py's rows.json (the rows alone) is compared, with the warnings that it names no model and "
                                       "no processor: the second reviewer asked for that (its x_rows_json_a_bare_list), and a refusal would "
                                       "leave a run made with --url unreadable.",
    },
    "compare_runs_review2": {
        "big_1030_gained": "its file of 1,030 failed rows has no summary, and the third reviewer showed that such a file may be a run's failed "
                           "rows alone (bench_headless.py's failed.json): the warning is due. The split and the p are as the case says.",
        "big_1030_lost": "the same file, given second.",
    },
    "compare_runs_review3": {
        "DEBATABLE_hdr_processor_spelled_two_ways": "AMD EPYC 7763 and AMD EPYC 7763 64-Core Processor are warned of as two: a rule that calls "
                                                    "a shorter name the same processor would call Intel Xeon any Xeon. A warning too many is "
                                                    "read and set aside; one too few is a finding that is not one.",
    },
}


def replay(folder, kept):
    cases = json.load(open(os.path.join(folder, "cases.json"), encoding="utf-8"))
    agree, used = 0, set()
    for c in cases:
        e = c["expect"]
        a = [os.path.join(folder, c["older"]), os.path.join(folder, c["newer"])]
        cj, oj, ej = run(a[0], a[1], c.get("args", []))
        ct, ot, et = run(a[0], a[1], c.get("args", []), as_json=False)
        diffs = []
        if cj != e["exit"] or ct != e["exit"]:
            diffs.append("exit %s/%s, expected %s" % (cj, ct, e["exit"]))
        if "Traceback" in ej + et + oj + ot:
            diffs.append("a traceback")
        d = None
        if cj == 0:
            try:
                d = json.loads(oj)
            except ValueError:
                diffs.append("--json did not print JSON")
        if d is not None and e["exit"] == 0:
            for k in ("gained", "lost", "failed_in_both"):
                if k in e and sorted(x["id"] for x in d[k]) != sorted(e[k]):
                    diffs.append(k)
            for k in ("passed_in_both", "paired"):
                if k in e and d[k] != e[k]:
                    diffs.append(k)
            for k in ("only_in_older", "only_in_newer"):
                if k in e and d[k]["count"] != e[k]:
                    diffs.append(k)
            if "p" in e and not abs(d["p"] - e["p"]) <= 1e-9 * abs(e["p"]):
                diffs.append("p %r, expected %r" % (d["p"], e["p"]))
            if "under_0_05" in e and d["under_0_05"] != e["under_0_05"]:
                diffs.append("under_0_05")
            warns = [w.lower() for w in d["warnings"]]
            for s in e.get("warn_has", []):
                if not any(s.lower() in w for w in warns):
                    diffs.append("no warning with %r" % s)
            if e.get("no_warning") and warns:
                diffs.append("a warning where none belongs: %s" % warns[0][:80])
            for side in ("older", "newer"):
                if side + "_minutes" in e and d[side]["minutes"] != e[side + "_minutes"]:
                    diffs.append(side + " minutes")
                if side + "_processors" in e and d[side]["processors"] != e[side + "_processors"]:
                    diffs.append(side + " processors")
                if side + "_model" in e and d[side]["model"] != e[side + "_model"]:
                    diffs.append(side + " model %r" % d[side]["model"])
            if "same_first" in e:
                got = sorted(x["id"] for k in ("gained", "lost", "failed_in_both") for x in d[k] if x["same_first_reply"])
                if got != sorted(e["same_first"]):
                    diffs.append("same first reply: %s, expected %s" % (got[:5], sorted(e["same_first"])[:5]))
        for s in e.get("stdout_has", []):
            if s not in ot:
                diffs.append("the report lacks %r" % s)
        if c["name"] in kept:
            used.add(c["name"])
            ok(bool(diffs), "%s: %s is kept with a reason but now agrees: take it out of KEPT" % (os.path.basename(folder), c["name"]))
        else:
            ok(not diffs, "%s: %s: %s" % (os.path.basename(folder), c["name"], "; ".join(diffs)))
            agree += 0 if diffs else 1
    ok(used == set(kept), "%s: every kept case is one of its cases" % os.path.basename(folder))
    return len(cases), agree


for folder in sorted(glob.glob(os.path.join(ROOT, "tests", "fixtures", "compare_runs_review*"))):
    name = os.path.basename(folder)
    n, agree = replay(folder, KEPT.get(name, {}))
    print("%s: %d cases, %d agree, %d kept with reasons" % (name, n, agree, len(KEPT.get(name, {}))))
    ok(n >= 100, "%s holds its cases" % name)

print("%d checks" % done[0])
if bad:
    print("%d FAILED" % len(bad))
    sys.exit(1)
print("ALL COMPARE RUNS CHECKS PASS")
