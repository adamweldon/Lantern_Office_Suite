#!/usr/bin/env python3
# review_share_queue_1261.py -- an independent review of the front door's QUEUE and PROXY (`tools/starter --share`,
# tools/starter/share.go, 1.24.61), by a reviewer who did not write it. Findings: tests/fixtures/review_share_queue_1261/
# FINDINGS.md. The acceptance test is tests/starter_share.py; its cases are not repeated here.
#
# Builds the starter from tools/starter into a scratch folder, stands its own stand-in llama-server behind it (gates
# an answer until released, answers 500 / 503, drops the connection, cuts a body or a stream short, hangs, streams a
# long answer, records every body and its Content-Length and whether the front door cancelled it), and starts
#   S1  --share --share-max-tokens 64                          (one slot, one waiting a device)
#   S2  --share --share-slots 3 --share-waiting 2
# Devices are peer addresses 127.0.x.y (ruling 2). No network. About three minutes; stops only what it started.
# Ends "ALL REVIEW SHARE QUEUE 1.24.61 CHECKS PASS" (exit 0) only when every case holds, else lists the failures
# (exit 1). Usage: python3 tests/review_share_queue_1261.py [--keep]
import atexit, json, os, random, re, select, shutil, signal, socket, subprocess, sys, tempfile, threading, time
import http.client

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STARTER = os.path.join(ROOT, "tools", "starter")
T0 = time.time()
fails, passes = [], [0]
lock = threading.Lock()


def ok(name, cond, info=""):
    with lock:
        if cond:
            passes[0] += 1
        else:
            fails.append(name)
            print("FAIL %s%s" % (name, ("  -- got: " + str(info)[-700:]) if info != "" else ""), flush=True)


def note(s):
    print("NOTE " + s, flush=True)


def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


def wait_until(pred, secs, step=0.05):
    t = time.time()
    while time.time() - t < secs:
        try:
            if pred(): return True
        except Exception:
            pass
        time.sleep(step)
    try: return bool(pred())
    except Exception: return False


# ------------------------------------------------------------------------------------------------ the stand-in engine
ENGINE = r'''
import sys, json, time, threading, select, socket, http.server
port = int(sys.argv[sys.argv.index("--port") + 1])
QP = ("/v1/chat/completions", "/chat/completions", "/v1/completions", "/completions", "/completion")
lock = threading.Lock(); LOG = []; ACTIVE = []; GATES = {}; MAXC = [0]
def gone(sock):
    try:
        r, _, _ = select.select([sock], [], [], 0)
        return bool(r) and sock.recv(1, socket.MSG_PEEK) == b""
    except Exception:
        return True
class H(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass
    def send(self, code, obj, ctype="application/json"):
        b = obj if isinstance(obj, bytes) else json.dumps(obj).encode()
        self.send_response(code); self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(b)))
        self.end_headers(); self.wfile.write(b)
    def body(self):
        if self.headers.get("Transfer-Encoding", "").lower() == "chunked":
            out = b""
            while True:
                n = int(self.rfile.readline().strip().split(b";")[0], 16)
                if n == 0: self.rfile.readline(); return out
                out += self.rfile.read(n); self.rfile.readline()
        return self.rfile.read(int(self.headers.get("Content-Length", "0") or 0))
    def do_GET(self):
        p = self.path.split("?")[0]
        if p == "/__log":
            with lock: return self.send(200, {"log": LOG, "active": list(ACTIVE), "max": MAXC[0]})
        if p in ("/health", "/v1/health"): return self.send(200, {"status": "ok"})
        return self.send(404, {"error": {"code": 404}})
    def do_POST(self):
        p = self.path.split("?")[0]
        raw = self.body()
        if p == "/__release":
            j = json.loads(raw)
            with lock:
                for k in (list(GATES) if j.get("all") else [j.get("id")]):
                    if k in GATES: GATES[k].set()
            return self.send(200, {"ok": True})
        if p == "/__reset":
            with lock:
                del LOG[:]; MAXC[0] = 0
                for e in GATES.values(): e.set()
            return self.send(200, {"ok": True})
        if p not in QP: return self.send(200, {"standin": p})
        try: j = json.loads(raw.decode("utf-8"))
        except Exception: j = None
        j = j if isinstance(j, dict) else {}
        rid = str(j.get("x_id", "anon")); mode = j.get("x_mode", "ok")
        r = {"id": rid, "mode": mode, "cl": self.headers.get("Content-Length"), "te": self.headers.get("Transfer-Encoding"),
             "len": len(raw), "raw": raw[:4000].decode("utf-8", "replace"), "rawhex": raw[:16].hex(), "t0": time.time(), "cancelled": False}
        if len(raw) > 4000:
            r["tail"] = raw[-200:].decode("utf-8", "replace")
            try: r["parsed_keys"] = {k: (v if k in ("max_tokens", "n_predict") else type(v).__name__) for k, v in j.items()}
            except Exception: pass
        ev = threading.Event()
        with lock:
            LOG.append(r); ACTIVE.append(rid); MAXC[0] = max(MAXC[0], len(ACTIVE)); GATES[rid] = ev
        try:
            if mode in ("gate", "hang"):
                while not ev.is_set():
                    if gone(self.connection):
                        r["cancelled"] = True; return
                    ev.wait(0.05)
                if mode == "hang": return
                self.send(200, {"x_id": rid, "choices": [{"message": {"content": "answer " + rid}}]})
            elif mode == "500": self.send(500, {"error": {"code": 500, "message": "engine broke"}})
            elif mode == "503": self.send(503, {"error": {"code": 503, "message": "Loading model"}})
            elif mode == "reset":
                self.close_connection = True
                try: self.connection.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, b"\x01\x00\x00\x00\x00\x00\x00\x00")
                except Exception: pass
                self.connection.close()
            elif mode == "cut":
                self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", "1000")
                self.end_headers(); self.wfile.write(b'{"x_id":"' + rid.encode()); self.wfile.flush()
                self.close_connection = True; self.connection.shutdown(socket.SHUT_RDWR)
            elif mode in ("stream", "cutstream"):
                n = int(j.get("x_chunks", 5)); size = int(j.get("x_size", 20))
                self.send_response(200); self.send_header("Content-Type", "text/event-stream"); self.send_header("Connection", "close")
                self.end_headers(); self.close_connection = True
                for i in range(n):
                    if mode == "cutstream" and i == 2:
                        self.connection.shutdown(socket.SHUT_RDWR); return
                    self.wfile.write(("data: " + json.dumps({"i": i, "pad": "x" * size}) + "\n\n").encode()); self.wfile.flush()
                    time.sleep(float(j.get("x_gap", 0.01)))
                self.wfile.write(b"data: [DONE]\n\n"); self.wfile.flush()
            else:
                time.sleep(float(j.get("x_sleep", 0.05)))
                self.send(200, {"x_id": rid, "choices": [{"message": {"content": "answer " + rid}}]})
        except Exception as e:
            r["error"] = type(e).__name__
        finally:
            r["t1"] = time.time()
            with lock:
                if rid in ACTIVE: ACTIVE.remove(rid)
print("Lantern: Qwen3.5-0.8B-Q4_K_M.gguf with 1000 MB memory", flush=True)
http.server.ThreadingHTTPServer.daemon_threads = True
http.server.ThreadingHTTPServer.request_queue_size = 512
http.server.ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
'''

