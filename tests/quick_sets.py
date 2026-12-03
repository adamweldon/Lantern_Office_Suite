#!/usr/bin/env python3
"""quick_sets.py (tests) -- the further quick sets in tools/quick_vs_full.py: each quick set the build names, held
against the kept full runs of its bench set.

1. Small runs made here, with every figure worked by hand (the comments carry the working): the questions and
   kinds of each quick set, the time over them, in how many runs with a failure a question of it failed and how
   many failed rows were on it; the quick sets of a bench set together, and the kinds they leave without a
   question; all of them over every run; the names left out (no such question, another set's, twice, not scored)
   and the question in two sets, each with its note.
2. Questions that name no further set: the section is not there, and every other figure is as it was. Quick sets
   in a form the tool cannot read are refused with the reason.
3. The 35B's kept runs (the files tests/quick_vs_full.py names, one by one), with the questions and the quick sets
   as the build had them when the sets were chosen (tests/fixtures/quick_sets/questions_1.24.46.json): the figures
   the measure lane's list gives.
4. Today's build: the tool reads its quick sets through node, and they are the fixture's (a change of the sets is
   then seen here, and the fixture and the list's figures are made again on purpose).

The cases of the reviewers who did not write it are replayed by tests/quick_vs_full.py
(tests/fixtures/quick_vs_full_review4 on).

Ends: ALL QUICK SETS TOOL CHECKS PASS
"""
import json, os, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOL = os.path.join(ROOT, "tools", "quick_vs_full.py")
FIX = os.path.join(ROOT, "tests", "fixtures", "quick_sets")

bad, done = [], [0]


def ok(cond, what):
    done[0] += 1
    if not cond:
        bad.append(what)
        print("FAIL: " + what)


def run(paths, args=(), as_json=True, cwd=None):
    p = subprocess.run([sys.executable, TOOL] + (["--json"] if as_json else []) + list(args) + list(paths), capture_output=True, timeout=600, cwd=cwd)
    return p.returncode, p.stdout.decode("utf-8", "replace"), p.stderr.decode("utf-8", "replace")


# ---- 1. small runs made here
FILL = ["f%02d" % i for i in range(70)]         # seventy plain questions, so that a run is long enough to be a full one
def q(i, cat, kind, quick=False):
    return {"id": i, "cat": cat, "kind": kind, "quick": quick}
QA = [q("t1", "tool", "tool", True), q("t2", "tool", "tool"), q("m1", "multi", "multi", True), q("n1", "need", "need"),
      q("d1", "make", "make drawing"), q("d2", "make", "make drawing"), q("c1", "chat", "chat"), q("r1-alone", "alone", "alone")] + [q(i, "fill", "fill") for i in FILL]
QB = [q("t1-b", "tool", "tool", True), q("n1-b", "need", "need"), q("d1-b", "make", "make drawing")] + [q(i + "-b", "fill", "fill") for i in FILL]
SETS = {"a": {"2": ["n1", "d1", "zz-gone", "t1-b", "d1", "r1-alone"], "3": ["d2", "t2", "d1"]}, "b": {"2": ["n1-b"]}}
QS = {"lantern": "9.9.9", "sets": {"a": QA, "b": QB}, "quick_sets": SETS}
CATS = dict((x["id"], x["cat"]) for s in (QA, QB) for x in s)
MODEL = "the Lantern server on this computer (Qwen3.5-35B-A3B-UD-IQ4_XS, sees images)"


def kept(version, when, failed, ids, sett="a", ms=None, summary=True):
    rows = []
    for i in ids:
        r = {"id": i, "cat": CATS[i], "pass": i not in failed, "reply": "=1"}
        if ms and i in ms:
            r["ms"] = ms[i]
        rows.append(r)
    scored = [r for r in rows if r["cat"] != "alone"]
    doc = {"bench": "Lantern Bench v3", "set": sett, "when": when, "lantern": version, "model": MODEL, "quick": False, "prompt": "full", "rows": rows}
    if summary:
        doc["summary"] = {"n": len(scored), "pass": len([r for r in scored if r["pass"]])}
    return doc


