#!/usr/bin/env python3
"""review_share_queue_1258.py -- a reviewer's test of order r1, AI_QUEUE_VIEW (1.24.58), written by someone who did not
write the module, from agent/orders/2026-12-14-remote/spec.md ("Shared contracts" and r1) and nothing else.

Each check holds what the spec's rule says is RIGHT, not what the module does. Its own stand-ins for the kit's
llama-server (one per page, so each page's requests are counted apart), headless Chromium through Python Playwright,
and one short run of Lantern in jsdom through node. The page is site/index.html, or LANTERN_PAGE=<an html file>; the
jsdom part reads src/lantern.inner.html, or LANTERN_SRC=<an inner source>.

A page "shared" is opened as http://lantern-host.test:<port>/ (Chromium's --host-resolver-rules sends the name to
127.0.0.1): to Lantern it is served by another computer. A page "plain" is http://127.0.0.1:<port>/ with no share=.

  U. The call untouched: 44 calls of every kind (callServer, complete, aiRoute; grammar, temperature, max_tokens,
     images; a 400 that AI_FIT shortens and resends; a refused grammar; 500, 503, 404; replies Lantern cannot read;
     aborted; dropped by the host) and a question typed into Chat, made on a shared page and a plain one at once:
     the requests the stand-in got (bytes, number, order), the value or the error, and the time each took.
  M. The counts: /metrics answers of every shape, and what state() and the line say at each moment.
  T. Timing and load: how many /metrics for calls of 1.4 to 30 s; 2, 5 and 20 calls at once; a chain of calls for
     30 s; then 20 s of nothing: no request and no timer of the module's left.
  F. Failures: the host drops the call; the whole host stops; the screen goes dark before, during, after; two calls
     where one fails; an error that is not the network's; how many POSTs reach the host for one dropped call.
  N. When it must do nothing: the plain page, a page opened as a file, another engine, an endpoint set by hand,
     jsdom.
  L. The line: a 360 px phone with Chat open; role and aria-live; no announcement every 2 s when nothing changed.
  S. Is each sentence true for the person waiting (cases where the spec's own sentence is false).

Usage: python3 review_share_queue_1258.py   (from anywhere; it finds the repository from its own place or LANTERN_ROOT)
"""
import heapq, json, os, re, select, socket, subprocess, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get("LANTERN_ROOT") or (os.path.dirname(HERE) if os.path.exists(os.path.join(os.path.dirname(HERE), "src", "lantern.inner.html"))
                                           else "/home/claude/lantern_office_suite")
PAGE_PATH = os.path.abspath(os.environ.get("LANTERN_PAGE") or os.path.join(ROOT, "site", "index.html"))
PAGE = open(PAGE_PATH, "rb").read()
SRC_PATH = os.path.abspath(os.environ.get("LANTERN_SRC") or os.path.join(ROOT, "src", "lantern.inner.html"))
SHOTS = os.environ.get("REVIEW_SHOTS") or "/tmp/rev-r"
FAILS = []
T_START = time.time()


def check(name, ok, detail=""):
    print(("ok   " if ok else "FAIL ") + name + ("" if ok or detail == "" else " -- got: " + str(detail)[:700]), flush=True)
    if not ok:
        FAILS.append(name)


# ---------------------------------------------------------------- the sentences, from the spec, word for word
S_GONE = "The shared computer does not answer. It may be asleep, switched off, or on another network. Ask whoever runs it, then send your question again."
S_DARK = "Your question was not answered: the screen went off or the page was put away while it waited. Send it again."


def say(P, D):
    q = "1 question" if P == 1 else "%s questions" % P
    if D >= 1:
        return "The shared computer is answering %s now, and %s. Yours may be one of those waiting." % (q, "1 more is waiting its turn" if D == 1 else "%s more are waiting their turn" % D)
    if P >= 2:
        return "The shared computer is answering %s questions at once, so each comes more slowly." % P   # Round 2 (spec r2): "yours among them" dropped
    return ""


def mbody(P, D, help_=True, swap=False, extra="", nl="\n"):
    a = ["# HELP llamacpp:requests_processing Number of requests processing.", "# TYPE llamacpp:requests_processing gauge", "llamacpp:requests_processing %s" % P]
    b = ["# HELP llamacpp:requests_deferred Number of requests deferred.", "# TYPE llamacpp:requests_deferred gauge", "llamacpp:requests_deferred %s" % D]
    if not help_:
        a, b = a[2:], b[2:]
    lines = ["# HELP llamacpp:prompt_tokens_total Number of prompt tokens processed.", "# TYPE llamacpp:prompt_tokens_total counter", "llamacpp:prompt_tokens_total 4711"]
    lines += (b + a) if swap else (a + b)
    return extra + nl.join(lines) + nl


# ---------------------------------------------------------------- the stand-in for llama-server
CASE_RE = re.compile(rb"\[case ([A-Za-z0-9_-]+)\]")
NOT_SUPPORTED = '{"error":{"code":501,"message":"This server does not support metrics endpoint. Start it with `--metrics`","type":"not_supported_error"}}'


def wait_closed(conn, limit, stop=None):
    """Block until the other end closes the connection (or limit seconds, or stop() is true)."""
    end = time.time() + limit
    while time.time() < end:
        if stop and stop():
            return False
        try:
            r, _, _ = select.select([conn], [], [], 0.05)
            if r and conn.recv(1, socket.MSG_PEEK) == b"":
                return True
        except Exception:
            return True
    return False


class Stand(object):
    def __init__(self, port=0, close_gets=False, page=None):
        self.port = port
        self.close_gets = close_gets     # the page and its first questions on connections that close (only /metrics and the model's keep theirs)
        self.page = page or PAGE
        self.lock = threading.Lock()
        self.reset()
        self.srv = None
        self.start()

    def reset(self):
        self.posts = {}                     # marker -> [action per attempt; the last repeats]
        self.post_default = {"do": "ok", "delay": 2.5, "reply": "Plain answer."}
        self.metrics = [{"body": mbody(2, 3)}]   # consumed one per /metrics request, the last repeats
        self.metrics_fn = None
        self.log = []                       # every request: {t, m, p, ct, body, served}
        self.attempts = {}
        self.inflight_metrics = 0
        self.max_inflight_metrics = 0
        self.release = False

    def start(self):
        stand = self

        class H(BaseHTTPRequestHandler):
            protocol_version = "HTTP/1.1"

            def log_message(self, *a):
                pass

            def setup(self):
                BaseHTTPRequestHandler.setup(self)
                with stand.lock:
                    stand.conns.add(self.connection)

            def finish(self):
                try:
                    BaseHTTPRequestHandler.finish(self)
                except Exception:
                    pass
                with stand.lock:
                    stand.conns.discard(self.connection)

            def send(self, code, body, ctype="application/json", extra=None):
                b = body if isinstance(body, bytes) else body.encode("utf-8")
                self.send_response(code)
                self.send_header("Content-Type", ctype)
                self.send_header("Content-Length", str(len(b)))
                self.send_header("Cache-Control", "no-store")
                self.send_header("Access-Control-Allow-Origin", "*")
                for k, v in (extra or {}).items():
                    self.send_header(k, v)
                self.end_headers()
                self.wfile.write(b)

            def drop(self):
                try:
                    self.connection.shutdown(socket.SHUT_RDWR)
                except Exception:
                    pass
                self.close_connection = True

            def do_OPTIONS(self):
                self.send_response(204)
                self.send_header("Access-Control-Allow-Origin", "*")
                self.send_header("Access-Control-Allow-Methods", "GET, POST")
                self.send_header("Access-Control-Allow-Headers", "Content-Type")
                self.send_header("Content-Length", "0")
                self.end_headers()

            def do_GET(self):
                p = self.path.split("?")[0]
                if stand.close_gets and p not in ("/metrics", "/metrics-real"):
                    self.close_connection = True
                    extra = {"Connection": "close"}
                else:
                    extra = None
                if p in ("/", "/index.html"):
                    return self.send(200, stand.page, "text/html; charset=utf-8", extra)
                if p == "/v1/models":
                    return self.send(200, json.dumps({"data": [{"id": "Qwen3.5-4B-Q4_K_M.gguf"}]}), "application/json", extra)
                if p == "/props":
                    return self.send(200, json.dumps({"modalities": {"vision": True, "audio": False}}), "application/json", extra)
                if p == "/health":
                    return self.send(200, '{"status":"ok"}')
                if p in ("/metrics", "/metrics-real"):
                    ent = {"t": time.time() * 1000, "m": "GET", "p": p, "served": None}
                    with stand.lock:
                        stand.log.append(ent)
                        if p == "/metrics-real":
                            it = {"body": mbody(2, 3)}
                        elif stand.metrics_fn:
                            it = stand.metrics_fn(stand)
                        else:
                            k = sum(1 for e in stand.log if e["p"] == "/metrics") - 1
                            it = stand.metrics[min(k, len(stand.metrics) - 1)]
                        stand.inflight_metrics += 1
                        stand.max_inflight_metrics = max(stand.max_inflight_metrics, stand.inflight_metrics)
                    try:
                        if it.get("delay"):
                            time.sleep(it["delay"])
                        if it.get("hang"):
                            wait_closed(self.connection, 600)
                            self.close_connection = True
                            return
                        if it.get("drop"):
                            return self.drop()
                        if it.get("redirect"):
                            ent["served"] = "redirect"
                            return self.send(it.get("code", 302), "", "text/plain", {"Location": it["redirect"]})
                        ent["served"] = it["body"]
                        ent["code"] = it.get("code", 200)
                        ent["t_sent"] = time.time() * 1000
                        return self.send(it.get("code", 200), it["body"], it.get("ct", "text/plain; version=0.0.4"))
                    finally:
                        with stand.lock:
                            stand.inflight_metrics -= 1
                return self.send(404, "{}")

            def do_POST(self):
                n = int(self.headers.get("Content-Length") or 0)
                raw = self.rfile.read(n)
                m = CASE_RE.search(raw)
                key = m.group(1).decode() if m else ""
                ent = {"t": time.time() * 1000, "m": "POST", "p": self.path, "ct": self.headers.get("Content-Type"), "body": raw, "case": key}
                with stand.lock:
                    stand.log.append(ent)
                    k = stand.attempts.get(key, 0)
                    stand.attempts[key] = k + 1
                    acts = stand.posts.get(key) if key else None
                    act = acts[min(k, len(acts) - 1)] if acts else stand.post_default
                    stand.posting.add(self.connection)
                try:
                    if self.path.split("?")[0].rstrip("/") != "/v1/chat/completions":
                        return self.send(404, "{}")
                    do = act.get("do", "ok")
                    if do == "drop":
                        time.sleep(act.get("delay", 0))
                        return self.drop()
                    if do in ("hang", "lost"):
                        wait_closed(self.connection, 600, (lambda: stand.release) if do == "lost" else None)
                        return self.drop()
                    if do == "hold":
                        wait_closed(self.connection, 600, lambda: stand.release)
                        return self.drop()
                    time.sleep(act.get("delay", 0))
                    if do == "ok":
                        rep = act.get("reply") or ("Reply to " + key)
                        return self.send(200, json.dumps({"choices": [{"message": {"role": "assistant", "content": rep}, "finish_reason": "stop"}],
                                                          "usage": {"prompt_tokens": 5, "completion_tokens": 6}}))
                    if do == "status":
                        return self.send(act["code"], act.get("body", "{}"), act.get("ct", "application/json"))
                    if do == "raw":
                        return self.send(200, act["body"], "application/json")
                finally:
                    with stand.lock:
                        stand.posting.discard(self.connection)

        self.conns = set()
        self.posting = set()
        srv = ThreadingHTTPServer(("127.0.0.1", self.port), H)
        srv.daemon_threads = True
        srv.block_on_close = False
        self.srv = srv
        self.port = srv.server_address[1]
        threading.Thread(target=srv.serve_forever, daemon=True).start()

    def stop(self, keep_posts=False):
        """The whole stand-in goes: it takes no new connection; its open ones are closed (but those holding a POST,
        when keep_posts: a call the host still holds)."""
        self.srv.shutdown()
        self.srv.server_close()
        with self.lock:
            cs = list(self.conns)
            keep = set(self.posting) if keep_posts else set()
        for c in cs:
            if c in keep:
                continue
            try:
                c.shutdown(socket.SHUT_RDWR)
            except Exception:
                pass

    def kill_posts(self):
        with self.lock:
            cs = list(self.posting)
        for c in cs:
            try:
                c.shutdown(socket.SHUT_RDWR)
            except Exception:
                pass

    def metrics_times(self, since=0):
        with self.lock:
            return [e["t"] for e in self.log if e["p"] == "/metrics" and e["t"] >= since]

    def post_log(self, key=None):
        with self.lock:
            return [e for e in self.log if e["m"] == "POST" and (key is None or e["case"] == key)]


