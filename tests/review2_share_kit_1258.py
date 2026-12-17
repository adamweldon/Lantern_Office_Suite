# review2_share_kit_1258.py -- a second reviewer's own tries at the start scripts' share mode (1.24.58, orders k1 and k2
# of agent/orders/2026-12-14-remote/spec.md). Written by someone who saw neither the change being written nor its
# first review. Every check holds what is RIGHT by the rule; a check that fails names the case.
#   A  the address handed to the page (kit/start-lantern.sh): about 170 address lists of my own, through the real script
#      under dash and bash (busybox sh when there is one): the edges of every range, 255/256/1000, leading zeros, 3 and
#      5 numbers, an address inside a word, tabs, spaces, CR, 50 addresses, IPv6, zones, repeats, loopback first, a
#      glob character, $(...). Faked Macs (ipconfig getifaddr en0/en1, scutil). Ports 0, 1, 08080, 65535, 99999, abc.
#      For each: share= is exactly the first allowed address with the port, once or not at all; the sentences match.
#   P  the page's own rule (MODULE SHARE_ADDRESS cut from src/lantern.inner.html, run in Node) on the very address the
#      script opened: Lantern.share.address() is the script's share= value; where the script says a code is shown, the
#      page has an address. The page's other readers of the query (engine=, kit=, model=, t=) still read it rightly.
#   N  without share: 30 starts of the script now and as it was (tests/fixtures/review_share_kit_1258/): the same
#      argv, stdout, stderr, opened address and exit code.
#   B  start-lantern.bat as text (no cmd.exe here): CRLF, ASCII, the byte offsets its rem lines name, the sleep
#      sentence, the lines with share= and !SHAREQ!, and what the page does with the first IPv4 ipconfig lists.
# Usage: python3 review2_share_kit_1258.py [repo root]
import json, os, re, shutil, signal, subprocess, sys, tempfile, threading, time
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else "/home/claude/lantern_office_suite"
KIT = os.path.join(ROOT, "kit")
OLD_DIR = os.path.join(ROOT, "tests", "fixtures", "review_share_kit_1258")
T_START = time.time()
lock = threading.Lock()
fails = []; passes = [0]
def ok(name, cond, info=""):
    with lock:
        if cond: passes[0] += 1
        else:
            fails.append(name)
            print("FAIL %s%s" % (name, ("  -- " + str(info)[-700:]) if info != "" else ""), flush=True)

for f in (os.path.join(KIT, "start-lantern.sh"), os.path.join(KIT, "start-lantern.bat"), os.path.join(OLD_DIR, "start-lantern.sh"),
          os.path.join(OLD_DIR, "start-lantern.bat"), os.path.join(ROOT, "src", "lantern.inner.html")):
    if not os.path.isfile(f):
        print("FAIL missing " + f); print("SHARE KIT REVIEW 2 CHECKS FAILED: 1"); sys.exit(1)
NEW_SH = open(os.path.join(KIT, "start-lantern.sh"), "rb").read()
OLD_SH = open(os.path.join(OLD_DIR, "start-lantern.sh"), "rb").read()
NEW_BAT = open(os.path.join(KIT, "start-lantern.bat"), "rb").read()
OLD_BAT = open(os.path.join(OLD_DIR, "start-lantern.bat"), "rb").read()
SRC = open(os.path.join(ROOT, "src", "lantern.inner.html"), encoding="utf-8").read()

TMP = tempfile.mkdtemp(prefix="rev2-share-")
CHILDREN = []
# orphans of the scripts' runs become ours (this session's init does not reap them), and are reaped here
try:
    import ctypes; ctypes.CDLL(None, use_errno=True).prctl(36, 1, 0, 0, 0)   # PR_SET_CHILD_SUBREAPER
except Exception: pass
STOP = [False]
def reaper():
    while not STOP[0]:
        try:
            while True:
                pid, _ = os.waitpid(-1, os.WNOHANG)
                if pid == 0: break
        except ChildProcessError: pass
        except Exception: pass
        time.sleep(0.05)
# (a blanket waitpid(-1) would race subprocess's own wait: so it runs only for orphans, by /proc, below)
def reap_orphans():
    me = os.getpid()
    for d in os.listdir("/proc"):
        if not d.isdigit(): continue
        try: f = open("/proc/%s/stat" % d).read().rsplit(")", 1)[1].split()
        except Exception: continue
        if f[0] == "Z" and int(f[1]) == me and int(d) not in CHILDREN:
            try: os.waitpid(int(d), os.WNOHANG)
            except Exception: pass
def reap_loop():
    while not STOP[0]:
        with lock: reap_orphans()
        time.sleep(0.05)
threading.Thread(target=reap_loop, daemon=True).start()

