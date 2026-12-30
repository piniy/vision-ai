'use client'

import { useEffect, useRef, useState } from 'react'
import { startGazeSession, type GazeState } from '../../gaze/gaze-session'
import { webcamTiming, type GazeMode } from '../../gaze/webcam-timing'
import { createFilter, type Direction, type GazeSample } from '../../interaction/select-gesture'
import { CalibrationGuide } from '../../session/calibration-guide'

const modeLabels = {
  mobilegaze: 'MobileGaze · satu tatapan ke tengah',
  landmarks: 'MediaPipe · 7 titik kalibrasi',
  saccade: 'SaccadeJS · 12 titik kalibrasi',
  geometric: 'Geometri 3D · 7 titik, eksperimental',
} satisfies Record<GazeMode, string>
const directionNames: Record<GazeSample['value'], string> = {
  left: 'Kiri terbaca',
  up: 'Atas terbaca',
  right: 'Kanan terbaca',
  neutral: 'Tengah terbaca',
  transit: 'Di luar zona tengah dan perintah',
  unreadable: 'Dijeda. Kembali ke tengah saat siap.',
}
const everyDirection = ['left', 'up', 'right'] as const
const labels: Record<Direction, string> = { left: 'Kiri', up: 'Atas', right: 'Kanan' }
const placements: Record<Direction, string> = {
  left: 'left-3 top-1/2 -translate-y-1/2',
  up: 'left-1/2 top-3 -translate-x-1/2',
  right: 'right-3 top-1/2 -translate-y-1/2',
}
const actionNames = {
  'select(1)': 'Kiri',
  'select(2)': 'Atas',
  'select(3)': 'Kanan',
  'hold(1)': 'Tahan kiri',
  menu: 'Tahan atas',
  'hold(3)': 'Tahan kanan',
} as const
// Requested one at a time, so every hit and miss is measured against a known intent.
const requests = ['Kiri', 'Atas', 'Kanan', 'Tahan kiri', 'Tahan atas', 'Tahan kanan'] as const
const emptyScore = { hits: 0, misses: 0, last: 'Belum ada' }

function isGazeMode(value: string): value is GazeMode {
  return Object.hasOwn(modeLabels, value)
}

export function GazePractice() {
  const video = useRef<HTMLVideoElement>(null)
  const session = useRef<ReturnType<typeof startGazeSession> | null>(null)
  const [mode, setMode] = useState<GazeMode>('mobilegaze')
  const [gaze, setGaze] = useState<GazeState | null>(null)
  const [score, setScore] = useState(emptyScore)

  useEffect(() => {
    function resize() {
      session.current?.resized()
    }
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
      session.current?.close()
      session.current = null
    }
  }, [])

  function stop(message = 'Kamera dihentikan.') {
    session.current?.close()
    session.current = null
    setGaze({ phase: 'stopped', message })
  }

  function start() {
    if (!video.current || session.current) return
    if (!navigator.mediaDevices || !('requestVideoFrameCallback' in HTMLVideoElement.prototype)) {
      setGaze({ phase: 'stopped', message: 'Gunakan Chrome atau Edge melalui localhost.' })
      return
    }
    setScore(emptyScore)
    const filter = createFilter(webcamTiming[mode], 'practice', {
      short: everyDirection,
      long: everyDirection,
    })
    session.current = startGazeSession(video.current, mode, {
      state(state) {
        setGaze(state)
        if (state.phase === 'stopped') session.current = null
      },
      interrupted: () => void filter.interrupt(),
      sample(value, capturedAtMs, nowMs) {
        const result = filter.push({ value, screenId: 'practice', capturedAtMs }, nowMs)
        if (!result || result.type === 'cancel') return
        const last = actionNames[result.type]
        setScore((current) => {
          const isHit = last === requests[current.hits % requests.length]
          return {
            hits: current.hits + Number(isHit),
            misses: current.misses + Number(!isHit),
            last,
          }
        })
      },
    })
  }

  const isActive = gaze !== null && gaze.phase !== 'stopped'
  const isCalibrating = gaze?.phase === 'calibrating' || gaze?.phase === 'retry'

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex flex-wrap items-center gap-2">
          Mode pelacakan
          <select
            value={mode}
            onChange={({ target: { value } }) => {
              if (isGazeMode(value)) setMode(value)
            }}
            disabled={isActive}
            className="max-w-full rounded border border-frame px-3 py-2 focus-visible:outline-2"
          >
            {Object.entries(modeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={isActive ? () => stop() : start}
          className="rounded bg-action px-4 py-2 font-semibold text-action-foreground focus-visible:outline-2"
        >
          {isActive ? 'Hentikan kamera' : 'Mulai kamera'}
        </button>
        {isActive && (
          <button
            type="button"
            onClick={() => session.current?.recalibrate()}
            className="rounded border px-4 py-2 focus-visible:outline-2"
          >
            {mode === 'mobilegaze' ? 'Pusatkan ulang' : 'Ulang kalibrasi'}
          </button>
        )}
      </div>
      <p role="status" className="min-h-6 text-sm">
        {statusText(gaze)}
      </p>
      <video ref={video} muted playsInline className="hidden" />
      <section
        aria-label="Area latihan"
        className="relative grid min-h-80 flex-1 place-items-center rounded-xl border border-frame px-6 py-16"
      >
        {isCalibrating && <CalibrationGuide state={gaze} />}
        {gaze?.phase === 'tracking' && (
          <>
            {everyDirection.map((direction) => (
              <span
                key={direction}
                className={`absolute rounded border border-frame px-2 py-1 ${placements[direction]}`}
              >
                {labels[direction]}
              </span>
            ))}
            <div className="grid gap-3 text-center">
              <p className="text-3xl font-semibold">{requests[score.hits % requests.length]}</p>
              <p>
                Sesuai {score.hits} · salah {score.misses} · terakhir: {score.last}
              </p>
            </div>
          </>
        )}
        {!isActive && (
          <p className="max-w-md text-center leading-relaxed">
            Lakukan gestur yang diminta. Hitungan salah menunjukkan seberapa bisa kendali mata
            dipercaya di laptop ini.
          </p>
        )}
      </section>
    </>
  )
}

function statusText(gaze: GazeState | null) {
  if (!gaze) return 'Kamera belum aktif.'
  if (gaze.phase === 'loading' || gaze.phase === 'stopped') return gaze.message
  if (gaze.phase !== 'tracking') return ''
  return gaze.hasMoved
    ? 'Tengah layar belum terbaca. Kembali ke posisi awal.'
    : directionNames[gaze.value]
}
