import assert from 'node:assert/strict'
import test from 'node:test'
import { optionsFor } from './options.ts'
import { initialSession, reduce, type Session } from './session.ts'

const options = (session: Session) => optionsFor(session, [])

test('a new sensitivity is tried first and confirmed afterwards', () => {
  let session: Session = { ...initialSession, area: 'vision', screen: 'sensitivity' }
  assert.equal(options(session).short.right?.label, 'Tinggi')
  session = reduce(session, { type: 'tryPreset', preset: 'high' })
  assert.equal(session.screen, 'trial')
  assert.equal(options(session).short.left?.label, 'Coba')
  assert.deepEqual(options(session).long, {})
  session = reduce(session, { type: 'endTrial' })
  assert.equal(session.screen, 'trialConfirm')
  const { short } = options(session)
  assert.deepEqual([short.left?.label, short.up?.label, short.right?.label], ['Pakai', 'Batal', 'Coba lagi'])
  assert.deepEqual(short.left?.action, { type: 'savePreset', preset: 'high' })
})

test('the panel leads to every setting, and holding left goes back one level', () => {
  const panel: Session = { ...initialSession, area: 'vision', screen: 'panel', panelFrom: 'type' }
  assert.equal(options(panel).short.right?.label, 'Setting')
  const settings: Session = { ...panel, screen: 'settings' }
  assert.equal(options(settings).long.left?.label, 'Kembali')
  assert.equal(options(settings).long.up, undefined)
  const calibration: Session = { ...panel, screen: 'calibration' }
  assert.deepEqual(options(calibration).short.right?.action, {
    type: 'recalibrate',
    method: 'full',
  })
})
