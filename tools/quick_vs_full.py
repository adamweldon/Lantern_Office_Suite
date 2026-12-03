#!/usr/bin/env python3
"""quick_vs_full.py -- does the bench's quick run stand for the full one? Read from runs that were kept.

    python3 tools/quick_vs_full.py --model 35B train/runs tests/fixtures
    python3 tools/quick_vs_full.py --json ...                 # the same, as one JSON object
    python3 tools/quick_vs_full.py --questions q.json ...     # the questions from a file (node tools/bench_questions.js > q.json)

A file or a folder is given (of a folder: every lantern-bench-*.json and bench_run_*.json in it, not the folders
under it). A file is a run kept as JSON (the AI tile's Save JSON, a file of train/runs, a fixture) or a job log.
A job log is named by itself: a folder is not searched for logs. A question written twice in one file with one
verdict is counted once; with two verdicts the file is left out.
--model takes part of a model's name (35B; 2B is not the 12B, and 8B not the 0.8B). Without it every model in the
files has a section of its own, by name.

The quick run asks the questions marked quick in the bench. A full run asked them too, among the others. So each
kept full run already holds what a quick run of that day would have seen: the rows of the quick questions. For
every full run of a model this prints what the whole run scored and what its quick questions scored, and then:

  - of the full runs in which something failed, in how many a quick question failed (a quick run that sees
    nothing where the full run saw something does not stand for it);
  - how often a quick question failed against how often another one did, and Fisher's exact p for that;
  - where two full runs one after the other differ by more than chance (the exact p of compare_runs.py under
    0.05), what the quick questions alone showed between them;
  - the kinds of question, and for each: how many the bench has, how many are quick, how often they failed.
    A kind with none in the quick run is named, with the question of it to add (the one that failed in the
    most kept runs; where none failed, the first);
  - the quick runs that were kept themselves, beside the full runs before and after them;
  - THE FURTHER QUICK SETS, when the build names any (Lantern.aiBenchQuickSets: quick sets 2, 3, ... of each
    bench set, other questions that stand beside the quick run; the quick run's own questions are quick set 1).
    For each quick set of each bench set (quick set 1, the SCORED questions marked quick, first; then the others in the order the build names
    them, their questions in the order it names them): how many questions it has and of how many kinds; how
    long this model took over them (the sum of each question's median time in the whole FULL runs that timed
    it, as everywhere here: a kept quick run's times are not read; and how many of them were timed); in how many of the kept full runs OF THAT BENCH SET that had a failure a question of it
    failed, and how many failed rows were on it. Then for the quick sets of a bench set together, and for all
    of both bench sets together (over every kept full run with a failure), the same; and the scored kinds of
    the bench set that no quick set has a question for (a kind is scored in a bench set when a question of
    that set has it and is scored; they are named in the order that set's questions come in).
    Left out of the counts, each with a note: a name that is not a question of today's bench, a question of
    the other bench set, an id written again in one quick set (counted once; a note for each time after the first), a question that is not scored (a
    puzzle asked of the model alone), a further set named exactly "1" (that is the quick run), and the sets of a bench
    set today's bench does not have (named as it was written: "A" is not "a"). An id that is text and no
    question's, the empty text too, is a name that is not a question. A question in two quick sets of one bench set is counted in each, once in
    "together", and noted. An empty set is a set of no questions.
    Quick sets in a form that cannot be read (not {"a": {"2": [ids]}}: a list where a name is wanted, an id
    that is not text) are refused whole, with the reason, and nothing is printed (exit 2); a bench set given
    as null names no set.

Which questions are quick is read from TODAY's build (src/lantern.inner.html, through tools/bench_questions.js):
the answer wanted is about the quick run as it is now. A question a run asked that today's bench no longer has is
counted with the others (not quick), and said.

Two kinds of kept run are used:
  WHOLE   every row is in the file, passed or failed: its rows add up to its summary (a file with no summary is
          used too, and that is noted beside it).
  FAILED  a fixture that keeps the failed rows only, or a job log from before 1.24.38 (which printed no passed
          rows), where the summary's count of failures is the count of the failed rows in it: what failed is
          known whole, so it counts for "did a quick question fail", but not for the rates and not for the
          pairs (what it asked and passed is not in it).
Anything else is left out, and the reason printed: a run of chosen questions (not quick, and under 60 scored
questions), a file whose rows do not add up, one with a row that cannot be read (no id, no
true or false for pass) unless the rest add up to its summary, one that did not finish. A run that holds
questions of two sets is counted whole as a run of the set it says (else the set most of its questions are of),
and that is noted.

The same run kept twice is counted once: the same model and time (and the same version, set, kind of run, count
of scored questions and failed questions: two files of one instant that differ in any of these are two runs,
and noted); or, for a file that says no time, another
file with the same model, version, verdicts and replies (two files that both say a time, and different times,
are two runs whatever they hold). Of the two the whole one is kept, and the one that says its time. A whole run
and a fixture of its failed rows where one says no time cannot be known for one run, and are counted as two.

Runs are put in the order they were made: a kept JSON says when, a job log by the time on its first line (the
first of its lines that carries one; GitHub's, which end in Z). Times are read as times, with their zone, and one
that names no zone as UTC; what is not a time is no time, and noted. If a run of a model says no
time, all of that model's are put in the order of their versions, and the pairs carry a warning. The pairs are
printed set by set. A run's set is the set its questions belong to in today's bench (a job log does not always say it). How
long a question took is read from the rows of whole runs, JSON or log, that time it.

What this does not say:
  - anything about a model whose runs are not among the files;
  - whether the quick run would have seen a failure it had no question for: it says only that it did not;
  - what a quick run asked by itself would have scored. A question asked in a full run and the same question
    asked in a quick run get the same prompt, but the same request does not always get the same reply
    (CLAUDE.md, "Evidence"). The kept quick runs are printed beside their neighbours for that reason.
The failures of one question in several runs are not independent, so Fisher's p here is a guide and no proof.

It reads files and changes nothing. Exit: 0 printed; 2 nothing could be read (the reason is printed).
"""
import argparse, datetime, json, math, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import compare_runs as CR   # the readers of a kept run and a job log, and the exact binomial p

MIN_ROWS = 60   # a run that is not quick and has fewer scored questions than this is a run of chosen questions


class Nothing(Exception):
    pass


