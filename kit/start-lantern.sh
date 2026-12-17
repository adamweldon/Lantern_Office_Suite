#!/bin/sh
# start-lantern.sh -- Lantern with its AI on a Linux or Mac computer (laptop / USB kit).
# Starts llama-server with the best model that fits this computer's memory,
# serves Lantern from the same address, and opens the browser.
#   ./start-lantern.sh          this computer only
#   ./start-lantern.sh share    also phones on the same Wi-Fi or hotspot (1.24.58: the AI
#                               answers 2 at once, 4 with the 35B and 36000 MB or more,
#                               LANTERN_SHARE_SLOTS=1..8 to choose; /metrics on, /slots off;
#                               the computer kept awake; the page is told the address)
#   ./start-lantern.sh gpu      use the graphics card (Linux; Macs always do)
#   ./start-lantern.sh 9b       use a particular model from models/ (35b 9b 4b 2b 0.8b)
#   ./start-lantern.sh nodownload   do not offer a bigger model
#   ./start-lantern.sh novision     do not load the model's vision part (it
#                                   is loaded when models/ has it: the AI can
#                                   then look at the drawings it makes)
#   MODEL=/path/x.gguf ./start-lantern.sh   use a particular model file
#   ./start-lantern.sh auto     look at this computer (lantern-engine.sh assess)
#                               and start what it says (on a Mac and on Linux:
#                               the kit's AI server)
#   ./start-lantern.sh builtin  the built-in engine: stops the kit's own AI
#                               server, starts the library (left running) and
#                               opens Lantern_Office_Suite.html as a file; no
#                               AI server is started
#   ./start-lantern.sh server   the kit's AI server (the same as no word)
# When this computer could run a better model than the kit has (and there is
# internet and room on the drive), it asks once and downloads it in the
# background while Lantern starts; the next start uses it.
# Folder layout (USB stick or this repository):
#   site/  engine/linux/ or engine/mac/  models/*.gguf  start-lantern.sh
# "Start Lantern (Linux).desktop" runs this from Lantern's own window
# (kit/lantern-kit.py) with LANTERN_UI=1: it follows along by @@ lines on
# stderr (MODEL, URL, PHONE, FAIL, ENGINE) and answers setup-kit's questions on stdin.
set -u
unset CDPATH   # a cd below never goes to another folder of that name (nor prints its path)
ui() { if [ -n "${LANTERN_UI:-}" ]; then printf '@@%s\n' "$*" >&2; fi; return 0; }
DIR="$(cd "$(dirname "$0")" && pwd)"
# Lantern itself: the Lantern folder's site/ (beside kit/, what Lantern.zip
# updates) first, else kit/site for a kit on its own.
SITE="$DIR/../site"; [ -f "$SITE/index.html" ] || SITE="$DIR/site"
[ -d "$SITE" ] && SITE=$(cd "$SITE" && pwd)
MODELS="$DIR/models"; [ -d "$MODELS" ] || MODELS="$DIR/../models"
LIBRARY="$DIR/library"; [ -d "$LIBRARY" ] || LIBRARY="$DIR/../library"
LIBRARY_PORT="${LIBRARY_PORT:-8081}"
PORT="${PORT:-8080}"
HOST=127.0.0.1; GPU=""; AUTO=1; FORCE=""; VISION=1; ENGINE=""; OWN=""; SHARE=""
for a in "$@"; do
  # the engine words in any letter case (BUILTIN, Server, Auto); the last one given wins
  case "$(printf '%s' "$a" | tr 'A-Z' 'a-z')" in
    auto) ENGINE=auto; continue ;;
    builtin) ENGINE=builtin; continue ;;
    server) ENGINE=server; continue ;;
  esac
  case "$a" in
    share) HOST=0.0.0.0; OWN=1; SHARE=1 ;;
    gpu) GPU=1 ;;
    nodownload) AUTO="" ;;
    novision) VISION="" ;;
    35b|35B) FORCE=35B-A3B; OWN=1 ;;
    9b|9B) FORCE=9B; OWN=1 ;;
    4b|4B) FORCE=4B; OWN=1 ;;
    2b|2B) FORCE=2B; OWN=1 ;;
    0.8b|0.8B) FORCE=0.8B; OWN=1 ;;
  esac
done
[ "${LANTERN_AUTO_DOWNLOAD:-}" = 0 ] && AUTO=""
[ -n "${MODEL:-}" ] && AUTO=""
[ -n "$FORCE" ] && AUTO=""

