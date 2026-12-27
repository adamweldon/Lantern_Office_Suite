// lesson_pack_1268.js -- order u3 of 2026-12-26 (LESSON_PACK: chosen lessons as one page to give away), written
// before it was built. agent/orders/2026-12-26-study/. "hold" rows are right today and must stay so. Where
// Lantern.lessonNotes.source is missing or the stub's ("none" for every lesson), a stand-in of u1's rule answers.
// Usage: node tests/lesson_pack_1268.js [candidate inner source]   (or LANTERN_INNER=...)
"use strict";
var T = require("./lesson_study_1268_shared.js");
var JS = T.JS, ok = T.ok, check = T.check, part = T.part, boot = T.boot, all = T.all;
var LABEL = "LESSON PACK";
var NONE = "This lesson has no list of sources that Lantern can show here. That does not mean it is wrong. Look in its own words: some lessons say there what they were taken from.";   // by the ruling of 2026-12-26, round 2
var MANURE = "Source: United States federal regulations, 7 CFR 205.203(c); USDA (AMS), Soil Building - Manures and Composts.";
var COUNTED = ["table", "li", "sup", "sub", "svg", "br"];

async function page(o) {
  var p = await boot(JS, o), L = p.L, ML = L.mathLessons;
  var n = L.lessonNotes || (L.lessonNotes = {});
  var s = n.source && n.source("health_ors");
  if (!s || s.kind !== "listed") {
    p.stand = true;
    n.source = function (k) {
      var g = ML.get(k);
      return g && g.sources ? { kind: "listed", text: g.sources } : k === "farm_manure" ? { kind: "text", text: MANURE } : { kind: "none", text: "" };
    };
  }
  return p;
}
function P(p) { if (!p.L.lessonPack) throw new Error("Lantern.lessonPack is missing"); return p.L.lessonPack; }
function parse(p, html) { return new p.w.DOMParser().parseFromString(html, "text/html"); }
// the lesson's own html, read by the same parser, with data-lesson taken out
function own(p, key) {
  var d = parse(p, "<!DOCTYPE html><body><div id=\"x\">" + p.L.mathLessons.get(key).html + "</div></body>"), x = d.getElementById("x");
  all(x, "[data-lesson]").forEach(function (e) { e.removeAttribute("data-lesson"); });
  return x;
}
function sections(doc) { return all(doc, "section").filter(function (s) { return /^lesson-\d+$/.test(s.id); }); }
// the p.source Lantern puts under a lesson: a direct child, the last element of the section
function sourceOf(sec) { var l = sec.lastElementChild; return l && l.tagName === "P" && l.classList.contains("source") ? l : null; }
// the lesson part: the section without its h2 and its source line
function partOf(sec) {
  var c = sec.cloneNode(true), h = c.firstElementChild, s = sourceOf(c);
  if (h && h.tagName === "H2") c.removeChild(h);
  if (s) c.removeChild(s);
  return c;
}
function times(s, re) { return (String(s).match(re) || []).length; }
function decode(p, s) { var e = p.d.createElement("textarea"); e.innerHTML = s; return e.value; }
function spy(p) { var calls = []; p.L.download = function (name, text, mime) { calls.push({ name: name, text: text, mime: mime }); }; return calls; }

