#!/usr/bin/env python3
# gen_new.py -- review of the ZIM reader (2026-12-15, candidate of 1.24.59): the review's generated, Wikipedia-like
# title list, and NEW-format ZIM files made from it with python-libzim 4.1.0, each with a reference JSON read back
# from the finished file by python-libzim itself (every entry: path, title, redirect target, mime, sha256; the
# title order; metadata). Titles and content are written for this review (CC0).
#
#   python3 gen_new.py titles CASES_JSON        write the title list into cases.json ("titles", "redirects")
#   <venv python> gen_new.py zims OUTDIR [CASES_JSON]
#       OUTDIR/rv_zstd_small.zim (zstd, 16 KiB clusters), rv_zstd_big.zim (zstd, 2 MiB clusters), rv_none.zim
#       (compression off), rv_nov1.zim (rv_none with the v1 listing's path renamed: libzim then refuses the file),
#       rv_one.zim (one article, no main page), rv_zero.zim (no article), each with <name>.ref.json
#   <venv python> gen_new.py small OUTDIR [CASES_JSON]
#       OUTDIR/rv_small.zim and rv_small.ref.json: the hard kinds of titles in a file under 150 KB, the one
#       tests/review_zim_1259.js replays (stored in tests/fixtures/review_zim_1259/)
import hashlib, json, os, random, sys

try:
    from libzim.writer import Creator, Item, StringProvider, Hint, Compression
    from libzim.reader import Archive
except ImportError:  # the title list needs no libzim
    Item = object

HERE = os.path.dirname(os.path.abspath(__file__))


