# starter_browser_kit.py -- the kit's look for Chrome and Edge (1.24.51; Adam's laptop, 2026-12-09: "neither Chrome nor Edge is
# installed, so the kit's AI server starts", with both installed and his own `reg query` of HKLM ... App Paths\chrome.exe finding
# Chrome at C:\Program Files\Google\Chrome\Application\chrome.exe).
#
# The fault this was written against: kit/lantern-engine.ps1 built its list of registry keys as
#   @("HKLM:" + $ap + "chrome.exe", "HKCU:" + $ap + "chrome.exe")
# In PowerShell the comma binds tighter than +, so that is ONE string ("...App Paths\chrome.exe HKCU:\...\chrome.exe"), a key that
# exists on no computer: the look said "none" on every Windows computer. Nothing here can run cmd.exe or Windows PowerShell, and no
# registry exists on Linux, so what follows is in two kinds:
#   T (text, always run): the scripts read as text. Checks that would have caught the fault: no PowerShell list whose element is
#     an unbracketed sum (every kit\*.ps1); every look (the .ps1 and the .bat's :findbrowser) tries the same places in the same
#     order: the registry's App Paths with reg.exe in both views (HKLM and HKCU, /reg:64 and /reg:32) for chrome.exe, the usual
#     files for Chrome, then the same for msedge.exe; the browser is started by the path found (never "start "" chrome");
#     the sentences said when found and when not (with the places looked in).
#   P (pwsh, run only where PowerShell 7 is installed, else "PS BROWSER CHECKS SKIPPED (no pwsh)"): lantern-engine.ps1 assess with
#     the file places pointed (by their environment variables) at a scratch folder holding a stand-in chrome.exe or msedge.exe.
#     reg.exe is not there on Linux: the look must pass over it and go on to the files. This reaches the .ps1's file look and its
#     sentences; it does NOT reach reg.exe, the registry views, the 32- or 64-bit PowerShell, or cmd.exe: those are Adam's laptop.
# Usage: python3 tests/starter_browser_kit.py [repo root]
import os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIT = os.path.join(ROOT, "kit")
fails, passes = [], [0]
def ok(name, cond, info=""):
    if cond:
        passes[0] += 1
        if os.environ.get("STARTER_BROWSER_VERBOSE"): print("pass " + name)
    else:
        fails.append(name)
        print("FAIL " + name + (("  -- got: " + str(info)[:900]) if info != "" else ""))
def read(p):
    try: return open(p, "rb").read().decode("latin1")
    except Exception: return ""

# ---- the contract: the places, in order (ONE answer for every look) ---------------------------------------------------------
REG_KEY = r"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths"
CHROME_REL = r"Google\Chrome\Application\chrome.exe"
EDGE_REL = r"Microsoft\Edge\Application\msedge.exe"
SPEC = [("reg", "HKLM", "64", "chrome.exe"), ("reg", "HKLM", "32", "chrome.exe"), ("reg", "HKCU", "64", "chrome.exe"), ("reg", "HKCU", "32", "chrome.exe"),
        ("file", "PROGRAMW6432", CHROME_REL), ("file", "PROGRAMFILES", CHROME_REL), ("file", "PROGRAMFILES(X86)", CHROME_REL), ("file", "LOCALAPPDATA", CHROME_REL),
        ("reg", "HKLM", "64", "msedge.exe"), ("reg", "HKLM", "32", "msedge.exe"), ("reg", "HKCU", "64", "msedge.exe"), ("reg", "HKCU", "32", "msedge.exe"),
        ("file", "PROGRAMFILES(X86)", EDGE_REL), ("file", "PROGRAMW6432", EDGE_REL), ("file", "PROGRAMFILES", EDGE_REL)]
FOUND_REG = "found: "            # "<Chrome|Edge> found: <path> (the registry's App Paths, <HKLM|HKCU> <64|32>-bit view)."
NONE_HEAD = "Neither Chrome nor Edge was found. Looked in: the registry's App Paths for chrome.exe and msedge.exe (HKLM and HKCU, 64-bit and 32-bit views)"

