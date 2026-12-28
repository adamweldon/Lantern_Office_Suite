// made_tile_makers.js -- what made_tile_frame.py runs in a tile: every method, setter and constructor this browser has, called with
// what could make a <link> or an <iframe>. fuzz(done, note): done gets {calls, threw, objects, makers: {name: times}}, the makers being
// those out of which a REAL one came (by the interface's own getter, never by its name). In a plain frame it finds some thirty.
window.fuzz = function (done, note) {
  var X = "http://www.w3.org/1999/xhtml", H = "<li" + "nk rel=x href=x:y><ifr" + "ame><\/iframe>", XM = "<li" + "nk xmlns='" + X + "'/>";
  var out = {}, calls = 0, threw = 0, LE = HTMLLinkElement, IF = HTMLIFrameElement, D = document, I = D.implementation;
  var by = Document.prototype.getElementsByTagNameNS, byE = Element.prototype.getElementsByTagNameNS, ownerRoot = Node.prototype.getRootNode;
  function real(n) { // the brand, not the name: a getter of the interface throws on anything else
    if (!n || typeof n !== "object") return false;
    try { relGet.call(n); return "link"; } catch (e) {}
    try { nameGet.call(n); return "iframe"; } catch (e) {}
    return false;
  }
  var relGet = Object.getOwnPropertyDescriptor(LE.prototype, "rel").get, nameGet = Object.getOwnPropertyDescriptor(IF.prototype, "name").get;
  function deep(n, d) { // a node with all under it, shadow roots and template contents too; a list
    if (!n || typeof n !== "object" || d > 6) return false;
    var r = real(n), k, i; if (r) return r;
    if (n instanceof Node) { for (k = n.firstChild; k; k = k.nextSibling) if ((r = deep(k, d + 1))) return r; if (n.shadowRoot && (r = deep(n.shadowRoot, d + 1))) return r; if (n instanceof HTMLTemplateElement && (r = deep(n.content, d + 1))) return r; if (n instanceof Document && n !== D && d === 0) return false; }
    else if (typeof n.length === "number" && !(n instanceof Window)) for (i = 0; i < Math.min(n.length, 10); i++) if ((r = deep(n[i], d + 1))) return r;
    return false;
  }
  function mk(f) { try { return f(); } catch (e) { return null; } }
  function sel() { var r = D.createRange(); r.selectNodeContents(ed); var s = getSelection(); s.removeAllRanges(); s.addRange(r); return s; }
  var ed = D.createElement("div"); ed.contentEditable = "true"; ed.textContent = "edit"; D.body.appendChild(ed);
  var TAGS = "a abbr area article audio b base body br button canvas col data datalist details dialog div dl embed fieldset font form frame frameset geolocation h1 head hr html i img input ins label legend li map marquee menu meta meter object ol optgroup option output p param permission picture pre progress q script search select selectedcontent selectlist slot source span style table tbody td template textarea tfoot th thead time title tr track ul video xmp plaintext noscript noembed noframes fencedframe portal".split(" ");
  var objs = [];
  objs.push([D, "document"], [I, "implementation"], [mk(function () { return I.createHTMLDocument("x"); }), "htmldoc"], [mk(function () { return I.createDocument(X, "html", null); }), "xmldoc"], [mk(function () { return new DOMParser().parseFromString("<a/>", "text/xml"); }), "parsed"], [mk(function () { return new Document(); }), "newdoc"], [mk(function () { return new DOMParser(); }), "parser"], [mk(function () { return D.createRange(); }), "range"], [new XMLSerializer(), "serializer"], [D.createDocumentFragment(), "fragment"], [getSelection(), "selection"], [window.customElements, "customElements"], [window.trustedTypes, "trustedTypes"], [window, "window"], [mk(function () { return new XSLTProcessor(); }), "xslt"], [navigator, "navigator"], [mk(function () { return new XMLHttpRequest(); }), "xhr"], [mk(function () { return new XPathEvaluator(); }), "xpath"], [mk(function () { return new Sanitizer(); }), "sanitizer"], [window.documentPictureInPicture, "dpip"], [mk(function () { return D.createElement("div").attachShadow({ mode: "open" }); }), "shadow"]);
  TAGS.forEach(function (t) { objs.push([mk(function () { return D.createElement(t); }), t]); });
  "svg image use foreignObject script style a feImage animate set".split(" ").forEach(function (t) { objs.push([mk(function () { return D.createElementNS("http://www.w3.org/2000/svg", t); }), "svg:" + t]); });
  "math mi annotation-xml semantics".split(" ").forEach(function (t) { objs.push([mk(function () { return D.createElementNS("http://www.w3.org/1998/Math/MathML", t); }), "math:" + t]); });
  Object.getOwnPropertyNames(window).forEach(function (k) { if (/^[A-Z]/.test(k) && typeof window[k] === "function") objs.push([window[k], k]); }); // statics and constructors
  var ARGS = [["link"], ["iframe"], [X, "link"], [X, "iframe"], [X, "link", null], [X, "a:iframe", null], [X, "x:link", null], [H], [H, "text/html"], [XM, "application/xhtml+xml"], [XM, "text/xml"], ["beforeend", H], ["insertHTML", false, H], [H, {}], [H, { sanitizer: { elements: ["link", "iframe"], attributes: ["rel"] }, runScripts: true }], ["link", { is: "a-b" }], ["a-b", class extends LE {}, { extends: "link" }], [LE], [{ raw: [H] }], [0, H], [["link"]], []];
  var SKIP = /^(alert|confirm|prompt|print|open|close|stop|location|history|navigation|reload|assign|replace|go|back|forward|navigate|requestFullscreen|requestPointerLock|setTimeout|setInterval|setImmediate|requestAnimationFrame|requestIdleCallback|queueMicrotask|constructor|fuzz|eval|Function|debugger|postMessage|focus|blur|moveTo|moveBy|resizeTo|resizeBy|remove|submit|requestSubmit|reset|click|dispatchEvent|play|load|webkitRequestFullscreen|webkitRequestFullScreen|showPicker|showModal|show|showPopover|Atomics|WebAssembly|SharedArrayBuffer|Worker|SharedWorker|WebSocket|Array|ArrayBuffer|Promise|normalize)$/;
  function look(v, o, tag, how) {
    var r = deep(v, 0) || (o instanceof Node && !(o instanceof Document) && deep(o, 0)) || deep(ed, 0);
    var docs = [D].concat(o instanceof Document && o !== D ? [o] : []), i;
    for (i = 0; !r && i < docs.length; i++) { if (by.call(docs[i], X, "link").length) r = "link in " + tag; else if (by.call(docs[i], X, "iframe").length) r = "iframe in " + tag; }
    if (r) { out[how] = (out[how] || 0) + 1; [D, o].forEach(function (d) { if (d instanceof Document) ["link", "iframe"].forEach(function (t) { var l = by.call(d, X, t); while (l.length) l[0].parentNode.removeChild(l[0]); }); }); ed.textContent = "edit"; if (o instanceof Element || o instanceof DocumentFragment) while (o.firstChild) o.removeChild(o.firstChild); }
  }
  function each(p) {
    var o = p[0], tag = p[1], seen = {}, q;
    if (!o) return;
    var fromHTML = o instanceof HTMLElement;
    for (q = o; q && q !== Object.prototype && q !== Function.prototype; q = Object.getPrototypeOf(q)) if (!(o instanceof Element && /^(Element|Node|EventTarget|HTMLElement|SVGElement|MathMLElement)$/.test(q.constructor.name) && !/^(div|template|svg:svg|math:math)$/.test(tag))) Object.getOwnPropertyNames(q).concat(Object.getOwnPropertySymbols(q)).forEach(function (n) {
      var d, s = String(n), root = (q.constructor && q.constructor.name) || tag;
      if (seen[s] || SKIP.test(s) || /^on/.test(s)) return; seen[s] = 1;
      try { d = Object.getOwnPropertyDescriptor(q, n); } catch (e) { return; }
      if (d && d.set && o !== window) [H, XM, "link"].forEach(function (v) { calls++; try { if (o instanceof Element && !o.parentNode && s === "outerHTML") ed.appendChild(o); d.set.call(o, v); } catch (e) { threw++; } look(null, o, tag, root + "." + s + " ="); });
      if (d && typeof d.value === "function") ARGS.forEach(function (a) {
        var v; calls++;
        if (typeof o === "function" && q === o && /^[A-Z]/.test(s)) return;
        if (tag === "document" && s === "execCommand") { ed.focus(); sel(); }
        try { v = d.value.apply(o, a); } catch (e) { threw++; return; }
        if (tag === "document" && /^write/.test(s)) { if (!ed.isConnected && D.body) D.body.appendChild(ed); }
        look(v, o, tag, root + "." + s);
      });
    });
    if (typeof o === "function" && /^[A-Z]/.test(tag) && !SKIP.test(tag)) ARGS.forEach(function (a) { var v; calls++; try { v = Reflect.construct(o, a); } catch (e) { threw++; return; } look(v, null, tag, "new " + tag); });
  }
  objs.push(objs.shift()); // the page's own document last: writing to it empties the page (never closed here: that loads it again, which ends a tile)
  var at = 0, later = setTimeout;
  (function step() {
    var end = performance.now() + 200;
    while (at < objs.length - 1 && performance.now() < end) { if (note) { note("AT " + at + " " + objs[at][1] + " " + calls); each(objs[at++]); break; } each(objs[at++]); }
    if (at < objs.length - 1) return later(step, 0);
    if (at < objs.length) each(objs[at++]);
    done(JSON.stringify({ calls: calls, threw: threw, objects: objs.length, makers: out }));
  })();
};