def fisher_two_sided(a, b, c, d):
    """Fisher's exact two-sided p for the table [[a, b], [c, d]]: the tables no likelier than this one, summed."""
    n, r1, c1 = a + b + c + d, a + b, a + c
    if n == 0 or r1 == 0 or r1 == n or c1 == 0 or c1 == n:
        return 1.0
    den = math.comb(n, c1)

    def ways(x):
        return math.comb(r1, x) * math.comb(n - r1, c1 - x)
    lo, hi = max(0, c1 - (n - r1)), min(r1, c1)
    here = ways(a)
    tot = sum(w for w in (ways(x) for x in range(lo, hi + 1)) if w <= here)     # whole numbers: no rounding to argue with
    return min(1.0, tot / den)


def load_questions(path=None, src=None):
    """{"lantern", "sets": {"a": [{"id", "cat", "kind", "quick"}], ...}} from a file, or from the build through node."""
    if path:
        try:
            with open(path, "r", encoding="utf-8-sig") as f:
                doc = json.load(f)
        except (IOError, OSError, ValueError) as e:
            raise Nothing("the questions file %s could not be read: %s" % (path, e))
    else:
        cmd = ["node", os.path.join(HERE, "bench_questions.js")] + ([src] if src else [])
        try:
            p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=300)
        except (OSError, subprocess.TimeoutExpired) as e:
            raise Nothing("node tools/bench_questions.js could not be run (%s): give --questions <file>" % e)
        if p.returncode != 0:
            raise Nothing("node tools/bench_questions.js failed (run npm ci first?): %s" % p.stderr.decode("utf-8", "replace").strip()[-300:])
        try:
            doc = json.loads(p.stdout.decode("utf-8"))
        except ValueError:
            raise Nothing("node tools/bench_questions.js did not print JSON")
    if not isinstance(doc, dict) or not isinstance(doc.get("sets"), dict):
        raise Nothing("the questions are not in the form tools/bench_questions.js writes ({\"sets\": {\"a\": [...]}})")
    by_id, order = {}, []
    for s in sorted(doc["sets"]):
        qs = doc["sets"][s]
        if not isinstance(qs, list):
            raise Nothing("the questions of set %s are not a list" % s)
        for i, q in enumerate(qs):
            if not isinstance(q, dict) or not isinstance(q.get("id"), str) or not q["id"]:
                raise Nothing("a question of set %s has no id" % s)
            if q["id"] in by_id:
                raise Nothing("the question %s is in the questions twice" % q["id"])
            cat = q.get("cat") if isinstance(q.get("cat"), str) and q.get("cat") else "?"
            kind = q.get("kind") if isinstance(q.get("kind"), str) and q.get("kind") else cat
            by_id[q["id"]] = {"id": q["id"], "set": s, "at": i, "cat": cat, "kind": kind, "quick": q.get("quick") is True and cat != "alone"}   # a puzzle alone is not scored
            order.append(q["id"])
    if not by_id:
        raise Nothing("the questions hold no question")
    qsets, raw = {}, doc.get("quick_sets")
    if raw is not None:                     # the further quick sets the build names: {"a": {"2": [ids], "3": [ids]}, "b": {...}}
        if not isinstance(raw, dict):
            raise Nothing("the questions' quick_sets are not in the form tools/bench_questions.js writes ({\"a\": {\"2\": [ids]}})")
        for s in raw:
            if raw[s] is None:
                continue
            if not isinstance(raw[s], dict):
                raise Nothing("the quick sets of set %s are not given by name ({\"2\": [ids]})" % s)
            for n in raw[s]:
                ids = raw[s][n]
                if not isinstance(ids, list) or not all(isinstance(i, str) for i in ids):
                    raise Nothing("quick set %s of set %s is not a list of question ids" % (n, s))
                qsets.setdefault(s, {})[n] = list(ids)
    return {"lantern": doc.get("lantern"), "by_id": by_id, "order": order, "quick_sets": qsets}


def _text(path):
    try:
        with open(path, "rb") as f:
            raw = f.read()
    except (IOError, OSError):
        return None
    return raw.decode("utf-16" if raw[:2] in (b"\xff\xfe", b"\xfe\xff") else "utf-8", errors="replace").lstrip("\ufeff")


def _raw(text):
    """The JSON of a kept run, for what compare_runs does not keep (when it was run, each row's time); None for a log."""
    if text is None or not text.lstrip(" \t\r\n")[:1] in ("{", "["):
        return None
    try:
        doc = json.loads(text)
    except (ValueError, RecursionError):
        return None
    return doc if isinstance(doc, dict) else None


def _num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)


def _ms_of(rows, ms):
    for r in rows:
        if isinstance(r, dict) and isinstance(r.get("id"), str) and _num(r.get("ms")) and r["ms"] >= 0 and r["id"] not in ms:
            ms[r["id"]] = r["ms"]


WHEN = re.compile(r"^(?:[^\t]*\t[^\t]*\t)?\ufeff?(\d{4}-\d\d-\d\dT[\d:.]+Z) ")


def _log_extras(run, text):
    """What a job log holds beside its verdicts: when it began (its first line's time) and each row's time."""
    ms, mode = {}, None
    for line in text.replace("\r\n", "\n").replace("\r", "\n").split("\n"):
        m = WHEN.match(line)
        if m and not run["when"] and _at(m.group(1)) is not None:
            run["when"], run["at"] = m.group(1), _at(m.group(1))
        line = CR.ANSI.sub("", CR.STAMP.sub("", line)).lstrip("\ufeff").strip()
        if line.startswith("=== PASSED ROWS") or line.startswith("=== FAILED ROWS"):
            mode = True
        elif line.startswith("=== "):
            mode = None
        elif mode and line.startswith("{"):
            try:
                _ms_of([json.loads(line)], ms)
            except (ValueError, RecursionError):
                pass
    run["ms"] = ms


TIME = re.compile(r"^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)(?::(\d\d)(\.\d+)?)?\s*(Z|[+-]\d\d(?::?\d\d)?)?$", re.I)


def _at(when):
    """A time as seconds, so that 23:30+02:00 comes before 22:00Z; None for what is not a time. No zone is read as UTC."""
    m = TIME.match(when.strip()) if isinstance(when, str) else None
    if not m:
        return None
    try:
        t = datetime.datetime(int(m.group(1)), int(m.group(2)), int(m.group(3)), int(m.group(4)), int(m.group(5)), int(m.group(6) or 0), tzinfo=datetime.timezone.utc).timestamp()
    except (ValueError, OverflowError):
        return None
    t += float(m.group(7) or 0)
    z = m.group(8)
    if z and z.upper() != "Z":
        d = re.sub(r"[^0-9]", "", z)
        off = int(d[:2]) * 3600 + int(d[2:4] or 0) * 60
        t -= off if z[0] == "+" else -off
    return t


