#!/usr/bin/env python3
# review_share_guards_1261.py -- an independent review of the front door's GUARDS (tools/starter --share, share.go),
# 2026-12-17, by a reviewer who did not write it. Its cases are its own (tests/starter_share.py's are not repeated).
# Findings: tests/fixtures/review_share_guards_1261/FINDINGS.md.
#
# Builds tools/starter with `go build` into a scratch folder, stands a stand-in llama-server behind it (one that
# records EVERY header and the request line it gets, and answers with llama-server's own permissive CORS headers,
# Access-Control-Allow-Origin echoed and Allow-Credentials true), starts it with --share and once without, and tries
# the guards by real HTTP requests, many of them written byte for byte on a socket (path tricks, absolute-form
# targets, CONNECT, HTTP/1.0, smuggling). Needs no network. Stops only the processes it started (by pid, and the
# stand-ins found by their path inside its own scratch folder).
#
# A case is FAIL only when a guard does not hold; what the design costs (the guess rate, plain HTTP) is printed as
# NOTE. Last line "ALL REVIEW SHARE GUARDS 1.24.61 CHECKS PASS" only when every case holds.
# Usage: python3 tests/review_share_guards_1261.py [--keep]
import atexit, base64, http.client, json, os, re, shutil, signal, socket, subprocess, sys, tempfile, threading, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STARTER = os.path.join(ROOT, "tools", "starter")
ALPHA = "ABCDEFGHJKMNPQRSTVWXYZ23456789"
fails, passes, notes = [], [0], []


def ok(name, cond, info=""):
    if cond:
        passes[0] += 1
        if os.environ.get("REVIEW_VERBOSE"): print("pass", name)
    else:
        fails.append(name)
        print("FAIL %s%s" % (name, ("  -- got: " + str(info)[-500:]) if info != "" else ""), flush=True)


def note(s):
    notes.append(s); print("NOTE " + s, flush=True)


def free_port():
    s = socket.socket(); s.bind(("0.0.0.0", 0)); p = s.getsockname()[1]; s.close(); return p  # 0.0.0.0: --share binds there


def wait_until(pred, secs):
    t = time.time()
    while time.time() - t < secs:
        try:
            if pred(): return True
        except Exception: pass
        time.sleep(0.05)
    return False


def raw(port, data, src="127.0.0.1", dst="127.0.0.1", timeout=5, read_all=False):
    """Writes data on a fresh socket as given; returns everything read until close or timeout."""
    s = socket.create_connection((dst, port), timeout=timeout, source_address=(src, 0))
    got = b""
    try:
        s.sendall(data)
        t = time.time()
        while time.time() - t < timeout:
            try: b = s.recv(65536)
            except socket.timeout: break
            if not b: break
            got += b
            if not read_all and b"\r\n\r\n" in got:
                head, rest = got.split(b"\r\n\r\n", 1)
                m = re.search(rb"(?im)^content-length:\s*(\d+)", head)
                if m and len(rest) >= int(m.group(1)) and not head.startswith(b"HTTP/1.1 100"): break
    finally:
        s.close()
    return got


def status_of(resp):
    m = re.findall(rb"HTTP/1\.[01] (\d{3})", resp)
    final = [int(x) for x in m if not x.startswith(b"1")]
    return final[0] if final else (int(m[0]) if m else 0)


def statuses(resp):
    return [int(x) for x in re.findall(rb"HTTP/1\.[01] (\d{3})", resp)]


def req(port, method, path, headers=None, body=None, src="127.0.0.1", dst="127.0.0.1", host=None, timeout=8):
    h = ["%s %s HTTP/1.1" % (method, path), "Host: %s" % (host if host is not None else "%s:%d" % (dst, port))]
    for k, v in (headers or []):
        h.append("%s: %s" % (k, v))
    b = body.encode() if isinstance(body, str) else (body or b"")
    if body is not None: h.append("Content-Length: %d" % len(b))
    h.append("Connection: close")
    data = ("\r\n".join(h) + "\r\n\r\n").encode("latin-1") + b
    try: return raw(port, data, src=src, dst=dst, timeout=timeout)
    except Exception as e: return ("ERR %s" % e).encode()


def hdr(resp, name):
    head = resp.split(b"\r\n\r\n", 1)[0].decode("latin-1")
    return [l.split(":", 1)[1].strip() for l in head.split("\r\n")[1:] if ":" in l and l.split(":", 1)[0].strip().lower() == name.lower()]


# --------------------------------------------------------------------------------------------- the stand-in engine
STANDIN = r'''import sys, json, threading, http.server
port = int(sys.argv[sys.argv.index("--port") + 1])
lock = threading.Lock(); LOG = []
class H(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass
    def send(self, code, obj):
        b = json.dumps(obj).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json")
        o = self.headers.get("Origin")
        self.send_header("Access-Control-Allow-Origin", o or "*")      # as llama-server by default: echoed,
        self.send_header("Access-Control-Allow-Credentials", "true")   # with credentials
        self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def any(self):
        if self.path == "/__log":
            with lock: return self.send(200, {"log": LOG})
        if self.path == "/__reset":
            with lock: del LOG[:]
            return self.send(200, {})
        n = int(self.headers.get("Content-Length", "0") or 0)
        body = self.rfile.read(n) if n else b""
        with lock: LOG.append({"line": self.requestline, "path": self.path, "headers": [[k, v] for k, v in self.headers.items()], "body": body.decode("latin-1")})
        self.send(200, {"engine": self.path})
    do_GET = do_POST = do_PUT = do_DELETE = do_PATCH = do_OPTIONS = do_HEAD = do_TRACE = any
print("Lantern: Qwen3.5-0.8B-Q4_K_M.gguf with 1000 MB memory", flush=True)
http.server.ThreadingHTTPServer.daemon_threads = True
http.server.ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
'''
FAKE_INHIBIT = "#!%s\nimport time\ntime.sleep(600)\n"

