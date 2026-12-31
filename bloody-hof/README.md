# bloody-hof

A from-scratch rewrite of [House of Farts](https://github.com/TheAudacityIO/house-of-farts),
the 8-player foam-blaster FPS, in [Blood](https://blood-lang.org/).

**Status:** scouting. There is no playable code yet.

## Direction

- **Server:** Blood, native. Static files and WebSocket on one port.
- **Client:** Blood compiled to WebAssembly, drawn with WebGL2. JavaScript is
  only a thin host for browser APIs. No Three.js.
- **Shared:** one Blood package with the game rules, used by both.

## Components

| Component | Covers |
|---|---|
| backend | HTTP, WebSocket, room ticks, wire protocol |
| matchmaking | public rooms, room codes, teams, round lifecycle |
| game-rules | guns, damage, melee, bots, arenas |
| frontend-render | WebGL2 scene, characters, effects |
| frontend-client | input, movement, netcode, menus, HUD, audio |
| build-test | workspace, builds, unit and browser tests |

Not in the first version: ads, accounts, live deployment.

Blood is early pre-alpha, and its own docs say not to use its cryptography or
TLS in production. Developed against Blood 0.0.28.
