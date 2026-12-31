/** One character per pixel; two pixel rows make one terminal row. */
const PIXELS = [
  '.BB......BB.',
  'BBBBBBBBBBBB',
  '.BBBBBBBBBB.',
  '.BBKBBBBKBB.',
  '.BBBTTTTBBB.',
  '.BBBTKKTBBB.',
  '.BBBTTTTBBB.',
  '..BBBBBBBB..',
]

const COLORS: Record<string, string | undefined> = {
  B: '#a0683c', // fur
  T: '#e8c9a0', // muzzle
  K: '#1e1410', // eyes and nose
}

export type Cell = { char: string; color?: string; backgroundColor?: string }

const cellOf = (top?: string, bottom?: string): Cell => {
  if (!top && !bottom) return { char: ' ' }
  if (!top) return { char: '▄', color: bottom }
  if (!bottom) return { char: '▀', color: top }
  if (top === bottom) return { char: '█', color: top }

  return { char: '▀', color: top, backgroundColor: bottom }
}

/** The bear as terminal rows of half-block cells. */
export const bear: Cell[][] = []

for (let y = 0; y < PIXELS.length; y += 2) {
  const bottom = PIXELS[y + 1] ?? ''
  bear.push(
    [...(PIXELS[y] ?? '')].map((top, x) =>
      cellOf(COLORS[top], COLORS[bottom[x] ?? '.']),
    ),
  )
}
