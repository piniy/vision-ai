import type { CSSProperties } from 'react'
import { webcamTiming } from '../gaze/webcam-timing'
import type { Direction, GestureProgress } from '../interaction/select-gesture'
import { restingWave, waveBox, waveFor, wavePath } from './wave'

const places: Record<Direction, string> = {
  left: 'left-0 top-1/2 h-75 w-40 -translate-y-1/2 max-sm:top-2/3 sm:h-150 sm:w-80',
  up: 'left-1/2 top-0 h-40 w-75 -translate-x-1/2 sm:h-80 sm:w-150',
  right: 'right-0 top-1/2 h-75 w-40 -translate-y-1/2 max-sm:top-2/3 sm:h-150 sm:w-80',
}
const { selectMs, menuMs } = webcamTiming.mobilegaze

// Follows the gaze while held, then drains back to the edge. It shows state and never runs it.
export function EdgeWave({
  direction,
  progress,
  has,
}: {
  direction: Direction
  progress: GestureProgress | undefined
  has: { short: boolean; long: boolean }
}) {
  const isActive = progress !== undefined
  const isReady = isActive && progress.armed !== 'none'
  const wave = isActive ? waveFor(progress, has, selectMs / menuMs) : restingWave
  const { along, inward } = waveBox
  const color = isReady ? 'fill-wave' : 'fill-wave-soft'

  return (
    <svg
      viewBox={direction === 'up' ? `0 0 ${along} ${inward}` : `0 0 ${inward} ${along}`}
      aria-hidden="true"
      className={`pointer-events-none absolute ${places[direction]}`}
    >
      <path
        // `d` is animatable in CSS in Chrome and Edge, the browsers that the camera needs.
        style={{ d: `path("${wavePath(direction, wave)}")` } as CSSProperties}
        className={`[transition-property:d,fill] motion-reduce:hidden ${color} ${isActive ? 'duration-90 ease-linear' : 'duration-260 ease-out'}`}
      />
      {isActive && (
        <path
          d={wavePath(direction, { depth: 120, half: 200, point: isReady ? 1 : 0 })}
          className={`hidden motion-reduce:block ${color}`}
        />
      )}
    </svg>
  )
}
