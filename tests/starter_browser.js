// starter_browser.js -- the page's starter text looks for Chrome and Edge as the kit does (1.24.51; Adam's laptop, 2026-12-09:
// "neither Chrome nor Edge is installed" with both installed). The text Lantern.starter.script("windows", w) writes (STARTER_TEXT)
// is the starter a person downloads; on a stick without the kit it opens Lantern itself. Its look must be the kit's look, line for
// line: the block from ":findbrowser" to "rem -- findbrowser end --" in kit/start-lantern.bat, byte for byte, so that one computer
// gets one answer whichever starter runs. tests/starter_browser_kit.py holds the kit's block to the contract (the places and their
// order, the sentences); this holds the page's text to the kit's block, and the repository's "Start Lantern (Windows).bat" to both.
// Nothing here runs cmd.exe: it reads text. The module is run alone, with a stand-in window (it needs only window.Lantern).
// Usage: node tests/starter_browser.js [inner html]
"use strict";
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var SRC = process.argv[2] || path.join(ROOT, "src", "lantern.inner.html");
var fails = 0, passes = 0;
function ok(name, cond, info) {
  if (cond) { passes++; if (process.env.STARTER_BROWSER_VERBOSE) console.log("pass " + name); }
  else { fails++; console.log("FAIL " + name + (info === undefined ? "" : "  -- got: " + String(typeof info === "string" ? info : JSON.stringify(info)).slice(0, 900))); }
}
function read(p) { try { return fs.readFileSync(p, "latin1"); } catch (e) { return ""; } }

