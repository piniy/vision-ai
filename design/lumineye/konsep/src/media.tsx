import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Iris } from './iris'
import { Scene } from './moon'
import { videos } from './samples'
import { clock, jumpRange, type Session } from './screens'

const spring = { type: 'spring', visualDuration: 0.32, bounce: 0.15 } as const
const shareOf = ({ seconds, video }: Session) => seconds / videos[video].seconds

// The neighbours peek out on their own side, so left and right are visible before a glance.
export function Shelf({
  count,
  at,
  offset,
  className,
  children,
}: {
  count: number
  at: number
  offset: number
  className: string
  children: (index: number) => ReactNode
}) {
  return (
    <div className={`relative ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <motion.div
          key={i}
          aria-hidden={i !== at}
          className="absolute inset-0"
          initial={false}
          animate={{
            x: (i - at) * offset,
            scale: i === at ? 1 : 0.6,
            opacity: i === at ? 1 : Math.abs(i - at) === 1 ? 0.3 : 0,
          }}
          style={{ zIndex: i === at ? 1 : 0 }}
          transition={spring}
        >
          {children(i)}
        </motion.div>
      ))}
    </div>
  )
}

// Everything the app says stays under the frame. The YouTube player may not be covered.
export function Player({
  session,
  isLooking,
  status,
}: {
  session: Session
  isLooking: boolean
  status: string
}) {
  const { screen, video, seconds } = session
  const { title, seconds: total } = videos[video]
  const isWaiting = screen === 'playerOpening' || screen === 'buffering'
  let line = status || session.notice || title
  if (screen === 'playerOpening') line = 'Menyiapkan video'
  if (screen === 'buffering') line = 'Menunggu internet, video lanjut sendiri'
  if (screen === 'pausing') line = 'Menjeda video'
  return (
    <motion.div
      className="flex h-full w-full flex-col items-center gap-4"
      // Steps back while a glance is held, so no key ever lies on the player.
      animate={{ scale: isLooking ? 0.78 : 1, y: isLooking ? 36 : 0 }}
      transition={spring}
    >
      <div className="grid min-h-0 w-full flex-1 place-items-center [container-type:size]">
        <motion.div
          layoutId="player"
          transition={spring}
          className="aspect-video"
          style={{ width: 'min(100cqw, 100cqh * 16 / 9)' }}
        >
          <Scene share={shareOf(session)} isDim={screen === 'playerOpening'} />
        </motion.div>
      </div>
      <div className="grid w-full max-w-4xl gap-2.5">
        <div className="h-1 overflow-hidden rounded-full bg-ink/15">
          <div
            className="h-full origin-left bg-ink transition-transform duration-1000 ease-linear"
            style={{ transform: `scaleX(${shareOf(session)})` }}
          />
        </div>
        <p className="flex items-center justify-between gap-6 text-xl tabular-nums">
          <span>{clock(seconds)}</span>
          <span className={`flex min-w-0 items-center gap-3 ${status ? 'font-semibold' : 'text-muted'}`}>
            {isWaiting && <Iris className="size-6 shrink-0" />}
            <span className="truncate">{line}</span>
          </span>
          <span className="text-muted">{clock(total)}</span>
        </p>
      </div>
    </motion.div>
  )
}

export function Controls({ session }: { session: Session }) {
  return (
    <div className="grid w-full max-w-xl justify-items-center gap-7">
      <motion.div layoutId="player" transition={spring} className="aspect-video w-full max-w-md">
        <Scene share={shareOf(session)} />
      </motion.div>
      <Timeline session={session} />
    </div>
  )
}

const thirds = [
  { name: 'Awal', bar: 'bg-left' },
  { name: 'Tengah', bar: 'bg-up' },
  { name: 'Akhir', bar: 'bg-right' },
]

function Timeline({ session }: { session: Session }) {
  const total = videos[session.video].seconds
  const share = (seconds: number) => `${(seconds / total) * 100}%`
  const isJump = session.screen === 'jump'
  const [from, to] = jumpRange(session)
  const part = (to - from) / 3
  return (
    <div className="grid w-full gap-3">
      <div className="relative h-3 rounded-full bg-ink/15">
        {/* The three colours are those of the three directions. */}
        {isJump ? (
          thirds.map(({ name, bar }, i) => (
            <motion.span
              key={name}
              className={`absolute inset-y-0 border-x-2 border-page ${bar}`}
              initial={false}
              animate={{ left: share(from + i * part), width: share(part) }}
              transition={spring}
            />
          ))
        ) : (
          <motion.span
            className="absolute inset-y-0 left-0 rounded-full bg-ink/50"
            initial={false}
            animate={{ width: share(session.seconds) }}
            transition={spring}
          />
        )}
        <motion.span
          className="absolute top-1/2 size-6 -translate-1/2 rounded-full border-3 border-page bg-ink"
          initial={false}
          animate={{ left: share(session.seconds) }}
          transition={spring}
        />
      </div>
      <p className="flex items-baseline justify-between tabular-nums">
        <b className="text-4xl font-semibold">{clock(session.seconds)}</b>
        <span className="text-xl text-muted">{clock(total)}</span>
      </p>
    </div>
  )
}