def tries(lines):
    """The looks a script makes, in the order written: one per line, a line naming a hive, a view (64 or 32) and chrome.exe or
    msedge.exe is a registry look; a line naming a file place's variable and Chrome's or Edge's file is a file look. Comment
    and echo lines are passed over (a sentence is not a look)."""
    out = []
    for l in lines:
        s = l.strip()
        if not s or re.match(r"^(rem\b|::|#|echo\b|@echo\b)", s, re.I): continue
        exe = re.search(r"\b(chrome|msedge)\.exe\b", s, re.I)
        hive = re.search(r"\b(HKLM|HKCU)\b", s, re.I)
        view = re.search(r"(?:/reg:|\b)(64|32)\b(?!-bit)", s, re.I)
        rel = re.search(r"Google\\Chrome\\Application\\chrome\.exe|Microsoft\\Edge\\Application\\msedge\.exe", s, re.I)
        env = re.search(r"ProgramFiles\(x86\)|ProgramW6432|ProgramFiles(?!\()|LocalAppData", s, re.I)
        if rel and env:
            out.append(("file", env.group(0).upper(), rel.group(0)))
        elif exe and hive and view:
            out.append(("reg", hive.group(1).upper(), view.group(1), exe.group(0).lower()))
    return out
def show(ts): return ["|".join(t) for t in ts]

# ---- PowerShell: a list whose element is an unbracketed sum ---------------------------------------------------------------
def ps_code(text):
    """The text with comments and string contents blanked (quotes kept), so brackets and commas can be counted."""
    o, i, n = [], 0, len(text)
    while i < n:
        c = text[i]
        if text.startswith("<#", i):
            j = text.find("#>", i + 2); j = n if j < 0 else j + 2; o.append(" " * (j - i)); i = j; continue
        if c == "#":
            j = text.find("\n", i); j = n if j < 0 else j; o.append(" " * (j - i)); i = j; continue
        if text.startswith('@"', i) or text.startswith("@'", i):
            q = text[i + 1]; j = text.find("\n" + q + "@", i + 2); j = n if j < 0 else j + 3; o.append('""' + " " * (j - i - 2)); i = j; continue
        if c in "'\"":
            j = i + 1
            while j < n:
                if c == '"' and text[j] == "`": j += 2; continue
                if text[j] == c:
                    if j + 1 < n and text[j + 1] == c: j += 2; continue
                    break
                j += 1
            j = min(j + 1, n); o.append(c + " " * max(0, j - i - 2) + (c if j - i >= 2 else "")); i = j; continue
        o.append(c); i += 1
    return "".join(o)
def top_split(s):
    parts, d, cur = [], 0, ""
    for c in s:
        if c in "([{": d += 1
        elif c in ")]}": d -= 1
        if c == "," and d == 0: parts.append(cur); cur = ""
        else: cur += c
    parts.append(cur); return parts
def top_plus(s):
    d = 0
    for i, c in enumerate(s):
        if c in "([{": d += 1
        elif c in ")]}": d -= 1
        elif c == "+" and d == 0 and s[i - 1:i] != "+" and s[i + 1:i + 2] not in ("+", "="): return True
    return False
def close_of(code, i):
    d = 0
    for j in range(i, len(code)):
        if code[j] in "([{": d += 1
        elif code[j] in ")]}":
            d -= 1
            if d == 0: return j
    return len(code)
def comma_sums(text):
    """Places where a comma list (an @( ) list, or the list after foreach (... in) holds an element that is a sum with no
    brackets: PowerShell reads "a" + b, "c" + d as "a" + (b, "c") + d, one string."""
    code, bad = ps_code(text), []
    for m in re.finditer(r"@\(|\bforeach\s*\(", code, re.I):
        i = m.end() - 1; j = close_of(code, i); inner = code[i + 1:j]
        if m.group(0).lower().startswith("foreach"):
            k = re.search(r"\s-?in\s", inner, re.I)
            if not k: continue
            inner = inner[k.end():]
        parts = top_split(inner)
        if len(parts) > 1 and any(top_plus(p) for p in parts):
            line = text.count("\n", 0, m.start()) + 1
            bad.append("line %d: %s" % (line, text.splitlines()[line - 1].strip()[:160]))
    return bad

