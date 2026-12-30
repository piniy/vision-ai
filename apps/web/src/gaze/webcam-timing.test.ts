import assert from 'node:assert/strict'
import test from 'node:test'
import { createFilter, type GazeSample } from '../interaction/select-gesture.ts'
import { webcamTiming } from './webcam-timing.ts'

function trial(samples: [number, GazeSample['value']][]) {
  const filter = createFilter(webcamTiming.mobilegaze, 'practice')
  return samples.map(([capturedAtMs, value]) =>
    filter.push({ capturedAtMs, value, screenId: 'practice' }, capturedAtMs),
  )
}

const start: [number, GazeSample['value']][] = [
  [0, 'neutral'],
  [80, 'neutral'],
]

test('MobileGaze confirms a short gesture at 100 ms held plus 80 ms back at center', () => {
  assert.deepEqual(
    trial([
      ...start,
      [100, 'left'],
      [160, 'left'],
      [200, 'neutral'],
      [279, 'neutral'],
      [280, 'neutral'],
    ]),
    [
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      { type: 'select(1)', screenId: 'practice', capturedAtMs: 280 },
    ],
  )
})

test('MobileGaze rejects one direction frame even if its interval exceeds the short hold', () => {
  assert.deepEqual(trial([...start, [100, 'left'], [220, 'neutral'], [300, 'neutral']]), [
    undefined,
    undefined,
    undefined,
    { type: 'cancel', reason: 'short' },
    undefined,
  ])
})

test('MobileGaze still cancels on loss before centering and preserves the long-up action', () => {
  const interrupted = trial([
    ...start,
    [100, 'left'],
    [160, 'left'],
    [200, 'neutral'],
    [250, 'unreadable'],
    [280, 'neutral'],
    [360, 'neutral'],
  ])
  assert.deepEqual(interrupted.filter(Boolean), [{ type: 'cancel', reason: 'lost' }])
  const longUp = trial([
    ...start,
    [100, 'up'],
    [250, 'up'],
    [400, 'up'],
    [550, 'up'],
    [700, 'neutral'],
    [780, 'neutral'],
  ])
  assert.deepEqual(longUp.filter(Boolean), [
    { type: 'menu', screenId: 'practice', capturedAtMs: 780 },
  ])
})
