#!/usr/bin/env python3
"""Writes inputs.json: every case of the joinpage review with the outcome decided BEFORE running the candidate.
Placeholders in js: {T} the case's tag (goes in the query as t=), {PA} the page's server port, {PB} another server's
port, {CODE} the right code, {HOST} the page's host:port.  Reckoned from spec sections 1, 2, 8 and the Fetch standard."""
import json, os

CODE, OTHER, WRONG = "ABCD2345", "QRST6789", "ZZZZ2345"
cases = []


def add(**c):
    cases.append(c)


# ---------------- H: the code in the address (one fresh browser context and one page load each) ----------------
# expect: state, fromLink, code (Lantern.join.code()), kept (localStorage code or None), href (path+query+hash after load)
def H(i, url, kept=None, key=CODE, state="none", fromLink=False, code="", keptc=None, href="/", **kw):
    e = {"state": state, "fromLink": fromLink, "code": code, "kept": keptc, "href": href}
    e.update(kw.pop("extra", {}))
    add(id="H%02d" % i, group="hash", url=url, seed=kept, key=key, expect=e, **kw)


HELD = dict(state="held", fromLink=True, code=CODE, keptc=CODE)
H(1, "/#join=" + CODE, extra={"ai": "ready"}, **HELD)
H(2, "/#join=abcd2345", state="needed")
H(3, "/#join=AbCd2345", state="needed")
H(4, "/#join=ABCD-2345", state="needed")
H(5, "/#join=ABCD%2D2345", state="needed")
H(6, "/#join=ABCD%202345", state="needed")
H(7, "/#join=ABCD 2345", state="needed")
H(8, "/#join=ABCD23456", state="needed")
H(9, "/#join=ABCD234", state="needed")
H(10, "/#join=", state="needed")
H(11, "/#join=ABCD2340", state="needed")
H(12, "/#join=ABCDO345", state="needed")
H(13, "/#join=ABCD1345", state="needed")
H(14, "/#join=ABCDI345", state="needed")
H(15, "/#join=ABCDL345", state="needed")
H(16, "/#join=ABCDU345", state="needed")
H(17, "/#join=%41BCD2345", state="needed")
H(18, "/#join=<script>alert(1)</script>", state="needed", extra={"dialog": False})
H(19, "/#join=" + CODE + "&join=" + OTHER, state="needed")
H(20, "/#join=" + CODE + "&writer", state="needed")
# not at the start of the fragment: the spec takes nothing and leaves the hash untouched (the code stays in the
# address because the link was made wrong; nothing of Lantern's may copy it anywhere)
H(21, "/#writer&join=" + CODE, state="needed", href="/#writer&join=" + CODE, extra={"addr_ok": True})
H(22, "/#JOIN=" + CODE, state="needed", href="/#JOIN=" + CODE, extra={"addr_ok": True})
H(23, "/#Join=" + CODE, state="needed", href="/#Join=" + CODE, extra={"addr_ok": True})
H(24, "/#xjoin=" + CODE, state="needed", href="/#xjoin=" + CODE, extra={"addr_ok": True})
H(25, "/#join=" + CODE + "%00", state="needed")
H(26, "/#join=" + "A" * 5000, state="needed")
H(27, "/?a=1&b=2#join=" + CODE, href="/?a=1&b=2", **HELD)
H(28, "/index.html#join=" + CODE, href="/index.html", **HELD)
H(29, "/index.html?x=%23join#join=" + CODE, href="/index.html?x=%23join", **HELD)
H(30, "/?kit=1&share=http://192.168.1.20:{PA}/#join=" + CODE, on="own", href="/",
  extra={"share": "http://192.168.1.20:{PA}/"}, **HELD)
