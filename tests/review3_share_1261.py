#!/usr/bin/env python3
# review3_share_1261.py -- the third independent review of the front door (`tools/starter --share`, share.go, 1.24.61):
# WHAT THE MEND ADDED. By a reviewer who did not write it. Findings: tests/fixtures/review3_share_1261/FINDINGS.md.
# The acceptance test (tests/starter_share.py) and the first two reviews (review_share_queue_1261.py,
# review_share_guards_1261.py) are not repeated here.
#
# Builds the starter from tools/starter into a scratch folder, stands a stand-in llama-server behind it (it records
# every request as its head arrives and its body byte for byte; delays, streams with silent gaps, answers 100, 102 and
# 103 with its own CORS before a chunked answer with CORS trailers, and answers an Upgrade with 101), and starts
#   S1  --share --share-max-tokens 64 --share-slots 4 --share-waiting 8
#   S2  --share                         (one slot: the long waits in the queue)
#   S0  without --share                  (as before)
#   S3  --share                         (the connection cap, from this computer's LAN address)
# A peer that the connection cap counts must not be loopback: the cases that need one connect from this computer's
# own LAN address (found in /proc/net/fib_trie); without one they are skipped and said.
# The body deadlines are package variables that only a Go test can shorten: here they are the real 30 s; the 5 minute
# limit and the race at the deadline were tried in Go with shortened values (FINDINGS.md, "Go").
# No network. About two and a half minutes; timing-tolerant. Stops only what it started.
# Ends "ALL REVIEW3 SHARE 1.24.61 CHECKS PASS" (exit 0) only when every case holds, else lists the failures (exit 1).
# Usage: python3 tests/review3_share_1261.py [--keep]
import atexit, base64, gzip, json, os, random, re, shutil, signal, socket, struct, subprocess, sys, tempfile, threading, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STARTER = os.path.join(ROOT, "tools", "starter")
T0 = time.time()
fails, passes, notes = [], [0], []
lock = threading.Lock()


def ok(name, cond, info=""):
    with lock:
        if cond:
            passes[0] += 1
            if os.environ.get("REVIEW_VERBOSE"): print("pass", name, flush=True)
        else:
            fails.append(name)
            print("FAIL %s%s" % (name, ("  -- got: " + str(info)[-600:]) if info != "" else ""), flush=True)


def note(s):
    with lock:
        notes.append(s); print("NOTE " + s, flush=True)


def free_port():
    s = socket.socket(); s.bind(("0.0.0.0", 0)); p = s.getsockname()[1]; s.close(); return p


def wait_until(pred, secs, step=0.05):
    t = time.time()
    while time.time() - t < secs:
        try:
            if pred(): return True
        except Exception: pass
        time.sleep(step)
    try: return bool(pred())
    except Exception: return False


