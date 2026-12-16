#!/usr/bin/env python3
"""make_codec_fixtures.py -- the xz fixtures for tests/xz_decode.js (the lead's check-writer, 2026-12-15;
agent/orders/2026-12-15-reader/PLAN.md, section 6, "Acceptance checks").

    python3 tools/make_codec_fixtures.py [dir]      writes tests/fixtures/xz/*.xz and tests/fixtures/xz/manifest.json
    python3 tools/make_codec_fixtures.py --compress <in.json> <out.json>
        (used by tests/xz_decode.js at test time) in.json: [{"name", "data" (base64), "params"}]; out.json: the same
        with "xz" (base64) added, each decompressed again by Python's lzma and compared before it is written.

The inputs are made by tools/make_codec_fixtures.js (`node tools/make_codec_fixtures.js --make '<spec>'`), so the
zstd and xz fixtures share one set of generators, and a test makes each original again from its spec and checks it
against the sha256 here. Only the compressed files are committed. The compressor is Python's own lzma module
(liblzma). Every valid fixture is decompressed here with lzma and compared with its original before it is written.
inspect_xz reads only headers (stream, block, LZMA2 chunk controls, index, footer): it is not a decoder. It says which
parts of the format each fixture uses.
"""
import base64, hashlib, json, lzma, os, struct, subprocess, sys, zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_made = {}


def make(spec):
    key = json.dumps(spec, sort_keys=True)
    if key not in _made:
        r = subprocess.run(["node", os.path.join(ROOT, "tools", "make_codec_fixtures.js"), "--make", json.dumps(spec)], capture_output=True, check=True)
        _made[key] = r.stdout
    return _made[key]


def sha256(b):
    return hashlib.sha256(b).hexdigest()


CHECKS = {"none": lzma.CHECK_NONE, "crc32": lzma.CHECK_CRC32, "crc64": lzma.CHECK_CRC64, "sha256": lzma.CHECK_SHA256}
CHECK_SIZE = {0: 0, 1: 4, 4: 8, 10: 32}


def compress(data, params):
    """params: preset (int), extreme (bool), check (none/crc32/crc64/sha256), or filters: a list of
    {"id": "lzma2"|"x86"|"delta", ...options}."""
    check = CHECKS[params.get("check", "crc64")]
    if "filters" in params:
        fl = []
        for f in params["filters"]:
            f = dict(f)
            fid = f.pop("id")
            if fid == "lzma2":
                if "preset" in f and f.get("extreme"):
                    f["preset"] = f["preset"] | lzma.PRESET_EXTREME
                f.pop("extreme", None)
                if "mode" in f:
                    f["mode"] = {"fast": lzma.MODE_FAST, "normal": lzma.MODE_NORMAL}[f["mode"]]
                fl.append(dict(id=lzma.FILTER_LZMA2, **f))
            elif fid == "x86":
                fl.append(dict(id=lzma.FILTER_X86, **f))
            elif fid == "delta":
                fl.append(dict(id=lzma.FILTER_DELTA, **f))
            else:
                raise ValueError(fid)
        return lzma.compress(data, format=lzma.FORMAT_XZ, check=check, filters=fl)
    preset = params.get("preset", 6) | (lzma.PRESET_EXTREME if params.get("extreme") else 0)
    return lzma.compress(data, format=lzma.FORMAT_XZ, check=check, preset=preset)


def varint(b, p):
    n = 0
    s = 0
    while True:
        c = b[p]
        p += 1
        n |= (c & 0x7F) << s
        s += 7
        if c < 0x80:
            return n, p


