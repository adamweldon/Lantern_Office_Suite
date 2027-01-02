# photo_project_1273.py -- order p1 of 2027-01-01 (PHOTO_PROJECT, and the hooks Lantern.photo.fileKinds and menuMore): a picture kept
# as a project, with its words, shapes, adjustments, styles, masks and groups still editable, opened again exactly; a damaged or
# strange file refused in words with the picture open left as it was; a .psd that made words into pixels not called saved.
# Written before it was built. "hold" rows are right today and must stay so.
# Usage: python3 tests/browser/photo_project_1273.py [page: site/index.html or a candidate inner source]
import io, json, os, sys, threading, http.server, socketserver, zipfile
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
SITE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "site", "index.html")
fails = 0
def check(name, fn):
    global fails
    try: r = fn()
    except Exception as e: r = (False, "threw: " + str(e).split("\n")[0][:300])
    ok, info = r if isinstance(r, tuple) else (r, "")
    print(("PASS  " if ok else "FAIL  ") + name + ("" if ok else "  -- " + str(info)[:500]), flush=True)
    if not ok: fails += 1
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, p): return SITE if p.split("?")[0] in ("/", "/index.html") else "/nonexistent"
    def guess_type(self, p): return "text/html"
srv = socketserver.TCPServer(("127.0.0.1", 0), Hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
# the picture with everything in it, made in the page through the tile's own modules; and how two pictures are compared whole
SETUP = r"""() => {
  const P = Lantern.photo, D = P.doc, M = P.math; window.T = {};
  const cv = (w, h, f) => { const c = M.canvas(w, h), g = M.ctx(c), id = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const q = f(i % w, i / w | 0); for (let k = 0; k < 4; k++) id.data[i * 4 + k] = q[k]; } g.putImageData(id, 0, 0); return c; };
  T.cv = cv;
  T.full = () => {
    const d = D.create(120, 90, { name: 'Poster \u00e9 \u2019', dpi: 300, fill: [240, 230, 200] });
    d.exif = [['Place', 'SECRET-GPS-51.5']];
    const add = (o) => { const l = D.layer(o); d.layers.push(l); return l; };
    const soft = cv(64, 64, (x, y) => [x * 4, y * 4, 128, (x * y) & 255]);
    add({ name: 'Off the edge', cv: soft, x: -20, y: 50, opacity: 0.37, fill: 0.81, blend: 'multiply', lockAlpha: true, fx: { drop: { on: true, color: [0, 0, 0], opacity: 75, angle: 120, distance: 5, spread: 0, size: 5 } } });
    const g1 = D.layer({ name: 'Outer', kind: 'group', blend: 'pass-through', open: false }), g2 = D.layer({ name: 'Inner', kind: 'group', blend: 'normal', opacity: 0.5 });
    g1.gid = null; g2.gid = g1.id;
    const t = add({ name: 'Words', kind: 'text' }); t.gid = g2.id; t.text = Object.assign(P.text.defaults(), { str: 'For sale: \u00a35\nline <b>two</b>', size: 18, x: 8, y: 30, color: [10, 90, 20], tracking: 40, angle: 7 });
    d.layers.push(g2);
    const s = add({ name: 'Star', kind: 'shape' }); s.gid = g1.id; s.shape = { type: P.shapes.TYPES[0], x: 60, y: 10, w: 40, h: 30, fill: [200, 20, 20], stroke: [0, 0, 0], strokeWidth: 2 };
    d.layers.push(g1);
    const f = add({ name: 'Sunset', kind: 'fill', clip: true, visible: false }); f.fillSpec = { type: 'gradient', gradient: { stops: [[0, [255, 0, 0], 1], [1, [0, 0, 255], 0.5]] }, x0: 0, y0: 0, x1: 0, y1: 90 };
    const a = add({ name: 'Warmer', kind: 'adjust', locked: true }); a.adj = { type: 'vibrance', p: { vibrance: 40, saturation: 10 } };
    a.mask = { cv: cv(50, 40, (x, y) => [0, 0, 0, (x * 5 + y) & 255]), x: 10, y: 5, on: true, def: 255 };
    const same = add({ name: 'The same pixels', cv: soft, x: 30, y: 3, blend: 'screen' }); same.mask = { cv: cv(120, 90, (x) => [0, 0, 0, x * 2]), x: 0, y: 0, on: false, def: 0 };
    d.layers.forEach((l) => { if (l.gid === undefined) l.gid = null; });
    d.channels = [{ name: 'Alpha 1', cv: cv(120, 90, (x, y) => [0, 0, 0, x + y]) }]; d.guides = [{ v: 40 }, { h: -3.5 }];
    d.path = { closed: true, pts: [{ x: 1, y: 2, ix: 1, iy: 2, ox: 5.25, oy: 6 }, { x: 50, y: 60, ix: 40, iy: 60, ox: 50, oy: 60 }, { x: 9, y: 80, ix: 9, iy: 80, ox: 9, oy: 80 }] };
    d.pattern = cv(7, 5, (x, y) => [x * 30, y * 50, 90, 255]); const m = new Uint8Array(120 * 90); for (let i = 0; i < m.length; i++) m[i] = i % 251; D.setSel(d, m);
    d.fg = [12, 34, 56]; d.bg = [200, 100, 0]; d.active = 3; d.hist = [{ label: 'Open', state: D.snap(d) }]; return d;
  };
  // all a picture is, as text: every field that is its own, each canvas by its size and a sum of its pixels, a group by its place in the list
  const sum = (c) => { if (!c) return null; const a = M.pixels(c).data; let x = 2166136261; for (let i = 0; i < a.length; i++) { x ^= a[i]; x = Math.imul(x, 16777619); } return c.width + 'x' + c.height + ':' + (x >>> 0); };
  T.say = (d) => JSON.stringify({ name: d.name, w: d.w, h: d.h, dpi: d.dpi, fg: d.fg, bg: d.bg, active: d.active, guides: d.guides, path: d.path || null, sel: sum(d.sel), pattern: sum(d.pattern), channels: d.channels.map((c) => [c.name, sum(c.cv)]), all: sum(P.compose.all(d)),
    layers: d.layers.map((l) => ({ name: l.name, kind: l.kind, cv: l.kind === 'pixel' ? sum(l.cv) : null, x: l.x, y: l.y, visible: l.visible, opacity: l.opacity, fill: l.fill, blend: l.blend, clip: l.clip, lockAlpha: l.lockAlpha, locked: l.locked, open: l.open, adj: l.adj, text: l.text, shape: l.shape, fillSpec: l.fillSpec, fx: l.fx,
      mask: l.mask ? [sum(l.mask.cv), l.mask.x, l.mask.y, l.mask.on, l.mask.def] : null, gid: l.gid == null ? null : d.layers.findIndex((q) => q.id === l.gid) })) }, null, 1);
  T.b64 = async (blob) => { const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); };
  T.bytes = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
  T.status = () => Array.prototype.map.call(document.querySelectorAll('.ph-status'), (x) => x.textContent).join(' | ');
}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(); ctx = b.new_context(accept_downloads=True, viewport={"width": 1300, "height": 900}); pg = ctx.new_page(); errs = []; asked = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300])); pg.on("dialog", lambda d: (asked.append(d.message), d.dismiss()))
    pg.goto("http://127.0.0.1:%d/index.html#photo" % srv.server_address[1])
    pg.wait_for_function("!!(window.Lantern && Lantern.photo && Lantern.photo.api && document.querySelector('.ph-start'))", timeout=60000)
    J = pg.evaluate; J(SETUP)
    import base64
    def items():
        pg.click(".ph-mbtn:text-is('File')"); r = J("Array.prototype.map.call(document.querySelectorAll('.ph-menu > .ph-mitem'), (x) => [x.children[0].textContent, x.children[1].textContent])")
        pg.click(".ph-mbtn:text-is('File')"); return r
    def press(label):
        pg.click(".ph-mbtn:text-is('File')"); pg.click(".ph-menu > .ph-mitem:has(span:text-is(%s))" % json.dumps(label, ensure_ascii=False))
    def down(fn):
        with pg.expect_download(timeout=20000) as dl: fn()
        pg.wait_for_timeout(300); return dl.value.suggested_filename, open(dl.value.path(), "rb").read()
    def reads(raw, name="Poster \u00e9 \u2019.lphoto"):   # what Photo says of these bytes: the picture as text, or "refused: why" (its name is the file's, as for every other kind)
        return J("async ([t, n]) => { let d; try { d = await Promise.race([Lantern.photo.files.open({ bytes: T.bytes(t), name: n }), new Promise((ok, no) => setTimeout(() => no(new Error('NEVER ENDED')), 15000))]); } catch (e) { return 'refused: ' + (e && e.message); } return T.say(d); }", [base64.b64encode(raw).decode(), name])
    def remade(raw, change=None, drop=None, put=None):   # the project's zip made again by Python, project.json changed, a part left out or put in
        zi = zipfile.ZipFile(io.BytesIO(raw)); out = io.BytesIO(); zo = zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED)
        for n in zi.namelist():
            if n == drop: continue
            data = zi.read(n)
            if n == "project.json" and change:
                j = json.loads(data.decode("utf-8")); j = change(j) or j; data = j if isinstance(j, bytes) else json.dumps(j).encode()
            if put and n == put[0]: data = put[1]
            zo.writestr(n, data)
        zo.close(); return out.getvalue()
    J("() => Lantern.photo.api.openDoc(T.full())"); pg.wait_for_timeout(400)
    first = J("() => T.say(Lantern.photo.api.d)")
    def hold():
        it = [x for x in items()]; lab = [x[0] for x in it]
        return (["Save (.psd, with layers)", "Ctrl+S"] in it and ["Quick Export as PNG", ""] in it and "New\u2026" in lab and J("Lantern.photo.files.FORMATS.map((f) => f[0]).join()") == "psd,png,jpg,webp,gif,tif,bmp,pdf", it)
    check("hold: the File menu's own items and keys, and the eight formats of Export As", hold)
    check("the File menu saves a project: 'Save project (.lphoto: all stays editable)', Ctrl+Shift+S, just above Save (.psd)", lambda: (lambda it: (["Save project (.lphoto: all stays editable)", "Ctrl+Shift+S"] in it and it.index(["Save project (.lphoto: all stays editable)", "Ctrl+Shift+S"]) + 1 == it.index(["Save (.psd, with layers)", "Ctrl+S"]), it))(items()))
    kept = {"raw": None, "name": None}
    def saves():
        if "Save project (.lphoto: all stays editable)" not in [x[0] for x in items()]: return (False, "no such item")
        J("() => { Lantern.photo.api.d.saved = false; }")
        kept["name"], kept["raw"] = down(lambda: press("Save project (.lphoto: all stays editable)"))
        st = J("T.status()")
        return (kept["name"].endswith(".lphoto") and kept["name"].startswith("Poster") and "Saved Poster" in st and ".lphoto" in st and J("Lantern.photo.api.d.saved") is True, (kept["name"], st))
    check("the project is saved: a file named for the picture, said, and the picture counts as saved", saves)
    R = lambda: kept["raw"] or b"PK\x03\x04 nothing was saved"
    check("the picture itself is not changed by being saved", lambda: kept["raw"] is not None and J("T.say(Lantern.photo.api.d)") == first)
    check("opened again it is the same picture: every layer, pixel, word, shape, adjustment, style, mask, group, guide, channel, path, selection, pattern, colour and the resolution", lambda: (lambda g: (g == first, [(x, y) for x, y in zip(g.split("\n"), first.split("\n")) if x != y][:4] or g[:200]))(reads(R())))
    def standing():
        r = J("async (t) => { try { const d = await Lantern.photo.files.open({ bytes: T.bytes(t), name: 'x.lphoto' }); return [d.saved, d.hist.length, d.redoStack.length, new Set(d.layers.map((l) => l.id)).size === d.layers.length, d.layers.some((l) => l.cache || l.previewHidden)]; } catch (e) { return e.message; } }", base64.b64encode(R()).decode())
        return (r == [True, 1, 0, True, False], r)
    check("opened, it counts as saved, History begins with one step, each layer has an id of its own", standing)
    def undoable():
        r = J("async (t) => { try { const P = Lantern.photo, d = await P.files.open({ bytes: T.bytes(t), name: 'x.lphoto' }); const a = T.say(d); d.layers.forEach((l, i) => { if (l.kind === 'text') d.active = i; }); const c = T.say(d); P.doc.run(d, 'words', () => { d.layers[d.active].text.str = 'Sold'; d.layers[d.active].ver++; }); const e = T.say(d); P.doc.undo(d); return [e !== c, T.say(d) === c]; } catch (e) { return e.message; } }", base64.b64encode(R()).decode())
        return (r == [True, True], r)
    check("its words can be changed again, and Undo puts them back", undoable)
    def anyzip():
        z = zipfile.ZipFile(io.BytesIO(R())); n = z.namelist(); bad = z.testzip()
        im = np.asarray(Image.open(io.BytesIO(z.read("picture.png"))).convert("RGBA")).astype(int)
        w = np.array(J("Array.from(Lantern.photo.math.pixels(Lantern.photo.compose.all(Lantern.photo.api.d)).data)")).reshape(90, 120, 4)
        pics = [Image.open(io.BytesIO(z.read(x))).size for x in n if x.endswith(".png")]
        return (bad is None and "project.json" in n and "READ ME.txt" in n and (im == w).all() and len(z.read("READ ME.txt")) > 100, (bad, n, len(pics)))
    check("any program that opens a zip opens it: picture.png is the picture as it looks, each layer's pixels a PNG, and a READ ME says what it is", anyzip)
    check("pixels that two layers share are in the file once", lambda: (lambda n: (len(n) == 7, n))([x for x in zipfile.ZipFile(io.BytesIO(R())).namelist() if x.endswith(".png") and x != "picture.png"]))   # background, the shared one, two masks, channel, selection, pattern
    check("the camera's details are not in it", lambda: (kept["raw"] is not None and b"SECRET" not in b"".join(zipfile.ZipFile(io.BytesIO(R())).read(x) for x in zipfile.ZipFile(io.BytesIO(R())).namelist()), ""))
    check("known by what is in it, not by its name (a browser may rename it .zip)", lambda: reads(R(), "Poster \u00e9 \u2019.zip") == first)
    check("packed again by another program it still opens", lambda: reads(remade(R())) == first)
    # files that are damaged, cut, newer or strange: refused in words, never a wrong picture, never an endless wait
    cut = lambda: R()[: len(R()) * 2 // 3]
    def flip():
        raw = bytearray(R()); z = zipfile.ZipFile(io.BytesIO(bytes(raw))); i = [x for x in z.infolist() if x.filename.endswith(".png") and x.filename != "picture.png"][0]; raw[i.header_offset + 30 + len(i.filename) + i.file_size // 2] ^= 0x55; return bytes(raw)
    def lay(k, v, i=0):
        def f(j): j["layers"][i][k] = v
        return f
    def top(k, v):
        def f(j): j[k] = v
        return f
    def refused(raw, *words):
        g = reads(raw); return (g.startswith("refused: ") and "NEVER" not in g and "undefined" not in g and "not a function" not in g and "Cannot read" not in g and all(w in g for w in words), g[:200])
    png = lambda w, h: (lambda o: (Image.new("RGBA", (w, h), (1, 2, 3, 255)).save(o, "PNG"), o.getvalue())[1])(io.BytesIO())
    firstpic = lambda: [x for x in zipfile.ZipFile(io.BytesIO(R())).namelist() if x.endswith(".png") and x != "picture.png"][0]
    for name, mk, words in [
        ("cut short", cut, ["damaged"]), ("one byte of a layer's pixels changed", flip, ["damaged"]), ("a layer's pixels missing", lambda: remade(R(), drop=firstpic()), []),
        ("a layer's pixels of another size than it says", lambda: remade(R(), put=(firstpic(), png(3, 3))), []), ("a layer's pixels that are no picture", lambda: remade(R(), put=(firstpic(), b"hello")), []),
        ("made by a newer Lantern", lambda: remade(R(), top("version", 99)), ["newer"]), ("project.json that is not JSON", lambda: remade(R(), lambda j: b"{oops"), []), ("project.json that is a list", lambda: remade(R(), lambda j: b"[1]"), []),
        ("no layers", lambda: remade(R(), top("layers", [])), []), ("layers that are no list", lambda: remade(R(), top("layers", {"length": 3})), []), ("a width of 1e9", lambda: remade(R(), top("w", 1e9)), []), ("a width in words", lambda: remade(R(), top("w", "120")), []),
        ("a layer of an unknown kind", lambda: remade(R(), lay("kind", "smart")), []), ("a layer of the kind 'constructor'", lambda: remade(R(), lay("kind", "constructor")), []), ("an unknown blending mode", lambda: remade(R(), lay("blend", "glow")), []), ("an opacity of 7", lambda: remade(R(), lay("opacity", 7)), []),
        ("a place that is no number", lambda: remade(R(), lay("x", None)), []), ("a layer in a group that is not there", lambda: remade(R(), lay("gid", 77)), []), ("an adjustment Lantern does not have", lambda: remade(R(), lambda j: [l.update(adj={"type": "toString", "p": {}}) for l in j["layers"] if l["kind"] == "adjust"] and None), []),
        ("words that are missing", lambda: remade(R(), lambda j: [l.update(text=None) for l in j["layers"] if l["kind"] == "text"] and None), [])]:
        check("refused, in words: " + name, lambda mk=mk, words=words: refused(mk(), *words) if kept["raw"] else (False, "no project yet"))
    def ring(j):
        gs = [i for i, l in enumerate(j["layers"]) if l["kind"] == "group"]; a, c = j["layers"][gs[0]], j["layers"][gs[1]]
        ids = [l.get("id") for l in j["layers"]]; a["gid"] = c.get("id", gs[1]); c["gid"] = a.get("id", gs[0])
    check("refused, in words: two groups each inside the other", lambda: refused(remade(R(), ring)) if kept["raw"] else (False, "no project yet"))
    def tile_keeps():
        was = J("T.say(Lantern.photo.api.d)"); n = len(errs)
        J("async (t) => { Lantern.photo.open({ bytes: T.bytes(t), name: 'Bad.lphoto' }); }", base64.b64encode(cut()).decode()); pg.wait_for_timeout(900); st = J("T.status()")
        return (kept["raw"] is not None and J("T.say(Lantern.photo.api.d)") == was and "damaged" in st and len(errs) == n, (st, errs[n:]))
    check("a damaged project opened in the tile: said under the picture, and the picture open is still there", tile_keeps)
    def other():
        o = io.BytesIO(); z = zipfile.ZipFile(o, "w"); z.writestr("word/document.xml", "<w/>"); z.close(); g = reads(o.getvalue(), "letter.docx"); return (g.startswith("refused: this browser cannot open that kind of picture"), g[:200])
    check("hold: a zip that is no project is refused as it was", other)
    # a .psd: saved only when it kept everything
    def psd(mk):
        J("(m) => { const P = Lantern.photo, d = P.doc.create(60, 40, { name: 'Shot', fill: [9, 9, 9] }); Lantern.photo.api.d.saved = true; P.api.openDoc(d); " + mk + " P.api.refresh(); }", 0); pg.wait_for_timeout(200)
        n, raw = down(lambda: press("Save (.psd, with layers)")); return n, J("T.status()"), J("Lantern.photo.api.d.saved")
    RUN = "P.doc.run(d, 'x', () => { %s });"
    check("hold: a .psd of plain picture layers counts as saved, and is said as it was", lambda: (lambda r: (r[0] == "Shot.psd" and "Saved Shot.psd" in r[1] and "project" not in r[1] and r[2] is True, r))(psd(RUN % "d.layers[0].ver++;")))
    check("a .psd that made words into pixels does not count as saved, and the line says how to keep them: Save project", lambda: (lambda r: ("Saved Shot.psd" in r[1] and "File > Save project" in r[1] and r[2] is False, r))(psd(RUN % "const l = P.doc.layer({ name: 'W', kind: 'text' }); l.text = P.text.defaults(); P.doc.add(d, l);")))
    check("nor one with saved selections, guides or a path, which a .psd from Lantern does not hold", lambda: (lambda r: ("File > Save project" in r[1] and r[2] is False, r))(psd(RUN % "d.guides = [{ v: 5 }];")))
    def during():
        J("() => Lantern.photo.doc.begin(Lantern.photo.api.d)"); r = J("async () => { try { await Lantern.photo.files.save(Lantern.photo.api.d, 'lphoto', {}); return 'saved'; } catch (e) { return e.message; } }"); J("() => Lantern.photo.doc.cancel(Lantern.photo.api.d)")
        return (r != "saved" and "no such format" not in r, r)
    check("a project is not saved in the middle of a stroke, and it is said why", during)
    def while_saving():
        r = J("async () => { const P = Lantern.photo, d = T.full(); const s = T.say(d), p = P.files.save(d, 'lphoto', {}); P.doc.run(d, 'after', () => { const g = P.doc.touch(d, d.layers[0]).getContext('2d'); g.fillStyle = '#f0f'; g.fillRect(0, 0, 99, 99); d.layers[1].name = 'changed'; d.guides = []; }); try { const o = await p; return T.say(await P.files.open({ bytes: new Uint8Array(await o.blob.arrayBuffer()), name: o.name })) === s; } catch (e) { return e.message; } }")
        return (r is True, r)
    check("what is saved is the picture as it was when Save was pressed, whatever is done while it is written", while_saving)
    def heavy():
        r = J("""async () => { const P = Lantern.photo, w = 3000, h = 6000, c = P.math.canvas(w, h), g = c.getContext('2d'), a = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < a.length; i += 65536) crypto.getRandomValues(a.subarray(i, Math.min(a.length, i + 65536))); for (let i = 3; i < a.length; i += 4) a[i] = 255;
          g.putImageData(new ImageData(a, w, h), 0, 0); const d = P.doc.fromCanvas(c, 'Heavy'); try { const o = await P.files.save(d, 'lphoto', {}), q = await P.files.open({ bytes: new Uint8Array(await o.blob.arrayBuffer()), name: o.name }), b = q.layers[0].cv.getContext('2d').getImageData(0, 0, w, h).data; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return 'differs at ' + i; return o.blob.size > 70e6; } catch (e) { return e.message; } }""")
        return (r is True, r)
    check("a layer whose pixels make more than 64 MB (Lantern's zip reader opens no larger part) is saved so that it opens again", heavy)
    def mask_back():
        r = J("async () => { const P = Lantern.photo, d = T.full(), t = d.layers.find((l) => l.kind === 'text'), k = P.text.draw; t.mask = { cv: T.cv(120, 90, () => [0, 0, 0, 255]), x: 0, y: 0, on: true, def: 0 }; const m = t.mask; P.compose.all(d); P.text.draw = () => { throw new Error('no font'); }; const all = P.compose.all; P.compose.all = () => T.cv(120, 90, () => [0, 0, 0, 0]); try { await P.files.save(d, 'psd', {}); } catch (e) {} P.compose.all = all; P.text.draw = k; return t.mask === m; }")
        return (r is True, r)
    check("a .psd save that fails half way leaves the layer's mask on its layer", mask_back)
    # the hooks other modules use
    def hook():
        J("""() => { const P = Lantern.photo; (P.menuMore = P.menuMore || []).push({ menu: 'File', after: 'Place', items: () => [{ label: 'Probe item', run: () => { window.PROBE = 1; } }] }, { menu: 'File', items: () => { throw new Error('mine'); } }, { menu: 'Nowhere', items: () => [{ label: 'x', run: () => {} }] }); }""")
        lab = [x[0] for x in items()]
        if "Probe item" not in lab: return (False, lab)
        press("Probe item"); return (J("window.PROBE") == 1 and lab.index("Probe item") == [i for i, x in enumerate(lab) if x.startswith("Place")][0] + 1 and "Print\u2026" in lab, lab)
    check("the hook Lantern.photo.menuMore: an item put after another's label, one that throws passed over, the menu whole", hook)
    def kindhook():
        r = J("""async () => { const P = Lantern.photo; (P.fileKinds = P.fileKinds || []).push({ id: 'qqq', ext: '.qqq', matches: (b) => b[0] === 7 && b[1] === 7, read: (b, n) => Promise.resolve(P.doc.create(b[2], 4, { name: n })), write: (d) => Promise.resolve({ blob: new Blob(['q']), name: d.name + '.qqq' }) }); const d = await P.files.open({ bytes: new Uint8Array([7, 7, 31]), name: 'a.b.qqq' }), o = await P.files.save(d, 'qqq', {}); return [d.w, d.name, o.name]; }""")
        return (r == [31, "a.b", "a.b.qqq"], r)
    check("the hook Lantern.photo.fileKinds: a kind of file another module reads and writes", kindhook)
    check("no question was asked in a window, and no error was thrown in the page", lambda: (not asked and not errs, (asked, errs)))
    b.close()
print("ALL PHOTO PROJECT CHECKS PASS" if not fails else "PHOTO PROJECT CHECKS FAILED: %d" % fails)
sys.exit(1 if fails else 0)
