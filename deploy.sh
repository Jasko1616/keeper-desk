#!/bin/sh
# Setzt eine neue Build-Kennung (für den Hinweis „Neue Version – bitte neu laden“), committet und pusht.
set -e
cd "$(dirname "$0")"
B=$(date +%Y%m%d%H%M%S)
sed -i "s/window.KD_BUILD=\"[^\"]*\"/window.KD_BUILD=\"$B\"/" index.html
printf '{"build":"%s"}\n' "$B" > version.json
git add -A
git commit -qm "${1:-Update} ($B)"
git -c push.negotiate=true push -q origin HEAD
echo "deployed $B"
