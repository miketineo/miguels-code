import assert from 'node:assert/strict'
import { test } from 'node:test'
import { openPage, startServer } from './harness.mjs'

test('the game boots, moves and draws', async (t) => {
  const server = await startServer()
  t.after(() => server.stop())
  const { browser, page, errors } = await openPage(server.url)
  t.after(() => browser.close())
  await page.waitForFunction(() => globalThis.hof?.frames > 30, null, { timeout: 10_000 })
  const hof = await page.evaluate(() => globalThis.hof)
  assert.ok(hof.instances > 0, 'something is drawn')
  assert.equal(hof.glError, 0)
  assert.notEqual(hof.pos[2], 6, 'the player moved')
  assert.deepEqual(errors, [])
})
