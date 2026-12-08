#!/bin/sh
# Start Lantern (Mac) -- double-click: starts Lantern's AI and opens Lantern.
# Keep this window open while you use Lantern; closing it stops the AI.
# "auto": the kit looks at this Mac and starts the best engine it can run.
cd "$(dirname "$0")/kit" || exit 1
LANTERN_POPUP="${LANTERN_POPUP:-osascript}" exec sh ./start-lantern.sh auto "$@"
