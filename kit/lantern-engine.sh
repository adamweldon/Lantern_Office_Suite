#!/bin/sh
# lantern-engine.sh -- which AI engine this Mac or Linux computer should start, and
# stopping the kit's own AI server (ONE_STARTER_SPEC.md sections 6, 7 and 12).
#   sh lantern-engine.sh assess <models folder>
#       prints, one per line: ENGINE=builtin|server  GPU=<name>|none  VRAM_MB=<n>
#       FITS=<file name>|none  BROWSER=chrome|none  WHY=<one plain sentence>
#       On a Mac and on Linux ENGINE is always server: a Mac's server already
#       uses its graphics chip, and the built-in engine is chosen on these
#       computers only by a person (the AI tile's "Switch engines").
#       LANTERN_VRAM_MB=<n> pretends the graphics card has n MB (for testing).
#   sh lantern-engine.sh stop <kit engine folder>
#       prints STOPPED=<n>: stops only llama-server programs whose file lies
#       under that folder. Never by name alone: a person's own llama-server
#       elsewhere (or Ollama) keeps running. A second line LEFT=<n> only when
#       n is above 0: kit servers found and still running after TERM, a wait
#       and KILL (another user's, say). It fails closed: an empty, missing,
#       unreadable folder or /, or anything going wrong in the look, stops
#       nothing (STOPPED=0). The limit of the look: where only the command line
#       can be read (a Mac; another user's process), a process whose command
#       names the kit's path is taken for the kit's.
# Prints ASCII only. Anything it cannot read means the kit's server, as before.
LC_ALL=C; export LC_ALL

ascii() { tr -cd ' -~' ; }   # printable ASCII only, one line

# the size of a file in MB (MiB), rounded up; a link is sized by the file it points to
size_mb() {
  ls -lnL "$1" 2>/dev/null | awk 'NR == 1 { printf "%d\n", ($5 + 1048575) / 1048576 }'
}

