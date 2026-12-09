// review_starter_browser_1251.js -- a reviewer's cases for the 1.24.51 look for Chrome and Edge (order k1), replayed on the
// TEXT of kit/lantern-engine.ps1, kit/start-lantern.bat and the page's starter (STARTER_BROWSER + STARTER_TEXT). Nothing here
// runs cmd.exe, PowerShell or reg.exe: the "state" cases read the 15 tries out of each of the three texts, in the order
// written, and walk them over a stand-in computer with one shared meaning of a try, so a different order, a missing try or a
// different sentence in any one of them makes the three disagree. The cases traced by hand are in the fixture's "traced".
// Usage (from the repository root): node tests/review_starter_browser_1251.js [fixture]
"use strict";
var fs = require("fs"), path = require("path");
var ROOT = process.cwd();
var FIX = process.argv[2] || path.join(ROOT, "tests", "fixtures", "review_starter_browser_1251.json");
var cases = JSON.parse(fs.readFileSync(FIX, "utf8"));
var fails = 0, passes = 0, skipped = 0;
function ok(name, cond, info) {
  if (cond) passes++;
  else { fails++; console.log("FAIL " + name + (info === undefined ? "" : "  -- " + String(typeof info === "string" ? info : JSON.stringify(info)).slice(0, 600))); }
}
function read(p) { return fs.readFileSync(path.join(ROOT, p), "latin1"); }
var PS1 = read("kit/lantern-engine.ps1"), BAT = read("kit/start-lantern.bat");

// ---- the page's starter text: from src when merged, else from the foreman's work folder -------------------------------
var inner = ""; try { inner = fs.readFileSync(path.join(ROOT, "src", "lantern.inner.html"), "utf8"); } catch (e) { inner = ""; }
function modSrc(n) { var r = new RegExp("// MODULE: " + n + " - START\\n([\\s\\S]*?)\\n// MODULE: " + n + " - END").exec(inner); return r ? r[1] : null; }
function modWork(n) { try { var t = fs.readFileSync(path.join(ROOT, ".foreman", "work", "k1", "owned", n + ".html"), "utf8"); var r = new RegExp("// MODULE: " + n + " - START\\n([\\s\\S]*?)\\n// MODULE: " + n + " - END").exec(t); return r ? r[1] : null; } catch (e) { return null; } }
var MERGED = !!modSrc("STARTER_BROWSER");
function mod(n) { return MERGED ? modSrc(n) : (modWork(n) || modSrc(n)); }
function starter(withBrowser) {
  var w = { Lantern: {}, location: { search: "" }, navigator: { platform: "Win32", userAgent: "Windows NT 10.0" } };
  var code = (withBrowser ? (mod("STARTER_BROWSER") || "") : "") + "\n" + (mod("STARTER_TEXT") || "");
  new Function("window", "location", "document", "navigator", code)(w, w.location, {}, w.navigator);
  return w.Lantern.starter;
}
var S = starter(true), S0 = starter(false);
var PAGE = S ? S.script("windows", "auto") : "";

// ---- the 15 tries as each text writes them ----------------------------------------------------------------------------
function block(text) {
  var a = text.indexOf("\r\n:findbrowser\r\n"), b = text.indexOf("rem -- findbrowser end --", a);
  return a >= 0 && b > a ? text.slice(a + 2, b + "rem -- findbrowser end --".length) : "";
}
function batTries(text) {
  var out = [];
  block(text).split("\r\n").forEach(function (l) {
    var m = /^call :fbreg (HKLM|HKCU) (64|32) (chrome\.exe|msedge\.exe)$/.exec(l);
    if (m) { out.push("reg|" + m[1] + "|" + m[2] + "|" + m[3]); return; }
    m = /^call :fbfile "%([A-Za-z0-9]+(?:\(x86\))?)%" (\S+)$/.exec(l);
    if (m) out.push("file|" + m[1].toUpperCase() + "|" + m[2]);
  });
  return out;
}
function ps1Tries(text) {
  var m = /\$Looks = @\(([\s\S]*?)\r?\n\s*\)/.exec(text), out = [];
  if (!m) return out;
  m[1].split(/\r?\n/).forEach(function (l) {
    var q = /^\s*'(reg|file)\|([^']*)'\s*,?\s*$/.exec(l);
    if (!q) { if (l.trim()) out.push("UNREAD:" + l.trim()); return; }
    var f = (q[1] + "|" + q[2]).split("|");
    if (f[0] === "file") f[1] = f[1].toUpperCase();
    out.push(f.join("|"));
  });
  return out;
}
var T = { ps1: ps1Tries(PS1), bat: batTries(BAT), page: batTries(PAGE) };

