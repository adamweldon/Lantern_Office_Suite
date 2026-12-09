// foreman_probe.js -- (1.24.47) the foreman's behaviour probe, run by npm test.
// Loads the bundle in Chromium (WebGPU on a software GPU) and runs foreman.probe.js in the page:
// the suite's apps and tiles, the built-in engine's handle (Lantern.llm) with the probe's tiny
// Qwen3.5 model, the "webgpu" engine in Lantern.ai, the AI app's panel, the library starter.
// Passes when the page is ready, the console has no error, the probe names no failure, and what
// it recorded is what tests/fixtures/foreman_probe.json holds (the version apart).
// When what the page does is meant to change, run:  node tests/foreman_probe.js --keep
// SKIP (and pass) only where there is no Playwright on the machine; that is said in the output.
"use strict";
var cp = require("child_process"), fs = require("fs"), path = require("path");
var root = path.join(__dirname, ".."), kept = path.join(__dirname, "fixtures", "foreman_probe.json");
var r = cp.spawnSync("node", ["tools/foreman.mjs", "smoke", "Lantern_Office_Suite.html"], { cwd: root, encoding: "utf8", timeout: 1500000, maxBuffer: 64 * 1024 * 1024 });
var out = r.stdout || "", s = null, fails = [];
try { s = JSON.parse(out.slice(out.indexOf("{"))); } catch (e) { fails.push("the foreman printed no result: " + String(out + (r.stderr || "")).slice(0, 300)); }
function flat(o, pre, into) {
  if (o && typeof o === "object") { var ks = Object.keys(o); if (!ks.length) into[pre] = Array.isArray(o) ? "[]" : "{}"; ks.forEach(function (k) { flat(o[k], pre ? pre + "." + k : k, into); }); }
  else into[pre] = JSON.stringify(o);
  return into;
}
if (s && !s.ran) {
  if (/Playwright is not installed/.test(s.reason || "")) { console.log("SKIP  no Playwright on this machine: the probe was not run (" + s.reason + ")"); console.log("ALL FOREMAN PROBE CHECKS PASS (skipped)"); process.exit(0); }
  fails.push("the browser run did not happen: " + s.reason);
} else if (s) {
  if (!s.ready) fails.push("the page never became ready");
  if (s.probeError) fails.push("the probe threw: " + s.probeError);
  (s.errors || []).forEach(function (e) { fails.push("console error: " + e); });
  var p = s.probe || {};
  (p.__fail || []).forEach(function (f) { fails.push("probe: " + f); });
  ["suite", "llm", "route", "panel", "library", "starter", "one", "resources", "split", "video_decode"].forEach(function (k) { if (!p[k] || typeof p[k] !== "object") fails.push("probe area " + k + " recorded nothing: " + JSON.stringify(p[k])); });
  var pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  if (p.suite && p.suite.version !== pkg.version) fails.push("the page says version " + p.suite.version + ", package.json " + pkg.version);
  var now = JSON.parse(JSON.stringify(p)); delete now.__fail; if (now.suite) delete now.suite.version;
  if (process.argv.indexOf("--keep") >= 0 && !fails.length) { fs.writeFileSync(kept, JSON.stringify(now, null, 1) + "\n"); console.log("kept " + path.relative(root, kept)); }
  if (!fs.existsSync(kept)) fails.push("no kept result (tests/fixtures/foreman_probe.json): run with --keep");
  else {
    var a = flat(JSON.parse(fs.readFileSync(kept, "utf8")), "", {}), b = flat(now, "", {});
    Object.keys(a).concat(Object.keys(b)).filter(function (k, i, all) { return all.indexOf(k) === i; }).forEach(function (k) {
      if (a[k] !== b[k]) fails.push("behaviour changed at " + k + ": kept " + a[k] + ", now " + b[k]);
    });
    console.log("probe: " + Object.keys(b).length + " facts recorded in " + Math.round((s.ms || 0) / 1000) + " s");
  }
}
if (fails.length) { fails.slice(0, 30).forEach(function (f) { console.log("FAIL  " + f); }); console.log(fails.length + " FOREMAN PROBE CHECK(S) FAILED"); process.exit(1); }
console.log("ALL FOREMAN PROBE CHECKS PASS");