# ---------------------------------------------------------------- what is put into every page before its script
INIT = r"""
(function () {
  var W = window;
  W.__fx = []; W.__aqT = {}; W.__aqTn = 0; W.__aqTall = [];
  var st = W.setTimeout, ct = W.clearTimeout, si = W.setInterval, ci = W.clearInterval;
  function tag(fn) { try { return typeof fn === 'function' && /\baq[A-Z]\w*\b|aqSet|aqPoll|aqHold|aqActive/.test(Function.prototype.toString.call(fn)); } catch (e) { return false; } }
  W.setTimeout = function (fn, ms) {
    var a = Array.prototype.slice.call(arguments), isAq = tag(fn), id;
    if (isAq) { var f = fn; a[0] = function () { delete W.__aqT[id]; return f.apply(this, arguments); }; }
    id = st.apply(this, a);
    if (isAq) { W.__aqT[id] = { ms: ms, at: Date.now() }; W.__aqTn++; W.__aqTall.push({ ms: ms, at: Date.now() }); }
    return id;
  };
  W.clearTimeout = function (id) { delete W.__aqT[id]; return ct.apply(this, arguments); };
  W.setInterval = function (fn, ms) {
    var id = si.apply(this, arguments);
    if (tag(fn)) { W.__aqT[id] = { ms: ms, at: Date.now(), every: true }; W.__aqTn++; }
    return id;
  };
  W.clearInterval = function (id) { delete W.__aqT[id]; return ci.apply(this, arguments); };
  var f0 = W.fetch;
  if (f0) W.fetch = function (u, o) {
    W.__fx.push({ u: String(u && u.url || u), t: Date.now(), cred: o && o.credentials, cache: o && o.cache, method: (o && o.method) || 'GET' });
    return f0.apply(this, arguments);
  };
  W.__hide = function (h) {
    Object.defineProperty(document, 'hidden', { get: function () { return h; }, configurable: true });
    Object.defineProperty(document, 'visibilityState', { get: function () { return h ? 'hidden' : 'visible'; }, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  };
})();
"""

# installed after load: the timeline of the line (every change of what is on screen) and of state()
SETUP = r"""() => {
  var W = window;
  W.__R = {}; W.__tl = [{ t: Date.now(), line: '', why: 'start' }]; W.__st = []; W.__mut = 0; W.__mutSame = 0;
  function look() {
    var el = document.getElementById('lantern-ai-queue');
    if (!el || !el.textContent) return '';
    var cs = getComputedStyle(el);
    if (!el.getClientRects().length || cs.visibility === 'hidden' || cs.display === 'none' || cs.opacity === '0') return '';
    return el.textContent.replace(/\s+/g, ' ').trim();
  }
  W.__look = look;
  var last = '';
  function note(why) { var l = look(); W.__mut++; if (l === last && l !== '') W.__mutSame++; if (l !== last) { W.__tl.push({ t: Date.now(), line: l, why: why }); last = l; } }
  var watched = null;
  var mo = new MutationObserver(function (recs) {
    var el = document.getElementById('lantern-ai-queue');
    if (el && el !== watched) { watched = el; mo2.observe(el, { attributes: true, childList: true, characterData: true, subtree: true }); note('made'); }
  });
  var mo2 = new MutationObserver(function (recs) { note('mut'); });
  mo.observe(document.body, { childList: true });
  if (W.Lantern && W.Lantern.aiQueue && W.Lantern.aiQueue.onChange) W.Lantern.aiQueue.onChange(function (s) { W.__st.push({ t: Date.now(), s: s, line: look() }); });
  W.__call = function (id, spec) {
    var o = spec.opts ? JSON.parse(JSON.stringify(spec.opts)) : {};
    var rec = W.__R[id] = { done: false };
    if (spec.abortAfter != null) { var ac = new AbortController(); o.signal = ac.signal; setTimeout(function () { ac.abort(); }, spec.abortAfter); }
    function settle(ok, v) {
      rec.t1 = Date.now(); rec.done = true; rec.ok = ok;
      if (ok) rec.value = typeof v === 'string' ? v : JSON.stringify(v);
      else { rec.errName = v && v.name; rec.errMsg = String(v && v.message); rec.errCtor = v && v.constructor && v.constructor.name; rec.isTypeError = v instanceof TypeError; }
      rec.lineAt = look();
    }
    rec.t0 = Date.now();
    var p, L = W.Lantern;
    try {
      p = spec.via === 'complete' ? L.ai.complete(spec.messages, o) : spec.via === 'route' ? L.aiRoute(spec.messages, o) : L.ai.callServer(spec.messages, o);
    } catch (e) { rec.sync = true; settle(false, e); return; }
    Promise.resolve(p).then(function (v) { settle(true, v); }, function (e) { settle(false, e); });
  };
  W.__seq = function (list, gap) {
    W.__seqDone = false; var i = 0;
    function next() {
      if (i >= list.length) { W.__seqDone = true; return; }
      var c = list[i++]; W.__call(c.id, c.spec);
      var iv = setInterval(function () { if (W.__R[c.id].done) { clearInterval(iv); setTimeout(next, gap); } }, 20);
    }
    next();
  };
  return true;
}"""

STATE = "() => { var q = window.Lantern.aiQueue; return {state: q && q.state ? q.state() : null, line: window.__look()}; }"


class Rig(object):
    """One page in its own browser context, with its own stand-in."""
    BR = None

    def __init__(self, kind="far", query="", viewport=(1100, 800), clock=False, path="", stand=None):
        self.stand = stand or Stand()
        self.kind, self.query, self.viewport, self.clock, self.path = kind, query, viewport, clock, path
        self.errs = []
        self.ctx = Rig.BR.new_context(viewport={"width": viewport[0], "height": viewport[1]})
        self.page = self.ctx.new_page()
        self.page.on("pageerror", lambda e: self.errs.append(str(e)[:200]))
        self.page.on("dialog", lambda d: d.dismiss())
        if clock:
            self.page.clock.install()
        self.page.add_init_script(INIT)
        self.open()

    @property
    def url(self):
        if self.kind == "file":
            return "file://" + PAGE_PATH + self.path
        host = "lantern-host.test" if self.kind == "far" else "127.0.0.1"
        return "http://%s:%d/%s%s" % (host, self.stand.port, self.query, self.path)

    def open(self):
        self.page.goto(self.url, wait_until="load", timeout=120000)
        self.page.wait_for_function("window.Lantern && window.Lantern.ai && window.Lantern.ai.server && window.Lantern.ai.server.checked", timeout=120000)
        self.page.evaluate(SETUP)

    def ev(self, js, arg=None):
        return self.page.evaluate(js, arg)

    def call(self, cid, spec):
        self.ev("([id, spec]) => window.__call(id, spec)", [cid, spec])

    def res(self, cid):
        return self.ev("(id) => window.__R[id] || null", cid)

    def done(self, cid):
        r = self.res(cid)
        return bool(r and r.get("done"))

    def tl(self):
        return self.ev("() => window.__tl")

    def st(self):
        return self.ev("() => window.__st")

    def now_state(self):
        return self.ev(STATE)

    def aq_timers(self):
        return self.ev("() => ({pending: Object.keys(window.__aqT).length, made: window.__aqTn})")

    def fx(self):
        return self.ev("() => window.__fx")

    def close(self):
        try:
            self.ctx.close()
        except Exception:
            pass


