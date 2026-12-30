import assert from 'node:assert/strict'
import test from 'node:test'
import * as saccade from '@saccadejs/core'
import { createCalibrationRun } from './calibration-run.ts'
import { saccadeMethod } from './calibration-method.ts'
import type { Target } from './calibration.ts'

const gazes: Record<Target, [number, number]> = {
  center: [0.5, 0.5],
  leftEdge: [0.05, 0.5],
  upEdge: [0.5, 0.05],
  rightEdge: [0.95, 0.5],
  upLeft: [0.05, 0.05],
  upRight: [0.95, 0.05],
  downLeft: [0.05, 0.95],
  down: [0.5, 0.95],
  downRight: [0.95, 0.95],
  left: [-0.3, 0.5],
  up: [0.5, -0.3],
  right: [1.3, 0.5],
}
const point = { x: 0, y: 0, yaw: 0, pitch: 0, size: 0.2 }

// Stands in for the model: an embedding from which the real regression can recover the gaze.
function eyeAt([x, y]: [number, number]) {
  const embedding = new Float32Array(128)
  embedding.set([(x - 0.5) * 10, (y - 0.5) * 10, 1])
  return { embedding, weight: 0.8 }
}

function calibrate(look: (target: Target) => [number, number]) {
  const run = createCalibrationRun(saccadeMethod(saccade))
  let now = 0
  let state = run.restart()
  while (state.phase === 'calibrating') {
    state = run.push(point, (now += 70), eyeAt(look(state.target)))
  }
  return { state, read: (x: number, y: number) => run.push(point, (now += 70), eyeAt([x, y])) }
}

test('glances past the screen are told apart from looking anywhere on it', () => {
  const { read } = calibrate((target) => gazes[target])
  const value = (x: number, y: number) => {
    const state = read(x, y)
    return state.phase === 'tracking' && state.value
  }
  assert.equal(value(-0.25, 0.5), 'left')
  assert.equal(value(0.5, 0.5), 'neutral')
  assert.equal(value(1.25, 0.5), 'right')
  assert.equal(value(0.5, -0.25), 'up')
  assert.equal(value(0.03, 0.5), 'transit')
})

test('calibration fails when an outer glance stays on the edge', () => {
  const { state } = calibrate((target) => gazes[target === 'left' ? 'leftEdge' : target])
  assert.equal(state.phase, 'retry')
})