# ---- T: the text --------------------------------------------------------------------------------------------------------
ps_p, bat_p = os.path.join(KIT, "lantern-engine.ps1"), os.path.join(KIT, "start-lantern.bat")
ps, bat = read(ps_p), read(bat_p)
ok("kit/lantern-engine.ps1 and kit/start-lantern.bat are there", ps != "" and bat != "")

for f in sorted(os.listdir(KIT)):
    if f.lower().endswith(".ps1"):
        bad = comma_sums(read(os.path.join(KIT, f)))
        ok("kit/%s: no list (@( ) or foreach ... in) with an element that is an unbracketed sum (PowerShell's comma binds tighter than +: "
           "@(\"HKLM:\" + $ap + \"chrome.exe\", \"HKCU:\" + ...) is one string, a key no computer has)" % f, not bad, bad)

# the .ps1's look
ps_code_only = ps_code(ps)
ok("lantern-engine.ps1 asks reg.exe (reg query, or reg.exe ... query) for App Paths, with /ve (the path is the key's default value)",
   re.search(r"\breg(\.exe)?\b", ps, re.I) is not None and re.search(r"\bquery\b", ps, re.I) is not None and "/ve" in ps and REG_KEY.lower() in ps.lower(), "")
ok("lantern-engine.ps1 asks in both registry views (/reg:64 and /reg:32 named, or /reg: with the views 64 and 32 on the try lines)",
   "/reg:" in ps.lower() and set(t[2] for t in tries(ps.splitlines()) if t[0] == "reg") == {"64", "32"}, "")
ok("lantern-engine.ps1 no longer looks with Test-Path on HKLM:\\ or HKCU:\\ (the registry provider) as its way to find a browser",
   re.search(r"Test-Path[^\n]*\$k\b", ps) is None and re.search(r"\"HKLM:\"\s*\+|\"HKCU:\"\s*\+", ps) is None, "")
got = tries(ps.splitlines())
ok("lantern-engine.ps1 tries, in this order, one per line: chrome.exe in the registry (HKLM 64, HKLM 32, HKCU 64, HKCU 32), Chrome's file "
   "(ProgramW6432, ProgramFiles, ProgramFiles(x86), LocalAppData), msedge.exe in the registry (the same four), Edge's file "
   "(ProgramFiles(x86), ProgramW6432, ProgramFiles)", show(got) == show(SPEC), show(got))
ok("lantern-engine.ps1 takes a registry answer only when the file it names is there (Test-Path -PathType Leaf)", re.search(r"-PathType\s+Leaf", ps, re.I) is not None, "")
for k in ("BROWSER=", "BROWSER_EXE=", "BROWSER_SAYS="):
    ok("lantern-engine.ps1 prints %s" % k, re.search(r"\bSay\s+[\"']" + re.escape(k[:-1]) + r"[\"']", ps) is not None, "")
psn = ps.replace("''", "'")
ok("lantern-engine.ps1 says what it found: \"<Chrome|Edge> found: <path> (the registry's App Paths, <hive> <64|32>-bit view).\" "
   "or \"... (the file itself).\"", FOUND_REG in psn and "(the registry's App Paths, " in psn and "-bit view)." in psn and "(the file itself)." in psn, "")
ok("lantern-engine.ps1 says where it looked when none: \"" + NONE_HEAD + "; <each file place, as it is on this computer>; ...\"", NONE_HEAD in psn, "")
ok("lantern-engine.ps1's WHY no longer says \"neither Chrome nor Edge is installed\" (it says \"was found\")",
   "neither Chrome nor Edge is installed" not in ps and "but neither Chrome nor Edge was found, so the kit's AI server starts." in psn, "")

