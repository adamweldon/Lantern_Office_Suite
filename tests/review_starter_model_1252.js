// review_starter_model_1252.js -- a reviewer's cases for 1.24.52: the kit's Windows starter hands the page the name of the
// model assess found to fit (lantern-engine.ps1 prints FITSQ; start-lantern.bat reads it, sets MODELQ at :builtin_open and
// adds it to the address). Nothing here runs cmd.exe or PowerShell: the checks read the two files' TEXT, take the .ps1's own
// name test out of it, emulate for /f's "tokens=1,* delims==" on an output line, and run the .bat's own :builtin_open lines
// through a small model of cmd's delayed expansion (!VAR!, !VAR:a=b!, %% in phase 1). The traced reasoning is in the fixture.
// Usage (from the repository root): node tests/review_starter_model_1252.js [fixture]
"use strict";
var fs = require("fs"), path = require("path"), crypto = require("crypto");
var ROOT = process.cwd();
var FIX = process.argv[2] || path.join(ROOT, "tests", "fixtures", "review_starter_model_1252.json");
var cases = JSON.parse(fs.readFileSync(FIX, "utf8"));
var fails = 0, passes = 0;
function ok(name, cond, info) {
  if (cond) passes++;
  else { fails++; console.log("FAIL " + name + (info === undefined ? "" : "  -- " + String(typeof info === "string" ? info : JSON.stringify(info)).slice(0, 600))); }
}
var PS1 = fs.readFileSync(path.join(ROOT, "kit/lantern-engine.ps1"), "latin1");
var BATB = fs.readFileSync(path.join(ROOT, "kit/start-lantern.bat"));
var BAT = BATB.toString("latin1"), LINES = BAT.split("\r\n");
var PAGE_RE = /^[A-Za-z0-9._-]{1,200}\.gguf$/i;   // the page's contract for &model=

