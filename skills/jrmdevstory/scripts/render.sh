#!/usr/bin/env bash
# Wrapper: pareho ng `node export.mjs` (sa loob ng video/). Usage: bash ../scripts/render.sh [final|draft]
set -e
node export.mjs "${1:-final}"