GO = shutil.which("go") or ("/usr/local/go/bin/go" if os.path.exists("/usr/local/go/bin/go") else None)
if not GO:
    print("REVIEW SHARE QUEUE CHECKS SKIPPED: no Go here"); sys.exit(0)

tmp = tempfile.mkdtemp(prefix="review-share-queue-")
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
    for d in os.listdir("/proc"):  # what those started (the stand-in engine, keep-awake): by their path in tmp only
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
    print(r.stderr); print("FAIL the starter builds"); sys.exit(1)


def start(name, extra):
    d = os.path.join(tmp, name)
    for sub in ("site", "kit/engine/linux", "kit/models", "kit/logs", "fake"):
        os.makedirs(os.path.join(d, sub))
    open(os.path.join(d, "site", "index.html"), "w").write("<!doctype html><title>Lantern</title>stand-in")
    open(os.path.join(d, "site", "lantern-sw.js"), "w").write("//")
    eng = os.path.join(d, "kit", "engine", "linux", "llama-server"); open(eng, "w").write("#!/bin/sh\nexit 1\n"); os.chmod(eng, 0o755)
    open(os.path.join(d, "kit", "models", "Qwen3.5-0.8B-Q4_K_M.gguf"), "wb").write(b"GGUF" + b"\0" * 64)
    open(os.path.join(d, "kit", "standin_engine.py"), "w").write(ENGINE)
    open(os.path.join(d, "kit", "start-lantern.sh"), "w").write('#!/bin/sh\nD=$(cd "$(dirname "$0")" && pwd)\nexec "%s" "$D/standin_engine.py" --port "${PORT:-8090}"\n' % sys.executable)
    for fname in ("xdg-open", "open", "systemd-inhibit"):
        f = os.path.join(d, "fake", fname)
        open(f, "w").write("#!%s\nimport time, sys\n%s\n" % (sys.executable, "time.sleep(600)" if fname == "systemd-inhibit" else ""))
        os.chmod(f, 0o755)
    shutil.copy(binp, os.path.join(d, "Lantern")); os.chmod(os.path.join(d, "Lantern"), 0o755)
    port, eport, wport = free_port(), free_port(), free_port()
    env = dict(env0, HOME=os.path.join(tmp, "home"), LANTERN_MEM_MB="1000", NO_PROXY="127.0.0.1,localhost", no_proxy="127.0.0.1,localhost",
               PATH=os.path.join(d, "fake") + os.pathsep + os.environ.get("PATH", ""))
    for k in ("DISPLAY", "WAYLAND_DISPLAY"): env.pop(k, None)
    os.makedirs(env["HOME"], exist_ok=True)
    out = open(os.path.join(tmp, name + ".out"), "w")
    p = subprocess.Popen([os.path.join(d, "Lantern"), "--port", str(port), "--engine-port", str(eport), "--watch-port", str(wport),
                          "--idle", "10m", "--no-browser"] + extra, cwd=d, env=env, stdout=out, stderr=subprocess.STDOUT)
    procs.append(p)
    return {"name": name, "dir": d, "port": port, "eport": eport, "proc": p, "out": os.path.join(tmp, name + ".out"), "key": ""}