def _print_of(rows):
    """What tells one run from another when neither says when it was made: every question's verdict and first reply."""
    return tuple(sorted((i, r["pass"], r.get("first") or "") for i, r in rows.items()))


def read(path):
    """One kept run as {"use": "whole" | "failed" | None, "why_not", ...}. It never raises for a file it cannot use."""
    run = {"source": path, "use": None, "why_not": None, "model": None, "lantern": None, "set": None, "when": None, "kind": None,
           "said": None, "rows": {}, "failed": [], "minutes": None, "notes": [], "ms": {}, "print": None, "at": None}
    text = _text(path)
    doc = _raw(text)
    if doc is not None:
        if isinstance(doc.get("when"), str) and doc["when"].strip():
            run["when"], run["at"] = doc["when"].strip(), _at(doc["when"])
            if run["at"] is None:
                run["notes"].append("what it gives for when it was made (%s) is not a time" % run["when"][:40])
                run["when"] = None
        elif doc.get("when") is not None and doc.get("when") != "":
            run["notes"].append("what it gives for when it was made is not a time")
        for key in ("rows", "passed"):
            _ms_of(doc.get(key) if isinstance(doc.get(key), list) else [], run["ms"])
        model = doc.get("model")
        if isinstance(model, dict):
            model = model.get("name") or model.get("id")
        if isinstance(model, str):
            run["model"] = CR.model_name(model)
    try:
        c = CR.read_run(path)
    except CR.CannotCompare as e:
        run["why_not"] = str(e).replace(path, "it").strip()
        if doc is not None:
            return _failed_fixture(run, doc)
        if text is not None and not text.lstrip(" \t\r\n")[:1] in ("{", "["):
            return _failed_log(run, path, text)
        return run
    if doc is None and text is not None:
        _log_extras(run, text)
    run.update(model=c["model"], lantern=c["lantern"] if isinstance(c["lantern"], str) else None, said=c["said"], minutes=c["minutes"])
    run["set"] = c["set"].lower() if isinstance(c["set"], str) and c["set"] else None
    run["rows"] = dict((i, {"pass": r["pass"], "cat": r["cat"]}) for i, r in c["rows"].items())
    run["print"] = _print_of(c["rows"])
    run["failed"] = sorted(i for i, r in run["rows"].items() if not r["pass"])
    n = len(run["rows"])
    unread = [pb for pb in c["problems"] if "left out" in pb and "both passed and failed" not in pb]
    if doc is not None and isinstance(doc.get("rows"), list):
        # a puzzle alone is not scored: one of those that cannot be read takes nothing from the run
        scored_unread = [r for r in doc["rows"] if not isinstance(r, dict) or (r.get("cat") != "alone" and not (isinstance(r.get("pass"), bool) and isinstance(r.get("id"), str) and r["id"]))]
        unread = unread[:len(scored_unread)] if scored_unread else []
    if c["finished"] is False:
        run["why_not"] = "the run did not finish"
    elif c["contradicted"]:
        run["why_not"] = "%d of its questions both passed and failed in it" % len(c["contradicted"])
    elif c["said"] and c["said"] != c["counted"]:
        run["why_not"] = "its rows (%d of %d passed) do not add up to its summary (%d of %d)" % (c["counted"][0], n, c["said"][0], c["said"][1])
    elif unread and c["said"] != c["counted"]:
        # a row this could not read (no id, no true or false for pass) and no summary the rest adds up to: not a whole run
        run["why_not"] = "%d of its rows could not be read (%s), and it has no summary that the others add up to" % (len(unread), unread[0])
    elif not c["said"] and not any(r["pass"] for r in run["rows"].values()):
        run["why_not"] = "every row in it failed and it has no summary: the failed rows of a run, or a run that failed everything"
    else:
        run["kind"] = "quick" if c["kind"] and c["kind"].startswith("quick") else "full"
        if run["kind"] == "full" and n < MIN_ROWS:
            run["why_not"] = "it is not a quick run and has %d scored questions (under %d): a run of chosen questions" % (n, MIN_ROWS)
        else:
            run["use"] = "whole"
            if not c["said"]:
                run["notes"].append("it has no summary to check its rows against")
    return run


def _failed_fixture(run, doc):
    """A fixture of a run's failed rows: usable for what failed when its summary's failures are the rows in it."""
    if not isinstance(doc.get("rows"), list) or isinstance(doc.get("passed"), list):
        return run
    sm = doc.get("summary")
    if not (isinstance(sm, dict) and all(isinstance(sm.get(k), int) and not isinstance(sm.get(k), bool) for k in ("n", "pass")) and 0 <= sm["pass"] <= sm["n"]):
        run["why_not"] = "it holds only failed rows and has no summary to say how many failed"
        return run
    failed = {}
    for r in doc["rows"]:
        if not isinstance(r, dict) or not isinstance(r.get("id"), str) or not r["id"] or r.get("cat") == "alone":
            continue
        if r.get("pass") is not False:
            run["why_not"] = "it holds only some rows of a run, and not all of them say that they failed"
            return run
        if r["id"] not in failed:
            failed[r["id"]] = {"pass": False, "cat": r.get("cat") if isinstance(r.get("cat"), str) and r.get("cat") else "?", "first": CR._first(r)}
    return _failed_run(run, failed, (sm["pass"], sm["n"]), doc.get("quick") is True, doc.get("lantern"), doc.get("set"),
                       doc["seconds"] / 60.0 if _num(doc.get("seconds")) else None)


def _failed_log(run, path, text):
    """A job log from before 1.24.38, which prints its failed rows only: usable the same way."""
    try:
        c = CR.read_log(path, text)
    except Exception:                                   # whatever it is, it is not a log this can use
        return run
    if c["summaries"] > 1 or c["passed_block"] or not c["said"] or c["contradicted"] or any(r["pass"] for r in c["rows"].values()):
        return run
    if c["finished"] is False:
        run["why_not"] = "the run did not finish"
        return run
    _log_extras(run, text)
    run["model"] = c["model"]
    return _failed_run(run, c["rows"], c["said"], bool(c["kind"] and c["kind"].startswith("quick")), c["lantern"], c["set"], c["minutes"])