# ------------------------------------------------------------------------------------------------ the stand-in engine
ENGINE = r'''
import sys, json, time, threading, base64, http.server
port = int(sys.argv[sys.argv.index("--port") + 1])
lock = threading.Lock(); LOG = []
class H(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass
    def jsend(self, code, obj):
        b = json.dumps(obj).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json")
        o = self.headers.get("Origin")
        self.send_header("Access-Control-Allow-Origin", o or "*"); self.send_header("Access-Control-Allow-Credentials", "true")
        self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b); self.wfile.flush()
    def body(self):
        if "chunked" in (self.headers.get("Transfer-Encoding") or "").lower():
            out = b""
            while True:
                n = int(self.rfile.readline().split(b";")[0].strip() or b"0", 16)
                if n == 0:
                    while self.rfile.readline() not in (b"\r\n", b"\n", b""): pass
                    return out
                out += self.rfile.read(n); self.rfile.readline()
        n = int(self.headers.get("Content-Length", "0") or 0)
        return self.rfile.read(n) if n else b""
    def any(self):
        if self.path == "/__log":
            with lock: return self.jsend(200, {"log": LOG})
        if self.path == "/__reset":
            with lock: del LOG[:]
            return self.jsend(200, {})
        rec = {"method": self.command, "path": self.path, "headers": [[k, v] for k, v in self.headers.items()], "body": None, "t": time.time()}
        with lock: LOG.append(rec)           # recorded as the head arrives: a stalled body shows here
        b = self.body()
        rec["body"] = base64.b64encode(b).decode()
        h = self.headers
        if h.get("X-Delay-Ms"): time.sleep(int(h["X-Delay-Ms"]) / 1000.0)
        if (h.get("Upgrade") or "").lower() == "websocket":
            self.wfile.write(b"HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n\r\n"); self.wfile.flush()
            try:
                while self.connection.recv(4096): pass
            except Exception: pass
            self.close_connection = True; return
        if h.get("X-1xx"):
            o = h.get("Origin") or "*"
            w = self.wfile
            w.write(b"HTTP/1.1 100 Continue\r\n\r\n"); w.flush(); time.sleep(0.05)
            w.write(b"HTTP/1.1 102 Processing\r\nAccess-Control-Allow-Origin: http://evil.example\r\n\r\n"); w.flush(); time.sleep(0.05)
            w.write(b"HTTP/1.1 103 Early Hints\r\nLink: </x.css>; rel=preload\r\nAccess-Control-Allow-Origin: http://evil.example\r\nAccess-Control-Allow-Credentials: true\r\n\r\n"); w.flush(); time.sleep(0.05)
            w.write(("HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nAccess-Control-Allow-Origin: %s\r\nAccess-Control-Allow-Credentials: true\r\n"
                     "Access-Control-Expose-Headers: *\r\nTransfer-Encoding: chunked\r\nTrailer: Access-Control-Allow-Origin, Access-Control-Allow-Credentials, X-T\r\n\r\n" % o).encode())
            w.write(b"2\r\n{}\r\n0\r\nAccess-Control-Allow-Origin: http://evil.example\r\nAccess-Control-Allow-Credentials: true\r\nX-T: 1\r\n\r\n"); w.flush()
            self.close_connection = True; return
        if h.get("X-Stream"):
            gap = int(h["X-Stream"]) / 1000.0
            self.send_response(200); self.send_header("Content-Type", "text/event-stream"); self.send_header("Transfer-Encoding", "chunked"); self.end_headers()
            for i in range(3):
                d = ("data: {\"i\":%d}\n\n" % i).encode()
                self.wfile.write(b"%x\r\n%s\r\n" % (len(d), d)); self.wfile.flush()
                time.sleep(gap)
            d = b"data: [DONE]\n\n"
            self.wfile.write(b"%x\r\n%s\r\n0\r\n\r\n" % (len(d), d)); self.wfile.flush(); return
        self.jsend(200, {"engine": self.path, "n": len(b)})
    do_GET = do_POST = do_PUT = do_DELETE = do_PATCH = do_OPTIONS = do_HEAD = do_TRACE = do_PROPFIND = do_FOO = do_get = any
    def do_HEAD(self):
        rec = {"method": "HEAD", "path": self.path, "headers": [], "body": "", "t": time.time()}
        with lock: LOG.append(rec)
        self.send_response(200); self.send_header("Content-Length", "0"); self.end_headers()
print("Lantern: Qwen3.5-0.8B-Q4_K_M.gguf with 1000 MB memory", flush=True)
http.server.ThreadingHTTPServer.daemon_threads = True
http.server.ThreadingHTTPServer.request_queue_size = 512
http.server.ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
'''
FAKE_INHIBIT = "#!%s\nimport time\ntime.sleep(900)\n"

GO = shutil.which("go") or ("/usr/local/go/bin/go" if os.path.exists("/usr/local/go/bin/go") else None)
if not GO:
    print("REVIEW3 SHARE SKIPPED: no Go here"); sys.exit(0)
tmp = tempfile.mkdtemp(prefix="review3-share-")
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
    for d in os.listdir("/proc"):  # the stand-in engines the starters started: found by their path in our folder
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
    for sub in ("site", "kit/engine/linux", "kit/models", "kit/logs", "fake"):
        os.makedirs(os.path.join(d, sub))
    open(os.path.join(site, "index.html"), "w").write("<!doctype html><title>Lantern</title>stand-in page")
    eng = os.path.join(kit, "engine", "linux", "llama-server"); open(eng, "w").write("#!/bin/sh\nexit 1\n"); os.chmod(eng, 0o755)
    open(os.path.join(kit, "models", "Qwen3.5-0.8B-Q4_K_M.gguf"), "wb").write(b"GGUF" + b"\0" * 64)
    open(os.path.join(kit, "standin.py"), "w").write(ENGINE)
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
    return {"name": name, "dir": d, "port": port, "eport": eport, "proc": p, "out": os.path.join(tmp, name + ".out")}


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


# ------------------------------------------------------------------------------------------------------ raw HTTP
def conn(port, src="127.0.0.1", dst="127.0.0.1", timeout=5):
    s = socket.create_connection((dst, port), timeout=timeout, source_address=(src, 0))
    return s


def rst(s):
    try:
        s.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, struct.pack("ii", 1, 0))
    except Exception: pass
    try: s.close()
    except Exception: pass


