# photo_kept_1273.py -- order p2 of 2027-01-01 (PHOTO_KEPT, with PHOTO_TILE and PHOTO_DOC): a picture with changes not saved is not
# lost when another is opened in its place: it is kept, whole, and File > Back to ... brings it back, with no question asked; what is
# saved and what is not is known step by step (Undo back to the saved step is saved); the picture asked for last is the one that opens.
# Written before it was built. "hold" rows are right today and must stay so.
# Usage: python3 tests/browser/photo_kept_1273.py [page: site/index.html or a candidate inner source]
# The rows that press the File menu need order p1's hook Lantern.photo.menuMore; without it they are SKIPPED and said (the last line
# is then ALL PHOTO KEPT CHECKS PASS, BUT FOR n THAT NEED p1).
import json, os, sys, threading, http.server, socketserver
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
SITE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "site", "index.html")
fails = 0; skips = 0
class Need(Exception): pass
def check(name, fn):
    global fails, skips
    try: r = fn()
    except Need: skips += 1; print("SKIP  " + name + "  -- needs order p1's menu hook", flush=True); return
    except Exception as e: r = (False, "threw: " + str(e).split("\n")[0][:300])
    ok, info = r if isinstance(r, tuple) else (r, "")
    print(("PASS  " if ok else "FAIL  ") + name + ("" if ok else "  -- " + str(info)[:500]), flush=True)
    if not ok: fails += 1
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p): return SITE if p.split("?")[0] in ("/", "/index.html") else "/nonexistent"
    def guess_type(self, p): return "text/html"
