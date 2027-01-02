# review_photo_1273.py -- (1.24.73) the review of Photo's project file (.lphoto), of "saved", and of the pictures kept when another is
# opened, in Chromium. Written by a reviewer who wrote none of it. tests/fixtures/review_1273_photo/FINDINGS.md tells what was found, by letter.
# Parts: round (pictures of every kind and the .psd, .tif and .jpg fixtures saved as a project, opened, compared value for value),
#   files (broken, hostile and harmless .lphoto files, opened by the file box), saved (is a .psd called saved only when nothing was
#   lost; each other format; Undo and Redo), kept (pictures left with changes: words being typed, a stroke, a box, a transform under
#   way, a save being written, a reload), menu (360 wide and by the keyboard alone).
# KNOWN rows are wrong as the review found them: printed by letter, not failed; one that comes right says so.
# Usage: python3 tests/browser/review_photo_1273.py [site/index.html, or the root of a repository] [a part ...]   (about 4 minutes)
import base64, glob, json, os, re, sys, tempfile, time
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
FX = os.path.join(ROOT, "tests", "fixtures", "review_1273_photo"); sys.path.insert(0, FX); sys.dont_write_bytecode = True
from edits import apply
from PIL import Image
PARTS = ("round", "files", "saved", "kept", "menu"); ARGS = sys.argv[1:]
PAGE = os.path.abspath(next((a for a in ARGS if a not in PARTS), ROOT))
if os.path.isdir(PAGE): PAGE = os.path.join(PAGE, "site", "index.html")
WANT = [a for a in ARGS if a in PARTS] or PARTS
TMP = tempfile.mkdtemp(prefix="review_photo_1273_"); n = fails = 0
def use(name, got, right, letter=""):
    global n, fails
    good = got == right
    if letter: print("KNOWN %s %s%s" % (letter, name, "  (mended: make this row a check)" if good else "  " + str(got)[:170]))
    else:
        n += 1; fails += not good
        print(("ok   " if good else "FAIL ") + name + ("" if good else "  got %s, right %s" % (str(got)[:400], str(right)[:120])))
    sys.stdout.flush()
STAT = "()=>{var s=document.querySelector('.ph-status span[aria-live]')||document.querySelector('.ph-status');return s?s.textContent:''}"
OPENB = "([b,n])=>{var s=atob(b),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);"
def b64(f): return base64.b64encode(open(f, "rb").read()).decode()
class Ph:
    def __init__(s, p, w=1280, h=900):
        s.b = p.chromium.launch(channel="chromium", args=["--no-proxy-server"]); s.errs = []; s.reqs = []; s.asked = []
        s.pg = s.b.new_context(viewport={"width": w, "height": h}, accept_downloads=True).new_page(); s.pg.set_default_timeout(60000)
        s.pg.on("pageerror", lambda e: s.errs.append(str(e)[:160])); s.pg.on("request", lambda r: s.reqs.append(r.url[:100])); s.pg.on("dialog", lambda d: (s.asked.append(d.type), d.accept()))
        s.pg.goto("file://" + PAGE + "#photo"); s.pg.wait_for_function("window.Lantern&&Lantern.photo&&Lantern.photo.api&&Lantern.zip&&document.querySelector('.ph-start')"); s.pg.add_script_tag(path=os.path.join(FX, "page.js"))
    def ev(s, js, a=None): return s.pg.evaluate(js, a)
    def wait(s, ms): s.pg.wait_for_timeout(ms)
    def stat(s): return s.ev(STAT)
    def title(s): return s.ev("document.querySelector('.ph-menubar').lastChild.textContent")
    def menu(s, label): s.pg.click(".ph-mbtn:text-is('File')"); s.pg.locator(".ph-menu > .ph-mitem", has_text=label).first.click(); s.wait(80)
    def items(s): s.pg.click(".ph-mbtn:text-is('File')"); r = s.pg.locator(".ph-menu > .ph-mitem > span:first-child").all_text_contents(); s.pg.keyboard.press("Escape"); return r
    def opened(s, name): s.pg.wait_for_function("n=>Lantern.photo.api.d&&Lantern.photo.api.d.name===n", arg=name); s.wait(150)
    def open(s, c): s.pg.set_input_files("input[type=file][accept*=psd]", os.path.join(TMP, c + ".png")); s.opened(c)
    def hand(s, c): s.ev(OPENB + "Lantern.photo.open({bytes:u,name:n})}", [b64(os.path.join(TMP, c + ".png")), c + ".png"]); s.opened(c)
    def at(s, x, y): return s.ev("([x,y])=>{var v=Lantern.photo.api.view,r=v.cv.getBoundingClientRect(),q=v.toScreen(x,y);return[r.left+q[0],r.top+q[1]]}", [x, y])
    def stroke(s, a, b, up=True):
        s.pg.click(".ph-tool[data-id=brush]"); s.pg.mouse.move(*s.at(*a)); s.pg.mouse.down(); s.pg.mouse.move(*s.at(*b), steps=5)
        if up: s.pg.mouse.up(); s.wait(60)
    def words(s): s.pg.click(".ph-tool[data-id=type]"); s.pg.mouse.click(*s.at(20, 60)); s.wait(100); s.pg.keyboard.type("words")
    def down(s, label):
        with s.pg.expect_download() as d: s.menu(label)
        s.wait(200); return d.value
    def hist(s): return s.ev("Lantern.photo.api.d.hist.map(h=>h.label+(h.saved?'*':''))")
    def layers(s): return s.ev("Lantern.photo.api.d.layers.map(l=>l.name)")
    def kept(s): return s.ev("Lantern.photo.kept.list().map(k=>k.name)")
