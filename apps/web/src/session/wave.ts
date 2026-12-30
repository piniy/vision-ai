import type { Direction, GestureProgress } from '../interaction/select-gesture.ts'

// How far the wave reaches in from the edge, half its length along the edge, and 0 (blunt) to 1.
export type Wave = { depth: number; half: number; point: number }

export const waveBox = { along: 600, inward: 320 }
export const restingWave: Wave = { depth: 0, half: 170, point: 0 }
const read: Wave = { depth: 56, half: 200, point: 0 }
const shortReady: Wave = { depth: 262, half: 250, point: 0.3 }
const longReady: Wave = { depth: 298, half: 290, point: 0.3 }

// Blunt means "keep going" and pointed means "look back now", so shape alone tells the state.
export function waveFor(
  { armed, fraction }: Pick<GestureProgress, 'armed' | 'fraction'>,
  has: { short: boolean; long: boolean },
  // Part of a full hold after which the short command is ready.
  shortShare: number,
): Wave {
  if (armed === 'long') return { ...longReady, point: 1 }
  if (!has.short) return between(read, { ...longReady, depth: 272 }, fraction)
  const share = has.long ? shortShare : 1
  if (armed === 'none') return between(read, shortReady, fraction / share)
  const extra = has.long ? (fraction - share) / (1 - share) : 0
  return { ...between(shortReady, { ...longReady, depth: 284 }, extra), point: 1 }
}

// Always the same commands, so the browser can animate from any shape to any other.
export function wavePath(direction: Direction, { depth, half, point }: Wave): string {
  const middle = waveBox.along / 2
  // Less room above the text than beside it.
  const reach = direction === 'up' ? depth * 0.8 : depth
  function at(along: number, inward: number) {
    const a = round(middle + along)
    if (direction === 'up') return `${a} ${round(inward)}`
    return `${round(direction === 'left' ? inward : waveBox.inward - inward)} ${a}`
  }
  const foot = half * mix(0.5, 0.62, point)
  const shoulder = half * mix(0.45, 0.26, point)
  const neck = reach * mix(1, 0.74, point)
  return [
    `M${at(-half, 0)}`,
    `C${at(-foot, 0)} ${at(-shoulder, neck)} ${at(0, reach)}`,
    `C${at(shoulder, neck)} ${at(foot, 0)} ${at(half, 0)}`,
    'Z',
  ].join(' ')
}

function between(from: Wave, to: Wave, share: number): Wave {
  const t = Math.min(1, Math.max(0, share))
  return {
    depth: mix(from.depth, to.depth, t),
    half: mix(from.half, to.half, t),
    point: mix(from.point, to.point, t),
  }
}

function mix(from: number, to: number, share: number) {
  return from + (to - from) * share
}

function round(value: number) {
  return Math.round(value * 10) / 10
}
