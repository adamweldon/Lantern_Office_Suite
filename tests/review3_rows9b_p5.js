// Review 3 of the 9B-rows rule p5 (Lantern.aiPowerAmps), by a reviewer who did not write it.
// Replays tests/fixtures/review3_rows9b_p5.json against src/lantern.inner.html (or LANTERN_SRC).
// want null: the check must say nothing. want a number: the check speaks and its "Write =..." line runs to that number (0.1%).
"use strict";
var path = require("path"), fs = require("fs");
var R = path.join(__dirname, "..") + "/";
var JSDOM = require(R + "node_modules/jsdom").JSDOM, VirtualConsole = require(R + "node_modules/jsdom").VirtualConsole;
var src = process.env.LANTERN_SRC || (R + "src/lantern.inner.html");
var js = fs.readFileSync(src, "utf8").match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var fx = JSON.parse(fs.readFileSync(R + "tests/fixtures/review3_rows9b_p5.json", "utf8"));
var dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: new VirtualConsole() });
var w = dom.window; w.HTMLCanvasElement.prototype.getContext = function () { return null; }; w.fetch = function () { return Promise.reject(new Error("no network")); };
w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = function () {};
w.eval(js);
setTimeout(function () {
  var L = w.Lantern, A = L.assist, M = L.aiPowerAmps, bad = 0, opens = 0, dump = [];
  fx.cases.forEach(function (c) {
    var got, ok;
    if (!M || !M.check) { got = "module missing"; ok = false; }
    else {
      var r = null; try { r = M.check(c.question, c.input, A.run(c.input), { text: c.input, parsed: A.parseReply(c.input) }); } catch (e) { r = "THROW " + e; }
      got = r;
      if (c.want === null || c.want === "null") ok = r === null;
      else {
        var m = r && String(r).match(/Write (=\S+)\s*$/), v = m ? A.run(m[1]).value : null;
        ok = v != null && Math.abs(v - Number(c.want)) <= Math.abs(Number(c.want)) * 0.001;
        if (m) got = m[1] + " -> " + v;
      }
    }
    // an open case ("open": true, "open_why") is printed "open" and counted, not failed; an open case that passes is a FAIL,
    // so the flag cannot hide a change.
    var head = ok ? "ok" : "FAIL", note = "";
    if (c.open && ok) { head = "FAIL"; note = " -- open case passes: remove the flag"; }
    else if (c.open) { head = "open"; note = " -- " + (c.open_why || ""); }
    if (head === "FAIL") bad++; else if (head === "open") opens++;
    dump.push(got);
    console.log(head + " " + c.n + " [" + c.kind + "] " + JSON.stringify(c.question) + " | " + JSON.stringify(c.input) + " | want " + c.want + " | got " + JSON.stringify(got) + note);
  });
  if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(dump));
  if (bad) { console.log(bad + " of " + fx.cases.length + " REVIEW3 ROWS9B P5 CHECKS FAILED"); process.exit(1); }
  console.log("ALL REVIEW3 ROWS9B P5 CHECKS PASS (" + fx.cases.length + ", " + opens + " open)"); process.exit(0);
}, 50);
