import assert from 'node:assert/strict'
import { test } from 'node:test'
import { calibrationProgress } from './calibration-progress.ts'

test('calibration feedback waits for both enough time and enough samples', () => {
  assert.equal(calibrationProgress(1_399, 0), 0)
  assert.equal(calibrationProgress(1_850, 3), 50)
  assert.equal(calibrationProgress(2_300, 3), 50)
  assert.equal(calibrationProgress(2_300, 6), 100)
})