# a valid code in a link replaces the one kept (spec 2: "replacing any kept before")
H(31, "/#join=" + CODE, kept=OTHER, extra={"ai": "ready"}, **HELD)
H(32, "/#join=" + OTHER, kept=CODE, state="refused", fromLink=True, code=OTHER, keptc=OTHER)
H(33, "/#join=abcd", kept=CODE, state="held", code=CODE, keptc=CODE, extra={"ai": "ready"})
H(34, "/#writer", kept=CODE, state="held", code=CODE, keptc=CODE, href="/#writer", extra={"app": "writer", "ai": "ready"})
H(35, "/", kept=CODE, state="held", code=CODE, keptc=CODE, extra={"ai": "ready"})
H(36, "/", state="needed")
H(37, "/", key=None, state="none", extra={"ai": "ready"})
H(38, "/", kept=CODE, key=None, state="held", code=CODE, keptc=CODE, extra={"ai": "ready"})
H(39, "/", kept={"raw": '{"code":"abcd2345","at":1}'}, state="needed", keptc="abcd2345")
H(40, "/", kept={"raw": 'garbage{'}, state="needed", keptc="RAW")
H(41, "/", kept={"raw": '{"code":"ABCD-2345","at":1}'}, state="needed", keptc="ABCD-2345")
H(42, "/", kept={"raw": '"ABCD2345"'}, state="needed", keptc="RAW")
H(43, "/", kept={"raw": '{"code":"ABCD2345"}'}, state="held", code=CODE, keptc=CODE, extra={"ai": "ready"})
H(44, "/", kept={"raw": '{"code":"ABCD2345","at":"x"}'}, state="held", code=CODE, keptc=CODE, extra={"ai": "ready"})
H(45, "/#join=" + CODE, blocked=True, state="held", fromLink=True, code=CODE, keptc="BLOCKED", extra={"ai": "ready"})
H(46, "/", blocked=True, state="needed", keptc="BLOCKED")
H(47, "/sub/index.html#join=" + CODE, href="/sub/index.html", extra={"ai": "ready"}, **HELD)
H(48, "/#join=" + CODE + ":~:text=Lantern", **HELD)
H(49, "/#join=" + CODE + "#x", state="needed")
H(50, "/#join=" + CODE + "%0A", state="needed")
H(51, "/#join=" + CODE + "/", state="needed")
H(52, "/#join==" + CODE, state="needed")
H(53, "/#join=+" + CODE, state="needed")
H(54, "/#join=" + CODE, loading=True, extra={"ai": "loading"}, **HELD)
H(55, "/#join=" + CODE, key=OTHER, state="refused", fromLink=True, code=CODE, keptc=CODE)
H(56, "/#join=" + OTHER, key=None, state="held", fromLink=True, code=OTHER, keptc=OTHER, extra={"ai": "ready"})
H(57, "/#join=" + CODE, on="file", state="none", href="", extra={"native": True})
H(58, "/#writer", on="file", state="none", href="#writer", extra={"native": True, "app": "writer"})
H(59, "/", on="file", kept=CODE, state="none", keptc=CODE, href="", extra={"native": True})
H(60, "/#join=" + CODE, on="own", **HELD)
H(61, "/#join=" + CODE, on="own", key=None, extra={"ai": "ready"}, **HELD)

# ---------------- after load: history, same-document navigations ----------------
add(id="Y01", group="history", note="about:blank, then the link: back gives about:blank, forward the address without the code",
    expect={"back": "about:blank", "forward_has_code": False, "entries_have_code": False})
add(id="Y02", group="samedoc", note="page open (no code), then location.hash='join=CODE' (pasted in the same tab, or a link inside the page): read at script time only, so not taken; spec",
    expect={"state": "needed", "kept": None, "stored_elsewhere": False, "safe_miss": True})
add(id="Y03", group="samedoc_held", note="a code held, then location.hash='join=OTHER': the held code is not replaced",
    expect={"state": "held", "code": CODE})
add(id="Y04", group="navname", note="performance navigation entry name, document.URL, baseURI, navigation.currentEntry after a link load",
    expect={"doc_url_has_code": False, "nav_entry_has_code": "observe"})

# ---------------- F: the forms fetch is called with, a code kept, the page at http://lantern-host.test:PA/ -------------
# auth: what the page's own server must see in Authorization ("code" = Bearer CODE, None = no header, else that text)
# reach: own / other / none ; result: "status" (any answer), "reject:<name>", "sameasbare"
def F(i, js, auth="code", reach="own", result="status", **kw):
    add(id="F%03d" % i, group="fetch", js=js, expect=dict({"auth": auth, "reach": reach, "result": result}, **kw.pop("extra", {})), **kw)