def gen_titles(n_target=4000, seed=1259):
    R = random.Random(seed)
    T = []  # (title, path, kind)

    def add(title, kind, path=None):
        T.append((title, path if path is not None else title.replace(" ", "_"), kind))

    places = ["Kenya", "Peru", "Chad", "Mali", "Oslo", "Lima", "Quito", "Bergen", "Zurich", "Z\u00fcrich", "S\u00e3o Paulo",
              "\u00c5lesund", "\u00c5rhus", "Reykjav\u00edk", "Krak\u00f3w", "\u0141\u00f3d\u017a", "Gda\u0144sk", "M\u00e1laga", "C\u00f3rdoba",
              "Bras\u00edlia", "Montr\u00e9al", "Qu\u00e9bec", "\u00cele-de-France", "\u00d6sterreich", "\u00dcsk\u00fcdar", "\u00c9vora",
              "\u041c\u043e\u0441\u043a\u0432\u0430", "\u041a\u0438\u0435\u0432", "\u0421\u0430\u043d\u043a\u0442-\u041f\u0435\u0442\u0435\u0440\u0431\u0443\u0440\u0433",
              "\u0391\u03b8\u03ae\u03bd\u03b1", "\u0398\u03b5\u03c3\u03c3\u03b1\u03bb\u03bf\u03bd\u03af\u03ba\u03b7", "\u039f\u0394\u03a5\u03a3\u03a3\u0395\u03a5\u03a3",
              "\u0130zmir", "\u0130stanbul Technical University", "I\u011fd\u0131r", "Diyarbak\u0131r", "\u015eanl\u0131urfa", "\u00c7anakkale",
              "\u6771\u4eac", "\u5927\u962a", "\u014csaka", "Ky\u014dto", "\u5317\u4eac", "\u0627\u0644\u0642\u0627\u0647\u0631\u0629",
              "\u05d9\u05e8\u05d5\u05e9\u05dc\u05d9\u05dd", "\u092d\u093e\u0930\u0924", "\uc11c\uc6b8", "\u0e01\u0e23\u0e38\u0e07\u0e40\u0e17\u0e1e",
              "Timbuktu", "Ouagadougou", "Kathmandu", "Ulaanbaatar", "Addis Ababa", "Dar es Salaam", "N'Djamena", "Port-au-Prince",
              "Saint-\u00c9tienne", "Aix-en-Provence", "Stratford-upon-Avon", "Llanfairpwllgwyngyll", "Ystad", "Ume\u00e5", "Troms\u00f8",
              "Gr\u00f6\u00dfenbrode", "Stra\u00dfburg", "Mount Everest", "Mount Kenya", "Lake Victoria", "Lake Titicaca"]
    for p in places:
        add(p, "place")
    feats = ["River", "District", "Airport", "Province", "railway station", "University", "Cathedral", "Bay"]
    base = ["Amber", "Birch", "Cedar", "Dover", "Elm", "Fenwick", "Garnet", "Hollow", "Iris", "Juniper", "Kestrel", "Linden",
            "Maple", "Norbury", "Oak", "Pine", "Quarry", "Rowan", "Stone", "Thorn", "Upton", "Vale", "Willow", "Yarrow"]
    for b in base:
        for f in feats:
            if R.random() < 0.7:
                add(b + " " + f, "place")
        add("Lake " + b, "place")
        add(b + ", Ontario", "place")
        add(b + " (city)", "disambig")
    firsts = ["John", "Mary", "Se\u00e1n", "Jean-Paul", "Mary-Kate", "Zo\u00eb", "Bj\u00f6rk", "Ren\u00e9e", "\u00c9mile", "\u00c1ngel",
              "Ludwig", "Vincent", "Charles", "Martin", "Ada", "Grace", "Nikola", "Marie", "Srinivasa", "Wang", "Fran\u00e7ois",
              "J. R. R.", "C. S.", "T. S.", "H. G.", "e. e.", "k.d.", "DJ", "Lil", "St."]
    lasts = ["O'Brien", "O'Casey", "McDonald", "MacArthur", "van Gogh", "van Beethoven", "de Gaulle", "da Vinci", "von Neumann",
             "Smith-Jones", "Tolkien", "Lewis", "Eliot", "Wells", "cummings", "lang", "Curie", "Tesla", "Lovelace", "Hopper",
             "Ramanujan", "Wei", "Mitterrand", "Sartre", "Picard", "Ng", "\u00d8stergaard", "\u0141ukasiewicz", "Erd\u0151s", "D'Angelo"]
    people = set()
    while len(people) < 700:
        f, l = R.choice(firsts), R.choice(lasts)
        s = f + " " + l
        if R.random() < 0.08:
            s += " Jr."
        if R.random() < 0.06:
            s += " (" + R.choice(["footballer", "painter", "physicist", "born 1952", "musician"]) + ")"
        people.add(s)
    for s in sorted(people):
        add(s, "person")
    topics = ["rivers", "lakes", "people", "mountains", "airports", "bridges", "castles", "birds", "fish", "trees",
              "universities", "museums", "islands", "volcanoes", "railway stations"]
    for t in topics:
        for p in places[:40]:
            if R.random() < 0.55:
                add("List of " + t + " of " + p, "list")
    for i in range(160):
        add("List of members of the House of Representatives of the Republic of Amberland from district %d" % (i + 1), "list-long")
    for s in ["NASA missions", "iPhone models", "eBay subsidiaries", "DNA sequencing companies", "UNESCO World Heritage Sites in Peru",
              "McDonald's products", "pH indicators", "AC/DC songs", "The Beatles songs", "the Beatles' records", "TCP/IP ports",
              "\u00c5ngstr\u00f6m-scale objects", "C++ compilers", "Wi-Fi standards", "BBC News presenters"]:
        add("List of " + s, "inner-case")
    for y in range(1900, 2026):
        for t in ["science", "music", "aviation", "film"]:
            if R.random() < 0.8:
                add("%d in %s" % (y, t), "year")
    for w in ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Java", "Python", "Ruby", "Amazon", "Apple", "Orange", "Phoenix",
              "Jaguar", "Crane", "Bass", "Seal", "Pitch", "Spring", "Bank", "Bat"]:
        add(w, "disambig")
        for q in R.sample(["planet", "element", "mythology", "band", "film", "company", "programming language", "animal",
                           "river", "song", "album", "novel"], 4):
            add(w + " (" + q + ")", "disambig")
        add(w + " Records", "disambig")
    # case-only pairs and inner-case titles
    for t in ["Ice age", "Ice Age", "Red dwarf", "Red Dwarf", "Black hole", "Black Hole", "A", "a", "Dna", "DNA", "Nasa", "NASA",
              "The Beatles", "The beatles", "Ph", "PH", "pH", "Phd", "PhD", "\u00c5ngstr\u00f6m", "\u00e5ngstr\u00f6m",
              "iPhone", "eBay", "iPod", "iOS", "macOS", "YouTube", "LaTeX", "LATEX", "McDonald's", "MacArthur Park", "deadmau5",
              "will.i.am", "UNESCO", "Wi-Fi", "WiFi", "TCP/IP", "BBC News", "e (mathematical constant)", "E (mathematical constant)",
              "History of the iPhone", "Timeline of DNA sequencing", "Paris Saint-Germain F.C.", "University of California, Los Angeles",
              "War of 1812", "Doctor Who (series 1)", "Vincent van Gogh", "Ludwig van Beethoven", "the Beatles' early years",
              "Stra\u00dfe des 17. Juni", "GRO\u1e9e", "Gro\u00df Gerau", "\u03a3\u03c9\u03ba\u03c1\u03ac\u03c4\u03b7\u03c2", "\u03c3\u03c9\u03ba\u03c1\u03ac\u03c4\u03b7\u03c2 (word)",
              "\u212a\u2126 test", "\u2126 (unit)", "\u212b sign", "\u01c5ivko", "\u03f4 symbol", "\u1fbc test", "XML", "Xml", "xml"]:
        add(t, "case")
    for t in ["!!!", "$", "'Tis the Season", "(I Can't Get No) Satisfaction", ".NET Framework", ".hack", "AC/DC", "C++", "C#",
              "F# (programming language)", "+44 (band)", "#1 Record", "&", "%", "@", "*", "1+1", "\u22121 (number)", "\u00bd",
              "\u03c0", "\u221a2", "\u221e (film)", "?", "...And Justice for All", "\"Weird Al\" Yankovic", "Who's Who",
              "100 metres", "4\u2032 33\u2033", "0", "9/11", "24/7", "1.0", "-", "--", "~", "Te\u0301st (NFD)", "T\u00e9st (NFC)",
              "Zoe\u0308 (NFD)", "Zo\u00eb (NFC)", "A\u030angstr\u00f6m (NFD)", "\U0001D538lgebra", "\U0001F600 (emoji)",
              "\U00010330 Gothic", "\U0001D11E treble clef", "\U0001F30D Earth", "\uff23\uff2f\uff12 (fullwidth)"]:
        add(t, "symbol")
    for k in range(6):
        add(("Very long title number %d " % k) + " ".join(R.choice(["alpha", "beta", "gamma", "delta", "\u00e9psilon"]) for _ in range(40 + 30 * k)), "long")
    # filler to the target, ordinary Wikipedia-like topics
    nouns = ["battle", "treaty", "church", "school", "festival", "railway", "museum", "bridge", "theory", "algorithm", "disease",
             "protein", "language", "dynasty", "expedition", "election", "canal", "observatory", "earthquake", "dialect"]
    adjs = ["Northern", "Southern", "Great", "Little", "Royal", "Old", "New", "Upper", "Lower", "First", "Second"]
    seen = set(t[1] for t in T)
    while len(T) < n_target:
        s = R.choice(adjs) + " " + R.choice(base) + " " + R.choice(nouns)
        if R.random() < 0.3:
            s += " of " + R.choice(places[:30])
        if s.replace(" ", "_") not in seen:
            seen.add(s.replace(" ", "_"))
            add(s, "filler")
    # unique paths (case-only differences keep distinct paths)
    out, used = [], set()
    for t, p, k in T:
        if p in used:
            continue
        used.add(p)
        out.append((t, p, k))
    return out