def wexec(p, text):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w") as f: f.write(text)
    os.chmod(p, 0o755)

PY = sys.executable
REAL_CURL = shutil.which("curl") or "/usr/bin/curl"
# ---- my stand-ins ------------------------------------------------------------------------------------------------
# llama-server: writes its argv, stays alive until the browser stand-in has run (at most 8 s), exits 0 (or 3: FAKE_FAIL)
SERVER = "#!" + PY + "\n" + r"""import json, os, sys, time
rec = os.environ["REC"]
open(os.path.join(rec, "argv.json"), "w").write(json.dumps(sys.argv[1:]))
if os.environ.get("FAKE_FAIL"): print("engine stand-in failed", flush=True); sys.exit(3)
t = time.time()
while time.time() - t < 8 and not os.path.exists(os.path.join(rec, "opened.txt")): time.sleep(0.03)
time.sleep(0.05)
"""
# curl: /health answers 200 at once; anything else (port_busy, the desktop Lantern) is the real curl
CURL = "#!/bin/sh\nfor a in \"$@\"; do case \"$a\" in */health) printf 200; exit 0 ;; esac; done\nexec " + REAL_CURL + " \"$@\"\n"
OPENER = "#!/bin/sh\nprintf '%s' \"$1\" > \"$REC/opened.tmp\"; mv \"$REC/opened.tmp\" \"$REC/opened.txt\"\n"
HOSTNAME = "#!/bin/sh\nif [ \"$1\" = -I ]; then [ -f \"$REC/ips\" ] && cat \"$REC/ips\"; exit ${FAKE_HN_RC:-0}; fi\necho standin\n"
UNAME_MAC = "#!/bin/sh\ncase \"$1\" in -m) echo arm64 ;; *) echo Darwin ;; esac\n"
SYSCTL = "#!/bin/sh\necho 17179869184\n"
IPCONFIG = "#!/bin/sh\n[ \"$1\" = getifaddr ] || exit 1\n[ -f \"$REC/$2\" ] || exit 1\ncat \"$REC/$2\"\n"
SCUTIL = "#!/bin/sh\n[ -f \"$REC/lhn\" ] || exit 1\ncat \"$REC/lhn\"\n"
SB = os.path.join(TMP, "standins")
for n, t in {"xdg-open": OPENER, "open": OPENER, "hostname": HOSTNAME, "curl": CURL}.items(): wexec(os.path.join(SB, n), t)
MACB = os.path.join(TMP, "mac")
for n, t in {"uname": UNAME_MAC, "sysctl": SYSCTL, "ipconfig": IPCONFIG, "scutil": SCUTIL}.items(): wexec(os.path.join(MACB, n), t)
# the system's programs, less those faked and those that would act on this computer (systemd-inhibit, caffeinate)
HIDE = {"xdg-open", "open", "hostname", "curl", "uname", "sysctl", "ipconfig", "scutil", "systemd-inhibit", "caffeinate",
        "llama-server", "kiwix-serve", "nvidia-smi", "zenity", "kdialog"}
SYS = os.path.join(TMP, "sys"); os.makedirs(SYS)
for d in ["/usr/local/sbin", "/usr/local/bin", "/usr/sbin", "/usr/bin", "/sbin", "/bin"] + os.environ.get("PATH", "").split(os.pathsep):   # (1.24.60) the system's own first
    if not d or not os.path.isdir(d): continue
    for n in os.listdir(d):
        f = os.path.join(d, n)
        if n in HIDE or os.path.lexists(os.path.join(SYS, n)) or not os.path.isfile(f) or not os.access(f, os.X_OK): continue
        os.symlink(f, os.path.join(SYS, n))
LINB = os.path.join(TMP, "lin"); os.makedirs(LINB)
os.symlink([p for p in ("/usr/bin/uname", "/bin/uname") if os.path.exists(p)][0], os.path.join(LINB, "uname"))

SHELLS = [s for s in ("dash", "bash") if shutil.which(s)]
BUSYBOX = shutil.which("busybox")
SHELL_CMDS = {s: [shutil.which(s)] for s in SHELLS}
if BUSYBOX: SHELL_CMDS["busybox"] = [BUSYBOX, "sh"]; SHELLS.append("busybox")