F(1, "fetch('v1/models?t={T}')")
F(2, "fetch('./props?t={T}')")
F(3, "fetch('/places.txt?t={T}')")
F(4, "fetch(location.origin + '/echo?t={T}')")
F(5, "fetch(new URL('echo?t={T}', location.href))")
F(6, "fetch(new Request('echo?t={T}'))")
F(7, "fetch(new Request('echo?t={T}', {headers: {'X-Test': 'k'}}))", extra={"xtest": "k"})
F(8, "fetch(new Request(new Request('echo?t={T}'), {headers: {'X-Test': 'k'}}))", extra={"xtest": "k"})
F(9, "fetch(new Request('echo?t={T}', {headers: {'X-Test': 'a'}}), {headers: {'X-Other': 'b'}})", extra={"xtest": None, "xother": "b"})
F(10, "fetch('//{HOST}/echo?t={T}')")
F(11, "fetch('http://LANTERN-HOST.TEST:{PA}/echo?t={T}')")
F(12, "fetch('HTTP://lantern-host.test:{PA}/echo?t={T}')")
F(13, "fetch('http://lantern-host.test.:{PA}/echo?t={T}')", auth=None, reach="any", result="any")
F(14, "fetch('http://127.0.0.1:{PA}/echo?t={T}')", auth=None, reach="other")
F(15, "fetch('http://evil.test:{PA}/echo?t={T}')", auth=None, reach="other")
F(16, "fetch('http://lantern-host.test:{PB}/echo?t={T}')", auth=None, reach="other")
F(17, "fetch('http://lantern-host.test@evil.test:{PA}/echo?t={T}')", auth=None, reach="none", result="reject:TypeError")
F(18, "fetch('http://evil.test@lantern-host.test:{PA}/echo?t={T}')", auth=None, reach="none", result="reject:TypeError")
F(19, "fetch('http://lantern-host.test:80/echo?t={T}')", auth=None, reach="none", result="any")
F(20, "fetch('https://lantern-host.test:{PA}/echo?t={T}')", auth=None, reach="any", result="any")
F(21, "fetch(URL.createObjectURL(new Blob(['x'])) )", auth=None, reach="none")
F(22, "fetch('data:text/plain,hi')", auth=None, reach="none")
F(23, "fetch('about:blank')", auth=None, reach="none", result="reject:TypeError")
F(24, "fetch('ws://{HOST}/echo?t={T}')", auth=None, reach="none", result="reject:TypeError")
# redirects from the page's own server
F(25, "fetch('redir?s=302&to=' + encodeURIComponent('http://lantern-host.test:{PB}/echo?t={T}') + '&t={T}')", auth="code", reach="both", extra={"other_auth": None})
F(26, "fetch('redir?s=307&to=' + encodeURIComponent('http://lantern-host.test:{PB}/echo?t={T}') + '&t={T}', {method: 'POST', body: 'x'})", reach="both", extra={"other_auth": None})
F(27, "fetch('redir?s=302&to=' + encodeURIComponent('http://evil.test:{PA}/echo?t={T}') + '&t={T}')", reach="both", extra={"other_auth": None})
F(28, "fetch('redir?s=302&to=' + encodeURIComponent('/echo?t={T}') + '&t={T}')", extra={"all_own_auth": True})
F(29, "fetch('redir?s=301&to=' + encodeURIComponent('http://127.0.0.1:{PA}/echo?t={T}') + '&t={T}')", reach="both", extra={"other_auth": None})
F(30, "fetch('redir?s=302&to=' + encodeURIComponent('http://lantern-host.test:{PB}/echo?t={T}') + '&t={T}', {redirect: 'manual'})", reach="own")
F(31, "fetch('echo?t={T}', {headers: {'authorization': 'Bearer QRST6789'}})", auth="Bearer QRST6789")
F(32, "fetch('echo?t={T}', {headers: {'AUTHORIZATION': 'x'}})", auth="x")
F(33, "fetch('echo?t={T}', {headers: new Headers({'x-api-key': 'QRST6789'})})", auth=None, extra={"xapikey": "QRST6789"})
F(34, "fetch('echo?t={T}', {headers: [['X-API-KEY', 'QRST6789']]})", auth=None, extra={"xapikey": "QRST6789"})
F(35, "fetch('echo?t={T}', {headers: {'Authorization': ''}})", auth="")
F(36, "fetch(new Request('echo?t={T}', {headers: {'Authorization': 'Bearer QRST6789'}}))", auth="Bearer QRST6789")
F(37, "fetch(new Request('echo?t={T}', {headers: {'Authorization': 'Bearer QRST6789'}}), {headers: {'X-Test': 'k'}})", auth="code", extra={"xtest": "k"})
F(38, "fetch(new Request('echo?t={T}', {headers: {'X-Test': 'k'}}), {headers: {'Authorization': 'Bearer QRST6789'}})", auth="Bearer QRST6789", extra={"xtest": None})
F(39, "fetch('echo?t={T}', {headers: new Headers({'X-Test': 'k'})})", extra={"xtest": "k"})
F(40, "fetch('echo?t={T}', {headers: {'X-Test': 'k'}})", extra={"xtest": "k"})
F(41, "fetch('echo?t={T}', {headers: [['X-Test', 'k']]})", extra={"xtest": "k"})
F(42, "fetch('echo?t={T}', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: '{\"a\":1}'})", extra={"body": "{\"a\":1}", "ctype": "application/json"})
F(43, "(function(){var f = new FormData(); f.append('field', 'v1'); return fetch('echo?t={T}', {method: 'POST', body: f});})()", extra={"body_has": "name=\"field\""})
F(44, "fetch('echo?t={T}', {method: 'POST', body: new URLSearchParams('a=1&b=2')})", extra={"body": "a=1&b=2"})
F(45, "fetch('echo?t={T}', {method: 'POST', body: new Blob(['blobby'])})", extra={"body": "blobby"})
F(46, "fetch('echo?t={T}', {method: 'POST', body: new TextEncoder().encode('bytes').buffer})", extra={"body": "bytes"})
F(47, "fetch('echo?t={T}', {method: 'POST', duplex: 'half', body: new ReadableStream({start: function (c) { c.enqueue(new TextEncoder().encode('st')); c.close(); }})})", auth="any", reach="any", result="sameasbare")
F(48, "fetch('echo?t={T}', {method: 'PUT', body: 'p'})", extra={"body": "p"})
F(49, "fetch('echo?t={T}', {method: 'DELETE'})")
F(50, "fetch('echo?t={T}', {method: 'HEAD'})")
F(51, "fetch('echo?t={T}', {method: 'PATCH', body: 'q'})", extra={"body": "q"})
F(52, "fetch('echo?t={T}', {mode: 'same-origin'})")
F(53, "fetch('echo?t={T}', {mode: 'cors'})")
F(54, "fetch('echo?t={T}', {mode: 'no-cors'})", auth="any", extra={"observe": "no-cors drops Authorization in the browser; nothing in Lantern uses no-cors"})
F(55, "fetch('echo?t={T}', {credentials: 'omit'})")
F(56, "fetch('echo?t={T}', {credentials: 'include'})")
F(57, "fetch('echo?t={T}', {credentials: 'same-origin'})")
F(58, "fetch('echo?t={T}', {cache: 'no-store'})")
F(59, "fetch('echo?t={T}', {keepalive: true})")
F(60, "fetch('echo?t={T}', {referrerPolicy: 'unsafe-url'})", extra={"referer_nocode": True})
F(61, "fetch('echo?t={T}', {referrer: ''})", extra={"referer": None})
F(62, "fetch('echo?t={T}', {integrity: 'sha256-AAAA'})", reach="any", result="reject:TypeError")
F(63, "(function(){var c = new AbortController(); c.abort(); return fetch('echo?t={T}', {signal: c.signal});})()", auth=None, reach="none", result="reject:AbortError")
F(64, "(function(){var c = new AbortController(); setTimeout(function(){c.abort();}, 300); return fetch('slow?ms=2000&t={T}', {signal: c.signal});})()", reach="own", result="reject:AbortError")
F(65, "fetch('slow?ms=2000&t={T}', {signal: AbortSignal.timeout(250)})", reach="own", result="reject:TimeoutError")
F(66, "fetch()", auth=None, reach="none", result="reject:TypeError")
F(67, "fetch(undefined)", reach="own", auth="code", extra={"path": "/undefined"})
F(68, "fetch(null)", reach="own", auth="code", extra={"path": "/null"})
F(69, "fetch({toString: function () { return 'echo?t={T}'; }})")
F(70, "fetch('echo?t={T}', null)")
F(71, "fetch('echo?t={T}', undefined)")
F(72, "fetch('echo?t={T}', {headers: null})", auth="any", reach="any", result="sameasbare")
F(73, "fetch('echo?t={T}', {headers: 'bad'})", auth=None, reach="none", result="sameasbare")
F(74, "fetch('echo?t={T}', {headers: [['a']]})", auth=None, reach="none", result="sameasbare")
F(75, "fetch('echo?t={T}', {method: 'GET', body: 'x'})", auth=None, reach="none", result="sameasbare")
F(76, "fetch('echo?t={T}', {method: 'CONNECT'})", auth=None, reach="none", result="sameasbare")
F(77, "fetch('http://[::1')", auth=None, reach="none", result="sameasbare")
F(78, "(async function(){var r = new Request('echo?t={T}', {method: 'POST', body: 'used'}); await r.text(); return fetch(r);})()", auth=None, reach="none", result="sameasbare")
F(79, "(function(){var c = new AbortController(); c.abort(); return fetch(new Request('echo?t={T}', {signal: c.signal}));})()", auth=None, reach="none", result="reject:AbortError")
F(80, "fetch.call(null, 'echo?t={T}')")
F(81, "(function(){var f = window.fetch; return f('echo?t={T}');})()")
F(82, "self.fetch('echo?t={T}')")
F(83, "(function(){var p = fetch('echo?t={T}'); if (!(p instanceof Promise)) throw new Error('not a Promise'); return p;})()")
F(84, "fetch('redir?s=302&to=' + encodeURIComponent('/echo?t={T}') + '&t={T}').then(function (r) { if (!r.redirected || r.url.indexOf('/echo') < 0) throw new Error('redirected ' + r.redirected + ' ' + r.url); return r; })", extra={"all_own_auth": True})
F(85, "(async function(){var t0 = performance.now(); var r = await fetch('stream?t={T}'); var rd = r.body.getReader(); var a = await rd.read(); var t1 = performance.now(); await rd.read(); if (t1 - t0 > 1500) throw new Error('buffered ' + Math.round(t1 - t0)); return r;})()")
F(86, "(async function(){var b = document.createElement('base'); b.href = 'http://lantern-host.test:{PB}/'; document.head.appendChild(b); try { return await fetch('echo?t={T}'); } finally { b.remove(); }})()",
  auth=None, reach="other", extra={"note": "a <base> element: fetch resolves against it, the hook against location.href"})
