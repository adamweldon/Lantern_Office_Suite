# late_write_1271.py -- a made tile that writes its page anew after it has loaded (document.write, open, close), then Esc twice.
# A late write takes every listener off, the one that hears Esc twice too. A mend for it was made and taken out again (the lead's ruling
# of 2026-12-31: it spoilt right tiles), so this is the RECORD of the hole. The tiles, each with what SHOULD happen:
# tests/fixtures/frame_keys_1271/late_write_tiles.json. They were written when a made-up key counted; now only a real one does, so the
# Escs are pressed here, with real keys: one where the row's name says ONE, else two (what a tile's own two() sends counts for nothing).
# KNOWN: these rows are wrong today. Such a row passes while it is wrong and fails when it comes right (then take its name off).
# Usage: python3 tests/browser/late_write_1271.py [the page] [the fixture]   (about 2 minutes)
import sys, json, http.server, threading, os
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); A = sys.argv[1:]
PAGE = next(a for a in A + [os.path.join(HERE, "..", "..", "src", "lantern.inner.html")] if os.path.isfile(a) and not a.endswith(".json"))
ROWS = json.load(open(next((a for a in A if a.endswith(".json")), os.path.join(HERE, "..", "fixtures", "frame_keys_1271", "late_write_tiles.json")), encoding="utf-8"))["rows"]
B = open(PAGE, "rb").read()
KNOWN = {
  "document.write from a timer": "the late write takes the listener off",
  "document.writeln from a timer": "the late write takes the listener off",
  "document.write from an event handler": "the late write takes the listener off",
  "document.write from a load handler": "the late write takes the listener off",
  "document.write from DOMContentLoaded": "the late write takes the listener off",
  "document.open() alone, not closed": "the late write takes the listener off",
  "document.open(), write, not closed": "the late write takes the listener off",
  "document.open(), close(): the tile stays, Esc twice is told": "the shell takes the tile away after a late close",
  "repeated writes, then two: told once": "the late write takes the listener off",
  "a written script holds every key: it comes after the guard's": "the late write takes the listener off",
  "late write, then the tile holds every key": "the late write takes the listener off",
  "write(null, undefined, 1) writes as the browser does": "the late write takes the listener off",
  "after a late write no frame and no voice": "the late write takes the listener off",
  "a custom element taken out by the open adds a key holder first": "the late write takes the listener off",
  "the taken element puts itself back: the open is not done, the guard's listener stays": "the late write takes the listener off",
  "opened, written, opened again with a key holder element in it": "the late write takes the listener off",
  "a right tile: two writes after load build one page": "the late write takes the listener off",
  "the same by a late write": "the late write takes the listener off",
}
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(s):
        s.send_response(200); s.send_header("Content-Type", "text/html; charset=utf-8"); s.end_headers()
        try: s.wfile.write(B)
        except Exception: pass
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
bad = known = 0
with sync_playwright() as p:
    b = p.chromium.launch(channel="chromium", args=["--no-proxy-server"]); pg = b.new_page(viewport={"width": 1100, "height": 1500}); pg.goto("http://127.0.0.1:%d/#madetiles" % srv.server_port); pg.wait_for_selector("#mt-try"); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{window.__o=0;window.__k=[];addEventListener('message',function(e){if(e.data&&e.data.t==='out')__o++;if(e.data&&e.data.r3!==undefined)__k.push(e.data.r3);});}")
    for r in ROWS:
        if pg.evaluate("()=>!!document.querySelector('#mt-frame iframe')"): pg.click("#mt-stop")
        pg.fill("#mt-src", r["html"]); pg.evaluate("()=>{__o=0;__k=[];}"); pg.click("#mt-try"); pg.wait_for_selector("#mt-frame iframe"); pg.wait_for_timeout(1500)
        q = pg.evaluate("()=>{var e=document.querySelector('#mt-frame iframe');if(!e)return null;e.scrollIntoView({block:'nearest'});var r=e.getBoundingClientRect();return [r.left,r.top];}"); pg.wait_for_timeout(200)
        if q: pg.mouse.click(q[0] + 300, q[1] + 200); pg.wait_for_timeout(150)
        for i in range(1 if "ONE Esc" in r["name"] else 2): pg.keyboard.press("Escape", delay=80); pg.wait_for_timeout(80)
        pg.wait_for_timeout(300)
        got = {"out": pg.evaluate("()=>__o"), "said": pg.evaluate("()=>__k"), "status": pg.evaluate("()=>document.querySelector('#mt-out').textContent"), "there": pg.evaluate("()=>!!document.querySelector('#mt-frame iframe')")}
        e = r["expect"]; ok = got["out"] == e["out"] and got["there"] == (not e["out"]) and all(x in got["said"] for x in e.get("said", [])) and e.get("status", "") in got["status"] and not any(x in got["said"] for x in r.get("unsaid", []))
        why = KNOWN.get(r["name"]); wrong = ok if why else not ok; bad += wrong; known += bool(why) and not wrong
        print(("FAIL " + ("(has come right: take its name off KNOWN) " if why else "") if wrong else "known wrong (%s) " % why if why else "ok   ") + r["name"], got if wrong else ""); sys.stdout.flush()
    b.close()
print("%d LATE WRITE 1271 FAILURES of %d" % (bad, len(ROWS)) if bad else "%d rows known wrong\nALL LATE WRITE 1271 CHECKS PASS (%d)" % (known, len(ROWS)))
sys.stdout.flush(); os._exit(1 if bad else 0)
