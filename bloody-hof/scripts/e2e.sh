#!/bin/sh
# Builds, then runs the browser tests against the fresh build.
set -eu
cd "$(dirname "$0")/.."
scripts/build.sh
cd e2e
[ -d node_modules ] || npm ci
npm test
