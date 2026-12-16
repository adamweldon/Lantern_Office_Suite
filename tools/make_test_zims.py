#!/usr/bin/env python3
# make_test_zims.py -- OLD-format test ZIMs (major 5, minor 0), written by hand with the Python standard library
# only (no libzim), per agent/orders/2026-12-15-reader/PLAN.md section 2. The new-format fixtures are made by
# tools/make_zim_fixtures.py (python-libzim).
#
#   python3 tools/make_test_zims.py [out_dir]          old_xz.zim, old_xz_ext.zim, old_xz_ext.zimaa/.zimab/.zimac
#                                                      and a reference JSON for each (default tests/fixtures/zim)
#   python3 tools/make_test_zims.py --big N out.zim    a synthetic archive of N tiny articles (for read-count checks
#                                                      made at test time; uncompressed clusters; prints its JSON
#                                                      summary on stdout: entry count, a few paths, the header)
#
# The layout written: the 80-byte header; the MIME list at 80; the path pointer list (uint64 offsets of the
# directory entries, sorted by namespace then path bytes); the v0 title pointer list (uint32 entry indexes sorted by
# namespace then title bytes, where an empty title counts as its path); NO v1 listing; the directory entries; the
# cluster pointer list (uint64); the clusters; the 16-byte MD5 of everything before it. Namespaces of the old
# scheme: A articles, I images, M metadata, - layout. Clusters: info byte 1 (stored) or 4 (xz:
# lzma.compress(format=FORMAT_XZ)), with 0x10 for an extended cluster (uint64 offsets).
#
# The content of old_xz.zim is written for this file (CC0).
import hashlib, json, lzma, os, struct, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

MIMES = ["text/html", "image/png", "text/css", "text/plain"]
NONE = 0xFFFFFFFF


def html(title, body):
    return ("<html><head><meta charset=\"utf-8\"><title>" + title + "</title></head><body>"
            "<div id=\"mw-content-text\">" + body + "</div></body></html>").encode("utf-8")


def png():
    import zlib
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 2, 2, 8, 2, 0, 0, 0)) +
            chunk(b"IDAT", zlib.compress(b"\x00" + b"\x10\x80\xf0" * 2 + b"\x00" + b"\xf0\x80\x10" * 2)) +
            chunk(b"IEND", b""))


# Each entry: ns, path, title ("" = the title is the path), and either content (mime, bytes, cluster key) or a
# redirect target (ns, path).
def old_entries():
    E = []
    def art(path, title, body, cl="art"):
        E.append({"ns": "A", "path": path, "title": title, "mimetype": "text/html",
                  "content": html(title or path, body), "cluster": cl})
    def red(path, title, target, tns="A"):
        E.append({"ns": "A", "path": path, "title": title, "redirect": (tns, target)})
    art("Main_Page", "Main Page", "<p>A small library in the old format.</p><ul><li><a href=\"Water\">Water</a></li>"
        "<li><a href=\"Salt\">Salt</a></li><li><a href=\"Ice\">Ice</a></li></ul>")
    art("Water", "Water", "<p>Water is a compound of hydrogen and oxygen. At sea level it freezes at 0 degrees Celsius "
        "and boils at 100 degrees Celsius.</p><h2>States</h2><p>It is found as <a href=\"Ice\">ice</a>, as liquid water "
        "and as <a href=\"Steam\">steam</a>.</p>")
    art("Boiling_point", "Boiling point", "<p>The boiling point of a liquid is the temperature at which it turns to "
        "gas throughout. It falls as the air pressure falls, so water boils at a lower temperature high on a mountain.</p>")
    art("Salt", "Salt", "<p>Salt, sodium chloride, is a mineral made of sodium and chlorine. It dissolves in water.</p>")
    art("Ice", "Ice", "<p>Ice is water frozen solid. It is less dense than liquid water, so it floats.</p>")
    art("Steam", "Water vapour (steam)", "<p>Steam is water in the gas state. Its title differs from its path.</p>")
    art("Rust", "", "<p>Rust is iron oxide, formed when iron meets oxygen and water. This entry has no title of its "
        "own, so its title is its path.</p>")
    art("\u00c9cume", "\u00c9cume", "<p>\u00c9cume is a French word for foam.</p>")
    art("Zinc", "zinc", "<p>Zinc is a metal used to coat iron so that it does not rust. Its title is in lower case.</p>")
    red("H2O", "H2O", "Water")
    red("Sodium_chloride", "NaCl", "Salt")
    red("Chain_one", "Chain one", "Chain_two")
    red("Chain_two", "Chain two", "Chain_three")
    red("Chain_three", "Chain three", "Ice")
    red("Loop_A", "Loop A", "Loop_B")
    red("Loop_B", "Loop B", "Loop_A")
    E.append({"ns": "I", "path": "logo.png", "title": "", "mimetype": "image/png", "content": png(), "cluster": "raw"})
    E.append({"ns": "-", "path": "s/style.css", "title": "", "mimetype": "text/css",
              "content": b"body { font-family: serif; }\n", "cluster": "raw"})
    for k, v in (("Title", "Old format test library"), ("Language", "eng"), ("Name", "lantern_test_old"),
                 ("Flavour", "maxi"), ("Description", "Old-format ZIM written by tools/make_test_zims.py"),
                 ("Tags", "test;_ftindex:no"), ("Creator", "Lantern test fixtures"), ("Date", "2026-12-15")):
        E.append({"ns": "M", "path": k, "title": "", "mimetype": "text/plain", "content": v.encode("utf-8"), "cluster": "meta"})
    return E


