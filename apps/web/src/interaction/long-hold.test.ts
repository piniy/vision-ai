import assert from 'node:assert/strict'
import test from 'node:test'
import { createFilter, type GazeSample } from './select-gesture.ts'

const timing = { selectMs: 150, neutralMs: 100, menuMs: 600, maxBlinkMs: 200 }

function drive(filter: ReturnType<typeof createFilter>) {
  let now = -50
  return (value: GazeSample['value'], durationMs: number) => {
    const results = []
    for (const end = now + durationMs; now < end;) {
      now += 50
      const result = filter.push({ value, capturedAtMs: now, screenId: 'a' }, now)
      if (result) results.push(result.type === 'cancel' ? result.reason : result.type)
    }
    return results
  }
}

test('each direction has its own long hold, and unavailable gestures do nothing', () => {
  const look = drive(createFilter(timing, 'a', { short: ['left'], long: ['left', 'right'] }))
  look('neutral', 200)
  look('left', 700)
  assert.deepEqual(look('neutral', 200), ['hold(1)'])
  look('right', 700)
  assert.deepEqual(look('neutral', 200), ['hold(3)'])
  look('right', 300)
  assert.deepEqual(look('neutral', 200), ['unavailable'])
  look('up', 700)
  assert.deepEqual(look('neutral', 200), ['unavailable'])
})

test('a blink neither cancels nor lengthens a hold, but a longer loss cancels', () => {
  const filter = createFilter(timing, 'a')
  const look = drive(filter)
  look('neutral', 200)
  look('up', 450)
  assert.deepEqual(look('unreadable', 150), [])
  look('up', 50)
  assert.equal(filter.progress()?.armed, 'short')
  assert.deepEqual(look('neutral', 200), ['select(2)'])
  look('up', 300)
  assert.deepEqual(look('unreadable', 300), ['lost'])
  assert.deepEqual(look('neutral', 200), [])
})
