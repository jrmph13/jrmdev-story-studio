#!/usr/bin/env bash
# Gumawa ng Remotion project sa ./video mula sa templates
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"
# brand lock: hihinto kapag binago ang badge, mga logo, lisensya, o ang lock sa SKILL.md
node "$HERE/templates/brand-check.mjs" --skill "$HERE"
mkdir -p video
cp -r "$HERE/templates/." video/   # laging bagong code (hindi ginagalaw ang iyong story.json)
cd video
mkdir -p public out
# badge at mga logo: naka-embed na sa code (src/brand.ts), kaya walang badge.png na kinokopya
node brand-check.mjs
# music: kinokopya ni Claude ang tamang mood file (hal. assets/music/sad/panaginip.mp3) sa public/music.mp3
npm install --no-audit --no-fund
bash "$HERE/scripts/make_sfx.sh" public/sfx >/dev/null 2>&1 || true
echo "Ready: ilagay ang story.json, timeline.json, voice.mp3 sa video/public/"
