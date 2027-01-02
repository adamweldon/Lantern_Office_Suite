// planner_events_1273.js -- order k1 of 2027-01-01 (PLANNER, PLANNER_DATES, PLANNER_DAY: an event with a time, changed, repeated in more
// ways, taken out for one day), written before it was built. agent/orders/2027-01-01-planner/. "hold" rows are right today and must stay so.
// Every day here is named (1999 to 2103) or worked out from the page's own Lantern.today(): nothing depends on the year the computer is in.
// The expected days were worked out apart from Lantern, with Python's calendar module.
// Usage: node tests/planner_events_1273.js [candidate inner source]
"use strict";
var T = require("./lesson_study_1268_shared.js");
var JS = T.JS, check = T.check, all = T.all, sleep = T.sleep, LABEL = "PLANNER EVENTS";

function change(p, n, v) { n.value = v; var e = p.d.createEvent("Event"); e.initEvent("change", true, false); n.dispatchEvent(e); }
function lab(p, name) { return p.d.querySelector("main [aria-label='" + name + "']"); }
function rows(p) { return all(p.d, "main .pl-row").map(function (r) { return r.querySelector(".grow").textContent; }); }
function texts(p, d) { return p.L.plannerDocs.on(d).map(function (e) { return e.text; }).join("|"); }
function shown(n) { for (; n && n.style; n = n.parentNode) if (n.style.display === "none") return false; return true; }
async function planner(d, prefill, source) {
  var p = await T.boot(source || JS, { prefill: prefill || {} });
  p.P = p.L.plannerDocs; p.P.open(d); await sleep(60);
  p.add = function (text, o) { o = o || {}; T.type(p, lab(p, "New event"), text); if (o.time) lab(p, "Time").value = o.time; if (o.cycle) change(p, lab(p, "Repeat"), o.cycle); if (o.last) lab(p, "Last day").value = o.last; T.button(p.d.querySelector("main"), "Add").click(); };
  p.press = function (t) { var b = T.button(p.d.querySelector("main"), t); if (!b) throw new Error("no button " + t); b.click(); };
  p.say = function () { var s = p.d.getElementById("pl-say"); return s ? s.textContent : "no #pl-say"; };
  return p;
}
function on(ev, start, list) { return { "planner.events": (function () { var m = {}; ev.id = "e"; m[start] = [ev]; return m; })() }; }

