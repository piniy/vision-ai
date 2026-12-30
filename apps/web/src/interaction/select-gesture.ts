export type Direction = 'left' | 'up' | 'right'
export type GazeSample = {
  value: Direction | 'neutral' | 'transit' | 'unreadable'
  screenId: string
  capturedAtMs: number
}
type Timing = {
  neutralMs: number
  selectMs: number
  menuMs: number
  maxAgeMs?: number
  maxGapMs?: number
  maxReturnMs?: number
  minDirectionSamples?: number
  // Tolerated blink length. Time spent unreadable never counts toward a hold.
  maxBlinkMs?: number
}
// Which gestures the active screen offers. Anything else is cancelled, never remapped.
export type Available = { short: readonly Direction[]; long: readonly Direction[] }
type Result =
  | { type: 'cancel'; reason: string }
  | {
      type: 'select(1)' | 'select(2)' | 'select(3)' | 'hold(1)' | 'menu' | 'hold(3)'
      screenId: string
      capturedAtMs: number
    }
export type GestureProgress = {
  direction: Direction
  // Command that would run if the gaze returned to center now.
  armed: 'none' | 'short' | 'long'
  fraction: number
}

const everyDirection = ['left', 'up', 'right'] as const
const shortTypes = { left: 'select(1)', up: 'select(2)', right: 'select(3)' } as const
const longTypes = { left: 'hold(1)', up: 'menu', right: 'hold(3)' } as const

