#!/usr/bin/env python3
"""quick_vs_full.py (tests) -- tools/quick_vs_full.py: does the quick run stand for the full one, from kept runs.

1. Fisher's exact p against a sum worked another way, for every table of up to 14 askings, and three tables
   whose p is known.
2. Small runs made here, with the answer worked by hand: the quick questions inside a whole run, a fixture of
   failed rows that counts for what failed and for nothing else, the files that are left out and why (rows that
   do not add up, a run of chosen questions, a run that did not finish, the same run kept twice, another model's),
   the pairs, the kinds and the question named for a kind with none in the quick run, a kept quick run beside
   its neighbours.
3. The 35B's kept runs (train/runs and the fixtures of Adam's runs, named one by one so that a run kept later
   does not move the figures), with the questions as 1.24.45 marks them
   (tests/fixtures/quick_vs_full/questions_1.24.45.json): the figures the measure lane's list gives.
4. tools/bench_questions.js on today's build: two sets, every id once, a kind for each, some marked quick.
5. Each review's own cases, replayed (tests/fixtures/quick_vs_full_review<N>/cases.json): inputs made by an agent
   that had not seen the tool written, with the result it worked out beforehand. Every one agrees but those kept
   in KEPT, each with its reason.

Ends: ALL QUICK VS FULL CHECKS PASS
"""
import glob, json, os, shutil, subprocess, sys, tempfile
from fractions import Fraction
from math import comb

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOL = os.path.join(ROOT, "tools", "quick_vs_full.py")
FIX = os.path.join(ROOT, "tests", "fixtures", "quick_vs_full")
sys.path.insert(0, os.path.join(ROOT, "tools"))
import quick_vs_full as qf   # noqa: E402

bad, done = [], [0]


def ok(cond, what):
    done[0] += 1
    if not cond:
        bad.append(what)
        print("FAIL: " + what)


def run(paths, args=(), as_json=True, cwd=None):
    p = subprocess.run([sys.executable, TOOL] + (["--json"] if as_json else []) + list(args) + list(paths), capture_output=True, timeout=600, cwd=cwd)
    return p.returncode, p.stdout.decode("utf-8", "replace"), p.stderr.decode("utf-8", "replace")


# ---- 1. Fisher's exact p
def fisher_other_way(a, b, c, d):
    """Every table with the same margins, each one's chance as a fraction; those no likelier than ours, summed."""
    r1, r2, c1, n = a + b, c + d, a + c, a + b + c + d
    if n == 0:
        return 1.0
    chance = {}
    for x in range(0, r1 + 1):
        y = c1 - x
        if 0 <= y <= r2:
            chance[x] = Fraction(comb(r1, x) * comb(r2, y), comb(n, c1))
    return float(sum(v for v in chance.values() if v <= chance[a]))


for n in range(0, 15):
    for a in range(0, n + 1):
        for b in range(0, n - a + 1):
            for c in range(0, n - a - b + 1):
                d = n - a - b - c
                v = qf.fisher_two_sided(a, b, c, d)
                if not (abs(v - fisher_other_way(a, b, c, d)) < 1e-12 and 0 < v <= 1 and abs(v - qf.fisher_two_sided(c, d, a, b)) < 1e-12 and abs(v - qf.fisher_two_sided(b, a, d, c)) < 1e-12):
                    ok(False, "Fisher's p for %d %d %d %d" % (a, b, c, d))
ok(True, "Fisher's p for every table of up to 14")
ok(abs(qf.fisher_two_sided(3, 1, 1, 3) - 34.0 / 70) < 1e-12, "the tea-tasting table 3 1 / 1 3 is p = 0.486")
ok(abs(qf.fisher_two_sided(1, 9, 11, 3) - 0.0027594561) < 1e-9, "1 9 / 11 3 is p = 0.00276")
ok(qf.fisher_two_sided(0, 19, 0, 100) == 1.0 and qf.fisher_two_sided(0, 0, 3, 4) == 1.0, "nothing failed, or nothing quick asked: p = 1")
ok(abs(qf.fisher_two_sided(8, 349, 92, 1981) - fisher_other_way(8, 349, 92, 1981)) < 1e-12, "the 35B's own table, both ways")