def head(S, method, path, hs=(), n=None, code=True, keep=False):
    h = ["%s %s HTTP/1.1" % (method, path), "Host: 127.0.0.1:%d" % S["port"]]
    if code: h.append("Authorization: Bearer " + S["code"])
    for k, v in hs: h.append("%s: %s" % (k, v))
    if n is not None: h.append("Content-Length: %d" % n)
    if not keep: h.append("Connection: close")
    return ("\r\n".join(h) + "\r\n\r\n").encode("latin-1")


def read_resp(s, timeout=8, until_close=False):
    """Reads one response (or everything until close). Returns bytes; b'' when closed at once."""
    s.settimeout(timeout); got = b""; t = time.time()
    while time.time() - t < timeout:
        try: b = s.recv(65536)
        except socket.timeout: break
        except (ConnectionResetError, OSError): break
        if not b: break
        got += b
        if until_close: continue
        if b"\r\n\r\n" in got:
            heads = got.split(b"\r\n\r\n")
            # skip 1xx heads
            idx, rest = 0, got
            while rest.startswith(b"HTTP/1.1 1") and b"\r\n\r\n" in rest and not rest.startswith(b"HTTP/1.1 101"):
                rest = rest.split(b"\r\n\r\n", 1)[1]
            if b"\r\n\r\n" not in rest: continue
            hd, body = rest.split(b"\r\n\r\n", 1)
            m = re.search(rb"(?im)^content-length:\s*(\d+)", hd)
            if m and len(body) >= int(m.group(1)): break
            if re.search(rb"(?im)^transfer-encoding:\s*chunked", hd) and (body.endswith(b"0\r\n\r\n") or re.search(rb"\r\n0\r\n.*\r\n\r\n$", body, re.S)): break
            if not m and not re.search(rb"(?im)^transfer-encoding", hd) and hd.split(b" ")[1][:3] in (b"204", b"304"): break
    return got


def status_of(resp):
    m = [int(x) for x in re.findall(rb"(?m)^HTTP/1\.[01] (\d{3})", resp)]
    final = [x for x in m if x >= 200 or x == 101]
    return final[0] if final else 0


def req(S, method, path, hs=(), body=None, src="127.0.0.1", code=True, timeout=8):
    try:
        s = conn(S["port"], src=src, timeout=timeout)
        b = body if isinstance(body, bytes) else (body.encode() if body is not None else None)
        s.sendall(head(S, method, path, hs, None if b is None else len(b), code) + (b or b""))
        r = read_resp(s, timeout)
        s.close(); return r
    except Exception as e:
        return ("ERR %s" % e).encode()


def elog(S):
    try:
        s = socket.create_connection(("127.0.0.1", S["eport"]), timeout=5)
        s.sendall(b"GET /__log HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n")
        r = read_resp(s, 5, until_close=True); s.close()
        return json.loads(r.split(b"\r\n\r\n", 1)[1].decode())["log"]
    except Exception:
        return []


def ereset(S):
    try:
        s = socket.create_connection(("127.0.0.1", S["eport"]), timeout=5)
        s.sendall(b"GET /__reset HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n"); read_resp(s, 5); s.close()
    except Exception: pass


def heads_of(resp):
    """Every response head in a raw answer (1xx and final), as lists of (name, value)."""
    out = []
    for m in re.finditer(rb"(?s)HTTP/1\.[01] (\d{3})[^\r\n]*\r\n(.*?)\r\n\r\n", resp):
        hs = [tuple(x.split(":", 1)) for x in m.group(2).decode("latin-1").split("\r\n") if ":" in x]
        out.append((int(m.group(1)), [(k.strip().lower(), v.strip()) for k, v in hs]))
    return out


def held_open(s, secs):
    """True if the socket is still open (nothing read, not closed) after secs."""
    s.settimeout(secs)
    try:
        b = s.recv(1)
        return False if b == b"" else "data"
    except socket.timeout:
        return True
    except OSError:
        return False


# ------------------------------------------------------------------------------------------------------ start
S1 = start("S1", ["--share", "--share-max-tokens", "64", "--share-slots", "4", "--share-waiting", "8"])
S2 = start("S2", ["--share"])
S0 = start("S0", [])
S3 = start("S3", ["--share"])
for S in (S1, S2, S0, S3):
    S["code"] = ""
for S in (S1, S2, S0, S3):
    ready = wait_until(lambda: status_of(req(S, "GET", "/health", code=False)) == 200, 30)
    ok("%s answers /health through the stand-in" % S["name"], ready, open(S["out"]).read()[-600:])
for S in (S1, S2, S3):
    m = re.search(r"Join code: ([A-Z0-9]{4})-([A-Z0-9]{4})", open(S["out"]).read())
    S["code"] = (m.group(1) + m.group(2)) if m else "AAAAAAAA"
