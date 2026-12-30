import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { calibrate, readDirection, type GazePoint } from './calibration.ts'

function face(x = 0, y = 0, roll = 0, blink = false) {
  const mesh = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5, z: 0 }))
  function put(index: number, dx: number, dy: number) {
    mesh[index] = {
      x: 0.5 + dx * Math.cos(roll) - dy * Math.sin(roll),
      y: 0.5 + dx * Math.sin(roll) + dy * Math.cos(roll),
      z: 0,
    }
  }
  put(10, 0, -0.2)
  put(152, 0, 0.2)
  put(1, 0, 0.08)
  put(33, -0.15, 0)
  put(133, -0.05, 0)
  put(362, 0.05, 0)
  put(263, 0.15, 0)
  put(159, -0.1, -0.02)
  put(145, -0.1, blink ? -0.02 : 0.02)
  put(386, 0.1, -0.02)
  put(374, 0.1, 0.02)
  put(468, -0.1 + x, y)
  put(473, 0.1 + x, y)
  return mesh
}

async function startWorker() {
  let mesh = face()
  const samples: (GazePoint | null)[] = []
  const self = {
    async onmessage(message: { data: unknown }) {
      assert.fail(`Worker did not register a handler for ${JSON.stringify(message)}`)
    },
    exports: {},
    postMessage(message: { type: string; point?: GazePoint | null }) {
      if (message.type === 'sample') {
        assert.notEqual(message.point, undefined)
        samples.push(message.point ?? null)
      }
      assert.notEqual(message.type, 'error')
    },
  }
  runInNewContext(readFileSync(new URL('../../public/gaze-worker.js', import.meta.url), 'utf8'), {
    self,
    AbortSignal,
    fetch: async () => new Response(new Uint8Array(1)),
    importScripts(path: string) {
      assert.equal(path, '/gaze-assets/vision-bundle.js')
      self.exports = {
        FaceLandmarker: {
          createFromOptions: () => ({ detectForVideo: () => ({ faceLandmarks: [mesh] }) }),
        },
        FilesetResolver: { forVisionTasks: () => ({}) },
      }
    },
  })
  await self.onmessage({ data: { type: 'start', mode: 'geometric' } })
  return async (nextMesh: ReturnType<typeof face>) => {
    mesh = nextMesh
    await self.onmessage({
      data: { frame: { width: 480, height: 480, close() {} }, capturedAtMs: 1, revision: 0 },
    })
    const point = samples.shift()
    if (point === undefined) assert.fail('Worker did not send a sample')
    return point
  }
}

test('geometric worker supplies a calibrated 3D signal with stable directions under roll', async () => {
  const sample = await startWorker()
  const rolled = await sample(face(0.025, 0, 0.25))
  const level = await sample(face(0.025, 0))
  assert.ok(rolled && level)
  assert.ok(Math.abs(rolled.x - level.x) < 1e-9)
  assert.ok(Math.abs(rolled.y - level.y) < 1e-9)

  async function pointAt(x = 0, y = 0) {
    const point = await sample(face(x, y))
    assert.ok(point)
    return point
  }
  const profile = calibrate({
    center: await pointAt(),
    leftEdge: await pointAt(-0.012),
    upEdge: await pointAt(0, -0.012),
    rightEdge: await pointAt(0.012),
    left: await pointAt(-0.025),
    up: await pointAt(0, -0.025),
    right: await pointAt(0.025),
  })
  assert.ok(profile)
  assert.equal(readDirection(profile, await sample(face(0.012))), 'transit')
  assert.equal(readDirection(profile, await sample(face(-0.025))), 'left')
  assert.equal(readDirection(profile, await sample(face(0, -0.025))), 'up')
  assert.equal(readDirection(profile, rolled), 'right')
})

test('geometric worker discards closed eyes and degenerate head geometry', async () => {
  const sample = await startWorker()
  assert.equal(await sample(face(0.025, 0, 0, true)), null)
  const degenerate = face()
  degenerate[152] = degenerate[10]
  assert.equal(await sample(degenerate), null)
})