assess() {
  models="$1"
  case "$(uname -s)" in Darwin) os=mac ;; *) os=linux ;; esac
  gpu=none; vram=0
  if [ -n "${LANTERN_VRAM_MB:-}" ]; then
    case "$LANTERN_VRAM_MB" in
      ''|*[!0-9]*) : ;;   # not a number: as if not set
      *) gpu=pretend; vram=$LANTERN_VRAM_MB ;;
    esac
  fi
  if [ "$gpu" = none ] && command -v nvidia-smi >/dev/null 2>&1; then
    # "name, memory.total" per graphics card, memory in MiB. A line whose last
    # field is not a whole number is not used; with two cards, the larger.
    if command -v timeout >/dev/null 2>&1; then
      raw=$(timeout 15 nvidia-smi --query-gpu=name,memory.total --format=csv,noheader,nounits 2>/dev/null)
    else
      raw=$(nvidia-smi --query-gpu=name,memory.total --format=csv,noheader,nounits 2>/dev/null)
    fi
    best=$(printf '%s\n' "$raw" | tr -d '\r' | awk -F',' '
      NF >= 2 {
        m = $NF; gsub(/^[ \t]+|[ \t]+$/, "", m)
        if (m !~ /^[0-9]+$/ || length(m) > 9) next
        n = $0; sub(/,[^,]*$/, "", n); gsub(/^[ \t]+|[ \t]+$/, "", n)
        if (n == "") n = "NVIDIA graphics card"
        if (m + 0 > best) { best = m + 0; name = n }
      }
      END { if (best > 0) printf "%d|%s\n", best, name }')
    if [ -n "$best" ]; then
      vram=${best%%|*}
      gpu=$(printf '%s' "${best#*|}" | ascii)
      [ -n "$gpu" ] || gpu="NVIDIA graphics card"
    fi
  fi
  # the largest chat model that fits (image readers, mmproj*, left out)
  fits=none; fitmb=0; smallest=""
  if [ -d "$models" ]; then
    for f in "$models"/*.gguf; do
      [ -f "$f" ] || continue
      b=$(basename "$f")
      case "$b" in mmproj*|MMPROJ*|Mmproj*) continue ;; esac
      # a model in parts (-00001-of-00003.gguf) is not one file to load: not a chat model here
      case "$b" in *-[0-9][0-9][0-9][0-9][0-9]-of-[0-9][0-9][0-9][0-9][0-9].gguf) continue ;; esac
      mb=$(size_mb "$f"); [ -n "$mb" ] || continue
      if [ -z "$smallest" ] || [ "$mb" -lt "$smallest" ]; then smallest=$mb; fi
      if [ "$vram" -gt 0 ] && [ "$mb" -le "$vram" ] && [ "$mb" -gt "$fitmb" ]; then fits=$b; fitmb=$mb; fi
    done
  fi
  browser=none
  if [ "$os" = mac ]; then
    for a in "/Applications/Google Chrome.app" "$HOME/Applications/Google Chrome.app" "/Applications/Chromium.app"; do
      [ -d "$a" ] && { browser=chrome; break; }
    done
  else
    for c in google-chrome google-chrome-stable chromium chromium-browser; do
      command -v "$c" >/dev/null 2>&1 && { browser=chrome; break; }
    done
  fi
  # Mac and Linux: the kit's server (ONE_STARTER_SPEC.md section 6)
  if [ "$os" = mac ]; then
    why="On a Mac the kit's AI server already uses the graphics chip, so Lantern starts the kit's AI server."
  elif [ "$gpu" = none ]; then
    why="No NVIDIA graphics card could be read here, so Lantern starts the kit's AI server, as it always has."
  elif [ "$fits" = none ]; then
    why="No model in the models folder fits the graphics card's ${vram} MB, so Lantern starts the kit's AI server."
  else
    why="On Linux Lantern starts the kit's AI server; the built-in engine could run $fits on the graphics card, and the AI tile's Switch engines section changes to it."
  fi
  echo "ENGINE=server"
  echo "GPU=$gpu"
  echo "VRAM_MB=$vram"
  echo "FITS=$(printf '%s' "$fits" | ascii)"
  echo "BROWSER=$browser"
  echo "WHY=$(printf '%s' "$why" | ascii)"
  return 0
}

# is this process still running? (a zombie is not)
running() {
  if [ -r "/proc/$1/stat" ]; then
    st=$(sed 's/.*) //' "/proc/$1/stat" 2>/dev/null | cut -d' ' -f1)
    case "$st" in Z|X|'') return 1 ;; esac
    return 0
  fi
  kill -0 "$1" 2>/dev/null
}

stop() {
  eng="$1"
  # fails closed: anything unexpected stops nothing
  if [ -z "$eng" ] || [ ! -d "$eng" ] || [ ! -r "$eng" ] || [ ! -x "$eng" ]; then echo "STOPPED=0"; return 0; fi
  # CDPATH never changes where it looks (cd would go elsewhere and print the path)
  unset CDPATH
  # a relative folder is made ./<folder>: cd never reads "-" as the last folder, nor looks it up in CDPATH
  case "$eng" in /*) ;; *) eng="./$eng" ;; esac
  logical=$(CDPATH= cd -- "$eng" >/dev/null 2>&1 && pwd) || logical=""
  physical=$(CDPATH= cd -P -- "$eng" >/dev/null 2>&1 && pwd -P) || physical=""
  nl='
'
  for d in "$logical" "$physical"; do
    case "$d" in ''|/|*"$nl"*) echo "STOPPED=0"; return 0 ;; /*) ;; *) echo "STOPPED=0"; return 0 ;; esac
  done
  pids=""
  seen_proc=""
  if [ -d /proc/self ] && [ "$(uname -s)" != Darwin ]; then
    for p in /proc/[0-9]*; do
      pid=${p#/proc/}
      x=$(readlink "$p/exe" 2>/dev/null) || x=""
      if [ -n "$x" ]; then
        seen_proc="$seen_proc $pid "
        case "$x" in "$physical"/*|"$logical"/*) ;; *) continue ;; esac
        case "$x" in */llama-server|*/llama-server" (deleted)") pids="$pids $pid" ;; esac
      fi
    done
  fi
  # where /proc cannot be read (a Mac; another user's process): the command
  # path from ps, which must start with the kit's engine folder
  pslist=$(ps -A -o pid= -o args= 2>/dev/null) || pslist=""
  me=$$
  # shellcheck disable=SC2034
  while IFS= read -r line; do
    line=$(printf '%s' "$line" | sed 's/^[ \t]*//')
    pid=${line%%[ 	]*}; args=${line#"$pid"}; args=$(printf '%s' "$args" | sed 's/^[ \t]*//')
    case "$pid" in ''|*[!0-9]*) continue ;; esac
    [ "$pid" = "$me" ] && continue
    case "$seen_proc" in *" $pid "*) continue ;; esac   # /proc already said
    case " $pids " in *" $pid "*) continue ;; esac
    rest=""
    case "$args" in
      "$logical"/*) rest=${args#"$logical"/} ;;
      "$physical"/*) rest=${args#"$physical"/} ;;
      *) continue ;;
    esac
    first=${rest%% *}   # the folders under engine/ have no spaces (linux, mac, linux-x86_64)
    case "$first" in llama-server|*/llama-server) pids="$pids $pid" ;; esac
  done <<EOF
$pslist
EOF
  for pid in $pids; do
    kill "$pid" 2>/dev/null
  done
  # wait up to 5 s for them to end (so the memory is free), then insist
  for pid in $pids; do
    i=0
    while [ $i -lt 20 ] && running "$pid"; do sleep 0.25; i=$((i + 1)); done
    if running "$pid"; then
      kill -9 "$pid" 2>/dev/null
      i=0
      while [ $i -lt 8 ] && running "$pid"; do sleep 0.25; i=$((i + 1)); done
    fi
  done
  # stopped: found and ended; left: found and still running (said only when there are some)
  n=0; left=0
  for pid in $pids; do
    if running "$pid"; then left=$((left + 1)); else n=$((n + 1)); fi
  done
  echo "STOPPED=$n"
  [ "$left" -gt 0 ] && echo "LEFT=$left"
  return 0
}

case "${1:-}" in
  assess) assess "${2:-}" ;;
  stop) stop "${2:-}" ;;
  *) echo "usage: sh lantern-engine.sh assess <models folder> | stop <kit engine folder>" >&2; exit 2 ;;
esac