print("S1 :%d  S2 :%d  S0 :%d  LAN peer %s" % (S1["port"], S2["port"], S0["port"], LAN), flush=True)
if not LAN:
    note("no LAN address on this computer: the connection-cap cases (they need a peer that is not loopback) are skipped")


# ============================================================================== long cases, started first, in threads
long_threads = []


def bg(f):
    t = threading.Thread(target=f, daemon=True); t.start(); long_threads.append(t)


def L_idle():
    """A kept-alive connection with nothing more to say is closed after the idle timeout (about 30 s); one that never
    sends a byte by the header timeout (30 s)."""
    s = conn(S1["port"], src=LAN or "127.0.0.1", timeout=5)
    s.sendall(head(S1, "GET", "/health", code=False, keep=True))
    first = read_resp(s, 5)
    t = time.time()
    s2 = conn(S1["port"], src=LAN or "127.0.0.1", timeout=5)
    closed1 = held_open(s, 50); el1 = time.time() - t
    closed2 = held_open(s2, max(1, 50 - (time.time() - t))); el2 = time.time() - t
    ok("idle: a kept-alive connection is closed by the idle timeout (25-45 s)", status_of(first) == 200 and closed1 is False and 25 <= el1 <= 45, (closed1, el1))
    ok("idle: a connection that sends nothing is closed (by 45 s)", closed2 is False and el2 <= 46, (closed2, el2))
    s.close(); s2.close()


def L_queue_wait():
    """S2 (one slot): device A holds the slot 40 s; device B (the LAN peer) waits 40 s in silence, then gets a stream
    with a 35 s silent gap. Neither the idle timeout nor the body deadline may cut it."""
    a = conn(S2["port"], src="127.0.0.31", timeout=5)
    a.sendall(head(S2, "POST", "/v1/chat/completions", [("X-Delay-Ms", "40000")], 2) + b"{}")
    time.sleep(1.0)
    b = conn(S2["port"], src=LAN or "127.0.0.32", timeout=5)
    b.sendall(head(S2, "POST", "/v1/chat/completions", [("X-Stream", "35000")], 2) + b"{}")
    t = time.time()
    rb = read_resp(b, 130, until_close=True); el = time.time() - t
    ra = read_resp(a, 10)
    ok("queue: an ask that waited ~40 s in silence, then streamed with a 35 s silent gap, comes whole",
       status_of(rb) == 200 and b"[DONE]" in rb and rb.count(b"data: {") == 3 and el > 60, (el, rb[-300:]))
    ok("queue: the ask that held the slot 40 s was answered", status_of(ra) == 200, ra[:200])
    a.close(); b.close()


def L_stall_queued():
    """A queued ask whose body stops: 408 between 28 and 40 s after its last byte, Connection: close, its place back."""
    dev = LAN or "127.0.0.41"
    s = conn(S1["port"], src=dev, timeout=5)
    s.sendall(head(S1, "POST", "/v1/chat/completions", n=100, keep=True) + b'{"messages":[')
    t = time.time()
    r = read_resp(s, 50); el = time.time() - t
    ok("deadline: a stalled body gets 408 30 s after its last piece", status_of(r) == 408 and 27 <= el <= 42, (el, r[:200]))
    ok("deadline: the 408 says Connection: close", bool(re.search(rb"(?im)^connection:\s*close", r)), r[:300])
    # keep-alive reuse after the 408: the connection must be closed, nothing more answered on it
    try:
        s.sendall(head(S1, "POST", "/v1/chat/completions", n=2, keep=True) + b"{}")
        r2 = read_resp(s, 3)
    except OSError:
        r2 = b""
    ok("deadline: nothing more is read on a connection after its 408", status_of(r2) == 0, r2[:200])
    s.close()
    r3 = req(S1, "POST", "/v1/chat/completions", body="{}", src=dev)
    ok("deadline: the device asks again at once and is answered", status_of(r3) == 200, r3[:200])


def L_trickle():
    """A body that keeps coming, a piece every 20 s (three pieces, 60 s), is not cut: 30 s is from the last piece."""
    s = conn(S1["port"], src="127.0.0.42", timeout=5)
    body = b'{"x":"abc"}'
    s.sendall(head(S1, "POST", "/v1/chat/completions", n=len(body)) + body[:3])
    for piece in (body[3:6], body[6:9], body[9:]):
        time.sleep(20)
        try: s.sendall(piece)
        except OSError: break
    r = read_resp(s, 15)
    ok("deadline: a body arriving a piece every 20 s for 60 s is answered", status_of(r) == 200, r[:200])
    s.close()


