import { Space } from 'lucide-react'
import { motion } from 'motion/react'
import type { Direction, Glance, Letter, Action } from './screens'

export type Look = { direction: Direction; stage: 'seen' | 'short' | 'long' }
export const holdSeconds = { short: 0.2, long: 0.8 }
const spring = { type: 'spring', visualDuration: 0.26, bounce: 0.35 } as const

const tones: Record<Direction, string> = {
  left: 'var(--color-left)',
  up: 'var(--color-up)',
  right: 'var(--color-right)',
}
const places: Record<Direction, string> = {
  left: 'left-6 top-1/2 -translate-y-1/2',
  up: 'top-6 left-1/2 -translate-x-1/2',
  right: 'right-6 top-1/2 -translate-y-1/2',
}
const lights: Record<Direction, string> = {
  left: 'at 0% 50%',
  up: 'at 50% 0%',
  right: 'at 100% 50%',
}

export function EdgeKey({
  direction,
  option,
  look,
  isHidden,
}: {
  direction: Direction
  option: { short?: Glance; long?: Action } | undefined
  look: Look | null
  // While the eyes cannot be read, nothing may look selectable.
  isHidden: boolean
}) {
  const { short, long } = option ?? {}
  if (!short && !long) return null
  const stage = look?.direction === direction ? look.stage : undefined
  const isReady = stage === 'short' || stage === 'long'
  const shown = stage === 'long' || !short ? long! : short
  // Hold-only screens are for reading, so nothing but a dot stays until a glance begins.
  const isDot = !short && !stage
  const tone = tones[direction]

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(38% 62% ${lights[direction]}, ${tone}, transparent)` }}
        initial={false}
        animate={{ opacity: stage ? (isReady ? 0.4 : 0.2) : 0 }}
        transition={{ duration: 0.2 }}
      />
      <motion.div
        className={`absolute z-10 ${places[direction]}`}
        initial={false}
        animate={{ opacity: isHidden ? 0 : look && !stage ? 0.12 : 1 }}
        transition={{ duration: 0.12 }}
      >
        {isDot ? (
          <motion.span
            layoutId={`capsule-${direction}`}
            transition={spring}
            className="block size-2.5"
            style={{ background: tone, borderRadius: 999, opacity: 0.6 }}
          />
        ) : (
          <div
            className={`relative grid justify-items-center gap-2 ${stage ? 'px-7 py-5' : 'px-2 py-2'}`}
            style={{ color: isReady ? 'var(--color-page)' : tone }}
          >
            <motion.div
              layoutId={`capsule-${direction}`}
              transition={spring}
              className={`absolute inset-0 -z-10 overflow-hidden ${stage ? 'border border-rim bg-glass shadow-xl shadow-ink/10 backdrop-blur-xl backdrop-saturate-150' : ''}`}
              style={{ borderRadius: 36 }}
            >
              {stage && (
                <Fill
                  direction={direction}
                  tone={tone}
                  seconds={short ? holdSeconds.short : holdSeconds.long}
                />
              )}
            </motion.div>
            {'letters' in shown ? (
              <Letters rows={shown.letters} isLarge={Boolean(stage)} isWide={direction === 'up'} />
            ) : (
              <motion.span
                key={shown.label}
                layout
                transition={spring}
                className={`flex items-center font-semibold whitespace-nowrap ${stage ? `gap-3 text-3xl ${direction === 'up' ? '' : 'flex-col'}` : 'gap-2 text-xl'}`}
              >
                {shown.icon && (
                  <shown.icon aria-hidden="true" className="size-[1.15em]" strokeWidth={2.2} />
                )}
                <span>
                  {shown.label}
                  {shown.detail && (
                    <span className="block text-[0.8em] font-normal">{shown.detail}</span>
                  )}
                </span>
              </motion.span>
            )}
            {stage && stage !== 'long' && short && long && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="relative flex items-center gap-2 text-lg whitespace-nowrap"
              >
                {long.icon && <long.icon aria-hidden="true" className="size-5" />} Tahan: {long.label}
              </motion.span>
            )}
          </div>
        )}
      </motion.div>
    </>
  )
}

// Pours in from the edge being looked at, as fast as the hold itself.
function Fill({ direction, tone, seconds }: { direction: Direction; tone: string; seconds: number }) {
  const axis = direction === 'up' ? 'scaleY' : 'scaleX'
  return (
    <motion.span
      className="absolute inset-0"
      style={{
        background: tone,
        originX: direction === 'right' ? 1 : 0,
        originY: 0,
      }}
      initial={{ [axis]: 0 }}
      animate={{ [axis]: 1 }}
      transition={{ duration: seconds, ease: 'linear' }}
    />
  )
}

function Letters({
  rows,
  isLarge,
  isWide,
}: {
  rows: Letter[][]
  isLarge: boolean
  // Above the text there is width to spare but little height.
  isWide: boolean
}) {
  const count = rows.flat().length
  const size =
    count === 9
      ? isLarge
        ? 'text-4xl'
        : 'text-xl'
      : count > 1
        ? isLarge
          ? 'text-6xl'
          : 'text-3xl'
        : isLarge
          ? 'text-8xl'
          : 'text-5xl'
  return (
    <span className={`font-semibold ${isWide ? 'flex gap-[0.6em]' : 'grid'} ${size}`}>
      {rows.map((row) => (
        <span key={row[0].id} className="flex justify-center">
          {row.map(({ id, char }) => (
            <motion.span
              key={id}
              layoutId={id}
              transition={spring}
              className="grid w-[1.35em] place-items-center leading-snug"
            >
              {char === ' ' ? <Space aria-label="spasi" className="size-[0.8em]" /> : char}
            </motion.span>
          ))}
        </span>
      ))}
    </span>
  )
}