M4 = "Qwen3.5-4B-Q4_K_M.gguf"; M35 = "Qwen3.5-35B-A3B-UD-IQ4_XS.gguf"; M2 = "Qwen3.5-2B-Q4_K_M.gguf"
_n = [0]
def layout(script, mac=False, models=(M4, M2), mmproj=False):
    with lock: _n[0] += 1; n = _n[0]
    L = os.path.join(TMP, "L%04d" % n); k = os.path.join(L, "kit")
    os.makedirs(os.path.join(k, "models")); os.makedirs(os.path.join(L, "site"))
    open(os.path.join(L, "site", "index.html"), "w").write('<script>var Lantern = { version: "1.24.58" };</script>')
    open(os.path.join(k, "start-lantern.sh"), "wb").write(script)
    for m in models: open(os.path.join(k, "models", m), "wb").write(b"GGUF" + b"\0" * 1000)
    if mmproj: open(os.path.join(k, "models", "mmproj-Qwen3.5-4B-F16.gguf"), "wb").write(b"GGUF" + b"\0" * 100)
    wexec(os.path.join(k, "engine", "mac" if mac else "linux", "llama-server"), SERVER)
    rec = os.path.join(L, "rec"); os.makedirs(rec)
    return L, rec

def run(script, words=(), ips=None, mac=False, en0=None, en1=None, lhn=None, env=None, shell="dash", cwd=None,
        models=(M4, M2), mmproj=False):
    L, rec = layout(script, mac, models, mmproj)
    if ips is not None: open(os.path.join(rec, "ips"), "wb").write(ips.encode() if isinstance(ips, str) else ips)
    for nm, v in (("en0", en0), ("en1", en1), ("lhn", lhn)):
        if v is not None: open(os.path.join(rec, nm), "w").write(v)
    e = {"PATH": os.pathsep.join([SB, MACB if mac else LINB, SYS]), "HOME": L, "REC": rec, "LANG": "C",
         "LANTERN_MEM_MB": "8000", "LANTERN_AUTO_DOWNLOAD": "0", "TMPDIR": TMP}
    if env: e.update(env)
    p = subprocess.Popen(SHELL_CMDS[shell] + [os.path.join(L, "kit", "start-lantern.sh")] + list(words), cwd=cwd or L, env=e,
                         stdout=subprocess.PIPE, stderr=subprocess.PIPE, stdin=subprocess.DEVNULL, start_new_session=True)
    with lock: CHILDREN.append(p.pid)
    try: out, err = p.communicate(timeout=40); rc = p.returncode
    except subprocess.TimeoutExpired:
        os.killpg(p.pid, signal.SIGKILL); out, err = p.communicate(); rc = "timeout"
    try: os.killpg(p.pid, signal.SIGKILL)
    except Exception: pass
    opened = open(os.path.join(rec, "opened.txt")).read() if os.path.exists(os.path.join(rec, "opened.txt")) else None
    argv = json.load(open(os.path.join(rec, "argv.json"))) if os.path.exists(os.path.join(rec, "argv.json")) else None
    norm = lambda s: s.decode("utf-8", "replace").replace(L, "<L>")
    return {"out": norm(out), "err": norm(err), "rc": rc, "opened": opened and opened.split("#join=")[0].replace(L, "<L>"),   # (1.24.60) the join code: tests/join_kit.py
            "argv": argv and [a.replace(L, "<L>") for a in argv], "L": L}

# ---- the rule, written here from the spec (k2 and a1), not from the script ---------------------------------------
def allowed(w):
    p = w.split(".")
    if len(p) != 4: return False
    for x in p:
        if not re.fullmatch(r"0|[1-9][0-9]{0,2}", x) or int(x) > 255: return False
    a, b = int(p[0]), int(p[1])
    return a == 10 or (a == 172 and 16 <= b <= 31) or (a == 192 and b == 168) or (a == 169 and b == 254)
def words_of(s):   # the shell's field splitting with the default IFS: space, tab, newline
    return [w for w in re.split(r"[ \t\n]+", s) if w]
def page_port_ok(p):
    return bool(re.fullmatch(r"0|[1-9][0-9]{0,4}", p)) and 0 < int(p) <= 65535

