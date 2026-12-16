#!/usr/bin/env python3
# make_zim_fixtures.py -- the two NEW-format test ZIMs in tests/fixtures/zim/, made with python-libzim's Creator,
# and a reference JSON for each written from python-libzim's own reading of the finished file.
#
# Run it with a python that has python-libzim 4.1.0 (a scratch venv, never the repository or the system):
#   python3 -m venv /tmp/zv && /tmp/zv/bin/pip install libzim==4.1.0
#   /tmp/zv/bin/python tools/make_zim_fixtures.py [out_dir]       (default tests/fixtures/zim)
#
# (a) wikipedia_en_climate_change_mini_2024-06.zim: the five articles of tests/fixtures/kiwix/*.html (their own
#     text, CC BY-SA, see that folder's README.txt) and about 25 short articles written for this file (CC0), with
#     titles that stress a title lookup, redirects (one, a chain of three, a loop), metadata, a main page, an image,
#     zstd clusters (python-libzim's default), the Xapian title and full-text indexes.
# (b) wikipedia_en_all_mini_2026-09.zim: tests/library.js's SYN articles for BOOK2 (same paths, titles and HTML,
#     read out of that file) and its Everest redirect; every item stored uncompressed; no Xapian index.
#
# The JSON (one per ZIM, same name): see tests/fixtures/zim/README.md. Header and the raw directory entries of
# every namespace are read from the file's bytes by this script (python-libzim shows only the C namespace); the
# C entries' titles, redirects, mime types and content, the title order, metadata, get_entry_by_title and the
# suggestions are python-libzim's own, and the script stops if its raw reading and python-libzim's disagree.
import hashlib, json, os, re, struct, sys

from libzim.writer import Creator, Item, StringProvider, Hint, Compression
from libzim.reader import Archive
from libzim.suggestion import SuggestionSearcher

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "tests", "fixtures", "zim")
KIWIX = os.path.join(ROOT, "tests", "fixtures", "kiwix")


class Page(Item):
    def __init__(self, path, title, mimetype, content, front=True, compress=None):
        super().__init__()
        self.p, self.t, self.m, self.c, self.front, self.compress = path, title, mimetype, content, front, compress

    def get_path(self): return self.p
    def get_title(self): return self.t
    def get_mimetype(self): return self.m
    def get_contentprovider(self): return StringProvider(self.c)

    def get_hints(self):
        h = {Hint.FRONT_ARTICLE: self.front}
        if self.compress is not None:
            h[Hint.COMPRESS] = self.compress
        return h


def html(title, body):
    return ("<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>" + title + "</title></head><body>"
            "<div id=\"mw-content-text\">" + body + "</div></body></html>")


LONG = ("A very long title made to pass the two hundred and fifty six bytes a reader first takes for one directory "
        "entry so that the rest of the entry must be read again from the file before its path and its title end and "
        "the reader can go on to the next entry of the list without losing its place in the file at all ok")
LONG = (LONG + " " + "x" * 300)[:300]
assert len(LONG.encode()) == 300