var CHROME_REL = "Google\\Chrome\\Application\\chrome.exe", EDGE_REL = "Microsoft\\Edge\\Application\\msedge.exe";
var SPEC = [
  "reg|HKLM|64|chrome.exe", "reg|HKLM|32|chrome.exe", "reg|HKCU|64|chrome.exe", "reg|HKCU|32|chrome.exe",
  "file|PROGRAMW6432|" + CHROME_REL, "file|PROGRAMFILES|" + CHROME_REL, "file|PROGRAMFILES(X86)|" + CHROME_REL, "file|LOCALAPPDATA|" + CHROME_REL,
  "reg|HKLM|64|msedge.exe", "reg|HKLM|32|msedge.exe", "reg|HKCU|64|msedge.exe", "reg|HKCU|32|msedge.exe",
  "file|PROGRAMFILES(X86)|" + EDGE_REL, "file|PROGRAMW6432|" + EDGE_REL, "file|PROGRAMFILES|" + EDGE_REL
];
var NONE_HEAD = "Neither Chrome nor Edge was found. Looked in: the registry's App Paths for chrome.exe and msedge.exe (HKLM and HKCU, 64-bit and 32-bit views)";
// the same reading as starter_browser_kit.py's tries(): one look a line, in the order written
function tries(lines) {
  var out = [];
  lines.forEach(function (l) {
    var s = l.trim();
    if (!s || /^(rem\b|::|#|echo\b|@echo\b)/i.test(s)) return;
    var exe = /\b(chrome|msedge)\.exe\b/i.exec(s), hive = /\b(HKLM|HKCU)\b/i.exec(s), view = /(?:\/reg:|\b)(64|32)\b(?!-bit)/i.exec(s);
    var rel = /Google\\Chrome\\Application\\chrome\.exe|Microsoft\\Edge\\Application\\msedge\.exe/i.exec(s);
    var env = /ProgramFiles\(x86\)|ProgramW6432|ProgramFiles(?!\()|LocalAppData/i.exec(s);
    if (rel && env) out.push("file|" + env[0].toUpperCase() + "|" + rel[0]);
    else if (exe && hive && view) out.push("reg|" + hive[1].toUpperCase() + "|" + view[1] + "|" + exe[0].toLowerCase());
  });
  return out;
}
function block(lines) {   // ":findbrowser" .. "rem -- findbrowser end --", or null
  var i0 = -1, i1 = -1, i;
  for (i = 0; i < lines.length; i++) if (lines[i].trim().toLowerCase() === ":findbrowser") { i0 = i; break; }
  if (i0 < 0) return null;
  for (i = i0 + 1; i < lines.length; i++) if (lines[i].trim().toLowerCase() === "rem -- findbrowser end --") { i1 = i; break; }
  return i1 > i0 ? lines.slice(i0, i1 + 1) : null;
}

// ---- the module, run alone ---------------------------------------------------------------------------------------------
var inner = fs.readFileSync(SRC, "utf8");
function mod(n) { var r = new RegExp("// MODULE: " + n + " - START\\n([\\s\\S]*?)\\n// MODULE: " + n + " - END").exec(inner); return r ? r[1] : null; }
// STARTER_TEXT, and before it STARTER_BROWSER where the look is kept in a module of its own (the plan allows either)
var m = mod("STARTER_TEXT"), look = mod("STARTER_BROWSER");
ok("src has the module STARTER_TEXT between its markers", !!m);
var S = null;
if (m) {
  var win = { Lantern: {}, location: { search: "" }, navigator: { platform: "Win32", userAgent: "Windows NT 10.0" } };
  [["STARTER_BROWSER", look], ["STARTER_TEXT", m]].forEach(function (x) {
    if (!x[1]) return;
    try { new Function("window", "location", "navigator", "document", "Blob", "URL", "setTimeout", x[1])(win, win.location, win.navigator, {}, undefined, undefined, setTimeout); }
    catch (e) { ok(x[0] + " runs with a stand-in window", false, String(e && e.message || e)); }
  });
  S = win.Lantern.starter || null;
}
ok("STARTER_TEXT sets Lantern.starter with script()", !!S && typeof S.script === "function");

var bat = read(path.join(ROOT, "kit", "start-lantern.bat"));
var kitBlock = block(bat.split("\r\n"));
ok("kit/start-lantern.bat has the look as one block (\":findbrowser\" .. \"rem -- findbrowser end --\")", !!kitBlock);
ok("kit/start-lantern.bat's block tries the contract's places in its order", !!kitBlock && tries(kitBlock).join(",") === SPEC.join(","), kitBlock ? tries(kitBlock) : null);

["auto", "builtin", "server"].forEach(function (w) {
  var name = "script(\"windows\", \"" + w + "\")";
  var t = "";
  try { t = S ? S.script("windows", w) : ""; } catch (e) { t = ""; }
  var ls = t.split("\r\n"), b = block(ls), bt = b ? b.join("\r\n") : "";
  ok(name + ": has the look as one block (\":findbrowser\" .. \"rem -- findbrowser end --\")", !!b);
  ok(name + ": its block is kit/start-lantern.bat's block, byte for byte (one answer for one computer)", !!b && !!kitBlock && bt === kitBlock.join("\r\n"),
    b && kitBlock ? (function () { for (var i = 0; i < Math.max(b.length, kitBlock.length); i++) if (b[i] !== kitBlock[i]) return "line " + i + ": page " + JSON.stringify(b[i]) + " kit " + JSON.stringify(kitBlock[i]); return ""; })() : "");
  ok(name + ": its block tries the contract's places in its order", !!b && tries(b).join(",") === SPEC.join(","), b ? tries(b) : null);
  ok(name + ": its block says what it found and, when none, where it looked", bt.indexOf("found: ") >= 0 && bt.indexOf("(the file itself).") >= 0 && bt.indexOf(NONE_HEAD) >= 0);
  var iCall = ls.findIndex(function (l) { return /^\s*call\s+:findbrowser\s*$/i.test(l); });
  var iStart = ls.findIndex(function (l) { return /^\s*(if\s+defined\s+BROWSEREXE\s+)?start\s+""\s+"%BROWSEREXE%"\s+"!URL!"\s*$/i.test(l); });
  ok(name + ": the fallback calls :findbrowser, then starts the browser by the path found (start \"\" \"%BROWSEREXE%\" \"!URL!\")", iCall >= 0 && iStart > iCall, { call: iCall, start: iStart });
  ok(name + ": no browser is started by a bare name (start \"\" chrome / start \"\" msedge)", !ls.some(function (l) { return /^\s*start\s+""\s+(chrome|msedge)\b/i.test(l); }),
    ls.filter(function (l) { return /^\s*start\s+""\s+(chrome|msedge)\b/i.test(l); }));
  ok(name + ": with neither, the default browser still opens Lantern (start \"\" \"!URL!\")", ls.some(function (l) { return /^\s*(if\s+not\s+defined\s+BROWSEREXE\s+)?start\s+""\s+"!URL!"\s*$/i.test(l); }));
  ok(name + ": no reg query outside the block (one look, not two)", !ls.some(function (l, i) { return /\breg\s+query\b/i.test(l) && !(b && b.indexOf(l) >= 0); }),
    ls.filter(function (l) { return /\breg\s+query\b/i.test(l); }).slice(0, 4));
  ok(name + ": CRLF and ASCII only, still", t.length > 0 && !/[^\r]\n/.test(t) && !/[^\x00-\x7f]/.test(t));
});

var root = read(path.join(ROOT, "Start Lantern (Windows).bat")), rb = block(root.split("\r\n"));
ok("the repository's \"Start Lantern (Windows).bat\" holds the same block (it is script(\"windows\", \"auto\"), written by the lead from the module)",
  !!rb && !!kitBlock && rb.join("\r\n") === kitBlock.join("\r\n"));

console.log("starter_browser: " + passes + " passed, " + fails + " failed (" + SRC + ")");
console.log(fails ? fails + " STARTER BROWSER CHECK(S) FAILED" : "ALL STARTER BROWSER CHECKS PASS");
process.exit(fails ? 1 : 0);
