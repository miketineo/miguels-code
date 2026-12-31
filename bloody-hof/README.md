# bloody-hof

A from-scratch rewrite of [House of Farts](https://github.com/TheAudacityIO/house-of-farts),
the 8-player foam-blaster FPS, in [Blood](https://blood-lang.org/).

**Status:** in progress. The server serves the wasm client and it draws a scene;
matches are not playable yet.

## Direction

- **Server:** Blood, native. Static files and WebSocket on one port.
- **Client:** Blood compiled to WebAssembly, drawn with WebGL2. JavaScript is
  only a thin host for browser APIs. No Three.js.
- **Shared:** `sim`, the whole game server without sockets. The server uses it
  online and the browser runs it for offline play.

## Run

Needs Blood 0.0.28 on `PATH` (or `BLOOD=/path/to/blood`) and, on macOS,
`brew install llvm lld` for the wasm build.

```sh
scripts/build.sh && dist/server     # http://localhost:8787
scripts/check.sh                    # checks, tests, both builds
scripts/e2e.sh                      # browser tests, needs Google Chrome
```

`CONTRACT.md` describes the packages and how they fit together.

Not in the first version: ads, accounts, live deployment.

Blood is early pre-alpha, and its own docs say not to use its cryptography or
TLS in production. Developed against Blood 0.0.28.