# ---- 2. small runs made here
QS = {"lantern": "9.9.9", "sets": {
    "a": [{"id": "t1", "cat": "tool", "kind": "tool", "quick": True}, {"id": "t2", "cat": "tool", "kind": "tool", "quick": False},
          {"id": "m1", "cat": "make", "kind": "make music", "quick": False}, {"id": "m2", "cat": "make", "kind": "make music", "quick": False},
          {"id": "c1", "cat": "chat", "kind": "chat", "quick": True}, {"id": "r1", "cat": "reason", "kind": "reason", "quick": False},
          {"id": "r1-alone", "cat": "alone", "kind": "alone", "quick": False}],
    "b": [{"id": "t1-b", "cat": "tool", "kind": "tool", "quick": True}, {"id": "t2-b", "cat": "tool", "kind": "tool", "quick": False},
          {"id": "m1-b", "cat": "make", "kind": "make music", "quick": False}, {"id": "m2-b", "cat": "make", "kind": "make music", "quick": False},
          {"id": "c1-b", "cat": "chat", "kind": "chat", "quick": True}, {"id": "r1-b", "cat": "reason", "kind": "reason", "quick": True},
          {"id": "r1-b-alone", "cat": "alone", "kind": "alone", "quick": False}]}}
MODEL = "the Lantern server on this computer (Qwen3.5-35B-A3B-UD-IQ4_XS, sees images)"
CATS = dict((q["id"], q["cat"]) for s in QS["sets"].values() for q in s)
FILL = ["x%02d" % i for i in range(70)]      # questions today's bench does not have: they make a run long enough to be a full one


def kept(version, when, failed, ids, quick=False, sett="a", model=MODEL, ms=None, summary=True, extra=None):
    rows = []
    for i in ids:
        rows.append({"id": i, "cat": CATS.get(i, "tool"), "pass": i not in failed, "reply": "=1", "ms": (ms or {}).get(i, 1000)})
    scored = [r for r in rows if r["cat"] != "alone"]
    doc = {"bench": "Lantern Bench v3", "set": sett, "when": when, "lantern": version, "model": model, "quick": quick, "prompt": "full",
           "seconds": sum(r["ms"] for r in rows) / 1000.0, "rows": rows}
    if summary:
        doc["summary"] = {"n": len(scored), "pass": len([r for r in scored if r["pass"]])}
    doc.update(extra or {})
    return doc


