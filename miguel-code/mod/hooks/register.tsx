import type { EngineInterface, Register } from 'claude-code'

import { bear } from './bear'
import { BEAR_PNG } from './bear-png'
import { NAME, rename } from './rename'

/** Ghostty and kitty draw real pictures; elsewhere the block bear is drawn. */
const canDrawImages = async ($: EngineInterface): Promise<boolean> => {
  const [program, term, tmux] = await Promise.all([
    $.env.get('TERM_PROGRAM'),
    $.env.get('TERM'),
    $.env.get('TMUX'),
  ])

  return !tmux && (program === 'ghostty' || term === 'xterm-kitty')
}

export const register: Register = on => {
  on('ui.render', { component: 'Welcome' }, async ($, e) => {
    const { Box, Image, Text } = $.ui.resolve(e)
    const { version, model, plan, cwd, agent } = e.props
    const details = [model, rename(plan)].filter(Boolean).join(' · ')
    const place = [agent && `@${agent}`, cwd].filter(Boolean).join(' · ')

    return (
      <Box flexDirection="row" alignItems="center" columnGap={2}>
        {(await canDrawImages($)) ? (
          <Image source={{ png: BEAR_PNG }} columns={12} rows={6} alt=" " />
        ) : (
          <Box flexDirection="column" flexShrink={0}>
            {bear.map(row => (
              <Text>
                {row.map(({ char, ...colors }) => (
                  <Text {...colors}>{char}</Text>
                ))}
              </Text>
            ))}
          </Box>
        )}
        <Box flexDirection="column">
          <Text wrap="truncate-end">
            <Text bold>{NAME}</Text> <Text dimColor>v{version}</Text>
          </Text>
          <Text dimColor wrap="truncate-end">
            {details}
          </Text>
          <Text dimColor wrap="truncate-end">
            {place}
          </Text>
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'InfoNotice' }, ($, e, next) =>
    next({ ...e, props: { ...e.props, text: rename(e.props.text) } }),
  )

  on('ui.render', { component: 'PromptHint' }, ($, e, next) => {
    const hint = rename(e.props.hint)

    // A rewritten hint replaces the engine's live line, so only when needed.
    return hint === e.props.hint
      ? next(e)
      : next({ ...e, props: { ...e.props, hint } })
  })

  on('ui.render', { component: 'Spinner' }, ($, e, next) => {
    const { message } = e.props

    return message === null
      ? next(e)
      : next({ ...e, props: { ...e.props, message: rename(message) } })
  })
}
