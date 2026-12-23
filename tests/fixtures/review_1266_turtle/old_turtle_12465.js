// Turtle Code's own reader and drawer as 1.24.65 had them (module CODE, cut out word for word), for tests/review_turtle_1266.js to compare with.
"use strict";
  var KNOWN = "FD, BK, RT, LT, REPEAT n [ ... ], PU, PD, HOME";

  function tokenize(src) {
    src = src.replace(/;[^\n]*/g, " ");            // ; comments to end of line
    src = src.replace(/\x5B/g, " [ ").replace(/\x5D/g, " ] ");
    var raw = src.split(/\s+/), out = [];
    for (var i = 0; i < raw.length; i++) if (raw[i]) out.push(raw[i]);
    return out;
  }

  // parse(tokens) -> list of {op,n,body}. Throws kind Errors with hints.
  function parse(toks) {
    var pos = 0;
    function needNum(word) {
      var v = parseFloat(toks[pos]);
      if (isNaN(v)) throw new Error(word + " needs a number after it, like: " + word + " 50");
      pos++; return v;
    }
    function block(inBracket) {
      var list = [];
      while (pos < toks.length) {
        var t = toks[pos].toUpperCase();
        if (t === "]") {
          if (inBracket) { pos++; return list; }
          throw new Error("There is a ] with no REPEAT [ before it.");
        }
        pos++;
        if (t === "FD" || t === "FORWARD") list.push({ op: "FD", n: needNum("FD") });
        else if (t === "BK" || t === "BACK") list.push({ op: "BK", n: needNum("BK") });
        else if (t === "RT" || t === "RIGHT") list.push({ op: "RT", n: needNum("RT") });
        else if (t === "LT" || t === "LEFT") list.push({ op: "LT", n: needNum("LT") });
        else if (t === "REPEAT") {
          var k = needNum("REPEAT");
          if (toks[pos] !== "[") throw new Error("REPEAT " + k + " needs [ brackets ] around the steps to repeat.");
          pos++;
          list.push({ op: "REPEAT", n: Math.floor(k), body: block(true) });
        }
        else if (t === "PU" || t === "PENUP") list.push({ op: "PU" });
        else if (t === "PD" || t === "PENDOWN") list.push({ op: "PD" });
        else if (t === "HOME") list.push({ op: "HOME" });
        else throw new Error("I don't know the word \"" + t + "\". Words I know: " + KNOWN + ".");
      }
      if (inBracket) throw new Error("A [ was opened but never closed with ].");
      return list;
    }
    return block(false);
  }

  function run(prog, ctx, W, H) {
    var t = { x: W / 2, y: H / 2, h: 0, pen: true }; // h: degrees, 0 = up
    var budget = 20000;
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.strokeStyle = "#1d4ed8";
    function exec(list) {
      for (var i = 0; i < list.length; i++) {
        if (--budget < 0) throw new Error("That program is too long to draw (over 20,000 steps). Try smaller REPEAT counts.");
        var c = list[i];
        if (c.op === "REPEAT") { for (var k = 0; k < c.n; k++) { if (budget < 0) break; exec(c.body); } }
        else if (c.op === "RT") t.h += c.n;
        else if (c.op === "LT") t.h -= c.n;
        else if (c.op === "PU") t.pen = false;
        else if (c.op === "PD") t.pen = true;
        else if (c.op === "HOME") { t.x = W / 2; t.y = H / 2; t.h = 0; }
        else { // FD / BK
          var d = c.op === "BK" ? -c.n : c.n;
          var rad = (t.h - 90) * Math.PI / 180;
          var nx = t.x + Math.cos(rad) * d, ny = t.y + Math.sin(rad) * d;
          if (t.pen) { ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(nx, ny); ctx.stroke(); }
          t.x = nx; t.y = ny;
        }
      }
    }
    exec(prog);
    // Draw the turtle: a small triangle pointing along its heading.
    var rad2 = (t.h - 90) * Math.PI / 180;
    ctx.fillStyle = "#16803c";
    ctx.beginPath();
    ctx.moveTo(t.x + Math.cos(rad2) * 10, t.y + Math.sin(rad2) * 10);
    ctx.lineTo(t.x + Math.cos(rad2 + 2.5) * 7, t.y + Math.sin(rad2 + 2.5) * 7);
    ctx.lineTo(t.x + Math.cos(rad2 - 2.5) * 7, t.y + Math.sin(rad2 - 2.5) * 7);
    ctx.closePath(); ctx.fill();
  }

module.exports = { tokenize: tokenize, parse: parse, run: run };