case "$(uname -s)" in
  Darwin) OS=mac;   MEM=$(( $(sysctl -n hw.memsize) / 1048576 )) ;;
  *)      OS=linux; MEM=$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo) ;;
esac
[ -n "${LANTERN_MEM_MB:-}" ] && MEM=$LANTERN_MEM_MB   # pretend, for testing
# This computer's engine folder: engine/linux-<cpu> when setup made one (a stick
# shared by computers with different CPUs), else engine/<os>.
ENG="$DIR/engine/$OS"
if [ "$OS" = linux ]; then
  A="$DIR/engine/linux-$(uname -m)"
  if [ -e "$A/llama-server" ] || [ -e "$A/kiwix/kiwix-serve" ]; then ENG="$A"; fi
fi
# Which engine (ONE_STARTER_SPEC.md sections 1, 6, 7, 8). No word: the server, as always.
[ -n "${MODEL:-}" ] && OWN=1
if [ "$ENGINE" = auto ] && [ -n "$OWN" ]; then
  # auto gives way to a person's own words: share, a model word or MODEL mean the kit's AI server
  ENGINE=server
  echo "You asked for share, a particular model or MODEL, which the kit's AI server gives, so Lantern starts the kit's AI server."
elif [ "$ENGINE" = auto ]; then
  ENGINE=server
  if [ -f "$DIR/lantern-engine.sh" ]; then
    EOUT=$(sh "$DIR/lantern-engine.sh" assess "$MODELS" 2>/dev/null) || EOUT=""
    EWHY=$(printf '%s\n' "$EOUT" | sed -n 's/^WHY=//p' | head -n 1)
    case "$(printf '%s\n' "$EOUT" | sed -n 's/^ENGINE=//p' | head -n 1)" in builtin) ENGINE=builtin ;; esac
    [ -n "$EWHY" ] && echo "$EWHY"
  else
    echo "lantern-engine.sh is not in the kit, so Lantern starts the kit's AI server."
  fi