A = ["t1", "t2", "m1", "m2", "c1", "r1", "r1-alone"] + FILL
Bq = ["t1-b", "t2-b", "m1-b", "m2-b", "c1-b", "r1-b", "r1-b-alone"] + FILL
tmp = tempfile.mkdtemp(prefix="quick_vs_full_")
try:
    def put(name, doc):
        p = os.path.join(tmp, name)
        with open(p, "w", encoding="utf-8") as f:
            json.dump(doc, f)
        return p
    qfile = put("questions.json", QS)
    files = [
        put("lantern-bench-01.json", kept("1.0.0", "2026-01-01T00:00:00.000Z", {"m1", "m2", "r1", "x01", "x02", "x03", "x04", "x05"}, A, ms={"t1": 30000, "c1": 90000})),
        put("lantern-bench-02.json", kept("1.0.1", "2026-01-02T00:00:00.000Z", {"m1", "t1"}, A, ms={"t1": 60000, "c1": 60000})),
        put("lantern-bench-03.json", kept("1.0.2", "2026-01-03T00:00:00.000Z", set(), A)),
        put("lantern-bench-04.json", kept("1.0.3", "2026-01-04T00:00:00.000Z", {"r1-b"}, Bq, sett="b")),
        # the failed rows only of a fourth full run of set A, its summary saying two failed
        put("bench_run_05_failed.json", dict(kept("1.0.4", "2026-01-05T00:00:00.000Z", {"m2", "c1"}, ["m2", "c1"], summary=False), summary={"n": 76, "pass": 74})),
        # left out, each for its own reason
        put("bench_run_06_three_of_four.json", dict(kept("1.0.5", "2026-01-06T00:00:00.000Z", {"m2", "c1"}, ["m2", "c1"], summary=False), summary={"n": 76, "pass": 72})),
        put("lantern-bench-07_chosen.json", kept("1.0.6", "2026-01-07T00:00:00.000Z", {"m1"}, ["t1", "m1", "c1"])),
        put("lantern-bench-08_cut.json", dict(kept("1.0.7", "2026-01-08T00:00:00.000Z", {"m1"}, A), summary={"n": 90, "pass": 80})),
        put("bench_run_09_again.json", dict(kept("1.0.1", "2026-01-02T00:00:00.000Z", {"m1", "t1"}, ["m1", "t1"], summary=False), summary={"n": 76, "pass": 74})),
        put("lantern-bench-10_other_model.json", kept("1.0.1", "2026-01-02T05:00:00.000Z", {"t1", "t2", "c1"}, A, model="the Lantern server on this computer (Qwen3.5-4B-Q4_K_M, sees images)")),
        # a quick run, between the second and the third full run
        put("lantern-bench-11_quick.json", kept("1.0.1", "2026-01-02T12:00:00.000Z", {"c1"}, ["t1", "c1"], quick=True)),
    ]
    code, out, err = run(files, ["--questions", qfile, "--model", "35B"])
    ok(code == 0 and not err.strip(), "the small runs are read (exit %d, %s)" % (code, err.strip()[:200]))
    res = json.loads(out) if code == 0 else {"models": [{}], "left_out": []}
    m = res["models"][0] if res["models"] else {}
    ok(len(res["models"]) == 1 and m.get("model") == "Qwen3.5-35B-A3B-UD-IQ4_XS", "one model, named")
    ok(res.get("files_of_other_models") == 1, "the 4B's run is another model's")
    fr = m.get("full_runs", [])
    ok([r["lantern"] for r in fr] == ["1.0.0", "1.0.1", "1.0.2", "1.0.3", "1.0.4"], "five full runs, in the order they were made: %s" % [r["lantern"] for r in fr])
    ok([r["use"] for r in fr] == ["whole"] * 4 + ["failed"], "four whole, one by its failed rows")
    if len(fr) == 5:
        ok((fr[0]["passed"], fr[0]["scored"], fr[0]["quick_passed"], fr[0]["quick_scored"]) == (68, 76, 2, 2), "run 1: 68 of 76, its quick questions 2 of 2")
        ok(fr[0]["not_in_todays_bench"] == 70 and fr[0]["quick_minutes"] == 2.0, "run 1: 70 questions not in today's bench; the quick questions took 2 minutes")
        ok((fr[1]["passed"], fr[1]["quick_passed"], fr[1]["failed_quick"]) == (74, 1, 1), "run 2: 74 of 76, a quick question failed")
        ok((fr[2]["passed"], fr[2]["failed"]) == (76, []), "run 3: nothing failed")
        ok((fr[3]["set"], fr[3]["quick_scored"], fr[3]["quick_passed"]) == ("b", 3, 2), "run 4 is of set B, where three are quick, and one failed")
        ok((fr[4]["passed"], fr[4]["scored"], fr[4]["failed_quick"], "quick_scored" in fr[4]) == (74, 76, 1, False), "run 5, by its failed rows: 74 of 76, one of the two on a quick question, no quick score")
    ok((m.get("runs_with_a_failure"), m.get("of_them_a_quick_question_failed")) == (4, 3), "something failed in four full runs, a quick question in three of them")
    ok((m.get("failures"), m.get("failures_on_quick_questions")) == (13, 3), "13 failed rows, 3 on a quick question")
    ra = m.get("rates", {})
    ok((ra.get("quick_failed"), ra.get("quick_asked"), ra.get("other_failed"), ra.get("other_asked")) == (2, 9, 9, 295), "the rates are of the whole runs only: 2 of 9, and 9 of 295")
    ok(abs(ra.get("fisher_p", 0) - fisher_other_way(2, 7, 9, 286)) < 1e-12, "and Fisher's p is theirs")
    ok(m.get("failed_questions_no_longer_in_the_bench") == dict(("x%02d" % i, 1) for i in range(1, 6)), "five failed questions today's bench does not have")
    pr = m.get("pairs", [])
    ok([(p["older"], p["newer"], p["gained"], p["lost"]) for p in pr] == [("1.0.0", "1.0.1", 7, 1), ("1.0.1", "1.0.2", 2, 0)], "two pairs of whole runs of set A: 7 gained and 1 lost, then 2 and 0")
    if len(pr) == 2:
        ok(abs(pr[0]["p"] - 0.0703125) < 1e-12 and not pr[0]["under_0_05"], "7 and 1 is p = 0.07, no finding")
        ok((pr[0]["quick_gained"], pr[0]["quick_lost"]) == ([], ["t1"]) and (pr[1]["quick_gained"], pr[1]["quick_lost"]) == (["t1"], []), "the quick question that moved is named")
    kinds = dict((k["kind"], k) for k in m.get("kinds", []))
    ok(list(kinds) == ["tool", "make music", "chat", "reason", "alone"], "the kinds in the bench's order")
    if "make music" in kinds:
        k = kinds["make music"]
        ok((k["questions"], k["quick"], k["failures"], k["distinct_failed"]) == ({"a": 2, "b": 2}, {"a": 0, "b": 0}, 4, 2), "make music: two a set, none quick, four failed rows on two questions")
        ok([(a["set"], a["id"], a["failed_in_runs"]) for a in k["add"]] == [("a", "m1", 2), ("b", "m1-b", 0)], "to add: m1 (failed twice; m2 twice too, and m1 is first), and set B's first")
        ok(k["add"][0]["median_seconds"] == 1.0 and k["add"][0]["timed_in_runs"] == 3, "m1 took one second in the three whole runs of set A")
        r = kinds["reason"]
        ok([(a["set"], a["id"]) for a in r["add"]] == [("a", "r1")] and r["failures_on_quick"] == 1, "reason: quick in set B only, so r1 is named for set A; r1-b's failure is on a quick question")
        ok(kinds["alone"]["add"] == [] and kinds["tool"]["add"] == [], "nothing to add for the puzzles alone (not scored) or a kind that has a quick question")
    w = m.get("with_those_added", {})
    ok((w.get("of_them_seen"), w.get("failures_on_them")) == (4, 6), "with m1, m1-b and r1 added, all four runs with a failure would have shown one (6 rows)")
    qr = m.get("quick_runs", [])
    ok(len(qr) == 1 and (qr[0]["passed"], qr[0]["scored"], qr[0]["failed"]) == (1, 2, ["c1"]), "the kept quick run: 1 of 2, c1 failed")
    if qr:
        near = dict((n["which"], n) for n in qr[0]["near"])
        ok(near["before"]["lantern"] == "1.0.1" and near["after"]["lantern"] == "1.0.2", "it stands between 1.0.1 and 1.0.2")
        ok([(d["id"], d["quick_run"], d["full_run"]) for d in near["before"]["differ"]] == [("c1", False, True), ("t1", True, False)], "against the run before, both its questions differ")
        ok([(d["id"]) for d in near["after"]["differ"]] == ["c1"] and near["after"]["full_passed_of_them"] == 2, "against the run after, c1")
    left = dict((os.path.basename(l["file"]), l["why"]) for l in res["left_out"])
    ok(sorted(left) == ["bench_run_06_three_of_four.json", "bench_run_09_again.json", "lantern-bench-07_chosen.json", "lantern-bench-08_cut.json"], "four files left out: %s" % sorted(left))
    ok("2 failed rows" in left.get("bench_run_06_three_of_four.json", "") and "4 failed" in left.get("bench_run_06_three_of_four.json", ""), "two failed rows where the summary says four: not known whole")
    ok("chosen questions" in left.get("lantern-bench-07_chosen.json", ""), "three questions and not quick: a run of chosen questions")
    ok("do not add up" in left.get("lantern-bench-08_cut.json", ""), "rows that do not add up to the summary")
    ok("counted once" in left.get("bench_run_09_again.json", "") and "lantern-bench-02.json" in left.get("bench_run_09_again.json", ""), "the same run kept twice is counted once, the whole one")
    # the report in words
    code, text, err = run(files, ["--questions", qfile, "--model", "35B"], as_json=False)
    for want in ("set A has 2; set B has 3", "Full runs kept: 5 (4 whole, 1 by their failed rows)", "t1[QUICK]", "x01[gone]", "failed rows only: 1 of its 2 failures on a quick question",
                 "Full runs in which something failed: 4. A quick question failed in 3 of them; in the other 1 a quick",
                 "a quick question failed 2 times of 9 asked (22.2%), another question 9 of 295 (3.1%)",
                 "Pairs the full run calls a finding (p under 0.05): 0 of 2.", "KINDS WITH NO QUESTION IN THE QUICK RUN: 2 of 4 scored kinds",
                 "(two figures with a stroke: set A, then set B)", "Files of other models, not read further: 1", "LEFT OUT (4):"):
        ok(want in text, "the report says: %s" % want)
    # without --model the 4B has a section of its own
    code, out, err = run(files, ["--questions", qfile])
    both = json.loads(out)
    ok([x["model"] for x in both["models"]] == ["Qwen3.5-35B-A3B-UD-IQ4_XS", "Qwen3.5-4B-Q4_K_M"] and both["models"][1]["failures_on_quick_questions"] == 2, "with no model asked for, each model by itself")
    # a folder is read for its kept runs only; nothing usable is exit 2 and said
    code, out, err = run([tmp], ["--questions", qfile, "--model", "35B"])
    ok(code == 0 and json.loads(out)["models"][0]["failures"] == 13, "a folder gives the same (questions.json in it is not taken for a run)")
    code, out, err = run([files[6]], ["--questions", qfile], as_json=False)
    ok(code == 2 and out.startswith("Nothing to say:") and "chosen questions" in out, "only a run of chosen questions: nothing to say, and why")
    code, out, err = run(files, ["--questions", qfile, "--model", "70B"], as_json=False)
    ok(code == 2 and "70B" in out, "no run of the model asked for: nothing to say")
    code, out, err = run([os.path.join(tmp, "not-there.json")], ["--questions", qfile], as_json=False)
    ok(code == 2 and "Traceback" not in out + err, "a file that is not there: said, no traceback")
    code, out, err = run(files, ["--questions", os.path.join(tmp, "lantern-bench-01.json")], as_json=False)
    ok(code == 2 and "questions" in out and "Traceback" not in out + err, "a questions file that is a run: said")
    # the tool changes nothing it reads
    before = dict((f, open(f, "rb").read()) for f in files)
    run(files, ["--questions", qfile])
    ok(all(open(f, "rb").read() == b for f, b in before.items()), "the files are as they were")
