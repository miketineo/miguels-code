#!/bin/sh
# Usage: scripts/build.sh [--dev]   Output: ${OUT:-dist}/server and ${OUT:-dist}/web/
set -eu
cd "$(dirname "$0")/.."
. scripts/env.sh
OUT="${OUT:-dist}"
mkdir -p "$OUT/web"
"$BLOOD" build client.root ${1:-} --target wasm32-unknown-unknown --emit cdylib -o "$OUT/web/hof.wasm.tmp"
mv "$OUT/web/hof.wasm.tmp" "$OUT/web/hof.wasm"
"$BLOOD" build server.main ${1:-} -o "$OUT/server.tmp"
mv "$OUT/server.tmp" "$OUT/server"
cp -R web/. "$OUT/web/"
