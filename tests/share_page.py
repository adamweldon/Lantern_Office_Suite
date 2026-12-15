#!/usr/bin/env python3
"""share_page.py -- acceptance test for orders a1 (SHARE_ADDRESS), r1 (AI_QUEUE_VIEW) and c1 (SHARE_CARD), 1.24.58:
one strong computer serves Lantern's AI to the others on its network (agent/orders/2026-12-14-remote/PLAN.md).
Written by the lead before any module code; parts A, Q and C fail on the untouched 1.24.57 page.

A stand-in for the kit's llama-server serves the page, /v1/models, /props, /health, a /metrics with the two counts
the real one gives (llamacpp:requests_processing, llamacpp:requests_deferred) and a /v1/chat/completions that waits.
Chromium opens the page twice over: as http://127.0.0.1:<port>/ (the computer that shares) and as
http://lantern-host.test:<port>/ (the same stand-in under a name that is not this computer's: a phone's view).

  A. Lantern.share.address(): the address the start script handed the page (share=...), only a private address or a
     .local name, only on the sharing computer's own page; every other value is "".
  Q. Lantern.aiQueue and the line #lantern-ai-queue: the counts as the server gives them, in the sentences the order
     fixes; nothing asked of /metrics for a quick answer, on a page nobody shares, or after a 404; a call that the
     host drops says so; the reply and the request are untouched.
  C. The AI tile's section "share": the address as text and as a QR code that a decoder reads back as that address;
     the warning; with no share, how to start it and no code.
Usage: python3 tests/share_page.py   (LANTERN_PAGE=<an html file> to serve another page than site/index.html)
"""
import json, os, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = open(os.environ.get("LANTERN_PAGE") or os.path.join(ROOT, "site", "index.html"), "rb").read()
CFG = {"metrics": (2, 3), "delay": 0.0, "drop": False}
SEEN = {"metrics": 0, "bodies": []}
FAILS = []
REPLY = "The stand-in says hello."


def check(name, ok, detail=""):
    print(("ok   " if ok else "FAIL ") + name + ("" if ok or detail == "" else " -- got: " + str(detail)[:500]))
    if not ok:
        FAILS.append(name)


class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *a):
        pass

    def send(self, code, body, ctype="application/json"):
        b = body if isinstance(body, bytes) else body.encode("utf-8")
        self.send_response(code); self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store"); self.send_header("Access-Control-Allow-Origin", "*"); self.end_headers(); self.wfile.write(b)

    def do_GET(self):
        p = self.path.split("?")[0]
        if p in ("/", "/index.html"): return self.send(200, PAGE, "text/html; charset=utf-8")
        if p == "/v1/models":
            other = (self.headers.get("Host") or "").startswith("other-host.local")   # a computer at a private address that is not this Lantern
            return self.send(200, json.dumps({"data": [{"id": "Some-Other-Model.gguf" if other else "Qwen3.5-4B-Q4_K_M.gguf"}]}))
        if p == "/props": return self.send(200, json.dumps({"modalities": {"vision": False, "audio": False}}))
        if p == "/health": return self.send(200, '{"status":"ok"}')
        if p == "/metrics":
            SEEN["metrics"] += 1
            if CFG["metrics"] is None: return self.send(404, '{"error":{"code":404,"message":"This server does not support metrics endpoint. Start it with `--metrics`","type":"not_supported_error"}}')
            a, b = CFG["metrics"]
            return self.send(200, "# HELP llamacpp:prompt_tokens_total Number of prompt tokens processed.\n# TYPE llamacpp:prompt_tokens_total counter\nllamacpp:prompt_tokens_total 4711\n"
                             "# HELP llamacpp:requests_processing Number of requests processing.\n# TYPE llamacpp:requests_processing gauge\nllamacpp:requests_processing %d\n"
                             "# HELP llamacpp:requests_deferred Number of requests deferred.\n# TYPE llamacpp:requests_deferred gauge\nllamacpp:requests_deferred %d\n" % (a, b), "text/plain; version=0.0.4")
        return self.send(404, "{}")

    def do_POST(self):
        n = int(self.headers.get("Content-Length") or 0); raw = self.rfile.read(n)
        if self.path.split("?")[0] != "/v1/chat/completions": return self.send(404, "{}")
        SEEN["bodies"].append(raw.decode("utf-8", "replace"))
        if CFG["drop"]:
            time.sleep(2.6)
            try: self.connection.shutdown(2)
            except Exception: pass
            self.close_connection = True
            return
        time.sleep(CFG["delay"])
        self.send(200, json.dumps({"choices": [{"message": {"role": "assistant", "content": REPLY}, "finish_reason": "stop"}], "usage": {"prompt_tokens": 5, "completion_tokens": 6}}))