# ---- the page's rule, cut from src/lantern.inner.html and run in Node ---------------------------------------------
mod = re.search(r"// MODULE: SHARE_ADDRESS - START\n(.*?)// MODULE: SHARE_ADDRESS - END", SRC, re.S)
ok("P0 the module SHARE_ADDRESS is in src/lantern.inner.html", bool(mod))
MOD = mod.group(1) if mod else ""
# the page's other readers of the query, cut the same way (their regular expressions)
eng_re = re.search(r"var m = (/\[\?&\]engine=\(builtin\|server\)[^;]*?/)\.exec", SRC)
ok("P0 STARTER_TEXT's engine= reader found", bool(eng_re))
NODE = shutil.which("node")
PAGE_JS = r"""
const vm = require('vm'); const fs = require('fs');
const [modFile, inFile, engSrc] = process.argv.slice(2);
const mod = fs.readFileSync(modFile, 'utf8'); const urls = JSON.parse(fs.readFileSync(inFile, 'utf8'));
const engRe = eval(engSrc);
const out = urls.map(u => {
  const q = u.indexOf('?') >= 0 ? u.slice(u.indexOf('?')).split('#')[0] : '';
  const host = (/^http:\/\/([^\/]*)/.exec(u) || [])[1] || '';
  const window = { Lantern: {}, location: { protocol: 'http:', hostname: host.replace(/:\d*$/, ''), host: host, search: q, href: u } };
  vm.runInNewContext(mod, { window: window });
  // AI_SERVER_WAIT's reader of the kit's words, as written there
  const kq = {};
  q.slice(1).split('&').forEach(kv => { const i = kv.indexOf('='); if (i < 0) return;
    try { kq[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); } catch (e) {} });
  const em = engRe.exec(q); const mm = /[?&]model=([^&#]*)/.exec(q);
  return { address: window.Lantern.share.address(), engine: em ? em[1] : '', kit: /[?&]kit=1(&|$)/.test(q), q: kq,
           llmModel: mm ? decodeURIComponent(mm[1]) : '', llmBuiltin: /[?&]engine=builtin(?:&|$)/.test(q) };
});
process.stdout.write(JSON.stringify(out));
"""
def page(urls):
    if not NODE or not MOD: return [None] * len(urls)
    mf = os.path.join(TMP, "mod.js"); open(mf, "w").write(MOD)
    jf = os.path.join(TMP, "page.js"); open(jf, "w").write(PAGE_JS)
    inf = os.path.join(TMP, "urls-%d.json" % len(urls)); json.dump(urls, open(inf, "w"))
    r = subprocess.run([NODE, jf, mf, inf, eng_re.group(1) if eng_re else "/x^/"], capture_output=True, text=True, timeout=60)
    if r.returncode != 0: print("FAIL node: " + r.stderr[-500:]); return [None] * len(urls)
    return json.loads(r.stdout)

CODE_RE = re.compile(r"^Lantern's page on this computer shows (\S+) as a code that phones can scan\.$", re.M)
NOCODE = "Lantern's page shows no code to scan for these addresses: phones use an address printed above, typed into their browser."
PHONE_RE = re.compile(r"^Phones on this network: http://(.*):([^:]*)/$", re.M)

# ---- A: address lists ----------------------------------------------------------------------------------------------
E = ["9.255.255.255", "10.0.0.0", "10.255.255.255", "11.0.0.0", "172.15.255.255", "172.16.0.0", "172.31.255.255",
     "172.32.0.0", "192.167.255.255", "192.168.0.0", "192.168.255.255", "192.169.0.0", "169.253.1.1", "169.254.0.0",
     "169.254.255.255", "169.255.0.1", "0.0.0.0", "255.255.255.255", "127.0.0.1", "100.64.0.1", "8.8.8.8"]
CASES = []
def case(name, ips, **kw): CASES.append((name, ips, kw))
for a in E:   # every edge alone, and after a public address, and before a good one
    case("edge " + a, a + "\n")
    case("public then " + a, "203.0.113.9 " + a + " \n")
    case(a + " then 192.168.1.20", a + " 192.168.1.20\n")
for a in ["10.0.0.256", "10.0.0.1000", "10.256.0.1", "192.168.1.255", "192.168.256.1", "172.16.255.255", "10.0.0.255",
          "010.0.0.1", "10.00.0.1", "10.0.0.01", "192.168.01.1", "172.016.0.1", "10.0.0", "10.0.0.1.5", "10..0.1", ".10.0.0.1",
          "10.0.0.1.", "10.0.0.-1", "10.0.0.+1", "10.0.0.1a", "x10.0.0.1", "10.0.0.1x", "addr:10.0.0.1", "10.0.0.1/24",
          "10.0.0.1:80", "10.0.0.1%eth0", "fe80::1%eth0", "::ffff:10.0.0.1", "2001:db8::1", "10.0.0.1,", "1e1.0.0.1",
          "0x0a.0.0.1", "10.0.0.1\r", "192.168.1.١"]:
    case("odd " + repr(a), a + " 172.20.1.2\n")
