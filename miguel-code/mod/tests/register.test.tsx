import { describe, expect, mock, test } from 'claude-code/testing'

import { rename } from '../hooks/rename'

const HEADER = {
  plugin: 'miguels',
  component: 'Welcome',
  requestId: 'site:welcome',
  surface: 'terminal',
  props: {
    version: '2.1.0',
    model: 'Opus',
    plan: 'Claude Max',
    cwd: '~/work',
    agent: null,
    isLive: true,
  },
} as const

describe('register', () => {
  test('the bear is a picture in Ghostty, blocks inside tmux', async ($, on) => {
    const env: Record<string, string> = { TERM_PROGRAM: 'ghostty' }
    on('env.get', ($, e) => ({ value: env[e.name] }))

    const picture = await $.ui.mount(HEADER)
    expect(await picture.find({ type: 'Image' })).toBeDefined()
    await picture.unmount()

    env.TMUX = '/tmp/tmux'
    const blocks = await $.ui.mount(HEADER)
    expect(await blocks.find({ type: 'Image' })).toBeUndefined()
    expect(await blocks.find({ type: 'Text', text: /▄██▄/ })).toBeDefined()
    await blocks.unmount()
  })

  test("the header says Miguel's and keeps the session's details", async ($, on) => {
    mock.env(on, {})
    const ui = await $.ui.mount(HEADER)

    expect(await ui.find({ type: 'Text', text: /Miguel's v2\.1\.0/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Opus · Miguel's Max/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /~\/work/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Claude/ })).toBeUndefined()
    await ui.unmount()
  })

  test('renames the product, not commands or files', () => {
    expect(rename("Claude Code, Claude and Claude's")).toBe(
      "Miguel's, Miguel's and Miguel's",
    )
    expect(rename('run claude, edit CLAUDE.md')).toBe('run claude, edit CLAUDE.md')
  })
})
