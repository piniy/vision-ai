// Downloads the Supertonic 3 voice model (about 145 MB). Run again to finish a broken download.
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const target = fileURLToPath(new URL('../models/supertonic/', import.meta.url))
const source =
  'https://huggingface.co/csukuangfj2/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/resolve/main/'
const files = [
  'duration_predictor.int8.onnx',
  'text_encoder.int8.onnx',
  'vector_estimator.int8.onnx',
  'vocoder.int8.onnx',
  'tts.json',
  'unicode_indexer.bin',
  'voice.bin',
  'LICENSE',
]

mkdirSync(target, { recursive: true })
for (const file of files) {
  console.log(file)
  execFileSync(
    'curl',
    ['-fL', '-C', '-', '--retry', '30', '--retry-all-errors', '-o', target + file, source + file],
    { stdio: 'inherit' },
  )
}
