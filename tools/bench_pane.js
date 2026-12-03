// bench_pane.js -- run Lantern Bench from outside the page, with nobody
// clicking: paste (or evaluate) this file in a page that has Lantern open and
// a model connected, then call window.lanternBench.
//
// Written for a Claude chat linked to a computer through the Claude desktop
// app: Lantern is opened in the app's browser pane at the kit's address
// (http://127.0.0.1:8080/), this file is evaluated there, and the run is
// started and read with short calls. It works the same in any browser's
// console, for a person. (1.24.2; see CLAUDE.md, "The bench on the laptop".)
//
//   lanternBench.start()                     the full run
//   lanternBench.start({ quick: true })      the quick run
//   lanternBench.start({ quick: 2 })         a further quick set (2, 3: Lantern.aiBenchQuickSets): other questions,
//                                            about as long; the three together ask every kind of question.
//                                            Ids or a pattern given with quick are what is run, whatever quick says
//   lanternBench.start({ ids: ["doc-fault-code", "code-ladder-start-stop"] })
//                                            only these questions, in bench order
//   lanternBench.start({ match: "^make-music" })   ids that match
//   lanternBench.start({ set: "b" })         set B (1.24.16): the same kinds of question asking for other
//                                            things; ids and match choose from set B then
//   lanternBench.status()                    where it is: state, done, total,
//                                            minutes, the failed ids, the last rows
//   lanternBench.rows(["id", ...] | "failed" | "all")   rows as the bench keeps them
//   lanternBench.report()                    the finished report (bench JSON)
//   lanternBench.stop()                      stop after the question in hand
//
// The rows are also kept in localStorage as they finish (lanternBench.rows /
// lanternBench.report), so a page that is reloaded does not lose a long run.
// A run of chosen questions puts the bench's whole list back when it ends.
// ES5 only, like Lantern; it changes nothing in Lantern itself.
(function () {
  "use strict";
  var w = window, L = w.Lantern, KEY_ROWS = "lanternBench.rows", KEY_REP = "lanternBench.report";
  if (!L || !L.aiBench || !L.aiBench.run) { w.lanternBench = { error: "Lantern Bench is not in this page" }; return; }
  var S = null;
  function keep(key, val) { try { w.localStorage.setItem(key, JSON.stringify(val)); } catch (e) { if (S) S.saveError = String((e && e.message) || e); } }
  function slim(r) { return r.id + ":" + (r.pass ? "ok" : "FAIL") + ":" + Math.round((r.ms || 0) / 1000) + "s" + (r.first ? ":2nd-try" : "") + (r.pass || !r.why ? "" : " (" + String(r.why).slice(0, 110) + ")"); }
  function start(opts) {
    opts = opts || {};
    if (S && S.state === "running") return { busy: true, done: S.done, total: S.total };
    var setB = opts.set === "b" || opts.set === "B", KEY = setB ? "aiBenchQuestionsB" : "aiBenchQuestions";
    // (1.24.44) the questions added to a set since 1.24.43 are asked with it (Lantern.aiBenchAdded)
    var own = L[KEY] || [], AD = L.aiBenchAdded || null, SET = setB ? "b" : "a", more = (AD && AD[SET]) || [];
    var all = own.concat(more), re = opts.match ? new RegExp(opts.match) : null, ids = opts.ids || null;
    // a further quick set, by its number (2, "2"): the questions the build names for it, started as chosen questions
    // are. true, 1 and "1" are the quick run itself, by its marks. Ids or a pattern given with it are what is run.
    // (review 1) 0 asks for a set by number and there is none: it had started the full run, an hour's work.
    var QS = (L.aiBenchQuickSets || {})[SET] || {}, qv = opts.quick, qn = "", qset = false;
    var have = ["1"].concat(Object.keys(QS).filter(function (k) { return QS[k] && QS[k].length; }));
    // (review 2) a quick that is neither true, a number nor text (a list, an object) is no set: [] had started the quick run
    if (qv !== undefined && qv !== null && qv !== false && qv !== "" && qv !== true && typeof qv !== "number" && typeof qv !== "string") return { error: "no such quick set", asked: String(qv), sets: have };
    if (!(qv === true || qv === 1 || qv === "1" || (!qv && qv !== 0))) qn = String(qv);
    if (qn && !ids && !re) {
      if (!Object.prototype.hasOwnProperty.call(QS, qn) || !QS[qn] || !QS[qn].length) return { error: "no such quick set", asked: qn, sets: have };
      ids = QS[qn].slice(); qset = true;
    }
    var sub = ids || re ? all.filter(function (q) { return (ids && ids.indexOf(q.id) >= 0) || (re && re.test(q.id)); }) : null;
    var missing = ids ? ids.filter(function (id) { return !all.some(function (q) { return q.id === id; }); }) : [];
    if (missing.length) return { error: "no such question", missing: missing };
    if (sub && !sub.length) return { error: "no question matches" };
    S = { state: "running", kind: (setB ? "set B " : "") + (qset ? "quick " + qn : sub ? "chosen" : opts.quick ? "quick" : "full"), set: setB ? "b" : "a", lantern: L.version, t0: Date.now(), done: 0, total: null, rows: [], fails: [], report: null, error: null,
      stopper: typeof w.AbortController === "function" ? new w.AbortController() : null };
    try { w.localStorage.removeItem(KEY_ROWS); w.localStorage.removeItem(KEY_REP); } catch (e) { }
    if (sub) { L[KEY] = sub; if (AD) AD[SET] = []; }
    var done = function () { if (sub) { L[KEY] = own; if (AD) AD[SET] = more; } };
    L.aiBench.run({ quick: !sub && !!opts.quick, set: setB ? "b" : "a", signal: S.stopper ? S.stopper.signal : undefined, onItem: function (i, total, row) {
      S.done = i; S.total = total; S.rows.push(row);
      if (!row.pass) S.fails.push(row.id);
      keep(KEY_ROWS, S.rows);
    } }).then(function (rep) { if (qset && rep) rep.quickSet = qn; S.report = rep; S.state = "done"; keep(KEY_REP, rep); done(); },
      function (e) { S.error = String((e && e.message) || e); S.state = "error"; done(); });
    return { started: true, kind: S.kind, set: S.set, lantern: L.version, model: L.ai && L.ai.describe ? L.ai.describe() : null, questions: sub ? sub.map(function (q) { return q.id; }) : (opts.quick ? "quick" : all.length + " in the bench") };
  }
  function status(last) {
    if (!S) {
      var saved = null;
      try { saved = JSON.parse(w.localStorage.getItem(KEY_ROWS) || "null"); } catch (e) { saved = null; }
      return { state: "none", lantern: L.version, saved: saved ? saved.map(slim) : null };
    }
    var secs = (Date.now() - S.t0) / 1000, out = { state: S.state, kind: S.kind, lantern: S.lantern, done: S.done, total: S.total, minutes: Math.round(secs / 6) / 10, fails: S.fails.slice(),
      last: S.rows.slice(-(last || 6)).map(slim), error: S.error, saveError: S.saveError || null, hidden: !!(w.document && w.document.hidden) };
    if (S.report) { out.seconds = S.report.seconds; out.summary = S.report.summary; out.when = S.report.when; }
    return out;
  }
  function rows(which) {
    var rs = S ? S.rows : [];
    if (!rs.length) { try { rs = JSON.parse(w.localStorage.getItem(KEY_ROWS) || "[]"); } catch (e) { rs = []; } }
    if (which === "failed") return rs.filter(function (r) { return !r.pass; });
    if (which && which !== "all") return rs.filter(function (r) { return which.indexOf(r.id) >= 0; });
    return rs;
  }
  function report() {
    if (S && S.report) return S.report;
    try { return JSON.parse(w.localStorage.getItem(KEY_REP) || "null"); } catch (e) { return null; }
  }
  function stop() { if (S && S.stopper && S.state === "running") { S.stopper.abort(); return true; } return false; }
  w.lanternBench = { start: start, status: status, rows: rows, report: report, stop: stop, slim: slim };
})();
