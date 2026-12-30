import assert from 'node:assert/strict'
import test from 'node:test'
import { angularDirection } from './angular-direction.ts'

test('fixed camera angles separate directions, neutral and ambiguous gaze without a profile', () => {
  assert.equal(angularDirection({ yawDeg: 0, pitchDeg: -10 }), 'neutral')
  assert.equal(angularDirection({ yawDeg: 15, pitchDeg: -10 }), 'transit')
  assert.equal(angularDirection({ yawDeg: 23, pitchDeg: -10 }), 'right')
  assert.equal(angularDirection({ yawDeg: -23, pitchDeg: -10 }), 'left')
  assert.equal(angularDirection({ yawDeg: 0, pitchDeg: 17 }), 'up')
  assert.equal(angularDirection({ yawDeg: 23, pitchDeg: 17 }), 'transit')
  assert.equal(angularDirection({ yawDeg: 0, pitchDeg: -35 }), 'transit')
  assert.equal(angularDirection({ yawDeg: NaN, pitchDeg: 0 }), 'unreadable')
  assert.equal(angularDirection(null), 'unreadable')
})