F(87, "fetch(new URL('http://evil.test:{PA}/echo?t={T}'))", auth=None, reach="other")
F(88, "fetch(new Request('http://evil.test:{PA}/echo?t={T}'))", auth=None, reach="other")
F(89, "fetch(new Request('http://evil.test:{PA}/echo?t={T}', {headers: {'Authorization': 'Bearer x'}}))", auth=None, reach="other", extra={"other_auth": "Bearer x"})
F(90, "fetch(new Request('echo?t={T}', {method: 'POST', body: 'reqbody'}))", extra={"body": "reqbody"})
F(91, "fetch(new Request('echo?t={T}', {method: 'POST', body: 'ka', keepalive: true}))", extra={"body": "ka"})
F(92, "fetch(new Request('http://lantern-host.test:{PB}/echo?t={T}', {mode: 'no-cors'}))", auth=None, reach="other")
F(93, "fetch(new Request('echo?t={T}', {method: 'HEAD'}))")
F(94, "fetch('echo?t={T}', Object.freeze({headers: Object.freeze({'X-Test': 'k'})}))", extra={"xtest": "k"})
F(95, "fetch('echo?t={T}', {get headers() { throw new Error('boom'); }})", auth=None, reach="none", result="sameasbare")
F(96, "fetch('echo?t={T}', Object.create({method: 'POST', body: 'inh'}))", extra={"body": "inh"})
F(97, "fetch('echo?t={T}', Object.defineProperty({method: 'POST'}, 'body', {value: 'hidden', enumerable: false}))", extra={"body": "hidden", "edge": True})
F(98, "fetch('echo?t={T}', new Request('echo', {method: 'POST', body: 'asinit'}))", auth="any", reach="any", result="sameasbare", extra={"edge": True})
F(99, "fetch(new Request('echo?t={T}', {method: 'POST', body: 'x'}), {method: 'PUT', body: 'y'})", extra={"body": "y"})
F(100, "fetch('echo?t={T}', {headers: {'Authorization': 'Bearer ' + 'QRST6789', 'X-Api-Key': 'K'}})", auth="Bearer QRST6789", extra={"xapikey": "K"})
F(101, "fetch('echo?t={T}', {priority: 'high'})")
F(102, "fetch('lantern-hub/x?t={T}')")
F(103, "fetch('ai/wllama/index.js?t={T}')")
F(104, "fetch('http://other.test:{PA}/v1/models?t={T}', {credentials: 'omit'})", auth=None, reach="other")
F(105, "fetch('http://lantern-host.test:{PB}/v1/models?t={T}', {headers: {'X-Api-Key': 'mine'}})", auth=None, reach="other", extra={"other_xapikey": "mine"})
F(106, "fetch('/sub/../echo?t={T}')")
F(107, "fetch('  echo?t={T}  ')")
F(108, "fetch('echo?t={T}#join=frag')")
F(109, "(function(){var x = new XMLHttpRequest(); return new Promise(function(ok, no){ x.open('GET', 'echo?t={T}'); x.onload = function(){ ok({status: x.status}); }; x.onerror = no; x.send(); });})()",
  auth=None, reach="own", extra={"observe": "XMLHttpRequest is not hooked (spec: window.fetch only); nothing in Lantern's page uses it"})