def line_at(tl, t):
    """What the line showed at time t (ms, the page's Date.now)."""
    cur = ""
    for e in tl:
        if e["t"] <= t:
            cur = e["line"]
        else:
            break
    return cur


def state_at(st, t):
    cur = None
    for e in st:
        if e["t"] <= t:
            cur = e["s"]
        else:
            break
    return cur


# ---------------------------------------------------------------- a small scheduler: jobs are generators that yield seconds to wait
ONLY = os.environ.get("REVIEW_ONLY")   # a pattern of job names, to run only those (for the lead's own looking)


def run_jobs(jobs):
    q = []
    n = 0
    for g in jobs:
        if ONLY and not re.search(ONLY, g.__name__):
            g.close()
            continue
        heapq.heappush(q, (time.time(), n, g))
        n += 1
    while q:
        t, k, g = heapq.heappop(q)
        d = t - time.time()
        if d > 0:
            time.sleep(d)
        try:
            w = next(g)
        except StopIteration:
            continue
        except Exception as e:
            import traceback
            traceback.print_exc()
            check("job %s ran to its end" % getattr(g, "__name__", "?"), False, repr(e))
            continue
        heapq.heappush(q, (time.time() + (w or 0), k, g))


def wait_done(rig, ids, limit=60):
    end = time.time() + limit
    while time.time() < end:
        if all(rig.done(i) for i in ids):
            return True
        yield 0.1
    return False


def msgs(cid, text="Say hello.", system="You are terse."):
    return [{"role": "system", "content": system}, {"role": "user", "content": "[case %s] %s" % (cid, text)}]


IMG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
CTX400 = json.dumps({"error": {"code": 400, "message": "request (9000 tokens) exceeds the available context size (8192 tokens), try increasing it", "type": "exceed_context_size_error"}})
GRAM400 = json.dumps({"error": {"code": 400, "message": "Failed to parse grammar", "type": "invalid_request_error"}})
E500 = json.dumps({"error": {"code": 500, "message": "something broke in the stand-in", "type": "server_error"}})
E503 = json.dumps({"error": {"code": 503, "message": "Loading model", "type": "unavailable_error"}})
LONG = "\n".join("Line %d of a long passage that Lantern gave the model, about wells and pumps and pipes." % i for i in range(400))


def u_cases():
    """(id, spec, [post actions]) -- 44 calls."""
    C = []
    ok = lambda d, r=None: {"do": "ok", "delay": d, "reply": r}
    # short, callServer
    C.append(("u01", {"via": "cs", "messages": msgs("u01"), "opts": {}}, [ok(0.2)]))
    C.append(("u02", {"via": "cs", "messages": msgs("u02"), "opts": {"temperature": 0.7}}, [ok(0.3)]))
    C.append(("u03", {"via": "cs", "messages": msgs("u03"), "opts": {"max_tokens": 32}}, [ok(0.1)]))
    C.append(("u04", {"via": "cs", "messages": msgs("u04", "Yes or no?"), "opts": {"grammar": 'root ::= "yes" | "no"'}}, [ok(0.2, "yes")]))
    C.append(("u05", {"via": "cs", "messages": msgs("u05"), "opts": {"temperature": 1.2, "max_tokens": 2048}}, [ok(0.4)]))
    C.append(("u06", {"via": "cs", "messages": msgs("u06") + [{"role": "assistant", "content": "Hello."}, {"role": "user", "content": "[case u06] And again, café – °C \U0001F600"}], "opts": {}}, [ok(0.2, "café – \U0001F600 back")]))
    C.append(("u07", {"via": "cs", "messages": msgs("u07", ""), "opts": {}}, [ok(0.1, "")]))
    C.append(("u08", {"via": "cs", "messages": [{"role": "user", "content": [{"type": "text", "text": "[case u08] What is in this picture?"}, {"type": "image_url", "image_url": {"url": IMG}}]}], "opts": {}}, [ok(0.3)]))
    # long, callServer (polls happen)
    C.append(("u09", {"via": "cs", "messages": msgs("u09"), "opts": {}}, [ok(1.6)]))
    C.append(("u10", {"via": "cs", "messages": msgs("u10"), "opts": {"temperature": 0.2}}, [ok(2.2)]))
    C.append(("u11", {"via": "cs", "messages": msgs("u11"), "opts": {"max_tokens": 900}}, [ok(3.4)]))
    C.append(("u12", {"via": "cs", "messages": msgs("u12"), "opts": {}}, [ok(3.6)]))
    C.append(("u13", {"via": "cs", "messages": msgs("u13", "Yes or no, slowly?"), "opts": {"grammar": 'root ::= "yes" | "no"', "max_tokens": 8}}, [ok(2.0, "no")]))
    C.append(("u14", {"via": "cs", "messages": [{"role": "user", "content": [{"type": "text", "text": "[case u14] Read this label."}, {"type": "image_url", "image_url": {"url": IMG}}]}], "opts": {"max_tokens": 300}}, [ok(2.5)]))
    C.append(("u15", {"via": "cs", "messages": msgs("u15"), "opts": {}}, [ok(5.5, "A long answer " * 40)]))
    C.append(("u16", {"via": "cs", "messages": msgs("u16"), "opts": {}}, [ok(1.4)]))
    # what Lantern resends itself
    C.append(("u17", {"via": "cs", "messages": [{"role": "system", "content": "Rules. " * 50}, {"role": "user", "content": "[case u17] Here are the passages.\n" + LONG}, {"role": "assistant", "content": "NEED: more"}, {"role": "user", "content": "[case u17] " + LONG}], "opts": {}},
              [{"do": "status", "code": 400, "body": CTX400, "delay": 1.7}, ok(2.0)]))
    C.append(("u18", {"via": "cs", "messages": msgs("u18"), "opts": {}}, [{"do": "status", "code": 400, "body": CTX400, "delay": 1.8}]))
    C.append(("u19", {"via": "cs", "messages": msgs("u19", "grammar refused?"), "opts": {"grammar": "root ::= bad grammar ((("}}, [{"do": "status", "code": 400, "body": GRAM400, "delay": 1.6}, ok(1.9)]))
    C.append(("u20", {"via": "cs", "messages": msgs("u20"), "opts": {"grammar": 'root ::= "a"'}}, [ok(1.6, "a")]))   # after the refusal: no grammar sent, on both pages
    # errors with a status
    C.append(("u21", {"via": "cs", "messages": msgs("u21"), "opts": {}}, [{"do": "status", "code": 500, "body": E500, "delay": 2.0}]))
    C.append(("u22", {"via": "cs", "messages": msgs("u22"), "opts": {}}, [{"do": "status", "code": 500, "body": "<html>broken</html>", "ct": "text/html", "delay": 0.2}]))
    C.append(("u23", {"via": "cs", "messages": msgs("u23"), "opts": {}}, [{"do": "status", "code": 503, "body": E503, "delay": 1.8}]))
    C.append(("u24", {"via": "cs", "messages": msgs("u24"), "opts": {}}, [{"do": "status", "code": 404, "body": "{}", "delay": 0.1}]))
    # replies Lantern cannot read
    C.append(("u25", {"via": "cs", "messages": msgs("u25"), "opts": {}}, [{"do": "raw", "body": "null", "delay": 1.7}]))
    C.append(("u26", {"via": "cs", "messages": msgs("u26"), "opts": {}}, [{"do": "raw", "body": "{not json", "delay": 0.3}]))
    C.append(("u27", {"via": "cs", "messages": msgs("u27"), "opts": {}}, [{"do": "raw", "body": '{"choices":[]}', "delay": 1.6}]))
    # aborted by Lantern
    C.append(("u28", {"via": "cs", "messages": msgs("u28"), "opts": {}, "abortAfter": 2000}, [{"do": "hang"}]))
    C.append(("u29", {"via": "cs", "messages": msgs("u29"), "opts": {}, "abortAfter": 300}, [{"do": "hang"}]))
    # dropped by the host
    C.append(("u30", {"via": "cs", "messages": msgs("u30"), "opts": {}}, [{"do": "drop", "delay": 2.6}]))
    C.append(("u31", {"via": "cs", "messages": msgs("u31"), "opts": {}}, [{"do": "drop", "delay": 1.8}, ok(1.0)]))   # Lantern's own quiet retry is answered
    C.append(("u32", {"via": "cs", "messages": msgs("u32"), "opts": {}}, [{"do": "drop", "delay": 0.2}]))
    # the way the apps ask
    C.append(("u33", {"via": "complete", "messages": msgs("u33", "What is 2 + 2?"), "opts": {}}, [ok(0.2, "ANSWER: 4")]))
    C.append(("u34", {"via": "complete", "messages": msgs("u34", "How do I fix a puncture?"), "opts": {"temperature": 0.3}}, [ok(3.0, "Find the hole, roughen it, glue a patch.")]))
    C.append(("u35", {"via": "route", "messages": msgs("u35", "Plant beans when?"), "opts": {}}, [ok(2.5, "After the last frost.")]))
    C.append(("u36", {"via": "route", "messages": msgs("u36", "Name a knot."), "opts": {"max_tokens": 64}}, [ok(0.3, "A bowline.")]))
    C.append(("u37", {"via": "complete", "messages": [{"role": "user", "content": [{"type": "text", "text": "[case u37] What tree is this?"}, {"type": "image_url", "image_url": {"url": IMG}}]}], "opts": {"max_tokens": 128}}, [ok(1.9, "An oak.")]))
    C.append(("u38", {"via": "complete", "messages": [{"role": "system", "content": "Rules. " * 50}, {"role": "user", "content": "[case u38] " + LONG}], "opts": {}}, [{"do": "status", "code": 400, "body": CTX400, "delay": 1.6}, ok(1.6, "Shortened.")]))
    C.append(("u39", {"via": "complete", "messages": msgs("u39", "Hello?"), "opts": {}}, [{"do": "status", "code": 503, "body": E503, "delay": 2.0}]))
    C.append(("u40", {"via": "route", "messages": msgs("u40", "Are you there?"), "opts": {}}, [{"do": "drop", "delay": 1.7}]))
    C.append(("u41", {"via": "complete", "messages": msgs("u41", "Stop me."), "opts": {}, "abortAfter": 1900}, [{"do": "hang"}]))
    C.append(("u42", {"via": "route", "messages": msgs("u42", "<think>x</think> answer"), "opts": {"temperature": 0}}, [ok(1.6, "<think>hidden</think>The answer.")]))
    C.append(("u43", {"via": "cs", "messages": msgs("u43"), "opts": {}}, [ok(0.05)]))
    C.append(("u44", {"via": "cs", "messages": msgs("u44"), "opts": {}}, [ok(4.2)]))
    return C