# the .bat's look: the block :findbrowser ... "rem -- findbrowser end --"
L = bat.split("\r\n")
def fb_block(lines):
    i0 = next((i for i, l in enumerate(lines) if l.strip().lower() == ":findbrowser"), -1)
    if i0 < 0: return None
    i1 = next((j for j in range(i0 + 1, len(lines)) if lines[j].strip().lower() == "rem -- findbrowser end --"), -1)
    return lines[i0:i1 + 1] if i1 > i0 else None
blk = fb_block(L)
ok("start-lantern.bat has the look as one block, from a line \":findbrowser\" to a line \"rem -- findbrowser end --\"", blk is not None, "")
blk = blk or []
bt = "\r\n".join(blk)
ok("start-lantern.bat: the look is called (call :findbrowser) before the page is opened on the builtin path",
   re.search(r"^\s*call\s+:findbrowser\s*$", bat, re.I | re.M) is not None, "")
ok("start-lantern.bat :findbrowser asks reg query ... /ve with a view (/reg:)", re.search(r"\breg\s+query\b", bt, re.I) and "/ve" in bt and "/reg:" in bt.lower(), "")
got = tries(blk)
ok("start-lantern.bat :findbrowser tries the same places in the same order as the contract (and so as lantern-engine.ps1)", show(got) == show(SPEC), show(got))
ok("start-lantern.bat :findbrowser empties BROWSEREXE and BROWSERNAME first (set \"BROWSEREXE=\", set \"BROWSERNAME=\")",
   re.search(r'set\s+"BROWSEREXE="', bt, re.I) and re.search(r'set\s+"BROWSERNAME="', bt, re.I), "")
ok("start-lantern.bat :findbrowser works with or without delayed expansion (no ! in it) and keeps its answer (no setlocal in it)",
   bt != "" and "!" not in bt and re.search(r"\bsetlocal\b", bt, re.I) is None, "")
ok("start-lantern.bat :findbrowser has no bracketed block over lines (a path with (x86) in it ends one early): no line ends with (",
   bt != "" and not any(re.search(r"\(\s*$", l) for l in blk if not re.match(r"^\s*(rem\b|::)", l, re.I)), [l for l in blk if re.search(r"\(\s*$", l)])
ok("start-lantern.bat :findbrowser says what it found and, when none, where it looked",
   FOUND_REG in bt and "(the registry's App Paths, " in bt and "(the file itself)." in bt and NONE_HEAD in bt, "")
starts = [l.strip() for l in L if re.search(r'(^|\s)start\s+""\s+', l, re.I) and not re.match(r"^\s*(rem\b|::|echo\b)", l, re.I) and re.search(r"chrome|msedge|BROWSEREXE", l, re.I)]
ok("start-lantern.bat starts the browser by the path found (start \"\" \"%BROWSEREXE%\" or \"!BROWSEREXE!\"), never by a bare name (start \"\" chrome / msedge)",
   any(re.search(r'start\s+""\s+"(%BROWSEREXE%|!BROWSEREXE!)"', s, re.I) for s in starts)
   and not any(re.search(r'start\s+""\s+(chrome|msedge)\b', s, re.I) for s in starts), starts)
ok("start-lantern.bat reads assess's BROWSER_SAYS line and says it when no browser was found",
   re.search(r'"BROWSER_SAYS"', bat) is not None, "")
ok("start-lantern.bat no longer has its own reg query lines for App Paths outside :findbrowser",
   not [l for i, l in enumerate(L) if re.search(r"\breg\s+query\b", l, re.I) and not (blk and l in blk)], [l for l in L if re.search(r"\breg\s+query\b", l, re.I)][:6])

# a 1.24.47 server window still open reads this file on from byte 10496 once its AI server ends (the rem lines above
# "echo Open http://..." say so): a change above that point must leave these two lines starting at that byte
raw = open(bat_p, "rb").read() if bat else b""
ok("start-lantern.bat: byte 10496 is still the start of 'if exist \"%TEMP%\\lantern-engine-switch.flag\" goto server_switched' and "
   "'if not defined SWITCHED goto server_old_window' (an old server window reads on from there; make up a change above with the rem line before them)",
   raw[10496:].startswith(b'if exist "%TEMP%\\lantern-engine-switch.flag" goto server_switched\r\nif not defined SWITCHED goto server_old_window\r\n'), raw[10496:10560])