srv = ThreadingHTTPServer(("127.0.0.1", 0), H); srv.daemon_threads = True
PORT = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
OWN = "http://127.0.0.1:%d/" % PORT            # the page on the computer that shares
FAR = "http://lantern-host.test:%d/" % PORT    # the same page as another device sees it
ADDR = "http://192.168.1.20:8080/"
CADDR = "http://lantern-mac.local:%d/" % PORT     # the sharing computer under its .local name: the card asks it who it is
XADDR = "http://other-host.local:%d/" % PORT      # another computer at an allowed address

S_WAIT = "The shared computer is answering 2 questions now, and 3 more are waiting their turn. Yours may be one of those waiting."
S_ONE = "The shared computer is answering 1 question now, and 1 more is waiting its turn. Yours may be one of those waiting."
S_ONCE = "The shared computer is answering 3 questions at once, so each comes more slowly."
S_GONE = "The shared computer does not answer. It may be asleep, switched off, or on another network. Ask whoever runs it, then send your question again."
S_DARK = "Your question was not answered: the screen went off or the page was put away while it waited. Send it again."

CALL = """() => { window.__r = null; window.Lantern.ai.callServer([{role: 'user', content: 'hello there'}], {max_tokens: 64})
  .then(function (x) { window.__r = {ok: true, text: window.Lantern.ai.textOf ? window.Lantern.ai.textOf(x) : x, raw: typeof x === 'string' ? x : JSON.stringify(x)}; },
        function (e) { window.__r = {ok: false, name: e && e.name, message: String(e && e.message)}; }); }"""
STATE = """() => { var q = window.Lantern.aiQueue, s = q && q.state ? q.state() : null, el = document.getElementById('lantern-ai-queue');
  var shown = !!(el && el.textContent && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
  return {state: s, line: shown ? el.textContent.replace(/\\s+/g, ' ').trim() : '', role: el ? el.getAttribute('role') : null}; }"""
CARD = """() => { var p = (window.Lantern.aiPanels || []).filter(function (x) { return x && x.id === 'share'; })[0]; if (!p) return null;
  var d = document.createElement('div'); d.id = 'share-test'; document.body.appendChild(d); p.render(d);
  return true; }"""
CARD_READ = """() => { var p = (window.Lantern.aiPanels || []).filter(function (x) { return x && x.id === 'share'; })[0], d = document.getElementById('share-test');
  var c = d.querySelector('canvas[data-share-qr]');
  return {title: String(p.title), text: d.textContent.replace(/\\s+/g, ' '), png: c ? c.toDataURL('image/png') : null, w: c ? c.width : 0, h: c ? c.height : 0}; }"""