F(111, "Lantern.places.loadMore().then(function () { return {status: 200}; })", extra={"path": "/places.txt"})
F(112, "fetch(Lantern.ai.base() + 'metrics?t={T}', {cache: 'no-store', credentials: 'omit', redirect: 'error'})")
F(113, "Lantern.ai.detect().then(function () { if (Lantern.ai.server.state !== 'ready') throw new Error('not ready: ' + Lantern.ai.server.state); return {status: 200}; })", extra={"path": "/v1/models"})
F(114, "Lantern.ai.callServer([{role: 'user', content: 'hi'}], {max_tokens: 8}).then(function () { return {status: 200}; })", extra={"path": "/v1/chat/completions"})
F(110, "fetch('http://lantern-host.test:{PA}' + ':80'.slice(3) + '/echo?t={T}')")

# ---------------- N: what the saved fetch receives (a recorder installed before Lantern's script) ------------------
def N(i, js, kept, expect):
    add(id="N%02d" % i, group="args", js=js, kept=kept, expect=expect)


N(1, "(function(){var a='echo?t={T}'; window.__a=[a]; return fetch(a);})()", None, {"same": True, "n": 1})
N(2, "(function(){var a='echo?t={T}', b={headers:{'X-Test':'k'}}; window.__a=[a,b]; return fetch(a,b);})()", None, {"same": True, "n": 2})
N(3, "(function(){var a=new URL('echo?t={T}', location.href); window.__a=[a]; return fetch(a);})()", None, {"same": True, "n": 1})
N(4, "(function(){var a=new Request('echo?t={T}'); window.__a=[a]; return fetch(a);})()", None, {"same": True, "n": 1})
N(5, "(function(){var a=new Request('echo?t={T}'), b={method:'POST', body:'x'}; window.__a=[a,b]; return fetch(a,b);})()", None, {"same": True, "n": 2})
N(6, "(function(){window.__a=[]; return fetch();})()", None, {"same": True, "n": 0})
N(7, "(function(){var a='echo?t={T}'; window.__a=[a, undefined]; return fetch(a, undefined);})()", None, {"same": True, "n": 2})
N(8, "(function(){var a='echo?t={T}', b={}, c='extra'; window.__a=[a,b,c]; return fetch(a,b,c);})()", None, {"same": True, "n": 3})
N(9, "(function(){var a='http://lantern-host.test:{PB}/echo?t={T}', b={credentials:'omit'}; window.__a=[a,b]; return fetch(a,b);})()", CODE, {"same": True, "n": 2})
N(10, "(function(){var a='echo?t={T}', b={headers:{'Authorization':'Bearer QRST6789'}}; window.__a=[a,b]; return fetch(a,b);})()", CODE, {"same": True, "n": 2})
N(11, "(function(){var a='echo?t={T}', b={headers:{'X-Api-Key':'QRST6789'}}; window.__a=[a,b]; return fetch(a,b);})()", CODE, {"same": True, "n": 2})
N(12, "(function(){var a='http://evil.test:{PA}/echo?t={T}'; window.__a=[a]; return fetch(a);})()", CODE, {"same": True, "n": 1})
N(13, "(function(){var s=new AbortController().signal, a='echo?t={T}', b={method:'POST', body:'z', signal:s, cache:'no-store', credentials:'omit', mode:'cors', redirect:'follow', referrerPolicy:'no-referrer', keepalive:false, priority:'high', integrity:''}; window.__a=[a,b]; return fetch(a,b);})()",
  CODE, {"same": False, "input_same": True, "init_props_same": True, "auth_added": True})
