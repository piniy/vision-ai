import assert from 'node:assert/strict'
import test from 'node:test'
import { restingWave, waveFor, wavePath } from './wave.ts'

const share = 0.25
const both = { short: true, long: true }

test('the wave only ever grows during a hold and turns pointed exactly when a command is ready', () => {
  let previous = 0
  for (let step = 0; step <= 100; step += 1) {
    const fraction = step / 100
    const armed = fraction >= 1 ? 'long' : fraction >= share ? 'short' : 'none'
    const { depth, point } = waveFor({ armed, fraction }, both, share)
    assert.ok(depth >= previous, `shrinks at ${fraction}`)
    assert.equal(point === 1, armed !== 'none')
    previous = depth
  }
})

test('every shape uses the same path commands, so any two can be animated', () => {
  const commands = (path: string) => path.replace(/[^A-Z]/g, '')
  const ready = waveFor({ armed: 'long', fraction: 1 }, both, share)
  for (const direction of ['left', 'up', 'right'] as const) {
    assert.equal(commands(wavePath(direction, ready)), commands(wavePath(direction, restingWave)))
  }
})