finally:
    shutil.rmtree(tmp, ignore_errors=True)

# ---- 3. the 35B's kept runs, with the questions as 1.24.45 marks them
RUNS = ["train/runs/lantern-bench-%s.json" % t for t in (
    "202610262204 202610270001 202610271339 202610271749 202610272239 202610281529 202610281712 202610281841 202610282321 202610301224 "
    "202610301708 202610301904 202611101618 202611121449 202611121925 202611131338 202611131833 202611140006 202611161358 202611161935 "
    "202611161952 202611171612 202611171948 202611242013").split()]
RUNS += ["tests/fixtures/bench_run_%s.json" % t for t in (
    "1180_35b 1190_35b 1240_35b 1244_35b 1245_35b 1246_35b 1246_35b_library 1248_35b_library 1249_35b_library 1251_35b_library 1253_35b_library "
    "1254_35b_library 1255_35b_library 1256_35b_setb 1257_35b_setb 1258_35b_setb 1261_35b_setb 1262_35b_setb 1263_35b_setb 1.24.36_35b_setb "
    "1244_35b_sums 1252_35b_code 1252_35b_code_final").split()]
ok(all(os.path.isfile(os.path.join(ROOT, f)) for f in RUNS), "the kept runs are where they were")
code, out, err = run(RUNS, ["--questions", os.path.join(FIX, "questions_1.24.45.json"), "--model", "35B"], cwd=ROOT)
ok(code == 0, "the 35B's kept runs are read (exit %d %s)" % (code, err.strip()[:200]))
if code == 0:
    res = json.loads(out)
    m = res["models"][0]
    ok(len(res["models"]) == 1 and m["model"] == "Qwen3.5-35B-A3B-UD-IQ4_XS", "one model: the 35B")
    ok(len(res["quick_questions"]["a"]) == 19 and len(res["quick_questions"]["b"]) == 19, "19 quick questions in each set")
    ok((len(m["full_runs"]), m["whole_runs"]) == (27, 19), "27 full runs: 19 whole, 8 by their failed rows (%d, %d)" % (len(m["full_runs"]), m["whole_runs"]))
    ok(m["quick_runs"] == [], "no quick run of the 35B was kept (the two kept quick runs are the 9B's)")
    ok(res["files_of_other_models"] == 5, "three full runs of the 4B and two quick runs of the 9B are not the 35B's")
    ok((m["runs_with_a_failure"], m["of_them_a_quick_question_failed"]) == (25, 7), "something failed in 25, a quick question in 7")
    ok((m["failures"], m["failures_on_quick_questions"]) == (130, 9), "130 failed rows, 9 on a quick question")
    ra = m["rates"]
    ok((ra["quick_failed"], ra["quick_asked"], ra["other_failed"], ra["other_asked"]) == (8, 357, 92, 2073), "8 of 357 against 92 of 2,073")
    ok(0.05 < ra["fisher_p"] < 0.07, "Fisher's p about 0.06")
    found = [p for p in m["pairs"] if p["under_0_05"]]
    ok(len(m["pairs"]) == 17 and [(p["older"], p["newer"], p["gained"], p["lost"]) for p in found] == [("1.12.9", "1.13.2", 8, 1), ("1.24.16", "1.24.17", 7, 0), ("1.24.23", "1.24.36", 0, 6)],
       "17 pairs, three of them a finding by the full run")
    ok([len(p["quick_gained"]) + len(p["quick_lost"]) for p in found] == [1, 0, 0] and all(p["quick_p"] >= 0.05 for p in m["pairs"]), "between them one quick question moved in all; no pair is a finding by the quick questions")
    miss = [k for k in m["kinds"] if k["add"]]
    scored = [k for k in m["kinds"] if k["cat"] != "alone"]
    ok((len(miss), len(scored)) == (17, 28), "17 of 28 scored kinds have no quick question")
    ok(sum(k["failures"] for k in miss) == 65, "65 of the 130 failed rows are of those kinds")
    names = dict((k["kind"], [a["id"] for a in k["add"]]) for k in miss)
    ok(names.get("need") == ["need-battery", "need-chickens-b"] and names.get("make music") == ["make-music-waltz", "make-music-minor-b"] and
       names.get("fact (shelf)") == ["shelf-iphone-battery", "shelf-galaxy-battery-b"] and names.get("make drawing") == ["make-road-horizon", "make-path-field-b"], "the questions named for need, music, the shelves and drawings")
    ok(m["with_those_added"]["of_them_seen"] == 15, "with those added, 15 of the 25")
    left = dict((os.path.basename(l["file"]), l["why"]) for l in res["left_out"])
    ok(len([w for w in left.values() if "counted once" in w]) == 10, "ten fixtures are runs train/runs holds whole: counted once")
    ok("chosen questions" in left.get("bench_run_1244_35b_sums.json", "") and "do not add up" in left.get("bench_run_1180_35b.json", ""), "the 45 sums are a run of chosen questions; two rows of 1.18.0 do not add up")