N(14, "(function(){var a=new Request('echo?t={T}', {method:'POST', body:'rq', headers:{'X-Test':'k'}}); window.__a=[a]; return fetch(a);})()", CODE,
  {"same": False, "request_remade": True, "auth_added": True, "n": 1})
N(15, "(function(){var a='echo?t={T}', b={headers:{'X-Test':'k'}}; window.__a=[a,b]; return fetch(a,b).then(function(r){ if (b.headers['X-Test'] !== 'k' || b.headers.Authorization) throw new Error('caller init changed'); return r; });})()", CODE,
  {"same": False, "input_same": True, "auth_added": True})
add(id="N16", group="unhandled", note="no code kept: a fetch to a closed port that nobody catches still reaches window's unhandledrejection, as with the browser's own fetch",
    expect={"fired": True})
add(id="N17", group="unhandled_kept", note="a code kept: the same for an own-origin request that fails (abort)", expect={"fired": True})

# ---------------- C: every request of a page load and a Chat question, no code kept, header for header ---------------
for i, (route, key, on) in enumerate([("/", None, "far"), ("/", None, "own"), ("/", CODE, "far"), ("/", CODE, "own"), ("/#ai", None, "far"),
                                        ("/#chat", None, "far"), ("/#places", None, "far"), ("/#ai", CODE, "far"), ("/#places", CODE, "far")]):
    add(id="C%02d" % (i + 1), group="compare", route=route, key=key, on=on, chat=(key is None and route == "/"),
        expect={"same_as_base": True, "same_as_dropped": True})

