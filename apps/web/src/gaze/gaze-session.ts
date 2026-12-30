import type { GazeSample } from '../interaction/select-gesture.ts'
import { createCalibrationRun, type CalibrationState } from './calibration-run.ts'
import { loadSaccadeMethod } from './calibration-method.ts'
import { createCenterRun } from './center-run.ts'
import type { Reach } from './gaze-settings.ts'
import { openCamera } from './camera.ts'
import type { GazeMode } from './webcam-timing.ts'

export type GazeState = { phase: 'loading' | 'stopped'; message: string } | CalibrationState

export function startGazeSession(
  video: HTMLVideoElement,
  mode: GazeMode,
  callbacks: {
    state(state: GazeState): void
    sample(value: GazeSample['value'], capturedAtMs: number, nowMs: number): void
    // Any gesture in progress is void: calibration began again or frames were lost.
    interrupted(): void
  },
  // Read on every frame, so a new sensitivity applies without restarting the camera.
  reach?: () => Reach,
) {
  let run = createCalibrationRun()
  const centerRun = createCenterRun(reach)
  const isQuick = mode === 'mobilegaze'
  const activeRun = () => (isQuick ? centerRun : run)
  let isCameraReady = false

  const camera = openCamera(video, mode, {
    status: (message) => callbacks.state({ phase: 'loading', message }),
    async prepare() {
      if (mode === 'saccade') run = createCalibrationRun(await loadSaccadeMethod())
    },
    ready() {
      isCameraReady = true
      callbacks.state(activeRun().restart())
    },
    suspend() {
      activeRun().interrupt()
      callbacks.interrupted()
    },
    error: (message) => callbacks.state({ phase: 'stopped', message }),
    sample(sample, nowMs) {
      const state: CalibrationState = isQuick
        ? centerRun.push(sample.angles ?? null, sample.capturedAtMs)
        : run.push(sample.point, sample.capturedAtMs, sample.eye)
      callbacks.state(state)
      if (state.phase === 'tracking') callbacks.sample(state.value, sample.capturedAtMs, nowMs)
      else callbacks.interrupted()
    },
  })

  function recalibrate() {
    if (!isCameraReady) return
    activeRun().restart()
    camera.invalidate()
  }

  // The full setup measures the screen edges. The quick one only needs the center, which stays.
  function resized() {
    if (!isQuick) recalibrate()
  }

  return { recalibrate, resized, close: camera.close }
}