def output(s):
    try: return open(s["out"], encoding="utf-8", errors="replace").read()
    except Exception: return ""


class Resp(object):
    def __init__(self, status, body, secs, headers=None):
        self.status, self.body, self.secs, self.headers = status, body, secs, headers or {}

    def json(self):
        try: return json.loads(self.body.decode("utf-8"))
        except Exception: return None

    def __repr__(self):
        return "<%s %r>" % (self.status, self.body[:200])


def req(S, method, path, body=None, src="127.0.0.1", key=True, timeout=20, port=None, raw=None, headers=None):
    port = port or S["port"]
    h = dict(headers or {})
    h["Host"] = "127.0.0.1:%d" % port
    if key and S: h["Authorization"] = "Bearer " + S["key"]
    if raw is not None: data = raw
    elif body is not None: data = json.dumps(body).encode(); h["Content-Type"] = "application/json"
    else: data = None
    t = time.time()
    c = http.client.HTTPConnection("127.0.0.1", port, timeout=timeout, source_address=(src, 0))
    try:
        c.request(method, path, body=data, headers=h)
        r = c.getresponse(); b = r.read()
        return Resp(r.status, b, time.time() - t, dict(r.getheaders()))
    except Exception as e:
        return Resp(0, ("%s: %s" % (type(e).__name__, e)).encode(), time.time() - t)
    finally:
        c.close()


def eng(S, path="/__log", body=None):
    if body is None:
        return req(None, "GET", path, key=False, port=S["eport"], timeout=5).json() or {"log": [], "active": []}
    return req(None, "POST", path, body=body, key=False, port=S["eport"], timeout=5)


def metrics(S):
    r = req(S, "GET", "/metrics", timeout=5)
    m = dict(re.findall(r"^(llamacpp:\S+) (\d+)$", r.body.decode("utf-8", "replace"), re.M))
    return int(m.get("llamacpp:requests_processing", -1)), int(m.get("llamacpp:requests_deferred", -1))


def queue(S, src="127.0.0.1"):
    return req(S, "GET", "/lantern-hub/queue", src=src, timeout=5).json() or {}


def idle(S, secs=5):
    return wait_until(lambda: metrics(S) == (0, 0) and not eng(S)["active"], secs)


def fds(S):
    try: return len(os.listdir("/proc/%d/fd" % S["proc"].pid))
    except Exception: return -1


def raw_conn(S, src, data=b"", timeout=10):
    s = socket.create_connection(("127.0.0.1", S["port"]), timeout=timeout, source_address=(src, 0))
    if data: s.sendall(data)
    return s


def head(S, path, n, extra=""):
    return ("POST %s HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nAuthorization: Bearer %s\r\nContent-Type: application/json\r\n%sContent-Length: %d\r\n\r\n"
            % (path, S["port"], S["key"], extra, n)).encode()


class Ask(threading.Thread):
    """One ask in its own thread (it may wait a long time for its turn)."""
    def __init__(self, S, src, body, path="/v1/chat/completions", timeout=60):
        threading.Thread.__init__(self, daemon=True)
        self.S, self.src, self.body, self.path, self.timeout, self.res = S, src, body, path, timeout, None
        self.start()

    def run(self):
        self.res = req(self.S, "POST", self.path, body=self.body, src=self.src, timeout=self.timeout)


S1 = start("S1", ["--share", "--share-max-tokens", "64"])
S2 = start("S2", ["--share", "--share-slots", "3", "--share-waiting", "2"])
for S in (S1, S2):
    wait_until(lambda: "Join code:" in output(S), 20)
    m = re.findall(r"Join code: ([A-Z0-9]{4})-([A-Z0-9]{4})", output(S))
    S["key"] = (m[-1][0] + m[-1][1]) if m else ""
    up = wait_until(lambda: req(S, "POST", "/v1/chat/completions", body={"x_id": "warm"}, timeout=3).status == 200, 60, 0.3)
    if not up:
        print(output(S)[-2000:]); print("FAIL %s did not come up" % S["name"]); sys.exit(1)
print("both starters up in %.1f s" % (time.time() - T0), flush=True)
fd0 = {S["name"]: fds(S) for S in (S1, S2)}

# ================================================================================ long cases, run beside the others
long_results = {}