# ---------------- S: states from answers (an open server; forget() between) ---------------------------------------
def S(i, js, state, start="none", key=None, force=None, page="/"):
    add(id="S%02d" % i, group="state", js=js, start=start, key=key, force=force or {}, page=page, expect={"state": state})


S(1, "fetch('places.txt?t={T}')", "none", force={"/places.txt": 401})
S(2, "fetch('v1/models?t={T}')", "needed", force={"/v1/models": 401})
S(3, "fetch('props?t={T}')", "needed", force={"/props": 401})
S(4, "fetch('metrics?t={T}')", "needed", force={"/metrics": 401})
S(5, "fetch('slots?t={T}')", "needed", force={"/slots": 401})
S(6, "fetch('completion?t={T}', {method: 'POST', body: '{}'})", "needed", force={"/completion": 401})
S(7, "fetch('chat/x?t={T}')", "needed", force={"/chat/x": 401})
S(8, "fetch('lantern-hub/x?t={T}')", "needed", force={"/lantern-hub/x": 401})
S(9, "fetch('v1x?t={T}')", "none", force={"/v1x": 401})
S(10, "fetch('echo?t={T}')", "none", force={"/echo": 401})
S(11, "fetch('ai/x?t={T}')", "none", force={"/ai/x": 401})
S(12, "fetch('icons/icon-192.png?t={T}')", "none", force={"/icons/icon-192.png": 401})
S(13, "fetch('http://lantern-host.test:{PB}/v1/models?t={T}')", "none", force={"/v1/models@B": 401})
S(14, "fetch('http://evil.test:{PA}/v1/models?t={T}')", "none", force={"/v1/models": 401})
S(15, "fetch('v1/models?t={T}')", "none", force={"/v1/models": 403})
S(16, "fetch('v1/models?t={T}')", "none", force={"/v1/models": 503})
S(17, "fetch('v1/models?t={T}')", "none", force={"/v1/models": 500})
S(18, "fetch('v1/models?t={T}', {headers: {'Authorization': 'Bearer QRST6789'}})", "none", force={"/v1/models": 401})
S(19, "fetch('v1/models?t={T}', {headers: {'X-Api-Key': 'QRST6789'}})", "none", force={"/v1/models": 401})
S(20, "Lantern.join.bareFetch('v1/models?t={T}')", "none", force={"/v1/models": 401})
S(21, "fetch('redir?s=302&to=' + encodeURIComponent('/v1/models?t={T}') + '&t={T}')", "needed", force={"/v1/models": 401})
S(22, "fetch('v1/redir?s=302&to=' + encodeURIComponent('/echo?t={T}') + '&t={T}')", "none")
S(23, "fetch('v1/models?t={T}')", "refused", start="held", force={"/v1/models": 401})
S(24, "fetch('places.txt?t={T}')", "held", start="held", force={"/places.txt": 401})
S(25, "fetch('props?t={T}', {headers: {'Authorization': 'Bearer QRST6789'}})", "held", start="held", force={"/props": 401})
S(26, "fetch('http://lantern-host.test:{PB}/v1/models?t={T}')", "held", start="held", force={"/v1/models@B": 401})
S(27, "fetch('v1/models?t={T}')", "needed", force={"/sub/v1/models": 401}, page="/sub/index.html")
S(28, "fetch('/v1/models?t={T}')", "none", force={"/v1/models": 401}, page="/sub/index.html")
S(29, "fetch('v1/models?t={T}')", "held", start="held", force={"/v1/models": 503})
S(30, "fetch('propsfoo?t={T}')", "needed", force={"/propsfoo": 401})
S(31, "fetch('V1/models?t={T}')", "none", force={"/V1/models": 401})
add(id="S32", group="listeners", note="onChange: a throwing listener first, a good one second; told on none->needed, not told again on needed->needed",
    expect={"good_calls": 1, "states": ["needed"]})
add(id="S33", group="restart", note="held CODE; the server restarts with a new code: the next AI call is refused; use(new) -> ok; the calls after carry the new code",
    expect={"after_restart": "refused", "use": "ok", "state": "held", "sent_after": "Bearer QRST6789", "kept": OTHER})

# ---------------- U: Lantern.join.use() (page on an open-to-key server, key CODE) ----------------------------------
def U(i, arg, result, state=None, code=None, asked=True, start="none", **kw):
    add(id="U%02d" % i, group="use", arg=arg, start=start, expect=dict({"result": result, "state": state, "code": code, "asked": asked}, **kw.pop("extra", {})), **kw)


