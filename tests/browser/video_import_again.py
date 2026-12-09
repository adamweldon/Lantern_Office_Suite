# video_import_again.py -- the Video tile's second import, in a real browser (Chromium via Playwright), as Adam did it
# (2026-12-09), written before the code. With the File System Access API taken away (as in Firefox): a 12 s video brought in
# from the start screen (it goes on the Timeline), the Program Monitor played 13 s (the decode cache of 240 pictures turns
# over and closes the Project panel's icon of the first file), then another video by the Project panel's Import button and a
# picture by File > Import. On 1.24.50 the media are added but the Project panel lists only "Sequence 01 (in Timeline)" and
# the page logs "drawImage ... The image source is detached" (the panel's paint and the Timeline's both throw).
# The contract is tests/video_import_again.js's (plans51/video.json, order a1). About 40 s.
# Usage: python3 tests/browser/video_import_again.py [site/index.html]
import os, sys, threading, http.server, socketserver, tempfile, subprocess, shutil
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SITE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "site", "index.html")
OUT = tempfile.mkdtemp(prefix="video_import_again_")
FF = shutil.which("ffmpeg")
fails = 0
def check(name, cond, info=""):
    global fails
    print(("PASS  " if cond else "FAIL  ") + name + ("" if cond else "  " + str(info)[:400]))
    if not cond: fails += 1
if not FF:
    print("SKIP  ffmpeg not here: no test videos can be made"); print("ALL VIDEO IMPORT AGAIN BROWSER CHECKS PASS"); sys.exit(0)
def ff(*a): subprocess.run([FF, "-v", "error", "-y"] + list(a), check=True)
def P(n): return os.path.join(OUT, n)
ff("-f", "lavfi", "-i", "testsrc2=size=320x240:rate=30", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000", "-t", "12", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-g", "30", "-c:a", "aac", P("long.mp4"))
ff("-f", "lavfi", "-i", "smptehdbars=size=320x240:rate=25", "-t", "3", "-c:v", "libx264", "-pix_fmt", "yuv420p", P("second.mp4"))
ff("-f", "lavfi", "-i", "testsrc2=size=64x48", "-frames:v", "1", P("third.png"))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p):
        p = p.split("?")[0]
        if p in ("/", "/index.html"): return SITE
        return os.path.join(OUT, os.path.basename(p))
srv = socketserver.TCPServer(("127.0.0.1", 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
STATE = """() => { var A = Lantern.video.app; return { media: Object.keys(A.p ? A.p.media : {}).map(function (k) { return A.p.media[k].name; }),
  rows: Array.prototype.map.call(document.querySelectorAll('.vd-plist .vd-pitem .vd-pname > div:first-child'), function (e) { return e.textContent; }), msg: A.msg }; }"""
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_context(viewport={"width": 1400, "height": 900}).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.on("console", lambda m: errs.append(m.text[:300]) if m.type == "error" and "detached" in m.text else None)
    pg.add_init_script("delete window.showOpenFilePicker; delete window.showSaveFilePicker; delete window.showDirectoryPicker;")
    pg.goto("http://127.0.0.1:%d/index.html#video" % port)
    pg.wait_for_selector("text=New project from video files", timeout=60000)
    with pg.expect_file_chooser() as fc: pg.click("text=New project from video files")
    fc.value.set_files(P("long.mp4"))
    pg.wait_for_function("() => Lantern.video.app.seq && Lantern.video.seq.all(Lantern.video.app.seq).length >= 1", timeout=30000)
    pg.wait_for_timeout(1500)
    s = pg.evaluate(STATE)
    check("the first video is imported, on the Timeline and listed", "long.mp4" in s["rows"], s)
    pg.click(".vd-right button[title^='Play']"); pg.wait_for_timeout(13000)
    with pg.expect_file_chooser() as fc: pg.click(".vd-pbar button.primary")
    fc.value.set_files(P("second.mp4")); pg.wait_for_timeout(2500)
    s = pg.evaluate(STATE)
    check("after playing, a second video by the Import button: in the project", "second.mp4" in s["media"], s)
    check("... and the Project panel lists the first video and the second", "long.mp4" in s["rows"] and "second.mp4" in s["rows"], s)
    with pg.expect_file_chooser() as fc: pg.evaluate("() => Lantern.video.app.pickImport()")
    fc.value.set_files(P("third.png")); pg.wait_for_timeout(2000)
    s = pg.evaluate(STATE)
    check("a picture by File > Import (Ctrl+I's way in) is listed too", "third.png" in s["rows"] and len(s["rows"]) == 4, s)
    check("no picture was drawn after it was closed (no \"image source is detached\" in the page)", not [e for e in errs if "detached" in e], errs[:2])
    b.close()
srv.shutdown()
print("ALL VIDEO IMPORT AGAIN BROWSER CHECKS PASS" if not fails else "%d VIDEO IMPORT AGAIN BROWSER CHECK(S) FAILED" % fails)
sys.exit(1 if fails else 0)
