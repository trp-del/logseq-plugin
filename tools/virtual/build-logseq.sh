#!/bin/sh
# Builds real Logseq (the DB version, from source) in a cloud container, to run the plugin in it: sh tools/virtual/build-logseq.sh
# Needs Java, Node and network to maven, clojars, npm and GitHub. Long (tens of minutes); the result stays in $LOGSEQ_SRC
# (default ~/logseq/logseq). Each step is skipped when already done, so it can be run again after a failure.
set -eu
SRC=${LOGSEQ_SRC:-$HOME/logseq/logseq}; BIN=$HOME/.local/bin; mkdir -p "$BIN"; export PATH="$BIN:$PATH"
[ -d "$SRC/.git" ] || { mkdir -p "$(dirname "$SRC")"; GIT_LFS_SKIP_SMUDGE=1 git clone -q --depth 1 https://github.com/logseq/logseq "$SRC"; }
# Clojure's own installer (download.clojure.org), into the home folder
command -v clojure >/dev/null || { curl -fsSL https://download.clojure.org/install/linux-install-1.12.0.1530.sh -o /tmp/clj.sh && sh /tmp/clj.sh --prefix "$HOME/.local/clojure" && ln -sf "$HOME/.local/clojure/bin/clojure" "$BIN/clojure"; }
command -v pnpm >/dev/null || npm i -g pnpm >/dev/null
cd "$SRC"
[ -d node_modules ] || pnpm install --frozen-lockfile
[ -f static/js/main.js ] || { pnpm run gulp:build && clojure -M:cljs release app db-worker db-worker-node electron && pnpm run webpack-app-build; }
echo "built: $SRC"
