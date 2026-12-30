import type { GazePoint } from './calibration'
import type { EyeEmbedding } from './calibration-method'
import type { GazeAngles } from './angular-direction'
import { webcamTiming, type GazeMode } from './webcam-timing'

type Sample = {
  type: 'sample'
  point: GazePoint | null
  angles?: GazeAngles | null
  eye?: EyeEmbedding | null
  capturedAtMs: number
  revision: number
}
const startupMessages = {
  worker: 'Menyiapkan worker kamera lokal',
  sdk: 'Memuat SDK MediaPipe lokal',
  model: 'Memuat bobot model dari server lokal',
  runtime: 'Menyiapkan runtime WASM dan model kamera',
} as const
const missingAssets =
  'Aset model lokal gagal dimuat. Jalankan npm run gaze:setup lalu muat ulang halaman.'
// Three samples must fit in one short glance.
const slowestEyeModelMs = 100
type StartupStage = keyof typeof startupMessages
type WorkerResult =
  | Sample
  | { type: 'ready'; warmupMs?: number }
  | { type: 'progress'; stage: StartupStage }
  | { type: 'error'; stage: StartupStage | 'frame'; message: string }

export function openCamera(
  video: HTMLVideoElement,
  mode: GazeMode,
  callbacks: {
    // Runs once the worker is ready and before the camera opens.
    prepare(): Promise<void>
    ready(): void
    status(message: string): void
    sample(sample: Sample, nowMs: number): void
    suspend(): void
    error(message: string): void
  },
) {
  const worker = new Worker('/gaze-worker.js')
  let stream: MediaStream | undefined
  let closed = false
  let frameId: number | undefined
  let revision = 0
  let pendingAt: number | undefined
  let lastResult: number | undefined
  let startupStage: StartupStage = 'worker'
  const { maxAgeMs } = webcamTiming[mode]

  const watchdog = window.setInterval(() => {
    const now = performance.now()
    if (pendingAt !== undefined && now - pendingAt > 2000) {
      fail('Pemrosesan kamera terhenti. Coba mulai ulang.')
    } else if (lastResult !== undefined && now - lastResult > maxAgeMs + 80) {
      invalidate()
    }
  }, 100)
  const startup = window.setTimeout(() => {
    fail(`${startupMessages[startupStage]} melebihi 60 detik. Muat ulang halaman lalu coba lagi.`)
  }, 60_000)

  function invalidate() {
    revision += 1
    lastResult = undefined
    callbacks.suspend()
  }

  async function capture() {
    if (closed) return
    frameId = video.requestVideoFrameCallback(capture)
    if (pendingAt !== undefined || document.hidden) return

    const capturedAtMs = Math.floor(performance.now())
    const frameRevision = revision
    pendingAt = capturedAtMs
    try {
      const frame = await createImageBitmap(video)
      if (closed || frameRevision !== revision || document.hidden) {
        frame.close()
        pendingAt = undefined
        return
      }
      worker.postMessage({ type: 'frame', frame, capturedAtMs, revision: frameRevision }, [frame])
    } catch {
      fail('Frame kamera tidak dapat dibaca. Coba mulai ulang.')
    }
  }

  async function startVideo() {
    try {
      await callbacks.prepare()
    } catch {
      fail(missingAssets)
    }
    if (closed) return
    window.clearTimeout(startup)
    callbacks.status('Model siap. Izinkan kamera jika browser meminta izin.')
    try {
      const camera = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } },
        audio: false,
      })
      if (closed) {
        camera.getTracks().forEach((track) => track.stop())
        return
      }
      stream = camera
      stream.getVideoTracks().forEach((track) => {
        track.addEventListener('ended', () =>
          fail('Kamera terputus. Hubungkan kamera dan coba lagi.'),
        )
        track.addEventListener('mute', invalidate)
      })
      video.srcObject = stream
      await video.play()
      if (closed) return
      callbacks.ready()
      frameId = video.requestVideoFrameCallback(capture)
    } catch (error) {
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        fail('Izin kamera ditolak. Izinkan kamera di browser lalu coba lagi.')
      } else {
        fail('Kamera tidak tersedia. Periksa sambungan atau aplikasi lain yang menggunakannya.')
      }
    }
  }

  function close() {
    if (closed) return
    closed = true
    window.clearInterval(watchdog)
    window.clearTimeout(startup)
    document.removeEventListener('visibilitychange', invalidate)
    if (frameId !== undefined) video.cancelVideoFrameCallback(frameId)
    worker.terminate()
    stream?.getTracks().forEach((track) => track.stop())
    video.srcObject = null
  }

  function fail(message: string) {
    if (closed) return
    close()
    callbacks.error(message)
  }

  worker.onmessage = ({ data }: MessageEvent<WorkerResult>) => {
    if (closed) return
    if (data.type === 'ready') {
      if (mode === 'saccade' && (data.warmupMs ?? 0) > slowestEyeModelMs) {
        fail(
          `SaccadeJS butuh ${data.warmupMs} ms per gambar di browser ini, terlalu lambat untuk lirikan. Pakai mode MediaPipe.`,
        )
        return
      }
      void startVideo()
    } else if (data.type === 'progress') {
      startupStage = data.stage
      callbacks.status(`${startupMessages[startupStage]}…`)
    } else if (data.type === 'error') {
      console.warn(`Vision AI: ${data.stage}: ${data.message}`)
      if (data.stage === 'sdk' || data.stage === 'model') {
        fail(missingAssets)
      } else if (data.stage === 'frame') {
        fail('Model gagal membaca frame kamera. Hentikan dan mulai kamera lagi.')
      } else {
        fail('Runtime model kamera gagal dimulai. Muat ulang halaman lalu coba lagi.')
      }
    } else if (data.type === 'sample') {
      pendingAt = undefined
      if (data.revision !== revision || document.hidden || stream?.getVideoTracks()[0]?.muted)
        return
      const now = Math.floor(performance.now())
      if (now - data.capturedAtMs > maxAgeMs) {
        invalidate()
        return
      }
      lastResult = now
      callbacks.sample(data, now)
    }
  }
  worker.onerror = () => fail('Worker kamera gagal dijalankan. Muat ulang halaman lalu coba lagi.')
  document.addEventListener('visibilitychange', invalidate)
  worker.postMessage({ type: 'start', mode })
  return { close, invalidate }
}
