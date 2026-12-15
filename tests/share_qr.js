// share_qr.js -- acceptance test for order q1 (QR_ENCODE, 1.24.58): Lantern draws a QR code itself, so a phone can
// be pointed at the computer that shares its AI (agent/orders/2026-12-14-remote/PLAN.md, R3).
// Written by the lead before any module code; every part fails on the untouched 1.24.57 source.
//   1. Lantern.qr.matrix(text) is, square for square, what a reference encoder made for 30 texts
//      (tests/fixtures/qr_vectors.json: segno 1.6.6, byte mode, level M, versions 1 to 10, each at the last length a
//      version holds and the first the next one needs; every one of them read back by OpenCV's decoder when made);
//   2. a text too long for version 10 at level M (214 bytes and more) gives null, never a wrong code; so does "";
//   3. the answer is an array of rows of true/false, square, and the same when asked twice;
//   4. where OpenCV is on the machine (python3 -c "import cv2"), Lantern's own matrices are drawn and decoded: each
//      reads back as its text. SKIP is said where it is not.
// Usage: node tests/share_qr.js   (LANTERN_SRC=<an inner source> for another file)
"use strict";
var fs = require("fs"), path = require("path"), cp = require("child_process"), os = require("os");
var B = require("./doors_boot.js");
var V = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "qr_vectors.json"), "utf8")).cases;
var fails = 0;
function ok(name, cond, info) { if (cond) console.log("ok   " + name); else { fails++; console.log("FAIL " + name + (info === undefined ? "" : " got " + JSON.stringify(info).slice(0, 600))); } }
function rows(m) { return m.map(function (r) { return r.map(function (x) { return x ? "1" : "0"; }).join(""); }); }
B.boot(process.env.LANTERN_SRC).then(function (X) {
  var L = X.L, Q = L.qr;
  ok("0. Lantern.qr.matrix is there", !!(Q && typeof Q.matrix === "function"));
  if (!Q || typeof Q.matrix !== "function") { console.log("SHARE QR CHECKS FAILED: 1"); process.exit(1); }
  var bad = [], shape = [], made = [];
  V.forEach(function (c) {
    var m = null; try { m = Q.matrix(c.text); } catch (e) { m = "threw " + e.message; }
    if (!m || typeof m === "string" || !m.length) { bad.push({ bytes: c.bytes, got: m }); return; }
    var r = rows(m); made.push({ text: c.text, rows: r });
    if (r.length !== c.rows.length || r.join("\n") !== c.rows.join("\n")) bad.push({ bytes: c.bytes, version: c.version, mask: c.mask, side: r.length, wants: c.rows.length });
    if (!m.every(function (row) { return row.length === m.length && row.every(function (x) { return x === true || x === false; }); })) shape.push(c.bytes);
    if (rows(Q.matrix(c.text)).join("") !== r.join("")) shape.push("twice " + c.bytes);
  });
  ok("1. " + V.length + " texts come out square for square as the reference encoder made them", !bad.length, bad.slice(0, 5));
  var long = [214, 215, 300, 3000].map(function (n) { var m; try { m = Q.matrix(new Array(n + 1).join("q")); } catch (e) { m = "threw"; } return m; });
  var two = null; try { two = Q.matrix("éééééééé".repeat(14)); } catch (e) { two = "threw"; }   // 112 letters, 224 bytes
  var empty; try { empty = Q.matrix(""); } catch (e) { empty = "threw"; }
  ok("2. a text too long for version 10 gives null (214, 215, 300, 3,000 bytes; 112 letters of two bytes each), and so does no text",
    long.every(function (m) { return m === null; }) && two === null && empty === null, { long: long.map(function (m) { return m === null ? null : typeof m; }), two: two === null ? null : typeof two, empty: empty === null ? null : typeof empty });
  ok("3. every answer is square, of true and false only, and the same when asked again", !shape.length, shape);
  var have = cp.spawnSync("python3", ["-c", "import cv2, numpy"], { encoding: "utf8" });
  if (have.status !== 0) { console.log("SKIP 4. OpenCV is not on this machine: Lantern's codes were not read back by a decoder"); }
  else {
    var f = path.join(os.tmpdir(), "lantern-qr-" + process.pid + ".json"); fs.writeFileSync(f, JSON.stringify(made));
    var py = "import json,sys,numpy as np,cv2\nd=cv2.QRCodeDetector();bad=[]\nfor c in json.load(open(sys.argv[1])):\n n=len(c['rows']);s=8;img=np.full(((n+8)*s,(n+8)*s),255,np.uint8)\n for y,r in enumerate(c['rows']):\n  for x,ch in enumerate(r):\n   if ch=='1': img[(y+4)*s:(y+5)*s,(x+4)*s:(x+5)*s]=0\n v,_,_=d.detectAndDecode(img)\n if v!=c['text']: bad.append(len(c['text']))\nprint('BAD',json.dumps(bad))";
    var r = cp.spawnSync("python3", ["-c", py, f], { encoding: "utf8" }); try { fs.unlinkSync(f); } catch (e) { /* gone */ }
    ok("4. OpenCV's decoder reads each of Lantern's " + made.length + " codes back as its text", made.length === V.length && /BAD \[\]/.test(r.stdout || ""), (r.stdout || r.stderr || "").slice(-300));
  }
  console.log(fails ? "SHARE QR CHECKS FAILED: " + fails : "ALL SHARE QR CHECKS PASS");
  process.exit(fails ? 1 : 0);
}).catch(function (e) { console.log("FAIL boot " + (e && e.stack || e)); process.exit(1); });
