/* global importScripts, ort */
let landmarker
let gazeModel
let eyeModel
let saccade
let frameCanvas
let faceCanvas
let useGeometry = false
const faceSize = 448
const pixelCount = faceSize * faceSize
let startupStage = 'sdk'

function progress(stage) {
  startupStage = stage
  self.postMessage({ type: 'progress', stage })
}

async function loadModel(name) {
  const response = await fetch(`/gaze-assets/${name}`, { signal: AbortSignal.timeout(45000) })
  if (!response.ok) throw new Error(`${name} HTTP ${response.status}`)
  return new Uint8Array(await response.arrayBuffer())
}

async function initialize(mode) {
  useGeometry = mode === 'geometric'
  // MediaPipe's classic worker loader uses importScripts for its WASM runtime.
  progress('sdk')
  self.exports = {}
  importScripts('/gaze-assets/vision-bundle.js')
  const { FaceLandmarker, FilesetResolver } = self.exports
  if (mode === 'mobilegaze') importScripts('/gaze-assets/onnx/ort.wasm.min.js')
  if (mode === 'saccade') {
    importScripts('/gaze-assets/onnx/ort.webgpu.min.js')
    saccade = await import('/gaze-assets/saccade/index.js')
  }
  progress('model')
  const [modelAssetBuffer, angularModel, eyeWeights] = await Promise.all([
    loadModel('face-landmarker.task'),
    mode === 'mobilegaze' ? loadModel('mobileone-s0-gaze.onnx') : null,
    mode === 'saccade' ? loadModel('saccade/eye_embedding.onnx') : null,
  ])
  progress('runtime')
  const files = await FilesetResolver.forVisionTasks('/gaze-assets/wasm')
  landmarker = await FaceLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetBuffer, delegate: 'CPU' },
    runningMode: 'VIDEO',
    numFaces: 1,
  })
  if (!angularModel && !eyeWeights) return
  ort.env.wasm.wasmPaths = `${self.location.origin}/gaze-assets/onnx/`
  ort.env.wasm.numThreads = 1
  if (eyeWeights) return startEyeModel(eyeWeights)
  gazeModel = await ort.InferenceSession.create(angularModel, { executionProviders: ['wasm'] })
  faceCanvas = new OffscreenCanvas(faceSize, faceSize).getContext('2d', {
    willReadFrequently: true,
  })
  if (!faceCanvas) throw new Error('Canvas crop unavailable')
  const started = performance.now()
  await inferAngles(new Float32Array(3 * pixelCount))
  return { warmupMs: Math.round(performance.now() - started) }
}

self.onmessage = async ({ data }) => {
  if (data.type === 'start') {
    try {
      const details = await initialize(data.mode)
      self.postMessage({ type: 'ready', ...details })
    } catch (error) {
      self.postMessage({ type: 'error', stage: startupStage, message: error.message })
    }
    return
  }

  const { frame, capturedAtMs, revision } = data
  try {
    const result = landmarker.detectForVideo(frame, capturedAtMs)
    const mesh = result.faceLandmarks[0]
    const aspect = frame.width / frame.height
    const landmarks = mesh ? eyePoint(mesh, aspect) : null
    const point = landmarks && useGeometry ? geometricPoint(mesh, aspect, landmarks) : landmarks
    const angles = point && gazeModel ? await predictAngles(frame, mesh) : null
    const eye = point && eyeModel ? await embedEyes(frame, mesh) : null
    self.postMessage({
      type: 'sample',
      // Without an eye image SaccadeJS has nothing to read, however good the landmarks are.
      point: eyeModel && !eye ? null : point,
      angles,
      eye,
      capturedAtMs,
      revision,
    })
  } catch (error) {
    self.postMessage({ type: 'error', stage: 'frame', message: error.message })
  } finally {
    frame.close()
  }
}

// Eye model from SaccadeJS (MIT), https://github.com/jspsych/saccadejs
async function startEyeModel(weights) {
  let failure
  for (const provider of ['webgpu', 'wasm']) {
    try {
      eyeModel = await ort.InferenceSession.create(weights, { executionProviders: [provider] })
      const blank = new Uint8Array(saccade.EYE_W * saccade.EYE_H)
      // The first run compiles the graph, so only the second one says how fast frames will be.
      await runEyeModel(blank)
      const started = performance.now()
      await runEyeModel(blank)
      return { provider, warmupMs: Math.round(performance.now() - started) }
    } catch (error) {
      failure = error
      eyeModel = undefined
    }
  }
  throw failure
}

async function embedEyes(frame, mesh) {
  const { width, height } = frame
  if (frameCanvas?.canvas.width !== width || frameCanvas.canvas.height !== height) {
    frameCanvas = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true })
  }
  frameCanvas.drawImage(frame, 0, 0)
  const rgba = frameCanvas.getImageData(0, 0, width, height).data
  const crop = saccade.extractEyeCrop(rgba, width, height, mesh)
  return crop && runEyeModel(crop.data)
}

async function runEyeModel(pixels) {
  const shape = [1, saccade.EYE_H, saccade.EYE_W, 1]
  const output = await eyeModel.run({
    eye_image: new ort.Tensor('float32', Float32Array.from(pixels), shape),
  })
  return {
    embedding: Float32Array.from(output.embedding.data),
    weight: output.cal_weight.data[0],
  }
}