def long_stalled_body():
    """A body never finished, from a peer that stays: two of them fill a device's places (one slot + one waiting)."""
    src = "127.0.9.40"
    socks = [raw_conn(S2 if False else S1, src, head(S1, "/v1/chat/completions", 1000) + b'{"messages') for _ in range(2)]
    time.sleep(1)
    first = req(S1, "POST", "/v1/chat/completions", body={"x_id": "stall-after-1s"}, src=src, timeout=10).status
    t = time.time(); freed = None
    while time.time() - t < 75:
        st = req(S1, "POST", "/v1/chat/completions", body={"x_id": "stall-probe"}, src=src, timeout=10).status
        if st == 200: freed = time.time() - t; break
        time.sleep(5)
    alive = 0
    for s in socks:
        try:
            s.setblocking(False)
            try: alive += 0 if s.recv(1, socket.MSG_PEEK) == b"" else 1
            except BlockingIOError: alive += 1
        except Exception: pass
        s.close()
    long_results["stall"] = (first, freed, alive)


def long_idle_conns():
    """Connections with no key: one GET /health each (keep-alive), then nothing."""
    n = 300; socks = []
    base = fds(S2)
    for i in range(n):
        try:
            s = raw_conn(S2, "127.0.8.%d" % (1 + i % 250))
            s.sendall(("GET /health HTTP/1.1\r\nHost: 127.0.0.1:%d\r\n\r\n" % S2["port"]).encode())
            socks.append(s)
        except Exception:
            pass
    time.sleep(1)
    for s in socks:
        try: s.recv(4096)
        except Exception: pass
    peak = fds(S2)
    time.sleep(70)
    alive = 0
    for s in socks:
        try:
            s.setblocking(False)
            try:
                b = s.recv(4096)
                alive += 0 if b == b"" else 1
            except BlockingIOError: alive += 1
        except Exception: pass
    after = fds(S2)
    for s in socks: s.close()
    long_results["idle"] = (len(socks), alive, base, peak, after)


LT = [threading.Thread(target=long_stalled_body, daemon=True), threading.Thread(target=long_idle_conns, daemon=True)]
for t in LT: t.start()

# ================================================================================ 1. the per-device limit, all at once
for S, lim in ((S1, 2), (S2, 3)):
    eng(S, "/__reset", {})
    holders = [Ask(S, "127.0.2.%d" % (i + 1), {"x_id": "hold-%s-%d" % (S["name"], i), "x_mode": "gate"}) for i in range(3 if S is S2 else 1)]
    wait_until(lambda: metrics(S)[0] == (3 if S is S2 else 1), 5)
    barrier = threading.Barrier(12)
    res = [None] * 12

    def burst(i, S=S):
        c = http.client.HTTPConnection("127.0.0.1", S["port"], timeout=30, source_address=("127.0.2.50", 0))
        try:
            c.connect(); barrier.wait(5)
            c.request("POST", "/v1/chat/completions", body=json.dumps({"x_id": "burst-%d" % i, "x_mode": "gate"}),
                      headers={"Host": "127.0.0.1:%d" % S["port"], "Authorization": "Bearer " + S["key"]})
            res[i] = c.getresponse().status
        except Exception as e:
            res[i] = repr(e)
        finally:
            c.close()
    ths = [threading.Thread(target=burst, args=(i,), daemon=True) for i in range(12)]
    for t in ths: t.start()
    wait_until(lambda: sum(1 for x in res if x == 429) == 12 - lim, 10)
    q = queue(S, "127.0.2.50")
    eng(S, "/__release", {"all": True})
    for _ in range(lim + 2):
        time.sleep(0.3); eng(S, "/__release", {"all": True})
    for t in ths: t.join(15)
    for h in holders: h.join(10)
    ok("%s: 12 asks from one device at the same instant: exactly %d let in, %d refused 429" % (S["name"], lim, 12 - lim),
       sum(1 for x in res if x == 200) == lim and sum(1 for x in res if x == 429) == 12 - lim, res)
    ok("%s: ...and /lantern-hub/queue said yours=%d while they waited" % (S["name"], lim), q.get("yours") == lim, q)
    ids = [e["id"] for e in eng(S)["log"] if e["id"].startswith("burst-")]
    ok("%s: ...each one let in reached the engine exactly once" % S["name"], len(ids) == lim and len(set(ids)) == lim, ids)
    ok("%s: ...and the door is back to 0/0" % S["name"], idle(S), metrics(S))