def gen_redirects(titles, seed=1259):
    R = random.Random(seed + 1)
    paths = set(p for _, p, _ in titles)
    red = []  # (path, title, target, front)
    def add(path, title, target, front):
        if path in paths:
            return
        paths.add(path)
        red.append((path, title, target, front))
    arts = [x for x in titles if x[2] in ("person", "place", "filler", "list")]
    for t, p, k in R.sample(arts, 1200):
        w = t.split(" ")
        alt = w[-1] if len(w) > 1 and k == "person" else t.lower()
        if alt == t:
            alt = t + " (redirect)"
        add(alt.replace(" ", "_"), alt, p, R.random() < 0.7)
    # chains: redirect -> redirect -> article
    for i, (t, p, k) in enumerate(R.sample(arts, 60)):
        a = "Chain %d one" % i
        b = "Chain %d two" % i
        add(b.replace(" ", "_"), b, p, True)
        add(a.replace(" ", "_"), a, b.replace(" ", "_"), True)
    add("Everest", "Everest", "Mount_Everest", True)
    add("Hg", "Hg", "Mercury_(element)", True)
    add("Mercury_(disambiguation)", "Mercury (disambiguation)", "Mercury", False)
    add("Satisfaction_(song)", "Satisfaction (song)", "(I_Can't_Get_No)_Satisfaction", True)
    add("Self_loop", "Self loop", "Self_loop", True)  # python-libzim may refuse; checked below
    return red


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


