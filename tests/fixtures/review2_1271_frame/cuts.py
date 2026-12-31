# cuts.py -- the cuts tried by the second review, on a COPY of the page (inner source): python3 cuts.py <page> <out> LMOPQTWX   (the letters of FINDINGS.md; M is also the cut for N)
import re, sys
s = open(sys.argv[1], encoding="utf-8").read(); W = sys.argv[3]
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a, s.count(a)); s = s.replace(a, b)
if "L" in W:   # only a person's own keys count, for Esc twice and for what comes between
    rep("      if (repeat(e)) return;\n      t = key(e)", "      if (!e.isTrusted || repeat(e)) return;\n      t = key(e)")
if "M" in W:   # the reporter's listeners are put back with the Esc listener; and a page whose load never comes is looked at after 5 s
    rep("listen() { add(\"keydown\", heard, true); }", "listen() { add(\"keydown\", heard, true); for (var i = 0; i < kept.length; i++) on(kept[i][0], kept[i][1], kept[i][2], kept[i][3]); }")
    rep("last = 0, X = W.Element.prototype;", "last = 0, X = W.Element.prototype, kept = [], on = call.bind(W.EventTarget.prototype.addEventListener);")
    rep("made = {}, join = call", "made = { on: function (o, k, f, c) { kept[kept.length] = [o, k, f, c]; on(o, k, f, c); } }, join = call")
    i = s.index("  function reporter(run, guard) {"); j = s.index("  // Runs in the shell: the one place", i); r = s[i:j]
    r = r.replace("W.addEventListener(", "made.on(W, ").replace("D.addEventListener(", "made.on(D, ")
    a = "    made.on(W, \"load\", function () {\n      later(function () {\n"; assert a in r
    r = r.replace(a, "    function drawn() {\n        if (drew) return;\n        drew = 1;\n")
    b = "        if (typeof W.tileTest === \"function\") tests();\n      }, 400);\n    });\n"; assert b in r
    r = r.replace(b, "        if (typeof W.tileTest === \"function\") tests();\n    }\n    made.on(W, \"load\", function () { later(drawn, 400); });\n    later(drawn, 5000);\n").replace("told = 0, js =", "told = 0, drew = 0, js =")
    s = s[:i] + r + s[j:]
if "O" in W:   # inside a script the word is written \u006fbject: the same word to JavaScript, and no tag to the page
    rep("var text = String(html), mended = text.replace(OWN, \"<$1i-$2\");", "var text = String(html), mended = text.replace(/(<script\\b[^>]*>)([\\s\\S]*?)(?=<\\/script)/gi, function (all, tag, js) { return tag + js.replace(/<(\\/?)([foeil])(?=(rameset|rame|bject|mbed|frame|ink)[\\s\\/>])/gi, function (a, slash, c) { return \"<\" + slash + \"\\\\u00\" + c.charCodeAt(0).toString(16); }); }).replace(OWN, \"<$1i-$2\");")
if "P" in W:   # the same for a script in a page a script writes; what is left is made inert as before
    rep("    function inert(s) {\n      var re", "    var swap = call.bind(\"\".replace);\n    function inert(s) {\n      s = swap(s, /(<script\\b[^>]*>)([\\s\\S]*?)(?=<\\/script)/gi, function (all, tag, js) { return tag + swap(js, /<(\\/?)([foeil])(?=(rameset|rame|bject|mbed|frame|ink)[\\s\\/>])/gi, function (a, slash, c) { return \"<\" + slash + \"\\\\u00\" + c.charCodeAt(0).toString(16); }); });\n      var re")
if "Q" in W:   # the events of a page that has been written over are not sent to the next one
    rep("      if (gone < 2) W.setTimeout(function () {\n        if (gone > 1) {", "      if (gone < 2) (function (mine) { W.setTimeout(function () {\n        if (gone > 1 && mine === pages) {")
    rep("W.dispatchEvent(new W.Event(\"load\")); }\n      }, 0);", "W.dispatchEvent(new W.Event(\"load\")); }\n      }, 0); })(++pages);")
    rep("gone = 0;\n    function getter", "gone = 0, pages = 0;\n    function getter")
if "T" in W:   # after a late close readyState says complete, until the next page
    rep("    put(P, \"close\", function () {", "    Object.defineProperty(P, \"readyState\", { configurable: true, enumerable: true, get: function () { return this === D && gone > 2 ? \"complete\" : state(this); } });\n    put(P, \"close\", function () {")
    if "Q" in W: rep("mine === pages) { D.dispatch", "mine === pages) { gone = 3; D.dispatch")
    else: rep("if (gone > 1) { D.dispatch", "if (gone > 1) { gone = 3; D.dispatch")
    rep("      gone = 2;\n    });", "      if (gone < 2) gone = 2;\n    });")
if "W" in W:   # a write the browser ignores (a module script's) does not empty the page: what was taken off is put back
    rep("if ((x = root(d))) drop(x);", "if ((x = root(d))) drop(was = x);")
    rep("listen(); write(this, s); }", "listen(); write(this, s); }\n        if (was && this === D && !root(D) && state(D) !== \"loading\") hang(D, was);\n        was = null;")
    rep("drop = call.bind(X.remove),", "drop = call.bind(X.remove), was = null, hang = call.bind(W.Node.prototype.appendChild),")
if "X" in W:   # Esc twice counts also when the tile has thrown the caret to Lantern's page, on nothing there (the body)
    rep("if (!e.source || !inTile() || (", "if (!e.source || !(inTile() || (me.had && f.parentNode && document.activeElement === document.body)) || (")
open(sys.argv[2], "w", encoding="utf-8").write(s)
