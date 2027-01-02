// planner_jobs_1273.js -- order k2 of 2027-01-01 (PLANNER_JOBS, PLANNER_JOBS_VIEW, PLANNER_BELL: the job list, and a reminder while Lantern
// is open), written before it was built. agent/orders/2027-01-01-planner/.
// "Today" is a stand-in (2030-03-10, a Sunday) and the bell is asked with a time of its own: nothing depends on the computer's date.
// Without order k1 in the page, its two rows print 'wait' and the last line says (k2 ALONE); with k1 it must be ALL PLANNER JOBS CHECKS PASS.
// Usage: node tests/planner_jobs_1273.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js");
var JS = T.JS, check = T.check, all = T.all, sleep = T.sleep, LABEL = "PLANNER JOBS", TODAY = "2030-03-10", DAY = T.has(JS, "PLANNER_DAY");

// the part drawn in a place of its own, as the Planner draws it
async function part(id, prefill, source) {
  var p = await T.boot(source || JS, { prefill: prefill || {} });
  p.now = TODAY; p.L.today = function () { return p.now; };
  p.J = p.L.plannerJobs; p.B = p.L.plannerBell;
  var it = (p.L.plannerParts || []).filter(function (x) { return x.id === id; })[0]; if (!it) throw new Error("no part " + id);
  p.show = function (fresh) { if (p.h) p.h.parentNode.removeChild(p.h); p.h = p.d.createElement("div"); p.d.body.appendChild(p.h); it.draw(p.h, { date: TODAY, fresh: fresh !== false, again: function () {} }); };
  p.show();
  p.lab = function (n) { return p.h.querySelector("[aria-label='" + n + "']"); };
  p.press = function (n) { var b = T.button(p.h, n) || p.lab(n); if (!b) throw new Error("no button " + n); b.click(); };
  p.set = function (n, v) { var x = p.lab(n); x.value = v; var e = p.d.createEvent("Event"); e.initEvent("change", true, false); x.dispatchEvent(e); };
  p.add = function (t, who, due, again) { p.lab("New job").value = t; p.lab("Who").value = who || ""; p.lab("Due").value = due || ""; p.lab("Again").value = again || ""; p.press("Add job"); };
  p.col = function (s) { return all(p.h, ".pj-" + s + " .pj-row .t").map(function (x) { return x.textContent; }).join("|"); };
  p.line = function (t) { return all(p.h, ".pj-row").filter(function (r) { return r.querySelector(".t").textContent === t; }).map(function (r) { return (r.querySelector(".s") || { textContent: "" }).textContent; }).join(); };
  p.sum = function () { return p.h.querySelector("summary").textContent; };
  p.say = function () { return p.h.querySelector(".pj-say").textContent; };
  return p;
}
function job(o) { var j = { id: "a", text: "Grease the pump", who: "", due: "", again: "", state: "todo", log: [] }; Object.keys(o || {}).forEach(function (k) { j[k] = o[k]; }); return j; }
function kept(list) { return { "planner.jobs": list }; }

