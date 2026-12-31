// Loads the game module and gives typed access to its memory.
export async function loadGame(url = '/hof.wasm') {
  const { instance } = await WebAssembly.instantiateStreaming(fetch(url), {})
  const e = instance.exports
  return {
    e,
    alloc(bytes) {
      const p = e.blood_alloc(bytes, 16) >>> 0
      if (!p) throw new Error('out of memory')
      return p
    },
    // Memory can grow in any call, so take a fresh view each time instead of keeping one.
    f32: (p, n) => new Float32Array(e.memory.buffer, p, n),
    f64: (p, n) => new Float64Array(e.memory.buffer, p, n),
    u32: (p, n) => new Uint32Array(e.memory.buffer, p, n),
    u8: (p, n) => new Uint8Array(e.memory.buffer, p, n),
  }
}
