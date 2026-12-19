# writer_picture.py -- order w2 of 2026-12-18 (WRITER_PICTURE): a picture from the device put in a Writer document
# as data, in Chromium, chosen through the panel's own file input as a person chooses one. A phone-sized photo is
# brought down to 1024 pixels on its long side as JPEG (so it does not fill the browser's storage); a small PNG is
# kept byte for byte; a WebP is turned into PNG or JPEG (Word takes neither WebP nor HEIC); a file the browser cannot
# read is refused, with why. Sizes Small 160, Medium 320, Large 480, Full width 624 (the text width Word is given); the description (alt) asked for and set; Undo;
# saved, opened again, cleaned as Import cleans; the Word body has it at its size with its description; Save .pdf
# leaves it out, as the tooltip says; a picture with no size of its own (a Word file's) is kept inside the page; the
# page works with the module cut out; on a phone the panel fits.
# Usage: python3 tests/browser/writer_picture.py [candidate inner source]
import sys, os, re, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from writer_tools_harness import Checks, ev, Served, source, drop, start, open_doc, press, press_in, save_and_reopen, dropped_page_works, sync_playwright, guide_same_without

C = Checks("WRITER PICTURE")
TP = "Insert a picture from this device, or resize the one beside the cursor (kept in Lantern, Save .html and .docx; not in Save .pdf)"
BAD = "This picture could not be read by the browser (HEIC and RAW photos: save it as JPEG first)."
text = source(sys.argv)
pages = {"index.html": text}
cut = drop(text, "WRITER_PICTURE")
if cut:
    pages["dropped.html"] = cut
S = Served(pages)
# make(w, h, type, quality, alpha): a picture drawn in the page (noise, so a JPEG is as big as a photo), as base64
MAKE = """async (a) => { var c = document.createElement('canvas'); c.width = a.w; c.height = a.h; var g = c.getContext('2d');
  if (!a.alpha) { g.fillStyle = '#3a6'; g.fillRect(0, 0, a.w, a.h); } else { g.fillStyle = 'rgba(200,30,30,0.5)'; g.fillRect(10, 10, a.w - 20, a.h - 20); }
  if (a.noise) { var d = g.getImageData(0, 0, a.w, a.h), s = 7; for (var i = 0; i < d.data.length; i += 4) { s = (s * 1103515245 + 12345) & 0x7fffffff; d.data[i] = s & 255; d.data[i + 1] = (s >> 8) & 255; d.data[i + 2] = (s >> 16) & 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }
  var b = await new Promise(function (r) { c.toBlob(r, a.type, a.q || 0.92); });
  var u = await new Promise(function (r) { var f = new FileReader(); f.onload = function () { r(f.result); }; f.readAsDataURL(b); });
  return u; }"""
IMGS = """() => Array.prototype.map.call(__wt.page().querySelectorAll('img'), function (i) { return { src: i.getAttribute('src').slice(0, 30), len: i.getAttribute('src').length,
  width: i.getAttribute('width'), alt: i.getAttribute('alt'), style: i.getAttribute('style') || '', nw: i.naturalWidth, nh: i.naturalHeight }; })"""
SAY = "() => { var e = document.getElementById('wr-picture-say'); return e ? e.textContent : null; }"


def make(pg, **a):
    return ev(pg, MAKE, a)


def choose(pg, name, mime, data_url):
    raw = base64.b64decode(data_url.split(",", 1)[1]) if data_url and data_url.startswith("data:") else (data_url or "").encode()
    if not ev(pg, "() => !!document.getElementById('wr-picture-file')"):
        return False
    pg.set_input_files("#wr-picture-file", files=[{"name": name, "mimeType": mime, "buffer": raw}])
    for _ in range(40):
        pg.wait_for_timeout(100)
        if ev(pg, SAY):
            break
    pg.wait_for_timeout(200)
    return True


def after_picture(pg, i):
    """the caret right after the i-th picture"""
    return ev(pg, """(i) => { var im = __wt.page().querySelectorAll('img')[i]; if (!im) return false; __wt.page().focus(); var r = document.createRange(); r.setStartAfter(im); r.collapse(true);
        var s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; }""", i)


def say_clear(pg):
    ev(pg, "() => { var e = document.getElementById('wr-picture-say'); if (e) e.textContent = ''; return true; }")