// the sentences each text says, read from the text itself
// the sentences are said through "for %%E in (\"...\") do echo ... %%~E", so a path holding & is said, not run (review 1)
var NONE_RE_BAT = /\r\nfor %%E in \("%FBLOOKED%"\) do echo (Neither Chrome nor Edge was found\. Looked in: [^\r%]*)%%~E\r\n/;
var NONE_RE_PS1 = /\$bsays = "(Neither Chrome nor Edge was found\. Looked in: [^"]*)" \+ \$fbLooked/;
function noneHead(who) { var m = (who === "ps1" ? NONE_RE_PS1 : NONE_RE_BAT).exec(who === "ps1" ? PS1 : who === "bat" ? BAT : PAGE); return m ? m[1] : null; }
var SAY = {
  bat: { reg: /\r\nfor %%E in \("%FBV%"\) do echo %FBN% found: %%~E \(the registry's App Paths, %1 %2-bit view\)\.\r\n/.test(block(BAT)), file: /\r\nfor %%E in \("%FBV%"\) do echo %FBN% found: %%~E \(the file itself\)\.\r\n/.test(block(BAT)) },
  page: { reg: /\r\nfor %%E in \("%FBV%"\) do echo %FBN% found: %%~E \(the registry's App Paths, %1 %2-bit view\)\.\r\n/.test(block(PAGE)), file: /\r\nfor %%E in \("%FBV%"\) do echo %FBN% found: %%~E \(the file itself\)\.\r\n/.test(block(PAGE)) },
  ps1: { reg: PS1.indexOf("$bsays = $bn + \" found: \" + $p + \" (the registry's App Paths, \" + $f[1] + \" \" + $f[2] + \"-bit view).\"") >= 0,
         file: PS1.indexOf("$bsays = $bn + \" found: \" + $p + \" (the file itself).\"") >= 0 }
};

// one meaning of a try, for all three
function walk(who, state) {
  var tries = T[who], looked = "", files = {}, i, r;
  (state.files || []).forEach(function (f) { files[f.toLowerCase()] = 1; });
  for (i = 0; i < tries.length; i++) {
    var f = tries[i].split("|"), name = /msedge/.test(tries[i]) ? "Edge" : "Chrome", p = "";
    if (f[0] === "reg") {
      if (state.regBlocked) continue;
      r = (state.reg || {})[f[1] + "|" + f[2] + "|" + f[3]];
      if (!r || r.type !== "REG_SZ") continue;
      p = String(r.value).replace(/"/g, "").trim();
      if (p && files[p.toLowerCase()]) {
        if (!SAY[who].reg) return { browser: "?", exe: "?", says: who + " has no registry sentence" };
        return { browser: name.toLowerCase(), exe: p, says: name + " found: " + p + " (the registry's App Paths, " + f[1] + " " + f[2] + "-bit view)." };
      }
    } else if (f[0] === "file") {
      var base = (state.env || {})[f[1]];
      if (!base) continue;
      p = base + "\\" + f[2];
      looked += "; " + p;
      if (files[p.toLowerCase()]) {
        if (!SAY[who].file) return { browser: "?", exe: "?", says: who + " has no file sentence" };
        return { browser: name.toLowerCase(), exe: p, says: name + " found: " + p + " (the file itself)." };
      }
    } else return { browser: "?", exe: "?", says: who + " try not read: " + tries[i] };
  }
  return { browser: "none", exe: "none", says: (noneHead(who) || "(no none sentence)") + looked };
}

// ---- the checks ---------------------------------------------------------------------------------------------------------
var CHECKS = {
  sim: function (c) {
    ["ps1", "bat", "page"].forEach(function (who) {
      var got = walk(who, c.state), e = c.check.expect;
      ok(c.id + " [" + who + "]", got.browser === e.browser && got.exe === e.exe && got.says === e.says, got);
    });
  },
  text_has: function (c) { ok(c.id, new RegExp(c.check.re, c.check.flags || "").test(read(c.check.file)), c.check.re); },
  ps1_looks_count: function (c) { ok(c.id, T.ps1.length === c.check.n && T.ps1.every(function (t) { return !/^UNREAD/.test(t); }), T.ps1); },
  ps1_no_comma_sum: function (c) {
    // a line holding @( and both a top-level comma and a + outside brackets and quotes: the 1.24.50 fault
    var bad = PS1.split(/\r?\n/).filter(function (l) {
      if (/^\s*#/.test(l) || l.indexOf("@(") < 0) return false;
      var s = l.slice(l.indexOf("@(") + 2), depth = 0, q = "", comma = false, plus = false, i, ch;
      for (i = 0; i < s.length; i++) {
        ch = s[i];
        if (q) { if (ch === q) q = ""; continue; }
        if (ch === "'" || ch === "\"") { q = ch; continue; }
        if (ch === "(" || ch === "[" || ch === "{") depth++;
        else if (ch === ")" || ch === "]" || ch === "}") { if (depth === 0) break; depth--; }
        else if (depth === 0 && ch === ",") comma = true;
        else if (depth === 0 && ch === "+") plus = true;
      }
      return comma && plus;
    });
    ok(c.id, bad.length === 0, bad);
  },
  none_equal: function (c) {
    var a = noneHead("ps1"), b = noneHead("bat"), p = noneHead("page");
    ok(c.id, !!a && a === b && b === p, [a, b, p]);
  },
  bat_exit_before_labels: function (c) {
    var lines = BAT.split("\r\n"), bad = [];
    ["findbrowser", "fbreg", "fbfile"].forEach(function (lab) {
      var i = lines.indexOf(":" + lab), j = i - 1;
      while (j >= 0 && (lines[j] === "" || /^rem\b/i.test(lines[j]))) j--;
      if (i < 0 || !/^exit \/b\b/i.test(lines[j])) bad.push(lab + " <- " + lines[j]);
    });
    ok(c.id, bad.length === 0, bad);
  },
  block_rules: function (c) {
    var b = block(BAT);
    ok(c.id + " kit block found", b.length > 0);
    ok(c.id + " no !", b.indexOf("!") < 0);
    ok(c.id + " no setlocal", !/setlocal|endlocal/i.test(b));
    ok(c.id + " no bracketed block across lines", !b.split("\r\n").some(function (l) { return /\($/.test(l.trim()) || /^\)/.test(l.trim()); }));
    ok(c.id + " no reg query left outside the block", BAT.replace(b, "").split("\r\n").filter(function (l) { return /^\s*reg query/i.test(l); }).length === 0);
    ok(c.id + " no start by a bare name", !/start "" (chrome|msedge) /i.test(BAT) && !/start "" (chrome|msedge) /i.test(PAGE));
  },
  labels_unique: function (c) {
    [["kit", BAT], ["page", PAGE]].forEach(function (x) {
      var seen = {}, dup = [];
      x[1].split("\r\n").forEach(function (l) { var m = /^:([^\s:]+)/.exec(l); if (m && !/^:/.test(m[1])) { var k = m[1].toLowerCase(); if (seen[k]) dup.push(k); seen[k] = 1; } });
      ok(c.id + " " + x[0], dup.length === 0, dup);
    });
  },
  byte10496: function (c) {
    var b = fs.readFileSync(path.join(ROOT, "kit/start-lantern.bat")), want = "if exist \"%TEMP%\\lantern-engine-switch.flag\" goto server_switched\r\nif not defined SWITCHED goto server_old_window\r\n";
    ok(c.id, b.slice(10496, 10496 + want.length).toString("latin1") === want, b.slice(10496, 10600).toString("latin1"));
  },
  page_block: function (c) {
    var kb = block(BAT);
    ["auto", "builtin", "server"].forEach(function (w) {
      var t = S ? S.script("windows", w) : "";
      ok(c.id + " " + w + " holds the kit's block", kb.length > 0 && t.indexOf("\r\n" + kb + "\r\n") >= 0);
      ok(c.id + " " + w + " CRLF only", t.length > 0 && !/[^\r]\n/.test(t) && !/\r(?!\n)/.test(t) && /\r\n$/.test(t));
      ok(c.id + " " + w + " ASCII", !/[^\x00-\x7f]/.test(t));
    });
  },
  page_open: function (c) {
    ok(c.id, /\r\nsetlocal EnableDelayedExpansion\r\nset "URL=!PAGE:\\=\/!"\r\nset "URL=file:\/\/\/!URL: =%%20!!QS!"\r\ncall :findbrowser\r\nif defined BROWSEREXE start "" "%BROWSEREXE%" "!URL!"\r\nif not defined BROWSEREXE echo [^\r]*\r\nif not defined BROWSEREXE start "" "!URL!"\r\ngoto done\r\n/.test(PAGE));
  },
  page_dropped: function (c) {
    var t = S0 ? S0.script("windows", "auto") : "";
    ok(c.id + " text given", t.length > 0);
    ok(c.id + " no call to a label it lacks", t.indexOf("call :findbrowser") < 0 && t.indexOf(":findbrowser") < 0);
    ok(c.id + " opens the default browser and says so", /\r\necho [^\r]*Chrome or Edge[^\r]*\r\nstart "" "!URL!"\r\n/.test(t));
  },
  ascii_crlf: function (c) {
    ok(c.id + " ps1 ASCII", !/[^\x00-\x7f]/.test(PS1));
    ok(c.id + " bat ASCII", !/[^\x00-\x7f]/.test(BAT));
    ok(c.id + " bat CRLF only", !/[^\r]\n/.test(BAT));
  },
  same_order: function (c) {
    ok(c.id + " 15 tries each", T.ps1.length === 15 && T.bat.length === 15 && T.page.length === 15, T);
    ok(c.id + " ps1 = bat", JSON.stringify(T.ps1) === JSON.stringify(T.bat), [T.ps1, T.bat]);
    ok(c.id + " bat = page", JSON.stringify(T.bat) === JSON.stringify(T.page));
    ok(c.id + " Chrome's tries before Edge's", T.bat.slice(0, 8).every(function (t) { return /chrome/.test(t); }) && T.bat.slice(8).every(function (t) { return /msedge/.test(t); }));
  },
  no_bare_echo_of_path: function (c) {
    // no line of the block echoes a variable that holds a path (%FBV%, %FBLOOKED%, %BROWSEREXE%) straight
    [["kit", block(BAT)], ["page", block(PAGE)]].forEach(function (x) {
      var bad = x[1].split("\r\n").filter(function (l) { return /^echo\b/i.test(l) && /%(FBV|FBLOOKED|BROWSEREXE)%/i.test(l); });
      ok(c.id + " " + x[0], x[1].length > 0 && bad.length === 0, bad);
    });
  },
  fbsys: function (c) {
    [["kit", block(BAT)], ["page", block(PAGE)]].forEach(function (x) {
      var b = x[1];
      ok(c.id + " " + x[0] + " emptied first", /\r\nset "FBSYS="\r\n/.test(b));
      ok(c.id + " " + x[0] + " set only when both files are there, with its trailing backslash",
        /\r\nif exist "%SystemRoot%\\System32\\reg\.exe" if exist "%SystemRoot%\\System32\\findstr\.exe" set "FBSYS=%SystemRoot%\\System32\\"\r\n/.test(b));
      ok(c.id + " " + x[0] + " set before the first :fbreg call", b.indexOf('set "FBSYS=%SystemRoot%') >= 0 && b.indexOf('set "FBSYS=%SystemRoot%') < b.indexOf("call :fbreg"));
      // unquoted at the head of the for /f command: a quote there would make cmd /c strip the first and last quotes
      ok(c.id + " " + x[0] + " used unquoted for reg and findstr", /\('%FBSYS%reg query "%1\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\%3" \/ve \/reg:%2 2\^>nul \^\| %FBSYS%findstr \/c:"REG_SZ"'\)/.test(b));
      ok(c.id + " " + x[0] + " never quoted", !/"%FBSYS%/.test(b));
    });
  },
  known_limits_said: function (c) {
    var b = block(BAT);
    ok(c.id, /exclamation mark/.test(b) && /percent/.test(b) && /default browser/.test(b));
  },
  repo_starter_after_merge: function (c) {
    if (!MERGED) { skipped++; return; }   // the lead writes the file after the merge
    ok(c.id, read("Start Lantern (Windows).bat") === PAGE);
  }
};

cases.forEach(function (c) {
  if (!c.check) return;
  var f = CHECKS[c.check.type];
  ok(c.id + " has a known check", !!f, c.check.type);
  if (f) f(c);
});
console.log(cases.length + " cases, " + passes + " checks passed, " + fails + " failed" + (skipped ? ", " + skipped + " waiting for the merge" : ""));
if (fails) { console.log("STARTER BROWSER REVIEW CASES FAIL"); process.exit(1); }
console.log("ALL STARTER BROWSER REVIEW CASES PASS");
