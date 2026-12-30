import assert from 'node:assert/strict'
import test from 'node:test'
import { targets, type GazePoint } from './calibration.ts'
import { createCalibrationRun } from './calibration-run.ts'

const point = (x: number, y = 0, yaw = 0): GazePoint => ({ x, y, yaw, pitch: 0, size: 70 })
const looks: Record<(typeof targets)[number], GazePoint> = {
  center: point(0),
  leftEdge: point(0.08),
  upEdge: point(0, -0.08),
  rightEdge: point(-0.08),
  left: point(0.16),
  up: point(0, -0.16),
  right: point(-0.16),
}

function calibrated(positions = looks) {
  const run = createCalibrationRun()
  let now = 0
  function hold(look: GazePoint | null, durationMs: number) {
    let state = run.push(look, now)
    for (const end = now + durationMs; now < end;) state = run.push(look, (now += 50))
    return state
  }
  for (const [step, target] of targets.entries()) {
    let state = run.push(positions[target], (now += 50))
    while (state.phase === 'calibrating' && state.index === step) {
      state = run.push(positions[target], (now += 50))
    }
  }
  return hold
}

test('calibration leads to tracking and a changed posture recalibrates without hands', () => {
  const hold = calibrated()
  assert.deepEqual(hold(looks.left, 200), { phase: 'tracking', value: 'left', hasMoved: false })
  assert.deepEqual(hold(point(0, 0, 0.3), 2_000), {
    phase: 'tracking',
    value: 'unreadable',
    hasMoved: true,
  })
  assert.equal(hold(point(0, 0, 0.3), 7_000).phase, 'calibrating')
})

test('a held direction survives a small slip but still ends before the reading edge', () => {
  const hold = calibrated()
  const value = (x: number) => {
    const state = hold(point(x), 50)
    assert.equal(state.phase, 'tracking')
    return state.phase === 'tracking' && state.value
  }
  assert.equal(value(0.11), 'transit')
  assert.equal(value(0.16), 'left')
  assert.equal(value(0.11), 'left')
  assert.equal(value(0.09), 'transit')
  assert.equal(value(0.11), 'transit')
})

test('a lost face never counts as a changed posture', () => {
  const hold = calibrated()
  assert.deepEqual(hold(null, 20_000), { phase: 'tracking', value: 'unreadable', hasMoved: false })
})

test('a failed calibration starts again by itself', () => {
  const hold = calibrated({ ...looks, left: looks.leftEdge })
  assert.equal(hold(looks.center, 1_000).phase, 'retry')
  assert.equal(hold(looks.center, 4_000).phase, 'calibrating')
})
