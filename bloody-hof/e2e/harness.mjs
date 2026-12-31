import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, process.env.OUT ?? 'dist')

async function freePort() {
  const s = createServer().listen(0, '127.0.0.1')
  await once(s, 'listening')
  const { port } = s.address()
  s.close()
  return port
}

/** Starts the real server on a free port. */
export async function startServer(env = {}) {
  const port = await freePort()
  const child = spawn(resolve(out, 'server'), [], {
    env: { ...process.env, PORT: String(port), WEB_ROOT: resolve(out, 'web'), ...env }, stdio: 'inherit',
  })
  const url = `http://127.0.0.1:${port}`
  for (let i = 0; ; i++) {
    if (child.exitCode !== null) throw new Error(`server exited with ${child.exitCode}`)
    if (await fetch(`${url}/health`).then((r) => r.ok, () => false)) break
    if (i === 100) { child.kill('SIGKILL'); throw new Error('server never became healthy') }
    await new Promise((r) => setTimeout(r, 50))
  }
  return { url, async stop() { const gone = once(child, 'exit'); child.kill('SIGTERM'); await gone } }
}

/** Opens a page that records every console error and page error in `errors`. */
export async function openPage(url) {
  const browser = await chromium.launch({
    channel: process.env.CHROME_PATH ? undefined : 'chrome', executablePath: process.env.CHROME_PATH, headless: true,
  })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error' && !m.location().url.endsWith('/favicon.ico')) errors.push(m.text()) })
  await page.goto(url)
  return { browser, page, errors }
}