def articles_a():
    out = []
    for f in sorted(os.listdir(KIWIX)):
        if f.endswith(".html"):
            p = f[:-5]
            out.append(Page(p, p.replace("_", " "), "text/html", open(os.path.join(KIWIX, f), "rb").read()))
    P = lambda path, title, body: out.append(Page(path, title, "text/html", html(title, body).encode("utf-8")))
    P("Main_Page", "Main Page",
      "<p>This small library holds a few articles about the climate and about units.</p>"
      "<ul><li><a href=\"Carbon_dioxide\">Carbon dioxide</a></li><li><a href=\"./Greenhouse_gas\">Greenhouse gas</a></li>"
      "<li><a href=\"Albedo\">Albedo</a></li></ul>")
    P("Albedo", "Albedo",
      "<p>Albedo is the fraction of the sunlight falling on a surface that the surface reflects. It runs from 0, for a "
      "surface that absorbs all light, to 1, for one that reflects all of it.</p>"
      "<h2>Snow and ice</h2><p>Fresh snow reflects most of the light that reaches it, so it has a high albedo.</p>"
      "<p>When <a href=\"Glacier\">glaciers</a> melt, darker ground or water is uncovered and absorbs more heat.</p>"
      "<h3>Sea ice</h3><p>Open sea water is dark and reflects little light; see <a href=\"../Coral_bleaching#Causes\">coral bleaching</a> "
      "for one effect of warmer seas.</p>"
      "<h2>Clouds</h2><p>Clouds reflect sunlight back to space. Read more on <a href=\"https://example.org/\">an outside page</a>, "
      "on <a href=\"#Snow_and_ice\">snow</a>, and on <a href=\"Cloud_feedback\">cloud feedback</a>.</p>")
    P("Glacier", "Glacier",
      "<p>A glacier is a body of ice that forms on land where more snow falls each year than melts, and that moves "
      "slowly under its own weight.</p>"
      "<h2>Movement</h2><p>Glaciers flow downhill, a few centimetres to a few metres a day.</p>"
      "<h2>Melting</h2><p>Melting glaciers add water to the sea and raise <a href=\"Sea_level_rise\">sea level</a>. "
      "See also <a href=\"./Methane_emissions\">methane emissions</a> and <a href=\"Albedo#Snow_and_ice\">albedo</a>.</p>")
    P("Sea_level_rise", "Sea level rise",
      "<p>Sea level rise is the increase of the mean height of the sea. Water expands as it warms, and melting ice on "
      "land adds water to the sea.</p><h2>Causes</h2><ul><li>Warming water takes more room.</li>"
      "<li>Ice sheets and <a href=\"Glacier\">glaciers</a> melt.</li></ul>")
    P("Carbon_cycle", "Carbon cycle",
      "<p>The carbon cycle is the movement of carbon between the air, the sea, the soil, rocks and living things. "
      "Plants take in <a href=\"Carbon_dioxide\">carbon dioxide</a> and release it when they decay.</p>")
    P("Permafrost", "Permafrost",
      "<p>Permafrost is ground that stays at or below the freezing point of water for two years or more. "
      "It holds a great deal of carbon.</p>")
    P("Photosynthesis", "Photosynthesis",
      "<p>Photosynthesis is the process by which plants, algae and some bacteria use the energy of light to make "
      "sugar from carbon dioxide and water, giving off oxygen.</p>")
    P("Fossil_fuel", "Fossil fuel",
      "<p>A fossil fuel is a fuel formed in the ground from the remains of plants and animals over millions of "
      "years: coal, oil and natural gas. Burning it gives off carbon dioxide.</p>")
    P("Water_vapour", "Water vapour",
      "<p>Water vapour is water in the form of a gas. It is the most plentiful greenhouse gas in the air.</p>")
    P("Nitrous_oxide", "Nitrous oxide",
      "<p>Nitrous oxide is a gas made of two atoms of nitrogen and one of oxygen. It is a greenhouse gas.</p>")
    P("Ozone_layer", "Ozone layer",
      "<p>The ozone layer is a region of the stratosphere that holds more ozone than the rest of the air and absorbs "
      "most of the Sun\u2019s ultraviolet light.</p>")
    P("Kelvin", "Kelvin",
      "<p>The kelvin is the unit of temperature in the International System of Units. Zero kelvin is absolute zero; "
      "a change of one kelvin is the same size as a change of one degree Celsius.</p>")
    P("\u00c5ngstr\u00f6m", "\u00c5ngstr\u00f6m",
      "<p>The \u00e5ngstr\u00f6m is a unit of length equal to one ten-billionth of a metre. It is used for the sizes "
      "of atoms and the wavelengths of light.</p>")
    P("El_Ni\u00f1o", "El Ni\u00f1o",
      "<p>El Ni\u00f1o is the warm phase of a pattern of winds and sea temperatures in the tropical Pacific Ocean "
      "that changes the weather of many countries.</p>")
    P("Newton's_laws_of_motion", "Newton's laws of motion",
      "<p>Newton's laws of motion are three laws that relate the motion of a body to the forces on it.</p>"
      "<h2>First law</h2><p>A body stays at rest or keeps moving in a straight line at constant speed unless a force acts on it.</p>"
      "<h2>Second law</h2><p>The force on a body equals its mass times its acceleration.</p>"
      "<h2>Third law</h2><p>When one body pushes on another, the other pushes back equally in the opposite direction.</p>")
    P("1815_eruption_of_Mount_Tambora", "1815 eruption of Mount Tambora",
      "<p>The 1815 eruption of Mount Tambora, in what is now Indonesia, threw so much ash and gas into the air that "
      "the next year was unusually cold in many places.</p>")
    P("C", "C", "<p>C is the third letter of the Latin alphabet. It is also the symbol of the element carbon.</p>")
    P(LONG.replace(" ", "_"), LONG, "<p>This article has a very long title.</p>")
    P("Ice_age", "Ice age",
      "<p>An ice age is a long period of lower temperatures on Earth, with ice sheets on the land.</p>")
    P("Ice_Age", "Ice Age",
      "<p>The Ice Age, with capital letters, often means the most recent glacial period, which ended about "
      "eleven thousand years ago.</p>")
    P("Climate_change/Glossary", "Climate change/Glossary",
      "<p>A short list of words used in these articles.</p>"
      "<ul><li><a href=\"../Albedo\">Albedo</a>: how much light a surface reflects.</li>"
      "<li><a href=\"../Permafrost\">Permafrost</a>: ground that stays frozen.</li></ul>")
    P("\u0398\u03b5\u03c1\u03bc\u03bf\u03ba\u03c1\u03b1\u03c3\u03af\u03b1",
      "\u0398\u03b5\u03c1\u03bc\u03bf\u03ba\u03c1\u03b1\u03c3\u03af\u03b1",
      "<p>A Greek word for temperature. See <a href=\"Kelvin\">Kelvin</a>.</p>")
    P("\u6c17\u5019\u5909\u52d5", "\u6c17\u5019\u5909\u52d5",
      "<p>A Japanese word for climate change.</p>")
    P("\U0001F30D_Earth", "\U0001F30D Earth",
      "<p>A title that starts with a picture of the Earth, a character outside the Basic Multilingual Plane.</p>")
    P("\uff23\uff2f\uff12_(fullwidth)", "\uff23\uff2f\uff12 (fullwidth)",
      "<p>A title in fullwidth letters, which sort after the Earth picture in UTF-16 but before it in UTF-8.</p>")
    out.append(Page("Earth.png", "Earth.png", "image/png", PNG, front=False))
    return out