def body(t, p):
    return ("<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>" + t + "</title></head><body><div id=\"mw-content-text\">"
            "<p>" + t + " is an article of the review file. Path " + p + ".</p></div></body></html>").encode("utf-8")


def make(path, titles, redirects, comp, cluster, main=True, extras=True):
    if os.path.exists(path):
        os.remove(path)
    R = random.Random(7)
    c = Creator(path).config_indexing(False, "eng").config_clustersize(cluster)
    c.config_compression(comp)
    with c as cr:
        if main and titles:
            cr.set_mainpath(titles[0][1])
        for t, p, k in titles:
            cr.add_item(Page(p, t, "text/html", body(t, p)))
        if extras:
            cr.add_item(Page("big/blob.bin", "big blob", "application/octet-stream", bytes(R.getrandbits(8) for _ in range(300000)), front=False))
            cr.add_item(Page("big/text.html", "Big text", "text/html", ("<p>" + "lorem ipsum dolor " * 20000 + "</p>").encode(), front=True))
            cr.add_item(Page("empty.txt", "Empty item", "text/plain", b"", front=False))
            cr.add_item(Page("img/tiny.png", "", "image/png", bytes([137, 80, 78, 71, 13, 10, 26, 10]) + bytes(range(256)), front=False, compress=False))
            cr.add_item(Page("raw/zeros.bin", "", "application/octet-stream", bytes(70000), front=False))
        for rp, rt, tg, fr in redirects:
            if rp == tg:
                continue
            cr.add_redirection(rp, rt, tg, {Hint.FRONT_ARTICLE: fr})
        for k, v in (("Title", "Review file"), ("Language", "eng"), ("Name", "review_zim_1259"), ("Creator", "Lantern review"),
                     ("Description", "Titles \u00e5 \u03a3 \u0130"), ("Date", "2026-12-15")):
            cr.add_metadata(k, v)


def reference(path):
    a = Archive(path)
    ents = []
    for i in range(a.entry_count):
        e = a.get_entry_by_id(i)
        r = {"path": e.path, "title": e.title, "redirect": None}
        if e.is_redirect:
            r["redirect"] = e.get_redirect_entry().path
            t = e
            hops = 0
            while t.is_redirect and hops < 10:
                t = t.get_redirect_entry(); hops += 1
            it = t.get_item()
        else:
            it = e.get_item()
        b = bytes(it.content)
        r.update({"mimetype": it.mimetype, "size": len(b), "sha256": hashlib.sha256(b).hexdigest()})
        ents.append(r)
    order = [e.path for e in a.iter_by_title()]
    meta = {k: a.get_metadata(k).decode("utf-8") for k in a.metadata_keys}
    main = a.main_entry.path if a.has_main_entry else None
    return {"file": os.path.basename(path), "size": os.path.getsize(path), "entryCount": a.all_entry_count, "cEntries": a.entry_count,
            "articleCount": a.article_count, "entries": ents, "titleOrder": order, "metadata": meta, "main": main}


def small_titles(titles, reds):
    keep = [t for t in titles if t[2] in ("case", "symbol", "long", "inner-case")]
    for kind, n in (("list-long", 30), ("list", 40), ("year", 25), ("person", 40), ("filler", 30), ("place", 60), ("disambig", 50)):
        keep += [t for t in titles if t[2] == kind][:n]
    paths = set(t[1] for t in keep)
    rd = [r for r in reds if r[2] in paths or r[2].startswith("Chain_")]
    rd = [r for r in rd if r[2] in paths or any(x[0] == r[2] and x[2] in paths for x in rd)]
    return keep, rd