def inspect_xz(b):
    """What an xz file uses, from its headers only."""
    f = {}

    def add(k):
        f[k] = f.get(k, 0) + 1

    p = 0
    while p < len(b):
        if b[p:p + 6] != b"\xfd7zXZ\x00":
            if b[p:p + 4] == b"\x00\x00\x00\x00":
                add("stream-padding")
                p += 4
                continue
            add("bad-magic")
            break
        check = b[p + 7] & 0x0F
        add("check:" + {0: "none", 1: "crc32", 4: "crc64", 10: "sha256"}.get(check, str(check)))
        if zlib.crc32(b[p + 6:p + 8]) != struct.unpack("<I", b[p + 8:p + 12])[0]:
            add("stream-header-crc-wrong")
        p += 12
        blocks = 0
        while b[p] != 0:   # blocks until the index indicator
            blocks += 1
            hs = (b[p] + 1) * 4
            hb = b[p:p + hs]
            if zlib.crc32(hb[:-4]) != struct.unpack("<I", hb[-4:])[0]:
                add("block-header-crc-wrong")
            flags = hb[1]
            q = 2
            if flags & 0x40:
                _, q = varint(hb, q)
                add("block:compressed-size")
            if flags & 0x80:
                _, q = varint(hb, q)
                add("block:uncompressed-size")
            nf = (flags & 3) + 1
            ids = []
            for _ in range(nf):
                fid, q = varint(hb, q)
                ps, q = varint(hb, q)
                props = hb[q:q + ps]
                q += ps
                ids.append(fid)
                if fid == 0x21:
                    d = props[0]
                    add("lzma2:dict-byte=%d" % d)
            add("filters:" + "+".join({0x21: "lzma2", 0x04: "x86", 0x03: "delta"}.get(i, hex(i)) for i in ids))
            p += hs
            start = p
            if ids[-1] != 0x21:
                return f
            while True:   # LZMA2 chunks
                c = b[p]
                if c == 0:
                    p += 1
                    break
                if c in (1, 2):
                    add("chunk:uncompressed-%s" % ("dict-reset" if c == 1 else "no-reset"))
                    p += 3 + struct.unpack(">H", b[p + 1:p + 3])[0] + 1
                elif c >= 0x80:
                    kind = {0: "none", 1: "state", 2: "state+props", 3: "dict+state+props"}[(c >> 5) & 3]
                    add("chunk:lzma-reset-" + kind)
                    comp = struct.unpack(">H", b[p + 3:p + 5])[0] + 1
                    p += 5 + (1 if c >= 0xC0 else 0) + comp
                else:
                    add("chunk:invalid")
                    return f
            while (p - start) % 4:
                p += 1
            p += CHECK_SIZE.get(check, 0)
        if blocks == 0:
            add("stream:no-blocks")
        if blocks > 1:
            add("stream:several-blocks")
        # index
        p += 1
        n, p = varint(b, p)
        for _ in range(2 * n):
            _, p = varint(b, p)
        while p % 4:
            p += 1
        p += 4
        p += 12   # footer
    return f


# ---------- the cases ----------
T1K = {"gen": "text", "seed": 11, "size": 1024}
T16K = {"gen": "text", "seed": 16, "size": 16 * 1024}
T48K = {"gen": "text", "seed": 12, "size": 48 * 1024}
T200K = {"gen": "text", "seed": 13, "size": 200 * 1024}
PAT = {"gen": "concat", "parts": [{"gen": "pattern", "seed": 45, "size": 6000, "period": 8, "every": 13}, {"gen": "text", "seed": 46, "size": 6000}]}


