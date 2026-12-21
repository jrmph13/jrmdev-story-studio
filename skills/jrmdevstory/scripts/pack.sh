#!/usr/bin/env bash
# Gumawa ng zip ng project para ang user ang mag-export sa sariling PC.
# Usage (mula sa folder na may video/): bash <skill>/scripts/pack.sh "<Pamagat>"
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"
TITLE="${1:-JrmDev}"
SAFE=$(echo "$TITLE" | tr -cd 'A-Za-z0-9 _-' | tr ' ' '_')
[ -z "$SAFE" ] && SAFE=JrmDev
cp "$HERE/assets/README-export.md" video/README.md
node "$HERE/templates/brand-check.mjs" --skill "$HERE"
[ -f caption.txt ] && node video/brand-check.mjs --credit caption.txt && cp caption.txt video/caption.txt
node video/brand-check.mjs
mkdir -p dist
rm -f "dist/${SAFE}.zip"
( cd video && zip -qr "../dist/${SAFE}.zip" . -x "node_modules/*" "out/*" "public/shots/*" "fast/bundle.js" ".remotion/*" )
echo "dist/${SAFE}.zip"
