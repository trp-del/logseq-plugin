#!/bin/sh
# sh wait-release.sh <version>   after the push to main: waits (three minutes at most) until GitHub's latest release is v<version>.
# Say a version is released only after this prints "released: v<version>".
for i in 1 2 3 4 5 6 7 8 9; do
  t=$(gh api repos/trp-del/logseq-plugin/releases/latest --jq .tag_name 2>/dev/null)
  [ "$t" = "v$1" ] && break
  timeout 20 tail -f /dev/null
done
[ "$t" = "v$1" ] && echo "released: $t" || { echo "NOT released yet: the latest is $t"; exit 1; }
