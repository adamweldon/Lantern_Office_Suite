// review_rows9b_c1.js -- reviewer c1's inputs for AI_CONVERT_READ (2026-12-10, the 9B's rows): a CONVERT of a
// unit into itself read as the number, and CONVERT(PLANET(...)) from a unit not PLANET's own read with PLANET's
// unit. Each case of tests/fixtures/review_rows9b_c1.json is read by Lantern.aiConvertRead.read(input, messages)
// and its text compared with "want" ("unchanged": exactly the input). A missing module is a FAIL.
//   node tests/review_rows9b_c1.js                    (src/lantern.inner.html)
//   LANTERN_SRC=/path/to/page.inner.html node tests/review_rows9b_c1.js
//   ... --write    (puts "got" and "ok" into the fixture)
"use strict";
var path = require("path"), fs = require("fs");
var ROOT = path.join(__dirname, "..");
var jsdom = require(path.join(ROOT, "node_modules", "jsdom"));
var FIX = path.join(__dirname, "fixtures", "review_rows9b_c1.json");
var src = process.env.LANTERN_SRC || path.join(ROOT, "src", "lantern.inner.html");
var inner = fs.readFileSync(src, "utf8"), js = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var vc = new jsdom.VirtualConsole();
var dom = new jsdom.JSDOM("<!DOCTYPE html><html><head></head><body></body></html>",
  { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window;
w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
w.HTMLElement.prototype.scrollIntoView = function () {}; w.HTMLCanvasElement.prototype.getContext = function () { return null; };
w.fetch = function () { return Promise.reject(new Error("no network")); };
w.eval(js);
// an open case (accepted as open by the lead after review 1, 2026-12-10: "open": true, "open_why") is printed "open" and
// counted, not failed; an open case that passes is a FAIL, so the flag cannot hide a change.
// cases 54, 55 and 60 were given the egg question on 2026-12-10 (narrowed after review 1: the rule now reads a unit
// it does not know only when it sees the question); every case passes its question to read(input, messages).
setTimeout(function () {
  var L = w.Lantern, data = JSON.parse(fs.readFileSync(FIX, "utf8")), bad = 0, opens = 0, R = L && L.aiConvertRead;
  data.cases.forEach(function (c) {
    var got, ok;
    if (!R || typeof R.read !== "function") { got = "(no Lantern.aiConvertRead)"; ok = false; }
    else {
      try {
        var r = R.read(c.input, [{ role: "user", content: c.question }]);
        got = r && typeof r.text === "string" ? (r.text === c.input ? "unchanged" : r.text) : "(no text)";
      } catch (e) { got = "(threw " + e.message + ")"; }
      ok = got === c.want;
    }
    var head = ok ? "ok   " : "FAIL ", note = "";
    if (c.open && ok) { head = "FAIL "; note = "  open case passes: remove the flag"; }
    else if (c.open) { head = "open "; note = "  " + (c.open_why || ""); }
    if (head === "FAIL ") bad++; else if (head === "open ") opens++;
    console.log(head + c.n + " [" + c.kind + "] " + JSON.stringify(c.input).slice(0, 90) +
      (ok && !c.open ? "" : "  want " + JSON.stringify(c.want) + " got " + JSON.stringify(got)) + note);
    if (process.argv.indexOf("--write") >= 0) { c.got = got; c.ok = ok; }
  });
  if (process.argv.indexOf("--write") >= 0) fs.writeFileSync(FIX, JSON.stringify(data, null, 1) + "\n");
  if (bad) { console.log(bad + " OF " + data.cases.length + " REVIEW ROWS9B C1 CHECKS FAILED"); process.exit(1); }
  console.log("ALL REVIEW ROWS9B C1 CHECKS PASS (" + data.cases.length + ", " + opens + " open)");
  process.exit(0);
}, 80);