# ---- 4. the questions of today's build
p = subprocess.run(["node", os.path.join(ROOT, "tools", "bench_questions.js")], capture_output=True, timeout=300)
ok(p.returncode == 0, "node tools/bench_questions.js runs (%s)" % p.stderr.decode("utf-8", "replace")[-200:])
if p.returncode == 0:
    doc = json.loads(p.stdout.decode("utf-8"))
    ids = [q["id"] for s in doc["sets"].values() for q in s]
    ok(sorted(doc["sets"]) == ["a", "b"] and len(ids) == len(set(ids)) and len(ids) >= 300, "two sets, every id once (%d)" % len(ids))
    ok(all(isinstance(q["kind"], str) and q["kind"] and isinstance(q["quick"], bool) and q["cat"] for s in doc["sets"].values() for q in s), "each has a category, a kind, and quick said true or false")
    ok(all(any(q["quick"] for q in s) and not all(q["quick"] for q in s) for s in doc["sets"].values()), "some of each set are quick, not all")
    ok(all(q["kind"].startswith("make ") and q["kind"] != "make ?" for s in doc["sets"].values() for q in s if q["cat"] == "make"), "a thing made is named by what is made")
    ok(isinstance(doc.get("lantern"), str) and doc["lantern"][:2] == "1.", "the build's version is said")
    with open(os.path.join(ROOT, "package.json"), encoding="utf-8") as f:
        ok(json.load(f)["version"] == doc["lantern"], "and is the build's")
    Q = qf.load_questions(None, None)
    ok(len(Q["by_id"]) == len(ids), "the tool reads them through node by itself")