export function createFilter(
  timing: Timing,
  screenId: string,
  available: Available = { short: everyDirection, long: ['up'] },
  // Without the return, holding a glance selects. A direction that has both a short and a long
  // option still selects the short one when the eyes leave it.
  { needsReturn = true } = {},
) {
  let candidate: { direction: Direction; start: number; samples: number } | undefined
  let neutralStart: number | undefined
  let leftDirectionAt: number | undefined
  let approachingAt: number | undefined

  let ready = false
  let lastReadableAt = -1
  // Fired without returning: ignored until the eyes have been somewhere else.
  let held: Direction | undefined

  function reset(reason: string): Result | undefined {
    const pending = candidate !== undefined
    candidate = undefined
    ready = false
    neutralStart = undefined
    leftDirectionAt = undefined
    approachingAt = undefined
    if (pending) return { type: 'cancel', reason }
  }

  const {
    selectMs,
    menuMs,
    neutralMs,
    maxAgeMs = 50,
    maxGapMs = 50,
    maxReturnMs = 350,
    minDirectionSamples = 1,
    maxBlinkMs = 0,
  } = timing
  if (
    ![selectMs, menuMs, neutralMs, maxAgeMs, maxGapMs, maxReturnMs].every(
      (ms) => Number.isSafeInteger(ms) && ms > 0,
    ) ||
    !Number.isSafeInteger(minDirectionSamples) ||
    minDirectionSamples < 1 ||
    !Number.isSafeInteger(maxBlinkMs) ||
    maxBlinkMs < 0 ||
    selectMs >= menuMs
  )
    throw new RangeError('Invalid gesture thresholds')

  let lastCapture = -1
  let lastArrival = -1
  let blinking = false

  function discountBlink(durationMs: number) {
    if (candidate) candidate.start += durationMs
    if (neutralStart !== undefined) neutralStart += durationMs
    if (leftDirectionAt !== undefined) leftDirectionAt += durationMs
    if (approachingAt !== undefined) approachingAt += durationMs
  }

  function push(sample: GazeSample, nowMs: number): Result | undefined {
    if (sample.screenId !== screenId) return
    const t = sample.capturedAtMs
    if (
      !Number.isSafeInteger(t) ||
      !Number.isSafeInteger(nowMs) ||
      t <= lastCapture ||
      nowMs < lastArrival ||
      nowMs < t ||
      nowMs - t > maxAgeMs
    ) {
      return reset('time')
    }
    const gap = lastCapture >= 0 && t - lastCapture > maxGapMs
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
    if (value === 'unreadable') {
      if (lastReadableAt >= 0 && t - lastReadableAt <= maxBlinkMs) {
        blinking = true
        return
      }
      return reset('lost')
    }
    if (blinking) discountBlink(t - lastReadableAt)
    blinking = false
    lastReadableAt = t
    if (!needsReturn) return dwell(value, t)
    if (
      leftDirectionAt !== undefined &&
      neutralStart === undefined &&
      t - leftDirectionAt > maxReturnMs
    ) {
      return reset('return')
    }
    if (value === 'transit') {
      if (!candidate) {
        neutralStart = undefined
        if (ready) {
          approachingAt ??= t
          if (t - approachingAt > maxReturnMs) return reset('return')
        }
        return
      }
      if (neutralStart !== undefined) return reset('changed')
      leftDirectionAt ??= t
      if (leftDirectionAt - candidate.start < selectMs || candidate.samples < minDirectionSamples) {
        return reset('short')
      }
      return
    }
    if (value !== 'neutral') {
      if (
        candidate &&
        (candidate.direction !== value ||
          neutralStart !== undefined ||
          leftDirectionAt !== undefined)
      ) {
        return reset('changed')
      }
      neutralStart = undefined
      if (approachingAt !== undefined && t - approachingAt > maxReturnMs) return reset('return')
      approachingAt = undefined
      if (ready) {
        candidate = { direction: value, start: t, samples: 1 }
        ready = false
      } else if (candidate) {
        candidate.samples += 1
      }
      return
    }

    // Freeze the hold at the first neutral sample, even during confirmation.
    if (approachingAt !== undefined) ready = false
    approachingAt = undefined
    neutralStart ??= t
    if (
      candidate &&
      (neutralStart - candidate.start < selectMs || candidate.samples < minDirectionSamples)
    ) {
      const cancelled = reset('short')
      neutralStart = t
      return cancelled
    }
    if (t - neutralStart < neutralMs) return
    ready = true
    if (!candidate) return
    const { direction, start } = candidate
    candidate = undefined
    const holdEnd = leftDirectionAt ?? neutralStart
    leftDirectionAt = undefined
    const armed = armedBy(direction, holdEnd - start)
    if (armed === 'none') return { type: 'cancel', reason: 'unavailable' }
    const types = armed === 'long' ? longTypes : shortTypes
    return { type: types[direction], screenId, capturedAtMs: t }
  }

  function dwell(value: Direction | 'neutral' | 'transit', t: number): Result | undefined {
    if (value === 'neutral' || value === 'transit') {
      held = undefined
      if (value === 'neutral') {
        neutralStart ??= t
        if (t - neutralStart >= neutralMs) ready = true
      } else neutralStart = undefined
      if (!candidate) return
      const { direction, start, samples } = candidate
      candidate = undefined
      // Only a direction with both options waits for the eyes to leave.
      const waited = available.long.includes(direction)
      if (!waited || t - start < selectMs || samples < minDirectionSamples) {
        return { type: 'cancel', reason: 'short' }
      }
      return fire(direction, t - start, t)
    }
    neutralStart = undefined
    if (value === held) return
    held = undefined
    if (candidate?.direction !== value) {
      candidate = ready ? { direction: value, start: t, samples: 1 } : undefined
      return
    }
    candidate.samples += 1
    const heldMs = t - candidate.start
    const threshold = available.long.includes(value) ? menuMs : selectMs
    if (heldMs < threshold || candidate.samples < minDirectionSamples) return
    candidate = undefined
    held = value
    return fire(value, heldMs, t)
  }

  function fire(direction: Direction, heldMs: number, t: number): Result {
    const armed = armedBy(direction, heldMs)
    if (armed === 'none') return { type: 'cancel', reason: 'unavailable' }
    const types = armed === 'long' ? longTypes : shortTypes
    return { type: types[direction], screenId, capturedAtMs: t }
  }

  function armedBy(direction: Direction, heldMs: number): GestureProgress['armed'] {
    if (heldMs >= menuMs && available.long.includes(direction)) return 'long'
    if (heldMs >= selectMs && available.short.includes(direction)) return 'short'
    return 'none'
  }

  function progress(): GestureProgress | undefined {
    if (!candidate) return
    const { direction, start } = candidate
    const heldMs = Math.max(0, (leftDirectionAt ?? neutralStart ?? lastReadableAt) - start)
    const targetMs = available.long.includes(direction) ? menuMs : selectMs
    return {
      direction,
      armed: armedBy(direction, heldMs),
      fraction: Math.min(1, heldMs / targetMs),
    }
  }

  function changeScreen(nextId: string, nextAvailable: Available = available) {
    if (nextId === screenId) return
    screenId = nextId
    available = nextAvailable
    lastCapture = lastArrival = lastReadableAt = -1
    blinking = false
    // Without the return, a new screen does not ask for the center again.
    const wasReady = ready
    const cancelled = reset('screen')
    if (!needsReturn) ready = wasReady
    return cancelled
  }

  // The source lost its frames or its meaning. Nothing seen so far may lead to a command.
  function interrupt() {
    return reset('lost')
  }

  return { push, changeScreen, progress, interrupt }
}