srv = socketserver.TCPServer(("127.0.0.1", 0), Hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
SETUP = r"""() => {
  const P = Lantern.photo, D = P.doc, M = P.math; window.T = {};
  T.png = (name, w, rgb) => new Promise((ok) => { const c = M.canvas(w, 40), g = M.ctx(c); g.fillStyle = 'rgb(' + rgb + ')'; g.fillRect(0, 0, w, 40); c.toBlob((b) => b.arrayBuffer().then((a) => ok({ bytes: new Uint8Array(a), name: name + '.png' })), 'image/png'); });
  T.wait = (ms) => new Promise((r) => setTimeout(r, ms));
  T.until = async (f) => { for (let i = 0; i < 80; i++) { if (f()) return true; await T.wait(50); } return false; };
  T.open = async (name, w, rgb) => { const f = await T.png(name, w || 50, rgb || '1,2,3'); P.open(f); return T.until(() => P.api.d && P.api.d.name === name); };
  T.edit = (label, fn) => { const d = P.api.d; D.run(d, label || 'edit', () => { if (fn) return fn(d); const g = D.touch(d, d.layers[0]).getContext('2d'); g.fillStyle = '#0f0'; g.fillRect(0, 0, 5, 5); }); P.api.refresh(); };
  T.pix = (x, y) => Array.from(P.compose.all(P.api.d).getContext('2d').getImageData(x, y, 1, 1).data).slice(0, 3).join();
  T.kept = () => (P.kept ? P.kept.list().map((k) => k.name) : 'no Lantern.photo.kept');
  T.status = () => Array.prototype.map.call(document.querySelectorAll('.ph-status'), (x) => x.textContent).join(' | ');
  T.leave = () => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; };
  T.clear = () => { if (P.kept) P.kept.list().slice().forEach((k) => P.kept.drop(k.id)); if (P.api.d) P.api.d.saved = true; };
}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(); ctx = b.new_context(accept_downloads=True, viewport={"width": 1300, "height": 900}); errs = []; asked = []
    def page():
        pg = ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)[:300])); pg.on("dialog", lambda d: (asked.append(d.message), d.dismiss()))
        pg.goto("http://127.0.0.1:%d/index.html#photo" % srv.server_address[1])
        pg.wait_for_function("!!(window.Lantern && Lantern.photo && Lantern.photo.api && document.querySelector('.ph-start'))", timeout=60000); pg.evaluate(SETUP); return pg
    pg = page(); J = pg.evaluate
    def items():
        pg.click(".ph-mbtn:text-is('File')"); r = J("Array.prototype.map.call(document.querySelectorAll('.ph-menu > .ph-mitem'), (x) => x.children[0].textContent)"); pg.click(".ph-mbtn:text-is('File')"); return r
    hooked = J("() => { const P = Lantern.photo; if (!P.menuMore) return false; const k = { menu: 'File', items: () => [{ label: 'qq', run: () => {} }] }; P.menuMore.push(k); const r = P.menus(P.api)[0][1].some((i) => i.label === 'qq'); P.menuMore.splice(P.menuMore.indexOf(k), 1); return r; }")
    def back(name):
        if not hooked: raise Need()
        pg.click(".ph-mbtn:text-is('File')"); pg.click(".ph-menu > .ph-mitem:has(span:text-is(%s))" % json.dumps("Back to \u201c%s\u201d (not saved)" % name, ensure_ascii=False)); pg.wait_for_timeout(250)
    # --- saved, step by step ---
    def steps():
        r = J("""async () => { const P = Lantern.photo, D = P.doc, o = []; await T.open('S', 50); const d = P.api.d; o.push(d.saved); T.edit('a'); o.push(d.saved); D.undo(d); o.push(d.saved); D.redo(d); o.push(d.saved);
          if (D.markSaved) D.markSaved(d); else d.saved = true; o.push(d.saved); T.edit('b'); D.undo(d); o.push(d.saved); D.undo(d); o.push(d.saved); T.edit('c'); o.push(d.saved); D.undo(d); D.redo(d); o.push(d.saved); return o.join(); }""")
        return (r == "true,false,true,false,true,true,false,false,false", r)
    check("saved or not is known by the step: Undo to the saved step is saved, past it is not, another branch of the same length is not", steps)
    def far():
        r = J("async () => { const P = Lantern.photo, D = P.doc; await T.open('Far', 50); const d = P.api.d; T.edit('a'); if (D.markSaved) D.markSaved(d); for (let i = 0; i < 60; i++) T.edit('n' + i); let n = 0; while (D.undo(d)) { n++; if (d.saved) return 'a step said to be saved that is not: ' + d.hist.length; } return n; }")
        return (r == 50, r)
    check("with the saved step gone out of History (50 are kept) no other step is taken for it", far)
    def save_later():
        r = J("() => { const P = Lantern.photo, D = P.doc, d = P.api.d; if (!D.markSaved) return 'no markSaved'; T.edit('x'); const st = d.hist[d.hist.length - 1]; T.edit('y'); D.markSaved(d, st); const a = d.saved; D.undo(d); return [a, d.saved]; }"); return (r == [False, True], r)
    check("markSaved(d, step): a save that ends after another change marks the step it was made from", save_later)
    def star():
        r = J("async () => { await T.open('Star', 50); await T.wait(80); const t = () => document.querySelector('.ph-menubar').textContent; const a = / \\*$/.test(t()); T.edit('a'); const b = / \\*$/.test(t()); Lantern.photo.doc.undo(Lantern.photo.api.d); Lantern.photo.api.refresh(); return [a, b, / \\*$/.test(t())]; }"); return (r == [False, True, False], r)
    check("the star beside the picture's name comes with a change and goes when it is undone", star)
    def dpi():
        r = J("async () => { const P = Lantern.photo; await T.open('Dpi', 50); const d = P.api.d; d.dpi = 300; d.hist[0].state.dpi = 300; P.api.exec('imageSize', { w: 50, h: 40, method: 'bicubic', dpi: 72 }); const a = d.dpi; P.doc.undo(d); const c = d.dpi; P.doc.redo(d); return [a, c, d.dpi]; }"); return (r == [72, 300, 72], r)
    check("Undo of Image Size puts the resolution back too, and Redo brings it again", dpi)
    # --- kept when another is opened ---
    def keeps():
        J("T.clear()"); r = J("async () => { await T.open('First', 60, '10,20,30'); T.edit('green'); await T.open('Second', 70, '200,0,0'); await T.wait(150); return [Lantern.photo.api.d.name, T.pix(0, 0), T.kept(), T.status()]; }")
        return (r[0] == "Second" and r[1] == "200,0,0" and r[2] == ["First"] and "\u201cFirst\u201d has changes that are not saved: File > Back to \u201cFirst\u201d brings it back" in r[3], r)
    check("a picture with changes, another opened: the other opens, the first is kept, and the line says where", keeps)
    def brings():
        if hooked and "Back to \u201cFirst\u201d (not saved)" not in items(): return (False, items())
        back("First"); r = J("() => [Lantern.photo.api.d.name, T.pix(0, 0), T.pix(20, 20), T.kept(), Lantern.photo.api.d.saved, document.querySelector('.ph-menubar').textContent.slice(-2)]"); return (r == ["First", "0,255,0", "10,20,30", [], False, " *"], r)
    check("File > Back to \u201cFirst\u201d: it is there as it was, still not saved; the other, not changed, is not kept", brings)
    check("its History still goes back to the picture as opened", lambda: (lambda r: (r == [True, "10,20,30"], r))(J("async () => { const P = Lantern.photo; T.clear(); await T.open('H', 60, '10,20,30'); T.edit('green'); P.api.d.saved = false; await T.open('I', 50); if (!P.kept) return 'none'; P.kept.back(P.kept.list()[0].id); await T.wait(60); while (P.doc.undo(P.api.d)); return [P.api.d.saved, T.pix(0, 0)]; }")))
    def both():
        J("T.clear()"); r = J("async () => { const P = Lantern.photo; await T.open('A1', 50); T.edit(); await T.open('B1', 50); T.edit(); const k0 = T.kept(); if (!P.kept) return k0; P.kept.back(P.kept.list()[0].id); await T.wait(60); const r = [k0, P.api.d.name, T.kept()]; P.kept.back(P.kept.list()[0].id); await T.wait(60); return r.concat([P.api.d.name, T.kept(), P.api.d.listeners.length]); }")
        return (r == [["A1"], "A1", ["B1"], "B1", ["A1"], 1], r)
    check("two pictures with changes change places, back and forth, and neither is lost; one listener each", both)
    check("a picture not changed, or saved, is not kept", lambda: (lambda r: (r == [[], []], r))(J("async () => { const P = Lantern.photo; T.clear(); await T.open('N1', 50); await T.open('N2', 50); const a = T.kept(); T.edit(); if (P.doc.markSaved) P.doc.markSaved(P.api.d); else P.api.d.saved = true; await T.open('N3', 50); return [a, T.kept()]; }")))
    def new():
        J("T.clear()"); J("async () => { await T.open('Old', 50); T.edit(); }"); pg.click(".ph-mbtn:text-is('File')"); pg.click(".ph-menu > .ph-mitem:has(span:text-is('New\u2026'))"); pg.click(".ph-dialog .ph-dfoot button.primary"); pg.wait_for_timeout(250)
        r = J("() => [Lantern.photo.api.d.name, T.kept()]"); return (r == ["Untitled", ["Old"]], r)
    check("File > New\u2026 keeps it too", new)
    def merged():
        J("T.clear()"); r = J("async () => { const P = Lantern.photo; await T.open('M0', 50); T.edit(); const a = await T.png('x', 64, '50,50,50'), c = await T.png('y', 64, '150,150,150'); P.api.mergeExposures([a, c]); await T.until(() => P.api.d.name === 'Merged exposures'); await T.wait(100); return [P.api.d.saved, T.kept(), T.status(), T.leave()]; }")
        return (r[0] is False and r[1] == ["M0"] and "Merged 2 shots" in r[2] and "Back to \u201cM0\u201d" in r[2] and r[3] is True, r)
    check("Merge Exposures makes a picture that is nowhere else: not saved; the one before is kept, and both are said", merged)
    def four():
        J("T.clear()"); r = J("async () => { for (const n of ['K1', 'K2', 'K3', 'K4']) { await T.open(n, 50); T.edit(); } const a = T.kept(); await T.open('K5', 50); await T.wait(100); return [a, T.kept(), T.status()]; }")
        return (r[0] == ["K3", "K2", "K1"] and r[1] == ["K4", "K3", "K2"] and "\u201cK1\u201d is no longer kept" in r[2], r)
    check("three are kept, the newest first; when a fourth comes the oldest goes, and it is said", four)
    def light():
        J("T.clear()"); r = J("async () => { const P = Lantern.photo; await T.open('Big', 50); for (let i = 0; i < 20; i++) T.edit('s' + i); P.api.d.historySource = 9; const d = P.api.d; await T.open('Next', 50); return [d.hist.map((h) => h.label).join(), d.historySource || 0, d.redoStack.length, d.layers.some((l) => l.cache)]; }")
        return (r == ["Open,s17,s18,s19", 0, 0, False], r)
    check("a kept picture is light: its opening and its last three steps, no more (a phone has little memory)", light)
    def stroke():
        J("T.clear()"); r = J("async () => { const P = Lantern.photo; await T.open('Str', 50); T.edit(); const d = P.api.d; P.doc.begin(d); P.doc.touch(d, d.layers[0]).getContext('2d').clearRect(0, 0, 50, 40); await T.open('Str2', 50); if (!P.kept || !P.kept.list().length) return T.kept(); P.kept.back(P.kept.list()[0].id); await T.wait(60); return [!!P.api.d.open, T.pix(0, 0)]; }")
        return (r == [False, "0,255,0"], r)
    check("one left in the middle of a stroke comes back without the stroke, and can be worked on", stroke)
    def gone():
        J("T.clear()"); r = J("async () => { await T.open('G', 50); const a = T.leave(); T.edit(); const b = T.leave(); await T.open('G2', 50); const c = T.leave(); T.clear(); return [a, b, c, T.leave()]; }"); return (r == [False, True, True, False], r)
    check("closing Lantern asks (the browser's own question) while a changed picture is open or kept, and not else", gone)
    def undone():
        r = J("async () => { await T.open('U', 50); T.edit(); Lantern.photo.doc.undo(Lantern.photo.api.d); const a = T.leave(); await T.open('U2', 50); return [a, T.kept()]; }"); return (r == [False, []], r)
    check("a change undone is nothing to lose: no question, not kept", undone)
    # --- opening ---
    def race():
        J("T.clear()"); r = J("""async () => { const P = Lantern.photo, real = P.files.open; P.files.open = (f) => T.wait(f.slow || 0).then(() => f.bad ? Promise.reject(new Error('BAD FILE')) : real(f)); try {
          const a = await T.png('Slow', 50), c = await T.png('Quick', 50); a.slow = 500; P.open(a); await T.wait(30); P.open(c); await T.wait(1000); const n = P.api.d.name, bad = await T.png('Bad', 50), q = await T.png('Quick2', 50); bad.slow = 300; bad.bad = true; P.open(bad); await T.wait(20); P.open(q); await T.wait(700); return [n, P.api.d.name, T.status().indexOf('BAD FILE') < 0]; } finally { P.files.open = real; } }""")
        return (r == ["Quick", "Quick2", True], r)
    check("the picture asked for last is the one that opens, though an earlier one takes longer to read", race)
    def placed():
        r = J("""async () => { const P = Lantern.photo; await T.open('Base', 80); const dt = (f) => { const t = new DataTransfer(); t.items.add(new File([f.bytes], f.name, { type: 'image/png' })); document.dispatchEvent(new DragEvent('drop', { dataTransfer: t, bubbles: true, cancelable: true })); }; dt(await T.png('p1', 10)); dt(await T.png('p2', 10)); await T.wait(600); return [P.api.d.name, P.api.d.layers.length]; }""")
        return (r == ["Base", 3], r)
    check("hold: two pictures dropped quickly on an open one are two layers of it", placed)
    def paste():
        q = page(); r = q.evaluate("""async () => { const P = Lantern.photo, go = (bytes, name, type) => { const t = new DataTransfer(); t.items.add(new File([bytes], name, { type: type })); document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: t, bubbles: true, cancelable: true })); };
          const f = await T.png('image', 33); go(f.bytes, 'image.png', 'image/png'); await T.until(() => P.api.d); await T.wait(150); const a = [P.api.d.w, P.api.d.saved, T.leave()]; go(new Uint8Array([1, 2, 3]), 'image.png', 'image/png'); await T.wait(400); return a.concat([P.api.d.layers.length, /cannot open/.test(T.status())]); }"""); q.close(run_before_unload=False)
        return (r == [33, False, True, 1, True], r)
    check("a picture pasted on the start page is nowhere else: not saved; a paste that cannot be read says so", paste)
    def accept():
        q = page(); r = q.evaluate("() => { const P = Lantern.photo; (P.fileKinds = P.fileKinds || []).push({ id: 'qqq', ext: '.qqq', matches: () => false }); location.hash = 'help'; return T.wait(200).then(() => { location.hash = 'photo'; return T.wait(300); }).then(() => document.querySelector('.ph-root input[type=file]').getAttribute('accept')); }"); q.close(run_before_unload=False)
        return ("image/*" in r and ".psd" in r and ".qqq" in r, r)
    check("the file picker offers the kinds other modules read (Lantern.photo.fileKinds), beside today's", accept)
    def tile():
        J("T.clear()"); r = J("async () => { const P = Lantern.photo; await T.open('Here', 50); T.edit(); location.hash = 'help'; await T.wait(200); P.open(await T.png('FromAnother', 50)); location.hash = 'photo'; const ok = await T.until(() => P.api.d && P.api.d.name === 'FromAnother'); return [ok, T.kept()]; }"); return (r == [True, ["Here"]], r)
    check("a picture handed over by another tile keeps the one that was being worked on", tile)
    check("no question was asked in a window, and no error was thrown in the page", lambda: (not asked and not errs, (asked, errs)))
    b.close()
print("PHOTO KEPT CHECKS FAILED: %d" % fails if fails else "ALL PHOTO KEPT CHECKS PASS" + (", BUT FOR %d THAT NEED p1" % skips if skips else ""))
sys.exit(1 if fails else 0)