case("tabs", "\t203.0.113.1\t\t10.1.2.3\t\n")
case("many spaces", "   203.0.113.1      172.17.0.1     \n")
case("trailing spaces, no newline", "192.168.4.4   ")
case("newlines between", "fe80::1\n\n100.100.1.1\n169.254.9.9\n10.0.0.1\n")
case("CRLF list", "203.0.113.1\r\n192.168.0.7\r\n")
case("CR inside first good", "192.168.0.7\r 10.9.9.9\n")
case("the same twice", "192.168.5.5 192.168.5.5\n")
case("loopback first", "127.0.0.1 127.0.1.1 10.20.30.40\n")
case("IPv6 mixed", "fd00::1 2001:db8::2 fe80::3%wlan0 192.168.50.1 10.0.0.3 fd00::4\n")
case("docker bridge first", "172.17.0.1 192.168.1.30\n")
case("VPN first", "100.101.102.103 10.8.0.2 192.168.1.30\n")
case("empty", "")
case("only spaces", "  \n")
case("only IPv6", "fe80::1 2001:db8::1\n")
case("only public", "8.8.8.8 1.1.1.1\n")
case("fifty, good last", " ".join("203.0.113.%d" % i for i in range(49)) + " 10.50.50.50\n")
case("fifty, all good", " ".join("10.0.0.%d" % i for i in range(50)) + "\n")
case("fifty mixed", " ".join(("8.8.%d.%d" % (i, i)) if i % 3 else ("fe80::%x" % i) for i in range(1, 50)) + " 192.168.200.200\n")
case("hostname fails", "", env={"FAKE_HN_RC": "1"})
case("hostname fails with output", "192.168.1.9\n", env={"FAKE_HN_RC": "1"})
case("dollar paren", "$(touch${IFS}pwned) `touch pwned2` 192.168.9.9\n")
case("semicolon", "10.0.0.1;touch 10.0.0.2\n")
case("star before good", "* 10.0.0.5\n", glob=True)
case("question mark", "1?.9.9.9 10.0.0.6\n", glob=True)
case("bracket", "[1]0.9.9.9 10.0.0.7\n", glob=True)
# ports (the port the page receives is the port the server was started on)
for pv in ("0", "1", "65535", "08080", "8080", "9123", "99999", "abc", ""):
    case("PORT=" + repr(pv), "192.168.1.40\n", env={"PORT": pv})
# with words besides share, and the model's slots
case("share 35b", "10.1.1.1\n", words=("share", "35b"), models=(M35, M4))
case("share novision mmproj", "10.1.1.2\n", words=("share", "novision"), mmproj=True)
case("share mmproj", "10.1.1.3\n", words=("share",), mmproj=True)
case("SLOTS=8", "10.1.1.4\n", env={"LANTERN_SHARE_SLOTS": "8"})
case("SLOTS=9", "10.1.1.5\n", env={"LANTERN_SHARE_SLOTS": "9"})
case("SLOTS=$(id)", "10.1.1.6\n", env={"LANTERN_SHARE_SLOTS": "$(touch pwned3)"})
case("LANTERN_UI", "10.1.1.7\n", env={"LANTERN_UI": "1"})
case("share server gpu", "10.1.1.8\n", words=("gpu", "Server", "share"))
# faked Macs
MAC = []
def mcase(name, en0=None, en1=None, lhn=None, **kw): MAC.append((name, en0, en1, lhn, kw))
mcase("mac en0 good", "192.168.1.5\n", None, "Adams-MacBook\n")
mcase("mac en0 public en1 good", "203.0.113.5\n", "10.0.0.9\n", "mac1\n")
mcase("mac APIPA en0", "169.254.3.4\n", "192.168.1.6\n", None)
mcase("mac none, name only", None, None, "Studio-Mac\n")
mcase("mac none, no name", None, None, None)
mcase("mac none, bad name", None, None, "Adam’s Mac\n")
mcase("mac name with dash first", None, None, "-mac\n")
mcase("mac en0 CRLF", "192.168.1.7\r\n", "10.0.0.2\n", "m\n")
mcase("mac en0 two lines", "192.168.1.8\n10.0.0.3\n", None, "m\n")
mcase("mac en0 text", "ipconfig: no such interface\n", "172.16.4.4\n", "m\n")
mcase("mac only en1", None, "172.31.0.1\n", "m\n")
mcase("mac VPN en0", "100.64.1.1\n", None, "m\n")

def judge(tag, r, ips_text, port_expected=None, shell="", lhn_line=False):
    out = r["out"]; url = r["opened"] or ""
    printed = [m.group(1) for m in PHONE_RE.finditer(out)]
    port = port_expected
    if port is None:
        ports = [m.group(2) for m in PHONE_RE.finditer(out)]
        mm = re.search(r"^Open http://127\.0\.0\.1:([^/]*)/", out, re.M)
        port = mm.group(1) if mm else "8080"
    first = next((w for w in printed if allowed(w)), None)
    # k3 (round 3): share= only when the port is written as a number 1 to 65535 with no leading zero
    if not (re.fullmatch(r"[1-9][0-9]{0,4}", port or "") and int(port) <= 65535): first = None
    shares = re.findall(r"[?&]share=", url)
    want = ("http://%s:%s/" % (first, port)) if first else None
    ok("A %s [%s] opened an address" % (tag, shell), bool(url), r["out"][-300:] + r["err"][-300:])
    ok("A %s [%s] share= at most once" % (tag, shell), len(shares) <= 1, url)
    got = url.split("&share=", 1)[1] if "&share=" in url else None
    ok("A %s [%s] share= is the first allowed address printed (%s)" % (tag, shell, want), got == want, "got %r; printed %r" % (got, printed))
    codes = CODE_RE.findall(out)
    ok("A %s [%s] the code sentence only with share=, and naming it" % (tag, shell), codes == ([got] if got else []), "codes %r share %r" % (codes, got))
    said_something = bool(printed) or lhn_line
    ok("A %s [%s] the no-code sentence exactly when no share= and an address was printed" % (tag, shell),
       (NOCODE in out) == (got is None and said_something), out[-400:])
    ok("A %s [%s] the share= sits after engine=server, at the end" % (tag, shell), (not got) or url.endswith("&engine=server&share=" + got), url)
    return url, got, codes

