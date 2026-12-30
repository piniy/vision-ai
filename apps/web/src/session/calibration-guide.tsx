import type { Target } from '../gaze/calibration'
import type { CalibrationState } from '../gaze/calibration-run'

const positions: Record<Target, string> = {
  center: 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
  upLeft: 'left-3 top-3',
  upRight: 'right-3 top-3',
  downLeft: 'bottom-3 left-3',
  down: 'bottom-3 left-1/2 -translate-x-1/2',
  downRight: 'bottom-3 right-3',
  leftEdge: 'left-3 top-1/2 -translate-y-1/2',
  upEdge: 'left-1/2 top-3 -translate-x-1/2',
  rightEdge: 'right-3 top-1/2 -translate-y-1/2',
  left: 'left-3 top-1/2 -translate-y-1/2',
  up: 'left-1/2 top-3 -translate-x-1/2',
  right: 'right-3 top-1/2 -translate-y-1/2',
}
const outerArrows: Partial<Record<Target, string>> = { left: '←', up: '↑', right: '→' }

export function CalibrationGuide({
  state,
}: {
  state: Exclude<CalibrationState, { phase: 'tracking' }>
}) {
  if (state.phase === 'retry') {
    return (
      <p role="status" className="max-w-xl text-center text-2xl">
        Lirikan ke luar layar terbaca mirip dengan tatapan ke tepi. Kalibrasi mulai lagi sebentar
        lagi. Lirik lebih jauh saat panah muncul.
      </p>
    )
  }
  const { target } = state
  const arrow = outerArrows[target]
  return (
    <>
      <span
        aria-hidden="true"
        className={`absolute grid place-items-center rounded-full bg-action text-action-foreground ${positions[target]} ${arrow ? 'size-14 text-3xl font-bold' : 'size-6'}`}
      >
        {arrow}
      </span>
      <div className="absolute inset-x-12 top-1/4 grid justify-items-center gap-3 text-center">
        <p role="status" className="text-2xl">
          {!state.isVisible
            ? 'Mata belum terbaca. Lanjut sendiri saat mata terlihat lagi.'
            : arrow
              ? 'Lirik ke arah panah sampai melewati tepi layar.'
              : state.isSteady === false
                ? 'Duduk menghadap laptop, lalu tahan tatapan di titik biru.'
                : 'Lihat titik biru.'}
        </p>
        <progress
          aria-label={`Posisi ${state.index + 1} dari ${state.count}`}
          value={state.progress}
          max={100}
          className="h-2 w-40 accent-action"
        />
      </div>
    </>
  )
}