def cases():
    c = []

    def x(name, orig, params):
        c.append({"name": name, "original": orig, "params": params})

    x("empty_crc64", {"gen": "empty"}, {"preset": 6})
    x("empty_none", {"gen": "empty"}, {"preset": 0, "check": "none"})
    x("one_byte_crc32", {"gen": "fill", "size": 1, "value": 65}, {"preset": 6, "check": "crc32"})
    for p in (0, 6, 9):
        x("text1k_p%d" % p, T1K, {"preset": p})
    x("text1k_p9e", T1K, {"preset": 9, "extreme": True})
    for ck in ("none", "crc32", "crc64", "sha256"):
        x("text16k_p6_%s" % ck, T16K, {"preset": 6, "check": ck})
    x("text48k_p0", T48K, {"preset": 0, "check": "crc32"})
    x("text48k_p9e", T48K, {"preset": 9, "extreme": True, "check": "crc32"})
    x("text48k_dict4k", T48K, {"check": "crc32", "filters": [{"id": "lzma2", "dict_size": 4096}]})
    x("text48k_dict64k_fast", T48K, {"check": "crc32", "filters": [{"id": "lzma2", "dict_size": 65536, "mode": "fast", "nice_len": 8, "mf": lzma.MF_HC3}]})
    x("many_symbols_16k_p6", {"gen": "text", "seed": 21, "size": 16 * 1024, "kind": "many"}, {"preset": 6, "check": "crc32"})
    x("few_symbols_20k_p6", {"gen": "text", "seed": 23, "size": 20 * 1024, "kind": "few"}, {"preset": 6, "check": "crc32"})
    x("random_12k_p6", {"gen": "random", "seed": 31, "size": 12 * 1024}, {"preset": 6, "check": "crc32"})
    x("zeros_300k_p6", {"gen": "fill", "size": 300 * 1024, "value": 0}, {"preset": 6, "check": "crc32"})
    x("byte_x_200k_p0", {"gen": "fill", "size": 200 * 1024, "value": 120}, {"preset": 0, "check": "crc64"})
    x("pattern_p300_e1000_p6", {"gen": "pattern", "seed": 42, "size": 150000, "period": 300, "every": 1000}, {"preset": 6, "check": "crc32"})
    x("far_repeat_p6", {"gen": "far", "seed": 61, "chunk": 20000, "gap": {"gen": "fill", "size": 700000, "value": 0}}, {"preset": 6, "check": "crc32"})
    for lc, lp, pb in ((0, 0, 0), (0, 2, 0), (4, 0, 4), (1, 3, 2), (3, 1, 1), (2, 2, 4), (0, 4, 3), (3, 0, 0)):
        x("lc%d_lp%d_pb%d" % (lc, lp, pb), PAT, {"check": "crc32", "filters": [{"id": "lzma2", "preset": 6, "lc": lc, "lp": lp, "pb": pb, "dict_size": 1 << 16}]})
    x("zeros_5m_p6", {"gen": "fill", "size": 5 * 1024 * 1024, "value": 0}, {"preset": 6, "check": "crc32"})
    x("pattern_2500k_p6", {"gen": "pattern", "seed": 47, "size": 2500000, "period": 300, "every": 1000}, {"preset": 6, "check": "crc64"})
    x("lc0_lp4_pb4_text16k", T16K, {"check": "crc32", "filters": [{"id": "lzma2", "preset": 9, "lc": 0, "lp": 4, "pb": 4}]})
    return c


# Made at test time by tests/xz_decode.js through --compress (too large to keep): multi-chunk and 2 MiB cases.
TESTTIME = [
    {"name": "text2m_p6", "original": {"gen": "text", "seed": 71, "size": 2 * 1024 * 1024}, "params": {"preset": 6, "check": "crc32"}, "timed": True},
    {"name": "text200k_p6", "original": T200K, "params": {"preset": 6, "check": "crc64"}},
    {"name": "random_140k_p6", "original": {"gen": "random", "seed": 33, "size": 140000}, "params": {"preset": 6, "check": "crc32"}},
    {"name": "text_random_text_p6", "original": {"gen": "concat", "parts": [{"gen": "text", "seed": 34, "size": 40000}, {"gen": "random", "seed": 35, "size": 150000}, {"gen": "text", "seed": 34, "size": 40000}]}, "params": {"preset": 6, "check": "crc32"}},
    {"name": "many_symbols_400k_p1", "original": {"gen": "text", "seed": 36, "size": 400000, "kind": "many"}, "params": {"preset": 1, "check": "crc32"}},
    {"name": "mixed2m_p9e", "original": {"gen": "concat", "parts": [{"gen": "text", "seed": 73, "size": 700000, "kind": "many"}, {"gen": "random", "seed": 74, "size": 300000}, {"gen": "fill", "size": 600000, "value": 0}, {"gen": "text", "seed": 75, "size": 497152}]}, "params": {"preset": 9, "extreme": True, "check": "sha256"}},
]


