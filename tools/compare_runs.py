#!/usr/bin/env python3
"""compare_runs.py -- what one model gained and lost between two runs of the bench, and whether that is more than chance.

    python3 tools/compare_runs.py <older log> <newer log>
    python3 tools/compare_runs.py --json <older> <newer>      # the same, as one JSON object
    python3 tools/compare_runs.py --other-model <a> <b>       # two models side by side (said in the output)

A file is a "Lantern Bench" job log (gh api repos/<owner>/<repo>/actions/jobs/<job id>/logs > job.log), or a run
kept as JSON (the AI tile's Save JSON, a file of train/runs, what train/log_to_runs.py writes, the rows.json that
bench_headless.py keeps: that one names no model and no processor, and the tool says so).

The rows of the two runs are paired by question. A question right in both runs, or wrong in both, says nothing
about what changed between them. What speaks is the questions that moved: GAINED (wrong in the older run, right in
the newer) and LOST (right, then wrong). If nothing but chance moved them, a question is as likely to move one
way as the other, so the split of the moved ones is a coin tossed once for each. The p printed is the exact
two-sided binomial p for that split (the sign test, McNemar's exact test): how often a fair coin, tossed
gained + lost times, comes out at least this uneven. 8 gained and 2 lost is p = 0.11: about one time in nine by
chance alone, not a finding. 9 and 1, 10 and 2, 6 and 0 are under 0.05.

What the p does not say:
  - which change did it. Two runs on different processors differ by the processor too (CLAUDE.md, "A run's
    replies follow the processor it gets"): the tool warns, and the split is then not the version's alone;
  - anything about the questions that are in one run only (a version that adds questions): they are counted
    apart and left out of the split;
  - that one comparison in twenty will show p under 0.05 with nothing changed. Six jobs compared at once will
    show one about one time in four.

A log from before 1.24.38 prints only its failed rows, and so does a fixture that keeps only the failed rows of a
run: their questions cannot be paired, and the tool says so and stops. It reads a file and changes nothing.

Tried by three reviewers who had not seen it written, each after the mends for the one before
(tests/fixtures/compare_runs_review1 to _review3: 568 cases of their own, replayed by tests/compare_runs.py).

Exit: 0 compared; 2 could not be compared (the reason is printed).
"""
import argparse, json, math, os, re, sys
from fractions import Fraction

STAMP = re.compile(r"^(?:[^\t]*\t[^\t]*\t)?\ufeff?\d{4}-\d\d-\d\dT[\d:.]+Z ")   # "gh run view --log" puts the job and the step before the time
ANSI = re.compile(r"\x1b\[[0-9;]*[A-Za-z]")
CUT = 700   # a failed reply is printed to this many characters (bench_headless.py --reply-chars); a made thing whole


class CannotCompare(Exception):
    pass


def binom_two_sided(gained, lost):
    """The exact two-sided binomial p for a split of gained + lost fair coin tosses: 1.0 for none moved."""
    n, k = gained + lost, min(gained, lost)
    if n == 0:
        return 1.0
    tail = sum(math.comb(n, i) for i in range(k + 1))
    return float(min(Fraction(1), Fraction(2 * tail, 2 ** n)))   # whole numbers to the end: 2 ** 1024 is no float


def model_name(said):
    """The model a run names, from the line AI.describe() wrote; None where the line names none.

    "the Lantern server on this computer (Qwen3.5-4B-Q4_K_M, sees images)" and "on this device: X (loads on first
    question)" name a model in different places, and "(the model is still loading)" or the server alone name none:
    two runs of two models both say those. "sees images" is the vision part beside the model, not another model."""
    s = (said or "").strip()
    m = re.match(r"the Lantern server on this computer(?:\s*\((.*)\))?$", s)
    if m:
        s = (m.group(1) or "").strip()
    else:
        m = re.match(r"on this device:\s*(.*?)(?:\s*\(loads on first question\))?$", s)
        if m:
            s = m.group(1).strip()
        elif re.match(r"server\s+\S+$", s):     # a server that is not the page's own: its address, not a model
            s = ""
    s = re.sub(r",\s*sees images$", "", s).strip()
    return s if s and s not in ("?", "the model is still loading", "no model loaded yet") else None


