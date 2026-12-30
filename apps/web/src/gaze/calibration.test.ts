import assert from 'node:assert/strict'
import test from 'node:test'
import { calibrate, readDirection, type GazePoint } from './calibration.ts'

const point = (x: number, y = 0): GazePoint => ({ x, y, yaw: 0, pitch: 0, size: 70 })
const targets = {
  center: point(0),
  leftEdge: point(0.08),
  rightEdge: point(-0.08),
  upEdge: point(0, -0.08),
  left: point(0.16),
  right: point(-0.16),
  up: point(0, -0.16),
}

test('calibrated reading edges stay inactive and mirrored direction is inferred', () => {
  const profile = calibrate(targets)
  assert.ok(profile)
  assert.equal(readDirection(profile, targets.center), 'neutral')
  for (const target of ['leftEdge', 'rightEdge', 'upEdge'] as const) {
    assert.equal(readDirection(profile, targets[target]), 'transit')
  }
  for (const target of ['left', 'right', 'up'] as const) {
    assert.equal(readDirection(profile, targets[target]), target)
  }
  assert.equal(readDirection(profile, point(0.16, -0.16)), 'transit')
  assert.equal(readDirection(profile, { ...targets.left, yaw: 0.5 }), 'unreadable')
  assert.equal(readDirection(profile, null), 'unreadable')
})

test('little separation and crossed calibration sides are rejected', () => {
  assert.equal(calibrate({ ...targets, left: point(0.085) }), null)
  assert.equal(calibrate({ ...targets, leftEdge: targets.rightEdge, left: targets.right }), null)
})