def strip_post(e):
    return (e["p"], e["ct"], e["body"])


# ======================================================================== U. the call untouched
def job_untouched():
    cases = u_cases()
    far, own = Rig("far"), Rig("own")
    for r in (far, own):
        for cid, spec, acts in cases:
            r.stand.posts[cid] = acts
    lst = [{"id": c[0], "spec": c[1]} for c in cases]
    far.ev("([l, g]) => window.__seq(l, g)", [lst, 150])
    own.ev("([l, g]) => window.__seq(l, g)", [lst, 150])
    end = time.time() + 200
    while time.time() < end and not (far.ev("() => window.__seqDone") and own.ev("() => window.__seqDone")):
        yield 0.5
    yield 0.3
    RF = far.ev("() => window.__R")
    RO = own.ev("() => window.__R")
    nm = len(far.stand.metrics_times())
    check("U0. the calls on the shared page were watched (the stand-in got /metrics while they ran), so the comparison means something", nm >= 10, nm)
    pf, po = far.stand.post_log(), own.stand.post_log()
    check("U1. the same number of requests reached the model from the shared page and from the plain one (%d calls)" % len(cases), len(pf) == len(po), [len(pf), len(po)])
    check("U2. ...in the same order", [e["case"] for e in pf] == [e["case"] for e in po],
          [(a["case"], b["case"]) for a, b in zip(pf, po) if a["case"] != b["case"]][:5])
    diff = []
    for cid, _, _ in cases:
        a = [strip_post(e) for e in far.stand.post_log(cid)]
        b = [strip_post(e) for e in own.stand.post_log(cid)]
        if a != b:
            diff.append((cid, len(a), len(b), [x[2][:120] for x in a][:2], [x[2][:120] for x in b][:2]))
    check("U3. every request, byte for byte (path, content type, body), is the same on both pages, call by call", not diff, diff[:3])
    vals, errs, tm, notdone = [], [], [], []
    for cid, _, _ in cases:
        a, b = RF.get(cid) or {}, RO.get(cid) or {}
        if not (a.get("done") and b.get("done")):
            notdone.append(cid)
            continue
        if a.get("ok") != b.get("ok") or a.get("value") != b.get("value"):
            vals.append((cid, a.get("ok"), b.get("ok"), str(a.get("value"))[:80], str(b.get("value"))[:80]))
        if (a.get("errName"), a.get("errMsg"), a.get("errCtor"), a.get("isTypeError"), a.get("sync")) != (b.get("errName"), b.get("errMsg"), b.get("errCtor"), b.get("isTypeError"), b.get("sync")):
            errs.append((cid, a.get("errName"), a.get("errMsg"), b.get("errName"), b.get("errMsg")))
        da, db = a["t1"] - a["t0"], b["t1"] - b["t0"]
        if abs(da - db) > 150:
            tm.append((cid, da, db))
    check("U4. every call settled on both pages", not notdone, notdone)
    check("U5. the value each call resolved with is the same on both pages", not vals, vals[:4])
    check("U6. the error each failed call threw is the same (name, message, kind) on both pages", not errs, errs[:4])
    check("U7. each call took the same time on both pages, within 150 ms", not tm, tm[:6])
    drops = {cid: (len(far.stand.post_log(cid)), len(own.stand.post_log(cid))) for cid in ("u30", "u32", "u40")}
    check("U8. a call the host drops reaches the host as many times from the shared page as from the plain one (Chromium's own resend included): %s"
          % ", ".join("%s %d/%d" % (k, v[0], v[1]) for k, v in sorted(drops.items())), all(a == b for a, b in drops.values()), drops)
    tl = far.tl()
    left = [(cid, line_at(tl, RF[cid]["t1"] + 50)) for cid, _, _ in cases if RF.get(cid, {}).get("ok") and line_at(tl, RF[cid]["t1"] + 50) != ""]
    check("U13. on the shared page, after every call that was answered (a 400 shortened and resent, a grammar refused and resent, a drop that Lantern's quiet retry got answered), nothing is on screen", not left, left)
    check("U9. no page error on either page", not far.errs and not own.errs, (far.errs + own.errs)[:3])
    far.close(); own.close()


def job_chat():
    """A real question typed into Chat on a phone-sized shared page and on the plain one."""
    far, own = Rig("far", path="#chat", viewport=(360, 740)), Rig("own", path="#chat", viewport=(360, 740))
    for r in (far, own):
        r.stand.post_default = {"do": "ok", "delay": 12.0, "reply": "Hold the blade at about 20 degrees to the stone and draw it across, the same number of strokes each side."}
        r.ev("() => 0")
    for r in (far, own):
        r.page.wait_for_function("!!document.querySelector(\"input[aria-label='Message']\")", timeout=30000)
        r.page.locator("input[aria-label='Message']").fill("How do I sharpen a kitchen knife on a stone?")
    # the rectangles are taken in the page, at the moment the line first shows (the harness may be busy then)
    far.ev("""() => { window.__rects = null; window.Lantern.aiQueue.onChange(function () {
        if (window.__rects || !window.__look()) return;
        function R(x) { if (!x) return null; var r = x.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }
        var send = Array.prototype.filter.call(document.querySelectorAll('button'), function (b) { return b.textContent.trim() === 'Send'; })[0];
        window.__rects = {line: R(document.getElementById('lantern-ai-queue')), input: R(document.querySelector("input[aria-label='Message']")), send: R(send),
          w: innerWidth, h: innerHeight, said: window.__look()}; }); }""")
    t_send = {}
    for r in (far, own):
        r.page.locator("button", has_text="Send").first.click()
        t_send[r.kind] = r.ev("() => Date.now()")
    end = time.time() + 15
    while time.time() < end and not far.ev("() => window.__rects"):
        yield 0.2
    rects = far.ev("() => window.__rects") or {"line": None, "said": ""}
    mid = {"line": rects.get("said", "")}
    if far.now_state()["line"]:
        try:
            far.page.screenshot(path=os.path.join(SHOTS, "review_queue_phone_chat.png"))
        except Exception:
            pass
    end = time.time() + 40
    while time.time() < end:
        if len(far.stand.post_log()) and len(own.stand.post_log()) and not far.stand.posting and not own.stand.posting and \
                far.ev("() => !/thinking/i.test(document.body.innerText)") and own.ev("() => !/thinking/i.test(document.body.innerText)"):
            break
        yield 0.3
    yield 1.0
    if os.environ.get("REVIEW_DEBUG"):
        print("chat posts", [(round((e["t"] - t_send["far"]) / 1000.0, 2)) for e in far.stand.post_log()], "metrics", [round((t - t_send["far"]) / 1000.0, 2) for t in far.stand.metrics_times()])
        print("chat tl", [(round((e["t"] - t_send["far"]) / 1000.0, 2), e["line"][:30]) for e in far.tl()])
        print("chat st", [(round((e["t"] - t_send["far"]) / 1000.0, 2), e["s"]["text"][:30]) for e in far.st()])
    pf, po = far.stand.post_log(), own.stand.post_log()
    check("U10. a question typed into Chat: the requests the model got from the shared page are the same, byte for byte and in number, as from the plain page",
          [strip_post(e) for e in pf] == [strip_post(e) for e in po] and len(pf) >= 1, [len(pf), len(po)])
    tf = far.ev("() => (document.querySelector('#app') || document.body).innerText")
    to = own.ev("() => (document.querySelector('#app') || document.body).innerText")
    check("U11. ...and Chat shows the same answer on both", "20 degrees" in tf and "20 degrees" in to, [tf[-300:], to[-300:]])
    check("U12. ...the shared page did show the waiting line while it waited (so it was watched)", mid["line"] == say(2, 3), mid)

    def overlap(a, b):
        return a and b and not (a[2] <= b[0] or b[2] <= a[0] or a[3] <= b[1] or b[3] <= a[1])
    check("L1. on a 360 px phone with Chat open, the line does not cover the box a person types into (screenshot review_queue_phone_chat.png)",
          rects["line"] is not None and mid["line"] != "" and not overlap(rects["line"], rects["input"]), rects)
    check("L2. ...nor the Send button", rects["line"] is not None and mid["line"] != "" and not overlap(rects["line"], rects["send"]), rects)
    check("L3. ...and it fits the screen's width", rects["line"] is None or (rects["line"][0] >= 0 and rects["line"][2] <= rects["w"]), rects)
    far.close(); own.close()