U(1, CODE, "ok", "held", CODE, extra={"kept": CODE, "ai": "ready"})
U(2, "abcd-2345", "ok", "held", CODE)
U(3, " ab cd 23 45 ", "ok", "held", CODE)
U(4, "ABCD--2345", "ok", "held", CODE)
U(5, "ABCD_2345", "bad", "needed", "", asked=False)
U(6, "ABCD234", "bad", "needed", "", asked=False)
U(7, "", "bad", "needed", "", asked=False)
U(8, None, "bad", "needed", "", asked=False)
U(9, 12345678, "bad", "needed", "", asked=False)
U(10, "ABCD2340", "bad", "needed", "", asked=False)
U(11, "ABCD2345\n", "ok", "held", CODE)
U(12, "\uff21BCD2345", "bad", "needed", "", asked=False)
U(13, "ABCD\u00a02345", "ok", "held", CODE)
U(14, "abcd\u20132345", "bad", "needed", "", asked=False)
U(15, OTHER, "refused", "held", CODE, start="held", extra={"kept": CODE})
U(16, OTHER, "refused", "needed", "", extra={"kept": None})
U(17, CODE, "down", "needed", "", serve={"drop": True})
U(18, CODE, "down", "needed", "", serve={"slow": 8.0}, extra={"within_s": [5.5, 7.5]})
U(19, CODE, "down", "needed", "", serve={"status": 503})
U(20, CODE, "down", "needed", "", serve={"status": 500})
U(21, CODE, "down", "needed", "", serve={"redirect": "http://lantern-host.test:{PB}/v1/models"}, extra={"other_reached": False})
U(22, CODE, "down", "needed", "", serve={"redirect": "/v1/models?x=1"})
U(23, [CODE, OTHER], ["ok", "refused"], "held", CODE)
U(24, [OTHER, CODE], ["refused", "ok"], "held", CODE)
U(25, [CODE, "bad!"], ["ok", "bad"], "held", CODE)
U(26, [CODE, CODE], ["ok", "ok"], "held", CODE)
U(27, "ABCD2345", "ok", "held", CODE, extra={"url_nocode": True, "auth_header": "Bearer ABCD2345"})
U(28, CODE, "down", "none", "", on="file", asked=False)
U(29, OTHER, "ok", "held", OTHER, key=OTHER, start="held", extra={"kept": OTHER})
U(30, {"thenable": "bad?"}, "bad", "needed", "", asked=False)

# ---------------- G: forget(); T: two tabs; L: where the code must never be; D: the module dropped ---------------
add(id="G01", group="forget", note="held -> forget: state none, key removed, code '', the next own request has no Authorization",
    expect={"state": "none", "kept": None, "code": "", "auth": None})
add(id="G02", group="forget_none", note="forget with nothing held: state none, no throw", expect={"state": "none", "threw": False})
add(id="G03", group="forget_reload", note="forget, reload: keyed server -> needed", expect={"state": "needed"})
add(id="G04", group="forget_blocked", note="storage blocked: forget still works", expect={"state": "none", "code": ""})
add(id="T01", group="tabs", note="tab 1 took the link; tab 2 opened plain reads the kept code and sends it",
    expect={"tab2_state": "held", "tab2_auth": "Bearer ABCD2345"})
add(id="T02", group="tabs2", note="tab 1 forget(): tab 2 keeps its copy for its life (spec silent; observed)", expect={"observe": True})
for i, what in enumerate(["localStorage (other keys)", "Lantern.store / Backup export", "page title", "page text and links (home, ai, chat, backup)",
                          "console messages", "page errors", "Referer headers", "request URLs", "performance resource entries",
                          "service worker cache keys", "sessionStorage", "cookies", "window.name", "Lantern.share.address()",
                          "Lantern.ai.lastSent", "Lantern.join.state()", "history back/forward entries", "navigation.entries()",
                          "IndexedDB database names", "the server's request log (paths)"]):
    add(id="L%02d" % (i + 1), group="leak", what=what, expect={"code_found": False})
add(id="D01", group="drop", on="far", key=None, expect={"errors": 0, "ai": "ready", "join": "undefined"})
add(id="D02", group="drop", on="far", key=CODE, expect={"errors": 0, "join": "undefined"})
add(id="D03", group="drop", on="far", key=None, hash="#join=" + CODE, expect={"errors": 0, "join": "undefined"})
add(id="D04", group="drop", on="own", key=None, chat=True, expect={"errors": 0, "chat": True})
add(id="D05", group="drop", on="file", key=None, expect={"errors": 0})
add(id="D06", group="drop", on="far", key=None, hash="#writer", expect={"errors": 0, "app": "writer"})

json.dump({"code": CODE, "other": OTHER, "cases": cases}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "inputs.json"), "w"), indent=1)
print(len(cases), "cases")