def dict_byte(size):
    for d in range(41):
        if ((2 | (d & 1)) << (d // 2 + 11)) >= size:
            return d
    return 40


def enc_varint(n):
    out = bytearray()
    while n >= 0x80:
        out.append((n & 0x7F) | 0x80)
        n >>= 7
    out.append(n)
    return bytes(out)


def raw_lzma2(data, **opts):
    return lzma.compress(data, format=lzma.FORMAT_RAW, filters=[dict(id=lzma.FILTER_LZMA2, **opts)])


def chunks(raw):
    """The chunks of a raw LZMA2 stream, as byte strings, without its end byte."""
    out, p = [], 0
    while raw[p] != 0:
        c = raw[p]
        if c in (1, 2):
            n = 3 + struct.unpack(">H", raw[p + 1:p + 3])[0] + 1
        else:
            n = 5 + (1 if c >= 0xC0 else 0) + struct.unpack(">H", raw[p + 3:p + 5])[0] + 1
        out.append(raw[p:p + n])
        p += n
    return out


def assemble_xz(blocks, check="crc32", sizes=False):
    """An xz stream made by hand from blocks [(raw LZMA2 bytes, the original, dict size)]: several blocks in one
    stream, and block headers that carry their sizes, which Python's lzma does not write."""
    ck = {"none": 0, "crc32": 1, "sha256": 10}[check]
    flags = bytes([0, ck])
    out = bytearray(b"\xfd7zXZ\x00" + flags + struct.pack("<I", zlib.crc32(flags)))
    records = []
    for raw, orig, dsize in blocks:
        h = bytearray([0, 0xC0 if sizes else 0x00])
        if sizes:
            h += enc_varint(len(raw)) + enc_varint(len(orig))
        h += b"\x21\x01" + bytes([dict_byte(dsize)])
        while (len(h) + 4) % 4:
            h.append(0)
        h[0] = (len(h) + 4) // 4 - 1
        h += struct.pack("<I", zlib.crc32(bytes(h)))
        out += h + raw + b"\0" * ((-len(raw)) % 4)
        cv = b"" if ck == 0 else struct.pack("<I", zlib.crc32(orig)) if ck == 1 else hashlib.sha256(orig).digest()
        out += cv
        records.append((len(h) + len(raw) + len(cv), len(orig)))
    idx = bytearray(b"\0" + enc_varint(len(records)))
    for u, n in records:
        idx += enc_varint(u) + enc_varint(n)
    while len(idx) % 4:
        idx.append(0)
    idx += struct.pack("<I", zlib.crc32(bytes(idx)))
    out += idx
    back = struct.pack("<I", len(idx) // 4 - 1) + flags
    out += struct.pack("<I", zlib.crc32(back)) + back + b"YZ"
    return bytes(out)


def stream_parts(b):
    """(block start, index start) of a one-block stream at the start of b."""
    backward = struct.unpack("<I", b[-8:-4])[0]
    index_size = (backward + 1) * 4
    return 12, len(b) - 12 - index_size


def build(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    for f in os.listdir(out_dir):
        if f.endswith(".xz"):
            os.unlink(os.path.join(out_dir, f))
    man = {"made": "python3 tools/make_codec_fixtures.py (Python %s, liblzma %s)" % (sys.version.split()[0], getattr(lzma, "__version__", "")),
           "note": "original: a generator spec for make() in tools/make_codec_fixtures.js; sha256 and length are the original's. expect ok: decodes to the original byte for byte. expect refuse: decode must throw an Error whose message matches `words` (a case-insensitive regular expression).",
           "cases": [], "testTime": [], "covered": {}}
    made = {}

    def write(name, b):
        with open(os.path.join(out_dir, name + ".xz"), "wb") as fh:
            fh.write(b)

    def ok(name, comp, orig, spec, params):
        if lzma.decompress(comp) != orig:
            raise SystemExit(name + ": the reference does not give the original back")
        write(name, comp)
        man["cases"].append({"name": name, "file": name + ".xz", "expect": "ok", "original": spec, "length": len(orig), "sha256": sha256(orig), "params": params, "compressed": len(comp), "features": inspect_xz(comp)})

    for c in cases():
        orig = make(c["original"])
        comp = compress(orig, c["params"])
        made[c["name"]] = (comp, orig, c["original"])
        ok(c["name"], comp, orig, c["original"], c["params"])

    a, ao, aspec = made["text1k_p6"]
    t, to, tspec = made["one_byte_crc32"]

    # made by hand from raw LZMA2: several blocks in a stream, block headers with sizes, and LZMA2 chunks of every
    # kind spliced from separate raw streams (a chunk that resets state and gives new properties, one that resets
    # state only, an uncompressed chunk that keeps the dictionary). Each is decoded by liblzma before it is kept.
    def hand(name, b, spec, note):
        orig = make(spec)
        ok(name, b, orig, spec, {"note": note})

    A, B, C = {"gen": "text", "seed": 91, "size": 3000}, {"gen": "text", "seed": 92, "size": 3000, "kind": "few"}, {"gen": "text", "seed": 93, "size": 2000}
    D, E = {"gen": "random", "seed": 94, "size": 1500}, {"gen": "pattern", "seed": 95, "size": 2500, "period": 8, "every": 13}
    ca = chunks(raw_lzma2(make(A), preset=6))
    cb = chunks(raw_lzma2(make(B), preset=6, lc=0, lp=2, pb=0))
    cc = chunks(raw_lzma2(make(C), preset=6, lc=0, lp=2, pb=0))
    cd = chunks(raw_lzma2(make(D), preset=6))
    ce = chunks(raw_lzma2(make(E), preset=6, lc=0, lp=2, pb=0))
    assert [len(x) for x in (ca, cb, cc, cd, ce)] == [1, 1, 1, 1, 1] and cd[0][0] == 1 and ca[0][0] >= 0xE0
    def ctl(ch, c):
        return bytes([(ch[0] & 0x1F) | c]) + ch[1:] if c >= 0x80 else bytes([c]) + ch[1:]
    def drop_props(ch):   # a chunk that keeps the properties has no properties byte
        return ch[:5] + ch[6:]
    spliced = ca[0] + ctl(cb[0], 0xC0) + drop_props(ctl(cc[0], 0xA0)) + ctl(cd[0], 0x02) + drop_props(ctl(ce[0], 0xA0)) + b"\0"
    allspec = {"gen": "concat", "parts": [A, B, C, D, E]}
    hand("lzma2_chunk_kinds", assemble_xz([(spliced, make(allspec), 1 << 16)], "crc32"), allspec,
         "one block whose LZMA2 chunks are: dict+state+props reset (0xE0), state+props reset with new lc/lp/pb (0xC0), state reset (0xA0), uncompressed keeping the dictionary (0x02), state reset (0xA0)")
    hand("lzma2_chunk_kinds_sizes_sha256", assemble_xz([(spliced, make(allspec), 1 << 16)], "sha256", sizes=True), allspec,
         "the same chunks, the block header carrying both sizes, check SHA-256")
    blk = [(raw_lzma2(make(s), preset=p), make(s), 1 << 20) for s, p in ((T1K, 6), (D, 6), ({"gen": "empty"}, 0), (C, 0))]
    bspec = {"gen": "concat", "parts": [T1K, D, {"gen": "empty"}, C]}
    hand("several_blocks", assemble_xz(blk, "crc32"), bspec, "four blocks in one stream (text1k, 1500 random bytes, an empty block, 2000 bytes of text), each with its own dictionary reset")
    hand("several_blocks_sizes_none", assemble_xz(blk, "none", sizes=True), bspec, "the same four blocks with sizes in their headers and no check")
    e, eo, espec = made["empty_none"]
    r, ro, rspec = made["random_12k_p6"]

    def joined(name, parts, origs, spec, note):
        comp = b"".join(parts)
        orig = b"".join(origs)
        # lzma.decompress reads streams one after another but not stream padding: check each stream alone
        write(name, comp)
        man["cases"].append({"name": name, "file": name + ".xz", "expect": "ok", "original": spec, "length": len(orig), "sha256": sha256(orig), "params": {"note": note}, "compressed": len(comp), "features": inspect_xz(comp)})

    joined("two_streams", [a, r], [ao, ro], {"gen": "concat", "parts": [aspec, rspec]}, "text1k_p6 then random_12k_p6, no padding")
    joined("two_streams_pad4", [a, b"\0" * 4, t], [ao, to], {"gen": "concat", "parts": [aspec, tspec]}, "text1k_p6, 4 bytes of stream padding, one_byte_crc32")
    joined("three_streams_pad8_end_pad4", [t, b"\0" * 8, e, a, b"\0" * 4], [to, eo, ao], {"gen": "concat", "parts": [tspec, espec, aspec]}, "one_byte_crc32, 8 bytes of padding, empty_none, text1k_p6, then 4 bytes of padding at the end")

    def refuse(name, b, what, words, note, ref_takes=False):
        try:
            lzma.decompress(b)
            took = True
        except (lzma.LZMAError, EOFError):
            took = False
        if took != ref_takes:
            raise SystemExit(name + ": the reference " + ("took" if took else "refused") + " it")
        write(name, b)
        man["cases"].append({"name": name, "file": name + ".xz", "expect": "refuse", "what": what, "words": words, "note": note, "compressed": len(b)})

    FILTER = "filter|bcj|x86|delta|not supported|unsupported"
    TRUNC = "truncat|ends|end of|too short|incomplete|unexpected end|cut"
    x86 = compress(make(T1K), {"check": "crc32", "filters": [{"id": "x86"}, {"id": "lzma2", "preset": 6}]})
    assert lzma.decompress(x86) == make(T1K)
    refuse("filter_bcj_x86", x86, "a filter other than LZMA2 alone", FILTER, "text1k with the BCJ x86 filter before LZMA2", True)
    delta = compress(make(T1K), {"check": "crc32", "filters": [{"id": "delta", "dist": 4}, {"id": "lzma2", "preset": 6}]})
    assert lzma.decompress(delta) == make(T1K)
    refuse("filter_delta", delta, "a filter other than LZMA2 alone", FILTER, "text1k with the delta filter (distance 4) before LZMA2", True)
    c16 = made["text16k_p6_crc32"][0]
    bad = bytearray(c16)
    bad[8] ^= 0x01
    refuse("stream_header_crc_wrong", bytes(bad), "stream header CRC32 wrong", "crc|header|check|corrupt", "text16k_p6_crc32 with one bit of the stream header's CRC32 changed")
    bad = bytearray(c16)
    bad[12 + 1] ^= 0x00
    hs = (bad[12] + 1) * 4
    bad[12 + hs - 1] ^= 0x10
    refuse("block_header_crc_wrong", bytes(bad), "block header CRC32 wrong", "crc|header|check|corrupt", "text16k_p6_crc32 with one bit of the block header's CRC32 changed")
    bstart, istart = stream_parts(c16)
    bad = bytearray(c16)
    bad[istart - 2] ^= 0x40   # inside the 4-byte CRC32 of the data, just before the index
    try:
        lzma.decompress(bytes(bad))
        raise SystemExit("the reference took a wrong data check")
    except lzma.LZMAError:
        pass
    refuse("data_crc32_wrong", bytes(bad), "the data's CRC32 is wrong", "crc|check|corrupt|mismatch", "text16k_p6_crc32 with one bit of the block's CRC32 check field changed")
    bad = bytearray(c16)
    mid = bstart + (istart - bstart) // 2
    bad[mid] ^= 0x01   # inside the compressed data: the decoded bytes differ, the CRC32 catches it (or LZMA does)
    refuse("data_changed_crc32", bytes(bad), "data changed: the CRC32 or the decoder says so", "crc|check|corrupt|mismatch|invalid|bad|wrong|truncat|ends|end of", "text16k_p6_crc32 with one bit changed in the middle of the compressed data")
    refuse("truncated_half", c16[:len(c16) // 2], "truncated", TRUNC, "text16k_p6_crc32 cut in half (inside the LZMA2 data)")
    refuse("truncated_in_header", c16[:9], "truncated", TRUNC, "text16k_p6_crc32 cut inside the stream header")
    refuse("truncated_no_footer", c16[:-12], "truncated", TRUNC, "text16k_p6_crc32 without its stream footer")
    refuse("truncated_in_index", c16[:istart + 2], "truncated", TRUNC, "text16k_p6_crc32 cut inside its index")
    bad = bytearray(c16)
    bad[0] = 0xFC
    refuse("bad_magic", bytes(bad), "not an xz stream", "magic|not (an )?xz|format", "text16k_p6_crc32 with its first byte changed")
    refuse("bad_magic_text", b"this is plain text and not an xz stream at all\n", "not an xz stream", "magic|not (an )?xz|format", "plain text")
    refuse("padding_not_multiple_of_4", a + b"\0" * 3, "stream padding that is not a multiple of four bytes", "padding|multiple|truncat|ends|end of|magic|not (an )?xz|format", "text1k_p6 followed by 3 zero bytes")
    bad = bytearray(c16)
    bad[7] = 0x05   # check type 5: reserved in the format, a decoder that does not know it cannot find the block's end
    struct.pack_into("<I", bad, 8, zlib.crc32(bytes(bad[6:8])))
    refuse("unsupported_check_type", bytes(bad), "a check type the format reserves", "check|unsupported|not supported|reserved|unknown", "text16k_p6_crc32 with the check type set to 5 (reserved) and the header CRC32 made right")

    for c in TESTTIME:
        orig = make(c["original"])
        man["testTime"].append({"name": c["name"], "original": c["original"], "length": len(orig), "sha256": sha256(orig), "params": c["params"], "timed": bool(c.get("timed"))})
    for c in man["cases"]:
        for k in c.get("features", {}):
            man["covered"][k] = man["covered"].get(k, 0) + 1
    want = ["check:none", "check:crc32", "check:crc64", "check:sha256", "stream-padding", "stream:no-blocks", "chunk:uncompressed-dict-reset", "chunk:uncompressed-no-reset", "chunk:lzma-reset-none", "chunk:lzma-reset-state", "chunk:lzma-reset-state+props", "chunk:lzma-reset-dict+state+props", "filters:lzma2", "stream:several-blocks", "block:compressed-size", "block:uncompressed-size"]
    man["notCovered"] = [k for k in want if k not in man["covered"]]
    with open(os.path.join(out_dir, "manifest.json"), "w") as fh:
        fh.write(manifest_text(man))
    return man


def manifest_text(man):
    out = ["{"]
    for k, v in man.items():
        if not isinstance(v, list) or k == "notCovered":
            out.append(" %s: %s," % (json.dumps(k), json.dumps(v)))
    for i, k in enumerate(("cases", "testTime")):
        out.append(" %s: [" % json.dumps(k))
        for j, c in enumerate(man[k]):
            out.append("  " + json.dumps(c) + ("," if j < len(man[k]) - 1 else ""))
        out.append(" ]" + ("," if i == 0 else ""))
    out.append("}")
    return "\n".join(out) + "\n"


def compress_batch(inp, outp):
    with open(inp) as fh:
        items = json.load(fh)
    for it in items:
        data = base64.b64decode(it["data"])
        comp = compress(data, it["params"])
        if lzma.decompress(comp) != data:
            raise SystemExit(it["name"] + ": the reference does not give the original back")
        it["xz"] = base64.b64encode(comp).decode("ascii")
        it["features"] = inspect_xz(comp)
        del it["data"]
    with open(outp, "w") as fh:
        json.dump(items, fh)


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--compress":
        compress_batch(sys.argv[2], sys.argv[3])
        sys.exit(0)
    d = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "tests", "fixtures", "xz")
    m = build(d)
    total = sum(os.path.getsize(os.path.join(d, f)) for f in os.listdir(d))
    print("%d fixtures (%d to decode, %d to refuse), %d made at test time; %d bytes in %s" % (len(m["cases"]), sum(1 for c in m["cases"] if c["expect"] == "ok"), sum(1 for c in m["cases"] if c["expect"] == "refuse"), len(m["testTime"]), total, d))
    print("covered: " + " ".join(sorted(m["covered"])))
    print("NOT covered: " + (" ".join(m["notCovered"]) or "nothing"))