(async function () {
  ok("LESSON_PACK is in the file", T.has(JS, "LESSON_PACK"));
  await check("Lantern.lessonPack has html and save", async function () {
    var p = await boot(JS), k = p.L.lessonPack;
    return [!!k && typeof k.html === "function" && typeof k.save === "function", typeof k];
  });
  await check("hold: the lessons hold 26 drawings, 501 list items and 7 line breaks, and no script or data of another place", async function () {
    var p = await boot(JS), ML = p.L.mathLessons, h = ML.list().map(function (l) { return ML.get(l.key).html; }).join("\n");
    var d = parse(p, "<body>" + h + "</body>");
    var n = [d.querySelectorAll("svg").length, d.querySelectorAll("li").length, d.querySelectorAll("br").length, d.querySelectorAll("table").length, times(h, /<script|src=/gi)];
    return [n.join() === "26,501,7,0,0", n];
  });

  // --- all 311 -----------------------------------------------------------------------------------------------------
  await part("the page of all 311 lessons", async function () {
    var p = await page(), ML = p.L.mathLessons, keys = ML.list().map(function (l) { return l.key; });
    var html = P(p).html(keys), doc = parse(p, html), secs = sections(doc);
    ok("all 311: a section each, lesson-1 to lesson-311, in the order given, each under its title",
      secs.length === 311 && secs.every(function (s, i) { var h = s.firstElementChild; return s.id === "lesson-" + (i + 1) && h && h.tagName === "H2" && h.textContent === decode(p, ML.get(keys[i]).title); }),
      [secs.length, html.length]);
    var text = [], counts = [], same = [], kept = [], listed = 0, none = 0, extra = [], src = [];
    secs.forEach(function (s, i) {
      var key = keys[i], mine = own(p, key), sl = sourceOf(s), sources = ML.get(key).sources;
      var lp = partOf(s);
      if (lp.textContent.trim() !== mine.textContent.trim()) text.push(key);
      if (COUNTED.some(function (t) { return lp.querySelectorAll(t).length !== mine.querySelectorAll(t).length; })) counts.push(key);
      if (s.innerHTML.indexOf(mine.innerHTML.trim()) < 0) kept.push(key);
      if (sources) { listed++; if (!sl || sl.textContent !== sources) src.push(key); }
      else if (key === "farm_manure") { if (sl) src.push(key); }
      else { none++; if (!sl || sl.textContent !== NONE) src.push(key); }
      if (all(s, "p.source").length !== (sl ? 1 : 0)) extra.push(key);
    });
    var full = secs.length === 311;
    ok("all 311: the text read back from the page is the lesson's text, character for character", full && !text.length, text.slice(0, 5));
    ok("all 311: the tables, list items, raised and lowered figures, drawings and line breaks are the lessons' own", full && !counts.length, counts.slice(0, 5));
    ok("all 311: each lesson's own html stands there unchanged but for data-lesson", full && !kept.length, kept.slice(0, 5));
    ok("all 311: 26 drawings in the page", secs.length === 311 && doc.querySelectorAll("section svg").length === 26, doc.querySelectorAll("section svg").length);
    ok("sources: 42 listed stand whole under their lessons, 268 say none is listed, farm_manure has nothing added",
      full && !src.length && !extra.length && listed === 42 && none === 268 && doc.querySelectorAll("p.source").length === 310, [listed, none, src.slice(0, 5), doc.querySelectorAll("p.source").length]);
    var own_ = keys.map(function (k) { return ML.get(k).html.replace(/\sdata-lesson=("[^"]*"|'[^']*'|[^\s>]+)/g, "") + "\n" + ML.get(k).sources; }).join("\n");
    var over = [["data-lesson", /data-lesson/gi], ["<script", /<script/gi], ["http", /http/gi], ["src=", /src\s*=/gi], ["<link", /<link[\s>]/gi], ["url(", /url\(/gi]].filter(function (x) {
      return times(html, x[1]) > (x[0] === "data-lesson" ? 0 : times(own_, x[1]));
    }).map(function (x) { return [x[0], times(html, x[1])]; });
    ok("all 311: no data-lesson, script, address or picture file beyond what the lessons' own text holds", full && !over.length, over);
    var claim = /checked|verified|reviewed/gi, have = times(doc.body.textContent, claim), lessons = times(keys.map(function (k) { return own(p, k).textContent + "\n" + ML.get(k).sources; }).join("\n"), claim);
    ok("all 311: not one word more that a lesson was checked than the lessons' own", full && have === lessons, [have, lessons]);
    var links = all(doc, "a[href^='#lesson-']");
    ok("the list of titles at the top links every one", links.length === 311 && links.every(function (a, i) { return a.getAttribute("href") === "#lesson-" + (i + 1) && a.textContent === decode(p, ML.get(keys[i]).title); }), links.length);
    T.closeAll();
  });

  // --- the document -----------------------------------------------------------------------------------------------
  await check("the page: doctype, lang en, utf-8, a viewport line, its title and heading, one style in the head", async function () {
    var p = await page(), html = P(p).html(["farm_soil", "health_ors"]), d = parse(p, html);
    var good = /^<!DOCTYPE html>/i.test(html) && d.documentElement.getAttribute("lang") === "en" && !!d.querySelector("head meta[charset]") && /utf-8/i.test(d.querySelector("head meta[charset]").getAttribute("charset")) &&
      !!d.querySelector("head meta[name='viewport']") && d.title === "Lessons from Lantern" && d.querySelector("h1").textContent === "Lessons from Lantern" && d.querySelectorAll("style").length === 1 && d.querySelectorAll("head style").length === 1;
    return [good, html.slice(0, 300)];
  });
  await check("it says from which Lantern and on what day, and that a later one may have corrected a lesson", async function () {
    var p = await page(), d = parse(p, P(p).html(["farm_soil"]));
    var want = "Copied from Lantern " + p.L.version + " on " + p.L.today() + ". A later Lantern may have corrected a lesson.";
    return [all(d, "p").some(function (e) { return e.textContent === want; }), want];
  });
  await check("one lesson: no list of titles", async function () {
    var p = await page(), d = parse(p, P(p).html(["farm_soil"]));
    return [sections(d).length === 1 && !d.querySelector("a[href^='#lesson-']"), sections(d).length];
  });
  await check("a title with an entity reads as it should: the raised 2, and one \"&\" in Chickens & eggs", async function () {
    var p = await page(), ML = p.L.mathLessons, list = ML.list();
    var eggs = list.filter(function (l) { return /^Chickens (&|&amp;) eggs/.test(l.title); })[0];
    var html = P(p).html(["geo_pythag", eggs.key]), d = parse(p, html), h = all(d, "section h2").map(function (e) { return e.textContent; });
    return [h.length === 2 && h[0] === "Right triangles (a\u00b2 + b\u00b2 = c\u00b2)" && /^Chickens & eggs/.test(h[1]) && !/&amp;(amp|sup2);/.test(html), h];
  });
  await check("keys that are not lessons are left out, a key twice stands once, in the order given", async function () {
    var p = await page(), d = parse(p, P(p).html(["nope", "ratio_intro", "farm_soil", "ratio_intro"]));
    var h = all(d, "section h2").map(function (e) { return e.textContent; });
    return [sections(d).length === 2 && h[0] === decode(p, p.L.mathLessons.get("ratio_intro").title) && h[1] === decode(p, p.L.mathLessons.get("farm_soil").title), h];
  });
  await check("nothing to give: html is \"\", save is false and no file is made", async function () {
    var p = await page(), calls = spy(p);
    var good = P(p).html([]) === "" && P(p).html(["nope"]) === "" && P(p).save([]) === false && P(p).save(["nope"]) === false;
    return [good && !calls.length, [good, calls.length]];
  });
  await check("nothing of a person's is in it: notes, questions and answers stay at home", async function () {
    var rows = ["farm_soil", "health_ors"].map(function (k) { return { key: k, title: "MYSECRET title", day: "2026-12-26", note: "MYSECRET note", question: "MYSECRET q", answer: "MYSECRET a", kept: true }; });
    var p = await page({ prefill: { "study.lessons": rows } }), calls = spy(p);
    var html = P(p).html(["farm_soil", "health_ors"]), before = T.raw(p, "study.lessons");
    P(p).save(["farm_soil", "health_ors"]);
    return [html.length > 500 && html.indexOf("MYSECRET") < 0 && calls.length === 1 && calls[0].text.indexOf("MYSECRET") < 0 && before === JSON.stringify(rows), [html.length, html.indexOf("MYSECRET")]];
  });
  await check("save: one file, Lantern-lessons-<today>.html, text/html, with what html gives; true", async function () {
    var p = await page(), calls = spy(p), r = P(p).save(["farm_soil"]), c = calls[0] || {};
    return [r === true && calls.length === 1 && c.name === "Lantern-lessons-" + p.L.today() + ".html" && c.mime === "text/html;charset=utf-8" && c.text === P(p).html(["farm_soil"]) && c.text.length > 300, [r, calls.length, c.name, c.mime]];
  });
  await check("without lessonNotes: a lesson that has sources still shows them whole, one without says nothing", async function () {
    var p = await boot(T.cut(JS, ["LESSON_NOTES"]));
    delete p.L.lessonNotes;
    var d = parse(p, P(p).html(["health_ors", "farm_soil", "farm_manure"])), s = sections(d);
    var first = sourceOf(s[0]);
    return [s.length === 3 && !!first && first.textContent === p.L.mathLessons.get("health_ors").sources && !s[1].querySelector("p.source") && !s[2].querySelector("p.source") && !p.errs.length, [s.length, d.querySelectorAll("p.source").length]];
  });

  await T.notMoved();
  T.done(LABEL);
})().catch(function (e) { T.crashed(LABEL, e); });