# ================================================================================ 2. "ahead" and "yours" against what happens
random.seed(1261)
bad_views = []
n_arr = 0
for k in range(30):
    S = S1 if k % 2 == 0 else S2
    slots = 1 if S is S1 else 3
    eng(S, "/__reset", {}); idle(S, 5)
    holders = [Ask(S, "127.3.%d.%d" % (k, 200 + i), {"x_id": "h%d-%d" % (k, i), "x_mode": "gate"}) for i in range(slots)]
    if not wait_until(lambda: metrics(S)[0] == slots, 5):
        bad_views.append((k, "holders did not start", metrics(S))); continue
    devs = ["127.3.%d.%d" % (k, 1 + i) for i in range(random.randint(2, 6))]
    asks = []
    for j in range(random.randint(3, 12)):
        d = random.choice(devs)
        before = metrics(S)[1]
        a = Ask(S, d, {"x_id": "a%d-%d" % (k, j), "x_mode": "gate"})
        if not wait_until(lambda: metrics(S)[1] == before + 1 or a.res is not None, 5):
            bad_views.append((k, "ask did not settle")); break
        if a.res is None: asks.append((d, "a%d-%d" % (k, j), a))
    views = {d: queue(S, d) for d in devs}
    waiting = list(asks)
    order = []
    # release in start order, one at a time, recording each start
    def logged():
        return [e["id"] for e in eng(S)["log"] if e["id"].startswith("a%d-" % k)]
    t_end = time.time() + 30
    while time.time() < t_end:
        lg = eng(S)
        for e in lg["log"]:
            if e["id"].startswith("a%d-" % k) and e["id"] not in order: order.append(e["id"])
        act = lg["active"]
        if not act:
            if metrics(S) == (0, 0): break
            time.sleep(0.05); continue
        n_before, def_before = len(logged()), metrics(S)[1]
        eng(S, "/__release", {"id": act[0]})
        wait_until(lambda: act[0] not in eng(S)["active"], 5)
        if def_before > 0:  # one waiting ask starts in its place: let it reach the engine before the next release
            wait_until(lambda: len(logged()) == n_before + 1, 5)
    for d, rid, a in asks: a.join(10)
    n_arr += 1
    for d in devs:
        v = views[d]
        mine = [rid for (dd, rid, a) in asks if dd == d]
        if not mine:
            if v.get("yours") != 0 or v.get("ahead") != 0: bad_views.append((k, d, "nothing waiting", v))
            continue
        if mine[0] not in order:
            bad_views.append((k, d, "never started", mine[0], order)); continue
        really = order.index(mine[0])
        if v.get("yours") != len(mine) or v.get("ahead") != really:
            bad_views.append((k, d, v, "really ahead", really, "yours", len(mine)))
    got = [a.res.status if a.res else None for (_, _, a) in asks]
    if any(x != 200 for x in got): bad_views.append((k, "not every ask answered", got))
    if len(order) != len(set(order)) or len(order) != len(asks): bad_views.append((k, "started", order, "asked", [x[1] for x in asks]))
    for h in holders: h.join(5)
ok("ahead/yours from /lantern-hub/queue match what then happens, in %d random arrangements (slots 1 and 3)" % n_arr, not bad_views and n_arr == 30, bad_views[:5])
ok("...and the doors are back to 0/0 after them", idle(S1) and idle(S2), (metrics(S1), metrics(S2)))

# ================================================================================ 3. greedy against modest
eng(S2, "/__reset", {})
stop = [False]
greedy_done = [0]


def greedy(i):
    while not stop[0]:
        r = req(S2, "POST", "/v1/chat/completions", body={"x_id": "g%d" % i, "x_sleep": 0.15}, src="127.0.4.1", timeout=30)
        if r.status == 200: greedy_done[0] += 1
        elif r.status != 429: time.sleep(0.05)
G = [threading.Thread(target=greedy, args=(i,), daemon=True) for i in range(6)]
for t in G: t.start()
time.sleep(0.5)
waits = []


def modest(i):
    for j in range(4):
        r = req(S2, "POST", "/v1/chat/completions", body={"x_id": "m%d-%d" % (i, j), "x_sleep": 0.15}, src="127.0.4.%d" % (10 + i), timeout=30)
        waits.append((r.status, r.secs))
M = [threading.Thread(target=modest, args=(i,), daemon=True) for i in range(8)]
for t in M: t.start()
for t in M: t.join(60)
stop[0] = True
for t in G: t.join(30)
ok("one greedy device (6 asks always in flight) against 8 modest ones on 3 slots: every modest ask answered", len(waits) == 32 and all(s == 200 for s, _ in waits), waits)
ok("...none waited more than 4 s (an answer takes 0.15 s; 9 devices, 3 slots)", waits and max(w for _, w in waits) < 4.0, max([w for _, w in waits] or [0]))
ok("...and the greedy device was still answered (%d times)" % greedy_done[0], greedy_done[0] >= 5, greedy_done[0])
ok("...and the door is back to 0/0", idle(S2), metrics(S2))

# ================================================================================ 4. leaving
# 4a: closed while being answered: the engine's request is cancelled, the slot comes back
eng(S1, "/__reset", {})
s = raw_conn(S1, "127.0.5.1")
b = json.dumps({"x_id": "leave-answering", "x_mode": "hang"}).encode()
s.sendall(head(S1, "/v1/chat/completions", len(b)) + b)
wait_until(lambda: "leave-answering" in eng(S1)["active"], 5)
s.close()
ok("closed while being answered: the engine's request is cancelled within 3 s",
   wait_until(lambda: any(e["id"] == "leave-answering" and e.get("cancelled") for e in eng(S1)["log"]), 3), eng(S1)["log"][-1:])
