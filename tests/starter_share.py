#!/usr/bin/env python3
# starter_share.py -- the front door: `tools/starter --share` (order f1, agent/orders/2026-12-16-join/f1-next-job.md;
# the join code of agent/orders/2026-12-16-join/spec.md, section 1; the test's assumptions where those leave something
# open: agent/orders/2026-12-17-door/rulings.md, cited below as "ruling N"). Written before share.go existed: on
# 1.24.60 the starter has no --share flag and the share checks fail; the guards (part N: the starter without --share
# is as before) pass.
#
# What it does: builds the starter with `go build` into a scratch folder; makes stand-in Lantern folders (a tiny
# site, a kit whose start-lantern.sh runs a stand-in llama-server written below, on --engine-port, slow on the
# completion paths and recording everything that reaches it); puts a stand-in xdg-open and systemd-inhibit first on
# PATH (they record the address opened and the keep-awake); starts
#   A  --share (defaults: one slot, one waiting, no token cap)
#   C  --share --share-slots 2 --share-waiting 2 --share-max-tokens 64 --idle 1s
#   B  no --share (--idle 1s): everything as before
# on free ports, and checks each bullet of f1 by real HTTP requests.
#
# One machine standing in for many devices: f1 says "a device is its peer IP address". On Linux every address of
# 127.0.0.0/8 is this computer's own, so a request sent FROM 127.0.0.2, 127.0.0.3, ... arrives with that peer address
# and is another device to the front door (ruling 2); and this computer's own non-loopback IPv4 address (when it has
# one) is a peer that is NOT loopback, as a phone would be. What one machine cannot show: a real phone's Wi-Fi
# (latency, a dropped radio link rather than a closed socket), a peer behind NAT sharing one address, IPv6 peers, a
# DNS name that rebinds (the Host guard is checked by the Host header alone), and a "private IPv4" address when the
# machine has none (then the "Phones and tablets" lines are checked to be absent, and say so).
#
# Ends "ALL STARTER SHARE CHECKS PASS" (exit 0) or lists every failed check (exit 1). Needs Go; without it says
# "STARTER SHARE CHECKS SKIPPED" (as tests/starter_e2e.py). No network: everything is on this computer.
# Usage: python3 tests/starter_share.py [--keep]     (--keep leaves the scratch folder, for reading the logs)
# STARTER_SHARE_STANDIN=<a .py> runs that program in place of the starter for the --share starts: used once, by the
# test's writer, to try the test against a stand-in front door before share.go existed. Never set in run_all.
import atexit, base64, http.client, ipaddress, json, os, re, shutil, signal, socket, subprocess, sys, tempfile, threading, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STARTER = os.path.join(ROOT, "tools", "starter")
ALPHA = "ABCDEFGHJKMNPQRSTVWXYZ23456789"
BODY_401 = {"error": {"message": "Invalid API Key", "type": "authentication_error", "code": 401}}
MSG_WAITING = "This device already has a question waiting for the shared computer. Wait for its answer, then ask again."
MSG_PAUSED = "The person running the shared computer has paused new questions. Ask them, then try again."
BODY_429 = {"error": {"code": 429, "type": "rate_limit_error", "message": MSG_WAITING}}
BODY_PAUSED = {"error": {"code": 429, "type": "rate_limit_error", "message": MSG_PAUSED}}
QPATHS = ["/v1/chat/completions", "/chat/completions", "/v1/completions", "/completions", "/completion"]
MIB32 = 32 * 1024 * 1024
MAIN_BASE = "e3671db"  # the last commit that changed tools/starter/main.go before f1 (1.24.60 has it unchanged)
T_START = time.time()

fails, passes, part = [], [0], [""]


def ok(name, cond, info=""):
    if cond:
        passes[0] += 1
        if os.environ.get("STARTER_SHARE_VERBOSE"): print("pass [%s] %s" % (part[0], name))
    else:
        fails.append("[%s] %s" % (part[0], name))
        print("FAIL [%s] %s%s" % (part[0], name, ("  -- got: " + str(info)[-900:]) if info != "" else ""), flush=True)


def section(p):
    part[0] = p


# ------------------------------------------------------------------------------------------------ small helpers
def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


def wait_until(pred, secs, alive=None):
    t = time.time()
    while time.time() - t < secs:
        try:
            if pred(): return True
        except Exception:
            pass
        if alive is not None and alive.poll() is not None: break
        time.sleep(0.05)
    try: return bool(pred())
    except Exception: return False


def code_shape(shown):
    """'ABCD-EFGH' -> 'ABCDEFGH' when it is 4 + dash + 4 characters of the alphabet, else ''."""
    m = re.match("^([" + ALPHA + "]{4})-([" + ALPHA + "]{4})$", shown or "")
    return (m.group(1) + m.group(2)) if m else ""


def one_off(code):
    """The code with its last character changed to another of the alphabet."""
    c = code[-1]; other = ALPHA[(ALPHA.index(c) + 1) % len(ALPHA)] if c in ALPHA else "A"
    return code[:-1] + other


