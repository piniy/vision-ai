import type { CSSProperties } from 'react'
import type { Direction, GestureProgress } from '../interaction/select-gesture'
import type { Options } from './options'
import type { Chosen } from './use-gestures'

// Each direction keeps one color, so the eyes learn where to go.
const tones: Record<Direction, string> = {
  left: 'var(--color-left)',
  up: 'var(--color-up)',
  right: 'var(--color-right)',
}
// The screen edges are the keys.
const edges: Record<Direction, string> = {
  left: 'left-0 inset-y-0 w-[23%] rounded-r-[2.5rem]',
  up: 'left-[26%] right-[26%] top-0 h-[28dvh] rounded-b-[2.5rem]',
  right: 'right-0 inset-y-0 w-[23%] rounded-l-[2.5rem]',
}
// Around PDFs and videos the keys narrow to rails, so nothing ever lies on the content.
const rails: Record<Direction, string> = {
  left: 'left-0 inset-y-0 w-[15%] rounded-r-3xl',
  up: 'left-[17%] right-[17%] top-0 h-[16dvh] rounded-b-3xl',
  right: 'right-0 inset-y-0 w-[15%] rounded-l-3xl',
}
const notches: Record<Direction, string> = {
  left: 'left-0 top-1/2 h-20 w-1.5 -translate-y-1/2 rounded-r-full',
  up: 'left-1/2 top-0 h-1.5 w-20 -translate-x-1/2 rounded-b-full',
  right: 'right-0 top-1/2 h-20 w-1.5 -translate-y-1/2 rounded-l-full',
}
const arrows: Record<Direction, string> = { left: '←', up: '↑', right: '→' }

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
  // While reading, only a notch stays until a gesture begins.
  isQuiet: boolean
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
  const pressed = chosen.count % 2 ? 'animate-press-odd' : 'animate-press-even'

  return (
    <>
      {isQuiet && (
        <span
          aria-hidden="true"
          className={`absolute bg-(--tone) ${notches[direction]}`}
          style={{ '--tone': tones[direction] } as CSSProperties}
        />
      )}
      <div
        style={{ '--tone': tones[direction] } as CSSProperties}
        className={`absolute z-10 isolate flex flex-col items-center justify-center overflow-hidden text-center transition-opacity duration-150 focus-within:opacity-100 hover:opacity-100 motion-reduce:animate-none ${isRail ? rails[direction] : edges[direction]} ${isReady ? 'bg-(--tone) text-surface' : 'bg-[color-mix(in_srgb,var(--tone)_12%,var(--color-surface))] text-(--tone)'} ${isQuiet && !progress ? 'opacity-0' : ''} ${chosen.direction === direction ? pressed : ''}`}
      >
        {/* Fills as the glance is held. */}
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 origin-bottom bg-(--tone) opacity-30"
          style={{ transform: `scaleY(${active?.fraction ?? 0})` }}
        />
        <button
          type="button"
          onClick={() => onChoose(short ? 'short' : 'long', direction)}
          className="w-full px-2 py-2 wrap-break-word focus-visible:outline-4 focus-visible:-outline-offset-4"
        >
          <span aria-hidden="true" className="block text-xl leading-tight">
            {arrows[direction]}
          </span>
          <span
            key={label}
            className={`block animate-appear leading-tight font-bold motion-reduce:animate-none ${isRail ? 'text-base sm:text-xl' : isWord ? 'text-lg sm:text-3xl' : 'whitespace-nowrap text-[clamp(1.5rem,min(4.6vw,7dvh),3.75rem)]'}`}
          >
            {label}
          </span>
          {option?.detail && (
            <span className="block pt-2 text-sm tracking-widest sm:text-xl">{option.detail}</span>
          )}
          {!short && <span className="block pt-1 text-base sm:text-lg">Tahan</span>}
        </button>
        {short && long && (
          <button
            type="button"
            onClick={() => onChoose('long', direction)}
            className={`w-full px-3 pb-3 text-sm leading-tight focus-visible:outline-4 focus-visible:-outline-offset-4 sm:text-lg ${active?.armed === 'long' ? 'invisible' : ''}`}
          >
            Tahan: {long.label}
          </button>
        )}
      </div>
    </>
  )
}
