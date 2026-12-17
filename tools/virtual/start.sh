#!/bin/sh
# Starts real Logseq 2.0.4 headless in the cloud container, with a debugging port: sh tools/virtual/start.sh [port]
# Downloads the AppImage once (about 180 MB, from Logseq's own release; LOGSEQ_VERSION names another), unpacks it (no FUSE here)
# into a folder of that version and runs it under Xvfb. It opens a
# graph of its own (Demo, in ~/logseq/graphs). Then: node tools/ontology-graph.js --port 9333 (the ontology), node tools/virtual/real-seed.js
# --port 9333 (the test page), node tools/virtual/real.js --port 9333 (the checks).
# LOGSEQ_GPU=swiftshader: a graphics chip made in software (WebGPU, no half-size numbers), to try the writing model's way on
# a graphics chip (ground/writer.js); slow, for whether it works, not how fast.
set -eu
GPU="--disable-gpu"; [ "${LOGSEQ_GPU:-}" = swiftshader ] && GPU="--enable-unsafe-webgpu --use-webgpu-adapter=swiftshader"
PORT=${1:-9333}; VERSION=${LOGSEQ_VERSION:-2.0.4}; DIR=${LOGSEQ_APP:-$HOME/logseq-app}/$VERSION; mkdir -p "$DIR" "$HOME/lq-run/profile"
[ -f "$DIR/Logseq.AppImage" ] || curl -fL -o "$DIR/Logseq.AppImage" "https://github.com/logseq/logseq/releases/download/$VERSION/Logseq-linux-x86_64-$VERSION.AppImage"
[ -d "$DIR/squashfs-root" ] || (cd "$DIR" && chmod +x Logseq.AppImage && ./Logseq.AppImage --appimage-extract >/dev/null)
# Logseq 2.0.4 stops before its window opens without libsecret (the debugging port answers, with no page: the seed scripts then
# say "Cannot read properties of undefined (reading 'evaluate')"); a new cloud container does not have it.
ldconfig -p | grep -q "libsecret-1.so.0" || apt-get install -y libsecret-1-0 >/dev/null 2>&1 || { apt-get update >/dev/null 2>&1; apt-get install -y libsecret-1-0 >/dev/null; }
xvfb-run -a -s "-screen 0 1400x900x24" "$DIR/squashfs-root/logseq" --no-sandbox $GPU --remote-debugging-port="$PORT" \
  --user-data-dir="$HOME/lq-run/profile" --force-color-profile=srgb >"$HOME/lq-run/log.txt" 2>&1
