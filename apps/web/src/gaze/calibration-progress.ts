export const calibrationSettleMs = 1_400
const calibrationCaptureMs = 900
const minimumSamples = 6

export function calibrationProgress(elapsedMs: number, sampleCount: number) {
  const timeFraction = Math.max(0, (elapsedMs - calibrationSettleMs) / calibrationCaptureMs)
  return Math.floor(100 * Math.min(1, timeFraction, sampleCount / minimumSamples))
}