def _version(v):
    """1.24.10 as (1, 24, 10), to be compared as numbers; None where it is not numbers."""
    m = re.match(r"\d+(\.\d+)*", v) if isinstance(v, str) else None     # 1.24.45-wip is ordered as 1.24.45
    return tuple(int(x) for x in m.group(0).split(".")) if m else None


def _first(r):
    """The model's first reply to the question, as the file has it."""
    v = r.get("first") or r.get("reply") or ""
    return v if isinstance(v, str) else json.dumps(v, ensure_ascii=False, sort_keys=True)


def _add_row(run, r, passed, cuts=False):
    rid = r.get("id")
    if not isinstance(rid, str) or not rid:
        run["problems"].append("a row without an id was left out")
        return
    if r.get("cat") == "alone":          # the puzzles without Lantern's tools: not scored, not paired
        run["alone"] += 1
        return
    # a log prints a failed reply to 700 characters unless the row is a thing made; a kept JSON cuts nothing
    row = {"id": rid, "cat": r.get("cat") or "?", "pass": bool(passed), "why": str(r.get("why") or ""), "first": _first(r)}
    row["cut"] = bool(cuts and not passed and r.get("cat") != "make" and len(row["first"]) == CUT)
    if rid in run["rows"]:
        if run["rows"][rid]["pass"] != row["pass"]:
            run["contradicted"].add(rid)
        run["twice"].add(rid)
        return
    run["rows"][rid] = row


def _new_run(path):
    return {"source": path, "lantern": None, "model": None, "prompt": None, "processors": [], "set": None, "kind": None,
            "finished": None, "minutes": None, "said": None, "rows": {}, "alone": 0, "twice": set(), "contradicted": set(),
            "problems": [], "passed_block": False, "summaries": 0}


def read_log(path, text):
    run, mode = _new_run(path), None
    for line in text.replace("\r\n", "\n").replace("\r", "\n").split("\n"):   # a row is one line of JSON, a line end inside it an escape
        line = ANSI.sub("", STAMP.sub("", line)).lstrip("\ufeff").rstrip()
        if line.startswith("=== PASSED ROWS"):
            mode, run["passed_block"] = "pass", True
            continue
        if line.startswith("=== FAILED ROWS"):
            mode = "fail"
            continue
        if line.startswith("=== "):          # END ..., DRAWINGS: the drawings are the same rows again, not read
            mode = None
            continue
        if mode and line.lstrip().startswith("{"):
            try:
                r = json.loads(line.strip())
            except (ValueError, RecursionError):
                run["problems"].append("a row that is not whole JSON was left out (a cut line?)")
                continue
            if isinstance(r, dict):
                _add_row(run, r, mode == "pass", cuts=True)
            continue
        if mode:
            continue                          # anything else between the markers is not a header line
        if line.startswith("## Lantern Bench:"):
            run["summaries"] += 1
            continue
        m = re.match(r"Lantern ([\w.\-]+), model `(.*)`, (.+?) run, (finished|NOT finished.*?)\.?$", line)
        if m:
            run["lantern"], run["kind"], run["finished"] = m.group(1), m.group(3), m.group(4) == "finished"
            k = re.match(r"set ([A-Za-z]) (.+)$", run["kind"])      # "set B full run"; set A is not said
            if k:
                run["set"], run["kind"] = k.group(1).lower(), k.group(2)
            elif not run["set"]:
                run["set"] = "a"
            run["model"] = model_name(m.group(2))
            continue
        m = re.match(r"\*\*(\d+) of (\d+) scored questions passed.*?\*\* in ([\d.]+) minutes", line)
        if m:
            run["said"], run["minutes"] = (int(m.group(1)), int(m.group(2))), float(m.group(3))
            continue
        m = re.match(r"Prompt: (\w+)", line)
        if m:
            run["prompt"] = m.group(1)
            continue
        m = re.match(r"Processor:\s*(?!\$)(\S.*)", line)
        if m and m.group(1).strip() not in run["processors"]:
            run["processors"].append(m.group(1).strip())
            continue
        m = re.search(r"bench_headless\.py\b.*--set (a|b)\b", line)
        if m and "$" not in line:
            run["set"] = m.group(1)
    return run