def L_stall_other():
    """A body stalled on a path that is not queued (with the code), and on any API path without the code."""
    cases = [
        ("POST /tokenize with the code", S1, head(S1, "POST", "/tokenize", n=100, keep=True) + b'{"content":"', "127.0.0.51"),
        ("POST /v1/embeddings with the code", S1, head(S1, "POST", "/v1/embeddings", n=100, keep=True) + b'{"input":"', "127.0.0.52"),
        ("POST /v1/models WITHOUT the code", S1, head(S1, "POST", "/v1/models", n=100, code=False, keep=True) + b'{"x', "127.0.0.53"),
        ("POST /v1/models WITHOUT the code, Connection: close", S1, head(S1, "POST", "/v1/models", n=100, code=False) + b'{"x', "127.0.0.55"),
        ("POST /v1/chat/completions WITHOUT the code", S1, head(S1, "POST", "/v1/chat/completions", n=1000, code=False, keep=True) + b'{"x', "127.0.0.54"),
    ]
    socks = []
    for name, S, data, src in cases:
        s = conn(S["port"], src=src, timeout=5); s.sendall(data); socks.append((name, s))
    time.sleep(45)
    for name, s in socks:
        s.settimeout(0.5)
        try:
            b = s.recv(4096)
            state = "closed" if b == b"" else "answered %d" % status_of(b)
        except socket.timeout:
            state = "HELD OPEN, no answer"
        except OSError:
            state = "closed"
        ok("deadline: a body stalled 45 s on %s is not held for ever (408, 401 or closed)" % name, state != "HELD OPEN, no answer", state)
        s.close()


def L_noshare():
    """Without --share: listens on 127.0.0.1 only, and a kept-alive idle connection is not closed (as before)."""
    if LAN:
        try:
            s = socket.create_connection((LAN, S0["port"]), timeout=2); s.close(); reach = True
        except OSError:
            reach = False
        ok("no --share: not reachable on the LAN address", not reach)
    s = conn(S0["port"], timeout=5)
    s.sendall(head(S0, "GET", "/health", code=False, keep=True))
    r = read_resp(s, 5)
    st = held_open(s, 38)
    ok("no --share: a kept-alive idle connection is still open after 38 s (no idle timeout, as before)", status_of(r) == 200 and st is True, st)
    s.close()


bg(L_idle); bg(L_queue_wait); bg(L_stall_queued); bg(L_trickle); bg(L_stall_other); bg(L_noshare)
time.sleep(1.5)


# ============================================================================== 1. the connection cap (quick cases)
def hold(S, src, n):
    out = []
    for i in range(n):
        s = conn(S["port"], src=src, timeout=5)
        s.sendall(head(S, "GET", "/health", code=False, keep=True))
        r = read_resp(s, 5)
        out.append((s, status_of(r)))
    return out


def refused(S, src):
    """A connection from src is closed as it comes: no answer to a request on it."""
    try:
        s = conn(S["port"], src=src, timeout=5)
    except OSError:
        return True
    try:
        s.sendall(head(S, "GET", "/health", code=False))
        r = read_resp(s, 3)
    except OSError:
        r = b""
    s.close()
    return status_of(r) == 0


if LAN:
    P = S3  # S3: a --share starter for these cases alone
    # the cap is exact: 32 held, the next one closed, one let go lets one in
    def exact(tag):
        base = 0
        hs = hold(P, LAN, 32)
        good = all(st == 200 for _, st in hs)
        over = refused(P, LAN)
        hs[0][0].close(); time.sleep(0.3)
        again = not refused(P, LAN)
        for s, _ in hs: s.close()
        ok("cap %s: %d held answered, the next closed as it came, one closed lets one in" % (tag, 32 - base), good and over and again, (good, over, again, base))
        return base
    exact("before the storm")
    # loopback is not counted
    lo = hold(P, "127.0.0.61", 40)
    ok("cap: this computer's own connections (40 from loopback) are not counted", all(st == 200 for _, st in lo))
    for s, _ in lo: s.close()

    # 2,000 connect-and-drops from the one address, in every state, 16 at a time
    kinds = [0] * 9
    def drop(i):
        k = i % 9; kinds[k] += 1
        try:
            s = conn(P["port"], src=LAN, timeout=3)
        except OSError:
            return
        try:
            if k == 0: s.close()
            elif k == 1: rst(s)
            elif k == 2: s.sendall(b"GET /health HTTP/1.1\r\nHo"); rst(s)
            elif k == 3:  # half-open: a whole ask, our side shut for writing, then read to the end
                s.sendall(head(P, "POST", "/v1/models", n=2) + b"{}"); s.shutdown(socket.SHUT_WR); read_resp(s, 3, until_close=True); s.close()
            elif k == 4: s.sendall(head(P, "POST", "/v1/chat/completions", n=100) + b'{"mess'); rst(s)
            elif k == 5:  # an ask answered as a stream, cut after its first piece
                s.sendall(head(P, "POST", "/tokenize", [("X-Stream", "30")], n=2) + b"{}"); s.settimeout(2); s.recv(64); rst(s)
            elif k == 6:  # an upgrade (the proxy hijacks), then closed
                s.sendall(head(P, "GET", "/v1/models", [("Connection", "Upgrade"), ("Upgrade", "websocket")])); s.settimeout(2); s.recv(256); s.close()
            elif k == 7: s.sendall(head(P, "GET", "/v1/models", code=False)); s.settimeout(2); s.recv(64); rst(s)
            else: s.sendall(head(P, "GET", "/health", code=False, keep=True)); rst(s)
        except OSError:
            try: s.close()
            except Exception: pass
    t = time.time()
    idx = list(range(2000)); random.Random(7).shuffle(idx)
    it = iter(idx); il = threading.Lock()
    def worker():
        while True:
            with il:
                i = next(it, None)
            if i is None: return
            drop(i)
    ws = [threading.Thread(target=worker) for _ in range(16)]
    for w in ws: w.start()
    for w in ws: w.join()
    print("storm: 2000 connect-and-drops in %.1f s, kinds %s" % (time.time() - t, kinds), flush=True)
    time.sleep(1.0)
    exact("after 2,000 connect-and-drops")
    r = req(P, "GET", "/health", code=False, src=LAN)
    ok("cap: an honest ask from the same address after the storm is answered", status_of(r) == 200, r[:200])