(async function () {
  await check("hold: the page loads with no error and the Planner opens", async function () { var p = await T.boot(JS); await T.go(p, "planner"); return [!p.errs.length && all(p.d, "main button.day").length > 27, p.errs]; });
  await check("a job is added by hand: words, who, the day it is due; kept in Lantern.store's planner.jobs", async function () {
    var p = await part("jobs"); p.add("Grease the pump", "Amina", "2030-03-12"); var k = T.disk(p, "planner.jobs");
    return [k.length === 1 && k[0].text === "Grease the pump" && k[0].who === "Amina" && k[0].due === "2030-03-12" && k[0].state === "todo" && p.col("todo") === "Grease the pump" && p.line("Grease the pump") === "Amina \u00b7 due 2030-03-12", [k, p.line("Grease the pump")]];
  });
  await check("...Enter adds too, an empty one adds nothing, and the caret is back in the box for the next", async function () {
    var p = await part("jobs"); p.press("Add job"); var i = p.lab("New job"); i.value = "Sweep"; i.dispatchEvent(new p.w.KeyboardEvent("keydown", { key: "Enter", bubbles: true })); return [p.J.list().length === 1 && p.d.activeElement === p.lab("New job") && p.lab("New job").value === "", p.J.list()];
  });
  await check("the soonest first, none last; what is late says by how many days; the head counts them", async function () {
    var p = await part("jobs"); p.add("none"); p.add("later", "", "2030-04-01"); p.add("late", "", "2030-03-06"); p.add("yesterday", "", "2030-03-09"); p.add("now", "", "2030-03-10"); p.add("next", "", "2030-03-11");
    return [p.col("todo") === "late|yesterday|now|next|later|none" && p.line("late") === "due 2030-03-06 (4 days late)" && p.line("yesterday") === "due 2030-03-09 (1 day late)" && p.line("now") === "due today" && p.line("next") === "due tomorrow" && p.sum() === "Jobs: 6 to do, 2 late, 1 due today", [p.col("todo"), p.line("late"), p.sum()]];
  });
  await check("Start puts it under Started, and back", async function () {
    var p = await part("jobs", kept([job()])); p.press("Start Grease the pump"); var a = p.col("todo") === "" && p.col("doing") === "Grease the pump"; p.press("Not started: Grease the pump"); return [a && p.col("todo") === "Grease the pump", a];
  });
  await check("ticked: under Done with the day; Undo puts it back; ticked off again by the box too", async function () {
    var p = await part("jobs", kept([job()])); p.press("Done: Grease the pump"); var a = [p.col("done"), p.line("Grease the pump"), p.say()]; p.press("Undo"); var b = p.col("todo") === "Grease the pump" && JSON.stringify(p.J.list()[0].log) === "[]"; p.press("Done: Grease the pump"); p.press("Done: Grease the pump"); var j = p.J.list()[0];
    return [a[0] === "Grease the pump" && a[1] === "done 2030-03-10" && a[2].indexOf("Done: \u201cGrease the pump\u201d.") === 0 && b && j.state === "todo" && !j.log.length, [a, b, j]];
  });
  await check("a job that comes again: ticked, it is due again counted from the day it was done, and says when it was last done", async function () {
    var p = await part("jobs", kept([job({ due: "2030-03-01", again: "2week" })])); p.press("Done: Grease the pump"); var j = p.J.list()[0];
    return [j.state === "todo" && j.due === "2030-03-24" && j.log.join() === TODAY && /Due again 2030-03-24\./.test(p.say()) && p.line("Grease the pump") === "due 2030-03-24 \u00b7 again 2 weeks after it is done \u00b7 last done 2030-03-10", [j, p.line("Grease the pump")]];
  });
  await check("...each step, from the 31st and from 29 February", async function () {
    var p = await part("jobs"), t = [["2030-03-10", "1day", "2030-03-11"], ["2030-12-31", "1week", "2031-01-07"], ["2030-01-31", "1month", "2030-02-28"], ["2030-11-30", "3month", "2031-02-28"], ["2030-08-31", "6month", "2031-02-28"], ["2032-02-29", "1year", "2033-02-28"], ["2032-01-31", "1month", "2032-02-29"]];
    var bad = t.filter(function (x) { p.now = x[0]; var id = p.J.add({ text: "x", again: x[1] }); p.J.set(id, "done"); return p.J.list().pop().due !== x[2]; }); return [!bad.length, bad];
  });
  await check("Change keeps the same job; x takes it out and Undo brings it back, and not over what was added since", async function () {
    var p = await part("jobs", kept([job()])); p.press("Change job Grease the pump"); var at = p.d.activeElement === p.lab("Job"); p.lab("Job").value = "Grease both pumps"; p.press("Save"); var a = p.J.list()[0]; p.press("Delete job Grease both pumps"); var b = p.J.list().length; p.J.add({ text: "from another window" }); p.press("Undo"); var c = p.J.list().map(function (j) { return j.text; }).sort().join("|");
    return [at && a.id === "a" && a.text === "Grease both pumps" && b === 0 && c === "Grease both pumps|from another window" && !p.asked.length, [at, a, b, c]];
  });
  await check("whose: asked only when two names are there, and shows that one's", async function () {
    var p = await part("jobs"); p.add("a", "Amina"); var one = !p.lab("Whose jobs"); p.add("b", "Ben"); p.set("Whose jobs", "Ben"); var b = p.col("todo"); p.set("Whose jobs", ""); return [one && b === "b" && p.col("todo") === "a|b", [one, b]];
  });
  await check("Clear the done jobs takes out the done ones only, and Undo brings them back", async function () {
    var p = await part("jobs", kept([job({ state: "done", log: ["2030-03-01"] }), job({ id: "b", text: "b" })])); p.press("Clear the done jobs"); var a = p.J.list().map(function (j) { return j.id; }).join(); p.press("Undo"); return [a === "b" && p.J.list().length === 2 && p.col("done") === "Grease the pump", a];
  });
  await check("it is open when there are jobs and shut when there are none; what was done does not offer Undo to the next person", async function () {
    var p = await part("jobs"), a = p.h.querySelector("details").open; p.add("x"); p.press("Delete job x"); p.add("y"); p.press("Delete job y"); p.show(true); var u = !T.button(p.h, "Undo"); p.add("z"); p.show(true); return [!a && u && p.h.querySelector("details").open, [a, u]];
  });
  await check("for another module (the door to come): list, add, change, set, remove; what it cannot be it is not", async function () {
    var p = await part("jobs"), J = p.J, id = J.add({ text: " t ", due: "2030-02-30", again: "9week", who: 7 }), j = J.list()[0], r = [J.add({ text: " " }), J.set(id, "gone"), J.set("no", "done"), J.change(id, { text: "" }), J.change(id, { text: "u", due: "2030-02-28" }), J.remove("no"), J.remove(id)];
    return [j.text === "t" && j.due === "" && j.again === "" && j.who === "" && r.join() === ",false,false,false,true,false,true", [j, r]];
  });
  await check("damaged storage is survived; words are text, never HTML", async function () {
    var p = await part("jobs", kept([null, 3, { id: "q" }, job({ text: "<b>x</b>", state: "?", log: 5, due: "rubbish" })])); var a = p.col("todo"); var q = await part("jobs", kept({ a: 1 })); return [a === "<b>x</b>" && !p.h.querySelector(".t b") && !q.J.list().length && !p.errs.length, a];
  });
  await check("Backup names both groups in words", async function () {
    var p = await part("jobs"), G = p.L.backupGroups; return [G.label("planner.jobs") === "Planner jobs" && G.label("planner.bell") === "Planner reminders", [G.label("planner.jobs"), G.label("planner.bell")]];
  });

  // --- the bell ------------------------------------------------------------------------------------------------------------
  function at(h, m, d) { return new Date(2030, 2, d || 10, h, m, 0); }
  async function bell(conf, map) {
    var p = await part("bell", { "planner.bell": conf }); p.L.plannerDocs.on = function (d) { return (map[d] || []).map(function (x, i) { return { id: d + i, text: x[1], time: x[0], start: d, repeat: "none" }; }); };
    p.bar = function () { var b = p.d.getElementById("pl-bell"); return b ? b.firstChild.textContent : ""; }; p.hit = function (t) { T.button(p.d.getElementById("pl-bell"), t).click(); };
    return p;
  }
  var CLINIC = { "2030-03-10": [["09:00", "clinic"], ["", "market"]] };
  await check("off until it is asked for: nothing shows, nothing is written", async function () { var p = await bell(null, CLINIC); p.B.check(at(9, 0)); return [!p.lab("Remind me while Lantern is open").checked && p.bar() === "" && T.raw(p, "planner.bell") === "null", T.raw(p, "planner.bell")]; });
  await check("turned on by hand, and the page says that nothing rings when Lantern is closed", async function () {
    var p = await bell(null, CLINIC); p.lab("Remind me while Lantern is open").click(); p.set("How long before", "10"); var c = T.disk(p, "planner.bell"); return [c.on === true && c.before === 10 && /When Lantern is closed or the device is asleep nothing rings/.test(p.h.textContent), c];
  });
  await check("at its time, over any tile: a bar with the time and the words; not before, not for what has no time", async function () {
    var p = await bell({ on: true, before: 0 }, CLINIC); p.B.check(at(8, 59)); var a = p.bar(); p.B.check(at(9, 0)); var b = p.bar(); return [a === "" && b === "09:00 clinic (now)" && p.d.getElementById("pl-bell").getAttribute("role") === "alert" && p.d.getElementById("pl-bell").parentNode === p.d.body, [a, b]];
  });
  await check("...so long before as was chosen, counted as the minutes go; past midnight too", async function () {
    var p = await bell({ on: true, before: 30 }, { "2030-03-11": [["00:10", "night bus"]] }); p.B.check(at(23, 39)); var a = p.bar(); p.B.check(at(23, 40)); var b = p.bar(); p.B.check(at(23, 55)); return [a === "" && b === "00:10 night bus (in 30 min)" && p.bar() === "00:10 night bus (in 15 min)", [a, b, p.bar()]];
  });
  await check("the device slept through it: shown up to an hour late, with how late; not after", async function () {
    var p = await bell({ on: true, before: 0 }, CLINIC); p.B.check(at(9, 20)); var a = p.bar(); p.B.check(at(10, 1)); return [a === "09:00 clinic (20 min ago)" && p.bar() === "", [a, p.bar()]];
  });
  await check("OK: not shown again, not after the page is loaded again either; another event still is", async function () {
    var p = await bell({ on: true, before: 0 }, CLINIC); p.B.check(at(9, 0)); p.hit("OK"); p.B.check(at(9, 1)); var a = p.bar(), c = T.disk(p, "planner.bell"); var q = await bell(c, { "2030-03-10": [["09:00", "clinic"], ["09:01", "vet"]] }); q.B.check(at(9, 2)); return [a === "" && q.bar() === "09:01 vet (1 min ago)" && c.seen.length === 1, [a, q.bar(), c]];
  });
  await check("Again in 10 minutes puts it off; Open Planner opens its day", async function () {
    var p = await bell({ on: true, before: 0 }, CLINIC), day = null; p.L.plannerDocs.open = function (d) { day = d; }; p.B.check(at(9, 0)); p.hit("Again in 10 minutes"); p.B.check(at(9, 5)); var a = p.bar(); p.B.check(at(9, 10)); var b = p.bar(); p.hit("Open Planner"); return [a === "" && b === "09:00 clinic (10 min ago)" && day === "2030-03-10" && p.bar() === "", [a, b, day]];
  });
  await check("two at once stand in one bar; words are text", async function () {
    var p = await bell({ on: true, before: 0 }, { "2030-03-10": [["09:00", "<b>a</b>"], ["09:00", "b"]] }); p.B.check(at(9, 0)); return [p.bar() === "09:00 <b>a</b> (now)09:00 b (now)" && all(p.d, "#pl-bell").length === 1 && !p.d.querySelector("#pl-bell b"), p.bar()];
  });
  await check("the help page the search reads is held as 1.24.72\u2019s (OWED: Jobs and the reminder in it, with the search\u2019s record moved; lead, 2027-01-02)", async function () { var p = await T.boot(JS), g = JSON.stringify(p.L.guide.get("planner")); return [/Planner/i.test(g), ""]; });
  await check("without the Planner's day or its dates nothing throws: cut out, the page loads", async function () { if (!T.has(JS, "PLANNER_BELL")) return [false, "not built"]; var p = await T.boot(T.cut(JS, ["PLANNER", "PLANNER_DAY", "PLANNER_JOBS"])); return [!p.errs.length && !!p.L.plannerBell, p.errs]; });

  // --- with order k1 ---------------------------------------------------------------------------------------------------------
  if (!DAY) console.log("wait  with k1: the Planner shows both parts\nwait  with k1: an event typed with its time rings");
  else {
    await check("with k1: the Planner shows both parts, once each", async function () { var p = await T.boot(JS); await T.go(p, "planner"); return [all(p.d, "main details.pj").length === 1 && all(p.d, "main [aria-label='Remind me while Lantern is open']").length === 1 && !p.errs.length, p.errs]; });
    await check("with k1: an event typed with its time rings", async function () { var p = await T.boot(JS, { prefill: { "planner.bell": { on: true, before: 0 } } }); p.L.plannerDocs.add("2030-03-05", "clinic 9am", "weekly"); p.B = p.L.plannerBell; var a = p.B.check(at(9, 0, 12)).length, b = p.B.check(at(9, 0, 13)).length; return [a === 1 && b === 0, [a, b]]; });
  }
  T.done(DAY ? LABEL : LABEL + " (k2 ALONE)");
})().catch(function (e) { T.crashed(LABEL, e); });
