import type { GazeSample } from '../interaction/select-gesture.ts'
import { defaultSettings, reaches } from './gaze-settings.ts'

export type GazeAngles = { yawDeg: number; pitchDeg: number }

// The middle of the neutral zone below, for someone who sits straight in front of the camera.
const usualCenter: GazeAngles = { yawDeg: 0, pitchDeg: -10 }

// `center` is where this person looks when they look at the middle of the screen.
export function angularDirection(
  angles: GazeAngles | null,
  center = usualCenter,
  { sideDeg, upDeg } = reaches[defaultSettings.preset],
): GazeSample['value'] {
  if (!angles || !Number.isFinite(angles.yawDeg) || !Number.isFinite(angles.pitchDeg)) {
    return 'unreadable'
  }
  const yawDeg = angles.yawDeg - center.yawDeg + usualCenter.yawDeg
  const pitchDeg = angles.pitchDeg - center.pitchDeg + usualCenter.pitchDeg
  const horizontal = Math.abs(yawDeg)
  // The front camera image is unmirrored: image-left is the user's right.
  const raised = pitchDeg - usualCenter.pitchDeg
  if (horizontal <= 12 && raised >= upDeg) return 'up'
  if (horizontal >= sideDeg && pitchDeg >= -26 && pitchDeg <= 8) {
    return yawDeg < 0 ? 'left' : 'right'
  }
  // The neutral zone stops short of the up zone, so a resting eye never drifts into it.
  if (horizontal <= 10 && pitchDeg >= -24 && raised <= Math.min(15, upDeg - 5)) return 'neutral'
  return 'transit'
}
