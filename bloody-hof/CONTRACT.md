# Contract between components

Read this before changing anything under `bloody-hof/`.

## Shape

```
browser                                   server process
  web/*.js  (DOM, WebGL2, audio, socket)    server  (HTTP, WebSocket, metrics)
  client    (wasm, no imports)                |
   |  \__ gfx (Scene -> buffers)              |
   |______________ sim ______________________|     messages in, messages out
                 /  |   \
      matchmaking  rules  protocol
```

- `sim` is the whole game server without sockets. The server wraps it in
  WebSockets. The client runs it locally for Couch Foam, so online and offline
  use the same messages and the same client code.
- `rules`, `matchmaking`, `protocol`, `sim`, `gfx` and `client` are pure: no clock,
  network, files or randomness of their own. Time and seeds are arguments.
- JavaScript never decides a game rule. It passes input in and applies ops.

## Ownership

Edit only your own paths. To change something you do not own, ask the supervisor.

| Component | Paths |
|---|---|
| rules | `packages/rules/` |
| sim | `packages/sim/`, `packages/matchmaking/`, `packages/protocol/` |
| server | `packages/server/`, `scripts/`, `e2e/`, `Dockerfile` |
| gfx | `packages/gfx/`, `packages/client/gfx_abi.blood`, `web/gl.js` |
| client-game | `packages/client/`: `root`, `world`, `move`, `interp`, `net`, `darts`, `melee`, `offline` and their tests; `web/host.js`, `web/wasm.js` |
| client-ui | `packages/client/`: `menu`, `hud`, `ops`, `synth`, `handle` and their tests; `web/index.html`, `web/style.css`, `web/ui.js`, `web/audio.js`, `web/input.js` |
| supervisor | `workspace.blood`, every `package.blood`, `package.lock`, `CONTRACT.md`, `README.md`, `packages/client/ui_types.blood` |

`packages/gfx/scene.blood` is shared by gfx (owner) and client-game. Adding a field
with a default is fine; tell the supervisor before removing or renaming one.

## Units and ids

- `sim` and `matchmaking` take `u64` milliseconds from a monotonic clock. `rules`
  takes `f64` seconds. `sim` converts.
- Metres; +Y up; forward is `(-sin yaw, -cos yaw)`. A player's `pos` is at the feet.
- Player ids are even `u64` inside, `"p<id>"` on the wire. Bots are odd, `"bot-<id>"`.
- Costumes are indexes into the roster in `rules`; the wire uses the roster id.
- Arenas are indexes into `rules.ARENA_IDS`; the wire uses the id.

## Rules that differ from the original on purpose

1. A room never holds more players than its size, also when joining after a round.
2. The code of a full room is refused; it does not open a second room.
3. The 30 s empty-room timer starts when the last human leaves.
4. Blowing yourself up with THE FOOTBALL never wins a round.
5. Hits count only while the round is live.
6. The server limits fire rate per gun, with slack for latency.
7. A shot is one `fire` message per trigger pull, not one per dart.
8. Numbers that are not finite are refused wherever a client can send them.

## Working together

- Everyone shares one checkout. Save only files that parse: a syntax error in one
  package stops builds of the others. In the loop, run
  `$BLOOD check packages/<yours>` and `$BLOOD test packages/<yours>`.
- If another package is broken for a moment, wait and retry; do not fix it.
- Build with your own output folder: `OUT=dist/<component> scripts/build.sh`.
- Commit small steps, only your paths: `git add <paths>` then
  `git commit -m "bloody-hof: ..." -- <paths>`. Retry if `index.lock` exists. Never
  use `git add -A`, stash, reset, or switch branches. Never push.
- Names and handles come from strangers: put them in the page with `textContent` only.
- No placeholder code. If something is left out, say so in the report.