# ---- 5. the reviews' own cases
KEPT = {   # "<review>/<case>": why the tool's answer stands
    "1/no-summary-whole": "a file with every row and no summary (bench_headless.py's rows.json) is used, with a note beside it; the reviewer read "
                          "'its rows add up to its summary' as leaving it out, and the tool's own words now say which",
    "2/model-described-with-more-after-it": "a model's line in a form no Lantern writes (a third thing in the brackets): compare_runs.py's reading of the name "
                                            "makes it a model of its own, which is printed as a section of its own and so is seen",
    "3/t-log-line-zone": "a job log whose lines are stamped -03:00: GitHub's logs end in Z and compare_runs.py reads those; the file is left out and said, "
                         "and the tool's own words now say a log's times are GitHub's",
    "2/same-model-and-time-other-verdicts": "review 2 held the tool to its words then (one model and time is one run); review 3 showed a full run dropped for a "
                                            "quick run of the same instant. Two files of one instant with other verdicts are now two runs, and noted on the second",
    "2/verdict-written-as-text-and-no-summary": "the reviewer allowed either answer (two failures, or the file left out with a reason) and recorded the first; "
                                                "the tool leaves the file out and says two of its rows could not be read",
    # review 4 (the further quick sets, 2026-12-03)
    "4/w-alone-named": "the reviewer counted a question that is not scored (a puzzle asked of the model alone) as a question of the set; the tool leaves it out with a note, as it leaves it out of the quick run, and its words now say so",
    "4/w-alone-only": "the reviewer counted a question that is not scored (a puzzle asked of the model alone) as a question of the set; the tool leaves it out with a note, as it leaves it out of the quick run, and its words now say so",
    "4/w-everything-else": "the reviewer counted a question that is not scored (a puzzle asked of the model alone) as a question of the set; the tool leaves it out with a note, as it leaves it out of the quick run, and its words now say so",
    "4/w-alone-failed": "the reviewer counted a question that is not scored (a puzzle asked of the model alone) as a question of the set; the tool leaves it out with a note, as it leaves it out of the quick run, and its words now say so",
    "4/w-quick-run-beside": "the reviewer read a kept quick run's times into a question's median; the tool reads times from whole full runs only, as for every other figure, and its words now say so",
    "4/f-a-list": "the reviewer guessed exit 0 for quick sets in a form that cannot be read (the words then said nothing); the tool refuses them whole with the reason, exit 2, and its words now say so",
    "4/f-a-word": "the reviewer guessed exit 0 for quick sets in a form that cannot be read (the words then said nothing); the tool refuses them whole with the reason, exit 2, and its words now say so",
    "4/f-set-is-list": "the reviewer guessed exit 0 for quick sets in a form that cannot be read (the words then said nothing); the tool refuses them whole with the reason, exit 2, and its words now say so",
    "4/f-ids-are-a-word": "the reviewer guessed exit 0 for quick sets in a form that cannot be read (the words then said nothing); the tool refuses them whole with the reason, exit 2, and its words now say so",
    "4/f-ids-are-an-object": "the reviewer guessed exit 0 for quick sets in a form that cannot be read (the words then said nothing); the tool refuses them whole with the reason, exit 2, and its words now say so",
    "4/f-id-is-a-number": "the reviewer guessed exit 0 for quick sets in a form that cannot be read (the words then said nothing); the tool refuses them whole with the reason, exit 2, and its words now say so",
    "4/f-ids-null": "the reviewer guessed exit 0 for quick sets in a form that cannot be read (the words then said nothing); the tool refuses them whole with the reason, exit 2, and its words now say so",
    # review 5 (the further quick sets after the mends for review 4, 2026-12-03)
    "5/e-quick-puzzle": "the reviewer wanted a note for a puzzle marked quick that is not in quick set 1; quick set 1 is the scored questions marked quick, as everywhere in this tool, and its words now say so",
}


