import assert from 'node:assert/strict'
import test from 'node:test'
import { createFilter, type GazeSample } from '../interaction/select-gesture.ts'
import { angularDirection } from './angular-direction.ts'
import { reaches } from './gaze-settings.ts'

test('presets change how far a glance has to reach, up and to the sides', () => {
  // The resting center is pitch -10, so pitch 6 is a glance 16 degrees up.
  const up = { yawDeg: 0, pitchDeg: 6 }
  const side = { yawDeg: 17, pitchDeg: -10 }
  for (const [preset, expectedUp, expectedSide] of [
    ['low', 'transit', 'transit'],
    ['normal', 'up', 'right'],
    ['high', 'up', 'right'],
  ] as const) {
    assert.equal(angularDirection(up, undefined, reaches[preset]), expectedUp, preset)
    assert.equal(angularDirection(side, undefined, reaches[preset]), expectedSide, preset)
  }
})

test('without the return to center, a held glance selects once until the eyes leave', () => {
  const filter = createFilter(
    { selectMs: 400, neutralMs: 100, menuMs: 900, maxGapMs: 100 },
    'practice',
    undefined,
    { needsReturn: false },
  )
  const results: string[] = []
  let time = 0
  function hold(value: GazeSample['value'], ms: number) {
    for (const end = time + ms; time < end; time += 50) {
      const result = filter.push({ value, capturedAtMs: time, screenId: 'practice' }, time)
      if (result) results.push(result.type)
    }
  }
  hold('neutral', 200)
  hold('left', 1_000)
  assert.deepEqual(results, ['select(1)'])
  hold('transit', 100)
  hold('left', 500)
  assert.deepEqual(results, ['select(1)', 'select(1)'])
})