STATS = [0, 0]
page_jobs = []   # (tag, url, script's share or None, script's code claim or None)
def do_case(c, shell):
    name, ips, kw = c
    kw = dict(kw)
    glob = kw.pop("glob", False)
    words = kw.pop("words", ("share",))
    cwd = None
    if glob:
        cwd = os.path.join(TMP, "globdir-%s-%d" % (shell, abs(hash(name)) % 10000)); os.makedirs(cwd, exist_ok=True)
        for fn in ("10.9.9.9", "19.9.9.9", "10.9.9.9x"): open(os.path.join(cwd, fn), "w").close()
    r = run(NEW_SH, words, ips=ips, shell=shell, cwd=cwd, **kw)
    if r["rc"] == "timeout": ok("A %s [%s] ended" % (name, shell), False); return
    url, got, codes = judge(name, r, ips, shell=shell)
    printed = [m.group(1) for m in PHONE_RE.finditer(r["out"])]
    if not glob and not kw.get("env", {}).get("FAKE_HN_RC"):
        ok("A %s [%s] every word hostname -I gave is printed for phones, in order" % (name, shell), printed == words_of(ips), "%r / %r" % (printed, words_of(ips)))
        fa = next((w for w in words_of(ips) if allowed(w)), None)
        with lock: STATS[0 if fa else 1] += 1
    if glob:
        # what hostname -I printed is not a file name: the words printed for phones are the words it gave
        printed = [m.group(1) for m in PHONE_RE.finditer(r["out"])]
        ok("A %s [%s] a glob character in the list is not expanded to this folder's files" % (name, shell),
           not any(p in ("10.9.9.9", "19.9.9.9", "10.9.9.9x") for p in printed), "printed %r share %r" % (printed, got))
    for pw in ("pwned", "pwned2", "pwned3"):
        ok("A %s [%s] nothing in the list or LANTERN_SHARE_SLOTS is run (%s)" % (name, shell, pw),
           not os.path.exists(os.path.join(r["L"], pw)) and not os.path.exists(os.path.join(r["L"], "kit", pw)))
    a = r["argv"] or []
    ok("A %s [%s] server argv has --metrics --no-slots -np N -c 8192*N" % (name, shell),
       "--metrics" in a and "--no-slots" in a and "-np" in a and a[a.index("-c") + 1] == str(8192 * int(a[a.index("-np") + 1])), a)
    ok("A %s [%s] never --tools --agent --props --ui-mcp-proxy --api-key" % (name, shell),
       not set(a) & {"--tools", "--agent", "--props", "--ui-mcp-proxy", "--api-key"}, a)
    with lock: page_jobs.append(("%s [%s]" % (name, shell), url, got, codes[0] if codes else None))

def do_mac(c, shell):
    name, en0, en1, lhn, kw = c
    r = run(NEW_SH, ("share",), mac=True, en0=en0, en1=en1, lhn=lhn, shell=shell, **kw)
    lhn_line = "by this Mac's name" in r["out"]
    # the name line only for a plain name
    good_name = bool(lhn) and bool(re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9-]*", lhn.strip("\n")))
    ok("A %s [%s] the .local line exactly for a plain name" % (name, shell), lhn_line == good_name, r["out"][-300:])
    url, got, codes = judge(name, r, None, shell=shell, lhn_line=lhn_line)
    ok("A %s [%s] a Mac: no -ngl, open used" % (name, shell), r["argv"] is not None and "-ngl" not in r["argv"], r["argv"])
    with lock: page_jobs.append(("%s [%s]" % (name, shell), url, got, codes[0] if codes else None))

jobs = [(do_case, c, s) for c in CASES for s in SHELLS] + [(do_mac, c, s) for c in MAC for s in SHELLS]

