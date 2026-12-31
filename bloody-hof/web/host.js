import { createRenderer } from './gl.js'
import { loadGame } from './wasm.js'

const wasm = await loadGame()
const { e } = wasm
const game = e.hof_new(0, 6, 0)
const out = wasm.alloc(8 * 16)
const renderer = createRenderer(document.getElementById('view'), wasm)
// Read-only state for the browser tests.
const hof = (globalThis.hof = { frames: 0, instances: 0, pos: [0, 0, 0], glError: 0 })
let last = performance.now()
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05)
  last = now
  e.hof_frame(game, 1, 0, 0, 0, 0, 0, dt, out, 16)
  hof.pos = [...wasm.f64(out, 3)]
  hof.instances = renderer.draw(game, now / 1000)
  hof.glError ||= renderer.gl.getError()
  hof.frames++
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
