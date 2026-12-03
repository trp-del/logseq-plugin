#!/bin/sh
# Starts real Logseq 2.0.3 headless in the cloud container, with a debugging port: sh tools/virtual/start.sh [port]
# Downloads the AppImage once (about 180 MB, from Logseq's own release; LOGSEQ_VERSION names another), unpacks it (no FUSE here)
# into a folder of that version and runs it under Xvfb. It opens a
# graph of its own (Demo, in ~/logseq/graphs). Then: node tools/ontology-graph.js --port 9333 (the ontology), node tools/virtual/real-seed.js
# --port 9333 (the test page), node tools/virtual/real.js --port 9333 (the checks).
set -eu
PORT=${1:-9333}; VERSION=${LOGSEQ_VERSION:-2.0.3}; DIR=${LOGSEQ_APP:-$HOME/logseq-app}/$VERSION; mkdir -p "$DIR" "$HOME/lq-run/profile"
[ -f "$DIR/Logseq.AppImage" ] || curl -fL -o "$DIR/Logseq.AppImage" "https://github.com/logseq/logseq/releases/download/$VERSION/Logseq-linux-x86_64-$VERSION.AppImage"
[ -d "$DIR/squashfs-root" ] || (cd "$DIR" && chmod +x Logseq.AppImage && ./Logseq.AppImage --appimage-extract >/dev/null)
xvfb-run -a -s "-screen 0 1400x900x24" "$DIR/squashfs-root/logseq" --no-sandbox --disable-gpu --remote-debugging-port="$PORT" \
  --user-data-dir="$HOME/lq-run/profile" --force-color-profile=srgb >"$HOME/lq-run/log.txt" 2>&1
