import assert from 'node:assert/strict'
import test from 'node:test'
import type { GazeAngles } from './angular-direction.ts'
import { createCenterRun } from './center-run.ts'

const at = (yawDeg: number, pitchDeg: number): GazeAngles => ({ yawDeg, pitchDeg })

function viewer() {
  const run = createCenterRun()
  let now = 0
  return function look(angles: GazeAngles | null, durationMs: number) {
    let state = run.push(angles, (now += 100))
    for (const end = now + durationMs; now < end;) state = run.push(angles, (now += 100))
    return state
  }
}

test('one look at the center starts tracking around the place where this person looks', () => {
  const look = viewer()
  assert.equal(look(at(9, -20), 1_000).phase, 'calibrating')
  assert.deepEqual(look(at(9, -20), 2_000), {
    phase: 'tracking',
    value: 'neutral',
    hasMoved: false,
  })
  const valueOf = (angles: GazeAngles | null) => {
    const state = look(angles, 0)
    return state.phase === 'tracking' ? state.value : state.phase
  }
  // The fixed zones would call 21 degrees right, and miss 12 degrees left altogether.
  assert.equal(valueOf(at(21, -20)), 'transit')
  assert.equal(valueOf(at(30, -20)), 'right')
  assert.equal(valueOf(at(-12, -20)), 'left')
  assert.equal(valueOf(at(9, 6)), 'up')
  assert.equal(valueOf(null), 'unreadable')
})

test('missing eyes, a turned face or a wandering gaze never becomes the center', () => {
  const look = viewer()
  assert.deepEqual(look(null, 4_000), {
    phase: 'calibrating',
    target: 'center',
    index: 0,
    count: 1,
    progress: 0,
    isVisible: false,
    isSteady: true,
  })
  const turned = look(at(35, -10), 4_000)
  assert.ok(turned.phase === 'calibrating' && !turned.isSteady)
  for (let i = 0; i < 40; i++) assert.equal(look(at(i % 2 ? 14 : -14, -10), 0).phase, 'calibrating')
  assert.equal(look(at(0, -10), 5_000).phase, 'tracking')
})

test('a center that no longer fits is taken again without hands', () => {
  const look = viewer()
  look(at(0, -10), 3_000)
  // Blinks do not hide that the center is lost.
  for (let i = 0; i < 7; i++) {
    assert.equal(look(at(13, -10), 900).phase, 'tracking')
    look(null, 0)
  }
  assert.equal(look(at(13, -10), 2_500).phase, 'calibrating')
  assert.deepEqual(look(at(13, -10), 3_000), {
    phase: 'tracking',
    value: 'neutral',
    hasMoved: false,
  })
})

test('closing the eyes for a rest keeps the center', () => {
  const look = viewer()
  look(at(0, -10), 3_000)
  look(null, 60_000)
  assert.equal(look(at(13, -10), 500).phase, 'tracking')
})