# ======================================================================== M. the counts
def m_variants():
    V = []
    W23 = say(2, 3)
    V.append(("M1", "the two lines in the other order", [{"body": mbody(2, 3, swap=True)}], 4.6, [(2.5, {W23}), (4.3, {W23})], True, None))
    V.append(("M2", "with HELP and TYPE lines and other counters", [{"body": mbody(2, 3)}], 4.6, [(2.5, {W23})], True, None))
    V.append(("M3", "with labels (requests_processing{model=...} 2): the counts or nothing, never other numbers",
              [{"body": 'llamacpp:requests_processing{model="x"} 2\nllamacpp:requests_deferred{model="x"} 3\n'}], 4.6, [(2.5, {W23, ""})], None, None))
    V.append(("M4", "floats (2.0, 3.0): nothing said, asked again (Round 2, spec r2: a count only as a whole number of digits)", [{"body": mbody("2.0", "3.0")}], 4.6, [(2.5, {""}), (4.3, {""})], False, "again"))
    V.append(("M5", "scientific notation (2e0, 3E0): the counts or nothing", [{"body": mbody("2e0", "3E0")}], 4.6, [(2.5, {W23, ""})], None, None))
    V.append(("M6", "very large numbers: as the server gave them, or nothing", [{"body": mbody(123456789012, 5)}], 4.6, [(2.5, {say(123456789012, 5), ""})], None, None))
    V.append(("M7", "a negative count: nothing said", [{"body": mbody(-1, 3)}], 4.6, [(2.5, {""}), (4.3, {""})], None, None))
    V.append(("M8", "NaN: nothing said", [{"body": mbody("NaN", 3)}], 4.6, [(2.5, {""})], None, None))
    V.append(("M9", "a count of 2.5 questions: nothing said, or 2.5 -- never a number the server did not give (3)",
              [{"body": mbody("2.5", 3)}], 4.6, [(2.5, {"", "The shared computer is answering 2.5 questions now, and 3 more are waiting their turn. Yours may be one of those waiting."})], None, None))
    V.append(("M10", "the deferred line missing: known false, nothing said, never asked again", [{"body": "llamacpp:requests_processing 2\n"}], 4.6, [(2.5, {""})], False, "never"))
    V.append(("M11", "an empty body: known false, nothing said, never asked again", [{"body": ""}], 4.6, [(2.5, {""})], False, "never"))
    V.append(("M12", "an HTML page: known false, nothing said, never asked again", [{"body": "<html><body>Not here</body></html>", "ct": "text/html"}], 4.6, [(2.5, {""})], False, "never"))
    V.append(("M13", "a /metrics that takes 5 s: the counts said once they come, gone when the call ends", [{"body": mbody(2, 3), "delay": 5.0}], 8.0, [(3.0, {""}), (7.0, {W23})], True, None))
    V.append(("M14", "a 500: nothing said, asked again at the next turn", [{"body": E500, "code": 500}], 5.6, [(2.5, {""}), (5.0, {""})], False, "again"))
    V.append(("M15", "a 501 (llama-server started without --metrics): known false, never asked again", [{"body": NOT_SUPPORTED, "code": 501}], 4.6, [(2.5, {""})], False, "never"))
    V.append(("M16", "a 404: known false, never asked again", [{"body": NOT_SUPPORTED, "code": 404}], 4.6, [(2.5, {""})], False, "never"))
    V.append(("M17", "a redirect to the same server's other address: its counts, or nothing", [{"redirect": "/metrics-real"}], 4.6, [(2.5, {W23, ""})], None, None))
    V.append(("M19", "a /metrics that never answers: nothing said, the call unchanged", [{"hang": True}], 4.6, [(2.5, {""}), (4.3, {""})], False, None))
    V.append(("M20", "a /metrics whose connection is dropped: nothing said, asked again", [{"drop": True}], 4.6, [(2.5, {""})], False, "again"))
    V.append(("M21", "counts that change between polls (3,2 then 1,0 then 0,0)", [{"body": mbody(3, 2)}, {"body": mbody(1, 0)}, {"body": mbody(0, 0)}], 7.6,
              [(2.5, {say(3, 2)}), (4.5, {""}), (6.5, {""})], True, None))
    V.append(("M22", "0 processing while this call runs (wrong for the moment): nothing said", [{"body": mbody(0, 0)}], 4.6, [(2.5, {""})], True, None))
    V.append(("M23", "0 processing and 2 waiting: the spec's sentence for those numbers", [{"body": mbody(0, 2)}], 4.6, [(2.5, {say(0, 2)})], True, None))
    V.append(("M24", "an answer to /metrics that comes after the call ended is not shown", [{"body": mbody(2, 3), "delay": 1.0}], 2.0, [(1.8, {""}), (2.6, {""}), (3.2, {""})], None, None))
    V.append(("M25", "a comment line that looks like a count, a timestamp after the value, CRLF line ends",
              [{"body": "# llamacpp:requests_processing 9\r\n# llamacpp:requests_deferred 9\r\nllamacpp:requests_processing 2 1700000000000\r\nllamacpp:requests_deferred 3 1700000000000\r\n"}],
              4.6, [(2.5, {W23})], True, None))
    V.append(("M26", "counts that change (2,3 then 5,0 then 1,1)", [{"body": mbody(2, 3)}, {"body": mbody(5, 0)}, {"body": mbody(1, 1)}], 5.6,
              [(2.5, {W23}), (4.5, {say(5, 0)})], True, None, {say(1, 1)}))
    V.append(("M27", "counts, then a 404 at the next poll: nothing more said (the old counts are not left up), never asked again",
              [{"body": mbody(2, 3)}, {"body": NOT_SUPPORTED, "code": 404}], 4.6, [(2.5, {W23}), (4.3, {""})], False, "never"))
    V.append(("M28", "counts, then a failed /metrics (500): nothing changes", [{"body": mbody(2, 3)}, {"body": E500, "code": 500}], 4.6, [(2.5, {W23}), (4.3, {W23})], True, None))
    V.append(("M29", "the counts with extra spaces and tabs between name and value", [{"body": "llamacpp:requests_processing \t 2\nllamacpp:requests_deferred   3\n"}], 4.6, [(2.5, {W23, ""})], None, None))
    return V


def job_metric(v):
    vid, what, items, dur, samples, known, after = v[:7]
    also = v[7] if len(v) > 7 else set()
    r = Rig("far")
    r.stand.metrics = items
    r.stand.posts[vid] = [{"do": "ok", "delay": dur}]
    r.call(vid, {"via": "cs", "messages": msgs(vid), "opts": {}})
    yield from wait_done(r, [vid], dur + 15)
    yield 1.4
    res = r.res(vid)
    tl, st = r.tl(), r.st()
    bad = []
    for ts, allowed in samples:
        got = line_at(tl, res["t0"] + ts * 1000)
        if got not in allowed:
            bad.append((ts, got))
    after_end = [e for e in tl if e["t"] > res["t1"] + 30 and e["line"]]
    ln_end = line_at(tl, res["t1"] + 50)
    said_any = [e["line"] for e in tl if e["line"]]
    for s in said_any:
        ok_s = any(s in a for _, a in samples) or s in also
        if not ok_s:
            bad.append(("said", s))
    sv = r.now_state()["state"] or {}
    kn_ok = known is None or sv.get("known") is known or (known is True and any((e["s"] or {}).get("known") for e in st))
    check("%s. /metrics %s: what the line says at each moment" % (vid, what), not bad, bad)
    check("%s. ...and nothing is on screen once the call has ended" % vid, ln_end == "" and not after_end, [ln_end, after_end[:2]])
    if known is not None:
        check("%s. ...state().known is %s" % (vid, str(known).lower()), kn_ok, [sv, [e["s"] for e in st][:4]])
    if after:
        n1 = len(r.stand.metrics_times())
        r.stand.posts[vid + "b"] = [{"do": "ok", "delay": 3.6}]
        r.call(vid + "b", {"via": "cs", "messages": msgs(vid + "b"), "opts": {}})
        yield from wait_done(r, [vid + "b"], 20)
        yield 0.3
        n2 = len(r.stand.metrics_times()) - n1
        if after == "never":
            check("%s. ...and /metrics is not asked again on the next call of 3.6 s (asked %d time(s) first)" % (vid, n1), n2 == 0 and n1 >= 1, [n1, n2])
        else:
            check("%s. ...and it is asked again (the next call of 3.6 s asks twice)" % vid, n2 == 2, [n1, n2])
    r.close()


def job_metric_redirect_away():
    """A redirect from /metrics to another computer: no request reaches it (nothing is contacted but the page's own)."""
    other = Stand()
    r = Rig("far")
    r.stand.metrics = [{"redirect": "http://elsewhere.test:%d/metrics" % other.port}]
    r.stand.posts["M18"] = [{"do": "ok", "delay": 4.6}]
    r.call("M18", {"via": "cs", "messages": msgs("M18"), "opts": {}})
    yield from wait_done(r, ["M18"], 20)
    yield 0.5
    n = len(other.metrics_times())
    check("M18. a /metrics that redirects to another computer: that computer is never contacted (the spec: no address but the page's own)", n == 0, "the other computer got %d request(s)" % n)
    check("M18. ...and nothing is said", not [e for e in r.tl() if e["line"]], r.tl())
    r.close(); other.stop()


def job_404_ten_minutes():
    """After a 404, 10 minutes of page life (Playwright's clock), then two more slow calls: /metrics never asked."""
    r = Rig("far", clock=True)
    r.stand.metrics = [{"body": NOT_SUPPORTED, "code": 404}]
    r.stand.posts["M30"] = [{"do": "ok", "delay": 2.4}]
    r.call("M30", {"via": "cs", "messages": msgs("M30"), "opts": {}})
    yield from wait_done(r, ["M30"], 20)
    n1 = len(r.stand.metrics_times())
    r.page.clock.fast_forward("10:00")
    yield 0.3
    for k in ("M30b", "M30c"):
        r.stand.posts[k] = [{"do": "ok", "delay": 3.6}]
        r.call(k, {"via": "cs", "messages": msgs(k), "opts": {}})
        yield from wait_done(r, [k], 20)
    n2 = len(r.stand.metrics_times()) - n1
    check("M30. after a 404 and 10 minutes of page life, two more calls of 3.6 s ask /metrics nothing (asked %d time(s) before)" % n1, n1 == 1 and n2 == 0, [n1, n2])
    r.close()


# ======================================================================== T. timing and load
def expected_polls(dur_ms):
    k = 0
    while 1500 + 2000 * k < dur_ms:
        k += 1
    return k