def eff_title(e):
    return e["title"] if e["title"] else e["path"]


def build(entries, cluster_kinds, main=None, uuid=b"LanternOldZIM\x00\x01\x02"):
    """entries as old_entries(); cluster_kinds: {key: info byte} in the order the clusters are written."""
    ents = sorted(entries, key=lambda e: (e["ns"].encode(), e["path"].encode("utf-8")))
    index = {(e["ns"], e["path"]): i for i, e in enumerate(ents)}
    order = list(cluster_kinds.keys())
    blobs = {k: [] for k in order}
    for i, e in enumerate(ents):
        if "content" in e:
            e["_cluster"] = order.index(e["cluster"])
            e["_blob"] = len(blobs[e["cluster"]])
            blobs[e["cluster"]].append(e["content"])
    # clusters
    craw = []
    for k in order:
        info = cluster_kinds[k]
        ext = bool(info & 0x10)
        w, fmt = (8, "<Q") if ext else (4, "<I")
        bl = blobs[k]
        offs, pos = [], w * (len(bl) + 1)
        for b in bl:
            offs.append(pos); pos += len(b)
        offs.append(pos)
        data = b"".join(struct.pack(fmt, o) for o in offs) + b"".join(bl)
        if info & 0x0F == 4:
            data = lzma.compress(data, format=lzma.FORMAT_XZ)
        craw.append(bytes([info]) + data)
    # directory entries
    dbytes = []
    for e in ents:
        t = e["title"].encode("utf-8")
        p = e["path"].encode("utf-8")
        if "redirect" in e:
            tgt = index[e["redirect"]]
            d = struct.pack("<HBcI", 0xFFFF, 0, e["ns"].encode(), 0) + struct.pack("<I", tgt)
        else:
            d = struct.pack("<HBcI", MIMES.index(e["mimetype"]), 0, e["ns"].encode(), 0) + struct.pack("<II", e["_cluster"], e["_blob"])
        dbytes.append(d + p + b"\0" + t + b"\0")
    mime = b"".join(m.encode() + b"\0" for m in MIMES) + b"\0"
    n, c = len(ents), len(craw)
    mimePos = 80
    pathPtr = mimePos + len(mime)
    titlePtr = pathPtr + 8 * n
    dpos = titlePtr + 4 * n
    doffs = []
    for d in dbytes:
        doffs.append(dpos); dpos += len(d)
    clusterPtr = dpos
    cpos = clusterPtr + 8 * c
    coffs = []
    for cr in craw:
        coffs.append(cpos); cpos += len(cr)
    checksumPos = cpos
    tord = sorted(range(n), key=lambda i: (ents[i]["ns"].encode(), eff_title(ents[i]).encode("utf-8")))
    mainIdx = index[("A", main)] if main else NONE
    hdr = struct.pack("<IHH", 0x044D495A, 5, 0) + uuid[:16].ljust(16, b"\0") + struct.pack("<II", n, c)
    hdr += struct.pack("<QQQQ", pathPtr, titlePtr, clusterPtr, mimePos) + struct.pack("<II", mainIdx, NONE)
    hdr += struct.pack("<Q", checksumPos)
    assert len(hdr) == 80
    body = (hdr + mime + b"".join(struct.pack("<Q", o) for o in doffs) + b"".join(struct.pack("<I", i) for i in tord) +
            b"".join(dbytes) + b"".join(struct.pack("<Q", o) for o in coffs) + b"".join(craw))
    assert len(body) == checksumPos
    data = body + hashlib.md5(body).digest()
    layout = {"magic": 0x044D495A, "major": 5, "minor": 0, "uuid": uuid[:16].ljust(16, b"\0").hex(), "entryCount": n,
              "clusterCount": c, "pathPtrPos": pathPtr, "titleIdxPos": titlePtr, "clusterPtrPos": clusterPtr,
              "mimeListPos": mimePos, "mainPage": None if mainIdx == NONE else mainIdx, "layoutPage": None,
              "checksumPos": checksumPos, "fileSize": len(data), "md5": hashlib.md5(body).hexdigest()}
    return data, ents, index, tord, coffs, layout, order


