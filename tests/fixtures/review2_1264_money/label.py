#!/usr/bin/env python3
# label.py -- marks each invoice of invoices.json from what the replay found on the reviewed source and on 1.24.63:
#   python3 label.py invoices.json new_failed.json old_failed.json   (from tests/review2_money_1264.js --json)
# kind "guard": right today. kind "fault": wrong today (the failing checks are named in "fault_checks").
# "owed": every failing check is wrong the same way on 1.24.63 and outside tonight's goal (an amount from 1e15 up,
# shown by fmtNum's 12-digit form as before; a unit price that parseFloat reads as Infinity, printed "Infinity").
import json, re, sys
from decimal import Decimal as D
inv = json.load(open(sys.argv[1])); new = json.load(open(sys.argv[2])); old = json.load(open(sys.argv[3]))
oldk = {(x["id"], x["what"]): x["info"] for x in old}
def big(s):
    for t in re.findall(r"-?[0-9][0-9.e+]*", s):
        try:
            if abs(D(t)) >= D("1e15"): return True
        except Exception: pass
    return False
by = {}
for x in new: by.setdefault(x["id"], []).append(x)
nf = no = 0
for c in inv["cases"]:
    for k in ("owed", "fault_checks"): c.pop(k, None)
    f = by.get(c["id"])
    if not f: c["kind"] = "guard"; continue
    owed = all(oldk.get((x["id"], x["what"])) == x["info"] and (big(x["what"] + " " + x["info"]) or "Infinity" in x["info"]) for x in f)
    c["kind"] = "fault"; c["fault_checks"] = sorted(set(re.sub(r" -?[0-9][0-9.e+]*$", "", x["what"]) for x in f))
    if owed: c["owed"] = "wrong the same way on 1.24.63: an amount from 1e15 up shown in fmtNum's 12-digit form (as before, outside tonight's goal), or a price read as Infinity"; no += 1
    else: nf += 1
json.dump(inv, open(sys.argv[1], "w"), indent=0, ensure_ascii=True)
print(len(inv["cases"]), "invoices:", nf, "fault,", no, "owed,", len(inv["cases"]) - nf - no, "guard")