# ============================================================================== 3. the token cap: what reached the engine
B = {}
base = '"messages":[{"role":"user","content":"hi"}]'
def body(name, b): B[name] = b if isinstance(b, bytes) else b.encode("utf-8")
body("plain_big", '{%s,"max_tokens":99999}' % base)
body("max_completion_tokens", '{%s,"max_completion_tokens":99999}' % base)
body("max_completion_tokens_and_max_tokens", '{%s,"max_tokens":10,"max_completion_tokens":99999}' % base)
body("escaped_max_completion_tokens", '{%s,"max_\\u0063ompletion_tokens":99999}' % base)
body("n_predict_null_then_mct", '{%s,"n_predict":null,"max_completion_tokens":99999}' % base)
body("dup_big_last", '{%s,"max_tokens":5,"max_tokens":99999}' % base)
body("dup_big_first", '{%s,"max_tokens":99999,"max_tokens":5}' % base)
body("dup_n_predict", '{%s,"n_predict":5,"n_predict":99999}' % base)
body("float_in", '{%s,"max_tokens":63.9}' % base)
body("float_over", '{%s,"max_tokens":64.5}' % base)
body("exponent", '{%s,"max_tokens":6.4e1}' % base)
body("exponent_big", '{%s,"max_tokens":1e9}' % base)
body("string", '{%s,"max_tokens":"99999"}' % base)
body("null", '{%s,"max_tokens":null}' % base)
body("negative", '{%s,"max_tokens":-1}' % base)
body("huge", '{%s,"max_tokens":1e400}' % base)
body("wraps_int32", '{%s,"n_predict":4294967296}' % base)
body("upper_case", '{%s,"MAX_TOKENS":99999}' % base)
body("escaped_key", '{%s,"\\u006dax_tokens":99999}' % base)
body("nested", '{%s,"x":{"max_tokens":99999},"max_tokens":3}' % base)
body("trailing_garbage", '{%s,"max_tokens":99999} x' % base)
body("trailing_nul", b'{' + base.encode() + b',"max_tokens":99999}\x00')
body("trailing_nul_garbage", b'{' + base.encode() + b',"max_tokens":99999}\x00{"junk')
body("deep_array_10001", '{%s,"max_tokens":99999,"x":%s%s}' % (base, "[" * 10001, "]" * 10001))
body("deep_object_10001", '{%s,"max_tokens":99999,"x":%s1%s}' % (base, '{"a":' * 10001, "}" * 10001))
body("bom", b'\xef\xbb\xbf{' + base.encode() + b',"max_tokens":99999}')
body("bom_twice", b'\xef\xbb\xbf\xef\xbb\xbf{' + base.encode() + b',"max_tokens":99999}')
body("utf16le_bom", b"\xff\xfe" + ('{%s,"max_tokens":99999}' % base).encode("utf-16-le"))
body("utf32le_bom", b"\xff\xfe\x00\x00" + ('{%s,"max_tokens":99999}' % base).encode("utf-32-le"))
body("comment", '{%s,/*c*/"max_tokens":99999}' % base)
body("nan", '{%s,"max_tokens":NaN}' % base)
body("infinity", '{%s,"max_tokens":Infinity}' % base)
body("top_array", '[{%s,"max_tokens":99999}]' % base)
body("n_predict_in_mt_big", '{%s,"n_predict":5,"max_tokens":99999}' % base)
# What llama-server b11435 (kit/setup-kit.ps1's build) reads from each body AS SENT, where the front door passes it
# unchanged. Read with nlohmann::json 3.12.0, the copy b11435 vendors, compiled here, and its n_predict field (server-
# schema.cpp: n_predict, then the aliases max_completion_tokens, max_tokens; a null skipped): None = refused.
ENGINE_READS_UNCHANGED = {"trailing_nul": 99999, "trailing_nul_garbage": 99999, "deep_array_10001": 99999,
                          "deep_object_10001": 99999, "bom_twice": None, "utf16le_bom": None, "utf32le_bom": None,
                          "comment": None, "nan": None, "infinity": None, "top_array": None, "trailing_garbage": None}