ok("...the slot is back within 3 s and the next ask is answered", idle(S1, 3) and req(S1, "POST", "/v1/chat/completions", body={"x_id": "after-leave"}, src="127.0.5.1").status == 200)
# 4b: closed while its body is being sent: the device may ask again at once
s = raw_conn(S1, "127.0.5.2", head(S1, "/v1/chat/completions", 5000) + b'{"messages":[')
time.sleep(0.3); s.close()
ok("closed while its body is being sent: the device may ask twice again at once (its place given back)",
   wait_until(lambda: metrics(S1) == (0, 0), 3) and all(x.res.status == 200 for x in [Ask(S1, "127.0.5.2", {"x_id": "nb%d" % i, "x_sleep": 0.3}) for i in range(2)] if (x.join(10) or True)))
# 4c: a storm of connect-and-drop at every stage, from 400 addresses
fdb = fds(S1)
eng(S1, "/__reset", {})
hold = Ask(S1, "127.0.5.3", {"x_id": "storm-hold", "x_mode": "gate"})
wait_until(lambda: metrics(S1)[0] == 1, 5)


def stormer(i):
    try:
        src = "127.6.%d.%d" % (i // 200, 1 + i % 200)
        b = json.dumps({"x_id": "storm-%d" % i}).encode()
        h = head(S1, ["/v1/chat/completions", "/completion", "/chat/completions"][i % 3], len(b))
        stage = i % 5
        s = raw_conn(S1, src)
        if stage == 1: s.sendall(h[:25])
        elif stage == 2: s.sendall(h + b[:5])
        elif stage >= 3: s.sendall(h + b)
        time.sleep(random.random() * 0.3)
        if stage == 4:
            s.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, b"\x01\x00\x00\x00\x00\x00\x00\x00")  # RST
        s.close()
    except Exception:
        pass
ST = [threading.Thread(target=stormer, args=(i,), daemon=True) for i in range(400)]
for t in ST: t.start()
for t in ST: t.join(20)
eng(S1, "/__release", {"all": True}); hold.join(10)
ok("after 400 connect-and-drop (every stage, RST too) /metrics and /lantern-hub/queue are back to 0/0 within 5 s",
   wait_until(lambda: metrics(S1) == (0, 0) and queue(S1, "127.6.0.4").get("waiting") == 0, 5), (metrics(S1), queue(S1)))
ok("...none of the dropped asks reached the engine", not [e for e in eng(S1)["log"] if e["id"].startswith("storm-") and e["id"] != "storm-hold"],
   [e["id"] for e in eng(S1)["log"]][:10])
ok("...the next ask is answered", req(S1, "POST", "/v1/chat/completions", body={"x_id": "after-storm"}, src="127.6.0.4").status == 200)
ok("...and the starter's open files are back within 10 of before (%d before)" % fdb, wait_until(lambda: fds(S1) <= fdb + 10, 5), fds(S1))

# ================================================================================ 5. the engine failing
for mode, want in (("500", 500), ("503", 503), ("reset", 503)):
    r = req(S1, "POST", "/v1/chat/completions", body={"x_id": "fail-" + mode, "x_mode": mode}, src="127.0.7.1", timeout=10)
    ok("engine %s: the phone gets %d at once, and the slot is free again" % (mode, want), r.status == want and r.secs < 3 and idle(S1, 3), (r, metrics(S1)))
r = req(S1, "POST", "/v1/chat/completions", body={"x_id": "fail-cut", "x_mode": "cut"}, src="127.0.7.1", timeout=10)
ok("engine cuts its answer short: the phone does not get a whole 200 answer, the slot is free, the starter lives",
   not (r.status == 200 and len(r.body) == 1000) and idle(S1, 3) and S1["proc"].poll() is None, (r, metrics(S1)))
r = req(S1, "POST", "/v1/chat/completions", body={"x_id": "fail-cutstream", "x_mode": "cutstream", "stream": True}, src="127.0.7.1", timeout=10)
ok("engine closes mid-stream: the phone gets what came, without [DONE]; the slot is free", b"[DONE]" not in r.body and idle(S1, 3), (r, metrics(S1)))
w = Ask(S1, "127.0.7.2", {"x_id": "fail-after"})
w.join(10)
ok("...and the queue moves on (the next ask answered)", w.res and w.res.status == 200, w.res)
# a hang with one waiting behind it: the phone gives up, the waiting one is answered
eng(S1, "/__reset", {})
s = raw_conn(S1, "127.0.7.3"); b = json.dumps({"x_id": "hang", "x_mode": "hang"}).encode(); s.sendall(head(S1, "/v1/chat/completions", len(b)) + b)
wait_until(lambda: "hang" in eng(S1)["active"], 5)
w = Ask(S1, "127.0.7.4", {"x_id": "behind-hang"})
time.sleep(1.0)
ok("an engine that never answers holds the slot (one behind it waits)", metrics(S1) == (1, 1), metrics(S1))
s.close()
w.join(10)
ok("...the asker of the hung one goes: its engine request is cancelled and the one behind is answered",
   w.res and w.res.status == 200 and any(e["id"] == "hang" and e.get("cancelled") for e in eng(S1)["log"]), (w.res, eng(S1)["log"][:2]))