function predictAngles(frame, mesh) {
  let minX = 1
  let minY = 1
  let maxX = 0
  let maxY = 0
  for (const { x, y } of mesh) {
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x)
    maxY = Math.max(maxY, y)
  }
  const left = Math.max(0, minX) * frame.width
  const top = Math.max(0, minY) * frame.height
  const width = Math.min(frame.width, maxX * frame.width) - left
  const height = Math.min(frame.height, maxY * frame.height) - top
  if (width < 16 || height < 16) return null
  faceCanvas.drawImage(frame, left, top, width, height, 0, 0, faceSize, faceSize)
  const rgba = faceCanvas.getImageData(0, 0, faceSize, faceSize).data
  const input = new Float32Array(3 * pixelCount)
  for (let i = 0; i < pixelCount; i += 1) {
    input[i] = (rgba[i * 4] / 255 - 0.485) / 0.229
    input[pixelCount + i] = (rgba[i * 4 + 1] / 255 - 0.456) / 0.224
    input[2 * pixelCount + i] = (rgba[i * 4 + 2] / 255 - 0.406) / 0.225
  }
  return inferAngles(input)
}

async function inferAngles(input) {
  const tensor = new ort.Tensor('float32', input, [1, 3, faceSize, faceSize])
  const { yaw, pitch } = await gazeModel.run({ input: tensor })
  return { yawDeg: decodeAngle(yaw.data), pitchDeg: decodeAngle(pitch.data) }
}

function decodeAngle(logits) {
  const peak = Math.max(...logits)
  let weightSum = 0
  let weightedAngle = 0
  for (const [index, logit] of logits.entries()) {
    const weight = Math.exp(logit - peak)
    weightSum += weight
    weightedAngle += (index * 4 - 180) * weight
  }
  return weightedAngle / weightSum
}

function eyePoint(mesh, aspect) {
  if (mesh.length < 478) return null
  const left = measureEye(mesh, aspect, 33, 133, 159, 145, 468)
  const right = measureEye(mesh, aspect, 362, 263, 386, 374, 473)
  if (!left || !right) return null
  const eyeLine = measureEye(mesh, aspect, 33, 263, 159, 145, 1, false)
  return {
    x: (left.x + right.x) / 2,
    y: (left.y + right.y) / 2,
    yaw: eyeLine.x,
    pitch: eyeLine.y,
    size: eyeLine.width,
  }
}

function measureEye(mesh, aspect, first, last, upper, lower, center, checkBlink = true) {
  const a = mesh[first]
  const b = mesh[last]
  const dx = (b.x - a.x) * aspect
  const dy = b.y - a.y
  const width = Math.hypot(dx, dy)
  if (width < 0.025) return null
  const lidX = (mesh[lower].x - mesh[upper].x) * aspect
  const lidY = mesh[lower].y - mesh[upper].y
  if (checkBlink && (dx * lidY - dy * lidX) / width ** 2 < 0.13) return null
  const x = (mesh[center].x - (a.x + b.x) / 2) * aspect
  const y = mesh[center].y - (a.y + b.y) / 2
  return { x: (dx * x + dy * y) / width ** 2, y: (dx * y - dy * x) / width ** 2, width }
}

// Head-relative gaze inspired by JEOresearch/EyeTracker (MIT).
// Face Landmarker uses image-relative depth, so these vectors are not metric.
function geometricPoint(mesh, aspect, pose) {
  function vertex(index) {
    const { x, y, z } = mesh[index]
    return [x * aspect, y, z * aspect]
  }

  const horizontal = unitVector(subtract(vertex(263), vertex(33)))
  const faceDown = unitVector(subtract(vertex(152), vertex(10)))
  if (!horizontal || !faceDown) return null
  const depth = unitVector(cross(horizontal, faceDown), 0.1)
  if (!depth || depth[2] <= 0) return null
  const vertical = cross(depth, horizontal)

  function eyeRay(outer, inner, irisIndex) {
    const a = vertex(outer)
    const b = vertex(inner)
    // Approximate the center half an eye width behind the canthus midpoint.
    const radius = Math.hypot(...subtract(a, b)) / 2
    const center = a.map((coordinate, i) => (coordinate + b[i]) / 2 + radius * depth[i])
    const ray = unitVector(subtract(vertex(irisIndex), center))
    return ray && dot(ray, depth) < -0.1 ? ray : null
  }

  const left = eyeRay(33, 133, 468)
  const right = eyeRay(263, 362, 473)
  if (!left || !right || !Object.values(pose).every(Number.isFinite)) return null
  const average = left.map((coordinate, i) => (coordinate + right[i]) / 2)
  return { ...pose, x: dot(average, horizontal) / 2, y: dot(average, vertical) / 2 }
}

function subtract(a, b) {
  return a.map((coordinate, i) => coordinate - b[i])
}

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}

function unitVector(vector, minimumLength = 1e-6) {
  const length = Math.hypot(...vector)
  return Number.isFinite(length) && length > minimumLength
    ? vector.map((coordinate) => coordinate / length)
    : null
}