def job_timing():
    durs = [1.4, 1.6, 3.4, 3.6, 30.0]
    rigs = []
    for d in durs:
        r = Rig("far")
        cid = "T%d" % int(d * 10)
        r.stand.posts[cid] = [{"do": "ok", "delay": d}]
        rigs.append((d, cid, r))
    for d, cid, r in rigs:
        r.call(cid, {"via": "cs", "messages": msgs(cid), "opts": {}})
    for d, cid, r in rigs:
        yield from wait_done(r, [cid], d + 10)
    yield 1.0
    for d, cid, r in rigs:
        res = r.res(cid)
        ts = r.stand.metrics_times()
        dur = res["t1"] - res["t0"]
        exp = expected_polls(dur)
        rel = [round((t - res["t0"]) / 1000.0, 2) for t in ts]
        check("T1. a call of %.1f s (it took %.2f s) asks /metrics %d time(s), at 1.5 s and every 2 s after" % (d, dur / 1000.0, exp), len(ts) == exp, rel)
        if ts:
            check("T2. ...the first at 1.5 s after the call started (within 0.15 s) [%.1f s call]" % d, 1.45 <= rel[0] <= 1.65, rel[:2])
        r.close()


def job_concurrent(n, dur=4.6):
    far, own = Rig("far"), Rig("own")
    ids = ["C%d_%d" % (n, i) for i in range(n)]
    for r in (far, own):
        for i in ids:
            r.stand.posts[i] = [{"do": "ok", "delay": dur}]
    for i in ids:
        far.call(i, {"via": "cs", "messages": msgs(i), "opts": {}})
        own.call(i, {"via": "cs", "messages": msgs(i), "opts": {}})
    yield from wait_done(far, ids, 60)
    yield from wait_done(own, ids, 60)
    yield 1.0
    RF = far.ev("() => window.__R")
    RO = own.ev("() => window.__R")
    t0 = min(RF[i]["t0"] for i in ids)
    t1 = max(RF[i]["t1"] for i in ids)
    ts = far.stand.metrics_times()
    exp = expected_polls(t1 - t0)
    gaps = [round((b - a) / 1000.0, 2) for a, b in zip(ts, ts[1:])]
    check("T3. %d calls at once: one poll loop -- /metrics asked %d time(s) for %.1f s of waiting, never two at once, 2 s apart" % (n, exp, (t1 - t0) / 1000.0),
          abs(len(ts) - exp) <= 0 and far.stand.max_inflight_metrics <= 1 and all(g >= 1.9 for g in gaps), [len(ts), far.stand.max_inflight_metrics, gaps])
    tm = [(i, RF[i]["t1"] - RF[i]["t0"], RO[i]["t1"] - RO[i]["t0"]) for i in ids if abs((RF[i]["t1"] - RF[i]["t0"]) - (RO[i]["t1"] - RO[i]["t0"])) > 150]
    check("T4. ...each of the %d calls took the same time as on the plain page, within 150 ms" % n, not tm, tm[:5])
    tl = far.tl()
    check("T5. ...the line is gone once the last has settled", line_at(tl, t1 + 50) == "" and not [e for e in tl if e["t"] > t1 + 30 and e["line"]], tl[-3:])
    far.close(); own.close()


def job_chain_and_quiet():
    """Calls that overlap for 30 s (one every second, each 2.5 s); then 20 s of nothing."""
    r = Rig("far")
    ids = ["K%02d" % i for i in range(30)]
    for i in ids:
        r.stand.posts[i] = [{"do": "ok", "delay": 2.5}]
    r.ev("""([ids, every]) => { var k = 0; (function next() { if (k >= ids.length) return; var id = ids[k++];
        window.__call(id, {via: 'cs', messages: [{role: 'user', content: '[case ' + id + '] chain'}], opts: {}}); setTimeout(next, every); })(); }""", [ids, 1000])
    yield 30.0
    yield from wait_done(r, ids, 30)
    R = r.ev("() => window.__R")
    t0, t1 = min(R[i]["t0"] for i in ids), max(R[i]["t1"] for i in ids)
    ts = r.stand.metrics_times()
    exp = expected_polls(t1 - t0)
    gaps = [round((b - a) / 1000.0, 2) for a, b in zip(ts, ts[1:])]
    check("T6. calls that overlap in a chain for %.0f s: one loop (never two /metrics at once, each about 2 s after the one before), %d asked (at most %d), none after the last settled" % ((t1 - t0) / 1000.0, len(ts), exp),
          0 < len(ts) <= exp and r.stand.max_inflight_metrics <= 1 and all(1.9 <= g <= 2.5 for g in gaps) and all(t <= t1 for t in ts), [len(ts), r.stand.max_inflight_metrics, gaps])
    n_before = len(r.stand.log)
    yield 20.0
    tm = r.aq_timers()
    newreq = r.stand.log[n_before:]
    fxm = [f for f in r.fx() if "metrics" in f["u"] and f["t"] > t1]
    check("T7. 20 s after everything settled: no request reached the server, no /metrics fetched, no timer of the module's pending",
          not newreq and not fxm and tm["pending"] == 0, [len(newreq), len(fxm), tm])
    check("T8. ...and nothing on screen", r.now_state()["line"] == "", r.now_state())
    r.close()


# ======================================================================== F. failures
def job_drop_pair():
    """The host drops the call. Compared with the plain page; the 15 s rule. The page's own first requests are made on
    connections that close, so that the only kept-alive connections are the ones the polls leave (as the worker
    reported: Chromium resends a dropped POST on a kept-alive socket of the same pool)."""
    far, own = Rig("far", stand=Stand(close_gets=True)), Rig("own", stand=Stand(close_gets=True))
    for r in (far, own):
        r.stand.posts["F1"] = [{"do": "drop", "delay": 2.6}]
        r.call("F1", {"via": "cs", "messages": msgs("F1"), "opts": {}})
    yield from wait_done(far, ["F1"], 30)
    yield from wait_done(own, ["F1"], 30)
    a, b = far.res("F1"), own.res("F1")
    check("F1. the host drops the call: the error is the same as on the plain page (%s: %s)" % (b.get("errName"), b.get("errMsg")),
          (a.get("ok"), a.get("errName"), a.get("errMsg"), a.get("isTypeError")) == (b.get("ok"), b.get("errName"), b.get("errMsg"), b.get("isTypeError")), [a, b])
    check("F2. ...and it comes at the same time, within 150 ms (%.2f s and %.2f s)" % ((a["t1"] - a["t0"]) / 1000.0, (b["t1"] - b["t0"]) / 1000.0),
          abs((a["t1"] - a["t0"]) - (b["t1"] - b["t0"])) <= 150)
    na, nb = len(far.stand.post_log("F1")), len(own.stand.post_log("F1"))
    check("F3. ...the host got the question as many times from the shared page as from the plain one (shared %d, plain %d; Lantern's own quiet retry is 1 of them)" % (na, nb), na == nb, [na, nb])
    print("     (the polls during that call: %s s after it started)" % [round((t - a["t0"]) / 1000.0, 1) for t in far.stand.metrics_times()], flush=True)
    tl = far.tl()
    check("F4. ...the line says the shared computer does not answer, from the moment the call failed", line_at(tl, a["t1"] + 50) == S_GONE, tl[-3:])
    yield max(0, (a["t1"] + 16000 - far.ev("() => Date.now()")) / 1000.0)
    tl = far.tl()
    l14, l16 = line_at(tl, a["t1"] + 14000), line_at(tl, a["t1"] + 15800)
    st16 = far.now_state()
    check("F5. ...it stays 15 s (there at 14 s) and is gone after (gone at 15.8 s, text \"\")", l14 == S_GONE and l16 == "" and (st16["state"] or {}).get("text") == "", [l14, l16, st16])
    # the next call succeeds: nothing more said
    far.stand.posts["F1b"] = [{"do": "ok", "delay": 2.0}]
    far.call("F1b", {"via": "cs", "messages": msgs("F1b"), "opts": {}})
    yield from wait_done(far, ["F1b"], 10)
    check("F6. ...the next call is answered and nothing is left on screen", far.res("F1b")["ok"] and far.now_state()["line"] == "", far.now_state())
    far.close(); own.close()


def job_drop_then_next():
    """The sentence goes when the next watched call starts."""
    r = Rig("far")
    r.stand.posts["F7"] = [{"do": "drop", "delay": 1.0}]
    r.stand.posts["F7b"] = [{"do": "ok", "delay": 2.0}]
    r.stand.metrics = [{"body": mbody(1, 0)}]
    r.call("F7", {"via": "cs", "messages": msgs("F7"), "opts": {}})
    yield from wait_done(r, ["F7"], 20)
    yield 3.0
    r.call("F7b", {"via": "cs", "messages": msgs("F7b"), "opts": {}})
    yield from wait_done(r, ["F7b"], 10)
    tl = r.tl()
    t0 = r.res("F7b")["t0"]
    before = line_at(tl, t0 - 20)
    check("F7. the 'does not answer' sentence goes as soon as the next watched call starts", before == S_GONE and line_at(tl, t0 + 60) == "", [before, tl[-3:]])
    r.close()


def job_host_stops():
    """The whole stand-in stops while a call runs: /metrics fails too. Then it comes back and the next call is answered."""
    far, own = Rig("far"), Rig("own")
    for r in (far, own):
        r.stand.posts["F8"] = [{"do": "hold"}]
        r.call("F8", {"via": "cs", "messages": msgs("F8"), "opts": {}})
    yield 4.0
    for r in (far, own):
        r.stand.stop(keep_posts=True)       # no new connection; the polls' sockets closed; the question still held
    yield 4.0
    mid = far.now_state()
    for r in (far, own):
        r.stand.kill_posts()                 # and now the question's socket goes too
    yield from wait_done(far, ["F8"], 30)
    yield from wait_done(own, ["F8"], 30)
    a, b = far.res("F8"), own.res("F8")
    tl = far.tl()
    check("F8. the whole host stops: while /metrics fails nothing changes (the last counts stay said)", mid["line"] == say(2, 3), mid)
    check("F9. ...the call fails with the same error as on the plain page, at the same time (within 150 ms)",
          (a.get("errName"), a.get("errMsg")) == (b.get("errName"), b.get("errMsg")) and abs((a["t1"] - a["t0"]) - (b["t1"] - b["t0"])) <= 150,
          [a.get("errName"), a.get("errMsg"), b.get("errName"), b.get("errMsg"), a["t1"] - a["t0"], b["t1"] - b["t0"]])
    check("F10. ...and the line then says the shared computer does not answer", line_at(tl, a["t1"] + 50) == S_GONE, tl[-3:])
    for r in (far, own):
        r.stand.release = False
        r.stand.start()
        r.stand.posts["F8b"] = [{"do": "ok", "delay": 1.0}]
    yield 1.0
    far.call("F8b", {"via": "cs", "messages": msgs("F8b"), "opts": {}})
    yield from wait_done(far, ["F8b"], 15)
    rb = far.res("F8b")
    tl = far.tl()
    check("F11. the host comes back: the next call is answered, and the sentence went when it started", rb["ok"] and line_at(tl, rb["t0"] + 60) == "" and far.now_state()["line"] == "", [rb.get("ok"), rb.get("errMsg"), tl[-3:]])
    far.close(); own.close()