def _failed_run(run, failed, said, quick, lantern, sett, minutes):
    said_failed = said[1] - said[0]
    if len(failed) != said_failed:
        run["why_not"] = "it holds %d failed row%s and its summary says %d failed: what failed is not known whole" % (len(failed), "" if len(failed) == 1 else "s", said_failed)
    elif quick:
        run["why_not"] = "it is a quick run kept by its failed rows only"
    elif said[1] < MIN_ROWS:
        run["why_not"] = "it is not a quick run and has %d scored questions (under %d): a run of chosen questions" % (said[1], MIN_ROWS)
    else:
        run.update(use="failed", why_not=None, kind="full", said=said, failed=sorted(failed), minutes=minutes,
                   lantern=lantern if isinstance(lantern, str) else None, set=sett.lower() if isinstance(sett, str) and sett else None)
        run["rows"] = dict((i, {"pass": False, "cat": r["cat"]}) for i, r in failed.items())
        run["print"] = (said,) + _print_of(failed)
    return run


def gather(paths):
    files = []
    for p in paths:
        if os.path.isdir(p):
            for f in sorted(os.listdir(p)):
                if re.match(r"(lantern-bench-.*|bench_run_.*)\.json$", f) and os.path.isfile(os.path.join(p, f)):
                    files.append(os.path.join(p, f))
        else:
            files.append(p)
    seen, out = set(), []
    for f in files:
        k = os.path.abspath(f)
        if k not in seen:
            seen.add(k)
            out.append(f)
    return out


def _vkey(run):
    return CR._version(run["lantern"]) or ()


def _order(run):
    # the time a run was made, in seconds; nothing where a run of its model says none (_one_model): then by version
    return run.get("ord", 0)


def _pct(p, n):
    return "%d%%" % int(round(100.0 * p / n)) if n else "-"


def _set_of(run, Q):
    """The set a run is of: the set its questions are of in today's bench, when they agree; else as it says."""
    count = {}
    for i in run["rows"]:
        if i in Q["by_id"]:
            count[Q["by_id"][i]["set"]] = count.get(Q["by_id"][i]["set"], 0) + 1
    if len(count) == 1:                     # a job log does not always say its set; its questions do
        return list(count)[0]
    if len(count) > 1:
        most = sorted(count, key=lambda s: (-count[s], s))[0]
        run["notes"].append("it holds questions of %d sets (%s): counted whole, as a run of set %s" % (
            len(count), ", ".join("%d of set %s" % (count[s], s.upper()) for s in sorted(count)), (run["set"] or most).upper()))
        return run["set"] or most
    return run["set"] or "a"


def analyse(runs, Q, model=None):
    by_id = Q["by_id"]
    quick_ids = set(i for i, q in by_id.items() if q["quick"])
    left, used, other = [], [], 0
    asked = re.compile(r"(?<![0-9.])" + re.escape(model), re.I) if model else None      # 2B is not the 12B, 8B not the 0.8B
    for r in runs:
        if model and r["model"] and not asked.search(r["model"]):
            other += 1                                  # another model's run: not this question
            continue
        if model and r["use"] and not r["model"]:
            left.append({"file": r["source"], "why": "it names no model, and only runs of a model named like %s were asked for" % model})
            continue
        if not r["use"]:
            left.append({"file": r["source"], "why": r["why_not"]})
            continue
        r["set"] = _set_of(r, Q)
        used.append(r)
    # the same run kept twice (train/runs and a fixture of its failed rows): once, the whole one
    # of two files of one run the whole one is kept, and the one that says when it was made
    used.sort(key=lambda r: (0 if r["use"] == "whole" else 1, 0 if r["at"] is not None else 1))
    seen, uniq = {}, []
    prints, instants = {}, {}
    for r in used:
        # one run, when two files say one model and time: only if they could be (the same version, set, kind of run,
        # count of scored questions, and the same questions failed)
        k = (r["model"], r["at"], r["lantern"], r["set"], r["kind"], r["said"][1] if r["said"] else len(r["rows"]), tuple(r["failed"])) if r["at"] is not None else None
        ka = (r["model"], r["at"])
        if r["at"] is not None and (k not in seen) and ka in instants:
            r["notes"].append("%s says the same model and time and is not the same run (another set, version, kind of run or verdicts): both are counted" % instants[ka])
        if r["at"] is not None:
            instants.setdefault(ka, r["source"])
        # with no time said in one of two files: the same run when every verdict and every reply in them is the same
        k2 = (r["model"], r["lantern"], r["set"], r["use"], r["print"])
        if k and k in seen:
            left.append({"file": r["source"], "why": "the same run as %s (the same model and time): counted once" % seen[k]})
            continue
        if k2 in prints and r["at"] is None:
            left.append({"file": r["source"], "why": "the same run as %s (no time is said; the same model, version, verdicts and replies): counted once" % prints[k2]["source"]})
            continue
        if k:
            seen[k] = r["source"]
        prints.setdefault(k2, r)
        uniq.append(r)
    models = {}
    for r in uniq:
        models.setdefault(r["model"] or "(model not named)", []).append(r)
    out = {"questions_from": Q["lantern"], "quick_questions": dict((s, sorted((i for i in quick_ids if by_id[i]["set"] == s), key=lambda i: by_id[i]["at"]))
                                                                   for s in sorted(set(q["set"] for q in by_id.values()))),
           "models": [], "left_out": sorted(left, key=lambda x: x["file"]),
           "model_asked": model, "files_of_other_models": other}
    for name in sorted(models):
        out["models"].append(_one_model(name, models[name], Q, quick_ids))
    return out