def main():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        br = pw.chromium.launch(args=["--host-resolver-rules=MAP lantern-host.test 127.0.0.1, MAP lantern-mac.local 127.0.0.1, MAP other-host.local 127.0.0.1"])
        errs = []

        def open_page(url):
            pg = br.new_page(viewport={"width": 1100, "height": 800})
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.goto(url, wait_until="load", timeout=120000)
            pg.wait_for_function("window.Lantern && window.Lantern.ai && window.Lantern.ai.server && window.Lantern.ai.server.checked", timeout=120000)
            return pg

        def run(pg, secs_before_look, counts=(2, 3), delay=5.0, drop=False, before=None):
            CFG.update(metrics=counts, delay=delay, drop=drop); SEEN["metrics"] = 0; SEEN["bodies"] = []
            pg.evaluate(CALL)
            if before: before()
            time.sleep(secs_before_look)
            mid = pg.evaluate(STATE)
            pg.wait_for_function("window.__r !== null", timeout=30000)
            time.sleep(0.4)
            return mid, pg.evaluate("window.__r"), pg.evaluate(STATE), SEEN["metrics"], list(SEEN["bodies"])

        # ---- A: the address the start script hands the page
        def addr(url):
            pg = open_page(url)
            v = pg.evaluate("window.Lantern.share && typeof window.Lantern.share.address === 'function' ? window.Lantern.share.address() : null")
            pg.close(); return v
        good = [("http://192.168.1.20:8080/", ADDR), ("http%3A%2F%2F192.168.1.20%3A8080%2F", ADDR), ("http://192.168.1.20:8080", ADDR), ("http://10.1.2.3/", "http://10.1.2.3/"),
                ("http://172.16.0.1:8080/", "http://172.16.0.1:8080/"), ("http://172.31.255.254:8080/", "http://172.31.255.254:8080/"), ("http://my-mac.local:8080/", "http://my-mac.local:8080/"),
                ("http://169.254.10.20:8080/", "http://169.254.10.20:8080/"),
                ("http://a.b.c.local:1/", "http://a.b.c.local:1/"), ("http://10.0.0.local/", "http://10.0.0.local/")]   # review 1: a name of four labels is a name
        bad = ["http://evil.example.com/", "javascript:alert(1)", "http://8.8.8.8:8080/", "https://192.168.1.20:8080/", "http://192.168.1.20:8080/path", "http://192.168.1.999:8080/",
               "http://172.32.0.1:8080/", "http://192.168.1.20:8080/?x=1", "http://192.168.1.20:99999/", "http://user@192.168.1.20:8080/", "http://192.168.1.20.evil.com:8080/",
               "http://evil.com/.local/", "http://a b.local:8080/", "//192.168.1.20:8080/", "http://.local:8080/", "http://127.0.0.1:8080/", "",
               "http://" + "a" * 64 + ".local/", "http://" + ".".join(["abcdefgh"] * 31) + ".local/", "http://192.168.010.1/", "http://local/"]   # review 1: a label over 63, a name over 253, a number with a leading zero, local alone
        got = [(g, addr(OWN + "?kit=0&share=" + g + "&engine=server")) for g, _ in good]
        check("A1. a private address or a .local name handed over with share= is given back, with its closing slash (%d forms)" % len(good),
              [v for _, v in got] == [w for _, w in good], [x for x, (_, w) in zip(got, good) if x[1] != w][:3])
        gotb = [(b, addr(OWN + "?share=" + b)) for b in bad]
        check("A2. every other value is no address (%d forms: a public address, https, a path, a name that is not .local, a script)" % len(bad),
              all(v == "" for _, v in gotb), [x for x in gotb if x[1] != ""][:4])
        check("A3. no share= at all is no address", addr(OWN) == "")
        check("A4. only the sharing computer's own page takes the address: the same words on a page another computer serves give none", addr(FAR + "?share=" + ADDR) == "")

        # ---- Q: what a waiting person sees
        far = open_page(FAR)
        has = far.evaluate("!!(window.Lantern.aiQueue && typeof window.Lantern.aiQueue.state === 'function' && typeof window.Lantern.aiQueue.onChange === 'function')")
        check("Q0. Lantern.aiQueue has state() and onChange()", has)
        if has:
            far.evaluate("window.__n = 0; window.Lantern.aiQueue.onChange(function () { window.__n++; })")
            mid, res, end, nm, bodies = run(far, 3.3)
            st = mid["state"] or {}
            check("Q1. on a page another computer serves, 3.3 s into a call the state is the server's counts (2 answering, 3 waiting)",
                  st.get("known") is True and st.get("processing") == 2 and st.get("waiting") == 3, st)
            check("Q2. ...and the line #lantern-ai-queue says it, in the order's sentence, with role=status", mid["line"] == S_WAIT and mid["role"] == "status" and st.get("text") == S_WAIT, mid)
            check("Q3. the reply is the server's, untouched, and the line is gone when it has come", res and res.get("ok") and REPLY in str(res.get("raw")) and end["line"] == "" and (end["state"] or {}).get("text") == "", [res, end])
            check("Q4. /metrics was asked once or twice in a 5 s call (first at 1.5 s, then every 2 s), and onChange was told", 1 <= nm <= 2 and far.evaluate("window.__n") >= 1, [nm, far.evaluate("window.__n")])
            far_body = bodies[0] if bodies else None
            mid, res, end, nm, _ = run(far, 0.1, delay=0.2)
            time.sleep(2.2)
            check("Q5. an answer that comes within 1.5 s asks /metrics nothing, then or after", res and res.get("ok") and SEEN["metrics"] == 0 and mid["line"] == "", [SEEN["metrics"], mid])
            mid, res, end, nm, _ = run(far, 2.4, counts=(1, 0), delay=3.2)
            check("Q6. one question answering and none waiting (yours): the counts are known and nothing is said", (mid["state"] or {}).get("known") is True and mid["line"] == "" and (mid["state"] or {}).get("text") == "", mid)
            mid, res, end, nm, _ = run(far, 2.4, counts=(3, 0), delay=3.2)
            check("Q7. three answering and none waiting: 'at once, so each comes more slowly' (not 'yours among them': review 1 found that untrue when the host has lost the question)", mid["line"] == S_ONCE, mid)
            mid, res, end, nm, _ = run(far, 2.4, counts=(1, 1), delay=3.2)
            check("Q8. one answering and one waiting, in the singular", mid["line"] == S_ONE, mid)
            mid, res, end, nm, _ = run(far, 0.5, drop=True)
            check("Q9. the host goes away in the middle of a call: the call fails as it did before (the same error), and the line says the shared computer does not answer",
                  res and res.get("ok") is False and end["line"] == S_GONE and (end["state"] or {}).get("text") == S_GONE, [res, end])
            hide = lambda: (time.sleep(0.8), far.evaluate("() => { Object.defineProperty(document, 'hidden', {get: function () { return true; }, configurable: true}); Object.defineProperty(document, 'visibilityState', {get: function () { return 'hidden'; }, configurable: true}); document.dispatchEvent(new Event('visibilitychange')); }"))
            mid, res, end, nm, _ = run(far, 0.2, drop=True, before=hide)
            check("Q10. the screen went off while it waited and the call failed: the line says that, not that the host is gone", res and res.get("ok") is False and end["line"] == S_DARK, [res, end])
            far.close()
            far = open_page(FAR)
            mid, res, end, nm, _ = run(far, 3.3, counts=None)
            mid2, res2, end2, nm2, _ = run(far, 3.3, counts=None)
            check("Q11. a server with no /metrics (404): nothing is known, nothing is said, and it is asked once and never again on that page",
                  (mid["state"] or {}).get("known") is False and mid["line"] == "" and nm == 1 and nm2 == 0 and res2 and res2.get("ok"), [mid, nm, nm2])
            far.close()
            own = open_page(OWN)
            mid, res, end, nm, bodies = run(own, 3.3)
            check("Q12. on this computer's own page, not shared, a slow call asks /metrics nothing and says nothing", nm == 0 and mid["line"] == "" and (mid["state"] or {}).get("known") is False and res and res.get("ok"), [nm, mid])
            check("Q13. the request sent to the model is the same, byte for byte, on the shared page and on the plain one", far_body is not None and bodies and bodies[0] == far_body, [far_body, bodies[:1]])
            own.close()
            host = open_page(OWN + "?share=" + ADDR)
            mid, res, end, nm, _ = run(host, 3.3)
            check("Q14. on the sharing computer's own page (opened with share=) the waiting line is shown too", mid["line"] == S_WAIT and nm >= 1, [nm, mid])
            host.close()
        else:
            far.close()

        # ---- C: the AI tile's section
        def card_of(url, counts=(0, 0)):
            CFG.update(metrics=counts, delay=0.0, drop=False)
            pg = open_page(url)
            if not pg.evaluate(CARD): pg.close(); return None
            time.sleep(3.0)   # the section asks this computer and the address who they are before it shows an address
            c = pg.evaluate(CARD_READ); pg.close(); return c
        card = card_of(OWN + "?kit=0&share=" + CADDR)
        check("C0. the AI tile has a section with the id share", card is not None)
        if card:
            t = card["text"]
            check("C1. on the sharing computer it shows the address as text", CADDR in t, t[:300])
            check("C2b. (review 2) ...and it asks the person to check it against the address the start window printed", "Check that it is the address Lantern\u2019s start window printed" in t, t[:500])
            check("C2. ...and the warning: anyone on this Wi-Fi, unencrypted, no names or medical details", "Anyone on this Wi-Fi" in t and "unencrypted" in t and "names or medical details" in t, t[:400])
            dec = None
            try:
                import base64, cv2, numpy as np
                if card["png"]:
                    img = cv2.imdecode(np.frombuffer(base64.b64decode(card["png"].split(",", 1)[1]), np.uint8), cv2.IMREAD_GRAYSCALE)
                    dec = cv2.QRCodeDetector().detectAndDecode(img)[0]
                check("C3. the QR code on the card (canvas[data-share-qr], at least 150 pixels a side) is read by a decoder as the same address", dec == CADDR and card["w"] >= 150 and card["w"] == card["h"], [dec, card["w"], card["h"]])
            except ImportError:
                check("C3. the card has a QR code (canvas[data-share-qr]) -- OpenCV is not on this machine, so it was NOT read back", bool(card["png"]) and card["w"] >= 150)
        NOT = "Lantern could not confirm the sharing address from this page, so it is not shown. Use the address in Lantern\u2019s start window."
        card = card_of(OWN + "?share=" + CADDR, counts=None)
        check("C6. (review 1) a link with share= on a computer that is not sharing (its server has no /metrics): no address, no code, and it says the address could not be confirmed",
              card is not None and card["png"] is None and "http://" not in card["text"] and NOT in card["text"], card and card["text"][:300])
        card = card_of(OWN + "?share=" + XADDR)
        check("C7. (review 1) a link with share= naming another computer (it answers with another model): no address, no code, could not be confirmed",
              card is not None and card["png"] is None and "http://" not in card["text"] and NOT in card["text"], card and card["text"][:300])
        card = card_of(OWN + "?share=" + ADDR)
        check("C8. (review 1) an address that does not answer at all: no address, no code, could not be confirmed",
              card is not None and card["png"] is None and "http://" not in card["text"] and NOT in card["text"], card and card["text"][:300])
        card = card_of(OWN)
        check("C4. with no sharing, the section says how to start it (start-lantern with the word share, both the .sh and the .bat) and shows no code and no address",
              card is not None and card["png"] is None and "start-lantern.sh share" in card["text"] and "start-lantern.bat share" in card["text"] and "http://" not in card["text"], card and card["text"][:300])
        card = card_of(FAR)
        check("C5. on a page opened at another address than this computer's own, the section names that address, warns that questions cross the network unencrypted, and shows no code; it does not claim whose AI answers",
              card is not None and card["png"] is None and ("lantern-host.test:%d" % PORT) in card["text"] and "unencrypted" in card["text"] and "comes from another computer" not in card["text"] and "Its AI answers" not in card["text"], card and card["text"][:300])
        check("no page error in any of the pages", not errs, errs[:3])
        br.close()


main()
srv.shutdown()
print("SHARE PAGE CHECKS FAILED: %d" % len(FAILS) if FAILS else "ALL SHARE PAGE CHECKS PASS")
sys.exit(1 if FAILS else 0)