def job_dark(case, when):
    """The screen goes dark: 'before' the call, 'during' it, 'after' it failed; 'back' (dark during, visible again before it fails);
    'ok' (dark during a call that is answered)."""
    r = Rig("far")
    act = [{"do": "ok", "delay": 3.0}] if when == "ok" else [{"do": "drop", "delay": 2.0}]
    r.stand.posts[case] = act
    if when == "before":
        r.ev("() => window.__hide(true)")
    r.call(case, {"via": "cs", "messages": msgs(case), "opts": {}})
    if when in ("during", "back", "ok"):      # timed in the page, so that a busy harness cannot move them
        r.ev("() => { setTimeout(function () { window.__hide(true); }, 800); }")
    if when == "back":
        r.ev("() => { setTimeout(function () { window.__hide(false); }, 1300); }")
    yield from wait_done(r, [case], 20)
    res = r.res(case)
    t_look = res["t1"] + 50
    if when == "after":
        yield 1.0
        t_look = r.ev("() => { window.__hide(true); return Date.now(); }") + 500
        yield 1.0
    tl = r.tl()
    got = line_at(tl, t_look)
    want = {"before": S_DARK, "during": S_DARK, "back": S_DARK, "after": S_GONE, "ok": ""}[when]
    names = {"before": "the screen was dark when the call started and it failed: the screen sentence",
             "during": "the screen went dark during the call and it failed: the screen sentence",
             "back": "dark during the call, visible again before it failed: still the screen sentence ('at any time during the call')",
             "after": "the screen went dark only after the call had failed: the host sentence stays",
             "ok": "the screen went dark during a call that was answered: nothing said"}
    check("F12-%s. %s" % (when, names[when]), got == want and line_at(tl, res["t1"] + 50) == (want if when != "after" else S_GONE), [got, tl[-3:]])
    if when == "during":
        r.ev("() => window.__hide(false)")
        yield 0.5
        check("F13. ...the page visible again: the sentence is still there until 15 s or the next call", r.now_state()["line"] == S_DARK, r.now_state())
        r.stand.posts[case + "b"] = [{"do": "ok", "delay": 0.5}]
        r.call(case + "b", {"via": "cs", "messages": msgs(case + "b"), "opts": {}})
        yield from wait_done(r, [case + "b"], 10)
        check("F14. ...the next call is answered: the sentence is gone", r.now_state()["line"] == "", r.now_state())
    r.close()


def job_two_calls():
    """Two watched calls at once (a person with two apps). One is dropped, the other answered."""
    r1, r2 = Rig("far"), Rig("far")
    # A fails first (dropped at 1.0 s, Lantern's retry dropped at once), B is answered last (at 6 s)
    r1.stand.posts["F15a"] = [{"do": "drop", "delay": 1.0}, {"do": "drop", "delay": 0.0}]
    r1.stand.posts["F15b"] = [{"do": "ok", "delay": 6.0}]
    r1.call("F15a", {"via": "cs", "messages": msgs("F15a"), "opts": {}})
    r1.call("F15b", {"via": "cs", "messages": msgs("F15b"), "opts": {}})
    # B answered first (at 1.0 s), A fails last
    r2.stand.posts["F16a"] = [{"do": "drop", "delay": 4.0}, {"do": "drop", "delay": 0.0}]
    r2.stand.posts["F16b"] = [{"do": "ok", "delay": 1.0}]
    r2.call("F16a", {"via": "cs", "messages": msgs("F16a"), "opts": {}})
    r2.call("F16b", {"via": "cs", "messages": msgs("F16b"), "opts": {}})
    yield from wait_done(r1, ["F15a", "F15b"], 20)
    yield from wait_done(r2, ["F16a", "F16b"], 20)
    yield 0.3
    a = r1.ev("() => window.__R")
    check("F15. two calls at once, the first dropped, the last answered by the host: when the last settles nothing is said (the host has just answered; 'does not answer' would be false)",
          a["F15a"]["ok"] is False and a["F15b"]["ok"] is True and line_at(r1.tl(), a["F15b"]["t1"] + 50) == "", [a["F15a"].get("errName"), r1.now_state()["line"]])
    b = r2.ev("() => window.__R")
    check("F16. two calls at once, the first answered, the last dropped: the host sentence",
          b["F16a"]["ok"] is False and line_at(r2.tl(), b["F16a"]["t1"] + 50) == S_GONE, r2.now_state())
    r1.close(); r2.close()


def job_not_network():
    """Failures that are not the network's: nothing said after them."""
    r = Rig("far")
    cases = [("F17", [{"do": "raw", "body": "null", "delay": 1.7}], "a 200 whose body is null (Lantern itself then throws a TypeError reading it; the host DID answer)"),
             ("F18", [{"do": "status", "code": 503, "body": E503, "delay": 1.7}], "a 503 while the model loads"),
             ("F19", [{"do": "status", "code": 500, "body": E500, "delay": 1.7}], "a 500"),
             ("F20", [{"do": "hang"}], "a call Lantern aborts")]
    for cid, acts, what in cases:
        r.stand.posts[cid] = acts
        r.call(cid, {"via": "cs", "messages": msgs(cid), "opts": {}, "abortAfter": 1900 if cid == "F20" else None})
        yield from wait_done(r, [cid], 15)
        res = r.res(cid)
        got = line_at(r.tl(), res["t1"] + 50)
        check("%s. %s: the call fails (%s) and nothing is said after it" % (cid, what, res.get("errName")), res["ok"] is False and got == "", [res.get("errName"), res.get("errMsg"), got])
        yield 0.3
    r.close()


# ======================================================================== N. when it must do nothing
def job_nothing_plain():
    r = Rig("own")
    r.stand.posts["N1"] = [{"do": "ok", "delay": 3.6}]
    r.call("N1", {"via": "cs", "messages": msgs("N1"), "opts": {}})
    r.stand.posts["N1c"] = [{"do": "ok", "delay": 3.6}]
    r.call("N1c", {"via": "complete", "messages": msgs("N1c", "What is rust?"), "opts": {}})
    yield from wait_done(r, ["N1", "N1c"], 15)
    tm = r.aq_timers()
    el = r.ev("() => !!document.getElementById('lantern-ai-queue')")
    check("N1. the plain page (127.0.0.1, no share=): two slow calls ask /metrics nothing, make no timer of the module's, and no line",
          len(r.stand.metrics_times()) == 0 and tm["made"] == 0 and not el and not [f for f in r.fx() if "metrics" in f["u"]], [len(r.stand.metrics_times()), tm, el])
    r.close()


def job_nothing_file():
    st = Stand()
    r = Rig("file", stand=st)
    r.ev("(ep) => { window.Lantern.store.set('assist.endpoint', ep); }", "http://127.0.0.1:%d/v1/chat/completions" % st.port)
    st.posts["N2"] = [{"do": "ok", "delay": 3.6}]
    r.call("N2", {"via": "cs", "messages": msgs("N2"), "opts": {}})
    yield from wait_done(r, ["N2"], 15)
    tm = r.aq_timers()
    fxm = [f for f in r.fx() if "metrics" in f["u"]]
    check("N2. a page opened as a file, its AI a server set by hand: a slow call asks /metrics nothing and makes no timer", not fxm and tm["made"] == 0 and len(st.metrics_times()) == 0,
          [fxm, tm, r.res("N2")])
    r.close()


def job_nothing_engines():
    r = Rig("far")
    # another engine answers: a stand-in on-device engine, chosen
    r.ev("""() => { var AI = window.Lantern.ai; AI.engines.device = { available: function () { return true; }, ready: function () { return true; }, label: function () { return 'stand-in'; },
        complete: function () { return new Promise(function (res) { setTimeout(function () { res('from the device'); }, 3600); }); } }; AI.setChoice('device'); }""")
    r.call("N3", {"via": "complete", "messages": msgs("N3", "What is a lever?"), "opts": {}})
    yield from wait_done(r, ["N3"], 15)
    n3 = len(r.stand.metrics_times())
    # callServer itself while another engine is chosen (resolve() is not "server")
    r.stand.posts["N4"] = [{"do": "ok", "delay": 3.6}]
    rv = r.ev("() => window.Lantern.ai.resolve()")
    r.call("N4", {"via": "cs", "messages": msgs("N4"), "opts": {}})
    yield from wait_done(r, ["N4"], 15)
    n4 = len(r.stand.metrics_times()) - n3
    check("N3. a shared page whose chosen engine is the on-device one: a 3.6 s answer asks /metrics nothing", n3 == 0, n3)
    check("N4. ...and callServer itself, while resolve() is %r, is not watched" % rv, n4 == 0 and rv != "server", [n4, rv])
    # an endpoint set by hand to another address (the same stand-in, other spelling)
    r.ev("() => { window.Lantern.ai.setChoice('auto'); }")
    r.ev("(ep) => { window.Lantern.store.set('assist.endpoint', ep); }", "http://lantern-host.test:%d/v1/chat/completions?by=hand" % r.stand.port)
    r.stand.posts["N5"] = [{"do": "ok", "delay": 3.6}]
    r.call("N5", {"via": "cs", "messages": msgs("N5"), "opts": {}})
    yield from wait_done(r, ["N5"], 15)
    n5 = len(r.stand.metrics_times()) - n3 - n4
    check("N5. an endpoint set by hand to another address: a 3.6 s call is not watched", n5 == 0 and r.res("N5")["ok"], [n5, r.res("N5")])
    r.ev("() => { window.Lantern.store.set('assist.endpoint', 'http://127.0.0.1:11434/v1/chat/completions'); }")
    r.stand.posts["N6"] = [{"do": "ok", "delay": 3.6}]
    r.call("N6", {"via": "cs", "messages": msgs("N6"), "opts": {}})
    yield from wait_done(r, ["N6"], 15)
    n6 = len(r.stand.metrics_times()) - n3 - n4 - n5
    check("N6. ...and back to the page's own server: watched again (asked twice in 3.6 s)", n6 == 2, n6)
    r.close()


