import assert from 'node:assert/strict'
import test from 'node:test'
import { createFilter, type GazeSample } from './select-gesture.ts'

test('a hold commits only at center and does not accrue time while returning', () => {
  const filter = createFilter({ selectMs: 150, neutralMs: 100, menuMs: 600 }, 'practice')
  function push(value: GazeSample['value'], capturedAtMs: number) {
    return filter.push({ value, capturedAtMs, screenId: 'practice' }, capturedAtMs)
  }
  for (const time of [0, 50, 100]) assert.equal(push('neutral', time), undefined)
  assert.equal(push('transit', 125), undefined)
  for (const time of [150, 200, 250]) assert.equal(push('left', time), undefined)
  for (const time of [300, 350, 400]) assert.equal(push('transit', time), undefined)
  for (const time of [450, 500]) assert.equal(push('neutral', time), undefined)
  assert.deepEqual(push('neutral', 550), {
    type: 'select(1)',
    screenId: 'practice',
    capturedAtMs: 550,
  })
  for (const time of [600, 650, 700]) assert.equal(push('left', time), undefined)
  assert.deepEqual(push('transit', 749), { type: 'cancel', reason: 'short' })
  for (const time of [799, 849, 899]) assert.equal(push('neutral', time), undefined)
})

test('a brief pass through center does not rearm after abandoning an approach', () => {
  const filter = createFilter({ selectMs: 150, neutralMs: 100, menuMs: 600 }, 'practice')
  for (const [value, times] of [
    ['neutral', [0, 50, 100]],
    ['transit', [125]],
    ['neutral', [150]],
    ['left', [175, 225, 275, 325]],
    ['neutral', [350, 400, 450]],
  ] as const) {
    for (const capturedAtMs of times) {
      assert.equal(
        filter.push({ value, capturedAtMs, screenId: 'practice' }, capturedAtMs),
        undefined,
      )
    }
  }
})
