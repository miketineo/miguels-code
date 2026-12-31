# Sourced by build.sh and dev.sh. Every value can be overridden from the environment.
BLOOD="${BLOOD:-blood}"
if [ "$(uname)" = Darwin ]; then
  export BLOOD_CC="${BLOOD_CC:-/opt/homebrew/opt/llvm/bin/clang}"
  export BLOOD_WASM_LD="${BLOOD_WASM_LD:-/opt/homebrew/bin/wasm-ld}"
fi