JSDOM = r"""
var B = require(process.argv[2]);
B.boot(process.argv[3]).then(function (X) {
  var w = X.w, L = X.L, urls = [], aqT = 0;
  var st = w.setTimeout;
  w.setTimeout = function (fn) { try { if (/\baq[A-Z]\w*\b|aqSet|aqPoll/.test(Function.prototype.toString.call(fn))) aqT++; } catch (e) {} return st.apply(this, arguments); };
  var f0 = w.fetch;
  w.fetch = function (u, o) { urls.push(String(u)); var p = f0.apply(this, arguments); return new Promise(function (res, rej) { st(function () { p.then(res, rej); }, 3600); }); };
  var t0 = Date.now(), n0 = X.calls.length;
  L.ai.complete([{ role: "user", content: "What is a lever?" }], {}).then(function (t) { done(true, t); }, function (e) { done(false, String(e && e.message)); });
  function done(ok, t) {
    st(function () {
      process.stdout.write(JSON.stringify({ ok: ok, text: t, ms: Date.now() - t0, urls: urls, aqT: aqT, has: !!(L.aiQueue && L.aiQueue.state), state: L.aiQueue && L.aiQueue.state(), calls: X.calls.length - n0, errs: X.errs }) + "\n");
      process.exit(0);
    }, 2500);
  }
});
"""


def check_jsdom():
    p = os.path.join(SHOTS, "review_queue_jsdom.js")
    with open(p, "w") as f:
        f.write(JSDOM)
    try:
        out = subprocess.run(["node", p, os.path.join(ROOT, "tests", "doors_boot.js"), SRC_PATH], capture_output=True, text=True, timeout=120, cwd=ROOT)
        j = json.loads(out.stdout.strip().splitlines()[-1])
    except Exception as e:
        check("N7. Lantern in jsdom (tests/doors_boot.js, http://127.0.0.1:8080/): ran", False, repr(e)[:300])
        return
    check("N7. Lantern in jsdom at http://127.0.0.1:8080/ with a slow fake fetch (3.6 s): no /metrics fetched, no timer of the module's, one call to the model, state known false",
          j["ok"] and not [u for u in j["urls"] if "metrics" in u] and j["aqT"] == 0 and j["calls"] == 1 and j["has"] and j["state"]["known"] is False and j["state"]["text"] == "", j)


# ======================================================================== L. the line, for a screen reader
def job_aria():
    r = Rig("far")
    r.stand.posts["L4"] = [{"do": "ok", "delay": 9.6}]
    r.call("L4", {"via": "cs", "messages": msgs("L4"), "opts": {}})
    yield from wait_done(r, ["L4"], 20)
    a = r.ev("""() => { var el = document.getElementById('lantern-ai-queue'); return el ? {role: el.getAttribute('role'), live: el.getAttribute('aria-live'),
        controls: el.querySelectorAll('a,button,input,select,textarea,[tabindex]').length} : null; }""")
    m = r.ev("() => ({mut: window.__mut, same: window.__mutSame, polls: 0})")
    np = len(r.stand.metrics_times())
    check("L4. the line has role=status and aria-live=polite, and no control in it", a and a["role"] == "status" and a["live"] == "polite" and a["controls"] == 0, a)
    check("L5. the same counts at %d polls: the live region is not rewritten each time (a screen reader would read it again every 2 s)" % np,
          m["same"] == 0, "%d rewrites of the line with the same words" % m["same"])
    r.close()


# ======================================================================== S. is the sentence true for the person waiting
def job_truth_lost():
    """The phone's question is lost by the host (the host restarted, or the Wi-Fi roamed: the host dropped the task, the
    phone's socket is half-open and its fetch waits). The host then answers two others. 'yours among them' is false."""
    r = Rig("far")
    r.stand.posts["S1"] = [{"do": "lost"}]
    r.stand.metrics = [{"body": mbody(2, 0)}]          # the host's own true counts: two other people's questions, none of them this one
    r.call("S1", {"via": "cs", "messages": msgs("S1"), "opts": {}})
    yield 4.0
    got = r.now_state()["line"]
    check("S1. a question the host no longer holds (it lost the connection; the phone has not noticed): the line does not tell the person theirs is being answered",
          "yours among them" not in got, got)
    r.stand.release = True
    yield from wait_done(r, ["S1"], 15)
    r.close()


def job_control_without_omit():
    """Not a check: the same dropped call on a page whose /metrics fetch is made WITHOUT credentials "omit" (the
    worker's reason for it). Printed, so that the lead can see what F3 would catch."""
    pg = PAGE.replace(b'cache: "no-store", credentials: "omit"', b'cache: "no-store"')
    if pg == PAGE:
        print("     (control: no credentials \"omit\" in this page to take out)")
        return
    far = Rig("far", stand=Stand(close_gets=True, page=pg))
    far.stand.posts["X1"] = [{"do": "drop", "delay": 2.6}]
    far.call("X1", {"via": "cs", "messages": msgs("X1"), "opts": {}})
    yield from wait_done(far, ["X1"], 25)
    r = far.res("X1") or {}
    print("     (control, not a check: the same drop on the page with credentials \"omit\" taken out: the host got the question %d times; %s)"
          % (len(far.stand.post_log("X1")), ("the call failed after %.1f s" % ((r["t1"] - r["t0"]) / 1000.0)) if r.get("done") else "the call had not failed after 25 s"), flush=True)
    far.close()


def job_hanging_metrics_many():
    """A /metrics that never answers, on every poll, over 8 calls in a row: the calls take as long as on the plain page."""
    far, own = Rig("far"), Rig("own")
    ids = ["H%d" % i for i in range(8)]
    for r in (far, own):
        r.stand.metrics = [{"hang": True}]
        for i in ids:
            r.stand.posts[i] = [{"do": "ok", "delay": 2.0}]
    lst = [{"id": i, "spec": {"via": "cs", "messages": msgs(i), "opts": {}}} for i in ids]
    far.ev("([l, g]) => window.__seq(l, g)", [lst, 100])
    own.ev("([l, g]) => window.__seq(l, g)", [lst, 100])
    end = time.time() + 60
    while time.time() < end and not (far.ev("() => window.__seqDone") and own.ev("() => window.__seqDone")):
        yield 0.3
    RF, RO = far.ev("() => window.__R"), own.ev("() => window.__R")
    tm = [(i, RF[i]["t1"] - RF[i]["t0"], RO[i]["t1"] - RO[i]["t0"]) for i in ids if not RF[i].get("ok") or abs((RF[i]["t1"] - RF[i]["t0"]) - (RO[i]["t1"] - RO[i]["t0"])) > 150]
    check("T9. a /metrics that never answers, over 8 calls in a row (%d left hanging): every call answered in the same time as on the plain page" % len(far.stand.metrics_times()), not tm, tm[:4])
    far.close(); own.close()


# ======================================================================== main
def main():
    from playwright.sync_api import sync_playwright
    os.makedirs(SHOTS, exist_ok=True)
    print("page: %s (%d bytes); repository: %s" % (PAGE_PATH, len(PAGE), ROOT), flush=True)
    with sync_playwright() as pw:
        Rig.BR = pw.chromium.launch(args=["--host-resolver-rules=MAP lantern-host.test 127.0.0.1, MAP elsewhere.test 127.0.0.1"])
        probe = Rig("far")
        has = probe.ev("() => !!(window.Lantern.aiQueue && typeof window.Lantern.aiQueue.state === 'function' && typeof window.Lantern.aiQueue.onChange === 'function')")
        probe.close()
        check("Q0. Lantern.aiQueue has state() and onChange()", has)
        if not has:
            Rig.BR.close()
            return
        # 1: the call untouched, Chat, timing, failures, nothing (about 100 s, at once)
        run_jobs([job_untouched(), job_chat(), job_timing(), job_drop_pair(), job_drop_then_next(), job_host_stops(),
                  job_two_calls(), job_not_network(), job_nothing_plain(), job_nothing_file(), job_nothing_engines(), job_aria()])
        print("-- %.0f s" % (time.time() - T_START), flush=True)
        # 2: the counts, eight at a time
        V = m_variants()
        jobs = [job_metric(v) for v in V] + [job_metric_redirect_away(), job_404_ten_minutes()]
        for k in range(0, len(jobs), 8):
            run_jobs(jobs[k:k + 8])
        print("-- %.0f s" % (time.time() - T_START), flush=True)
        # 3: load, the dark screen, truth
        run_jobs([job_concurrent(2), job_concurrent(5), job_concurrent(20, 3.0), job_chain_and_quiet(),
                  job_dark("F12a", "before"), job_dark("F12b", "during"), job_dark("F12c", "after"), job_dark("F12d", "back"), job_dark("F12e", "ok"),
                  job_truth_lost(), job_hanging_metrics_many(), job_control_without_omit()])
        Rig.BR.close()
    if not ONLY or re.search(ONLY, "check_jsdom"):
        check_jsdom()


main()
print("-- %.0f s in all" % (time.time() - T_START))
print("SHARE QUEUE REVIEW CHECKS FAILED: %d" % len(FAILS) if FAILS else "ALL SHARE QUEUE REVIEW CHECKS PASS")
sys.exit(1 if FAILS else 0)