GO = shutil.which("go") or ("/usr/local/go/bin/go" if os.path.exists("/usr/local/go/bin/go") else None)
if not GO:
    print("REVIEW SHARE GUARDS SKIPPED: no Go here"); sys.exit(0)
tmp = tempfile.mkdtemp(prefix="review-share-guards-")
procs = []


def cleanup():
    for p in procs:
        try:
            if p.poll() is None: p.terminate()
        except Exception: pass
    for p in procs:
        try: p.wait(3)
        except Exception:
            try: p.kill()
            except Exception: pass
    for d in os.listdir("/proc"):
        if not d.isdigit() or int(d) == os.getpid(): continue
        try: cmd = open("/proc/%s/cmdline" % d, "rb").read().decode("utf-8", "replace")
        except Exception: continue
        if tmp in cmd:
            try: os.kill(int(d), signal.SIGKILL)
            except Exception: pass
    if "--keep" in sys.argv: print("scratch folder kept:", tmp)
    else: shutil.rmtree(tmp, ignore_errors=True)


atexit.register(cleanup)
signal.signal(signal.SIGTERM, lambda *a: sys.exit(1))
env0 = dict(os.environ, CGO_ENABLED="0", GOFLAGS="-mod=mod", GOTOOLCHAIN="local")
for k in ("http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "all_proxy"): env0.pop(k, None)
binp = os.path.join(tmp, "Lantern-starter")
r = subprocess.run([GO, "build", "-o", binp, "."], cwd=STARTER, env=env0, capture_output=True, text=True)
if r.returncode != 0:
    print(r.stderr); print("FAIL the starter does not build"); sys.exit(1)


def make_folder(name):
    d = os.path.join(tmp, name)
    site, kit = os.path.join(d, "site"), os.path.join(d, "kit")
    for sub in ("site/sub", "kit/engine/linux", "kit/models", "kit/logs", "fake"):
        os.makedirs(os.path.join(d, sub))
    open(os.path.join(site, "index.html"), "w").write("<!doctype html><title>Lantern</title>stand-in page")
    open(os.path.join(site, "sub", "a.txt"), "w").write("inside the site")
    open(os.path.join(d, "SECRET-outside.txt"), "w").write("OUTSIDE-THE-SITE")
    open(os.path.join(kit, "lantern-join.key"), "w").write("KEYFILE-CONTENT")
    eng = os.path.join(kit, "engine", "linux", "llama-server"); open(eng, "w").write("#!/bin/sh\nexit 1\n"); os.chmod(eng, 0o755)
    open(os.path.join(kit, "models", "Qwen3.5-0.8B-Q4_K_M.gguf"), "wb").write(b"GGUF" + b"\0" * 64)
    open(os.path.join(kit, "standin.py"), "w").write(STANDIN)
    open(os.path.join(kit, "start-lantern.sh"), "w").write('#!/bin/sh\nD=$(cd "$(dirname "$0")" && pwd)\nexec "%s" "$D/standin.py" --port "${PORT:-8090}"\n' % sys.executable)
    f = os.path.join(d, "fake", "systemd-inhibit"); open(f, "w").write(FAKE_INHIBIT % sys.executable); os.chmod(f, 0o755)
    shutil.copy(binp, os.path.join(d, "Lantern")); os.chmod(os.path.join(d, "Lantern"), 0o755)
    return d


def start(name, extra):
    d = make_folder(name)
    port, eport, wport = free_port(), free_port(), free_port()
    env = dict(env0, HOME=os.path.join(tmp, "home"), LANTERN_MEM_MB="1000", NO_PROXY="127.0.0.1,localhost",
               PATH=os.path.join(d, "fake") + os.pathsep + os.environ.get("PATH", ""))
    os.makedirs(env["HOME"], exist_ok=True)
    out = open(os.path.join(tmp, name + ".out"), "w")
    p = subprocess.Popen([os.path.join(d, "Lantern"), "--port", str(port), "--engine-port", str(eport), "--watch-port", str(wport),
                          "--idle", "10m", "--no-browser"] + extra, cwd=d, env=env, stdout=out, stderr=subprocess.STDOUT)
    procs.append(p)
    return {"dir": d, "port": port, "eport": eport, "proc": p, "out": os.path.join(tmp, name + ".out")}


def elog(s):
    try:
        b = req(s["eport"], "GET", "/__log")
        return json.loads(b.split(b"\r\n\r\n", 1)[1].decode())["log"]
    except Exception:
        return []


def ereset(s):
    req(s["eport"], "GET", "/__reset")


def lan_ip():
    try:
        lines = open("/proc/net/fib_trie").read().splitlines()
        for i, l in enumerate(lines):
            if "/32 host LOCAL" in l:
                a = lines[i - 1].strip().split()[-1]
                if not a.startswith("127."): return a
    except Exception: pass
    return None


LAN = lan_ip()
LABEL = socket.gethostname().split(".")[0].lower()
A = start("A", ["--share"])
B = start("B", [])
P = A["port"]
ready = wait_until(lambda: status_of(req(P, "GET", "/health")) == 200, 25)
ok("the --share starter answers /health through the stand-in engine", ready, open(A["out"]).read()[-800:])
wait_until(lambda: status_of(req(B["port"], "GET", "/health")) == 200, 25)
m = re.search(r"Join code: ([%s]{4})-([%s]{4})" % (ALPHA, ALPHA), open(A["out"]).read())
CODE = (m.group(1) + m.group(2)) if m else "AAAAAAAA"
ok("the join code is printed", bool(m))
BEAR = [("Authorization", "Bearer " + CODE)]
WRONG = "".join(ALPHA[(ALPHA.index(c) + 1) % 30] for c in CODE)
print("--share at :%d, engine :%d; LAN peer %s; code %s" % (P, A["eport"], LAN, CODE), flush=True)

# ============================================================================== 1. the join code: where it is taken
ereset(A)
for label, hs, path, body in [
    ("in the query string ?api_key=", [], "/v1/models?api_key=" + CODE, None),
    ("in the query string ?key=", [], "/v1/models?key=" + CODE, None),
    ("in a cookie", [("Cookie", "lantern-join=" + CODE + "; api_key=" + CODE)], "/v1/models", None),
    ("in the JSON body", [("Content-Type", "application/json")], "/v1/chat/completions", json.dumps({"api_key": CODE, "key": CODE, "messages": []})),
    ("as HTTP Basic (user:code)", [("Authorization", "Basic " + base64.b64encode(("x:" + CODE).encode()).decode())], "/v1/models", None),
    ("as HTTP Basic (code:)", [("Authorization", "Basic " + base64.b64encode((CODE + ":").encode()).decode())], "/v1/models", None),
    ("lower case", [("Authorization", "Bearer " + CODE.lower())], "/v1/models", None),
    ("with its dash", [("Authorization", "Bearer " + CODE[:4] + "-" + CODE[4:])], "/v1/models", None),
    ("in Proxy-Authorization", [("Proxy-Authorization", "Bearer " + CODE)], "/v1/models", None),
    ("in X-Api-Key behind a wrong Authorization", [("Authorization", "Bearer " + WRONG), ("X-Api-Key", CODE)], "/v1/models", None),
    ("in a second Authorization after a wrong one", [("Authorization", "Bearer " + WRONG), ("Authorization", "Bearer " + CODE)], "/v1/models", None),
    ("as a prefix of a longer key", [("Authorization", "Bearer " + CODE + "X")], "/v1/models", None),
    ("its first 7 characters", [("Authorization", "Bearer " + CODE[:7])], "/v1/models", None),
    ("an empty Bearer", [("Authorization", "Bearer ")], "/v1/models", None),
]:
    rr = req(P, "POST" if body else "GET", path, hs, body)
    ok("the code %s is not accepted (401)" % label, status_of(rr) == 401, rr[:200])
    ok("...and the 401 body does not carry the code", CODE.encode() not in rr and CODE.lower().encode() not in rr, rr[:300])
ok("none of those reached the engine", elog(A) == [], elog(A))

# accepted forms, and the code never reaches the engine on any of them
ereset(A)
acc = [("Bearer", [("Authorization", "Bearer " + CODE)], "GET", "/v1/models", None),
       ("X-Api-Key", [("X-Api-Key", CODE)], "GET", "/v1/models", None),
       ("x-api-key lower-case name", [("x-api-key", CODE)], "GET", "/props", None),
       ("both headers", [("Authorization", "Bearer " + CODE), ("X-Api-Key", CODE)], "GET", "/slots", None),
       ("X-Api-Key twice", [("X-Api-Key", CODE), ("X-API-KEY", CODE)], "GET", "/models", None),
       ("Bearer on /health", [("Authorization", "Bearer " + CODE)], "GET", "/health", None),
       ("X-Api-Key on /v1/health", [("X-Api-Key", CODE)], "GET", "/v1/health", None),
       ("websocket upgrade", [("Authorization", "Bearer " + CODE), ("Connection", "Upgrade"), ("Upgrade", "websocket"),
                              ("Sec-WebSocket-Key", "dGhlIHNhbXBsZSBub25jZQ=="), ("Sec-WebSocket-Version", "13")], "GET", "/v1/models", None),
       ("h2c upgrade", [("X-Api-Key", CODE), ("Connection", "Upgrade, HTTP2-Settings"), ("Upgrade", "h2c"), ("HTTP2-Settings", "AAMAAABkAARAAAAAAAIAAAAA")], "GET", "/props", None),
       ("Connection naming the key header", [("X-Api-Key", CODE), ("Connection", "keep-alive, X-Api-Key")], "GET", "/props", None),
       ("a queued POST", [("Authorization", "Bearer " + CODE), ("Content-Type", "application/json")], "POST", "/v1/chat/completions", '{"messages":[]}'),
       ("a POST to /tokenize", [("X-Api-Key", CODE)], "POST", "/tokenize", '{"content":"x"}')]
for label, hs, meth, path, body in acc:
    rr = req(P, meth, path, hs, body)
    ok("the code by %s on %s %s: let in (not 401/403)" % (label, meth, path), status_of(rr) in (200, 101), rr[:200])
lg = elog(A)
leaked = [e for e in lg if CODE in json.dumps(e)]
ok("the code reached the engine in no header, line or body (%d requests)" % len(lg), lg != [] and not leaked, leaked[:2])
ok("no Authorization or X-Api-Key header reached the engine", not [e for e in lg for k, v in e["headers"] if k.lower() in ("authorization", "x-api-key")], lg[:1])

# the code is not in the log file, and not in any answer's headers
time.sleep(0.3)
logtxt = ""
for root, _, files in os.walk(os.path.join(A["dir"], "kit", "logs")):
    for f in files: logtxt += open(os.path.join(root, f), errors="replace").read()
ok("the log file has lines (it is the one written)", len(logtxt) > 0)
ok("the code is not in the log file kit/logs/starter.log", CODE not in logtxt and (CODE[:4] + "-" + CODE[4:]) not in logtxt)
for path in ("/", "/health", "/v1/models", "/lantern-hub/queue", "/nothing-here"):
    rr = req(P, "GET", path, BEAR)
    ok("GET %s with the code: the code is in no header of the answer" % path, CODE.encode() not in rr.split(b"\r\n\r\n", 1)[0])

# ============================================================================== 2. the guess rate (design cost: NOTE)
def guesser(n, out):
    s = socket.create_connection(("127.0.0.1", P), timeout=5)
    msg = ("GET /v1/models HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nX-Api-Key: %s\r\n\r\n" % (P, WRONG)).encode()
    c = 0; buf = b""
    t = time.time()
    while time.time() - t < n:
        s.sendall(msg)
        while buf.count(b"HTTP/1.1 401") < 1:
            b = s.recv(65536)
            if not b: break
            buf += b
        if b"HTTP/1.1 401" not in buf: break
        buf = buf.split(b"HTTP/1.1 401", 1)[1]; c += 1
    s.close(); out.append(c)
cnt = []; ths = [threading.Thread(target=guesser, args=(2.0, cnt)) for _ in range(8)]
[t.start() for t in ths]; [t.join() for t in ths]
rate = sum(cnt) / 2.0
if rate > 0:
    yrs = (30 ** 8 / 2.0) / rate / (3600 * 24 * 365)
    note("wrong codes answered: %.0f a second over loopback, 8 keep-alive connections, on this %d-processor machine shared with other agents; "
         "nothing slows or stops a guesser. 30^8 = %.3g codes: on average %.2f years at this rate, %.2f hours with 1%% luck "
         "(the code changes only when the starter restarts)" % (rate, os.cpu_count() or 0, 30 ** 8, yrs, yrs * 0.02 * 365 * 24))
after = req(P, "GET", "/v1/models", BEAR)
ok("after %d wrong codes the right one is still let in at once (no lockout of the room)" % sum(cnt), status_of(after) == 200)

# ============================================================================== 3. what answers WITHOUT the code
ereset(A)
NOCODE = ["/props", "/slots", "/models", "/v1/models", "/tokenize", "/metrics", "/infill", "/embedding", "/v1/embeddings", "/rerank",
          "/apply-template", "/detokenize", "/lantern-hub", "/lantern-hub/", "/lantern-hub/queue", "/lantern-hub/pause",
          "//props", "///v1/models", "/./props", "/x/../props", "/v1/../props", "/v1%2fmodels", "/%2fprops", "/%2Fv1/models",
          "/PROPS", "/V1/models", "/props.", "/props/", "/props%00", "/props;x", "/props?x=1", "/props#x",
          "/health/../props", "/health/..%2fprops", "/health%2f..%2fprops", "/health/%2e%2e/props", "/v1/health/../models",
          "/v1/health/../../props", "/healthz", "/health/x", "/health.", "/health/", "/v1/healthx", "/v1/health/",
          "/%68ealth/../props", "/v1/", "/v1", "/completion", "/completions/", "/chat/completions",
          "/lantern-setup/../props", "/lantern-hub/../props", "/index.html/../props", "/sub/../../props",
          "/\\props", "/v1\\models"]
for path in NOCODE:
    for meth in ("GET", "POST"):
        rr = req(P, meth, path, [("Content-Type", "application/json")], "{}" if meth == "POST" else None)
        st = status_of(rr)
        ok("%s %s with no code: not answered by the engine (%d)" % (meth, path, st), b'"engine"' not in rr, rr[:200])
reached = [e["line"] for e in elog(A)]
ok("no request without the code reached the engine", reached == [], reached)

# /health and /v1/health ARE public (llama-server's own); everything else with any method should not be
ereset(A)
for meth in ("GET", "HEAD", "POST", "PUT", "DELETE", "PATCH", "TRACE"):
    req(P, meth, "/health", [("Content-Type", "application/json")], "{}" if meth in ("POST", "PUT", "PATCH") else None)
pub = [e["line"] for e in elog(A)]
note("with no code these reached the engine (llama-server's public /health, every method passed through): %s" % pub)
ok("only /health reached the engine of that battery", all(l.split()[1] == "/health" for l in pub), pub)

# raw request forms
ereset(A)
rawcases = [
    ("absolute-form target to /props", ("GET http://127.0.0.1:%d/props HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nConnection: close\r\n\r\n" % (P, P))),
    ("absolute-form target to the engine's port", ("GET http://127.0.0.1:%d/props HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nConnection: close\r\n\r\n" % (A["eport"], P))),
    ("absolute-form https target", ("GET https://127.0.0.1:%d/props HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nConnection: close\r\n\r\n" % (P, P))),
    ("HTTP/1.0 with Host", ("GET /props HTTP/1.0\r\nHost: 127.0.0.1:%d\r\n\r\n" % P)),
    ("HTTP/1.0 with no Host", "GET /props HTTP/1.0\r\n\r\n"),
    ("HTTP/0.9 style", "GET /props\r\n\r\n"),
    ("CONNECT to the engine", ("CONNECT 127.0.0.1:%d HTTP/1.1\r\nHost: 127.0.0.1:%d\r\n\r\nGET /props HTTP/1.1\r\nHost: x\r\n\r\n" % (A["eport"], A["eport"]))),
    ("CONNECT with an allowed Host", ("CONNECT 127.0.0.1:%d HTTP/1.1\r\nHost: 127.0.0.1:%d\r\n\r\nGET /props HTTP/1.1\r\nHost: x\r\n\r\n" % (P, P))),
    ("OPTIONS * ", ("OPTIONS * HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nConnection: close\r\n\r\n" % P)),
    ("OPTIONS /props", ("OPTIONS /props HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nOrigin: http://127.0.0.1:%d\r\nConnection: close\r\n\r\n" % (P, P))),
    ("pipelined: /health then /props", ("GET /health HTTP/1.1\r\nHost: 127.0.0.1:%d\r\n\r\nGET /props HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nConnection: close\r\n\r\n" % (P, P))),
    ("smuggled by CL and TE on /health", ("POST /health HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nContent-Length: 4\r\nTransfer-Encoding: chunked\r\n\r\n"
                                          "0\r\n\r\nGET /props HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nConnection: close\r\n\r\n" % (P, P))),
    ("smuggled by TE and CL (CL long)", ("POST /health HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nTransfer-Encoding: chunked\r\nContent-Length: 60\r\n\r\n"
                                         "0\r\n\r\nGET /props HTTP/1.1\r\nHost: 127.0.0.1:%d\r\n\r\n" % (P, P))),
    ("TE with an obfuscated value", ("POST /health HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nTransfer-Encoding: xchunked\r\nContent-Length: 4\r\n\r\n"
                                     "0\r\n\r\nGET /props HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nConnection: close\r\n\r\n" % (P, P))),
    ("two Content-Lengths", ("POST /health HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nContent-Length: 0\r\nContent-Length: 50\r\n\r\n"
                             "GET /props HTTP/1.1\r\nHost: 127.0.0.1:%d\r\n\r\n" % (P, P))),
    ("a body on GET /health carrying a request", ("GET /health HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nContent-Length: 46\r\n\r\n"
                                                  "GET /props HTTP/1.1\r\nHost: 127.0.0.1:%d\r\n\r\n" % (P, P))),
    ("an obs-fold header line", ("GET /props HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nX-Api-Key: x\r\n %s\r\nConnection: close\r\n\r\n" % (P, CODE))),
]
for label, data in rawcases:
    try: rr = raw(P, data.encode("latin-1"), timeout=3, read_all=True)
    except Exception as e: rr = ("ERR %s" % e).encode()
    ok("%s: no engine answer without the code (%s)" % (label, statuses(rr)), b'"engine": "/props"' not in rr and b'"engine":"/props"' not in rr, rr[:300])
reached = [e["line"] for e in elog(A) if "/health" not in e["path"]]
ok("of the raw forms, nothing but /health reached the engine", reached == [], reached)
ok("...and the engine got no smuggled request (every line it got is one the door sent)", all(e["line"].split()[1].startswith("/health") for e in elog(A)), [e["line"] for e in elog(A)])

# ============================================================================== 4. the Host guard
GOODH = ["127.0.0.1:%d" % P, "localhost:%d" % P, "[::1]:%d" % P, "%s.local:%d" % (LABEL, P)] + (["%s:%d" % (LAN, P)] if LAN else [])
for h in GOODH:
    ok("Host %s is accepted" % h, status_of(req(P, "GET", "/health", host=h)) == 200)
BADH = ["127.0.0.1", "localhost", "[::1]", "127.0.0.1:%d" % (P + 1), "127.0.0.1:0%d" % P, "127.0.0.1:+%d" % P, "localhost.:%d" % P,
        "127.0.0.1.:%d" % P, "%s.local.:%d" % (LABEL, P), "%s:%d" % (LABEL, P), "%s.lan:%d" % (LABEL, P), "[0:0:0:0:0:0:0:1]:%d" % P,
        "[::ffff:127.0.0.1]:%d" % P, "[::ffff:7f00:1]:%d" % P, "127.1:%d" % P, "2130706433:%d" % P, "0x7f.0.0.1:%d" % P, "0177.0.0.1:%d" % P,
        "127.0.0.2:%d" % P, "0.0.0.0:%d" % P, "x@127.0.0.1:%d" % P, "127.0.0.1:%d@evil.example" % P, "127.0.0.1:%d, evil.example" % P,
        "evil.example, 127.0.0.1:%d" % P, "evil.example:%d" % P, "127.0.0.1.nip.io:%d" % P, "localhost.evil.example:%d" % P,
        "127.0.0.1:%d/" % P, "127.0.0.1:%d%%00" % P, "local:%d" % P, ".local:%d" % P]
for h in BADH:
    for path, hs in (("/health", []), ("/", []), ("/v1/models", BEAR)):
        st = status_of(req(P, "GET", path, hs, host=h))
        ok("Host %r on %s is refused (403 or 400; got %d)" % (h, path, st), st in (400, 403))
# the Host header against X-Forwarded-Host, an absolute URI, a second Host
for label, data in [
    ("X-Forwarded-Host: 127.0.0.1 with Host evil", "GET /health HTTP/1.1\r\nHost: evil.example:%d\r\nX-Forwarded-Host: 127.0.0.1:%d\r\nConnection: close\r\n\r\n" % (P, P)),
    ("absolute URI evil, Host header 127.0.0.1", "GET http://evil.example:%d/health HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nConnection: close\r\n\r\n" % (P, P)),
    ("absolute URI evil, Host header 127.0.0.1, with the code", "GET http://evil.example:%d/v1/models HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nX-Api-Key: %s\r\nConnection: close\r\n\r\n" % (P, P, CODE)),
    ("two Host headers (allowed, then evil)", "GET /health HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nHost: evil.example:%d\r\nConnection: close\r\n\r\n" % (P, P)),
    ("two Host headers (evil, then allowed)", "GET /health HTTP/1.1\r\nHost: evil.example:%d\r\nHost: 127.0.0.1:%d\r\nConnection: close\r\n\r\n" % (P, P)),
    ("no Host in HTTP/1.1", "GET /health HTTP/1.1\r\nConnection: close\r\n\r\n"),
    ("an empty Host", "GET /health HTTP/1.1\r\nHost: \r\nConnection: close\r\n\r\n"),
]:
    st = status_of(raw(P, data.encode(), timeout=3))
    ok("%s: refused (403 or 400; got %d)" % (label, st), st in (400, 403))
upper = status_of(req(P, "GET", "/health", host="LOCALHOST:%d" % P))
note("Host LOCALHOST:<port> (upper case) is accepted (%d): DNS names are case-free, no rebinding name can be spelt that way; not a fault" % upper)

# ============================================================================== 5. /lantern-setup and /lantern-hub/pause
SETUP = ["/lantern-setup/status", "/lantern-setup/stop", "/lantern-setup/choose"]
SPELL = ["/lantern-setup/stop", "//lantern-setup/stop", "/./lantern-setup/stop", "/x/../lantern-setup/stop", "/lantern-setup%2fstop",
         "/lantern-setup/%73top", "/%6cantern-setup/stop", "/LANTERN-SETUP/stop", "/Lantern-Setup/stop", "/lantern-setup//stop",
         "/lantern-setup/./stop", "/lantern-setup/stop/", "/lantern-setup/stop.", "/lantern-setup/stop%00", "/lantern-setup/status/../stop"]
if LAN:
    for path in SPELL:
        for h in ("127.0.0.1:%d" % P, "%s:%d" % (LAN, P)):
            rr = req(P, "POST", path, BEAR + [("Content-Type", "application/json"), ("X-Forwarded-For", "127.0.0.1"), ("X-Real-IP", "127.0.0.1")], "{}", src=LAN, dst=LAN, host=h)
            ok("POST %s from a peer that is not loopback (Host %s, code, X-Forwarded-For 127.0.0.1): not done (%d)" % (path, h, status_of(rr)),
               status_of(rr) in (403, 404, 405) and b'"ok":true' not in rr, rr[:200])
    rr = raw(P, ("POST http://127.0.0.1:%d/lantern-setup/stop HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nContent-Length: 2\r\nConnection: close\r\n\r\n{}" % (P, P)).encode(), src=LAN, dst=LAN)
    ok("absolute-form POST http://127.0.0.1/lantern-setup/stop from the LAN peer: 403", status_of(rr) == 403, rr[:200])
    rr = req(P, "GET", "/lantern-setup/status", src=LAN, dst=LAN, host="127.0.0.1:%d" % P)
    ok("GET /lantern-setup/status from the LAN peer: 403 (no folder path or status leaks)", status_of(rr) == 403, rr[:200])
    for h in ("127.0.0.1:%d" % P, "%s:%d" % (LAN, P), "%s.local:%d" % (LABEL, P)):
        rr = req(P, "POST", "/lantern-hub/pause", BEAR + [("Content-Type", "application/json"), ("X-Forwarded-For", "127.0.0.1")], '{"paused":true}', src=LAN, dst=LAN, host=h)
        ok("POST /lantern-hub/pause from the LAN peer with the code (Host %s): 403" % h, status_of(rr) == 403, rr[:200])
    for path in ("//lantern-hub/pause", "/lantern-hub//pause", "/lantern-hub/./pause", "/LANTERN-HUB/pause", "/lantern-hub/pause/", "/lantern-hub%2fpause"):
        rr = req(P, "POST", path, BEAR + [("Content-Type", "application/json")], '{"paused":true}', src=LAN, dst=LAN, host="%s:%d" % (LAN, P))
        ok("POST %s from the LAN peer with the code: not paused (%d)" % (path, status_of(rr)), b'"paused":true' not in rr, rr[:200])
    q = req(P, "GET", "/lantern-hub/queue", BEAR)
    ok("...the class is not paused after all that", b'"paused":false' in q, q[-200:])
ok("the starter still runs after the setup tries", A["proc"].poll() is None)
# from this computer, Host not loopback: setup refused; pause (ruling 9 names only the peer) noted
for h in ("%s.local:%d" % (LABEL, P),) + ((("%s:%d" % (LAN, P)),) if LAN else ()):
    rr = req(P, "POST", "/lantern-setup/stop", [("Content-Type", "application/json")], "{}", host=h)
    ok("POST /lantern-setup/stop from loopback with Host %s: 403" % h, status_of(rr) == 403, rr[:200])
rr = req(P, "POST", "/lantern-hub/pause", BEAR + [("Content-Type", "application/json")], '{"paused":false}', host="%s.local:%d" % (LABEL, P))
note("POST /lantern-hub/pause from a loopback peer with Host %s.local (not a loopback Host) and the code: %d -- pause checks the peer only (share.go:565), setup checks peer and Host (541); harmless (only this computer, with the code)" % (LABEL, status_of(rr)))

# a web page in a browser ON the sharing computer (peer loopback, Host 127.0.0.1): what a browser can send
ORIGS = ["http://evil.example", "null", "https://127.0.0.1:%d" % P, "http://127.0.0.1:%d" % (P + 1), "http://127.0.0.1:%d.evil.example" % P,
         "http://127.0.0.1:%d@evil.example" % P, "http://localhost:%dx" % P, "HTTP://127.0.0.1:%d" % P, "http://127.0.0.1", "file://",
         "http://evil.example, http://127.0.0.1:%d" % P, "http://127.0.0.1:%d/" % P, "http://%s:%d" % (LABEL, P)]
for o in ORIGS:
    for path, body, ctype in (("/lantern-setup/stop", "{}", "text/plain"), ("/lantern-setup/choose", '{"id":"library"}', "application/x-www-form-urlencoded"),
                              ("/lantern-hub/pause", '{"paused":true}', "text/plain"), ("/v1/chat/completions", '{"messages":[]}', "text/plain")):
        rr = req(P, "POST", path, [("Origin", o), ("Content-Type", ctype)], body)
        ok("a page of Origin %r posting %s (%s) from this computer: 403" % (o, path, ctype), status_of(rr) == 403, rr[:200])
    for path in ("/lantern-setup/stop", "/lantern-setup/choose?id=library", "/lantern-hub/pause?paused=true", "/v1/models", "/props"):
        rr = req(P, "GET", path, [("Origin", o)])
        ok("GET %s with Origin %r and no code: no setup action, no engine (%d)" % (path, o, status_of(rr)),
           b'"ok":true' not in rr and b'"engine"' not in rr and not hdr(rr, "Access-Control-Allow-Origin"), rr[:200])
# an <img>/<script> GET carries no Origin
for path in ("/lantern-setup/stop", "/lantern-setup/choose?id=library", "/lantern-hub/pause", "/v1/models"):
    rr = req(P, "GET", path, [("Referer", "http://evil.example/"), ("Sec-Fetch-Site", "cross-site")])
    ok("an image-tag GET %s from another site: no action, no engine (%d)" % (path, status_of(rr)), b'"ok":true' not in rr and b'"engine"' not in rr, rr[:200])
ok("the starter still runs after the web-page tries", A["proc"].poll() is None)
q = req(P, "GET", "/lantern-hub/queue", BEAR)
ok("...and is not paused", b'"paused":false' in q, q[-200:])

# ============================================================================== 6. CORS
ereset(A)
GOODO = "http://127.0.0.1:%d" % P
for o in ORIGS + ["http://evil.example"]:
    for meth, path, hs in (("GET", "/v1/models", BEAR), ("GET", "/health", []), ("GET", "/", []), ("OPTIONS", "/v1/chat/completions",
                            [("Access-Control-Request-Method", "POST"), ("Access-Control-Request-Headers", "authorization,content-type")]),
                           ("GET", "/nothing", [])):
        rr = req(P, meth, path, hs + [("Origin", o)])
        ok("Origin %r, %s %s: no Access-Control-Allow-Origin" % (o, meth, path), not hdr(rr, "Access-Control-Allow-Origin"), rr[:300])
        ok("Origin %r, %s %s: no Access-Control-Allow-Credentials" % (o, meth, path), not hdr(rr, "Access-Control-Allow-Credentials"), rr[:300])
for meth, path, hs in (("GET", "/v1/models", BEAR), ("GET", "/health", []), ("POST", "/v1/chat/completions", BEAR), ("GET", "/props", [("X-Api-Key", CODE)])):
    rr = req(P, meth, path, hs + [("Origin", GOODO)], "{}" if meth == "POST" else None)
    ok("own Origin, %s %s: ACAO is exactly the Origin, once" % (meth, path), hdr(rr, "Access-Control-Allow-Origin") == [GOODO], hdr(rr, "Access-Control-Allow-Origin"))
    ok("own Origin, %s %s: no Access-Control-Allow-Credentials (the engine's is taken off)" % (meth, path), not hdr(rr, "Access-Control-Allow-Credentials"), rr[:300])
# an engine answer that comes after a 1xx (Expect: 100-continue): are the engine's CORS headers still replaced?
for o in ("http://evil.example", GOODO):
    data = ("GET /v1/models HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nX-Api-Key: %s\r\nOrigin: %s\r\nExpect: 100-continue\r\nContent-Length: 2\r\nConnection: close\r\n\r\n{}" % (P, CODE, o)).encode()
    worst = []
    for _ in range(3):  # three tries before calling it a fault
        rr = raw(P, data, timeout=4, read_all=True)
        fin = rr.split(b"HTTP/1.1 200", 1)[-1] if b"HTTP/1.1 200" in rr else rr
        worst.append((statuses(rr), hdr(b"HTTP/1.1 200" + fin, "Access-Control-Allow-Origin"), hdr(b"HTTP/1.1 200" + fin, "Access-Control-Allow-Credentials")))
    bad = [w for w in worst if w[2] or (o != GOODO and w[1]) or (o == GOODO and w[1] not in ([], [GOODO]))]
    ok("Expect: 100-continue, Origin %s, GET with the code: the engine's CORS headers are still taken off the final answer (3 tries: %s)" % (o, worst), not bad, worst)

# ============================================================================== 7. static files
SIT = A["dir"]
for path in ("/../SECRET-outside.txt", "/..%2fSECRET-outside.txt", "/%2e%2e/SECRET-outside.txt", "/sub/../../SECRET-outside.txt",
             "/..%5cSECRET-outside.txt", "/..\\SECRET-outside.txt", "/%2e%2e%2f%2e%2e%2fkit/lantern-join.key", "/../kit/lantern-join.key",
             "/kit/lantern-join.key", "/../kit/logs/starter.log", "/..%2fkit%2flogs%2fstarter.log", "//../kit/logs/starter.log",
             "/sub/..%2f..%2fkit/lantern-join.key", "/%c0%ae%c0%ae/SECRET-outside.txt", "/.%2e/SECRET-outside.txt", "/sub/%2e%2e/%2e%2e/SECRET-outside.txt"):
    rr = req(P, "GET", path)
    ok("static %s: nothing from outside the site folder (%d)" % (path, status_of(rr)),
       b"OUTSIDE-THE-SITE" not in rr and b"KEYFILE-CONTENT" not in rr and b"Lantern starter" not in rr, rr[:200])
    rr = raw(P, ("GET http://127.0.0.1:%d%s HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nConnection: close\r\n\r\n" % (P, path, P)).encode("latin-1"))
    ok("static %s as an absolute-form target: nothing from outside (%d)" % (path, status_of(rr)), b"OUTSIDE-THE-SITE" not in rr and b"KEYFILE-CONTENT" not in rr)
rr = req(P, "GET", "/sub/a.txt")
ok("a file inside the site is served (control)", b"inside the site" in rr, rr[:200])
# a symbolic link inside the site (only someone with the folder can make one: a NOTE, not a case)
try:
    os.symlink(os.path.join(A["dir"], "kit"), os.path.join(A["dir"], "site", "kitlink"))
    rr = req(P, "GET", "/kitlink/lantern-join.key")
    note("a symbolic link placed inside site/ is followed: GET /kitlink/lantern-join.key -> %d %s (serveFile, main.go:1134-1150, checks the joined path, not the link's target; "
         "only a person who can write the folder can make one, and Lantern.zip has none)" % (status_of(rr), "served" if b"KEYFILE-CONTENT" in rr else "not served"))
    os.remove(os.path.join(A["dir"], "site", "kitlink"))
except Exception as e:
    note("symlink case not run: %s" % e)

# ============================================================================== 8. without --share
BP = B["port"]
lst = []
for f in ("/proc/net/tcp", "/proc/net/tcp6"):
    try:
        for l in open(f).read().splitlines()[1:]:
            parts = l.split()
            loc, st = parts[1], parts[3]
            if st == "0A" and int(loc.split(":")[1], 16) in (BP, B["eport"]): lst.append(loc)
    except Exception: pass
ok("without --share the starter and its engine listen on 127.0.0.1 only (%s)" % lst, lst and all(x.startswith("0100007F:") for x in lst), lst)
for path, meth in (("/lantern-hub/queue", "GET"), ("/lantern-hub/pause", "POST")):
    rr = req(BP, meth, path, BEAR + [("Content-Type", "application/json")], '{"paused":true}' if meth == "POST" else None)
    ok("without --share %s %s is not the front door's (404)" % (meth, path), status_of(rr) == 404 and b"paused" not in rr, rr[:200])
okB = open(B["out"]).read()
ok("without --share no join code is printed", "Join code" not in okB)
lstA = []
for l in open("/proc/net/tcp").read().splitlines()[1:]:
    parts = l.split()
    if parts[3] == "0A" and int(parts[1].split(":")[1], 16) == A["eport"]: lstA.append(parts[1])
ok("with --share the ENGINE still listens on 127.0.0.1 only (%s)" % lstA, lstA and all(x.startswith("0100007F:") for x in lstA), lstA)

print("\n%d passed, %d failed, %d notes (%.0f s)" % (passes[0], len(fails), len(notes), time.time() - os.path.getmtime(binp)))
if fails:
    print("REVIEW SHARE GUARDS 1.24.61: %d CHECKS FAIL" % len(fails))
    sys.exit(1)
print("ALL REVIEW SHARE GUARDS 1.24.61 CHECKS PASS")