# A 1x1 PNG (a grey pixel), made here: signature, IHDR, IDAT, IEND.
def _png():
    import zlib
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 0, 0, 0, 0)) +
            chunk(b"IDAT", zlib.compress(b"\x00\x80")) + chunk(b"IEND", b""))
PNG = _png()

REDIRECTS_A = [
    # (path, title, target path, front)
    ("CO2", "CO2", "Carbon_dioxide", True),
    ("Carbon_Dioxide", "Carbon Dioxide", "Carbon_dioxide", True),
    ("GHG", "GHG", "Greenhouse_gases", True),                       # the chain: GHG -> Greenhouse_gases -> Greenhouse_gas_(chain) -> Greenhouse_gas
    ("Greenhouse_gases", "Greenhouse gases", "Greenhouse_gas_(chain)", True),
    ("Greenhouse_gas_(chain)", "Greenhouse gas (chain)", "Greenhouse_gas", True),
    ("Methane_emission", "Methane emission", "Methane_emissions", False),   # a redirect that is not a front article
    # A loop (Loop_one -> Loop_two -> Loop_one) is not here: python-libzim 4.1.0's Creator removes it at finish
    # ("belongs to a blind chain or loop. Removing..."). tools/make_test_zims.py writes one into old_xz.zim.
    ("\u00c5", "\u00c5", "\u00c5ngstr\u00f6m", True),
]

SUGGEST_TERMS = ["c", "ca", "car", "carbon", "carbon d", "carbon dioxide", "co", "co2", "g", "gr", "green", "greenhouse",
                 "greenhouse gas", "ghg", "m", "me", "methane", "ice", "ice age", "\u00e5", "\u00e5ngstr\u00f6m", "angstrom",
                 "el", "el ni\u00f1o", "newton", "newton's", "1815", "18", "a very long", "climate", "climate change/",
                 "\u03b8\u03b5\u03c1", "\u6c17\u5019", "\U0001F30D", "\uff23", "loop", "zzz", "q", "mount", "ever",
                 "everest", "ohm", "moon", "insulin", "silver", "sea", "season", "unit", "electr"]