def part_round(p):
    x = Ph(p)
    for c in json.load(open(os.path.join(FX, "round.json"))):
        r = x.ev("s=>RV.round(RV.build(s))", c["steps"]); use("round: " + c["name"], [r["diff"], r["twice"], r["saved"], r["hist"]], [[], True, True, 1])
    two = x.ev("()=>{var s=[['new',{w:20,h:20,fill:[255,255,255]}],['noise',{seed:1}]],a=RV.build(s),b=RV.build(s),g=b.layers[1].cv.getContext('2d');g.fillStyle='#000';g.fillRect(3,3,1,1);return [RV.diff(a,b).length>0,RV.diff(a,a).length]}"); use("round: the comparing itself sees one pixel changed", two, [True, 0])
    for f in sorted(sum((glob.glob(os.path.join(ROOT, "tests/fixtures/photo_review*/inputs", e)) for e in ("*.ps[db]", "*.tif", "*.jpg")), [])):
        if os.path.basename(f) in ("im_bilevel_g4.tif", "im_jpeg.tif"): continue   # (kinds of TIFF Lantern says it does not open)
        r = x.ev(OPENB + "return Lantern.photo.files.open({bytes:u,name:n}).then(d=>RV.round(d))}", [b64(f), os.path.basename(f)]); use("round: " + "/".join(f.split(os.sep)[-3::2]), [r["diff"], r["twice"]], [[], True])
    use("round: no error in the page", x.errs, []); x.b.close()
def part_files(p):
    F = json.load(open(os.path.join(FX, "files.json"))); S = [["new", {"w": 40, "h": 30, "fill": [255, 255, 255]}], ["noise", {"seed": 1}], ["noise", {"seed": 2}], ["op", "addMask", {"how": "reveal"}]]; x = Ph(p)
    base = bytes(x.ev("s=>RV.again(RV.build(s),'lphoto').then(r=>Array.from(r.b))", S))
    for kind in ("harmless", "bad"):
        for c in F[kind]:
            if c.get("skip"): continue
            name, buf = apply(base, c["edits"]); x.errs.clear(); x.reqs.clear(); known = c.get("known", "")
            x.ev("s=>{var d=RV.build(s);d.saved=true;Lantern.photo.api.openDoc(d);window.was=d;window.__x=0;window.ls=JSON.stringify(localStorage);Lantern.photo.api.status('')}", S); x.wait(30)
            x.pg.set_input_files("input[type=file][accept*=psd]", files=[{"name": name, "mimeType": "application/octet-stream", "buffer": buf}])
            try: x.pg.wait_for_function("()=>{var t=(" + STAT + ")();return Lantern.photo.api.d!==was||t&&!/^opening/.test(t)}", timeout=6000 if known else 40000)
            except Exception:
                use("files: " + c["name"], "the page stands still", "opened or refused", known); x.b.close(); x = Ph(p); continue
            x.wait(60)
            r = x.ev("()=>{var a=Lantern.photo.api,o=[a.d!==was,(" + STAT + ")(),!window.__x&&!({}).polluted&&JSON.stringify(localStorage)===ls];try{Lantern.photo.ops.exec(a.d,'newLayer',{});Lantern.photo.doc.undo(a.d);a.refresh();Lantern.photo.compose.all(a.d);o.push('works')}catch(e){o.push(String(e))}return o}")
            out = "opened" if r[0] else "refused" if r[1].startswith("this Photo project ") else r[1]
            if c.get("either") and out in ("opened", "refused"): out = "either"
            use("files: " + c["name"], [out] + r[2:] + [x.errs[:], [q for q in x.reqs if not q.startswith("blob:")]], ["either" if c.get("either") else "opened" if kind == "harmless" or c.get("opens") else "refused", True, "works", [], []], known)
    x.b.close()
