import type { CSSProperties } from 'react'
import type { Direction, GestureProgress } from '../interaction/select-gesture'
import { iconFor } from './option-icons'
import type { Options } from './options'
import type { Chosen } from './use-gestures'

// Each direction keeps one color, so the eyes learn where to go.
const tones: Record<Direction, string> = {
  left: 'var(--color-left)',
  up: 'var(--color-up)',
  right: 'var(--color-right)',
}
const places: Record<Direction, string> = {
  left: 'left-2 top-1/2 -translate-y-1/2 items-center justify-items-start max-sm:top-[30%] sm:left-4',
  up: 'top-3 left-1/2 -translate-x-1/2 items-start justify-items-center',
  right:
    'right-2 top-1/2 -translate-y-1/2 items-center justify-items-end max-sm:top-[30%] sm:right-4',
}
const origins: Record<Direction, string> = {
  left: 'origin-left',
  up: 'origin-top',
  right: 'origin-right',
}
const lights: Record<Direction, string> = { left: '0% 50%', up: '50% 0%', right: '100% 50%' }

// Small at rest and a capsule while looked at. The direction of a glance is what counts, not the
// spot it lands on, so a key does not need to be large to be easy to choose.
export function EdgeOption({
  direction,
  options,
  progress,
  chosen,
  isQuiet,
  isRail,
  onChoose,
}: {
  direction: Direction
  options: Options
  progress: GestureProgress | undefined
  chosen: Chosen
  // While reading, only a dot stays until a gesture begins.
  isQuiet: boolean
  // Beside a PDF or video there is less room, and a key may never lie on the content.
  isRail: boolean
  onChoose: (length: 'short' | 'long', direction: Direction) => void
}) {
  const short = options.short[direction]
  const long = options.long[direction]
  if (!short && !long) return null
  const active = progress?.direction === direction ? progress : undefined
  const isReady = active !== undefined && active.armed !== 'none'
  // The label changes in place, so the key always names what looking back would do.
  const option = active?.armed === 'long' || !short ? long : short
  const label = option?.label ?? ''
  const isWord = label.length > 8
  const Icon = iconFor(label)
  const isDot = isQuiet || !short
  const pressed = chosen.count % 2 ? 'animate-press-odd' : 'animate-press-even'
  const fraction = active?.fraction ?? 0
  let shape = 'scale-75 border-transparent text-(--tone)'
  if (active) shape = 'border-line bg-surface shadow-xl shadow-ink/10 text-(--tone)'
  if (isReady) shape = 'border-transparent bg-(--tone) shadow-xl shadow-ink/10 text-surface'
  let size = 'whitespace-nowrap text-3xl sm:text-5xl'
  if (isWord) size = 'text-2xl sm:text-3xl'
  if (isRail) size = 'text-lg sm:text-2xl'

  return (
    <div
      className="contents"
      style={{ '--tone': tones[direction], '--light': lights[direction] } as CSSProperties}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(38%_62%_at_var(--light),var(--tone),transparent)] transition-opacity duration-200 ${isReady ? 'opacity-40' : active ? 'opacity-20' : 'opacity-0'}`}
      />
      <div
        className={`group absolute z-10 grid min-h-11 min-w-11 transition-opacity duration-150 motion-reduce:animate-none ${places[direction]} ${progress && !active ? 'opacity-15' : ''} ${chosen.direction === direction ? pressed : ''}`}
      >
        {isDot && !active && (
          <span
            aria-hidden="true"
            className="absolute size-3 rounded-full bg-(--tone) opacity-60 group-focus-within:opacity-0 group-hover:opacity-0"
          />
        )}
        <div
          className={`relative isolate overflow-hidden rounded-4xl border text-center transition-[scale,opacity,background-color] duration-200 ease-out focus-within:border-line focus-within:bg-surface motion-reduce:transition-none hover:border-line hover:bg-surface ${isRail ? 'max-w-[calc(15vw-0.5rem)]' : 'max-w-[42vw] sm:max-w-[22vw]'} ${direction === 'up' ? 'max-w-[60vw]! sm:max-w-[45vw]!' : ''} ${origins[direction]} ${shape} ${isDot && !active ? 'opacity-0 focus-within:opacity-100 hover:opacity-100' : ''}`}
        >
          {/* Pours in from the edge that is looked at, as the glance is held. */}
          {active && !isReady && (
            <span
              aria-hidden="true"
              className={`absolute inset-0 -z-10 bg-(--tone) opacity-30 ${origins[direction]}`}
              style={{ transform: `${direction === 'up' ? 'scaleY' : 'scaleX'}(${fraction})` }}
            />
          )}
          <button
            type="button"
            onClick={() => onChoose(short ? 'short' : 'long', direction)}
            className={`w-full leading-tight font-bold focus-visible:outline-4 focus-visible:-outline-offset-4 ${isRail ? 'px-2 py-3' : 'px-4 py-4 sm:px-6'} ${size}`}
          >
            {Icon && (
              <Icon
                aria-hidden="true"
                className={`size-[0.8em] ${direction === 'up' ? 'mr-[0.3em] inline align-[-0.08em]' : 'mx-auto mb-1 block'}`}
              />
            )}
            {label}
            {option?.detail && (
              <span className="block pt-1 text-lg font-normal tracking-wider sm:text-2xl">
                {option.detail}
              </span>
            )}
          </button>
          {short && long && (
            <button
              type="button"
              onClick={() => onChoose('long', direction)}
              className={`w-full px-4 pb-4 text-lg leading-tight focus-visible:outline-4 focus-visible:-outline-offset-4 ${active && active.armed !== 'long' ? 'block' : 'hidden'} ${active ? '' : 'group-focus-within:block group-hover:block'}`}
            >
              Tahan: {long.label}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
