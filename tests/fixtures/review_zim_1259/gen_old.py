#!/usr/bin/env python3
# gen_old.py -- review of the ZIM reader (2026-12-15, candidate of 1.24.59): OLD-format ZIM files (major 5, minor 0;
# namespaces A, I, M and -; a v0 title list only; xz, stored and extended clusters), built with
# tools/make_test_zims.py's own build() and reference() (Python standard library only) from the review's title list
# (cases.json). When the review was made, every file's entries, title order and metadata were compared with
# python-libzim 4.1.0 (all equal); tests/review_zim_1259.js rebuilds them at test time with this script.
#
#   python3 gen_old.py all OUTDIR [CASES_JSON] [REPO]
#     rvo_xz.zim (every title of the cases, xz clusters, some stored), rvo_xz_ext.zim (800 titles, every third
#     article cluster extended, an extended 200 KB item), rvo_split.zimaa.. (rvo_xz_ext cut inside the header, at
#     its end, inside the path pointer list, inside a directory entry, at a directory entry's start, inside a
#     cluster, a one-byte part, inside the checksum), rvb_50k.zim (50,000 realistic titles, stored clusters),
#     hostile_base.zim (28 entries: an xz, a stored and an extended stored cluster, redirects) and for each a
#     <name>.ref.json (hostile_base.json: where each directory entry and cluster starts)
import hashlib, json, os, random, struct, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = sys.argv[4] if len(sys.argv) > 4 else os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
sys.path.insert(0, os.path.join(REPO, "tools"))
import make_test_zims as M  # noqa: E402


def load_cases(p):
    J = json.load(open(p))
    titles = [[t[0], t[1] if t[1] else t[0].replace(" ", "_"), t[2]] for t in J["titles"]]
    return titles, [list(r) for r in J["redirects"]]