def part_saved(p):
    x = Ph(p)
    for c in json.load(open(os.path.join(FX, "saved.json"))):
        make = "s=>{var d=RV.build(s);d.saved=true;Lantern.photo.api.openDoc(d);d.saved=false;d.hist.forEach(h=>h.saved=false)}"
        x.ev(make, c["steps"]); x.wait(60); x.down("Save (.psd"); s = x.stat()
        use("saved: .psd of " + c["name"], [x.ev("Lantern.photo.api.d.saved"), "File > Save project keeps everything editable" in s], [c["saved"], not c["saved"]], c["known"])
        x.ev(make, c["steps"]); x.wait(60); d = x.down("Save project"); use("saved: project of " + c["name"], [x.ev("Lantern.photo.api.d.saved"), x.stat(), d.suggested_filename], [True, "Saved Made.lphoto", "Made.lphoto"])
    x.open("red"); D = "Lantern.photo.api.d.saved"; x.stroke((5, 5), (50, 50)); use("saved: the line above the picture has its star after a stroke", x.title()[-1], "*", "E"); x.stroke((5, 25), (60, 50)); x.ev("Lantern.photo.api.refresh()")
    for f in ("png", "jpg", "webp", "gif", "tif", "bmp", "pdf"):
        x.menu("Export As"); x.pg.locator(".ph-dialog select").first.select_option(f)
        with x.pg.expect_download(): x.pg.locator(".ph-dialog button", has_text="OK").click()
        x.wait(150); use("saved: " + f + " is not the picture saved", [x.ev(D), x.title()[-1]], [False, "*"])
    with x.pg.expect_download() as d: x.pg.keyboard.press("Control+s")
    x.wait(200); use("saved: Ctrl+S", [d.value.suggested_filename, x.stat(), x.ev(D), x.title()[-1]], ["red.psd", "Saved red.psd", True, "0"])
    k = x.pg.keyboard; seen = []
    for a in ("Control+z", "Control+Shift+Z", "Control+z", "Control+z", "Control+Shift+Z", "Control+Shift+Z"): k.press(a); x.wait(40); seen.append(x.ev(D))
    use("saved: Undo and Redo through the saved step", seen, [False, True, False, False, False, True]); x.stroke((9, 9), (40, 60)); use("saved: a stroke after it", x.ev(D), False); k.press("Control+z"); use("saved: and that undone", x.ev(D), True)
    k.press("Control+z"); x.stroke((9, 9), (80, 20)); use("saved: another way from there", [x.ev(D), x.hist()], [False, ["Open", "Brush", "Brush"]])
    with x.pg.expect_download() as d: k.press("Control+Shift+S")
    x.wait(200); use("saved: Ctrl+Shift+S", [d.value.suggested_filename, x.ev(D)], ["red.lphoto", True])
    x.ev("()=>{var D=Lantern.photo.doc,d=Lantern.photo.api.d,i;for(i=0;i<60;i++)Lantern.photo.ops.exec(d,'newLayer',{});for(i=0;i<60;i++)D.undo(d)}"); use("saved: the saved step fallen off the History", x.ev(D), False)
    x.ev("Lantern.photo.api.exec('imageSize',{w:100,h:75,method:'bicubic',dpi:300})"); a = x.ev("Lantern.photo.api.d.dpi"); k.press("Control+z"); use("saved: Undo of Image Size gives the resolution back", [a, x.ev("Lantern.photo.api.d.dpi")], [300, 72])
    use("saved: no error in the page", [x.errs, x.asked], [[], []]); x.b.close()
