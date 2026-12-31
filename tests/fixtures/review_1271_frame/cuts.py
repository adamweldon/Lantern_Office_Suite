# mkcut.py <in> <out> letters
import sys
s=open(sys.argv[1],encoding="utf-8").read(); L=sys.argv[3]
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
if "A" in L:
    r('call.bind(own(E, "repeat").get), n = 0,','call.bind(own(E, "repeat").get), when = call.bind(own(W.Event.prototype, "timeStamp").get), n = 0,')
    r("        t = now();\n        if (n && t - last <= 1000)","        t = when(e);\n        if (n && t - last <= 1000)")
if "B" in L:
    r("    function send(t, text, line, k) { window.parent.postMessage(","    window.addEventListener(\"keydown\", function (e) { if (e.key === \"Escape\" && !e.repeat) window.parent.postMessage({ lantern: \"made-tile\", t: \"out\" }, \"*\"); }, true);\n    function send(t, text, line, k) { window.parent.postMessage(")
    r("if (!e.source || !inTile() || e.source !== f.contentWindow[0]) return;","if (!e.source || !inTile() || (e.source !== f.contentWindow[0] && e.source !== f.contentWindow)) return;")
if "C" in L:
    r(r"String(html).replace(/<(iframe|link)(?=[\s\/>])/gi",r"String(html).replace(/<(iframe|link|frame|object|embed)(?=[\s\/>])/gi")
    r(r"/<([^\s<>\/]*:|)(iframe|link)(?=[\s\/>])/i",r"/<([^\s<>\/]*:|)(iframe|link|frame|object|embed)(?=[\s\/>])/i")
    r(r"/(^|:)(iframe|link)$/i, k",r"/(^|:)(iframe|link|frame|object|embed)$/i, k")
if "D" in L:
    r('      put(P, "write", writer(first));','      put(P, "close", function () { if (this !== D || !gone) shut(this); });\n      put(P, "write", writer(first));')
    r("first = call.bind(P.write),","first = call.bind(P.write), shut = call.bind(P.close),")
if "H" in L:
    r("if (e.source === f.contentWindow[0] && ++direct > 500)","if (e.source !== f.contentWindow && e.source === f.contentWindow[0] && ++direct > 500)")
if "E" in L:
    r("M.remedy(t, text));","M.remedy(t, text, at));")
    r("M.remedy = function (t, s) {","M.remedy = function (t, s, at) {")
    r('if (/\\b(speechSynthesis|SpeechSynthesisUtterance)\\b/.test(s)) return','if (/\\b(speechSynthesis|SpeechSynthesisUtterance)\\b/.test(s) || (/undefined|not a constructor/.test(s) && /speech(Synthesis|Recognition)/i.test(at || ""))) return')
if "J" in L:
    r('.replace(/^[ \\t]*\\x60{3}[\\w-]*[ \\t]*\\n\\s*\\x60{3}[ \\t]*$/gm, "").trim()','.replace(/^[ \\t]*\\x60{3}[\\w-]*[ \\t]*\\n([^]*?)^[ \\t]*\\x60{3}[ \\t]*$/gm, function (all, held) { return /\\S/.test(held) ? all : ""; }).trim()')
open(sys.argv[2],"w",encoding="utf-8").write(s)
