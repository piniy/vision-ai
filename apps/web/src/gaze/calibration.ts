import type { GazeSample } from '../interaction/select-gesture.ts'

export type GazePoint = { x: number; y: number; yaw: number; pitch: number; size: number }
export const targets = ['center', 'leftEdge', 'upEdge', 'rightEdge', 'left', 'up', 'right'] as const
type LandmarkTarget = (typeof targets)[number]
export type Target = LandmarkTarget | 'upLeft' | 'upRight' | 'downLeft' | 'down' | 'downRight'
type Direction = 'left' | 'up' | 'right'
type Zone = {
  direction: Direction
  axis: 'x' | 'y'
  sign: number
  edge: number
  trigger: number
  release: number
}
type Profile = { center: GazePoint; zones: Zone[] }

export function calibrate(
  points: Record<LandmarkTarget, GazePoint>,
  // Smallest usable movement, in the unit of the points. The default suits eye widths.
  minimum = { edge: 0.008, gap: 0.012 },
): Profile | null {
  const center = points.center
  const zones: Zone[] = []
  for (const direction of ['left', 'up', 'right'] as const) {
    const axis = direction === 'up' ? 'y' : 'x'
    const target = points[direction]
    const edge = points[`${direction}Edge`]
    const sign = Math.sign(target[axis] - center[axis])
    const edgeDistance = (edge[axis] - center[axis]) * sign
    const outerDistance = (target[axis] - center[axis]) * sign
    if (
      !isSamePose(center, edge) ||
      !isSamePose(center, target) ||
      edgeDistance < minimum.edge ||
      outerDistance - edgeDistance < minimum.gap
    )
      return null
    zones.push({
      direction,
      axis,
      sign,
      edge: edgeDistance,
      trigger: (edgeDistance + outerDistance) / 2,
      // Lower than the trigger, so one noisy frame does not cancel a held direction.
      release: edgeDistance + (outerDistance - edgeDistance) / 4,
    })
  }
  if (zones[0].sign === zones[2].sign) return null
  return { center, zones }
}

export function readDirection(
  profile: Profile,
  point: GazePoint | null,
  previous?: GazeSample['value'],
): GazeSample['value'] {
  if (!point || !isSamePose(profile.center, point)) return 'unreadable'
  const distances = profile.zones.map((zone) => ({
    zone,
    distance: (point[zone.axis] - profile.center[zone.axis]) * zone.sign,
  }))
  const active = distances.filter(
    ({ zone, distance }) => distance >= (zone.direction === previous ? zone.release : zone.trigger),
  )
  if (active.length === 1) return active[0].zone.direction
  const up = profile.zones[1]
  if (
    Math.abs(point.y - profile.center.y) <= up.edge * 0.45 &&
    distances.every(({ zone, distance }) => distance <= zone.edge * 0.45)
  )
    return 'neutral'
  return 'transit'
}

export function isSamePose(center: GazePoint, point: GazePoint) {
  return (
    Object.values(point).every(Number.isFinite) &&
    center.size > 0 &&
    Math.abs(point.yaw - center.yaw) <= 0.12 &&
    Math.abs(point.pitch - center.pitch) <= 0.12 &&
    point.size >= center.size * 0.75 &&
    point.size <= center.size * 1.25
  )
}

export function medianPoint(points: GazePoint[]): GazePoint {
  function median(axis: keyof GazePoint) {
    const sorted = points.map((point) => point[axis]).sort((a, b) => a - b)
    return sorted[Math.floor(sorted.length / 2)]
  }
  return {
    x: median('x'),
    y: median('y'),
    yaw: median('yaw'),
    pitch: median('pitch'),
    size: median('size'),
  }
}