# ================================================================================ 6. streaming a long answer
r = req(S1, "POST", "/v1/chat/completions", body={"x_id": "longstream", "x_mode": "stream", "stream": True, "x_chunks": 3000, "x_size": 400, "x_gap": 0},
        src="127.0.7.5", timeout=60)
n = r.body.count(b"data: {")
ok("a long streamed answer (3000 events, 1.2 MB) passes whole through the queue", r.status == 200 and n == 3000 and r.body.endswith(b"data: [DONE]\n\n"), (r.status, n, len(r.body)))
ok("...and the slot is free after it", idle(S1, 3), metrics(S1))

# ================================================================================ 7. the token cap (S1: 64) on odd bodies
CAP = 64


def via_cap(raw, tag):
    eng(S1, "/__reset", {})
    r = req(S1, "POST", "/v1/chat/completions", raw=raw, src="127.0.7.6", timeout=60, headers={"Content-Type": "application/json"})
    lg = [e for e in eng(S1)["log"]]
    return r, (lg[-1] if lg else None)


def body_ok(e):
    return e is not None and e["cl"] is not None and int(e["cl"]) == e["len"] and not e["te"]


cases = [
    ("nested objects and arrays, max_tokens 5000", b'{"x_id":"c1","messages":[{"role":"user","content":[{"type":"text","text":"hi"}]}],"opts":{"max_tokens":9},"max_tokens":5000}', CAP, None),
    ("duplicate max_tokens (small then large: llama.cpp reads the last)", b'{"x_id":"c2","max_tokens":5,"max_tokens":99999}', CAP, None),
    ("max_tokens 1e400 (overflows a float)", b'{"x_id":"c3","max_tokens":1e400}', CAP, None),
    ("max_tokens 63.5 (a float under the cap)", b'{"x_id":"c4","max_tokens":63.5}', 63.5, None),
    ("max_tokens 64.5 (a float over the cap)", b'{"x_id":"c5","max_tokens":64.5}', CAP, None),
    ("max_tokens \"10\" (a string)", b'{"x_id":"c6","max_tokens":"10"}', CAP, None),
    ("n_predict -1 and no max_tokens", b'{"x_id":"c7","n_predict":-1}', CAP, CAP),
    ("an escaped key max\\u005ftokens 99999", b'{"x_id":"c8","max\\u005ftokens":99999}', CAP, None),
    ("max_tokens 18446744073709551616 (2^64)", b'{"x_id":"c9","max_tokens":18446744073709551616}', CAP, None),
]
for name, raw, want_mt, want_np in cases:
    r, e = via_cap(raw, name)
    try: j = json.loads(e["raw"])
    except Exception: j = None
    good = r.status == 200 and j is not None and j.get("max_tokens") == want_mt and (want_np is None or j.get("n_predict") == want_np) and body_ok(e)
    ok("cap 64, %s: the engine gets max_tokens %s with a right Content-Length" % (name, want_mt), good, (r, e and e["raw"][:200], e and (e["cl"], e["len"])))
r, e = via_cap(b'[{"x_id":"arr","max_tokens":5000}]', "array")
# (mended by the lead, 2026-12-17, ruling R18 after the third review: with a cap set a body that is not one JSON object is
# refused 400; the reviewer's case as written wanted it passed byte for byte, as ruling 12 then said.)
ok("cap 64, a JSON array: refused 400, nothing to the engine (ruling R18)", r.status == 400 and e is None, (r, e))
raw = b'{"x_id":"bad8","note":"\xff\xfe","max_tokens":5000}'
r, e = via_cap(raw, "non-utf8")
ok("cap 64, a value with bytes that are not UTF-8: capped, and the other bytes as sent",
   e is not None and e["rawhex"] and b"\xff\xfe" in raw and '"max_tokens":64' in e["raw"].replace(" ", "") and body_ok(e), e and e["raw"][:120])
big = b'{"x_id":"big","messages":[{"role":"user","content":"' + b"a" * (31 * 1024 * 1024) + b'"}],"max_tokens":99999}'
r, e = via_cap(big, "31MiB")
ok("cap 64, a 31 MiB JSON: capped, its Content-Length right after the rewrite", r.status == 200 and e and e.get("parsed_keys", {}).get("max_tokens") == CAP and body_ok(e),
   (r, e and e.get("parsed_keys"), e and (e["cl"], e["len"])))
# llama-server parses with nlohmann::json, which skips a UTF-8 byte order mark before the value: the engine then reads
# this body as an object whose max_tokens is 99999. The cap must hold for it too (or the body be refused).
bom = b"\xef\xbb\xbf" + b'{"x_id":"bom","max_tokens":99999}'
r, e = via_cap(bom, "bom")
capped = e is not None and re.search(r'"max_tokens":\s*64\b', e["raw"] or "") is not None
ok("cap 64, a JSON object after a UTF-8 byte order mark (llama-server's parser skips it): capped or refused, not passed at 99999",
   capped or r.status in (400, 413, 415), (r, e and e["raw"][:80]))