def make(path, pages, redirects, meta, main, compress_all_none, index):
    if os.path.exists(path):
        os.remove(path)
    c = Creator(path)
    c.config_indexing(index, "eng")
    if compress_all_none:
        c.config_compression(Compression.none)
    with c:
        if main:
            c.set_mainpath(main)
        for p in pages:
            if compress_all_none:
                p.compress = False
            c.add_item(p)
        for rp, rt, target, front in redirects:
            try:
                c.add_redirection(rp, rt, target, {Hint.FRONT_ARTICLE: front})
            except Exception as e:  # noqa
                print("redirect refused", rp, e)
        for k, v in meta:
            c.add_metadata(k, v)


# ---- the raw reading (namespaces python-libzim does not show) --------------------------------------------------
def raw_read(path):
    b = open(path, "rb").read()
    magic, major, minor = struct.unpack_from("<IHH", b, 0)
    uuid = b[8:24].hex()
    count, ccount = struct.unpack_from("<II", b, 24)
    pathPtr, titlePtr, clusterPtr, mimePos = struct.unpack_from("<QQQQ", b, 32)
    mainPage, layoutPage = struct.unpack_from("<II", b, 64)
    checksumPos, = struct.unpack_from("<Q", b, 72)
    mimes, p = [], mimePos
    while True:
        e = b.index(b"\0", p)
        if e == p:
            break
        mimes.append(b[p:e].decode())
        p = e + 1
    ents = []
    for i in range(count):
        off, = struct.unpack_from("<Q", b, pathPtr + 8 * i)
        mime, plen, ns, rev = struct.unpack_from("<HBcI", b, off)
        q = off + 8
        d = {"index": i, "ns": ns.decode()}
        if mime == 0xFFFF:
            d["redirectIndex"], = struct.unpack_from("<I", b, q); q += 4
        elif mime in (0xFFFE, 0xFFFD):
            pass
        else:
            d["cluster"], d["blob"] = struct.unpack_from("<II", b, q); q += 8
        e = b.index(b"\0", q); d["path"] = b[q:e].decode(); q = e + 1
        e = b.index(b"\0", q); t = b[q:e].decode(); d["title"] = t if t else d["path"]
        d["mime"] = -1 if mime == 0xFFFF else -2 if mime == 0xFFFE else -3 if mime == 0xFFFD else mime
        d["mimetype"] = mimes[mime] if mime < len(mimes) else None
        ents.append(d)
    header = {"magic": magic, "major": major, "minor": minor, "uuid": uuid, "entryCount": count, "clusterCount": ccount,
              "pathPtrPos": pathPtr, "titleIdxPos": None if titlePtr == 0xFFFFFFFFFFFFFFFF else titlePtr,
              "clusterPtrPos": clusterPtr, "mimeListPos": mimePos,
              "mainPage": None if mainPage == 0xFFFFFFFF else mainPage,
              "layoutPage": None if layoutPage == 0xFFFFFFFF else layoutPage, "checksumPos": checksumPos,
              "fileSize": len(b), "md5": b[checksumPos:checksumPos + 16].hex()}
    assert hashlib.md5(b[:checksumPos]).hexdigest() == header["md5"]
    clusters = []
    for k in range(ccount):
        off, = struct.unpack_from("<Q", b, clusterPtr + 8 * k)
        clusters.append({"offset": off, "info": b[off]})
    return b, header, mimes, ents, clusters


def cluster_end(header, clusters, k):
    off = clusters[k]["offset"]
    cands = [c["offset"] for c in clusters if c["offset"] > off]
    cands += [v for v in (header["pathPtrPos"], header["clusterPtrPos"], header["titleIdxPos"], header["checksumPos"],
                          header["fileSize"]) if v is not None and v > off]
    return min(cands)