try:
    with sync_playwright() as p:
        b, pg, errs = start(p, S.url("index.html"))
        doc_id = open_doc(pg, "<p>The filter:</p><p>After.</p>")
        titles = ev(pg, "() => __wt.titles()") or []
        C.ok("the Picture button is on the toolbar with its title", TP in titles and "Picture" in (ev(pg, "() => __wt.labels()") or []), titles)
        if TP in titles and "Insert a table" in titles:
            between = titles[titles.index("Insert a table") + 1:titles.index(TP)]
            C.ok("...after Insert a table, with only Rows/Cols (where it is there) between", titles.index(TP) > titles.index("Insert a table") and all(t.startswith("Table tools:") for t in between), between)
        else:
            C.ok("...after Insert a table, with only Rows/Cols (where it is there) between", False, titles)
        ev(pg, "() => __wt.caret('p', 0, true)")
        opened = press(pg, TP) and ev(pg, "() => !!document.getElementById('wr-picture')")
        C.ok("pressed, it opens the panel #wr-picture", opened)
        parts = ev(pg, """() => { var f = document.getElementById('wr-picture-file'), a = document.getElementById('wr-picture-alt'), ap = document.getElementById('wr-picture-apply');
            return { file: !!f && f.type === 'file' && f.getAttribute('accept') === 'image/*', alt: !!a && a.tagName === 'INPUT', apply: !!ap && ap.textContent === 'Apply',
              sizes: Array.prototype.map.call(document.querySelectorAll('#wr-picture button[data-width]'), function (b) { return b.textContent + '=' + b.getAttribute('data-width'); }) }; }""") or {}
        C.ok("its parts: a file input (image/*), a description box, Apply, and the sizes Small 160, Medium 320, Large 480, Full width 624 (the text width of a Word page)",
             parts.get("file") and parts.get("alt") and parts.get("apply") and parts.get("sizes") == ["Small=160", "Medium=320", "Large=480", "Full width=624"], parts)

        big = make(pg, w=3000, h=2000, type="image/jpeg", q=0.92, noise=True)
        ev(pg, "() => { var a = document.getElementById('wr-picture-alt'); if (a) a.value = 'A water filter'; return true; }")
        choose(pg, "IMG_0001.jpg", "image/jpeg", big)
        im = ev(pg, IMGS) or []
        i0 = im[0] if im else {}
        C.ok("a 3000 x 2000 phone photo (%d KB): one picture at the caret" % (len(big or "") * 3 // 4 // 1024), len(im) == 1 and ev(pg, "() => { var i = __wt.page().querySelector('img'); return !!i && i.closest('p') === __wt.page().querySelector('p'); }"), im)
        C.ok("...kept as JPEG, 1024 x 683 (long side 1024)", i0.get("src", "").startswith("data:image/jpeg;base64,") and i0.get("nw") == 1024 and i0.get("nh") == 683, i0)
        C.ok("...under 400,000 characters in the document", 0 < i0.get("len", 0) < 400000, i0.get("len"))
        C.ok("...at Medium (width 320), its description A water filter, kept inside the page (max-width:100%)", i0.get("width") == "320" and i0.get("alt") == "A water filter" and "max-width:100%" in i0.get("style", "").replace(" ", ""), i0)
        said = ev(pg, SAY) or ""
        C.ok("...and it says Picture added: 1024 x 683, N KB in the document.", re.match(r"^Picture added: 1024 x 683, \d+ KB in the document\.$", said) is not None, said)
        press(pg, "Undo")
        C.ok("Undo takes the picture out", ev(pg, IMGS) == [])
        press(pg, "Redo")
        C.ok("...and Redo puts it back", len(ev(pg, IMGS) or []) == 1)

        # sizes and the description of the picture beside the caret
        after_picture(pg, 0)
        press_in(pg, "wr-picture", "Large")
        C.ok("caret after it, Large: width 480", ((ev(pg, IMGS) or [{}])[0]).get("width") == "480", ev(pg, IMGS))
        press(pg, "Undo")
        C.ok("Undo takes the size back (320)", ((ev(pg, IMGS) or [{}])[0]).get("width") == "320", ev(pg, IMGS))
        after_picture(pg, 0)
        press_in(pg, "wr-picture", "Full width")
        ev(pg, "() => { var a = document.getElementById('wr-picture-alt'); if (a) a.value = 'A clay pot filter'; return true; }")
        after_picture(pg, 0)
        press_in(pg, "wr-picture", "Apply")
        i0 = (ev(pg, IMGS) or [{}])[0]
        C.ok("Full width then a new description and Apply: width 624, alt A clay pot filter, still one picture", i0.get("width") == "624" and i0.get("alt") == "A clay pot filter" and len(ev(pg, IMGS) or []) == 1, ev(pg, IMGS))

        # a small PNG with see-through parts: kept as it is
        ev(pg, "() => __wt.caret('p', 1, true)")
        small = make(pg, w=200, h=100, type="image/png", alpha=True)
        ev(pg, "() => { var a = document.getElementById('wr-picture-alt'); if (a) a.value = ''; return true; }")
        press_in(pg, "wr-picture", "Medium")
        say_clear(pg)
        choose(pg, "diagram.png", "image/png", small)
        im = ev(pg, IMGS) or []
        full = ev(pg, "() => { var i = __wt.page().querySelectorAll('img')[1]; return i ? i.getAttribute('src') : null; }")
        C.ok("a 200 x 100 PNG: kept byte for byte, at its own width (200, under Medium's 320)", full == small and len(im) == 2 and im[1].get("width") == "200", im[1:] or im)
        C.ok("...with no description given, it says so (No description)", "No description" in (ev(pg, SAY) or ""), ev(pg, SAY))
        C.ok("...and the alt is there, empty", len(im) == 2 and im[1].get("alt") == "", im[1:])

        # a WebP, and a file that is not a picture
        say_clear(pg)
        webp = make(pg, w=500, h=500, type="image/webp", q=0.9)
        choose(pg, "photo.webp", "image/webp", webp)
        im = ev(pg, IMGS) or []
        C.ok("a WebP is turned into PNG or JPEG (Word takes no WebP)", len(im) == 3 and re.match(r"^data:image/(png|jpeg);", im[2].get("src", "")) is not None, im[2:] or im)
        say_clear(pg)
        choose(pg, "IMG_0002.heic", "image/heic", "not a picture at all")
        C.ok("a file the browser cannot read: no picture, and it says why", len(ev(pg, IMGS) or []) == 3 and ev(pg, SAY) == BAD, ev(pg, SAY))

        stored, again = save_and_reopen(pg, doc_id)
        stored = stored or ""
        C.ok("saved and opened again: the three pictures with their sizes and descriptions", stored.count("<img") == 3 and 'width="624"' in stored and 'alt="A clay pot filter"' in stored and again == stored, stored.count("<img"))
        cleaned = ev(pg, "(h) => __wt.cleaned(h)", stored) or ""
        C.ok("Writer's cleaner (Import) keeps the pictures and their descriptions", cleaned.count("<img") == 3 and 'alt="A clay pot filter"' in cleaned)
        xml = ev(pg, "(h) => __wt.docx(h)", stored) or ""
        C.ok("the Word body: three drawings, the first 624 pixels wide (cx 5943600), with its description", xml.count("<w:drawing>") == 3 and 'cx="5943600"' in xml and 'descr="A clay pot filter"' in xml, re.findall(r'cx="\d+"', xml)[:6])
        pdf = ev(pg, "(h) => __wt.pdf(h)", stored) or ""
        C.ok("Save .pdf makes a PDF without the pictures (as the tooltip says)", pdf.startswith("%PDF") and "/Subtype /Image" not in pdf)

        # a picture with no size of its own, as a Word file brings it
        id2 = open_doc(pg, "<p>From Word:</p><p><img src=\"" + big + "\"></p>")
        st = ev(pg, "() => { var i = __wt.page().querySelector('img'); return i ? (i.getAttribute('style') || '') : null; }") or ""
        C.ok("a picture with no width of its own is kept inside the page (max-width:100%) when the document opens", "max-width:100%" in st.replace(" ", ""), st)
        ev(pg, "() => __wt.back()")
        pg.wait_for_timeout(200)
        C.ok("...and opening it alone does not save it (the document is as it was)", 'style=' not in (ev(pg, "(id) => __wt.stored(id)", id2) or "style="))
        # (the lead's check-writer, 2026-12-19: no guide section in 1.24.62: it moved the search's rarity; owed)
        if cut:
            same, ginfo = guide_same_without(p, pg, S, "dropped.html")
        else:
            same, ginfo = False, "WRITER_PICTURE is not in the file"
        C.ok("WRITER_PICTURE adds no guide section (the Writer guide is the same with it cut out)", same, ginfo)
        C.ok("no page error", not errs, errs)
        b.close()

        b, pg, errs = start(p, S.url("index.html"), phone=True)
        open_doc(pg, "<p>x</p>")
        ev(pg, "() => __wt.caret('p', 0, true)")
        fits = press(pg, TP) and ev(pg, "() => { var e = document.getElementById('wr-picture'); if (!e) return false; var r = e.getBoundingClientRect(); return r.right <= innerWidth + 1 && r.left >= -1 && !__wt.hscroll(); }")
        C.ok("phone (Pixel 5): the panel fits the screen, no sideways scroll", fits)
        b.close()
        if cut:
            good, info = dropped_page_works(p, "dropped.html", S)
            C.ok("WRITER_PICTURE cut out: the page loads with no error and Writer works", good, info)
        else:
            C.ok("WRITER_PICTURE cut out: the page loads with no error and Writer works", False, "WRITER_PICTURE is not in the file")
except Exception as e:
    C.ok("the check ran to its end", False, e)
finally:
    S.close()
C.end()
