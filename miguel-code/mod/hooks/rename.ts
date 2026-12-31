export const NAME = "Miguel's"

/**
 * "Claude Code", "Claude" and "Claude's" become "Miguel's". Case-sensitive, so
 * what a person may have to type or open (`claude`, `CLAUDE.md`) stays correct.
 */
export const rename = (text: string): string =>
  text.replace(/\bClaude(?: Code)?(?:['’]s)?\b/g, NAME)