def _one_model(name, runs, Q, quick_ids):
    by_id = Q["by_id"]
    m_order = "time"
    if any(r["at"] is None for r in runs):
        m_order = "version"                 # one of them does not say when it was made: all by version, and said
    for r in runs:
        r["ord"] = r["at"] if m_order == "time" else 0
    runs.sort(key=lambda r: (_order(r), _vkey(r), r["source"]))
    full = [r for r in runs if r["kind"] == "full"]
    quick = [r for r in runs if r["kind"] == "quick"]
    m = {"model": name, "full_runs": [], "quick_runs": [], "ordered_by": m_order}

    def secs(r, ids):
        ms = r.get("ms") or {}
        got = [ms[i] for i in ids if i in ms]
        return round(sum(got) / 1000.0, 1) if ids and len(got) == len(ids) else None
    a = b = c = d = 0                       # quick failed, quick passed, other failed, other passed (whole runs)
    with_fail = seen_by_quick = 0
    fails_all = fails_quick = 0
    kinds = {}
    sets = sorted(set(q["set"] for q in by_id.values()))
    for i in Q["order"]:
        q = by_id[i]
        k = kinds.setdefault(q["kind"], {"kind": q["kind"], "cat": q["cat"], "questions": dict((s, 0) for s in sets), "quick": dict((s, 0) for s in sets),
                                         "failures": 0, "failures_on_quick": 0, "failed_ids": {}})
        k["questions"][q["set"]] += 1
        k["quick"][q["set"]] += 1 if q["quick"] else 0
    gone = {}
    for r in full:
        ids = sorted(r["rows"])
        fq = [i for i in r["failed"] if i in quick_ids]
        unknown = [i for i in ids if i not in by_id]
        row = {"file": r["source"], "use": r["use"], "lantern": r["lantern"], "set": r["set"], "when": r["when"], "passed": r["said"][0] if r["said"] else len(ids) - len(r["failed"]),
               "scored": r["said"][1] if r["said"] else len(ids), "failed": [{"id": i, "cat": r["rows"][i]["cat"], "quick": i in quick_ids, "in_bench": i in by_id} for i in r["failed"]],
               "failed_quick": len(fq), "not_in_todays_bench": len(unknown), "notes": r["notes"]}
        if r["use"] == "whole":
            qi = [i for i in ids if i in quick_ids]
            row["quick_scored"], row["quick_passed"] = len(qi), len(qi) - len(fq)
            row["minutes"], qs = r["minutes"], secs(r, qi)
            row["quick_minutes"] = round(qs / 60.0, 1) if qs is not None else None
            a += len(fq)
            b += len(qi) - len(fq)
            c += len(r["failed"]) - len(fq)
            d += (len(ids) - len(qi)) - (len(r["failed"]) - len(fq))
        if r["failed"]:
            with_fail += 1
            seen_by_quick += 1 if fq else 0
        fails_all += len(r["failed"])
        fails_quick += len(fq)
        for i in r["failed"]:
            if i in by_id:
                k = kinds[by_id[i]["kind"]]
                k["failures"] += 1
                k["failures_on_quick"] += 1 if i in quick_ids else 0
                k["failed_ids"][i] = k["failed_ids"].get(i, 0) + 1
            else:
                gone[i] = gone.get(i, 0) + 1
        m["full_runs"].append(row)
    m["runs_with_a_failure"], m["of_them_a_quick_question_failed"] = with_fail, seen_by_quick
    m["failures"], m["failures_on_quick_questions"] = fails_all, fails_quick
    m["failed_questions_no_longer_in_the_bench"] = dict(sorted(gone.items()))
    m["whole_runs"] = len([r for r in full if r["use"] == "whole"])
    m["rates"] = {"quick_failed": a, "quick_asked": a + b, "other_failed": c, "other_asked": c + d, "fisher_p": fisher_two_sided(a, b, c, d)}
    # pairs of whole full runs of one set, one after the other
    m["pairs"] = []
    for s in sorted(set(r["set"] for r in full)):
        line = [r for r in full if r["set"] == s and r["use"] == "whole"]
        for x, y in zip(line, line[1:]):
            both = sorted(set(x["rows"]) & set(y["rows"]))
            g = [i for i in both if not x["rows"][i]["pass"] and y["rows"][i]["pass"]]
            l = [i for i in both if x["rows"][i]["pass"] and not y["rows"][i]["pass"]]
            gq, lq = [i for i in g if i in quick_ids], [i for i in l if i in quick_ids]
            p = CR.binom_two_sided(len(g), len(l))
            m["pairs"].append({"set": s, "older": x["lantern"], "newer": y["lantern"], "older_file": x["source"], "newer_file": y["source"], "paired": len(both),
                               "gained": len(g), "lost": len(l), "p": p, "under_0_05": p < 0.05,
                               "quick_paired": len([i for i in both if i in quick_ids]), "quick_gained": gq, "quick_lost": lq,
                               "quick_p": CR.binom_two_sided(len(gq), len(lq))})
    # the kinds
    times = {}                              # each question's seconds in the whole runs that timed it
    for r in full:
        for i, v in (r.get("ms") or {}).items():
            if r["use"] == "whole" and i in r["rows"]:
                times.setdefault(i, []).append(v / 1000.0)

    def median(v):
        v = sorted(v)
        return None if not v else v[len(v) // 2] if len(v) % 2 else (v[len(v) // 2 - 1] + v[len(v) // 2]) / 2.0
    ks, added = [], set()
    for k in kinds.values():                # in the bench's own order: kinds were made in it
        k["distinct_failed"] = len(k["failed_ids"])
        k["add"] = []
        for s in sets:
            # a set with questions of this kind and none of them quick: the one that failed in the most kept runs, else the first
            if k["cat"] == "alone" or not k["questions"][s] or k["quick"][s]:
                continue
            ours = [i for i in Q["order"] if by_id[i]["kind"] == k["kind"] and by_id[i]["set"] == s]
            best = max(ours, key=lambda i: (k["failed_ids"].get(i, 0), -by_id[i]["at"]))
            sec = median(times.get(best, []))
            k["add"].append({"set": s, "id": best, "failed_in_runs": k["failed_ids"].get(best, 0), "median_seconds": None if sec is None else round(sec, 1),
                             "timed_in_runs": len(times.get(best, [])), "full_runs_of_this_set": len([r for r in full if r["set"] == s])})
            added.add(best)
        k["failed_ids"] = dict(sorted(k["failed_ids"].items(), key=lambda kv: (-kv[1], kv[0])))
        ks.append(k)
    m["kinds"] = ks
    wider = quick_ids | added
    m["with_those_added"] = {"runs_with_a_failure": with_fail, "of_them_seen": len([r for r in full if any(i in wider for i in r["failed"])]),
                             "failures_on_them": len([i for r in full for i in r["failed"] if i in wider]),      # on the quick and the added together
                             "failures_on_the_added_alone": len([i for r in full for i in r["failed"] if i in added])}
    m["quick_sets"] = _quick_sets(Q, quick_ids, full, times, median, ks)
    # the quick runs that were kept, beside the full runs before and after them
    for r in quick:
        s = r["set"]
        ids = sorted(r["rows"])
        line = [f for f in full if f["set"] == s and f["use"] == "whole"]
        before = [f for f in line if (_order(f), _vkey(f)) <= (_order(r), _vkey(r))]
        after = [f for f in line if (_order(f), _vkey(f)) > (_order(r), _vkey(r))]
        near = []
        for label, f in (("before", before[-1] if before else None), ("after", after[0] if after else None)):
            if f is None:
                continue
            both = [i for i in ids if i in f["rows"]]
            near.append({"which": label, "lantern": f["lantern"], "file": f["source"], "paired": len(both),
                         "full_passed_of_them": len([i for i in both if f["rows"][i]["pass"]]),
                         "differ": [{"id": i, "quick_run": r["rows"][i]["pass"], "full_run": f["rows"][i]["pass"]} for i in both if f["rows"][i]["pass"] != r["rows"][i]["pass"]]})
        m["quick_runs"].append({"file": r["source"], "lantern": r["lantern"], "set": s, "when": r["when"], "passed": len(ids) - len(r["failed"]), "scored": len(ids),
                                "minutes": r["minutes"], "failed": r["failed"], "not_marked_quick_today": [i for i in ids if i not in quick_ids], "near": near})
    return m


def _quick_sets(Q, quick_ids, full, times, median, kinds):
    """The further quick sets the build names, each held against the kept full runs of its bench set; None when it names none."""
    named = Q.get("quick_sets") or {}
    if not any(named.get(s) for s in named):
        return None
    by_id = Q["by_id"]
    out = {"sets": [], "together": [], "notes": []}
    every = set()

    def held(ids, runs):
        with_fail = [r for r in runs if r["failed"]]
        return len(with_fail), len([r for r in with_fail if any(i in ids for i in r["failed"])]), len([i for r in runs for i in r["failed"] if i in ids])
    bench_sets = sorted(set(q["set"] for q in by_id.values()))
    for s in named:
        if s not in bench_sets and named[s]:
            out["notes"].append("quick sets are named for a bench set written %r, which today's bench does not have: left out" % s)
    for s in bench_sets:
        runs = [r for r in full if r["set"] == s]
        scored_kinds = []                   # the kinds this bench set scores, in the order its questions come in
        for i in Q["order"]:
            if by_id[i]["set"] == s and by_id[i]["cat"] != "alone" and by_id[i]["kind"] not in scored_kinds:
                scored_kinds.append(by_id[i]["kind"])
        lists = [("1", sorted((i for i in quick_ids if by_id[i]["set"] == s), key=lambda i: by_id[i]["at"]))]
        for n in (named.get(s) or {}):
            if n == "1":
                out["notes"].append("a further quick set of set %s is named %r: quick set 1 is the questions marked quick: left out" % (s.upper(), n))
                continue
            ids, seen = [], set()
            for i in named[s][n]:
                if i not in by_id:
                    out["notes"].append("quick set %s of set %s names %s, which is not a question of today's bench: left out" % (n, s.upper(), i))
                elif by_id[i]["set"] != s:
                    out["notes"].append("quick set %s of set %s names %s, a question of set %s: left out" % (n, s.upper(), i, by_id[i]["set"].upper()))
                elif i in seen:
                    out["notes"].append("quick set %s of set %s names %s again: counted once" % (n, s.upper(), i))
                elif by_id[i]["cat"] == "alone":
                    out["notes"].append("quick set %s of set %s names %s, which is not scored: left out" % (n, s.upper(), i))
                else:
                    seen.add(i)
                    ids.append(i)
            lists.append((n, ids))
        if len(lists) == 1 and not lists[0][1]:
            continue
        where = {}
        for n, ids in lists:
            for i in ids:
                where.setdefault(i, []).append(n)
        for i in sorted(where, key=lambda i: by_id[i]["at"]):
            if len(where[i]) > 1:
                out["notes"].append("%s is in quick sets %s of set %s: counted in each, and once together" % (i, " and ".join(where[i]), s.upper()))
        for n, ids in lists:
            w, saw, rows = held(set(ids), runs)
            secs = [median(times[i]) for i in ids if times.get(i)]
            out["sets"].append({"set": s, "quick_set": n, "questions": len(ids), "ids": ids, "kinds": len(set(by_id[i]["kind"] for i in ids)),
                                "timed": len(secs), "median_minutes": round(sum(secs) / 60.0, 1) if secs else None,
                                "full_runs": len(runs), "runs_with_a_failure": w, "of_them_seen": saw, "failures_on_it": rows})
        union = set(where)
        every |= union
        w, saw, rows = held(union, runs)
        has = set(by_id[i]["kind"] for i in union)
        out["together"].append({"set": s, "quick_sets": [n for n, _ in lists], "questions": len(union), "kinds": len(has), "scored_kinds": len(scored_kinds),
                                "kinds_without": [k for k in scored_kinds if k not in has],
                                "full_runs": len(runs), "runs_with_a_failure": w, "of_them_seen": saw, "failures_on_them": rows})
    w, saw, rows = held(every, full)
    out["all"] = {"questions": len(every), "full_runs": len(full), "runs_with_a_failure": w, "of_them_seen": saw, "failures_on_them": rows}
    return out


def _quick_set_lines(out, m):
    q = m.get("quick_sets")
    if not q:
        return
    out.append("")
    out.append("THE FURTHER QUICK SETS (the build names them: Lantern.aiBenchQuickSets; quick set 1 is the quick run). For")
    out.append("each: its questions and their kinds; this model's time over them (each question's median, summed); and in")
    out.append("how many of the kept full runs of its bench set that had a failure a question of it failed:")
    for x in q["sets"]:
        t = "never timed" if x["median_minutes"] is None else "%4.1f minutes%s" % (x["median_minutes"], "" if x["timed"] == x["questions"] else " for the %d timed" % x["timed"])
        out.append("  set %s quick set %-3s %2d question%s of %2d kind%s  %-30s failed in %2d of %2d runs; %d failed row%s on it" % (
            x["set"].upper(), x["quick_set"], x["questions"], " " if x["questions"] == 1 else "s", x["kinds"], " " if x["kinds"] == 1 else "s", t,
            x["of_them_seen"], x["runs_with_a_failure"], x["failures_on_it"], "" if x["failures_on_it"] == 1 else "s"))
    for x in q["together"]:
        out.append("  set %s, quick sets %s together: %d questions of %d of the set's %d scored kinds; a question of them failed in" % (
            x["set"].upper(), ", ".join(x["quick_sets"]), x["questions"], x["kinds"], x["scored_kinds"]))
        out.append("    %d of the %d runs of set %s that had a failure; %d failed row%s on them.%s" % (
            x["of_them_seen"], x["runs_with_a_failure"], x["set"].upper(), x["failures_on_them"], "" if x["failures_on_them"] == 1 else "s",
            " No question for: %s." % ", ".join(x["kinds_without"]) if x["kinds_without"] else " Every scored kind has a question."))
    a = q["all"]
    out.append("  All the quick sets of every bench set: %d questions; a question of them failed in %d of the %d full runs that had a" % (a["questions"], a["of_them_seen"], a["runs_with_a_failure"]))
    out.append("  failure (the quick run alone: %d); %d of the %d failed rows were on them." % (m["of_them_a_quick_question_failed"], a["failures_on_them"], m["failures"]))
    out.append("  A set chosen from the questions these runs failed is flattered by its count here (the module that names the")
    out.append("  sets says how they were chosen): what it sees is known from runs made after it was chosen.")
    for n in q["notes"]:
        out.append("  note: %s" % n)


def _p(p):
    return CR._p_text(p)


def _quick_lines(out, m):
    out.append("THE QUICK RUNS THAT WERE KEPT:")
    if not m["quick_runs"]:
        out.append("  None.")
    for r in m["quick_runs"]:
        out.append("  %-9s set %s  %d of %d%s%s" % (r["lantern"] or "?", (r["set"] or "?").upper(), r["passed"], r["scored"], "   %.0f minutes" % r["minutes"] if r["minutes"] else "",
                                             "   failed: " + " ".join(r["failed"]) if r["failed"] else ""))
        if r["not_marked_quick_today"]:
            out.append("            asked then and not marked quick today: " + " ".join(r["not_marked_quick_today"]))
        for n in r["near"]:
            out.append("            the full run %s it (%s): the same %d questions passed %d; differing: %s" % (
                n["which"], n["lantern"] or "?", n["paired"], n["full_passed_of_them"],
                " ".join("%s (quick run %s, full run %s)" % (d["id"], "passed" if d["quick_run"] else "failed", "passed" if d["full_run"] else "failed") for d in n["differ"]) or "none"))


def report(res):
    out = []
    qq = res["quick_questions"]
    out.append("Which questions are quick is read from Lantern %s: %s." % (res["questions_from"] or "?", "; ".join("set %s has %d" % (s.upper(), len(qq[s])) for s in sorted(qq))))
    if not res["models"]:
        out.append("")
        out.append("No full or quick run could be used from the files given.")
    for m in res["models"]:
        out.append("")
        out.append("=" * 78)
        out.append("MODEL: %s" % m["model"])
        out.append("=" * 78)
        out.append("")
        if not m["full_runs"]:
            out.append("No full run of this model was kept: nothing to hold its quick runs against.")
            out.append("")
            _quick_lines(out, m)
            continue
        out.append("Full runs kept: %d (%d whole, %d by their failed rows). Each line: the whole run, then its quick questions." % (len(m["full_runs"]), m["whole_runs"], len(m["full_runs"]) - m["whole_runs"]))
        for r in m["full_runs"]:
            head = "  %-9s set %s  %3d of %3d (%s)" % (r["lantern"] or "?", (r["set"] or "?").upper(), r["passed"], r["scored"], _pct(r["passed"], r["scored"]))
            if r["use"] == "whole":
                head += "   quick %2d of %2d (%s)" % (r["quick_passed"], r["quick_scored"], _pct(r["quick_passed"], r["quick_scored"]))
                if r.get("quick_minutes") is not None and r.get("minutes"):
                    head += "   %.0f of %.0f minutes" % (r["quick_minutes"], r["minutes"])
            else:
                head += "   failed rows only: %d of its %d failures on a quick question" % (r["failed_quick"], len(r["failed"]))
            out.append(head)
            if r["failed"]:
                out.append("            failed: " + " ".join(f["id"] + ("[QUICK]" if f["quick"] else "") + ("" if f["in_bench"] else "[gone]") for f in r["failed"]))
            if r["not_in_todays_bench"] and r["use"] == "whole":
                out.append("            %d of its questions are not in today's bench (counted as not quick)" % r["not_in_todays_bench"])
            for n in r["notes"]:
                out.append("            note: %s" % n)
        out.append("")
        out.append("DID THE QUICK QUESTIONS SEE WHAT THE FULL RUN SAW?")
        if m["runs_with_a_failure"]:
            out.append("  Full runs in which something failed: %d. A quick question failed in %d of them; in the other %d a quick" % (
                m["runs_with_a_failure"], m["of_them_a_quick_question_failed"], m["runs_with_a_failure"] - m["of_them_a_quick_question_failed"]))
            out.append("  run's questions all passed while the full run had failures.")
            out.append("  Failed rows in all: %d. On a quick question: %d." % (m["failures"], m["failures_on_quick_questions"]))
        else:
            out.append("  Nothing failed in any full run kept.")
        ra = m["rates"]
        if ra["quick_asked"] and ra["other_asked"]:
            out.append("  In the whole runs a quick question failed %d time%s of %d asked (%.1f%%), another question %d of %d (%.1f%%)." % (
                ra["quick_failed"], "" if ra["quick_failed"] == 1 else "s", ra["quick_asked"], 100.0 * ra["quick_failed"] / ra["quick_asked"], ra["other_failed"], ra["other_asked"], 100.0 * ra["other_failed"] / ra["other_asked"]))
            out.append("  Fisher's exact p for that difference: %s (a guide: one question's failures in several runs are not" % _p(ra["fisher_p"]))
            out.append("  independent).")
        if m["failed_questions_no_longer_in_the_bench"]:
            out.append("  Failed questions that today's bench no longer has: %s." % ", ".join("%s (%d)" % kv for kv in m["failed_questions_no_longer_in_the_bench"].items()))
        out.append("")
        out.append("TWO FULL RUNS, ONE AFTER THE OTHER (whole runs of one set; p as tools/compare_runs.py gives it):")
        if not m["pairs"]:
            out.append("  No two whole full runs of one set.")
        elif m["ordered_by"] == "version":
            out.append("  NOT EVERY RUN OF THIS MODEL SAYS WHEN IT WAS MADE: they are put in the order of their versions, which may")
            out.append("  not be the order they were made in. Check it before reading gained and lost.")
        found = [p for p in m["pairs"] if p["under_0_05"]]
        for p in m["pairs"]:
            out.append("  set %s %-9s to %-9s gained %2d, lost %2d, p = %-7s %s quick questions: gained %d, lost %d%s" % (
                p["set"].upper(), p["older"] or "?", p["newer"] or "?", p["gained"], p["lost"], _p(p["p"]), "FINDING;" if p["under_0_05"] else "        ",
                len(p["quick_gained"]), len(p["quick_lost"]), " (p = %s)" % _p(p["quick_p"]) if p["quick_gained"] or p["quick_lost"] else ""))
        if m["pairs"]:
            none = [p for p in found if not p["quick_gained"] and not p["quick_lost"]]
            same = [p for p in found if (len(p["quick_gained"]) - len(p["quick_lost"])) * (p["gained"] - p["lost"]) > 0]
            out.append("  Pairs the full run calls a finding (p under 0.05): %d of %d. In %d of them no quick question moved; in %d the" % (len(found), len(m["pairs"]), len(none), len(same)))
            out.append("  quick questions moved the same way on balance; in %d of them the quick questions alone are under 0.05." % len([p for p in found if p["quick_p"] < 0.05]))
        out.append("")
        out.append("THE KINDS OF QUESTION (questions in a set; quick among them; failed rows in the full runs kept, and on")
        out.append("how many different questions; failed rows on a quick question):")
        out.append("  %-26s %9s %6s %12s %10s" % ("kind", "questions", "quick", "failed rows", "on quick"))
        def per_set(d):
            v = [d[s] for s in sorted(d)]
            return str(v[0]) if len(set(v)) == 1 else "/".join(str(x) for x in v)
        for k in m["kinds"]:
            out.append("  %-26s %9s %6s %6d on %-3d %8s%s" % (k["kind"], per_set(k["questions"]), per_set(k["quick"]), k["failures"], k["distinct_failed"],
                                                         "-" if not any(k["quick"].values()) else str(k["failures_on_quick"]), "   (not scored)" if k["cat"] == "alone" else ""))
        if any(len(set(k["questions"].values())) > 1 or len(set(k["quick"].values())) > 1 for k in m["kinds"]):
            out.append("  (two figures with a stroke: set %s)" % ", then set ".join(s.upper() for s in sorted(res["quick_questions"])))
        miss = [k for k in m["kinds"] if k["add"]]
        out.append("")
        if miss:
            out.append("KINDS WITH NO QUESTION IN THE QUICK RUN: %d of %d scored kinds (%d in no set's quick run, %d in one set's" % (
                len(miss), len([k for k in m["kinds"] if k["cat"] != "alone"]), len([k for k in miss if not any(k["quick"].values())]), len([k for k in miss if any(k["quick"].values())])))
            out.append("only). For each, in each set that lacks one, the")
            out.append("question to add: the one that failed in the most kept runs; where none failed, the kind's first. Then how")
            out.append("long this model took over it (the median of the whole runs that timed it).")
            secs, untimed, n_add = {}, 0, 0
            for k in miss:
                for a in k["add"]:
                    n_add += 1 if a["full_runs_of_this_set"] else 0
                    if not a["full_runs_of_this_set"]:
                        pass
                    elif a["median_seconds"] is None:
                        untimed += 1
                    else:
                        secs[a["set"]] = secs.get(a["set"], 0) + a["median_seconds"]
                    if not a["full_runs_of_this_set"]:
                        out.append("  %-26s set %s  %-32s no full run of this set kept" % (k["kind"], a["set"].upper(), a["id"]))
                        continue
                    out.append("  %-26s set %s  %-32s failed in %2d run%s %s" % (k["kind"], a["set"].upper(), a["id"], a["failed_in_runs"], " " if a["failed_in_runs"] == 1 else "s",
                                                                           "  never timed" if a["median_seconds"] is None else "  %4.0f seconds" % a["median_seconds"]))
            blind = sum(k["failures"] for k in miss if not any(k["quick"].values()))
            out.append("  Failed rows of the kinds with no quick question in any set: %d of the %d failed rows on questions today's bench has." % (
                blind, m["failures"] - sum(m["failed_questions_no_longer_in_the_bench"].values())))
            if secs:
                out.append("  Time these would add to a quick run: %s%s." % ("; ".join("set %s about %.0f minute%s" % (s.upper(), secs[s] / 60.0, "" if round(secs[s] / 60.0) == 1 else "s") for s in sorted(secs)),
                                                                        " (and %d of the %d never timed)" % (untimed, n_add) if untimed else ""))
            w = m["with_those_added"]
            if w["runs_with_a_failure"]:
                out.append("  With these added, a question of the wider quick run failed in %d of the %d full runs that had a failure (now %d)." % (
                    w["of_them_seen"], w["runs_with_a_failure"], m["of_them_a_quick_question_failed"]))
                out.append("  They were chosen from these same runs, so that figure flatters them: it is the most they could have seen.")
        else:
            out.append("Every scored kind has a question in the quick run.")
        out.append("")
        _quick_lines(out, m)
        _quick_set_lines(out, m)
    if res["files_of_other_models"]:
        out.append("")
        out.append("Files of other models, not read further: %d (only runs of a model named like %s were asked for)." % (res["files_of_other_models"], res["model_asked"]))
    if res["left_out"]:
        out.append("")
        out.append("LEFT OUT (%d):" % len(res["left_out"]))
        for l in res["left_out"]:
            out.append("  %s: %s" % (l["file"], (l["why"] or "").rstrip(".")))
    out.append("")
    out.append("This reads what the files hold. A quick run asked by itself can differ from the same questions inside a")
    out.append("full run; and a failure the quick run has no question for is one it did not see, not one it could not.")
    return "\n".join(out)


def main(argv=None):
    ap = argparse.ArgumentParser(description="Does the bench's quick run stand for the full one? Read from kept runs.")
    ap.add_argument("paths", nargs="+", help="kept runs (JSON or a job log), or folders of lantern-bench-*.json and bench_run_*.json")
    ap.add_argument("--model", help="only the runs whose model's name holds this (35B)")
    ap.add_argument("--questions", help="the questions from this file (what node tools/bench_questions.js prints) and not from the build")
    ap.add_argument("--src", help="the build to read the questions from (default: src/lantern.inner.html)")
    ap.add_argument("--json", action="store_true", help="print one JSON object instead of the report")
    a = ap.parse_args(argv)
    try:
        files = gather(a.paths)
        if not files:
            raise Nothing("no kept run was found in what was given")
        Q = load_questions(a.questions, a.src)
        res = analyse([read(f) for f in files], Q, a.model)
        if not res["models"]:
            why = "; ".join("%s: %s" % (l["file"], l["why"]) for l in res["left_out"][:3])
            raise Nothing("no full or quick run%s could be used from the %d file%s given%s" % (
                " of a model named like %s" % a.model if a.model else "", len(files), "" if len(files) == 1 else "s", " (%s)" % why if why else ""))
        code, text = 0, json.dumps(res, ensure_ascii=False, indent=1) if a.json else report(res)
    except Nothing as e:
        code, text = 2, "Nothing to say: %s." % str(e).rstrip(".")
    try:
        print(text)
        sys.stdout.flush()
    except (BrokenPipeError, AttributeError, ValueError, OSError):
        try:
            sys.stdout = open(os.devnull, "w")
        except Exception:
            pass
    return code


if __name__ == "__main__":
    sys.exit(main())