# ================================================================================ 8. pause against waiting asks
eng(S1, "/__reset", {})
hold = Ask(S1, "127.0.10.1", {"x_id": "p-hold", "x_mode": "gate"})
wait_until(lambda: metrics(S1)[0] == 1, 5)
waiters = []
for i in range(3):
    waiters.append(Ask(S1, "127.0.10.%d" % (2 + i), {"x_id": "p-w%d" % i, "x_mode": "gate"}))
    wait_until(lambda: metrics(S1)[1] == i + 1, 5)
pr = req(S1, "POST", "/lantern-hub/pause", body={"paused": True})
late = req(S1, "POST", "/v1/chat/completions", body={"x_id": "p-late"}, src="127.0.10.9", timeout=5)
for i in range(5):
    eng(S1, "/__release", {"all": True}); time.sleep(0.2)
for wt in waiters: wt.join(10)
hold.join(10)
ok("paused while three wait: the three are still answered, a new ask gets the paused 429",
   pr.status == 200 and all(w.res and w.res.status == 200 for w in waiters) and late.status == 429 and b"paused" in late.body, (pr, [w.res for w in waiters], late))
req(S1, "POST", "/lantern-hub/pause", body={"paused": False})
# pause toggled while 40 asks arrive from 20 devices: each ends 200 or 429, none hangs, the door ends 0/0
eng(S1, "/__reset", {})
storm = [Ask(S1, "127.0.11.%d" % (1 + i % 20), {"x_id": "pt%d" % i, "x_sleep": 0.02}, timeout=30) for i in range(40)]
for i in range(20):
    req(S1, "POST", "/lantern-hub/pause", body={"paused": i % 2 == 0}); time.sleep(0.02)
req(S1, "POST", "/lantern-hub/pause", body={"paused": False})
for a in storm: a.join(30)
st = [a.res.status if a.res else None for a in storm]
ok("pause toggled 20 times while 40 asks arrive: every ask ends 200 or 429, the door ends 0/0",
   all(x in (200, 429) for x in st) and idle(S1, 5), (st, metrics(S1)))

# ================================================================================ 9. memory: 31 MiB bodies waiting
eng(S2, "/__reset", {})
hs = [Ask(S2, "127.0.12.%d" % (200 + i), {"x_id": "m-hold%d" % i, "x_mode": "gate"}) for i in range(3)]
wait_until(lambda: metrics(S2)[0] == 3, 5)
big = b'{"x_id":"mw","x_mode":"gate","pad":"' + b"a" * (31 * 1024 * 1024) + b'"}'


def bigask(src):
    try:
        req(S2, "POST", "/v1/chat/completions", raw=big, src=src, timeout=60)
    except Exception:
        pass
BT = [threading.Thread(target=bigask, args=("127.0.12.%d" % (1 + i // 3),), daemon=True) for i in range(9)]
for t in BT: t.start()
wait_until(lambda: metrics(S2)[1] >= 9, 40, 0.3)
try:
    st = open("/proc/%d/status" % S2["proc"].pid).read()
    rss = int(re.search(r"VmRSS:\s+(\d+)", st).group(1)) // 1024; hwm = int(re.search(r"VmHWM:\s+(\d+)", st).group(1)) // 1024
except Exception:
    rss = hwm = -1
note("memory: three devices with three 31 MiB asks each waiting (S2, --share-waiting 2): the starter holds %d MB (peak %d MB); waiting %d" % (rss, hwm, metrics(S2)[1]))
eng(S2, "/__reset", {})
for i in range(30):
    if metrics(S2) == (0, 0): break
    eng(S2, "/__release", {"all": True}); time.sleep(0.3)
for t in BT: t.join(20)
for h in hs: h.join(5)

# ================================================================================ the long cases
for t in LT: t.join(120)
first, freed, alive = long_results.get("stall", (None, None, None))
ok("two bodies never finished by a peer that stays (a stalled phone) let the device ask again within 75 s (a read timeout)",
   freed is not None, "its asks got %s after 1 s, still 429 after 75 s; the two stalled connections still open: %s" % (first, alive))
n, alive, base, peak, after = long_results.get("idle", (0, 0, 0, 0, 0))
ok("300 idle keep-alive connections with no key are closed within 70 s (an idle timeout)", n > 0 and alive == 0,
   "%d of %d still open after 70 s; the starter's open files %d before, %d with them, %d after 70 s" % (alive, n, base, peak, after))

for S in (S1, S2):
    o = output(S)
    ok("%s: the starter is still running, no panic in its output" % S["name"], S["proc"].poll() is None and "panic" not in o and "goroutine " not in o, o[-500:])

print("%d checks passed, %d failed, in %.0f s" % (passes[0], len(fails), time.time() - T0))
if fails:
    for f in fails: print("  failed: " + f)
    print("REVIEW SHARE QUEUE 1.24.61: %d CHECK(S) FAIL" % len(fails))
    sys.exit(1)
print("ALL REVIEW SHARE QUEUE 1.24.61 CHECKS PASS")
