// calc_sky_earth_1264.js -- the acceptance check of order k1 (2026-12-20, the calculation fixes of 1.25.0 brought in as
// reviewed orders: agent/orders/2026-12-20-calc/PLAN.md). Two tiles' small calculators, driven as a person does:
//   SKY (Astronomy, "Day length & sunrise"): the clock split hours and minutes before rounding the minutes, so a sunrise
//     of 4.9933 h (latitude 31, 21 June) showed "04:60" and a sunset of 19.9945 h (latitude 49) "19:60". A time is the
//     rise or set in hours rounded once to the nearest minute: 05:00 and 20:00. The day-length model itself (declination
//     23.44 sin(2 pi (N-81)/365), cos H = -tan(lat) tan(decl)) is not changed: the expected clock is worked here from
//     that same model, in this file, and only the clock is judged.
//   EARTH (Geography): "Map scale -> real distance" showed anything under a kilometre in whole metres (1:50, 1 cm on the
//     map: "1 m" for 50 cm; 1:250, 3 cm: "8 m" for 7.5 m) and "1 cm on this map = 0 km" for a large scale. A distance
//     shown must be within 0.5% of the true one (map cm times the scale), in the unit it names (cm, m or km).
//     "Distance between two coordinates": near the poles the haversine of two opposite points came out just above 1
//     and the tile showed a dash; it must show half the Earth's circumference, pi * 6371 = 20015.1 km. A latitude
//     beyond 90 degrees (none exists) gives no distance.
// Runs on src/lantern.inner.html, or the file given as the first argument, or LANTERN_SRC.
// Ends "ALL CALC SKY EARTH 1264 CHECKS PASS" (exit 0), else "<n> CALC SKY EARTH 1264 FAILURES" (exit 1).
"use strict";
var path = require("path");
var T = require("./cards_boot.js");
var SRC = process.argv[2] || process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var w = T.boot(SRC), d = w.document;
var fails = 0, passes = 0, faultsFailed = 0;
function row(kind, name, ok, info) {
  if (ok) { passes++; console.log("ok   [" + kind + "] " + name); }
  else { fails++; if (kind === "fault") faultsFailed++; console.log("FAIL [" + kind + "] " + name + "  " + info); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function fire(el, t) { var e = d.createEvent("Event"); e.initEvent(t, true, true); el.dispatchEvent(e); }
function go(h) { w.location.hash = h; fire(w, "hashchange"); }
function q(label) { return d.querySelector("[aria-label=\x22" + label + "\x22]"); }
function cardOf(el) { while (el && !(el.classList && el.classList.contains("convbox"))) el = el.parentNode; return el; }
function resultOf(el) { var c = cardOf(el); var r = c && c.querySelector(".physresult"); return r ? r.textContent : ""; }
function set(el, v) { el.value = v; fire(el, "input"); fire(el, "change"); }
// the day-length model as SKY has it (not judged here; used to work out the clock it must show)
function doy(s) { var p = s.split("-"); return Math.floor((Date.UTC(+p[0], p[1] - 1, +p[2], 12) - Date.UTC(+p[0], 0, 0)) / 86400000); }
function riseSet(lat, ds) {
  var decl = 23.44 * Math.sin(2 * Math.PI / 365 * (doy(ds) - 81));
  var cosH = -Math.tan(lat * Math.PI / 180) * Math.tan(decl * Math.PI / 180), h = 24 * Math.acos(cosH) / Math.PI;
  return [12 - h / 2, 12 + h / 2];
}
function clock(hours) { var m = Math.round(hours * 60); return ("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + (m % 60)).slice(-2); }
function toCm(n, unit) { return unit === "km" ? n * 100000 : unit === "m" ? n * 100 : unit === "cm" ? n : NaN; }
function num(s) { return Number(String(s).replace(/,/g, "")); }

setTimeout(async function () {
  // --- SKY ---
  go("astronomy"); await sleep(80);
  var lat = q("Latitude in degrees"), date = q("Date for day length");
  if (!lat || !date) row("fault", "the Day length card is there", false, "no latitude or date box");
  else {
    // [kind, latitude, date]: the fault rows were found by scanning whole latitudes on four dates with the model above
    var rowsSky = [["fault", 31, "2026-06-21"], ["fault", 49, "2026-06-21"], ["fault", -5, "2026-03-20"], ["fault", -49, "2026-06-21"],
      ["guard", 0, "2026-03-20"], ["guard", 52, "2026-12-21"], ["guard", 10, "2026-09-01"], ["guard", -33, "2026-06-21"]];
    for (var i = 0; i < rowsSky.length; i++) {
      var r = rowsSky[i]; date.value = r[2]; fire(date, "change"); set(lat, String(r[1])); await sleep(10);
      var text = resultOf(lat), rs = riseSet(r[1], r[2]);
      var want = "sunrise ~" + clock(rs[0]) + ", sunset ~" + clock(rs[1]);
      var minutesOk = !/:(6\d|[7-9]\d)\b/.test(text);
      row(r[0], "latitude " + r[1] + " on " + r[2] + ": " + want, text.indexOf(want) >= 0 && minutesOk, "shown: " + JSON.stringify(text.slice(0, 160)));
    }
  }
  // --- EARTH: map scale ---
  go("geography"); await sleep(80);
  var sc = q("Map scale denominator"), md = q("Distance on map in cm");
  if (!sc || !md) row("fault", "the Map scale card is there", false, "no boxes");
  else {
    // [kind, scale, map cm]; the true distance is map cm * scale (cm)
    var rowsMap = [["fault", 50, 1], ["fault", 100, 0.4], ["fault", 250, 3], ["fault", 1000, 1.234], ["guard", 50000, 3], ["guard", 25000, 2],
      ["guard", 100000, 12.5], ["guard", 63360, 1]];
    for (var j = 0; j < rowsMap.length; j++) {
      var m = rowsMap[j]; set(sc, String(m[1])); set(md, String(m[2])); await sleep(5);
      var t = resultOf(sc), trueCm = m[1] * m[2];
      var a = t.match(/^\s*([\d.,]+)\s*(km|cm|m)(?![a-z])/), b = t.match(/1 cm on this map = ([\d.,]+)\s*(km|cm|m) on the ground/);
      var got = a ? toCm(num(a[1]), a[2]) : NaN, got2 = b ? toCm(num(b[1]), b[2]) : NaN;
      row(m[0], "1:" + m[1] + ", " + m[2] + " cm on the map is " + trueCm + " cm", Math.abs(got - trueCm) <= 0.005 * trueCm, "shown: " + JSON.stringify(t.slice(0, 160)));
      row(m[1] < 1000 ? "fault" : "guard", "1:" + m[1] + ": 1 cm on the map is " + m[1] + " cm on the ground", Math.abs(got2 - m[1]) <= 0.005 * m[1], "shown: " + JSON.stringify(t.slice(0, 160)));
    }
  }
  // --- EARTH: two coordinates ---
  var la1 = q("Latitude 1"), lo1 = q("Longitude 1"), la2 = q("Latitude 2"), lo2 = q("Longitude 2");
  if (!la1) row("fault", "the coordinates card is there", false, "no boxes");
  else {
    // [kind, a1, o1, a2, o2, km]: km by the haversine in Python with R = 6371 (London-Paris 343.556; Madrid's antipode
    // and the polar pair are pi * 6371 = 20015.1)
    var rowsDist = [["fault", -87.5, -180, 87.5, 0, 20015.1], ["guard", -88, 30, 88, -150, 20015.1],
      ["guard", 51.5074, -0.1278, 48.8566, 2.3522, 343.6], ["guard", 40.4, -3.7, -40.4, 176.3, 20015.1], ["guard", 0, 0, 0, 90, 10007.5]];
    for (var k = 0; k < rowsDist.length; k++) {
      var g = rowsDist[k]; set(la1, String(g[1])); set(lo1, String(g[2])); set(la2, String(g[3])); set(lo2, String(g[4])); await sleep(5);
      var tx = resultOf(la1), mm = tx.match(/^\s*([\d.,]+)\s*km/);
      row(g[0], "(" + g.slice(1, 5).join(", ") + ") is " + g[5] + " km", mm && Math.abs(num(mm[1]) - g[5]) <= 0.06, "shown: " + JSON.stringify(tx.slice(0, 120)));
    }
    set(la1, "100"); set(lo1, "0"); set(la2, "0"); set(lo2, "0"); await sleep(5);
    var tz = resultOf(la1);
    row("fault", "latitude 100 gives no distance", !/\d\s*km/.test(tz), "shown: " + JSON.stringify(tz.slice(0, 120)));
  }
  console.log("\n" + passes + " passed, " + fails + " failed (" + faultsFailed + " of them fault cases)");
  if (fails) { console.log(fails + " CALC SKY EARTH 1264 FAILURES"); process.exit(1); }
  console.log("ALL CALC SKY EARTH 1264 CHECKS PASS");
  process.exit(0);
}, 300);