# ---- P: lantern-engine.ps1 run with PowerShell 7, the file look only -----------------------------------------------------------
PS = shutil.which("pwsh") or os.environ.get("PWSH")
if PS and ps:
    tmp = tempfile.mkdtemp(prefix="starter-browser-")
    try:
        models = os.path.join(tmp, "models"); os.makedirs(models)
        with open(os.path.join(models, "Qwen3.5-4B-Q4_K_M.gguf"), "wb") as f: f.truncate(1000 * 1024 * 1024)
        places = {k: os.path.join(tmp, k.replace("(", "_").replace(")", "_")) for k in ("ProgramW6432", "ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA")}
        def run(have):
            for k, d in places.items(): shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
            for k, rel in have:
                p = os.path.join(places[k], *rel.split("\\")); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "w").close()
            e = dict(os.environ); e.update(places); e["LANTERN_VRAM_MB"] = "16384"
            r = subprocess.run([PS, "-NoProfile", "-File", ps_p, "assess", "-Models", models], env=e, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=90)
            d = {}
            for line in r.stdout.splitlines():
                m = re.match(r"^([A-Z_]+)=(.*)$", line.strip())
                if m and m.group(1) not in d: d[m.group(1)] = m.group(2).replace("\\", "/")   # pwsh on Linux: either separator
            return d, r.stdout
        d, out = run([("ProgramFiles(x86)", CHROME_REL)])
        want = os.path.join(places["ProgramFiles(x86)"], *CHROME_REL.split("\\"))
        ok("ps1 (pwsh): Chrome's file under ProgramFiles(x86) only: BROWSER=chrome, BROWSER_EXE=that file, ENGINE=builtin, "
           "BROWSER_SAYS \"Chrome found: <it> (the file itself).\"", d.get("BROWSER") == "chrome" and d.get("BROWSER_EXE") == want and d.get("ENGINE") == "builtin"
           and d.get("BROWSER_SAYS") == "Chrome found: " + want + " (the file itself).", out)
        d, out = run([("ProgramFiles(x86)", EDGE_REL), ("LOCALAPPDATA", CHROME_REL)])
        ok("ps1 (pwsh): Edge and a per-user Chrome: Chrome first (BROWSER=chrome, the LocalAppData file)",
           d.get("BROWSER") == "chrome" and d.get("BROWSER_EXE") == os.path.join(places["LOCALAPPDATA"], *CHROME_REL.split("\\")), out)
        d, out = run([("ProgramW6432", EDGE_REL)])
        ok("ps1 (pwsh): Edge only: BROWSER=edge, its file", d.get("BROWSER") == "edge" and d.get("BROWSER_EXE") == os.path.join(places["ProgramW6432"], *EDGE_REL.split("\\")), out)
        d, out = run([])
        says = d.get("BROWSER_SAYS", "")
        ok("ps1 (pwsh): none: BROWSER=none, BROWSER_EXE=none, ENGINE=server, WHY \"... but neither Chrome nor Edge was found, so the kit's AI server starts.\", "
           "BROWSER_SAYS the registry and each of the seven file places as they are here",
           d.get("BROWSER") == "none" and d.get("BROWSER_EXE") == "none" and d.get("ENGINE") == "server" and d.get("WHY", "").endswith("but neither Chrome nor Edge was found, so the kit's AI server starts.")
           and says.startswith(NONE_HEAD) and all(os.path.join(places[k], *rel.split("\\")) in says for _, k, rel in [t for t in SPEC if t[0] == "file"]), out)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
else:
    print("PS BROWSER CHECKS SKIPPED (no pwsh): reg.exe, the registry views, Windows PowerShell 5.1 and cmd.exe are never run here")

print("starter_browser_kit: %d passed, %d failed (%s)" % (passes[0], len(fails), ROOT))
print(("%d STARTER BROWSER KIT CHECK(S) FAILED" % len(fails)) if fails else "ALL STARTER BROWSER KIT CHECKS PASS")
sys.exit(1 if fails else 0)