def reference(name, data, ents, index, tord, coffs, layout, order, kinds, extra=None):
    out = []
    for i, e in enumerate(ents):
        r = {"index": i, "ns": e["ns"], "path": e["path"], "title": eff_title(e), "rawTitle": e["title"]}
        if "redirect" in e:
            r.update({"mime": -1, "mimetype": None, "redirect": e["redirect"][1], "redirectIndex": index[e["redirect"]]})
            t, hops = e, 0
            while "redirect" in t and hops < 10:
                t = ents[index[t["redirect"]]]; hops += 1
            if "redirect" in t:
                r.update({"final": None, "size": None, "sha256": None, "loop": True})
            else:
                r.update({"final": t["path"], "size": len(t["content"]), "sha256": hashlib.sha256(t["content"]).hexdigest()})
        else:
            r.update({"mime": MIMES.index(e["mimetype"]), "mimetype": e["mimetype"], "redirect": None,
                      "cluster": e["_cluster"], "blob": e["_blob"], "size": len(e["content"]),
                      "sha256": hashlib.sha256(e["content"]).hexdigest()})
        out.append(r)
    cl = []
    for k, key in enumerate(order):
        end = coffs[k + 1] if k + 1 < len(coffs) else layout["checksumPos"]
        cl.append({"offset": coffs[k], "end": end, "info": kinds[key], "compression": kinds[key] & 0x0F,
                   "extended": bool(kinds[key] & 0x10)})
    ref = {
        "file": name,
        "madeBy": "tools/make_test_zims.py (Python standard library); reference written from the writer's inputs, and the "
                  "file opened and compared entry by entry with python-libzim 4.1.0 when the fixtures were made",
        "header": layout, "mimeTypes": MIMES, "clusters": cl, "newScheme": False, "contentNs": "A",
        "entries": out,
        "titleListV0": tord,
        "titleOrder": [{"path": ents[i]["path"], "title": eff_title(ents[i])} for i in tord if ents[i]["ns"] == "A"],
        "metadata": {e["path"]: e["content"].decode("utf-8") for e in ents if e["ns"] == "M"},
        "byTitle": {eff_title(e): e["path"] for e in ents if e["ns"] == "A"},
    }
    if extra:
        ref.update(extra)
    return ref


def write_fixtures(out):
    os.makedirs(out, exist_ok=True)
    made = []
    for name, kinds in (("old_xz", {"art": 4, "raw": 1, "meta": 4}), ("old_xz_ext", {"art": 0x14, "raw": 1, "meta": 4})):
        data, ents, index, tord, coffs, layout, order = build(old_entries(), kinds, main="Main_Page")
        open(os.path.join(out, name + ".zim"), "wb").write(data)
        extra = None
        if name == "old_xz_ext":
            # split inside the path pointer list and inside the article cluster (the extended one)
            s1 = layout["pathPtrPos"] + 8 * 3 + 5
            s2 = coffs[0] + 37
            parts = [data[:s1], data[s1:s2], data[s2:]]
            names = []
            for suf, p in zip(("aa", "ab", "ac"), parts):
                open(os.path.join(out, name + ".zim" + suf), "wb").write(p)
                names.append(name + ".zim" + suf)
            extra = {"split": {"parts": names, "sizes": [len(p) for p in parts], "cuts": [s1, s2],
                               "note": "the first cut is inside the path pointer list, the second inside cluster 0 (extended, xz)"}}
        ref = reference(name + ".zim", data, ents, index, tord, coffs, layout, order, kinds, extra)
        with open(os.path.join(out, name + ".json"), "w", encoding="utf-8") as f:
            json.dump(ref, f, ensure_ascii=False, indent=1)
        made.append((name, len(data)))
    return made


def big(n, path):
    """N tiny articles A/Pnnnnnn titled 'Article nnnnnn', in stored clusters of 500 blobs each, plus metadata."""
    E = []
    for i in range(n):
        p = "P%06d" % i
        E.append({"ns": "A", "path": p, "title": "Article %06d" % ((i * 7919) % n), "mimetype": "text/plain",
                  "content": ("body %d" % i).encode(), "cluster": "c%d" % (i // 500)})
    E.append({"ns": "M", "path": "Title", "title": "", "mimetype": "text/plain", "content": b"Big", "cluster": "meta"})
    kinds = {"c%d" % k: 1 for k in range((n + 499) // 500)}
    kinds["meta"] = 1
    data, ents, index, tord, coffs, layout, order = build(E, kinds)
    open(path, "wb").write(data)
    sample = [ents[i]["path"] for i in range(0, n, max(1, n // 50))]
    print(json.dumps({"file": path, "entries": len(ents), "header": layout, "sample": sample,
                      "titleSample": [eff_title(ents[i]) for i in range(0, n, max(1, n // 50))]}))


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--big":
        big(int(sys.argv[2]), sys.argv[3])
    else:
        out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "tests", "fixtures", "zim")
        for name, size in write_fixtures(out):
            print(name + ".zim", size, "bytes")