A, B = [x["id"] for x in QA], [x["id"] for x in QB]
tmp = tempfile.mkdtemp(prefix="quick_sets_")
try:
    def put(name, doc):
        p = os.path.join(tmp, name)
        with open(p, "w", encoding="utf-8") as f:
            json.dump(doc, f)
        return p
    qfile = put("questions.json", QS)
    files = [
        # set A. R1: a question of quick sets 1 and 2 failed, and one of none
        put("lantern-bench-01.json", kept("1.0.0", "2026-01-01T00:00:00.000Z", {"n1", "t1", "f01"}, A, ms={"n1": 30000, "d1": 60000, "d2": 120000, "t2": 6000, "t1": 12000, "m1": 18000})),
        # R2: a question of quick set 3 only
        put("lantern-bench-02.json", kept("1.0.1", "2026-01-02T00:00:00.000Z", {"d2"}, A, ms={"n1": 90000, "d1": 60000})),
        # R3: a failure no quick set has a question for
        put("lantern-bench-03.json", kept("1.0.2", "2026-01-03T00:00:00.000Z", {"f02"}, A)),
        # R4: nothing failed
        put("lantern-bench-04.json", kept("1.0.3", "2026-01-04T00:00:00.000Z", set(), A)),
        # R5: the failed rows only of a fifth run: d1 (quick sets 2 and 3) and m1 (quick set 1)
        put("bench_run_05_failed.json", dict(kept("1.0.4", "2026-01-05T00:00:00.000Z", {"d1", "m1"}, ["d1", "m1"], summary=False), summary={"n": 77, "pass": 75})),
        # set B. R6: a failure no quick set of B has a question for. R7: one of each of B's two quick sets
        put("lantern-bench-06.json", kept("1.0.5", "2026-01-06T00:00:00.000Z", {"d1-b"}, B, sett="b")),
        put("lantern-bench-07.json", kept("1.0.6", "2026-01-07T00:00:00.000Z", {"n1-b", "t1-b"}, B, sett="b")),
    ]
    before = dict((f, open(f, "rb").read()) for f in files)
    code, out, err = run(files, ["--questions", qfile, "--model", "35B"])
    ok(code == 0 and not err.strip(), "the small runs are read (exit %d, %s)" % (code, err.strip()[:300]))
    res = json.loads(out) if code == 0 else {"models": [{}]}
    m = res["models"][0]
    ok(len(m.get("full_runs", [])) == 7 and (m.get("runs_with_a_failure"), m.get("of_them_a_quick_question_failed")) == (6, 3), "seven full runs, six with a failure; a quick question failed in three (R1, R5, R7)")
    qs = m.get("quick_sets") or {"sets": [], "together": [], "all": {}, "notes": []}
    by = dict(((x["set"], x["quick_set"]), x) for x in qs["sets"])
    ok(sorted(by) == [("a", "1"), ("a", "2"), ("a", "3"), ("b", "1"), ("b", "2")], "five quick sets: 1, 2, 3 of set A and 1, 2 of set B (%s)" % sorted(by))

    def has(key, **want):
        x = by.get(key, {})
        diff = dict((k, x.get(k)) for k, v in want.items() if x.get(k) != v)
        ok(not diff, "set %s quick set %s: %s (differs: %s)" % (key[0].upper(), key[1], want, diff))
    # A1 = t1, m1: tool and multi. t1 timed once (12 s), m1 once (18 s): 30 s = 0.5 minutes. Runs of set A: 5, four with a failure
    # (R1, R2, R3, R5). t1 failed in R1, m1 in R5: seen in 2, two failed rows.
    has(("a", "1"), ids=["t1", "m1"], questions=2, kinds=2, timed=2, median_minutes=0.5, full_runs=5, runs_with_a_failure=4, of_them_seen=2, failures_on_it=2)
    # A2 = n1, d1 (zz-gone, t1-b, the second d1 and r1-alone left out): need and make drawing. n1 30 and 90 s: median 60; d1 60 and
    # 60: 60. 120 s = 2.0 minutes. n1 failed in R1, d1 in R5.
    has(("a", "2"), ids=["n1", "d1"], questions=2, kinds=2, timed=2, median_minutes=2.0, full_runs=5, runs_with_a_failure=4, of_them_seen=2, failures_on_it=2)
    # A3 = d2, t2, d1: make drawing and tool. 120 + 6 + 60 = 186 s = 3.1 minutes. d2 failed in R2, d1 in R5.
    has(("a", "3"), ids=["d2", "t2", "d1"], questions=3, kinds=2, timed=3, median_minutes=3.1, full_runs=5, runs_with_a_failure=4, of_them_seen=2, failures_on_it=2)
    # B1 = t1-b, B2 = n1-b: never timed. Runs of set B: 2, both with a failure; both failed in R7 only.
    has(("b", "1"), ids=["t1-b"], questions=1, kinds=1, timed=0, median_minutes=None, full_runs=2, runs_with_a_failure=2, of_them_seen=1, failures_on_it=1)
    has(("b", "2"), ids=["n1-b"], questions=1, kinds=1, timed=0, median_minutes=None, full_runs=2, runs_with_a_failure=2, of_them_seen=1, failures_on_it=1)
    tg = dict((x["set"], x) for x in qs["together"])
    # A together: t1 m1 n1 d1 d2 t2 = 6 questions (d1 once) of tool, multi, need, make drawing; set A scores six kinds, so chat and
    # fill have none. Seen in R1, R2, R5 = 3 of 4; failed rows: n1 t1 (R1), d2 (R2), d1 m1 (R5) = 5.
    a = tg.get("a", {})
    ok((a.get("quick_sets"), a.get("questions"), a.get("kinds"), a.get("scored_kinds"), a.get("kinds_without")) == (["1", "2", "3"], 6, 4, 6, ["chat", "fill"]), "set A together: 6 questions of 4 of 6 kinds; none for chat and fill (%s)" % a)
    ok((a.get("runs_with_a_failure"), a.get("of_them_seen"), a.get("failures_on_them")) == (4, 3, 5), "set A together: seen in 3 of 4, five failed rows")
    # B together: 2 questions of tool and need; B scores tool, need, make drawing, fill. Seen in R7 = 1 of 2; two failed rows.
    b = tg.get("b", {})
    ok((b.get("quick_sets"), b.get("questions"), b.get("kinds"), b.get("scored_kinds"), b.get("kinds_without")) == (["1", "2"], 2, 2, 4, ["make drawing", "fill"]), "set B together: 2 questions of 2 of 4 kinds (%s)" % b)
    ok((b.get("runs_with_a_failure"), b.get("of_them_seen"), b.get("failures_on_them")) == (2, 1, 2), "set B together: seen in 1 of 2, two failed rows")
    # all: 8 questions; 7 runs, 6 with a failure; seen in R1, R2, R5, R7 = 4; 5 + 2 = 7 failed rows (of 10: f01, f02 and d1-b beside)
    ok(qs["all"] == {"questions": 8, "full_runs": 7, "runs_with_a_failure": 6, "of_them_seen": 4, "failures_on_them": 7} and m.get("failures") == 10, "all together: 8 questions, seen in 4 of 6, 7 of the 10 failed rows (%s)" % qs["all"])
    notes = qs["notes"]
    ok(len(notes) == 5 and "zz-gone" in notes[0] and "not a question" in notes[0] and "t1-b" in notes[1] and "set B" in notes[1] and "d1 twice" in notes[2] and
       "r1-alone" in notes[3] and "not scored" in notes[3] and notes[4].startswith("d1 is in quick sets 2 and 3 of set A"), "the five notes, each naming what it is about (%s)" % notes)
    code, text, err = run(files, ["--questions", qfile, "--model", "35B"], as_json=False)
    ok(code == 0 and "THE FURTHER QUICK SETS" in text, "the report has the section")
    lines = [l for l in text.split("\n") if l.startswith("  set A quick set 3")]
    ok(len(lines) == 1 and " 3 questions of  2 kinds" in lines[0] and "3.1 minutes" in lines[0] and "failed in  2 of  4 runs; 2 failed rows on it" in lines[0], "its line for quick set 3 of set A (%s)" % lines)
    ok("set A, quick sets 1, 2, 3 together: 6 questions of 4 of the set's 6 scored kinds" in text and "3 of the 4 runs of set A that had a failure; 5 failed rows on them. No question for: chat, fill." in text, "its line for set A together")
    ok("a question of them failed in 4 of the 6 full runs that had a" in text and "(the quick run alone: 3); 7 of the 10 failed rows were on them." in text, "its line for all together")
    ok("never timed" in [l for l in text.split("\n") if l.startswith("  set B quick set 2")][0], "a set nobody timed says so")
    ok("flattered" in text, "and it says that a set chosen from these runs is flattered by its count")
    ok(text.count("  note: quick set 2 of set A names") == 4, "the notes are printed")

    # ---- 2. no further set named; and forms that cannot be read
    plain = dict(QS)
    del plain["quick_sets"]
    code, out2, err = run(files, ["--questions", put("plain.json", plain), "--model", "35B"])
    r2 = json.loads(out2)["models"][0] if code == 0 else {}
    ok(code == 0 and r2.get("quick_sets", 0) is None, "questions that name no further set: none is counted")
    ok(dict((k, v) for k, v in r2.items() if k != "quick_sets") == dict((k, v) for k, v in m.items() if k != "quick_sets"), "and every other figure is the same with and without them")
    code, text2, err = run(files, ["--questions", os.path.join(tmp, "plain.json"), "--model", "35B"], as_json=False)
    ok(code == 0 and "FURTHER QUICK SETS" not in text2 and "DID THE QUICK QUESTIONS SEE" in text2, "the report has no such section then")
    code, out3, err = run(files, ["--questions", put("empty.json", dict(plain, quick_sets={"a": {}, "b": {}})), "--model", "35B"])
    ok(code == 0 and json.loads(out3)["models"][0]["quick_sets"] is None, "nor when the sets are there and empty")
    for name, sets, word in (("a list", ["n1"], "form"), ("a set's sets as a list", {"a": ["n1"]}, "by name"),
                             ("ids that are not a list", {"a": {"2": "n1"}}, "not a list"), ("an id that is a number", {"a": {"2": ["n1", 7]}}, "not a list")):
        code, outx, err = run(files, ["--questions", put("bad.json", dict(plain, quick_sets=sets)), "--model", "35B"])
        ok(code == 2 and outx.startswith("Nothing to say") and word in outx, "%s is refused with the reason (exit %d: %s)" % (name, code, outx.strip()[:160]))
    # (review 1) a further set named 1, and sets for a bench set the bench does not have: left out, each with its note; a bench
    # set given as null names none; the sets come in the order they are named, not sorted; and a kind is scored set by set
    code, out4, err = run(files, ["--questions", put("odd.json", dict(plain, quick_sets={"a": {"3": ["d2"], "1": ["n1"], "2": ["n1"]}, "b": None, "c": {"2": ["n1"]}})), "--model", "35B"])
    q4 = json.loads(out4)["models"][0]["quick_sets"] if code == 0 else {"sets": [], "notes": [], "together": []}
    ok([(x["set"], x["quick_set"]) for x in q4["sets"]] == [("a", "1"), ("a", "3"), ("a", "2"), ("b", "1")], "quick set 1 first, then as named; none named 1, none for set C, none for a null (%s)" % [(x["set"], x["quick_set"]) for x in q4["sets"]])
    ok(len(q4["notes"]) == 2 and "set C" in q4["notes"][0] and "does not have" in q4["notes"][0] and "named '1'" in q4["notes"][1], "and the two notes (%s)" % q4["notes"])
    mixed = dict(plain, sets={"a": QA, "b": [q("t1-b", "tool", "tool", True), q("n1-b", "alone", "need"), q("d1-b", "make", "make drawing"), q("n2-b", "chat", "chat")] + QB[3:]}, quick_sets={"b": {"2": ["d1-b"]}})
    code, out5, err = run(files, ["--questions", put("mixed.json", mixed), "--model", "35B"])
    t5 = [x for x in json.loads(out5)["models"][0]["quick_sets"]["together"] if x["set"] == "b"][0] if code == 0 else {}
    # set B here scores tool, make drawing, chat and fill (its need question is not scored, though set A's is): 4 kinds, in its own order
    ok((t5.get("scored_kinds"), t5.get("kinds_without")) == (4, ["chat", "fill"]), "a kind is scored in a bench set when that set scores a question of it (%s)" % t5)
    ok(all(open(f, "rb").read() == b for f, b in before.items()), "the files are as they were")
