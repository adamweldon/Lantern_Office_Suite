# engine_start_kit.py -- (1.24.52, order m1) the Windows starter tells the page WHICH model it chose.
# Adam, 2026-12-09: the starter "chose the built-in engine" and opened Chrome, and the page loaded nothing until he
# went into the AI tile. lantern-engine.ps1 assess already finds FITS (the largest chat model that fits the card);
# start-lantern.bat did not pass it. The contract:
#   - lantern-engine.ps1 assess prints FITSQ=<file name> when FITS is a name made only of letters, digits, dot,
#     underscore and hyphen and ending .gguf (nothing in it that a URL or cmd.exe reads specially), else FITSQ=
#     (empty); its header documents the key;
#   - start-lantern.bat reads FITSQ into AFITSQ in the same loop as ENGINE and WHY, sets MODELQ=&model=<it> only
#     when AFITSQ is defined, and the built-in path's address is ...?engine=builtin!LIBQ!!MODELQ!;
#   - the .ps1 is run when PowerShell (pwsh) is installed, else "PS ENGINE START CHECKS SKIPPED (no pwsh)".
# Text level for the .bat (no cmd.exe here). Takes a second. Usage: python3 tests/engine_start_kit.py [repo root]
import os, re, shutil, subprocess, sys, tempfile
ROOT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIT = os.path.join(ROOT, "kit")
fails = []
def ok(name, cond, info=""):
    if cond: print("PASS  " + name)
    else:
        fails.append(name); print("FAIL  " + name + (("  -- got: " + str(info)[-600:]) if info != "" else ""))
bat = open(os.path.join(KIT, "start-lantern.bat"), encoding="latin-1").read()
ps = open(os.path.join(KIT, "lantern-engine.ps1"), encoding="latin-1").read()

ok("lantern-engine.ps1 documents FITSQ in its header", re.search(r"^#\s+FITSQ=", ps, re.M) is not None)
ok("lantern-engine.ps1 assess prints FITSQ", re.search(r'Say\s+"FITSQ"', ps) is not None)
ok("lantern-engine.ps1 gives FITSQ only for a plain name: -match '^[A-Za-z0-9._-]+\\.gguf$'", "'^[A-Za-z0-9._-]+\\.gguf$'" in ps)
ok("start-lantern.bat reads FITSQ from assess into AFITSQ", re.search(r'if /I "%%a"=="FITSQ" set "AFITSQ=%%b"', bat) is not None)
ok("start-lantern.bat clears AFITSQ and MODELQ before it reads them", 'set "AFITSQ="' in bat and 'set "MODELQ="' in bat)
ok("start-lantern.bat sets MODELQ=&model=!AFITSQ! only when AFITSQ is defined", 'if defined AFITSQ set "MODELQ=&model=!AFITSQ!"' in bat)
m = re.search(r'^set "URL=file:///!URL: =%%20!\?engine=builtin(.*)"\s*$', bat, re.M)
ok("the built-in path's address carries !LIBQ!!MODELQ!", m is not None and m.group(1) == "!LIBQ!!MODELQ!", m.group(0) if m else "no URL line")
ok("the address is still said and opened as before (NO_BROWSER, :findbrowser)", "if defined NO_BROWSER echo No browser is opened here" in bat and "call :findbrowser" in bat)
ok("ASCII only in both files", not re.search(r"[^\x00-\x7f]", bat + ps))

pwsh = shutil.which("pwsh") or shutil.which("powershell")
if not pwsh:
    print("PS ENGINE START CHECKS SKIPPED (no pwsh)")
else:
    def run(models, vram):
        e = dict(os.environ); e["LANTERN_VRAM_MB"] = str(vram)
        r = subprocess.run([pwsh, "-NoProfile", "-File", os.path.join(KIT, "lantern-engine.ps1"), "assess", "-Models", models], capture_output=True, text=True, env=e, timeout=60)
        return dict(l.split("=", 1) for l in r.stdout.splitlines() if "=" in l)
    tmp = tempfile.mkdtemp(prefix="engine-start-kit-")
    try:
        a = os.path.join(tmp, "a"); os.makedirs(a)
        for n, mb in (("Qwen3.5-9B-Q4_K_M.gguf", 5120), ("Qwen3.5-35B-A3B-UD-IQ3_S.gguf", 13800), ("mmproj-F16.gguf", 600)):
            with open(os.path.join(a, n), "wb") as f: f.truncate(mb * 1048576)
        d = run(a, 16384)
        ok("ps1: 16 GB pretended: FITS and FITSQ both name the 35B", d.get("FITS") == "Qwen3.5-35B-A3B-UD-IQ3_S.gguf" and d.get("FITSQ") == "Qwen3.5-35B-A3B-UD-IQ3_S.gguf", d)
        b = os.path.join(tmp, "b"); os.makedirs(b)
        with open(os.path.join(b, "my model & co.gguf"), "wb") as f: f.truncate(1048576)
        d = run(b, 16384)
        ok("ps1: a name with a space and an ampersand: FITS names it, FITSQ is empty", d.get("FITS") == "my model & co.gguf" and d.get("FITSQ", "x") == "", d)
        d = run(a, 2000)
        ok("ps1: nothing fits: FITSQ is empty", d.get("FITSQ", "x") == "", d)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

if fails:
    print("%d ENGINE START KIT CHECK(S) FAILED" % len(fails)); sys.exit(1)
print("ALL ENGINE START KIT CHECKS PASS")