def raw_blob(b, header, clusters, k, n):
    """A blob of an UNCOMPRESSED cluster, read from the file's bytes (None for a compressed one)."""
    off = clusters[k]["offset"]
    info = b[off]
    if info & 0x0F not in (0, 1):
        return None
    w = 8 if info & 0x10 else 4
    fmt = "<Q" if w == 8 else "<I"
    first, = struct.unpack_from(fmt, b, off + 1)
    a, = struct.unpack_from(fmt, b, off + 1 + w * n)
    z, = struct.unpack_from(fmt, b, off + 1 + w * (n + 1))
    assert off + 1 + z <= cluster_end(header, clusters, k)
    return b[off + 1 + a: off + 1 + z]


def reference(path):
    b, header, mimes, ents, clusters = raw_read(path)
    for k in range(len(clusters)):
        clusters[k]["end"] = cluster_end(header, clusters, k)
        clusters[k]["compression"] = clusters[k]["info"] & 0x0F
        clusters[k]["extended"] = bool(clusters[k]["info"] & 0x10)
    a = Archive(path)
    assert a.check(), "python-libzim's check() fails on " + path
    first_c = next(i for i, d in enumerate(ents) if d["ns"] == "C")
    by_path = {}
    out = []
    for d in ents:
        r = dict(d)
        r["redirect"] = ents[d["redirectIndex"]]["path"] if "redirectIndex" in d else None
        r["size"] = None
        r["sha256"] = None
        if d["ns"] == "C":
            e = a.get_entry_by_path(d["path"])
            assert e.title == d["title"], (e.title, d)
            assert e.is_redirect == (d["mime"] == -1)
            if e.is_redirect:
                assert e.get_redirect_entry().path == r["redirect"]
                # follow (at most 10) for the final content, as a reader does
                seen, t = 0, d
                while t["mime"] == -1 and seen < 10:
                    t = ents[t["redirectIndex"]]; seen += 1
                r["final"] = t["path"] if t["mime"] != -1 else None
                if t["mime"] != -1:
                    item = a.get_entry_by_path(t["path"]).get_item()
                    c = bytes(item.content)
                    r["size"], r["sha256"] = len(c), hashlib.sha256(c).hexdigest()
            else:
                item = e.get_item()
                assert item.mimetype == d["mimetype"]
                c = bytes(item.content)
                r["size"], r["sha256"] = len(c), hashlib.sha256(c).hexdigest()
            r["libzimId"] = d["index"] - first_c
        elif d["ns"] == "M" and d["mime"] >= 0:
            c = a.get_metadata(d["path"])
            r["size"], r["sha256"] = len(c), hashlib.sha256(c).hexdigest()
        if d["mime"] == -1 and d["ns"] != "C":
            t, seen = d, 0
            while t["mime"] == -1 and seen < 10:
                t = ents[t["redirectIndex"]]; seen += 1
            r["final"] = t["path"] if t["mime"] != -1 else None
            if t["ns"] == "C" and t["mime"] != -1:
                c = bytes(a.get_entry_by_path(t["path"]).get_item().content)
                r["size"], r["sha256"] = len(c), hashlib.sha256(c).hexdigest()
        if d["mime"] >= 0:
            rb = raw_blob(b, header, clusters, d["cluster"], d["blob"])
            if rb is not None:
                if r["sha256"] is not None:
                    assert hashlib.sha256(rb).hexdigest() == r["sha256"], ("raw and libzim differ", d)
                r["size"], r["sha256"] = len(rb), hashlib.sha256(rb).hexdigest()
        by_path[d["path"]] = r
        out.append(r)
    lst = [d for d in ents if d["ns"] == "X" and d["path"] == "listing/titleOrdered/v1"]
    listing = None
    if lst:
        rb = raw_blob(b, header, clusters, lst[0]["cluster"], lst[0]["blob"])
        listing = list(struct.unpack("<%dI" % (len(rb) // 4), rb))
    # title order of the content namespace, as python-libzim iterates it
    titles = [{"path": e.path, "title": e.title} for e in a.iter_by_title()] if hasattr(a, "iter_by_title") else []
    by_title = {}
    for t in sorted(set(d["title"] for d in ents if d["ns"] == "C")):
        try:
            by_title[t] = a.get_entry_by_title(t).path
        except KeyError:
            by_title[t] = None
    meta = {k: a.get_metadata(k).decode("utf-8") for k in a.metadata_keys if not k.startswith("Illustration")}
    sugg = {}
    if a.has_title_index:
        s = SuggestionSearcher(a)
        for term in SUGGEST_TERMS:
            res = s.suggest(term)
            sugg[term] = list(res.get_results(0, 10))
    return {
        "file": os.path.basename(path),
        "madeBy": "python-libzim 4.1.0 Creator (tools/make_zim_fixtures.py); read back by python-libzim and by the script's own header reader",
        "header": header,
        "mimeTypes": mimes,
        "clusters": clusters,
        "newScheme": header["minor"] >= 1,
        "contentNs": "C",
        "libzim": {"entry_count": a.entry_count, "all_entry_count": a.all_entry_count, "article_count": a.article_count,
                   "media_count": a.media_count, "has_title_index": a.has_title_index,
                   "has_fulltext_index": a.has_fulltext_index, "main_entry": a.main_entry.get_item().path if a.has_main_entry else None,
                   "checksum": a.checksum, "check": True},
        "entries": out,
        "titleOrder": titles,
        "titleListV1": listing,
        "metadata": meta,
        "byTitle": by_title,
        "suggest": sugg,
        "suggestNote": "python-libzim SuggestionSearcher (Xapian title index) results, information only: Lantern's prefix rule need not equal them",
    }


def syn_articles():
    src = open(os.path.join(ROOT, "tests", "library.js"), encoding="utf-8").read()
    block = re.search(r"var BOOK2 = \"wikipedia_en_all_mini_2026-09\", SYN = \{\n([\s\S]*?)\n\};", src).group(1)
    pages = []
    for line in block.split("\n"):
        m = re.match(r'\s*("(?:[^"\\]|\\.)*"):\s*("(?:[^"\\]|\\.)*"),?\s*$', line)
        assert m, line
        k, v = json.loads(m.group(1)), json.loads(m.group(2))
        t = k.replace("_", " ")
        h = ("<html><head><title>" + t + "</title></head><body><div id=\"mw-content-text\"><p>" + v +
             "</p></div></body></html>")
        pages.append(Page(k, t, "text/html", h.encode("utf-8")))
    assert len(pages) == 14, len(pages)
    return pages


def main():
    os.makedirs(OUT, exist_ok=True)
    a_path = os.path.join(OUT, "wikipedia_en_climate_change_mini_2024-06.zim")
    make(a_path, articles_a(), REDIRECTS_A,
         [("Title", "Climate change by Wikipedia"), ("Language", "eng"), ("Name", "wikipedia_en_climate_change"),
          ("Flavour", "mini"), ("Description", "A selection of Wikipedia articles on climate change"),
          ("Tags", "wikipedia;_category:wikipedia;_pictures:no;_videos:no;_details:no"),
          ("Creator", "Lantern test fixtures"), ("Publisher", "Lantern"), ("Date", "2024-06-18")],
         "Main_Page", False, True)
    b_path = os.path.join(OUT, "wikipedia_en_all_mini_2026-09.zim")
    make(b_path, syn_articles(), [("Everest", "Everest", "Mount_Everest", True)],
         [("Title", "Wikipedia"), ("Language", "eng"), ("Name", "wikipedia_en_all"), ("Flavour", "mini"),
          ("Description", "Stand-in articles for tests/library.js's second book"), ("Tags", "wikipedia;_category:wikipedia"),
          ("Creator", "Lantern test fixtures"), ("Publisher", "Lantern"), ("Date", "2026-09-01")],
         None, True, False)
    for p in (a_path, b_path):
        ref = reference(p)
        with open(p[:-4] + ".json", "w", encoding="utf-8") as f:
            json.dump(ref, f, ensure_ascii=False, indent=1)
        print(os.path.basename(p), os.path.getsize(p), "bytes,", len(ref["entries"]), "entries,",
              "clusters", [c["info"] for c in ref["clusters"]])


if __name__ == "__main__":
    main()
