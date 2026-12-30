import { isSamePose, readDirection, type GazePoint, type Target } from './calibration.ts'
import { irisMethod, type Capture, type EyeEmbedding } from './calibration-method.ts'
import { calibrationProgress, calibrationSettleMs } from './calibration-progress.ts'
import type { GazeSample } from '../interaction/select-gesture.ts'

export type CalibrationState =
  | {
      phase: 'calibrating'
      target: Target
      index: number
      count: number
      progress: number
      isVisible: boolean
      // False after a look at the center that was too restless or turned away. Quick setup only.
      isSteady?: boolean
    }
  | { phase: 'retry' }
  | { phase: 'tracking'; value: GazeSample['value']; hasMoved: boolean }

// Neither a failed calibration nor a changed posture may strand someone who cannot click.
const retryAfterMs = 4_000
const movedAfterMs = 1_500
const recalibrateAfterMs = 8_000

// Owns every step from the first target to a readable direction. Knows nothing about the screen.
export function createCalibrationRun(method = irisMethod) {
  let index = 0
  let captures: Record<string, Capture[]> = {}
  let samples: Capture[] = []
  let startedAt: number | undefined
  let calibration: ReturnType<typeof method.fit> = null
  let failedAt: number | undefined
  let movedAt: number | undefined
  let previous: GazeSample['value'] | undefined

  function restart(): CalibrationState {
    index = 0
    captures = {}
    calibration = null
    failedAt = undefined
    interrupt()
    return calibrating(0)
  }

  function interrupt() {
    samples = []
    startedAt = undefined
    movedAt = undefined
    previous = undefined
  }

  function calibrating(progress: number, isVisible = true): CalibrationState {
    const { targets } = method
    return {
      phase: 'calibrating',
      target: targets[index],
      index,
      count: targets.length,
      progress,
      isVisible,
    }
  }

  function push(
    point: GazePoint | null,
    capturedAtMs: number,
    eye: EyeEmbedding | null = null,
  ): CalibrationState {
    if (failedAt !== undefined) {
      if (capturedAtMs - failedAt < retryAfterMs) return { phase: 'retry' }
      restart()
    }
    if (calibration) {
      const gaze = point && calibration.read({ point, eye })
      return track(calibration.profile, gaze, capturedAtMs)
    }
    if (!point) {
      interrupt()
      return calibrating(0, false)
    }
    startedAt ??= capturedAtMs
    const elapsedMs = capturedAtMs - startedAt
    if (elapsedMs >= calibrationSettleMs) samples.push({ point, eye })
    const progress = calibrationProgress(elapsedMs, samples.length)
    if (progress < 100) return calibrating(progress)

    captures[method.targets[index]] = samples
    interrupt()
    index += 1
    if (index < method.targets.length) return calibrating(0)
    calibration = method.fit(captures)
    if (calibration) return { phase: 'tracking', value: 'transit', hasMoved: false }
    failedAt = capturedAtMs
    return { phase: 'retry' }
  }

  function track(
    current: NonNullable<typeof calibration>['profile'],
    point: GazePoint | null,
    capturedAtMs: number,
  ): CalibrationState {
    const value = readDirection(current, point, previous)
    // A blink keeps the held direction. The gesture filter decides how long it may last.
    if (value !== 'unreadable') previous = value
    if (!point || isSamePose(current.center, point)) {
      movedAt = undefined
      return { phase: 'tracking', value, hasMoved: false }
    }
    movedAt ??= capturedAtMs
    if (capturedAtMs - movedAt >= recalibrateAfterMs) {
      return restart()
    }
    return { phase: 'tracking', value, hasMoved: capturedAtMs - movedAt >= movedAfterMs }
  }

  return { push, restart, interrupt }
}