def is_private4(a):
    # ruling 1: "private" as Go's net.IP.IsPrivate for IPv4 (RFC 1918)
    try: ip = ipaddress.IPv4Address(a)
    except Exception: return False
    return any(ip in ipaddress.IPv4Network(n) for n in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"))


def my_ipv4():
    """This computer's IPv4 addresses (Linux: the kernel's own table of local addresses)."""
    out = []
    try:
        lines = open("/proc/net/fib_trie").read().splitlines()
        for i, l in enumerate(lines):
            if "/32 host LOCAL" in l and i > 0:
                a = lines[i - 1].strip().split()[-1]
                if a not in out: out.append(a)
    except Exception:
        pass
    if not out:
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.connect(("10.255.255.255", 1)); out.append(s.getsockname()[0]); s.close()
        except Exception:
            pass
        out.append("127.0.0.1")
    return out


def parse_metrics(txt):
    """{name: value} for sample lines, plus {('HELP'|'TYPE', name): rest} for comment lines."""
    d = {}
    for line in (txt or "").splitlines():
        s = line.strip()
        if not s: continue
        m = re.match(r"^# (HELP|TYPE) (\S+)\s*(.*)$", s)
        if m: d[(m.group(1), m.group(2))] = m.group(3); continue
        if s.startswith("#"): continue
        m = re.match(r"^([^\s{]+)(\{[^}]*\})?\s+(\S+)", s)
        if m: d[m.group(1)] = m.group(3)
    return d


def tokens(v):
    return set(t.strip().lower() for t in (v or "").split(",") if t.strip())


class Resp(object):
    def __init__(self, status, msg, body, secs):
        self.status, self.msg, self.body, self.secs = status, msg, body, secs

    def h(self, name):
        if self.msg is None: return None
        v = self.msg.get_all(name)
        return ", ".join(v) if v else None

    def json(self):
        try: return json.loads(self.body.decode("utf-8"))
        except Exception: return None

    def __repr__(self):
        return "<%s %s %r>" % (self.status, dict(self.msg.items()) if self.msg is not None else {}, self.body[:300])


def req(port, method, path, body=None, headers=None, src="127.0.0.1", dst="127.0.0.1", host=None, timeout=15):
    """One request on its own connection, from the peer address src, with the Host header host (default dst:port)."""
    h = dict(headers or {})
    if isinstance(body, (dict, list)):
        body = json.dumps(body).encode(); h.setdefault("Content-Type", "application/json")
    elif isinstance(body, str):
        body = body.encode()
    h["Host"] = host if host is not None else "%s:%d" % (dst, port)
    t = time.time()
    conn = http.client.HTTPConnection(dst, port, timeout=timeout, source_address=(src, 0))
    try:
        conn.request(method, path, body=body, headers=h)
        r = conn.getresponse(); data = r.read()
        return Resp(r.status, r.msg, data, time.time() - t)
    except Exception as e:
        return Resp(0, None, ("%s: %s" % (type(e).__name__, e)).encode(), time.time() - t)
    finally:
        conn.close()


def raw_send(port, head, body_chunks, src="127.0.0.1", timeout=20):
    """Sends a request byte by byte as given (for 32 MiB bodies and chunked bodies), reading the answer at the same
    time (a server may answer 413 before the body is all sent and then close). Returns (status, bytes read)."""
    try: s = socket.create_connection(("127.0.0.1", port), timeout=timeout, source_address=(src, 0))
    except Exception as e: return 0, ("%s: %s" % (type(e).__name__, e)).encode()
    got = bytearray()
    def sender():
        try:
            s.sendall(head)
            for c in body_chunks: s.sendall(c)
        except Exception:
            pass
    th = threading.Thread(target=sender, daemon=True); th.start()
    t = time.time()
    try:
        while time.time() - t < timeout:
            try: b = s.recv(65536)
            except socket.timeout: break
            except Exception: break
            if not b: break
            got += b
            if b"\r\n\r\n" in got:
                hdr = bytes(got).split(b"\r\n\r\n", 1)[0].decode("latin-1")
                m = re.search(r"(?im)^content-length:\s*(\d+)", hdr)
                if m and len(got) >= len(hdr) + 4 + int(m.group(1)): break
    finally:
        try: s.close()
        except Exception: pass
    m = re.match(rb"HTTP/1\.[01] (\d{3})", bytes(got))
    return (int(m.group(1)) if m else 0), bytes(got)


# ------------------------------------------------------------------------------------------------ the stand-ins
STANDIN = r'''# a stand-in llama-server for tests/starter_share.py: slow on the completion paths, records what reaches it
import sys, json, time, threading, http.server
port = int(sys.argv[sys.argv.index("--port") + 1])
QP = ("/v1/chat/completions", "/chat/completions", "/v1/completions", "/completions", "/completion")
lock = threading.Lock(); LOG = []; ACTIVE = []; MAXC = [0]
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
    def rec(self, raw=b""):
        r = {"method": self.command, "path": self.path, "raw": raw.decode("utf-8", "replace"), "t0": time.time(),
             "auth": self.headers.get("Authorization"), "key": self.headers.get("X-Api-Key")}
        with lock: LOG.append(r)
        return r
    def do_OPTIONS(self):
        self.rec(); self.send(200, {})
    def do_GET(self):
        p = self.path.split("?")[0]
        if p == "/__log":
            with lock: return self.send(200, {"log": LOG, "max": MAXC[0], "active": list(ACTIVE)})
        self.rec()
        if p in ("/health", "/v1/health"): return self.send(200, {"status": "ok"})
        if p in ("/v1/models", "/models"): return self.send(200, {"object": "list", "data": [{"id": "standin-model"}]})
        if p == "/metrics":
            return self.send(200, b"# HELP llamacpp:requests_processing Number of requests processing.\n# TYPE llamacpp:requests_processing gauge\nllamacpp:requests_processing 7\n# HELP llamacpp:requests_deferred Number of requests deferred.\n# TYPE llamacpp:requests_deferred gauge\nllamacpp:requests_deferred 9\n", "text/plain; version=0.0.4")
        if p == "/props": return self.send(200, {"standin": True})
        if p == "/slots": return self.send(200, [])
        return self.send(404, {"error": {"code": 404, "message": "File Not Found", "type": "not_found_error"}})
    def do_POST(self):
        p = self.path.split("?")[0]
        raw = self.body()
        if p == "/__reset":
            with lock: del LOG[:]; MAXC[0] = 0
            return self.send(200, {"ok": True})
        r = self.rec(raw)
        if p not in QP: return self.send(200, {"standin": p, "tokens": [1, 2, 3]})
        try: j = json.loads(raw.decode("utf-8"))
        except Exception: j = None
        j = j if isinstance(j, dict) else {}
        rid = str(j.get("x_id", "anon"))
        sl = float(j.get("x_sleep", 1.0))
        with lock:
            ACTIVE.append(rid); MAXC[0] = max(MAXC[0], len(ACTIVE))
        try:
            if j.get("stream"):
                self.send_response(200); self.send_header("Content-Type", "text/event-stream"); self.send_header("Connection", "close")
                self.end_headers(); self.close_connection = True
                for i in range(5):
                    self.wfile.write(("data: " + json.dumps({"x_id": rid, "i": i}) + "\n\n").encode()); self.wfile.flush()
                    time.sleep(sl / 5.0)
                self.wfile.write(b"data: [DONE]\n\n"); self.wfile.flush()
            else:
                time.sleep(sl)
                self.send(200, {"x_id": rid, "choices": [{"message": {"role": "assistant", "content": "answer " + rid}}]})
        finally:
            r["t1"] = time.time()
            with lock: ACTIVE.remove(rid)
print("Lantern: Qwen3.5-0.8B-Q4_K_M.gguf with 1000 MB memory", flush=True)
http.server.ThreadingHTTPServer.daemon_threads = True
http.server.ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
'''

FAKE_OPEN = "#!%s\nimport sys\nopen(%r, 'a').write(' '.join(sys.argv[1:]) + '\\n')\n"
FAKE_INHIBIT = "#!%s\nimport sys, time\nopen(%r, 'a').write(' '.join(sys.argv[1:]) + '\\n')\ntime.sleep(600)\n"

GO = shutil.which("go") or ("/usr/local/go/bin/go" if os.path.exists("/usr/local/go/bin/go") else None)
if not GO:
    print("STARTER SHARE CHECKS SKIPPED: no Go here to build tools/starter")
    sys.exit(0)

tmp = tempfile.mkdtemp(prefix="starter-share-")
procs = []


def cleanup():
    for p in procs:  # what this test started, by its pid
        try:
            if p.poll() is None: p.terminate()
        except Exception: pass
    for p in procs:
        try: p.wait(3)
        except Exception:
            try: p.kill()
            except Exception: pass
    # what those started in turn (the stand-in engine under each start script, the stand-in keep-awake): found by
    # their own path, which is inside this test's scratch folder, and nothing else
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

section("G")
binp = os.path.join(tmp, "Lantern-starter")
r = subprocess.run([GO, "build", "-o", binp, "."], cwd=STARTER, env=env0, capture_output=True, text=True)
ok("the starter builds (go build)", r.returncode == 0, r.stderr)
ok("tools/starter/share.go and share_test.go exist (f1: the new files)",
   os.path.isfile(os.path.join(STARTER, "share.go")) and os.path.isfile(os.path.join(STARTER, "share_test.go")))
try:
    old = subprocess.run(["git", "show", MAIN_BASE + ":tools/starter/main.go"], cwd=ROOT, capture_output=True, text=True)
    if old.returncode == 0:
        import difflib
        new = open(os.path.join(STARTER, "main.go")).read().splitlines()
        d = [l for l in difflib.unified_diff(old.stdout.splitlines(), new, lineterm="", n=0) if l[:1] in "+-" and not l.startswith(("+++", "---"))]
        added = [l for l in d if l.startswith("+")]
        ok("main.go's hook is at most 15 lines (lines added or changed against %s; ruling 17)" % MAIN_BASE, len(added) <= 15, "\n".join(d))
    else:
        print("NOTE [G] main.go's size of hook not checked: git show %s failed (%s)" % (MAIN_BASE, old.stderr.strip()))
except Exception as e:
    print("NOTE [G] main.go's size of hook not checked: %s" % e)


def make_folder(name):
    """A Lantern folder the starter finds beside itself: site/, kit/ with an engine and a small model, the starter."""
    d = os.path.join(tmp, name)
    site, kit = os.path.join(d, "site"), os.path.join(d, "kit")
    for sub in ("site", "kit/engine/linux", "kit/models", "kit/logs", "fake"):
        os.makedirs(os.path.join(d, sub))
    open(os.path.join(site, "index.html"), "w").write('<!doctype html><title>Lantern</title><script>var L={version: "9.9.9"};</script>stand-in page ' + name)
    open(os.path.join(site, "lantern-sw.js"), "w").write("// stand-in worker " + name)
    open(os.path.join(site, "get.html"), "w").write("<title>Get Lantern</title> stand-in " + name)
    open(os.path.join(site, "places.txt"), "w").write("Kyiv\t50.45\t30.52\n")
    eng = os.path.join(kit, "engine", "linux", "llama-server")
    open(eng, "w").write("#!/bin/sh\nexit 1\n"); os.chmod(eng, 0o755)
    open(os.path.join(kit, "models", "Qwen3.5-0.8B-Q4_K_M.gguf"), "wb").write(b"GGUF" + b"\0" * 64)
    open(os.path.join(kit, "standin_llama.py"), "w").write(STANDIN)
    open(os.path.join(kit, "start-lantern.sh"), "w").write('#!/bin/sh\nD=$(cd "$(dirname "$0")" && pwd)\nexec "%s" "$D/standin_llama.py" --port "${PORT:-8090}"\n' % sys.executable)
    for fname, text in (("xdg-open", FAKE_OPEN % (sys.executable, os.path.join(d, "opened.txt"))),
                        ("open", FAKE_OPEN % (sys.executable, os.path.join(d, "opened.txt"))),
                        ("systemd-inhibit", FAKE_INHIBIT % (sys.executable, os.path.join(d, "inhibit.txt")))):
        f = os.path.join(d, "fake", fname); open(f, "w").write(text); os.chmod(f, 0o755)
    shutil.copy(binp, os.path.join(d, "Lantern")); os.chmod(os.path.join(d, "Lantern"), 0o755)
    return d


def start(name, extra, idle="10m"):
    d = make_folder(name) if os.path.isfile(binp) else os.path.join(tmp, name)
    port, eport, wport = free_port(), free_port(), free_port()
    env = dict(env0, HOME=os.path.join(tmp, "home"), LANTERN_MEM_MB="1000", NO_PROXY="127.0.0.1,localhost", no_proxy="127.0.0.1,localhost",
               PATH=os.path.join(d, "fake") + os.pathsep + os.environ.get("PATH", ""))
    for k in ("DISPLAY", "WAYLAND_DISPLAY"): env.pop(k, None)
    os.makedirs(env["HOME"], exist_ok=True)
    exe = [os.path.join(d, "Lantern")]
    if os.environ.get("STARTER_SHARE_STANDIN") and "--share" in extra:  # only to try this test itself (see its header)
        exe = [sys.executable, os.environ["STARTER_SHARE_STANDIN"]]
    args = exe + ["--port", str(port), "--engine-port", str(eport), "--watch-port", str(wport), "--idle", idle] + extra
    out = open(os.path.join(tmp, name + ".out"), "w")
    try:
        p = subprocess.Popen(args, cwd=d, env=env, stdout=out, stderr=subprocess.STDOUT)
    except Exception as e:
        print("could not start %s: %s" % (name, e))
        p = subprocess.Popen([sys.executable, "-c", "import sys; sys.exit(9)"])
    procs.append(p)
    return {"name": name, "dir": d, "port": port, "eport": eport, "proc": p, "out": os.path.join(tmp, name + ".out"), "args": args}


def output(s):
    try: return open(s["out"], encoding="utf-8", errors="replace").read()
    except Exception: return ""


def engine_log(s):
    rr = req(s["eport"], "GET", "/__log", timeout=5)
    return rr.json() or {"log": [], "max": -1, "active": []}


def engine_reset(s):
    req(s["eport"], "POST", "/__reset", body={}, timeout=5)


def ready(s, secs=25):
    return wait_until(lambda: req(s["port"], "GET", "/health", timeout=2).status == 200, secs, s["proc"])


IPS = my_ipv4()
LAN = [a for a in IPS if not a.startswith("127.")]
LANIP = LAN[0] if LAN else None
PRIV = [a for a in IPS if is_private4(a)]
HOSTLABEL = socket.gethostname().split(".")[0]
DEV = ["127.0.0.%d" % i for i in range(2, 60)]  # devices: each its own peer address on this computer (ruling 2)
print("this computer's IPv4: %s; private: %s; a non-loopback peer: %s; %s.local" % (IPS, PRIV or "none", LANIP or "none", HOSTLABEL), flush=True)
if not PRIV:
    print("NOTE: this computer has no private IPv4 address, so no 'Phones and tablets on this Wi-Fi' line is expected, and the address opened has no share=")
if not LANIP:
    print("NOTE: this computer has no non-loopback IPv4 address: the checks from a peer that is not loopback are not run")

A = start("A", ["--share"])
C = start("C", ["--share", "--share-slots", "2", "--share-waiting", "2", "--share-max-tokens", "64"], idle="1s")
B = start("B", [], idle="1s")
BAD = [start("bad%s" % n, ["--share", "--share-slots", n, "--no-browser"]) for n in ("0", "9")]

# ------------------------------------------------------------------------------------------------ part N first: B
# (B stops itself when idle, as before; its checks are done while it is fresh)
section("N")
okB = ready(B)
ok("without --share the starter serves and its AI answers (as before)", okB, output(B)[-1500:])
pb = B["port"]
r = req(pb, "GET", "/v1/models")
ok("without --share an API path needs no key (as before)", r.status == 200 and b"standin-model" in r.body, r)
r = req(pb, "GET", "/metrics")
ok("without --share /metrics is the engine's own (passed through, not answered by a front door)", r.status == 200 and b"llamacpp:requests_processing 7" in r.body, r)
r = req(pb, "GET", "/lantern-hub/queue")
ok("without --share /lantern-hub/queue is not answered (404, as any missing file)", r.status == 404, r)
r = req(pb, "POST", "/lantern-hub/pause", body={"paused": True})
ok("without --share POST /lantern-hub/pause is not answered (404)", r.status == 404, r)
r = req(pb, "GET", "/", host="%s.local:%d" % (HOSTLABEL, pb))
ok("without --share a Host of %s.local is refused 403 (as before: own names only)" % HOSTLABEL, r.status == 403, r)
if LANIP:
    r = req(pb, "GET", "/", host="%s:%d" % (LANIP, pb))
    ok("without --share a Host of this computer's %s is refused 403 (as before)" % LANIP, r.status == 403, r)
    r = req(pb, "GET", "/health", dst=LANIP, src=LANIP, host="127.0.0.1:%d" % pb, timeout=3)
    ok("without --share nothing listens on %s (127.0.0.1 only, as before)" % LANIP, r.status == 0, r)
engine_reset(B)
res = [None] * 3
def _b(i):
    res[i] = req(pb, "POST", "/v1/chat/completions", body={"x_id": "nb%d" % i, "x_sleep": 1.0, "max_tokens": 5000}, src=DEV[0])
ths = [threading.Thread(target=_b, args=(i,)) for i in range(3)]
for t in ths: t.start()
for t in ths: t.join(20)
lg = engine_log(B)
ok("without --share three asks from one device are all answered, none refused (no queue, no 429)", all(x is not None and x.status == 200 for x in res), res)
ok("...and reach the engine at once, side by side (as before: max at once 3)", lg.get("max") == 3, lg.get("max"))
bodies = [json.loads(e["raw"]) for e in lg["log"] if e["path"] == "/v1/chat/completions" and e["raw"]]
ok("without --share max_tokens is passed as written (5000)", bodies and all(b.get("max_tokens") == 5000 for b in bodies), bodies)
r = req(pb, "GET", "/v1/models", headers={"Authorization": "Bearer WRONGWRONG"})
ok("without --share a stray Authorization changes nothing (200, as before)", r.status == 200, r)
outB = output(B)
ok("without --share no join code is printed", "Join code" not in outB and "Phones and tablets" not in outB, outB[-800:])
ok("without --share the address opened is http://127.0.0.1:<port>/ exactly (as before)",
   wait_until(lambda: open(os.path.join(B["dir"], "opened.txt")).read().split() == ["http://127.0.0.1:%d/" % pb], 5),
   open(os.path.join(B["dir"], "opened.txt")).read() if os.path.exists(os.path.join(B["dir"], "opened.txt")) else "nothing opened")
B_last = time.time()

# ------------------------------------------------------------------------------------------------ part P: A starts
section("P")
okA = ready(A)
ok("with --share the starter serves, and /health answers through it", okA, output(A)[-400:])
pa = A["port"]
wait_until(lambda: "Join code:" in output(A), 10, A["proc"])
outA = output(A)
m = re.findall(r"Join code: (\S+)\s*$", outA, re.M)
shown = m[-1] if m else ""
KEY = code_shape(shown)
ok("it prints 'Join code: ABCD-EFGH': 8 characters of %s, a dash after the fourth (spec 1)" % ALPHA, KEY != "", outA[-400:])
ok("...exactly once", len(m) == 1, m)
phones = re.findall(r"Phones and tablets on this Wi-Fi: (\S+)\s*$", outA, re.M)
want = ["http://%s:%d/" % (a, pa) for a in PRIV]
ok("it prints 'Phones and tablets on this Wi-Fi: http://<ip>:<port>/' for each private IPv4 of this computer, and no other (ruling 1; here: %s)" % (want or "none"),
   sorted(phones) == sorted(want), phones)
first = phones[0].split("//")[1].split(":")[0] if phones else (PRIV[0] if PRIV else None)
want_open = ("http://127.0.0.1:%d/?share=http://%s:%d/#join=%s" % (pa, first, pa, KEY)) if first else ("http://127.0.0.1:%d/#join=%s" % (pa, KEY))
opened_f = os.path.join(A["dir"], "opened.txt")
ok("it opens %s (f1; no share= without a private IPv4)" % (want_open.replace(KEY, "<code>") if KEY else want_open + "<code>"),
   wait_until(lambda: open(opened_f).read().split() == [want_open], 6, A["proc"]),
   open(opened_f).read() if os.path.exists(opened_f) else "nothing opened")
okC = ready(C)
ok("a second --share starter (C: --share-slots 2 --share-waiting 2 --share-max-tokens 64) starts", okC, output(C)[-400:])
wait_until(lambda: "Join code:" in output(C), 10, C["proc"])
mc = re.findall(r"Join code: (\S+)\s*$", output(C), re.M)
KEYC = code_shape(mc[-1]) if mc else ""
ok("each start makes a new code (A's and C's differ)", KEY and KEYC and KEY != KEYC, (KEY, KEYC))
# with no code printed, the checks below go on with a stand-in that no front door could take ("O" is not in the alphabet)
KEY, KEYC = KEY or "NOCODEOA", KEYC or "NOCODEOC"
for b in BAD:
    n = b["args"][b["args"].index("--share-slots") + 1]
    gone = wait_until(lambda: b["proc"].poll() is not None, 10)
    ok("--share-slots %s (outside 1 to 8) is refused: the starter stops with an error and serves nothing (ruling 13)" % n,
       gone and b["proc"].returncode != 0 and req(b["port"], "GET", "/health", timeout=2).status == 0, output(b)[-600:])

B_KEY = {"Authorization": "Bearer " + KEY}
X_KEY = {"X-Api-Key": KEY}
C_KEY = {"Authorization": "Bearer " + KEYC}

# ------------------------------------------------------------------------------------------------ part H: the Host guard
section("H")
if LANIP:
    r = req(pa, "GET", "/health", dst=LANIP, src=LANIP, host="%s:%d" % (LANIP, pa))
    ok("it listens on 0.0.0.0: answers at this computer's %s:%d" % (LANIP, pa), r.status == 200, r)
for host in ("127.0.0.1:%d" % pa, "localhost:%d" % pa, "[::1]:%d" % pa, "%s.local:%d" % (HOSTLABEL, pa)) + tuple("%s:%d" % (a, pa) for a in IPS):
    r = req(pa, "GET", "/", host=host)
    ok("Host %s is accepted (the page, 200)" % host, r.status == 200 and b"stand-in page A" in r.body, r)
for host in ("evil.example:%d" % pa, "evil.example", "127.0.0.1", "127.0.0.1:%d" % (pa + 1), "localhost.evil.example:%d" % pa,
             "%s.local.evil.example:%d" % (HOSTLABEL, pa), "%s.lan:%d" % (HOSTLABEL, pa), "", "10.9.8.7:%d" % pa):
    for path in ("/", "/health"):
        r = req(pa, "GET", path, host=host)
        ok("Host %r is refused 403 on %s (DNS rebinding)" % (host, path), r.status == 403 or (host == "" and r.status == 400), r)
r = req(pa, "GET", "/v1/models", headers=B_KEY, host="evil.example:%d" % pa)
ok("a foreign Host is refused 403 even with the right code, before the key is looked at (ruling 5)", r.status == 403, r)

# ------------------------------------------------------------------------------------------------ part S: /lantern-setup
section("S")
r = req(pa, "GET", "/lantern-setup/status")
ok("/lantern-setup/status from this computer (peer and Host loopback) answers, with no code (200 JSON)",
   r.status == 200 and isinstance(r.json(), dict) and r.json().get("starter"), r)
r = req(pa, "GET", "/lantern-setup/status", host="localhost:%d" % pa, src=DEV[5])
ok("...from peer %s (loopback) with Host localhost too" % DEV[5], r.status == 200, r)
r = req(pa, "GET", "/lantern-setup/status", host="%s.local:%d" % (HOSTLABEL, pa))
ok("/lantern-setup/status with Host %s.local (not loopback) is refused 403, even from a loopback peer" % HOSTLABEL, r.status == 403, r)
r = req(pa, "GET", "/lantern-setup/status", headers=B_KEY, host="%s.local:%d" % (HOSTLABEL, pa))
ok("...and the code does not open it (403)", r.status == 403, r)
if LANIP:
    r = req(pa, "GET", "/lantern-setup/status", dst=LANIP, src=LANIP, host="%s:%d" % (LANIP, pa))
    ok("/lantern-setup/status from a peer that is not loopback (%s) is refused 403" % LANIP, r.status == 403, r)
    r = req(pa, "GET", "/lantern-setup/status", dst=LANIP, src=LANIP, host="127.0.0.1:%d" % pa, headers=B_KEY)
    ok("...even when it says Host 127.0.0.1 and carries the code (403)", r.status == 403, r)
    r = req(pa, "POST", "/lantern-setup/stop", body={}, dst=LANIP, src=LANIP, host="127.0.0.1:%d" % pa, headers=B_KEY)
    ok("POST /lantern-setup/stop from a peer that is not loopback is refused 403 (and Lantern keeps running)",
       r.status == 403 and (time.sleep(0.6) or A["proc"].poll() is None), r)
    r = req(pa, "GET", "/lantern-setup/status", dst=LANIP, src="127.0.0.1", host="%s:%d" % (LANIP, pa))
    ok("/lantern-setup/status from a loopback peer with Host %s (not loopback) is refused 403" % LANIP, r.status == 403, r)
r = req(pa, "POST", "/lantern-setup/choose", body={"id": "library"}, headers={"Origin": "http://evil.example"})
ok("POST /lantern-setup/choose from another site's page (Origin evil.example) is refused 403", r.status == 403, r)

# ------------------------------------------------------------------------------------------------ part F: static files
section("F")
PEER = (LANIP, LANIP, "%s:%d" % (LANIP, pa)) if LANIP else (DEV[6], "127.0.0.1", "%s.local:%d" % (HOSTLABEL, pa))
for path, want_b in (("/", b"stand-in page A"), ("/index.html", b"stand-in page A"), ("/lantern-sw.js", b"stand-in worker A"),
                     ("/get.html", b"stand-in A"), ("/places.txt", b"Kyiv")):
    r = req(pa, "GET", path, src=PEER[0], dst=PEER[1], host=PEER[2])
    # (mended by the lead, 2026-12-17) /index.html is answered as serveFile answers it without --share: Go's own 301 to "./"
    # (f1: "Static files: no key (as serveFile)"); the check as first written wanted 200 there.
    if path == "/index.html":
        ok("static file /index.html from a device with no code: as serveFile, 301 to ./ (no 401)", r.status == 301 and r.h("Location") == "./", r)
        continue
    ok("static file %s from a device with no code: 200 (f1: as serveFile; spec 8's owed list)" % path, r.status == 200 and want_b in r.body, r)
r = req(pa, "GET", "/no-such-file.txt", src=PEER[0], dst=PEER[1], host=PEER[2])
ok("a missing file: 404 (not 401, not the page)", r.status == 404, r)
r = req(pa, "GET", "/../kit/start-lantern.sh", src=PEER[0], dst=PEER[1], host=PEER[2])
ok("a path out of the site folder does not give the kit's files", r.status != 200 and b"standin_llama" not in r.body, r)
r = req(pa, "GET", "/%2e%2e/kit/standin_llama.py", src=PEER[0], dst=PEER[1], host=PEER[2])
ok("...nor an escaped one", r.status != 200 and b"ThreadingHTTPServer" not in r.body, r)

# ------------------------------------------------------------------------------------------------ part K: the code
section("K")
engine_reset(A)
for path in ("/health", "/v1/health"):
    r = req(pa, "GET", path, src=PEER[0], dst=PEER[1], host=PEER[2])
    ok("%s with no code: 200 (llama-server's public paths)" % path, r.status == 200, r)
NEED = [("GET", "/v1/models"), ("GET", "/models"), ("GET", "/props"), ("GET", "/slots"), ("GET", "/metrics"),
        ("POST", "/tokenize"), ("POST", "/detokenize"), ("POST", "/embedding"), ("POST", "/embeddings"), ("POST", "/infill"),
        ("POST", "/apply-template"), ("POST", "/rerank"), ("POST", "/reranking"), ("POST", "/v1/embeddings"),
        ("GET", "/lantern-hub/queue")] + [("POST", p) for p in QPATHS]
for meth, path in NEED:
    r = req(pa, meth, path + ("?probe=nokey" if meth == "GET" else ""), body={"x_id": "nokey", "x_sleep": 0} if meth == "POST" else None,
            src=PEER[0], dst=PEER[1], host=PEER[2])
    ok("%s %s with no code: 401 with llama-server's body (ruling 4)" % (meth, path),
       r.status == 401 and r.json() == BODY_401 and (r.h("Content-Type") or "").startswith("application/json"), r)
r = req(pa, "POST", "/lantern-hub/pause", body={"paused": True})
ok("POST /lantern-hub/pause with no code, from this computer: 401", r.status == 401 and r.json() == BODY_401, r)
lg = engine_log(A)
ok("none of the refused asks reached the engine", not [e for e in lg["log"] if "nokey" in e["path"] or "nokey" in e.get("raw", "")],
   [e["path"] for e in lg["log"]])
for label, hd in (("Authorization: Bearer", B_KEY), ("X-Api-Key", X_KEY)):
    r = req(pa, "GET", "/v1/models", headers=hd, src=PEER[0], dst=PEER[1], host=PEER[2])
    ok("GET /v1/models with the code by %s: 200, the engine's answer" % label, r.status == 200 and b"standin-model" in r.body, r)
    r = req(pa, "POST", "/v1/chat/completions", body={"x_id": "k-" + label[:5], "x_sleep": 0}, headers=hd, src=PEER[0], dst=PEER[1], host=PEER[2])
    ok("POST /v1/chat/completions with the code by %s: 200, answered by the engine" % label, r.status == 200 and b"answer k-" in r.body, r)
    r = req(pa, "GET", "/lantern-hub/queue", headers=hd, src=PEER[0], dst=PEER[1], host=PEER[2])
    ok("GET /lantern-hub/queue with the code by %s: 200" % label, r.status == 200 and isinstance(r.json(), dict), r)
    r = req(pa, "GET", "/metrics", headers=hd, src=PEER[0], dst=PEER[1], host=PEER[2])
    ok("GET /metrics with the code by %s: 200" % label, r.status == 200, r)
WRONG = [("one character off, by Bearer", {"Authorization": "Bearer " + one_off(KEY)}),
         ("one character off, by X-Api-Key", {"X-Api-Key": one_off(KEY)}),
         ("with its dash (ABCD-EFGH), by Bearer", {"Authorization": "Bearer " + KEY[:4] + "-" + KEY[4:]}),
         ("with its dash, by X-Api-Key", {"X-Api-Key": KEY[:4] + "-" + KEY[4:]}),
         ("in lower case, by Bearer", {"Authorization": "Bearer " + KEY.lower()}),
         ("in lower case, by X-Api-Key", {"X-Api-Key": KEY.lower()}),
         ("its first 7 characters", {"Authorization": "Bearer " + KEY[:7]}),
         ("with a ninth character", {"Authorization": "Bearer " + KEY + "A"}),
         ("empty after Bearer", {"Authorization": "Bearer "}),
         ("as HTTP Basic", {"Authorization": "Basic " + base64.b64encode(("lantern:" + KEY).encode()).decode()}),
         ("the other starter's (C's) code", {"Authorization": "Bearer " + (KEYC or "ZZZZZZZZ")}),
         ("only in a cookie", {"Cookie": "lantern-join=" + KEY})]
for label, hd in WRONG:
    r = req(pa, "GET", "/v1/models", headers=hd, src=PEER[0], dst=PEER[1], host=PEER[2])
    ok("the code %s: 401" % label, r.status == 401 and r.json() == BODY_401, r)
for q in ("?api_key=", "?key=", "?join=", "?token="):
    r = req(pa, "GET", "/v1/models" + q + KEY, src=PEER[0], dst=PEER[1], host=PEER[2])
    ok("the code only in the query string (%s): 401" % q.strip("?="), r.status == 401 and r.json() == BODY_401, r)

# ------------------------------------------------------------------------------------------------ part C: CORS
section("C")
ALLOWED = ["http://%s:%d" % (LANIP, pa)] if LANIP else []
ALLOWED += ["http://%s.local:%d" % (HOSTLABEL, pa), "http://127.0.0.1:%d" % pa, "http://localhost:%d" % pa]
for o in ALLOWED:
    r = req(pa, "GET", "/v1/models", headers=dict(B_KEY, Origin=o))
    ok("Origin %s (an allowed host): 200, Access-Control-Allow-Origin echoed, Vary: Origin" % o,
       r.status == 200 and r.h("Access-Control-Allow-Origin") == o and "origin" in tokens(r.h("Vary")), r)
    ok("...and no credentials allowed (no Access-Control-Allow-Credentials)", r.status == 200 and r.h("Access-Control-Allow-Credentials") is None, r)
o = ALLOWED[0]
r = req(pa, "GET", "/v1/models", headers={"Origin": o})
ok("an allowed Origin with no code: 401, still with Access-Control-Allow-Origin, so the page can read it (ruling 6)",
   r.status == 401 and r.h("Access-Control-Allow-Origin") == o, r)
engine_reset(A)
r = req(pa, "OPTIONS", "/v1/chat/completions", headers={"Origin": o, "Access-Control-Request-Method": "POST",
                                                       "Access-Control-Request-Headers": "content-type,x-api-key"})
ok("preflight from an allowed Origin, no code: 200 or 204 (ruling 6)", r.status in (200, 204), r)
ok("...Access-Control-Allow-Origin echoed and Vary: Origin", r.h("Access-Control-Allow-Origin") == o and "origin" in tokens(r.h("Vary")), r)
ok("...Access-Control-Allow-Methods allows GET, POST, OPTIONS", {"get", "post", "options"} <= tokens(r.h("Access-Control-Allow-Methods")), r)
ok("...Access-Control-Allow-Headers allows Content-Type, Authorization, X-Api-Key (by name, not *)",
   {"content-type", "authorization", "x-api-key"} <= tokens(r.h("Access-Control-Allow-Headers")), r)
ok("...no Access-Control-Allow-Credentials", r.status in (200, 204) and r.h("Access-Control-Allow-Credentials") is None, r)
ok("...answered by the front door, not passed to the engine", not [e for e in engine_log(A)["log"] if e["method"] == "OPTIONS"], engine_log(A)["log"])
r = req(pa, "POST", "/v1/chat/completions", body={"x_id": "cors-ok", "x_sleep": 0}, headers=dict(X_KEY, Origin=o))
ok("POST from an allowed Origin with the code: 200 and Access-Control-Allow-Origin", r.status == 200 and r.h("Access-Control-Allow-Origin") == o, r)
r = req(pa, "POST", "/v1/chat/completions", body={"x_id": "cors-noorigin", "x_sleep": 0}, headers=B_KEY)
ok("POST with no Origin at all (a program, not a page) with the code: 200", r.status == 200, r)
FOREIGN = ["http://evil.example", "http://evil.example:%d" % pa, "null", "http://127.0.0.1:%d" % (pa + 1), "https://127.0.0.1:%d" % pa,
           "http://%s.local.evil.example:%d" % (HOSTLABEL, pa), "http://localhost:%d.evil.example" % pa]
engine_reset(A)
for fo in FOREIGN:
    r = req(pa, "GET", "/health", headers={"Origin": fo})
    ok("Origin %s: GET answered with no Access-Control-Allow-Origin" % fo, r.status == 200 and r.h("Access-Control-Allow-Origin") is None, r)
    r = req(pa, "OPTIONS", "/v1/chat/completions", headers={"Origin": fo, "Access-Control-Request-Method": "POST",
                                                            "Access-Control-Request-Headers": "content-type,x-api-key"})
    ok("Origin %s: preflight answered with no Access-Control-Allow-Origin" % fo, r.status != 0 and r.h("Access-Control-Allow-Origin") is None, r)
    r = req(pa, "POST", "/v1/chat/completions", body={"x_id": "foreign", "x_sleep": 0}, headers=dict(B_KEY, Origin=fo))
    ok("Origin %s: a POST with the right code is refused 403" % fo, r.status == 403 and r.h("Access-Control-Allow-Origin") is None, r)
r = req(pa, "POST", "/lantern-hub/pause", body={"paused": True}, headers=dict(B_KEY, Origin="http://evil.example"))
ok("Origin evil.example: POST /lantern-hub/pause from this computer with the code is refused 403", r.status == 403, r)
ok("no foreign-Origin POST reached the engine", not [e for e in engine_log(A)["log"] if "foreign" in e.get("raw", "")], engine_log(A)["log"])
r = req(pa, "GET", "/lantern-hub/queue", headers=B_KEY)
ok("...and the pause did not take (paused false)", (r.json() or {}).get("paused") is False, r)

# ------------------------------------------------------------------------------------------------ part Q: the queue
section("Q")
engine_reset(A)
def ask(store, key, port, dev, rid, sleep, path="/v1/chat/completions", hd=None, extra=None):
    b = {"x_id": rid, "x_sleep": sleep, "messages": [{"role": "user", "content": "q " + rid}]}
    b.update(extra or {})
    store[key] = req(port, "POST", path, body=b, headers=hd or B_KEY, src=dev, timeout=40)
def bg(*a, **k):
    t = threading.Thread(target=ask, args=a, kwargs=k, daemon=True); t.start(); return t
def active(s):
    return engine_log(s).get("active", [])
R = {}
dA, dB, dC, dD = DEV[10], DEV[11], DEV[12], DEV[13]
th = [bg(R, "a1", A["port"], dA, "a1", 6.0)]
ok("device A's first ask is answered at once", wait_until(lambda: "a1" in active(A), 5, A["proc"]), engine_log(A))
th.append(bg(R, "a2", pa, dA, "a2", 0.3)); time.sleep(0.4)
th.append(bg(R, "b1", pa, dB, "b1", 0.3)); time.sleep(0.4)
ok("with one slot, device A's second ask and device B's ask wait (the engine has only a1)", active(A) == ["a1"], active(A))
r = req(pa, "POST", "/v1/chat/completions", body={"x_id": "a3", "x_sleep": 0}, headers=B_KEY, src=dA, timeout=5)
ok("device A's third ask (one answered, one waiting): 429 at once with the exact message (ruling 4)",
   r.status == 429 and r.json() == BODY_429 and (r.h("Content-Type") or "").startswith("application/json") and r.secs < 2, r)
r = req(pa, "POST", "/completion", body={"x_id": "a3b", "x_sleep": 0}, headers=X_KEY, src=dA, timeout=5)
ok("...the limit is the device's, whatever the path or the header (/completion, X-Api-Key: 429)", r.status == 429 and r.json() == BODY_429, r)
r = req(pa, "GET", "/metrics", headers=B_KEY, src=dC)
mt = parse_metrics(r.body.decode("utf-8", "replace"))
ok("GET /metrics: 200, text/plain, answered by the front door (ruling 10)",
   r.status == 200 and (r.h("Content-Type") or "").startswith("text/plain") and mt.get("llamacpp:requests_processing") != "7", r)
ok("/metrics: llamacpp:requests_processing 1 and llamacpp:requests_deferred 2 (a1 answering; a2, b1 waiting)",
   mt.get("llamacpp:requests_processing") == "1" and mt.get("llamacpp:requests_deferred") == "2", r.body)
ok("/metrics: # HELP and # TYPE ... gauge lines for both (ruling 10)",
   all(("HELP", n) in mt and mt.get(("TYPE", n), "").strip() == "gauge" for n in ("llamacpp:requests_processing", "llamacpp:requests_deferred")), r.body)
ok("/metrics was not passed to the engine", not [e for e in engine_log(A)["log"] if e["path"].startswith("/metrics")], "")
def queue(dev, port=None, key=None):
    rr = req(port or pa, "GET", "/lantern-hub/queue", headers=key or B_KEY, src=dev)
    return rr.status, rr.json(), rr
st, qa, rr = queue(dA)
ok("GET /lantern-hub/queue: 200, JSON with exactly answering, waiting, ahead, yours, paused (ruling 11)",
   st == 200 and isinstance(qa, dict) and set(qa) == {"answering", "waiting", "ahead", "yours", "paused"}, rr)
ok("...numbers as numbers and paused as true/false", isinstance(qa, dict) and all(type(qa.get(k)) is int for k in ("answering", "waiting", "ahead", "yours")) and type(qa.get("paused")) is bool, qa)
ok("...for device A: answering 1, waiting 2, yours 1 (a2), ahead 1 (b1 goes first: round robin), paused false",
   qa == {"answering": 1, "waiting": 2, "yours": 1, "ahead": 1, "paused": False}, qa)
st, qb, rr = queue(dB)
ok("...for device B: yours 1, ahead 0 (its turn is next)", qb == {"answering": 1, "waiting": 2, "yours": 1, "ahead": 0, "paused": False}, qb)
st, qc, rr = queue(dC)
ok("...for a device with nothing asked: yours 0, ahead 0", qc == {"answering": 1, "waiting": 2, "yours": 0, "ahead": 0, "paused": False}, qc)
r = req(pa, "GET", "/v1/models", headers=B_KEY, src=dA, timeout=5)
ok("while device A waits, its other API requests pass at once (GET /v1/models in under a second)", r.status == 200 and r.secs < 1.0, r)
r = req(pa, "POST", "/tokenize", body={"content": "hello"}, headers=B_KEY, src=dA, timeout=5)
ok("...and POST /tokenize (not a queued path) passes at once", r.status == 200 and r.secs < 1.0, r)
# a waiting ask whose connection closes leaves the queue
body = json.dumps({"x_id": "d1", "x_sleep": 0.2}).encode()
try:
    s = socket.create_connection(("127.0.0.1", pa), timeout=5, source_address=(dD, 0))
except Exception:
    s = socket.socket()  # nothing listens: the checks below fail by name
try: s.sendall(("POST /v1/chat/completions HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nAuthorization: Bearer %s\r\nContent-Type: application/json\r\n"
           "Content-Length: %d\r\n\r\n" % (pa, KEY, len(body))).encode() + body)
except Exception: pass
ok("device D's ask waits (deferred 3)", wait_until(lambda: parse_metrics(req(pa, "GET", "/metrics", headers=B_KEY).body.decode()).get("llamacpp:requests_deferred") == "3", 3, A["proc"]), "")
s.close()
ok("device D closes its connection while waiting: its ask leaves the queue within 2 s (deferred back to 2; ruling 8)",
   wait_until(lambda: parse_metrics(req(pa, "GET", "/metrics", headers=B_KEY).body.decode()).get("llamacpp:requests_deferred") == "2", 2.5, A["proc"]), "")
st, qd, rr = queue(dD)
ok("...and device D has nothing waiting (yours 0)", isinstance(qd, dict) and qd.get("yours") == 0, qd)
th.append(bg(R, "d2", pa, dD, "d2", 0.3)); time.sleep(0.3)
ok("...so device D may ask again: not 429 (waits)", "d2" not in R, R.get("d2"))
for t in th: t.join(40)
lg = engine_log(A)
order = [e["raw"] and json.loads(e["raw"]).get("x_id") for e in lg["log"] if e["path"] == "/v1/chat/completions"]
ok("every waiting ask was answered in turn (a1, a2, b1, d2: 200)", all(R.get(k) is not None and R[k].status == 200 and ("answer " + k).encode() in R[k].body
                                                                       for k in ("a1", "a2", "b1", "d2")), R)
ok("round robin: device B's ask was answered before device A's second, though it came after it", "b1" in order and "a2" in order and order.index("b1") < order.index("a2"), order)
ok("the closed ask d1 never reached the engine", "d1" not in order, order)
ok("at most one ask (--share-slots default 1) reached the engine at once", lg.get("max") == 1, lg.get("max"))
# each of the five queued paths waits its turn; a burst from many devices
engine_reset(A)
R2 = {}
th = [bg(R2, "hold", pa, DEV[20], "hold", 2.5)]
wait_until(lambda: "hold" in active(A), 5, A["proc"])
for i, p in enumerate(QPATHS):
    th.append(bg(R2, p, pa, DEV[21 + i], "p%d" % i, 0.2, path=p))
time.sleep(0.6)
mt = parse_metrics(req(pa, "GET", "/metrics", headers=B_KEY).body.decode("utf-8", "replace"))
ok("each of %s waits its turn (5 deferred behind one answering)" % ", ".join(QPATHS),
   mt.get("llamacpp:requests_processing") == "1" and mt.get("llamacpp:requests_deferred") == "5", mt)
for t in th: t.join(40)
lg = engine_log(A)
ok("...all answered (200), never more than one at once", all(R2.get(k) is not None and R2[k].status == 200 for k in ["hold"] + QPATHS) and lg.get("max") == 1, (R2, lg.get("max")))
mt = parse_metrics(req(pa, "GET", "/metrics", headers=B_KEY).body.decode("utf-8", "replace"))
ok("/metrics when all is answered: processing 0, deferred 0", mt.get("llamacpp:requests_processing") == "0" and mt.get("llamacpp:requests_deferred") == "0", mt)
# streaming through the queue
engine_reset(A)
conn = http.client.HTTPConnection("127.0.0.1", pa, timeout=15, source_address=(DEV[30], 0))
t0 = time.time()
first_at, rest = None, b""
try:
    conn.request("POST", "/v1/chat/completions", body=json.dumps({"x_id": "st", "x_sleep": 2.0, "stream": True}),
                 headers=dict(B_KEY, **{"Content-Type": "application/json"}))
    rs = conn.getresponse()
    rest = rs.read1(65536)
    first_at = time.time() - t0
    while True:
        more = rs.read1(65536)
        if not more: break
        rest += more
except Exception as e:
    rest = str(e).encode()
conn.close()
ok("a streamed answer passes chunk by chunk (first data in under 1.2 s of a 2 s stream; ruling 16)",
   first_at is not None and first_at < 1.2 and b"[DONE]" in rest, (first_at, rest[:200]))
# bodies over 32 MiB
engine_reset(A)
head = ("POST /v1/chat/completions HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nAuthorization: Bearer %s\r\nContent-Type: application/json\r\n"
        "Content-Length: %d\r\nConnection: close\r\n\r\n" % (pa, KEY, MIB32 + 1)).encode()
pad = b'{"x_id":"big","x_sleep":0,"pad":"' + b"x" * (MIB32 + 1 - len(b'{"x_id":"big","x_sleep":0,"pad":"') - 2) + b'"}'
st, got = raw_send(pa, head, [pad[i:i + (1 << 20)] for i in range(0, len(pad), 1 << 20)], src=DEV[31])
ok("a body of 32 MiB + 1 byte (by Content-Length): 413 (ruling 7)", st == 413, got[:300])
headc = ("POST /v1/chat/completions HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nAuthorization: Bearer %s\r\nContent-Type: application/json\r\n"
         "Transfer-Encoding: chunked\r\nConnection: close\r\n\r\n" % (pa, KEY)).encode()
chunks = []
for i in range(0, len(pad), 1 << 20):
    c = pad[i:i + (1 << 20)]; chunks.append(b"%x\r\n" % len(c) + c + b"\r\n")
chunks.append(b"0\r\n\r\n")
st, got = raw_send(pa, headc, chunks, src=DEV[32])
ok("a chunked body over 32 MiB (no Content-Length): 413", st == 413, got[:300])
time.sleep(0.3)
ok("neither big body reached the engine", not [e for e in engine_log(A)["log"] if "big" in e.get("raw", "")[:40]], "")
r = req(pa, "POST", "/v1/chat/completions", body={"x_id": "mib", "x_sleep": 0, "pad": "y" * (1 << 20)}, headers=B_KEY, src=DEV[33])
ok("a body of 1 MiB is answered (200)", r.status == 200, r)

# ------------------------------------------------------------------------------------------------ part T: max tokens
section("T")
engine_reset(A)
msgs = [{"role": "user", "content": "unchanged? \u00e9"}]
r = req(pa, "POST", "/v1/chat/completions", body={"x_id": "t0", "x_sleep": 0, "max_tokens": 5000, "messages": msgs}, headers=B_KEY)
r2 = req(pa, "POST", "/v1/chat/completions", body={"x_id": "t1", "x_sleep": 0, "messages": msgs}, headers=B_KEY)
got = {json.loads(e["raw"])["x_id"]: json.loads(e["raw"]) for e in engine_log(A)["log"] if e["path"] == "/v1/chat/completions"}
ok("A (no --share-max-tokens): max_tokens 5000 reaches the engine as written, the body otherwise unchanged",
   r.status == 200 and got.get("t0") == {"x_id": "t0", "x_sleep": 0, "max_tokens": 5000, "messages": msgs}, got.get("t0"))
ok("A: no max_tokens added when absent", r2.status == 200 and got.get("t1") == {"x_id": "t1", "x_sleep": 0, "messages": msgs}, got.get("t1"))
pc = C["port"]
engine_reset(C)
cases = [("/v1/chat/completions", {"x_id": "c0", "x_sleep": 0, "max_tokens": 1000, "messages": msgs, "temperature": 0.2}),
         ("/v1/chat/completions", {"x_id": "c1", "x_sleep": 0, "messages": msgs}),
         ("/v1/chat/completions", {"x_id": "c2", "x_sleep": 0, "max_tokens": 10, "messages": msgs}),
         ("/completion", {"x_id": "c3", "x_sleep": 0, "prompt": "hi", "n_predict": 500}),
         ("/v1/completions", {"x_id": "c4", "x_sleep": 0, "prompt": "hi", "max_tokens": 64}),
         ("/completion", {"x_id": "c5", "x_sleep": 0, "prompt": "hi", "n_predict": 500, "max_tokens": 900})]
for i, (p, b) in enumerate(cases):
    rr = req(pc, "POST", p, body=b, headers=C_KEY, src=DEV[40 + i])
    ok("C %s %s: 200" % (p, b.get("x_id")), rr.status == 200, rr)
rr = req(pc, "POST", "/completion", body="this is not JSON {", headers=dict(C_KEY, **{"Content-Type": "text/plain"}), src=DEV[47])
lgc = engine_log(C)["log"]
got = {}
for e in lgc:
    try: got[json.loads(e["raw"])["x_id"]] = json.loads(e["raw"])
    except Exception: pass
def rest_of(b): return {k: v for k, v in b.items() if k not in ("max_tokens", "n_predict")}
ok("--share-max-tokens 64: max_tokens 1000 lowered to 64, the rest of the body unchanged (ruling 12)",
   got.get("c0", {}).get("max_tokens") == 64 and rest_of(got.get("c0", {})) == rest_of(cases[0][1]), got.get("c0"))
ok("--share-max-tokens 64: max_tokens added (64) when absent", got.get("c1", {}).get("max_tokens") == 64 and rest_of(got.get("c1", {})) == rest_of(cases[1][1]), got.get("c1"))
ok("--share-max-tokens 64: max_tokens 10 kept (lowered only, never raised)", got.get("c2", {}).get("max_tokens") == 10, got.get("c2"))
c3 = got.get("c3", {})
ok("--share-max-tokens 64: /completion's n_predict 500 lowered to 64, and max_tokens there and at most 64",
   c3.get("n_predict") == 64 and isinstance(c3.get("max_tokens"), int) and 0 < c3["max_tokens"] <= 64, c3)
ok("--share-max-tokens 64: max_tokens 64 left as 64", got.get("c4", {}).get("max_tokens") == 64, got.get("c4"))
ok("--share-max-tokens 64: both n_predict 500 and max_tokens 900 lowered to 64", got.get("c5", {}).get("max_tokens") == 64 and got.get("c5", {}).get("n_predict") == 64, got.get("c5"))
# (mended by the lead, 2026-12-17, ruling R18 after the third review: with a cap set the cap fails closed; ruling 12's
# pass-through holds only with the cap at 0. As first written this check wanted the body passed unchanged.)
ok("--share-max-tokens 64: a body that is not JSON is refused 400 and does not reach the engine (ruling R18)",
   rr.status == 400 and not any(e["raw"] == "this is not JSON {" for e in lgc), (rr, [e["raw"][:60] for e in lgc]))

# ------------------------------------------------------------------------------------------------ part Q2: slots and waiting on C
section("Q2")
engine_reset(C)
R3 = {}
th = [bg(R3, "s%d" % i, pc, DEV[50 + i], "s%d" % i, 1.5, hd=C_KEY) for i in range(4)]
time.sleep(0.7)
mt = parse_metrics(req(pc, "GET", "/metrics", headers=C_KEY).body.decode("utf-8", "replace"))
ok("--share-slots 2: four devices at once, two answered and two waiting (/metrics 2 and 2)",
   mt.get("llamacpp:requests_processing") == "2" and mt.get("llamacpp:requests_deferred") == "2", mt)
for t in th: t.join(30)
lg = engine_log(C)
ok("--share-slots 2: all four answered, never more than two at the engine at once, and two at once (max 2)",
   all(R3.get("s%d" % i) is not None and R3["s%d" % i].status == 200 for i in range(4)) and lg.get("max") == 2, (lg.get("max"), R3))
engine_reset(C)
R4 = {}
dX, dW = DEV[56], DEV[57]
th = [bg(R4, "x1", pc, dX, "x1", 4.0, hd=C_KEY)]
wait_until(lambda: "x1" in active(C), 5, C["proc"])
th.append(bg(R4, "w1", pc, dW, "w1", 4.0, hd=C_KEY))
wait_until(lambda: "w1" in active(C), 5, C["proc"])
th.append(bg(R4, "w2", pc, dW, "w2", 0.2, hd=C_KEY)); time.sleep(0.3)
th.append(bg(R4, "w3", pc, dW, "w3", 0.2, hd=C_KEY)); time.sleep(0.4)
ok("--share-waiting 2: device W's third ask (one answered, two waiting) is not refused", "w3" not in R4, R4.get("w3"))
r = req(pc, "POST", "/v1/chat/completions", body={"x_id": "w4", "x_sleep": 0}, headers=C_KEY, src=dW, timeout=5)
ok("--share-waiting 2: device W's fourth ask: 429 with the exact message", r.status == 429 and r.json() == BODY_429, r)
for t in th: t.join(30)
ok("--share-waiting 2: x1, w1, w2, w3 all answered", all(R4.get(k) is not None and R4[k].status == 200 for k in ("x1", "w1", "w2", "w3")), R4)
C_last = time.time()

# ------------------------------------------------------------------------------------------------ part Z: pause
section("Z")
engine_reset(A)
if LANIP:
    r = req(pa, "POST", "/lantern-hub/pause", body={"paused": True}, headers=B_KEY, dst=LANIP, src=LANIP, host="%s:%d" % (LANIP, pa))
    ok("POST /lantern-hub/pause from a peer that is not loopback, with the code: refused 403 (ruling 9)", r.status == 403, r)
    st, q0, rr = queue("127.0.0.1")
    ok("...and it did not pause", isinstance(q0, dict) and q0.get("paused") is False, q0)
R5 = {}
th = [bg(R5, "e1", pa, DEV[34], "e1", 3.0)]
wait_until(lambda: "e1" in active(A), 5, A["proc"])
th.append(bg(R5, "f1", pa, DEV[35], "f1", 0.2)); time.sleep(0.4)
r = req(pa, "POST", "/lantern-hub/pause", body={"paused": True}, headers=B_KEY)
ok("POST /lantern-hub/pause {\"paused\":true} from this computer with the code: 2xx (ruling 9)", 200 <= r.status < 300, r)
st, qz, rr = queue(DEV[36])
ok("GET /lantern-hub/queue says paused true", isinstance(qz, dict) and qz.get("paused") is True, qz)
r = req(pa, "POST", "/v1/chat/completions", body={"x_id": "g1", "x_sleep": 0}, headers=B_KEY, src=DEV[36], timeout=5)
ok("paused: a new ask gets 429 with the paused message, at once (never 503)", r.status == 429 and r.json() == BODY_PAUSED and r.secs < 2, r)
r = req(pa, "POST", "/completion", body={"x_id": "g1b", "x_sleep": 0}, headers=X_KEY, src=DEV[37], timeout=5)
ok("paused: the same on /completion", r.status == 429 and r.json() == BODY_PAUSED, r)
r = req(pa, "GET", "/v1/models", headers=B_KEY, src=DEV[36], timeout=5)
ok("paused: other API requests still pass (GET /v1/models 200)", r.status == 200, r)
for t in th: t.join(20)
ok("paused: the ask answered and the one already waiting are still answered (e1, f1: 200)", all(R5.get(k) is not None and R5[k].status == 200 for k in ("e1", "f1")), R5)
r = req(pa, "POST", "/lantern-hub/pause", body={"paused": False}, headers=X_KEY)
ok("POST /lantern-hub/pause {\"paused\":false}: 2xx", 200 <= r.status < 300, r)
st, qz, rr = queue(DEV[36])
ok("...paused false again", isinstance(qz, dict) and qz.get("paused") is False, qz)
r = req(pa, "POST", "/v1/chat/completions", body={"x_id": "g2", "x_sleep": 0}, headers=B_KEY, src=DEV[36], timeout=10)
ok("...and a new ask is answered (200)", r.status == 200 and b"answer g2" in r.body, r)
ok("the asks refused while paused never reached the engine", not [e for e in engine_log(A)["log"] if '"g1' in e.get("raw", "")], "")

# ------------------------------------------------------------------------------------------------ part G2: go vet, go test (while A, B and C sit idle)
section("G")
vt = {}
def govet():
    vt["vet"] = subprocess.run([GO, "vet", "./..."], cwd=STARTER, env=env0, capture_output=True, text=True)
    vt["test"] = subprocess.run([GO, "test", "-count=1", "./..."], cwd=STARTER, env=env0, capture_output=True, text=True)
gth = threading.Thread(target=govet, daemon=True); gth.start()

# ------------------------------------------------------------------------------------------------ part W: awake, idle
section("W")
inh = os.path.join(A["dir"], "inhibit.txt")
ok("with --share it keeps the computer awake while it runs (the existing keep-awake: systemd-inhibit started; ruling 14)",
   wait_until(lambda: "--what=sleep" in open(inh).read(), 5, A["proc"]), open(inh).read() if os.path.exists(inh) else "never started")
ok("without --share and nothing downloading, no keep-awake (as before)", not os.path.exists(os.path.join(B["dir"], "inhibit.txt")),
   open(os.path.join(B["dir"], "inhibit.txt")).read() if os.path.exists(os.path.join(B["dir"], "inhibit.txt")) else "")
# The starter looks for idleness every 30 s: 33 s with no request makes sure it has looked at least once with idle > 1 s.
quiet = 33.5 - (time.time() - max(B_last, C_last))
if quiet > 0 and (B["proc"].poll() is None or C["proc"].poll() is None):
    print("waiting %.0f s with no request to B and C, for the idle stop (go vet and go test meanwhile)" % quiet, flush=True)
    time.sleep(quiet)
ok("with --share --idle 1s, the idle stop is off: C still runs after 33 s with no request (ruling 15)", C["proc"].poll() is None, output(C)[-600:])
ok("without --share --idle 1s, it stops by itself as before (B has exited)", wait_until(lambda: B["proc"].poll() is not None, 4), output(B)[-600:])
ok("A still runs at the end (nothing above stopped it)", A["proc"].poll() is None, output(A)[-600:])

section("G")
gth.join(150)
v, t = vt.get("vet"), vt.get("test")
ok("go vet ./... passes in tools/starter", v is not None and v.returncode == 0, (v.stdout + v.stderr) if v else "did not finish")
ok("go test ./... passes in tools/starter", t is not None and t.returncode == 0, (t.stdout + t.stderr)[-1500:] if t else "did not finish")
ok("...and runs tests (share_test.go), not 'no test files'", t is not None and "no test files" not in t.stdout and re.search(r"(?m)^ok\s+lantern/starter", t.stdout), t.stdout if t else "")

print("%d passed, %d failed, %.0f s" % (passes[0], len(fails), time.time() - T_START))
if fails:
    print("FAILED CHECKS (%d):" % len(fails))
    for f in fails: print("  " + f)
    sys.exit(1)
print("ALL STARTER SHARE CHECKS PASS")