def read_json(path, doc):
    if isinstance(doc, list) and any(isinstance(r, dict) and "id" in r and isinstance(r.get("pass"), bool) for r in doc):
        doc = {"rows": doc}             # bench-out/rows.json: the rows alone (what is no row in it is left out, and said)
    if isinstance(doc, dict) and "rows" not in doc and isinstance(doc.get("passed"), list):
        doc = dict(doc, rows=[])        # a fixture of a run where nothing failed
    if not isinstance(doc, dict) or not isinstance(doc.get("rows"), list):
        raise CannotCompare("%s is JSON but not a kept run (it has no list of rows)" % path)
    run = _new_run(path)
    run["lantern"], run["prompt"], run["set"] = doc.get("lantern"), doc.get("prompt"), doc.get("set")
    model = doc.get("model")
    if isinstance(model, dict):
        model = model.get("name") or model.get("id") or json.dumps(model, sort_keys=True)
    if isinstance(model, str):
        run["model"] = model_name(model)
    proc = doc.get("processor")
    if isinstance(proc, str) and proc.strip():
        run["processors"].append(proc.strip())
    if isinstance(doc.get("seconds"), (int, float)) and not isinstance(doc.get("seconds"), bool) and math.isfinite(doc["seconds"]):
        run["minutes"] = doc["seconds"] / 60.0
    if isinstance(doc.get("quick"), bool):
        # "quick": false is said of a run of chosen questions too, so it says "not quick" and does not say "full"
        run["kind"] = "quick" if doc["quick"] else "not quick"
    run["passed_block"] = True
    # what train/log_to_runs.py wrote holds a log's rows, failed replies cut as the log cut them
    cuts = doc.get("bench") == "lantern" and isinstance(doc.get("source"), str)
    verdicts = 0
    for r in doc["rows"]:
        if not isinstance(r, dict):
            run["problems"].append("a row that is not an object was left out")
            continue
        if not isinstance(r.get("pass"), bool):
            run["problems"].append("a row with no true or false for pass was left out (%s)" % r.get("id"))
            continue
        verdicts += 1
        _add_row(run, r, r["pass"], cuts=cuts)
    if doc["rows"] and not verdicts and not isinstance(doc.get("passed"), list):
        raise CannotCompare("%s holds only failed rows, or rows that do not say pass or fail (a fixture of a run's failed rows): which "
                            "questions passed is not known, so its rows cannot be paired" % path)
    # a fixture of a run (tests/fixtures/bench_run_*.json) keeps the rows that passed in a list of their own
    for r in doc["passed"] if isinstance(doc.get("passed"), list) else []:
        if isinstance(r, str) and r:
            r = {"id": r}               # the passed questions kept by name alone
        if isinstance(r, dict) and r.get("pass") is not False:
            _add_row(run, r, True)
    sm = doc.get("summary")
    if isinstance(sm, dict) and all(isinstance(sm.get(k), int) and not isinstance(sm.get(k), bool) for k in ("n", "pass")):
        run["said"] = (sm["pass"], sm["n"])
        if sm["pass"] > 0 and run["rows"] and not any(r["pass"] for r in run["rows"].values()):
            raise CannotCompare("%s holds only failed rows (its summary says %d of %d passed, and none of them is in it): which "
                                "questions passed is not known, so its rows cannot be paired" % (path, sm["pass"], sm["n"]))
    elif run["rows"] and not any(r["pass"] for r in run["rows"].values()):
        # bench_headless.py's failed.json, a fixture: with no summary to say that nothing passed, a file of failed rows
        # may be a run that failed everything or the failed rows of a run that did not. The second is not a whole run.
        run["problems"].append("EVERY ROW IN IT FAILED, and it has no summary to say that none passed. If it is the failed rows of a run "
                               "(a failed.json, a fixture), the questions that passed are missing: nothing can be lost from it, nothing "
                               "gained into it, and the split below is one-sided and no finding")
    return run


