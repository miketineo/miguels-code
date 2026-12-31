#!/bin/sh
# The gate to run before every commit.
set -eu
cd "$(dirname "$0")/.."
. scripts/env.sh
"$BLOOD" check
"$BLOOD" test
scripts/build.sh