def part_kept(p):
    def fresh(): x = Ph(p); return x
    K = lambda q: "\u201c%s\u201d has changes that are not saved: File > Back to \u201c%s\u201d brings it back" % (q, q)
    x = fresh(); x.open("red")
    for i in range(6): x.stroke((10, 10 + i * 20), (150, 15 + i * 20))
    x.ev("()=>{window.red=Lantern.photo.api.d;window.was=Lantern.photo.compose.all(red)}"); x.open("green"); use("kept: the line", x.stat(), K("red")); use("kept: a picture not changed is not kept", [x.kept(), x.items()[3]], [["red"], "Back to \u201cred\u201d (not saved)"])
    x.menu("Back to"); use("kept: back, the same, with its first step and its last three", [x.ev("Lantern.photo.api.d===red&&RV.pix(was,Lantern.photo.compose.all(red))"), x.hist(), x.kept(), x.title()[-1]], ["", ["Open*", "Brush", "Brush", "Brush"], [], "*"])
    for c in ("blue", "orange", "purple"): x.open(c); x.stroke((10, 10), (100, 100))
    x.open("teal"); use("kept: three, and the fourth said", [x.kept(), x.stat()], [["purple", "orange", "blue"], K("purple") + "; \u201cred\u201d is no longer kept (three are)"])
    x.ev("location.hash=''"); x.wait(300); x.ev("location.hash='photo'"); x.wait(500); use("kept: the tile left and come back to", [x.kept(), x.title()], [["purple", "orange", "blue"], "teal \u2014 200 \u00d7 150"])
    x.pg.reload(); x.wait(1500); use("kept: a reload asks first; what was kept is then gone", [x.asked, x.ev("Lantern.photo.kept.list().length"), x.errs], [["beforeunload"], 0, []]); x.b.close()
    x = fresh(); x.open("red"); x.words(); x.hand("green"); x.pg.click(".ph-tool[data-id=brush]"); x.wait(100); use("kept: words being typed stay with the picture they were typed on", [x.layers(), x.kept()], [["Background"], ["red"]], "A"); x.b.close()
    for l in ("Save project", "Save (.psd"):
        x = fresh(); x.open("red"); x.words(); x.down(l); use("kept: %s with words being typed: they are in it, or it is not called saved" % l, x.ev("()=>{var d=Lantern.photo.api.d;return d.layers.length>1||!d.saved}"), True, "A"); x.b.close()
    x = fresh(); x.open("red"); x.stroke((5, 5), (50, 50)); x.stroke((5, 90), (150, 90), up=False); use("kept: a project in the middle of a stroke", x.ev("Lantern.photo.files.save(Lantern.photo.api.d,'lphoto').then(x=>'made',e=>e.message)"), "finish the stroke first, then save")
    x.hand("green"); x.pg.mouse.move(*x.at(80, 80)); x.pg.mouse.up(); x.wait(150); use("kept: a stroke under way is not carried into the next picture", [x.hist(), x.kept()], [["Open*"], ["red"]]); x.b.close()
    x = fresh(); x.open("red"); x.stroke((5, 5), (50, 50)); x.ev("()=>{window.old=Lantern.photo.api.d;window.was=Lantern.photo.compose.all(old)}"); x.pg.keyboard.press("Control+u"); x.wait(200); x.pg.locator(".ph-dialog input[type=range]").first.fill("90"); x.wait(300); x.hand("green"); x.menu("Back to"); use("kept: a box open with its preview leaves nothing behind", [x.ev("RV.pix(was,Lantern.photo.compose.all(old))"), x.hist()], ["", ["Open*", "Brush"]])
    x.pg.keyboard.press("Control+u"); x.wait(200); x.pg.locator(".ph-dialog input[type=range]").first.fill("90"); x.wait(300); x.ev("location.hash=''"); x.wait(300); x.ev("location.hash='photo'"); x.wait(500); x.menu("Save project"); x.pg.wait_for_function("()=>(" + STAT + ")()!=='saving\u2026'"); x.wait(100); use("kept: Save project after the tile was left with a box open", x.stat(), "Saved red.lphoto", "D"); x.b.close()
    x = fresh(); x.open("red"); x.pg.keyboard.press("Control+j"); x.pg.keyboard.press("Control+t"); x.wait(150); x.hand("green"); x.pg.keyboard.press("Enter"); x.wait(150); a = x.hist(); x.menu("Back to"); use("kept: a Free Transform under way: its layer shows again", [a, x.ev("Lantern.photo.api.d.layers.map(l=>!!l.previewHidden)"), x.layers()], [["Open*"], [False, False], ["Background", "Background copy"]]); x.b.close()
    x = fresh(); got = []; x.pg.on("download", lambda d: got.append(d.suggested_filename)); x.ev("()=>{window.b=RV.build([['new',{w:900,h:700,fill:[255,255,255],name:'Big'}],['noise',{seed:1}]]);Lantern.photo.api.openDoc(b)}"); x.wait(300); x.pg.keyboard.press("Control+Shift+S"); x.ev("Lantern.photo.api.openDoc(Lantern.photo.doc.create(50,50,{name:'Other',fill:[1,2,3]}))")
    for i in range(80):
        if got: break
        x.wait(250)
    x.wait(200); use("kept: another picture opened while a project is written: written, saved, no longer kept", [got, x.ev("b.saved"), x.kept()], [["Big.lphoto"], True, []])
    x.ev("()=>{var P=Lantern.photo,c=document.createElement('canvas');c.width=c.height=5;return new Promise(ok=>RV.noise(2000,1500,1).toBlob(a=>c.toBlob(b=>Promise.all([a.arrayBuffer(),b.arrayBuffer()]).then(x=>{P.open({bytes:new Uint8Array(x[0]),name:'first.png'});P.open({bytes:new Uint8Array(x[1]),name:'second.png'});setTimeout(ok,4000)}))))}"); use("kept: two opens, the one asked for last", x.title(), "second \u2014 5 \u00d7 5"); use("kept: no error in the page", [x.errs, x.asked], [[], []]); x.b.close()