def replay(review):
    d = os.path.join(ROOT, "tests", "fixtures", "quick_vs_full_review%d" % review)
    with open(os.path.join(d, "cases.json"), encoding="utf-8") as f:
        cases = json.load(f)
    agree = kept_n = 0
    for c in cases:
        key = "%d/%s" % (review, c["name"])
        args = ["--questions", c["questions"]] + list(c.get("args", []))
        code, out, err = run(c["files"], args, as_json=not c.get("text"), cwd=d)
        got = check_case(c, code, out, err)
        if key in KEPT:
            kept_n += 1
            ok(got is not None, "%s is kept (%s) and now agrees: take it out of KEPT" % (key, KEPT[key]))
        else:
            agree += 1 if got is None else 0
            ok(got is None, "review %d, %s: %s" % (review, c["name"], got))
    return len(cases), agree, kept_n


def dig(obj, path):
    for k in path:
        obj = obj[int(k)] if isinstance(obj, list) else obj[k]
    return obj


def check_case(c, code, out, err):
    """None when the tool agrees with what the reviewer worked out; else what differs."""
    if "Traceback" in out + err:
        return "a traceback"
    if code != c.get("exit", 0):
        return "exit %d, expected %d (%s)" % (code, c.get("exit", 0), out.strip()[:160])
    for want in c.get("says", []):
        if want not in out:
            return "does not say: %s" % want
    for nope in c.get("does_not_say", []):
        if nope in out:
            return "says: %s" % nope
    if c.get("expect"):
        try:
            res = json.loads(out)
        except ValueError:
            return "not JSON"
        for path, want in c["expect"]:
            try:
                got = dig(res, path)
            except (KeyError, IndexError, TypeError, ValueError):
                return "%s is not there" % "/".join(str(p) for p in path)
            if not same(got, want):
                return "%s is %r, expected %r" % ("/".join(str(p) for p in path), got, want)
    for path, n in c.get("count", []):          # (review 5) how many items a list holds
        try:
            got = dig(json.loads(out), path)
        except (KeyError, IndexError, TypeError, ValueError):
            return "%s is not there" % "/".join(str(p) for p in path)
        if not isinstance(got, list) or len(got) != n:
            return "%s holds %r, expected %d items" % ("/".join(str(p) for p in path), got, n)
    return None