def read_run(path):
    try:
        with open(path, "rb") as f:
            raw = f.read()
    except (IOError, OSError) as e:
        raise CannotCompare("%s could not be read: %s" % (path, e.strerror or e))
    # Windows PowerShell 5 writes "gh api ... > job.log" as UTF-16 with a byte order mark
    if raw[:2] in (b"\xff\xfe", b"\xfe\xff"):
        text = raw.decode("utf-16", errors="replace")
    elif raw[:2] == b"\x1f\x8b":
        raise CannotCompare("%s is a gzip file: unpack it first" % path)
    else:
        text = raw.decode("utf-8", errors="replace")
    text = text.lstrip("\ufeff")
    head = text.lstrip(" \t\r\n")
    run = None
    if head.startswith("{") or head.startswith("["):
        try:
            doc = json.loads(text)
        except ValueError:
            doc = None                  # a log can begin with a brace too
        except RecursionError:
            raise CannotCompare("%s is JSON nested too deep to be a kept run" % path)
        if doc is not None:
            run = read_json(path, doc)
    if run is None:
        run = read_log(path, text)
        if run["summaries"] > 1:
            raise CannotCompare("%s holds %d runs (%d summaries): give a log of one job" % (path, run["summaries"], run["summaries"]))
        if not run["rows"] and not run["passed_block"]:
            raise CannotCompare("%s: no line in it begins === FAILED ROWS or === PASSED ROWS, so no rows of a bench run were found "
                                "(another file, or a log in a form this tool does not read)" % path)
        if not run["passed_block"]:
            raise CannotCompare("%s holds only failed rows (a log from before 1.24.38, or one cut short before its passed rows): "
                                "which questions it asked and passed is not in it, so its rows cannot be paired" % path)
    for rid in sorted(run["contradicted"]):
        run["rows"].pop(rid, None)
    if run["contradicted"]:
        run["problems"].append("%d question%s both passed and failed in this file and left out: %s"
                               % (len(run["contradicted"]), " is" if len(run["contradicted"]) == 1 else "s are", ", ".join(sorted(run["contradicted"]))))
    same = run["twice"] - run["contradicted"]
    if same:
        run["problems"].append("%d question%s written twice with the same verdict; counted once: %s"
                               % (len(same), " is" if len(same) == 1 else "s are", ", ".join(sorted(same))))
    if not run["rows"]:
        raise CannotCompare("%s has no scored rows in it" % path)
    n, p = len(run["rows"]), len([1 for r in run["rows"].values() if r["pass"]])
    run["counted"] = (p, n)
    if run["said"] and run["said"] != (p, n):
        run["problems"].append("its summary says %d of %d passed, its rows are %d of %d: the file may be cut short, or hold only some "
                               "of the run's rows (if it keeps the failed ones and few that passed, nothing can be lost from it "
                               "and the split below is one-sided)" % (run["said"][0], run["said"][1], p, n))
    if run["finished"] is False:
        run["problems"].append("the run did NOT finish: the questions it did not reach are missing, not failed")
    return run


def _same_first(a, b):
    """Whether the first reply is word for word the same in both runs, as far as both files print it."""
    x, y = a["first"], b["first"]
    if not x or not y:
        return False
    if x == y:
        return True
    # a failed reply is cut at 700 characters and a passed one printed whole: compare what both show
    short, long_ = (a, b) if len(x) < len(y) else (b, a)
    if short["cut"] and len(long_["first"]) > CUT:
        return x[:CUT] == y[:CUT]
    return False


