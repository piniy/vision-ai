type Direction = 'left' | 'up' | 'right'
export type GazeSample = {
  value: Direction | 'neutral' | 'unreadable'
  screenId: string
  capturedAtMs: number
}
type Timing = { neutralMs: number; selectMs: number; menuMs: number }
type Result =
  | { type: 'cancel'; reason: string }
  | {
      type: 'select(1)' | 'select(2)' | 'select(3)' | 'menu'
      screenId: string
      capturedAtMs: number
    }

export function createFilter(timing: Timing, screenId: string) {
  let candidate: { direction: Direction; start: number } | undefined
  let neutralStart: number | undefined

  let ready = false
  const choices = { left: 'select(1)', up: 'select(2)', right: 'select(3)' } as const

  function reset(reason: string): Result | undefined {
    const pending = candidate !== undefined
    candidate = undefined
    ready = false
    neutralStart = undefined
    if (pending) return { type: 'cancel', reason }
  }

  const { selectMs, menuMs, neutralMs } = timing
  if (
    ![selectMs, menuMs, neutralMs].every((ms) => Number.isSafeInteger(ms) && ms > 0) ||
    selectMs >= menuMs
  )
    throw new RangeError('Invalid gesture thresholds')

  let lastCapture = -1
  let lastArrival = -1
  function push(sample: GazeSample, nowMs: number): Result | undefined {
    if (sample.screenId !== screenId) return
    const t = sample.capturedAtMs
    if (
      !Number.isSafeInteger(t) ||
      !Number.isSafeInteger(nowMs) ||
      t <= lastCapture ||
      nowMs < lastArrival ||
      nowMs < t ||
      nowMs - t > 50
    ) {
      return reset('time')
    }
    const gap = lastCapture >= 0 && t - lastCapture > 50
    lastCapture = t
    lastArrival = nowMs
    if (gap) {
      const cancelled = reset('gap')
      if (sample.value === 'neutral') neutralStart = t
      return cancelled
    }
    return advance(sample)
  }

  function advance(sample: GazeSample): Result | undefined {
    const { value, capturedAtMs: t } = sample
    if (value === 'unreadable') return reset('lost')
    if (value !== 'neutral') {
      if (candidate && (candidate.direction !== value || neutralStart !== undefined)) {
        return reset('changed')
      }
      neutralStart = undefined
      if (ready) {
        candidate = { direction: value, start: t }
        ready = false
      }
      return
    }

    // Freeze the hold at the first neutral sample, even during confirmation.
    neutralStart ??= t
    if (candidate && neutralStart - candidate.start < selectMs) {
      const cancelled = reset('short')
      neutralStart = t
      return cancelled
    }
    if (t - neutralStart < neutralMs) return
    ready = true
    if (!candidate) return
    const { direction, start } = candidate
    candidate = undefined
    const menu = direction === 'up' && neutralStart - start >= menuMs
    return { type: menu ? 'menu' : choices[direction], screenId, capturedAtMs: t }
  }
  function changeScreen(nextId: string) {
    if (nextId === screenId) return
    screenId = nextId
    lastCapture = lastArrival = -1
    return reset('screen')
  }

  return { push, changeScreen }
}
