import { angularDirection, type GazeAngles } from './angular-direction.ts'
import { calibrationProgress, calibrationSettleMs } from './calibration-progress.ts'
import type { CalibrationState } from './calibration-run.ts'
import type { Reach } from './gaze-settings.ts'

// Starting points that still have to be measured with a real webcam.
// A center far from the camera means that the face was turned away from the laptop.
const maxCenterYawDeg = 15
const centerPitchDeg = { min: -35, max: 10 }
const maxSpreadDeg = 5
const movedAfterMs = 4_000
const recenterAfterMs = 8_000
// Longer gaps between frames say nothing about where the eyes were.
const maxFrameMs = 250

// The quick setup: one look at the middle of the screen, then the fixed zones move along with it.
export function createCenterRun(reach?: () => Reach) {
  let center: GazeAngles | undefined
  let samples: GazeAngles[] = []
  let startedAt: number | undefined
  let isSteady = true
  let previousAt: number | undefined
  let awayMs = 0

  function interrupt() {
    samples = []
    startedAt = undefined
    previousAt = undefined
    awayMs = 0
  }

  function restart(): CalibrationState {
    center = undefined
    isSteady = true
    interrupt()
    return centering(0)
  }

  function centering(progress: number, isVisible = true): CalibrationState {
    return {
      phase: 'calibrating',
      target: 'center',
      index: 0,
      count: 1,
      progress,
      isVisible,
      isSteady,
    }
  }

  function push(angles: GazeAngles | null, capturedAtMs: number): CalibrationState {
    if (center) return track(center, angles, capturedAtMs)
    if (!angles) {
      interrupt()
      return centering(0, false)
    }
    startedAt ??= capturedAtMs
    const elapsedMs = capturedAtMs - startedAt
    if (elapsedMs >= calibrationSettleMs) samples.push(angles)
    const progress = calibrationProgress(elapsedMs, samples.length)
    if (progress < 100) return centering(progress)

    center = steadyCenter(samples)
    isSteady = center !== undefined
    interrupt()
    return center ? { phase: 'tracking', value: 'neutral', hasMoved: false } : centering(0)
  }

  // Someone who no longer reaches the center cannot choose anything, so it is taken again.
  function track(
    current: GazeAngles,
    angles: GazeAngles | null,
    capturedAtMs: number,
  ): CalibrationState {
    const value = angularDirection(angles, current, reach?.())
    const frameMs = Math.min(maxFrameMs, capturedAtMs - (previousAt ?? capturedAtMs))
    previousAt = capturedAtMs
    if (value === 'neutral') awayMs = 0
    // Closed eyes may be a rest, so that time does not count.
    else if (value !== 'unreadable') awayMs += frameMs
    if (awayMs >= recenterAfterMs) return restart()
    return { phase: 'tracking', value, hasMoved: awayMs >= movedAfterMs }
  }

  return { push, restart, interrupt }
}

function steadyCenter(samples: readonly GazeAngles[]): GazeAngles | undefined {
  const yawDeg = median(samples.map((sample) => sample.yawDeg))
  const pitchDeg = median(samples.map((sample) => sample.pitchDeg))
  const spreadDeg = median(
    samples.map((sample) => Math.hypot(sample.yawDeg - yawDeg, sample.pitchDeg - pitchDeg)),
  )
  const isFacing =
    Math.abs(yawDeg) <= maxCenterYawDeg &&
    pitchDeg >= centerPitchDeg.min &&
    pitchDeg <= centerPitchDeg.max
  return isFacing && spreadDeg <= maxSpreadDeg ? { yawDeg, pitchDeg } : undefined
}

function median(values: number[]) {
  return values.sort((a, b) => a - b)[Math.floor(values.length / 2)]
}