def compare(old, new, other_model=False):
    warn = []
    if old["model"] and new["model"] and old["model"] != new["model"]:
        if not other_model:
            raise CannotCompare("the two runs are of different models (%s; %s): gained and lost between them is the models' "
                                "difference, not a change's. Say --other-model to compare them all the same" % (old["model"], new["model"]))
        warn.append("DIFFERENT MODELS: %s, then %s. Gained and lost here is the difference between the models." % (old["model"], new["model"]))
    elif not old["model"] or not new["model"]:
        warn.append("The model is not named in %s: check by hand that both runs are of one model." % ("either file" if not old["model"] and not new["model"] else old["source"] if not old["model"] else new["source"]))
    vo, vn = _version(old["lantern"]), _version(new["lantern"])
    if vo and vn and vo > vn:
        warn.append("WRONG WAY ROUND? The file given as older is Lantern %s and the one given as newer is %s: gained and lost below "
                    "are from %s to %s." % (old["lantern"], new["lantern"], old["lantern"], new["lantern"]))
    po, pn = old["processors"], new["processors"]
    if not po or not pn:
        warn.append("The processor is not named in %s: the runs may be on different processors." % ("either file" if not po and not pn else old["source"] if not po else new["source"]))
    elif set(po) != set(pn):
        warn.append("DIFFERENT PROCESSORS: %s, then %s. A run's replies follow the processor it gets, so the split below may be "
                    "the processor's and not the version's. Compare with a run on the same processor before calling it a finding." % (" / ".join(po), " / ".join(pn)))
    for run in (old, new):
        if len(run["processors"]) > 1:
            warn.append("%s names more than one processor (%s): which one the run was on is not known." % (run["source"], " / ".join(run["processors"])))
    if old["prompt"] and new["prompt"] and old["prompt"] != new["prompt"]:
        warn.append("DIFFERENT PROMPTS: %s, then %s. The two runs showed the model different instructions." % (old["prompt"], new["prompt"]))
    ko, kn = old["kind"], new["kind"]
    if ko and kn and ko != kn and not ("not quick" in (ko, kn) and "quick" not in (ko, kn)):
        warn.append("One is a %s run and the other a %s run: only the questions in both are paired." % (ko, kn))
    if old["set"] and new["set"] and old["set"] != new["set"]:
        warn.append("DIFFERENT SETS: set %s, then set %s." % (old["set"], new["set"]))
    for run in (old, new):
        for pb in run["problems"]:
            warn.append("%s: %s." % (run["source"], pb))
    ro, rn = old["rows"], new["rows"]
    both = sorted(set(ro) & set(rn))
    if not both:
        raise CannotCompare("the two runs have no question in common: nothing to pair")
    gained = [i for i in both if not ro[i]["pass"] and rn[i]["pass"]]
    lost = [i for i in both if ro[i]["pass"] and not rn[i]["pass"]]
    stay_fail = [i for i in both if not ro[i]["pass"] and not rn[i]["pass"]]
    stay_pass = [i for i in both if ro[i]["pass"] and rn[i]["pass"]]
    only_old, only_new = sorted(set(ro) - set(rn)), sorted(set(rn) - set(ro))

    def item(i, why_from):
        return {"id": i, "cat": rn[i]["cat"], "why": why_from[i]["why"], "same_first_reply": _same_first(ro[i], rn[i])}
    p = binom_two_sided(len(gained), len(lost))
    return {
        "older": _head(old), "newer": _head(new), "warnings": warn,
        "paired": len(both),
        "older_passed_of_paired": len(stay_pass) + len(lost), "newer_passed_of_paired": len(stay_pass) + len(gained),
        "gained": [item(i, ro) for i in gained], "lost": [item(i, rn) for i in lost],
        "failed_in_both": [item(i, rn) for i in stay_fail], "passed_in_both": len(stay_pass),
        "p": p, "under_0_05": p < 0.05,
        "only_in_older": {"count": len(only_old), "passed": len([i for i in only_old if ro[i]["pass"]]), "ids": only_old},
        "only_in_newer": {"count": len(only_new), "passed": len([i for i in only_new if rn[i]["pass"]]), "ids": only_new},
    }


def _head(run):
    return {"file": run["source"], "lantern": run["lantern"], "model": run["model"], "prompt": run["prompt"], "set": run["set"], "kind": None if run["kind"] == "not quick" else run["kind"],
            "processors": run["processors"], "minutes": run["minutes"], "passed": run["counted"][0], "scored": run["counted"][1]}


def _p_text(p):
    if p >= 0.995:
        return "1.0"
    if p < 1e-300:
        return "less than 1e-300"
    if abs(p - 0.05) < 0.005:
        return "%.4f" % p               # near 0.05, enough figures to show the side
    return "%.2f" % p if p >= 0.01 else "%.2g" % p