def same(got, want):
    """What the reviewer worked out is there as worked out. A key the tool has gained since (a mend adds one) is no
    disagreement: an object is held to the keys the reviewer gave, a list to its length and each item, a number to 1e-6."""
    if isinstance(want, dict):
        return isinstance(got, dict) and all(k in got and same(got[k], v) for k, v in want.items())
    if isinstance(want, list):
        return isinstance(got, list) and len(got) == len(want) and all(same(g, w) for g, w in zip(got, want))
    if isinstance(want, float) and isinstance(got, (int, float)) and not isinstance(got, bool):
        return abs(got - want) <= 1e-6 * max(1.0, abs(want))
    return got == want and type(got) == type(want) or (isinstance(got, (int, float)) and isinstance(want, (int, float)) and not isinstance(got, bool) and not isinstance(want, bool) and got == want)


for d in sorted(glob.glob(os.path.join(ROOT, "tests", "fixtures", "quick_vs_full_review*"))):
    n = int(d.rsplit("review", 1)[1])
    total, agree, kept_n = replay(n)
    print("review %d: %d cases, %d agree, %d kept" % (n, total, agree, kept_n))

print("%d checks, %d failed" % (done[0], len(bad)))
if bad:
    sys.exit(1)
print("ALL QUICK VS FULL CHECKS PASS")