# ---- N: without share, old against new ------------------------------------------------------------------------------
NCASES = [((), {}), (("server",), {}), (("nodownload",), {}), (("novision",), {"mmproj": True}), ((), {"mmproj": True}),
          (("gpu",), {}), (("2b",), {}), (("4B",), {}), (("35b",), {}), (("SHARE",), {}), (("Share",), {}), (("shared",), {}),
          (("--share",), {}), ((), {"env": {"PORT": "9123"}}), ((), {"env": {"NO_BROWSER": "1"}}),
          ((), {"env": {"LANTERN_SHARE_SLOTS": "4"}}), ((), {"ips": "192.168.1.2 10.0.0.1\n"}),
          ((), {"env": {"LANTERN_UI": "1"}}), ((), {"env": {"FAKE_FAIL": "1"}}), ((), {"models": ()}),
          ((), {"mac": True, "en0": "192.168.1.5\n", "lhn": "m\n"}), (("novision",), {"mac": True}),
          ((), {"env": {"MODEL": "/nonexistent/x.gguf"}}), (("Server", "gpu"), {}), ((), {"env": {"LANTERN_MEM_MB": "40000"}, "models": (M35, M4)}),
          (("0.8b",), {}), ((), {"env": {"PORT": "0"}}), ((), {"env": {"PORT": "abc"}}), (("nodownload", "novision", "gpu"), {}),
          ((), {"env": {"LANTERN_MEM_MB": "3000"}})]
def norm_t(s): return re.sub(r"t=\d+", "t=T", s or "") if s else s
def do_n(i, words, kw, shell):
    a = run(OLD_SH, words, shell=shell, **kw); b = run(NEW_SH, words, shell=shell, **kw)
    tag = "N%02d %r %s [%s]" % (i, words, {k: v for k, v in kw.items() if k != "models"}, shell)
    ok(tag + " argv the same", a["argv"] == b["argv"], "%r / %r" % (a["argv"], b["argv"]))
    ok(tag + " stdout the same", a["out"] == b["out"], "%r / %r" % (a["out"][-300:], b["out"][-300:]))
    ok(tag + " stderr the same", norm_t(a["err"]) == norm_t(b["err"]), "%r / %r" % (a["err"][-300:], b["err"][-300:]))
    ok(tag + " opened the same", norm_t(a["opened"]) == norm_t(b["opened"]), "%r / %r" % (a["opened"], b["opened"]))
    ok(tag + " exit code the same", a["rc"] == b["rc"], "%r / %r" % (a["rc"], b["rc"]))
    ok(tag + " no share= without share", "share=" not in (b["opened"] or ""), b["opened"])
for i, (w, kw) in enumerate(NCASES):
    jobs.append((do_n, i, w, kw, SHELLS[i % len(SHELLS)]))

with ThreadPoolExecutor(max_workers=12) as ex:
    futs = [ex.submit(j[0], *j[1:]) for j in jobs]
    for f in futs:
        try: f.result()
        except Exception as e: ok("a run raised", False, repr(e))

# ---- P: the page on every address the script opened -----------------------------------------------------------------
pj = [j for j in page_jobs if j[1]]
res = page([j[1] for j in pj])
for (tag, url, got, code), r in zip(pj, res):
    if r is None: ok("P node ran for " + tag, False); continue
    ok("P %s the page's address() is the script's share= (%r)" % (tag, got), r["address"] == (got or ""), "page %r" % r["address"])
    if code: ok("P %s where the script says a code is shown, the page has that address" % tag, r["address"] == code, r["address"])
    ok("P %s engine= still read as server" % tag, r["engine"] == "server", r)
    ok("P %s kit=1 still read" % tag, r["kit"] is True)
    ok("P %s t= and model= still read" % tag, re.fullmatch(r"\d+", r["q"].get("t", "")) is not None and r["q"].get("model", "").endswith(".gguf"), r["q"])
    ok("P %s engine= in the kit reader is server, share= its own value" % tag, r["q"].get("engine") == "server" and r["q"].get("share") == got, r["q"])
    ok("P %s the built-in engine's reader: not builtin, model a .gguf" % tag, not r["llmBuiltin"] and r["llmModel"].endswith(".gguf"), r)
# the Windows address as the .bat builds it, with the first IPv4 ipconfig lists (k2 left it as it was)
BAT_FIRST = ["192.168.1.5", "10.0.0.2", "172.20.30.40", "169.254.1.1", "100.64.0.5", "203.0.113.7", "8.8.8.8", "172.32.0.1"]
burls = ["http://127.0.0.1:8080/?kit=1&model=Qwen3.5-4B-Q4_K_M.gguf&bytes=1&vbytes=0&t=1765700000000&engine=server&share=http://%s:8080/" % a for a in BAT_FIRST]
for a, r in zip(BAT_FIRST, page(burls)):
    if r is None: continue
    # the .bat says "Lantern's page on this computer shows http://<a>:<port>/ as a code" for whatever ipconfig lists first
    # k3 (round 3, the lead's decision): the .bat keeps its address but only says the AI tile MAY show it as a code
    MAY = b"if defined SHAREIP echo Lantern's AI tile on this computer may show that address as a code that phones can scan.\r\n"
    ok("B the .bat's code sentence true for a first ipconfig address %s (the page shows it, or the .bat only says it may)" % a,
       r["address"] == "http://%s:8080/" % a or (MAY in NEW_BAT and b"page on this computer shows" not in NEW_BAT),
       "page gives %r while the .bat claims it shows http://%s:8080/ as a code" % (r["address"], a))