def _mins(m):
    return "minutes not said" if m is None else "%.0f minutes" % m


def report(c):
    out = []
    for name in ("older", "newer"):
        h = c[name]
        out.append("%s: Lantern %s, %s, prompt %s%s; %d of %d scored passed; %s; processor %s" % (
            name.upper(), h["lantern"] or "?", h["model"] or "model not named", h["prompt"] or "?", ", %s run" % h["kind"] if h["kind"] else "",
            h["passed"], h["scored"], _mins(h["minutes"]), " / ".join(h["processors"]) or "not named"))
        out.append("       %s" % h["file"])
    out.append("")
    for w in c["warnings"]:
        out.append("WARNING: " + w)
    if c["warnings"]:
        out.append("")
    out.append("Questions in both runs: %d. Passed: %d, then %d." % (c["paired"], c["older_passed_of_paired"], c["newer_passed_of_paired"]))
    for name, key in (("older", "only_in_older"), ("newer", "only_in_newer")):
        o = c[key]
        if o["count"]:
            out.append("Only in the %s run, left out of the split: %d (%d passed, %d failed)." % (name, o["count"], o["passed"], o["count"] - o["passed"]))
    g, l = len(c["gained"]), len(c["lost"])
    out.append("")
    out.append("GAINED %d, LOST %d: exact two-sided binomial p = %s" % (g, l, _p_text(c["p"])))
    if g + l == 0:
        out.append("No question moved.")
    elif c["under_0_05"]:
        out.append("Under 0.05: a split this uneven is not what chance alone usually gives (but one comparison in twenty")
        out.append("shows it with nothing changed; and see any warning above before calling it the version's).")
    else:
        out.append("NOT a finding: questions moving by chance alone give a split at least this uneven %s." % _chance(c["p"]))
    for title, key, whose in (("Gained", "gained", "why it failed before"), ("Lost", "lost", "why it fails now"), ("Failed in both", "failed_in_both", "why it fails now")):
        rows = c[key]
        if not rows:
            continue
        out.append("")
        out.append("%s (%d; %s):" % (title, len(rows), whose))
        for r in rows:
            out.append("  %-28s %-7s %s%s" % (r["id"], r["cat"], "[same first reply] " if r["same_first_reply"] else "", r["why"].replace("\n", " ")[:150]))
    marked = [k for k in ("gained", "lost", "failed_in_both") if any(r["same_first_reply"] for r in c[k])]
    if marked:
        out.append("")
        out.append("[same first reply]: the model wrote the same first reply in both runs, word for word as far as the logs")
        out.append("print it. Gained or lost with it, the change is in what Lantern did with the reply (its reading, what it")
        out.append("sent back, its grading), not in what the model first wrote. Failed in both with it: that row is about the")
        out.append("question, and is work.")
    out.append("")
    out.append("This compares what the two files hold. It does not say which change moved a question.")
    return "\n".join(out)


def _chance(p):
    if p >= 0.995:
        return "every time"
    if p >= 0.5:
        return "more often than not (p = %s)" % _p_text(p)
    return "about one time in %d" % max(2, int(round(1.0 / p)))


def main(argv=None):
    ap = argparse.ArgumentParser(description="What one model gained and lost between two runs of the bench, and whether that is more than chance.")
    ap.add_argument("older")
    ap.add_argument("newer")
    ap.add_argument("--json", action="store_true", help="print one JSON object instead of the report")
    ap.add_argument("--other-model", action="store_true", help="compare runs of two different models all the same")
    a = ap.parse_args(argv)
    try:
        c = compare(read_run(a.older), read_run(a.newer), a.other_model)
        code, text = 0, json.dumps(c, ensure_ascii=False, indent=1) if a.json else report(c)
    except CannotCompare as e:
        code, text = 2, "Cannot compare: %s." % str(e).rstrip(".")
    try:
        print(text)
        sys.stdout.flush()
    except (BrokenPipeError, AttributeError, ValueError, OSError):   # "... | head", a closed output
        try:
            sys.stdout = open(os.devnull, "w")
        except Exception:
            pass
    return code


if __name__ == "__main__":
    sys.exit(main())
