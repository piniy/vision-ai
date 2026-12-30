export type GazeMode = 'mobilegaze' | 'landmarks' | 'geometric' | 'saccade'

// Longer than the simulated 150 ms because one noisy frame weighs more on a webcam.
// The wide distance to menuMs keeps a slow return from turning a short hold into a long one.
const calibratedTiming = {
  selectMs: 200,
  neutralMs: 150,
  menuMs: 800,
  maxAgeMs: 120,
  maxGapMs: 150,
  minDirectionSamples: 3,
  maxBlinkMs: 250,
}

export const webcamTiming = {
  mobilegaze: {
    selectMs: 100,
    neutralMs: 80,
    menuMs: 600,
    minDirectionSamples: 2,
    maxAgeMs: 220,
    maxGapMs: 220,
  },
  landmarks: calibratedTiming,
  geometric: calibratedTiming,
  // Authors measured 54 to 69 ms a frame on integrated graphics, so samples arrive further apart.
  saccade: { ...calibratedTiming, selectMs: 300, menuMs: 1_000, maxAgeMs: 250, maxGapMs: 300 },
}