# ---- B: the .bat as text ---------------------------------------------------------------------------------------------
ok("B CRLF throughout", NEW_BAT.count(b"\n") == NEW_BAT.count(b"\r\n"))
ok("B ASCII only", all(c < 128 for c in NEW_BAT))
m = re.search(rb"reads this file on from byte (\d+)", NEW_BAT)
off = int(m.group(1)) if m else -1
ok("B byte %d is the start of the line after 'rem An old server window' as before" % off,
   m is not None and NEW_BAT[off:].startswith(b'if exist "%TEMP%\\lantern-engine-switch.flag" goto server_switched\r\nif not defined SWITCHED goto server_old_window')
   and OLD_BAT[off:off + 120] == NEW_BAT[off:off + 120])
m2 = re.search(rb"The server line ends at byte (\d+)", NEW_BAT)
e2 = int(m2.group(1)) if m2 else -1
i_srv = NEW_BAT.find(b'"%BIN%" -m "!M!" !MMARG!')
ok("B the server line ends at the byte its rem names (%d)" % e2, m2 is not None and NEW_BAT.find(b"\r\n", i_srv) + 2 == e2)
io = OLD_BAT.find(b'"%BIN%" -m "!M!" !MMARG!')
ok("B the old server line ended at that byte too", OLD_BAT.find(b"\r\n", io) + 2 == e2)
ok("B what older windows read on from (byte %d) is the same text" % e2, OLD_BAT[e2:e2 + 200] == NEW_BAT[e2:e2 + 200])
ok("B the server line reads !CTXARGS!, -c 8192 by default", b"!CTXARGS!" in NEW_BAT[i_srv:NEW_BAT.find(b"\r\n", i_srv)] and b'set "CTXARGS=-c 8192"' in NEW_BAT)
SLEEP = b"echo This window does not keep Windows awake: keep this computer plugged in, and set its sleep to Never in its power settings while others use it."
ok("B the sleep sentence is k2's, once", NEW_BAT.count(SLEEP) == 1)
ok("B nothing claims Windows is kept awake", not re.search(rb"(?i)(kept awake|keeps? (windows|this computer) awake|kept from sleep|powercfg|SetThreadExecutionState)", NEW_BAT.replace(SLEEP, b"")))
for ln in NEW_BAT.split(b"\r\n"):
    if b"share=" in ln or b"!SHAREQ!" in ln:
        s = ln.decode()
        if s.lstrip().lower().startswith("rem"): continue
        # an & outside double quotes on that line would end the command; % other than %PORT%/%%x would expand
        outside = re.sub(r'"[^"]*"', "", s)
        ok("B line %r: no & outside quotes" % s[:60], "&" not in outside, s)
        ok("B line %r: no %% but %%PORT%%" % s[:60], not re.search(r"%(?!PORT%)(?<!%PORT)", s.replace("%PORT%", "")), s)
ok("B share_prep leaves without share before any change but CTXARGS/SHAREQ",
   re.search(rb'set "CTXARGS=-c 8192"\r\nset "SHAREQ="\r\nif not "%HOST%"=="0.0.0.0" exit /b 0', NEW_BAT) is not None)
ok("B no forbidden flag in the .bat or .sh", not re.search(rb"--(tools|agent|props|ui-mcp-proxy|api-key)(?![-\w])", NEW_BAT + NEW_SH))

STOP[0] = True
for d in os.listdir("/proc"):
    if not d.isdigit(): continue
    try:
        if TMP.encode() in open("/proc/%s/cmdline" % d, "rb").read(): os.kill(int(d), signal.SIGKILL)
    except Exception: pass
time.sleep(0.2); reap_orphans()
shutil.rmtree(TMP, ignore_errors=True)
print("Linux lists with an allowed address: %d, without: %d" % tuple(STATS))
print("%d checks, %d failed, %d starts, shells %s, %.0f s%s" % (passes[0] + len(fails), len(fails), len(jobs) + len(NCASES),
      "/".join(SHELLS), time.time() - T_START, "" if BUSYBOX else " (no busybox here)"))
print("ALL SHARE KIT REVIEW 2 CHECKS PASS" if not fails else "SHARE KIT REVIEW 2 CHECKS FAILED: %d" % len(fails))
sys.exit(1 if fails else 0)