def effective(obj):
    for k in ("n_predict", "max_completion_tokens", "max_tokens"):  # llama-server's order (server-schema.cpp)
        if k in obj and obj[k] is not None:
            return obj[k]
    return "none"


ereset(S1)
for name, b in B.items():
    hs = [("Content-Type", "application/json"), ("X-Case", name)]
    r = req(S1, "POST", "/v1/chat/completions", hs, b, src="127.0.1.%d" % (len(B) % 200 + 2))
    if status_of(r) == 429:
        time.sleep(0.3); r = req(S1, "POST", "/v1/chat/completions", hs, b, src="127.0.2.2")
    got = [e for e in elog(S1) if any(k == "X-Case" and v == name for k, v in e["headers"])]
    if not got:
        ok("cap %s: reached the engine (or was refused)" % name, status_of(r) in (400, 413, 415), r[:200]); continue
    e = got[-1]
    sent = base64.b64decode(e["body"])
    cl = [v for k, v in e["headers"] if k.lower() == "content-length"]
    te = [v for k, v in e["headers"] if k.lower() == "transfer-encoding"]
    ok("cap %s: Content-Length equals the body the engine got" % name, cl == [str(len(sent))] and not te, (cl, te, len(sent)))
    if sent == b:
        reads = ENGINE_READS_UNCHANGED.get(name, "unknown")
        ok("cap %s: passed unchanged, and llama-server would not read more than 64 tokens from it" % name,
           reads is None or (isinstance(reads, int) and reads <= 64), "llama-server b11435 reads max %s" % reads)
    else:
        try:
            obj = json.loads(sent.decode("utf-8"))
            v = effective(obj)
            good = v == "none" or not isinstance(v, (int, float)) or isinstance(v, bool) or (0 <= v <= 64)
            ok("cap %s: llama-server's field order reads at most 64 from the capped body" % name, good and v != "none" and isinstance(v, (int, float)),
               "reads %r from %s" % (v, sent[-120:]))
        except Exception as ex:
            ok("cap %s: the rewritten body is JSON" % name, False, ex)

# a chunked ask (no Content-Length from the phone) gets one after the rewrite
s = conn(S1["port"], src="127.0.3.3")
s.sendall(head(S1, "POST", "/v1/chat/completions", [("Transfer-Encoding", "chunked"), ("X-Case", "chunked")]) + b"5\r\n{\"a\":\r\n2\r\n1}\r\n0\r\n\r\n")
r = read_resp(s); s.close()
e = [e for e in elog(S1) if any(k == "X-Case" and v == "chunked" for k, v in e["headers"])]
ok("cap: a chunked ask reaches the engine with a Content-Length, no Transfer-Encoding",
   bool(e) and [v for k, v in e[-1]["headers"] if k.lower() == "content-length"] == [str(len(base64.b64decode(e[-1]["body"])))]
   and not [1 for k, v in e[-1]["headers"] if k.lower() == "transfer-encoding"], e[-1]["headers"] if e else r[:200])
# a malformed chunked body on a queued path: refused (400), never a 200 with nothing in it
s = conn(S1["port"], src="127.0.3.4")
s.sendall(head(S1, "POST", "/v1/chat/completions", [("Transfer-Encoding", "chunked")]) + b"zz\r\n{}\r\n0\r\n\r\n")
r = read_resp(s); s.close()
ok("body: a malformed chunked body on a queued path gets a 4xx, not an empty 200", 400 <= status_of(r) < 500, r[:200])
# gzip: what the engine gets (b11435 has no zlib in its HTTP library's build: it answers 415; a build with zlib would
# read it uncapped)
gz = gzip.compress(('{%s,"max_tokens":99999}' % base).encode())
r = req(S1, "POST", "/v1/chat/completions", [("Content-Encoding", "gzip"), ("X-Case", "gzip")], gz, src="127.0.3.5")
e = [e for e in elog(S1) if any(k == "X-Case" and v == "gzip" for k, v in e["headers"])]
if e and base64.b64decode(e[-1]["body"]) == gz:
    note("cap: a gzip body (Content-Encoding: gzip) passes uncapped, byte for byte, header kept; llama-server b11435 "
         "answers it 415 (cpp-httplib built without CPPHTTPLIB_ZLIB_SUPPORT), so not a bypass with the kit's engine")
