import { join } from 'node:path'
import { GenerationConfig, OfflineTts } from 'sherpa-onnx-node'

// Supertonic 3, fetched by `npm run setup:speech`. Relative to apps/web, where Next runs.
const file = (name: string) => join(process.cwd(), 'models', 'supertonic', name)
const voice = 0

let engine: Promise<OfflineTts> | undefined

function load() {
  return OfflineTts.createAsync({
    model: {
      supertonic: {
        durationPredictor: file('duration_predictor.int8.onnx'),
        textEncoder: file('text_encoder.int8.onnx'),
        vectorEstimator: file('vector_estimator.int8.onnx'),
        vocoder: file('vocoder.int8.onnx'),
        ttsJson: file('tts.json'),
        unicodeIndexer: file('unicode_indexer.bin'),
        voiceStyle: file('voice.bin'),
      },
      numThreads: 4,
      provider: 'cpu',
    },
    maxNumSentences: 1,
  })
}

// Returns a mono 16-bit WAV of the sentence.
export async function speak(text: string) {
  engine ??= load().catch((error) => {
    engine = undefined
    throw error
  })
  const tts = await engine
  const { samples, sampleRate } = await tts.generateAsync({
    text,
    enableExternalBuffer: false,
    generationConfig: new GenerationConfig({ sid: voice, numSteps: 8, extra: { lang: 'id' } }),
  })
  return wav(samples, sampleRate)
}

function wav(samples: Float32Array, rate: number) {
  const data = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const tag = (at: number, text: string) =>
    [...text].forEach((letter, i) => data.setUint8(at + i, letter.charCodeAt(0)))
  tag(0, 'RIFF')
  data.setUint32(4, 36 + samples.length * 2, true)
  tag(8, 'WAVEfmt ')
  data.setUint32(16, 16, true)
  data.setUint16(20, 1, true)
  data.setUint16(22, 1, true)
  data.setUint32(24, rate, true)
  data.setUint32(28, rate * 2, true)
  data.setUint16(32, 2, true)
  data.setUint16(34, 16, true)
  tag(36, 'data')
  data.setUint32(40, samples.length * 2, true)
  samples.forEach((sample, i) =>
    data.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 0x7fff, true),
  )
  return data.buffer
}
