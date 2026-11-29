#!/bin/sh
# Starts real Logseq 2.0.2 headless in the cloud container, with a debugging port: sh tools/virtual/start.sh [port]
# Downloads the AppImage once (168 MB, from Logseq's own release), unpacks it (no FUSE here) and runs it under Xvfb. It opens a
# graph of its own (Demo, in ~/logseq/graphs). Then: node tools/ontology-graph.js --port 9333 (the ontology), node tools/virtual/real-seed.js
# --port 9333 (the test page), node tools/virtual/real.js --port 9333 (the checks).
set -eu
PORT=${1:-9333}; DIR=${LOGSEQ_APP:-$HOME/logseq-app}; mkdir -p "$DIR" "$HOME/lq-run/profile"
[ -f "$DIR/Logseq.AppImage" ] || curl -fL -o "$DIR/Logseq.AppImage" https://github.com/logseq/logseq/releases/download/2.0.2/Logseq-linux-x86_64-2.0.2.AppImage
[ -d "$DIR/squashfs-root" ] || (cd "$DIR" && chmod +x Logseq.AppImage && ./Logseq.AppImage --appimage-extract >/dev/null)
xvfb-run -a -s "-screen 0 1400x900x24" "$DIR/squashfs-root/logseq" --no-sandbox --disable-gpu --remote-debugging-port="$PORT" \
  --user-data-dir="$HOME/lq-run/profile" --force-color-profile=srgb >"$HOME/lq-run/log.txt" 2>&1
