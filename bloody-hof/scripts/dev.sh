#!/bin/sh
# Rebuilds and restarts the server whenever a source file changes. PORT defaults to 9150.
set -eu
cd "$(dirname "$0")/.."
export OUT="${OUT:-dist/dev}" PORT="${PORT:-9150}"
export WEB_ROOT="$OUT/web"
pid=
trap '[ -z "$pid" ] || kill "$pid" 2>/dev/null; exit 0' INT TERM
stamp() { find packages web workspace.blood package.lock -type f -exec stat -f '%m %N' {} + 2>/dev/null || find packages web workspace.blood package.lock -type f -printf '%T@ %p\n'; }
seen=
while :; do
  now=$(stamp | sort | cksum)
  if [ "$now" != "$seen" ]; then
    seen=$now
    if scripts/build.sh --dev; then
      if [ -n "$pid" ]; then kill "$pid" 2>/dev/null || :; wait "$pid" 2>/dev/null || :; fi
      "$OUT/server" & pid=$!
    else
      echo "build failed; still running the last good server" >&2
    fi
  fi
  sleep 0.5
done