// the .ps1's own test, as written: if ($fits -match '<re>') { $fitsq = $fits }  (-match: case-insensitive)
var m = /\r?\n\s*\$fitsq = ""\r?\n\s*if \(\$fits -match '([^']+)'\) \{ \$fitsq = \$fits \}\r?\n\s*Say "FITSQ" \$fitsq\r?\n/.exec(PS1);
var PS_RE = m ? new RegExp(m[1], "i") : null;
function say(v) { return String(v).replace(/[^\x20-\x7E]/g, "").replace(/[!^"]/g, "").trim(); }
function fitsq(name) { return PS_RE && PS_RE.test(name) ? say(name) : ""; }

// for /f "tokens=1,* delims==" on one line: leading delimiters skipped, token 1 to the next '=', '*' the rest after the run
function forf(line) {
  var s = line.replace(/^=+/, ""), i = s.indexOf("=");
  if (i < 0) return { a: s, b: "" };
  return { a: s.slice(0, i), b: s.slice(i).replace(/^=+/, "") };
}
// a small model of the lines cmd runs at :builtin_open (delayed expansion on)
function delayed(text, env) {
  text = text.replace(/%%/g, "%");                               // phase 1 in a batch file
  return text.replace(/!([^!:]+)(?::([^=!]*)=([^!]*))?!/g, function (all, n, a, b) {
    var v = env[n.toUpperCase()]; if (v === undefined) return "";
    return a === undefined ? v : v.split(a).join(b);
  });
}
function runOpen(env) {
  var i = LINES.indexOf(":builtin_open"), j;
  if (i < 0) return null;
  for (j = i + 1; j < LINES.length && !/^if defined NO_BROWSER/i.test(LINES[j]); j++) {
    var l = LINES[j], mm, cond = true;
    if (/^rem\b/i.test(l) || !l) continue;
    if ((mm = /^if (not )?defined (\w+) (.*)$/i.exec(l))) { var d = env[mm[2].toUpperCase()] !== undefined; cond = mm[1] ? !d : d; l = mm[3]; }
    if (!cond) continue;
    if (!(mm = /^set "(\w+)=(.*)"$/.exec(l))) return { error: "line not modelled: " + LINES[j] };
    var v = delayed(mm[2], env);
    if (v === "") delete env[mm[1].toUpperCase()]; else env[mm[1].toUpperCase()] = v;
  }
  return env;
}
function block(text) {
  var a = text.indexOf("\r\n:findbrowser\r\n"), b = text.indexOf("rem -- findbrowser end --", a);
  return a >= 0 && b > a ? text.slice(a + 2, b + "rem -- findbrowser end --".length) : "";
}
function idx(re) { for (var k = 0; k < LINES.length; k++) if (re.test(LINES[k])) return k; return -1; }

var CHECKS = {
  name: function (c) {
    var n = c.check.name, q = fitsq(n);
    ok(c.id + " .ps1 test found", !!PS_RE);
    ok(c.id + " .ps1", (q === n && n !== "") === c.check.ps1 && (c.check.ps1 || q === ""), q);
    ok(c.id + " page", PAGE_RE.test(n) === c.check.page);
    // never passed broken: whatever reaches the address is the name itself, with nothing cmd or a query reads specially
    ok(c.id + " nothing special", q === "" || /^[A-Za-z0-9._-]+$/.test(q), q);
  },
  forf: function (c) { var r = forf(c.check.line); ok(c.id, r.a === c.check.a && r.b === c.check.b, r); },
  url: function (c) {
    var env = { PAGE: c.check.PAGE };
    if (c.check.LIBQ) env.LIBQ = c.check.LIBQ;
    var f = forf("FITSQ=" + c.check.AFITSQ); if (f.b) env.AFITSQ = f.b;
    env.MODELQ = "&model=left-from-before.gguf";                   // a stale value must not survive
    var r = runOpen(env);
    ok(c.id, r && !r.error && r.URL === c.check.expect, r);
  },
  cleared_before_goto: function (c) {
    var clr = idx(/^set "AFITSQ="$/), go = idx(/^if \/I not "!ENGINE!"=="auto" goto engine_chosen$/), last = -1, k;
    for (k = 0; k < go; k++) if (/set "ENGINE=/.test(LINES[k]) && /auto/.test(LINES[k])) last = k;
    ok(c.id, clr >= 0 && go === clr + 1 && clr > last, [clr, go, last]);
  },
  text_has: function (c) { ok(c.id, new RegExp(c.check.re).test(BAT), c.check.re); },
  modelq_fresh: function (c) {
    var o = idx(/^:builtin_open$/), s = idx(/^set "MODELQ="$/), d = idx(/^if defined AFITSQ set "MODELQ=&model=!AFITSQ!"$/), u = idx(/^set "URL=file:\/\/\/!URL: =%%20!\?engine=builtin!LIBQ!!MODELQ!"$/);
    ok(c.id, o >= 0 && o < s && d === s + 1 && s < u && LINES.slice(o + 1, s).every(function (l) { return /^rem\b/i.test(l); }) && LINES.slice(d + 1, u).every(function (l) { return /^set "URL=/.test(l); }), [o, s, d, u]);
  },
  names_only_here: function (c) {
    var a = [], q = [];
    LINES.forEach(function (l, k) { if (/^rem\b/i.test(l)) return; if (/AFITSQ/i.test(l)) a.push(k); if (/MODELQ/i.test(l)) q.push(k); });
    ok(c.id + " AFITSQ in 3 lines", a.length === 3, a.map(function (k) { return LINES[k]; }));
    ok(c.id + " MODELQ in 3 lines", q.length === 3, q.map(function (k) { return LINES[k]; }));
  },
  builtin_open_reached_only_from_builtin: function (c) {
    var o = idx(/^:builtin_open$/), b = idx(/^:builtin$/), gotos = [];
    LINES.forEach(function (l, k) { if (/goto :?builtin_open\b/i.test(l)) gotos.push(k); });
    ok(c.id, b >= 0 && o > b && gotos.every(function (k) { return k > b && k < o; }) && !LINES.slice(b + 1, o).some(function (l) { return /^:/.test(l); }), [b, o, gotos]);
  },
  byte10496: function (c) {
    var want = "if exist \"%TEMP%\\lantern-engine-switch.flag\" goto server_switched\r\nif not defined SWITCHED goto server_old_window\r\n";
    ok(c.id, BATB.slice(10496, 10496 + want.length).toString("latin1") === want, BATB.slice(10496, 10600).toString("latin1"));
  },
  block_sha: function (c) { ok(c.id, crypto.createHash("sha256").update(Buffer.from(block(BAT), "latin1")).digest("hex") === c.check.sha256); },
  ascii_crlf: function (c) {
    ok(c.id + " ps1 ASCII", !/[^\x00-\x7f]/.test(PS1));
    ok(c.id + " bat ASCII", !/[^\x00-\x7f]/.test(BAT));
    ok(c.id + " bat CRLF only", !/[^\r]\n/.test(BAT));
  },
  ps1_lines: function (c) {
    ok(c.id + " the test", !!PS_RE && m[1] === "^[A-Za-z0-9._-]+\\.gguf$", m && m[1]);
    ok(c.id + " no list of sums", !/@\([^)]*'[^']*'\s*\+[^)]*,/.test(PS1.split(/\r?\n/).filter(function (l) { return /FITSQ|fitsq/.test(l); }).join("\n")));
  },
  say_order: function (c) {
    var i1 = PS1.indexOf('Say "FITS" $fits'), i2 = PS1.indexOf('Say "FITSQ" $fitsq'), i3 = PS1.indexOf('Say "BROWSER" $browser');
    ok(c.id, i1 > 0 && i1 < i2 && i2 < i3, [i1, i2, i3]);
  }
};
cases.forEach(function (c) {
  if (!c.check) return;
  var f = CHECKS[c.check.type];
  ok(c.id + " has a known check", !!f, c.check.type);
  if (f) f(c);
});
console.log(cases.length + " cases, " + passes + " checks passed, " + fails + " failed");
if (fails) { console.log("STARTER MODEL REVIEW CASES FAIL"); process.exit(1); }
console.log("ALL STARTER MODEL REVIEW CASES PASS");
