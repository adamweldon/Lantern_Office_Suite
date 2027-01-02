// What review_photo_1273.py puts in the page: pictures made from round.json's steps, and two pictures compared part by part.
window.RV = (function () {
  var P = Lantern.photo, D = P.doc, M = P.math;
  function rnd(s) { return function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
  function noise(w, h, seed, alpha, coarse) {
    var cv = M.canvas(w, h), g = M.ctx(cv), r = rnd(seed * 7919 + 1), id = g.createImageData(w, h), a = id.data, n = a.length, k;
    for (k = 0; k < n; k += 4) { if (coarse && k % 64 && k > 64) { a[k] = a[k - 4]; a[k + 1] = a[k - 3]; a[k + 2] = a[k - 2]; a[k + 3] = a[k - 1]; continue; } a[k] = r() * 256; a[k + 1] = r() * 256; a[k + 2] = r() * 256; a[k + 3] = alpha ? r() * 256 : 255; }
    g.putImageData(id, 0, 0); return cv;
  }
  function build(steps) {
    var d, ids = {};
    steps.forEach(function (s) {
      var n = s[0], p = s[1], l;
      if (n === "new") d = D.create(p.w, p.h, { name: p.name || "Made", dpi: p.dpi, fill: p.fill });
      else if (n === "op") { if (P.ops.exec(d, p, s[2]) === undefined) { /* ran */ } }
      else if (n === "noise") D.run(d, "noise", function () { D.add(d, D.layer({ name: "Noise " + p.seed, cv: noise(p.w || d.w, p.h || d.h, p.seed, p.alpha, p.coarse), x: p.x, y: p.y })); });
      else if (n === "dot") D.run(d, "dot", function () { var g = M.ctx(D.touch(d, d.layers[d.active])); g.fillStyle = "rgba(" + p[0] + "," + p[1] + "," + p[2] + "," + p[3] / 255 + ")"; g.fillRect(0, 0, 1, 1); });
      else if (n === "ramp") D.run(d, "ramp", function () { var g = M.ctx(D.touch(d, d.layers[0])), id = g.createImageData(d.w, d.h); for (var k = 0; k < id.data.length; k += 4) { id.data[k] = 255; id.data[k + 1] = 60; id.data[k + 2] = 7; id.data[k + 3] = (k / 4) % 256; } g.putImageData(id, 0, 0); });
      else if (n === "mask") D.run(d, "mask", function () { l = D.active(d); l.mask = { cv: noise(p.w, p.h, p.seed, true), x: p.x, y: p.y, on: true, def: p.def }; l.ver++; });
      else if (n === "allfx") { var fx = {}; KINDS.forEach(function (k) { fx[k] = P.fx.defaults(k); }); P.ops.exec(d, "setFx", { fx: fx }); }
      else if (n === "eachfx") KINDS.forEach(function (k, i) { D.run(d, k, function () { D.add(d, D.layer({ name: k, cv: noise(30, 25, i + 1), x: 10 + i % 4 * 45, y: 10 + Math.floor(i / 4) * 45 })); }); var f = {}; f[k] = P.fx.defaults(k); P.ops.exec(d, "setFx", { fx: f }); });
      else if (n === "alladj") Object.keys(P.adjUI.TYPES).forEach(function (k, i) { if (P.adjUI.TYPES[k].direct) return; var q = P.adjUI.TYPES[k].init({ d: d }); if (p.move) moveAll(q, i + 1); P.ops.exec(d, "newAdjustment", { type: k, p: q, name: k }); P.ops.exec(d, "setLayer", { opacity: 0.3 }); });
      else if (n === "group") P.ops.exec(d, "groupLayers", p);
      else if (n === "guides") D.run(d, "guides", function () { d.guides = p; });
      else if (n === "fgbg") { d.fg = p[0]; d.bg = p[1]; }
      else if (n === "share") D.run(d, "share", function () { var o = D.active(d); D.add(d, D.layer({ name: "Same", cv: o.cv, x: 5, y: 5 })); });
    });
    return d;
  }
  var KINDS = ["shadow", "glow", "stroke", "inner", "overlay", "gradient", "innerGlow", "bevel", "satin", "pattern"];
  function moveAll(q, i) { Object.keys(q).forEach(function (k, j) { var v = q[k]; if (typeof v === "number") q[k] = k === "gamma" ? 1.37 : v + ((i + j) % 5) * 3; else if (typeof v === "boolean") q[k] = !v; else if (v && typeof v === "object") moveAll(v, i + 1); }); }
  function pix(a, b) {   // "" when alike, else what differs
    if (!a || !b) return !a === !b ? "" : "one is missing";
    if (a.width !== b.width || a.height !== b.height) return "size " + a.width + "x" + a.height + " became " + b.width + "x" + b.height;
    if (a === b) return "";
    var n = 0, most = 0, H = 2000;
    for (var y = 0; y < a.height; y += H) { var h = Math.min(H, a.height - y), p = a.getContext("2d").getImageData(0, y, a.width, h).data, q = b.getContext("2d").getImageData(0, y, a.width, h).data; for (var k = 0; k < p.length; k++) if (p[k] !== q[k]) { n++; most = Math.max(most, Math.abs(p[k] - q[k])); } }
    return n ? n + " values of " + a.width * a.height * 4 + " differ, by " + most + " at most" : "";
  }
  function canon(v) { if (v && typeof v === "object" && !Array.isArray(v)) { var o = {}; Object.keys(v).sort().forEach(function (k) { if (v[k] !== undefined) o[k] = canon(v[k]); }); return o; } return Array.isArray(v) ? v.map(canon) : v === undefined ? null : v; }
  var same = function (a, b) { return JSON.stringify(canon(a)) === JSON.stringify(canon(b)); };
  function groupAt(d, l) { for (var k = 0; k < d.layers.length; k++) if (d.layers[k].id === l.gid && d.layers[k].kind === "group") return k; return -1; }
  function diff(a, b, only) {
    var out = [];
    function say(k, x, y) { if (!same(x, y)) out.push(k + ": " + (JSON.stringify(x) || "none").slice(0, 70) + " became " + (JSON.stringify(y) || "none").slice(0, 70)); }
    ["w", "h", "dpi", "fg", "bg", "active", "guides"].forEach(function (k) { say(k, a[k], b[k]); });
    say("path", a.path || null, b.path || null);
    var s;
    if ((s = pix(a.sel, b.sel))) out.push("selection: " + s); if ((s = pix(a.pattern, b.pattern))) out.push("pattern: " + s);
    say("channels", a.channels.map(function (c) { return c.name; }), b.channels.map(function (c) { return c.name; }));
    a.channels.forEach(function (c, i) { if (b.channels[i] && (s = pix(c.cv, b.channels[i].cv))) out.push("channel " + i + ": " + s); });
    say("number of layers", a.layers.length, b.layers.length);
    a.layers.forEach(function (l, i) {
      var m = b.layers[i], of = "layer " + i + " (" + l.name.slice(0, 20) + ") "; if (!m) return;
      ["name", "kind", "x", "y", "visible", "opacity", "fill", "blend", "clip", "lockAlpha", "locked", "open", "adj", "text", "shape", "fillSpec", "fx"].forEach(function (k) { say(of + k, l[k], m[k]); });
      say(of + "group", groupAt(a, l), groupAt(b, m));
      if ((s = pix(l.cv, m.cv))) out.push(of + "pixels: " + s);
      if (!l.mask !== !m.mask) out.push(of + "mask: " + !!l.mask + " became " + !!m.mask);
      else if (l.mask) { ["x", "y", "on", "def"].forEach(function (k) { say(of + "mask " + k, l.mask[k], m.mask[k]); }); if ((s = pix(l.mask.cv, m.mask.cv))) out.push(of + "mask pixels: " + s); }
    });
    if ((s = pix(P.compose.all(a), P.compose.all(b)))) out.push("the picture as it looks: " + s);
    return out;
  }
  function bytes(r) { return r.blob.arrayBuffer().then(function (x) { return new Uint8Array(x); }); }
  function again(d, fmt) { return P.files.save(d, fmt).then(function (r) { return bytes(r).then(function (b) { return P.files.open({ bytes: b, name: r.name }).then(function (e) { return { d: e, b: b, name: r.name }; }); }); }); }
  // saved as a project, opened, compared; then a second time: the two files are to be the same bytes
  function round(d) {
    return again(d, "lphoto").then(function (r) {
      var o = { diff: diff(d, r.d), size: r.b.length, hist: r.d.hist.length, saved: r.d.saved };
      return again(r.d, "lphoto").then(function (q) { var y = Lantern.zip.read(q.b), z = Lantern.zip.read(r.b), t = function (v) { var j = JSON.parse(v.text("project.json")), n = {}; j.layers.forEach(function (l, i) { n[l.id] = i; }); j.layers.forEach(function (l) { l.id = n[l.id]; if (l.gid != null) l.gid = n[l.gid]; }); return JSON.stringify(j); };
        o.twice = t(y) === t(z) && y.names.join() === z.names.join() && y.names.slice(1).every(function (n) { var a = y.bytes(n), b = z.bytes(n); return a.length === b.length && a.every(function (v, i) { return v === b[i]; }); }); return o; });
    });
  }
  return { build: build, diff: diff, round: round, again: again, bytes: bytes, noise: noise, pix: pix };
})();
