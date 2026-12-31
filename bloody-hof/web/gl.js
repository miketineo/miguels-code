// WebGL2 host. Blood builds every buffer and shader; this file only uploads and draws them.
const MAX_INSTANCES = 4096, MAX_VERTS = 8192, MESHES = 4, ATLAS = [16, 16], SHADOW = 1024

export function createRenderer(canvas, wasm) {
  const { e } = wasm
  const gl = canvas.getContext('webgl2', { antialias: true })
  if (!gl) throw new Error('This browser has no WebGL2')
  const mesh = wasm.alloc(MAX_VERTS * 24), meshRanges = wasm.alloc(MESHES * 8), ranges = wasm.alloc(MESHES * 8)
  const cam = wasm.alloc(128), inst = wasm.alloc(MAX_INSTANCES * 80), px = wasm.alloc(ATLAS[0] * ATLAS[1] * 4), txt = wasm.alloc(32768)

  const source = (i) => new TextDecoder().decode(wasm.u8(txt, e.hof_gfx_shader(i, txt, 32768)).slice()).trimStart()
  const program = (vs, fs) => {
    const p = gl.createProgram()
    for (const [type, i] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, source(i))
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`shader ${i}: ${gl.getShaderInfoLog(s)}`)
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
    return { p, u: (name) => gl.getUniformLocation(p, name) }
  }
  const scene = program(0, 1), shadow = program(2, 3)

  const verts = e.hof_gfx_meshes(mesh, MAX_VERTS * 6, meshRanges, MESHES * 2)
  const meshAt = [...wasm.u32(meshRanges, MESHES * 2)]
  const vbo = gl.createBuffer(), ibo = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
  gl.bufferData(gl.ARRAY_BUFFER, wasm.f32(mesh, verts * 6), gl.STATIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, ibo)
  gl.bufferData(gl.ARRAY_BUFFER, MAX_INSTANCES * 80, gl.DYNAMIC_DRAW)

  // WebGL2 has no base instance, so each batch points the attributes at its first instance.
  const bind = (first) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
    for (const [loc, at] of [[0, 0], [1, 12]]) {
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, at)
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, ibo)
    for (const [loc, n, at] of [[2, 3, 0], [3, 3, 12], [4, 3, 24], [5, 3, 36], [6, 4, 48], [7, 4, 64]]) {
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 80, first * 80 + at)
      gl.vertexAttribDivisor(loc, 1)
    }
  }
  const drawAll = (r) => {
    for (let m = 0; m < MESHES; m++) {
      if (!r[m * 2 + 1]) continue
      bind(r[m * 2])
      gl.drawArraysInstanced(gl.TRIANGLES, meshAt[m * 2], meshAt[m * 2 + 1], r[m * 2 + 1])
    }
  }

  e.hof_gfx_atlas(px, ATLAS[0] * ATLAS[1] * 4)
  const atlas = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, atlas)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, ...ATLAS, 0, gl.RGBA, gl.UNSIGNED_BYTE, wasm.u8(px, ATLAS[0] * ATLAS[1] * 4))
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  const depth = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, depth)
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE)
  const target = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, target)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0)
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.CULL_FACE)

  return {
    gl,
    /** Draws the scene the last `hof_frame` built. Returns the instance count. */
    draw(game, seconds) {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
      const n = e.hof_gfx_frame(game, seconds, w / h, inst, MAX_INSTANCES * 20, ranges, MESHES * 2, cam, 32)
      gl.bindBuffer(gl.ARRAY_BUFFER, ibo)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, wasm.f32(inst, n * 20))
      const r = [...wasm.u32(ranges, MESHES * 2)], view = wasm.f32(cam, 16), sun = wasm.f32(cam + 64, 16)

      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, target)
      gl.viewport(0, 0, SHADOW, SHADOW)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.useProgram(shadow.p)
      gl.uniformMatrix4fv(shadow.u('u_sun'), false, sun)
      drawAll(r)

      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, w, h)
      gl.clearColor(11 / 255, 14 / 255, 26 / 255, 1)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.useProgram(scene.p)
      gl.uniformMatrix4fv(scene.u('u_vp'), false, view)
      gl.uniformMatrix4fv(scene.u('u_sun'), false, sun)
      gl.uniform4f(scene.u('u_fire'), -9.4, 0.9, 0, 1.2)
      gl.uniform1i(scene.u('u_atlas'), 0)
      gl.uniform1i(scene.u('u_shadow'), 1)
      gl.bindTexture(gl.TEXTURE_2D, depth)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, atlas)
      drawAll(r)
      return n
    },
  }
}
