import h, sys, re, json, collections, math, os
N = int(sys.argv[1]) if len(sys.argv) > 1 else 2000
script = sys.argv[2] if len(sys.argv) > 2 else "new.sh"
A = "ABCDEFGHJKMNPQRSTVWXYZ23456789"
root = h.make_root(script)
codes = []; bad = []
for i in range(N):
    shell = "dash" if i % 4 else "bash"
    r = h.run(root, ["share"], {"FAKE_MODE": "die", "NO_BROWSER": "1"}, shell=shell)
    m = re.findall(r"Join code for phones and tablets: (\S+) \(a new one each time Lantern starts with share\)", r["out"])
    s = r["server"] or {}
    kc = s.get("keycontent", "")
    code = kc[:-1] if kc.endswith("\n") else None
    ok = (len(m) == 1 and code and len(code) == 8 and all(c in A for c in code) and m[0] == code[:4] + "-" + code[4:]
          and s.get("keymode") == "0o600" and not r["left"] and r["out"].count(code[:4]) == 1 if code else False)
    if not ok:
        bad.append({"i": i, "shell": shell, "m": m, "kc": kc, "left": r["left"], "mode": s.get("keymode")})
    if code:
        codes.append(code)
print("runs", N, "bad", len(bad), bad[:3])
# chi-square per position, 29 df; 0.999 quantile ~ 58.3, 0.001 quantile ~ 11.0
worst = []
for p in range(8):
    c = collections.Counter(x[p] for x in codes)
    exp = len(codes) / 30.0
    chi = sum((c.get(a, 0) - exp) ** 2 / exp for a in A)
    worst.append(round(chi, 1))
print("chi2 per position (29 df; 99.9% bounds 11.0..58.3):", worst)
allc = collections.Counter("".join(codes))
exp = len(codes) * 8 / 30.0
print("chi2 all positions:", round(sum((allc.get(a, 0) - exp) ** 2 / exp for a in A), 1))
dups = len(codes) - len(set(codes))
print("codes", len(codes), "repeats", dups, "expected repeats ~", round(len(codes) ** 2 / 2 / 30 ** 8, 6))
# consecutive equality and pairwise adjacency of characters (lag-1 serial)
pairs = collections.Counter((x[p], x[p + 1]) for x in codes for p in range(7))
expp = len(codes) * 7 / 900.0
print("chi2 adjacent pairs (899 df; mean 899, sd ~42):", round(sum((pairs.get((a, b), 0) - expp) ** 2 / expp for a in A for b in A), 1))
json.dump(codes, open(os.path.join(h.HERE, "codes_%s.json" % os.path.basename(script)), "w"))