def make_small(path, titles, reds):
    if os.path.exists(path):
        os.remove(path)
    R = random.Random(9)
    c = Creator(path).config_indexing(False, "eng").config_clustersize(16384)
    c.config_compression(Compression.zstd)
    with c as cr:
        cr.set_mainpath(titles[0][1])
        for t, p, k in titles:
            cr.add_item(Page(p, t, "text/html", ("<p>" + t + "</p>").encode("utf-8")))
        cr.add_item(Page("big/blob.bin", "big blob", "application/octet-stream", bytes(R.getrandbits(8) for _ in range(17000)), front=False))
        cr.add_item(Page("big/text.html", "Big text", "text/html", ("<p>" + "lorem ipsum dolor " * 2000 + "</p>").encode(), front=True))
        cr.add_item(Page("empty.txt", "Empty item", "text/plain", b"", front=False))
        cr.add_item(Page("img/tiny.png", "", "image/png", bytes([137, 80, 78, 71, 13, 10, 26, 10]) + bytes(range(256)), front=False, compress=False))
        for rp, rt, tg, fr in reds:
            if rp != tg:
                cr.add_redirection(rp, rt, tg, {Hint.FRONT_ARTICLE: fr})
        for k, v in (("Title", "Review file"), ("Language", "eng"), ("Name", "review_zim_1259"), ("Description", "Titles \u00e5 \u03a3 \u0130")):
            cr.add_metadata(k, v)


def compact_ref(path):
    r = reference(path)
    r["entries"] = [[e["path"], e["title"], e["redirect"], e["mimetype"], e["size"], e["sha256"][:12]] for e in r["entries"]]
    r["entryFields"] = ["path", "title", "redirect target path or null", "mimetype (after redirects)", "size", "sha256 first 12 hex"]
    return r


def load_cases(p):
    J = json.load(open(p))
    titles = [[t[0], t[1] if t[1] else t[0].replace(" ", "_"), t[2]] for t in J["titles"]]
    return titles, [list(r) for r in J["redirects"]]


def main():
    cmd = sys.argv[1]
    if cmd == "titles":
        titles = gen_titles(4000)
        reds = gen_redirects(titles)
        # the cases keep every hard kind whole and a part of the ordinary ones (the file stays under 150 KB)
        cap = {"person": 300, "filler": 450, "year": 220, "list": 260}
        seen, kept = {}, []
        for t in titles:
            seen[t[2]] = seen.get(t[2], 0) + 1
            if seen[t[2]] <= cap.get(t[2], 10 ** 6):
                kept.append(t)
        paths = set(t[1] for t in kept)
        reds = [r for r in reds if r[2] in paths or any(x[0] == r[2] and x[2] in paths for x in reds)]
        titles = kept
        cj = sys.argv[2]
        J = json.load(open(cj)) if os.path.exists(cj) else {}
        J["titles"] = [[t, 0 if p == t.replace(" ", "_") else p, k] for t, p, k in titles]
        J["redirects"] = [list(r) for r in reds]
        json.dump(J, open(cj, "w"), ensure_ascii=True, separators=(",", ":"))
        print(len(titles), "titles", len(reds), "redirects")
        return
    out = sys.argv[2]
    os.makedirs(out, exist_ok=True)
    cj = sys.argv[3] if len(sys.argv) > 3 else os.path.join(HERE, "cases.json")
    titles, reds = load_cases(cj)
    if cmd == "small":
        st, sr = small_titles(titles, reds)
        f = os.path.join(out, "rv_small.zim")
        make_small(f, st, sr)
        json.dump(compact_ref(f), open(os.path.join(out, "rv_small.ref.json"), "w"), ensure_ascii=True, separators=(",", ":"))
        print("rv_small", os.path.getsize(f), len(st), "titles", len(sr), "redirects")
        return
    specs = [("rv_zstd_small", Compression.zstd, 16384, titles, reds, True, True),
             ("rv_zstd_big", Compression.zstd, 2 << 20, titles, reds, True, True),
             ("rv_none", Compression.none, 65536, titles, reds, True, True),
             ("rv_one", Compression.zstd, 65536, [("Only article", "Only_article", "x")], [], False, False),
             ("rv_zero", Compression.zstd, 65536, [], [], False, False)]
    for name, comp, cl, ti, rd, mn, ex in specs:
        f = os.path.join(out, name + ".zim")
        make(f, ti, rd, comp, cl, mn, ex)
        json.dump(reference(f), open(os.path.join(out, name + ".ref.json"), "w"), ensure_ascii=True)
        print(name, os.path.getsize(f))
    data = bytearray(open(os.path.join(out, "rv_none.zim"), "rb").read())
    k = data.find(b"listing/titleOrdered/v1\x00")
    assert k > 0 and data.find(b"listing/titleOrdered/v1\x00", k + 1) < 0
    data[k + len("listing/titleOrdered/v")] = ord("0")
    open(os.path.join(out, "rv_nov1.zim"), "wb").write(bytes(data))
    print("rv_nov1", len(data))


if __name__ == "__main__":
    main()
