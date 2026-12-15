// review_share_1258.js -- the first review of 1.24.58's page side, replayed (tests/fixtures/review_share_1258.json:
// a reviewer's own 518 texts for Lantern's QR encoder and 393 values of share= for Lantern.share.address()).
//   1. every text the reviewer wanted a code for gets one, of the right side for its length; every other gets null;
//   2. where the decoder zxing-cpp is on the machine (pip install zxing-cpp), each code is read back as its text
//      (OpenCV's decoder fails 26 of these on the reference encoder's own codes too, so it is not used here). SKIP is said where it is not;
//   3. every share= value gives what the reviewer held right by the rule, but four the lead ruled the other way in
//      round 2 (agent/orders/2026-12-14-remote/spec.md): `local` alone, a label over 63 characters, a name over 253.
// The module SHARE_ADDRESS is cut out of the source and run alone with a stand-in window.location for each value.
"use strict";
var fs = require("fs"), path = require("path"), cp = require("child_process"), os = require("os"), vm = require("vm");
var B = require("./doors_boot.js");
var SRC = process.env.LANTERN_SRC || path.join(__dirname, "..", "src", "lantern.inner.html");
var R = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "review_share_1258.json"), "utf8"));
var fails = 0;
function ok(name, cond, info) { if (cond) console.log("ok   " + name); else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 700))); } }
var src = fs.readFileSync(SRC, "utf8"), a = src.indexOf("// MODULE: SHARE_ADDRESS - START"), b = src.indexOf("// MODULE: SHARE_ADDRESS - END");
var mod = a >= 0 && b > a ? src.slice(a, b) : "";
function address(c) {
  var host = c.host || (c.hostname + (c.port ? ":" + c.port : ""));
  var w = { Lantern: {}, location: { protocol: c.protocol, hostname: c.hostname, host: host, port: c.port || "", search: c.search, hash: "", pathname: "/", origin: c.protocol + "//" + host, href: c.protocol + "//" + host + "/" + c.search } };
  w.window = w; w.decodeURIComponent = decodeURIComponent; w.document = { location: w.location };
  try { vm.runInNewContext(mod, w); return w.Lantern.share && w.Lantern.share.address ? w.Lantern.share.address() : "NO-EXPORT"; } catch (e) { return "THREW " + e.message; }
}
function ruled(c) {   // the four cases the lead ruled against the reviewer's reading: the name's own limits
  var m = /^http:\/\/([^:\/]+)/.exec(c.wants || ""); if (!m) return false;
  var h = m[1], labels = h.split(".");
  return /[A-Za-z]/.test(h) && (labels.length < 2 || h.length > 253 || labels.some(function (l) { return l.length > 63; }));
}
B.boot(process.env.LANTERN_SRC).then(function (X) {
  var Q = X.L.qr, bad = [], made = [];
  ok("0. Lantern.qr.matrix and the module SHARE_ADDRESS are there", !!(Q && Q.matrix) && mod.length > 100);
  if (!Q || !Q.matrix || !mod) { console.log("SHARE REVIEW CHECKS FAILED: 1"); process.exit(1); }
  R.qr.forEach(function (c, i) {
    var m = null, n = Buffer.byteLength(c.text, "utf8"); try { m = Q.matrix(c.text); } catch (e) { m = "threw"; }
    if (c.wants === "null") { if (m !== null) bad.push({ i: i, bytes: n, got: typeof m }); return; }
    if (!m || m === "threw" || (m.length - 17) % 4 || m.length < 21 || m.length > 57 || !m.every(function (r) { return r.length === m.length; })) { bad.push({ i: i, bytes: n, got: m && m.length }); return; }
    made.push({ text: c.text, rows: m.map(function (r) { return r.map(function (x) { return x ? "1" : "0"; }).join(""); }) });
  });
  ok("1. " + R.qr.length + " texts of the reviewer's: a square code for each that fits, null for each that does not", !bad.length && made.length > 400, bad.slice(0, 5));
  var have = cp.spawnSync("python3", ["-c", "import zxingcpp, numpy"], { encoding: "utf8" });
  if (have.status !== 0) console.log("SKIP 2. zxing-cpp is not on this machine: the reviewer's " + made.length + " codes were not read back by a decoder");
  else {
    var f = path.join(os.tmpdir(), "lantern-qr-review-" + process.pid + ".json"); fs.writeFileSync(f, JSON.stringify(made));
    var py = "import json,sys,numpy as np,zxingcpp\nbad=[]\nfor i,c in enumerate(json.load(open(sys.argv[1]))):\n n=len(c['rows']);s=6;img=np.full(((n+8)*s,(n+8)*s),255,np.uint8)\n for y,r in enumerate(c['rows']):\n  for x,ch in enumerate(r):\n   if ch=='1': img[(y+4)*s:(y+5)*s,(x+4)*s:(x+5)*s]=0\n rs=zxingcpp.read_barcodes(img)\n if not rs or rs[0].bytes!=c['text'].encode('utf-8'): bad.append(i)\nprint('BAD',json.dumps(bad))";
    var r = cp.spawnSync("python3", ["-c", py, f], { encoding: "utf8", maxBuffer: 1 << 24 }); try { fs.unlinkSync(f); } catch (e) { /* gone */ }
    ok("2. zxing-cpp reads each of the " + made.length + " codes back as its text, byte for byte", /BAD \[\]/.test(r.stdout || ""), (r.stdout || r.stderr || "").slice(-300));
  }
  var wrong = [], over = 0;
  R.address.forEach(function (c) { var want = c.wants, got = address(c); if (ruled(c)) { want = ""; over++; } if (got !== want) wrong.push({ search: String(c.search).slice(0, 90), hostname: c.hostname, wants: want, got: got }); });
  ok("3. " + R.address.length + " values of share= give what the rule gives (" + over + " ruled by the lead: a name's limits)", !wrong.length && over === 4, { over: over, wrong: wrong.slice(0, 4) });
  console.log(fails ? "SHARE REVIEW CHECKS FAILED: " + fails : "ALL SHARE REVIEW CHECKS PASS");
  process.exit(fails ? 1 : 0);
}).catch(function (e) { console.log("FAIL boot " + (e && e.stack || e)); process.exit(1); });