# text/plain is capped the same (llama-server does not look at Content-Type)
r = req(S1, "POST", "/v1/chat/completions", [("Content-Type", "text/plain"), ("X-Case", "textplain")], '{"max_tokens":99999}', src="127.0.3.6")
e = [e for e in elog(S1) if any(k == "X-Case" and v == "textplain" for k, v in e["headers"])]
ok("cap: a text/plain body is capped too", bool(e) and json.loads(base64.b64decode(e[-1]["body"]))["max_tokens"] == 64, e[-1]["body"] if e else r[:200])


# ============================================================================== 4. 1xx and /health
OWN = "http://127.0.0.1:%d" % S1["port"]
for origin in (OWN, "http://evil.example"):
    r = req(S1, "GET", "/v1/models", [("Origin", origin), ("X-1xx", "1")], src="127.0.4.1")
    hs = heads_of(r)
    sts = [st for st, _ in hs]
    allacao = [(st, v) for st, h in hs for k, v in h if k == "access-control-allow-origin"]
    acac = [(st, v) for st, h in hs for k, v in h if k == "access-control-allow-credentials"]
    tag = "own Origin" if origin == OWN else "foreign Origin"
    ok("1xx (%s): 100, 102, 103 then 200 reach the phone" % tag, 200 in sts and any(100 <= x < 200 for x in sts), sts)
    ok("1xx (%s): no Access-Control-Allow-Credentials on any head" % tag, not acac, acac)
    if origin == OWN:
        ok("1xx (own Origin): every head's Allow-Origin is the own Origin, once", all(v == OWN for _, v in allacao) and
           [v for st, v in allacao if st == 200] == [OWN], allacao)
        final = [h for st, h in hs if st == 200][0] if 200 in sts else []
        ok("1xx (own Origin): the final answer still says Vary: Origin", any(k == "vary" and "origin" in v.lower() for k, v in final), final)
    else:
        ok("1xx (foreign Origin): no Allow-Origin on any head", not allacao, allacao)
    body_part = r.split(b"\r\n\r\n200", 1)[-1]
    tail = r[r.rfind(b"\r\n0\r\n"):] if b"\r\n0\r\n" in r else b""
    if b"evil.example" in tail or b"Credentials" in tail:
        note("1xx (%s): the engine's TRAILERS pass as they came (%s); browsers do not apply trailers to CORS, so this is "
             "not a hole today" % (tag, tail.strip().decode("latin-1", "replace").replace("\r\n", " | ")))

ereset(S1)
METHODS = ["GET", "HEAD", "POST", "PUT", "DELETE", "PATCH", "OPTIONS", "TRACE", "PROPFIND", "FOO", "get"]
for p in ("/health", "/v1/health"):
    for m in METHODS:
        for code in (False, True):
            ereset(S1)
            b = "{}" if m in ("POST", "PUT", "PATCH") else None
            r = req(S1, m, p, [("X-Case", "h")], b, code=code, src="127.0.4.2")
            reached = bool([e for e in elog(S1) if e["path"] == p])
            st = status_of(r)
            if m == "OPTIONS":
                want = (not reached) and st in (200, 204)
            elif not code:
                want = reached and st == 200 if m in ("GET", "HEAD") else (not reached and st == 401)
            else:
                want = reached and st == 200
            ok("health: %s %s %s the code -> %s" % (m, p, "with" if code else "without", "engine" if want and reached else st), want, (st, reached))


# ============================================================================== wait for the long cases
for t in long_threads:
    t.join(200)
ok("the starters did not crash", all(S["proc"].poll() is None for S in (S1, S2, S0, S3)),
   [open(S["out"]).read()[-400:] for S in (S1, S2, S0, S3) if S["proc"].poll() is not None])
for S in (S1, S2, S3):
    out = open(S["out"]).read()
    ok("%s: no panic in the starter's output" % S["name"], "panic" not in out and "DATA RACE" not in out, out[-500:])

print("\n%d checks: %d pass, %d fail; %d notes; %.0f s" % (passes[0] + len(fails), passes[0], len(fails), len(notes), time.time() - T0))
if fails:
    print("FAILED:")
    for f in fails: print("  - " + f)
    sys.exit(1)
print("ALL REVIEW3 SHARE 1.24.61 CHECKS PASS")