(async function () {
  await check("hold: an event kept by 1.24.72 is on its days: once, every day, every week, every year", async function () {
    var p = await T.boot(JS, { prefill: { "planner.events": { "2030-05-07": [{ id: "a", text: "once", repeat: "none" }, { id: "b", text: "day", repeat: "daily" }, { id: "c", text: "week", repeat: "weekly" }, { id: "d", text: "year", repeat: "yearly" }, { id: "e", text: "bare" }] } } });
    var r = ["2030-05-06", "2030-05-07", "2030-05-08", "2030-05-14", "2031-05-07"].map(function (d) { return texts(p, d); });
    return [r.join("/") === "/once|day|week|year|bare/day/day|week/day|week|year" || r, r];
  });
  await check("hold: add, on, remove as MAKE PLAN uses them", async function () {
    var p = await T.boot(JS), P = p.L.plannerDocs, id = P.add("2030-01-07", "Grease", "weekly"), e = P.on("2030-01-14")[0]; var a = e.id === id && e.text === "Grease" && e.repeat === "weekly" && e.start === "2030-01-07";
    P.add("2030-01-07", "Odd", "rubbish"); var b = texts(p, "2030-01-08") === ""; P.remove("2030-01-07", id); return [a && b && texts(p, "2030-01-07") === "Odd", e];
  });
  await check("hold: the first text box of the tile is New event, and Add keeps what is typed on the day shown", async function () {
    var p = await planner("2030-05-07"); var i = all(p.d, "main input").filter(function (x) { return !x.getAttribute("type") || x.type === "text"; })[0]; p.add("clinic");
    return [i.getAttribute("aria-label") === "New event" && texts(p, "2030-05-07") === "clinic" && Object.keys(T.disk(p, "planner.events")).join() === "2030-05-07", T.disk(p, "planner.events")];
  });

  // --- which days -------------------------------------------------------------------------------------------------------
  function days(name, ev, start, yes, no) {
    return check(name, async function () {
      var p = await T.boot(JS, { prefill: on(ev, start) });
      var bad = yes.filter(function (d) { return p.L.plannerDocs.on(d).length !== 1; }).concat(no.filter(function (d) { return p.L.plannerDocs.on(d).length !== 0; }));
      return [!bad.length, bad];
    });
  }
  await days("every month from the 31st: the last day of a shorter month, not left out (rent)", { text: "x", repeat: "monthly" }, "2030-01-31", ["2030-02-28", "2030-03-31", "2030-04-30", "2032-02-29"], ["2030-02-27", "2030-03-28", "2030-03-30", "2032-02-28", "2030-05-01"]);
  await days("every year from 29 February: 28 February in a year without one (2100 has none)", { text: "x", repeat: "yearly" }, "2096-02-29", ["2097-02-28", "2100-02-28", "2104-02-29"], ["2097-03-01", "2104-02-28", "2100-03-01"]);
  await days("every 2 weeks, over a change of the clocks and a new year", { text: "x", repeat: "weekly", every: 2 }, "2030-12-24", ["2030-12-24", "2031-01-07", "2031-04-01", "2031-04-15"], ["2030-12-31", "2031-01-14", "2031-04-08", "2030-12-10"]);
  await days("every 4 weeks", { text: "x", repeat: "weekly", every: 4 }, "2030-01-01", ["2030-01-29", "2030-02-26"], ["2030-01-15", "2030-02-01"]);
  await days("every 3 months from 30 November: 28 February, then the 30th again", { text: "x", repeat: "monthly", every: 3 }, "2030-11-30", ["2031-02-28", "2031-05-30", "2031-08-30"], ["2030-12-30", "2031-01-30", "2031-03-30", "2031-05-28"]);
  await days("every 6 months", { text: "x", repeat: "monthly", every: 6 }, "2030-03-15", ["2030-09-15", "2031-03-15"], ["2030-06-15", "2031-01-15"]);
  await days("Monday to Friday", { text: "x", repeat: "daily", only: "12345" }, "2030-05-06", ["2030-05-06", "2030-05-10", "2030-05-13"], ["2030-05-11", "2030-05-12", "2030-05-03"]);
  await days("every month on the second Tuesday", { text: "x", repeat: "monthly", nth: true }, "2030-05-14", ["2030-06-11", "2030-07-09", "2030-10-08"], ["2030-06-14", "2030-06-04", "2030-06-18"]);
  await days("...from a fifth Tuesday: the last one of each month", { text: "x", repeat: "monthly", nth: true }, "2030-04-30", ["2030-05-28", "2030-07-30", "2030-06-25"], ["2030-05-30", "2030-07-23", "2030-06-30"]);
  await days("until its last day, and not after; not on a day taken out", { text: "x", repeat: "daily", until: "2030-05-10", skip: ["2030-05-08"] }, "2030-05-06", ["2030-05-06", "2030-05-07", "2030-05-09", "2030-05-10"], ["2030-05-08", "2030-05-11"]);
  await check("the kinds of repeat: each code is kept so that 1.24.72 still shows the event (its repeat is one of the five it knows)", async function () {
    var p = await T.boot(JS), P = p.L.plannerDocs, codes = (p.L.plannerDates ? p.L.plannerDates.CYCLES : []).map(function (c) { return c[0]; });
    var bad = codes.filter(function (c) { var id = P.add("2030-05-06", c, c), e = P.get("2030-05-06", id); return !/^(none|daily|weekly|monthly|yearly)$/.test(e.repeat) || P.on("2030-05-06").filter(function (x) { return x.id === id; })[0].cycle !== c; });
    return [codes.join() === "none,daily,weekdays,weekly,weekly2,weekly4,monthly,monthlyday,monthly3,monthly6,yearly" && !bad.length, [codes, bad]];
  });

  // --- the time ----------------------------------------------------------------------------------------------------------
  var READ = { "clinic 9am": "09:00", "bus 6:30am": "06:30", "9am clinic": "09:00", "Clinic at 9 am": "09:00", "meeting 2 pm": "14:00", "2 pm, meeting": "14:00", "12pm lunch": "12:00", "feed calves 12am": "00:00", "assembly 9.30am": "09:30", "call Sam at 14:30": "14:30",
    "08:15 school bus": "08:15", "parents' evening 5pm-7pm": "17:00", "open day 9am to 4pm": "09:00", "lunch at noon": "12:00", "Vet 10 a.m.": "10:00", "market (7am)": "07:00", "exam 11:45 AM hall 2": "11:45" };
  var NOT = ["pay rent", "room 9", "mix bleach 1:10", "1:10 mix for the pump", "Read Matthew 18:20", "John 12:15", "at 3:30 fetch the children", "9-11am clinic", "9 to 11am clinic", "closed until 5pm", "pay before 5pm", "return keys by 5pm", "not at 9am", "9am and 5pm milking",
    "9am, 1pm, 5pm milking", "13pm", "0am", "9:75am", "25:00 start", "I am 9", "give 2 am tablets to ward 3", "ratio at 1:10", "serial 12:34:56", "spam 4 ampoules", "$5pm", "week 12", "2027-01-05", "10 amps", "the 7am-ish one and 7pm"];
  await check("a time is read from the words where it is sure (" + Object.keys(READ).length + " right ones)", async function () {
    var p = await T.boot(JS), D = p.L.plannerDates, bad = Object.keys(READ).filter(function (t) { return D.readTime(t) !== READ[t]; }).map(function (t) { return t + " -> " + D.readTime(t); }); return [!bad.length, bad];
  });
  await check("...and nothing is read where it may be something else, or which time is not sure (" + NOT.length + ")", async function () {
    var p = await T.boot(JS), D = p.L.plannerDates, bad = NOT.filter(function (t) { return D.readTime(t) !== ""; }).map(function (t) { return t + " -> " + D.readTime(t); }); return [!bad.length, bad];
  });
  await check("MAKE PLAN's own entry with a time in its words has the time, its words untouched", async function () {
    var p = await T.boot(JS), L = p.L, today = L.today(), act = L.aiActions.filter(function (a) { return a.id === "plan"; })[0];
    act.build({ title: "x", lines: ["today | Clinic at 9am | every week", "today | Drain the tank | every day"], closed: true }).open(); var r = L.plannerDocs.on(today);
    return [r.length === 2 && r[0].text === "Drain the tank" && r[0].time === "" && r[1].text === "Clinic at 9am" && r[1].time === "09:00", r];
  });
  await check("a day is in the order of its times, what has none first; the time stands before the words", async function () {
    var p = await planner("2030-05-07"); p.add("vet 2 pm"); p.add("market"); p.add("bus", { time: "06:30" }); p.add("clinic 9am");
    return [rows(p).join("|") === "market|06:30 bus|09:00 clinic 9am|14:00 vet 2 pm", rows(p)];
  });
  await check("Coming up says the time too", async function () {
    var p = await planner(null); p.add("bus", { time: "06:30" }); p.add("market");
    var t = all(p.d, "main p").map(function (x) { return x.textContent; }); return [t.indexOf("Today 06:30 \u2014 bus") >= 0 && t.indexOf("Today \u2014 market") >= 0, t.slice(0, 6)];
  });

  // --- adding, changing, taking out ----------------------------------------------------------------------------------------
  await check("the last day is asked only for what repeats, and holds; one before the first is refused in words, and nothing is lost", async function () {
    var p = await planner("2030-05-07"), a = shown(lab(p, "Last day")); change(p, lab(p, "Repeat"), "weekly"); var b = shown(lab(p, "Last day"));
    p.add("course", { cycle: "weekly", last: "2030-05-01" }); var c = p.say(), d = lab(p, "New event").value; p.add("course", { cycle: "weekly", last: "2030-05-21" });
    return [!a && b && c === "The last day is before the first." && d === "course" && texts(p, "2030-05-21") === "course" && texts(p, "2030-05-28") === "" && /every week, until 2030-05-21/.test(rows(p)[0]), [a, b, c, d, rows(p)]];
  });
  await check("Monday to Friday added on a Saturday starts on the Monday, shows it and says so", async function () {
    var p = await planner("2030-05-11"); p.add("school", { cycle: "weekdays" }); return [p.say() === "It starts on Monday, 2030-05-13." && rows(p).length === 1 && Object.keys(T.disk(p, "planner.events")).join() === "2030-05-13", [p.say(), rows(p)]];
  });
  await check("Change: the words, the day and the time of one event, kept as the same event; the caret is in the words", async function () {
    var p = await planner("2030-05-07"); p.add("clinic 9am"); var id = p.P.on("2030-05-07")[0].id; p.press("Change"); var f = lab(p, "Event"), at = p.d.activeElement === f, was = [f.value, lab(p, "Day").value, p.d.querySelector("#pl-form [aria-label='Time']").value].join();
    T.type(p, f, "Clinic, Dr Okoro"); lab(p, "Day").value = "2030-05-09"; p.d.querySelector("#pl-form [aria-label='Time']").value = "10:15"; p.press("Save"); var e = p.P.on("2030-05-09");
    return [at && was === "clinic 9am,2030-05-07,09:00" && e.length === 1 && e[0].id === id && e[0].time === "10:15" && texts(p, "2030-05-07") === "" && /Events on 2030-05-09/.test(p.d.querySelector("main").textContent), [was, e]];
  });
  await check("...Cancel changes nothing; no words, or no day, is said and nothing changes", async function () {
    var p = await planner("2030-05-07"); p.add("clinic"); p.press("Change"); T.type(p, lab(p, "Event"), "x"); p.press("Cancel"); var a = texts(p, "2030-05-07"); p.press("Change"); T.type(p, lab(p, "Event"), "  "); p.press("Save"); var b = p.say(); T.type(p, lab(p, "Event"), "y"); lab(p, "Day").value = ""; p.press("Save");
    return [a === "clinic" && b === "Write what the event is." && p.say() === "Choose a day." && texts(p, "2030-05-07") === "clinic", [a, b, p.say()]];
  });
  await check("...a time taken out stays out, though the words still say one", async function () {
    var p = await planner("2030-05-07"); p.add("clinic 9am"); p.press("Change"); p.d.querySelector("#pl-form [aria-label='Time']").value = ""; p.press("Save"); return [p.P.on("2030-05-07")[0].time === "" && rows(p).join() === "clinic 9am", p.P.on("2030-05-07")];
  });
  var WEEK = function () { return on({ text: "market", repeat: "weekly", skip: ["2030-05-21", "2030-06-04"] }, "2030-05-07"); };
  async function series(day, scope, set) { var p = await planner(day, WEEK()); p.press("Change"); var s = p.d.getElementById("pl-scope"); p.first = s.value; p.scopes = all(s, "option").map(function (o) { return o.textContent; }).join("|"); change(p, s, scope); set(p); p.press("Save"); return p; }
  await check("a repeating event, Only this day (the choice that stands): that day moves, the series stays", async function () {
    var p = await series("2030-05-14", "one", function (p) { p.hid = !shown(p.d.querySelector("#pl-form [aria-label='Repeat']")); lab(p, "Day").value = "2030-05-15"; });
    var r = ["2030-05-07", "2030-05-14", "2030-05-15", "2030-05-21", "2030-05-22", "2030-05-28"].map(function (d) { return texts(p, d); }).join("/"); return [p.first === "one" && p.hid && p.scopes === "Only this day|This and later days|The whole series" && r === "market//market///market", [p.first, p.scopes, r]];
  });
  await check("...This and later days: the earlier days stay as they were, days taken out stay out", async function () {
    var p = await series("2030-05-28", "later", function (p) { T.type(p, lab(p, "Event"), "big market"); lab(p, "Day").value = "2030-05-29"; });
    var r = ["2030-05-14", "2030-05-21", "2030-05-28", "2030-05-29", "2030-06-04", "2030-06-05", "2030-06-12"].map(function (d) { return texts(p, d); }).join("/"); return [r === "market///big market///big market", r];
  });
  await check("...The whole series: every day of it moves by as much as this one; the same event", async function () {
    var p = await series("2030-05-28", "all", function (p) { lab(p, "Day").value = "2030-05-29"; });
    var r = ["2030-05-07", "2030-05-08", "2030-05-15", "2030-05-22", "2030-05-29", "2030-06-05"].map(function (d) { return texts(p, d); }).join("/"); return [r === "/market/market//market/" && p.P.on("2030-05-08")[0].id === "e", r];
  });
  await check("taking one out: at once, said, and Undo puts it back as it was (its time and id)", async function () {
    var p = await planner("2030-05-07"); p.add("clinic", { time: "09:00" }); var was = JSON.stringify(T.disk(p, "planner.events")); p.press("\u00d7"); var a = p.P.on("2030-05-07").length, b = p.say(); p.press("Undo");
    return [!p.asked.length && a === 0 && b.indexOf("Deleted \u201cclinic\u201d.") === 0 && JSON.stringify(T.disk(p, "planner.events")) === was && /is back/.test(p.say()), [a, b, p.say(), p.asked]];
  });
  await check("taking out of a series asks which days: this one, this and later, all, or keep it; each can be undone", async function () {
    var out = [], p, was, c = [["Only this day", "market//market"], ["This and later days", "market//"], ["The whole series", "//"]], i, r;
    for (i = 0; i < 3; i++) { p = await planner("2030-05-14", WEEK()); was = ["2030-05-07", "2030-05-14", "2030-05-28"]; p.press("\u00d7"); p.press("Keep it"); p.press("\u00d7"); p.press(c[i][0]); r = was.map(function (d) { return texts(p, d); }).join("/"); p.press("Undo"); out.push(r === c[i][1] && was.map(function (d) { return texts(p, d); }).join("/") === "market/market/market"); }
    return [out.join() === "true,true,true", out];
  });
  await check("...on the first day of a series, This and later days is not offered (it is the whole series)", async function () {
    var p = await planner("2030-05-07", WEEK()); p.press("\u00d7"); return [!T.button(p.d.querySelector("main"), "This and later days") && !!T.button(p.d.querySelector("main"), "The whole series"), ""];
  });
  await check("the question, the open form and the offer of Undo do not stand on another day, nor for the next person who opens the tile", async function () {
    var p = await planner("2030-05-07"); p.add("clinic"); p.add("vet"); p.press("\u00d7"); p.press("Change"); all(p.d, "main button.day").filter(function (b) { return b.textContent === "9"; })[0].click(); var a = !p.d.getElementById("pl-form");
    all(p.d, "main button.day").filter(function (b) { return b.textContent === "7"; })[0].click(); var b = !p.d.getElementById("pl-form"); p.press("\u00d7"); await T.go(p, "help"); p.P.open("2030-05-07"); await sleep(60); return [a && b && !p.d.getElementById("pl-undo"), [a, b]];
  });
  await check("every control of the day has a name, and two events' buttons are told apart", async function () {
    var p = await planner("2030-05-07"); p.add("clinic"); p.add("vet"); var n = all(p.d, "main .pl-row button").map(function (b) { return b.getAttribute("aria-label"); });
    return [n.join("|") === "Change clinic|Delete clinic|Change vet|Delete vet" && all(p.d, "main input, main select").every(function (x) { return x.getAttribute("aria-label"); }) && p.d.getElementById("pl-say").getAttribute("role") === "status", n];
  });
  await check("words are text, never HTML; a damaged entry does not stop the calendar", async function () {
    var p = await planner("2030-05-07", { "planner.events": { "2030-05-07": [{ id: "a", text: "<b>x</b>", repeat: "weekly" }, null], "2030-05-08": "rubbish", "junk": [{ id: "q", text: "q", repeat: "daily" }] } }); return [rows(p).join().indexOf("<b>x</b>") === 0 && !p.d.querySelector("main .pl-row .t b") && !p.errs.length, [rows(p), p.errs]];
  });
  await check("a place for other modules: Lantern.plannerParts = [{id, draw(host, {date, fresh, again})}]; one that throws is passed over", async function () {
    var p = await T.boot(JS), got = [], L = p.L; L.plannerParts = [{ id: "bad", draw: function () { throw new Error("x"); } }, { id: "t", draw: function (h, api) { got.push([api.date, api.fresh]); var n = p.d.createElement("i"); n.id = "part"; n.textContent = "part"; h.appendChild(n); p.again = api.again; } }];
    L.plannerDocs.open("2030-05-07"); await sleep(60); if (!got.length) return [false, "the hook is not read"]; p.again(); var n = all(p.d, "main #part");
    return [n.length === 1 && JSON.stringify(got) === '[["2030-05-07",true],["2030-05-07",false]]' && !p.errs.length, [got, p.errs]];
  });
  await check("the help page says it truly: change, the time, which days of a series", async function () {
    var p = await T.boot(JS), g = JSON.stringify(p.L.guide.get("planner")), c = JSON.stringify(p.L.guide.get("timer")); return [/Change/.test(g) && /Only this day/.test(g) && /Undo/.test(g) && /last day of (the|a shorter) month/i.test(g) && !/removes the whole series/.test(g) && /Countdown/.test(c), ""];
  });
  await check("with PLANNER_DAY cut out the tile still opens, with its calendar", async function () {
    if (!T.has(JS, "PLANNER_DAY")) return [false, "not built"]; var p = await planner("2030-05-07", {}, T.cut(JS, ["PLANNER_DAY"])); return [all(p.d, "main button.day").length > 27 && !p.errs.length, p.errs];
  });
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
