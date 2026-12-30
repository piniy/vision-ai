import { createHash } from 'node:crypto'
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'

const assets = new URL('../public/gaze-assets/', import.meta.url)
const lexicon = new URL('../public/lexicon/', import.meta.url)
const sdk = new URL(import.meta.resolve('@mediapipe/tasks-vision'))
const onnx = new URL(import.meta.resolve('onnxruntime-web'))
const saccade = new URL(import.meta.resolve('@saccadejs/core'))
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')

async function prepareFile(name, source, checksum, folder = assets) {
  const file = new URL(name, folder)
  const cached = await readFile(file).catch(() => null)
  if (cached && digest(cached) === checksum) return
  const response = await fetch(source, { signal: AbortSignal.timeout(60_000) })
  if (!response.ok) throw new Error(`Unduhan ${name} gagal (${response.status})`)
  const bytes = Buffer.from(await response.arrayBuffer())
  if (digest(bytes) !== checksum) throw new Error(`Checksum ${name} berbeda`)
  await writeFile(file, bytes)
}

await mkdir(assets, { recursive: true })
await cp(new URL('wasm/', sdk), new URL('wasm/', assets), { recursive: true })
await cp(new URL('vision_bundle.cjs', sdk), new URL('vision-bundle.js', assets))
const onnxAssets = new URL('onnx/', assets)
await mkdir(onnxAssets, { recursive: true })
for (const file of [
  'ort.wasm.min.js',
  'ort-wasm-simd-threaded.mjs',
  'ort-wasm-simd-threaded.wasm',
  'ort.webgpu.min.js',
  'ort-wasm-simd-threaded.asyncify.mjs',
  'ort-wasm-simd-threaded.asyncify.wasm',
]) {
  await cp(new URL(file, onnx), new URL(file, onnxAssets))
}
const saccadeAssets = new URL('saccade/', assets)
await mkdir(saccadeAssets, { recursive: true })
await cp(saccade, new URL('index.js', saccadeAssets))
await cp(
  new URL('../models/eye_embedding.onnx', saccade),
  new URL('eye_embedding.onnx', saccadeAssets),
)
await Promise.all([
  prepareFile(
    'face-landmarker.task',
    'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
    '64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff',
  ),
  prepareFile(
    'mobileone-s0-gaze.onnx',
    'https://github.com/yakhyo/gaze-estimation/releases/download/weights/mobileone_s0_gaze.onnx',
    '8b4fdc4e3da44733c9a82e7776b411e4a39f94e8e285aee0fc85a548a55f7d9f',
  ),
  // Licence and credit: public/lexicon/ATTRIBUTION.txt
  prepareFile(
    'id_50k.txt',
    'https://raw.githubusercontent.com/hermitdave/FrequencyWords/bd9e23103f0a7f89b4c604ecf8638e6f62ee0211/content/2018/id/id_50k.txt',
    'f2eea0da9735b7040efbfa813f5f875ec931de5a0ec70a6f28213ea60a87bb38',
    lexicon,
  ),
])
console.log('Aset kamera dan daftar kata siap di apps/web/public.')
