import { calibrate, medianPoint, targets, type GazePoint, type Target } from './calibration.ts'

// What the SaccadeJS model makes of one eye image. Null when the active tracker does not use it.
export type EyeEmbedding = { embedding: Float32Array; weight: number }
export type Capture = { point: GazePoint; eye: EyeEmbedding | null }

export type CalibrationMethod = {
  targets: readonly Target[]
  // Returns null when the glances cannot be told apart from looking at the screen.
  fit(captures: Record<string, Capture[]>): {
    profile: NonNullable<ReturnType<typeof calibrate>>
    read(capture: Capture): GazePoint | null
  } | null
}

export const irisMethod: CalibrationMethod = {
  targets,
  fit(captures) {
    const profile = calibrate(mapTargets((target) => captures[target].map(({ point }) => point)))
    return profile && { profile, read: ({ point }) => point }
  },
}

// Positions on the screen, from 0 to 1. The three glances past the edge have none on purpose:
// the model must recognise them by itself, or calibration fails and says so.
const screenPositions: Partial<Record<Target, { x: number; y: number }>> = {
  center: { x: 0.5, y: 0.5 },
  leftEdge: { x: 0.05, y: 0.5 },
  upEdge: { x: 0.5, y: 0.05 },
  rightEdge: { x: 0.95, y: 0.5 },
  upLeft: { x: 0.05, y: 0.05 },
  upRight: { x: 0.95, y: 0.05 },
  downLeft: { x: 0.05, y: 0.95 },
  down: { x: 0.5, y: 0.95 },
  downRight: { x: 0.95, y: 0.95 },
}
const screenTargets = Object.keys(screenPositions) as Target[]

type Saccade = Pick<typeof import('@saccadejs/core'), 'fitRidge' | 'meanEmbedding' | 'predict'>

// Served as a file, so its own copy of MediaPipe never enters the bundle.
const saccadeFile = '/gaze-assets/saccade/index.js'

export async function loadSaccadeMethod() {
  const saccade: Saccade = await import(/* turbopackIgnore: true */ saccadeFile)
  return saccadeMethod(saccade)
}

export function saccadeMethod(saccade: Saccade): CalibrationMethod {
  return {
    targets: [...screenTargets, ...(['left', 'up', 'right'] as const)],
    fit(captures) {
      const { kernel } = saccade.fitRidge(
        screenTargets.map((target) => {
          const eyes = captures[target].flatMap(({ eye }) => eye ?? [])
          const embeddings = eyes.map(({ embedding }) => embedding)
          const weights = eyes.map(({ weight }) => weight)
          return {
            target: screenPositions[target]!,
            embeddings,
            weights,
            meanEmbedding: saccade.meanEmbedding(embeddings, weights),
          }
        }),
      )
      function read({ point, eye }: Capture): GazePoint | null {
        return eye && { ...point, ...saccade.predict(eye.embedding, kernel) }
      }
      const profile = calibrate(
        mapTargets((target) => captures[target].flatMap((capture) => read(capture) ?? [])),
        // Shares of the screen. Starting values, not yet checked with a real camera.
        { edge: 0.2, gap: 0.08 },
      )
      return profile && { profile, read }
    },
  }
}

function mapTargets(points: (target: (typeof targets)[number]) => GazePoint[]) {
  return Object.fromEntries(
    targets.map((target) => [target, medianPoint(points(target))]),
  ) as Parameters<typeof calibrate>[0]
}
