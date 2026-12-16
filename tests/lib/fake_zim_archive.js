// fake_zim_archive.js -- a plain in-memory stand-in for contract C5's archive (agent/orders/2026-12-15-reader/PLAN.md,
// section 6), so that ZIM_TITLES can be built and tested before ZIM_ARCHIVE exists (tests/zim_titles.js uses it only
// while the source's ZIM_ARCHIVE is missing or a stub). It is built from a fixture's JSON (tests/fixtures/zim/*.json),
// or from a list of entries; it holds no file bytes, so content() rejects.
//
//   var F = require("./lib/fake_zim_archive.js");
//   var a = F.fromJson(json, "book_id");          // a C5 archive: every method returns a Promise
//   var b = F.fromEntries(entries, titleOrderIndexes, "A", "big");
//
// Its rules are those tests/zim_reader.js asks of the real one: entries in (namespace, path) UTF-8 byte order;
// titleAt(k) over the title list (the v1 listing, else the content namespace's part of the v0 list);
// titleLowerBound(ns, title) by UTF-8 bytes; findPath gives null when absent; the title is the path when empty.
"use strict";

function bytes(s) { return Buffer.from(s, "utf8"); }
function cmp(a, b) { return Buffer.compare(bytes(a), bytes(b)); }

function fromEntries(entries, titleList, contentNs, id, meta) {
  var ents = entries.map(function (e, i) {
    return { index: i, ns: e.ns, path: e.path, title: e.title || e.path, mime: e.mime == null ? 0 : e.mime,
      mimeType: e.mimetype || e.mimeType || (e.mime === -1 ? null : "text/html"), cluster: e.cluster == null ? null : e.cluster,
      blob: e.blob == null ? null : e.blob, redirect: e.mime === -1 ? (e.redirectIndex == null ? null : e.redirectIndex) : null };
  });
  // check the order the real file has
  for (var i = 1; i < ents.length; i++) {
    var c = cmp(ents[i - 1].ns, ents[i].ns) || cmp(ents[i - 1].path, ents[i].path);
    if (c >= 0) throw new Error("fake archive: entries not in (namespace, path) byte order at " + i);
  }
  var titles = titleList.map(function (k) { return ents[k]; });
  function P(v) { return Promise.resolve(v); }
  function copy(d) { return d ? JSON.parse(JSON.stringify(d)) : d; }
  var a = {
    id: id, source: null, fake: true,
    header: { entryCount: ents.length, mainPage: null },
    mimeTypes: ["text/html"], newScheme: contentNs === "C", contentNs: contentNs,
    titleCount: titles.length, hasFulltext: false,
    direntAt: function (i) { return i >= 0 && i < ents.length ? P(copy(ents[i])) : Promise.reject(new Error("no entry " + i)); },
    titleAt: function (k) { return k >= 0 && k < titles.length ? P(copy(titles[k])) : Promise.reject(new Error("no title " + k)); },
    titleLowerBound: function (ns, title) {
      if (ns !== contentNs) return Promise.reject(new Error("fake archive: titles of namespace " + ns + " are not listed"));
      var lo = 0, hi = titles.length, b = bytes(title);
      while (lo < hi) { var mid = (lo + hi) >> 1; if (Buffer.compare(bytes(titles[mid].title), b) < 0) lo = mid + 1; else hi = mid; }
      return P(lo);
    },
    findPath: function (ns, path) {
      var lo = 0, hi = ents.length;
      while (lo < hi) { var mid = (lo + hi) >> 1; var c = cmp(ents[mid].ns, ns) || cmp(ents[mid].path, path); if (c < 0) lo = mid + 1; else hi = mid; }
      return P(lo < ents.length && ents[lo].ns === ns && ents[lo].path === path ? copy(ents[lo]) : null);
    },
    content: function () { return Promise.reject(new Error("the fake archive holds no content")); },
    metadata: function (name) { return P(meta && Object.prototype.hasOwnProperty.call(meta, name) ? meta[name] : null); }
  };
  return a;
}

function fromJson(j, id) {
  var list;
  if (j.titleListV1) list = j.titleListV1;
  else list = j.titleListV0.filter(function (k) { return j.entries[k].ns === j.contentNs; });
  return fromEntries(j.entries, list, j.contentNs, id || String(j.file || "").replace(/\.zim$/, ""), j.metadata);
}

// n articles A/Pnnnnnn titled "Article nnnnnn" (the titles a permutation of the paths, as tools/make_test_zims.py
// --big writes them), without making the file.
function big(n) {
  var ents = [], k;
  for (k = 0; k < n; k++) ents.push({ ns: "A", path: "P" + ("00000" + k).slice(-6), title: "Article " + ("00000" + ((k * 7919) % n)).slice(-6), mime: 0 });
  var order = ents.map(function (e, i) { return i; }).sort(function (x, y) { return cmp(ents[x].title, ents[y].title); });
  return fromEntries(ents, order, "A", "big", {});
}

module.exports = { fromJson: fromJson, fromEntries: fromEntries, big: big };
