import { test } from 'node:test'
import assert from 'node:assert/strict'
import { appendFileSync, writeFileSync } from 'node:fs'
import { createFilter, type GazeSample } from './select-gesture.ts'

const trace = '.gesture-trace.jsonl'
writeFileSync(trace, '')
const values = { Z: 'neutral', K: 'left', A: 'up', R: 'right', X: 'unreadable' } as const
type Code = keyof typeof values

for (const n of [100, 150]) {
  function scenario(
    name: string,
    run: (step: typeof sample, change: () => void) => void,
    initialize = true,
  ) {
    const filter = createFilter({ neutralMs: n, selectMs: 150, menuMs: 600 }, 'a')
    let screenId = 'a'
    let last = -1
    let previous: Code = 'Z'
    const actions: unknown[] = []
    const cancellations: string[] = []

    function sample(
      code: Code,
      t: number,
      expected = '',
      now = t,
      fill = true,
      revision = screenId,
    ) {
      if (fill) {
        while (last >= 0 && last + 50 < t) sample(previous, last + 50, '', last + 50, false)
      }
      const input: GazeSample = { value: values[code], screenId: revision, capturedAtMs: t }
      const result = filter.push(input, now)
      if (result?.type === 'cancel') cancellations.push(result.reason)
      else if (result) actions.push(result)
      const actual = result?.type === 'cancel' ? result.reason : (result?.type ?? '')
      const row = { name, n, input, now, expected, actual, actions, cancellations }
      appendFileSync(trace, JSON.stringify(row) + '\n')
      assert.equal(actual, expected, JSON.stringify(row))
      if (result && result.type !== 'cancel') {
        assert.deepEqual(result, { type: expected, screenId, capturedAtMs: t })
      }
      if (revision === screenId) {
        last = t
        previous = code
      }
    }

    test(name + ' N=' + n, () => {
      if (initialize) {
        sample('Z', 0)
        sample('Z', 150)
      }
      run(sample, () => {
        screenId = 'b'
        filter.changeScreen(screenId)
        last = -1
      })
    })
  }

  for (const duration of [150, 300]) {
    scenario('left ' + duration, (step) => {
      const z = 200 + duration
      step('K', 200)
      step('Z', z)
      step('Z', z + n - 1)
      step('Z', z + n, 'select(1)')
      step('Z', z + n + 50)
    })
  }

  scenario('short left', (step) => {
    step('K', 200)
    step('Z', 349, 'short')
    step('Z', 349 + n)
  })
  for (const [duration, action] of [
    [149, 'short'],
    [150, 'select(2)'],
    [599, 'select(2)'],
    [600, 'menu'],
  ] as const) {
    scenario('up ' + duration, (step) => {
      const z = 200 + duration
      step('A', 200)
      step('Z', z, action === 'short' ? action : '')
      step('Z', z + n, action === 'short' ? '' : action)
      step('Z', z + n + 50)
    })
  }
  scenario(
    'initial neutral too short',
    (step) => {
      step('Z', 0)
      step('Z', n - 1)
      step('K', n)
      step('Z', n + 150)
      step('Z', 2 * n + 150)
    },
    false,
  )
  scenario('direct switch', (step) => {
    step('K', 200)
    step('R', 350, 'changed')
    step('Z', 500)
    step('Z', 500 + n)
  })
  for (const code of ['R', 'X'] as const) {
    scenario('interrupted confirmation ' + code, (step) => {
      step('K', 200)
      step('Z', 350)
      step('Z', 349 + n)
      step(code, 350 + n, code === 'X' ? 'lost' : 'changed')
      step('Z', 550)
      step('Z', 550 + n)
    })
  }
  scenario('recover hands free', (step) => {
    step('K', 200)
    step('X', 350, 'lost')
    step('K', 400)
    step('Z', 700)
    step('Z', 700 + n)
    step('K', 900)
    step('Z', 1050)
    step('Z', 1050 + n, 'select(1)')
  })
  for (const delta of [50, 51]) {
    scenario('age ' + delta, (step) => {
      step('K', 200)
      step('Z', 350)
      step('Z', 350 + n, delta === 50 ? 'select(1)' : 'time', 350 + n + delta)
    })
    scenario('gap ' + delta, (step) => {
      step('K', 200)
      step('K', 300)
      step('Z', 300 + delta, delta === 51 ? 'gap' : '', 300 + delta, false)
      step('Z', 300 + delta + n, delta === 50 ? 'select(1)' : '')
    })
  }
  for (const [t, now] of [
    [250, 280],
    [240, 280],
    [280, 275],
    [260, 265],
    [270.5, 280],
    [270, NaN],
  ]) {
    scenario('bad time ' + t + '/' + now, (step) => {
      step('K', 200)
      step('K', 250, '', 270)
      step('K', t, 'time', now, false)
      step('Z', 350, '', 350, false)
      step('Z', 350 + n)
    })
  }
  test('invalid thresholds N=' + n, () => {
    for (const selectMs of [0, -1, 0.5, 600, 601]) {
      assert.throws(() => createFilter({ selectMs, neutralMs: n, menuMs: 600 }, 'a'), RangeError)
    }
  })
  scenario('old screen ignored even during right', (step, change) => {
    step('K', 200)
    step('Z', 350)
    step('Z', 350 + n, 'select(1)')
    change()
    step('K', 200, '', 550, false, 'a')
    step('Z', 550)
    step('Z', 700)
    step('R', 750)
    step('R', 800)
    step('K', 200, '', 810, false, 'a')
    step('R', 850)
    step('Z', 900)
    step('Z', 900 + n, 'select(3)')
  })
  for (const code of ['R', 'X'] as const) {
    scenario('interruption before threshold ' + code, (step) => {
      step('K', 200)
      step('Z', 350)
      step(code, 349 + n, code === 'X' ? 'lost' : 'changed')
      step('Z', 550)
      step('Z', 550 + n)
    })
  }
}
