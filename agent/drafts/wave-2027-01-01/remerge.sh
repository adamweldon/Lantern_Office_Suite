#!/bin/sh
# Make or refresh the merged scratch build: repo's files, every order's owned modules on the stubbed base, site and
# bundle rebuilt, and records.patch (the waiting test records) applied. Safe to run again. Do not run while a suite runs.
set -eu
M=$(cd "$(dirname "$0")" && pwd)
R=/home/claude/lantern_office_suite
S=$M/repo
mkdir -p "$S"
(cd "$R" && git ls-files -z -co --exclude-standard | python3 -I -c '
import os,sys
for p in sys.stdin.buffer.read().split(b"\0"):
    if p and not p.startswith((b".foreman/", b"_session/", b"node_modules")) and p != b"node_modules" and os.path.isfile(p):
        sys.stdout.buffer.write(p + b"\0")
' | tar --null -T - -cf -) | tar -xf - -C "$S"
[ -e "$S/node_modules" ] || ln -s "$R/node_modules" "$S/node_modules"
python3 -I "$M/merge.py" "$R" "$S/src/lantern.inner.html"
cd "$S"
python3 tools/build_site.py
node tools/bundle.js encode Lantern_Office_Suite.html src/lantern.inner.html Lantern_Office_Suite.html
if [ -s "$M/records.patch" ]; then
  # a file the patch creates is left from the run before: take it away (scratch copy only) unless the repository has it
  awk '$1=="+++" {p=$2; sub(/^b\//,"",p); print p}' "$M/records.patch" | while read -r f; do [ -e "$R/$f" ] || rm -f "$S/$f"; done
  if patch -p1 -R -f --dry-run -s < "$M/records.patch" >/dev/null 2>&1; then echo "records.patch: already in"
  else patch -p1 -N -f < "$M/records.patch"; fi
fi