finally:
    shutil.rmtree(tmp, ignore_errors=True)

# ---- 3. the 35B's kept runs, with the questions and the quick sets as 1.24.46 had them when the sets were chosen
RUNS = ["train/runs/lantern-bench-%s.json" % t for t in (
    "202610262204 202610270001 202610271339 202610271749 202610272239 202610281529 202610281712 202610281841 202610282321 202610301224 "
    "202610301708 202610301904 202611101618 202611121449 202611121925 202611131338 202611131833 202611140006 202611161358 202611161935 "
    "202611161952 202611171612 202611171948 202611242013").split()]
RUNS += ["tests/fixtures/bench_run_%s.json" % t for t in (
    "1180_35b 1190_35b 1240_35b 1244_35b 1245_35b 1246_35b 1246_35b_library 1248_35b_library 1249_35b_library 1251_35b_library 1253_35b_library "
    "1254_35b_library 1255_35b_library 1256_35b_setb 1257_35b_setb 1258_35b_setb 1261_35b_setb 1262_35b_setb 1263_35b_setb 1.24.36_35b_setb "
    "1244_35b_sums 1252_35b_code 1252_35b_code_final").split()]
QFIX = os.path.join(FIX, "questions_1.24.46.json")
code, out, err = run(RUNS, ["--questions", QFIX, "--model", "35B"], cwd=ROOT)
ok(code == 0, "the 35B's kept runs are read (exit %d %s)" % (code, err.strip()[:200]))
if code == 0:
    m = json.loads(out)["models"][0]
    qs = m["quick_sets"]
    ok((len(m["full_runs"]), m["runs_with_a_failure"], m["of_them_a_quick_question_failed"], m["failures"]) == (27, 25, 7, 130), "27 full runs, 25 with a failure, a quick question in 7, 130 failed rows: as before")
    got = [(x["set"], x["quick_set"], x["questions"], x["kinds"], x["timed"], x["median_minutes"], x["runs_with_a_failure"], x["of_them_seen"], x["failures_on_it"]) for x in qs["sets"]]
    want = [("a", "1", 19, 11, 19, 12.7, 19, 5, 7), ("a", "2", 15, 12, 12, 11.7, 19, 16, 34), ("a", "3", 16, 14, 12, 11.9, 19, 13, 26),
            ("b", "1", 19, 11, 19, 12.7, 6, 2, 2), ("b", "2", 16, 12, 13, 11.3, 6, 6, 21), ("b", "3", 18, 14, 15, 11.8, 6, 5, 27)]
    ok(got == want, "each quick set: its questions, kinds, timed questions, minutes, and the runs it was seen in (%s)" % got)
    ok(all(x["median_minutes"] <= 13.0 for x in qs["sets"]), "no quick set's timed questions take the 35B more than 13 minutes")
    tg = [(x["set"], x["questions"], x["kinds"], x["scored_kinds"], x["kinds_without"], x["runs_with_a_failure"], x["of_them_seen"], x["failures_on_them"]) for x in qs["together"]]
    ok(tg == [("a", 50, 28, 28, [], 19, 16, 67), ("b", 53, 28, 28, [], 6, 6, 50)], "together: every one of the 28 scored kinds in each set; seen in 16 of 19 and 6 of 6 (%s)" % tg)
    ok(qs["all"] == {"questions": 103, "full_runs": 27, "runs_with_a_failure": 25, "of_them_seen": 22, "failures_on_them": 117}, "all together: seen in 22 of the 25, 117 of the 130 failed rows (%s)" % qs["all"])
    ok(qs["notes"] == [], "no name left out, no question in two sets")
    # the further sets by themselves, without the quick run: what running 2 and 3 adds
    added = set(i for x in qs["sets"] if x["quick_set"] != "1" for i in x["ids"])
    seen = len([r for r in m["full_runs"] if any(f["id"] in added for f in r["failed"])])
    ok(len(added) == 65 and seen == 22, "the 65 questions of the further sets: a question of them failed in 22 of the 25 (%d, %d)" % (len(added), seen))

# ---- 4. today's build
p = subprocess.run(["node", os.path.join(ROOT, "tools", "bench_questions.js")], capture_output=True, timeout=300)
ok(p.returncode == 0, "node tools/bench_questions.js runs (%s)" % p.stderr.decode("utf-8", "replace")[-200:])
if p.returncode == 0:
    now = json.loads(p.stdout.decode("utf-8"))
    with open(QFIX, encoding="utf-8") as f:
        then = json.load(f)
    ok(now.get("quick_sets") == then["quick_sets"], "the build's quick sets are the ones the figures were made with (if they were changed on purpose: make the fixture and the list's figures again)")
    ok(sorted(now["quick_sets"]) == ["a", "b"] and all(sorted(now["quick_sets"][s]) == ["2", "3"] for s in "ab"), "quick sets 2 and 3 for sets A and B")

print("%d checks, %d failed" % (done[0], len(bad)))
print("ALL QUICK SETS TOOL CHECKS PASS" if not bad else "QUICK SETS TOOL CHECKS FAILED")
sys.exit(0 if not bad else 1)