fi
[ -n "$ENGINE" ] || ENGINE=server
# --- The built-in engine: one engine at a time, so the kit's own AI server is stopped first; the library is
# started and left running when this script ends; Lantern opens as a file. No AI server is started here.
if [ "$ENGINE" = builtin ]; then
  ui "ENGINE builtin"
  # The same look as the server path's (1.24.30) check below (tests/port_check.py runs that one on its own, so it
  # keeps its own copy): something at the address? the desktop Lantern there is asked to stop.
  port_busy() {
    if command -v curl >/dev/null 2>&1; then curl --noproxy "*" -s -o /dev/null --connect-timeout 1 -m 2 "http://127.0.0.1:$1/"; PB=$?; [ "$PB" -ne 7 ]; return $?; fi
    if command -v python3 >/dev/null 2>&1; then python3 -c "import socket,sys; s=socket.socket(); s.settimeout(0.5); sys.exit(0 if s.connect_ex(('127.0.0.1', int(sys.argv[1]))) == 0 else 1)" "$1"; return $?; fi
    return 1
  }
  # the desktop Lantern on $PORT is asked to stop (only it: it answers /lantern-setup/status with "starter")
  desktop_stop() {
    if curl --noproxy "*" -s -m 3 "http://127.0.0.1:$PORT/lantern-setup/status" 2>/dev/null | grep -q '"starter"'; then
      for k in 1 2 3; do
        port_busy "$PORT" || break
        curl --noproxy "*" -s -m 3 -X POST -H 'Content-Type: application/json' -d '{}' "http://127.0.0.1:$PORT/lantern-setup/stop" > /dev/null 2>&1
        for i in $(seq 1 40); do port_busy "$PORT" || break; sleep 0.25; done
      done
      port_busy "$PORT" || echo "The desktop Lantern was running at http://127.0.0.1:$PORT/ and has been asked to stop (its downloads carry on when it is next opened)."
    fi
  }
  LFOLDER=$(cd "$DIR/.." && pwd)
  PAGE="$LFOLDER/Lantern_Office_Suite.html"
  if [ ! -f "$PAGE" ]; then
    echo "Lantern_Office_Suite.html is not in the Lantern folder ($LFOLDER), so the built-in engine cannot be opened."
    echo "Extract Lantern.zip into this folder again, or start the kit's AI server: ./start-lantern.sh server"
    ui "FAIL nopage"; exit 1
  fi
  # the library listens on this computer only, whatever share says: the page that uses it is here
  HOST=127.0.0.1
  STOPPED=0; LEFT=0
  if [ -f "$DIR/lantern-engine.sh" ]; then
    SOUT=$(sh "$DIR/lantern-engine.sh" stop "$DIR/engine" 2>/dev/null) || SOUT=""
    STOPPED=$(printf '%s\n' "$SOUT" | sed -n 's/^STOPPED=//p' | head -n 1)
    LEFT=$(printf '%s\n' "$SOUT" | sed -n 's/^LEFT=//p' | head -n 1)
  else
    echo "lantern-engine.sh is not in the kit, so the kit's AI server, if one is running, could not be stopped by this script: close its window by hand so the built-in engine has the memory to itself."
  fi
  case "$STOPPED" in ''|*[!0-9]*) STOPPED=0 ;; esac
  case "$LEFT" in ''|*[!0-9]*) LEFT=0 ;; esac
  [ "$STOPPED" -gt 0 ] && echo "The kit's AI server was running and has been stopped, so only the built-in engine uses the memory."
  [ "$LEFT" -gt 0 ] && echo "An AI server of the kit could not be stopped (it may belong to another user): close it by hand so the built-in engine has the memory to itself."
  if [ -z "${LANTERN_UI:-}" ] && command -v curl >/dev/null 2>&1 && port_busy "$PORT"; then desktop_stop; fi
  LIBQ=""
  if ls "$LIBRARY"/*.zim >/dev/null 2>&1; then
    # a library a server window of the kit started may take a moment to end with it
    if [ "$STOPPED" -gt 0 ]; then k=0; while [ $k -lt 20 ] && port_busy "$LIBRARY_PORT"; do sleep 0.25; k=$((k + 1)); done; fi
    KIWIX="$ENG/kiwix/kiwix-serve"; [ -x "$KIWIX" ] || KIWIX="$(command -v kiwix-serve 2>/dev/null || true)"
    if port_busy "$LIBRARY_PORT"; then
      echo "Library: already running at http://127.0.0.1:$LIBRARY_PORT/"; LIBQ="&library=local"
    elif [ -n "$KIWIX" ] && [ -x "$KIWIX" ]; then
      # left running after this script ends (nohup: also when its window is closed)
      if command -v nohup >/dev/null 2>&1; then
        nohup "$KIWIX" --port "$LIBRARY_PORT" --address "$HOST" -z "$LIBRARY"/*.zim > /dev/null 2>&1 &
      else
        "$KIWIX" --port "$LIBRARY_PORT" --address "$HOST" -z "$LIBRARY"/*.zim > /dev/null 2>&1 &
      fi
      KPID=$!
      k=0
      while [ $k -lt 40 ]; do
        port_busy "$LIBRARY_PORT" && break
        kill -0 "$KPID" 2>/dev/null || break
        sleep 0.25; k=$((k + 1))
      done
      if kill -0 "$KPID" 2>/dev/null; then
        LIBQ="&library=local"
        echo "Library: $(cd "$LIBRARY" && ls *.zim | tr '\n' ' ')(http://127.0.0.1:$LIBRARY_PORT/, left running; to stop it: kill $KPID)"
      else
        echo "The library reader (kiwix-serve) stopped at once, so Lantern opens without the offline library."
      fi
    else
      echo "Library files found, but not kiwix-serve: run ./setup-kit.sh library"
    fi
  fi
  # file:// address of the page: % space # ? and backslash written as %xx (a folder may be named "Lantern (copy)";
  # a browser reads a backslash in a file address as a slash)
  URL="file://$(printf '%s' "$PAGE" | sed 's/%/%25/g; s/ /%20/g; s/#/%23/g; s/?/%3F/g; s/\\/%5C/g')?engine=builtin$LIBQ"
  echo "Lantern opens with the built-in engine: $URL"
  echo "(It needs Chrome or Edge with WebGPU. The AI tile's Switch engines section goes back to the kit's AI server.)"
  ui "URL $URL"
  if [ -z "${NO_BROWSER:-}" ]; then
    if [ "$OS" = mac ]; then open "$URL"; else xdg-open "$URL" >/dev/null 2>&1 || true; fi
  fi
  exit 0
fi

ui "ENGINE server"
if [ ! -f "$SITE/index.html" ]; then
  echo "Lantern itself is not in this folder (no site/index.html beside start-lantern.sh or"
  echo "next to its folder). Run ./setup-kit.sh (Install Lantern) first: it downloads it."
  ui "FAIL nosite"; exit 1
fi
BIN="$ENG/llama-server"
[ -x "$BIN" ] || BIN="$(command -v llama-server 2>/dev/null || true)"
if [ -z "$BIN" ] || [ ! -x "$BIN" ]; then
  echo "llama-server not found. Run ./setup-kit.sh first (needs internet once)."; ui "FAIL noengine"; exit 1
fi

# A bigger model for this computer? (asks once; downloads in the background)
if [ -n "$AUTO" ] && [ -x "$DIR/setup-kit.sh" ]; then "$DIR/setup-kit.sh" offer || true; fi

# Largest model this computer's memory runs well.
pick() { for p in "$@"; do f=$(ls "$MODELS"/*"$p"*.gguf 2>/dev/null | grep -v -i mmproj | head -n 1); [ -n "$f" ] && { echo "$f"; return 0; }; done; return 1; }
M=""
if [ -n "${MODEL:-}" ]; then M="$MODEL"
elif [ -n "$FORCE" ] && M=$(pick "$FORCE"); then :
else
  [ -n "$FORCE" ] && echo "No $FORCE model in $MODELS, so using the best one there instead."
  M=""
fi
if [ -n "$M" ]; then :
elif [ "$MEM" -ge 28000 ]; then M=$(pick 35B-A3B 9B 4B 2B 0.8B "")
elif [ "$MEM" -ge 15000 ]; then M=$(pick 9B 4B 2B 0.8B 35B-A3B "")
elif [ "$MEM" -ge 7000 ]; then M=$(pick 4B 2B 0.8B 9B 35B-A3B "")
elif [ "$MEM" -ge 5000 ]; then M=$(pick 2B 0.8B 4B 9B 35B-A3B "")
else M=$(pick 0.8B 2B 4B 9B 35B-A3B "")
fi
if [ -z "${M:-}" ] || [ ! -f "$M" ]; then
  echo "No model in $MODELS. Run ./setup-kit.sh, or copy a .gguf file there."; ui "FAIL nomodel"; exit 1
fi
# Lantern Watch (kit/lantern-watch.py): is there room in FREE memory for this
# model right now, not just in total? If not, it asks (zenity, or a Mac dialog)
# or takes a smaller model and says why. It also gives the engine a gentler
# priority. Without python3 or the watcher, nothing changes.
LW="$DIR/lantern-watch.py"; LWPY=""; LWARGS=""
if [ -f "$LW" ]; then
  LWPY=$(command -v python3 2>/dev/null || true)
  # a Mac without its developer tools has only a python3 stub that pops up an installer
  if [ "$OS" = mac ] && [ "$LWPY" = /usr/bin/python3 ] && ! xcode-select -p >/dev/null 2>&1; then LWPY=""; fi
fi
if [ -n "$LWPY" ]; then
  LWF=""; if [ -n "$FORCE" ] || [ -n "${MODEL:-}" ]; then LWF="--forced"; fi
  LWV=""; [ -z "$VISION" ] && LWV="--no-vision"
  # shellcheck disable=SC2086
  LWOUT=$("$LWPY" "$LW" plan --model "$M" --models "$MODELS" $LWF $LWV) || LWOUT=""
  LWPICK=$(printf '%s\n' "$LWOUT" | sed -n 's/^PICK=//p' | head -n 1)
  LWARGS=$(printf '%s\n' "$LWOUT" | sed -n 's/^ARGS=//p' | head -n 1)
  if printf '%s\n' "$LWOUT" | grep -q '^STOP=1'; then
    echo "Stopped so other programs can be closed first. Start Lantern again when ready."
    ui "FAIL memory"; exit 0
  fi
  if [ -n "$LWPICK" ] && [ -f "$MODELS/$LWPICK" ]; then M="$MODELS/$LWPICK"; fi
fi

NGL="-ngl 0"
if [ "$OS" = mac ] || [ -n "$GPU" ]; then NGL=""; fi
# The model's vision part (mmproj-<model>-F16.gguf, from setup-kit), so the
# AI can look at pictures -- the drawings Lantern makes for it to check.
MMPROJ=""
if [ -n "$VISION" ]; then
  MB=$(basename "$M")
  for v in "$MODELS"/mmproj-*.gguf; do
    [ -f "$v" ] || continue
    base=$(basename "$v" .gguf | sed 's/^mmproj-//; s/-BF16$//; s/-F16$//; s/-F32$//')
    case "$MB" in "$base"-*) MMPROJ="$v" ;; esac
  done
fi
echo "Lantern: $(basename "$M") on $OS with ${MEM} MB memory"
ui "MODEL $(basename "$M")"
VER=$(grep -o 'version: "[0-9][0-9.]*"' "$SITE/index.html" 2>/dev/null | head -1 | cut -d'"' -f2)
echo "Lantern ${VER:-?} files: $SITE"
echo "  (to update: extract a newer Lantern.zip over the Lantern folder and replace the files)"
if [ -f "$DIR/site/index.html" ] && [ "$SITE" != "$DIR/site" ]; then echo "  (kit/site is a second copy and is not used; it can be deleted)"; fi
[ -n "$MMPROJ" ] && echo "Vision: $(basename "$MMPROJ") (the AI can look at the pictures it makes)"
# (1.24.30) Another Lantern at this address? Adam's laptop, 2026-11-20: the desktop Lantern (the one-link starter)
# was still running at 127.0.0.1:8080 when Start Lantern was started from a USB stick. The desktop Lantern is asked to
# stop (its downloads carry on when it is next opened); another program, the next free address. Not when the desktop
# Lantern itself starts the AI behind it (LANTERN_UI). Never through a proxy: the address is this computer's own.
port_busy() {
  if command -v curl >/dev/null 2>&1; then curl --noproxy "*" -s -o /dev/null --connect-timeout 1 -m 2 "http://127.0.0.1:$1/"; PB=$?; [ "$PB" -ne 7 ]; return $?; fi
  if command -v python3 >/dev/null 2>&1; then python3 -c "import socket,sys; s=socket.socket(); s.settimeout(0.5); sys.exit(0 if s.connect_ex(('127.0.0.1', int(sys.argv[1]))) == 0 else 1)" "$1"; return $?; fi
  return 1
}
if [ -z "${LANTERN_UI:-}" ] && command -v curl >/dev/null 2>&1 && port_busy "$PORT"; then
  if curl --noproxy "*" -s -m 3 "http://127.0.0.1:$PORT/lantern-setup/status" 2>/dev/null | grep -q '"starter"'; then
    for k in 1 2 3; do
      port_busy "$PORT" || break
      curl --noproxy "*" -s -m 3 -X POST -H 'Content-Type: application/json' -d '{}' "http://127.0.0.1:$PORT/lantern-setup/stop" > /dev/null 2>&1
      for i in $(seq 1 40); do port_busy "$PORT" || break; sleep 0.25; done
    done
    port_busy "$PORT" || echo "The desktop Lantern was running at http://127.0.0.1:$PORT/ and has been asked to stop (its downloads carry on when it is next opened)."
  fi
  if port_busy "$PORT"; then
    NEWPORT=""
    for q in 8083 8084 8085 8086 8087 8088 8089 8091 8092 8093; do port_busy "$q" || { NEWPORT=$q; break; }; done
    if [ -z "$NEWPORT" ]; then echo "Another program has http://127.0.0.1:$PORT/ and Lantern's spare addresses too. Close it, then start Lantern again."; exit 1; fi
    echo "Another program has http://127.0.0.1:$PORT/, so Lantern uses http://127.0.0.1:$NEWPORT/ instead."
    PORT=$NEWPORT
  fi
fi
# (1.24.60) share: the join code, made before anything says the AI is shared: 8 of ABCDEFGHJKMNPQRSTVWXYZ23456789
# from /dev/urandom (a byte under 240, then mod 30: no letter likelier than another), new at each start; the server
# reads it from a file only its owner can read (--api-key-file, an absolute path: the script cds below), never from
# its command line (which every user of the computer can read through ps). CODE and KEYF are never exported (a
# caller's exported CODE would hand the code to every program started here); every stop that can be caught (the
# window closed, Ctrl+C, TERM, the end) removes the file.
if [ -n "$SHARE" ]; then
  unset CODE KEYF JOIN
  CODE=""; KEYF=""
  for try in 1 2 3; do
    CODE=$(od -An -tu1 -N64 /dev/urandom 2>/dev/null | awk '{ for (i = 1; i <= NF; i++) if ($i < 240 && n < 8) { c = c substr("ABCDEFGHJKMNPQRSTVWXYZ23456789", $i % 30 + 1, 1); n++ } } END { if (n == 8) print c }' 2>/dev/null)
    case "$CODE" in [A-Z2-9][A-Z2-9][A-Z2-9][A-Z2-9][A-Z2-9][A-Z2-9][A-Z2-9][A-Z2-9]) break ;; *) CODE="" ;; esac
  done
  if [ -n "$CODE" ]; then
    # (a stop by signal is then the stop it was before, the file removed first: dash runs no EXIT trap on one)
    trap 'rm -f "$KEYF"' EXIT
    for sig in HUP INT TERM; do trap 'rm -f "$KEYF"; trap - '$sig'; kill -'$sig' $$' $sig; done
    KEYF=$(umask 077; mktemp "${TMPDIR:-/tmp}/lantern-join.XXXXXX" 2>/dev/null) || KEYF=""
    case "$KEYF" in
      /*|'') ;;
      *) KD=$(pwd -P 2>/dev/null) && [ -f "$KD/$KEYF" ] && KEYF="$KD/$KEYF" || { rm -f "$KEYF"; KEYF=""; } ;;
    esac
    if [ -n "$KEYF" ] && [ -f "$KEYF" ]; then
      ( umask 077; printf '%s\n' "$CODE" > "$KEYF" ) 2>/dev/null || CODE=""
    else CODE=""; fi
  fi
  if [ -z "$CODE" ]; then
    echo "Lantern could not make a join code on this computer, so it does not share. Start Lantern again without the word share."
    exit 1
  fi
fi
echo "Open http://127.0.0.1:$PORT/ (this window must stay open; Ctrl+C stops it)"
if [ "$HOST" = 0.0.0.0 ]; then
  if [ "$OS" = mac ]; then IPS=$(ipconfig getifaddr en0 2>/dev/null; ipconfig getifaddr en1 2>/dev/null)
  else IPS=$(hostname -I 2>/dev/null); fi
  # (1.24.58) no file names in place of a *, ? or [ in an address (set -f), here and in the share loop below
  set -f
  for ip in $IPS; do echo "Phones on this network: http://$ip:$PORT/"; ui "PHONE http://$ip:$PORT/"; done
  set +f
fi
# (1.24.58) share, for several askers: the Mac's own name as a second way in; how many the AI answers at once,
# each with 8192 tokens of context (llama-server b11435: with -np given, --kv-unified is off and -c is divided
# among the slots, so -c is 8192 times the slots); the first address above that the page takes goes to it as
# share=: IPv4, four numbers 0 to 255 without a leading zero, in 10/8, 172.16/12, 192.168/16 or 169.254/16 (the
# page's own rule; a VPN's 100.x or a public address first is passed over), and only when the port is written as
# a number 1 to 65535 with no leading zero (the page refuses PORT=0 or 08080).
SHAREQ=""; NP=2; SHARECTX=16384; SHOWN=""
if [ -n "$SHARE" ]; then
  if [ "$OS" = mac ]; then
    LHN=$(scutil --get LocalHostName 2>/dev/null || true)
    case "$LHN" in ''|-*|*[!A-Za-z0-9-]*) ;; *) echo "Phones on this network, by this Mac's name: http://$LHN.local:$PORT/"; SHOWN=1 ;; esac
  fi
  SHAREIP=""; OCT='(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])'
  set -f
  for ip in $IPS; do
    SHOWN=1
    if [ -z "$SHAREIP" ] && printf '%s\n' "$ip" | grep -Eq "^(10\\.$OCT|172\\.(1[6-9]|2[0-9]|3[01])|192\\.168|169\\.254)\\.$OCT\\.$OCT\$"; then SHAREIP=$ip; fi
  done
  set +f
  echo "Join code for phones and tablets: ${CODE%????}-${CODE#????} (a new one each time Lantern starts with share)"
  case "$PORT" in
    [1-9]|[1-9][0-9]|[1-9][0-9][0-9]|[1-9][0-9][0-9][0-9]) ;;
    [1-9][0-9][0-9][0-9][0-9]) [ "$PORT" -le 65535 ] || SHAREIP="" ;;
    *) SHAREIP="" ;;
  esac
  case "$(basename "$M" | tr 'A-Z' 'a-z')" in *35b-a3b*) if [ "$MEM" -ge 36000 ] 2>/dev/null; then NP=4; fi ;; esac
  if [ -n "${LANTERN_SHARE_SLOTS:-}" ]; then
    case "$LANTERN_SHARE_SLOTS" in
      [1-8]) NP=$LANTERN_SHARE_SLOTS ;;
      *) printf '%s\n' "LANTERN_SHARE_SLOTS=$LANTERN_SHARE_SLOTS is not a whole number from 1 to 8, so Lantern uses $NP." ;;
    esac
  fi
  SHARECTX=$((8192 * NP))
  echo "Sharing: the AI answers up to $NP questions at once, each with room for 8192 tokens; more wait their turn."
  if [ -n "$SHAREIP" ]; then
    SHAREQ="&share=http://$SHAREIP:$PORT/"
    echo "Lantern's page on this computer shows http://$SHAREIP:$PORT/ as a code that phones can scan."
  elif [ -n "$SHOWN" ]; then
    echo "Lantern's page shows no code to scan for these addresses: phones use an address printed above, typed into their browser."
  fi
fi

# The offline library: kiwix-serve on port 8081 with every ZIM in library/.
# Lantern finds it there by itself (AI app > Offline library).
KIWIX="$ENG/kiwix/kiwix-serve"; [ -x "$KIWIX" ] || KIWIX="$(command -v kiwix-serve 2>/dev/null || true)"
KPID=""
if ls "$LIBRARY"/*.zim >/dev/null 2>&1; then
  if [ -n "$KIWIX" ] && [ -x "$KIWIX" ]; then
    "$KIWIX" --port "$LIBRARY_PORT" --address "$HOST" -z "$LIBRARY"/*.zim > /dev/null 2>&1 &
    KPID=$!
    # given up to 10 s to answer before the AI model starts: the model's read
    # fills the stick's queue, and a library started after it waited up to
    # 14 minutes on a slow USB port (1.17.0)
    k=0
    while [ $k -lt 40 ]; do
      # (listening is enough: a connection, not a page, which may take longer)
      if command -v python3 >/dev/null 2>&1; then python3 -c "import socket,sys; s=socket.socket(); s.settimeout(0.5); sys.exit(s.connect_ex(('127.0.0.1', int(sys.argv[1]))))" "$LIBRARY_PORT" && break
      elif command -v curl >/dev/null 2>&1; then curl -s -o /dev/null --connect-timeout 1 -m 2 "http://127.0.0.1:$LIBRARY_PORT/"; [ $? -ne 7 ] && break
      else sleep 2; break; fi
      kill -0 "$KPID" 2>/dev/null || break
      sleep 0.25; k=$((k + 1))
    done
    echo "Library: $(cd "$LIBRARY" && ls *.zim | tr '\n' ' ')(http://127.0.0.1:$LIBRARY_PORT/)"
  else
    echo "Library files found, but not kiwix-serve: run ./setup-kit.sh library"
  fi
fi

cd "$(dirname "$BIN")" || exit 1
# Engine libraries sit next to the binary.
LD_LIBRARY_PATH="$(pwd)${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"; export LD_LIBRARY_PATH
DYLD_LIBRARY_PATH="$(pwd)${DYLD_LIBRARY_PATH:+:$DYLD_LIBRARY_PATH}"; export DYLD_LIBRARY_PATH
# When the server started, for Lantern's progress bar while the model loads
T0="$(date +%s)000"
echo "The AI model is loading now. That takes a minute or two, longer from a USB"
echo "stick; Lantern's page shows a progress bar until it is ready."
echo "Keep this window open: closing it stops Lantern's AI."
# shellcheck disable=SC2086
if [ -n "$SHARE" ] && [ -n "$MMPROJ" ]; then
  # share: the count of who waits (/metrics), not each slot's details (/slots), the slots and their context
  "$BIN" -m "$M" --mmproj "$MMPROJ" --path "$SITE" --host "$HOST" --port "$PORT" --metrics --no-slots -np "$NP" -c "$SHARECTX" --api-key-file "$KEYF" $NGL $LWARGS &
elif [ -n "$SHARE" ]; then
  "$BIN" -m "$M" --path "$SITE" --host "$HOST" --port "$PORT" --metrics --no-slots -np "$NP" -c "$SHARECTX" --api-key-file "$KEYF" $NGL $LWARGS &
elif [ -n "$MMPROJ" ]; then
  "$BIN" -m "$M" --mmproj "$MMPROJ" --path "$SITE" --host "$HOST" --port "$PORT" -c 8192 $NGL $LWARGS &
else
  "$BIN" -m "$M" --path "$SITE" --host "$HOST" --port "$PORT" -c 8192 $NGL $LWARGS &
fi
PID=$!
# (1.24.58) share: the computer kept awake while the server runs, by a program that ends with it (the server
# itself is started and stopped as without share). A Mac: caffeinate -w. Linux: systemd-inhibit holding a
# loop that ends when the server does.
APID=""
if [ -n "$SHARE" ]; then
  if [ "$OS" = mac ] && command -v caffeinate >/dev/null 2>&1; then
    caffeinate -i -w "$PID" & APID=$!
  elif [ "$OS" = linux ] && command -v systemd-inhibit >/dev/null 2>&1; then
    systemd-inhibit --what=sleep:idle --who=Lantern --why="Lantern is sharing its AI" --mode=block \
      sh -c 'while kill -0 "$1" 2>/dev/null; do sleep 2; done' lantern-share "$PID" >/dev/null 2>&1 & APID=$!
  fi
fi
# Lantern Watch tells the loading screen (and this terminal) what is really
# happening while the model loads: bytes read, speed, time left, memory.
WPID=""; LWQ=""
if [ -n "$LWPY" ]; then
  "$LWPY" "$LW" watch --model "$M" --mmproj "$MMPROJ" --port "$PORT" --status-port "${LANTERN_WATCH_PORT:-8082}" --engine-pid "$PID" &
  WPID=$!; LWQ="&watch=${LANTERN_WATCH_PORT:-8082}"
fi
# On the way out, stop the servers and wait for them, so the address is free
# again at once (Lantern's window restarts on it to share with phones). share (1.24.60): the join code file removed
# first (the server read it as it started), and on HUP too, which then stops the script as before (dash runs no
# EXIT trap on an untrapped HUP).
if [ -n "$SHARE" ]; then
  trap 'rm -f "$KEYF"; kill $PID $KPID $WPID $APID 2>/dev/null; wait; rm -f "$KEYF"' INT TERM EXIT
  trap 'rm -f "$KEYF"; trap - HUP; kill -HUP $$' HUP
else trap 'kill $PID $KPID $WPID $APID 2>/dev/null; wait' INT TERM EXIT; fi
# Open Lantern as soon as the server answers (503 while the model loads):
# the page shows a progress bar and connects by itself when the model is
# ready. It is told the model's name and size and when the server started.
i=0
while [ $i -lt 60 ]; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/health" 2>/dev/null)
  if [ -n "$code" ] && [ "$code" != "000" ]; then break; fi
  kill -0 $PID 2>/dev/null || break   # the engine stopped at once: no need to wait for it
  sleep 0.5; i=$((i+1))
done
if ! kill -0 $PID 2>/dev/null; then
  wait $PID; rc=$?
  echo "The AI engine stopped (code $rc); the lines above say why. Run ./setup-kit.sh again: it checks the engine and can build one for this computer."
  ui "FAIL stopped"; exit 1
fi
MBYTES=$(ls -ln "$M" 2>/dev/null | awk '{print $5}')
VBYTES=0
[ -n "$MMPROJ" ] && VBYTES=$(ls -ln "$MMPROJ" 2>/dev/null | awk '{print $5}')
URL="http://127.0.0.1:$PORT/?kit=1&model=$(basename "$M" | sed 's/ /%20/g')&bytes=${MBYTES:-0}&vbytes=${VBYTES:-0}${LWQ}&t=$T0&engine=server"
if [ -n "$SHARE" ]; then
  URL="$URL$SHAREQ#join=$CODE"
  # said only when the program that keeps it awake is still running a moment after it started
  if [ -n "$APID" ] && sleep 1 && kill -0 "$APID" 2>/dev/null; then
    if [ "$OS" = mac ]; then echo "This Mac is kept awake while Lantern shares (caffeinate). Closing its lid can still put it to sleep: keep it open and plugged in."
    else echo "This computer is kept from sleeping while Lantern shares (systemd-inhibit). Closing a laptop's lid can still put it to sleep: keep it open and plugged in."; fi
  else
    echo "Keep this computer awake and plugged in while others use it: if it sleeps, their questions go unanswered."
  fi
fi
ui "URL $URL"
if [ -z "${NO_BROWSER:-}" ]; then
  if [ "$OS" = mac ]; then open "$URL"; else xdg-open "$URL" >/dev/null 2>&1 || true; fi
fi
wait $PID