def part_menu(p):
    for w, h in ((360, 740), (1280, 900)):
        x = Ph(p, w, h); x.open("red"); x.ev("Lantern.photo.api.exec('newLayer',{})"); x.ev("()=>{Lantern.photo.api.d.name='A holiday by the sea, summer 2026, the boats at evening (copy)'}"); x.open("green"); x.ev("scrollTo(0,0)"); k = x.pg.keyboard; FOC = "document.activeElement.textContent"
        x.ev("()=>{document.activeElement.blur();document.querySelector('.ph-mbtn').focus()}"); k.press("Enter"); x.wait(100)
        use("menu %d: inside the window, no row cut" % w, x.ev("()=>{var m=document.querySelector('.ph-menu'),r=m.getBoundingClientRect(),v=document.documentElement.clientWidth;return [r.left>=0&&r.right<=v,document.documentElement.scrollWidth<=v,[].every.call(m.querySelectorAll('.ph-mitem'),b=>b.scrollWidth<=b.clientWidth+1)]}"), [True, True, True])
        for i in range(30):
            k.press("Tab")
            if x.ev(FOC).startswith("Back to"): break
        k.press("Enter"); x.wait(200); use("menu %d: Back by the keyboard alone" % w, x.title().startswith("A holiday"), True); x.ev("()=>{document.activeElement.blur();document.querySelector('.ph-mbtn').focus()}"); k.press("Enter"); x.wait(80)
        for i in range(30):
            k.press("Tab")
            if x.ev(FOC).startswith("Save project"): break
        with x.pg.expect_download() as d: k.press("Enter")
        x.wait(200); use("menu %d: Save project by the keyboard alone" % w, [d.value.suggested_filename.endswith(".lphoto"), x.ev("Lantern.photo.api.d.saved"), x.errs], [True, True, []]); x.b.close()
for c in ("red", "green", "blue", "orange", "purple", "teal"): Image.new("RGB", (200, 150), c).save(os.path.join(TMP, c + ".png"))
with sync_playwright() as p:
    for w in WANT: globals()["part_" + w](p)
print("%d checks, %d failed" % (n, fails)); print("ALL PHOTO REVIEW 1.24.73 CHECKS PASS" if not fails else "PHOTO REVIEW 1.24.73 CHECKS FAILED")
sys.exit(1 if fails else 0)