def entries(titles, redirects, n, seed):
    R = random.Random(seed)
    E = []
    take = titles[:n]
    paths = set()
    for i, (t, p, k) in enumerate(take):
        title = "" if (i % 97 == 5 and t.replace(" ", "_") == p) else t   # some entries keep their title empty
        ckey = "x%d" % (i // 40) if i % 11 else "s%d" % (i // 400)
        E.append({"ns": "A", "path": p, "title": title, "mimetype": "text/html", "content": M.html(t, "<p>" + p + "</p>"), "cluster": ckey})
        paths.add(p)
    for rp, rt, tg, fr in redirects:
        if tg in paths and rp not in paths and rp != tg:
            E.append({"ns": "A", "path": rp, "title": rt, "redirect": ("A", tg)})
            paths.add(rp)
    for j in range(40):
        E.append({"ns": "I", "path": "img/p%03d.png" % j, "title": "", "mimetype": "image/png", "content": M.png() + bytes([j]) * j, "cluster": "img"})
    E.append({"ns": "I", "path": "img/big.bin", "title": "", "mimetype": "text/plain", "content": bytes(R.getrandbits(8) for _ in range(200000)), "cluster": "bigx"})
    E.append({"ns": "I", "path": "img/empty", "title": "", "mimetype": "text/plain", "content": b"", "cluster": "img"})
    E.append({"ns": "-", "path": "s/style.css", "title": "", "mimetype": "text/css", "content": b"body{}\n", "cluster": "img"})
    E.append({"ns": "-", "path": "j/x.js", "title": "", "mimetype": "text/plain", "content": b"var x;\n", "cluster": "img"})
    for k, v in (("Title", "Old review file"), ("Language", "eng"), ("Name", "review_old"), ("Date", "2026-12-15"),
                 ("Description", "\u00c5 \u03a3 \u0130 \U0001F600")):
        E.append({"ns": "M", "path": k, "title": "", "mimetype": "text/plain", "content": v.encode("utf-8"), "cluster": "meta"})
    return E


def kinds_for(E, ext_every):
    keys = []
    for e in E:
        if "content" in e and e["cluster"] not in keys:
            keys.append(e["cluster"])
    K = {}
    for j, k in enumerate(keys):
        if k.startswith("s") or k == "img":
            K[k] = 1 if j % 2 else 0
        elif k == "bigx":
            K[k] = 0x14
        elif k == "meta":
            K[k] = 4
        else:
            K[k] = 0x14 if (ext_every and j % ext_every == 0) else 4
    return K


def old_files(out, titles, reds):
    made = {}
    for name, n, ext in (("rvo_xz", len(titles), 0), ("rvo_xz_ext", 800, 3)):
        E = entries(titles, reds, n, 5)
        K = kinds_for(E, ext)
        data, ents, index, tord, coffs, layout, order = M.build(E, K, main=titles[0][1])
        open(os.path.join(out, name + ".zim"), "wb").write(data)
        ref = M.reference(name + ".zim", data, ents, index, tord, coffs, layout, order, K)
        doffs = [struct.unpack_from("<Q", data, layout["pathPtrPos"] + 8 * i)[0] for i in range(layout["entryCount"])]
        json.dump(ref, open(os.path.join(out, name + ".ref.json"), "w"), ensure_ascii=True)
        made[name] = (data, layout, doffs, coffs)
    data, layout, doffs, coffs = made["rvo_xz_ext"]
    cuts = sorted(set([37, 80, layout["pathPtrPos"] + 8 * 17, doffs[100] + 9, doffs[101], coffs[2] + 1, coffs[2] + 2, len(data) - 9]))
    parts, a = [], 0
    for c in cuts + [len(data)]:
        parts.append(data[a:c]); a = c
    names = []
    for j, p in enumerate(parts):
        nm = "rvo_split.zim" + chr(97 + j // 26) + chr(97 + j % 26)
        open(os.path.join(out, nm), "wb").write(p)
        names.append(nm)
    json.dump({"parts": names, "cuts": cuts, "whole": "rvo_xz_ext.zim", "sha256": hashlib.sha256(data).hexdigest()}, open(os.path.join(out, "rvo_split.json"), "w"))


def big_file(out, T, N):
    OUT = os.path.join(out, "rvb_%dk" % (N // 1000))
    R = random.Random(42)
    syll = ["ka", "lo", "mi", "ne", "ru", "sa", "to", "vi", "an", "el", "or", "ul", "bra", "chi", "dor", "fen", "gal", "hur", "ist", "jor"]
    def word():
        return "".join(R.choice(syll) for _ in range(R.randint(2, 4)))
    kinds = ["River", "Lake", "District", "church", "railway station", "(film)", "(band)", "(novel)", "Airport", "University",
             "language", "dynasty", "Province", "F.C.", "Castle"]
    titles = [t[0] for t in T]
    seen = set(t.replace(" ", "_") for t in titles)
    while len(titles) < N:
        r = R.random()
        if r < 0.3:
            s = word().capitalize() + " " + word().capitalize()
        elif r < 0.55:
            s = word().capitalize() + " " + R.choice(kinds)
        elif r < 0.7:
            s = "List of " + R.choice(["rivers", "people", "songs", "films", "birds"]) + " of " + word().capitalize()
        elif r < 0.8:
            s = "%d in %s" % (R.randint(1000, 2030), word())
        elif r < 0.9:
            s = word().capitalize() + " " + word() + " " + word()
        else:
            s = "The " + word().capitalize() + " " + R.choice(kinds)
        p = s.replace(" ", "_")
        if p not in seen:
            seen.add(p); titles.append(s)
    E = [{"ns": "A", "path": t.replace(" ", "_"), "title": t, "mimetype": "text/plain", "content": b"x", "cluster": "c%d" % (i // 2000)}
         for i, t in enumerate(titles)]
    kinds_c = {"c%d" % k: 1 for k in range((len(E) + 1999) // 2000)}
    data, ents, index, tord, coffs, layout, order = M.build(E, kinds_c)
    open(OUT + ".zim", "wb").write(data)
    json.dump({"titleOrder": [{"title": ents[i]["title"], "path": ents[i]["path"]} for i in tord]}, open(OUT + ".ref.json", "w"))



def hostile_base(out):
    E = []
    for i in range(12):
        E.append({"ns": "A", "path": "Xz_%02d" % i, "title": "Xz article %02d" % i, "mimetype": "text/html", "content": M.html("x", "<p>xz %d</p>" % i), "cluster": "xz"})
    for i in range(6):
        E.append({"ns": "A", "path": "St_%02d" % i, "title": "Stored article %02d" % i, "mimetype": "text/html", "content": M.html("s", "<p>st %d</p>" % i), "cluster": "st"})
    for i in range(4):
        E.append({"ns": "A", "path": "Ex_%02d" % i, "title": "Extended article %02d" % i, "mimetype": "text/plain", "content": b"ext %d" % i * 10, "cluster": "ex"})
    for i in range(5):
        E.append({"ns": "A", "path": "Red_%d" % i, "title": "Redirect %d" % i, "redirect": ("A", "Xz_%02d" % i)})
    E.append({"ns": "M", "path": "Title", "title": "", "mimetype": "text/plain", "content": b"Hostile base", "cluster": "st"})
    K = {"xz": 4, "st": 1, "ex": 0x11}
    data, ents, index, tord, coffs, layout, order = M.build(E, K, main="Xz_00")
    open(os.path.join(out, "hostile_base.zim"), "wb").write(data)
    pp = layout["pathPtrPos"]
    doffs = [struct.unpack_from("<Q", data, pp + 8 * i)[0] for i in range(layout["entryCount"])]
    info = {"header": layout, "direntOffsets": doffs, "clusterOffsets": coffs, "clusterOrder": order,
            "entries": [{"index": i, "ns": e["ns"], "path": e["path"], "cluster": e.get("_cluster"), "blob": e.get("_blob"),
                         "redirect": index[e["redirect"]] if "redirect" in e else None} for i, e in enumerate(ents)]}
    json.dump(info, open(os.path.join(out, "hostile_base.json"), "w"), indent=0)



def main():
    out = sys.argv[2]
    os.makedirs(out, exist_ok=True)
    titles, reds = load_cases(sys.argv[3] if len(sys.argv) > 3 else os.path.join(HERE, "cases.json"))
    old_files(out, titles, reds)
    big_file(out, titles, 50000)
    hostile_base(out)
    print("made in", out)


if __name__ == "__main__":
    main()
